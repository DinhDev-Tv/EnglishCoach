export function isIOSDevice() {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  if (/(iPad|iPhone|iPod)/i.test(ua)) return true;
  // iPadOS 13+ reports MacIntel with touch points
  return navigator.platform === 'MacIntel' && (navigator.maxTouchPoints || 0) > 1;
}

export function isIOSThirdPartyBrowser() {
  if (!isIOSDevice() || typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  return /(CriOS|FxiOS|EdgiOS|OPiOS|Zalo|FBAN|FBAV|Instagram|Line)/i.test(ua);
}

export function isSecureOriginForMic() {
  if (typeof window === 'undefined') return false;
  return Boolean(window.isSecureContext);
}

export function setIOSAudioSession(mode = 'playback') {
  try {
    if (typeof navigator !== 'undefined' && navigator.audioSession) {
      navigator.audioSession.type = mode;
    }
  } catch {
    // Ignore on browsers that don't expose navigator.audioSession
  }
}

export function pickSupportedRecorderMimeType() {
  if (typeof MediaRecorder === 'undefined' || typeof MediaRecorder.isTypeSupported !== 'function') {
    return '';
  }
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
    'audio/aac',
    'audio/ogg'
  ];
  for (const mime of candidates) {
    try {
      if (MediaRecorder.isTypeSupported(mime)) {
        return mime;
      }
    } catch {
      // continue
    }
  }
  return '';
}

export function normalizeAudioMimeForGemini(mimeType) {
  const base = String(mimeType || '')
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
  return base;
}

function uint8ArrayToBase64(bytes) {
  const chunkSize = 8192;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...slice);
  }
  return btoa(binary);
}

function writeWavString(view, offset, str) {
  for (let i = 0; i < str.length; i += 1) {
    view.setUint8(offset + i, str.charCodeAt(i));
  }
}

function encodeFloatSamplesToWavBytes(samples, sampleRate = 16000) {
  const buffer = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(buffer);

  writeWavString(view, 0, 'RIFF');
  view.setUint32(4, 36 + samples.length * 2, true);
  writeWavString(view, 8, 'WAVE');
  writeWavString(view, 12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeWavString(view, 36, 'data');
  view.setUint32(40, samples.length * 2, true);

  let offset = 44;
  for (let i = 0; i < samples.length; i += 1) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    offset += 2;
  }

  return new Uint8Array(buffer);
}

function readBlobAsBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const dataUrl = String(reader.result || '');
      const idx = dataUrl.indexOf(',');
      resolve(idx >= 0 ? dataUrl.slice(idx + 1) : dataUrl);
    };
    reader.onerror = () => reject(new Error('Không thể đọc file ghi âm.'));
    reader.readAsDataURL(blob);
  });
}

export async function encodeAudioBlobToWavBase64(blob) {
  const fallbackMime = normalizeAudioMimeForGemini(
    blob?.type || (isIOSDevice() ? 'audio/mp4' : 'audio/webm')
  );

  let ctx = null;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    const OfflineCtx = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!AudioCtx || !OfflineCtx || !blob) {
      throw new Error('AudioContext unavailable');
    }

    const arrayBuffer = await blob.arrayBuffer();
    ctx = new AudioCtx();
    const decoded = await ctx.decodeAudioData(arrayBuffer.slice(0));
    const targetRate = 16000;
    const targetLength = Math.max(1, Math.ceil(decoded.duration * targetRate));
    const offline = new OfflineCtx(1, targetLength, targetRate);
    const source = offline.createBufferSource();
    source.buffer = decoded;
    source.connect(offline.destination);
    source.start(0);

    const rendered = await offline.startRendering();
    const channelData = rendered.getChannelData(0);
    const wavBytes = encodeFloatSamplesToWavBytes(channelData, targetRate);
    return {
      base64: uint8ArrayToBase64(wavBytes),
      mimeType: 'audio/wav'
    };
  } catch {
    const rawBase64 = await readBlobAsBase64(blob);
    return {
      base64: rawBase64,
      mimeType: fallbackMime
    };
  } finally {
    if (ctx) {
      ctx.close().catch(() => {});
    }
  }
}

export function getFriendlyMicErrorVi(code) {
  if (code === 'insecure-context') {
    return 'Trình duyệt trên iPhone bắt buộc mở qua https:// (có chứng chỉ SSL hợp lệ, không dùng http://) mới cấp quyền Micro trực tiếp. Bạn có thể bấm ô Nhập giọng đọc bên dưới rồi nhấn nút Micro 🎙️ trên bàn phím iPhone để luyện nói ngay!';
  }

  if (code === 'not-allowed' || code === 'service-not-allowed') {
    if (isIOSDevice()) {
      return 'iPhone đang chặn quyền Micro hoặc Nhận diện giọng nói cho trang này. Hãy bấm chữ aA (hoặc biểu tượng Cài đặt) trên thanh địa chỉ Safari → Cài đặt trang web → Micro → Cho phép (và bật Đọc chính tả / Siri trong Cài đặt iPhone), hoặc dùng ô Micro 🎙️ bàn phím iPhone bên dưới.';
    }
    return 'Micro bị từ chối quyền truy cập. Hãy mở biểu tượng ổ khóa trên thanh địa chỉ trình duyệt để cho phép Micro.';
  }

  if (code === 'ios-third-party') {
    return 'Chrome / trình duyệt nhúng trên iPhone bị Apple giới hạn Web Speech trực tiếp. Đã chuyển sang chế độ Ghi âm AI (hoặc bạn có thể mở bằng Safari trên iPhone / dùng nút Micro 🎙️ trên bàn phím iPhone).';
  }

  if (code === 'no-speech') {
    return 'Chưa nghe thấy giọng nói. Hãy bấm micro và đọc to, rõ ràng hơn nhé.';
  }

  return 'Không thể nhận diện giọng nói lúc này. Bạn hãy thử lại hoặc dùng nút Micro 🎙️ trên bàn phím nhé.';
}
