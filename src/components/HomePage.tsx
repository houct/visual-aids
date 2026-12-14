import { useMemo, useState } from 'react';
import { ArrowRight, BookMarked, Search, Sparkles, Star } from 'lucide-react';
import type { AidItem, GradeId } from '../types/aid';
import { GRADES } from '../types/aid';
import { CURRICULUM } from '../data/curriculum';
import { sumStarStats, type StarMap } from '../utils/stars';
import { AidCard } from './AidCard';
import { Navbar } from './Navbar';

interface HomePageProps {
  aids: AidItem[];
  starMap: StarMap;
  onNavigate: (hash: string) => void;
  onOpenAid: (slug: string) => void;
}

const FEATURED_SLUGS = [
  'rational-compass-straightedge',
  'cubic-identity-3d',
  'log-slide-rule-lab',
  'real-world-log-scales',
];

const GRADE_THEMES: Record<
  GradeId,
  {
    topBar: string;
    badge: string;
    borderHover: string;
    progressBar: string;
    watermarkColor: string;
  }
> = {
  '10': {
    topBar: 'from-indigo-500 to-sky-400',
    badge: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    borderHover: 'hover:border-indigo-300',
    progressBar: 'bg-indigo-500',
    watermarkColor: 'text-indigo-500/[0.08]',
  },
  '11A': {
    topBar: 'from-violet-500 to-purple-400',
    badge: 'bg-violet-50 text-violet-700 border-violet-200',
    borderHover: 'hover:border-violet-300',
    progressBar: 'bg-violet-500',
    watermarkColor: 'text-violet-500/[0.08]',
  },
  '11B': {
    topBar: 'from-fuchsia-500 to-pink-400',
    badge: 'bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200',
    borderHover: 'hover:border-fuchsia-300',
    progressBar: 'bg-fuchsia-500',
    watermarkColor: 'text-fuchsia-500/[0.08]',
  },
  '12甲': {
    topBar: 'from-emerald-500 to-teal-400',
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    borderHover: 'hover:border-emerald-300',
    progressBar: 'bg-emerald-500',
    watermarkColor: 'text-emerald-500/[0.08]',
  },
  '12乙': {
    topBar: 'from-teal-500 to-cyan-400',
    badge: 'bg-teal-50 text-teal-700 border-teal-200',
    borderHover: 'hover:border-teal-300',
    progressBar: 'bg-teal-500',
    watermarkColor: 'text-teal-500/[0.08]',
  },
  '跨年級': {
    topBar: 'from-amber-500 to-orange-400',
    badge: 'bg-amber-50 text-amber-700 border-amber-200',
    borderHover: 'hover:border-amber-300',
    progressBar: 'bg-amber-500',
    watermarkColor: 'text-amber-500/[0.09]',
  },
};

function GradeWatermark({ grade, className }: { grade: GradeId; className: string }) {
  switch (grade) {
    case '10':
      // Parabola & circle
      return (
        <svg className={className} viewBox="0 0 140 120" fill="none" stroke="currentColor" strokeWidth="2.5">
          <line x1="12" y1="95" x2="132" y2="95" />
          <line x1="72" y1="12" x2="72" y2="112" />
          <path d="M 28 22 Q 72 138 116 22" strokeWidth="3.5" />
          <circle cx="96" cy="60" r="24" strokeDasharray="5 5" />
        </svg>
      );
    case '11A':
      // Sine wave & vector
      return (
        <svg className={className} viewBox="0 0 140 120" fill="none" stroke="currentColor" strokeWidth="2.5">
          <line x1="8" y1="68" x2="134" y2="68" strokeDasharray="4 4" />
          <path d="M 10 68 C 32 10, 54 10, 74 68 C 94 126, 114 126, 134 68" strokeWidth="3.5" />
          <line x1="26" y1="98" x2="96" y2="28" strokeWidth="3" />
          <polyline points="84 26 98 26 98 40" strokeWidth="3" />
        </svg>
      );
    case '11B':
      // Spherical latitude/longitude globe
      return (
        <svg className={className} viewBox="0 0 140 120" fill="none" stroke="currentColor" strokeWidth="2.5">
          <circle cx="80" cy="62" r="44" strokeWidth="3" />
          <ellipse cx="80" cy="62" rx="44" ry="15" />
          <ellipse cx="80" cy="62" rx="18" ry="44" />
          <line x1="80" y1="18" x2="80" y2="106" strokeDasharray="4 4" />
        </svg>
      );
    case '12甲':
      // Riemann sum rectangles under curve
      return (
        <svg className={className} viewBox="0 0 140 120" fill="none" stroke="currentColor" strokeWidth="2.5">
          <rect x="26" y="70" width="18" height="32" fill="currentColor" fillOpacity="0.3" />
          <rect x="44" y="46" width="18" height="56" fill="currentColor" fillOpacity="0.3" />
          <rect x="62" y="34" width="18" height="68" fill="currentColor" fillOpacity="0.3" />
          <rect x="80" y="52" width="18" height="50" fill="currentColor" fillOpacity="0.3" />
          <rect x="98" y="64" width="18" height="38" fill="currentColor" fillOpacity="0.3" />
          <path d="M 14 96 C 42 22, 76 16, 128 76" strokeWidth="3.5" />
          <line x1="12" y1="102" x2="132" y2="102" />
        </svg>
      );
    case '12乙':
      // Normal distribution bell curve
      return (
        <svg className={className} viewBox="0 0 140 120" fill="none" stroke="currentColor" strokeWidth="2.5">
          <path d="M 10 100 C 42 100, 52 22, 74 22 C 96 22, 106 100, 134 100" strokeWidth="3.5" fill="currentColor" fillOpacity="0.18" />
          <line x1="74" y1="22" x2="74" y2="102" strokeDasharray="4 4" />
          <line x1="10" y1="100" x2="134" y2="100" />
        </svg>
      );
    case '跨年級':
      // Isometric puzzle cubes
      return (
        <svg className={className} viewBox="0 0 140 120" fill="none" stroke="currentColor" strokeWidth="2.6">
          <polygon points="80,18 118,38 80,58 42,38" fill="currentColor" fillOpacity="0.2" />
          <polygon points="42,38 80,58 80,100 42,80" />
          <polygon points="118,38 80,58 80,100 118,80" fill="currentColor" fillOpacity="0.35" />
        </svg>
      );
  }
}

