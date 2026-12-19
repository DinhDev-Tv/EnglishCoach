import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';
import { config } from '../config.js';
import { IT_GLOSSARY_SEED } from '../db/itEnglishSeed.js';
import {
  createDeck,
  createTeachingSession,
  deleteDeck,
  findDeckByTitle,
  getDueCards,
  getGrammarSummary,
  getItEnglishSummary,
  getLearnerTeachingLedger,
  getLearningSummary,
  getTeacherSkillBySlug,
  listDecks,
  listGrammarTopics,
  listTeacherSkills,
  normalizePhraseKey,
  upsertCardsBatch,
  upsertStudyMethod
} from '../db/queries.js';
import { logError } from '../utils/logger.js';
import {
  CURRICULUM_LADDER,
  pickNextCurriculumModule,
  pickRotatedGrammarTopic
} from './teacherSessionCurriculum.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROMPTS_DIR = path.resolve(__dirname, '../prompts');

const FOCUS_LABELS = {
  auto: 'Tự động chẩn đoán theo điểm yếu',
  daily_life: 'Giao tiếp đời sống hằng ngày',
  workplace: 'Công việc & Họp hành',
  it_english: 'Tiếng Anh Chuyên ngành IT',
  speaking_fix: 'Luyện Nói, Trọng âm & Âm cuối',
  weak_review: 'Ôn sâu Từ hay quên & Lỗi hay sai'
};

function readPromptFileSafe(filename) {
  try {
    const fullPath = path.join(PROMPTS_DIR, filename);
    if (fs.existsSync(fullPath)) {
      return fs.readFileSync(fullPath, 'utf8');
    }
  } catch {
    // Ignore missing optional prompt file
  }
  return '';
}

export async function loadEffectiveSkill(requestedSlug = '') {
  const pedagogy = readPromptFileSafe('teacher-pedagogy.md');
  let [skill, guardSkill] = await Promise.all([
    requestedSlug ? getTeacherSkillBySlug(requestedSlug) : Promise.resolve(null),
    getTeacherSkillBySlug('curriculum-memory-guard')
  ]);

  if (!skill) {
    const all = await listTeacherSkills({ onlyActive: true });
    skill = all.find((s) => s.isDefault && s.slug !== 'curriculum-memory-guard') || all[0] || null;
  }

  if (!skill) {
    skill = {
      slug: 'daily-start-coach',
      name: 'Giảng viên Tổng hợp (/start 25p)',
      category: 'general',
      version: 2,
      promptMarkdown: readPromptFileSafe('start-session.skill.md')
    };
  }

  if (!guardSkill) {
    guardSkill = {
      slug: 'curriculum-memory-guard',
      name: 'Sổ Trí Nhớ & Chống Trùng Lặp Lộ Trình',
      category: 'memory_guard',
      version: 1,
      promptMarkdown: readPromptFileSafe('curriculum-memory-guard.skill.md')
    };
  }

  return {
    pedagogyMarkdown: pedagogy,
    skill,
    guardSkill
  };
}

function resolveAutoLevel(summary, itSummary) {
  if (!summary || summary.studiedCards < 8) return 'A2';
  if ((summary.masteredCards || 0) >= 40 || (itSummary?.completedDocs || 0) >= 3) return 'B1-B2';
  if ((summary.rememberedCards || 0) >= 20) return 'B1';
  return 'A2';
}

function normalizeCefrBucket(level) {
  const upper = String(level || '').toUpperCase();
  if (upper.startsWith('A1')) return 'A1';
  if (upper.startsWith('A2')) return 'A2';
  if (upper.startsWith('B2')) return 'B2';
  if (upper.startsWith('C1')) return 'C1';
  return 'B1';
}

function pickTimeSlices(totalMinutes) {
  const mins = Number(totalMinutes || 25);
  if (mins <= 15) return ['0–3p', '3–8p', '8–12p', '12–15p'];
  if (mins >= 45) return ['0–8p', '8–20p', '20–33p', '33–45p'];
  return ['0–5p', '5–13p', '13–20p', '20–25p'];
}

function buildWarmupFromContext(retrievalCards, grammarTopic) {
  const questions = [];

  for (const card of retrievalCards.slice(0, 2)) {
    const wrongPool = [
      'tăng thời gian chờ phản hồi mạng',
      'xóa sạch toàn bộ dữ liệu bộ đệm',
      'bỏ qua bước kiểm tra hợp lệ đầu vào',
      'đổi lịch họp sang tuần kế tiếp',
      'ghi chú nhanh trước khi tắt máy'
    ].filter((d) => d !== card.meaningVi);

    const options = [card.meaningVi, ...wrongPool.slice(0, 3)].sort(() => Math.random() - 0.5);
    questions.push({
      id: `wu-card-${card.id || card.term}`,
      type: 'vocabulary',
      prompt: `Nhớ lại cụm từ "${card.term}": nghĩa tiếng Việt tự nhiên nhất là gì?`,
      options,
      correctAnswer: card.meaningVi,
      explanationVi: `"${card.term}" (${card.phonetic || ''}) nghĩa là "${card.meaningVi}". Ví dụ: ${card.exampleEn || ''}`
    });
  }

  if (grammarTopic) {
    questions.push({
      id: `wu-grammar-${grammarTopic.slug}`,
      type: 'grammar',
      prompt: `Mục tiêu ngữ pháp hôm nay là "${grammarTopic.titleEn}" (${grammarTopic.titleVi}). Khi sử dụng cần chú ý điểm nào?`,
      options: [
        grammarTopic.summary,
        'Luôn dùng V-ing đứng một mình không cần trợ động từ',
        'Không bao giờ dùng trong giao tiếp đời sống hay công việc',
        'Chỉ áp dụng cho danh từ không đếm được'
      ],
      correctAnswer: grammarTopic.summary,
      explanationVi: `${grammarTopic.titleEn}: ${grammarTopic.summary}. Công thức khẳng định: ${grammarTopic.formulaPositive}`
    });
  }

  return questions.slice(0, 3);
}

