import { FigureLayer, cue, useFigureEntrance } from '../components/FigureCues';
import { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { Frac, Var } from '../components/MathFormula';
import {
  FigureControlBar,
  FixedMathSlot,
  FixedStatusBadge,
  FixedToggleButton,
} from '../components/FigureControls';

function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x || 1;
}

function reduceRatio(num: number, den: number) {
  const n0 = Math.round(num);
  const d0 = Math.round(den);
  if (d0 === 0) return { undef: true as const, n: 0, d: 0 };
  let n = n0;
  let d = d0;
  if (d < 0) {
    n = -n;
    d = -d;
  }
  const g = gcd(n, d);
  return { undef: false as const, n: n / g, d: d / g };
}

function fmtSigned(v: number, digits = 2): string {
  if (Math.abs(v) < 1e-4) return '0';
  const sign = v < 0 ? '−' : '';
  const abs = Math.abs(v);
  if (Math.abs(abs - Math.round(abs)) < 1e-3) return `${sign}${Math.round(abs)}`;
  return `${sign}${abs.toFixed(digits)}`;
}

function FracView({
  n,
  d,
  colorClass = 'text-indigo-700',
}: {
  n: number;
  d: number;
  colorClass?: string;
}) {
  const neg = n < 0;
  const absN = Math.abs(n);
  if (d === 1) {
    return (
      <span className={`math-inline font-bold ${colorClass}`}>
        {neg ? '−' : ''}
        {absN}
      </span>
    );
  }
  return (
    <span className={`math-inline font-bold ${colorClass}`}>
      {neg ? '−' : ''}
      <Frac num={absN} den={d} />
    </span>
  );
}

/** Crisp textbook stacked fraction rendered directly inside SVG */
function SvgFrac({
  x,
  y,
  num,
  den,
  neg = false,
  color = '#272b33',
  size = 11.5,
}: {
  x: number;
  y: number;
  num: string | number;
  den: string | number;
  neg?: boolean;
  color?: string;
  size?: number;
}) {
  const barHalf = Math.max(8, Math.max(String(num).length, String(den).length) * (size * 0.34) + 3);
  const shift = neg ? 5 : 0;
  return (
    <g>
      {neg && (
        <text
          x={x - barHalf - 2}
          y={y + 4}
          textAnchor="end"
          fontSize={size + 1}
          fontWeight="700"
          fill={color}
          fontFamily="Georgia, serif"
        >
          −
        </text>
      )}
      <text
        x={x + shift}
        y={y - 3.5}
        textAnchor="middle"
        fontSize={size}
        fontWeight="700"
        fill={color}
        fontFamily="Georgia, serif"
      >
        {num}
      </text>
      <line
        x1={x + shift - barHalf}
        y1={y}
        x2={x + shift + barHalf}
        y2={y}
        stroke={color}
        strokeWidth="1.35"
      />
      <text
        x={x + shift}
        y={y + size + 0.5}
        textAnchor="middle"
        fontSize={size}
        fontWeight="700"
        fill={color}
        fontFamily="Georgia, serif"
      >
        {den}
      </text>
    </g>
  );
}

function clientToSvg(
  svg: SVGSVGElement,
  clientX: number,
  clientY: number,
  vbW: number,
  vbH: number
) {
  const rect = svg.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * vbW,
    y: ((clientY - rect.top) / rect.height) * vbH,
  };
}

/** Crisp SVG Rounded Pill Badge for unmistakable Prose <-> Figure Cross-Highlight */
type SvgPillTone = 'indigo' | 'amber' | 'emerald' | 'rose' | 'sky';
const SVG_PILL_COLORS: Record<
  SvgPillTone,
  { idleBg: string; idleStroke: string; idleText: string; activeBg: string; activeText: string }
> = {
  indigo: {
    idleBg: '#eef2ff',
    idleStroke: '#818cf8',
    idleText: '#3730a3',
    activeBg: '#4f46e5',
    activeText: '#ffffff',
  },
  amber: {
    idleBg: '#fef3c7',
    idleStroke: '#f59e0b',
    idleText: '#92400e',
    activeBg: '#d97706',
    activeText: '#ffffff',
  },
  emerald: {
    idleBg: '#d1fae5',
    idleStroke: '#10b981',
    idleText: '#065f46',
    activeBg: '#059669',
    activeText: '#ffffff',
  },
  rose: {
    idleBg: '#ffe4e6',
    idleStroke: '#fb7185',
    idleText: '#9f1239',
    activeBg: '#e11d48',
    activeText: '#ffffff',
  },
  sky: {
    idleBg: '#e0f2fe',
    idleStroke: '#38bdf8',
    idleText: '#075985',
    activeBg: '#0284c7',
    activeText: '#ffffff',
  },
};

function SvgPill({
  x,
  y,
  text,
  tone,
  active = false,
  width = 84,
  height = 27,
  onEnter,
  onLeave,
}: {
  x: number;
  y: number;
  text: string;
  tone: SvgPillTone;
  active?: boolean;
  width?: number;
  height?: number;
  onEnter?: () => void;
  onLeave?: () => void;
}) {
  const c = SVG_PILL_COLORS[tone];
  return (
    <g
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      className={onEnter ? 'cursor-pointer' : undefined}
      style={{ transition: 'transform 160ms ease' }}
    >
      <rect
        x={x - width / 2}
        y={y - height / 2}
        width={width}
        height={height}
        rx={height / 2}
        fill={active ? c.activeBg : c.idleBg}
        stroke={active ? c.activeBg : c.idleStroke}
        strokeWidth={active ? 2 : 1.3}
        style={{ transition: 'fill 160ms ease, stroke 160ms ease' }}
      />
      <text
        x={x}
        y={y + 4.8}
        textAnchor="middle"
        fontSize="13.5"
        fontWeight="800"
        fill={active ? c.activeText : c.idleText}
        style={{ transition: 'fill 160ms ease' }}
      >
        {text}
      </text>
    </g>
  );
}

/** Editorial Book-Paper Coordinate Grid */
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
      <polygon
        points={`${vbW - 8},${oy} ${vbW - 16},${oy - 4} ${vbW - 16},${oy + 4}`}
        fill="#9c978c"
      />
      <polygon points={`${ox},8 ${ox - 4},16 ${ox + 4},16`} fill="#9c978c" />
      <text
        x={vbW - 15}
        y={oy + 19}
        fontSize="15"
        fontStyle="italic"
        fontWeight="700"
        fill="#6d6960"
        fontFamily="Georgia, serif"
      >
        x
      </text>
      <text
        x={ox + 12}
        y={19}
        fontSize="15"
        fontStyle="italic"
        fontWeight="700"
        fill="#6d6960"
        fontFamily="Georgia, serif"
      >
        y
      </text>
      {xs.map(
        (x) =>
          x !== 0 && (
            <text
              key={`tx-${x}`}
              x={ox + x * scale}
              y={oy + 16}
              textAnchor="middle"
              fontSize="12"
              fontWeight="600"
              fill="#9e988e"
              fontFamily="Georgia, serif"
            >
              {x < 0 ? `−${Math.abs(x)}` : x}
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
              fill="#9e988e"
              fontFamily="Georgia, serif"
            >
              {y < 0 ? `−${Math.abs(y)}` : y}
            </text>
          )
      )}
      <text
        x={ox - 8}
        y={oy + 15}
        textAnchor="end"
        fontSize="12"
        fontStyle="italic"
        fontWeight="600"
        fill="#8b867c"
        fontFamily="Georgia, serif"
      >
        O
      </text>
    </g>
  );
}

/** Tactile Mathigon Breathing Drag Handle */
function DragHandle({
  cx,
  cy,
  color,
  haloColor,
  active,
  onDown,
  label,
  labelX,
  labelY,
  labelAnchor = 'middle',
}: {
  cx: number;
  cy: number;
  color: string;
  haloColor: string;
  active: boolean;
  onDown: (e: React.PointerEvent<SVGGElement>) => void;
  label?: string;
  labelX?: number;
  labelY?: number;
  labelAnchor?: 'start' | 'middle' | 'end';
}) {
  return (
    <g className="cursor-grab active:cursor-grabbing" onPointerDown={onDown}>
      <circle cx={cx} cy={cy} r="24" fill="transparent" />
      <circle
        cx={cx}
        cy={cy}
        r={active ? 18 : 15}
        fill={haloColor}
        className={active ? '' : 'svg-handle-halo'}
      />
      <circle
        cx={cx}
        cy={cy}
        r={active ? 9 : 7.8}
        fill="#fffefb"
        stroke={color}
        strokeWidth="3.2"
        style={{ transition: 'r 140ms ease' }}
      />
      <circle cx={cx} cy={cy} r="2.6" fill={color} />
      {label && (
        <text
          x={labelX ?? cx}
          y={labelY ?? cy - 17}
          textAnchor={labelAnchor}
          fontSize="14"
          fontWeight="800"
          fill={color}
        >
          {label}
        </text>
      )}
    </g>
  );
}

