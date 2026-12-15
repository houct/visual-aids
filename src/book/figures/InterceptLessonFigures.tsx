import { cue, FigureLayer, useFigureEntrance } from '../components/FigureCues';
import { useEffect, useState } from 'react';
import { ArrowDown, RotateCcw, Sparkles } from 'lucide-react';
import { Tex } from '../components/MathFormula';
import {
  FigureControlBar,
  FixedMathSlot,
  FixedStatusBadge,
  FixedToggleButton,
} from '../components/FigureControls';

function clientToSvg(svg: SVGSVGElement, clientX: number, clientY: number, vbW: number, vbH: number) {
  const rect = svg.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * vbW,
    y: ((clientY - rect.top) / rect.height) * vbH,
  };
}

function fmt(v: number): string {
  if (Math.abs(v) < 1e-4) return '0';
  if (Math.abs(v - Math.round(v)) < 1e-4) return String(Math.round(v));
  return v.toFixed(1).replace(/\.0$/, '');
}

function BookGrid({
  ox,
  oy,
  scale,
  vbW,
  vbH,
  xRange,
  yRange,
}: {
  ox: number;
  oy: number;
  scale: number;
  vbW: number;
  vbH: number;
  xRange: [number, number];
  yRange: [number, number];
}) {
  const xs: number[] = [];
  for (let x = xRange[0]; x <= xRange[1]; x++) xs.push(x);
  const ys: number[] = [];
  for (let y = yRange[0]; y <= yRange[1]; y++) ys.push(y);

  return (
    <g>
      {xs.map((x) => (
        <line
          key={`gx-${x}`}
          x1={ox + x * scale}
          y1={12}
          x2={ox + x * scale}
          y2={vbH - 12}
          stroke={x === 0 ? '#9c978c' : '#ebe6dc'}
          strokeWidth={x === 0 ? 1.5 : 0.9}
        />
      ))}
      {ys.map((y) => (
        <line
          key={`gy-${y}`}
          x1={12}
          y1={oy - y * scale}
          x2={vbW - 12}
          y2={oy - y * scale}
          stroke={y === 0 ? '#9c978c' : '#ebe6dc'}
          strokeWidth={y === 0 ? 1.5 : 0.9}
        />
      ))}
      <polygon points={`${vbW - 8},${oy} ${vbW - 16},${oy - 4} ${vbW - 16},${oy + 4}`} fill="#9c978c" />
      <polygon points={`${ox},8 ${ox - 4},16 ${ox + 4},16`} fill="#9c978c" />
      <text x={vbW - 14} y={oy + 18} fontSize="15" fontStyle="italic" fontWeight="700" fill="#6d6960" fontFamily="Georgia, serif">
        x
      </text>
      <text x={ox + 12} y={20} fontSize="15" fontStyle="italic" fontWeight="700" fill="#6d6960" fontFamily="Georgia, serif">
        y
      </text>
      {xs.map(
        (x) =>
          x !== 0 && (
            <text
              key={`tx-${x}`}
              x={ox + x * scale}
              y={oy + 15}
              textAnchor="middle"
              fontSize="12"
              fontWeight="600"
              fill="#a39e93"
              fontFamily="Georgia, serif"
            >
              {x}
            </text>
          )
      )}
      {ys.map(
        (y) =>
          y !== 0 && (
            <text
              key={`ty-${y}`}
              x={ox - 9}
              y={oy - y * scale + 4}
              textAnchor="end"
              fontSize="12"
              fontWeight="600"
              fill="#a39e93"
              fontFamily="Georgia, serif"
            >
              {y}
            </text>
          )
      )}
      <text x={ox - 8} y={oy + 14} textAnchor="end" fontSize="12" fontStyle="italic" fontWeight="600" fill="#8b867c" fontFamily="Georgia, serif">
        O
      </text>
    </g>
  );
}

