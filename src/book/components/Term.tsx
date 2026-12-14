import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { GLOSSARY } from '../../data/glossary';
import { MathText } from '../../components/MathText';

interface TermProps {
  id: keyof typeof GLOSSARY | string;
  children?: React.ReactNode;
}

/**
 * Mathigon-grade frameless luminous SVG mini-diagrams floating directly
 * on our deep charcoal museum-label canvas (#1e222e). Zero boxes, pure geometry.
 */
function DarkMuseumDiagram({ id }: { id: string }) {
  const wrap = (body: React.ReactNode) => (
    <svg
      viewBox="0 0 180 68"
      className="w-full h-[68px] my-2 block"
      aria-hidden="true"
    >
      {body}
    </svg>
  );

  switch (id) {
    case '斜率':
      return wrap(
        <>
          <line x1="22" y1="54" x2="158" y2="12" stroke="#818cf8" strokeWidth="2.4" strokeLinecap="round" />
          <polygon points="52,45 128,45 128,21" fill="rgba(129,140,248,0.14)" />
          <line x1="52" y1="45" x2="128" y2="45" stroke="#fbbf24" strokeWidth="2" strokeDasharray="4 3" />
          <line x1="128" y1="45" x2="128" y2="21" stroke="#34d399" strokeWidth="2" strokeDasharray="4 3" />
          <circle cx="52" cy="45" r="3.4" fill="#1e222e" stroke="#818cf8" strokeWidth="2" />
          <circle cx="128" cy="21" r="3.4" fill="#1e222e" stroke="#818cf8" strokeWidth="2" />
          <text x="90" y="60" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#fbbf24">Δx</text>
          <text x="142" y="36" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#34d399">Δy</text>
        </>
      );
    case '水平位移':
      return wrap(
        <>
          <line x1="26" y1="40" x2="154" y2="40" stroke="rgba(255,255,255,0.16)" strokeWidth="1.2" />
          <line x1="46" y1="40" x2="132" y2="40" stroke="#fbbf24" strokeWidth="2.8" strokeLinecap="round" />
          <polygon points="138,40 128,35 128,45" fill="#fbbf24" />
          <circle cx="46" cy="40" r="3.8" fill="#1e222e" stroke="#fbbf24" strokeWidth="2.2" />
          <text x="90" y="25" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#fbbf24">Δx = x₂ − x₁</text>
        </>
      );
    case '鉛直位移':
      return wrap(
        <>
          <line x1="90" y1="62" x2="90" y2="8" stroke="rgba(255,255,255,0.16)" strokeWidth="1.2" />
          <line x1="90" y1="54" x2="90" y2="18" stroke="#34d399" strokeWidth="2.8" strokeLinecap="round" />
          <polygon points="90,11 85,21 95,21" fill="#34d399" />
          <circle cx="90" cy="54" r="3.8" fill="#1e222e" stroke="#34d399" strokeWidth="2.2" />
          <text x="132" y="39" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#34d399">Δy = y₂ − y₁</text>
        </>
      );
    case '相似三角形':
      return wrap(
        <>
          <polygon points="28,56 150,56 150,12" fill="rgba(129,140,248,0.14)" stroke="#818cf8" strokeWidth="1.8" />
          <polygon points="28,56 89,56 89,34" fill="rgba(251,191,36,0.22)" stroke="#fbbf24" strokeWidth="1.8" />
          <line x1="20" y1="59" x2="158" y2="9" stroke="#a5b4fc" strokeWidth="1.6" strokeLinecap="round" />
        </>
      );
    case '水平線':
      return wrap(
        <>
          <line x1="28" y1="50" x2="152" y2="50" stroke="rgba(255,255,255,0.18)" strokeWidth="1.2" />
          <line x1="56" y1="60" x2="56" y2="10" stroke="rgba(255,255,255,0.18)" strokeWidth="1.2" />
          <line x1="24" y1="28" x2="156" y2="28" stroke="#34d399" strokeWidth="2.8" strokeLinecap="round" />
          <text x="112" y="20" textAnchor="middle" fontSize="11" fontStyle="italic" fontWeight="700" fill="#6ee7b7" fontFamily="Georgia, serif">m = 0</text>
        </>
      );
    case '鉛直線':
      return wrap(
        <>
          <line x1="28" y1="50" x2="152" y2="50" stroke="rgba(255,255,255,0.18)" strokeWidth="1.2" />
          <line x1="56" y1="60" x2="56" y2="10" stroke="rgba(255,255,255,0.18)" strokeWidth="1.2" />
          <line x1="112" y1="8" x2="112" y2="60" stroke="#fb7185" strokeWidth="2.8" strokeLinecap="round" />
          <text x="136" y="34" textAnchor="middle" fontSize="11" fontStyle="italic" fontWeight="700" fill="#fda4af" fontFamily="Georgia, serif">x = c</text>
        </>
      );
    case '平行':
      return wrap(
        <>
          <line x1="30" y1="48" x2="128" y2="12" stroke="#818cf8" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="52" y1="56" x2="150" y2="20" stroke="#38bdf8" strokeWidth="2.4" strokeLinecap="round" />
        </>
      );
    case '垂直':
      return wrap(
        <>
          <line x1="34" y1="52" x2="146" y2="16" stroke="#818cf8" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="68" y1="8" x2="104" y2="62" stroke="#fb7185" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M 88,35 L 98,32 L 101,42" fill="none" stroke="#fbbf24" strokeWidth="1.8" />
        </>
      );
    case '倒數':
      return wrap(
        <>
          <line x1="32" y1="52" x2="148" y2="16" stroke="#818cf8" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="72" y1="8" x2="104" y2="60" stroke="#fb7185" strokeWidth="2.2" strokeLinecap="round" />
          <text x="140" y="34" textAnchor="middle" fontSize="11" fontWeight="700" fill="#a5b4fc" fontFamily="Georgia, serif">m₁</text>
          <text x="115" y="57" textAnchor="middle" fontSize="11" fontWeight="700" fill="#fda4af" fontFamily="Georgia, serif">m₂</text>
        </>
      );
    case '點斜式':
    case '斜截式':
      return wrap(
        <>
          <line x1="26" y1="50" x2="154" y2="50" stroke="rgba(255,255,255,0.18)" strokeWidth="1.2" />
          <line x1="62" y1="60" x2="62" y2="8" stroke="rgba(255,255,255,0.18)" strokeWidth="1.2" />
          <line x1="26" y1="55" x2="148" y2="12" stroke="#818cf8" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="62" cy="42" r="3.8" fill="#fb7185" />
          <circle cx="116" cy="23" r="3.8" fill="#1e222e" stroke="#34d399" strokeWidth="2.2" />
          <text x="45" y="42" textAnchor="end" fontSize="10.5" fontStyle="italic" fontWeight="700" fill="#fda4af" fontFamily="Georgia, serif">(0, b)</text>
        </>
      );
    case '截距':
    case '截距式':
      return wrap(
        <>
          <line x1="28" y1="52" x2="152" y2="52" stroke="rgba(255,255,255,0.18)" strokeWidth="1.2" />
          <line x1="56" y1="62" x2="56" y2="8" stroke="rgba(255,255,255,0.18)" strokeWidth="1.2" />
          <polygon points="56,52 132,52 56,16" fill="rgba(129,140,248,0.16)" />
          <line x1="36" y1="7" x2="150" y2="60" stroke="#818cf8" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="132" cy="52" r="3.8" fill="#818cf8" />
          <circle cx="56" cy="16" r="3.8" fill="#34d399" />
          <text x="132" y="65" textAnchor="middle" fontSize="10" fontStyle="italic" fontWeight="700" fill="#a5b4fc" fontFamily="Georgia, serif">a</text>
          <text x="46" y="20" textAnchor="end" fontSize="10" fontStyle="italic" fontWeight="700" fill="#6ee7b7" fontFamily="Georgia, serif">b</text>
        </>
      );
    case '法向量':
    case '一般式':
      return wrap(
        <>
          <line x1="34" y1="54" x2="146" y2="22" stroke="#cbd5e1" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="90" y1="38" x2="77" y2="10" stroke="#fb7185" strokeWidth="2.6" strokeLinecap="round" />
          <polygon points="75,6 73,16 83,12" fill="#fb7185" />
          <text x="108" y="18" textAnchor="middle" fontSize="11" fontWeight="700" fill="#fda4af" fontFamily="Georgia, serif">n = (a, b) ⊥ L</text>
        </>
      );
    case '垂足':
      return wrap(
        <>
          <line x1="28" y1="52" x2="152" y2="24" stroke="#cbd5e1" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="74" y1="12" x2="82" y2="40" stroke="#fb7185" strokeWidth="2.2" strokeDasharray="3 2" />
          <circle cx="74" cy="12" r="3.5" fill="#818cf8" />
          <circle cx="82" cy="40" r="3.8" fill="#1e222e" stroke="#fb7185" strokeWidth="2.2" />
          <text x="64" y="16" textAnchor="end" fontSize="10.5" fontWeight="700" fill="#a5b4fc">P</text>
          <text x="91" y="51" fontSize="10.5" fontWeight="700" fill="#fda4af">H</text>
        </>
      );
    case '對稱點':
      return wrap(
        <>
          <line x1="26" y1="34" x2="154" y2="34" stroke="#38bdf8" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="90" y1="12" x2="90" y2="56" stroke="rgba(255,255,255,0.35)" strokeWidth="1.6" strokeDasharray="3 2" />
          <circle cx="90" cy="12" r="3.8" fill="#818cf8" />
          <circle cx="90" cy="56" r="3.8" fill="#38bdf8" />
          <text x="104" y="16" fontSize="10.5" fontWeight="700" fill="#a5b4fc">P</text>
          <text x="104" y="59" fontSize="10.5" fontWeight="700" fill="#7dd3fc">P′</text>
        </>
      );
    default:
      return null;
  }
}

