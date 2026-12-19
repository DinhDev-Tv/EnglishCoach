import { Router } from 'express';
import { z } from 'zod';
import {
  createListeningLesson,
  deleteListeningLesson,
  listListeningLessons,
  upsertListeningProgress
} from '../db/queries.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

export function extractYoutubeId(input) {
  const raw = String(input || '').trim();
  if (!raw) return null;
  if (/^[a-zA-Z0-9_-]{11}$/.test(raw)) return raw;

  try {
    const parsed = new URL(raw);
    const host = parsed.hostname.replace(/^www\./i, '').toLowerCase();
    if (host === 'youtu.be') {
      const seg = parsed.pathname.split('/').filter(Boolean)[0];
      return seg && /^[a-zA-Z0-9_-]{11}$/.test(seg) ? seg : null;
    }
    if (host.endsWith('youtube.com')) {
      const vParam = parsed.searchParams.get('v');
      if (vParam && /^[a-zA-Z0-9_-]{11}$/.test(vParam)) return vParam;
      const parts = parsed.pathname.split('/').filter(Boolean);
      if (parts.length >= 2 && ['embed', 'shorts', 'live', 'v'].includes(parts[0])) {
        return /^[a-zA-Z0-9_-]{11}$/.test(parts[1]) ? parts[1] : null;
      }
    }
  } catch {
    return null;
  }
  return null;
}

