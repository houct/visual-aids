import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, BookOpenCheck, CheckCircle2, Compass, Wrench } from 'lucide-react';
import type { BookChapterMeta, BookLessonMeta } from '../../data/books';
import {
  EditorialRow,
  FramelessFigure,
  StepReveal,
  SubReveal,
  TextbookLayout,
} from '../components/TextbookLayout';
import { CrossPill } from '../components/CrossPill';
import { InlineDropdown, PredictCard } from '../components/Interactions';
import { InlineMathPad } from '../components/InlineMathPad';
import { EqBlock, Tex } from '../components/MathFormula';
import { Term } from '../components/Term';
import { BearTutor, type ActiveStepHelp, type TutorToast } from '../components/BearTutor';
import { ExampleCard, PracticeCard, PracticeWorkArea } from '../components/LessonBlocks';
import {
  AreaProofDistanceFigure,
  MirrorFoldTheater,
  ParallelDistanceFigure,
  PerpendicularShortestFigure,
  SymmetryStepsFigure,
} from '../figures/DistanceLessonFigures';

const STORAGE_KEY = 'visual-aids-book-v1:lines-and-slope-5';

interface Lesson5State {
  step: number; // 0..6 (6 = completed!)
  b0Predict: string | null;
  eg1Drop: boolean;
  p1Step1: boolean;
  p1Step2: boolean;
  eg2Drop: boolean;
  p2Step1: boolean;
  p2Step2: boolean;
  b3Optimum: boolean;
  b3Drop: boolean;
  eg3Drop: boolean;
  p3Step1: boolean;
  p3Step2: boolean;
  p4Step1: boolean;
  p4Step2: boolean;
}

const INIT_STATE: Lesson5State = {
  step: 0,
  b0Predict: null,
  eg1Drop: false,
  p1Step1: false,
  p1Step2: false,
  eg2Drop: false,
  p2Step1: false,
  p2Step2: false,
  b3Optimum: false,
  b3Drop: false,
  eg3Drop: false,
  p3Step1: false,
  p3Step2: false,
  p4Step1: false,
  p4Step2: false,
};

const P1_VARIANTS = [
  {
    ptTex: 'P(2, -1)',
    lineTex: 'L: 3x + 4y + 8 = 0',
    subTex: '|3(2) + 4(-1) + 8|',
    numAns: ['10'],
    numDisplay: '10',
    denTex: '\\sqrt{3^2 + 4^2}',
    denValTex: '5',
    dAns: ['2'],
    dDisplay: '2',
    numHint: '代入計算：|6 − 4 + 8| = |10| = 10。',
    dHint: '分母 √(3² + 4²) = 5，所以 d = 10/5 = 2！',
  },
  {
    ptTex: 'P(5, 1)',
    lineTex: 'L: 5x - 12y + 13 = 0',
    subTex: '|5(5) - 12(1) + 13|',
    numAns: ['26'],
    numDisplay: '26',
    denTex: '\\sqrt{5^2 + (-12)^2}',
    denValTex: '13',
    dAns: ['2'],
    dDisplay: '2',
    numHint: '代入計算：|25 − 12 + 13| = 26。',
    dHint: '5-12-13 畢氏數得出分母 13，故 d = 26/13 = 2！',
  },
  {
    ptTex: 'P(1, 2)',
    lineTex: 'L: 3x - 4y - 7 = 0',
    subTex: '|3(1) - 4(2) - 7|',
    numAns: ['12'],
    numDisplay: '12',
    denTex: '\\sqrt{3^2 + (-4)^2}',
    denValTex: '5',
    dAns: ['12/5', '2.4'],
    dDisplay: '\\frac{12}{5}',
    numHint: '代入計算：|3 − 8 − 7| = |−12| = 12（記得取絕對值！）。',
    dHint: '分子 12 除以分母 5，可直接用分數鍵輸入 12/5！',
  },
];

const P2_VARIANTS = [
  {
    l1Tex: '3x - 4y + 2 = 0',
    l2Tex: '6x - 8y - 16 = 0',
    l2AlignedTex: '3x - 4y - 8 = 0',
    diffTex: '|2 - (-8)|',
    diffAns: ['10'],
    diffDisplay: '10',
    denTex: '\\sqrt{3^2 + (-4)^2}',
    dAns: ['2'],
    dDisplay: '2',
    diffHint: 'L₂ 除以 2 變成 3x − 4y − 8 = 0，常數差 |2 − (−8)| = 10！',
    dHint: 'd = 10 / √(3² + 4²) = 10 / 5 = 2。',
  },
  {
    l1Tex: '5x + 12y - 7 = 0',
    l2Tex: '10x + 24y + 38 = 0',
    l2AlignedTex: '5x + 12y + 19 = 0',
    diffTex: '|-7 - 19|',
    diffAns: ['26'],
    diffDisplay: '26',
    denTex: '\\sqrt{5^2 + 12^2}',
    dAns: ['2'],
    dDisplay: '2',
    diffHint: 'L₂ 除以 2 得 5x + 12y + 19 = 0，常數差 |−7 − 19| = 26！',
    dHint: 'd = 26 / 13 = 2。',
  },
  {
    l1Tex: '4x + 3y - 1 = 0',
    l2Tex: '8x + 6y - 18 = 0',
    l2AlignedTex: '4x + 3y - 9 = 0',
    diffTex: '|-1 - (-9)|',
    diffAns: ['8'],
    diffDisplay: '8',
    denTex: '\\sqrt{4^2 + 3^2}',
    dAns: ['8/5', '1.6'],
    dDisplay: '\\frac{8}{5}',
    diffHint: 'L₂ 除以 2 得 4x + 3y − 9 = 0，常數差 |−1 − (−9)| = 8！',
    dHint: '用分數鍵輸入 8/5 即可！',
  },
];

