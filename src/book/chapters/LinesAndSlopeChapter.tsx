import { useCallback, useEffect, useRef, useState } from 'react';
import { BookOpenCheck, CheckCircle2, Wrench } from 'lucide-react';
import type { BookChapterMeta } from '../../data/books';
import {
  EditorialRow,
  FramelessFigure,
  SectionMark,
  StepReveal,
  TextbookLayout,
} from '../components/TextbookLayout';
import { EqBlock, Frac, Sqrt, Var } from '../components/MathFormula';
import { InlineBlank } from '../components/InlineBlank';
import { CrossPill } from '../components/CrossPill';
import {
  DragMatch,
  HelpTriggerDot,
  HelpWhisperPanel,
  InlineDropdown,
  InlineScrubber,
  PredictCard,
  useOnDemandHelp,
} from '../components/Interactions';
import { InlineMathPad } from '../components/InlineMathPad';
import { FoxTutor, type ActiveStepHelp, type TutorToast } from '../components/FoxTutor';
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

const STORAGE_KEY = 'houct_book_lines_and_slope_v22';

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
  const [visHint, setVisHint] = useState<Record<string, boolean>>({});
  const [demoSeq, setDemoSeq] = useState<Record<string, number>>({});
  const [s4B, setS4B] = useState(-1);
  const [tapFeedback, setTapFeedback] = useState<string>('');
  const [tapWrongMsg, setTapWrongMsg] = useState<string>('');
  const [toast, setToast] = useState<TutorToast | null>(null);
  const toastTimer = useRef<number | null>(null);
  const audioRef = useRef<AudioContext | null>(null);

  const PRAISE = ['太準了！✌️', '漂亮！抓到精髓了！', '一針見血！✨', '完全答對！'];
  const sayFox = useCallback((tone: 'good' | 'try' | 'info', text?: string) => {
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    const msg =
      text ?? (tone === 'good' ? PRAISE[Math.floor(Math.random() * PRAISE.length)] : '再試試看喔！');
    setToast({ id: Date.now(), tone, text: msg });
    toastTimer.current = window.setTimeout(
      () => setToast(null),
      tone === 'try' ? 4600 : 2500
    );
  }, []);

  // Discreet "?" figure help controllers (invisible noise until user clicks "?")
  const h1 = useOnDemandHelp(() => setVisHint((v) => ({ ...v, f1: true })));
  const h2 = useOnDemandHelp(() => setVisHint((v) => ({ ...v, f2: true })));
  const h3 = useOnDemandHelp();
  const h5a = useOnDemandHelp(() => setVisHint((v) => ({ ...v, f5: true })));
  const h5b = useOnDemandHelp(() => setVisHint((v) => ({ ...v, f5Tap: true })));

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
          g.gain.exponentialRampToValueAtTime(0.06, t0 + 0.01);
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

  /**
   * Authentic Mathigon Auto-Reveal + Gentle Eyeline Scroll:
   * Lets the student savor their solved answer (~380ms), then smoothly reveals
   * the next section and nudges the viewport down gently so prior context stays visible!
   */
  const gentleNudge = useCallback((deltaY = 175) => {
    window.setTimeout(() => {
      window.scrollBy({ top: deltaY, behavior: 'smooth' });
    }, 110);
  }, []);

  const scheduleAdvance = useCallback(
    (nextStep: number, deltaY = 180) => {
      window.setTimeout(() => {
        setSt((prev) => {
          if (prev.step >= nextStep) return prev;
          return { ...prev, step: nextStep };
        });
        chime('section');
        if (!teacherExpand) gentleNudge(deltaY);
      }, 380);
    },
    [chime, gentleNudge, teacherExpand]
  );

  const triggerDemo = (key: string) => {
    chime('ok');
    setDemoSeq((s) => ({ ...s, [key]: (s[key] || 0) + 1 }));
  };

  const vis = (idx: number) => teacherExpand || st.step >= idx;

  const s3Done =
    st.m3Placed.num === 'p3' && st.m3Placed.den === 'm2' && st.m3Placed.prod === 'm1';
  const s4Done =
    st.m4Placed.s1 === 'eq1' && st.m4Placed.s2 === 'eq2' && st.m4Placed.s3 === 'eq3';
  const s5TapDone = st.s5Tapped.length >= 3;
  const s6Done = st.b6Num && st.b6Den;

  const activeHelp: ActiveStepHelp | null = (() => {
    if (!st.f1Drag) {
      return {
        hint: '起點 A 在 (−1, 0)，想往右 3 格、往上 2 格，就把右圖藍點 B 拖到 (2, 2) 喔！',
        demoLabel: '幫我動畫示範移到 (2, 2)',
        onDemo: () => {
          setVisHint((v) => ({ ...v, f1: true }));
          triggerDemo('f1');
        },
      };
    }
    if (!st.b1Ratio) {
      return {
        hint: '每往右 3 格就上升 2 格；往右走 6 格（變 2 倍），高度會爬升 2 × 2 = 4 格。',
        demoLabel: '自動填入解答 4',
        onDemo: () => {
          chime('ok');
          setSt((p) => ({ ...p, b1Ratio: true }));
          sayFox('good', '沒錯！相似三角形的高寬比永遠固定！');
        },
      };
    }
    if (st.step === 1) {
      return {
        hint: '水平線沒有爬升，斜率是 0；鉛直線分母 Δx = 0 禁止除以 0，斜率不存在。',
        demoLabel: '幫我旋轉羅盤並完成本節',
        onDemo: () => {
          triggerDemo('f2');
          setSt((p) => ({ ...p, f2Vert: true, p2Horiz: true, p2Vert: true }));
          sayFox('good');
        },
      };
    }
    if (st.step === 2) {
      return !st.f3Rot
        ? {
            hint: '按左圖「轉動 90°」看藍色直角三角形如何翻轉成紅色三角形！',
            demoLabel: '播放 90° 旋轉動畫',
            onDemo: () => triggerDemo('f3'),
          }
        : {
            hint: '對照左圖紅色三角形：分子放高 +3、分母放寬 −2，約分相乘得 −1！',
            demoLabel: '自動完成垂直等式',
            onDemo: () => {
              chime('ok');
              setSt((p) => ({ ...p, m3Placed: { num: 'p3', den: 'm2', prod: 'm1' } }));
              sayFox('good');
            },
          };
    }
    if (st.step === 3) {
      return {
        hint: 'y = mx + b 中，m 決定平行與垂直（負倒數），b 決定上下平移的 y 截距！',
        demoLabel: '自動完成三式配對',
        onDemo: () => {
          chime('ok');
          setSt((p) => ({
            ...p,
            s4Predict: p.s4Predict ?? 'same',
            m4Placed: { s1: 'eq1', s2: 'eq2', s3: 'eq3' },
          }));
          sayFox('good');
        },
      };
    }
    if (st.step === 4) {
      return !st.f5Area
        ? {
            hint: '直角三角形面積 ½ ab = 6，只要把端點拉到 (4, 0) 與 (0, 3) 湊出 4×3 = 12！',
            demoLabel: '幫我圍出面積 6',
            onDemo: () => {
              setVisHint((v) => ({ ...v, f5: true }));
              triggerDemo('f5');
            },
          }
        : {
            hint: '無法寫成截距式的 3 條特例是：過原點的 L₁、水平線 L₃、鉛直線 L₄！',
            demoLabel: '標出全部 3 條特例',
            onDemo: () => {
              chime('ok');
              setSt((p) => ({ ...p, s5Tapped: ['origin', 'horiz', 'vert'] }));
              sayFox('good', '全部找齊！唯有一般式能統一表示所有直線！');
            },
          };
    }
    if (st.step === 5) {
      return {
        hint: '把 P(4, 4) 代入分子 |12 + 16 − 12| = 16，分母 3-4-5 畢氏三角形得 5，答案為 16/5！',
        demoLabel: '填入距離 16/5 並完讀',
        onDemo: () => {
          chime('section');
          setSt((p) => ({ ...p, b6Num: true, b6Den: true }));
          sayFox('good', '恭喜完讀 3-1 全章！🎉');
        },
      };
    }
    return { hint: '你已經完讀本章 3-1！隨時可以點右上角重頭體驗，或到下方教具箱繼續探索。' };
  })();

  // Auto-reveal choreography when multi-part gates finish
  useEffect(() => {
    if (st.b1Ratio && st.step === 0) scheduleAdvance(1, 185);
  }, [st.b1Ratio, st.step, scheduleAdvance]);

  useEffect(() => {
    if (st.p2Horiz && st.p2Vert && st.step === 1) scheduleAdvance(2, 185);
  }, [st.p2Horiz, st.p2Vert, st.step, scheduleAdvance]);

  useEffect(() => {
    if (s3Done && st.step === 2) scheduleAdvance(3, 185);
  }, [s3Done, st.step, scheduleAdvance]);

  useEffect(() => {
    if (s4Done && st.step === 3) scheduleAdvance(4, 185);
  }, [s4Done, st.step, scheduleAdvance]);

  useEffect(() => {
    if (s5TapDone && st.step === 4) scheduleAdvance(5, 195);
  }, [s5TapDone, st.step, scheduleAdvance]);

  useEffect(() => {
    if (s6Done && st.step === 5) scheduleAdvance(6, 170);
  }, [s6Done, st.step, scheduleAdvance]);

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
        setVisHint({});
        setTapFeedback('');
        setTapWrongMsg('');
        h1.reset();
        h2.reset();
        h3.reset();
        h5a.reset();
        h5b.reset();
        setTeacherExpand(false);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }}
      onBack={onBack}
    >
      {/* ==================== § 1: 斜率的幾何直覺（右側 Sticky 文圖並排！） ==================== */}
      <StepReveal id="sec-1" visible={true}>
        <SectionMark num={1} title="如何用一個數字，描述一條路有多陡？" />

        <EditorialRow
          figurePosition="right"
          prose={
            <>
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
                把右圖藍色的山頂點 <b>B</b> 拖到 <b>(2, 2)</b>，造出一條「往右 3 格、往上爬 2 格」的斜坡。
              </p>

              {(st.f1Drag || teacherExpand) && (
                <div className="space-y-4 pt-1 animate-book-reveal">
                  <p className="book-prose">
                    我們把「鉛直位移除以水平位移」定義為直線的 <Term id="斜率" />，記作 <Var>m</Var>——幾何上就是右圖那塊{' '}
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
                    因為同一直線上任意兩點圍出的階梯都是 <Term id="相似三角形" />，在這條斜率為{' '}
                    <Frac num="2" den="3" /> 的直線上，如果你從 A <b>往右走 6 格</b>，高度一定正好爬升{' '}
                    <InlineBlank
                      answers={['4']}
                      solved={st.b1Ratio}
                      hint={
                        <>
                          斜率 <Frac num="2" den="3" /> 代表每往右 3 格就上升 2 格；往右 6 格（放大 2 倍），高度就會上升 2 × 2 = 4 格。
                        </>
                      }
                      onSolved={() => {
                        chime('ok');
                        sayFox('good');
                        setSt((p) => ({ ...p, b1Ratio: true }));
                      }}
                      onWrong={() => {
                        chime('gentle');
                        sayFox('try', '再想一下：水平從 3 格變 6 格（2 倍），爬升高度也會變幾倍呢？');
                      }}
                    />{' '}
                    格。
                  </p>
                </div>
              )}
            </>
          }
          figure={
            <FramelessFigure
              figNum="圖 3-1"
              caption="試著開啟「2 倍相似階梯」，感受無論跨大步或小步，高寬比始終不變。"
              helpTrigger={
                <HelpTriggerDot active={h1.tier > 0} solved={st.f1Drag} onClick={h1.advance} />
              }
              helpPanel={
                <HelpWhisperPanel
                  tier={h1.tier}
                  solved={st.f1Drag}
                  hints={[
                    '起點 A 在 (−1, 0)，想往右 3 格、往上 2 格，終點 B 應移到 (−1 + 3, 0 + 2)。',
                    '圖上已亮出綠色目標靶圈，把藍點 B 拖進 (2, 2) 即可！',
                  ]}
                  onNext={h1.advance}
                  onAutoDemo={() => {
                    h1.reset();
                    triggerDemo('f1');
                  }}
                  demoLabel="看動畫示範把 B 移到 (2, 2)"
                />
              }
            >
              <SlopeStairFigure
                goalReached={st.f1Drag}
                showVisualHint={visHint.f1}
                demoSeq={demoSeq.f1}
                highlight={hl}
                onHighlight={setHl}
                onGoalReached={() => {
                  chime('ok');
                  h1.reset();
                  setSt((p) => ({ ...p, f1Drag: true }));
                  if (!teacherExpand) gentleNudge(110);
                }}
              />
            </FramelessFigure>
          }
        />
      </StepReveal>

      {/* ==================== § 2: 水平線與鉛直線（懸停 ??? 下拉單選！） ==================== */}
      <StepReveal id="sec-2" visible={vis(1)}>
        <SectionMark num={2} title="躺平與懸崖：斜率為 0 和「無意義」的差別" />

        <EditorialRow
          figurePosition="right"
          prose={
            <>
              <p className="book-prose">
                把直線想像成繞著原點旋轉的指針：從平緩轉向陡峭時，斜率數值一路暴衝；一旦跨過垂直線，瞬間翻轉成負數。試著轉動右邊羅盤，親眼比較{' '}
                <CrossPill id="horiz" activeId={hl} onHover={setHl} color="emerald">
                  水平線 (0°)
                </CrossPill>{' '}
                與{' '}
                <CrossPill id="vert" activeId={hl} onHover={setHl} color="rose">
                  鉛直線 (90°)
                </CrossPill>{' '}
                的瞬間差異。
              </p>

              <p className="book-prose">
                平平的 <Term id="水平線" /> 沒有任何爬升（Δy = 0），因此斜率等於{' '}
                <InlineDropdown
                  answer="0"
                  solved={st.p2Horiz}
                  options={[
                    { value: '0', label: '0' },
                    { value: '1', label: '1', wrongHint: '斜率 1 是 45° 上坡喔！水平線完全沒爬升，0 ÷ Δx = 0。' },
                    { value: 'undef', label: '不存在（無意義）', wrongHint: '水平線是分子為 0（不是除以 0），所以斜率是實數 0！' },
                  ]}
                  onSolved={() => {
                    chime('ok');
                    sayFox('good', '沒錯！水平線完全沒有爬升，斜率為 0 ✌️');
                    setSt((p) => ({ ...p, p2Horiz: true }));
                  }}
                  onWrong={(hint) => {
                    chime('gentle');
                    sayFox('try', hint || '再看看右圖 0° 水平線喔！');
                  }}
                />
                ；而直挺挺的 <Term id="鉛直線" /> 水平位移 Δx = 0，因數學禁止除以 0，斜率{' '}
                <InlineDropdown
                  answer="undef"
                  solved={st.p2Vert}
                  options={[
                    { value: '0', label: '等於 0', wrongHint: '那是水平線！鉛直線是分母為 0，算不出斜率。' },
                    { value: 'undef', label: '不存在（無意義）' },
                    { value: '90', label: '等於 90', wrongHint: '90° 是傾斜角，不是斜率數值喔！' },
                  ]}
                  onSolved={() => {
                    chime('ok');
                    sayFox('good', '答對了！分母歸零所以斜率不存在！✨');
                    setSt((p) => ({ ...p, p2Vert: true }));
                  }}
                  onWrong={(hint) => {
                    chime('gentle');
                    sayFox('try', hint || '點右圖「90° 鉛直」看看分母變化！');
                  }}
                />
                ，方程式直接寫作 <Var>x</Var> = <Var>c</Var>。
              </p>
            </>
          }
          figure={
            <FramelessFigure
              figNum="圖 3-2"
              caption="拖動端點旋轉，或輕點下方快選角度觀察斜率。"
              helpTrigger={
                <HelpTriggerDot
                  active={h2.tier > 0}
                  solved={st.p2Horiz && st.p2Vert}
                  onClick={h2.advance}
                />
              }
              helpPanel={
                <HelpWhisperPanel
                  tier={h2.tier}
                  solved={st.p2Horiz && st.p2Vert}
                  hints={[
                    '分數「0 除以非零數」等於 0；但「除以 0」在數學上是禁止的（無意義）。',
                    '試著按一下羅盤底下的「0° 水平」與「90° 鉛直」，上方讀數直接揭曉！',
                  ]}
                  onNext={h2.advance}
                  onAutoDemo={() => {
                    h2.reset();
                    triggerDemo('f2');
                    setSt((p) => ({ ...p, f2Vert: true, p2Horiz: true, p2Vert: true }));
                  }}
                  demoLabel="自動轉動羅盤示範"
                />
              }
            >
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
      </StepReveal>

      {/* ==================== § 3: 90° 旋轉無字證明（左側 Sticky 文圖並排！） ==================== */}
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
                直接按左圖的「<b>轉動 90°</b>」：觀察{' '}
                <CrossPill id="blue-tri" activeId={hl} onHover={setHl} color="indigo">
                  藍色原三角形（寬 +3、高 +2）
                </CrossPill>{' '}
                逆時針轉過一個直角後，怎麼化身為{' '}
                <CrossPill id="red-tri" activeId={hl} onHover={setHl} color="rose">
                  紅色垂直三角形
                </CrossPill>
                。
              </p>

              {(st.f3Rot || teacherExpand) && (
                <div className="space-y-3 pt-1 animate-book-reveal">
                  <p className="book-prose">
                    一眼看穿！向右的 <b>寬 +3</b> 豎起來變成 <b>高 +3</b>，向上的 <b>高 +2</b> 倒向左邊變成{' '}
                    <b>寬 −2</b>——因此兩斜率互為 <Term id="倒數" />：
                  </p>

                  <DragMatch
                    layout="inline"
                    instruction="把紅三角形的「高」、「寬」與最後乘積放入等式："
                    hint={
                      <>
                        對照左圖紅三角形：分子放 +3、分母放 −2；
                        <Frac num="2" den="3" /> × <Frac num="3" den="−2" /> 約分後等於 −1。
                      </>
                    }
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
                        wrongHint: '紅三角形的分子是「鉛直高」，左圖豎起來的那條紅邊是 +3！',
                      },
                      {
                        id: 'den',
                        expectedTokenId: 'm2',
                        prefix: <span className="text-stone-500 text-xs font-semibold">÷ 分母</span>,
                        wrongHint: '分母是「水平寬」，原本朝上的高 +2 往左倒下後變成 −2！',
                      },
                      {
                        id: 'prod',
                        expectedTokenId: 'm1',
                        prefix: <span className="math-inline">=</span>,
                        wrongHint: (
                          <>
                            <Frac num="2" den="3" /> × <Frac num="3" den="−2" /> 分子分母全部約光，只留負號 −1！
                          </>
                        ),
                      },
                    ]}
                    placed={st.m3Placed}
                    onPlace={(slotId, tokenId) => {
                      chime('ok');
                      setSt((p) => ({ ...p, m3Placed: { ...p.m3Placed, [slotId]: tokenId } }));
                    }}
                    onWrong={() => chime('gentle')}
                    onAutoFill={() => {
                      chime('ok');
                      setSt((p) => ({ ...p, m3Placed: { num: 'p3', den: 'm2', prod: 'm1' } }));
                    }}
                  />
                </div>
              )}
            </>
          }
          figure={
            <FramelessFigure
              figNum="圖 3-3"
              caption="剛體旋轉 90° 只把「水平與鉛直」互換並反轉其中一個方向。"
              helpTrigger={
                <HelpTriggerDot active={h3.tier > 0} solved={st.f3Rot} onClick={h3.advance} />
              }
              helpPanel={
                <HelpWhisperPanel
                  tier={h3.tier}
                  solved={st.f3Rot}
                  hints={[
                    '點一下「轉動 90°」或把滑桿拉到最右側，看藍三角形怎麼翻成紅三角形。',
                    '也可以點下方直接播放動畫示範！',
                  ]}
                  onNext={h3.advance}
                  onAutoDemo={() => {
                    h3.reset();
                    triggerDemo('f3');
                  }}
                  demoLabel="播放 90° 旋轉動畫"
                />
              }
            >
              <PerpRotationFigure
                reached90={st.f3Rot}
                demoSeq={demoSeq.f3}
                highlight={hl}
                onHighlight={setHl}
                onReached90={() => {
                  chime('ok');
                  h3.reset();
                  setSt((p) => ({ ...p, f3Rot: true }));
                }}
              />
            </FramelessFigure>
          }
        />
      </StepReveal>

      {/* ==================== § 4: 點斜式與斜截式（右側 Sticky 並排 + POE 即時平移動畫！） ==================== */}
      <StepReveal id="sec-4" visible={vis(3)}>
        <SectionMark num={4} title="把「斜率恆定」寫成方程式：點斜式與斜截式" />

        <EditorialRow
          figurePosition="right"
          prose={
            <>
              <p className="book-prose">
                直線上任意動點 P(<Var>x</Var>, <Var>y</Var>) 與定點 A(<Var sub="0">x</Var>, <Var sub="0">y</Var>) 構成的{' '}
                <CrossPill id="slope-tri" activeId={hl} onHover={setHl} color="amber">
                  斜率階梯
                </CrossPill>{' '}
                永遠等於 <Var>m</Var>，把分母一乘就誕生 <Term id="點斜式" />：
              </p>

              <EqBlock label="從斜率定義一步移項" accent="indigo">
                <Var>y</Var> − <Var sub="0">y</Var> = <Var>m</Var>(<Var>x</Var> − <Var sub="0">x</Var>)
              </EqBlock>

              <p className="book-prose">
                把定點選在 y 軸交點{' '}
                <CrossPill id="intercept" activeId={hl} onHover={setHl} color="rose">
                  y 截距 (0, b)
                </CrossPill>
                ，就化簡成最俐落的 <Term id="斜截式" /> <Var>y</Var> = <Var>m</Var>
                <Var>x</Var> + <Var>b</Var>。你可以直接滑動這個行內參數{' '}
                <Var>b</Var> ={' '}
                <InlineScrubber value={s4B} min={-2} max={2} step={0.5} onChange={setS4B} />{' '}
                感受直線升降；先回答下面這題直覺預測：
              </p>

              <PredictCard
                prompt="右圖直線目前是 y = 2x − 1。如果把整條直線「往上平移 3 格」變成 y = 2x + 2，它的斜率會怎麼變？"
                pickedId={st.s4Predict}
                options={[
                  {
                    id: 'bigger',
                    label: '變大（變陡）',
                    correct: false,
                    feedback: '整條線平行上移，傾斜角度完全沒變，所以斜率依然固定在 m = 2，只有 y 截距 b 改變！',
                  },
                  {
                    id: 'same',
                    label: '維持不變（依然是 2）',
                    correct: true,
                    feedback: '看右圖剛剛的平移動畫：整條線平行上移 3 格，m 管旋轉、b 管上下平移，各司其職！',
                  },
                  {
                    id: 'smaller',
                    label: '變小（變緩）',
                    correct: false,
                    feedback: '上下平移不改變傾斜度——看右圖動畫，橘綠斜率階梯完全跟著剛體上移，m 維持為 2！',
                  },
                ]}
                onPick={(opt) => {
                  chime(opt.correct ? 'ok' : 'gentle');
                  setSt((p) => ({ ...p, s4Predict: opt.id }));
                  setDemoSeq((s) => ({ ...s, f4Shift: (s.f4Shift || 0) + 1 }));
                }}
              />

              {(st.s4Predict || teacherExpand) && (
                <div className="animate-book-reveal">
                  <DragMatch
                    layout="rows"
                    instruction="把三條斜截式卡片，配對到各自的幾何特徵："
                    hint={
                      <>
                        x 係數 m 決定平行或垂直，常數 b 是 y 軸交點；垂直斜率為 −<Frac num="1" den="2" />。
                      </>
                    }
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
                        description: '過 A(1, 3) 斜率 2（展開 y − 3 = 2(x − 1)）',
                        wrongHint: '將 y − 3 = 2(x − 1) 移項：y = 2x − 2 + 3 = 2x + 1！',
                      },
                      {
                        id: 's2',
                        expectedTokenId: 'eq2',
                        description: '與上一條平行，整個往下平移 3 格',
                        wrongHint: '平行斜率仍是 2，往下平移 3 格則常數變為 1 − 3 = −2！',
                      },
                      {
                        id: 's3',
                        expectedTokenId: 'eq3',
                        description: '與 y = 2x + 1 垂直，交於同一 y 截距 (0, 1)',
                        wrongHint: (
                          <>
                            垂直斜率為 2 的負倒數 −<Frac num="1" den="2" />，且 y 截距維持 +1！
                          </>
                        ),
                      },
                    ]}
                    placed={st.m4Placed}
                    onPlace={(slotId, tokenId) => {
                      chime('ok');
                      setSt((p) => ({ ...p, m4Placed: { ...p.m4Placed, [slotId]: tokenId } }));
                    }}
                    onWrong={() => chime('gentle')}
                    onAutoFill={() => {
                      chime('ok');
                      setSt((p) => ({ ...p, m4Placed: { s1: 'eq1', s2: 'eq2', s3: 'eq3' } }));
                    }}
                  />
                </div>
              )}
            </>
          }
          figure={
            <FramelessFigure
              figNum="圖 3-4"
              caption="拖動綠點 P 驗證斜率恆為 2；滑動右下角 b 體驗平行升降。"
            >
              <PointSlopeFigure
                animateShiftSeq={demoSeq.f4Shift}
                bValue={s4B}
                onBChange={setS4B}
                highlight={hl}
                onHighlight={setHl}
              />
            </FramelessFigure>
          }
        />
      </StepReveal>

      {/* ==================== § 5: 截距式與一般式（5A 左圖並排 + 5B 右圖點線作答！） ==================== */}
      <StepReveal id="sec-5" visible={vis(4)}>
        <SectionMark num={5} title="截距式的對稱美，與統一萬物的一般式" />

        <EditorialRow
          figurePosition="left"
          prose={
            <>
              <p className="book-prose">
                若直線在兩條座標軸上切出非零的 <Term id="截距" /> (a, 0) 與 (0, b)，方程式能寫成高度對稱的{' '}
                <Term id="截距式" /> <Frac num={<Var>x</Var>} den={<Var>a</Var>} /> +{' '}
                <Frac num={<Var>y</Var>} den={<Var>b</Var>} /> = 1，與兩軸圍出的直角三角形面積正好是{' '}
                <Frac num="1" den="2" />|<Var>a</Var>
                <Var>b</Var>|。
              </p>
              <p className="book-prose">
                拖動左圖座標軸上的兩個端點，在第一象限圍出一個<b>面積恰為 6</b> 的三角形；也可以把滑鼠停在{' '}
                <CrossPill id="normal" activeId={hl} onHover={setHl} color="rose">
                  法向量 n = (a, b)
                </CrossPill>{' '}
                上，偷看 <Term id="一般式" /> 隱藏的垂直彩蛋！
              </p>
            </>
          }
          figure={
            <FramelessFigure
              figNum="圖 3-5"
              caption="同一條線可寫出截距式、一般式與斜截式；一般式係數 (a, b) 天生垂直於直線。"
              helpTrigger={
                <HelpTriggerDot active={h5a.tier > 0} solved={st.f5Area} onClick={h5a.advance} />
              }
              helpPanel={
                <HelpWhisperPanel
                  tier={h5a.tier}
                  solved={st.f5Area}
                  hints={[
                    '三角形面積 = ½ × a × b = 6，只要湊出 a × b = 12 即可！',
                    '左圖已亮出綠圈提示：拉到 (4, 0) 與 (0, 3) 正好圍出面積 6。',
                  ]}
                  onNext={h5a.advance}
                  onAutoDemo={() => {
                    h5a.reset();
                    triggerDemo('f5');
                  }}
                  demoLabel="看動畫圍出 (4, 0) 與 (0, 3)"
                />
              }
            >
              <InterceptAndFormsFigure
                areaSolved={st.f5Area}
                showVisualHint={visHint.f5}
                demoSeq={demoSeq.f5}
                highlight={hl}
                onHighlight={setHl}
                onAreaSolved={() => {
                  chime('ok');
                  h5a.reset();
                  setSt((p) => ({ ...p, f5Area: true }));
                  if (!teacherExpand) gentleNudge(150);
                }}
              />
            </FramelessFigure>
          }
        />

        {(st.f5Area || teacherExpand) && (
          <div className="pt-4 animate-book-reveal">
            <EditorialRow
              figurePosition="right"
              prose={
                <>
                  <p className="book-prose">
                    截距式雖然美，但分母絕不能為 0——並不是每一條直線都寫得出來！
                  </p>
                  <p className="book-prose">
                    <b>直接在右圖 3-6 的座標平面上，點出所有「無法」寫成截距式、必須靠 <Term id="一般式" /> 統一表示的 3 條直線</b>：
                  </p>
                  {tapFeedback && (
                    <div className="text-[13px] font-semibold text-emerald-800 bg-emerald-50/85 border-l-2 border-emerald-400 px-3 py-2 rounded-r-lg animate-book-reveal">
                      ✓ {tapFeedback}
                    </div>
                  )}
                  {tapWrongMsg && (
                    <div className="text-[13px] font-semibold text-amber-900 bg-amber-50/85 border-l-2 border-amber-400 px-3 py-2 rounded-r-lg animate-book-reveal">
                      {tapWrongMsg}
                    </div>
                  )}
                </>
              }
              figure={
                <FramelessFigure
                  figNum="圖 3-6"
                  caption="直接在圖上點擊 3 條無法寫成截距式的特例直線。"
                  helpTrigger={
                    <HelpTriggerDot active={h5b.tier > 0} solved={s5TapDone} onClick={h5b.advance} />
                  }
                  helpPanel={
                    <HelpWhisperPanel
                      tier={h5b.tier}
                      solved={s5TapDone}
                      hints={[
                        '找找看：哪條線「經過原點 (0, 0)」？哪兩條線「平行座標軸、少了一邊截距」？',
                        '圖上已用虛線脈衝標出還沒點到的特例直線（L₁、L₃、L₄）！',
                      ]}
                      onNext={h5b.advance}
                      onAutoDemo={() => {
                        h5b.reset();
                        chime('ok');
                        setTapWrongMsg('');
                        setTapFeedback('過原點（L₁）、水平線（L₃）與鉛直線（L₄）都缺少非零雙截距，唯有一般式能一網打盡！');
                        setSt((p) => ({ ...p, s5Tapped: ['origin', 'horiz', 'vert'] }));
                      }}
                      demoLabel="標出全部 3 條特例"
                    />
                  }
                >
                  <InterceptTapFigure
                    foundIds={st.s5Tapped}
                    showVisualHint={visHint.f5Tap}
                    onTapLine={(id, isTarget, reason) => {
                      if (isTarget) {
                        chime('ok');
                        setTapWrongMsg('');
                        setTapFeedback(reason);
                        setSt((p) => ({
                          ...p,
                          s5Tapped: p.s5Tapped.includes(id) ? p.s5Tapped : [...p.s5Tapped, id],
                        }));
                      } else {
                        chime('gentle');
                        setTapWrongMsg(reason);
                      }
                    }}
                  />
                </FramelessFigure>
              }
            />
          </div>
        )}
      </StepReveal>

      {/* ==================== § 6: 壓軸驚喜——距離公式與鏡像反射（適度跨欄劇場！） ==================== */}
      <StepReveal id="sec-6" visible={vis(5)}>
        <SectionMark num={6} title="壓軸驚喜：不用向量也能導出「點到直線距離」與鏡像反射" />

        <div className="max-w-[700px] space-y-4">
          <p className="book-prose">
            學完 <Term id="一般式" />，最經典的問題來了：線外一點 P(<Var sub="0">x</Var>, <Var sub="0">y</Var>) 到直線{' '}
            <Var>a</Var>
            <Var>x</Var> + <Var>b</Var>
            <Var>y</Var> + <Var>c</Var> = 0 到 <Term id="垂足" /> H 的{' '}
            <CrossPill id="alt-d" activeId={hl} onHover={setHl} color="rose">
              最短垂距 d
            </CrossPill>{' '}
            怎麼算？從 P 引出{' '}
            <CrossPill id="pv" activeId={hl} onHover={setHl} color="emerald">
              鉛直股 PV
            </CrossPill>{' '}
            與{' '}
            <CrossPill id="pu" activeId={hl} onHover={setHl} color="amber">
              水平股 PU
            </CrossPill>{' '}
            圍出直角三角形 △PVU，利用「兩股積 = 斜邊 × 斜邊上的高」即可一步導出：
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

        {/* Intrinsically horizontal theater: controlled 640px centered spread */}
        <FramelessFigure
          figNum="圖 3-7"
          caption="拖動點 P 感受面積法如何即時算出距離；切到②把鏡面上的 Q 拉到 A−Q−B′ 共線，秒殺光線最短路徑！"
          className="max-w-[660px] mx-auto"
        >
          <DistAndReflectFigure highlight={hl} onHighlight={setHl} />
        </FramelessFigure>

        <div className="max-w-[700px] space-y-4">
          <p className="book-prose">
            最後牛刀小試：對照圖 3-7 預設點 <b>P(4, 4)</b> 與直線 <b>3x + 4y − 12 = 0</b>，代入公式算出最簡分數：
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
            <InlineMathPad
              answers={['16/5', '3.2']}
              display={<Frac num="16" den="5" />}
              solved={s6Done}
              hint="分子：12 + 16 − 12 = 16；分母是經典 3-4-5 畢氏三角形得 5，試試用鍵盤的分數鍵輸入！"
              onSolved={() => {
                chime('section');
                sayFox('good', '大功告成！🎉 3-1 全章觀念徹底打通！');
                setSt((p) => ({ ...p, b6Num: true, b6Den: true }));
              }}
              onWrong={(hint) => {
                chime('gentle');
                sayFox('try', hint || '分子 12 + 16 − 12，分母 3-4-5 畢氏數，再試一次！');
              }}
            />
          </EqBlock>
        </div>

        {/* Editorial Printed-Book Summary Sheet & Toolbox Extension */}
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

      {/* Authentic Mathigon Floating Bottom-Right Fox Tutor */}
      <FoxTutor toast={toast} activeHelp={activeHelp} />
    </TextbookLayout>
  );
}
