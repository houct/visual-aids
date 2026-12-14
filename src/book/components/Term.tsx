import { useEffect, useRef, useState } from 'react';
import { BookMarked } from 'lucide-react';
import { GLOSSARY } from '../../data/glossary';
import { MathText } from '../../components/MathText';

interface TermProps {
  id: keyof typeof GLOSSARY | string;
  children?: React.ReactNode;
}

/**
 * Mathigon-style Hover/Tap Glossary Term.
 * Renders seamlessly inside prose with a subtle dotted underline;
 * hovering (desktop) or tapping (mobile) pops up a warm textbook definition card.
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
    return <span className="font-semibold text-slate-900">{children ?? id}</span>;
  }

  const computeAlign = () => {
    const rect = wrapRef.current?.getBoundingClientRect();
    if (!rect) return;
    if (rect.left < 160) setAlign('left');
    else if (window.innerWidth - rect.right < 160) setAlign('right');
    else setAlign('center');
  };

  const handleOpen = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    computeAlign();
    setOpen(true);
  };

  const handleCloseSoon = () => {
    closeTimer.current = window.setTimeout(() => setOpen(false), 140);
  };

  const posClass =
    align === 'left'
      ? 'left-0'
      : align === 'right'
        ? 'right-0'
        : 'left-1/2 -translate-x-1/2';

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
        className="inline font-semibold text-indigo-800 border-b-[1.5px] border-dotted border-indigo-400 hover:bg-indigo-50/90 hover:border-indigo-600 rounded-sm px-0.5 transition-colors cursor-help"
      >
        {children ?? entry.term}
      </button>

      {open && (
        <span
          role="tooltip"
          onMouseEnter={handleOpen}
          onMouseLeave={handleCloseSoon}
          className={`absolute bottom-full mb-2.5 ${posClass} z-50 w-72 sm:w-80 rounded-2xl bg-white border border-slate-200/95 shadow-xl shadow-slate-900/12 p-3.5 text-left block animate-in fade-in`}
        >
          <span className="flex items-center justify-between gap-2 mb-1.5">
            <span className="inline-flex items-center gap-1.5 text-sm font-extrabold text-slate-900">
              <BookMarked className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
              {entry.term}
            </span>
            <span className="text-[11px] font-semibold text-slate-400 tracking-wide">
              {entry.en}
            </span>
          </span>
          <span className="block text-xs sm:text-[13px] leading-relaxed text-slate-600 font-normal">
            {entry.definition}
          </span>
          {entry.formula && (
            <span className="mt-2 block rounded-xl bg-indigo-50/75 border border-indigo-100 px-2.5 py-1.5 text-center text-xs sm:text-[13px] font-bold text-indigo-900">
              <MathText text={entry.formula} />
            </span>
          )}
          {entry.note && (
            <span className="mt-2 block text-[11.5px] leading-relaxed text-amber-800 bg-amber-50/90 border-l-2 border-amber-400 px-2 py-1 rounded-r-md">
              {entry.note}
            </span>
          )}
        </span>
      )}
    </span>
  );
}