function extractCaptionTracks(html) {
  const marker = '"captionTracks":';
  const idx = html.indexOf(marker);
  if (idx < 0) return [];

  const slice = html.slice(idx + marker.length);
  let depth = 0;
  let end = -1;
  let inStr = false;
  let escaped = false;

  for (let i = 0; i < slice.length; i += 1) {
    const ch = slice[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (ch === '\\') {
      escaped = true;
      continue;
    }
    if (ch === '"') {
      inStr = !inStr;
      continue;
    }
    if (inStr) continue;
    if (ch === '[') depth += 1;
    else if (ch === ']') {
      depth -= 1;
      if (depth === 0) {
        end = i + 1;
        break;
      }
    }
  }

  if (end <= 0) return [];
  try {
    const parsed = JSON.parse(slice.slice(0, end));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function verifyYoutubeVideo(urlOrId) {
  const youtubeId = extractYoutubeId(urlOrId);
  if (!youtubeId) {
    return {
      valid: false,
      error: 'Link hoặc ID YouTube không hợp lệ.'
    };
  }

  try {
    const [oembedRes, watchRes] = await Promise.all([
      fetch(
        `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${youtubeId}&format=json`,
        { signal: AbortSignal.timeout(7000) }
      ),
      fetch(`https://www.youtube.com/watch?v=${youtubeId}&hl=en`, {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Accept-Language': 'en-US,en;q=0.9'
        },
        signal: AbortSignal.timeout(9000)
      })
    ]);

    if (!oembedRes.ok || !watchRes.ok) {
      return {
        valid: false,
        youtubeId,
        error: 'Không tìm thấy video YouTube này hoặc video đang ở chế độ riêng tư.'
      };
    }

    const oembed = await oembedRes.json();
    const html = await watchRes.text();
    const playableInEmbed = /"playableInEmbed"\s*:\s*true/.test(html);
    const captionTracks = extractCaptionTracks(html);
    const hasViSub = captionTracks.some(
      (t) => t?.languageCode === 'vi' || String(t?.languageCode || '').startsWith('vi-')
    );
    const hasEnSub = captionTracks.some(
      (t) => t?.languageCode === 'en' || String(t?.languageCode || '').startsWith('en-')
    );
    const lenMatch = html.match(/"lengthSeconds"\s*:\s*"(\d+)"/);
    const durationSec = lenMatch ? Number(lenMatch[1]) : 0;
    const durationMinutes = durationSec > 0 ? Math.max(1, Math.round(durationSec / 60)) : 5;

    return {
      valid: true,
      youtubeId,
      titleEn: oembed?.title || `YouTube Video (${youtubeId})`,
      channelName: oembed?.author_name || 'YouTube',
      playableInEmbed,
      hasViSub,
      hasEnSub,
      durationMinutes,
      thumbnailUrl: `https://i.ytimg.com/vi/${youtubeId}/mqdefault.jpg`
    };
  } catch (err) {
    return {
      valid: false,
      youtubeId,
      error: `Không thể kiểm tra phụ đề YouTube lúc này: ${err?.message || 'Timeout'}`
    };
  }
}

const createSchema = z.object({
  youtubeUrl: z.string().trim().min(5, 'Vui lòng dán link hoặc ID YouTube'),
  titleVi: z.string().trim().min(2, 'Vui lòng nhập tiêu đề tiếng Việt').max(240),
  titleEn: z.string().trim().max(240).optional(),
  topic: z.string().trim().min(2, 'Vui lòng chọn hoặc nhập chủ đề').max(100),
  level: z.string().trim().max(40).default('B1'),
  speaker: z.string().trim().max(140).optional(),
  summaryVi: z.string().trim().max(600).optional()
});

const progressSchema = z.object({
  completed: z.boolean().optional(),
  quizScore: z.number().int().min(0).max(100).optional(),
  incrementListen: z.boolean().optional(),
  notes: z.string().max(10000).optional()
});

router.get('/', async (req, res, next) => {
  try {
    const data = await listListeningLessons(req.user.id, {
      topic: typeof req.query.topic === 'string' ? req.query.topic : '',
      level: typeof req.query.level === 'string' ? req.query.level : '',
      search: typeof req.query.search === 'string' ? req.query.search : '',
      status: typeof req.query.status === 'string' ? req.query.status : 'all'
    });
    return res.json(data);
  } catch (err) {
    return next(err);
  }
});

router.get('/check-youtube', async (req, res, next) => {
  try {
    const url = typeof req.query.url === 'string' ? req.query.url.trim() : '';
    if (!url) {
      return res.status(400).json({ valid: false, error: 'Thiếu tham số url YouTube.' });
    }
    const result = await verifyYoutubeVideo(url);
    if (!result.valid) {
      return res.status(400).json(result);
    }
    return res.json(result);
  } catch (err) {
    return next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const parsed = createSchema.safeParse(req.body);
    if (!parsed.success) {
      return res
        .status(400)
        .json({ error: parsed.error.issues[0]?.message || 'Dữ liệu bài nghe không hợp lệ.' });
    }

    const { youtubeUrl, titleVi, titleEn, topic, level, speaker, summaryVi } = parsed.data;
    const check = await verifyYoutubeVideo(youtubeUrl);
    if (!check.valid) {
      return res.status(400).json({ error: check.error });
    }
    if (!check.playableInEmbed) {
      return res.status(400).json({
        error: 'Video YouTube này không cho phép nhúng phát trực tiếp trong web app.'
      });
    }
    if (!check.hasViSub) {
      return res.status(400).json({
        error:
          'Video YouTube này chưa có phụ đề Tiếng Việt (CC: vi). Vui lòng chọn video khác có phụ đề Việt.'
      });
    }

    const lesson = await createListeningLesson(req.user.id, {
      youtubeId: check.youtubeId,
      titleEn: titleEn && titleEn.length > 0 ? titleEn : check.titleEn,
      titleVi,
      topic,
      level,
      speaker: speaker || check.channelName,
      channelName: check.channelName,
      durationMinutes: check.durationMinutes,
      hasEnSub: check.hasEnSub,
      summaryVi: summaryVi || '',
      keyPhrases: [],
      questions: []
    });

    return res.status(201).json({ lesson });
  } catch (err) {
    return next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const lessonId = Number(req.params.id);
    if (!Number.isInteger(lessonId) || lessonId <= 0) {
      return res.status(400).json({ error: 'ID bài nghe không hợp lệ.' });
    }
    const deleted = await deleteListeningLesson(req.user.id, lessonId);
    if (!deleted) {
      return res
        .status(404)
        .json({ error: 'Không tìm thấy bài nghe do bạn thêm để xóa.' });
    }
    return res.json({ deleted: true, id: lessonId });
  } catch (err) {
    return next(err);
  }
});

router.put('/:id/progress', async (req, res, next) => {
  try {
    const lessonId = Number(req.params.id);
    if (!Number.isInteger(lessonId) || lessonId <= 0) {
      return res.status(400).json({ error: 'ID bài nghe không hợp lệ.' });
    }
    const parsed = progressSchema.safeParse(req.body);
    if (!parsed.success) {
      return res
        .status(400)
        .json({ error: parsed.error.issues[0]?.message || 'Dữ liệu tiến độ không hợp lệ.' });
    }
    const progress = await upsertListeningProgress(req.user.id, lessonId, parsed.data);
    if (!progress) {
      return res.status(404).json({ error: 'Không tìm thấy bài nghe.' });
    }
    return res.json({ progress });
  } catch (err) {
    return next(err);
  }
});

export default router;
