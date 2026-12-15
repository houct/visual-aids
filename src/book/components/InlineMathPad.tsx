import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { ArrowUpDown, Delete, KeyRound, X } from 'lucide-react';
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
}

/**
 * Authentic Mathigon / Casio Natural-Display Equation Keypad (v2.3.1).
 * - Supports BOTH student entry habits seamlessly:
 *   1) Tap Fraction Key [□/□] FIRST → creates stacked fraction with cursor glowing in NUMERATOR!
 *      Tap denominator box (or press ↓ / Tab / ⇅ / Fraction Key again) to jump to DENOMINATOR!
 *   2) Type "16" FIRST, then tap [□/□] → lifts "16" into NUMERATOR and jumps cursor to DENOMINATOR!
 * - Includes dedicated Clear All ("C"), Backspace ("⌫"), and Num/Den Switch ("⇅") keys!
 */
export function InlineMathPad({
  answers,
  display,
  solved,
  onSolved,
  onWrong,
  hint,
}: InlineMathPadProps) {
  const [mode, setMode] = useState<'plain' | 'frac'>('plain');
  const [plainVal, setPlainVal] = useState('');
  const [numVal, setNumVal] = useState('');
  const [denVal, setDenVal] = useState('');
  const [part, setPart] = useState<'num' | 'den'>('num');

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
  const keyTrapRef = useRef<HTMLInputElement>(null);
  const unmountTimer = useRef<number | null>(null);

  const normalize = (s: string) =>
    s.trim().replace(/\s+/g, '').replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/').replace(/^\+/, '');

  const evalNumeric = (s: string): number | null => {
    const n = normalize(s);
    if (!n) return null;
    if (/^[+-]?\d+(\.\d+)?$/.test(n)) {
      const v = Number(n);
      return Number.isFinite(v) ? v : null;
    }
    const m = n.match(/^([+-]?\d+(?:\.\d+)?)\/([+-]?\d+(?:\.\d+)?)$/);
    if (m) {
      const num = Number(m[1]);
      const den = Number(m[2]);
      if (Number.isFinite(num) && Number.isFinite(den) && den !== 0) {
        return num / den;
      }
    }
    return null;
  };

  const isMatch = (raw: string) => {
    const n = normalize(raw);
    if (answers.some((a) => normalize(a) === n)) return true;
    const rawVal = evalNumeric(n);
    if (rawVal === null) return false;
    return answers.some((a) => {
      const ansVal = evalNumeric(a);
      return ansVal !== null && Math.abs(rawVal - ansVal) < 1e-9;
    });
  };

  const buildExpr = (m: 'plain' | 'frac', pv: string, nv: string, dv: string) =>
    m === 'frac' ? (nv && dv ? `${nv}/${dv}` : '') : pv;

  const openPad = () => {
    if (unmountTimer.current) window.clearTimeout(unmountTimer.current);
    const rect = triggerRef.current?.getBoundingClientRect();
    if (rect) {
      const padW = 240;
      const left = Math.max(12, Math.min(window.innerWidth - padW - 12, rect.left));
      const spaceBelow = window.innerHeight - rect.bottom;
      const placeAbove = spaceBelow < 245 && rect.top > 245;
      setCoords({
        left,
        top: placeAbove ? rect.top - 8 : rect.bottom + 8,
        placeAbove,
      });
    }
    setMounted(true);
    requestAnimationFrame(() => requestAnimationFrame(() => setOpen(true)));
    keyTrapRef.current?.focus();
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

  const checkAutoSolve = (m: 'plain' | 'frac', pv: string, nv: string, dv: string) => {
    const expr = buildExpr(m, pv, nv, dv);
    if (expr && isMatch(expr)) {
      closePad();
      onSolved();
      return true;
    }
    return false;
  };

  const appendChar = (ch: string) => {
    setIsWrong(false);
    if (ch === '/') {
      if (mode === 'plain') {
        if (plainVal.trim()) {
          // Habit B: typed numerator first -> lift into numerator & jump to denominator!
          setMode('frac');
          setNumVal(plainVal);
          setDenVal('');
          setPlainVal('');
          setPart('den');
        } else {
          // Habit A: tapped fraction key FIRST -> open fraction with cursor in NUMERATOR!
          setMode('frac');
          setNumVal('');
          setDenVal('');
          setPart('num');
        }
      } else {
        // Already in fraction mode -> jump cleanly between numerator & denominator!
        setPart((p) => (p === 'num' ? 'den' : 'num'));
      }
      return;
    }

    if (mode === 'plain') {
      const next = plainVal + ch;
      setPlainVal(next);
      checkAutoSolve('plain', next, '', '');
    } else if (part === 'num') {
      const nextNum = numVal + ch;
      setNumVal(nextNum);
      checkAutoSolve('frac', '', nextNum, denVal);
    } else {
      const nextDen = denVal + ch;
      setDenVal(nextDen);
      checkAutoSolve('frac', '', numVal, nextDen);
    }
  };

  const handleBackspace = () => {
    setIsWrong(false);
    if (mode === 'plain') {
      setPlainVal((s) => s.slice(0, -1));
      return;
    }
    if (part === 'den') {
      if (denVal.length > 0) setDenVal((s) => s.slice(0, -1));
      else setPart('num');
    } else {
      if (numVal.length > 0) setNumVal((s) => s.slice(0, -1));
      else if (denVal.length === 0) setMode('plain');
    }
  };

  const handleClearAll = () => {
    setIsWrong(false);
    setMode('plain');
    setPlainVal('');
    setNumVal('');
    setDenVal('');
    setPart('num');
  };

  const handleConfirm = () => {
    const expr = buildExpr(mode, plainVal, numVal, denVal);
    if (!expr) {
      if (mode === 'frac' && !denVal && numVal) {
        setPart('den');
        return;
      }
      return;
    }
    if (isMatch(expr)) {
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
      <span className="inline-flex items-center justify-center align-middle mx-1 min-w-[98px] min-h-[44px] px-3.5 py-1 rounded-[8px] bg-emerald-100/85 text-emerald-900 font-bold text-lg animate-pop-solved">
        {display}
      </span>
    );
  }

  const hasContent = mode === 'frac' || plainVal.length > 0;

  return (
    <>
      <div
        ref={triggerRef}
        onClick={openPad}
        className={`relative inline-flex items-stretch align-middle mx-1 rounded-[8px] overflow-hidden shadow-sm cursor-pointer transition-all ${
          open ? 'ring-2 ring-sky-300' : ''
        } ${shaking ? 'animate-gentle-shake' : ''}`}
      >
        {isWrong && (
          <span className="inline-flex items-center justify-center px-2 bg-[#cc0e5e] text-white">
            <X className="w-4 h-4 stroke-[3]" />
          </span>
        )}
        <div className="relative bg-[#0f82f2] text-white min-w-[98px] min-h-[44px] px-3.5 py-1 flex items-center justify-center font-bold text-lg">
          {/* Keyboard capture input (supports digits, /, -, ., ArrowUp/Down, Tab, Backspace, Enter, Escape) */}
          <input
            ref={keyTrapRef}
            type="text"
            readOnly
            value=""
            aria-label="數學列式輸入框"
            onFocus={openPad}
            onKeyDown={(e) => {
              if (/^[0-9.\-]$/.test(e.key)) {
                e.preventDefault();
                appendChar(e.key);
              } else if (e.key === '/') {
                e.preventDefault();
                appendChar('/');
              } else if (e.key === 'Backspace') {
                e.preventDefault();
                handleBackspace();
              } else if (e.key === 'Delete' || e.key === 'Escape') {
                e.preventDefault();
                handleClearAll();
              } else if (e.key === 'ArrowDown' || (e.key === 'Tab' && mode === 'frac' && part === 'num')) {
                if (mode === 'frac') {
                  e.preventDefault();
                  setPart('den');
                }
              } else if (e.key === 'ArrowUp') {
                if (mode === 'frac') {
                  e.preventDefault();
                  setPart('num');
                }
              } else if (e.key === 'Enter') {
                e.preventDefault();
                handleConfirm();
              }
            }}
            className="sr-only"
          />

          {!hasContent ? (
            <span className="tracking-[0.14em] text-white/95 select-none">???</span>
          ) : mode === 'frac' ? (
            <Frac
              num={
                <span
                  onClick={(e) => {
                    e.stopPropagation();
                    setPart('num');
                    openPad();
                  }}
                  title="點擊編輯分子"
                  className={`inline-flex items-center justify-center min-w-[26px] min-h-[20px] px-1.5 rounded-[4px] transition-all cursor-pointer ${
                    part === 'num' && open
                      ? 'bg-white/25 ring-1 ring-white text-white'
                      : 'hover:bg-white/15 text-white'
                  }`}
                >
                  {numVal ? numVal.replace(/-/g, '−') : <span className="text-[11px] opacity-75">分子</span>}
                </span>
              }
              den={
                <span
                  onClick={(e) => {
                    e.stopPropagation();
                    setPart('den');
                    openPad();
                  }}
                  title="點擊編輯分母"
                  className={`inline-flex items-center justify-center min-w-[26px] min-h-[20px] px-1.5 rounded-[4px] transition-all cursor-pointer ${
                    part === 'den' && open
                      ? 'bg-white/25 ring-1 ring-white text-white'
                      : 'hover:bg-white/15 text-white'
                  }`}
                >
                  {denVal ? denVal.replace(/-/g, '−') : <span className="text-[11px] opacity-75">分母</span>}
                </span>
              }
            />
          ) : (
            <span className="text-white select-none">
              <MathText text={plainVal.replace(/-/g, '−')} />
            </span>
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
              width: '240px',
            }}
            className={`z-[999] p-2.5 rounded-2xl bg-[#1a1d26] text-white shadow-2xl shadow-stone-950/40 select-none ${
              coords.placeAbove ? 'origami-card-up' : 'origami-card'
            } ${open ? 'origami-open' : 'origami-closed'}`}
          >
            {/* Subtle mode status bar when in fraction mode */}
            {mode === 'frac' && (
              <div className="mb-2 flex items-center justify-between px-1 text-[11px] text-sky-300">
                <span>目前編輯：{part === 'num' ? '上方分子' : '下方分母'}</span>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => setPart((p) => (p === 'num' ? 'den' : 'num'))}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-white font-semibold transition-colors"
                >
                  <ArrowUpDown className="w-3 h-3" />
                  切換{part === 'num' ? '分母' : '分子'}
                </button>
              </div>
            )}

            {/* 4×4 + Action Row Tactile Math Grid */}
            <div className="grid grid-cols-4 gap-1.5">
              {['7', '8', '9'].map((d) => (
                <button
                  key={d}
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => appendChar(d)}
                  className="h-9 rounded-lg bg-[#2a2f3d] hover:bg-[#3a4154] active:scale-95 text-sm font-bold transition-all"
                >
                  {d}
                </button>
              ))}
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={handleBackspace}
                aria-label="退格"
                title="退格"
                className="h-9 rounded-lg bg-[#382936] hover:bg-[#4e344b] text-rose-300 flex items-center justify-center transition-all"
              >
                <Delete className="w-4 h-4" />
              </button>

              {['4', '5', '6'].map((d) => (
                <button
                  key={d}
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => appendChar(d)}
                  className="h-9 rounded-lg bg-[#2a2f3d] hover:bg-[#3a4154] active:scale-95 text-sm font-bold transition-all"
                >
                  {d}
                </button>
              ))}
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => appendChar('/')}
                aria-label="分式模板"
                title={mode === 'frac' ? '切換分子／分母' : '輸入分式（可先按再填分子）'}
                className={`h-9 rounded-lg flex items-center justify-center transition-all ${
                  mode === 'frac'
                    ? 'bg-indigo-600 hover:bg-indigo-500 ring-1 ring-indigo-300'
                    : 'bg-[#232c42] hover:bg-[#303e5e]'
                }`}
              >
                <span className="inline-flex flex-col items-center leading-none gap-[2px]">
                  <span className="w-2.5 h-2 rounded-[2px] bg-stone-300" />
                  <span className="w-3.5 h-[1.5px] bg-white" />
                  <span className="w-2.5 h-2 rounded-[2px] bg-stone-300" />
                </span>
              </button>

              {['1', '2', '3'].map((d) => (
                <button
                  key={d}
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => appendChar(d)}
                  className="h-9 rounded-lg bg-[#2a2f3d] hover:bg-[#3a4154] active:scale-95 text-sm font-bold transition-all"
                >
                  {d}
                </button>
              ))}
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={handleClearAll}
                aria-label="清空"
                title="一鍵清空重來"
                className="h-9 rounded-lg bg-[#3b2e26] hover:bg-[#523d31] text-amber-300 text-xs font-extrabold tracking-wide transition-all"
              >
                C 清空
              </button>

              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => appendChar('0')}
                className="h-9 rounded-lg bg-[#2a2f3d] hover:bg-[#3a4154] active:scale-95 text-sm font-bold transition-all"
              >
                0
              </button>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => appendChar('-')}
                title="負號"
                className="h-9 rounded-lg bg-[#232c42] hover:bg-[#303e5e] text-base font-bold transition-all"
              >
                −
              </button>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => appendChar('.')}
                title="小數點"
                className="h-9 rounded-lg bg-[#232c42] hover:bg-[#303e5e] text-base font-bold transition-all"
              >
                .
              </button>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={handleConfirm}
                className="h-9 rounded-lg bg-[#0f82f2] hover:bg-[#0b73db] text-xs font-bold tracking-wide transition-all"
              >
                確認
              </button>
            </div>

            {/* Bottom ultra-quiet key reveal strip */}
            <div className="mt-2 pt-1.5 border-t border-white/10 flex items-center justify-between px-1">
              <span className="text-[10.5px] text-stone-400">可點分子／分母或鍵盤 ↑↓</span>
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
