const CONTRACTIONS = [
  [/\bhow's\b/g, 'how is'],
  [/\bwhat's\b/g, 'what is'],
  [/\bwhere's\b/g, 'where is'],
  [/\bthat's\b/g, 'that is'],
  [/\bit's\b/g, 'it is'],
  [/\bhe's\b/g, 'he is'],
  [/\bshe's\b/g, 'she is'],
  [/\bi'm\b/g, 'i am'],
  [/\byou're\b/g, 'you are'],
  [/\bwe're\b/g, 'we are'],
  [/\bthey're\b/g, 'they are'],
  [/\bi've\b/g, 'i have'],
  [/\byou've\b/g, 'you have'],
  [/\bwe've\b/g, 'we have'],
  [/\bthey've\b/g, 'they have'],
  [/\bi'll\b/g, 'i will'],
  [/\byou'll\b/g, 'you will'],
  [/\bwe'll\b/g, 'we will'],
  [/\bthey'll\b/g, 'they will'],
  [/\bi'd\b/g, 'i would'],
  [/\blet's\b/g, 'let us'],
  [/\bdon't\b/g, 'do not'],
  [/\bdoesn't\b/g, 'does not'],
  [/\bdidn't\b/g, 'did not'],
  [/\bcan't\b/g, 'cannot'],
  [/\bwon't\b/g, 'will not'],
  [/\bisn't\b/g, 'is not'],
  [/\baren't\b/g, 'are not'],
  [/\bhaven't\b/g, 'have not'],
  [/\bhasn't\b/g, 'has not']
];

export function normalizeText(text) {
  let out = String(text || '')
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/\.\.\./g, ' ');

  for (const [pattern, replacement] of CONTRACTIONS) {
    out = out.replace(pattern, replacement);
  }

  return out
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function levenshtein(a, b) {
  const s = String(a || '');
  const t = String(b || '');
  const m = s.length;
  const n = t.length;
  if (m === 0) return n;
  if (n === 0) return m;

  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i += 1) dp[i][0] = i;
  for (let j = 0; j <= n; j += 1) dp[0][j] = j;

  for (let i = 1; i <= m; i += 1) {
    for (let j = 1; j <= n; j += 1) {
      const cost = s[i - 1] === t[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

export function phoneticSkeleton(word) {
  return String(word || '')
    .toLowerCase()
    .replace(/ph/g, 'f')
    .replace(/ck/g, 'k')
    .replace(/qu/g, 'kw')
    .replace(/c([ei])/g, 's$1')
    .replace(/c/g, 'k')
    .replace(/([a-z])\1+/g, '$1')
    .replace(/[aeiou]/g, (ch, idx) => (idx === 0 ? ch : ''));
}

function wordSimilarity(expected, spoken) {
  if (!expected || !spoken) return 0;
  if (expected === spoken) return 1;

  const maxLen = Math.max(expected.length, spoken.length);
  const dist = levenshtein(expected, spoken);
  const rawSim = Math.max(0, 1 - dist / maxLen);

  const skelA = phoneticSkeleton(expected);
  const skelB = phoneticSkeleton(spoken);
  const skelMax = Math.max(skelA.length, skelB.length, 1);
  const skelSim = Math.max(0, 1 - levenshtein(skelA, skelB) / skelMax);

  return Math.max(rawSim, skelSim * 0.88);
}

function scoreSingleTranscript(targetText, transcript) {
  const isOpenTemplate = /\.\.\./.test(String(targetText || ''));
  const expectedWords = normalizeText(targetText).split(' ').filter(Boolean);
  const spokenWords = normalizeText(transcript).split(' ').filter(Boolean);

  if (expectedWords.length === 0) {
    return {
      score: 0,
      wordResults: [],
      weakWords: [],
      transcript
    };
  }

  // Align each expected word greedily with nearby spoken words
  let spokenCursor = 0;
  const wordResults = expectedWords.map((expWord, expIdx) => {
    let bestSim = 0;
    let bestWord = '';
    let bestPos = -1;

    const windowEnd = Math.min(spokenWords.length, spokenCursor + 3);
    for (let j = Math.max(0, spokenCursor - 1); j < windowEnd; j += 1) {
      const sim = wordSimilarity(expWord, spokenWords[j]);
      if (sim > bestSim) {
        bestSim = sim;
        bestWord = spokenWords[j];
        bestPos = j;
      }
    }

    // Fallback global scan if nothing matched closely in local window
    if (bestSim < 0.55) {
      for (let j = 0; j < spokenWords.length; j += 1) {
        const sim = wordSimilarity(expWord, spokenWords[j]);
        if (sim > bestSim) {
          bestSim = sim;
          bestWord = spokenWords[j];
          bestPos = j;
        }
      }
    }

    if (bestPos >= spokenCursor && bestSim >= 0.55) {
      spokenCursor = bestPos + 1;
    } else if (expIdx < spokenWords.length) {
      spokenCursor = Math.max(spokenCursor, expIdx + 1);
    }

    let status = 'missed';
    if (bestSim >= 0.85) status = 'good';
    else if (bestSim >= 0.55) status = 'close';

    return {
      word: expWord,
      matchedWord: bestWord,
      similarity: Number(bestSim.toFixed(2)),
      status
    };
  });

  const sumSim = wordResults.reduce((acc, w) => acc + w.similarity, 0);
  let score = Math.round((sumSim / expectedWords.length) * 100);

  // Small length penalty only when user spoke much shorter or way too many unrelated words (unless open template "...")
  if (!isOpenTemplate && spokenWords.length > expectedWords.length + 2) {
    score = Math.max(0, score - (spokenWords.length - expectedWords.length - 2) * 4);
  }

  const weakWords = wordResults.filter((w) => w.status !== 'good').map((w) => w.word);

  return {
    score: Math.max(0, Math.min(100, score)),
    wordResults,
    weakWords,
    transcript
  };
}

export function getPhonemePreviewTips(text, ipa = '') {
  const tips = [];
  const lower = String(text || '').toLowerCase();
  const ipaStr = String(ipa || '');

  if (ipaStr.includes('θ') || ipaStr.includes('ð') || /\b\w*th\w*\b/.test(lower)) {
    tips.push('Âm "th" (/θ/, /ð/): đặt nhẹ đầu lưỡi giữa hai hàm răng và thổi hơi, không đọc thành "t" hay "d".');
  }
  if (ipaStr.includes('ʃ') || /\b\w*sh\w*\b/.test(lower)) {
    tips.push('Âm "sh" (/ʃ/): chu môi nhẹ và đẩy luồng hơi mạnh như tiếng suỵt, khác âm "s" nhẹ.');
  }
  if (ipaStr.includes('tʃ') || /\b\w*ch\w*\b/.test(lower)) {
    tips.push('Âm "ch" (/tʃ/): bật hơi rõ đầu lưỡi, tránh đọc nhẹ thành "ch" tiếng Việt.');
  }
  if (/\b[a-z]{2,}(t|d|k|p|s|z|f|v)\b/.test(lower)) {
    tips.push('Chú ý bật rõ âm đuôi (ending sounds: -t, -d, -s, -k, -p) để máy nhận diện chuẩn.');
  }
  if (/\b(br|gr|tr|st|sl|sp|cl|pl)[a-z]+\b/.test(lower)) {
    tips.push('Cụm phụ âm đầu (như br-, gr-, st-): lướt nhanh liền hai phụ âm, không chèn thêm âm "ơ" ở giữa.');
  }

  return tips.slice(0, 2);
}

function buildFeedbackTips(weakWords, ipa = '', targetText = '') {
  const tips = [];
  const focusText = weakWords.length > 0 ? weakWords.join(' ') : String(targetText || '').toLowerCase();
  const preview = getPhonemePreviewTips(focusText, ipa);

  if (weakWords.length > 0) {
    tips.push(`Tập trung đọc chậm lại từ: ${weakWords.map((w) => `"${w}"`).join(', ')} (bấm vào từng từ màu cam/đỏ để nghe mẫu chậm).`);
  }
  for (const t of preview) {
    if (!tips.includes(t)) tips.push(t);
  }
  if (tips.length === 0) {
    tips.push('Phát âm rất rõ ràng và tự nhiên! Hãy thử đọc lại ở tốc độ giao tiếp bình thường hoặc chuyển sang đọc cả câu ví dụ.');
  }
  return tips.slice(0, 3);
}

export function evaluatePronunciation(targetText, alternatives, ipa = '') {
  const candidates = Array.isArray(alternatives)
    ? alternatives
        .map((a) => (typeof a === 'string' ? a : a?.transcript || ''))
        .filter(Boolean)
    : [String(alternatives || '')].filter(Boolean);

  if (candidates.length === 0) {
    const emptyWords = normalizeText(targetText)
      .split(' ')
      .filter(Boolean)
      .map((word) => ({ word, matchedWord: '', similarity: 0, status: 'missed' }));
    return {
      score: 0,
      verdict: 'retry',
      verdictVi: 'Chưa nghe rõ giọng nói',
      bestTranscript: '',
      wordResults: emptyWords,
      weakWords: emptyWords.map((w) => w.word),
      tips: ['Hãy đưa micro lại gần hơn và đọc to, rõ từng cụm từ nhé.']
    };
  }

  let best = null;
  for (const cand of candidates) {
    const evaluated = scoreSingleTranscript(targetText, cand);
    if (!best || evaluated.score > best.score) {
      best = evaluated;
    }
  }

  let verdict = 'retry';
  let verdictVi = 'Cần chỉnh lại một vài âm';
  if (best.score >= 90) {
    verdict = 'excellent';
    verdictVi = 'Phát âm rất chuẩn!';
  } else if (best.score >= 75) {
    verdict = 'good';
    verdictVi = 'Khá tốt, chỉnh nhẹ để mượt hơn';
  }

  return {
    score: best.score,
    verdict,
    verdictVi,
    bestTranscript: best.transcript,
    wordResults: best.wordResults,
    weakWords: best.weakWords,
    tips: buildFeedbackTips(best.weakWords, ipa, targetText)
  };
}
