import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Check, Eye, HelpCircle, X } from 'lucide-react';

// ============================================================================
// 1. InlineDropdown — Authentic Mathigon "???" Hover/Tap Inline Menu (<x-blank-mc>)
// Pure inline baseline lock + Portal z-[999] so sticky figures never overlap!
// ============================================================================
export interface InlineDropdownOption {
  value: string;
  label: ReactNode;
  wrongHint?: ReactNode;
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
  onWrong?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [wrongSet, setWrongSet] = useState<Set<string>>(new Set());
  const [lastWrongHint, setLastWrongHint] = useState<ReactNode>(null);
  const [coords, setCoords] = useState<{ left: number; top: number }>({ left: 0, top: 0 });
  const triggerRef = useRef<HTMLSpanElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<number | null>(null);
  const hoverOpenedAt = useRef<number>(0);

  const updatePos = () => {
    const rect = triggerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const menuW = 216;
    const center = rect.left + rect.width / 2;
    const clampedLeft = Math.max(12, Math.min(window.innerWidth - menuW - 12, center - menuW / 2));
    setCoords({ left: clampedLeft, top: rect.bottom + 7 });
  };

  useEffect(() => {
    if (!open) return;
    const onDocDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (triggerRef.current?.contains(t) || menuRef.current?.contains(t)) return;
      setOpen(false);
    };
    const onScroll = () => setOpen(false);
    document.addEventListener('pointerdown', onDocDown);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      document.removeEventListener('pointerdown', onDocDown);
      window.removeEventListener('scroll', onScroll);
    };
  }, [open]);

  const solvedOpt = options.find((o) => o.value === answer);

  if (solved) {
    return (
      <span className="inline-pill-base px-1.5 py-[1px] rounded-[4px] bg-emerald-100/75 text-emerald-900 font-semibold animate-pop-solved">
        {solvedOpt?.label ?? answer}
      </span>
    );
  }

  const handleOpen = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    updatePos();
    if (!open) hoverOpenedAt.current = performance.now();
    setOpen(true);
  };

  const handleCloseSoon = () => {
    closeTimer.current = window.setTimeout(() => setOpen(false), 180);
  };

  return (
    <>
      <span
        ref={triggerRef}
        role="button"
        tabIndex={0}
        aria-haspopup="listbox"
        aria-expanded={open}
        onMouseEnter={handleOpen}
        onMouseLeave={handleCloseSoon}
        onClick={() => {
          updatePos();
          if (open && performance.now() - hoverOpenedAt.current < 450) return;
          setOpen((v) => !v);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            updatePos();
            setOpen((v) => !v);
          }
        }}
        className={`inline-pill-base whitespace-nowrap px-2 py-[1px] rounded-[4px] font-bold tracking-[0.14em] cursor-pointer select-none transition-colors ${
          open
            ? 'bg-indigo-600 text-white'
            : 'bg-indigo-100/85 text-indigo-700 hover:bg-indigo-200/85'
        }`}
      >
        ???
      </span>

      {open &&
        createPortal(
          <div
            ref={menuRef}
            role="listbox"
            onMouseEnter={handleOpen}
            onMouseLeave={handleCloseSoon}
            style={{
              position: 'fixed',
              left: `${coords.left}px`,
              top: `${coords.top}px`,
              minWidth: '204px',
              maxWidth: '256px',
            }}
            className="z-[999] rounded-xl bg-[#1e222e] text-stone-100 shadow-2xl shadow-stone-950/35 p-1.5 text-left"
          >
            <div className="flex flex-col gap-0.5">
              {options.map((opt) => {
                const isEliminated = wrongSet.has(opt.value);
                return (
                  <button
                    key={opt.value}
                    type="button"
                    disabled={isEliminated}
                    onClick={() => {
                      if (opt.value === answer) {
                        setOpen(false);
                        onSolved();
                      } else {
                        setWrongSet((prev) => new Set(prev).add(opt.value));
                        setLastWrongHint(opt.wrongHint ?? '再想一下喔！');
                        onWrong?.();
                      }
                    }}
                    className={`w-full text-left px-3 py-1.5 rounded-lg text-[13.5px] font-semibold flex items-center gap-2 transition-colors ${
                      isEliminated
                        ? 'text-stone-500 line-through cursor-default'
                        : 'text-stone-100 hover:bg-indigo-500/30 hover:text-white cursor-pointer'
                    }`}
                  >
                    {isEliminated ? (
                      <X className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                    ) : (
                      <span className="w-3.5 h-3.5 rounded-full border border-white/25 shrink-0" />
                    )}
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>

            {lastWrongHint && (
              <div className="mt-1.5 pt-1.5 border-t border-white/10 px-2.5 pb-1 text-[11.5px] leading-snug text-amber-300/95 font-normal">
                {lastWrongHint}
              </div>
            )}
          </div>,
          document.body
        )}
    </>
  );
}

// ============================================================================
// 2. FigureHelpController — Zero-Clutter On-Demand "?" Corner Help for Figures!
// Renders ONLY a tiny quiet "?" icon beside the caption; unfolds progressive
// hints, triggers canvas visual reticle, and offers smooth Auto-Demo on demand.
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
// 3. PredictCard — POE Predict-Then-Animate Intuition Box (Editorial Marginalia)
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
}: {
  prompt: ReactNode;
  options: PredictOption[];
  pickedId: string | null;
  onPick: (opt: PredictOption) => void;
}) {
  const chosen = options.find((o) => o.id === pickedId);

  return (
    <div className="my-4 rounded-r-xl border-l-[3px] border-indigo-400 bg-[#f4f1e8]/80 px-4 py-3.5 space-y-3">
      <div className="text-[11px] font-bold tracking-[0.12em] text-indigo-600/90">
        直覺預測 · 選完看右圖動畫驗證
      </div>
      <div className="text-[15px] leading-relaxed font-semibold text-[#242933]">{prompt}</div>

      <div className="flex flex-wrap gap-2">
        {options.map((opt) => {
          const isPicked = pickedId === opt.id;
          const isRevealCorrect = Boolean(pickedId) && opt.correct;
          return (
            <button
              key={opt.id}
              type="button"
              disabled={Boolean(pickedId)}
              onClick={() => onPick(opt)}
              className={`px-3 py-1.5 rounded-full text-[13px] font-bold border transition-all ${
                isRevealCorrect
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                  : isPicked
                    ? 'bg-amber-100 text-amber-900 border-amber-300'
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

      {chosen && (
        <div
          className={`text-[13px] leading-relaxed pt-0.5 animate-book-reveal ${
            chosen.correct ? 'text-emerald-800' : 'text-amber-900'
          }`}
        >
          <b>{chosen.correct ? '直覺超準！' : '很棒的猜想！看圖形剛剛的平移動畫：'}</b>
          {chosen.feedback}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 4. DragMatch — Tactile Drag-and-Drop + Tap-to-Place with Discreet "?" Help!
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

      {/* Draggable / Tappable Token Bank */}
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

      {/* Target Slots */}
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

      {/* Compact inline diagnostic or on-demand help */}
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
