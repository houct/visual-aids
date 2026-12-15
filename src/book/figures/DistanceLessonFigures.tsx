import { cue, FigureLayer, useFigureEntrance } from '../components/FigureCues';
import { useEffect, useRef, useState } from 'react';
import { RotateCcw, Sparkles } from 'lucide-react';
import { Tex } from '../components/MathFormula';
import {
  FigureControlBar,
  FixedMathSlot,
  FixedStatusBadge,
} from '../components/FigureControls';

function clientToSvg(svg: SVGSVGElement, clientX: number, clientY: number, vbW: number, vbH: number) {
  const rect = svg.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * vbW,
    y: ((clientY - rect.top) / rect.height) * vbH,
  };
}

function fmt(v: number, digits = 1): string {
  if (Math.abs(v) < 1e-4) return '0';
  if (Math.abs(v - Math.round(v)) < 1e-4) return String(Math.round(v));
  return v.toFixed(digits).replace(/\.0+$/, '');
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

/** Right-angle square marker at vertex `V`, oriented along unit directions `u1` and `u2` (SVG screen vectors). */
function rightAnglePath(vx: number, vy: number, u1x: number, u1y: number, u2x: number, u2y: number, size = 10) {
  const p1x = vx + u1x * size;
  const p1y = vy + u1y * size;
  const p2x = vx + (u1x + u2x) * size;
  const p2y = vy + (u1y + u2y) * size;
  const p3x = vx + u2x * size;
  const p3y = vy + u2y * size;
  return `M ${p1x} ${p1y} L ${p2x} ${p2y} L ${p3x} ${p3y}`;
}

// ============================================================================
// FIGURE 3-16: Why Perpendicular Segment is Shortest (Beat 0, POE-Driven!)
// Line L: 3x + 4y - 12 = 0, Point P(4, 4), Foot H(2.08, 1.44), d = 3.2
// ============================================================================
export function PerpendicularShortestFigure({
  targetPresetSeq,
  explored,
  onSettled,
  highlight,
  onHighlight,
}: {
  targetPresetSeq?: number;
  explored: boolean;
  onSettled: () => void;
  highlight?: string | null;
  onHighlight?: (id: string | null) => void;
}) {
  const { ref: svgRef, visible: entered } = useFigureEntrance(explored, explored || !!targetPresetSeq);
  const px = 4;
  const py = 4;
  // Foot H of P(4, 4) onto 3x + 4y - 12 = 0
  const hx = 4 - (3 * 16) / 25; // 2.08
  const hy = 4 - (4 * 16) / 25; // 1.44
  const [qx, setQx] = useState(explored ? hx : 4);
  const [drag, setDrag] = useState(false);

  const [replay, setReplay] = useState<'idle' | 'clear' | 'play'>('idle');
  const measuring = entered && replay !== 'clear';
  const canDrag = explored && replay === 'idle';
  useEffect(() => {
    if (replay !== 'clear') return;
    const timer = window.setTimeout(() => setReplay('play'), 370);
    return () => window.clearTimeout(timer);
  }, [replay]);

  // Show the construction before comparing lengths. Replay stays local to the illustration.
  useEffect(() => {
    if ((!targetPresetSeq && replay !== 'play') || !measuring) return;
    let raf = 0;
    const startX = qx;
    const t0 = performance.now();
    const tick = (now: number) => {
      // First trace PH and mark the right angle. Only then move the endpoint.
      const p = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 1 : Math.min(1, Math.max(0, (now - t0 - 940) / 920));
      const ease = 1 - Math.pow(1 - p, 3);
      setQx(startX + (hx - startX) * ease);
      if (p < 1) raf = requestAnimationFrame(tick);
      else {
        setQx(hx);
        if (replay === 'play') setReplay('idle');
        else onSettled();
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [targetPresetSeq, measuring, replay]);

  const vbW = 460;
  const vbH = 305;
  const ox = 116;
  const oy = 242;
  const scale = 44;
  const w2x = (x: number) => ox + x * scale;
  const w2y = (y: number) => oy - y * scale;

  const qy = (12 - 3 * qx) / 4;
  const pqLen = Math.hypot(qx - px, qy - py);
  const phLen = 3.2;
  const isAtFoot = Math.abs(qx - hx) < 1e-6;

  const handleMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!drag || !svgRef.current) return;
    const pt = clientToSvg(svgRef.current, e.clientX, e.clientY, vbW, vbH);
    let nx = Math.max(-0.5, Math.min(5.2, (pt.x - ox) / scale));
    if (Math.abs(nx - hx) < 0.18) nx = hx;
    setQx(nx);
  };

  // Screen unit directions for right-angle mark at H (towards P and towards Q or line direction)
  const dirHPx = (w2x(px) - w2x(hx)) / (Math.hypot(w2x(px) - w2x(hx), w2y(py) - w2y(hy)) || 1);
  const dirHPy = (w2y(py) - w2y(hy)) / (Math.hypot(w2x(px) - w2x(hx), w2y(py) - w2y(hy)) || 1);
  const lineSide = qx >= hx ? 1 : -1;
  const dirHLx = lineSide * 0.8;
  const dirHLy = lineSide * 0.6; // in SVG y-down, line dx=4, dy=+3 (since y drops as x rises)

  const hlPQ = highlight === 'pq';
  const hlPH = highlight === 'ph';

  return (
    <div>
      <svg
        style={{ pointerEvents: canDrag ? undefined : 'none' }}
        ref={svgRef}
        viewBox={`0 0 ${vbW} ${vbH}`}
        className="w-full h-auto block select-none touch-none"
        onPointerMove={handleMove}
        onPointerUp={() => setDrag(false)}
        onPointerLeave={() => setDrag(false)}
      >
        <BookGrid ox={ox} oy={oy} scale={scale} vbW={vbW} vbH={vbH} xRange={[-1, 6]} yRange={[-1, 5]} />

        <FigureLayer visible={measuring} delay={520}>
        {!isAtFoot && (
          <polygon
            points={`${w2x(px)},${w2y(py)} ${w2x(hx)},${w2y(hy)} ${w2x(qx)},${w2y(qy)}`}
            fill="rgba(79,70,229,0.09)"
          />
        )}

        </FigureLayer>
        {/* Line L: 3x + 4y - 12 = 0 */}
        <line
          x1={w2x(-1.4)}
          y1={w2y((12 + 4.2) / 4)}
          x2={w2x(6)}
          y2={w2y((12 - 18) / 4)}
          stroke="#272b33"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <text
          x={w2x(0.8)}
          y={w2y(3.35)}
          fontSize="13.5"
          fontWeight="800"
          fill="#272b33"
          paintOrder="stroke"
          stroke="#fbfaf6"
          strokeWidth="4.5"
        >
          L: 3x + 4y − 12 = 0
        </text>

        <FigureLayer visible={measuring} delay={520}>
        <path
          d={rightAnglePath(w2x(hx), w2y(hy), dirHPx, dirHPy, dirHLx, dirHLy, 9.5)}
          fill="none"
          stroke="#059669"
          strokeWidth="2"
        />

        </FigureLayer>
        <FigureLayer visible={measuring}>
        <line
          x1={w2x(px)}
          y1={w2y(py)}
          x2={w2x(hx)}
          y2={w2y(hy)}
          stroke="#059669"
          strokeWidth={hlPH || isAtFoot ? 4.2 : 2.6}
          pathLength="1"
          strokeLinecap="round"
          onMouseEnter={() => onHighlight?.('ph')}
          onMouseLeave={() => onHighlight?.(null)}
          className="cursor-pointer draw-stroke"
        />
        </FigureLayer>

        {/* Hypotenuse PQ */}
        {!isAtFoot && (
          <line
            x1={w2x(px)}
            y1={w2y(py)}
            x2={w2x(qx)}
            y2={w2y(qy)}
            stroke="#4338ca"
            strokeWidth={hlPQ ? 4.5 : 3}
            strokeLinecap="round"
            onMouseEnter={() => onHighlight?.('pq')}
            onMouseLeave={() => onHighlight?.(null)}
            className="cursor-pointer"
          />
        )}

        {/* Foot H dot */}
        <circle cx={w2x(hx)} cy={w2y(hy)} r="5.5" fill="#fffefb" stroke="#059669" strokeWidth="2.6" />
        <text
          x={w2x(hx) - 16}
          y={w2y(hy) + 18}
          textAnchor="middle"
          fontSize="13.5"
          fontWeight="800"
          fill="#047857"
          paintOrder="stroke"
          stroke="#fbfaf6"
          strokeWidth="4"
        >
          垂足 H
        </text>

        {/* Point P */}
        <circle cx={w2x(px)} cy={w2y(py)} r="6" fill="#4338ca" stroke="#fffefb" strokeWidth="2.5" />
        <text
          x={w2x(px) + 12}
          y={w2y(py) - 8}
          fontSize="14"
          fontWeight="800"
          fill="#3730a3"
          paintOrder="stroke"
          stroke="#fbfaf6"
          strokeWidth="4"
        >
          P(4, 4)
        </text>

        {/* Draggable Q on L */}
        <g
          className="cursor-grab active:cursor-grabbing"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            setDrag(true);
          }}
        >
          <circle cx={w2x(qx)} cy={w2y(qy)} r="22" fill="transparent" />
          <circle
            cx={w2x(qx)}
            cy={w2y(qy)}
            r={drag ? 16 : 13}
            fill={isAtFoot ? 'rgba(5,150,105,0.24)' : 'rgba(217,119,6,0.22)'}
            className={!canDrag || drag ? 'invisible' : 'svg-handle-halo'}
          />
          <circle
            cx={w2x(qx)}
            cy={w2y(qy)}
            r="7.5"
            fill="#fffefb"
            stroke={isAtFoot ? '#059669' : '#d97706'}
            strokeWidth="3.2"
          />
          <text
            x={w2x(qx) + 12}
            y={w2y(qy) - 12}
            fontSize="13.5"
            fontWeight="800"
            fill={isAtFoot ? '#047857' : '#b45309'}
            paintOrder="stroke"
            stroke="#fbfaf6"
            strokeWidth="4"
          >
            {isAtFoot ? 'Q = H' : canDrag ? '拖動 Q' : qx === 4 ? 'Q(4, 0)' : 'Q'}
          </text>
        </g>
      </svg>

      <FigureControlBar showActions={canDrag} showReadout={measuring}
        readout={
          <>
            <FixedMathSlot minWidthClass="min-w-[125px] justify-center">
              <span className="font-bold text-stone-700">
                <Tex math={`\\overline{PQ} = ${fmt(pqLen, 2)}`} />
              </span>
            </FixedMathSlot>
            <span {...cue(canDrag)}>
            <FixedStatusBadge
              activeIndex={isAtFoot ? 1 : 0}
              variants={[
                {
                  content: `斜邊 > 垂距 ${phLen}`,
                  toneClass: 'bg-amber-100/80 text-amber-800',
                },
                {
                  content: `✓ 垂足最短距離 = ${phLen}`,
                  toneClass: 'bg-emerald-100/90 text-emerald-800',
                },
              ]}
            />
            </span>
          </>
        }
        actions={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setQx(4);
                setReplay('clear');
              }}
              className="px-3 py-1 rounded-full text-[12.5px] font-bold bg-stone-100 text-stone-600 hover:bg-stone-200/70 transition-colors cursor-pointer"
            >
              重播比較
            </button>
            <button
              type="button"
              onClick={() => setQx(isAtFoot ? 4 : hx)}
              className="min-w-[112px] px-3 py-1 rounded-full text-[12.5px] font-bold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition-colors cursor-pointer"
            >
              {isAtFoot ? '移回 (4, 0)' : '對齊垂足 H'}
            </button>
          </div>
        }
      />
    </div>
  );
}

