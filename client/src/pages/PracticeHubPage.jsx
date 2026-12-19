import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Code2,
  Gamepad2,
  GraduationCap,
  Headphones,
  Keyboard,
  Layers,
  Loader2,
  MessageSquareText,
  Mic,
  Puzzle,
  Sparkles,
  Wand2
} from 'lucide-react';
import { api } from '../api/client';
import { RocketCompanion, StarEnergyIcon } from '../components/CosmosIcons';

const LEVEL_STYLES = {
  rose: { bar: 'bg-[#E11D48]', pill: 'bg-[#FFF1F2] text-[#BE123C] border-[#FDA4AF]' },
  amber: { bar: 'bg-[#F59E0B]', pill: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]' },
  sky: { bar: 'bg-[#0891B2]', pill: 'bg-[#ECFEFF] text-[#0E7490] border-[#A5F3FC]' },
  indigo: { bar: 'bg-[#7C3AED]', pill: 'bg-[#F5F3FF] text-[#6D28D9] border-[#DDD6FE]' },
  emerald: { bar: 'bg-[#2563EB]', pill: 'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]' }
};

export default function PracticeHubPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function load() {
    setLoading(true);
    setError('');
    try {
      const res = await api.getRoadmap();
      setData(res);
    } catch (err) {
      setError(err.message || 'Không tải được Trung tâm Luyện tập.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-20 flex flex-col items-center justify-center gap-3 text-sm font-bold text-[#64748B]">
        <RocketCompanion size={68} variant="orbit" className="animate-cosmos-float" />
        <div className="flex items-center gap-2">
          <Loader2 className="h-4 w-4 animate-spin text-[#F59E0B]" />
          <span>Đang tổng hợp Thời Điểm Vàng & lỗ hổng cần vá...</span>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10">
        <div className="cosmos-card border-[#E11D48] bg-[#FFF1F2] p-6 text-[#9F1239]">
          <p className="font-black">Không thể tải dữ liệu luyện tập</p>
          <p className="mt-1 text-sm font-semibold">{error}</p>
        </div>
      </div>
    );
  }

  const { memoryLevels, adaptiveGaps } = data;
  const maxLevelCount = Math.max(1, ...(memoryLevels?.levels || []).map((l) => l.count));

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Header Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-[#D97706] via-[#F59E0B] to-[#EA580C] border-b-4 border-[#9A3412] p-5 sm:p-6 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <RocketCompanion size={74} variant="trophy" className="shrink-0" />
          <div>
            <span className="inline-flex items-center gap-1 rounded-lg bg-white/20 px-2.5 py-0.5 text-[11px] font-black uppercase tracking-wider">
              <StarEnergyIcon size={14} /> Trạm Rèn Luyện Thích Ứng
            </span>
            <h1 className="mt-1 text-2xl sm:text-3xl font-black">
              Thời Điểm Vàng & Vá Lỗ Hổng
            </h1>
            <p className="text-xs sm:text-sm font-bold text-amber-50">
              Ôn đúng từ sắp quên trên kho {memoryLevels.totalCards} cụm Oxford/IT + dọn sạch Sổ Lỗi Ngữ pháp.
            </p>
          </div>
        </div>
        <Link
          to="/study/due"
          className="cosmos-btn cosmos-btn-white px-5 py-3 text-xs uppercase text-[#B45309] shrink-0"
        >
          <Sparkles className="h-4 w-4" />
          <span>Ôn ngay ({memoryLevels.totalDueCount} thẻ)</span>
        </Link>
      </div>

      {/* SECTION 1: 5 MEMORY LEVELS */}
      <section className="cosmos-card p-5 sm:p-6 space-y-5">
        <div>
          <h2 className="text-lg font-black text-[#0F172A] flex items-center gap-2">
            <Layers className="h-5 w-5 text-[#F59E0B]" />
            <span>5 Cấp Độ Trí Nhớ Từ Vựng (Spaced Repetition)</span>
          </h2>
          <p className="text-xs sm:text-sm font-semibold text-[#64748B]">
            Tổng <strong className="text-[#0F172A]">{memoryLevels.totalCards}</strong> cụm từ · Đã học{' '}
            <strong className="text-[#0F172A]">{memoryLevels.studiedTotal}</strong> · Nhớ vững (Cấp 4–5):{' '}
            <strong className="text-[#1D4ED8]">{memoryLevels.masteredTotal}</strong> ·{' '}
            <strong className="text-[#BE123C]">{memoryLevels.goldenDueCount} từ sắp quên</strong>
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {(memoryLevels.levels || []).map((lvl) => {
            const st = LEVEL_STYLES[lvl.color] || LEVEL_STYLES.emerald;
            const heightPct = Math.max(18, Math.round((lvl.count / maxLevelCount) * 100));
            return (
              <div
                key={lvl.level}
                className="rounded-2xl border-2 border-[#E2E8F0] bg-[#F8FAFC] p-3.5 flex flex-col justify-between gap-2"
              >
                <div className="flex items-center justify-between">
                  <span className={`rounded-lg border px-2 py-0.5 text-[11px] font-black ${st.pill}`}>
                    Cấp {lvl.level}
                  </span>
                  <span className="text-lg font-black text-[#0F172A]">{lvl.count}</span>
                </div>
                <div className="h-14 flex items-end">
                  <div
                    className={`w-full rounded-t-xl transition-all ${st.bar}`}
                    style={{ height: `${heightPct}%` }}
                  />
                </div>
                <div>
                  <p className="text-[11px] font-extrabold text-[#334155] truncate">
                    {lvl.labelVi.replace(/^Cấp \d · /, '')}
                  </p>
                  {lvl.dueCount > 0 && (
                    <p className="text-[10px] font-black text-[#BE123C]">Đến hạn: {lvl.dueCount}</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Quick Review Games */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
          <Link to="/study/review" className="cosmos-card-hover p-3.5 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#2563EB] border-b-4 border-[#1D4ED8] text-white shrink-0">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-black text-[#0F172A]">Ôn thẻ đã nhớ</p>
              <p className="text-[11px] font-semibold text-[#64748B]">Gom mọi bộ đã học</p>
            </div>
          </Link>

          <Link to="/study/review/quiz" className="cosmos-card-hover p-3.5 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#7C3AED] border-b-4 border-[#5B21B6] text-white shrink-0">
              <Gamepad2 className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-black text-[#0F172A]">Quick Quiz Lặp</p>
              <p className="text-[11px] font-semibold text-[#64748B]">Sai quay lại đến 100%</p>
            </div>
          </Link>

          <Link to="/study/review/typing" className="cosmos-card-hover p-3.5 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0891B2] border-b-4 border-[#155E75] text-white shrink-0">
              <Keyboard className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-black text-[#0F172A]">Gõ chính tả</p>
              <p className="text-[11px] font-semibold text-[#64748B]">Active Recall nhớ sâu</p>
            </div>
          </Link>

          <Link to="/study/review/match" className="cosmos-card-hover p-3.5 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F59E0B] border-b-4 border-[#B45309] text-white shrink-0">
              <Puzzle className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-black text-[#0F172A]">Ghép cặp nhanh</p>
              <p className="text-[11px] font-semibold text-[#64748B]">Phản xạ Anh – Việt</p>
            </div>
          </Link>
        </div>
      </section>

      {/* SECTION 2: ADAPTIVE GAPS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <section className="cosmos-card p-5 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-black text-[#0F172A] flex items-center gap-2">
                <GraduationCap className="h-5 w-5 text-[#7C3AED]" />
                <span>Sổ Lỗi Ngữ Pháp cần vá</span>
              </h2>
              <span className="rounded-lg bg-[#FFF1F2] border border-[#FDA4AF] px-2.5 py-0.5 text-xs font-black text-[#BE123C]">
                {adaptiveGaps.grammarMistakesCount} lỗi
              </span>
            </div>

            {adaptiveGaps.topGrammarMistakes?.length > 0 ? (
              <div className="space-y-2">
                {adaptiveGaps.topGrammarMistakes.map((m, i) => (
                  <div
                    key={`${m.topicSlug}-${i}`}
                    className="rounded-2xl border-2 border-[#E2E8F0] bg-[#F8FAFC] p-3 flex items-start justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-black text-[#6D28D9]">{m.topicTitleVi}</p>
                      <p className="text-xs font-semibold text-[#334155] mt-0.5 line-clamp-2">{m.prompt}</p>
                    </div>
                    <span className="rounded-lg bg-[#E11D48] px-2 py-0.5 text-[10px] font-black text-white shrink-0">
                      Sai {m.wrongCount}x
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="rounded-2xl border-2 border-[#BFDBFE] bg-[#EFF6FF] p-4 text-xs font-bold text-[#1D4ED8]">
                Tuyệt vời! Bạn không còn lỗi ngữ pháp tồn đọng nào.
              </p>
            )}
          </div>

          <Link to="/grammar" className="cosmos-btn cosmos-btn-nebula py-2.5 text-xs uppercase">
            <span>Vào Sổ Lỗi & 8 Trụ Cột Ngữ Pháp</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </section>

        <section className="cosmos-card p-5 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-black text-[#0F172A] flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-[#F59E0B]" />
                <span>Cụm từ hay quên nhất</span>
              </h2>
              <span className="rounded-lg bg-[#FFFBEB] border border-[#FDE68A] px-2.5 py-0.5 text-xs font-black text-[#B45309]">
                {adaptiveGaps.weakCardsCount} thẻ yếu
              </span>
            </div>

            {adaptiveGaps.topWeakCards?.length > 0 ? (
              <div className="space-y-2">
                {adaptiveGaps.topWeakCards.map((c) => (
                  <div
                    key={c.id}
                    className="rounded-2xl border-2 border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-black text-[#0F172A] truncate">{c.term}</p>
                      <p className="text-xs font-semibold text-[#64748B] truncate">{c.meaningVi}</p>
                    </div>
                    <Link
                      to={`/decks/${c.deckId}/flashcards`}
                      className="cosmos-btn cosmos-btn-outline px-3 py-1.5 text-[11px] uppercase shrink-0"
                    >
                      Ôn lại
                    </Link>
                  </div>
                ))}
              </div>
            ) : (
              <p className="rounded-2xl border-2 border-[#BFDBFE] bg-[#EFF6FF] p-4 text-xs font-bold text-[#1D4ED8]">
                Chưa có cụm từ nào bị quên nhiều lần. Giữ vững phong độ nhé!
              </p>
            )}
          </div>

          <Link to="/decks" className="cosmos-btn cosmos-btn-outline py-2.5 text-xs uppercase">
            <span>Mở toàn bộ 36+ Bộ thẻ Oxford & IT</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </section>
      </div>

      {/* SECTION 3: SKILL STUDIOS */}
      <section className="space-y-3">
        <h2 className="text-lg font-black text-[#0F172A]">Phòng Luyện Chuyên Sâu Theo Kỹ Năng</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {[
            { to: '/speaking', title: 'Luyện Nói & Trọng âm', desc: 'Chấm phát âm AI', icon: Mic, bg: 'bg-[#F59E0B]', bevel: 'border-[#B45309]' },
            { to: '/listening', title: 'Nghe YouTube Sub Việt', desc: 'Video chọn lọc + Quiz', icon: Headphones, bg: 'bg-[#0891B2]', bevel: 'border-[#155E75]' },
            { to: '/chat', title: 'Giao tiếp AI 1–1', desc: 'Nhập vai sửa lỗi ngay', icon: MessageSquareText, bg: 'bg-[#E11D48]', bevel: 'border-[#9F1239]' },
            { to: '/it-english', title: 'IT English Studio', desc: 'API Docs & Cloze IT', icon: Code2, bg: 'bg-[#0D9488]', bevel: 'border-[#115E59]' },
            { to: '/session', title: 'Tạo Buổi AI 25p', desc: 'Soạn bài không trùng', icon: Wand2, bg: 'bg-[#7C3AED]', bevel: 'border-[#5B21B6]' }
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.to} to={item.to} className="cosmos-card-hover p-4 space-y-2.5">
                <div className={`flex h-11 w-11 items-center justify-center rounded-2xl border-b-4 text-white ${item.bg} ${item.bevel}`}>
                  <Icon className="h-5 w-5 stroke-[2.3]" />
                </div>
                <h3 className="text-sm font-black text-[#0F172A]">{item.title}</h3>
                <p className="text-xs font-semibold text-[#64748B]">{item.desc}</p>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