function buildFallbackCandidatePools({ focusMode, effectiveLevel, nextModule }) {
  const bucket = normalizeCefrBucket(effectiveLevel);
  const pools = [];

  if (nextModule?.chunks?.length) {
    pools.push(...nextModule.chunks);
  }

  if (focusMode === 'it_english') {
    const itModules = CURRICULUM_LADDER.filter((m) => m.focusModes.includes('it_english') && m.id !== nextModule?.id);
    for (const m of itModules) pools.push(...m.chunks);
    pools.push(
      ...IT_GLOSSARY_SEED.map((g) => ({
        term: g.term,
        phonetic: g.phonetic,
        partOfSpeech: g.partOfSpeech,
        meaningVi: g.meaningVi,
        collocation: g.domain,
        exampleEn: g.exampleEn,
        exampleVi: g.exampleVi,
        memoryTip: g.isFalseFriend
          ? `False Friend (${g.everydayMeaningVi}) → IT: ${g.memoryTip}`
          : g.memoryTip
      }))
    );
  }

  // Same bucket / focus modules first, then remaining curriculum modules
  const orderedModules = [
    ...CURRICULUM_LADDER.filter(
      (m) => m.id !== nextModule?.id && (m.level === bucket || m.focusModes.includes(focusMode))
    ),
    ...CURRICULUM_LADDER.filter(
      (m) => m.id !== nextModule?.id && m.level !== bucket && !m.focusModes.includes(focusMode)
    )
  ];
  for (const m of orderedModules) {
    pools.push(...(m.chunks || []));
  }

  return pools;
}

function filterAndTopUpNewChunks({
  rawChunks = [],
  chunkTarget = 5,
  knownTermKeysSet = new Set(),
  retrievalTermKeysSet = new Set(),
  fallbackPools = [],
  defaultCollocation = 'Daily English'
}) {
  const acceptedKeys = new Set();
  const finalNewChunks = [];
  let filteredDuplicateCount = 0;

  for (const c of rawChunks || []) {
    if (finalNewChunks.length >= chunkTarget) break;
    const key = normalizePhraseKey(c?.term);
    if (!key) continue;
    if (knownTermKeysSet.has(key) || retrievalTermKeysSet.has(key) || acceptedKeys.has(key)) {
      filteredDuplicateCount += 1;
      continue;
    }
    acceptedKeys.add(key);
    finalNewChunks.push({
      ...c,
      collocation: c.collocation || defaultCollocation,
      isReview: false
    });
  }

  if (finalNewChunks.length < chunkTarget) {
    for (const c of fallbackPools || []) {
      if (finalNewChunks.length >= chunkTarget) break;
      const key = normalizePhraseKey(c?.term);
      if (!key) continue;
      if (knownTermKeysSet.has(key) || retrievalTermKeysSet.has(key) || acceptedKeys.has(key)) {
        continue;
      }
      acceptedKeys.add(key);
      finalNewChunks.push({
        ...c,
        collocation: c.collocation || defaultCollocation,
        isReview: false
      });
    }
  }

  return { finalNewChunks, filteredDuplicateCount };
}