export function HomePage({ aids, starMap, onNavigate, onOpenAid }: HomePageProps) {
  const [heroQuery, setHeroQuery] = useState('');
  const totalStars = useMemo(() => sumStarStats(aids, starMap), [aids, starMap]);

  const gradeStats = useMemo(() => {
    const map = new Map<GradeId, { count: number; earned: number; max: number }>();
    for (const g of GRADES) {
      const items = aids.filter((a) => a.grade === g.id);
      const st = sumStarStats(items, starMap);
      map.set(g.id, { count: items.length, earned: st.earned, max: st.max });
    }
    return map;
  }, [aids, starMap]);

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

      {/* Soft Ambient Glow Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200/70 bg-gradient-to-b from-indigo-50/55 via-white/75 to-transparent">
        <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[720px] h-[280px] rounded-full bg-gradient-to-r from-indigo-200/35 via-sky-200/30 to-emerald-200/30 blur-3xl" />

        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 pt-10 pb-10 sm:pt-14 sm:pb-12 text-center space-y-5">
          <div className="flex items-center justify-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-indigo-100 shadow-sm text-xs font-semibold text-indigo-700">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              收錄 {aids.length} 款純原生高中數學互動教具
            </span>

            {totalStars.max > 0 && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900 text-white shadow-sm text-xs font-bold">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                我的集星進度：{totalStars.earned} / {totalStars.max}
              </span>
            )}
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 leading-tight">
            動手玩數學，一眼看懂核心概念
          </h1>

          <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl mx-auto">
            對齊 108 課綱年級與單元，免登入即開即用。
            支援課堂全螢幕投影、全班 QR Code 即時掃描，以及第二階段 5 星闖關集星！
          </p>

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
              placeholder="輸入單元、概念或課綱代碼（如：對數、尺規作圖、N-10-4）"
              className="w-full pl-12 pr-28 py-3.5 rounded-2xl bg-white border border-slate-200 shadow-sm text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 outline-none transition-all"
            />
            <button
              type="submit"
              className="absolute right-2 top-1/2 -translate-y-1/2 mt-0.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs sm:text-sm font-semibold hover:bg-indigo-700 transition-colors"
            >
              找教具
            </button>
          </form>
        </div>
      </section>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-10 space-y-12">
        {/* Dual-Track Flagship Spotlight: Interactive Textbook (Taiwan Mathigon) */}
        <section aria-label="互動活課本">
          <div
            onClick={() => onNavigate('#/book/lines-and-slope')}
            className="group cursor-pointer relative overflow-hidden rounded-3xl border-2 border-indigo-200/90 bg-gradient-to-r from-indigo-50/90 via-white to-sky-50/80 p-5 sm:p-6 shadow-sm hover:shadow-xl hover:border-indigo-400 transition-all"
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center flex-wrap gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-indigo-600 text-white text-[11px] font-extrabold">
                    <BookMarked className="w-3.5 h-3.5" />
                    全新雙軌・互動活課本
                  </span>
                  <span className="text-xs font-bold text-indigo-700">台灣高中版 Mathigon 首章上線！</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 group-hover:text-indigo-700 transition-colors">
                  3-1 直線方程式與斜率 — 邊讀、邊拉插圖、邊點開名詞小辭典
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 max-w-2xl leading-relaxed">
                  單欄清爽閱讀流，將 6 張原生動態可操作插圖自然嵌在內文之間，隨文漸進展開，完整貫通斜率、垂直無字證明、四式轉換、距離公式與光線反射。
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onNavigate('#/book');
                  }}
                  className="px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs sm:text-sm font-bold transition-colors"
                >
                  課本目錄
                </button>
                <span className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 group-hover:bg-indigo-700 text-white text-xs sm:text-sm font-extrabold shadow-sm transition-colors">
                  翻開 3-1 章
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 6 Rich Grade Portal Cards with Geometric Watermarks & Star Progress */}
        <section aria-label="依年級探索" className="space-y-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">依年級開始探索</h2>
            <p className="text-xs text-slate-500 mt-0.5">選擇你的年級展館，一章一頁清爽瀏覽完整 108 課綱目錄</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {GRADES.map((g) => {
              const stat = gradeStats.get(g.id) ?? { count: 0, earned: 0, max: 0 };
              const theme = GRADE_THEMES[g.id];
              const unitNames = (CURRICULUM[g.id] ?? []).map((u) => u.name);
              const pct = stat.max > 0 ? Math.round((stat.earned / stat.max) * 100) : 0;

              return (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => onNavigate(`#/grade/${encodeURIComponent(g.id)}`)}
                  className={`group relative overflow-hidden text-left bg-white rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all flex flex-col justify-between ${theme.borderHover}`}
                >
                  {/* Top 3px Pavilion Theme Strip */}
                  <div className={`h-1 w-full bg-gradient-to-r ${theme.topBar}`} />

                  {/* Decorative Mathematical Watermark */}
                  <GradeWatermark
                    grade={g.id}
                    className={`pointer-events-none absolute -right-2 bottom-4 w-32 h-28 transition-transform duration-300 group-hover:scale-110 ${theme.watermarkColor}`}
                  />

                  <div className="relative z-10 p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-extrabold border ${theme.badge}`}>
                          {g.label}
                        </span>
                        <span className="text-xs font-semibold text-slate-400">
                          {stat.count > 0 ? `${stat.count} 款教具` : '課綱籌備中'}
                        </span>
                      </div>

                      {/* Clean Unit Pills Preview */}
                      <div className="flex flex-wrap gap-1.5 mt-3.5">
                        {unitNames.slice(0, 4).map((uName) => (
                          <span
                            key={uName}
                            className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-100/90 text-slate-600"
                          >
                            {uName}
                          </span>
                        ))}
                        {unitNames.length > 4 && (
                          <span className="px-1.5 py-0.5 text-[11px] font-medium text-slate-400">
                            +{unitNames.length - 4} 單元
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="mt-5 pt-3 border-t border-slate-100 space-y-2">
                      {stat.max > 0 && (
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="inline-flex items-center gap-1 font-bold text-slate-600">
                              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                              集星進度 {stat.earned} / {stat.max}
                            </span>
                            <span className="font-mono text-slate-400">{pct}%</span>
                          </div>
                          <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-500 ${theme.progressBar}`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      )}

                      <div className="flex items-center justify-between text-xs font-semibold text-slate-700 group-hover:text-indigo-600 transition-colors">
                        <span>進入展館目錄</span>
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Featured 4 Flagship Aids */}
        <section aria-label="精選旗艦教具" className="space-y-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">旗艦雙階段教具精選</h2>
            <p className="text-xs text-slate-500 mt-0.5">第一階段視覺探索 ＋ 第二階段 5 星闖關，點開馬上體驗</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {featuredAids.map((aid) => (
              <AidCard
                key={aid.slug}
                aid={aid}
                earnedStars={starMap[aid.slug] ?? 0}
                showSubUnitMeta
                onOpen={onOpenAid}
              />
            ))}
          </div>
        </section>
      </main>

      <footer className="bg-white border-t border-slate-200/80 py-6 mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <div className="flex items-center gap-2 flex-wrap justify-center">
            <span className="font-bold text-slate-700">杰出數材・高中數學虛擬教具大全</span>
            <span className="text-slate-300">|</span>
            <span>近期更新：高一「數與式」與「指數與常用對數」10 款 5 星旗艦教具上線</span>
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate('#/guide')}
              className="font-semibold text-indigo-600 hover:text-indigo-800"
            >
              課堂操作指南與設計理念
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
