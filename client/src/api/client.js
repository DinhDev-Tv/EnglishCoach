const TOKEN_KEY = 'english_coach_token';
const GEMINI_KEY_STORAGE = 'english_coach_gemini_key';
const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

export function getStoredGeminiKey() {
  return localStorage.getItem(GEMINI_KEY_STORAGE) || '';
}

export function setStoredGeminiKey(key) {
  const trimmed = String(key || '').trim();
  if (trimmed) localStorage.setItem(GEMINI_KEY_STORAGE, trimmed);
  else localStorage.removeItem(GEMINI_KEY_STORAGE);
}

export async function apiRequest(path, { method = 'GET', body, auth = true, headers: extraHeaders } = {}) {
  const headers = { 'Content-Type': 'application/json', ...(extraHeaders || {}) };
  const token = getToken();
  if (auth && token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const url = /^https?:\/\//i.test(path) ? path : `${API_BASE}${path}`;
  const res = await fetch(url, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && auth) {
      setToken(null);
      window.dispatchEvent(new Event('english-coach:unauthorized'));
    }
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  // Auth
  login: (payload) => apiRequest('/api/auth/login', { method: 'POST', body: payload, auth: false }),
  register: (payload) => apiRequest('/api/auth/register', { method: 'POST', body: payload, auth: false }),
  logout: () => apiRequest('/api/auth/logout', { method: 'POST' }),
  me: () => apiRequest('/api/auth/me'),

  // Decks
  listDecks: (search = '', category = '', level = '') => {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (category && category !== 'all') params.set('category', category);
    if (level && level !== 'all') params.set('level', level);
    const qs = params.toString();
    return apiRequest(`/api/decks${qs ? `?${qs}` : ''}`);
  },
  getDeck: (id) => apiRequest(`/api/decks/${id}`),
  createDeck: (payload) => apiRequest('/api/decks', { method: 'POST', body: payload }),
  updateDeck: (id, payload) => apiRequest(`/api/decks/${id}`, { method: 'PUT', body: payload }),
  deleteDeck: (id) => apiRequest(`/api/decks/${id}`, { method: 'DELETE' }),

  // Cards
  createCard: (deckId, payload) => apiRequest(`/api/decks/${deckId}/cards`, { method: 'POST', body: payload }),
  updateCard: (id, payload) => apiRequest(`/api/cards/${id}`, { method: 'PUT', body: payload }),
  deleteCard: (id) => apiRequest(`/api/cards/${id}`, { method: 'DELETE' }),
  reviewCard: (id, payload) => apiRequest(`/api/cards/${id}/review`, { method: 'POST', body: payload }),

  // Study
  getSummary: () => apiRequest('/api/study/summary'),
  getDueCards: (deckId = null, limit = 30) => {
    const params = new URLSearchParams();
    if (deckId) params.set('deckId', String(deckId));
    if (limit) params.set('limit', String(limit));
    return apiRequest(`/api/study/due?${params.toString()}`);
  },
  getReviewCards: ({ scope = 'remembered', deckIds = [], limit = 40, shuffle = true } = {}) => {
    const params = new URLSearchParams();
    if (scope) params.set('scope', scope);
    if (Array.isArray(deckIds) && deckIds.length > 0) {
      params.set('deckIds', deckIds.join(','));
    }
    if (limit) params.set('limit', String(limit));
    params.set('shuffle', shuffle ? '1' : '0');
    return apiRequest(`/api/study/review?${params.toString()}`);
  },
  getReviewQuiz: ({ scope = 'remembered', deckIds = [], limit = 20, shuffle = true } = {}) => {
    const params = new URLSearchParams();
    if (scope) params.set('scope', scope);
    if (Array.isArray(deckIds) && deckIds.length > 0) {
      params.set('deckIds', deckIds.join(','));
    }
    if (limit) params.set('limit', String(limit));
    params.set('shuffle', shuffle ? '1' : '0');
    return apiRequest(`/api/study/review/quiz?${params.toString()}`);
  },
  getQuiz: (deckId, count = 15) => apiRequest(`/api/study/quiz/${deckId}?count=${count}`),
  recordSpeaking: (payload) => apiRequest('/api/study/speaking', { method: 'POST', body: payload }),
  getSpeakingSummary: () => apiRequest('/api/study/speaking/summary'),
  transcribeAudio: (payload) => {
    const geminiKey = getStoredGeminiKey();
    return apiRequest('/api/study/transcribe-audio', {
      method: 'POST',
      body: payload,
      headers: geminiKey ? { 'X-Gemini-Api-Key': geminiKey } : undefined
    });
  },

  // Methods
  listMethods: (category = '', onlyActive = false) => {
    const params = new URLSearchParams();
    if (category && category !== 'all') params.set('category', category);
    if (onlyActive) params.set('onlyActive', 'true');
    const qs = params.toString();
    return apiRequest(`/api/methods${qs ? `?${qs}` : ''}`);
  },
  upsertMethod: (payload) => apiRequest('/api/methods', { method: 'POST', body: payload }),
  updateMethod: (id, payload) => apiRequest(`/api/methods/${id}`, { method: 'PUT', body: payload }),
  deleteMethod: (id) => apiRequest(`/api/methods/${id}`, { method: 'DELETE' }),

  // Grammar (8 Pillars, Multi-format Practice & Mistake Notebook)
  listGrammarTopics: (optsOrGroup = '', tier = 0) => {
    const opts =
      optsOrGroup && typeof optsOrGroup === 'object'
        ? optsOrGroup
        : { group: optsOrGroup, tier };
    const params = new URLSearchParams();
    if (opts.category && opts.category !== 'all') params.set('category', opts.category);
    if (opts.group && opts.group !== 'all') params.set('group', opts.group);
    if (opts.tier) params.set('tier', String(opts.tier));
    if (opts.level && opts.level !== 'all') params.set('level', opts.level);
    const qs = params.toString();
    return apiRequest(`/api/grammar/topics${qs ? `?${qs}` : ''}`);
  },
  getGrammarTopic: (slugOrId) => apiRequest(`/api/grammar/topics/${slugOrId}`),
  listGrammarMistakes: () => apiRequest('/api/grammar/mistakes'),
  getGrammarPractice: ({ mode = 'tier1', category = '', topicId = null, questionType = '', limit = 10 } = {}) => {
    const params = new URLSearchParams();
    params.set('mode', mode);
    if (category && category !== 'all') params.set('category', category);
    if (topicId) params.set('topicId', String(topicId));
    if (questionType && questionType !== 'all') params.set('questionType', questionType);
    if (limit) params.set('limit', String(limit));
    return apiRequest(`/api/grammar/practice?${params.toString()}`);
  },
  submitGrammarAnswer: (payload) => apiRequest('/api/grammar/practice/submit', { method: 'POST', body: payload }),
  rateGrammarTopic: (topicId, rating) =>
    apiRequest(`/api/grammar/topics/${topicId}/review-rating`, { method: 'POST', body: { rating } }),

  // Courses (Google Drive Synced)
  listCourses: (category = '', search = '') => {
    const params = new URLSearchParams();
    if (category && category !== 'all') params.set('category', category);
    if (search) params.set('search', search);
    const qs = params.toString();
    return apiRequest(`/api/courses${qs ? `?${qs}` : ''}`);
  },
  getCourse: (slugOrId) => apiRequest(`/api/courses/${slugOrId}`),
  updateLessonProgress: (lessonId, payload) =>
    apiRequest(`/api/courses/lessons/${lessonId}/progress`, { method: 'PUT', body: payload }),

  // Listening (YouTube with Verified Vietnamese Subtitles)
  listListeningLessons: ({ topic = '', level = '', search = '', status = 'all' } = {}) => {
    const params = new URLSearchParams();
    if (topic && topic !== 'all') params.set('topic', topic);
    if (level && level !== 'all') params.set('level', level);
    if (search) params.set('search', search);
    if (status && status !== 'all') params.set('status', status);
    const qs = params.toString();
    return apiRequest(`/api/listening${qs ? `?${qs}` : ''}`);
  },
  checkYoutubeSubtitles: (url) =>
    apiRequest(`/api/listening/check-youtube?url=${encodeURIComponent(url)}`),
  createListeningLesson: (payload) =>
    apiRequest('/api/listening', { method: 'POST', body: payload }),
  deleteListeningLesson: (id) => apiRequest(`/api/listening/${id}`, { method: 'DELETE' }),
  updateListeningProgress: (id, payload) =>
    apiRequest(`/api/listening/${id}/progress`, { method: 'PUT', body: payload }),

  // AI Roleplay Conversations (/chat)
  getConversationScenarios: () => apiRequest('/api/conversations/scenarios'),
  listConversations: (limit = 20) => apiRequest(`/api/conversations?limit=${limit}`),
  createConversation: (payload) => {
    const geminiKey = getStoredGeminiKey();
    return apiRequest('/api/conversations', {
      method: 'POST',
      body: payload,
      headers: geminiKey ? { 'X-Gemini-Api-Key': geminiKey } : undefined
    });
  },
  getConversation: (id) => apiRequest(`/api/conversations/${id}`),
  sendConversationMessage: (id, payload) => {
    const geminiKey = getStoredGeminiKey();
    return apiRequest(`/api/conversations/${id}/message`, {
      method: 'POST',
      body: payload,
      headers: geminiKey ? { 'X-Gemini-Api-Key': geminiKey } : undefined
    });
  },
  completeConversation: (id) => apiRequest(`/api/conversations/${id}/complete`, { method: 'POST' }),
  saveConversationPhrase: (id, payload) =>
    apiRequest(`/api/conversations/${id}/save-phrase`, { method: 'POST', body: payload }),
  deleteConversation: (id) => apiRequest(`/api/conversations/${id}`, { method: 'DELETE' }),

  // IT English Studio (/it-english)
  getItOverview: () => apiRequest('/api/it-english/overview'),
  listItDocs: ({ domain = '', level = '', search = '' } = {}) => {
    const params = new URLSearchParams();
    if (domain && domain !== 'all') params.set('domain', domain);
    if (level && level !== 'all') params.set('level', level);
    if (search) params.set('search', search);
    const qs = params.toString();
    return apiRequest(`/api/it-english/docs${qs ? `?${qs}` : ''}`);
  },
  updateItDocProgress: (id, payload) =>
    apiRequest(`/api/it-english/docs/${id}/progress`, { method: 'PUT', body: payload }),
  analyzeItDoc: (payload) => {
    const geminiKey = getStoredGeminiKey();
    return apiRequest('/api/it-english/analyze-doc', {
      method: 'POST',
      body: payload,
      headers: geminiKey ? { 'X-Gemini-Api-Key': geminiKey } : undefined
    });
  },
  listItListening: ({ topic = '', level = '', search = '' } = {}) => {
    const params = new URLSearchParams();
    if (topic && topic !== 'all') params.set('topic', topic);
    if (level && level !== 'all') params.set('level', level);
    if (search) params.set('search', search);
    const qs = params.toString();
    return apiRequest(`/api/it-english/listening${qs ? `?${qs}` : ''}`);
  },
  updateItListeningProgress: (id, payload) =>
    apiRequest(`/api/it-english/listening/${id}/progress`, { method: 'PUT', body: payload }),
  saveItTerms: (terms) =>
    apiRequest('/api/it-english/save-terms', { method: 'POST', body: { terms } }),

  // Self-Service AI Teacher Session Studio (/session)
  listTeachingSessions: (limit = 15) => apiRequest(`/api/sessions?limit=${limit}`),
  listTeacherSkills: () => apiRequest('/api/sessions/skills'),
  updateTeacherSkill: (slug, payload) =>
    apiRequest(`/api/sessions/skills/${encodeURIComponent(slug)}`, { method: 'PUT', body: payload }),
  generateTeachingSession: (payload) => {
    const geminiKey = getStoredGeminiKey();
    return apiRequest('/api/sessions/generate', {
      method: 'POST',
      body: payload,
      headers: geminiKey ? { 'X-Gemini-Api-Key': geminiKey } : undefined
    });
  },
  updateTeachingSessionProgress: (id, payload) =>
    apiRequest(`/api/sessions/${id}/progress`, { method: 'PUT', body: payload }),
  evaluateTeachingSessionOutput: (id, payload) => {
    const geminiKey = getStoredGeminiKey();
    return apiRequest(`/api/sessions/${id}/evaluate-output`, {
      method: 'POST',
      body: payload,
      headers: geminiKey ? { 'X-Gemini-Api-Key': geminiKey } : undefined
    });
  },
  deleteTeachingSession: (id) => apiRequest(`/api/sessions/${id}`, { method: 'DELETE' }),

  // Mochi IELTS Adaptive Roadmap, Placement & Stage Milestones
  getRoadmap: () => apiRequest('/api/roadmap'),
  updateRoadmapProfile: (payload) =>
    apiRequest('/api/roadmap/profile', { method: 'PUT', body: payload }),
  getRoadmapUnit: (unitSlug) =>
    apiRequest(`/api/roadmap/units/${encodeURIComponent(unitSlug)}`),
  updateRoadmapUnitTask: (unitSlug, payload) =>
    apiRequest(`/api/roadmap/units/${encodeURIComponent(unitSlug)}/tasks`, {
      method: 'PUT',
      body: payload
    }),
  getPlacementTest: () => apiRequest('/api/roadmap/placement'),
  submitPlacementTest: (payload) =>
    apiRequest('/api/roadmap/placement/submit', { method: 'POST', body: payload }),
  getMilestoneTest: (stageId) =>
    apiRequest(`/api/roadmap/milestones/${encodeURIComponent(stageId)}`),
  submitMilestoneTest: (stageId, payload) =>
    apiRequest(`/api/roadmap/milestones/${encodeURIComponent(stageId)}/submit`, {
      method: 'POST',
      body: payload
    })
};
