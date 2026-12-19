import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  FileText,
  Film,
  Layers,
  PlayCircle,
  Search
} from 'lucide-react';
import { api } from '../api/client';

const CATEGORIES = [
  { id: 'all', label: 'Tất cả khóa học' },
  { id: 'English', label: 'Tiếng Anh' },
  { id: 'Tech & AI', label: 'AI & Công nghệ' }
];

export default function CoursesPage() {
  const [courses, setCourses] = useState([]);
  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      try {
        const res = await api.listCourses(category, search);
        if (active) setCourses(res.courses);
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }, 120);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [category, search]);

  const totalVideos = courses.reduce((s, c) => s + c.videoCount, 0);
  const totalDocs = courses.reduce((s, c) => s + c.docCount, 0);
  const totalCompleted = courses.reduce((s, c) => s + c.completedLessons, 0);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Kho Khóa Học &amp; Thực Hành
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Theo dõi video bài giảng, xem PDF bài tập ngay trong ứng dụng, lưu ghi chú và đánh dấu tiến độ từng ngày.
          </p>
        </div>
      </div>

      {/* 4 KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Khóa học đã đồng bộ</span>
            <Layers className="h-4 w-4 text-indigo-500" />
          </div>
          <div className="mt-1.5 text-2xl font-extrabold text-slate-900">{courses.length}</div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Video bài giảng</span>
            <Film className="h-4 w-4 text-rose-500" />
          </div>
          <div className="mt-1.5 text-2xl font-extrabold text-slate-900">{totalVideos}</div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Tài liệu &amp; PDF</span>
            <FileText className="h-4 w-4 text-amber-500" />
          </div>
          <div className="mt-1.5 text-2xl font-extrabold text-slate-900">{totalDocs}</div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Bài đã hoàn thành</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          </div>
          <div className="mt-1.5 text-2xl font-extrabold text-slate-900">{totalCompleted}</div>
        </div>
      </div>

      {/* Search & Category Tabs */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm khóa học hoặc giảng viên..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCategory(c.id)}
              className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                category === c.id
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {c.label}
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-60 rounded-3xl bg-slate-200 animate-pulse" />
          ))}
        </div>
      ) : courses.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          Chưa có khóa học nào phù hợp.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {courses.map((course) => {
            const isEnglish = course.category === 'English';
            return (
              <div
                key={course.id}
                className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-xs hover:border-indigo-300 hover:shadow-md transition"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`rounded-full px-3 py-0.5 text-[11px] font-bold ${
                          isEnglish
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-violet-50 text-violet-700'
                        }`}
                      >
                        {isEnglish ? 'Tiếng Anh' : 'AI & Công nghệ'}
                      </span>
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                        {course.level}
                      </span>
                    </div>
                    {course.instructor && (
                      <span className="text-xs font-medium text-slate-500">{course.instructor}</span>
                    )}
                  </div>

                  <Link to={`/courses/${course.slug}`} className="group block">
                    <h2 className="text-lg font-extrabold text-slate-900 group-hover:text-indigo-600">
                      {course.title}
                    </h2>
                  </Link>
                  {course.description && (
                    <p className="mt-1.5 text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {course.description}
                    </p>
                  )}

                  <div className="mt-4 flex flex-wrap gap-3 text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1">
                      <BookOpen className="h-3.5 w-3.5 text-indigo-500" />
                      {course.moduleCount} chương
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Film className="h-3.5 w-3.5 text-rose-500" />
                      {course.videoCount} video
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <FileText className="h-3.5 w-3.5 text-amber-500" />
                      {course.docCount} tài liệu
                    </span>
                  </div>
                </div>

                <div className="mt-5 space-y-3">
                  <div>
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-500">
                        Đã học {course.completedLessons} / {course.totalLessons} mục
                      </span>
                      <span className="font-bold text-indigo-600">{course.progressPct}%</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-indigo-600 transition-all"
                        style={{ width: `${course.progressPct}%` }}
                      />
                    </div>
                  </div>

                  {course.nextLesson && (
                    <div className="rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-600 truncate">
                      <span className="font-semibold text-slate-800">Tiếp theo: </span>
                      {course.nextLesson.title}
                    </div>
                  )}

                  <Link
                    to={`/courses/${course.slug}`}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                  >
                    <PlayCircle className="h-4 w-4" />
                    {course.completedLessons > 0 ? 'Tiếp tục học' : 'Vào học ngay'}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