// ============================================================================
// FIGURE 1 (圖 3-1): Notice & Wonder — Comparing Ramp A (6, 2) vs Draggable Ramp B
// ============================================================================
export function RampCompareFigure({
  showCompareGuide,
  showReadout = true,
  allowDrag = true,
  goalReached,
  showVisualHint,
  demoSeq,
  highlight,
  onHighlight,
  onGoalReached,
}: {
  showCompareGuide: boolean;
  showReadout?: boolean;
  allowDrag?: boolean;
  goalReached: boolean;
  showVisualHint?: boolean;
  demoSeq?: number;
  highlight?: string | null;
  onHighlight?: (id: string | null) => void;
  onGoalReached: () => void;
}) {
  const { ref: svgRef, visible: comparing } = useFigureEntrance(allowDrag, showCompareGuide);
  // Ramp A is fixed: horizontal 6 m, vertical 2 m (ratio = 1/3)
  // Ramp B starts at horizontal 2 m, vertical 1 m (shorter height 1 < 2, yet STEEPER 1/2 > 1/3!)
  const [runB, setRunB] = useState(2);
  const [riseB, setRiseB] = useState(1);
  const [dragging, setDragging] = useState(false);

  // Smooth Tutor Auto-Demo glide to (3, 1) — same steepness 1/3 as Ramp A!
  useEffect(() => {
    if (!demoSeq) return;
    let raf = 0;
    const sRun = runB;
    const sRise = riseB;
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / 720);
      const ease = 1 - Math.pow(1 - p, 3);
      setRunB(sRun + (3 - sRun) * ease);
      setRiseB(sRise + (1 - sRise) * ease);
      if (p < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setRunB(3);
        setRiseB(1);
        onGoalReached();
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [demoSeq]);

  const vbW = 460;
  const vbH = 265;
  const ox = 44;
  const oy = 224;
  const sx = 39; // 1 m horizontal = 39 px (0..10 fits cleanly)
  const sy = 44; // 1 m vertical = 44 px (0..4.5 fits cleanly)

  const px = (x: number) => ox + x * sx;
  const py = (y: number) => oy - y * sy;

  const ax = 6;
  const ay = 2;

  const rB = reduceRatio(riseB, runB);
  const ratioB = riseB / Math.max(0.01, runB);
  const ratioA = ay / ax;
  const isOverlappingA = Math.abs(runB - ax) < 0.4 && Math.abs(riseB - ay) < 0.4;
  const isMatched = Math.abs(ratioB - ratioA) < 1e-3 && !isOverlappingA;

  const hlA = highlight === 'ramp-a';
  const hlB = highlight === 'ramp-b';
  const hlRatio = highlight === 'ratio';

  const onPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragging || !svgRef.current) return;
    const pt = clientToSvg(svgRef.current, e.clientX, e.clientY, vbW, vbH);
    const nx = Math.max(1, Math.min(9, Math.round((pt.x - ox) / sx)));
    const ny = Math.max(1, Math.min(4, Math.round((oy - pt.y) / sy)));
    setRunB(nx);
    setRiseB(ny);
    if (!goalReached && Math.abs(ny / nx - ratioA) < 1e-3 && nx !== ax) {
      onGoalReached();
    }
  };

  // Projected height of Ramp B if extended to horizontal run = 6 m (fair same-width comparison!)
  const projectedYAt6 = (riseB / runB) * 6;
  const angleA = (Math.atan2(ay, ax) * 180) / Math.PI;
  const angleB = (Math.atan2(riseB, runB) * 180) / Math.PI;

  return (
    <div className="select-none">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${vbW} ${vbH}`}
        className={`w-full h-auto overflow-visible ${allowDrag ? 'touch-none' : ''}`}
        onPointerMove={onPointerMove}
        onPointerUp={() => setDragging(false)}
        onPointerLeave={() => setDragging(false)}
      >
        {/* Clean blueprint grid (1 grid = 1 m) */}
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((x) => (
          <line
            key={`rx-${x}`}
            x1={px(x)}
            y1={24}
            x2={px(x)}
            y2={oy}
            stroke={x === 0 ? '#9c978c' : '#ebe6dc'}
            strokeWidth={x === 0 ? 1.5 : 0.9}
          />
        ))}
        {[0, 1, 2, 3, 4].map((y) => (
          <line
            key={`ry-${y}`}
            x1={ox}
            y1={py(y)}
            x2={px(10)}
            y2={py(y)}
            stroke={y === 0 ? '#9c978c' : '#ebe6dc'}
            strokeWidth={y === 0 ? 1.8 : 0.9}
          />
        ))}

        {/* Axis labels */}
        {[2, 4, 6, 8, 10].map((x) => (
          <text
            key={`lx-${x}`}
            x={px(x)}
            y={oy + 18}
            textAnchor="middle"
            fontSize="12"
            fontWeight="600"
            fill="#8f897f"
            fontFamily="Georgia, serif"
          >
            {x}m
          </text>
        ))}
        {[1, 2, 3, 4].map((y) => (
          <text
            key={`ly-${y}`}
            x={ox - 9}
            y={py(y) + 4.5}
            textAnchor="end"
            fontSize="12"
            fontWeight="600"
            fill="#8f897f"
            fontFamily="Georgia, serif"
          >
            {y}m
          </text>
        ))}
        <text x={ox - 8} y={oy + 17} textAnchor="end" fontSize="12" fontWeight="700" fill="#7c776e">
          起點
        </text>

        {/* Reference extension of Ramp A ray so students can feel equal steepness */}
        <line
          x1={px(0)}
          y1={py(0)}
          x2={px(9.6)}
          y2={py(3.2)}
          stroke="#6366f1"
          strokeWidth="1.4"
          strokeDasharray="5 5"
          opacity={comparing || isMatched ? 0.55 : 0.2}
        />

        {/* Ramp A (Fixed Indigo Blueprint: 6m run, 2m rise) */}
        <g
          onMouseEnter={() => onHighlight?.('ramp-a')}
          onMouseLeave={() => onHighlight?.(null)}
          className="cursor-pointer"
        >
          <polygon
            points={`${px(0)},${py(0)} ${px(ax)},${py(0)} ${px(ax)},${py(ay)}`}
            fill={hlA ? 'rgba(99,102,241,0.22)' : 'rgba(99,102,241,0.1)'}
            style={{ transition: 'fill 200ms ease' }}
          />
          <line
            x1={px(ax)}
            y1={py(0)}
            x2={px(ax)}
            y2={py(ay)}
            stroke="#4f46e5"
            strokeWidth={hlA || hlRatio ? 2.8 : 1.8}
            strokeDasharray="4 3"
          />
          <line
            x1={px(0)}
            y1={py(0)}
            x2={px(ax)}
            y2={py(ay)}
            stroke="#4338ca"
            strokeWidth={hlA ? 4.4 : 3.2}
            strokeLinecap="round"
            style={{ transition: 'stroke-width 200ms ease' }}
          />
          <circle cx={px(ax)} cy={py(ay)} r="5" fill="#4338ca" />
          <SvgPill
            x={px(ax) + 74}
            y={py(ay) + 20}
            width={136}
            height={26}
            tone="indigo"
            active={hlA}
            text="坡道 A (6m, 高 2m)"
          />
        </g>

        {/* Fair comparison guide: extend Ramp B ray to x = 6m (skip when already at x = 6m to avoid overlap!) */}
        <FigureLayer visible={comparing && !isMatched && !isOverlappingA && Math.abs(runB - 6) > 0.4 && projectedYAt6 <= 4.3}>
            <line
              x1={px(runB)}
              y1={py(riseB)}
              x2={px(6)}
              y2={py(projectedYAt6)}
              stroke="#d97706"
              strokeWidth="2"
              pathLength="1"
              className="draw-stroke"
              opacity="0.75"
            />
          <FigureLayer visible={comparing} delay={480}>
            <circle cx={px(6)} cy={py(projectedYAt6)} r="4" fill="#d97706" />
            <SvgPill
              x={px(6) + 76}
              y={py(projectedYAt6) - 14}
              width={142}
              height={26}
              tone="amber"
              active={hlRatio}
              text={`同走 6m → 爬 ${fmtSigned(projectedYAt6, 1)}m`}
            />
          </FigureLayer>
        </FigureLayer>

        {/* Target hints for matching steepness: (3, 1) and (9, 3) */}
        {showVisualHint && !goalReached && (
          <g>
            {[
              [3, 1],
              [9, 3],
            ].map(([tx, ty]) => (
              <g key={`hint-${tx}`}>
                <circle
                  cx={px(tx)}
                  cy={py(ty)}
                  r="13"
                  fill="rgba(16,185,129,0.16)"
                  stroke="#10b981"
                  strokeWidth="2"
                  strokeDasharray="4 3"
                  className="svg-target-pulse"
                />
                <text
                  x={px(tx)}
                  y={py(ty) - 17}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="800"
                  fill="#047857"
                >
                  ({tx}, {ty})
                </text>
              </g>
            ))}
          </g>
        )}

        {/* Ramp B (Draggable Amber / Emerald when matched!) */}
        <g
          onMouseEnter={() => onHighlight?.('ramp-b')}
          onMouseLeave={() => onHighlight?.(null)}
        >
          <polygon
            points={`${px(0)},${py(0)} ${px(runB)},${py(0)} ${px(runB)},${py(riseB)}`}
            fill={
              isMatched
                ? 'rgba(16,185,129,0.2)'
                : hlB
                  ? 'rgba(245,158,11,0.24)'
                  : 'rgba(245,158,11,0.12)'
            }
            style={{ transition: 'fill 200ms ease' }}
          />
          <line
            x1={px(runB)}
            y1={py(0)}
            x2={px(runB)}
            y2={py(riseB)}
            stroke={isMatched ? '#059669' : '#d97706'}
            strokeWidth={hlB || hlRatio ? 2.8 : 1.9}
            strokeDasharray="4 3"
          />
          <line
            x1={px(0)}
            y1={py(0)}
            x2={px(runB)}
            y2={py(riseB)}
            stroke={isMatched ? '#059669' : '#d97706'}
            strokeWidth={hlB || isMatched ? 4.4 : 3.4}
            strokeLinecap="round"
            style={{ transition: 'stroke 200ms ease, stroke-width 200ms ease' }}
          />
        </g>

        {/* Handle for Ramp B top (static dot before Beat 3; breathing drag handle once unlocked!) */}
        <FigureLayer visible={allowDrag}>
          <DragHandle
            cx={px(runB)}
            cy={py(riseB)}
            color={isMatched ? '#059669' : '#d97706'}
            haloColor={isMatched ? 'rgba(16,185,129,0.24)' : 'rgba(245,158,11,0.24)'}
            active={dragging}
            onDown={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
          />
        </FigureLayer>
        <FigureLayer visible={!allowDrag}>
          <circle cx={px(runB)} cy={py(riseB)} r="5.5" fill="#d97706" stroke="#fffefb" strokeWidth="2" />
        </FigureLayer>

        {/* Matching SvgPill for Ramp B so hovering "坡道 B" lights up vibrantly! */}
        <SvgPill
          x={Math.max(76, Math.min(vbW - 76, px(runB)))}
          y={py(riseB) - 24}
          width={136}
          height={26}
          tone={isMatched ? 'emerald' : 'amber'}
          active={hlB}
          text={`坡道 B (${Math.round(runB)}m, 高 ${Math.round(riseB)}m)`}
          onEnter={() => onHighlight?.('ramp-b')}
          onLeave={() => onHighlight?.(null)}
        />
      </svg>

      {/* Zero-Shift Two-Tier Comparison Readout (stays mounted as invisible placeholder in Beat 1 so revealing causes 0px shift!) */}
      <div {...cue(showReadout && comparing, 760)}>
        <FigureControlBar
          readout={
            <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-1.5 justify-items-center">
              <FixedMathSlot className="gap-1.5 justify-center">
                <span className="w-2.5 h-2.5 rounded-full bg-indigo-600 shrink-0" />
                <span className="font-semibold text-indigo-800">坡道 A</span>
                <span className="text-stone-400">=</span>
                <Frac num={2} den={6} />
                <span className="text-stone-400">=</span>
                <FracView n={1} d={3} colorClass="text-indigo-700" />
                <span className="text-[11.5px] text-stone-400 w-[44px] text-left">
                  ({angleA.toFixed(1)}°)
                </span>
              </FixedMathSlot>

              <FixedMathSlot className="gap-1.5 justify-center">
                <span
                  className={`w-2.5 h-2.5 rounded-full shrink-0 ${isMatched ? 'bg-emerald-600' : 'bg-amber-500'}`}
                />
                <span className={`font-semibold ${isMatched ? 'text-emerald-800' : 'text-amber-800'}`}>
                  坡道 B
                </span>
                <span className="text-stone-400">=</span>
                <Frac num={Math.round(riseB)} den={Math.round(runB)} />
                <span className="text-stone-400">=</span>
                <span className="inline-flex items-center justify-center min-w-[26px]">
                  {!rB.undef && (
                    <FracView
                      n={rB.n}
                      d={rB.d}
                      colorClass={isMatched ? 'text-emerald-700' : 'text-amber-700'}
                    />
                  )}
                </span>
                <span className="text-[11.5px] text-stone-400 w-[44px] text-left">
                  ({angleB.toFixed(1)}°)
                </span>
              </FixedMathSlot>
            </div>
          }
          actions={
            <FixedStatusBadge
              activeIndex={isMatched ? 0 : isOverlappingA ? 1 : ratioB > ratioA + 1e-3 ? 2 : 3}
              variants={[
                { content: '✓ 兩坡一樣陡！', toneClass: 'bg-emerald-100 text-emerald-800' },
                { content: '與 A 重疊（請換不同長度）', toneClass: 'bg-sky-100 text-sky-800' },
                { content: 'B 比 A 更陡', toneClass: 'bg-amber-100/90 text-amber-900' },
                { content: 'B 比 A 平緩', toneClass: 'bg-indigo-50 text-indigo-700' },
              ]}
            />
          }
        />
      </div>
    </div>
  );
}

// ============================================================================
// FIGURE 2 (圖 3-2): Similar Triangles & Three-Point Collinearity Discovery
// Fixed A(-2, -1), B(1, 1) (m_AB = 2/3) + Draggable C(x_C, y_C) -> snap to (4, 3)!
// ============================================================================
export function CollinearStairFigure({
  showPointC = true,
  collinearReached,
  showVisualHint,
  demoSeq,
  highlight,
  onHighlight,
  onCollinearReached,
}: {
  showPointC?: boolean;
  collinearReached: boolean;
  showVisualHint?: boolean;
  demoSeq?: number;
  highlight?: string | null;
  onHighlight?: (id: string | null) => void;
  onCollinearReached: () => void;
}) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [cx, setCx] = useState(4);
  const [cy, setCy] = useState(1);
  const [showUnitStep, setShowUnitStep] = useState(false);
  const [dragging, setDragging] = useState(false);

  // Smooth Tutor Auto-Demo glide of C to (4, 3)
  useEffect(() => {
    if (!demoSeq) return;
    let raf = 0;
    const sx = cx;
    const sy = cy;
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / 720);
      const ease = 1 - Math.pow(1 - p, 3);
      setCx(sx + (4 - sx) * ease);
      setCy(sy + (3 - sy) * ease);
      if (p < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setCx(4);
        setCy(3);
        onCollinearReached();
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [demoSeq]);

  const vbW = 460;
  const vbH = 290;
  const scale = 42;
  const ox = 174; // x in [-3, 6]
  const oy = 188; // y in [-2, 4]

  const px = (x: number) => ox + x * scale;
  const py = (y: number) => oy - y * scale;

  const ax = -2;
  const ay = -1;
  const bx = 1;
  const by = 1;

  const dxBC = Math.round(cx) - bx;
  const dyBC = Math.round(cy) - by;
  const rBC = reduceRatio(dyBC, dxBC);

  const isCollinear =
    dxBC !== 0 && Math.abs(dyBC * 3 - dxBC * 2) < 1e-3 && (Math.round(cx) !== ax || Math.round(cy) !== ay);

  const hlDx = highlight === 'dx';
  const hlDy = highlight === 'dy';
  const hlAB = highlight === 'stair-ab';
  const hlBC = highlight === 'stair-bc';

  const onPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragging || !svgRef.current) return;
    const pt = clientToSvg(svgRef.current, e.clientX, e.clientY, vbW, vbH);
    const nx = Math.max(-3, Math.min(6, Math.round((pt.x - ox) / scale)));
    const ny = Math.max(-2, Math.min(4, Math.round((oy - pt.y) / scale)));
    if (nx === bx && ny === by) return;
    if (nx === ax && ny === ay) return;
    setCx(nx);
    setCy(ny);
    if (!collinearReached && nx !== bx && (ny - by) * 3 === (nx - bx) * 2) {
      onCollinearReached();
    }
  };

  // Line AB extended across viewport: y = (2/3)(x - 1) + 1
  const lineABY = (x: number) => (2 / 3) * (x - 1) + 1;

  return (
    <div className="select-none">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${vbW} ${vbH}`}
        className="w-full h-auto touch-none overflow-visible"
        onPointerMove={onPointerMove}
        onPointerUp={() => setDragging(false)}
        onPointerLeave={() => setDragging(false)}
      >
        <BookGrid
          ox={ox}
          oy={oy}
          scale={scale}
          vbW={vbW}
          vbH={vbH}
          xRange={[-3, 6]}
          yRange={[-2, 4]}
        />

        {/* Extended dashed line of AB */}
        <line
          x1={px(-3.5)}
          y1={py(lineABY(-3.5))}
          x2={px(6.2)}
          y2={py(lineABY(6.2))}
          stroke={isCollinear ? '#059669' : '#6366f1'}
          strokeWidth={isCollinear ? 3.2 : 1.5}
          strokeDasharray={isCollinear ? undefined : '5 5'}
          opacity={isCollinear ? 0.92 : 0.4}
          style={{ transition: 'stroke 240ms ease, stroke-width 240ms ease' }}
        />

        {/* Optional Unit Step similar triangle (Δx=1, Δy=2/3) */}
        {showUnitStep && (
          <g className="animate-book-reveal">
            <polygon
              points={`${px(ax)},${py(ay)} ${px(ax + 1)},${py(ay)} ${px(ax + 1)},${py(ay + 2 / 3)}`}
              fill="rgba(14,165,233,0.22)"
              stroke="#0284c7"
              strokeWidth="1.6"
            />
            <text
              x={px(ax + 0.5)}
              y={py(ay) + 13}
              textAnchor="middle"
              fontSize="10"
              fontWeight="700"
              fill="#0369a1"
            >
              +1
            </text>
            <SvgFrac x={px(ax + 1) + 13} y={py(ay + 1 / 3)} num={2} den={3} color="#0369a1" size={10} />
          </g>
        )}

        {/* Staircase Triangle 1: A(-2, -1) -> B(1, 1) */}
        <g
          onMouseEnter={() => onHighlight?.('stair-ab')}
          onMouseLeave={() => onHighlight?.(null)}
        >
          <polygon
            points={`${px(ax)},${py(ay)} ${px(bx)},${py(ay)} ${px(bx)},${py(by)}`}
            fill={hlAB ? 'rgba(99,102,241,0.22)' : 'rgba(99,102,241,0.1)'}
            style={{ transition: 'fill 200ms ease' }}
          />
          <line
            x1={px(ax)}
            y1={py(ay)}
            x2={px(bx)}
            y2={py(ay)}
            stroke="#4f46e5"
            strokeWidth={hlDx || hlAB ? 3.2 : 2}
            strokeDasharray="4 3"
          />
          <line
            x1={px(bx)}
            y1={py(ay)}
            x2={px(bx)}
            y2={py(by)}
            stroke="#059669"
            strokeWidth={hlDy || hlAB ? 3.2 : 2}
            strokeDasharray="4 3"
          />
          <line
            x1={px(ax)}
            y1={py(ay)}
            x2={px(bx)}
            y2={py(by)}
            stroke={isCollinear ? '#059669' : '#4338ca'}
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <SvgPill
            x={(px(ax) + px(bx)) / 2}
            y={py(ay) + 21}
            width={82}
            height={26}
            tone="indigo"
            active={hlDx || hlAB}
            text="Δx = +3"
          />
          <SvgPill
            x={px(bx) + 46}
            y={py(-0.48)}
            width={82}
            height={26}
            tone="emerald"
            active={hlDy || hlAB}
            text="Δy = +2"
          />
        </g>

        {/* Staircase Triangle 2: B(1, 1) -> C(cx, cy) — revealed smoothly in Beat 9! */}
        {showPointC && (
          <g
            onMouseEnter={() => onHighlight?.('stair-bc')}
            onMouseLeave={() => onHighlight?.(null)}
            className="animate-book-reveal"
          >
            <polygon
              points={`${px(bx)},${py(by)} ${px(cx)},${py(by)} ${px(cx)},${py(cy)}`}
              fill={
                isCollinear
                  ? 'rgba(16,185,129,0.2)'
                  : hlBC
                    ? 'rgba(225,29,72,0.18)'
                    : 'rgba(225,29,72,0.09)'
              }
              style={{ transition: 'fill 200ms ease' }}
            />
            <line
              x1={px(bx)}
              y1={py(by)}
              x2={px(cx)}
              y2={py(by)}
              stroke={isCollinear ? '#059669' : '#e11d48'}
              strokeWidth={hlDx || hlBC ? 3 : 1.9}
              strokeDasharray="4 3"
            />
            <line
              x1={px(cx)}
              y1={py(by)}
              x2={px(cx)}
              y2={py(cy)}
              stroke={isCollinear ? '#059669' : '#e11d48'}
              strokeWidth={hlDy || hlBC ? 3 : 1.9}
              strokeDasharray="4 3"
            />
            <line
              x1={px(bx)}
              y1={py(by)}
              x2={px(cx)}
              y2={py(cy)}
              stroke={isCollinear ? '#059669' : '#e11d48'}
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            {Math.abs(cx - bx) >= 1 && (
              <SvgPill
                x={(px(bx) + px(cx)) / 2}
                y={cy >= by ? py(by) + 22 : py(by) - 18}
                width={82}
                height={26}
                tone={isCollinear ? 'emerald' : 'rose'}
                active={hlDx || hlBC}
                text={`Δx = ${dxBC >= 0 ? `+${dxBC}` : `−${Math.abs(dxBC)}`}`}
              />
            )}
            {Math.abs(cy - by) >= 1 && (
              <SvgPill
                x={cx >= bx ? px(cx) + 46 : px(cx) - 46}
                y={(py(by) + py(cy)) / 2}
                width={82}
                height={26}
                tone={isCollinear ? 'emerald' : 'rose'}
                active={hlDy || hlBC}
                text={`Δy = ${dyBC >= 0 ? `+${dyBC}` : `−${Math.abs(dyBC)}`}`}
              />
            )}
          </g>
        )}

        {/* Visual Hint pulsing ring at C(4, 3) */}
        {showPointC && showVisualHint && !collinearReached && (
          <g>
            <circle
              cx={px(4)}
              cy={py(3)}
              r="14"
              fill="rgba(16,185,129,0.16)"
              stroke="#10b981"
              strokeWidth="2"
              strokeDasharray="4 3"
              className="svg-target-pulse"
            />
            <text
              x={px(4)}
              y={py(3) - 18}
              textAnchor="middle"
              fontSize="11"
              fontWeight="800"
              fill="#047857"
            >
              目標 (4, 3)
            </text>
          </g>
        )}

        {/* Fixed Points A & B */}
        <circle cx={px(ax)} cy={py(ay)} r="5.5" fill="#4338ca" stroke="#fffefb" strokeWidth="2" />
        <text x={px(ax) - 7} y={py(ay) - 11} textAnchor="end" fontSize="13.5" fontWeight="800" fill="#3730a3">
          A(−2, −1)
        </text>
        <circle cx={px(bx)} cy={py(by)} r="5.5" fill="#4338ca" stroke="#fffefb" strokeWidth="2" />
        <text x={px(bx) - 7} y={py(by) - 12} textAnchor="end" fontSize="13.5" fontWeight="800" fill="#3730a3">
          B(1, 1)
        </text>

        {/* Draggable Point C (only when showPointC is enabled) */}
        {showPointC && (
          <DragHandle
            cx={px(cx)}
            cy={py(cy)}
            color={isCollinear ? '#059669' : '#e11d48'}
            haloColor={isCollinear ? 'rgba(16,185,129,0.24)' : 'rgba(225,29,72,0.22)'}
            active={dragging}
            onDown={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            label={`C(${Math.round(cx) < 0 ? `−${Math.abs(Math.round(cx))}` : Math.round(cx)}, ${
              Math.round(cy) < 0 ? `−${Math.abs(Math.round(cy))}` : Math.round(cy)
            })`}
            labelX={px(cx)}
            labelY={py(cy) - 16}
            labelAnchor={cx >= 5 ? 'end' : 'middle'}
          />
        )}
      </svg>

      {/* Zero-Shift Two-Tier Live Slope Readout + Fixed-Width Unit-Step Toggle */}
      <FigureControlBar
        readout={
          <>
            <FixedMathSlot className="gap-1">
              <Var sub="AB">m</Var> = <FracView n={2} d={3} colorClass="text-indigo-700" />
            </FixedMathSlot>
            {showPointC && (
              <>
                <span className="text-stone-300">|</span>
                <FixedMathSlot minWidthClass="min-w-[92px]" className="gap-1">
                  <Var sub="BC">m</Var> ={' '}
                  <span className="inline-flex items-center justify-start min-w-[44px]">
                    {rBC.undef ? (
                      <span className="font-bold text-rose-700">不存在</span>
                    ) : (
                      <FracView
                        n={rBC.n}
                        d={rBC.d}
                        colorClass={isCollinear ? 'text-emerald-700' : 'text-rose-700'}
                      />
                    )}
                  </span>
                </FixedMathSlot>
              </>
            )}
          </>
        }
        actions={
          <>
            {showPointC && (
              <FixedStatusBadge
                activeIndex={isCollinear ? 0 : 1}
                variants={[
                  { content: '✓ 三點共線！', toneClass: 'bg-emerald-100 text-emerald-800' },
                  { content: '尚未共線（有折角）', toneClass: 'bg-rose-50 text-rose-700' },
                ]}
              />
            )}
            <FixedToggleButton
              active={showUnitStep}
              onClick={() => setShowUnitStep((v) => !v)}
              activeContent="隱藏單位階梯"
              inactiveContent="疊上單位階梯 (Δx = 1)"
              className="px-3 py-1 rounded-lg text-[11.5px] font-bold border"
              activeClass="bg-sky-600 text-white border-sky-600"
              inactiveClass="bg-[#fffefb] text-stone-600 border-stone-300/80 hover:border-sky-400 hover:text-sky-700"
            />
          </>
        }
      />
    </div>
  );
}

