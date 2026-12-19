import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.js';
import { updateRoadmapProfile } from '../db/queries.js';
import {
  getHydratedRoadmap,
  getHydratedUnitDetail,
  getMilestoneTestPayload,
  getPlacementTestPayload,
  submitMilestoneTest,
  submitPlacementTest,
  toggleUnitTask
} from '../services/roadmapService.js';

const router = Router();
router.use(requireAuth);

const profilePatchSchema = z.object({
  targetLevel: z.string().trim().min(2).max(20).optional(),
  targetBand: z.number().min(3.0).max(9.0).optional(),
  focusTrack: z.enum(['general', 'workplace', 'it_english']).optional(),
  dailyGoalMinutes: z.number().int().min(10).max(120).optional(),
  recommendedStageId: z.string().trim().max(60).optional(),
  recommendedUnitSlug: z.string().trim().max(100).optional()
});

const toggleTaskSchema = z.object({
  taskId: z.enum(['learn-vocab', 'learn-grammar', 'practice-input', 'apply-output']),
  completed: z.boolean().optional().default(true),
  score: z.number().min(0).max(100).optional().default(0)
});

const submitPlacementSchema = z.object({
  answers: z.record(z.any()).default({}),
  targetLevel: z.string().trim().min(2).max(20).optional(),
  targetBand: z.number().min(3.0).max(9.0).optional(),
  focusTrack: z.enum(['general', 'workplace', 'it_english']).optional(),
  dailyGoalMinutes: z.number().int().min(10).max(120).optional()
});

const submitMilestoneSchema = z.object({
  answers: z.record(z.any()).default({})
});

// GET /api/roadmap — Full Mochi IELTS adaptive roadmap, 5-level SRS & skill diagnostic
router.get('/', async (req, res, next) => {
  try {
    const data = await getHydratedRoadmap(req.user.id);
    return res.json(data);
  } catch (err) {
    return next(err);
  }
});

// PUT /api/roadmap/profile — Update target band / focus track / daily goal
router.put('/profile', async (req, res, next) => {
  try {
    const parsed = profilePatchSchema.safeParse(req.body || {});
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Dữ liệu mục tiêu không hợp lệ.' });
    }
    const profile = await updateRoadmapProfile(req.user.id, parsed.data);
    return res.json({ profile });
  } catch (err) {
    return next(err);
  }
});

// GET /api/roadmap/units/:unitSlug — Hydrated closed-loop Unit Player
router.get('/units/:unitSlug', async (req, res, next) => {
  try {
    const detail = await getHydratedUnitDetail(req.user.id, req.params.unitSlug);
    if (!detail) {
      return res.status(404).json({ error: 'Không tìm thấy Unit trong lộ trình.' });
    }
    return res.json(detail);
  } catch (err) {
    return next(err);
  }
});

// PUT /api/roadmap/units/:unitSlug/tasks — Toggle/complete a Unit task
router.put('/units/:unitSlug/tasks', async (req, res, next) => {
  try {
    const parsed = toggleTaskSchema.safeParse(req.body || {});
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Task không hợp lệ.' });
    }
    const detail = await toggleUnitTask(req.user.id, req.params.unitSlug, parsed.data);
    if (!detail) {
      return res.status(404).json({ error: 'Không tìm thấy Unit trong lộ trình.' });
    }
    return res.json(detail);
  } catch (err) {
    return next(err);
  }
});

// GET /api/roadmap/placement — Fetch 4-skill placement diagnostic test
router.get('/placement', async (req, res, next) => {
  try {
    const payload = await getPlacementTestPayload(req.user.id);
    return res.json(payload);
  } catch (err) {
    return next(err);
  }
});

// POST /api/roadmap/placement/submit — Grade placement test & update profile
router.post('/placement/submit', async (req, res, next) => {
  try {
    const parsed = submitPlacementSchema.safeParse(req.body || {});
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Bài nộp không hợp lệ.' });
    }
    const result = await submitPlacementTest(req.user.id, parsed.data);
    return res.json(result);
  } catch (err) {
    return next(err);
  }
});

// GET /api/roadmap/milestones/:stageId — Fetch Stage Milestone Mini-Test
router.get('/milestones/:stageId', async (req, res, next) => {
  try {
    const payload = await getMilestoneTestPayload(req.user.id, req.params.stageId);
    if (!payload) {
      return res.status(404).json({ error: 'Không tìm thấy bài Mini-Test cho chặng này.' });
    }
    return res.json(payload);
  } catch (err) {
    return next(err);
  }
});

// POST /api/roadmap/milestones/:stageId/submit — Grade Milestone Mini-Test
router.post('/milestones/:stageId/submit', async (req, res, next) => {
  try {
    const parsed = submitMilestoneSchema.safeParse(req.body || {});
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Bài nộp không hợp lệ.' });
    }
    const result = await submitMilestoneTest(req.user.id, req.params.stageId, parsed.data);
    if (!result) {
      return res.status(404).json({ error: 'Không tìm thấy bài Mini-Test cho chặng này.' });
    }
    return res.json(result);
  } catch (err) {
    return next(err);
  }
});

export default router;
