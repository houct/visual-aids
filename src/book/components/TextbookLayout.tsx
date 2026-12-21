import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowDown, ArrowLeft, Eye, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import type { BookChapterMeta, BookLessonMeta } from '../../data/books';
import { GRADES } from '../../types/aid';
import { ReadingPosition, SectionLinks, SectionMenu, type ReadingSection } from './LessonOutline';
import { LessonInfo } from './LessonInfo';
import { PieProgressRing } from './PieProgressRing';
import {
  getBookProgressMap,
  lessonProgressKey,
  saveLessonProgress,
  type BookProgressMap,
} from '../../utils/bookProgress';

export const BookMotionContext = createContext<{ teacherExpand: boolean }>({ teacherExpand: false });
type AnswerAction = (()=>void) | null;
export const AnswerContext = createContext<{
  reveal:AnswerAction;
  setReveal:React.Dispatch<React.SetStateAction<AnswerAction>>;
}>({reveal:null,setReveal:()=>{}});
const RevealMotionContext = createContext<{ shouldAnimate: boolean }>({ shouldAnimate: false });

export function useRevealMotion() {
  return useContext(RevealMotionContext);
}

/**
 * Shared Smart Silk Auto-Scroll Hook for BOTH full sections (`StepReveal`)
 * and inner sub-steps (`SubReveal`).
 * - Never scrolls on initial mount (Step 0 or already-unlocked saved progress).
 * - Only scrolls when the newly revealed block is near/below the viewport bottom
 *   (top > 68% vh OR bottom pushed past vh - 48px), nudging by the gentle minimum
 *   distance needed to show the new content while keeping prior context above!
 */
