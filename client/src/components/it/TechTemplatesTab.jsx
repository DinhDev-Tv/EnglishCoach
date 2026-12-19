import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Copy, MessageSquareText, Volume2 } from 'lucide-react';
import { speakEnglish } from '../../utils/speech';

export default function TechTemplatesTab({ templates = [] }) {
  const [copiedKey, setCopiedKey] = useState('');

  async function handleCopy(key, text) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey((prev) => (prev === key ? '' : prev)), 1800);
    } catch {
      // Ignore clipboard failures
    }
  }

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-indigo-100 bg-indigo-50/60 p-4 text-xs text-indigo-950 flex flex-wrap items-center justify-between gap-2">
        <span>
          <strong>Cách dùng hiệu quả:</strong> Nghe &amp; nhại lại từng mẫu câu công việc, sau đó bấm{' '}
          <strong>Thực hành nhập vai với AI</strong> để tập phản xạ trực tiếp với phòng chat 1–1!
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {templates.map((tpl) => {
          const preset = tpl.roleplayPreset || {};
          const chatParams = new URLSearchParams();
          if (preset.topic) chatParams.set('customTopic', preset.topic);
          if (preset.level) chatParams.set('customLevel', preset.level);
          if (preset.persona) chatParams.set('customPersona', preset.persona);
          if (preset.context) chatParams.set('customContext', preset.context);

          return (
            <article
              key={tpl.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                      CEFR {tpl.level}
                    </span>
                    <h3 className="mt-1.5 text-base font-extrabold text-slate-900">{tpl.titleVi}</h3>
                    <p className="text-xs font-medium text-indigo-700">{tpl.titleEn}</p>
                  </div>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">{tpl.situationVi}</p>

                <div className="space-y-2.5">
                  {(tpl.phrases || []).map((p, idx) => {
                    const key = `${tpl.id}-${idx}`;
                    const copied = copiedKey === key;
                    return (
                      <div key={key} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-xs font-bold text-slate-900 leading-relaxed">{p.en}</p>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => speakEnglish(p.en)}
                              className="rounded-lg border border-slate-200 bg-white p-1.5 text-indigo-600 hover:bg-indigo-50"
                              title="Nghe mẫu câu"
                            >
                              <Volume2 className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleCopy(key, p.en)}
                              className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-100"
                              title="Sao chép mẫu câu"
                            >
                              {copied ? (
                                <Check className="h-3.5 w-3.5 text-emerald-600" />
                              ) : (
                                <Copy className="h-3.5 w-3.5" />
                              )}
                            </button>
                          </div>
                        </div>
                        <p className="text-xs text-slate-600">{p.vi}</p>
                        {p.nuanceVi && (
                          <p className="text-[11px] text-indigo-700">✨ {p.nuanceVi}</p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <Link
                to={`/chat?${chatParams.toString()}`}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 transition"
              >
                <MessageSquareText className="h-4 w-4" />
                Thực hành nhập vai tình huống này với AI
                <ArrowRight className="h-4 w-4" />
              </Link>
            </article>
          );
        })}
      </div>
    </div>
  );
}
