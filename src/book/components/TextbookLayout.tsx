import type { ReactNode } from 'react';
import { ArrowDown, ArrowLeft, BookOpen, CheckCircle2, Eye, RotateCcw, Sparkles, Volume2, VolumeX } from 'lucide-react';
import type { BookChapterMeta } from '../../data/books';

interface TextbookLayoutProps {
  chapter: BookChapterMeta;
  currentStep: number;
  totalSteps: number;
  teacherExpand: boolean;
  soundOn: boolean;
  onToggleTeacherExpand: () => void;
  onToggleSound: () => void;
  onReset: () => void;
  onBack: () => void;
  children: ReactNode;
}

/**
 * Authentic Mathigon Single-Column Editorial Reading Layout.
 * - Clean centered reading column (~760px) with generous calm whitespace
 * - Progressive step-by-step unfolding (inline dynamic figures woven between paragraphs!)
 * - Minimalist top progress bar + optional Teacher Expand-All toggle
 */
export function TextbookLayout({
  chapter,
  currentStep,
  totalSteps,
  teacherExpand,
  soundOn,
  onToggleTeacherExpand,
  onToggleSound,
  onReset,
  onBack,
  children,
}: TextbookLayoutProps) {
  const pct = teacherExpand
    ? 100
    : Math.min(100, Math.round((currentStep / Math.max(1, totalSteps)) * 100));

  return (
    <div className="min-h-screen bg-[#fcfdff] text-slate-800 flex flex-col">
      {/* Ultra-clean Minimal Top Reading Bar */}
      <header className="sticky top-0 z-30 bg-white/92 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">互動課本</span>
            </button>
            <span className="text-slate-300">/</span>
            <div className="min-w-0 truncate text-xs sm:text-sm font-bold text-slate-800">
              <span className="text-indigo-600 mr-1.5">{chapter.code}</span>
              {chapter.title}
            </div>
          </div>

          {/* Calm Center Progress Bar */}
          <div className="hidden md:flex items-center gap-2.5 w-44">
            <div className="flex-1 h-1.5 rounded-full bg-slate-200 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-500 transition-all duration-500"
                style={{ width: `${pct}%` }}
              />
            </div>
            <span className="text-[11px] font-bold text-slate-500 tabular-nums w-8 text-right">
              {pct}%
            </span>
          </div>

          {/* Discreet Utility Controls */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onToggleTeacherExpand}
              title="老師投影／速覽模式：一次攤開全章所有段落與插圖"
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                teacherExpand
                  ? 'bg-amber-50 text-amber-800 border-amber-300'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>{teacherExpand ? '全章已展開' : '全章展開'}</span>
            </button>

            <button
              type="button"
              onClick={onReset}
              title="從頭閱讀本章"
              className="p-1.5 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onToggleSound}
              title={soundOn ? '關閉互動音效' : '開啟互動音效（預設靜音）'}
              className={`p-1.5 rounded-xl transition-colors ${
                soundOn
                  ? 'bg-indigo-50 text-indigo-600'
                  : 'text-slate-400 hover:text-slate-700 hover:bg-slate-100'
              }`}
            >
              {soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Single-Column Reading Area (Mathigon Editorial Flow!) */}
      <div className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 flex gap-10">
        {/* Subtle Left Chapter Outline on Wide Desktop */}
        {chapter.sections.length > 0 && (
          <aside className="hidden xl:block w-52 shrink-0 pt-12">
            <div className="sticky top-24 space-y-1">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-3 mb-2">
                本章導覽
              </div>
              {chapter.sections.map((sec, idx) => {
                const unlocked = teacherExpand || idx <= currentStep;
                const done = idx < currentStep;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    disabled={!unlocked}
                    onClick={() => {
                      document.getElementById(sec.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-2 ${
                      unlocked
                        ? 'text-slate-600 hover:bg-indigo-50/70 hover:text-indigo-700'
                        : 'text-slate-300 cursor-not-allowed'
                    }`}
                  >
                    {done ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    ) : (
                      <span
                        className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                          unlocked ? 'bg-indigo-500' : 'bg-slate-200'
                        }`}
                      />
                    )}
                    <span className="truncate">{sec.title}</span>
                  </button>
                );
              })}
            </div>
          </aside>
        )}

        {/* Centered Editorial Reading Column */}
        <article className="flex-1 min-w-0 max-w-[740px] mx-auto pt-10 sm:pt-14 pb-32">
          {/* Calm Book Chapter Hero */}
          <div className="mb-10 pb-8 border-b border-slate-200/80">
            <div className="flex items-center flex-wrap gap-2 mb-3">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold">
                <BookOpen className="w-3.5 h-3.5" />
                高一數學・{chapter.unit}
              </span>
              <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-mono font-semibold">
                {chapter.curriculumCode}
              </span>
              <span className="text-xs text-slate-400 font-medium">
                約 {chapter.readingMinutes} 分鐘・內含 {chapter.figureCount} 張互動插圖
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-900 leading-tight">
              <span className="text-indigo-600 mr-2.5">{chapter.code}</span>
              {chapter.title}
            </h1>
            <p className="mt-3 text-base sm:text-lg text-slate-500 leading-relaxed">
              {chapter.subtitle}
            </p>
            <p className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50/70 px-3 py-1.5 rounded-full">
              <Sparkles className="w-3.5 h-3.5" />
              小提醒：文中有虛線底線的數學名詞，滑鼠懸停（或輕點）就能立刻看解釋！
            </p>
          </div>

          {/* Progressive Unfolding Textbook Content */}
          <div className="space-y-8">{children}</div>
        </article>
      </div>
    </div>
  );
}

