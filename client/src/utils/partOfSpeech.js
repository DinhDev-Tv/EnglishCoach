/**
 * Part of Speech (Từ loại) normalization, Vietnamese labels, standard dictionary abbreviations,
 * and distinct color-coded badge styling for all Flashcards across the app.
 */

export const POS_SELECT_OPTIONS = [
  { value: 'noun', label: 'Danh từ (n. — noun)' },
  { value: 'noun phrase', label: 'Cụm danh từ (n. phr — noun phrase)' },
  { value: 'verb', label: 'Động từ (v. — verb)' },
  { value: 'verb phrase', label: 'Cụm động từ (v. phr — verb phrase)' },
  { value: 'phrasal verb', label: 'Cụm động từ (phrasal v. — phrasal verb)' },
  { value: 'adjective', label: 'Tính từ (adj. — adjective)' },
  { value: 'adjective phrase', label: 'Cụm tính từ (adj. phr — adjective phrase)' },
  { value: 'adverb', label: 'Trạng từ (adv. — adverb)' },
  { value: 'adverb phrase', label: 'Cụm trạng từ (adv. phr — adverb phrase)' },
  { value: 'preposition', label: 'Giới từ (prep. — preposition)' },
  { value: 'prepositional phrase', label: 'Cụm giới từ (prep. phr — prepositional phrase)' },
  { value: 'conjunction', label: 'Liên từ (conj. — conjunction)' },
  { value: 'pronoun', label: 'Đại từ (pron. — pronoun)' },
  { value: 'idiom', label: 'Thành ngữ (idiom)' },
  { value: 'collocation', label: 'Cụm cố định (collocation)' },
  { value: 'phrase', label: 'Cụm giao tiếp (phrase)' }
];

export const POS_GROUP_META = [
  { id: 'all', label: 'Mọi từ loại' },
  { id: 'noun', label: 'Danh từ (n.)' },
  { id: 'verb', label: 'Động từ (v.)' },
  { id: 'adjective', label: 'Tính từ (adj.)' },
  { id: 'adverb', label: 'Trạng từ (adv.)' },
  { id: 'preposition', label: 'Giới từ (prep.)' },
  { id: 'idiom', label: 'Thành ngữ (idiom)' },
  { id: 'phrase', label: 'Cụm giao tiếp' }
];

const POS_CATALOG = {
  noun: {
    group: 'noun',
    labelVi: 'Danh từ',
    abbr: 'n.',
    fullLabel: 'Danh từ (n.)',
    compactLabel: 'Danh từ · n.',
    cls: 'bg-blue-50 text-blue-700 border-blue-200'
  },
  'noun phrase': {
    group: 'noun',
    labelVi: 'Cụm danh từ',
    abbr: 'n. phr',
    fullLabel: 'Cụm danh từ (n. phr)',
    compactLabel: 'Cụm DT · n.',
    cls: 'bg-sky-50 text-sky-700 border-sky-200'
  },
  verb: {
    group: 'verb',
    labelVi: 'Động từ',
    abbr: 'v.',
    fullLabel: 'Động từ (v.)',
    compactLabel: 'Động từ · v.',
    cls: 'bg-emerald-50 text-emerald-700 border-emerald-200'
  },
  'verb phrase': {
    group: 'verb',
    labelVi: 'Cụm động từ',
    abbr: 'v. phr',
    fullLabel: 'Cụm động từ (v. phr)',
    compactLabel: 'Cụm ĐT · v.',
    cls: 'bg-teal-50 text-teal-700 border-teal-200'
  },
  'phrasal verb': {
    group: 'verb',
    labelVi: 'Cụm động từ',
    abbr: 'phrasal v.',
    fullLabel: 'Cụm động từ (phrasal v.)',
    compactLabel: 'Phrasal v.',
    cls: 'bg-teal-50 text-teal-800 border-teal-300'
  },
  adjective: {
    group: 'adjective',
    labelVi: 'Tính từ',
    abbr: 'adj.',
    fullLabel: 'Tính từ (adj.)',
    compactLabel: 'Tính từ · adj.',
    cls: 'bg-violet-50 text-violet-700 border-violet-200'
  },
  'adjective phrase': {
    group: 'adjective',
    labelVi: 'Cụm tính từ',
    abbr: 'adj. phr',
    fullLabel: 'Cụm tính từ (adj. phr)',
    compactLabel: 'Cụm TT · adj.',
    cls: 'bg-purple-50 text-purple-700 border-purple-200'
  },
  adverb: {
    group: 'adverb',
    labelVi: 'Trạng từ',
    abbr: 'adv.',
    fullLabel: 'Trạng từ (adv.)',
    compactLabel: 'Trạng từ · adv.',
    cls: 'bg-amber-50 text-amber-800 border-amber-300'
  },
  'adverb phrase': {
    group: 'adverb',
    labelVi: 'Cụm trạng từ',
    abbr: 'adv. phr',
    fullLabel: 'Cụm trạng từ (adv. phr)',
    compactLabel: 'Cụm TrT · adv.',
    cls: 'bg-orange-50 text-orange-800 border-orange-200'
  },
  preposition: {
    group: 'preposition',
    labelVi: 'Giới từ',
    abbr: 'prep.',
    fullLabel: 'Giới từ (prep.)',
    compactLabel: 'Giới từ · prep.',
    cls: 'bg-cyan-50 text-cyan-800 border-cyan-200'
  },
  'prepositional phrase': {
    group: 'preposition',
    labelVi: 'Cụm giới từ',
    abbr: 'prep. phr',
    fullLabel: 'Cụm giới từ (prep. phr)',
    compactLabel: 'Cụm GT · prep.',
    cls: 'bg-cyan-50 text-cyan-800 border-cyan-300'
  },
  conjunction: {
    group: 'phrase',
    labelVi: 'Liên từ',
    abbr: 'conj.',
    fullLabel: 'Liên từ (conj.)',
    compactLabel: 'Liên từ · conj.',
    cls: 'bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200'
  },
  pronoun: {
    group: 'noun',
    labelVi: 'Đại từ',
    abbr: 'pron.',
    fullLabel: 'Đại từ (pron.)',
    compactLabel: 'Đại từ · pron.',
    cls: 'bg-indigo-50 text-indigo-700 border-indigo-200'
  },
  idiom: {
    group: 'idiom',
    labelVi: 'Thành ngữ',
    abbr: 'idiom',
    fullLabel: 'Thành ngữ (idiom)',
    compactLabel: 'Thành ngữ',
    cls: 'bg-rose-50 text-rose-700 border-rose-200'
  },
  collocation: {
    group: 'phrase',
    labelVi: 'Cụm cố định',
    abbr: 'colloc.',
    fullLabel: 'Cụm cố định (colloc.)',
    compactLabel: 'Cụm cố định',
    cls: 'bg-indigo-50 text-indigo-700 border-indigo-200'
  },
  phrase: {
    group: 'phrase',
    labelVi: 'Cụm giao tiếp',
    abbr: 'phrase',
    fullLabel: 'Cụm giao tiếp (phrase)',
    compactLabel: 'Cụm từ',
    cls: 'bg-indigo-50 text-indigo-700 border-indigo-200'
  }
};

