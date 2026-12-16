import { useCallback, useRef, useState, type ReactNode } from 'react';
import { ArrowRight, BookOpenCheck, Check, Wrench } from 'lucide-react';
import { useAdvanceWhen, useLessonSession } from '../components/useLessonSession';
import { lessonProgress } from '../progress';
import type { BookChapterMeta, BookLessonMeta } from '../../data/books';
import {
  ContinueButton,
  EditorialRow,
  FramelessFigure,
  StepReveal,
  SubReveal,
  TextbookLayout,
} from '../components/TextbookLayout';
import { CrossPill } from '../components/CrossPill';
import {
  InlineDropdown,
  InlineScrubber,
  PredictCard,
  type PredictOption,
} from '../components/Interactions';
import { InlineBlank } from '../components/InlineBlank';
import { InlineMathPad } from '../components/InlineMathPad';
import { EqBlock, Frac, Tex } from '../components/MathFormula';
import { Term } from '../components/Term';
import { BearTutor, type ActiveStepHelp, type TutorToast } from '../components/BearTutor';
import {
  ExampleCard,
  PracticeCard,
  PracticeWorkArea,
  RotatePracticeMiniSvg,
  SlopeCompareMiniSvg,
  SlopeOrderPracticeSvg,
} from '../components/LessonBlocks';
import {
  CollinearStairFigure,
  RampCompareFigure,
  RotatingLineSweepFigure,
  SlopeExtremeDialFigure,
  SlopeIntroFigure,
} from '../figures/SlopeLessonFigures';

const STORAGE_KEY = 'visual-aids-book-v3:lines-and-slope-1';

interface Lesson1State {
  p1Idx: number;
  p3Idx: number;
  beat: number; // 1..12 unlocked (13 = completed)
  p1Predict: string | null;
  f1Matched: boolean;
  f4Built: boolean;
  // Interactive guided examples
  eg1Step1: boolean;
  eg1Step2: boolean;
  eg2Step1: boolean;
  eg3Step1: boolean;
  // Practice 1 (step-by-step: num -> den -> reduced)
  p1NumDone: number[];
  p1DenDone: number[];
  ex1DoneIds: number[];
  // Beat 7
  d3Horiz: boolean;
  d3Vert: boolean;
  // Practice 2
  ex2Picked: string | null;
  // Beat 9
  f2Collinear: boolean;
  // Practice 3 (step-by-step: m_AB -> k)
  p3SlopeDone: number[];
  ex3DoneIds: number[];
  // Beat 11 & 12
  sweepDone: boolean;
  p4Predict: string | null;
  d4ZeroTest: boolean;
  ex4Picked: string | null;
}

const INIT_STATE: Lesson1State = {
  p1Idx: 0,
  p3Idx: 0,
  beat: 1,
  p1Predict: null,
  f1Matched: false,
  f4Built: false,
  eg1Step1: false,
  eg1Step2: false,
  eg2Step1: false,
  eg3Step1: false,
  p1NumDone: [],
  p1DenDone: [],
  ex1DoneIds: [],
  d3Horiz: false,
  d3Vert: false,
  ex2Picked: null,
  f2Collinear: false,
  p3SlopeDone: [],
  ex3DoneIds: [],
  sweepDone: false,
  p4Predict: null,
  d4ZeroTest: false,
  ex4Picked: null,
};

function useBookSound(enabled: boolean) {
  const ctxRef = useRef<AudioContext | null>(null);
  return useCallback(
    (kind: 'ok' | 'gentle' | 'section') => {
      if (!enabled) return;
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;
        if (!ctxRef.current) ctxRef.current = new AudioCtx();
        const ctx = ctxRef.current;
        if (ctx.state === 'suspended') ctx.resume();
        const now = ctx.currentTime;
        const notes =
          kind === 'ok' ? [523.25, 659.25] : kind === 'section' ? [523.25, 659.25, 783.99] : [260];
        notes.forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = kind === 'gentle' ? 'triangle' : 'sine';
          osc.frequency.value = freq;
          gain.gain.setValueAtTime(0.0001, now + i * 0.08);
          gain.gain.exponentialRampToValueAtTime(
            kind === 'gentle' ? 0.035 : 0.05,
            now + i * 0.08 + 0.015
          );
          gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.08 + 0.24);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + i * 0.08);
          osc.stop(now + i * 0.08 + 0.26);
        });
      } catch {
        // Ignore audio errors gracefully
      }
    },
    [enabled]
  );
}

interface StepSlopeProblem {
  id: number;
  prompt: ReactNode;
  numExpr: string; // e.g. '5 - 3'
  denExpr: string; // e.g. '5 - 1'
  numAns: string[];
  numDisplay: string;
  denAns: string[];
  denDisplay: string;
  finalAns: string[];
  finalDisplay: ReactNode;
  hint: string;
}

const PRACTICE_1_PROBLEMS: StepSlopeProblem[] = [
  {
    id: 0,
    prompt: (
      <>
        求通過 <Tex math="A(1, 3)" /> 與 <Tex math="B(5, 5)" /> 兩點的直線斜率（以 B 減 A 逐步列式並約分）：
      </>
    ),
    numExpr: '5 - 3',
    denExpr: '5 - 1',
    numAns: ['2'],
    numDisplay: '2',
    denAns: ['4'],
    denDisplay: '4',
    finalAns: ['1/2', '0.5'],
    finalDisplay: <Tex dfrac math="\frac{1}{2}" />,
    hint: '分子 Δy = 5 − 3 = 2，分母 Δx = 5 − 1 = 4，最後約分得 1/2。',
  },
  {
    id: 1,
    prompt: (
      <>
        求通過 <Tex math="A(-1, 4)" /> 與 <Tex math="B(2, -5)" /> 兩點的直線斜率（以 B 減 A 逐步列式）：
      </>
    ),
    numExpr: '-5 - 4',
    denExpr: '2 - (-1)',
    numAns: ['-9'],
    numDisplay: '−9',
    denAns: ['3'],
    denDisplay: '3',
    finalAns: ['-3'],
    finalDisplay: <Tex math="-3" />,
    hint: '分子 Δy = −5 − 4 = −9，分母 Δx = 2 − (−1) = 3，化簡得 −3。',
  },
  {
    id: 2,
    prompt: (
      <>
        求通過 <Tex math="A(2, -1)" /> 與 <Tex math="B(-1, 3)" /> 兩點的直線斜率（以 B 減 A 逐步列式）：
      </>
    ),
    numExpr: '3 - (-1)',
    denExpr: '-1 - 2',
    numAns: ['4'],
    numDisplay: '4',
    denAns: ['-3'],
    denDisplay: '−3',
    finalAns: ['-4/3', '4/-3'],
    finalDisplay: <Tex dfrac math="-\frac{4}{3}" />,
    hint: '分子 Δy = 3 − (−1) = 4，分母 Δx = −1 − 2 = −3，負號提到前面寫成 −4/3。',
  },
];

interface StepCollinearProblem {
  id: number;
  prompt: ReactNode;
  step1Tex: string;
  slopeAns: string[];
  slopeDisplay: ReactNode;
  step2Tex: string;
  kAns: string[];
  kDisplay: ReactNode;
  hintSlope: string;
  hintK: string;
}

