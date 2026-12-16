import { useCallback, useRef, useState, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight, BookOpenCheck, Wrench } from 'lucide-react';
import { useAdvanceWhen, useLessonSession } from '../components/useLessonSession';
import { lessonProgress } from '../progress';
import type { BookChapterMeta, BookLessonMeta } from '../../data/books';
import {
  EditorialRow,
  FramelessFigure,
  StepReveal,
  SubReveal,
  TextbookLayout,
} from '../components/TextbookLayout';
import { CrossPill } from '../components/CrossPill';
import { InlineDropdown, PredictCard, type PredictOption } from '../components/Interactions';
import { InlineMathPad } from '../components/InlineMathPad';
import { EqBlock, Tex } from '../components/MathFormula';
import { Term } from '../components/Term';
import { BearTutor, type ActiveStepHelp, type TutorToast } from '../components/BearTutor';
import { ExampleCard, PracticeCard, PracticeWorkArea } from '../components/LessonBlocks';
import {
  ParallelCoincidentFigure,
  PerpBisectorFigure,
  PerpRotateProofFigure,
} from '../figures/PerpLessonFigures';

const STORAGE_KEY = 'visual-aids-book-v1:lines-and-slope-2';

interface Lesson2State {
  p1Idx: number;
  p2Idx: number;
  p3Idx: number;
  beat: number; // 1..9 unlocked (10 = completed)
  p1Predict: string | null;
  f6Coincident: boolean;
  eg1Step1: boolean;
  p1SlopeDone: number[];
  ex1DoneIds: number[];
  p4Predict: string | null;
  f7Reached90: boolean;
  d5Swap: boolean;
  d5Prod: boolean;
  eg2Step1: boolean;
  eg2Step2: boolean;
  p2Slope1Done: number[];
  p2Slope2Done: number[];
  ex2DoneIds: number[];
  f8Perp: boolean;
  eg3Step1: boolean;
  p3SlopeDone: number[];
  ex3DoneIds: number[];
}

const INIT_STATE: Lesson2State = {
  p1Idx: 0,
  p2Idx: 0,
  p3Idx: 0,
  beat: 1,
  p1Predict: null,
  f6Coincident: false,
  eg1Step1: false,
  p1SlopeDone: [],
  ex1DoneIds: [],
  p4Predict: null,
  f7Reached90: false,
  d5Swap: false,
  d5Prod: false,
  eg2Step1: false,
  eg2Step2: false,
  p2Slope1Done: [],
  p2Slope2Done: [],
  ex2DoneIds: [],
  f8Perp: false,
  eg3Step1: false,
  p3SlopeDone: [],
  ex3DoneIds: [],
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
        // Ignore audio errors
      }
    },
    [enabled]
  );
}

interface ParallelProblem {
  id: number;
  prompt: ReactNode;
  step1Tex: string;
  mAns: string[];
  mDisplay: ReactNode;
  step2Tex: string;
  kAns: string[];
  kDisplay: ReactNode;
  hintM: string;
  hintK: string;
}

const PRACTICE_1_PROBLEMS: ParallelProblem[] = [
  {
    id: 0,
    prompt: (
      <>
        直線 <Tex math="L_1" /> 過 <Tex math="(0, 1)" />、<Tex math="(2, 7)" />，直線 <Tex math="L_2" /> 過{' '}
        <Tex math="(1, 0)" />、<Tex math="(3, k)" /> 且 <Tex math="L_1 \parallel L_2" />，求{' '}
        <Tex math="k" />：
      </>
    ),
    step1Tex: 'm_1 = \\frac{7 - 1}{2 - 0} =',
    mAns: ['3'],
    mDisplay: <Tex math="3" />,
    step2Tex: '\\frac{k - 0}{3 - 1} = 3 \\;\\Longrightarrow\\; \\frac{k}{2} = 3 \\;\\Longrightarrow\\; k =',
    kAns: ['6'],
    kDisplay: <Tex math="6" />,
    hintM: '分子 7 − 1 = 6，分母 2 − 0 = 2，得 m₁ = 3。',
    hintK: '由 k/2 = 3 得 k = 6。',
  },
  {
    id: 1,
    prompt: (
      <>
        直線 <Tex math="L_1" /> 過 <Tex math="(1, 5)" />、<Tex math="(3, 1)" />，直線 <Tex math="L_2" /> 過{' '}
        <Tex math="(0, 2)" />、<Tex math="(4, k)" /> 且 <Tex math="L_1 \parallel L_2" />，求{' '}
        <Tex math="k" />：
      </>
    ),
    step1Tex: 'm_1 = \\frac{1 - 5}{3 - 1} =',
    mAns: ['-2'],
    mDisplay: <Tex math="-2" />,
    step2Tex: '\\frac{k - 2}{4 - 0} = -2 \\;\\Longrightarrow\\; \\frac{k - 2}{4} = -2 \\;\\Longrightarrow\\; k =',
    kAns: ['-6'],
    kDisplay: <Tex math="-6" />,
    hintM: '分子 1 − 5 = −4，分母 3 − 1 = 2，得 m₁ = −2。',
    hintK: '兩邊同乘 4 得 k − 2 = −8，所以 k = −6。',
  },
  {
    id: 2,
    prompt: (
      <>
        直線 <Tex math="L_1" /> 過 <Tex math="(-2, 1)" />、<Tex math="(2, 3)" />，直線 <Tex math="L_2" /> 過{' '}
        <Tex math="(0, -1)" />、<Tex math="(6, k)" /> 且 <Tex math="L_1 \parallel L_2" />，求{' '}
        <Tex math="k" />：
      </>
    ),
    step1Tex: 'm_1 = \\frac{3 - 1}{2 - (-2)} =',
    mAns: ['1/2', '0.5'],
    mDisplay: <Tex math="\frac{1}{2}" />,
    step2Tex: '\\frac{k - (-1)}{6 - 0} = \\frac{1}{2} \\;\\Longrightarrow\\; \\frac{k + 1}{6} = \\frac{1}{2} \\;\\Longrightarrow\\; k =',
    kAns: ['2'],
    kDisplay: <Tex math="2" />,
    hintM: '分子 3 − 1 = 2，分母 2 − (−2) = 4，約分得 1/2。',
    hintK: '兩邊同乘 6 得 k + 1 = 3，所以 k = 2。',
  },
];

