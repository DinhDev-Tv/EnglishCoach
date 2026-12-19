import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Code2,
  GraduationCap,
  Headphones,
  LayoutDashboard,
  LogOut,
  MessageSquareText,
  Mic,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Target,
  Timer,
  Wand2
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  CosmosBrandMark,
  NavCoursesIcon,
  NavLibraryIcon,
  NavRadarIcon,
  NavStarpathIcon,
  NavTrainingIcon
} from './CosmosIcons';

export const LIBRARY_MODULES = [
  {
    to: '/decks',
    label: 'Kho Bộ Thẻ SRS',
    desc: '54+ bộ · 600 TOEIC, IELTS & Oxford',
    icon: BookOpen,
    color: 'bg-[#2563EB]',
    border: 'border-[#1D4ED8]'
  },
  {
    to: '/grammar',
    label: 'Ngữ pháp 8 Trụ cột',
    desc: 'Cambridge Grammar & Sổ lỗi',
    icon: GraduationCap,
    color: 'bg-[#7C3AED]',
    border: 'border-[#5B21B6]'
  },
  {
    to: '/listening',
    label: 'Trạm Nghe YouTube',
    desc: 'Video Sub Tiếng Việt + Quiz',
    icon: Headphones,
    color: 'bg-[#0891B2]',
    border: 'border-[#155E75]'
  },
  {
    to: '/speaking',
    label: 'Phòng Nói & Trọng âm',
    desc: 'Chấm phát âm AI trên mọi thiết bị',
    icon: Mic,
    color: 'bg-[#F59E0B]',
    border: 'border-[#B45309]'
  },
  {
    to: '/chat',
    label: 'Giao tiếp AI 1–1',
    desc: 'Nhập vai tình huống thực chiến',
    icon: MessageSquareText,
    color: 'bg-[#E11D48]',
    border: 'border-[#9F1239]'
  },
  {
    to: '/it-english',
    label: 'IT English Studio',
    desc: 'Đọc API/SQL Docs & Cloze IT',
    icon: Code2,
    color: 'bg-[#0D9488]',
    border: 'border-[#115E59]'
  },
  {
    to: '/session',
    label: 'Tự tạo buổi AI 25p',
    desc: 'Giảng viên AI chống trùng lặp',
    icon: Wand2,
    color: 'bg-[#4F46E5]',
    border: 'border-[#3730A3]'
  },
  {
    to: '/methods',
    label: 'Phương pháp Khoa học',
    desc: 'Kế hoạch & kỹ thuật ghi nhớ',
    icon: Sparkles,
    color: 'bg-[#EA580C]',
    border: 'border-[#9A3412]'
  },
  {
    to: '/overview',
    label: 'Thống kê Chi tiết',
    desc: 'Bảng phân tích tiến độ học',
    icon: LayoutDashboard,
    color: 'bg-[#334155]',
    border: 'border-[#0F172A]'
  }
];

