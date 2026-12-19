import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Award,
  BookOpen,
  Bot,
  CheckCircle2,
  Clock,
  Code2,
  Database,
  Flame,
  GraduationCap,
  History,
  KeyRound,
  Layers,
  Loader2,
  MessageSquareText,
  Mic,
  MicOff,
  PlayCircle,
  Send,
  Settings2,
  ShieldCheck,
  Sparkles,
  Trash2,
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

const FOCUS_OPTIONS = [
  { id: 'auto', label: 'Tự động theo điểm yếu', desc: 'Quét SQL Server & chọn bài tối ưu' },
  { id: 'daily_life', label: 'Giao tiếp đời sống', desc: 'Tình huống thực tế A1→C1' },
  { id: 'workplace', label: 'Công việc & Họp hành', desc: 'Email, thuyết trình, teamwork' },
  { id: 'it_english', label: 'Tiếng Anh IT', desc: 'Doc kỹ thuật, False Friends, Standup' },
  { id: 'speaking_fix', label: 'Sửa phát âm & Nói', desc: 'Âm cuối, trọng âm & phản xạ' },
  { id: 'weak_review', label: 'Ôn từ hay quên', desc: 'Củng cố từ lapse & lỗi hay sai' }
];

const LEVEL_OPTIONS = ['auto', 'A1', 'A2', 'B1', 'B2', 'C1'];
const DURATION_OPTIONS = [15, 25, 45];