export function getPartOfSpeechMeta(rawValue) {
  const normalized = String(rawValue || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');

  if (!normalized) {
    return POS_CATALOG.phrase;
  }

  if (POS_CATALOG[normalized]) {
    return POS_CATALOG[normalized];
  }

  // Handle common shorthand / hybrid inputs (e.g. "n", "n.", "v", "adj", "adv", "prep", "noun/verb")
  if (/^(n\.?|danh từ)$/.test(normalized)) return POS_CATALOG.noun;
  if (/^(v\.?|động từ)$/.test(normalized)) return POS_CATALOG.verb;
  if (/^(adj\.?|tính từ)$/.test(normalized)) return POS_CATALOG.adjective;
  if (/^(adv\.?|trạng từ)$/.test(normalized)) return POS_CATALOG.adverb;
  if (/^(prep\.?|giới từ)$/.test(normalized)) return POS_CATALOG.preposition;
  if (/^(conj\.?|liên từ)$/.test(normalized)) return POS_CATALOG.conjunction;
  if (/^(pron\.?|đại từ)$/.test(normalized)) return POS_CATALOG.pronoun;

  if (normalized.includes('phrasal')) return POS_CATALOG['phrasal verb'];
  if (normalized.includes('idiom')) return POS_CATALOG.idiom;
  if (normalized.includes('noun') && normalized.includes('phrase')) return POS_CATALOG['noun phrase'];
  if (normalized.includes('verb') && normalized.includes('phrase')) return POS_CATALOG['verb phrase'];
  if (normalized.includes('adj') && normalized.includes('phrase')) return POS_CATALOG['adjective phrase'];
  if (normalized.includes('adv') && normalized.includes('phrase')) return POS_CATALOG['adverb phrase'];
  if (normalized.includes('prep') && normalized.includes('phrase')) return POS_CATALOG['prepositional phrase'];
  if (normalized.includes('noun')) return POS_CATALOG.noun;
  if (normalized.includes('verb')) return POS_CATALOG.verb;
  if (normalized.includes('adj')) return POS_CATALOG.adjective;
  if (normalized.includes('adv')) return POS_CATALOG.adverb;
  if (normalized.includes('prep')) return POS_CATALOG.preposition;
  if (normalized.includes('conj')) return POS_CATALOG.conjunction;
  if (normalized.includes('colloc')) return POS_CATALOG.collocation;

  return {
    group: 'phrase',
    labelVi: rawValue.trim(),
    abbr: rawValue.trim(),
    fullLabel: rawValue.trim(),
    compactLabel: rawValue.trim(),
    cls: 'bg-slate-100 text-slate-700 border-slate-200'
  };
}
