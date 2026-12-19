import { GoogleGenAI } from '@google/genai';
import { config } from '../config.js';
import { IT_DOCUMENTS_SEED, IT_GLOSSARY_SEED } from '../db/itEnglishSeed.js';
import { logError } from '../utils/logger.js';

const COMBINED_IT_TERMS = (() => {
  const byLower = new Map();
  for (const item of IT_GLOSSARY_SEED) {
    byLower.set(item.term.toLowerCase(), {
      term: item.term,
      phonetic: item.phonetic || '',
      partOfSpeech: item.partOfSpeech || 'term',
      meaningVi: item.meaningVi,
      falseFriendNoteVi: item.isFalseFriend ? `Dễ nhầm nghĩa đời thường (${item.everydayMeaningVi})` : '',
      exampleEn: item.exampleEn || '',
      exampleVi: item.exampleVi || '',
      memoryTip: item.memoryTip || ''
    });
  }
  for (const doc of IT_DOCUMENTS_SEED) {
    for (const t of doc.terms || []) {
      const key = String(t.term || '').toLowerCase();
      if (!key || byLower.has(key)) continue;
      byLower.set(key, {
        term: t.term,
        phonetic: t.phonetic || '',
        partOfSpeech: t.partOfSpeech || 'term',
        meaningVi: t.meaningVi,
        falseFriendNoteVi: t.falseFriendNoteVi || '',
        exampleEn: t.exampleEn || '',
        exampleVi: t.exampleVi || '',
        memoryTip: t.memoryTip || ''
      });
    }
  }

  // Helpful extra common doc markers
  const extras = [
    {
      term: 'AbortController',
      phonetic: '/əˈbɔːrt kənˈtrəʊlər/',
      partOfSpeech: 'API / class',
      meaningVi: 'đối tượng trình duyệt/Node.js dùng để hủy các yêu cầu fetch đang chờ',
      falseFriendNoteVi: '',
      exampleEn: 'Pass controller.signal to fetch so outdated requests cancel cleanly.',
      exampleVi: 'Truyền controller.signal vào fetch để hủy gọn các request đã lỗi thời.',
      memoryTip: 'a-BORT (hủy bỏ ngang chừng) + con-TROL-ler.'
    },
    {
      term: 'cleanup function',
      phonetic: '/ˈkliːnʌp ˈfʌŋkʃən/',
      partOfSpeech: 'noun phrase',
      meaningVi: 'hàm dọn dẹp chạy trước khi component gỡ khỏi DOM hoặc trước lần effect kế tiếp',
      falseFriendNoteVi: '',
      exampleEn: 'Always clear timers and abort fetches inside the useEffect cleanup function.',
      exampleVi: 'Luôn hủy timer và ngắt fetch bên trong hàm dọn dẹp của useEffect.',
      memoryTip: 'Return () => { ... } chính là cleanup function.'
    },
    {
      term: 'immutable',
      phonetic: '/ɪˈmjuːtəbl/',
      partOfSpeech: 'adjective',
      meaningVi: 'bất biến (không sửa trực tiếp biến/mảng gốc mà tạo bản sao mới)',
      falseFriendNoteVi: '',
      exampleEn: 'React detects changes reliably when state objects remain immutable.',
      exampleVi: 'React nhận diện thay đổi chính xác khi các object state giữ tính bất biến.',
      memoryTip: 'im-MU-ta-ble (nhấn âm 2): không thể bị biến đổi (mutate).'
    },
    {
      term: 'graceful shutdown',
      phonetic: '/ˈɡreɪsfəl ˈʃʌtdaʊn/',
      partOfSpeech: 'noun phrase',
      meaningVi: 'tắt dịch vụ êm đẹp (hoàn tất các request đang xử lý trước khi thoát hẳn)',
      falseFriendNoteVi: '',
      exampleEn: 'Waiting 30 seconds on SIGTERM enables a graceful shutdown.',
      exampleVi: 'Đợi tối đa 30 giây khi nhận SIGTERM giúp tắt dịch vụ êm đẹp.',
      memoryTip: 'Chữ "graceful" nghĩa là thanh thoát, tránh rớt request ngang xương.'
    },
    {
      term: 'in-flight',
      phonetic: '/ˌɪn ˈflaɪt/',
      partOfSpeech: 'adjective',
      meaningVi: 'đang bay trên đường truyền / đang xử lý dở chưa hoàn tất',
      falseFriendNoteVi: 'Ngoài đời: đang trên chuyến bay. Trong IT: request đang chạy dở chưa trả kết quả.',
      exampleEn: 'Finish all in-flight HTTP requests before closing the server socket.',
      exampleVi: 'Hoàn tất mọi request HTTP đang xử lý dở trước khi đóng socket máy chủ.',
      memoryTip: 'In-flight request = request đang cất cánh chưa hạ cánh.'
    },
    {
      term: 'transient',
      phonetic: '/ˈtrænziənt/',
      partOfSpeech: 'adjective',
      meaningVi: 'tạm thời, thoáng qua (lỗi nhất thời có thể thử retry lại thành công)',
      falseFriendNoteVi: '',
      exampleEn: 'Deadlocks and brief network timeouts are transient errors suitable for retries.',
      exampleVi: 'Deadlock và timeout mạng ngắn là lỗi tạm thời rất thích hợp để thử gọi lại.',
      memoryTip: 'TRAN-si-ent (nhấn âm 1): thoáng qua trong chốc lát.'
    },
    {
      term: 'SIGTERM',
      phonetic: '/ˈsɪɡtɜːrm/',
      partOfSpeech: 'noun',
      meaningVi: 'tín hiệu hệ điều hành yêu cầu tiến trình kết thúc nhẹ nhàng và tự dọn dẹp',
      falseFriendNoteVi: '',
      exampleEn: 'Node.js listens for SIGTERM to close SQL pools cleanly.',
      exampleVi: 'Node.js lắng nghe tín hiệu SIGTERM để đóng pool kết nối SQL sạch sẽ.',
      memoryTip: 'SIG (Signal) + TERM (Terminate — yêu cầu dừng mềm, khác với SIGKILL giết ngay).'
    }
  ];
  for (const item of extras) {
    const key = item.term.toLowerCase();
    if (!byLower.has(key)) byLower.set(key, item);
  }
  return Array.from(byLower.values());
})();

