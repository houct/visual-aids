import { useEffect, useRef, useState } from 'react';
import { Play, RotateCcw } from 'lucide-react';
import { Frac, Sqrt, Var } from '../components/MathFormula';
import { FigureControlBar, FixedMathSlot, FixedToggleButton } from '../components/FigureControls';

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

function fmt(v: number, d = 2): string {
  if (Math.abs(v) < 1e-4) return '0';
  if (Math.abs(v - Math.round(v)) < 1e-4) return String(Math.round(v));
  return v.toFixed(d).replace(/\.?0+$/, '');
}

function reduceFrac(num: number, den: number) {
  const s = 2;
  let n = Math.round(num * s);
  let d = Math.round(den * s);
  if (d === 0) return { undef: true as const, n: 0, d: 0 };
  if (d < 0) {
    n = -n;
    d = -d;
  }
  const g = gcd(n, d);
  return { undef: false as const, n: n / g, d: d / g };
}

function FracView({ n, d, colorClass = 'text-indigo-700' }: { n: number; d: number; colorClass?: string }) {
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

function clientToSvg(svg: SVGSVGElement, clientX: number, clientY: number, vbW: number, vbH: number) {
  const rect = svg.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * vbW,
    y: ((clientY - rect.top) / rect.height) * vbH,
  };
}

