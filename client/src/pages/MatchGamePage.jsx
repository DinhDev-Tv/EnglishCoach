import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Layers, Lightbulb, RotateCcw, Timer, Volume2 } from 'lucide-react';
import { api } from '../api/client';
import PartOfSpeechBadge from '../components/PartOfSpeechBadge';
import ReviewModeSwitcher from '../components/ReviewModeSwitcher';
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

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function chunkIntoBoards(cards, size = 6) {
  const shuffled = shuffle(cards);
  const boards = [];
  for (let i = 0; i < shuffled.length; i += size) {
    boards.push(shuffled.slice(i, i + size));
  }
  // Merge trailing 1-card remainder into previous board so every board has >= 2 pairs
  if (boards.length > 1 && boards[boards.length - 1].length === 1) {
    const last = boards.pop();
    boards[boards.length - 1].push(last[0]);
  }
  return boards;
}

function buildTilesForBoard(chosenCards) {
  return shuffle([
    ...chosenCards.map((c) => ({
      uid: `en-${c.id}`,
      cardId: c.id,
      text: c.term,
      partOfSpeech: c.partOfSpeech,
      kind: 'en'
    })),
    ...chosenCards.map((c) => ({
      uid: `vi-${c.id}`,
      cardId: c.id,
      text: c.meaningVi,
      kind: 'vi'
    }))
  ]);
}

