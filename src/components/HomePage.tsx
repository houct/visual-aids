import { useMemo, useState } from 'react';
import { ArrowRight, Search, Sparkles } from 'lucide-react';
import type { AidItem, GradeId } from '../types/aid';
import { GRADES } from '../types/aid';
import { AidCard } from './AidCard';
import { Navbar } from './Navbar';

interface HomePageProps {
  aids: AidItem[];
  onNavigate: (hash: string) => void;
  onOpenAid: (slug: string) => void;
}

const FEATURED_SLUGS = [
  'rational-compass-straightedge',
  'cubic-identity-3d',
  'abs-sum-median-store',
  'section-formula-lever',
];

const GRADE_STYLES: Record<GradeId, { badge: string; border: string; desc: string }> = {
  '10': {
    badge: 'bg-sky-50 text-sky-700 border-sky-200',
    border: 'hover:border-sky-300',
    desc: '數與式、多項式、數列級數、數據分析、三角比',
  },
  '11A': {
    badge: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    border: 'hover:border-indigo-300',
    desc: '三角函數、指對數、平面與空間向量、矩陣',
  },
  '11B': {
    badge: 'bg-violet-50 text-violet-700 border-violet-200',
    border: 'hover:border-violet-300',
    desc: '生活情境、球面坐標與經緯度、圓錐截痕',
  },
  '12甲': {
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    border: 'hover:border-emerald-300',
    desc: '極限、微分、積分與積分的應用、複數平面',
  },
  '12乙': {
    badge: 'bg-teal-50 text-teal-700 border-teal-200',
    border: 'hover:border-teal-300',
    desc: '極限、微積分應用、隨機變數與統計推論',
  },
  '跨年級': {
    badge: 'bg-amber-50 text-amber-700 border-amber-200',
    border: 'hover:border-amber-300',
    desc: '邏輯推理、河內塔、渡河謎題、策略解謎',
  },
};

export function HomePage({ aids, onNavigate, onOpenAid }: HomePageProps) {
  const [heroQuery, setHeroQuery] = useState('');

  const gradeStats = useMemo(() => {
    const map = new Map<GradeId, { count: number; units: string[] }>();
    for (const g of GRADES) map.set(g.id, { count: 0, units: [] });
    for (const a of aids) {
      const entry = map.get(a.grade);
      if (entry) {
        entry.count += 1;
        if (!entry.units.includes(a.unit)) entry.units.push(a.unit);
      }
    }
    return map;
  }, [aids]);

  const featuredAids = useMemo(
    () =>
      FEATURED_SLUGS.map((slug) => aids.find((a) => a.slug === slug)).filter(
        (x): x is AidItem => Boolean(x)
      ),
    [aids]
  );

  const goSearch = (q: string) => {
    const trimmed = q.trim();
    onNavigate(trimmed ? `#/search?q=${encodeURIComponent(trimmed)}` : '#/grade/10');
  };

  return (
    <div className="min-h-screen flex flex-col math-grid-bg">
      <Navbar active="home" onNavigate={onNavigate} onSearchSubmit={goSearch} />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-14">
        {/* Clean, Welcoming Hero */}
        <section className="text-center max-w-2xl mx-auto space-y-5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-indigo-100 shadow-sm text-xs font-semibold text-indigo-700">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            已收錄 {aids.length} 款純原生高中數學互動教具 · 免登入即開即用
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 leading-tight">
            動手玩數學，一眼看懂核心概念
          </h1>

          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            專為台灣高中數學教師與學生打造的輕量虛擬教具館。
            <br className="hidden sm:inline" />
            對齊 108 課綱年級與單元，支援課堂全螢幕投影、手機 QR Code 即時掃描操作。
          </p>

          {/* Hero Search */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              goSearch(heroQuery);
            }}
            className="relative max-w-xl mx-auto pt-1"
          >
            <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 mt-0.5" />
            <input
              type="text"
              value={heroQuery}
              onChange={(e) => setHeroQuery(e.target.value)}
              placeholder="輸入單元、概念或課綱代碼（如：綜合除法、單位圓、F-10-1）"
              className="w-full pl-12 pr-28 py-3.5 rounded-2xl bg-white border border-slate-200 shadow-sm text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 outline-none transition-all"
            />
            <button
              type="submit"
              className="absolute right-2 top-1/2 -translate-y-1/2 mt-0.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs sm:text-sm font-semibold hover:bg-indigo-700 transition-colors"
            >
              找教具
            </button>
          </form>
        </section>

        {/* Grade Entry Cards (6 Clean Portals) */}
        <section aria-label="依年級探索" className="space-y-4">
          <div className="flex items-end justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">依年級開始探索</h2>
              <p className="text-xs text-slate-500 mt-0.5">選擇你的年級，一章一頁清爽瀏覽對應單元</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {GRADES.map((g) => {
              const stat = gradeStats.get(g.id) ?? { count: 0, units: [] };
              const style = GRADE_STYLES[g.id];
              return (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => onNavigate(`#/grade/${encodeURIComponent(g.id)}`)}
                  className={`group text-left bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between ${style.border}`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-lg text-xs font-bold border ${style.badge}`}>
                        {g.label}
                      </span>
                      <span className="text-xs font-semibold text-slate-400">
                        {stat.count > 0 ? `${stat.count} 款教具` : '籌備中'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-3 leading-relaxed">
                      {stat.units.length > 0 ? stat.units.join(' · ') : style.desc}
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-slate-700 group-hover:text-indigo-600 transition-colors">
                    <span>進入單元目錄</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Featured 4 Aids */}
        <section aria-label="精選推薦" className="space-y-4">
          <div className="flex items-end justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">精選人氣教具</h2>
              <p className="text-xs text-slate-500 mt-0.5">第一次來？點開下面任一款直接體驗互動效果</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {featuredAids.map((aid) => (
              <AidCard key={aid.slug} aid={aid} onOpen={onOpenAid} />
            ))}
          </div>
        </section>
      </main>

      <footer className="bg-white border-t border-slate-200/80 py-5 mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <p>杰出數材・高中數學虛擬教具大全</p>
          <p>純原生 HTML5 / Canvas / SVG / Three.js 互動學具</p>
        </div>
      </footer>
    </div>
  );
}
