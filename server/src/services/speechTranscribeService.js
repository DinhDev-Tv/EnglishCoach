import { GoogleGenAI } from '@google/genai';
import { config } from '../config.js';
import { logError } from '../utils/logger.js';

const SUPPORTED_AUDIO_MIMES = new Set([
  'audio/wav',
  'audio/mp3',
  'audio/aiff',
  'audio/aac',
  'audio/ogg',
  'audio/flac',
  'audio/mpeg',
  'audio/m4a',
  'audio/l16',
  'audio/opus',
  'audio/alaw',
  'audio/mulaw',
  'audio/webm'
]);

function normalizeAudioMimeType(rawMime) {
  const base = String(rawMime || '')
    .toLowerCase()
    .split(';')[0]
    .trim();
  if (!base) return 'audio/wav';
  if (base === 'audio/mp4' || base === 'audio/x-m4a' || base === 'video/mp4') {
    return 'audio/m4a';
  }
  if (base === 'audio/wave' || base === 'audio/x-wav') {
    return 'audio/wav';
  }
  if (SUPPORTED_AUDIO_MIMES.has(base)) {
    return base;
  }
  return 'audio/wav';
}

function cleanTranscriptText(raw) {
  return String(raw || '')
    .replace(/^[\s"'`“”]+|[\s"'`“”]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export async function transcribeSpokenAudio({
  audioBase64,
  mimeType = 'audio/wav',
  apiKeyOverride = ''
}) {
  const apiKey = String(apiKeyOverride || config.geminiApiKey || process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    const err = new Error(
      'Chưa cấu hình Gemini API Key để nhận diện ghi âm trên trình duyệt này. Bạn có thể mở bằng Safari trên iPhone, gắn Gemini Key, hoặc dùng nút Micro 🎙️ trên bàn phím iPhone.'
    );
    err.statusCode = 400;
    err.code = 'NO_GEMINI_KEY';
    throw err;
  }

  const cleanBase64 = String(audioBase64 || '')
    .replace(/^data:[^;]+;base64,/i, '')
    .trim();

  if (!cleanBase64 || cleanBase64.length > 5_500_000) {
    const err = new Error('Dữ liệu âm thanh không hợp lệ hoặc vượt quá giới hạn 4MB.');
    err.statusCode = 400;
    err.code = 'INVALID_AUDIO_DATA';
    throw err;
  }

  const normalizedMime = normalizeAudioMimeType(mimeType);
  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: { apiVersion: 'v1beta' }
  });

  try {
    const res = await ai.interactions.create({
      model: 'gemini-3.5-transcribe',
      input: [{ type: 'audio', data: cleanBase64, mime_type: normalizedMime }],
      store: false
    });
    return {
      transcript: cleanTranscriptText(res?.output_text),
      modelUsed: 'gemini-3.5-transcribe'
    };
  } catch (primaryErr) {
    logError('TRANSCRIBE', 'gemini-3.5-transcribe failed, falling back to multimodal text model', primaryErr);
    const fallbackModel = config.geminiModel || 'gemini-4-hydrogen';
    const fallbackRes = await ai.interactions.create({
      model: fallbackModel,
      input: [
        {
          type: 'text',
          text: 'Transcribe the spoken English in this audio clip verbatim. Output ONLY the exact English words spoken, with no quotes, no markdown, and no extra commentary. If no speech is audible, output an empty string.'
        },
        { type: 'audio', data: cleanBase64, mime_type: normalizedMime }
      ],
      store: false
    });
    return {
      transcript: cleanTranscriptText(fallbackRes?.output_text),
      modelUsed: fallbackModel
    };
  }
}
