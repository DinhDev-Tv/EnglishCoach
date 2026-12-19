import { Router } from 'express';
import { z } from 'zod';
import { config } from '../config.js';
import {
  deleteTeachingSession,
  getTeachingSessionById,
  listTeacherSkills,
  listTeachingSessions,
  updateTeachingSession,
  upsertTeacherSkill
} from '../db/queries.js';
import { requireAuth } from '../middleware/auth.js';
import {
  buildMemoryLedgerSnapshot,
  evaluateSessionOutput,
  generateTeacherSession
} from '../services/teacherSessionService.js';

const router = Router();
router.use(requireAuth);

const generateSchema = z.object({
  focusMode: z
    .enum(['auto', 'daily_life', 'workplace', 'it_english', 'speaking_fix', 'weak_review'])
    .optional()
    .default('auto'),
  level: z.string().trim().max(32).optional().default('auto'),
  topicHint: z.string().trim().max(160).optional().default(''),
  durationMinutes: z.number().int().min(10).max(60).optional().default(25),
  skillSlug: z.string().trim().max(100).optional().default('')
});

const updateSkillSchema = z.object({
  name: z.string().trim().min(2).max(160).optional(),
  category: z.string().trim().max(60).optional(),
  description: z.string().max(400).optional(),
  promptMarkdown: z.string().trim().min(20, 'Nội dung Skill prompt phải có ít nhất 20 ký tự.'),
  isDefault: z.boolean().optional(),
  isActive: z.boolean().optional()
});

const progressSchema = z.object({
  planSteps: z.array(z.any()).optional(),
  warmupQuestions: z.array(z.any()).optional(),
  warmupScore: z.number().int().min(0).max(100).optional(),
  completedStepsCount: z.number().int().min(0).max(20).optional(),
  status: z.enum(['active', 'completed']).optional()
});

const evaluateOutputSchema = z.object({
  userResponse: z
    .string()
    .trim()
    .min(5, 'Hãy nhập hoặc đọc ít nhất 1 câu tiếng Anh trước khi nộp bài.')
    .max(2500)
});

router.get('/', async (req, res, next) => {
  try {
    const limit = Math.min(Math.max(Number(req.query.limit || 15), 1), 50);
    const [sessions, skills, memoryLedger] = await Promise.all([
      listTeachingSessions(req.user.id, limit),
      listTeacherSkills({ onlyActive: true }),
      buildMemoryLedgerSnapshot(req.user.id)
    ]);
    return res.json({
      sessions,
      latestSession: sessions[0] || null,
      skills,
      memoryLedger,
      aiStatus: {
        serverGeminiConfigured: Boolean(config.geminiApiKey),
        model: config.geminiModel || 'gemini-4-hydrogen'
      }
    });
  } catch (err) {
    return next(err);
  }
});

router.get('/skills', async (_req, res, next) => {
  try {
    const skills = await listTeacherSkills({ onlyActive: false });
    return res.json({ skills });
  } catch (err) {
    return next(err);
  }
});

router.put('/skills/:slug', async (req, res, next) => {
  try {
    const parsed = updateSkillSchema.safeParse(req.body);
    if (!parsed.success) {
      return res
        .status(400)
        .json({ error: parsed.error.issues[0]?.message || 'Dữ liệu Skill chưa hợp lệ.' });
    }
    const skill = await upsertTeacherSkill(
      {
        slug: req.params.slug,
        ...parsed.data
      },
      'user_studio'
    );
    return res.json({ skill });
  } catch (err) {
    return next(err);
  }
});

router.post('/generate', async (req, res, next) => {
  try {
    const parsed = generateSchema.safeParse(req.body || {});
    if (!parsed.success) {
      return res
        .status(400)
        .json({ error: parsed.error.issues[0]?.message || 'Tham số tạo buổi học chưa hợp lệ.' });
    }

    const apiKeyOverride = String(req.headers['x-gemini-api-key'] || '').trim();
    const result = await generateTeacherSession({
      userId: req.user.id,
      ...parsed.data,
      apiKeyOverride
    });

    return res.status(201).json(result);
  } catch (err) {
    return next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'ID buổi học không hợp lệ.' });
    }
    const session = await getTeachingSessionById(req.user.id, id);
    if (!session) {
      return res.status(404).json({ error: 'Không tìm thấy buổi học này.' });
    }
    return res.json({ session });
  } catch (err) {
    return next(err);
  }
});

router.put('/:id/progress', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'ID buổi học không hợp lệ.' });
    }
    const parsed = progressSchema.safeParse(req.body || {});
    if (!parsed.success) {
      return res
        .status(400)
        .json({ error: parsed.error.issues[0]?.message || 'Tiến độ buổi học chưa hợp lệ.' });
    }
    const session = await updateTeachingSession(req.user.id, id, parsed.data);
    if (!session) {
      return res.status(404).json({ error: 'Không tìm thấy buổi học này.' });
    }
    return res.json({ session });
  } catch (err) {
    return next(err);
  }
});

router.post('/:id/evaluate-output', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'ID buổi học không hợp lệ.' });
    }
    const parsed = evaluateOutputSchema.safeParse(req.body || {});
    if (!parsed.success) {
      return res
        .status(400)
        .json({ error: parsed.error.issues[0]?.message || 'Nội dung bài nộp chưa hợp lệ.' });
    }

    const existing = await getTeachingSessionById(req.user.id, id);
    if (!existing) {
      return res.status(404).json({ error: 'Không tìm thấy buổi học này.' });
    }

    const apiKeyOverride = String(req.headers['x-gemini-api-key'] || '').trim();
    const evaluation = await evaluateSessionOutput({
      session: existing,
      userResponse: parsed.data.userResponse,
      apiKeyOverride
    });

    const nextOutputTask = {
      ...(existing.outputTask || {}),
      userResponse: parsed.data.userResponse,
      evaluation
    };
    const nextPlanSteps = (existing.planSteps || []).map((s) =>
      s.id === 'step-output' ? { ...s, completed: true } : s
    );

    const session = await updateTeachingSession(req.user.id, id, {
      outputTask: nextOutputTask,
      planSteps: nextPlanSteps,
      status: 'completed'
    });

    return res.json({ session, evaluation });
  } catch (err) {
    return next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'ID buổi học không hợp lệ.' });
    }
    const deleted = await deleteTeachingSession(req.user.id, id);
    if (!deleted) {
      return res.status(404).json({ error: 'Không tìm thấy buổi học này.' });
    }
    return res.json({ deleted: true });
  } catch (err) {
    return next(err);
  }
});

export default router;
