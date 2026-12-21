import { useContext, type ReactNode } from 'react';
import { CheckCircle2, RefreshCw } from 'lucide-react';
import { BookMotionContext, SubReveal, useRevealMotion } from './TextbookLayout';

/**
 * Clean Editorial Textbook Example Block (範例).
 * Quiet warm-cream card with a refined left accent stripe, problem statement,
 * and step-by-step paper-style solution.
 */
export function ExampleCard({
  num,
  label = '範例',
  title,
  problem,
  solution,
  figure,
  figureBeforeSolution,
}: {
  num: number;
  label?: string;
  title?: ReactNode;
  problem: ReactNode;
  solution: ReactNode;
  figure?: ReactNode;
  figureBeforeSolution?: boolean;
}) {
  const { shouldAnimate } = useRevealMotion();
  return (
    <div data-example={num} className={`my-5 rounded-r-2xl border-l-[3px] border-indigo-400 bg-[#f4f1e8]/80 px-5 py-4 sm:px-6 sm:py-5 space-y-3.5 max-w-[760px] ${shouldAnimate ? 'animate-book-scale' : ''}`}>
      <div className="flex items-center gap-2.5 flex-wrap">
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-indigo-600 text-white text-[12.5px] font-extrabold tracking-wide">
          {label} {num}
        </span>
        {title && <span className="text-[16px] font-bold text-[#242933]">{title}</span>}
      </div>

      <div className={figure ? 'grid grid-cols-1 md:grid-cols-12 gap-5 items-center' : 'space-y-3'}>
        <div className={figureBeforeSolution ? 'contents md:block md:col-span-7 md:space-y-3' : figure ? 'md:col-span-7 space-y-3' : 'space-y-3'}>
          <div className="text-[17px] leading-[1.85] text-[#242933] font-medium">{problem}</div>
          <SolutionBlock>{solution}</SolutionBlock>
        </div>
        {figure && <div className="md:col-span-5">{figure}</div>}
      </div>
    </div>
  );
}

/** Same divider and reading order for written solutions and student work. */
export function SolutionBlock({children}:{children:ReactNode}) {
  return <div className="order-last pt-3 border-t border-stone-300/60 space-y-2.5 text-[16.5px] leading-[1.9] text-stone-700">
    <div className="text-[13px] font-extrabold tracking-wider text-indigo-700">解</div>
    {children}
  </div>;
}

/**
 * Clean Editorial Self-Check Practice Block (隨堂練習).
 * Optionally supports cycling fresh numbers with zero width jump.
 */
