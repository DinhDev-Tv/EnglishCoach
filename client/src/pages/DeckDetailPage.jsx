import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  Check,
  CheckCircle2,
  CheckSquare,
  Edit3,
  Keyboard,
  Layers,
  Lightbulb,
  Loader2,
  Mic,
  Plus,
  Puzzle,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  Volume2,
  X
} from 'lucide-react';
import { api } from '../api/client';
import CardModal from '../components/CardModal';
import PartOfSpeechBadge from '../components/PartOfSpeechBadge';
import { getPartOfSpeechMeta, POS_GROUP_META } from '../utils/partOfSpeech';
import { speakEnglish } from '../utils/speech';

function isCardStudied(card) {
  return Boolean(card.lastReviewedAt || (card.repetitions || 0) >= 1 || (card.lapseCount || 0) > 0);
}

function isCardRemembered(card) {
  return (card.repetitions || 0) >= 1;
}

function isCardMastered(card) {
  return (card.repetitions || 0) >= 2 && (card.intervalDays || 0) >= 3;
}

function isCardWeak(card) {
  return (
    (card.lapseCount || 0) > 0 ||
    (card.easeFactor !== null && card.easeFactor !== undefined && Number(card.easeFactor) < 2.4) ||
    (Boolean(card.lastReviewedAt) && (card.repetitions || 0) === 0)
  );
}

function getSrsBadge(card) {
  if (isCardMastered(card)) {
    return {
      label: `Đã thuộc (${card.intervalDays}d)`,
      cls: 'bg-emerald-50 text-emerald-700 border-emerald-200'
    };
  }
  if (isCardRemembered(card)) {
    return {
      label: `Đã nhớ (${card.intervalDays || 1}d)`,
      cls: 'bg-teal-50 text-teal-700 border-teal-200'
    };
  }
  if (!isCardStudied(card)) {
    return {
      label: 'Thẻ mới',
      cls: 'bg-slate-100 text-slate-600 border-slate-200'
    };
  }
  return {
    label: 'Cần ôn lại',
    cls: 'bg-amber-50 text-amber-700 border-amber-200'
  };
}

