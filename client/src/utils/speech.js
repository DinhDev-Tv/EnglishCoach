import { isIOSDevice, setIOSAudioSession } from './iosSpeech';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');

let activeUtterance = null;
let sharedAudio = null;
let unlockerRegistered = false;

function getSharedAudio() {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
  if (!sharedAudio) {
    sharedAudio = new Audio();
    sharedAudio.playsInline = true;
    try {
      sharedAudio.setAttribute('playsinline', '');
    } catch {
      // ignore
    }
    sharedAudio.preload = 'auto';
  }
  return sharedAudio;
}

function registerAudioUnlocker() {
  if (unlockerRegistered || typeof window === 'undefined') return;
  unlockerRegistered = true;

  const unlock = () => {
    setIOSAudioSession('playback');
    try {
      window.speechSynthesis?.getVoices?.();
    } catch {
      // ignore
    }
  };

  window.addEventListener('touchstart', unlock, { passive: true, once: true });
  window.addEventListener('click', unlock, { passive: true, once: true });
}

if (typeof window !== 'undefined') {
  registerAudioUnlocker();
  try {
    window.speechSynthesis?.addEventListener?.('voiceschanged', () => {
      window.speechSynthesis?.getVoices?.();
    });
  } catch {
    // ignore
  }
}

function cleanSpeechText(text) {
  return String(text || '')
    .replace(/\.\.\./g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function stopSpeaking() {
  if (sharedAudio) {
    try {
      sharedAudio.pause();
      sharedAudio.currentTime = 0;
    } catch {
      // ignore
    }
  }
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
      window.speechSynthesis.cancel();
    }
    activeUtterance = null;
  } catch {
    // ignore
  }
}

function pickEnglishVoice(voices) {
  if (!Array.isArray(voices) || voices.length === 0) return null;

  if (isIOSDevice()) {
    return (
      voices.find(
        (v) =>
          v.localService &&
          v.lang?.startsWith('en') &&
          /(Samantha|Daniel|Karen|Moira|Alex|Aaron|Nicky)/i.test(v.name || '')
      ) ||
      voices.find((v) => v.localService && v.lang?.startsWith('en-US')) ||
      voices.find((v) => v.localService && v.lang?.startsWith('en')) ||
      voices.find((v) => v.lang?.startsWith('en-US')) ||
      voices.find((v) => v.lang?.startsWith('en')) ||
      null
    );
  }

  return (
    voices.find((v) => v.lang === 'en-US' && v.name?.includes('Google')) ||
    voices.find((v) => v.lang?.startsWith('en-US')) ||
    voices.find((v) => v.lang?.startsWith('en')) ||
    null
  );
}

function playServerTts(cleaned, rate, allowFallbackToWebSpeech = true) {
  const audio = getSharedAudio();
  if (!audio) {
    if (allowFallbackToWebSpeech) {
      speakViaWebSpeech(cleaned, rate, false);
    }
    return;
  }

  setIOSAudioSession('playback');

  try {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window && window.speechSynthesis.speaking) {
      window.speechSynthesis.cancel();
    }
  } catch {
    // ignore
  }

  try {
    audio.pause();
    const slowFlag = rate < 0.8 ? '1' : '0';
    audio.src = `${API_BASE}/api/tts?text=${encodeURIComponent(cleaned)}&slow=${slowFlag}`;
    audio.playbackRate = 1.0;

    let fellBack = false;
    const triggerFallback = () => {
      if (fellBack || !allowFallbackToWebSpeech) return;
      fellBack = true;
      speakViaWebSpeech(cleaned, rate, false);
    };

    audio.onerror = triggerFallback;
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(triggerFallback);
    }
  } catch {
    if (allowFallbackToWebSpeech) {
      speakViaWebSpeech(cleaned, rate, false);
    }
  }
}

function speakViaWebSpeech(cleaned, rate, allowFallbackToServer = true) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    if (allowFallbackToServer) {
      playServerTts(cleaned, rate, false);
    }
    return;
  }

  setIOSAudioSession('playback');

  try {
    const synth = window.speechSynthesis;
    if (synth.speaking || synth.pending) {
      synth.cancel();
    }
    if (synth.paused) {
      synth.resume();
    }

    const utterance = new SpeechSynthesisUtterance(cleaned);
    activeUtterance = utterance;
    utterance.lang = 'en-US';
    utterance.rate = rate;

    const voices = synth.getVoices ? synth.getVoices() : [];
    const preferred = pickEnglishVoice(voices);
    if (preferred) utterance.voice = preferred;

    utterance.onend = () => {
      if (activeUtterance === utterance) {
        activeUtterance = null;
      }
    };

    utterance.onerror = (event) => {
      if (activeUtterance === utterance) {
        activeUtterance = null;
      }
      if (event?.error !== 'interrupted' && event?.error !== 'canceled' && allowFallbackToServer) {
        playServerTts(cleaned, rate, false);
      }
    };

    synth.speak(utterance);
  } catch {
    if (allowFallbackToServer) {
      playServerTts(cleaned, rate, false);
    }
  }
}

export function speakEnglish(text, rate = 0.92) {
  const cleaned = cleanSpeechText(text);
  if (!cleaned || typeof window === 'undefined') return;

  if (isIOSDevice()) {
    playServerTts(cleaned, rate, true);
    return;
  }

  speakViaWebSpeech(cleaned, rate, true);
}

export function speakSlow(text) {
  speakEnglish(text, 0.65);
}
