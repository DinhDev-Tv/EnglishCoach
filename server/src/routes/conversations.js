import { Router } from 'express';
import { z } from 'zod';
import { config } from '../config.js';
import {
  buildCustomScenario,
  CONVERSATION_SCENARIOS,
  getScenarioBySlug
} from '../db/conversationScenarios.js';
import {
  appendConversationMessage,
  createConversationSession,
  createDeck,
  deleteConversationSession,
  findDeckByTitle,
  getConversationDetail,
  listConversationSessions,
  updateConversationMessageFeedback,
  updateConversationSession,
  upsertCardsBatch
} from '../db/queries.js';
import { requireAuth } from '../middleware/auth.js';
import { buildSessionSummary, generateCoachTurn } from '../services/aiCoachService.js';

const router = Router();
router.use(requireAuth);

const createSessionSchema = z.object({
  scenarioSlug: z.string().trim().optional(),
  isCustom: z.boolean().optional(),
  titleVi: z.string().trim().max(200).optional(),
  topic: z.string().trim().max(100).optional(),
  level: z.string().trim().max(32).optional(),
  persona: z.string().trim().max(160).optional(),
  customContext: z.string().trim().max(600).optional()
});

const sendMessageSchema = z.object({
  contentEn: z.string().trim().min(1, 'Vui lòng nhập hoặc nói câu tiếng Anh của bạn.').max(1500),
  pronunciationScore: z.number().int().min(0).max(100).optional()
});

const savePhraseSchema = z.object({
  term: z.string().trim().min(1).max(200),
  phonetic: z.string().trim().max(120).optional(),
  partOfSpeech: z.string().trim().max(60).optional(),
  meaningVi: z.string().trim().min(1).max(300),
  exampleEn: z.string().trim().max(600).optional(),
  exampleVi: z.string().trim().max(600).optional(),
  memoryTip: z.string().trim().max(500).optional()
});

router.get('/scenarios', (_req, res) => {
  return res.json({
    scenarios: CONVERSATION_SCENARIOS,
    aiStatus: {
      serverGeminiConfigured: Boolean(config.geminiApiKey),
      model: config.geminiModel
    }
  });
});

router.get('/', async (req, res, next) => {
  try {
    const limit = req.query.limit ? Number(req.query.limit) : 20;
    const sessions = await listConversationSessions(req.user.id, limit);
    return res.json({ sessions });
  } catch (err) {
    return next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const parsed = createSessionSchema.safeParse(req.body);
    if (!parsed.success) {
      return res
        .status(400)
        .json({ error: parsed.error.issues[0]?.message || 'Dữ liệu tạo hội thoại không hợp lệ.' });
    }

    const body = parsed.data;
    const apiKeyOverride =
      typeof req.headers['x-gemini-api-key'] === 'string'
        ? req.headers['x-gemini-api-key'].trim()
        : '';

    let scenario;
    if (body.isCustom || !body.scenarioSlug) {
      if (!body.topic && !body.customContext && !body.titleVi) {
        return res
          .status(400)
          .json({ error: 'Vui lòng nhập chủ đề hoặc tình huống muốn luyện giao tiếp.' });
      }
      scenario = buildCustomScenario({
        titleVi: body.titleVi || body.topic,
        topic: body.topic || 'Giao tiếp tự do',
        level: body.level || 'B1',
        persona: body.persona || 'Giáo viên Tiếng Anh bản xứ thân thiện',
        customContext: body.customContext || body.topic || ''
      });
    } else {
      scenario = getScenarioBySlug(body.scenarioSlug);
      if (!scenario) {
        return res.status(404).json({ error: 'Không tìm thấy kịch bản giao tiếp.' });
      }
    }

    const missions = (scenario.missions || []).map((m) => ({
      ...m,
      completed: false
    }));

    const engineUsed = apiKeyOverride || config.geminiApiKey ? 'gemini' : 'offline';
    const session = await createConversationSession(req.user.id, {
      scenarioSlug: scenario.slug,
      titleVi: scenario.titleVi,
      titleEn: scenario.titleEn,
      topic: scenario.topic,
      level: scenario.level,
      persona: scenario.persona,
      customContext: scenario.customContext || '',
      missions,
      engineUsed
    });

    const openingMessage = await appendConversationMessage(session.id, {
      role: 'assistant',
      contentEn: scenario.openingEn,
      contentVi: scenario.openingVi,
      hints: scenario.initialHints
    });

    return res.status(201).json({
      session,
      messages: [openingMessage],
      scenario
    });
  } catch (err) {
    return next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'ID hội thoại không hợp lệ.' });
    }
    const detail = await getConversationDetail(req.user.id, id);
    if (!detail) {
      return res.status(404).json({ error: 'Không tìm thấy phiên hội thoại.' });
    }
    const scenario =
      getScenarioBySlug(detail.session.scenarioSlug) ||
      buildCustomScenario({
        titleVi: detail.session.titleVi,
        topic: detail.session.topic,
        level: detail.session.level,
        persona: detail.session.persona,
        customContext: detail.session.customContext
      });
    return res.json({ ...detail, scenario });
  } catch (err) {
    return next(err);
  }
});

