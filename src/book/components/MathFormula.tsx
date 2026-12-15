import { useMemo, type ReactNode } from 'react';
import katex from 'katex';
import { useRevealMotion } from './TextbookLayout';

/**
 * Self-Hosted Offline KaTeX Formula Renderer (Zero External CDN).
 * Produces authentic LaTeX / Word Equation Editor publication-grade typography.
 */
export function Tex({
  math,
  display = false,
  dfrac = true,
  className = '',
}: {
  math: string;
  display?: boolean;
  dfrac?: boolean;
  className?: string;
}) {
  const html = useMemo(() => {
    try {
      const normalized = dfrac ? math.replace(/\\frac\{/g, '\\dfrac{') : math;
      return katex.renderToString(normalized, {
        displayMode: display,
        throwOnError: false,
        strict: false,
      });
    } catch {
      return math;
    }
  }, [math, display, dfrac]);

  return (
    <span
      className={`katex-inline-wrap ${display ? 'block text-center' : 'inline-block align-baseline'} ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

export function Var({
  children,
  sub,
  sup,
  className = '',
}: {
  children: ReactNode;
  sub?: ReactNode;
  sup?: ReactNode;
  className?: string;
}) {
  return (
    <span className={`math-inline ${className}`}>
      <span className="italic font-medium px-[0.5px]">{children}</span>
      {sub !== undefined && <sub className="math-sub not-italic">{sub}</sub>}
      {sup !== undefined && <sup className="math-sup not-italic">{sup}</sup>}
    </span>
  );
}

export function Frac({
  num,
  den,
  className = '',
}: {
  num: ReactNode;
  den: ReactNode;
  className?: string;
}) {
  return (
    <span className={`math-frac ${className}`}>
      <span className="math-num">{num}</span>
      <span className="math-den">{den}</span>
    </span>
  );
}

export function Sqrt({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <span className={`math-sqrt ${className}`}>
      <span className="math-sqrt-sign" aria-hidden="true">√</span>
      <span className="math-sqrt-body">{children}</span>
    </span>
  );
}

export function EqBlock({
  label,
  children,
  accent = 'slate',
  align = 'center',
}: {
  label?: string;
  children: ReactNode;
  accent?: 'slate' | 'indigo' | 'emerald' | 'amber';
  align?: 'center' | 'left';
}) {
  const { shouldAnimate } = useRevealMotion();
  const styles = {
    slate: 'bg-[#f4f1e8]/75 border-l-[3px] border-stone-400/70',
    indigo: 'bg-indigo-50/45 border-l-[3px] border-indigo-400',
    emerald: 'bg-emerald-50/45 border-l-[3px] border-emerald-500',
    amber: 'bg-amber-50/50 border-l-[3px] border-amber-400',
  }[accent];

  return (
    <div className={`my-6 rounded-r-xl px-5 py-4 ${shouldAnimate ? 'animate-book-scale' : ''} ${align === 'left' ? 'text-left' : 'text-center'} ${styles}`}>
      {label && (
        <div className="text-[12.5px] font-bold tracking-[0.12em] text-stone-500 mb-2">
          {label}
        </div>
      )}
      <div className="math-inline text-[19px] sm:text-[21px] font-normal text-[#23272f] leading-loose whitespace-normal">
        {children}
      </div>
    </div>
  );
}
