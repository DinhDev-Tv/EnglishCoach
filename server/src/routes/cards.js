import { Router } from 'express';
import { z } from 'zod';
import {
  createCard,
  deleteCard,
  recordCardReview,
  updateCard,
  upsertCardsBatch
} from '../db/queries.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

const cardSchema = z.object({
  term: z.string().trim().min(1, 'Từ/cụm từ tiếng Anh không được để trống').max(200),
  meaningVi: z.string().trim().min(1, 'Nghĩa tiếng Việt không được để trống').max(300),
  phonetic: z.string().trim().max(120).optional(),
  partOfSpeech: z
    .string()
    .trim()
    .max(60)
    .optional()
    .transform((v) => (v && v.length > 0 ? v : 'phrase')),
  collocation: z.string().trim().max(250).optional(),
  exampleEn: z.string().trim().max(600).optional(),
  exampleVi: z.string().trim().max(600).optional(),
  memoryTip: z.string().trim().max(500).optional(),
  audioUrl: z.string().trim().max(500).optional()
});

const reviewSchema = z.object({
  rating: z.number().int().min(1).max(4),
  mode: z.enum(['flashcard', 'quiz', 'typing', 'match']).default('flashcard')
});

router.post('/decks/:deckId/cards', async (req, res, next) => {
  try {
    const deckId = Number(req.params.deckId);
    if (!Number.isInteger(deckId) || deckId <= 0) {
      return res.status(400).json({ error: 'ID bộ thẻ không hợp lệ.' });
    }

    if (Array.isArray(req.body?.cards)) {
      const batchParsed = z.array(cardSchema).min(1).max(100).safeParse(req.body.cards);
      if (!batchParsed.success) {
        return res.status(400).json({ error: batchParsed.error.issues[0]?.message || 'Danh sách thẻ không hợp lệ' });
      }
      const results = await upsertCardsBatch(req.user.id, deckId, batchParsed.data, 'user');
      if (!results) {
        return res.status(404).json({ error: 'Không tìm thấy bộ thẻ.' });
      }
      return res.status(201).json({ results });
    }

    const parsed = cardSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Dữ liệu thẻ không hợp lệ' });
    }

    const card = await createCard(req.user.id, deckId, parsed.data, 'user');
    if (!card) {
      return res.status(404).json({ error: 'Không tìm thấy bộ thẻ.' });
    }
    return res.status(201).json({ card });
  } catch (err) {
    return next(err);
  }
});

router.put('/cards/:id', async (req, res, next) => {
  try {
    const cardId = Number(req.params.id);
    if (!Number.isInteger(cardId) || cardId <= 0) {
      return res.status(400).json({ error: 'ID thẻ không hợp lệ.' });
    }
    const parsed = cardSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Dữ liệu không hợp lệ' });
    }
    const card = await updateCard(req.user.id, cardId, parsed.data);
    if (!card) {
      return res.status(404).json({ error: 'Không tìm thấy thẻ.' });
    }
    return res.json({ card });
  } catch (err) {
    return next(err);
  }
});

router.delete('/cards/:id', async (req, res, next) => {
  try {
    const cardId = Number(req.params.id);
    if (!Number.isInteger(cardId) || cardId <= 0) {
      return res.status(400).json({ error: 'ID thẻ không hợp lệ.' });
    }
    const deleted = await deleteCard(req.user.id, cardId);
    if (!deleted) {
      return res.status(404).json({ error: 'Không tìm thấy thẻ.' });
    }
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
});

router.post('/cards/:id/review', async (req, res, next) => {
  try {
    const cardId = Number(req.params.id);
    if (!Number.isInteger(cardId) || cardId <= 0) {
      return res.status(400).json({ error: 'ID thẻ không hợp lệ.' });
    }
    const parsed = reviewSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Dữ liệu đánh giá không hợp lệ' });
    }
    const card = await recordCardReview(req.user.id, cardId, parsed.data.rating, parsed.data.mode);
    if (!card) {
      return res.status(404).json({ error: 'Không tìm thấy thẻ.' });
    }
    return res.json({ card });
  } catch (err) {
    return next(err);
  }
});

export default router;
