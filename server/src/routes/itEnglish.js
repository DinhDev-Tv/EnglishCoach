import { Router } from 'express';
import { z } from 'zod';
import { config } from '../config.js';
import {
  IT_DICTATION_DRILLS_SEED,
  IT_GLOSSARY_SEED,
  IT_WORKPLACE_TEMPLATES_SEED,
  SAMPLE_CUSTOM_DOCS
} from '../db/itEnglishSeed.js';
import {
  getItDocumentBySlugOrId,
  getItEnglishSummary,
  listItDocuments,
  listItListeningLessons,
  saveItTermsToDeck,
  upsertItDocProgress,
  upsertItListeningProgress
} from '../db/queries.js';
import { requireAuth } from '../middleware/auth.js';
import { analyzeItDocument } from '../services/itDocAnalyzerService.js';

const router = Router();
router.use(requireAuth);

const docProgressSchema = z.object({
  completed: z.boolean().optional(),
  quizScore: z.number().int().min(0).max(100).optional(),
  incrementRead: z.boolean().optional(),
  savedNotes: z.string().max(4000).optional()
});

const listeningProgressSchema = z.object({
  completed: z.boolean().optional(),
  quizScore: z.number().int().min(0).max(100).optional(),
  dictationScore: z.number().int().min(0).max(100).optional(),
  incrementListen: z.boolean().optional(),
  notes: z.string().max(4000).optional()
});

const analyzeDocSchema = z.object({
  text: z
    .string()
    .trim()
    .min(40, 'Vui lòng dán ít nhất 40 ký tự tiếng Anh chuyên ngành để phân tích.')
    .max(6000, 'Đoạn văn bản tối đa 6.000 ký tự cho mỗi lần phân tích.'),
  domain: z.string().trim().max(80).optional(),
  level: z.string().trim().max(40).optional()
});

const saveTermsSchema = z.object({
  terms: z
    .array(
      z.object({
        term: z.string().trim().min(1).max(200),
        phonetic: z.string().max(120).optional(),
        partOfSpeech: z.string().max(60).optional(),
        meaningVi: z.string().trim().min(1).max(300),
        domain: z.string().max(80).optional(),
        falseFriendNoteVi: z.string().max(500).optional(),
        exampleEn: z.string().max(600).optional(),
        exampleVi: z.string().max(600).optional(),
        memoryTip: z.string().max(500).optional()
      })
    )
    .min(1)
    .max(30)
});

router.get('/overview', async (req, res, next) => {
  try {
    const summary = await getItEnglishSummary(req.user.id);
    const domains = Array.from(new Set(IT_GLOSSARY_SEED.map((g) => g.domain)));
    const levels = ['A2-B1', 'B1', 'B1-B2', 'B2', 'B2-C1'];
    return res.json({
      summary,
      domains,
      levels,
      glossary: IT_GLOSSARY_SEED,
      dictationDrills: IT_DICTATION_DRILLS_SEED,
      templates: IT_WORKPLACE_TEMPLATES_SEED,
      sampleDocs: SAMPLE_CUSTOM_DOCS,
      aiStatus: {
        serverGeminiConfigured: Boolean(config.geminiApiKey),
        model: config.geminiModel || 'gemini-4-hydrogen'
      }
    });
  } catch (err) {
    return next(err);
  }
});

router.get('/docs', async (req, res, next) => {
  try {
    const { domain = '', level = '', search = '' } = req.query;
    const [documents, summary] = await Promise.all([
      listItDocuments(req.user.id, { domain, level, search }),
      getItEnglishSummary(req.user.id)
    ]);
    return res.json({ documents, summary });
  } catch (err) {
    return next(err);
  }
});

router.get('/docs/:slugOrId', async (req, res, next) => {
  try {
    const doc = await getItDocumentBySlugOrId(req.user.id, req.params.slugOrId);
    if (!doc) {
      return res.status(404).json({ error: 'Không tìm thấy tài liệu IT này.' });
    }
    return res.json({ document: doc });
  } catch (err) {
    return next(err);
  }
});

router.put('/docs/:id/progress', async (req, res, next) => {
  try {
    const docId = Number(req.params.id);
    if (!Number.isInteger(docId) || docId <= 0) {
      return res.status(400).json({ error: 'ID tài liệu không hợp lệ.' });
    }
    const parsed = docProgressSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Dữ liệu tiến độ không hợp lệ.' });
    }

    const updated = await upsertItDocProgress(req.user.id, docId, parsed.data);
    if (!updated) {
      return res.status(404).json({ error: 'Không tìm thấy tài liệu IT này.' });
    }
    const summary = await getItEnglishSummary(req.user.id);
    return res.json({ document: updated, summary });
  } catch (err) {
    return next(err);
  }
});

router.post('/analyze-doc', async (req, res, next) => {
  try {
    const parsed = analyzeDocSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Nội dung phân tích chưa hợp lệ.' });
    }

    const apiKeyOverride = String(req.headers['x-gemini-api-key'] || '').trim();
    const analysis = await analyzeItDocument({
      text: parsed.data.text,
      domain: parsed.data.domain || 'General IT',
      level: parsed.data.level || 'B1',
      apiKeyOverride
    });

    return res.json({ analysis });
  } catch (err) {
    return next(err);
  }
});

router.get('/listening', async (req, res, next) => {
  try {
    const { topic = '', level = '', search = '' } = req.query;
    const [lessons, summary] = await Promise.all([
      listItListeningLessons(req.user.id, { topic, level, search }),
      getItEnglishSummary(req.user.id)
    ]);
    return res.json({ lessons, summary });
  } catch (err) {
    return next(err);
  }
});

router.put('/listening/:id/progress', async (req, res, next) => {
  try {
    const lessonId = Number(req.params.id);
    if (!Number.isInteger(lessonId) || lessonId <= 0) {
      return res.status(400).json({ error: 'ID bài nghe IT không hợp lệ.' });
    }
    const parsed = listeningProgressSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Dữ liệu bài nghe chưa hợp lệ.' });
    }

    const updated = await upsertItListeningProgress(req.user.id, lessonId, parsed.data);
    if (!updated) {
      return res.status(404).json({ error: 'Không tìm thấy bài nghe IT này.' });
    }
    const summary = await getItEnglishSummary(req.user.id);
    return res.json({ lesson: updated, summary });
  } catch (err) {
    return next(err);
  }
});

router.post('/save-terms', async (req, res, next) => {
  try {
    const parsed = saveTermsSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Danh sách thuật ngữ chưa hợp lệ.' });
    }

    const result = await saveItTermsToDeck(req.user.id, parsed.data.terms);
    const summary = await getItEnglishSummary(req.user.id);
    return res.json({
      ...result,
      summary
    });
  } catch (err) {
    return next(err);
  }
});

export default router;
