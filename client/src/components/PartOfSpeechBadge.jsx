import { getPartOfSpeechMeta } from '../utils/partOfSpeech';

export default function PartOfSpeechBadge({ value, compact = false, className = '' }) {
  const meta = getPartOfSpeechMeta(value);
  return (
    <span
      title={`Từ loại: ${meta.fullLabel}`}
      className={`inline-flex items-center rounded-full border font-extrabold whitespace-nowrap ${
        compact ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-0.5 text-[11px]'
      } ${meta.cls} ${className}`}
    >
      {compact ? meta.compactLabel : meta.fullLabel}
    </span>
  );
}
