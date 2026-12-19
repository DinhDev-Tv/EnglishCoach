import { GoogleGenAI } from '@google/genai';
import { config } from '../config.js';
import { logError } from '../utils/logger.js';

const VIETNAMESE_TRAP_RULES = [
  {
    pattern: /\b(i|we)\s+(am|are|is|was|were)\s+agree\b/i,
    nativeUpgrade: (txt) => txt.replace(/\b(am|are|is|was|were)\s+agree\b/i, 'agree'),
    explanationVi:
      'Trong tiếng Anh, "agree" đã là động từ rồi nên không đứng sau "am/is/are". Chỉ cần nói "I agree with you" hoặc "I totally agree".',
    grammarTip: 'Tránh bẫy "I am agree" → Dùng "I agree"',
    suggestedPhrase: {
      term: 'totally agree',
      phonetic: '/ˈtəʊtəli əˈɡriː/',
      partOfSpeech: 'verb phrase',
      meaningVi: 'hoàn toàn đồng ý',
      exampleEn: 'I totally agree with your suggestion for the weekend.',
      exampleVi: 'Tôi hoàn toàn đồng ý với đề xuất cuối tuần của bạn.',
      memoryTip: 'Agree là động từ thường, tuyệt đối không kẹp to be ở phía trước.'
    }
  },
  {
    pattern: /\bi\s+want\s+(drink|eat|buy|have|get|order|go|try|ask|talk|see)\b/i,
    nativeUpgrade: (txt) =>
      txt.replace(
        /\bi\s+want\s+(drink|eat|buy|have|get|order|go|try|ask|talk|see)\b/i,
        (_, v) => `Could I ${v === 'drink' || v === 'eat' ? 'have' : v}`
      ),
    explanationVi:
      '1) Sau "want" cần có "to + V" (want to drink). 2) Khi gọi món/nhờ vả, dùng "Could I have..." hoặc "I\'d like..." nghe lịch sự và bản xứ hơn nhiều so với "I want".',
    grammarTip: 'Gọi món lịch sự: Could I have... / want + to-V',
    suggestedPhrase: {
      term: 'Could I have...',
      phonetic: '/kʊd aɪ hæv/',
      partOfSpeech: 'phrase',
      meaningVi: 'Cho tôi gọi / xin... được không?',
      exampleEn: 'Could I have an iced coffee with less sugar, please?',
      exampleVi: 'Cho mình gọi một ly cà phê đá ít đường nhé?',
      memoryTip: 'Thay thế lịch sự nhất cho "I want" ở quán cà phê hay nhà hàng.'
    }
  },
  {
    pattern: /\bmore\s+(cheaper|better|faster|easier|bigger|nicer|hotter|colder|quieter)\b/i,
    nativeUpgrade: (txt) => txt.replace(/\bmore\s+(cheaper|better|faster|easier|bigger|nicer|hotter|colder|quieter)\b/i, 'much $1'),
    explanationVi:
      'Không ghép "more" đứng trước tính từ đã có đuôi "-er" hoặc bất quy tắc ("better"). Muốn nhấn mạnh hơn nhiều, hãy dùng "much".',
    grammarTip: 'Tránh lặp so sánh: much cheaper (không dùng more cheaper)',
    suggestedPhrase: {
      term: 'much cheaper than',
      phonetic: '/mʌtʃ ˈtʃiːpər ðæn/',
      partOfSpeech: 'phrase',
      meaningVi: 'rẻ hơn nhiều so với',
      exampleEn: 'Buying online is much cheaper than shopping at the mall.',
      exampleVi: 'Mua online rẻ hơn nhiều so với mua ở trung tâm thương mại.',
      memoryTip: 'Dùng "much" hoặc "a lot" để nhấn mạnh mức độ so sánh hơn.'
    }
  },
  {
    pattern: /\bmany\s+(money|time|water|coffee|tea|advice|information|traffic)\b/i,
    nativeUpgrade: (txt) =>
      txt.replace(/\bmany\s+(money|time|water|coffee|tea|advice|information|traffic)\b/i, 'much $1'),
    explanationVi:
      'Danh từ như "money, time, coffee, traffic, advice" là không đếm được — đi với "much / a lot of", không dùng "many".',
    grammarTip: 'Không đếm được dùng much / a lot of (không dùng many)',
    suggestedPhrase: {
      term: 'on a tight budget',
      phonetic: '/ɒn ə taɪt ˈbʌdʒɪt/',
      partOfSpeech: 'phrase',
      meaningVi: 'đang thắt chặt chi tiêu',
      exampleEn: "I don't have much money left, so I'm on a tight budget.",
      exampleVi: 'Tôi không còn nhiều tiền nên đang phải tiết kiệm chi tiêu.',
      memoryTip: 'Money luôn không đếm được → dùng much money / how much money.'
    }
  },
  {
    pattern: /\balthough\b.*\bbut\b/i,
    nativeUpgrade: (txt) => txt.replace(/,?\s*\bbut\b\s+/i, ', '),
    explanationVi:
      'Tiếng Anh đã dùng "Although / Even though" thì không giữ chữ "but" ở vế sau (khác với cách nói "Mặc dù... nhưng..." trong tiếng Việt).',
    grammarTip: 'Bỏ "but" khi câu đã có "Although"',
    suggestedPhrase: {
      term: 'even though',
      phonetic: '/ˈiːvən ðəʊ/',
      partOfSpeech: 'conjunction',
      meaningVi: 'mặc dù (dù cho)',
      exampleEn: 'Even though the traffic was heavy, we arrived on time.',
      exampleVi: 'Mặc dù đường đông nhưng tụi mình vẫn tới kịp giờ.',
      memoryTip: 'Một câu chỉ chọn 1 từ nối: Although/Even though HOẶC but.'
    }
  },
  {
    pattern: /\bgo to the work\b/i,
    nativeUpgrade: (txt) => txt.replace(/\bgo to the work\b/i, 'go to work'),
    explanationVi:
      'Cụm cố định "go to work" (đi làm) hoặc "go home" (về nhà) không dùng mạo từ "the" ở giữa.',
    grammarTip: 'Không dùng "the": go to work / go home',
    suggestedPhrase: {
      term: 'head to work',
      phonetic: '/hed tuː wɜːrk/',
      partOfSpeech: 'verb phrase',
      meaningVi: 'lên đường đi làm',
      exampleEn: "I'm heading to work right now.",
      exampleVi: 'Bây giờ mình đang trên đường đi làm đây.',
      memoryTip: 'Thay cho "go to work" nghe cực tự nhiên trong hội thoại hằng ngày.'
    }
  },
  {
    pattern: /\b(give me|i want|send me)\b/i,
    nativeUpgrade: (txt) => {
      if (/\bless sugar\b/i.test(txt)) {
        return 'Could I have an iced coffee with less sugar, please?';
      }
      return txt.replace(/\b(give me|i want|send me)\b/i, (m) =>
        m.toLowerCase() === 'send me' ? 'Could you send me' : 'Could I have'
      );
    },
    explanationVi:
      'Dùng "Could I have..." hoặc "Could you please..." thay cho "Give me / I want" giúp lời nói lịch sự và tự nhiên với người bản xứ.',
    grammarTip: 'Nâng cấp độ lịch sự bằng Could I / Could you...',
    suggestedPhrase: {
      term: 'Would you mind + V-ing?',
      phonetic: '/wʊd juː maɪnd/',
      partOfSpeech: 'phrase',
      meaningVi: 'Bạn có phiền làm giúp tôi... không?',
      exampleEn: 'Would you mind checking this for me when you have a moment?',
      exampleVi: 'Bạn có phiền xem giúp mình cái này khi rảnh chút không?',
      memoryTip: 'Sau "Would you mind" luôn chia động từ V-ing.'
    }
  }
];

