import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';

export type ReadingSection = { id: string; title: string };
type Outline = {
  sections: readonly ReadingSection[];
  current: string;
  jump: (id: string) => void;
};
const OutlineContext = createContext<Outline | null>(null);
const BeforeJump = createContext<React.MutableRefObject<(() => void) | null> | null>(null);

export function useBeforeReadingJump(handler: () => void) {
  const before = useContext(BeforeJump);
  useLayoutEffect(() => {
    if (!before) return;
    before.current = handler;
    return () => { before.current = null; };
  }, [before, handler]);
}

// Use an in-page target without changing the app's hash route. Remember a
// position within a section, so changes above it don't move the bookmark.
export function ReadingPosition({ sections, storageKey, preview, children }: {
  sections: readonly ReadingSection[]; storageKey: string; preview: boolean; children: ReactNode;
}) {
  const [current, setCurrent] = useState('');
  const before = useRef<(() => void) | null>(null);
  const inset = 72;
  useLayoutEffect(() => {
    const targets = sections.map(s => document.getElementById(s.id)).filter((node): node is HTMLElement => !!node);
    if (!targets.length) return;
    const hash = location.hash;
    let frame = 0;
    let disposed = false;
    let trackedY = -1;
    function track() {
      if (location.hash !== hash) return;
      const atEnd = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
      const node = atEnd ? targets[targets.length - 1] :
        targets.filter(t => t.getBoundingClientRect().top <= Math.max(inset, innerHeight * .22)).pop() ?? targets[0];
      trackedY = window.scrollY;
      setCurrent(node.id);
      if (preview) return;
      const offset = Math.round(node.getBoundingClientRect().top);
      try {
        if (window.scrollY < 8) sessionStorage.removeItem(storageKey);
        else sessionStorage.setItem(storageKey, JSON.stringify({ id: node.id, offset }));
      } catch { /* Storage may be disabled. */ }
    }
    if (!preview) {
      try {
        const saved = JSON.parse(sessionStorage.getItem(storageKey) ?? 'null');
        const target = targets.find(t => t.id === saved?.id);
        if (target && Number.isFinite(saved.offset)) {
          const align = () => window.scrollBy({ top: target.getBoundingClientRect().top - saved.offset, behavior: 'instant' });
          align();
          // KaTeX fonts can rewrap earlier paragraphs after the initial measurement.
          // If the reader already moved, their new position takes precedence.
          const initialY = window.scrollY;
          void document.fonts.ready.then(() => {
            if (!disposed && location.hash === hash && window.scrollY === initialY) {
              align();
              track();
            }
          });
        }
      } catch { /* Start at the top if there is no usable bookmark. */ }
    }
    track();
    function schedule() {
      if (!frame) frame = requestAnimationFrame(() => { frame = 0; track(); });
    }
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    // Some browsers drop media preferences at pagehide. Re-measuring after
    // reduced-motion controls change size would corrupt a settled bookmark.
    function onHide() {
      if (window.scrollY !== trackedY) track();
    }
    window.addEventListener('pagehide', onHide);
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('pagehide', onHide);
    };
  }, [sections, storageKey, preview]);

  function jump(id: string) {
    const node = document.getElementById(id);
    if (!node) return;
    before.current?.();
    const first = sections[0]?.id === id;
    const focus = first ? node.closest('article')?.querySelector('h1') ?? node : node;
    focus.tabIndex = -1;
    focus.focus({ preventScroll: true });
    window.scrollTo({ top: first ? 0 : window.scrollY + node.getBoundingClientRect().top - inset, behavior: 'instant' });
    setCurrent(id);
  }
  return <BeforeJump.Provider value={before}>
    <OutlineContext.Provider value={{ sections, current, jump }}>{children}</OutlineContext.Provider>
  </BeforeJump.Provider>;
}

function SectionLinks({ onSelect }: { onSelect?: () => void }) {
  const outline = useContext(OutlineContext);
  if (!outline) return null;
  return <div role="group" aria-label="本課段落">
    {outline.sections.map(({ id, title }) =>
      <button key={id} type="button" aria-current={id === outline.current ? 'location' : undefined}
        className="block w-full rounded-lg px-3 py-2 text-left text-sm text-stone-600 hover:bg-stone-200/50 aria-[current=location]:bg-indigo-50 aria-[current=location]:font-semibold aria-[current=location]:text-indigo-800 xl:py-1.5 xl:text-[13px]"
        onClick={() => { onSelect?.(); outline.jump(id); }}>{title}</button>)}
  </div>;
}

export function SectionMenu({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const outside = (e: Event) => { if (!menu.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
    };
  }, [open]);
  return <div ref={menu} className="sm:relative shrink-0" onKeyDown={e => {
    if (e.key === 'Escape' && open) { setOpen(false); button.current?.focus(); }
  }}>
    <button type="button" ref={button} aria-expanded={open} onClick={() => setOpen(!open)}
      className="flex items-center gap-1 rounded-lg px-2 py-2 text-xs font-bold text-indigo-800 bg-indigo-50">
      本課段落<ChevronDown size={14}/>
    </button>
    {open && <nav aria-label="跳讀" className="absolute top-full left-2 sm:left-0 mt-1 w-72 max-w-[95vw] max-h-[78dvh] overflow-y-auto overscroll-contain rounded-xl border border-stone-200 bg-[#fffefa] p-2 shadow-lg">
      <SectionLinks onSelect={() => setOpen(false)}/>
      <div className="mt-2 border-t border-stone-200 pt-2 xl:hidden">{children}</div>
    </nav>}
  </div>;
}
