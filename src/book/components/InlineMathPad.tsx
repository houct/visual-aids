import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Delete, KeyRound, X } from 'lucide-react';
import { MathText } from '../../components/MathText';
import { Frac } from './MathFormula';

interface InlineMathPadProps {
  /** Normalized accepted expressions (e.g. ['16/5', '3.2']) */
  answers: string[];
  /** Standard textbook ReactNode rendered once solved */
  display: ReactNode;
  solved: boolean;
  onSolved: () => void;
  onWrong?: (hint?: string) => void;
  hint?: string;
  /** Extra symbol keys beyond digits & fraction/minus/dot */
  extraKeys?: { label: ReactNode; insert: string }[];
}

/**
 * Authentic Mathigon Floating Equation Keypad (Screenshot 2 Fidelity!).
 * - Vibrant blue pill displaying "???" (or live textbook formatted math while entering).
 * - Focus/click smoothly grows a dark math keypad directly underneath via Portal.
 * - Supports BOTH physical keyboard AND tactile math tiles (including stacked fraction a/b!).
 * - Wrong submission attaches a magenta [✕] cap to the left edge just like Mathigon!
 */
export function InlineMathPad({
  answers,
  display,
  solved,
  onSolved,
  onWrong,
  hint,
  extraKeys,
}: InlineMathPadProps) {
  const [val, setVal] = useState('');
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [isWrong, setIsWrong] = useState(false);
  const [shaking, setShaking] = useState(false);
  const [coords, setCoords] = useState<{ left: number; top: number; placeAbove: boolean }>({
    left: 0,
    top: 0,
    placeAbove: false,
  });
  const triggerRef = useRef<HTMLDivElement>(null);
  const padRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const unmountTimer = useRef<number | null>(null);

  const normalize = (s: string) =>
    s.trim().replace(/\s+/g, '').replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/').replace(/^\+/, '');

  const isMatch = (raw: string) => {
    const n = normalize(raw);
    return answers.some((a) => normalize(a) === n);
  };

  const openPad = () => {
    if (unmountTimer.current) window.clearTimeout(unmountTimer.current);
    const rect = triggerRef.current?.getBoundingClientRect();
    if (rect) {
      const padW = 224;
      const left = Math.max(12, Math.min(window.innerWidth - padW - 12, rect.left));
      const spaceBelow = window.innerHeight - rect.bottom;
      const placeAbove = spaceBelow < 230 && rect.top > 230;
      setCoords({
        left,
        top: placeAbove ? rect.top - 8 : rect.bottom + 8,
        placeAbove,
      });
    }
    setMounted(true);
    requestAnimationFrame(() => requestAnimationFrame(() => setOpen(true)));
    inputRef.current?.focus();
  };

  const closePad = () => {
    setOpen(false);
    unmountTimer.current = window.setTimeout(() => setMounted(false), 210);
  };

  useEffect(() => {
    if (!mounted) return;
    const onDocDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (triggerRef.current?.contains(t) || padRef.current?.contains(t)) return;
      closePad();
    };
    const onScroll = () => closePad();
    document.addEventListener('pointerdown', onDocDown);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      document.removeEventListener('pointerdown', onDocDown);
      window.removeEventListener('scroll', onScroll);
    };
  }, [mounted]);

  useEffect(() => {
    return () => {
      if (unmountTimer.current) window.clearTimeout(unmountTimer.current);
    };
  }, []);

  const applyValue = (next: string) => {
    setVal(next);
    setIsWrong(false);
    if (isMatch(next)) {
      closePad();
      onSolved();
    }
  };

  const checkCurrent = () => {
    if (!val.trim()) return;
    if (isMatch(val)) {
      closePad();
      onSolved();
    } else {
      setIsWrong(true);
      setShaking(true);
      onWrong?.(hint);
      window.setTimeout(() => setShaking(false), 320);
    }
  };

  if (solved) {
    return (
      <span className="inline-pill-base px-2 py-0.5 rounded-md bg-emerald-100/85 text-emerald-900 font-bold animate-pop-solved">
        {display}
      </span>
    );
  }

  const defaultOps: { label: ReactNode; insert: string }[] = extraKeys ?? [
    {
      label: (
        <span className="inline-flex flex-col items-center leading-none gap-[2px]">
          <span className="w-2.5 h-2 rounded-[2px] bg-stone-400" />
          <span className="w-3.5 h-[1.5px] bg-white" />
          <span className="w-2.5 h-2 rounded-[2px] bg-stone-400" />
        </span>
      ),
      insert: '/',
    },
    { label: '−', insert: '-' },
    { label: '.', insert: '.' },
  ];

  return (
    <>
      <div
        ref={triggerRef}
        onClick={openPad}
        className={`relative inline-flex items-stretch align-middle mx-1 rounded-[8px] overflow-hidden shadow-sm cursor-text transition-all ${
          open ? 'ring-2 ring-sky-300' : ''
        } ${shaking ? 'animate-gentle-shake' : ''}`}
      >
        {isWrong && (
          <span className="inline-flex items-center justify-center px-2 bg-[#cc0e5e] text-white">
            <X className="w-4 h-4 stroke-[3]" />
          </span>
        )}
        <div className="relative bg-[#0f82f2] text-white min-w-[92px] min-h-[40px] px-3.5 py-1 flex items-center justify-center font-bold text-lg">
          {/* Hidden focusable input so desktop users can also type smoothly */}
          <input
            ref={inputRef}
            type="text"
            value={val}
            aria-label="數學列式輸入框"
            onFocus={openPad}
            onChange={(e) => applyValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                checkCurrent();
              }
            }}
            className="absolute inset-0 opacity-0 cursor-text w-full h-full"
          />
          {val ? (
            <span className="pointer-events-none text-white">
              {val.includes('/') ? (
                (() => {
                  const [num, den] = val.split('/');
                  return (
                    <Frac
                      num={num ? num.replace(/-/g, '−') : <span className="inline-block w-3 h-3 rounded-[2px] bg-white/35 align-middle" />}
                      den={den ? den.replace(/-/g, '−') : <span className="inline-block w-3 h-3 rounded-[2px] bg-white/35 align-middle" />}
                    />
                  );
                })()
              ) : (
                <MathText text={val.replace(/-/g, '−')} />
              )}
            </span>
          ) : (
            <span className="pointer-events-none tracking-[0.14em] text-white/95">???</span>
          )}
        </div>
      </div>

      {mounted &&
        createPortal(
          <div
            ref={padRef}
            style={{
              position: 'fixed',
              left: `${coords.left}px`,
              top: coords.placeAbove ? undefined : `${coords.top}px`,
              bottom: coords.placeAbove ? `${window.innerHeight - coords.top}px` : undefined,
              width: '224px',
            }}
            className={`z-[999] p-2 rounded-2xl bg-[#1a1d26] text-white shadow-2xl shadow-stone-950/40 select-none ${
              coords.placeAbove ? 'origami-card-up' : 'origami-card'
            } ${open ? 'origami-open' : 'origami-closed'}`}
          >
            {/* Digits + Fraction/Operators Grid (Screenshot 2 tactile dark tile look!) */}
            <div className="grid grid-cols-4 gap-1.5">
              {['7', '8', '9'].map((d) => (
                <button
                  key={d}
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => applyValue(val + d)}
                  className="h-9 rounded-lg bg-[#2a2f3d] hover:bg-[#3a4154] active:scale-95 text-sm font-bold transition-all"
                >
                  {d}
                </button>
              ))}
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => applyValue(val.slice(0, -1))}
                aria-label="退格"
                className="h-9 rounded-lg bg-[#382936] hover:bg-[#4e344b] text-rose-300 flex items-center justify-center transition-all"
              >
                <Delete className="w-4 h-4" />
              </button>

              {['4', '5', '6'].map((d) => (
                <button
                  key={d}
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => applyValue(val + d)}
                  className="h-9 rounded-lg bg-[#2a2f3d] hover:bg-[#3a4154] active:scale-95 text-sm font-bold transition-all"
                >
                  {d}
                </button>
              ))}
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => applyValue(val + defaultOps[0].insert)}
                title="輸入分數線"
                className="h-9 rounded-lg bg-[#232c42] hover:bg-[#303e5e] flex items-center justify-center transition-all"
              >
                {defaultOps[0].label}
              </button>

              {['1', '2', '3'].map((d) => (
                <button
                  key={d}
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => applyValue(val + d)}
                  className="h-9 rounded-lg bg-[#2a2f3d] hover:bg-[#3a4154] active:scale-95 text-sm font-bold transition-all"
                >
                  {d}
                </button>
              ))}
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => applyValue(val + (defaultOps[1]?.insert ?? '-'))}
                className="h-9 rounded-lg bg-[#232c42] hover:bg-[#303e5e] text-base font-bold transition-all"
              >
                {defaultOps[1]?.label ?? '−'}
              </button>

              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => applyValue(val + '0')}
                className="h-9 rounded-lg bg-[#2a2f3d] hover:bg-[#3a4154] active:scale-95 text-sm font-bold transition-all"
              >
                0
              </button>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => applyValue(val + (defaultOps[2]?.insert ?? '.'))}
                className="h-9 rounded-lg bg-[#232c42] hover:bg-[#303e5e] text-base font-bold transition-all"
              >
                {defaultOps[2]?.label ?? '.'}
              </button>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={checkCurrent}
                className="col-span-2 h-9 rounded-lg bg-[#0f82f2] hover:bg-[#0b73db] text-xs font-bold tracking-wide transition-all"
              >
                確認算式
              </button>
            </div>

            {/* Bottom ultra-quiet key reveal strip */}
            <div className="mt-2 pt-1.5 border-t border-white/10 flex items-center justify-between px-1">
              <span className="text-[10.5px] text-stone-400">可點按或直接鍵盤輸入</span>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  closePad();
                  onSolved();
                }}
                title="自動填入解答"
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-300 hover:text-white transition-colors"
              >
                <KeyRound className="w-3 h-3" />
                解答
              </button>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