function evaluateMissionCompletion(missions, allUserTexts, turnNumber) {
  const combined = allUserTexts.join(' ').toLowerCase();
  const updated = (missions || []).map((m, idx) => {
    if (m.completed) return m;
    const keywords = Array.isArray(m.keywords) ? m.keywords : [];
    const matchedByKeyword = keywords.some((kw) => combined.includes(String(kw).toLowerCase()));
    const matchedByTurn = turnNumber >= idx + 2 && combined.trim().length > 15;
    return {
      ...m,
      completed: Boolean(matchedByKeyword || matchedByTurn)
    };
  });
  return updated;
}

function buildOfflineFeedback(userText, scenario) {
  const trimmed = String(userText || '').trim();
  for (const rule of VIETNAMESE_TRAP_RULES) {
    if (rule.pattern.test(trimmed)) {
      let upgraded = rule.nativeUpgrade(trimmed);
      if (upgraded && !/[.!?]$/.test(upgraded)) upgraded += '.';
      return {
        isNatural: false,
        nativeUpgrade: upgraded,
        explanationVi: rule.explanationVi,
        grammarTip: rule.grammarTip,
        suggestedPhrase: rule.suggestedPhrase
      };
    }
  }

  const wordCount = trimmed.split(/\s+/).filter(Boolean).length;
  if (wordCount <= 3) {
    const sampleModel = scenario?.initialHints?.level3Model || "I'd love to try that, thank you!";
    return {
      isNatural: false,
      nativeUpgrade: sampleModel,
      explanationVi:
        'Câu hơi ngắn nên dễ mất tự nhiên khi giao tiếp thật. Hãy thử mở rộng thêm 1 lý do hoặc lời cảm ơn/lịch sự ("please / because...").',
      grammarTip: 'Mở rộng câu đầy đủ chủ vị + từ nối',
      suggestedPhrase: {
        term: scenario?.targetPhrases?.[0] || 'That sounds great',
        phonetic: '',
        partOfSpeech: 'phrase',
        meaningVi: 'Nghe tuyệt quá / Cụm từ gợi ý cho chủ đề này',
        exampleEn: sampleModel,
        exampleVi: 'Câu mẫu hoàn chỉnh giúp hội thoại tự nhiên hơn.',
        memoryTip: 'Tập nói trọn vẹn 1 ý (ai - làm gì - ở đâu/tại sao) thay vì trả lời 1–2 từ.'
      }
    };
  }

  return {
    isNatural: true,
    nativeUpgrade: trimmed,
    explanationVi:
      'Câu diễn đạt rõ ý và tự nhiên! Bạn có thể giữ vững nhịp độ này và nhớ bật rõ trọng âm từ khóa.',
    grammarTip: 'Diễn đạt tốt — tiếp tục duy trì!',
    suggestedPhrase: scenario?.targetPhrases?.[0]
      ? {
          term: scenario.targetPhrases[0],
          phonetic: '',
          partOfSpeech: 'phrase',
          meaningVi: `Cụm từ mục tiêu trong chủ đề "${scenario.titleVi}"`,
          exampleEn: scenario.initialHints?.level3Model || trimmed,
          exampleVi: scenario.titleVi,
          memoryTip: 'Lưu lại cụm trọng tâm này vào Bộ thẻ nếu bạn muốn ôn thêm qua SRS.'
        }
      : null
  };
}

