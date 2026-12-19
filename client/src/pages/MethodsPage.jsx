import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import { Clock, Compass, Edit3, Plus, RefreshCw, Sparkles, Trash2, X } from 'lucide-react';
import { api } from '../api/client';

const CATEGORIES = [
  { id: 'all', label: 'Tất cả' },
  { id: 'focus', label: 'Tập trung' },
  { id: 'vocabulary', label: 'Nhớ từ vựng' },
  { id: 'roadmap', label: 'Lộ trình' },
  { id: 'goal', label: 'Mục tiêu' },
  { id: 'listening', label: 'Nghe' },
  { id: 'speaking', label: 'Nói' }
];

const EMPTY_METHOD = {
  slug: '',
  title: '',
  category: 'focus',
  summary: '',
  contentMarkdown: '',
  dailyMinutes: 25,
  isActive: true
};

export default function MethodsPage() {
  const [methods, setMethods] = useState([]);
  const [category, setCategory] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_METHOD);
  const [saving, setSaving] = useState(false);

  async function loadMethods(cat = category) {
    setLoading(true);
    setError('');
    try {
      const res = await api.listMethods(cat);
      setMethods(res.methods);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadMethods(category);
  }, [category]);

  function openCreate() {
    setEditing(null);
    setForm(EMPTY_METHOD);
    setModalOpen(true);
  }

  function openEdit(m) {
    setEditing(m);
    setForm({
      slug: m.slug,
      title: m.title,
      category: m.category,
      summary: m.summary || '',
      contentMarkdown: m.contentMarkdown,
      dailyMinutes: m.dailyMinutes || 25,
      isActive: m.isActive
    });
    setModalOpen(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    if (!form.title.trim() || !form.contentMarkdown.trim()) return;
    setSaving(true);
    try {
      if (editing) {
        await api.updateMethod(editing.id, {
          title: form.title,
          category: form.category,
          summary: form.summary,
          contentMarkdown: form.contentMarkdown,
          dailyMinutes: Number(form.dailyMinutes),
          isActive: form.isActive
        });
      } else {
        await api.upsertMethod({
          ...form,
          dailyMinutes: Number(form.dailyMinutes)
        });
      }
      setModalOpen(false);
      await loadMethods();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(m) {
    await api.updateMethod(m.id, { isActive: !m.isActive });
    await loadMethods();
  }

  async function handleDelete(m) {
    if (!window.confirm(`Xoá phương pháp "${m.title}"?`)) return;
    await api.deleteMethod(m.id);
    await loadMethods();
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
            <Compass className="h-6 w-6 text-indigo-600" />
            Phương pháp học &amp; Mục tiêu (Sync Antigravity MCP)
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Lưu trữ chiến lược tập trung, cách đặt mục tiêu và mẹo nhớ từ lâu do bạn hoặc giáo viên Antigravity cập nhật.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 shrink-0">
          <Link
            to="/session"
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-3.5 py-2 text-xs font-extrabold text-slate-950 hover:bg-amber-300"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Tự tạo buổi học AI (25p)
          </Link>
          <button
            type="button"
            onClick={() => loadMethods()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Làm mới
          </button>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            Thêm phương pháp
          </button>
        </div>
      </div>

      {/* MCP Info Callout */}
      <div className="rounded-2xl border border-violet-200 bg-violet-50/70 p-4 flex items-start gap-3">
        <Sparkles className="h-5 w-5 text-violet-600 shrink-0 mt-0.5" />
        <div className="text-xs text-violet-900 leading-relaxed">
          <strong>Đồng bộ trực tiếp với Giáo viên AI (Antigravity MCP):</strong> Trong khung chat Antigravity, bạn có thể nhắn ví dụ:{' '}
          <code className="rounded bg-white px-1.5 py-0.5 text-violet-800">
            &quot;Cập nhật cho tôi phương pháp luyện nghe shadowing 10 phút mỗi tối qua MCP&quot;
          </code>{' '}
          — giáo viên sẽ tự động ghi vào SQL Server và hiển thị tại đây sau khi bấm <strong>Làm mới</strong>.
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-1.5">
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setCategory(c.id)}
            className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              category === c.id
                ? 'bg-indigo-600 text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <div key={n} className="h-40 rounded-2xl bg-slate-200 animate-pulse" />
          ))}
        </div>
      ) : methods.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          Chưa có phương pháp học nào trong nhóm này.
        </div>
      ) : (
        <div className="space-y-4">
          {methods.map((m) => (
            <article
              key={m.id}
              className={`rounded-2xl border bg-white p-6 shadow-xs transition ${
                m.isActive ? 'border-slate-200' : 'border-slate-200 opacity-65'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold uppercase text-indigo-700">
                      {m.category}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-700">
                      <Clock className="h-3 w-3" /> {m.dailyMinutes} phút/ngày
                    </span>
                    {m.updatedBy === 'mcp_teacher' && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-violet-50 px-2.5 py-0.5 text-[11px] font-semibold text-violet-700">
                        <Sparkles className="h-3 w-3" /> Cập nhật từ MCP
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => toggleActive(m)}
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        m.isActive
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {m.isActive ? 'Đang áp dụng' : 'Tạm ẩn'}
                    </button>
                  </div>
                  <h2 className="text-lg font-extrabold text-slate-900">{m.title}</h2>
                  {m.summary && <p className="mt-1 text-xs text-slate-500">{m.summary}</p>}
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEdit(m)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                    title="Chỉnh sửa"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(m)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    title="Xoá"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="markdown-coach pt-4 text-sm">
                <ReactMarkdown>{m.contentMarkdown}</ReactMarkdown>
              </div>
            </article>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 overflow-y-auto">
          <div className="w-full max-w-xl rounded-2xl bg-white p-6 shadow-xl my-8">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">
                {editing ? 'Chỉnh sửa phương pháp học' : 'Thêm phương pháp học mới'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Tiêu đề *</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Nhóm</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  >
                    {CATEGORIES.filter((c) => c.id !== 'all').map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Thời lượng (phút/ngày)</label>
                  <input
                    type="number"
                    min={5}
                    max={240}
                    value={form.dailyMinutes}
                    onChange={(e) => setForm((f) => ({ ...f, dailyMinutes: e.target.value }))}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Tóm tắt ngắn</label>
                <input
                  type="text"
                  value={form.summary}
                  onChange={(e) => setForm((f) => ({ ...f, summary: e.target.value }))}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Nội dung hướng dẫn (Markdown) *</label>
                <textarea
                  rows={6}
                  required
                  value={form.contentMarkdown}
                  onChange={(e) => setForm((f) => ({ ...f, contentMarkdown: e.target.value }))}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700"
                >
                  Huỷ
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                  {saving ? 'Đang lưu...' : 'Lưu phương pháp'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
