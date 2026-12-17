import { type ComponentProps } from 'react';
import { ArrowRight,ChevronLeft } from 'lucide-react';
import type GuidedLesson from '../chapter3/GuidedLesson';
import { getBookProgressMap,lessonProgressKey } from '../../utils/bookProgress';
import { BearTutor } from '../components/BearTutor';
import { Tex } from '../components/MathFormula';
import { StepReveal,TextbookLayout } from '../components/TextbookLayout';
import { useLessonSession } from '../components/useLessonSession';
import { lessonProgress } from '../progress';
import { ReadingBeat,useLink } from './VectorReading';
import { useVectorTone } from './useVectorTone';
import { Build,TurningPoint,Parallel,Alternative } from './CombinationPlots';
import { Example,Coefficients,Directions,Classification } from './CombinationWork';
import { exampleDone,finished,initial,combinationProgress,restore,type CombinationState,type Props } from './combinations';
import './vectorBasics.css';
import './combinationLesson.css';

function Compose(props:Props){
  const links=useLink();
  return <div className="vc-pair">
    <div className="space-y-4">
      <h2 className="c3-heading">把兩個向量各乘一個數，再相加</h2>
      <p className="book-prose">上一課把兩段位移首尾相接。現在給定兩個向量，一個水平，一個斜向。</p>
      <div className="vi-formulas">
        <button {...links.link('u')}><Tex math="\overrightharpoon{u}=(2,0)"/></button>
        <button {...links.link('y')}><Tex math="\overrightharpoon{v}=(1,2)"/></button>
      </div>
      <p className="book-prose">取任意兩個實數 <Tex math="s,t"/>，把 <button {...links.link('u')}><Tex math="s\overrightharpoon{u}"/></button> 和 <button {...links.link('y')}><Tex math="t\overrightharpoon{v}"/></button> 相加，所得的向量</p>
      <Tex display math="s\overrightharpoon{u}+t\overrightharpoon{v}"/>
      <p className="book-prose">稱為這兩個向量的<b>線性組合</b>。其中 <Tex math="s,t"/> 稱為<b>係數</b>。</p>
      <p className="book-prose">圖 1 從原點出發。調整兩個係數，讓終點落在 <b><Tex math="P=(1,4)"/></b>。係數可以是負數，也可以是分數。</p>
    </div>
    <Build {...props} links={links}/>
    <ReadingBeat visible={props.teacher||props.s.built} className="space-y-3">
      <h3>為什麼第一段要向左走？</h3>
      <p className="book-prose">只有斜向這一段能改變高度。要向上 4 格，得走兩份，這一段也會向右 2 格。要讓終點的橫坐標是 1，第一段就得先向左 1 格，也就是反向走半份。</p>
      <Tex display math="-\tfrac12(2,0)+2(1,2)=(1,4)"/>
      <p className="book-prose">終點的坐標是 <Tex math="(1,4)"/>，兩個係數卻是 <Tex math="(-\tfrac12,2)"/>。前者記錄位置，後者記錄兩個向量各取幾倍。</p>
    </ReadingBeat>
  </div>;
}

function Unique(props:Props){
  const links=useLink();
  return <div className="vc-pair">
    <div className="space-y-3">
      <h2 className="c3-heading">給定終點，係數只有一組嗎？</h2>
      <p className="book-prose">改以 <Tex math="Q=(4,4)"/> 為終點。第一段沿 <button {...links.link('u')}>橫軸</button> 走到 A，第二段要沿著 <button {...links.link('y')}><Tex math="\overrightharpoon{v}=(1,2)"/></button> 的方向走到 Q。</p>
      <p className="book-prose">過 Q 畫一條平行於 <Tex math="\overrightharpoon{v}"/> 的直線。在圖 2 中，A 應該放在哪裡？</p>
    </div>
    <TurningPoint {...props} links={links}/>
    <ReadingBeat visible={props.teacher||props.s.turned} className="space-y-3">
      <h3>從交點讀出兩個係數</h3>
      <p className="book-prose">當 <Tex math="Q=(4,4)"/> 時，交點是 <Tex math="A=(2,0)"/>。以 A 為分界，分別比較兩段位移和原來的向量。</p>
      <div className="vc-legs">
        <button {...links.link('u')}><Tex math="\overrightharpoon{OA}=(2,0)=1\overrightharpoon{u}"/></button>
        <button {...links.link('y')}><Tex math="\overrightharpoon{AQ}=(2,4)=2\overrightharpoon{v}"/></button>
      </div>
      <p className="book-prose">所以 <Tex math="s=1"/>、<Tex math="t=2"/>。</p>
      <p className="book-prose">試著把 Q 移到橫軸下方。轉彎處仍是兩直線的交點，第二段改成沿反方向走。</p>
    </ReadingBeat>
    <ReadingBeat visible={props.teacher||props.s.turned} className="vc-proof space-y-2">
      <h3>為什麼只有一組？</h3>
      <p className="book-prose">換成任意兩個<b>不平行的非零向量</b>，仍然可以這樣作圖。過原點沿第一個向量畫直線，過指定的終點沿第二個向量畫直線，兩線必定恰交於一點。</p>
      <p className="book-prose">轉彎處只有一個，兩段位移就都確定了。每一段都是對應向量的唯一一個實數倍，所以<b>任意目標向量都恰有一組係數</b>。若其中一段恰好不用走，對應的係數就是 0。</p>
    </ReadingBeat>
  </div>;
}

