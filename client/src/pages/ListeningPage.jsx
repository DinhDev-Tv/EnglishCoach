import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  ExternalLink,
  Headphones,
  HelpCircle,
  Loader2,
  NotebookPen,
  PlayCircle,
  Plus,
  RotateCcw,
  Save,
  Search,
  Sparkles,
  Subtitles,
  Trash2,
  Volume2,
  X,
  XCircle
} from 'lucide-react';
import { api } from '../api/client';
import YouTubeListeningPlayer from '../components/YouTubeListeningPlayer';
import { speakEnglish, speakSlow } from '../utils/speech';

const LEVELS = [
  { id: 'all', label: 'Tất cả trình độ' },
  { id: 'A2', label: 'A2' },
  { id: 'B1', label: 'B1' },
  { id: 'B2', label: 'B2' },
  { id: 'C1', label: 'C1' }
];

const STATUS_FILTERS = [
  { id: 'all', label: 'Tất cả bài' },
  { id: 'pending', label: 'Chưa học' },
  { id: 'completed', label: 'Đã hoàn thành' }
];

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function ListeningPage() {
  const [summary, setSummary] = useState({ totalLessons: 0, completedCount: 0, totalMinutes: 0, topicsCount: 0 });
  const [topics, setTopics] = useState([]);
  const [lessons, setLessons] = useState([]);
  const [selectedId, setSelectedId] = useState(null);

  const [topicFilter, setTopicFilter] = useState('all');
  const [levelFilter, setLevelFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');

  const [activeTab, setActiveTab] = useState('phrases'); // 'phrases' | 'quiz' | 'notes'
  const [notesDraft, setNotesDraft] = useState('');
  const [savingNotes, setSavingNotes] = useState(false);
  const [notesMsg, setNotesMsg] = useState('');

  // Mastery-loop quiz state for selected lesson
  const [quizQueue, setQuizQueue] = useState([]);
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizSelected, setQuizSelected] = useState(null);
  const [quizResult, setQuizResult] = useState(null);
  const [quizWrongQueue, setQuizWrongQueue] = useState([]);
  const [quizMasteredCount, setQuizMasteredCount] = useState(0);
  const [quizRound, setQuizRound] = useState(1);
  const [quizFinished, setQuizFinished] = useState(false);
  const quizTimerRef = useRef(null);

  // Add custom YouTube video modal
  const [modalOpen, setModalOpen] = useState(false);
  const [ytUrl, setYtUrl] = useState('');
  const [ytCheck, setYtCheck] = useState(null);
  const [checkingYt, setCheckingYt] = useState(false);
  const [customTitleVi, setCustomTitleVi] = useState('');
  const [customTopic, setCustomTopic] = useState('Giao tiếp & Tự tin');
  const [customLevel, setCustomLevel] = useState('B1');
  const [customSummaryVi, setCustomSummaryVi] = useState('');
  const [creatingLesson, setCreatingLesson] = useState(false);
  const [modalError, setModalError] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadLessons({ keepSelection = true } = {}) {
    try {
      const res = await api.listListeningLessons({
        topic: topicFilter,
        level: levelFilter,
        search,
        status: statusFilter
      });
      setSummary(res.summary);
      setTopics(res.topics);
      setLessons(res.lessons);
      if (res.lessons.length > 0) {
        setSelectedId((prev) => {
          if (keepSelection && prev && res.lessons.some((l) => l.id === prev)) {
            return prev;
          }
          return res.lessons[0].id;
        });
      } else {
        setSelectedId(null);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      loadLessons({ keepSelection: true });
    }, 120);
    return () => clearTimeout(timer);
  }, [topicFilter, levelFilter, statusFilter, search]);

  useEffect(() => {
    return () => {
      if (quizTimerRef.current) clearTimeout(quizTimerRef.current);
    };
  }, []);

  const selected = lessons.find((l) => l.id === selectedId) || lessons[0] || null;

  function initQuizForLesson(lesson) {
    if (quizTimerRef.current) clearTimeout(quizTimerRef.current);
    const qs = (lesson?.questions || []).map((q, idx) => ({
      ...q,
      _qid: `${lesson.id}-${idx}`,
      options: shuffleArray(q.options || [])
    }));
    setQuizQueue(qs);
    setQuizIndex(0);
    setQuizSelected(null);
    setQuizResult(null);
    setQuizWrongQueue([]);
    setQuizMasteredCount(0);
    setQuizRound(1);
    setQuizFinished(false);
  }

  useEffect(() => {
    if (selected) {
      setNotesDraft(selected.notes || '');
      setNotesMsg('');
      initQuizForLesson(selected);
    }
  }, [selected?.id]);

  function applyLocalProgressUpdate(lessonId, patch) {
    setLessons((prev) =>
      prev.map((item) => (item.id === lessonId ? { ...item, ...patch } : item))
    );
    if (patch.completed !== undefined) {
      loadLessons({ keepSelection: true });
    }
  }

  async function toggleCompleted() {
    if (!selected) return;
    const nextCompleted = !selected.completed;
    try {
      const res = await api.updateListeningProgress(selected.id, {
        completed: nextCompleted,
        incrementListen: nextCompleted
      });
      applyLocalProgressUpdate(selected.id, res.progress);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleSaveNotes() {
    if (!selected || savingNotes) return;
    setSavingNotes(true);
    setNotesMsg('');
    try {
      const res = await api.updateListeningProgress(selected.id, { notes: notesDraft });
      applyLocalProgressUpdate(selected.id, res.progress);
      setNotesMsg('Đã lưu ghi chú!');
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingNotes(false);
    }
  }

  function advanceQuiz(wrongOverride = null) {
    if (quizTimerRef.current) clearTimeout(quizTimerRef.current);
    const pendingWrong = wrongOverride !== null ? wrongOverride : quizWrongQueue;
    if (quizIndex + 1 >= quizQueue.length) {
      if (pendingWrong.length > 0) {
        const nextRound = quizRound + 1;
        const reshuffled = shuffleArray(pendingWrong).map((q) => ({
          ...q,
          options: shuffleArray(q.options || [])
        }));
        setQuizQueue(reshuffled);
        setQuizIndex(0);
        setQuizWrongQueue([]);
        setQuizRound(nextRound);
        setQuizSelected(null);
        setQuizResult(null);
      } else {
        setQuizFinished(true);
        if (selected) {
          api
            .updateListeningProgress(selected.id, {
              completed: true,
              quizScore: 100,
              incrementListen: true
            })
            .then((res) => applyLocalProgressUpdate(selected.id, res.progress))
            .catch(() => {});
        }
      }
      return;
    }

    setQuizIndex((i) => i + 1);
    setQuizSelected(null);
    setQuizResult(null);
  }

  function handleAnswerQuiz(opt) {
    const currentQ = quizQueue[quizIndex];
    if (!currentQ || quizResult) return;
    if (quizTimerRef.current) clearTimeout(quizTimerRef.current);

    setQuizSelected(opt);
    const isCorrect = opt === currentQ.correctAnswer;
    if (isCorrect) {
      setQuizMasteredCount((c) => c + 1);
      setQuizResult({ isCorrect: true, expected: currentQ.correctAnswer });
    } else {
      const already = quizWrongQueue.some((q) => q._qid === currentQ._qid);
      const nextWrong = already ? quizWrongQueue : [...quizWrongQueue, currentQ];
      setQuizWrongQueue(nextWrong);
      setQuizResult({ isCorrect: false, expected: currentQ.correctAnswer });
      quizTimerRef.current = setTimeout(() => {
        advanceQuiz(nextWrong);
      }, 1300);
    }
  }

  async function handleCheckYoutube() {
    if (!ytUrl.trim()) {
      setModalError('Vui lòng dán link hoặc ID video YouTube.');
      return;
    }
    setCheckingYt(true);
    setModalError('');
    setYtCheck(null);
    try {
      const res = await api.checkYoutubeSubtitles(ytUrl.trim());
      setYtCheck(res);
      if (!customTitleVi.trim()) {
        setCustomTitleVi(res.titleEn || '');
      }
      if (!res.hasViSub) {
        setModalError(
          'Video này chưa có phụ đề Tiếng Việt (CC: vi). Hệ thống yêu cầu video có Sub Việt để đảm bảo học hiểu.'
        );
      } else if (!res.playableInEmbed) {
        setModalError('Video này chặn phát nhúng (embed). Vui lòng chọn video khác.');
      }
    } catch (err) {
      setModalError(err.message);
    } finally {
      setCheckingYt(false);
    }
  }

  async function handleCreateCustomLesson(e) {
    e.preventDefault();
    if (creatingLesson) return;
    setModalError('');
    setCreatingLesson(true);
    try {
      const res = await api.createListeningLesson({
        youtubeUrl: ytUrl.trim(),
        titleVi: customTitleVi.trim(),
        titleEn: ytCheck?.titleEn || customTitleVi.trim(),
        topic: customTopic.trim() || 'Chủ đề tự chọn',
        level: customLevel,
        speaker: ytCheck?.channelName || '',
        summaryVi: customSummaryVi.trim()
      });
      setModalOpen(false);
      setYtUrl('');
      setYtCheck(null);
      setCustomTitleVi('');
      setCustomSummaryVi('');
      setSelectedId(res.lesson.id);
      await loadLessons({ keepSelection: false });
      setSelectedId(res.lesson.id);
    } catch (err) {
      setModalError(err.message);
    } finally {
      setCreatingLesson(false);
    }
  }

  async function handleDeleteCustomLesson(e, lesson) {
    e.stopPropagation();
    if (!window.confirm(`Xóa video tự thêm "${lesson.titleVi}"?`)) return;
    try {
      await api.deleteListeningLesson(lesson.id);
      await loadLessons({ keepSelection: false });
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 space-y-6">
      {/* Header & Summary KPIs */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 border border-sky-200 px-3 py-1 text-xs font-bold text-sky-700 mb-2">
            <Subtitles className="h-3.5 w-3.5" />
            100% Video YouTube đã xác minh có Phụ đề Tiếng Việt (CC: vi)
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 flex items-center gap-2.5">
            <Headphones className="h-7 w-7 text-sky-600" />
            Luyện Nghe YouTube theo Chủ Đề
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Nghe các bài nói TED / TED-Ed nổi tiếng theo từng chủ đề đời sống, bật sẵn Sub Việt, ôn cụm từ khóa và kiểm tra nghe hiểu.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-center">
            <div className="text-lg font-extrabold text-slate-900">{summary.totalLessons}</div>
            <div className="text-[11px] text-slate-500">Video Sub Việt</div>
          </div>
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 px-4 py-2 text-center">
            <div className="text-lg font-extrabold text-emerald-700">{summary.completedCount}</div>
            <div className="text-[11px] text-emerald-700">Đã hoàn thành</div>
          </div>
          <button
            type="button"
            onClick={() => {
              setModalError('');
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-sky-700"
          >
            <Plus className="h-4 w-4" />
            Thêm video YouTube
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-3">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm bài nghe theo tên, diễn giả hoặc chủ đề..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2 pl-10 pr-4 text-sm focus:border-sky-500 focus:bg-white focus:outline-none"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {LEVELS.map((lv) => (
              <button
                key={lv.id}
                type="button"
                onClick={() => setLevelFilter(lv.id)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  levelFilter === lv.id
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                }`}
              >
                {lv.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setTopicFilter('all')}
            className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
              topicFilter === 'all'
                ? 'bg-sky-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
            }`}
          >
            Tất cả chủ đề
          </button>
          {topics.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTopicFilter(t)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                topicFilter === t
                  ? 'bg-sky-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
              }`}
            >
              {t}
            </button>
          ))}
          <span className="mx-1 h-4 w-px bg-slate-200 hidden sm:inline-block" />
          {STATUS_FILTERS.map((sf) => (
            <button
              key={sf.id}
              type="button"
              onClick={() => setStatusFilter(sf.id)}
              className={`rounded-xl px-2.5 py-1.5 text-xs font-semibold transition ${
                statusFilter === sf.id
                  ? 'bg-emerald-600 text-white'
                  : 'border border-emerald-200 bg-white text-emerald-700 hover:bg-emerald-50'
              }`}
            >
              {sf.label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 h-[460px] rounded-3xl bg-slate-200 animate-pulse" />
          <div className="lg:col-span-4 h-[460px] rounded-3xl bg-slate-200 animate-pulse" />
        </div>
      ) : lessons.length === 0 || !selected ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <Headphones className="mx-auto h-10 w-10 text-slate-300" />
          <h3 className="mt-3 text-base font-bold text-slate-800">Không tìm thấy bài nghe phù hợp</h3>
          <p className="mt-1 text-sm text-slate-500">
            Hãy đổi bộ lọc chủ đề/trình độ hoặc bấm &ldquo;Thêm video YouTube&rdquo; để nạp video mới có Sub Việt.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Video Player + Interactive Learning Panel */}
          <div className="lg:col-span-8 space-y-5">
            <div className="rounded-3xl border border-slate-200 bg-white shadow-sm">
              {/* Top bezel outside iframe so Chromium does not apply overflow-hidden + border-radius clipping */}
              <div className="rounded-t-3xl bg-slate-950 px-4 py-2 flex items-center justify-between text-[11px] text-slate-300">
                <span className="truncate font-semibold text-slate-200">
                  {selected.topic} · {selected.level}
                </span>
                <span className="shrink-0 rounded-full bg-slate-800 px-2.5 py-0.5 font-mono text-[10px] text-sky-300">
                  YouTube Embed · CC: vi
                </span>
              </div>

              {/* 16:9 YouTube Player + Always-Clickable In-App Control Bar */}
              <YouTubeListeningPlayer
                key={selected.youtubeId}
                videoId={selected.youtubeId}
                title={selected.titleEn}
                hasEnSub={Boolean(selected.hasEnSub)}
              />

              <div className="p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                      <CheckCircle2 className="h-3 w-3" /> Đã xác minh Sub Việt (CC: vi)
                    </span>
                    {selected.hasEnSub && (
                      <span className="rounded-full bg-sky-50 border border-sky-200 px-2.5 py-0.5 text-[11px] font-semibold text-sky-700">
                        Sub Anh (EN)
                      </span>
                    )}
                    <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700">
                      {selected.level}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                      <Clock className="h-3 w-3" /> {selected.durationMinutes} phút
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <a
                      href={`https://www.youtube.com/watch?v=${selected.youtubeId}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                    >
                      YouTube <ExternalLink className="h-3 w-3" />
                    </a>
                    <button
                      type="button"
                      onClick={toggleCompleted}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                        selected.completed
                          ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                          : 'border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {selected.completed ? 'Đã hoàn thành' : 'Đánh dấu hoàn thành'}
                    </button>
                  </div>
                </div>

                <div>
                  <div className="text-xs font-semibold text-sky-700">
                    {selected.topic} {selected.speaker ? `· ${selected.speaker}` : ''} {selected.channelName ? `(${selected.channelName})` : ''}
                  </div>
                  <h2 className="mt-1 text-xl font-extrabold text-slate-900">{selected.titleVi}</h2>
                  <p className="text-xs font-medium text-slate-400">{selected.titleEn}</p>
                  {selected.summaryVi && (
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">{selected.summaryVi}</p>
                  )}
                </div>

                <div className="rounded-xl border border-sky-200/80 bg-sky-50/70 px-3.5 py-2.5 text-xs text-sky-900">
                  <strong>Mẹo điều khiển nhanh ngay dưới video:</strong> Dùng thanh điều khiển tích hợp để <strong>Phát/Tạm dừng</strong>, tua <strong>-5s / +5s</strong> khi shadowing, đổi tốc độ <strong>0.75x / 1x / 1.25x</strong>, chuyển nhanh <strong>Sub Việt / Sub Anh</strong>, hoặc bấm <strong>Tải lại</strong> nếu khung phát bị đứng.
                </div>

                {/* 3 Interactive Practice Tabs */}
                <div className="border-t border-slate-100 pt-4">
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    <button
                      type="button"
                      onClick={() => setActiveTab('phrases')}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                        activeTab === 'phrases'
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                      }`}
                    >
                      <BookOpen className="h-3.5 w-3.5" />
                      Cụm từ khóa ({selected.keyPhrases?.length || 0})
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('quiz')}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                        activeTab === 'quiz'
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                      }`}
                    >
                      <HelpCircle className="h-3.5 w-3.5" />
                      Kiểm tra nghe hiểu ({selected.questions?.length || 0})
                      {selected.quizScore > 0 && (
                        <span className="rounded-full bg-emerald-500 px-1.5 py-0.5 text-[10px] text-white">
                          {selected.quizScore}%
                        </span>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('notes')}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                        activeTab === 'notes'
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                      }`}
                    >
                      <NotebookPen className="h-3.5 w-3.5" />
                      Ghi chú &amp; Cách luyện
                    </button>
                  </div>

                  {/* Tab 1: Key Phrases */}
                  {activeTab === 'phrases' && (
                    <div className="space-y-3">
                      {!selected.keyPhrases || selected.keyPhrases.length === 0 ? (
                        <p className="text-sm text-slate-500 py-4">
                          Video tự thêm chưa có danh sách cụm từ mẫu — bạn có thể nghe kèm Sub Việt và tự ghi chép ở tab <strong>Ghi chú</strong>.
                        </p>
                      ) : (
                        selected.keyPhrases.map((kp, i) => (
                          <div
                            key={`${selected.id}-kp-${i}`}
                            className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-1.5"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div>
                                <span className="text-base font-extrabold text-slate-900">{kp.phrase}</span>
                                {kp.phonetic && (
                                  <span className="ml-2 font-mono text-xs text-slate-500">{kp.phonetic}</span>
                                )}
                              </div>
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => speakEnglish(kp.phrase)}
                                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-700"
                                >
                                  <Volume2 className="h-3.5 w-3.5" /> 1.0x
                                </button>
                                <button
                                  type="button"
                                  onClick={() => speakSlow(kp.phrase)}
                                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-700"
                                >
                                  0.75x
                                </button>
                              </div>
                            </div>
                            <div className="text-sm font-semibold text-indigo-700">{kp.meaningVi}</div>
                            {kp.exampleEn && (
                              <div className="text-xs text-slate-600 pt-1">
                                “{kp.exampleEn}” {kp.exampleVi ? `— ${kp.exampleVi}` : ''}
                              </div>
                            )}
                          </div>
                        ))
                      )}
                    </div>
                  )}

                  {/* Tab 2: Comprehension Quiz with Mastery Loop */}
                  {activeTab === 'quiz' && (
                    <div>
                      {!selected.questions || selected.questions.length === 0 ? (
                        <p className="text-sm text-slate-500 py-4">
                          Video tự thêm chưa có bộ câu hỏi trắc nghiệm. Hãy dùng nút &ldquo;Đánh dấu hoàn thành&rdquo; sau khi nghe xong nhé.
                        </p>
                      ) : quizFinished ? (
                        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center space-y-3">
                          <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
                          <div className="text-lg font-extrabold text-emerald-900">
                            Tuyệt vời! Bạn đã nắm 100% nội dung bài nghe ({selected.questions.length}/{selected.questions.length} câu đúng)
                          </div>
                          <p className="text-xs text-emerald-700">
                            Đã tự động lưu điểm 100% và đánh dấu hoàn thành bài nghe này ({quizRound} vòng).
                          </p>
                          <button
                            type="button"
                            onClick={() => initQuizForLesson(selected)}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-emerald-300 px-4 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
                          >
                            <RotateCcw className="h-3.5 w-3.5" /> Làm lại
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
                            <span className="text-slate-500">
                              Vòng {quizRound} · Câu {quizIndex + 1}/{quizQueue.length}
                            </span>
                            <div className="flex items-center gap-2">
                              <span className="text-emerald-700">
                                Đúng: {quizMasteredCount}/{selected.questions.length}
                              </span>
                              {quizWrongQueue.length > 0 && (
                                <span className="rounded-lg bg-amber-100 px-2 py-0.5 text-amber-800">
                                  Quay lại cuối vòng: {quizWrongQueue.length}
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
                            <div className="text-sm font-bold text-slate-900">
                              {quizQueue[quizIndex]?.prompt}
                            </div>
                            <div className="grid grid-cols-1 gap-2">
                              {(quizQueue[quizIndex]?.options || []).map((opt) => {
                                const isExpected = opt === quizQueue[quizIndex]?.correctAnswer;
                                const isChosen = opt === quizSelected;
                                let cls =
                                  'border-slate-200 bg-white text-slate-800 hover:border-indigo-400 hover:bg-indigo-50/40';
                                if (quizResult) {
                                  if (isExpected) {
                                    cls = 'border-emerald-500 bg-emerald-50 text-emerald-900 font-semibold';
                                  } else if (isChosen && !quizResult.isCorrect) {
                                    cls = 'border-rose-400 bg-rose-50 text-rose-800';
                                  } else {
                                    cls = 'border-slate-200 bg-slate-100 text-slate-400';
                                  }
                                }
                                return (
                                  <button
                                    key={opt}
                                    type="button"
                                    disabled={Boolean(quizResult)}
                                    onClick={() => handleAnswerQuiz(opt)}
                                    className={`w-full rounded-xl border-2 px-3.5 py-2.5 text-left text-xs sm:text-sm transition ${cls}`}
                                  >
                                    {opt}
                                  </button>
                                );
                              })}
                            </div>

                            {quizResult && (
                              <div
                                className={`rounded-xl border p-3 text-xs space-y-1.5 ${
                                  quizResult.isCorrect
                                    ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                                    : 'border-rose-200 bg-rose-50 text-rose-900'
                                }`}
                              >
                                <div className="flex items-center gap-1.5 font-bold">
                                  {quizResult.isCorrect ? (
                                    <>
                                      <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Chính xác!
                                    </>
                                  ) : (
                                    <>
                                      <XCircle className="h-4 w-4 text-rose-600" /> Chưa đúng — Đang tự chuyển câu &amp; sẽ hỏi lại cuối vòng
                                    </>
                                  )}
                                </div>
                                {quizQueue[quizIndex]?.explanationVi && (
                                  <p>{quizQueue[quizIndex].explanationVi}</p>
                                )}
                                <button
                                  type="button"
                                  onClick={() => advanceQuiz()}
                                  className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-800"
                                >
                                  {quizResult.isCorrect ? 'Câu tiếp theo' : 'Tiếp ngay'}{' '}
                                  <ArrowRight className="h-3 w-3" />
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Tab 3: Notes & 3-Step Method */}
                  {activeTab === 'notes' && (
                    <div className="space-y-4">
                      <div className="rounded-2xl border border-indigo-100 bg-indigo-50/50 p-4 text-xs text-slate-700 space-y-1.5">
                        <div className="font-bold text-indigo-900">Quy trình luyện nghe 3 bước chuẩn Đại học:</div>
                        <div>1. <strong>Lần 1 (Nghe hiểu ý chính):</strong> Bật Sub Tiếng Việt để nắm ngữ cảnh và câu chuyện tự nhiên.</div>
                        <div>2. <strong>Lần 2 (Nghe bắt cụm từ):</strong> Đổi phụ đề YouTube sang Tiếng Anh ở tốc độ <strong>0.75x–1.0x</strong>, đối chiếu với tab Cụm từ khóa.</div>
                        <div>3. <strong>Lần 3 (Shadowing):</strong> Chọn 2–3 câu ngắn hay nhất, bật-tắt lại và đọc nhại theo đúng ngữ điệu của diễn giả.</div>
                      </div>

                      <div className="space-y-2">
                        <label className="block text-xs font-bold text-slate-700">
                          Ghi chú từ mới / câu hay trong video này
                        </label>
                        <textarea
                          rows={4}
                          value={notesDraft}
                          onChange={(e) => setNotesDraft(e.target.value)}
                          placeholder="Ghi lại câu nói ấn tượng hoặc cụm từ bạn vừa nghe được..."
                          className="w-full rounded-2xl border border-slate-200 bg-slate-50/60 p-3 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
                        />
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-emerald-600">{notesMsg}</span>
                          <button
                            type="button"
                            disabled={savingNotes}
                            onClick={handleSaveNotes}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-50"
                          >
                            <Save className="h-3.5 w-3.5" />
                            {savingNotes ? 'Đang lưu...' : 'Lưu ghi chú'}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Right: Curated Playlist Sidebar */}
          <div className="lg:col-span-4 space-y-3">
            <div className="flex items-center justify-between px-1">
              <h3 className="text-sm font-extrabold text-slate-800">
                Danh sách bài nghe ({lessons.length})
              </h3>
              <span className="text-xs text-slate-500">Chọn video để phát ngay</span>
            </div>

            <div className="space-y-2.5 max-h-[760px] overflow-y-auto pr-1">
              {lessons.map((item) => {
                const active = selected?.id === item.id;
                return (
                  <div
                    key={item.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => setSelectedId(item.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedId(item.id);
                      }
                    }}
                    className={`group flex gap-3 rounded-2xl border p-2.5 cursor-pointer transition ${
                      active
                        ? 'border-sky-500 bg-sky-50/70 ring-2 ring-sky-200'
                        : 'border-slate-200 bg-white hover:border-sky-300 hover:shadow-xs'
                    }`}
                  >
                    <div className="relative h-20 w-32 shrink-0 overflow-hidden rounded-xl bg-slate-900">
                      <img
                        src={`https://i.ytimg.com/vi/${item.youtubeId}/mqdefault.jpg`}
                        alt={item.titleEn}
                        className="h-full w-full object-cover"
                        loading="lazy"
                      />
                      <span className="absolute bottom-1 right-1 rounded bg-black/80 px-1.5 py-0.5 text-[10px] font-bold text-white">
                        {item.durationMinutes}p
                      </span>
                      {active && (
                        <span className="absolute inset-0 flex items-center justify-center bg-sky-900/30">
                          <PlayCircle className="h-7 w-7 text-white drop-shadow" />
                        </span>
                      )}
                    </div>

                    <div className="min-w-0 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-1">
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">
                            Sub Việt
                          </span>
                          <div className="flex items-center gap-1">
                            {item.completed && (
                              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                            )}
                            {item.source === 'user' && (
                              <button
                                type="button"
                                onClick={(e) => handleDeleteCustomLesson(e, item)}
                                className="rounded p-0.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                                title="Xóa video tự thêm"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                        <div className="mt-1 text-xs font-bold text-slate-900 line-clamp-2 leading-snug">
                          {item.titleVi}
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-[11px] text-slate-500 mt-1">
                        <span className="truncate">{item.topic}</span>
                        <span className="font-semibold text-indigo-600 shrink-0 ml-1">{item.level}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Modal: Add Custom YouTube Video (enforces Vietnamese Subtitles) */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-sky-600" />
                Thêm Video Luyện Nghe YouTube
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCustomLesson} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Link hoặc ID video YouTube (bắt buộc có Sub Tiếng Việt)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={ytUrl}
                    onChange={(e) => {
                      setYtUrl(e.target.value);
                      setYtCheck(null);
                    }}
                    placeholder="https://www.youtube.com/watch?v=..."
                    className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    disabled={checkingYt}
                    onClick={handleCheckYoutube}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-slate-800 disabled:opacity-50 shrink-0"
                  >
                    {checkingYt ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Subtitles className="h-3.5 w-3.5" />}
                    Kiểm tra Sub Việt
                  </button>
                </div>
              </div>

              {ytCheck && (
                <div
                  className={`rounded-2xl border p-3 text-xs flex items-center gap-3 ${
                    ytCheck.hasViSub && ytCheck.playableInEmbed
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                      : 'border-amber-200 bg-amber-50 text-amber-900'
                  }`}
                >
                  <img
                    src={ytCheck.thumbnailUrl}
                    alt={ytCheck.titleEn}
                    className="h-12 w-20 rounded-lg object-cover shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="font-bold truncate">{ytCheck.titleEn}</div>
                    <div className="mt-0.5 flex flex-wrap gap-2">
                      <span>{ytCheck.channelName} · {ytCheck.durationMinutes} phút</span>
                      <span className="font-bold">
                        {ytCheck.hasViSub ? '✓ Có Sub Tiếng Việt' : '✗ Chưa có Sub Việt'}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Tiêu đề tiếng Việt</label>
                <input
                  type="text"
                  required
                  value={customTitleVi}
                  onChange={(e) => setCustomTitleVi(e.target.value)}
                  placeholder="Ví dụ: Bí quyết nói tiếng Anh tự tin..."
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Chủ đề</label>
                  <input
                    type="text"
                    required
                    value={customTopic}
                    onChange={(e) => setCustomTopic(e.target.value)}
                    placeholder="Giao tiếp & Tự tin"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Trình độ</label>
                  <select
                    value={customLevel}
                    onChange={(e) => setCustomLevel(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
                  >
                    <option value="A2">A2</option>
                    <option value="B1">B1</option>
                    <option value="B1-B2">B1-B2</option>
                    <option value="B2">B2</option>
                    <option value="C1">C1</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Mô tả ngắn (tùy chọn)</label>
                <textarea
                  rows={2}
                  value={customSummaryVi}
                  onChange={(e) => setCustomSummaryVi(e.target.value)}
                  placeholder="Nội dung chính hoặc mục tiêu khi nghe video này..."
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
                />
              </div>

              {modalError && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                  {modalError}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={creatingLesson || (ytCheck && (!ytCheck.hasViSub || !ytCheck.playableInEmbed))}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-5 py-2 text-xs font-bold text-white hover:bg-sky-700 disabled:opacity-50"
                >
                  {creatingLesson ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
                  Lưu vào kho Luyện nghe
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