export function PracticeCard({
  num,
  title,
  solved,
  swapLabel,
  ready = true,
  onSwap,
  children,
}: {
  num: number;
  title?: string;
  solved?: boolean;
  ready?: boolean;
  swapLabel?: string;
  onSwap?: () => void;
  children: ReactNode;
}) {
  const { teacherExpand } = useContext(BookMotionContext);
  const canSwap = solved || teacherExpand;
  return (
    <SubReveal visible={ready || teacherExpand} pause={1100} dir="scale" className="my-5 max-w-[760px]">
      <div
        data-practice={num}
        className={`rounded-2xl border px-5 py-4 sm:px-6 sm:py-5 space-y-3.5 transition-colors ${
          solved
            ? 'bg-emerald-50/35 border-emerald-200/90'
            : 'bg-[#fffefb] border-stone-200/90 shadow-sm'
        }`}
      >
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2.5 flex-wrap">
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[12.5px] font-extrabold tracking-wide ${
                solved ? 'bg-emerald-600 text-white' : 'bg-stone-800 text-[#fbfaf6]'
              }`}
            >
              {solved && <CheckCircle2 className="w-3.5 h-3.5" />}
              隨堂練習 {num}
            </span>
            {title && <span className="text-[15px] font-bold text-stone-700">{title}</span>}
          </div>

          {onSwap && (
            <button
              type="button"
              disabled={!canSwap}
              aria-hidden={!canSwap}
              style={{ visibility: canSwap ? 'visible' : 'hidden' }}
              onClick={onSwap}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-stone-100 hover:bg-indigo-50 text-stone-600 hover:text-indigo-700 text-[13px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              {swapLabel ?? '換一組數字'}
            </button>
          )}
        </div>

        <div className="space-y-3">{children}</div>
      </div>
    </SubReveal>
  );
}

/**
 * Light Left-Aligned Equation Work Area inside PracticeCard (zero box-in-box heaviness!).
 */
export function PracticeWorkArea({
  solved,
  children,
}: {
  solved?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      className={`rounded-xl px-5 py-4 text-left text-[18px] sm:text-[19px] leading-relaxed transition-colors ${
        solved ? 'bg-emerald-50/65' : 'bg-[#f6f3ea]/85'
      }`}
    >
      {children}
    </div>
  );
}

/**
 * Mini SVG for Example 2: 4 lines through origin comparing positive & negative slopes
 * L1 (m = 2), L2 (m = 1/2), L3 (m = -1/2), L4 (m = -2)
 */
export function SlopeCompareMiniSvg() {
  const ox = 115;
  const oy = 96;
  return (
    <svg viewBox="0 0 230 192" className="w-full max-w-[230px] mx-auto block select-none" aria-label="四條直線斜率比較圖">
      {/* Subtle axes */}
      <line x1="14" y1={oy} x2="216" y2={oy} stroke="#a8a29e" strokeWidth="1.4" />
      <line x1={ox} y1="12" x2={ox} y2="180" stroke="#a8a29e" strokeWidth="1.4" />
      <polygon points={`218,${oy} 210,${oy - 3.5} 210,${oy + 3.5}`} fill="#a8a29e" />
      <polygon points={`${ox},10 ${ox - 3.5},18 ${ox + 3.5},18`} fill="#a8a29e" />
      <text x="214" y={oy + 15} fontSize="13.5" fontStyle="italic" fontWeight="700" fill="#78716c" fontFamily="Georgia, serif">x</text>
      <text x={ox + 9} y="20" fontSize="13.5" fontStyle="italic" fontWeight="700" fill="#78716c" fontFamily="Georgia, serif">y</text>

      {/* L1: m = 2 (steep up, indigo) */}
      <line x1={ox - 38} y1={oy + 76} x2={ox + 38} y2={oy - 76} stroke="#4338ca" strokeWidth="2.4" strokeLinecap="round" />
      <text x={ox + 42} y={oy - 66} fontSize="13.5" fontWeight="800" fill="#4338ca">L₁</text>

      {/* L2: m = 1/2 (gentle up, emerald) */}
      <line x1={ox - 84} y1={oy + 42} x2={ox + 84} y2={oy - 42} stroke="#059669" strokeWidth="2.4" strokeLinecap="round" />
      <text x={ox + 86} y={oy - 35} fontSize="13.5" fontWeight="800" fill="#059669">L₂</text>

      {/* L3: m = -1/2 (gentle down, amber) */}
      <line x1={ox - 84} y1={oy - 42} x2={ox + 84} y2={oy + 42} stroke="#d97706" strokeWidth="2.4" strokeLinecap="round" />
      <text x={ox + 86} y={oy + 48} fontSize="13.5" fontWeight="800" fill="#d97706">L₃</text>

      {/* L4: m = -2 (steep down, rose) */}
      <line x1={ox - 38} y1={oy - 76} x2={ox + 38} y2={oy + 76} stroke="#e11d48" strokeWidth="2.4" strokeLinecap="round" />
      <text x={ox + 42} y={oy + 76} fontSize="13.5" fontWeight="800" fill="#e11d48">L₄</text>

      <circle cx={ox} cy={oy} r="3.2" fill="#272b33" />
    </svg>
  );
}

/**
 * Mini SVG for Practice 2: 3 lines through origin
 * La (m = -1/3, gentle down), Lb (m = 0, horizontal), Lc (m = -3, steep down)
 */
export function SlopeOrderPracticeSvg() {
  const ox = 115;
  const oy = 92;
  return (
    <svg viewBox="0 0 230 184" className="w-full max-w-[225px] mx-auto block select-none" aria-label="三條直線斜率排序圖">
      <line x1="16" y1={oy} x2="214" y2={oy} stroke="#cbd5e1" strokeWidth="1.2" />
      <line x1={ox} y1="12" x2={ox} y2="172" stroke="#a8a29e" strokeWidth="1.3" />
      <polygon points={`${ox},10 ${ox - 3.5},18 ${ox + 3.5},18`} fill="#a8a29e" />
      <text x={ox + 9} y="19" fontSize="11" fontStyle="italic" fontWeight="700" fill="#78716c" fontFamily="Georgia, serif">y</text>

      {/* Lb: m = 0 (horizontal, sky) */}
      <line x1="22" y1={oy} x2="206" y2={oy} stroke="#0284c7" strokeWidth="2.8" strokeLinecap="round" />
      <text x="192" y={oy - 9} fontSize="14" fontStyle="italic" fontWeight="800" fill="#0284c7" fontFamily="Georgia, serif">
        L<tspan baselineShift="sub" fontSize="9.5" fontStyle="normal">b</tspan>
      </text>

      {/* La: m = -1/3 (gentle down, amber) */}
      <line x1={ox - 84} y1={oy - 28} x2={ox + 84} y2={oy + 28} stroke="#d97706" strokeWidth="2.6" strokeLinecap="round" />
      <text x={ox + 80} y={oy + 44} fontSize="14" fontStyle="italic" fontWeight="800" fill="#d97706" fontFamily="Georgia, serif">
        L<tspan baselineShift="sub" fontSize="9.5" fontStyle="normal">a</tspan>
      </text>

      {/* Lc: m = -3 (steep down, rose) */}
      <line x1={ox - 24} y1={oy - 72} x2={ox + 24} y2={oy + 72} stroke="#e11d48" strokeWidth="2.6" strokeLinecap="round" />
      <text x={ox + 30} y={oy + 72} fontSize="14" fontStyle="italic" fontWeight="800" fill="#e11d48" fontFamily="Georgia, serif">
        L<tspan baselineShift="sub" fontSize="9.5" fontStyle="normal">c</tspan>
      </text>

      <circle cx={ox} cy={oy} r="3.2" fill="#272b33" />
    </svg>
  );
}

/**
 * Mini SVG for Practice 4: Mirror case of Fig 3-4!
 * Same endpoint slopes m_QC = 1 and m_QD = -2, with Q(0,0), C(2,2), D(1,-2)
 * Horizontal line y = 0 HITS segment CD -> range is -2 <= m <= 1!
 */
export function RotatePracticeMiniSvg() {
  const ox = 66;
  const oy = 96;
  const s = 30;
  const px = (x: number) => ox + x * s;
  const py = (y: number) => oy - y * s;
  return (
    <svg viewBox="0 0 220 184" className="w-full max-w-[215px] mx-auto block select-none" aria-label="過原點旋轉交線段 CD">
      {/* Axes */}
      <line x1="16" y1={oy} x2="206" y2={oy} stroke="#0284c7" strokeWidth="1.6" strokeDasharray="5 4" />
      <line x1={ox} y1="14" x2={ox} y2="172" stroke="#a8a29e" strokeWidth="1.3" />
      <polygon points={`208,${oy} 200,${oy - 3.5} 200,${oy + 3.5}`} fill="#0284c7" />
      <polygon points={`${ox},12 ${ox - 3.5},20 ${ox + 3.5},20`} fill="#a8a29e" />
      <text x="160" y={oy - 8} fontSize="12.5" fontWeight="700" fill="#0284c7">m = 0</text>

      {/* Valid sweep sector Q-C-D */}
      <polygon
        points={`${px(0)},${py(0)} ${px(2)},${py(2)} ${px(1)},${py(-2)}`}
        fill="rgba(16,185,129,0.14)"
      />
      {/* Boundary rays QC and QD */}
      <line x1={px(0)} y1={py(0)} x2={px(2.5)} y2={py(2.5)} stroke="#0f766e" strokeWidth="1.6" strokeDasharray="4 3" />
      <line x1={px(0)} y1={py(0)} x2={px(1.25)} y2={py(-2.5)} stroke="#be123c" strokeWidth="1.6" strokeDasharray="4 3" />

      {/* Segment CD */}
      <line x1={px(2)} y1={py(2)} x2={px(1)} y2={py(-2)} stroke="#d97706" strokeWidth="3.6" strokeLinecap="round" />

      {/* Points Q, C, D */}
      <circle cx={px(0)} cy={py(0)} r="4.5" fill="#4338ca" stroke="#fffefb" strokeWidth="1.6" />
      <text x={px(0) - 8} y={py(0) + 17} textAnchor="end" fontSize="13" fontWeight="800" fill="#3730a3">Q(0, 0)</text>

      <circle cx={px(2)} cy={py(2)} r="4.5" fill="#d97706" stroke="#fffefb" strokeWidth="1.6" />
      <text x={px(2) + 8} y={py(2) + 4} fontSize="13" fontWeight="800" fill="#b45309">C(2, 2)</text>

      <circle cx={px(1)} cy={py(-2)} r="4.5" fill="#d97706" stroke="#fffefb" strokeWidth="1.6" />
      <text x={px(1) + 8} y={py(-2) + 5} fontSize="13" fontWeight="800" fill="#b45309">D(1, −2)</text>
    </svg>
  );
}
