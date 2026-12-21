import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  BellRing,
  Bot,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  FastForward,
  Flame,
  HelpCircle,
  Layers,
  Loader2,
  Lock,
  Mic,
  Play,
  SlidersHorizontal,
  Sparkles,
  Star,
  TrendingUp,
  Trophy,
  Volume2,
  X
} from 'lucide-react';
import { api } from '../api/client';
import PartOfSpeechBadge from '../components/PartOfSpeechBadge';
import { useAuth } from '../context/AuthContext';
import { speakEnglish } from '../utils/speech';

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
  return deck.category === 'IT English' || String(deck.title || '').includes('[IT ');
}

function cleanUnitTitle(titleVi = '') {
  return String(titleVi).replace(/^Unit \d+\.\d+:\s*/i, '');
}

function getShortTaskLabel(task) {
  if (task.id === 'learn-vocab') return 'Từ vựng';
  if (task.id === 'learn-grammar') return 'Ngữ pháp';
  if (task.id === 'practice-input') return task.type === 'it_doc' ? 'Tài liệu IT' : 'Luyện nghe';
  return 'Nói & AI';
}

function getGreetingName(user) {
  const full = String(user?.displayName || '').trim();
  if (!full) return user?.username || 'bạn';
  const parts = full.split(/\s+/).filter(Boolean);
  return parts[parts.length - 1] || full;
}

