import { useEffect, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  FastForward,
  Layers,
  Lightbulb,
  RotateCcw,
  Volume2,
  XCircle
} from 'lucide-react';
import { api } from '../api/client';
import PartOfSpeechBadge from '../components/PartOfSpeechBadge';
import ReviewModeSwitcher from '../components/ReviewModeSwitcher';
import { cloakTermInText, countTermLetters, maskTermForTyping } from '../utils/cardHints';
import { speakEnglish } from '../utils/speech';

const REVIEW_SCOPE_LABELS = {
  remembered: 'Đã đánh dấu nhớ',
  studied: 'Tất cả đã học',
  mastered: 'Ghi nhớ vững',
  weak: 'Từ hay quên',
  due: 'Đến hạn',
  unstudied: 'Chưa học (Thẻ mới)',
  all: 'Toàn bộ thẻ'
};

function normalizeAnswer(str) {
  return (str || '')
    .trim()
    .toLowerCase()
    .replace(/^[.,!?;:'"…]+|[.,!?;:'"…]+$/g, '')
    .replace(/\s+/g, ' ');
}

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function QuizModePage({ mode = 'quiz', reviewMode = false }) {
  const { id } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const reviewScope = searchParams.get('scope') || 'remembered';
  const rawDeckIds = searchParams.get('deckIds') || '';
  const reviewDeckIds = rawDeckIds
    .split(',')
    .map((s) => Number(s.trim()))
    .filter((n) => Number.isInteger(n) && n > 0);
  const reviewLimit = Number(searchParams.get('limit')) || 20;

  const [title, setTitle] = useState('Bài kiểm tra');
  const [decksIncluded, setDecksIncluded] = useState([]);
  const [totalUniqueCount, setTotalUniqueCount] = useState(0);
  const [questions, setQuestions] = useState([]);
  const [direction, setDirection] = useState('en_to_vi');
  const [index, setIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [typedInput, setTypedInput] = useState('');
  const [hintLevel, setHintLevel] = useState(0);
  const [eliminatedOptions, setEliminatedOptions] = useState([]);
  const [resultState, setResultState] = useState(null); // { isCorrect, expected, skippedOnly }
  const [wrongQueue, setWrongQueue] = useState([]);
  const [masteredIds, setMasteredIds] = useState([]);
  const [round, setRound] = useState(1);
  const [roundBanner, setRoundBanner] = useState('');
  const [totalAttempts, setTotalAttempts] = useState(0);
  const [totalMistakes, setTotalMistakes] = useState(0);
  const [finished, setFinished] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const skipTimerRef = useRef(null);

  function clearSkipTimer() {
    if (skipTimerRef.current) {
      clearTimeout(skipTimerRef.current);
      skipTimerRef.current = null;
    }
  }

  useEffect(() => {
    return () => clearSkipTimer();
  }, []);

  async function loadQuiz() {
    clearSkipTimer();
    setLoading(true);
    setError('');
    setIndex(0);
    setSelectedOption(null);
    setTypedInput('');
    setHintLevel(0);
    setEliminatedOptions([]);
    setResultState(null);
    setWrongQueue([]);
    setMasteredIds([]);
    setRound(1);
    setRoundBanner('');
    setTotalAttempts(0);
    setTotalMistakes(0);
    setFinished(false);

    try {
      if (reviewMode) {
        const res = await api.getReviewQuiz({
          scope: reviewScope,
          deckIds: reviewDeckIds,
          limit: reviewLimit,
          shuffle: true
        });
        const decksList = res.decksIncluded || [];
        setDecksIncluded(decksList);
        const scopeLabel = REVIEW_SCOPE_LABELS[reviewScope] || 'Ôn tập tổng hợp';
        setTitle(
          reviewDeckIds.length > 1
            ? `${scopeLabel} (${reviewDeckIds.length} bộ thẻ)`
            : decksList.length === 1 && reviewDeckIds.length === 1
            ? `${scopeLabel} · ${decksList[0].title}`
            : `${scopeLabel} · Quick Game`
        );
        setQuestions(res.questions);
        setTotalUniqueCount(res.questions.length);
      } else {
        const res = await api.getQuiz(id, 20);
        setDecksIncluded(res.deck ? [res.deck] : []);
        setTitle(res.deck.title);
        setQuestions(res.questions);
        setTotalUniqueCount(res.questions.length);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadQuiz();
  }, [id, mode, reviewMode, reviewScope, rawDeckIds, reviewLimit]);

  function updateReviewScope(nextScope) {
    const next = new URLSearchParams(searchParams);
    next.set('scope', nextScope);
    setSearchParams(next);
  }

  const current = questions[index];

  function advanceQuestion(pendingWrongOverride = null) {
    clearSkipTimer();
    const pendingWrong = pendingWrongOverride !== null ? pendingWrongOverride : wrongQueue;

    if (index + 1 >= questions.length) {
      if (pendingWrong.length > 0) {
        const nextRound = round + 1;
        const reshuffled = shuffleArray(pendingWrong).map((q) => ({
          ...q,
          optionsVi: shuffleArray(q.optionsVi || []),
          optionsEn: shuffleArray(q.optionsEn || [])
        }));
        setQuestions(reshuffled);
        setIndex(0);
        setWrongQueue([]);
        setRound(nextRound);
        setSelectedOption(null);
        setTypedInput('');
        setHintLevel(0);
        setEliminatedOptions([]);
        setResultState(null);
        setRoundBanner(
          `Vòng ${nextRound}: Quay lại ${reshuffled.length} câu vừa sai/bỏ qua — Trả lời đúng hết mới hoàn thành!`
        );
      } else {
        setFinished(true);
      }
      return;
    }

    setIndex((i) => i + 1);
    setSelectedOption(null);
    setTypedInput('');
    setHintLevel(0);
    setEliminatedOptions([]);
    setResultState(null);
  }

  async function submitAnswer(isCorrect, expected, chosenLabel) {
    if (!current || resultState) return;
    clearSkipTimer();
    setSelectedOption(chosenLabel);
    setTotalAttempts((n) => n + 1);

    let nextWrong = wrongQueue;
    if (isCorrect) {
      setMasteredIds((prev) =>
        prev.includes(current.card.id) ? prev : [...prev, current.card.id]
      );
      setResultState({ isCorrect: true, expected, autoAdvancing: false });
    } else {
      const alreadyQueued = wrongQueue.some((q) => q.card.id === current.card.id);
      nextWrong = alreadyQueued ? wrongQueue : [...wrongQueue, current];
      setWrongQueue(nextWrong);
      setTotalMistakes((m) => m + 1);
      setResultState({ isCorrect: false, expected, autoAdvancing: true });
      skipTimerRef.current = setTimeout(() => {
        advanceQuestion(nextWrong);
      }, 1300);
    }

    try {
      await api.reviewCard(current.card.id, {
        rating: isCorrect ? 3 : 1,
        mode
      });
    } catch {
      // Keep UI flow smooth even if telemetry fails
    }
  }

  function handleSkipForLater() {
    if (!current || resultState) return;
    clearSkipTimer();
    const alreadyQueued = wrongQueue.some((q) => q.card.id === current.card.id);
    const nextWrong = alreadyQueued ? wrongQueue : [...wrongQueue, current];
    setWrongQueue(nextWrong);
    setTotalMistakes((m) => m + 1);
    setTotalAttempts((n) => n + 1);
    api.reviewCard(current.card.id, { rating: 1, mode }).catch(() => {});
    advanceQuestion(nextWrong);
  }

  function handleTypingSubmit(e) {
    e.preventDefault();
    if (!current || resultState) return;
    const expected = current.card.term;
    const isCorrect = normalizeAnswer(typedInput) === normalizeAnswer(expected);
    submitAnswer(isCorrect, expected, typedInput);
  }

  const backTo = reviewMode
    ? reviewDeckIds.length === 1
      ? `/decks/${reviewDeckIds[0]}`
      : '/decks'
    : `/decks/${id}`;

  if (loading) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12">
        <div className="h-72 rounded-3xl bg-slate-200 animate-pulse" />
      </div>
    );
  }

  if (error || questions.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 space-y-4">
        {reviewMode && (
          <div className="flex justify-center">
            <ReviewModeSwitcher activeMode={mode} />
          </div>
        )}
        <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center">
          <p className="text-sm text-slate-600">
            {error || 'Chưa có thẻ phù hợp để tạo câu hỏi cho chế độ ôn này.'}
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2.5">
            {reviewMode && reviewScope !== 'remembered' && (
              <button
                type="button"
                onClick={() => updateReviewScope('remembered')}
                className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
              >
                Thử &ldquo;Đã đánh dấu nhớ&rdquo;
              </button>
            )}
            {reviewMode && reviewScope !== 'studied' && (
              <button
                type="button"
                onClick={() => updateReviewScope('studied')}
                className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
              >
                Thử &ldquo;Tất cả đã học&rdquo;
              </button>
            )}
            <Link
              to={backTo}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white"
            >
              <ArrowLeft className="h-4 w-4" /> Quay lại
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (finished) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 text-center space-y-4">
        {reviewMode && (
          <div className="flex justify-center">
            <ReviewModeSwitcher activeMode={mode} />
          </div>
        )}
        <div className="rounded-3xl border border-slate-200 bg-white p-10 shadow-md">
          <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-500" />
          <h2 className="mt-4 text-2xl font-extrabold text-slate-900">
            100% Chính xác — {mode === 'typing' ? 'Hoàn thành Gõ từ!' : 'Hoàn thành Quick Quiz!'}
          </h2>
          <p className="mt-1 text-sm text-slate-500">{title}</p>

          <div className="mt-6 grid grid-cols-3 gap-3 text-center">
            <div className="rounded-2xl bg-emerald-50 p-4">
              <div className="text-2xl font-extrabold text-emerald-700">
                {masteredIds.length}/{totalUniqueCount}
              </div>
              <div className="text-xs text-emerald-700">Câu đúng hết</div>
            </div>
            <div className="rounded-2xl bg-indigo-50 p-4">
              <div className="text-2xl font-extrabold text-indigo-700">{round} vòng</div>
              <div className="text-xs text-indigo-700">Số vòng lặp lại</div>
            </div>
            <div className="rounded-2xl bg-amber-50 p-4">
              <div className="text-2xl font-extrabold text-amber-700">{totalMistakes}</div>
              <div className="text-xs text-amber-700">Lượt sai đã sửa ({totalAttempts} lượt)</div>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={loadQuiz}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <RotateCcw className="h-4 w-4" /> Chơi ván mới
            </button>
            <Link
              to={backTo}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              {reviewMode ? 'Về trang Bộ thẻ' : 'Về bộ thẻ'}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const card = current.card;
  const isEnToVi = direction === 'en_to_vi';
  const options = isEnToVi || current.optionsEn.length < 2 ? current.optionsVi : current.optionsEn;
  const expectedChoice = isEnToVi || current.optionsEn.length < 2 ? card.meaningVi : card.term;
  const masteryPct = totalUniqueCount > 0 ? Math.round((masteredIds.length / totalUniqueCount) * 100) : 0;
  const maxHintLevel = mode === 'typing' ? 3 : options.length > 2 ? 2 : 1;

  function handleRequestHint() {
    if (resultState || hintLevel >= maxHintLevel) return;
    const nextLevel = hintLevel + 1;
    setHintLevel(nextLevel);

    if (mode === 'quiz' && nextLevel === 2 && options.length > 2) {
      const wrongChoices = shuffleArray(options.filter((o) => o !== expectedChoice));
      setEliminatedOptions(wrongChoices.slice(0, Math.min(2, wrongChoices.length - 1)));
    }
  }

  const hintExampleText =
    mode === 'typing' || !isEnToVi
      ? cloakTermInText(card.exampleEn, card.term)
      : card.exampleEn;
  const hintCollocText =
    mode === 'typing' || !isEnToVi
      ? cloakTermInText(card.collocation, card.term)
      : card.collocation;
  const hintTipText =
    mode === 'typing' || !isEnToVi
      ? cloakTermInText(card.memoryTip, card.term)
      : card.memoryTip;
  const typingMasked = mode === 'typing' && hintLevel >= 1 ? maskTermForTyping(card.term, hintLevel) : '';
  const typingLetterCount = mode === 'typing' ? countTermLetters(card.term) : 0;

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link to={backTo} className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600">
          <ArrowLeft className="h-4 w-4" /> Thoát
        </Link>

        {mode === 'quiz' && current.optionsEn.length >= 2 ? (
          <div className="flex rounded-xl bg-slate-200/70 p-0.5 text-xs font-semibold">
            <button
              type="button"
              onClick={() => {
                setDirection('en_to_vi');
                setHintLevel(0);
                setEliminatedOptions([]);
              }}
              className={`rounded-lg px-2.5 py-1 ${isEnToVi ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600'}`}
            >
              EN → VI
            </button>
            <button
              type="button"
              onClick={() => {
                setDirection('vi_to_en');
                setHintLevel(0);
                setEliminatedOptions([]);
              }}
              className={`rounded-lg px-2.5 py-1 ${!isEnToVi ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600'}`}
            >
              VI → EN
            </button>
          </div>
        ) : (
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
            {mode === 'typing' ? 'GÕ TỪ (ACTIVE RECALL)' : 'OPENQUIZ MODE'}
          </span>
        )}

        <div className="flex items-center gap-1.5 text-xs font-bold">
          <span className="rounded-lg bg-slate-100 px-2 py-1 text-slate-700">Vòng {round}</span>
          <span className="rounded-lg bg-indigo-50 px-2.5 py-1 text-indigo-700">
            Câu {index + 1}/{questions.length}
          </span>
          {wrongQueue.length > 0 && (
            <span className="rounded-lg bg-amber-100 px-2 py-1 text-amber-800">
              Cần làm lại: {wrongQueue.length}
            </span>
          )}
        </div>
      </div>

      {reviewMode && (
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <ReviewModeSwitcher activeMode={mode} />
            <span className="inline-flex items-center gap-1 text-xs text-slate-500">
              <Layers className="h-3.5 w-3.5 text-indigo-500" />
              {decksIncluded.length} bộ · Đúng {masteredIds.length}/{totalUniqueCount}
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {Object.entries(REVIEW_SCOPE_LABELS)
              .filter(([k]) => (reviewDeckIds.length > 0 ? true : k !== 'all'))
              .map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => updateReviewScope(key)}
                  className={`rounded-xl px-2.5 py-1 text-xs font-semibold transition ${
                    reviewScope === key
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {label}
                </button>
              ))}
          </div>
        </div>
      )}

      {/* Mastery Progress Bar */}
      <div className="space-y-1">
        <div className="flex justify-between text-[11px] font-semibold text-slate-500">
          <span>Tiến độ đúng 100%: {masteredIds.length}/{totalUniqueCount} câu</span>
          <span>{masteryPct}%</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
          <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${masteryPct}%` }} />
        </div>
      </div>

      {roundBanner && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-semibold text-amber-900 flex items-center justify-between gap-2">
          <span>{roundBanner}</span>
          <button
            type="button"
            onClick={() => setRoundBanner('')}
            className="text-amber-700 hover:underline shrink-0"
          >
            Đã hiểu
          </button>
        </div>
      )}

      <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-md space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                {mode === 'typing'
                  ? 'Hãy gõ cụm từ tiếng Anh tương ứng'
                  : isEnToVi
                  ? 'Chọn nghĩa tiếng Việt đúng'
                  : 'Chọn cụm từ tiếng Anh đúng'}
              </span>
              {card.deckTitle && (
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600 max-w-[200px] truncate">
                  {card.deckTitle}
                </span>
              )}
            </div>
            <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold text-slate-900">
              {mode === 'typing' || !isEnToVi ? card.meaningVi : card.term}
            </h2>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <PartOfSpeechBadge value={card.partOfSpeech} />
              {mode === 'quiz' && isEnToVi && card.phonetic && (
                <span className="font-mono text-xs sm:text-sm text-slate-500">{card.phonetic}</span>
              )}
            </div>
          </div>

          {mode === 'quiz' && isEnToVi && (
            <button
              type="button"
              onClick={() => speakEnglish(card.term)}
              className="rounded-xl border border-slate-200 p-2.5 text-slate-600 hover:bg-indigo-50 hover:text-indigo-700 shrink-0"
              title="Nghe phát âm"
            >
              <Volume2 className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Progressive Hint Box when learner forgets */}
        {!resultState && hintLevel > 0 && (
          <div className="rounded-2xl border-2 border-amber-200 bg-amber-50/90 p-3.5 sm:p-4 space-y-2 text-xs text-amber-950">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-black uppercase tracking-wider text-[11px] text-amber-800">
                <Lightbulb className="h-3.5 w-3.5 text-amber-600" />
                Gợi ý mức {hintLevel}/{maxHintLevel}
              </span>
              {((mode === 'typing' && hintLevel >= 2) || (mode === 'quiz' && isEnToVi)) && (
                <button
                  type="button"
                  onClick={() => speakEnglish(card.term)}
                  className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-white px-2.5 py-1 text-[11px] font-bold text-amber-800 hover:bg-amber-100"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  Nghe phát âm gợi ý
                </button>
              )}
            </div>

            {mode === 'typing' && typingMasked && (
              <div className="rounded-xl bg-white border border-amber-200 px-3 py-2 flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-sm sm:text-base font-black tracking-wider text-indigo-700">
                  {typingMasked}
                </span>
                <span className="text-[11px] font-bold text-slate-500">
                  {typingLetterCount} chữ cái{hintLevel >= 3 && card.phonetic ? ` · ${card.phonetic}` : ''}
                </span>
              </div>
            )}

            {hintCollocText && (
              <div>
                <span className="font-bold text-amber-800">Cụm hay gặp: </span>
                <span className="font-semibold">{hintCollocText}</span>
              </div>
            )}

            {hintExampleText && (
              <div>
                <span className="font-bold text-amber-800">Ngữ cảnh: </span>
                <span className="italic">“{hintExampleText}”</span>
              </div>
            )}

            {hintTipText && (
              <div>
                <span className="font-bold text-amber-800">Mẹo nhớ: </span>
                <span>{hintTipText}</span>
              </div>
            )}

            {mode === 'quiz' && hintLevel >= 2 && eliminatedOptions.length > 0 && (
              <div className="pt-0.5 text-[11px] font-extrabold text-emerald-700">
                ✓ Đã kích hoạt trợ giúp 50/50 — loại bỏ {eliminatedOptions.length} phương án sai!
              </div>
            )}
          </div>
        )}

        {mode === 'quiz' ? (
          <div className="grid grid-cols-1 gap-3">
            {options.map((opt) => {
              const isExpected = opt === expectedChoice;
              const isChosen = opt === selectedOption;
              const isEliminated = !resultState && eliminatedOptions.includes(opt);
              let btnClass =
                'border-slate-200 bg-white text-slate-800 hover:border-indigo-400 hover:bg-indigo-50/40';

              if (resultState) {
                if (isExpected) {
                  btnClass = 'border-emerald-500 bg-emerald-50 text-emerald-900 font-semibold';
                } else if (isChosen && !resultState.isCorrect) {
                  btnClass = 'border-rose-400 bg-rose-50 text-rose-800';
                } else {
                  btnClass = 'border-slate-200 bg-slate-50 text-slate-400 opacity-75';
                }
              } else if (isEliminated) {
                btnClass = 'border-slate-100 bg-slate-50 text-slate-300 line-through opacity-55 cursor-not-allowed';
              }

              return (
                <button
                  key={opt}
                  type="button"
                  disabled={Boolean(resultState) || isEliminated}
                  onClick={() => submitAnswer(opt === expectedChoice, expectedChoice, opt)}
                  className={`w-full rounded-2xl border-2 px-4 py-3.5 text-left text-sm transition ${btnClass}`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        ) : (
          <form onSubmit={handleTypingSubmit} className="space-y-3">
            <input
              type="text"
              autoFocus
              disabled={Boolean(resultState)}
              value={typedInput}
              onChange={(e) => setTypedInput(e.target.value)}
              placeholder="Gõ từ hoặc cụm từ tiếng Anh rồi nhấn Enter..."
              className="w-full rounded-2xl border-2 border-slate-300 px-4 py-3.5 text-base font-medium focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
            />
            {!resultState && (
              <button
                type="submit"
                className="w-full rounded-2xl bg-indigo-600 py-3 text-sm font-bold text-white hover:bg-indigo-700"
              >
                Kiểm tra đáp án
              </button>
            )}
          </form>
        )}

        {!resultState && (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              disabled={hintLevel >= maxHintLevel}
              onClick={handleRequestHint}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-800 hover:bg-amber-100 disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              <Lightbulb className="h-3.5 w-3.5 text-amber-600" />
              {hintLevel === 0
                ? mode === 'quiz'
                  ? `Quên từ này? Xem gợi ý (1/${maxHintLevel})`
                  : `Quên cách viết? Mở chữ cái đầu (1/${maxHintLevel})`
                : hintLevel < maxHintLevel
                ? mode === 'quiz'
                  ? 'Gợi ý 50/50 · Loại 2 đáp án sai (2/2)'
                  : `Mở thêm chữ cái (${hintLevel + 1}/${maxHintLevel})`
                : 'Đã mở hết gợi ý'}
            </button>

            <button
              type="button"
              onClick={handleSkipForLater}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-500 hover:bg-slate-100 hover:text-slate-700"
            >
              <FastForward className="h-3.5 w-3.5" />
              Bỏ qua (hỏi lại cuối vòng)
            </button>
          </div>
        )}

        {resultState && (
          <div
            className={`rounded-2xl border p-4 space-y-2 ${
              resultState.isCorrect
                ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                : 'border-rose-200 bg-rose-50 text-rose-900'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-bold text-sm">
                {resultState.isCorrect ? (
                  <>
                    <CheckCircle2 className="h-5 w-5 text-emerald-600" /> Chính xác!
                  </>
                ) : (
                  <>
                    <XCircle className="h-5 w-5 text-rose-600" /> Chưa đúng — Đáp án: {resultState.expected}
                  </>
                )}
              </div>
              <button
                type="button"
                onClick={() => speakEnglish(card.exampleEn || card.term)}
                className="inline-flex items-center gap-1 rounded-lg bg-white/80 px-2.5 py-1 text-xs font-medium text-slate-700"
              >
                <Volume2 className="h-3.5 w-3.5" /> Nghe
              </button>
            </div>

            {!resultState.isCorrect && (
              <div className="text-xs font-semibold text-rose-700">
                Đang tự chuyển câu &amp; sẽ quay lại câu này ở cuối vòng cho đến khi đúng.
              </div>
            )}

            {card.collocation && (
              <div className="text-xs">
                <strong>Collocation:</strong> {card.collocation}
              </div>
            )}
            {card.exampleEn && (
              <div className="text-xs">
                <strong>Ví dụ:</strong> “{card.exampleEn}” {card.exampleVi ? `(${card.exampleVi})` : ''}
              </div>
            )}

            <div className="pt-2">
              <button
                type="button"
                onClick={() => advanceQuestion()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800"
              >
                {resultState.isCorrect
                  ? index + 1 >= questions.length && wrongQueue.length === 0
                    ? 'Xem kết quả'
                    : index + 1 >= questions.length
                    ? `Vào vòng ${round + 1} (${wrongQueue.length} câu sai)`
                    : 'Câu tiếp theo'
                  : 'Tiếp ngay'}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
