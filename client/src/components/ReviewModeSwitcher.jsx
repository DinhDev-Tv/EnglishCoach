import { Link, useSearchParams } from 'react-router-dom';
import { CheckSquare, Keyboard, Layers, Puzzle } from 'lucide-react';

const MODES = [
  { id: 'flashcards', label: 'Flashcards', path: '/study/review', icon: Layers },
  { id: 'quiz', label: 'Quiz', path: '/study/review/quiz', icon: CheckSquare },
  { id: 'typing', label: 'Gõ từ', path: '/study/review/typing', icon: Keyboard },
  { id: 'match', label: 'Ghép cặp', path: '/study/review/match', icon: Puzzle }
];

export default function ReviewModeSwitcher({ activeMode = 'flashcards' }) {
  const [searchParams] = useSearchParams();
  const qs = searchParams.toString();
  const suffix = qs ? `?${qs}` : '';

  return (
    <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-slate-200 bg-slate-100/80 p-1">
      {MODES.map((m) => {
        const Icon = m.icon;
        const isActive = activeMode === m.id;
        return (
          <Link
            key={m.id}
            to={`${m.path}${suffix}`}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
              isActive
                ? 'bg-white text-indigo-700 shadow-xs'
                : 'text-slate-600 hover:bg-white/60 hover:text-slate-900'
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            <span>{m.label}</span>
          </Link>
        );
      })}
    </div>
  );
}