/**
 * Editorial Book-Paper Coordinate Grid — delicate warm hairline lines,
 * muted stone axes, refined serif x/y labels. Zero harsh dashboard feel.
 */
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
      <text x={vbW - 15} y={oy + 17} fontSize="13.5" fontStyle="italic" fontWeight="700" fill="#6d6960" fontFamily="Georgia, serif">
        x
      </text>
      <text x={ox + 12} y={18} fontSize="13.5" fontStyle="italic" fontWeight="700" fill="#6d6960" fontFamily="Georgia, serif">
        y
      </text>
      {xs.map(
        (x) =>
          x !== 0 && (
            <text
              key={`tx-${x}`}
              x={ox + x * scale}
              y={oy + 14}
              textAnchor="middle"
              fontSize="10"
              fontWeight="600"
              fill="#aba69c"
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
              x={ox - 8}
              y={oy - y * scale + 3.5}
              textAnchor="end"
              fontSize="10"
              fontWeight="600"
              fill="#aba69c"
              fontFamily="Georgia, serif"
            >
              {y}
            </text>
          )
      )}
      <text x={ox - 7} y={oy + 13} textAnchor="end" fontSize="10" fontStyle="italic" fontWeight="600" fill="#8b867c" fontFamily="Georgia, serif">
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
      <circle cx={cx} cy={cy} r={active ? 18 : 15} fill={haloColor} className={active ? '' : 'svg-handle-halo'} />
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
          y={labelY ?? cy - 16}
          textAnchor={labelAnchor}
          fontSize="12.5"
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
// FIGURE 1: Slope Staircase & Unit Step (Section 1 — Frameless + Cross-Highlight)
// ============================================================================
export function SlopeStairFigure({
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

  // Smooth Tier-3 Tutor Auto-Demo glide to (2, 2)
  useEffect(() => {
    if (!demoSeq) return;
    let raf = 0;
    const sx = bx;
    const sy = by;
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / 720);
      const ease = 1 - Math.pow(1 - p, 3);
      setBx(sx + (2 - sx) * ease);
      setBy(sy + (2 - sy) * ease);
      if (p < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setBx(2);
        setBy(2);
        if (!goalReached) onGoalReached();
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [demoSeq]);

  const ax = -1;
  const ay = 0;
  const vbW = 450;
  const vbH = 305;
  const ox = 152;
  const oy = 228;
  const scale = 46;
  const w2x = (x: number) => ox + x * scale;
  const w2y = (y: number) => oy - y * scale;

  const dx = bx - ax;
  const dy = by - ay;
  const fM = reduceFrac(dy, dx);
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;

  const hlRun = highlight === 'run';
  const hlRise = highlight === 'rise';
  const hlUnit = highlight === 'unit';

  const handleMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragging || !svgRef.current) return;
    const pt = clientToSvg(svgRef.current, e.clientX, e.clientY, vbW, vbH);
    const nx = Math.max(-2, Math.min(4, Math.round((pt.x - ox) / scale)));
    const ny = Math.max(-1, Math.min(4, Math.round((oy - pt.y) / scale)));
    if (nx === ax && ny === ay) return;
    setBx(nx);
    setBy(ny);
    if (!goalReached && nx === 2 && ny === 2) {
      onGoalReached();
    }
  };

  return (
    <div>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${vbW} ${vbH}`}
        className="w-full h-auto block select-none touch-none"
        onPointerMove={handleMove}
        onPointerUp={() => setDragging(false)}
        onPointerLeave={() => setDragging(false)}
      >
        <BookGrid ox={ox} oy={oy} scale={scale} vbW={vbW} vbH={vbH} xRange={[-3, 5]} yRange={[-1, 4]} />

        {/* Extended Line */}
        <line
          x1={w2x(ax - ux * 12)}
          y1={w2y(ay - uy * 12)}
          x2={w2x(ax + ux * 12)}
          y2={w2y(ay + uy * 12)}
          stroke={fM.undef ? '#e11d48' : '#4f46e5'}
          strokeWidth="2.8"
          strokeLinecap="round"
        />

        {/* Staircase Triangle */}
        {!fM.undef && (
          <g>
            <polygon
              points={`${w2x(ax)},${w2y(ay)} ${w2x(bx)},${w2y(ay)} ${w2x(bx)},${w2y(by)}`}
              fill={hlRun || hlRise ? 'rgba(79, 70, 229, 0.13)' : 'rgba(79, 70, 229, 0.07)'}
            />
            {/* Run Δx */}
            <g onMouseEnter={() => onHighlight?.('run')} onMouseLeave={() => onHighlight?.(null)} className="cursor-pointer">
              <line
                x1={w2x(ax)}
                y1={w2y(ay)}
                x2={w2x(bx)}
                y2={w2y(ay)}
                stroke="#d97706"
                strokeWidth={hlRun ? 5 : 3}
                strokeDasharray={hlRun ? undefined : '6 4'}
                strokeLinecap="round"
              />
              <rect
                x={(w2x(ax) + w2x(bx)) / 2 - 34}
                y={w2y(ay) + 9}
                width="68"
                height="22"
                rx="11"
                fill={hlRun ? '#d97706' : '#fef9ec'}
                stroke="#f59e0b"
                strokeWidth={hlRun ? 0 : 1.2}
              />
              <text
                x={(w2x(ax) + w2x(bx)) / 2}
                y={w2y(ay) + 24}
                textAnchor="middle"
                fontSize="11.5"
                fontWeight="800"
                fill={hlRun ? '#ffffff' : '#b45309'}
              >
                Δx = {dx >= 0 ? `+${fmt(dx, 1)}` : fmt(dx, 1)}
              </text>
            </g>

            {/* Rise Δy */}
            <g onMouseEnter={() => onHighlight?.('rise')} onMouseLeave={() => onHighlight?.(null)} className="cursor-pointer">
              <line
                x1={w2x(bx)}
                y1={w2y(ay)}
                x2={w2x(bx)}
                y2={w2y(by)}
                stroke="#059669"
                strokeWidth={hlRise ? 5 : 3}
                strokeDasharray={hlRise ? undefined : '6 4'}
                strokeLinecap="round"
              />
              <rect
                x={w2x(bx) + 10}
                y={(w2y(ay) + w2y(by)) / 2 - 11}
                width="68"
                height="22"
                rx="11"
                fill={hlRise ? '#059669' : '#ecfdf5'}
                stroke="#34d399"
                strokeWidth={hlRise ? 0 : 1.2}
              />
              <text
                x={w2x(bx) + 44}
                y={(w2y(ay) + w2y(by)) / 2 + 4}
                textAnchor="middle"
                fontSize="11.5"
                fontWeight="800"
                fill={hlRise ? '#ffffff' : '#047857'}
              >
                Δy = {dy >= 0 ? `+${fmt(dy, 1)}` : fmt(dy, 1)}
              </text>
            </g>

            {/* Unit Step (width 1, height m) */}
            <polygon
              points={`${w2x(ax)},${w2y(ay)} ${w2x(ax + 1)},${w2y(ay)} ${w2x(ax + 1)},${w2y(ay + dy / dx)}`}
              fill={hlUnit ? 'rgba(79, 70, 229, 0.34)' : 'rgba(217, 119, 6, 0.2)'}
              stroke="#4f46e5"
              strokeWidth={hlUnit ? 2.6 : 1.4}
            />
          </g>
        )}

        {/* Similar Double Triangle Overlay */}
        {showSimilar && !fM.undef && (
          <polyline
            points={`${w2x(ax)},${w2y(ay)} ${w2x(ax + dx * 2)},${w2y(ay)} ${w2x(ax + dx * 2)},${w2y(ay + dy * 2)}`}
            fill="none"
            stroke="#0284c7"
            strokeWidth="2.2"
            strokeDasharray="5 4"
          />
        )}

        {/* Target Reticle at (2, 2): subtle normally, bright pulsing on Tier-2 Tutor Visual Hint */}
        {!goalReached && (
          <g>
            <circle
              cx={w2x(2)}
              cy={w2y(2)}
              r={showVisualHint ? 18 : 12}
              fill={showVisualHint ? 'rgba(16,185,129,0.22)' : 'rgba(16,185,129,0.08)'}
              stroke="#10b981"
              strokeWidth={showVisualHint ? 2.5 : 1.6}
              strokeDasharray="4 3"
              className={showVisualHint ? 'svg-target-pulse' : ''}
            />
            {showVisualHint && (
              <text
                x={w2x(2) + 23}
                y={w2y(2) + 4}
                textAnchor="start"
                fontSize="11.5"
                fontWeight="800"
                fill="#047857"
                paintOrder="stroke"
                stroke="#fbfaf6"
                strokeWidth="4"
              >
                目標 (2, 2)
              </text>
            )}
          </g>
        )}

        {/* Fixed Point A */}
        <circle cx={w2x(ax)} cy={w2y(ay)} r="5.5" fill="#fffefb" stroke="#4f46e5" strokeWidth="2.8" />
        <text x={w2x(ax) - 8} y={w2y(ay) - 12} textAnchor="end" fontSize="12" fontWeight="700" fill="#4338ca">
          A(−1, 0)
        </text>

        {/* Draggable Point B */}
        <DragHandle
          cx={w2x(bx)}
          cy={w2y(by)}
          color={goalReached ? '#059669' : '#0284c7'}
          haloColor={goalReached ? 'rgba(5,150,105,0.2)' : 'rgba(2,132,199,0.2)'}
          active={dragging}
          onDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            setDragging(true);
          }}
          label={`B(${fmt(bx, 1)}, ${fmt(by, 1)})`}
          labelY={w2y(by) - 17}
        />
      </svg>

      {/* Quiet Inline Book Readout (no boxy card footer) */}
      {/* Zero-Shift Live Slope Readout + Fixed-Width Toggle */}
      <FigureControlBar
        readout={
          <FixedMathSlot className="gap-2">
            <span className="text-stone-400">即時斜率</span>
            {fM.undef ? (
              <span className="text-rose-600 font-bold">Δx = 0（無意義）</span>
            ) : (
              <span className="inline-flex items-center gap-1.5 font-semibold text-stone-800">
                <Var>m</Var> ={' '}
                <Frac
                  num={<span className="text-emerald-700">{fmt(dy, 1)}</span>}
                  den={<span className="text-amber-700">{fmt(dx, 1)}</span>}
                />{' '}
                = <FracView n={fM.n} d={fM.d} />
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
            className="px-3 py-1 rounded-full text-xs font-semibold"
            activeClass="bg-sky-100/90 text-sky-800"
            inactiveClass="text-stone-500 hover:text-stone-900 hover:bg-stone-200/60"
          />
        }
      />
    </div>
  );
}

// ============================================================================
// FIGURE 2: Compact Rotatable Slope Compass Dial (Section 2 — Side-by-Side!)
// ============================================================================
export function SlopeDialFigure({
  showVisualHint,
  demoSeq,
  highlight,
  onTriedVertical,
}: {
  showVisualHint?: boolean;
  demoSeq?: number;
  highlight?: string | null;
  onTriedVertical: () => void;
}) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [deg, setDeg] = useState(34);
  const [dragging, setDragging] = useState(false);

  // Smooth Tier-3 Auto-Demo rotation to 90°
  useEffect(() => {
    if (!demoSeq) return;
    let raf = 0;
    const start = deg;
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / 760);
      const ease = 1 - Math.pow(1 - p, 3);
      setDeg(start + (90 - start) * ease);
      if (p < 1) raf = requestAnimationFrame(tick);
      else {
        setDeg(90);
        onTriedVertical();
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [demoSeq]);

  const vbW = 360;
  const vbH = 295;
  const cx = 180;
  const cy = 148;
  const R = 104;

  const rad = (deg * Math.PI) / 180;
  const dx = Math.cos(rad);
  const dy = Math.sin(rad);
  const isVert = Math.abs(Math.cos(rad)) < 0.035;
  const isHoriz = Math.abs(Math.sin(rad)) < 0.035;
  const mVal = isVert ? Infinity : isHoriz ? 0 : Math.tan(rad);

  const hx = cx + dx * R;
  const hy = cy - dy * R;

  const handleMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragging || !svgRef.current) return;
    const pt = clientToSvg(svgRef.current, e.clientX, e.clientY, vbW, vbH);
    let a = (Math.atan2(cy - pt.y, pt.x - cx) * 180) / Math.PI;
    if (Math.abs(a - 90) < 6 || Math.abs(a + 90) < 6) {
      a = 90;
      onTriedVertical();
    } else if (Math.abs(a) < 5) a = 0;
    else if (Math.abs(Math.abs(a) - 180) < 5) a = 180;
    else a = Math.round(a);
    setDeg(a);
  };

  return (
    <div className="flex flex-col items-center">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${vbW} ${vbH}`}
        className="w-full max-w-[360px] h-auto block select-none touch-none"
        onPointerMove={handleMove}
        onPointerUp={() => setDragging(false)}
        onPointerLeave={() => setDragging(false)}
      >
        {/* Subtle parchment compass ring */}
        <circle cx={cx} cy={cy} r={R} fill="#f5f1e6" fillOpacity="0.65" stroke="#dcd6c8" strokeWidth="1.3" strokeDasharray="4 4" />
        {/* Horizontal & Vertical reference guides */}
        <line
          x1={cx - R - 26}
          y1={cy}
          x2={cx + R + 26}
          y2={cy}
          stroke={highlight === 'horiz' ? '#059669' : '#c5bfb3'}
          strokeWidth={highlight === 'horiz' ? 2.6 : 1.2}
        />
        <line
          x1={cx}
          y1={cy - R - 22}
          x2={cx}
          y2={cy + R + 22}
          stroke={highlight === 'vert' || showVisualHint ? '#e11d48' : '#c5bfb3'}
          strokeWidth={highlight === 'vert' || showVisualHint ? 2.6 : 1.2}
        />

        {/* Visual Hint pulsing target at top 90° */}
        {showVisualHint && !isVert && (
          <g>
            <circle cx={cx} cy={cy - R} r="16" fill="rgba(225,29,72,0.16)" stroke="#e11d48" strokeWidth="2" strokeDasharray="4 3" className="svg-target-pulse" />
            <text x={cx + 22} y={cy - R + 4} fontSize="11" fontWeight="800" fill="#be123c">
              轉到 90°
            </text>
          </g>
        )}

        {/* Run & Rise inside compass */}
        {!isVert && !isHoriz && (
          <g>
            <line x1={cx} y1={cy} x2={hx} y2={cy} stroke="#d97706" strokeWidth="2.4" strokeDasharray="4 3" />
            <line x1={hx} y1={cy} x2={hx} y2={hy} stroke="#059669" strokeWidth="2.4" strokeDasharray="4 3" />
          </g>
        )}

        {/* Rotating Line */}
        <line
          x1={cx - dx * (R + 22)}
          y1={cy + dy * (R + 22)}
          x2={cx + dx * (R + 22)}
          y2={cy - dy * (R + 22)}
          stroke={isVert ? '#e11d48' : isHoriz ? '#059669' : '#4f46e5'}
          strokeWidth="3.2"
          strokeLinecap="round"
        />

        <circle cx={cx} cy={cy} r="4" fill="#272b33" />

        <DragHandle
          cx={hx}
          cy={hy}
          color={isVert ? '#e11d48' : isHoriz ? '#059669' : '#4f46e5'}
          haloColor={isVert ? 'rgba(225,29,72,0.22)' : 'rgba(79,70,229,0.2)'}
          active={dragging}
          onDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            setDragging(true);
          }}
        />

        {/* Floating Live Slope Pill at top of figure */}
        <text x={cx} y="22" textAnchor="middle" fontSize="14.5" fontWeight="800" fill={isVert ? '#be123c' : isHoriz ? '#047857' : '#3730a3'} fontFamily="Georgia, serif">
          {isVert
            ? '90° · Δx = 0 → 斜率無意義'
            : isHoriz
              ? '0° · Δy = 0 → 斜率 m = 0'
              : `${Math.round(deg)}° · m = ${mVal.toFixed(2)}`}
        </text>
      </svg>

      {/* Whisper-quiet preset chips */}
      <div className="flex items-center justify-center flex-wrap gap-1.5 mt-1">
        {[
          { lbl: '0° 水平', d: 0 },
          { lbl: '34° 上坡', d: 34 },
          { lbl: '−56° 下坡', d: -56 },
          { lbl: '90° 鉛直', d: 90 },
        ].map((p) => (
          <button
            key={p.d}
            type="button"
            onClick={() => {
              setDeg(p.d);
              if (p.d === 90) onTriedVertical();
            }}
            className={`px-2.5 py-1 rounded-full text-[11.5px] font-semibold transition-colors ${
              Math.abs(deg - p.d) < 3
                ? 'bg-[#272b33] text-[#fbfaf6]'
                : 'text-stone-500 hover:text-stone-900 hover:bg-stone-200/70'
            }`}
          >
            {p.lbl}
          </button>
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// FIGURE 3: Compact 90° Rotation Proof (Section 3 — Side-by-Side + Cross-Highlight)
// ============================================================================
export function PerpRotationFigure({
  reached90,
  demoSeq,
  highlight,
  onHighlight,
  onReached90,
}: {
  reached90: boolean;
  demoSeq?: number;
  highlight?: string | null;
  onHighlight?: (id: string | null) => void;
  onReached90: () => void;
}) {
  const [angle, setAngle] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (demoSeq) setPlaying(true);
  }, [demoSeq]);

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    const t0 = performance.now();
    const startA = angle >= 89 ? 0 : angle;
    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / 960);
      const eased = 1 - Math.pow(1 - p, 3);
      const next = Math.round(startA + (90 - startA) * eased);
      setAngle(next);
      if (p < 1) raf = requestAnimationFrame(step);
      else {
        setPlaying(false);
        if (!reached90) onReached90();
      }
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  const vbW = 420;
  const vbH = 300;
  const ox = 200;
  const oy = 216;
  const scale = 46;
  const w2x = (x: number) => ox + x * scale;
  const w2y = (y: number) => oy - y * scale;

  const rad = (angle * Math.PI) / 180;
  const rot = (x: number, y: number) => ({
    x: x * Math.cos(rad) - y * Math.sin(rad),
    y: x * Math.sin(rad) + y * Math.cos(rad),
  });
  const rC = rot(3, 0);
  const rB = rot(3, 2);

  const hlBlue = highlight === 'blue-tri';
  const hlRed = highlight === 'red-tri';

  return (
    <div className="flex flex-col items-center">
      <svg viewBox={`0 0 ${vbW} ${vbH}`} className="w-full max-w-[420px] h-auto block select-none">
        <BookGrid ox={ox} oy={oy} scale={scale} vbW={vbW} vbH={vbH} xRange={[-4, 4]} yRange={[-1, 4]} />

        {/* Original Line L1 */}
        <line x1={w2x(-4.2)} y1={w2y(-2.8)} x2={w2x(4.5)} y2={w2y(3)} stroke="#4f46e5" strokeWidth={hlBlue ? 3.5 : 2.4} />

        {/* Original Indigo Triangle (+3, +2) */}
        <g onMouseEnter={() => onHighlight?.('blue-tri')} onMouseLeave={() => onHighlight?.(null)} className="cursor-pointer">
          <polygon
            points={`${w2x(0)},${w2y(0)} ${w2x(3)},${w2y(0)} ${w2x(3)},${w2y(2)}`}
            fill={hlBlue ? 'rgba(79,70,229,0.28)' : 'rgba(79,70,229,0.13)'}
            stroke="#4f46e5"
            strokeWidth={hlBlue ? 3 : 2}
          />
          <text x={w2x(1.5)} y={w2y(0) + 18} textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#3730a3">
            寬 +3
          </text>
          <text x={w2x(3) + 22} y={w2y(1) + 4} textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#3730a3">
            高 +2
          </text>
        </g>

        {/* Rotated Line L2 */}
        {angle > 2 && (
          <line
            x1={w2x(-rB.x * 2.2)}
            y1={w2y(-rB.y * 2.2)}
            x2={w2x(rB.x * 2.2)}
            y2={w2y(rB.y * 2.2)}
            stroke="#e11d48"
            strokeWidth={hlRed ? 3.8 : angle >= 88 ? 2.6 : 1.9}
            strokeDasharray={angle >= 88 ? undefined : '5 4'}
          />
        )}

        {/* Rotated Crimson Triangle */}
        <g onMouseEnter={() => onHighlight?.('red-tri')} onMouseLeave={() => onHighlight?.(null)} className="cursor-pointer">
          <polygon
            points={`${w2x(0)},${w2y(0)} ${w2x(rC.x)},${w2y(rC.y)} ${w2x(rB.x)},${w2y(rB.y)}`}
            fill={hlRed ? 'rgba(225,29,72,0.3)' : 'rgba(225,29,72,0.15)'}
            stroke="#e11d48"
            strokeWidth={hlRed ? 3 : 2.2}
          />
          {angle >= 88 && (
            <>
              <path
                d={`M ${w2x(0.45)},${w2y(0.3)} L ${w2x(0.15)},${w2y(0.75)} L ${w2x(-0.3)},${w2y(0.45)}`}
                fill="none"
                stroke="#d97706"
                strokeWidth="2"
              />
              <text x={w2x(0) + 27} y={w2y(1.5) + 4} textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#be123c">
                高 +3
              </text>
              <text x={w2x(-1)} y={w2y(3) - 10} textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#be123c">
                寬 −2
              </text>
            </>
          )}
        </g>

        <circle cx={w2x(0)} cy={w2y(0)} r="4.5" fill="#fffefb" stroke="#272b33" strokeWidth="2.4" />
      </svg>

      {/* Zero-Shift Slider Controls: Reset button stays mounted (invisible at 0°) so slider NEVER jumps! */}
      <div className="mt-1 min-h-[34px] flex items-center justify-center gap-2.5">
        <button
          type="button"
          onClick={() => setPlaying(true)}
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#272b33] hover:bg-indigo-700 text-[#fbfaf6] text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
        >
          <Play className="w-3 h-3 fill-current" />
          轉動 90°
        </button>
        <input
          type="range"
          min={0}
          max={90}
          value={angle}
          aria-label="旋轉角度"
          onChange={(e) => {
            const v = Number(e.target.value);
            setPlaying(false);
            setAngle(v);
            if (v >= 89 && !reached90) onReached90();
          }}
          className="w-32 accent-indigo-600 cursor-pointer shrink-0"
        />
        <span className="text-xs font-bold text-stone-600 tabular-nums w-8 text-right shrink-0">
          {angle}°
        </span>
        <button
          type="button"
          tabIndex={angle > 0 ? 0 : -1}
          aria-hidden={angle <= 0}
          onClick={() => {
            setPlaying(false);
            setAngle(0);
          }}
          className={`p-1 rounded-full text-stone-400 hover:text-stone-700 transition-opacity shrink-0 ${
            angle > 0 ? 'opacity-100 cursor-pointer' : 'opacity-0 pointer-events-none'
          }`}
          title="回到 0°"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

// ============================================================================
// FIGURE 4: Point-Slope & Animated Intercept Shift (Section 4 — POE-Driven!)
// ============================================================================
export function PointSlopeFigure({
  animateShiftSeq,
  bValue,
  onBChange,
  highlight,
  onHighlight,
}: {
  animateShiftSeq?: number;
  bValue?: number;
  onBChange?: (v: number) => void;
  highlight?: string | null;
  onHighlight?: (id: string | null) => void;
}) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [px, setPx] = useState(2);
  const [internalB, setInternalB] = useState(-1);
  const [dragging, setDragging] = useState(false);

  const bShift = bValue !== undefined ? bValue : internalB;
  const setBShift = (next: number) => {
    setInternalB(next);
    onBChange?.(next);
  };

  // Triggered when the student answers the POE PredictCard: smoothly lifts line up by +3 (b: -1 -> +2)!
  useEffect(() => {
    if (!animateShiftSeq) return;
    let raf = 0;
    const startB = -1;
    const targetB = 2;
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / 1050);
      const ease = 1 - Math.pow(1 - p, 3);
      setBShift(startB + (targetB - startB) * ease);
      if (p < 1) raf = requestAnimationFrame(tick);
      else setBShift(targetB);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [animateShiftSeq]);

  const vbW = 450;
  const vbH = 305;
  const ox = 195;
  const oy = 196;
  const scale = 42;
  const w2x = (x: number) => ox + x * scale;
  const w2y = (y: number) => oy - y * scale;

  const m = 2;
  const py = m * px + bShift;
  const ax = 1;
  const ay = m * ax + bShift;

  const hlInt = highlight === 'intercept';
  const hlSlope = highlight === 'slope-tri';

  const handleMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragging || !svgRef.current) return;
    const pt = clientToSvg(svgRef.current, e.clientX, e.clientY, vbW, vbH);
    const nx = Math.max(-2, Math.min(2.6, Math.round(((pt.x - ox) / scale) * 5) / 5));
    setPx(nx);
  };

  return (
    <div>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${vbW} ${vbH}`}
        className="w-full h-auto block select-none touch-none"
        onPointerMove={handleMove}
        onPointerUp={() => setDragging(false)}
        onPointerLeave={() => setDragging(false)}
      >
        <BookGrid ox={ox} oy={oy} scale={scale} vbW={vbW} vbH={vbH} xRange={[-4, 5]} yRange={[-2, 4]} />

        {/* Ghost baseline y = 2x - 1 so upward +3 shift is visually unmistakable */}
        {Math.abs(bShift - -1) > 0.1 && (
          <line
            x1={w2x(-3)}
            y1={w2y(m * -3 - 1)}
            x2={w2x(4)}
            y2={w2y(m * 4 - 1)}
            stroke="#cbd5e1"
            strokeWidth="1.8"
            strokeDasharray="5 4"
          />
        )}

        {/* Active Line */}
        <line
          x1={w2x(-4)}
          y1={w2y(m * -4 + bShift)}
          x2={w2x(5)}
          y2={w2y(m * 5 + bShift)}
          stroke="#4f46e5"
          strokeWidth="2.8"
          strokeLinecap="round"
        />

        {/* Slope Triangle A -> P */}
        <g onMouseEnter={() => onHighlight?.('slope-tri')} onMouseLeave={() => onHighlight?.(null)} className="cursor-pointer">
          <line x1={w2x(ax)} y1={w2y(ay)} x2={w2x(px)} y2={w2y(ay)} stroke="#d97706" strokeWidth={hlSlope ? 4.2 : 2.5} strokeDasharray="5 4" />
          <line x1={w2x(px)} y1={w2y(ay)} x2={w2x(px)} y2={w2y(py)} stroke="#059669" strokeWidth={hlSlope ? 4.2 : 2.5} strokeDasharray="5 4" />
        </g>

        {/* y-intercept (0, b) */}
        <g onMouseEnter={() => onHighlight?.('intercept')} onMouseLeave={() => onHighlight?.(null)} className="cursor-pointer">
          {hlInt && <circle cx={w2x(0)} cy={w2y(bShift)} r="14" fill="rgba(225,29,72,0.22)" />}
          <circle cx={w2x(0)} cy={w2y(bShift)} r="6" fill="#e11d48" />
          <text x={w2x(0) - 12} y={w2y(bShift) + 4} textAnchor="end" fontSize="12" fontWeight="800" fill="#be123c">
            y 截距 (0, {fmt(bShift, 1)})
          </text>
        </g>

        {/* Fixed anchor A */}
        <circle cx={w2x(ax)} cy={w2y(ay)} r="5.5" fill="#fffefb" stroke="#4f46e5" strokeWidth="2.8" />
        <text x={w2x(ax) + 10} y={w2y(ay) + 16} fontSize="11.5" fontWeight="700" fill="#4338ca">
          A(1, {fmt(ay, 1)})
        </text>

        {/* Draggable P */}
        <DragHandle
          cx={w2x(px)}
          cy={w2y(py)}
          color="#059669"
          haloColor="rgba(5,150,105,0.2)"
          active={dragging}
          onDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            setDragging(true);
          }}
          label={`P(${fmt(px, 1)}, ${fmt(py, 1)})`}
          labelX={w2x(px) + 14}
          labelY={w2y(py) - 10}
          labelAnchor="start"
        />
      </svg>

      {/* Zero-Shift Isolated Formula Readout & Slider Control */}
      <FigureControlBar
        readout={
          <FixedMathSlot className="gap-1">
            <span>斜截式：</span>
            <span className="math-inline font-bold text-stone-900 ml-1 inline-block min-w-[96px] text-left">
              <Var>y</Var> = <span className="text-indigo-700">2</span>
              <Var>x</Var>{' '}
              {Math.abs(bShift) < 0.05
                ? ''
                : bShift > 0
                  ? `+ ${fmt(bShift, 1)}`
                  : `− ${fmt(-bShift, 1)}`}
            </span>
          </FixedMathSlot>
        }
        actions={
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-rose-700 whitespace-nowrap">平移 y 截距 b</span>
            <input
              type="range"
              min={-2}
              max={2}
              step={0.5}
              value={bShift}
              onChange={(e) => setBShift(Number(e.target.value))}
              className="w-32 accent-rose-600 cursor-pointer"
            />
            <span className="text-xs font-bold text-rose-700 tabular-nums w-9 text-right">
              {bShift < 0 ? `−${fmt(-bShift, 1)}` : fmt(bShift, 1)}
            </span>
          </div>
        }
      />
    </div>
  );
}

// ============================================================================
// FIGURE 5A: Intercepts Area + Live 4-Form Ledger + Normal Vector (Section 5)
// ============================================================================
export function InterceptAndFormsFigure({
  areaSolved,
  showVisualHint,
  demoSeq,
  highlight,
  onHighlight,
  onAreaSolved,
}: {
  areaSolved: boolean;
  showVisualHint?: boolean;
  demoSeq?: number;
  highlight?: string | null;
  onHighlight?: (id: string | null) => void;
  onAreaSolved: () => void;
}) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [aInt, setAInt] = useState(2);
  const [bInt, setBInt] = useState(2);
  const [showNormal, setShowNormal] = useState(false);
  const [drag, setDrag] = useState<'a' | 'b' | null>(null);

  // Smooth Tier-3 Auto-Demo glide to (4, 0) & (0, 3)
  useEffect(() => {
    if (!demoSeq) return;
    let raf = 0;
    const sa = aInt;
    const sb = bInt;
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / 760);
      const ease = 1 - Math.pow(1 - p, 3);
      setAInt(sa + (4 - sa) * ease);
      setBInt(sb + (3 - sb) * ease);
      if (p < 1) raf = requestAnimationFrame(tick);
      else {
        setAInt(4);
        setBInt(3);
        if (!areaSolved) onAreaSolved();
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [demoSeq]);

  const vbW = 450;
  const vbH = 295;
  const ox = 92;
  const oy = 230;
  const scale = 48;
  const w2x = (x: number) => ox + x * scale;
  const w2y = (y: number) => oy - y * scale;

  const area = (aInt * bInt) / 2;
  const isSix = Math.abs(area - 6) < 0.05;

  const handleMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!drag || !svgRef.current) return;
    const pt = clientToSvg(svgRef.current, e.clientX, e.clientY, vbW, vbH);
    let nextA = aInt;
    let nextB = bInt;
    if (drag === 'a') {
      nextA = Math.max(1, Math.min(6, Math.round((pt.x - ox) / scale)));
      setAInt(nextA);
    } else {
      nextB = Math.max(1, Math.min(4, Math.round((oy - pt.y) / scale)));
      setBInt(nextB);
    }
    if (!areaSolved && Math.abs((nextA * nextB) / 2 - 6) < 0.05) {
      onAreaSolved();
    }
  };

  const aR = Math.round(aInt);
  const bR = Math.round(bInt);
  const g = gcd(gcd(bR, aR), aR * bR);
  const A = bR / g;
  const B = aR / g;
  const C = -(aR * bR) / g;
  const fM = reduceFrac(-bR, aR);

  const mx = aInt / 2;
  const my = bInt / 2;
  const nLen = Math.hypot(A, B) || 1;
  const nx = mx + (A / nLen) * 1.45;
  const ny = my + (B / nLen) * 1.45;

  const hlNormal = highlight === 'normal';

  return (
    <div>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${vbW} ${vbH}`}
        className="w-full h-auto block select-none touch-none"
        onPointerMove={handleMove}
        onPointerUp={() => setDrag(null)}
        onPointerLeave={() => setDrag(null)}
      >
        <BookGrid ox={ox} oy={oy} scale={scale} vbW={vbW} vbH={vbH} xRange={[-1, 6]} yRange={[-1, 4]} />

        {/* Shaded Right Triangle */}
        <polygon
          points={`${w2x(0)},${w2y(0)} ${w2x(aInt)},${w2y(0)} ${w2x(0)},${w2y(bInt)}`}
          fill={isSix ? 'rgba(16,185,129,0.2)' : 'rgba(79,70,229,0.1)'}
        />

        {/* Visual Hint Ghost Target at (4, 0) & (0, 3) */}
        {showVisualHint && !areaSolved && (
          <g>
            <line x1={w2x(4)} y1={w2y(0)} x2={w2x(0)} y2={w2y(3)} stroke="#10b981" strokeWidth="2" strokeDasharray="5 4" />
            <circle cx={w2x(4)} cy={w2y(0)} r="13" fill="rgba(16,185,129,0.18)" stroke="#10b981" strokeWidth="2" className="svg-target-pulse" />
            <circle cx={w2x(0)} cy={w2y(3)} r="13" fill="rgba(16,185,129,0.18)" stroke="#10b981" strokeWidth="2" className="svg-target-pulse" />
          </g>
        )}

        {/* Line */}
        <line
          x1={w2x(-2)}
          y1={w2y(bInt * (1 - -2 / aInt))}
          x2={w2x(aInt + 2.5)}
          y2={w2y(bInt * (1 - (aInt + 2.5) / aInt))}
          stroke={isSix ? '#059669' : '#4f46e5'}
          strokeWidth="2.8"
          strokeLinecap="round"
        />

        {/* Normal Vector */}
        {(showNormal || hlNormal) && (
          <g onMouseEnter={() => onHighlight?.('normal')} onMouseLeave={() => onHighlight?.(null)}>
            <line x1={w2x(mx)} y1={w2y(my)} x2={w2x(nx)} y2={w2y(ny)} stroke="#e11d48" strokeWidth={hlNormal ? 4 : 3} strokeLinecap="round" />
            <circle cx={w2x(nx)} cy={w2y(ny)} r="4" fill="#e11d48" />
            <text x={w2x(nx) + 9} y={w2y(ny) - 4} fontSize="12" fontWeight="800" fill="#be123c">
              法向量 n = ({A}, {B}) ⊥ L
            </text>
          </g>
        )}

        <text
          x={w2x(aInt / 3)}
          y={w2y(bInt / 3) + 4}
          textAnchor="middle"
          fontSize="12.5"
          fontWeight="800"
          fill={isSix ? '#047857' : '#475569'}
        >
          面積 = {fmt(area)} {isSix ? '✓' : ''}
        </text>

        <DragHandle
          cx={w2x(aInt)}
          cy={w2y(0)}
          color="#4f46e5"
          haloColor="rgba(79,70,229,0.2)"
          active={drag === 'a'}
          onDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            setDrag('a');
          }}
          label={`(${fmt(aInt, 1)}, 0)`}
          labelY={w2y(0) + 27}
        />

        <DragHandle
          cx={w2x(0)}
          cy={w2y(bInt)}
          color="#059669"
          haloColor="rgba(5,150,105,0.2)"
          active={drag === 'b'}
          onDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            setDrag('b');
          }}
          label={`(0, ${fmt(bInt, 1)})`}
          labelX={w2x(0) - 16}
          labelY={w2y(bInt) + 4}
          labelAnchor="end"
        />
      </svg>

      {/* Compact 2-Column Editorial Parchment 4-Form Strip */}
      <div className="mt-2 rounded-xl bg-[#f4f1e8]/80 px-3.5 py-2.5 space-y-1.5 text-[12.5px]">
        <div className="flex items-center justify-between gap-2">
          <span className="text-indigo-700 font-semibold">截距式</span>
          <span className="math-inline font-bold text-stone-900">
            <Frac num={<Var>x</Var>} den={aR} /> + <Frac num={<Var>y</Var>} den={bR} /> = 1
          </span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-stone-500 font-semibold">一般式</span>
          <span className="math-inline font-bold text-stone-900">
            {A === 1 ? '' : A}
            <Var>x</Var> + {B === 1 ? '' : B}
            <Var>y</Var> − {-C} = 0
          </span>
        </div>
        <div className="min-h-[38px] flex items-center justify-between gap-2">
          <span className="text-stone-500 font-semibold">斜截式</span>
          <span className="math-inline font-bold text-stone-900">
            <Var>y</Var> ={' '}
            {fM.d === 1 && fM.n === -1 ? (
              <span className="text-indigo-700 font-bold">−</span>
            ) : fM.d === 1 && fM.n === 1 ? null : (
              <FracView n={fM.n} d={fM.d} />
            )}
            <Var>x</Var> + {bR}
          </span>
        </div>
        <div className="flex items-center justify-between gap-2 pt-1 border-t border-stone-200/70">
          <span className="text-stone-500 font-semibold">法向量彩蛋</span>
          <FixedToggleButton
            active={showNormal}
            onClick={() => setShowNormal((v) => !v)}
            activeContent={`✓ 法向量 n = (${A}, ${B})`}
            inactiveContent="+ 顯示法向量 n"
            className="px-2.5 py-0.5 rounded-full text-[11.5px] font-semibold"
            activeClass="bg-rose-100 text-rose-800"
            inactiveClass="text-rose-700 hover:bg-rose-50"
          />
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// FIGURE 5B: BRAND-NEW Tap-on-Figure Interaction (Zero Web Checkboxes!)
// Tap directly on the 3 lines that CANNOT be written in Intercept Form!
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

