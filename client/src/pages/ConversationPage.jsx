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

  // ==================== ACTIVE ROLEPLAY STUDIO VIEW (EXACT OPTION 1 4/8 SPLIT) ====================
  if (activeSession) {
    const missions = Array.isArray(activeSession.missions) ? activeSession.missions : [];
    const doneMissions = missions.filter((m) => m.completed).length;
    const lastAssistant = [...messages].reverse().find((m) => m.role === 'assistant');
    const latestHints = lastAssistant?.hints || activeScenario?.initialHints || null;
    const isCompleted = activeSession.status === 'completed' && activeSession.summary;
    const personaInitial = String(activeSession.persona || 'A').trim().charAt(0).toUpperCase() || 'A';
    const conversationPhrases = messages
      .map((m) => m.feedback?.suggestedPhrase)
      .filter((p) => p && p.term);

    return (
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-7 py-4 sm:py-6 space-y-4">
        {/* Top Roleplay Studio Header (Exact Option1AIRoleplay.html) */}
        <header className="rounded-2xl border-2 border-[#F0D5CB] bg-white px-4 sm:px-6 py-3.5 shadow-[0_4px_0_#F0D5CB] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => {
                setActiveSession(null);
                setMessages([]);
                loadLobby();
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#F0D5CB] bg-[#FFF1EC] px-3.5 py-2 text-xs font-headline font-bold text-[#261813] hover:border-[#B83B00] hover:text-[#8F2E00] transition shrink-0"
            >
              <ArrowLeft className="h-4 w-4" /> Thoát
            </button>
            <div className="min-w-0">
              <h1 className="font-headline text-sm sm:text-base font-bold text-[#261813] truncate">
                {activeSession.titleVi} ({activeSession.level})
              </h1>
              <div className="text-xs text-[#5A4138] truncate">
                Tình huống thực tế · Lượt nói: {activeSession.turnCount || 0}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#CCFBF1] px-3 py-1.5 font-headline text-xs font-bold text-[#0F766E]">
              <span className="h-2 w-2 rounded-full bg-[#0F766E]" />
              <span>
                {activeSession.engineUsed === 'gemini' ? 'Gemini AI 1–1' : 'Offline AI Coach'}
              </span>
            </span>
            <div className="inline-flex items-center gap-1 bg-[#FFF1EC] px-2.5 py-1 rounded-xl border border-[#F0D5CB] text-xs font-bold text-[#261813]">
              <button
                type="button"
                onClick={() => setAutoSpeak((v) => !v)}
                className="inline-flex items-center gap-1 pr-1.5 hover:text-[#B83B00]"
              >
                <Volume2 className="h-3.5 w-3.5 text-[#B83B00]" />
                <span>{autoSpeak ? 'Tự đọc' : 'Tắt đọc'}</span>
              </button>
              <span className="text-[#8E7166]">·</span>
              <button
                type="button"
                onClick={() => setSpeechRate(1)}
                className={`px-1.5 py-0.5 rounded-md ${
                  speechRate === 1 ? 'bg-white border border-[#F0D5CB] text-[#B83B00]' : 'text-[#5A4138]'
                }`}
              >
                1.0x
              </button>
              <button
                type="button"
                onClick={() => setSpeechRate(0.75)}
                className={`px-1.5 py-0.5 rounded-md ${
                  speechRate !== 1 ? 'bg-white border border-[#F0D5CB] text-[#B83B00]' : 'text-[#5A4138]'
                }`}
              >
                0.75x
              </button>
            </div>
            {!isCompleted && (
              <button
                type="button"
                disabled={completing}
                onClick={handleCompleteSession}
                className="cosmos-btn cosmos-btn-nebula px-3.5 py-1.5 text-xs disabled:opacity-50"
              >
                <Award className="h-3.5 w-3.5" />
                <span>{completing ? 'Đang tổng kết...' : 'Kết thúc & Chấm điểm'}</span>
              </button>
            )}
          </div>
        </header>

        {error && (
          <div className="rounded-xl border-2 border-[#BA1A1A]/35 bg-[#FFDAD6] px-4 py-2.5 text-xs font-bold text-[#93000A]">
            {error}
          </div>
        )}
        {fallbackNotice && (
          <div className="rounded-xl border-2 border-[#FCD34D] bg-[#FEF3C7] px-4 py-2.5 text-xs font-semibold text-[#92400E] flex items-center justify-between gap-2">
            <span>{fallbackNotice}</span>
            <button type="button" onClick={() => setFallbackNotice('')} className="font-bold">
              ✕
            </button>
          </div>
        )}

        {/* Scorecard when Completed */}
        {isCompleted && (
          <div className="rounded-3xl border-2 border-[#0F766E]/35 bg-gradient-to-br from-[#CCFBF1]/50 via-white to-[#FFEDE7]/45 p-6 shadow-[0_6px_0_#CCFBF1] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-black uppercase tracking-wider text-[#0F766E]">
                  Phiếu Tổng Kết Hội Thoại
                </div>
                <h2 className="font-headline text-xl font-extrabold text-[#261813]">
                  Hoàn thành tốt! Điểm tổng kết: {activeSession.summary.overallScore}/100
                </h2>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => startScenario(activeSession.scenarioSlug)}
                  className="cosmos-btn cosmos-btn-outline px-3.5 py-2 text-xs"
                >
                  Chơi lại tình huống này
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveSession(null);
                    setMessages([]);
                  }}
                  className="cosmos-btn cosmos-btn-cobalt px-4 py-2 text-xs"
                >
                  Chọn chủ đề khác
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-2xl border-2 border-[#F0D5CB] bg-white p-3.5 text-center">
                <div className="text-2xl font-extrabold text-[#0F766E]">
                  {activeSession.summary.missionsCompleted}/{activeSession.summary.totalMissions}
                </div>
                <div className="text-[11px] font-semibold text-[#5A4138]">Nhiệm vụ đạt</div>
              </div>
              <div className="rounded-2xl border-2 border-[#F0D5CB] bg-white p-3.5 text-center">
                <div className="text-2xl font-extrabold text-[#B83B00]">
                  {activeSession.summary.grammarScore}%
                </div>
                <div className="text-[11px] font-semibold text-[#5A4138]">Độ chuẩn câu</div>
              </div>
              <div className="rounded-2xl border-2 border-[#F0D5CB] bg-white p-3.5 text-center">
                <div className="text-2xl font-extrabold text-[#005DA8]">
                  {activeSession.summary.fluencyScore}%
                </div>
                <div className="text-[11px] font-semibold text-[#5A4138]">Độ trôi chảy</div>
              </div>
              <div className="rounded-2xl border-2 border-[#F0D5CB] bg-white p-3.5 text-center">
                <div className="text-2xl font-extrabold text-[#92400E]">
                  {activeSession.summary.turnsCount} lượt
                </div>
                <div className="text-[11px] font-semibold text-[#5A4138]">Số lượt tương tác</div>
              </div>
            </div>

            {activeSession.summary.keyUpgrades?.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-extrabold text-[#261813]">
                  Tổng hợp nâng cấp câu bạn đã thực hành:
                </div>
                <div className="space-y-2">
                  {activeSession.summary.keyUpgrades.map((up, i) => {
                    const phraseKey = up.suggestedPhrase?.term?.toLowerCase();
                    const saved = phraseKey && savedTerms[phraseKey];
                    return (
                      <div
                        key={i}
                        className="rounded-2xl border-2 border-[#F0D5CB] bg-white p-3 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                      >
                        <div className="space-y-0.5">
                          <div className="text-[#8E7166]">
                            Bạn nói: <span className="italic">“{up.userSaid}”</span>
                          </div>
                          <div className="font-bold text-[#0F766E]">
                            Bản xứ: “{up.nativeUpgrade}”
                          </div>
                          <div className="text-[#5A4138]">{up.explanationVi}</div>
                        </div>
                        {up.suggestedPhrase && (
                          <button
                            type="button"
                            disabled={saved}
                            onClick={() => handleSavePhrase(up.suggestedPhrase)}
                            className={`shrink-0 inline-flex items-center gap-1 rounded-xl px-3 py-1.5 font-bold transition ${
                              saved
                                ? 'bg-[#CCFBF1] text-[#0F766E]'
                                : 'border-2 border-[#FFB599] bg-[#FFEDE7] text-[#8F2E00] hover:bg-[#B83B00] hover:text-white'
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

        {/* Main Split Roleplay Workspace (4/8 Desktop Split — Exact Option1AIRoleplay.html) */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          {/* LEFT SIDEBAR PANEL (4 cols): Persona + Vertical Missions Checklist + Saved Vocab */}
          <aside className="xl:col-span-4 rounded-2xl border-2 border-[#F0D5CB] bg-white p-4 sm:p-5 shadow-[0_6px_0_#F0D5CB] flex flex-col gap-4">
            {/* AI Partner Persona Card */}
            <section className="rounded-xl bg-[#FFF1EC] border-2 border-[#F0D5CB] p-3.5 flex items-center gap-3">
              <div className="w-11 h-11 rounded-full bg-[#005DA8] text-white font-headline text-base font-bold flex items-center justify-center shrink-0">
                {personaInitial}
              </div>
              <div className="min-w-0">
                <div className="font-headline text-sm font-bold text-[#261813] truncate">
                  {activeSession.persona}
                </div>
                <div className="text-xs text-[#5A4138]">
                  Giọng Anh-Mỹ rõ ràng · Phản hồi khích lệ
                </div>
              </div>
            </section>

            {/* 3 Interactive Roleplay Missions Checklist */}
            {missions.length > 0 && (
              <section
                aria-label="Nhiệm vụ hội thoại"
                className="rounded-xl bg-[#FFF8F6] border-2 border-[#F0D5CB] p-3.5 flex flex-col gap-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-headline text-xs font-bold uppercase tracking-wide text-[#261813]">
                    Nhiệm vụ hội thoại
                  </h2>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#CCFBF1] text-[#0F766E] font-headline text-[11px] font-bold tabular-nums">
                    {doneMissions}/{missions.length} hoàn thành
                  </span>
                </div>

                <div className="flex flex-col gap-2">
                  {missions.map((m, idx) => {
                    const isNextActive =
                      !m.completed && missions.findIndex((item) => !item.completed) === idx;
                    return (
                      <div
                        key={m.id}
                        className={`rounded-xl border-2 p-2.5 flex items-start gap-2 text-xs transition ${
                          m.completed
                            ? 'bg-white border-[#0F766E]/35 text-[#0F766E] font-bold'
                            : isNextActive
                            ? 'bg-[#FFEDE7]/75 border-[#FFB599] text-[#261813] font-bold'
                            : 'bg-white border-[#F0D5CB] text-[#5A4138] font-medium'
                        }`}
                      >
                        <CheckCircle2
                          className={`h-4 w-4 shrink-0 mt-0.5 ${
                            m.completed
                              ? 'text-[#0F766E]'
                              : isNextActive
                              ? 'text-[#B83B00]'
                              : 'text-[#8E7166]/60'
                          }`}
                        />
                        <span>
                          {idx + 1}. {m.textVi}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Saved / Suggested Vocabulary from Conversation */}
            <section
              aria-label="Từ vựng từ cuộc hội thoại"
              className="rounded-xl bg-[#FFF1EC] border-2 border-[#F0D5CB] p-3.5 flex flex-col gap-2"
            >
              <div className="font-headline text-[11px] font-bold uppercase tracking-wide text-[#5A4138]">
                Từ vựng từ cuộc hội thoại
              </div>
              {conversationPhrases.length > 0 ? (
                <div className="space-y-2">
                  {conversationPhrases.slice(-3).map((ph, idx) => (
                    <div
                      key={`${ph.term}-${idx}`}
                      className="rounded-lg bg-white border border-[#F0D5CB] p-2.5 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="font-headline text-xs font-bold text-[#261813] truncate">
                          {ph.term}
                        </div>
                        <div className="text-[11px] text-[#5A4138] truncate">{ph.meaningVi}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => speakEnglish(ph.term)}
                        className="w-7 h-7 rounded-full bg-[#FFEDE7] text-[#B83B00] flex items-center justify-center shrink-0 hover:bg-[#B83B00] hover:text-white transition"
                        title="Nghe phát âm"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#5A4138] leading-relaxed">
                  Các cụm từ hay từ thẻ sửa câu <strong>Gentle Recast</strong> sẽ hiện ở đây để bạn bấm lưu 1 chạm vào Kho thẻ SRS.
                </p>
              )}
            </section>
          </aside>

          {/* RIGHT WORKSPACE (8 cols): Chat Stream + Bottom Composer Dock */}
          <div className="xl:col-span-8 flex flex-col gap-4">
            {/* Chat Thread */}
            <div className="rounded-2xl border-2 border-[#F0D5CB] bg-white p-4 sm:p-5 shadow-[0_6px_0_#F0D5CB] space-y-4 max-h-[500px] overflow-y-auto">
          {messages.map((msg) => {
            if (msg.role === 'assistant') {
              const showVi = Boolean(revealedVi[msg.id]);
              return (
                <div key={msg.id} className="flex items-start gap-2.5 max-w-2xl">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-[#0F766E] text-white shadow-[0_3px_0_#0B5650]">
                    <Bot className="h-4 w-4" />
                  </span>
                  <div className="rounded-2xl rounded-tl-xs border-2 border-[#F0D5CB] bg-[#FFF8F6] px-4 py-3 space-y-2">
                    <div className="text-sm font-semibold text-[#261813] leading-relaxed">
                      {msg.contentEn}
                    </div>
                    {showVi && msg.contentVi && (
                      <div className="rounded-xl bg-[#FFF1EC] border border-[#F0D5CB] px-3 py-2 text-xs font-medium text-[#5A4138]">
                        → {msg.contentVi}
                      </div>
                    )}
                    <div className="flex flex-wrap items-center gap-2 pt-0.5">
                      <button
                        type="button"
                        onClick={() => speakTeacherLine(msg.contentEn)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#F0D5CB] bg-white px-2.5 py-1 text-[11px] font-bold text-[#261813] hover:border-[#FFB599] hover:text-[#8F2E00]"
                      >
                        <Volume2 className="h-3 w-3 text-[#B83B00]" /> Nghe
                      </button>
                      {msg.contentVi && (
                        <button
                          type="button"
                          onClick={() =>
                            setRevealedVi((prev) => ({ ...prev, [msg.id]: !prev[msg.id] }))
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-[#F0D5CB] bg-white px-2.5 py-1 text-[11px] font-bold text-[#5A4138] hover:border-[#005DA8]/40 hover:text-[#005DA8]"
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
                  <div className="rounded-2xl rounded-tr-xs bg-[#B83B00] shadow-[0_3px_0_#8F2E00] px-4 py-2.5 text-sm font-semibold text-white leading-relaxed">
                    {msg.contentEn}
                  </div>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-[#FFEDE7] border border-[#FFB599] text-[#8F2E00]">
                    <User className="h-4 w-4" />
                  </span>
                </div>

                {/* Gentle Recast Inline Card (Option 1 Deep Teal / Warm Amber) */}
                {fb && (
                  <div
                    className={`max-w-2xl w-full rounded-2xl border-2 bg-white p-3.5 text-xs space-y-2 ${
                      fb.isNatural
                        ? 'border-[#0F766E]/40 shadow-[0_4px_0_#CCFBF1] text-[#261813]'
                        : 'border-[#FCD34D] shadow-[0_4px_0_#FEF3C7] text-[#261813]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 font-extrabold ${
                          fb.isNatural ? 'text-[#0F766E]' : 'text-[#92400E]'
                        }`}
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        {fb.isNatural
                          ? 'Góp ý từ Giáo viên AI · Tự nhiên & Chuẩn!'
                          : 'Gentle Recast · Nâng cấp câu bản xứ hơn:'}
                      </span>
                      {fb.grammarTip && (
                        <span className="rounded-full bg-[#EBF1FF] border border-[#005DA8]/25 px-2.5 py-0.5 text-[11px] font-bold text-[#005DA8]">
                          {fb.grammarTip}
                        </span>
                      )}
                    </div>

                    {!fb.isNatural && fb.nativeUpgrade && (
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#FFF8F6] px-3 py-2 border border-[#F0D5CB]">
                          <span className="font-bold text-[#0F766E] text-sm">
                            “{fb.nativeUpgrade}”
                          </span>
                          <button
                            type="button"
                            onClick={() => speakSlow(fb.nativeUpgrade)}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#FFEDE7] border border-[#FFB599] px-2.5 py-1 text-[11px] font-bold text-[#8F2E00] hover:bg-[#B83B00] hover:text-white transition"
                          >
                            <Volume2 className="h-3 w-3" /> Nghe chậm
                          </button>
                        </div>
                        <StressGuidePanel text={fb.nativeUpgrade} mode="sentence" compact />
                      </div>
                    )}

                    {fb.explanationVi && <p className="leading-relaxed text-[#5A4138]">{fb.explanationVi}</p>}

                    {fb.suggestedPhrase && (
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-[#F0D5CB]">
                        <span className="text-[11px] font-semibold text-[#5A4138]">
                          Cụm từ đắt giá: <strong className="text-[#261813]">{fb.suggestedPhrase.term}</strong> ({fb.suggestedPhrase.meaningVi})
                        </span>
                        <button
                          type="button"
                          disabled={phraseSaved}
                          onClick={() => handleSavePhrase(fb.suggestedPhrase)}
                          className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                            phraseSaved
                              ? 'bg-[#0F766E] text-white'
                              : 'bg-[#FFEDE7] border border-[#FFB599] text-[#8F2E00] hover:bg-[#B83B00] hover:text-white'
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
          <div className="rounded-3xl border-2 border-[#F0D5CB] bg-white p-4 shadow-[0_6px_0_#F0D5CB] space-y-3">
            {/* Scaffolding Toggle & Content */}
            {latestHints && (
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setHintLevel((lvl) => (lvl === 0 ? 1 : 0))}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-extrabold transition ${
                      hintLevel > 0
                        ? 'bg-[#D97706] text-white shadow-[0_2px_0_#B45309]'
                        : 'border-2 border-[#FCD34D] bg-[#FEF3C7] text-[#92400E] hover:bg-[#FDE68A]/75'
                    }`}
                  >
                    <LifeBuoy className="h-3.5 w-3.5" />
                    {hintLevel > 0 ? 'Ẩn phao cứu nguy' : 'Bí từ? Bật phao cứu nguy 3 mức'}
                  </button>

                  {hintLevel > 0 && (
                    <div className="flex gap-1 rounded-xl bg-[#FFF1EC] border border-[#F0D5CB] p-0.5 text-[11px] font-bold">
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
                              ? 'bg-white text-[#8F2E00] shadow-xs'
                              : 'text-[#5A4138]'
                          }`}
                        >
                          {h.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {hintLevel === 1 && (
                  <div className="rounded-2xl border-2 border-[#FCD34D] bg-[#FEF3C7]/60 p-3 text-xs space-y-1.5">
                    <div className="font-bold text-[#92400E]">Gợi ý từ khóa nên dùng lúc này (bấm để chèn):</div>
                    <div className="flex flex-wrap gap-1.5">
                      {(latestHints.level1Keywords || []).map((kw) => (
                        <button
                          key={kw}
                          type="button"
                          onClick={() =>
                            setInputText((prev) => (prev ? `${prev} ${kw}` : kw))
                          }
                          className="rounded-lg border border-[#FCD34D] bg-white px-2.5 py-1 font-bold text-[#92400E] hover:bg-[#FEF3C7]"
                        >
                          + {kw}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {hintLevel === 2 && (
                  <div className="rounded-2xl border-2 border-[#FCD34D] bg-[#FEF3C7]/60 p-3 text-xs space-y-1.5">
                    <div className="font-bold text-[#92400E]">Khung câu gợi ý (chỉ cần điền chỗ trống):</div>
                    <div className="font-bold text-[#261813] text-sm">
                      “{latestHints.level2Frame}”
                    </div>
                  </div>
                )}

                {hintLevel === 3 && (
                  <div className="rounded-2xl border-2 border-[#FCD34D] bg-[#FEF3C7]/60 p-3 text-xs space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-[#92400E]">Câu mẫu tự nhiên + Trọng âm:</span>
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => speakSlow(latestHints.level3Model)}
                          className="inline-flex items-center gap-1 rounded-lg bg-white border border-[#FCD34D] px-2.5 py-1 font-bold text-[#261813] hover:bg-[#FEF3C7]"
                        >
                          <Volume2 className="h-3 w-3" /> Nghe chậm
                        </button>
                        <button
                          type="button"
                          onClick={() => setInputText(latestHints.level3Model)}
                          className="rounded-lg bg-[#B83B00] px-2.5 py-1 font-bold text-white hover:bg-[#8F2E00]"
                        >
                          Dùng câu này
                        </button>
                      </div>
                    </div>
                    <div className="text-sm font-bold text-[#261813]">
                      “{latestHints.level3Model}”
                    </div>
                    <StressGuidePanel text={latestHints.level3Model} mode="sentence" compact />
                  </div>
                )}
              </div>
            )}

            {micError && (
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#BA1A1A]">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                <span>{micError}</span>
              </div>
            )}

            <form onSubmit={handleSend} className="flex flex-wrap sm:flex-nowrap items-center gap-2.5">
              <input
                type="text"
                value={inputText}
                disabled={sending}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Nhập câu trả lời bằng tiếng Anh hoặc nhấn micro để nói..."
                className="flex-1 min-w-[200px] rounded-xl border-2 border-[#F0D5CB] bg-[#FFF8F6] px-4 py-2.5 text-sm text-[#261813] placeholder:text-[#8E7166] focus:border-[#B83B00] focus:bg-white focus:outline-none"
              />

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
                className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 font-headline text-xs font-bold transition disabled:opacity-60 shrink-0 ${
                  listening
                    ? 'bg-[#BA1A1A] text-white shadow-[0_4px_0_#93000A] animate-pulse ring-4 ring-[#FFDAD6]'
                    : 'bg-[#B83B00] text-white shadow-[0_4px_0_#8F2E00] hover:bg-[#9E3200] active:translate-y-[2px] active:shadow-none'
                }`}
              >
                {transcribingVoice ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : listening ? (
                  <MicOff className="h-4 w-4" />
                ) : (
                  <Mic className="h-4 w-4" />
                )}
                <span>{listening ? 'Đang nghe...' : 'Nói tiếng Anh'}</span>
              </button>

              <button
                type="submit"
                disabled={sending || !inputText.trim()}
                aria-label="Gửi tin nhắn"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0F766E] text-white shadow-[0_4px_0_#0A524C] hover:bg-[#0B5650] active:translate-y-[2px] active:shadow-none transition disabled:opacity-50"
              >
                {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              </button>
            </form>
          </div>
        )}
          </div>
        </div>
      </div>
    );
  }

  // ==================== LOBBY VIEW (OPTION 1 WARM GAMIFICATION) ====================
  const filteredScenarios =
    levelFilter === 'all'
      ? scenarios
      : scenarios.filter((s) => s.level.toUpperCase().includes(levelFilter));

  return (
    <div className="mx-auto max-w-6xl px-4 py-7 space-y-6">
      {/* Header + Engine Status */}
      <div className="cosmos-card p-5 sm:p-6 bg-gradient-to-br from-white via-[#FFF8F6] to-[#FFEDE7]/65 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#0F766E]/30 bg-[#CCFBF1] px-3 py-1 text-xs font-extrabold text-[#0F766E] mb-2">
            <Bot className="h-3.5 w-3.5" />
            {geminiEnabled
              ? `Hybrid AI Active · Gemini (${aiStatus.model})`
              : 'Offline Roleplay Coach Ready · Có thể gắn Gemini Key bất cứ lúc nào'}
          </div>
          <h1 className="font-headline text-2xl sm:text-3xl font-extrabold text-[#261813] flex items-center gap-2.5">
            <MessageSquareText className="h-7 w-7 text-[#B83B00] shrink-0" />
            Phòng Luyện Giao Tiếp AI 1–1 theo Chủ Đề
          </h1>
          <p className="mt-1 text-sm font-medium text-[#5A4138]">
            Nhập vai tình huống đời sống &amp; công việc A1 → C1, nói rảnh tay qua micro, phao cứu nguy 3 mức và sửa câu bản xứ kèm trọng âm.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setKeyModalOpen(true)}
            className={`inline-flex items-center gap-1.5 rounded-2xl border-2 px-3.5 py-2.5 text-xs font-extrabold transition ${
              geminiEnabled
                ? 'border-[#0F766E]/35 bg-[#CCFBF1] text-[#0F766E] hover:brightness-95'
                : 'border-[#F0D5CB] bg-white text-[#5A4138] hover:bg-[#FFF1EC]'
            }`}
          >
            <KeyRound className="h-4 w-4" />
            {geminiEnabled ? 'Đã cấu hình Gemini Key' : 'Cài đặt Gemini Key'}
          </button>
          <button
            type="button"
            onClick={() => setShowCustomForm((v) => !v)}
            className="cosmos-btn cosmos-btn-cobalt px-4 py-2.5 text-xs uppercase"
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
          className="rounded-3xl border-2 border-[#FFB599] bg-[#FFEDE7]/55 p-5 sm:p-6 space-y-4 shadow-[0_4px_0_#FFB599]"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-[#8F2E00] flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#B83B00]" />
              Thiết kế Tình huống Nhập vai Tự do
            </h2>
            <button
              type="button"
              onClick={() => setShowCustomForm(false)}
              className="rounded-lg p-1 text-[#8E7166] hover:bg-white hover:text-[#261813]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-[#5A4138] mb-1">
                Chủ đề muốn luyện
              </label>
              <input
                type="text"
                required
                value={customTopic}
                onChange={(e) => setCustomTopic(e.target.value)}
                placeholder="Vd: Báo cáo tiến độ với khách hàng Nhật, Khám bệnh ở phòng khám..."
                className="w-full rounded-xl border-2 border-[#F0D5CB] bg-white px-3 py-2 text-sm text-[#261813] focus:border-[#B83B00] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#5A4138] mb-1">Trình độ mục tiêu</label>
              <select
                value={customLevel}
                onChange={(e) => setCustomLevel(e.target.value)}
                className="w-full rounded-xl border-2 border-[#F0D5CB] bg-white px-3 py-2 text-sm text-[#261813] focus:border-[#B83B00] focus:outline-none"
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
              <label className="block text-xs font-bold text-[#5A4138] mb-1">
                Vai của AI Coach (tùy chọn)
              </label>
              <input
                type="text"
                value={customPersona}
                onChange={(e) => setCustomPersona(e.target.value)}
                placeholder="Vd: Khách hàng kỹ tính, Lễ tân sân bay..."
                className="w-full rounded-xl border-2 border-[#F0D5CB] bg-white px-3 py-2 text-sm text-[#261813] focus:border-[#B83B00] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#5A4138] mb-1">
                Bối cảnh chi tiết (tùy chọn)
              </label>
              <input
                type="text"
                value={customContext}
                onChange={(e) => setCustomContext(e.target.value)}
                placeholder="Vd: Cần xin gia hạn deadline thêm 2 ngày..."
                className="w-full rounded-xl border-2 border-[#F0D5CB] bg-white px-3 py-2 text-sm text-[#261813] focus:border-[#B83B00] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="submit"
              className="cosmos-btn cosmos-btn-cobalt px-5 py-2.5 text-xs uppercase"
            >
              Tạo phòng &amp; Bắt đầu nói ngay →
            </button>
          </div>
        </form>
      )}

      {error && (
        <div className="rounded-xl border-2 border-[#BA1A1A]/35 bg-[#FFDAD6] px-4 py-3 text-sm font-semibold text-[#93000A]">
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
            className={`rounded-xl px-3.5 py-1.5 text-xs font-extrabold transition ${
              levelFilter === lv
                ? 'bg-[#B83B00] text-white shadow-[0_2px_0_#8F2E00]'
                : 'border-2 border-[#F0D5CB] bg-white text-[#5A4138] hover:bg-[#FFF1EC]'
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
            <div key={n} className="h-64 rounded-3xl bg-[#FFE9E2] animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredScenarios.map((sc) => (
            <div
              key={sc.slug}
              className="cosmos-card cosmos-card-hover flex flex-col justify-between p-5"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-[#CCFBF1] border border-[#0F766E]/25 px-2.5 py-0.5 text-[11px] font-extrabold text-[#0F766E]">
                    {sc.level} · {sc.topic}
                  </span>
                </div>
                <div>
                  <h3 className="font-headline text-base font-extrabold text-[#261813]">{sc.titleVi}</h3>
                  <div className="text-xs font-semibold text-[#8E7166]">{sc.titleEn}</div>
                </div>
                <p className="text-xs font-medium text-[#5A4138] leading-relaxed">{sc.descriptionVi}</p>

                <div className="rounded-2xl bg-[#FFF8F6] border border-[#F0D5CB] p-3 space-y-1 text-[11px] text-[#5A4138]">
                  <div className="font-extrabold text-[#261813]">3 Nhiệm vụ trong buổi nói:</div>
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
                className="mt-4 w-full cosmos-btn cosmos-btn-nebula py-2.5 text-xs"
              >
                Bắt đầu nhập vai ({sc.persona.split('—')[0].trim()}) →
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Recent Conversation History */}
      {sessions.length > 0 && (
        <section className="cosmos-card p-5 space-y-3">
          <h2 className="font-headline text-base font-extrabold text-[#261813]">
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
                className="flex items-center justify-between gap-3 rounded-2xl border-2 border-[#F0D5CB] bg-[#FFF8F6]/60 p-3.5 cursor-pointer hover:border-[#FFB599] hover:bg-[#FFEDE7]/45 transition"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-extrabold mb-1">
                    <span className="rounded-full bg-[#FFF1EC] border border-[#F0D5CB] px-2 py-0.5 text-[#5A4138]">
                      {s.level}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 ${
                        s.status === 'completed'
                          ? 'bg-[#CCFBF1] text-[#0F766E]'
                          : 'bg-[#FEF3C7] text-[#92400E]'
                      }`}
                    >
                      {s.status === 'completed'
                        ? `Hoàn thành · ${s.summary?.overallScore ?? 0}/100`
                        : 'Đang trò chuyện'}
                    </span>
                    <span className="text-[#8E7166]">{s.turnCount} lượt</span>
                  </div>
                  <div className="truncate text-sm font-extrabold text-[#261813]">{s.titleVi}</div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="text-xs font-extrabold text-[#B83B00]">
                    {s.status === 'completed' ? 'Xem lại' : 'Tiếp tục'}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => handleDeleteSession(e, s.id)}
                    className="rounded-lg p-1.5 text-[#8E7166] hover:bg-[#FFDAD6] hover:text-[#BA1A1A]"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#261813]/45 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl border-2 border-[#F0D5CB] bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#261813] flex items-center gap-2">
                <KeyRound className="h-5 w-5 text-[#B83B00]" />
                Cấu hình Gemini API Key
              </h3>
              <button
                type="button"
                onClick={() => setKeyModalOpen(false)}
                className="rounded-lg p-1 text-[#8E7166] hover:bg-[#FFF1EC]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="text-xs text-[#5A4138] leading-relaxed">
              Nhập Gemini API Key (tạo miễn phí tại Google AI Studio) để Giáo viên AI trò chuyện tự do thông minh hơn bằng model <code className="font-mono font-bold text-[#0F766E]">{aiStatus.model}</code>. Nếu bỏ trống, app vẫn chạy mượt bằng Offline Coach.
            </p>
            <form onSubmit={handleSaveGeminiKey} className="space-y-3">
              <input
                type="password"
                value={geminiKeyDraft}
                onChange={(e) => setGeminiKeyDraft(e.target.value)}
                placeholder="AIzaSy..."
                className="w-full rounded-xl border-2 border-[#F0D5CB] px-3 py-2 text-sm font-mono text-[#261813] focus:border-[#B83B00] focus:outline-none"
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
                  className="cosmos-btn cosmos-btn-outline px-3.5 py-2 text-xs"
                >
                  Xóa key
                </button>
                <button
                  type="submit"
                  className="cosmos-btn cosmos-btn-cobalt px-4 py-2 text-xs"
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