export default function SessionStudioPage() {
  const [sessions, setSessions] = useState([]);
  const [activeSession, setActiveSession] = useState(null);
  const [skills, setSkills] = useState([]);
  const [memoryLedger, setMemoryLedger] = useState(null);
  const [aiStatus, setAiStatus] = useState({
    serverGeminiConfigured: false,
    model: 'gemini-4-hydrogen'
  });

  // Generator controls
  const [focusMode, setFocusMode] = useState('auto');
  const [level, setLevel] = useState('auto');
  const [durationMinutes, setDurationMinutes] = useState(25);
  const [skillSlug, setSkillSlug] = useState('');
  const [topicHint, setTopicHint] = useState('');
  const [generating, setGenerating] = useState(false);
  const [fallbackNotice, setFallbackNotice] = useState('');

  // Active workspace interaction state
  const [warmupAnswers, setWarmupAnswers] = useState({});
  const [outputDraft, setOutputDraft] = useState('');
  const [evaluating, setEvaluating] = useState(false);
  const [listening, setListening] = useState(false);
  const [transcribingVoice, setTranscribingVoice] = useState(false);
  const [voiceNotice, setVoiceNotice] = useState('');
  const recognitionRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const audioChunksRef = useRef([]);
  const autoStopRef = useRef(null);
  const discardVoiceRef = useRef(false);

  // Modals: Skill Inspector (Production DB) + Gemini Key
  const [skillModalOpen, setSkillModalOpen] = useState(false);
  const [editingSkillSlug, setEditingSkillSlug] = useState('daily-start-coach');
  const [skillDraftPrompt, setSkillDraftPrompt] = useState('');
  const [savingSkill, setSavingSkill] = useState(false);

  const [keyModalOpen, setKeyModalOpen] = useState(false);
  const [geminiKeyDraft, setGeminiKeyDraft] = useState(() => getStoredGeminiKey());
  const [hasStoredKey, setHasStoredKey] = useState(() => Boolean(getStoredGeminiKey()));

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const SpeechRecognitionCtor =
    typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : null;

  async function loadStudio() {
    setLoading(true);
    setError('');
    try {
      const [sessRes, skillRes] = await Promise.all([
        api.listTeachingSessions(15),
        api.listTeacherSkills()
      ]);
      const list = sessRes.sessions || [];
      setSessions(list);
      setActiveSession(list[0] || null);
      const allSkills = skillRes.skills || sessRes.skills || [];
      setSkills(allSkills);
      if (allSkills[0]) {
        setEditingSkillSlug(allSkills[0].slug);
        setSkillDraftPrompt(allSkills[0].promptMarkdown || '');
      }
      setMemoryLedger(sessRes.memoryLedger || null);
      setAiStatus(sessRes.aiStatus || { serverGeminiConfigured: false, model: 'gemini-4-hydrogen' });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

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
    loadStudio();
    return () => {
      cleanupVoiceCapture({ discard: true });
    };
  }, []);

  useEffect(() => {
    if (!activeSession) return;
    setWarmupAnswers({});
    setOutputDraft(activeSession.outputTask?.userResponse || '');
  }, [activeSession?.id]);

  function openSkillEditor(targetSlug) {
    const slug = targetSlug || editingSkillSlug || skills[0]?.slug || 'daily-start-coach';
    const found = skills.find((s) => s.slug === slug) || skills[0];
    if (found) {
      setEditingSkillSlug(found.slug);
      setSkillDraftPrompt(found.promptMarkdown || '');
    }
    setSkillModalOpen(true);
  }

  async function handleSaveSkill(e) {
    e.preventDefault();
    const target = skills.find((s) => s.slug === editingSkillSlug);
    if (!target) return;
    setSavingSkill(true);
    setError('');
    try {
      const res = await api.updateTeacherSkill(target.slug, {
        name: target.name,
        category: target.category,
        description: target.description,
        promptMarkdown: skillDraftPrompt,
        isActive: target.isActive
      });
      setSkills((prev) => prev.map((s) => (s.slug === res.skill.slug ? res.skill : s)));
      setSkillModalOpen(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingSkill(false);
    }
  }

  async function handleGenerateSession(e) {
    e.preventDefault();
    setGenerating(true);
    setError('');
    setFallbackNotice('');
    try {
      const res = await api.generateTeachingSession({
        focusMode,
        level,
        topicHint: topicHint.trim(),
        durationMinutes,
        skillSlug
      });
      const created = res.session;
      setSessions((prev) => [created, ...prev.filter((s) => s.id !== created.id)]);
      setActiveSession(created);
      if (res.memoryLedger) {
        setMemoryLedger(res.memoryLedger);
      } else {
        api
          .listTeachingSessions(15)
          .then((fresh) => {
            if (fresh?.memoryLedger) setMemoryLedger(fresh.memoryLedger);
          })
          .catch(() => {});
      }
      setFallbackNotice(res.fallbackNotice || '');
    } catch (err) {
      setError(err.message);
    } finally {
      setGenerating(false);
    }
  }

  async function handleSelectWarmup(qIdx, option) {
    if (!activeSession || warmupAnswers[qIdx] !== undefined) return;
    const nextAnswers = { ...warmupAnswers, [qIdx]: option };
    setWarmupAnswers(nextAnswers);

    const questions = activeSession.warmupQuestions || [];
    if (Object.keys(nextAnswers).length === questions.length && questions.length > 0) {
      const correct = questions.reduce(
        (acc, q, i) => acc + (nextAnswers[i] === q.correctAnswer ? 1 : 0),
        0
      );
      const warmupScore = Math.round((correct / questions.length) * 100);
      const nextSteps = (activeSession.planSteps || []).map((s) =>
        s.id === 'step-warmup' ? { ...s, completed: true } : s
      );
      try {
        const res = await api.updateTeachingSessionProgress(activeSession.id, {
          warmupScore,
          planSteps: nextSteps
        });
        setActiveSession(res.session);
        setSessions((prev) => prev.map((s) => (s.id === res.session.id ? res.session : s)));
      } catch {
        // Non-fatal UI sync
      }
    }
  }

  async function handleToggleStep(stepId) {
    if (!activeSession) return;
    const nextSteps = (activeSession.planSteps || []).map((s) =>
      s.id === stepId ? { ...s, completed: !s.completed } : s
    );
    const completedCount = nextSteps.filter((s) => s.completed).length;
    const nextStatus = completedCount === nextSteps.length ? 'completed' : 'active';
    try {
      const res = await api.updateTeachingSessionProgress(activeSession.id, {
        planSteps: nextSteps,
        completedStepsCount: completedCount,
        status: nextStatus
      });
      setActiveSession(res.session);
      setSessions((prev) => prev.map((s) => (s.id === res.session.id ? res.session : s)));
    } catch (err) {
      setError(err.message);
    }
  }

  async function toggleVoiceOutput() {
    if (listening) {
      cleanupVoiceCapture({ discard: false });
      return;
    }

    stopSpeaking();
    setVoiceNotice('');
    discardVoiceRef.current = false;

    if (!isSecureOriginForMic()) {
      setVoiceNotice(getFriendlyMicErrorVi('insecure-context'));
      return;
    }

    const useNativeSpeech =
      Boolean(SpeechRecognitionCtor) && !(isIOSDevice() && isIOSThirdPartyBrowser());

    if (useNativeSpeech) {
      const rec = new SpeechRecognitionCtor();
      rec.lang = 'en-US';
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      rec.onstart = () => setListening(true);
      rec.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript || '';
        if (transcript) {
          setOutputDraft((prev) => (prev.trim() ? `${prev.trim()} ${transcript}` : transcript));
        }
      };
      rec.onerror = (event) => {
        setListening(false);
        setIOSAudioSession('playback');
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setVoiceNotice(getFriendlyMicErrorVi(event.error));
        } else if (event.error === 'no-speech') {
          setVoiceNotice(getFriendlyMicErrorVi('no-speech'));
        } else if (event.error !== 'aborted') {
          setVoiceNotice(getFriendlyMicErrorVi('default'));
        }
      };
      rec.onend = () => {
        setListening(false);
        setIOSAudioSession('playback');
      };
      recognitionRef.current = rec;
      try {
        setIOSAudioSession('play-and-record');
        rec.start();
        setListening(true);
      } catch {
        setIOSAudioSession('playback');
        setListening(false);
        setVoiceNotice(getFriendlyMicErrorVi('default'));
      }
      return;
    }

    if (!navigator?.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setVoiceNotice(getFriendlyMicErrorVi('default'));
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
            setOutputDraft((prev) => (prev.trim() ? `${prev.trim()} ${res.transcript}` : res.transcript));
          } else {
            setVoiceNotice(getFriendlyMicErrorVi('no-speech'));
          }
        } catch (err) {
          setVoiceNotice(err?.message || getFriendlyMicErrorVi('default'));
        } finally {
          setTranscribingVoice(false);
        }
      };

      recorder.start();
      setListening(true);
      autoStopRef.current = setTimeout(() => {
        cleanupVoiceCapture({ discard: false });
      }, 20000);
    } catch {
      stopVoiceTracks();
      setIOSAudioSession('playback');
      setVoiceNotice(getFriendlyMicErrorVi('not-allowed'));
    }
  }

  async function handleSubmitOutput(e) {
    e.preventDefault();
    if (!activeSession || !outputDraft.trim()) return;
    setEvaluating(true);
    setError('');
    try {
      const res = await api.evaluateTeachingSessionOutput(activeSession.id, {
        userResponse: outputDraft.trim()
      });
      setActiveSession(res.session);
      setSessions((prev) => prev.map((s) => (s.id === res.session.id ? res.session : s)));
    } catch (err) {
      setError(err.message);
    } finally {
      setEvaluating(false);
    }
  }

  async function handleDeleteSession(id) {
    try {
      await api.deleteTeachingSession(id);
      const next = sessions.filter((s) => s.id !== id);
      setSessions(next);
      if (activeSession?.id === id) {
        setActiveSession(next[0] || null);
      }
    } catch (err) {
      setError(err.message);
    }
  }

  function handleSaveGeminiKey(e) {
    e.preventDefault();
    setStoredGeminiKey(geminiKeyDraft);
    setHasStoredKey(Boolean(geminiKeyDraft.trim()));
    setKeyModalOpen(false);
  }

  const hasGeminiAccess = hasStoredKey || aiStatus.serverGeminiConfigured;

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8 space-y-5 animate-pulse">
        <div className="h-52 rounded-3xl bg-slate-200" />
        <div className="h-96 rounded-2xl bg-slate-200" />
      </div>
    );
  }

  const preset = activeSession?.outputTask?.roleplayPreset;
  const chatParams = new URLSearchParams();
  if (preset?.topic) chatParams.set('customTopic', preset.topic);
  if (preset?.level) chatParams.set('customLevel', preset.level);
  if (preset?.persona) chatParams.set('customPersona', preset.persona);
  if (preset?.context) chatParams.set('customContext', preset.context);

  const activeSkillMeta = skills.find((s) => s.slug === activeSession?.skillSlug);

  return (
    <div className="mx-auto max-w-6xl px-4 py-7 space-y-6">
      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {/* Generator Hero */}
      <section className="rounded-3xl bg-gradient-to-br from-indigo-950 via-indigo-900 to-violet-900 p-6 sm:p-7 text-white shadow-lg space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-indigo-100">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              Giảng viên AI Production · Đọc Skill từ SQL Server · Đồng bộ [Today]
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Tự Tạo Buổi Học Mới Cá Nhân Hóa
            </h1>
            <p className="text-xs sm:text-sm text-indigo-100/90 max-w-2xl">
              Không cần gõ <code className="rounded bg-white/15 px-1.5 py-0.5">/start</code> thủ công: bấm 1 chạm để hệ thống khám dữ liệu yếu trên SQL Server, dùng Skill sư phạm tạo giáo án, làm mới bộ thẻ <code className="rounded bg-white/15 px-1.5 py-0.5">[Today]</code> và lưu trí nhớ học tập riêng của bạn.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => openSkillEditor(skillSlug || skills[0]?.slug)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/20"
            >
              <Database className="h-3.5 w-3.5 text-cyan-300" />
              Skill Giảng viên ({skills.length} trong DB)
            </button>

            <button
              type="button"
              onClick={() => setKeyModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/20"
            >
              <KeyRound className="h-3.5 w-3.5 text-amber-300" />
              {hasGeminiAccess ? `Gemini AI (${aiStatus.model})` : 'Gắn Gemini Key'}
            </button>
          </div>
        </div>

        {/* Configuration Form */}
        <form
          onSubmit={handleGenerateSession}
          className="rounded-2xl border border-white/15 bg-white/10 p-4 sm:p-5 backdrop-blur-xs space-y-4"
        >
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            {FOCUS_OPTIONS.map((opt) => {
              const selected = focusMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setFocusMode(opt.id)}
                  className={`rounded-xl border p-2.5 text-left transition ${
                    selected
                      ? 'border-white bg-white text-indigo-950 shadow-sm'
                      : 'border-white/15 bg-white/5 text-white hover:bg-white/15'
                  }`}
                >
                  <div className="text-xs font-bold leading-snug">{opt.label}</div>
                  <div
                    className={`mt-0.5 text-[10px] leading-tight ${
                      selected ? 'text-indigo-700' : 'text-indigo-200/80'
                    }`}
                  >
                    {opt.desc}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col lg:flex-row lg:items-center gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-indigo-100">Trình độ:</span>
              {LEVEL_OPTIONS.map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setLevel(lvl)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                    level === lvl ? 'bg-amber-400 text-slate-950' : 'bg-white/10 text-white hover:bg-white/20'
                  }`}
                >
                  {lvl === 'auto' ? 'Tự động' : lvl}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-indigo-100">Thời lượng:</span>
              {DURATION_OPTIONS.map((mins) => (
                <button
                  key={mins}
                  type="button"
                  onClick={() => setDurationMinutes(mins)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                    durationMinutes === mins
                      ? 'bg-emerald-400 text-slate-950'
                      : 'bg-white/10 text-white hover:bg-white/20'
                  }`}
                >
                  {mins}p
                </button>
              ))}
            </div>

            <select
              value={skillSlug}
              onChange={(e) => setSkillSlug(e.target.value)}
              className="rounded-xl border border-white/20 bg-indigo-950/70 px-3 py-2 text-xs font-semibold text-white focus:outline-none"
            >
              <option value="">Skill tự chọn theo chế độ học</option>
              {skills.map((sk) => (
                <option key={sk.slug} value={sk.slug}>
                  {sk.name} (v{sk.version})
                </option>
              ))}
            </select>
          </div>

          {memoryLedger?.nextSuggestedTopic && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-300/30 bg-emerald-500/15 px-3 py-2 text-xs text-emerald-100">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-300" />
                <span>
                  Chống trùng lặp đã bật (đã khóa <strong>{memoryLedger.knownTermsCount}</strong> cụm từ đã học)
                </span>
              </div>
              <button
                type="button"
                onClick={() => setTopicHint(memoryLedger.nextSuggestedTopic)}
                className="rounded-lg border border-emerald-300/40 bg-emerald-400/20 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-emerald-400/30 transition"
              >
                Gợi ý chủ đề mới kế tiếp: {memoryLedger.nextSuggestedTopic}
              </button>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={topicHint}
              onChange={(e) => setTopicHint(e.target.value)}
              placeholder="Gợi ý chủ đề riêng (tùy chọn, vd: Phỏng vấn Backend API, Đặt đồ ăn, Giải thích lỗi 502...)"
              className="flex-1 rounded-xl border border-white/20 bg-white/95 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
            />
            <button
              type="submit"
              disabled={generating}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-extrabold text-slate-950 shadow-sm hover:bg-amber-300 disabled:opacity-60 shrink-0"
            >
              {generating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Giảng viên đang soạn bài...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Tạo buổi học hôm nay
                </>
              )}
            </button>
          </div>
        </form>
      </section>

      {fallbackNotice && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-900 flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0 text-amber-600" />
          <span>{fallbackNotice}</span>
        </div>
      )}

      {/* Workspace + History Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Active Session */}
        <div className="lg:col-span-8 space-y-5">
          {!activeSession ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center space-y-3">
              <Sparkles className="mx-auto h-10 w-10 text-indigo-500" />
              <h2 className="text-lg font-bold text-slate-900">Chưa có buổi học tự tạo nào</h2>
              <p className="text-sm text-slate-500 max-w-md mx-auto">
                Hãy bấm nút <strong>Tạo buổi học hôm nay</strong> phía trên để Giảng viên AI đọc điểm yếu của bạn và soạn giáo án cá nhân hóa đầu tiên!
              </p>
            </div>
          ) : (
            <>
              {/* Diagnosis & Today Deck Link */}
              <div className="rounded-2xl border border-indigo-200 bg-white p-5 sm:p-6 shadow-xs space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 ${
                          activeSession.engineUsed === 'gemini'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        <Bot className="h-3.5 w-3.5" />
                        {activeSession.engineUsed === 'gemini' ? 'Gemini AI Teacher' : 'Offline Coach Engine'}
                      </span>
                      <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-indigo-800">
                        Skill: {activeSession.skillSlug} {activeSkillMeta ? `v${activeSkillMeta.version}` : ''}
                      </span>
                      <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-amber-800">
                        CEFR {activeSession.level} · {activeSession.durationMinutes} phút
                      </span>
                      {memoryLedger && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 border border-teal-200 px-2.5 py-0.5 text-teal-800">
                          <ShieldCheck className="h-3 w-3 text-teal-600" />
                          Đã lọc trùng {memoryLedger.knownTermsCount} cụm từ trong DB
                        </span>
                      )}
                    </div>
                    <h2 className="mt-2 text-xl font-extrabold text-slate-900">{activeSession.titleVi}</h2>
                    <p className="mt-0.5 text-xs text-slate-500">{activeSession.summaryVi}</p>
                  </div>

                  {activeSession.todayDeckId && (
                    <Link
                      to={`/decks/${activeSession.todayDeckId}/flashcards`}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-indigo-700 shrink-0"
                    >
                      <PlayCircle className="h-4 w-4" />
                      Học bộ thẻ [Today]
                    </Link>
                  )}
                </div>

                {activeSession.diagnosisVi && (
                  <div className="rounded-xl border border-indigo-100 bg-indigo-50/70 p-3.5 text-xs leading-relaxed text-indigo-950">
                    <strong>🩺 Chẩn đoán đầu buổi:</strong> {activeSession.diagnosisVi}
                  </div>
                )}
              </div>

              {/* Step 1: Interactive 3-Question Warmup */}
              {activeSession.warmupQuestions?.length > 0 && (
                <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                      <Flame className="h-5 w-5 text-orange-500" />
                      Bước 1: Khởi động Retrieval ({Object.keys(warmupAnswers).length}/{activeSession.warmupQuestions.length})
                    </h3>
                    {activeSession.warmupScore > 0 && (
                      <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                        Điểm Warmup đã lưu: {activeSession.warmupScore}%
                      </span>
                    )}
                  </div>

                  <div className="space-y-3">
                    {activeSession.warmupQuestions.map((q, qIdx) => {
                      const chosen = warmupAnswers[qIdx];
                      const answered = chosen !== undefined;
                      const isRight = chosen === q.correctAnswer;
                      return (
                        <div key={q.id || qIdx} className="rounded-xl border border-slate-200 p-4 space-y-2.5">
                          <p className="text-sm font-bold text-slate-900">
                            Câu {qIdx + 1}. {q.prompt}
                          </p>
                          <div className="grid grid-cols-1 gap-1.5">
                            {(q.options || []).map((opt) => {
                              const cls = !answered
                                ? 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300'
                                : opt === q.correctAnswer
                                ? 'border-emerald-400 bg-emerald-50 font-semibold text-emerald-900'
                                : chosen === opt
                                ? 'border-rose-400 bg-rose-50 text-rose-900'
                                : 'border-slate-100 bg-slate-50 text-slate-400';
                              return (
                                <button
                                  key={opt}
                                  type="button"
                                  disabled={answered}
                                  onClick={() => handleSelectWarmup(qIdx, opt)}
                                  className={`w-full text-left rounded-xl border px-3.5 py-2 text-xs transition ${cls}`}
                                >
                                  {opt}
                                </button>
                              );
                            })}
                          </div>
                          {answered && (
                            <div
                              className={`rounded-lg px-3 py-2 text-xs ${
                                isRight
                                  ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
                                  : 'bg-amber-50 text-amber-950 border border-amber-200'
                              }`}
                            >
                              <strong>{isRight ? 'Chính xác! ' : 'Giải thích: '}</strong>
                              {q.explanationVi}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Step 2: Timed 4-Step Checklist */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <Clock className="h-5 w-5 text-indigo-600" />
                    Bước 2: Lộ trình {activeSession.durationMinutes} phút ({activeSession.completedStepsCount}/
                    {activeSession.planSteps?.length || 0} xong)
                  </h3>
                </div>

                <div className="space-y-2.5">
                  {(activeSession.planSteps || []).map((step) => (
                    <div
                      key={step.id}
                      className={`rounded-xl border p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition ${
                        step.completed
                          ? 'border-emerald-200 bg-emerald-50/50'
                          : 'border-slate-200 bg-white'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => handleToggleStep(step.id)}
                        className="flex items-start gap-3 text-left flex-1"
                      >
                        <CheckCircle2
                          className={`h-5 w-5 shrink-0 mt-0.5 ${
                            step.completed ? 'text-emerald-600' : 'text-slate-300'
                          }`}
                        />
                        <div>
                          <div className="text-xs font-bold text-indigo-700">{step.timeRange}</div>
                          <div
                            className={`text-sm font-bold ${
                              step.completed ? 'line-through text-slate-500' : 'text-slate-900'
                            }`}
                          >
                            {step.titleVi}
                          </div>
                          <p className="mt-0.5 text-xs text-slate-600">{step.descriptionVi}</p>
                        </div>
                      </button>

                      {step.routePath && (
                        <Link
                          to={step.routePath}
                          className="inline-flex items-center gap-1 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 shrink-0"
                        >
                          {step.actionLabel || 'Mở ngay'}
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Step 3: Vocabulary Chunks Taught Today */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <BookOpen className="h-5 w-5 text-indigo-600" />
                    Bước 3: Cụm từ trọng tâm buổi học ({activeSession.taughtChunks?.length || 0} cụm)
                  </h3>
                  {activeSession.grammarTopicSlug && (
                    <Link
                      to={`/grammar/${activeSession.grammarTopicSlug}`}
                      className="inline-flex items-center gap-1 rounded-xl bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-700 hover:bg-violet-100"
                    >
                      <GraduationCap className="h-3.5 w-3.5" />
                      Ngữ pháp: {activeSession.grammarTopicTitle || activeSession.grammarTopicSlug}
                    </Link>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {(activeSession.taughtChunks || []).map((chunk, i) => (
                    <div
                      key={`${chunk.term}-${i}`}
                      className="rounded-xl border border-slate-200 p-4 space-y-2 text-xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                                chunk.isReview
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-emerald-100 text-emerald-800'
                              }`}
                            >
                              {chunk.isReview ? 'Ôn từ yếu' : 'Từ mới'}
                            </span>
                            {chunk.partOfSpeech && (
                              <span className="text-[11px] text-slate-400">{chunk.partOfSpeech}</span>
                            )}
                          </div>
                          <div className="mt-1 text-base font-extrabold text-slate-900">{chunk.term}</div>
                          {chunk.phonetic && (
                            <div className="font-mono text-[11px] text-slate-500">{chunk.phonetic}</div>
                          )}
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => speakEnglish(chunk.term)}
                            className="rounded-lg border border-slate-200 p-1.5 text-indigo-600 hover:bg-indigo-50"
                          >
                            <Volume2 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => speakSlow(chunk.term)}
                            className="rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-bold text-slate-600 hover:bg-slate-50"
                          >
                            0.65x
                          </button>
                        </div>
                      </div>

                      <p className="font-semibold text-slate-800 text-sm">{chunk.meaningVi}</p>

                      <StressGuidePanel text={chunk.term} phonetic={chunk.phonetic} mode="term" compact />

                      {chunk.exampleEn && (
                        <div className="rounded-lg bg-slate-50 p-2.5 space-y-0.5">
                          <p className="font-medium text-slate-800">{chunk.exampleEn}</p>
                          {chunk.exampleVi && <p className="text-slate-500">{chunk.exampleVi}</p>}
                        </div>
                      )}
                      {chunk.memoryTip && <p className="text-[11px] text-indigo-700">💡 {chunk.memoryTip}</p>}
                    </div>
                  ))}
                </div>
              </div>

              {/* Step 4: Output Task & AI Teacher Grading */}
              {activeSession.outputTask && (
                <div className="rounded-2xl border border-emerald-200 bg-white p-5 sm:p-6 shadow-xs space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                      <Award className="h-5 w-5 text-emerald-600" />
                      Bước 4: Bài tập Output thực chiến &amp; Chấm điểm
                    </h3>
                    {preset && (
                      <Link
                        to={`/chat?${chatParams.toString()}`}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                      >
                        <MessageSquareText className="h-3.5 w-3.5" />
                        Nhập vai chủ đề này trong Chat AI →
                      </Link>
                    )}
                  </div>

                  <p className="text-sm text-slate-700 leading-relaxed">{activeSession.outputTask.promptVi}</p>

                  <form onSubmit={handleSubmitOutput} className="space-y-3">
                    <textarea
                      rows={3}
                      value={outputDraft}
                      onChange={(e) => setOutputDraft(e.target.value)}
                      placeholder="Gõ hoặc bấm micro nói 3–4 câu tiếng Anh của bạn tại đây..."
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        disabled={transcribingVoice}
                        onClick={toggleVoiceOutput}
                        className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold disabled:opacity-60 ${
                          listening
                            ? 'border-rose-300 bg-rose-600 text-white'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {transcribingVoice ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : listening ? (
                          <MicOff className="h-3.5 w-3.5" />
                        ) : (
                          <Mic className="h-3.5 w-3.5" />
                        )}
                        {transcribingVoice
                          ? 'Đang chuyển giọng nói...'
                          : listening
                          ? 'Đang nghe giọng nói...'
                          : 'Nói bằng Micro (en-US)'}
                      </button>

                      <button
                        type="submit"
                        disabled={evaluating || !outputDraft.trim()}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
                      >
                        {evaluating ? (
                          <>
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            Đang chấm bài...
                          </>
                        ) : (
                          <>
                            <Send className="h-3.5 w-3.5" />
                            Nộp bài cho Giảng viên chấm
                          </>
                        )}
                      </button>
                    </div>
                    {voiceNotice && (
                      <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                        <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                        <span>{voiceNotice}</span>
                      </div>
                    )}
                  </form>

                  {activeSession.outputTask.evaluation && (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 space-y-2 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-extrabold text-emerald-900 text-sm">
                          Điểm Output: {activeSession.outputTask.evaluation.score}/100
                        </span>
                        <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                          {activeSession.outputTask.evaluation.engine === 'gemini' ? 'Gemini AI' : 'Offline Grader'}
                        </span>
                      </div>
                      <p className="text-emerald-950 font-semibold">
                        {activeSession.outputTask.evaluation.praiseVi}
                      </p>
                      <div className="rounded-lg bg-white p-3 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-slate-900">Bản tự nhiên hơn:</span>
                          <button
                            type="button"
                            onClick={() => speakEnglish(activeSession.outputTask.evaluation.nativeUpgrade)}
                            className="text-indigo-600 font-semibold hover:underline"
                          >
                            Nghe mẫu
                          </button>
                        </div>
                        <p className="text-slate-800">{activeSession.outputTask.evaluation.nativeUpgrade}</p>
                      </div>
                      <p className="text-slate-700">{activeSession.outputTask.evaluation.correctionsVi}</p>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        {/* Right Sidebar: Anti-Duplication Ledger, Session History & Production Architecture */}
        <aside className="lg:col-span-4 space-y-4">
          {memoryLedger && (
            <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50/80 via-white to-teal-50/70 p-4 shadow-xs space-y-3 text-xs">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
                  Sổ Trí Nhớ &amp; Skill Chống Trùng Lặp
                </h3>
                <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800 shrink-0">
                  {memoryLedger.knownTermsCount} cụm đã khóa
                </span>
              </div>

              <p className="text-[11px] text-slate-600 leading-relaxed">
                Hệ thống quét toàn bộ thẻ trong SQL Server và lịch sử buổi dạy để đảm bảo <strong>từ mới</strong> không lặp lại từ đã học, tự xoay vòng chủ đề và 8 trụ cột ngữ pháp.
              </p>

              {memoryLedger.recentTopics?.length > 0 && (
                <div className="space-y-1">
                  <div className="text-[11px] font-bold text-slate-700">Chủ đề đã qua (tránh lặp lại):</div>
                  <div className="flex flex-wrap gap-1">
                    {memoryLedger.recentTopics.slice(0, 4).map((t) => (
                      <span
                        key={t}
                        className="rounded-lg border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-medium text-slate-600"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {memoryLedger.recentGrammarSlugs?.length > 0 && (
                <div className="space-y-1">
                  <div className="text-[11px] font-bold text-slate-700">Ngữ pháp vừa học (đang xoay vòng):</div>
                  <div className="flex flex-wrap gap-1">
                    {memoryLedger.recentGrammarSlugs.map((g) => (
                      <span
                        key={g}
                        className="rounded-lg border border-indigo-100 bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-700"
                      >
                        {g}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {memoryLedger.nextSuggestedGrammar && (
                <div className="rounded-xl bg-white/90 border border-emerald-200/80 px-2.5 py-2 text-[11px] text-slate-700">
                  <span className="font-bold text-emerald-800">Kế tiếp tự động: </span>
                  {memoryLedger.nextSuggestedTopic} ({memoryLedger.nextSuggestedLevel}) ·{' '}
                  <span className="font-semibold text-indigo-700">
                    {memoryLedger.nextSuggestedGrammar.titleEn}
                  </span>
                </div>
              )}

              <button
                type="button"
                onClick={() => openSkillEditor('curriculum-memory-guard')}
                className="w-full rounded-xl border border-emerald-300 bg-white py-2 font-bold text-emerald-800 hover:bg-emerald-50 transition"
              >
                Xem / Sửa Skill curriculum-memory-guard
              </button>
            </div>
          )}

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <History className="h-4 w-4 text-indigo-600" />
              Lịch sử buổi học của bạn ({sessions.length})
            </h3>
            {sessions.length === 0 ? (
              <p className="text-xs text-slate-500">Chưa có lịch sử buổi học nào.</p>
            ) : (
              <div className="space-y-2">
                {sessions.map((sess) => {
                  const isSelected = activeSession?.id === sess.id;
                  return (
                    <div
                      key={sess.id}
                      className={`rounded-xl border p-3 transition ${
                        isSelected ? 'border-indigo-500 bg-indigo-50/70' : 'border-slate-200 bg-white'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => setActiveSession(sess)}
                          className="text-left flex-1 min-w-0"
                        >
                          <div className="flex items-center gap-1.5 text-[10px] font-bold">
                            <span className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-700">
                              {sess.level}
                            </span>
                            <span className="text-indigo-700">{sess.durationMinutes}p</span>
                            {sess.status === 'completed' && (
                              <span className="text-emerald-700">✓ Hoàn thành</span>
                            )}
                          </div>
                          <div className="mt-1 text-xs font-bold text-slate-900 line-clamp-2">
                            {sess.titleVi}
                          </div>
                          <div className="mt-0.5 text-[11px] text-slate-500">
                            {new Date(sess.createdAt).toLocaleDateString('vi-VN')} · Skill {sess.skillSlug}
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteSession(sess.id)}
                          title="Xóa buổi học"
                          className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-900 p-4 text-slate-100 space-y-2.5 text-xs">
            <div className="font-bold text-cyan-300 flex items-center gap-1.5">
              <Code2 className="h-4 w-4" />
              Kiến trúc Skill khi lên Production
            </div>
            <p className="text-slate-300 leading-relaxed">
              Trên Production không đọc <code className="text-cyan-200">SKILL.md</code> trong thư mục cá nhân. Thay vào đó, Backend đọc Skill từ bảng SQL Server{' '}
              <code className="text-cyan-200">dbo.TeacherSkills</code> (tự nạp từ{' '}
              <code className="text-cyan-200">server/src/prompts/</code>) và ghi trí nhớ từng học viên vào{' '}
              <code className="text-cyan-200">dbo.TeachingSessions</code> — Antigravity qua MCP vẫn xem và nâng cấp cùng bộ não này!
            </p>
            <button
              type="button"
              onClick={() => openSkillEditor(activeSession?.skillSlug || skills[0]?.slug)}
              className="w-full rounded-xl border border-white/15 bg-white/10 py-2 font-semibold text-white hover:bg-white/20"
            >
              Xem / Chỉnh sửa Skill đang dùng
            </button>
          </div>
        </aside>
      </div>

      {/* Production Skill Inspector / Hot Editor Modal */}
      {skillModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Settings2 className="h-4 w-4 text-indigo-600" />
                Production Teacher Skills (Lưu trong dbo.TeacherSkills)
              </h3>
              <button
                type="button"
                onClick={() => setSkillModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {skills.map((sk) => (
                <button
                  key={sk.slug}
                  type="button"
                  onClick={() => {
                    setEditingSkillSlug(sk.slug);
                    setSkillDraftPrompt(sk.promptMarkdown || '');
                  }}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                    editingSkillSlug === sk.slug
                      ? 'border-indigo-500 bg-indigo-600 text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {sk.name} (v{sk.version})
                </button>
              ))}
            </div>

            <form onSubmit={handleSaveSkill} className="space-y-3">
              <textarea
                rows={11}
                value={skillDraftPrompt}
                onChange={(e) => setSkillDraftPrompt(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none"
              />
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Cập nhật trực tiếp vào SQL Server mà không cần deploy lại code!</span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setSkillModalOpen(false)}
                    className="rounded-xl border border-slate-200 px-3.5 py-2 font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    Đóng
                  </button>
                  <button
                    type="submit"
                    disabled={savingSkill}
                    className="rounded-xl bg-indigo-600 px-4 py-2 font-bold text-white hover:bg-indigo-700"
                  >
                    {savingSkill ? 'Đang lưu...' : 'Lưu Skill vào DB'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Gemini Key Modal */}
      {keyModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Layers className="h-4 w-4 text-indigo-600" />
                Cấu hình Gemini API Key
              </h3>
              <button
                type="button"
                onClick={() => setKeyModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Dùng chung key với Giao tiếp AI và IT English Studio. Trên Production thực tế, quản trị viên có thể đặt sẵn <code className="bg-slate-100 px-1 rounded">GEMINI_API_KEY</code> trên server để học viên không cần tự nhập.
            </p>
            <form onSubmit={handleSaveGeminiKey} className="space-y-3">
              <input
                type="password"
                value={geminiKeyDraft}
                onChange={(e) => setGeminiKeyDraft(e.target.value)}
                placeholder="AIzaSy..."
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-mono focus:border-indigo-500 focus:outline-none"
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
