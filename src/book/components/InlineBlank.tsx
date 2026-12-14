import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Check } from 'lucide-react';

interface InlineBlankProps {
  answers: string[];
  display?: ReactNode;
  solved: boolean;
  onSolved: () => void;
  onWrong?: (entered: string) => void;
  placeholder?: string;
  widthClass?: string;
}

/**
 * Mathigon-style inline fill-in-the-blank (v2.1 — Zero hidden-Enter trap!).
 * - Instant emerald pop-merge as soon as the value matches.
 * - Automatically checks & gives gentle feedback after a short typing pause (850ms),
 *   on blur, OR on Enter — students never get stuck wondering why nothing happened!
 */
export function InlineBlank({
  answers,
  display,
  solved,
  onSolved,
  onWrong,
  placeholder = '?',
  widthClass = 'w-12',
}: InlineBlankProps) {
  const [val, setVal] = useState('');
  const [shaking, setShaking] = useState(false);
  const pauseTimer = useRef<number | null>(null);
  const lastWrongRef = useRef<string>('');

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
    setShaking(true);
    onWrong?.(raw);
    window.setTimeout(() => setShaking(false), 320);
  };

  useEffect(() => {
    return () => {
      if (pauseTimer.current) window.clearTimeout(pauseTimer.current);
    };
  }, []);

  if (solved) {
    return (
      <span className="inline-flex items-center gap-0.5 mx-0.5 px-2 py-[1px] rounded-md bg-emerald-100/85 text-emerald-800 font-bold align-baseline animate-pop-solved">
        {display ?? answers[0]}
        <Check className="w-3.5 h-3.5 text-emerald-600 inline shrink-0" />
      </span>
    );
  }

  return (
    <input
      type="text"
      inputMode="decimal"
      value={val}
      placeholder={placeholder}
      aria-label="互動填空"
      onChange={(e) => {
        const next = e.target.value;
        setVal(next);
        lastWrongRef.current = '';
        if (pauseTimer.current) window.clearTimeout(pauseTimer.current);
        if (isMatch(next)) {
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
      className={`${widthClass} h-8 mx-1 px-1.5 text-center align-middle rounded-md border-b-2 border-x border-t bg-[#fffefb] font-serif font-bold text-base text-indigo-800 outline-none transition-all ${
        shaking
          ? 'border-rose-400 bg-rose-50/90 text-rose-700 animate-gentle-shake'
          : 'border-stone-300 border-b-indigo-500 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100'
      }`}
    />
  );
}
