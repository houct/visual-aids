import { type ComponentProps } from 'react';
import { ArrowRight,ChevronLeft } from 'lucide-react';
import type GuidedLesson from '../chapter3/GuidedLesson';
import { getBookProgressMap,lessonProgressKey } from '../../utils/bookProgress';
import { BearTutor } from '../components/BearTutor';
import { Tex } from '../components/MathFormula';
import { StepReveal,TextbookLayout } from '../components/TextbookLayout';
import { useLessonSession } from '../components/useLessonSession';
import { lessonProgress } from '../progress';
import { ReadingBeat,ReadThrough,useLink } from './VectorReading';
import { useVectorTone } from './useVectorTone';
import { Build,TurningPoint,Parallel,Alternative } from './CombinationPlots';
import { Example,Coefficients,Directions,Classification } from './CombinationWork';
import { decompose,splitAt,turnTarget,exampleDone,finished,initial,combinationProgress,restore,type CombinationState,type Props } from './combinations';
import './vectorBasics.css';
import './combinationLesson.css';

function Compose(props:Props){
  const {s,teacher,update}=props;
  const links=useLink();
  return <><div className="vc-pair">
    <div className="space-y-3">
      <h2 className="c3-heading">從原點走到指定的點</h2>
      <p className="book-prose">兩段位移都可以伸縮、反向。這樣就能走到平面上任何一點嗎？</p>
      <div className="vi-formulas">
        <button {...links.link('u')}><Tex math="\overrightharpoon{u}=(2,0)"/></button>
        <button {...links.link('y')}><Tex math="\overrightharpoon{v}=(1,2)"/></button>
      </div>
      <p className="book-prose">先試著到 <b><Tex math="P=(1,4)"/></b>。從原點出發，取藍箭頭的 <button {...links.link('u')}><Tex math="s"/></button> 倍，再接上橙箭頭的 <button {...links.link('y')}><Tex math="t"/></button> 倍。兩個係數都可以取負數或分數。</p>
    </div>
    <Build {...props} links={links}/>
    <ReadingBeat visible={teacher||s.built} className="space-y-3">
      <h3>為什麼要先向左走？</h3>
      <p className="book-prose">要到 P，只有橙箭頭能提供向上 4 格的位移。取它的 2 倍，也會向右走 2 格。終點只要向右 1 格，所以藍箭頭得反向走半份。</p>
      <Tex display math="-\tfrac12(2,0)+2(1,2)=(1,4)"/>
      <p className="book-prose">這個走法用的係數是 <Tex math="(-\tfrac12,2)"/>。它們記錄兩個向量各取幾倍，終點的坐標則是 <Tex math="(1,4)"/>。</p>
    </ReadingBeat>
  </div>
    <ReadingBeat visible={teacher||s.built} className="vc-proof vc-definition space-y-2">
      <p className="book-prose">像這樣，把兩個向量各乘一個實數再相加，所得的向量稱為它們的<b>線性組合</b>。一般地，<Tex math="s,t"/> 可以取任意實數。</p>
      <Tex display math="s\overrightharpoon{u}+t\overrightharpoon{v}=s(2,0)+t(1,2)"/>
      <Tex display math="=(2s+t,\,2t)"/>
      {!teacher&&!s.readDefinition&&<ReadThrough onReach={()=>update({readDefinition:true})}/>}
    </ReadingBeat>
  </>;
}

function Unique(props:Props){
  const {s,teacher,update}=props;
  const links=useLink();
  const done=teacher||s.turned;
  const q=done?s.free:turnTarget;
  const [u,v]=decompose(q);
  const joint=splitAt(q);
  const second=[v,2*v];
  return <><div className="vc-pair">
    <div className="space-y-3">
      <h2 className="c3-heading">指定終點後，走法有幾種？</h2>
      {done?<p className="book-prose">讓終點 Q 在平面上移動。從 Q 沿橙色虛線往回看，和橫軸相交的地方就是轉彎處 A。</p>:<>
        <p className="book-prose">把終點從 <Tex math="P=(1,4)"/> 改到 <Tex math="Q=(4,4)"/>。兩點一樣高，第二段仍要向上走 4 格。第一段該在哪裡停下來？</p>
        <p className="book-prose">轉彎處 A 在<button {...links.link('u')}>橫軸</button>上。同時，過 Q 畫一條平行於 <button {...links.link('y')}><Tex math="\overrightharpoon{v}=(1,2)"/></button> 的直線，A 也要在這條直線上。</p>
      </>}
    </div>
    <TurningPoint {...props} links={links}/>
    <ReadingBeat visible={done} className="space-y-3 vc-current">
      <h3>從交點讀出兩個係數</h3>
      <p className="book-prose">當 <Tex math={'Q=('+q+')'}/> 時，交點是 <Tex math={'A=('+joint+')'}/>。把兩段位移分開看。</p>
      <div className="vc-legs">
        <button {...links.link('u')}><Tex math={'\\overrightharpoon{OA}=('+joint+')='+u+'\\overrightharpoon{u}'}/></button>
        <button {...links.link('y')}><Tex math={'\\overrightharpoon{AQ}=('+second+')='+v+'\\overrightharpoon{v}'}/></button>
      </div>
      <p className="book-prose">{u===0&&v===0?'Q 就在原點，兩段都不用走。':v===0?'A 與 Q 重合，第二段不用走，所以 t = 0。':
        u===0?'交點 A 就在原點，第一段不用走，所以 s = 0。':<>
          {u<0?'第一段向左，藍箭頭反向。':'第一段向右，藍箭頭同向。'}{v<0?'Q 在橫軸下方，橙箭頭要反向走。':'Q 在橫軸上方，橙箭頭同向。'}</>}</p>
      <Tex display math={u+'(2,0)'+(v<0?'−':'+')+Math.abs(v)+'(1,2)=('+q+')'}/>
    </ReadingBeat>
  </div>
    <ReadingBeat visible={done} className="vc-proof space-y-2">
      <h3>為什麼只有一組？</h3>
      <p className="book-prose">換成任意兩個<b>不平行的非零向量</b>，仍然可以這樣作圖。過原點沿第一個向量畫直線，過指定的終點沿第二個向量畫直線，兩線必定恰交於一點。</p>
      <p className="book-prose">轉彎處只有一個，兩段位移就都確定了。每一段都是對應向量的唯一一個實數倍，所以<b>任意目標向量都恰有一組係數</b>。</p>
      {!teacher&&!s.readUnique&&<ReadThrough onReach={()=>update({readUnique:true})}/>}
    </ReadingBeat>
  </>;
}

