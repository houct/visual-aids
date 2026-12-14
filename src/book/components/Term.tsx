import { useEffect, useRef, useState } from 'react';
import { BookMarked } from 'lucide-react';
import { GLOSSARY } from '../../data/glossary';
import { MathText } from '../../components/MathText';

interface TermProps {
  id: keyof typeof GLOSSARY | string;
  children?: React.ReactNode;
}

/**
 * Crisp 76×52 mini textbook SVG diagrams inside glossary popovers
 * so students grasp geometry definitions at a single glance.
 */
function GlossaryMiniDiagram({ id }: { id: string }) {
  const wrap = (body: React.ReactNode) => (
    <svg
      viewBox="0 0 76 52"
      className="w-[76px] h-[52px] shrink-0 rounded-lg bg-[#f7f4ec] border border-stone-200/80"
      aria-hidden="true"
    >
      {body}
    </svg>
  );

  switch (id) {
    case '斜率':
      return wrap(
        <>
          <line x1="8" y1="42" x2="68" y2="10" stroke="#4f46e5" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="20" y1="36" x2="52" y2="36" stroke="#d97706" strokeWidth="2" strokeDasharray="3 2" />
          <line x1="52" y1="36" x2="52" y2="19" stroke="#059669" strokeWidth="2" strokeDasharray="3 2" />
          <circle cx="20" cy="36" r="2.8" fill="#fff" stroke="#4f46e5" strokeWidth="1.8" />
          <circle cx="52" cy="19" r="2.8" fill="#fff" stroke="#4f46e5" strokeWidth="1.8" />
          <text x="36" y="47" textAnchor="middle" fontSize="8" fontWeight="700" fill="#b45309">Δx</text>
          <text x="61" y="30" textAnchor="middle" fontSize="8" fontWeight="700" fill="#047857">Δy</text>
        </>
      );
    case '水平位移':
      return wrap(
        <>
          <line x1="10" y1="32" x2="66" y2="32" stroke="#cbd5e1" strokeWidth="1.2" />
          <line x1="18" y1="32" x2="56" y2="32" stroke="#d97706" strokeWidth="2.6" strokeLinecap="round" />
          <polygon points="60,32 52,28 52,36" fill="#d97706" />
          <circle cx="18" cy="32" r="3" fill="#fff" stroke="#d97706" strokeWidth="1.8" />
          <text x="38" y="21" textAnchor="middle" fontSize="9" fontWeight="700" fill="#b45309">Δx</text>
        </>
      );
    case '鉛直位移':
      return wrap(
        <>
          <line x1="38" y1="46" x2="38" y2="6" stroke="#cbd5e1" strokeWidth="1.2" />
          <line x1="38" y1="40" x2="38" y2="14" stroke="#059669" strokeWidth="2.6" strokeLinecap="round" />
          <polygon points="38,9 34,17 42,17" fill="#059669" />
          <circle cx="38" cy="40" r="3" fill="#fff" stroke="#059669" strokeWidth="1.8" />
          <text x="53" y="29" textAnchor="middle" fontSize="9" fontWeight="700" fill="#047857">Δy</text>
        </>
      );
    case '相似三角形':
      return wrap(
        <>
          <polygon points="10,43 64,43 64,11" fill="rgba(79,70,229,0.1)" stroke="#4f46e5" strokeWidth="1.8" />
          <polygon points="10,43 37,43 37,27" fill="rgba(217,119,6,0.2)" stroke="#d97706" strokeWidth="1.8" />
          <line x1="6" y1="45" x2="69" y2="8" stroke="#4f46e5" strokeWidth="1.4" />
        </>
      );
    case '水平線':
      return wrap(
        <>
          <line x1="12" y1="38" x2="64" y2="38" stroke="#cbd5e1" strokeWidth="1.2" />
          <line x1="22" y1="46" x2="22" y2="8" stroke="#cbd5e1" strokeWidth="1.2" />
          <line x1="10" y1="22" x2="66" y2="22" stroke="#059669" strokeWidth="2.6" strokeLinecap="round" />
          <text x="48" y="16" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#047857">m = 0</text>
        </>
      );
    case '鉛直線':
      return wrap(
        <>
          <line x1="10" y1="38" x2="66" y2="38" stroke="#cbd5e1" strokeWidth="1.2" />
          <line x1="22" y1="46" x2="22" y2="8" stroke="#cbd5e1" strokeWidth="1.2" />
          <line x1="46" y1="7" x2="46" y2="45" stroke="#e11d48" strokeWidth="2.6" strokeLinecap="round" />
          <text x="61" y="25" textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#be123c">x = c</text>
        </>
      );
    case '平行':
      return wrap(
        <>
          <line x1="10" y1="38" x2="54" y2="10" stroke="#4f46e5" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="22" y1="44" x2="66" y2="16" stroke="#0284c7" strokeWidth="2.2" strokeLinecap="round" />
          <text x="38" y="48" textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#475569">m₁ = m₂</text>
        </>
      );
    case '垂直':
      return wrap(
        <>
          <line x1="12" y1="38" x2="64" y2="14" stroke="#4f46e5" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="25" y1="6" x2="49" y2="46" stroke="#e11d48" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M 38.5,25.5 L 44.5,22.8 L 47.2,28.8" fill="none" stroke="#d97706" strokeWidth="1.6" />
        </>
      );
    case '點斜式':
    case '斜截式':
      return wrap(
        <>
          <line x1="10" y1="38" x2="66" y2="38" stroke="#cbd5e1" strokeWidth="1.2" />
          <line x1="24" y1="46" x2="24" y2="6" stroke="#cbd5e1" strokeWidth="1.2" />
          <line x1="10" y1="41" x2="64" y2="11" stroke="#4f46e5" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="24" cy="33" r="3" fill="#e11d48" />
          <circle cx="48" cy="20" r="3" fill="#fff" stroke="#059669" strokeWidth="2" />
          <text x="15" y="31" textAnchor="middle" fontSize="8" fontWeight="700" fill="#be123c">b</text>
        </>
      );
    case '截距':
    case '截距式':
      return wrap(
        <>
          <line x1="10" y1="39" x2="66" y2="39" stroke="#cbd5e1" strokeWidth="1.2" />
          <line x1="20" y1="46" x2="20" y2="6" stroke="#cbd5e1" strokeWidth="1.2" />
          <polygon points="20,39 56,39 20,15" fill="rgba(79,70,229,0.12)" />
          <line x1="12" y1="10" x2="64" y2="44" stroke="#4f46e5" strokeWidth="2.2" />
          <circle cx="56" cy="39" r="3" fill="#4f46e5" />
          <circle cx="20" cy="15" r="3" fill="#059669" />
          <text x="56" y="49" textAnchor="middle" fontSize="8" fontWeight="700" fill="#4338ca">a</text>
          <text x="12" y="18" textAnchor="middle" fontSize="8" fontWeight="700" fill="#047857">b</text>
        </>
      );
    case '法向量':
    case '一般式':
      return wrap(
        <>
          <line x1="12" y1="42" x2="62" y2="18" stroke="#334155" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="37" y1="30" x2="28" y2="12" stroke="#e11d48" strokeWidth="2.4" strokeLinecap="round" />
          <polygon points="26,8 25,16 32,12" fill="#e11d48" />
          <text x="48" y="15" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#be123c">n ⊥ L</text>
        </>
      );
    case '垂足':
      return wrap(
        <>
          <line x1="10" y1="40" x2="66" y2="20" stroke="#334155" strokeWidth="2" />
          <line x1="30" y1="10" x2="38" y2="30" stroke="#e11d48" strokeWidth="2" strokeDasharray="3 2" />
          <circle cx="30" cy="10" r="2.8" fill="#4f46e5" />
          <circle cx="38" cy="30" r="3" fill="#fff" stroke="#e11d48" strokeWidth="2" />
          <text x="22" y="13" fontSize="8.5" fontWeight="700" fill="#4338ca">P</text>
          <text x="45" y="38" fontSize="8.5" fontWeight="700" fill="#be123c">H</text>
        </>
      );
    case '對稱點':
      return wrap(
        <>
          <line x1="8" y1="26" x2="68" y2="26" stroke="#0284c7" strokeWidth="2" />
          <line x1="38" y1="10" x2="38" y2="42" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="3 2" />
          <circle cx="38" cy="10" r="3" fill="#4f46e5" />
          <circle cx="38" cy="42" r="3" fill="#0284c7" />
          <text x="48" y="13" fontSize="8.5" fontWeight="700" fill="#4338ca">P</text>
          <text x="49" y="45" fontSize="8.5" fontWeight="700" fill="#0369a1">P′</text>
        </>
      );
    default:
      return null;
  }
}

