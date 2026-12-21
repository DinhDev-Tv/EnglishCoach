import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpenCheck, KeyRound, Sparkles, UserPlus } from 'lucide-react';
import { CosmosBrandMark, RocketCompanion } from '../components/CosmosIcons';
import { useAuth } from '../context/AuthContext';

export default function AuthPage() {
  const [tab, setTab] = useState('login');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login, register } = useAuth();
  const navigate = useNavigate();

  function fillDemo() {
    setTab('login');
    setIdentifier('student');
    setPassword('password123');
    setError('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (tab === 'login') {
        await login(identifier, password);
      } else {
        await register({ username, email, displayName, password });
      }
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#FFF8F6] cosmos-star-canvas flex items-center justify-center p-4">
      <div className="grid w-full max-w-4xl grid-cols-1 md:grid-cols-2 overflow-hidden rounded-3xl border-2 border-[#F0D5CB] bg-white shadow-[0_8px_0_#F0D5CB]">
        {/* Left Option 1 Gamification Hero */}
        <div className="bg-gradient-to-br from-[#8F2E00] via-[#B83B00] to-[#0F766E] p-8 text-white flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-3 py-1.5 text-xs font-black uppercase tracking-wider">
              <CosmosBrandMark size={20} />
              <span>EnglishCoach · Hành trình Gamification</span>
            </div>

            <div className="flex items-center gap-4">
              <RocketCompanion size={86} variant="launch" className="shrink-0 animate-cosmos-float" />
              <h1 className="font-headline text-2xl sm:text-3xl font-black leading-tight">
                Khởi hành chinh phục 6 Hành tinh Tiếng Anh!
              </h1>
            </div>

            <p className="text-sm font-semibold text-[#FFEDE7] leading-relaxed">
              Giáo trình 36 Unit chuẩn Oxford 3000/5000, 600 Từ TOEIC &amp; IELTS AWL — tích hợp Giờ vàng SRS 5 cấp độ, chấm phát âm AI và nhập vai 1–1.
            </p>
          </div>

          <div className="space-y-2.5 rounded-2xl bg-black/15 border-2 border-white/20 p-4 text-xs font-bold">
            <div className="flex items-center gap-2 text-white font-black">
              <BookOpenCheck className="h-4 w-4" />
              <span>Tài khoản mẫu (Local SQL Server)</span>
            </div>
            <div>
              Username: <code className="rounded-lg bg-white/20 px-2 py-0.5 text-white">student</code>
            </div>
            <div>
              Password: <code className="rounded-lg bg-white/20 px-2 py-0.5 text-white">password123</code>
            </div>
            <button
              type="button"
              onClick={fillDemo}
              className="cosmos-btn cosmos-btn-white px-4 py-2 text-xs uppercase text-[#8F2E00]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Điền nhanh tài khoản mẫu</span>
            </button>
          </div>
        </div>

        {/* Right Form */}
        <div className="p-8">
          <div className="mb-6 grid grid-cols-2 gap-2 rounded-2xl bg-[#FFF1EC] border border-[#F0D5CB] p-1.5">
            <button
              type="button"
              onClick={() => {
                setTab('login');
                setError('');
              }}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-black uppercase transition ${
                tab === 'login' ? 'bg-white text-[#8F2E00] shadow-xs' : 'text-[#5A4138]'
              }`}
            >
              <KeyRound className="h-4 w-4" />
              Đăng nhập
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('register');
                setError('');
              }}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-black uppercase transition ${
                tab === 'register' ? 'bg-white text-[#8F2E00] shadow-xs' : 'text-[#5A4138]'
              }`}
            >
              <UserPlus className="h-4 w-4" />
              Đăng ký
            </button>
          </div>

          {error && (
            <div className="mb-4 rounded-2xl border-2 border-[#BA1A1A]/40 bg-[#FFDAD6] px-4 py-2.5 text-xs font-extrabold text-[#93000A]">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {tab === 'login' ? (
              <>
                <div>
                  <label className="mb-1 block text-xs font-black uppercase tracking-wide text-[#5A4138]">
                    Tên đăng nhập hoặc Email
                  </label>
                  <input
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="student"
                    className="w-full rounded-2xl border-2 border-[#F0D5CB] bg-[#FFF8F6] px-4 py-3 text-sm font-bold text-[#261813] focus:border-[#B83B00] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-black uppercase tracking-wide text-[#5A4138]">
                    Mật khẩu
                  </label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-2xl border-2 border-[#F0D5CB] bg-[#FFF8F6] px-4 py-3 text-sm font-bold text-[#261813] focus:border-[#B83B00] focus:bg-white focus:outline-none"
                  />
                </div>
              </>
            ) : (
              <>
                <div>
                  <label className="mb-1 block text-xs font-black uppercase tracking-wide text-[#5A4138]">
                    Tên hiển thị
                  </label>
                  <input
                    type="text"
                    required
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Nguyễn Văn A"
                    className="w-full rounded-2xl border-2 border-[#F0D5CB] bg-[#FFF8F6] px-4 py-2.5 text-sm font-bold text-[#261813] focus:border-[#B83B00] focus:bg-white focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-black uppercase tracking-wide text-[#64748B]">
                      Username
                    </label>
                    <input
                      type="text"
                      required
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="minh_english"
                      className="w-full rounded-2xl border-2 border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5 text-sm font-bold focus:border-[#2563EB] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-black uppercase tracking-wide text-[#64748B]">
                      Email
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@local.dev"
                      className="w-full rounded-2xl border-2 border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5 text-sm font-bold focus:border-[#2563EB] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-black uppercase tracking-wide text-[#64748B]">
                    Mật khẩu (tối thiểu 6 ký tự)
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-2xl border-2 border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5 text-sm font-bold focus:border-[#2563EB] focus:bg-white focus:outline-none"
                  />
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full cosmos-btn cosmos-btn-cobalt py-3.5 text-sm uppercase tracking-wider"
            >
              {submitting ? 'Đang khởi hành...' : tab === 'login' ? 'Khởi hành Hành trình ngay' : 'Tạo tài khoản & Học ngay'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
