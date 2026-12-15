import { useContext, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { BookMotionContext } from './TextbookLayout';

/** Shared by SVG layers and controls. Keep the stage mounted so nothing changes position. */
export function cue(visible: boolean, delay = 0) {
  return {
    'data-cue': visible ? 'in' : 'out',
    'aria-hidden': !visible,
    style: { '--cue-delay': delay + 'ms' } as CSSProperties,
  };
}

export function FigureLayer({ visible, delay = 0, children }: {
  visible: boolean;
  delay?: number;
  children: ReactNode;
}) {
  return <g {...cue(visible, delay)}>{children}</g>;
}

/** Start a construction only once the reader can see the diagram. */
export function useFigureEntrance(complete: boolean, active = true) {
  const { teacherExpand } = useContext(BookMotionContext);
  const ref = useRef<SVGSVGElement>(null);
  const [entered, setEntered] = useState(complete);
  useEffect(() => {
    if (!active) {
      setEntered(false);
      return;
    }
    if (complete || entered || teacherExpand || !ref.current) return;
    if (!window.IntersectionObserver || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setEntered(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio >= 0.45) setEntered(true);
    }, { threshold: 0.45 });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [entered, complete, teacherExpand, active]);
  return { ref, visible: active && (teacherExpand || entered || complete) };
}
