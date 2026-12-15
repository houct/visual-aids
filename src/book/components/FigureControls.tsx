import { cue } from './FigureCues';
import type { ReactNode } from 'react';

/**
 * Zero-Layout-Shift Toggle Button (CSS Grid Single-Cell Sizer).
 * Renders both active & inactive labels inside the SAME grid cell (col-start-1 row-start-1),
 * marking the unused label `invisible` so the browser permanently locks the button's exact
 * width & height to the larger state — guaranteed 0.0px push on neighboring controls!
 */
export function FixedToggleButton({
  active,
  activeContent,
  inactiveContent,
  onClick,
  activeClass,
  inactiveClass,
  className = '',
  title,
}: {
  active: boolean;
  activeContent: ReactNode;
  inactiveContent: ReactNode;
  onClick: () => void;
  activeClass: string;
  inactiveClass: string;
  className?: string;
  title?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className={`inline-grid place-items-center shrink-0 transition-colors cursor-pointer ${
        active ? activeClass : inactiveClass
      } ${className}`}
    >
      <span
        aria-hidden={!active}
        className={`col-start-1 row-start-1 inline-flex items-center justify-center gap-1.5 whitespace-nowrap ${
          active ? '' : 'invisible pointer-events-none select-none'
        }`}
      >
        {activeContent}
      </span>
      <span
        aria-hidden={active}
        className={`col-start-1 row-start-1 inline-flex items-center justify-center gap-1.5 whitespace-nowrap ${
          active ? 'invisible pointer-events-none select-none' : ''
        }`}
      >
        {inactiveContent}
      </span>
    </button>
  );
}

/**
 * Zero-Layout-Shift Status Badge (CSS Grid Multi-Variant Sizer).
 * Locks width & height to the widest/tallest variant across all possible states.
 */
export function FixedStatusBadge({
  variants,
  activeIndex,
  className = '',
}: {
  variants: { content: ReactNode; toneClass: string }[];
  activeIndex: number;
  className?: string;
}) {
  const safeIdx = Math.max(0, Math.min(variants.length - 1, activeIndex));
  return (
    <span
      className={`inline-grid place-items-center shrink-0 rounded-full px-3 py-0.5 text-[13px] font-bold transition-colors ${variants[safeIdx].toneClass} ${className}`}
    >
      {variants.map((v, idx) => (
        <span
          key={idx}
          aria-hidden={idx !== safeIdx}
          className={`col-start-1 row-start-1 inline-flex items-center justify-center whitespace-nowrap ${
            idx === safeIdx ? '' : 'invisible pointer-events-none select-none'
          }`}
        >
          {v.content}
        </span>
      ))}
    </span>
  );
}

/**
 * Fixed-Height Math Readout Slot.
 * Ensures switching between plain integers ("0"), text ("無意義"), and stacked `<Frac>`
 * NEVER changes vertical row height!
 */
export function FixedMathSlot({
  children,
  minWidthClass = '',
  className = '',
}: {
  children: ReactNode;
  minWidthClass?: string;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center h-[46px] tabular-nums whitespace-nowrap ${minWidthClass} ${className}`}
    >
      {children}
    </span>
  );
}

/**
 * Two-Tier Isolated Figure Footer (Readout Band + Action/Slider Band).
 * Prevents live mathematical formulas from ever sharing a flex-wrap line with sliders or buttons.
 */
export function FigureControlBar({
  readout,
  actions,
  showReadout = true,
  showActions = true,
}: {
  readout?: ReactNode;
  actions?: ReactNode;
  showReadout?: boolean;
  showActions?: boolean;
}) {
  return (
    <div className="mt-2.5 pt-2.5 border-t border-stone-200/75 space-y-2">
      {readout && (
        <div {...cue(showReadout, 100)} className="min-h-[46px] flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[15px] text-stone-700 tabular-nums">
          {readout}
        </div>
      )}
      {actions && (
        <div {...cue(showActions, 320)} className="min-h-[36px] flex flex-wrap items-center justify-center gap-2">
          {actions}
        </div>
      )}
    </div>
  );
}