export function runOfflineCoachTurn({ scenario, session, history, userMessage }) {
  const previousUserMsgs = (history || [])
    .filter((m) => m.role === 'user')
    .map((m) => m.contentEn);
  const allUserTexts = [...previousUserMsgs, userMessage];
  const turnIndex = previousUserMsgs.length; // 0 for user's 1st turn

  const offlineTurns = Array.isArray(scenario?.offlineTurns) ? scenario.offlineTurns : [];
  const chosenTurn =
    offlineTurns[Math.min(turnIndex, Math.max(0, offlineTurns.length - 1))] || {
      replyEn: 'Thanks for sharing! Could you tell me a little more about that?',
      replyVi: 'Cảm ơn bạn đã chia sẻ! Bạn nói rõ hơn một chút về ý đó được không?',
      hints: scenario?.initialHints || {
        level1Keywords: ['Actually', 'because', 'Could you...'],
        level2Frame: 'Actually, I think ______ because ______.',
        level3Model: 'Actually, I think this plan works really well because it saves time.'
      }
    };

  const feedback = buildOfflineFeedback(userMessage, scenario);
  const updatedMissions = evaluateMissionCompletion(
    session?.missions || scenario?.missions || [],
    allUserTexts,
    allUserTexts.length
  );
  const allMissionsDone =
    updatedMissions.length > 0 && updatedMissions.every((m) => Boolean(m.completed));
  const shouldWrapUp = allUserTexts.length >= 3 && (allMissionsDone || allUserTexts.length >= 5);

  return {
    engine: 'offline',
    replyEn: chosenTurn.replyEn,
    replyVi: chosenTurn.replyVi,
    feedback,
    nextHints: chosenTurn.hints || scenario?.initialHints,
    updatedMissions,
    shouldWrapUp,
    fallbackNotice: ''
  };
}