function buildOfflineSessionPlan({
  focusMode,
  effectiveLevel,
  topicHint,
  durationMinutes,
  summary,
  grammarSummary,
  itSummary,
  retrievalCards,
  chosenGrammar,
  knownTermKeysSet,
  nextModule,
  skill,
  fallbackNotice = ''
}) {
  const bucket = normalizeCefrBucket(effectiveLevel);
  const chunkTarget = durationMinutes <= 15 ? 4 : durationMinutes >= 45 ? 6 : 5;
  const retrievalTermKeysSet = new Set(retrievalCards.map((c) => normalizePhraseKey(c.term)));

  const fallbackPools = buildFallbackCandidatePools({
    focusMode,
    effectiveLevel,
    nextModule
  });

  const topicLabel = topicHint || nextModule?.topic || `Practical English (${bucket})`;
  const { finalNewChunks: freshChunks } = filterAndTopUpNewChunks({
    rawChunks: nextModule?.chunks || [],
    chunkTarget,
    knownTermKeysSet,
    retrievalTermKeysSet,
    fallbackPools,
    defaultCollocation: topicLabel
  });

  const slices = pickTimeSlices(durationMinutes);
  const speakWarn =
    summary?.speakingAvg7d > 0 && summary.speakingAvg7d < 70
      ? `Điểm luyện nói 7 ngày đang ở ${summary.speakingAvg7d}% — cần ưu tiên đọc chậm 0.85x, giữ rõ trọng âm và âm cuối (/t/, /d/, /s/, /z/).`
      : `Độ chính xác ôn thẻ 7 ngày đạt ${summary?.accuracy7d ?? 0}% (${summary?.streakDays ?? 0} ngày streak).`;

  const grammarWarn =
    (grammarSummary?.activeMistakes || 0) > 0
      ? `Đang có ${grammarSummary.activeMistakes} câu lỗi trong Sổ lỗi Ngữ pháp chờ xử lý.`
      : `Ngữ pháp: đã nắm ${grammarSummary?.masteredTopics ?? 0}/${grammarSummary?.totalTopics ?? 28} chủ điểm.`;

  const diagnosisVi = `Chẩn đoán tự động từ SQL Server (${skill.name}): ${speakWarn} ${grammarWarn} Đã quét ${knownTermKeysSet.size} cụm từ đã học để khóa trùng lặp. Hôm nay chuyển sang chủ đề "${topicLabel}" (${effectiveLevel}) với ${retrievalCards.length} cụm ôn lại + ${freshChunks.length} cụm mới hoàn toàn.`;

  const warmupQuestions = buildWarmupFromContext(retrievalCards, chosenGrammar);

  const planSteps = [
    {
      id: 'step-warmup',
      timeRange: slices[0],
      titleVi: 'Khởi động Retrieval (3 câu hỏi nhớ lại)',
      descriptionVi: `Trả lời nhanh 3 câu Warmup ngay bên dưới để đánh thức ${retrievalCards.length} từ yếu/đến hạn trước khi nạp từ mới.`,
      routePath: '',
      actionLabel: 'Làm 3 câu Warmup ngay dưới',
      completed: false
    },
    {
      id: 'step-vocab',
      timeRange: slices[1],
      titleVi: `Học bộ thẻ [Today] (${retrievalCards.length + freshChunks.length} cụm từ) + Luyện nói`,
      descriptionVi: `Bộ thẻ [Today] đã được làm mới sẵn trong SQL Server (đã lọc trùng toàn bộ từ đã học). Lật thẻ theo Active Recall và bấm Nghe/Nói 0.85x từng từ.`,
      routePath: '/decks',
      actionLabel: 'Mở Flashcards [Today]',
      completed: false
    },
    {
      id: 'step-grammar',
      timeRange: slices[2],
      titleVi:
        focusMode === 'it_english'
          ? 'Đọc Doc / Nghe IT chuyên sâu'
          : `Ngữ pháp xoay vòng: ${chosenGrammar?.titleEn || 'Core Tenses'}`,
      descriptionVi:
        focusMode === 'it_english'
          ? `Vào IT English Studio đọc 1 tài liệu kỹ thuật hoặc làm 3 bài nghe chép từ khóa (đã xong ${itSummary?.completedDocs ?? 0}/${itSummary?.totalDocs ?? 6} doc).`
          : `Đọc phần Noticing 30s rồi làm luyện tập 4 dạng bài trên "${chosenGrammar?.titleVi || 'ngữ pháp trọng tâm'}".`,
      routePath:
        focusMode === 'it_english'
          ? '/it-english'
          : chosenGrammar?.slug
          ? `/grammar/${chosenGrammar.slug}`
          : '/grammar',
      actionLabel: focusMode === 'it_english' ? 'Mở IT English Studio' : 'Học Ngữ pháp ngay',
      completed: false
    },
    {
      id: 'step-output',
      timeRange: slices[3],
      titleVi: 'Output thực chiến: Viết/Nói 3–4 câu & Nhập vai AI',
      descriptionVi: 'Hoàn thành bài tập viết/nói ngắn ở Bước 4 bên dưới cho giảng viên chấm, hoặc mở phòng chat AI nhập vai 3 phút.',
      routePath: '/chat',
      actionLabel: 'Thực hành Giao tiếp AI',
      completed: false
    }
  ];

  const targetPhrases = freshChunks.slice(0, 3).map((c) => c.term);
  const outputTask = {
    promptVi:
      focusMode === 'it_english'
        ? `Hãy viết hoặc đọc bằng micro 3–4 câu tiếng Anh mô tả tình huống công việc IT hôm nay (${topicLabel}), dùng ít nhất 2 cụm: ${targetPhrases.join(', ')}.`
        : `Hãy viết hoặc đọc bằng micro 3–4 câu tiếng Anh cho tình huống "${topicLabel}", dùng ít nhất 2 cụm từ mới: ${targetPhrases.join(', ')}.`,
    targetPhrases,
    userResponse: '',
    evaluation: null,
    roleplayPreset: {
      topic: topicLabel,
      level: bucket,
      persona:
        nextModule?.persona ||
        (focusMode === 'it_english'
          ? 'Senior Tech Lead reviewing today task and technical progress'
          : 'Friendly English Coach practicing daily & work conversation'),
      context: `Practice using today's new phrases (${targetPhrases.join(', ')}) naturally in a ${bucket}-level conversation about ${topicLabel}.`
    }
  };

  const taughtChunks = [
    ...retrievalCards.map((c) => ({
      term: c.term,
      phonetic: c.phonetic || '',
      partOfSpeech: c.partOfSpeech || 'phrase',
      meaningVi: c.meaningVi,
      collocation: c.collocation || 'Ôn tập lại',
      exampleEn: c.exampleEn || '',
      exampleVi: c.exampleVi || '',
      memoryTip: c.memoryTip || 'Từ từng hay quên — ôn kỹ lại nghĩa & phát âm.',
      isReview: true
    })),
    ...freshChunks
  ];

  return {
    engine: 'offline',
    modelUsed: 'offline-curriculum-engine',
    fallbackNotice,
    titleVi: `Buổi học ${durationMinutes}p: ${topicLabel}`,
    topic: topicLabel,
    level: effectiveLevel,
    diagnosisVi,
    summaryVi: `${FOCUS_LABELS[focusMode] || 'Lộ trình cá nhân hóa'} · ${taughtChunks.length} cụm từ + ${chosenGrammar?.titleEn || 'Thực hành thực chiến'}.`,
    planSteps,
    taughtChunks,
    warmupQuestions,
    outputTask
  };
}

