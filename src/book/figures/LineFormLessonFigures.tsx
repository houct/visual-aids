import { FigureLayer, cue } from '../components/FigureCues';
import { useEffect, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { Tex } from '../components/MathFormula';
import {
  FigureControlBar,
  FixedMathSlot,
  FixedStatusBadge,
} from '../components/FigureControls';

type SvgPillTone = 'indigo' | 'amber' | 'emerald' | 'rose' | 'sky';
const PILL_STYLES: Record<
  SvgPillTone,
  { idleBg: string; idleStroke: string; idleText: string; activeBg: string; activeText: string }
> = {
  indigo: { idleBg: '#eef2ff', idleStroke: '#818cf8', idleText: '#3730a3', activeBg: '#4f46e5', activeText: '#ffffff' },
  amber: { idleBg: '#fef3c7', idleStroke: '#f59e0b', idleText: '#92400e', activeBg: '#d97706', activeText: '#ffffff' },
  emerald: { idleBg: '#d1fae5', idleStroke: '#10b981', idleText: '#065f46', activeBg: '#059669', activeText: '#ffffff' },
  rose: { idleBg: '#ffe4e6', idleStroke: '#fb7185', idleText: '#9f1239', activeBg: '#e11d48', activeText: '#ffffff' },
  sky: { idleBg: '#e0f2fe', idleStroke: '#38bdf8', idleText: '#075985', activeBg: '#0284c7', activeText: '#ffffff' },
};

function SvgPill({
  x,
  y,
  text,
  tone,
  active = false,
  width = 92,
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
  const c = PILL_STYLES[tone];
  return (
    <g
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      className={onEnter ? 'cursor-pointer' : undefined}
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
          stroke={x === 0 ? 'transparent' : '#e6e3da'}
          strokeWidth={1}
        />
      ))}
      {ys.map((y) => (
        <line
          key={`gy-${y}`}
          x1={12}
          y1={oy - y * scale}
          x2={vbW - 12}
          y2={oy - y * scale}
          stroke={y === 0 ? 'transparent' : '#e6e3da'}
          strokeWidth={1}
        />
      ))}
      <line x1={14} y1={oy} x2={vbW - 16} y2={oy} stroke="#78716c" strokeWidth={1.6} />
      <polygon points={`${vbW - 12},${oy} ${vbW - 21},${oy - 4} ${vbW - 21},${oy + 4}`} fill="#78716c" />
      <line x1={ox} y1={vbH - 14} x2={ox} y2={16} stroke="#78716c" strokeWidth={1.6} />
      <polygon points={`${ox},12 ${ox - 4},21 ${ox + 4},21`} fill="#78716c" />
      <text x={vbW - 14} y={oy + 20} textAnchor="end" fontSize="15" fontWeight="700" fontStyle="italic" fontFamily="Georgia, serif" fill="#57534e">
        x
      </text>
      <text x={ox + 12} y={24} fontSize="15" fontWeight="700" fontStyle="italic" fontFamily="Georgia, serif" fill="#57534e">
        y
      </text>
      <text x={ox - 9} y={oy + 16} textAnchor="end" fontSize="12" fontStyle="italic" fill="#78716c" fontFamily="Georgia, serif">
        O
      </text>
      {xs.map((x) =>
        x !== 0 && x % 1 === 0 ? (
          <text key={`tx-${x}`} x={ox + x * scale} y={oy + 17} textAnchor="middle" fontSize="12" fill="#78716c" fontFamily="ui-sans-serif, system-ui">
            {x}
          </text>
        ) : null
      )}
      {ys.map((y) =>
        y !== 0 && y % 1 === 0 ? (
          <text key={`ty-${y}`} x={ox - 10} y={oy - y * scale + 4} textAnchor="end" fontSize="12" fill="#78716c" fontFamily="ui-sans-serif, system-ui">
            {y}
          </text>
        ) : null
      )}
    </g>
  );
}

function fmtHalfTex(v: number): string {
  const r = Math.round(v * 2) / 2;
  if (Math.abs(r) < 1e-9) return '0';
  if (Number.isInteger(r)) return String(r);
  const sign = r < 0 ? '-' : '';
  return `${sign}\\frac{${Math.abs(Math.round(r * 2))}}{2}`;
}

