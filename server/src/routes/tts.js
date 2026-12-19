import { Router } from 'express';
import { logError } from '../utils/logger.js';

const router = Router();

const MAX_CACHE = 150;
const ttsCache = new Map();

function cleanTtsText(raw) {
  return String(raw || '')
    .replace(/\.\.\./g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function splitTextIntoChunks(text, maxLen = 180) {
  if (text.length <= maxLen) return [text];
  const chunks = [];
  const words = text.split(' ');
  let current = '';

  for (const word of words) {
    if (!word) continue;
    if (word.length > maxLen) {
      if (current) {
        chunks.push(current);
        current = '';
      }
      for (let i = 0; i < word.length; i += maxLen) {
        chunks.push(word.slice(i, i + maxLen));
      }
      continue;
    }
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length > maxLen) {
      if (current) chunks.push(current);
      current = word;
    } else {
      current = candidate;
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

function setCachedAudio(key, buffer) {
  if (ttsCache.has(key)) {
    ttsCache.delete(key);
  } else if (ttsCache.size >= MAX_CACHE) {
    const oldestKey = ttsCache.keys().next().value;
    if (oldestKey !== undefined) ttsCache.delete(oldestKey);
  }
  ttsCache.set(key, buffer);
}

async function fetchTtsAudioBuffer(text, isSlow) {
  const cacheKey = `${isSlow ? 'slow' : 'norm'}:${text}`;
  const cached = ttsCache.get(cacheKey);
  if (cached) {
    // Refresh LRU order
    ttsCache.delete(cacheKey);
    ttsCache.set(cacheKey, cached);
    return cached;
  }

  const segments = splitTextIntoChunks(text, 180);
  const speed = isSlow ? '0.35' : '1';
  const buffers = [];

  for (const segment of segments) {
    const url =
      `https://translate.googleapis.com/translate_tts?client=gtx&ie=UTF-8&tl=en&ttsspeed=${speed}` +
      `&q=${encodeURIComponent(segment)}`;
    const upstream = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0'
      },
      signal: AbortSignal.timeout(6000)
    });

    if (!upstream.ok) {
      throw new Error(`TTS upstream responded with HTTP ${upstream.status}`);
    }

    const arrBuf = await upstream.arrayBuffer();
    buffers.push(Buffer.from(arrBuf));
  }

  const combined = Buffer.concat(buffers);
  if (combined.length === 0) {
    throw new Error('TTS upstream returned empty audio buffer');
  }

  setCachedAudio(cacheKey, combined);
  return combined;
}

router.get('/', async (req, res) => {
  const cleaned = cleanTtsText(req.query.text);
  if (!cleaned || cleaned.length > 500) {
    return res.status(400).json({ error: 'Text không hợp lệ.' });
  }

  const isSlow = req.query.slow === '1' || req.query.slow === 'true';

  try {
    const mp3Buffer = await fetchTtsAudioBuffer(cleaned, isSlow);
    const totalLength = mp3Buffer.length;

    res.setHeader('Accept-Ranges', 'bytes');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.setHeader('Content-Type', 'audio/mpeg');

    const rangeHeader = typeof req.headers.range === 'string' ? req.headers.range.trim() : '';
    const match = rangeHeader.match(/^bytes=(\d*)-(\d*)$/);

    if (match) {
      const rawStart = match[1];
      const rawEnd = match[2];

      let start = rawStart ? Number.parseInt(rawStart, 10) : 0;
      let end = rawEnd ? Number.parseInt(rawEnd, 10) : totalLength - 1;

      if (!rawStart && rawEnd) {
        // Suffix byte range bytes=-N
        const suffixLen = Number.parseInt(rawEnd, 10);
        start = Math.max(0, totalLength - suffixLen);
        end = totalLength - 1;
      }

      if (Number.isNaN(start) || Number.isNaN(end) || start < 0 || start >= totalLength) {
        res.setHeader('Content-Range', `bytes */${totalLength}`);
        return res.status(416).end();
      }

      end = Math.min(end, totalLength - 1);
      if (end < start) {
        res.setHeader('Content-Range', `bytes */${totalLength}`);
        return res.status(416).end();
      }

      const chunk = mp3Buffer.subarray(start, end + 1);
      res.status(206);
      res.setHeader('Content-Range', `bytes ${start}-${end}/${totalLength}`);
      res.setHeader('Content-Length', String(chunk.length));
      return res.end(chunk);
    }

    res.status(200);
    res.setHeader('Content-Length', String(totalLength));
    return res.end(mp3Buffer);
  } catch (err) {
    logError('TTS', 'Failed to generate TTS audio stream', err);
    return res.status(502).json({ error: 'TTS stream unavailable' });
  }
});

export default router;