const TEACHER_SESSION_SCHEMA = {
  type: 'object',
  properties: {
    titleVi: { type: 'string' },
    topic: { type: 'string' },
    level: { type: 'string' },
    diagnosisVi: { type: 'string', description: '2-3 Vietnamese sentences analyzing learner stats honestly.' },
    summaryVi: { type: 'string' },
    newChunks: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          term: { type: 'string' },
          phonetic: { type: 'string' },
          partOfSpeech: { type: 'string' },
          meaningVi: { type: 'string' },
          collocation: { type: 'string' },
          exampleEn: { type: 'string' },
          exampleVi: { type: 'string' },
          memoryTip: { type: 'string' }
        },
        required: ['term', 'phonetic', 'partOfSpeech', 'meaningVi', 'exampleEn', 'exampleVi', 'memoryTip']
      }
    },
    warmupQuestions: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          prompt: { type: 'string' },
          options: { type: 'array', items: { type: 'string' } },
          correctAnswer: { type: 'string' },
          explanationVi: { type: 'string' }
        },
        required: ['prompt', 'options', 'correctAnswer', 'explanationVi']
      }
    },
    planSteps: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          timeRange: { type: 'string' },
          titleVi: { type: 'string' },
          descriptionVi: { type: 'string' }
        },
        required: ['timeRange', 'titleVi', 'descriptionVi']
      }
    },
    outputPromptVi: { type: 'string' },
    roleplayContext: { type: 'string' }
  },
  required: [
    'titleVi',
    'topic',
    'level',
    'diagnosisVi',
    'summaryVi',
    'newChunks',
    'warmupQuestions',
    'planSteps',
    'outputPromptVi',
    'roleplayContext'
  ]
};