router.post('/:id/message', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'ID hội thoại không hợp lệ.' });
    }
    const parsed = sendMessageSchema.safeParse(req.body);
    if (!parsed.success) {
      return res
        .status(400)
        .json({ error: parsed.error.issues[0]?.message || 'Tin nhắn không hợp lệ.' });
    }

    const detail = await getConversationDetail(req.user.id, id);
    if (!detail) {
      return res.status(404).json({ error: 'Không tìm thấy phiên hội thoại.' });
    }

    const scenario =
      getScenarioBySlug(detail.session.scenarioSlug) ||
      buildCustomScenario({
        titleVi: detail.session.titleVi,
        topic: detail.session.topic,
        level: detail.session.level,
        persona: detail.session.persona,
        customContext: detail.session.customContext
      });

    const userMsgRow = await appendConversationMessage(detail.session.id, {
      role: 'user',
      contentEn: parsed.data.contentEn,
      pronunciationScore: parsed.data.pronunciationScore
    });

    const apiKeyOverride =
      typeof req.headers['x-gemini-api-key'] === 'string'
        ? req.headers['x-gemini-api-key'].trim()
        : '';

    const turnResult = await generateCoachTurn({
      scenario,
      session: detail.session,
      history: detail.messages,
      userMessage: parsed.data.contentEn,
      apiKeyOverride
    });

    const updatedUserMsg = await updateConversationMessageFeedback(
      userMsgRow.id,
      turnResult.feedback
    );

    const assistantMsg = await appendConversationMessage(detail.session.id, {
      role: 'assistant',
      contentEn: turnResult.replyEn,
      contentVi: turnResult.replyVi,
      hints: turnResult.nextHints
    });

    const updatedSession = await updateConversationSession(req.user.id, detail.session.id, {
      missions: turnResult.updatedMissions,
      engineUsed: turnResult.engine,
      turnCount: Number(detail.session.turnCount || 0) + 1
    });

    return res.json({
      session: updatedSession,
      userMessage: updatedUserMsg,
      assistantMessage: assistantMsg,
      engine: turnResult.engine,
      fallbackNotice: turnResult.fallbackNotice || '',
      shouldWrapUp: Boolean(turnResult.shouldWrapUp)
    });
  } catch (err) {
    return next(err);
  }
});

router.post('/:id/complete', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'ID hội thoại không hợp lệ.' });
    }
    const detail = await getConversationDetail(req.user.id, id);
    if (!detail) {
      return res.status(404).json({ error: 'Không tìm thấy phiên hội thoại.' });
    }

    const scenario = getScenarioBySlug(detail.session.scenarioSlug);
    const summary = buildSessionSummary({
      session: detail.session,
      messages: detail.messages,
      scenario
    });

    const session = await updateConversationSession(req.user.id, id, {
      status: 'completed',
      summary
    });

    return res.json({ session, summary });
  } catch (err) {
    return next(err);
  }
});

router.post('/:id/save-phrase', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'ID hội thoại không hợp lệ.' });
    }
    const parsed = savePhraseSchema.safeParse(req.body);
    if (!parsed.success) {
      return res
        .status(400)
        .json({ error: parsed.error.issues[0]?.message || 'Thông tin cụm từ chưa hợp lệ.' });
    }

    const detail = await getConversationDetail(req.user.id, id);
    if (!detail) {
      return res.status(404).json({ error: 'Không tìm thấy phiên hội thoại.' });
    }

    const deckTitle = '[AI Chat] Cụm từ giao tiếp hay';
    let deck = await findDeckByTitle(req.user.id, deckTitle);
    if (!deck) {
      deck = await createDeck(
        req.user.id,
        {
          title: deckTitle,
          description: 'Các cụm từ & mẫu câu tự nhiên được lưu từ Phòng Luyện Giao Tiếp AI.',
          category: 'AI Roleplay',
          level: detail.session.level || 'A2'
        },
        'mcp_teacher'
      );
    }

    const results = await upsertCardsBatch(req.user.id, deck.id, [parsed.data], 'mcp_teacher');
    return res.json({ saved: true, deck, card: results?.[0]?.card || null });
  } catch (err) {
    return next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'ID hội thoại không hợp lệ.' });
    }
    const deleted = await deleteConversationSession(req.user.id, id);
    if (!deleted) {
      return res.status(404).json({ error: 'Không tìm thấy phiên hội thoại.' });
    }
    return res.json({ deleted: true });
  } catch (err) {
    return next(err);
  }
});

export default router;
