import { useState } from 'react';
import { Eye, Sparkles, X } from 'lucide-react';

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
 * Authentic Mathigon Floating Bottom-Right Fox Mascot Tutor (Screenshots 6 & 7!).
 * - Zero external assets: crisp custom geometric SVG Fox in vibrant blue teardrop badge.
 * - Pops cheerful emerald feedback bubbles on correct answers & warm magenta hints on mistakes.
 * - Clicking the Fox anytime opens a friendly single-point Tutor drawer for the active step!
 */
export function FoxTutor({
  toast,
  activeHelp,
}: {
  toast: TutorToast | null;
  activeHelp?: ActiveStepHelp | null;
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  const bubbleTone =
    toast?.tone === 'good'
      ? 'bg-[#19992e] text-white shadow-emerald-950/20'
      : toast?.tone === 'try'
        ? 'bg-[#cc0e5e] text-white shadow-rose-950/20'
        : 'bg-[#1e222e] text-stone-100 shadow-stone-950/25';

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2.5 pointer-events-none">
      {/* On-demand Fox Tutor Hint Drawer */}
      {drawerOpen && activeHelp && (
        <div className="pointer-events-auto w-[272px] sm:w-[300px] rounded-2xl rounded-br-sm bg-[#1e222e] text-stone-100 shadow-2xl shadow-stone-950/35 p-4 text-left animate-book-reveal">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wide text-amber-300">
              <Sparkles className="w-3.5 h-3.5" />
              小狐狸伴學導師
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
          <p className="text-[13px] leading-relaxed text-stone-200">{activeHelp.hint}</p>
          {activeHelp.onDemo && (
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
        </div>
      )}

      {/* Reactive Emotional Toast Bubble (like Mathigon's "Nice! ✌️" & "Try again!") */}
      {toast && !drawerOpen && (
        <div
          key={toast.id}
          className={`pointer-events-auto max-w-[260px] sm:max-w-[300px] px-4 py-2 rounded-2xl rounded-tr-sm text-[13.5px] font-bold leading-snug shadow-lg animate-book-reveal ${bubbleTone}`}
        >
          {toast.text}
        </div>
      )}

      {/* Adorable Geometric Fox Mascot Button */}
      <button
        type="button"
        onClick={() => setDrawerOpen((v) => !v)}
        title="點我找小狐狸要提示或看示範"
        aria-label="小狐狸導師"
        className="pointer-events-auto group relative w-13 h-13 sm:w-14 sm:h-14 rounded-full rounded-br-[8px] bg-[#0f82f2] hover:bg-[#0b73db] shadow-lg shadow-sky-900/25 flex items-center justify-center transition-transform hover:scale-105 active:scale-95 cursor-pointer"
      >
        <svg viewBox="0 0 64 64" className="w-10 h-10 sm:w-11 sm:h-11 block" aria-hidden="true">
          {/* Left & Right Fox Ears */}
          <polygon points="14,12 27,22 15,34" fill="#ea580c" />
          <polygon points="16.5,16 24,22 17,29" fill="#fed7aa" />
          <polygon points="50,12 37,22 49,34" fill="#ea580c" />
          <polygon points="47.5,16 40,22 47,29" fill="#fed7aa" />
          {/* Fox Head */}
          <polygon points="14,29 32,18 50,29 46,45 32,54 18,45" fill="#f97316" />
          {/* Cream Cheeks */}
          <polygon points="14,29 25,39 32,54 18,45" fill="#fff7ed" />
          <polygon points="50,29 39,39 32,54 46,45" fill="#fff7ed" />
          {/* Eyes */}
          <circle cx="24.5" cy="36" r="2.6" fill="#1e293b" />
          <circle cx="39.5" cy="36" r="2.6" fill="#1e293b" />
          <circle cx="25.3" cy="35.1" r="0.8" fill="#ffffff" />
          <circle cx="40.3" cy="35.1" r="0.8" fill="#ffffff" />
          {/* Nose */}
          <polygon points="29,48 35,48 32,52.5" fill="#1e293b" />
        </svg>
      </button>
    </div>
  );
}