// ============================================================================
// FIGURE 3-17: Horizontal/Vertical Right Triangle Area Proof (Beat 1)
// Line L: 3x + 4y - 12 = 0, draggable integer P(px, py)
// ============================================================================
export function AreaProofDistanceFigure({
  explored,
  highlight,
  onHighlight,
}: {
  explored: boolean;
  highlight?: string | null;
  onHighlight?: (id: string | null) => void;
}) {
  const { ref: svgRef, visible: entered } = useFigureEntrance(explored);
  const [px, setPx] = useState(4);
  const [py, setPy] = useState(4);
  const [drag, setDrag] = useState(false);

  const vbW = 460;
  const vbH = 305;
  const ox = 116;
  const oy = 242;
  const scale = 44;
  const w2x = (x: number) => ox + x * scale;
  const w2y = (y: number) => oy - y * scale;

  const raw = 3 * px + 4 * py - 12;
  const dist = Math.abs(raw) / 5;
  const hx = px - (3 * raw) / 25;
  const hy = py - (4 * raw) / 25;
  const yV = (12 - 3 * px) / 4; // V = (px, yV)
  const xU = (12 - 4 * py) / 3; // U = (xU, py)
  const onLine = Math.abs(raw) < 1e-4;

  const handleMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!drag || !svgRef.current) return;
    const pt = clientToSvg(svgRef.current, e.clientX, e.clientY, vbW, vbH);
    const nx = Math.max(0, Math.min(5, Math.round((pt.x - ox) / scale)));
    const ny = Math.max(0, Math.min(4, Math.round((oy - pt.y) / scale)));
    setPx(nx);
    setPy(ny);
  };

  const hlPV = highlight === 'pv';
  const hlPU = highlight === 'pu';
  const hlD = highlight === 'alt-d';

  return (
    <div>
      <svg
        style={{ pointerEvents: explored ? undefined : 'none' }}
        ref={svgRef}
        viewBox={`0 0 ${vbW} ${vbH}`}
        className="w-full h-auto block select-none touch-none"
        onPointerMove={handleMove}
        onPointerUp={() => setDrag(false)}
        onPointerLeave={() => setDrag(false)}
      >
        <BookGrid ox={ox} oy={oy} scale={scale} vbW={vbW} vbH={vbH} xRange={[-1, 6]} yRange={[-1, 5]} />

        {/* Line L */}
        <line
          x1={w2x(-1.4)}
          y1={w2y((12 + 4.2) / 4)}
          x2={w2x(6)}
          y2={w2y((12 - 18) / 4)}
          stroke="#272b33"
          strokeWidth="2.5"
          strokeLinecap="round"
        />

        {!onLine && (
          <>
            <FigureLayer visible={entered} delay={920}>
            <polygon
              points={`${w2x(px)},${w2y(py)} ${w2x(px)},${w2y(yV)} ${w2x(xU)},${w2y(py)}`}
              fill="rgba(79,70,229,0.09)"
            />

            </FigureLayer>
            <FigureLayer visible={entered}>
            <line
              x1={w2x(px)}
              y1={w2y(py)}
              x2={w2x(px)}
              y2={w2y(yV)}
              stroke="#059669"
              strokeWidth={hlPV ? 5 : 3}
              strokeLinecap="round"
              onMouseEnter={() => onHighlight?.('pv')}
              onMouseLeave={() => onHighlight?.(null)}
              pathLength="1" className="draw-stroke cursor-pointer"
            />

            </FigureLayer>
            <FigureLayer visible={entered} delay={480}>
            <line
              x1={w2x(px)}
              y1={w2y(py)}
              x2={w2x(xU)}
              y2={w2y(py)}
              stroke="#d97706"
              strokeWidth={hlPU ? 5 : 3}
              strokeLinecap="round"
              onMouseEnter={() => onHighlight?.('pu')}
              onMouseLeave={() => onHighlight?.(null)}
              pathLength="1" className="draw-stroke cursor-pointer"
            />

            </FigureLayer>
            <FigureLayer visible={entered} delay={1250}>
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
              pathLength="1" className="draw-stroke cursor-pointer"
            />

            <path d={rightAnglePath(w2x(hx), w2y(hy), Math.sign(raw)*0.6, -Math.sign(raw)*0.8, 0.8, 0.6, 8)}
              fill="none" stroke="#e11d48" strokeWidth="1.6" />
            <circle cx={w2x(hx)} cy={w2y(hy)} r="4.5" fill="#fffefb" stroke="#e11d48" strokeWidth="2.5" />
            <text
              x={w2x(hx) - 10}
              y={w2y(hy) + 16}
              textAnchor="middle"
              fontSize="13"
              fontWeight="800"
              fill="#be123c"
              paintOrder="stroke"
              stroke="#fbfaf6"
              strokeWidth="4"
            >
              H
            </text>

            </FigureLayer>
            <FigureLayer visible={entered} delay={930}>
            <path
              d={rightAnglePath(
                w2x(px),
                w2y(py),
                0,
                yV < py ? 1 : -1,
                xU < px ? -1 : 1,
                0,
                9
              )}
              fill="none"
              stroke="#64748b"
              strokeWidth="1.6"
            />

            {/* Labels V and U placed safely along triangle legs */}
            <circle cx={w2x(px)} cy={w2y(yV)} r="4" fill="#059669" />
            <text x={w2x(px) + 10} y={w2y(yV) - 6} fontSize="14" fontWeight="800"
              fill="#047857" paintOrder="stroke" stroke="#fbfaf6" strokeWidth="4">V</text>
            <text
              x={px >= 4 ? w2x(px) - 10 : w2x(px) + 10}
              y={(w2y(py) + w2y(yV)) / 2 + 4}
              textAnchor={px >= 4 ? 'end' : 'start'}
              fontSize="13"
              fontWeight="800"
              fill="#047857"
              paintOrder="stroke"
              stroke="#fbfaf6"
              strokeWidth="4"
            >
              PV={fmt(Math.abs(py - yV), 2)}
            </text>
            <circle cx={w2x(xU)} cy={w2y(py)} r="4" fill="#d97706" />
            <text x={w2x(xU) - 14} y={w2y(py) - 7} fontSize="14" fontWeight="800"
              fill="#b45309" paintOrder="stroke" stroke="#fbfaf6" strokeWidth="4">U</text>
            <text
              x={(w2x(px) + w2x(xU)) / 2}
              y={w2y(py) - 10}
              textAnchor="middle"
              fontSize="13"
              fontWeight="800"
              fill="#b45309"
              paintOrder="stroke"
              stroke="#fbfaf6"
              strokeWidth="4"
            >
              PU={fmt(Math.abs(px - xU), 2)}
            </text>
            </FigureLayer>
          </>
        )}

        {/* Draggable P */}
        <g
          className="cursor-grab active:cursor-grabbing"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            setDrag(true);
          }}
        >
          <circle cx={w2x(px)} cy={w2y(py)} r="22" fill="transparent" />
          <circle
            cx={w2x(px)}
            cy={w2y(py)}
            r={drag ? 16 : 13}
            fill="rgba(79,70,229,0.2)"
            className={!explored || drag ? 'invisible' : 'svg-handle-halo'}
          />
          <circle cx={w2x(px)} cy={w2y(py)} r="7.5" fill="#fffefb" stroke="#4338ca" strokeWidth="3.2" />
          <text
            x={w2x(px) + 12}
            y={w2y(py) - 10}
            fontSize="13.5"
            fontWeight="800"
            fill="#3730a3"
            paintOrder="stroke"
            stroke="#fbfaf6"
            strokeWidth="4"
          >
            P({px}, {py})
          </text>
        </g>
      </svg>

      <FigureControlBar showActions={explored} showReadout={explored}
        readout={
          <FixedMathSlot minWidthClass="min-w-[290px] justify-center">
            <Tex
              math={`d = \\dfrac{|3(${px}) + 4(${py}) - 12|}{\\sqrt{3^2 + 4^2}} = \\dfrac{${Math.abs(raw)}}{5} = ${fmt(dist, 1)}`}
            />
          </FixedMathSlot>
        }
        actions={
          <div className="flex items-center gap-2">
            {[
              { label: 'P(4, 4)', x: 4, y: 4 },
              { label: 'P(5, 3)', x: 5, y: 3 },
              { label: '原點 (0, 0)', x: 0, y: 0 },
            ].map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setPx(p.x);
                  setPy(p.y);
                }}
                className={`px-3 py-1 rounded-full text-[12.5px] font-bold transition-colors cursor-pointer ${
                  px === p.x && py === p.y
                    ? 'bg-[#242933] text-[#fbfaf6]'
                    : 'bg-stone-100 text-stone-600 hover:bg-stone-200/70'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        }
      />
    </div>
  );
}

// ============================================================================
// FIGURE 3-18: Distance Between Two Parallel Lines (Beat 2)
// L1: 3x + 4y - 12 = 0, L2: 3x + 4y + 8 = 0  ->  d = 20 / 5 = 4
// ============================================================================
export function ParallelDistanceFigure({ explored, onMove }: {
  explored: boolean;
  onMove: () => void;
}) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [px, setPx] = useState(0);
  const [drag, setDrag] = useState(false);

  const vbW = 460;
  const vbH = 295;
  const ox = 225;
  const oy = 166;
  const scale = 33;
  const w2x = (x: number) => ox + x * scale;
  const w2y = (y: number) => oy - y * scale;

  // Point P on L1: 3x + 4y - 12 = 0
  const py = (12 - 3 * px) / 4;
  // Projection H on L2: 3x + 4y + 8 = 0 -> vector step - (3*20/25, 4*20/25) = (-2.4, -3.2)
  const hx = px - 2.4;
  const hy = py - 3.2;

  const handleMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!drag || !svgRef.current) return;
    const pt = clientToSvg(svgRef.current, e.clientX, e.clientY, vbW, vbH);
    const nx = Math.max(-0.5, Math.min(4.2, Math.round(((pt.x - ox) / scale) * 5) / 5));
    if (nx !== px && !explored) onMove();
    setPx(nx);
  };

  return (
    <div>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${vbW} ${vbH}`}
        className="w-full h-auto block select-none touch-none"
        onPointerMove={handleMove}
        onPointerUp={() => setDrag(false)}
        onPointerLeave={() => setDrag(false)}
      >
        <BookGrid ox={ox} oy={oy} scale={scale} vbW={vbW} vbH={vbH} xRange={[-6, 5]} yRange={[-3, 3]} />

        {/* L1: 3x + 4y - 12 = 0 */}
        <line
          x1={w2x(-1)}
          y1={w2y((12 + 3) / 4)}
          x2={w2x(5.5)}
          y2={w2y((12 - 16.5) / 4)}
          stroke="#4338ca"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <text x={w2x(2.2)} y={w2y(1.35) - 18} fontSize="13" fontWeight="800" fill="#3730a3" paintOrder="stroke" stroke="#fbfaf6" strokeWidth="4">
          L₁: 3x + 4y − 12 = 0
        </text>

        {/* L2: 3x + 4y + 8 = 0 */}
        <line
          x1={w2x(-5.8)}
          y1={w2y((-8 + 17.4) / 4)}
          x2={w2x(2)}
          y2={w2y((-8 - 6) / 4)}
          stroke="#059669"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <text x={w2x(-5.4)} y={w2y(0.9) + 26} fontSize="13" fontWeight="800" fill="#047857" paintOrder="stroke" stroke="#fbfaf6" strokeWidth="4">
          L₂: 3x + 4y + 8 = 0
        </text>

        {/* Sliding ruler perpendicular segment PH */}
        <line
          x1={w2x(px)}
          y1={w2y(py)}
          x2={w2x(hx)}
          y2={w2y(hy)}
          stroke="#e11d48"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path d={rightAnglePath(w2x(hx), w2y(hy), 0.6, -0.8, 0.8, 0.6, 8.5)} fill="none" stroke="#e11d48" strokeWidth="1.8" />
        <circle cx={w2x(hx)} cy={w2y(hy)} r="4.5" fill="#fffefb" stroke="#e11d48" strokeWidth="2.5" />

        <text
          x={(w2x(px) + w2x(hx)) / 2 + 12}
          y={(w2y(py) + w2y(hy)) / 2 + 4}
          fontSize="13.5"
          fontWeight="800"
          fill="#be123c"
          paintOrder="stroke"
          stroke="#fbfaf6"
          strokeWidth="4"
        >
          d 恆等於 4
        </text>

        {/* Draggable P on L1 */}
        <g
          className="cursor-grab active:cursor-grabbing"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            setDrag(true);
          }}
        >
          <circle cx={w2x(px)} cy={w2y(py)} r="22" fill="transparent" />
          <circle cx={w2x(px)} cy={w2y(py)} r={drag ? 16 : 13} fill="rgba(79,70,229,0.2)" className={drag ? '' : 'svg-handle-halo'} />
          <circle cx={w2x(px)} cy={w2y(py)} r="7.5" fill="#fffefb" stroke="#4338ca" strokeWidth="3.2" />
          <text
            x={w2x(px) + 12}
            y={w2y(py) - 10}
            fontSize="13"
            fontWeight="800"
            fill="#3730a3"
            paintOrder="stroke"
            stroke="#fbfaf6"
            strokeWidth="4"
          >
            P({fmt(px, 1)}, {fmt(py, 1)})
          </text>
        </g>
      </svg>

      <FigureControlBar showReadout={explored}
        readout={
          <FixedMathSlot minWidthClass="min-w-[270px] justify-center">
            <Tex math={`d(L_1, L_2) = \\dfrac{|-12 - 8|}{\\sqrt{3^2 + 4^2}} = \\dfrac{20}{5} = 4`} />
          </FixedMathSlot>
        }
        actions={
          <div className="flex items-center gap-2">
            {[
              { label: '選 P(0, 3)', x: 0 },
              { label: '選 P(4, 0)', x: 4 },
            ].map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setPx(p.x);
                  if (!explored && p.x !== px) onMove();
                }}
                className={`px-3 py-1 rounded-full text-[12.5px] font-bold transition-colors cursor-pointer ${
                  Math.abs(px - p.x) < 0.05
                    ? 'bg-[#242933] text-[#fbfaf6]'
                    : 'bg-stone-100 text-stone-600 hover:bg-stone-200/70'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        }
      />
    </div>
  );
}

// ============================================================================
// FIGURE 3-19 (✨ 80/20 Signature Moment): Mirror Paper-Fold Laser Theater
// A(-3, 2) & B(1, 1) -> B'(1, -1), collinear optimum Q*(-1/3, 0), min length = 5!
// ============================================================================
export function MirrorFoldTheater({
  onReachedOptimum,
  explored,
}: {
  explored: boolean;
  onReachedOptimum?: () => void;
}) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [qx, setQx] = useState(explored ? -1 / 3 : -2.2);
  const [folded, setFolded] = useState(explored);
  const [foldProgress, setFoldProgress] = useState(explored ? 1 : 0); // 0 -> 1 mirror sheet flip!
  const [drag, setDrag] = useState(false);

  const ax = -3;
  const ay = 2;
  const bx = 1;
  const by = 1;
  const optX = -1 / 3; // collinear A(-3,2), Q*(-1/3,0), B'(1,-1) -> exact length 5!

  const aqLen = Math.hypot(qx - ax, -ay);
  const qbLen = Math.hypot(bx - qx, by);
  const totalLen = aqLen + qbLen;
  const isOpt = Math.abs(qx - optX) < 1e-8;

  const canAlign = folded && foldProgress === 1;
  const [aligning, setAligning] = useState(false);
  const canDrag = canAlign && !aligning;

  // Smooth fold / unfold mirror flap animation
  useEffect(() => {
    let raf = 0;
    const start = foldProgress;
    const target = folded ? 1 : 0;
    if (Math.abs(start - target) < 0.01) {
      setFoldProgress(target);
      return;
    }
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : Math.min(1, (now - t0) / 720);
      const ease = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      setFoldProgress(start + (target - start) * ease);
      if (p < 1) raf = requestAnimationFrame(tick);
      else setFoldProgress(target);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [folded]);

  const alignRafRef = useRef<number>(0);

  useEffect(() => {
    return () => {
      if (alignRafRef.current) cancelAnimationFrame(alignRafRef.current);
    };
  }, []);

  // Smooth one-click laser alignment to A - Q* - B'
  const alignCollinear = () => {
    setAligning(true);
    if (alignRafRef.current) cancelAnimationFrame(alignRafRef.current);
    const startX = qx;
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : Math.min(1, (now - t0) / 780);
      const ease = 1 - Math.pow(1 - p, 3);
      setQx(startX + (optX - startX) * ease);
      if (p < 1) alignRafRef.current = requestAnimationFrame(tick);
      else {
        setQx(optX);
        setAligning(false);
      }
    };
    alignRafRef.current = requestAnimationFrame(tick);
  };

  const reachedRef = useRef(onReachedOptimum);
  reachedRef.current = onReachedOptimum;

  useEffect(() => {
    if (folded && foldProgress === 1 && isOpt) reachedRef.current?.();
  }, [folded, foldProgress, isOpt]);

  const vbW = 680;
  const vbH = 290;
  const ox = 365;
  const oy = 165;
  const scale = 52;
  const w2x = (x: number) => ox + x * scale;
  const w2y = (y: number) => oy - y * scale;

  // Folded Y coordinate of B during flip animation (+by -> -by)
  const animBpy = by * (1 - 2 * foldProgress);

  const handleMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!drag || !svgRef.current) return;
    const pt = clientToSvg(svgRef.current, e.clientX, e.clientY, vbW, vbH);
    let nx = Math.max(-4.5, Math.min(3.5, (pt.x - ox) / scale));
    if (Math.abs(nx - optX) < 0.14) nx = optX;
    setQx(nx);
  };

  return (
    <div className="my-5 rounded-2xl border border-stone-200/90 bg-[#fffefb] px-4 py-4 sm:px-6 sm:py-5 max-w-[700px] mx-auto shadow-sm">
      <div className="flex items-center justify-between gap-2 flex-wrap mb-2">
        <span className="inline-flex items-center gap-1.5 text-[12.5px] font-extrabold tracking-wide text-indigo-700">
          <Sparkles className="w-3.5 h-3.5" />
          圖 3-19　鏡紙翻摺與最短路徑
        </span>
        <FixedStatusBadge
          activeIndex={!canAlign ? 0 : isOpt ? 2 : 1}
          variants={[
            { content: '先觀察折線 AQB', toneClass: 'bg-amber-100/80 text-amber-800' },
            { content: '拖動 Q，試著縮短折線', toneClass: 'bg-sky-100 text-sky-800' },
            { content: '✓ 最短路徑 = 5', toneClass: 'bg-emerald-100/90 text-emerald-800' },
          ]}
        />
      </div>

      <svg
        style={{ pointerEvents: canDrag ? undefined : 'none' }}
        ref={svgRef}
        viewBox={`0 0 ${vbW} ${vbH}`}
        className="w-full h-auto block select-none touch-none"
        onPointerMove={handleMove}
        onPointerUp={() => setDrag(false)}
        onPointerLeave={() => setDrag(false)}
      >
        <BookGrid ox={ox} oy={oy} scale={scale} vbW={vbW} vbH={vbH} xRange={[-5, 4]} yRange={[-2, 3]} />

        {/* Lower Mirror Region (x-axis as mirror L: y = 0) */}
        <rect x="14" y={oy} width={vbW - 28} height={vbH - oy - 12} fill="rgba(14,165,233,0.045)" />
        <line x1="14" y1={oy} x2={vbW - 14} y2={oy} stroke="#0284c7" strokeWidth="3" />
        <text x={vbW - 22} y={oy - 10} textAnchor="end" fontSize="13" fontWeight="800" fill="#0369a1" paintOrder="stroke" stroke="#fbfaf6" strokeWidth="4">
          鏡面直線 L (x 軸)
        </text>

        {/* Unwrapped straight reference A -> B' visible as mirror unfolds */}
        <FigureLayer visible={foldProgress === 1 && !isOpt} delay={170}>
          <line
            x1={w2x(ax)}
            y1={w2y(ay)}
            x2={w2x(bx)}
            y2={w2y(-by)}
            stroke="#f59e0b"
            strokeOpacity={foldProgress * 0.72}
            strokeWidth="2.2"
            strokeDasharray="6 4"
          />
        </FigureLayer>

        {/* Mirror Fold Guide B <-> B' */}
        {foldProgress > 0.05 && (
          <>
            <line
              x1={w2x(bx)}
              y1={w2y(by)}
              x2={w2x(bx)}
              y2={w2y(animBpy)}
              stroke="#94a3b8"
              strokeWidth="1.6"
              strokeDasharray="4 4"
            />
            <line
              x1={w2x(qx)}
              y1={w2y(0)}
              x2={w2x(bx)}
              y2={w2y(animBpy)}
              stroke="#0284c7"
              strokeOpacity={Math.min(1, foldProgress * 1.15)}
              strokeWidth="2.8"
              strokeDasharray="6 4"
            />
            <circle cx={w2x(bx)} cy={w2y(animBpy)} r="5.5" fill="#fffefb" stroke="#0284c7" strokeWidth="2.8" />
            {foldProgress > 0.6 && (
              <text
                x={w2x(bx) + 12}
                y={w2y(-by) + 5}
                fontSize="13.5"
                fontWeight="800"
                fill="#0369a1"
                paintOrder="stroke"
                stroke="#fbfaf6"
                strokeWidth="4"
              >
                對稱點 B′(1, −1)
              </text>
            )}
          </>
        )}

        {/* Reflected laser beam A -> Q -> B */}
        <polyline
          points={`${w2x(ax)},${w2y(ay)} ${w2x(qx)},${w2y(0)} ${w2x(bx)},${w2y(by)}`}
          fill="none"
          stroke={isOpt ? '#059669' : '#4f46e5'}
          strokeWidth={isOpt ? 3.8 : 2.9}
          strokeLinejoin="round"
        />

        {/* Points A and B */}
        <circle cx={w2x(ax)} cy={w2y(ay)} r="6" fill="#fffefb" stroke="#4338ca" strokeWidth="2.8" />
        <text x={w2x(ax) - 10} y={w2y(ay) - 12} textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#3730a3" paintOrder="stroke" stroke="#fbfaf6" strokeWidth="4">
          A(−3, 2)
        </text>
        <circle cx={w2x(bx)} cy={w2y(by)} r="6" fill="#fffefb" stroke="#e11d48" strokeWidth="2.8" />
        <text x={w2x(bx) + 12} y={w2y(by) - 12} fontSize="13.5" fontWeight="800" fill="#be123c" paintOrder="stroke" stroke="#fbfaf6" strokeWidth="4">
          B(1, 1)
        </text>

        {/* Draggable Bounce Point Q on mirror */}
        <g
          className="cursor-grab active:cursor-grabbing"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            setDrag(true);
          }}
        >
          <circle cx={w2x(qx)} cy={w2y(0)} r="24" fill="transparent" />
          <circle
            cx={w2x(qx)}
            cy={w2y(0)}
            r={drag ? 17 : 13.5}
            fill={isOpt ? 'rgba(5,150,105,0.24)' : 'rgba(217,119,6,0.22)'}
            className={!canDrag || drag ? 'invisible' : 'svg-handle-halo'}
          />
          <circle
            cx={w2x(qx)}
            cy={w2y(0)}
            r="7.5"
            fill="#fffefb"
            stroke={isOpt ? '#059669' : '#d97706'}
            strokeWidth="3.2"
          />
          <text
            x={w2x(qx)}
            y={w2y(0) + 26}
            textAnchor="middle"
            fontSize="13.5"
            fontWeight="800"
            fill={isOpt ? '#047857' : '#b45309'}
            paintOrder="stroke"
            stroke="#fbfaf6"
            strokeWidth="4"
          >
            Q({fmt(qx, 2)}, 0)
          </text>
        </g>
      </svg>

      <FigureControlBar
        readout={
          <>
            <FixedMathSlot minWidthClass="min-w-[215px] justify-center">
              <span className={`font-bold ${isOpt ? 'text-emerald-700' : 'text-indigo-700'}`}>
                <Tex math={`\\overline{AQ} + \\overline{QB} = ${fmt(totalLen, 2)}`} />
              </span>
            </FixedMathSlot>
            <span {...cue(canAlign && isOpt, 240)} className="text-[13.5px] font-semibold text-stone-500 whitespace-nowrap">
              理論最小值 <Tex math="\overline{AB'} = 5" />
            </span>
          </>
        }
        actions={
          <div className="grid place-items-center">
            <button
              type="button"
              {...cue(!folded && foldProgress === 0)}
              onClick={() => setFolded(true)}
              className="row-start-1 col-start-1 px-4 py-2 rounded-full text-[13px] font-bold bg-[#242933] hover:bg-indigo-700 text-white"
            >
              ① 鏡紙翻摺出 B′
            </button>
            <button
              type="button"
              {...cue(canDrag && !isOpt, 320)}
              onClick={alignCollinear}
              className="row-start-1 col-start-1 px-4 py-2 rounded-full text-[13px] font-bold bg-emerald-700 hover:bg-emerald-800 text-white"
            >
              ② 一鍵拉直 A−Q−B′
            </button>
            <button
              type="button"
              {...cue(canAlign && isOpt, 320)}
              onClick={() => {
                setFolded(false);
                setQx(-2.2);
              }}
              className="row-start-1 col-start-1 inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-[13px] font-bold bg-stone-100 hover:bg-stone-200 text-stone-700"
            >
              <RotateCcw className="w-3.5 h-3.5" /> 再看一次翻摺
            </button>
          </div>
        }
      />
    </div>
  );
}

// ============================================================================
// FIGURE 3-20: 3-Step Foot & Reflection Point on Oblique Line L (Beat 4)
// P(4, 3), L: x + 2y - 5 = 0  ->  L⊥: 2x - y = 5  ->  H(3, 1)  ->  P'(2, -1)
// ============================================================================
const SYM_STAGES = [
  {
    btn: '① 作垂線',
    eqTex: 'L_{\\perp}: 2x - y = 5',
  },
  {
    btn: '② 求垂足 H',
    eqTex: 'H(3, 1) = L \\cap L_{\\perp}',
  },
  {
    btn: '③ 跳出對稱點',
    eqTex: "P' = 2H - P = (2, -1)",
  },
];

export function SymmetryStepsFigure({ footFound, reflected, onFoot }: {
  footFound: boolean;
  reflected: boolean;
  onFoot: () => void;
}) {
  const [stage, setStage] = useState(reflected ? 2 : footFound ? 1 : 0);
  useEffect(() => {
    setStage(reflected ? 2 : footFound ? 1 : 0);
  }, [reflected, footFound]);

  const vbW = 450;
  const vbH = 290;
  const ox = 148;
  const oy = 195;
  const scale = 42;
  const w2x = (x: number) => ox + x * scale;
  const w2y = (y: number) => oy - y * scale;

  return (
    <div>
      <svg viewBox={`0 0 ${vbW} ${vbH}`} className="w-full h-auto block select-none">
        <BookGrid ox={ox} oy={oy} scale={scale} vbW={vbW} vbH={vbH} xRange={[-2, 6]} yRange={[-2, 4]} />

        {/* Line L: x + 2y - 5 = 0 */}
        <line
          x1={w2x(-2)}
          y1={w2y(3.5)}
          x2={w2x(6)}
          y2={w2y(-0.5)}
          stroke="#4338ca"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <text x={w2x(4.4)} y={w2y(0.3) - 10} fontSize="13" fontWeight="800" fill="#3730a3" paintOrder="stroke" stroke="#fbfaf6" strokeWidth="4">
          L: x + 2y − 5 = 0
        </text>

        {/* Stage >= 0: Perpendicular line L_perp: 2x - y = 5 */}
        <line
          x1={w2x(1.6)}
          y1={w2y(-1.8)}
          x2={w2x(4.4)}
          y2={w2y(3.8)}
          stroke="#e11d48"
          strokeWidth="2.2"
          strokeDasharray="6 4"
        />

        {/* Stage >= 1: Foot H(3, 1) and right angle */}
        <FigureLayer visible={stage >= 1}>
            <path d={rightAnglePath(w2x(3), w2y(1), 0.447, -0.894, 0.894, 0.447, 9)} fill="none" stroke="#059669" strokeWidth="1.8" />
            <line x1={w2x(4)} y1={w2y(3)} x2={w2x(3)} y2={w2y(1)} stroke="#059669" strokeWidth="3" />
            <circle cx={w2x(3)} cy={w2y(1)} r="5.5" fill="#fffefb" stroke="#059669" strokeWidth="2.6" />
            <text x={w2x(3) - 14} y={w2y(1) - 6} textAnchor="end" fontSize="13.5" fontWeight="800" fill="#047857" paintOrder="stroke" stroke="#fbfaf6" strokeWidth="4">
              垂足 H(3, 1)
            </text>
        </FigureLayer>

        {/* Stage >= 2: Reflection P'(2, -1) */}
        <FigureLayer visible={stage >= 2}>
            <line pathLength="1" className="draw-stroke" x1={w2x(3)} y1={w2y(1)} x2={w2x(2)} y2={w2y(-1)} stroke="#0284c7" strokeWidth="3" />
            <circle cx={w2x(2)} cy={w2y(-1)} r="6" fill="#fffefb" stroke="#0284c7" strokeWidth="2.8" />
            <text x={w2x(2) - 12} y={w2y(-1) + 6} textAnchor="end" fontSize="13.5" fontWeight="800" fill="#0369a1" paintOrder="stroke" stroke="#fbfaf6" strokeWidth="4">
              P′(2, −1)
            </text>
        </FigureLayer>

        {/* Fixed Point P(4, 3) */}
        <circle cx={w2x(4)} cy={w2y(3)} r="6" fill="#fffefb" stroke="#4338ca" strokeWidth="2.8" />
        <text x={w2x(4) + 10} y={w2y(3) - 8} fontSize="13.5" fontWeight="800" fill="#3730a3" paintOrder="stroke" stroke="#fbfaf6" strokeWidth="4">
          P(4, 3)
        </text>
      </svg>

      <FigureControlBar
        readout={
          <FixedMathSlot minWidthClass="min-w-[235px] justify-center">
            <Tex math={SYM_STAGES[stage].eqTex} />
          </FixedMathSlot>
        }
        actions={
          <div className="flex items-center justify-center flex-wrap gap-1.5">
            {SYM_STAGES.map((s, i) => (
              <button
                key={s.btn}
                type="button"
                {...cue(i !== 2 || reflected, i === 2 ? 500 : 0)}
                onClick={() => {
                  setStage(i);
                  if (i === 1 && !footFound) onFoot();
                }}
                className={`px-3 py-1 rounded-full text-[12.5px] font-bold transition-colors cursor-pointer ${
                  stage === i
                    ? 'bg-[#242933] text-[#fbfaf6]'
                    : 'bg-stone-100 text-stone-600 hover:bg-stone-200/70'
                }`}
              >
                {s.btn}
              </button>
            ))}
          </div>
        }
      />
    </div>
  );
}
