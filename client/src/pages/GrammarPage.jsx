import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Award,
  BookOpenCheck,
  CheckCircle2,
  Clock,
  GraduationCap,
  Layers,
  RefreshCw,
  Shuffle,
  Sparkles,
  Target
} from 'lucide-react';
import { api } from '../api/client';
import GrammarExerciseRunner from '../components/GrammarExerciseRunner';
import TenseTimeline from '../components/TenseTimeline';
import {
  GRAMMAR_PILLARS,
  MINIMAL_CONTRAST_PAIRS,
  PILLAR_BY_ID,
  UNIVERSITY_PRINCIPLES
} from '../constants/grammarPillars';

const TIER_META = {
  1: { label: 'Tầng 1 · Cốt lõi (~80%)', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  2: { label: 'Tầng 2 · Trung cấp B1–B2', cls: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
  3: { label: 'Tầng 3 · Nâng cao B2–C1', cls: 'bg-violet-50 text-violet-700 border-violet-200' }
};

const PRACTICE_MODES = [
  { id: 'tier1', label: 'Tầng 1 (80% giao tiếp)' },
  { id: 'contrast', label: 'Bẫy & Sửa lỗi sai' },
  { id: 'due', label: 'Đến hạn ôn SRS' },
  { id: 'mistakes', label: 'Sổ lỗi hay sai' },
  { id: 'all', label: 'Trộn cả 8 trụ cột' }
];

const QUESTION_TYPES = [
  { id: 'all', label: 'Tất cả 4 dạng' },
  { id: 'choice', label: 'Trắc nghiệm' },
  { id: 'error_fix', label: 'Sửa lỗi sai' },
  { id: 'word_order', label: 'Ghép câu' },
  { id: 'fill_blank', label: 'Điền khuyết' }
];

function masteryBadge(topic) {
  if (topic.masteryLevel >= 3) {
    return { text: 'Đã vững', cls: 'bg-emerald-50 text-emerald-700' };
  }
  if (topic.attempts > 0) {
    return { text: `Đang ôn (${topic.accuracy}%)`, cls: 'bg-amber-50 text-amber-700' };
  }
  return { text: 'Chưa luyện', cls: 'bg-slate-100 text-slate-600' };
}

export default function GrammarPage() {
  const [tab, setTab] = useState('topics'); // 'topics' | 'practice' | 'mistakes' | 'methods'
  const [topics, setTopics] = useState([]);
  const [summary, setSummary] = useState(null);

  const [categoryFilter, setCategoryFilter] = useState('all');
  const [groupFilter, setGroupFilter] = useState('all');
  const [tierFilter, setTierFilter] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Multi-format Mastery Loop practice state
  const [practiceMode, setPracticeMode] = useState('tier1');
  const [practiceCategory, setPracticeCategory] = useState('all');
  const [practiceType, setPracticeType] = useState('all');
  const [exercises, setExercises] = useState([]);
  const [practiceLoading, setPracticeLoading] = useState(false);

  // Personal Mistake Notebook state
  const [mistakes, setMistakes] = useState([]);
  const [mistakesLoading, setMistakesLoading] = useState(false);

  async function loadTopics() {
    setLoading(true);
    setError('');
    try {
      const effectiveGroup = categoryFilter === 'tenses' ? groupFilter : 'all';
      const res = await api.listGrammarTopics({
        category: categoryFilter,
        group: effectiveGroup,
        tier: tierFilter
      });
      setTopics(res.topics || []);
      setSummary(res.summary || null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function loadMistakes() {
    setMistakesLoading(true);
    try {
      const res = await api.listGrammarMistakes();
      setMistakes(res.mistakes || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setMistakesLoading(false);
    }
  }

  useEffect(() => {
    loadTopics();
  }, [categoryFilter, groupFilter, tierFilter]);

  useEffect(() => {
    if (tab === 'mistakes') {
      loadMistakes();
    }
  }, [tab]);

  async function startPractice(
    mode = practiceMode,
    { topicId = null, category = practiceCategory, questionType = practiceType } = {}
  ) {
    setTab('practice');
    setPracticeMode(mode);
    if (category !== undefined) setPracticeCategory(category);
    if (questionType !== undefined) setPracticeType(questionType);
    setPracticeLoading(true);
    setExercises([]);
    try {
      const res = await api.getGrammarPractice({
        mode,
        category: topicId ? '' : category,
        topicId,
        questionType,
        limit: mode === 'mistakes' ? 20 : 10
      });
      setExercises(res.exercises || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setPracticeLoading(false);
    }
  }

  async function handleAnswerSubmit({ topicId, exerciseId, isCorrect }) {
    try {
      await api.submitGrammarAnswer({ topicId, exerciseId, isCorrect });
      const effectiveGroup = categoryFilter === 'tenses' ? groupFilter : 'all';
      const res = await api.listGrammarTopics({
        category: categoryFilter,
        group: effectiveGroup,
        tier: tierFilter
      });
      setTopics(res.topics || []);
      setSummary(res.summary || null);
      if (tab === 'mistakes') {
        loadMistakes();
      }
    } catch {
      // Keep Mastery Loop responsive
    }
  }

  const activeMistakesCount = summary?.activeMistakes ?? 0;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 border border-indigo-200 px-3 py-1 text-xs font-bold text-indigo-700 mb-2">
            <GraduationCap className="h-3.5 w-3.5" />
            Cambridge Grammar Profile · UCLA Interleaving · Mastery Loop
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Học Ngữ Pháp Toàn Diện — 8 Trụ Cột (A1 → C1)
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Không chỉ 12 thì: bao phủ Mạo từ, Modals, Giới từ, Mẫu câu, Điều kiện, Bị động, Tường thuật &amp; Sổ lỗi hay sai.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 shrink-0">
          <button
            type="button"
            onClick={() => startPractice('due', { category: 'all', questionType: 'all' })}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
          >
            <Clock className="h-4 w-4" />
            Ôn nhanh đến hạn (SRS)
          </button>
          <button
            type="button"
            onClick={() =>
              activeMistakesCount > 0
                ? startPractice('mistakes', { category: 'all', questionType: 'all' })
                : startPractice('contrast', { category: 'all', questionType: 'all' })
            }
            className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
              activeMistakesCount > 0
                ? 'border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100'
                : 'border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
            }`}
          >
            <AlertTriangle className="h-4 w-4" />
            {activeMistakesCount > 0
              ? `Ôn Sổ lỗi sai (${activeMistakesCount})`
              : 'Bẫy dễ nhầm & Sửa lỗi'}
          </button>
          <button
            type="button"
            onClick={() => startPractice('tier1', { category: 'all', questionType: 'all' })}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Shuffle className="h-4 w-4 text-indigo-600" />
            Trộn Tầng 1
          </button>
        </div>
      </div>

      {/* 4 KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Tổng chủ điểm (8 trụ cột)</span>
            <Layers className="h-4 w-4 text-indigo-500" />
          </div>
          <div className="mt-1.5 text-2xl font-extrabold text-slate-900">
            {summary?.totalTopics ?? 28} bài
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Đã nắm vững</span>
            <Award className="h-4 w-4 text-emerald-500" />
          </div>
          <div className="mt-1.5 text-2xl font-extrabold text-slate-900">
            {summary?.masteredTopics ?? 0} / {summary?.totalTopics ?? 28}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Cần ôn hôm nay ({summary?.accuracy ?? 0}% đúng)</span>
            <Target className="h-4 w-4 text-amber-500" />
          </div>
          <div className="mt-1.5 text-2xl font-extrabold text-slate-900">
            {summary?.dueTopics ?? 28}
          </div>
        </div>
        <button
          type="button"
          onClick={() => setTab('mistakes')}
          className="text-left rounded-2xl border border-rose-200/80 bg-white p-4 shadow-xs hover:border-rose-400 hover:shadow-md transition"
        >
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Sổ lỗi hay sai</span>
            <AlertTriangle className="h-4 w-4 text-rose-500" />
          </div>
          <div className="mt-1.5 flex items-baseline justify-between">
            <span className="text-2xl font-extrabold text-rose-700">{activeMistakesCount} câu</span>
            <span className="text-xs font-semibold text-rose-600">Xem &amp; Sửa →</span>
          </div>
        </button>
      </div>

      {/* Main Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {[
          { id: 'topics', label: '8 Trụ cột Ngữ pháp' },
          { id: 'practice', label: 'Luyện tập 4 Dạng (Mastery Loop)' },
          {
            id: 'mistakes',
            label: `Sổ lỗi hay sai${activeMistakesCount > 0 ? ` (${activeMistakesCount})` : ''}`
          },
          { id: 'methods', label: '6 Phương pháp Đại học' }
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              setTab(item.id);
              if (item.id === 'practice' && exercises.length === 0) {
                startPractice('tier1');
              }
            }}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
              tab === item.id
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {/* TAB 1: 8 Pillars Grid */}
      {tab === 'topics' && (
        <div className="space-y-5">
          {/* 8-Pillar Selector Pills */}
          <div className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs space-y-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setCategoryFilter('all')}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  categoryFilter === 'all'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                }`}
              >
                Tất cả 8 trụ cột ({summary?.totalTopics ?? topics.length})
              </button>
              {GRAMMAR_PILLARS.map((p) => {
                const stat = summary?.categoryStats?.[p.id];
                const active = categoryFilter === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setCategoryFilter(p.id)}
                    title={p.desc}
                    className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                      active
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200/70'
                    }`}
                  >
                    {p.shortLabel}
                    {stat ? ` (${stat.mastered}/${stat.total})` : ''}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1 border-t border-slate-100">
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 0, label: 'Tất cả tầng' },
                  { id: 1, label: 'Tầng 1: Cốt lõi 80%' },
                  { id: 2, label: 'Tầng 2: Trung cấp' },
                  { id: 3, label: 'Tầng 3: Nâng cao' }
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTierFilter(t.id)}
                    className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${
                      tierFilter === t.id
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-50 border border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {categoryFilter === 'tenses' && (
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { id: 'all', label: 'Mọi mốc' },
                    { id: 'present', label: 'Hiện tại' },
                    { id: 'past', label: 'Quá khứ' },
                    { id: 'future', label: 'Tương lai' }
                  ].map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => setGroupFilter(g.id)}
                      className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${
                        groupFilter === g.id
                          ? 'bg-indigo-600 text-white'
                          : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {g.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {categoryFilter !== 'all' && PILLAR_BY_ID[categoryFilter] && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-indigo-200/80 bg-indigo-50/50 px-4 py-3 text-xs">
              <div>
                <span className="font-bold text-indigo-900">
                  {PILLAR_BY_ID[categoryFilter].label}:{' '}
                </span>
                <span className="text-indigo-800">{PILLAR_BY_ID[categoryFilter].desc}</span>
              </div>
              <button
                type="button"
                onClick={() =>
                  startPractice('category', { category: categoryFilter, questionType: 'all' })
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-1.5 font-bold text-white hover:bg-indigo-700"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Luyện riêng trụ cột này
              </button>
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="h-60 rounded-2xl bg-slate-200 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {topics.map((topic) => {
                const tier = TIER_META[topic.priorityTier] || TIER_META[1];
                const pillar = PILLAR_BY_ID[topic.category] || PILLAR_BY_ID.tenses;
                const badge = masteryBadge(topic);
                const isTense = topic.category === 'tenses';
                return (
                  <div
                    key={topic.id}
                    className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:border-indigo-300 hover:shadow-md transition"
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-1.5 mb-2.5">
                        <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${pillar.badgeCls}`}>
                          {pillar.shortLabel}
                        </span>
                        <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${badge.cls}`}>
                          {badge.text}
                        </span>
                      </div>

                      <Link to={`/grammar/${topic.slug}`} className="group block">
                        <h3 className="text-lg font-extrabold text-slate-900 group-hover:text-indigo-600">
                          {topic.titleEn}
                        </h3>
                        <div className="text-xs font-semibold text-indigo-600">
                          {topic.titleVi} · {topic.level}
                        </div>
                      </Link>

                      <p className="mt-2 text-xs text-slate-600 line-clamp-2">{topic.summary}</p>

                      {isTense ? (
                        <div className="mt-3 rounded-xl bg-slate-50 px-3 py-2 border border-slate-100">
                          <TenseTimeline variant={topic.timelineVisual} compact />
                        </div>
                      ) : (
                        <div className="mt-3 rounded-xl bg-slate-50 px-3 py-2 border border-slate-100 flex items-center justify-between text-[11px]">
                          <span className={`rounded-full border px-2 py-0.5 font-semibold ${tier.cls}`}>
                            {tier.label}
                          </span>
                          <span className="font-mono text-slate-500">4 dạng bài</span>
                        </div>
                      )}

                      <div className="mt-3 rounded-lg bg-indigo-50/60 px-2.5 py-1.5 font-mono text-[11px] text-indigo-900 truncate">
                        {isTense ? `(+) ${topic.formulaPositive}` : topic.formulaPositive}
                      </div>
                    </div>

                    <div className="mt-4 flex gap-2">
                      <Link
                        to={`/grammar/${topic.slug}`}
                        className="flex-1 rounded-xl bg-indigo-600 py-2 text-center text-xs font-semibold text-white hover:bg-indigo-700"
                      >
                        Học &amp; Thực hành
                      </Link>
                      <button
                        type="button"
                        onClick={() =>
                          startPractice('topic', { topicId: topic.id, questionType: 'all' })
                        }
                        className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        Làm bài ({topic.exerciseCount})
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: Multi-format Mastery Loop Practice */}
      {tab === 'practice' && (
        <div className="mx-auto max-w-3xl space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {PRACTICE_MODES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => startPractice(m.id)}
                    className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${
                      practiceMode === m.id
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => startPractice(practiceMode)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline"
              >
                <RefreshCw className="h-3.5 w-3.5" /> Đổi bộ câu hỏi
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
              <span className="text-[11px] font-bold text-slate-500">Dạng bài:</span>
              {QUESTION_TYPES.map((qt) => (
                <button
                  key={qt.id}
                  type="button"
                  onClick={() => startPractice(practiceMode, { questionType: qt.id })}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                    practiceType === qt.id
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-50 border border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {qt.label}
                </button>
              ))}
            </div>
          </div>

          {practiceLoading ? (
            <div className="h-72 rounded-3xl bg-slate-200 animate-pulse" />
          ) : exercises.length === 0 ? (
            <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center space-y-3">
              <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-500" />
              <div className="text-sm font-bold text-slate-800">
                {practiceMode === 'mistakes'
                  ? 'Tuyệt vời! Bạn chưa có câu nào đang tồn đọng trong Sổ lỗi hay sai.'
                  : 'Không tìm thấy câu hỏi phù hợp với bộ lọc này.'}
              </div>
              <button
                type="button"
                onClick={() => startPractice('tier1', { category: 'all', questionType: 'all' })}
                className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700"
              >
                Chuyển sang Luyện trộn Tầng 1
              </button>
            </div>
          ) : (
            <GrammarExerciseRunner
              exercises={exercises}
              onAnswerSubmit={handleAnswerSubmit}
              onRestartRequest={() => startPractice(practiceMode)}
              onBackToTopics={{ label: 'Xem 8 Trụ cột Ngữ pháp', onClick: () => setTab('topics') }}
            />
          )}
        </div>
      )}

      {/* TAB 3: Personal Mistake Notebook */}
      {tab === 'mistakes' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50/60 p-5">
            <div>
              <h2 className="text-base font-bold text-rose-950 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-rose-600" />
                Sổ Lỗi Hay Sai (Adaptive Mistake Notebook)
              </h2>
              <p className="mt-1 text-xs text-rose-900">
                Mỗi câu làm sai tự động lưu vào đây. Bạn cần làm đúng lại <strong>2 lần liên tiếp</strong> thì hệ thống mới tự gỡ khỏi sổ lỗi!
              </p>
            </div>
            {mistakes.length > 0 && (
              <button
                type="button"
                onClick={() => startPractice('mistakes', { category: 'all', questionType: 'all' })}
                className="shrink-0 inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-rose-700"
              >
                <Shuffle className="h-4 w-4" />
                Luyện lại toàn bộ ({mistakes.length} câu)
              </button>
            )}
          </div>

          {mistakesLoading ? (
            <div className="h-40 rounded-2xl bg-slate-200 animate-pulse" />
          ) : mistakes.length === 0 ? (
            <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center space-y-2">
              <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-500" />
              <div className="text-base font-bold text-slate-900">
                Sổ lỗi đang sạch sẽ (0 câu tồn đọng)!
              </div>
              <p className="text-xs text-slate-500">
                Hãy luyện ở tab &ldquo;Luyện tập 4 Dạng&rdquo; hoặc làm bài trong từng chủ điểm để kiểm tra phản xạ nhé.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {mistakes.map((m) => (
                <div
                  key={m.mistakeId}
                  className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
                      <span className="rounded-full bg-rose-100 text-rose-700 px-2.5 py-0.5">
                        Sai {m.wrongCount} lần
                      </span>
                      <span className="rounded-full bg-emerald-50 text-emerald-700 px-2.5 py-0.5">
                        Chuỗi sửa đúng: {m.resolvedStreak}/2
                      </span>
                      <span className="rounded-full bg-slate-100 text-slate-700 px-2.5 py-0.5">
                        {m.topicTitleEn}
                      </span>
                    </div>
                    <div className="text-sm font-bold text-slate-900">{m.prompt}</div>
                    <div className="text-xs text-slate-600">
                      Đáp án chuẩn: <strong className="text-emerald-700">{m.correctAnswer}</strong> — {m.explanationVi}
                    </div>
                  </div>
                  <Link
                    to={`/grammar/${m.topicSlug}`}
                    className="shrink-0 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-100 text-center"
                  >
                    Xem lại bài học
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: 6 University Evidence-Based Methods */}
      {tab === 'methods' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-5">
            <h2 className="text-base font-bold text-indigo-950 flex items-center gap-2">
              <BookOpenCheck className="h-5 w-5 text-indigo-600" />
              Tại sao 6 nguyên lý này giúp nhớ ngữ pháp &amp; bật ra khi nói?
            </h2>
            <p className="mt-1.5 text-sm text-indigo-900 leading-relaxed">
              Thay vì đọc thuộc công thức khô khan rồi quên sạch khi giao tiếp, phần mềm kết hợp <strong>Noticing (thấy ngữ cảnh trước) → Luyện trộn 4 dạng Output (Trắc nghiệm, Sửa lỗi, Ghép câu, Điền khuyết) → Đọc to thành tiếng → Mastery Loop + Sổ lỗi SRS</strong>.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {UNIVERSITY_PRINCIPLES.map((item) => (
              <div key={item.name} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <div className="text-[11px] font-bold uppercase tracking-wide text-indigo-600">{item.uni}</div>
                <h3 className="mt-1.5 text-base font-bold text-slate-900">{item.name}</h3>
                <p className="mt-2 text-xs text-slate-600 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h3 className="text-base font-bold text-slate-900 mb-4">
              7 cặp bẫy ngữ pháp người Việt hay nhầm nhất (Interleaving Minimal Pairs)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {MINIMAL_CONTRAST_PAIRS.map((p) => (
                <div key={p.pair} className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2">
                  <div className="font-bold text-sm text-indigo-700">{p.pair}</div>
                  <div className="text-xs text-slate-600">{p.rule}</div>
                  <div className="text-xs text-slate-800 bg-white rounded-lg px-3 py-2 border border-slate-100">
                    <div>• {p.exA}</div>
                    <div className="mt-1">• {p.exB}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
