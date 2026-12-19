/**
 * Smart progressive hint helpers for Flashcards, Quiz, Typing, and Match Game.
 * Reveals memory cues step-by-step without immediately spoiling the full answer.
 */

function escapeRegex(str) {
  return String(str || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Masks an English word/phrase into letter blanks for Typing Active Recall.
 * level 1: First letter of each word (e.g., "abide by" -> "a _ _ _ _   b _")
 * level 2: ~50% letters revealed (first + last + alternating)
 * level 3: ~75% letters revealed
 */
export function maskTermForTyping(term, level = 1) {
  const words = String(term || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  return words
    .map((word) => {
      const chars = [...word];
      const len = chars.length;
      if (len <= 1) return word;

      return chars
        .map((ch, idx) => {
          // Keep punctuation/hyphens/apostrophes visible
          if (!/[A-Za-z0-9]/.test(ch)) return ch;
          if (idx === 0) return ch;
          if (level >= 3) {
            return idx % 4 === 2 ? '_' : ch;
          }
          if (level === 2) {
            if (len >= 4 && idx === len - 1) return ch;
            return idx % 2 === 0 ? ch : '_';
          }
          // level 1
          return '_';
        })
        .join(' ');
    })
    .join('   ');
}

/**
 * Counts alphanumeric characters in the term for Typing length cues.
 */
export function countTermLetters(term) {
  const matches = String(term || '').match(/[A-Za-z0-9]/g);
  return matches ? matches.length : 0;
}

/**
 * Masks Vietnamese meaning to first-letter memory cues (Flashcards Level 3 hint)
 * e.g., "tuân thủ, chấp hành (điều khoản)" -> "t___ t__, c___ h___"
 */
export function maskVietnameseMeaning(meaningVi) {
  const cleaned = String(meaningVi || '')
    .replace(/\([^)]*\)/g, '')
    .trim();
  if (!cleaned) return '';

  const segments = cleaned.split(/[,;/]/).slice(0, 2);
  return segments
    .map((seg) =>
      seg
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .map((w) => {
          const chars = [...w];
          if (chars.length <= 1) return w;
          return chars[0] + '_'.repeat(Math.min(chars.length - 1, 3));
        })
        .join(' ')
    )
    .filter(Boolean)
    .join(', ');
}

/**
 * Hides the target English term inside an example sentence or collocation
 * so Typing / VI->EN Quiz hints provide context without leaking the answer.
 */
export function cloakTermInText(text, term) {
  const src = String(text || '').trim();
  const target = String(term || '').trim();
  if (!src || !target) return src;

  let cloaked = src.replace(new RegExp(escapeRegex(target), 'gi'), '_____');

  // Also cloak individual content words (>= 4 chars) and simple inflections (s/es/ed/ing)
  const parts = target
    .split(/[\s/-]+/)
    .map((p) => p.replace(/[^A-Za-z]/g, ''))
    .filter((p) => p.length >= 4);

  for (const part of parts) {
    const stem = part.length >= 5 && part.endsWith('e') ? part.slice(0, -1) : part;
    const pattern = new RegExp(`\\b${escapeRegex(stem)}[a-z]{0,4}\\b`, 'gi');
    cloaked = cloaked.replace(pattern, '_____');
  }

  return cloaked;
}

/**
 * Builds up to 3 progressive non-empty hint steps for Flashcard 3D Front Face.
 */
export function buildFlashcardHints(card) {
  if (!card) return [];
  const steps = [];

  if (card.collocation && card.collocation.trim()) {
    steps.push({
      id: 'collocation',
      label: 'Gợi ý 1 · Cụm hay đi kèm',
      text: card.collocation.trim(),
      speakText: card.collocation.trim()
    });
  }

  if (card.exampleEn && card.exampleEn.trim()) {
    steps.push({
      id: 'example',
      label: `Gợi ý ${steps.length + 1} · Ngữ cảnh câu ví dụ`,
      text: `“${card.exampleEn.trim()}”`,
      speakText: card.exampleEn.trim()
    });
  }

  const tipParts = [];
  if (card.memoryTip && card.memoryTip.trim()) {
    tipParts.push(card.memoryTip.trim());
  }
  const maskedVi = maskVietnameseMeaning(card.meaningVi);
  if (maskedVi) {
    tipParts.push(`Chữ cái đầu nghĩa Việt: ${maskedVi}`);
  }
  if (tipParts.length > 0) {
    steps.push({
      id: 'tip',
      label: `Gợi ý ${steps.length + 1} · Mẹo nhớ & chữ cái đầu`,
      text: tipParts.join(' · '),
      speakText: null
    });
  }

  return steps;
}