export default function MatchGamePage({ reviewMode = false }) {
  const { id } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const reviewScope = searchParams.get('scope') || 'remembered';
  const rawDeckIds = searchParams.get('deckIds') || '';
  const reviewDeckIds = rawDeckIds
    .split(',')
    .map((s) => Number(s.trim()))
    .filter((n) => Number.isInteger(n) && n > 0);

  const [title, setTitle] = useState('Ghép cặp');
  const [decksIncluded, setDecksIncluded] = useState([]);
  const [allCards, setAllCards] = useState([]);
  const [boardsQueue, setBoardsQueue] = useState([]);
  const [boardIdx, setBoardIdx] = useState(0);
  const [tiles, setTiles] = useState([]);
  const [selected, setSelected] = useState([]);
  const [matchedIds, setMatchedIds] = useState([]);
  const [mismatchIds, setMismatchIds] = useState([]);
  const [hintedCardId, setHintedCardId] = useState(null);
  const [round, setRound] = useState(1);
  const [roundMistakeIds, setRoundMistakeIds] = useState([]);
  const [totalMistakes, setTotalMistakes] = useState(0);
  const [roundBanner, setRoundBanner] = useState('');
  const [gameFinished, setGameFinished] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [running, setRunning] = useState(false);
  const [bestTimeMs, setBestTimeMs] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  function startNewGame(sourceCards) {
    if (!sourceCards || sourceCards.length < 2) {
      setBoardsQueue([]);
      setTiles([]);
      setRunning(false);
      setGameFinished(false);
      return;
    }
    const boards = chunkIntoBoards(sourceCards, 6);
    setBoardsQueue(boards);
    setBoardIdx(0);
    setTiles(buildTilesForBoard(boards[0]));
    setSelected([]);
    setMatchedIds([]);
    setMismatchIds([]);
    setHintedCardId(null);
    setRound(1);
    setRoundMistakeIds([]);
    setTotalMistakes(0);
    setRoundBanner('');
    setGameFinished(false);
    setElapsedMs(0);
    setRunning(true);
  }

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        if (reviewMode) {
          const res = await api.getReviewCards({
            scope: reviewScope,
            deckIds: reviewDeckIds,
            limit: 40,
            shuffle: true
          });
          if (!active) return;
          const decksList = res.decksIncluded || [];
          setDecksIncluded(decksList);
          const scopeLabel = REVIEW_SCOPE_LABELS[reviewScope] || 'Ôn tập tổng hợp';
          setTitle(
            reviewDeckIds.length > 1
              ? `${scopeLabel} (${reviewDeckIds.length} bộ thẻ)`
              : decksList.length === 1 && reviewDeckIds.length === 1
              ? `${scopeLabel} · ${decksList[0].title}`
              : `${scopeLabel} · Ghép cặp`
          );
          setAllCards(res.cards);
          startNewGame(res.cards);
        } else {
          const res = await api.getDeck(id);
          if (!active) return;
          setDecksIncluded(res.deck ? [res.deck] : []);
          setTitle(res.deck.title);
          setAllCards(res.cards);
          startNewGame(res.cards);
        }
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [id, reviewMode, reviewScope, rawDeckIds]);

  useEffect(() => {
    if (!running) return undefined;
    const started = Date.now() - elapsedMs;
    const timer = setInterval(() => {
      setElapsedMs(Date.now() - started);
    }, 100);
    return () => clearInterval(timer);
  }, [running]);

  function updateReviewScope(nextScope) {
    const next = new URLSearchParams(searchParams);
    next.set('scope', nextScope);
    setSearchParams(next);
  }

  async function handleTileClick(tile) {
    if (matchedIds.includes(tile.cardId)) return;
    if (selected.some((s) => s.uid === tile.uid)) {
      setSelected([]);
      return;
    }
    if (mismatchIds.length > 0) return;

    // Clicking two tiles on the same side swaps selection smoothly instead of penalizing
    if (selected.length === 1 && selected[0].kind === tile.kind) {
      setSelected([tile]);
      return;
    }

    const nextSelected = [...selected, tile];
    setSelected(nextSelected);

    if (nextSelected.length === 2) {
      const [first, second] = nextSelected;
      if (first.cardId === second.cardId && first.kind !== second.kind) {
        const nextMatched = [...matchedIds, first.cardId];
        setMatchedIds(nextMatched);
        setSelected([]);
        if (hintedCardId === first.cardId) {
          setHintedCardId(null);
        }

        api.reviewCard(first.cardId, { rating: 3, mode: 'match' }).catch(() => {});

        if (nextMatched.length * 2 === tiles.length) {
          if (boardIdx + 1 < boardsQueue.length) {
            const nextBoardIndex = boardIdx + 1;
            setTimeout(() => {
              setBoardIdx(nextBoardIndex);
              setTiles(buildTilesForBoard(boardsQueue[nextBoardIndex]));
              setSelected([]);
              setMatchedIds([]);
              setMismatchIds([]);
              setHintedCardId(null);
            }, 350);
          } else if (roundMistakeIds.length > 0) {
            // Loop wrong-matched cards into next round until 100% clean
            let retryCards = allCards.filter((c) => roundMistakeIds.includes(c.id));
            if (retryCards.length === 1 && allCards.length >= 2) {
              const extra = allCards.find((c) => c.id !== retryCards[0].id);
              if (extra) retryCards = [...retryCards, extra];
            }
            const nextRound = round + 1;
            const nextBoards = chunkIntoBoards(retryCards, 6);
            setTimeout(() => {
              setBoardsQueue(nextBoards);
              setBoardIdx(0);
              setTiles(buildTilesForBoard(nextBoards[0]));
              setSelected([]);
              setMatchedIds([]);
              setMismatchIds([]);
              setHintedCardId(null);
              setRound(nextRound);
              setRoundMistakeIds([]);
              setRoundBanner(
                `Vòng ${nextRound}: Ghép lại ${roundMistakeIds.length} cặp vừa nhầm — Ghép chuẩn 100% mới kết thúc!`
              );
            }, 450);
          } else {
            setRunning(false);
            setGameFinished(true);
            setBestTimeMs((prev) => (prev === null || elapsedMs < prev ? elapsedMs : prev));
          }
        }
      } else {
        const updatedMistakeIds = [...new Set([...roundMistakeIds, first.cardId, second.cardId])];
        setRoundMistakeIds(updatedMistakeIds);
        setTotalMistakes((m) => m + 1);
        setMismatchIds([first.uid, second.uid]);

        api.reviewCard(first.cardId, { rating: 1, mode: 'match' }).catch(() => {});
        api.reviewCard(second.cardId, { rating: 1, mode: 'match' }).catch(() => {});

        setTimeout(() => {
          setMismatchIds([]);
          setSelected([]);
        }, 450);
      }
    }
  }

  const backTo = reviewMode
    ? reviewDeckIds.length === 1
      ? `/decks/${reviewDeckIds[0]}`
      : '/decks'
    : `/decks/${id}`;

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <div className="h-72 rounded-3xl bg-slate-200 animate-pulse" />
      </div>
    );
  }

  if (error || allCards.length < 2) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 space-y-4">
        {reviewMode && (
          <div className="flex justify-center">
            <ReviewModeSwitcher activeMode="match" />
          </div>
        )}
        <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center">
          <p className="text-sm text-slate-600">
            {error || 'Cần tối thiểu 2 thẻ phù hợp để chơi chế độ Ghép cặp.'}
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

  const secondsDisplay = (elapsedMs / 1000).toFixed(1);
  const hintedCard = hintedCardId ? allCards.find((c) => c.id === hintedCardId) || null : null;

  function handleHintPair() {
    if (gameFinished || tiles.length === 0) return;
    if (selected.length === 1 && !matchedIds.includes(selected[0].cardId)) {
      setHintedCardId(selected[0].cardId);
      return;
    }
    const unmatchedTile = tiles.find((t) => !matchedIds.includes(t.cardId));
    if (unmatchedTile) {
      setHintedCardId(unmatchedTile.cardId);
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link to={backTo} className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600">
          <ArrowLeft className="h-4 w-4" /> Thoát
        </Link>
        <div className="text-center">
          <div className="text-xs font-semibold text-slate-400">
            GHÉP CẶP (MATCH) · VÒNG {round} {boardsQueue.length > 1 ? `· BẢNG ${boardIdx + 1}/${boardsQueue.length}` : ''}
          </div>
          <div className="text-sm font-bold text-slate-800">{title}</div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {!gameFinished && tiles.length > 0 && (
            <button
              type="button"
              onClick={handleHintPair}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-800 hover:bg-amber-100 transition"
              title="Phát sáng 1 cặp đúng trên bảng (ưu tiên ô bạn đang chọn)"
            >
              <Lightbulb className="h-3.5 w-3.5 text-amber-600" />
              Gợi ý 1 cặp
            </button>
          )}
          {roundMistakeIds.length > 0 && !gameFinished && (
            <span className="rounded-xl bg-amber-100 px-2.5 py-1.5 text-xs font-bold text-amber-800">
              Cần ghép lại: {roundMistakeIds.length} cặp
            </span>
          )}
          <div className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 px-3 py-1.5 font-mono text-sm font-bold text-indigo-700">
            <Timer className="h-4 w-4" />
            {secondsDisplay}s
          </div>
        </div>
      </div>

      {reviewMode && (
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <ReviewModeSwitcher activeMode="match" />
            <span className="inline-flex items-center gap-1 text-xs text-slate-500">
              <Layers className="h-3.5 w-3.5 text-indigo-500" />
              {decksIncluded.length} bộ · {allCards.length} thẻ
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

      {hintedCard && !gameFinished && (
        <div className="rounded-2xl border-2 border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-950 flex flex-wrap items-start justify-between gap-2">
          <div className="space-y-1 min-w-0 flex-1">
            <div className="font-extrabold text-amber-800 flex items-center gap-1.5">
              <Lightbulb className="h-3.5 w-3.5 text-amber-600 shrink-0" />
              <span>Cặp đang phát sáng: “{hintedCard.term}”</span>
            </div>
            {hintedCard.collocation && (
              <div>
                <strong>Cụm hay gặp:</strong> {hintedCard.collocation}
              </div>
            )}
            {hintedCard.exampleEn && (
              <div className="italic">
                “{hintedCard.exampleEn}”
              </div>
            )}
            {hintedCard.memoryTip && (
              <div>
                <strong>Mẹo nhớ:</strong> {hintedCard.memoryTip}
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => speakEnglish(hintedCard.term)}
            className="inline-flex items-center gap-1 rounded-xl border border-amber-300 bg-white px-2.5 py-1.5 text-xs font-bold text-amber-800 hover:bg-amber-100 shrink-0"
          >
            <Volume2 className="h-3.5 w-3.5" />
            Nghe
          </button>
        </div>
      )}

      {roundBanner && !gameFinished && (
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

      {gameFinished ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-md">
          <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-500" />
          <h2 className="mt-4 text-2xl font-extrabold text-slate-900">100% Ghép chuẩn — Hoàn thành!</h2>
          <p className="mt-2 text-base font-bold text-indigo-600">Thời gian: {secondsDisplay} giây</p>
          <div className="mt-4 flex flex-wrap justify-center gap-3 text-xs text-slate-600">
            <span className="rounded-xl bg-slate-100 px-3 py-1.5 font-semibold">
              Số vòng: {round}
            </span>
            <span className="rounded-xl bg-amber-50 px-3 py-1.5 font-semibold text-amber-800">
              Lượt nhầm đã sửa: {totalMistakes}
            </span>
            {bestTimeMs !== null && (
              <span className="rounded-xl bg-emerald-50 px-3 py-1.5 font-semibold text-emerald-700">
                Kỷ lục phiên này: {(bestTimeMs / 1000).toFixed(1)}s
              </span>
            )}
          </div>
          <div className="mt-6 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => startNewGame(allCards)}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              <RotateCcw className="h-4 w-4" /> Chơi ván mới
            </button>
            <Link
              to={backTo}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              {reviewMode ? 'Về trang Bộ thẻ' : 'Về bộ thẻ'}
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
          {tiles.map((tile) => {
            const isMatched = matchedIds.includes(tile.cardId);
            const isSelected = selected.some((s) => s.uid === tile.uid);
            const isMismatch = mismatchIds.includes(tile.uid);
            const isHinted = !isMatched && hintedCardId === tile.cardId;

            let cls =
              'border-slate-200 bg-white text-slate-800 hover:border-indigo-300 hover:shadow-sm';
            if (isMatched) {
              cls = 'border-emerald-200 bg-emerald-50 text-emerald-600 opacity-35 pointer-events-none';
            } else if (isMismatch) {
              cls = 'border-rose-400 bg-rose-50 text-rose-700 scale-95';
            } else if (isSelected) {
              cls = 'border-indigo-600 bg-indigo-50 text-indigo-900 ring-2 ring-indigo-200';
            } else if (isHinted) {
              cls = 'border-amber-400 bg-amber-50 text-amber-950 ring-2 ring-amber-300 shadow-sm';
            }

            return (
              <button
                key={tile.uid}
                type="button"
                onClick={() => handleTileClick(tile)}
                className={`min-h-[108px] rounded-2xl border-2 p-4 text-center flex flex-col items-center justify-center transition ${cls}`}
              >
                <span className="mb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {tile.kind === 'en' ? 'English' : 'Tiếng Việt'}
                </span>
                <span className="text-sm font-bold leading-snug">{tile.text}</span>
                {tile.kind === 'en' && tile.partOfSpeech && (
                  <PartOfSpeechBadge value={tile.partOfSpeech} compact className="mt-1.5" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
