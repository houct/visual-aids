import { useState, type ReactNode } from 'react';
import { Check, Eye, Lightbulb, Sparkles } from 'lucide-react';

// ============================================================================
// 1. Mathigon 3-Tier Anti-Stuck Tutor (0% Deadlock Safety Net!)
// ============================================================================
export interface HintTutorProps {
  /** Tier 1 (direction) & Tier 2 (concrete step / triggers visual guide on figure) */
  hints: [ReactNode, ReactNode];
  /** Number of wrong attempts — gently draws attention to the Tutor lamp after >= 1 */
  attempts?: number;
  /** Latest immediate diagnostic feedback from wrong input/click */
  diagnostic?: ReactNode;
  /** Hides the tutor once solved (or displays brief solution note if solved via demo) */
  solved: boolean;
  /** Optional callback invoked at Tier 2 so the inline SVG highlights a glowing target */
  onVisualHint?: () => void;
  /** Tier 3 graceful escape hatch: runs live figure auto-demo or fills answer & unlocks */
  onAutoDemo: () => void;
  demoLabel?: string;
  /** Compact inline layout (great under figures or equations) */
  align?: 'left' | 'center';
}

export function HintTutor({
  hints,
  attempts = 0,
  diagnostic,
  solved,
  onVisualHint,
  onAutoDemo,
  demoLabel = '看示範並繼續',
  align = 'left',
}: HintTutorProps) {
  const [tier, setTier] = useState<0 | 1 | 2>(0);

  if (solved) return null;

  const canShowDemo = tier >= 2 || attempts >= 2;
  const alignCls = align === 'center' ? 'items-center' : 'items-start';

  const handleNextHint = () => {
    if (tier === 0) {
      setTier(1);
    } else if (tier === 1) {
      setTier(2);
      onVisualHint?.();
    }
  };

  return (
    <div className={`mt-2.5 flex flex-col gap-2 ${alignCls}`}>
      {/* Immediate Tier-1 Diagnostic Whisper (from wrong answer) */}
      {diagnostic && (
        <div className="text-left text-[13px] leading-relaxed text-amber-900 bg-amber-50/85 border-l-2 border-amber-400 px-3 py-1.5 rounded-r-lg max-w-[600px] animate-book-reveal">
          {diagnostic}
        </div>
      )}

      {/* Progressive Hint Bubbles */}
      {tier >= 1 && (
        <div className="text-left text-[13px] leading-relaxed text-stone-700 bg-[#f4f1e8] border border-stone-200/80 px-3.5 py-2.5 rounded-xl max-w-[600px] space-y-1.5 animate-book-reveal">
          <div className="flex items-start gap-2">
            <Lightbulb className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
            <span>
              <b className="text-stone-800 mr-1">思路提示：</b>
              {hints[0]}
            </span>
          </div>
          {tier >= 2 && (
            <div className="flex items-start gap-2 pt-1.5 border-t border-stone-200/70 text-indigo-900">
              <Sparkles className="w-3.5 h-3.5 text-indigo-600 shrink-0 mt-0.5" />
              <span>
                <b className="mr-1">關鍵一步：</b>
                {hints[1]}
              </span>
            </div>
          )}
        </div>
      )}

      {/* Calm, discreet Tutor action bar */}
      <div className="flex items-center flex-wrap gap-2">
        {tier < 2 && (
          <button
            type="button"
            onClick={handleNextHint}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[12px] font-semibold transition-all ${
              attempts > 0 && tier === 0
                ? 'bg-amber-100/90 text-amber-900 border border-amber-300/80 hover:bg-amber-200/70'
                : 'text-stone-500 hover:text-stone-800 hover:bg-stone-200/60'
            }`}
          >
            <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
            <span>{tier === 0 ? '需要提示？' : '再多一點提示（標示圖上位置）'}</span>
          </button>
        )}

        {canShowDemo && (
          <button
            type="button"
            onClick={onAutoDemo}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] font-semibold bg-stone-200/75 hover:bg-indigo-100 text-stone-700 hover:text-indigo-800 transition-colors animate-book-reveal"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>{demoLabel}</span>
          </button>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// 2. InlinePicker — Zero-Typing Inline Word/Chip Switcher Embedded in Prose!
// ============================================================================
export interface InlinePickerOption {
  value: string;
  label: ReactNode;
  wrongHint?: ReactNode;
}

export function InlinePicker({
  options,
  answer,
  solved,
  onSolved,
  onWrong,
}: {
  options: InlinePickerOption[];
  answer: string;
  solved: boolean;
  onSolved: () => void;
  onWrong?: (hint?: ReactNode) => void;
}) {
  const [wrongVal, setWrongVal] = useState<string | null>(null);
  const solvedOpt = options.find((o) => o.value === answer);

  if (solved) {
    return (
      <span className="inline-flex items-center gap-1 mx-0.5 px-2 py-[1px] rounded-md bg-emerald-100/85 text-emerald-800 font-bold align-baseline animate-pop-solved">
        {solvedOpt?.label ?? answer}
        <Check className="w-3.5 h-3.5 text-emerald-600 inline shrink-0" />
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 mx-1 px-1 py-0.5 rounded-lg bg-stone-200/65 border border-stone-300/70 align-middle">
      {options.map((opt) => {
        const isWrong = wrongVal === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => {
              if (opt.value === answer) {
                setWrongVal(null);
                onSolved();
              } else {
                setWrongVal(opt.value);
                onWrong?.(opt.wrongHint);
                window.setTimeout(() => setWrongVal(null), 550);
              }
            }}
            className={`px-2 py-0.5 rounded-md text-[13.5px] font-bold transition-all cursor-pointer ${
              isWrong
                ? 'bg-rose-100 text-rose-700 animate-gentle-shake'
                : 'bg-[#fffefb] text-stone-700 hover:bg-indigo-600 hover:text-white shadow-[0_1px_1px_rgba(0,0,0,0.06)]'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </span>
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
    <div className="my-5 rounded-r-xl border-l-[3px] border-indigo-400 bg-[#f4f1e8]/80 px-4 sm:px-5 py-4 space-y-3">
      <div className="text-[11px] font-bold tracking-[0.12em] text-indigo-600/90">
        直覺預測 · 先猜再看動畫驗證
      </div>
      <div className="text-[15.5px] leading-relaxed font-semibold text-[#242933]">{prompt}</div>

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
              className={`px-3.5 py-1.5 rounded-full text-[13.5px] font-bold border transition-all ${
                isRevealCorrect
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                  : isPicked
                    ? 'bg-amber-100 text-amber-900 border-amber-300'
                    : pickedId
                      ? 'bg-white/40 text-stone-400 border-stone-200/70'
                      : 'bg-[#fffefb] text-stone-700 border-stone-300/80 hover:border-indigo-500 hover:text-indigo-700 hover:-translate-y-0.5 cursor-pointer'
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
          className={`text-[13.5px] leading-relaxed pt-1 animate-book-reveal ${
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
// 4. DragMatch — Accessible Drag-and-Drop + Tap-to-Place Math Token Matcher!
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
  layout = 'rows',
}: {
  instruction: ReactNode;
  tokens: MatchToken[];
  slots: MatchSlot[];
  /** Map of slotId -> placed tokenId */
  placed: Record<string, string>;
  onPlace: (slotId: string, tokenId: string) => void;
  onWrong?: (hint: ReactNode) => void;
  layout?: 'rows' | 'inline';
}) {
  const [selectedTokenId, setSelectedTokenId] = useState<string | null>(null);
  const [dragOverSlot, setDragOverSlot] = useState<string | null>(null);
  const [shakeSlot, setShakeSlot] = useState<string | null>(null);

  const usedTokenIds = new Set(Object.values(placed));
  const availableTokens = tokens.filter((t) => !usedTokenIds.has(t.id));
  const allSolved = slots.every((s) => placed[s.id] === s.expectedTokenId);

  const tryPlace = (slot: MatchSlot, tokenId: string) => {
    if (placed[slot.id]) return;
    if (slot.expectedTokenId === tokenId) {
      setSelectedTokenId(null);
      onPlace(slot.id, tokenId);
    } else {
      setShakeSlot(slot.id);
      onWrong?.(slot.wrongHint);
      window.setTimeout(() => setShakeSlot(null), 350);
    }
  };

  return (
    <div className="my-5 rounded-2xl bg-[#f4f1e8]/75 border border-stone-200/80 px-4 sm:px-5 py-4 space-y-4">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="text-[13.5px] font-semibold text-stone-700">{instruction}</div>
        {!allSolved && (
          <span className="text-[11.5px] text-stone-400">可拖曳卡片，或先點卡片再點槽位</span>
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
                className={`px-3.5 py-1.5 rounded-xl border text-[15px] font-bold transition-all cursor-grab active:cursor-grabbing select-none ${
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
        <div className="space-y-2.5">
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
                <span className="text-[14px] text-stone-700 font-medium flex-1 min-w-[180px]">
                  {slot.description}
                </span>
                <div
                  className={`min-w-[126px] h-9 px-3 rounded-lg flex items-center justify-center text-[14.5px] font-bold transition-all ${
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
                    '拖曳至此'
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="flex items-center justify-center flex-wrap gap-2 py-2 text-lg sm:text-xl font-semibold text-stone-900">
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
                  className={`inline-flex items-center justify-center min-w-[54px] h-9 px-2.5 rounded-lg border-2 text-base font-bold transition-all ${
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
    </div>
  );
}
