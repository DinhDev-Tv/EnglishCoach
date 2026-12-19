import { useState } from 'react';
import {
  AlertCircle,
  BookmarkPlus,
  Bot,
  Check,
  FileCode2,
  Loader2,
  Sparkles,
  Volume2
} from 'lucide-react';
import { api } from '../../api/client';
import { speakEnglish } from '../../utils/speech';

export default function CustomDocAnalyzerTab({
  sampleDocs = [],
  domains = [],
  levels = [],
  hasGeminiKey = false,
  savedTermsMap,
  onSaveTerms,
  onOpenKeyModal
}) {
  const [text, setText] = useState(sampleDocs[0]?.text || '');
  const [domain, setDomain] = useState(sampleDocs[0]?.domain || 'Frontend & UI');
  const [level, setLevel] = useState(sampleDocs[0]?.level || 'B1-B2');
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [quizAnswers, setQuizAnswers] = useState({});

  function applySample(sample) {
    setText(sample.text);
    setDomain(sample.domain || 'General IT');
    setLevel(sample.level || 'B1-B2');
    setError('');
  }

  async function handleAnalyze(e) {
    e.preventDefault();
    if (text.trim().length < 40) {
      setError('Vui lòng dán ít nhất 40 ký tự tài liệu tiếng Anh IT để phân tích.');
      return;
    }

    setAnalyzing(true);
    setError('');
    setQuizAnswers({});
    try {
      const res = await api.analyzeItDoc({ text: text.trim(), domain, level });
      setAnalysis(res.analysis);
    } catch (err) {
      setError(err.message);
    } finally {
      setAnalyzing(false);
    }
  }

  return (
    <div className="space-y-5">
      {/* Input Studio */}
      <form
        onSubmit={handleAnalyze}
        className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-4"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-indigo-600" />
              Dán tài liệu IT thật → Giải nghĩa &amp; Trích từ vựng
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              Dán đoạn README, API docs, Error Stack Trace hoặc blog kỹ thuật bất kỳ.{' '}
              {hasGeminiKey
                ? 'Đang bật Gemini AI để phân tích câu dài & trích từ vựng sát ngữ cảnh.'
                : 'Chưa gán Gemini Key sẽ dùng Bộ phân tích IT Offline (hoặc bấm nút dưới để gắn Key miễn phí).'}
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenKeyModal}
            className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
              hasGeminiKey
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                : 'border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
            }`}
          >
            {hasGeminiKey ? 'Gemini Key đã gắn ✓' : 'Gắn Gemini API Key'}
          </button>
        </div>

        {/* One-Click Sample Snippets */}
        {sampleDocs.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-semibold text-slate-500">Thử nhanh mẫu thật:</span>
            {sampleDocs.map((sample) => (
              <button
                key={sample.id}
                type="button"
                onClick={() => applySample(sample)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-indigo-300 hover:bg-indigo-50"
              >
                <FileCode2 className="h-3.5 w-3.5 text-indigo-600" />
                {sample.label}
              </button>
            ))}
          </div>
        )}

        <textarea
          rows={6}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Paste English documentation, GitHub issue, RFC paragraph, or error message here..."
          className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3.5 font-mono text-xs leading-relaxed text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none"
        />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700"
            >
              {['General IT', ...(domains || [])].map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>

            <select
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700"
            >
              {(levels.length ? levels : ['A2-B1', 'B1', 'B1-B2', 'B2', 'B2-C1']).map((l) => (
                <option key={l} value={l}>
                  Mục tiêu: {l}
                </option>
              ))}
            </select>

            <span className="text-[11px] text-slate-400">{text.length} / 6000 ký tự</span>
          </div>

          <button
            type="submit"
            disabled={analyzing}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white shadow-xs hover:bg-indigo-700 disabled:opacity-60"
          >
            {analyzing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Đang phân tích...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Phân tích tài liệu &amp; Trích từ vựng
              </>
            )}
          </button>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
            {error}
          </div>
        )}
      </form>

      {/* Analysis Output */}
      {analysis && (
        <div className="space-y-5">
          {analysis.fallbackNotice && (
            <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-900 flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 text-amber-600" />
              <span>{analysis.fallbackNotice}</span>
            </div>
          )}

          {/* Executive Summary Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    analysis.engine === 'gemini'
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  <Bot className="h-3.5 w-3.5" />
                  {analysis.engine === 'gemini'
                    ? `Gemini AI (${analysis.model})`
                    : 'Offline IT Parser'}
                </span>
                <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700">
                  Mức độ: {analysis.estimatedLevel}
                </span>
              </div>
            </div>

            <h3 className="text-lg font-extrabold text-slate-900">{analysis.titleSuggestion}</h3>
            <p className="text-sm text-slate-700 leading-relaxed">{analysis.summaryVi}</p>

            {analysis.keyTakeawaysVi?.length > 0 && (
              <ul className="space-y-1.5 rounded-xl bg-slate-50 p-3.5 text-xs text-slate-700">
                {analysis.keyTakeawaysVi.map((tip, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="font-bold text-indigo-600">•</span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Hard Sentence Breakdown */}
          {analysis.hardSentences?.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-3">
              <h3 className="text-base font-bold text-slate-900">
                Giải phẫu câu dài &amp; cấu trúc khó đọc
              </h3>
              <div className="space-y-3">
                {analysis.hardSentences.map((item, idx) => (
                  <div key={idx} className="rounded-xl border border-slate-200 p-4 space-y-2 text-xs">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-semibold text-slate-900 text-sm">{item.originalEn}</p>
                      <button
                        type="button"
                        onClick={() => speakEnglish(item.originalEn)}
                        className="shrink-0 rounded-lg border border-slate-200 p-1.5 text-indigo-600 hover:bg-indigo-50"
                        title="Nghe câu gốc"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    {item.simplifiedEn && item.simplifiedEn !== item.originalEn && (
                      <div className="rounded-lg bg-cyan-50/70 px-3 py-2 text-cyan-950">
                        <strong>Viết đơn giản hơn:</strong> {item.simplifiedEn}
                      </div>
                    )}
                    <div className="rounded-lg bg-slate-50 px-3 py-2 text-slate-700">
                      <strong>Nghĩa Việt:</strong> {item.translationVi}
                    </div>
                    <div className="text-indigo-700 font-medium">💡 {item.readingTipVi}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Extracted Terms */}
          {analysis.terms?.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-bold text-slate-900">
                  Thuật ngữ IT trích xuất ({analysis.terms.length})
                </h3>
                <button
                  type="button"
                  onClick={() =>
                    onSaveTerms(analysis.terms.map((t) => ({ ...t, domain })))
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  <BookmarkPlus className="h-3.5 w-3.5" />
                  Lưu tất cả vào Bộ thẻ IT
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {analysis.terms.map((term, i) => {
                  const saved = Boolean(savedTermsMap[String(term.term || '').toLowerCase()]);
                  return (
                    <div
                      key={`${term.term}-${i}`}
                      className="rounded-xl border border-slate-200 p-3.5 space-y-1.5 text-xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-bold text-sm text-slate-900">{term.term}</div>
                          <div className="text-[11px] font-mono text-slate-500">
                            {term.phonetic} {term.partOfSpeech ? `· ${term.partOfSpeech}` : ''}
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => speakEnglish(term.term)}
                            className="rounded-lg border border-slate-200 p-1.5 text-indigo-600 hover:bg-indigo-50"
                          >
                            <Volume2 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onSaveTerms([{ ...term, domain }])}
                            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold ${
                              saved
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
                            }`}
                          >
                            {saved ? <Check className="h-3 w-3" /> : <BookmarkPlus className="h-3 w-3" />}
                            {saved ? 'Đã lưu' : 'Lưu thẻ'}
                          </button>
                        </div>
                      </div>
                      <p className="font-semibold text-slate-800">{term.meaningVi}</p>
                      {term.falseFriendNoteVi && (
                        <p className="text-rose-700">⚠️ {term.falseFriendNoteVi}</p>
                      )}
                      {term.exampleEn && <p className="text-slate-600 italic">"{term.exampleEn}"</p>}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Self-Check Questions */}
          {analysis.questions?.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-3">
              <h3 className="text-base font-bold text-slate-900">Kiểm tra nhanh nội dung vừa phân tích</h3>
              {analysis.questions.map((q, qIdx) => {
                const chosen = quizAnswers[qIdx];
                const isAnswered = chosen !== undefined;
                return (
                  <div key={qIdx} className="rounded-xl border border-slate-200 p-4 space-y-2 text-xs">
                    <p className="text-sm font-bold text-slate-900">{q.prompt}</p>
                    <div className="grid grid-cols-1 gap-1.5">
                      {(q.options || []).map((opt) => {
                        const cls = !isAnswered
                          ? 'border-slate-200 bg-white hover:border-indigo-300'
                          : opt === q.correctAnswer
                          ? 'border-emerald-400 bg-emerald-50 font-semibold text-emerald-900'
                          : chosen === opt
                          ? 'border-rose-400 bg-rose-50 text-rose-900'
                          : 'border-slate-100 bg-slate-50 text-slate-400';
                        return (
                          <button
                            key={opt}
                            type="button"
                            disabled={isAnswered}
                            onClick={() => setQuizAnswers((p) => ({ ...p, [qIdx]: opt }))}
                            className={`text-left rounded-lg border px-3 py-2 transition ${cls}`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                    {isAnswered && (
                      <p className="rounded-lg bg-indigo-50 px-3 py-2 text-indigo-950">
                        {q.explanationVi}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