// ============================================================================
// FIGURE 3-12: Signed Intercepts & Right Triangle Area Explorer (Beat 0)
// ============================================================================
export function InterceptAreaFigure({
  targetPresetSeq,
  positioned,
  explored,
  onSettled,
  highlight,
  onHighlight,
}: {
  /** Incremented when Beat 0 POE prediction triggers smooth glide to (-3, 0) & (0, 2) */
  targetPresetSeq?: number;
  positioned: boolean;
  explored: boolean;
  onSettled: () => void;
  highlight?: string | null;
  onHighlight?: (id: string | null) => void;
}) {
  const { ref: svgRef, visible: glide } = useFigureEntrance(positioned, !!targetPresetSeq);
  const [aInt, setAInt] = useState(positioned ? -3 : 4);
  const [bInt, setBInt] = useState(positioned ? 2 : 3);
  const [drag, setDrag] = useState<'a' | 'b' | null>(null);

  // Smooth glide to (-3, 0), (0, 2) when POE prediction is answered
  useEffect(() => {
    if (!glide) return;
    let raf = 0;
    const sa = aInt;
    const sb = bInt;
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : Math.min(1, (now - t0) / 760);
      const ease = 1 - Math.pow(1 - p, 3);
      setAInt(sa + (-3 - sa) * ease);
      setBInt(sb + (2 - sb) * ease);
      if (p < 1) raf = requestAnimationFrame(tick);
      else {
        setAInt(-3);
        setBInt(2);
        onSettled();
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [glide]);

  const vbW = 460;
  const vbH = 310;
  const ox = 225;
  const oy = 178;
  const scale = 38;
  const w2x = (x: number) => ox + x * scale;
  const w2y = (y: number) => oy - y * scale;

  const aR = Math.round(aInt) === 0 ? (aInt >= 0 ? 1 : -1) : Math.round(aInt);
  const bR = Math.round(bInt) === 0 ? (bInt >= 0 ? 1 : -1) : Math.round(bInt);
  const area = Math.abs(aR * bR) / 2;

  // Extended line through (aInt, 0) and (0, bInt)
  const dx = -aInt;
  const dy = bInt;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;

  const handleMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!drag || !svgRef.current) return;
    const pt = clientToSvg(svgRef.current, e.clientX, e.clientY, vbW, vbH);
    if (drag === 'a') {
      let nx = Math.max(-5, Math.min(5, Math.round((pt.x - ox) / scale)));
      if (nx === 0) nx = pt.x >= ox ? 1 : -1;
      setAInt(nx);
    } else {
      let ny = Math.max(-3, Math.min(4, Math.round((oy - pt.y) / scale)));
      if (ny === 0) ny = pt.y <= oy ? 1 : -1;
      setBInt(ny);
    }
  };

  const isNegExample = aR === -3 && bR === 2;
  const hlA = highlight === 'x-int';
  const hlB = highlight === 'y-int';
  const hlArea = highlight === 'area';

  const eqTex = `\\frac{x}{${aR}} + \\frac{y}{${bR}} = 1`;

  return (
    <div>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${vbW} ${vbH}`}
        className={`w-full h-auto block select-none ${explored ? 'touch-none' : ''}`}
        onPointerMove={handleMove}
        onPointerUp={() => setDrag(null)}
        onPointerLeave={() => setDrag(null)}
      >
        <BookGrid ox={ox} oy={oy} scale={scale} vbW={vbW} vbH={vbH} xRange={[-5, 5]} yRange={[-3, 4]} />

        <FigureLayer visible={positioned || hlArea}>
        <polygon
          points={`${w2x(0)},${w2y(0)} ${w2x(aInt)},${w2y(0)} ${w2x(0)},${w2y(bInt)}`}
          fill={hlArea ? 'rgba(217,119,6,0.26)' : 'rgba(79,70,229,0.11)'}
          stroke={hlArea ? '#d97706' : 'none'}
          strokeWidth={hlArea ? 2 : 0}
          onMouseEnter={() => onHighlight?.('area')}
          onMouseLeave={() => onHighlight?.(null)}
          className="cursor-pointer"
        />

        </FigureLayer>
        {/* Line */}
        <line
          x1={w2x(aInt - ux * 10)}
          y1={w2y(0 - uy * 10)}
          x2={w2x(aInt + ux * 10)}
          y2={w2y(0 + uy * 10)}
          stroke="#4338ca"
          strokeWidth="2.8"
          strokeLinecap="round"
        />

        <FigureLayer visible={explored} delay={260}>
        <text
          x={w2x(aInt / 3)}
          y={w2y(bInt / 3) + 4}
          textAnchor="middle"
          fontSize="13"
          fontWeight="800"
          fill={hlArea ? '#b45309' : '#4338ca'}
          paintOrder="stroke"
          stroke="#fbfaf6"
          strokeWidth="4"
        >
          面積 {fmt(area)}
        </text>

        </FigureLayer>
        {/* Draggable x-intercept (a, 0) */}
        <g
          className={explored ? 'cursor-grab active:cursor-grabbing' : 'pointer-events-none'}
          onMouseEnter={() => onHighlight?.('x-int')}
          onMouseLeave={() => onHighlight?.(null)}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            setDrag('a');
          }}
        >
          <circle cx={w2x(aInt)} cy={w2y(0)} r="22" fill="transparent" />
          <circle
            cx={w2x(aInt)}
            cy={w2y(0)}
            r={drag === 'a' || hlA ? 16 : 13}
            fill="rgba(79,70,229,0.2)"
            className={!explored || drag === 'a' ? 'invisible' : 'svg-handle-halo'}
          />
          <circle cx={w2x(aInt)} cy={w2y(0)} r="7.5" fill={hlA ? "#c7d2fe" : "#fffefb"} stroke="#4338ca" strokeWidth={hlA ? 5 : 3.2} />
          <text
            x={w2x(aInt)}
            y={w2y(0) + (bInt > 0 ? 28 : -16)}
            textAnchor="middle"
            fontSize="13.5"
            fontWeight="800"
            fill="#3730a3"
            paintOrder="stroke"
            stroke="#fbfaf6"
            strokeWidth="4"
          >
            ({fmt(aInt)}, 0)
          </text>
        </g>

        {/* Draggable y-intercept (0, b) */}
        <g
          className={explored ? 'cursor-grab active:cursor-grabbing' : 'pointer-events-none'}
          onMouseEnter={() => onHighlight?.('y-int')}
          onMouseLeave={() => onHighlight?.(null)}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            setDrag('b');
          }}
        >
          <circle cx={w2x(0)} cy={w2y(bInt)} r="22" fill="transparent" />
          <circle
            cx={w2x(0)}
            cy={w2y(bInt)}
            r={drag === 'b' || hlB ? 16 : 13}
            fill="rgba(5,150,105,0.2)"
            className={!explored || drag === 'b' ? 'invisible' : 'svg-handle-halo'}
          />
          <circle cx={w2x(0)} cy={w2y(bInt)} r="7.5" fill={hlB ? "#a7f3d0" : "#fffefb"} stroke="#059669" strokeWidth={hlB ? 5 : 3.2} />
          <text
            x={w2x(0) + (aInt > 0 ? -15 : 15)}
            y={w2y(bInt) + 4}
            textAnchor={aInt > 0 ? 'end' : 'start'}
            fontSize="13.5"
            fontWeight="800"
            fill="#047857"
            paintOrder="stroke"
            stroke="#fbfaf6"
            strokeWidth="4"
          >
            (0, {fmt(bInt)})
          </text>
        </g>
      </svg>

      <FigureControlBar showActions={explored} showReadout={explored}
        readout={
          <>
            <FixedMathSlot minWidthClass="min-w-[138px] justify-center">
              <Tex math={eqTex} />
            </FixedMathSlot>
            <FixedMathSlot minWidthClass="min-w-[110px] justify-center">
              <Tex math={`\\triangle = ${fmt(area)}`} />
            </FixedMathSlot>
          </>
        }
        actions={
          <FixedToggleButton
            active={isNegExample}
            activeContent="回到第一象限 (4, 0)、(0, 3)"
            inactiveContent="試試負截距 (−3, 0)、(0, 2)"
            onClick={() => {
              if (isNegExample) {
                setAInt(4);
                setBInt(3);
              } else {
                setAInt(-3);
                setBInt(2);
              }
            }}
            activeClass="px-3.5 py-1.5 rounded-full text-[13px] font-bold bg-indigo-600 text-white"
            inactiveClass="px-3.5 py-1.5 rounded-full text-[13px] font-bold bg-stone-100 hover:bg-indigo-50 text-stone-700 hover:text-indigo-700"
          />
        }
      />
    </div>
  );
}

// ============================================================================
// SIGNATURE MOMENT (80/20 畫龍點睛): Algebraic Morph Theater (3x + 4y = 12 -> x/4 + y/3 = 1)
// Non-GGB symbolic stage! Smoothly divides by c and simplifies to reveal intercepts!
// ============================================================================
const MORPH_CASES = [
  {
    id: 'c1',
    label: '例題 A：3x + 4y = 12',
    A: 3,
    B: 4,
    C: 12,
    aInt: 4,
    bInt: 3,
    step0: '3x + 4y = 12',
    step1: '\\dfrac{3x}{12} + \\dfrac{4y}{12} = \\dfrac{12}{12}',
    step2: '\\dfrac{x}{4} + \\dfrac{y}{3} = 1',
  },
  {
    id: 'c2',
    label: '例題 B：2x − 5y = 10',
    A: 2,
    B: -5,
    C: 10,
    aInt: 5,
    bInt: -2,
    step0: '2x - 5y = 10',
    step1: '\\dfrac{2x}{10} + \\dfrac{-5y}{10} = \\dfrac{10}{10}',
    step2: '\\dfrac{x}{5} + \\dfrac{y}{-2} = 1',
  },
];

export function InterceptMorphTheater({
  onCompletedMorph,
  explored,
}: {
  explored: boolean;
  onCompletedMorph?: () => void;
}) {
  const [caseIdx, setCaseIdx] = useState(0);
  const [stage, setStage] = useState<0 | 1 | 2>(0);
  const cur = MORPH_CASES[caseIdx];

  const handleAdvance = () => {
    if (stage === 0) setStage(1);
    else if (stage === 1) {
      setStage(2);
      onCompletedMorph?.();
    } else {
      setStage(0);
    }
  };

  return (
    <div className="my-5 max-w-[720px] mx-auto rounded-2xl bg-[#f4f1e8]/85 border border-stone-200/85 px-5 py-5 sm:px-7 sm:py-6 space-y-5">
      {/* Top Bar: Case Switcher + Step Dots */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="inline-flex items-center gap-1.5 text-[12.5px] font-extrabold tracking-wider text-indigo-700">
          <Sparkles className="w-3.5 h-3.5" />
          圖 3-13　代數變形劇場 · 把常數項化為 1
        </div>
        <div {...cue(explored, 280)} className="flex items-center gap-1.5">
          {MORPH_CASES.map((c, idx) => (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                setCaseIdx(idx);
                setStage(0);
              }}
              className={`px-2.5 py-1 rounded-full text-[12px] font-bold transition-colors cursor-pointer ${
                caseIdx === idx
                  ? 'bg-[#242933] text-[#fbfaf6]'
                  : 'bg-white/80 text-stone-500 hover:text-stone-900'
              }`}
            >
              {idx === 0 ? '3x + 4y = 12' : '2x − 5y = 10'}
            </button>
          ))}
        </div>
      </div>

      {/* Fixed-Height Symbolic Morph Stage (Zero Layout Shift!) */}
      <div className="relative rounded-xl bg-[#fffefb] border border-stone-200/80 px-4 py-5 min-h-[146px] flex flex-col items-center justify-center gap-3 overflow-hidden">
        {/* Stage 0 -> 1 -> 2 animated equation */}
        <div className="h-[64px] flex items-center justify-center text-[24px] sm:text-[28px] text-[#1f242d]">
          {stage === 0 && (
            <div key={`s0-${caseIdx}`} className="animate-book-reveal">
              <Tex math={cur.step0} />
            </div>
          )}
          {stage === 1 && (
            <div key={`s1-${caseIdx}`} className="animate-book-scale">
              <Tex math={cur.step1} />
            </div>
          )}
          {stage === 2 && (
            <div key={`s2-${caseIdx}`} className="animate-book-scale text-indigo-800">
              <Tex math={cur.step2} />
            </div>
          )}
        </div>

        {/* Fixed-Height Stage Narrative Caption */}
        <div className="min-h-[28px] flex items-center justify-center text-center text-[14.5px] font-semibold">
          <FixedStatusBadge
            activeIndex={stage}
            variants={[
              {
                content: `① 觀察右邊常數 ${cur.C}：想讓右邊變成 1，兩邊要同除以 ${cur.C}`,
                toneClass: 'bg-amber-50 text-amber-900 border border-amber-200/80',
              },
              {
                content: `② 常數 ${cur.C} 滑進左邊兩項分母，右邊化為 1，準備上下約分！`,
                toneClass: 'bg-indigo-50 text-indigo-800 border border-indigo-200/80',
              },
              {
                content: `③ 約分完成！一眼讀出 x 截距 a = ${cur.aInt}、y 截距 b = ${cur.bInt}`,
                toneClass: 'bg-emerald-50 text-emerald-800 border border-emerald-200/80',
              },
            ]}
          />
        </div>
      </div>

      {/* Tactile Action Controls (Fixed-Width Grid Buttons — Zero Shift!) */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div {...cue(explored, 280)} className="flex items-center gap-1.5">
          {[0, 1, 2].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => {
                setStage(s as 0 | 1 | 2);
                if (s === 2) onCompletedMorph?.();
              }}
              className={`px-2.5 py-1 rounded-lg text-[12px] font-bold transition-colors cursor-pointer ${
                stage === s
                  ? 'bg-indigo-600 text-white'
                  : 'bg-stone-200/70 text-stone-600 hover:bg-stone-300/70'
              }`}
            >
              {s === 0 ? '① 原式' : s === 1 ? `② 同除 ${cur.C}` : '③ 約分得截距'}
            </button>
          ))}
        </div>

        <FixedToggleButton
          active={stage === 2}
          activeContent={
            <>
              <RotateCcw className="w-3.5 h-3.5" />
              重播變形
            </>
          }
          inactiveContent={
            <>
              <ArrowDown className="w-3.5 h-3.5" />
              {stage === 0 ? `把 ${cur.C} 拉進分母` : '約分看兩軸截距'}
            </>
          }
          onClick={handleAdvance}
          activeClass="px-4 py-1.5 rounded-full text-[13px] font-bold bg-stone-700 hover:bg-stone-800 text-white"
          inactiveClass="px-4 py-1.5 rounded-full text-[13px] font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm"
        />
      </div>
    </div>
  );
}

// ============================================================================
// FIGURE 3-14: Tap-on-Figure Intercept Exceptions (Beat 3)
// ============================================================================
interface TapLineDef {
  id: string;
  label: string;
  color: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  lx: number;
  ly: number;
  isTarget: boolean;
  reason: string;
}

const EXCEPTION_LINES: TapLineDef[] = [
  {
    id: 'origin',
    label: 'L₁：y = 2x',
    color: '#4338ca',
    x1: -1.6,
    y1: -3.2,
    x2: 2,
    y2: 4,
    lx: 2.35,
    ly: 3.35,
    isTarget: true,
    reason: 'L₁ 通過原點，a = b = 0，不能放在截距式分母！',
  },
  {
    id: 'normal',
    label: 'L₂：3x + 4y = 12',
    color: '#0284c7',
    x1: -1.4,
    y1: 4.05,
    x2: 5.1,
    y2: -0.825,
    lx: 3.45,
    ly: 0.72,
    isTarget: false,
    reason: 'L₂ 同時有非零截距 (4, 0) 與 (0, 3)，可以寫成截距式喔！',
  },
  {
    id: 'horiz',
    label: 'L₃：y = 2',
    color: '#d97706',
    x1: -4,
    y1: 2,
    x2: 5,
    y2: 2,
    lx: 3.65,
    ly: 2.42,
    isTarget: true,
    reason: 'L₃ 是水平線，與 x 軸平行永不相交，沒有 x 截距！',
  },
  {
    id: 'vert',
    label: 'L₄：x = −2',
    color: '#e11d48',
    x1: -2,
    y1: -2.2,
    x2: -2,
    y2: 4.1,
    lx: -2.95,
    ly: 3.15,
    isTarget: true,
    reason: 'L₄ 是鉛直線，與 y 軸平行永不相交，沒有 y 截距！',
  },
];

export function InterceptExceptionsFigure({
  foundIds,
  showVisualHint,
  onTapLine,
}: {
  foundIds: string[];
  showVisualHint?: boolean;
  onTapLine: (id: string, isTarget: boolean, reason: string) => void;
}) {
  const [hoverId, setHoverId] = useState<string | null>(null);
  const [wrongId, setWrongId] = useState<string | null>(null);

  const vbW = 450;
  const vbH = 295;
  const ox = 198;
  const oy = 194;
  const scale = 40;
  const w2x = (x: number) => ox + x * scale;
  const w2y = (y: number) => oy - y * scale;
  const foundSet = new Set(foundIds);

  return (
    <div>
      <svg viewBox={`0 0 ${vbW} ${vbH}`} className="w-full h-auto block select-none">
        <BookGrid ox={ox} oy={oy} scale={scale} vbW={vbW} vbH={vbH} xRange={[-4, 5]} yRange={[-2, 4]} />
        {EXCEPTION_LINES.map((ln) => {
          const isFound = foundSet.has(ln.id);
          const isHover = hoverId === ln.id;
          const isWrong = wrongId === ln.id;
          const shouldHint = Boolean(showVisualHint && ln.isTarget && !isFound);

          return (
            <g
              key={ln.id}
              className="cursor-pointer"
              onMouseEnter={() => setHoverId(ln.id)}
              onMouseLeave={() => setHoverId(null)}
              onClick={() => {
                if (isFound) return;
                if (!ln.isTarget) {
                  setWrongId(ln.id);
                  window.setTimeout(() => setWrongId(null), 500);
                }
                onTapLine(ln.id, ln.isTarget, ln.reason);
              }}
            >
              <line x1={w2x(ln.x1)} y1={w2y(ln.y1)} x2={w2x(ln.x2)} y2={w2y(ln.y2)} stroke="transparent" strokeWidth="24" />
              {(isHover || isFound || shouldHint) && (
                <line
                  x1={w2x(ln.x1)}
                  y1={w2y(ln.y1)}
                  x2={w2x(ln.x2)}
                  y2={w2y(ln.y2)}
                  stroke={isFound ? '#10b981' : ln.color}
                  strokeWidth={isFound ? 10 : 8}
                  strokeOpacity={0.22}
                  strokeLinecap="round"
                />
              )}
              <line
                x1={w2x(ln.x1)}
                y1={w2y(ln.y1)}
                x2={w2x(ln.x2)}
                y2={w2y(ln.y2)}
                stroke={isWrong ? '#ef4444' : isFound ? '#059669' : ln.color}
                strokeWidth={isFound || isHover ? 3.8 : 2.6}
                strokeDasharray={shouldHint ? '7 4' : undefined}
                strokeLinecap="round"
              />
              <text
                x={w2x(ln.lx)}
                y={w2y(ln.ly)}
                textAnchor="middle"
                fontSize="13"
                fontWeight="800"
                fill={isFound ? '#047857' : ln.color}
                paintOrder="stroke"
                stroke="#fbfaf6"
                strokeWidth="4.5"
              >
                {ln.label} {isFound ? '✓' : ''}
              </text>
            </g>
          );
        })}
      </svg>

      <FigureControlBar
        readout={
          <span className="text-[14.5px] font-semibold text-stone-600">
            已找齊 <b className="text-emerald-700 tabular-nums">{foundIds.length} / 3</b> 條無法寫成截距式的直線
          </span>
        }
      />
    </div>
  );
}

// ============================================================================
// FIGURE 3-15: General Form Unification + Normal Vector Easter Egg (Beat 4)
// ============================================================================
const GENERAL_CASES = [
  {
    id: 'oblique',
    btn: '斜直線',
    a: 3,
    b: 4,
    c: -12,
    eqTex: '3x + 4y - 12 = 0',
    slopeTex: 'm = -\\frac{3}{4}',
    p1: [-2, 4.5] as [number, number],
    p2: [6, -1.5] as [number, number],
    mid: [2, 1.5] as [number, number],
  },
  {
    id: 'horiz',
    btn: '水平線 (a=0)',
    a: 0,
    b: 1,
    c: -2,
    eqTex: '0x + 1y - 2 = 0',
    slopeTex: 'm = 0',
    p1: [-4, 2] as [number, number],
    p2: [5, 2] as [number, number],
    mid: [0.5, 2] as [number, number],
  },
  {
    id: 'vert',
    btn: '鉛直線 (b=0)',
    a: 1,
    b: 0,
    c: -2,
    eqTex: '1x + 0y - 2 = 0',
    slopeTex: 'm\\;\\text{無意義}',
    p1: [2, -2.5] as [number, number],
    p2: [2, 4.2] as [number, number],
    mid: [2, 1] as [number, number],
  },
];

export function GeneralFormNormalFigure({
  highlight,
  explored,
  onVertical,
}: {
  explored: boolean;
  onVertical: () => void;
  highlight?: string | null;
}) {
  const [idx, setIdx] = useState(0);
  const [showNormal, setShowNormal] = useState(false);
  const cur = GENERAL_CASES[idx];

  const vbW = 450;
  const vbH = 290;
  const ox = 185;
  const oy = 195;
  const scale = 40;
  const w2x = (x: number) => ox + x * scale;
  const w2y = (y: number) => oy - y * scale;

  const nLen = Math.hypot(cur.a, cur.b) || 1;
  const nx = cur.mid[0] + (cur.a / nLen) * 1.5;
  const ny = cur.mid[1] + (cur.b / nLen) * 1.5;
  const hlNormal = highlight === 'normal';

  return (
    <div>
      <svg viewBox={`0 0 ${vbW} ${vbH}`} className="w-full h-auto block select-none">
        <BookGrid ox={ox} oy={oy} scale={scale} vbW={vbW} vbH={vbH} xRange={[-4, 5]} yRange={[-2, 4]} />

        <line
          x1={w2x(cur.p1[0])}
          y1={w2y(cur.p1[1])}
          x2={w2x(cur.p2[0])}
          y2={w2y(cur.p2[1])}
          stroke="#4338ca"
          strokeWidth="3"
          strokeLinecap="round"
        />

        {(showNormal || hlNormal) && (
          <g>
            <line
              x1={w2x(cur.mid[0])}
              y1={w2y(cur.mid[1])}
              x2={w2x(nx)}
              y2={w2y(ny)}
              stroke="#e11d48"
              strokeWidth={hlNormal ? 4.2 : 3}
              strokeLinecap="round"
            />
            <circle cx={w2x(nx)} cy={w2y(ny)} r="4" fill="#e11d48" />
            <text
              x={w2x(nx) + 8}
              y={w2y(ny) - 4}
              fontSize="13.5"
              fontWeight="800"
              fill="#be123c"
              paintOrder="stroke"
              stroke="#fbfaf6"
              strokeWidth="4"
            >
              n = ({cur.a}, {cur.b}) ⊥ L
            </text>
          </g>
        )}
      </svg>

      <FigureControlBar
        readout={
          <>
            <FixedMathSlot minWidthClass="min-w-[160px] justify-center">
              <Tex math={cur.eqTex} />
            </FixedMathSlot>
            <FixedMathSlot minWidthClass="min-w-[95px] justify-center">
              <Tex math={cur.slopeTex} />
            </FixedMathSlot>
          </>
        }
        actions={
          <div className="flex items-center justify-center flex-wrap gap-1.5">
            {GENERAL_CASES.map((c, i) => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  setIdx(i);
                  if (c.id === 'vert') onVertical();
                }}
                className={`px-3 py-1 rounded-full text-[12.5px] font-bold transition-colors cursor-pointer ${
                  idx === i
                    ? 'bg-[#242933] text-[#fbfaf6]'
                    : 'bg-stone-100 text-stone-600 hover:bg-stone-200/70'
                }`}
              >
                {c.btn}
              </button>
            ))}
            <span {...cue(explored, 280)}>
            <FixedToggleButton
              active={showNormal}
              activeContent="隱藏法向量"
              inactiveContent="顯示法向量"
              onClick={() => setShowNormal((v) => !v)}
              activeClass="px-3 py-1 rounded-full text-[12.5px] font-bold bg-rose-100 text-rose-800"
              inactiveClass="px-3 py-1 rounded-full text-[12.5px] font-bold bg-stone-100 text-stone-600 hover:bg-rose-50 hover:text-rose-700"
            />
            </span>
          </div>
        }
      />
    </div>
  );
}
