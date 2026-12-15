import { FigureLayer, useFigureEntrance } from '../components/FigureCues';
import { useEffect, useRef, useState } from 'react';
import { Play, RotateCcw } from 'lucide-react';
import { Frac, Tex, Var } from '../components/MathFormula';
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
  width = 88,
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
      <text x={vbW - 15} y={oy + 19} fontSize="15" fontStyle="italic" fontWeight="700" fill="#6d6960" fontFamily="Georgia, serif">x</text>
      <text x={ox + 12} y={19} fontSize="15" fontStyle="italic" fontWeight="700" fill="#6d6960" fontFamily="Georgia, serif">y</text>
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
      <text x={ox - 8} y={oy + 15} textAnchor="end" fontSize="12" fontStyle="italic" fontWeight="600" fill="#8b867c" fontFamily="Georgia, serif">O</text>
    </g>
  );
}

function fmtSigned(v: number, digits = 1): string {
  if (Math.abs(v) < 1e-4) return '0';
  const sign = v < 0 ? '−' : '';
  const abs = Math.abs(v);
  if (Math.abs(abs - Math.round(abs)) < 1e-3) return `${sign}${Math.round(abs)}`;
  return `${sign}${abs.toFixed(digits)}`;
}

// ============================================================================
// FIGURE 3-6 (拍 1 ～ 拍 2): Parallel vs Coincident Lines (y = 1/2 x + 1 vs + b)
// ============================================================================
export function ParallelCoincidentFigure({
  showControls = true,
  coincidentReached,
  demoSeq,
  highlight,
  onHighlight,
  onCoincidentReached,
}: {
  showControls?: boolean;
  coincidentReached: boolean;
  demoSeq?: number;
  highlight?: string | null;
  onHighlight?: (id: string | null) => void;
  onCoincidentReached: () => void;
}) {
  const [b, setB] = useState(coincidentReached ? 1 : -1);
  const animRef = useRef<number | null>(null);

  useEffect(() => {
    if (!demoSeq) return;
    if (animRef.current !== null) cancelAnimationFrame(animRef.current);
    const startB = b;
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / 700);
      const ease = 1 - Math.pow(1 - p, 3);
      const cur = Math.round((startB + (1 - startB) * ease) * 2) / 2;
      setB(cur);
      if (p < 1) {
        animRef.current = requestAnimationFrame(tick);
      } else {
        setB(1);
        onCoincidentReached();
      }
    };
    animRef.current = requestAnimationFrame(tick);
    return () => {
      if (animRef.current !== null) cancelAnimationFrame(animRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [demoSeq]);

  const vbW = 460;
  const vbH = 290;
  const scale = 38;
  const ox = 190;
  const oy = 176;
  const px = (x: number) => ox + x * scale;
  const py = (y: number) => oy - y * scale;

  const isCoincident = Math.abs(b - 1) < 0.05;
  const hlL1 = highlight === 'par-l1';
  const hlL2 = highlight === 'par-l2';
  const hlGap = highlight === 'par-gap';

  const y1 = (x: number) => 0.5 * x + 1;
  const y2 = (x: number) => 0.5 * x + b;

  return (
    <div className="select-none">
      <svg viewBox={`0 0 ${vbW} ${vbH}`} className="w-full h-auto block overflow-visible">
        <defs>
          <clipPath id="par-clip">
            <rect x="6" y="6" width={vbW - 12} height={vbH - 12} rx="8" />
          </clipPath>
        </defs>

        <g clipPath="url(#par-clip)">
          <BookGrid ox={ox} oy={oy} scale={scale} vbW={vbW} vbH={vbH} xRange={[-4, 6]} yRange={[-2, 4]} />

          {/* Vertical gap highlight between L1 and L2 at x = 2 */}
          {showControls && !isCoincident && (
            <line
              x1={px(2)}
              y1={py(y1(2))}
              x2={px(2)}
              y2={py(y2(2))}
              stroke="#0284c7"
              strokeWidth={hlGap ? 3.5 : 1.8}
              strokeDasharray="5 4"
              opacity={hlGap ? 0.95 : 0.45}
            />
          )}

          {/* Fixed Line L1: y = 1/2 x + 1 */}
          <line
            x1={px(-4.5)}
            y1={py(y1(-4.5))}
            x2={px(6.5)}
            y2={py(y1(6.5))}
            stroke={isCoincident ? '#059669' : '#4338ca'}
            strokeWidth={hlL1 || isCoincident ? 4.4 : 3.2}
            strokeLinecap="round"
            style={{ transition: 'stroke 180ms ease, stroke-width 180ms ease' }}
          />

          {/* Movable Line L2: y = 1/2 x + b */}
          <line
            x1={px(-4.5)}
            y1={py(y2(-4.5))}
            x2={px(6.5)}
            y2={py(y2(6.5))}
            stroke={isCoincident ? '#059669' : '#d97706'}
            strokeWidth={hlL2 ? 4.4 : isCoincident ? 2.6 : 3.2}
            strokeDasharray={isCoincident ? '8 6' : undefined}
            strokeLinecap="round"
            style={{ transition: 'stroke 180ms ease, stroke-width 180ms ease' }}
          />

          {/* Y-intercept dots */}
          <circle cx={px(0)} cy={py(1)} r="5.2" fill="#4338ca" stroke="#fffefb" strokeWidth="2" />
          <circle
            cx={px(0)}
            cy={py(b)}
            r="6"
            fill={isCoincident ? '#059669' : '#d97706'}
            stroke="#fffefb"
            strokeWidth="2.2"
          />
        </g>

        {/* Unmistakable SvgPill labels */}
        <SvgPill
          x={px(3.6)}
          y={py(y1(3.6)) - 22}
          width={90}
          height={26}
          tone={isCoincident ? 'emerald' : 'indigo'}
          active={hlL1}
          text="藍線 L₁"
          onEnter={() => onHighlight?.('par-l1')}
          onLeave={() => onHighlight?.(null)}
        />

        <SvgPill
          x={px(3.6)}
          y={isCoincident ? py(y2(3.6)) + 24 : py(y2(3.6)) + 22}
          width={90}
          height={26}
          tone={isCoincident ? 'emerald' : 'amber'}
          active={hlL2}
          text="橘線 L₂"
          onEnter={() => onHighlight?.('par-l2')}
          onLeave={() => onHighlight?.(null)}
        />

        {hlGap && !isCoincident && (
          <SvgPill
            x={px(2) + 58}
            y={(py(y1(2)) + py(y2(2))) / 2}
            width={102}
            height={25}
            tone="sky"
            active
            text={`上下差 ${fmtSigned(Math.abs(1 - b), 1)} 格`}
          />
        )}
      </svg>

      {/* Zero-Shift Controls (invisible placeholder in Beat 1 so Beat 2 reveal = 0px shift!) */}
      <div
        aria-hidden={!showControls}
        className={`transition-opacity duration-300 ${
          showControls ? 'opacity-100' : 'opacity-0 pointer-events-none select-none'
        }`}
      >
        <FigureControlBar
          readout={
            <>
              <FixedMathSlot className="gap-2">
                <span className="text-stone-500 font-semibold">移動橘線高度</span>
                <input
                  type="range"
                  min={-2}
                  max={3}
                  step={0.5}
                  value={b}
                  aria-label="平移橘線高度"
                  disabled={!showControls}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    setB(v);
                    if (!coincidentReached && Math.abs(v - 1) < 0.05) {
                      onCoincidentReached();
                    }
                  }}
                  className="w-32 accent-amber-600 cursor-pointer shrink-0"
                />
                <span className="font-bold text-amber-800 w-10 text-right tabular-nums">
                  b = {fmtSigned(b, 1)}
                </span>
              </FixedMathSlot>
            </>
          }
          actions={
            <FixedStatusBadge
              activeIndex={isCoincident ? 1 : 0}
              variants={[
                { content: '兩線互相平行（0 個交點）', toneClass: 'bg-indigo-50 text-indigo-800' },
                { content: '✓ 兩線完全重合（疊成同一條！）', toneClass: 'bg-emerald-100 text-emerald-800' },
              ]}
            />
          }
        />
      </div>
    </div>
  );
}

