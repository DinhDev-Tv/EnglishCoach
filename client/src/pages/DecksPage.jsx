import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  Award,
  BookOpen,
  Briefcase,
  Check,
  CheckCircle2,
  CheckSquare,
  ChevronDown,
  Code2,
  Compass,
  Edit3,
  GraduationCap,
  Keyboard,
  Layers,
  MessageSquareQuote,
  Plus,
  Puzzle,
  Search,
  Sparkles,
  Star,
  Trash2,
  X
} from 'lucide-react';
import { api } from '../api/client';
import DeckModal from '../components/DeckModal';

const CEFR_SUBLEVELS = [
  { id: 'all', label: 'Tất cả' },
  { id: 'A1', label: 'A1' },
  { id: 'A2', label: 'A2' },
  { id: 'B1', label: 'B1' },
  { id: 'B2', label: 'B2' },
  { id: 'C1', label: 'C1' }
];

const REVIEW_GAME_MODES = [
  { id: 'flashcards', label: 'Flashcards', path: '/study/review', icon: Layers },
  { id: 'quiz', label: 'Quiz', path: '/study/review/quiz', icon: CheckSquare },
  { id: 'typing', label: 'Gõ từ', path: '/study/review/typing', icon: Keyboard },
  { id: 'match', label: 'Ghép cặp', path: '/study/review/match', icon: Puzzle }
];

const FLOATING_BAR_SCOPES = [
  { id: 'all', label: 'Tất cả thẻ' },
  { id: 'remembered', label: 'Đã nhớ' },
  { id: 'studied', label: 'Đã học' }
];

const INITIAL_PAGE_SIZE = 18;

function isTodayDeck(deck) {
  const title = deck.title || '';
  return (
    deck.category === 'Today Session' ||
    title.includes('[Today]') ||
    title.includes('Hôm nay')
  );
}

function isToeic600Deck(deck) {
  return (
    deck.category === 'TOEIC 600' ||
    String(deck.level || '').toUpperCase().includes('TOEIC') ||
    String(deck.title || '').includes('[TOEIC 600')
  );
}

function isIeltsDeck(deck) {
  return (
    deck.category === 'IELTS 6.5-7.5' ||
    String(deck.level || '').toUpperCase().includes('IELTS') ||
    String(deck.title || '').includes('[IELTS')
  );
}

function isPhrasalDeck(deck) {
  return (
    deck.category === 'Phrasal & Idioms' ||
    String(deck.title || '').includes('[Oxford Phrasal') ||
    String(deck.title || '').includes('[Cambridge Idioms')
  );
}

function isItDeck(deck) {
  return (
    deck.category === 'IT English' ||
    String(deck.title || '').includes('[IT ')
  );
}