const PRACTICE_3_PROBLEMS: StepCollinearProblem[] = [
  {
    id: 0,
    prompt: (
      <>
        已知 <Tex math="A(1, 2)" />、<Tex math="B(4, 8)" />、<Tex math="C(6, k)" /> 三點共線，先求{' '}
        <Tex math="m_{AB}" /> 再解出 <Tex math="k" />：
      </>
    ),
    step1Tex: 'm_{AB} = \\dfrac{8 - 2}{4 - 1} =',
    slopeAns: ['2'],
    slopeDisplay: <Tex math="2" />,
    step2Tex: '\\dfrac{k - 8}{6 - 4} = 2 \\;\\Longrightarrow\\; \\dfrac{k - 8}{2} = 2 \\;\\Longrightarrow\\; k =',
    kAns: ['12'],
    kDisplay: <Tex math="12" />,
    hintSlope: '由 A(1, 2) 與 B(4, 8) 得 (8 − 2)/(4 − 1) = 6/3 = 2。',
    hintK: '由 (k − 8)/2 = 2 得 k − 8 = 4，所以 k = 12。',
  },
  {
    id: 1,
    prompt: (
      <>
        已知 <Tex math="A(-1, 5)" />、<Tex math="B(2, -1)" />、<Tex math="C(4, k)" /> 三點共線，先求{' '}
        <Tex math="m_{AB}" /> 再解出 <Tex math="k" />：
      </>
    ),
    step1Tex: 'm_{AB} = \\dfrac{-1 - 5}{2 - (-1)} =',
    slopeAns: ['-2'],
    slopeDisplay: <Tex math="-2" />,
    step2Tex: '\\dfrac{k - (-1)}{4 - 2} = -2 \\;\\Longrightarrow\\; \\dfrac{k + 1}{2} = -2 \\;\\Longrightarrow\\; k =',
    kAns: ['-5'],
    kDisplay: <Tex math="-5" />,
    hintSlope: '由 A(−1, 5) 與 B(2, −1) 得 (−1 − 5)/(2 − (−1)) = −6/3 = −2。',
    hintK: '由 (k + 1)/2 = −2 得 k + 1 = −4，所以 k = −5。',
  },
  {
    id: 2,
    prompt: (
      <>
        已知 <Tex math="A(0, -1)" />、<Tex math="B(2, 2)" />、<Tex math="C(4, k)" /> 三點共線，先求{' '}
        <Tex math="m_{AB}" /> 再解出 <Tex math="k" />：
      </>
    ),
    step1Tex: 'm_{AB} = \\dfrac{2 - (-1)}{2 - 0} =',
    slopeAns: ['3/2', '1.5'],
    slopeDisplay: <Tex dfrac math="\frac{3}{2}" />,
    step2Tex: '\\dfrac{k - 2}{4 - 2} = \\dfrac{3}{2} \\;\\Longrightarrow\\; \\dfrac{k - 2}{2} = \\dfrac{3}{2} \\;\\Longrightarrow\\; k =',
    kAns: ['5'],
    kDisplay: <Tex math="5" />,
    hintSlope: '由 A(0, −1) 與 B(2, 2) 得 (2 − (−1))/(2 − 0) = 3/2。',
    hintK: '分母剛好都是 2，所以 k − 2 = 3，得 k = 5。',
  },
];

interface SlopeLesson1Props {
  chapter: BookChapterMeta;
  lesson: BookLessonMeta;
  onBack: () => void;
  onOpenAid: (slug: string) => void;
  onSelectLesson: (lessonId: string) => void;
}

