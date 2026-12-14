import { useEffect, useRef, useState } from 'react';
import { Play, RotateCcw } from 'lucide-react';
import { Frac, Sqrt, Var } from '../components/MathFormula';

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

/** Shared helper: convert pointer client coords into SVG viewBox coordinates */
function clientToSvg(svg: SVGSVGElement, clientX: number, clientY: number, vbW: number, vbH: number) {
  const rect = svg.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * vbW,
    y: ((clientY - rect.top) / rect.height) * vbH,
  };
}

/** Shared Coordinate Grid SVG Fragment */
function GridLayer({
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
          y1={10}
          x2={ox + x * scale}
          y2={vbH - 10}
          stroke={x === 0 ? '#64748b' : '#e2e8f0'}
          strokeWidth={x === 0 ? 1.8 : 1}
        />
      ))}
      {ys.map((y) => (
        <line
          key={`gy-${y}`}
          x1={10}
          y1={oy - y * scale}
          x2={vbW - 10}
          y2={oy - y * scale}
          stroke={y === 0 ? '#64748b' : '#e2e8f0'}
          strokeWidth={y === 0 ? 1.8 : 1}
        />
      ))}
      {/* Arrows */}
      <polygon points={`${vbW - 6},${oy} ${vbW - 15},${oy - 4.5} ${vbW - 15},${oy + 4.5}`} fill="#64748b" />
      <polygon points={`${ox},6 ${ox - 4.5},15 ${ox + 4.5},15`} fill="#64748b" />
      <text x={vbW - 16} y={oy + 17} fontSize="13" fontStyle="italic" fontWeight="700" fill="#475569" fontFamily="Georgia, serif">
        x
      </text>
      <text x={ox + 12} y={17} fontSize="13" fontStyle="italic" fontWeight="700" fill="#475569" fontFamily="Georgia, serif">
        y
      </text>
      {/* Ticks */}
      {xs.map(
        (x) =>
          x !== 0 && (
            <text
              key={`tx-${x}`}
              x={ox + x * scale}
              y={oy + 15}
              textAnchor="middle"
              fontSize="10.5"
              fontWeight="700"
              fill="#94a3b8"
              fontFamily="ui-monospace, monospace"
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
              y={oy - y * scale + 3.5}
              textAnchor="end"
              fontSize="10.5"
              fontWeight="700"
              fill="#94a3b8"
              fontFamily="ui-monospace, monospace"
            >
              {y}
            </text>
          )
      )}
      <text x={ox - 8} y={oy + 14} textAnchor="end" fontSize="10.5" fontWeight="700" fill="#64748b">
        O
      </text>
    </g>
  );
}

