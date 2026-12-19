import { useMemo, useState } from 'react';
import { AudioLines, BookOpen, Search, Sparkles, Volume2 } from 'lucide-react';
import { analyzeTextStress, FIVE_GOLDEN_STRESS_RULES } from '../utils/stressGuide';
import { speakEnglish, speakSlow } from '../utils/speech';

function StressWordChip({ word, compact = false }) {
  const isStressedWord = word.isContentWord;

  if (!isStressedWord) {
    return (
      <button
        type="button"
        onClick={() => speakSlow(word.clean)}
        title={`Từ chức năng "${word.clean}": đọc nhẹ và lướt nhanh (bấm để nghe)`}
        className={`group inline-flex flex-col items-center rounded-xl border border-slate-200/80 bg-white/70 ${
          compact ? 'px-2 py-1' : 'px-2.5 py-1.5'
        } text-slate-500 hover:border-slate-300 hover:text-slate-700 transition`}
      >
        <span className="text-[9px] leading-none text-slate-300 tracking-widest mb-0.5">•</span>
        <span className={`${compact ? 'text-[11px]' : 'text-xs'} font-medium leading-tight`}>
          {word.raw}
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => speakSlow(word.clean)}
      title={
        word.ruleVi
          ? `${word.ruleVi} (Bấm để nghe chậm)`
          : `Nhấn rõ "${word.raw}" khi nói (bấm để nghe chậm)`
      }
      className={`group inline-flex flex-col items-center rounded-xl border ${
        word.isParticleStress
          ? 'border-amber-300 bg-amber-50/90 hover:bg-amber-100/80'
          : 'border-indigo-200 bg-white hover:border-indigo-400 hover:bg-indigo-50/60'
      } ${compact ? 'px-2 py-1' : 'px-3 py-1.5'} shadow-2xs transition`}
    >
      <span className="flex items-center gap-1 leading-none mb-0.5">
        {word.syllables.map((_, i) => (
          <span
            key={i}
            className={
              i === word.stressIndex
                ? 'text-[10px] text-rose-600 leading-none'
                : 'text-[9px] text-slate-300 leading-none'
            }
          >
            {i === word.stressIndex ? '●' : '•'}
          </span>
        ))}
      </span>
      <span className={`flex items-baseline gap-0.5 ${compact ? 'text-xs' : 'text-sm'} leading-tight`}>
        {word.syllables.map((syl, i) => {
          const stressed = i === word.stressIndex;
          return (
            <span key={`${syl}-${i}`} className="inline-flex items-baseline">
              {i > 0 && <span className="mx-0.5 text-[10px] font-normal text-slate-300">·</span>}
              <span
                className={
                  stressed
                    ? word.isParticleStress
                      ? 'font-extrabold uppercase text-amber-800'
                      : 'font-extrabold uppercase text-indigo-700'
                    : 'font-medium text-slate-600'
                }
              >
                {stressed ? syl.toUpperCase() : syl}
              </span>
            </span>
          );
        })}
      </span>
    </button>
  );
}

function StressMapBlock({ analysis, compact = false }) {
  if (!analysis || analysis.words.length === 0) return null;

  return (
    <div className="flex flex-wrap items-end gap-1.5">
      {analysis.words.map((w, idx) => (
        <StressWordChip key={`${w.clean}-${idx}`} word={w} compact={compact} />
      ))}
    </div>
  );
}

