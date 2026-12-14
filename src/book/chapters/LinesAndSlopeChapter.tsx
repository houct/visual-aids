import { useCallback, useEffect, useRef, useState } from 'react';
import { Award, CheckCircle2, Wrench } from 'lucide-react';
import type { BookChapterMeta } from '../../data/books';
import { ContinueButton, InlineFigure, StepReveal, TextbookLayout } from '../components/TextbookLayout';
import { EqBlock, Frac, Sqrt, Var } from '../components/MathFormula';
import { InlineBlank } from '../components/InlineBlank';
import { Term } from '../components/Term';
import {
  DistAndReflectFigure,
  InterceptAndFormsFigure,
  PerpRotationFigure,
  PointSlopeFigure,
  SlopeDialFigure,
  SlopeStairFigure,
} from '../figures/LinesFigures';

const STORAGE_KEY = 'houct_book_lines_and_slope_v1';

interface ChapterState {
  step: number; // 0..6 (6 = completed!)
  f1Drag: boolean;
  b1Ratio: boolean;
  f2Vert: boolean;
  b2Horiz: boolean;
  f3Rot: boolean;
  b3Num: boolean;
  b3Prod: boolean;
  b4M: boolean;
  b4B: boolean;
  f5Area: boolean;
  b5Multi: boolean;
  b6Den: boolean;
  b6Num: boolean;
}

