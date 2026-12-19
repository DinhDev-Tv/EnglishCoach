import { useEffect, useRef, useState } from 'react';
import { Loader2, Mic, MicOff, Volume2 } from 'lucide-react';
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
import { evaluatePronunciation } from '../utils/pronunciation';
import { speakEnglish, stopSpeaking } from '../utils/speech';

export default function GrammarSpeechDrill({ targetText, compact = false }) {
  const recRef = useRef(null);
  const recorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);
  const autoStopRef = useRef(null);
  const discardRef = useRef(false);

  const [listening, setListening] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [result, setResult] = useState(null);
  const [speechError, setSpeechError] = useState('');

  const SpeechRec =
    typeof window !== 'undefined'
      ? window.SpeechRecognition || window.webkitSpeechRecognition
      : null;

  function stopTracks() {
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }
  }

  function cleanup({ discard = false } = {}) {
    if (discard) discardRef.current = true;
    if (autoStopRef.current) {
      clearTimeout(autoStopRef.current);
      autoStopRef.current = null;
    }
    if (recRef.current) {
      try {
        recRef.current.stop();
      } catch {
        // ignore
      }
      recRef.current = null;
    }
    const rec = recorderRef.current;
    const active = rec && rec.state !== 'inactive';
    if (active) {
      try {
        rec.stop();
      } catch {
        // ignore
      }
    }
    recorderRef.current = null;
    if (discard || !active) {
      stopTracks();
    }
    setIOSAudioSession('playback');
    setListening(false);
  }

  useEffect(() => {
    setResult(null);
    setSpeechError('');
    setTranscribing(false);
    cleanup({ discard: true });
  }, [targetText]);

  useEffect(() => {
    return () => {
      cleanup({ discard: true });
    };
  }, []);

  function applyScoredTranscripts(alts) {
    const evaluated = evaluatePronunciation(targetText, alts);
    setResult(evaluated);
    api
      .recordSpeaking({
        targetType: 'sentence',
        targetText,
        spokenText: evaluated.bestTranscript || '',
        score: evaluated.score,
        weakWords: evaluated.weakWords
      })
      .catch(() => {});
  }

  async function toggleRecord() {
    if (!targetText) return;

    if (listening) {
      cleanup({ discard: false });
      return;
    }

    stopSpeaking();
    setSpeechError('');
    discardRef.current = false;

    if (!isSecureOriginForMic()) {
      setSpeechError(getFriendlyMicErrorVi('insecure-context'));
      return;
    }

    const useNativeSpeech = Boolean(SpeechRec) && !(isIOSDevice() && isIOSThirdPartyBrowser());

    if (useNativeSpeech) {
      const recognition = new SpeechRec();
      recognition.lang = 'en-US';
      recognition.interimResults = false;
      recognition.maxAlternatives = 3;

      recognition.onstart = () => setListening(true);
      recognition.onerror = (event) => {
        setListening(false);
        setIOSAudioSession('playback');
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setSpeechError(getFriendlyMicErrorVi(event.error));
        } else if (event.error === 'no-speech') {
          setSpeechError(getFriendlyMicErrorVi('no-speech'));
        } else if (event.error !== 'aborted') {
          setSpeechError('Không nghe rõ giọng nói, hãy bấm mic và đọc lại nhé.');
        }
      };
      recognition.onend = () => {
        setListening(false);
        setIOSAudioSession('playback');
      };
      recognition.onresult = (event) => {
        const alts = [];
        const firstResult = event.results?.[0];
        if (firstResult) {
          for (let i = 0; i < firstResult.length; i += 1) {
            alts.push(firstResult[i]?.transcript || '');
          }
        }
        applyScoredTranscripts(alts);
      };

      recRef.current = recognition;
      try {
        setIOSAudioSession('play-and-record');
        recognition.start();
        setListening(true);
      } catch {
        setIOSAudioSession('playback');
        setListening(false);
        setSpeechError(getFriendlyMicErrorVi('default'));
      }
      return;
    }

    if (!navigator?.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setSpeechError(getFriendlyMicErrorVi('default'));
      return;
    }

    try {
      setIOSAudioSession('play-and-record');
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];
      const chosenMime = pickSupportedRecorderMimeType();
      const recorder = chosenMime ? new MediaRecorder(stream, { mimeType: chosenMime }) : new MediaRecorder(stream);
      recorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunksRef.current.push(ev.data);
      };

      recorder.onstop = async () => {
        stopTracks();
        setIOSAudioSession('playback');
        if (discardRef.current || chunksRef.current.length === 0) return;
        const actualMime = recorder.mimeType || chosenMime || (isIOSDevice() ? 'audio/mp4' : 'audio/webm');
        const blob = new Blob(chunksRef.current, { type: actualMime });
        setTranscribing(true);
        try {
          const encoded = await encodeAudioBlobToWavBase64(blob);
          const res = await api.transcribeAudio({
            audioBase64: encoded.base64,
            mimeType: encoded.mimeType,
            targetText
          });
          if (res?.transcript) {
            applyScoredTranscripts([res.transcript]);
          } else {
            setSpeechError(getFriendlyMicErrorVi('no-speech'));
          }
        } catch (err) {
          setSpeechError(err?.message || getFriendlyMicErrorVi('default'));
        } finally {
          setTranscribing(false);
        }
      };

      recorder.start();
      setListening(true);
      autoStopRef.current = setTimeout(() => {
        cleanup({ discard: false });
      }, 9000);
    } catch {
      stopTracks();
      setIOSAudioSession('playback');
      setSpeechError(getFriendlyMicErrorVi('not-allowed'));
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => speakEnglish(targetText)}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-700"
          title="Nghe phát âm mẫu"
        >
          <Volume2 className="h-3.5 w-3.5" />
          {compact ? 'Nghe' : 'Nghe mẫu'}
        </button>
        <button
          type="button"
          disabled={transcribing}
          onClick={toggleRecord}
          className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition disabled:opacity-60 ${
            listening
              ? 'bg-rose-600 text-white animate-pulse'
              : 'border border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
          }`}
          title="Đọc to câu này để chấm phát âm"
        >
          {transcribing ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : listening ? (
            <MicOff className="h-3.5 w-3.5" />
          ) : (
            <Mic className="h-3.5 w-3.5" />
          )}
          {transcribing ? 'Đang chấm...' : listening ? 'Đang nghe...' : 'Đọc to'}
        </button>

        {result && (
          <span
            className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
              result.score >= 85
                ? 'bg-emerald-100 text-emerald-800'
                : result.score >= 65
                ? 'bg-amber-100 text-amber-800'
                : 'bg-rose-100 text-rose-800'
            }`}
          >
            {result.score}% · {result.verdictVi}
          </span>
        )}
      </div>

      {speechError && <div className="text-[11px] text-rose-600">{speechError}</div>}

      {result && result.wordResults.length > 0 && (
        <div className="flex flex-wrap gap-1 pt-0.5">
          {result.wordResults.map((w, idx) => (
            <button
              key={`${w.word}-${idx}`}
              type="button"
              onClick={() => speakEnglish(w.word)}
              title="Bấm để nghe lại từ này"
              className={`rounded-md px-1.5 py-0.5 text-[11px] font-medium transition ${
                w.status === 'good'
                  ? 'bg-emerald-100/80 text-emerald-800'
                  : w.status === 'close'
                  ? 'bg-amber-100 text-amber-800'
                  : 'bg-rose-100 text-rose-800 underline decoration-dotted'
              }`}
            >
              {w.word}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