const TECHNICAL_SIGNALS = [
  { regex: /\bMUST\b/, labelVi: 'RFC Bắt buộc tuyệt đối (MUST)' },
  { regex: /\bSHOULD\b/, labelVi: 'RFC Khuyến nghị mạnh (SHOULD)' },
  { regex: /\bdeprecated\b/i, labelVi: 'Cảnh báo ngừng hỗ trợ (Deprecated)' },
  { regex: /\bbreaking\b/i, labelVi: 'Rủi ro mất tương thích ngược (Breaking)' },
  { regex: /\b(timeout|timed out|latency)\b/i, labelVi: 'Độ trễ / Timeout mạng' },
  { regex: /\b(retry|retries|backoff|jitter)\b/i, labelVi: 'Cơ chế thử lại (Retry / Jitter)' },
  { regex: /\b(cache|redis|ttl|stale)\b/i, labelVi: 'Bộ nhớ đệm (Caching / TTL)' },
  { regex: /\b(deadlock|lock|transaction|index|query|sql)\b/i, labelVi: 'Giao dịch & Tối ưu SQL' },
  { regex: /\b(async|asynchronously|race condition|abortcontroller|useeffect)\b/i, labelVi: 'Luồng bất đồng bộ & Cleanup' },
  { regex: /\b(jwt|xss|httponly|csrf|encryption|tls|https)\b/i, labelVi: 'Bảo mật & Xác thực' }
];