// ============================================================================
// FIGURE 3-7 (拍 4 ～ 拍 5): 90° Rotation Proof (m1 = 2/3 -> m2 = -3/2)
// Zero-Shift slider + always-mounted invisible reset button + SvgPill badges!
// ============================================================================
export function PerpRotateProofFigure({
  reached90,
  showControls = true,
  demoSeq,
  highlight,
  onHighlight,
  onReached90,
}: {
  reached90: boolean;
  showControls?: boolean;
  demoSeq?: number;
  highlight?: string | null;
  onHighlight?: (id: string | null) => void;
  onReached90: () => void;
}) {
  const [angle, setAngle] = useState(reached90 ? 90 : 0);
  const { ref: rotationRef, visible: entered } = useFigureEntrance(reached90, !!demoSeq);
  const animRef = useRef<number | null>(null);
  const curRef = useRef(0);
  curRef.current = angle;

  const cancelAnim = () => {
    if (animRef.current !== null) {
      cancelAnimationFrame(animRef.current);
      animRef.current = null;
    }
  };

  const animateTo = (target: number) => {
    cancelAnim();
    const start = curRef.current;
    if (Math.abs(target - start) < 0.5) {
      setAngle(target);
      if (target >= 89 && !reached90) onReached90();
      return;
    }
    const t0 = performance.now();
    const dur = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 820;
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / dur);
      const ease = 1 - Math.pow(1 - p, 3);
      const val = Math.round(start + (target - start) * ease);
      setAngle(val);
      if (p < 1) {
        animRef.current = requestAnimationFrame(tick);
      } else {
        animRef.current = null;
        setAngle(target);
        if (target >= 89 && !reached90) onReached90();
      }
    };
    animRef.current = requestAnimationFrame(tick);
  };

  useEffect(() => () => cancelAnim(), []);

  useEffect(() => {
    if (!demoSeq || !entered) return;
    animateTo(90);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [demoSeq, entered]);

  const vbW = 460;
  const vbH = 300;
  const scale = 42;
  const ox = 220;
  const oy = 186;
  const px = (x: number) => ox + x * scale;
  const py = (y: number) => oy - y * scale;

  const rad = (angle * Math.PI) / 180;
  const rot = (x: number, y: number) => ({
    x: x * Math.cos(rad) - y * Math.sin(rad),
    y: x * Math.sin(rad) + y * Math.cos(rad),
  });

  // Original right triangle: (0,0), (3,0), (3,2) -> slope m1 = 2/3
  const rCorner = rot(3, 0);
  const rTip = rot(3, 2);

  // Extended lines
  const l1x1 = px(-3.4);
  const l1y1 = py(-3.4 * (2 / 3));
  const l1x2 = px(4.2);
  const l1y2 = py(4.2 * (2 / 3));

  const dirLen = Math.hypot(rTip.x, rTip.y) || 1;
  const ux = rTip.x / dirLen;
  const uy = rTip.y / dirLen;
  const l2x1 = px(-ux * 3.6);
  const l2y1 = py(-uy * 3.6);
  const l2x2 = px(ux * 4.4);
  const l2y2 = py(uy * 4.4);

  const is90 = angle === 90;
  const hlOrig = highlight === 'rot-orig';
  const hlNew = highlight === 'rot-new';
  const hlRight = highlight === 'rot-right';

  // Right angle mark at origin when angle === 90
  const u1x = 3 / Math.hypot(3, 2);
  const u1y = 2 / Math.hypot(3, 2);
  const u2x = -2 / Math.hypot(3, 2);
  const u2y = 3 / Math.hypot(3, 2);
  const ra = 0.42;

  return (
    <div className="select-none">
      <svg ref={rotationRef} viewBox={`0 0 ${vbW} ${vbH}`} className="w-full h-auto block overflow-visible">
        <defs>
          <clipPath id="rot-clip">
            <rect x="6" y="6" width={vbW - 12} height={vbH - 12} rx="8" />
          </clipPath>
        </defs>

        <g clipPath="url(#rot-clip)">
          <BookGrid ox={ox} oy={oy} scale={scale} vbW={vbW} vbH={vbH} xRange={[-4, 5]} yRange={[-2, 4]} />

          {/* Original Indigo Triangle (3, 2) */}
          <polygon
            points={`${px(0)},${py(0)} ${px(3)},${py(0)} ${px(3)},${py(2)}`}
            fill={hlOrig ? 'rgba(79,70,229,0.24)' : 'rgba(79,70,229,0.12)'}
            stroke="#4f46e5"
            strokeWidth={hlOrig ? 2.4 : 1.5}
          />
          <line x1={l1x1} y1={l1y1} x2={l1x2} y2={l1y2} stroke="#4338ca" strokeWidth={hlOrig ? 4 : 3} strokeLinecap="round" />

          {/* Rotated Crimson Triangle (or glowing 90° preview ghost if hovering rot-new/rot-right at 0°!) */}
          {(angle > 0 || hlNew || hlRight) && (
            <>
              <polygon
                points={
                  angle > 0
                    ? `${px(0)},${py(0)} ${px(rCorner.x)},${py(rCorner.y)} ${px(rTip.x)},${py(rTip.y)}`
                    : `${px(0)},${py(0)} ${px(0)},${py(3)} ${px(-2)},${py(3)}`
                }
                fill={hlNew ? 'rgba(225,29,72,0.26)' : 'rgba(225,29,72,0.12)'}
                stroke="#e11d48"
                strokeWidth={hlNew ? 2.6 : 1.6}
                strokeDasharray={angle === 0 ? '5 4' : undefined}
              />
              {angle > 0 && (
                <line x1={l2x1} y1={l2y1} x2={l2x2} y2={l2y2} stroke="#e11d48" strokeWidth={hlNew ? 4 : 3} strokeLinecap="round" />
              )}
            </>
          )}

          {/* Right Angle Square at 90° (or when hovering rot-right!) */}
          {(is90 || hlRight) && (
            <path
              d={`M ${px(u1x * ra)},${py(u1y * ra)} L ${px((u1x + u2x) * ra)},${py((u1y + u2y) * ra)} L ${px(u2x * ra)},${py(u2y * ra)}`}
              fill={hlRight ? 'rgba(16,185,129,0.28)' : 'none'}
              stroke="#059669"
              strokeWidth={hlRight ? 3.2 : 2.3}
            />
          )}

          {/* Origin & Tips */}
          <circle cx={px(3)} cy={py(2)} r="5" fill="#4338ca" stroke="#fffefb" strokeWidth="2" />
          {angle > 0 && <circle cx={px(rTip.x)} cy={py(rTip.y)} r="5.2" fill="#e11d48" stroke="#fffefb" strokeWidth="2" />}
          <circle cx={px(0)} cy={py(0)} r="4.8" fill="#fffefb" stroke="#272b33" strokeWidth="2.4" />
        </g>

        {/* Crisp SvgPill Badges */}
        <SvgPill
          x={px(1.5)}
          y={py(0) + 23}
          width={80}
          height={25}
          tone="indigo"
          active={hlOrig}
          text="寬 +3"
          onEnter={() => onHighlight?.('rot-orig')}
          onLeave={() => onHighlight?.(null)}
        />
        <SvgPill
          x={px(3) + 46}
          y={py(1)}
          width={76}
          height={25}
          tone="indigo"
          active={hlOrig}
          text="高 +2"
          onEnter={() => onHighlight?.('rot-orig')}
          onLeave={() => onHighlight?.(null)}
        />

        <FigureLayer visible={is90 || hlNew} delay={140}>
            <SvgPill
              x={px(-1.4)}
              y={py(3.45)}
              width={80}
              height={25}
              tone="rose"
              active={hlNew}
              text="寬 −2"
              onEnter={() => onHighlight?.('rot-new')}
              onLeave={() => onHighlight?.(null)}
            />
            <SvgPill
              x={px(0) + 46}
              y={py(1.6)}
              width={76}
              height={25}
              tone="rose"
              active={hlNew}
              text="高 +3"
              onEnter={() => onHighlight?.('rot-new')}
              onLeave={() => onHighlight?.(null)}
            />
        </FigureLayer>

        {hlRight && (
          <SvgPill
            x={px(-1.2)}
            y={py(0.85)}
            width={82}
            height={25}
            tone="emerald"
            active
            text="90° 直角"
          />
        )}
      </svg>

      {/* Zero-Shift Controls: Reset button stays mounted (opacity-0 at 0°) so slider NEVER jumps! */}
      <FigureControlBar
        showReadout={showControls}
        showActions={showControls && reached90}
        readout={
          <>
            <FixedMathSlot className="gap-1.5">
              <span className="text-indigo-700 font-bold">
                <Var sub="1">m</Var> = <Frac num="2" den="3" />
              </span>
            </FixedMathSlot>
            <span className="text-stone-300">|</span>
            <FixedMathSlot minWidthClass="min-w-[116px]" className="gap-1.5">
              {is90 ? (
                <span className="text-rose-700 font-bold">
                  <Var sub="2">m</Var> = −<Frac num="3" den="2" />
                </span>
              ) : (
                <span className="text-stone-400 text-[13.5px]">轉到 90° 見證翻轉</span>
              )}
            </FixedMathSlot>
          </>
        }
        actions={
          <div className="flex items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => animateTo(90)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#272b33] hover:bg-indigo-700 text-[#fbfaf6] text-[13px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              轉動 90°
            </button>
            <input
              type="range"
              min={0}
              max={90}
              value={angle}
              aria-label="旋轉角度"
              onChange={(e) => {
                cancelAnim();
                const v = Number(e.target.value);
                setAngle(v);
                if (v === 90 && !reached90) onReached90();
              }}
              className="w-32 accent-indigo-600 cursor-pointer shrink-0"
            />
            <span className="text-[13.5px] font-bold text-stone-600 tabular-nums w-9 text-right shrink-0">
              {angle}°
            </span>
            <button
              type="button"
              tabIndex={angle > 0 ? 0 : -1}
              aria-hidden={angle <= 0}
              onClick={() => animateTo(0)}
              title="回到 0°"
              className={`p-1.5 rounded-full text-stone-400 hover:text-stone-800 transition-opacity shrink-0 ${
                angle > 0 ? 'opacity-100 cursor-pointer' : 'opacity-0 pointer-events-none'
              }`}
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        }
      />
    </div>
  );
}