function Flat(props:Props){
  const {teacher,s}=props;
  return <div className="vc-pair">
    <div className="space-y-3">
      <h2 className="c3-heading">兩個向量平行時</h2>
      <p className="book-prose">回到 <Tex math="Q=(4,4)"/>。先保持 <Tex math="s=1,t=2"/>，把第二個向量從 <Tex math="(1,2)"/> 改成 <Tex math="(1,0)"/>。觀察圖 3 的終點怎麼移動。</p>
    </div>
    <Parallel {...props}/>
    <ReadingBeat visible={teacher||s.outside===0} className="space-y-3">
      <p className="book-prose">兩個向量都變成水平方向後，無論係數取什麼實數，鉛直分量都是 0。</p>
      <Tex display math="s(2,0)+t(1,0)=(2s+t,0)"/>
      <p className="book-prose">要到 <Tex math="Q=(4,4)"/>，鉛直分量必須是 4，因此<b>無解</b>。</p>
    </ReadingBeat>
  </div>;
}

function OnLine(props:Props){
  return <div className="vc-pair">
    <div className="space-y-3">
      <h3>如果終點就在這條直線上呢？</h3>
      <p className="book-prose">仍用 <Tex math="(2,0)"/> 和 <Tex math="(1,0)"/>，改以 <Tex math="R=(4,0)"/> 為終點。圖 3 用的是 <Tex math="s=1,t=2"/>。試著找出另一組係數。</p>
    </div>
    <Alternative {...props}/>
    <ReadingBeat visible={props.teacher||props.s.second} className="space-y-3">
      <p className="book-prose">到 R 只要滿足 <Tex math="2s+t=4"/>。任取一個實數 <Tex math="s"/>，再取 <Tex math="t=4-2s"/> 就可以，所以有<b>無限多組</b>係數。</p>
      <p className="book-prose">一般而言，兩個非零向量平行時，只能到達通過原點、沿這個方向的直線上的點。要到其中任一點，都能先任選第一段，再用第二段補足。</p>
    </ReadingBeat>
  </div>;
}

