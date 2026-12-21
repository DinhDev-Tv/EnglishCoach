import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  ClipboardCheck,
  Code2,
  Compass,
  GraduationCap,
  Headphones,
  Layers,
  LayoutDashboard,
  LogOut,
  Map,
  MessageSquareText,
  Mic,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Target,
  Terminal,
  Timer,
  Wand2,
  Zap
} from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

export const LIBRARY_MODULES = [
  {
    to: '/decks',
    label: 'Kho Bộ Thẻ SRS',
    desc: '58 bộ · 600 TOEIC, IELTS & Oxford',
    icon: BookOpen,
    color: 'bg-[#B83B00]',
    border: 'border-[#8F2E00]'
  },
  {
    to: '/courses',
    label: 'Khóa học có lộ trình',
    desc: 'Lộ trình học theo chủ đề bài bản',
    icon: GraduationCap,
    color: 'bg-[#005DA8]',
    border: 'border-[#00437A]'
  },
  {
    to: '/grammar',
    label: 'Ngữ pháp 8 Trụ cột',
    desc: 'Cambridge Grammar & Sổ lỗi',
    icon: Sparkles,
    color: 'bg-[#0F766E]',
    border: 'border-[#0B5650]'
  },
  {
    to: '/listening',
    label: 'Trạm Nghe YouTube',
    desc: 'Video Sub Tiếng Việt + Quiz',
    icon: Headphones,
    color: 'bg-[#005DA8]',
    border: 'border-[#00437A]'
  },
  {
    to: '/speaking',
    label: 'Phòng Nói & Trọng âm',
    desc: 'Chấm phát âm AI trên mọi thiết bị',
    icon: Mic,
    color: 'bg-[#D97706]',
    border: 'border-[#92400E]'
  },
  {
    to: '/chat',
    label: 'Giao tiếp AI 1–1',
    desc: 'Nhập vai tình huống thực chiến',
    icon: MessageSquareText,
    color: 'bg-[#B83B00]',
    border: 'border-[#8F2E00]'
  },
  {
    to: '/it-english',
    label: 'IT English Studio',
    desc: 'Đọc API/SQL Docs & Cloze IT',
    icon: Code2,
    color: 'bg-[#0F766E]',
    border: 'border-[#0B5650]'
  },
  {
    to: '/session',
    label: 'Tự tạo buổi AI 25p',
    desc: 'Giảng viên AI chống trùng lặp',
    icon: Wand2,
    color: 'bg-[#005DA8]',
    border: 'border-[#00437A]'
  },
  {
    to: '/methods',
    label: 'Phương pháp Khoa học',
    desc: 'Kế hoạch & kỹ thuật ghi nhớ',
    icon: Target,
    color: 'bg-[#D97706]',
    border: 'border-[#92400E]'
  },
  {
    to: '/overview',
    label: 'Thống kê Chi tiết',
    desc: 'Bảng phân tích tiến độ học',
    icon: LayoutDashboard,
    color: 'bg-[#5A4138]',
    border: 'border-[#261813]'
  }
];

// Stitch Option 1 Desktop Primary Navigation (6 direct adventure links + Library/Courses vault)
const DESKTOP_NAV_ITEMS = [
  {
    id: 'roadmap',
    to: '/',
    label: 'Hành trình',
    icon: Map,
    match: (p) => p === '/' || p.startsWith('/roadmap/')
  },
  {
    id: 'decks',
    to: '/decks',
    label: 'Kho thẻ SRS',
    icon: Layers,
    showDueBadge: true,
    match: (p) => p === '/decks' || p.startsWith('/decks/')
  },
  {
    id: 'practice',
    to: '/practice',
    label: 'Luyện tập',
    icon: Zap,
    match: (p) => p === '/practice' || p.startsWith('/study/')
  },
  {
    id: 'chat',
    to: '/chat',
    label: 'Giao tiếp AI 1–1',
    icon: MessageSquareText,
    match: (p) => p === '/chat' || p.startsWith('/chat/')
  },
  {
    id: 'tests',
    to: '/tests',
    label: 'Kiểm tra',
    icon: ClipboardCheck,
    match: (p) => p === '/tests' || p.startsWith('/tests/') || p === '/placement-test'
  },
  {
    id: 'it-english',
    to: '/it-english',
    label: 'IT English',
    icon: Terminal,
    match: (p) => p === '/it-english' || p.startsWith('/it-english/')
  }
];

