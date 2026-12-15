import type { ReactNode } from 'react';
import { ArrowDown, ArrowLeft, Eye, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import type { BookChapterMeta, BookLessonMeta } from '../../data/books';

interface TextbookLayoutProps {
  chapter: BookChapterMeta;
  lesson?: BookLessonMeta;
  currentStep: number;
  totalSteps: number;
  teacherExpand: boolean;
  soundOn: boolean;
  onToggleTeacherExpand: () => void;
  onToggleSound: () => void;
  onReset: () => void;
  onBack: () => void;
  onSelectLesson?: (lessonId: string) => void;
  children: ReactNode;
}

/**
 * Authentic Mathigon Editorial Book Layout (v2.3 — Micro-Lesson Aware, Compact-First, Flowing Reveal).
 * - Warm paper tone (#fbfaf6) + charcoal ink (#272b33)
 * - Razor-thin top reading ribbon + whisper-quiet running header
 * - Bookmark-style minimal chapter/lesson spine on wide desktop (xl:)
 * - Generous bottom paper breath (pb-[40vh]) so gentle eyeline scroll lands naturally
 */
export function TextbookLayout({
  chapter,
  lesson,
  currentStep,
  totalSteps,
  teacherExpand,
  soundOn,
  onToggleTeacherExpand,
  onToggleSound,
  onReset,
  onBack,
  onSelectLesson,
  children,
}: TextbookLayoutProps) {
  const pct = teacherExpand
    ? 100
    : Math.min(100, Math.round((currentStep / Math.max(1, totalSteps)) * 100));

  const displayCode = lesson ? lesson.code : chapter.code;
  const displayTitle = lesson ? lesson.title : chapter.title;
  const displaySubtitle = lesson ? lesson.subtitle : chapter.subtitle;
  const displaySections = lesson ? lesson.sections : chapter.sections;
  const siblingLessons = chapter.lessons ?? [];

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
        <div className="max-w-[1340px] mx-auto px-4 sm:px-8 h-12 flex items-center justify-between gap-3">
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
              <span className="text-indigo-700 font-bold mr-1.5">{displayCode}</span>
              {displayTitle}
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <span className="hidden md:inline text-[11px] font-medium text-stone-400 tabular-nums mr-2">
              {pct}%
            </span>
            <button
              type="button"
              onClick={onToggleTeacherExpand}
              title="老師投影／速覽模式：一次展開本課所有段落"
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11.5px] font-semibold transition-colors ${
                teacherExpand
                  ? 'bg-amber-100/90 text-amber-900'
                  : 'text-stone-500 hover:text-stone-900 hover:bg-stone-200/50'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>{teacherExpand ? '全課已展開' : '老師全展'}</span>
            </button>

            <button
              type="button"
              onClick={onReset}
              title="重新閱讀本課"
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
      <div className="flex-1 w-full max-w-[1340px] mx-auto px-5 sm:px-8 flex xl:gap-14 2xl:gap-16">
        {/* Minimal Bookmark Spine (Wide Desktop Only):
            - Micro-lesson mode: Mathigon-style chapter lesson list (3-1.1 ~ 3-1.4)
            - Legacy full-chapter mode: section list */}
        {(lesson ? siblingLessons.length > 0 : displaySections.length > 0) && (
          <aside className="hidden xl:block w-56 shrink-0 pt-14">
            <nav aria-label="章節目錄" className="sticky top-24 pr-5 border-r border-stone-200/55">
              {lesson ? (
                <div>
                  <div className="text-[13px] font-bold tracking-[0.06em] text-stone-500 mb-4 pl-3">
                    {chapter.code} {chapter.title}
                  </div>
                  <div className="relative pl-3 space-y-4 before:content-[''] before:absolute before:left-[5.5px] before:top-2.5 before:bottom-2.5 before:w-px before:bg-stone-200">
                    {siblingLessons.map((item) => {
                      const isCurr = item.id === lesson.id;
                      const isLive = item.status === 'live';
                      return (
                        <button
                          key={item.id}
                          type="button"
                          disabled={!isLive || isCurr}
                          onClick={() => isLive && onSelectLesson?.(item.id)}
                          className={`group relative w-full text-left pl-4 py-0.5 text-[15px] leading-[1.45] transition-colors block ${
                            isCurr
                              ? 'text-indigo-700 font-bold'
                              : isLive
                                ? 'text-stone-600 hover:text-stone-900 font-medium cursor-pointer'
                                : 'text-stone-400/80 cursor-not-allowed'
                          }`}
                        >
                          <span
                            className={`absolute -left-[10px] top-[7px] w-[8px] h-[8px] rounded-full transition-colors ${
                              isCurr
                                ? 'bg-indigo-600 ring-4 ring-indigo-100'
                                : isLive
                                  ? 'bg-stone-400 ring-2 ring-[#fbfaf6]'
                                  : 'bg-stone-200 ring-2 ring-[#fbfaf6]'
                            }`}
                          />
                          <div className="font-mono text-[12px] font-semibold opacity-75 mb-0.5">{item.code}</div>
                          <div className="line-clamp-2">{item.title}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div>
                  <div className="text-[10.5px] font-bold tracking-[0.16em] text-stone-400 mb-3 pl-3">
                    章節脈絡
                  </div>
                  <div className="relative pl-3 space-y-2.5 before:content-[''] before:absolute before:left-[5px] before:top-2 before:bottom-2 before:w-px before:bg-stone-200">
                    {displaySections.map((sec, idx) => {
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
                </div>
              )}
            </nav>
          </aside>
        )}

        {/* Centered Living Book Body with generous bottom paper breath */}
        <article className="flex-1 min-w-0 max-w-[980px] mx-auto pt-10 sm:pt-14 pb-[40vh]">
          <header className="max-w-[740px] mb-10 sm:mb-12">
            <div className="text-xs font-semibold tracking-[0.12em] text-stone-400 mb-2.5">
              高一數學 · {chapter.unit}
              {lesson ? ` · ${chapter.code} ${chapter.title}` : ` · ${chapter.curriculumCode}`}
            </div>
            <h1 className="text-3xl sm:text-[40px] font-black tracking-tight text-[#1e222a] leading-[1.2]">
              <span className="font-serif italic font-bold text-indigo-600/90 mr-3">
                {displayCode}
              </span>
              {displayTitle}
            </h1>
            <p className="mt-3.5 text-base sm:text-[17.5px] text-stone-500 leading-[1.75] font-normal">
              {displaySubtitle}
            </p>
          </header>

          <div className="space-y-6">{children}</div>
        </article>
      </div>
    </div>
  );
}

/**
 * Progressive Section Wrapper — unfolds smoothly with gentle fade & slight rise.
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
 * Editorial Section Mark — quiet textbook rhythm (§ 2).
 */
export function SectionMark({ num, title }: { num: number; title: string }) {
  return (
    <div className={num === 1 ? 'mb-1' : 'pt-12 sm:pt-16 mb-1'}>
      {num > 1 && (
        <div className="flex items-center gap-3 mb-5">
          <span className="font-serif italic text-sm font-bold text-indigo-600/80">§ {num}</span>
          <span className="h-px flex-1 bg-gradient-to-r from-stone-200/90 via-stone-200/40 to-transparent" />
        </div>
      )}
      <h2 className="text-[22px] sm:text-[26px] font-extrabold tracking-tight text-[#1f242d] leading-snug max-w-[740px]">
        {num === 1 && (
          <span className="font-serif italic text-indigo-600/80 mr-2 font-bold">§ 1</span>
        )}
        {title}
      </h2>
    </div>
  );
}

/**
 * Compact-First Magazine Side-by-Side Flow (with sticky figure column on lg+!).
 */
export function EditorialRow({
  prose,
  figure,
  figurePosition = 'right',
  stickyFigure = true,
}: {
  prose: ReactNode;
  figure: ReactNode;
  figurePosition?: 'right' | 'left';
  stickyFigure?: boolean;
}) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-9 items-start my-3">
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
        } ${stickyFigure ? 'lg:sticky lg:top-20' : ''}`}
      >
        {figure}
      </div>
    </div>
  );
}

/**
 * Frameless Living Book Figure — floats on warm paper with crisp upright `圖 3-x` caption
 * and an optional ultra-discreet `?` help icon tucked beside the caption.
 */
export function FramelessFigure({
  figNum,
  caption,
  helpTrigger,
  helpPanel,
  children,
  className = '',
}: {
  figNum?: string;
  caption?: ReactNode;
  helpTrigger?: ReactNode;
  helpPanel?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <figure className={`my-3 ${className}`}>
      <div className="relative">{children}</div>
      {(caption || helpTrigger) && (
        <figcaption className="mt-3 text-[14px] sm:text-[14.5px] text-stone-500 leading-relaxed text-center max-w-[560px] mx-auto">
          {figNum && (
            <span className="font-bold text-stone-600 tracking-wide mr-1.5">{figNum}</span>
          )}
          {caption}
          {helpTrigger}
        </figcaption>
      )}
      {helpPanel}
    </figure>
  );
}

/**
 * Mathigon's quiet uniform "繼續" pill — reserved ONLY for pure reading beats with no interaction.
 */
export function ContinueButton({
  label = '繼續',
  onClick,
}: {
  label?: string;
  onClick: () => void;
}) {
  return (
    <div className="pt-3 pb-1 flex justify-start">
      <button
        type="button"
        onClick={onClick}
        className="group inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#242933] hover:bg-indigo-700 text-[#fbfaf6] text-[13px] font-semibold shadow-sm transition-all"
      >
        <span>{label}</span>
        <ArrowDown className="w-3.5 h-3.5 opacity-80 group-hover:translate-y-0.5 transition-transform" />
      </button>
    </div>
  );
}
