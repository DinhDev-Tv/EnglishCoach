import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  BookText,
  Check,
  ChevronDown,
  FastForward,
  Gift,
  Loader2,
  Lock,
  SlidersHorizontal,
  Sparkles,
  Star,
  X
} from 'lucide-react';
import { api } from '../api/client';
import {
  CometStreakIcon,
  NavRadarIcon,
  NodeGrammarIcon,
  NodeListeningIcon,
  NodeMilestoneIcon,
  NodeSpeakingIcon,
  NodeTechIcon,
  NodeVocabIcon,
  PlanetEmblem,
  RankOrbitIcon,
  RocketCompanion,
  StarEnergyIcon
} from '../components/CosmosIcons';

// Original EnglishCoach Cosmic Orbit Palette (Cobalt, Nebula Violet, Aurora Cyan)
const UNIT_ORBIT_PALETTES = [
  {
    name: 'cobalt',
    bg: '#2563EB',
    bevel: '#1D4ED8',
    ring: '#3B82F6',
    text: '#1D4ED8',
    popoverBg: 'bg-[#2563EB]',
    popoverBorder: 'border-[#1D4ED8]',
    caretColor: '#2563EB',
    btnText: 'text-[#1D4ED8]',
    rocketVariant: 'launch',
    quote: 'Phóng từng chặng 5 phút!'
  },
  {
    name: 'nebula',
    bg: '#7C3AED',
    bevel: '#5B21B6',
    ring: '#8B5CF6',
    text: '#6D28D9',
    popoverBg: 'bg-[#7C3AED]',
    popoverBorder: 'border-[#5B21B6]',
    caretColor: '#7C3AED',
    btnText: 'text-[#6D28D9]',
    rocketVariant: 'orbit',
    quote: 'Giữ quỹ đạo cực chuẩn!'
  },
  {
    name: 'aurora',
    bg: '#0891B2',
    bevel: '#155E75',
    ring: '#06B6D4',
    text: '#0E7490',
    popoverBg: 'bg-[#0891B2]',
    popoverBorder: 'border-[#155E75]',
    caretColor: '#0891B2',
    btnText: 'text-[#0E7490]',
    rocketVariant: 'scan',
    quote: 'Đang chạm gần mục tiêu!'
  }
];

const LEVEL_BAR_COLORS = {
  rose: 'bg-[#E11D48]',
  amber: 'bg-[#F59E0B]',
  sky: 'bg-[#0891B2]',
  indigo: 'bg-[#7C3AED]',
  emerald: 'bg-[#2563EB]'
};

const SKILL_ITEMS = [
  { key: 'vocab', label: 'Từ vựng (Oxford 3000/5000)', color: 'bg-[#2563EB]' },
  { key: 'grammar', label: 'Ngữ pháp (8 Trụ cột)', color: 'bg-[#7C3AED]' },
  { key: 'listening', label: 'Nghe hiểu thực tế', color: 'bg-[#0891B2]' },
  { key: 'speaking', label: 'Nói & Phát âm AI', color: 'bg-[#F59E0B]' }
];

// Orbital Sine-Wave Curve Offsets (px)
const LEFT_ARC_OFFSETS = [0, -56, -78, -32];
const RIGHT_ARC_OFFSETS = [0, 56, 78, 32];

function renderTaskOrbIcon(task, className = 'text-white') {
  if (task.type === 'vocab') return <NodeVocabIcon size={32} className={className} />;
  if (task.type === 'grammar') return <NodeGrammarIcon size={32} className={className} />;
  if (task.type === 'it_doc') return <NodeTechIcon size={32} className={className} />;
  if (task.type === 'listening') return <NodeListeningIcon size={32} className={className} />;
  return <NodeSpeakingIcon size={32} className={className} />;
}

function getShortTaskLabel(task) {
  if (task.id === 'learn-vocab') return 'Từ vựng';
  if (task.id === 'learn-grammar') return 'Ngữ pháp';
  if (task.id === 'practice-input') return task.type === 'it_doc' ? 'Tài liệu IT' : 'Luyện nghe';
  return 'Nói & AI';
}