function Summary(){
  return <section className="vi-summary" aria-label="本課重點整理">
    <h2 className="c3-heading">本課重點整理</h2>
    <dl className="book-prose">
      <dt>線性組合</dt><dd>把兩向量各乘一個實數再相加，得到 <Tex math="s\overrightharpoon{u}+t\overrightharpoon{v}"/>。係數可正、可負，也可以是 0。</dd>
      <dt>求係數</dt><dd>把兩邊的水平分量、鉛直分量分別列成等式，解聯立方程式，再代回檢查。</dd>
      <dt>不平行</dt><dd>兩個非零向量不平行時，平面上每個向量都能表成它們的線性組合，且係數只有一組。</dd>
      <dt>平行</dt><dd>兩個非零向量平行時，從原點出發，終點在它們所決定的直線上有無限多組係數，在直線外則無解。</dd>
    </dl>
    <details className="vc-zero">
      <summary>如果其中一個是零向量呢？</summary>
      <p>零向量乘任何數仍是零向量。只剩一個非零向量時，能到達的點都在它所決定的直線上。若兩個都是零向量，只能留在原點。這兩種情況只要能到達，就有無限多組係數。</p>
    </details>
  </section>;
}
function help(s:CombinationState){
  if(!s.built)return '先看高度。哪一段能把終點送到上方 4 格？';
  if(!s.turned)return '從 Q 沿橙色虛線往回走，在哪裡碰到橫軸？';
  if(s.outside!==0)return '把第二個向量改成水平。兩段都沒有鉛直分量時，終點能離開橫軸嗎？';
  if(!s.second)return '把第一個係數加 1，第二段要少走幾格才能抵銷？';
  if(!exampleDone(s))return '先把兩個向量的水平分量相加，再對鉛直分量做同一件事。';
  if(!s.numeric.every(Boolean))return '鉛直分量只含有一個未知數，可以先從這裡下手。';
  if(!s.challenge)return '係數可以取負數。向下的箭頭也能反向走。';
  return '先看兩個向量是否平行。如果平行，再看目標是不是也在這條直線上。';
}
export function VectorCombinations({chapter,lesson,onBack,onNavigate,onSelectLesson}:ComponentProps<typeof GuidedLesson>){
  const {st:s,setSt,teacherExpand:teacher,toggleTeacher,resetSession,revision}=useLessonSession(
    'visual-aids-book-v1:'+chapter.slug+'-'+lesson.id,initial,
    saved=>restore(saved,getBookProgressMap()[lessonProgressKey(chapter.slug,lesson.id)]??0));
  const {sound,setSound,tone}=useVectorTone();
  const update=(patch:Partial<CombinationState>)=>setSt(old=>({...old,...patch}));
  const props={s,teacher,update,tone};
  const prev=chapter.lessons![1];
  const started=teacher||s.legacy>=4;
  return <TextbookLayout chapter={chapter} lesson={lesson} progress={combinationProgress(s,lessonProgress)}
    soundOn={sound} onToggleSound={()=>setSound(!sound)} teacherExpand={teacher} onToggleTeacherExpand={toggleTeacher}
    onReset={()=>{resetSession();window.scrollTo(0,0);}} onBack={onBack} onSelectLesson={onSelectLesson}>
    <div className="c3 vi vc space-y-8" key={revision+':'+teacher}>
      {teacher?<details className="c3-notes" open>
        <summary>授課提示與檢核標準</summary>
        <p>先備知識　係數積、向量加法、位置向量和二元一次聯立方程式。</p>
        <p>課堂追問　圖 2 中，若目標恰在橫軸上，轉彎處在哪裡？哪一段的係數為 0？</p>
        <p>獨立檢核　能用分量求兩個係數，再根據方向與目標位置判斷解的個數。提醒學生區分終點坐標和係數。</p>
      </details>:s.legacy>0&&<p className="vi-instruction">已保留改版前的閱讀進度。新作圖與列式可從頭試做。</p>}
      <StepReveal id="exploration" visible><Compose {...props}/></StepReveal>
      <ReadingBeat as="section" id="investigation" visible={teacher||s.built||s.legacy>=1}><Unique {...props}/></ReadingBeat>
      <ReadingBeat as="section" id="reason" visible={teacher||s.turned||s.legacy>=2} className="space-y-6">
        <Flat {...props}/>
        <ReadingBeat visible={teacher||s.outside===0}><OnLine {...props}/></ReadingBeat>
      </ReadingBeat>
      <ReadingBeat visible={teacher||s.second||s.legacy>=3} motion="scale"><Example {...props}/></ReadingBeat>
      <ReadingBeat as="section" id="apply" visible={started||exampleDone(s)}><Coefficients {...props}/></ReadingBeat>
      <ReadingBeat visible={started||s.numeric.every(Boolean)}><Directions {...props}/></ReadingBeat>
      <ReadingBeat as="section" id="transfer" visible={started||s.challenge}><Classification {...props}/></ReadingBeat>
      <ReadingBeat as="section" visible={teacher||finished(s)} className="space-y-5">
        <Summary/>
        <nav aria-label="課末導覽" className="vi-actions border-t border-stone-200 pt-5">
          <button className="c3-link" onClick={()=>onSelectLesson(prev.id)}><ChevronLeft size={16}/>回顧 {prev.code}</button>
          <button className="c3-link" onClick={()=>onNavigate('#/aid/linear-combination-oblique-grid')}>延伸實驗 · 斜坐標格</button>
          <button className="c3-next" onClick={()=>onNavigate('#/book/dot-products-a/1')}>ⅢA·3-2.1　沿指定方向前進了多少？<ArrowRight size={16}/></button>
        </nav>
      </ReadingBeat>
    </div>
    {!teacher&&<BearTutor toast={null} activeHelp={{hint:help(s)}}/>}
  </TextbookLayout>;
}