// ============================================================================
// FIGURE 3-8 (拍 7): Perpendicular Bisector of A(-2,-1) and B(4,3)
// Midpoint M(1, 1), m_AB = 2/3, perpendicular bisector slope = -3/2 (angle ~123.7°)
// ============================================================================
export function PerpBisectorFigure({
  solved,
  demoSeq,
  highlight,
  onHighlight,
  onSolved,
}: {
  solved: boolean;
  demoSeq?: number;
  highlight?: string | null;
  onHighlight?: (id: string | null) => void;
  onSolved: () => void;
}) {
  // Angle of line through M(1, 1); target perpendicular angle = atan2(3, -2) ≈ 124°
  const TARGET_DEG = 124;
  const [deg, setDeg] = useState(72);
  const animRef = useRef<number | null>(null);

  useEffect(() => {
    if (!demoSeq) return;
    if (animRef.current !== null) cancelAnimationFrame(animRef.current);
    const start = deg;
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / 720);
      const ease = 1 - Math.pow(1 - p, 3);
      const val = Math.round(start + (TARGET_DEG - start) * ease);
      setDeg(val);
      if (p < 1) {
        animRef.current = requestAnimationFrame(tick);
      } else {
        setDeg(TARGET_DEG);
        onSolved();
      }
    };
    animRef.current = requestAnimationFrame(tick);
    return () => {
      if (animRef.current !== null) cancelAnimationFrame(animRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [demoSeq]);

  const vbW = 460;
  const vbH = 295;
  const scale = 40;
  const ox = 180;
  const oy = 188;
  const px = (x: number) => ox + x * scale;
  const py = (y: number) => oy - y * scale;

  const A = { x: -2, y: -1 };
  const B = { x: 4, y: 3 };
  const M = { x: 1, y: 1 };

  const isPerp = Math.abs(deg - TARGET_DEG) <= 2;
  const rad = ((isPerp ? Math.atan2(3, -2) * (180 / Math.PI) : deg) * Math.PI) / 180;
  const ext = 165;
  const lx1 = px(M.x) - Math.cos(rad) * ext;
  const ly1 = py(M.y) + Math.sin(rad) * ext;
  const lx2 = px(M.x) + Math.cos(rad) * ext;
  const ly2 = py(M.y) - Math.sin(rad) * ext;

  const hlMid = highlight === 'bis-mid';
  const hlAB = highlight === 'bis-ab';
  const hlPerp = highlight === 'bis-perp';

  // Right angle mark at M(1, 1)
  const u1x = 3 / Math.hypot(3, 2);
  const u1y = 2 / Math.hypot(3, 2);
  const u2x = -2 / Math.hypot(3, 2);
  const u2y = 3 / Math.hypot(3, 2);
  const ra = 0.4;

  // Equal tick marks on AM and MB
  const mAM = { x: -0.5, y: 0 };
  const mMB = { x: 2.5, y: 2 };

  return (
    <div className="select-none">
      <svg viewBox={`0 0 ${vbW} ${vbH}`} className="w-full h-auto block overflow-visible">
        <defs>
          <clipPath id="bis-clip">
            <rect x="6" y="6" width={vbW - 12} height={vbH - 12} rx="8" />
          </clipPath>
        </defs>

        <g clipPath="url(#bis-clip)">
          <BookGrid ox={ox} oy={oy} scale={scale} vbW={vbW} vbH={vbH} xRange={[-3, 6]} yRange={[-2, 4]} />

          {/* Segment AB */}
          <line
            x1={px(A.x)}
            y1={py(A.y)}
            x2={px(B.x)}
            y2={py(B.y)}
            stroke="#4338ca"
            strokeWidth={hlAB ? 4.6 : 3.4}
            strokeLinecap="round"
          />

          {/* Equal-length tick marks on AM and MB */}
          {[mAM, mMB].map((pt, idx) => (
            <line
              key={idx}
              x1={px(pt.x - u2x * 0.16)}
              y1={py(pt.y - u2y * 0.16)}
              x2={px(pt.x + u2x * 0.16)}
              y2={py(pt.y + u2y * 0.16)}
              stroke="#059669"
              strokeWidth={hlMid ? 3 : 2}
              strokeLinecap="round"
            />
          ))}

          {/* Rotatable line through M(1, 1) */}
          <line
            x1={lx1}
            y1={ly1}
            x2={lx2}
            y2={ly2}
            stroke={isPerp ? '#e11d48' : '#94a3b8'}
            strokeWidth={hlPerp || isPerp ? 3.8 : 2.6}
            strokeDasharray={isPerp ? undefined : '6 5'}
            strokeLinecap="round"
          />

          {/* Right-angle square when perpendicular */}
          {isPerp && (
            <path
              d={`M ${px(M.x + u1x * ra)},${py(M.y + u1y * ra)} L ${px(M.x + (u1x + u2x) * ra)},${py(M.y + (u1y + u2y) * ra)} L ${px(M.x + u2x * ra)},${py(M.y + u2y * ra)}`}
              fill="rgba(225,29,72,0.16)"
              stroke="#e11d48"
              strokeWidth="2.4"
            />
          )}

          {/* Points A, B, M */}
          <circle cx={px(A.x)} cy={py(A.y)} r="5.5" fill="#4338ca" stroke="#fffefb" strokeWidth="2" />
          <text x={px(A.x) - 8} y={py(A.y) + 18} textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#3730a3">A(−2, −1)</text>

          <circle cx={px(B.x)} cy={py(B.y)} r="5.5" fill="#4338ca" stroke="#fffefb" strokeWidth="2" />
          <text x={px(B.x) + 6} y={py(B.y) - 10} textAnchor="start" fontSize="13.5" fontWeight="800" fill="#3730a3">B(4, 3)</text>

          <circle cx={px(M.x)} cy={py(M.y)} r="6" fill="#059669" stroke="#fffefb" strokeWidth="2.2" />
        </g>

        {/* SvgPill labels — well-spaced with zero overlap */}
        <SvgPill
          x={px(M.x) + 68}
          y={py(M.y) + 24}
          width={110}
          height={26}
          tone="emerald"
          active={hlMid}
          text="中點 M(1, 1)"
          onEnter={() => onHighlight?.('bis-mid')}
          onLeave={() => onHighlight?.(null)}
        />
        <SvgPill
          x={px(-1.2)}
          y={py(0.85)}
          width={86}
          height={26}
          tone="indigo"
          active={hlAB}
          text="線段 AB"
          onEnter={() => onHighlight?.('bis-ab')}
          onLeave={() => onHighlight?.(null)}
        />
        <SvgPill
          x={px(-0.8)}
          y={py(3.3)}
          width={112}
          height={26}
          tone="rose"
          active={hlPerp || isPerp}
          text={isPerp ? '中垂線 ⊥ AB' : '旋轉對齊 90°'}
          onEnter={() => onHighlight?.('bis-perp')}
          onLeave={() => onHighlight?.(null)}
        />
      </svg>

      <FigureControlBar
        readout={
          <FixedMathSlot className="gap-3">
            <span className="text-stone-500 font-semibold">旋轉過 M 的直線</span>
            <input
              type="range"
              min={60}
              max={150}
              step={1}
              value={deg}
              aria-label="調整中垂線角度"
              onChange={(e) => {
                const v = Number(e.target.value);
                setDeg(v);
                if (!solved && Math.abs(v - TARGET_DEG) <= 2) {
                  onSolved();
                }
              }}
              className="w-36 accent-rose-600 cursor-pointer shrink-0"
            />
            <span className="text-[13.5px] font-bold text-rose-700 w-16 text-left tabular-nums">
              {isPerp ? <Tex math="-\frac{3}{2}" /> : fmtSigned(Math.tan((deg * Math.PI) / 180), 2)}
            </span>
          </FixedMathSlot>
        }
        actions={
          <FixedStatusBadge
            activeIndex={isPerp ? 1 : 0}
            variants={[
              { content: '尚未垂直（試著轉到 90°）', toneClass: 'bg-stone-100 text-stone-600' },
              { content: '✓ 過中點且成 90°＝中垂線！', toneClass: 'bg-emerald-100 text-emerald-800' },
            ]}
          />
        }
      />
    </div>
  );
}
