import type { ReactNode } from 'react';

export function Var({ children, sub, sup, className = '' }: { children: ReactNode; sub?: ReactNode; sup?: ReactNode; className?: string }) {
  return (
    <span className={`math-inline ${className}`}>
      <span className="italic font-bold px-[0.5px]">{children}</span>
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
}: {
  label?: string;
  children: ReactNode;
  accent?: 'slate' | 'indigo' | 'emerald' | 'amber';
}) {
  const styles = {
    slate: 'bg-slate-50/90 border-slate-200',
    indigo: 'bg-indigo-50/55 border-indigo-200/80',
    emerald: 'bg-emerald-50/60 border-emerald-200/80',
    amber: 'bg-amber-50/60 border-amber-200/80',
  }[accent];

  return (
    <div className={`my-5 rounded-2xl border px-5 py-4 text-center ${styles}`}>
      {label && (
        <div className="text-[11px] font-bold tracking-wider uppercase text-slate-400 mb-2">
          {label}
        </div>
      )}
      <div className="math-inline text-lg sm:text-xl font-semibold text-slate-900 leading-loose whitespace-normal">
        {children}
      </div>
    </div>
  );
}