interface PerpProblem {
  id: number;
  prompt: ReactNode;
  step1Tex: string;
  m1Ans: string[];
  m1Display: ReactNode;
  m2Ans: string[];
  m2Display: ReactNode;
  step3Tex: string;
  kAns: string[];
  kDisplay: ReactNode;
  hint1: string;
  hint2: string;
  hint3: string;
}

const PRACTICE_2_PROBLEMS: PerpProblem[] = [
  {
    id: 0,
    prompt: (
      <>
        已知 <Tex math="A(0, 1)" />、<Tex math="B(2, 5)" />、<Tex math="C(6, k)" /> 且{' '}
        <Tex math="\overline{AB} \perp \overline{BC}" />，逐步求出 <Tex math="k" />：
      </>
    ),
    step1Tex: 'm_{AB} = \\frac{5 - 1}{2 - 0} =',
    m1Ans: ['2'],
    m1Display: <Tex math="2" />,
    m2Ans: ['-1/2', '-0.5'],
    m2Display: <Tex math="-\frac{1}{2}" />,
    step3Tex: '\\frac{k - 5}{6 - 2} = -\\frac{1}{2} \\;\\Longrightarrow\\; \\frac{k - 5}{4} = -\\frac{1}{2} \\;\\Longrightarrow\\; k =',
    kAns: ['3'],
    kDisplay: <Tex math="3" />,
    hint1: '由 A(0, 1) 與 B(2, 5) 得 (5 − 1)/(2 − 0) = 2。',
    hint2: '垂直斜率為 2 的負倒數：分子分母倒轉再變號得 −1/2。',
    hint3: '兩邊同乘 4 得 k − 5 = −2，所以 k = 3。',
  },
  {
    id: 1,
    prompt: (
      <>
        已知 <Tex math="A(1, 4)" />、<Tex math="B(4, 1)" />、<Tex math="C(6, k)" /> 且{' '}
        <Tex math="\overline{AB} \perp \overline{BC}" />，逐步求出 <Tex math="k" />：
      </>
    ),
    step1Tex: 'm_{AB} = \\frac{1 - 4}{4 - 1} =',
    m1Ans: ['-1'],
    m1Display: <Tex math="-1" />,
    m2Ans: ['1'],
    m2Display: <Tex math="1" />,
    step3Tex: '\\frac{k - 1}{6 - 4} = 1 \\;\\Longrightarrow\\; \\frac{k - 1}{2} = 1 \\;\\Longrightarrow\\; k =',
    kAns: ['3'],
    kDisplay: <Tex math="3" />,
    hint1: '由 A(1, 4) 與 B(4, 1) 得 −3/3 = −1。',
    hint2: '−1 的負倒數是 1（因為 (−1) × 1 = −1）。',
    hint3: '由 (k − 1)/2 = 1 得 k − 1 = 2，所以 k = 3。',
  },
  {
    id: 2,
    prompt: (
      <>
        已知 <Tex math="A(-1, 0)" />、<Tex math="B(2, 2)" />、<Tex math="C(4, k)" /> 且{' '}
        <Tex math="\overline{AB} \perp \overline{BC}" />，逐步求出 <Tex math="k" />：
      </>
    ),
    step1Tex: 'm_{AB} = \\frac{2 - 0}{2 - (-1)} =',
    m1Ans: ['2/3'],
    m1Display: <Tex math="\frac{2}{3}" />,
    m2Ans: ['-3/2', '-1.5'],
    m2Display: <Tex math="-\frac{3}{2}" />,
    step3Tex: '\\frac{k - 2}{4 - 2} = -\\frac{3}{2} \\;\\Longrightarrow\\; \\frac{k - 2}{2} = -\\frac{3}{2} \\;\\Longrightarrow\\; k =',
    kAns: ['-1'],
    kDisplay: <Tex math="-1" />,
    hint1: '由 A(−1, 0) 與 B(2, 2) 得 2/3。',
    hint2: '2/3 倒過來再加負號，得 −3/2。',
    hint3: '分母剛好都是 2，得 k − 2 = −3，所以 k = −1。',
  },
];

interface BisectorProblem {
  id: number;
  prompt: ReactNode;
  step1Tex: string;
  mAns: string[];
  mDisplay: ReactNode;
  pAns: string[];
  pDisplay: ReactNode;
  hint1: string;
  hint2: string;
}

const PRACTICE_3_PROBLEMS: BisectorProblem[] = [
  {
    id: 0,
    prompt: (
      <>
        已知 <Tex math="A(1, 2)" />、<Tex math="B(5, 4)" />，逐步求出線段 <Tex math="\overline{AB}" /> 的斜率與中垂線斜率{' '}
        <Tex math="m_\perp" />：
      </>
    ),
    step1Tex: 'm_{AB} = \\frac{4 - 2}{5 - 1} =',
    mAns: ['1/2', '0.5'],
    mDisplay: <Tex math="\frac{1}{2}" />,
    pAns: ['-2'],
    pDisplay: <Tex math="-2" />,
    hint1: '分子 4 − 2 = 2，分母 5 − 1 = 4，約分得 1/2。',
    hint2: '1/2 取負倒數：倒轉變號得 −2。',
  },
  {
    id: 1,
    prompt: (
      <>
        已知 <Tex math="A(-1, 5)" />、<Tex math="B(2, -4)" />，逐步求出 <Tex math="m_{AB}" /> 與中垂線斜率{' '}
        <Tex math="m_\perp" />：
      </>
    ),
    step1Tex: 'm_{AB} = \\frac{-4 - 5}{2 - (-1)} =',
    mAns: ['-3'],
    mDisplay: <Tex math="-3" />,
    pAns: ['1/3'],
    pDisplay: <Tex math="\frac{1}{3}" />,
    hint1: '分子 −9、分母 3，相除得 −3。',
    hint2: '−3 取負倒數得正的 1/3。',
  },
  {
    id: 2,
    prompt: (
      <>
        已知 <Tex math="A(0, -2)" />、<Tex math="B(3, 2)" />，逐步求出 <Tex math="m_{AB}" /> 與中垂線斜率{' '}
        <Tex math="m_\perp" />：
      </>
    ),
    step1Tex: 'm_{AB} = \\frac{2 - (-2)}{3 - 0} =',
    mAns: ['4/3'],
    mDisplay: <Tex math="\frac{4}{3}" />,
    pAns: ['-3/4', '-0.75'],
    pDisplay: <Tex math="-\frac{3}{4}" />,
    hint1: '分子 2 − (−2) = 4，分母 3 − 0 = 3，得 4/3。',
    hint2: '4/3 倒轉再變號得 −3/4。',
  },
];

