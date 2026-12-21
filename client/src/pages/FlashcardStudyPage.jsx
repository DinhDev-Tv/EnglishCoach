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
          <div className="lg:col-span-7 h-96 rounded-3xl bg-[#FFE9E2] animate-pulse" />
          <div className="lg:col-span-5 h-96 rounded-3xl bg-[#FFE9E2] animate-pulse" />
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
        <div className="rounded-3xl border-2 border-[#F0D5CB] bg-white p-10 shadow-[0_6px_0_#F0D5CB]">
          <CheckCircle2 className="mx-auto h-12 w-12 text-[#0F766E]" />
          <h2 className="mt-4 text-xl font-extrabold text-[#261813]">{emptyMsg}</h2>
          <p className="mt-2 text-sm text-[#5A4138]">
            {reviewMode
              ? 'Bạn có thể chuyển nhanh phạm vi ôn tập bên dưới hoặc quay lại chọn thêm bộ thẻ.'
              : 'Bạn có thể quay lại chọn bộ thẻ khác hoặc chơi Quiz / Ghép cặp để củng cố thêm.'}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2.5">
            {reviewMode && reviewScope !== 'remembered' && (
              <button
                type="button"
                onClick={() => updateReviewScope('remembered')}
                className="inline-flex items-center gap-2 rounded-xl border-2 border-[#0F766E]/30 bg-[#CCFBF1] px-4 py-2.5 text-sm font-bold text-[#0F766E] hover:brightness-95"
              >
                Thử ôn &ldquo;Đã đánh dấu nhớ&rdquo;
              </button>
            )}
            {reviewMode && reviewScope !== 'studied' && (
              <button
                type="button"
                onClick={() => updateReviewScope('studied')}
                className="inline-flex items-center gap-2 rounded-xl border-2 border-[#005DA8]/30 bg-[#EBF1FF] px-4 py-2.5 text-sm font-bold text-[#005DA8] hover:brightness-95"
              >
                Thử ôn &ldquo;Tất cả đã học&rdquo;
              </button>
            )}
            {reviewMode && reviewDeckIds.length > 0 && reviewScope !== 'all' && (
              <button
                type="button"
                onClick={() => updateReviewScope('all')}
                className="inline-flex items-center gap-2 rounded-xl border-2 border-[#F0D5CB] bg-[#FFF1EC] px-4 py-2.5 text-sm font-bold text-[#5A4138] hover:bg-[#FFE9E2]"
              >
                Ôn toàn bộ thẻ đã chọn
              </button>
            )}
            <Link
              to={backTo}
              className="cosmos-btn cosmos-btn-cobalt px-5 py-2.5 text-sm"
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
        <div className="rounded-3xl border-2 border-[#F0D5CB] bg-white p-10 shadow-[0_6px_0_#F0D5CB]">
          <CheckCircle2 className="mx-auto h-14 w-14 text-[#0F766E]" />
          <h2 className="mt-4 text-2xl font-extrabold text-[#261813]">Hoàn thành phiên Flashcards!</h2>
          <p className="mt-1 text-sm font-semibold text-[#5A4138]">{title}</p>

          <div className={`mt-6 grid ${avgSpeaking !== null ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-3'} gap-3 text-center`}>
            <div className="rounded-2xl border-2 border-[#F0D5CB] bg-[#FFF8F6] p-4">
              <div className="text-2xl font-extrabold text-[#261813]">{doneStats.total}</div>
              <div className="text-xs font-semibold text-[#5A4138]">Tổng thẻ đã ôn</div>
            </div>
            <div className="rounded-2xl border-2 border-[#0F766E]/25 bg-[#CCFBF1]/60 p-4">
              <div className="text-2xl font-extrabold text-[#0F766E]">{doneStats.remembered}</div>
              <div className="text-xs font-semibold text-[#0F766E]">Nhớ / Dễ</div>
            </div>
            <div className="rounded-2xl border-2 border-[#FCD34D] bg-[#FEF3C7]/70 p-4">
              <div className="text-2xl font-extrabold text-[#92400E]">{doneStats.forgot}</div>
              <div className="text-xs font-semibold text-[#92400E]">Cần ôn sớm</div>
            </div>
            {avgSpeaking !== null && (
              <div className="rounded-2xl border-2 border-[#FFB599] bg-[#FFEDE7] p-4">
                <div className="text-2xl font-extrabold text-[#8F2E00]">{avgSpeaking}%</div>
                <div className="text-xs font-semibold text-[#8F2E00]">Điểm phát âm TB</div>
              </div>
            )}
          </div>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={loadSession}
              className="cosmos-btn cosmos-btn-outline px-4 py-2.5 text-sm"
            >
              <RotateCcw className="h-4 w-4" /> Học lại lượt nữa
            </button>
            <Link
              to={backTo}
              className="cosmos-btn cosmos-btn-cobalt px-5 py-2.5 text-sm"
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
    <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-7 py-5 sm:py-6 space-y-5">
      {/* Option 1 Clean Studio Top Bar (Exact Option1FlashcardsSRS.html) */}
      <header className="rounded-2xl border-2 border-[#F0D5CB] bg-white px-4 sm:px-6 py-4 shadow-[0_4px_0_#F0D5CB] flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <Link
            to={backTo}
            className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#F0D5CB] bg-[#FFF1EC] px-3.5 py-2 text-xs font-headline font-bold text-[#261813] hover:border-[#B83B00] hover:text-[#8F2E00] transition-colors shrink-0"
          >
            <ArrowLeft className="h-4 w-4" /> Thoát
          </Link>

          <div className="min-w-0">
            <div className="font-headline text-sm sm:text-base font-bold text-[#261813] truncate">
              {title}
            </div>
            <div className="flex items-center gap-3 mt-1">
              <div className="w-36 sm:w-48 h-2 rounded-full bg-[#FFF1EC] overflow-hidden border border-[#F0D5CB]">
                <div
                  className="h-full rounded-full bg-[#B83B00] transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <span className="font-headline text-xs font-bold text-[#5A4138] tabular-nums shrink-0">
                Thẻ {index + 1} / {cards.length}
              </span>
            </div>
          </div>
        </div>

        {/* Study Mode Switcher Pills (Right side, exact Option 1 segmented bar) */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar shrink-0">
          {reviewMode && (
            <button
              type="button"
              onClick={() => loadSession({ forceShuffle: true })}
              title="Xáo trộn lại danh sách thẻ ôn"
              className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#F0D5CB] bg-[#FFF8F6] px-3 py-1.5 text-xs font-bold text-[#5A4138] hover:border-[#B83B00] shrink-0"
            >
              <Shuffle className="h-3.5 w-3.5 text-[#B83B00]" /> Xáo trộn
            </button>
          )}
          {!dueMode && !reviewMode && id && (
            <nav
              aria-label="Chế độ học"
              className="flex items-center gap-1 bg-[#FFF1EC] p-1 rounded-xl border-2 border-[#F0D5CB]"
            >
              {[
                { key: 'flashcards', label: 'Flashcards', to: `/decks/${id}/flashcards`, active: true },
                { key: 'quiz', label: 'Quiz', to: `/decks/${id}/quiz` },
                { key: 'typing', label: 'Gõ từ', to: `/decks/${id}/typing` },
                { key: 'match', label: 'Ghép cặp', to: `/decks/${id}/match` },
                { key: 'speaking', label: 'Luyện nói', to: `/decks/${id}/speaking`, icon: Mic }
              ].map((m) => (
                <Link
                  key={m.key}
                  to={m.to}
                  className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-headline font-bold whitespace-nowrap transition-colors ${
                    m.active
                      ? 'bg-[#B83B00] text-white shadow-[0_2px_0_#8F2E00]'
                      : 'text-[#5A4138] hover:text-[#261813]'
                  }`}
                >
                  {m.icon && <m.icon className="h-3.5 w-3.5" />}
                  <span>{m.label}</span>
                </Link>
              ))}
            </nav>
          )}
        </div>
      </header>

      {/* Review Mode Switcher, Scope Pills & Source Deck Pills */}
      {reviewMode && (
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <ReviewModeSwitcher activeMode="flashcards" />
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#5A4138]">
              <Layers className="h-3.5 w-3.5 text-[#B83B00]" />
              <span>
                Từ <strong>{decksIncluded.length}</strong> bộ · Tổng{' '}
                <strong>{totalMatching}</strong> thẻ khớp
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border-2 border-[#F0D5CB] bg-white px-3.5 py-2.5 shadow-2xs">
            {Object.entries(REVIEW_SCOPE_META)
              .filter(([k]) => (reviewDeckIds.length > 0 ? true : k !== 'all'))
              .map(([key, meta]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => updateReviewScope(key)}
                  className={`rounded-xl px-2.5 py-1 text-xs font-bold transition ${
                    reviewScope === key
                      ? 'bg-[#B83B00] text-white shadow-xs'
                      : 'bg-[#FFF1EC] text-[#5A4138] hover:bg-[#FFE9E2]'
                  }`}
                >
                  {meta.label}
                </button>
              ))}
          </div>
        </div>
      )}

      {error && (
        <div className="rounded-xl border-2 border-[#BA1A1A]/35 bg-[#FFDAD6] px-3.5 py-2.5 text-sm font-semibold text-[#93000A]">
          {error}
        </div>
      )}

      {/* Exact Option 1 8/4 Focus Studio */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left (8 cols): Flashcard 3D + Tactile SRS Rating */}
        <div className="xl:col-span-8 space-y-4">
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
                className="rounded-2xl border-2 border-[#BA1A1A]/35 bg-[#FFDAD6] px-3 py-3 text-center shadow-[0_4px_0_#F1B4AE] hover:brightness-95 active:translate-y-[2px] active:shadow-none transition disabled:opacity-50"
              >
                <div className="text-sm font-extrabold text-[#93000A]">1 · Quên</div>
                <div className="text-[11px] font-semibold text-[#93000A]/80">Ôn sau 10 phút</div>
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => handleRate(2)}
                className="rounded-2xl border-2 border-[#D97706]/40 bg-[#FEF3C7] px-3 py-3 text-center shadow-[0_4px_0_#FCD34D] hover:brightness-95 active:translate-y-[2px] active:shadow-none transition disabled:opacity-50"
              >
                <div className="text-sm font-extrabold text-[#92400E]">2 · Khó</div>
                <div className="text-[11px] font-semibold text-[#92400E]/80">Nhắc lại sớm</div>
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => handleRate(3)}
                className="rounded-2xl border-2 border-[#0F766E]/35 bg-[#CCFBF1] px-3 py-3 text-center shadow-[0_4px_0_#5EEAD4] hover:brightness-95 active:translate-y-[2px] active:shadow-none transition disabled:opacity-50"
              >
                <div className="text-sm font-extrabold text-[#0F766E]">3 · Nhớ</div>
                <div className="text-[11px] font-semibold text-[#0F766E]/80">1–3 ngày+</div>
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => handleRate(4)}
                className="rounded-2xl border-2 border-[#005DA8]/35 bg-[#EBF1FF] px-3 py-3 text-center shadow-[0_4px_0_#93C5FD] hover:brightness-95 active:translate-y-[2px] active:shadow-none transition disabled:opacity-50"
              >
                <div className="text-sm font-extrabold text-[#005DA8]">4 · Dễ</div>
                <div className="text-[11px] font-semibold text-[#005DA8]/80">Giãn dài hơn</div>
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                disabled={index === 0}
                onClick={() => goToCard(index - 1)}
                className="inline-flex items-center gap-1 rounded-2xl border-2 border-[#F0D5CB] bg-white px-3.5 py-2.5 text-xs font-bold text-[#5A4138] hover:bg-[#FFF1EC] disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" /> Trước
              </button>
              <button
                type="button"
                onClick={() => setFlipped(true)}
                className="flex-1 cosmos-btn cosmos-btn-cobalt px-6 py-3 text-sm"
              >
                Xem đáp án &amp; Ví dụ (Space)
              </button>
              <button
                type="button"
                disabled={index + 1 >= cards.length}
                onClick={() => goToCard(index + 1)}
                className="inline-flex items-center gap-1 rounded-2xl border-2 border-[#F0D5CB] bg-white px-3.5 py-2.5 text-xs font-bold text-[#5A4138] hover:bg-[#FFF1EC] disabled:opacity-40"
              >
                Sau <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}

          <div className="hidden sm:flex items-center justify-center gap-4 text-[11px] font-semibold text-[#8E7166] pt-1">
            <span><kbd className="rounded bg-[#FFF1EC] border border-[#F0D5CB] px-1.5 py-0.5 font-mono text-[#5A4138]">Space</kbd> lật thẻ</span>
            <span><kbd className="rounded bg-[#FFF1EC] border border-[#F0D5CB] px-1.5 py-0.5 font-mono text-[#5A4138]">H</kbd> gợi ý</span>
            <span><kbd className="rounded bg-[#FFF1EC] border border-[#F0D5CB] px-1.5 py-0.5 font-mono text-[#5A4138]">S</kbd> nghe</span>
            <span><kbd className="rounded bg-[#FFF1EC] border border-[#F0D5CB] px-1.5 py-0.5 font-mono text-[#5A4138]">D</kbd> chậm</span>
            <span><kbd className="rounded bg-[#FFF1EC] border border-[#F0D5CB] px-1.5 py-0.5 font-mono text-[#5A4138]">1–4</kbd> chấm nhớ</span>
          </div>
        </div>

        {/* Right (4 cols): Real-Time Pronunciation & Stress Inspector */}
        <div className="xl:col-span-4">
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
