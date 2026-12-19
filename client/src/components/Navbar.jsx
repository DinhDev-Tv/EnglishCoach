import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  ChevronDown,
  ClipboardCheck,
  Code2,
  Compass,
  GraduationCap,
  Headphones,
  Layers,
  LayoutDashboard,
  Library,
  LogOut,
  Menu,
  MessageSquareText,
  Mic,
  Pause,
  Play,
  PlaySquare,
  RotateCcw,
  Sparkles,
  Target,
  Timer,
  Wand2,
  X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const PRIMARY_NAV_ITEMS = [
  { to: '/', end: true, label: 'Lộ trình', desc: 'Bản đồ A1 → C1', icon: Compass },
  { to: '/practice', label: 'Luyện tập', desc: 'Thời điểm vàng & Vá lỗi', icon: Layers },
  { to: '/tests', label: 'Kiểm tra', desc: 'Test đầu vào & Lên Band', icon: ClipboardCheck },
  { to: '/courses', label: 'Khóa học', desc: 'Video & tài liệu', icon: PlaySquare }
];

const LIBRARY_ITEMS = [
  { to: '/decks', label: 'Bộ thẻ SRS', desc: 'Flashcards & Quick Games', icon: BookOpen },
  { to: '/grammar', label: 'Ngữ pháp 8 trụ cột', desc: 'Luyện 4 dạng & Sổ lỗi', icon: GraduationCap },
  { to: '/listening', label: 'Luyện nghe YouTube', desc: 'Video có Sub Tiếng Việt', icon: Headphones },
  { to: '/speaking', label: 'Luyện nói & Trọng âm', desc: 'Chấm phát âm AI', icon: Mic },
  { to: '/chat', label: 'Giao tiếp AI 1–1', desc: 'Nhập vai tình huống thật', icon: MessageSquareText },
  { to: '/it-english', label: 'IT English Studio', desc: 'Đọc Doc & Nghe chuyên ngành', icon: Code2 },
  { to: '/session', label: 'Tự tạo buổi AI', desc: 'Giáo viên soạn bài 25 phút', icon: Wand2 },
  { to: '/methods', label: 'Phương pháp học', desc: 'Kế hoạch & mẹo khoa học', icon: Sparkles },
  { to: '/overview', label: 'Thống kê chi tiết', desc: 'Tổng quan số liệu cũ', icon: LayoutDashboard }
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
  const fallback = (username || 'U').trim();
  return fallback.slice(0, 2).toUpperCase() || 'U';
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const headerRef = useRef(null);

  // Built-in Focus Pomodoro Timer (15m / 25m / 45m)
  const [presetMinutes, setPresetMinutes] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);

  // Active dropdown or mobile drawer: null | 'library' | 'timer' | 'user' | 'mobile'
  const [openMenu, setOpenMenu] = useState(null);

  const isLibraryActive = LIBRARY_ITEMS.some(
    (item) => location.pathname === item.to || location.pathname.startsWith(`${item.to}/`)
  );
  const isRoadmapActive =
    location.pathname === '/' || location.pathname.startsWith('/roadmap/');
  const isTestsActive =
    location.pathname === '/tests' ||
    location.pathname.startsWith('/tests/') ||
    location.pathname === '/placement-test';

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
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        setOpenMenu(null);
      }
    }
    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        setOpenMenu(null);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKeyDown);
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
  const timerStatus = running ? 'Đang chạy' : secondsLeft === 0 ? 'Hoàn thành' : 'Sẵn sàng';

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md"
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        {/* Left — Brand */}
        <Link to="/" className="flex items-center gap-2.5 font-bold text-slate-900 shrink-0">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-sm">
            <Sparkles className="h-4 w-4" />
          </span>
          <span className="text-base sm:text-lg font-bold tracking-tight text-slate-900">
            English<span className="text-indigo-600">Coach</span>
          </span>
        </Link>

        {/* Center — Clean 5-Item Desktop Navigation */}
        <nav
          aria-label="Điều hướng chính"
          className="hidden lg:flex items-center gap-1 rounded-2xl border border-slate-200/80 bg-slate-100/80 p-1"
        >
          {PRIMARY_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => {
                  const active =
                    item.to === '/'
                      ? isRoadmapActive
                      : item.to === '/tests'
                      ? isTestsActive
                      : isActive;
                  return `inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-[13px] whitespace-nowrap transition-all ${
                    active
                      ? 'bg-white font-semibold text-indigo-700 shadow-xs'
                      : 'font-medium text-slate-600 hover:bg-white/60 hover:text-slate-900'
                  }`;
                }}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}

          {/* 5th Item — Library Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => toggleMenu('library')}
              aria-expanded={openMenu === 'library'}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-[13px] whitespace-nowrap transition-all ${
                isLibraryActive || openMenu === 'library'
                  ? 'bg-white font-semibold text-indigo-700 shadow-xs'
                  : 'font-medium text-slate-600 hover:bg-white/60 hover:text-slate-900'
              }`}
            >
              <Library className="h-4 w-4 shrink-0" />
              <span>Thư viện</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${
                  openMenu === 'library' ? 'rotate-180' : ''
                }`}
              />
            </button>

            {openMenu === 'library' && (
              <div className="absolute right-0 mt-2.5 w-[440px] rounded-2xl border border-slate-200 bg-white p-3 shadow-xl shadow-slate-900/10">
                <div className="px-2 pb-2 mb-2 border-b border-slate-100 flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
                    Công cụ & Thư viện chuyên sâu
                  </span>
                  <span className="text-[11px] text-slate-400">Truy cập tự do</span>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {LIBRARY_ITEMS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        className={({ isActive }) =>
                          `flex items-start gap-2.5 rounded-xl p-2.5 transition-colors ${
                            isActive
                              ? 'bg-indigo-50 text-indigo-700'
                              : 'text-slate-700 hover:bg-slate-50'
                          }`
                        }
                      >
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-indigo-600 shrink-0">
                          <Icon className="h-4 w-4" />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-xs font-bold leading-tight">{item.label}</span>
                          <span className="block text-[11px] text-slate-500 truncate mt-0.5">
                            {item.desc}
                          </span>
                        </span>
                      </NavLink>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </nav>

        {/* Right — Compact Utility Controls */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Focus Timer Trigger + Popover */}
          <div className="relative">
            <button
              type="button"
              onClick={() => toggleMenu('timer')}
              aria-expanded={openMenu === 'timer'}
              title="Hẹn giờ tập trung"
              className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                running
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100/70'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Timer
                className={`h-3.5 w-3.5 ${
                  running ? 'animate-pulse text-emerald-600' : 'text-indigo-600'
                }`}
              />
              <span className="font-mono">
                {mm}:{ss}
              </span>
              {running && <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />}
            </button>

            {openMenu === 'timer' && (
              <div className="absolute right-0 mt-2 w-64 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl shadow-slate-900/10">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-800">Hẹn giờ tập trung</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                      running
                        ? 'bg-emerald-50 text-emerald-700'
                        : secondsLeft === 0
                        ? 'bg-indigo-50 text-indigo-700'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {timerStatus}
                  </span>
                </div>

                <div className="py-2 text-center font-mono text-3xl font-bold tracking-tight text-slate-900">
                  {mm}:{ss}
                </div>

                <div className="mb-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full transition-all ${
                      running ? 'bg-emerald-500' : 'bg-indigo-600'
                    }`}
                    style={{ width: `${progressPct}%` }}
                  />
                </div>

                <div className="mb-3 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setRunning((r) => !r)}
                    className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
                      running
                        ? 'bg-amber-500 text-white hover:bg-amber-600'
                        : 'bg-indigo-600 text-white hover:bg-indigo-700'
                    }`}
                  >
                    {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                    <span>{running ? 'Tạm dừng' : 'Bắt đầu'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={resetTimer}
                    title="Đặt lại"
                    className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1">
                  {[15, 25, 45].map((mins) => (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => switchPreset(mins)}
                      className={`rounded-lg py-1 text-xs font-semibold transition-colors ${
                        presetMinutes === mins
                          ? 'bg-white text-indigo-700 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {mins}p
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* User Account Trigger + Popover */}
          {user && (
            <div className="relative">
              <button
                type="button"
                onClick={() => toggleMenu('user')}
                aria-expanded={openMenu === 'user'}
                title={user.displayName}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white p-1 pr-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 to-violet-600 text-[11px] font-bold text-white">
                  {getInitials(user.displayName, user.username)}
                </span>
                <ChevronDown
                  className={`h-3.5 w-3.5 text-slate-400 transition-transform ${
                    openMenu === 'user' ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {openMenu === 'user' && (
                <div className="absolute right-0 mt-2 w-64 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl shadow-slate-900/10">
                  <div className="px-3 py-2.5">
                    <div className="truncate text-sm font-semibold text-slate-900">
                      {user.displayName}
                    </div>
                    <div className="truncate text-xs text-slate-500">@{user.username}</div>
                    {user.email && (
                      <div className="mt-0.5 truncate text-[11px] text-slate-400">{user.email}</div>
                    )}
                  </div>

                  <div className="mx-1 mb-1.5 flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 text-slate-600">
                      <Target className="h-3.5 w-3.5 text-indigo-600" />
                      <span>Mục tiêu mỗi ngày</span>
                    </span>
                    <span className="font-semibold text-indigo-700">
                      {user.dailyGoalMinutes || 25} phút
                    </span>
                  </div>

                  <div className="my-1 border-t border-slate-100" />

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Đăng xuất</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Mobile/Tablet Menu Button */}
          <button
            type="button"
            onClick={() => toggleMenu('mobile')}
            aria-expanded={openMenu === 'mobile'}
            aria-label={openMenu === 'mobile' ? 'Đóng menu' : 'Mở menu'}
            className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 transition-colors"
          >
            {openMenu === 'mobile' ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile/Tablet Slide-Down Navigation Drawer */}
      {openMenu === 'mobile' && (
        <div className="lg:hidden border-t border-slate-200/80 bg-white px-4 py-4 shadow-lg max-h-[82vh] overflow-y-auto space-y-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400 mb-2">
              Học theo Lộ trình
            </p>
            <nav aria-label="Điều hướng chính di động" className="grid grid-cols-2 gap-2">
              {PRIMARY_NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      `flex flex-col gap-1 rounded-xl border p-3 transition-colors ${
                        isActive
                          ? 'border-indigo-300 bg-indigo-50/80 text-indigo-700'
                          : 'border-slate-200/80 bg-slate-50/50 text-slate-700 hover:bg-slate-100/70'
                      }`
                    }
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="text-sm font-bold">{item.label}</span>
                    <span className="text-[11px] text-slate-500">{item.desc}</span>
                  </NavLink>
                );
              })}
            </nav>
          </div>

          <div>
            <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400 mb-2">
              Thư viện & Công cụ chuyên sâu
            </p>
            <nav aria-label="Thư viện di động" className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {LIBRARY_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                      `flex items-center gap-2 rounded-xl border p-2.5 transition-colors ${
                        isActive
                          ? 'border-indigo-200 bg-indigo-50/80 text-indigo-700'
                          : 'border-slate-200/80 bg-white text-slate-700 hover:bg-slate-50'
                      }`
                    }
                  >
                    <Icon className="h-4 w-4 shrink-0 text-indigo-600" />
                    <span className="text-xs font-semibold truncate">{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>
          </div>
        </div>
      )}
    </header>
  );
}