const GEMINI_RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    replyEn: { type: 'string', description: 'Natural in-character English reply (1-3 sentences).' },
    replyVi: { type: 'string', description: 'Natural Vietnamese translation of replyEn.' },
    feedback: {
      type: 'object',
      properties: {
        isNatural: { type: 'boolean' },
        nativeUpgrade: {
          type: 'string',
          description: 'More natural, polite, or grammatically fixed version of user sentence.'
        },
        explanationVi: {
          type: 'string',
          description: 'Concise 1-2 sentence Vietnamese explanation comparing user sentence and nativeUpgrade.'
        },
        grammarTip: { type: 'string', description: 'Short Vietnamese rule tag.' },
        suggestedPhrase: {
          type: 'object',
          properties: {
            term: { type: 'string' },
            phonetic: { type: 'string' },
            partOfSpeech: { type: 'string' },
            meaningVi: { type: 'string' },
            exampleEn: { type: 'string' },
            exampleVi: { type: 'string' },
            memoryTip: { type: 'string' }
          },
          required: ['term', 'meaningVi', 'exampleEn', 'exampleVi']
        }
      },
      required: ['isNatural', 'nativeUpgrade', 'explanationVi', 'grammarTip']
    },
    completedMissionIds: {
      type: 'array',
      items: { type: 'string' },
      description: 'Mission IDs achieved so far including earlier turns and this user message.'
    },
    nextHints: {
      type: 'object',
      properties: {
        level1Keywords: { type: 'array', items: { type: 'string' } },
        level2Frame: { type: 'string' },
        level3Model: { type: 'string' }
      },
      required: ['level1Keywords', 'level2Frame', 'level3Model']
    },
    shouldWrapUp: { type: 'boolean' }
  },
  required: ['replyEn', 'replyVi', 'feedback', 'completedMissionIds', 'nextHints', 'shouldWrapUp']
};

export async function generateCoachTurn({
  scenario,
  session,
  history,
  userMessage,
  apiKeyOverride = ''
}) {
  const effectiveKey = String(apiKeyOverride || config.geminiApiKey || '').trim();
  if (!effectiveKey) {
    return runOfflineCoachTurn({ scenario, session, history, userMessage });
  }

  try {
    const ai = new GoogleGenAI({ apiKey: effectiveKey });
    const missionsList = (session?.missions || scenario?.missions || [])
      .map((m) => `- [${m.completed ? 'DONE' : 'TODO'}] id="${m.id}": ${m.textVi}`)
      .join('\n');

    const transcript = (history || [])
      .slice(-10)
      .map((m) => `${m.role === 'assistant' ? 'Partner' : 'Learner'}: ${m.contentEn}`)
      .join('\n');

    const systemInstruction = [
      `You are playing the role of "${session?.persona || scenario?.persona}" in a practical English roleplay for a Vietnamese learner at CEFR level ${session?.level || scenario?.level}.`,
      `Topic: ${session?.topic || scenario?.topic} (${session?.titleEn || scenario?.titleEn}).`,
      session?.customContext ? `Scenario context: ${session.customContext}` : '',
      'Your dual role:',
      '1. Stay warm, concise (1-3 natural spoken sentences) in-character in replyEn, plus accurate Vietnamese replyVi.',
      '2. Gently coach the learner (Gentle Recast): examine ONLY the latest Learner utterance for grammar, word choice, or Vietnamese-style phrasing. Give nativeUpgrade (natural spoken English), concise Vietnamese explanationVi, short grammarTip, and 1 useful suggestedPhrase.',
      '3. Track mission completion cumulatively: return ALL mission ids achieved so far (including already DONE ones) in completedMissionIds.',
      '4. Provide 3-level scaffolding nextHints for what the learner should say NEXT (level1Keywords: 3 short chunks, level2Frame: fill-in-the-blank frame, level3Model: complete natural example).',
      '5. Set shouldWrapUp=true once all 3 missions are done or after >= 5 learner turns.'
    ]
      .filter(Boolean)
      .join('\n');

    const promptInput = `Missions:\n${missionsList}\n\nConversation so far:\n${transcript}\nLearner (latest): ${userMessage}`;

    const interaction = await ai.interactions.create({
      model: config.geminiModel || 'gemini-4-hydrogen',
      system_instruction: systemInstruction,
      input: promptInput,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: GEMINI_RESPONSE_SCHEMA
      }
    });

    const rawText = String(interaction?.output_text || '').trim();
    const parsed = JSON.parse(rawText);

    const doneSet = new Set(Array.isArray(parsed.completedMissionIds) ? parsed.completedMissionIds : []);
    const updatedMissions = (session?.missions || scenario?.missions || []).map((m) => ({
      ...m,
      completed: Boolean(m.completed || doneSet.has(m.id))
    }));

    return {
      engine: 'gemini',
      replyEn: parsed.replyEn || "That's great! Tell me a bit more.",
      replyVi: parsed.replyVi || '',
      feedback: parsed.feedback || buildOfflineFeedback(userMessage, scenario),
      nextHints: parsed.nextHints || scenario?.initialHints,
      updatedMissions,
      shouldWrapUp: Boolean(parsed.shouldWrapUp),
      fallbackNotice: ''
    };
  } catch (err) {
    logError('AI_COACH', 'Gemini interaction failed; falling back to Offline Coach', err);
    const offline = runOfflineCoachTurn({ scenario, session, history, userMessage });
    return {
      ...offline,
      fallbackNotice:
        'Kết nối Gemini API chưa thành công (kiểm tra lại API Key hoặc mạng). Hệ thống đã tự động chuyển sang Offline Coach để bạn tiếp tục luyện tập mượt mà.'
    };
  }
}