// Stitch Option 1 Mobile 5-Tab Bottom Navigation
const MOBILE_TABS = [
  {
    id: 'learn',
    to: '/',
    label: 'Hành trình',
    icon: Map,
    match: (p) => p === '/' || p.startsWith('/roadmap/')
  },
  {
    id: 'practice',
    to: '/practice',
    label: 'Luyện tập',
    icon: Zap,
    match: (p) => p === '/practice' || p.startsWith('/study/')
  },
  {
    id: 'tests',
    to: '/tests',
    label: 'Kiểm tra',
    icon: ClipboardCheck,
    match: (p) => p === '/tests' || p.startsWith('/tests/') || p === '/placement-test'
  },
  {
    id: 'courses',
    to: '/courses',
    label: 'Khóa học',
    icon: GraduationCap,
    match: (p) => p === '/courses' || p.startsWith('/courses/')
  },
  {
    id: 'library',
    to: '/library',
    label: 'Thư viện',
    icon: BookOpen,
    match: (p) =>
      p === '/library' ||
      p === '/decks' ||
      p.startsWith('/decks/') ||
      p === '/grammar' ||
      p.startsWith('/grammar/') ||
      p === '/chat' ||
      p === '/it-english' ||
      p === '/listening' ||
      p === '/speaking'
  }
];

function getInitials(name, username) {
  const trimmed = (name || '').trim();
  if (trimmed) {
    const parts = trimmed.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
    }
    return trimmed.slice(0, 2).toUpperCase();
  }
  return (username || 'U').slice(0, 2).toUpperCase();
}

