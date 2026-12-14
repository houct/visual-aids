import { useState, type ReactNode } from 'react';
import { Check } from 'lucide-react';

interface InlineBlankProps {
  answers: string[];
  display?: ReactNode;
  solved: boolean;
  onSolved: () => void;
  onWrong?: () => void;
  placeholder?: string;
  widthClass?: string;
}

/**
 * Mathigon-style inline fill-in-the-blank embedded right inside prose or equations.
 * Instant auto-merge into crisp emerald textbook typography once matched!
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

  const normalize = (s: string) =>
    s.trim().replace(/\s+/g, '').replace(/−/g, '-').replace(/^\+/, '');

  const isMatch = (raw: string) => {
    const n = normalize(raw);
    return answers.some((a) => normalize(a) === n);
  };

  if (solved) {
    return (
      <span className="inline-flex items-center gap-0.5 mx-0.5 px-2 py-0.5 rounded-lg bg-emerald-100/90 text-emerald-800 font-extrabold align-baseline transition-all">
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
        if (isMatch(next)) {
          onSolved();
        }
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' && val.trim() !== '' && !isMatch(val)) {
          setShaking(true);
          onWrong?.();
          window.setTimeout(() => setShaking(false), 350);
        }
      }}
      className={`${widthClass} h-8 mx-1 px-1.5 text-center align-middle rounded-lg border-2 bg-white font-serif font-extrabold text-base text-indigo-700 outline-none transition-all ${
        shaking
          ? 'border-rose-400 bg-rose-50 text-rose-700'
          : 'border-indigo-300 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100'
      }`}
    />
  );
}