export function buildSessionSummary({ session, messages, scenario }) {
  const userMessages = (messages || []).filter((m) => m.role === 'user');
  const missions = Array.isArray(session?.missions) ? session.missions : [];
  const missionsCompleted = missions.filter((m) => Boolean(m.completed)).length;
  const totalMissions = missions.length || 3;

  const naturalCount = userMessages.filter((m) => m.feedback?.isNatural).length;
  const grammarScore =
    userMessages.length > 0
      ? Math.max(55, Math.round((naturalCount / userMessages.length) * 100))
      : 0;

  const avgWords =
    userMessages.length > 0
      ? userMessages.reduce(
          (sum, m) => sum + String(m.contentEn || '').trim().split(/\s+/).filter(Boolean).length,
          0
        ) / userMessages.length
      : 0;
  const fluencyScore =
    userMessages.length === 0 ? 0 : Math.min(100, Math.round(50 + Math.min(avgWords, 12) * 4));

  const speechScores = userMessages
    .map((m) => m.pronunciationScore)
    .filter((s) => s !== null && s !== undefined);
  const pronunciationAvg =
    speechScores.length > 0
      ? Math.round(speechScores.reduce((a, b) => a + b, 0) / speechScores.length)
      : null;

  const missionRatio = totalMissions > 0 ? missionsCompleted / totalMissions : 1;
  const overallScore =
    userMessages.length === 0
      ? 0
      : Math.round(missionRatio * 40 + (grammarScore / 100) * 35 + (fluencyScore / 100) * 25);

  const combinedUser = userMessages.map((m) => m.contentEn.toLowerCase()).join(' ');
  const targetPhrases = Array.isArray(scenario?.targetPhrases) ? scenario.targetPhrases : [];
  const usedTargetPhrases = targetPhrases.filter((p) =>
    combinedUser.includes(p.replace(/\.\.\./g, '').trim().toLowerCase())
  );

  const keyUpgrades = userMessages
    .filter((m) => m.feedback && (!m.feedback.isNatural || m.feedback.suggestedPhrase))
    .map((m) => ({
      messageId: m.id,
      userSaid: m.contentEn,
      nativeUpgrade: m.feedback.nativeUpgrade,
      explanationVi: m.feedback.explanationVi,
      grammarTip: m.feedback.grammarTip,
      suggestedPhrase: m.feedback.suggestedPhrase || null
    }));

  return {
    overallScore,
    missionsCompleted,
    totalMissions,
    turnsCount: userMessages.length,
    grammarScore,
    fluencyScore,
    pronunciationAvg,
    usedTargetPhrases,
    keyUpgrades
  };
}