// ============================================================================
// FIGURE 1: Slope Staircase & Unit Step (Section 1)
// ============================================================================
export function SlopeStairFigure({
  goalReached,
  onGoalReached,
}: {
  goalReached: boolean;
  onGoalReached: () => void;
}) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [bx, setBx] = useState(1);
  const [by, setBy] = useState(3);
  const [showSimilar, setShowSimilar] = useState(false);
  const [dragging, setDragging] = useState(false);

  const ax = -1;
  const ay = 0;
  const vbW = 640;
  const vbH = 310;
  const ox = 250;
  const oy = 215;
  const scale = 46;
  const w2x = (x: number) => ox + x * scale;
  const w2y = (y: number) => oy - y * scale;

  const dx = bx - ax;
  const dy = by - ay;
  const fM = reduceFrac(dy, dx);

  // Extended line
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;

  const handleMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragging || !svgRef.current) return;
    const pt = clientToSvg(svgRef.current, e.clientX, e.clientY, vbW, vbH);
    const nx = Math.max(-3, Math.min(5, Math.round((pt.x - ox) / scale)));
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
        <GridLayer ox={ox} oy={oy} scale={scale} vbW={vbW} vbH={vbH} xRange={[-5, 8]} yRange={[-2, 4]} />

        {/* Extended Line */}
        <line
          x1={w2x(ax - ux * 12)}
          y1={w2y(ay - uy * 12)}
          x2={w2x(ax + ux * 12)}
          y2={w2y(ay + uy * 12)}
          stroke={fM.undef ? '#e11d48' : '#4f46e5'}
          strokeWidth="2.8"
        />

        {/* Staircase Triangle */}
        {!fM.undef && (
          <g>
            <polygon
              points={`${w2x(ax)},${w2y(ay)} ${w2x(bx)},${w2y(ay)} ${w2x(bx)},${w2y(by)}`}
              fill="rgba(79, 70, 229, 0.09)"
            />
            <line
              x1={w2x(ax)}
              y1={w2y(ay)}
              x2={w2x(bx)}
              y2={w2y(ay)}
              stroke="#d97706"
              strokeWidth="3"
              strokeDasharray="6 4"
            />
            <line
              x1={w2x(bx)}
              y1={w2y(ay)}
              x2={w2x(bx)}
              y2={w2y(by)}
              stroke="#059669"
              strokeWidth="3"
              strokeDasharray="6 4"
            />
            {/* Unit Step (width 1, height m) */}
            <polygon
              points={`${w2x(ax)},${w2y(ay)} ${w2x(ax + 1)},${w2y(ay)} ${w2x(ax + 1)},${w2y(ay + dy / dx)}`}
              fill="rgba(217, 119, 6, 0.22)"
              stroke="#4f46e5"
              strokeWidth="1.6"
            />
            {/* Labels Δx, Δy */}
            <rect x={(w2x(ax) + w2x(bx)) / 2 - 32} y={w2y(ay) + 8} width="64" height="22" rx="7" fill="#fffbeb" stroke="#fcd34d" />
            <text x={(w2x(ax) + w2x(bx)) / 2} y={w2y(ay) + 23} textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#b45309">
              Δx = {dx >= 0 ? `+${dx}` : dx}
            </text>
            <rect x={w2x(bx) + 8} y={(w2y(ay) + w2y(by)) / 2 - 11} width="64" height="22" rx="7" fill="#ecfdf5" stroke="#6ee7b7" />
            <text x={w2x(bx) + 40} y={(w2y(ay) + w2y(by)) / 2 + 4} textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#047857">
              Δy = {dy >= 0 ? `+${dy}` : dy}
            </text>
          </g>
        )}

        {/* Similar Double Triangle Overlay */}
        {showSimilar && !fM.undef && (
          <g>
            <polyline
              points={`${w2x(ax)},${w2y(ay)} ${w2x(ax + dx * 2)},${w2y(ay)} ${w2x(ax + dx * 2)},${w2y(ay + dy * 2)}`}
              fill="none"
              stroke="#0284c7"
              strokeWidth="2"
              strokeDasharray="4 4"
            />
          </g>
        )}

        {/* Target Ghost Ring at (2, 2) until reached */}
        {!goalReached && (
          <g>
            <circle cx={w2x(2)} cy={w2y(2)} r="13" fill="rgba(16,185,129,0.12)" stroke="#10b981" strokeWidth="2" strokeDasharray="4 3" />
            <text x={w2x(2)} y={w2y(2) - 18} textAnchor="middle" fontSize="11" fontWeight="800" fill="#047857">
              把 B 拖到 (2, 2)
            </text>
          </g>
        )}

        {/* Point A */}
        <circle cx={w2x(ax)} cy={w2y(ay)} r="6" fill="#fff" stroke="#4f46e5" strokeWidth="3" />
        <text x={w2x(ax) - 6} y={w2y(ay) - 12} textAnchor="end" fontSize="12" fontWeight="800" fill="#4338ca">
          A(−1, 0)
        </text>

        {/* Draggable Point B */}
        <g
          className="cursor-grab active:cursor-grabbing"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            setDragging(true);
          }}
        >
          <circle cx={w2x(bx)} cy={w2y(by)} r="20" fill="transparent" />
          <circle cx={w2x(bx)} cy={w2y(by)} r="13" fill="rgba(2,132,199,0.16)" />
          <circle cx={w2x(bx)} cy={w2y(by)} r="8" fill="#fff" stroke="#0284c7" strokeWidth="3.2" />
          <text x={w2x(bx)} y={w2y(by) - 15} textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#0369a1">
            B({bx}, {by})
          </text>
        </g>
      </svg>

      {/* Clean Interactive Readout Strip */}
      <div className="mt-2 pt-2.5 border-t border-slate-200/70 flex items-center justify-between flex-wrap gap-2 px-1">
        <div className="text-sm font-semibold text-slate-700 flex items-center gap-2">
          <span>目前斜率：</span>
          {fM.undef ? (
            <span className="text-rose-600 font-bold">分母 Δx = 0（無意義）</span>
          ) : (
            <span className="inline-flex items-center gap-1.5">
              <Var>m</Var> = <Frac num={<span className="text-emerald-700">{dy}</span>} den={<span className="text-amber-700">{dx}</span>} /> = <FracView n={fM.n} d={fM.d} />
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={() => setShowSimilar((v) => !v)}
          className={`px-3 py-1 rounded-full text-xs font-bold border transition-colors ${
            showSimilar
              ? 'bg-sky-50 text-sky-700 border-sky-300'
              : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
          }`}
        >
          {showSimilar ? '✓ 已疊加 2 倍相似階梯' : '疊加 2 倍相似階梯'}
        </button>
      </div>
    </div>
  );
}

