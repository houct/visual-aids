import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { KeyRound } from 'lucide-react';

interface InlineBlankProps {
  answers: string[];
  display?: ReactNode;
  solved: boolean;
  onSolved: () => void;
  onWrong?: (entered: string) => void;
  hint?: ReactNode;
  placeholder?: string;
  widthClass?: string;
}

/**
 * Mathigon-style inline fill-in-the-blank (v2.2 — Zero clutter + Portal key whisper!).
 */
export function InlineBlank({
  answers,
  display,
  solved,
  onSolved,
  onWrong,
  hint,
  placeholder = '?',
  widthClass = 'w-12',
}: InlineBlankProps) {
  const [val, setVal] = useState('');
  const [focused, setFocused] = useState(false);
  const [shaking, setShaking] = useState(false);
  const [hadWrong, setHadWrong] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [coords, setCoords] = useState<{ left: number; top: number }>({ left: 0, top: 0 });
  const pauseTimer = useRef<number | null>(null);
  const lastWrongRef = useRef<string>('');
  const wrapRef = useRef<HTMLSpanElement>(null);
  const popRef = useRef<HTMLDivElement>(null);

  const normalize = (s: string) =>
    s.trim().replace(/\s+/g, '').replace(/−/g, '-').replace(/^\+/, '');

  const isMatch = (raw: string) => {
    const n = normalize(raw);
    return answers.some((a) => normalize(a) === n);
  };

  const triggerWrong = (raw: string) => {
    const n = normalize(raw);
    if (!n || n === '-' || isMatch(raw)) return;
    if (lastWrongRef.current === n) return;
    lastWrongRef.current = n;
    setHadWrong(true);
    setShaking(true);
    onWrong?.(raw);
    window.setTimeout(() => setShaking(false), 320);
  };

  useEffect(() => {
    return () => {
      if (pauseTimer.current) window.clearTimeout(pauseTimer.current);
    };
  }, []);

  useEffect(() => {
    if (!showHint) return;
    const onDocDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (wrapRef.current?.contains(t) || popRef.current?.contains(t)) return;
      setShowHint(false);
    };
    const onScroll = () => setShowHint(false);
    document.addEventListener('pointerdown', onDocDown);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      document.removeEventListener('pointerdown', onDocDown);
      window.removeEventListener('scroll', onScroll);
    };
  }, [showHint]);

  if (solved) {
    return (
      <span className="inline-pill-base px-1.5 py-[1px] rounded-[4px] bg-emerald-100/80 text-emerald-900 font-bold animate-pop-solved">
        {display ?? answers[0]}
      </span>
    );
  }

  const showKeyBtn = focused || hadWrong || showHint;

  const openHintPop = () => {
    const rect = wrapRef.current?.getBoundingClientRect();
    if (rect) {
      const popW = 248;
      const center = rect.left + rect.width / 2;
      setCoords({
        left: Math.max(12, Math.min(window.innerWidth - popW - 12, center - popW / 2)),
        top: rect.top - 10,
      });
    }
    setShowHint(true);
  };

  return (
    <span ref={wrapRef} className="relative inline-flex items-center align-baseline mx-0.5">
      <input
        type="text"
        inputMode="decimal"
        value={val}
        placeholder={placeholder}
        aria-label="互動填空"
        onFocus={() => setFocused(true)}
        onChange={(e) => {
          const next = e.target.value;
          setVal(next);
          lastWrongRef.current = '';
          if (pauseTimer.current) window.clearTimeout(pauseTimer.current);
          if (isMatch(next)) {
            setShowHint(false);
            onSolved();
            return;
          }
          const trimmed = normalize(next);
          if (trimmed && trimmed !== '-') {
            pauseTimer.current = window.setTimeout(() => {
              triggerWrong(next);
            }, 850);
          }
        }}
        onBlur={() => {
          window.setTimeout(() => setFocused(false), 160);
          if (pauseTimer.current) window.clearTimeout(pauseTimer.current);
          if (val.trim() !== '' && !isMatch(val)) {
            triggerWrong(val);
          }
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && val.trim() !== '' && !isMatch(val)) {
            if (pauseTimer.current) window.clearTimeout(pauseTimer.current);
            lastWrongRef.current = '';
            triggerWrong(val);
          }
        }}
        className={`${widthClass} h-[1.7em] px-1.5 text-center rounded-[5px] border-b-2 border-x border-t bg-[#fffefb] font-serif font-bold text-[0.98em] text-indigo-800 outline-none transition-all ${
          shaking
            ? 'border-rose-400 bg-rose-50/90 text-rose-700 animate-gentle-shake'
            : 'border-stone-300 border-b-indigo-500 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100'
        }`}
      />

      {showKeyBtn && (
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => {
            if (hint && !showHint) openHintPop();
            else {
              setShowHint(false);
              onSolved();
            }
          }}
          title={hint && !showHint ? '顯示小提示' : '自動填入答案'}
          className={`ml-1 w-5 h-5 rounded-full inline-flex items-center justify-center transition-colors ${
            showHint
              ? 'bg-indigo-600 text-white'
              : 'bg-stone-200/80 text-stone-500 hover:bg-indigo-100 hover:text-indigo-700'
          }`}
        >
          <KeyRound className="w-3 h-3" />
        </button>
      )}

      {showHint &&
        createPortal(
          <div
            ref={popRef}
            style={{
              position: 'fixed',
              left: `${coords.left}px`,
              top: `${coords.top}px`,
              transform: 'translateY(-100%)',
              width: '248px',
            }}
            className="z-[999] rounded-xl bg-[#1e222e] text-stone-100 shadow-2xl px-3.5 py-2.5 text-left text-[12px] leading-relaxed font-sans font-normal"
          >
            <div className="text-stone-200">{hint}</div>
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                setShowHint(false);
                onSolved();
              }}
              className="mt-2 inline-flex items-center gap-1 text-[11.5px] font-semibold text-indigo-300 hover:text-white transition-colors"
            >
              <KeyRound className="w-3 h-3" />
              自動填入答案
            </button>
          </div>,
          document.body
        )}
    </span>
  );
}
