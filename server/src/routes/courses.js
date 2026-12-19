import { Router } from 'express';
import { z } from 'zod';
import {
  getCourseDetail,
  listCourses,
  upsertCourseLessonProgress
} from '../db/queries.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

const progressSchema = z.object({
  isCompleted: z.boolean().optional(),
  isBookmarked: z.boolean().optional(),
  notesMarkdown: z.string().max(20000).optional(),
  practiceChecklist: z.array(z.string().max(120)).max(20).optional()
});

router.get('/', async (req, res, next) => {
  try {
    const category = typeof req.query.category === 'string' ? req.query.category : '';
    const search = typeof req.query.search === 'string' ? req.query.search : '';
    const courses = await listCourses(req.user.id, { category, search });
    return res.json({ courses });
  } catch (err) {
    return next(err);
  }
});

router.get('/:slugOrId', async (req, res, next) => {
  try {
    const detail = await getCourseDetail(req.user.id, req.params.slugOrId);
    if (!detail) {
      return res.status(404).json({ error: 'Không tìm thấy khóa học.' });
    }
    return res.json(detail);
  } catch (err) {
    return next(err);
  }
});

router.put('/lessons/:lessonId/progress', async (req, res, next) => {
  try {
    const lessonId = Number(req.params.lessonId);
    if (!Number.isInteger(lessonId) || lessonId <= 0) {
      return res.status(400).json({ error: 'ID bài học không hợp lệ.' });
    }
    const parsed = progressSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Dữ liệu tiến độ không hợp lệ.' });
    }
    const result = await upsertCourseLessonProgress(req.user.id, lessonId, parsed.data);
    if (!result) {
      return res.status(404).json({ error: 'Không tìm thấy bài học.' });
    }
    return res.json(result);
  } catch (err) {
    return next(err);
  }
});

export default router;
