import {
  findRoadmapStage,
  findRoadmapUnit,
  getAllRoadmapUnits,
  PLACEMENT_TEST_QUESTIONS,
  ROADMAP_STAGES,
  STAGE_MILESTONE_TESTS,
  TARGET_GOAL_PRESETS
} from '../db/roadmapCurriculum.js';
import {
  getGrammarSummary,
  getGrammarTopicDetail,
  getItDocumentBySlugOrId,
  getLearningSummary,
  getMemoryLevelsSummary,
  getOrCreateRoadmapProfile,
  getSpeakingSummary,
  listAssessmentAttempts,
  listCardsByDeck,
  listConversationSessions,
  listDecks,
  listGrammarMistakes,
  listGrammarTopics,
  listItDocuments,
  listListeningLessons,
  listRoadmapUnitProgress,
  recordAssessmentAttempt,
  searchCards,
  updateRoadmapProfile,
  upsertRoadmapUnitProgress
} from '../db/queries.js';

const CEFR_RANK = { A1: 1, A2: 2, B1: 3, B2: 4, 'IT B1–B2': 4, C1: 5 };

function normalizeTokens(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9'\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

function scoreSpokenOverlap(expectedText, spokenText) {
  const expected = normalizeTokens(expectedText);
  const spoken = normalizeTokens(spokenText);
  if (expected.length === 0 || spoken.length === 0) return 0;

  const spokenCounts = new Map();
  for (const w of spoken) {
    spokenCounts.set(w, (spokenCounts.get(w) || 0) + 1);
  }
  let matched = 0;
  for (const w of expected) {
    const c = spokenCounts.get(w) || 0;
    if (c > 0) {
      matched += 1;
      spokenCounts.set(w, c - 1);
    }
  }
  return Math.round((matched / expected.length) * 100);
}

function mapPlacementBand(totalScore, focusTrack = 'general') {
  let assignedLevel = 'A1';
  let estimatedBand = 3.0;
  let recommendedStageId = 'stage-a1';
  let recommendedUnitSlug = 'a1-daily-routines';

  if (totalScore >= 88) {
    assignedLevel = 'C1';
    estimatedBand = 7.0;
    recommendedStageId = 'stage-c1';
    recommendedUnitSlug = 'c1-persuasion-nuance';
  } else if (totalScore >= 73) {
    assignedLevel = 'B2';
    estimatedBand = 6.0;
    recommendedStageId = 'stage-b2';
    recommendedUnitSlug = 'b2-problem-solving';
  } else if (totalScore >= 55) {
    assignedLevel = 'B1';
    estimatedBand = 5.0;
    recommendedStageId = 'stage-b1';
    recommendedUnitSlug = 'b1-focus-study-habits';
  } else if (totalScore >= 35) {
    assignedLevel = 'A2';
    estimatedBand = 4.0;
    recommendedStageId = 'stage-a2';
    recommendedUnitSlug = 'a2-commuting-plans';
  }

  // If learner explicitly chose IT Pro track and scored at least B1 (55%+), start right in IT Stage
  if (focusTrack === 'it_english' && totalScore >= 55) {
    recommendedStageId = 'stage-it';
    recommendedUnitSlug = 'it-api-backend-design';
  }

  return {
    assignedLevel,
    estimatedBand,
    recommendedStageId,
    recommendedUnitSlug
  };
}

function buildSkillDiagnosticVi({ vocabScore, grammarScore, listeningScore, speakingScore }) {
  const skills = [
    { key: 'vocab', labelVi: 'Từ vựng', score: vocabScore },
    { key: 'grammar', labelVi: 'Ngữ pháp', score: grammarScore },
    { key: 'listening', labelVi: 'Nghe hiểu', score: listeningScore },
    { key: 'speaking', labelVi: 'Nói & Phát âm', score: speakingScore }
  ].sort((a, b) => a.score - b.score);

  const weakest = skills[0];
  const strongest = skills[skills.length - 1];

  const tipsBySkill = {
    vocab:
      'Ưu tiên ôn đều Flashcards Thời Điểm Vàng 10 phút/ngày và học theo cụm collocation thay vì từ đơn.',
    grammar:
      'Tập trung sửa Sổ Lỗi Ngữ pháp và luyện đủ 4 dạng (Trắc nghiệm, Điền từ, Sửa lỗi, Ghép câu) trong từng Unit.',
    listening:
      'Nghe mỗi ngày 1 video Sub Việt ngắn (3–5 phút) theo kỹ thuật Nghe không phụ đề → Nghe đối chiếu Sub Việt → Nhại lại.',
    speaking:
      'Dành 5 phút cuối mỗi Unit đọc to câu mẫu với chấm điểm phát âm & nhập vai ngắn cùng Giáo viên AI.'
  };

  return {
    weakestSkill: weakest,
    strongestSkill: strongest,
    summaryVi: `Điểm mạnh nhất hiện tại là ${strongest.labelVi} (${strongest.score}/100), kỹ năng cần ưu tiên kéo lên trước là ${weakest.labelVi} (${weakest.score}/100).`,
    actionTipVi: tipsBySkill[weakest.key]
  };
}

function sanitizeQuestionsForClient(questions) {
  return questions.map((q) => ({
    id: q.id,
    skill: q.skill,
    level: q.level || '',
    mode: q.mode,
    promptVi: q.promptVi,
    promptEn: q.promptEn || '',
    audioText: q.audioText || '',
    options: Array.isArray(q.options) ? q.options : [],
    displaySentenceEn: q.displaySentenceEn || '',
    targetSentenceEn: q.targetSentenceEn || '',
    phonetic: q.phonetic || ''
  }));
}

function gradeAssessmentQuestions(questions, answersMap = {}) {
  const bySkill = {
    vocab: { weightedSum: 0, weightTotal: 0, correctCount: 0, totalCount: 0 },
    grammar: { weightedSum: 0, weightTotal: 0, correctCount: 0, totalCount: 0 },
    listening: { weightedSum: 0, weightTotal: 0, correctCount: 0, totalCount: 0 },
    speaking: { weightedSum: 0, weightTotal: 0, correctCount: 0, totalCount: 0 }
  };

  let overallWeighted = 0;
  let overallWeightTotal = 0;
  let totalCorrect = 0;
  const itemResults = [];

  for (const q of questions) {
    const weight = Number(q.weight || 1);
    const ans = answersMap[q.id];
    const bucket = bySkill[q.skill] || bySkill.vocab;
    bucket.totalCount += 1;
    bucket.weightTotal += weight;
    overallWeightTotal += weight;

    let itemScore = 0;
    let isCorrect = false;
    let userAnswerDisplay = '';
    let correctAnswerDisplay = '';

    if (q.mode === 'speak_aloud') {
      const providedScore =
        ans && typeof ans === 'object' && Number.isFinite(Number(ans.score))
          ? Math.min(100, Math.max(0, Math.round(Number(ans.score))))
          : null;
      const transcript =
        typeof ans === 'string' ? ans : String(ans?.transcript || ans?.text || '').trim();
      const computedScore =
        providedScore !== null
          ? providedScore
          : transcript
          ? scoreSpokenOverlap(q.targetSentenceEn || q.displaySentenceEn, transcript)
          : 0;
      itemScore = computedScore;
      isCorrect = computedScore >= 65;
      userAnswerDisplay = transcript || (providedScore !== null ? `Đã ghi âm (${providedScore}%)` : 'Chưa trả lời');
      correctAnswerDisplay = q.displaySentenceEn || q.targetSentenceEn;
    } else {
      const selectedIdx =
        ans && typeof ans === 'object' ? Number(ans.selectedIndex) : Number(ans);
      isCorrect = Number.isInteger(selectedIdx) && selectedIdx === q.correctIndex;
      itemScore = isCorrect ? 100 : 0;
      userAnswerDisplay =
        Number.isInteger(selectedIdx) && q.options?.[selectedIdx]
          ? q.options[selectedIdx]
          : 'Chưa chọn';
      correctAnswerDisplay = q.options?.[q.correctIndex] || '';
    }

    if (isCorrect) {
      bucket.correctCount += 1;
      totalCorrect += 1;
    }
    bucket.weightedSum += (itemScore / 100) * weight;
    overallWeighted += (itemScore / 100) * weight;

    itemResults.push({
      id: q.id,
      skill: q.skill,
      level: q.level || '',
      mode: q.mode,
      promptVi: q.promptVi,
      promptEn: q.promptEn || q.displaySentenceEn || '',
      isCorrect,
      itemScore,
      userAnswer: userAnswerDisplay,
      correctAnswer: correctAnswerDisplay,
      explanationVi: q.explanationVi || ''
    });
  }

  const skillScore = (s) =>
    s.weightTotal > 0 ? Math.round((s.weightedSum / s.weightTotal) * 100) : 0;

  const vocabScore = skillScore(bySkill.vocab);
  const grammarScore = skillScore(bySkill.grammar);
  const listeningScore = skillScore(bySkill.listening);
  const speakingScore = skillScore(bySkill.speaking);
  const totalScore =
    overallWeightTotal > 0 ? Math.round((overallWeighted / overallWeightTotal) * 100) : 0;

  return {
    totalScore,
    totalCorrect,
    totalQuestions: questions.length,
    vocabScore,
    grammarScore,
    listeningScore,
    speakingScore,
    itemResults
  };
}

function buildUnitTasks({
  unit,
  deck,
  grammarTopic,
  listeningLesson,
  itDoc,
  completedChatSlugs,
  savedTaskSet
}) {
  const deckTotalCards = Number(deck?.cardCount ?? deck?.totalCards ?? 0);
  const deckDueCards = Number(deck?.dueCount ?? deck?.dueCards ?? 0);
  const deckRememberedCards = Number(deck?.rememberedCount ?? deck?.rememberedCards ?? 0);

  const autoVocabDone = Boolean(
    deck && (deckRememberedCards >= 3 || (deckTotalCards > 0 && deckRememberedCards / deckTotalCards >= 0.4))
  );
  const autoGrammarDone = Boolean(
    grammarTopic &&
      (Number(grammarTopic.totalAttempts || 0) >= 2 || Number(grammarTopic.masteryScore || 0) >= 60)
  );
  const autoInputDone =
    unit.inputType === 'it_doc'
      ? Boolean(itDoc && (itDoc.completed || Number(itDoc.readCount || 0) >= 1))
      : Boolean(listeningLesson && (listeningLesson.completed || Number(listeningLesson.listenCount || 0) >= 1));

  const autoChatDone = Boolean(
    unit.chatPreset?.scenarioSlug && completedChatSlugs.has(unit.chatPreset.scenarioSlug)
  );

  const tasks = [
    {
      id: 'learn-vocab',
      stepOrder: 1,
      phase: 'Learn',
      type: 'vocab',
      titleVi: '1. Nạp cụm từ vựng cốt lõi',
      subtitleVi: deck
        ? `${deck.title} (${deckRememberedCards}/${deckTotalCards} thẻ đã nhớ)`
        : unit.vocabDeckTitle,
      completed: savedTaskSet.has('learn-vocab') || autoVocabDone,
      autoDetected: autoVocabDone,
      actionPath: deck ? `/decks/${deck.id}` : '/decks',
      actionLabelVi: deck ? 'Mở Flashcards' : 'Xem Bộ thẻ',
      meta: deck
        ? {
            deckId: deck.id,
            title: deck.title,
            totalCards: deckTotalCards,
            dueCards: deckDueCards,
            rememberedCards: deckRememberedCards
          }
        : null
    },
    {
      id: 'learn-grammar',
      stepOrder: 2,
      phase: 'Practice',
      type: 'grammar',
      titleVi: '2. Nắm chắc 1 điểm Ngữ pháp',
      subtitleVi: grammarTopic
        ? `${grammarTopic.titleVi} (${grammarTopic.titleEn}) · Độ vững ${grammarTopic.masteryScore || 0}%`
        : unit.grammarSlug,
      completed: savedTaskSet.has('learn-grammar') || autoGrammarDone,
      autoDetected: autoGrammarDone,
      actionPath: grammarTopic ? `/grammar/${grammarTopic.slug}` : '/grammar',
      actionLabelVi: 'Luyện Ngữ pháp',
      meta: grammarTopic
        ? {
            id: grammarTopic.id,
            slug: grammarTopic.slug,
            titleEn: grammarTopic.titleEn,
            titleVi: grammarTopic.titleVi,
            masteryScore: grammarTopic.masteryScore || 0,
            totalAttempts: grammarTopic.totalAttempts || 0
          }
        : null
    },
    {
      id: 'practice-input',
      stepOrder: 3,
      phase: 'Input',
      type: unit.inputType === 'it_doc' ? 'it_doc' : 'listening',
      titleVi:
        unit.inputType === 'it_doc'
          ? '3. Đọc tài liệu IT thực chiến'
          : '3. Luyện nghe Video thực tế (Sub Việt)',
      subtitleVi:
        unit.inputType === 'it_doc'
          ? itDoc
            ? `${itDoc.titleVi} (${itDoc.domain} · ${itDoc.estimatedMinutes} phút)`
            : unit.itDocSlug
          : listeningLesson
          ? `${listeningLesson.titleVi} (${listeningLesson.durationMinutes} phút · Sub Việt)`
          : unit.listeningSlug,
      completed: savedTaskSet.has('practice-input') || autoInputDone,
      autoDetected: autoInputDone,
      actionPath: unit.inputType === 'it_doc' ? '/it-english' : '/listening',
      actionLabelVi: unit.inputType === 'it_doc' ? 'Mở IT Docs' : 'Xem Video Nghe',
      meta:
        unit.inputType === 'it_doc'
          ? itDoc
            ? {
                id: itDoc.id,
                slug: itDoc.slug,
                titleEn: itDoc.titleEn,
                titleVi: itDoc.titleVi,
                domain: itDoc.domain,
                completed: Boolean(itDoc.completed)
              }
            : null
          : listeningLesson
          ? {
              id: listeningLesson.id,
              slug: listeningLesson.slug,
              titleEn: listeningLesson.titleEn,
              titleVi: listeningLesson.titleVi,
              youtubeId: listeningLesson.youtubeId,
              durationMinutes: listeningLesson.durationMinutes,
              completed: Boolean(listeningLesson.completed)
            }
          : null
    },
    {
      id: 'apply-output',
      stepOrder: 4,
      phase: 'Apply',
      type: 'speaking_chat',
      titleVi: '4. Nói & Nhập vai chốt bài (Output)',
      subtitleVi: unit.chatPreset?.labelVi || 'Đọc câu mẫu & hội thoại 1–1 cùng Giáo viên AI',
      completed: savedTaskSet.has('apply-output') || autoChatDone,
      autoDetected: autoChatDone,
      actionPath: buildChatActionPath(unit.chatPreset),
      actionLabelVi: 'Nhập vai AI 1–1',
      meta: unit.chatPreset || null
    }
  ];

  return tasks;
}

function buildChatActionPath(chatPreset) {
  if (!chatPreset) return '/chat';
  if (chatPreset.scenarioSlug) {
    return `/chat?scenarioSlug=${encodeURIComponent(chatPreset.scenarioSlug)}`;
  }
  const params = new URLSearchParams();
  if (chatPreset.customTopic) params.set('customTopic', chatPreset.customTopic);
  if (chatPreset.customLevel) params.set('customLevel', chatPreset.customLevel);
  if (chatPreset.customPersona) params.set('customPersona', chatPreset.customPersona);
  if (chatPreset.customContext) params.set('customContext', chatPreset.customContext);
  const qs = params.toString();
  return `/chat${qs ? `?${qs}` : ''}`;
}

export async function getHydratedRoadmap(userId) {
  const [
    profile,
    unitProgressRows,
    attempts,
    memoryLevels,
    decks,
    grammarTopics,
    grammarSummary,
    grammarMistakes,
    listeningData,
    itDocs,
    conversations,
    learningSummary,
    speakingSummary,
    weakCards
  ] = await Promise.all([
    getOrCreateRoadmapProfile(userId),
    listRoadmapUnitProgress(userId),
    listAssessmentAttempts(userId, 20),
    getMemoryLevelsSummary(userId),
    listDecks(userId),
    listGrammarTopics(userId),
    getGrammarSummary(userId),
    listGrammarMistakes(userId),
    listListeningLessons(userId),
    listItDocuments(userId),
    listConversationSessions(userId, 30),
    getLearningSummary(userId),
    getSpeakingSummary(userId),
    searchCards(userId, { onlyWeak: true, limit: 6 })
  ]);

  const progressMap = new Map(unitProgressRows.map((p) => [p.unitSlug, p]));
  const deckByTitle = new Map(decks.map((d) => [String(d.title || '').trim().toLowerCase(), d]));
  const grammarBySlug = new Map(grammarTopics.map((g) => [g.slug, g]));
  const listeningBySlug = new Map((listeningData.lessons || []).map((l) => [l.slug, l]));
  const itDocBySlug = new Map((itDocs || []).map((d) => [d.slug, d]));
  const completedChatSlugs = new Set(
    (conversations || [])
      .filter((c) => Number(c.turnCount || 0) >= 2 || c.status === 'completed')
      .map((c) => c.scenarioSlug)
  );

  // Best milestone attempt per stage
  const milestoneByStage = new Map();
  for (const att of attempts) {
    if (att.assessmentType === 'milestone' && att.stageId) {
      const prev = milestoneByStage.get(att.stageId);
      if (!prev || att.totalScore > prev.bestScore) {
        milestoneByStage.set(att.stageId, {
          passed: Boolean(att.passed || prev?.passed),
          bestScore: Math.max(att.totalScore, prev?.bestScore || 0),
          attemptsCount: (prev?.attemptsCount || 0) + 1,
          lastAttemptAt: prev?.lastAttemptAt || att.createdAt
        });
      } else {
        milestoneByStage.set(att.stageId, {
          ...prev,
          passed: Boolean(prev.passed || att.passed),
          attemptsCount: prev.attemptsCount + 1
        });
      }
    }
  }

  let totalUnits = 0;
  let completedUnits = 0;
  const allHydratedUnits = [];

  const stages = ROADMAP_STAGES.map((stage) => {
    const stageUnits = stage.units.map((unit) => {
      totalUnits += 1;
      const saved = progressMap.get(unit.slug);
      const savedTaskSet = new Set(saved?.completedTasks || []);
      const deck = deckByTitle.get(String(unit.vocabDeckTitle || '').trim().toLowerCase()) || null;
      const grammarTopic = grammarBySlug.get(unit.grammarSlug) || null;
      const listeningLesson = unit.listeningSlug ? listeningBySlug.get(unit.listeningSlug) || null : null;
      const itDoc = unit.itDocSlug ? itDocBySlug.get(unit.itDocSlug) || null : null;

      const tasks = buildUnitTasks({
        unit,
        deck,
        grammarTopic,
        listeningLesson,
        itDoc,
        completedChatSlugs,
        savedTaskSet
      });

      const doneTasksCount = tasks.filter((t) => t.completed).length;
      const progressPct = Math.round((doneTasksCount / tasks.length) * 100);
      const status =
        doneTasksCount === tasks.length || saved?.status === 'completed'
          ? 'completed'
          : doneTasksCount > 0 || saved?.status === 'in_progress'
          ? 'in_progress'
          : 'not_started';

      if (status === 'completed') completedUnits += 1;

      const hydratedUnit = {
        slug: unit.slug,
        stageId: stage.id,
        stageCode: stage.code,
        stageTitleVi: stage.titleVi,
        order: unit.order,
        cefr: unit.cefr,
        estimatedMinutes: unit.estimatedMinutes,
        titleVi: unit.titleVi,
        subtitleVi: unit.subtitleVi,
        outcomeVi: unit.outcomeVi,
        sourceStandard: unit.sourceStandard || stage.sourceStandard || '',
        status,
        progressPct,
        doneTasksCount,
        totalTasksCount: tasks.length,
        tasks
      };
      allHydratedUnits.push(hydratedUnit);
      return hydratedUnit;
    });

    const stageCompletedUnits = stageUnits.filter((u) => u.status === 'completed').length;
    const stageProgressPct =
      stageUnits.length > 0
        ? Math.round(stageUnits.reduce((sum, u) => sum + u.progressPct, 0) / stageUnits.length)
        : 0;
    const milestoneInfo = milestoneByStage.get(stage.id) || {
      passed: false,
      bestScore: 0,
      attemptsCount: 0,
      lastAttemptAt: null
    };

    const isRecommendedStage = profile.recommendedStageId === stage.id;
    const isCompleted = milestoneInfo.passed || stageCompletedUnits === stageUnits.length;

    return {
      id: stage.id,
      order: stage.order,
      code: stage.code,
      planetKey: stage.planetKey || 'origin',
      planetNameVi: stage.planetNameVi || stage.titleVi,
      sourceStandard: stage.sourceStandard || '',
      cefr: stage.cefr,
      bandRange: stage.bandRange,
      targetBand: stage.targetBand,
      estimatedWeeks: stage.estimatedWeeks,
      colorTheme: stage.colorTheme,
      titleVi: stage.titleVi,
      subtitleVi: stage.subtitleVi,
      goalVi: stage.goalVi,
      milestoneSummaryVi: stage.milestoneSummaryVi,
      completedUnits: stageCompletedUnits,
      totalUnits: stageUnits.length,
      progressPct: stageProgressPct,
      isRecommendedStage,
      isCompleted,
      milestone: milestoneInfo,
      units: stageUnits
    };
  });

  // Choose the single unmistakable "Next Recommended Unit"
  const recommendedStageObj =
    stages.find((s) => s.id === profile.recommendedStageId) || stages[0];
  const recommendedStageOrder = Number(recommendedStageObj?.order || 1);

  // Compute Duolingo-style sequential unlocking per Stage & per Node (with Jump-Ahead support)
  let totalCompletedTasks = 0;
  let globalActiveNode = null;

  for (let i = 0; i < stages.length; i += 1) {
    const st = stages[i];
    const prevStage = i > 0 ? stages[i - 1] : null;
    const isUnlocked =
      i === 0 ||
      st.order <= recommendedStageOrder ||
      Boolean(prevStage?.isCompleted) ||
      st.completedUnits > 0 ||
      st.progressPct > 0 ||
      Boolean(st.milestone?.passed);

    st.isUnlocked = isUnlocked;
    // Jump-ahead test for a locked stage tests mastery of the preceding stage to prove readiness
    st.jumpTestStageId = i > 0 ? stages[i - 1].id : st.id;

    let stageFoundActive = false;
    for (const unit of st.units) {
      let unitHasOpenNode = false;
      for (const task of unit.tasks) {
        task.xpReward = task.id === 'apply-output' ? 30 : 20;
        if (task.completed) {
          totalCompletedTasks += 1;
          task.nodeState = 'completed';
          continue;
        }
        if (!isUnlocked) {
          task.nodeState = 'locked';
          continue;
        }
        if (!stageFoundActive) {
          task.nodeState = 'active';
          stageFoundActive = true;
          unitHasOpenNode = true;
          if (!globalActiveNode || st.id === recommendedStageObj.id) {
            if (!globalActiveNode || globalActiveNode.stageId !== recommendedStageObj.id) {
              globalActiveNode = {
                stageId: st.id,
                unitSlug: unit.slug,
                taskId: task.id,
                titleVi: task.titleVi,
                unitTitleVi: unit.titleVi
              };
            }
          }
        } else {
          task.nodeState = 'locked';
        }
      }
      unit.isUnlocked = isUnlocked && (unit.doneTasksCount > 0 || unitHasOpenNode || unit.status === 'completed');
    }

    st.milestoneNodeState = st.milestone?.passed
      ? 'completed'
      : isUnlocked && st.completedUnits === st.totalUnits
      ? 'active'
      : isUnlocked
      ? 'available'
      : 'locked';
  }

  let nextRecommendedUnit =
    recommendedStageObj.units.find((u) => u.slug === profile.recommendedUnitSlug && u.status !== 'completed') ||
    recommendedStageObj.units.find((u) => u.status !== 'completed') ||
    allHydratedUnits.find((u) => u.status !== 'completed') ||
    allHydratedUnits[0];

  const streakDays = Number(learningSummary?.streakDays || 0);
  const reviewedToday = Number(learningSummary?.reviewedToday || 0);
  const passedMilestonesCount = stages.filter((s) => s.milestone.passed).length;
  const totalXp =
    totalCompletedTasks * 20 +
    completedUnits * 50 +
    passedMilestonesCount * 150 +
    Number(memoryLevels?.studiedTotal || 0) * 5 +
    reviewedToday * 5;
  const dailyXpGoal = Math.max(30, Number(profile.dailyGoalMinutes || 25) * 2);
  const dailyXp = Math.min(999, reviewedToday * 5 + (totalCompletedTasks > 0 ? 20 : 0));
  const leagueName =
    totalXp >= 1800
      ? 'Giải Kim Cương'
      : totalXp >= 1000
      ? 'Giải Ngọc Lục Bảo'
      : totalXp >= 500
      ? 'Giải Vàng'
      : totalXp >= 200
      ? 'Giải Bạc'
      : 'Giải Đồng';

  const gamification = {
    xp: totalXp,
    dailyXp,
    dailyXpGoal,
    streakDays,
    crownsCount: completedUnits + passedMilestonesCount,
    leagueName,
    activeNode: globalActiveNode,
    dailyQuests: [
      {
        id: 'quest-xp',
        titleVi: `Kiếm ${dailyXpGoal} XP hôm nay`,
        current: Math.min(dailyXpGoal, dailyXp),
        target: dailyXpGoal,
        completed: dailyXp >= dailyXpGoal,
        color: 'gold'
      },
      {
        id: 'quest-srs',
        titleVi: 'Ôn 5 thẻ Thời Điểm Vàng',
        current: Math.min(5, reviewedToday),
        target: 5,
        completed: reviewedToday >= 5,
        color: 'green'
      },
      {
        id: 'quest-node',
        titleVi: 'Hoàn thành 1 nốt trên Cây lộ trình',
        current: totalCompletedTasks > 0 ? 1 : 0,
        target: 1,
        completed: totalCompletedTasks > 0,
        color: 'blue'
      }
    ]
  };

  // Live 4-skill scores: blend verified assessment baseline with real-time DB mastery
  const liveVocabSignal =
    memoryLevels.totalCards > 0
      ? Math.min(
          100,
          Math.round(
            (memoryLevels.studiedTotal / Math.max(1, Math.min(memoryLevels.totalCards, 60))) * 60 +
              (memoryLevels.masteredTotal / Math.max(1, Math.min(memoryLevels.totalCards, 40))) * 40
          )
        )
      : 0;
  const liveGrammarSignal = Number(grammarSummary?.avgMastery || 0);
  const liveListeningSignal =
    listeningData.summary?.totalLessons > 0
      ? Math.round(
          (listeningData.summary.completedCount / listeningData.summary.totalLessons) * 100
        )
      : 0;
  const liveSpeakingSignal = Number(speakingSummary?.avgScore || 0);

  const liveSkills = profile.placementCompleted
    ? {
        vocab: Math.min(100, Math.max(profile.vocabScore, Math.round(profile.vocabScore * 0.8 + liveVocabSignal * 0.2))),
        grammar: Math.min(100, Math.max(profile.grammarScore, Math.round(profile.grammarScore * 0.8 + liveGrammarSignal * 0.2))),
        listening: Math.min(100, Math.max(profile.listeningScore, Math.round(profile.listeningScore * 0.8 + liveListeningSignal * 0.2))),
        speaking: Math.min(100, Math.max(profile.speakingScore, Math.round(profile.speakingScore * 0.8 + liveSpeakingSignal * 0.2)))
      }
    : {
        vocab: liveVocabSignal,
        grammar: liveGrammarSignal,
        listening: liveListeningSignal,
        speaking: liveSpeakingSignal
      };

  const activeMistakes = Array.isArray(grammarMistakes?.mistakes)
    ? grammarMistakes.mistakes
    : Array.isArray(grammarMistakes)
    ? grammarMistakes
    : [];

  return {
    profile: {
      ...profile,
      liveSkills
    },
    progressSummary: {
      completedUnits,
      totalUnits,
      overallProgressPct: totalUnits > 0 ? Math.round((completedUnits / totalUnits) * 100) : 0,
      passedMilestonesCount,
      totalMilestonesCount: stages.length,
      streakDays,
      reviewedToday
    },
    gamification,
    memoryLevels,
    nextRecommendedUnit,
    stages,
    adaptiveGaps: {
      goldenDueCount: memoryLevels.goldenDueCount,
      totalDueCount: memoryLevels.totalDueCount,
      grammarMistakesCount: activeMistakes.length,
      topGrammarMistakes: activeMistakes.slice(0, 4).map((m) => ({
        topicSlug: m.topicSlug || m.slug,
        topicTitleVi: m.topicTitleVi || m.titleVi || '',
        prompt: m.prompt || '',
        wrongCount: Number(m.wrongCount || 1)
      })),
      weakCardsCount: weakCards.length,
      topWeakCards: weakCards.slice(0, 5).map((c) => ({
        id: c.id,
        deckId: c.deckId,
        term: c.term,
        meaningVi: c.meaningVi,
        lapseCount: c.lapseCount
      })),
      diagnostic: buildSkillDiagnosticVi({
        vocabScore: liveSkills.vocab,
        grammarScore: liveSkills.grammar,
        listeningScore: liveSkills.listening,
        speakingScore: liveSkills.speaking
      })
    },
    recentAttempts: attempts.slice(0, 8),
    goalPresets: TARGET_GOAL_PRESETS
  };
}

export async function getHydratedUnitDetail(userId, unitSlug) {
  const found = findRoadmapUnit(unitSlug);
  if (!found) return null;

  const { stage, unit } = found;
  const allUnits = getAllRoadmapUnits();
  const idx = allUnits.findIndex((u) => u.slug === unitSlug);
  const prevUnit = idx > 0 ? allUnits[idx - 1] : null;
  const nextUnit = idx >= 0 && idx < allUnits.length - 1 ? allUnits[idx + 1] : null;

  const [
    unitProgressRows,
    decks,
    grammarDetail,
    listeningData,
    itDocDetail,
    conversations
  ] = await Promise.all([
    listRoadmapUnitProgress(userId),
    listDecks(userId),
    getGrammarTopicDetail(userId, unit.grammarSlug).catch(() => null),
    listListeningLessons(userId),
    unit.itDocSlug ? getItDocumentBySlugOrId(userId, unit.itDocSlug).catch(() => null) : null,
    listConversationSessions(userId, 30)
  ]);

  const saved = unitProgressRows.find((p) => p.unitSlug === unitSlug) || null;
  const savedTaskSet = new Set(saved?.completedTasks || []);

  const deck =
    decks.find(
      (d) => String(d.title || '').trim().toLowerCase() === String(unit.vocabDeckTitle || '').trim().toLowerCase()
    ) || null;
  const previewCards = deck ? (await listCardsByDeck(userId, deck.id)).slice(0, 20) : [];

  const grammarTopic = grammarDetail?.topic || grammarDetail || null;
  const listeningLesson = unit.listeningSlug
    ? (listeningData.lessons || []).find((l) => l.slug === unit.listeningSlug) || null
    : null;
  const completedChatSlugs = new Set(
    (conversations || [])
      .filter((c) => Number(c.turnCount || 0) >= 2 || c.status === 'completed')
      .map((c) => c.scenarioSlug)
  );

  const tasks = buildUnitTasks({
    unit,
    deck,
    grammarTopic,
    listeningLesson,
    itDoc: itDocDetail,
    completedChatSlugs,
    savedTaskSet
  });

  const doneTasksCount = tasks.filter((t) => t.completed).length;
  const progressPct = Math.round((doneTasksCount / tasks.length) * 100);
  const status =
    doneTasksCount === tasks.length || saved?.status === 'completed'
      ? 'completed'
      : doneTasksCount > 0 || saved?.status === 'in_progress'
      ? 'in_progress'
      : 'not_started';

  return {
    stage: {
      id: stage.id,
      code: stage.code,
      planetKey: stage.planetKey || 'origin',
      planetNameVi: stage.planetNameVi || stage.titleVi,
      sourceStandard: stage.sourceStandard || '',
      cefr: stage.cefr,
      bandRange: stage.bandRange,
      titleVi: stage.titleVi,
      colorTheme: stage.colorTheme
    },
    unit: {
      slug: unit.slug,
      order: unit.order,
      cefr: unit.cefr,
      estimatedMinutes: unit.estimatedMinutes,
      titleVi: unit.titleVi,
      subtitleVi: unit.subtitleVi,
      outcomeVi: unit.outcomeVi,
      sourceStandard: unit.sourceStandard || stage.sourceStandard || '',
      inputType: unit.inputType,
      chatPreset: unit.chatPreset,
      outputDrill: unit.outputDrill,
      status,
      progressPct,
      doneTasksCount,
      totalTasksCount: tasks.length,
      savedScore: saved?.score || 0
    },
    tasks,
    deck,
    previewCards,
    grammarTopic: grammarTopic
      ? {
          id: grammarTopic.id,
          slug: grammarTopic.slug,
          titleEn: grammarTopic.titleEn,
          titleVi: grammarTopic.titleVi,
          level: grammarTopic.level,
          summary: grammarTopic.summary,
          formulaPositive: grammarTopic.formulaPositive,
          formulaNegative: grammarTopic.formulaNegative,
          formulaQuestion: grammarTopic.formulaQuestion,
          signalWords: grammarTopic.signalWords,
          reviewMethodTip: grammarTopic.reviewMethodTip,
          examples: Array.isArray(grammarTopic.examples) ? grammarTopic.examples.slice(0, 3) : [],
          masteryScore: grammarTopic.masteryScore || 0
        }
      : null,
    listeningLesson,
    itDoc: itDocDetail,
    navigation: {
      prevUnit: prevUnit ? { slug: prevUnit.slug, titleVi: prevUnit.titleVi } : null,
      nextUnit: nextUnit ? { slug: nextUnit.slug, titleVi: nextUnit.titleVi } : null,
      isLastInStage: unit.order === stage.units.length
    }
  };
}

export async function toggleUnitTask(userId, unitSlug, { taskId, completed = true, score = 0 }) {
  const found = findRoadmapUnit(unitSlug);
  if (!found) return null;

  const { stage } = found;
  const rows = await listRoadmapUnitProgress(userId);
  const existing = rows.find((r) => r.unitSlug === unitSlug);
  const taskSet = new Set(existing?.completedTasks || []);

  if (completed) {
    taskSet.add(taskId);
  } else {
    taskSet.delete(taskId);
  }

  const nextTasks = Array.from(taskSet);
  const status =
    nextTasks.length >= 4 ? 'completed' : nextTasks.length > 0 ? 'in_progress' : 'not_started';

  await upsertRoadmapUnitProgress(userId, {
    unitSlug,
    stageId: stage.id,
    completedTasks: nextTasks,
    status,
    score
  });

  // If unit just became completed, advance RecommendedUnitSlug to next uncompleted unit in roadmap
  if (status === 'completed') {
    const allUnits = getAllRoadmapUnits();
    const idx = allUnits.findIndex((u) => u.slug === unitSlug);
    if (idx >= 0 && idx < allUnits.length - 1) {
      const nextU = allUnits[idx + 1];
      await updateRoadmapProfile(userId, {
        recommendedStageId: nextU.stageId,
        recommendedUnitSlug: nextU.slug
      });
    }
  }

  return getHydratedUnitDetail(userId, unitSlug);
}

export async function getPlacementTestPayload(userId) {
  const [profile, attempts] = await Promise.all([
    getOrCreateRoadmapProfile(userId),
    listAssessmentAttempts(userId, 10)
  ]);

  const placementAttempts = attempts.filter((a) => a.assessmentType === 'placement');
  return {
    titleVi: 'Đánh giá Năng lực Đầu vào 4 Kỹ năng',
    subtitleVi: 'Chỉ 5 phút (12 câu ngắn) để xác định đúng trình độ CEFR, ước tính IELTS Band & lộ trình xuất phát chuẩn nhất.',
    estimatedMinutes: 5,
    profile,
    goalPresets: TARGET_GOAL_PRESETS,
    previousAttempts: placementAttempts,
    questions: sanitizeQuestionsForClient(PLACEMENT_TEST_QUESTIONS)
  };
}

export async function submitPlacementTest(
  userId,
  { answers = {}, targetLevel, targetBand, focusTrack, dailyGoalMinutes } = {}
) {
  const currentProfile = await getOrCreateRoadmapProfile(userId);
  const effectiveTrack = focusTrack || currentProfile.focusTrack || 'general';

  const graded = gradeAssessmentQuestions(PLACEMENT_TEST_QUESTIONS, answers);
  const placement = mapPlacementBand(graded.totalScore, effectiveTrack);
  const diagnostic = buildSkillDiagnosticVi(graded);

  const attempt = await recordAssessmentAttempt(userId, {
    assessmentType: 'placement',
    stageId: placement.recommendedStageId,
    totalScore: graded.totalScore,
    vocabScore: graded.vocabScore,
    grammarScore: graded.grammarScore,
    listeningScore: graded.listeningScore,
    speakingScore: graded.speakingScore,
    assignedLevel: placement.assignedLevel,
    estimatedBand: placement.estimatedBand,
    passed: true,
    breakdown: {
      diagnostic,
      itemResults: graded.itemResults
    }
  });

  const updatedProfile = await updateRoadmapProfile(userId, {
    placementCompleted: true,
    currentLevel: placement.assignedLevel,
    estimatedBand: placement.estimatedBand,
    targetLevel: targetLevel || currentProfile.targetLevel,
    targetBand: targetBand !== undefined ? Number(targetBand) : currentProfile.targetBand,
    focusTrack: effectiveTrack,
    dailyGoalMinutes:
      dailyGoalMinutes !== undefined ? Number(dailyGoalMinutes) : currentProfile.dailyGoalMinutes,
    vocabScore: graded.vocabScore,
    grammarScore: graded.grammarScore,
    listeningScore: graded.listeningScore,
    speakingScore: graded.speakingScore,
    recommendedStageId: placement.recommendedStageId,
    recommendedUnitSlug: placement.recommendedUnitSlug,
    lastDiagnostic: {
      ...diagnostic,
      assessedAt: new Date().toISOString(),
      totalScore: graded.totalScore
    }
  });

  const recStage = findRoadmapStage(placement.recommendedStageId);
  const recUnit = findRoadmapUnit(placement.recommendedUnitSlug)?.unit;

  return {
    attempt,
    profile: updatedProfile,
    result: {
      ...graded,
      ...placement,
      diagnostic,
      recommendedStageTitleVi: recStage?.titleVi || '',
      recommendedStageCode: recStage?.code || '',
      recommendedUnitTitleVi: recUnit?.titleVi || ''
    }
  };
}

export async function getMilestoneTestPayload(userId, stageId) {
  const stage = findRoadmapStage(stageId);
  const test = STAGE_MILESTONE_TESTS[stageId];
  if (!stage || !test) return null;

  const attempts = await listAssessmentAttempts(userId, 20);
  const stageAttempts = attempts.filter(
    (a) => a.assessmentType === 'milestone' && a.stageId === stageId
  );

  return {
    stage: {
      id: stage.id,
      code: stage.code,
      cefr: stage.cefr,
      bandRange: stage.bandRange,
      titleVi: stage.titleVi
    },
    titleVi: test.titleVi,
    subtitleVi: test.subtitleVi,
    passThreshold: test.passThreshold,
    awardLevel: test.awardLevel,
    awardBand: test.awardBand,
    previousAttempts: stageAttempts,
    questions: sanitizeQuestionsForClient(test.questions)
  };
}

export async function submitMilestoneTest(userId, stageId, { answers = {} } = {}) {
  const stage = findRoadmapStage(stageId);
  const test = STAGE_MILESTONE_TESTS[stageId];
  if (!stage || !test) return null;

  const currentProfile = await getOrCreateRoadmapProfile(userId);
  const graded = gradeAssessmentQuestions(test.questions, answers);
  const passed = graded.totalScore >= test.passThreshold;
  const diagnostic = buildSkillDiagnosticVi(graded);

  const attempt = await recordAssessmentAttempt(userId, {
    assessmentType: 'milestone',
    stageId,
    totalScore: graded.totalScore,
    vocabScore: graded.vocabScore,
    grammarScore: graded.grammarScore,
    listeningScore: graded.listeningScore,
    speakingScore: graded.speakingScore,
    assignedLevel: passed ? test.awardLevel : currentProfile.currentLevel,
    estimatedBand: passed
      ? Math.max(currentProfile.estimatedBand, test.awardBand)
      : currentProfile.estimatedBand,
    passed,
    breakdown: {
      diagnostic,
      itemResults: graded.itemResults
    }
  });

  // If passed, upgrade profile's band/level (never downgrade) and move recommendation to next stage
  let updatedProfile = currentProfile;
  let nextStage = null;
  if (passed) {
    const stageIdx = ROADMAP_STAGES.findIndex((s) => s.id === stageId);
    nextStage = stageIdx >= 0 && stageIdx < ROADMAP_STAGES.length - 1 ? ROADMAP_STAGES[stageIdx + 1] : null;
    const currentRank = CEFR_RANK[currentProfile.currentLevel] || 1;
    const awardRank = CEFR_RANK[test.awardLevel] || 1;

    updatedProfile = await updateRoadmapProfile(userId, {
      currentLevel: awardRank >= currentRank ? test.awardLevel : currentProfile.currentLevel,
      estimatedBand: Math.max(currentProfile.estimatedBand, test.awardBand),
      vocabScore: Math.max(currentProfile.vocabScore, graded.vocabScore),
      grammarScore: Math.max(currentProfile.grammarScore, graded.grammarScore),
      listeningScore: Math.max(currentProfile.listeningScore, graded.listeningScore),
      speakingScore: Math.max(currentProfile.speakingScore, graded.speakingScore),
      recommendedStageId: nextStage ? nextStage.id : stage.id,
      recommendedUnitSlug: nextStage ? nextStage.units[0].slug : stage.units[0].slug,
      lastDiagnostic: {
        ...diagnostic,
        assessedAt: new Date().toISOString(),
        totalScore: graded.totalScore,
        milestonePassedStageId: stageId
      }
    });
  }

  return {
    attempt,
    profile: updatedProfile,
    result: {
      ...graded,
      passed,
      passThreshold: test.passThreshold,
      awardLevel: test.awardLevel,
      awardBand: test.awardBand,
      diagnostic,
      nextStage: nextStage
        ? {
            id: nextStage.id,
            code: nextStage.code,
            titleVi: nextStage.titleVi,
            firstUnitSlug: nextStage.units[0].slug
          }
        : null
    }
  };
}