function fmtNumLabel(v: number): string {
  const r = Math.round(v * 2) / 2;
  if (Math.abs(r) < 1e-9) return '0';
  return Number.isInteger(r) ? String(r) : r.toFixed(1);
}

function fmtSlopeInterceptTex(m: number, b: number): string {
  const mr = Math.round(m * 2) / 2;
  const br = Math.round(b * 2) / 2;

  let mPart = '';
  if (Math.abs(mr) < 1e-9) {
    return `y = ${fmtHalfTex(br)}`;
  } else if (mr === 1) {
    mPart = 'x';
  } else if (mr === -1) {
    mPart = '-x';
  } else {
    mPart = `${fmtHalfTex(mr)}x`;
  }

  if (Math.abs(br) < 1e-9) {
    return `y = ${mPart}`;
  }
  const sign = br > 0 ? '+' : '-';
  return `y = ${mPart} ${sign} ${fmtHalfTex(Math.abs(br))}`;
}

/* ============================================================================
 * 圖 3-9：點斜式入場檢驗關卡（PointSlopeGateFigure）
 * 固定基準點 A(1, 2)、斜率 m = 1/2，拖動動點 P(x, y) 驗證 y - 2 = (1/2)(x - 1)
 * ========================================================================== */
export function PointSlopeGateFigure({
  highlight,
  onHighlight,
  onPassedGate,
  showExtras = true,
  demoSeq = 0,
}: {
  highlight?: string | null;
  onHighlight?: (id: string | null) => void;
  showExtras?: boolean;
  onPassedGate?: () => void;
  demoSeq?: number;
}) {
  const vbW = 460;
  const vbH = 310;
  const scale = 40;
  const ox = 154;
  const oy = 216;

  const ax = 1;
  const ay = 2;
  const [pt, setPt] = useState<{ x: number; y: number }>({ x: 3, y: 1 });
  const [dragging, setDragging] = useState(false);
  const svgRef = useRef<SVGSVGElement>(null);
  const notifiedRef = useRef(false);

  const toX = (x: number) => ox + x * scale;
  const toY = (y: number) => oy - y * scale;

  const isAtAnchor = Math.abs(pt.x - ax) < 1e-6 && Math.abs(pt.y - ay) < 1e-6;
  const lhs = pt.y - ay;
  const rhs = 0.5 * (pt.x - ax);
  const onLine = Math.abs(lhs - rhs) < 1e-6;

  useEffect(() => {
    if (onLine && !notifiedRef.current) {
      notifiedRef.current = true;
      onPassedGate?.();
    }
  }, [onLine, onPassedGate]);

  // Smooth animation for BearTutor demo
  useEffect(() => {
    if (!demoSeq) return;
    const startX = pt.x;
    const startY = pt.y;
    const targetX = 5;
    const targetY = 4;
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const u = Math.min(1, (now - t0) / 700);
      const ease = 1 - Math.pow(1 - u, 3);
      setPt({
        x: Math.round((startX + (targetX - startX) * ease) * 2) / 2,
        y: Math.round((startY + (targetY - startY) * ease) * 2) / 2,
      });
      if (u < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [demoSeq]);

  const updateFromClient = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const sx = ((clientX - rect.left) / rect.width) * vbW;
    const sy = ((clientY - rect.top) / rect.height) * vbH;
    const gx = Math.max(-2.5, Math.min(5.5, Math.round(((sx - ox) / scale) * 2) / 2));
    const gy = Math.max(-1.5, Math.min(4.5, Math.round(((oy - sy) / scale) * 2) / 2));
    setPt({ x: gx, y: gy });
  };

  const hlAnchor = highlight === 'ps-anchor';
  const hlPoint = highlight === 'ps-point';
  const hlDx = highlight === 'ps-dx';
  const hlDy = highlight === 'ps-dy';

  const dx = pt.x - ax;
  const dy = pt.y - ay;

  // Target line y = 2 + 0.5(x - 1) from x = -3 to x = 6
  const lx1 = -3;
  const ly1 = 2 + 0.5 * (lx1 - 1); // 0
  const lx2 = 6;
  const ly2 = 2 + 0.5 * (lx2 - 1); // 4.5

  const statusIdx = isAtAnchor ? 1 : onLine ? 0 : 2;

  // Keep SvgPills cleanly inside viewBox
  const anchorPillX = Math.max(66, toX(ax) - 52);
  const anchorPillY = toY(ay) - 26;
  const pointPillX = Math.max(54, Math.min(vbW - 58, toX(pt.x) + (pt.x > 3.5 ? -56 : 56)));
  const pointPillY = Math.max(24, Math.min(vbH - 22, toY(pt.y) + (pt.y > 3.5 ? 24 : -22)));

  return (
    <div className="space-y-2.5">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${vbW} ${vbH}`}
        className="w-full h-auto block select-none touch-none"
        onPointerMove={(e) => {
          if (!dragging) return;
          updateFromClient(e.clientX, e.clientY);
        }}
        onPointerUp={() => setDragging(false)}
        onPointerCancel={() => setDragging(false)}
      >
        <BookGrid ox={ox} oy={oy} scale={scale} vbW={vbW} vbH={vbH} xRange={[-3, 6]} yRange={[-2, 5]} />

        {/* Target line L */}
        <line
          x1={toX(lx1)}
          y1={toY(ly1)}
          x2={toX(lx2)}
          y2={toY(ly2)}
          stroke="#4f46e5"
          strokeWidth={3}
          strokeLinecap="round"
          opacity={0.92}
        />

        {/* Right triangle legs dx & dy when P != A */}
        <FigureLayer visible={!isAtAnchor && (showExtras || dragging)}>
            {/* Horizontal leg x - 1 */}
            <line
              x1={toX(ax)}
              y1={toY(ay)}
              x2={toX(pt.x)}
              y2={toY(ay)}
              stroke="#d97706"
              strokeWidth={hlDx ? 4 : 2.6}
              strokeDasharray="6 4"
            />
            {/* Vertical leg y - 2 */}
            <line
              x1={toX(pt.x)}
              y1={toY(ay)}
              x2={toX(pt.x)}
              y2={toY(pt.y)}
              stroke="#059669"
              strokeWidth={hlDy ? 4 : 2.6}
              strokeDasharray="6 4"
            />
            {Math.abs(dx) >= 1 && (
              <SvgPill
                x={(toX(ax) + toX(pt.x)) / 2}
                y={toY(ay) + (dy >= 0 ? 22 : -22)}
                text={`x−1 = ${fmtNumLabel(dx)}`}
                tone="amber"
                active={hlDx}
                width={94}
                onEnter={() => onHighlight?.('ps-dx')}
                onLeave={() => onHighlight?.(null)}
              />
            )}
            {Math.abs(dy) >= 0.5 && (
              <SvgPill
                x={Math.max(54, Math.min(vbW - 54, toX(pt.x) + (dx >= 0 ? 52 : -52)))}
                y={(toY(ay) + toY(pt.y)) / 2}
                text={`y−2 = ${fmtNumLabel(dy)}`}
                tone="emerald"
                active={hlDy}
                width={94}
                onEnter={() => onHighlight?.('ps-dy')}
                onLeave={() => onHighlight?.(null)}
              />
            )}
        </FigureLayer>

        {/* Always-present invisible-or-subtle anchor & dx/dy pills when at anchor so CrossPill audit & hover always have visible targets */}
        {isAtAnchor && (
          <g>
            <SvgPill
              x={toX(ax) + 64}
              y={toY(ay) + 22}
              text="x−1 = 0"
              tone="amber"
              active={hlDx}
              width={78}
              onEnter={() => onHighlight?.('ps-dx')}
              onLeave={() => onHighlight?.(null)}
            />
            <SvgPill
              x={toX(ax) + 64}
              y={toY(ay) - 22}
              text="y−2 = 0"
              tone="emerald"
              active={hlDy}
              width={78}
              onEnter={() => onHighlight?.('ps-dy')}
              onLeave={() => onHighlight?.(null)}
            />
          </g>
        )}

        {/* Fixed anchor A(1, 2) */}
        <circle
          cx={toX(ax)}
          cy={toY(ay)}
          r={hlAnchor ? 8 : 6}
          fill="#ffffff"
          stroke="#4f46e5"
          strokeWidth={3}
        />
        <SvgPill
          x={anchorPillX}
          y={anchorPillY}
          text="A(1, 2)"
          tone="indigo"
          active={hlAnchor}
          width={76}
          onEnter={() => onHighlight?.('ps-anchor')}
          onLeave={() => onHighlight?.(null)}
        />

        {/* Draggable test point P(x, y) */}
        <g
          className="cursor-grab active:cursor-grabbing"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            setDragging(true);
            updateFromClient(e.clientX, e.clientY);
          }}
        >
          <circle
            cx={toX(pt.x)}
            cy={toY(pt.y)}
            r={dragging || hlPoint ? 19 : 15}
            fill={onLine ? '#10b981' : '#e11d48'}
            opacity={0.18}
          />
          <circle
            cx={toX(pt.x)}
            cy={toY(pt.y)}
            r={8.5}
            fill="#ffffff"
            stroke={onLine ? '#059669' : '#e11d48'}
            strokeWidth={3.5}
          />
          <circle cx={toX(pt.x)} cy={toY(pt.y)} r={3} fill={onLine ? '#059669' : '#e11d48'} />
        </g>

        <SvgPill
          x={pointPillX}
          y={pointPillY}
          text={`P(${fmtNumLabel(pt.x)}, ${fmtNumLabel(pt.y)})`}
          tone={onLine ? 'emerald' : 'rose'}
          active={hlPoint}
          width={98}
          onEnter={() => onHighlight?.('ps-point')}
          onLeave={() => onHighlight?.(null)}
        />
      </svg>

      {/* Fixed-height gate equation readout + zero-shift status badge & presets */}
      <FigureControlBar
        readout={
          <div className="flex flex-col items-center gap-1.5">
            <div {...cue(showExtras || dragging, 260)}>
            <FixedMathSlot className="gap-2">
              <span className="text-[14.5px] text-stone-600">
                左式 <Tex dfrac={false} math={`y - 2 = ${fmtHalfTex(lhs)}`} />
                <span className="mx-2 text-stone-400">vs</span>
                右式 <Tex dfrac={false} math={`\\frac{1}{2}(x - 1) = ${fmtHalfTex(rhs)}`} />
              </span>
            </FixedMathSlot>
            </div>
            <FixedStatusBadge
              activeIndex={statusIdx}
              variants={[
                { content: '✓ 通過入場檢驗：P 在直線上', toneClass: 'bg-emerald-100/90 text-emerald-800' },
                { content: '✓ 基準點 A 也在直線上', toneClass: 'bg-emerald-100/90 text-emerald-800' },
                { content: '試著讓 P 落在藍線上', toneClass: 'bg-indigo-50 text-indigo-700' },
              ]}
            />
          </div>
        }
        actions={
          <div className="flex flex-wrap items-center justify-center gap-2">
            {[
              { label: '線上 (5, 4)', x: 5, y: 4 },
              { label: '基準點 A(1, 2)', x: 1, y: 2 },
              { label: '線上 (−1, 1)', x: -1, y: 1 },
              { label: '線外 (3, 1)', x: 3, y: 1 },
            ].map((preset) => {
              const active = Math.abs(pt.x - preset.x) < 1e-6 && Math.abs(pt.y - preset.y) < 1e-6;
              return (
                <button
                  key={preset.label}
                  {...cue(showExtras || preset.x === 5, preset.x === 5 ? 0 : 440)}
                  type="button"
                  onClick={() => setPt({ x: preset.x, y: preset.y })}
                  className={`px-3 py-1 rounded-full text-[13px] font-semibold border transition-colors cursor-pointer ${
                    active
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-[#fffefb] text-stone-600 border-stone-200 hover:border-indigo-300 hover:text-indigo-700'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        }
      />
    </div>
  );
}

/* ============================================================================
 * 圖 3-10：斜截式雙滑桿實驗室（SlopeInterceptLabFigure）
 * 調整斜率 m 與 y 截距 b，觀察轉動、上下平移與負截距的真實意義
 * ========================================================================== */
export function SlopeInterceptLabFigure({
  highlight,
  onHighlight,
  onNegativeInterceptReached,
  showControls = true,
  showSlope = true,
  demoSeq = 0,
}: {
  highlight?: string | null;
  onHighlight?: (id: string | null) => void;
  showControls?: boolean;
  showSlope?: boolean;
  onNegativeInterceptReached?: () => void;
  demoSeq?: number;
}) {
  const vbW = 460;
  const vbH = 310;
  const scale = 34;
  const ox = 230;
  const oy = 158;

  const [m, setM] = useState(0.5);
  const [b, setB] = useState(1);
  const notifiedNegRef = useRef(false);

  const toX = (x: number) => ox + x * scale;
  const toY = (y: number) => oy - y * scale;

  useEffect(() => {
    if (b < 0 && !notifiedNegRef.current) {
      notifiedNegRef.current = true;
      onNegativeInterceptReached?.();
    }
  }, [b, onNegativeInterceptReached]);

  useEffect(() => {
    if (!demoSeq) return;
    setM(1);
    setB(-2);
  }, [demoSeq]);

  const hlM = highlight === 'si-m';
  const hlB = highlight === 'si-b';

  const lx1 = -6;
  const ly1 = m * lx1 + b;
  const lx2 = 6;
  const ly2 = m * lx2 + b;

  const isDefault = Math.abs(m - 0.5) < 1e-6 && Math.abs(b - 1) < 1e-6;

  // Keep unit step pill inside viewBox
  const stepMidY = Math.max(24, Math.min(vbH - 24, (toY(b) + toY(b + m)) / 2));
  const bPillY = Math.max(24, Math.min(vbH - 24, toY(b) + (b >= 0 ? -24 : 24)));

  return (
    <div className="space-y-2.5">
      <svg viewBox={`0 0 ${vbW} ${vbH}`} className="w-full h-auto block select-none">
        <defs>
          <clipPath id="si-clip">
            <rect x="12" y="12" width={vbW - 24} height={vbH - 24} />
          </clipPath>
        </defs>
        <BookGrid ox={ox} oy={oy} scale={scale} vbW={vbW} vbH={vbH} xRange={[-6, 6]} yRange={[-4, 4]} />

        {/* Highlight signed segment from O to (0, b) on y-axis */}
        {Math.abs(b) > 0.05 && (
          <line
            x1={ox}
            y1={oy}
            x2={ox}
            y2={toY(b)}
            stroke={b > 0 ? '#d97706' : '#e11d48'}
            strokeWidth={hlB ? 6 : 4}
            strokeLinecap="round"
            opacity={0.75}
          />
        )}

        {/* Line y = mx + b */}
        <g clipPath="url(#si-clip)">
          <line
            x1={toX(lx1)}
            y1={toY(ly1)}
            x2={toX(lx2)}
            y2={toY(ly2)}
            stroke="#4f46e5"
            strokeWidth={3}
            strokeLinecap="round"
          />

          {/* Unit step from (0, b) to (1, b + m) */}
          <polygon
            points={`${toX(0)},${toY(b)} ${toX(1)},${toY(b)} ${toX(1)},${toY(b + m)}`}
            fill="#10b981"
            opacity={hlM ? 0.28 : 0.14}
          />
          <line
            x1={toX(0)}
            y1={toY(b)}
            x2={toX(1)}
            y2={toY(b)}
            stroke="#059669"
            strokeWidth={hlM ? 3.2 : 2.2}
            strokeDasharray="4 3"
          />
          <line
            x1={toX(1)}
            y1={toY(b)}
            x2={toX(1)}
            y2={toY(b + m)}
            stroke="#059669"
            strokeWidth={hlM ? 3.5 : 2.4}
            strokeDasharray="4 3"
          />
          <circle cx={toX(1)} cy={toY(b + m)} r={4.5} fill="#059669" />
        </g>

        {/* y-intercept point (0, b) */}
        <circle
          cx={toX(0)}
          cy={toY(b)}
          r={hlB ? 15 : 11}
          fill={b >= 0 ? '#f59e0b' : '#e11d48'}
          opacity={0.2}
        />
        <circle
          cx={toX(0)}
          cy={toY(b)}
          r={6.5}
          fill="#ffffff"
          stroke={b >= 0 ? '#d97706' : '#e11d48'}
          strokeWidth={3}
        />

        {/* SvgPills */}
        <SvgPill
          x={ox - 68}
          y={bPillY}
          text={`y 截距 (0, ${fmtNumLabel(b)})`}
          tone={b >= 0 ? 'amber' : 'rose'}
          active={hlB}
          width={116}
          onEnter={() => onHighlight?.('si-b')}
          onLeave={() => onHighlight?.(null)}
        />
        <SvgPill
          x={toX(1) + 56}
          y={stepMidY}
          text={`斜率 m = ${fmtNumLabel(m)}`}
          tone="emerald"
          active={hlM}
          width={98}
          onEnter={() => onHighlight?.('si-m')}
          onLeave={() => onHighlight?.(null)}
        />
      </svg>

      {/* Fixed-height live equation readout + Dual zero-shift sliders */}
      <FigureControlBar
        showActions={showControls}
        readout={
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <FixedMathSlot minWidthClass="min-w-[120px] justify-center">
              <span className="text-[15.5px] font-semibold text-stone-700">
                <Tex dfrac={false} math={fmtSlopeInterceptTex(m, b)} />
              </span>
            </FixedMathSlot>
            <FixedStatusBadge
              activeIndex={b > 0 ? 0 : b < 0 ? 1 : 2}
              variants={[
                { content: '截距為正（交於 x 軸上方）', toneClass: 'bg-amber-100/90 text-amber-800' },
                { content: '截距為負（交於 x 軸下方）', toneClass: 'bg-rose-100/90 text-rose-700' },
                { content: '截距為 0（通過原點）', toneClass: 'bg-indigo-100/90 text-indigo-800' },
              ]}
            />
          </div>
        }
        actions={
          <div className="w-full max-w-[390px] space-y-2">
            <div {...cue(showSlope)} className="flex items-center gap-3 w-full">
              <span className="text-[13.5px] font-bold text-emerald-700 w-[86px] shrink-0 text-right tabular-nums">
                斜率 m = {fmtNumLabel(m)}
              </span>
              <input
                type="range"
                aria-label="斜率 m 滑桿"
                min={-2}
                max={2}
                step={0.5}
                value={m}
                onChange={(e) => setM(Number(e.target.value))}
                className="flex-1 accent-emerald-600 cursor-pointer"
              />
              <button
                type="button"
                aria-hidden={isDefault}
                tabIndex={isDefault ? -1 : 0}
                onClick={() => {
                  setM(0.5);
                  setB(1);
                }}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[12px] font-semibold border border-stone-200 bg-[#fffefb] text-stone-600 hover:text-indigo-700 hover:border-indigo-300 transition-opacity shrink-0 ${
                  isDefault ? 'opacity-0 pointer-events-none' : 'opacity-100 cursor-pointer'
                }`}
              >
                <RotateCcw className="w-3 h-3" />
                重設
              </button>
            </div>

            <div className="flex items-center gap-3 w-full">
              <span className="text-[13.5px] font-bold text-amber-700 w-[86px] shrink-0 text-right tabular-nums">
                截距 b = {fmtNumLabel(b)}
              </span>
              <input
                type="range"
                aria-label="y 截距 b 滑桿"
                min={-3}
                max={3}
                step={0.5}
                value={b}
                onChange={(e) => setB(Number(e.target.value))}
                className="flex-1 accent-amber-600 cursor-pointer"
              />
              <span
                className="inline-flex items-center gap-1 px-2.5 py-1 text-[12px] font-semibold border border-transparent opacity-0 pointer-events-none shrink-0"
                aria-hidden="true"
              >
                <RotateCcw className="w-3 h-3" />
                重設
              </span>
            </div>
          </div>
        }
      />
    </div>
  );
}

/* ============================================================================
 * 圖 3-11：由 (m, b) 正負判別通過象限（QuadrantSignFigure）
 * 4 組 (m, b) 正負組合平滑動畫切換，高亮通過的三個象限與「不通過」象限
 * ========================================================================== */
type QuadrantCaseId = 'pp' | 'pn' | 'np' | 'nn';

const QUADRANT_CASES: Array<{
  id: QuadrantCaseId;
  label: string;
  m: number;
  b: number;
  passed: number[];
  skipped: number;
  skippedName: string;
  slopeText: string;
  bText: string;
}> = [
  { id: 'pp', label: 'm > 0, b > 0', m: 0.75, b: 1.5, passed: [1, 2, 3], skipped: 4, skippedName: '不通過第四象限', slopeText: '往右上爬坡', bText: '過 y 軸正半軸' },
  { id: 'pn', label: 'm > 0, b < 0', m: 0.75, b: -1.5, passed: [1, 3, 4], skipped: 2, skippedName: '不通過第二象限', slopeText: '往右上爬坡', bText: '過 y 軸負半軸' },
  { id: 'np', label: 'm < 0, b > 0', m: -0.75, b: 1.5, passed: [1, 2, 4], skipped: 3, skippedName: '不通過第三象限', slopeText: '往右下下坡', bText: '過 y 軸正半軸' },
  { id: 'nn', label: 'm < 0, b < 0', m: -0.75, b: -1.5, passed: [2, 3, 4], skipped: 1, skippedName: '不通過第一象限', slopeText: '往右下下坡', bText: '過 y 軸負半軸' },
];

export function QuadrantSignFigure({
  highlight,
  onHighlight,
  activeCase,
  onSelectCase,
}: {
  highlight?: string | null;
  onHighlight?: (id: string | null) => void;
  activeCase?: QuadrantCaseId;
  onSelectCase?: (id: QuadrantCaseId) => void;
}) {
  const vbW = 460;
  const vbH = 300;
  const scale = 34;
  const ox = 230;
  const oy = 150;

  const [internalCase, setInternalCase] = useState<QuadrantCaseId>('pp');
  const currentId = activeCase ?? internalCase;
  const cfg = QUADRANT_CASES.find((c) => c.id === currentId) ?? QUADRANT_CASES[0];

  // Smooth rAF interpolation for (m, b)
  const [anim, setAnim] = useState({ m: cfg.m, b: cfg.b });
  const animRef = useRef({ m: cfg.m, b: cfg.b });

  useEffect(() => {
    const startM = animRef.current.m;
    const startB = animRef.current.b;
    const targetM = cfg.m;
    const targetB = cfg.b;
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const u = Math.min(1, (now - t0) / 380);
      const ease = 1 - Math.pow(1 - u, 3);
      const nm = startM + (targetM - startM) * ease;
      const nb = startB + (targetB - startB) * ease;
      animRef.current = { m: nm, b: nb };
      setAnim({ m: nm, b: nb });
      if (u < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [cfg.m, cfg.b]);

  const select = (id: QuadrantCaseId) => {
    setInternalCase(id);
    onSelectCase?.(id);
  };

  const toX = (x: number) => ox + x * scale;
  const toY = (y: number) => oy - y * scale;

  const hlSlope = highlight === 'qd-slope';
  const hlInt = highlight === 'qd-intercept';
  const hlSkip = highlight === 'qd-skip';

  const quads = [
    { q: 1, name: '第一象限', rx: ox, ry: 12, rw: vbW - 12 - ox, rh: oy - 12, cx: ox + 108, cy: 62 },
    { q: 2, name: '第二象限', rx: 12, ry: 12, rw: ox - 12, rh: oy - 12, cx: ox - 108, cy: 62 },
    { q: 3, name: '第三象限', rx: 12, ry: oy, rw: ox - 12, rh: vbH - 12 - oy, cx: ox - 108, cy: oy + 78 },
    { q: 4, name: '第四象限', rx: ox, ry: oy, rw: vbW - 12 - ox, rh: vbH - 12 - oy, cx: ox + 108, cy: oy + 78 },
  ];

  const lx1 = -6;
  const ly1 = anim.m * lx1 + anim.b;
  const lx2 = 6;
  const ly2 = anim.m * lx2 + anim.b;

  const skippedQuad = quads.find((q) => q.q === cfg.skipped)!;

  return (
    <div className="space-y-2.5">
      <svg viewBox={`0 0 ${vbW} ${vbH}`} className="w-full h-auto block select-none">
        <defs>
          <clipPath id="qd-clip">
            <rect x="12" y="12" width={vbW - 24} height={vbH - 24} />
          </clipPath>
        </defs>

        {/* Tinted quadrants */}
        {quads.map((q) => {
          const isSkipped = q.q === cfg.skipped;
          return (
            <g key={q.q}>
              <rect
                x={q.rx}
                y={q.ry}
                width={q.rw}
                height={q.rh}
                fill={isSkipped ? (hlSkip ? '#ffe4e6' : '#f5f5f4') : '#eef2ff'}
                opacity={isSkipped ? (hlSkip ? 0.72 : 0.45) : 0.48}
                style={{ transition: 'fill 220ms ease, opacity 220ms ease' }}
              />
              <text
                x={q.cx}
                y={q.cy}
                textAnchor="middle"
                fontSize="14"
                fontWeight="700"
                fill={isSkipped ? '#a8a29e' : '#4338ca'}
                opacity={isSkipped ? 0.75 : 0.8}
              >
                {q.name}
              </text>
            </g>
          );
        })}

        <BookGrid ox={ox} oy={oy} scale={scale} vbW={vbW} vbH={vbH} xRange={[-6, 6]} yRange={[-4, 4]} />

        {/* Animated line */}
        <g clipPath="url(#qd-clip)">
          <line
            x1={toX(lx1)}
            y1={toY(ly1)}
            x2={toX(lx2)}
            y2={toY(ly2)}
            stroke="#4f46e5"
            strokeWidth={hlSlope ? 4.4 : 3.2}
            strokeLinecap="round"
          />
        </g>

        {/* y-intercept point */}
        <circle
          cx={toX(0)}
          cy={toY(anim.b)}
          r={hlInt ? 14 : 10}
          fill={cfg.b > 0 ? '#f59e0b' : '#e11d48'}
          opacity={0.22}
        />
        <circle
          cx={toX(0)}
          cy={toY(anim.b)}
          r={6}
          fill="#ffffff"
          stroke={cfg.b > 0 ? '#d97706' : '#e11d48'}
          strokeWidth={3}
        />

        {/* 3 interactive SvgPills */}
        <SvgPill
          x={ox + (cfg.m > 0 ? -74 : 74)}
          y={toY(anim.b)}
          text={cfg.b > 0 ? 'b > 0' : 'b < 0'}
          tone={cfg.b > 0 ? 'amber' : 'rose'}
          active={hlInt}
          width={68}
          onEnter={() => onHighlight?.('qd-intercept')}
          onLeave={() => onHighlight?.(null)}
        />
        <SvgPill
          x={toX(cfg.m > 0 ? 3.2 : -3.2)}
          y={Math.max(26, Math.min(vbH - 26, toY(anim.m * (cfg.m > 0 ? 3.2 : -3.2) + anim.b) + (cfg.b > 0 ? -24 : 24)))}
          text={cfg.m > 0 ? 'm > 0 ↗' : 'm < 0 ↘'}
          tone="indigo"
          active={hlSlope}
          width={86}
          onEnter={() => onHighlight?.('qd-slope')}
          onLeave={() => onHighlight?.(null)}
        />
        <SvgPill
          x={skippedQuad.cx}
          y={skippedQuad.cy + 26}
          text="不通過"
          tone="rose"
          active={hlSkip}
          width={72}
          onEnter={() => onHighlight?.('qd-skip')}
          onLeave={() => onHighlight?.(null)}
        />
      </svg>

      {/* Fixed-height status readout + 4 preset sign buttons */}
      <FigureControlBar
        readout={
          <FixedMathSlot className="justify-center">
            <FixedStatusBadge
              activeIndex={QUADRANT_CASES.findIndex((c) => c.id === cfg.id)}
              variants={QUADRANT_CASES.map((c) => ({
                content: `${c.slopeText} ＋ ${c.bText} ⇒ ${c.skippedName}`,
                toneClass: 'bg-indigo-100/90 text-indigo-800',
              }))}
            />
          </FixedMathSlot>
        }
        actions={
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 w-full">
            {QUADRANT_CASES.map((c) => {
              const active = c.id === currentId;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => select(c.id)}
                  className={`px-2.5 py-1.5 rounded-lg text-[13px] font-bold border transition-colors cursor-pointer ${
                    active
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                      : 'bg-[#fffefb] text-stone-600 border-stone-200 hover:border-indigo-300 hover:text-indigo-700'
                  }`}
                >
                  {c.label}
                </button>
              );
            })}
          </div>
        }
      />
    </div>
  );
}
