import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronLeft, ChevronRight, Eye, HelpCircle, X } from 'lucide-react';

// ============================================================================
// 1. InlineDropdown — Authentic Mathigon "???" Flush-Left Origami Dropdown
//    (Exact Fidelity to Screenshots 4 & 5!)
// - Grows smoothly downward from top-left edge & shrinks back in on leave.
// - Options are left-aligned inside vibrant Mathigon blue (#0f82f2) with hairlines.
// - Picking a WRONG option does NOT strike it out; instead it fills into the blue
//   pill with a magenta [✕] cap attached on the left: [ ✕ | wrongChoice ]!
// ============================================================================
export interface InlineDropdownOption {
  value: string;
  label: ReactNode;
  wrongHint?: string;
}

export function InlineDropdown({
  options,
  answer,
  solved,
  onSolved,
  onWrong,
}: {
  options: InlineDropdownOption[];
  answer: string;
  solved: boolean;
  onSolved: () => void;
  onWrong?: (hint?: string) => void;
}) {
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [wrongOpt, setWrongOpt] = useState<InlineDropdownOption | null>(null);
  const [shaking, setShaking] = useState(false);
  const [coords, setCoords] = useState<{ left: number; top: number; minW: number; placeAbove: boolean }>({
    left: 0,
    top: 0,
    minW: 136,
    placeAbove: false,
  });
  const triggerRef = useRef<HTMLSpanElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<number | null>(null);
  const unmountTimer = useRef<number | null>(null);
  const pinned = useRef(false);
  const justClosedAt = useRef<number>(0);

  const computePos = () => {
    const rect = triggerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const minW = Math.max(148, Math.round(rect.width + 26));
    const left = Math.max(12, Math.min(window.innerWidth - minW - 12, rect.left));
    const spaceBelow = window.innerHeight - rect.bottom;
    const placeAbove = spaceBelow < 180 && rect.top > 180;
    setCoords({
      left,
      top: placeAbove ? rect.top - 1 : rect.bottom - 1,
      minW,
      placeAbove,
    });
  };

  const openMenu = () => {
    if (performance.now() - justClosedAt.current < 380) return;
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    if (unmountTimer.current) window.clearTimeout(unmountTimer.current);
    computePos();

    setMounted(true);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => setOpen(true));
    });
  };

  const closeMenuSoon = () => {
    if (pinned.current) return;
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => {
      setOpen(false);
      unmountTimer.current = window.setTimeout(() => setMounted(false), 220);
    }, 150);
  };

  const closeMenuNow = (lockHover = false) => {
    pinned.current = false;
    if (lockHover) justClosedAt.current = performance.now();
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    setOpen(false);
    unmountTimer.current = window.setTimeout(() => setMounted(false), 210);
  };

  useEffect(() => {
    if (!mounted) return;
    const onDocDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (triggerRef.current?.contains(t) || menuRef.current?.contains(t)) return;
      closeMenuNow();
    };
    const onScroll = () => {
      // A click pins the menu to its trigger, including during a settling scroll.
      const rect = triggerRef.current?.getBoundingClientRect();
      if (pinned.current && rect && rect.bottom > 0 && rect.top < window.innerHeight) computePos();
      else closeMenuNow();
    };
    document.addEventListener('pointerdown', onDocDown);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      document.removeEventListener('pointerdown', onDocDown);
      window.removeEventListener('scroll', onScroll);
    };
  }, [mounted]);

  useEffect(() => {
    return () => {
      if (closeTimer.current) window.clearTimeout(closeTimer.current);
      if (unmountTimer.current) window.clearTimeout(unmountTimer.current);
    };
  }, []);

  const solvedOpt = options.find((o) => o.value === answer);

  if (solved) {
    return (
      <span className="inline-pill-base px-1.5 py-[1px] rounded-[4px] bg-emerald-100/75 text-emerald-900 font-semibold animate-pop-solved">
        {solvedOpt?.label ?? answer}
      </span>
    );
  }

  return (
    <>
      <span
        ref={triggerRef}
        role="button"
        tabIndex={0}
        aria-haspopup="listbox"
        aria-expanded={open}
        onMouseEnter={openMenu}
        onMouseLeave={closeMenuSoon}
        onClick={() => {
          if (open && pinned.current) return closeMenuNow();
          pinned.current = true;
          openMenu();
        }}
        onKeyDown={(e) => {
          if (e.key === 'Escape') closeMenuNow();
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            if (open) closeMenuNow();
            else openMenu();
          }
        }}
        className={`inline-flex items-stretch align-baseline mx-0.5 overflow-hidden cursor-pointer select-none font-bold text-white shadow-sm transition-all ${
          open
            ? coords.placeAbove
              ? 'rounded-b-[6px] rounded-t-none'
              : 'rounded-t-[6px] rounded-b-none'
            : 'rounded-[6px]'
        } ${shaking ? 'animate-gentle-shake' : ''}`}
      >
        {wrongOpt && (
          <span className="inline-flex items-center justify-center px-1.5 bg-[#cc0e5e] text-white">
            <X className="w-3.5 h-3.5 stroke-[3]" />
          </span>
        )}
        <span className="px-2.5 py-[1px] bg-[#0f82f2] hover:bg-[#0b73db] tracking-wide text-[0.95em] leading-[1.48]">
          {wrongOpt ? wrongOpt.label : '???'}
        </span>
      </span>

      {mounted &&
        createPortal(
          <div
            ref={menuRef}
            role="listbox"
            onMouseEnter={openMenu}
            onMouseLeave={closeMenuSoon}
            style={{
              position: 'fixed',
              left: `${coords.left}px`,
              top: coords.placeAbove ? undefined : `${coords.top}px`,
              bottom: coords.placeAbove ? `${window.innerHeight - coords.top}px` : undefined,
              minWidth: `${coords.minW}px`,
            }}
            className={`z-[999] bg-[#0f82f2] text-white shadow-xl shadow-sky-950/25 overflow-hidden border-t border-white/25 text-left ${
              coords.placeAbove
                ? 'rounded-xl rounded-bl-none origami-card-up'
                : 'rounded-xl rounded-tl-none origami-card'
            } ${open ? 'origami-open' : 'origami-closed'}`}
          >
            <div className="divide-y divide-white/25">
              {options.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    closeMenuNow(true);
                    if (opt.value === answer) {
                      setWrongOpt(null);
                      onSolved();
                    } else {
                      setWrongOpt(opt);
                      setShaking(true);
                      onWrong?.(opt.wrongHint);
                      window.setTimeout(() => setShaking(false), 320);
                    }
                  }}
                  className="w-full text-left px-3.5 py-2 text-[14.5px] font-semibold text-white hover:bg-white/15 transition-colors cursor-pointer block"
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>,
          document.body
        )}
    </>
  );
}