// ============================================================================
// FIGURE 3 (圖 3-3): The Slope Compass & Vertical Cliff (0 -> +∞ | −∞)
// Syncs seamlessly with inline angle scrubber!
// ============================================================================
export function SlopeExtremeDialFigure({
  angleDeg,
  onAngleChange,
  onHitVertical,
  demoSeq,
  highlight,
}: {
  angleDeg: number;
  onAngleChange: (deg: number) => void;
  onHitVertical?: () => void;
  demoSeq?: number;
  highlight?: string | null;
}) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [dragging, setDragging] = useState(false);
  const animRafRef = useRef<number | null>(null);
  const curAngleRef = useRef(angleDeg);
  curAngleRef.current = angleDeg;

  const cancelAnim = () => {
    if (animRafRef.current !== null) {
      cancelAnimationFrame(animRafRef.current);
      animRafRef.current = null;
    }
  };

  /** Smooth cubic-out rotation to target angle (slows gently when crossing 90°!) */
  const animateToAngle = (targetDeg: number, triggerVertCb = false) => {
    cancelAnim();
    const startDeg = curAngleRef.current;
    const diff = targetDeg - startDeg;
    if (Math.abs(diff) < 0.5) {
      onAngleChange(targetDeg);
      if (triggerVertCb || targetDeg === 90) onHitVertical?.();
      return;
    }
    const crosses90 = (startDeg - 90) * (targetDeg - 90) <= 0;
    const dur = crosses90 ? 680 : Math.max(360, Math.min(620, Math.abs(diff) * 5.5));
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / dur);
      const ease = 1 - Math.pow(1 - p, 3);
      const val = Math.round(startDeg + diff * ease);
      onAngleChange(val);
      if (p < 1) {
        animRafRef.current = requestAnimationFrame(tick);
      } else {
        animRafRef.current = null;
        onAngleChange(targetDeg);
        if (triggerVertCb || targetDeg === 90) onHitVertical?.();
      }
    };
    animRafRef.current = requestAnimationFrame(tick);
  };

  useEffect(() => () => cancelAnim(), []);

  // Smooth Tutor Auto-Demo sweep to 90°
  useEffect(() => {
    if (!demoSeq) return;
    animateToAngle(90, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [demoSeq]);

  const vbW = 440;
  const vbH = 290;
  const ox = 220;
  const oy = 152;
  const scale = 34;
  const R = 3; // circle radius in coordinate units

  const rad = (angleDeg * Math.PI) / 180;
  const isVertical = Math.abs(angleDeg - 90) < 0.5;
  const isHorizontal = Math.abs(angleDeg) < 0.5 || Math.abs(angleDeg - 180) < 0.5;

  const dx = isVertical ? 0 : R * Math.cos(rad);
  const dy = isHorizontal ? 0 : R * Math.sin(rad);
  const slope = isVertical ? null : isHorizontal ? 0 : Math.tan(rad);

  const hx = ox + dx * scale;
  const hy = oy - dy * scale;

  const lineColor = isVertical
    ? '#e11d48'
    : isHorizontal
      ? '#0284c7'
      : (slope ?? 0) > 0
        ? '#4f46e5'
        : '#d97706';

  const onPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragging || !svgRef.current) return;
    const pt = clientToSvg(svgRef.current, e.clientX, e.clientY, vbW, vbH);
    let deg = (Math.atan2(oy - pt.y, pt.x - ox) * 180) / Math.PI;
    if (deg < 0) deg += 180;
    deg = Math.max(0, Math.min(179, Math.round(deg)));
    // Soft magnetic snap to exact 0° and 90°
    if (Math.abs(deg - 90) <= 2) deg = 90;
    if (deg <= 2 || deg >= 178) deg = 0;
    onAngleChange(deg);
    if (deg === 90) onHitVertical?.();
  };

  // Line endpoints extended well past circle
  const ext = 132;
  const lx1 = ox - Math.cos(rad) * ext;
  const ly1 = oy + Math.sin(rad) * ext;
  const lx2 = ox + Math.cos(rad) * ext;
  const ly2 = oy - Math.sin(rad) * ext;

  // Angle arc path
  const arcR = 30;
  const arcEndX = ox + Math.cos(rad) * arcR;
  const arcEndY = oy - Math.sin(rad) * arcR;

  const presets = [
    { label: '水平 0°', deg: 0 },
    { label: '45°', deg: 45 },
    { label: '逼近 88°', deg: 88 },
    { label: '鉛直 90°', deg: 90 },
    { label: '翻過 92°', deg: 92 },
    { label: '135°', deg: 135 },
  ];

  const hlZero = highlight === 'horiz';
  const hlVert = highlight === 'vert';

  return (
    <div className="select-none">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${vbW} ${vbH}`}
        className="w-full h-auto touch-none overflow-visible"
        onPointerMove={onPointerMove}
        onPointerUp={() => setDragging(false)}
        onPointerLeave={() => setDragging(false)}
      >
        <BookGrid
          ox={ox}
          oy={oy}
          scale={scale}
          vbW={vbW}
          vbH={vbH}
          xRange={[-5, 5]}
          yRange={[-3, 3]}
        />

        {/* Subtle guiding compass circle */}
        <circle
          cx={ox}
          cy={oy}
          r={R * scale}
          fill="none"
          stroke="#d6d0c4"
          strokeWidth="1.2"
          strokeDasharray="4 4"
        />

        {/* Highlight glows + SvgPills when hovering CrossPills */}
        {hlZero && (
          <g>
            <line
              x1={ox - 150}
              y1={oy}
              x2={ox + 150}
              y2={oy}
              stroke="#0284c7"
              strokeWidth="7"
              opacity="0.22"
              strokeLinecap="round"
            />
            <SvgPill x={ox + 104} y={oy - 18} width={96} height={23} tone="sky" active text="水平線 m = 0" />
          </g>
        )}
        {hlVert && (
          <g>
            <line
              x1={ox}
              y1={oy - 125}
              x2={ox}
              y2={oy + 125}
              stroke="#e11d48"
              strokeWidth="7"
              opacity="0.22"
              strokeLinecap="round"
            />
            <SvgPill x={ox + 74} y={oy - 92} width={104} height={23} tone="rose" active text="鉛直線 Δx = 0" />
          </g>
        )}

        {/* Right triangle projections Δx and Δy */}
        {!isVertical && !isHorizontal && (
          <g>
            <polygon
              points={`${ox},${oy} ${hx},${oy} ${hx},${hy}`}
              fill={(slope ?? 0) > 0 ? 'rgba(79,70,229,0.12)' : 'rgba(217,119,6,0.12)'}
            />
            <line
              x1={ox}
              y1={oy}
              x2={hx}
              y2={oy}
              stroke="#4f46e5"
              strokeWidth="2.2"
              strokeDasharray="4 3"
            />
            <line
              x1={hx}
              y1={oy}
              x2={hx}
              y2={hy}
              stroke="#059669"
              strokeWidth="2.2"
              strokeDasharray="4 3"
            />
          </g>
        )}

        {/* Inclination angle θ arc */}
        {angleDeg > 2 && (
          <path
            d={`M ${ox + arcR},${oy} A ${arcR},${arcR} 0 0,0 ${arcEndX},${arcEndY}`}
            fill="none"
            stroke={lineColor}
            strokeWidth="2"
            opacity="0.7"
          />
        )}
        {angleDeg >= 10 && (
          <text
            x={ox + Math.cos(rad / 2) * (arcR + 14)}
            y={oy - Math.sin(rad / 2) * (arcR + 14) + 4}
            textAnchor="middle"
            fontSize="11.5"
            fontStyle="italic"
            fontWeight="700"
            fill={lineColor}
            fontFamily="Georgia, serif"
          >
            {angleDeg}°
          </text>
        )}

        {/* Rotatable Line */}
        <line
          x1={lx1}
          y1={ly1}
          x2={lx2}
          y2={ly2}
          stroke={lineColor}
          strokeWidth="3.4"
          strokeLinecap="round"
        />

        {/* Origin anchor */}
        <circle cx={ox} cy={oy} r="4.5" fill="#272b33" stroke="#fffefb" strokeWidth="2" />

        {/* Vertical Danger Callout */}
        {isVertical && (
          <g className="animate-book-reveal">
            <rect
              x={ox + 12}
              y={oy - 64}
              width="126"
              height="36"
              rx="8"
              fill="#fff1f2"
              stroke="#fda4af"
              strokeWidth="1.2"
            />
            <text x={ox + 75} y={oy - 48} textAnchor="middle" fontSize="11" fontWeight="800" fill="#be123c">
              Δx = 0（禁止除以 0）
            </text>
            <text x={ox + 75} y={oy - 34} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#e11d48">
              斜率不存在！
            </text>
          </g>
        )}

        {/* Drag handle on circle rim */}
        <DragHandle
          cx={hx}
          cy={hy}
          color={lineColor}
          haloColor={
            isVertical
              ? 'rgba(225,29,72,0.25)'
              : isHorizontal
                ? 'rgba(2,132,199,0.24)'
                : 'rgba(79,70,229,0.22)'
          }
          active={dragging}
          onDown={(e) => {
            e.preventDefault();
            cancelAnim();
            setDragging(true);
          }}
        />
      </svg>

      {/* Zero-Shift Stacked Live Fraction Readout + Preset Jump Strip */}
      <FigureControlBar
        readout={
          <>
            <FixedMathSlot className="gap-1">
              <Var>θ</Var> = <b className="inline-block w-[40px] text-right">{angleDeg}°</b>
            </FixedMathSlot>
            <span className="text-stone-300">|</span>
            <FixedMathSlot className="gap-1.5">
              <Var>m</Var> ={' '}
              <Frac
                num={<span className="inline-block min-w-[44px] text-emerald-700">{fmtSigned(dy, 2)}</span>}
                den={
                  <span
                    className={`inline-block min-w-[44px] ${
                      isVertical ? 'text-rose-600 font-black' : 'text-indigo-700'
                    }`}
                  >
                    {fmtSigned(dx, 2)}
                  </span>
                }
              />{' '}
              ={' '}
              <span
                className={`inline-block w-[78px] text-left font-black ${
                  isVertical
                    ? 'text-rose-600'
                    : isHorizontal
                      ? 'text-sky-700'
                      : (slope ?? 0) > 0
                        ? 'text-indigo-700'
                        : 'text-amber-700'
                }`}
              >
                {isVertical ? '無意義' : isHorizontal ? '0' : fmtSigned(slope ?? 0, 2)}
              </span>
            </FixedMathSlot>
          </>
        }
        actions={
          <div className="flex items-center justify-center flex-wrap gap-1.5">
            {presets.map((p) => {
              const active = Math.abs(angleDeg - p.deg) < 0.5;
              return (
                <button
                  key={p.deg}
                  type="button"
                  onClick={() => {
                    animateToAngle(p.deg, p.deg === 90);
                  }}
                  className={`px-2.5 py-1 rounded-full text-[11.5px] font-bold border transition-colors whitespace-nowrap ${
                    active
                      ? p.deg === 90
                        ? 'bg-rose-600 text-white border-rose-600 shadow-sm'
                        : 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                      : 'bg-[#fffefb] text-stone-600 border-stone-200 hover:border-indigo-400 hover:text-indigo-700'
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
          </div>
        }
      />
    </div>
  );
}

