import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpenCheck, CheckCircle2 } from 'lucide-react';
import type { BookChapterMeta, BookLessonMeta } from '../../data/books';
import {
  EditorialRow,
  FramelessFigure,
  StepReveal,
  SubReveal,
  TextbookLayout,
} from '../components/TextbookLayout';
import { CrossPill } from '../components/CrossPill';
import {
  HelpTriggerDot,
  HelpWhisperPanel,
  InlineDropdown,
  PredictCard,
  useOnDemandHelp,
} from '../components/Interactions';
import { InlineMathPad } from '../components/InlineMathPad';
import { EqBlock, Tex } from '../components/MathFormula';
import { Term } from '../components/Term';
import { BearTutor, type ActiveStepHelp, type TutorToast } from '../components/BearTutor';
import { ExampleCard, PracticeCard, PracticeWorkArea } from '../components/LessonBlocks';
import {
  GeneralFormNormalFigure,
  InterceptAreaFigure,
  InterceptExceptionsFigure,
  InterceptMorphTheater,
} from '../figures/InterceptLessonFigures';

const STORAGE_KEY = 'visual-aids-book-v1:lines-and-slope-4';

interface Lesson4State {
  step: number; // 0..6 (6 = completed!)
  b0Predict: string | null;
  eg1Drop: boolean;
  p1Step1: boolean;
  p1Step2: boolean;
  b2Morphed: boolean;
  b2Drop: boolean;
  b3Tapped: string[];
  eg2Drop: boolean;
  p2Step1: boolean;
  p2Step2: boolean;
}

const INIT_STATE: Lesson4State = {
  step: 0,
  b0Predict: null,
  eg1Drop: false,
  p1Step1: false,
  p1Step2: false,
  b2Morphed: false,
  b2Drop: false,
  b3Tapped: [],
  eg2Drop: false,
  p2Step1: false,
  p2Step2: false,
};

const P1_VARIANTS = [
  {
    a: 6,
    b: -4,
    eqTex: '\\frac{x}{6} + \\frac{y}{-4} = 1',
    lcm: 12,
    genPrefixTex: '2x - 3y =',
    cAns: ['12'],
    cDisplay: '12',
    areaAns: ['12'],
    areaDisplay: '12',
    cHint: '等式兩邊同乘 6 與 4 的最小公倍數 12，右邊就是 12！',
    areaHint: '三角形面積 = ½ |6 × (−4)| = ½ × 24 = 12。',
  },
  {
    a: -3,
    b: 5,
    eqTex: '\\frac{x}{-3} + \\frac{y}{5} = 1',
    lcm: 15,
    genPrefixTex: '-5x + 3y =',
    cAns: ['15'],
    cDisplay: '15',
    areaAns: ['15/2', '7.5'],
    areaDisplay: '\\frac{15}{2}',
    cHint: '兩邊同乘 15 得 −5x + 3y = 15！',
    areaHint: '三角形面積 = ½ |(−3) × 5| = 15/2（或 7.5）。',
  },
  {
    a: 5,
    b: 2,
    eqTex: '\\frac{x}{5} + \\frac{y}{2} = 1',
    lcm: 10,
    genPrefixTex: '2x + 5y =',
    cAns: ['10'],
    cDisplay: '10',
    areaAns: ['5'],
    areaDisplay: '5',
    cHint: '兩邊同乘 10 得 2x + 5y = 10！',
    areaHint: '三角形面積 = ½ |5 × 2| = 5。',
  },
];

const P2_VARIANTS = [
  {
    lineTex: '2x + 3y - 6 = 0',
    mAns: ['-2/3'],
    mDisplay: '-\\frac{2}{3}',
    mHint: '一般式 ax + by + c = 0 的斜率為 m = −a/b = −2/3。',
    rel: '平行' as const,
    ptTex: '(3, 1)',
    formTex: '2x + 3y = k',
    kAns: ['9'],
    kDisplay: '9',
    kHint: '平行維持 2x + 3y = k，代入 (3, 1) 得 k = 2(3) + 3(1) = 9！',
  },
  {
    lineTex: '4x - y + 5 = 0',
    mAns: ['4'],
    mDisplay: '4',
    mHint: '斜率 m = −a/b = −4/(−1) = 4。',
    rel: '垂直' as const,
    ptTex: '(2, -1)',
    formTex: 'x + 4y = k',
    kAns: ['-2'],
    kDisplay: '-2',
    kHint: '垂直係數互換變號得 x + 4y = k，代入 (2, −1) 得 k = 2 + 4(−1) = −2！',
  },
  {
    lineTex: '3x - 5y + 2 = 0',
    mAns: ['3/5', '0.6'],
    mDisplay: '\\frac{3}{5}',
    mHint: '斜率 m = −3/(−5) = 3/5。',
    rel: '垂直' as const,
    ptTex: '(1, 2)',
    formTex: '5x + 3y = k',
    kAns: ['11'],
    kDisplay: '11',
    kHint: '垂直係數互換變號得 5x + 3y = k，代入 (1, 2) 得 k = 5(1) + 3(2) = 11！',
  },
];

