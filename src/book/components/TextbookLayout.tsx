import { useEffect, useState, type ReactNode } from 'react';
import { ArrowDown, ArrowLeft, Eye, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import type { BookChapterMeta, BookLessonMeta } from '../../data/books';
import {
  getBookProgressMap,
  lessonProgressKey,
  saveLessonProgress,
  type BookProgressMap,
} from '../../utils/bookProgress';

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
 * Mathigon-inspired Clockwise Pie Progress Ring (20×20 SVG).
 * - Masks the vertical subway rail cleanly behind the circle.
 * - 0%: hollow ring; 0<p<1: clockwise pie wedge from 12 o'clock; 100%: emerald filled check!
 */
function PieProgressRing({
  progress,
  isCurr,
  isLive,
}: {
  progress: number;
  isCurr: boolean;
  isLive: boolean;
}) {
  const p = Math.max(0, Math.min(1, progress));
  const isDone = p >= 0.999;
  const r = 5.6;
  const angle = p * Math.PI * 2;
  const ex = 10 + r * Math.sin(angle);
  const ey = 10 - r * Math.cos(angle);
  const largeArc = p > 0.5 ? 1 : 0;

  const ringStroke = isDone
    ? '#10b981'
    : isCurr
      ? '#4f46e5'
      : isLive
        ? '#9c968b'
        : '#d6d1c7';

  const maskFill = isCurr ? '#eef2ff' : '#fbfaf6';

  return (
    <svg viewBox="0 0 20 20" className="w-[20px] h-[20px] shrink-0 block" aria-hidden="true">
      <circle
        cx="10"
        cy="10"
        r="8.2"
        fill={isDone ? '#10b981' : maskFill}
        stroke={ringStroke}
        strokeWidth="1.9"
      />
      {isDone ? (
        <path
          d="M 6.4 10.2 L 8.9 12.7 L 13.9 7.5"
          fill="none"
          stroke="#ffffff"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : p > 0.005 ? (
        <path
          d={`M 10 10 L 10 ${10 - r} A ${r} ${r} 0 ${largeArc} 1 ${ex.toFixed(2)} ${ey.toFixed(2)} Z`}
          fill={isCurr ? '#4f46e5' : '#6366f1'}
        />
      ) : null}
    </svg>
  );
}

/** Playful crossed Hammer & Wrench icon for upcoming/under-construction lessons */
function ConstructionIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      className="w-4 h-4 shrink-0 text-stone-400/80"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {/* Wrench */}
      <path d="M13.8 3.6a2.8 2.8 0 0 0-3.3 3.7L4.4 13.4a1.3 1.3 0 1 0 1.8 1.8l6.1-6.1a2.8 2.8 0 0 0 3.7-3.3l-1.7 1.7-1.9-1.9 1.4-2z" />
      {/* Crossed Hammer */}
      <path d="M5.2 4.2l2.4 2.4" />
      <path d="M3.6 5.8l2.6-2.6 2 1.2-1.8 1.8 7.8 7.8a1.2 1.2 0 0 1-1.7 1.7L4.7 7.9 3.6 5.8z" />
    </svg>
  );
}