export default function StressGuidePanel({
  text = '',
  phonetic = '',
  mode = 'term',
  compact = false
}) {
  const [activeTab, setActiveTab] = useState('current'); // 'current' | 'rules' | 'lookup'
  const [lookupInput, setLookupInput] = useState('procrastinate');

  const analysis = useMemo(() => analyzeTextStress(text, phonetic, mode), [text, phonetic, mode]);
  const lookupAnalysis = useMemo(
    () => analyzeTextStress(lookupInput, '', lookupInput.trim().includes(' ') ? 'sentence' : 'term'),
    [lookupInput]
  );

  if (compact) {
    if (!text) return null;
    const firstTip = analysis.tipsVi[0];
    return (
      <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-2.5 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-900">
            <AudioLines className="h-3.5 w-3.5 text-indigo-600" />
            Trọng âm &amp; Nhịp đọc (bấm từng từ để nghe)
          </span>
          <span className="text-[10px] font-medium text-slate-500">
            <span className="text-rose-600 font-bold">●</span> nhấn mạnh ·{' '}
            <span className="text-slate-400">•</span> đọc nhẹ
          </span>
        </div>

        <StressMapBlock analysis={analysis} compact />

        {firstTip && (
          <div className="text-[11px] text-indigo-900/90 leading-snug">
            <strong>{firstTip.formatted}:</strong> {firstTip.text}
          </div>
        )}
      </div>
    );
  }

  function speakStressedBeatOnly() {
    const beat = analysis.stressedWords.map((w) => w.clean).join(', ');
    if (beat) {
      speakEnglish(beat, 0.78);
    }
  }

  return (
    <div className="rounded-2xl border border-indigo-200/80 bg-gradient-to-br from-indigo-50/60 via-white to-rose-50/40 p-4 space-y-3">
      {/* Header + 3 Mini-Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-600 text-white">
            <AudioLines className="h-4 w-4" />
          </span>
          <div>
            <h3 className="text-xs sm:text-sm font-extrabold text-slate-900">
              Hướng dẫn đọc Trọng âm
            </h3>
            <p className="text-[11px] text-slate-500">
              Đọc chuẩn âm nhấn là chìa khóa kéo điểm nói lên 80%+
            </p>
          </div>
        </div>

        <div className="flex rounded-xl bg-slate-100 p-0.5 text-[11px] font-bold">
          {[
            { id: 'current', label: 'Thẻ này' },
            { id: 'rules', label: '5 Quy tắc vàng' },
            { id: 'lookup', label: 'Tra trọng âm' }
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`rounded-lg px-2.5 py-1 transition ${
                activeTab === t.id
                  ? 'bg-white text-indigo-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: Current Card / Sentence Stress Map */}
      {activeTab === 'current' && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600">
            <div className="flex flex-wrap items-center gap-3">
              <span>
                <span className="text-rose-600 font-bold">● CHỮ HOA</span> = Đọc TO · CAO · DÀI
              </span>
              <span>
                <span className="text-slate-400 font-bold">• chữ nhỏ</span> = Đọc nhẹ · lướt ngắn (/ə/)
              </span>
            </div>
          </div>

          <StressMapBlock analysis={analysis} />

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => speakSlow(text)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-white px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-50"
            >
              <Volume2 className="h-3.5 w-3.5" /> Nghe chậm tách nhịp (0.65x)
            </button>
            {analysis.stressedWords.length > 1 && (
              <button
                type="button"
                onClick={speakStressedBeatOnly}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                title="Chỉ nghe các từ mang trọng âm câu để bắt đúng nhịp điệu tiếng Anh"
              >
                <Sparkles className="h-3.5 w-3.5" /> Chỉ nghe các từ nhấn
              </button>
            )}
          </div>

          {(analysis.tipsVi.length > 0 || mode === 'sentence') && (
            <div className="rounded-xl border border-slate-200/80 bg-white/90 p-3 text-xs text-slate-700 space-y-1.5">
              <div className="font-bold text-slate-900 flex items-center gap-1.5">
                <BookOpen className="h-3.5 w-3.5 text-indigo-600" />
                Chi tiết quy tắc áp dụng:
              </div>
              {analysis.tipsVi.map((tip) => (
                <div key={tip.word} className="leading-relaxed">
                  • <strong className="text-indigo-700">{tip.formatted}:</strong> {tip.text}
                </div>
              ))}
              {mode === 'sentence' && (
                <div className="leading-relaxed text-slate-600">
                  • <strong>Nhịp điệu câu:</strong> Chỉ giữ âm lượng &amp; độ dài ở các thẻ viền xanh/cam; các từ viền xám nhạt (a, the, to, is, I&apos;m, in...) lướt nhẹ nhanh bằng 1/3 thời lượng.
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: 5 Golden Stress Rules */}
      {activeTab === 'rules' && (
        <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
          {FIVE_GOLDEN_STRESS_RULES.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-slate-200 bg-white p-3 space-y-1.5 text-xs"
            >
              <div className="font-bold text-indigo-800">{item.title}</div>
              <p className="text-slate-600 leading-relaxed">{item.rule}</p>
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {item.examples.map((ex) => (
                  <button
                    key={ex.label}
                    type="button"
                    onClick={() => speakSlow(ex.speak)}
                    className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50/70 px-2 py-1 text-[11px] font-semibold text-indigo-800 hover:bg-indigo-100"
                  >
                    <Volume2 className="h-3 w-3" />
                    {ex.label}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 3: Interactive Stress Lookup */}
      {activeTab === 'lookup' && (
        <div className="space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={lookupInput}
              onChange={(e) => setLookupInput(e.target.value)}
              placeholder="Nhập từ hoặc câu tiếng Anh bất kỳ (vd: procrastinate, comfortable)..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs sm:text-sm font-medium text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {['procrastinate', 'notifications', 'comfortable', "I'm on a tight budget!"].map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => setLookupInput(sample)}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:border-indigo-300 hover:text-indigo-700"
              >
                {sample}
              </button>
            ))}
          </div>

          {lookupInput.trim() && (
            <div className="rounded-xl border border-slate-200 bg-white p-3 space-y-2.5">
              <StressMapBlock analysis={lookupAnalysis} />
              {lookupAnalysis.tipsVi.length > 0 && (
                <div className="space-y-1 text-xs text-slate-700 border-t border-slate-100 pt-2">
                  {lookupAnalysis.tipsVi.map((tip) => (
                    <div key={tip.word}>
                      • <strong className="text-indigo-700">{tip.formatted}:</strong> {tip.text}
                    </div>
                  ))}
                </div>
              )}
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => speakEnglish(lookupInput)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Volume2 className="h-3.5 w-3.5" /> Nghe 1.0x
                </button>
                <button
                  type="button"
                  onClick={() => speakSlow(lookupInput)}
                  className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                >
                  <Volume2 className="h-3.5 w-3.5" /> Nghe chậm 0.65x
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