// ============================================================================
// 2. InlineScrubber — Authentic Mathigon "[< 7 >]" Inline Variable Scrubber (Screenshot 3!)
//    Hovering floats a sleek magenta slider right above the value pill!
// ============================================================================
export function InlineScrubber({
  value,
  min,
  max,
  step = 1,
  onChange,
  format = (v) => (v >= 0 ? String(v) : `−${Math.abs(v)}`),
}: {
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
  format?: (v: number) => string;
}) {
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<{ left: number; top: number }>({ left: 0, top: 0 });
  const triggerRef = useRef<HTMLSpanElement>(null);
  const closeTimer = useRef<number | null>(null);
  const unmountTimer = useRef<number | null>(null);

  const openSlider = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    if (unmountTimer.current) window.clearTimeout(unmountTimer.current);
    const rect = triggerRef.current?.getBoundingClientRect();
    if (rect) {
      setCoords({ left: rect.left + rect.width / 2, top: rect.top - 10 });
    }
    setMounted(true);
    requestAnimationFrame(() => requestAnimationFrame(() => setOpen(true)));
  };

  const closeSliderSoon = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => {
      setOpen(false);
      unmountTimer.current = window.setTimeout(() => setMounted(false), 210);
    }, 180);
  };

  useEffect(() => {
    return () => {
      if (closeTimer.current) window.clearTimeout(closeTimer.current);
      if (unmountTimer.current) window.clearTimeout(unmountTimer.current);
    };
  }, []);

  const clampStep = (next: number) => {
    const clamped = Math.max(min, Math.min(max, next));
    return Math.round(clamped * 100) / 100;
  };

  return (
    <>
      <span
        ref={triggerRef}
        onMouseEnter={openSlider}
        onMouseLeave={closeSliderSoon}
        className="inline-flex items-center gap-0.5 align-baseline mx-0.5 px-1 py-[1px] rounded-[6px] bg-[#cc0e5e] text-white font-bold text-[0.94em] leading-[1.45] select-none shadow-sm"
      >
        <button
          type="button"
          onClick={() => onChange(clampStep(value - step))}
          aria-label="減小數值"
          className="p-0.5 hover:bg-white/20 rounded transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-3.5 h-3.5 stroke-[2.8]" />
        </button>
        <span className="px-1 tabular-nums min-w-[1.6em] text-center">{format(value)}</span>
        <button
          type="button"
          onClick={() => onChange(clampStep(value + step))}
          aria-label="增大數值"
          className="p-0.5 hover:bg-white/20 rounded transition-colors cursor-pointer"
        >
          <ChevronRight className="w-3.5 h-3.5 stroke-[2.8]" />
        </button>
      </span>

      {mounted &&
        createPortal(
          <div
            onMouseEnter={openSlider}
            onMouseLeave={closeSliderSoon}
            style={{
              position: 'fixed',
              left: `${coords.left}px`,
              top: `${coords.top}px`,
              transform: `translate(-50%, -100%) scale(${open ? 1 : 0.86})`,
              opacity: open ? 1 : 0,
              transition: 'transform 190ms cubic-bezier(0.22,1,0.36,1), opacity 160ms ease',
            }}
            className="z-[999] bg-[#cc0e5e] px-3 py-1.5 rounded-full shadow-lg flex items-center"
          >
            <input
              type="range"
              min={min}
              max={max}
              step={step}
              value={value}
              aria-label="行內數值滑桿"
              onChange={(e) => onChange(Number(e.target.value))}
              className="w-32 h-1.5 accent-white cursor-pointer"
            />
            <span
              aria-hidden="true"
              className="absolute -bottom-[4px] left-1/2 -translate-x-1/2 w-2.5 h-2.5 rotate-45 bg-[#cc0e5e]"
            />
          </div>,
          document.body
        )}
    </>
  );
}

