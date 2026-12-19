import { useMemo, useState } from 'react';
import { AlertTriangle, BookmarkPlus, Check, Search, Sparkles, Volume2 } from 'lucide-react';
import { speakEnglish, speakSlow } from '../../utils/speech';
import StressGuidePanel from '../StressGuidePanel';

export default function TechGlossaryTab({
  glossary = [],
  domains = [],
  savedTermsMap,
  onSaveTerms
}) {
  const [search, setSearch] = useState('');
  const [domainFilter, setDomainFilter] = useState('all');
  const [onlyFalseFriends, setOnlyFalseFriends] = useState(false);

  const filtered = useMemo(() => {
    return (glossary || []).filter((item) => {
      if (domainFilter !== 'all' && item.domain !== domainFilter) return false;
      if (onlyFalseFriends && !item.isFalseFriend) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const match =
          item.term.toLowerCase().includes(q) ||
          item.meaningVi.toLowerCase().includes(q) ||
          (item.everydayMeaningVi || '').toLowerCase().includes(q) ||
          item.domain.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [glossary, domainFilter, onlyFalseFriends, search]);

  const falseFriendsCount = useMemo(
    () => (glossary || []).filter((g) => g.isFalseFriend).length,
    [glossary]
  );

  return (
    <div className="space-y-5">
      {/* Search & Filter Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tra từ vựng IT (vd: payload, deprecated, deadlock, bottleneck, rollback)..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2 text-sm text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setOnlyFalseFriends((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition ${
                onlyFalseFriends
                  ? 'border-rose-300 bg-rose-600 text-white'
                  : 'border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100'
              }`}
            >
              <AlertTriangle className="h-3.5 w-3.5" />
              False Friends dễ dịch sai ({falseFriendsCount})
            </button>

            {filtered.length > 0 && (
              <button
                type="button"
                onClick={() => onSaveTerms(filtered.slice(0, 10))}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                <BookmarkPlus className="h-3.5 w-3.5" />
                Lưu {Math.min(10, filtered.length)} từ vào Bộ thẻ SRS
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {['all', ...(domains || [])].map((dom) => (
            <button
              key={dom}
              type="button"
              onClick={() => setDomainFilter(dom)}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                domainFilter === dom
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {dom === 'all' ? `Tất cả (${glossary.length})` : dom}
            </button>
          ))}
        </div>
      </div>

      {/* Cards Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Không tìm thấy thuật ngữ nào khớp bộ lọc.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((item) => {
            const saved = Boolean(savedTermsMap[item.term.toLowerCase()]);
            return (
              <article
                key={item.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-700">
                          {item.domain}
                        </span>
                        {item.isFalseFriend && (
                          <span className="inline-flex items-center gap-1 rounded-md bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-800">
                            <AlertTriangle className="h-3 w-3" />
                            False Friend
                          </span>
                        )}
                      </div>
                      <h3 className="mt-1.5 text-lg font-extrabold text-slate-900">{item.term}</h3>
                      <div className="text-xs font-mono text-slate-500">
                        {item.phonetic} · <span className="font-sans text-slate-600">{item.partOfSpeech}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => speakEnglish(item.term)}
                        className="rounded-xl border border-slate-200 p-2 text-indigo-600 hover:bg-indigo-50"
                        title="Nghe chuẩn"
                      >
                        <Volume2 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => speakSlow(item.term)}
                        className="rounded-xl border border-slate-200 px-2 py-1.5 text-[11px] font-bold text-slate-600 hover:bg-slate-50"
                        title="Nghe chậm 0.65x"
                      >
                        0.65x
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onSaveTerms([
                            {
                              ...item,
                              falseFriendNoteVi: item.isFalseFriend
                                ? `False Friend — Đời thường: ${item.everydayMeaningVi}. ${item.memoryTip || ''}`
                                : item.memoryTip
                            }
                          ])
                        }
                        className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                          saved
                            ? 'bg-emerald-600 text-white'
                            : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
                        }`}
                      >
                        {saved ? <Check className="h-3.5 w-3.5" /> : <BookmarkPlus className="h-3.5 w-3.5" />}
                        {saved ? 'Đã lưu' : '+ Lưu thẻ'}
                      </button>
                    </div>
                  </div>

                  <p className="text-sm font-semibold text-slate-800">{item.meaningVi}</p>

                  {item.isFalseFriend && item.everydayMeaningVi && (
                    <div className="rounded-xl border border-rose-200 bg-rose-50/70 px-3 py-2 text-xs text-rose-900">
                      <strong>Khác nghĩa đời thường:</strong> <em>"{item.everydayMeaningVi}"</em> →
                      trong IT là nghĩa kỹ thuật ở trên!
                    </div>
                  )}

                  <StressGuidePanel text={item.term} phonetic={item.phonetic} mode="term" compact />
                </div>

                <div className="rounded-xl bg-slate-50 p-3 text-xs space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-medium text-slate-800">{item.exampleEn}</p>
                    <button
                      type="button"
                      onClick={() => speakEnglish(item.exampleEn)}
                      className="shrink-0 font-semibold text-indigo-600 hover:underline"
                    >
                      Nghe
                    </button>
                  </div>
                  <p className="text-slate-500">{item.exampleVi}</p>
                  {item.memoryTip && (
                    <p className="pt-0.5 text-[11px] text-indigo-700 flex items-start gap-1">
                      <Sparkles className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                      <span>{item.memoryTip}</span>
                    </p>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