const INIT_STATE: ChapterState = {
  step: 0,
  f1Drag: false,
  b1Ratio: false,
  f2Vert: false,
  b2Horiz: false,
  f3Rot: false,
  b3Num: false,
  b3Prod: false,
  b4M: false,
  b4B: false,
  f5Area: false,
  b5Multi: false,
  b6Den: false,
  b6Num: false,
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
  const [hints, setHints] = useState<Record<string, string>>({});
  const [s5Picks, setS5Picks] = useState<Set<string>>(new Set());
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
          const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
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
          g.gain.exponentialRampToValueAtTime(0.07, t0 + 0.01);
          g.gain.exponentialRampToValueAtTime(0.0008, t0 + d);
          o.connect(g);
          g.connect(ctx.destination);
          o.start(t0);
          o.stop(t0 + d + 0.02);
        };
        if (kind === 'gentle') play(250, 0.12);
        else if (kind === 'ok') {
          play(587.33, 0.08, 0);
          play(880, 0.13, 0.06);
        } else {
          [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => play(f, 0.15, i * 0.065));
        }
      } catch {}
    },
    [soundOn]
  );

  const advanceTo = (nextStep: number, scrollId?: string) => {
    chime('section');
    setSt((prev) => ({ ...prev, step: Math.max(prev.step, nextStep) }));
    if (scrollId) {
      window.setTimeout(() => {
        document.getElementById(scrollId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 90);
    }
  };

  const vis = (idx: number) => teacherExpand || st.step >= idx;

  const setHint = (key: string, msg: string) => {
    chime('gentle');
    setHints((prev) => ({ ...prev, [key]: msg }));
  };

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
        setS5Picks(new Set());
        setHints({});
        setTeacherExpand(false);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }}
      onBack={onBack}
    >
      {/* ==================== SECTION 1 ==================== */}
      <StepReveal id="sec-1" visible={true}>
        <h2 className="text-xl sm:text-2xl font-black text-slate-900">
          1. 如何用一個數字，描述一條路有多陡？
        </h2>
        <p className="text-[15.5px] sm:text-base leading-[1.85] text-slate-700">
          想像你在山區健行，眼前有兩條筆直的步道。光是看終點高度，並不能判斷哪一條比較難爬——真正決定坡度陡峭程度的，是每往前走一段{' '}
          <Term id="水平位移" />，高度會爬升多少 <Term id="鉛直位移" />。
        </p>
        <p className="text-[15.5px] sm:text-base leading-[1.85] text-slate-700">
          動手試試下方這張插圖：直接拖動藍色的山頂點 <b>B</b>，把它移到座標 <b>(2, 2)</b>，造出一條「向右走 3 格、向上爬 2 格」的斜坡。
        </p>

        <InlineFigure
          badge={st.f1Drag ? '✓ 實驗完成：已造出 Δx = +3、Δy = +2 的階梯' : '互動插圖 ① · 拖動點 B 到 (2, 2)'}
          badgeTone={st.f1Drag ? 'emerald' : 'indigo'}
          caption="提示：試著按右下角「疊加 2 倍相似階梯」，觀察兩組直角三角形的高寬比是否改變。"
        >
          <SlopeStairFigure
            goalReached={st.f1Drag}
            onGoalReached={() => {
              chime('ok');
              setSt((p) => ({ ...p, f1Drag: true }));
            }}
          />
        </InlineFigure>

        {(st.f1Drag || teacherExpand) && (
          <div className="space-y-4 animate-book-reveal">
            <p className="text-[15.5px] sm:text-base leading-[1.85] text-slate-700">
              在數學上，我們把「鉛直位移除以水平位移」稱為直線的 <Term id="斜率" />，通常以符號{' '}
              <Var>m</Var> 表示。只要知道直線上任意相異兩點 (<Var sub="1">x</Var>, <Var sub="1">y</Var>) 與 (
              <Var sub="2">x</Var>, <Var sub="2">y</Var>)，就能精準算出它：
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

            <p className="text-[15.5px] sm:text-base leading-[1.85] text-slate-700">
              因為同一直線上任意兩點圍出的階梯都是 <Term id="相似三角形" />，無論你跨大步還是小步，斜率永遠不變！例如在上面這條斜率為{' '}
              <Frac num="2" den="3" /> 的直線上，如果你從 A 沿直線<b>向右走了 6 格</b>，高度一定會上升{' '}
              <InlineBlank
                answers={['4']}
                solved={st.b1Ratio}
                onSolved={() => {
                  chime('ok');
                  setHints((h) => ({ ...h, b1: '' }));
                  setSt((p) => ({ ...p, b1Ratio: true }));
                }}
                onWrong={() => setHint('b1', '分母從 3 變成 6（放大 2 倍），分子的 2 也要同乘 2 喔！')}
              />{' '}
              格。
            </p>

            {hints.b1 && (
              <p className="text-xs sm:text-sm font-semibold text-amber-800 bg-amber-50 border-l-3 border-amber-400 px-3 py-2 rounded-r-xl">
                {hints.b1}
              </p>
            )}

            {st.b1Ratio && st.step === 0 && !teacherExpand && (
              <ContinueButton label="太清楚了！繼續看下一節" onClick={() => advanceTo(1, 'sec-2')} />
            )}
          </div>
        )}
      </StepReveal>

      {/* ==================== SECTION 2 ==================== */}
      <StepReveal id="sec-2" visible={vis(1)}>
        <hr className="border-slate-200/80 my-8" />
        <h2 className="text-xl sm:text-2xl font-black text-slate-900">
          2. 躺平與懸崖：斜率為 0 和「無意義」的差別
        </h2>
        <p className="text-[15.5px] sm:text-base leading-[1.85] text-slate-700">
          如果把一條直線像時鐘指針一樣繞著原點旋轉一整圈，斜率會從正數爬向極大、跨過垂直懸崖後瞬間翻成負數！轉動下方圓盤，特別感受{' '}
          <Term id="水平線" /> 與 <Term id="鉛直線" /> 的瞬間差異：
        </p>

        <InlineFigure
          badge={st.f2Vert ? '✓ 已親眼見證鉛直線 Δx = 0！' : '互動插圖 ② · 拖曳端點旋轉至鉛直線 (90°)'}
          badgeTone={st.f2Vert ? 'emerald' : 'indigo'}
          caption="觀察角度越接近 90° 時斜率數值如何暴衝，直到 90° 整時分母歸零。"
        >
          <SlopeDialFigure
            onTriedVertical={() => {
              if (!st.f2Vert) chime('ok');
              setSt((p) => ({ ...p, f2Vert: true }));
            }}
          />
        </InlineFigure>

        <p className="text-[15.5px] sm:text-base leading-[1.85] text-slate-700">
          記住高一段考最容易掉進的陷阱：平平的 <Term id="水平線" /> 是分子 Δy = 0，因此斜率等於{' '}
          <InlineBlank
            answers={['0']}
            solved={st.b2Horiz}
            onSolved={() => {
              chime('ok');
              setHints((h) => ({ ...h, b2: '' }));
              setSt((p) => ({ ...p, b2Horiz: true }));
            }}
            onWrong={() => setHint('b2', '水平線往右走但完全沒有爬升，0 ÷ Δx 等於多少呢？')}
          />
          ；而直挺挺的 <Term id="鉛直線" /> 是分母 Δx = 0，數學中禁止除以 0，所以它的斜率<b>不存在（無意義）</b>，方程式直接寫作{' '}
          <Var>x</Var> = <Var>c</Var>。
        </p>

        {hints.b2 && (
          <p className="text-xs sm:text-sm font-semibold text-amber-800 bg-amber-50 border-l-3 border-amber-400 px-3 py-2 rounded-r-xl">
            {hints.b2}
          </p>
        )}

        {st.b2Horiz && st.step === 1 && !teacherExpand && (
          <ContinueButton label="懂了！解開垂直斜率的秘密" onClick={() => advanceTo(2, 'sec-3')} />
        )}
      </StepReveal>

      {/* ==================== SECTION 3 ==================== */}
      <StepReveal id="sec-3" visible={vis(2)}>
        <hr className="border-slate-200/80 my-8" />
        <h2 className="text-xl sm:text-2xl font-black text-slate-900">
          3. 90° 旋轉無字證明：為什麼垂直斜率相乘是 −1？
        </h2>
        <p className="text-[15.5px] sm:text-base leading-[1.85] text-slate-700">
          兩條 <Term id="平行" /> 的直線傾斜度完全一致，所以 <Var sub="1">m</Var> = <Var sub="2">m</Var>{' '}
          非常自然。但為什麼兩條互相 <Term id="垂直" /> 的斜直線，斜率乘起來偏偏等於 −1？與其硬背公式，不如直接把直角三角形轉轉看！
        </p>

        <InlineFigure
          badge={st.f3Rot ? '✓ 90° 旋轉完成！觀察寬與高如何互換並變號' : '互動插圖 ③ · 按「播放」或拖動滑桿至 90°'}
          badgeTone={st.f3Rot ? 'emerald' : 'indigo'}
          caption="藍色三角形（寬 +3、高 +2）逆時針旋轉 90° 後，化身為紅色三角形（高 +3、寬 −2）。"
        >
          <PerpRotationFigure
            reached90={st.f3Rot}
            onReached90={() => {
              chime('ok');
              setSt((p) => ({ ...p, f3Rot: true }));
            }}
          />
        </InlineFigure>

        {(st.f3Rot || teacherExpand) && (
          <div className="space-y-4 animate-book-reveal">
            <p className="text-[15.5px] sm:text-base leading-[1.85] text-slate-700">
              一眼就看穿了！原本向右的「寬 +3」豎起來變成向上的「高 +3」，原本向上的「高 +2」倒向左邊變成「寬 −2」。因此兩條垂直線的斜率互為{' '}
              <Term id="倒數" />，請親手完成這條黃金等式：
            </p>

            <EqBlock label="垂直線斜率定律" accent="emerald">
              <Var sub="1">m</Var> · <Var sub="2">m</Var> = <Frac num="2" den="3" /> ×{' '}
              <Frac
                num={
                  <InlineBlank
                    answers={['3']}
                    solved={st.b3Num}
                    widthClass="w-10"
                    onSolved={() => {
                      chime('ok');
                      setSt((p) => ({ ...p, b3Num: true }));
                    }}
                    onWrong={() => setHint('b3', '看紅三角形豎起來的那條高，長度是 +3！')}
                  />
                }
                den="−2"
              />{' '}
              ={' '}
              <InlineBlank
                answers={['-1']}
                display="−1"
                solved={st.b3Prod}
                widthClass="w-12"
                onSolved={() => {
                  chime('ok');
                  setHints((h) => ({ ...h, b3: '' }));
                  setSt((p) => ({ ...p, b3Prod: true }));
                }}
                onWrong={() => setHint('b3', '2/3 乘以 3/(−2)，分子分母全部約光，只剩下負號 −1！')}
              />
            </EqBlock>

            {hints.b3 && (
              <p className="text-xs sm:text-sm font-semibold text-amber-800 bg-amber-50 border-l-3 border-amber-400 px-3 py-2 rounded-r-xl">
                {hints.b3}
              </p>
            )}

            {st.b3Num && st.b3Prod && st.step === 2 && !teacherExpand && (
              <ContinueButton label="太神奇了！繼續探索直線方程式" onClick={() => advanceTo(3, 'sec-4')} />
            )}
          </div>
        )}
      </StepReveal>

      {/* ==================== SECTION 4 ==================== */}
      <StepReveal id="sec-4" visible={vis(3)}>
        <hr className="border-slate-200/80 my-8" />
        <h2 className="text-xl sm:text-2xl font-black text-slate-900">
          4. 把「斜率恆定」寫成方程式：點斜式與斜截式
        </h2>
        <p className="text-[15.5px] sm:text-base leading-[1.85] text-slate-700">
          現在我們已經知道一條直線只要給定一個定點 A(<Var sub="0">x</Var>, <Var sub="0">y</Var>) 與斜率 <Var>m</Var>{' '}
          就能唯一決定。直線上任意動點 P(<Var>x</Var>, <Var>y</Var>) 與 A 算出的斜率永遠等於 <Var>m</Var>——把分母乘到右邊，就自然誕生了最實用的{' '}
          <Term id="點斜式" />：
        </p>

        <EqBlock label="從斜率定義直接移項" accent="indigo">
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

        <InlineFigure
          badge="互動插圖 ④ · 拖動綠點 P(x, y) 並試著平移截距 b"
          caption="觀察無論 P 滑到哪裡，(y − y₀) 永遠是 (x − x₀) 的 2 倍；調整 b 則讓整條直線上下平移。"
        >
          <PointSlopeFigure />
        </InlineFigure>

        <p className="text-[15.5px] sm:text-base leading-[1.85] text-slate-700">
          當我們把定點直接選在 y 軸交點 (0, <Var>b</Var>)，方程式就化簡為最優雅的 <Term id="斜截式" />{' '}
          <Var>y</Var> = <Var>m</Var><Var>x</Var> + <Var>b</Var>。試試看：將通過 A(1, 3)、斜率為 2 的點斜式{' '}
          <Var>y</Var> − 3 = 2(<Var>x</Var> − 1) 移項化簡，會得到：
        </p>

        <EqBlock accent="slate">
          <Var>y</Var> ={' '}
          <InlineBlank
            answers={['2']}
            solved={st.b4M}
            widthClass="w-10"
            onSolved={() => {
              chime('ok');
              setSt((p) => ({ ...p, b4M: true }));
            }}
            onWrong={() => setHint('b4', '把右邊 2(x − 1) 展開成 2x − 2，x 的係數就是斜率 2 喔！')}
          />
          <Var>x</Var> +{' '}
          <InlineBlank
            answers={['1']}
            solved={st.b4B}
            widthClass="w-10"
            onSolved={() => {
              chime('ok');
              setHints((h) => ({ ...h, b4: '' }));
              setSt((p) => ({ ...p, b4B: true }));
            }}
            onWrong={() => setHint('b4', '2x − 2 再加上左邊移過來的 +3，常數項是 +1（正好是上圖的 y 截距 (0, 1)）！')}
          />
        </EqBlock>

        {hints.b4 && (
          <p className="text-xs sm:text-sm font-semibold text-amber-800 bg-amber-50 border-l-3 border-amber-400 px-3 py-2 rounded-r-xl">
            {hints.b4}
          </p>
        )}

        {st.b4M && st.b4B && st.step === 3 && !teacherExpand && (
          <ContinueButton label="完全明白！進入截距式與一般式" onClick={() => advanceTo(4, 'sec-5')} />
        )}
      </StepReveal>

      {/* ==================== SECTION 5 ==================== */}
      <StepReveal id="sec-5" visible={vis(4)}>
        <hr className="border-slate-200/80 my-8" />
        <h2 className="text-xl sm:text-2xl font-black text-slate-900">
          5. 截距式的對稱美，與統一萬物的一般式
        </h2>
        <p className="text-[15.5px] sm:text-base leading-[1.85] text-slate-700">
          若直線剛好在兩條座標軸上切出非零的 <Term id="截距" /> (a, 0) 與 (0, b)，方程式能寫成極度對稱的{' '}
          <Term id="截距式" /> <Frac num={<Var>x</Var>} den={<Var>a</Var>} /> +{' '}
          <Frac num={<Var>y</Var>} den={<Var>b</Var>} /> = 1，與兩軸圍出的直角三角形面積正好是{' '}
          <Frac num="1" den="2" />|<Var>a</Var><Var>b</Var>|。
        </p>
        <p className="text-[15.5px] sm:text-base leading-[1.85] text-slate-700">
          動手拖動下圖座標軸上的兩個端點，在第一象限圍出一個<b>面積恰為 6</b> 的三角形（有多組正解，如 (4, 0) 與 (0, 3)），並點一下「顯示法向量」看看{' '}
          <Term id="一般式" /> 隱藏的幾何彩蛋！
        </p>

        <InlineFigure
          badge={st.f5Area ? '✓ 成功圍出面積 6！同時對照同一條線的四種寫法' : '互動插圖 ⑤ · 拖動兩軸截距圍出面積 6'}
          badgeTone={st.f5Area ? 'emerald' : 'indigo'}
          caption="注意觀察一般式 ax + by + c = 0 的係數 (a, b)，正好就是垂直於直線的法向量 n！"
        >
          <InterceptAndFormsFigure
            areaSolved={st.f5Area}
            onAreaSolved={() => {
              chime('ok');
              setSt((p) => ({ ...p, f5Area: true }));
            }}
          />
        </InlineFigure>

        <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 space-y-3">
          <p className="text-sm font-bold text-slate-800">
            小思考（複選）：因為截距式分母不能為 0，請問下列哪些直線<b>無法</b>寫成截距式，必須靠 <Term id="一般式" /> 來統一表示？
          </p>
          <div className="space-y-2">
            {[
              { id: 'origin', text: '通過原點 (0, 0) 的直線（例如 y = 2x，a = b = 0）' },
              { id: 'normal', text: '通過 (4, 0) 與 (0, 3) 的斜直線' },
              { id: 'axis', text: '水平線或鉛直線（缺少其中一個座標軸交點）' },
            ].map((opt) => {
              const picked = s5Picks.has(opt.id);
              const lockedCorrect = st.b5Multi && (opt.id === 'origin' || opt.id === 'axis');
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={st.b5Multi}
                  onClick={() => {
                    const next = new Set(s5Picks);
                    if (next.has(opt.id)) next.delete(opt.id);
                    else next.add(opt.id);
                    setS5Picks(next);
                  }}
                  className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-sm font-semibold flex items-center gap-2.5 transition-all ${
                    lockedCorrect
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                      : picked
                        ? 'bg-indigo-50 border-indigo-400 text-indigo-900'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-indigo-300'
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded border flex items-center justify-center text-[11px] shrink-0 ${
                      lockedCorrect
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : picked
                          ? 'bg-indigo-600 border-indigo-600 text-white'
                          : 'border-slate-300 bg-white'
                    }`}
                  >
                    {lockedCorrect || picked ? '✓' : ''}
                  </span>
                  <span>{opt.text}</span>
                </button>
              );
            })}
          </div>

          {!st.b5Multi && (
            <button
              type="button"
              onClick={() => {
                if (s5Picks.has('origin') && s5Picks.has('axis') && !s5Picks.has('normal')) {
                  chime('ok');
                  setHints((h) => ({ ...h, b5: '' }));
                  setSt((p) => ({ ...p, b5Multi: true }));
                } else {
                  setHint('b5', '想想看：只要有「截距為 0」或「根本沒交到某一軸」，分母就沒辦法填入非零實數喔！');
                }
              }}
              className="px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-colors"
            >
              檢查歸納
            </button>
          )}

          {hints.b5 && <p className="text-xs font-semibold text-amber-800">{hints.b5}</p>}
        </div>

        {st.b5Multi && st.step === 4 && !teacherExpand && (
          <ContinueButton label="進入壓軸：免向量導出距離公式與鏡像反射" onClick={() => advanceTo(5, 'sec-6')} />
        )}
      </StepReveal>

      {/* ==================== SECTION 6 ==================== */}
      <StepReveal id="sec-6" visible={vis(5)}>
        <hr className="border-slate-200/80 my-8" />
        <h2 className="text-xl sm:text-2xl font-black text-slate-900">
          6. 壓軸驚喜：不用向量也能導出「點到直線距離」與光線反射
        </h2>
        <p className="text-[15.5px] sm:text-base leading-[1.85] text-slate-700">
          學完 <Term id="一般式" />，最經典的問題來了：線外一點 P(<Var sub="0">x</Var>, <Var sub="0">y</Var>) 到直線{' '}
          <Var>a</Var><Var>x</Var> + <Var>b</Var><Var>y</Var> + <Var>c</Var> = 0 的最短距離（也就是到{' '}
          <Term id="垂足" /> H 的距離 <Var>d</Var>）怎麼算？
        </p>
        <p className="text-[15.5px] sm:text-base leading-[1.85] text-slate-700">
          不用等到高二學 <Term id="法向量" />！看下方插圖：從 P 同時引出一條鉛直線段 <b>PV</b> 與水平線段 <b>PU</b>{' '}
          撞到直線，圍成直角三角形 △PVU，而 <Var>d</Var> 正好是<b>斜邊上的高</b>！由「兩股積 = 斜邊 × 高」消去公因數後，公式瞬間誕生：
        </p>

        <EqBlock label="點到直線距離公式" accent="emerald">
          <Var>d</Var> ={' '}
          <Frac
            num={
              <>
                |<Var>a</Var><Var sub="0">x</Var> + <Var>b</Var><Var sub="0">y</Var> + <Var>c</Var>|
              </>
            }
            den={
              <Sqrt>
                <Var sup="2">a</Var> + <Var sup="2">b</Var>
              </Sqrt>
            }
          />
        </EqBlock>

        <InlineFigure
          badge="互動插圖 ⑥ · 拖動點 P 驗算距離，或切到②體驗鏡像對稱與光線反射"
          caption="切換到分頁②，親手拖動鏡面上的 Q 點，把 A−Q−B′ 拉成一直線，瞬間秒殺最短路徑問題！"
        >
          <DistAndReflectFigure />
        </InlineFigure>

        <p className="text-[15.5px] sm:text-base leading-[1.85] text-slate-700">
          最後一步牛刀小試：對照上圖預設的點 <b>P(4, 4)</b> 與直線 <b>3x + 4y − 12 = 0</b>，代入公式算出距離：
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
                  setSt((p) => ({ ...p, b6Num: true }));
                }}
                onWrong={() => setHint('b6', '分子計算：12 + 16 − 12 = 16！')}
              />
            }
            den={
              <InlineBlank
                answers={['5']}
                solved={st.b6Den}
                widthClass="w-10"
                onSolved={() => {
                  chime('ok');
                  setSt((p) => ({ ...p, b6Den: true }));
                }}
                onWrong={() => setHint('b6', '經典畢氏數 3-4-5：√(9 + 16) = √25 = 5！')}
              />
            }
          />
        </EqBlock>

        {hints.b6 && (
          <p className="text-xs sm:text-sm font-semibold text-amber-800 bg-amber-50 border-l-3 border-amber-400 px-3 py-2 rounded-r-xl">
            {hints.b6}
          </p>
        )}

        {/* Chapter Completion Celebration & Seamless Bridge to Toolbox! */}
        {((st.b6Num && st.b6Den) || teacherExpand) && (
          <div className="mt-8 rounded-3xl border-2 border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-indigo-50 p-6 sm:p-7 text-center space-y-4 animate-book-reveal">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-emerald-500 text-white shadow-md shadow-emerald-500/25">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-700 bg-emerald-100 px-3 py-1 rounded-full mb-2">
                <CheckCircle2 className="w-3.5 h-3.5" />
                3-1 全章閱讀與實驗完成！
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-slate-900">
                你已經徹底打通「直線方程式與斜率」
              </h3>
              <p className="mt-2 text-sm text-slate-600 max-w-lg mx-auto leading-relaxed">
                從登山坡度、90° 旋轉證明、四種直線方程式，到免向量距離公式與 <Term id="對稱點" /> 光線反射——想要更深入動手演練或課堂投影，隨時可以開啟對應的獨立教具！
              </p>
            </div>

            {chapter.relatedAidSlugs && chapter.relatedAidSlugs.length > 0 && (
              <div className="pt-2 flex items-center justify-center flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => onOpenAid('slope-master')}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-bold shadow-sm transition-colors"
                >
                  <Wrench className="w-4 h-4" />
                  教具箱：斜率與直線四式 5★ 演練
                </button>
                <button
                  type="button"
                  onClick={() => onOpenAid('point-symmetry-challenge')}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 text-xs sm:text-sm font-bold shadow-sm transition-colors"
                >
                  <Wrench className="w-4 h-4 text-indigo-600" />
                  教具箱：距離與對稱反射劇場
                </button>
              </div>
            )}
          </div>
        )}
      </StepReveal>
    </TextbookLayout>
  );
}
