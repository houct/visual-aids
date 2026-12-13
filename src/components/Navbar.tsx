import { useEffect, useState } from 'react';
import { BookOpen, Search, Shapes, X } from 'lucide-react';
import type { GradeId } from '../types/aid';

export type NavActive = 'home' | 'guide' | 'search' | GradeId;

interface NavbarProps {
  active: NavActive;
  searchQuery?: string;
  onNavigate: (hash: string) => void;
  onSearchSubmit: (q: string) => void;
}

const NAV_GRADES: { id: GradeId; label: string }[] = [
  { id: '10', label: '高一' },
  { id: '11A', label: '高二A' },
  { id: '11B', label: '高二B' },
  { id: '12甲', label: '高三甲' },
  { id: '12乙', label: '高三乙' },
  { id: '跨年級', label: '趣味遊戲' },
];

export function Navbar({ active, searchQuery = '', onNavigate, onSearchSubmit }: NavbarProps) {
  const [localQuery, setLocalQuery] = useState(searchQuery);

  useEffect(() => {
    setLocalQuery(searchQuery);
  }, [searchQuery]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchSubmit(localQuery);
  };

  return (
    <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        {/* Brand */}
        <button
          type="button"
          onClick={() => onNavigate('#/')}
          className="flex items-center gap-2.5 min-w-0 text-left group shrink-0"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-sky-500 text-white flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
            <Shapes className="w-5 h-5" />
          </div>
          <span className="text-base sm:text-lg font-bold tracking-tight text-slate-900">
            杰出數材
          </span>
        </button>

        {/* Direct Grade Portal Navigation */}
        <nav aria-label="年級分館導覽" className="flex items-center gap-0.5 sm:gap-1 overflow-x-auto py-1">
          <button
            type="button"
            onClick={() => onNavigate('#/')}
            className={`px-2.5 sm:px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors ${
              active === 'home'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            首頁
          </button>

          {NAV_GRADES.map((g) => {
            const isActive = active === g.id;
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => onNavigate(`#/grade/${encodeURIComponent(g.id)}`)}
                className={`px-2.5 sm:px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-indigo-50 hover:text-indigo-700'
                }`}
              >
                {g.label}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => onNavigate('#/guide')}
            className={`inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors ${
              active === 'guide'
                ? 'bg-indigo-50 text-indigo-700'
                : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5 hidden sm:inline" />
            指南
          </button>
        </nav>

        {/* Quick Search (Desktop) */}
        <form onSubmit={handleSubmit} className="relative w-52 lg:w-64 hidden md:block shrink-0">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={localQuery}
            onChange={(e) => setLocalQuery(e.target.value)}
            placeholder="跨年級搜尋..."
            className="w-full pl-9 pr-8 py-1.5 rounded-xl bg-slate-100/80 border border-slate-200 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none transition-all"
          />
          {localQuery && (
            <button
              type="button"
              onClick={() => {
                setLocalQuery('');
                if (active === 'search') onNavigate('#/');
              }}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 text-slate-400 hover:text-slate-600"
              aria-label="清除搜尋"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </form>
      </div>
    </header>
  );
}
