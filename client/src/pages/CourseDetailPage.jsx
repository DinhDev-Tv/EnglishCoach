import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Download,
  ExternalLink,
  FileArchive,
  FileText,
  Film,
  GraduationCap,
  Layers,
  Mic,
  Save,
  Search,
  Sparkles
} from 'lucide-react';
import { api } from '../api/client';

const PRACTICE_TASKS = [
  { id: 'watched', label: 'Đã xem & hiểu ý chính bài giảng' },
  { id: 'notes', label: 'Đã tóm tắt ghi chú ngắn bên dưới' },
  { id: 'applied', label: 'Đã thực hành bài tập / viết code / nói lại' }
];

function formatSize(bytes) {
  if (!bytes || bytes <= 0) return '';
  const mb = bytes / (1024 * 1024);
  if (mb >= 1) return `${mb.toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function ResourceIcon({ type, className = 'h-4 w-4' }) {
  if (type === 'video') return <Film className={`${className} text-rose-500`} />;
  if (type === 'pdf' || type === 'doc') return <FileText className={`${className} text-amber-500`} />;
  return <FileArchive className={`${className} text-slate-500`} />;
}

export default function CourseDetailPage() {
  const { slug } = useParams();
  const [course, setCourse] = useState(null);
  const [modules, setModules] = useState([]);
  const [activeLessonId, setActiveLessonId] = useState(null);
  const [expandedModules, setExpandedModules] = useState({});
  const [sidebarSearch, setSidebarSearch] = useState('');
  const [sidebarFilter, setSidebarFilter] = useState('all'); // 'all' | 'video' | 'todo' | 'bookmarked'

  const [notesDraft, setNotesDraft] = useState('');
  const [checklistDraft, setChecklistDraft] = useState([]);
  const [savingNote, setSavingNote] = useState(false);
  const [savedToast, setSavedToast] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const res = await api.getCourse(slug);
        if (!active) return;
        setCourse(res.course);
        setModules(res.modules);

        // Pick first uncompleted video lesson, or first lesson
        const allLessons = res.modules.flatMap((m) => m.lessons);
        const firstNext =
          allLessons.find((l) => !l.isCompleted && l.resourceType === 'video') ||
          allLessons.find((l) => !l.isCompleted) ||
          allLessons[0];

        if (firstNext) {
          setActiveLessonId(firstNext.id);
          setExpandedModules({ [firstNext.moduleId]: true });
        } else if (res.modules[0]) {
          setExpandedModules({ [res.modules[0].id]: true });
        }
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [slug]);

  const flatLessons = useMemo(() => modules.flatMap((m) => m.lessons), [modules]);
  const activeLesson = useMemo(
    () => flatLessons.find((l) => l.id === activeLessonId) || null,
    [flatLessons, activeLessonId]
  );
  const activeModule = useMemo(
    () => modules.find((m) => m.id === activeLesson?.moduleId) || null,
    [modules, activeLesson]
  );

  useEffect(() => {
    if (!activeLesson) return;
    setNotesDraft(activeLesson.notesMarkdown || '');
    setChecklistDraft(activeLesson.practiceChecklist || []);
    setSavedToast('');
    setExpandedModules((prev) => ({ ...prev, [activeLesson.moduleId]: true }));
  }, [activeLesson?.id]);

  function selectLesson(lesson) {
    setActiveLessonId(lesson.id);
    setExpandedModules((prev) => ({ ...prev, [lesson.moduleId]: true }));
  }

  function applyProgressUpdate(updatedLesson, courseStats) {
    setModules((prev) =>
      prev.map((m) => {
        if (m.id !== updatedLesson.moduleId) return m;
        const nextLessons = m.lessons.map((l) => (l.id === updatedLesson.id ? updatedLesson : l));
        return {
          ...m,
          completedCount: nextLessons.filter((l) => l.isCompleted).length,
          lessons: nextLessons
        };
      })
    );
    if (courseStats) {
      setCourse((prev) => (prev ? { ...prev, ...courseStats } : prev));
    }
  }

  async function toggleComplete() {
    if (!activeLesson) return;
    const res = await api.updateLessonProgress(activeLesson.id, {
      isCompleted: !activeLesson.isCompleted
    });
    applyProgressUpdate(res.progress, res.courseStats);
  }

  async function toggleBookmark() {
    if (!activeLesson) return;
    const res = await api.updateLessonProgress(activeLesson.id, {
      isBookmarked: !activeLesson.isBookmarked
    });
    applyProgressUpdate(res.progress, res.courseStats);
  }

  async function toggleChecklist(itemId) {
    if (!activeLesson) return;
    const next = checklistDraft.includes(itemId)
      ? checklistDraft.filter((x) => x !== itemId)
      : [...checklistDraft, itemId];
    setChecklistDraft(next);
    const res = await api.updateLessonProgress(activeLesson.id, { practiceChecklist: next });
    applyProgressUpdate(res.progress, res.courseStats);
  }

  async function saveNotes() {
    if (!activeLesson) return;
    setSavingNote(true);
    setSavedToast('');
    try {
      const res = await api.updateLessonProgress(activeLesson.id, {
        notesMarkdown: notesDraft,
        practiceChecklist: checklistDraft
      });
      applyProgressUpdate(res.progress, res.courseStats);
      setSavedToast('Đã lưu ghi chú!');
    } finally {
      setSavingNote(false);
    }
  }

  function goToNextLesson() {
    if (!activeLesson) return;
    const idx = flatLessons.findIndex((l) => l.id === activeLesson.id);
    if (idx >= 0 && idx + 1 < flatLessons.length) {
      selectLesson(flatLessons[idx + 1]);
    }
  }

  const filteredModules = useMemo(() => {
    const q = sidebarSearch.trim().toLowerCase();
    return modules
      .map((m) => {
        const modMatch = q && (m.title.toLowerCase().includes(q) || m.sectionLabel.toLowerCase().includes(q));
        const lessons = m.lessons.filter((l) => {
          if (sidebarFilter === 'video' && l.resourceType !== 'video') return false;
          if (sidebarFilter === 'todo' && l.isCompleted) return false;
          if (sidebarFilter === 'bookmarked' && !l.isBookmarked) return false;
          if (q && !modMatch && !l.title.toLowerCase().includes(q)) return false;
          return true;
        });
        return { ...m, lessons };
      })
      .filter((m) => m.lessons.length > 0);
  }, [modules, sidebarSearch, sidebarFilter]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 h-[480px] rounded-3xl bg-slate-200 animate-pulse" />
          <div className="lg:col-span-4 h-[480px] rounded-3xl bg-slate-200 animate-pulse" />
        </div>
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10">
        <Link to="/courses" className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600">
          <ArrowLeft className="h-4 w-4" /> Quay lại Khóa học
        </Link>
        <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error || 'Không tìm thấy khóa học.'}
        </div>
      </div>
    );
  }

  const companionResources = activeModule
    ? activeModule.lessons.filter((l) => l.id !== activeLesson?.id)
    : [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 space-y-5">
      {/* Top Course Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-3.5 shadow-xs">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            to="/courses"
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 shrink-0"
          >
            <ArrowLeft className="h-4 w-4" /> Khóa học
          </Link>
          <div className="min-w-0">
            <h1 className="text-base sm:text-lg font-extrabold text-slate-900 truncate">{course.title}</h1>
            <div className="text-xs text-slate-500">
              {course.instructor} · {course.completedLessons}/{course.totalLessons} bài ({course.progressPct}%)
            </div>
          </div>
        </div>

        <div className="w-full md:w-56 shrink-0">
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all"
              style={{ width: `${course.progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Main 2-Column Learning & Practice Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Player + Actions + Practice Hub */}
        <div className="lg:col-span-8 space-y-5">
          {activeLesson ? (
            <>
              {/* Embedded Drive Player / Document Viewer */}
              <div className="overflow-hidden rounded-3xl border border-slate-200 bg-slate-950 shadow-md">
                {activeLesson.resourceType === 'video' ? (
                  <div className="aspect-video w-full">
                    <iframe
                      key={activeLesson.driveFileId}
                      src={activeLesson.embedUrl}
                      title={activeLesson.title}
                      className="h-full w-full border-0"
                      allow="autoplay; fullscreen"
                      allowFullScreen
                    />
                  </div>
                ) : activeLesson.resourceType === 'pdf' || activeLesson.resourceType === 'doc' ? (
                  <div className="h-[580px] w-full bg-white">
                    <iframe
                      key={activeLesson.driveFileId}
                      src={activeLesson.embedUrl}
                      title={activeLesson.title}
                      className="h-full w-full border-0"
                      allowFullScreen
                    />
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center gap-3 bg-slate-900 p-12 text-center text-white">
                    <FileArchive className="h-12 w-12 text-indigo-400" />
                    <div className="text-base font-bold">{activeLesson.originalName}</div>
                    <div className="text-xs text-slate-400">
                      Tệp nén / mã nguồn thực hành ({formatSize(activeLesson.fileSizeBytes)})
                    </div>
                    <a
                      href={activeLesson.downloadUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-indigo-700"
                    >
                      <Download className="h-4 w-4" /> Tải xuống từ Google Drive
                    </a>
                  </div>
                )}
              </div>

              <div className="text-[11px] text-slate-500 px-1">
                Mẹo xem mượt: Đăng nhập tài khoản Google <code className="rounded bg-slate-100 px-1">{course.driveAccount || '0352396759asd@gmail.com'}</code> trên trình duyệt, hoặc dùng nút <strong>Mở trên Drive</strong> bên dưới nếu trình duyệt chặn iframe.
              </div>

              {/* Lesson Title & Action Bar */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-semibold text-indigo-600">
                      {activeModule?.sectionLabel ? `${activeModule.sectionLabel} · ` : ''}
                      {activeModule?.title}
                    </div>
                    <h2 className="mt-1 text-xl font-extrabold text-slate-900">{activeLesson.title}</h2>
                    <div className="mt-1 text-xs text-slate-400">
                      {activeLesson.originalName}
                      {activeLesson.fileSizeBytes > 0 ? ` · ${formatSize(activeLesson.fileSizeBytes)}` : ''}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={toggleComplete}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
                        activeLesson.isCompleted
                          ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                          : 'border border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                      }`}
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      {activeLesson.isCompleted ? 'Đã hoàn thành' : 'Đánh dấu hoàn thành'}
                    </button>

                    <button
                      type="button"
                      onClick={goToNextLesson}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700"
                    >
                      Bài kế tiếp <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
                  <button
                    type="button"
                    onClick={toggleBookmark}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                      activeLesson.isBookmarked
                        ? 'border-amber-300 bg-amber-50 text-amber-800'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <Bookmark className="h-3.5 w-3.5" />
                    {activeLesson.isBookmarked ? 'Đã lưu xem lại' : 'Lưu xem lại'}
                  </button>
                  <a
                    href={activeLesson.viewUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <ExternalLink className="h-3.5 w-3.5" /> Mở trên Drive
                  </a>
                  <a
                    href={activeLesson.downloadUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <Download className="h-3.5 w-3.5" /> Tải xuống
                  </a>
                </div>

                {/* Companion Materials in Same Module (PDFs, Answer Keys, Zip Code) */}
                {companionResources.length > 0 && (
                  <div className="border-t border-slate-100 pt-3">
                    <div className="text-xs font-bold text-slate-500 mb-2">
                      Tài liệu &amp; Bài tập đi kèm trong chương này:
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {companionResources.map((resItem) => (
                        <button
                          key={resItem.id}
                          type="button"
                          onClick={() => selectLesson(resItem)}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-indigo-300 hover:bg-indigo-50"
                        >
                          <ResourceIcon type={resItem.resourceType} className="h-3.5 w-3.5" />
                          <span className="max-w-[240px] truncate">{resItem.title}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Practice Checklist, Notes & Upgrade Bridge */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-indigo-600" />
                    Thực hành &amp; Ghi chú nâng cấp kiến thức
                  </h3>
                  {savedToast && (
                    <span className="rounded-full bg-emerald-50 px-3 py-0.5 text-xs font-semibold text-emerald-700">
                      {savedToast}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {PRACTICE_TASKS.map((task) => {
                    const checked = checklistDraft.includes(task.id);
                    return (
                      <button
                        key={task.id}
                        type="button"
                        onClick={() => toggleChecklist(task.id)}
                        className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-medium transition ${
                          checked
                            ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                            : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        <CheckCircle2
                          className={`h-4 w-4 shrink-0 ${checked ? 'text-emerald-600' : 'text-slate-300'}`}
                        />
                        <span>{task.label}</span>
                      </button>
                    );
                  })}
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label className="text-xs font-semibold text-slate-600">
                      Ghi chú cá nhân (Từ khóa, cấu trúc, điểm cần nhớ):
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setNotesDraft((prev) =>
                          prev
                            ? prev
                            : `### Tóm tắt bài: ${activeLesson.title}\n- Ý chính:\n- Điểm mới cần nhớ:\n- Việc thực hành ngay:`
                        )
                      }
                      className="text-xs font-semibold text-indigo-600 hover:underline"
                    >
                      + Chèn mẫu ghi chú
                    </button>
                  </div>
                  <textarea
                    rows={4}
                    value={notesDraft}
                    onChange={(e) => setNotesDraft(e.target.value)}
                    placeholder="Ghi lại từ vựng, cấu trúc ngữ pháp hoặc đoạn code bạn rút ra từ bài giảng..."
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                  <div className="mt-2 flex justify-end">
                    <button
                      type="button"
                      disabled={savingNote}
                      onClick={saveNotes}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-600 disabled:opacity-50"
                    >
                      <Save className="h-3.5 w-3.5" />
                      {savingNote ? 'Đang lưu...' : 'Lưu ghi chú'}
                    </button>
                  </div>
                </div>

                {/* Practice Bridge */}
                {course.category === 'English' ? (
                  <div className="rounded-xl border border-indigo-100 bg-indigo-50/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="text-xs text-indigo-950">
                      <strong>Thực hành ngay sau khi xem video:</strong> Nói lại câu mẫu hoặc ôn thì tương ứng để nhớ lâu gấp 3 lần.
                    </div>
                    <div className="flex flex-wrap gap-2 shrink-0">
                      <Link
                        to="/speaking"
                        className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-rose-700"
                      >
                        <Mic className="h-3.5 w-3.5" /> Luyện nói
                      </Link>
                      <Link
                        to="/grammar"
                        className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-700"
                      >
                        <GraduationCap className="h-3.5 w-3.5" /> Ngữ pháp 12 thì
                      </Link>
                      <Link
                        to="/decks"
                        className="inline-flex items-center gap-1 rounded-lg bg-white border border-indigo-200 px-3 py-1.5 text-xs font-bold text-indigo-700 hover:bg-indigo-50"
                      >
                        <Layers className="h-3.5 w-3.5" /> Bộ thẻ
                      </Link>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-xl border border-violet-100 bg-violet-50/70 p-3.5 text-xs text-violet-950">
                    <strong>Mẹo thực hành Tech/AI:</strong> Sau mỗi video, hãy ghi lại kiến trúc chính vào khung ghi chú hoặc nhắn Antigravity kiểm tra bài thực hành của bạn qua MCP (`get_course_progress`).
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
              Chọn một bài học ở danh sách bên phải để bắt đầu.
            </div>
          )}
        </div>

        {/* Right: Course Syllabus Sidebar */}
        <aside className="lg:col-span-4 rounded-3xl border border-slate-200 bg-white p-4 shadow-xs space-y-3 lg:sticky lg:top-20 max-h-[82vh] flex flex-col">
          <div className="space-y-2.5">
            <div className="font-bold text-sm text-slate-900">
              Nội dung khóa học ({course.moduleCount} chương)
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={sidebarSearch}
                onChange={(e) => setSidebarSearch(e.target.value)}
                placeholder="Tìm bài học..."
                className="w-full rounded-xl border border-slate-200 py-2 pl-8 pr-3 text-xs focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div className="flex flex-wrap gap-1">
              {[
                { id: 'all', label: 'Tất cả' },
                { id: 'video', label: 'Video' },
                { id: 'todo', label: 'Chưa học' },
                { id: 'bookmarked', label: 'Đã lưu' }
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setSidebarFilter(f.id)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold ${
                    sidebarFilter === f.id
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto space-y-2 pr-1">
            {filteredModules.map((mod) => {
              const isExpanded = Boolean(expandedModules[mod.id] || sidebarSearch.trim());
              return (
                <div key={mod.id} className="rounded-2xl border border-slate-200 overflow-hidden">
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedModules((prev) => ({ ...prev, [mod.id]: !prev[mod.id] }))
                    }
                    className="w-full flex items-start justify-between gap-2 bg-slate-50 px-3.5 py-2.5 text-left hover:bg-slate-100"
                  >
                    <div className="min-w-0">
                      {mod.sectionLabel && (
                        <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 truncate">
                          {mod.sectionLabel}
                        </div>
                      )}
                      <div className="text-xs font-bold text-slate-900 leading-snug">{mod.title}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        {mod.completedCount}/{mod.totalCount} xong
                      </div>
                    </div>
                    {isExpanded ? (
                      <ChevronDown className="h-4 w-4 shrink-0 text-slate-400 mt-0.5" />
                    ) : (
                      <ChevronRight className="h-4 w-4 shrink-0 text-slate-400 mt-0.5" />
                    )}
                  </button>

                  {isExpanded && (
                    <div className="divide-y divide-slate-100 bg-white">
                      {mod.lessons.map((lesson) => {
                        const isActive = lesson.id === activeLessonId;
                        return (
                          <button
                            key={lesson.id}
                            type="button"
                            onClick={() => selectLesson(lesson)}
                            className={`w-full flex items-start gap-2.5 px-3.5 py-2.5 text-left transition ${
                              isActive ? 'bg-indigo-50/90' : 'hover:bg-slate-50'
                            }`}
                          >
                            <div className="mt-0.5 shrink-0">
                              {lesson.isCompleted ? (
                                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                              ) : (
                                <ResourceIcon type={lesson.resourceType} className="h-4 w-4" />
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <div
                                className={`text-xs leading-snug ${
                                  isActive
                                    ? 'font-bold text-indigo-800'
                                    : lesson.isCompleted
                                    ? 'text-slate-500'
                                    : 'font-medium text-slate-800'
                                }`}
                              >
                                {lesson.title}
                              </div>
                              <div className="mt-0.5 flex items-center gap-2 text-[10px] text-slate-400">
                                <span className="uppercase">{lesson.resourceType}</span>
                                {lesson.fileSizeBytes > 0 && (
                                  <span>{formatSize(lesson.fileSizeBytes)}</span>
                                )}
                                {lesson.isBookmarked && (
                                  <span className="text-amber-600 font-semibold">★ Đã lưu</span>
                                )}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </aside>
      </div>
    </div>
  );
}
