import type { ReactNode } from 'react';
import { ArrowDown, ArrowLeft, Eye, RotateCcw, Volume2, VolumeX } from 'lucide-react';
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
 * Authentic Mathigon Editorial Book Layout (v2.1 — Frameless, Calm, Magazine-grade).
 * - Warm paper tone (#fbfaf6) + charcoal ink (#272b33)
 * - Razor-thin top reading ribbon + whisper-quiet running header
 * - Bookmark-style minimal chapter spine on wide desktop (xl:)
 * - Wide reading canvas (max-w-[920px]) allowing side-by-side prose + figure flow!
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
    <div className="min-h-screen book-paper flex flex-col">
      {/* Razor-thin flush top reading progress ribbon */}
      <div className="fixed top-0 left-0 right-0 h-[3px] bg-stone-200/60 z-50 pointer-events-none">
        <div
          className="h-full bg-gradient-to-r from-indigo-500 via-violet-500 to-emerald-500 transition-all duration-700 ease-out"
          style={{ width: `${pct}%` }}
        />
      </div>

      {/* Whisper-quiet Editorial Running Header */}
      <header className="sticky top-0 z-30 bg-[#fbfaf6]/88 backdrop-blur-md border-b border-stone-200/60">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-8 h-12 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg text-xs font-medium text-stone-500 hover:text-stone-900 hover:bg-stone-200/50 transition-colors shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">目錄</span>
            </button>
            <span className="text-stone-300 text-xs">·</span>
            <div className="min-w-0 truncate text-xs sm:text-[13px] font-semibold text-stone-700 tracking-wide">
              <span className="text-indigo-700 font-bold mr-1.5">{chapter.code}</span>
              {chapter.title}
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <span className="hidden md:inline text-[11px] font-medium text-stone-400 tabular-nums mr-2">
              {pct}%
            </span>
            <button
              type="button"
              onClick={onToggleTeacherExpand}
              title="老師投影／速覽模式：一次展開全章所有段落"
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11.5px] font-semibold transition-colors ${
                teacherExpand
                  ? 'bg-amber-100/90 text-amber-900'
                  : 'text-stone-500 hover:text-stone-900 hover:bg-stone-200/50'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>{teacherExpand ? '全章已展開' : '老師全展'}</span>
            </button>

            <button
              type="button"
              onClick={onReset}
              title="重新閱讀本章"
              className="p-1.5 rounded-lg text-stone-400 hover:text-stone-800 hover:bg-stone-200/50 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={onToggleSound}
              title={soundOn ? '關閉微音效' : '開啟微音效（預設靜音）'}
              className={`p-1.5 rounded-lg transition-colors ${
                soundOn
                  ? 'text-indigo-600 bg-indigo-50/80'
                  : 'text-stone-400 hover:text-stone-800 hover:bg-stone-200/50'
              }`}
            >
              {soundOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Editorial Book Canvas */}
      <div className="flex-1 w-full max-w-[1160px] mx-auto px-5 sm:px-8 flex gap-10">
        {/* Minimal Bookmark Spine (Wide Desktop Only) */}
        {chapter.sections.length > 0 && (
          <aside className="hidden xl:block w-48 shrink-0 pt-16">
            <nav aria-label="章節書籤" className="sticky top-24">
              <div className="text-[10.5px] font-bold tracking-[0.16em] text-stone-400 mb-3 pl-3">
                章節脈絡
              </div>
              <div className="relative pl-3 space-y-2.5 before:content-[''] before:absolute before:left-[5px] before:top-2 before:bottom-2 before:w-px before:bg-stone-200">
                {chapter.sections.map((sec, idx) => {
                  const unlocked = teacherExpand || idx <= currentStep;
                  const done = idx < currentStep;
                  const active = !teacherExpand && idx === currentStep;
                  return (
                    <button
                      key={sec.id}
                      type="button"
                      disabled={!unlocked}
                      onClick={() => {
                        document.getElementById(sec.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }}
                      className={`group relative w-full text-left pl-3 py-0.5 text-[12px] leading-snug transition-colors block ${
                        active
                          ? 'text-indigo-700 font-bold'
                          : unlocked
                            ? 'text-stone-500 hover:text-stone-900 font-medium'
                            : 'text-stone-300 cursor-not-allowed'
                      }`}
                    >
                      <span
                        className={`absolute -left-[10.5px] top-[6px] w-[7px] h-[7px] rounded-full transition-all ${
                          done
                            ? 'bg-emerald-500 ring-2 ring-[#fbfaf6]'
                            : active
                              ? 'bg-indigo-600 ring-4 ring-indigo-100'
                              : unlocked
                                ? 'bg-stone-400 ring-2 ring-[#fbfaf6]'
                                : 'bg-stone-200 ring-2 ring-[#fbfaf6]'
                        }`}
                      />
                      <span className="line-clamp-2">{sec.title}</span>
                    </button>
                  );
                })}
              </div>
            </nav>
          </aside>
        )}

        {/* Centered Living Book Body (allows both intimate prose column & side-by-side editorial spreads) */}
        <article className="flex-1 min-w-0 max-w-[880px] mx-auto pt-10 sm:pt-16 pb-36">
          {/* Calm Book Title Opener — Zero SaaS badge clutter */}
          <header className="max-w-[700px] mb-12 sm:mb-16">
            <div className="text-xs font-semibold tracking-[0.14em] text-stone-400 mb-3">
              高一數學 · {chapter.unit} · {chapter.curriculumCode}
            </div>
            <h1 className="text-3xl sm:text-[42px] font-black tracking-tight text-[#1e222a] leading-[1.18]">
              <span className="font-serif italic font-bold text-indigo-600/90 mr-3">
                {chapter.code}
              </span>
              {chapter.title}
            </h1>
            <p className="mt-4 text-base sm:text-[18px] text-stone-500 leading-[1.75] font-normal">
              {chapter.subtitle}
            </p>
            <div className="mt-6 flex items-center gap-3 text-xs text-stone-400">
              <span className="inline-block w-8 h-px bg-stone-300" />
              <span>
                虛線名詞可隨時懸停查看圖解；彩色詞彙移上去會點亮插圖。
              </span>
            </div>
          </header>

          {/* Progressive Living Book Flow */}
          <div className="space-y-6">{children}</div>
        </article>
      </div>
    </div>
  );
}

