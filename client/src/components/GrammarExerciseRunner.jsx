import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  HelpCircle,
  RotateCcw,
  Sparkles,
  XCircle
} from 'lucide-react';
import GrammarSpeechDrill from './GrammarSpeechDrill';

const TYPE_BADGES = {
  choice: { label: 'Trắc nghiệm ngữ cảnh', cls: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
  error_fix: { label: 'Săn & Sửa lỗi sai', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
  word_order: { label: 'Ghép trật tự câu', cls: 'bg-sky-50 text-sky-700 border-sky-200' },
  fill_blank: { label: 'Điền khuyết chủ động', cls: 'bg-amber-50 text-amber-800 border-amber-200' }
};

function normalizeSentence(raw) {
  return String(raw || '')
    .replace(/[’‘]/g, "'")
    .trim()
    .replace(/\s+([.,!?;:])/g, '$1')
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

function normalizeBlankAnswer(raw) {
  return String(raw || '')
    .replace(/[’‘]/g, "'")
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

function buildSpokenSentence(ex) {
  if (!ex) return '';
  if (ex.questionType === 'word_order' || ex.questionType === 'error_fix') {
    return ex.correctAnswer || '';
  }
  const prompt = String(ex.prompt || '');
  const parts = String(ex.correctAnswer || '')
    .split(/\s*\/\s*/)
    .map((p) => p.trim())
    .filter(Boolean);

  if (prompt.includes('______')) {
    let idx = 0;
    return prompt.replace(/______/g, () => {
      const rep = parts[idx] ?? parts[0] ?? '';
      idx += 1;
      return rep;
    });
  }
  return ex.correctAnswer || prompt;
}

export default function GrammarExerciseRunner({
  exercises = [],
  onAnswerSubmit,
  onAllMastered,
  onRestartRequest,
  onBackToTopics,
  compact = false
}) {
  const [queue, setQueue] = useState([]);
  const [index, setIndex] = useState(0);
  const [round, setRound] = useState(1);
  const [wrongQueue, setWrongQueue] = useState([]);
  const [masteredCount, setMasteredCount] = useState(0);
  const [finished, setFinished] = useState(false);

  const [submitted, setSubmitted] = useState(null);
  const [selectedChips, setSelectedChips] = useState([]);
  const [blankInput, setBlankInput] = useState('');
  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    const initial = (exercises || []).map((ex, i) => ({
      ...ex,
      _uid: `${ex.id || 'ex'}-${i}`
    }));
    setQueue(initial);
    setIndex(0);
    setRound(1);
    setWrongQueue([]);
    setMasteredCount(0);
    setFinished(false);
    setSubmitted(null);
    setSelectedChips([]);
    setBlankInput('');
    setShowHint(false);
  }, [exercises]);

  const currentEx = queue[index];
  const totalUnique = exercises.length;

  function advanceQuestion() {
    if (index + 1 >= queue.length) {
      if (wrongQueue.length > 0) {
        setQueue(wrongQueue);
        setIndex(0);
        setWrongQueue([]);
        setRound((r) => r + 1);
        setSubmitted(null);
        setSelectedChips([]);
        setBlankInput('');
        setShowHint(false);
      } else {
        setFinished(true);
        onAllMastered?.({ round, totalMastered: totalUnique });
      }
      return;
    }

    setIndex((i) => i + 1);
    setSubmitted(null);
    setSelectedChips([]);
    setBlankInput('');
    setShowHint(false);
  }

  function recordOutcome(userAnswer, isCorrect) {
    if (!currentEx || submitted) return;
    setSubmitted({
      isCorrect,
      userAnswer,
      expectedAnswer: currentEx.correctAnswer
    });

    onAnswerSubmit?.({
      topicId: currentEx.topicId,
      exerciseId: currentEx.id,
      isCorrect
    });

    if (isCorrect) {
      setMasteredCount((c) => c + 1);
    } else {
      setWrongQueue((prev) =>
        prev.some((item) => item._uid === currentEx._uid) ? prev : [...prev, currentEx]
      );
    }
  }

  function handleSelectOption(opt) {
    if (!currentEx || submitted) return;
    recordOutcome(opt, opt === currentEx.correctAnswer);
  }

  function handleToggleChipAdd(optIdx) {
    if (submitted) return;
    if (!selectedChips.includes(optIdx)) {
      setSelectedChips((prev) => [...prev, optIdx]);
    }
  }

  function handleRemoveChipAt(pos) {
    if (submitted) return;
    setSelectedChips((prev) => prev.filter((_, i) => i !== pos));
  }

  function handleSubmitWordOrder() {
    if (!currentEx || submitted || selectedChips.length === 0) return;
    const rawSentence = selectedChips.map((i) => currentEx.options[i]).join(' ');
    const cleaned = rawSentence.replace(/\s+([.,!?;:])/g, '$1');
    const isCorrect =
      normalizeSentence(cleaned) === normalizeSentence(currentEx.correctAnswer);
    recordOutcome(cleaned, isCorrect);
  }

  function handleSubmitFillBlank(e) {
    e.preventDefault();
    if (!currentEx || submitted || !blankInput.trim()) return;
    const normalizedUser = normalizeBlankAnswer(blankInput);
    const acceptable = [
      currentEx.correctAnswer,
      ...(Array.isArray(currentEx.options) ? currentEx.options : [])
    ]
      .filter(Boolean)
      .map(normalizeBlankAnswer);
    const isCorrect = acceptable.includes(normalizedUser);
    recordOutcome(blankInput.trim(), isCorrect);
  }

  if (totalUnique === 0) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
        Chưa có bài tập cho chế độ này.
      </div>
    );
  }

  if (finished) {
    return (
      <div className="rounded-3xl border border-emerald-200 bg-emerald-50/70 p-8 text-center shadow-sm space-y-4">
        <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
        <h3 className="text-xl font-extrabold text-emerald-950">
          Hoàn thành 100% ({totalUnique}/{totalUnique} câu đúng)!
        </h3>
        <p className="text-xs text-emerald-800 max-w-md mx-auto leading-relaxed">
          Bạn đã vượt qua sau <strong>{round} vòng</strong> theo cơ chế Mastery Loop. Hệ thống đã tự động cập nhật lịch ôn SRS và trạng thái Sổ lỗi hay sai vào SQL Server.
        </p>
        <div className="flex flex-wrap justify-center gap-2.5 pt-2">
          <button
            type="button"
            onClick={() => {
              if (onRestartRequest) {
                onRestartRequest();
              } else {
                const reset = exercises.map((ex, i) => ({ ...ex, _uid: `${ex.id || 'ex'}-${i}` }));
                setQueue(reset);
                setIndex(0);
                setRound(1);
                setWrongQueue([]);
                setMasteredCount(0);
                setFinished(false);
                setSubmitted(null);
                setSelectedChips([]);
                setBlankInput('');
                setShowHint(false);
              }
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-indigo-700"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Làm vòng mới
          </button>
          {onBackToTopics && (
            <button
              type="button"
              onClick={onBackToTopics.onClick}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              {onBackToTopics.label}
            </button>
          )}
        </div>
      </div>
    );
  }

  if (!currentEx) return null;

  const qType = currentEx.questionType || 'choice';
  const badge = TYPE_BADGES[qType] || TYPE_BADGES.choice;
  const spokenSentence = buildSpokenSentence(currentEx);
  const hintAnswer = String(currentEx.correctAnswer || '');
  const progressPct = Math.round(((index + 1) / queue.length) * 100);

  return (
    <div
      className={`rounded-3xl border border-slate-200 bg-white ${
        compact ? 'p-5 sm:p-6' : 'p-6 sm:p-7'
      } shadow-sm space-y-4`}
    >
      {/* Top Meta & Mastery Loop Progress */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className={`rounded-full border px-2.5 py-0.5 font-bold ${badge.cls}`}>
            {badge.label}
          </span>
          {currentEx.topicTitleEn && (
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-semibold text-slate-600">
              {currentEx.topicTitleEn}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2 font-semibold">
          <span className="text-slate-500">
            Vòng {round} · Câu {index + 1}/{queue.length}
          </span>
          <span className="text-emerald-700">
            Vững: {masteredCount}/{totalUnique}
          </span>
          {wrongQueue.length > 0 && (
            <span className="rounded-lg bg-amber-100 px-2 py-0.5 text-amber-800">
              Quay lại cuối vòng: {wrongQueue.length}
            </span>
          )}
        </div>
      </div>

      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-indigo-600 transition-all"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Prompt & Context */}
      <div className="space-y-1.5">
        {currentEx.contextVi && (
          <p className="text-xs font-medium text-slate-500">Ngữ cảnh: {currentEx.contextVi}</p>
        )}
        <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-relaxed">
          {currentEx.prompt}
        </h3>
      </div>

      {/* Mode 1 & 2: Choice / Error Fix */}
      {(qType === 'choice' || qType === 'error_fix') && (
        <div
          className={`grid gap-2.5 ${
            qType === 'error_fix' ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'
          }`}
        >
          {(currentEx.options || []).map((opt) => {
            const isExpected = opt === currentEx.correctAnswer;
            const isChosen = submitted?.userAnswer === opt;
            let cls =
              'border-slate-200 bg-white text-slate-800 hover:border-indigo-400 hover:bg-indigo-50/40';
            if (submitted) {
              if (isExpected) {
                cls = 'border-emerald-500 bg-emerald-50 text-emerald-900 font-semibold';
              } else if (isChosen) {
                cls = 'border-rose-400 bg-rose-50 text-rose-800';
              } else {
                cls = 'border-slate-200 bg-slate-50 text-slate-400 opacity-75';
              }
            }
            return (
              <button
                key={opt}
                type="button"
                disabled={Boolean(submitted)}
                onClick={() => handleSelectOption(opt)}
                className={`rounded-2xl border-2 px-4 py-3 text-left text-xs sm:text-sm transition ${cls}`}
              >
                {opt}
              </button>
            );
          })}
        </div>
      )}

      {/* Mode 3: Word Order Chips */}
      {qType === 'word_order' && (
        <div className="space-y-3">
          <div className="min-h-[56px] rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 p-3 flex flex-wrap items-center gap-2">
            {selectedChips.length === 0 ? (
              <span className="text-xs text-slate-400">
                Bấm từng cụm từ bên dưới theo đúng thứ tự để ghép câu...
              </span>
            ) : (
              selectedChips.map((optIdx, pos) => (
                <button
                  key={`${optIdx}-${pos}`}
                  type="button"
                  disabled={Boolean(submitted)}
                  onClick={() => handleRemoveChipAt(pos)}
                  className="rounded-xl bg-indigo-600 px-3 py-1.5 text-xs sm:text-sm font-semibold text-white shadow-xs hover:bg-indigo-700 disabled:opacity-90"
                  title="Bấm để gỡ cụm từ này"
                >
                  {currentEx.options[optIdx]}
                </button>
              ))
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {(currentEx.options || []).map((chunk, optIdx) => {
              const used = selectedChips.includes(optIdx);
              return (
                <button
                  key={`${chunk}-${optIdx}`}
                  type="button"
                  disabled={used || Boolean(submitted)}
                  onClick={() => handleToggleChipAdd(optIdx)}
                  className={`rounded-xl border px-3 py-1.5 text-xs sm:text-sm font-semibold transition ${
                    used
                      ? 'border-slate-200 bg-slate-100 text-slate-300 cursor-default'
                      : 'border-slate-300 bg-white text-slate-800 hover:border-indigo-400 hover:bg-indigo-50'
                  }`}
                >
                  {chunk}
                </button>
              );
            })}
          </div>

          {!submitted && (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                disabled={selectedChips.length === 0}
                onClick={handleSubmitWordOrder}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Kiểm tra câu
              </button>
              <button
                type="button"
                disabled={selectedChips.length === 0}
                onClick={() => setSelectedChips([])}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Xếp lại
              </button>
            </div>
          )}
        </div>
      )}

      {/* Mode 4: Active Fill in the Blank */}
      {qType === 'fill_blank' && (
        <form onSubmit={handleSubmitFillBlank} className="space-y-2.5">
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={blankInput}
              disabled={Boolean(submitted)}
              onChange={(e) => setBlankInput(e.target.value)}
              placeholder="Gõ từ hoặc cụm từ còn thiếu vào đây..."
              className="flex-1 rounded-xl border-2 border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none disabled:bg-slate-100"
            />
            {!submitted && (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowHint((h) => !h)}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  <HelpCircle className="h-3.5 w-3.5" />
                  Gợi ý
                </button>
                <button
                  type="submit"
                  disabled={!blankInput.trim()}
                  className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                  Kiểm tra
                </button>
              </div>
            )}
          </div>
          {showHint && !submitted && hintAnswer && (
            <div className="text-xs font-medium text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-3 py-1.5">
              Gợi ý: bắt đầu bằng <span className="font-mono font-bold">“{hintAnswer[0]}...”</span> ({hintAnswer.length} ký tự)
            </div>
          )}
        </form>
      )}

      {/* Feedback + Speaking Pattern Drill */}
      {submitted && (
        <div
          className={`rounded-2xl border p-4 space-y-3 ${
            submitted.isCorrect
              ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
              : 'border-rose-200 bg-rose-50 text-rose-900'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-start gap-2 text-xs sm:text-sm font-bold">
              {submitted.isCorrect ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>Chính xác!</span>
                </>
              ) : (
                <>
                  <XCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
                  <div className="space-y-0.5">
                    <div>Chưa đúng — hãy xem giải thích bên dưới rồi bấm Tiếp theo (câu này sẽ quay lại cuối vòng):</div>
                    <div className="text-xs font-medium text-rose-800">
                      Bạn vừa trả lời: <span className="line-through">{submitted.userAnswer}</span>
                      {' · '}Đáp án đúng: <strong className="text-emerald-800">{submitted.expectedAnswer}</strong>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="text-xs leading-relaxed">
            <strong>Giải thích tại sao{currentEx.topicTitleEn ? ` (${currentEx.topicTitleEn})` : ''}: </strong>
            {currentEx.explanationVi}
          </div>

          {spokenSentence && (
            <div className="rounded-xl bg-white/85 border border-slate-200/70 p-2.5 space-y-1.5">
              <div className="text-[11px] font-bold text-slate-500">
                Bước Output (Skill Acquisition): Nghe &amp; Đọc to mẫu câu hoàn chỉnh
              </div>
              <div className="text-xs font-semibold text-slate-800">“{spokenSentence}”</div>
              <GrammarSpeechDrill targetText={spokenSentence} compact />
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            {currentEx.topicSlug ? (
              <Link
                to={`/grammar/${currentEx.topicSlug}`}
                className="text-xs font-semibold underline hover:opacity-80"
              >
                Xem lại bài {currentEx.topicTitleEn}
              </Link>
            ) : (
              <span />
            )}
            <button
              type="button"
              onClick={advanceQuestion}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800"
            >
              {index + 1 >= queue.length && wrongQueue.length > 0
                ? 'Sang vòng ôn câu sai'
                : submitted.isCorrect && index + 1 >= queue.length && wrongQueue.length === 0
                ? 'Hoàn thành vòng'
                : 'Câu tiếp theo'}
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
