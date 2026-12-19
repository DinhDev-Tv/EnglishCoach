import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { POS_SELECT_OPTIONS } from '../utils/partOfSpeech';

const EMPTY = {
  term: '',
  meaningVi: '',
  phonetic: '',
  partOfSpeech: 'noun',
  collocation: '',
  exampleEn: '',
  exampleVi: '',
  memoryTip: ''
};

export default function CardModal({ open, initialCard, onClose, onSave }) {
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialCard) {
      setForm({
        term: initialCard.term || '',
        meaningVi: initialCard.meaningVi || '',
        phonetic: initialCard.phonetic || '',
        partOfSpeech: initialCard.partOfSpeech || '',
        collocation: initialCard.collocation || '',
        exampleEn: initialCard.exampleEn || '',
        exampleVi: initialCard.exampleVi || '',
        memoryTip: initialCard.memoryTip || ''
      });
    } else {
      setForm(EMPTY);
    }
    setError('');
  }, [initialCard, open]);

  if (!open) return null;

  function updateField(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.term.trim() || !form.meaningVi.trim()) {
      setError('Vui lòng nhập từ/cụm từ tiếng Anh và nghĩa tiếng Việt.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await onSave(form);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 overflow-y-auto">
      <div className="w-full max-w-xl rounded-2xl bg-white p-6 shadow-xl my-8">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">
            {initialCard ? 'Chỉnh sửa thẻ từ vựng' : 'Thêm thẻ từ vựng mới'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Từ / Cụm từ (EN) *</label>
              <input
                type="text"
                value={form.term}
                onChange={(e) => updateField('term', e.target.value)}
                placeholder="e.g. stick to a plan"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Nghĩa tiếng Việt *</label>
              <input
                type="text"
                value={form.meaningVi}
                onChange={(e) => updateField('meaningVi', e.target.value)}
                placeholder="kiên trì bám sát kế hoạch"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Phiên âm (IPA)</label>
              <input
                type="text"
                value={form.phonetic}
                onChange={(e) => updateField('phonetic', e.target.value)}
                placeholder="/stɪk tuː ə plæn/"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Từ loại (Danh từ / Động từ / Tính từ / Trạng từ...) *
              </label>
              <select
                value={form.partOfSpeech || 'phrase'}
                onChange={(e) => updateField('partOfSpeech', e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800 focus:border-indigo-500 focus:outline-none"
              >
                {POS_SELECT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
                {form.partOfSpeech &&
                  !POS_SELECT_OPTIONS.some(
                    (o) => o.value.toLowerCase() === form.partOfSpeech.trim().toLowerCase()
                  ) && <option value={form.partOfSpeech}>{form.partOfSpeech}</option>}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Cụm hay đi kèm (Collocation)</label>
            <input
              type="text"
              value={form.collocation}
              onChange={(e) => updateField('collocation', e.target.value)}
              placeholder="stick to a study plan / routine"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Câu ví dụ thực tế (EN)</label>
            <input
              type="text"
              value={form.exampleEn}
              onChange={(e) => updateField('exampleEn', e.target.value)}
              placeholder="I try to stick to my 25-minute English plan every night."
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Dịch nghĩa ví dụ (VI)</label>
            <input
              type="text"
              value={form.exampleVi}
              onChange={(e) => updateField('exampleVi', e.target.value)}
              placeholder="Tôi cố gắng bám sát kế hoạch học 25 phút mỗi tối."
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Mẹo ghi nhớ lâu</label>
            <textarea
              rows={2}
              value={form.memoryTip}
              onChange={(e) => updateField('memoryTip', e.target.value)}
              placeholder="Liên tưởng hình ảnh hoặc ngữ cảnh cá nhân..."
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Huỷ
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {saving ? 'Đang lưu...' : initialCard ? 'Cập nhật thẻ' : 'Thêm thẻ'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
