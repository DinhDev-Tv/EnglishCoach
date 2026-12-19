import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookmarkPlus,
  BookOpenCheck,
  Check,
  CheckCircle2,
  Clock,
  Code2,
  Eye,
  EyeOff,
  FileText,
  Lightbulb,
  Search,
  Sparkles,
  Volume2
} from 'lucide-react';
import { api } from '../../api/client';
import { speakEnglish, speakSlow } from '../../utils/speech';
import StressGuidePanel from '../StressGuidePanel';

function escapeRegExp(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function HighlightedDocText({ text, highlightTerms = [], activeTerm, onSelectTerm }) {
  if (!text) return null;
  const cleaned = (highlightTerms || []).filter(Boolean).sort((a, b) => b.length - a.length);
  if (cleaned.length === 0) {
    return <span>{text}</span>;
  }

  const pattern = new RegExp(`(${cleaned.map(escapeRegExp).join('|')})`, 'gi');
  const parts = String(text).split(pattern);

  return (
    <>
      {parts.map((part, idx) => {
        const matched = cleaned.find((t) => t.toLowerCase() === part.toLowerCase());
        if (!matched) return <span key={idx}>{part}</span>;
        const isActive = activeTerm?.toLowerCase() === matched.toLowerCase();
        return (
          <button
            key={idx}
            type="button"
            onClick={() => onSelectTerm(matched)}
            className={`mx-0.5 inline rounded-md px-1.5 py-0.5 font-semibold transition cursor-pointer ${
              isActive
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-indigo-50 text-indigo-700 underline decoration-indigo-300 decoration-dashed underline-offset-4 hover:bg-indigo-100'
            }`}
          >
            {part}
          </button>
        );
      })}
    </>
  );
}

export default function TechReadingTab({
  documents,
  domains,
  levels,
  savedTermsMap,
  onSaveTerms,
  onDocumentUpdated
}) {
  const [domainFilter, setDomainFilter] = useState('all');
  const [levelFilter, setLevelFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [selectedSlug, setSelectedSlug] = useState(documents[0]?.slug || '');
  const [bilingualAll, setBilingualAll] = useState(false);
  const [revealedParaIds, setRevealedParaIds] = useState({});
  const [inspectedTerm, setInspectedTerm] = useState(null);

  // Quiz & notes state
  const [answers, setAnswers] = useState({});
  const [notesDraft, setNotesDraft] = useState('');
  const [savingProgress, setSavingProgress] = useState(false);

  const filteredDocs = useMemo(() => {
    return (documents || []).filter((doc) => {
      if (domainFilter !== 'all' && doc.domain !== domainFilter) return false;
      if (levelFilter !== 'all' && !doc.level.toUpperCase().includes(levelFilter.toUpperCase())) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const match =
          doc.titleEn.toLowerCase().includes(q) ||
          doc.titleVi.toLowerCase().includes(q) ||
          doc.summaryVi.toLowerCase().includes(q) ||
          (doc.terms || []).some((t) => String(t.term || '').toLowerCase().includes(q));
        if (!match) return false;
      }
      return true;
    });
  }, [documents, domainFilter, levelFilter, search]);

  const activeDoc = useMemo(() => {
    return (
      filteredDocs.find((d) => d.slug === selectedSlug) ||
      filteredDocs[0] ||
      documents[0] ||
      null
    );
  }, [filteredDocs, documents, selectedSlug]);

  useEffect(() => {
    if (!activeDoc) return;
    setSelectedSlug(activeDoc.slug);
    setAnswers({});
    setRevealedParaIds({});
    setNotesDraft(activeDoc.savedNotes || '');
    setInspectedTerm(activeDoc.terms?.[0] || null);
  }, [activeDoc?.id]);

  function handleInspectTermName(termName) {
    if (!activeDoc) return;
    const found =
      (activeDoc.terms || []).find((t) => t.term.toLowerCase() === termName.toLowerCase()) ||
      (activeDoc.terms || []).find((t) => t.term.toLowerCase().includes(termName.toLowerCase()));
    if (found) {
      setInspectedTerm(found);
    }
  }

  async function handleSelectAnswer(qIdx, option) {
    if (!activeDoc || answers[qIdx] !== undefined) return;
    const nextAnswers = { ...answers, [qIdx]: option };
    setAnswers(nextAnswers);

    const totalQuestions = (activeDoc.questions || []).length;
    if (Object.keys(nextAnswers).length === totalQuestions && totalQuestions > 0) {
      const correctCount = activeDoc.questions.reduce(
        (acc, q, idx) => acc + (nextAnswers[idx] === q.correctAnswer ? 1 : 0),
        0
      );
      const quizScore = Math.round((correctCount / totalQuestions) * 100);
      try {
        setSavingProgress(true);
        const res = await api.updateItDocProgress(activeDoc.id, {
          completed: true,
          quizScore,
          incrementRead: true,
          savedNotes: notesDraft
        });
        onDocumentUpdated(res.document, res.summary);
      } finally {
        setSavingProgress(false);
      }
    }
  }

  async function handleToggleComplete() {
    if (!activeDoc) return;
    try {
      setSavingProgress(true);
      const res = await api.updateItDocProgress(activeDoc.id, {
        completed: !activeDoc.completed,
        incrementRead: !activeDoc.completed,
        savedNotes: notesDraft
      });
      onDocumentUpdated(res.document, res.summary);
    } finally {
      setSavingProgress(false);
    }
  }

  async function handleSaveNotes() {
    if (!activeDoc) return;
    try {
      setSavingProgress(true);
      const res = await api.updateItDocProgress(activeDoc.id, {
        savedNotes: notesDraft
      });
      onDocumentUpdated(res.document, res.summary);
    } finally {
      setSavingProgress(false);
    }
  }

  const totalQ = activeDoc?.questions?.length || 0;
  const answeredCount = Object.keys(answers).length;
  const correctCount = activeDoc
    ? (activeDoc.questions || []).reduce(
        (acc, q, idx) => acc + (answers[idx] === q.correctAnswer ? 1 : 0),
        0
      )
    : 0;

  return (
    <div className="space-y-5">
      {/* Filter Toolbar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-3">
        <div className="flex flex-col md:flex-row md:items-center gap-3">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm tài liệu theo chủ đề (API, PR review, 502, SQL index, JWT, Cache)..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2 text-sm text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {['all', ...(levels || [])].map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setLevelFilter(lvl)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                  levelFilter === lvl
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {lvl === 'all' ? 'Mọi trình độ' : lvl}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {['all', ...(domains || [])].map((dom) => (
            <button
              key={dom}
              type="button"
              onClick={() => setDomainFilter(dom)}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                domainFilter === dom
                  ? 'bg-indigo-600 text-white'
                  : 'bg-indigo-50/70 text-indigo-700 hover:bg-indigo-100'
              }`}
            >
              {dom === 'all' ? 'Tất cả mảng IT' : dom}
            </button>
          ))}
        </div>
      </div>

      {/* Main 2-column Reader */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left List */}
        <aside className="lg:col-span-4 space-y-2.5">
          {filteredDocs.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
              Không có tài liệu nào khớp bộ lọc hiện tại.
            </div>
          ) : (
            filteredDocs.map((doc) => {
              const selected = activeDoc?.slug === doc.slug;
              return (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => setSelectedSlug(doc.slug)}
                  className={`w-full text-left rounded-2xl border p-4 transition ${
                    selected
                      ? 'border-indigo-500 bg-indigo-50/60 shadow-xs'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-slate-700">
                      {doc.docType} · {doc.level}
                    </span>
                    {doc.completed ? (
                      <span className="inline-flex items-center gap-1 text-emerald-700">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {doc.quizScore > 0 ? `${doc.quizScore}%` : 'Đã đọc'}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-slate-400">
                        <Clock className="h-3.5 w-3.5" />
                        {doc.estimatedMinutes}p
                      </span>
                    )}
                  </div>
                  <h3 className="mt-2 text-sm font-bold text-slate-900 leading-snug">{doc.titleEn}</h3>
                  <p className="mt-1 text-xs text-slate-600 line-clamp-2">{doc.titleVi}</p>
                  <div className="mt-2 text-[11px] font-medium text-indigo-700">{doc.domain}</div>
                </button>
              );
            })
          )}
        </aside>

        {/* Right Reader Studio */}
        {activeDoc && (
          <section className="lg:col-span-8 space-y-5">
            {/* Document Header Card */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                    <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-indigo-800">
                      {activeDoc.domain}
                    </span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-slate-700">
                      {activeDoc.docType}
                    </span>
                    <span className="rounded-full bg-cyan-50 px-2.5 py-0.5 text-cyan-800">
                      CEFR {activeDoc.level}
                    </span>
                  </div>
                  <h2 className="mt-2.5 text-xl font-extrabold text-slate-900">{activeDoc.titleEn}</h2>
                  <p className="mt-1 text-sm font-medium text-slate-600">{activeDoc.titleVi}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setBilingualAll((v) => !v)}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                      bilingualAll
                        ? 'border-indigo-300 bg-indigo-600 text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {bilingualAll ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    {bilingualAll ? 'Ẩn dịch tiếng Việt' : 'Dịch song ngữ toàn bài'}
                  </button>
                  <button
                    type="button"
                    disabled={savingProgress}
                    onClick={handleToggleComplete}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                      activeDoc.completed
                        ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                        : 'bg-slate-900 text-white hover:bg-slate-800'
                    }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {activeDoc.completed ? 'Đã hoàn thành' : 'Đánh dấu đã đọc'}
                  </button>
                </div>
              </div>

              <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs text-amber-950 flex items-start gap-2.5">
                <Lightbulb className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
                <div>
                  <span className="font-bold">Chiến lược đọc tài liệu này: </span>
                  {activeDoc.readingStrategyVi}
                </div>
              </div>
            </div>

            {/* Interactive Term Inspector Card */}
            {inspectedTerm && (
              <div className="rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50/80 via-white to-cyan-50/50 p-5 shadow-xs space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-indigo-700">
                      <Sparkles className="h-3.5 w-3.5" />
                      Bấm từ tô màu trong bài để soi nhanh
                    </div>
                    <div className="mt-1 flex flex-wrap items-baseline gap-2.5">
                      <h3 className="text-lg font-extrabold text-slate-900">{inspectedTerm.term}</h3>
                      {inspectedTerm.phonetic && (
                        <span className="font-mono text-xs text-slate-500">{inspectedTerm.phonetic}</span>
                      )}
                      {inspectedTerm.partOfSpeech && (
                        <span className="rounded-md bg-white px-2 py-0.5 text-[11px] font-semibold text-indigo-700 border border-indigo-100">
                          {inspectedTerm.partOfSpeech}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => speakEnglish(inspectedTerm.term)}
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <Volume2 className="h-3.5 w-3.5 text-indigo-600" />
                      Nghe
                    </button>
                    <button
                      type="button"
                      onClick={() => speakSlow(inspectedTerm.term)}
                      className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                    >
                      0.65x
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onSaveTerms([{ ...inspectedTerm, domain: activeDoc.domain }])
                      }
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                        savedTermsMap[inspectedTerm.term.toLowerCase()]
                          ? 'bg-emerald-600 text-white'
                          : 'bg-indigo-600 text-white hover:bg-indigo-700'
                      }`}
                    >
                      {savedTermsMap[inspectedTerm.term.toLowerCase()] ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          Đã lưu Bộ thẻ IT
                        </>
                      ) : (
                        <>
                          <BookmarkPlus className="h-3.5 w-3.5" />
                          Lưu vào Bộ thẻ IT
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <p className="text-sm font-semibold text-slate-800">{inspectedTerm.meaningVi}</p>

                {inspectedTerm.falseFriendNoteVi && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-900 flex items-start gap-2">
                    <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" />
                    <span>
                      <strong>Cảnh giác False Friend:</strong> {inspectedTerm.falseFriendNoteVi}
                    </span>
                  </div>
                )}

                <StressGuidePanel
                  text={inspectedTerm.term}
                  phonetic={inspectedTerm.phonetic}
                  mode="term"
                  compact
                />

                {inspectedTerm.exampleEn && (
                  <div className="rounded-xl border border-slate-200/80 bg-white p-3 text-xs space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-800">{inspectedTerm.exampleEn}</span>
                      <button
                        type="button"
                        onClick={() => speakEnglish(inspectedTerm.exampleEn)}
                        className="shrink-0 text-indigo-600 hover:underline font-semibold"
                      >
                        Nghe câu
                      </button>
                    </div>
                    {inspectedTerm.exampleVi && (
                      <div className="text-slate-500">{inspectedTerm.exampleVi}</div>
                    )}
                    {inspectedTerm.memoryTip && (
                      <div className="pt-1 text-[11px] text-indigo-700">
                        💡 Mẹo nhớ: {inspectedTerm.memoryTip}
                      </div>
                    )}
                  </div>
                )}

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {(activeDoc.terms || []).map((t) => {
                    const active = inspectedTerm.term.toLowerCase() === t.term.toLowerCase();
                    return (
                      <button
                        key={t.term}
                        type="button"
                        onClick={() => setInspectedTerm(t)}
                        className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                          active
                            ? 'bg-indigo-600 text-white'
                            : 'bg-white border border-slate-200 text-slate-600 hover:border-indigo-300'
                        }`}
                      >
                        {t.term}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Document Paragraphs */}
            <div className="space-y-4">
              {(activeDoc.paragraphs || []).map((para) => {
                const showVi = bilingualAll || Boolean(revealedParaIds[para.id]);
                return (
                  <article
                    key={para.id}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                        <FileText className="h-4 w-4 text-indigo-600" />
                        {para.headingEn}
                      </h3>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => speakEnglish(para.en)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          <Volume2 className="h-3 w-3 text-indigo-600" />
                          Nghe đoạn
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setRevealedParaIds((prev) => ({ ...prev, [para.id]: !prev[para.id] }))
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-50"
                        >
                          {showVi ? 'Ẩn dịch' : 'Xem dịch & Ngữ pháp'}
                        </button>
                      </div>
                    </div>

                    <p className="text-[15px] leading-relaxed text-slate-800">
                      <HighlightedDocText
                        text={para.en}
                        highlightTerms={para.highlightTerms}
                        activeTerm={inspectedTerm?.term}
                        onSelectTerm={handleInspectTermName}
                      />
                    </p>

                    {para.codeSnippet && (
                      <div className="rounded-xl bg-slate-900 p-3.5 text-xs text-emerald-300 font-mono overflow-x-auto">
                        <div className="mb-1.5 flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-slate-400">
                          <Code2 className="h-3.5 w-3.5" />
                          Code / Spec Snippet
                        </div>
                        <pre className="whitespace-pre">{para.codeSnippet}</pre>
                      </div>
                    )}

                    {showVi && (
                      <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-2 text-xs">
                        <p className="text-slate-700 leading-relaxed">
                          <strong className="text-slate-900">Tiếng Việt:</strong> {para.vi}
                        </p>
                        {para.grammarNoteVi && (
                          <p className="text-indigo-800">
                            <strong>Mẹo đọc câu:</strong> {para.grammarNoteVi}
                          </p>
                        )}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>

            {/* Comprehension Quiz */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <BookOpenCheck className="h-5 w-5 text-emerald-600" />
                  Kiểm tra đọc hiểu tài liệu ({answeredCount}/{totalQ})
                </h3>
                {answeredCount === totalQ && totalQ > 0 && (
                  <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                    Kết quả: {correctCount}/{totalQ} câu đúng ({Math.round((correctCount / totalQ) * 100)}%)
                  </span>
                )}
              </div>

              <div className="space-y-4">
                {(activeDoc.questions || []).map((q, qIdx) => {
                  const chosen = answers[qIdx];
                  const isAnswered = chosen !== undefined;
                  const isRight = chosen === q.correctAnswer;

                  return (
                    <div key={qIdx} className="rounded-xl border border-slate-200/90 p-4 space-y-2.5">
                      <p className="text-sm font-bold text-slate-900">
                        Câu {qIdx + 1}. {q.prompt}
                      </p>
                      <div className="grid grid-cols-1 gap-2">
                        {(q.options || []).map((opt) => {
                          const isSelected = chosen === opt;
                          const isCorrectOpt = opt === q.correctAnswer;
                          let cls = 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300';
                          if (isAnswered) {
                            if (isCorrectOpt) {
                              cls = 'border-emerald-400 bg-emerald-50 text-emerald-900 font-semibold';
                            } else if (isSelected) {
                              cls = 'border-rose-400 bg-rose-50 text-rose-900';
                            } else {
                              cls = 'border-slate-100 bg-slate-50 text-slate-400';
                            }
                          }
                          return (
                            <button
                              key={opt}
                              type="button"
                              disabled={isAnswered}
                              onClick={() => handleSelectAnswer(qIdx, opt)}
                              className={`w-full text-left rounded-xl border px-3.5 py-2.5 text-xs transition ${cls}`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>

                      {isAnswered && (
                        <div
                          className={`rounded-lg px-3 py-2 text-xs ${
                            isRight
                              ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
                              : 'bg-amber-50 text-amber-950 border border-amber-200'
                          }`}
                        >
                          <strong>{isRight ? 'Chính xác! ' : 'Giải thích đáp án đúng: '}</strong>
                          {q.explanationVi}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Personal Engineering Reading Notes */}
              <div className="pt-2 border-t border-slate-100 space-y-2">
                <label className="block text-xs font-bold text-slate-700">
                  Ghi chú cá nhân cho tài liệu này (lưu vào SQL Server):
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <textarea
                    rows={2}
                    value={notesDraft}
                    onChange={(e) => setNotesDraft(e.target.value)}
                    placeholder="Ví dụ: Nhớ phân biệt latency (thời gian) vs throughput (số req/s)..."
                    className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    disabled={savingProgress}
                    onClick={handleSaveNotes}
                    className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 shrink-0"
                  >
                    Lưu ghi chú
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
