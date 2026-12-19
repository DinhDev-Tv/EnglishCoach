import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { RocketCompanion } from '../components/CosmosIcons';
import { LIBRARY_MODULES } from '../components/DuoShell';

export default function LibraryPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      <div className="cosmos-card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-[#EFF6FF] via-white to-[#F5F3FF]">
        <div className="flex items-center gap-4">
          <RocketCompanion size={72} variant="orbit" className="shrink-0" />
          <div>
            <span className="inline-block rounded-lg bg-[#2563EB] px-2.5 py-0.5 text-[11px] font-black uppercase tracking-wider text-white">
              Trạm Kho Công Cụ · EnglishCoach
            </span>
            <h1 className="mt-1.5 text-2xl sm:text-3xl font-black text-[#0F172A]">
              Thư Viện Học Tập Chuyên Sâu
            </h1>
            <p className="text-sm font-semibold text-[#64748B]">
              Truy cập tự do 54+ bộ thẻ (600 Từ TOEIC 500–700, IELTS 6.5–7.5, Oxford 3000/5000 & Phrasal Verbs), 8 Trụ cột Ngữ pháp Cambridge, Video Sub Việt, IT Docs và Phòng Giao tiếp AI 1–1.
            </p>
          </div>
        </div>
        <Link to="/" className="cosmos-btn cosmos-btn-cobalt px-5 py-3 text-xs uppercase shrink-0">
          <span>Về Bản đồ Vũ trụ</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {LIBRARY_MODULES.map((mod) => {
          const Icon = mod.icon;
          return (
            <Link
              key={mod.to}
              to={mod.to}
              className="cosmos-card-hover p-5 flex flex-col justify-between gap-4 group"
            >
              <div className="flex items-start gap-3.5">
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-2xl border-b-4 text-white shrink-0 ${mod.color} ${mod.border}`}
                >
                  <Icon className="h-6 w-6 stroke-[2.3]" />
                </div>
                <div>
                  <h2 className="text-base font-black text-[#0F172A] group-hover:text-[#2563EB] transition-colors">
                    {mod.label}
                  </h2>
                  <p className="mt-0.5 text-xs font-semibold text-[#64748B]">{mod.desc}</p>
                </div>
              </div>
              <div className="flex items-center justify-end text-xs font-extrabold text-[#2563EB]">
                <span>Mở phòng luyện</span>
                <ArrowRight className="h-3.5 w-3.5 ml-1 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
