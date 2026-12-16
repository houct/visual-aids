import { useCallback, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Wrench } from 'lucide-react';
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
import { Term } from '../components/Term';
import { CrossPill } from '../components/CrossPill';
import { InlineDropdown, PredictCard, type PredictOption } from '../components/Interactions';
import { InlineMathPad } from '../components/InlineMathPad';
import { BearTutor, type ActiveStepHelp, type TutorToast } from '../components/BearTutor';
import { EqBlock, Tex } from '../components/MathFormula';
import {
  ExampleCard,
  PracticeCard,
  PracticeWorkArea,
} from '../components/LessonBlocks';
import {
  PointSlopeGateFigure,
  SlopeInterceptLabFigure,
  QuadrantSignFigure,
} from '../figures/LineFormLessonFigures';

interface SlopeLesson3Props {
  chapter: BookChapterMeta;
  lesson: BookLessonMeta;
  onBack: () => void;
  onOpenAid: (slug: string) => void;
  onSelectLesson: (lessonId: string) => void;
}

const STORAGE_KEY = 'visual-aids-book-v1:lines-and-slope-3';

function useBookSound(enabled: boolean) {
  const ctxRef = useRef<AudioContext | null>(null);
  return useCallback(
    (kind: 'ok' | 'gentle') => {
      if (!enabled) return;
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!ctxRef.current) ctxRef.current = new AudioCtx();
        const ctx = ctxRef.current;
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(kind === 'ok' ? 587.33 : 330, now);
        if (kind === 'ok') osc.frequency.exponentialRampToValueAtTime(880, now + 0.11);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(0.055, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.19);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.2);
      } catch {
        // Ignore audio errors
      }
    },
    [enabled]
  );
}

/* ---------------- 隨堂練習換數題庫 ---------------- */
const P1_VARIANTS = [
  {
    promptTex: 'A(2, 5)',
    mTex: '3',
    step1Tex: 'y - 5 = 3(x - 2)',
    bAnswers: ['-1'],
    bDisplay: '-1',
    finalTex: 'y = 3x - 1',
    hint: '展開右邊 3(x - 2) = 3x - 6，再把 -5 移到右邊變成 +5：-6 + 5 = -1。',
  },
  {
    promptTex: 'A(-2, 1)',
    mTex: '\\frac{1}{2}',
    step1Tex: 'y - 1 = \\frac{1}{2}(x + 2)',
    bAnswers: ['2'],
    bDisplay: '2',
    finalTex: 'y = \\frac{1}{2}x + 2',
    hint: '展開右邊 (1/2)(x + 2) = (1/2)x + 1，再把 -1 移到右邊變成 +1：1 + 1 = 2。',
  },
  {
    promptTex: 'A(3, -1)',
    mTex: '-2',
    step1Tex: 'y + 1 = -2(x - 3)',
    bAnswers: ['5'],
    bDisplay: '5',
    finalTex: 'y = -2x + 5',
    hint: '展開右邊 -2(x - 3) = -2x + 6，再把 +1 移到右邊變成 -1：6 - 1 = 5。',
  },
];

const P2_VARIANTS = [
  {
    aTex: 'A(1, 3)',
    bTex: 'B(3, 7)',
    mStepTex: '\\frac{7 - 3}{3 - 1}',
    mAnswers: ['2'],
    mDisplay: '2',
    pointSubTex: 'y - 3 = 2(x - 1)',
    cAnswers: ['1'],
    cDisplay: '1',
    finalTex: 'y = 2x + 1',
    mHint: '斜率 m = (7 - 3) / (3 - 1) = 4 / 2 = 2。',
    cHint: '把 y - 3 = 2(x - 1) 展開得 y = 2x - 2 + 3 = 2x + 1，常數項為 1。',
  },
  {
    aTex: 'A(-1, 4)',
    bTex: 'B(3, 2)',
    mStepTex: '\\frac{2 - 4}{3 - (-1)}',
    mAnswers: ['-1/2', '-0.5'],
    mDisplay: '-\\frac{1}{2}',
    pointSubTex: 'y - 2 = -\\frac{1}{2}(x - 3)',
    cAnswers: ['7/2', '3.5'],
    cDisplay: '\\frac{7}{2}',
    finalTex: 'y = -\\frac{1}{2}x + \\frac{7}{2}',
    mHint: '斜率 m = (2 - 4) / (3 - (-1)) = -2 / 4 = -1/2。',
    cHint: '展開得 y = -(1/2)x + 3/2 + 2 = -(1/2)x + 7/2。',
  },
  {
    aTex: 'A(2, -1)',
    bTex: 'B(5, 5)',
    mStepTex: '\\frac{5 - (-1)}{5 - 2}',
    mAnswers: ['2'],
    mDisplay: '2',
    pointSubTex: 'y + 1 = 2(x - 2)',
    cAnswers: ['-5'],
    cDisplay: '-5',
    finalTex: 'y = 2x - 5',
    mHint: '斜率 m = (5 - (-1)) / (5 - 2) = 6 / 3 = 2。',
    cHint: '展開 y + 1 = 2x - 4，把 +1 移到右邊得 y = 2x - 5。',
  },
];

