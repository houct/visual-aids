import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { GLOSSARY, type GlossaryEntry } from '../../data/glossary';
import { MathText } from '../../components/MathText';
import { Tex } from './MathFormula';

interface TermProps {
  id: keyof typeof GLOSSARY | string;
  children?: React.ReactNode;
}

/**
 * Pure-white minimalist architectural geometry drawings floating seamlessly
 * inside Mathigon's solid warm-amber origami glossary card (Image 1 aesthetic!).
 */
function OrigamiTermDiagram({ id }: { id: string }) {
  const wrap = (body: React.ReactNode) => (
    <svg viewBox="0 0 210 88" className="w-full h-[80px] mt-2 block" aria-hidden="true">
      {body}
    </svg>
  );

  switch (id) {
    case '數線':
      return wrap(
        <g fill="white" fontSize="12.5" fontWeight="700" textAnchor="middle">
          <path d="M6 42H204M197 37l7 5-7 5" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          {[-2,-1,0,1,2].map(n=><g key={n} transform={`translate(${105+38*n} 0)`}>
            <path d="M0 36V48" stroke="white" strokeWidth="2"/>
            <text y="62">{String(n).replace('-','−')}</text>
          </g>)}
          <circle cx="105" cy="42" r="4.5" fill="#78350f" stroke="white" strokeWidth="1.5"/>
          <text x="105" y="23">原點</text>
          <path d="M105 27V35" stroke="white" strokeWidth="1.5"/>
          <text x="172" y="23">正方向 →</text>
          <path d="M29 69V75H67V69" fill="none" stroke="white" strokeWidth="1.5"/>
          <text x="79" y="80" textAnchor="start">1 個單位長</text>
        </g>
      );
    case '斜率':
      return wrap(
        <>
          <polygon points="56,66 154,66 154,24" fill="rgba(255,255,255,0.22)" />
          <line x1="26" y1="79" x2="184" y2="11" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="56" y1="66" x2="154" y2="66" stroke="#ffffff" strokeWidth="2" strokeDasharray="5 4" />
          <line x1="154" y1="66" x2="154" y2="24" stroke="#ffffff" strokeWidth="2" strokeDasharray="5 4" />
          <circle cx="56" cy="66" r="3.8" fill="#d97706" stroke="#ffffff" strokeWidth="2.2" />
          <circle cx="154" cy="24" r="3.8" fill="#d97706" stroke="#ffffff" strokeWidth="2.2" />
          <text x="105" y="81" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#ffffff">Δx</text>
          <text x="171" y="49" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#ffffff">Δy</text>
        </>
      );
    case '水平位移':
      return wrap(
        <>
          <line x1="28" y1="48" x2="182" y2="48" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" />
          <line x1="52" y1="48" x2="154" y2="48" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />
          <polygon points="162,48 150,42 150,54" fill="#ffffff" />
          <circle cx="52" cy="48" r="4" fill="#d97706" stroke="#ffffff" strokeWidth="2.4" />
          <text x="105" y="30" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#ffffff">Δx = x₂ − x₁</text>
        </>
      );
    case '鉛直位移':
      return wrap(
        <>
          <line x1="105" y1="78" x2="105" y2="8" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" />
          <line x1="105" y1="68" x2="105" y2="22" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />
          <polygon points="105,13 99,25 111,25" fill="#ffffff" />
          <circle cx="105" cy="68" r="4" fill="#d97706" stroke="#ffffff" strokeWidth="2.4" />
          <text x="150" y="48" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#ffffff">Δy = y₂ − y₁</text>
        </>
      );
    case '相似三角形':
      return wrap(
        <>
          <polygon points="34,70 176,70 176,14" fill="rgba(255,255,255,0.18)" stroke="#ffffff" strokeWidth="2.2" strokeLinejoin="round" />
          <polygon points="34,70 105,70 105,42" fill="rgba(255,255,255,0.32)" stroke="#ffffff" strokeWidth="2" strokeLinejoin="round" />
        </>
      );
    case '共線':
      return wrap(
        <>
          <line x1="24" y1="62" x2="186" y2="18" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="52" cy="54.4" r="4.2" fill="#d97706" stroke="#ffffff" strokeWidth="2.2" />
          <circle cx="105" cy="40" r="4.2" fill="#ffffff" />
          <circle cx="158" cy="25.6" r="4.2" fill="#d97706" stroke="#ffffff" strokeWidth="2.2" />
          <text x="52" y="72" textAnchor="middle" fontSize="11" fontWeight="700" fill="#ffffff">A</text>
          <text x="105" y="58" textAnchor="middle" fontSize="11" fontWeight="700" fill="#ffffff">B</text>
          <text x="158" y="44" textAnchor="middle" fontSize="11" fontWeight="700" fill="#ffffff">C</text>
        </>
      );
    case '傾斜角':
      return wrap(
        <>
          <line x1="24" y1="58" x2="186" y2="58" stroke="rgba(255,255,255,0.45)" strokeWidth="1.8" />
          <line x1="68" y1="68" x2="154" y2="14" stroke="#ffffff" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M 106,58 A 26,26 0 0,0 99,43" fill="none" stroke="#ffffff" strokeWidth="2.2" />
          <text x="115" y="49" fontSize="12" fontStyle="italic" fontWeight="700" fill="#ffffff" fontFamily="Georgia, serif">θ</text>
        </>
      );
    case '水平線':
      return wrap(
        <>
          <line x1="30" y1="62" x2="180" y2="62" stroke="rgba(255,255,255,0.32)" strokeWidth="1.4" />
          <line x1="68" y1="74" x2="68" y2="12" stroke="rgba(255,255,255,0.32)" strokeWidth="1.4" />
          <line x1="26" y1="34" x2="184" y2="34" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />
          <text x="132" y="24" textAnchor="middle" fontSize="12.5" fontStyle="italic" fontWeight="700" fill="#ffffff" fontFamily="Georgia, serif">m = 0</text>
        </>
      );
    case '鉛直線':
      return wrap(
        <>
          <line x1="30" y1="62" x2="180" y2="62" stroke="rgba(255,255,255,0.32)" strokeWidth="1.4" />
          <line x1="68" y1="74" x2="68" y2="12" stroke="rgba(255,255,255,0.32)" strokeWidth="1.4" />
          <line x1="130" y1="10" x2="130" y2="74" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />
          <text x="158" y="42" textAnchor="middle" fontSize="12.5" fontStyle="italic" fontWeight="700" fill="#ffffff" fontFamily="Georgia, serif">x = c</text>
        </>
      );
    case '平行':
      return wrap(
        <>
          <line x1="34" y1="58" x2="152" y2="14" stroke="#ffffff" strokeWidth="2.6" strokeLinecap="round" />
          <line x1="58" y1="72" x2="176" y2="28" stroke="#ffffff" strokeWidth="2.6" strokeLinecap="round" />
        </>
      );
    case '垂直':
      return wrap(
        <>
          <line x1="36" y1="64" x2="174" y2="22" stroke="#ffffff" strokeWidth="2.6" strokeLinecap="round" />
          <line x1="82" y1="10" x2="122" y2="76" stroke="#ffffff" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M 103,44 L 115,40 L 119,52" fill="none" stroke="#ffffff" strokeWidth="2" />
        </>
      );
    case '倒數':
      return wrap(
        <>
          <line x1="36" y1="64" x2="174" y2="22" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="84" y1="10" x2="120" y2="76" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" />
          <text x="164" y="43" textAnchor="middle" fontSize="12" fontStyle="italic" fontWeight="700" fill="#ffffff" fontFamily="Georgia, serif">m₁</text>
          <text x="134" y="70" textAnchor="middle" fontSize="12" fontStyle="italic" fontWeight="700" fill="#ffffff" fontFamily="Georgia, serif">m₂</text>
        </>
      );
    case '點斜式':
    case '斜截式':
      return wrap(
        <>
          <line x1="30" y1="62" x2="180" y2="62" stroke="rgba(255,255,255,0.32)" strokeWidth="1.4" />
          <line x1="72" y1="74" x2="72" y2="10" stroke="rgba(255,255,255,0.32)" strokeWidth="1.4" />
          <line x1="32" y1="68" x2="174" y2="14" stroke="#ffffff" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="72" cy="53" r="4.2" fill="#ffffff" />
          <circle cx="136" cy="28" r="4.2" fill="#d97706" stroke="#ffffff" strokeWidth="2.4" />
          <text x="58" y="49" textAnchor="end" fontSize="11.5" fontStyle="italic" fontWeight="700" fill="#ffffff" fontFamily="Georgia, serif">(0, b)</text>
        </>
      );
    case '截距':
    case '截距式':
      return wrap(
        <>
          <line x1="30" y1="64" x2="180" y2="64" stroke="rgba(255,255,255,0.32)" strokeWidth="1.4" />
          <line x1="66" y1="76" x2="66" y2="10" stroke="rgba(255,255,255,0.32)" strokeWidth="1.4" />
          <polygon points="66,64 152,64 66,20" fill="rgba(255,255,255,0.22)" />
          <line x1="44" y1="9" x2="174" y2="75" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="152" cy="64" r="4" fill="#ffffff" />
          <circle cx="66" cy="20" r="4" fill="#ffffff" />
          <text x="152" y="79" textAnchor="middle" fontSize="11.5" fontStyle="italic" fontWeight="700" fill="#ffffff" fontFamily="Georgia, serif">a</text>
          <text x="54" y="24" textAnchor="end" fontSize="11.5" fontStyle="italic" fontWeight="700" fill="#ffffff" fontFamily="Georgia, serif">b</text>
        </>
      );
    case '法向量':
    case '一般式':
      return wrap(
        <>
          <line x1="34" y1="66" x2="176" y2="28" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="105" y1="47" x2="92" y2="14" stroke="#ffffff" strokeWidth="2.8" strokeLinecap="round" />
          <polygon points="89,8 87,19 98,15" fill="#ffffff" />
          <text x="130" y="22" textAnchor="middle" fontSize="12" fontWeight="700" fill="#ffffff" fontFamily="Georgia, serif">n ⊥ L</text>
        </>
      );
    case '垂足':
      return wrap(
        <>
          <line x1="30" y1="64" x2="180" y2="30" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="88" y1="14" x2="98" y2="49" stroke="#ffffff" strokeWidth="2.2" strokeDasharray="4 3" />
          <circle cx="88" cy="14" r="3.8" fill="#ffffff" />
          <circle cx="98" cy="49" r="4" fill="#d97706" stroke="#ffffff" strokeWidth="2.4" />
          <text x="76" y="18" textAnchor="end" fontSize="11.5" fontWeight="700" fill="#ffffff">P</text>
          <text x="109" y="62" fontSize="11.5" fontWeight="700" fill="#ffffff">H</text>
        </>
      );
    case '對稱點':
      return wrap(
        <>
          <line x1="28" y1="43" x2="182" y2="43" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="105" y1="15" x2="105" y2="71" stroke="rgba(255,255,255,0.65)" strokeWidth="1.8" strokeDasharray="4 3" />
          <circle cx="105" cy="15" r="4" fill="#ffffff" />
          <circle cx="105" cy="71" r="4" fill="#d97706" stroke="#ffffff" strokeWidth="2.4" />
          <text x="120" y="19" fontSize="11.5" fontWeight="700" fill="#ffffff">P</text>
          <text x="120" y="75" fontSize="11.5" fontWeight="700" fill="#ffffff">P′</text>
        </>
      );
    default:
      return null;
  }
}

