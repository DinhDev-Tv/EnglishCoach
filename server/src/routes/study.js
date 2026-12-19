import { Router } from 'express';
import { z } from 'zod';
import {
  getDueCards,
  getLearningSummary,
  getQuizQuestions,
  getReviewCards,
  getReviewQuizQuestions,
  getSpeakingSummary,
  recordSpeakingAttempt
} from '../db/queries.js';
import { requireAuth } from '../middleware/auth.js';
import { transcribeSpokenAudio } from '../services/speechTranscribeService.js';

const router = Router();
router.use(requireAuth);

const speakingSchema = z.object({
  flashcardId: z.number().int().positive().nullable().optional(),
  targetType: z.enum(['term', 'sentence']).default('term'),
  targetText: z.string().trim().min(1).max(500),
  spokenText: z.string().trim().max(500).optional(),
  score: z.number().int().min(0).max(100),
  weakWords: z.array(z.string().trim().max(80)).max(30).optional()
});

const transcribeAudioSchema = z.object({
  audioBase64: z.string().min(16),
  mimeType: z.string().max(100).optional(),
  targetText: z.string().max(500).optional()
});

router.get('/summary', async (req, res, next) => {
  try {
    const summary = await getLearningSummary(req.user.id);
    return res.json({ summary });
  } catch (err) {
    return next(err);
  }
});

router.get('/due', async (req, res, next) => {
  try {
    const deckId = req.query.deckId ? Number(req.query.deckId) : null;
    const limit = req.query.limit ? Number(req.query.limit) : 30;
    const cards = await getDueCards(req.user.id, deckId, limit);
    return res.json({ cards });
  } catch (err) {
    return next(err);
  }
});

router.get('/review', async (req, res, next) => {
  try {
    const scope = typeof req.query.scope === 'string' ? req.query.scope.trim() : 'remembered';
    const rawDeckIds = typeof req.query.deckIds === 'string' ? req.query.deckIds : '';
    const deckIds = rawDeckIds
      .split(',')
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isInteger(n) && n > 0);
    const limit = req.query.limit ? Number(req.query.limit) : 40;
    const shuffleCards = req.query.shuffle !== 'false' && req.query.shuffle !== '0';

    const data = await getReviewCards(req.user.id, {
      scope,
      deckIds,
      limit,
      shuffleCards
    });
    return res.json(data);
  } catch (err) {
    return next(err);
  }
});

router.get('/review/quiz', async (req, res, next) => {
  try {
    const scope = typeof req.query.scope === 'string' ? req.query.scope.trim() : 'remembered';
    const rawDeckIds = typeof req.query.deckIds === 'string' ? req.query.deckIds : '';
    const deckIds = rawDeckIds
      .split(',')
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isInteger(n) && n > 0);
    const limit = req.query.limit ? Number(req.query.limit) : 20;
    const shuffleCards = req.query.shuffle !== 'false' && req.query.shuffle !== '0';

    const data = await getReviewQuizQuestions(req.user.id, {
      scope,
      deckIds,
      limit,
      shuffleCards
    });
    return res.json(data);
  } catch (err) {
    return next(err);
  }
});

router.get('/quiz/:deckId', async (req, res, next) => {
  try {
    const deckId = Number(req.params.deckId);
    if (!Number.isInteger(deckId) || deckId <= 0) {
      return res.status(400).json({ error: 'ID bộ thẻ không hợp lệ.' });
    }
    const count = req.query.count ? Number(req.query.count) : 15;
    const data = await getQuizQuestions(req.user.id, deckId, count);
    if (!data) {
      return res.status(404).json({ error: 'Không tìm thấy bộ thẻ.' });
    }
    return res.json(data);
  } catch (err) {
    return next(err);
  }
});

router.post('/speaking', async (req, res, next) => {
  try {
    const parsed = speakingSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Dữ liệu phát âm không hợp lệ.' });
    }
    const attempt = await recordSpeakingAttempt(req.user.id, parsed.data);
    return res.status(201).json({ attempt });
  } catch (err) {
    return next(err);
  }
});

router.get('/speaking/summary', async (req, res, next) => {
  try {
    const summary = await getSpeakingSummary(req.user.id);
    return res.json({ summary });
  } catch (err) {
    return next(err);
  }
});

router.post('/transcribe-audio', async (req, res, next) => {
  try {
    const parsed = transcribeAudioSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Dữ liệu ghi âm không hợp lệ.' });
    }
    const apiKeyOverride = typeof req.headers['x-gemini-api-key'] === 'string' ? req.headers['x-gemini-api-key'] : '';
    const result = await transcribeSpokenAudio({
      audioBase64: parsed.data.audioBase64,
      mimeType: parsed.data.mimeType,
      apiKeyOverride
    });
    return res.json({
      transcript: result.transcript,
      modelUsed: result.modelUsed
    });
  } catch (err) {
    if (err?.statusCode) {
      return res.status(err.statusCode).json({
        error: err.message,
        code: err.code || 'TRANSCRIBE_FAILED'
      });
    }
    return next(err);
  }
});

export default router;