const P3_VARIANTS = [
  {
    ptTex: 'P(3, 5)',
    lineTex: 'L: x + y - 4 = 0',
    perpTex: 'L_{\\perp}: x - y = -2',
    xhAns: ['1'],
    xhDisplay: '1',
    hTex: 'H(1, 3)',
    xpTex: '-1',
    ypAns: ['1'],
    ypDisplay: '1',
    pPrimeTex: "P'(-1, 1)",
    xhHint: '將 x + y = 4 與 x − y = −2 相加得 2x = 2，故 x = 1！',
    ypHint: '中點公式 y′ = 2(3) − 5 = 1！',
  },
  {
    ptTex: 'P(5, 1)',
    lineTex: 'L: 2x - y - 4 = 0',
    perpTex: 'L_{\\perp}: x + 2y = 7',
    xhAns: ['3'],
    xhDisplay: '3',
    hTex: 'H(3, 2)',
    xpTex: '1',
    ypAns: ['3'],
    ypDisplay: '3',
    pPrimeTex: "P'(1, 3)",
    xhHint: '把 y = 2x − 4 代入 x + 2y = 7，得 5x = 15，故 x = 3！',
    ypHint: '中點公式 y′ = 2(2) − 1 = 3！',
  },
  {
    ptTex: 'P(-1, 6)',
    lineTex: 'L: x - 2y + 3 = 0',
    perpTex: 'L_{\\perp}: 2x + y = 4',
    xhAns: ['1'],
    xhDisplay: '1',
    hTex: 'H(1, 2)',
    xpTex: '3',
    ypAns: ['-2'],
    ypDisplay: '-2',
    pPrimeTex: "P'(3, -2)",
    xhHint: '將 2x + y = 4 乘 2 加進 x − 2y = −3，得 5x = 5，故 x = 1！',
    ypHint: '中點公式 y′ = 2(2) − 6 = −2！',
  },
];

const P4_VARIANTS = [
  {
    aTex: 'A(-1, 1)',
    bTex: 'B(3, 2)',
    bxTex: '3',
    byPrimeAns: ['-2'],
    byPrimeDisplay: '-2',
    distSubTex: '\\sqrt{(3 - (-1))^2 + (-2 - 1)^2}',
    distAns: ['5'],
    distDisplay: '5',
    byHint: '對稱於 x 軸時 x 座標不變、y 座標變號，所以 B′ 的 y 座標為 −2！',
    distHint: '√(4² + (−3)²) = √(16 + 9) = 5（經典 3-4-5 直角三角形）！',
  },
  {
    aTex: 'A(0, 2)',
    bTex: 'B(5, 10)',
    bxTex: '5',
    byPrimeAns: ['-10'],
    byPrimeDisplay: '-10',
    distSubTex: '\\sqrt{(5 - 0)^2 + (-10 - 2)^2}',
    distAns: ['13'],
    distDisplay: '13',
    byHint: '對稱於 x 軸時 y 座標變號，B′ 的 y 座標為 −10！',
    distHint: '√(5² + (−12)²) = 13（5-12-13 畢氏三元數）！',
  },
  {
    aTex: 'A(-2, 3)',
    bTex: 'B(4, 5)',
    bxTex: '4',
    byPrimeAns: ['-5'],
    byPrimeDisplay: '-5',
    distSubTex: '\\sqrt{(4 - (-2))^2 + (-5 - 3)^2}',
    distAns: ['10'],
    distDisplay: '10',
    byHint: '對稱於 x 軸時 y 座標變號，B′ 的 y 座標為 −5！',
    distHint: '√(6² + (−8)²) = √100 = 10！',
  },
];

interface SlopeLesson5Props {
  chapter: BookChapterMeta;
  lesson: BookLessonMeta;
  onBack: () => void;
  onOpenAid: (slug: string) => void;
  onSelectLesson: (lessonId: string) => void;
  onOpenClassic?: () => void;
}

