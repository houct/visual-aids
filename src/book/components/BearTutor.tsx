import { useContext, useState } from 'react';
import { Eye, KeyRound, Sparkles, X } from 'lucide-react';
import { AnswerContext } from './TextbookLayout';
import { MathText } from '../../components/MathText';

export interface TutorToast {
  id: number;
  tone: 'good' | 'try' | 'info';
  text: string;
}

export interface ActiveStepHelp {
  hint: string;
  demoLabel?: string;
  onDemo?: () => void;
}

/**
 * Formosan Black Bear (台灣黑熊) Companion Tutor — Taiwan's Signature Mathigon Mascot!
 * - Pure original vector SVG (zero external images): round black bear ears, honey-cream muzzle,
 *   lively eyes, and the unmistakable snow-white V-shaped chest crescent!
 * - Pops joyful emerald feedback on right answers & warm magenta micro-hints on mistakes.
 * - Clicking the Bear anytime opens a calm on-demand hint & auto-demo drawer for the active step.
 */
export function BearTutor({
  toast,
  activeHelp,
}: {
  toast: TutorToast | null;
  activeHelp?: ActiveStepHelp | null;
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const {reveal}=useContext(AnswerContext);

  const bubbleTone =
    toast?.tone === 'good'
      ? 'bg-[#19992e] text-white shadow-emerald-950/20'
      : toast?.tone === 'try'
        ? 'bg-[#cc0e5e] text-white shadow-rose-950/20'
        : 'bg-[#1e222e] text-stone-100 shadow-stone-950/25';

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2.5 pointer-events-none">
      {/* On-demand Bear Tutor Hint Drawer */}
      {drawerOpen && (activeHelp || reveal) && (
        <div className="pointer-events-auto w-[272px] sm:w-[300px] rounded-2xl rounded-br-sm bg-[#1e222e] text-stone-100 shadow-2xl shadow-stone-950/35 p-4 text-left animate-book-reveal">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wide text-amber-300">
              <Sparkles className="w-3.5 h-3.5" />
              台灣黑熊伴學導師
            </span>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              aria-label="關閉導師提示"
              className="p-0.5 rounded-full text-stone-400 hover:text-white transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          {activeHelp && <p className="text-[13px] leading-relaxed text-stone-200">
            <MathText text={activeHelp.hint} />
          </p>}
          {activeHelp?.onDemo && (
            <button
              type="button"
              onClick={() => {
                setDrawerOpen(false);
                activeHelp.onDemo?.();
              }}
              className="mt-3 w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0f82f2] hover:bg-[#0b73db] text-white text-xs font-bold transition-colors"
            >
              <Eye className="w-3.5 h-3.5" />
              {activeHelp.demoLabel || '幫我示範這一步'}
            </button>
          )}
          {reveal && <button type="button" title="自動填入解答"
            onClick={()=>{setDrawerOpen(false);reveal();}}
            className="mt-3 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-white/10 hover:bg-white/20 p-2 text-sm font-semibold">
            <KeyRound size={15}/>填入這一格的解答
          </button>}
        </div>
      )}

      {/* Reactive Emotional Toast Bubble */}
      {toast && !drawerOpen && (
        <div
          key={toast.id}
          className={`pointer-events-auto max-w-[260px] sm:max-w-[300px] px-4 py-2 rounded-2xl rounded-tr-sm text-[13.5px] font-bold leading-snug shadow-lg animate-book-reveal ${bubbleTone}`}
        >
          <MathText text={toast.text} />
        </div>
      )}

      {/* Original Geometric Formosan Black Bear (台灣黑熊) Mascot Button */}
      <button
        type="button"
        onClick={() => setDrawerOpen((v) => !v)}
        title="點我找台灣黑熊導師要提示或看示範"
        aria-label="台灣黑熊導師"
        className="pointer-events-auto group relative w-14 h-14 rounded-full rounded-br-[8px] bg-[#0f82f2] hover:bg-[#0b73db] shadow-lg shadow-sky-900/25 flex items-center justify-center overflow-hidden transition-transform hover:scale-105 active:scale-95 cursor-pointer"
      >
        <svg viewBox="0 0 64 64" className="w-13 h-13 block" aria-hidden="true">
          {/* Round Black Bear Ears */}
          <circle cx="17" cy="18" r="7.5" fill="#18181b" />
          <circle cx="17.5" cy="18.5" r="3.6" fill="#52525b" />
          <circle cx="47" cy="18" r="7.5" fill="#18181b" />
          <circle cx="46.5" cy="18.5" r="3.6" fill="#52525b" />

          {/* Broad Chest & Shoulders (clipped gracefully by circular badge) */}
          <path d="M 10,64 C 11,48 20,42 32,42 C 44,42 53,48 54,64 Z" fill="#18181b" />

          {/* Iconic Snow-White V-Shaped Crescent on Chest (台灣黑熊經典雪白 V 字領毛!) */}
          <path
            d="M 21.5,50.5 L 32,59 L 42.5,50.5"
            fill="none"
            stroke="#ffffff"
            strokeWidth="4.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Bear Head */}
          <ellipse cx="32" cy="30.5" rx="18" ry="15.5" fill="#1f2026" />

          {/* Warm Cream Muzzle */}
          <ellipse cx="32" cy="36.2" rx="8.4" ry="6.2" fill="#fef3c7" />
          {/* Cute Dark Nose + Gentle Smile */}
          <ellipse cx="32" cy="33.5" rx="3.5" ry="2.4" fill="#18181b" />
          <path
            d="M 29.2,37.8 Q 32,40.2 34.8,37.8"
            fill="none"
            stroke="#18181b"
            strokeWidth="1.6"
            strokeLinecap="round"
          />

          {/* Lively Eyes with Bright Catchlights */}
          <circle cx="24.2" cy="28" r="2.6" fill="#ffffff" />
          <circle cx="24.5" cy="28" r="1.45" fill="#18181b" />
          <circle cx="25.2" cy="27.2" r="0.65" fill="#ffffff" />

          <circle cx="39.8" cy="28" r="2.6" fill="#ffffff" />
          <circle cx="39.5" cy="28" r="1.45" fill="#18181b" />
          <circle cx="40.2" cy="27.2" r="0.65" fill="#ffffff" />

          {/* Subtle Warm Cheek Blushes */}
          <ellipse cx="19" cy="33" rx="2.6" ry="1.4" fill="#fb7185" fillOpacity="0.4" />
          <ellipse cx="45" cy="33" rx="2.6" ry="1.4" fill="#fb7185" fillOpacity="0.4" />
        </svg>
      </button>
    </div>
  );
}
