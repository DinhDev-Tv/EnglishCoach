import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Code2,
  Compass,
  Flame,
  GraduationCap,
  Headphones,
  MessageSquareText,
  Mic,
  PlayCircle,
  PlaySquare,
  Sparkles,
  Target,
  Terminal
} from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function DashboardPage() {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [grammarSummary, setGrammarSummary] = useState(null);
  const [itSummary, setItSummary] = useState(null);
  const [latestSession, setLatestSession] = useState(null);
  const [courses, setCourses] = useState([]);
  const [decks, setDecks] = useState([]);
  const [methods, setMethods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [sRes, dRes, mRes, gRes, cRes, itRes, sessRes] = await Promise.all([
          api.getSummary(),
          api.listDecks(),
          api.listMethods('', true),
          api.listGrammarTopics(),
          api.listCourses(),
          api.getItOverview().catch(() => null),
          api.listTeachingSessions(1).catch(() => null)
        ]);
        if (!active) return;
        setSummary(sRes.summary);
        setDecks(dRes.decks);
        setMethods(mRes.methods.slice(0, 3));
        setGrammarSummary(gRes.summary);
        setCourses(cRes.courses || []);
        setItSummary(itRes?.summary || null);
        setLatestSession(sessRes?.latestSession || null);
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
  }, []);

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="animate-pulse space-y-6">
          <div className="h-36 rounded-3xl bg-slate-200" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-24 rounded-2xl bg-slate-200" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 space-y-8">
      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {/* Hero Banner */}
      <section className="rounded-3xl bg-gradient-to-r from-indigo-600 to-violet-600 p-7 text-white shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
              <Sparkles className="h-3.5 w-3.5" />
              Mục tiêu hôm nay: {user?.dailyGoalMinutes || 25} phút tập trung
            </div>
            <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold">
              Chào {user?.displayName || 'bạn'}, sẵn sàng học phiên ngắn 25 phút chưa?
            </h1>
            <p className="mt-1.5 text-sm text-indigo-100 max-w-2xl">
              Bạn đang có <strong>{summary?.dueToday ?? 0} thẻ</strong> đến hạn ôn lại hôm nay (trong tổng số {summary?.totalCards ?? 0} thẻ).
              {latestSession && (
                <>
                  {' '}
                  · Buổi gần nhất:{' '}
                  <Link to="/session" className="underline font-semibold text-amber-200 hover:text-white">
                    {latestSession.titleVi}
                  </Link>
                </>
              )}
            </p>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              to="/session"
              className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-3 text-sm font-extrabold text-slate-950 shadow-sm hover:bg-amber-300"
            >
              <Sparkles className="h-5 w-5" />
              Tạo buổi học hôm nay
            </Link>
            <Link
              to="/study/due"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-indigo-700 shadow-sm hover:bg-indigo-50"
            >
              <PlayCircle className="h-5 w-5" />
              Ôn ngay ({summary?.dueToday ?? 0} thẻ)
            </Link>
            <Link
              to="/study/review?scope=remembered"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500/25 border border-white/30 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-500/40"
            >
              <CheckCircle2 className="h-4 w-4" />
              Ôn thẻ đã nhớ ({summary?.rememberedCards ?? 0})
            </Link>
            <Link
              to="/methods"
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-500/40 border border-white/25 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-500/60"
            >
              <Compass className="h-4 w-4" />
              Xem phương pháp
            </Link>
          </div>
        </div>
      </section>

      {/* 4 KPI Cards */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Thẻ đến hạn hôm nay</span>
            <Clock className="h-4 w-4 text-amber-500" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-slate-900">{summary?.dueToday ?? 0}</div>
          <div className="mt-1 text-xs text-slate-400">Ưu tiên ôn trước để nhớ lâu</div>
        </div>

        <Link
          to="/study/review?scope=remembered"
          className="group rounded-2xl border border-emerald-200/80 bg-white p-5 shadow-xs hover:border-emerald-400 hover:shadow-md transition"
        >
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Đã đánh dấu ghi nhớ</span>
            <Award className="h-4 w-4 text-emerald-500" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-slate-900">
            {summary?.rememberedCards ?? 0}
            <span className="text-sm font-normal text-slate-400"> / {summary?.totalCards ?? 0}</span>
          </div>
          <div className="mt-1 flex items-center justify-between text-xs">
            <span className="text-slate-400">Vững: {summary?.masteredCards ?? 0} thẻ</span>
            <span className="font-semibold text-emerald-600 group-hover:underline">Ôn lại ngay →</span>
          </div>
        </Link>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Độ chính xác 7 ngày</span>
            <Target className="h-4 w-4 text-indigo-500" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-slate-900">{summary?.accuracy7d ?? 0}%</div>
          <div className="mt-1 text-xs text-slate-400">{summary?.reviewsLast7Days ?? 0} lượt ôn trong tuần</div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Chuỗi ngày học</span>
            <Flame className="h-4 w-4 text-orange-500" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-slate-900">{summary?.streakDays ?? 0} ngày</div>
          <div className="mt-1 text-xs text-slate-400">Quy tắc: Không nghỉ quá 2 ngày</div>
        </div>
      </section>

      {/* Grammar, Listening, Speaking & AI Roleplay Quick-Access Banners */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-indigo-200 bg-white p-5 shadow-xs flex flex-col justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
              <GraduationCap className="h-6 w-6" />
            </span>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Ngữ Pháp 8 Trụ Cột ({grammarSummary?.masteredTopics ?? 0}/{grammarSummary?.totalTopics ?? 28} vững)
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Còn <strong>{grammarSummary?.dueTopics ?? 28} chủ điểm</strong> cần ôn
                {grammarSummary?.activeMistakes > 0
                  ? ` · ${grammarSummary.activeMistakes} lỗi hay sai chờ xử lý.`
                  : ' · Luyện đa dạng & Mastery Loop.'}
              </p>
            </div>
          </div>
          <Link
            to="/grammar"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            Học Ngữ pháp <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="rounded-2xl border border-sky-200 bg-white p-5 shadow-xs flex flex-col justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-sky-50 text-sky-600">
              <Headphones className="h-6 w-6" />
            </span>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Luyện Nghe YouTube (Sub Việt)
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Video TED &amp; TED-Ed theo chủ đề, bật sẵn phụ đề Tiếng Việt &amp; câu hỏi nghe hiểu.
              </p>
            </div>
          </div>
          <Link
            to="/listening"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-sky-700"
          >
            Luyện nghe ngay <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="rounded-2xl border border-rose-200 bg-white p-5 shadow-xs flex flex-col justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
              <Mic className="h-6 w-6" />
            </span>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Luyện Nói &amp; Phát Âm {summary?.speakingAvg7d ? `(${summary.speakingAvg7d}% TB)` : ''}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Chấm điểm từng từ trực tiếp qua micro · {summary?.speakingAttempts7d ?? 0} lượt đọc tuần này.
              </p>
            </div>
          </div>
          <Link
            to="/speaking"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-rose-700"
          >
            Luyện nói ngay <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-xs flex flex-col justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <MessageSquareText className="h-6 w-6" />
            </span>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Giao tiếp AI 1–1 (Roleplay)
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Nhập vai 8 tình huống A1→C1, phao cứu nguy 3 mức &amp; sửa câu tự nhiên kiểu bản xứ.
              </p>
            </div>
          </div>
          <Link
            to="/chat"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700"
          >
            Vào phòng chat AI <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* IT English Studio Feature Banner */}
      <section className="rounded-2xl border border-slate-800 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-5 sm:p-6 text-white shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-cyan-500/20 border border-cyan-400/30 text-cyan-300">
              <Code2 className="h-6 w-6" />
            </span>
            <div>
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                <Terminal className="h-3.5 w-3.5" />
                IT English Studio · Dành riêng cho Dev
              </div>
              <h2 className="mt-1 text-lg font-extrabold">
                Đọc Tài Liệu Kỹ Thuật, Phân Tích Doc AI &amp; Luyện Nghe IT
              </h2>
              <p className="mt-1 text-xs text-slate-300">
                Đã đọc <strong>{itSummary?.completedDocs ?? 0}/{itSummary?.totalDocs ?? 6}</strong> tài liệu chuẩn ·{' '}
                Đã nghe <strong>{itSummary?.completedVideos ?? 0}/{itSummary?.totalVideos ?? 8}</strong> bài CS Sub Việt ·{' '}
                54 thuật ngữ &amp; False Friends IT · Dán README/RFC thật cho AI bóc tách.
              </p>
            </div>
          </div>

          <Link
            to="/it-english"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-500 px-5 py-3 text-xs sm:text-sm font-bold text-slate-950 hover:bg-cyan-400 shrink-0 transition"
          >
            Mở IT English Studio
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* Weak Words (if any) */}
      {summary?.weakCards?.length > 0 && (
        <section className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5">
          <div className="flex items-center justify-between gap-4 mb-3">
            <div className="flex items-center gap-2 font-bold text-amber-900">
              <AlertCircle className="h-5 w-5 text-amber-600" />
              Từ hay quên cần chú ý ({summary.weakCards.length})
            </div>
            <Link to="/study/due" className="text-xs font-semibold text-amber-800 hover:underline">
              Ôn ngay →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {summary.weakCards.slice(0, 6).map((card) => (
              <Link
                key={card.id}
                to={`/decks/${card.deckId}`}
                className="rounded-xl border border-amber-200/80 bg-white px-3.5 py-2.5 hover:border-amber-400 transition"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-sm text-slate-900">{card.term}</span>
                  <span className="text-[11px] font-medium text-rose-600">
                    Quên {card.lapseCount} lần
                  </span>
                </div>
                <div className="text-xs text-slate-600 mt-0.5 truncate">{card.meaningVi}</div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Synced Video Courses Section */}
      {courses.length > 0 && (
        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <PlaySquare className="h-5 w-5 text-indigo-600" />
              Khóa học Video &amp; Thực hành ({courses.length})
            </h2>
            <Link
              to="/courses"
              className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Mở kho khóa học <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {courses.map((course) => (
              <Link
                key={course.id}
                to={`/courses/${course.slug}`}
                className="group rounded-2xl border border-slate-200 bg-white p-4 shadow-xs hover:border-indigo-300 hover:shadow-md transition flex flex-col justify-between"
              >
                <div>
                  <span
                    className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold mb-2 ${
                      course.category === 'English'
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-violet-50 text-violet-700'
                    }`}
                  >
                    {course.category === 'English' ? 'Tiếng Anh' : 'AI & Tech'}
                  </span>
                  <h3 className="text-sm font-bold text-slate-900 group-hover:text-indigo-600 line-clamp-2">
                    {course.title}
                  </h3>
                </div>
                <div className="mt-3">
                  <div className="flex justify-between text-[11px] text-slate-500 mb-1">
                    <span>{course.videoCount} video</span>
                    <span className="font-semibold text-indigo-600">{course.progressPct}%</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-indigo-600"
                      style={{ width: `${course.progressPct}%` }}
                    />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Study Sets Grid */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-indigo-600" />
            Bộ thẻ học gần đây
          </h2>
          <Link
            to="/decks"
            className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
          >
            Xem tất cả ({decks.length}) <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {decks.slice(0, 4).map((deck) => {
            const pct = deck.cardCount > 0 ? Math.round((deck.masteredCount / deck.cardCount) * 100) : 0;
            return (
              <Link
                key={deck.id}
                to={`/decks/${deck.id}`}
                className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:border-indigo-300 hover:shadow-md transition"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5 mb-2">
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                        {deck.category}
                      </span>
                      <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700">
                        {deck.level}
                      </span>
                      {deck.source === 'mcp_teacher' && (
                        <span className="rounded-full bg-violet-50 px-2.5 py-0.5 text-[11px] font-semibold text-violet-700">
                          AI Teacher (MCP)
                        </span>
                      )}
                    </div>
                    <h3 className="text-base font-bold text-slate-900 group-hover:text-indigo-600">
                      {deck.title}
                    </h3>
                  </div>
                  {deck.dueCount > 0 && (
                    <span className="shrink-0 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-800">
                      {deck.dueCount} đến hạn
                    </span>
                  )}
                </div>

                {deck.description && (
                  <p className="mt-1.5 text-xs text-slate-500 line-clamp-2">{deck.description}</p>
                )}

                <div className="mt-4">
                  <div className="mb-1 flex justify-between text-xs text-slate-500">
                    <span>{deck.cardCount} thẻ</span>
                    <span>Thuộc {pct}%</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-emerald-500 transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Active Study Methods Preview */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Compass className="h-5 w-5 text-indigo-600" />
            Phương pháp &amp; Kế hoạch đang áp dụng
          </h2>
          <Link
            to="/methods"
            className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
          >
            Chi tiết &amp; Chỉnh sửa <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {methods.map((m) => (
            <Link
              key={m.id}
              to="/methods"
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:border-indigo-300 transition"
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold uppercase text-indigo-700">
                  {m.category}
                </span>
                <span className="text-xs font-medium text-slate-500">{m.dailyMinutes} phút/ngày</span>
              </div>
              <h3 className="font-bold text-sm text-slate-900">{m.title}</h3>
              <p className="mt-1.5 text-xs text-slate-500 line-clamp-3">{m.summary}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