/**
 * Authentic Mathigon Deep-Charcoal Museum-Label Glossary Term (v2.2).
 * - Pure `display: inline` trigger (`whitespace-nowrap`) locked pixel-for-pixel to CJK baseline.
 * - Rendered via React Portal into `document.body` (z-[999]) so sticky figures NEVER overlap it!
 */
export function Term({ id, children }: TermProps) {
  const entry = GLOSSARY[id];
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<{ left: number; top: number; caretLeft: number; placeBelow: boolean }>({
    left: 0,
    top: 0,
    caretLeft: 140,
    placeBelow: false,
  });
  const triggerRef = useRef<HTMLSpanElement>(null);
  const popupRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<number | null>(null);
  const hoverOpenedAt = useRef<number>(0);

  const updatePos = () => {
    const rect = triggerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const cardW = Math.min(296, window.innerWidth - 24);
    const center = rect.left + rect.width / 2;
    const clampedLeft = Math.max(12, Math.min(window.innerWidth - cardW - 12, center - cardW / 2));
    const caretLeft = Math.max(18, Math.min(cardW - 18, center - clampedLeft));
    const placeBelow = rect.top < 250;
    setCoords({
      left: clampedLeft,
      top: placeBelow ? rect.bottom + 10 : rect.top - 10,
      caretLeft,
      placeBelow,
    });
  };

  useEffect(() => {
    if (!open) return;
    const onDocDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (triggerRef.current?.contains(t) || popupRef.current?.contains(t)) return;
      setOpen(false);
    };
    const onScroll = () => setOpen(false);
    document.addEventListener('pointerdown', onDocDown);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      document.removeEventListener('pointerdown', onDocDown);
      window.removeEventListener('scroll', onScroll);
    };
  }, [open]);

  if (!entry) {
    return <span className="font-semibold text-[#272b33]">{children ?? id}</span>;
  }

  const handleOpen = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    updatePos();
    if (!open) hoverOpenedAt.current = performance.now();
    setOpen(true);
  };

  const handleCloseSoon = () => {
    closeTimer.current = window.setTimeout(() => setOpen(false), 170);
  };

  const mini = DarkMuseumDiagram({ id: entry.id });

  return (
    <>
      <span
        ref={triggerRef}
        role="button"
        tabIndex={0}
        onMouseEnter={handleOpen}
        onMouseLeave={handleCloseSoon}
        onClick={() => {
          updatePos();
          if (open && performance.now() - hoverOpenedAt.current < 450) return;
          setOpen((v) => !v);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            updatePos();
            setOpen((v) => !v);
          }
        }}
        className="inline-pill-base whitespace-nowrap font-semibold text-[#2d3b7d] border-b-[1.5px] border-dotted border-indigo-400/90 hover:text-indigo-700 hover:border-indigo-600 cursor-help transition-colors"
      >
        {children ?? entry.term}
      </span>

      {open &&
        createPortal(
          <div
            ref={popupRef}
            role="tooltip"
            onMouseEnter={handleOpen}
            onMouseLeave={handleCloseSoon}
            style={{
              position: 'fixed',
              left: `${coords.left}px`,
              top: `${coords.top}px`,
              transform: coords.placeBelow ? 'none' : 'translateY(-100%)',
              width: `${Math.min(296, window.innerWidth - 24)}px`,
            }}
            className="z-[999] rounded-2xl bg-[#1e222e] text-stone-100 shadow-2xl shadow-stone-950/40 px-4 py-3.5 text-left"
          >
            {/* Single-line refined title + italic English */}
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-[14.5px] font-bold tracking-wide text-white">
                {entry.term}
              </span>
              <span className="text-[11.5px] font-serif italic text-stone-400">
                {entry.en}
              </span>
            </div>

            {/* Frameless glowing SVG diagram */}
            {mini}

            {/* Clean concise editorial definition */}
            <div className="text-[12.5px] leading-[1.68] text-stone-300 font-normal">
              {entry.definition}
            </div>

            {/* Optional unboxed centered formula */}
            {entry.formula && (
              <div className="mt-2.5 pt-2 border-t border-white/10 text-center text-[13px] font-semibold text-indigo-200">
                <MathText text={entry.formula} />
              </div>
            )}

            {/* Crisp caret pointer */}
            <span
              aria-hidden="true"
              style={{ left: `${coords.caretLeft - 5}px` }}
              className={`absolute w-2.5 h-2.5 rotate-45 bg-[#1e222e] ${
                coords.placeBelow ? '-top-[5px]' : '-bottom-[5px]'
              }`}
            />
          </div>,
          document.body
        )}
    </>
  );
}