/**
 * Progressive Section Wrapper — unfolds smoothly like turning a calm book page.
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
    <section id={id} className="scroll-mt-20 space-y-6 animate-book-reveal">
      {children}
    </section>
  );
}

/**
 * Editorial Section Mark — replaces clunky web <hr /> with quiet textbook rhythm (§ 2).
 */
export function SectionMark({ num, title }: { num: number; title: string }) {
  return (
    <div className={num === 1 ? 'mb-2' : 'pt-12 sm:pt-16 mb-2'}>
      {num > 1 && (
        <div className="flex items-center gap-3 mb-5">
          <span className="font-serif italic text-sm font-bold text-indigo-600/80">§ {num}</span>
          <span className="h-px flex-1 bg-gradient-to-r from-stone-200/90 via-stone-200/40 to-transparent" />
        </div>
      )}
      <h2 className="text-[22px] sm:text-[26px] font-extrabold tracking-tight text-[#1f242d] leading-snug max-w-[720px]">
        {num === 1 && (
          <span className="font-serif italic text-indigo-600/80 mr-2 font-bold">§ 1</span>
        )}
        {title}
      </h2>
    </div>
  );
}

/**
 * Magazine / Textbook Side-by-Side Flow (Desktop lg+: prose beside interactive figure; mobile stacks).
 */
export function EditorialRow({
  prose,
  figure,
  figurePosition = 'right',
}: {
  prose: ReactNode;
  figure: ReactNode;
  figurePosition?: 'right' | 'left';
}) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-9 items-center my-4">
      <div
        className={`space-y-4 ${
          figurePosition === 'left' ? 'lg:col-span-6 lg:order-2' : 'lg:col-span-6'
        }`}
      >
        {prose}
      </div>
      <div
        className={`${
          figurePosition === 'left' ? 'lg:col-span-6 lg:order-1' : 'lg:col-span-6'
        }`}
      >
        {figure}
      </div>
    </div>
  );
}

/**
 * Frameless Living Book Figure — zero card border, zero SaaS header bar, zero shadow box!
 * Floats directly on the warm paper page with classic italic textbook caption below.
 */
export function FramelessFigure({
  figNum,
  caption,
  children,
  className = '',
}: {
  figNum?: string;
  caption?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <figure className={`my-5 ${className}`}>
      <div className="relative">{children}</div>
      {caption && (
        <figcaption className="mt-2.5 text-[12.5px] sm:text-[13px] text-stone-500 leading-relaxed text-center max-w-[600px] mx-auto">
          {figNum && (
            <span className="font-bold text-stone-600 tracking-wide mr-1.5">{figNum}</span>
          )}
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

/**
 * Mathigon-style Soft-Veil Continue Trigger — refined, calm, non-shouty page turn.
 */
export function ContinueButton({
  label = '繼續往下讀',
  onClick,
}: {
  label?: string;
  onClick: () => void;
}) {
  return (
    <div className="relative pt-6 pb-2 flex flex-col items-center">
      <div className="w-full h-px bg-gradient-to-r from-transparent via-stone-200/80 to-transparent mb-5" />
      <button
        type="button"
        onClick={onClick}
        className="group inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[#242933] hover:bg-indigo-700 text-[#fbfaf6] text-[13.5px] font-semibold shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all"
      >
        <span>{label}</span>
        <ArrowDown className="w-3.5 h-3.5 opacity-80 group-hover:translate-y-0.5 transition-transform" />
      </button>
    </div>
  );
}