interface SlopeLesson2Props {
  chapter: BookChapterMeta;
  lesson: BookLessonMeta;
  onBack: () => void;
  onOpenAid: (slug: string) => void;
  onSelectLesson: (lessonId: string) => void;
}

export function SlopeLesson2({
  chapter,
  lesson,
  onBack,
  onOpenAid,
  onSelectLesson,
}: SlopeLesson2Props) {
  const { st, setSt, teacherExpand, toggleTeacher, resetSession, revision } = useLessonSession(STORAGE_KEY, INIT_STATE);
  const [soundOn, setSoundOn] = useState(false);

  const [hl, setHl] = useState<string | null>(null);
  const [demoSeq, setDemoSeq] = useState<Record<string, number>>({});
  const [toast, setToast] = useState<TutorToast | null>(null);
  const { p1Idx, p2Idx, p3Idx } = st;

  const toastTimer = useRef<number | null>(null);
  const chime = useBookSound(soundOn);

  const sayBear = useCallback((tone: 'good' | 'try' | 'info', msg?: string) => {
    const defaults = {
      good: ['漂亮！這個觀念完全抓穩了。', '很好，順著這步繼續往下看！'],
      try: ['再試試看，隨時可以點我拿提示。'],
      info: ['看看右圖剛剛發生的變化！'],
    };
    const pool = defaults[tone];
    const text = msg ?? pool[Math.floor(Math.random() * pool.length)];
    setToast({ id: Date.now(), tone, text });
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 4400);
  }, []);

  const unlockBeat = (nextBeat: number) => {
    setSt((prev) => (prev.beat >= nextBeat ? prev : { ...prev, beat: nextBeat }));
    chime('section');
  };

  const triggerDemo = (key: string) => {
    chime('ok');
    setDemoSeq((s) => ({ ...s, [key]: (s[key] || 0) + 1 }));
  };

  const vis = (b: number) => teacherExpand || st.beat >= b;

  useAdvanceWhen(!teacherExpand && st.f6Coincident && st.beat === 2, () => unlockBeat(3), 1300);
  useAdvanceWhen(!teacherExpand && st.d5Swap && st.d5Prod && st.beat === 5, () => unlockBeat(6));

  useAdvanceWhen(!teacherExpand && st.f8Perp && st.beat === 7, () => unlockBeat(8));

  const p1 = PRACTICE_1_PROBLEMS[p1Idx];
  const p1Step1Done = st.p1SlopeDone.includes(p1.id);
  const p1Solved = st.ex1DoneIds.includes(p1.id);

  const p2 = PRACTICE_2_PROBLEMS[p2Idx];
  const p2Step1Done = st.p2Slope1Done.includes(p2.id);
  const p2Step2Done = st.p2Slope2Done.includes(p2.id);
  const p2Solved = st.ex2DoneIds.includes(p2.id);

  const p3 = PRACTICE_3_PROBLEMS[p3Idx];
  const p3Step1Done = st.p3SlopeDone.includes(p3.id);
  const p3Solved = st.ex3DoneIds.includes(p3.id);

  const activeHelp: ActiveStepHelp | null = (() => {
    if (st.beat === 1) {
      return {
        hint: '想想看：如果把橘線往上移，移到剛好疊在藍線上面會發生什麼事？',
        demoLabel: '直接看結論並開放滑桿',
        onDemo: () => {
          chime('ok');
          setSt((p) => ({ ...p, p1Predict: 'maybe', beat: Math.max(p.beat, 2) }));
        },
      };
    }
    if (st.beat === 2 && !st.f6Coincident) {
      return {
        hint: '把右圖下方的「移動橘線高度」滑桿拉到 b = 1，兩條線就會完全疊成同一條！',
        demoLabel: '幫我拉到重合 (b = 1)',
        onDemo: () => triggerDemo('f6'),
      };
    }
    if (st.beat === 2) return { hint: '重合時兩條線共用所有的點。' };
    if (st.beat === 3 && !st.eg1Step1) return { hint: '先從已知的兩點算出斜率，再比較另一條線。' };
    if (st.beat === 6 && !st.eg2Step2) return { hint: '把分子分母互換，再變一個符號。比較相乘的結果。' };
    if (st.beat === 8 && !st.eg3Step1) return { hint: '先算線段的斜率。它和中垂線的斜率相乘等於 −1。' };
    if (st.beat === 3) {
      return {
        hint: p1Step1Done ? p1.hintK : p1.hintM,
        demoLabel: '完成隨堂練習 1 並繼續',
        onDemo: () => {
          chime('ok');
          setSt((p) => ({
            ...p,
            beat: Math.max(p.beat, 4),
            p1SlopeDone: p.p1SlopeDone.includes(p1.id) ? p.p1SlopeDone : [...p.p1SlopeDone, p1.id],
            ex1DoneIds: p.ex1DoneIds.includes(p1.id) ? p.ex1DoneIds : [...p.ex1DoneIds, p1.id],
          }));
        },
      };
    }
    if (st.beat === 4) {
      return {
        hint: '原本往右 3、往上 2 的斜坡，逆時針轉 90° 後會變成往左 2、往上 3！先猜一個再看旋轉動畫。',
        demoLabel: '播放 90° 旋轉動畫',
        onDemo: () => {
          chime('ok');
          setSt((p) => ({ ...p, p4Predict: 'neg-recip', beat: Math.max(p.beat, 5) }));
          triggerDemo('f7');
        },
      };
    }
    if (st.beat === 5) {
      return {
        hint: '原斜率 2/3，轉 90° 後變成 −3/2，兩者相乘 (2/3) × (−3/2) = −1！',
        demoLabel: '完成垂直結論填空',
        onDemo: () => {
          chime('ok');
          setSt((p) => ({ ...p, d5Swap: true, d5Prod: true }));
        },
      };
    }
    if (st.beat === 6) {
      return {
        hint: !p2Step1Done ? p2.hint1 : !p2Step2Done ? p2.hint2 : p2.hint3,
        demoLabel: '完成隨堂練習 2 並繼續',
        onDemo: () => {
          chime('ok');
          setSt((p) => ({
            ...p,
            beat: Math.max(p.beat, 7),
            p2Slope1Done: p.p2Slope1Done.includes(p2.id) ? p.p2Slope1Done : [...p.p2Slope1Done, p2.id],
            p2Slope2Done: p.p2Slope2Done.includes(p2.id) ? p.p2Slope2Done : [...p.p2Slope2Done, p2.id],
            ex2DoneIds: p.ex2DoneIds.includes(p2.id) ? p.ex2DoneIds : [...p.ex2DoneIds, p2.id],
          }));
        },
      };
    }
    if (st.beat === 7) {
      return {
        hint: '線段 AB 斜率為 2/3，把過中點 M 的直線轉到斜率 −3/2（約 124°）就會卡進直角！',
        demoLabel: '幫我轉到垂直位置',
        onDemo: () => triggerDemo('f8'),
      };
    }
    if (st.beat === 8) {
      return {
        hint: p3Step1Done ? p3.hint2 : p3.hint1,
        demoLabel: '完成隨堂練習 3',
        onDemo: () => {
          chime('section');
          setSt((p) => ({
            ...p,
            beat: Math.max(p.beat, 9),
            p3SlopeDone: p.p3SlopeDone.includes(p3.id) ? p.p3SlopeDone : [...p.p3SlopeDone, p3.id],
            ex3DoneIds: p.ex3DoneIds.includes(p3.id) ? p.ex3DoneIds : [...p.ex3DoneIds, p3.id],
          }));
        },
      };
    }
    return { hint: '恭喜完成 3-1.2！可以換組數字多練，或點下方按鈕複習 3-1.1。' };
  })();

  const p1Options: PredictOption[] = [
    {
      id: 'always',
      label: '一定永不相交（必平行）',
      correct: false,
      feedback: '如果橘線剛好平移到跟藍線完全疊在一起呢？這時它們有無窮多個交點，叫做「重合」！',
    },
    {
      id: 'maybe',
      label: '不一定，有可能疊成同一條線',
      correct: true,
      feedback: '沒錯！斜率相同只保證「方向一樣」，還可能完全疊合在一起（重合）！',
    },
  ];

  const p4Options: PredictOption[] = [
    {
      id: 'recip',
      label: '3/2（分子分母倒過來）',
      correct: false,
      feedback: '看右圖旋轉後的紅線：原本向右上爬（正），轉 90° 後變成向右下溜，符號也要變負！',
    },
    {
      id: 'neg',
      label: '−2/3（直接加個負號）',
      correct: false,
      feedback: '看右圖紅色三角形：不只變負，原本的「寬 3」站起來變成「高 3」，寬高也互換了！',
    },
    {
      id: 'neg-recip',
      label: '−3/2（倒過來再變號）',
      correct: true,
      feedback: '看右圖紅色三角形：寬 3 變高 3、高 2 變寬 −2，斜率正好變成 −3/2！',
    },
  ];

  // Estimated reading seconds before each action. Extra variants do not add to the workload.
  const progress = lessonProgress(st.beat>=9, [
    [!!st.p1Predict, 'choice', 18],
    [st.f6Coincident, 'figure', 19],
    [st.eg1Step1, 'choice', 30],
    [st.p1SlopeDone.length>0, 'blank', 13],
    [st.ex1DoneIds.length>0, 'blank', 6],
    [!!st.p4Predict, 'choice', 16],
    [st.f7Reached90, 'figure', 10],
    [st.d5Swap, 'choice', 20],
    [st.d5Prod, 'choice', 12],
    [st.eg2Step1, 'choice', 28],
    [st.eg2Step2, 'choice', 13],
    [st.p2Slope1Done.length>0, 'blank', 16],
    [st.p2Slope2Done.length>0, 'blank', 4],
    [st.ex2DoneIds.length>0, 'blank', 8],
    [st.f8Perp, 'figure', 23],
    [st.eg3Step1, 'choice', 20],
    [st.p3SlopeDone.length>0, 'blank', 14],
    [st.ex3DoneIds.length>0, 'blank', 9],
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
        setDemoSeq({});
        setToast(null);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }}
      onBack={onBack}
      onSelectLesson={onSelectLesson}
    >
      {/* ==================== 拍 1 ～ 拍 2：平行與重合（左文右圖：圖 3-6） ==================== */}
      <StepReveal id="beat-1" visible={true}>
        <EditorialRow
          figurePosition="right"
          prose={
            <>
              <p className="book-prose">

                <CrossPill id="par-l1" activeId={hl} onHover={setHl} color="indigo">
                  藍線 <Tex math="L_1" />
                </CrossPill>{' '}
                與{' '}
                <CrossPill id="par-l2" activeId={hl} onHover={setHl} color="amber">
                  橘線 <Tex math="L_2" />
                </CrossPill>{' '}
                的<Term id="斜率" />都是 <Tex math="\frac{1}{2}" />。
              </p>

              <PredictCard
                prompt="只要兩條直線的斜率相等，它們就一定永不相交嗎？"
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
                    拖動橘線的滑桿，讓兩線的{' '}
                    <CrossPill id="par-gap" activeId={hl} onHover={setHl} color="sky">
                      上下高度差
                    </CrossPill>
                    變成 0。
                  </p>
                  <SubReveal visible={st.f6Coincident || vis(3)}>
                    <p className="book-prose">
                      當 <Tex math="b=1" />，兩線<b>重合</b>。所以斜率相同的兩條直線要<b>相異</b>才平行。
                      兩條相異的<Term id="鉛直線" />也平行，但沒有斜率。
                    </p>
                  </SubReveal>
              </SubReveal>
            </>
          }
          figure={
            <FramelessFigure
              className="drawing-first" figNum="圖 3-6"
              caption={
                <>
                  斜率同為 <Tex dfrac={false} math="\frac{1}{2}" /> 的兩條直線。
                </>
              }
            >
              <ParallelCoincidentFigure
                showControls={vis(2)}
                coincidentReached={st.f6Coincident}
                demoSeq={demoSeq.f6}
                highlight={hl}
                onHighlight={setHl}
                onCoincidentReached={() => {
                  chime('ok');
                  setSt((p) => ({ ...p, f6Coincident: true }));
                  sayBear('good', '完全疊合了！這就是為什麼要區分「平行」與「重合」。');
                }}
              />
            </FramelessFigure>
          }
        />
      </StepReveal>

      {/* ==================== 拍 3：互動微參與範例 1 ＋ 逐步列式隨堂練習 1 ==================== */}
      <StepReveal id="beat-3" visible={vis(3)}>
        <div className="pt-4 space-y-5">
          <ExampleCard
            num={1}
            title="利用平行條件求未知數"
            problem={
              <>
                直線 <Tex math="L_1" /> 過 <Tex math="(1, 2)" />、<Tex math="(4, 4)" />，直線 <Tex math="L_2" /> 過{' '}
                <Tex math="(0, 1)" />、<Tex math="(6, k)" />。若 <Tex math="L_1 \parallel L_2" />，求{' '}
                <Tex math="k" /> 的值。
              </>
            }
            solution={
              <>
                <div className="space-y-1.5">
                  <div>① 先算 <Tex math="L_1" /> 的斜率：</div>
                  <div className="pl-6">
                    <Tex math="m_1 = \frac{4 - 2}{4 - 1} = \frac{2}{3}" />
                  </div>
                </div>
                <div>
                  ② 因為 <Tex math="L_1 \parallel L_2" />，兩線斜率必{' '}
                  <InlineDropdown
                    options={[
                      { value: 'eq', label: '相等' },
                      {
                        value: 'opp',
                        label: '互為負數',
                        wrongHint: '平行代表傾斜方向完全相同，斜率應該相等喔！',
                      },
                    ]}
                    answer="eq"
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
                  ：
                </div>
                <SubReveal visible={Boolean((st.eg1Step1 || teacherExpand))} className="pl-6 space-y-2">
                    <div>
                      <Tex math="\frac{k - 1}{6 - 0} = \frac{2}{3} \;\Longrightarrow\; \frac{k - 1}{6} = \frac{2}{3} \;\Longrightarrow\; k - 1 = 4" />
                    </div>
                    <div>
                      故 <b><Tex math="k = 5" /></b>（檢驗：(0, 1) 與 (1, 2) 斜率為 1 ≠ <Tex math="\frac{2}{3}" />，確實不重合）。
                    </div>
                </SubReveal>
              </>
            }
          />

          <PracticeCard
            num={1}
            ready={st.eg1Step1 || vis(4)}
            title={`逐步列式 · 第 ${p1Idx + 1} / ${PRACTICE_1_PROBLEMS.length} 組`}
            solved={p1Solved}
            onSwap={() => setSt((p) => ({ ...p, p1Idx: (p.p1Idx + 1) % PRACTICE_1_PROBLEMS.length }))}
          >
            <p className="book-prose">{p1.prompt}</p>
            <PracticeWorkArea solved={p1Solved}>
              <div className="space-y-4">
                <div className="flex items-center flex-wrap gap-2.5">
                  <span className="text-[15px] font-bold text-stone-500 w-[68px] shrink-0">① 先算</span>
                  <Tex math={p1.step1Tex} />
                  <InlineMathPad
                    key={`p1m-${p1.id}`}
                    answers={p1.mAns}
                    display={p1.mDisplay}
                    solved={p1Step1Done}
                    hint={p1.hintM}
                    onSolved={() => {
                      chime('ok');
                      setSt((p) => ({
                        ...p,
                        p1SlopeDone: p.p1SlopeDone.includes(p1.id) ? p.p1SlopeDone : [...p.p1SlopeDone, p1.id],
                      }));
                    }}
                    onWrong={(h) => {
                      chime('gentle');
                      sayBear('try', h);
                    }}
                  />
                </div>

                <SubReveal visible={Boolean((p1Step1Done || teacherExpand))} className="pt-3 border-t border-stone-300/60 flex items-center flex-wrap gap-2.5">
                    <span className="text-[15px] font-bold text-stone-500 w-[68px] shrink-0">② 列式</span>
                    <Tex math={p1.step2Tex} />
                    <InlineMathPad
                      key={`p1k-${p1.id}`}
                      answers={p1.kAns}
                      display={p1.kDisplay}
                      solved={p1Solved}
                      hint={p1.hintK}
                      onSolved={() => {
                        chime('ok');
                        setSt((p) => ({
                          ...p,
                          beat: Math.max(p.beat, 4),
                          ex1DoneIds: p.ex1DoneIds.includes(p1.id) ? p.ex1DoneIds : [...p.ex1DoneIds, p1.id],
                        }));
                        sayBear('good', '計算正確！接下來看看兩條線「垂直 90°」藏著什麼秘密。');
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

      {/* ==================== 拍 4 ～ 拍 5：90° 旋轉無字證明（左文右圖：圖 3-7） ==================== */}
      <StepReveal id="beat-4" pause={1000} visible={vis(4)}>
        <div className="pt-12 border-t border-stone-200/70">
          <EditorialRow
            figurePosition="right"
            prose={
              <>
                <p className="book-prose">
                  看看圖中的{' '}
                  <CrossPill id="rot-orig" activeId={hl} onHover={setHl} color="indigo">
                    藍色三角形（寬 +3、高 +2）
                  </CrossPill>
                  ，它原本的斜率是 <Tex math="\frac{2}{3}" />。
                </p>

                <PredictCard
                  prompt="逆時針轉 90° 後，新斜率是多少？"
                  options={p4Options}
                  pickedId={st.p4Predict}
                  onPick={(opt) => {
                    chime(opt.correct ? 'ok' : 'gentle');
                    setSt((p) => ({
                      ...p,
                      p4Predict: opt.id,
                      beat: Math.max(p.beat, 5),
                    }));
                    triggerDemo('f7');
                  }}
                />

                <SubReveal visible={(vis(5) && st.f7Reached90) || vis(6)} pause={350} className="space-y-4 pt-1">
                    <p className="book-prose">
                      旋轉後得到{' '}
                      <CrossPill id="rot-new" activeId={hl} onHover={setHl} color="rose">
                        紅色三角形（向左 2、向上 3）
                      </CrossPill>
                      與{' '}
                      <CrossPill id="rot-right" activeId={hl} onHover={setHl} color="emerald">
                        直角記號
                      </CrossPill>
                      。原本的水平、鉛直位移經過旋轉後會{' '}
                      <InlineDropdown
                        options={[
                          { value: 'swap', label: '互換後一項變號' },
                          {
                            value: 'same',
                            label: '保持不變',
                            wrongHint: '仔細看藍色 (寬+3, 高+2) 轉成紅色 (寬−2, 高+3) 喔！',
                          },
                        ]}
                        answer="swap"
                        solved={st.d5Swap}
                        onSolved={() => {
                          chime('ok');
                          setSt((p) => ({ ...p, d5Swap: true }));
                        }}
                        onWrong={(h) => {
                          chime('gentle');
                          sayBear('try', h);
                        }}
                      />
                      。
                    </p>
                    <SubReveal visible={st.d5Swap || vis(6)}>
                    <p className="book-prose">
                      把兩條斜線的斜率相乘，<Tex math="\frac{2}{3} \cdot \left(-\frac{3}{2}\right)=" />{' '}
                      <InlineDropdown
                        options={[
                          { value: 'm1', label: '−1' },
                          {
                            value: 'p1',
                            label: '1',
                            wrongHint: '一正一負相乘（2/3 × (−3/2)）會是負數喔！',
                          },
                          {
                            value: 'z0',
                            label: '0',
                            wrongHint: '兩個非零數相乘不會變成 0 喔！',
                          },
                        ]}
                        answer="m1"
                        solved={st.d5Prod}
                        onSolved={() => {
                          chime('ok');
                          setSt((p) => ({ ...p, d5Prod: true }));
                        }}
                        onWrong={(h) => {
                          chime('gentle');
                          sayBear('try', h);
                        }}
                      />
                      。
                    </p>

                    </SubReveal>
                    <SubReveal visible={st.d5Prod || vis(6)} className="space-y-2">
                    <EqBlock label="兩斜線垂直時，斜率互為負倒數" accent="emerald">
                      <Tex math="L_1 \perp L_2 \;\Longleftrightarrow\; m_1 \cdot m_2 = -1" display />
                    </EqBlock>

                    <p className="text-[15.5px] text-stone-500 leading-relaxed">
                      特例提醒：一條水平線（<Tex math="m = 0" />）與一條鉛直線（斜率不存在）雖然不能相乘，但兩者顯然也互相垂直。
                    </p>
                    </SubReveal>
                </SubReveal>
              </>
            }
            figure={
              <FramelessFigure
                className="drawing-first" figNum="圖 3-7"
                caption={
                  <>
                    將斜率 <Tex dfrac={false} math="\frac{2}{3}" /> 的直角三角形逆時針旋轉 90°。
                  </>
                }
              >
                <PerpRotateProofFigure
                  reached90={st.f7Reached90 || vis(6)}
                  showControls={vis(5)}
                  demoSeq={demoSeq.f7 || (st.p4Predict && !st.f7Reached90 ? 1 : 0)}
                  highlight={hl}
                  onHighlight={setHl}
                  onReached90={() => setSt((p) => ({ ...p, f7Reached90: true }))}
                />
              </FramelessFigure>
            }
          />
        </div>
      </StepReveal>

      {/* ==================== 拍 6：互動微參與範例 2 ＋ 三步列式隨堂練習 2 ==================== */}
      <StepReveal id="beat-6" visible={vis(6)}>
        <div className="pt-4 space-y-5">
          <ExampleCard
            num={2}
            title="快速求負倒數與直角三角形檢驗"
            problem={
              <>
                (1) 若原斜率為 <Tex math="-\frac{3}{4}" />，與它垂直的直線斜率為何？
                <br />
                (2) 已知 <Tex math="A(0, 0)" />、<Tex math="B(2, 4)" />、<Tex math="C(6, 2)" />，試檢驗{' '}
                <Tex math="\triangle ABC" /> 在哪個頂點形成直角。
              </>
            }
            solution={
              <>
                <div>
                  (1) 把 <Tex math="-\frac{3}{4}" /> 分子分母倒轉再變號，得垂直斜率為{' '}
                  <InlineDropdown
                    options={[
                      { value: '4/3', label: '4/3' },
                      {
                        value: '-4/3',
                        label: '−4/3',
                        wrongHint: '別忘了「變號」喔！原本是負數，負倒數會變成正數！',
                      },
                      {
                        value: '3/4',
                        label: '3/4',
                        wrongHint: '除了變號，分子分母也要倒過來！',
                      },
                    ]}
                    answer="4/3"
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

                <SubReveal visible={Boolean((st.eg2Step1 || teacherExpand))} className="space-y-2 pt-1">
                    <div>(2) 分別計算兩邊斜率：</div>
                    <div className="pl-6 space-y-1.5">
                      <div>
                        <Tex math="m_{AB} = \frac{4 - 0}{2 - 0} = 2" />，　
                        <Tex math="m_{BC} = \frac{2 - 4}{6 - 2} = -\frac{1}{2}" />
                      </div>
                      <div>
                        相乘檢查：<Tex math="m_{AB} \cdot m_{BC} = 2 \times \left(-\frac{1}{2}\right) = -1" />，故{' '}
                        <InlineDropdown
                          options={[
                            { value: 'B', label: '∠B = 90°' },
                            {
                              value: 'A',
                              label: '∠A = 90°',
                              wrongHint: '是 AB 與 BC 兩邊垂直，它們共用的頂點是 B 喔！',
                            },
                          ]}
                          answer="B"
                          solved={st.eg2Step2 || teacherExpand}
                          onSolved={() => {
                            chime('ok');
                            setSt((p) => ({ ...p, eg2Step2: true }));
                          }}
                          onWrong={(h) => {
                            chime('gentle');
                            sayBear('try', h);
                          }}
                        />
                        。
                      </div>
                    </div>
                </SubReveal>
              </>
            }
          />

          <PracticeCard
            num={2}
            ready={st.eg2Step2 || vis(7)}
            title={`三步列式 · 第 ${p2Idx + 1} / ${PRACTICE_2_PROBLEMS.length} 組`}
            solved={p2Solved}
            onSwap={() => setSt((p) => ({ ...p, p2Idx: (p.p2Idx + 1) % PRACTICE_2_PROBLEMS.length }))}
          >
            <p className="book-prose">{p2.prompt}</p>
            <PracticeWorkArea solved={p2Solved}>
              <div className="space-y-4">
                <div className="flex items-center flex-wrap gap-2.5">
                  <span className="text-[15px] font-bold text-stone-500 w-[84px] shrink-0">① 先算</span>
                  <Tex math={p2.step1Tex} />
                  <InlineMathPad
                    key={`p2m1-${p2.id}`}
                    answers={p2.m1Ans}
                    display={p2.m1Display}
                    solved={p2Step1Done}
                    hint={p2.hint1}
                    onSolved={() => {
                      chime('ok');
                      setSt((p) => ({
                        ...p,
                        p2Slope1Done: p.p2Slope1Done.includes(p2.id) ? p.p2Slope1Done : [...p.p2Slope1Done, p2.id],
                      }));
                    }}
                    onWrong={(h) => {
                      chime('gentle');
                      sayBear('try', h);
                    }}
                  />
                </div>

                <SubReveal visible={Boolean((p2Step1Done || teacherExpand))} className="pt-3 border-t border-stone-300/60 flex items-center flex-wrap gap-2.5">
                    <span className="text-[15px] font-bold text-stone-500 w-[84px] shrink-0">② 負倒數</span>
                    <Tex math="m_{BC} =" />
                    <InlineMathPad
                      key={`p2m2-${p2.id}`}
                      answers={p2.m2Ans}
                      display={p2.m2Display}
                      solved={p2Step2Done}
                      hint={p2.hint2}
                      onSolved={() => {
                        chime('ok');
                        setSt((p) => ({
                          ...p,
                          p2Slope2Done: p.p2Slope2Done.includes(p2.id) ? p.p2Slope2Done : [...p.p2Slope2Done, p2.id],
                        }));
                      }}
                      onWrong={(h) => {
                        chime('gentle');
                        sayBear('try', h);
                      }}
                    />
                </SubReveal>

                <SubReveal visible={Boolean((p2Step2Done || teacherExpand))} className="pt-3 border-t border-stone-300/60 flex items-center flex-wrap gap-2.5">
                    <span className="text-[15px] font-bold text-stone-500 w-[84px] shrink-0">③ 求 k</span>
                    <Tex math={p2.step3Tex} />
                    <InlineMathPad
                      key={`p2k-${p2.id}`}
                      answers={p2.kAns}
                      display={p2.kDisplay}
                      solved={p2Solved}
                      hint={p2.hint3}
                      onSolved={() => {
                        chime('ok');
                        setSt((p) => ({
                          ...p,
                          beat: Math.max(p.beat, 7),
                          ex2DoneIds: p.ex2DoneIds.includes(p2.id) ? p.ex2DoneIds : [...p.ex2DoneIds, p2.id],
                        }));
                        sayBear('good', '三步列式全對！最後來認識垂直最經典的幾何應用——中垂線。');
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

      {/* ==================== 拍 7：線段中垂線（左文右圖：圖 3-8） ==================== */}
      <StepReveal id="beat-7" pause={1000} visible={vis(7)}>
        <div className="pt-12 border-t border-stone-200/70">
          <EditorialRow
            figurePosition="right"
            prose={
              <>
                <p className="book-prose">
                  一條線怎樣才能把線段<b>垂直平分</b>？
                </p>
                <p className="book-prose">
                  想畫出{' '}
                  <CrossPill id="bis-ab" activeId={hl} onHover={setHl} color="indigo">
                    線段 AB
                  </CrossPill>{' '}
                  唯一的中垂線，只需要抓住兩個條件：它必須通過{' '}
                  <CrossPill id="bis-mid" activeId={hl} onHover={setHl} color="emerald">
                    中點 M
                  </CrossPill>
                  ，並且與線段 AB 形成{' '}
                  <CrossPill id="bis-perp" activeId={hl} onHover={setHl} color="rose">
                    90° 垂直
                  </CrossPill>
                  。
                </p>
                <p className="book-prose">
                  滑動右圖下方的滑桿，把過中點 M(1, 1) 的直線轉到剛好與 AB 成 90° 直角。
                </p>
              </>
            }
            figure={
              <FramelessFigure figNum="圖 3-8" caption="中垂線同時通過中點 M 且與線段 AB 垂直。">
                <PerpBisectorFigure
                  solved={st.f8Perp}
                  demoSeq={demoSeq.f8}
                  highlight={hl}
                  onHighlight={setHl}
                  onSolved={() => {
                    chime('ok');
                    setSt((p) => ({ ...p, f8Perp: true }));
                    sayBear('good', '卡進 90° 了！過中點 M(1, 1) 且斜率為 −3/2，這就是 AB 的中垂線！');
                  }}
                />
              </FramelessFigure>
            }
          />
        </div>
      </StepReveal>

      {/* ==================== 拍 8 ～ 拍 9：範例 3 ＋ 隨堂練習 3 ＋ 重點整理 ==================== */}
      <StepReveal id="beat-8" visible={vis(8)}>
        <div className="pt-4 space-y-5">
          <ExampleCard
            num={3}
            title="求線段中垂線的中點與斜率"
            problem={
              <>
                已知 <Tex math="A(-2, -1)" />、<Tex math="B(4, 3)" />，求線段 <Tex math="\overline{AB}" /> 中垂線必過的中點{' '}
                <Tex math="M" /> 與斜率 <Tex math="m_\perp" />。
              </>
            }
            solution={
              <>
                <div className="space-y-1.5">
                  <div>① 求中點座標（兩點座標相加除以 2）：</div>
                  <div className="pl-6">
                    <Tex math="M = \left(\frac{-2 + 4}{2},\; \frac{-1 + 3}{2}\right) = (1, 1)" />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <div>② 先求線段斜率，再取負倒數得中垂線斜率：</div>
                  <div className="pl-6 space-y-1.5">
                    <div>
                      <Tex math="m_{AB} = \frac{3 - (-1)}{4 - (-2)} = \frac{4}{6} = \frac{2}{3}" />
                    </div>
                    <div>
                      取負倒數得中垂線斜率 <Tex math="m_\perp =" />{' '}
                      <InlineDropdown
                        options={[
                          { value: '-3/2', label: '−3/2' },
                          {
                            value: '3/2',
                            label: '3/2',
                            wrongHint: '垂直要「倒轉再變號」，正的 2/3 會變成負的 −3/2！',
                          },
                        ]}
                        answer="-3/2"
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
                    </div>
                  </div>
                </div>
              </>
            }
          />

          <PracticeCard
            num={3}
            ready={st.eg3Step1 || vis(9)}
            title={`逐步列式 · 第 ${p3Idx + 1} / ${PRACTICE_3_PROBLEMS.length} 組`}
            solved={p3Solved}
            onSwap={() => setSt((p) => ({ ...p, p3Idx: (p.p3Idx + 1) % PRACTICE_3_PROBLEMS.length }))}
          >
            <p className="book-prose">{p3.prompt}</p>
            <PracticeWorkArea solved={p3Solved}>
              <div className="space-y-4">
                <div className="flex items-center flex-wrap gap-2.5">
                  <span className="text-[15px] font-bold text-stone-500 w-[84px] shrink-0">① 線段斜率</span>
                  <Tex math={p3.step1Tex} />
                  <InlineMathPad
                    key={`p3m-${p3.id}`}
                    answers={p3.mAns}
                    display={p3.mDisplay}
                    solved={p3Step1Done}
                    hint={p3.hint1}
                    onSolved={() => {
                      chime('ok');
                      setSt((p) => ({
                        ...p,
                        p3SlopeDone: p.p3SlopeDone.includes(p3.id) ? p.p3SlopeDone : [...p.p3SlopeDone, p3.id],
                      }));
                    }}
                    onWrong={(h) => {
                      chime('gentle');
                      sayBear('try', h);
                    }}
                  />
                </div>

                <SubReveal visible={Boolean((p3Step1Done || teacherExpand))} className="pt-3 border-t border-stone-300/60 flex items-center flex-wrap gap-2.5">
                    <span className="text-[15px] font-bold text-stone-500 w-[84px] shrink-0">② 中垂線</span>
                    <Tex math="m_\perp =" />
                    <InlineMathPad
                      key={`p3p-${p3.id}`}
                      answers={p3.pAns}
                      display={p3.pDisplay}
                      solved={p3Solved}
                      hint={p3.hint2}
                      onSolved={() => {
                        chime('section');
                        setSt((p) => ({
                          ...p,
                          beat: Math.max(p.beat, 9),
                          ex3DoneIds: p.ex3DoneIds.includes(p3.id) ? p.ex3DoneIds : [...p.ex3DoneIds, p3.id],
                        }));
                        sayBear('good', '太棒了！3-1.2 全部掌握，下一課就能用斜率與定點寫出直線方程式！');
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

          {/* 拍 9：重點整理與延伸入口（隨堂 3 完成後才柔和展開） */}
          <SubReveal visible={Boolean((p3Solved || teacherExpand))} className="space-y-5 pt-2 max-w-[760px]">
              <div className="rounded-2xl bg-[#f4f1e8]/90 border border-stone-200/80 p-5 sm:p-6 space-y-3">
                <div className="inline-flex items-center gap-2 text-[13.5px] font-bold tracking-[0.1em] text-emerald-800">
                  <BookOpenCheck className="w-4 h-4 text-emerald-600" />
                  3-1.2 重點整理
                </div>
                <ul className="space-y-3 text-[16.5px] leading-relaxed text-stone-700">
                  <li>
                    • <b>平行與重合</b>：兩非鉛直直線斜率相等（<Tex math="m_1 = m_2" />）時，可能是平行或重合；兩條相異鉛直線也互相平行。
                  </li>
                  <li>
                    • <b>垂直條件</b>：兩斜線互相垂直 <Tex math="\Longleftrightarrow m_1 \cdot m_2 = -1" />（互為負倒數：倒轉再變號）。
                  </li>
                  <li>
                    • <b>垂直特例</b>：一條水平線（<Tex math="m = 0" />）與一條鉛直線（斜率不存在）彼此垂直。
                  </li>
                  <li>
                    • <b>中垂線兩要素</b>：同時通過線段中點 <Tex math="M = \left(\frac{x_1+x_2}{2},\,\frac{y_1+y_2}{2}\right)" />，且斜率為 <Tex math="m_{AB}" /> 的負倒數。
                  </li>
                </ul>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-1">
                <button
                  type="button"
                  onClick={() => onSelectLesson('1')}
                  className="group text-left rounded-xl bg-[#fffefb] hover:bg-stone-50 border border-stone-200/90 hover:border-stone-300 px-4 py-4 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-1.5 text-[14px] font-bold text-stone-700 group-hover:text-indigo-700">
                    <ArrowLeft className="w-4 h-4 shrink-0" />
                    回顧 3-1.1 斜率與共線
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => onOpenAid('slope-master')}
                  className="group text-left rounded-xl bg-[#fffefb] hover:bg-indigo-50/50 border border-stone-200/90 hover:border-indigo-300 px-4 py-4 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2 text-[14px] font-bold text-stone-800 group-hover:text-indigo-700">
                    <Wrench className="w-4 h-4 text-indigo-600 shrink-0" />
                    斜率與直線四式工坊
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => onSelectLesson('3')}
                  className="group text-left rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-4 transition-colors cursor-pointer flex flex-col justify-between gap-1.5 shadow-sm"
                >
                  <div className="text-[11.5px] font-semibold text-indigo-100">下一課</div>
                  <div className="flex items-center justify-between gap-2 text-[14.5px] font-bold">
                    <span>3-1.3 點斜式與斜截式</span>
                    <ArrowRight className="w-4 h-4 shrink-0 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </button>
              </div>
          </SubReveal>
        </div>
      </StepReveal>

      <BearTutor toast={toast} activeHelp={activeHelp} />
    </TextbookLayout>
  );
}