/**
 * Authentic Mathigon Editorial Book Layout (v2.4 — Plan B Warm-Paper Metro Spine + Header Progress Bar).
 * - Warm paper tone (#fbfaf6) + charcoal ink (#272b33)
 * - Clean visual progress bar in the top running header (no percentage digits!)
 * - Continuous subway-map vertical spine with live SVG Pie Progress Rings, soft active band,
 *   and playful under-construction icons for upcoming micro-lessons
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
  const ratio = Math.max(0, Math.min(1, currentStep / Math.max(1, totalSteps)));
  const pct = teacherExpand ? 100 : Math.round(ratio * 100);

  const [progressMap, setProgressMap] = useState<BookProgressMap>(() => getBookProgressMap());

  useEffect(() => {
    if (!lesson || teacherExpand) return;
    setProgressMap(saveLessonProgress(chapter.slug, lesson.id, ratio));
  }, [chapter.slug, lesson?.id, ratio, teacherExpand]);

  const displayCode = lesson ? lesson.code : chapter.code;
  const displayTitle = lesson ? lesson.title : chapter.title;
  const displaySubtitle = lesson ? lesson.subtitle : chapter.subtitle;
  const displaySections = lesson ? lesson.sections : chapter.sections;
  const siblingLessons = chapter.lessons ?? [];

  return (
    <div className="min-h-screen book-paper flex flex-col">
      {/* Whisper-quiet Editorial Running Header with Visual Progress Bar */}
      <header className="sticky top-0 z-30 bg-[#fbfaf6]/90 backdrop-blur-md border-b border-stone-200/65">
        <div className="max-w-[1340px] mx-auto px-4 sm:px-8 h-12 flex items-center justify-between gap-4">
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

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {/* Sleek Header Visual Progress Bar (replaces percentage text) */}
            <div
              role="progressbar"
              aria-label="本課學習進度"
              aria-valuenow={pct}
              aria-valuemin={0}
              aria-valuemax={100}
              title={`本課進度 ${pct}%`}
              className="hidden sm:flex items-center w-28 md:w-36 h-[7px] rounded-full bg-stone-200/85 overflow-hidden"
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-violet-500 to-emerald-500 transition-all duration-500 ease-out"
                style={{ width: `${pct}%` }}
              />
            </div>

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
      <div className="flex-1 w-full max-w-[1340px] mx-auto px-5 sm:px-8 flex xl:gap-12 2xl:gap-16">
        {/* Plan B Warm-Paper Metro Spine (Wide Desktop Only) */}
        {(lesson ? siblingLessons.length > 0 : displaySections.length > 0) && (
          <aside className="hidden xl:block w-64 shrink-0 pt-12">
            <nav aria-label="章節目錄" className="sticky top-24 pr-4 border-r border-stone-200/60">
              {lesson ? (
                <div>
                  <div className="text-[13px] font-bold tracking-[0.06em] text-stone-500 mb-3 px-2.5">
                    {chapter.code} {chapter.title}
                  </div>
                  <div className="relative">
                    {/* Continuous Metro Vertical Rail centered cleanly behind the 20px pie rings */}
                    <div
                      aria-hidden="true"
                      className="absolute left-[19.5px] top-5 bottom-5 w-[2px] bg-stone-200/90 pointer-events-none"
                    />
                    <div className="space-y-0.5">
                      {siblingLessons.map((item, idx) => {
                        const isCurr = item.id === lesson.id;
                        const isLive = item.status === 'live';
                        const saved = progressMap[lessonProgressKey(chapter.slug, item.id)] ?? 0;
                        const itemProgress = isCurr ? (teacherExpand ? 1 : ratio) : saved;
                        const showDivider = idx > 0 && !isCurr && siblingLessons[idx - 1]?.id !== lesson.id;

                        return (
                          <div key={item.id} className="relative">
                            {showDivider && (
                              <div
                                aria-hidden="true"
                                className="ml-10 mr-2 h-px bg-stone-200/65"
                              />
                            )}
                            <button
                              type="button"
                              disabled={!isLive || isCurr}
                              onClick={() => isLive && onSelectLesson?.(item.id)}
                              title={!isLive ? '課程籌備施工中，敬請期待' : undefined}
                              className={`group relative w-full text-left px-2.5 py-3 flex items-start gap-3 transition-colors rounded-xl ${
                                isCurr
                                  ? 'bg-indigo-50/90 text-indigo-900 font-bold'
                                  : isLive
                                    ? 'text-stone-600 hover:bg-stone-200/45 hover:text-stone-900 font-medium cursor-pointer'
                                    : 'text-stone-400/85 cursor-not-allowed'
                              }`}
                            >
                              <span className="relative z-10 mt-0.5">
                                <PieProgressRing
                                  progress={isLive ? itemProgress : 0}
                                  isCurr={isCurr}
                                  isLive={isLive}
                                />
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className="block font-mono text-[11.5px] font-semibold opacity-70 leading-none mb-1">
                                  {item.code}
                                </span>
                                <span className="block text-[14.5px] leading-[1.4] line-clamp-2">
                                  {item.title}
                                </span>
                              </span>
                              {!isLive && (
                                <span className="mt-1 shrink-0" title="籌備施工中">
                                  <ConstructionIcon />
                                </span>
                              )}
                            </button>
                          </div>
                        );
                      })}
                    </div>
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
