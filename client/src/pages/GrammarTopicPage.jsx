import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import {
  AlertTriangle,
  ArrowLeft,
  Eye,
  Lightbulb,
  Sparkles
} from 'lucide-react';
import { api } from '../api/client';
import GrammarExerciseRunner from '../components/GrammarExerciseRunner';
import GrammarSpeechDrill from '../components/GrammarSpeechDrill';
import TenseTimeline from '../components/TenseTimeline';
import { PILLAR_BY_ID } from '../constants/grammarPillars';

export default function GrammarTopicPage() {
  const { slug } = useParams();
  const [topic, setTopic] = useState(null);
  const [exercises, setExercises] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [ratingSaved, setRatingSaved] = useState('');

  async function load() {
    setLoading(true);
    setError('');
    setRatingSaved('');
    try {
      const res = await api.getGrammarTopic(slug);
      setTopic(res.topic);
      setExercises(res.exercises || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [slug]);

  async function handleAnswerSubmit({ topicId, exerciseId, isCorrect }) {
    try {
      const res = await api.submitGrammarAnswer({ topicId, exerciseId, isCorrect });
      if (res.progress) setTopic(res.progress);
    } catch {
      // Keep practice flow uninterrupted
    }
  }

  async function handleRate(rating, label) {
    if (!topic) return;
    const res = await api.rateGrammarTopic(topic.id, rating);
    if (res.progress) setTopic(res.progress);
    setRatingSaved(`Đã hẹn lịch ôn (${label})`);
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10">
        <div className="h-56 rounded-3xl bg-slate-200 animate-pulse" />
      </div>
    );
  }

  if (error || !topic) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10">
        <Link to="/grammar" className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600">
          <ArrowLeft className="h-4 w-4" /> Quay lại Ngữ pháp
        </Link>
        <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error || 'Không tìm thấy chủ điểm ngữ pháp.'}
        </div>
      </div>
    );
  }

  const signals = (topic.signalWords || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const pillar = PILLAR_BY_ID[topic.category] || PILLAR_BY_ID.tenses;
  const isTense = topic.category === 'tenses';
  const noticingExample = topic.examples?.[0] || null;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 space-y-6">
      <Link to="/grammar" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-indigo-600">
        <ArrowLeft className="h-4 w-4" /> Quay lại 8 Trụ cột Ngữ pháp
      </Link>

      {/* Hero + Noticing First */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-5">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className={`rounded-full border px-3 py-0.5 text-xs font-bold ${pillar.badgeCls}`}>
              {pillar.label}
            </span>
            <span className="rounded-full bg-indigo-50 px-3 py-0.5 text-xs font-semibold text-indigo-700">
              Tầng ưu tiên {topic.priorityTier}
            </span>
            <span className="rounded-full bg-slate-100 px-3 py-0.5 text-xs font-semibold text-slate-700">
              {topic.level}
            </span>
            {topic.attempts > 0 && (
              <span className="rounded-full bg-emerald-50 px-3 py-0.5 text-xs font-semibold text-emerald-700">
                Đúng {topic.accuracy}% ({topic.correctCount}/{topic.attempts})
              </span>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            {topic.titleEn} <span className="text-indigo-600 font-bold">({topic.titleVi})</span>
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">{topic.summary}</p>
        </div>

        {/* Guided Discovery (Noticing — 30 giây trước khi nhìn công thức) */}
        {noticingExample && (
          <div className="rounded-2xl border border-sky-200 bg-sky-50/70 p-4 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-sky-900">
              <Eye className="h-4 w-4 text-sky-600" />
              Bước 1 · Noticing (30 giây quan sát ngữ cảnh trước khi nhớ công thức):
            </div>
            <div className="text-sm sm:text-base font-bold text-slate-900">
              “{noticingExample.en}”
            </div>
            <div className="text-xs text-slate-600">
              → {noticingExample.vi} {noticingExample.context ? `(${noticingExample.context})` : ''}
            </div>
            <GrammarSpeechDrill targetText={noticingExample.en} />
          </div>
        )}

        {isTense && (
          <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
              Trục thời gian trực quan
            </div>
            <TenseTimeline variant={topic.timelineVisual} />
          </div>
        )}

        {/* 3 Formulas / Structural Patterns */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-3.5">
            <div className="text-xs font-bold text-emerald-800">
              {isTense ? '(+) Khẳng định' : 'Cấu trúc chuẩn'}
            </div>
            <div className="mt-1 font-mono text-xs text-slate-800">{topic.formulaPositive}</div>
          </div>
          <div className="rounded-2xl border border-rose-200 bg-rose-50/50 p-3.5">
            <div className="text-xs font-bold text-rose-800">
              {isTense ? '(-) Phủ định' : 'Biến thể / Phủ định'}
            </div>
            <div className="mt-1 font-mono text-xs text-slate-800">{topic.formulaNegative}</div>
          </div>
          <div className="rounded-2xl border border-indigo-200 bg-indigo-50/50 p-3.5">
            <div className="text-xs font-bold text-indigo-800">
              {isTense ? '(?) Nghi vấn' : 'Câu hỏi & Mẫu giao tiếp'}
            </div>
            <div className="mt-1 font-mono text-xs text-slate-800">{topic.formulaQuestion}</div>
          </div>
        </div>
      </section>

      {/* Usage & Signal Words */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <h2 className="text-lg font-bold text-slate-900">Cách dùng trong giao tiếp thực tế</h2>
        <div className="markdown-coach text-sm">
          <ReactMarkdown>{topic.usageMarkdown}</ReactMarkdown>
        </div>

        {signals.length > 0 && (
          <div className="pt-2">
            <div className="text-xs font-bold text-slate-500 mb-2">Dấu hiệu &amp; Từ khóa nhận biết:</div>
            <div className="flex flex-wrap gap-1.5">
              {signals.map((sig) => (
                <span key={sig} className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                  {sig}
                </span>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Daily Life Examples + Inline Speaking Pattern Output */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs space-y-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Ví dụ đời sống &amp; Luyện nói phản xạ</h2>
          <p className="text-xs text-slate-500">
            Nghe mẫu rồi bấm &ldquo;Đọc to&rdquo; để biến ngữ pháp thành phản xạ nói tự nhiên.
          </p>
        </div>
        <div className="space-y-3">
          {topic.examples.map((ex, i) => (
            <div
              key={i}
              className="rounded-2xl border border-slate-100 bg-slate-50 p-4 space-y-2.5"
            >
              <div>
                {ex.context && (
                  <span className="inline-block rounded-md bg-indigo-100 px-2 py-0.5 text-[11px] font-semibold text-indigo-700 mb-1.5">
                    {ex.context}
                  </span>
                )}
                <div className="text-sm font-semibold text-slate-900">“{ex.en}”</div>
                <div className="mt-0.5 text-xs text-slate-600">→ {ex.vi}</div>
              </div>
              <GrammarSpeechDrill targetText={ex.en} />
            </div>
          ))}
        </div>
      </section>

      {/* Common Mistakes & Tip */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {topic.commonMistakesMarkdown && (
          <div className="rounded-3xl border border-rose-200 bg-rose-50/40 p-6 space-y-2">
            <h3 className="text-sm font-bold text-rose-900 flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-rose-600" />
              Lỗi người Việt hay sai &amp; Phân biệt
            </h3>
            <div className="markdown-coach text-xs">
              <ReactMarkdown>{topic.commonMistakesMarkdown}</ReactMarkdown>
            </div>
          </div>
        )}

        {topic.reviewMethodTip && (
          <div className="rounded-3xl border border-amber-200 bg-amber-50/60 p-6 space-y-2">
            <h3 className="text-sm font-bold text-amber-900 flex items-center gap-2">
              <Lightbulb className="h-4 w-4 text-amber-600" />
              Mẹo tự ôn không quên
            </h3>
            <p className="text-xs text-amber-950 leading-relaxed">{topic.reviewMethodTip}</p>
          </div>
        )}
      </section>

      {/* Multi-format Mastery Loop Practice */}
      {exercises.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-indigo-600" />
              Thực hành 4 dạng bài (Mastery Loop — Đúng 100% mới qua vòng)
            </h2>
          </div>
          <GrammarExerciseRunner
            exercises={exercises}
            compact
            onAnswerSubmit={handleAnswerSubmit}
            onRestartRequest={load}
          />
        </section>
      )}

      {/* SRS Manual Rating */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Đánh giá mức độ nắm vững chủ điểm này (SRS)</h3>
            <p className="text-xs text-slate-500">Chọn mức tự tin để hệ thống hẹn ngày nhắc ôn lại.</p>
          </div>
          {ratingSaved && (
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
              {ratingSaved}
            </span>
          )}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {[
            { r: 1, title: 'Chưa nhớ (15p)', cls: 'border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100' },
            { r: 2, title: 'Hơi lấn cấn (1d)', cls: 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100' },
            { r: 3, title: 'Đã hiểu rõ (3d)', cls: 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100' },
            { r: 4, title: 'Rất vững (7d)', cls: 'border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100' }
          ].map((b) => (
            <button
              key={b.r}
              type="button"
              onClick={() => handleRate(b.r, b.title)}
              className={`rounded-xl border px-3 py-2.5 text-xs font-bold transition ${b.cls}`}
            >
              {b.title}
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