// ============================================================================
// 3. FigureHelpController — Zero-Clutter On-Demand "?" Corner Help for Figures
// ============================================================================
export function useOnDemandHelp(onVisualHint?: () => void) {
  const [tier, setTier] = useState<0 | 1 | 2>(0);
  const advance = () => {
    setTier((prev) => {
      if (prev === 0) return 1;
      if (prev === 1) {
        onVisualHint?.();
        return 2;
      }
      return 0;
    });
  };
  const reset = () => setTier(0);
  return { tier, advance, reset };
}

export function HelpTriggerDot({
  active,
  solved,
  onClick,
  title = '需要一點提示？',
}: {
  active: boolean;
  solved: boolean;
  onClick: () => void;
  title?: string;
}) {
  if (solved) return null;
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      aria-label={title}
      className={`inline-flex items-center justify-center w-5 h-5 rounded-full align-middle ml-1.5 transition-colors ${
        active
          ? 'bg-indigo-600 text-white'
          : 'text-stone-400 hover:text-indigo-700 hover:bg-stone-200/70'
      }`}
    >
      <HelpCircle className="w-3.5 h-3.5" />
    </button>
  );
}

export function HelpWhisperPanel({
  tier,
  solved,
  hints,
  onNext,
  onAutoDemo,
  demoLabel = '看動畫示範',
}: {
  tier: 0 | 1 | 2;
  solved: boolean;
  hints: [ReactNode, ReactNode];
  onNext: () => void;
  onAutoDemo: () => void;
  demoLabel?: string;
}) {
  if (solved || tier === 0) return null;

  return (
    <div className="mt-2.5 mx-auto max-w-[460px] rounded-xl bg-[#f4f1e8] border border-stone-200/80 px-3.5 py-2.5 text-left text-[12.5px] leading-relaxed text-stone-700 space-y-2 animate-book-reveal">
      <div>{hints[0]}</div>
      {tier >= 2 && (
        <div className="pt-1.5 border-t border-stone-200/80 text-indigo-900">{hints[1]}</div>
      )}
      <div className="flex items-center gap-3 pt-0.5">
        {tier === 1 ? (
          <button
            type="button"
            onClick={onNext}
            className="text-[11.5px] font-bold text-indigo-700 hover:text-indigo-900 transition-colors"
          >
            再給一點提示（標示圖上位置） →
          </button>
        ) : (
          <button
            type="button"
            onClick={onAutoDemo}
            className="inline-flex items-center gap-1 text-[11.5px] font-bold text-indigo-700 hover:text-indigo-900 transition-colors"
          >
            <Eye className="w-3.5 h-3.5" />
            {demoLabel}
          </button>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// 4. PredictCard — POE Predict-Then-Animate Intuition Box (Editorial Marginalia)
// ============================================================================
export interface PredictOption {
  id: string;
  label: string;
  correct: boolean;
  feedback: string;
}

export function PredictCard({
  prompt,
  options,
  pickedId,
  onPick,
  reveal = true,
  kicker = '先猜猜看',
}: {
  prompt: ReactNode;
  options: PredictOption[];
  pickedId: string | null;
  onPick: (opt: PredictOption) => void;
  reveal?: boolean;
  kicker?: string;
}) {
  const chosen = options.find((o) => o.id === pickedId);

  return (
    <div className="my-4 rounded-r-xl border-l-[3px] border-indigo-400 bg-[#f4f1e8]/80 px-4 py-3.5 space-y-3">
      {kicker && (
        <div className="text-[11px] font-bold tracking-[0.12em] text-indigo-600/90">
          {kicker}
        </div>
      )}
      <div className="text-[15px] leading-relaxed font-semibold text-[#242933]">{prompt}</div>

      <div className="flex flex-wrap gap-2">
        {options.map((opt) => {
          const isPicked = pickedId === opt.id;
          const isRevealCorrect = reveal && Boolean(pickedId) && opt.correct;
          return (
            <button
              key={opt.id}
              type="button"
              disabled={Boolean(pickedId)}
              onClick={() => onPick(opt)}
              className={`px-3 py-1.5 rounded-full text-[13px] font-bold border transition-colors ${
                isRevealCorrect
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                  : isPicked
                    ? reveal
                      ? 'bg-amber-100 text-amber-900 border-amber-300'
                      : 'bg-indigo-100 text-indigo-900 border-indigo-400'
                    : pickedId
                      ? 'bg-white/40 text-stone-400 border-stone-200/70'
                      : 'bg-[#fffefb] text-stone-700 border-stone-300/80 hover:border-indigo-500 hover:text-indigo-700 cursor-pointer'
              }`}
            >
              {isRevealCorrect && <Check className="w-3.5 h-3.5 inline mr-1 -mt-0.5" />}
              {opt.label}
            </button>
          );
        })}
      </div>

      {chosen && !reveal && <p className="text-[13px] leading-relaxed pt-0.5 text-indigo-800" role="status">已記下預測。觀察圖中的變化，再核對想法。</p>}
      {chosen && reveal && (
        <div
          className={`text-[13px] leading-relaxed pt-0.5 animate-book-reveal ${
            chosen.correct ? 'text-emerald-800' : 'text-amber-900'
          }`}
        >
          <b>{chosen.correct ? '和觀察結果一致。' : '和原先的預測不同。'}</b>
          {chosen.feedback}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 5. DragMatch — Tactile Drag-and-Drop + Tap-to-Place with Discreet "?" Help
// ============================================================================
export interface MatchToken {
  id: string;
  label: ReactNode;
}

export interface MatchSlot {
  id: string;
  expectedTokenId: string;
  prefix?: ReactNode;
  suffix?: ReactNode;
  description?: ReactNode;
  wrongHint: ReactNode;
}

export function DragMatch({
  instruction,
  tokens,
  slots,
  placed,
  onPlace,
  onWrong,
  onAutoFill,
  hint,
  layout = 'rows',
}: {
  instruction: ReactNode;
  tokens: MatchToken[];
  slots: MatchSlot[];
  placed: Record<string, string>;
  onPlace: (slotId: string, tokenId: string) => void;
  onWrong?: (hint: ReactNode) => void;
  onAutoFill?: () => void;
  hint?: ReactNode;
  layout?: 'rows' | 'inline';
}) {
  const [selectedTokenId, setSelectedTokenId] = useState<string | null>(null);
  const [dragOverSlot, setDragOverSlot] = useState<string | null>(null);
  const [shakeSlot, setShakeSlot] = useState<string | null>(null);
  const [diagMsg, setDiagMsg] = useState<ReactNode>(null);
  const [showHelp, setShowHelp] = useState(false);

  const usedTokenIds = new Set(Object.values(placed));
  const availableTokens = tokens.filter((t) => !usedTokenIds.has(t.id));
  const allSolved = slots.every((s) => placed[s.id] === s.expectedTokenId);

  const tryPlace = (slot: MatchSlot, tokenId: string) => {
    if (placed[slot.id]) return;
    if (slot.expectedTokenId === tokenId) {
      setSelectedTokenId(null);
      setDiagMsg(null);
      setShowHelp(false);
      onPlace(slot.id, tokenId);
    } else {
      setShakeSlot(slot.id);
      setDiagMsg(slot.wrongHint);
      onWrong?.(slot.wrongHint);
      window.setTimeout(() => setShakeSlot(null), 340);
    }
  };

  return (
    <div className="my-4 rounded-2xl bg-[#f4f1e8]/75 border border-stone-200/80 px-4 sm:px-5 py-4 space-y-3.5">
      <div className="flex items-start justify-between gap-2">
        <div className="text-[13.5px] font-semibold text-stone-700 leading-snug">{instruction}</div>
        {!allSolved && (hint || onAutoFill) && (
          <button
            type="button"
            onClick={() => setShowHelp((v) => !v)}
            title="需要提示？"
            aria-label="需要提示？"
            className={`shrink-0 w-5 h-5 rounded-full inline-flex items-center justify-center transition-colors ${
              showHelp
                ? 'bg-indigo-600 text-white'
                : 'text-stone-400 hover:text-indigo-700 hover:bg-stone-200/70'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {!allSolved && (
        <div className="flex items-center flex-wrap gap-2">
          {availableTokens.map((tok) => {
            const isSel = selectedTokenId === tok.id;
            return (
              <button
                key={tok.id}
                type="button"
                draggable
                onDragStart={(e) => {
                  e.dataTransfer.setData('text/plain', tok.id);
                  setSelectedTokenId(tok.id);
                }}
                onClick={() => setSelectedTokenId(isSel ? null : tok.id)}
                className={`px-3 py-1.5 rounded-xl border text-[14.5px] font-bold transition-all cursor-grab active:cursor-grabbing select-none ${
                  isSel
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-md -translate-y-0.5'
                    : 'bg-[#fffefb] text-stone-800 border-stone-300/90 hover:border-indigo-400 hover:-translate-y-0.5 shadow-sm'
                }`}
              >
                {tok.label}
              </button>
            );
          })}
        </div>
      )}

      {layout === 'rows' ? (
        <div className="space-y-2">
          {slots.map((slot) => {
            const tokId = placed[slot.id];
            const placedTok = tokens.find((t) => t.id === tokId);
            const isOver = dragOverSlot === slot.id;
            const isShaking = shakeSlot === slot.id;
            return (
              <div
                key={slot.id}
                onDragOver={(e) => {
                  e.preventDefault();
                  if (!tokId) setDragOverSlot(slot.id);
                }}
                onDragLeave={() => setDragOverSlot(null)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragOverSlot(null);
                  const tid = e.dataTransfer.getData('text/plain') || selectedTokenId;
                  if (tid) tryPlace(slot, tid);
                }}
                onClick={() => {
                  if (!tokId && selectedTokenId) tryPlace(slot, selectedTokenId);
                }}
                className={`flex items-center justify-between gap-3 flex-wrap rounded-xl px-3.5 py-2.5 border transition-all ${
                  placedTok
                    ? 'bg-emerald-50/75 border-emerald-300/80'
                    : isShaking
                      ? 'bg-rose-50 border-rose-300 animate-gentle-shake'
                      : isOver || selectedTokenId
                        ? 'bg-indigo-50/60 border-indigo-400 border-dashed cursor-pointer'
                        : 'bg-[#fffefb]/80 border-stone-200/90'
                }`}
              >
                <span className="text-[13.5px] text-stone-700 font-medium flex-1 min-w-[170px]">
                  {slot.description}
                </span>
                <div
                  className={`min-w-[118px] h-8 px-2.5 rounded-lg flex items-center justify-center text-[14px] font-bold transition-all ${
                    placedTok
                      ? 'bg-emerald-100/90 text-emerald-900 animate-pop-solved'
                      : 'border border-dashed border-stone-300 text-stone-400 text-xs bg-stone-50/70'
                  }`}
                >
                  {placedTok ? (
                    <span className="inline-flex items-center gap-1">
                      {placedTok.label}
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    </span>
                  ) : selectedTokenId ? (
                    '點此放入'
                  ) : (
                    '拖曳或點放'
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="flex items-center justify-center flex-wrap gap-2 py-1.5 text-lg font-semibold text-stone-900">
          {slots.map((slot) => {
            const tokId = placed[slot.id];
            const placedTok = tokens.find((t) => t.id === tokId);
            const isOver = dragOverSlot === slot.id;
            const isShaking = shakeSlot === slot.id;
            return (
              <span key={slot.id} className="inline-flex items-center gap-1.5">
                {slot.prefix}
                <span
                  role="button"
                  tabIndex={0}
                  onDragOver={(e) => {
                    e.preventDefault();
                    if (!tokId) setDragOverSlot(slot.id);
                  }}
                  onDragLeave={() => setDragOverSlot(null)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragOverSlot(null);
                    const tid = e.dataTransfer.getData('text/plain') || selectedTokenId;
                    if (tid) tryPlace(slot, tid);
                  }}
                  onClick={() => {
                    if (!tokId && selectedTokenId) tryPlace(slot, selectedTokenId);
                  }}
                  className={`inline-flex items-center justify-center min-w-[50px] h-8 px-2 rounded-lg border-2 text-[15px] font-bold transition-all ${
                    placedTok
                      ? 'bg-emerald-100/90 border-emerald-400 text-emerald-900 animate-pop-solved'
                      : isShaking
                        ? 'bg-rose-50 border-rose-400 text-rose-700 animate-gentle-shake'
                        : isOver || selectedTokenId
                          ? 'bg-indigo-50 border-indigo-400 border-dashed text-indigo-700 cursor-pointer'
                          : 'bg-[#fffefb] border-stone-300 border-dashed text-stone-400 text-xs'
                  }`}
                >
                  {placedTok ? placedTok.label : '?'}
                </span>
                {slot.suffix}
              </span>
            );
          })}
        </div>
      )}

      {!allSolved && diagMsg && (
        <div className="text-[12.5px] leading-relaxed text-amber-900 bg-amber-50/85 border-l-2 border-amber-400 px-3 py-1.5 rounded-r-lg animate-book-reveal">
          {diagMsg}
        </div>
      )}

      {!allSolved && showHelp && (
        <div className="pt-2 border-t border-stone-200/80 text-[12.5px] leading-relaxed text-stone-600 flex items-center justify-between flex-wrap gap-2 animate-book-reveal">
          <span className="flex-1 min-w-[180px]">{hint}</span>
          {onAutoFill && (
            <button
              type="button"
              onClick={() => {
                setShowHelp(false);
                setDiagMsg(null);
                onAutoFill();
              }}
              className="inline-flex items-center gap-1 text-[12px] font-bold text-indigo-700 hover:text-indigo-900 shrink-0"
            >
              <Eye className="w-3.5 h-3.5" />
              自動完成配對
            </button>
          )}
        </div>
      )}
    </div>
  );
}
