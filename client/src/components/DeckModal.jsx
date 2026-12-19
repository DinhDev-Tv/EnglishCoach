import { useEffect, useState } from 'react';
import { X } from 'lucide-react';

export default function DeckModal({ open, initialDeck, onClose, onSave }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Daily & Work');
  const [level, setLevel] = useState('B1');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialDeck) {
      setTitle(initialDeck.title || '');
      setDescription(initialDeck.description || '');
      setCategory(initialDeck.category || 'General');
      setLevel(initialDeck.level || 'B1');
    } else {
      setTitle('');
      setDescription('');
      setCategory('Daily & Work');
      setLevel('B1');
    }
    setError('');
  }, [initialDeck, open]);

  if (!open) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    if (!title.trim()) {
      setError('Vui lòng nhập tên bộ thẻ.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await onSave({ title: title.trim(), description: description.trim(), category, level });
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">
            {initialDeck ? 'Chỉnh sửa bộ thẻ' : 'Tạo bộ thẻ học mới'}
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

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Tên bộ thẻ *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ví dụ: Giao tiếp khi họp nhóm"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Mô tả ngắn</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Mục tiêu hoặc ngữ cảnh áp dụng của bộ thẻ này..."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Chủ đề</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              >
                <option value="TOEIC 600">TOEIC 600</option>
                <option value="IELTS 6.5-7.5">IELTS 6.5-7.5</option>
                <option value="Phrasal & Idioms">Phrasal &amp; Idioms</option>
                <option value="IT English">IT English</option>
                <option value="Daily Life">Daily Life</option>
                <option value="Food & Dining">Food &amp; Dining</option>
                <option value="Travel & Plans">Travel &amp; Plans</option>
                <option value="Shopping & Social">Shopping &amp; Social</option>
                <option value="Health & Feelings">Health &amp; Feelings</option>
                <option value="Communication">Communication</option>
                <option value="Study & Mindset">Study &amp; Mindset</option>
                <option value="Daily & Work">Daily &amp; Work</option>
                <option value="General">General</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Trình độ</label>
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              >
                <option value="A1">A1 (Khởi đầu)</option>
                <option value="A2">A2 (Cơ bản)</option>
                <option value="B1">B1 (Trung cấp)</option>
                <option value="B1-B2">B1-B2</option>
                <option value="B2">B2 (Khá)</option>
                <option value="C1">C1 (Nâng cao)</option>
                <option value="TOEIC 500-700">TOEIC 500–700</option>
                <option value="IELTS 6.5-7.5">IELTS 6.5–7.5</option>
              </select>
            </div>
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
              {saving ? 'Đang lưu...' : initialDeck ? 'Cập nhật' : 'Tạo bộ thẻ'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
