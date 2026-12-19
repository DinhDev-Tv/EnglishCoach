import { Router } from 'express';
import { z } from 'zod';
import {
  deleteStudyMethod,
  listStudyMethods,
  updateStudyMethodById,
  upsertStudyMethod
} from '../db/queries.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

const methodSchema = z.object({
  slug: z.string().trim().min(2).max(120).optional(),
  title: z.string().trim().min(2, 'Tiêu đề tối thiểu 2 ký tự').max(200),
  category: z.enum(['focus', 'vocabulary', 'listening', 'speaking', 'roadmap', 'goal']).default('focus'),
  summary: z.string().trim().max(400).optional(),
  contentMarkdown: z.string().trim().min(1, 'Nội dung phương pháp không được để trống'),
  dailyMinutes: z.number().int().min(5).max(240).optional(),
  isActive: z.boolean().optional(),
  sortOrder: z.number().int().optional()
});

function toSlug(title) {
  return (
    title
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || `method-${Date.now()}`
  );
}

router.get('/', async (req, res, next) => {
  try {
    const category = typeof req.query.category === 'string' ? req.query.category : '';
    const onlyActive = req.query.onlyActive === 'true';
    const methods = await listStudyMethods(req.user.id, { category, onlyActive });
    return res.json({ methods });
  } catch (err) {
    return next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const parsed = methodSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Dữ liệu không hợp lệ' });
    }
    const payload = {
      ...parsed.data,
      slug: parsed.data.slug || toSlug(parsed.data.title)
    };
    const method = await upsertStudyMethod(req.user.id, payload, 'user');
    return res.status(201).json({ method });
  } catch (err) {
    return next(err);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const methodId = Number(req.params.id);
    if (!Number.isInteger(methodId) || methodId <= 0) {
      return res.status(400).json({ error: 'ID phương pháp không hợp lệ.' });
    }
    const parsed = methodSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Dữ liệu không hợp lệ' });
    }
    const method = await updateStudyMethodById(req.user.id, methodId, parsed.data, 'user');
    if (!method) {
      return res.status(404).json({ error: 'Không tìm thấy phương pháp học.' });
    }
    return res.json({ method });
  } catch (err) {
    return next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const methodId = Number(req.params.id);
    if (!Number.isInteger(methodId) || methodId <= 0) {
      return res.status(400).json({ error: 'ID phương pháp không hợp lệ.' });
    }
    const deleted = await deleteStudyMethod(req.user.id, { id: methodId });
    if (!deleted) {
      return res.status(404).json({ error: 'Không tìm thấy phương pháp học.' });
    }
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
});

export default router;
