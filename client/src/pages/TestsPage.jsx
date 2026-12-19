import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  GraduationCap,
  Headphones,
  Loader2,
  Lock,
  Mic,
  Play,
  RotateCcw,
  Sparkles,
  Star,
  Volume2,
  X,
  XCircle
} from 'lucide-react';
import { api } from '../api/client';
import {
  NavRadarIcon,
  NodeMilestoneIcon,
  PlanetEmblem,
  RocketCompanion
} from '../components/CosmosIcons';
import PronunciationChecker from '../components/PronunciationChecker';
import { speakEnglish, speakSlow } from '../utils/speech';

const SKILL_META = {
  vocab: { label: 'Từ vựng', badge: 'bg-[#DBEAFE] text-[#1D4ED8]', icon: BookOpen },
  grammar: { label: 'Ngữ pháp', badge: 'bg-[#EDE9FE] text-[#6D28D9]', icon: GraduationCap },
  listening: { label: 'Nghe hiểu', badge: 'bg-[#CFFAFE] text-[#0E7490]', icon: Headphones },
  speaking: { label: 'Nói & Phát âm', badge: 'bg-[#FEF3C7] text-[#B45309]', icon: Mic }
};

export default function TestsPage({ initialMode = 'hub' }) {
  const { stageId: routeStageId } = useParams();
  const navigate = useNavigate();

  const activeMode = routeStageId
    ? 'milestone'
    : initialMode === 'placement'
    ? 'placement'
    : 'hub';

  const [hubData, setHubData] = useState(null);
  const [testPayload, setTestPayload] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [started, setStarted] = useState(false);
  const [goalChoice, setGoalChoice] = useState({
    targetLevel: 'B1',
    targetBand: 5.5,
    focusTrack: 'general',
    dailyGoalMinutes: 25
  });

  const [qIndex, setQIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [resultData, setResultData] = useState(null);
  const [showReviewList, setShowReviewList] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      setResultData(null);
      setAnswers({});
      setQIndex(0);

      try {
        if (activeMode === 'placement') {
          const res = await api.getPlacementTest();
          if (!active) return;
          setTestPayload(res);
          setStarted(false);
          if (res?.profile) {
            setGoalChoice({
              targetLevel: res.profile.targetLevel || 'B1',
              targetBand: Number(res.profile.targetBand || 5.5),
              focusTrack: res.profile.focusTrack || 'general',
              dailyGoalMinutes: Number(res.profile.dailyGoalMinutes || 25)
            });
          }
        } else if (activeMode === 'milestone' && routeStageId) {
          const res = await api.getMilestoneTest(routeStageId);
          if (!active) return;
          setTestPayload(res);
          setStarted(true);
        } else {
          const res = await api.getRoadmap();
          if (!active) return;
          setHubData(res);
          setTestPayload(null);
        }
      } catch (err) {
        if (active) setError(err.message || 'Không tải được bài kiểm tra.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [activeMode, routeStageId]);

  function setMcqAnswer(questionId, optionIndex) {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: { selectedIndex: optionIndex }
    }));
  }

  function setSpeakingAnswer(questionId, score, transcript = '') {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: {
        score: Number.isFinite(Number(score)) ? Math.round(Number(score)) : undefined,
        transcript
      }
    }));
  }

  async function handleSubmitTest() {
    setSubmitting(true);
    setError('');
    try {
      if (activeMode === 'placement') {
        const res = await api.submitPlacementTest({
          answers,
          ...goalChoice
        });
        setResultData(res);
      } else if (activeMode === 'milestone' && routeStageId) {
        const res = await api.submitMilestoneTest(routeStageId, { answers });
        setResultData(res);
      }
    } catch (err) {
      setError(err.message || 'Nộp bài thất bại.');
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 flex flex-col items-center justify-center gap-3 text-sm font-bold text-[#64748B]">
        <RocketCompanion size={72} variant="scan" className="animate-cosmos-float" />
        <div className="flex items-center gap-2">
          <Loader2 className="h-4 w-4 animate-spin text-[#0891B2]" />
          <span>Đang hiệu chuẩn Radar kiểm tra năng lực...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10 space-y-4">
        <Link to="/tests" className="cosmos-btn cosmos-btn-outline px-4 py-2 text-xs">
          <ArrowLeft className="h-4 w-4" /> Về Trạm Kiểm Tra
        </Link>
        <div className="cosmos-card border-[#E11D48] bg-[#FFF1F2] p-6 text-[#9F1239]">
          <p className="font-black">Có lỗi xảy ra</p>
          <p className="mt-1 text-sm font-semibold">{error}</p>
        </div>
      </div>
    );
  }

  // ==================== HUB VIEW (/tests) ====================
  if (activeMode === 'hub' && hubData) {
    const { profile, stages, recentAttempts } = hubData;
    const liveSkills = profile.liveSkills || { vocab: 0, grammar: 0, listening: 0, speaking: 0 };

    return (
      <div className="mx-auto max-w-5xl px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        <section className="rounded-3xl bg-gradient-to-r from-[#1D4ED8] via-[#2563EB] to-[#0891B2] border-b-4 border-[#1E3A8A] p-6 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-start gap-4 max-w-2xl">
            <RocketCompanion size={78} variant="scan" className="shrink-0 hidden sm:block" />
            <div className="space-y-1.5">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/20 px-2.5 py-0.5 text-[11px] font-black uppercase tracking-wider">
                <NavRadarIcon size={15} />
                Radar Định Vị Đầu Vào · 12 câu · ~5 phút
              </span>
              <h1 className="text-2xl sm:text-3xl font-black leading-tight">
                Đo Năng Lực 4 Kỹ Năng & Thi Chinh Phục Hành Tinh
              </h1>
              <p className="text-xs sm:text-sm font-bold text-blue-100">
                {profile.placementCompleted
                  ? `Mức hiện tại: ${profile.currentLevel} · Band ${Number(profile.estimatedBand).toFixed(1)} (Từ vựng ${liveSkills.vocab} · Ngữ pháp ${liveSkills.grammar} · Nghe ${liveSkills.listening} · Nói ${liveSkills.speaking}). Làm lại sau 2–4 tuần để cập nhật Band!`
                  : 'Đo chính xác 4 kỹ năng trong 5 phút để hệ thống đưa bạn đáp đúng Hành tinh trên Bản đồ Vũ trụ.'}
              </p>
            </div>
          </div>
          <Link
            to="/placement-test"
            className="cosmos-btn cosmos-btn-white px-6 py-3.5 text-xs uppercase text-[#1D4ED8] shrink-0"
          >
            <Play className="h-4 w-4 fill-[#1D4ED8]" />
            <span>{profile.placementCompleted ? 'Đo lại Radar 4 Kỹ năng' : 'Bắt đầu Test 5 phút'}</span>
          </Link>
        </section>

        {/* 6 Planetary Milestone Mini-Tests */}
        <section className="space-y-3">
          <div>
            <h2 className="text-lg font-black text-[#0F172A] flex items-center gap-2">
              <NodeMilestoneIcon size={24} className="text-[#7C3AED]" />
              <span>6 Bài Mini-Test Nhận Huy Hiệu Hành Tinh (Đạt ≥ 70% để mở khóa)</span>
            </h2>
            <p className="text-xs sm:text-sm font-semibold text-[#64748B]">
              Mỗi bài gồm 3 câu Từ vựng, 3 câu Ngữ pháp, 1 bài Nghe và 1 thử thách Nói (+150 XP).
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {stages.map((st) => (
              <div
                key={st.id}
                className={`cosmos-card p-5 flex flex-col justify-between gap-4 ${
                  st.milestone?.passed
                    ? 'border-[#F59E0B] bg-[#FFFBEB]/40'
                    : st.isRecommendedStage
                    ? 'border-[#2563EB]'
                    : ''
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <PlanetEmblem planetKey={st.planetKey} size={32} locked={!st.isUnlocked} />
                      <span className="rounded-lg bg-[#F1F5F9] px-2 py-0.5 text-xs font-black text-[#334155]">
                        {st.cefr}
                      </span>
                    </div>
                    {st.milestone?.passed ? (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-[#FEF3C7] px-2.5 py-0.5 text-[11px] font-black text-[#B45309]">
                        <Star className="h-3 w-3 fill-[#F59E0B] text-[#F59E0B]" /> Đậu {st.milestone.bestScore}%
                      </span>
                    ) : !st.isUnlocked ? (
                      <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#94A3B8]">
                        <Lock className="h-3 w-3" /> Band {Number(st.targetBand).toFixed(1)}
                      </span>
                    ) : (
                      <span className="text-xs font-black text-[#2563EB]">
                        Band {Number(st.targetBand).toFixed(1)}
                      </span>
                    )}
                  </div>
                  <div>
                    <h3 className="text-base font-black text-[#0F172A]">{st.planetNameVi}</h3>
                    <p className="text-xs font-bold text-[#2563EB]">{st.titleVi}</p>
                  </div>
                  <p className="text-xs font-semibold text-[#64748B]">{st.milestoneSummaryVi}</p>
                  <div className="flex items-center gap-2 pt-1">
                    <div className="cosmos-progress-track h-2 flex-1">
                      <div
                        className="cosmos-progress-fill bg-[#2563EB]"
                        style={{ width: `${Math.max(4, st.progressPct)}%` }}
                      />
                    </div>
                    <span className="text-[11px] font-extrabold text-[#64748B]">
                      {st.completedUnits}/{st.totalUnits} Unit
                    </span>
                  </div>
                </div>

                <Link
                  to={`/tests/milestone/${st.id}`}
                  className={`cosmos-btn py-2.5 text-xs uppercase ${
                    st.milestone?.passed ? 'cosmos-btn-gold' : 'cosmos-btn-cobalt'
                  }`}
                >
                  <span>{st.milestone?.passed ? 'Thi lại nâng điểm' : 'Thi Huy Hiệu (+150 XP)'}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            ))}
          </div>
        </section>

        {/* Assessment History */}
        <section className="cosmos-card p-5 sm:p-6 space-y-3">
          <h2 className="text-base font-black text-[#0F172A] flex items-center gap-2">
            <ClipboardCheck className="h-5 w-5 text-[#2563EB]" />
            <span>Nhật ký Kiểm tra & Tăng trưởng Band</span>
          </h2>
          {recentAttempts?.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b-2 border-[#F1F5F9] text-xs font-black uppercase text-[#94A3B8]">
                    <th className="py-2 pr-3">Bài thi</th>
                    <th className="py-2 px-3">Điểm</th>
                    <th className="py-2 px-3">4 Kỹ năng (V/G/L/S)</th>
                    <th className="py-2 px-3">Mức đạt</th>
                    <th className="py-2 pl-3">Ngày</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9] font-bold">
                  {recentAttempts.map((att) => (
                    <tr key={att.id}>
                      <td className="py-2.5 pr-3 font-extrabold text-[#0F172A]">
                        {att.assessmentType === 'placement'
                          ? 'Radar Đầu Vào 4 Kỹ Năng'
                          : `Mini-Test ${att.stageId?.toUpperCase()}`}
                      </td>
                      <td className="py-2.5 px-3">
                        <span
                          className={`rounded-lg px-2.5 py-0.5 text-xs font-black ${
                            att.passed
                              ? 'bg-[#DBEAFE] text-[#1D4ED8]'
                              : 'bg-[#FEF3C7] text-[#B45309]'
                          }`}
                        >
                          {att.totalScore}%
                        </span>
                      </td>
                      <td className="py-2.5 px-3 font-mono text-xs text-[#64748B]">
                        {att.vocabScore} / {att.grammarScore} / {att.listeningScore} / {att.speakingScore}
                      </td>
                      <td className="py-2.5 px-3 font-black text-[#7C3AED]">
                        {att.assignedLevel} · Band {Number(att.estimatedBand).toFixed(1)}
                      </td>
                      <td className="py-2.5 pl-3 text-xs text-[#94A3B8]">
                        {new Date(att.createdAt).toLocaleDateString('vi-VN')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-xs font-semibold text-[#64748B]">
              Chưa có bài kiểm tra nào được ghi nhận. Hãy làm Bài Test Đầu Vào 5 phút để mở hành trình nhé!
            </p>
          )}
        </section>
      </div>
    );
  }

  // ==================== RESULT SCREEN ====================
  if (resultData && testPayload) {
    const res = resultData.result;
    const isPlacement = activeMode === 'placement';
    const skills = [
      { key: 'vocab', label: 'Từ vựng', val: res.vocabScore, color: 'bg-[#2563EB]' },
      { key: 'grammar', label: 'Ngữ pháp', val: res.grammarScore, color: 'bg-[#7C3AED]' },
      { key: 'listening', label: 'Nghe hiểu', val: res.listeningScore, color: 'bg-[#0891B2]' },
      { key: 'speaking', label: 'Nói & Phát âm', val: res.speakingScore, color: 'bg-[#F59E0B]' }
    ];

    return (
      <div className="mx-auto max-w-4xl px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        <div
          className={`rounded-3xl border-b-4 p-6 sm:p-8 text-white ${
            isPlacement || res.passed
              ? 'bg-gradient-to-r from-[#1D4ED8] via-[#2563EB] to-[#7C3AED] border-[#1E3A8A]'
              : 'bg-gradient-to-r from-[#D97706] to-[#E11D48] border-[#9F1239]'
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="flex items-start gap-4">
              <RocketCompanion
                size={84}
                variant={isPlacement || res.passed ? 'trophy' : 'launch'}
                className="shrink-0"
              />
              <div className="space-y-1.5">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/20 px-3 py-0.5 text-xs font-black uppercase">
                  <Award className="h-3.5 w-3.5" />
                  {isPlacement
                    ? 'Hoàn tất Radar 4 Kỹ Năng!'
                    : res.passed
                    ? 'Chinh Phục Huy Hiệu Hành Tinh! +150 XP'
                    : `Chưa đạt mốc ${res.passThreshold}%`}
                </span>
                <h1 className="text-2xl sm:text-3xl font-black">
                  Tổng điểm: {res.totalScore}% ({res.totalCorrect}/{res.totalQuestions} câu)
                </h1>
                <p className="text-sm font-bold text-white/95">
                  {isPlacement
                    ? `Trình độ: ${res.assignedLevel} · Band ${Number(res.estimatedBand).toFixed(1)} · Đã mở khóa thẳng tới ${res.recommendedStageCode}: ${res.recommendedStageTitleVi}`
                    : res.passed
                    ? `Chúc mừng! Bạn đã đạt mốc ${res.awardLevel} · Band ${Number(res.awardBand).toFixed(1)} và mở khóa Hành tinh kế tiếp!`
                    : `Cần đạt tối thiểu ${res.passThreshold}% để mở khóa Hành tinh tiếp theo. Xem kỹ giải thích bên dưới rồi thi lại nhé!`}
                </p>
              </div>
            </div>
            <div className="rounded-2xl bg-white/20 px-5 py-4 text-center shrink-0">
              <p className="text-[11px] font-black uppercase">Cấp bậc</p>
              <p className="text-3xl font-black">
                {isPlacement ? res.assignedLevel : res.passed ? res.awardLevel : resultData.profile?.currentLevel}
              </p>
              <p className="text-xs font-black">
                Band {Number(resultData.profile?.estimatedBand || res.estimatedBand || 3.0).toFixed(1)}
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link to="/" className="cosmos-btn cosmos-btn-white px-6 py-3 text-xs uppercase text-[#1D4ED8]">
              <span>Vào Bản Đồ Vũ Trụ Ngay →</span>
            </Link>
            {!res.passed && !isPlacement && (
              <button
                type="button"
                onClick={() => {
                  setResultData(null);
                  setAnswers({});
                  setQIndex(0);
                }}
                className="cosmos-btn cosmos-btn-gold px-5 py-3 text-xs uppercase"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Thi lại ngay</span>
              </button>
            )}
          </div>
        </div>

        {/* 4-Skill Breakdown */}
        <div className="cosmos-card p-6 space-y-4">
          <h2 className="text-base font-black text-[#0F172A]">Biểu đồ Radar 4 Kỹ năng</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {skills.map((s) => (
              <div key={s.key} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-extrabold">
                  <span className="text-[#334155]">{s.label}</span>
                  <span className="text-[#0F172A]">{s.val}/100</span>
                </div>
                <div className="cosmos-progress-track h-3">
                  <div className={`cosmos-progress-fill ${s.color}`} style={{ width: `${Math.max(6, s.val)}%` }} />
                </div>
              </div>
            ))}
          </div>
          {res.diagnostic && (
            <div className="rounded-2xl border-2 border-[#BFDBFE] bg-[#EFF6FF] p-4 text-xs sm:text-sm font-semibold text-[#1E293B] space-y-1">
              <p className="font-black text-[#1D4ED8]">{res.diagnostic.summaryVi}</p>
              <p>{res.diagnostic.actionTipVi}</p>
            </div>
          )}
        </div>

        {/* Detailed Explanations */}
        <div className="cosmos-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-black text-[#0F172A]">
              Giải thích chi tiết ({res.itemResults?.length || 0} câu)
            </h2>
            <button
              type="button"
              onClick={() => setShowReviewList((v) => !v)}
              className="text-xs font-extrabold text-[#2563EB] hover:underline"
            >
              {showReviewList ? 'Thu gọn' : 'Xem tất cả'}
            </button>
          </div>
          {showReviewList && (
            <div className="space-y-3">
              {(res.itemResults || []).map((item, idx) => {
                const sm = SKILL_META[item.skill] || SKILL_META.vocab;
                return (
                  <div
                    key={item.id}
                    className={`rounded-2xl border-2 p-4 space-y-1.5 ${
                      item.isCorrect
                        ? 'border-[#BFDBFE] bg-[#EFF6FF]/40'
                        : 'border-[#FDA4AF] bg-[#FFF1F2]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-black text-[#64748B]">Câu {idx + 1}</span>
                        <span className={`rounded-lg px-2 py-0.5 text-[10px] font-black ${sm.badge}`}>
                          {sm.label}
                        </span>
                      </div>
                      {item.isCorrect ? (
                        <span className="inline-flex items-center gap-1 text-xs font-black text-[#1D4ED8]">
                          <CheckCircle2 className="h-4 w-4" /> Đạt ({item.itemScore}%)
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-black text-[#BE123C]">
                          <XCircle className="h-4 w-4" /> Cần sửa ({item.itemScore}%)
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-bold text-[#334155]">{item.promptVi}</p>
                    {item.promptEn && <p className="text-sm font-black text-[#0F172A]">{item.promptEn}</p>}
                    <p className="text-xs font-semibold text-[#64748B]">
                      Bạn trả lời: <strong className="text-[#0F172A]">{item.userAnswer}</strong>
                    </p>
                    {!item.isCorrect && (
                      <p className="text-xs font-black text-[#1D4ED8]">
                        Đáp án chuẩn: {item.correctAnswer}
                      </p>
                    )}
                    {item.explanationVi && (
                      <p className="mt-1 rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-semibold text-[#334155]">
                        💡 {item.explanationVi}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }

  // ==================== PLACEMENT PRE-START GOAL SETUP ====================
  if (activeMode === 'placement' && testPayload && !started) {
    return (
      <div className="mx-auto max-w-3xl px-4 sm:px-6 py-6 sm:py-8 space-y-5">
        <Link to="/tests" className="cosmos-btn cosmos-btn-outline px-4 py-2 text-xs">
          <ArrowLeft className="h-4 w-4" /> Quay lại
        </Link>

        <div className="cosmos-card p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-4">
            <RocketCompanion size={78} variant="launch" className="shrink-0" />
            <div>
              <span className="inline-flex items-center gap-1 rounded-lg bg-[#EFF6FF] px-2.5 py-0.5 text-xs font-black text-[#1D4ED8]">
                <Sparkles className="h-3.5 w-3.5" /> Radar Đầu Vào · 5 phút
              </span>
              <h1 className="mt-1 text-2xl font-black text-[#0F172A]">{testPayload.titleVi}</h1>
              <p className="text-xs sm:text-sm font-semibold text-[#64748B]">{testPayload.subtitleVi}</p>
            </div>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-sm font-black text-[#0F172A]">1. Chọn đích đến bạn muốn chinh phục:</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {(testPayload.goalPresets || []).map((preset) => {
                const selected =
                  goalChoice.targetLevel === preset.targetLevel &&
                  goalChoice.focusTrack === preset.focusTrack;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() =>
                      setGoalChoice((prev) => ({
                        ...prev,
                        targetLevel: preset.targetLevel,
                        targetBand: preset.targetBand,
                        focusTrack: preset.focusTrack
                      }))
                    }
                    className={`text-left rounded-2xl border-2 border-b-4 p-3.5 transition-all ${
                      selected
                        ? 'border-[#2563EB] bg-[#EFF6FF]'
                        : 'border-[#E2E8F0] hover:bg-[#F8FAFC]'
                    }`}
                  >
                    <p className="text-xs sm:text-sm font-black text-[#0F172A]">{preset.labelVi}</p>
                    <p className="mt-0.5 text-[11px] font-semibold text-[#64748B]">{preset.descVi}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <h2 className="text-sm font-black text-[#0F172A]">2. Nhịp học đều mỗi ngày:</h2>
            <div className="grid grid-cols-3 gap-2.5">
              {[15, 25, 45].map((mins) => (
                <button
                  key={mins}
                  type="button"
                  onClick={() => setGoalChoice((prev) => ({ ...prev, dailyGoalMinutes: mins }))}
                  className={`cosmos-btn py-2.5 text-sm ${
                    goalChoice.dailyGoalMinutes === mins ? 'cosmos-btn-cobalt' : 'cosmos-btn-outline'
                  }`}
                >
                  {mins} phút
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setStarted(true)}
            className="w-full cosmos-btn cosmos-btn-cobalt py-4 text-sm uppercase tracking-wider"
          >
            <Play className="h-4 w-4 fill-white" />
            <span>Khởi chạy Bài Test 4 Kỹ năng (12 câu)</span>
          </button>
        </div>
      </div>
    );
  }

  // ==================== INTERACTIVE COSMOS TEST RUNNER ====================
  const questions = testPayload?.questions || [];
  const currentQ = questions[qIndex];
  const answeredCount = Object.keys(answers).length;
  const progressPct = questions.length > 0 ? Math.round(((qIndex + 1) / questions.length) * 100) : 0;
  const sm = SKILL_META[currentQ?.skill] || SKILL_META.vocab;
  const SkillIcon = sm.icon;
  const currentAnswer = currentQ ? answers[currentQ.id] : null;

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-5 sm:py-7 space-y-5">
      <div className="flex items-center gap-3.5">
        <button
          type="button"
          onClick={() => navigate('/tests')}
          title="Thoát bài kiểm tra"
          className="rounded-xl border-2 border-[#E2E8F0] p-2 text-[#94A3B8] hover:bg-[#F8FAFC] hover:text-[#1E293B]"
        >
          <X className="h-5 w-5 stroke-[2.5]" />
        </button>
        <div className="flex-1 cosmos-progress-track h-4">
          <div
            className="cosmos-progress-fill bg-gradient-to-r from-[#2563EB] to-[#7C3AED]"
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <span className="text-xs font-black text-[#64748B] shrink-0">
          {qIndex + 1}/{questions.length}
        </span>
      </div>

      {currentQ && (
        <div className="cosmos-card p-5 sm:p-7 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <span className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1 text-xs font-black ${sm.badge}`}>
              <SkillIcon className="h-3.5 w-3.5" />
              <span>{sm.label}</span>
            </span>
            <span className="text-xs font-extrabold text-[#94A3B8]">
              Đã chọn {answeredCount}/{questions.length}
            </span>
          </div>

          <div className="space-y-2">
            <p className="text-sm font-bold text-[#64748B]">{currentQ.promptVi}</p>
            {currentQ.promptEn && currentQ.mode !== 'speak_aloud' && (
              <p className="text-xl sm:text-2xl font-black text-[#0F172A] leading-snug">
                {currentQ.promptEn}
              </p>
            )}
          </div>

          {currentQ.mode === 'listening_mcq' && currentQ.audioText && (
            <div className="rounded-2xl border-2 border-[#A5F3FC] bg-[#ECFEFF] p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0891B2] border-b-4 border-[#155E75] text-white shrink-0">
                  <Headphones className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-black text-[#0E7490]">Bấm nghe đoạn thoại tiếng Anh</p>
                  <p className="text-xs font-semibold text-[#334155]">Có thể nghe nhiều lần hoặc bật chậm 0.7x.</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => speakEnglish(currentQ.audioText)}
                  className="cosmos-btn cosmos-btn-cyan px-4 py-2 text-xs uppercase"
                >
                  <Volume2 className="h-4 w-4" />
                  <span>Nghe 1.0x</span>
                </button>
                <button
                  type="button"
                  onClick={() => speakSlow(currentQ.audioText)}
                  className="cosmos-btn cosmos-btn-outline px-3.5 py-2 text-xs uppercase"
                >
                  <span>0.7x</span>
                </button>
              </div>
            </div>
          )}

          {(currentQ.mode === 'mcq' || currentQ.mode === 'listening_mcq') && (
            <div className="space-y-2.5">
              {(currentQ.options || []).map((opt, idx) => {
                const isSelected = currentAnswer?.selectedIndex === idx;
                const letter = String.fromCharCode(65 + idx);
                return (
                  <button
                    key={`${currentQ.id}-${idx}`}
                    type="button"
                    onClick={() => setMcqAnswer(currentQ.id, idx)}
                    className={`w-full text-left rounded-2xl border-2 border-b-4 p-4 flex items-center gap-3.5 transition-all cursor-pointer active:translate-y-[2px] active:border-b-2 ${
                      isSelected
                        ? 'border-[#2563EB] bg-[#EFF6FF] text-[#1D4ED8]'
                        : 'border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[#0F172A]'
                    }`}
                  >
                    <span
                      className={`flex h-8 w-8 items-center justify-center rounded-xl border-2 text-xs font-black shrink-0 ${
                        isSelected
                          ? 'border-[#2563EB] bg-[#2563EB] text-white'
                          : 'border-[#E2E8F0] bg-white text-[#64748B]'
                      }`}
                    >
                      {letter}
                    </span>
                    <span className="text-sm sm:text-base font-extrabold">{opt}</span>
                  </button>
                );
              })}
            </div>
          )}

          {currentQ.mode === 'speak_aloud' && (
            <div className="space-y-4">
              <PronunciationChecker
                key={currentQ.id}
                card={{
                  id: null,
                  term: currentQ.displaySentenceEn || currentQ.targetSentenceEn,
                  phonetic: currentQ.phonetic || '',
                  meaningVi: currentQ.promptVi,
                  exampleEn: currentQ.displaySentenceEn || currentQ.targetSentenceEn
                }}
                targetMode="term"
                compact
                shortcutEnabled={false}
                onScored={(evalRes) => {
                  setSpeakingAnswer(currentQ.id, evalRes?.score ?? 0, evalRes?.transcript || '');
                }}
              />
              <div className="rounded-2xl border-2 border-[#E2E8F0] bg-[#F8FAFC] p-3.5 space-y-2">
                <label className="block text-xs font-extrabold text-[#334155]">
                  Không tiện bật Micro? Gõ lại câu trên (hoặc dùng nút Mic bàn phím iPhone):
                </label>
                <input
                  type="text"
                  value={currentAnswer?.transcript || ''}
                  onChange={(e) =>
                    setAnswers((prev) => ({
                      ...prev,
                      [currentQ.id]: {
                        ...prev[currentQ.id],
                        score: undefined,
                        transcript: e.target.value
                      }
                    }))
                  }
                  placeholder="Gõ hoặc đọc chính tả câu tiếng Anh..."
                  className="w-full rounded-xl border-2 border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm font-bold text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
                />
                {currentAnswer?.score !== undefined && (
                  <p className="text-xs font-black text-[#1D4ED8]">
                    ✓ Đã ghi nhận điểm phát âm: {currentAnswer.score}%
                  </p>
                )}
              </div>
            </div>
          )}

          <div className="flex items-center justify-between gap-3 pt-4 border-t-2 border-[#F1F5F9]">
            <button
              type="button"
              disabled={qIndex === 0}
              onClick={() => setQIndex((i) => Math.max(0, i - 1))}
              className="cosmos-btn cosmos-btn-outline px-4 py-2.5 text-xs uppercase"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Câu trước</span>
            </button>

            {qIndex < questions.length - 1 ? (
              <button
                type="button"
                onClick={() => setQIndex((i) => Math.min(questions.length - 1, i + 1))}
                className="cosmos-btn cosmos-btn-cobalt px-6 py-2.5 text-xs uppercase"
              >
                <span>Tiếp tục</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                disabled={submitting}
                onClick={handleSubmitTest}
                className="cosmos-btn cosmos-btn-nebula px-6 py-2.5 text-xs uppercase"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>Nộp bài & Chấm 4 kỹ năng</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