export default function RoadmapPage() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [activeStageId, setActiveStageId] = useState('');
  const [planetPickerOpen, setPlanetPickerOpen] = useState(false);
  const [openNode, setOpenNode] = useState(null);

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
      const res = await api.getRoadmap();
      setData(res);
      if (res?.profile) {
        setGoalDraft({
          targetLevel: res.profile.targetLevel || 'B1',
          targetBand: Number(res.profile.targetBand || 5.5),
          focusTrack: res.profile.focusTrack || 'general',
          dailyGoalMinutes: Number(res.profile.dailyGoalMinutes || 25)
        });
        setActiveStageId(
          (prev) => prev || res.profile.recommendedStageId || res.stages?.[0]?.id || 'stage-a1'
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

  useEffect(() => {
    function onDocClick(e) {
      if (openNode && !e.target.closest('[data-star-node-area="true"]')) {
        setOpenNode(null);
      }
    }
    function onKey(e) {
      if (e.key === 'Escape') {
        setOpenNode(null);
        setPlanetPickerOpen(false);
      }
    }
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [openNode]);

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

  function scrollToActiveNode() {
    setOpenNode(null);
    const el = document.querySelector('[data-active-frontier="true"]');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-20 flex flex-col items-center justify-center gap-3 text-sm font-bold text-[#64748B]">
        <RocketCompanion size={82} variant="launch" className="animate-cosmos-float" />
        <div className="flex items-center gap-2">
          <Loader2 className="h-4 w-4 animate-spin text-[#2563EB]" />
          <span>Đang định vị quỹ đạo học tập 6 Hành tinh...</span>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10">
        <div className="cosmos-card border-[#E11D48] bg-[#FFF1F2] p-6 text-[#9F1239] space-y-3">
          <p className="font-black text-base">Không thể tải bản đồ hành trình</p>
          <p className="text-sm font-semibold">{error || 'Đã xảy ra lỗi không xác định.'}</p>
          <button type="button" onClick={loadRoadmap} className="cosmos-btn cosmos-btn-coral px-5 py-2.5 text-xs">
            THỬ TẢI LẠI
          </button>
        </div>
      </div>
    );
  }

  const {
    profile,
    progressSummary,
    gamification,
    memoryLevels,
    stages,
    adaptiveGaps,
    goalPresets
  } = data;

  const liveSkills = profile.liveSkills || { vocab: 0, grammar: 0, listening: 0, speaking: 0 };
  const activeStage = stages.find((s) => s.id === activeStageId) || stages[0];
  const activeStageIdx = stages.findIndex((s) => s.id === activeStage.id);
  const nextStage = activeStageIdx >= 0 && activeStageIdx < stages.length - 1 ? stages[activeStageIdx + 1] : null;

  const bandPct = Math.min(
    100,
    Math.max(
      8,
      Math.round(
        ((Number(profile.estimatedBand || 3.0) - 2.0) /
          Math.max(1, Number(profile.targetBand || 5.5) - 2.0)) *
          100
      )
    )
  );
  const maxMemoryCount = Math.max(1, ...(memoryLevels?.levels || []).map((l) => l.count));

  return (
    <div className="mx-auto max-w-[1080px] px-4 sm:px-6 py-4 sm:py-6">
      {/* ==================== MOBILE / TABLET TELEMETRY STRIP (< xl) ==================== */}
      <div className="xl:hidden mb-4 flex items-center justify-between gap-2 rounded-2xl border-2 border-[#E2E8F0] bg-white px-3.5 py-2.5">
        <div className="flex items-center gap-3 sm:gap-4">
          <span className="inline-flex items-center gap-1 text-sm font-black text-[#EA580C]" title="Chuỗi ngày bay">
            <CometStreakIcon size={18} />
            <span>{gamification?.streakDays ?? progressSummary.streakDays}</span>
          </span>
          <span className="inline-flex items-center gap-1 text-sm font-black text-[#D97706]" title="Năng lượng Sao (XP)">
            <StarEnergyIcon size={18} />
            <span>{gamification?.xp ?? 0}</span>
          </span>
          <span className="inline-flex items-center gap-1 rounded-xl bg-[#EFF6FF] px-2.5 py-0.5 text-xs font-black text-[#1D4ED8]">
            <RankOrbitIcon size={16} />
            <span>
              {profile.currentLevel} · {Number(profile.estimatedBand).toFixed(1)}
            </span>
          </span>
        </div>

        <Link
          to="/study/due"
          className="inline-flex items-center gap-1 rounded-xl bg-[#F59E0B] border-b-2 border-[#B45309] px-3 py-1 text-xs font-black text-white"
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>Ôn ({memoryLevels.totalDueCount})</span>
        </Link>
      </div>

      {/* ==================== 2-COLUMN COSMOS BODY (STARPATH + TELEMETRY RAIL) ==================== */}
      <div className="flex flex-col xl:flex-row items-start gap-8">
        {/* ==================== CENTER COLUMN: PLANETARY STARPATH TREE ==================== */}
        <div className="w-full xl:flex-1 max-w-[660px] mx-auto space-y-5">
          {/* Placement Radar Nudge (if not completed yet) */}
          {!profile.placementCompleted && (
            <div className="cosmos-card border-[#93C5FD] bg-gradient-to-r from-[#EFF6FF] via-white to-[#F5F3FF] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <RocketCompanion size={64} variant="launch" className="shrink-0" />
                <div>
                  <span className="inline-block rounded-lg bg-[#2563EB] px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-white">
                    Radar định vị 4 kỹ năng
                  </span>
                  <h2 className="mt-1 text-base font-black text-[#0F172A]">
                    Làm Test Đầu Vào 5 phút để đáp đúng Hành tinh!
                  </h2>
                  <p className="text-xs font-semibold text-[#475569]">
                    12 câu ngắn xác định chuẩn CEFR / Band & mở khóa ngay đúng Chặng xuất phát của bạn.
                  </p>
                </div>
              </div>
              <Link
                to="/placement-test"
                className="cosmos-btn cosmos-btn-cobalt px-4 py-2.5 text-xs uppercase shrink-0"
              >
                <NavRadarIcon size={16} />
                <span>Đo năng lực 5p</span>
              </Link>
            </div>
          )}

          {/* STICKY PLANET SELECTOR HEADER */}
          <div className="sticky top-14 lg:top-3 z-30 space-y-2.5">
            <div className="rounded-2xl border-2 border-[#E2E8F0] bg-white/95 backdrop-blur-md p-3 sm:p-3.5 shadow-sm flex items-center justify-between gap-2 sm:gap-3">
              <button
                type="button"
                onClick={() => setPlanetPickerOpen((v) => !v)}
                className="flex items-center gap-2.5 sm:gap-3 text-left min-w-0 group"
              >
                <PlanetEmblem
                  planetKey={activeStage.planetKey}
                  size={42}
                  locked={!activeStage.isUnlocked}
                  className="shrink-0 group-hover:scale-105 transition-transform"
                />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[10px] sm:text-[11px] font-black uppercase tracking-wider text-[#2563EB]">
                      {activeStage.code} · {activeStage.cefr} · Band {activeStage.bandRange}
                    </span>
                    {!activeStage.isUnlocked && <Lock className="h-3 w-3 text-[#94A3B8]" />}
                    {activeStage.milestone?.passed && (
                      <span className="rounded-md bg-[#FEF3C7] px-1.5 py-0.5 text-[10px] font-black text-[#B45309]">
                        ★ Đã chinh phục
                      </span>
                    )}
                  </div>
                  <p className="text-sm sm:text-base font-black text-[#0F172A] truncate group-hover:text-[#2563EB] transition-colors">
                    {activeStage.planetNameVi} — {activeStage.titleVi}
                  </p>
                  {activeStage.sourceStandard && (
                    <p className="text-[11px] font-bold text-[#64748B] truncate">
                      Giáo trình chuẩn: {activeStage.sourceStandard}
                    </p>
                  )}
                </div>
              </button>

              <button
                type="button"
                onClick={() => setPlanetPickerOpen((v) => !v)}
                className="cosmos-btn cosmos-btn-outline px-2.5 sm:px-3 py-2 text-[11px] sm:text-xs uppercase shrink-0"
              >
                <span className="hidden xs:inline sm:inline">6 Hành tinh</span>
                <span className="sm:hidden">Đổi</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${planetPickerOpen ? 'rotate-180' : ''}`}
                />
              </button>
            </div>

            {/* 6-Planet Quick Orbit Pill Bar */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
              {stages.map((st) => {
                const isSelected = st.id === activeStage.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => {
                      setActiveStageId(st.id);
                      setOpenNode(null);
                      setPlanetPickerOpen(false);
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-xl border-2 px-2.5 py-1.5 text-xs font-extrabold whitespace-nowrap transition-all shrink-0 ${
                      isSelected
                        ? 'border-[#2563EB] bg-[#EFF6FF] text-[#1D4ED8] shadow-xs'
                        : st.isUnlocked
                        ? 'border-[#E2E8F0] bg-white text-[#334155] hover:bg-[#F8FAFC]'
                        : 'border-[#E2E8F0] bg-[#F1F5F9] text-[#94A3B8] hover:text-[#64748B]'
                    }`}
                  >
                    <PlanetEmblem planetKey={st.planetKey} size={20} locked={!st.isUnlocked} />
                    <span>{st.cefr}</span>
                    {!st.isUnlocked && <Lock className="h-3 w-3" />}
                    {st.milestone?.passed && <Star className="h-3 w-3 fill-[#F59E0B] text-[#F59E0B]" />}
                  </button>
                );
              })}
            </div>

            {/* Expanded 6-Planet Galaxy Picker Drawer */}
            {planetPickerOpen && (
              <div className="animate-cosmos-pop rounded-2xl border-2 border-[#E2E8F0] bg-white p-4 shadow-2xl space-y-2.5 max-h-[72vh] overflow-y-auto">
                <div className="flex items-center justify-between pb-2 border-b-2 border-[#F1F5F9]">
                  <div>
                    <p className="text-xs font-black uppercase tracking-wider text-[#1D4ED8]">
                      Bản đồ 6 Hành tinh (36 Unit · 720+ Cụm từ · 1.500+ Kho thẻ)
                    </p>
                    <p className="text-[11px] font-semibold text-[#64748B]">
                      Oxford 3000/5000 · Cambridge English File · Google Tech Docs
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPlanetPickerOpen(false)}
                    className="rounded-lg p-1 text-[#94A3B8] hover:bg-[#F1F5F9]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {stages.map((st) => {
                  const selected = st.id === activeStage.id;
                  return (
                    <div
                      key={st.id}
                      className={`rounded-2xl border-2 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all ${
                        selected
                          ? 'border-[#2563EB] bg-[#EFF6FF]/60'
                          : st.isUnlocked
                          ? 'border-[#E2E8F0] bg-white hover:bg-[#F8FAFC]'
                          : 'border-[#E2E8F0] bg-[#F8FAFC]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setActiveStageId(st.id);
                          setOpenNode(null);
                          setPlanetPickerOpen(false);
                        }}
                        className="text-left flex items-center gap-3 flex-1 min-w-0"
                      >
                        <PlanetEmblem planetKey={st.planetKey} size={44} locked={!st.isUnlocked} className="shrink-0" />
                        <div className="min-w-0 space-y-1 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-xs font-black text-[#1E293B]">
                              {st.planetNameVi} ({st.cefr})
                            </span>
                            <span className="rounded-lg bg-[#F1F5F9] px-2 py-0.5 text-[10px] font-extrabold text-[#475569]">
                              Band {st.bandRange} · {st.totalUnits} Unit
                            </span>
                            {st.isRecommendedStage && (
                              <span className="rounded-lg bg-[#2563EB] px-2 py-0.5 text-[10px] font-black text-white">
                                Đang ở đây
                              </span>
                            )}
                          </div>
                          <p className="text-xs font-bold text-[#475569] truncate">{st.sourceStandard}</p>
                          <div className="flex items-center gap-2">
                            <div className="cosmos-progress-track h-2 flex-1 max-w-[180px]">
                              <div
                                className="cosmos-progress-fill bg-[#2563EB]"
                                style={{ width: `${Math.max(4, st.progressPct)}%` }}
                              />
                            </div>
                            <span className="text-[11px] font-extrabold text-[#64748B]">
                              {st.progressPct}%
                            </span>
                          </div>
                        </div>
                      </button>

                      {!st.isUnlocked ? (
                        <Link
                          to={`/tests/milestone/${st.jumpTestStageId}`}
                          className="cosmos-btn cosmos-btn-nebula px-3.5 py-2 text-[11px] uppercase shrink-0"
                        >
                          <FastForward className="h-3.5 w-3.5" />
                          <span>Nhảy cóc</span>
                        </Link>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setActiveStageId(st.id);
                            setOpenNode(null);
                            setPlanetPickerOpen(false);
                          }}
                          className="cosmos-btn cosmos-btn-cobalt px-3.5 py-2 text-[11px] uppercase shrink-0"
                        >
                          <span>Khám phá</span>
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* LOCKED PLANET JUMP-AHEAD WARP BANNER */}
          {!activeStage.isUnlocked && (
            <div className="cosmos-card border-[#A78BFA] bg-gradient-to-br from-[#F5F3FF] via-white to-[#EFF6FF] p-5 text-center space-y-3">
              <div className="flex justify-center">
                <PlanetEmblem planetKey={activeStage.planetKey} size={58} />
              </div>
              <div>
                <h2 className="text-lg font-black text-[#0F172A]">
                  Mở bước nhảy không gian tới {activeStage.planetNameVi} ({activeStage.cefr})?
                </h2>
                <p className="mt-1 text-xs sm:text-sm font-semibold text-[#475569] max-w-md mx-auto">
                  Hành tinh này đang khóa để giữ nhịp tiến chắc chắn. Nếu bạn đã vững kiến thức nền,
                  hãy vượt qua bài Mini-Test 8 câu (≥ 70%) để mở khóa toàn bộ {activeStage.totalUnits} Unit ngay!
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                <Link
                  to={`/tests/milestone/${activeStage.jumpTestStageId}`}
                  className="cosmos-btn cosmos-btn-nebula px-6 py-3 text-xs uppercase"
                >
                  <FastForward className="h-4 w-4" />
                  <span>Thi vượt cấp mở khóa (8 câu)</span>
                </Link>
                <Link
                  to="/placement-test"
                  className="cosmos-btn cosmos-btn-outline px-4 py-3 text-xs uppercase"
                >
                  <span>Làm Test Đầu Vào</span>
                </Link>
              </div>
            </div>
          )}

          {/* ==================== 6 UNITS WINDING CONSTELLATION STARPATH ==================== */}
          <div className="space-y-5">
            {activeStage.units.map((unit, unitIdx) => {
              const palette = UNIT_ORBIT_PALETTES[unitIdx % UNIT_ORBIT_PALETTES.length];
              const isUnitLocked = !activeStage.isUnlocked || !unit.isUnlocked;
              const arcOffsets = unitIdx % 2 === 0 ? LEFT_ARC_OFFSETS : RIGHT_ARC_OFFSETS;
              const rocketOnRight = unitIdx % 2 === 0;

              return (
                <section key={unit.slug} className="space-y-2">
                  {/* PLANETARY UNIT HEADER BANNER */}
                  <div
                    className="rounded-2xl px-5 py-4 border-b-4 text-white flex items-center justify-between gap-4 shadow-xs"
                    style={{
                      backgroundColor: isUnitLocked ? '#94A3B8' : palette.bg,
                      borderBottomColor: isUnitLocked ? '#64748B' : palette.bevel
                    }}
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-black uppercase tracking-wider text-white/90">
                          TRẠM {activeStage.order}.{unit.order} · {unit.cefr}
                        </span>
                        {unit.sourceStandard && (
                          <span className="hidden sm:inline-block rounded-md bg-black/15 px-2 py-0.5 text-[10px] font-bold text-white/95">
                            {unit.sourceStandard}
                          </span>
                        )}
                        {unit.status === 'completed' && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#F59E0B] px-2 py-0.5 text-[10px] font-black text-white">
                            <Check className="h-3 w-3 stroke-[3]" /> Xong
                          </span>
                        )}
                      </div>
                      <h2 className="text-lg sm:text-xl font-black leading-snug">
                        {unit.titleVi.replace(/^Unit \d+\.\d+:\s*/i, '')}
                      </h2>
                      <p className="text-xs font-bold text-white/90 line-clamp-1">{unit.subtitleVi}</p>
                    </div>

                    <Link
                      to={`/roadmap/units/${unit.slug}`}
                      className="inline-flex items-center gap-1.5 rounded-xl border-2 border-white/35 border-b-4 bg-black/10 hover:bg-black/20 px-3.5 py-2 text-xs font-black uppercase tracking-wide text-white shrink-0 transition-colors"
                    >
                      <BookText className="h-4 w-4" />
                      <span className="hidden sm:inline">Giáo trình</span>
                    </Link>
                  </div>

                  {/* WINDING CONSTELLATION STARPATH WITH 4 ORB NODES */}
                  <div className="relative py-8 flex flex-col items-center gap-7">
                    {/* Subtle SVG Constellation Dotted Orbital Path connecting the 4 nodes */}
                    <svg
                      viewBox="0 0 260 360"
                      fill="none"
                      className="pointer-events-none select-none absolute inset-y-4 left-1/2 -translate-x-1/2 w-[260px] h-[calc(100%-2rem)] opacity-70"
                      aria-hidden="true"
                    >
                      <path
                        d={
                          unitIdx % 2 === 0
                            ? 'M 130 38 C 75 95, 48 160, 52 215 C 56 268, 95 300, 98 328'
                            : 'M 130 38 C 185 95, 212 160, 208 215 C 204 268, 165 300, 162 328'
                        }
                        stroke={isUnitLocked ? '#CBD5E1' : `${palette.ring}55`}
                        strokeWidth="4"
                        strokeDasharray="8 10"
                        strokeLinecap="round"
                      />
                    </svg>

                    {/* Original Rocket Companion sitting beside the orbital curve */}
                    <div
                      className={`hidden sm:flex flex-col items-center pointer-events-none select-none absolute top-1/2 -translate-y-1/2 ${
                        rocketOnRight ? 'right-3 md:right-7' : 'left-3 md:left-7'
                      }`}
                    >
                      <div className="mb-1.5 rounded-xl border-2 border-[#E2E8F0] bg-white px-3 py-1.5 text-[11px] font-extrabold text-[#334155] shadow-xs max-w-[150px] text-center">
                        {unit.status === 'completed'
                          ? 'Chinh phục hoàn hảo!'
                          : isUnitLocked
                          ? 'Mở từng trạm nhé!'
                          : palette.quote}
                      </div>
                      <RocketCompanion
                        size={88}
                        variant={unit.status === 'completed' ? 'trophy' : palette.rocketVariant}
                        className={isUnitLocked ? 'opacity-45 grayscale-[50%]' : 'animate-cosmos-float'}
                      />
                    </div>

                    {/* 4 Sequential Bespoke 3D Star-Orb Nodes */}
                    {unit.tasks.map((task, taskIdx) => {
                      const offsetPx = arcOffsets[taskIdx % arcOffsets.length];
                      const nodeKey = `${unit.slug}:${task.id}`;
                      const isPopoverOpen = openNode?.key === nodeKey;
                      const isCompleted = task.nodeState === 'completed';
                      const isActive = task.nodeState === 'active';
                      const isLocked = task.nodeState === 'locked';

                      const nodeBg = isCompleted
                        ? '#F59E0B'
                        : isActive
                        ? palette.bg
                        : '#E2E8F0';
                      const nodeBevel = isCompleted
                        ? '#B45309'
                        : isActive
                        ? palette.bevel
                        : '#CBD5E1';

                      return (
                        <div
                          key={nodeKey}
                          data-star-node-area="true"
                          data-active-frontier={isActive ? 'true' : undefined}
                          className="cosmos-node-offset relative flex flex-col items-center z-10"
                          style={{ '--node-offset': `${offsetPx}px` }}
                        >
                          {/* Floating Animated Launch Badge above Active Frontier Node */}
                          {isActive && !isPopoverOpen && (
                            <div
                              onClick={() =>
                                setOpenNode({
                                  key: nodeKey,
                                  type: 'task',
                                  unit,
                                  task,
                                  stage: activeStage,
                                  palette
                                })
                              }
                              className="animate-cosmos-float cursor-pointer mb-2.5 relative rounded-xl border-2 border-[#CBD5E1] bg-white px-3.5 py-1.5 text-xs font-black uppercase tracking-wider shadow-sm"
                              style={{ color: palette.text }}
                            >
                              {unit.doneTasksCount > 0 ? 'HỌC TIẾP' : 'BẮT ĐẦU'}
                              <span className="absolute -bottom-[7px] left-1/2 -translate-x-1/2 h-3 w-3 rotate-45 border-r-2 border-b-2 border-[#CBD5E1] bg-white" />
                            </div>
                          )}

                          {/* Outer Orbital Pulse Ring + 3D Star-Orb Button */}
                          <div className="relative flex items-center justify-center">
                            {isActive && (
                              <span
                                className="animate-cosmos-ring absolute -inset-2.5 rounded-full border-[5px] pointer-events-none"
                                style={{ borderColor: `${palette.ring}44` }}
                              />
                            )}

                            <button
                              type="button"
                              onClick={() =>
                                setOpenNode((cur) =>
                                  cur?.key === nodeKey
                                    ? null
                                    : {
                                        key: nodeKey,
                                        type: 'task',
                                        unit,
                                        task,
                                        stage: activeStage,
                                        palette
                                      }
                                )
                              }
                              aria-label={`${unit.titleVi} - ${task.titleVi}`}
                              className="cosmos-orb-node"
                              style={{
                                backgroundColor: nodeBg,
                                borderBottomColor: nodeBevel
                              }}
                            >
                              {isCompleted ? (
                                <Check className="h-8 w-8 text-white stroke-[3.5] drop-shadow-xs" />
                              ) : isLocked ? (
                                renderTaskOrbIcon(task, 'text-[#94A3B8]')
                              ) : (
                                renderTaskOrbIcon(task, 'text-white drop-shadow-xs')
                              )}

                              {isCompleted && (
                                <span className="absolute -top-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-white border-2 border-[#F59E0B] shadow-xs">
                                  <Star className="h-3.5 w-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                                </span>
                              )}

                              {isLocked && (
                                <span className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-white border-2 border-[#CBD5E1]">
                                  <Lock className="h-2.5 w-2.5 text-[#94A3B8]" />
                                </span>
                              )}
                            </button>
                          </div>

                          <span
                            className={`mt-1.5 text-[11px] font-extrabold ${
                              isCompleted
                                ? 'text-[#B45309]'
                                : isActive
                                ? 'text-[#0F172A]'
                                : 'text-[#94A3B8]'
                            }`}
                          >
                            {getShortTaskLabel(task)}
                          </span>

                          {/* ANCHORED COSMOS POPOVER (Desktop >= sm; Mobile uses Bottom Sheet below) */}
                          {isPopoverOpen && (
                            <div
                              className={`hidden sm:block animate-cosmos-pop absolute top-full mt-3 z-40 w-[316px] rounded-2xl border-b-4 p-4 shadow-2xl ${
                                isLocked
                                  ? 'bg-white border-2 border-[#E2E8F0] text-[#334155]'
                                  : isCompleted
                                  ? 'bg-[#F59E0B] border-[#B45309] text-white'
                                  : `${palette.popoverBg} ${palette.popoverBorder} text-white`
                              }`}
                              style={{
                                left: `calc(50% - ${Math.round(offsetPx * 0.55)}px)`,
                                transform: 'translateX(-50%)'
                              }}
                            >
                              <div
                                className="absolute -top-2 h-4 w-4 rotate-45"
                                style={{
                                  left: `calc(50% + ${Math.round(offsetPx * 0.55)}px - 8px)`,
                                  backgroundColor: isLocked
                                    ? '#FFFFFF'
                                    : isCompleted
                                    ? '#F59E0B'
                                    : palette.caretColor,
                                  borderLeft: isLocked ? '2px solid #E2E8F0' : undefined,
                                  borderTop: isLocked ? '2px solid #E2E8F0' : undefined
                                }}
                              />

                              <div className="relative space-y-3">
                                <div>
                                  <div className="flex items-center justify-between gap-2">
                                    <span
                                      className={`text-[10px] font-black uppercase tracking-wider ${
                                        isLocked ? 'text-[#94A3B8]' : 'text-white/85'
                                      }`}
                                    >
                                      Trạm {task.stepOrder}/4 · {task.phase}
                                    </span>
                                    <span
                                      className={`rounded-lg px-2 py-0.5 text-[10px] font-black ${
                                        isLocked
                                          ? 'bg-[#F1F5F9] text-[#64748B]'
                                          : 'bg-black/15 text-white'
                                      }`}
                                    >
                                      +{task.xpReward || 20} XP
                                    </span>
                                  </div>
                                  <h3 className="mt-1 text-base font-black leading-snug">
                                    {task.titleVi}
                                  </h3>
                                  <p
                                    className={`mt-0.5 text-xs font-semibold ${
                                      isLocked ? 'text-[#64748B]' : 'text-white/90'
                                    }`}
                                  >
                                    {task.subtitleVi}
                                  </p>
                                </div>

                                {isLocked ? (
                                  <div className="space-y-2">
                                    <p className="rounded-xl bg-[#F8FAFC] px-3 py-2 text-xs font-bold text-[#64748B]">
                                      🔒 Hoàn thành nốt trước để mở khóa, hoặc thi vượt cấp nếu bạn đã nắm vững!
                                    </p>
                                    <div className="flex items-center gap-2">
                                      {activeStage.isUnlocked ? (
                                        <button
                                          type="button"
                                          onClick={scrollToActiveNode}
                                          className="flex-1 cosmos-btn cosmos-btn-cobalt py-2.5 text-xs uppercase"
                                        >
                                          Đến bài đang học
                                        </button>
                                      ) : (
                                        <Link
                                          to={`/tests/milestone/${activeStage.jumpTestStageId}`}
                                          className="flex-1 cosmos-btn cosmos-btn-nebula py-2.5 text-xs uppercase"
                                        >
                                          Thi vượt cấp
                                        </Link>
                                      )}
                                      <Link
                                        to={`/roadmap/units/${unit.slug}?step=${task.id}`}
                                        className="cosmos-btn cosmos-btn-outline px-3 py-2.5 text-[11px]"
                                      >
                                        Xem trước
                                      </Link>
                                    </div>
                                  </div>
                                ) : (
                                  <div className="space-y-2">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        navigate(`/roadmap/units/${unit.slug}?step=${task.id}`)
                                      }
                                      className={`w-full cosmos-btn cosmos-btn-white py-3 text-xs uppercase tracking-wider ${
                                        isCompleted ? 'text-[#B45309]' : palette.btnText
                                      }`}
                                    >
                                      <span>
                                        {isCompleted
                                          ? 'ÔN LẠI BÀI NÀY (+10 XP)'
                                          : `BẮT ĐẦU +${task.xpReward || 20} XP`}
                                      </span>
                                    </button>
                                    {task.actionPath && (
                                      <Link
                                        to={task.actionPath}
                                        className="block text-center text-[11px] font-extrabold underline underline-offset-2 text-white/95"
                                      >
                                        Hoặc mở thẳng: {task.actionLabelVi} →
                                      </Link>
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </section>
              );
            })}

            {/* ==================== PLANET FINALE STAR-MEDAL CHECKPOINT ==================== */}
            <div className="pt-2 pb-6 flex flex-col items-center gap-4" data-star-node-area="true">
              <div className="w-full flex items-center gap-3">
                <div className="h-[2px] flex-1 bg-[#E2E8F0]" />
                <span className="text-xs font-black uppercase tracking-wider text-[#64748B]">
                  Huy Hiệu Chinh Phục {activeStage.planetNameVi} · Band {Number(activeStage.targetBand).toFixed(1)}
                </span>
                <div className="h-[2px] flex-1 bg-[#E2E8F0]" />
              </div>

              <div className="relative flex flex-col items-center">
                {activeStage.milestoneNodeState === 'active' && (
                  <div className="animate-cosmos-float mb-2.5 relative rounded-xl border-2 border-[#F59E0B] bg-[#FFFBEB] px-3.5 py-1 text-xs font-black uppercase text-[#B45309]">
                    NHẬN HUY HIỆU HÀNH TINH!
                    <span className="absolute -bottom-[7px] left-1/2 -translate-x-1/2 h-3 w-3 rotate-45 border-r-2 border-b-2 border-[#F59E0B] bg-[#FFFBEB]" />
                  </div>
                )}

                <button
                  type="button"
                  onClick={() =>
                    setOpenNode((cur) =>
                      cur?.key === `milestone:${activeStage.id}`
                        ? null
                        : { key: `milestone:${activeStage.id}`, type: 'milestone', stage: activeStage }
                    )
                  }
                  className="cosmos-orb-node"
                  style={{
                    width: '86px',
                    height: '78px',
                    backgroundColor: activeStage.milestone?.passed
                      ? '#F59E0B'
                      : activeStage.isUnlocked
                      ? '#7C3AED'
                      : '#E2E8F0',
                    borderBottomColor: activeStage.milestone?.passed
                      ? '#B45309'
                      : activeStage.isUnlocked
                      ? '#5B21B6'
                      : '#CBD5E1'
                  }}
                >
                  <NodeMilestoneIcon
                    size={38}
                    className={
                      activeStage.isUnlocked || activeStage.milestone?.passed
                        ? 'text-white'
                        : 'text-[#94A3B8]'
                    }
                  />
                </button>

                <span className="mt-2 text-xs font-black text-[#334155]">
                  {activeStage.milestone?.passed
                    ? `Đã chinh phục (${activeStage.milestone.bestScore}%)`
                    : `Mini-Test Chốt ${activeStage.cefr} (+150 XP)`}
                </span>

                {openNode?.key === `milestone:${activeStage.id}` && (
                  <div className="hidden sm:block animate-cosmos-pop mt-3 z-40 w-[330px] rounded-2xl border-b-4 border-[#5B21B6] bg-[#7C3AED] p-4 text-white shadow-2xl space-y-3">
                    <div>
                      <span className="text-[10px] font-black uppercase tracking-wider text-white/85">
                        Chinh phục Band {Number(activeStage.targetBand).toFixed(1)} · 8 câu
                      </span>
                      <h3 className="mt-0.5 text-base font-black">
                        Mini-Test {activeStage.planetNameVi} ({activeStage.cefr})
                      </h3>
                      <p className="mt-1 text-xs font-semibold text-white/95">
                        {activeStage.milestoneSummaryVi}
                      </p>
                    </div>
                    <Link
                      to={`/tests/milestone/${activeStage.id}`}
                      className="w-full cosmos-btn cosmos-btn-white py-3 text-xs uppercase text-[#6D28D9]"
                    >
                      <span>
                        {activeStage.milestone?.passed
                          ? `THI LẠI NÂNG ĐIỂM (${activeStage.milestone.bestScore}%)`
                          : 'BẮT ĐẦU MINI-TEST +150 XP'}
                      </span>
                    </Link>
                  </div>
                )}
              </div>
            </div>

            {/* Next Planet Teaser */}
            {nextStage && (
              <div className="cosmos-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white">
                <div className="flex items-center gap-3.5">
                  <PlanetEmblem planetKey={nextStage.planetKey} size={48} locked={!nextStage.isUnlocked} className="shrink-0" />
                  <div>
                    <span className="text-[11px] font-black uppercase tracking-wider text-[#2563EB]">
                      HÀNH TINH KẾ TIẾP · {nextStage.cefr} (BAND {nextStage.bandRange})
                    </span>
                    <h3 className="mt-0.5 text-base font-black text-[#0F172A]">
                      {nextStage.planetNameVi} — {nextStage.titleVi}
                    </h3>
                    <p className="text-xs font-semibold text-[#64748B]">{nextStage.sourceStandard}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActiveStageId(nextStage.id);
                    setOpenNode(null);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`cosmos-btn px-4 py-2.5 text-xs uppercase shrink-0 ${
                    nextStage.isUnlocked ? 'cosmos-btn-cobalt' : 'cosmos-btn-outline'
                  }`}
                >
                  <span>{nextStage.isUnlocked ? `Tới ${nextStage.code}` : `Xem ${nextStage.code}`}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* ==================== RIGHT STICKY TELEMETRY RAIL (DESKTOP XL+) ==================== */}
        <aside className="hidden xl:block w-[336px] shrink-0 sticky top-6 space-y-5">
          {/* Top Telemetry Bar (Comet Streak / Star XP / Orbit Rank) */}
          <div className="flex items-center justify-between rounded-2xl border-2 border-[#E2E8F0] bg-white px-4 py-3 shadow-xs">
            <div className="flex items-center gap-1.5" title="Chuỗi ngày bay liên tiếp">
              <CometStreakIcon size={22} />
              <span className="text-base font-black text-[#EA580C]">
                {gamification?.streakDays ?? progressSummary.streakDays}
              </span>
            </div>
            <div className="flex items-center gap-1.5" title="Năng lượng Sao tích lũy">
              <StarEnergyIcon size={22} />
              <span className="text-base font-black text-[#D97706]">
                {gamification?.xp ?? 0} XP
              </span>
            </div>
            <div className="flex items-center gap-1.5" title="Cấp bậc hiện tại">
              <RankOrbitIcon size={22} />
              <span className="text-sm font-black text-[#1D4ED8]">
                {profile.currentLevel} · {Number(profile.estimatedBand).toFixed(1)}
              </span>
            </div>
          </div>

          {/* CARD 1: Daily Mission Quests */}
          <div className="cosmos-card p-4 space-y-3.5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-[#0F172A]">Nhiệm vụ Chuyến bay hôm nay</h3>
              <span className="rounded-lg bg-[#EFF6FF] px-2 py-0.5 text-[11px] font-extrabold text-[#1D4ED8]">
                {gamification?.leagueName || 'Giải Đồng'}
              </span>
            </div>

            <div className="space-y-3">
              {(gamification?.dailyQuests || []).map((q) => {
                const pct = Math.min(100, Math.round((q.current / Math.max(1, q.target)) * 100));
                const barColor =
                  q.color === 'gold'
                    ? 'bg-[#F59E0B]'
                    : q.color === 'blue'
                    ? 'bg-[#7C3AED]'
                    : 'bg-[#2563EB]';
                return (
                  <div key={q.id} className="flex items-center gap-3">
                    <div
                      className={`flex h-9 w-9 items-center justify-center rounded-xl shrink-0 ${
                        q.completed
                          ? 'bg-[#FEF3C7] text-[#B45309]'
                          : 'bg-[#F1F5F9] text-[#94A3B8]'
                      }`}
                    >
                      <Gift className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between text-xs font-extrabold mb-1">
                        <span className="text-[#1E293B] truncate">{q.titleVi}</span>
                        <span className="text-[#64748B] shrink-0 ml-1">
                          {q.current}/{q.target}
                        </span>
                      </div>
                      <div className="cosmos-progress-track h-3">
                        <div className={`cosmos-progress-fill ${barColor}`} style={{ width: `${Math.max(6, pct)}%` }} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* CARD 2: Mochi 5-Level Golden Time */}
          <div className="cosmos-card border-[#FCD34D] bg-gradient-to-b from-[#FFFBEB] to-white p-4 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-black text-[#0F172A] flex items-center gap-1.5">
                <StarEnergyIcon size={18} />
                <span>Thời Điểm Vàng (5 Cấp)</span>
              </h3>
              <span className="rounded-lg bg-[#FEF3C7] px-2 py-0.5 text-[11px] font-black text-[#B45309]">
                {memoryLevels.goldenDueCount} sắp quên
              </span>
            </div>

            <p className="text-[11px] font-bold text-[#64748B]">
              Kho từ vựng hiện có <strong className="text-[#0F172A]">{memoryLevels.totalCards}</strong> cụm từ chuẩn Oxford & IT.
            </p>

            <div className="grid grid-cols-5 gap-1.5 items-end h-16">
              {(memoryLevels.levels || []).map((lvl) => {
                const heightPct = Math.max(16, Math.round((lvl.count / maxMemoryCount) * 100));
                return (
                  <div key={lvl.level} className="flex flex-col items-center justify-end h-full">
                    <span className="text-[10px] font-black text-[#334155] mb-0.5">{lvl.count}</span>
                    <div className="w-full flex items-end justify-center h-10">
                      <div
                        className={`w-full rounded-t-lg ${LEVEL_BAR_COLORS[lvl.color] || 'bg-[#2563EB]'}`}
                        style={{ height: `${heightPct}%` }}
                        title={lvl.labelVi}
                      />
                    </div>
                    <span className="mt-0.5 text-[9px] font-extrabold text-[#94A3B8]">C{lvl.level}</span>
                  </div>
                );
              })}
            </div>

            <Link to="/study/due" className="w-full cosmos-btn cosmos-btn-gold py-2.5 text-xs uppercase">
              <span>Ôn Thời Điểm Vàng ({memoryLevels.totalDueCount})</span>
            </Link>
          </div>

          {/* CARD 3: Band Target + 4 Skills Telemetry */}
          <div className="cosmos-card p-4 space-y-3.5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-black text-[#0F172A]">
                  Mục tiêu {profile.targetLevel} (Band {Number(profile.targetBand).toFixed(1)})
                </h3>
                <p className="text-[11px] font-bold text-[#64748B]">
                  {progressSummary.completedUnits}/{progressSummary.totalUnits} Unit · {profile.dailyGoalMinutes}p/ngày
                </p>
              </div>
              <button
                type="button"
                onClick={() => setGoalModalOpen(true)}
                className="rounded-xl border-2 border-[#E2E8F0] p-1.5 text-[#64748B] hover:bg-[#F8FAFC]"
                title="Đổi mục tiêu"
              >
                <SlidersHorizontal className="h-4 w-4" />
              </button>
            </div>

            <div className="cosmos-progress-track h-3">
              <div className="cosmos-progress-fill bg-gradient-to-r from-[#2563EB] to-[#7C3AED]" style={{ width: `${bandPct}%` }} />
            </div>

            <div className="space-y-2 pt-1">
              {SKILL_ITEMS.map((sk) => {
                const val = Number(liveSkills[sk.key] || 0);
                return (
                  <div key={sk.key} className="space-y-0.5">
                    <div className="flex items-center justify-between text-[11px] font-extrabold">
                      <span className="text-[#334155]">{sk.label}</span>
                      <span className="text-[#64748B]">{val}/100</span>
                    </div>
                    <div className="cosmos-progress-track h-2">
                      <div
                        className={`cosmos-progress-fill ${sk.color}`}
                        style={{ width: `${Math.max(5, val)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <Link to="/placement-test" className="w-full cosmos-btn cosmos-btn-outline py-2 text-xs uppercase">
              <span>{profile.placementCompleted ? 'Đo lại Radar 4 kỹ năng' : 'Làm Test Đầu Vào'}</span>
            </Link>
          </div>

          {/* CARD 4: Grammar Mistakes Alert */}
          {adaptiveGaps.grammarMistakesCount > 0 && (
            <div className="cosmos-card border-[#FDA4AF] bg-[#FFF1F2] p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-[#BE123C]">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <h3 className="text-sm font-black">
                  {adaptiveGaps.grammarMistakesCount} câu lỗi Ngữ pháp cần vá
                </h3>
              </div>
              <p className="text-xs font-semibold text-[#64748B]">
                Xử lý gọn các lỗi từng sai trong Sổ Lỗi để giữ điểm tuyệt đối khi thi Mini-Test.
              </p>
              <Link to="/practice" className="w-full cosmos-btn cosmos-btn-coral py-2 text-xs uppercase">
                Vá lỗ hổng ngay
              </Link>
            </div>
          )}
        </aside>
      </div>

      {/* ==================== GOAL SETTINGS MODAL ==================== */}
      {goalModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="animate-cosmos-pop w-full max-w-lg rounded-3xl border-2 border-[#E2E8F0] bg-white p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b-2 border-[#F1F5F9]">
              <h3 className="text-lg font-black text-[#0F172A]">Thiết lập Đích đến Vũ trụ</h3>
              <button
                type="button"
                onClick={() => setGoalModalOpen(false)}
                className="rounded-xl p-1.5 text-[#94A3B8] hover:bg-[#F1F5F9]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveGoal} className="mt-4 space-y-4">
              <div className="space-y-2">
                <label className="block text-xs font-black uppercase tracking-wider text-[#64748B]">
                  Chọn mục tiêu Band & Giáo trình ưu tiên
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
                          ? 'border-[#2563EB] bg-[#EFF6FF]'
                          : 'border-[#E2E8F0] hover:bg-[#F8FAFC]'
                      }`}
                    >
                      <p className="text-sm font-black text-[#0F172A]">{preset.labelVi}</p>
                      <p className="mt-0.5 text-xs font-semibold text-[#64748B]">{preset.descVi}</p>
                    </button>
                  );
                })}
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-black uppercase tracking-wider text-[#64748B]">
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

              <div className="flex items-center justify-end gap-2 pt-3 border-t-2 border-[#F1F5F9]">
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
            </form>
          </div>
        </div>
      )}
      {/* ==================== MOBILE BOTTOM SHEET FOR ACTIVE STAR-ORB / MILESTONE (< sm) ==================== */}
      {openNode && (
        <div className="sm:hidden">
          <div
            className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-[1px]"
            onClick={() => setOpenNode(null)}
          />
          <div
            data-star-node-area="true"
            className={`animate-cosmos-pop fixed inset-x-3 bottom-[calc(84px+env(safe-area-inset-bottom))] z-50 rounded-2xl border-b-4 p-4 shadow-2xl ${
              openNode.type === 'milestone'
                ? 'bg-[#7C3AED] border-[#5B21B6] text-white'
                : openNode.task?.nodeState === 'locked'
                ? 'bg-white border-2 border-[#E2E8F0] text-[#334155]'
                : openNode.task?.nodeState === 'completed'
                ? 'bg-[#F59E0B] border-[#B45309] text-white'
                : `${openNode.palette?.popoverBg || 'bg-[#2563EB]'} ${
                    openNode.palette?.popoverBorder || 'border-[#1D4ED8]'
                  } text-white`
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                {openNode.type === 'milestone' ? (
                  <>
                    <span className="text-[10px] font-black uppercase tracking-wider text-white/85">
                      Chinh phục Band {Number(openNode.stage.targetBand).toFixed(1)} · 8 câu
                    </span>
                    <h3 className="mt-0.5 text-base font-black leading-snug">
                      Mini-Test {openNode.stage.planetNameVi} ({openNode.stage.cefr})
                    </h3>
                  </>
                ) : (
                  <>
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[10px] font-black uppercase tracking-wider ${
                          openNode.task?.nodeState === 'locked' ? 'text-[#94A3B8]' : 'text-white/85'
                        }`}
                      >
                        Trạm {openNode.task?.stepOrder}/4 · {openNode.task?.phase}
                      </span>
                      <span
                        className={`rounded-lg px-2 py-0.5 text-[10px] font-black ${
                          openNode.task?.nodeState === 'locked'
                            ? 'bg-[#F1F5F9] text-[#64748B]'
                            : 'bg-black/15 text-white'
                        }`}
                      >
                        +{openNode.task?.xpReward || 20} XP
                      </span>
                    </div>
                    <h3 className="mt-1 text-base font-black leading-snug">
                      {openNode.task?.titleVi}
                    </h3>
                  </>
                )}
              </div>
              <button
                type="button"
                onClick={() => setOpenNode(null)}
                className={`rounded-xl p-1.5 shrink-0 ${
                  openNode.task?.nodeState === 'locked'
                    ? 'text-[#64748B] hover:bg-[#F1F5F9]'
                    : 'text-white/85 hover:bg-black/15'
                }`}
                aria-label="Đóng"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {openNode.type === 'milestone' ? (
              <div className="mt-2.5 space-y-3">
                <p className="text-xs font-semibold text-white/95">
                  {openNode.stage.milestoneSummaryVi}
                </p>
                <Link
                  to={`/tests/milestone/${openNode.stage.id}`}
                  onClick={() => setOpenNode(null)}
                  className="w-full cosmos-btn cosmos-btn-white py-3 text-xs uppercase text-[#6D28D9]"
                >
                  <span>
                    {openNode.stage.milestone?.passed
                      ? `THI LẠI NÂNG ĐIỂM (${openNode.stage.milestone.bestScore}%)`
                      : 'BẮT ĐẦU MINI-TEST +150 XP'}
                  </span>
                </Link>
              </div>
            ) : (
              <div className="mt-2 space-y-3">
                <p
                  className={`text-xs font-semibold ${
                    openNode.task?.nodeState === 'locked' ? 'text-[#64748B]' : 'text-white/90'
                  }`}
                >
                  {openNode.task?.subtitleVi}
                </p>
                {openNode.task?.nodeState === 'locked' ? (
                  <div className="space-y-2">
                    <p className="rounded-xl bg-[#F8FAFC] px-3 py-2 text-xs font-bold text-[#64748B]">
                      🔒 Hoàn thành nốt trước để mở khóa, hoặc thi vượt cấp nếu bạn đã vững!
                    </p>
                    <div className="flex items-center gap-2">
                      {openNode.stage?.isUnlocked ? (
                        <button
                          type="button"
                          onClick={scrollToActiveNode}
                          className="flex-1 cosmos-btn cosmos-btn-cobalt py-2.5 text-xs uppercase"
                        >
                          Đến bài đang học
                        </button>
                      ) : (
                        <Link
                          to={`/tests/milestone/${openNode.stage?.jumpTestStageId}`}
                          onClick={() => setOpenNode(null)}
                          className="flex-1 cosmos-btn cosmos-btn-nebula py-2.5 text-xs uppercase"
                        >
                          Thi vượt cấp
                        </Link>
                      )}
                      <Link
                        to={`/roadmap/units/${openNode.unit?.slug}?step=${openNode.task?.id}`}
                        onClick={() => setOpenNode(null)}
                        className="cosmos-btn cosmos-btn-outline px-3 py-2.5 text-[11px]"
                      >
                        Xem trước
                      </Link>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={() => {
                        const target = `/roadmap/units/${openNode.unit?.slug}?step=${openNode.task?.id}`;
                        setOpenNode(null);
                        navigate(target);
                      }}
                      className={`w-full cosmos-btn cosmos-btn-white py-3 text-xs uppercase tracking-wider ${
                        openNode.task?.nodeState === 'completed'
                          ? 'text-[#B45309]'
                          : openNode.palette?.btnText || 'text-[#1D4ED8]'
                      }`}
                    >
                      <span>
                        {openNode.task?.nodeState === 'completed'
                          ? 'ÔN LẠI BÀI NÀY (+10 XP)'
                          : `BẮT ĐẦU +${openNode.task?.xpReward || 20} XP`}
                      </span>
                    </button>
                    {openNode.task?.actionPath && (
                      <Link
                        to={openNode.task.actionPath}
                        onClick={() => setOpenNode(null)}
                        className="block text-center text-[11px] font-extrabold underline underline-offset-2 text-white/95"
                      >
                        Hoặc mở thẳng: {openNode.task.actionLabelVi} →
                      </Link>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
