import { Router } from 'express';
import { z } from 'zod';
import {
  createDeck,
  deleteDeck,
  getDeckById,
  listCardsByDeck,
  listDecks,
  updateDeck
} from '../db/queries.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

const deckSchema = z.object({
  title: z.string().trim().min(1, 'Tên bộ thẻ không được để trống').max(160),
  description: z.string().trim().max(500).optional(),
  category: z.string().trim().min(1).max(80).optional(),
  level: z.string().trim().min(1).max(40).optional()
});

router.get('/', async (req, res, next) => {
  try {
    const search = typeof req.query.search === 'string' ? req.query.search : '';
    const category = typeof req.query.category === 'string' ? req.query.category : '';
    const level = typeof req.query.level === 'string' ? req.query.level : '';
    const decks = await listDecks(req.user.id, search, category, level);
    return res.json({ decks });
  } catch (err) {
    return next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const parsed = deckSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Dữ liệu bộ thẻ không hợp lệ' });
    }
    const deck = await createDeck(req.user.id, { ...parsed.data, source: 'user' });
    return res.status(201).json({ deck });
  } catch (err) {
    return next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const deckId = Number(req.params.id);
    if (!Number.isInteger(deckId) || deckId <= 0) {
      return res.status(400).json({ error: 'ID bộ thẻ không hợp lệ.' });
    }
    const deck = await getDeckById(req.user.id, deckId);
    if (!deck) {
      return res.status(404).json({ error: 'Không tìm thấy bộ thẻ.' });
    }
    const cards = await listCardsByDeck(req.user.id, deckId);
    return res.json({ deck, cards });
  } catch (err) {
    return next(err);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const deckId = Number(req.params.id);
    if (!Number.isInteger(deckId) || deckId <= 0) {
      return res.status(400).json({ error: 'ID bộ thẻ không hợp lệ.' });
    }
    const parsed = deckSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Dữ liệu không hợp lệ' });
    }
    const deck = await updateDeck(req.user.id, deckId, parsed.data);
    if (!deck) {
      return res.status(404).json({ error: 'Không tìm thấy bộ thẻ.' });
    }
    return res.json({ deck });
  } catch (err) {
    return next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const deckId = Number(req.params.id);
    if (!Number.isInteger(deckId) || deckId <= 0) {
      return res.status(400).json({ error: 'ID bộ thẻ không hợp lệ.' });
    }
    const deleted = await deleteDeck(req.user.id, deckId);
    if (!deleted) {
      return res.status(404).json({ error: 'Không tìm thấy bộ thẻ.' });
    }
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
});

export default router;
