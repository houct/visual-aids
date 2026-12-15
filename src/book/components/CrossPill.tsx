import type { ReactNode } from 'react';

export type PillColor = 'indigo' | 'amber' | 'emerald' | 'rose' | 'sky';

const COLOR_STYLES: Record<PillColor, { idle: string; active: string }> = {
  indigo: {
    idle: 'bg-indigo-100/70 text-indigo-800 hover:bg-indigo-200/80',
    active: 'bg-indigo-600 text-white',
  },
  amber: {
    idle: 'bg-amber-100/80 text-amber-900 hover:bg-amber-200/80',
    active: 'bg-amber-500 text-white',
  },
  emerald: {
    idle: 'bg-emerald-100/75 text-emerald-900 hover:bg-emerald-200/80',
    active: 'bg-emerald-600 text-white',
  },
  rose: {
    idle: 'bg-rose-100/75 text-rose-900 hover:bg-rose-200/80',
    active: 'bg-rose-600 text-white',
  },
  sky: {
    idle: 'bg-sky-100/75 text-sky-900 hover:bg-sky-200/80',
    active: 'bg-sky-600 text-white',
  },
};

/**
 * Mathigon-style Prose ↔ Figure Cross-Highlight Span (v2.2 — Pure inline baseline lock!).
 * Uses pure `display: inline` with zero borders and matched font-size so the
 * text baseline aligns pixel-for-pixel with neighboring CJK prose and wraps naturally.
 */
export function CrossPill({
  id,
  activeId,
  onHover,
  color = 'indigo',
  children,
}: {
  id: string;
  activeId: string | null;
  onHover: (id: string | null) => void;
  color?: PillColor;
  children: ReactNode;
}) {
  const isActive = activeId === id;
  const st = COLOR_STYLES[color];
  const shortLabel = typeof children === 'string' && children.trim().length <= 10;

  return (
    <span
      role="button"
      tabIndex={0}
      onMouseEnter={() => onHover(id)}
      onMouseLeave={() => onHover(null)}
      onFocus={() => onHover(id)}
      onBlur={() => onHover(null)}
      onClick={() => onHover(isActive ? null : id)}
      title="移到這裡可高亮插圖中對應的幾何元素"
      className={`inline-pill-base ${shortLabel ? 'whitespace-nowrap' : ''} px-1.5 py-[1px] rounded-[4px] font-semibold cursor-pointer transition-colors duration-200 ${
        isActive ? st.active : st.idle
      }`}
    >
      {children}
    </span>
  );
}