const P3_VARIANTS = [
  {
    eqTex: '3x + 2y - 6 = 0',
    moveTex: '2y = -3x + 6',
    mAnswers: ['-3/2', '-1.5'],
    mDisplay: '-\\frac{3}{2}',
    bAnswers: ['3'],
    bDisplay: '3',
    skipCorrect: 'q3',
    skipHint: 'm < 0（往右下）且 b > 0（過 y 軸上方），直線會經過一、二、四象限，不通過第三象限。',
    mHint: '2y = -3x + 6 兩邊同除以 2，x 的係數即斜率 m = -3/2。',
    bHint: '兩邊同除以 2 後，常數項為 6 / 2 = 3。',
  },
  {
    eqTex: '2x - 4y - 8 = 0',
    moveTex: '4y = 2x - 8',
    mAnswers: ['1/2', '0.5'],
    mDisplay: '\\frac{1}{2}',
    bAnswers: ['-2'],
    bDisplay: '-2',
    skipCorrect: 'q2',
    skipHint: 'm > 0（往右上）且 b < 0（過 y 軸下方），直線會經過一、三、四象限，不通過第二象限。',
    mHint: '4y = 2x - 8 兩邊同除以 4，x 的係數為 2/4 = 1/2。',
    bHint: '兩邊同除以 4 後，常數項為 -8 / 4 = -2。',
  },
  {
    eqTex: 'x + y + 4 = 0',
    moveTex: 'y = -x - 4',
    mAnswers: ['-1'],
    mDisplay: '-1',
    bAnswers: ['-4'],
    bDisplay: '-4',
    skipCorrect: 'q1',
    skipHint: 'm < 0（往右下）且 b < 0（過 y 軸下方），直線會經過二、三、四象限，不通過第一象限。',
    mHint: '移項直接得 y = -x - 4，故斜率 m = -1。',
    bHint: '移項後常數項為 -4，即 y 截距 b = -4。',
  },
];

interface LessonState {
  beat: number;
  f9Passed: boolean;
  b1Drop: boolean;
  ex1Drop: boolean;
  p1Variant: number;
  p1Done: boolean;
  ex2Drop: boolean;
  p2Variant: number;
  p2Step1: boolean;
  p2Step2: boolean;
  b4Predict: string | null;
  f10NegReached: boolean;
  b5Drop: boolean;
  ex3Drop: boolean;
  p3Variant: number;
  p3Step1: boolean;
  p3Step2: boolean;
  p3Step3: boolean;
}

const INITIAL_STATE: LessonState = {
  beat: 1,
  f9Passed: false,
  b1Drop: false,
  ex1Drop: false,
  p1Variant: 0,
  p1Done: false,
  ex2Drop: false,
  p2Variant: 0,
  p2Step1: false,
  p2Step2: false,
  b4Predict: null,
  f10NegReached: false,
  b5Drop: false,
  ex3Drop: false,
  p3Variant: 0,
  p3Step1: false,
  p3Step2: false,
  p3Step3: false,
};