interface SlopeLesson4Props {
  chapter: BookChapterMeta;
  lesson: BookLessonMeta;
  onBack: () => void;
  onOpenAid: (slug: string) => void;
  onSelectLesson: (lessonId: string) => void;
  onOpenClassic?: () => void;
}

export function SlopeLesson4({
  chapter,
  lesson,
  onBack,
  onSelectLesson,
}: SlopeLesson4Props) {
  const [st, setSt] = useState<Lesson4State>(() => {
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
  const [p1Idx, setP1Idx] = useState(0);
  const [p2Idx, setP2Idx] = useState(0);
  const [presetSeq, setPresetSeq] = useState(0);
  const [visHintTap, setVisHintTap] = useState(false);
  const [tapOkMsg, setTapOkMsg] = useState('');
  const [tapWrongMsg, setTapWrongMsg] = useState('');
  const [toast, setToast] = useState<TutorToast | null>(null);
  const toastTimer = useRef<number | null>(null);
  const audioRef = useRef<AudioContext | null>(null);

  const hTap = useOnDemandHelp(() => setVisHintTap(true));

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

  const PRAISE = ['太準了！✌️', '漂亮！抓到精髓了！', '一針見血！✨', '完全答對！'];
  const sayBear = useCallback((tone: 'good' | 'try' | 'info', text?: string) => {
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    const msg =
      text ?? (tone === 'good' ? PRAISE[Math.floor(Math.random() * PRAISE.length)] : '再試試看喔！');
    setToast({ id: Date.now(), tone, text: msg });
    toastTimer.current = window.setTimeout(() => setToast(null), tone === 'try' ? 4500 : 2500);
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
  const b3Done = st.b3Tapped.length >= 3;
  const p2Done = st.p2Step1 && st.p2Step2;

  useEffect(() => {
    if (st.b0Predict && st.step === 0) scheduleAdvance(1);
  }, [st.b0Predict, st.step, scheduleAdvance]);

  useEffect(() => {
    if (p1Done && st.step === 1) scheduleAdvance(2);
  }, [p1Done, st.step, scheduleAdvance]);

  useEffect(() => {
    if (st.b2Drop && st.step === 2) scheduleAdvance(3);
  }, [st.b2Drop, st.step, scheduleAdvance]);

  useEffect(() => {
    if (b3Done && st.step === 3) scheduleAdvance(4);
  }, [b3Done, st.step, scheduleAdvance]);

  useEffect(() => {
    if (st.eg2Drop && st.step === 4) scheduleAdvance(5);
  }, [st.eg2Drop, st.step, scheduleAdvance]);

  useEffect(() => {
    if (p2Done && st.step === 5) scheduleAdvance(6);
  }, [p2Done, st.step, scheduleAdvance]);

  const vis = (idx: number) => teacherExpand || st.step >= idx;
  const p1 = P1_VARIANTS[p1Idx];
  const p2 = P2_VARIANTS[p2Idx];

  const activeHelp: ActiveStepHelp | null = (() => {
    if (st.step === 0) {
      return {
        hint: '截距是交點的「有號座標值」：交 x 軸於 (−3, 0) 時，x 截距就是 −3（不是距離 3）！',
      };
    }
    if (st.step === 1) {
      return {
        hint: '截距式轉整數係數只要兩邊同乘最小公倍數；兩軸三角形面積別忘記加絕對值 ½|ab|！',
      };
    }
    if (st.step === 2) {
      return {
        hint: '在代數變形劇場按「把 12 拉進分母」，看著右邊化為 1，就能直接讀出截距！',
      };
    }
    if (st.step === 3) {
      return {
        hint: '無法寫成截距式的 3 條特例是：過原點的 L₁、水平線 L₃、鉛直線 L₄！',
        demoLabel: '幫我標出全部 3 條特例',
        onDemo: () => {
          hTap.reset();
          chime('ok');
          setTapWrongMsg('');
          setTapOkMsg('過原點（L₁）、水平線（L₃）與鉛直線（L₄）都缺少非零雙截距！');
          setSt((p) => ({ ...p, b3Tapped: ['origin', 'horiz', 'vert'] }));
          sayBear('good', '全部找齊！接下來看一般式如何一網打盡！');
        },
      };
    }
    if (st.step === 4) {
      return {
        hint: '與 3x − 2y + 5 = 0 垂直的直線，把係數 3 與 −2 互換並變一個符號，就是 2x + 3y = k！',
      };
    }
    if (st.step === 5) {
      return {
        hint: '一般式 ax + by + c = 0 的斜率為 m = −a/b；平行維持 ax + by = k，垂直改寫 bx − ay = k 再代入點座標！',
      };
    }
    return { hint: '你已完成 3-1.4 全部內容！隨時可以按右上角重頭體驗，或回顧前面微課。' };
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
        setVisHintTap(false);
        setTapOkMsg('');
        setTapWrongMsg('');
        hTap.reset();
        setTeacherExpand(false);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }}
      onBack={onBack}
      onSelectLesson={onSelectLesson}
    >
      {/* ==================== BEAT 0（首拍靜態穩呈）：雙截距與有號座標 ==================== */}
      <StepReveal id="b0" visible={true}>
        <EditorialRow
          figurePosition="right"
          prose={
            <>
              <p className="book-prose">
                上一課我們學會用 <Term id="斜截式" /> 從 <Tex math="y" /> 軸出發描述直線。但如果題目剛好給你直線與兩條座標軸的交點——也就是{' '}
                <CrossPill id="x-int" activeId={hl} onHover={setHl} color="indigo">
                  <Tex math="x" /> 截距 <Tex math="a" />
                </CrossPill>{' '}
                與{' '}
                <CrossPill id="y-int" activeId={hl} onHover={setHl} color="emerald">
                  <Tex math="y" /> 截距 <Tex math="b" />
                </CrossPill>
                ——就能寫出高中最對稱優美的形式，還能一眼算出兩軸圍出的{' '}
                <CrossPill id="area" activeId={hl} onHover={setHl} color="amber">
                  直角三角形面積
                </CrossPill>
                。
              </p>

              <PredictCard
                prompt={
                  <>
                    試試拖動右圖端點，並先答一題觀念考驗：若直線交 <Tex math="x" /> 軸於{' '}
                    <Tex math="(-3, 0)" />、交 <Tex math="y" /> 軸於 <Tex math="(0, 2)" />，它的{' '}
                    <Tex math="x" /> 截距 <Tex math="a" /> 是多少？
                  </>
                }
                pickedId={st.b0Predict}
                options={[
                  {
                    id: 'neg3',
                    label: '−3（有正負號的座標值）',
                    correct: true,
                    feedback: '完全正確！看右圖滑到 (−3, 0) 與 (0, 2)：截距是座標值（可正可負），算面積時才要加絕對值！',
                  },
                  {
                    id: 'pos3',
                    label: '3（到原點的距離）',
                    correct: false,
                    feedback: '這是段考第一大陷阱！截距是交點的「座標數值」而非距離，所以交於 (−3, 0) 時 x 截距是 −3！',
                  },
                ]}
                onPick={(opt) => {
                  chime(opt.correct ? 'ok' : 'gentle');
                  sayBear(opt.correct ? 'good' : 'try', opt.correct ? '觀念超穩！截距有正負號！✌️' : '記住喔：截距是座標值，有正負號！');
                  setSt((p) => ({ ...p, b0Predict: opt.id }));
                  setPresetSeq((n) => n + 1);
                }}
              />
            </>
          }
          figure={
            <FramelessFigure
              figNum="圖 3-11"
              caption="拖動兩軸上的端點，觀察截距式與兩軸三角形面積如何即時連動。"
            >
              <InterceptAreaFigure
                targetPresetSeq={presetSeq}
                highlight={hl}
                onHighlight={setHl}
              />
            </FramelessFigure>
          }
        />
      </StepReveal>

      {/* ==================== BEAT 1：截距式定錨 ＋ 範例 1 ＋ 隨堂練習 1 ==================== */}
      <StepReveal id="b1" visible={vis(1)}>
        <div className="pt-8 border-t border-stone-200/70 max-w-[760px] space-y-4">
          <p className="book-prose">
            當直線在兩軸上的交點皆非原點（<Tex math="a \neq 0" /> 且 <Tex math="b \neq 0" />）時，只要把{' '}
            <Tex math="(a, 0)" /> 與 <Tex math="(0, b)" /> 代入驗算，立刻滿足這條極具對稱美的<b>截距式（Intercept Form）</b>：
          </p>

          <EqBlock label="截距式與兩軸三角形面積" accent="indigo">
            <Tex math="\frac{x}{a} + \frac{y}{b} = 1 \quad (a \neq 0,\; b \neq 0)" />
            <span className="mx-4 text-stone-300">|</span>
            <Tex math="\triangle\text{面積} = \frac{1}{2}|ab|" />
          </EqBlock>
        </div>

        <ExampleCard
          num={1}
          title="已知兩軸截距求直線與面積"
          problem={
            <>
              已知直線 <Tex math="L" /> 的 <Tex math="x" /> 截距為 <Tex math="4" />、<Tex math="y" /> 截距為{' '}
              <Tex math="-3" />，求 <Tex math="L" /> 的方程式，以及 <Tex math="L" /> 與兩座標軸圍出的三角形面積。
            </>
          }
          solution={
            <>
              <div>
                ① 直接代入截距式：<Tex math="\frac{x}{4} + \frac{y}{-3} = 1" />，兩邊同乘 <Tex math="12" /> 化為整數係數得{' '}
                <Tex math="3x - 4y = 12" />。
              </div>
              <div>
                ② 計算兩軸圍出的三角形面積，因為 <Tex math="y" /> 截距為負數，套用公式{' '}
                <Tex math="\frac{1}{2}|ab|" /> 得面積為{' '}
                <InlineDropdown
                  answer="6"
                  solved={st.eg1Drop}
                  options={[
                    { value: '-6', label: '−6', wrongHint: '面積一定是正數，記得套上絕對值 |4 × (−3)| 喔！' },
                    { value: '6', label: '6' },
                    { value: '12', label: '12', wrongHint: '三角形面積別忘記乘以 ½！' },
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
              <SubReveal visible={Boolean(st.eg1Drop || teacherExpand)} className="text-stone-600">
                <Tex math="\triangle = \frac{1}{2}|4 \times (-3)| = \frac{1}{2} \times 12 = 6" />
              </SubReveal>
            </>
          }
        />

        <PracticeCard
          num={1}
          title="截距式化簡與面積計算"
          solved={p1Done}
          onSwap={() => {
            setP1Idx((i) => (i + 1) % P1_VARIANTS.length);
            setSt((p) => ({ ...p, p1Step1: false, p1Step2: false }));
          }}
        >
          <p className="text-[17px] leading-[1.85] text-[#242933]">
            已知直線 <Tex math="L" /> 的截距式為 <Tex math={p1.eqTex} />，請完成以下兩步：
          </p>
          <PracticeWorkArea solved={p1Done}>
            <div className="space-y-3">
              <div className="flex items-center flex-wrap gap-2.5">
                <span className="text-[15px] font-bold text-stone-500 w-[92px] shrink-0">① 同乘 {p1.lcm}</span>
                <Tex math={p1.genPrefixTex} />
                <InlineMathPad
                  answers={p1.cAns}
                  display={<Tex math={p1.cDisplay} />}
                  solved={st.p1Step1}
                  hint={p1.cHint}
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
                <span className="text-[15px] font-bold text-stone-500 w-[92px] shrink-0">② 兩軸面積</span>
                <Tex math="\triangle = \frac{1}{2}|ab| =" />
                <InlineMathPad
                  answers={p1.areaAns}
                  display={<Tex math={p1.areaDisplay} />}
                  solved={st.p1Step2}
                  hint={p1.areaHint}
                  onSolved={() => {
                    chime('ok');
                    sayBear('good', '計算超精準！接下來看反過來怎麼把一般式變身截距式 ✨');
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

      {/* ==================== BEAT 2（✨ 80/20 畫龍點睛亮點：代數變形劇場！） ==================== */}
      <StepReveal id="b2" visible={vis(2)}>
        <div className="pt-10 border-t border-stone-200/70 max-w-[760px] space-y-3">
          <p className="book-prose">
            反過來，如果題目給的是 <Tex math="3x + 4y = 12" />，要怎麼瞬間看出兩軸截距？按下下方按鈕，親眼看著常數項如何一步步變身成截距式：
          </p>
        </div>

        <InterceptMorphTheater
          onCompletedMorph={() => {
            if (!st.b2Morphed) {
              chime('ok');
              setSt((p) => ({ ...p, b2Morphed: true }));
            }
          }}
        />

        <div className="max-w-[760px]">
          <p className="book-prose">
            抓到訣竅了嗎？看到 <Tex math="ax + by = c" />（<Tex math="c \neq 0" />）想讀出兩軸截距，只要把等號右邊透過同除化為{' '}
            <InlineDropdown
              answer="1"
              solved={st.b2Drop}
              options={[
                { value: '0', label: '0', wrongHint: '右邊化成 0 是一般式；截距式右邊必須是 1！' },
                { value: '1', label: '1' },
                { value: '-1', label: '−1', wrongHint: '截距式的標準右邊是 +1，負號要放進分母裡喔！' },
              ]}
              onSolved={() => {
                chime('ok');
                sayBear('good', '沒錯！右邊化成 1，分母就是截距！');
                setSt((p) => ({ ...p, b2Drop: true }));
              }}
              onWrong={(h) => {
                chime('gentle');
                sayBear('try', h);
              }}
            />
            ，再把分子係數約分到分母，兩軸截距瞬間現形！
          </p>
        </div>
      </StepReveal>

      {/* ==================== BEAT 3：截距式的破綻（直接點圖找 3 條特例！） ==================== */}
      <StepReveal id="b3" visible={vis(3)}>
        <div className="pt-10 border-t border-stone-200/70" />
        <EditorialRow
          figurePosition="right"
          prose={
            <>
              <p className="book-prose">
                截距式雖然對稱迷人，但它有一個致命條件：分母 <Tex math="a" /> 與 <Tex math="b" /> 都<b>不能為 0</b>。
              </p>
              <p className="book-prose">
                請直接在右圖的座標平面上，<b>點出所有「無法」寫成截距式的 3 條直線</b>：
              </p>
              {tapOkMsg && (
                <div className="text-[14px] font-semibold text-emerald-800 bg-emerald-50/85 border-l-2 border-emerald-400 px-3.5 py-2 rounded-r-lg animate-book-reveal">
                  ✓ {tapOkMsg}
                </div>
              )}
              {tapWrongMsg && (
                <div className="text-[14px] font-semibold text-amber-900 bg-amber-50/85 border-l-2 border-amber-400 px-3.5 py-2 rounded-r-lg animate-book-reveal">
                  {tapWrongMsg}
                </div>
              )}
            </>
          }
          figure={
            <FramelessFigure
              figNum="圖 3-12"
              caption="直接點擊座標系上的直線，找出 3 條無法寫成截距式的特例。"
              helpTrigger={
                <HelpTriggerDot active={hTap.tier > 0} solved={b3Done} onClick={hTap.advance} />
              }
              helpPanel={
                <HelpWhisperPanel
                  tier={hTap.tier}
                  solved={b3Done}
                  hints={[
                    '想想看：哪條線過原點 (a = b = 0)？哪兩條線平行座標軸、少了一個交點？',
                    '圖上已用虛線脈衝標出還沒點到的特例（L₁、L₃、L₄）！',
                  ]}
                  onNext={hTap.advance}
                  onAutoDemo={() => {
                    hTap.reset();
                    chime('ok');
                    setTapWrongMsg('');
                    setTapOkMsg('過原點（L₁）、水平線（L₃）與鉛直線（L₄）都寫不成截距式！');
                    setSt((p) => ({ ...p, b3Tapped: ['origin', 'horiz', 'vert'] }));
                  }}
                  demoLabel="標出全部 3 條特例"
                />
              }
            >
              <InterceptExceptionsFigure
                foundIds={st.b3Tapped}
                showVisualHint={visHintTap}
                onTapLine={(id, isTarget, reason) => {
                  if (isTarget) {
                    chime('ok');
                    setTapWrongMsg('');
                    setTapOkMsg(reason);
                    sayBear('good');
                    setSt((p) => ({
                      ...p,
                      b3Tapped: p.b3Tapped.includes(id) ? p.b3Tapped : [...p.b3Tapped, id],
                    }));
                  } else {
                    chime('gentle');
                    setTapWrongMsg(reason);
                    sayBear('try', reason);
                  }
                }}
              />
            </FramelessFigure>
          }
        />
      </StepReveal>

      {/* ==================== BEAT 4：一般式大一統 ＋ 平行垂直快招 ＋ 範例 2 ==================== */}
      <StepReveal id="b4" visible={vis(4)}>
        <div className="pt-10 border-t border-stone-200/70" />
        <EditorialRow
          figurePosition="left"
          prose={
            <>
              <p className="book-prose">
                無論是 <Term id="點斜式" />、<Term id="斜截式" /> 還是截距式，都寫不出 <Term id="鉛直線" />。唯一能把平面上<b>每一條直線一網打盡</b>的，就是<b>一般式（General Form）</b>：
              </p>

              <EqBlock label="直線一般式與斜率快讀" accent="emerald">
                <Tex math="ax + by + c = 0 \quad (a, b\;\text{不全為}\;0)" />
                <div className="mt-1.5 text-[16px] text-stone-600">
                  當 <Tex math="b \neq 0" /> 時，<Term id="斜率" /> <Tex math="m = -\frac{a}{b}" />
                </div>
              </EqBlock>

              <p className="book-prose">
                切換左圖的 3 個案例，你會發現：一般式的係數 <Tex math="(a, b)" /> 還藏著高二會學的幾何彩蛋——
                <CrossPill id="normal" activeId={hl} onHover={setHl} color="rose">
                  向量 <Tex math="(a, b)" /> 天生垂直於直線
                </CrossPill>
                ！也因此衍生出段考超實用的<b>平行／垂直快招</b>：與 <Tex math="ax + by + c = 0" />{' '}
                <Term id="平行" /> 可直接設 <Tex math="ax + by = k" />；互相 <Term id="垂直" /> 則把係數互換並變一個符號，設為{' '}
                <Tex math="bx - ay = k" />！
              </p>
            </>
          }
          figure={
            <FramelessFigure
              figNum="圖 3-13"
              caption="切換斜直線、水平線與鉛直線，觀察一般式如何統一全部情況並隱藏垂直向量 (a, b)。"
            >
              <GeneralFormNormalFigure highlight={hl} />
            </FramelessFigure>
          }
        />

        <ExampleCard
          num={2}
          title="平行與垂直快招秒殺"
          problem={
            <>
              求通過點 <Tex math="(2, 1)" /> 且與直線 <Tex math="3x - 2y + 5 = 0" /> 垂直的直線方程式。
            </>
          }
          solution={
            <>
              <div>
                ① 利用垂直快招（係數 <Tex math="3, -2" /> 互換並變一個符號），可設所求直線為{' '}
                <InlineDropdown
                  answer="2x+3y=k"
                  solved={st.eg2Drop}
                  options={[
                    { value: '3x-2y=k', label: '3x − 2y = k', wrongHint: '係數不變是「平行」喔！垂直要把 3 與 −2 互換並變一個符號。' },
                    { value: '2x+3y=k', label: '2x + 3y = k' },
                    { value: '2x-3y=k', label: '2x − 3y = k', wrongHint: '檢驗斜率乘積：(3/2) × (2/3) = +1，還差一個負號才等於 −1！' },
                  ]}
                  onSolved={() => {
                    chime('ok');
                    sayBear('good', '秒殺成功！互換變號一秒寫出垂直線！✌️');
                    setSt((p) => ({ ...p, eg2Drop: true }));
                  }}
                  onWrong={(h) => {
                    chime('gentle');
                    sayBear('try', h);
                  }}
                />
                。
              </div>
              <SubReveal visible={Boolean(st.eg2Drop || teacherExpand)} className="space-y-1.5 text-stone-600">
                <div>
                  ② 將點 <Tex math="(2, 1)" /> 代入得 <Tex math="k = 2(2) + 3(1) = 7" />。
                </div>
                <div className="font-bold text-[#23272f]">
                  故所求直線方程式為 <Tex math="2x + 3y - 7 = 0" />。
                </div>
              </SubReveal>
            </>
          }
        />
      </StepReveal>

      {/* ==================== BEAT 5：隨堂練習 2 ＋ 全課總結 ==================== */}
      <StepReveal id="b5" visible={vis(5)}>
        <div className="pt-6" />
        <PracticeCard
          num={2}
          title="一般式讀斜率與平行垂直快招"
          solved={p2Done}
          onSwap={() => {
            setP2Idx((i) => (i + 1) % P2_VARIANTS.length);
            setSt((p) => ({ ...p, p2Step1: false, p2Step2: false }));
          }}
        >
          <p className="text-[17px] leading-[1.85] text-[#242933]">
            已知直線 <Tex math={`L: ${p2.lineTex}`} />，請完成以下兩步：
          </p>
          <PracticeWorkArea solved={p2Done}>
            <div className="space-y-3">
              <div className="flex items-center flex-wrap gap-2.5">
                <span className="text-[15px] font-bold text-stone-500 w-[96px] shrink-0">① 讀出斜率</span>
                <Tex math="m = -\frac{a}{b} =" />
                <InlineMathPad
                  answers={p2.mAns}
                  display={<Tex math={p2.mDisplay} />}
                  solved={st.p2Step1}
                  hint={p2.mHint}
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
                className="pt-3 border-t border-stone-300/60 space-y-2"
              >
                <div className="text-[15.5px] text-stone-600">
                  求過點 <Tex math={p2.ptTex} /> 且與 <Tex math="L" /> <b>{p2.rel}</b> 的直線，設為{' '}
                  <Tex math={p2.formTex} />：
                </div>
                <div className="flex items-center flex-wrap gap-2.5">
                  <span className="text-[15px] font-bold text-stone-500 w-[96px] shrink-0">② 代入求 k</span>
                  <Tex math="k =" />
                  <InlineMathPad
                    answers={p2.kAns}
                    display={<Tex math={p2.kDisplay} />}
                    solved={st.p2Step2}
                    hint={p2.kHint}
                    onSolved={() => {
                      chime('section');
                      sayBear('good', '恭喜完成 3-1.4 全部微課！🎉');
                      setSt((p) => ({ ...p, p2Step2: true }));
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

        {/* Lesson Summary & Clean Next/Prev Navigation (No redundant overlapping aid!) */}
        <SubReveal visible={Boolean(p2Done || teacherExpand)} className="pt-8 space-y-5 max-w-[760px]">
          <div className="rounded-2xl bg-[#f4f1e8]/90 border border-stone-200/80 p-5 sm:p-6 space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="inline-flex items-center gap-2 text-[13px] font-bold tracking-[0.1em] text-emerald-800">
                <BookOpenCheck className="w-4 h-4 text-emerald-600" />
                3-1.4 本課重點整理
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="w-3.5 h-3.5" />
                本課已掌握
              </span>
            </div>
            <ul className="space-y-2 text-[15.5px] leading-relaxed text-stone-700">
              <li>
                • <b>截距式</b>：<Tex math="\frac{x}{a} + \frac{y}{b} = 1" />（<Tex math="a, b \neq 0" />），截距為有號座標，兩軸三角形面積為{' '}
                <Tex math="\frac{1}{2}|ab|" />。
              </li>
              <li>
                • <b>三種特例寫不成截距式</b>：過原點直線、水平線、鉛直線。
              </li>
              <li>
                • <b>一般式大一統</b>：<Tex math="ax + by + c = 0" /> 涵蓋平面上所有直線；斜率{' '}
                <Tex math="m = -\frac{a}{b}" />（<Tex math="b \neq 0" />），平行設 <Tex math="ax + by = k" />，垂直設{' '}
                <Tex math="bx - ay = k" />。
              </li>
            </ul>
          </div>

          <div className="flex items-center justify-between flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onSelectLesson('3')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white hover:bg-stone-100 border border-stone-200/90 text-[13.5px] font-bold text-stone-700 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              回顧 3-1.3 點斜式與斜截式
            </button>
            <button
              type="button"
              onClick={() => onSelectLesson('5')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-[13.5px] font-bold text-white transition-colors cursor-pointer"
            >
              下一課：3-1.5 最短距離與光線的捷徑
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </SubReveal>
      </StepReveal>

      <BearTutor toast={toast} activeHelp={activeHelp} />
    </TextbookLayout>
  );
}
