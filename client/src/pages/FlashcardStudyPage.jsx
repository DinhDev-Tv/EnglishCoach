import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ChevronLeft, ChevronRight, CheckCircle2, Layers, Mic, RotateCcw, Shuffle } from 'lucide-react';
import { api } from '../api/client';
import Flashcard3D from '../components/Flashcard3D';
import PronunciationChecker from '../components/PronunciationChecker';
import ReviewModeSwitcher from '../components/ReviewModeSwitcher';
import { speakEnglish, speakSlow } from '../utils/speech';

const REVIEW_SCOPE_META = {
  remembered: {
    label: 'Đã đánh dấu nhớ',
    title: 'Ôn lại thẻ đã đánh dấu ghi nhớ',
    empty: 'Chưa có thẻ nào được đánh dấu Nhớ / Dễ trong phạm vi đã chọn.'
  },
  studied: {
    label: 'Tất cả đã học',
    title: 'Ôn lại toàn bộ thẻ đã học',
    empty: 'Chưa có thẻ nào đã học trong phạm vi đã chọn.'
  },
  mastered: {
    label: 'Ghi nhớ vững',
    title: 'Ôn lại thẻ đã ghi nhớ vững',
    empty: 'Chưa có thẻ nào đạt mốc ghi nhớ vững (≥ 2 lần nhớ & ≥ 3 ngày).'
  },
  weak: {
    label: 'Từ hay quên',
    title: 'Ôn lại các từ hay quên / khó',
    empty: 'Tuyệt vời! Hiện không có từ hay quên nào trong phạm vi này.'
  },
  due: {
    label: 'Đến hạn',
    title: 'Ôn thẻ đến hạn trong các bộ đã chọn',
    empty: 'Không còn thẻ nào đến hạn trong các bộ đã chọn.'
  },
  unstudied: {
    label: 'Chưa học (Thẻ mới)',
    title: 'Học các thẻ mới chưa học trong bộ thẻ',
    empty: 'Tuyệt vời! Bạn đã học qua toàn bộ thẻ mới trong phạm vi này rồi.'
  },
  all: {
    label: 'Toàn bộ thẻ',
    title: 'Ôn toàn bộ thẻ của các bộ đã chọn',
    empty: 'Các bộ đã chọn hiện chưa có thẻ nào.'
  }
};

