import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { BookOpenCheck, CheckCircle2, Wrench } from 'lucide-react';
import type { BookChapterMeta } from '../../data/books';
import {
  ContinueButton,
  EditorialRow,
  FramelessFigure,
  SectionMark,
  StepReveal,
  TextbookLayout,
} from '../components/TextbookLayout';
import { EqBlock, Frac, Sqrt, Var } from '../components/MathFormula';
import { InlineBlank } from '../components/InlineBlank';
import { CrossPill } from '../components/CrossPill';
import { DragMatch, HintTutor, InlinePicker, PredictCard } from '../components/Interactions';
import { Term } from '../components/Term';
import {
  DistAndReflectFigure,
  InterceptAndFormsFigure,
  InterceptTapFigure,
  PerpRotationFigure,
  PointSlopeFigure,
  SlopeDialFigure,
  SlopeStairFigure,
} from '../figures/LinesFigures';

const STORAGE_KEY = 'houct_book_lines_and_slope_v2';

interface ChapterState {
  step: number; // 0..6
  f1Drag: boolean;
  b1Ratio: boolean;
  f2Vert: boolean;
  p2Horiz: boolean;
  p2Vert: boolean;
  f3Rot: boolean;
  m3Placed: Record<string, string>;
  s4Predict: string | null;
  m4Placed: Record<string, string>;
  f5Area: boolean;
  s5Tapped: string[];
  b6Num: boolean;
  b6Den: boolean;
}

const INIT_STATE: ChapterState = {
  step: 0,
  f1Drag: false,
  b1Ratio: false,
  f2Vert: false,
  p2Horiz: false,
  p2Vert: false,
  f3Rot: false,
  m3Placed: {},
  s4Predict: null,
  m4Placed: {},
  f5Area: false,
  s5Tapped: [],
  b6Num: false,
  b6Den: false,
};

interface LinesAndSlopeChapterProps {
  chapter: BookChapterMeta;
  onBack: () => void;
  onOpenAid: (slug: string) => void;
}