// ============================================================================
// FIGURE 4 (圖 3-4): Taiwan Depth Centerpiece — Rotating Line Through P(0,-1)
// Across Segment AB (A(-2,3), B(3,2)) + Synchronized Live Slope Number Line!
//   m_PA = -2 (theta = 116.565 deg), m_PB = 1 (theta = 45 deg)
//   Crossing vertical (x = 0) splits slope into: m >= 1 OR m <= -2!
// ============================================================================
export function RotatingLineSweepFigure({
  demoSeq,
  highlight,
  onCrossVertical,
  onSweepDone,
}: {
  demoSeq?: number;
  highlight?: string | null;
  onCrossVertical?: () => void;
  onSweepDone?: () => void;
}) {
  const { ref: svgRef, visible: entered } = useFigureEntrance(false, !!demoSeq);
  // Angle theta in [0, 180) measured from +x axis at pivot P(0, -1)
  const [theta, setTheta] = useState(45); // starts right on PB (m = 1)
  const [dragging, setDragging] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [sweptPos, setSweptPos] = useState(false); // witnessed m >= 1 side
  const [sweptNeg, setSweptNeg] = useState(false); // witnessed m <= -2 side
  const [crossedFlash, setCrossedFlash] = useState(false);

  const THETA_PB = 45;
  const THETA_PA = (Math.atan2(4, -2) * 180) / Math.PI; // ~116.565 deg

  // Auto-play smooth sweep animation across AB whenever demoSeq triggers or user clicks Play
  useEffect(() => {
    if (demoSeq && entered) setPlaying(true);
  }, [demoSeq, entered]);

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    const t0 = performance.now();
    const dur = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 3400; // deliberate, readable pace across vertical!
    let firedCross = false;
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / dur);
      // Ease smoothly from 45° -> 116.565° with slight slow-down near 90° so the cliff jump is unmistakable!
      const ang = THETA_PB + (THETA_PA - THETA_PB) * p;
      setTheta(ang);
      if (ang < 89.5) setSweptPos(true);
      if (ang >= 89.5 && !firedCross) {
        firedCross = true;
        setCrossedFlash(true);
        onCrossVertical?.();
        window.setTimeout(() => setCrossedFlash(false), 900);
      }
      if (ang > 90.5) setSweptNeg(true);
      if (p < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setTheta(THETA_PA);
        setSweptPos(true);
        setSweptNeg(true);
        setPlaying(false);
        onSweepDone?.();
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing]);

  const vbW = 540;
  const vbH = 404;
  const scale = 42;
  const ox = 232; // x in [-4, 6]
  const oy = 205; // y in [-2, 4]

  const px = (x: number) => ox + x * scale;
  const py = (y: number) => oy - y * scale;

  const P = { x: 0, y: -1 };
  const A = { x: -2, y: 3 };
  const B = { x: 3, y: 2 };

  const rad = (theta * Math.PI) / 180;
  const isVertical = Math.abs(theta - 90) < 0.7;
  const isHorizontal = Math.abs(theta) < 0.7 || Math.abs(theta - 180) < 0.7;
  const m = isVertical ? null : isHorizontal ? 0 : Math.tan(rad);

  // Check if line through P at angle theta hits segment AB (theta in [45, 116.565])
  const hitsSegment = theta >= THETA_PB - 0.6 && theta <= THETA_PA + 0.6;

  // Exact intersection Q with line AB: x + 5y = 13, P + t*(cos, sin)
  let Q: { x: number; y: number } | null = null;
  if (hitsSegment) {
    const denom = Math.cos(rad) + 5 * Math.sin(rad);
    if (Math.abs(denom) > 1e-4) {
      const t = 18 / denom;
      Q = { x: P.x + t * Math.cos(rad), y: P.y + t * Math.sin(rad) };
    }
  }

  // Handle on arc radius 2.6 around P
  const handleR = 2.55;
  const hx = px(P.x + handleR * Math.cos(rad));
  const hy = py(P.y + handleR * Math.sin(rad));

  // Extended line L endpoints
  const ext = 220;
  const lx1 = px(P.x) - Math.cos(rad) * ext;
  const ly1 = py(P.y) + Math.sin(rad) * ext;
  const lx2 = px(P.x) + Math.cos(rad) * ext;
  const ly2 = py(P.y) - Math.sin(rad) * ext;

  const onPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragging || !svgRef.current) return;
    setPlaying(false);
    const pt = clientToSvg(svgRef.current, e.clientX, e.clientY, vbW, vbH);
    let deg = (Math.atan2(py(P.y) - pt.y, pt.x - px(P.x)) * 180) / Math.PI;
    if (deg < 0) deg += 180;
    deg = Math.max(0, Math.min(179, deg));
    if (Math.abs(deg - 90) <= 1.2) deg = 90;
    if (Math.abs(deg - THETA_PB) <= 1.5) deg = THETA_PB;
    if (Math.abs(deg - THETA_PA) <= 1.5) deg = THETA_PA;
    setTheta(deg);
    if (deg >= THETA_PB - 0.6 && deg < 89.3) setSweptPos(true);
    if (deg > 90.7 && deg <= THETA_PA + 0.6) setSweptNeg(true);
    if (Math.abs(deg - 90) <= 1.2) {
      setCrossedFlash(true);
      onCrossVertical?.();
      window.setTimeout(() => setCrossedFlash(false), 700);
    }
  };

  // --- Bottom Synchronized Slope Number Line Mapping ---
  // Map m in (-∞, +∞) smoothly onto [nlLeft, nlRight] via non-linear compression beyond ±5
  const nlY = 360;
  const nlLeft = 56;
  const nlRight = 484;
  const nlMid = (nlLeft + nlRight) / 2; // m = 0

  const slopeToNlX = (val: number) => {
    // Linear in [-4, 4], smoothly asymptotic toward ends for large |m| so +∞ and -∞ stay visible!
    const halfW = (nlRight - nlLeft) / 2;
    const clamped = Math.max(-60, Math.min(60, val));
    if (Math.abs(clamped) <= 3.5) {
      return nlMid + (clamped / 5.2) * halfW;
    }
    const sign = clamped > 0 ? 1 : -1;
    const base = (3.5 / 5.2) * halfW;
    const extra = halfW - base - 10;
    const t = Math.atan((Math.abs(clamped) - 3.5) / 5) / (Math.PI / 2);
    return nlMid + sign * (base + t * extra);
  };

  const xMNeg2 = slopeToNlX(-2);
  const xM0 = slopeToNlX(0);
  const xM1 = slopeToNlX(1);
  const curNlX = m === null ? null : slopeToNlX(m);

  const hlPA = highlight === 'pa';
  const hlPB = highlight === 'pb';
  const hlVert = highlight === 'vert-jump';
  const hlZero = highlight === 'test-zero';

  return (
    <div className="select-none">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${vbW} ${vbH}`}
        className="w-full h-auto touch-none overflow-visible"
        onPointerMove={onPointerMove}
        onPointerUp={() => setDragging(false)}
        onPointerLeave={() => setDragging(false)}
      >
        <defs>
          <clipPath id="sweep-plane-clip">
            <rect x="4" y="6" width={vbW - 8} height="274" rx="8" />
          </clipPath>
        </defs>

        {/* Top Coordinate Plane */}
        <g clipPath="url(#sweep-plane-clip)">
          <BookGrid
            ox={ox}
            oy={oy}
            scale={scale}
            vbW={vbW}
            vbH={280}
            xRange={[-5, 6]}
            yRange={[-1, 4]}
          />

          {/* Shaded valid sweep triangle P-A-B */}
          <polygon
            points={`${px(P.x)},${py(P.y)} ${px(A.x)},${py(A.y)} ${px(B.x)},${py(B.y)}`}
            fill="rgba(16,185,129,0.09)"
          />

          {/* Vertical line x = 0 highlight when crossing */}
          <line
            x1={px(0)}
            y1={14}
            x2={px(0)}
            y2={276}
            stroke={isVertical || crossedFlash || hlVert ? '#e11d48' : '#cbd5e1'}
            strokeWidth={isVertical || crossedFlash || hlVert ? 2.6 : 1.1}
            strokeDasharray="5 4"
            opacity={isVertical || crossedFlash || hlVert ? 0.9 : 0.45}
          />

          {/* Optional m = 0 horizontal sanity-check line through P(0, -1) */}
          {(hlZero || isHorizontal) && (
            <line
              x1={18}
              y1={py(P.y)}
              x2={vbW - 18}
              y2={py(P.y)}
              stroke="#0284c7"
              strokeWidth="2.6"
              strokeDasharray="6 4"
            />
          )}

          {/* Boundary ray PA (m = -2) */}
          <line
            x1={px(P.x) + (px(P.x) - px(A.x)) * 0.4}
            y1={py(P.y) + (py(P.y) - py(A.y)) * 0.4}
            x2={px(A.x) + (px(A.x) - px(P.x)) * 0.45}
            y2={py(A.y) + (py(A.y) - py(P.y)) * 0.45}
            stroke="#be123c"
            strokeWidth={hlPA ? 3 : 1.6}
            strokeDasharray="5 4"
            opacity={hlPA ? 0.95 : 0.55}
          />

          {/* Boundary ray PB (m = 1) */}
          <line
            x1={px(P.x) + (px(P.x) - px(B.x)) * 0.4}
            y1={py(P.y) + (py(P.y) - py(B.y)) * 0.4}
            x2={px(B.x) + (px(B.x) - px(P.x)) * 0.45}
            y2={py(B.y) + (py(B.y) - py(P.y)) * 0.45}
            stroke="#0f766e"
            strokeWidth={hlPB ? 3 : 1.6}
            strokeDasharray="5 4"
            opacity={hlPB ? 0.95 : 0.55}
          />

          {/* Rotating Line L through P(0, -1) */}
          <line
            x1={lx1}
            y1={ly1}
            x2={lx2}
            y2={ly2}
            stroke={isVertical ? '#e11d48' : hitsSegment ? '#059669' : '#94a3b8'}
            strokeWidth={hitsSegment ? 3.2 : 2.2}
            strokeDasharray={hitsSegment ? undefined : '6 5'}
            strokeLinecap="round"
          />

          {/* Target Segment AB */}
          <line
            x1={px(A.x)}
            y1={py(A.y)}
            x2={px(B.x)}
            y2={py(B.y)}
            stroke="#d97706"
            strokeWidth="4.4"
            strokeLinecap="round"
          />

          {/* Fixed endpoints A, B, and Pivot P */}
          <circle cx={px(A.x)} cy={py(A.y)} r="5.5" fill="#d97706" stroke="#fffefb" strokeWidth="2" />
          <text x={px(A.x) - 10} y={py(A.y) - 7} textAnchor="end" fontSize="13.5" fontWeight="800" fill="#b45309">
            A(−2, 3)
          </text>
          <SvgPill x={px(A.x) - 42} y={py(A.y) + 18} width={66} height={24} tone="rose" active={hlPA} text="m = −2" />

          <circle cx={px(B.x)} cy={py(B.y)} r="5.5" fill="#d97706" stroke="#fffefb" strokeWidth="2" />
          <text x={px(B.x) + 10} y={py(B.y) - 7} textAnchor="start" fontSize="13.5" fontWeight="800" fill="#b45309">
            B(3, 2)
          </text>
          <SvgPill x={px(B.x) + 42} y={py(B.y) + 18} width={58} height={24} tone="emerald" active={hlPB} text="m = 1" />

          {/* Intersection dot Q on AB */}
          {Q && (
            <circle
              cx={px(Q.x)}
              cy={py(Q.y)}
              r="6"
              fill={isVertical ? '#e11d48' : '#10b981'}
              stroke="#fffefb"
              strokeWidth="2.2"
            />
          )}

          {/* Fixed Pivot P(0, -1) */}
          <circle cx={px(P.x)} cy={py(P.y)} r="6" fill="#4338ca" stroke="#fffefb" strokeWidth="2.2" />
          <text x={px(P.x) + 10} y={py(P.y) + 16} textAnchor="start" fontSize="13.5" fontWeight="800" fill="#3730a3">
            P(0, −1)
          </text>

          {/* Status badge floating neatly at top-right of plane */}
          <g>
            <rect
              x={vbW - 160}
              y={18}
              width="142"
              height="30"
              rx="15"
              fill={isVertical ? '#fff1f2' : hitsSegment ? '#ecfdf5' : '#f1f5f9'}
              stroke={isVertical ? '#fda4af' : hitsSegment ? '#6ee7b7' : '#cbd5e1'}
              strokeWidth="1.2"
            />
            <text
              x={vbW - 89}
              y={37}
              textAnchor="middle"
              fontSize="11.5"
              fontWeight="800"
              fill={isVertical ? '#be123c' : hitsSegment ? '#047857' : '#64748b'}
            >
              {isVertical
                ? '跨過鉛直線（無斜率）'
                : hitsSegment
                  ? `交到 AB · m = ${fmtSigned(m ?? 0, 2)}`
                  : `未交 AB · m = ${fmtSigned(m ?? 0, 2)}`}
            </text>
          </g>

          {/* Rotating handle */}
          <DragHandle
            cx={hx}
            cy={hy}
            color={isVertical ? '#e11d48' : hitsSegment ? '#059669' : '#64748b'}
            haloColor={
              isVertical
                ? 'rgba(225,29,72,0.25)'
                : hitsSegment
                  ? 'rgba(16,185,129,0.24)'
                  : 'rgba(148,163,184,0.24)'
            }
            active={dragging}
            onDown={(e) => {
              e.preventDefault();
              setPlaying(false);
              setDragging(true);
            }}
          />
        </g>

        {/* Divider between coordinate plane & synchronized slope number line */}
        <line x1="20" y1="292" x2={vbW - 20} y2="292" stroke="#e7e2d7" strokeWidth="1" />

        {/* Synchronized Slope Number Line (m-axis) */}
        <text x="26" y="311" fontSize="11.5" fontWeight="800" fill="#57534e">
          同步斜率數線 <tspan fontStyle="italic" fontFamily="Georgia, serif">m</tspan>
        </text>
        <text x={vbW - 26} y="311" textAnchor="end" fontSize="11" fontWeight="700" fill="#047857">
          {sweptPos && sweptNeg ? '已點亮完整解：m ≤ −2 或 m ≥ 1' : '試著轉動上方直線跨過鉛直線！'}
        </text>

        {/* Teleport arc across top (+∞ <-> −∞) when crossing vertical! */}
        <path
          d={`M ${nlRight - 14},${nlY - 11} Q ${nlMid},${nlY - 37} ${nlLeft + 14},${nlY - 11}`}
          fill="none"
          stroke={isVertical || crossedFlash ? '#e11d48' : '#cbd5e1'}
          strokeWidth={isVertical || crossedFlash ? 2.4 : 1.1}
          strokeDasharray="4 4"
          opacity={isVertical || crossedFlash || (sweptPos && sweptNeg) ? 0.9 : 0.35}
        />
        {(isVertical || crossedFlash || (sweptPos && sweptNeg)) && (
          <text
            x={nlMid}
            y={nlY - 27}
            textAnchor="middle"
            fontSize="10.5"
            fontWeight="800"
            fill={isVertical || crossedFlash ? '#be123c' : '#94a3b8'}
          >
            跨過鉛直線：+∞ 瞬間跳轉 −∞
          </text>
        )}

        {/* Base number line */}
        <line x1={nlLeft} y1={nlY} x2={nlRight} y2={nlY} stroke="#a8a29e" strokeWidth="2.2" />
        <polygon points={`${nlLeft - 6},${nlY} ${nlLeft + 3},${nlY - 4} ${nlLeft + 3},${nlY + 4}`} fill="#a8a29e" />
        <polygon points={`${nlRight + 6},${nlY} ${nlRight - 3},${nlY - 4} ${nlRight - 3},${nlY + 4}`} fill="#a8a29e" />

        {/* Swept valid outer rays: (-∞, -2] and [1, +∞) */}
        {sweptNeg && (
          <line
            x1={nlLeft}
            y1={nlY}
            x2={xMNeg2}
            y2={nlY}
            stroke="#10b981"
            strokeWidth="6.5"
            strokeLinecap="round"
          />
        )}
        {sweptPos && (
          <line
            x1={xM1}
            y1={nlY}
            x2={nlRight}
            y2={nlY}
            stroke="#10b981"
            strokeWidth="6.5"
            strokeLinecap="round"
          />
        )}

        {/* Forbidden middle zone (-2, 1) subtle hatch mark */}
        <line
          x1={xMNeg2 + 6}
          y1={nlY}
          x2={xM1 - 6}
          y2={nlY}
          stroke={hlZero ? '#0284c7' : '#e2e8f0'}
          strokeWidth={hlZero ? 4 : 3}
          strokeDasharray="3 4"
        />

        {/* Key ticks: −∞, −2, 0, 1, +∞ */}
        <text x={nlLeft - 8} y={nlY + 18} textAnchor="middle" fontSize="11" fontWeight="700" fill="#78716c">
          −∞
        </text>
        <text x={nlRight + 8} y={nlY + 18} textAnchor="middle" fontSize="11" fontWeight="700" fill="#78716c">
          +∞
        </text>

        {/* Tick m = -2 */}
        <circle cx={xMNeg2} cy={nlY} r="4.8" fill={sweptNeg ? '#059669' : '#be123c'} stroke="#fffefb" strokeWidth="1.8" />
        <text x={xMNeg2} y={nlY + 20} textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#be123c">
          −2
        </text>

        {/* Tick m = 0 */}
        <line x1={xM0} y1={nlY - 5} x2={xM0} y2={nlY + 5} stroke={hlZero ? '#0284c7' : '#78716c'} strokeWidth="2" />
        <text
          x={xM0}
          y={nlY + 20}
          textAnchor="middle"
          fontSize="11"
          fontWeight={hlZero ? '800' : '600'}
          fill={hlZero ? '#0284c7' : '#78716c'}
        >
          0
        </text>

        {/* Tick m = 1 */}
        <circle cx={xM1} cy={nlY} r="4.8" fill={sweptPos ? '#059669' : '#0f766e'} stroke="#fffefb" strokeWidth="1.8" />
        <text x={xM1} y={nlY + 20} textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#0f766e">
          1
        </text>

        {/* Live slope cursor on number line */}
        {curNlX !== null && (
          <g>
            <circle
              cx={curNlX}
              cy={nlY}
              r="7.5"
              fill={hitsSegment ? '#059669' : '#64748b'}
              stroke="#fffefb"
              strokeWidth="2.4"
            />
          </g>
        )}
      </svg>

      {/* Zero-Shift Controls Row (Grid Sizer Button — 0px push!) */}
      <FigureControlBar
        actions={
          <>
            <FixedToggleButton
              active={playing}
              onClick={() => {
                if (playing) {
                  setPlaying(false);
                } else {
                  setTheta(THETA_PB);
                  setPlaying(true);
                }
              }}
              activeContent={
                <>
                  <Pause className="w-3.5 h-3.5" />
                  <span>暫停旋轉掃描</span>
                </>
              }
              inactiveContent={
                <>
                  <Play className="w-3.5 h-3.5" />
                  <span>動畫掃描整條 AB</span>
                </>
              }
              className="px-4 py-1.5 rounded-full text-[12px] font-bold shadow-sm"
              activeClass="bg-indigo-700 hover:bg-indigo-800 text-white"
              inactiveClass="bg-indigo-600 hover:bg-indigo-700 text-white"
            />

            <button
              type="button"
              onClick={() => {
                setPlaying(false);
                setTheta(0);
              }}
              className="inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-full bg-[#fffefb] hover:bg-sky-50 text-sky-800 border border-sky-200 text-[12px] font-bold transition-colors whitespace-nowrap"
            >
              測試水平線 m = 0
            </button>

            <button
              type="button"
              onClick={() => {
                setPlaying(false);
                setTheta(THETA_PB);
                setSweptPos(false);
                setSweptNeg(false);
              }}
              title="重設掃描軌跡"
              className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-full bg-[#fffefb] hover:bg-stone-100 text-stone-500 border border-stone-200 text-[12px] font-semibold transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              重設
            </button>
          </>
        }
      />
    </div>
  );
}


// ============================================================================
// FIGURE 1B (拍 4 造坡互動圖): Draggable Slope Builder with Colored Pill Badges
// Combines the beloved classic A(-1,0) -> B(2,2) interactive staircase,
// rounded [Δx] / [Δy] pill badges, and shaded unit-step triangle + Zero-Shift bar!
// ============================================================================
export function SlopeIntroFigure({
  goalReached,
  showVisualHint,
  demoSeq,
  highlight,
  onHighlight,
  onGoalReached,
}: {
  goalReached: boolean;
  showVisualHint?: boolean;
  demoSeq?: number;
  highlight?: string | null;
  onHighlight?: (id: string | null) => void;
  onGoalReached: () => void;
}) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [bx, setBx] = useState(1);
  const [by, setBy] = useState(3);
  const [showSimilar, setShowSimilar] = useState(false);
  const [dragging, setDragging] = useState(false);

  // Smooth Tutor Auto-Demo glide to B(2, 2)
  useEffect(() => {
    if (!demoSeq) return;
    let raf = 0;
    const sx = bx;
    const sy = by;
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / 700);
      const ease = 1 - Math.pow(1 - p, 3);
      setBx(sx + (2 - sx) * ease);
      setBy(sy + (2 - sy) * ease);
      if (p < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setBx(2);
        setBy(2);
        onGoalReached();
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [demoSeq]);

  const vbW = 460;
  const vbH = 290;
  const scale = 44;
  const ox = 152; // x in [-3, 6]
  const oy = 210; // y in [-1, 4]
  const px = (x: number) => ox + x * scale;
  const py = (y: number) => oy - y * scale;

  const ax = -1;
  const ay = 0;
  const dx = Math.round(bx) - ax;
  const dy = Math.round(by) - ay;
  const rM = reduceRatio(dy, dx);
  const isGoal = Math.round(bx) === 2 && Math.round(by) === 2;

  const hlDx = highlight === 'intro-dx';
  const hlDy = highlight === 'intro-dy';
  const hlUnit = highlight === 'intro-unit';

  const onPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragging || !svgRef.current) return;
    const pt = clientToSvg(svgRef.current, e.clientX, e.clientY, vbW, vbH);
    const nx = Math.max(-2, Math.min(5, Math.round((pt.x - ox) / scale)));
    const ny = Math.max(-1, Math.min(4, Math.round((oy - pt.y) / scale)));
    if (nx === ax && ny === ay) return;
    setBx(nx);
    setBy(ny);
    if (!goalReached && nx === 2 && ny === 2) {
      onGoalReached();
    }
  };

  // Line endpoints across viewport
  let lx1 = px(ax);
  let ly1 = 12;
  let lx2 = px(ax);
  let ly2 = vbH - 12;
  const mVal = dx !== 0 ? dy / dx : null;
  if (mVal !== null) {
    lx1 = px(-3.5);
    ly1 = py(ay + mVal * (-3.5 - ax));
    lx2 = px(6.5);
    ly2 = py(ay + mVal * (6.5 - ax));
  }

  return (
    <div className="select-none">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${vbW} ${vbH}`}
        className="w-full h-auto touch-none overflow-visible"
        onPointerMove={onPointerMove}
        onPointerUp={() => setDragging(false)}
        onPointerLeave={() => setDragging(false)}
      >
        <defs>
          <clipPath id="intro-plane-clip">
            <rect x="6" y="6" width={vbW - 12} height={vbH - 12} rx="8" />
          </clipPath>
        </defs>

        <g clipPath="url(#intro-plane-clip)">
          <BookGrid
            ox={ox}
            oy={oy}
            scale={scale}
            vbW={vbW}
            vbH={vbH}
            xRange={[-3, 6]}
            yRange={[-1, 4]}
          />

          {/* Optional 2x similar staircase */}
          {showSimilar && mVal !== null && dx > 0 && (
            <polygon
              points={`${px(ax)},${py(ay)} ${px(ax + dx * 2)},${py(ay)} ${px(ax + dx * 2)},${py(ay + dy * 2)}`}
              fill="rgba(14,165,233,0.12)"
              stroke="#0284c7"
              strokeWidth="1.5"
              strokeDasharray="5 4"
            />
          )}

          {/* Main slope triangle */}
          <polygon
            points={`${px(ax)},${py(ay)} ${px(bx)},${py(ay)} ${px(bx)},${py(by)}`}
            fill="rgba(79,70,229,0.1)"
          />

          {/* Unit-step shaded triangle (width = 1 from A) */}
          {mVal !== null && (
            <polygon
              points={`${px(ax)},${py(ay)} ${px(ax + 1)},${py(ay)} ${px(ax + 1)},${py(ay + mVal)}`}
              fill={hlUnit ? 'rgba(79,70,229,0.38)' : 'rgba(245,158,11,0.22)'}
              stroke={hlUnit ? '#4338ca' : '#d97706'}
              strokeWidth={hlUnit ? 2.2 : 1.3}
              style={{ transition: 'fill 160ms ease' }}
            />
          )}

          {/* Extended Line */}
          <line
            x1={lx1}
            y1={ly1}
            x2={lx2}
            y2={ly2}
            stroke={isGoal ? '#4338ca' : '#4f46e5'}
            strokeWidth="3.2"
            strokeLinecap="round"
          />

          {/* Horizontal Δx leg (amber dashed) */}
          <line
            x1={px(ax)}
            y1={py(ay)}
            x2={px(bx)}
            y2={py(ay)}
            stroke="#d97706"
            strokeWidth={hlDx ? 4 : 2.6}
            strokeDasharray="6 4"
          />

          {/* Vertical Δy leg (emerald dashed) */}
          <line
            x1={px(bx)}
            y1={py(ay)}
            x2={px(bx)}
            y2={py(by)}
            stroke="#059669"
            strokeWidth={hlDy ? 4 : 2.6}
            strokeDasharray="6 4"
          />

          {/* Target visual hint at (2, 2) */}
          {showVisualHint && !goalReached && (
            <g>
              <circle
                cx={px(2)}
                cy={py(2)}
                r="14"
                fill="rgba(16,185,129,0.16)"
                stroke="#10b981"
                strokeWidth="2"
                strokeDasharray="4 3"
                className="svg-target-pulse"
              />
              <text x={px(2)} y={py(2) - 18} textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#047857">
                目標 (2, 2)
              </text>
            </g>
          )}
        </g>

        {/* Rounded Colored Pill Badges right on the legs (Beloved Image 4 craft!) */}
        {dx !== 0 && (
          <SvgPill
            x={(px(ax) + px(bx)) / 2}
            y={py(ay) + 25}
            width={86}
            height={27}
            tone="amber"
            active={hlDx}
            text={`Δx = ${dx > 0 ? `+${dx}` : `−${Math.abs(dx)}`}`}
            onEnter={() => onHighlight?.('intro-dx')}
            onLeave={() => onHighlight?.(null)}
          />
        )}
        {dy !== 0 && (
          <SvgPill
            x={dx >= 0 ? px(bx) + 50 : px(bx) - 50}
            y={(py(ay) + py(by)) / 2}
            width={86}
            height={27}
            tone="emerald"
            active={hlDy}
            text={`Δy = ${dy > 0 ? `+${dy}` : `−${Math.abs(dy)}`}`}
            onEnter={() => onHighlight?.('intro-dy')}
            onLeave={() => onHighlight?.(null)}
          />
        )}

        {/* Fixed Point A(-1, 0) */}
        <circle cx={px(ax)} cy={py(ay)} r="5.5" fill="#fffefb" stroke="#4338ca" strokeWidth="2.8" />
        <text x={px(ax) - 8} y={py(ay) - 12} textAnchor="end" fontSize="13.5" fontWeight="800" fill="#3730a3">
          A(−1, 0)
        </text>

        {/* Draggable Point B */}
        <DragHandle
          cx={px(bx)}
          cy={py(by)}
          color={isGoal ? '#059669' : '#4338ca'}
          haloColor={isGoal ? 'rgba(16,185,129,0.24)' : 'rgba(79,70,229,0.22)'}
          active={dragging}
          onDown={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          label={`B(${Math.round(bx) < 0 ? `−${Math.abs(Math.round(bx))}` : Math.round(bx)}, ${
            Math.round(by) < 0 ? `−${Math.abs(Math.round(by))}` : Math.round(by)
          })`}
          labelX={px(bx)}
          labelY={py(by) - 16}
        />
      </svg>

      {/* Zero-Shift Readout + 2x Similar Staircase Toggle */}
      <FigureControlBar
        readout={
          <FixedMathSlot className="gap-2">
            <span className="text-stone-400">即時斜率</span>
            {rM.undef ? (
              <span className="text-rose-600 font-bold">Δx = 0（無意義）</span>
            ) : (
              <span className="inline-flex items-center gap-1.5 font-semibold text-stone-800">
                <Var>m</Var> ={' '}
                <Frac
                  num={<span className="text-emerald-700">{dy < 0 ? `−${Math.abs(dy)}` : dy}</span>}
                  den={<span className="text-amber-700">{dx < 0 ? `−${Math.abs(dx)}` : dx}</span>}
                />{' '}
                = <FracView n={rM.n} d={rM.d} />
              </span>
            )}
          </FixedMathSlot>
        }
        actions={
          <FixedToggleButton
            active={showSimilar}
            onClick={() => setShowSimilar((v) => !v)}
            activeContent="✓ 2 倍相似階梯已開啟"
            inactiveContent="+ 疊加 2 倍相似階梯"
            className="px-3.5 py-1 rounded-full text-[12.5px] font-bold"
            activeClass="bg-sky-100/90 text-sky-800"
            inactiveClass="text-stone-500 hover:text-stone-900 hover:bg-stone-200/60"
          />
        }
      />
    </div>
  );
}