/**
 * Progressive Section Wrapper — smoothly unfolds like turning an interactive book page!
 */
export function StepReveal({
  id,
  visible,
  children,
}: {
  id?: string;
  visible: boolean;
  children: ReactNode;
}) {
  if (!visible) return null;
  return (
    <section id={id} className="scroll-mt-20 space-y-5 animate-book-reveal">
      {children}
    </section>
  );
}

/**
 * Mathigon's iconic gentle "Continue" button that smoothly unfolds the next page section.
 */
export function ContinueButton({
  label = '繼續閱讀',
  onClick,
}: {
  label?: string;
  onClick: () => void;
}) {
  return (
    <div className="pt-2 pb-1 flex justify-center">
      <button
        type="button"
        onClick={onClick}
        className="group inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold shadow-md shadow-indigo-600/20 hover:shadow-lg hover:-translate-y-0.5 transition-all"
      >
        <span>{label}</span>
        <ArrowDown className="w-4 h-4 group-hover:translate-y-0.5 transition-transform" />
      </button>
    </div>
  );
}

/**
 * Inline Interactive Figure Card — sits naturally between paragraphs like a living textbook illustration!
 */
export function InlineFigure({
  caption,
  badge,
  badgeTone = 'indigo',
  children,
}: {
  caption?: ReactNode;
  badge?: string;
  badgeTone?: 'indigo' | 'emerald' | 'amber';
  children: ReactNode;
}) {
  const toneCls = {
    indigo: 'bg-indigo-50 text-indigo-700 border-indigo-200/80',
    emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
    amber: 'bg-amber-50 text-amber-800 border-amber-200/80',
  }[badgeTone];

  return (
    <figure className="my-6 rounded-2xl border border-slate-200/90 bg-white shadow-sm overflow-hidden">
      {badge && (
        <div className="px-4 py-2.5 border-b border-slate-100 bg-slate-50/60 flex items-center justify-between gap-2">
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border ${toneCls}`}>
            {badge}
          </span>
        </div>
      )}
      <div className="p-3 sm:p-4 bg-[#fafcff]">{children}</div>
      {caption && (
        <figcaption className="px-4 py-2.5 border-t border-slate-100 bg-white text-xs sm:text-[13px] text-slate-500 leading-relaxed text-center">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