function isRoadmapDeck(deck) {
  const title = String(deck.title || '');
  return /^\[(A1|A2|B1|B2|C1|IT\s)/i.test(title) || ['A1', 'A2', 'B1', 'B2', 'C1'].includes(String(deck.level || '').toUpperCase());
}

function getLevelBadgeClass(level = '', category = '') {
  const upper = String(level).toUpperCase();
  if (category === 'TOEIC 600' || upper.includes('TOEIC')) {
    return 'bg-amber-50 text-amber-800 border-amber-300';
  }
  if (category === 'IELTS 6.5-7.5' || upper.includes('IELTS')) {
    return 'bg-violet-50 text-violet-800 border-violet-300';
  }
  if (category === 'Phrasal & Idioms') {
    return 'bg-rose-50 text-rose-700 border-rose-200';
  }
  if (category === 'IT English') {
    return 'bg-cyan-50 text-cyan-800 border-cyan-300';
  }
  if (upper.startsWith('A1')) return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  if (upper.startsWith('A2')) return 'bg-sky-50 text-sky-700 border-sky-200';
  if (upper.startsWith('B1')) return 'bg-blue-50 text-blue-700 border-blue-200';
  if (upper.startsWith('B2')) return 'bg-indigo-50 text-indigo-700 border-indigo-200';
  if (upper.startsWith('C1')) return 'bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200';
  return 'bg-slate-100 text-slate-700 border-slate-200';
}

const COLLECTION_BANNER_META = {
  toeic600: {
    badge: 'BARRON’S 600 ESSENTIAL WORDS FOR THE TOEIC · MỤC TIÊU 500–700+',
    title: 'Trọn bộ 600 Từ Vựng TOEIC Cốt Lõi (12 Chủ đề × 50 Từ)',
    subtitle:
      'Bao phủ toàn bộ 12 mảng doanh nghiệp hay thi nhất của ETS (Hợp đồng, Marketing, Văn phòng, Nhân sự, Vận chuyển, Tài chính, Thuế, Du lịch công tác…). Mỗi từ kèm IPA, Collocation thực tế và mẹo nhớ nhanh.',
    gradient: 'from-[#D97706] via-[#F59E0B] to-[#EA580C]',
    border: 'border-[#B45309]',
    selectLabel: 'Chọn cả 12 bộ TOEIC 600'
  },
  ielts: {
    badge: 'CAMBRIDGE VOCABULARY FOR IELTS & COXHEAD ACADEMIC WORD LIST (AWL)',
    title: 'Kho 120 Collocations Học Thuật IELTS Band 6.5–7.5',
    subtitle:
      '4 chủ đề vàng của IELTS Writing Task 2 & Reading: Giáo dục & Nghiên cứu, Môi trường & Đô thị hóa, Kinh tế & Toàn cầu hóa, Y tế & Công nghệ xã hội.',
    gradient: 'from-[#6D28D9] via-[#7C3AED] to-[#4F46E5]',
    border: 'border-[#5B21B6]',
    selectLabel: 'Chọn cả 4 bộ IELTS 6.5–7.5'
  },
  phrasal: {
    badge: 'OXFORD PHRASAL VERBS & CAMBRIDGE IDIOMS IN USE',
    title: '80 Cụm Động Từ & Thành Ngữ Giao Tiếp Chuẩn Bản Xứ',
    subtitle:
      'Chìa khóa để nghe hiểu phim, họp quốc tế và nói tự nhiên không còn dịch word-by-word từ tiếng Việt.',
    gradient: 'from-[#BE123C] via-[#E11D48] to-[#F43F5E]',
    border: 'border-[#9F1239]',
    selectLabel: 'Chọn cả 2 bộ Phrasal & Idioms'
  },
  it: {
    badge: 'GOOGLE TECHNICAL WRITING · SRE WORKBOOK · PRODUCTION RFCS',
    title: 'Bộ Từ Vựng Tiếng Anh Chuyên Ngành IT Thực Chiến (120+ Cụm)',
    subtitle:
      'Backend API, Git/PR Code Review, Incident Postmortem, SQL Performance, OAuth/JWT Security và System Architecture.',
    gradient: 'from-[#0E7490] via-[#0891B2] to-[#0D9488]',
    border: 'border-[#155E75]',
    selectLabel: 'Chọn toàn bộ thẻ IT English'
  }
};

const VALID_COLLECTIONS = new Set(['all', 'toeic600', 'ielts', 'roadmap', 'it', 'phrasal', 'studied']);

export default function DecksPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCollection = VALID_COLLECTIONS.has(searchParams.get('collection'))
    ? searchParams.get('collection')
    : 'all';
  const [allDecks, setAllDecks] = useState([]);
  const [summary, setSummary] = useState(null);
  const [search, setSearch] = useState('');
  const [collection, setCollection] = useState(initialCollection); // all | toeic600 | ielts | roadmap | it | phrasal | studied

  useEffect(() => {
    const qp = searchParams.get('collection');
    if (qp && VALID_COLLECTIONS.has(qp) && qp !== collection) {
      setCollection(qp);
    }
  }, [searchParams]);
  const [cefrFilter, setCefrFilter] = useState('all');
  const [reviewGameMode, setReviewGameMode] = useState('flashcards');
  const [barScope, setBarScope] = useState('all');
  const [selectedDeckIds, setSelectedDeckIds] = useState([]);
  const [visibleLimit, setVisibleLimit] = useState(INITIAL_PAGE_SIZE);
  const [showQuickReviewHub, setShowQuickReviewHub] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingDeck, setEditingDeck] = useState(null);

  async function loadDecks() {
    try {
      const [dRes, sRes] = await Promise.all([api.listDecks('', 'all', 'all'), api.getSummary()]);
      setAllDecks(dRes.decks || []);
      setSummary(sRes.summary || null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDecks();
  }, []);

  // Reset pagination when filters change
  useEffect(() => {
    setVisibleLimit(INITIAL_PAGE_SIZE);
  }, [collection, cefrFilter, search]);

  async function handleSaveDeck(payload) {
    if (editingDeck) {
      await api.updateDeck(editingDeck.id, payload);
    } else {
      await api.createDeck(payload);
    }
    await loadDecks();
  }

  async function handleDelete(deck) {
    if (!window.confirm(`Xoá bộ thẻ "${deck.title}" và toàn bộ thẻ bên trong?`)) return;
    await api.deleteDeck(deck.id);
    setSelectedDeckIds((prev) => prev.filter((id) => id !== deck.id));
    await loadDecks();
  }

  function toggleDeckSelect(deckId) {
    setSelectedDeckIds((prev) =>
      prev.includes(deckId) ? prev.filter((id) => id !== deckId) : [...prev, deckId]
    );
  }

  // Compute live collection stats from allDecks
  const collectionStats = useMemo(() => {
    const groups = {
      all: allDecks,
      toeic600: allDecks.filter(isToeic600Deck),
      ielts: allDecks.filter(isIeltsDeck),
      roadmap: allDecks.filter((d) => isRoadmapDeck(d) && !isToeic600Deck(d) && !isIeltsDeck(d) && !isPhrasalDeck(d)),
      it: allDecks.filter(isItDeck),
      phrasal: allDecks.filter(isPhrasalDeck),
      studied: allDecks.filter((d) => (d.studiedCount || 0) > 0 || (d.rememberedCount || 0) > 0)
    };
    const countCards = (arr) => arr.reduce((s, d) => s + Number(d.cardCount || 0), 0);
    const countRemembered = (arr) => arr.reduce((s, d) => s + Number(d.rememberedCount || 0), 0);
    return Object.fromEntries(
      Object.entries(groups).map(([k, arr]) => [
        k,
        {
          decks: arr,
          deckCount: arr.length,
          cardCount: countCards(arr),
          rememberedCount: countRemembered(arr)
        }
      ])
    );
  }, [allDecks]);

  const COLLECTION_TABS = useMemo(
    () => [
      {
        id: 'all',
        label: 'Tất cả kho thẻ',
        shortLabel: 'Tất cả',
        icon: Layers,
        activeCls: 'border-[#2563EB] bg-[#2563EB] text-white',
        badgeCls: 'bg-white/20 text-white',
        deckCount: collectionStats.all.deckCount,
        cardCount: collectionStats.all.cardCount
      },
      {
        id: 'toeic600',
        label: '600 Từ TOEIC (500–700)',
        shortLabel: '600 TOEIC',
        icon: Briefcase,
        activeCls: 'border-[#D97706] bg-[#F59E0B] text-white',
        badgeCls: 'bg-white/25 text-white',
        deckCount: collectionStats.toeic600.deckCount,
        cardCount: collectionStats.toeic600.cardCount
      },
      {
        id: 'ielts',
        label: 'IELTS 6.5–7.5 (AWL)',
        shortLabel: 'IELTS 6.5+',
        icon: GraduationCap,
        activeCls: 'border-[#6D28D9] bg-[#7C3AED] text-white',
        badgeCls: 'bg-white/20 text-white',
        deckCount: collectionStats.ielts.deckCount,
        cardCount: collectionStats.ielts.cardCount
      },
      {
        id: 'roadmap',
        label: 'Lộ trình 6 Hành tinh',
        shortLabel: 'Lộ trình A1–C1',
        icon: Compass,
        activeCls: 'border-[#1D4ED8] bg-[#1D4ED8] text-white',
        badgeCls: 'bg-white/20 text-white',
        deckCount: collectionStats.roadmap.deckCount,
        cardCount: collectionStats.roadmap.cardCount
      },
      {
        id: 'it',
        label: 'IT English Pro',
        shortLabel: 'IT English',
        icon: Code2,
        activeCls: 'border-[#0E7490] bg-[#0891B2] text-white',
        badgeCls: 'bg-white/20 text-white',
        deckCount: collectionStats.it.deckCount,
        cardCount: collectionStats.it.cardCount
      },
      {
        id: 'phrasal',
        label: 'Phrasal Verbs & Idioms',
        shortLabel: 'Phrasal/Idioms',
        icon: MessageSquareQuote,
        activeCls: 'border-[#BE123C] bg-[#E11D48] text-white',
        badgeCls: 'bg-white/20 text-white',
        deckCount: collectionStats.phrasal.deckCount,
        cardCount: collectionStats.phrasal.cardCount
      },
      {
        id: 'studied',
        label: 'Đã học / Đã nhớ',
        shortLabel: 'Đã học',
        icon: Star,
        activeCls: 'border-[#047857] bg-[#059669] text-white',
        badgeCls: 'bg-white/20 text-white',
        deckCount: collectionStats.studied.deckCount,
        cardCount: collectionStats.studied.cardCount
      }
    ],
    [collectionStats]
  );

  // Filter decks cleanly
  const filteredDecks = useMemo(() => {
    const base = collectionStats[collection]?.decks || allDecks;
    const q = search.trim().toLowerCase();
    return base.filter((deck) => {
      if (collection === 'roadmap' && cefrFilter !== 'all') {
        const lv = String(deck.level || '').toUpperCase();
        if (!lv.startsWith(cefrFilter)) return false;
      }
      if (q) {
        const hay = `${deck.title || ''} ${deck.description || ''} ${deck.category || ''} ${deck.level || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allDecks, collectionStats, collection, cefrFilter, search]);

  const displayedDecks =
    collection === 'all' && !search.trim()
      ? filteredDecks.slice(0, visibleLimit)
      : filteredDecks;
  const hasMore = displayedDecks.length < filteredDecks.length;

  const selectedDecks = allDecks.filter((d) => selectedDeckIds.includes(d.id));
  const selectedTotals = selectedDecks.reduce(
    (acc, d) => ({
      cards: acc.cards + (d.cardCount || 0),
      studied: acc.studied + (d.studiedCount || 0),
      remembered: acc.remembered + (d.rememberedCount || 0)
    }),
    { cards: 0, studied: 0, remembered: 0 }
  );
  const selectedIdsParam = selectedDeckIds.join(',');

  function selectCollectionDecks(collectionKey) {
    const ids = (collectionStats[collectionKey]?.decks || []).map((d) => d.id);
    setSelectedDeckIds(ids);
    setBarScope(collectionKey === 'studied' ? 'remembered' : 'all');
  }

  const quickReviewTiles = [
    {
      scope: 'remembered',
      label: 'Đã đánh dấu nhớ',
      count: summary?.rememberedCards ?? 0,
      desc: 'Các thẻ bạn từng bấm Nhớ / Dễ',
      icon: CheckCircle2,
      cls: 'border-emerald-200 bg-emerald-50/80 text-emerald-800 hover:border-emerald-400 hover:bg-emerald-50',
      iconCls: 'text-emerald-600'
    },
    {
      scope: 'studied',
      label: 'Tất cả đã học',
      count: summary?.studiedCards ?? 0,
      desc: 'Gộp toàn bộ thẻ đã từng ôn tập',
      icon: BookOpen,
      cls: 'border-blue-200 bg-blue-50/80 text-blue-800 hover:border-blue-400 hover:bg-blue-50',
      iconCls: 'text-blue-600'
    },
    {
      scope: 'mastered',
      label: 'Ghi nhớ vững',
      count: summary?.masteredCards ?? 0,
      desc: 'Ôn củng cố các thẻ thuộc chắc',
      icon: Award,
      cls: 'border-violet-200 bg-violet-50/80 text-violet-800 hover:border-violet-400 hover:bg-violet-50',
      iconCls: 'text-violet-600'
    },
    {
      scope: 'weak',
      label: 'Từ hay quên',
      count: summary?.weakCards?.length ?? 0,
      desc: 'Ưu tiên lọc lại từ dễ nhầm',
      icon: AlertCircle,
      cls: 'border-amber-200 bg-amber-50/80 text-amber-800 hover:border-amber-400 hover:bg-amber-50',
      iconCls: 'text-amber-600'
    }
  ];

  const activeBanner = COLLECTION_BANNER_META[collection] || null;
  const activeCollectionStat = collectionStats[collection] || collectionStats.all;
  const activeBannerPct =
    activeCollectionStat.cardCount > 0
      ? Math.round((activeCollectionStat.rememberedCount / activeCollectionStat.cardCount) * 100)
      : 0;

  return (
    <div
      className={`mx-auto max-w-6xl px-3.5 sm:px-6 py-5 sm:py-7 space-y-5 ${
        selectedDeckIds.length > 0 ? 'pb-44 lg:pb-32' : 'pb-16'
      }`}
    >
      {/* ==================== COSMOS LIBRARY HERO HEADER (OPTION 1 WARM) ==================== */}
      <section className="cosmos-card p-4 sm:p-6 bg-gradient-to-br from-white via-[#FFF8F6] to-[#FFEDE7]/75 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-lg bg-[#B83B00] px-2.5 py-0.5 text-[11px] font-black uppercase tracking-wider text-white">
                <Sparkles className="h-3 w-3" /> Kho Từ Vựng Chuẩn Quốc Tế
              </span>
              <span className="rounded-lg bg-[#FEF3C7] border border-[#FCD34D] px-2.5 py-0.5 text-[11px] font-extrabold text-[#92400E]">
                {collectionStats.all.deckCount} bộ · {collectionStats.all.cardCount.toLocaleString('vi-VN')} cụm từ
              </span>
            </div>
            <h1 className="font-headline text-xl sm:text-3xl font-black text-[#261813] tracking-tight">
              Thư Viện Bộ Thẻ Flashcards &amp; Quick Games
            </h1>
            <p className="text-xs sm:text-sm font-semibold text-[#5A4138] max-w-2xl">
              Gom trọn <strong>600 Từ TOEIC (500–700+)</strong>, <strong>IELTS 6.5–7.5 (AWL)</strong>,{' '}
              <strong>36 Unit Lộ trình Oxford (720 từ)</strong>, <strong>IT English Pro</strong> &amp;{' '}
              <strong>Oxford Phrasal Verbs / Cambridge Idioms</strong>. Tích chọn nhiều bộ để chơi game ôn gộp ngay!
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowQuickReviewHub((v) => !v)}
              className="cosmos-btn cosmos-btn-outline px-4 py-2.5 text-xs uppercase"
            >
              <Layers className="h-4 w-4 text-[#B83B00]" />
              <span>Ôn gộp &amp; Games</span>
              <ChevronDown className={`h-4 w-4 transition-transform ${showQuickReviewHub ? 'rotate-180' : ''}`} />
            </button>
            <button
              type="button"
              onClick={() => {
                setEditingDeck(null);
                setModalOpen(true);
              }}
              className="cosmos-btn cosmos-btn-cobalt px-4 py-2.5 text-xs uppercase"
            >
              <Plus className="h-4 w-4" />
              <span>Tạo bộ thẻ mới</span>
            </button>
          </div>
        </div>

        {/* Highlighted Quick Shortcuts on Desktop & Mobile (1-tap jump to TOEIC 600 / IELTS / Phrasal) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => setCollection('toeic600')}
            className={`text-left rounded-2xl border-2 p-3 transition-all ${
              collection === 'toeic600'
                ? 'border-[#F59E0B] bg-[#FFFBEB] shadow-xs'
                : 'border-[#E2E8F0] bg-white hover:border-[#FCD34D]'
            }`}
          >
            <div className="flex items-center justify-between gap-1">
              <span className="text-[10px] sm:text-[11px] font-black uppercase text-[#B45309] truncate">TOEIC 500–700</span>
              <span className="rounded-md bg-[#FEF3C7] px-1.5 py-0.5 text-[10px] font-black text-[#92400E] whitespace-nowrap shrink-0">
                {collectionStats.toeic600.cardCount} từ
              </span>
            </div>
            <p className="mt-1 text-xs sm:text-sm font-black text-[#0F172A] truncate">600 Từ TOEIC</p>
            <p className="text-[11px] font-semibold text-[#64748B] truncate">
              {collectionStats.toeic600.deckCount} chủ đề Barron’s
            </p>
          </button>

          <button
            type="button"
            onClick={() => setCollection('ielts')}
            className={`text-left rounded-2xl border-2 p-3 transition-all ${
              collection === 'ielts'
                ? 'border-[#7C3AED] bg-[#F5F3FF] shadow-xs'
                : 'border-[#E2E8F0] bg-white hover:border-[#C4B5FD]'
            }`}
          >
            <div className="flex items-center justify-between gap-1">
              <span className="text-[10px] sm:text-[11px] font-black uppercase text-[#6D28D9] truncate">IELTS 6.5–7.5</span>
              <span className="rounded-md bg-[#EDE9FE] px-1.5 py-0.5 text-[10px] font-black text-[#5B21B6] whitespace-nowrap shrink-0">
                {collectionStats.ielts.cardCount} từ
              </span>
            </div>
            <p className="mt-1 text-xs sm:text-sm font-black text-[#0F172A] truncate">Học thuật AWL</p>
            <p className="text-[11px] font-semibold text-[#64748B] truncate">
              {collectionStats.ielts.deckCount} bộ Cambridge IELTS
            </p>
          </button>

          <button
            type="button"
            onClick={() => setCollection('roadmap')}
            className={`text-left rounded-2xl border-2 p-3 transition-all ${
              collection === 'roadmap'
                ? 'border-[#2563EB] bg-[#EFF6FF] shadow-xs'
                : 'border-[#E2E8F0] bg-white hover:border-[#93C5FD]'
            }`}
          >
            <div className="flex items-center justify-between gap-1">
              <span className="text-[10px] sm:text-[11px] font-black uppercase text-[#1D4ED8] truncate">Oxford A1–C1</span>
              <span className="rounded-md bg-[#DBEAFE] px-1.5 py-0.5 text-[10px] font-black text-[#1E40AF] whitespace-nowrap shrink-0">
                {collectionStats.roadmap.cardCount} từ
              </span>
            </div>
            <p className="mt-1 text-xs sm:text-sm font-black text-[#0F172A] truncate">36 Unit Lộ trình</p>
            <p className="text-[11px] font-semibold text-[#64748B] truncate">
              20 cụm từ / Unit
            </p>
          </button>

          <button
            type="button"
            onClick={() => setCollection('phrasal')}
            className={`text-left rounded-2xl border-2 p-3 transition-all ${
              collection === 'phrasal'
                ? 'border-[#E11D48] bg-[#FFF1F2] shadow-xs'
                : 'border-[#E2E8F0] bg-white hover:border-[#FDA4AF]'
            }`}
          >
            <div className="flex items-center justify-between gap-1">
              <span className="text-[10px] sm:text-[11px] font-black uppercase text-[#BE123C] truncate">Bản xứ B1–B2</span>
              <span className="rounded-md bg-[#FFE4E6] px-1.5 py-0.5 text-[10px] font-black text-[#9F1239] whitespace-nowrap shrink-0">
                {collectionStats.phrasal.cardCount} cụm
              </span>
            </div>
            <p className="mt-1 text-xs sm:text-sm font-black text-[#0F172A] truncate">Phrasal &amp; Idioms</p>
            <p className="text-[11px] font-semibold text-[#64748B] truncate">
              Oxford &amp; Cambridge
            </p>
          </button>
        </div>
      </section>

      {/* ==================== UNIFIED CROSS-DECK REVIEW & QUICK GAME HUB (Expandable / Always clean on Mobile) ==================== */}
      {showQuickReviewHub && (
        <section className="animate-cosmos-pop cosmos-card p-4 sm:p-5 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div>
              <h2 className="text-sm sm:text-base font-black text-[#0F172A] flex items-center gap-2">
                <Layers className="h-4 w-4 text-[#2563EB]" />
                Ôn tập tổng hợp &amp; Quick Game (không cần mở từng bộ)
              </h2>
              <p className="text-xs font-semibold text-[#64748B]">
                Chọn chế độ chơi rồi bấm nhóm thẻ bên dưới — câu trả lời sai sẽ tự động lặp lại cuối vòng tới khi đúng 100%.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="grid grid-cols-2 sm:flex items-center gap-1 rounded-xl border-2 border-[#E2E8F0] bg-[#F8FAFC] p-1 w-full sm:w-auto">
                {REVIEW_GAME_MODES.map((gm) => {
                  const GIcon = gm.icon;
                  const active = reviewGameMode === gm.id;
                  return (
                    <button
                      key={gm.id}
                      type="button"
                      onClick={() => setReviewGameMode(gm.id)}
                      className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-extrabold transition ${
                        active
                          ? 'bg-[#2563EB] text-white shadow-xs'
                          : 'text-[#475569] hover:bg-white hover:text-[#0F172A]'
                      }`}
                    >
                      <GIcon className="h-3.5 w-3.5" />
                      {gm.label}
                    </button>
                  );
                })}
              </div>

              {collectionStats.studied.deckCount > 0 && (
                <button
                  type="button"
                  onClick={() => selectCollectionDecks('studied')}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-xl border-2 border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-extrabold text-emerald-700 hover:bg-emerald-100"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Chọn tất cả bộ đã học ({collectionStats.studied.deckCount})
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
            {quickReviewTiles.map((tile) => {
              const Icon = tile.icon;
              const activeModeObj =
                REVIEW_GAME_MODES.find((m) => m.id === reviewGameMode) || REVIEW_GAME_MODES[0];
              return (
                <Link
                  key={tile.scope}
                  to={`${activeModeObj.path}?scope=${tile.scope}`}
                  className={`rounded-2xl border-2 p-3 sm:p-3.5 transition ${tile.cls}`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="inline-flex items-center gap-1 text-xs font-extrabold leading-tight">
                      <Icon className={`h-4 w-4 shrink-0 ${tile.iconCls}`} />
                      <span className="truncate">{tile.label}</span>
                    </span>
                    <span className="rounded-full bg-white/90 px-2 py-0.5 text-xs font-black text-[#0F172A] shrink-0">
                      {tile.count}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[11px] font-semibold opacity-80 line-clamp-2">{tile.desc}</p>
                  <div className="mt-2 inline-flex items-center gap-1 text-[11px] font-black opacity-90">
                    Mở {activeModeObj.label} →
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* ==================== COLLECTION FILTER STRIP + SEARCH ==================== */}
      <div className="space-y-3">
        {/* Scrollable Collection Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {COLLECTION_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = collection === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setCollection(tab.id);
                  if (tab.id !== 'roadmap') setCefrFilter('all');
                }}
                className={`inline-flex items-center gap-1.5 rounded-2xl border-2 px-3.5 py-2 text-xs font-extrabold whitespace-nowrap transition-all shrink-0 ${
                  active
                    ? `${tab.activeCls} shadow-sm`
                    : 'border-[#E2E8F0] bg-white text-[#475569] hover:border-[#CBD5E1] hover:bg-[#F8FAFC]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span className="sm:hidden">{tab.shortLabel}</span>
                <span className="hidden sm:inline">{tab.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-black ${
                    active ? tab.badgeCls : 'bg-[#F1F5F9] text-[#64748B]'
                  }`}
                >
                  {tab.deckCount}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search Bar + Optional CEFR Sub-Filter */}
        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm bộ thẻ theo tên, chủ đề (VD: TOEIC, hợp đồng, IELTS, SQL, A1)..."
              className="w-full rounded-2xl border-2 border-[#E2E8F0] bg-white py-2.5 pl-10 pr-9 text-sm font-semibold text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-[#94A3B8] hover:bg-[#F1F5F9]"
                aria-label="Xóa tìm kiếm"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {collection === 'roadmap' && (
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {CEFR_SUBLEVELS.map((lv) => (
                <button
                  key={lv.id}
                  type="button"
                  onClick={() => setCefrFilter(lv.id)}
                  className={`rounded-xl border-2 px-3 py-2 text-xs font-extrabold whitespace-nowrap shrink-0 transition ${
                    cefrFilter === lv.id
                      ? 'border-[#1D4ED8] bg-[#EFF6FF] text-[#1D4ED8]'
                      : 'border-[#E2E8F0] bg-white text-[#64748B] hover:bg-[#F8FAFC]'
                  }`}
                >
                  {lv.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ==================== FEATURED COLLECTION BANNER (TOEIC 600 / IELTS / PHRASAL / IT) ==================== */}
      {activeBanner && (
        <section
          className={`rounded-3xl bg-gradient-to-r ${activeBanner.gradient} border-b-4 ${activeBanner.border} p-4 sm:p-6 text-white space-y-3.5 shadow-sm`}
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1 max-w-2xl">
              <span className="inline-block rounded-lg bg-black/20 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-white/95">
                {activeBanner.badge}
              </span>
              <h2 className="text-lg sm:text-xl font-black leading-snug">{activeBanner.title}</h2>
              <p className="text-xs sm:text-sm font-semibold text-white/90">{activeBanner.subtitle}</p>
            </div>

            <button
              type="button"
              onClick={() => selectCollectionDecks(collection)}
              className="cosmos-btn cosmos-btn-white px-4 py-2.5 text-xs uppercase shrink-0 text-[#0F172A]"
            >
              <CheckCircle2 className="h-4 w-4 text-[#2563EB]" />
              <span>{activeBanner.selectLabel}</span>
            </button>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-extrabold text-white/95">
              <span>
                Tiến độ chinh phục: {activeCollectionStat.rememberedCount} / {activeCollectionStat.cardCount} từ đã nhớ
              </span>
              <span>{activeBannerPct}%</span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-black/20">
              <div
                className="h-full rounded-full bg-white transition-all"
                style={{ width: `${Math.max(activeBannerPct > 0 ? 3 : 0, activeBannerPct)}%` }}
              />
            </div>
          </div>
        </section>
      )}

      {error && (
        <div className="rounded-2xl border-2 border-rose-200 bg-rose-50 px-4 py-3 text-sm font-bold text-rose-700">
          {error}
        </div>
      )}

      {/* ==================== DECK CARDS GRID ==================== */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="h-48 rounded-2xl bg-slate-200 animate-pulse" />
          ))}
        </div>
      ) : displayedDecks.length === 0 ? (
        <div className="cosmos-card border-dashed p-10 text-center space-y-2">
          <BookOpen className="mx-auto h-10 w-10 text-[#94A3B8]" />
          <h3 className="text-base font-black text-[#0F172A]">Chưa có bộ thẻ nào phù hợp</h3>
          <p className="text-sm font-semibold text-[#64748B]">
            Thử đổi bộ lọc bộ sưu tập phía trên hoặc xoá từ khóa tìm kiếm.
          </p>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between text-xs font-extrabold text-[#64748B] px-1">
            <span>
              Hiển thị {displayedDecks.length} / {filteredDecks.length} bộ thẻ (
              {filteredDecks.reduce((s, d) => s + Number(d.cardCount || 0), 0).toLocaleString('vi-VN')} từ)
            </span>
            {selectedDeckIds.length > 0 && (
              <button
                type="button"
                onClick={() => setSelectedDeckIds([])}
                className="text-[#E11D48] hover:underline"
              >
                Bỏ chọn ({selectedDeckIds.length})
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
            {displayedDecks.map((deck) => {
              const pct =
                deck.cardCount > 0 ? Math.round((deck.rememberedCount / deck.cardCount) * 100) : 0;
              const pinnedToday = isTodayDeck(deck);
              const isSelected = selectedDeckIds.includes(deck.id);
              const toeicFlag = isToeic600Deck(deck);
              const ieltsFlag = isIeltsDeck(deck);

              return (
                <div
                  key={deck.id}
                  className={`flex flex-col justify-between rounded-2xl border-2 border-b-4 p-4 sm:p-5 transition-all ${
                    isSelected
                      ? 'border-[#2563EB] bg-[#EFF6FF]/60 ring-2 ring-[#93C5FD]'
                      : pinnedToday
                      ? 'border-[#F59E0B] bg-gradient-to-br from-[#FFFBEB] to-white'
                      : toeicFlag
                      ? 'border-[#FDE68A] bg-white hover:border-[#F59E0B]'
                      : ieltsFlag
                      ? 'border-[#DDD6FE] bg-white hover:border-[#7C3AED]'
                      : 'border-[#E2E8F0] bg-white hover:border-[#93C5FD]'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                        <button
                          type="button"
                          onClick={() => toggleDeckSelect(deck.id)}
                          title={isSelected ? 'Bỏ chọn bộ thẻ này' : 'Chọn để ôn gộp nhiều bộ'}
                          aria-pressed={isSelected}
                          className={`inline-flex h-6 w-6 items-center justify-center rounded-lg border-2 text-xs transition shrink-0 ${
                            isSelected
                              ? 'border-[#2563EB] bg-[#2563EB] text-white'
                              : 'border-[#CBD5E1] bg-white text-transparent hover:border-[#2563EB]'
                          }`}
                        >
                          <Check className="h-3.5 w-3.5 stroke-[3]" />
                        </button>

                        {pinnedToday && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 border border-amber-300 px-2 py-0.5 text-[10px] font-black text-amber-900">
                            ★ Hôm nay
                          </span>
                        )}
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[10px] font-black ${getLevelBadgeClass(
                            deck.level,
                            deck.category
                          )}`}
                        >
                          {deck.level}
                        </span>
                        <span className="rounded-full bg-[#F1F5F9] px-2 py-0.5 text-[10px] font-bold text-[#475569] truncate max-w-[120px]">
                          {deck.category}
                        </span>
                      </div>

                      <div className="flex items-center gap-0.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingDeck(deck);
                            setModalOpen(true);
                          }}
                          className="rounded-lg p-1.5 text-[#94A3B8] hover:bg-[#F1F5F9] hover:text-[#334155]"
                          title="Sửa bộ thẻ"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(deck)}
                          className="rounded-lg p-1.5 text-[#94A3B8] hover:bg-rose-50 hover:text-rose-600"
                          title="Xoá bộ thẻ"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <Link to={`/decks/${deck.id}`} className="mt-2.5 block group">
                      <h3 className="text-sm sm:text-base font-black text-[#0F172A] group-hover:text-[#2563EB] transition-colors leading-snug">
                        {deck.title}
                      </h3>
                      <p className="mt-1 text-xs font-semibold text-[#64748B] line-clamp-2">
                        {deck.description || 'Bộ thẻ học từ vựng theo ngữ cảnh.'}
                      </p>
                    </Link>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#F1F5F9]">
                    <div className="mb-1.5 flex items-center justify-between text-xs font-extrabold">
                      <span className="text-[#334155]">{deck.cardCount} thẻ</span>
                      {deck.rememberedCount > 0 ? (
                        <span className="text-emerald-600">
                          Đã nhớ {deck.rememberedCount}/{deck.cardCount} ({pct}%)
                        </span>
                      ) : deck.dueCount > 0 ? (
                        <span className="text-amber-600">{deck.dueCount} thẻ sẵn sàng</span>
                      ) : (
                        <span className="text-[#64748B]">Mới</span>
                      )}
                    </div>
                    <div className="cosmos-progress-track h-2">
                      <div
                        className={`cosmos-progress-fill ${
                          toeicFlag
                            ? 'bg-[#F59E0B]'
                            : ieltsFlag
                            ? 'bg-[#7C3AED]'
                            : 'bg-[#2563EB]'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>

                    <div className="mt-3.5 flex gap-2">
                      <Link
                        to={`/decks/${deck.id}`}
                        className="flex-1 cosmos-btn cosmos-btn-outline py-2 text-xs"
                      >
                        Chi tiết
                      </Link>
                      <Link
                        to={`/decks/${deck.id}/flashcards`}
                        className={`flex-1 cosmos-btn py-2 text-xs ${
                          toeicFlag
                            ? 'cosmos-btn-gold'
                            : ieltsFlag
                            ? 'cosmos-btn-nebula'
                            : 'cosmos-btn-cobalt'
                        }`}
                      >
                        Học ngay
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {hasMore && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={() => setVisibleLimit((prev) => prev + 18)}
                className="cosmos-btn cosmos-btn-outline px-6 py-2.5 text-xs uppercase"
              >
                <span>
                  Xem thêm ({filteredDecks.length - displayedDecks.length} bộ thẻ nữa)
                </span>
                <ChevronDown className="h-4 w-4" />
              </button>
            </div>
          )}
        </>
      )}

      {/* ==================== MOBILE-SAFE STICKY MULTI-DECK REVIEW ACTION BAR ==================== */}
      {selectedDeckIds.length > 0 && (
        <div className="fixed inset-x-0 bottom-[calc(84px+env(safe-area-inset-bottom))] lg:bottom-5 lg:left-[256px] z-30 px-3 sm:px-6 pointer-events-none">
          <div className="pointer-events-auto mx-auto max-w-5xl rounded-2xl border-2 border-[#3B82F6] bg-[#0F172A]/95 p-3 sm:px-4 sm:py-3 text-white shadow-2xl backdrop-blur-md space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 min-w-0">
                <span className="inline-flex h-6 min-w-[24px] items-center justify-center rounded-lg bg-[#2563EB] px-1.5 font-black text-white">
                  {selectedDeckIds.length}
                </span>
                <div className="min-w-0">
                  <div className="font-black truncate">
                    Đã chọn {selectedDeckIds.length} bộ ({selectedTotals.cards.toLocaleString('vi-VN')} thẻ)
                  </div>
                  <div className="text-slate-300 text-[11px]">
                    Đã nhớ: <strong>{selectedTotals.remembered}</strong> · Đã học:{' '}
                    <strong>{selectedTotals.studied}</strong>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <div className="flex rounded-xl bg-white/10 p-0.5 text-[11px]">
                  {FLOATING_BAR_SCOPES.map((sc) => (
                    <button
                      key={sc.id}
                      type="button"
                      onClick={() => setBarScope(sc.id)}
                      className={`rounded-lg px-2 py-1 font-extrabold transition ${
                        barScope === sc.id
                          ? 'bg-[#2563EB] text-white'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {sc.label}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedDeckIds([])}
                  title="Bỏ chọn tất cả"
                  className="rounded-xl border border-white/20 p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 sm:gap-2">
              {REVIEW_GAME_MODES.map((gm) => {
                const GIcon = gm.icon;
                return (
                  <Link
                    key={gm.id}
                    to={`${gm.path}?scope=${barScope}&deckIds=${selectedIdsParam}`}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-extrabold text-white transition ${
                      gm.id === 'flashcards'
                        ? 'bg-[#2563EB] hover:bg-[#3B82F6]'
                        : 'bg-white/15 hover:bg-white/25'
                    }`}
                  >
                    <GIcon className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{gm.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <DeckModal
        open={modalOpen}
        initialDeck={editingDeck}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveDeck}
      />
    </div>
  );
}