const TAP_LINES: TapLineDef[] = [
  {
    id: 'origin',
    label: 'L₁：y = 2x',
    color: '#4f46e5',
    x1: -1.6,
    y1: -3.2,
    x2: 2,
    y2: 4,
    lx: 2.35,
    ly: 3.35,
    isTarget: true,
    reason: 'L₁ 通過原點，a = b = 0，不能放分母！',
  },
  {
    id: 'normal',
    label: 'L₂：3x + 4y = 12',
    color: '#0284c7',
    x1: -1.4,
    y1: 4.05,
    x2: 5.1,
    y2: -0.825,
    lx: 3.55,
    ly: 0.72,
    isTarget: false,
    reason: 'L₂ 同時有非零截距 (4, 0) 與 (0, 3)，完全可以寫成截距式喔！',
  },
  {
    id: 'horiz',
    label: 'L₃：y = 2',
    color: '#d97706',
    x1: -4,
    y1: 2,
    x2: 5,
    y2: 2,
    lx: 3.7,
    ly: 2.4,
    isTarget: true,
    reason: 'L₃ 是水平線，永不交 x 軸，沒有 x 截距！',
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
    reason: 'L₄ 是鉛直線，永不交 y 軸，沒有 y 截距！',
  },
];

export function InterceptTapFigure({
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

        {TAP_LINES.map((ln) => {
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
              {/* Generous 24px invisible hit zone for effortless touch & click */}
              <line
                x1={w2x(ln.x1)}
                y1={w2y(ln.y1)}
                x2={w2x(ln.x2)}
                y2={w2y(ln.y2)}
                stroke="transparent"
                strokeWidth="24"
              />
              {/* Soft glow halo on hover, found, or Tier-2 hint */}
              {(isHover || isFound || shouldHint) && (
                <line
                  x1={w2x(ln.x1)}
                  y1={w2y(ln.y1)}
                  x2={w2x(ln.x2)}
                  y2={w2y(ln.y2)}
                  stroke={isFound ? '#10b981' : ln.color}
                  strokeWidth={isFound ? 10 : 8}
                  strokeOpacity={isFound ? 0.24 : 0.2}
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

              {/* Line Tag directly inside figure with clean warm paper halo */}
              <text
                x={w2x(ln.lx)}
                y={w2y(ln.ly)}
                textAnchor="middle"
                fontSize="12"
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

      <div className="mt-1 flex items-center justify-center gap-3 text-xs text-stone-500">
        <span>
          已找出 <b className="text-emerald-700">{foundIds.length} / 3</b> 條無法寫成截距式的直線
        </span>
      </div>
    </div>
  );
}

// ============================================================================
// FIGURE 6: Area Proof of Distance Formula + Mirror Reflection (Section 6)
// ============================================================================
export function DistAndReflectFigure({
  highlight,
  onHighlight,
}: {
  highlight?: string | null;
  onHighlight?: (id: string | null) => void;
}) {
  const [tab, setTab] = useState<'dist' | 'reflect'>('dist');
  const svgRef = useRef<SVGSVGElement>(null);
  const [px, setPx] = useState(4);
  const [py, setPy] = useState(4);
  const [rqX, setRqX] = useState(-1.2);
  const [drag, setDrag] = useState<'P' | 'Q' | null>(null);

  const vbW = 680;
  const vbH = 295;
  const ox = 275;
  const oy = 212;
  const scale = 42;
  const w2x = (x: number) => ox + x * scale;
  const w2y = (y: number) => oy - y * scale;

  const raw = 3 * px + 4 * py - 12;
  const dist = Math.abs(raw) / 5;
  const hx = px - (3 * raw) / 25;
  const hy = py - (4 * raw) / 25;
  const yV = (12 - 3 * px) / 4;
  const xU = (12 - 4 * py) / 3;

  const ax = -3, ay = 3, bx = 3, by = 2;
  const optX = ax + (bx - ax) * (ay / (ay + by));
  const totalLen = Math.hypot(rqX - ax, -ay) + Math.hypot(bx - rqX, by);
  const isOpt = Math.abs(rqX - optX) < 0.16;

  const handleMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!drag || !svgRef.current) return;
    const pt = clientToSvg(svgRef.current, e.clientX, e.clientY, vbW, vbH);
    if (drag === 'P') {
      setPx(Math.max(-3, Math.min(5, Math.round(((pt.x - ox) / scale) * 2) / 2)));
      setPy(Math.max(-1, Math.min(4.5, Math.round(((oy - pt.y) / scale) * 2) / 2)));
    } else if (drag === 'Q') {
      let x = Math.max(-4.5, Math.min(4.5, (pt.x - ox) / scale));
      if (Math.abs(x - optX) < 0.16) x = optX;
      setRqX(x);
    }
  };

  const hlPV = highlight === 'pv';
  const hlPU = highlight === 'pu';
  const hlD = highlight === 'alt-d';

  return (
    <div>
      {/* Understated Editorial Underline Tab Switch */}
      <div className="flex items-center justify-center gap-6 border-b border-stone-200/80 mb-3">
        {[
          { id: 'dist' as const, label: '① 面積法推導距離公式' },
          { id: 'reflect' as const, label: '② 鏡像對稱與最短路徑' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`pb-2 text-[13px] font-bold border-b-2 -mb-px transition-colors ${
              tab === t.id
                ? 'border-indigo-600 text-indigo-700'
                : 'border-transparent text-stone-400 hover:text-stone-700'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <svg
        ref={svgRef}
        viewBox={`0 0 ${vbW} ${vbH}`}
        className="w-full h-auto block select-none touch-none"
        onPointerMove={handleMove}
        onPointerUp={() => setDrag(null)}
        onPointerLeave={() => setDrag(null)}
      >
        {tab === 'dist' ? (
          <>
            <BookGrid ox={ox} oy={oy} scale={scale} vbW={vbW} vbH={vbH} xRange={[-5, 8]} yRange={[-1, 4]} />
            <line x1={w2x(-3)} y1={w2y((12 + 9) / 4)} x2={w2x(7)} y2={w2y((12 - 21) / 4)} stroke="#272b33" strokeWidth="2.4" strokeLinecap="round" />
            <polygon points={`${w2x(px)},${w2y(py)} ${w2x(px)},${w2y(yV)} ${w2x(xU)},${w2y(py)}`} fill="rgba(79,70,229,0.09)" />

            <line
              x1={w2x(px)}
              y1={w2y(py)}
              x2={w2x(px)}
              y2={w2y(yV)}
              stroke="#059669"
              strokeWidth={hlPV ? 5 : 2.8}
              strokeLinecap="round"
              onMouseEnter={() => onHighlight?.('pv')}
              onMouseLeave={() => onHighlight?.(null)}
              className="cursor-pointer"
            />
            <line
              x1={w2x(px)}
              y1={w2y(py)}
              x2={w2x(xU)}
              y2={w2y(py)}
              stroke="#d97706"
              strokeWidth={hlPU ? 5 : 2.8}
              strokeLinecap="round"
              onMouseEnter={() => onHighlight?.('pu')}
              onMouseLeave={() => onHighlight?.(null)}
              className="cursor-pointer"
            />
            <line
              x1={w2x(px)}
              y1={w2y(py)}
              x2={w2x(hx)}
              y2={w2y(hy)}
              stroke="#e11d48"
              strokeWidth={hlD ? 5.2 : 3.2}
              strokeLinecap="round"
              onMouseEnter={() => onHighlight?.('alt-d')}
              onMouseLeave={() => onHighlight?.(null)}
              className="cursor-pointer"
            />

            <circle cx={w2x(hx)} cy={w2y(hy)} r="5" fill="#fffefb" stroke="#e11d48" strokeWidth="2.5" />
            <text x={w2x(hx) - 6} y={w2y(hy) + 18} textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#be123c">
              H
            </text>
            <text x={w2x(px) + 10} y={(w2y(py) + w2y(yV)) / 2} fontSize="11.5" fontWeight="800" fill="#047857">
              PV = {fmt(Math.abs(py - yV))}
            </text>
            <text x={(w2x(px) + w2x(xU)) / 2} y={w2y(py) - 10} textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#b45309">
              PU = {fmt(Math.abs(px - xU))}
            </text>

            <DragHandle
              cx={w2x(px)}
              cy={w2y(py)}
              color="#4f46e5"
              haloColor="rgba(79,70,229,0.2)"
              active={drag === 'P'}
              onDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                setDrag('P');
              }}
              label={`P(${fmt(px, 1)}, ${fmt(py, 1)})`}
              labelX={w2x(px) + 15}
              labelY={w2y(py) - 10}
              labelAnchor="start"
            />
          </>
        ) : (
          <>
            <BookGrid ox={325} oy={162} scale={38} vbW={vbW} vbH={vbH} xRange={[-7, 7]} yRange={[-3, 3]} />
            <rect x="12" y="162" width={vbW - 24} height={vbH - 174} fill="rgba(2,132,199,0.045)" />
            <line x1="12" y1="162" x2={vbW - 12} y2="162" stroke="#0284c7" strokeWidth="2.6" />

            <line x1={325 + bx * 38} y1={162 - by * 38} x2={325 + bx * 38} y2={162 + by * 38} stroke="#a8a29e" strokeDasharray="4 4" strokeWidth="1.5" />
            <line x1={325 + ax * 38} y1={162 - ay * 38} x2={325 + bx * 38} y2={162 + by * 38} stroke="#f59e0b" strokeDasharray="6 4" strokeWidth="1.8" />
            <line x1={325 + rqX * 38} y1={162} x2={325 + bx * 38} y2={162 + by * 38} stroke="#0284c7" strokeDasharray="5 4" strokeWidth="2.3" />
            <polyline
              points={`${325 + ax * 38},${162 - ay * 38} ${325 + rqX * 38},162 ${325 + bx * 38},${162 - by * 38}`}
              fill="none"
              stroke={isOpt ? '#059669' : '#4f46e5'}
              strokeWidth={isOpt ? 3.5 : 2.8}
              strokeLinejoin="round"
            />

            <circle cx={325 + ax * 38} cy={162 - ay * 38} r="5.5" fill="#fffefb" stroke="#4f46e5" strokeWidth="2.8" />
            <text x={325 + ax * 38} y={162 - ay * 38 - 12} textAnchor="middle" fontSize="12" fontWeight="800" fill="#4338ca">
              A(−3, 3)
            </text>
            <circle cx={325 + bx * 38} cy={162 - by * 38} r="5.5" fill="#fffefb" stroke="#e11d48" strokeWidth="2.8" />
            <text x={325 + bx * 38} y={162 - by * 38 - 12} textAnchor="middle" fontSize="12" fontWeight="800" fill="#be123c">
              B(3, 2)
            </text>
            <circle cx={325 + bx * 38} cy={162 + by * 38} r="5.5" fill="#fffefb" stroke="#0284c7" strokeWidth="2.8" />
            <text x={325 + bx * 38} y={162 + by * 38 + 20} textAnchor="middle" fontSize="12" fontWeight="800" fill="#0369a1">
              對稱點 B′(3, −2)
            </text>

            <DragHandle
              cx={325 + rqX * 38}
              cy={162}
              color={isOpt ? '#059669' : '#d97706'}
              haloColor={isOpt ? 'rgba(5,150,105,0.22)' : 'rgba(217,119,6,0.2)'}
              active={drag === 'Q'}
              onDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                setDrag('Q');
              }}
              label={`Q(${fmt(rqX, 1)}, 0)`}
              labelY={192}
            />
          </>
        )}
      </svg>

      <div className="mt-1 text-center text-[13.5px] text-stone-600">
        {tab === 'dist' ? (
          <span>
            即時距離：<Var>d</Var> ={' '}
            <Frac
              num={`|3(${fmt(px, 1)}) + 4(${fmt(py, 1)}) − 12|`}
              den={
                <Sqrt>
                  3<sup className="math-sup">2</sup> + 4<sup className="math-sup">2</sup>
                </Sqrt>
              }
            />{' '}
            = <Frac num={fmt(Math.abs(raw), 1)} den="5" /> = <b className="text-rose-600">{fmt(dist)}</b>
          </span>
        ) : (
          <span>
            折線總長 AQ + QB = <b className={isOpt ? 'text-emerald-700' : 'text-indigo-700'}>{fmt(totalLen)}</b>
            {isOpt ? ' · ✓ 三點共線，達成最短路徑！' : ' · 拖動 Q 讓 A−Q−B′ 連成直線'}
          </span>
        )}
      </div>
    </div>
  );
}
