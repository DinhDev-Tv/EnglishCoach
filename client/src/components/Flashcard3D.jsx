import { CheckCircle2, Lightbulb, RotateCw, Volume2 } from 'lucide-react';
import { buildFlashcardHints } from '../utils/cardHints';
import { speakEnglish, speakSlow } from '../utils/speech';
import PartOfSpeechBadge from './PartOfSpeechBadge';

export default function Flashcard3D({
  card,
  flipped,
  hintLevel = 0,
  speakingScore = null,
  onNextHint,
  onFlip
}) {
  if (!card) return null;

  const hintSteps = buildFlashcardHints(card);
  const visibleHints = hintSteps.slice(0, hintLevel);
  const hasMoreHints = hintLevel < hintSteps.length;

  return (
    <div className="perspective-1000 w-full">
      <div
        onClick={onFlip}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter') onFlip();
        }}
        className={`preserve-3d relative min-h-[420px] sm:min-h-[370px] w-full cursor-pointer transition-transform duration-500 ${
          flipped ? 'rotate-y-180' : ''
        }`}
      >
        {/* Front Face */}
        <div
          className={`backface-hidden absolute inset-0 flex flex-col justify-between overflow-y-auto rounded-3xl border-2 border-[#F0D5CB] bg-white p-4 sm:p-7 shadow-[0_6px_0_#F0D5CB] ${
            flipped ? 'pointer-events-none' : 'pointer-events-auto'
          }`}
        >
          <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-[#B83B00] via-[#0F766E] to-[#005DA8]" />

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex flex-wrap items-center gap-2">
              <PartOfSpeechBadge value={card.partOfSpeech} />
              {card.deckTitle && (
                <span className="hidden sm:inline rounded-full bg-[#FFF1EC] border border-[#F0D5CB] px-3 py-1 text-xs font-semibold text-[#5A4138] max-w-[180px] truncate">
                  {card.deckTitle}
                </span>
              )}
              {speakingScore !== null && speakingScore !== undefined && (
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${
                    speakingScore >= 80
                      ? 'bg-[#CCFBF1] text-[#0F766E]'
                      : 'bg-[#FEF3C7] text-[#92400E]'
                  }`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Phát âm {speakingScore}%
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  speakEnglish(card.term);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#F0D5CB] bg-white px-3 py-1.5 text-xs font-bold text-[#261813] hover:bg-[#FFEDE7] hover:border-[#FFB599] hover:text-[#8F2E00] transition"
                title="Nghe phát âm (Phím S)"
              >
                <Volume2 className="h-3.5 w-3.5 text-[#B83B00]" />
                Nghe
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  speakSlow(card.term);
                }}
                className="inline-flex items-center gap-1 rounded-xl border-2 border-[#F0D5CB] bg-[#FFF8F6] px-2.5 py-1.5 text-xs font-bold text-[#5A4138] hover:bg-[#FEF3C7] hover:border-[#FCD34D] hover:text-[#92400E] transition"
                title="Nghe chậm 0.7x (Phím D)"
              >
                Chậm
              </button>
            </div>
          </div>

          <div className="my-auto text-center py-4 sm:py-6">
            <h2 className="font-headline text-2xl sm:text-4xl font-extrabold tracking-tight text-[#261813] break-words">
              {card.term}
            </h2>
            {card.phonetic && (
              <p className="mt-2.5 inline-block rounded-xl bg-[#FFF1EC] border border-[#F0D5CB] px-3 py-1 font-mono text-sm font-medium text-[#5A4138]">
                {card.phonetic}
              </p>
            )}

            {hintSteps.length > 0 && (
              <div className="mt-4 space-y-2.5 max-w-md mx-auto">
                {visibleHints.length > 0 && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="rounded-2xl bg-[#FFF1EC] border-2 border-[#F0D5CB] p-2.5 space-y-2 text-left"
                  >
                    {visibleHints.map((step, sIdx) => (
                      <div
                        key={step.id}
                        className="rounded-xl bg-white border border-[#F0D5CB] px-3 py-2 text-xs text-[#261813] flex items-start justify-between gap-2 shadow-2xs"
                      >
                        <div className="min-w-0">
                          <span
                            className={`block text-[10px] font-black uppercase tracking-wider ${
                              sIdx === 0
                                ? 'text-[#0F766E]'
                                : sIdx === 1
                                ? 'text-[#005DA8]'
                                : 'text-[#B83B00]'
                            }`}
                          >
                            {step.label}
                          </span>
                          <span className="font-semibold leading-snug break-words">{step.text}</span>
                        </div>
                        {step.speakText && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              speakEnglish(step.speakText);
                            }}
                            className="rounded-full border border-[#FFB599] bg-[#FFEDE7] p-1.5 text-[#B83B00] hover:bg-[#B83B00] hover:text-white shrink-0 transition"
                            title="Nghe gợi ý"
                          >
                            <Volume2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {hasMoreHints ? (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onNextHint?.();
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#FCD34D] bg-[#FEF3C7] px-3.5 py-2 text-xs font-extrabold text-[#92400E] shadow-[0_2px_0_#FCD34D] hover:bg-[#FDE68A]/75 active:translate-y-[1px] transition"
                    title="Phím tắt H"
                  >
                    <Lightbulb className="h-3.5 w-3.5 text-[#D97706]" />
                    <span>
                      {hintLevel === 0
                        ? `Quên từ này? Xem gợi ý (1/${hintSteps.length})`
                        : `Xem thêm gợi ý (${hintLevel + 1}/${hintSteps.length})`}
                    </span>
                  </button>
                ) : (
                  <p className="text-[11px] font-bold text-[#92400E]">
                    Đã mở đủ {hintSteps.length}/{hintSteps.length} gợi ý — Chạm thẻ để xem đáp án đầy đủ
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center justify-center gap-2 text-xs font-medium text-[#8E7166]">
            <RotateCw className="h-3.5 w-3.5" />
            <span>Nhấn vào thẻ hoặc phím Space để lật xem nghĩa · Bấm bên phải để kiểm tra phát âm</span>
          </div>
        </div>

        {/* Back Face */}
        <div
          className={`backface-hidden rotate-y-180 absolute inset-0 flex flex-col justify-between overflow-y-auto rounded-3xl border-2 border-[#FFB599] bg-gradient-to-br from-white via-[#FFF8F6] to-[#FFEDE7]/55 p-4 sm:p-7 shadow-[0_6px_0_#FFB599] ${
            flipped ? 'pointer-events-auto' : 'pointer-events-none'
          }`}
        >
          <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-[#0F766E] to-[#B83B00]" />

          <div className="flex items-start justify-between gap-3 pt-1">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-black uppercase tracking-wider text-[#B83B00]">
                  Nghĩa &amp; Ngữ cảnh
                </span>
                <PartOfSpeechBadge value={card.partOfSpeech} compact />
              </div>
              <h3 className="font-headline text-xl sm:text-2xl font-extrabold text-[#261813] mt-1">
                {card.meaningVi}
              </h3>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  speakEnglish(card.exampleEn || card.term);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white border-2 border-[#F0D5CB] px-3 py-1.5 text-xs font-bold text-[#261813] hover:border-[#FFB599] hover:text-[#8F2E00] transition"
              >
                <Volume2 className="h-3.5 w-3.5 text-[#B83B00]" />
                Đọc câu mẫu
              </button>
            </div>
          </div>

          <div className="my-auto space-y-3 py-3">
            {card.collocation && (
              <div className="rounded-xl bg-[#CCFBF1]/55 border border-[#0F766E]/25 px-3.5 py-2 text-sm">
                <span className="font-bold text-[#0F766E]">Collocation: </span>
                <span className="font-semibold text-[#261813]">{card.collocation}</span>
              </div>
            )}

            {card.exampleEn && (
              <div className="rounded-xl bg-white border-2 border-[#F0D5CB] px-4 py-3">
                <p className="text-sm font-semibold text-[#261813]">“{card.exampleEn}”</p>
                {card.exampleVi && (
                  <p className="mt-1 text-xs font-medium text-[#5A4138]">→ {card.exampleVi}</p>
                )}
              </div>
            )}

            {card.memoryTip && (
              <div className="flex items-start gap-2 rounded-xl bg-[#FEF3C7]/75 border border-[#FCD34D] px-3.5 py-2.5 text-xs text-[#92400E]">
                <Lightbulb className="h-4 w-4 shrink-0 text-[#D97706] mt-0.5" />
                <span>
                  <strong>Mẹo nhớ:</strong> {card.memoryTip}
                </span>
              </div>
            )}
          </div>

          <div className="text-center text-xs font-semibold text-[#8E7166]">
            Chọn mức độ nhớ bên dưới (hoặc bấm phím 1 – 4)
          </div>
        </div>
      </div>
    </div>
  );
}