export function SlopeLesson5({
  chapter,
  lesson,
  onBack,
  onOpenAid,
  onSelectLesson,
}: SlopeLesson5Props) {
  const [st, setSt] = useState<Lesson5State>(() => {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      return raw ? { ...INIT_STATE, ...raw } : INIT_STATE;
    } catch {
      return INIT_STATE;
    }
  });

  const [teacherExpand, setTeacherExpand] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [hl, setHl] = useState<string | null>(null);
  const [presetSeq, setPresetSeq] = useState(0);
  const [p1Idx, setP1Idx] = useState(0);
  const [p2Idx, setP2Idx] = useState(0);
  const [p3Idx, setP3Idx] = useState(0);
  const [p4Idx, setP4Idx] = useState(0);
  const [toast, setToast] = useState<TutorToast | null>(null);
  const toastTimer = useRef<number | null>(null);
  const audioRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(st));
    } catch {}
  }, [st]);

  const chime = useCallback(
    (kind: 'ok' | 'section' | 'gentle') => {
      if (!soundOn) return;
      try {
        if (!audioRef.current) {
          const AC =
            window.AudioContext ||
            (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
          if (AC) audioRef.current = new AC();
        }
        const ctx = audioRef.current;
        if (!ctx) return;
        if (ctx.state === 'suspended') ctx.resume();
        const play = (f: number, d: number, delay = 0) => {
          const t0 = ctx.currentTime + delay;
          const o = ctx.createOscillator();
          const g = ctx.createGain();
          o.type = kind === 'gentle' ? 'sine' : 'triangle';
          o.frequency.setValueAtTime(f, t0);
          g.gain.setValueAtTime(0.001, t0);
          g.gain.exponentialRampToValueAtTime(0.055, t0 + 0.01);
          g.gain.exponentialRampToValueAtTime(0.0008, t0 + d);
          o.connect(g);
          g.connect(ctx.destination);
          o.start(t0);
          o.stop(t0 + d + 0.02);
        };
        if (kind === 'gentle') play(255, 0.11);
        else if (kind === 'ok') {
          play(587.33, 0.08, 0);
          play(880, 0.13, 0.06);
        } else {
          [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => play(f, 0.14, i * 0.06));
        }
      } catch {}
    },
    [soundOn]
  );

  const PRAISE = ['太準了！✌️', '漂亮！直接命中核心！', '一針見血！✨', '完全答對！'];
  const sayBear = useCallback((tone: 'good' | 'try' | 'info', text?: string) => {
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    const msg =
      text ?? (tone === 'good' ? PRAISE[Math.floor(Math.random() * PRAISE.length)] : '再試試看喔！');
    setToast({ id: Date.now(), tone, text: msg });
    toastTimer.current = window.setTimeout(() => setToast(null), tone === 'try' ? 4500 : 2600);
  }, []);

  const scheduleAdvance = useCallback(
    (nextStep: number) => {
      window.setTimeout(() => {
        setSt((prev) => (prev.step >= nextStep ? prev : { ...prev, step: nextStep }));
        chime('section');
      }, 360);
    },
    [chime]
  );

  const p1Done = st.p1Step1 && st.p1Step2;
  const p2Done = st.p2Step1 && st.p2Step2;
  const p3Done = st.p3Step1 && st.p3Step2;
  const p4Done = st.p4Step1 && st.p4Step2;

  useEffect(() => {
    if (st.b0Predict && st.step === 0) scheduleAdvance(1);
  }, [st.b0Predict, st.step, scheduleAdvance]);

  useEffect(() => {
    if (p1Done && st.step === 1) scheduleAdvance(2);
  }, [p1Done, st.step, scheduleAdvance]);

  useEffect(() => {
    if (p2Done && st.step === 2) scheduleAdvance(3);
  }, [p2Done, st.step, scheduleAdvance]);

  useEffect(() => {
    if (st.b3Drop && st.step === 3) scheduleAdvance(4);
  }, [st.b3Drop, st.step, scheduleAdvance]);

  useEffect(() => {
    if (p3Done && st.step === 4) scheduleAdvance(5);
  }, [p3Done, st.step, scheduleAdvance]);

  useEffect(() => {
    if (p4Done && st.step === 5) scheduleAdvance(6);
  }, [p4Done, st.step, scheduleAdvance]);

  const vis = (idx: number) => teacherExpand || st.step >= idx;
  const p1 = P1_VARIANTS[p1Idx];
  const p2 = P2_VARIANTS[p2Idx];
  const p3 = P3_VARIANTS[p3Idx];
  const p4 = P4_VARIANTS[p4Idx];

  const activeHelp: ActiveStepHelp | null = (() => {
    if (st.step === 0) {
      return {
        hint: '在直角三角形 △PHQ 中，任意斜線 PQ 都是斜邊，垂距 PH 則是股——所以垂足 H 一定最近！',
      };
    }
    if (st.step === 1) {
      return {
        hint: '點到直線距離公式：把點座標代入 ax + by + c 取絕對值當分子，分母則是 √(a² + b²)！',
      };
    }
    if (st.step === 2) {
      return {
        hint: '算兩平行線距離前，一定先檢查兩式的 x 與 y 係數是否完全相同（必要時約分或倍乘對齊）！',
      };
    }
    if (st.step === 3) {
      return {
        hint: '點一下「① 鏡紙翻摺出 B′」再按「② 一鍵拉直 A−Q−B′」，當 A−Q−B′ 三點共線時路徑最短！',
      };
    }
    if (st.step === 4) {
      return {
        hint: '求一般斜直線的對稱點三部曲：① 垂直快招設 L⊥ → ② 解聯立得垂足 H → ③ 中點公式 P′ = 2H − P！',
      };
    }
    if (st.step === 5) {
      return {
        hint: '對稱於 x 軸（y = 0）時，x 座標不變、y 座標變號；再用兩點距離公式算 AB′ 的長度！',
      };
    }
    return {
      hint: '恭喜你打通 3-1 全部 5 堂微課！可以點下方「點到直線距離與對稱反射劇場」做更自由的光線實驗！',
    };
  })();

  return (
    <TextbookLayout
      chapter={chapter}
      lesson={lesson}
      currentStep={st.step}
      totalSteps={6}
      teacherExpand={teacherExpand}
      soundOn={soundOn}
      onToggleTeacherExpand={() => setTeacherExpand((v) => !v)}
      onToggleSound={() => setSoundOn((v) => !v)}
      onReset={() => {
        setSt(INIT_STATE);
        setPresetSeq(0);
        setTeacherExpand(false);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }}
      onBack={onBack}
      onSelectLesson={onSelectLesson}
    >
      {/* ==================== BEAT 0（首拍靜態穩呈）：為何垂線段最短 ==================== */}
      <StepReveal id="b0" visible={true}>
        <EditorialRow
          figurePosition="right"
          prose={
            <>
              <p className="book-prose">
                如果線外一點 <Tex math="P(4, 4)" /> 想走到直線 <Tex math="L: 3x + 4y - 12 = 0" /> 上，整條直線有無限多個落腳點{' '}
                <Tex math="Q" />，該往哪裡走才會是{' '}
                <CrossPill id="ph" activeId={hl} onHover={setHl} color="emerald">
                  最短距離
                </CrossPill>
                ？
              </p>
              <p className="book-prose">
                只要連起任意斜線{' '}
                <CrossPill id="pq" activeId={hl} onHover={setHl} color="indigo">
                  <Tex math="\overline{PQ}" />
                </CrossPill>{' '}
                與直線交會的 <Term id="垂足" /> <Tex math="H" />，立刻圍出直角三角形 <Tex math="\triangle PHQ" />。
              </p>

              <PredictCard
                prompt={
                  <>
                    先做個直覺預測：把右圖的 <Tex math="Q" /> 沿著 <Tex math="L" /> 拖動，你覺得哪個落腳點會讓{' '}
                    <Tex math="\overline{PQ}" /> 縮到最短？
                  </>
                }
                pickedId={st.b0Predict}
                options={[
                  {
                    id: 'foot',
                    label: '垂足 H（垂直落下的位置）',
                    correct: true,
                    feedback: '沒錯！在直角三角形 △PHQ 中，任意斜線 PQ 都是斜邊，斜邊永遠大於股 PH，直到 Q 重合 H 為止！',
                  },
                  {
                    id: 'axis',
                    label: '直線與 x 軸的交點 (4, 0)',
                    correct: false,
                    feedback: '看右圖滑進垂足 H 的動畫：(4, 0) 到 (4, 4) 長度是 4，但垂直走到 H 只要 3.2，更近喔！',
                  },
                ]}
                onPick={(opt) => {
                  chime(opt.correct ? 'ok' : 'gentle');
                  sayBear(
                    opt.correct ? 'good' : 'try',
                    opt.correct ? '直覺超敏銳！垂距就是股，必短於斜邊！✌️' : '看右圖滑進 H：垂直距離 3.2 比 (4, 0) 的 4 更短喔！'
                  );
                  setSt((p) => ({ ...p, b0Predict: opt.id }));
                  setPresetSeq((n) => n + 1);
                }}
              />
            </>
          }
          figure={
            <FramelessFigure
              figNum="圖 3-14"
              caption="沿直線 L 拖動 Q 點，觀察斜邊 PQ 何時縮短到等於垂足距離 3.2。"
            >
              <PerpendicularShortestFigure
                targetPresetSeq={presetSeq}
                highlight={hl}
                onHighlight={setHl}
              />
            </FramelessFigure>
          }
        />
      </StepReveal>

      {/* ==================== BEAT 1：面積法導出點到直線距離公式 ＋ 範例 1 ＋ 隨堂 1 ==================== */}
      <StepReveal id="b1" visible={vis(1)}>
        <div className="pt-10 border-t border-stone-200/70" />
        <EditorialRow
          figurePosition="right"
          prose={
            <>
              <p className="book-prose">
                高一還沒學向量，怎麼導出「點到 <Term id="一般式" /> 直線的距離公式」？只要從 <Tex math="P(x_0, y_0)" /> 拉出{' '}
                <CrossPill id="pv" activeId={hl} onHover={setHl} color="emerald">
                  鉛直股 <Tex math="PV" />
                </CrossPill>{' '}
                與{' '}
                <CrossPill id="pu" activeId={hl} onHover={setHl} color="amber">
                  水平股 <Tex math="PU" />
                </CrossPill>
                ，利用直角三角形「<b>兩股積 ＝ 斜邊 × 斜邊上的高</b>」，立刻算出{' '}
                <CrossPill id="alt-d" activeId={hl} onHover={setHl} color="rose">
                  最短距離 <Tex math="d" />
                </CrossPill>
                ！
              </p>

              <EqBlock label="點到直線距離公式" accent="emerald">
                <Tex math="d(P, L) = \frac{|ax_0 + by_0 + c|}{\sqrt{a^2 + b^2}}" />
              </EqBlock>
            </>
          }
          figure={
            <FramelessFigure
              figNum="圖 3-15"
              caption="拖動點 P，對照直角三角形兩股 PV、PU 如何透過面積關係算出高 d。"
            >
              <AreaProofDistanceFigure highlight={hl} onHighlight={setHl} />
            </FramelessFigure>
          }
        />

        <ExampleCard
          num={1}
          title="點到直線距離直接套公式"
          problem={
            <>
              對應圖 3-15，求點 <Tex math="P(4, 4)" /> 到直線 <Tex math="L: 3x + 4y - 12 = 0" /> 的最短距離。
            </>
          }
          solution={
            <>
              <div>
                ① 先把點座標 <Tex math="(4, 4)" /> 代入直線左側取絕對值，算出分子{' '}
                <Tex math="|3(4) + 4(4) - 12| =" />{' '}
                <InlineDropdown
                  answer="16"
                  solved={st.eg1Drop}
                  options={[
                    { value: '4', label: '4', wrongHint: '再算一次喔：3×4 = 12、4×4 = 16，12 + 16 − 12 等於多少？' },
                    { value: '16', label: '16' },
                    { value: '28', label: '28', wrongHint: '別忘記後面還有 −12 要減掉！' },
                  ]}
                  onSolved={() => {
                    chime('ok');
                    sayBear('good');
                    setSt((p) => ({ ...p, eg1Drop: true }));
                  }}
                  onWrong={(h) => {
                    chime('gentle');
                    sayBear('try', h);
                  }}
                />
                。
              </div>
              <SubReveal visible={Boolean(st.eg1Drop || teacherExpand)} className="space-y-1.5 text-stone-600">
                <div>
                  ② 分母代入係數畢氏和 <Tex math="\sqrt{3^2 + 4^2} = 5" />，因此：
                </div>
                <div className="font-bold text-[#23272f]">
                  <Tex math="d(P, L) = \frac{|3(4) + 4(4) - 12|}{\sqrt{3^2 + 4^2}} = \frac{16}{5} = 3.2" />
                </div>
              </SubReveal>
            </>
          }
        />

        <PracticeCard
          num={1}
          title="點到直線距離計算"
          solved={p1Done}
          onSwap={() => {
            setP1Idx((i) => (i + 1) % P1_VARIANTS.length);
            setSt((p) => ({ ...p, p1Step1: false, p1Step2: false }));
          }}
        >
          <p className="text-[17px] leading-[1.85] text-[#242933]">
            求點 <Tex math={p1.ptTex} /> 到直線 <Tex math={p1.lineTex} /> 的距離：
          </p>
          <PracticeWorkArea solved={p1Done}>
            <div className="space-y-3">
              <div className="flex items-center flex-wrap gap-2.5">
                <span className="text-[15px] font-bold text-stone-500 w-[92px] shrink-0">① 算分子</span>
                <Tex math={`${p1.subTex} =`} />
                <InlineMathPad
                  answers={p1.numAns}
                  display={<Tex math={p1.numDisplay} />}
                  solved={st.p1Step1}
                  hint={p1.numHint}
                  onSolved={() => {
                    chime('ok');
                    sayBear('good');
                    setSt((p) => ({ ...p, p1Step1: true }));
                  }}
                  onWrong={(h) => {
                    chime('gentle');
                    sayBear('try', h);
                  }}
                />
              </div>
              <SubReveal
                visible={Boolean(st.p1Step1 || teacherExpand)}
                className="pt-3 border-t border-stone-300/60 flex items-center flex-wrap gap-2.5"
              >
                <span className="text-[15px] font-bold text-stone-500 w-[92px] shrink-0">② 求距離</span>
                <Tex math={`d = \\frac{${p1.numDisplay}}{${p1.denTex}} =`} />
                <InlineMathPad
                  answers={p1.dAns}
                  display={<Tex math={p1.dDisplay} />}
                  solved={st.p1Step2}
                  hint={p1.dHint}
                  onSolved={() => {
                    chime('ok');
                    sayBear('good', '計算超穩！接著看「兩平行線」怎麼一秒算距離 ✨');
                    setSt((p) => ({ ...p, p1Step2: true }));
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
      </StepReveal>

      {/* ==================== BEAT 2：兩平行線的距離 ＋ 範例 2 ＋ 隨堂 2 ==================== */}
      <StepReveal id="b2" visible={vis(2)}>
        <div className="pt-10 border-t border-stone-200/70" />
        <EditorialRow
          figurePosition="left"
          prose={
            <>
              <p className="book-prose">
                兩條 <Term id="平行" /> 直線就像鐵軌一樣處處等寬：隨便在 <Tex math="L_1: ax + by + c_1 = 0" /> 上取一點{' '}
                <Tex math="(x_0, y_0)" />，因為 <Tex math="ax_0 + by_0 = -c_1" />，代入 <Tex math="L_2: ax + by + c_2 = 0" /> 的距離公式立刻簡化成：
              </p>

              <EqBlock label="兩平行線距離公式（必先對齊 a, b！）" accent="indigo">
                <Tex math="d(L_1, L_2) = \frac{|c_1 - c_2|}{\sqrt{a^2 + b^2}}" />
              </EqBlock>

              <p className="book-prose">
                <b>段考第一陷阱</b>：套公式前，兩條直線的 <Tex math="x, y" /> 係數 <Tex math="(a, b)" /> 必須<b>完全一模一樣</b>，否則分子會算錯！
              </p>
            </>
          }
          figure={
            <FramelessFigure
              figNum="圖 3-16"
              caption="沿 L₁ 任意移動 P，兩平行線間的垂距永遠保持固定常數 4。"
            >
              <ParallelDistanceFigure />
            </FramelessFigure>
          }
        />

        <ExampleCard
          num={2}
          title="係數不同時要先對齊！"
          problem={
            <>
              求兩平行線 <Tex math="L_1: 3x + 4y - 5 = 0" /> 與 <Tex math="L_2: 6x + 8y + 10 = 0" /> 的距離。
            </>
          }
          solution={
            <>
              <div>
                ① 注意 <Tex math="L_1" /> 係數為 <Tex math="(3, 4)" />，但 <Tex math="L_2" /> 係數是 <Tex math="(6, 8)" />！必須先把{' '}
                <Tex math="L_2" /> 兩邊同除以 <Tex math="2" /> 對齊係數，改寫為{' '}
                <InlineDropdown
                  answer="3x+4y+5=0"
                  solved={st.eg2Drop}
                  options={[
                    { value: '3x+4y+10=0', label: '3x + 4y + 10 = 0', wrongHint: '等式兩邊同除以 2 時，常數項 +10 也要一起除以 2 喔！' },
                    { value: '3x+4y+5=0', label: '3x + 4y + 5 = 0' },
                    { value: '3x+4y-5=0', label: '3x + 4y − 5 = 0', wrongHint: '+10 除以 +2 還是正的 +5 喔！' },
                  ]}
                  onSolved={() => {
                    chime('ok');
                    sayBear('good', '漂亮！對齊係數再代公式就零失誤！');
                    setSt((p) => ({ ...p, eg2Drop: true }));
                  }}
                  onWrong={(h) => {
                    chime('gentle');
                    sayBear('try', h);
                  }}
                />
                。
              </div>
              <SubReveal visible={Boolean(st.eg2Drop || teacherExpand)} className="text-stone-600 font-bold text-[#23272f]">
                ② 套用公式：<Tex math="d(L_1, L_2) = \frac{|-5 - 5|}{\sqrt{3^2 + 4^2}} = \frac{10}{5} = 2" />
              </SubReveal>
            </>
          }
        />

        <PracticeCard
          num={2}
          title="兩平行線距離（記得先對齊係數！）"
          solved={p2Done}
          onSwap={() => {
            setP2Idx((i) => (i + 1) % P2_VARIANTS.length);
            setSt((p) => ({ ...p, p2Step1: false, p2Step2: false }));
          }}
        >
          <p className="text-[17px] leading-[1.85] text-[#242933]">
            求 <Tex math={`L_1: ${p2.l1Tex}`} /> 與 <Tex math={`L_2: ${p2.l2Tex}`} /> 之間的距離：
          </p>
          <PracticeWorkArea solved={p2Done}>
            <div className="space-y-3">
              <div className="text-[15.5px] text-stone-600">
                先把 <Tex math="L_2" /> 除以 <Tex math="2" /> 對齊成 <Tex math={p2.l2AlignedTex} />：
              </div>
              <div className="flex items-center flex-wrap gap-2.5">
                <span className="text-[15px] font-bold text-stone-500 w-[96px] shrink-0">① 常數項差</span>
                <Tex math="|c_1 - c_2| =" />
                <InlineMathPad
                  answers={p2.diffAns}
                  display={<Tex math={p2.diffDisplay} />}
                  solved={st.p2Step1}
                  hint={p2.diffHint}
                  onSolved={() => {
                    chime('ok');
                    sayBear('good');
                    setSt((p) => ({ ...p, p2Step1: true }));
                  }}
                  onWrong={(h) => {
                    chime('gentle');
                    sayBear('try', h);
                  }}
                />
              </div>

              <SubReveal
                visible={Boolean(st.p2Step1 || teacherExpand)}
                className="pt-3 border-t border-stone-300/60 flex items-center flex-wrap gap-2.5"
              >
                <span className="text-[15px] font-bold text-stone-500 w-[96px] shrink-0">② 平行距離</span>
                <Tex math={`d = \\frac{${p2.diffDisplay}}{${p2.denTex}} =`} />
                <InlineMathPad
                  answers={p2.dAns}
                  display={<Tex math={p2.dDisplay} />}
                  solved={st.p2Step2}
                  hint={p2.dHint}
                  onSolved={() => {
                    chime('ok');
                    sayBear('good', '完美！接下來進入本課壓軸「雷射鏡像劇場」✨');
                    setSt((p) => ({ ...p, p2Step2: true }));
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
      </StepReveal>

      {/* ==================== BEAT 3（✨ 80/20 畫龍點睛亮點：鏡紙翻摺雷射劇場！） ==================== */}
      <StepReveal id="b3" visible={vis(3)}>
        <div className="pt-10 border-t border-stone-200/70 max-w-[760px] space-y-3">
          <p className="book-prose">
            距離不只是垂直！如果兩隻機器人 <Tex math="A(-3, 2)" /> 與 <Tex math="B(1, 1)" /> 在鏡面直線 <Tex math="L" /> 的<b>同一側</b>，一束雷射必須從 <Tex math="A" /> 出發、撞擊鏡面某點 <Tex math="Q" /> 後反彈到 <Tex math="B" />，哪一個 <Tex math="Q" /> 會讓總路程 <Tex math="\overline{AQ} + \overline{QB}" /> 最短？
          </p>
        </div>

        <MirrorFoldTheater
          onReachedOptimum={() => {
            if (!st.b3Optimum) {
              chime('ok');
              sayBear('good', '就是這個瞬間！把折線翻過鏡面就拉成一條直線了！✨');
              setSt((p) => ({ ...p, b3Optimum: true }));
            }
          }}
        />

        <div className="max-w-[760px]">
          <p className="book-prose">
            看清楚鏡紙翻摺的魔法了嗎？取 <Tex math="B" /> 關於鏡面的 <Term id="對稱點" /> <Tex math="B'" /> 後，恆有{' '}
            <Tex math="\overline{QB} = \overline{QB'}" />；因此當 <Tex math="A, Q, B'" /> 三點恰好{' '}
            <InlineDropdown
              answer="共線"
              solved={st.b3Drop}
              options={[
                { value: '共線', label: '共線' },
                { value: '垂直', label: '垂直', wrongHint: '不是垂直！兩點之間「直線段」最短，所以要讓 A−Q−B′ 連成一條直線！' },
                { value: '平行', label: '平行', wrongHint: '三個點怎麼會平行呢？試試按上方「一鍵拉直」看 A−Q−B′ 的形狀！' },
              ]}
              onSolved={() => {
                chime('ok');
                sayBear('good', '化折為直！只要 A−Q−B′ 共線，折線立刻縮成直線距離 AB′！✌️');
                setSt((p) => ({ ...p, b3Drop: true }));
              }}
              onWrong={(h) => {
                chime('gentle');
                sayBear('try', h);
              }}
            />{' '}
            時，總路徑長會達到最小值 <Tex math="\overline{AB'}" />！
          </p>
        </div>
      </StepReveal>

      {/* ==================== BEAT 4：一般斜直線求垂足與對稱點 ＋ 範例 3 ＋ 隨堂 3 ==================== */}
      <StepReveal id="b4" visible={vis(4)}>
        <div className="pt-10 border-t border-stone-200/70" />
        <EditorialRow
          figurePosition="left"
          prose={
            <>
              <p className="book-prose">
                當鏡面不是 <Tex math="x" /> 軸、而是一般的斜直線 <Tex math="L: ax + by + c = 0" /> 時，千萬別死背冗長公式！結合上一課的{' '}
                <Term id="垂直" /> 快招，只需<b>穩健三步</b>就能求出垂足 <Tex math="H" /> 與對稱點 <Tex math="P'" />：
              </p>

              <ol className="space-y-2 text-[17px] leading-[1.85] text-stone-700 pl-5 list-decimal">
                <li>
                  <b>作垂線</b>：用係數互換變號設 <Tex math="L_{\perp}: bx - ay = k" />，代入 <Tex math="P" /> 求出 <Tex math="k" />。
                </li>
                <li>
                  <b>求垂足 <Tex math="H" /></b>：解 <Tex math="L" /> 與 <Tex math="L_{\perp}" /> 的聯立方程式。
                </li>
                <li>
                  <b>跳出對稱點 <Tex math="P'" /></b>：因 <Tex math="H" /> 是 <Tex math="\overline{PP'}" /> 中點，故{' '}
                  <Tex math="P' = 2H - P" />。
                </li>
              </ol>
            </>
          }
          figure={
            <FramelessFigure
              figNum="圖 3-18"
              caption="點選三步驟按鈕，看直線 P(4, 3) 如何先求垂足 H(3, 1) 再跳出對稱點 P′(2, −1)。"
            >
              <SymmetryStepsFigure />
            </FramelessFigure>
          }
        />

        <ExampleCard
          num={3}
          title="斜直線求垂足與對稱點三部曲"
          problem={
            <>
              對應圖 3-18，求點 <Tex math="P(4, 3)" /> 關於直線 <Tex math="L: x + 2y - 5 = 0" /> 的垂足{' '}
              <Tex math="H" /> 與對稱點 <Tex math="P'" />。
            </>
          }
          solution={
            <>
              <div>
                ① 設過 <Tex math="P(4, 3)" /> 且垂直於 <Tex math="L" /> 的直線為 <Tex math="2x - y = k" />，代入得{' '}
                <Tex math="k = 2(4) - 3 = 5" />，故垂線 <Tex math="L_{\perp}: 2x - y = 5" />。
              </div>
              <div>
                ② 聯立解 <Tex math="\begin{cases} x + 2y = 5 \\ 2x - y = 5 \end{cases}" /> 得垂足{' '}
                <Tex math="H(3, 1)" />。
              </div>
              <div>
                ③ 因 <Tex math="H(3, 1)" /> 為 <Tex math="P(4, 3)" /> 與 <Tex math="P'" /> 之中點，由{' '}
                <Tex math="P' = 2H - P = (2(3) - 4,\; 2(1) - 3)" /> 得對稱點座標為{' '}
                <InlineDropdown
                  answer="(2,-1)"
                  solved={st.eg3Drop}
                  options={[
                    { value: '(-2,1)', label: '(−2, 1)', wrongHint: '方向減反囉！是「2H − P」，不是「P − 2H」！' },
                    { value: '(2,-1)', label: '(2, −1)' },
                    { value: '(3.5,2)', label: '(3.5, 2)', wrongHint: '那是 P 與 H 的中點，不是跨過 H 的對稱點 P′ 喔！' },
                  ]}
                  onSolved={() => {
                    chime('ok');
                    sayBear('good', '三部曲零失誤！接下來換你親手算算看！✌️');
                    setSt((p) => ({ ...p, eg3Drop: true }));
                  }}
                  onWrong={(h) => {
                    chime('gentle');
                    sayBear('try', h);
                  }}
                />
                。
              </div>
            </>
          }
        />

        <PracticeCard
          num={3}
          title="對稱點座標實戰"
          solved={p3Done}
          onSwap={() => {
            setP3Idx((i) => (i + 1) % P3_VARIANTS.length);
            setSt((p) => ({ ...p, p3Step1: false, p3Step2: false }));
          }}
        >
          <p className="text-[17px] leading-[1.85] text-[#242933]">
            求點 <Tex math={p3.ptTex} /> 關於直線 <Tex math={p3.lineTex} /> 的垂足與對稱點：
          </p>
          <PracticeWorkArea solved={p3Done}>
            <div className="space-y-3">
              <div className="text-[15.5px] text-stone-600">
                由垂直快招寫出垂線 <Tex math={p3.perpTex} />，與 <Tex math="L" /> 聯立求解：
              </div>
              <div className="flex items-center flex-wrap gap-2.5">
                <span className="text-[15px] font-bold text-stone-500 w-[108px] shrink-0">① 垂足 x 座標</span>
                <Tex math="x_H =" />
                <InlineMathPad
                  answers={p3.xhAns}
                  display={<Tex math={p3.xhDisplay} />}
                  solved={st.p3Step1}
                  hint={p3.xhHint}
                  onSolved={() => {
                    chime('ok');
                    sayBear('good');
                    setSt((p) => ({ ...p, p3Step1: true }));
                  }}
                  onWrong={(h) => {
                    chime('gentle');
                    sayBear('try', h);
                  }}
                />
              </div>

              <SubReveal
                visible={Boolean(st.p3Step1 || teacherExpand)}
                className="pt-3 border-t border-stone-300/60 space-y-2.5"
              >
                <div className="text-[15.5px] text-stone-600">
                  代回得完整垂足 <Tex math={p3.hTex} />；套用 <Tex math="P' = 2H - P" />，算得{' '}
                  <Tex math={`x' = ${p3.xpTex}`} />，那對稱點的 <Tex math="y'" /> 座標呢？
                </div>
                <div className="flex items-center flex-wrap gap-2.5">
                  <span className="text-[15px] font-bold text-stone-500 w-[108px] shrink-0">② 對稱點 y′</span>
                  <Tex math="y' =" />
                  <InlineMathPad
                    answers={p3.ypAns}
                    display={<Tex math={p3.ypDisplay} />}
                    solved={st.p3Step2}
                    hint={p3.ypHint}
                    onSolved={() => {
                      chime('ok');
                      sayBear('good', `漂亮算出對稱點 ${p3.pPrimeTex.replace("'", "′")}！最後一關收尾囉！`);
                      setSt((p) => ({ ...p, p3Step2: true }));
                    }}
                    onWrong={(h) => {
                      chime('gentle');
                      sayBear('try', h);
                    }}
                  />
                </div>
              </SubReveal>
            </div>
          </PracticeWorkArea>
        </PracticeCard>
      </StepReveal>

      {/* ==================== BEAT 5：光線反射計算收官 ＋ 全章總結 ＋ 互補劇場 ==================== */}
      <StepReveal id="b5" visible={vis(5)}>
        <div className="pt-8 border-t border-stone-200/70" />
        <PracticeCard
          num={4}
          title="壓軸應用：同側光線反射最短路徑"
          solved={p4Done}
          onSwap={() => {
            setP4Idx((i) => (i + 1) % P4_VARIANTS.length);
            setSt((p) => ({ ...p, p4Step1: false, p4Step2: false }));
          }}
        >
          <p className="text-[17px] leading-[1.85] text-[#242933]">
            在鏡面為 <Tex math="x" /> 軸的平面上，一束光從 <Tex math={p4.aTex} /> 射向 <Tex math="x" /> 軸上一點{' '}
            <Tex math="Q" /> 後反射到達 <Tex math={p4.bTex} />，求最短總路徑長 <Tex math="\overline{AQ} + \overline{QB}" />：
          </p>
          <PracticeWorkArea solved={p4Done}>
            <div className="space-y-3">
              <div className="flex items-center flex-wrap gap-2.5">
                <span className="text-[15px] font-bold text-stone-500 w-[112px] shrink-0">① 求對稱點 B′</span>
                <Tex math={`B' = (${p4.bxTex},`} />
                <InlineMathPad
                  answers={p4.byPrimeAns}
                  display={<Tex math={p4.byPrimeDisplay} />}
                  solved={st.p4Step1}
                  hint={p4.byHint}
                  onSolved={() => {
                    chime('ok');
                    sayBear('good');
                    setSt((p) => ({ ...p, p4Step1: true }));
                  }}
                  onWrong={(h) => {
                    chime('gentle');
                    sayBear('try', h);
                  }}
                />
                <Tex math=")" />
              </div>

              <SubReveal
                visible={Boolean(st.p4Step1 || teacherExpand)}
                className="pt-3 border-t border-stone-300/60 flex items-center flex-wrap gap-2.5"
              >
                <span className="text-[15px] font-bold text-stone-500 w-[112px] shrink-0">② 拉直求 AB′</span>
                <Tex math={`\\overline{AB'} = ${p4.distSubTex} =`} />
                <InlineMathPad
                  answers={p4.distAns}
                  display={<Tex math={p4.distDisplay} />}
                  solved={st.p4Step2}
                  hint={p4.distHint}
                  onSolved={() => {
                    chime('section');
                    sayBear('good', '恭喜你完整打通「3-1 直線方程式與斜率」全章 5 堂微課！🎉');
                    setSt((p) => ({ ...p, p4Step2: true }));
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

        {/* Lesson 3-1.5 Summary + Chapter 3-1 Graduation + Complementary Sandbox Aid */}
        <SubReveal visible={Boolean(p4Done || teacherExpand)} className="pt-8 space-y-6 max-w-[760px]">
          <div className="rounded-2xl bg-[#f4f1e8]/90 border border-stone-200/80 p-5 sm:p-6 space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="inline-flex items-center gap-2 text-[13px] font-bold tracking-[0.1em] text-emerald-800">
                <BookOpenCheck className="w-4 h-4 text-emerald-600" />
                3-1.5 本課重點整理 · 3-1 全章圓滿收官
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="w-3.5 h-3.5" />
                5 / 5 微課全部完成
              </span>
            </div>

            <ul className="space-y-2 text-[15.5px] leading-relaxed text-stone-700">
              <li>
                • <b>點到直線距離</b>：<Tex math="d(P, L) = \frac{|ax_0 + by_0 + c|}{\sqrt{a^2 + b^2}}" />（由直角三角形兩股積＝斜邊×高推得）。
              </li>
              <li>
                • <b>兩平行線距離</b>：<b>務必先將 <Tex math="x, y" /> 係數對齊成相同</b>，再用{' '}
                <Tex math="d(L_1, L_2) = \frac{|c_1 - c_2|}{\sqrt{a^2 + b^2}}" />。
              </li>
              <li>
                • <b>垂足與對稱點三部曲</b>：垂直快招設 <Tex math="L_{\perp}" /> → 解聯立得垂足 <Tex math="H" /> →{' '}
                <Tex math="P' = 2H - P" />。
              </li>
              <li>
                • <b>光線最短路徑</b>：取對稱點 <Tex math="B'" /> 化折為直，三點共線即得最小值 <Tex math="\overline{AB'}" />。
              </li>
            </ul>
          </div>

          {/* Complementary High-Freedom Sandbox Aid (Non-Redundant!) */}
          <div className="space-y-2.5">
            <div className="text-[12.5px] font-bold tracking-[0.1em] text-stone-400">
              延伸閱讀與自由實驗 · 進階互動劇場
            </div>
            <button
              type="button"
              onClick={() => onOpenAid('point-symmetry-challenge')}
              className="w-full group text-left rounded-2xl bg-[#fffefb] hover:bg-indigo-50/45 border border-stone-200/90 hover:border-indigo-300 px-5 py-4 transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 text-[15px] font-bold text-stone-800 group-hover:text-indigo-700">
                  <Wrench className="w-4 h-4 text-indigo-600 shrink-0" />
                  點到直線距離與對稱反射劇場（高自由度沙盒）
                </div>
                <span className="text-xs font-bold text-indigo-600 shrink-0">開啟教具 →</span>
              </div>
              <p className="mt-1 text-[13.5px] text-stone-500 leading-relaxed">
                想挑戰任意斜鏡面 <Tex math="ax + by + c = 0" /> 與即時光線反射角驗證？開啟獨立劇場自由調整參數！
              </p>
            </button>
          </div>

          <div className="flex items-center justify-between flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onSelectLesson('4')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white hover:bg-stone-100 border border-stone-200/90 text-[13.5px] font-bold text-stone-700 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              回顧 3-1.4 截距式與一般式
            </button>
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-[13.5px] font-bold text-white transition-colors cursor-pointer"
            >
              <Compass className="w-4 h-4" />
              回到互動活課本總覽
            </button>
          </div>
        </SubReveal>
      </StepReveal>

      <BearTutor toast={toast} activeHelp={activeHelp} />
    </TextbookLayout>
  );
}
