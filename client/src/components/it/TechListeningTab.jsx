import { useEffect, useMemo, useState } from 'react';
import {
  BookmarkPlus,
  Check,
  CheckCircle2,
  Eye,
  Headphones,
  Mic,
  PlayCircle,
  Sparkles,
  Volume2,
  Youtube
} from 'lucide-react';
import { api } from '../../api/client';
import { speakEnglish } from '../../utils/speech';
import PronunciationChecker from '../PronunciationChecker';
import YouTubeListeningPlayer from '../YouTubeListeningPlayer';

function ClozeDrillCard({ drill, onChecked }) {
  const parts = useMemo(() => String(drill.maskedEn || '').split('___'), [drill.maskedEn]);
  const [inputs, setInputs] = useState(() => (drill.answers || []).map(() => ''));
  const [checked, setChecked] = useState(false);
  const [showScript, setShowScript] = useState(false);
  const [showShadowing, setShowShadowing] = useState(false);

  useEffect(() => {
    setInputs((drill.answers || []).map(() => ''));
    setChecked(false);
    setShowScript(false);
  }, [drill.id]);

  const allCorrect =
    checked &&
    (drill.answers || []).every(
      (ans, idx) => String(inputs[idx] || '').trim().toLowerCase() === String(ans).trim().toLowerCase()
    );

  function handleCheck() {
    setChecked(true);
    const correctCount = (drill.answers || []).reduce(
      (acc, ans, idx) =>
        acc + (String(inputs[idx] || '').trim().toLowerCase() === String(ans).trim().toLowerCase() ? 1 : 0),
      0
    );
    const pct = drill.answers?.length ? Math.round((correctCount / drill.answers.length) * 100) : 100;
    onChecked?.(pct);
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
          {drill.category && (
            <span className="rounded-full bg-cyan-50 px-2.5 py-0.5 text-cyan-800">{drill.category}</span>
          )}
          {drill.level && (
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-slate-700">{drill.level}</span>
          )}
          {drill.speakerRole && (
            <span className="text-slate-500">🎙️ {drill.speakerRole}</span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {[0.75, 0.92, 1.1].map((rate) => (
            <button
              key={rate}
              type="button"
              onClick={() => speakEnglish(drill.fullEn, rate)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-700"
            >
              <Volume2 className="h-3 w-3 text-indigo-600" />
              Nghe {rate === 0.92 ? '1.0x' : `${rate}x`}
            </button>
          ))}
        </div>
      </div>

      {/* Masked Cloze Inputs */}
      <div className="rounded-xl bg-slate-50 p-3.5 text-sm leading-loose text-slate-800">
        {parts.map((chunk, idx) => (
          <span key={idx}>
            <span>{chunk}</span>
            {idx < (drill.answers || []).length && (
              <input
                type="text"
                value={inputs[idx] || ''}
                onChange={(e) => {
                  const next = [...inputs];
                  next[idx] = e.target.value;
                  setInputs(next);
                }}
                placeholder={`từ #${idx + 1}`}
                aria-label={`Điền từ khóa ${idx + 1}`}
                className={`mx-1.5 inline-block w-32 rounded-lg border px-2 py-0.5 text-center font-semibold text-xs focus:outline-none ${
                  !checked
                    ? 'border-indigo-300 bg-white text-indigo-900 focus:border-indigo-600'
                    : String(inputs[idx] || '').trim().toLowerCase() ===
                      String(drill.answers[idx]).trim().toLowerCase()
                    ? 'border-emerald-400 bg-emerald-50 text-emerald-800'
                    : 'border-rose-400 bg-rose-50 text-rose-800'
                }`}
              />
            )}
          </span>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleCheck}
          className="rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
        >
          Kiểm tra đáp án
        </button>
        <button
          type="button"
          onClick={() => setShowScript((v) => !v)}
          className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
        >
          <Eye className="h-3.5 w-3.5" />
          {showScript ? 'Ẩn lời thoại' : 'Hiện đáp án & Dịch'}
        </button>
        <button
          type="button"
          onClick={() => setShowShadowing((v) => !v)}
          className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
        >
          <Mic className="h-3.5 w-3.5" />
          {showShadowing ? 'Đóng Shadowing' : 'Đọc nhại (Shadowing)'}
        </button>
      </div>

      {checked && (
        <div
          className={`rounded-xl border px-3.5 py-2.5 text-xs space-y-1 ${
            allCorrect
              ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
              : 'border-amber-200 bg-amber-50 text-amber-950'
          }`}
        >
          <p className="font-bold">
            {allCorrect
              ? 'Chuẩn xác! Bạn đã bắt trúng toàn bộ từ khóa IT.'
              : `Đáp án đúng: ${(drill.answers || []).join(' / ')}`}
          </p>
          <p>{drill.translationVi}</p>
          {(drill.listeningTipVi || drill.tipVi) && (
            <p className="text-indigo-800">🎧 Mẹo nghe: {drill.listeningTipVi || drill.tipVi}</p>
          )}
        </div>
      )}

      {showScript && !checked && (
        <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs space-y-1 text-slate-700">
          <p className="font-bold text-slate-900">{drill.fullEn}</p>
          <p>{drill.translationVi}</p>
          {(drill.listeningTipVi || drill.tipVi) && (
            <p className="text-indigo-700">🎧 {drill.listeningTipVi || drill.tipVi}</p>
          )}
        </div>
      )}

      {showShadowing && (
        <div className="pt-2 border-t border-slate-100">
          <PronunciationChecker
            card={{ id: null, term: drill.fullEn, phonetic: '', exampleEn: '' }}
            targetMode="term"
            compact
            shortcutEnabled={false}
          />
        </div>
      )}
    </div>
  );
}

export default function TechListeningTab({
  lessons = [],
  dictationDrills = [],
  savedTermsMap,
  onSaveTerms,
  onLessonUpdated
}) {
  const [subMode, setSubMode] = useState('videos'); // 'videos' | 'drills'
  const [topicFilter, setTopicFilter] = useState('all');
  const [drillCategory, setDrillCategory] = useState('all');
  const [selectedSlug, setSelectedSlug] = useState(lessons[0]?.slug || '');
  const [quizAnswers, setQuizAnswers] = useState({});
  const [saving, setSaving] = useState(false);

  const videoTopics = useMemo(
    () => ['all', ...Array.from(new Set((lessons || []).map((l) => l.topic)))],
    [lessons]
  );

  const drillCategories = useMemo(
    () => ['all', ...Array.from(new Set((dictationDrills || []).map((d) => d.category)))],
    [dictationDrills]
  );

  const filteredVideos = useMemo(() => {
    return (lessons || []).filter((l) => topicFilter === 'all' || l.topic === topicFilter);
  }, [lessons, topicFilter]);

  const activeVideo = useMemo(() => {
    return (
      filteredVideos.find((l) => l.slug === selectedSlug) ||
      filteredVideos[0] ||
      lessons[0] ||
      null
    );
  }, [filteredVideos, lessons, selectedSlug]);

  useEffect(() => {
    if (!activeVideo) return;
    setSelectedSlug(activeVideo.slug);
    setQuizAnswers({});
  }, [activeVideo?.id]);

  async function handleVideoQuizAnswer(qIdx, opt) {
    if (!activeVideo || quizAnswers[qIdx] !== undefined) return;
    const next = { ...quizAnswers, [qIdx]: opt };
    setQuizAnswers(next);

    const total = activeVideo.questions?.length || 0;
    if (Object.keys(next).length === total && total > 0) {
      const right = activeVideo.questions.reduce(
        (acc, q, idx) => acc + (next[idx] === q.correctAnswer ? 1 : 0),
        0
      );
      const quizScore = Math.round((right / total) * 100);
      try {
        setSaving(true);
        const res = await api.updateItListeningProgress(activeVideo.id, {
          completed: true,
          quizScore,
          incrementListen: true
        });
        onLessonUpdated(res.lesson, res.summary);
      } finally {
        setSaving(false);
      }
    }
  }

  async function handleMarkVideoCompleted() {
    if (!activeVideo) return;
    try {
      setSaving(true);
      const res = await api.updateItListeningProgress(activeVideo.id, {
        completed: !activeVideo.completed,
        incrementListen: !activeVideo.completed
      });
      onLessonUpdated(res.lesson, res.summary);
    } finally {
      setSaving(false);
    }
  }

  async function handleClipDictationChecked(scorePct) {
    if (!activeVideo) return;
    try {
      const res = await api.updateItListeningProgress(activeVideo.id, {
        dictationScore: scorePct
      });
      onLessonUpdated(res.lesson, res.summary);
    } catch {
      // Ignore background dictation sync errors
    }
  }

  const filteredDrills = useMemo(() => {
    return (dictationDrills || []).filter(
      (d) => drillCategory === 'all' || d.category === drillCategory
    );
  }, [dictationDrills, drillCategory]);

  return (
    <div className="space-y-5">
      {/* Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSubMode('videos')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
              subMode === 'videos'
                ? 'bg-sky-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Youtube className="h-4 w-4" />
            Video Công nghệ ({lessons.length} bài Sub Việt)
          </button>
          <button
            type="button"
            onClick={() => setSubMode('drills')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
              subMode === 'drills'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Headphones className="h-4 w-4" />
            Nghe chép từ khóa IT &amp; Shadowing ({dictationDrills.length} tình huống)
          </button>
        </div>
        <span className="text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
          ✓ 100% Video đã xác minh phụ đề Tiếng Việt &amp; Tiếng Anh
        </span>
      </div>

      {subMode === 'videos' ? (
        <div className="space-y-4">
          {/* Topic filter pills */}
          <div className="flex flex-wrap gap-1.5">
            {videoTopics.map((topic) => (
              <button
                key={topic}
                type="button"
                onClick={() => setTopicFilter(topic)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                  topicFilter === topic
                    ? 'bg-sky-600 text-white'
                    : 'bg-white border border-slate-200 text-slate-600 hover:border-sky-300'
                }`}
              >
                {topic === 'all' ? 'Tất cả chủ đề IT' : topic}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Left Player + Practice */}
            {activeVideo && (
              <div className="lg:col-span-8 space-y-4">
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
                  <YouTubeListeningPlayer
                    videoId={activeVideo.youtubeId}
                    title={activeVideo.titleEn}
                    hasEnSub={activeVideo.hasEnSub}
                  />
                  <div className="p-5 space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                          <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-sky-800">
                            {activeVideo.topic}
                          </span>
                          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-slate-700">
                            {activeVideo.level} · {activeVideo.durationMinutes} phút
                          </span>
                          <span className="text-slate-500">
                            {activeVideo.channelName} · {activeVideo.speaker}
                          </span>
                        </div>
                        <h3 className="mt-2 text-lg font-extrabold text-slate-900">
                          {activeVideo.titleEn}
                        </h3>
                        <p className="text-xs font-medium text-slate-600">{activeVideo.titleVi}</p>
                      </div>

                      <button
                        type="button"
                        disabled={saving}
                        onClick={handleMarkVideoCompleted}
                        className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                          activeVideo.completed
                            ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                            : 'bg-slate-900 text-white hover:bg-slate-800'
                        }`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {activeVideo.completed ? 'Đã hoàn thành' : 'Đánh dấu đã nghe xong'}
                      </button>
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed">{activeVideo.summaryVi}</p>
                  </div>
                </div>

                {/* Key IT Phrases */}
                {activeVideo.keyPhrases?.length > 0 && (
                  <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                        <Sparkles className="h-4 w-4 text-indigo-600" />
                        Cụm từ chuyên ngành quan trọng trong video
                      </h4>
                      <button
                        type="button"
                        onClick={() =>
                          onSaveTerms(
                            activeVideo.keyPhrases.map((p) => ({
                              term: p.phrase,
                              phonetic: p.phonetic,
                              meaningVi: p.meaningVi,
                              exampleEn: p.exampleEn,
                              exampleVi: p.exampleVi,
                              domain: activeVideo.topic
                            }))
                          )
                        }
                        className="inline-flex items-center gap-1 rounded-xl bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                      >
                        <BookmarkPlus className="h-3.5 w-3.5" />
                        Lưu hết vào Bộ thẻ IT
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {activeVideo.keyPhrases.map((p, idx) => {
                        const saved = Boolean(savedTermsMap[String(p.phrase || '').toLowerCase()]);
                        return (
                          <div
                            key={idx}
                            className="rounded-xl border border-slate-200 p-3 text-xs space-y-1"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <span className="font-bold text-slate-900">{p.phrase}</span>
                                {p.phonetic && (
                                  <span className="ml-2 font-mono text-[11px] text-slate-400">
                                    {p.phonetic}
                                  </span>
                                )}
                              </div>
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => speakEnglish(p.phrase)}
                                  className="rounded-lg border border-slate-200 p-1 text-indigo-600 hover:bg-indigo-50"
                                >
                                  <Volume2 className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    onSaveTerms([
                                      {
                                        term: p.phrase,
                                        phonetic: p.phonetic,
                                        meaningVi: p.meaningVi,
                                        exampleEn: p.exampleEn,
                                        exampleVi: p.exampleVi,
                                        domain: activeVideo.topic
                                      }
                                    ])
                                  }
                                  className={`rounded-lg px-2 py-1 text-[11px] font-semibold ${
                                    saved
                                      ? 'bg-emerald-100 text-emerald-800'
                                      : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
                                  }`}
                                >
                                  {saved ? <Check className="h-3 w-3 inline" /> : '+ Thẻ'}
                                </button>
                              </div>
                            </div>
                            <p className="font-semibold text-slate-700">{p.meaningVi}</p>
                            {p.exampleEn && <p className="text-slate-500 italic">{p.exampleEn}</p>}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Dictation Clips linked to Video */}
                {activeVideo.dictationClips?.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="text-sm font-bold text-slate-900">
                      Nghe chép từ khóa cốt lõi từ bài nói này
                    </h4>
                    {activeVideo.dictationClips.map((clip) => (
                      <ClozeDrillCard
                        key={clip.id}
                        drill={clip}
                        onChecked={handleClipDictationChecked}
                      />
                    ))}
                  </div>
                )}

                {/* Comprehension Questions */}
                {activeVideo.questions?.length > 0 && (
                  <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
                    <h4 className="text-sm font-bold text-slate-900">
                      Kiểm tra nghe hiểu video ({Object.keys(quizAnswers).length}/
                      {activeVideo.questions.length})
                    </h4>
                    {activeVideo.questions.map((q, qIdx) => {
                      const chosen = quizAnswers[qIdx];
                      const isAnswered = chosen !== undefined;
                      return (
                        <div key={qIdx} className="rounded-xl border border-slate-200 p-3.5 space-y-2 text-xs">
                          <p className="font-bold text-sm text-slate-900">{q.prompt}</p>
                          <div className="grid grid-cols-1 gap-1.5">
                            {(q.options || []).map((opt) => {
                              const cls = !isAnswered
                                ? 'border-slate-200 bg-white hover:border-sky-300'
                                : opt === q.correctAnswer
                                ? 'border-emerald-400 bg-emerald-50 text-emerald-900 font-semibold'
                                : chosen === opt
                                ? 'border-rose-400 bg-rose-50 text-rose-900'
                                : 'border-slate-100 bg-slate-50 text-slate-400';
                              return (
                                <button
                                  key={opt}
                                  type="button"
                                  disabled={isAnswered}
                                  onClick={() => handleVideoQuizAnswer(qIdx, opt)}
                                  className={`text-left rounded-lg border px-3 py-2 transition ${cls}`}
                                >
                                  {opt}
                                </button>
                              );
                            })}
                          </div>
                          {isAnswered && (
                            <p className="rounded-lg bg-sky-50 px-3 py-2 text-sky-950">
                              {q.explanationVi}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Right Playlist */}
            <aside className="lg:col-span-4 space-y-2.5">
              {filteredVideos.map((v) => {
                const selected = activeVideo?.slug === v.slug;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setSelectedSlug(v.slug)}
                    className={`w-full text-left rounded-2xl border p-3.5 transition flex gap-3 ${
                      selected
                        ? 'border-sky-500 bg-sky-50/70 shadow-xs'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-xl bg-slate-900">
                      <img
                        src={`https://i.ytimg.com/vi/${v.youtubeId}/mqdefault.jpg`}
                        alt={v.titleEn}
                        className="h-full w-full object-cover opacity-90"
                      />
                      <span className="absolute bottom-1 right-1 rounded bg-black/75 px-1.5 py-0.5 text-[10px] font-bold text-white">
                        {v.durationMinutes}p
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1 text-[10px] font-bold">
                        <span className="text-sky-700">{v.topic}</span>
                        {v.completed ? (
                          <span className="text-emerald-700">✓ Đã xong</span>
                        ) : (
                          <span className="text-slate-400">{v.level}</span>
                        )}
                      </div>
                      <h5 className="mt-0.5 text-xs font-bold text-slate-900 line-clamp-2">
                        {v.titleVi}
                      </h5>
                      <div className="mt-1 inline-flex items-center gap-1 text-[11px] text-slate-500">
                        <PlayCircle className="h-3 w-3 text-sky-600" />
                        {v.channelName}
                      </div>
                    </div>
                  </button>
                );
              })}
            </aside>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {drillCategories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setDrillCategory(cat)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                  drillCategory === cat
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white border border-slate-200 text-slate-600 hover:border-indigo-300'
                }`}
              >
                {cat === 'all' ? 'Tất cả bối cảnh IT' : cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {filteredDrills.map((drill) => (
              <ClozeDrillCard key={drill.id} drill={drill} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