export default function RoadmapPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [allDecks, setAllDecks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [activeStageId, setActiveStageId] = useState('');
  const [sampleCards, setSampleCards] = useState([]);
  const [sampleIndex, setSampleIndex] = useState(0);
  const [sampleDeckTitle, setSampleDeckTitle] = useState('');

  const [goalModalOpen, setGoalModalOpen] = useState(false);
  const [savingGoal, setSavingGoal] = useState(false);
  const [goalDraft, setGoalDraft] = useState({
    targetLevel: 'B1',
    targetBand: 5.5,
    focusTrack: 'general',
    dailyGoalMinutes: 25
  });

  async function loadRoadmap() {
    setLoading(true);
    setError('');
    try {
      const [roadmapRes, decksRes] = await Promise.all([
        api.getRoadmap(),
        api.listDecks('', 'all', 'all').catch(() => ({ decks: [] }))
      ]);
      setData(roadmapRes);
      setAllDecks(decksRes?.decks || []);
      if (roadmapRes?.profile) {
        setGoalDraft({
          targetLevel: roadmapRes.profile.targetLevel || 'B1',
          targetBand: Number(roadmapRes.profile.targetBand || 5.5),
          focusTrack: roadmapRes.profile.focusTrack || 'general',
          dailyGoalMinutes: Number(roadmapRes.profile.dailyGoalMinutes || 25)
        });
        setActiveStageId(
          (prev) => prev || roadmapRes.profile.recommendedStageId || roadmapRes.stages?.[0]?.id || 'stage-a1'
        );
      }
    } catch (err) {
      setError(err.message || 'Không tải được hành trình học tập.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRoadmap();
  }, []);

  const stages = data?.stages || [];
  const activeStage = stages.find((s) => s.id === activeStageId) || stages[0] || null;

  // Determine the active frontier unit of the currently selected stage
  const activeUnit = useMemo(() => {
    if (!activeStage?.units?.length) return null;
    return (
      activeStage.units.find((u) => u.tasks?.some((t) => t.nodeState === 'active')) ||
      activeStage.units.find((u) => u.status === 'in_progress') ||
      activeStage.units.find((u) => u.status !== 'completed') ||
      activeStage.units[0]
    );
  }, [activeStage]);

  const activeUnitVocabMeta = activeUnit?.tasks?.find((t) => t.id === 'learn-vocab')?.meta || null;
  const activeUnitDeckId = activeUnitVocabMeta?.deckId || null;

  // Load real sample vocabulary cards from the active unit's deck (fallback to first deck)
  useEffect(() => {
    let cancelled = false;
    const fallbackDeckId = allDecks.find(isToeic600Deck)?.id || allDecks[0]?.id || null;
    const targetDeckId = activeUnitDeckId || fallbackDeckId;
    if (!targetDeckId) return undefined;

    api
      .getDeck(targetDeckId)
      .then((res) => {
        if (cancelled) return;
        const cards = Array.isArray(res?.cards) ? res.cards : [];
        setSampleCards(cards);
        setSampleIndex(0);
        setSampleDeckTitle(res?.deck?.title || '');
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [activeUnitDeckId, allDecks.length]);

  // Compute live Curated Decks Shelf (Bottom 4 cards of Option 1)
  const curatedShelf = useMemo(() => {
    const summarize = (arr) => {
      const total = arr.reduce((s, d) => s + Number(d.cardCount || 0), 0);
      const remembered = arr.reduce((s, d) => s + Number(d.rememberedCount || 0), 0);
      const pct = total > 0 ? Math.round((remembered / total) * 100) : 0;
      return { total, remembered, pct };
    };
    const toeic = summarize(allDecks.filter(isToeic600Deck));
    const ielts = summarize(allDecks.filter(isIeltsDeck));
    const phrasal = summarize(allDecks.filter(isPhrasalDeck));
    const it = summarize(allDecks.filter(isItDeck));

    return [
      {
        id: 'toeic600',
        title: '600 Từ TOEIC (500–700)',
        sub: `Đã thuộc ${toeic.remembered}/${toeic.total || 600} từ`,
        pct: toeic.pct,
        badgeCls: 'bg-[#FFEDE7] text-[#8F2E00]',
        to: '/decks?collection=toeic600'
      },
      {
        id: 'ielts',
        title: `IELTS 6.5–7.5 (${ielts.total || 120} cụm)`,
        sub: `Đã thuộc ${ielts.remembered}/${ielts.total || 120} cụm`,
        pct: ielts.pct,
        badgeCls: 'bg-[#EBF1FF] text-[#005DA8]',
        to: '/decks?collection=ielts'
      },
      {
        id: 'phrasal',
        title: 'Oxford Phrasal Verbs & Idioms',
        sub: `Đã thuộc ${phrasal.remembered}/${phrasal.total || 80} cụm`,
        pct: phrasal.pct,
        badgeCls: 'bg-[#FEF3C7] text-[#92400E]',
        to: '/decks?collection=phrasal'
      },
      {
        id: 'it',
        title: 'IT English Pro',
        sub: `Đã thuộc ${it.remembered}/${it.total || 120} thuật ngữ`,
        pct: it.pct,
        badgeCls: 'bg-[#CCFBF1] text-[#0F766E]',
        to: '/decks?collection=it'
      }
    ];
  }, [allDecks]);

  async function handleSaveGoal(e) {
    e.preventDefault();
    setSavingGoal(true);
    try {
      await api.updateRoadmapProfile(goalDraft);
      setGoalModalOpen(false);
      await loadRoadmap();
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingGoal(false);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-[1200px] px-4 sm:px-7 py-20 flex flex-col items-center justify-center gap-3 text-sm font-bold text-[#5A4138]">
        <Loader2 className="h-7 w-7 animate-spin text-[#B83B00]" />
        <span>Đang tải Hành trình học tập EnglishCoach...</span>
      </div>
    );
  }

  if (error || !data || !activeStage) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10">
        <div className="cosmos-card border-[#BA1A1A] bg-[#FFDAD6]/45 p-6 text-[#93000A] space-y-3">
          <p className="font-headline font-bold text-base">Không thể tải bản đồ hành trình</p>
          <p className="text-sm font-semibold">{error || 'Đã xảy ra lỗi không xác định.'}</p>
          <button type="button" onClick={loadRoadmap} className="cosmos-btn cosmos-btn-coral px-5 py-2.5 text-xs">
            THỬ TẢI LẠI
          </button>
        </div>
      </div>
    );
  }

  const { profile, progressSummary, gamification, memoryLevels, adaptiveGaps, goalPresets } = data;
  const streakDays = gamification?.streakDays ?? progressSummary.streakDays ?? 0;
  const totalXp = gamification?.xp ?? 0;
  const totalDueCount = memoryLevels?.totalDueCount ?? 0;

  const activeTask =
    activeUnit?.tasks?.find((t) => t.nodeState === 'active') ||
    activeUnit?.tasks?.find((t) => !t.completed) ||
    activeUnit?.tasks?.[0] ||
    null;

  const activeUnitCardTotal = activeUnitVocabMeta?.totalCards || 20;
  const activeUnitCardRem = activeUnitVocabMeta?.rememberedCards || 0;
  const activeUnitCardPct = Math.round((activeUnitCardRem / Math.max(1, activeUnitCardTotal)) * 100);
  const activeUnitPct = Math.max(activeUnit?.progressPct || 0, activeUnitCardPct);

  const sampleCard = sampleCards[sampleIndex] || null;
  const quickDeckId = activeUnitDeckId || allDecks[0]?.id || null;

  // For Mobile compact 3-orb focus (Completed -> Active -> Next Locked, matching Option1MobileHome.html)
  const activeUnitIdx = activeStage.units.findIndex((u) => u.slug === activeUnit?.slug);
  const prevUnit = activeUnitIdx > 0 ? activeStage.units[activeUnitIdx - 1] : null;
  const nextUnit =
    activeUnitIdx >= 0 && activeUnitIdx < activeStage.units.length - 1
      ? activeStage.units[activeUnitIdx + 1]
      : null;

  return (
    <div className="w-full max-w-[1200px] mx-auto">
      {/* ==================== MOBILE COMPACT TELEMETRY STRIP (< lg, EXACT OPTION 1 MOBILE) ==================== */}
      <section
        aria-label="Chỉ số hôm nay"
        className="lg:hidden px-3.5 py-2.5 bg-[#FFF1EC] border-b border-[#F0D5CB] flex items-center justify-between gap-1.5 text-[11px] font-headline font-bold tabular-nums"
      >
        <span className="px-2 py-1 rounded-lg bg-[#FEF3C7] text-[#92400E] inline-flex items-center gap-1 shrink-0">
          <Flame className="h-3.5 w-3.5 fill-[#D97706] text-[#D97706]" />
          {streakDays} ngày
        </span>
        <span className="px-2 py-1 rounded-lg bg-[#FFEDE7] text-[#8F2E00] shrink-0">{totalXp} XP</span>
        <button
          type="button"
          onClick={() => setGoalModalOpen(true)}
          className="px-2 py-1 rounded-lg bg-white border border-[#F0D5CB] text-[#261813] truncate"
        >
          {profile.currentLevel} · Band {Number(profile.estimatedBand).toFixed(1)}
        </button>
        <Link
          to="/study/due"
          className="px-2.5 py-1 rounded-lg bg-[#CCFBF1] text-[#0F766E] shrink-0"
        >
          Ôn ({totalDueCount})
        </Link>
      </section>

      {/* ==================== MAIN OPTION 1 WORKSPACE ==================== */}
      <div className="px-4 sm:px-6 lg:px-7 py-4 sm:py-6 flex flex-col gap-5">
        {/* ROW 1: TOP GAMIFIED GREETING + 4 STATUS PILLS (DESKTOP / TABLET) */}
        <header className="hidden lg:flex items-center justify-between gap-4">
          <div className="min-w-0">
            <h1 className="font-headline text-xl xl:text-[23px] font-bold text-[#261813] tracking-tight leading-snug">
              Chào {getGreetingName(user)}! Giữ vững chuỗi học tập nhé
            </h1>
            <p className="text-xs sm:text-sm text-[#5A4138] mt-0.5">
              Mỗi ngày {profile.dailyGoalMinutes} phút để bứt phá từ vựng công việc và giao tiếp tự tin.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 shrink-0">
            <div className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FEF3C7] border-2 border-[#92400E]/20 text-[#92400E] font-headline text-xs font-bold tabular-nums">
              <Flame className="h-4 w-4 fill-[#D97706] text-[#D97706]" />
              <span>Streak {streakDays} ngày</span>
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FFEDE7] border-2 border-[#FFB599] text-[#8F2E00] font-headline text-xs font-bold tabular-nums">
              <Star className="h-4 w-4 fill-[#B83B00] text-[#B83B00]" />
              <span>{totalXp} XP</span>
            </div>
            <button
              type="button"
              onClick={() => setGoalModalOpen(true)}
              title="Đổi mục tiêu học mỗi ngày"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#EBF1FF] border-2 border-[#005DA8]/20 text-[#005DA8] hover:border-[#005DA8] font-headline text-xs font-bold tabular-nums transition-colors"
            >
              <Clock className="h-4 w-4" />
              <span>{profile.dailyGoalMinutes} phút/ngày</span>
            </button>
            <button
              type="button"
              onClick={() => setGoalModalOpen(true)}
              title="Cập nhật mục tiêu CEFR / Band"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border-2 border-[#F0D5CB] text-[#261813] hover:border-[#0F766E] font-headline text-xs font-bold tabular-nums transition-colors"
            >
              <TrendingUp className="h-4 w-4 text-[#0F766E]" />
              <span>
                {profile.currentLevel} → {profile.targetLevel} · Band {Number(profile.estimatedBand).toFixed(1)}
              </span>
            </button>
          </div>
        </header>

        {/* PLACEMENT RADAR NUDGE (Only shown if user hasn't taken Placement Test yet) */}
        {!profile.placementCompleted && (
          <div className="rounded-2xl bg-[#EBF1FF]/75 border-2 border-[#005DA8]/25 px-4 sm:px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#005DA8] text-white">
                <Compass className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <div className="font-headline text-sm font-bold text-[#261813]">
                  Làm Test Đầu Vào 5 phút để định vị đúng Chặng CEFR!
                </div>
                <div className="text-xs text-[#5A4138]">
                  12 câu nhanh đo 4 kỹ năng (Từ vựng, Ngữ pháp, Nghe, Nói) &amp; mở khóa đúng trình độ.
                </div>
              </div>
            </div>
            <Link
              to="/placement-test"
              className="cosmos-btn cosmos-btn-aurora px-4 py-2 text-xs uppercase shrink-0"
            >
              Đo năng lực 5p →
            </Link>
          </div>
        )}

        {/* ROW 2: FULL-WIDTH GOLDEN-TIME SRS BANNER + QUICK ACCESS PILLS (EXACT OPTION 1) */}
        <section
          aria-label="Ôn tập giờ vàng SRS"
          className="rounded-2xl bg-[#FEF3C7]/85 border-2 border-[#92400E]/25 px-4 sm:px-5 py-3.5 flex flex-col xl:flex-row xl:items-center justify-between gap-3.5"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#92400E] text-white flex items-center justify-center shrink-0 shadow-[0_3px_0_#6B2E08]">
              <BellRing className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="font-headline text-sm sm:text-base font-bold text-[#261813]">
                Giờ vàng ôn tập SRS:{' '}
                <span className="text-[#B83B00] font-extrabold tabular-nums">
                  {totalDueCount > 0 ? `${totalDueCount} thẻ cần ôn hôm nay` : 'Đã hoàn thành hôm nay!'}
                </span>
              </div>
              <div className="text-xs text-[#5A4138]">
                Ôn ngay trong 6 phút để khóa chặt trí nhớ dài hạn trước khi quên ({memoryLevels.totalCards.toLocaleString('vi-VN')} thẻ trong kho).
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Link
              to="/decks?collection=toeic600"
              className="px-3.5 py-2 rounded-xl bg-white border-2 border-[#F0D5CB] text-[#261813] font-headline text-xs font-bold hover:border-[#B83B00] hover:text-[#8F2E00] transition-colors"
            >
              600 Từ TOEIC (500–700)
            </Link>
            <Link
              to="/study/review?scope=studied"
              className="px-3.5 py-2 rounded-xl bg-white border-2 border-[#F0D5CB] text-[#261813] font-headline text-xs font-bold hover:border-[#0F766E] hover:text-[#0F766E] transition-colors"
            >
              Ôn lại thẻ đã học
            </Link>
            <Link
              to={totalDueCount > 0 ? '/study/due' : '/study/review?scope=studied'}
              className="px-4 py-2 rounded-xl bg-[#B83B00] text-white font-headline text-xs font-bold shadow-[0_4px_0_#8F2E00] hover:bg-[#9E3200] active:translate-y-[2px] active:shadow-none transition-all"
            >
              Ôn ngay
            </Link>
          </div>
        </section>

        {/* ==================== MOBILE FOCUSED WINDING PATH (< sm, EXACT OPTION 1 MOBILE) ==================== */}
        <div className="sm:hidden space-y-3.5">
          {/* Compact Stage Selector Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            {stages.map((st) => {
              const selected = st.id === activeStage.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setActiveStageId(st.id)}
                  className={`inline-flex items-center gap-1 rounded-xl border-2 px-2.5 py-1.5 text-xs font-headline font-bold whitespace-nowrap shrink-0 transition ${
                    selected
                      ? 'border-[#FFB599] bg-[#FFEDE7] text-[#8F2E00]'
                      : st.isUnlocked
                      ? 'border-[#F0D5CB] bg-white text-[#5A4138]'
                      : 'border-[#F0D5CB] bg-[#FFF1EC] text-[#8E7166]'
                  }`}
                >
                  <span>{st.cefr}</span>
                  {!st.isUnlocked && <Lock className="h-3 w-3" />}
                </button>
              );
            })}
          </div>

          {/* Compact Stage Banner */}
          <section className="rounded-2xl bg-white border-2 border-[#F0D5CB] p-3.5 shadow-[0_3px_0_#F0D5CB]">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-[11px] font-headline font-bold uppercase text-[#0F766E]">
                  {activeStage.code} · {activeStage.cefr}
                </div>
                <h2 className="font-headline text-sm font-bold text-[#261813] mt-0.5 truncate">
                  {activeUnit ? `Chặng ${activeStage.order}.${activeUnit.order} · ${cleanUnitTitle(activeUnit.titleVi)}` : activeStage.titleVi}
                </h2>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-[#FFEDE7] text-[#8F2E00] font-headline text-[11px] font-bold tabular-nums shrink-0">
                {activeUnitCardRem}/{activeUnitCardTotal} thẻ
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-[#FFF1EC] mt-2.5 overflow-hidden border border-[#F0D5CB]">
              <div
                className="h-full bg-[#B83B00] rounded-full transition-all"
                style={{ width: `${Math.max(8, activeUnitPct)}%` }}
              />
            </div>
          </section>

          {/* Narrow-Friendly Winding Milestone Orbs */}
          <section
            aria-label="Bản đồ trạm học di động"
            className="relative min-h-[250px] flex flex-col justify-between py-2 px-2"
          >
            <svg
              className="absolute inset-0 w-full h-full pointer-events-none"
              viewBox="0 0 350 260"
              fill="none"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d="M 90 36 C 230 36, 240 100, 175 130 C 110 160, 105 205, 240 228"
                stroke="#F0D5CB"
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray="10 8"
              />
              <path
                d="M 90 36 C 230 36, 240 100, 175 130"
                stroke="#0F766E"
                strokeWidth="7"
                strokeLinecap="round"
              />
            </svg>

            {prevUnit && (
              <Link
                to={`/roadmap/units/${prevUnit.slug}`}
                className="relative z-10 flex items-center gap-2.5 self-start ml-2"
              >
                <div className="w-11 h-11 rounded-full bg-[#0F766E] text-white border-4 border-white shadow-[0_3px_0_#0A524C] flex items-center justify-center shrink-0">
                  <Check className="h-5 w-5 stroke-[3]" />
                </div>
                <div className="bg-white px-3 py-1.5 rounded-xl border border-[#F0D5CB] max-w-[190px]">
                  <div className="font-headline text-xs font-bold text-[#261813] truncate">
                    Chặng {activeStage.order}.{prevUnit.order} · {cleanUnitTitle(prevUnit.titleVi)}
                  </div>
                  <div className="text-[11px] font-semibold text-[#0F766E]">Đã xong</div>
                </div>
              </Link>
            )}

            {activeUnit && (
              <Link
                to={`/roadmap/units/${activeUnit.slug}${activeTask ? `?step=${activeTask.id}` : ''}`}
                className="relative z-10 flex flex-col items-center self-center my-2"
              >
                <span className="px-2.5 py-0.5 rounded-full bg-[#B83B00] text-white font-headline text-[10px] font-bold mb-1.5 shadow-[0_2px_0_#8F2E00]">
                  ĐANG HỌC
                </span>
                <div className="w-16 h-16 rounded-full bg-[#B83B00] text-white border-4 border-[#FFB599] shadow-[0_5px_0_#8F2E00] flex items-center justify-center">
                  <Play className="h-7 w-7 fill-white ml-0.5" />
                </div>
                <div className="mt-1.5 bg-white px-3 py-1 rounded-xl border-2 border-[#FFB599] text-center max-w-[260px]">
                  <div className="font-headline text-xs font-bold text-[#261813] truncate">
                    {activeTask ? `Bước ${activeTask.stepOrder}/4 · ${getShortTaskLabel(activeTask)}` : cleanUnitTitle(activeUnit.titleVi)}
                  </div>
                </div>
              </Link>
            )}

            {nextUnit && (
              <Link
                to={`/roadmap/units/${nextUnit.slug}`}
                className="relative z-10 flex items-center gap-2.5 self-end mr-2"
              >
                <div className="bg-[#FFF1EC] px-3 py-1.5 rounded-xl border border-[#F0D5CB] text-right max-w-[190px]">
                  <div className="font-headline text-xs font-bold text-[#5A4138] truncate">
                    Chặng {activeStage.order}.{nextUnit.order} · {cleanUnitTitle(nextUnit.titleVi)}
                  </div>
                  <div className="text-[11px] text-[#8E7166]">Sắp mở khóa</div>
                </div>
                <div className="w-11 h-11 rounded-full bg-[#FFE9E2] border-2 border-[#F0D5CB] text-[#8E7166] flex items-center justify-center shrink-0">
                  <Lock className="h-4 w-4" />
                </div>
              </Link>
            )}
          </section>

          {/* Floating Active Node Action Card (Exact Option 1 Mobile Bottom Card) */}
          {activeUnit && (
            <section className="rounded-2xl bg-white border-2 border-[#B83B00] p-4 shadow-[0_5px_0_#FFB599] flex flex-col gap-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-headline text-sm font-bold text-[#261813]">
                    {activeTask
                      ? `Bước ${activeTask.stepOrder}/4 · ${activeTask.titleVi.replace(/^\d+\.\s*/, '')} (+${activeTask.xpReward || 20} XP)`
                      : cleanUnitTitle(activeUnit.titleVi)}
                  </div>
                  <div className="text-xs text-[#5A4138] mt-0.5 truncate">
                    {sampleCard
                      ? `${sampleCard.term} · ${sampleCard.meaningVi} · ${Math.max(0, activeUnitCardTotal - activeUnitCardRem)} thẻ còn lại`
                      : activeUnit.subtitleVi}
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-[#EBF1FF] text-[#005DA8] font-headline text-[11px] font-bold shrink-0">
                  ~{activeUnit.estimatedMinutes || 15} phút
                </span>
              </div>
              <Link
                to={
                  activeStage.isUnlocked
                    ? `/roadmap/units/${activeUnit.slug}${activeTask ? `?step=${activeTask.id}` : ''}`
                    : `/tests/milestone/${activeStage.jumpTestStageId}`
                }
                className="w-full py-3 rounded-xl bg-[#B83B00] text-white font-headline text-xs font-bold uppercase tracking-wide shadow-[0_4px_0_#8F2E00] flex items-center justify-center gap-2 active:translate-y-[2px] active:shadow-none"
              >
                <span>
                  {activeStage.isUnlocked
                    ? `HỌC TIẾP +${activeTask?.xpReward || 20} XP`
                    : `THI VƯỢT CẤP MỞ KHÓA ${activeStage.cefr}`}
                </span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </section>
          )}
        </div>

        {/* ==================== ROW 3: SIGNATURE 12-COLUMN CENTER GRID (7 COLS PATH + 5 COLS VOCAB & PRACTICE) ==================== */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
          {/* LEFT 7 COLS: INTERACTIVE MILESTONE PATH CARD (HIDDEN ON EXTRA-SMALL MOBILE WHICH USES COMPACT ORBS ABOVE) */}
          <section
            aria-label="Bản đồ chặng học"
            className="hidden sm:flex xl:col-span-7 rounded-2xl bg-white border-2 border-[#F0D5CB] tactile-card p-5 flex-col justify-between gap-4"
          >
            {/* Card Header + 6-Stage Quick Switcher */}
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#CCFBF1] text-[#0F766E] font-headline text-[11px] font-bold uppercase tracking-wide">
                    <Compass className="h-3.5 w-3.5" />
                    {activeStage.code} · {activeStage.cefr} · BAND {activeStage.bandRange}
                  </span>
                  <h2 className="font-headline text-lg sm:text-xl font-bold text-[#261813] mt-1.5 leading-snug">
                    {activeStage.titleVi}
                  </h2>
                  {activeStage.sourceStandard && (
                    <p className="text-xs font-medium text-[#5A4138] mt-0.5 truncate">
                      Giáo trình chuẩn: {activeStage.sourceStandard}
                    </p>
                  )}
                </div>

                <div className="text-right shrink-0">
                  <div className="text-xs text-[#5A4138] font-medium">Tiến độ chặng</div>
                  <div className="font-headline text-lg font-bold text-[#0F766E] tabular-nums">
                    {activeStage.progressPct}% hoàn thành
                  </div>
                </div>
              </div>

              {/* Clean 6-Stage Selector Strip */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
                {stages.map((st) => {
                  const selected = st.id === activeStage.id;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setActiveStageId(st.id)}
                      className={`inline-flex items-center gap-1.5 rounded-xl border-2 px-2.5 py-1 text-xs font-headline font-bold whitespace-nowrap shrink-0 transition-colors ${
                        selected
                          ? 'border-[#FFB599] bg-[#FFEDE7] text-[#8F2E00]'
                          : st.isUnlocked
                          ? 'border-[#F0D5CB] bg-white text-[#5A4138] hover:bg-[#FFF8F6]'
                          : 'border-[#F0D5CB] bg-[#FFF1EC]/75 text-[#8E7166] hover:text-[#5A4138]'
                      }`}
                    >
                      <span>{st.cefr}</span>
                      {!st.isUnlocked && <Lock className="h-3 w-3" />}
                      {st.milestone?.passed && <Star className="h-3 w-3 fill-[#D97706] text-[#D97706]" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Locked Stage Jump-Ahead Banner */}
            {!activeStage.isUnlocked && (
              <div className="rounded-xl border-2 border-[#0F766E]/35 bg-[#CCFBF1]/35 p-3.5 flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs font-semibold text-[#261813]">
                  Hành tinh <strong>{activeStage.cefr}</strong> đang khóa — vượt qua Mini-Test 8 câu (≥ 70%) để mở ngay!
                </div>
                <Link
                  to={`/tests/milestone/${activeStage.jumpTestStageId}`}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F766E] px-3.5 py-2 text-xs font-headline font-bold text-white shadow-[0_3px_0_#0A524C] hover:bg-[#0B5650] shrink-0"
                >
                  <FastForward className="h-3.5 w-3.5" />
                  <span>Thi vượt cấp mở khóa</span>
                </Link>
              </div>
            )}

            {/* Inner Framed Winding Adventure Path (Exact Option 1 Warm Map Canvas) */}
            <div className="relative flex-1 rounded-xl bg-[#FFF8F6] border border-[#F0D5CB] p-4 sm:p-5 flex flex-col justify-between gap-3.5 overflow-hidden">
              {/* SVG Winding Trail connecting all milestone cards */}
              <svg
                className="absolute inset-0 w-full h-full pointer-events-none opacity-85"
                viewBox="0 0 680 540"
                fill="none"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path
                  d="M 110 42 C 300 42, 320 128, 520 128 C 600 128, 590 245, 340 245 C 120 245, 110 365, 490 365 C 580 365, 570 460, 340 495"
                  stroke="#F0D5CB"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray="12 10"
                />
                <path
                  d="M 110 42 C 300 42, 320 128, 520 128 C 585 128, 580 215, 420 242"
                  stroke="#0F766E"
                  strokeWidth="8"
                  strokeLinecap="round"
                />
              </svg>

              {/* Render Units along the Winding Adventure Path */}
              {activeStage.units.map((unit, uIdx) => {
                const isActiveFrontier = activeUnit?.slug === unit.slug;
                const isCompleted = unit.status === 'completed';
                const isLocked = !activeStage.isUnlocked || (!unit.isUnlocked && !isCompleted && !isActiveFrontier);
                const vocabMeta = unit.tasks?.find((t) => t.id === 'learn-vocab')?.meta;
                const cardTotal = vocabMeta?.totalCards || 20;
                const cardRem = vocabMeta?.rememberedCards || 0;
                const alignRight = uIdx % 2 === 1;

                if (isActiveFrontier) {
                  const unitActiveTask =
                    unit.tasks?.find((t) => t.nodeState === 'active') ||
                    unit.tasks?.find((t) => !t.completed) ||
                    unit.tasks?.[0];
                  const barPct = Math.max(
                    10,
                    Math.round((cardRem / Math.max(1, cardTotal)) * 100) || unit.progressPct || 12
                  );

                  return (
                    <div
                      key={unit.slug}
                      className="relative z-10 bg-white rounded-xl border-2 border-[#B83B00] p-4 shadow-[0_5px_0_#FFB599] space-y-3"
                    >
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                        <div className="flex items-start gap-3.5 min-w-0">
                          <div className="w-12 h-12 rounded-xl bg-[#B83B00] text-white flex items-center justify-center shrink-0 shadow-[0_3px_0_#8F2E00]">
                            <Play className="h-6 w-6 fill-white ml-0.5" />
                          </div>
                          <div className="min-w-0">
                            <span className="inline-block px-2 py-0.5 rounded-md bg-[#FFEDE7] text-[#8F2E00] font-headline text-[10px] font-bold uppercase tracking-wider mb-1">
                              BẮT ĐẦU · ĐANG HỌC
                            </span>
                            <div className="font-headline text-base font-bold text-[#261813] leading-snug">
                              Chặng {activeStage.order}.{unit.order} · {cleanUnitTitle(unit.titleVi)} ({cardTotal} cụm từ)
                            </div>
                            <div className="flex flex-wrap items-center gap-2.5 mt-1.5">
                              <div className="w-36 h-2 rounded-full bg-[#FFEDE7] overflow-hidden">
                                <div
                                  className="h-full bg-[#B83B00] rounded-full transition-all"
                                  style={{ width: `${barPct}%` }}
                                />
                              </div>
                              <span className="text-[11px] font-bold text-[#8F2E00] tabular-nums">
                                {cardRem}/{cardTotal} thẻ đã nhớ · {unit.doneTasksCount}/4 bước
                              </span>
                            </div>
                          </div>
                        </div>

                        <Link
                          to={`/roadmap/units/${unit.slug}${unitActiveTask ? `?step=${unitActiveTask.id}` : ''}`}
                          className="px-5 py-2.5 rounded-xl bg-[#B83B00] text-white font-headline text-xs font-bold shadow-[0_4px_0_#8F2E00] hover:bg-[#9E3200] active:translate-y-[2px] active:shadow-none transition-all text-center shrink-0"
                        >
                          Học tiếp
                        </Link>
                      </div>

                      {/* 4 Quick Sub-Step Pills inside Active Unit */}
                      <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[#FFF1EC]">
                        {(unit.tasks || []).map((task) => (
                          <Link
                            key={task.id}
                            to={`/roadmap/units/${unit.slug}?step=${task.id}`}
                            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors ${
                              task.completed
                                ? 'bg-[#CCFBF1] text-[#0F766E]'
                                : task.nodeState === 'active'
                                ? 'bg-[#FFEDE7] text-[#8F2E00] border border-[#FFB599]'
                                : 'bg-[#FFF8F6] text-[#5A4138] border border-[#F0D5CB] hover:border-[#FFB599]'
                            }`}
                          >
                            {task.completed ? (
                              <Check className="h-3 w-3 stroke-[3]" />
                            ) : (
                              <span>{task.stepOrder}.</span>
                            )}
                            <span>{getShortTaskLabel(task)}</span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  );
                }

                if (isCompleted) {
                  return (
                    <Link
                      key={unit.slug}
                      to={`/roadmap/units/${unit.slug}`}
                      className={`relative z-10 flex items-center gap-3 group ${
                        alignRight ? 'self-end mr-2 flex-row-reverse text-right' : 'self-start ml-1'
                      }`}
                    >
                      <div className="w-11 h-11 rounded-xl bg-[#0F766E] text-white flex items-center justify-center shadow-[0_3px_0_#0A524C] shrink-0 group-hover:scale-105 transition-transform">
                        <Check className="h-5 w-5 stroke-[3]" />
                      </div>
                      <div className="bg-white px-3.5 py-2 rounded-xl border-2 border-[#0F766E]/30 group-hover:border-[#0F766E] transition-colors max-w-[330px]">
                        <div className="font-headline text-xs sm:text-sm font-bold text-[#261813] truncate">
                          Chặng {activeStage.order}.{unit.order} · {cleanUnitTitle(unit.titleVi)}
                        </div>
                        <div className="text-[11px] font-bold text-[#0F766E] tabular-nums">
                          {cardTotal}/{cardTotal} thẻ · Đã hoàn thành
                        </div>
                      </div>
                    </Link>
                  );
                }

                return (
                  <Link
                    key={unit.slug}
                    to={`/roadmap/units/${unit.slug}`}
                    className={`relative z-10 flex items-center gap-3 group ${
                      alignRight ? 'self-end mr-2' : 'self-start ml-1 flex-row-reverse'
                    }`}
                  >
                    <div
                      className={`px-3.5 py-2 rounded-xl border transition-colors max-w-[330px] ${
                        alignRight ? 'text-right' : 'text-left'
                      } ${
                        isLocked
                          ? 'bg-[#FFF1EC] border-[#F0D5CB] group-hover:border-[#FFB599]'
                          : 'bg-white border-[#F0D5CB] group-hover:border-[#B83B00]'
                      }`}
                    >
                      <div className="font-headline text-xs sm:text-sm font-bold text-[#5A4138] truncate">
                        Chặng {activeStage.order}.{unit.order} · {cleanUnitTitle(unit.titleVi)}
                      </div>
                      <div className="text-[11px] text-[#8E7166]">
                        {isLocked
                          ? `Mở khóa sau Chặng ${activeStage.order}.${Math.max(1, unit.order - 1)}`
                          : `${cardRem}/${cardTotal} thẻ · Sẵn sàng học`}
                      </div>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-[#FFE9E2] border-2 border-[#F0D5CB] text-[#8E7166] flex items-center justify-center shrink-0">
                      <Lock className="h-4 w-4" />
                    </div>
                  </Link>
                );
              })}

              {/* Stage Finale Mini-Test Node */}
              <div className="relative z-10 pt-1 flex items-center justify-between gap-3 rounded-xl bg-white/95 border-2 border-[#F0D5CB] px-4 py-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                      activeStage.milestone?.passed
                        ? 'bg-[#0F766E] text-white'
                        : 'bg-[#FEF3C7] text-[#92400E]'
                    }`}
                  >
                    <Trophy className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <div className="font-headline text-xs font-bold text-[#261813] truncate">
                      Mini-Test Chốt {activeStage.cefr} (Band {Number(activeStage.targetBand).toFixed(1)})
                    </div>
                    <div className="text-[11px] text-[#5A4138]">
                      {activeStage.milestone?.passed
                        ? `Đã chinh phục (${activeStage.milestone.bestScore}%)`
                        : '8 câu tổng hợp 4 kỹ năng · +150 XP'}
                    </div>
                  </div>
                </div>
                <Link
                  to={`/tests/milestone/${activeStage.id}`}
                  className="px-3 py-1.5 rounded-lg bg-[#FFF1EC] border border-[#FFB599] text-[#8F2E00] font-headline text-xs font-bold hover:bg-[#B83B00] hover:text-white transition-colors shrink-0"
                >
                  {activeStage.milestone?.passed ? 'Thi lại' : 'Làm bài →'}
                </Link>
              </div>
            </div>
          </section>

          {/* RIGHT 5 COLS: SAMPLE VOCABULARY CARD PREVIEW + QUICK PRACTICE 2x2 GRID (EXACT OPTION 1) */}
          <div className="xl:col-span-5 flex flex-col gap-5">
            {/* TOP RIGHT CARD: SAMPLE VOCABULARY CARD PREVIEW */}
            <section
              aria-label="Thẻ từ vựng mẫu"
              className="rounded-2xl bg-white border-2 border-[#F0D5CB] tactile-card p-5 flex flex-col gap-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-headline font-bold text-[#5A4138] inline-flex items-center gap-1.5 min-w-0">
                  <Layers className="h-4 w-4 text-[#B83B00] shrink-0" />
                  <span className="truncate">
                    {activeUnit
                      ? `Thẻ mẫu trong Chặng ${activeStage.order}.${activeUnit.order}`
                      : sampleDeckTitle || 'Thẻ từ vựng mẫu'}
                  </span>
                </span>
                {sampleCard && <PartOfSpeechBadge value={sampleCard.partOfSpeech} compact />}
              </div>

              {sampleCard ? (
                <div className="rounded-xl bg-[#FFF8F6] border border-[#F0D5CB] p-4 flex flex-col gap-2">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-headline text-2xl font-bold text-[#261813] leading-tight break-words">
                      {sampleCard.term}
                    </h3>
                    <button
                      type="button"
                      onClick={() => speakEnglish(sampleCard.term)}
                      aria-label="Nghe phát âm"
                      className="w-9 h-9 rounded-full bg-[#FFEDE7] text-[#B83B00] border border-[#FFB599] flex items-center justify-center hover:bg-[#B83B00] hover:text-white transition-colors shrink-0"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                  </div>
                  {sampleCard.phonetic && (
                    <div className="font-mono text-sm text-[#5A4138]">{sampleCard.phonetic}</div>
                  )}
                  <div className="font-headline text-base sm:text-lg font-bold text-[#8F2E00] pt-0.5">
                    {sampleCard.meaningVi}
                  </div>
                  {sampleCard.exampleEn && (
                    <p className="text-xs sm:text-sm text-[#5A4138] leading-relaxed">
                      “{sampleCard.exampleEn}”
                      {sampleCard.exampleVi ? ` — ${sampleCard.exampleVi}` : ''}
                    </p>
                  )}

                  {/* Quick sample card flipper + jump to Flashcards */}
                  <div className="flex items-center justify-between gap-2 pt-2 mt-1 border-t border-[#F0D5CB]">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={sampleCards.length <= 1}
                        onClick={() =>
                          setSampleIndex((i) => (i - 1 + sampleCards.length) % sampleCards.length)
                        }
                        className="rounded-lg border border-[#F0D5CB] bg-white p-1 text-[#5A4138] hover:border-[#B83B00] hover:text-[#B83B00] disabled:opacity-40"
                        aria-label="Thẻ trước"
                      >
                        <ChevronLeft className="h-3.5 w-3.5" />
                      </button>
                      <span className="text-[11px] font-bold text-[#8E7166] tabular-nums">
                        {sampleIndex + 1}/{sampleCards.length}
                      </span>
                      <button
                        type="button"
                        disabled={sampleCards.length <= 1}
                        onClick={() => setSampleIndex((i) => (i + 1) % sampleCards.length)}
                        className="rounded-lg border border-[#F0D5CB] bg-white p-1 text-[#5A4138] hover:border-[#B83B00] hover:text-[#B83B00] disabled:opacity-40"
                        aria-label="Thẻ tiếp"
                      >
                        <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    {quickDeckId && (
                      <Link
                        to={`/decks/${quickDeckId}/flashcards`}
                        className="text-xs font-headline font-bold text-[#B83B00] hover:underline"
                      >
                        Lật thẻ 3D bộ này →
                      </Link>
                    )}
                  </div>
                </div>
              ) : (
                <div className="rounded-xl bg-[#FFF8F6] border border-[#F0D5CB] p-6 text-center text-xs text-[#8E7166]">
                  Đang tải thẻ mẫu từ bộ từ vựng...
                </div>
              )}
            </section>

            {/* BOTTOM RIGHT CARD: QUICK PRACTICE 2x2 COLOR-TINTED LAUNCHER GRID (EXACT OPTION 1) */}
            <section
              aria-label="Luyện tập nhanh"
              className="rounded-2xl bg-white border-2 border-[#F0D5CB] tactile-card p-5 flex-1 flex flex-col justify-between gap-3"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-headline text-base font-bold text-[#261813]">Luyện tập nhanh</h2>
                <span className="text-xs font-headline font-bold text-[#B83B00]">Chọn 1 chế độ</span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Link
                  to={quickDeckId ? `/decks/${quickDeckId}/flashcards` : '/study/due'}
                  className="p-3.5 rounded-xl bg-[#FFEDE7]/75 border-2 border-[#FFB599] hover:border-[#B83B00] text-left flex flex-col gap-1.5 transition-colors group"
                >
                  <Layers className="h-5 w-5 text-[#B83B00] group-hover:scale-105 transition-transform" />
                  <span className="font-headline text-sm font-bold text-[#261813]">Flashcards 3D</span>
                  <span className="text-xs text-[#5A4138]">Lật thẻ phản xạ</span>
                </Link>

                <Link
                  to={quickDeckId ? `/decks/${quickDeckId}/quiz` : '/practice'}
                  className="p-3.5 rounded-xl bg-[#FEF3C7]/75 border-2 border-[#92400E]/25 hover:border-[#92400E] text-left flex flex-col gap-1.5 transition-colors group"
                >
                  <HelpCircle className="h-5 w-5 text-[#92400E] group-hover:scale-105 transition-transform" />
                  <span className="font-headline text-sm font-bold text-[#261813]">Quick Quiz</span>
                  <span className="text-xs text-[#5A4138]">Trắc nghiệm 3 phút</span>
                </Link>

                <Link
                  to={quickDeckId ? `/decks/${quickDeckId}/speaking` : '/speaking'}
                  className="p-3.5 rounded-xl bg-[#CCFBF1]/75 border-2 border-[#0F766E]/25 hover:border-[#0F766E] text-left flex flex-col gap-1.5 transition-colors group"
                >
                  <Mic className="h-5 w-5 text-[#0F766E] group-hover:scale-105 transition-transform" />
                  <span className="font-headline text-sm font-bold text-[#261813]">Luyện nói &amp; Trọng âm</span>
                  <span className="text-xs text-[#5A4138]">Chấm âm chuẩn IPA</span>
                </Link>

                <Link
                  to="/chat"
                  className="p-3.5 rounded-xl bg-[#EBF1FF]/85 border-2 border-[#005DA8]/20 hover:border-[#005DA8] text-left flex flex-col gap-1.5 transition-colors group"
                >
                  <Bot className="h-5 w-5 text-[#005DA8] group-hover:scale-105 transition-transform" />
                  <span className="font-headline text-sm font-bold text-[#261813]">Nhập vai AI 1–1</span>
                  <span className="text-xs text-[#5A4138]">Hội thoại thực tế</span>
                </Link>
              </div>

              {/* Compact Grammar Weak-Points Nudge when mistakes exist */}
              {adaptiveGaps?.grammarMistakesCount > 0 && (
                <Link
                  to="/practice"
                  className="mt-1 rounded-xl border border-[#BA1A1A]/30 bg-[#FFDAD6]/45 px-3.5 py-2 flex items-center justify-between gap-2 text-xs font-bold text-[#93000A] hover:bg-[#FFDAD6]/75 transition-colors"
                >
                  <span className="inline-flex items-center gap-1.5 truncate">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">
                      Sổ lỗi Ngữ pháp: {adaptiveGaps.grammarMistakesCount} câu cần vá
                    </span>
                  </span>
                  <span className="shrink-0 underline">Vá ngay →</span>
                </Link>
              )}
            </section>
          </div>
        </div>

        {/* ==================== ROW 4: BOTTOM CURATED DECKS SHELF (4 CARDS, EXACT OPTION 1) ==================== */}
        <section aria-label="Bộ thẻ nổi bật" className="pt-1">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-headline text-base sm:text-lg font-bold text-[#261813]">
              Bộ thẻ nổi bật dành cho bạn
            </h2>
            <Link
              to="/decks"
              className="text-xs font-headline font-bold text-[#B83B00] hover:underline inline-flex items-center gap-1"
            >
              <span>Xem toàn bộ kho thẻ</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
            {curatedShelf.map((item) => (
              <Link
                key={item.id}
                to={item.to}
                className="rounded-xl bg-white border-2 border-[#F0D5CB] p-3.5 flex items-center justify-between gap-3 hover:border-[#FFB599] hover:-translate-y-0.5 shadow-[0_3px_0_#F0D5CB] transition-all"
              >
                <div className="min-w-0">
                  <div className="font-headline text-sm font-bold text-[#261813] truncate">
                    {item.title}
                  </div>
                  <div className="text-xs text-[#5A4138] mt-0.5 tabular-nums truncate">
                    {item.sub}
                  </div>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-lg font-headline text-xs font-bold tabular-nums shrink-0 ${item.badgeCls}`}
                >
                  {item.pct}%
                </span>
              </Link>
            ))}
          </div>
        </section>
      </div>

      {/* ==================== GOAL SETTINGS MODAL ==================== */}
      {goalModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#261813]/45 p-4 backdrop-blur-xs">
          <div className="animate-cosmos-pop w-full max-w-lg rounded-3xl border-2 border-[#F0D5CB] bg-white p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b-2 border-[#FFF1EC]">
              <h3 className="font-headline text-lg font-bold text-[#261813] flex items-center gap-2">
                <SlidersHorizontal className="h-5 w-5 text-[#B83B00]" />
                Thiết lập Mục tiêu Hành trình
              </h3>
              <button
                type="button"
                onClick={() => setGoalModalOpen(false)}
                className="rounded-xl p-1.5 text-[#8E7166] hover:bg-[#FFF1EC]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveGoal} className="mt-4 space-y-4">
              <div className="space-y-2">
                <label className="block text-xs font-headline font-bold uppercase tracking-wider text-[#5A4138]">
                  Chọn mục tiêu Band &amp; Giáo trình ưu tiên
                </label>
                {(goalPresets || []).map((preset) => {
                  const selected =
                    goalDraft.targetLevel === preset.targetLevel &&
                    goalDraft.focusTrack === preset.focusTrack;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() =>
                        setGoalDraft((prev) => ({
                          ...prev,
                          targetLevel: preset.targetLevel,
                          targetBand: preset.targetBand,
                          focusTrack: preset.focusTrack
                        }))
                      }
                      className={`w-full text-left rounded-2xl border-2 p-3.5 transition-all ${
                        selected
                          ? 'border-[#FFB599] bg-[#FFEDE7]'
                          : 'border-[#F0D5CB] hover:bg-[#FFF8F6]'
                      }`}
                    >
                      <p className="text-sm font-headline font-bold text-[#261813]">{preset.labelVi}</p>
                      <p className="mt-0.5 text-xs font-medium text-[#5A4138]">{preset.descVi}</p>
                    </button>
                  );
                })}
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-headline font-bold uppercase tracking-wider text-[#5A4138]">
                  Nhịp học mỗi ngày
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[15, 25, 45].map((mins) => (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => setGoalDraft((prev) => ({ ...prev, dailyGoalMinutes: mins }))}
                      className={`cosmos-btn py-2.5 text-xs ${
                        goalDraft.dailyGoalMinutes === mins ? 'cosmos-btn-cobalt' : 'cosmos-btn-outline'
                      }`}
                    >
                      {mins} phút
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-3 border-t-2 border-[#FFF1EC]">
                <Link
                  to="/placement-test"
                  className="text-xs font-headline font-bold text-[#005DA8] hover:underline inline-flex items-center gap-1"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Đo lại Radar 4 kỹ năng
                </Link>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setGoalModalOpen(false)}
                    className="cosmos-btn cosmos-btn-outline px-4 py-2.5 text-xs uppercase"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    disabled={savingGoal}
                    className="cosmos-btn cosmos-btn-cobalt px-6 py-2.5 text-xs uppercase"
                  >
                    {savingGoal && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    <span>Lưu mục tiêu</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