// ============================================================================
// FIGURE 2: 360° Rotatable Slope Dial (Section 2)
// ============================================================================
export function SlopeDialFigure({ onTriedVertical }: { onTriedVertical: () => void }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [deg, setDeg] = useState(34);
  const [dragging, setDragging] = useState(false);

  const vbW = 640;
  const vbH = 260;
  const cx = 210;
  const cy = 135;
  const R = 92;

  const rad = (deg * Math.PI) / 180;
  const dx = Math.cos(rad);
  const dy = Math.sin(rad);
  const isVert = Math.abs(Math.cos(rad)) < 0.035;
  const isHoriz = Math.abs(Math.sin(rad)) < 0.035;
  const mVal = isVert ? Infinity : isHoriz ? 0 : Math.tan(rad);

  const setPreset = (d: number) => {
    setDeg(d);
    if (d === 90) onTriedVertical();
  };

  const handleMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragging || !svgRef.current) return;
    const pt = clientToSvg(svgRef.current, e.clientX, e.clientY, vbW, vbH);
    let a = (Math.atan2(cy - pt.y, pt.x - cx) * 180) / Math.PI;
    // Snap cleanly near 0°, 90°, 180°, -90°
    if (Math.abs(a - 90) < 5 || Math.abs(a + 90) < 5) {
      a = 90;
      onTriedVertical();
    } else if (Math.abs(a) < 5) a = 0;
    else if (Math.abs(Math.abs(a) - 180) < 5) a = 180;
    else a = Math.round(a);
    setDeg(a);
  };

  const hx = cx + dx * R;
  const hy = cy - dy * R;

  return (
    <div>
      <div className="flex flex-col sm:flex-row items-center gap-4">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${vbW} ${vbH}`}
          className="w-full h-auto block select-none touch-none"
          onPointerMove={handleMove}
          onPointerUp={() => setDragging(false)}
          onPointerLeave={() => setDragging(false)}
        >
          {/* Dial Circle & Axes */}
          <circle cx={cx} cy={cy} r={R} fill="#fff" stroke="#e2e8f0" strokeWidth="1.5" strokeDasharray="4 4" />
          <line x1={cx - R - 28} y1={cy} x2={cx + R + 28} y2={cy} stroke="#94a3b8" strokeWidth="1.5" />
          <line x1={cx} y1={cy - R - 22} x2={cx} y2={cy + R + 22} stroke="#94a3b8" strokeWidth="1.5" />

          {/* Run & Rise inside dial */}
          {!isVert && !isHoriz && (
            <g>
              <line x1={cx} y1={cy} x2={hx} y2={cy} stroke="#d97706" strokeWidth="2.5" strokeDasharray="4 3" />
              <line x1={hx} y1={cy} x2={hx} y2={hy} stroke="#059669" strokeWidth="2.5" strokeDasharray="4 3" />
            </g>
          )}

          {/* Rotating Line */}
          <line
            x1={cx - dx * (R + 24)}
            y1={cy + dy * (R + 24)}
            x2={cx + dx * (R + 24)}
            y2={cy - dy * (R + 24)}
            stroke={isVert ? '#e11d48' : isHoriz ? '#059669' : '#4f46e5'}
            strokeWidth="3.2"
            strokeLinecap="round"
          />

          <circle cx={cx} cy={cy} r="4.5" fill="#0f172a" />

          {/* Draggable Rotation Handle */}
          <g
            className="cursor-grab active:cursor-grabbing"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              setDragging(true);
            }}
          >
            <circle cx={hx} cy={hy} r="22" fill="transparent" />
            <circle cx={hx} cy={hy} r="13" fill={isVert ? 'rgba(225,29,72,0.18)' : 'rgba(79,70,229,0.16)'} />
            <circle cx={hx} cy={hy} r="8" fill="#fff" stroke={isVert ? '#e11d48' : '#4f46e5'} strokeWidth="3.2" />
          </g>

          {/* Right side Live Telemetry Card inside SVG */}
          <rect x="360" y="34" width="256" height="190" rx="16" fill="#fff" stroke={isVert ? '#fda4af' : '#e2e8f0'} strokeWidth="1.5" />
          <text x="488" y="64" textAnchor="middle" fontSize="12" fontWeight="800" fill="#64748b">
            傾斜角度：{Math.round(deg)}°
          </text>
          <text
            x="488"
            y="108"
            textAnchor="middle"
            fontSize={isVert ? '20' : '26'}
            fontWeight="900"
            fill={isVert ? '#be123c' : isHoriz ? '#047857' : mVal > 0 ? '#4f46e5' : '#e11d48'}
            fontFamily="Georgia, serif"
          >
            {isVert ? '斜率無意義！' : `m = ${isHoriz ? '0' : mVal.toFixed(2)}`}
          </text>
          <text x="488" y="146" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#475569">
            {isVert
              ? '水平位移 Δx = 0（不可除以 0）'
              : isHoriz
                ? '鉛直位移 Δy = 0 → 水平線'
                : mVal > 0
                  ? '由左往右上坡（正斜率）'
                  : '由左往右下坡（負斜率）'}
          </text>
          <text x="488" y="182" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#94a3b8">
            拖動左側圓點旋轉，或按下方快選
          </text>
        </svg>
      </div>

      <div className="mt-2 pt-2.5 border-t border-slate-200/70 flex items-center justify-center flex-wrap gap-2">
        {[
          { lbl: '↗ 正斜率 (34°)', d: 34 },
          { lbl: '↘ 負斜率 (−56°)', d: -56 },
          { lbl: '→ 水平線 (0°)', d: 0 },
          { lbl: '↑ 鉛直線 (90°)', d: 90 },
        ].map((p) => (
          <button
            key={p.d}
            type="button"
            onClick={() => setPreset(p.d)}
            className={`px-3 py-1 rounded-full text-xs font-bold border transition-colors ${
              Math.abs(deg - p.d) < 3
                ? 'bg-indigo-600 text-white border-indigo-600'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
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
// FIGURE 3: 90° Rotation Proof of m1 * m2 = -1 (Section 3)
// ============================================================================
export function PerpRotationFigure({
  reached90,
  onReached90,
}: {
  reached90: boolean;
  onReached90: () => void;
}) {
  const [angle, setAngle] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    const t0 = performance.now();
    const startA = angle >= 89 ? 0 : angle;
    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / 1000);
      const eased = 1 - Math.pow(1 - p, 3);
      const next = Math.round(startA + (90 - startA) * eased);
      setAngle(next);
      if (p < 1) {
        raf = requestAnimationFrame(step);
      } else {
        setPlaying(false);
        if (!reached90) onReached90();
      }
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  const vbW = 640;
  const vbH = 300;
  const ox = 310;
  const oy = 220;
  const scale = 48;
  const w2x = (x: number) => ox + x * scale;
  const w2y = (y: number) => oy - y * scale;

  const rad = (angle * Math.PI) / 180;
  const rot = (x: number, y: number) => ({
    x: x * Math.cos(rad) - y * Math.sin(rad),
    y: x * Math.sin(rad) + y * Math.cos(rad),
  });
  const rC = rot(3, 0);
  const rB = rot(3, 2);

  return (
    <div>
      <svg viewBox={`0 0 ${vbW} ${vbH}`} className="w-full h-auto block select-none">
        <GridLayer ox={ox} oy={oy} scale={scale} vbW={vbW} vbH={vbH} xRange={[-6, 6]} yRange={[-1, 4]} />

        {/* Original Line L1 */}
        <line x1={w2x(-6)} y1={w2y(-4)} x2={w2x(6)} y2={w2y(4)} stroke="#4f46e5" strokeWidth="2.6" />

        {/* Blue Triangle (+3, +2) */}
        <polygon
          points={`${w2x(0)},${w2y(0)} ${w2x(3)},${w2y(0)} ${w2x(3)},${w2y(2)}`}
          fill="rgba(79,70,229,0.14)"
          stroke="#4f46e5"
          strokeWidth="2.2"
        />
        <text x={w2x(1.5)} y={w2y(0) + 18} textAnchor="middle" fontSize="12" fontWeight="800" fill="#3730a3">
          寬 +3
        </text>
        <text x={w2x(3) + 24} y={w2y(1) + 4} textAnchor="middle" fontSize="12" fontWeight="800" fill="#3730a3">
          高 +2
        </text>

        {/* Rotated Line L2 */}
        {angle > 2 && (
          <line
            x1={w2x(-rB.x * 3)}
            y1={w2y(-rB.y * 3)}
            x2={w2x(rB.x * 3)}
            y2={w2y(rB.y * 3)}
            stroke="#e11d48"
            strokeWidth={angle >= 88 ? 2.8 : 2}
            strokeDasharray={angle >= 88 ? undefined : '6 4'}
          />
        )}

        {/* Rotated Crimson Triangle */}
        <polygon
          points={`${w2x(0)},${w2y(0)} ${w2x(rC.x)},${w2y(rC.y)} ${w2x(rB.x)},${w2y(rB.y)}`}
          fill="rgba(225,29,72,0.16)"
          stroke="#e11d48"
          strokeWidth="2.4"
        />

        {/* Right-Angle Marker & New Leg Labels at 90° */}
        {angle >= 88 && (
          <g>
            <path
              d={`M ${w2x(0.45)},${w2y(0.3)} L ${w2x(0.15)},${w2y(0.75)} L ${w2x(-0.3)},${w2y(0.45)}`}
              fill="none"
              stroke="#d97706"
              strokeWidth="2"
            />
            <text x={w2x(0) + 32} y={w2y(1.5) + 4} textAnchor="middle" fontSize="12" fontWeight="800" fill="#be123c">
              高 +3
            </text>
            <text x={w2x(-1)} y={w2y(3) - 10} textAnchor="middle" fontSize="12" fontWeight="800" fill="#be123c">
              寬 −2
            </text>
          </g>
        )}

        <circle cx={w2x(0)} cy={w2y(0)} r="5" fill="#fff" stroke="#0f172a" strokeWidth="2.5" />
      </svg>

      {/* Tactile Rotation Slider + Play */}
      <div className="mt-2 pt-2.5 border-t border-slate-200/70 flex items-center justify-center flex-wrap gap-3">
        <button
          type="button"
          onClick={() => setPlaying(true)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-colors"
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          播放 90° 旋轉
        </button>
        <div className="flex items-center gap-2.5">
          <span className="text-xs font-bold text-slate-500">旋轉角度</span>
          <input
            type="range"
            min={0}
            max={90}
            value={angle}
            onChange={(e) => {
              const v = Number(e.target.value);
              setPlaying(false);
              setAngle(v);
              if (v >= 89 && !reached90) onReached90();
            }}
            className="w-40 accent-indigo-600 cursor-pointer"
          />
          <span className="text-xs font-extrabold text-indigo-700 tabular-nums w-9 text-right">{angle}°</span>
        </div>
        {angle > 0 && (
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setAngle(0);
            }}
            className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100"
            title="重置角度"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// FIGURE 4: Sliding Point P(x, y) on y - 3 = 2(x - 1) & Slope-Intercept Shift
// ============================================================================
export function PointSlopeFigure() {
  const svgRef = useRef<SVGSVGElement>(null);
  const [px, setPx] = useState(2.2);
  const [bShift, setBShift] = useState(1);
  const [dragging, setDragging] = useState(false);

  const vbW = 640;
  const vbH = 290;
  const ox = 290;
  const oy = 185;
  const scale = 42;
  const w2x = (x: number) => ox + x * scale;
  const w2y = (y: number) => oy - y * scale;

  const m = 2;
  const py = m * px + bShift;
  const ax = 1;
  const ay = m * ax + bShift;

  const handleMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragging || !svgRef.current) return;
    const pt = clientToSvg(svgRef.current, e.clientX, e.clientY, vbW, vbH);
    const nx = Math.max(-2.5, Math.min(3, Math.round(((pt.x - ox) / scale) * 5) / 5));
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
        <GridLayer ox={ox} oy={oy} scale={scale} vbW={vbW} vbH={vbH} xRange={[-6, 7]} yRange={[-2, 4]} />

        <line x1={w2x(-4)} y1={w2y(m * -4 + bShift)} x2={w2x(5)} y2={w2y(m * 5 + bShift)} stroke="#4f46e5" strokeWidth="2.8" />

        {/* Dynamic triangle A -> P */}
        <line x1={w2x(ax)} y1={w2y(ay)} x2={w2x(px)} y2={w2y(ay)} stroke="#d97706" strokeWidth="2.4" strokeDasharray="5 4" />
        <line x1={w2x(px)} y1={w2y(ay)} x2={w2x(px)} y2={w2y(py)} stroke="#059669" strokeWidth="2.4" strokeDasharray="5 4" />

        {/* y-intercept (0, b) */}
        <circle cx={w2x(0)} cy={w2y(bShift)} r="6" fill="#e11d48" />
        <text x={w2x(0) - 12} y={w2y(bShift) + 4} textAnchor="end" fontSize="11.5" fontWeight="800" fill="#be123c">
          y 截距 (0, {bShift})
        </text>

        {/* Anchor point A */}
        <circle cx={w2x(ax)} cy={w2y(ay)} r="6" fill="#fff" stroke="#4f46e5" strokeWidth="3" />
        <text x={w2x(ax) + 10} y={w2y(ay) + 16} fontSize="11.5" fontWeight="800" fill="#4338ca">
          A({ax}, {ay})
        </text>

        {/* Draggable Point P */}
        <g
          className="cursor-grab active:cursor-grabbing"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            setDragging(true);
          }}
        >
          <circle cx={w2x(px)} cy={w2y(py)} r="22" fill="transparent" />
          <circle cx={w2x(px)} cy={w2y(py)} r="13" fill="rgba(5,150,105,0.16)" />
          <circle cx={w2x(px)} cy={w2y(py)} r="8" fill="#fff" stroke="#059669" strokeWidth="3" />
          <text x={w2x(px) + 12} y={w2y(py) - 10} fontSize="12" fontWeight="800" fill="#047857">
            P({fmt(px, 1)}, {fmt(py, 1)})
          </text>
        </g>
      </svg>

      <div className="mt-2 pt-2.5 border-t border-slate-200/70 flex items-center justify-between flex-wrap gap-3 px-1">
        <div className="text-xs sm:text-sm font-semibold text-slate-700">
          斜截式：<Var>y</Var> = <span className="text-indigo-700 font-bold">2</span>
          <Var>x</Var> {bShift === 0 ? '' : bShift > 0 ? `+ ${bShift}` : `− ${-bShift}`}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-rose-700">平移截距 b</span>
          <input
            type="range"
            min={-2}
            max={2}
            step={1}
            value={bShift}
            onChange={(e) => setBShift(Number(e.target.value))}
            className="w-28 accent-rose-600 cursor-pointer"
          />
          <span className="text-xs font-extrabold text-rose-700 tabular-nums w-5 text-right">{bShift}</span>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// FIGURE 5: Intercepts Area + Live 4-Form Comparison + Normal Vector (Section 5)
// ============================================================================
export function InterceptAndFormsFigure({
  areaSolved,
  onAreaSolved,
}: {
  areaSolved: boolean;
  onAreaSolved: () => void;
}) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [aInt, setAInt] = useState(2);
  const [bInt, setBInt] = useState(2);
  const [showNormal, setShowNormal] = useState(false);
  const [drag, setDrag] = useState<'a' | 'b' | null>(null);

  const vbW = 640;
  const vbH = 290;
  const ox = 230;
  const oy = 215;
  const scale = 44;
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

  // Line: bInt * x + aInt * y - aInt*bInt = 0
  const g = gcd(gcd(bInt, aInt), aInt * bInt);
  const A = bInt / g;
  const B = aInt / g;
  const C = -(aInt * bInt) / g;
  const fM = reduceFrac(-bInt, aInt);

  // Normal vector arrow from midpoint
  const mx = aInt / 2;
  const my = bInt / 2;
  const nLen = Math.hypot(A, B) || 1;
  const nx = mx + (A / nLen) * 1.45;
  const ny = my + (B / nLen) * 1.45;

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
        <GridLayer ox={ox} oy={oy} scale={scale} vbW={vbW} vbH={vbH} xRange={[-4, 8]} yRange={[-1, 4]} />

        {/* Shaded Area Triangle */}
        <polygon
          points={`${w2x(0)},${w2y(0)} ${w2x(aInt)},${w2y(0)} ${w2x(0)},${w2y(bInt)}`}
          fill={isSix ? 'rgba(16,185,129,0.2)' : 'rgba(79,70,229,0.1)'}
        />

        {/* Extended Line */}
        <line
          x1={w2x(-2)}
          y1={w2y(bInt * (1 - -2 / aInt))}
          x2={w2x(aInt + 2.5)}
          y2={w2y(bInt * (1 - (aInt + 2.5) / aInt))}
          stroke={isSix ? '#059669' : '#4f46e5'}
          strokeWidth="2.8"
        />

        {/* Normal Vector n = (A, B) */}
        {showNormal && (
          <g>
            <line x1={w2x(mx)} y1={w2y(my)} x2={w2x(nx)} y2={w2y(ny)} stroke="#e11d48" strokeWidth="3" />
            <circle cx={w2x(nx)} cy={w2y(ny)} r="4" fill="#e11d48" />
            <text x={w2x(nx) + 8} y={w2y(ny) - 4} fontSize="11.5" fontWeight="800" fill="#be123c">
              法向量 n = ({A}, {B}) ⊥ L
            </text>
          </g>
        )}

        {/* Area Badge inside triangle */}
        <text
          x={w2x(aInt / 3)}
          y={w2y(bInt / 3) + 4}
          textAnchor="middle"
          fontSize="12.5"
          fontWeight="800"
          fill={isSix ? '#047857' : '#334155'}
        >
          面積 = {fmt(area)} {isSix ? '✓' : ''}
        </text>

        {/* Draggable x-intercept A(a, 0) */}
        <g
          className="cursor-grab active:cursor-grabbing"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            setDrag('a');
          }}
        >
          <circle cx={w2x(aInt)} cy={w2y(0)} r="22" fill="transparent" />
          <circle cx={w2x(aInt)} cy={w2y(0)} r="13" fill="rgba(79,70,229,0.16)" />
          <circle cx={w2x(aInt)} cy={w2y(0)} r="8" fill="#fff" stroke="#4f46e5" strokeWidth="3.2" />
          <text x={w2x(aInt)} y={w2y(0) + 28} textAnchor="middle" fontSize="12" fontWeight="800" fill="#3730a3">
            ({aInt}, 0)
          </text>
        </g>

        {/* Draggable y-intercept B(0, b) */}
        <g
          className="cursor-grab active:cursor-grabbing"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            setDrag('b');
          }}
        >
          <circle cx={w2x(0)} cy={w2y(bInt)} r="22" fill="transparent" />
          <circle cx={w2x(0)} cy={w2y(bInt)} r="13" fill="rgba(5,150,105,0.16)" />
          <circle cx={w2x(0)} cy={w2y(bInt)} r="8" fill="#fff" stroke="#059669" strokeWidth="3.2" />
          <text x={w2x(0) - 16} y={w2y(bInt) + 4} textAnchor="end" fontSize="12" fontWeight="800" fill="#047857">
            (0, {bInt})
          </text>
        </g>
      </svg>

      {/* Live 4-Form Grid */}
      <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs sm:text-[13px]">
        <div className="rounded-xl bg-white border border-indigo-200 px-3 py-2 flex items-center justify-between">
          <span className="font-bold text-indigo-600">截距式</span>
          <span className="math-inline font-bold text-slate-900">
            <Frac num={<Var>x</Var>} den={aInt} /> + <Frac num={<Var>y</Var>} den={bInt} /> = 1
          </span>
        </div>
        <div className="rounded-xl bg-white border border-slate-200 px-3 py-2 flex items-center justify-between">
          <span className="font-bold text-slate-500">一般式</span>
          <span className="math-inline font-bold text-slate-900">
            {A === 1 ? '' : A}
            <Var>x</Var> + {B === 1 ? '' : B}
            <Var>y</Var> − {-C} = 0
          </span>
        </div>
        <div className="rounded-xl bg-white border border-slate-200 px-3 py-2 flex items-center justify-between">
          <span className="font-bold text-slate-500">斜截式</span>
          <span className="math-inline font-bold text-slate-900">
            <Var>y</Var> = <FracView n={fM.n} d={fM.d} />
            <Var>x</Var> + {bInt}
          </span>
        </div>
        <div className="rounded-xl bg-white border border-slate-200 px-3 py-2 flex items-center justify-between">
          <span className="font-bold text-slate-500">法向量</span>
          <button
            type="button"
            onClick={() => setShowNormal((v) => !v)}
            className={`px-2.5 py-0.5 rounded-full text-xs font-bold border transition-colors ${
              showNormal ? 'bg-rose-50 text-rose-700 border-rose-300' : 'bg-slate-50 text-slate-600 border-slate-200'
            }`}
          >
            {showNormal ? `✓ 顯示 n=(${A}, ${B})` : '顯示法向量 n'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// FIGURE 6: Area Proof of Distance Formula + Mirror Reflection (Section 6)
// ============================================================================
export function DistAndReflectFigure() {
  const [tab, setTab] = useState<'dist' | 'reflect'>('dist');
  const svgRef = useRef<SVGSVGElement>(null);
  const [px, setPx] = useState(4);
  const [py, setPy] = useState(4);
  const [rqX, setRqX] = useState(-1.2);
  const [drag, setDrag] = useState<'P' | 'Q' | null>(null);

  const vbW = 640;
  const vbH = 300;
  const ox = 270;
  const oy = 215;
  const scale = 42;
  const w2x = (x: number) => ox + x * scale;
  const w2y = (y: number) => oy - y * scale;

  // Line 3x + 4y - 12 = 0
  const raw = 3 * px + 4 * py - 12;
  const dist = Math.abs(raw) / 5;
  const hx = px - (3 * raw) / 25;
  const hy = py - (4 * raw) / 25;
  const yV = (12 - 3 * px) / 4;
  const xU = (12 - 4 * py) / 3;

  // Reflection Tab: A(-3, 3), B(3, 2), B'(3, -2), mirror y = 0
  const ax = -3, ay = 3, bx = 3, by = 2;
  const optX = ax + (bx - ax) * (ay / (ay + by)); // 0.6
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

  return (
    <div>
      <div className="flex items-center justify-center gap-2 mb-2.5">
        <button
          type="button"
          onClick={() => setTab('dist')}
          className={`px-3.5 py-1 rounded-full text-xs font-bold border transition-colors ${
            tab === 'dist' ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-600 border-slate-200'
          }`}
        >
          ① 面積法導出距離公式
        </button>
        <button
          type="button"
          onClick={() => setTab('reflect')}
          className={`px-3.5 py-1 rounded-full text-xs font-bold border transition-colors ${
            tab === 'reflect' ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-600 border-slate-200'
          }`}
        >
          ② 對稱點與光線最短路徑
        </button>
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
            <GridLayer ox={ox} oy={oy} scale={scale} vbW={vbW} vbH={vbH} xRange={[-5, 7]} yRange={[-1, 4]} />
            {/* Line 3x + 4y = 12 */}
            <line x1={w2x(-3)} y1={w2y((12 + 9) / 4)} x2={w2x(7)} y2={w2y((12 - 21) / 4)} stroke="#0f172a" strokeWidth="2.6" />
            {/* △PVU */}
            <polygon points={`${w2x(px)},${w2y(py)} ${w2x(px)},${w2y(yV)} ${w2x(xU)},${w2y(py)}`} fill="rgba(79,70,229,0.1)" />
            <line x1={w2x(px)} y1={w2y(py)} x2={w2x(px)} y2={w2y(yV)} stroke="#059669" strokeWidth="2.8" />
            <line x1={w2x(px)} y1={w2y(py)} x2={w2x(xU)} y2={w2y(py)} stroke="#d97706" strokeWidth="2.8" />
            {/* Altitude PH = d */}
            <line x1={w2x(px)} y1={w2y(py)} x2={w2x(hx)} y2={w2y(hy)} stroke="#e11d48" strokeWidth="3.2" />

            <circle cx={w2x(hx)} cy={w2y(hy)} r="5" fill="#fff" stroke="#e11d48" strokeWidth="2.5" />
            <text x={w2x(hx) - 6} y={w2y(hy) + 18} textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#be123c">
              H
            </text>
            <text x={w2x(px) + 10} y={(w2y(py) + w2y(yV)) / 2} fontSize="11.5" fontWeight="800" fill="#047857">
              PV={fmt(Math.abs(py - yV))}
            </text>
            <text x={(w2x(px) + w2x(xU)) / 2} y={w2y(py) - 10} textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#b45309">
              PU={fmt(Math.abs(px - xU))}
            </text>

            {/* Draggable P */}
            <g
              className="cursor-grab active:cursor-grabbing"
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                setDrag('P');
              }}
            >
              <circle cx={w2x(px)} cy={w2y(py)} r="22" fill="transparent" />
              <circle cx={w2x(px)} cy={w2y(py)} r="13" fill="rgba(79,70,229,0.16)" />
              <circle cx={w2x(px)} cy={w2y(py)} r="8" fill="#fff" stroke="#4f46e5" strokeWidth="3" />
              <text x={w2x(px) + 14} y={w2y(py) - 10} fontSize="12" fontWeight="800" fill="#4338ca">
                P({fmt(px, 1)}, {fmt(py, 1)})
              </text>
            </g>
          </>
        ) : (
          <>
            {/* Mirror Reflection Scene (centered oy = 165) */}
            <GridLayer ox={310} oy={165} scale={38} vbW={vbW} vbH={vbH} xRange={[-6, 6]} yRange={[-3, 3]} />
            <rect x="10" y="165" width={vbW - 20} height={vbH - 175} fill="rgba(2,132,199,0.05)" />
            <line x1="10" y1="165" x2={vbW - 10} y2="165" stroke="#0284c7" strokeWidth="3" />

            {/* Mirror vertical fold B -> B' */}
            <line x1={310 + bx * 38} y1={165 - by * 38} x2={310 + bx * 38} y2={165 + by * 38} stroke="#94a3b8" strokeDasharray="4 4" strokeWidth="1.6" />
            {/* Straight target A -> B' */}
            <line x1={310 + ax * 38} y1={165 - ay * 38} x2={310 + bx * 38} y2={165 + by * 38} stroke="#f59e0b" strokeDasharray="6 4" strokeWidth="1.8" />
            {/* Reflected segment Q -> B' */}
            <line x1={310 + rqX * 38} y1={165} x2={310 + bx * 38} y2={165 + by * 38} stroke="#0284c7" strokeDasharray="5 4" strokeWidth="2.4" />
            {/* Light path A -> Q -> B */}
            <polyline
              points={`${310 + ax * 38},${165 - ay * 38} ${310 + rqX * 38},165 ${310 + bx * 38},${165 - by * 38}`}
              fill="none"
              stroke={isOpt ? '#059669' : '#4f46e5'}
              strokeWidth={isOpt ? 3.5 : 2.8}
            />

            <circle cx={310 + ax * 38} cy={165 - ay * 38} r="6" fill="#fff" stroke="#4f46e5" strokeWidth="2.8" />
            <text x={310 + ax * 38} y={165 - ay * 38 - 12} textAnchor="middle" fontSize="12" fontWeight="800" fill="#4338ca">
              A(−3, 3)
            </text>
            <circle cx={310 + bx * 38} cy={165 - by * 38} r="6" fill="#fff" stroke="#e11d48" strokeWidth="2.8" />
            <text x={310 + bx * 38} y={165 - by * 38 - 12} textAnchor="middle" fontSize="12" fontWeight="800" fill="#be123c">
              B(3, 2)
            </text>
            <circle cx={310 + bx * 38} cy={165 + by * 38} r="6" fill="#fff" stroke="#0284c7" strokeWidth="2.8" />
            <text x={310 + bx * 38} y={165 + by * 38 + 20} textAnchor="middle" fontSize="12" fontWeight="800" fill="#0369a1">
              對稱點 B′(3, −2)
            </text>

            {/* Draggable mirror point Q */}
            <g
              className="cursor-grab active:cursor-grabbing"
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                setDrag('Q');
              }}
            >
              <circle cx={310 + rqX * 38} cy={165} r="22" fill="transparent" />
              <circle cx={310 + rqX * 38} cy={165} r="13" fill={isOpt ? 'rgba(5,150,105,0.2)' : 'rgba(217,119,6,0.18)'} />
              <circle cx={310 + rqX * 38} cy={165} r="8" fill="#fff" stroke={isOpt ? '#059669' : '#d97706'} strokeWidth="3.2" />
              <text x={310 + rqX * 38} y={194} textAnchor="middle" fontSize="12" fontWeight="800" fill={isOpt ? '#047857' : '#b45309'}>
                Q({fmt(rqX, 1)}, 0)
              </text>
            </g>
          </>
        )}
      </svg>

      <div className="mt-2 pt-2.5 border-t border-slate-200/70 text-center text-xs sm:text-sm font-semibold text-slate-700">
        {tab === 'dist' ? (
          <span>
            即時距離：<Var>d</Var> ={' '}
            <Frac num={`|3(${fmt(px, 1)}) + 4(${fmt(py, 1)}) − 12|`} den={<Sqrt>3<sup className="math-sup">2</sup> + 4<sup className="math-sup">2</sup></Sqrt>} />{' '}
            = <Frac num={fmt(Math.abs(raw), 1)} den="5" /> = <b className="text-rose-600">{fmt(dist)}</b>
          </span>
        ) : (
          <span>
            折線總長 AQ + QB = <b className={isOpt ? 'text-emerald-600' : 'text-indigo-700'}>{fmt(totalLen)}</b>
            {isOpt ? '　✓ 三點共線，達成最短路徑！' : '（試著拖動 Q 讓 A−Q−B′ 連成一直線！）'}
          </span>
        )}
      </div>
    </div>
  );
}