export default function DuoShell({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const shellRef = useRef(null);

  const [presetMinutes, setPresetMinutes] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [openMenu, setOpenMenu] = useState(null);
  const [liveBadge, setLiveBadge] = useState({ dueCount: 0, reviewedToday: 0 });

  const isVaultActive = ['/library', '/courses', '/grammar', '/listening', '/speaking', '/session', '/methods', '/overview'].some(
    (prefix) => location.pathname === prefix || location.pathname.startsWith(`${prefix}/`)
  );

  // Sync live SRS due count & daily study progress for Option 1 left rail
  useEffect(() => {
    let active = true;
    api
      .getSummary()
      .then((res) => {
        if (!active) return;
        const s = res?.summary || {};
        setLiveBadge({
          dueCount: Number(s.dueToday ?? s.dueCards ?? 0),
          reviewedToday: Number(s.reviewedToday ?? 0)
        });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [location.pathname]);

  useEffect(() => {
    if (!running) return undefined;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  useEffect(() => {
    setOpenMenu(null);
  }, [location.pathname]);

  useEffect(() => {
    function handleOutside(e) {
      if (shellRef.current && !shellRef.current.contains(e.target)) {
        setOpenMenu(null);
      }
    }
    function handleEsc(e) {
      if (e.key === 'Escape') setOpenMenu(null);
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  function toggleMenu(name) {
    setOpenMenu((cur) => (cur === name ? null : name));
  }

  function switchPreset(mins) {
    setRunning(false);
    setPresetMinutes(mins);
    setSecondsLeft(mins * 60);
  }

  function resetTimer() {
    setRunning(false);
    setSecondsLeft(presetMinutes * 60);
  }

  async function handleLogout() {
    setOpenMenu(null);
    await logout();
    navigate('/login');
  }

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');
  const totalSeconds = presetMinutes * 60;
  const elapsedSeconds = Math.max(0, totalSeconds - secondsLeft);
  const elapsedMins = Math.floor(elapsedSeconds / 60);
  const remainingMins = Math.max(0, presetMinutes - elapsedMins);
  const timerProgressPct = Math.round((elapsedSeconds / Math.max(1, totalSeconds)) * 100);
  const dailyXpToday = Math.min(250, liveBadge.reviewedToday * 5 + (elapsedMins > 0 ? elapsedMins * 2 : 0));
  const questBarPct = Math.min(
    100,
    Math.max(timerProgressPct, Math.min(100, Math.round((liveBadge.reviewedToday / 20) * 100)))
  );

  return (
    <div ref={shellRef} className="min-h-screen overflow-x-clip bg-[#FFF8F6] cosmos-star-canvas text-[#261813]">
      {/* ==================== DESKTOP LEFT ADVENTURE NAVIGATION RAIL (OPTION 1) ==================== */}
      <aside className="hidden lg:flex fixed inset-y-0 left-0 z-40 w-[248px] flex-col justify-between border-r-2 border-[#F0D5CB] bg-white px-4 py-6">
        <div className="space-y-6">
          {/* Option 1 Brand Mark */}
          <Link to="/" className="flex items-center gap-3 px-2 group">
            <div className="w-10 h-10 rounded-xl bg-[#B83B00] text-white flex items-center justify-center shadow-[0_3px_0_#8F2E00] shrink-0 group-hover:translate-y-[-1px] transition-transform">
              <GraduationCap className="h-5 w-5 stroke-[2.3]" />
            </div>
            <div className="leading-tight">
              <div className="font-headline font-bold text-[19px] text-[#261813] tracking-tight">
                EnglishCoach
              </div>
              <div className="font-headline text-[10px] font-bold uppercase tracking-wider text-[#B83B00]">
                CHẾ ĐỘ PHIÊU LƯU
              </div>
            </div>
          </Link>

          {/* Primary Navigation (Exact Stitch Option 1 clean icon + text links) */}
          <nav aria-label="Điều hướng chính" className="flex flex-col gap-1">
            {DESKTOP_NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = item.match(location.pathname);
              return (
                <NavLink
                  key={item.id}
                  to={item.to}
                  className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-[14px] transition-colors ${
                    active
                      ? 'bg-[#FFEDE7] text-[#8F2E00] font-headline font-bold border-2 border-[#FFB599]'
                      : 'text-[#5A4138] hover:bg-[#FFF1EC] hover:text-[#261813] font-semibold border-2 border-transparent'
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <Icon
                      className={`h-[19px] w-[19px] shrink-0 ${
                        active ? 'text-[#B83B00] stroke-[2.3]' : 'text-[#8E7166] stroke-[2]'
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.showDueBadge && liveBadge.dueCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-[#FEF3C7] text-[#92400E] font-headline text-[11px] font-bold tabular-nums shrink-0">
                      {liveBadge.dueCount > 99 ? '99+' : liveBadge.dueCount}
                    </span>
                  )}
                </NavLink>
              );
            })}

            {/* Additional Vault Popover (Khóa học, Ngữ pháp, Nghe, Nói, Thống kê) */}
            <div className="relative pt-1">
              <button
                type="button"
                onClick={() => toggleMenu('library')}
                aria-expanded={openMenu === 'library'}
                className={`w-full flex items-center justify-between rounded-xl px-3.5 py-2.5 text-[14px] transition-colors ${
                  isVaultActive || openMenu === 'library'
                    ? 'bg-[#FFEDE7] text-[#8F2E00] font-headline font-bold border-2 border-[#FFB599]'
                    : 'text-[#5A4138] hover:bg-[#FFF1EC] hover:text-[#261813] font-semibold border-2 border-transparent'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Compass
                    className={`h-[19px] w-[19px] shrink-0 ${
                      isVaultActive || openMenu === 'library' ? 'text-[#B83B00]' : 'text-[#8E7166]'
                    }`}
                  />
                  <span>Khóa học &amp; Thư viện</span>
                </span>
              </button>

              {openMenu === 'library' && (
                <div className="animate-cosmos-pop absolute left-[236px] -top-16 z-50 w-[440px] rounded-2xl border-2 border-[#F0D5CB] bg-white p-4 shadow-2xl shadow-[#261813]/10">
                  <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b-2 border-[#FFF1EC]">
                    <span className="font-headline text-xs font-bold uppercase tracking-wider text-[#5A4138]">
                      Kho Công Cụ &amp; Phòng Luyện Chuyên Sâu
                    </span>
                    <Link
                      to="/library"
                      className="text-xs font-extrabold text-[#B83B00] hover:underline"
                    >
                      Mở Thư viện →
                    </Link>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {LIBRARY_MODULES.map((mod) => {
                      const Icon = mod.icon;
                      const active =
                        location.pathname === mod.to ||
                        location.pathname.startsWith(`${mod.to}/`);
                      return (
                        <Link
                          key={mod.to}
                          to={mod.to}
                          className={`flex items-center gap-2.5 rounded-xl border-2 p-2.5 transition-colors ${
                            active
                              ? 'border-[#FFB599] bg-[#FFEDE7]'
                              : 'border-transparent hover:border-[#F0D5CB] hover:bg-[#FFF8F6]'
                          }`}
                        >
                          <span
                            className={`flex h-8 w-8 items-center justify-center rounded-xl text-white shrink-0 ${mod.color}`}
                          >
                            <Icon className="h-4 w-4 stroke-[2.2]" />
                          </span>
                          <span className="min-w-0">
                            <span className="block text-xs font-extrabold text-[#261813] truncate">
                              {mod.label}
                            </span>
                            <span className="block text-[10px] font-medium text-[#5A4138] truncate">
                              {mod.desc}
                            </span>
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </nav>
        </div>

        {/* Bottom Option 1: Daily XP & Goal Quest Card + Compact User Strip */}
        <div className="space-y-2.5 pt-3">
          {/* Option 1 Daily Quest + Integrated Focus Timer */}
          <div className="relative rounded-2xl bg-[#FFF1EC] border-2 border-[#F0D5CB] p-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-headline text-xs font-bold text-[#261813]">Nhiệm vụ hôm nay</span>
              <span className="px-2.5 py-0.5 rounded-full bg-white text-[#B83B00] font-headline text-[11px] font-bold tabular-nums border border-[#F0D5CB]">
                +{dailyXpToday} XP
              </span>
            </div>

            <div className="flex items-center justify-between gap-2 text-xs text-[#5A4138]">
              <button
                type="button"
                onClick={() => toggleMenu('timer')}
                className="inline-flex items-center gap-1.5 hover:text-[#B83B00] transition-colors text-left"
                title="Bấm để chỉnh giờ Focus"
              >
                <Timer className={`h-4 w-4 text-[#B83B00] shrink-0 ${running ? 'animate-pulse' : ''}`} />
                <span className="font-bold text-[#261813]">{presetMinutes}p/ngày</span>
                <span className="font-mono font-bold text-[#5A4138]">· {mm}:{ss}</span>
              </button>
              <button
                type="button"
                onClick={() => setRunning((r) => !r)}
                className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#B83B00] text-white hover:bg-[#8F2E00] shrink-0"
                title={running ? 'Tạm dừng Focus' : 'Chạy đồng hồ Focus'}
              >
                {running ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3 ml-0.5" />}
              </button>
            </div>

            <div className="w-full h-2.5 rounded-full bg-white overflow-hidden border border-[#F0D5CB]">
              <div
                className="h-full bg-[#B83B00] rounded-full transition-all duration-300"
                style={{ width: `${Math.max(8, questBarPct)}%` }}
              />
            </div>

            <div className="text-[11px] font-medium text-[#5A4138] leading-snug">
              {running
                ? `Đang tập trung · Còn ${remainingMins} phút nữa!`
                : liveBadge.reviewedToday > 0
                ? `Đã ôn ${liveBadge.reviewedToday} thẻ hôm nay · Giữ nhịp nhé!`
                : `Còn ${presetMinutes} phút để nhận rương thưởng!`}
            </div>

            {openMenu === 'timer' && (
              <div className="animate-cosmos-pop absolute bottom-full mb-2 left-0 z-50 w-60 rounded-2xl border-2 border-[#F0D5CB] bg-white p-3.5 shadow-2xl space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold uppercase text-[#5A4138]">Đồng hồ Focus</span>
                  <button
                    type="button"
                    onClick={resetTimer}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[#B83B00] hover:underline"
                  >
                    <RotateCcw className="h-3 w-3" /> Đặt lại
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {[15, 25, 45].map((mins) => (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => switchPreset(mins)}
                      className={`rounded-xl border-2 py-1.5 text-xs font-extrabold transition-colors ${
                        presetMinutes === mins
                          ? 'border-[#FFB599] bg-[#FFEDE7] text-[#8F2E00]'
                          : 'border-[#F0D5CB] text-[#5A4138] hover:bg-[#FFF8F6]'
                      }`}
                    >
                      {mins}p
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Compact Profile Strip */}
          {user && (
            <div className="flex items-center justify-between gap-2 rounded-xl border-2 border-[#F0D5CB] bg-white px-2.5 py-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#FFEDE7] border-2 border-[#FFB599] font-headline text-xs font-bold text-[#8F2E00]">
                  {getInitials(user.displayName, user.username)}
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#261813] truncate">{user.displayName}</p>
                  <p className="text-[10px] font-semibold text-[#8E7166] truncate">@{user.username}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                title="Đăng xuất"
                className="rounded-lg p-1.5 text-[#8E7166] hover:bg-[#FFDAD6] hover:text-[#BA1A1A] transition-colors shrink-0"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* ==================== MOBILE / TABLET SLIM HEADER (< lg, EXACT OPTION 1 MOBILE) ==================== */}
      <header className="lg:hidden sticky top-0 z-40 border-b-2 border-[#F0D5CB] bg-white/95 backdrop-blur-md">
        <div className="flex h-14 items-center justify-between px-4">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#B83B00] text-white flex items-center justify-center shadow-[0_2px_0_#8F2E00]">
              <GraduationCap className="h-4 w-4 stroke-[2.3]" />
            </div>
            <span className="font-headline text-base font-bold tracking-tight text-[#261813]">
              EnglishCoach
            </span>
          </Link>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => toggleMenu('timer-mobile')}
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-mono text-xs font-bold tabular-nums transition ${
                running
                  ? 'bg-[#FFEDE7] text-[#8F2E00] border border-[#FFB599]'
                  : 'bg-[#EBF1FF] text-[#005DA8]'
              }`}
            >
              <Timer className="h-3.5 w-3.5" />
              <span>
                {mm}:{ss}
              </span>
            </button>

            {user && (
              <button
                type="button"
                onClick={() => toggleMenu('user')}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FFEDE7] border-2 border-[#FFB599] font-headline text-xs font-bold text-[#8F2E00]"
                aria-label="Tài khoản"
              >
                {getInitials(user.displayName, user.username)}
              </button>
            )}
          </div>
        </div>

        {openMenu === 'timer-mobile' && (
          <div className="animate-cosmos-pop absolute right-3 top-14 z-50 w-60 max-w-[calc(100vw-1.5rem)] rounded-2xl border-2 border-[#F0D5CB] bg-white p-3.5 shadow-2xl space-y-3">
            <div className="flex items-center justify-between text-xs font-extrabold">
              <span className="text-[#5A4138]">FOCUS TIMER</span>
              <span className="font-mono text-[#261813]">
                {mm}:{ss}
              </span>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setRunning((r) => !r)}
                className="flex-1 cosmos-btn cosmos-btn-cobalt py-2 text-xs"
              >
                {running ? 'Tạm dừng' : 'Bắt đầu'}
              </button>
              <button
                type="button"
                onClick={resetTimer}
                className="cosmos-btn cosmos-btn-outline p-2"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-1">
              {[15, 25, 45].map((mins) => (
                <button
                  key={mins}
                  type="button"
                  onClick={() => switchPreset(mins)}
                  className={`rounded-xl border-2 py-1 text-xs font-extrabold ${
                    presetMinutes === mins
                      ? 'border-[#FFB599] bg-[#FFEDE7] text-[#8F2E00]'
                      : 'border-[#F0D5CB] text-[#5A4138]'
                  }`}
                >
                  {mins}p
                </button>
              ))}
            </div>
          </div>
        )}

        {openMenu === 'user' && user && (
          <div className="animate-cosmos-pop absolute right-3 top-14 z-50 w-56 max-w-[calc(100vw-1.5rem)] rounded-2xl border-2 border-[#F0D5CB] bg-white p-3 shadow-2xl space-y-2">
            <div>
              <p className="text-sm font-extrabold text-[#261813] truncate">{user.displayName}</p>
              <p className="text-xs font-semibold text-[#5A4138]">@{user.username}</p>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-[#FFF1EC] px-3 py-2 text-xs font-bold">
              <span className="inline-flex items-center gap-1 text-[#5A4138]">
                <Target className="h-3.5 w-3.5 text-[#B83B00]" /> Mục tiêu
              </span>
              <span className="text-[#8F2E00]">{user.dailyGoalMinutes || 25}p/ngày</span>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="w-full cosmos-btn cosmos-btn-coral py-2 text-xs"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Đăng xuất</span>
            </button>
          </div>
        )}
      </header>

      {/* ==================== MAIN CONTENT AREA ==================== */}
      <main className="lg:pl-[248px] min-h-[calc(100vh-3.5rem)] lg:min-h-screen pb-24 lg:pb-10 overflow-x-clip">
        {children}
      </main>

      {/* ==================== MOBILE / IPHONE STICKY 5-TAB BOTTOM BAR (OPTION 1) ==================== */}
      <nav
        aria-label="Thanh điều hướng di động"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 border-t-2 border-[#F0D5CB] bg-white/95 backdrop-blur-md px-2 pt-1.5 pb-safe"
      >
        <div className="grid grid-cols-5 gap-1">
          {MOBILE_TABS.map((item) => {
            const Icon = item.icon;
            const active = item.match(location.pathname);
            return (
              <NavLink
                key={item.id}
                to={item.to}
                className={`flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 transition-colors ${
                  active
                    ? 'bg-[#FFEDE7] text-[#8F2E00]'
                    : 'text-[#5A4138] hover:text-[#261813]'
                }`}
              >
                <Icon className={`h-5 w-5 ${active ? 'text-[#B83B00] stroke-[2.3]' : 'stroke-[1.9]'}`} />
                <span className={`text-[10px] leading-tight truncate max-w-full px-0.5 ${active ? 'font-headline font-bold' : 'font-medium'}`}>
                  {item.label}
                </span>
              </NavLink>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
