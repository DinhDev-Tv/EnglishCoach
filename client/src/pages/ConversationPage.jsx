import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Award,
  BookmarkPlus,
  Bot,
  Check,
  CheckCircle2,
  KeyRound,
  Languages,
  LifeBuoy,
  Loader2,
  MessageSquareText,
  Mic,
  MicOff,
  Plus,
  Send,
  Sparkles,
  Trash2,
  User,
  Volume2,
  X
} from 'lucide-react';
import { api, getStoredGeminiKey, setStoredGeminiKey } from '../api/client';
import StressGuidePanel from '../components/StressGuidePanel';
import {
  encodeAudioBlobToWavBase64,
  getFriendlyMicErrorVi,
  isIOSDevice,
  isIOSThirdPartyBrowser,
  isSecureOriginForMic,
  pickSupportedRecorderMimeType,
  setIOSAudioSession
} from '../utils/iosSpeech';
import { speakEnglish, speakSlow, stopSpeaking } from '../utils/speech';

const LEVELS = ['all', 'A1', 'A2', 'B1', 'B2', 'C1'];

export default function ConversationPage() {
  const [searchParams] = useSearchParams();
  const [scenarios, setScenarios] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [aiStatus, setAiStatus] = useState({
    serverGeminiConfigured: false,
    model: 'gemini-4-hydrogen'
  });
  const [levelFilter, setLevelFilter] = useState('all');

  // Gemini key settings popover
  const [keyModalOpen, setKeyModalOpen] = useState(false);
  const [geminiKeyDraft, setGeminiKeyDraft] = useState(() => getStoredGeminiKey());
  const [hasStoredKey, setHasStoredKey] = useState(() => Boolean(getStoredGeminiKey()));

  // Custom scenario inline builder
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customTopic, setCustomTopic] = useState('');
  const [customLevel, setCustomLevel] = useState('B1');
  const [customPersona, setCustomPersona] = useState('');
  const [customContext, setCustomContext] = useState('');

  // Active roleplay state
  const [activeSession, setActiveSession] = useState(null);
  const [activeScenario, setActiveScenario] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [sending, setSending] = useState(false);
  const [completing, setCompleting] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [speechRate, setSpeechRate] = useState(1);
  const [revealedVi, setRevealedVi] = useState({});
  const [savedTerms, setSavedTerms] = useState({});
  const [fallbackNotice, setFallbackNotice] = useState('');

  // Scaffolding hint panel state: 0 (closed) | 1 | 2 | 3
  const [hintLevel, setHintLevel] = useState(0);

  // Voice input state
  const [listening, setListening] = useState(false);
  const [transcribingVoice, setTranscribingVoice] = useState(false);
  const [micError, setMicError] = useState('');
  const recognitionRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const audioChunksRef = useRef([]);
  const autoStopRef = useRef(null);
  const discardVoiceRef = useRef(false);
  const autoStartedScenarioRef = useRef('');
  const chatEndRef = useRef(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const SpeechRecognitionCtor =
    typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : null;

  async function loadLobby() {
    setLoading(true);
    setError('');
    try {
      const [scRes, sessRes] = await Promise.all([
        api.getConversationScenarios(),
        api.listConversations(20)
      ]);
      setScenarios(scRes.scenarios || []);
      setAiStatus(scRes.aiStatus || { serverGeminiConfigured: false, model: 'gemini-4-hydrogen' });
      setSessions(sessRes.sessions || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const presetScenario = searchParams.get('scenarioSlug');
    if (presetScenario && autoStartedScenarioRef.current !== presetScenario) {
      autoStartedScenarioRef.current = presetScenario;
      startScenario(presetScenario);
      return;
    }

    const presetTopic = searchParams.get('customTopic');
    if (presetTopic) {
      setShowCustomForm(true);
      setCustomTopic(presetTopic);
      if (searchParams.get('customLevel')) setCustomLevel(searchParams.get('customLevel'));
      if (searchParams.get('customPersona')) setCustomPersona(searchParams.get('customPersona'));
      if (searchParams.get('customContext')) setCustomContext(searchParams.get('customContext'));
    }
  }, [searchParams]);

  function stopVoiceTracks() {
    if (mediaStreamRef.current) {
      for (const track of mediaStreamRef.current.getTracks()) {
        track.stop();
      }
      mediaStreamRef.current = null;
    }
  }

  function cleanupVoiceCapture({ discard = false } = {}) {
    if (discard) discardVoiceRef.current = true;
    if (autoStopRef.current) {
      clearTimeout(autoStopRef.current);
      autoStopRef.current = null;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }
    const rec = mediaRecorderRef.current;
    const recActive = rec && rec.state !== 'inactive';
    if (recActive) {
      try {
        rec.stop();
      } catch {
        // ignore
      }
    }
    mediaRecorderRef.current = null;
    if (discard || !recActive) {
      stopVoiceTracks();
    }
    setIOSAudioSession('playback');
    setListening(false);
  }

  useEffect(() => {
    loadLobby();
    return () => {
      cleanupVoiceCapture({ discard: true });
    };
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, activeSession?.status]);

  function speakTeacherLine(text) {
    if (!text) return;
    if (speechRate < 0.9) speakSlow(text);
    else speakEnglish(text, 0.95);
  }

  function handleSaveGeminiKey(e) {
    e.preventDefault();
    setStoredGeminiKey(geminiKeyDraft);
    setHasStoredKey(Boolean(geminiKeyDraft.trim()));
    setKeyModalOpen(false);
  }

  async function startScenario(scenarioSlug) {
    setError('');
    setFallbackNotice('');
    setHintLevel(0);
    setSavedTerms({});
    setRevealedVi({});
    try {
      const res = await api.createConversation({ scenarioSlug });
      setActiveSession(res.session);
      setActiveScenario(res.scenario);
      setMessages(res.messages || []);
      if (autoSpeak && res.messages?.[0]?.contentEn) {
        speakTeacherLine(res.messages[0].contentEn);
      }
      loadLobby();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleStartCustom(e) {
    e.preventDefault();
    if (!customTopic.trim()) return;
    setError('');
    setFallbackNotice('');
    setHintLevel(0);
    setSavedTerms({});
    setRevealedVi({});
    try {
      const res = await api.createConversation({
        isCustom: true,
        titleVi: customTopic.trim(),
        topic: customTopic.trim(),
        level: customLevel,
        persona: customPersona.trim() || 'Giáo viên Tiếng Anh bản xứ thân thiện',
        customContext: customContext.trim() || customTopic.trim()
      });
      setShowCustomForm(false);
      setCustomTopic('');
      setCustomPersona('');
      setCustomContext('');
      setActiveSession(res.session);
      setActiveScenario(res.scenario);
      setMessages(res.messages || []);
      if (autoSpeak && res.messages?.[0]?.contentEn) {
        speakTeacherLine(res.messages[0].contentEn);
      }
      loadLobby();
    } catch (err) {
      setError(err.message);
    }
  }

  async function openExistingSession(sessionId) {
    setError('');
    setFallbackNotice('');
    setHintLevel(0);
    try {
      const res = await api.getConversation(sessionId);
      setActiveSession(res.session);
      setActiveScenario(res.scenario);
      setMessages(res.messages || []);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDeleteSession(e, sessionId) {
    e.stopPropagation();
    if (!window.confirm('Xóa lịch sử hội thoại này?')) return;
    try {
      await api.deleteConversation(sessionId);
      setSessions((prev) => prev.filter((s) => s.id !== sessionId));
    } catch (err) {
      setError(err.message);
    }
  }

  async function toggleVoiceInput() {
    if (listening) {
      cleanupVoiceCapture({ discard: false });
      return;
    }

    stopSpeaking();
    setMicError('');
    discardVoiceRef.current = false;

    if (!isSecureOriginForMic()) {
      setMicError(getFriendlyMicErrorVi('insecure-context'));
      return;
    }

    const useNativeSpeech =
      Boolean(SpeechRecognitionCtor) && !(isIOSDevice() && isIOSThirdPartyBrowser());

    if (useNativeSpeech) {
      const recognition = new SpeechRecognitionCtor();
      recognition.lang = 'en-US';
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => setListening(true);
      recognition.onerror = (event) => {
        setListening(false);
        setIOSAudioSession('playback');
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setMicError(getFriendlyMicErrorVi(event.error));
        } else if (event.error === 'no-speech') {
          setMicError(getFriendlyMicErrorVi('no-speech'));
        } else if (event.error !== 'aborted') {
          setMicError('Không nghe rõ giọng nói, bạn có thể thử lại hoặc dùng Micro 🎙️ bàn phím iPhone.');
        }
      };
      recognition.onend = () => {
        setListening(false);
        setIOSAudioSession('playback');
      };
      recognition.onresult = (event) => {
        let combined = '';
        for (let i = 0; i < event.results.length; i += 1) {
          combined += event.results[i][0]?.transcript || '';
        }
        if (combined.trim()) {
          setInputText(combined.trim());
        }
      };

      recognitionRef.current = recognition;
      try {
        setIOSAudioSession('play-and-record');
        recognition.start();
        setListening(true);
      } catch {
        setIOSAudioSession('playback');
        setListening(false);
        setMicError(getFriendlyMicErrorVi('default'));
      }
      return;
    }

    if (!navigator?.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setMicError(getFriendlyMicErrorVi('default'));
      return;
    }

    try {
      setIOSAudioSession('play-and-record');
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      audioChunksRef.current = [];
      const chosenMime = pickSupportedRecorderMimeType();
      const recorder = chosenMime
        ? new MediaRecorder(stream, { mimeType: chosenMime })
        : new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) audioChunksRef.current.push(ev.data);
      };

      recorder.onstop = async () => {
        stopVoiceTracks();
        setIOSAudioSession('playback');
        if (discardVoiceRef.current || audioChunksRef.current.length === 0) return;

        const actualMime =
          recorder.mimeType || chosenMime || (isIOSDevice() ? 'audio/mp4' : 'audio/webm');
        const blob = new Blob(audioChunksRef.current, { type: actualMime });
        setTranscribingVoice(true);
        try {
          const encoded = await encodeAudioBlobToWavBase64(blob);
          const res = await api.transcribeAudio({
            audioBase64: encoded.base64,
            mimeType: encoded.mimeType
          });
          if (res?.transcript) {
            setInputText((prev) => (prev.trim() ? `${prev.trim()} ${res.transcript}` : res.transcript));
          } else {
            setMicError(getFriendlyMicErrorVi('no-speech'));
          }
        } catch (err) {
          setMicError(err?.message || getFriendlyMicErrorVi('default'));
        } finally {
          setTranscribingVoice(false);
        }
      };

      recorder.start();
      setListening(true);
      autoStopRef.current = setTimeout(() => {
        cleanupVoiceCapture({ discard: false });
      }, 15000);
    } catch {
      stopVoiceTracks();
      setIOSAudioSession('playback');
      setMicError(getFriendlyMicErrorVi('not-allowed'));
    }
  }

  async function handleSend(e) {
    if (e) e.preventDefault();
    const text = inputText.trim();
    if (!text || !activeSession || sending) return;

    if (listening && recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      setListening(false);
    }

    setSending(true);
    setError('');
    setInputText('');
    setHintLevel(0);

    try {
      const res = await api.sendConversationMessage(activeSession.id, { contentEn: text });
      setActiveSession(res.session);
      setMessages((prev) => [...prev, res.userMessage, res.assistantMessage]);
      if (res.fallbackNotice) {
        setFallbackNotice(res.fallbackNotice);
      }
      if (autoSpeak && res.assistantMessage?.contentEn) {
        speakTeacherLine(res.assistantMessage.contentEn);
      }
    } catch (err) {
      setError(err.message);
      setInputText(text);
    } finally {
      setSending(false);
    }
  }

  async function handleCompleteSession() {
    if (!activeSession || completing) return;
    setCompleting(true);
    setError('');
    try {
      const res = await api.completeConversation(activeSession.id);
      setActiveSession(res.session);
      loadLobby();
    } catch (err) {
      setError(err.message);
    } finally {
      setCompleting(false);
    }
  }

  async function handleSavePhrase(phraseObj) {
    if (!activeSession || !phraseObj?.term) return;
    const key = phraseObj.term.toLowerCase();
    if (savedTerms[key]) return;
    try {
      await api.saveConversationPhrase(activeSession.id, {
        term: phraseObj.term,
        phonetic: phraseObj.phonetic || '',
        partOfSpeech: phraseObj.partOfSpeech || 'phrase',
        meaningVi: phraseObj.meaningVi || 'Cụm từ giao tiếp hay từ AI Coach',
        exampleEn: phraseObj.exampleEn || '',
        exampleVi: phraseObj.exampleVi || '',
        memoryTip: phraseObj.memoryTip || ''
      });
      setSavedTerms((prev) => ({ ...prev, [key]: true }));
    } catch (err) {
      setError(err.message);
    }
  }

  const geminiEnabled = Boolean(aiStatus.serverGeminiConfigured || hasStoredKey);

  // ==================== ACTIVE ROLEPLAY STUDIO VIEW ====================
  if (activeSession) {
    const missions = Array.isArray(activeSession.missions) ? activeSession.missions : [];
    const doneMissions = missions.filter((m) => m.completed).length;
    const lastAssistant = [...messages].reverse().find((m) => m.role === 'assistant');
    const latestHints = lastAssistant?.hints || activeScenario?.initialHints || null;
    const isCompleted = activeSession.status === 'completed' && activeSession.summary;

    return (
      <div className="mx-auto max-w-5xl px-4 py-6 space-y-4">
        {/* Top Bar & Missions Checklist */}
        <div className="rounded-3xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setActiveSession(null);
                  setMessages([]);
                  loadLobby();
                }}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Đổi chủ đề
              </button>
              <div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                    {activeSession.level}
                  </span>
                  <span className="rounded-full bg-indigo-50 border border-indigo-200 px-2 py-0.5 text-[10px] font-bold text-indigo-700">
                    {activeSession.engineUsed === 'gemini'
                      ? `Gemini AI (${aiStatus.model})`
                      : 'Offline Roleplay Coach'}
                  </span>
                  <span className="text-xs text-slate-500">· Vai đối thoại: {activeSession.persona}</span>
                </div>
                <h1 className="text-base sm:text-lg font-extrabold text-slate-900 mt-0.5">
                  {activeSession.titleVi}
                </h1>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSpeechRate((r) => (r === 1 ? 0.75 : 1))}
                className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
                title="Đổi tốc độ giọng giáo viên AI"
              >
                Tốc độ: {speechRate === 1 ? '1.0x' : '0.75x'}
              </button>
              <button
                type="button"
                onClick={() => setAutoSpeak((v) => !v)}
                className={`rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition ${
                  autoSpeak
                    ? 'border-sky-200 bg-sky-50 text-sky-700'
                    : 'border-slate-200 bg-white text-slate-500'
                }`}
              >
                {autoSpeak ? 'Tự đọc: Bật' : 'Tự đọc: Tắt'}
              </button>
              {!isCompleted && (
                <button
                  type="button"
                  disabled={completing}
                  onClick={handleCompleteSession}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
                >
                  <Award className="h-3.5 w-3.5" />
                  {completing ? 'Đang tổng kết...' : 'Kết thúc & Chấm điểm'}
                </button>
              )}
            </div>
          </div>

          {/* 3 Mini Missions Strip */}
          {missions.length > 0 && (
            <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-3 space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-bold text-slate-600">
                <span>Nhiệm vụ giao tiếp ({doneMissions}/{missions.length} hoàn thành)</span>
                <span>Lượt nói: {activeSession.turnCount || 0}</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {missions.map((m, idx) => (
                  <div
                    key={m.id}
                    className={`flex items-start gap-1.5 rounded-xl border px-2.5 py-2 text-xs ${
                      m.completed
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-900 font-semibold'
                        : 'border-slate-200 bg-white text-slate-600'
                    }`}
                  >
                    <CheckCircle2
                      className={`h-4 w-4 shrink-0 mt-0.5 ${
                        m.completed ? 'text-emerald-600' : 'text-slate-300'
                      }`}
                    />
                    <span>
                      {idx + 1}. {m.textVi}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700">
            {error}
          </div>
        )}
        {fallbackNotice && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-900 flex items-center justify-between gap-2">
            <span>{fallbackNotice}</span>
            <button type="button" onClick={() => setFallbackNotice('')} className="font-bold">
              ✕
            </button>
          </div>
        )}

        {/* Scorecard when Completed */}
        {isCompleted && (
          <div className="rounded-3xl border border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-indigo-50 p-6 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                  Phiếu Tổng Kết Hội Thoại
                </div>
                <h2 className="text-xl font-extrabold text-slate-900">
                  Hoàn thành tốt! Điểm tổng kết: {activeSession.summary.overallScore}/100
                </h2>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => startScenario(activeSession.scenarioSlug)}
                  className="rounded-xl border border-indigo-200 bg-white px-3.5 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-50"
                >
                  Chơi lại tình huống này
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveSession(null);
                    setMessages([]);
                  }}
                  className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700"
                >
                  Chọn chủ đề khác
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-2xl border border-slate-200 bg-white p-3.5 text-center">
                <div className="text-2xl font-extrabold text-emerald-600">
                  {activeSession.summary.missionsCompleted}/{activeSession.summary.totalMissions}
                </div>
                <div className="text-[11px] text-slate-500">Nhiệm vụ đạt</div>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-3.5 text-center">
                <div className="text-2xl font-extrabold text-indigo-600">
                  {activeSession.summary.grammarScore}%
                </div>
                <div className="text-[11px] text-slate-500">Độ chuẩn câu</div>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-3.5 text-center">
                <div className="text-2xl font-extrabold text-sky-600">
                  {activeSession.summary.fluencyScore}%
                </div>
                <div className="text-[11px] text-slate-500">Độ trôi chảy</div>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-3.5 text-center">
                <div className="text-2xl font-extrabold text-violet-600">
                  {activeSession.summary.turnsCount} lượt
                </div>
                <div className="text-[11px] text-slate-500">Số lượt tương tác</div>
              </div>
            </div>

            {activeSession.summary.keyUpgrades?.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-bold text-slate-800">
                  Tổng hợp nâng cấp câu bạn đã thực hành:
                </div>
                <div className="space-y-2">
                  {activeSession.summary.keyUpgrades.map((up, i) => {
                    const phraseKey = up.suggestedPhrase?.term?.toLowerCase();
                    const saved = phraseKey && savedTerms[phraseKey];
                    return (
                      <div
                        key={i}
                        className="rounded-2xl border border-slate-200 bg-white p-3 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                      >
                        <div className="space-y-0.5">
                          <div className="text-slate-500">
                            Bạn nói: <span className="italic">“{up.userSaid}”</span>
                          </div>
                          <div className="font-bold text-emerald-700">
                            Bản xứ: “{up.nativeUpgrade}”
                          </div>
                          <div className="text-slate-600">{up.explanationVi}</div>
                        </div>
                        {up.suggestedPhrase && (
                          <button
                            type="button"
                            disabled={saved}
                            onClick={() => handleSavePhrase(up.suggestedPhrase)}
                            className={`shrink-0 inline-flex items-center gap-1 rounded-xl px-3 py-1.5 font-bold transition ${
                              saved
                                ? 'bg-emerald-100 text-emerald-700'
                                : 'border border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
                            }`}
                          >
                            {saved ? <Check className="h-3.5 w-3.5" /> : <BookmarkPlus className="h-3.5 w-3.5" />}
                            {saved ? 'Đã lưu' : '+ Lưu cụm từ'}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Chat Thread */}
        <div className="rounded-3xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-4 max-h-[520px] overflow-y-auto">
          {messages.map((msg) => {
            if (msg.role === 'assistant') {
              const showVi = Boolean(revealedVi[msg.id]);
              return (
                <div key={msg.id} className="flex items-start gap-2.5 max-w-2xl">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white">
                    <Bot className="h-4 w-4" />
                  </span>
                  <div className="rounded-2xl rounded-tl-xs border border-indigo-100 bg-indigo-50/60 px-4 py-3 space-y-2">
                    <div className="text-sm font-semibold text-slate-900 leading-relaxed">
                      {msg.contentEn}
                    </div>
                    {showVi && msg.contentVi && (
                      <div className="text-xs text-slate-600 border-t border-indigo-100 pt-1.5">
                        → {msg.contentVi}
                      </div>
                    )}
                    <div className="flex flex-wrap items-center gap-2 pt-0.5">
                      <button
                        type="button"
                        onClick={() => speakTeacherLine(msg.contentEn)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:text-indigo-700"
                      >
                        <Volume2 className="h-3 w-3" /> Nghe
                      </button>
                      {msg.contentVi && (
                        <button
                          type="button"
                          onClick={() =>
                            setRevealedVi((prev) => ({ ...prev, [msg.id]: !prev[msg.id] }))
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:text-indigo-700"
                        >
                          <Languages className="h-3 w-3" /> {showVi ? 'Ẩn dịch' : 'Dịch Việt'}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            }

            const fb = msg.feedback;
            const phraseKey = fb?.suggestedPhrase?.term?.toLowerCase();
            const phraseSaved = phraseKey && savedTerms[phraseKey];

            return (
              <div key={msg.id} className="flex flex-col items-end space-y-2">
                <div className="flex items-start gap-2.5 max-w-2xl">
                  <div className="rounded-2xl rounded-tr-xs bg-slate-900 px-4 py-2.5 text-sm font-medium text-white leading-relaxed">
                    {msg.contentEn}
                  </div>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-200 text-slate-700">
                    <User className="h-4 w-4" />
                  </span>
                </div>

                {/* Gentle Recast Inline Card */}
                {fb && (
                  <div
                    className={`max-w-2xl w-full rounded-2xl border p-3.5 text-xs space-y-2 ${
                      fb.isNatural
                        ? 'border-emerald-200 bg-emerald-50/70 text-emerald-950'
                        : 'border-amber-200 bg-amber-50/80 text-amber-950'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-bold">
                        <Sparkles
                          className={`h-3.5 w-3.5 ${
                            fb.isNatural ? 'text-emerald-600' : 'text-amber-600'
                          }`}
                        />
                        {fb.isNatural
                          ? 'Góp ý từ Giáo viên AI · Tự nhiên & Chuẩn!'
                          : 'Góp ý từ Giáo viên AI · Nâng cấp câu bản xứ hơn:'}
                      </span>
                      {fb.grammarTip && (
                        <span className="rounded-full bg-white/80 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700 border border-slate-200/70">
                          {fb.grammarTip}
                        </span>
                      )}
                    </div>

                    {!fb.isNatural && fb.nativeUpgrade && (
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white px-3 py-2 border border-amber-200/70">
                          <span className="font-bold text-slate-900 text-sm">
                            “{fb.nativeUpgrade}”
                          </span>
                          <button
                            type="button"
                            onClick={() => speakSlow(fb.nativeUpgrade)}
                            className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-2.5 py-1 text-[11px] font-bold text-indigo-700 hover:bg-indigo-100"
                          >
                            <Volume2 className="h-3 w-3" /> Nghe chậm
                          </button>
                        </div>
                        <StressGuidePanel text={fb.nativeUpgrade} mode="sentence" compact />
                      </div>
                    )}

                    {fb.explanationVi && <p className="leading-relaxed">{fb.explanationVi}</p>}

                    {fb.suggestedPhrase && (
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-black/5">
                        <span className="text-[11px] font-medium">
                          Cụm từ đắt giá: <strong>{fb.suggestedPhrase.term}</strong> ({fb.suggestedPhrase.meaningVi})
                        </span>
                        <button
                          type="button"
                          disabled={phraseSaved}
                          onClick={() => handleSavePhrase(fb.suggestedPhrase)}
                          className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                            phraseSaved
                              ? 'bg-emerald-600 text-white'
                              : 'bg-white border border-indigo-200 text-indigo-700 hover:bg-indigo-50'
                          }`}
                        >
                          {phraseSaved ? (
                            <>
                              <Check className="h-3 w-3" /> Đã lưu vào Bộ thẻ
                            </>
                          ) : (
                            <>
                              <BookmarkPlus className="h-3 w-3" /> + Lưu vào Bộ thẻ
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
          <div ref={chatEndRef} />
        </div>

        {/* 3-Level Scaffolding + Voice/Text Input */}
        {!isCompleted && (
          <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-xs space-y-3">
            {/* Scaffolding Toggle & Content */}
            {latestHints && (
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setHintLevel((lvl) => (lvl === 0 ? 1 : 0))}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                      hintLevel > 0
                        ? 'bg-amber-500 text-white'
                        : 'border border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100'
                    }`}
                  >
                    <LifeBuoy className="h-3.5 w-3.5" />
                    {hintLevel > 0 ? 'Ẩn phao cứu nguy' : 'Bí từ? Bật phao cứu nguy 3 mức'}
                  </button>

                  {hintLevel > 0 && (
                    <div className="flex gap-1 rounded-xl bg-slate-100 p-0.5 text-[11px] font-bold">
                      {[
                        { id: 1, label: 'Mức 1: Từ khóa' },
                        { id: 2, label: 'Mức 2: Khung câu' },
                        { id: 3, label: 'Mức 3: Câu mẫu' }
                      ].map((h) => (
                        <button
                          key={h.id}
                          type="button"
                          onClick={() => setHintLevel(h.id)}
                          className={`rounded-lg px-2.5 py-1 transition ${
                            hintLevel === h.id
                              ? 'bg-white text-indigo-700 shadow-xs'
                              : 'text-slate-600'
                          }`}
                        >
                          {h.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {hintLevel === 1 && (
                  <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-3 text-xs space-y-1.5">
                    <div className="font-bold text-amber-900">Gợi ý từ khóa nên dùng lúc này (bấm để chèn):</div>
                    <div className="flex flex-wrap gap-1.5">
                      {(latestHints.level1Keywords || []).map((kw) => (
                        <button
                          key={kw}
                          type="button"
                          onClick={() =>
                            setInputText((prev) => (prev ? `${prev} ${kw}` : kw))
                          }
                          className="rounded-lg border border-amber-300 bg-white px-2.5 py-1 font-semibold text-amber-900 hover:bg-amber-100"
                        >
                          + {kw}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {hintLevel === 2 && (
                  <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-3 text-xs space-y-1.5">
                    <div className="font-bold text-amber-900">Khung câu gợi ý (chỉ cần điền chỗ trống):</div>
                    <div className="font-semibold text-slate-900 text-sm">
                      “{latestHints.level2Frame}”
                    </div>
                  </div>
                )}

                {hintLevel === 3 && (
                  <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-3 text-xs space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-amber-900">Câu mẫu tự nhiên + Trọng âm:</span>
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => speakSlow(latestHints.level3Model)}
                          className="inline-flex items-center gap-1 rounded-lg bg-white border border-amber-300 px-2.5 py-1 font-bold text-slate-800 hover:bg-amber-100"
                        >
                          <Volume2 className="h-3 w-3" /> Nghe chậm
                        </button>
                        <button
                          type="button"
                          onClick={() => setInputText(latestHints.level3Model)}
                          className="rounded-lg bg-indigo-600 px-2.5 py-1 font-bold text-white hover:bg-indigo-700"
                        >
                          Dùng câu này
                        </button>
                      </div>
                    </div>
                    <div className="text-sm font-bold text-slate-900">
                      “{latestHints.level3Model}”
                    </div>
                    <StressGuidePanel text={latestHints.level3Model} mode="sentence" compact />
                  </div>
                )}
              </div>
            )}

            {micError && (
              <div className="flex items-center gap-1.5 text-xs text-rose-600">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                <span>{micError}</span>
              </div>
            )}

            <form onSubmit={handleSend} className="flex items-center gap-2">
              <button
                type="button"
                disabled={transcribingVoice}
                onClick={toggleVoiceInput}
                title={
                  transcribingVoice
                    ? 'Đang chuyển giọng nói thành chữ...'
                    : listening
                    ? 'Dừng thu giọng nói'
                    : 'Bấm để nói bằng tiếng Anh'
                }
                className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl transition disabled:opacity-60 ${
                  listening
                    ? 'bg-rose-600 text-white animate-pulse ring-4 ring-rose-100'
                    : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-rose-50 hover:text-rose-600'
                }`}
              >
                {transcribingVoice ? (
                  <Loader2 className="h-5 w-5 animate-spin text-indigo-600" />
                ) : listening ? (
                  <MicOff className="h-5 w-5" />
                ) : (
                  <Mic className="h-5 w-5" />
                )}
              </button>

              <input
                type="text"
                value={inputText}
                disabled={sending}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Bấm micro để nói hoặc nhập câu tiếng Anh của bạn..."
                className="flex-1 rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
              />

              <button
                type="submit"
                disabled={sending || !inputText.trim()}
                className="inline-flex items-center gap-1.5 rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                <span>Gửi</span>
              </button>
            </form>
          </div>
        )}
      </div>
    );
  }

  // ==================== LOBBY VIEW ====================
  const filteredScenarios =
    levelFilter === 'all'
      ? scenarios
      : scenarios.filter((s) => s.level.toUpperCase().includes(levelFilter));

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 space-y-6">
      {/* Header + Engine Status */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 mb-2">
            <Bot className="h-3.5 w-3.5" />
            {geminiEnabled
              ? `Hybrid AI Active · Gemini (${aiStatus.model})`
              : 'Offline Roleplay Coach Ready · Có thể gắn Gemini Key bất cứ lúc nào'}
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 flex items-center gap-2.5">
            <MessageSquareText className="h-7 w-7 text-emerald-600" />
            Phòng Luyện Giao Tiếp AI 1–1 theo Chủ Đề
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Nhập vai tình huống đời sống &amp; công việc A1 → C1, nói rảnh tay qua micro, phao cứu nguy 3 mức và sửa câu bản xứ kèm trọng âm.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setKeyModalOpen(true)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-xs font-bold transition ${
              geminiEnabled
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                : 'border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
            }`}
          >
            <KeyRound className="h-4 w-4" />
            {geminiEnabled ? 'Đã cấu hình Gemini Key' : 'Cài đặt Gemini Key'}
          </button>
          <button
            type="button"
            onClick={() => setShowCustomForm((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            Tự tạo tình huống riêng
          </button>
        </div>
      </div>

      {/* Custom Scenario Inline Builder */}
      {showCustomForm && (
        <form
          onSubmit={handleStartCustom}
          className="rounded-3xl border border-indigo-200 bg-indigo-50/50 p-5 sm:p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-indigo-950 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-indigo-600" />
              Thiết kế Tình huống Nhập vai Tự do
            </h2>
            <button
              type="button"
              onClick={() => setShowCustomForm(false)}
              className="rounded-lg p-1 text-slate-400 hover:bg-white hover:text-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Chủ đề muốn luyện
              </label>
              <input
                type="text"
                required
                value={customTopic}
                onChange={(e) => setCustomTopic(e.target.value)}
                placeholder="Vd: Báo cáo tiến độ với khách hàng Nhật, Khám bệnh ở phòng khám..."
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Trình độ mục tiêu</label>
              <select
                value={customLevel}
                onChange={(e) => setCustomLevel(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              >
                {['A1', 'A2', 'B1', 'B2', 'C1'].map((lv) => (
                  <option key={lv} value={lv}>
                    {lv}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Vai của AI Coach (tùy chọn)
              </label>
              <input
                type="text"
                value={customPersona}
                onChange={(e) => setCustomPersona(e.target.value)}
                placeholder="Vd: Khách hàng kỹ tính, Lễ tân sân bay..."
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Bối cảnh chi tiết (tùy chọn)
              </label>
              <input
                type="text"
                value={customContext}
                onChange={(e) => setCustomContext(e.target.value)}
                placeholder="Vd: Cần xin gia hạn deadline thêm 2 ngày..."
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-indigo-700"
            >
              Tạo phòng &amp; Bắt đầu nói ngay →
            </button>
          </div>
        </form>
      )}

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {/* Level Filter */}
      <div className="flex flex-wrap items-center gap-1.5">
        {LEVELS.map((lv) => (
          <button
            key={lv}
            type="button"
            onClick={() => setLevelFilter(lv)}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
              levelFilter === lv
                ? 'bg-slate-900 text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
            }`}
          >
            {lv === 'all' ? 'Tất cả trình độ (A1 → C1)' : lv}
          </button>
        ))}
      </div>

      {/* Scenarios Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="h-64 rounded-3xl bg-slate-200 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredScenarios.map((sc) => (
            <div
              key={sc.slug}
              className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-5 shadow-xs hover:border-emerald-300 hover:shadow-md transition"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                    {sc.level} · {sc.topic}
                  </span>
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">{sc.titleVi}</h3>
                  <div className="text-xs font-medium text-slate-400">{sc.titleEn}</div>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{sc.descriptionVi}</p>

                <div className="rounded-2xl bg-slate-50 border border-slate-100 p-3 space-y-1 text-[11px] text-slate-600">
                  <div className="font-bold text-slate-700">3 Nhiệm vụ trong buổi nói:</div>
                  {sc.missions.map((m, idx) => (
                    <div key={m.id} className="truncate">
                      {idx + 1}. {m.textVi}
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => startScenario(sc.slug)}
                className="mt-4 w-full rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 transition"
              >
                Bắt đầu nhập vai ({sc.persona.split('—')[0].trim()}) →
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Recent Conversation History */}
      {sessions.length > 0 && (
        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
          <h2 className="text-base font-extrabold text-slate-900">
            Lịch sử hội thoại gần đây ({sessions.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {sessions.map((s) => (
              <div
                key={s.id}
                role="button"
                tabIndex={0}
                onClick={() => openExistingSession(s.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openExistingSession(s.id);
                  }
                }}
                className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 p-3.5 cursor-pointer hover:border-indigo-300 hover:bg-indigo-50/20 transition"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold mb-1">
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-slate-700">
                      {s.level}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 ${
                        s.status === 'completed'
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {s.status === 'completed'
                        ? `Hoàn thành · ${s.summary?.overallScore ?? 0}/100`
                        : 'Đang trò chuyện'}
                    </span>
                    <span className="text-slate-400">{s.turnCount} lượt</span>
                  </div>
                  <div className="truncate text-sm font-bold text-slate-900">{s.titleVi}</div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="text-xs font-semibold text-indigo-600">
                    {s.status === 'completed' ? 'Xem lại' : 'Tiếp tục'}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => handleDeleteSession(e, s.id)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    title="Xóa"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Modal: Gemini Key Config */}
      {keyModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <KeyRound className="h-5 w-5 text-indigo-600" />
                Cấu hình Gemini API Key
              </h3>
              <button
                type="button"
                onClick={() => setKeyModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Nhập Gemini API Key (tạo miễn phí tại Google AI Studio) để Giáo viên AI trò chuyện tự do thông minh hơn bằng model <code className="font-mono font-bold">{aiStatus.model}</code>. Nếu bỏ trống, app vẫn chạy mượt bằng Offline Coach.
            </p>
            <form onSubmit={handleSaveGeminiKey} className="space-y-3">
              <input
                type="password"
                value={geminiKeyDraft}
                onChange={(e) => setGeminiKeyDraft(e.target.value)}
                placeholder="AIzaSy..."
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-mono focus:border-indigo-500 focus:outline-none"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setGeminiKeyDraft('');
                    setStoredGeminiKey('');
                    setHasStoredKey(false);
                    setKeyModalOpen(false);
                  }}
                  className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Xóa key
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700"
                >
                  Lưu &amp; Áp dụng
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