/**
 * Mathigon-style Hover/Tap Editorial Glossary Term (v2.1 — with visual mini-diagrams!).
 */
export function Term({ id, children }: TermProps) {
  const entry = GLOSSARY[id];
  const [open, setOpen] = useState(false);
  const [align, setAlign] = useState<'center' | 'left' | 'right'>('center');
  const wrapRef = useRef<HTMLSpanElement>(null);
  const closeTimer = useRef<number | null>(null);

  useEffect(() => {
    if (!open) return;
    const onDocDown = (e: PointerEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('pointerdown', onDocDown);
    return () => document.removeEventListener('pointerdown', onDocDown);
  }, [open]);

  if (!entry) {
    return <span className="font-semibold text-[#272b33]">{children ?? id}</span>;
  }

  const computeAlign = () => {
    const rect = wrapRef.current?.getBoundingClientRect();
    if (!rect) return;
    if (rect.left < 175) setAlign('left');
    else if (window.innerWidth - rect.right < 175) setAlign('right');
    else setAlign('center');
  };

  const handleOpen = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    computeAlign();
    setOpen(true);
  };

  const handleCloseSoon = () => {
    closeTimer.current = window.setTimeout(() => setOpen(false), 150);
  };

  const posClass =
    align === 'left'
      ? 'left-0'
      : align === 'right'
        ? 'right-0'
        : 'left-1/2 -translate-x-1/2';

  const mini = GlossaryMiniDiagram({ id: entry.id });

  return (
    <span
      ref={wrapRef}
      className="relative inline-block"
      onMouseEnter={handleOpen}
      onMouseLeave={handleCloseSoon}
    >
      <button
        type="button"
        onClick={() => {
          computeAlign();
          setOpen((v) => !v);
        }}
        className="inline font-semibold text-[#2d3b7d] border-b-[1.5px] border-dotted border-indigo-400/90 hover:bg-indigo-50/80 hover:border-indigo-600 rounded-[3px] px-[2px] transition-colors cursor-help"
      >
        {children ?? entry.term}
      </button>

      {open && (
        <span
          role="tooltip"
          onMouseEnter={handleOpen}
          onMouseLeave={handleCloseSoon}
          className={`absolute bottom-full mb-2.5 ${posClass} z-50 w-[300px] sm:w-[340px] rounded-2xl bg-[#fffefb] border border-stone-200/95 shadow-xl shadow-stone-900/12 p-4 text-left block animate-book-reveal`}
        >
          <span className="flex items-start justify-between gap-3">
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-1.5 text-[14.5px] font-bold text-stone-900">
                <BookMarked className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                <span>{entry.term}</span>
              </span>
              <span className="block text-[11px] font-medium text-stone-400 tracking-wide mt-0.5">
                {entry.en}
              </span>
              <span className="mt-2 block text-[12.5px] leading-[1.65] text-stone-600 font-normal">
                {entry.definition}
              </span>
            </span>
            {mini}
          </span>

          {entry.formula && (
            <span className="mt-2.5 block rounded-lg bg-[#f5f2e9] border border-stone-200/70 px-2.5 py-1.5 text-center text-[13px] font-bold text-stone-800">
              <MathText text={entry.formula} />
            </span>
          )}
          {entry.note && (
            <span className="mt-2 block text-[11.5px] leading-relaxed text-amber-900 bg-amber-50/85 border-l-2 border-amber-400 px-2.5 py-1 rounded-r-md">
              {entry.note}
            </span>
          )}
        </span>
      )}
    </span>
  );
}