export default function FlashcardStudyPage({ dueMode = false, reviewMode = false }) {
  const { id } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const reviewScope = searchParams.get('scope') || 'remembered';
  const rawDeckIds = searchParams.get('deckIds') || '';
  const reviewDeckIds = rawDeckIds
    .split(',')
    .map((s) => Number(s.trim()))
    .filter((n) => Number.isInteger(n) && n > 0);
  const reviewLimit = Number(searchParams.get('limit')) || 40;
  const reviewShuffle = searchParams.get('shuffle') !== '0' && searchParams.get('shuffle') !== 'false';

  const [title, setTitle] = useState(
    reviewMode
      ? REVIEW_SCOPE_META[reviewScope]?.title || 'Ôn tập tổng hợp'
      : dueMode
      ? 'Ôn tập thẻ đến hạn hôm nay'
      : 'Học Flashcards'
  );
  const [decksIncluded, setDecksIncluded] = useState([]);
  const [totalMatching, setTotalMatching] = useState(0);
  const [cards, setCards] = useState([]);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [hintLevel, setHintLevel] = useState(0);
  const [targetMode, setTargetMode] = useState('term');
  const [speakingScores, setSpeakingScores] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [doneStats, setDoneStats] = useState({ total: 0, remembered: 0, forgot: 0 });
  const [finished, setFinished] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadSession({ forceShuffle } = {}) {
    setLoading(true);
    setError('');
    setIndex(0);
    setFlipped(false);
    setHintLevel(0);
    setTargetMode('term');
    setSpeakingScores({});
    setFinished(false);
    setDoneStats({ total: 0, remembered: 0, forgot: 0 });
    try {
      if (reviewMode) {
        const meta = REVIEW_SCOPE_META[reviewScope] || REVIEW_SCOPE_META.remembered;
        const res = await api.getReviewCards({
          scope: reviewScope,
          deckIds: reviewDeckIds,
          limit: reviewLimit,
          shuffle: forceShuffle !== undefined ? forceShuffle : reviewShuffle
        });
        const decksList = res.decksIncluded || [];
        setDecksIncluded(decksList);
        setTotalMatching(res.totalMatching ?? res.cards.length);
        setTitle(
          decksList.length === 1 && reviewDeckIds.length === 1
            ? `${meta.label} · ${decksList[0].title}`
            : reviewDeckIds.length > 1
            ? `${meta.label} (${reviewDeckIds.length} bộ thẻ)`
            : meta.title
        );
        setCards(res.cards);
      } else if (dueMode) {
        setTitle('Ôn tập thẻ đến hạn hôm nay');
        setDecksIncluded([]);
        const res = await api.getDueCards(null, 30);
        setCards(res.cards);
        setTotalMatching(res.cards.length);
      } else {
        setDecksIncluded([]);
        const res = await api.getDeck(id);
        setTitle(res.deck.title);
        setCards(res.cards);
        setTotalMatching(res.cards.length);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSession();
  }, [id, dueMode, reviewMode, reviewScope, rawDeckIds, reviewLimit, reviewShuffle]);

  const currentCard = cards[index];

  function goToCard(nextIdx) {
    if (nextIdx < 0 || nextIdx >= cards.length) return;
    setIndex(nextIdx);
    setFlipped(false);
    setHintLevel(0);
    setTargetMode('term');
  }

  async function handleRate(rating) {
    if (!currentCard || submitting) return;
    setSubmitting(true);
    try {
      await api.reviewCard(currentCard.id, { rating, mode: 'flashcard' });
      setDoneStats((prev) => ({
        total: prev.total + 1,
        remembered: prev.remembered + (rating >= 3 ? 1 : 0),
        forgot: prev.forgot + (rating <= 2 ? 1 : 0)
      }));

      if (index + 1 >= cards.length) {
        setFinished(true);
      } else {
        goToCard(index + 1);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  useEffect(() => {
    function onKeyDown(e) {
      if (!currentCard || finished) return;
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

      if (e.code === 'Space') {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (e.key.toLowerCase() === 's') {
        speakEnglish(currentCard.term);
      } else if (e.key.toLowerCase() === 'd') {
        speakSlow(currentCard.term);
      } else if (e.key.toLowerCase() === 'h' && !flipped) {
        setHintLevel((lvl) => Math.min(3, lvl + 1));
      } else if (flipped && ['1', '2', '3', '4'].includes(e.key)) {
        handleRate(Number(e.key));
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentCard, flipped, finished, submitting]);

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 h-96 rounded-3xl bg-slate-200 animate-pulse" />
          <div className="lg:col-span-5 h-96 rounded-3xl bg-slate-200 animate-pulse" />
        </div>
      </div>
    );
  }

  function updateReviewScope(nextScope) {
    const next = new URLSearchParams(searchParams);
    next.set('scope', nextScope);
    setSearchParams(next);
  }

  const backTo = reviewMode
    ? reviewDeckIds.length === 1
      ? `/decks/${reviewDeckIds[0]}`
      : '/decks'
    : dueMode
    ? '/'
    : `/decks/${id}`;

  if (cards.length === 0) {
    const emptyMsg = reviewMode
      ? REVIEW_SCOPE_META[reviewScope]?.empty || 'Chưa có thẻ phù hợp trong chế độ ôn này.'
      : dueMode
      ? 'Tuyệt vời! Bạn đã ôn hết thẻ đến hạn hôm nay.'
      : 'Bộ thẻ này chưa có thẻ nào.';

    return (
      <div className="mx-auto max-w-2xl px-4 py-12 text-center">
        <div className="rounded-3xl border border-slate-200 bg-white p-10 shadow-sm">
          <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500" />
          <h2 className="mt-4 text-xl font-bold text-slate-900">{emptyMsg}</h2>
          <p className="mt-2 text-sm text-slate-500">
            {reviewMode
              ? 'Bạn có thể chuyển nhanh phạm vi ôn tập bên dưới hoặc quay lại chọn thêm bộ thẻ.'
              : 'Bạn có thể quay lại chọn bộ thẻ khác hoặc chơi Quiz / Ghép cặp để củng cố thêm.'}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2.5">
            {reviewMode && reviewScope !== 'remembered' && (
              <button
                type="button"
                onClick={() => updateReviewScope('remembered')}
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-700 hover:bg-emerald-100"
              >
                Thử ôn &ldquo;Đã đánh dấu nhớ&rdquo;
              </button>
            )}
            {reviewMode && reviewScope !== 'studied' && (
              <button
                type="button"
                onClick={() => updateReviewScope('studied')}
                className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-sm font-semibold text-indigo-700 hover:bg-indigo-100"
              >
                Thử ôn &ldquo;Tất cả đã học&rdquo;
              </button>
            )}
            {reviewMode && reviewDeckIds.length > 0 && reviewScope !== 'all' && (
              <button
                type="button"
                onClick={() => updateReviewScope('all')}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100"
              >
                Ôn toàn bộ thẻ đã chọn
              </button>
            )}
            <Link
              to={backTo}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              <ArrowLeft className="h-4 w-4" /> {reviewMode ? 'Quay lại Bộ thẻ' : 'Quay lại'}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const scoreValues = Object.values(speakingScores);
  const avgSpeaking =
    scoreValues.length > 0
      ? Math.round(scoreValues.reduce((a, b) => a + b, 0) / scoreValues.length)
      : null;

  if (finished) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 text-center">
        <div className="rounded-3xl border border-slate-200 bg-white p-10 shadow-md">
          <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-500" />
          <h2 className="mt-4 text-2xl font-extrabold text-slate-900">Hoàn thành phiên Flashcards!</h2>
          <p className="mt-1 text-sm text-slate-500">{title}</p>

          <div className={`mt-6 grid ${avgSpeaking !== null ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-3'} gap-3 text-center`}>
            <div className="rounded-2xl bg-slate-50 p-4">
              <div className="text-2xl font-extrabold text-slate-900">{doneStats.total}</div>
              <div className="text-xs text-slate-500">Tổng thẻ đã ôn</div>
            </div>
            <div className="rounded-2xl bg-emerald-50 p-4">
              <div className="text-2xl font-extrabold text-emerald-700">{doneStats.remembered}</div>
              <div className="text-xs text-emerald-700">Nhớ / Dễ</div>
            </div>
            <div className="rounded-2xl bg-amber-50 p-4">
              <div className="text-2xl font-extrabold text-amber-700">{doneStats.forgot}</div>
              <div className="text-xs text-amber-700">Cần ôn sớm</div>
            </div>
            {avgSpeaking !== null && (
              <div className="rounded-2xl bg-rose-50 p-4">
                <div className="text-2xl font-extrabold text-rose-700">{avgSpeaking}%</div>
                <div className="text-xs text-rose-700">Điểm phát âm TB</div>
              </div>
            )}
          </div>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={loadSession}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <RotateCcw className="h-4 w-4" /> Học lại lượt nữa
            </button>
            <Link
              to={backTo}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              <ArrowLeft className="h-4 w-4" /> Hoàn tất
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const progressPct = Math.round(((index + 1) / cards.length) * 100);
  const currentSpeakScore = currentCard ? speakingScores[currentCard.id] ?? null : null;

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:py-8 space-y-5">
      {/* Top Studio Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to={backTo}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
        >
          <ArrowLeft className="h-4 w-4" /> Thoát
        </Link>

        <div className="text-center">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            FLASHCARDS SRS + PHÁT ÂM
          </div>
          <div className="text-sm font-bold text-slate-900 truncate max-w-xs sm:max-w-md">{title}</div>
        </div>

        <div className="flex items-center gap-2">
          {reviewMode && (
            <button
              type="button"
              onClick={() => loadSession({ forceShuffle: true })}
              title="Xáo trộn lại danh sách thẻ ôn"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              <Shuffle className="h-3.5 w-3.5 text-indigo-600" /> Xáo trộn
            </button>
          )}
          {!dueMode && !reviewMode && (
            <Link
              to={`/decks/${id}/speaking`}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
            >
              <Mic className="h-3.5 w-3.5" /> Luyện nói chuyên sâu
            </Link>
          )}
          <span className="rounded-xl bg-indigo-50 px-3 py-1.5 text-xs font-extrabold text-indigo-700">
            {index + 1} / {cards.length}
          </span>
        </div>
      </div>

      {/* Review Mode Switcher, Scope Pills & Source Deck Pills */}
      {reviewMode && (
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <ReviewModeSwitcher activeMode="flashcards" />
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <Layers className="h-3.5 w-3.5 text-indigo-500" />
              <span>
                Từ <strong>{decksIncluded.length}</strong> bộ · Tổng{' '}
                <strong>{totalMatching}</strong> thẻ khớp
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-xs">
            {Object.entries(REVIEW_SCOPE_META)
              .filter(([k]) => (reviewDeckIds.length > 0 ? true : k !== 'all'))
              .map(([key, meta]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => updateReviewScope(key)}
                  className={`rounded-xl px-2.5 py-1 text-xs font-semibold transition ${
                    reviewScope === key
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                  }`}
                >
                  {meta.label}
                </button>
              ))}
          </div>
        </div>
      )}

      {/* Progress Bar */}
      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
        <div
          className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 transition-all"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {error}
        </div>
      )}

      {/* 2-Column Focus Studio */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Flashcard 3D + SRS Rating */}
        <div className="lg:col-span-7 space-y-4">
          <Flashcard3D
            card={currentCard}
            flipped={flipped}
            hintLevel={hintLevel}
            speakingScore={currentSpeakScore}
            onNextHint={() => setHintLevel((lvl) => Math.min(3, lvl + 1))}
            onFlip={() => setFlipped((f) => !f)}
          />

          {flipped ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <button
                type="button"
                disabled={submitting}
                onClick={() => handleRate(1)}
                className="rounded-2xl border border-rose-200 bg-rose-50 px-3 py-3 text-center hover:bg-rose-100 disabled:opacity-50"
              >
                <div className="text-sm font-bold text-rose-700">1 · Quên</div>
                <div className="text-[11px] text-rose-600">Ôn sau 10 phút</div>
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => handleRate(2)}
                className="rounded-2xl border border-amber-200 bg-amber-50 px-3 py-3 text-center hover:bg-amber-100 disabled:opacity-50"
              >
                <div className="text-sm font-bold text-amber-800">2 · Khó</div>
                <div className="text-[11px] text-amber-700">Nhắc lại sớm</div>
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => handleRate(3)}
                className="rounded-2xl border border-emerald-200 bg-emerald-50 px-3 py-3 text-center hover:bg-emerald-100 disabled:opacity-50"
              >
                <div className="text-sm font-bold text-emerald-700">3 · Nhớ</div>
                <div className="text-[11px] text-emerald-600">1–3 ngày+</div>
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => handleRate(4)}
                className="rounded-2xl border border-indigo-200 bg-indigo-50 px-3 py-3 text-center hover:bg-indigo-100 disabled:opacity-50"
              >
                <div className="text-sm font-bold text-indigo-700">4 · Dễ</div>
                <div className="text-[11px] text-indigo-600">Giãn dài hơn</div>
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                disabled={index === 0}
                onClick={() => goToCard(index - 1)}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" /> Trước
              </button>
              <button
                type="button"
                onClick={() => setFlipped(true)}
                className="flex-1 rounded-2xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-indigo-700"
              >
                Xem đáp án &amp; Ví dụ (Space)
              </button>
              <button
                type="button"
                disabled={index + 1 >= cards.length}
                onClick={() => goToCard(index + 1)}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-40"
              >
                Sau <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}

          <div className="hidden sm:flex items-center justify-center gap-4 text-[11px] text-slate-400 pt-1">
            <span><kbd className="rounded bg-slate-200/80 px-1.5 py-0.5 font-mono text-slate-600">Space</kbd> lật thẻ</span>
            <span><kbd className="rounded bg-slate-200/80 px-1.5 py-0.5 font-mono text-slate-600">H</kbd> gợi ý</span>
            <span><kbd className="rounded bg-slate-200/80 px-1.5 py-0.5 font-mono text-slate-600">S</kbd> nghe</span>
            <span><kbd className="rounded bg-slate-200/80 px-1.5 py-0.5 font-mono text-slate-600">D</kbd> chậm</span>
            <span><kbd className="rounded bg-slate-200/80 px-1.5 py-0.5 font-mono text-slate-600">1–4</kbd> chấm nhớ</span>
          </div>
        </div>

        {/* Right: Real-Time Pronunciation Checker */}
        <div className="lg:col-span-5">
          <PronunciationChecker
            card={currentCard}
            targetMode={targetMode}
            onTargetModeChange={setTargetMode}
            compact
            onScored={(res) => {
              if (!currentCard) return;
              setSpeakingScores((prev) => ({
                ...prev,
                [currentCard.id]: Math.max(prev[currentCard.id] || 0, res.score)
              }));
            }}
          />
        </div>
      </div>
    </div>
  );
}