function getCandidateGeminiModels() {
  return [...new Set([config.geminiModel || 'gemini-4-hydrogen', 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite'])];
}

async function tryGeminiSessionPlan({
  pedagogyMarkdown,
  skill,
  guardSkill,
  focusMode,
  effectiveLevel,
  topicHint,
  durationMinutes,
  summary,
  grammarSummary,
  itSummary,
  retrievalCards,
  chosenGrammar,
  ledger,
  knownTermKeysSet,
  nextModule,
  apiKey
}) {
  const ai = new GoogleGenAI({ apiKey });
  const chunkTarget = durationMinutes <= 15 ? 4 : durationMinutes >= 45 ? 6 : 5;
  const askCount = chunkTarget + 3; // Request buffer so post-filter still reaches chunkTarget without duplicates
  const recommendedTopic = topicHint || nextModule?.topic || `Practical English (${effectiveLevel})`;

  const systemInstruction = [
    pedagogyMarkdown,
    guardSkill?.promptMarkdown || '',
    skill.promptMarkdown,
    'Return valid JSON matching the exact schema.',
    `CRITICAL ANTI-DUPLICATION REQUIREMENT: Generate ${askCount} genuinely NEW natural collocations strictly tailored to "${recommendedTopic}" (${effectiveLevel}). NONE of them may match or overlap with any phrase in forbiddenAlreadyKnownTerms or retrievalCards. Provide exactly 3 warmupQuestions (with 4 options each and exact matching correctAnswer), and 4 timed planSteps covering ${durationMinutes} minutes.`
  ]
    .filter(Boolean)
    .join('\n\n');

  const learnerContext = {
    focusMode,
    requestedLevel: effectiveLevel,
    recommendedTopic,
    userTopicHint: topicHint || null,
    durationMinutes,
    stats: {
      totalCards: summary?.totalCards ?? 0,
      dueToday: summary?.dueToday ?? 0,
      masteredCards: summary?.masteredCards ?? 0,
      accuracy7d: summary?.accuracy7d ?? 0,
      speakingAvg7d: summary?.speakingAvg7d ?? 0,
      streakDays: summary?.streakDays ?? 0,
      grammarMastered: `${grammarSummary?.masteredTopics ?? 0}/${grammarSummary?.totalTopics ?? 28}`,
      grammarActiveMistakes: grammarSummary?.activeMistakes ?? 0,
      itDocsCompleted: `${itSummary?.completedDocs ?? 0}/${itSummary?.totalDocs ?? 6}`
    },
    retrievalCards: retrievalCards.map((c) => ({ term: c.term, meaningVi: c.meaningVi, exampleEn: c.exampleEn })),
    chosenGrammarTopic: chosenGrammar
      ? { slug: chosenGrammar.slug, titleEn: chosenGrammar.titleEn, titleVi: chosenGrammar.titleVi, summary: chosenGrammar.summary }
      : null,
    alreadyCoveredTopics: (ledger?.recentSessionTopics || []).slice(0, 20),
    forbiddenAlreadyKnownTerms: (ledger?.knownTerms || []).slice(0, 180)
  };

  const candidateModels = getCandidateGeminiModels();
  let parsed = null;
  let modelUsed = '';
  let lastError = null;

  for (const modelName of candidateModels) {
    try {
      const interaction = await ai.interactions.create({
        model: modelName,
        system_instruction: systemInstruction,
        input: JSON.stringify(learnerContext, null, 2),
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: TEACHER_SESSION_SCHEMA
        }
      });

      const rawText = String(interaction?.output_text || '').trim();
      parsed = JSON.parse(rawText);
      modelUsed = modelName;
      break;
    } catch (err) {
      lastError = err;
      logError('TEACHER_SESSION_AI', `Gemini session generation failed on model ${modelName}`, err);
    }
  }

  if (!parsed) {
    throw lastError || new Error('All Gemini models failed for session generation');
  }

  const slices = pickTimeSlices(durationMinutes);
  const retrievalTermKeysSet = new Set(retrievalCards.map((c) => normalizePhraseKey(c.term)));
  const fallbackPools = buildFallbackCandidatePools({
    focusMode,
    effectiveLevel,
    nextModule
  });

  const { finalNewChunks: newChunks } = filterAndTopUpNewChunks({
    rawChunks: parsed.newChunks || [],
    chunkTarget,
    knownTermKeysSet,
    retrievalTermKeysSet,
    fallbackPools,
    defaultCollocation: parsed.topic || recommendedTopic
  });

  const routeMap = [
    { id: 'step-warmup', routePath: '', actionLabel: 'Làm 3 câu Warmup ngay dưới' },
    { id: 'step-vocab', routePath: '/decks', actionLabel: 'Mở Flashcards [Today]' },
    {
      id: 'step-grammar',
      routePath:
        focusMode === 'it_english'
          ? '/it-english'
          : chosenGrammar?.slug
          ? `/grammar/${chosenGrammar.slug}`
          : '/grammar',
      actionLabel: focusMode === 'it_english' ? 'Mở IT English Studio' : 'Học Ngữ pháp ngay'
    },
    { id: 'step-output', routePath: '/chat', actionLabel: 'Thực hành Giao tiếp AI' }
  ];

  const planSteps = (parsed.planSteps || []).slice(0, 4).map((step, idx) => ({
    id: routeMap[idx]?.id || `step-${idx + 1}`,
    timeRange: step.timeRange || slices[idx] || `${idx * 5}–${(idx + 1) * 5}p`,
    titleVi: step.titleVi,
    descriptionVi: step.descriptionVi,
    routePath: routeMap[idx]?.routePath || '',
    actionLabel: routeMap[idx]?.actionLabel || 'Mở phần học',
    completed: false
  }));

  const targetPhrases = newChunks.slice(0, 3).map((c) => c.term);
  const taughtChunks = [
    ...retrievalCards.map((c) => ({
      term: c.term,
      phonetic: c.phonetic || '',
      partOfSpeech: c.partOfSpeech || 'phrase',
      meaningVi: c.meaningVi,
      collocation: c.collocation || 'Ôn tập lại',
      exampleEn: c.exampleEn || '',
      exampleVi: c.exampleVi || '',
      memoryTip: c.memoryTip || 'Ôn lại từ từng hay quên.',
      isReview: true
    })),
    ...newChunks
  ];

  return {
    engine: 'gemini',
    modelUsed,
    fallbackNotice: '',
    titleVi: parsed.titleVi || `Buổi học ${durationMinutes}p: ${parsed.topic || recommendedTopic}`,
    topic: parsed.topic || recommendedTopic,
    level: parsed.level || effectiveLevel,
    diagnosisVi: parsed.diagnosisVi || '',
    summaryVi: parsed.summaryVi || '',
    planSteps,
    taughtChunks,
    warmupQuestions: (parsed.warmupQuestions || []).slice(0, 3).map((q, i) => ({
      id: `wu-ai-${i + 1}`,
      prompt: q.prompt,
      options: q.options || [],
      correctAnswer: q.correctAnswer,
      explanationVi: q.explanationVi
    })),
    outputTask: {
      promptVi: parsed.outputPromptVi,
      targetPhrases,
      userResponse: '',
      evaluation: null,
      roleplayPreset: {
        topic: parsed.topic || recommendedTopic,
        level: normalizeCefrBucket(parsed.level || effectiveLevel),
        persona: skill.name,
        context: parsed.roleplayContext || `Practice ${targetPhrases.join(', ')}`
      }
    }
  };
}

function appendLearningMemoryNonFatal(session) {
  try {
    const repoRoot = path.resolve(__dirname, '../../../..');
    const memPath = path.join(repoRoot, 'teaching-log', 'LEARNING_MEMORY.md');
    if (!fs.existsSync(memPath)) return;

    const todayStr = new Date().toISOString().slice(0, 10);
    const termsText = (session.taughtChunks || []).map((c) => `\`${c.term}\``).join(', ');
    const block = [
      '',
      `### Tự tạo buổi học (${session.engineUsed === 'gemini' ? 'Gemini AI' : 'Offline Coach'}) — ${todayStr} | [${session.level}] ${session.topic}`,
      `- **Skill sử dụng:** \`${session.skillSlug}\` + \`curriculum-memory-guard\` (${session.durationMinutes} phút)`,
      `- **Chẩn đoán:** ${session.diagnosisVi}`,
      `- **Các cụm từ trong buổi:** ${termsText}`,
      `- **Trọng tâm ngữ pháp:** \`${session.grammarTopicSlug || 'core'}\` (${session.grammarTopicTitle || ''})`
    ].join('\n');

    fs.appendFileSync(memPath, `${block}\n`, 'utf8');
  } catch {
    // Non-fatal in production deployments without local teaching-log folder
  }
}

export async function buildMemoryLedgerSnapshot(userId, { focusMode = 'auto', level = 'auto' } = {}) {
  const [ledger, summary, itSummary, grammarTopics] = await Promise.all([
    getLearnerTeachingLedger(userId),
    getLearningSummary(userId),
    getItEnglishSummary(userId),
    listGrammarTopics(userId)
  ]);

  const effectiveLevel = level && level !== 'auto' ? level : resolveAutoLevel(summary, itSummary);
  const knownTermKeysSet = new Set(ledger.knownTermKeys || []);

  const { module: nextModule } = pickNextCurriculumModule({
    focusMode,
    effectiveLevel,
    topicHint: '',
    coveredTopics: ledger.coveredTopics,
    knownTermKeysSet
  });

  const nextGrammar = pickRotatedGrammarTopic({
    grammarTopics,
    recentGrammarSlugs: ledger.recentGrammarSlugs,
    mistakeGrammarTopics: ledger.mistakeGrammarTopics,
    preferredGrammarSlugs: nextModule?.preferredGrammarSlugs || []
  });

  return {
    knownTermsCount: ledger.knownTermsCount,
    sessionsCount: ledger.sessionsCount,
    recentTopics: (ledger.recentSessionTopics || []).slice(0, 6),
    recentGrammarSlugs: [...new Set(ledger.recentGrammarSlugs || [])].slice(0, 5),
    mistakeTopicsCount: (ledger.mistakeGrammarTopics || []).length,
    nextSuggestedTopic: nextModule?.topic || '',
    nextSuggestedLevel: effectiveLevel,
    nextSuggestedGrammar: nextGrammar
      ? { slug: nextGrammar.slug, titleEn: nextGrammar.titleEn, titleVi: nextGrammar.titleVi }
      : null,
    guardSkillSlug: 'curriculum-memory-guard',
    sampleKnownTerms: (ledger.knownTerms || []).slice(0, 12)
  };
}

export async function generateTeacherSession({
  userId,
  focusMode = 'auto',
  level = 'auto',
  topicHint = '',
  durationMinutes = 25,
  skillSlug = '',
  apiKeyOverride = ''
}) {
  const effectiveSkillSlug =
    skillSlug ||
    (focusMode === 'it_english'
      ? 'it-english-coach'
      : focusMode === 'speaking_fix'
      ? 'speaking-fluency-coach'
      : 'daily-start-coach');

  const [
    { pedagogyMarkdown, skill, guardSkill },
    summary,
    grammarSummary,
    grammarTopics,
    itSummary,
    ledger,
    dueCards,
    decks
  ] = await Promise.all([
    loadEffectiveSkill(effectiveSkillSlug),
    getLearningSummary(userId),
    getGrammarSummary(userId),
    listGrammarTopics(userId),
    getItEnglishSummary(userId),
    getLearnerTeachingLedger(userId),
    getDueCards(userId, null, 6),
    listDecks(userId)
  ]);

  const effectiveLevel = level && level !== 'auto' ? level : resolveAutoLevel(summary, itSummary);
  const knownTermKeysSet = new Set(ledger.knownTermKeys || []);

  // Pick 2 real weak or due retrieval cards
  const seenRetrieval = new Set();
  const retrievalCards = [];
  for (const c of [...(summary?.weakCards || []), ...(dueCards || [])]) {
    if (!c?.term) continue;
    const key = normalizePhraseKey(c.term);
    if (!key || seenRetrieval.has(key)) continue;
    seenRetrieval.add(key);
    retrievalCards.push(c);
    if (retrievalCards.length >= 2) break;
  }

  // Pick next untaught progressive curriculum module
  const { module: nextModule } = pickNextCurriculumModule({
    focusMode,
    effectiveLevel,
    topicHint,
    coveredTopics: ledger.coveredTopics,
    knownTermKeysSet
  });

  // Rotate grammar across 8 pillars (mistakes -> preferred -> due/unmastered), skipping last 3 sessions
  const chosenGrammar = pickRotatedGrammarTopic({
    grammarTopics,
    recentGrammarSlugs: ledger.recentGrammarSlugs,
    mistakeGrammarTopics: ledger.mistakeGrammarTopics,
    preferredGrammarSlugs: nextModule?.preferredGrammarSlugs || []
  });

  const effectiveKey = String(apiKeyOverride || config.geminiApiKey || '').trim();
  let planData = null;

  if (effectiveKey) {
    try {
      planData = await tryGeminiSessionPlan({
        pedagogyMarkdown,
        skill,
        guardSkill,
        focusMode,
        effectiveLevel,
        topicHint,
        durationMinutes,
        summary,
        grammarSummary,
        itSummary,
        retrievalCards,
        chosenGrammar,
        ledger,
        knownTermKeysSet,
        nextModule,
        apiKey: effectiveKey
      });
    } catch (err) {
      logError('TEACHER_SESSION_AI', 'All Gemini session models failed; falling back to offline progressive engine', err);
      planData = buildOfflineSessionPlan({
        focusMode,
        effectiveLevel,
        topicHint,
        durationMinutes,
        summary,
        grammarSummary,
        itSummary,
        retrievalCards,
        chosenGrammar,
        knownTermKeysSet,
        nextModule,
        skill,
        fallbackNotice:
          'Các model Gemini AI tạm thời chạm giới hạn (Rate Limit / kết nối) — hệ thống đã tự động chuyển sang Bộ máy Sư phạm Offline 20 chủ đề + Khóa chống trùng từ vựng.'
      });
    }
  } else {
    planData = buildOfflineSessionPlan({
      focusMode,
      effectiveLevel,
      topicHint,
      durationMinutes,
      summary,
      grammarSummary,
      itSummary,
      retrievalCards,
      chosenGrammar,
      knownTermKeysSet,
      nextModule,
      skill
    });
  }

  // 1. Refresh [Today] Bài học hôm nay deck cleanly
  const todayDeckTitle = '[Today] Bài học hôm nay';
  for (const d of decks || []) {
    if (d.title === todayDeckTitle || d.category === 'Today Session') {
      await deleteDeck(userId, d.id);
    }
  }

  const todayDeck = await createDeck(userId, {
    title: todayDeckTitle,
    description: `${planData.titleVi} — Ôn từ yếu & cụm từ mới hôm nay.`,
    category: 'Today Session',
    level: planData.level,
    source: 'ai_teacher'
  });

  if (planData.taughtChunks.length > 0) {
    await upsertCardsBatch(userId, todayDeck.id, planData.taughtChunks, 'ai_teacher');
  }

  // Link Step 2 checklist action directly to today's Flashcards study view
  const wiredPlanSteps = (planData.planSteps || []).map((s) =>
    s.id === 'step-vocab'
      ? { ...s, routePath: `/decks/${todayDeck.id}/flashcards` }
      : s
  );

  // 2. Also persist NEW chunks into a long-term permanent deck so SRS & anti-duplication ledger survive tomorrow's refresh
  const newOnlyChunks = planData.taughtChunks.filter((c) => !c.isReview);
  if (newOnlyChunks.length > 0) {
    const permanentTitle =
      focusMode === 'it_english'
        ? '[IT English] Từ vựng chuyên ngành'
        : '[AI Teacher] Cụm từ theo lộ trình';
    let permDeck = await findDeckByTitle(userId, permanentTitle);
    if (!permDeck) {
      permDeck = await createDeck(userId, {
        title: permanentTitle,
        description:
          focusMode === 'it_english'
            ? 'Từ vựng và False Friends chuyên ngành IT lưu dài hạn để ôn SRS.'
            : 'Các cụm từ được Giảng viên AI tự động nạp qua từng buổi học.',
        category: focusMode === 'it_english' ? 'IT English' : 'AI Coach',
        level: planData.level,
        source: 'ai_teacher'
      });
    }
    await upsertCardsBatch(userId, permDeck.id, newOnlyChunks, 'ai_teacher');
  }

  // 3. Upsert today-session-plan in StudyMethods
  const todayIso = new Date().toISOString().slice(0, 10);
  const checklistMd = [
    `### ${planData.titleVi} (${planData.level})`,
    '',
    planData.diagnosisVi,
    '',
    '#### Lộ trình thực hiện:',
    ...wiredPlanSteps.map((s) => `- **${s.timeRange} | ${s.titleVi}:** ${s.descriptionVi}`),
    '',
    '#### Cụm từ trọng tâm:',
    ...planData.taughtChunks.map((c) => `- **${c.term}** ${c.phonetic || ''}: ${c.meaningVi}`)
  ].join('\n');

  await upsertStudyMethod(
    userId,
    {
      slug: 'today-session-plan',
      title: `Kế hoạch buổi học hôm nay (${todayIso})`,
      category: 'roadmap',
      summary: planData.summaryVi,
      contentMarkdown: checklistMd,
      dailyMinutes: durationMinutes,
      isActive: true,
      sortOrder: 0
    },
    'ai_teacher'
  );

  // 4. Persist session record in dbo.TeachingSessions
  const savedSession = await createTeachingSession(userId, {
    skillSlug: skill.slug,
    titleVi: planData.titleVi,
    focusMode,
    topic: planData.topic,
    level: planData.level,
    durationMinutes,
    engineUsed: planData.engine,
    diagnosisVi: planData.diagnosisVi,
    summaryVi: planData.summaryVi,
    todayDeckId: todayDeck.id,
    grammarTopicSlug: chosenGrammar?.slug || '',
    grammarTopicTitle: chosenGrammar?.titleEn || '',
    planSteps: wiredPlanSteps,
    taughtChunks: planData.taughtChunks,
    warmupQuestions: planData.warmupQuestions,
    outputTask: planData.outputTask,
    status: 'active'
  });

  // 5. Optional local memory sync (no-op in isolated cloud production)
  appendLearningMemoryNonFatal(savedSession);

  // 6. Return refreshed anti-duplication memory ledger
  const memoryLedger = await buildMemoryLedgerSnapshot(userId, { focusMode, level });

  return {
    session: savedSession,
    engine: planData.engine,
    modelUsed: planData.modelUsed || '',
    fallbackNotice: planData.fallbackNotice || '',
    memoryLedger,
    skillUsed: {
      slug: skill.slug,
      name: skill.name,
      version: skill.version
    }
  };
}

const OUTPUT_EVAL_SCHEMA = {
  type: 'object',
  properties: {
    score: { type: 'integer', minimum: 0, maximum: 100 },
    praiseVi: { type: 'string' },
    nativeUpgrade: { type: 'string' },
    correctionsVi: { type: 'string' },
    usedTargetPhrases: { type: 'array', items: { type: 'string' } },
    nextStepTipVi: { type: 'string' }
  },
  required: ['score', 'praiseVi', 'nativeUpgrade', 'correctionsVi', 'usedTargetPhrases', 'nextStepTipVi']
};

export async function evaluateSessionOutput({ session, userResponse, apiKeyOverride = '' }) {
  const cleanText = String(userResponse || '').trim();
  const targetPhrases = session?.outputTask?.targetPhrases || [];
  const lower = cleanText.toLowerCase();
  const usedTargetPhrases = targetPhrases.filter((p) => lower.includes(String(p).toLowerCase()));

  const effectiveKey = String(apiKeyOverride || config.geminiApiKey || '').trim();
  if (effectiveKey) {
    const ai = new GoogleGenAI({ apiKey: effectiveKey });
    for (const modelName of getCandidateGeminiModels()) {
      try {
        const interaction = await ai.interactions.create({
          model: modelName,
          system_instruction:
            'You are an encouraging Vietnamese-friendly English teacher evaluating a short 3-4 sentence learner writing/speaking output. Check grammar, natural phrasing, and target chunk usage. Return JSON only.',
          input: JSON.stringify({
            level: session?.level,
            topic: session?.topic,
            targetPhrases,
            learnerOutput: cleanText
          }),
          store: false,
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: OUTPUT_EVAL_SCHEMA
          }
        });

        const parsed = JSON.parse(String(interaction?.output_text || '').trim());
        return {
          engine: 'gemini',
          modelUsed: modelName,
          score: Math.max(0, Math.min(100, Number(parsed.score ?? 80))),
          praiseVi: parsed.praiseVi || 'Rất tốt!',
          nativeUpgrade: parsed.nativeUpgrade || cleanText,
          correctionsVi: parsed.correctionsVi || '',
          usedTargetPhrases: Array.isArray(parsed.usedTargetPhrases)
            ? parsed.usedTargetPhrases
            : usedTargetPhrases,
          nextStepTipVi: parsed.nextStepTipVi || ''
        };
      } catch (err) {
        logError('TEACHER_EVAL_AI', `Gemini output evaluation failed on model ${modelName}`, err);
      }
    }
  }

  // Offline evaluation fallback
  const wordCount = cleanText.split(/\s+/).filter(Boolean).length;
  let score = 62;
  if (wordCount >= 18) score += 14;
  else if (wordCount >= 10) score += 8;
  score += Math.min(20, usedTargetPhrases.length * 10);
  if (/[.!?]$/.test(cleanText)) score += 4;
  score = Math.min(98, score);

  let nativeUpgrade = cleanText;
  let correctionsVi =
    'Câu truyền đạt đủ ý và mạch lạc! Hãy chú ý bật rõ âm cuối và giữ thì động từ thống nhất (Quá khứ đơn cho việc đã làm, Hiện tại tiếp diễn cho việc đang làm).';

  if (/\bi am agree\b/i.test(cleanText)) {
    nativeUpgrade = cleanText.replace(/\bi am agree\b/i, 'I agree');
    correctionsVi = 'Tránh bẫy "I am agree" — chỉ dùng "I agree" vì agree đã là động từ thường.';
  } else if (wordCount < 10) {
    correctionsVi =
      'Bài viết còn hơi ngắn (<10 từ). Hãy mở rộng thêm 1–2 câu nêu lý do ("because...") hoặc kết quả thực tế hôm nay.';
  }

  return {
    engine: 'offline',
    score,
    praiseVi:
      usedTargetPhrases.length > 0
        ? `Tuyệt vời! Bạn đã lồng ghép được ${usedTargetPhrases.length}/${targetPhrases.length} cụm từ mục tiêu (${usedTargetPhrases.join(', ')}).`
        : 'Bạn đã hoàn thành phần phản xạ chủ động — bước quan trọng nhất để nhớ lâu!',
    nativeUpgrade,
    correctionsVi,
    usedTargetPhrases,
    nextStepTipVi:
      'Bước tiếp theo: bấm nút bên dưới để đọc to câu nâng cấp này hoặc đối thoại 2–3 lượt trong Giao tiếp AI.'
  };
}