export function SlopeLesson1({
  chapter,
  lesson,
  onBack,
  onOpenAid,
  onSelectLesson,
}: SlopeLesson1Props) {
  const { st, setSt, teacherExpand, toggleTeacher, resetSession, revision } = useLessonSession(STORAGE_KEY, INIT_STATE);
  const [soundOn, setSoundOn] = useState(false);

  const [hl, setHl] = useState<string | null>(null);
  const [angleDeg, setAngleDeg] = useState(35);
  const [visHint, setVisHint] = useState<Record<string, boolean>>({});
  const [demoSeq, setDemoSeq] = useState<Record<string, number>>({});
  const [toast, setToast] = useState<TutorToast | null>(null);
  const { p1Idx, p3Idx } = st;

  const toastTimer = useRef<number | null>(null);
  const chime = useBookSound(soundOn);

  const sayBear = useCallback((tone: 'good' | 'try' | 'info', msg?: string) => {
    const defaults = {
      good: ['答對了！順著這個感覺繼續往下看。', '很好，觀念越來越清晰了！'],
      try: ['再試試看，卡關隨時可以點我拿提示。'],
      info: ['觀察看看插圖上剛剛出現的變化。'],
    };
    const pool = defaults[tone];
    const text = msg ?? pool[Math.floor(Math.random() * pool.length)];
    setToast({ id: Date.now(), tone, text });
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 4400);
  }, []);

  // Reader-Owned Scroll: gently reveal next beat in place without forcing viewport scroll!
  const unlockBeat = (nextBeat: number) => {
    setSt((prev) => (prev.beat >= nextBeat ? prev : { ...prev, beat: nextBeat }));
    chime('section');
  };

  const triggerDemo = (key: string) => {
    chime('ok');
    setDemoSeq((s) => ({ ...s, [key]: (s[key] || 0) + 1 }));
  };

  const vis = (b: number) => teacherExpand || st.beat >= b;

  useAdvanceWhen(!teacherExpand && st.f1Matched && st.beat === 3, () => unlockBeat(4));

  useAdvanceWhen(!teacherExpand && st.d3Horiz && st.d3Vert && st.beat === 7, () => unlockBeat(8));

  useAdvanceWhen(!teacherExpand && st.f2Collinear && st.beat === 9, () => unlockBeat(10));

  const p1Problem = PRACTICE_1_PROBLEMS[p1Idx];
  const p1Step1Done =
    st.p1NumDone.includes(p1Problem.id) && st.p1DenDone.includes(p1Problem.id);
  const p1Solved = st.ex1DoneIds.includes(p1Problem.id);

  const p3Problem = PRACTICE_3_PROBLEMS[p3Idx];
  const p3Step1Done = st.p3SlopeDone.includes(p3Problem.id);
  const p3Solved = st.ex3DoneIds.includes(p3Problem.id);

  // Contextual BearTutor help synced to current active beat
  const activeHelp: ActiveStepHelp | null = (() => {
    if (st.beat === 1) {
      return {
        hint: '先憑直覺猜猜看：爬得比較高，就一定比較陡嗎？選完就能看到延伸比較！',
        demoLabel: '直接看公平比較',
        onDemo: () => {
          chime('ok');
          setSt((p) => ({ ...p, p1Predict: 'B', beat: Math.max(p.beat, 2) }));
        },
      };
    }
    if (st.beat === 3) {
      return {
        hint: '坡道 A 的高寬比是 2/6 = 1/3。試著把橘點拉到 (3m, 高 1m) 或 (9m, 高 3m)，不要重疊在 (6, 2) 喔！',
        demoLabel: '幫我拉到 (3, 1)',
        onDemo: () => {
          setVisHint((v) => ({ ...v, f1: true }));
          triggerDemo('f1');
        },
      };
    }
    if (st.beat === 4 && !st.f4Built) {
      return {
        hint: '起點 A 在 (−1, 0)，想造出「往右 3 格、往上 2 格」，就把點 B 拖到 (2, 2)！',
        demoLabel: '幫我把 B 移到 (2, 2)',
        onDemo: () => {
          setVisHint((v) => ({ ...v, f4Intro: true }));
          triggerDemo('f4Intro');
        },
      };
    }
    if (st.beat === 5 && !st.eg1Step2) return { hint: '先用同一方向相減。把鉛直變化量放在分子，水平變化量放在分母。' };
    if (st.beat === 8 && !st.eg2Step1) return { hint: '先按斜率的正負分組，再比較同組兩條線的陡度。' };
    if (st.beat === 10 && !st.eg3Step1) return { hint: '先用已知兩點算出斜率，再把兩段斜率設為相等。' };
    if (st.beat === 5) {
      return {
        hint: p1Problem.hint,
        demoLabel: '完成這題逐步列式並繼續',
        onDemo: () => {
          chime('ok');
          setSt((p) => ({
            ...p,
            beat: Math.max(p.beat, 6),
            p1NumDone: p.p1NumDone.includes(p1Problem.id) ? p.p1NumDone : [...p.p1NumDone, p1Problem.id],
            p1DenDone: p.p1DenDone.includes(p1Problem.id) ? p.p1DenDone : [...p.p1DenDone, p1Problem.id],
            ex1DoneIds: p.ex1DoneIds.includes(p1Problem.id) ? p.ex1DoneIds : [...p.ex1DoneIds, p1Problem.id],
          }));
        },
      };
    }
    if (st.beat === 7) {
      return {
        hint: '水平線沒有爬升（Δy = 0 → 斜率 0）；鉛直線水平位移 Δx = 0（不能除以 0 → 不存在）。',
        demoLabel: '轉到 90° 並完成填空',
        onDemo: () => {
          triggerDemo('f3');
          setSt((p) => ({ ...p, d3Horiz: true, d3Vert: true }));
        },
      };
    }
    if (st.beat === 8) {
      return {
        hint: '水平線斜率是 0；另外兩條往下溜都是負數，而越陡的下坡其實數值越負（越小）！',
        demoLabel: '選出正確排序',
        onDemo: () => {
          chime('ok');
          setSt((p) => ({ ...p, ex2Picked: 'bac', beat: Math.max(p.beat, 9) }));
        },
      };
    }
    if (st.beat === 9) {
      return {
        hint: '從 A(−2, −1) 到 B(1, 1) 是「右 3 上 2」。從 B(1, 1) 再「右 3 上 2」，就會落在 C(4, 3)！',
        demoLabel: '幫我把 C 滑到 (4, 3)',
        onDemo: () => {
          setVisHint((v) => ({ ...v, f2: true }));
          triggerDemo('f2');
        },
      };
    }
    if (st.beat === 10) {
      return {
        hint: p3Step1Done ? p3Problem.hintK : p3Problem.hintSlope,
        demoLabel: '完成這題並繼續',
        onDemo: () => {
          chime('ok');
          setSt((p) => ({
            ...p,
            beat: Math.max(p.beat, 11),
            p3SlopeDone: p.p3SlopeDone.includes(p3Problem.id) ? p.p3SlopeDone : [...p.p3SlopeDone, p3Problem.id],
            ex3DoneIds: p.ex3DoneIds.includes(p3Problem.id) ? p.ex3DoneIds : [...p.ex3DoneIds, p3Problem.id],
          }));
        },
      };
    }
    if (st.beat === 11) {
      return {
        hint: '線段 AB 跨過鉛直線 x = 0，旋轉掃過時會從 +∞ 跳到 −∞，先選一個猜想再看掃描動畫！',
        demoLabel: '播放旋轉掃描動畫',
        onDemo: () => {
          chime('ok');
          setSt((p) => ({ ...p, p4Predict: 'outer' }));
          triggerDemo('f4');
        },
      };
    }
    if (st.beat >= 12) {
      return {
        hint: '看過定點的藍色水平線 m = 0 有沒有撞到線段：這兩題的端點斜率一負一正，所以可用 0 測試中間區間。',
      };
    }
    return { hint: '點一下「繼續」就能往下讀囉！' };
  })();

  const p1Options: PredictOption[] = [
    {
      id: 'A',
      label: '坡道 A',
      correct: false,
      feedback: '把坡道 B 延伸到同樣 6 公尺寬，它會衝上 3 公尺高，比坡道 A 的 2 公尺更陡。',
    },
    {
      id: 'B',
      label: '坡道 B',
      correct: true,
      feedback: '走同樣的 6 公尺水平距離，坡道 B 會爬到 3 公尺高，確實比坡道 A 更陡。',
    },
    {
      id: 'same',
      label: '兩座一樣陡',
      correct: false,
      feedback: '看看右圖兩條線疊在一起的傾斜角度，坡道 B 明顯翹得比較高。',
    },
  ];

  const p4Options: PredictOption[] = [
    {
      id: 'middle',
      label: '−2 ≤ m ≤ 1（夾在中間）',
      correct: false,
      feedback: '看下圖動畫：從 PB 轉向 PA 時斜率衝上 +∞、跨過鉛直線後從 −∞ 翻回來，夾在中間的 0 完全沒碰到 AB。',
    },
    {
      id: 'outer',
      label: 'm ≥ 1 或 m ≤ −2（往兩側延伸）',
      correct: true,
      feedback: '看下方同步數線：跨過鉛直線瞬間從 +∞ 跳轉到 −∞，解區間正好裂成兩側。',
    },
    {
      id: 'two',
      label: '只有 −2 和 1 兩個值',
      correct: false,
      feedback: '只要直線落在 PA 與 PB 之間的扇形區域，都會交到線段 AB 上的一點，因此有無窮多個斜率。',
    },
  ];

  const ex2Options = [
    {
      id: 'bac',
      label: <Tex math="m_b > m_a > m_c" />,
      correct: true,
      feedback: '完全正確！水平線斜率是 0，兩條下坡皆為負數，而較陡的直線更負、數值最小。',
    },
    {
      id: 'cab',
      label: <Tex math="m_c > m_a > m_b" />,
      correct: false,
      feedback: '留意正負號喔！往右下溜的斜率都是負數，不會比水平線的 0 更大。',
    },
    {
      id: 'bca',
      label: <Tex math="m_b > m_c > m_a" />,
      correct: false,
      feedback: '這是最常見的誤會：越陡的下坡斜率其實越負（例如 −3 < −1/3），所以 m_a 反而在 m_c 前面。',
    },
  ];

  const ex4Options = [
    {
      id: 'between',
      label: <Tex math="-2 \le m \le 1" />,
      correct: true,
      feedback: '沒錯！雖然端點斜率同樣是 −2 和 1，但這次水平線 m = 0 有撞到線段 CD，所以範圍穩穩夾在中間。',
    },
    {
      id: 'outside',
      label: <Tex math="m \ge 1 \text{ 或 } m \le -2" />,
      correct: false,
      feedback: '再看一次小圖：藍色水平線 m = 0 正好穿過線段 CD，代表 0 一定要在答案範圍裡面！',
    },
  ];

  // Estimated reading seconds before each action. Extra variants do not add to the workload.
  const progress = lessonProgress(st.beat>=13, [
    [!!st.p1Predict, 'choice', 20],
    [st.beat>=3, 'read', 15],
    [st.f1Matched, 'figure', 12],
    [st.f4Built, 'figure', 24],
    [st.beat>=5, 'read', 25],
    [st.eg1Step1, 'choice', 23],
    [st.eg1Step2, 'choice', 13],
    [st.p1NumDone.length>0, 'blank', 14],
    [st.p1DenDone.length>0, 'blank', 3],
    [st.ex1DoneIds.length>0, 'blank', 5],
    [st.beat>=7, 'read', 27],
    [st.d3Horiz, 'choice', 15],
    [st.d3Vert, 'choice', 14],
    [st.eg2Step1, 'choice', 26],
    [st.ex2Picked==='bac', 'choice', 21],
    [st.f2Collinear, 'figure', 25],
    [st.eg3Step1, 'choice', 27],
    [st.p3SlopeDone.length>0, 'blank', 17],
    [st.ex3DoneIds.length>0, 'blank', 9],
    [!!st.p4Predict, 'choice', 18],
    [st.sweepDone, 'figure', 7],
    [st.beat>=12, 'read', 24],
    [st.d4ZeroTest, 'choice', 20],
    [st.ex4Picked==='between', 'choice', 25],
  ]);

  return (
    <TextbookLayout
      key={revision}
      chapter={chapter}
      lesson={lesson}
      progress={progress}
      teacherExpand={teacherExpand}
      soundOn={soundOn}
      onToggleTeacherExpand={toggleTeacher}
      onToggleSound={() => setSoundOn((v) => !v)}
      onReset={() => {
        resetSession();
        setVisHint({});
        setAngleDeg(35);
        setDemoSeq({});
        setToast(null);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }}
      onBack={onBack}
      onSelectLesson={onSelectLesson}
    >
      {/* ==================== 拍 1 ～ 拍 3：坡道直覺（共享右側圖 3-1） ==================== */}
      <StepReveal id="beat-1" visible={true}>
        <EditorialRow
          figurePosition="right"
          prose={
            <>
              <p className="book-prose">
                <CrossPill id="ramp-a" activeId={hl} onHover={setHl} color="indigo">
                  坡道 A
                </CrossPill>{' '}
                水平走 6 公尺、爬高 2 公尺；
                <CrossPill id="ramp-b" activeId={hl} onHover={setHl} color="amber">
                  坡道 B
                </CrossPill>{' '}
                水平走 2 公尺、爬高 1 公尺。
              </p>

              <PredictCard
                prompt="推輪椅上坡，哪一座坡道比較陡？"
                options={p1Options}
                pickedId={st.p1Predict}
                onPick={(opt) => {
                  chime(opt.correct ? 'ok' : 'gentle');
                  setSt((p) => ({
                    ...p,
                    p1Predict: opt.id,
                    beat: Math.max(p.beat, 2),
                  }));
                }}
              />

              <SubReveal visible={Boolean(vis(2))} className="space-y-3 pt-1">
                  <p className="book-prose">
                    要公平比較，算一算每水平前進 1 公尺會爬升多少。用
                    <CrossPill id="ratio" activeId={hl} onHover={setHl} color="emerald">
                      爬升高度 ÷ 水平距離
                    </CrossPill>{' '}
                    來描述坡度。例如 1 : 12 表示水平走 12 公尺，爬升 1 公尺。
                  </p>
                  {!teacherExpand && st.beat === 2 && (
                    <ContinueButton label="試著調出相同坡度" onClick={() => unlockBeat(3)} />
                  )}
              </SubReveal>

              <SubReveal visible={Boolean(vis(3))} className="space-y-3 pt-1">
                  <p className="book-prose">
                    試試看：拖動圖中的橘點，幫<b>坡道 B</b> 調出一座「<b>總長度不同、但和坡道 A 一樣陡</b>」的新坡道。
                  </p>
              </SubReveal>
            </>
          }
          figure={
            <FramelessFigure className="drawing-first" figNum="圖 3-1" caption="兩座斜坡起點對齊比較。">
              <RampCompareFigure
                showCompareGuide={vis(2)}
                showReadout={vis(2)}
                allowDrag={vis(3)}
                goalReached={st.f1Matched}
                showVisualHint={visHint.f1}
                demoSeq={demoSeq.f1}
                highlight={hl}
                onHighlight={setHl}
                onGoalReached={() => {
                  chime('ok');
                  setSt((p) => ({ ...p, f1Matched: true }));
                  sayBear('good', '高寬比同為 1/3，不管坡道長短，斜度都完全相同！');
                }}
              />
            </FramelessFigure>
          }
        />
      </StepReveal>

      {/* ==================== 拍 4：動手造坡、正式命名斜率（左文右圖＋換氣微線） ==================== */}
      <StepReveal id="beat-4" visible={vis(4)}>
        <div className="pt-12 border-t border-stone-200/70">
          <EditorialRow
            figurePosition="right"
            prose={
              <>
                <p className="book-prose">
                  現在把斜坡放進座標平面。決定一條直線坡度的，正是每往前跨越一段{' '}
                  <CrossPill id="intro-dx" activeId={hl} onHover={setHl} color="amber">
                    水平位移 <Tex math="\Delta x" />
                  </CrossPill>
                  ，高度會爬升多少{' '}
                  <CrossPill id="intro-dy" activeId={hl} onHover={setHl} color="emerald">
                    鉛直位移 <Tex math="\Delta y" />
                  </CrossPill>
                  。
                </p>

                <p className="book-prose">
                  把右圖藍色的點 <b>B</b> 拖到 <b>(2, 2)</b>，造出一條「往右 3 格、往上 2 格」的斜坡。
                </p>

                <SubReveal visible={Boolean((st.f4Built || teacherExpand))} className="space-y-4 pt-1">
                    <p className="book-prose">
                      我們把「鉛直位移除以水平位移」正式定義為直線的<b>斜率</b>，記作{' '}
                      <Tex math="m" />——幾何上正是右圖那塊{' '}
                      <CrossPill id="intro-unit" activeId={hl} onHover={setHl} color="indigo">
                        寬度為 1 的單位步階
                      </CrossPill>{' '}
                      所爬升的高度：
                    </p>

                    <EqBlock label="斜率公式" accent="indigo">
                      <Tex
                        math="m = \frac{\Delta y}{\Delta x} = \frac{y_2 - y_1}{x_2 - x_1} \quad (x_1 \neq x_2)"
                        display
                      />
                    </EqBlock>

                    {!teacherExpand && st.beat === 4 && (
                      <ContinueButton onClick={() => unlockBeat(5)} />
                    )}
                </SubReveal>
              </>
            }
            figure={
              <FramelessFigure
                figNum="圖 3-2"
                caption="拖動點 B 觀察水平位移 Δx、鉛直位移 Δy 與單位步階的對應關係。"
              >
                <SlopeIntroFigure
                  goalReached={st.f4Built}
                  showVisualHint={visHint.f4Intro}
                  demoSeq={demoSeq.f4Intro}
                  highlight={hl}
                  onHighlight={setHl}
                  onGoalReached={() => {
                    chime('ok');
                    setSt((p) => ({ ...p, f4Built: true }));
                    sayBear('good', '漂亮！往右 3 格、往上 2 格，斜率正好是 2/3！');
                  }}
                />
              </FramelessFigure>
            }
          />
        </div>
      </StepReveal>

      {/* ==================== 拍 5：互動微參與範例 1 ＋ 逐步列式隨堂練習 1 ==================== */}
      <StepReveal id="beat-5" visible={vis(5)}>
        <div className="pt-4 space-y-5">
          <ExampleCard
            num={1}
            title="由兩點座標求斜率"
            problem={
              <>
                求通過 <Tex math="P(1, 2)" /> 與 <Tex math="Q(4, 8)" /> 兩點的直線斜率。
              </>
            }
            solution={
              <>
                <div>
                  ① 代入公式時，分子放的是{' '}
                  <InlineDropdown
                    options={[
                      { value: 'y', label: 'y 座標差' },
                      {
                        value: 'x',
                        label: 'x 座標差',
                        wrongHint: '斜率是「高度變化 ÷ 水平變化」，分子要放 y 座標差喔！',
                      },
                    ]}
                    answer="y"
                    solved={st.eg1Step1 || teacherExpand}
                    onSolved={() => {
                      chime('ok');
                      setSt((p) => ({ ...p, eg1Step1: true }));
                    }}
                    onWrong={(h) => {
                      chime('gentle');
                      sayBear('try', h);
                    }}
                  />
                  ，分母放 x 座標差：
                </div>

                <SubReveal visible={Boolean((st.eg1Step1 || teacherExpand))} className="space-y-3">
                    <div className="pl-6 py-1">
                      <Tex dfrac math="m = \frac{8 - 2}{4 - 1} = \frac{6}{3} = 2" />
                    </div>
                    <div>
                      ② 想一想：若把順序顛倒成用 P 減 Q，算出來的斜率會{' '}
                      <InlineDropdown
                        options={[
                          { value: 'same', label: '完全一樣' },
                          {
                            value: 'flip',
                            label: '變成負數',
                            wrongHint: '分子、分母同時變號，負負得正，結果不會變喔！',
                          },
                        ]}
                        answer="same"
                        solved={st.eg1Step2 || teacherExpand}
                        onSolved={() => {
                          chime('ok');
                          setSt((p) => ({ ...p, eg1Step2: true }));
                        }}
                        onWrong={(h) => {
                          chime('gentle');
                          sayBear('try', h);
                        }}
                      />
                    </div>
                    <SubReveal visible={Boolean((st.eg1Step2 || teacherExpand))} className="pl-6 py-1 text-stone-600">
                        <Tex dfrac math="\frac{2 - 8}{1 - 4} = \frac{-6}{-3} = 2" />
                        <span className="ml-2.5 text-[15px]">（只要上下相減順序一致即可！）</span>
                    </SubReveal>
                </SubReveal>
              </>
            }
          />

          <PracticeCard
            num={1}
            ready={st.eg1Step2 || vis(6)}
            title={`逐步列式 · 第 ${p1Idx + 1} / ${PRACTICE_1_PROBLEMS.length} 組`}
            solved={p1Solved}
            onSwap={() => setSt((p) => ({ ...p, p1Idx: (p.p1Idx + 1) % PRACTICE_1_PROBLEMS.length }))}
          >
            <p className="book-prose">{p1Problem.prompt}</p>

            {/* Left-aligned, zero box-in-box step-by-step equation scaffold */}
            <PracticeWorkArea solved={p1Solved}>
              <div className="flex items-center flex-wrap gap-2.5">
                <Tex dfrac math={`m = \\frac{${p1Problem.numExpr}}{${p1Problem.denExpr}} =`} />
                <Frac
                  num={
                    <InlineBlank
                      key={`p1n-${p1Problem.id}`}
                      answers={p1Problem.numAns}
                      display={p1Problem.numDisplay}
                      solved={st.p1NumDone.includes(p1Problem.id)}
                      widthClass="w-14"
                      placeholder="Δy"
                      onSolved={() => {
                        chime('ok');
                        setSt((p) => ({
                          ...p,
                          p1NumDone: p.p1NumDone.includes(p1Problem.id)
                            ? p.p1NumDone
                            : [...p.p1NumDone, p1Problem.id],
                        }));
                      }}
                      onWrong={() => {
                        chime('gentle');
                        sayBear('try', `再算一次分子：${p1Problem.numExpr.replace(/-/g, '−')}`);
                      }}
                    />
                  }
                  den={
                    <InlineBlank
                      key={`p1d-${p1Problem.id}`}
                      answers={p1Problem.denAns}
                      display={p1Problem.denDisplay}
                      solved={st.p1DenDone.includes(p1Problem.id)}
                      widthClass="w-14"
                      placeholder="Δx"
                      onSolved={() => {
                        chime('ok');
                        setSt((p) => ({
                          ...p,
                          p1DenDone: p.p1DenDone.includes(p1Problem.id)
                            ? p.p1DenDone
                            : [...p.p1DenDone, p1Problem.id],
                        }));
                      }}
                      onWrong={() => {
                        chime('gentle');
                        sayBear('try', `再算一次分母：${p1Problem.denExpr.replace(/-/g, '−')}`);
                      }}
                    />
                  }
                />

                {(p1Step1Done || teacherExpand) && (
                  <span className="inline-flex items-center gap-2.5 animate-book-reveal">
                    <Tex math="=" />
                    <InlineMathPad
                      key={`p1f-${p1Problem.id}`}
                      answers={p1Problem.finalAns}
                      display={p1Problem.finalDisplay}
                      solved={p1Solved}
                      hint={p1Problem.hint}
                      onSolved={() => {
                        chime('ok');
                        setSt((p) => ({
                          ...p,
                          beat: Math.max(p.beat, 6),
                          ex1DoneIds: p.ex1DoneIds.includes(p1Problem.id)
                            ? p.ex1DoneIds
                            : [...p.ex1DoneIds, p1Problem.id],
                        }));
                        sayBear('good', '列式與化簡都正確！可點右上角換一組數字再練，或繼續往下看。');
                      }}
                      onWrong={(h) => {
                        chime('gentle');
                        sayBear('try', h);
                      }}
                    />
                  </span>
                )}
              </div>
            </PracticeWorkArea>
          </PracticeCard>
        </div>
      </StepReveal>

      {/* ==================== 拍 6 ～ 拍 7：正負方向、水平與鉛直（左文右圖＋換氣微線） ==================== */}
      <StepReveal id="beat-6" pause={1000} visible={vis(6)}>
        <div className="pt-12 border-t border-stone-200/70">
          <EditorialRow
            figurePosition="right"
            prose={
              <>
                <p className="book-prose">
                  <Term id="斜率" />也可能是負的。滑動這裡的<b>傾斜角</b> <Tex math="\theta" /> ={' '}
                  <InlineScrubber
                    value={angleDeg}
                    min={0}
                    max={175}
                    step={1}
                    format={(v) => `${v}°`}
                    onChange={setAngleDeg}
                  />
                  ，觀察右圖：向右上爬時斜率為<b>正</b>，向右下溜時斜率為<b>負</b>。
                </p>

                <p className="book-prose">
                  再依序點擊右圖下方的「<b>逼近 88° → 鉛直 90° → 翻過 92°</b>」：看著指針緩緩立直，分母{' '}
                  <Tex math="\Delta x" /> 縮向 0，斜率衝上正無限大後，一跨過 90° 竟然瞬間翻成負數！
                </p>

                {!teacherExpand && st.beat === 6 && (
                  <ContinueButton onClick={() => unlockBeat(7)} />
                )}

                <SubReveal visible={Boolean(vis(7))} className="pt-2 space-y-3">
                    <p className="book-prose">
                      把兩個特殊位置記牢：當直線徹底躺平成<b>水平線</b>（
                      <CrossPill id="horiz" activeId={hl} onHover={setHl} color="sky">
                        θ = 0°
                      </CrossPill>
                      ），分子 <Tex math="\Delta y = 0" />，斜率是{' '}
                      <InlineDropdown
                        options={[
                          { value: 'zero', label: '0' },
                          {
                            value: 'undef',
                            label: '不存在',
                            wrongHint: '水平線是分子 Δy = 0，0 除以非零分母依然等於 0。',
                          },
                          {
                            value: 'one',
                            label: '1',
                            wrongHint: '斜率 1 是 45° 的上坡，水平線完全沒有爬升。',
                          },
                        ]}
                        answer="zero"
                        solved={st.d3Horiz}
                        onSolved={() => {
                          chime('ok');
                          setSt((p) => ({ ...p, d3Horiz: true }));
                        }}
                        onWrong={(h) => {
                          chime('gentle');
                          sayBear('try', h);
                        }}
                      />
                      。
                    </p>
                    <SubReveal visible={st.d3Horiz || vis(8)}>
                    <p className="book-prose">
                      換成<b>鉛直線</b>（
                      <CrossPill id="vert" activeId={hl} onHover={setHl} color="rose">
                        θ = 90°
                      </CrossPill>
                      ），分母 <Tex math="\Delta x = 0" />，斜率{' '}
                      <InlineDropdown
                        options={[
                          {
                            value: 'zero',
                            label: '等於 0',
                            wrongHint: '分母 Δx = 0 時不能除以 0，並不是 0 喔。',
                          },
                          { value: 'undef', label: '不存在' },
                          {
                            value: 'big',
                            label: '等於 90',
                            wrongHint: '90° 是角度不是斜率，分母為 0 時斜率沒有定義。',
                          },
                        ]}
                        answer="undef"
                        solved={st.d3Vert}
                        onSolved={() => {
                          chime('ok');
                          setSt((p) => ({ ...p, d3Vert: true }));
                        }}
                        onWrong={(h) => {
                          chime('gentle');
                          sayBear('try', h);
                        }}
                      />
                      。
                    </p>
                    </SubReveal>
                </SubReveal>
              </>
            }
            figure={
              <FramelessFigure figNum="圖 3-3" caption="直線傾斜角 θ 與斜率 m 的對應變化。">
                <SlopeExtremeDialFigure
                  angleDeg={angleDeg}
                  onAngleChange={setAngleDeg}
                  demoSeq={demoSeq.f3}
                  highlight={hl}
                />
              </FramelessFigure>
            }
          />
        </div>
      </StepReveal>

      {/* ==================== 拍 8：互動微參與範例 2 ＋ 隨堂練習 2（負斜率比大小） ==================== */}
      <StepReveal id="beat-8" visible={vis(8)}>
        <div className="pt-4 space-y-5">
          <ExampleCard
            num={2}
            title="看圖比較斜率大小"
            problem={
              <>
                右圖四條直線 <Tex math="L_1, L_2, L_3, L_4" /> 的斜率分別為{' '}
                <Tex math="m_1, m_2, m_3, m_4" />，試由大到小排列。
              </>
            }
            figure={<SlopeCompareMiniSvg />}
            solution={
              <>
                <div>
                  ① 先分正負：<Tex math="L_1, L_2" /> 向右上斜（正，且正數越陡越大，故{' '}
                  <Tex math="m_1 > m_2 > 0" />）。
                </div>
                <div>
                  ② 再看負斜率 <Tex math="L_3, L_4" />：下坡越陡（像 <Tex math="-2" /> 與{' '}
                  <Tex math="-\frac{1}{2}" />），斜率數值其實{' '}
                  <InlineDropdown
                    options={[
                      { value: 'smaller', label: '越小（越負）' },
                      {
                        value: 'larger',
                        label: '越大',
                        wrongHint: '在數線上 −2 在 −1/2 的左邊，所以越陡的下坡數值其實越小喔！',
                      },
                    ]}
                    answer="smaller"
                    solved={st.eg2Step1 || teacherExpand}
                    onSolved={() => {
                      chime('ok');
                      setSt((p) => ({ ...p, eg2Step1: true }));
                    }}
                    onWrong={(h) => {
                      chime('gentle');
                      sayBear('try', h);
                    }}
                  />
                  。
                </div>
                <SubReveal visible={Boolean((st.eg2Step1 || teacherExpand))} className="font-bold text-[#23272f] pt-1">
                    結論：<Tex math="m_1 > m_2 > m_3 > m_4" />
                </SubReveal>
              </>
            }
          />

          <PracticeCard
            num={2}
            ready={st.eg2Step1 || vis(9)}
            title="負斜率與 0 的大小排序"
            solved={st.ex2Picked === 'bac'}
          >
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
              <div className="md:col-span-7 space-y-3">
                <p className="book-prose">
                  右圖三條直線 <Tex math="L_a" />、<Tex math="L_b" />（水平）、
                  <Tex math="L_c" /> 的斜率由大到小排列應為？
                </p>
                <div className="flex flex-wrap gap-2">
                  {ex2Options.map((opt) => {
                    const isPicked = st.ex2Picked === opt.id;
                    const isDone = st.ex2Picked === 'bac';
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={isDone}
                        onClick={() => {
                          if (opt.correct) {
                            chime('ok');
                            setSt((p) => ({
                              ...p,
                              ex2Picked: opt.id,
                              beat: Math.max(p.beat, 9),
                            }));
                            sayBear('good', '抓穩關鍵了！0 大於所有負數，越陡的下坡斜率越小。');
                          } else {
                            chime('gentle');
                            setSt((p) => ({ ...p, ex2Picked: opt.id }));
                            sayBear('try', opt.feedback);
                          }
                        }}
                        className={`px-4 py-1.5 rounded-full text-[15px] font-bold border transition-colors cursor-pointer ${
                          isDone && opt.correct
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : isPicked && !opt.correct
                              ? 'bg-rose-50 text-rose-700 border-rose-300'
                              : 'bg-[#fffefb] text-stone-700 border-stone-300/80 hover:border-indigo-500 hover:text-indigo-700'
                        }`}
                      >
                        {isDone && opt.correct && <Check className="w-3.5 h-3.5 inline mr-1 -mt-0.5" />}
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
                {st.ex2Picked && (
                  <p
                    className={`text-[14.5px] leading-relaxed ${
                      st.ex2Picked === 'bac' ? 'text-emerald-800' : 'text-rose-700'
                    }`}
                  >
                    {ex2Options.find((o) => o.id === st.ex2Picked)?.feedback}
                  </p>
                )}
              </div>
              <div className="md:col-span-5">
                <SlopeOrderPracticeSvg />
              </div>
            </div>
          </PracticeCard>
        </div>
      </StepReveal>

      {/* ==================== 拍 9：相似三角形與三點共線（統一左文右圖＋換氣微線） ==================== */}
      <StepReveal id="beat-9" pause={1000} visible={vis(9)}>
        <div className="pt-12 border-t border-stone-200/70">
          <EditorialRow
            figurePosition="right"
            prose={
              <>
                <p className="book-prose">
                  因為同一條直線上任意兩點圍出的直角階梯都是 <Term id="相似三角形" />
                  ，高寬比永遠相等（可以點右圖下方「疊上單位階梯」看看）。
                </p>

                <p className="book-prose">
                  反過來說，平面上有三個點 A、B、C，只要{' '}
                  <CrossPill id="stair-ab" activeId={hl} onHover={setHl} color="indigo">
                    <Tex math="m_{AB}" />
                  </CrossPill>{' '}
                  和{' '}
                  <CrossPill id="stair-bc" activeId={hl} onHover={setHl} color="rose">
                    <Tex math="m_{BC}" />
                  </CrossPill>{' '}
                  相等，兩段方向一致又接在同一點 B，三點就必然<b>共線</b>。
                </p>

                <p className="book-prose">
                  拖動右圖的紅點 <b>C</b> 消除折角，讓 A(−2, −1)、B(1, 1)、C 排成一條直線。
                </p>
              </>
            }
            figure={
              <FramelessFigure figNum="圖 3-4" caption="拖動點 C 觀察斜率相等與三點共線。">
                <CollinearStairFigure
                  showPointC={true}
                  collinearReached={st.f2Collinear}
                  showVisualHint={visHint.f2}
                  demoSeq={demoSeq.f2}
                  highlight={hl}
                  onHighlight={setHl}
                  onCollinearReached={() => {
                    chime('ok');
                    setSt((p) => ({ ...p, f2Collinear: true }));
                    sayBear('good', '對齊了！兩段斜率都是 2/3，這就是三點共線的條件。');
                  }}
                />
              </FramelessFigure>
            }
          />
        </div>
      </StepReveal>

      {/* ==================== 拍 10：互動微參與範例 3 ＋ 逐步列式隨堂練習 3 ==================== */}
      <StepReveal id="beat-10" visible={vis(10)}>
        <div className="pt-4 space-y-5">
          <ExampleCard
            num={3}
            title="利用斜率求三點共線的未知數"
            problem={
              <>
                已知 <Tex math="A(-2, -1)" />、<Tex math="B(1, 1)" />、<Tex math="D(7, k)" /> 三點共線，求{' '}
                <Tex math="k" /> 的值。
              </>
            }
            solution={
              <>
                <div className="space-y-1.5">
                  <div>① 先算已知兩點的斜率：</div>
                  <div className="pl-6">
                    <Tex dfrac math="m_{AB} = \frac{1 - (-1)}{1 - (-2)} = \frac{2}{3}" />
                  </div>
                </div>
                <div>
                  ② 因為三點共線，兩段斜率必須滿足{' '}
                  <InlineDropdown
                    options={[
                      { value: 'eq', label: '兩段斜率相等' },
                      {
                        value: 'zero',
                        label: '斜率等於 0',
                        wrongHint: '共線是兩段斜率「彼此相等」，不是等於 0 喔！',
                      },
                    ]}
                    answer="eq"
                    solved={st.eg3Step1 || teacherExpand}
                    onSolved={() => {
                      chime('ok');
                      setSt((p) => ({ ...p, eg3Step1: true }));
                    }}
                    onWrong={(h) => {
                      chime('gentle');
                      sayBear('try', h);
                    }}
                  />
                  ：
                </div>
                <SubReveal visible={Boolean((st.eg3Step1 || teacherExpand))} className="pl-6 space-y-2">
                    <div>
                      <Tex dfrac math="\frac{k - 1}{7 - 1} = \frac{2}{3} \;\Longrightarrow\; \frac{k - 1}{6} = \frac{2}{3}" />
                    </div>
                    <div>
                      兩邊同乘 6 得 <Tex math="k - 1 = 4" />，故 <b><Tex math="k = 5" /></b>。
                    </div>
                </SubReveal>
              </>
            }
          />

          <PracticeCard
            num={3}
            ready={st.eg3Step1 || vis(11)}
            title={`逐步列式 · 第 ${p3Idx + 1} / ${PRACTICE_3_PROBLEMS.length} 組`}
            solved={p3Solved}
            onSwap={() => setSt((p) => ({ ...p, p3Idx: (p.p3Idx + 1) % PRACTICE_3_PROBLEMS.length }))}
          >
            <p className="book-prose">{p3Problem.prompt}</p>

            {/* Left-aligned complete two-step solution area */}
            <PracticeWorkArea solved={p3Solved}>
              <div className="space-y-4">
                <div className="flex items-center flex-wrap gap-2.5">
                  <span className="text-[15px] font-bold text-stone-500 w-[68px] shrink-0">① 先算</span>
                  <Tex dfrac math={p3Problem.step1Tex} />
                  <InlineMathPad
                    key={`p3s-${p3Problem.id}`}
                    answers={p3Problem.slopeAns}
                    display={p3Problem.slopeDisplay}
                    solved={p3Step1Done}
                    hint={p3Problem.hintSlope}
                    onSolved={() => {
                      chime('ok');
                      setSt((p) => ({
                        ...p,
                        p3SlopeDone: p.p3SlopeDone.includes(p3Problem.id)
                          ? p.p3SlopeDone
                          : [...p.p3SlopeDone, p3Problem.id],
                      }));
                    }}
                    onWrong={(h) => {
                      chime('gentle');
                      sayBear('try', h);
                    }}
                  />
                </div>

                <SubReveal visible={Boolean((p3Step1Done || teacherExpand))} className="pt-3 border-t border-stone-300/60 flex items-center flex-wrap gap-2.5">
                    <span className="text-[15px] font-bold text-stone-500 w-[68px] shrink-0">② 列式</span>
                    <Tex dfrac math={p3Problem.step2Tex} />
                    <InlineMathPad
                      key={`p3k-${p3Problem.id}`}
                      answers={p3Problem.kAns}
                      display={p3Problem.kDisplay}
                      solved={p3Solved}
                      hint={p3Problem.hintK}
                      onSolved={() => {
                        chime('ok');
                        setSt((p) => ({
                          ...p,
                          beat: Math.max(p.beat, 11),
                          ex3DoneIds: p.ex3DoneIds.includes(p3Problem.id)
                            ? p.ex3DoneIds
                            : [...p.ex3DoneIds, p3Problem.id],
                        }));
                        sayBear('good', '逐步列式完美過關！下方還有一題進階探索等著你。');
                      }}
                      onWrong={(h) => {
                        chime('gentle');
                        sayBear('try', h);
                      }}
                    />
                </SubReveal>
              </div>
            </PracticeWorkArea>
          </PracticeCard>
        </div>
      </StepReveal>

      {/* ==================== 拍 11：進階探索（🔒 保留旋轉直線 × 同步斜率數線！） ==================== */}
      <StepReveal id="beat-11" pause={1000} visible={vis(11)}>
        <div className="pt-10 max-w-[760px] space-y-4">
          <div className="flex items-center gap-3">
            <span className="px-3 py-0.5 rounded-full bg-amber-100/90 text-amber-900 text-[12.5px] font-extrabold tracking-wide">
              進階探索
            </span>
            <span className="h-px flex-1 bg-gradient-to-r from-stone-300/80 to-transparent" />
          </div>

          <div className="rounded-r-xl border-l-[3px] border-amber-400 bg-[#f4f1e8]/85 px-5 py-3.5 text-[17px] leading-relaxed text-[#242933]">
            已知 <Tex math="A(-2, 3)" />、<Tex math="B(3, 2)" /> 連成線段 <Tex math="\overline{AB}" />。過定點{' '}
            <Tex math="P(0, -1)" /> 的直線 <Tex math="L" /> 與線段 <Tex math="\overline{AB}" /> 相交，求斜率{' '}
            <Tex math="m" /> 的範圍。
          </div>

          <p className="book-prose">
            先算出兩端點斜率：
            <CrossPill id="pa" activeId={hl} onHover={setHl} color="rose">
              <Tex dfrac math="m_{PA} = \frac{3 - (-1)}{-2 - 0} = -2" />
            </CrossPill>
            ，
            <CrossPill id="pb" activeId={hl} onHover={setHl} color="emerald">
              <Tex dfrac math="m_{PB} = \frac{2 - (-1)}{3 - 0} = 1" />
            </CrossPill>
            。
          </p>

          <PredictCard
            prompt="當直線繞著 P(0, −1) 旋轉掃過線段 AB 時，合法斜率 m 的範圍是？"
            options={p4Options}
            pickedId={st.p4Predict}
            onPick={(opt) => {
              chime(opt.correct ? 'ok' : 'gentle');
              setSt((p) => ({ ...p, p4Predict: opt.id }));
              triggerDemo('f4');
            }}
          />
        </div>

        <SubReveal visible={Boolean(st.p4Predict) || vis(12)}>
          <FramelessFigure
            figNum="圖 3-5"
            caption="旋轉直線過定點 P 掃過線段 AB 與同步斜率數線。"
            className="max-w-[660px] mx-auto"
          >
            <RotatingLineSweepFigure
              demoSeq={demoSeq.f4 || (st.p4Predict && !st.sweepDone ? 1 : 0)}
              highlight={hl}
              onSweepDone={() => setSt((p) => ({ ...p, sweepDone: true }))}
            />
          </FramelessFigure>
        </SubReveal>
        <SubReveal visible={st.sweepDone || vis(12)} className="max-w-[760px] space-y-4 pt-2">
            <p className="book-prose">
              因為線段 <b>AB</b> 橫跨在 <Term id="鉛直線" />（
              <CrossPill id="vert-jump" activeId={hl} onHover={setHl} color="rose">
                <Tex math="x = 0" />
              </CrossPill>
              ）兩側，旋轉時必然衝上 <Tex math="+\infty" /> 再從 <Tex math="-\infty" /> 翻回來，所以斜率範圍裂成兩段：
            </p>

            <EqBlock accent="emerald">
              <Tex math="m \ge 1 \quad \text{或} \quad m \le -2" display />
            </EqBlock>

            {!teacherExpand && st.beat === 11 && (
              <ContinueButton onClick={() => unlockBeat(12)} />
            )}
        </SubReveal>
      </StepReveal>

      {/* ==================== 拍 12：水平線試紙 ＋ 隨堂練習 4 ＋ 本課重點小結 ==================== */}
      <StepReveal id="beat-12" visible={vis(12)}>
        <div className="pt-4 max-w-[760px] space-y-6">
          <p className="book-prose">
            這題的端點斜率一負一正，0 介於兩者之間。過 <Tex math="P(0,-1)" /> 畫一條 <Term id="水平線" />（
            <CrossPill id="test-zero" activeId={hl} onHover={setHl} color="sky">
              <Tex math="m = 0" />
            </CrossPill>
            ）。這條水平線 <Tex math="y = -1" /> 與線段 AB{' '}
            <InlineDropdown
              options={[
                {
                  value: 'hit',
                  label: '有撞到',
                  wrongHint: '點一下圖 3-5 下方的「測試水平線 m = 0」，看看藍線有沒有碰到 AB。',
                },
                { value: 'miss', label: '沒有撞到' },
              ]}
              answer="miss"
              solved={st.d4ZeroTest}
              onSolved={() => {
                chime('ok');
                setSt((p) => ({ ...p, d4ZeroTest: true }));
                sayBear('good', '沒錯！沒撞到代表範圍絕不包含 0，自然裂成兩側。');
              }}
              onWrong={(h) => {
                chime('gentle');
                sayBear('try', h);
              }}
            />
            。
          </p>

          <PracticeCard
            num={4}
            ready={st.d4ZeroTest || vis(13)}
            title="同是 −2 與 1，這次怎麼選？"
            solved={st.ex4Picked === 'between'}
          >
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
              <div className="md:col-span-7 space-y-3">
                <p className="book-prose">
                  右圖過原點 <Tex math="Q(0, 0)" /> 旋轉交線段 <Tex math="\overline{CD}" />，兩端點斜率同樣是{' '}
                  <Tex math="m_{QD} = -2" /> 與 <Tex math="m_{QC} = 1" />。用水平線{' '}
                  <Tex math="m = 0" /> 檢驗，這題的斜率範圍是？
                </p>
                <div className="flex flex-wrap gap-2">
                  {ex4Options.map((opt) => {
                    const isPicked = st.ex4Picked === opt.id;
                    const isDone = st.ex4Picked === 'between';
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={isDone}
                        onClick={() => {
                          if (opt.correct) {
                            chime('section');
                            setSt((p) => ({ ...p, ex4Picked: opt.id, beat: Math.max(p.beat, 13) }));
                            sayBear('good', '太棒了！3-1.1 全部完成！');
                          } else {
                            chime('gentle');
                            setSt((p) => ({ ...p, ex4Picked: opt.id }));
                            sayBear('try', opt.feedback);
                          }
                        }}
                        className={`px-4 py-1.5 rounded-full text-[15px] font-bold border transition-colors cursor-pointer ${
                          isDone && opt.correct
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : isPicked && !opt.correct
                              ? 'bg-rose-50 text-rose-700 border-rose-300'
                              : 'bg-[#fffefb] text-stone-700 border-stone-300/80 hover:border-indigo-500 hover:text-indigo-700'
                        }`}
                      >
                        {isDone && opt.correct && <Check className="w-3.5 h-3.5 inline mr-1 -mt-0.5" />}
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
                {st.ex4Picked && (
                  <p
                    className={`text-[14.5px] leading-relaxed ${
                      st.ex4Picked === 'between' ? 'text-emerald-800' : 'text-rose-700'
                    }`}
                  >
                    {ex4Options.find((o) => o.id === st.ex4Picked)?.feedback}
                  </p>
                )}
              </div>
              <div className="md:col-span-5">
                <RotatePracticeMiniSvg />
              </div>
            </div>
          </PracticeCard>

          <SubReveal visible={Boolean((st.ex4Picked === 'between' || teacherExpand))} className="space-y-5 pt-2">
              <div className="rounded-2xl bg-[#f4f1e8]/90 border border-stone-200/80 p-5 sm:p-6 space-y-3">
                <div className="inline-flex items-center gap-2 text-[13.5px] font-bold tracking-[0.1em] text-emerald-800">
                  <BookOpenCheck className="w-4 h-4 text-emerald-600" />
                  3-1.1 重點整理
                </div>
                <ul className="space-y-3 text-[16.5px] leading-relaxed text-stone-700">
                  <li>
                    • <b>斜率公式</b>：<Tex dfrac math="m = \frac{\Delta y}{\Delta x} = \frac{y_2 - y_1}{x_2 - x_1}\;(x_1 \neq x_2)" />，與任取兩點的順序無關。
                  </li>
                  <li>
                    • <b>方向與邊界</b>：向右上正、向右下負（越陡越負）；水平線 <Tex math="m = 0" />、鉛直線斜率不存在。
                  </li>
                  <li>
                    • <b>三點共線</b>：A、B、C 共線 <Tex math="\Longleftrightarrow m_{AB} = m_{BC}" />（或皆在同條鉛直線上）。
                  </li>
                  <li>
                    • <b>旋轉範圍檢驗</b>：先找介於兩端點斜率之間的測試值。這兩題一正一負，因此可用 <Tex math="m = 0" /> 檢查是否包含中間區間。
                  </li>
                </ul>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
                <button
                  type="button"
                  onClick={() => onOpenAid('slope-master')}
                  className="group text-left rounded-xl bg-[#fffefb] hover:bg-indigo-50/50 border border-stone-200/90 hover:border-indigo-300 px-4 py-4 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2 text-[15px] font-bold text-stone-800 group-hover:text-indigo-700">
                    <Wrench className="w-4 h-4 text-indigo-600 shrink-0" />
                    斜率與直線四式工坊
                  </div>
                  <p className="mt-1 text-[13.5px] text-stone-500 leading-relaxed">
                    前往獨立教具箱自由實驗參數與闖關練習。
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => onSelectLesson('2')}
                  className="group text-left rounded-xl bg-indigo-50/70 hover:bg-indigo-100/70 border border-indigo-200 hover:border-indigo-400 px-4 py-4 flex flex-col justify-between gap-2 transition-colors cursor-pointer"
                >
                  <div>
                    <div className="text-[14.5px] font-bold text-indigo-900">
                      下一課：3-1.2 平行、重合與 90° 旋轉
                    </div>
                    <p className="mt-1 text-[13.5px] text-indigo-700/85 leading-relaxed">
                      接著探索平行與重合的差別、90° 旋轉無字證明與中垂線。
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[13.5px] font-bold text-indigo-700 group-hover:text-indigo-900 w-fit">
                    進入 3-1.2
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </button>
              </div>
          </SubReveal>
        </div>
      </StepReveal>

      <BearTutor toast={toast} activeHelp={activeHelp} />
    </TextbookLayout>
  );
}
