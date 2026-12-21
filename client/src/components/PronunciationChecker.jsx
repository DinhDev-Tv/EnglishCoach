import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Keyboard,
  Loader2,
  Mic,
  Play,
  RotateCcw,
  Sparkles,
  Square,
  Volume2
} from 'lucide-react';
import { api } from '../api/client';
import {
  encodeAudioBlobToWavBase64,
  getFriendlyMicErrorVi,
  isIOSDevice,
  isIOSThirdPartyBrowser,
  isSecureOriginForMic,
  pickSupportedRecorderMimeType,
  setIOSAudioSession
} from '../utils/iosSpeech';
import { evaluatePronunciation, getPhonemePreviewTips } from '../utils/pronunciation';
import { speakEnglish, speakSlow, stopSpeaking } from '../utils/speech';
import StressGuidePanel from './StressGuidePanel';

export default function PronunciationChecker({
  card,
  targetMode = 'term',
  onTargetModeChange,
  onScored,
  compact = false,
  shortcutEnabled = true
}) {
  const [listening, setListening] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [interimText, setInterimText] = useState('');
  const [result, setResult] = useState(null);
  const [micError, setMicError] = useState('');
  const [audioUrl, setAudioUrl] = useState('');
  const [bars, setBars] = useState(() => new Array(12).fill(18));
  const [showDictationBox, setShowDictationBox] = useState(() => !isSecureOriginForMic());
  const [dictationDraft, setDictationDraft] = useState('');

  const recognitionRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const audioCtxRef = useRef(null);
  const rafRef = useRef(null);
  const pulseTimerRef = useRef(null);
  const autoStopTimerRef = useRef(null);
  const audioChunksRef = useRef([]);
  const audioPlayerRef = useRef(null);
  const latestInterimRef = useRef('');
  const scoredThisTurnRef = useRef(false);
  const audioUrlRef = useRef('');
  const skipNextTranscribeRef = useRef(false);

  const SpeechRecognitionCtor =
    typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : null;

  const iosDevice = isIOSDevice();
  const iosThirdParty = isIOSThirdPartyBrowser();
  const secureOrigin = isSecureOriginForMic();

  const targetText =
    targetMode === 'sentence' && card?.exampleEn ? card.exampleEn : card?.term || '';

  const previewTips = useMemo(
    () => getPhonemePreviewTips(targetText, targetMode === 'term' ? card?.phonetic || '' : ''),
    [targetText, targetMode, card?.phonetic]
  );

  function stopStreamTracks() {
    if (mediaStreamRef.current) {
      for (const track of mediaStreamRef.current.getTracks()) {
        track.stop();
      }
      mediaStreamRef.current = null;
    }
  }

  function cleanupAudioCapture({ keepStreamForRecorderStop = false } = {}) {
    if (autoStopTimerRef.current) {
      clearTimeout(autoStopTimerRef.current);
      autoStopTimerRef.current = null;
    }
    if (pulseTimerRef.current) {
      clearInterval(pulseTimerRef.current);
      pulseTimerRef.current = null;
    }
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    const recorder = mediaRecorderRef.current;
    const recorderActive = recorder && recorder.state !== 'inactive';
    if (recorderActive) {
      try {
        recorder.stop();
      } catch {
        // ignore
      }
    }
    mediaRecorderRef.current = null;
    if (!keepStreamForRecorderStop || !recorderActive) {
      stopStreamTracks();
    }
    setBars(new Array(12).fill(18));
  }

  function stopListening({ discardAudio = false } = {}) {
    if (discardAudio) {
      skipNextTranscribeRef.current = true;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }
    cleanupAudioCapture({ keepStreamForRecorderStop: !discardAudio });
    setIOSAudioSession('playback');
    setListening(false);
  }

  function revokeRecordedAudio() {
    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = '';
    }
    setAudioUrl('');
  }

  useEffect(() => {
    stopListening({ discardAudio: true });
    setResult(null);
    setInterimText('');
    setMicError('');
    setTranscribing(false);
    setDictationDraft('');
    latestInterimRef.current = '';
    scoredThisTurnRef.current = false;
    revokeRecordedAudio();
  }, [card?.id, targetMode]);

  useEffect(() => {
    return () => {
      stopListening({ discardAudio: true });
      revokeRecordedAudio();
    };
  }, []);

  function finalizeEvaluation(alternatives) {
    if (scoredThisTurnRef.current) return;
    scoredThisTurnRef.current = true;

    const evaluated = evaluatePronunciation(
      targetText,
      alternatives,
      targetMode === 'term' ? card?.phonetic || '' : ''
    );
    setResult(evaluated);
    setInterimText('');

    if (onScored) {
      onScored(evaluated);
    }

    if (card?.id && evaluated.bestTranscript) {
      api
        .recordSpeaking({
          flashcardId: card.id,
          targetType: targetMode === 'sentence' ? 'sentence' : 'term',
          targetText,
          spokenText: evaluated.bestTranscript,
          score: evaluated.score,
          weakWords: evaluated.weakWords
        })
        .catch(() => {});
    }
  }

  function startBarVisualizer(stream) {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      audioCtxRef.current = ctx;
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 32;
      source.connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);

      const tick = () => {
        analyser.getByteFrequencyData(data);
        const nextBars = [];
        for (let i = 0; i < 12; i += 1) {
          const v = data[i % data.length] || 0;
          nextBars.push(Math.max(18, Math.min(100, Math.round((v / 255) * 100))));
        }
        setBars(nextBars);
        rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);
    } catch {
      // ignore visualizer errors
    }
  }

  function startPulseBars() {
    if (pulseTimerRef.current) clearInterval(pulseTimerRef.current);
    pulseTimerRef.current = setInterval(() => {
      setBars((prev) => prev.map((_, idx) => 26 + Math.round(Math.abs(Math.sin(Date.now() / 180 + idx)) * 62)));
    }, 140);
  }

  function startSpeechRecognitionSync() {
    const recognition = new SpeechRecognitionCtor();
    recognition.lang = 'en-US';
    recognition.interimResults = true;
    recognition.maxAlternatives = 5;
    recognition.continuous = false;
    recognitionRef.current = recognition;

    recognition.onstart = () => {
      setListening(true);
    };

    recognition.onresult = (event) => {
      const res = event.results[event.results.length - 1];
      if (!res) return;

      const alternatives = [];
      for (let i = 0; i < res.length; i += 1) {
        alternatives.push({
          transcript: res[i].transcript,
          confidence: res[i].confidence
        });
      }

      const primary = alternatives[0]?.transcript || '';
      latestInterimRef.current = primary;
      setInterimText(primary);

      if (res.isFinal) {
        finalizeEvaluation(alternatives);
        stopListening();
      }
    };

    recognition.onerror = (event) => {
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        setMicError(getFriendlyMicErrorVi(event.error));
        setShowDictationBox(true);
      } else if (event.error === 'no-speech') {
        setMicError(getFriendlyMicErrorVi('no-speech'));
      } else if (event.error !== 'aborted') {
        setMicError(`Không thể nhận diện giọng nói (${event.error}). Hãy thử lại hoặc dùng nút Micro 🎙️ trên bàn phím.`);
      }
      stopListening();
    };

    recognition.onend = () => {
      if (!scoredThisTurnRef.current && latestInterimRef.current) {
        finalizeEvaluation([latestInterimRef.current]);
      }
      cleanupAudioCapture();
      setIOSAudioSession('playback');
      setListening(false);
      recognitionRef.current = null;
    };

    recognition.start();
    setListening(true);
  }

  async function startFallbackAudioRecording({ transcribeOnStop }) {
    if (!navigator?.mediaDevices?.getUserMedia) {
      setMicError(getFriendlyMicErrorVi(secureOrigin ? 'not-allowed' : 'insecure-context'));
      setShowDictationBox(true);
      return;
    }

    let stream;
    try {
      setIOSAudioSession('play-and-record');
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
    } catch {
      setIOSAudioSession('playback');
      setMicError(getFriendlyMicErrorVi('not-allowed'));
      setShowDictationBox(true);
      return;
    }

    startBarVisualizer(stream);

    if (typeof MediaRecorder === 'undefined') {
      stopStreamTracks();
      setIOSAudioSession('playback');
      setMicError('Trình duyệt này chưa hỗ trợ ghi âm MediaRecorder. Hãy dùng nút Micro 🎙️ trên bàn phím bên dưới.');
      setShowDictationBox(true);
      return;
    }

    try {
      audioChunksRef.current = [];
      skipNextTranscribeRef.current = false;
      const chosenMime = pickSupportedRecorderMimeType();
      const recorder = chosenMime ? new MediaRecorder(stream, { mimeType: chosenMime }) : new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          audioChunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = async () => {
        stopStreamTracks();
        setIOSAudioSession('playback');

        if (skipNextTranscribeRef.current || audioChunksRef.current.length === 0) {
          return;
        }

        const actualMime = recorder.mimeType || chosenMime || (iosDevice ? 'audio/mp4' : 'audio/webm');
        const blob = new Blob(audioChunksRef.current, { type: actualMime });
        const url = URL.createObjectURL(blob);
        audioUrlRef.current = url;
        setAudioUrl(url);

        if (!transcribeOnStop) return;

        setTranscribing(true);
        setMicError('');
        try {
          const encoded = await encodeAudioBlobToWavBase64(blob);
          const res = await api.transcribeAudio({
            audioBase64: encoded.base64,
            mimeType: encoded.mimeType,
            targetText
          });
          if (res?.transcript) {
            finalizeEvaluation([res.transcript]);
          } else {
            setMicError(getFriendlyMicErrorVi('no-speech'));
          }
        } catch (err) {
          setMicError(err?.message || getFriendlyMicErrorVi('default'));
          setShowDictationBox(true);
        } finally {
          setTranscribing(false);
        }
      };

      recorder.start();
      setListening(true);

      if (transcribeOnStop) {
        const autoStopMs = targetMode === 'sentence' ? 12000 : 8000;
        autoStopTimerRef.current = setTimeout(() => {
          stopListening();
        }, autoStopMs);
      }
    } catch {
      cleanupAudioCapture();
      setIOSAudioSession('playback');
      setMicError('Không thể bắt đầu ghi âm trên trình duyệt này. Bạn hãy dùng ô Micro 🎙️ bàn phím bên dưới.');
      setShowDictationBox(true);
    }
  }

  async function startListening() {
    if (listening) {
      stopListening();
      return;
    }

    stopSpeaking();
    setMicError('');
    setResult(null);
    setInterimText('');
    latestInterimRef.current = '';
    scoredThisTurnRef.current = false;
    skipNextTranscribeRef.current = false;
    revokeRecordedAudio();

    if (!isSecureOriginForMic()) {
      setMicError(getFriendlyMicErrorVi('insecure-context'));
      setShowDictationBox(true);
      return;
    }

    // Branch 1: iOS Safari native Web Speech — MUST invoke recognition.start() synchronously inside tap handler
    // without opening a competing getUserMedia stream on iOS AVAudioSession.
    if (iosDevice && SpeechRecognitionCtor && !iosThirdParty) {
      try {
        setIOSAudioSession('play-and-record');
        startSpeechRecognitionSync();
        startPulseBars();
      } catch {
        stopListening({ discardAudio: true });
        setMicError(getFriendlyMicErrorVi('not-allowed'));
        setShowDictationBox(true);
      }
      return;
    }

    // Branch 2: Chrome/Zalo/FB on iPhone OR browsers without SpeechRecognition -> record audio + Gemini transcription
    if (!SpeechRecognitionCtor || (iosDevice && iosThirdParty)) {
      await startFallbackAudioRecording({ transcribeOnStop: true });
      return;
    }

    // Branch 3: Desktop / Android standard -> simultaneous visualizer + self-playback recorder + SpeechRecognition
    if (navigator?.mediaDevices?.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaStreamRef.current = stream;
        startBarVisualizer(stream);

        if (typeof MediaRecorder !== 'undefined') {
          audioChunksRef.current = [];
          const chosenMime = pickSupportedRecorderMimeType();
          const recorder = chosenMime ? new MediaRecorder(stream, { mimeType: chosenMime }) : new MediaRecorder(stream);
          mediaRecorderRef.current = recorder;
          recorder.ondataavailable = (ev) => {
            if (ev.data && ev.data.size > 0) {
              audioChunksRef.current.push(ev.data);
            }
          };
          recorder.onstop = () => {
            stopStreamTracks();
            if (!skipNextTranscribeRef.current && audioChunksRef.current.length > 0) {
              const actualMime = recorder.mimeType || chosenMime || 'audio/webm';
              const blob = new Blob(audioChunksRef.current, { type: actualMime });
              const url = URL.createObjectURL(blob);
              audioUrlRef.current = url;
              setAudioUrl(url);
            }
          };
          recorder.start();
        }
      } catch {
        setMicError(getFriendlyMicErrorVi('not-allowed'));
        return;
      }
    }

    try {
      startSpeechRecognitionSync();
    } catch {
      setMicError('Không khởi động được bộ nhận diện phát âm. Hãy thử lại nhé.');
      stopListening({ discardAudio: true });
    }
  }

  function handleDictationSubmit(e) {
    e.preventDefault();
    const cleaned = dictationDraft.trim();
    if (!cleaned) return;
    setMicError('');
    scoredThisTurnRef.current = false;
    finalizeEvaluation([cleaned]);
  }

  useEffect(() => {
    if (!shortcutEnabled) return undefined;
    function onKeyDown(e) {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') {
        return;
      }
      if (e.key.toLowerCase() === 'm') {
        e.preventDefault();
        startListening();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  function playSelfRecording() {
    if (!audioUrl) return;
    setIOSAudioSession('playback');
    if (audioPlayerRef.current) {
      audioPlayerRef.current.pause();
    }
    const audio = new Audio(audioUrl);
    audio.playsInline = true;
    audioPlayerRef.current = audio;
    audio.play().catch(() => {});
  }

  const scoreBadgeCls =
    result?.verdict === 'excellent'
      ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
      : result?.verdict === 'good'
      ? 'bg-amber-100 text-amber-800 border-amber-300'
      : 'bg-rose-100 text-rose-800 border-rose-300';

  return (
    <div className="rounded-3xl border-2 border-[#F0D5CB] bg-white p-5 sm:p-6 shadow-[0_6px_0_#F0D5CB] space-y-4">
      {/* Header + Target Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFEDE7] border border-[#FFB599] text-[#B83B00]">
            <Mic className="h-4 w-4" />
          </span>
          <div>
            <h3 className="text-sm font-extrabold text-[#261813]">Kiểm tra phát âm &amp; Luyện nói</h3>
            <p className="text-[11px] font-medium text-[#5A4138]">Đọc thành tiếng để chấm điểm từng từ</p>
          </div>
        </div>

        {card?.exampleEn && onTargetModeChange && (
          <div className="flex rounded-xl bg-[#FFF1EC] border border-[#F0D5CB] p-0.5 text-[11px] font-bold">
            <button
              type="button"
              onClick={() => onTargetModeChange('term')}
              className={`rounded-lg px-2.5 py-1 transition ${
                targetMode === 'term' ? 'bg-white text-[#8F2E00] shadow-xs' : 'text-[#5A4138]'
              }`}
            >
              Cụm từ
            </button>
            <button
              type="button"
              onClick={() => onTargetModeChange('sentence')}
              className={`rounded-lg px-2.5 py-1 transition ${
                targetMode === 'sentence' ? 'bg-white text-[#8F2E00] shadow-xs' : 'text-[#5A4138]'
              }`}
            >
              Câu ví dụ
            </button>
          </div>
        )}
      </div>

      {/* Insecure HTTP Notice */}
      {!secureOrigin && (
        <div className="rounded-xl border border-[#FCD34D] bg-[#FEF3C7]/75 px-3 py-2 text-[11px] text-[#92400E] flex items-start gap-2">
          <AlertCircle className="h-4 w-4 shrink-0 text-[#D97706] mt-0.5" />
          <span>
            Bạn đang truy cập qua <code className="font-mono font-bold">http://</code>. iPhone/Safari chỉ cấp quyền Micro khi mở qua <code className="font-mono font-bold">https://</code>. Trong lúc chưa bật HTTPS, bạn vẫn có thể bấm nút <strong>Nghe mẫu</strong> bình thường và dùng ô <strong>Micro 🎙️ bàn phím iPhone</strong> bên dưới để chấm phát âm!
          </span>
        </div>
      )}

      {/* Target Phrase Display + Listen Buttons */}
      <div className="rounded-2xl border-2 border-[#F0D5CB] bg-[#FFF8F6] p-3.5 space-y-2.5">
        <div className="text-[11px] font-black uppercase tracking-wider text-[#8E7166]">
          {targetMode === 'sentence' ? 'Đọc cả câu mẫu' : 'Đọc chuẩn cụm từ'}
        </div>
        <div className={`${compact ? 'text-base' : 'text-lg'} font-headline font-extrabold text-[#261813] leading-snug`}>
          {targetText}
        </div>
        {targetMode === 'term' && card?.phonetic && (
          <div className="font-mono text-xs font-semibold text-[#0F766E]">{card.phonetic}</div>
        )}

        <StressGuidePanel
          text={targetText}
          phonetic={targetMode === 'term' ? card?.phonetic || '' : ''}
          mode={targetMode}
          compact
        />

        <div className="flex flex-wrap gap-2 pt-0.5">
          <button
            type="button"
            onClick={() => speakEnglish(targetText)}
            className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#F0D5CB] bg-white px-3 py-1.5 text-xs font-bold text-[#261813] hover:border-[#FFB599] hover:text-[#8F2E00] transition"
          >
            <Volume2 className="h-3.5 w-3.5 text-[#B83B00]" /> Nghe mẫu (1.0x)
          </button>
          <button
            type="button"
            onClick={() => speakSlow(targetText)}
            className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#F0D5CB] bg-white px-3 py-1.5 text-xs font-bold text-[#5A4138] hover:border-[#FCD34D] hover:text-[#92400E] transition"
          >
            <Volume2 className="h-3.5 w-3.5 text-[#D97706]" /> Nghe chậm (0.7x)
          </button>
        </div>
      </div>

      {/* Pre-speaking Phoneme Watch-out */}
      {previewTips.length > 0 && !result && !listening && (
        <div className="rounded-xl border border-[#FCD34D] bg-[#FEF3C7]/70 px-3 py-2 text-[11px] text-[#92400E] space-y-1">
          <div className="font-bold flex items-center gap-1">
            <Sparkles className="h-3 w-3 text-[#D97706]" /> Lưu ý âm khó trước khi đọc:
          </div>
          {previewTips.map((t, i) => (
            <div key={i}>• {t}</div>
          ))}
        </div>
      )}

      {/* Option 1 Prominent Circular Microphone CTA + Live Visualizer */}
      <div className="rounded-2xl bg-[#FFEDE7]/65 border-2 border-[#FFB599] p-5 flex flex-col items-center gap-3 text-center">
        <button
          type="button"
          disabled={transcribing}
          onClick={startListening}
          aria-label={listening ? 'Dừng ghi âm' : 'Nhấn để đọc'}
          className={`w-20 h-20 rounded-full flex items-center justify-center text-white transition-all disabled:opacity-60 active:translate-y-[2px] ${
            listening
              ? 'bg-[#BA1A1A] shadow-[0_5px_0_#93000A] ring-4 ring-[#FFDAD6] animate-pulse'
              : 'bg-[#B83B00] shadow-[0_5px_0_#8F2E00] hover:bg-[#8F2E00]'
          }`}
        >
          {transcribing ? (
            <Loader2 className="h-8 w-8 animate-spin" />
          ) : listening ? (
            <Square className="h-7 w-7 fill-current" />
          ) : (
            <Mic className="h-9 w-9" />
          )}
        </button>

        <div className="space-y-0.5">
          <div className="font-headline text-sm font-bold text-[#261813]">
            {transcribing
              ? 'Đang phân tích giọng đọc...'
              : listening
              ? !SpeechRecognitionCtor || (iosDevice && iosThirdParty)
                ? 'Đang ghi âm... Chạm để dừng & chấm'
                : 'Đang nghe... Chạm để dừng'
              : result
              ? 'Nhấn để đọc lại (Phím M)'
              : 'Nhấn để đọc (Phím M)'}
          </div>
          <p className="text-[11px] font-medium text-[#5A4138]">
            AI sẽ chấm độ rõ âm đuôi và ngữ điệu tự nhiên của bạn.
          </p>
        </div>

        {listening && (
          <div className="w-full space-y-2 pt-1">
            <div className="flex h-8 items-end justify-center gap-1">
              {bars.map((h, i) => (
                <span
                  key={i}
                  className="w-1.5 rounded-full bg-[#B83B00] transition-all duration-75"
                  style={{ height: `${Math.max(20, h)}%` }}
                />
              ))}
            </div>
            {interimText && (
              <div className="rounded-xl bg-white border border-[#F0D5CB] px-3 py-1.5 text-center text-xs text-[#261813] italic">
                “{interimText}”
              </div>
            )}
          </div>
        )}
      </div>

      {micError && (
        <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{micError}</span>
        </div>
      )}

      {/* iPhone Keyboard Dictation / Manual Quick Check Fallback */}
      <div>
        {!showDictationBox ? (
          <button
            type="button"
            onClick={() => setShowDictationBox(true)}
            className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 hover:text-indigo-600"
          >
            <Keyboard className="h-3.5 w-3.5" />
            Không bấm được Micro trực tiếp? Đọc qua Micro 🎙️ bàn phím iPhone
          </button>
        ) : (
          <form
            onSubmit={handleDictationSubmit}
            className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3 space-y-2"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-700">
                <Keyboard className="h-3.5 w-3.5 text-indigo-600" />
                Chạm vào ô bên dưới → bấm nút 🎙️ trên bàn phím iPhone &amp; đọc tiếng Anh:
              </span>
              {secureOrigin && (
                <button
                  type="button"
                  onClick={() => setShowDictationBox(false)}
                  className="text-[11px] text-slate-400 hover:text-slate-600"
                >
                  Ẩn
                </button>
              )}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                lang="en"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                value={dictationDraft}
                onChange={(e) => setDictationDraft(e.target.value)}
                placeholder="Bấm 🎙️ trên bàn phím và đọc câu tiếng Anh..."
                className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={!dictationDraft.trim()}
                className="rounded-xl bg-indigo-600 px-3 py-2 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-50 shrink-0"
              >
                Chấm phát âm
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Self-playback when SpeechRecognition isn't available */}
      {!result && audioUrl && (
        <div className="flex justify-center">
          <button
            type="button"
            onClick={playSelfRecording}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Play className="h-3.5 w-3.5 text-indigo-600" /> Nghe lại giọng mình
          </button>
        </div>
      )}

      {/* Evaluation Result */}
      {result && (
        <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {result.verdict === 'excellent' ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              ) : (
                <Sparkles className="h-5 w-5 text-amber-600" />
              )}
              <span className="text-sm font-bold text-slate-900">{result.verdictVi}</span>
            </div>
            <span className={`rounded-full border px-3 py-0.5 text-sm font-extrabold ${scoreBadgeCls}`}>
              {result.score}%
            </span>
          </div>

          {result.bestTranscript && (
            <div className="text-xs text-slate-600">
              <span className="font-semibold">Bạn vừa nói: </span>
              <span className="italic text-slate-800">“{result.bestTranscript}”</span>
            </div>
          )}

          {/* Word-by-word clickable pills */}
          {result.wordResults?.length > 0 && (
            <div>
              <div className="text-[11px] font-semibold text-slate-400 mb-1.5">
                Phân tích từng từ (bấm vào từ để nghe phát âm chậm):
              </div>
              <div className="flex flex-wrap gap-1.5">
                {result.wordResults.map((w, idx) => {
                  const pillCls =
                    w.status === 'good'
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                      : w.status === 'close'
                      ? 'border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100'
                      : 'border-rose-300 bg-rose-50 text-rose-800 hover:bg-rose-100';
                  return (
                    <button
                      key={`${w.word}-${idx}`}
                      type="button"
                      onClick={() => speakSlow(w.word)}
                      title={
                        w.status === 'good'
                          ? 'Chuẩn — bấm để nghe lại'
                          : `Chưa rõ (${Math.round(w.similarity * 100)}%) — bấm để nghe chậm`
                      }
                      className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1 text-xs font-bold transition ${pillCls}`}
                    >
                      <Volume2 className="h-3 w-3 opacity-70" />
                      {w.word}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Articulation Tips */}
          {result.tips?.length > 0 && (
            <div className="rounded-xl bg-white border border-slate-200 p-3 text-xs text-slate-700 space-y-1">
              {result.tips.map((tip, idx) => (
                <div key={idx}>• {tip}</div>
              ))}
            </div>
          )}

          {/* Self Playback & Retry */}
          <div className="flex flex-wrap gap-2 pt-1">
            {audioUrl && (
              <button
                type="button"
                onClick={playSelfRecording}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                <Play className="h-3.5 w-3.5 text-indigo-600" /> Nghe lại giọng mình
              </button>
            )}
            <button
              type="button"
              onClick={startListening}
              className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Luyện đọc lại
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
