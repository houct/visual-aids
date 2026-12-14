import type { ReactNode } from 'react';

export type PillColor = 'indigo' | 'amber' | 'emerald' | 'rose' | 'sky';

const COLOR_STYLES: Record<PillColor, { idle: string; active: string; dot: string }> = {
  indigo: {
    idle: 'bg-indigo-50/85 text-indigo-800 border-indigo-200/80 hover:bg-indigo-100/90',
    active: 'bg-indigo-600 text-white border-indigo-600 shadow-sm shadow-indigo-600/20',
    dot: 'bg-indigo-500',
  },
  amber: {
    idle: 'bg-amber-50/90 text-amber-900 border-amber-200/90 hover:bg-amber-100/90',
    active: 'bg-amber-500 text-white border-amber-500 shadow-sm shadow-amber-500/25',
    dot: 'bg-amber-500',
  },
  emerald: {
    idle: 'bg-emerald-50/85 text-emerald-800 border-emerald-200/80 hover:bg-emerald-100/90',
    active: 'bg-emerald-600 text-white border-emerald-600 shadow-sm shadow-emerald-600/20',
    dot: 'bg-emerald-500',
  },
  rose: {
    idle: 'bg-rose-50/85 text-rose-800 border-rose-200/80 hover:bg-rose-100/90',
    active: 'bg-rose-600 text-white border-rose-600 shadow-sm shadow-rose-600/20',
    dot: 'bg-rose-500',
  },
  sky: {
    idle: 'bg-sky-50/85 text-sky-800 border-sky-200/80 hover:bg-sky-100/90',
    active: 'bg-sky-600 text-white border-sky-600 shadow-sm shadow-sky-600/20',
    dot: 'bg-sky-500',
  },
};

/**
 * Mathigon-style Prose ↔ Figure Cross-Highlight Pill.
 * Hovering or tapping this colored phrase immediately glows the matching
 * geometric element inside the neighboring inline SVG illustration!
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
      className={`inline-flex items-center gap-1 mx-0.5 px-1.5 py-[1px] rounded-md border text-[0.94em] font-semibold cursor-pointer select-none transition-all duration-200 align-baseline ${
        isActive ? st.active : st.idle
      }`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full shrink-0 transition-colors ${
          isActive ? 'bg-white' : st.dot
        }`}
      />
      <span>{children}</span>
    </span>
  );
}