function splitIntoSentences(rawText) {
  return String(rawText || '')
    .replace(/\r?\n+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .split(/(?<=[.!?])\s+(?=[A-Z0-9"`])/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 25);
}

function scoreSentenceComplexity(sentence) {
  let score = sentence.length;
  if (/\b(whereas|although|however|instead|whenever|unless|rather than)\b/i.test(sentence)) score += 60;
  if (/\b(is|are|was|were|be)\s+\w+(ed|en)\b/i.test(sentence)) score += 30;
  if (/\b(MUST|SHOULD|MAY NOT)\b/.test(sentence)) score += 35;
  if (sentence.includes(',')) score += 20;
  return score;
}

function buildOfflineSentenceHelp(sentence, matchedTerms) {
  let readingTipVi = 'Tách câu thành 2 vế: [Ai/Thành phần nào làm] + [Hành động/Kết quả kỹ thuật].';
  let simplifiedEn = sentence;

  if (/\bMUST\b/.test(sentence)) {
    readingTipVi = 'Từ viết hoa MUST theo chuẩn RFC nghĩa là BẮT BUỘC phải tuân thủ 100%, không phải gợi ý.';
  } else if (/\bSHOULD\b/.test(sentence)) {
    readingTipVi = 'Từ viết hoa SHOULD mang nghĩa rất nên làm (chỉ bỏ qua khi có lý do kỹ thuật rõ ràng).';
  } else if (/\b(instead of|rather than)\b/i.test(sentence)) {
    readingTipVi = 'Chú ý cấu trúc đối lập "instead of / rather than": làm phương án tốt A thay vì cách B dễ gây lỗi.';
  } else if (/^If\b|^When\b|^Whenever\b|^During\b|^In\b/i.test(sentence) && sentence.includes(',')) {
    readingTipVi = 'Mệnh đề đứng trước dấu phẩy là Bối cảnh/Điều kiện; ý chính nằm ngay sau dấu phẩy!';
  } else if (/\b(is|are|was|were|be)\s+\w+(ed|en)\b/i.test(sentence)) {
    readingTipVi = 'Câu có dạng Bị động kỹ thuật (to be + V3) nhằm nhấn mạnh hành vi hệ thống hơn là người thực hiện.';
  }

  // Build concise simplified English by breaking long comma clauses cleanly
  if (sentence.length > 110 && sentence.includes(',')) {
    simplifiedEn = sentence.replace(/,\s+(which|where|so|allowing|causing|rather than)/i, ' → ($1)');
  }

  const termHints = matchedTerms
    .filter((t) => sentence.toLowerCase().includes(t.term.toLowerCase()))
    .slice(0, 3)
    .map((t) => `"${t.term}" (${t.meaningVi})`);

  const translationVi = termHints.length > 0
    ? `Câu này mô tả luồng xử lý kỹ thuật xoay quanh: ${termHints.join('; ')}. (Gắn Gemini API Key để tự động dịch mượt từng từ theo ngữ cảnh riêng của đoạn này).`
    : 'Câu kỹ thuật này nêu rõ điều kiện kích hoạt và hành vi mong đợi của hệ thống. (Gắn Gemini API Key để dịch nguyên văn chi tiết từng vế).';

  return {
    originalEn: sentence,
    simplifiedEn,
    translationVi,
    readingTipVi
  };
}

export function analyzeItDocOffline({ text, domain = 'General IT', level = 'B1' }) {
  const raw = String(text || '').trim();
  const lower = raw.toLowerCase();

  // 1. Match IT terms present in the text
  const matchedTerms = [];
  for (const item of COMBINED_IT_TERMS) {
    if (lower.includes(item.term.toLowerCase())) {
      matchedTerms.push(item);
    }
  }

  // Fallback terms if user pasted very niche text
  const terms = matchedTerms.slice(0, 10);
  const detectedSignals = TECHNICAL_SIGNALS.filter((s) => s.regex.test(raw)).map((s) => s.labelVi);

  // 2. Pick top complex sentences for breakdown
  const sentences = splitIntoSentences(raw);
  const topComplex = [...sentences]
    .sort((a, b) => scoreSentenceComplexity(b) - scoreSentenceComplexity(a))
    .slice(0, 3)
    .map((s) => buildOfflineSentenceHelp(s, terms));

  const wordsCount = raw.split(/\s+/).filter(Boolean).length;
  const inferredLevel =
    wordsCount > 120 || detectedSignals.length >= 3 ? 'B1-B2' : level || 'B1';

  const summaryParts = [];
  if (detectedSignals.length > 0) {
    summaryParts.push(`Chủ đề trọng tâm phát hiện: ${detectedSignals.slice(0, 4).join(', ')}.`);
  }
  if (terms.length > 0) {
    summaryParts.push(
      `Tìm thấy ${terms.length} thuật ngữ IT cốt lõi (${terms
        .slice(0, 5)
        .map((t) => t.term)
        .join(', ')}).`
    );
  } else {
    summaryParts.push(
      'Văn bản đã được tách thành các câu trọng tâm để bạn luyện đọc cấu trúc ngữ pháp kỹ thuật.'
    );
  }
  summaryParts.push(
    'Gợi ý: Bạn có thể nhập Gemini API Key để AI tự động dịch mượt 100%, viết lại câu ngắn dễ hiểu hơn và tạo câu hỏi sát từng chi tiết tài liệu bạn dán vào.'
  );

  const keyTakeawaysVi = [
    ...detectedSignals.slice(0, 2).map((s) => `Tài liệu đề cập trực tiếp tới: ${s}.`),
    ...terms.slice(0, 3).map((t) => `${t.term}: ${t.meaningVi}.`)
  ].slice(0, 4);
  if (keyTakeawaysVi.length === 0) {
    keyTakeawaysVi.push('Đọc mệnh đề trước dấu phẩy để nắm điều kiện, sau dấu phẩy để nắm hành động của hệ thống.');
  }

  const questions = [];
  if (terms.length >= 1) {
    const first = terms[0];
    const distractors = IT_GLOSSARY_SEED.filter((g) => g.term.toLowerCase() !== first.term.toLowerCase())
      .slice(0, 3)
      .map((g) => g.meaningVi);
    const options = [first.meaningVi, ...distractors];
    questions.push({
      prompt: `In this technical excerpt, what does "${first.term}" mean?`,
      options,
      correctAnswer: first.meaningVi,
      explanationVi: `"${first.term}" (${first.phonetic || ''}) trong ngữ cảnh ${domain} nghĩa là: ${first.meaningVi}.`
    });
  }
  if (terms.length >= 2) {
    const second = terms[1];
    const distractors = IT_GLOSSARY_SEED.filter(
      (g) => g.term.toLowerCase() !== second.term.toLowerCase() && g.term.toLowerCase() !== terms[0].term.toLowerCase()
    )
      .slice(4, 7)
      .map((g) => g.meaningVi);
    questions.push({
      prompt: `Which Vietnamese explanation best matches "${second.term}"?`,
      options: [second.meaningVi, ...distractors].slice(0, 4),
      correctAnswer: second.meaningVi,
      explanationVi: `"${second.term}" nghĩa là: ${second.meaningVi}.`
    });
  }

  return {
    engine: 'offline',
    model: 'offline-it-parser',
    fallbackNotice: '',
    titleSuggestion: `Phân tích đoạn tài liệu (${domain})`,
    estimatedLevel: inferredLevel,
    summaryVi: summaryParts.join(' '),
    keyTakeawaysVi,
    hardSentences: topComplex,
    terms,
    questions
  };
}

const IT_DOC_ANALYZER_SCHEMA = {
  type: 'object',
  properties: {
    titleSuggestion: { type: 'string' },
    estimatedLevel: { type: 'string' },
    summaryVi: { type: 'string', description: '2-3 concise Vietnamese sentences summarizing what this doc explains.' },
    keyTakeawaysVi: {
      type: 'array',
      items: { type: 'string' },
      description: '3-4 bullet takeaways in natural Vietnamese.'
    },
    hardSentences: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          originalEn: { type: 'string' },
          simplifiedEn: { type: 'string', description: 'Easier plain English rewrite preserving exact technical meaning.' },
          translationVi: { type: 'string' },
          readingTipVi: { type: 'string', description: 'Short Vietnamese tip explaining sentence grammar or RFC keywords.' }
        },
        required: ['originalEn', 'simplifiedEn', 'translationVi', 'readingTipVi']
      }
    },
    terms: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          term: { type: 'string' },
          phonetic: { type: 'string' },
          partOfSpeech: { type: 'string' },
          meaningVi: { type: 'string' },
          falseFriendNoteVi: { type: 'string' },
          exampleEn: { type: 'string' },
          exampleVi: { type: 'string' },
          memoryTip: { type: 'string' }
        },
        required: ['term', 'phonetic', 'partOfSpeech', 'meaningVi', 'exampleEn', 'exampleVi', 'memoryTip']
      }
    },
    questions: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          prompt: { type: 'string' },
          options: { type: 'array', items: { type: 'string' } },
          correctAnswer: { type: 'string' },
          explanationVi: { type: 'string' }
        },
        required: ['prompt', 'options', 'correctAnswer', 'explanationVi']
      }
    }
  },
  required: ['titleSuggestion', 'estimatedLevel', 'summaryVi', 'keyTakeawaysVi', 'hardSentences', 'terms', 'questions']
};