export function LinesAndSlopeChapter({ chapter, onBack, onOpenAid }: LinesAndSlopeChapterProps) {
  const [st, setSt] = useState<ChapterState>(() => {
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

  // Per-gate diagnostic messages, attempt counters, visual hint flags, and auto-demo sequence tokens
  const [diag, setDiag] = useState<Record<string, ReactNode>>({});
  const [tries, setTries] = useState<Record<string, number>>({});
  const [visHint, setVisHint] = useState<Record<string, boolean>>({});
  const [demoSeq, setDemoSeq] = useState<Record<string, number>>({});
  const [tapFeedback, setTapFeedback] = useState<string>('');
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
          g.gain.exponentialRampToValueAtTime(0.065, t0 + 0.01);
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

  const recordWrong = (key: string, msg: ReactNode) => {
    chime('gentle');
    setDiag((d) => ({ ...d, [key]: msg }));
    setTries((t) => ({ ...t, [key]: (t[key] || 0) + 1 }));
  };

  const clearDiag = (key: string) => {
    setDiag((d) => ({ ...d, [key]: '' }));
  };

  const triggerDemo = (key: string) => {
    chime('ok');
    setDemoSeq((s) => ({ ...s, [key]: (s[key] || 0) + 1 }));
  };

  const advanceTo = (nextStep: number, scrollId?: string) => {
    chime('section');
    setSt((prev) => ({ ...prev, step: Math.max(prev.step, nextStep) }));
    if (scrollId) {
      window.setTimeout(() => {
        document.getElementById(scrollId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 95);
    }
  };

  const vis = (idx: number) => teacherExpand || st.step >= idx;

  const s3Done =
    st.m3Placed.num === 'p3' && st.m3Placed.den === 'm2' && st.m3Placed.prod === 'm1';
  const s4Done =
    st.m4Placed.s1 === 'eq1' && st.m4Placed.s2 === 'eq2' && st.m4Placed.s3 === 'eq3';
  const s5TapDone = st.s5Tapped.length >= 3;
  const s6Done = st.b6Num && st.b6Den;

  return (
    <TextbookLayout
      chapter={chapter}
      currentStep={st.step}
      totalSteps={6}
      teacherExpand={teacherExpand}
      soundOn={soundOn}
      onToggleTeacherExpand={() => setTeacherExpand((v) => !v)}
      onToggleSound={() => setSoundOn((v) => !v)}
      onReset={() => {
        setSt(INIT_STATE);
        setDiag({});
        setTries({});
        setVisHint({});
        setTapFeedback('');
        setTeacherExpand(false);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }}
      onBack={onBack}
    >
      {/* ==================== § 1: 斜率的幾何直覺 ==================== */}
      <StepReveal id="sec-1" visible={true}>
        <SectionMark num={1} title="如何用一個數字，描述一條路有多陡？" />

        <div className="max-w-[700px] space-y-4">
          <p className="book-prose">
            想像你在山區健行，眼前有兩條筆直的步道。光看終點有多高，其實無法判斷哪條更難爬——真正決定坡度的，是每往前跨越一段{' '}
            <CrossPill id="run" activeId={hl} onHover={setHl} color="amber">
              水平位移 Δx
            </CrossPill>
            ，海拔會抬升多少{' '}
            <CrossPill id="rise" activeId={hl} onHover={setHl} color="emerald">
              鉛直位移 Δy
            </CrossPill>
            。
          </p>
          <p className="book-prose">
            動手把下圖藍色的山頂點 <b>B</b> 拖到 <b>(2, 2)</b>，造出一條「往右 3 格、往上爬 2 格」的斜坡；你也可以把滑鼠停在上方彩色詞彙上，觀察圖中對應線段如何亮起。
          </p>
        </div>

        <FramelessFigure
          figNum="圖 3-1"
          caption="試著開啟右上角的「2 倍相似階梯」，感受無論跨大步或小步，高寬比始終紋風不動。"
        >
          <SlopeStairFigure
            goalReached={st.f1Drag}
            showVisualHint={visHint.f1}
            demoSeq={demoSeq.f1}
            highlight={hl}
            onHighlight={setHl}
            onGoalReached={() => {
              chime('ok');
              setSt((p) => ({ ...p, f1Drag: true }));
            }}
          />
          <HintTutor
            hints={[
              '起點 A 在 (−1, 0)，想讓往右走 3 格（Δx = +3）、往上爬 2 格（Δy = +2），終點 B 的座標會落在 (−1 + 3, 0 + 2)。',
              '圖上已經幫你點亮綠色目標靶圈了，直接把藍點 B 拖進 (2, 2) 圓圈裡就行！',
            ]}
            solved={st.f1Drag}
            onVisualHint={() => setVisHint((v) => ({ ...v, f1: true }))}
            onAutoDemo={() => triggerDemo('f1')}
            demoLabel="看動畫示範把 B 移到 (2, 2)"
            align="center"
          />
        </FramelessFigure>

        {(st.f1Drag || teacherExpand) && (
          <div className="max-w-[700px] space-y-4 animate-book-reveal">
            <p className="book-prose">
              數學家把「鉛直位移除以水平位移」定義為直線的 <Term id="斜率" />，記作 <Var>m</Var>——幾何意義就是圖中那塊{' '}
              <CrossPill id="unit" activeId={hl} onHover={setHl} color="indigo">
                寬度為 1 的單位步階
              </CrossPill>{' '}
              所爬升的高度：
            </p>

            <EqBlock label="斜率定義" accent="indigo">
              <Var>m</Var> ={' '}
              <Frac
                num={
                  <>
                    <Var sub="2">y</Var> − <Var sub="1">y</Var>
                  </>
                }
                den={
                  <>
                    <Var sub="2">x</Var> − <Var sub="1">x</Var>
                  </>
                }
              />{' '}
              （<Var sub="1">x</Var> ≠ <Var sub="2">x</Var>）
            </EqBlock>

            <p className="book-prose">
              因為同一直線上任意兩點圍出的階梯都是 <Term id="相似三角形" />，這條斜率為 <Frac num="2" den="3" />{' '}
              的直線上，如果你從 A 一口氣<b>往右走 6 格</b>，高度一定正好爬升{' '}
              <InlineBlank
                answers={['4']}
                solved={st.b1Ratio}
                onSolved={() => {
                  chime('ok');
                  clearDiag('b1');
                  setSt((p) => ({ ...p, b1Ratio: true }));
                }}
                onWrong={() =>
                  recordWrong('b1', '水平位移從 3 格放大成 6 格（變 2 倍），爬升的 2 格也要同步放大 2 倍喔！')
                }
              />{' '}
              格。
            </p>

            <HintTutor
              hints={[
                <>
                  斜率 <Frac num="2" den="3" /> 代表「每往右 3 格，就往上 2 格」。
                </>,
                '往右 6 格等於走了兩次「3 格」，所以高度上升 2 × 2 = 4 格。',
              ]}
              attempts={tries.b1}
              diagnostic={diag.b1}
              solved={st.b1Ratio}
              onAutoDemo={() => {
                chime('ok');
                clearDiag('b1');
                setSt((p) => ({ ...p, b1Ratio: true }));
              }}
              demoLabel="顯示解答 (4) 並繼續"
            />

            {st.b1Ratio && st.step === 0 && !teacherExpand && (
              <ContinueButton label="懂了！看斜率的兩個極端邊界" onClick={() => advanceTo(1, 'sec-2')} />
            )}
          </div>
        )}
      </StepReveal>

      {/* ==================== § 2: 水平線與鉛直線（雜誌雙欄並排！） ==================== */}
      <StepReveal id="sec-2" visible={vis(1)}>
        <SectionMark num={2} title="躺平與懸崖：斜率為 0 和「無意義」的差別" />

        <EditorialRow
          prose={
            <>
              <p className="book-prose">
                把直線想像成繞著原點旋轉的指針：從平緩轉向陡峭時，斜率數值一路暴衝；一旦跨過垂直線，瞬間翻轉成負數。
              </p>
              <p className="book-prose">
                試著轉動右邊的羅盤，親眼比較{' '}
                <CrossPill id="horiz" activeId={hl} onHover={setHl} color="emerald">
                  水平線 (0°)
                </CrossPill>{' '}
                與{' '}
                <CrossPill id="vert" activeId={hl} onHover={setHl} color="rose">
                  鉛直線 (90°)
                </CrossPill>{' '}
                的瞬間差異——把指針轉到 <b>90° 鉛直線</b> 感受一下分母歸零！
              </p>

              <div className="pt-2 space-y-3">
                <p className="book-prose">
                  看清楚高一段考最容易掉進的觀念陷阱：平平的 <Term id="水平線" /> 沒有任何爬升（Δy = 0），因此斜率等於
                  <InlinePicker
                    answer="0"
                    solved={st.p2Horiz}
                    options={[
                      { value: '0', label: '0' },
                      { value: '1', label: '1', wrongHint: '斜率 1 是 45° 上坡喔！水平線高度完全沒變化，0 ÷ Δx = 0。' },
                      { value: 'undef', label: '無意義', wrongHint: '水平線是分子為 0（0 可以當分子），所以斜率是實數 0，不是無意義！' },
                    ]}
                    onSolved={() => {
                      chime('ok');
                      clearDiag('p2');
                      setSt((p) => ({ ...p, p2Horiz: true }));
                    }}
                    onWrong={(hint) => recordWrong('p2', hint || '再看看右圖 0° 水平線的斜率顯示！')}
                  />
                  ；而直挺挺的 <Term id="鉛直線" /> 水平位移 Δx = 0，因數學禁止除以 0，斜率
                  <InlinePicker
                    answer="undef"
                    solved={st.p2Vert}
                    options={[
                      { value: '0', label: '等於 0', wrongHint: '那是水平線！鉛直線不是不陡，而是「陡到分母為 0」算不出來。' },
                      { value: 'undef', label: '不存在（無意義）' },
                      { value: 'inf', label: '等於 90', wrongHint: '90° 是夾角，不是斜率數值喔！當 Δx = 0 時斜率不存在。' },
                    ]}
                    onSolved={() => {
                      chime('ok');
                      clearDiag('p2');
                      setSt((p) => ({ ...p, p2Vert: true }));
                    }}
                    onWrong={(hint) => recordWrong('p2', hint || '把右圖按一下「90° 鉛直」就能一眼看到答案！')}
                  />
                  ，方程式直接寫作 <Var>x</Var> = <Var>c</Var>。
                </p>

                <HintTutor
                  hints={[
                    '分數「0 除以非零數」等於 0；但「除以 0」在數學上是禁止的（無意義）。',
                    '點一下右邊羅盤底下的「0° 水平」與「90° 鉛直」，上方讀數會直接揭曉兩者差異！',
                  ]}
                  attempts={tries.p2}
                  diagnostic={diag.p2}
                  solved={st.p2Horiz && st.p2Vert}
                  onVisualHint={() => setVisHint((v) => ({ ...v, f2: true }))}
                  onAutoDemo={() => {
                    triggerDemo('f2');
                    clearDiag('p2');
                    setSt((p) => ({ ...p, f2Vert: true, p2Horiz: true, p2Vert: true }));
                  }}
                  demoLabel="自動旋轉羅盤示範並繼續"
                />
              </div>
            </>
          }
          figure={
            <FramelessFigure figNum="圖 3-2" caption="拖動端點旋轉，或輕點下方快選角度觀察斜率變化。">
              <SlopeDialFigure
                showVisualHint={visHint.f2}
                demoSeq={demoSeq.f2}
                highlight={hl}
                onTriedVertical={() => {
                  if (!st.f2Vert) chime('ok');
                  setSt((p) => ({ ...p, f2Vert: true }));
                }}
              />
            </FramelessFigure>
          }
        />

        {st.p2Horiz && st.p2Vert && st.step === 1 && !teacherExpand && (
          <ContinueButton label="完全分清楚了！揭開垂直斜率的旋轉秘密" onClick={() => advanceTo(2, 'sec-3')} />
        )}
      </StepReveal>

      {/* ==================== § 3: 90° 旋轉無字證明（雜誌雙欄並排 + 拖曳積木！） ==================== */}
      <StepReveal id="sec-3" visible={vis(2)}>
        <SectionMark num={3} title="90° 旋轉無字證明：為什麼垂直斜率相乘是 −1？" />

        <EditorialRow
          figurePosition="left"
          prose={
            <>
              <p className="book-prose">
                兩條 <Term id="平行" /> 的直線傾斜度相同，<Var sub="1">m</Var> = <Var sub="2">m</Var> 非常直覺。但兩條互相{' '}
                <Term id="垂直" /> 的斜直線，為什麼斜率相乘偏偏等於 −1？
              </p>
              <p className="book-prose">
                與其硬背口訣，直接按左圖的「<b>轉動 90°</b>」：觀察{' '}
                <CrossPill id="blue-tri" activeId={hl} onHover={setHl} color="indigo">
                  原本的藍色三角形（寬 +3、高 +2）
                </CrossPill>{' '}
                逆時針轉過一個直角後，怎麼化身為{' '}
                <CrossPill id="red-tri" activeId={hl} onHover={setHl} color="rose">
                  紅色的垂直三角形
                </CrossPill>
                ！
              </p>
              {!st.f3Rot && !teacherExpand && (
                <HintTutor
                  hints={[
                    '點一下左邊的「轉動 90°」按鈕，或直接把角度滑桿拉到最右邊 90°。',
                    '轉到 90° 後，原本水平朝右的「寬 +3」會豎直站起來，原本朝上的「高 +2」會向左倒下！',
                  ]}
                  solved={st.f3Rot}
                  onAutoDemo={() => triggerDemo('f3')}
                  demoLabel="幫我播放 90° 旋轉動畫"
                />
              )}
            </>
          }
          figure={
            <FramelessFigure figNum="圖 3-3" caption="剛體旋轉 90° 不改變邊長，只把「水平與鉛直」互換並反轉其中一個方向。">
              <PerpRotationFigure
                reached90={st.f3Rot}
                demoSeq={demoSeq.f3}
                highlight={hl}
                onHighlight={setHl}
                onReached90={() => {
                  chime('ok');
                  setSt((p) => ({ ...p, f3Rot: true }));
                }}
              />
            </FramelessFigure>
          }
        />

        {(st.f3Rot || teacherExpand) && (
          <div className="max-w-[700px] space-y-4 animate-book-reveal">
            <p className="book-prose">
              一眼就看穿了！原本向右的 <b>寬 +3</b> 豎起來變成向上的 <b>高 +3</b>，原本向上的 <b>高 +2</b> 倒向左邊變成{' '}
              <b>寬 −2</b>——因此垂直兩線的斜率天生互為 <Term id="倒數" />。把正確的數值積木放進下方等式，完成這條黃金定律：
            </p>

            <DragMatch
              layout="inline"
              instruction="將紅三角形的「高」、「寬」與最後乘積放入對應槽位："
              tokens={[
                { id: 'p3', label: '+3' },
                { id: 'm2', label: '−2' },
                { id: 'm1', label: '−1' },
                { id: 'p1', label: '+1' },
              ]}
              slots={[
                {
                  id: 'num',
                  expectedTokenId: 'p3',
                  prefix: (
                    <span className="math-inline">
                      <Var sub="1">m</Var> · <Var sub="2">m</Var> = <Frac num="2" den="3" /> × 分子
                    </span>
                  ),
                  wrongHint: '紅三角形的斜率分子是「鉛直高」，對照圖 3-3 豎起來的那條紅邊是 +3！',
                },
                {
                  id: 'den',
                  expectedTokenId: 'm2',
                  prefix: <span className="text-stone-500 text-sm font-semibold">÷ 分母</span>,
                  wrongHint: '分母是「水平寬」，原本朝上的高 +2 往左倒下後變成 −2！',
                },
                {
                  id: 'prod',
                  expectedTokenId: 'm1',
                  prefix: <span className="math-inline">=</span>,
                  wrongHint: (
                    <>
                      <Frac num="2" den="3" /> × <Frac num="3" den="−2" />，分子分母全部約分，留下一個負號 −1！
                    </>
                  ),
                },
              ]}
              placed={st.m3Placed}
              onPlace={(slotId, tokenId) => {
                chime('ok');
                clearDiag('m3');
                setSt((p) => ({ ...p, m3Placed: { ...p.m3Placed, [slotId]: tokenId } }));
              }}
              onWrong={(hint) => recordWrong('m3', hint)}
            />

            <HintTutor
              hints={[
                '斜率 = 鉛直高 ÷ 水平寬。先看圖 3-3 紅色三角形上標註的「高 +3」與「寬 −2」。',
                <>
                  分子放 +3、分母放 −2；再把 <Frac num="2" den="3" /> × <Frac num="3" den="−2" /> 約分，乘積就是 −1。
                </>,
              ]}
              attempts={tries.m3}
              diagnostic={diag.m3}
              solved={s3Done}
              onAutoDemo={() => {
                chime('ok');
                clearDiag('m3');
                setSt((p) => ({ ...p, m3Placed: { num: 'p3', den: 'm2', prod: 'm1' } }));
              }}
              demoLabel="填入完整推導並繼續"
            />

            {s3Done && st.step === 2 && !teacherExpand && (
              <ContinueButton label="太巧妙了！從斜率寫出直線方程式" onClick={() => advanceTo(3, 'sec-4')} />
            )}
          </div>
        )}
      </StepReveal>

      {/* ==================== § 4: 點斜式與斜截式（POE 預測動畫 + 方程式配對！） ==================== */}
      <StepReveal id="sec-4" visible={vis(3)}>
        <SectionMark num={4} title="把「斜率恆定」寫成方程式：點斜式與斜截式" />

        <div className="max-w-[700px] space-y-4">
          <p className="book-prose">
            給定一個定點 A(<Var sub="0">x</Var>, <Var sub="0">y</Var>) 與斜率 <Var>m</Var>，直線上任意動點 P(
            <Var>x</Var>, <Var>y</Var>) 與 A 算出的{' '}
            <CrossPill id="slope-tri" activeId={hl} onHover={setHl} color="amber">
              斜率階梯
            </CrossPill>{' '}
            永遠等於 <Var>m</Var>。把分母往右一乘，就自然誕生最萬用的 <Term id="點斜式" />：
          </p>

          <EqBlock label="從斜率定義一步移項" accent="indigo">
            <Frac
              num={
                <>
                  <Var>y</Var> − <Var sub="0">y</Var>
                </>
              }
              den={
                <>
                  <Var>x</Var> − <Var sub="0">x</Var>
                </>
              }
            />{' '}
            = <Var>m</Var>　⟹　<Var>y</Var> − <Var sub="0">y</Var> = <Var>m</Var>(<Var>x</Var> − <Var sub="0">x</Var>)
          </EqBlock>

          <p className="book-prose">
            如果把定點直接選在 y 軸交點{' '}
            <CrossPill id="intercept" activeId={hl} onHover={setHl} color="rose">
              y 截距 (0, b)
            </CrossPill>
            ，方程式就化簡成最俐落的 <Term id="斜截式" /> <Var>y</Var> = <Var>m</Var>
            <Var>x</Var> + <Var>b</Var>。在動手調拉桿之前，先憑直覺猜一題：
          </p>

          <PredictCard
            prompt="目前圖 3-4 的直線是 y = 2x − 1。如果把整條直線「往上平移 3 格」變成 y = 2x + 2，它的斜率會怎麼變？"
            pickedId={st.s4Predict}
            options={[
              {
                id: 'bigger',
                label: '變大（變陡）',
                correct: false,
                feedback: '整條線只是平行往上抬高，傾斜角度一模一樣，所以斜率依然牢牢固定在 m = 2，只有 y 截距 b 改變！',
              },
              {
                id: 'same',
                label: '維持不變（依然是 2）',
                correct: true,
                feedback: '看下方剛剛平移動畫：整條線平行上移 3 格，傾斜程度完全沒變！m 管旋轉、b 管上下平移，各司其職。',
              },
              {
                id: 'smaller',
                label: '變小（變緩）',
                correct: false,
                feedback: '上下平移不會改變直線的傾斜度——看下方動畫，橘綠斜率階梯完全跟著剛體上移，斜率維持 m = 2！',
              },
            ]}
            onPick={(opt) => {
              chime(opt.correct ? 'ok' : 'gentle');
              setSt((p) => ({ ...p, s4Predict: opt.id }));
              setDemoSeq((s) => ({ ...s, f4Shift: (s.f4Shift || 0) + 1 }));
            }}
          />
        </div>

        <FramelessFigure
          figNum="圖 3-4"
          caption="拖動綠點 P(x, y) 驗證線段上處處斜率皆為 2；滑動右下角 b 體驗直線的平行升降。"
        >
          <PointSlopeFigure
            animateShiftSeq={demoSeq.f4Shift}
            highlight={hl}
            onHighlight={setHl}
          />
        </FramelessFigure>

        {(st.s4Predict || teacherExpand) && (
          <div className="max-w-[700px] space-y-4 animate-book-reveal">
            <DragMatch
              layout="rows"
              instruction="快速對照！把這三條斜截式卡片，配對到它們各自的幾何特徵："
              tokens={[
                {
                  id: 'eq1',
                  label: (
                    <span className="math-inline">
                      <Var>y</Var> = 2<Var>x</Var> + 1
                    </span>
                  ),
                },
                {
                  id: 'eq2',
                  label: (
                    <span className="math-inline">
                      <Var>y</Var> = 2<Var>x</Var> − 2
                    </span>
                  ),
                },
                {
                  id: 'eq3',
                  label: (
                    <span className="math-inline">
                      <Var>y</Var> = −<Frac num="1" den="2" />
                      <Var>x</Var> + 1
                    </span>
                  ),
                },
              ]}
              slots={[
                {
                  id: 's1',
                  expectedTokenId: 'eq1',
                  description: '通過 A(1, 3) 且斜率為 2（將 y − 3 = 2(x − 1) 化簡）',
                  wrongHint: '把 y − 3 = 2(x − 1) 展開移項：y = 2x − 2 + 3 = 2x + 1！',
                },
                {
                  id: 's2',
                  expectedTokenId: 'eq2',
                  description: '與上一條線互相平行，但整個往下平移 3 格',
                  wrongHint: '平行代表斜率還是 2，往下平移 3 格則 y 截距從 +1 變成 1 − 3 = −2！',
                },
                {
                  id: 's3',
                  expectedTokenId: 'eq3',
                  description: '與 y = 2x + 1 互相垂直，且交於同一個 y 截距 (0, 1)',
                  wrongHint: (
                    <>
                      垂直斜率是 2 的負倒數 −<Frac num="1" den="2" />，且 y 截距維持 +1！
                    </>
                  ),
                },
              ]}
              placed={st.m4Placed}
              onPlace={(slotId, tokenId) => {
                chime('ok');
                clearDiag('m4');
                setSt((p) => ({ ...p, m4Placed: { ...p.m4Placed, [slotId]: tokenId } }));
              }}
              onWrong={(hint) => recordWrong('m4', hint)}
            />

            <HintTutor
              hints={[
                '斜截式 y = mx + b 中，前面 x 的係數 m 決定平行或垂直，最後常數 b 就是 y 軸交點高度。',
                <>
                  第一格展開得 y = 2x + 1；平行往下 3 格是 y = 2x − 2；垂直取負倒數 −<Frac num="1" den="2" /> 是 y = −<Frac num="1" den="2" />x + 1。
                </>,
              ]}
              attempts={tries.m4}
              diagnostic={diag.m4}
              solved={s4Done}
              onAutoDemo={() => {
                chime('ok');
                clearDiag('m4');
                setSt((p) => ({ ...p, m4Placed: { s1: 'eq1', s2: 'eq2', s3: 'eq3' } }));
              }}
              demoLabel="完成配對示範並繼續"
            />

            {s4Done && st.step === 3 && !teacherExpand && (
              <ContinueButton label="完全融會貫通！進入截距式與一般式" onClick={() => advanceTo(4, 'sec-5')} />
            )}
          </div>
        )}
      </StepReveal>

      {/* ==================== § 5: 截距式與一般式（拖曳圍面積 + 圖上直接點選直線！） ==================== */}
      <StepReveal id="sec-5" visible={vis(4)}>
        <SectionMark num={5} title="截距式的對稱美，與統一萬物的一般式" />

        <div className="max-w-[700px] space-y-4">
          <p className="book-prose">
            若直線在兩條座標軸上切出非零的 <Term id="截距" /> (a, 0) 與 (0, b)，方程式能寫成高度對稱的{' '}
            <Term id="截距式" /> <Frac num={<Var>x</Var>} den={<Var>a</Var>} /> +{' '}
            <Frac num={<Var>y</Var>} den={<Var>b</Var>} /> = 1，與兩軸圍出的直角三角形面積正好是{' '}
            <Frac num="1" den="2" />|<Var>a</Var>
            <Var>b</Var>|。
          </p>
          <p className="book-prose">
            動手拖動圖 3-5 座標軸上的兩個端點，在第一象限圍出一個<b>面積恰為 6</b> 的三角形；也可以把滑鼠停在{' '}
            <CrossPill id="normal" activeId={hl} onHover={setHl} color="rose">
              法向量 n = (a, b)
            </CrossPill>{' '}
            上，偷看 <Term id="一般式" /> 隱藏的垂直彩蛋！
          </p>
        </div>

        <FramelessFigure
          figNum="圖 3-5"
          caption="同一條直線可以同時寫出截距式、一般式與斜截式；一般式的係數 (a, b) 天生垂直於直線。"
        >
          <InterceptAndFormsFigure
            areaSolved={st.f5Area}
            showVisualHint={visHint.f5}
            demoSeq={demoSeq.f5}
            highlight={hl}
            onHighlight={setHl}
            onAreaSolved={() => {
              chime('ok');
              setSt((p) => ({ ...p, f5Area: true }));
            }}
          />
          <HintTutor
            hints={[
              '直角三角形面積 = ½ × 底(a) × 高(b) = 6，也就是要讓 a × b = 12。',
              '圖上已亮出綠圈提示：把端點拉到 (4, 0) 與 (0, 3)（或 (6, 0) 與 (0, 2)）就正好圍出面積 6！',
            ]}
            solved={st.f5Area}
            onVisualHint={() => setVisHint((v) => ({ ...v, f5: true }))}
            onAutoDemo={() => triggerDemo('f5')}
            demoLabel="看動畫圍出 (4, 0) 與 (0, 3)"
            align="center"
          />
        </FramelessFigure>

        {(st.f5Area || teacherExpand) && (
          <div className="space-y-4 animate-book-reveal">
            <div className="max-w-[700px]">
              <p className="book-prose">
                截距式雖然美，但分母絕不能為 0——所以並不是每一條線都寫得出來！<b>直接在圖 3-6 的座標平面上，點出所有「無法」寫成截距式、必須靠 <Term id="一般式" /> 統一表示的 3 條直線</b>：
              </p>
            </div>

            <FramelessFigure
              figNum="圖 3-6"
              caption="直接點擊圖上的直線作答——找齊 3 條無法寫成截距式的特例！"
            >
              <InterceptTapFigure
                foundIds={st.s5Tapped}
                showVisualHint={visHint.f5Tap}
                onTapLine={(id, isTarget, reason) => {
                  if (isTarget) {
                    chime('ok');
                    clearDiag('f5Tap');
                    setTapFeedback(reason);
                    setSt((p) => ({
                      ...p,
                      s5Tapped: p.s5Tapped.includes(id) ? p.s5Tapped : [...p.s5Tapped, id],
                    }));
                  } else {
                    recordWrong('f5Tap', reason);
                  }
                }}
              />

              {tapFeedback && (
                <div className="mt-2.5 text-center text-[13px] font-semibold text-emerald-800 bg-emerald-50/85 border border-emerald-200/80 rounded-xl px-3.5 py-2 max-w-[540px] mx-auto animate-book-reveal">
                  ✓ {tapFeedback}
                </div>
              )}

              <HintTutor
                hints={[
                  '問自己兩個問題：有沒有哪條線「經過原點 (0, 0)」？有沒有哪條線「根本沒交到 x 軸或 y 軸」？',
                  '圖上已用虛線脈衝標出還沒點到的特例直線——直接點點看 L₁、L₃ 或 L₄！',
                ]}
                attempts={tries.f5Tap}
                diagnostic={diag.f5Tap}
                solved={s5TapDone}
                onVisualHint={() => setVisHint((v) => ({ ...v, f5Tap: true }))}
                onAutoDemo={() => {
                  chime('ok');
                  clearDiag('f5Tap');
                  setTapFeedback('過原點（L₁）、水平線（L₃）與鉛直線（L₄）都缺少非零雙截距，唯有一般式 ax + by + c = 0 能一網打盡！');
                  setSt((p) => ({ ...p, s5Tapped: ['origin', 'horiz', 'vert'] }));
                }}
                demoLabel="標出全部 3 條特例並繼續"
                align="center"
              />
            </FramelessFigure>

            {s5TapDone && st.step === 4 && !teacherExpand && (
              <ContinueButton label="進入壓軸：免向量導出距離公式與光線反射" onClick={() => advanceTo(5, 'sec-6')} />
            )}
          </div>
        )}
      </StepReveal>

      {/* ==================== § 6: 壓軸驚喜——免向量距離公式與鏡像反射 ==================== */}
      <StepReveal id="sec-6" visible={vis(5)}>
        <SectionMark num={6} title="壓軸驚喜：不用向量也能導出「點到直線距離」與鏡像反射" />

        <div className="max-w-[700px] space-y-4">
          <p className="book-prose">
            學完 <Term id="一般式" />，最經典的問題登場了：線外一點 P(<Var sub="0">x</Var>, <Var sub="0">y</Var>) 到直線{' '}
            <Var>a</Var>
            <Var>x</Var> + <Var>b</Var>
            <Var>y</Var> + <Var>c</Var> = 0 的最短距離——也就是到 <Term id="垂足" /> H 的{' '}
            <CrossPill id="alt-d" activeId={hl} onHover={setHl} color="rose">
              垂線段高 d
            </CrossPill>
            ——該怎麼算？
          </p>
          <p className="book-prose">
            其實不必等到高二學 <Term id="法向量" />！看圖 3-7：從 P 同時引出{' '}
            <CrossPill id="pv" activeId={hl} onHover={setHl} color="emerald">
              鉛直股 PV
            </CrossPill>{' '}
            與{' '}
            <CrossPill id="pu" activeId={hl} onHover={setHl} color="amber">
              水平股 PU
            </CrossPill>{' '}
            撞到直線，圍成直角三角形 △PVU。由國中就熟到不行的「兩股積 = 斜邊 × 斜邊上的高」消去公因數後，距離公式瞬間水到渠成：
          </p>

          <EqBlock label="點到直線距離公式" accent="emerald">
            <Var>d</Var> ={' '}
            <Frac
              num={
                <>
                  |<Var>a</Var>
                  <Var sub="0">x</Var> + <Var>b</Var>
                  <Var sub="0">y</Var> + <Var>c</Var>|
                </>
              }
              den={
                <Sqrt>
                  <Var sup="2">a</Var> + <Var sup="2">b</Var>
                </Sqrt>
              }
            />
          </EqBlock>
        </div>

        <FramelessFigure
          figNum="圖 3-7"
          caption="拖動點 P 感受面積法如何即時算出距離；切到分頁②把鏡面上的 Q 拉到 A−Q−B′ 共線，秒殺光線最短路徑！"
        >
          <DistAndReflectFigure highlight={hl} onHighlight={setHl} />
        </FramelessFigure>

        <div className="max-w-[700px] space-y-4">
          <p className="book-prose">
            最後一哩路牛刀小試：對照圖 3-7 預設的點 <b>P(4, 4)</b> 與直線 <b>3x + 4y − 12 = 0</b>，親手代入距離公式算出最簡分數：
          </p>

          <EqBlock accent="indigo">
            <Var>d</Var> ={' '}
            <Frac
              num="|3(4) + 4(4) − 12|"
              den={
                <Sqrt>
                  3<sup className="math-sup">2</sup> + 4<sup className="math-sup">2</sup>
                </Sqrt>
              }
            />{' '}
            ={' '}
            <Frac
              num={
                <InlineBlank
                  answers={['16']}
                  solved={st.b6Num}
                  widthClass="w-11"
                  onSolved={() => {
                    chime('ok');
                    clearDiag('b6');
                    setSt((p) => ({ ...p, b6Num: true, step: p.b6Den ? 6 : p.step }));
                  }}
                  onWrong={() => recordWrong('b6', '分子小心算一下：3×4 + 4×4 − 12 = 12 + 16 − 12 = 16！')}
                />
              }
              den={
                <InlineBlank
                  answers={['5']}
                  solved={st.b6Den}
                  widthClass="w-10"
                  onSolved={() => {
                    chime('ok');
                    clearDiag('b6');
                    setSt((p) => ({ ...p, b6Den: true, step: p.b6Num ? 6 : p.step }));
                  }}
                  onWrong={() =>
                    recordWrong(
                      'b6',
                      <>
                        分母是經典 3-4-5 畢氏三角形：<Sqrt>9 + 16</Sqrt> = <Sqrt>25</Sqrt> = 5！
                      </>
                    )
                  }
                />
              }
            />
          </EqBlock>

          <HintTutor
            hints={[
              <>
                分子把 (4, 4) 代入 |3x + 4y − 12|；分母算{' '}
                <Sqrt>
                  3<sup className="math-sup">2</sup> + 4<sup className="math-sup">2</sup>
                </Sqrt>
                。
              </>,
              <>
                分子 12 + 16 − 12 = 16，分母 <Sqrt>25</Sqrt> = 5，所以距離 <Var>d</Var> = <Frac num="16" den="5" /> = 3.2。
              </>,
            ]}
            attempts={tries.b6}
            diagnostic={diag.b6}
            solved={s6Done}
            onAutoDemo={() => {
              chime('section');
              clearDiag('b6');
              setSt((p) => ({ ...p, b6Num: true, b6Den: true, step: 6 }));
            }}
            demoLabel="顯示解答並完成本章"
            align="center"
          />
        </div>

        {/* Editorial Printed-Book Summary Sheet & Toolbox Extension (Zero Loud SaaS Card!) */}
        {(s6Done || teacherExpand) && (
          <div className="mt-12 pt-10 border-t border-stone-200/90 max-w-[760px] space-y-8 animate-book-reveal">
            <div className="rounded-2xl bg-[#f4f1e8]/90 border border-stone-200/80 p-6 sm:p-7 space-y-4">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.12em] text-emerald-800">
                  <BookOpenCheck className="w-4 h-4 text-emerald-600" />
                  3-1 本章核心筆記 · 全章完成
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  6 / 6 節已掌握
                </span>
              </div>

              <ul className="space-y-2.5 text-[14.5px] leading-relaxed text-stone-700">
                <li>
                  • <b>斜率本質</b>：<Var>m</Var> = <Frac num="Δy" den="Δx" />；水平線 <Var>m</Var> = 0、鉛直線斜率無意義。
                </li>
                <li>
                  • <b>平行與垂直</b>：平行 <Var sub="1">m</Var> = <Var sub="2">m</Var>；斜線互相垂直 ⟺{' '}
                  <Var sub="1">m</Var> · <Var sub="2">m</Var> = −1（90° 旋轉寬高互換並變號）。
                </li>
                <li>
                  • <b>直線四式互補</b>：點斜式與斜截式最直覺、截距式最對稱，唯有一般式{' '}
                  <Var>a</Var>
                  <Var>x</Var> + <Var>b</Var>
                  <Var>y</Var> + <Var>c</Var> = 0 能涵蓋包含鉛直線在內的所有直線。
                </li>
                <li>
                  • <b>距離與對稱</b>：點到直線距離來自直角三角形斜邊上的高；光線最短路徑靠 <Term id="對稱點" /> 化折為直。
                </li>
              </ul>
            </div>

            {chapter.relatedAidSlugs && chapter.relatedAidSlugs.length > 0 && (
              <div className="space-y-3">
                <div className="text-xs font-bold tracking-[0.12em] text-stone-400">
                  延伸閱讀與實作 · 前往獨立教具箱
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => onOpenAid('slope-master')}
                    className="group text-left rounded-xl bg-[#fffefb] hover:bg-indigo-50/50 border border-stone-200/90 hover:border-indigo-300 px-4 py-3.5 transition-all"
                  >
                    <div className="flex items-center gap-2 text-[14px] font-bold text-stone-800 group-hover:text-indigo-700">
                      <Wrench className="w-4 h-4 text-indigo-600 shrink-0" />
                      斜率與直線四式 5★ 工坊
                    </div>
                    <p className="mt-1 text-xs text-stone-500">
                      自由實驗全參數滑桿＋課堂大螢幕投影與 5 顆星實戰演練。
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenAid('point-symmetry-challenge')}
                    className="group text-left rounded-xl bg-[#fffefb] hover:bg-indigo-50/50 border border-stone-200/90 hover:border-indigo-300 px-4 py-3.5 transition-all"
                  >
                    <div className="flex items-center gap-2 text-[14px] font-bold text-stone-800 group-hover:text-indigo-700">
                      <Wrench className="w-4 h-4 text-indigo-600 shrink-0" />
                      距離與對稱反射劇場
                    </div>
                    <p className="mt-1 text-xs text-stone-500">
                      自由切換任意鏡面線與光線入射角，深度操作對稱反射。
                    </p>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </StepReveal>
    </TextbookLayout>
  );
}
