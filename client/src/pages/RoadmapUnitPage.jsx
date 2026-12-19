import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Circle,
  Clock,
  Loader2,
  MessageSquareText,
  Mic,
  Sparkles,
  Trophy,
  Volume2,
  X
} from 'lucide-react';
import { api } from '../api/client';
import {
  NodeGrammarIcon,
  NodeListeningIcon,
  NodeSpeakingIcon,
  NodeTechIcon,
  NodeVocabIcon,
  PlanetEmblem,
  RocketCompanion
} from '../components/CosmosIcons';
import PartOfSpeechBadge from '../components/PartOfSpeechBadge';
import PronunciationChecker from '../components/PronunciationChecker';
import { speakEnglish, speakSlow } from '../utils/speech';

export default function RoadmapUnitPage() {
  const { unitSlug } = useParams();
  const [searchParams] = useSearchParams();
  const focusedStep = searchParams.get('step') || '';

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingTask, setUpdatingTask] = useState('');
  const [speakFeedback, setSpeakFeedback] = useState('');
  const [showAllCards, setShowAllCards] = useState(false);

  async function loadUnit() {
    setLoading(true);
    setError('');
    try {
      const res = await api.getRoadmapUnit(unitSlug);
      setData(res);
    } catch (err) {
      setError(err.message || 'Không tải được nội dung Unit.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadUnit();
    setSpeakFeedback('');
    setShowAllCards(false);
  }, [unitSlug]);

  useEffect(() => {
    if (!loading && data && focusedStep) {
      const el = document.getElementById(`unit-step-${focusedStep}`);
      if (el) {
        setTimeout(() => {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 120);
      }
    }
  }, [loading, data, focusedStep]);

  async function handleToggleTask(taskId, nextCompleted, score = 0) {
    setUpdatingTask(taskId);
    try {
      const updated = await api.updateRoadmapUnitTask(unitSlug, {
        taskId,
        completed: nextCompleted,
        score
      });
      setData(updated);
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingTask('');
    }
  }

  async function handleOutputDrillScored(evalResult) {
    const score = Number(evalResult?.score || 0);
    if (score >= 65) {
      setSpeakFeedback(`Xuất sắc (${score}%)! +30 XP — Đã mở khóa hoàn thành Bước 4!`);
      const applyTask = data?.tasks?.find((t) => t.id === 'apply-output');
      if (!applyTask?.completed) {
        await handleToggleTask('apply-output', true, score);
      }
    } else {
      setSpeakFeedback(`Đạt ${score}% — hãy nghe lại mẫu rồi đọc rõ trọng âm để vượt mốc 65% nhé!`);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 flex flex-col items-center justify-center gap-3 text-sm font-bold text-[#64748B]">
        <RocketCompanion size={70} variant="orbit" className="animate-cosmos-float" />
        <div className="flex items-center gap-2">
          <Loader2 className="h-4 w-4 animate-spin text-[#2563EB]" />
          <span>Đang mở bài học khép kín...</span>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10 space-y-4">
        <Link to="/" className="cosmos-btn cosmos-btn-outline px-4 py-2 text-xs">
          <ArrowLeft className="h-4 w-4" /> Về Hành Trình Vũ Trụ
        </Link>
        <div className="cosmos-card border-[#E11D48] bg-[#FFF1F2] p-6 text-[#9F1239]">
          <p className="font-black">Không tìm thấy Unit này</p>
          <p className="mt-1 text-sm font-semibold">{error}</p>
        </div>
      </div>
    );
  }

  const { stage, unit, tasks, deck, previewCards, grammarTopic, listeningLesson, itDoc, navigation } = data;
  const vocabTask = tasks.find((t) => t.id === 'learn-vocab');
  const grammarTask = tasks.find((t) => t.id === 'learn-grammar');
  const inputTask = tasks.find((t) => t.id === 'practice-input');
  const outputTask = tasks.find((t) => t.id === 'apply-output');

  const visibleCards = showAllCards ? previewCards || [] : (previewCards || []).slice(0, 6);

  const drillCard = unit.outputDrill
    ? {
        id: null,
        term: unit.outputDrill.targetSentenceEn,
        phonetic: unit.outputDrill.phonetic || '',
        meaningVi: unit.outputDrill.promptVi || '',
        exampleEn: unit.outputDrill.targetSentenceEn
      }
    : null;

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-5 sm:py-7 space-y-6">
      {/* COSMOS LESSON TOP PROGRESS BAR */}
      <div className="sticky top-14 lg:top-0 z-30 bg-white/95 backdrop-blur-md py-3 -mx-4 px-4 sm:-mx-6 sm:px-6 border-b-2 border-[#E2E8F0] flex items-center gap-3.5">
        <Link
          to="/"
          title="Quay lại Hành trình"
          className="rounded-xl border-2 border-[#E2E8F0] p-2 text-[#94A3B8] hover:bg-[#F8FAFC] hover:text-[#1E293B] transition-colors shrink-0"
        >
          <X className="h-5 w-5 stroke-[2.5]" />
        </Link>
        <div className="flex-1 cosmos-progress-track h-4">
          <div
            className="cosmos-progress-fill bg-gradient-to-r from-[#2563EB] to-[#7C3AED]"
            style={{ width: `${Math.max(8, unit.progressPct)}%` }}
          />
        </div>
        <span className="text-xs font-black text-[#1D4ED8] shrink-0">
          {unit.doneTasksCount}/{unit.totalTasksCount} TRẠM
        </span>
      </div>

      {/* PLANETARY UNIT HERO */}
      <div className="rounded-3xl bg-gradient-to-r from-[#1D4ED8] via-[#2563EB] to-[#7C3AED] border-b-4 border-[#1E3A8A] p-5 sm:p-6 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-xs font-black uppercase tracking-wider text-white/90">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/20 px-2.5 py-0.5">
              <PlanetEmblem planetKey={stage.planetKey} size={18} />
              {stage.planetNameVi} · {stage.cefr}
            </span>
            {unit.sourceStandard && (
              <span className="rounded-lg bg-black/20 px-2.5 py-0.5 text-[11px] font-bold normal-case">
                Chuẩn: {unit.sourceStandard}
              </span>
            )}
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" /> ~{unit.estimatedMinutes} phút
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black leading-snug">{unit.titleVi}</h1>
          <p className="text-sm font-bold text-blue-100">{unit.outcomeVi}</p>
        </div>
        <RocketCompanion
          size={80}
          variant={unit.status === 'completed' ? 'trophy' : 'launch'}
          className="shrink-0 self-end sm:self-center"
        />
      </div>

      {/* STEP 1: VOCABULARY COLLOCATIONS (12 DEDICATED CHUNKS) */}
      {vocabTask && (
        <section
          id="unit-step-learn-vocab"
          className={`scroll-mt-24 cosmos-card p-5 sm:p-6 space-y-4 ${
            focusedStep === 'learn-vocab'
              ? 'border-[#2563EB] ring-4 ring-[#DBEAFE]'
              : vocabTask.completed
              ? 'border-[#F59E0B]'
              : ''
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#2563EB] border-b-4 border-[#1D4ED8] text-white shrink-0">
                <NodeVocabIcon size={26} />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-black uppercase tracking-wider text-[#1D4ED8]">
                    TRẠM 1 · TỪ VỰNG CỐT LÕI (+20 XP)
                  </span>
                  {vocabTask.autoDetected && (
                    <span className="rounded-lg bg-[#DBEAFE] px-2 py-0.5 text-[10px] font-black text-[#1D4ED8]">
                      Tự đồng bộ SRS
                    </span>
                  )}
                </div>
                <h2 className="text-base sm:text-lg font-black text-[#0F172A]">{vocabTask.titleVi}</h2>
                <p className="text-xs font-semibold text-[#64748B]">{vocabTask.subtitleVi}</p>
              </div>
            </div>

            <button
              type="button"
              disabled={updatingTask === 'learn-vocab'}
              onClick={() => handleToggleTask('learn-vocab', !vocabTask.completed)}
              className={`cosmos-btn px-4 py-2 text-xs uppercase shrink-0 ${
                vocabTask.completed ? 'cosmos-btn-gold' : 'cosmos-btn-outline'
              }`}
            >
              {vocabTask.completed ? <CheckCircle2 className="h-4 w-4" /> : <Circle className="h-4 w-4" />}
              <span>{vocabTask.completed ? 'Đã xong +20 XP' : 'Hoàn thành Trạm 1'}</span>
            </button>
          </div>

          {visibleCards.length > 0 && (
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {visibleCards.map((card) => (
                  <div
                    key={card.id}
                    className="rounded-2xl border-2 border-[#E2E8F0] bg-[#F8FAFC] p-3.5 flex flex-col justify-between gap-1.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <p className="text-sm font-black text-[#0F172A]">{card.term}</p>
                          <PartOfSpeechBadge value={card.partOfSpeech} compact />
                        </div>
                        {card.phonetic && (
                          <p className="text-xs font-mono font-bold text-[#2563EB]">{card.phonetic}</p>
                        )}
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => speakEnglish(card.term)}
                          className="rounded-xl border-2 border-[#E2E8F0] bg-white p-1.5 text-[#2563EB] hover:bg-[#EFF6FF]"
                          title="Nghe chuẩn"
                        >
                          <Volume2 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => speakSlow(card.term)}
                          className="rounded-xl border-2 border-[#E2E8F0] bg-white px-2 py-1 text-[10px] font-black text-[#64748B] hover:bg-[#F1F5F9]"
                          title="Nghe chậm 0.7x"
                        >
                          0.7x
                        </button>
                      </div>
                    </div>
                    <p className="text-xs font-bold text-[#334155]">{card.meaningVi}</p>
                    {card.exampleEn && (
                      <p className="text-[11px] italic font-semibold text-[#64748B]">"{card.exampleEn}"</p>
                    )}
                  </div>
                ))}
              </div>

              {(previewCards?.length || 0) > 6 && (
                <button
                  type="button"
                  onClick={() => setShowAllCards((v) => !v)}
                  className="text-xs font-extrabold text-[#2563EB] hover:underline"
                >
                  {showAllCards
                    ? 'Thu gọn danh sách cụm từ'
                    : `Xem đầy đủ cả ${previewCards.length} cụm từ trong Unit này ↓`}
                </button>
              )}
            </div>
          )}

          {deck && (
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <Link to={`/decks/${deck.id}/flashcards`} className="cosmos-btn cosmos-btn-cobalt px-4 py-2.5 text-xs uppercase">
                <Sparkles className="h-4 w-4" />
                <span>Học Flashcards ({deck.cardCount ?? deck.totalCards ?? previewCards?.length ?? 12} thẻ)</span>
              </Link>
              <Link to={`/decks/${deck.id}/quiz`} className="cosmos-btn cosmos-btn-cyan px-4 py-2.5 text-xs uppercase">
                <span>Quick Quiz</span>
              </Link>
              <Link to={`/decks/${deck.id}/speaking`} className="cosmos-btn cosmos-btn-outline px-4 py-2.5 text-xs uppercase">
                <Mic className="h-3.5 w-3.5 text-[#F59E0B]" />
                <span>Luyện phát âm</span>
              </Link>
            </div>
          )}
        </section>
      )}

      {/* STEP 2: 1 CORE GRAMMAR POINT */}
      {grammarTask && (
        <section
          id="unit-step-learn-grammar"
          className={`scroll-mt-24 cosmos-card p-5 sm:p-6 space-y-4 ${
            focusedStep === 'learn-grammar'
              ? 'border-[#7C3AED] ring-4 ring-[#EDE9FE]'
              : grammarTask.completed
              ? 'border-[#F59E0B]'
              : ''
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#7C3AED] border-b-4 border-[#5B21B6] text-white shrink-0">
                <NodeGrammarIcon size={26} />
              </div>
              <div>
                <span className="text-[11px] font-black uppercase tracking-wider text-[#6D28D9]">
                  TRẠM 2 · NGỮ PHÁP TRỌNG TÂM (+20 XP)
                </span>
                <h2 className="text-base sm:text-lg font-black text-[#0F172A]">{grammarTask.titleVi}</h2>
                <p className="text-xs font-semibold text-[#64748B]">{grammarTask.subtitleVi}</p>
              </div>
            </div>

            <button
              type="button"
              disabled={updatingTask === 'learn-grammar'}
              onClick={() => handleToggleTask('learn-grammar', !grammarTask.completed)}
              className={`cosmos-btn px-4 py-2 text-xs uppercase shrink-0 ${
                grammarTask.completed ? 'cosmos-btn-gold' : 'cosmos-btn-outline'
              }`}
            >
              {grammarTask.completed ? <CheckCircle2 className="h-4 w-4" /> : <Circle className="h-4 w-4" />}
              <span>{grammarTask.completed ? 'Đã xong +20 XP' : 'Hoàn thành Trạm 2'}</span>
            </button>
          </div>

          {grammarTopic && (
            <div className="rounded-2xl border-2 border-[#DDD6FE] bg-[#F5F3FF] p-4 space-y-3">
              <div>
                <p className="text-sm font-black text-[#0F172A]">
                  {grammarTopic.titleVi} — <span className="text-[#6D28D9]">{grammarTopic.titleEn}</span>
                </p>
                <p className="mt-1 text-xs sm:text-sm font-semibold text-[#334155]">{grammarTopic.summary}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                {grammarTopic.formulaPositive && (
                  <div className="rounded-xl border-2 border-[#E2E8F0] bg-white p-2.5">
                    <span className="text-[10px] font-black uppercase text-[#0D9488]">Khẳng định (+)</span>
                    <p className="mt-0.5 font-mono font-bold text-[#0F172A]">{grammarTopic.formulaPositive}</p>
                  </div>
                )}
                {grammarTopic.formulaNegative && (
                  <div className="rounded-xl border-2 border-[#E2E8F0] bg-white p-2.5">
                    <span className="text-[10px] font-black uppercase text-[#E11D48]">Phủ định (-)</span>
                    <p className="mt-0.5 font-mono font-bold text-[#0F172A]">{grammarTopic.formulaNegative}</p>
                  </div>
                )}
                {grammarTopic.formulaQuestion && (
                  <div className="rounded-xl border-2 border-[#E2E8F0] bg-white p-2.5">
                    <span className="text-[10px] font-black uppercase text-[#2563EB]">Nghi vấn (?)</span>
                    <p className="mt-0.5 font-mono font-bold text-[#0F172A]">{grammarTopic.formulaQuestion}</p>
                  </div>
                )}
              </div>

              {grammarTopic.signalWords && (
                <p className="text-xs font-semibold text-[#334155]">
                  <strong className="font-black text-[#0F172A]">Dấu hiệu nhận biết:</strong> {grammarTopic.signalWords}
                </p>
              )}

              <Link
                to={`/grammar/${grammarTopic.slug}`}
                className="cosmos-btn cosmos-btn-nebula px-5 py-2.5 text-xs uppercase"
              >
                <span>Làm bài tập Ngữ pháp 4 dạng</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          )}
        </section>
      )}

      {/* STEP 3: AUTHENTIC LISTENING OR IT TECHNICAL READING */}
      {inputTask && (
        <section
          id="unit-step-practice-input"
          className={`scroll-mt-24 cosmos-card p-5 sm:p-6 space-y-4 ${
            focusedStep === 'practice-input'
              ? 'border-[#0891B2] ring-4 ring-[#CFFAFE]'
              : inputTask.completed
              ? 'border-[#F59E0B]'
              : ''
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0891B2] border-b-4 border-[#155E75] text-white shrink-0">
                {unit.inputType === 'it_doc' ? <NodeTechIcon size={26} /> : <NodeListeningIcon size={26} />}
              </div>
              <div>
                <span className="text-[11px] font-black uppercase tracking-wider text-[#0E7490]">
                  TRẠM 3 · INPUT THỰC TẾ (+20 XP)
                </span>
                <h2 className="text-base sm:text-lg font-black text-[#0F172A]">{inputTask.titleVi}</h2>
                <p className="text-xs font-semibold text-[#64748B]">{inputTask.subtitleVi}</p>
              </div>
            </div>

            <button
              type="button"
              disabled={updatingTask === 'practice-input'}
              onClick={() => handleToggleTask('practice-input', !inputTask.completed)}
              className={`cosmos-btn px-4 py-2 text-xs uppercase shrink-0 ${
                inputTask.completed ? 'cosmos-btn-gold' : 'cosmos-btn-outline'
              }`}
            >
              {inputTask.completed ? <CheckCircle2 className="h-4 w-4" /> : <Circle className="h-4 w-4" />}
              <span>{inputTask.completed ? 'Đã xong +20 XP' : 'Hoàn thành Trạm 3'}</span>
            </button>
          </div>

          {unit.inputType === 'it_doc' && itDoc ? (
            <div className="rounded-2xl border-2 border-[#99F6E4] bg-[#F0FDFA] p-4 space-y-2.5">
              <span className="inline-block rounded-lg bg-[#0D9488] px-2.5 py-0.5 text-[11px] font-black text-white">
                {itDoc.domain} · ~{itDoc.estimatedMinutes} phút đọc
              </span>
              <p className="text-sm font-black text-[#0F172A]">
                {itDoc.titleVi} ({itDoc.titleEn})
              </p>
              <p className="text-xs font-semibold text-[#334155]">{itDoc.summaryVi}</p>
              <Link to="/it-english" className="cosmos-btn cosmos-btn-cyan px-5 py-2.5 text-xs uppercase">
                <span>Mở tài liệu trong IT English Studio</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : listeningLesson ? (
            <div className="rounded-2xl border-2 border-[#BAE6FD] bg-[#F0F9FF] p-4 space-y-2.5">
              <span className="inline-block rounded-lg bg-[#0891B2] px-2.5 py-0.5 text-[11px] font-black text-white">
                {listeningLesson.topic} · {listeningLesson.durationMinutes} phút · Sub Việt
              </span>
              <p className="text-sm font-black text-[#0F172A]">
                {listeningLesson.titleVi} —{' '}
                <span className="text-[#64748B] font-bold">{listeningLesson.titleEn}</span>
              </p>
              {listeningLesson.summaryVi && (
                <p className="text-xs font-semibold text-[#334155]">{listeningLesson.summaryVi}</p>
              )}
              <Link to="/listening" className="cosmos-btn cosmos-btn-cyan px-5 py-2.5 text-xs uppercase">
                <span>Xem Video Sub Việt & Làm Quiz Nghe</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : null}
        </section>
      )}

      {/* STEP 4: APPLY / SPEAKING DRILL + AI ROLEPLAY */}
      {outputTask && (
        <section
          id="unit-step-apply-output"
          className={`scroll-mt-24 cosmos-card p-5 sm:p-6 space-y-4 ${
            focusedStep === 'apply-output'
              ? 'border-[#F59E0B] ring-4 ring-[#FEF3C7]'
              : outputTask.completed
              ? 'border-[#F59E0B]'
              : ''
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F59E0B] border-b-4 border-[#B45309] text-white shrink-0">
                <NodeSpeakingIcon size={26} />
              </div>
              <div>
                <span className="text-[11px] font-black uppercase tracking-wider text-[#B45309]">
                  TRẠM 4 · NÓI & NHẬP VAI AI CHỐT BÀI (+30 XP)
                </span>
                <h2 className="text-base sm:text-lg font-black text-[#0F172A]">{outputTask.titleVi}</h2>
                <p className="text-xs font-semibold text-[#64748B]">{outputTask.subtitleVi}</p>
              </div>
            </div>

            <button
              type="button"
              disabled={updatingTask === 'apply-output'}
              onClick={() => handleToggleTask('apply-output', !outputTask.completed)}
              className={`cosmos-btn px-4 py-2 text-xs uppercase shrink-0 ${
                outputTask.completed ? 'cosmos-btn-gold' : 'cosmos-btn-outline'
              }`}
            >
              {outputTask.completed ? <CheckCircle2 className="h-4 w-4" /> : <Circle className="h-4 w-4" />}
              <span>{outputTask.completed ? 'Đã xong +30 XP' : 'Hoàn thành Trạm 4'}</span>
            </button>
          </div>

          {drillCard && (
            <div className="rounded-2xl border-2 border-[#FDE68A] bg-[#FFFBEB] p-4 space-y-3">
              <div>
                <p className="text-xs font-black uppercase tracking-wide text-[#B45309]">
                  Thử thách Nói chốt Trạm (Đạt ≥ 65% tự mở khóa hoàn thành!)
                </p>
                <p className="mt-1 text-sm font-extrabold text-[#0F172A]">{unit.outputDrill.promptVi}</p>
                {unit.outputDrill.tipVi && (
                  <p className="mt-0.5 text-xs font-semibold text-[#64748B]">💡 {unit.outputDrill.tipVi}</p>
                )}
              </div>

              <PronunciationChecker
                card={drillCard}
                targetMode="term"
                compact
                shortcutEnabled={false}
                onScored={handleOutputDrillScored}
              />

              {speakFeedback && (
                <p className="rounded-xl border-2 border-[#2563EB] bg-[#EFF6FF] px-3.5 py-2 text-xs font-black text-[#1D4ED8]">
                  {speakFeedback}
                </p>
              )}
            </div>
          )}

          <div className="rounded-2xl border-2 border-[#E2E8F0] bg-[#F8FAFC] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <MessageSquareText className="h-5 w-5 text-[#E11D48] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-black text-[#0F172A]">
                  Thực chiến 3–5 phút với Giáo viên AI 1–1
                </p>
                <p className="text-xs font-semibold text-[#64748B]">
                  {unit.chatPreset?.labelVi || 'Nhập vai tình huống thực tế của Unit này.'}
                </p>
              </div>
            </div>
            <Link to={outputTask.actionPath} className="cosmos-btn cosmos-btn-coral px-4 py-2.5 text-xs uppercase shrink-0">
              <span>Mở phòng Nhập vai AI</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      )}

      {/* BOTTOM NAVIGATION */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
        <Link to="/" className="cosmos-btn cosmos-btn-outline px-4 py-3 text-xs uppercase">
          <ArrowLeft className="h-4 w-4" />
          <span>Về Bản đồ Vũ trụ</span>
        </Link>

        <div className="flex flex-wrap items-center justify-end gap-2.5">
          {navigation.isLastInStage && (
            <Link
              to={`/tests/milestone/${stage.id}`}
              className="cosmos-btn cosmos-btn-gold px-5 py-3 text-xs uppercase"
            >
              <Trophy className="h-4 w-4" />
              <span>Thi Huy Hiệu {stage.planetNameVi} (+150 XP)</span>
            </Link>
          )}
          {navigation.nextUnit && (
            <Link
              to={`/roadmap/units/${navigation.nextUnit.slug}`}
              className="cosmos-btn cosmos-btn-cobalt px-5 py-3 text-xs uppercase"
            >
              <span className="truncate">
                Tiếp: {navigation.nextUnit.titleVi.replace(/^Unit \d+\.\d+:\s*/i, '')}
              </span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