export async function analyzeItDocument({ text, domain = 'General IT', level = 'B1', apiKeyOverride = '' }) {
  const effectiveKey = String(apiKeyOverride || config.geminiApiKey || '').trim();
  if (!effectiveKey) {
    return analyzeItDocOffline({ text, domain, level });
  }

  try {
    const ai = new GoogleGenAI({ apiKey: effectiveKey });
    const modelName = config.geminiModel || 'gemini-4-hydrogen';

    const systemInstruction = [
      'You are a Senior Software Engineer & Technical English Coach teaching a Vietnamese developer.',
      'Analyze the provided English technical documentation, RFC, README, error log, or blog excerpt.',
      'Return structured JSON matching the schema strictly:',
      '1. titleSuggestion & estimatedLevel (e.g. A2-B1, B1, B2, C1).',
      '2. summaryVi: clear Vietnamese executive summary (2-3 sentences).',
      '3. keyTakeawaysVi: 3-4 concise engineering takeaways in Vietnamese.',
      '4. hardSentences: pick 2-4 hardest English sentences from the input; provide simplifiedEn (plain English), accurate translationVi, and readingTipVi (explain grammar/RFC terms like MUST/passive voice/conditionals).',
      '5. terms: extract 4-8 high-value IT collocations or technical terms from the text with IPA phonetic, partOfSpeech, accurate Vietnamese IT meaningVi, falseFriendNoteVi (if the word differs from everyday English like payload/argument/commit/deprecated, else empty string), natural exampleEn + exampleVi, and memoryTip.',
      '6. questions: create 2 practical English reading comprehension MCQs (4 options each, correctAnswer matching one option verbatim, explanationVi in Vietnamese).'
    ].join('\n');

    const promptInput = `Domain hint: ${domain}\nTarget learner level: ${level}\n\nTechnical Text:\n${text}`;

    const interaction = await ai.interactions.create({
      model: modelName,
      system_instruction: systemInstruction,
      input: promptInput,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: IT_DOC_ANALYZER_SCHEMA
      }
    });

    const rawText = String(interaction?.output_text || '').trim();
    const parsed = JSON.parse(rawText);

    return {
      engine: 'gemini',
      model: modelName,
      fallbackNotice: '',
      titleSuggestion: parsed.titleSuggestion || `Phân tích tài liệu (${domain})`,
      estimatedLevel: parsed.estimatedLevel || level,
      summaryVi: parsed.summaryVi || '',
      keyTakeawaysVi: Array.isArray(parsed.keyTakeawaysVi) ? parsed.keyTakeawaysVi : [],
      hardSentences: Array.isArray(parsed.hardSentences) ? parsed.hardSentences : [],
      terms: Array.isArray(parsed.terms) ? parsed.terms : [],
      questions: Array.isArray(parsed.questions) ? parsed.questions : []
    };
  } catch (err) {
    logError('IT_DOC_AI', 'Gemini doc analyzer failed; falling back to offline parser', err);
    const offline = analyzeItDocOffline({ text, domain, level });
    return {
      ...offline,
      fallbackNotice:
        'Gemini AI tạm thời gặp lỗi kết nối hoặc hết hạn mức cho model hiện tại — hệ thống đã tự động phân tích bằng Bộ phân tích IT Offline.'
    };
  }
}