export function useSmartSilkScroll(ref: React.RefObject<HTMLElement | null>, visible: boolean) {
  const { teacherExpand } = useContext(BookMotionContext);
  const prevVisibleRef = useRef<boolean>(visible);
  const [shouldAnimate, setShouldAnimate] = useState(false);

  // Install the entrance class before paint so newly unlocked text never flashes at full opacity.
  useLayoutEffect(() => {
    const justUnlocked = !prevVisibleRef.current && visible;
    prevVisibleRef.current = visible;
    if (!visible || teacherExpand) setShouldAnimate(false);
    if (!justUnlocked) return;

    if (!teacherExpand) setShouldAnimate(true);
    if (teacherExpand) return;

    // Respect a reader who starts scrolling before the reveal animation settles.
    const controller = new AbortController();
    const { signal } = controller;
    for (const event of ['wheel', 'touchstart', 'pointerdown', 'keydown']) {
      window.addEventListener(event, () => controller.abort(), { passive: true, signal });
    }
    const timer = window.setTimeout(() => {
      if (signal.aborted) return;
      const el = ref.current;
      if (!el || el.closest('[data-manual-scroll="true"]')) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // Show the start of long beats, never skip over feedback to line up the bottom.
      const revealHeight = Math.min(rect.height, vh * 0.42);
      const needed = rect.top + revealHeight - (vh - 64);
      const nudge = Math.min(needed, vh * 0.48, rect.top - 96);
      if (nudge > 24) silkScrollTo(window.scrollY + nudge, signal);
    }, 220);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [visible, teacherExpand, ref]);

  return shouldAnimate;
}

/**
 * Custom 900ms easeInOutCubic silk auto-scroll that yields immediately
 * if the reader touches the wheel, touch screen, or keyboard.
 */
function silkScrollTo(targetY: number, signal: AbortSignal, duration = 900) {
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  const startY = window.scrollY;
  const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  const clampedTarget = Math.max(0, Math.min(maxScroll, targetY));
  const delta = clampedTarget - startY;
  if (Math.abs(delta) < 24) return;

  const startTime = performance.now();
  const tick = (now: number) => {
    if (signal.aborted) return;
    const t = Math.min(1, (now - startTime) / duration);
    const ease = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    window.scrollTo(0, startY + delta * ease);
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

interface TextbookLayoutProps {
  chapter: BookChapterMeta;
  lesson?: BookLessonMeta;
  progress: number;
  outline?: readonly ReadingSection[];
  teacherExpand: boolean;
  soundOn: boolean;
  soundControl?: ReactNode;
  onToggleTeacherExpand: () => void;
  onToggleSound: () => void;
  onReset: () => void;
  onBack: () => void;
  onSelectLesson?: (lessonId: string) => void;
  children: ReactNode;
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
 * - Show a continuous estimate of completed work in the sticky header.
 * - Continuous subway-map vertical spine with live SVG Pie Progress Rings, soft active band,
 *   and playful under-construction icons for upcoming micro-lessons
 */
export function TextbookLayout({
  chapter,
  lesson,
  progress: ratio,
  outline,
  teacherExpand,
  soundOn,
  soundControl,
  onToggleTeacherExpand,
  onToggleSound,
  onReset,
  onBack,
  onSelectLesson,
  children,
}: TextbookLayoutProps) {
  const percent = Math.round(ratio * 100);
  const [reveal,setReveal]=useState<AnswerAction>(null);

  const [progressMap, setProgressMap] = useState<BookProgressMap>(() => getBookProgressMap());

  useEffect(() => {
    if (!lesson || teacherExpand) return;
    setProgressMap(saveLessonProgress(chapter.slug, lesson.id, ratio));
  }, [chapter.slug, lesson?.id, ratio, teacherExpand]);

  const displayCode = lesson ? lesson.code : chapter.code;
  const displayTitle = lesson ? lesson.title : chapter.title;
  const divider = displayTitle.indexOf('：') + 1;
  const displaySections = lesson ? lesson.sections : chapter.sections;
  const currentStep = Math.floor(ratio * displaySections.length);
  const siblingLessons = chapter.lessons ?? [];

  const positionKey = 'visual-aids:position:' + chapter.slug + '-' + lesson?.id;
  const book = (
    <BookMotionContext.Provider value={{ teacherExpand }}>
    <div className={`min-h-screen book-paper flex flex-col ${teacherExpand ? 'book-instant-expand' : ''}`}>
      <header className="sticky top-0 z-30 bg-[#fbfaf6]/90 backdrop-blur-md border-b border-stone-200/65">
        <div className="max-w-[1340px] mx-auto px-2.5 sm:px-8 h-12 flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-1 sm:gap-2 min-w-0">
            <button
              type="button"
              onClick={onBack}
              aria-label="目錄"
              className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg text-xs font-medium text-stone-500 hover:text-stone-900 hover:bg-stone-200/50 transition-colors shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">目錄</span>
            </button>
            <span className="hidden sm:inline text-stone-300 text-xs">·</span>
            {outline && <SectionMenu>
              <p className="px-3 py-1 text-xs text-stone-500">{chapter.code}　{chapter.title}</p>
              {siblingLessons.map(item => <button type="button" key={item.id}
                className="block w-full rounded-lg px-3 py-2 text-left text-sm text-stone-700 hover:bg-stone-100 disabled:text-stone-400"
                disabled={item.status !== 'live' || item.id === lesson?.id}
                onClick={() => onSelectLesson?.(item.id)}>{item.code}　{item.title}</button>)}
            </SectionMenu>}
            <div className={(outline ? 'hidden sm:block ' : '') + 'min-w-0 truncate text-xs sm:text-[13px] font-semibold text-stone-700 tracking-wide'}>
              <span className="text-indigo-700 font-bold mr-1.5">{displayCode}</span>
              <span className="hidden min-[480px]:inline">{displayTitle}</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            {teacherExpand ? <span className="hidden sm:inline text-xs text-stone-600">預覽不計進度</span> : <div
              role="progressbar"
              aria-label={outline ? '本課操作與練習進度' : '本課學習進度'}
              aria-valuenow={percent}
              aria-valuetext={percent+'%'}
              aria-valuemin={0}
              aria-valuemax={100}
              title={outline ? '操作與練習進度，跳讀不影響計分' : '依閱讀內容、圖形操作和填答估算'}
              className="flex items-center gap-2"
            >
              <div className="absolute bottom-0 inset-x-0 h-[3px] sm:static sm:h-1 sm:w-24 md:w-32 overflow-hidden bg-stone-200 sm:rounded-full" aria-hidden="true">
                <div className={`h-full rounded-full motion-safe:transition-[width] duration-300 ${percent===100?'bg-emerald-600':'bg-indigo-600'}`}
                  style={{width:percent+'%'}}/>
              </div>
              <span className={`w-10 text-right text-xs font-semibold tabular-nums ${percent===100?'text-emerald-700':'text-stone-600'}`}>{percent}%</span>
            </div>}

            <button
              type="button"
              onClick={onToggleTeacherExpand}
              title={outline ? '教師預覽含解答，不影響學生紀錄' : '老師投影／速覽模式：一次展開本課所有段落'}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11.5px] font-semibold transition-colors ${
                teacherExpand
                  ? 'bg-amber-100/90 text-amber-900'
                  : 'text-stone-500 hover:text-stone-900 hover:bg-stone-200/50'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>{outline ? teacherExpand ? '回自讀' : '教師預覽' : teacherExpand ? '全課已展開' : '老師全展'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (outline) {
                  try { sessionStorage.removeItem(positionKey); } catch { /* storage unavailable */ }
                }
                onReset();
              }}
              title="重新閱讀本課"
              className="p-1.5 rounded-lg text-stone-400 hover:text-stone-800 hover:bg-stone-200/50 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>

            {soundControl ?? <button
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
            </button>}
          </div>
        </div>
      </header>

      {/* Main Editorial Book Canvas */}
      <div className="flex-1 w-full max-w-[1340px] mx-auto px-5 sm:px-8 flex xl:gap-12 2xl:gap-16">
        {/* Plan B Warm-Paper Metro Spine (Wide Desktop Only) */}
        {(lesson ? siblingLessons.length > 0 : displaySections.length > 0) && (
          <aside className="hidden xl:block w-64 shrink-0 pt-12">
            <nav aria-label="章節目錄" className={'sticky top-24 pr-4 border-r border-stone-200/60' + (outline ? ' max-h-[calc(100dvh-7rem)] overflow-y-auto' : '')}>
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
                        const itemProgress = isCurr && !teacherExpand ? ratio : saved;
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
                  {outline && <div className="mt-5 pt-4 border-t border-stone-200/70">
                    <h2 className="px-3 mb-2 text-xs font-bold tracking-wider text-stone-500">本課段落</h2>
                    <SectionLinks/>
                  </div>}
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
        <article className="flex-1 min-w-0 max-w-[980px] mx-auto pt-6 sm:pt-10 pb-[40vh]">
          <header className="max-w-[740px] mb-5 sm:mb-7">
            <div className="text-xs font-semibold tracking-[0.12em] text-stone-400 mb-2.5">
              <span className="text-indigo-600 tracking-normal sm:hidden">{displayCode}　</span>
              <span className="hidden sm:inline">{GRADES.find(g=>g.id===chapter.grade)?.shortLabel}數學 · {chapter.unit === '指數與常用對數' ? '指數與對數' : chapter.unit} · </span>
              {lesson ? `${chapter.code} ${chapter.title}` : chapter.curriculumCode}
            </div>
            <h1 className="text-[clamp(1.3125rem,5.5vw,1.5rem)] sm:text-[32px] font-black tracking-tight text-[#1e222a] leading-[1.3] text-balance">
              <span className="hidden sm:inline font-serif italic font-bold text-indigo-600/90 mr-3">
                {displayCode}
              </span>
              {divider ? (
                <>
                  <span className="inline-block">{displayTitle.slice(0, divider)}</span>
                  <span className="inline-block">{displayTitle.slice(divider)}</span>
                </>
              ) : displayTitle}
            </h1>
            {lesson && <LessonInfo lesson={lesson}/>}
          </header>

          <AnswerContext.Provider value={{reveal:teacherExpand?null:reveal,setReveal}}>
            <div className="space-y-6">{children}</div>
          </AnswerContext.Provider>
        </article>
      </div>
    </div>
    </BookMotionContext.Provider>
  );
  return outline ? <ReadingPosition sections={outline} storageKey={positionKey} preview={teacherExpand}>
    {book}
  </ReadingPosition> : book;
}

/**
 * Progressive Section Wrapper — static & steady on initial load (Step 0 / saved steps),
 * graceful unhurried reveal + Smart Below-the-Fold Silk Auto-Scroll when dynamically unlocked!
 */
export function StepReveal({
  id,
  visible: ready,
  pause = 0,
  children,
}: {
  id?: string;
  visible: boolean;
  pause?: number;
  children: ReactNode;
}) {
  const visible = useSettled(ready, pause);
  const secRef = useRef<HTMLElement>(null);
  const shouldAnimate = useSmartSilkScroll(secRef, visible);

  if (!visible) return null;
  return (
    <RevealMotionContext.Provider value={{ shouldAnimate }}>
      <section
        ref={secRef}
        id={id}
        className={`scroll-mt-20 space-y-5 ${shouldAnimate ? 'animate-book-reveal' : ''}`}
      >
        {children}
      </section>
    </RevealMotionContext.Provider>
  );
}

/** Pause only on a new reveal, never on page load, resuming work, or teacher preview. */
function useSettled(ready: boolean, pause: number) {
  const { teacherExpand } = useContext(BookMotionContext);
  const [settled, setSettled] = useState(ready);
  useEffect(() => {
    if (teacherExpand) return;
    if (!ready || !pause || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setSettled(ready);
      return;
    }
    const timer = window.setTimeout(() => setSettled(true), pause);
    return () => window.clearTimeout(timer);
  }, [ready, pause, teacherExpand]);
  return ready && (settled || !pause || teacherExpand);
}

export function SubReveal({
  visible: ready,
  pause = 0,
  dir = 'up',
  children,
  className = '',
}: {
  visible: boolean;
  pause?: number;
  dir?: 'up' | 'left' | 'right' | 'scale';
  children: ReactNode;
  className?: string;
}) {
  const visible = useSettled(ready, pause);
  const boxRef = useRef<HTMLDivElement>(null);
  const shouldAnimate = useSmartSilkScroll(boxRef, visible);

  if (!visible) return null;
  const anim = !shouldAnimate
    ? ''
    : dir === 'left'
      ? 'animate-book-left'
      : dir === 'right'
        ? 'animate-book-right'
        : dir === 'scale'
          ? 'animate-book-scale'
          : 'animate-book-reveal';

  return (
    <div ref={boxRef} className={`${anim} ${className}`}>
      {children}
    </div>
  );
}

/**
 * Optional Fine-Grained Directional Beat Wrapper for choreographed prose/callout entrances.
 */
export function RevealBeat({
  dir = 'up',
  stagger = 0,
  children,
  className = '',
}: {
  dir?: 'up' | 'left' | 'right' | 'scale';
  stagger?: 0 | 1 | 2;
  children: ReactNode;
  className?: string;
}) {
  const { shouldAnimate } = useRevealMotion();
  const anim = !shouldAnimate
    ? ''
    : dir === 'left'
      ? 'animate-book-left'
      : dir === 'right'
        ? 'animate-book-right'
        : dir === 'scale'
          ? 'animate-book-scale'
          : 'animate-book-reveal';
  const delayCls = !shouldAnimate ? '' : stagger === 1 ? 'book-stagger-1' : stagger === 2 ? 'book-stagger-2' : '';
  return <div className={`${anim} ${delayCls} ${className}`}>{children}</div>;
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
      <h2 className="text-[20px] sm:text-[24px] font-extrabold tracking-tight text-[#1f242d] leading-snug max-w-[740px]">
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
  const { shouldAnimate } = useRevealMotion();
  const proseAnim = !shouldAnimate
    ? ''
    : figurePosition === 'left'
      ? 'animate-book-right book-stagger-1'
      : 'animate-book-left';
  const figureAnim = !shouldAnimate
    ? ''
    : figurePosition === 'left'
      ? 'animate-book-left'
      : 'animate-book-right book-stagger-1';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-9 items-start my-3">
      <div
        className={`space-y-4 ${proseAnim} ${
          figurePosition === 'left' ? 'lg:col-span-6 lg:order-2' : 'lg:col-span-6'
        }`}
      >
        {prose}
      </div>
      <div
        className={`${figureAnim} ${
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
