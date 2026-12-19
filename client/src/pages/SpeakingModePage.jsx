import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Mic,
  RotateCcw,
  Sparkles,
  Volume2
} from 'lucide-react';
import { api } from '../api/client';
import PartOfSpeechBadge from '../components/PartOfSpeechBadge';
import PronunciationChecker from '../components/PronunciationChecker';
import StressGuidePanel from '../components/StressGuidePanel';
import { speakEnglish, speakSlow } from '../utils/speech';

const SPEAKING_SCOPE_LABELS = {
  studied: 'Thẻ đã học',
  remembered: 'Thẻ đã nhớ',
  weak: 'Thẻ cần ôn lại',
  mastered: 'Thẻ thuộc vững',
  unstudied: 'Thẻ mới chưa học'
};

export default function SpeakingModePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeScope = searchParams.get('scope') || '';

  const [decks, setDecks] = useState([]);
  const [selectedDeckId, setSelectedDeckId] = useState(id ? Number(id) : null);
  const [deck, setDeck] = useState(null);
  const [cards, setCards] = useState([]);
  const [index, setIndex] = useState(0);
  const [targetMode, setTargetMode] = useState('term'); // 'term' | 'sentence'
  const [scoresByCard, setScoresByCard] = useState({}); // { [cardId]: { termScore, sentenceScore, weakWords } }
  const [finished, setFinished] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function bootstrap() {
      setLoading(true);
      setError('');
      setIndex(0);
      setTargetMode('term');
      setScoresByCard({});
      setFinished(false);
      try {
        const listRes = await api.listDecks();
        if (!active) return;
        setDecks(listRes.decks);

        let targetId = id ? Number(id) : null;
        if (!targetId && listRes.decks.length > 0) {
          const todayDeck = listRes.decks.find(
            (d) =>
              d.category === 'Today Session' ||
              d.title.includes('[Today]') ||
              d.title.includes('Hôm nay')
          );
          targetId = (todayDeck || listRes.decks[0]).id;
        }
        setSelectedDeckId(targetId);

        if (targetId) {
          const deckRes = await api.getDeck(targetId);
          if (!active) return;
          setDeck(deckRes.deck);

          if (activeScope && SPEAKING_SCOPE_LABELS[activeScope]) {
            const scopedRes = await api.getReviewCards({
              scope: activeScope,
              deckIds: [targetId],
              limit: 100,
              shuffle: false
            });
            if (!active) return;
            setCards(scopedRes.cards || []);
          } else {
            setCards(deckRes.cards || []);
          }
        }
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }
    bootstrap();
    return () => {
      active = false;
    };
  }, [id, activeScope]);

  async function switchDeck(nextId) {
    const numId = Number(nextId);
    setSelectedDeckId(numId);
    setIndex(0);
    setTargetMode('term');
    setScoresByCard({});
    setFinished(false);
    setLoading(true);
    try {
      const res = await api.getDeck(numId);
      setDeck(res.deck);
      setCards(res.cards);
      if (id) {
        navigate(`/decks/${numId}/speaking`);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function resetSession() {
    setIndex(0);
    setTargetMode('term');
    setScoresByCard({});
    setFinished(false);
  }

  const currentCard = cards[index];
  const currentRecord = currentCard ? scoresByCard[currentCard.id] || {} : {};

  function handleScored(res) {
    if (!currentCard) return;
    setScoresByCard((prev) => {
      const cur = prev[currentCard.id] || { termScore: null, sentenceScore: null, weakWords: [] };
      const next = {
        ...cur,
        weakWords: res.weakWords?.length ? res.weakWords : cur.weakWords
      };
      if (targetMode === 'sentence') {
        next.sentenceScore = Math.max(cur.sentenceScore ?? 0, res.score);
      } else {
        next.termScore = Math.max(cur.termScore ?? 0, res.score);
      }
      return { ...prev, [currentCard.id]: next };
    });
  }

  async function handleNext(markAsRemembered = false) {
    if (markAsRemembered && currentCard) {
      api.reviewCard(currentCard.id, { rating: 3, mode: 'flashcard' }).catch(() => {});
    }
    if (index + 1 >= cards.length) {
      setFinished(true);
    } else {
      setIndex((i) => i + 1);
      setTargetMode('term');
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10">
        <div className="h-80 rounded-3xl bg-slate-200 animate-pulse" />
      </div>
    );
  }

  const backTo = id ? `/decks/${id}` : '/';

  if (!deck || cards.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 text-center">
        <div className="rounded-3xl border border-slate-200 bg-white p-10">
          <Mic className="mx-auto h-12 w-12 text-rose-400" />
          <h2 className="mt-4 text-xl font-bold text-slate-900">
            {activeScope && SPEAKING_SCOPE_LABELS[activeScope]
              ? `Chưa có thẻ nào thuộc nhóm "${SPEAKING_SCOPE_LABELS[activeScope]}"`
              : 'Chưa có thẻ để luyện nói'}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {activeScope && SPEAKING_SCOPE_LABELS[activeScope]
              ? 'Bạn có thể chuyển sang luyện toàn bộ bộ thẻ hoặc quay lại chi tiết bộ thẻ.'
              : 'Hãy chọn một bộ thẻ có từ vựng hoặc gõ /start để tạo bộ học hôm nay.'}
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2.5">
            {activeScope && (
              <button
                type="button"
                onClick={() => setSearchParams({})}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Luyện cả bộ thẻ
              </button>
            )}
            <Link
              to={backTo}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white"
            >
              <ArrowLeft className="h-4 w-4" /> Quay lại
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const allScores = Object.values(scoresByCard)
    .flatMap((r) => [r.termScore, r.sentenceScore])
    .filter((s) => s !== null && s !== undefined);
  const avgScore =
    allScores.length > 0 ? Math.round(allScores.reduce((a, b) => a + b, 0) / allScores.length) : 0;

  if (finished) {
    const needsReview = cards.filter((c) => {
      const r = scoresByCard[c.id];
      return !r || (r.termScore !== null && r.termScore < 80);
    });

    return (
      <div className="mx-auto max-w-2xl px-4 py-12 text-center">
        <div className="rounded-3xl border border-slate-200 bg-white p-10 shadow-md space-y-6">
          <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-500" />
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900">Hoàn thành phiên Luyện nói!</h2>
            <p className="mt-1 text-sm text-slate-500">{deck.title}</p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-rose-50 p-4">
              <div className="text-3xl font-extrabold text-rose-700">{avgScore}%</div>
              <div className="text-xs text-rose-700">Điểm phát âm trung bình</div>
            </div>
            <div className="rounded-2xl bg-indigo-50 p-4">
              <div className="text-3xl font-extrabold text-indigo-700">
                {Object.keys(scoresByCard).length}/{cards.length}
              </div>
              <div className="text-xs text-indigo-700">Thẻ đã luyện nói</div>
            </div>
          </div>

          {needsReview.length > 0 && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-left">
              <div className="text-xs font-bold text-amber-900 mb-2">
                Các cụm nên luyện thêm ({needsReview.length}):
              </div>
              <div className="flex flex-wrap gap-1.5">
                {needsReview.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => speakSlow(c.term)}
                    className="inline-flex items-center gap-1 rounded-lg bg-white border border-amber-200 px-2.5 py-1 text-xs font-semibold text-slate-800 hover:bg-amber-100"
                  >
                    <Volume2 className="h-3 w-3 text-amber-600" />
                    {c.term}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={resetSession}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <RotateCcw className="h-4 w-4" /> Luyện lại bộ này
            </button>
            <Link
              to={backTo}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Hoàn tất
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const progressPct = Math.round(((index + 1) / cards.length) * 100);
  const step1Done = (currentRecord.termScore ?? 0) >= 80;
  const step2Done = (currentRecord.sentenceScore ?? 0) >= 80;

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:py-8 space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to={backTo}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
        >
          <ArrowLeft className="h-4 w-4" /> Thoát
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-rose-600">
            Speaking &amp; Shadowing
          </span>
          {activeScope && SPEAKING_SCOPE_LABELS[activeScope] && (
            <button
              type="button"
              onClick={() => setSearchParams({})}
              title="Bấm để chuyển sang luyện toàn bộ bộ thẻ"
              className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 hover:bg-emerald-100"
            >
              <span>Đang ôn: {SPEAKING_SCOPE_LABELS[activeScope]}</span>
              <span className="text-emerald-500">×</span>
            </button>
          )}
          {decks.length > 1 && (
            <select
              value={selectedDeckId || ''}
              onChange={(e) => switchDeck(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 max-w-[260px]"
            >
              {decks.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.title} ({d.cardCount})
                </option>
              ))}
            </select>
          )}
        </div>

        <span className="rounded-xl bg-rose-50 px-3 py-1.5 text-xs font-extrabold text-rose-700">
          {index + 1} / {cards.length}
        </span>
      </div>

      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
        <div
          className="h-full rounded-full bg-gradient-to-r from-rose-500 to-indigo-600 transition-all"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Guided 2-step Shadowing Context */}
        <div className="lg:col-span-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <PartOfSpeechBadge value={currentCard.partOfSpeech} />
            <span className="text-xs font-semibold text-slate-400">
              Trọng âm chuẩn · 2 bước nói tự nhiên
            </span>
          </div>

          <div>
            <h2 className="text-3xl font-extrabold text-slate-900">{currentCard.term}</h2>
            {currentCard.phonetic && (
              <p className="mt-1 font-mono text-sm text-indigo-600">{currentCard.phonetic}</p>
            )}
            <p className="mt-2 text-base font-bold text-slate-700">{currentCard.meaningVi}</p>
          </div>

          {/* Interactive Word & Sentence Stress Guide */}
          <StressGuidePanel
            text={
              targetMode === 'sentence' && currentCard.exampleEn
                ? currentCard.exampleEn
                : currentCard.term
            }
            phonetic={targetMode === 'term' ? currentCard.phonetic || '' : ''}
            mode={targetMode}
          />

          {/* 2-Step Guided Progression */}
          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => setTargetMode('term')}
              className={`w-full rounded-2xl border p-3.5 text-left transition ${
                targetMode === 'term'
                  ? 'border-indigo-400 bg-indigo-50/50'
                  : 'border-slate-200 bg-white hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-indigo-700">
                  Bước 1 · Đọc chuẩn cụm từ
                </span>
                {step1Done ? (
                  <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
                    Đạt {currentRecord.termScore}%
                  </span>
                ) : (
                  <span className="text-[11px] text-slate-400">Mục tiêu ≥ 80%</span>
                )}
              </div>
              <div className="mt-1 text-sm font-semibold text-slate-900">{currentCard.term}</div>
            </button>

            {currentCard.exampleEn && (
              <button
                type="button"
                onClick={() => setTargetMode('sentence')}
                className={`w-full rounded-2xl border p-3.5 text-left transition ${
                  targetMode === 'sentence'
                    ? 'border-indigo-400 bg-indigo-50/50'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-indigo-700">
                    Bước 2 · Shadowing cả câu đời sống
                  </span>
                  {step2Done ? (
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
                      Đạt {currentRecord.sentenceScore}%
                    </span>
                  ) : (
                    <span className="text-[11px] text-slate-400">Nhấn để luyện câu</span>
                  )}
                </div>
                <div className="mt-1 text-sm font-semibold text-slate-900">“{currentCard.exampleEn}”</div>
                {currentCard.exampleVi && (
                  <div className="mt-0.5 text-xs text-slate-500">→ {currentCard.exampleVi}</div>
                )}
              </button>
            )}
          </div>

          {currentCard.memoryTip && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs text-amber-900 flex items-start gap-2">
              <Sparkles className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
              <span>
                <strong>Mẹo nhớ:</strong> {currentCard.memoryTip}
              </span>
            </div>
          )}

          <div className="flex flex-wrap gap-2.5 pt-2">
            {currentCard.exampleEn && targetMode === 'term' && (
              <button
                type="button"
                onClick={() => {
                  setTargetMode('sentence');
                  speakEnglish(currentCard.exampleEn);
                }}
                className="flex-1 rounded-xl border border-indigo-200 bg-indigo-50 py-2.5 text-xs font-bold text-indigo-700 hover:bg-indigo-100"
              >
                Chuyển sang Bước 2 (Đọc câu)
              </button>
            )}
            <button
              type="button"
              onClick={() => handleNext(step1Done || step2Done)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-indigo-700"
            >
              {index + 1 >= cards.length ? 'Hoàn thành phiên nói' : 'Thẻ tiếp theo'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Right: Pronunciation Checker */}
        <div className="lg:col-span-6">
          <PronunciationChecker
            card={currentCard}
            targetMode={targetMode}
            onTargetModeChange={setTargetMode}
            onScored={handleScored}
          />
        </div>
      </div>
    </div>
  );
}