/**
 * Authentic Mathigon Origami Glossary Card (v2.3 — Image 1 Fidelity!).
 * - Unhovered: bold ink with crisp warm-amber underline.
 * - Hovered/tapped: word itself lights into a flush-left warm amber tab, and the
 *   solid amber card smoothly GROWS OUT downward from the exact top-left corner of
 *   the word (and smoothly SHRINKS BACK in when leaving!).
 */
export function Term({ id, children }: TermProps) {
  const entry = GLOSSARY[id];
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<{ left: number; top: number; placeAbove: boolean }>({
    left: 0,
    top: 0,
    placeAbove: false,
  });
  const triggerRef = useRef<HTMLSpanElement>(null);
  const popupRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<number | null>(null);
  const unmountTimer = useRef<number | null>(null);
  const hoverOpenedAt = useRef<number>(0);

  const computePos = () => {
    const rect = triggerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const cardW = Math.min(324, window.innerWidth - 24);
    // Align flush with the 3px non-reflow box-shadow amber tab around the word
    const left = Math.max(12, Math.min(window.innerWidth - cardW - 12, rect.left - 3));
    const spaceBelow = window.innerHeight - rect.bottom;
    // Prefer growing downward (natural reading eye-flow); flip up ONLY when truly clipped at bottom
    const placeAbove = spaceBelow < 235 && rect.top > 245;
    setCoords({
      left,
      top: placeAbove ? rect.top - 3 : rect.bottom + 3,
      placeAbove,
    });
  };

  const openCard = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    if (unmountTimer.current) window.clearTimeout(unmountTimer.current);
    computePos();
    if (!open) hoverOpenedAt.current = performance.now();
    setMounted(true);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => setOpen(true));
    });
  };

  const closeCardSoon = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => {
      setOpen(false);
      unmountTimer.current = window.setTimeout(() => setMounted(false), 230);
    }, 150);
  };

  const closeCardNow = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    setOpen(false);
    unmountTimer.current = window.setTimeout(() => setMounted(false), 220);
  };

  useEffect(() => {
    if (!mounted) return;
    const onDocDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (triggerRef.current?.contains(t) || popupRef.current?.contains(t)) return;
      closeCardNow();
    };
    const onScroll = () => closeCardNow();
    document.addEventListener('pointerdown', onDocDown);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      document.removeEventListener('pointerdown', onDocDown);
      window.removeEventListener('scroll', onScroll);
    };
  }, [mounted]);

  useEffect(() => {
    return () => {
      if (closeTimer.current) window.clearTimeout(closeTimer.current);
      if (unmountTimer.current) window.clearTimeout(unmountTimer.current);
    };
  }, []);

  if (!entry) {
    return <span className="font-semibold text-[#272b33]">{children ?? id}</span>;
  }

  const mini = OrigamiTermDiagram({ id: entry.id });

  return (
    <>
      <span
        ref={triggerRef}
        role="button"
        tabIndex={0}
        onMouseEnter={openCard}
        onMouseLeave={closeCardSoon}
        onClick={() => {
          if (open && performance.now() - hoverOpenedAt.current < 450) return;
          if (open) closeCardNow();
          else openCard();
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            if (open) closeCardNow();
            else openCard();
          }
        }}
        style={{
          boxShadow: open
            ? coords.placeAbove
              ? '0 0 0 3px #e68600'
              : '0 0 0 3px #f4a435'
            : 'inset 0 -2px 0 0 #f09d2c',
        }}
        className={`inline-pill-base whitespace-nowrap font-bold cursor-help transition-colors duration-150 ${
          open
            ? coords.placeAbove
              ? 'bg-[#e68600] text-white rounded-b-[4px]'
              : 'bg-[#f4a435] text-[#23272f] rounded-t-[4px]'
            : 'text-[#23272f] hover:text-[#b45309]'
        }`}
      >
        {children ?? entry.term}
      </span>

      {mounted &&
        createPortal(
          <div
            ref={popupRef}
            role="tooltip"
            onMouseEnter={openCard}
            onMouseLeave={closeCardSoon}
            style={{
              position: 'fixed',
              left: `${coords.left}px`,
              top: coords.placeAbove ? undefined : `${coords.top}px`,
              bottom: coords.placeAbove ? `${window.innerHeight - coords.top}px` : undefined,
              width: `${Math.min(324, window.innerWidth - 24)}px`,
            }}
            className={`z-[999] bg-[#e07b00] text-white shadow-2xl shadow-amber-950/30 px-5 py-4 text-left ${
              coords.placeAbove
                ? 'rounded-xl rounded-bl-none origami-card-up'
                : 'rounded-xl rounded-tl-none origami-card'
            } ${open ? 'origami-open' : 'origami-closed'}`}
          >
            <TermBody entry={entry} diagram={mini}/>
          </div>,
          document.body
        )}
    </>
  );
}

// Shared by the ordinary glossary and the single-card reader used with audio.
export function TermBody({entry,diagram}:{entry:GlossaryEntry;diagram?:React.ReactNode}){
  return <>
    <div className="text-[15.5px] leading-[1.68] text-white/95 font-normal">
      <span className="font-extrabold text-white">{entry.term}</span>
      <span className="text-[13px] font-serif italic text-white/80 mx-1.5">
        ({entry.en})
      </span>
      {entry.definition}
    </div>

    {(entry.tex || entry.formula) && (
      <div className="mt-2.5 pt-2.5 border-t border-white/25 text-center text-[16.5px] font-normal text-white">
        {entry.tex ? <Tex math={entry.tex} /> : <MathText text={entry.formula!} />}
      </div>
    )}

    {diagram}
  </>;
}