function Flat(props:Props){
  const {teacher,s}=props;
  return <div className="vc-pair">
    <div className="space-y-3">
      <h2 className="c3-heading">兩個向量平行時，還能走到哪裡？</h2>
      <p className="book-prose">剛才的走法靠兩條直線相交。現在固定藍向量 <Tex math="(2,0)"/>，把橙向量改成 <Tex math="(1,h)"/>。試著讓它從向右上方，經過水平，再轉向右下方。</p>
      <p className="book-prose">圖 3 先固定 <Tex math="s=1,t=2"/>。觀察箭頭的終點和其他小點，尤其留意兩個向量恰好平行的那一刻。</p>
    </div>
    <Parallel {...props}/>
    <ReadingBeat visible={teacher||s.outside===0} className="space-y-3">
      <h3>關鍵在鉛直分量</h3>
      <Tex display math="s(2,0)+t(1,h)=(2s+t,ht)"/>
      <p className="book-prose">只要 <Tex math="h\ne 0"/>，取 <Tex math="t=4/h"/> 就能到達高度 4，再調整 <Tex math="s"/> 就能到 Q。即使橙向量朝下，取負倍數也能往上走。</p>
      <p className="book-prose">唯有 <Tex math="h=0"/> 時，鉛直分量一定是 0。這時要到 <Tex math="Q=(4,4)"/>，就<b>無解</b>。</p>
    </ReadingBeat>
  </div>;
}

function OnLine(props:Props){
  return <div className="vc-pair">
    <div className="space-y-3">
      <h3>如果終點就在這條直線上呢？</h3>
      <p className="book-prose">取兩個水平向量 <Tex math="(2,0)"/> 和 <Tex math="(1,0)"/>，改以 <Tex math="R=(4,0)"/> 為終點。除了 <Tex math="s=1,t=2"/>，還能怎麼走？</p>
    </div>
    <Alternative {...props}/>
    <ReadingBeat visible={props.teacher||props.s.second} className="space-y-3">
      <p className="book-prose">到 R 只要滿足 <Tex math="2s+t=4"/>。任取一個實數 <Tex math="s"/>，再取 <Tex math="t=4-2s"/> 就可以，所以有<b>無限多組</b>係數。</p>
      <p className="book-prose">兩個非零向量平行時，能走到的點都在通過原點的同一直線上。要到這條直線上的任一點，都能先任選第一段，再用第二段補足。</p>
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
  if(!exampleDone(s))return '先把兩個向量的水平分量相加，再對鉛直分量做同一件事。';
  if(!s.numeric.every(Boolean))return '鉛直分量只含有一個未知數，可以先從這裡下手。';
  if(s.outside!==0)return '把第二個向量改成水平。兩段都沒有鉛直分量時，終點能離開橫軸嗎？';
  if(!s.second)return '把第一個係數加 1，第二段要少走幾格才能抵銷？';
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
      <ReadingBeat as="section" id="investigation" visible={teacher||s.readDefinition||s.legacy>=1}><Unique {...props}/></ReadingBeat>
      <ReadingBeat visible={teacher||s.readUnique||s.legacy>=3} motion="scale"><Example {...props}/></ReadingBeat>
      <ReadingBeat as="section" id="apply" visible={started||exampleDone(s)}><Coefficients {...props}/></ReadingBeat>
      <ReadingBeat as="section" id="reason" visible={teacher||s.numeric.every(Boolean)||s.legacy>=2} className="space-y-6">
        <Flat {...props}/>
        <ReadingBeat visible={teacher||s.outside===0}><OnLine {...props}/></ReadingBeat>
      </ReadingBeat>
      <ReadingBeat visible={started||(s.second&&s.numeric.every(Boolean))}><Directions {...props}/></ReadingBeat>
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