const CORE_TABS = [
  {
    id: 'learn',
    to: '/',
    label: 'HÀNH TRÌNH',
    shortLabel: 'Hành trình',
    IconComp: NavStarpathIcon,
    iconBg: 'bg-gradient-to-br from-[#2563EB] to-[#1D4ED8]',
    match: (p) => p === '/' || p.startsWith('/roadmap/')
  },
  {
    id: 'practice',
    to: '/practice',
    label: 'LUYỆN TẬP',
    shortLabel: 'Luyện tập',
    IconComp: NavTrainingIcon,
    iconBg: 'bg-gradient-to-br from-[#F59E0B] to-[#D97706]',
    match: (p) => p === '/practice' || p.startsWith('/study/')
  },
  {
    id: 'tests',
    to: '/tests',
    label: 'KIỂM TRA',
    shortLabel: 'Kiểm tra',
    IconComp: NavRadarIcon,
    iconBg: 'bg-gradient-to-br from-[#0891B2] to-[#0E7490]',
    match: (p) => p === '/tests' || p.startsWith('/tests/') || p === '/placement-test'
  },
  {
    id: 'courses',
    to: '/courses',
    label: 'KHÓA HỌC',
    shortLabel: 'Khóa học',
    IconComp: NavCoursesIcon,
    iconBg: 'bg-gradient-to-br from-[#7C3AED] to-[#6D28D9]',
    match: (p) => p === '/courses' || p.startsWith('/courses/')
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

  const isLibraryActive =
    location.pathname === '/library' ||
    LIBRARY_MODULES.some(
      (m) => location.pathname === m.to || location.pathname.startsWith(`${m.to}/`)
    );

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
  const progressPct = Math.round(((totalSeconds - secondsLeft) / totalSeconds) * 100);

  return (
    <div ref={shellRef} className="min-h-screen overflow-x-clip bg-[#F8FAFC] cosmos-star-canvas text-[#1E293B]">
      {/* ==================== DESKTOP LEFT SIDEBAR (COSMOS COMMAND) ==================== */}
      <aside className="hidden lg:flex fixed inset-y-0 left-0 z-40 w-[256px] flex-col justify-between border-r-2 border-[#E2E8F0] bg-white px-4 py-5">
        <div className="space-y-6">
          {/* Original EnglishCoach Cosmos Brand */}
          <Link to="/" className="flex items-center gap-2.5 px-2 group">
            <CosmosBrandMark size={40} className="shrink-0 group-hover:scale-105 transition-transform" />
            <div className="leading-none">
              <span className="block text-[20px] font-black tracking-tight text-[#1D4ED8]">
                English<span className="text-[#7C3AED]">Coach</span>
              </span>
              <span className="block text-[10px] font-extrabold uppercase tracking-widest text-[#94A3B8] mt-0.5">
                Starpath Learning
              </span>
            </div>
          </Link>

          {/* Vertical Navigation with Custom Duotone SVG Icons */}
          <nav aria-label="Điều hướng chính" className="space-y-1.5">
            {CORE_TABS.map((item) => {
              const IconComp = item.IconComp;
              const active = item.match(location.pathname);
              return (
                <NavLink
                  key={item.id}
                  to={item.to}
                  className={`flex items-center gap-3.5 rounded-2xl px-3.5 py-2.5 text-[13px] font-extrabold tracking-wide transition-all ${
                    active
                      ? 'bg-[#EFF6FF] border-2 border-[#93C5FD] text-[#1D4ED8] shadow-xs'
                      : 'border-2 border-transparent text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#1E293B]'
                  }`}
                >
                  <span
                    className={`flex h-9 w-9 items-center justify-center rounded-xl text-white shadow-xs shrink-0 ${item.iconBg}`}
                  >
                    <IconComp size={20} />
                  </span>
                  <span>{item.label}</span>
                </NavLink>
              );
            })}

            {/* 5th Item: Star-Vault Library Popover */}
            <div className="relative">
              <button
                type="button"
                onClick={() => toggleMenu('library')}
                aria-expanded={openMenu === 'library'}
                className={`w-full flex items-center gap-3.5 rounded-2xl px-3.5 py-2.5 text-[13px] font-extrabold tracking-wide transition-all ${
                  isLibraryActive || openMenu === 'library'
                    ? 'bg-[#EFF6FF] border-2 border-[#93C5FD] text-[#1D4ED8] shadow-xs'
                    : 'border-2 border-transparent text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#1E293B]'
                }`}
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#E11D48] to-[#BE123C] text-white shadow-xs shrink-0">
                  <NavLibraryIcon size={20} />
                </span>
                <span>THƯ VIỆN</span>
              </button>

              {openMenu === 'library' && (
                <div className="animate-cosmos-pop absolute left-[240px] top-0 z-50 w-[430px] rounded-2xl border-2 border-[#E2E8F0] bg-white p-4 shadow-2xl shadow-slate-900/15">
                  <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b-2 border-[#F1F5F9]">
                    <span className="text-xs font-black uppercase tracking-wider text-[#64748B]">
                      Kho Công Cụ & Phòng Luyện Chuyên Sâu
                    </span>
                    <Link
                      to="/library"
                      className="text-xs font-extrabold text-[#2563EB] hover:underline"
                    >
                      Mở trang Thư viện →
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
                              ? 'border-[#93C5FD] bg-[#EFF6FF]'
                              : 'border-transparent hover:border-[#E2E8F0] hover:bg-[#F8FAFC]'
                          }`}
                        >
                          <span
                            className={`flex h-8 w-8 items-center justify-center rounded-xl text-white shrink-0 ${mod.color}`}
                          >
                            <Icon className="h-4 w-4 stroke-[2.3]" />
                          </span>
                          <span className="min-w-0">
                            <span className="block text-xs font-extrabold text-[#1E293B] truncate">
                              {mod.label}
                            </span>
                            <span className="block text-[10px] font-semibold text-[#64748B] truncate">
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

        {/* Bottom Utility: Pomodoro Focus Timer + Commander Profile */}
        <div className="space-y-2.5 pt-4 border-t-2 border-[#F1F5F9]">
          <div className="relative">
            <button
              type="button"
              onClick={() => toggleMenu('timer')}
              className={`w-full flex items-center justify-between rounded-2xl border-2 px-3 py-2 text-xs font-extrabold transition-colors ${
                running
                  ? 'border-[#2563EB] bg-[#EFF6FF] text-[#1D4ED8]'
                  : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:bg-[#F1F5F9]'
              }`}
            >
              <span className="inline-flex items-center gap-2">
                <Timer className={`h-4 w-4 ${running ? 'animate-pulse text-[#2563EB]' : 'text-[#7C3AED]'}`} />
                <span>Đồng hồ Focus</span>
              </span>
              <span className="font-mono text-sm font-black">
                {mm}:{ss}
              </span>
            </button>

            {openMenu === 'timer' && (
              <div className="animate-cosmos-pop absolute bottom-12 left-0 z-50 w-64 rounded-2xl border-2 border-[#E2E8F0] bg-white p-4 shadow-2xl">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold uppercase text-[#64748B]">
                    Phiên tập trung
                  </span>
                  <span className="text-xs font-extrabold text-[#2563EB]">
                    {running ? 'Đang chạy' : 'Sẵn sàng'}
                  </span>
                </div>
                <div className="py-2 text-center font-mono text-3xl font-black text-[#1E293B]">
                  {mm}:{ss}
                </div>
                <div className="cosmos-progress-track h-2.5 mb-3">
                  <div
                    className="cosmos-progress-fill bg-[#2563EB]"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
                <div className="flex items-center gap-2 mb-3">
                  <button
                    type="button"
                    onClick={() => setRunning((r) => !r)}
                    className={`flex-1 cosmos-btn py-2 text-xs ${
                      running ? 'cosmos-btn-gold' : 'cosmos-btn-cobalt'
                    }`}
                  >
                    {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                    <span>{running ? 'Tạm dừng' : 'Bắt đầu'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={resetTimer}
                    className="cosmos-btn cosmos-btn-outline p-2"
                    title="Đặt lại"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {[15, 25, 45].map((mins) => (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => switchPreset(mins)}
                      className={`rounded-xl border-2 py-1 text-xs font-extrabold transition-colors ${
                        presetMinutes === mins
                          ? 'border-[#2563EB] bg-[#EFF6FF] text-[#1D4ED8]'
                          : 'border-[#E2E8F0] text-[#64748B] hover:bg-[#F8FAFC]'
                      }`}
                    >
                      {mins}p
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {user && (
            <div className="flex items-center justify-between gap-2 rounded-2xl border-2 border-[#E2E8F0] p-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#1D4ED8] to-[#7C3AED] text-xs font-black text-white shrink-0">
                  {getInitials(user.displayName, user.username)}
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-[#1E293B] truncate">
                    {user.displayName}
                  </p>
                  <p className="text-[11px] font-semibold text-[#64748B] truncate">
                    @{user.username}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                title="Đăng xuất"
                className="rounded-xl p-2 text-[#94A3B8] hover:bg-[#FFF1F2] hover:text-[#E11D48] transition-colors shrink-0"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* ==================== MOBILE / IPHONE TOP SLIM BAR ==================== */}
      <header className="lg:hidden sticky top-0 z-40 flex h-14 items-center justify-between border-b-2 border-[#E2E8F0] bg-white/95 backdrop-blur-md px-4">
        <Link to="/" className="flex items-center gap-2">
          <CosmosBrandMark size={30} />
          <span className="text-lg font-black tracking-tight text-[#1D4ED8]">
            English<span className="text-[#7C3AED]">Coach</span>
          </span>
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => toggleMenu('timer')}
            className={`inline-flex items-center gap-1 rounded-xl border-2 px-2.5 py-1 text-xs font-extrabold ${
              running
                ? 'border-[#2563EB] bg-[#EFF6FF] text-[#1D4ED8]'
                : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#475569]'
            }`}
          >
            <Timer className="h-3.5 w-3.5 text-[#7C3AED]" />
            <span className="font-mono">
              {mm}:{ss}
            </span>
          </button>

          {user && (
            <button
              type="button"
              onClick={() => toggleMenu('user')}
              className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#1D4ED8] to-[#7C3AED] text-xs font-black text-white"
              title={user.displayName}
            >
              {getInitials(user.displayName, user.username)}
            </button>
          )}
        </div>

        {openMenu === 'timer' && (
          <div className="animate-cosmos-pop absolute right-3 top-14 z-50 w-64 max-w-[calc(100vw-1.5rem)] rounded-2xl border-2 border-[#E2E8F0] bg-white p-4 shadow-2xl">
            <div className="py-1 text-center font-mono text-2xl font-black text-[#1E293B]">
              {mm}:{ss}
            </div>
            <div className="flex items-center gap-2 my-2">
              <button
                type="button"
                onClick={() => setRunning((r) => !r)}
                className={`flex-1 cosmos-btn py-2 text-xs ${
                  running ? 'cosmos-btn-gold' : 'cosmos-btn-cobalt'
                }`}
              >
                {running ? 'Tạm dừng' : 'Bắt đầu'}
              </button>
              <button type="button" onClick={resetTimer} className="cosmos-btn cosmos-btn-outline p-2">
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
                      ? 'border-[#2563EB] bg-[#EFF6FF] text-[#1D4ED8]'
                      : 'border-[#E2E8F0] text-[#64748B]'
                  }`}
                >
                  {mins}p
                </button>
              ))}
            </div>
          </div>
        )}

        {openMenu === 'user' && user && (
          <div className="animate-cosmos-pop absolute right-3 top-14 z-50 w-56 max-w-[calc(100vw-1.5rem)] rounded-2xl border-2 border-[#E2E8F0] bg-white p-3 shadow-2xl space-y-2">
            <div>
              <p className="text-sm font-extrabold text-[#1E293B] truncate">{user.displayName}</p>
              <p className="text-xs font-semibold text-[#64748B]">@{user.username}</p>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-[#F8FAFC] px-3 py-2 text-xs font-bold">
              <span className="inline-flex items-center gap-1 text-[#64748B]">
                <Target className="h-3.5 w-3.5 text-[#2563EB]" /> Mục tiêu
              </span>
              <span className="text-[#1D4ED8]">{user.dailyGoalMinutes || 25}p/ngày</span>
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
      <main className="lg:pl-[256px] min-h-[calc(100vh-3.5rem)] lg:min-h-screen pb-24 lg:pb-12 overflow-x-clip">
        {children}
      </main>

      {/* ==================== MOBILE / IPHONE STICKY BOTTOM TAB BAR ==================== */}
      <nav
        aria-label="Thanh điều hướng di động"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 border-t-2 border-[#E2E8F0] bg-white/95 backdrop-blur-md px-2 pt-1.5 pb-safe"
      >
        <div className="grid grid-cols-5 gap-1">
          {CORE_TABS.map((item) => {
            const IconComp = item.IconComp;
            const active = item.match(location.pathname);
            return (
              <NavLink
                key={item.id}
                to={item.to}
                className={`flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 transition-all ${
                  active
                    ? 'bg-[#EFF6FF] border-2 border-[#93C5FD] text-[#1D4ED8]'
                    : 'border-2 border-transparent text-[#64748B]'
                }`}
              >
                <span
                  className={`flex h-7 w-7 items-center justify-center rounded-lg text-white ${item.iconBg}`}
                >
                  <IconComp size={16} />
                </span>
                <span className="text-[10px] font-extrabold">{item.shortLabel}</span>
              </NavLink>
            );
          })}

          <NavLink
            to="/library"
            className={`flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 transition-all ${
              isLibraryActive
                ? 'bg-[#EFF6FF] border-2 border-[#93C5FD] text-[#1D4ED8]'
                : 'border-2 border-transparent text-[#64748B]'
            }`}
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-[#E11D48] to-[#BE123C] text-white">
              <NavLibraryIcon size={16} />
            </span>
            <span className="text-[10px] font-extrabold">Thư viện</span>
          </NavLink>
        </div>
      </nav>
    </div>
  );
}