export function SlopeLesson3({
  chapter,
  lesson,
  onBack,
  onOpenAid,
  onSelectLesson,
}: SlopeLesson3Props) {
  const { st, setSt, teacherExpand, toggleTeacher, resetSession, revision } = useLessonSession(STORAGE_KEY, INITIAL_STATE);
  const [soundOn, setSoundOn] = useState(false);
  const [hl, setHl] = useState<string | null>(null);
  const [toast, setToast] = useState<TutorToast | null>(null);
  const [demoSeq, setDemoSeq] = useState({ f9: 0, f10: 0 });
  const toastTimer = useRef<number | null>(null);
  const chime = useBookSound(soundOn);

  const vis = (b: number) => teacherExpand || st.beat >= b;

  const sayBear = useCallback((tone: 'good' | 'try' | 'info', text: string) => {
    setToast({ id: Date.now() + Math.random(), tone, text });
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 4400);
  }, []);

  const unlockBeat = (beat: number) => {
    setSt((prev) => ({ ...prev, beat: Math.max(prev.beat, beat) }));
  };

  useAdvanceWhen(!teacherExpand && st.beat === 1 && st.b1Drop, () => unlockBeat(2), 1500);
  useAdvanceWhen(!teacherExpand && st.beat === 4 && !!st.b4Predict && st.f10NegReached, () => unlockBeat(5), 1200);

  const handleReset = () => {
    resetSession();
    setDemoSeq({ f9: 0, f10: 0 });
    setHl(null);
    setToast(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const p1 = P1_VARIANTS[st.p1Variant];
  const p2 = P2_VARIANTS[st.p2Variant];
  const p3 = P3_VARIANTS[st.p3Variant];

  const activeHelp = useMemo<ActiveStepHelp>(() => {
    if (st.beat === 1 && st.f9Passed) return { hint: '代入基準點，看看 y − 2 與 x − 1 各是多少。' };
    if (st.beat <= 1) {
      return {
        title: '圖 3-9 互動提示',
        hint: '把點 P(x, y) 拖到藍線上（或點下方「線上 (5, 4)」），觀察左式 y − 2 與右式 ½(x − 1) 何時相等！',
        demoLabel: '示範移動 P 到線上',
        onDemo: () => setDemoSeq((d) => ({ ...d, f9: d.f9 + 1 })),
      };
    }
    if (st.beat <= 3) {
      return {
        title: '點斜式與兩點求線小提醒',
        hint: '點斜式 y − y₀ = m(x − x₀) 只需要「一點＋斜率」；兩相異點若橫座標相同，直接寫出鉛直線；否則先求斜率。',
      };
    }
    if (st.beat === 4 && !st.b4Predict) return { hint: '交點在原點下方時，y 座標會是正還是負？' };
    if (st.beat === 4) {
      return {
        title: '圖 3-10 互動提示',
        hint: '試著把「截距 b」滑桿拉到負數（例如 b = −2），看藍線與 y 軸的交點移到 x 軸下方！',
        demoLabel: '示範拉出負截距',
        onDemo: () => setDemoSeq((d) => ({ ...d, f10: d.f10 + 1 })),
      };
    }
    return {
      title: '斜截式與象限判別小提醒',
      hint: '先移項整理成 y = mx + b：m 決定往右上（正）或往右下（負），b 決定過 y 軸上方（正）或下方（負），兩個條件就能秒判象限！',
    };
  }, [st.beat, st.f9Passed, st.b4Predict]);

  const b4PredictOptions: PredictOption[] = [
    {
      id: 'dist',
      label: '距離一定是正的，所以 y 截距一定 ≥ 0',
      correct: false,
      feedback: '這是最常見的陷阱！數學上的「截距」是交點座標（有正負號），不是距離。',
    },
    {
      id: 'signed',
      label: '截距是交點的座標值，可能是負數或 0',
      correct: true,
      feedback: '完全正確！若直線交 y 軸於 (0, −2)，它的 y 截距就是 −2，而不是 2。',
    },
  ];

  const quadrantOptions = [
    { value: 'q1', label: '第一象限' },
    { value: 'q2', label: '第二象限' },
    { value: 'q3', label: '第三象限' },
    { value: 'q4', label: '第四象限' },
  ];

  // Estimated reading seconds before each action. Extra variants do not add to the workload.
  const progress = lessonProgress(st.beat>=7, [
    [st.f9Passed, 'figure', 17],
    [st.b1Drop, 'choice', 26],
    [st.ex1Drop, 'choice', 24],
    [st.p1Done || st.beat>=3, 'blank', 17],
    [st.ex2Drop, 'choice', 28],
    [st.p2Step1 || st.beat>=4, 'blank', 17],
    [st.p2Step2 || st.beat>=4, 'blank', 7],
    [!!st.b4Predict, 'choice', 22],
    [st.f10NegReached, 'figure', 15],
    [st.b5Drop, 'choice', 26],
    [st.ex3Drop, 'choice', 23],
    [st.p3Step1, 'blank', 15],
    [st.p3Step2, 'blank', 6],
    [st.p3Step3, 'choice', 14],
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
      onReset={handleReset}
      onBack={onBack}
      onSelectLesson={onSelectLesson}
    >
      {/* ============================================================
          拍 1：直線的入場檢驗關卡 → 點斜式誕生（圖 3-9）
      ============================================================ */}
      <StepReveal id="beat-1" visible={true}>
        <EditorialRow
          figurePosition="right"
          prose={
            <>
              <p className="book-prose">
                藍線通過 <CrossPill id="ps-anchor" activeId={hl} onHover={setHl} color="indigo"><Tex math="A(1,2)" /></CrossPill>，
                <Term id="斜率" />是 <Tex math="\frac{1}{2}" />。
              </p>
              <p className="book-prose">
                把 <CrossPill id="ps-point" activeId={hl} onHover={setHl} color="emerald"><Tex math="P(x,y)" /></CrossPill> 拖到藍線上。拖動時，比較圖下的兩個數值。
              </p>
            </>
          }
          figure={
            <FramelessFigure
              className="drawing-first" figNum="圖 3-9"
              caption="也可以點「線上 (5, 4)」比較兩邊的值。"
            >
              <PointSlopeGateFigure
                highlight={hl}
                onHighlight={setHl}
                demoSeq={demoSeq.f9}
                showExtras={st.f9Passed || vis(2)}
                onPassedGate={() => {
                  chime('ok');
                  setSt((p) => ({ ...p, f9Passed: true }));
                }}
              />
            </FramelessFigure>
          }
        />
        <SubReveal visible={st.f9Passed || vis(2)} className="max-w-[760px] space-y-4">
              <p className="book-prose">
                當 <Tex math="x \ne 1" /> 時，從 A 到 P 的斜率就是{' '}
                <CrossPill id="ps-dy" activeId={hl} onHover={setHl} color="emerald">
                  鉛直差 <Tex math="y - 2" />
                </CrossPill>{' '}
                除以{' '}
                <CrossPill id="ps-dx" activeId={hl} onHover={setHl} color="amber">
                  水平差 <Tex math="x - 1" />
                </CrossPill>{' '}
                剛好等於 <Tex math="\frac{1}{2}" />：
              </p>

              <EqBlock label="從斜率公式推出點斜式">
                <Tex math="\frac{y - 2}{x - 1} = \frac{1}{2} \;\Longrightarrow\; y - 2 = \frac{1}{2}(x - 1)" />
              </EqBlock>

              <p className="book-prose">
                當 P 和 A 重合，左式不能除以 0。改用右式{' '}
                <Tex math="y - 2 = \frac{1}{2}(x - 1)" /> 代入 <Tex math="(1, 2)" /> 會得到{' '}
                <InlineDropdown
                  options={[
                    { value: 'ok', label: '0 = 0，剛好成立' },
                    { value: 'bad', label: '分母還是 0，不成立' },
                    { value: 'one', label: '1 = 2，不成立' },
                  ]}
                  answer="ok"
                  solved={st.b1Drop}
                  onSolved={() => {
                    chime('ok');
                    sayBear('good', '太棒了！乘開之後連基準點 A(1, 2) 自己也一起收進來了。');
                    setSt((p) => ({ ...p, b1Drop: true }));

                  }}
                  onWrong={() => {
                    chime('gentle');
                    sayBear('try', '把 x = 1、y = 2 代進 y − 2 = ½(x − 1)，兩邊都會是 0 喔！');
                  }}
                />
                。
              </p>
        </SubReveal>
        <SubReveal visible={st.b1Drop || vis(2)} className="max-w-[760px]">
          <EqBlock label="點斜式"><Tex math="y-y_0=m(x-x_0)" /></EqBlock>
          <p className="book-prose">只要知道一點 <Tex math="(x_0,y_0)" /> 和斜率 <Tex math="m" />，就能寫出直線方程式。</p>
        </SubReveal>
      </StepReveal>

      {/* ============================================================
          拍 2：範例 1 ＋ 隨堂 1（點斜式實戰）
      ============================================================ */}
      <StepReveal id="beat-2" visible={vis(2)}>
        <div className="pt-8 border-t border-stone-200/70 space-y-6">
          <ExampleCard
            num={1}
            title="已知一點與斜率，寫出直線方程式"
            problem={
              <>
                求通過點 <Tex math="A(-1, 3)" /> 且斜率為 <Tex math="-\frac{2}{3}" /> 的直線方程式，並整理成 <Tex math="y = mx + b" /> 的形式。
              </>
            }
            solution={
              <div className="space-y-3 text-left">
                <div>
                  ① 代入點斜式 <Tex math="y - y_0 = m(x - x_0)" />，注意 <Tex math="x_0 = -1" /> 要變號成{' '}
                  <InlineDropdown
                    options={[
                      { value: 'plus', label: 'x + 1' },
                      { value: 'minus', label: 'x − 1' },
                    ]}
                    answer="plus"
                    solved={st.ex1Drop}
                    onSolved={() => {
                      chime('ok');
                      setSt((p) => ({ ...p, ex1Drop: true }));
                    }}
                    onWrong={() => {
                      chime('gentle');
                      sayBear('try', 'x − (−1) 負負得正，會變成 x + 1 喔！');
                    }}
                  />
                  ：
                </div>
                <PracticeWorkArea>
                  <Tex math="y - 3 = -\frac{2}{3}\bigl(x - (-1)\bigr) = -\frac{2}{3}(x + 1)" />
                </PracticeWorkArea>

                <SubReveal visible={Boolean((st.ex1Drop || teacherExpand))} className="space-y-2.5">
                    <div>② 展開右式並把 <Tex math="-3" /> 移項到右邊：</div>
                    <PracticeWorkArea>
                      <Tex math="y = -\frac{2}{3}x - \frac{2}{3} + 3 = -\frac{2}{3}x + \frac{7}{3}" />
                    </PracticeWorkArea>
                </SubReveal>
              </div>
            }
          />

          <PracticeCard
            num={1}
            ready={st.ex1Drop || vis(3)}
            solved={st.p1Done}
            swapLabel={`換一組數字（${st.p1Variant + 1}/${P1_VARIANTS.length}）`}
            onSwap={() => {
              setSt((prev) => ({
                ...prev,
                p1Variant: (prev.p1Variant + 1) % P1_VARIANTS.length,
                p1Done: false,
              }));
            }}
          >
            <p className="text-[17px] text-[#272b33] leading-[1.8] mb-3.5">
              求通過點 <Tex math={p1.promptTex} /> 且斜率為 <Tex math={p1.mTex} /> 的直線方程式，整理成 <Tex math="y = mx + b" /> 並求出常數項 <Tex math="b" />：
            </p>
            <PracticeWorkArea>
              <div className="space-y-3">
                <div className="flex items-center flex-wrap gap-2.5">
                  <span className="text-[15px] font-bold text-stone-500 w-[86px] shrink-0">① 代點斜式</span>
                  <Tex math={p1.step1Tex} />
                </div>

                <div className="pt-3 border-t border-stone-300/60 flex items-center flex-wrap gap-2.5">
                  <span className="text-[15px] font-bold text-stone-500 w-[86px] shrink-0">② 展開移項</span>
                  <Tex math="b =" />
                  <InlineMathPad
                    key={`p1-${st.p1Variant}`}
                    answers={p1.bAnswers}
                    display={<Tex math={p1.bDisplay} />}
                    solved={st.p1Done}
                    hint={p1.hint}
                    onSolved={() => {
                      chime('ok');
                      sayBear('good', '漂亮！點斜式整理得很俐落。');
                      setSt((prev) => ({ ...prev, p1Done: true }));
                      unlockBeat(3);
                    }}
                    onWrong={(h) => {
                      chime('gentle');
                      if (h) sayBear('try', h);
                    }}
                  />
                  {st.p1Done && (
                    <span className="ml-2 text-emerald-700 font-semibold text-[15.5px]">
                      （即 <Tex math={p1.finalTex} />）
                    </span>
                  )}
                </div>
              </div>
            </PracticeWorkArea>
          </PracticeCard>
        </div>
      </StepReveal>

      {/* ============================================================
          拍 3：範例 2 ＋ 隨堂 2（兩點求直線：先算斜率，不必背兩點式）
      ============================================================ */}
      <StepReveal id="beat-3" pause={950} visible={vis(3)}>
        <div className="pt-8 border-t border-stone-200/70 space-y-6">
          <div className="max-w-[760px] space-y-3">
            <p className="book-prose">
              已知兩相異點，先比較橫座標。若相同，例如 <Tex math="(2,1)" /> 和 <Tex math="(2,5)" />，直線就是 <Tex math="x=2" />。若不同，先求斜率，再選一點代入點斜式。
            </p>
          </div>

          <ExampleCard
            num={2}
            title="已知兩點求直線方程式（免背兩點式）"
            problem={
              <>
                求通過 <Tex math="A(1, 2)" /> 與 <Tex math="B(4, 8)" /> 兩點的直線方程式。
              </>
            }
            solution={
              <div className="space-y-3 text-left">
                <div>
                  ① 先算斜率：
                  <Tex math="m = \frac{8 - 2}{4 - 1} = \frac{6}{3} = 2" />
                </div>
                <div>
                  ② 代入 <Tex math="A(1, 2)" /> 套點斜式得 <Tex math="y - 2 = 2(x - 1)" />，化簡為 <Tex math="y = 2x" />。那如果改代另一點 <Tex math="B(4, 8)" /> 呢？整理 <Tex math="y - 8 = 2(x - 4)" /> 會得到{' '}
                  <InlineDropdown
                    options={[
                      { value: 'same', label: '一樣是 y = 2x' },
                      { value: 'diff', label: '變成 y = 2x − 8' },
                    ]}
                    answer="same"
                    solved={st.ex2Drop}
                    onSolved={() => {
                      chime('ok');
                      sayBear('good', '對！線上任意一點代入點斜式，化簡後都是同一條直線。');
                      setSt((p) => ({ ...p, ex2Drop: true }));
                    }}
                    onWrong={() => {
                      chime('gentle');
                      sayBear('try', '把 2(x − 4) 展開得 2x − 8，兩邊的 −8 剛好消掉喔！');
                    }}
                  />
                  。
                </div>
              </div>
            }
          />

          <PracticeCard
            num={2}
            ready={st.ex2Drop || vis(4)}
            solved={st.p2Step2}
            swapLabel={`換一組數字（${st.p2Variant + 1}/${P2_VARIANTS.length}）`}
            onSwap={() => {
              setSt((prev) => ({
                ...prev,
                p2Variant: (prev.p2Variant + 1) % P2_VARIANTS.length,
                p2Step1: false,
                p2Step2: false,
              }));
            }}
          >
            <p className="text-[17px] text-[#272b33] leading-[1.8] mb-3.5">
              求通過 <Tex math={p2.aTex} /> 與 <Tex math={p2.bTex} /> 的直線方程式，逐步求出斜率 <Tex math="m" /> 與常數項 <Tex math="b" />：
            </p>
            <PracticeWorkArea>
              <div className="space-y-3">
                <div className="flex items-center flex-wrap gap-2.5">
                  <span className="text-[15px] font-bold text-stone-500 w-[86px] shrink-0">① 先算斜率</span>
                  <Tex math={`m = ${p2.mStepTex} =`} />
                  <InlineMathPad
                    key={`p2-1-${st.p2Variant}`}
                    answers={p2.mAnswers}
                    display={<Tex math={p2.mDisplay} />}
                    solved={st.p2Step1}
                    hint={p2.mHint}
                    onSolved={() => {
                      chime('ok');
                      setSt((prev) => ({ ...prev, p2Step1: true }));
                    }}
                    onWrong={(h) => {
                      chime('gentle');
                      if (h) sayBear('try', h);
                    }}
                  />
                </div>

                <SubReveal visible={Boolean((st.p2Step1 || teacherExpand))} className="pt-3 border-t border-stone-300/60 flex items-center flex-wrap gap-2.5">
                    <span className="text-[15px] font-bold text-stone-500 w-[86px] shrink-0">② 代點斜式</span>
                    <Tex math={`${p2.pointSubTex} \\;\\Longrightarrow\\; y = ${p2.mDisplay}x +`} />
                    <InlineMathPad
                      key={`p2-2-${st.p2Variant}`}
                      answers={p2.cAnswers}
                      display={<Tex math={p2.cDisplay} />}
                      solved={st.p2Step2}
                      hint={p2.cHint}
                      onSolved={() => {
                        chime('ok');
                        sayBear('good', '兩步驟俐落收工！');
                        setSt((prev) => ({ ...prev, p2Step2: true }));
                        unlockBeat(4);
                      }}
                      onWrong={(h) => {
                        chime('gentle');
                        if (h) sayBear('try', h);
                      }}
                    />
                </SubReveal>
              </div>
            </PracticeWorkArea>
          </PracticeCard>
        </div>
      </StepReveal>

      {/* ============================================================
          拍 4：斜截式 y = mx + b 與 y 截距的真實意義（圖 3-10）
      ============================================================ */}
      <StepReveal id="beat-4" pause={1000} visible={vis(4)}>
        <div className="pt-10 border-t border-stone-200/70">
          <EditorialRow
            figurePosition="right"
            prose={
              <>
                <p className="book-prose">
                  如果我們挑的基準點剛好落在 <Tex math="y" /> 軸上——也就是{' '}
                  <CrossPill id="si-b" activeId={hl} onHover={setHl} color="amber">
                    <Tex math="(0, b)" />
                  </CrossPill>
                  ，那麼點斜式 <Tex math="y - b = m(x - 0)" /> 移項後會瞬間變成最簡潔的<b>斜截式</b>：
                </p>

                <EqBlock label="斜截式（Slope-Intercept Form）">
                  <Tex math="y = mx + b" />
                </EqBlock>

                <p className="book-prose">
                  這裡的{' '}
                  <CrossPill id="si-m" activeId={hl} onHover={setHl} color="emerald">
                    <Tex math="m" /> 是斜率
                  </CrossPill>
                  （當 <Tex math="m = 0" /> 時退化成 <Term id="水平線" /> <Tex math="y = b" />），而 <Tex math="b" /> 稱為直線的 <b><Tex math="y" /> 截距</b>。
                </p>

                <PredictCard
                  prompt="很多人一聽到「截距」，會以為它是「截出來的距離」。你覺得 y 截距可以是負數嗎？"
                  options={b4PredictOptions}
                  pickedId={st.b4Predict}
                  onPick={(opt) => {
                    chime(opt.correct ? 'ok' : 'gentle');
                    setSt((p) => ({
                      ...p,
                      b4Predict: opt.id,
                    }));
                  }}
                />

                {st.b4Predict && (
                  <p className="book-prose pt-1 animate-book-reveal">
                    請把截距 <Tex math="b" /> 拉到負數，看看直線在哪裡穿過 <Tex math="y" /> 軸。
                  </p>
                )}
              </>
            }
            figure={
              <FramelessFigure
                className="drawing-first" figNum="圖 3-10"
                caption="截距 b 控制直線上下平移。"
              >
                <SlopeInterceptLabFigure
                  highlight={hl}
                  onHighlight={setHl}
                  demoSeq={demoSeq.f10}
                  showControls={!!st.b4Predict || vis(5)}
                  showSlope={vis(5)}
                  onNegativeInterceptReached={() => {
                    chime('ok');
                    setSt((p) => ({ ...p, f10NegReached: true }));
                  }}
                />
              </FramelessFigure>
            }
          />
        </div>
      </StepReveal>

      {/* ============================================================
          拍 5：由 (m, b) 正負秒判通過象限（圖 3-11）
      ============================================================ */}
      <StepReveal id="beat-5" visible={vis(5)}>
        <div className="pt-10 border-t border-stone-200/70">
          <EditorialRow
            figurePosition="right"
            prose={
              <>
                <p className="book-prose">
                  當 <Tex math="m,b" /> 都不為 0 時，直線只會錯過一個象限。哪一個？
                </p>

                <p className="book-prose">
                  訣竅分兩步：先看{' '}
                  <CrossPill id="qd-intercept" activeId={hl} onHover={setHl} color="amber">
                    <Tex math="b" /> 的正負
                  </CrossPill>
                  （定錨在 <Tex math="y" /> 軸上方或下方），再看{' '}
                  <CrossPill id="qd-slope" activeId={hl} onHover={setHl} color="indigo">
                    <Tex math="m" /> 的正負
                  </CrossPill>
                  （往右上爬坡或往右下下坡）。點點看右圖的四組按鈕，觀察哪一個象限會變成{' '}
                  <CrossPill id="qd-skip" activeId={hl} onHover={setHl} color="rose">
                    不通過
                  </CrossPill>
                  。
                </p>

                <p className="book-prose">
                  馬上心算一題：直線 <Tex math="y = -2x + 3" /> 的斜率 <Tex math="m = -2 < 0" />（往右下）且 <Tex math="y" /> 截距 <Tex math="b = 3 > 0" />（交於 <Tex math="y" /> 軸上方），它<b>不通過</b>哪一個象限？{' '}
                  <InlineDropdown
                    options={quadrantOptions}
                    answer="q3"
                    solved={st.b5Drop}
                    onSolved={() => {
                      chime('ok');
                      sayBear('good', '完全命中！從 y 軸上方往右下走，永遠碰不到第三象限。');
                      setSt((p) => ({ ...p, b5Drop: true }));
                      unlockBeat(6);
                    }}
                    onWrong={() => {
                      chime('gentle');
                      sayBear('try', '點一下右圖的「m < 0, b > 0」按鈕對照看看！');
                    }}
                  />
                </p>
              </>
            }
            figure={
              <FramelessFigure
                figNum="圖 3-11"
                caption="點選四組 (m, b) 正負組合，直觀對照直線通過與不通過的象限。"
              >
                <QuadrantSignFigure highlight={hl} onHighlight={setHl} />
              </FramelessFigure>
            }
          />
        </div>
      </StepReveal>

      {/* ============================================================
          拍 6：範例 3 ＋ 隨堂 3（移項成斜截式並判別象限）
      ============================================================ */}
      <StepReveal id="beat-6" pause={950} visible={vis(6)}>
        <div className="pt-8 border-t border-stone-200/70 space-y-6">
          <ExampleCard
            num={3}
            title="將直線方程式改寫成斜截式並判別象限"
            problem={
              <>
                已知直線 <Tex math="L : 2x - 3y + 6 = 0" />，求 <Tex math="L" /> 的斜率、<Tex math="y" /> 截距，並判斷 <Tex math="L" /> 不通過哪一象限。
              </>
            }
            solution={
              <div className="space-y-3 text-left">
                <div>① 把含 <Tex math="y" /> 的項留在左邊，移項化為斜截式 <Tex math="y = mx + b" />：</div>
                <PracticeWorkArea>
                  <Tex math="3y = 2x + 6 \;\Longrightarrow\; y = \frac{2}{3}x + 2" />
                </PracticeWorkArea>

                <div>
                  ② 直接讀出斜率 <Tex math="m = \frac{2}{3} > 0" />、<Tex math="y" /> 截距 <Tex math="b = 2 > 0" />，因此 <Tex math="L" /> 往右上爬坡且交於 <Tex math="y" /> 軸上方，故不通過{' '}
                  <InlineDropdown
                    options={quadrantOptions}
                    answer="q4"
                    solved={st.ex3Drop}
                    onSolved={() => {
                      chime('ok');
                      setSt((p) => ({ ...p, ex3Drop: true }));
                    }}
                    onWrong={() => {
                      chime('gentle');
                      sayBear('try', 'm > 0 且 b > 0，會經過一、二、三象限，漏掉哪一象限呢？');
                    }}
                  />
                  。
                </div>
              </div>
            }
          />

          <PracticeCard
            num={3}
            ready={st.ex3Drop || vis(7)}
            solved={st.p3Step3}
            swapLabel={`換一組數字（${st.p3Variant + 1}/${P3_VARIANTS.length}）`}
            onSwap={() => {
              setSt((prev) => ({
                ...prev,
                p3Variant: (prev.p3Variant + 1) % P3_VARIANTS.length,
                p3Step1: false,
                p3Step2: false,
                p3Step3: false,
              }));
            }}
          >
            <p className="text-[17px] text-[#272b33] leading-[1.8] mb-3.5">
              已知直線 <Tex math={p3.eqTex} />，先移項整理成斜截式，逐步求出斜率 <Tex math="m" />、<Tex math="y" /> 截距 <Tex math="b" /> 與不通過的象限：
            </p>
            <PracticeWorkArea>
              <div className="space-y-3">
                <div className="flex items-center flex-wrap gap-2.5">
                  <span className="text-[15px] font-bold text-stone-500 w-[96px] shrink-0">① 移項求斜率</span>
                  <Tex math={`${p3.moveTex} \\;\\Longrightarrow\\; m =`} />
                  <InlineMathPad
                    key={`p3-1-${st.p3Variant}`}
                    answers={p3.mAnswers}
                    display={<Tex math={p3.mDisplay} />}
                    solved={st.p3Step1}
                    hint={p3.mHint}
                    onSolved={() => {
                      chime('ok');
                      setSt((prev) => ({ ...prev, p3Step1: true }));
                    }}
                    onWrong={(h) => {
                      chime('gentle');
                      if (h) sayBear('try', h);
                    }}
                  />
                </div>

                <SubReveal visible={Boolean((st.p3Step1 || teacherExpand))} className="pt-3 border-t border-stone-300/60 flex items-center flex-wrap gap-2.5">
                    <span className="text-[15px] font-bold text-stone-500 w-[96px] shrink-0">② 讀 y 截距</span>
                    <Tex math="b =" />
                    <InlineMathPad
                      key={`p3-2-${st.p3Variant}`}
                      answers={p3.bAnswers}
                      display={<Tex math={p3.bDisplay} />}
                      solved={st.p3Step2}
                      hint={p3.bHint}
                      onSolved={() => {
                        chime('ok');
                        setSt((prev) => ({ ...prev, p3Step2: true }));
                      }}
                      onWrong={(h) => {
                        chime('gentle');
                        if (h) sayBear('try', h);
                      }}
                    />
                </SubReveal>

                <SubReveal visible={Boolean((st.p3Step2 || teacherExpand))} className="pt-3 border-t border-stone-300/60 flex items-center flex-wrap gap-2.5">
                    <span className="text-[15px] font-bold text-stone-500 w-[96px] shrink-0">③ 判別象限</span>
                    <span>此直線不通過</span>
                    <InlineDropdown
                      key={`p3-3-${st.p3Variant}`}
                      options={quadrantOptions}
                      answer={p3.skipCorrect}
                      solved={st.p3Step3}
                      onSolved={() => {
                        chime('ok');
                        sayBear('good', '太強了！你已經能把點斜式、斜截式與象限判別串成一套功夫。');
                        setSt((prev) => ({ ...prev, p3Step3: true }));
                        unlockBeat(7);
                      }}
                      onWrong={() => {
                        chime('gentle');
                        sayBear('try', p3.skipHint);
                      }}
                    />
                </SubReveal>
              </div>
            </PracticeWorkArea>
          </PracticeCard>

          {/* ============================================================
              拍 7：本課重點整理與下一步
          ============================================================ */}
          <SubReveal visible={vis(7)} pause={1100} className="pt-8 space-y-5 max-w-[780px]">
              <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200/80 px-6 py-5 space-y-3">
                <div className="flex items-center gap-2 text-emerald-800 font-extrabold text-[17px]">
                  <CheckCircle2 className="w-5 h-5 shrink-0" />
                  <span>本課重點整理</span>
                </div>
                <ul className="space-y-2 text-[16px] text-stone-700 leading-relaxed">
                  <li>
                    • <b>點斜式</b>：<Tex math="y - y_0 = m(x - x_0)" />，已知「一點＋斜率」立即可列；兩相異點橫座標相同時，直接寫鉛直線；其餘情況先求斜率。
                  </li>
                  <li>
                    • <b>斜截式</b>：<Tex math="y = mx + b" />，斜率為 <Tex math="m" />、<Tex math="y" /> 截距為 <Tex math="b" />（通過 <Tex math="(0, b)" />）。
                  </li>
                  <li>
                    • <b>截距有正負</b>：<Tex math="y" /> 截距是交點的 <Tex math="y" /> 座標，可正、可負、可為 <Tex math="0" />，不是距離。
                  </li>
                  <li>
                    • <b>象限速判</b>：當 <Tex math="m,b" /> 都非零時，用 <Tex math="b" /> 定 <Tex math="y" /> 軸上下、用 <Tex math="m" /> 定爬坡或下坡，就能秒判不通過哪一象限。
                  </li>
                </ul>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-1">
                <button
                  type="button"
                  onClick={() => onSelectLesson('2')}
                  className="group text-left rounded-xl bg-[#fffefb] hover:bg-stone-50 border border-stone-200/90 hover:border-stone-300 px-4 py-4 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-1.5 text-[14px] font-bold text-stone-700 group-hover:text-indigo-700">
                    <ArrowLeft className="w-4 h-4 shrink-0" />
                    回顧 3-1.2 平行與垂直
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
                  onClick={() => onSelectLesson('4')}
                  className="group text-left rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-4 shadow-sm transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2 text-[14px] font-bold">
                    <span>下一課：3-1.4 截距式與一般式</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform shrink-0" />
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
