import { useEffect, useState } from 'react';
import { BookMarked, BookOpen, Search, Shapes, X } from 'lucide-react';
import type { GradeId } from '../types/aid';

export type NavActive = 'home' | 'book' | 'guide' | 'search' | GradeId;

interface NavbarProps {
  active: NavActive;
  searchQuery?: string;
  onNavigate: (hash: string) => void;
  onSearchSubmit: (q: string) => void;
}

const NAV_GRADES: { id: GradeId; label: string; activeClass: string; hoverClass: string }[] = [
  { id: '10', label: '高一', activeClass: 'bg-indigo-600 text-white shadow-sm', hoverClass: 'hover:bg-indigo-50 hover:text-indigo-700' },
  { id: '11A', label: '高二A', activeClass: 'bg-violet-600 text-white shadow-sm', hoverClass: 'hover:bg-violet-50 hover:text-violet-700' },
  { id: '11B', label: '高二B', activeClass: 'bg-fuchsia-600 text-white shadow-sm', hoverClass: 'hover:bg-fuchsia-50 hover:text-fuchsia-700' },
  { id: '12甲', label: '高三甲', activeClass: 'bg-emerald-600 text-white shadow-sm', hoverClass: 'hover:bg-emerald-50 hover:text-emerald-700' },
  { id: '12乙', label: '高三乙', activeClass: 'bg-teal-600 text-white shadow-sm', hoverClass: 'hover:bg-teal-50 hover:text-teal-700' },
  { id: '跨年級', label: '趣味遊戲', activeClass: 'bg-amber-500 text-white shadow-sm', hoverClass: 'hover:bg-amber-50 hover:text-amber-700' },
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
    <header className="sticky top-0 z-30 bg-white/92 backdrop-blur-md border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        {/* Brand (click to return Home) */}
        <button
          type="button"
          onClick={() => onNavigate('#/')}
          title="回到首頁"
          className="flex items-center gap-2.5 min-w-0 text-left group shrink-0"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-sky-500 text-white flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
            <Shapes className="w-5 h-5" />
          </div>
          <span className="text-base sm:text-lg font-extrabold tracking-tight text-slate-900 group-hover:text-indigo-700 transition-colors">
            杰出數材
          </span>
        </button>

        {/* Dual-Track Navigation: Interactive Textbook + 6 Grade Toolboxes */}
        <nav aria-label="雙軌導覽" className="flex items-center gap-1 overflow-x-auto py-1">
          <button
            type="button"
            onClick={() => onNavigate('#/book')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all border ${
              active === 'book'
                ? 'bg-gradient-to-r from-indigo-600 to-sky-600 text-white border-transparent shadow-sm'
                : 'bg-indigo-50/80 text-indigo-700 border-indigo-200/80 hover:bg-indigo-100/80'
            }`}
          >
            <BookMarked className="w-3.5 h-3.5" />
            互動課本
          </button>
          <span className="h-4 w-px bg-slate-200 mx-1 shrink-0" aria-hidden="true" />
          {NAV_GRADES.map((g) => {
            const isActive = active === g.id;
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => onNavigate(`#/grade/${encodeURIComponent(g.id)}`)}
                className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all ${
                  isActive ? g.activeClass : `text-slate-600 ${g.hoverClass}`
                }`}
              >
                {g.label}
              </button>
            );
          })}
        </nav>

        {/* Right: Compact Search + Guide Icon */}
        <div className="flex items-center gap-2 shrink-0">
          <form onSubmit={handleSubmit} className="relative w-44 lg:w-56 hidden md:block">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={localQuery}
              onChange={(e) => setLocalQuery(e.target.value)}
              placeholder="搜尋教具、課綱..."
              className="w-full pl-9 pr-7 py-1.5 rounded-xl bg-slate-100/80 border border-slate-200 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none transition-all"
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

          <button
            type="button"
            onClick={() => onNavigate('#/guide')}
            title="教學指南與關於本站"
            aria-label="教學指南"
            className={`w-9 h-9 rounded-xl inline-flex items-center justify-center transition-colors border ${
              active === 'guide'
                ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                : 'bg-slate-50 text-slate-500 border-slate-200/80 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <BookOpen className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