export default function DeckDetailPage() {
  const { id } = useParams();
  const [deck, setDeck] = useState(null);
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingCard, setEditingCard] = useState(null);
  const [cardSearch, setCardSearch] = useState('');
  const [cardFilter, setCardFilter] = useState('all'); // all | studied | remembered | weak | unstudied
  const [posFilter, setPosFilter] = useState('all'); // all | noun | verb | adjective | adverb | preposition | idiom | phrase
  const [reviewScope, setReviewScope] = useState('studied'); // studied | remembered | weak | unstudied
  const [markingCardId, setMarkingCardId] = useState(null);

  async function load({ silent = false } = {}) {
    if (!silent) setLoading(true);
    try {
      const res = await api.getDeck(id);
      setDeck(res.deck);
      setCards(res.cards || []);
    } catch (err) {
      setError(err.message);
    } finally {
      if (!silent) setLoading(false);
    }
  }

  useEffect(() => {
    setCardFilter('all');
    setPosFilter('all');
    setCardSearch('');
    setReviewScope('studied');
    load();
  }, [id]);

  const counts = useMemo(() => {
    let studied = 0;
    let remembered = 0;
    let mastered = 0;
    let weak = 0;
    let unstudied = 0;

    for (const c of cards) {
      if (isCardStudied(c)) studied += 1;
      else unstudied += 1;
      if (isCardRemembered(c)) remembered += 1;
      if (isCardMastered(c)) mastered += 1;
      if (isCardWeak(c)) weak += 1;
    }

    return { total: cards.length, studied, remembered, mastered, weak, unstudied };
  }, [cards]);

  async function handleSaveCard(payload) {
    if (editingCard) {
      await api.updateCard(editingCard.id, payload);
    } else {
      await api.createCard(id, payload);
    }
    await load({ silent: true });
  }

  async function handleDeleteCard(card) {
    if (!window.confirm(`Xoá thẻ "${card.term}"?`)) return;
    await api.deleteCard(card.id);
    await load({ silent: true });
  }

  async function handleQuickReviewMark(card, rating) {
    if (markingCardId) return;
    setMarkingCardId(card.id);
    try {
      const res = await api.reviewCard(card.id, { rating, mode: 'flashcard' });
      if (res?.card) {
        setCards((prev) => prev.map((c) => (c.id === card.id ? { ...c, ...res.card } : c)));
      }
      // Refresh deck aggregate counters silently
      await load({ silent: true });
    } catch (err) {
      setError(err.message || 'Không cập nhật được trạng thái thẻ.');
    } finally {
      setMarkingCardId(null);
    }
  }

  const posCounts = useMemo(() => {
    const map = { all: cards.length };
    for (const c of cards) {
      const grp = getPartOfSpeechMeta(c.partOfSpeech).group;
      map[grp] = (map[grp] || 0) + 1;
    }
    return map;
  }, [cards]);

  const filteredCards = useMemo(() => {
    const q = cardSearch.trim().toLowerCase();
    return cards.filter((card) => {
      if (cardFilter === 'studied' && !isCardStudied(card)) return false;
      if (cardFilter === 'remembered' && !isCardRemembered(card)) return false;
      if (cardFilter === 'weak' && !isCardWeak(card)) return false;
      if (cardFilter === 'unstudied' && isCardStudied(card)) return false;

      const posMeta = getPartOfSpeechMeta(card.partOfSpeech);
      if (posFilter !== 'all' && posMeta.group !== posFilter) return false;

      if (!q) return true;
      return `${card.term || ''} ${card.meaningVi || ''} ${card.collocation || ''} ${card.partOfSpeech || ''} ${posMeta.fullLabel}`
        .toLowerCase()
        .includes(q);
    });
  }, [cards, cardFilter, posFilter, cardSearch]);

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10 space-y-4">
        <div className="h-36 rounded-2xl bg-slate-200 animate-pulse" />
        <div className="h-44 rounded-2xl bg-slate-200 animate-pulse" />
      </div>
    );
  }

  if (error || !deck) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10">
        <Link to="/decks" className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600">
          <ArrowLeft className="h-4 w-4" /> Quay lại danh sách
        </Link>
        <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error || 'Không tìm thấy bộ thẻ.'}
        </div>
      </div>
    );
  }

  const studiedPct = counts.total > 0 ? Math.round((counts.studied / counts.total) * 100) : 0;

  const reviewScopeOptions = [
    {
      id: 'studied',
      label: 'Tất cả đã học',
      count: counts.studied,
      activeCls: 'border-[#059669] bg-[#059669] text-white',
      idleCls: 'border-emerald-200 bg-white text-emerald-800 hover:bg-emerald-50'
    },
    {
      id: 'remembered',
      label: 'Đã nhớ',
      count: counts.remembered,
      activeCls: 'border-[#0D9488] bg-[#0D9488] text-white',
      idleCls: 'border-teal-200 bg-white text-teal-800 hover:bg-teal-50'
    },
    {
      id: 'weak',
      label: 'Cần ôn lại',
      count: counts.weak,
      activeCls: 'border-[#D97706] bg-[#F59E0B] text-white',
      idleCls: 'border-amber-200 bg-white text-amber-800 hover:bg-amber-50'
    },
    {
      id: 'unstudied',
      label: 'Chỉ thẻ mới chưa học',
      count: counts.unstudied,
      activeCls: 'border-[#2563EB] bg-[#2563EB] text-white',
      idleCls: 'border-blue-200 bg-white text-blue-800 hover:bg-blue-50'
    }
  ];

  const activeReviewOpt =
    reviewScopeOptions.find((o) => o.id === reviewScope) || reviewScopeOptions[0];
  const activeScopeCount = activeReviewOpt.count;

  const scopedReviewModes = [
    {
      id: 'flashcards',
      title: 'Flashcards',
      desc: 'Lật thẻ & chấm SRS',
      icon: Layers,
      to: `/study/review?scope=${reviewScope}&deckIds=${deck.id}&limit=100`,
      minCards: 1,
      btnCls: 'cosmos-btn-cobalt'
    },
    {
      id: 'quiz',
      title: 'Quiz',
      desc: 'Trắc nghiệm lặp câu sai',
      icon: CheckSquare,
      to: `/study/review/quiz?scope=${reviewScope}&deckIds=${deck.id}&limit=50`,
      minCards: 1,
      btnCls: 'cosmos-btn-cyan'
    },
    {
      id: 'typing',
      title: 'Gõ từ',
      desc: 'Gõ chính tả ghi nhớ sâu',
      icon: Keyboard,
      to: `/study/review/typing?scope=${reviewScope}&deckIds=${deck.id}&limit=50`,
      minCards: 1,
      btnCls: 'cosmos-btn-gold'
    },
    {
      id: 'match',
      title: 'Ghép cặp',
      desc: 'Đua tốc độ nối nghĩa',
      icon: Puzzle,
      to: `/study/review/match?scope=${reviewScope}&deckIds=${deck.id}&limit=50`,
      minCards: 2,
      btnCls: 'cosmos-btn-nebula'
    },
    {
      id: 'speaking',
      title: 'Luyện nói',
      desc: 'Đọc & chấm phát âm',
      icon: Mic,
      to: `/decks/${deck.id}/speaking?scope=${reviewScope}`,
      minCards: 1,
      btnCls: 'cosmos-btn-coral'
    }
  ];

  const studyModes = [
    {
      title: 'Flashcards (SRS)',
      desc: 'Lật thẻ 3D & chấm độ nhớ để lặp lại ngắt quãng',
      icon: Layers,
      to: `/decks/${deck.id}/flashcards`,
      color: 'bg-indigo-50 text-indigo-600'
    },
    {
      title: 'Quiz Trắc nghiệm',
      desc: 'Chọn nghĩa nhanh theo phong cách OpenQuiz',
      icon: CheckSquare,
      to: `/decks/${deck.id}/quiz`,
      color: 'bg-emerald-50 text-emerald-600'
    },
    {
      title: 'Gõ từ (Active Recall)',
      desc: 'Nhìn nghĩa tiếng Việt & tự gõ chính xác cụm từ',
      icon: Keyboard,
      to: `/decks/${deck.id}/typing`,
      color: 'bg-amber-50 text-amber-600'
    },
    {
      title: 'Ghép cặp (Match)',
      desc: 'Đua tốc độ nối cặp từ tiếng Anh & nghĩa Việt',
      icon: Puzzle,
      to: `/decks/${deck.id}/match`,
      color: 'bg-violet-50 text-violet-600'
    },
    {
      title: 'Luyện nói & Phát âm',
      desc: 'Đọc thành tiếng, chấm điểm từng từ & shadowing',
      icon: Mic,
      to: `/decks/${deck.id}/speaking`,
      color: 'bg-rose-50 text-rose-600'
    }
  ];

  const listFilterTabs = [
    { id: 'all', label: 'Tất cả', count: counts.total },
    { id: 'studied', label: 'Đã học', count: counts.studied },
    { id: 'remembered', label: 'Đã nhớ', count: counts.remembered },
    { id: 'weak', label: 'Cần ôn lại', count: counts.weak },
    { id: 'unstudied', label: 'Chưa học', count: counts.unstudied }
  ];

  return (
    <div className="mx-auto max-w-6xl px-3.5 sm:px-6 py-5 sm:py-8 space-y-6 sm:space-y-7">
      {/* ==================== HEADER ==================== */}
      <div>
        <Link
          to="/decks"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-500 hover:text-[#2563EB]"
        >
          <ArrowLeft className="h-4 w-4" /> Bộ thẻ học
        </Link>

        <div className="mt-3 flex flex-col md:flex-row md:items-start md:justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mb-2">
              <span className="rounded-full bg-slate-100 px-3 py-0.5 text-xs font-bold text-slate-700">
                {deck.category}
              </span>
              <span className="rounded-full bg-blue-50 px-3 py-0.5 text-xs font-bold text-[#1D4ED8]">
                {deck.level}
              </span>
              {deck.source === 'mcp_teacher' && (
                <span className="inline-flex items-center gap-1 rounded-full bg-violet-50 px-3 py-0.5 text-xs font-bold text-violet-700">
                  <Sparkles className="h-3.5 w-3.5" /> Giáo viên AI (MCP)
                </span>
              )}
            </div>
            <h1 className="text-xl sm:text-3xl font-black text-slate-900 leading-snug break-words">
              {deck.title}
            </h1>
            {deck.description && (
              <p className="mt-1.5 text-xs sm:text-sm font-semibold text-slate-600">
                {deck.description}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {counts.studied > 0 && (
              <Link
                to={`/study/review?scope=studied&deckIds=${deck.id}&limit=100`}
                className="flex-1 sm:flex-initial cosmos-btn cosmos-btn-cyan px-4 py-2.5 text-xs sm:text-sm"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Ôn đã học ({counts.studied})</span>
              </Link>
            )}
            <button
              type="button"
              onClick={() => {
                setEditingCard(null);
                setModalOpen(true);
              }}
              className="flex-1 sm:flex-initial cosmos-btn cosmos-btn-cobalt px-4 py-2.5 text-xs sm:text-sm"
            >
              <Plus className="h-4 w-4" />
              <span>Thêm thẻ mới</span>
            </button>
          </div>
        </div>
      </div>

      {/* ==================== DEDICATED STUDIED CARDS REVIEW PANEL ==================== */}
      <section
        className={`rounded-3xl border-2 border-b-4 p-4 sm:p-6 space-y-4 transition-colors ${
          counts.studied > 0
            ? 'border-emerald-300 bg-gradient-to-br from-emerald-50/70 via-white to-blue-50/50'
            : 'border-[#CBD5E1] bg-gradient-to-br from-slate-50 via-white to-blue-50/40'
        }`}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-0.5 text-[11px] font-black uppercase tracking-wider text-white ${
                  counts.studied > 0 ? 'bg-emerald-600' : 'bg-[#2563EB]'
                }`}
              >
                <RotateCcw className="h-3 w-3" />
                Ôn lại thẻ đã học trong bộ này
              </span>
              <span className="rounded-lg bg-white border border-slate-200 px-2.5 py-0.5 text-[11px] font-extrabold text-slate-700">
                Đã học {counts.studied}/{counts.total} thẻ ({studiedPct}%)
              </span>
            </div>
            <h2 className="text-base sm:text-lg font-black text-slate-900">
              {counts.studied > 0
                ? `Ôn riêng ${activeScopeCount} thẻ thuộc nhóm "${activeReviewOpt.label}" mà không bị trộn cả bộ ${counts.total} từ`
                : 'Khu vực ôn riêng cho các thẻ bạn đã học qua'}
            </h2>
          </div>

          {/* 4 Mini Progress Chips */}
          <div className="grid grid-cols-4 gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setReviewScope('studied');
                setCardFilter('studied');
              }}
              className="rounded-xl border border-emerald-200 bg-white px-2.5 py-1.5 text-center hover:bg-emerald-50 transition"
            >
              <div className="text-sm sm:text-base font-black text-emerald-700">{counts.studied}</div>
              <div className="text-[10px] font-bold text-slate-500 truncate">Đã học</div>
            </button>
            <button
              type="button"
              onClick={() => {
                setReviewScope('remembered');
                setCardFilter('remembered');
              }}
              className="rounded-xl border border-teal-200 bg-white px-2.5 py-1.5 text-center hover:bg-teal-50 transition"
            >
              <div className="text-sm sm:text-base font-black text-teal-700">{counts.remembered}</div>
              <div className="text-[10px] font-bold text-slate-500 truncate">Đã nhớ</div>
            </button>
            <button
              type="button"
              onClick={() => {
                setReviewScope('weak');
                setCardFilter('weak');
              }}
              className="rounded-xl border border-amber-200 bg-white px-2.5 py-1.5 text-center hover:bg-amber-50 transition"
            >
              <div className="text-sm sm:text-base font-black text-amber-700">{counts.weak}</div>
              <div className="text-[10px] font-bold text-slate-500 truncate">Cần ôn</div>
            </button>
            <button
              type="button"
              onClick={() => {
                setReviewScope('unstudied');
                setCardFilter('unstudied');
              }}
              className="rounded-xl border border-blue-200 bg-white px-2.5 py-1.5 text-center hover:bg-blue-50 transition"
            >
              <div className="text-sm sm:text-base font-black text-[#2563EB]">{counts.unstudied}</div>
              <div className="text-[10px] font-bold text-slate-500 truncate">Thẻ mới</div>
            </button>
          </div>
        </div>

        {/* Deck Studied Progress Bar */}
        <div className="cosmos-progress-track h-2.5">
          <div
            className="cosmos-progress-fill bg-gradient-to-r from-emerald-500 to-[#2563EB]"
            style={{ width: `${Math.max(counts.studied > 0 ? 4 : 0, studiedPct)}%` }}
          />
        </div>

        {counts.studied === 0 ? (
          <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-white/90 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1 text-xs sm:text-sm text-slate-600">
              <p className="font-bold text-slate-800">
                Bạn chưa học thẻ nào trong bộ này (0/{counts.total}).
              </p>
              <p className="text-xs font-medium text-slate-500">
                Hãy bấm <strong>Học Flashcards</strong> hoặc bấm nút{' '}
                <span className="inline-flex items-center gap-0.5 rounded bg-emerald-50 px-1.5 py-0.5 font-bold text-emerald-700">
                  <Check className="h-3 w-3" /> Đánh dấu đã học
                </span>{' '}
                ở từng từ bên dưới — các thẻ đã học sẽ lập tức gom về đây để bạn ôn lại bằng cả 5 chế độ (Flashcards, Quiz, Gõ từ, Ghép cặp, Luyện nói)!
              </p>
            </div>
            {counts.total > 0 && (
              <Link
                to={`/decks/${deck.id}/flashcards`}
                className="cosmos-btn cosmos-btn-cobalt px-4 py-2.5 text-xs uppercase shrink-0"
              >
                <BookOpen className="h-4 w-4" />
                <span>Học thẻ đầu tiên</span>
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-3.5">
            {/* Scope Picker Pills */}
            <div className="flex items-center gap-2 overflow-x-auto pb-0.5 no-scrollbar">
              {reviewScopeOptions.map((opt) => {
                const active = reviewScope === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setReviewScope(opt.id)}
                    className={`inline-flex items-center gap-1.5 rounded-xl border-2 px-3 py-1.5 text-xs font-extrabold whitespace-nowrap shrink-0 transition ${
                      active ? `${opt.activeCls} shadow-xs` : opt.idleCls
                    }`}
                  >
                    <span>{opt.label}</span>
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-black ${
                        active ? 'bg-white/25 text-white' : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {opt.count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* 5 Scoped Quick Review Launchers */}
            {activeScopeCount === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-xs font-semibold text-slate-600 flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-amber-500 shrink-0" />
                <span>
                  Hiện có <strong>0 thẻ</strong> trong nhóm &ldquo;{activeReviewOpt.label}&rdquo;. Hãy chọn nhóm khác phía trên (ví dụ <strong>Tất cả đã học · {counts.studied}</strong>).
                </span>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
                {scopedReviewModes.map((m, idx) => {
                  const Icon = m.icon;
                  const disabled = activeScopeCount < m.minCards;
                  return (
                    <Link
                      key={m.id}
                      to={disabled ? '#' : m.to}
                      onClick={(e) => {
                        if (disabled) e.preventDefault();
                      }}
                      className={`cosmos-btn flex-col items-start text-left p-3 sm:p-3.5 ${
                        idx === scopedReviewModes.length - 1 ? 'col-span-2 sm:col-span-1' : ''
                      } ${disabled ? 'cosmos-btn-outline opacity-55 cursor-not-allowed' : m.btnCls}`}
                    >
                      <div className="flex w-full items-center justify-between gap-1">
                        <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-black">
                          <Icon className="h-4 w-4 shrink-0" />
                          <span>{m.title}</span>
                        </span>
                        <span
                          className={`rounded-md px-1.5 py-0.5 text-[10px] font-black ${
                            disabled ? 'bg-slate-100 text-slate-500' : 'bg-black/15 text-white'
                          }`}
                        >
                          {activeScopeCount}
                        </span>
                      </div>
                      <span
                        className={`mt-0.5 text-[11px] font-semibold leading-tight ${
                          disabled ? 'text-slate-500' : 'text-white/90'
                        }`}
                      >
                        {disabled ? `Cần ≥ ${m.minCards} thẻ` : m.desc}
                      </span>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </section>

      {/* ==================== 5 FULL-DECK STUDY MODES ==================== */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm sm:text-base font-black text-slate-800">
            Học toàn bộ bộ thẻ ({counts.total} thẻ)
          </h2>
          {counts.unstudied > 0 && counts.studied > 0 && (
            <Link
              to={`/study/review?scope=unstudied&deckIds=${deck.id}&limit=100`}
              className="text-xs font-extrabold text-[#2563EB] hover:underline"
            >
              Học tiếp {counts.unstudied} thẻ mới chưa học →
            </Link>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-3.5">
          {studyModes.map((mode, modeIdx) => {
            const Icon = mode.icon;
            const disabled = cards.length === 0;
            return (
              <Link
                key={mode.title}
                to={disabled ? '#' : mode.to}
                onClick={(e) => {
                  if (disabled) e.preventDefault();
                }}
                className={`cosmos-card-hover p-3.5 sm:p-4 ${
                  modeIdx === studyModes.length - 1 ? 'col-span-2 sm:col-span-1' : ''
                } ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:border-[#93C5FD]'}`}
              >
                <div
                  className={`inline-flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl ${mode.color}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-2.5 font-extrabold text-xs sm:text-sm text-slate-900">
                  {mode.title}
                </h3>
                <p className="mt-1 text-[11px] sm:text-xs font-medium text-slate-500 line-clamp-2">
                  {mode.desc}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* ==================== CARDS LIST WITH STATUS FILTER & QUICK MARK ==================== */}
      <section className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <h2 className="text-base sm:text-lg font-black text-slate-900">
            Danh sách thuật ngữ ({filteredCards.length}/{cards.length})
          </h2>

          {cards.length > 5 && (
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
              <select
                value={posFilter}
                onChange={(e) => setPosFilter(e.target.value)}
                aria-label="Lọc theo từ loại"
                className="rounded-xl border-2 border-[#E2E8F0] bg-white px-3 py-2 text-xs sm:text-sm font-bold text-slate-700 focus:border-[#2563EB] focus:outline-none"
              >
                {POS_GROUP_META.filter((g) => g.id === 'all' || (posCounts[g.id] || 0) > 0).map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.label} ({posCounts[g.id] || 0})
                  </option>
                ))}
              </select>

              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={cardSearch}
                  onChange={(e) => setCardSearch(e.target.value)}
                  placeholder="Lọc nhanh từ hoặc từ loại..."
                  className="w-full rounded-xl border-2 border-[#E2E8F0] bg-white pl-9 pr-8 py-2 text-xs sm:text-sm font-semibold focus:border-[#2563EB] focus:outline-none"
                />
                {cardSearch && (
                  <button
                    type="button"
                    onClick={() => setCardSearch('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    aria-label="Xóa lọc"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Status Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {listFilterTabs.map((t) => {
            const active = cardFilter === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setCardFilter(t.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl border-2 px-3 py-1.5 text-xs font-extrabold whitespace-nowrap shrink-0 transition ${
                  active
                    ? 'border-[#1D4ED8] bg-[#EFF6FF] text-[#1D4ED8]'
                    : 'border-[#E2E8F0] bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <span>{t.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-black ${
                    active ? 'bg-[#2563EB] text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {t.count}
                </span>
              </button>
            );
          })}
        </div>

        {filteredCards.length === 0 ? (
          <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-white p-10 text-center space-y-2">
            <p className="text-sm font-bold text-slate-700">
              {cards.length === 0
                ? 'Bộ thẻ này chưa có thẻ nào. Bấm Thêm thẻ mới hoặc nhờ Antigravity MCP thêm từ vựng!'
                : 'Không có thẻ nào khớp với bộ lọc hiện tại.'}
            </p>
            {(cardFilter !== 'all' || posFilter !== 'all' || cardSearch.trim()) && (
              <button
                type="button"
                onClick={() => {
                  setCardFilter('all');
                  setPosFilter('all');
                  setCardSearch('');
                }}
                className="text-xs font-extrabold text-[#2563EB] hover:underline"
              >
                Xem tất cả {cards.length} thẻ →
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredCards.map((card) => {
              const badge = getSrsBadge(card);
              const studied = isCardStudied(card);
              const weak = isCardWeak(card);
              const isSaving = markingCardId === card.id;

              return (
                <div
                  key={card.id}
                  className={`cosmos-card p-4 sm:p-5 transition ${
                    studied ? 'border-emerald-200/80' : ''
                  }`}
                >
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-3 sm:gap-4">
                    <div className="space-y-2 flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base sm:text-lg font-black text-slate-900 break-words">
                          {card.term}
                        </h3>
                        <PartOfSpeechBadge value={card.partOfSpeech} />
                        {card.phonetic && (
                          <span className="font-mono text-xs text-slate-500">{card.phonetic}</span>
                        )}
                        <button
                          type="button"
                          onClick={() => speakEnglish(card.term)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-xs text-slate-600 hover:bg-indigo-50 hover:text-indigo-700"
                          title="Phát âm"
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="text-sm font-semibold text-indigo-700">{card.meaningVi}</div>

                      {card.collocation && (
                        <div className="text-xs text-slate-700">
                          <span className="font-semibold text-slate-500">Cụm hay gặp: </span>
                          <span className="rounded bg-indigo-50 px-1.5 py-0.5 font-medium text-indigo-800">
                            {card.collocation}
                          </span>
                        </div>
                      )}

                      {card.exampleEn && (
                        <div className="rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs">
                          <div className="font-medium text-slate-800">“{card.exampleEn}”</div>
                          {card.exampleVi && (
                            <div className="mt-0.5 text-slate-500">→ {card.exampleVi}</div>
                          )}
                        </div>
                      )}

                      {card.memoryTip && (
                        <div className="flex items-start gap-1.5 text-xs text-amber-800">
                          <Lightbulb className="h-3.5 w-3.5 shrink-0 text-amber-600 mt-0.5" />
                          <span>{card.memoryTip}</span>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap md:flex-col items-center md:items-end justify-between gap-2 shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-slate-100">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${badge.cls}`}
                      >
                        {badge.label}
                      </span>

                      <div className="flex items-center gap-1.5">
                        {!studied ? (
                          <button
                            type="button"
                            disabled={isSaving}
                            onClick={() => handleQuickReviewMark(card, 3)}
                            className="inline-flex items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-extrabold text-emerald-700 hover:bg-emerald-100 disabled:opacity-50"
                            title="Đánh dấu đã học để đưa vào khu vực ôn lại"
                          >
                            {isSaving ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                              <Check className="h-3 w-3 stroke-[2.8]" />
                            )}
                            <span>Đánh dấu đã học</span>
                          </button>
                        ) : weak ? (
                          <button
                            type="button"
                            disabled={isSaving}
                            onClick={() => handleQuickReviewMark(card, 3)}
                            className="inline-flex items-center gap-1 rounded-xl border border-teal-200 bg-teal-50 px-2.5 py-1 text-[11px] font-extrabold text-teal-700 hover:bg-teal-100 disabled:opacity-50"
                            title="Chuyển sang đã nhớ"
                          >
                            {isSaving ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                              <CheckCircle2 className="h-3 w-3" />
                            )}
                            <span>Đã nhớ</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={isSaving}
                            onClick={() => handleQuickReviewMark(card, 1)}
                            className="inline-flex items-center gap-1 rounded-xl border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-extrabold text-amber-800 hover:bg-amber-100 disabled:opacity-50"
                            title="Đưa vào nhóm Cần ôn lại sớm"
                          >
                            {isSaving ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                              <RotateCcw className="h-3 w-3" />
                            )}
                            <span>Cần ôn lại</span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => {
                            setEditingCard(card);
                            setModalOpen(true);
                          }}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                          title="Sửa thẻ"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCard(card)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                          title="Xoá thẻ"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <CardModal
        open={modalOpen}
        initialCard={editingCard}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveCard}
      />
    </div>
  );
}
