import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  BookOpenText,
  CheckCircle2,
  Code2,
  Headphones,
  KeyRound,
  Layers,
  MessageSquareCode,
  Sparkles,
  Terminal,
  X
} from 'lucide-react';
import { api, getStoredGeminiKey, setStoredGeminiKey } from '../api/client';
import CustomDocAnalyzerTab from '../components/it/CustomDocAnalyzerTab';
import TechGlossaryTab from '../components/it/TechGlossaryTab';
import TechListeningTab from '../components/it/TechListeningTab';
import TechReadingTab from '../components/it/TechReadingTab';
import TechTemplatesTab from '../components/it/TechTemplatesTab';

const TABS = [
  { id: 'reading', label: 'Đọc tài liệu IT', icon: BookOpenText },
  { id: 'analyzer', label: 'Phân tích Doc thật (AI)', icon: Sparkles },
  { id: 'listening', label: 'Nghe IT & Chép từ khóa', icon: Headphones },
  { id: 'glossary', label: 'Từ điển IT & False Friends', icon: BookOpen },
  { id: 'templates', label: 'Mẫu câu giao tiếp IT', icon: MessageSquareCode }
];

export default function ItEnglishPage() {
  const [activeTab, setActiveTab] = useState('reading');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [summary, setSummary] = useState(null);
  const [domains, setDomains] = useState([]);
  const [levels, setLevels] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [listeningLessons, setListeningLessons] = useState([]);
  const [glossary, setGlossary] = useState([]);
  const [dictationDrills, setDictationDrills] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [sampleDocs, setSampleDocs] = useState([]);
  const [aiStatus, setAiStatus] = useState({
    serverGeminiConfigured: false,
    model: 'gemini-4-hydrogen'
  });

  // Saved flashcard feedback state
  const [savedTermsMap, setSavedTermsMap] = useState({});
  const [toastMsg, setToastMsg] = useState('');

  // Gemini API Key modal state
  const [keyModalOpen, setKeyModalOpen] = useState(false);
  const [geminiKeyDraft, setGeminiKeyDraft] = useState(() => getStoredGeminiKey());
  const [hasStoredKey, setHasStoredKey] = useState(() => Boolean(getStoredGeminiKey()));

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const [ovRes, docsRes, listRes] = await Promise.all([
          api.getItOverview(),
          api.listItDocs(),
          api.listItListening()
        ]);
        if (!active) return;

        setSummary(ovRes.summary || null);
        setDomains(ovRes.domains || []);
        setLevels(ovRes.levels || []);
        setGlossary(ovRes.glossary || []);
        setDictationDrills(ovRes.dictationDrills || []);
        setTemplates(ovRes.templates || []);
        setSampleDocs(ovRes.sampleDocs || []);
        setAiStatus(ovRes.aiStatus || { serverGeminiConfigured: false, model: 'gemini-4-hydrogen' });
        setDocuments(docsRes.documents || []);
        setListeningLessons(listRes.lessons || []);
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  function showToast(message) {
    setToastMsg(message);
    setTimeout(() => {
      setToastMsg((prev) => (prev === message ? '' : prev));
    }, 3200);
  }

  async function handleSaveTerms(terms) {
    if (!Array.isArray(terms) || terms.length === 0) return;
    try {
      const res = await api.saveItTerms(terms);
      setSavedTermsMap((prev) => {
        const next = { ...prev };
        for (const t of terms) {
          if (t?.term) next[String(t.term).toLowerCase()] = true;
        }
        return next;
      });
      if (res.summary) setSummary(res.summary);
      showToast(
        `Đã lưu ${terms.length} thuật ngữ vào "${res.deck?.title || '[IT English] Từ vựng chuyên ngành'}" (${res.totalInDeck ?? ''} thẻ).`
      );
    } catch (err) {
      setError(err.message);
    }
  }

  function handleDocumentUpdated(updatedDoc, nextSummary) {
    if (updatedDoc) {
      setDocuments((prev) => prev.map((d) => (d.id === updatedDoc.id ? updatedDoc : d)));
    }
    if (nextSummary) setSummary(nextSummary);
  }

  function handleLessonUpdated(updatedLesson, nextSummary) {
    if (updatedLesson) {
      setListeningLessons((prev) =>
        prev.map((l) => (l.id === updatedLesson.id ? updatedLesson : l))
      );
    }
    if (nextSummary) setSummary(nextSummary);
  }

  function handleSaveGeminiKey(e) {
    e.preventDefault();
    setStoredGeminiKey(geminiKeyDraft);
    setHasStoredKey(Boolean(geminiKeyDraft.trim()));
    setKeyModalOpen(false);
  }

  const hasGeminiAccess = hasStoredKey || aiStatus.serverGeminiConfigured;

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8 space-y-5 animate-pulse">
        <div className="h-44 rounded-3xl bg-slate-200" />
        <div className="h-12 rounded-2xl bg-slate-200" />
        <div className="h-80 rounded-2xl bg-slate-200" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-7 space-y-6">
      {toastMsg && (
        <div className="fixed bottom-24 lg:bottom-5 left-3 right-3 sm:left-auto sm:right-5 z-50 flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-600 px-4 py-3 text-xs font-semibold text-white shadow-xl">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {/* Hero Header */}
      <section className="rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 p-6 sm:p-7 text-white shadow-lg">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/15 px-3 py-1 text-xs font-semibold text-cyan-200">
              <Terminal className="h-3.5 w-3.5" />
              IT English Studio · Reading · Tech Listening · Vocabulary SRS
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Tiếng Anh Chuyên Ngành IT Thực Chiến
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Luyện đọc tài liệu Spec/RFC/PR Review có bấm soi thuật ngữ ngay tại chỗ, dán Doc thật cho AI giải phẫu câu khó, nghe 8 bài nói CS Sub Việt kèm chép từ khóa và tích lũy Bộ thẻ SRS chuyên ngành.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 shrink-0">
            <div className="rounded-2xl border border-white/10 bg-white/10 p-3.5 backdrop-blur-xs">
              <div className="text-[11px] text-slate-300">Tài liệu đã đọc</div>
              <div className="mt-1 text-xl font-extrabold">
                {summary?.completedDocs ?? 0}/{summary?.totalDocs ?? documents.length}
              </div>
              <div className="mt-0.5 text-[10px] text-cyan-300">
                {summary?.avgDocQuiz ? `TB Quiz ${summary.avgDocQuiz}%` : '6 chủ đề IT'}
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/10 p-3.5 backdrop-blur-xs">
              <div className="text-[11px] text-slate-300">Bài nghe IT</div>
              <div className="mt-1 text-xl font-extrabold">
                {summary?.completedVideos ?? 0}/{summary?.totalVideos ?? listeningLessons.length}
              </div>
              <div className="mt-0.5 text-[10px] text-sky-300">
                + {dictationDrills.length} Audio Drills
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/10 p-3.5 backdrop-blur-xs">
              <div className="text-[11px] text-slate-300">Thẻ IT SRS</div>
              <div className="mt-1 text-xl font-extrabold">{summary?.itSavedCardsCount ?? 0}</div>
              {summary?.itDeckId ? (
                <Link
                  to={`/decks/${summary.itDeckId}`}
                  className="mt-0.5 inline-block text-[10px] font-semibold text-emerald-300 hover:underline"
                >
                  Mở Bộ thẻ IT →
                </Link>
              ) : (
                <div className="mt-0.5 text-[10px] text-slate-400">Tự tạo khi lưu thẻ</div>
              )}
            </div>
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-2 text-slate-300">
            <Code2 className="h-4 w-4 text-cyan-400" />
            <span>
              <strong>54</strong> thuật ngữ &amp; <strong>12+ False Friends</strong> (payload, argument, deprecated, commit, latency...)
            </span>
          </div>

          <button
            type="button"
            onClick={() => setKeyModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20"
          >
            <KeyRound className="h-3.5 w-3.5 text-cyan-300" />
            {hasGeminiAccess ? `Gemini AI Ready (${aiStatus.model})` : 'Cấu hình Gemini API Key'}
          </button>
        </div>
      </section>

      {/* 5-Tab Studio Navigation */}
      <div className="flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-xs">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-bold transition ${
                active
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Active Tab Body */}
      {activeTab === 'reading' && (
        <TechReadingTab
          documents={documents}
          domains={domains}
          levels={levels}
          savedTermsMap={savedTermsMap}
          onSaveTerms={handleSaveTerms}
          onDocumentUpdated={handleDocumentUpdated}
        />
      )}

      {activeTab === 'analyzer' && (
        <CustomDocAnalyzerTab
          sampleDocs={sampleDocs}
          domains={domains}
          levels={levels}
          hasGeminiKey={hasGeminiAccess}
          savedTermsMap={savedTermsMap}
          onSaveTerms={handleSaveTerms}
          onOpenKeyModal={() => setKeyModalOpen(true)}
        />
      )}

      {activeTab === 'listening' && (
        <TechListeningTab
          lessons={listeningLessons}
          dictationDrills={dictationDrills}
          savedTermsMap={savedTermsMap}
          onSaveTerms={handleSaveTerms}
          onLessonUpdated={handleLessonUpdated}
        />
      )}

      {activeTab === 'glossary' && (
        <TechGlossaryTab
          glossary={glossary}
          domains={domains}
          savedTermsMap={savedTermsMap}
          onSaveTerms={handleSaveTerms}
        />
      )}

      {activeTab === 'templates' && <TechTemplatesTab templates={templates} />}

      {/* Gemini API Key Modal */}
      {keyModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Layers className="h-4 w-4 text-indigo-600" />
                Cấu hình Gemini API Key (Dùng chung với Chat AI)
              </h3>
              <button
                type="button"
                onClick={() => setKeyModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Key được lưu cục bộ trong trình duyệt và dùng chung cho cả <strong>Phân tích Doc thật</strong> lẫn <strong>Giao tiếp AI 1–1</strong> ({aiStatus.model}).
            </p>
            <form onSubmit={handleSaveGeminiKey} className="space-y-3">
              <input
                type="password"
                value={geminiKeyDraft}
                onChange={(e) => setGeminiKeyDraft(e.target.value)}
                placeholder="AIzaSy..."
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-mono focus:border-indigo-500 focus:outline-none"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setGeminiKeyDraft('');
                    setStoredGeminiKey('');
                    setHasStoredKey(false);
                    setKeyModalOpen(false);
                  }}
                  className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Xóa key
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700"
                >
                  Lưu &amp; Áp dụng
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
