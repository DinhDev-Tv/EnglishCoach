import { Router } from 'express';
import { z } from 'zod';
import {
  getGrammarPracticeSet,
  getGrammarSummary,
  getGrammarTopicDetail,
  listGrammarMistakes,
  listGrammarTopics,
  rateGrammarTopic,
  recordGrammarPractice
} from '../db/queries.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

const practiceSubmitSchema = z.object({
  topicId: z.number().int().positive(),
  exerciseId: z.number().int().positive().optional(),
  isCorrect: z.boolean()
});

const ratingSchema = z.object({
  rating: z.number().int().min(1).max(4)
});

router.get('/topics', async (req, res, next) => {
  try {
    const category = typeof req.query.category === 'string' ? req.query.category : '';
    const group = typeof req.query.group === 'string' ? req.query.group : '';
    const tier = req.query.tier ? Number(req.query.tier) : 0;
    const level = typeof req.query.level === 'string' ? req.query.level : '';
    const [topics, summary] = await Promise.all([
      listGrammarTopics(req.user.id, { category, group, tier, level }),
      getGrammarSummary(req.user.id)
    ]);
    return res.json({ topics, summary });
  } catch (err) {
    return next(err);
  }
});

router.get('/topics/:slugOrId', async (req, res, next) => {
  try {
    const detail = await getGrammarTopicDetail(req.user.id, req.params.slugOrId);
    if (!detail) {
      return res.status(404).json({ error: 'Không tìm thấy chủ điểm ngữ pháp.' });
    }
    return res.json(detail);
  } catch (err) {
    return next(err);
  }
});

router.get('/mistakes', async (req, res, next) => {
  try {
    const mistakes = await listGrammarMistakes(req.user.id);
    return res.json({ count: mistakes.length, mistakes });
  } catch (err) {
    return next(err);
  }
});

router.get('/practice', async (req, res, next) => {
  try {
    const mode = typeof req.query.mode === 'string' ? req.query.mode : 'tier1';
    const category = typeof req.query.category === 'string' ? req.query.category : '';
    const topicId = req.query.topicId ? Number(req.query.topicId) : null;
    const questionType = typeof req.query.questionType === 'string' ? req.query.questionType : '';
    const limit = req.query.limit ? Number(req.query.limit) : 10;
    const exercises = await getGrammarPracticeSet(req.user.id, {
      mode,
      category,
      topicId,
      questionType,
      limit
    });
    return res.json({ mode, exercises });
  } catch (err) {
    return next(err);
  }
});

router.post('/practice/submit', async (req, res, next) => {
  try {
    const parsed = practiceSubmitSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Dữ liệu bài tập không hợp lệ.' });
    }
    const progress = await recordGrammarPractice(req.user.id, parsed.data);
    if (!progress) {
      return res.status(404).json({ error: 'Không tìm thấy chủ điểm ngữ pháp.' });
    }
    return res.json({ progress });
  } catch (err) {
    return next(err);
  }
});

router.post('/topics/:id/review-rating', async (req, res, next) => {
  try {
    const topicId = Number(req.params.id);
    if (!Number.isInteger(topicId) || topicId <= 0) {
      return res.status(400).json({ error: 'ID ngữ pháp không hợp lệ.' });
    }
    const parsed = ratingSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Mức đánh giá không hợp lệ.' });
    }
    const progress = await rateGrammarTopic(req.user.id, topicId, parsed.data.rating);
    if (!progress) {
      return res.status(404).json({ error: 'Không tìm thấy chủ điểm ngữ pháp.' });
    }
    return res.json({ progress });
  } catch (err) {
    return next(err);
  }
});

export default router;
