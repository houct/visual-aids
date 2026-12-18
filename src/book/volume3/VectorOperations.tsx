import { useState,type ComponentProps } from 'react';
import { ArrowRight,ChevronLeft } from 'lucide-react';
import type GuidedLesson from '../chapter3/GuidedLesson';
import { getBookProgressMap,lessonProgressKey } from '../../utils/bookProgress';
import { BearTutor } from '../components/BearTutor';
import { Tex } from '../components/MathFormula';
import { PracticeCard } from '../components/LessonBlocks';
import { StepReveal,TextbookLayout } from '../components/TextbookLayout';
import { useLessonSession } from '../components/useLessonSession';
import { lessonProgress } from '../progress';
import { ReadingBeat,ReadThrough,useLink } from './VectorReading';
import { useVectorTone } from './useVectorTone';
import { Construction,showWalk } from './OperationFigures';
import { Grouping } from './OperationGrouping';
import { Feedback } from './OperationFeedback';
import { answerRows,computed,finished,initial,operationProgress,results,resume,type OperationState,type Props } from './operationModel';
import './vectorBasics.css';
import './vectorOperations.css';

// The same two walks stay on the page when the student changes the order.
function Routes({s,teacher,update}:Props){
  const exchanged=teacher||s.exchanged;
  function walk(target:HTMLButtonElement,swapped:boolean){
    showWalk(target);
    const controls=target.parentElement?.parentElement;
    update({swapped,exchanged:true});
    if(!exchanged&&target.matches(':focus-visible'))requestAnimationFrame(()=>{
      controls?.querySelector<HTMLButtonElement>('.vo-routes [aria-pressed=true]')?.focus({preventScroll:true});
    });
  }
  if(!exchanged)return <div className="vi-actions">
    <button className="c3-next" onClick={e=>walk(e.currentTarget,true)}>交換相加順序</button>
  </div>;
  return <div className="vo-routes" role="group" aria-label="切換圖 1 的走法">
    {[false,true].map(swapped=>
      <button key={String(swapped)} aria-pressed={s.swapped===swapped}
        aria-label={'改走 O → '+(swapped?'B':'A')+' → C'} onClick={e=>walk(e.currentTarget,swapped)}>
        <span>{swapped?'先橙後藍':'先藍後橙'}</span>
        <span>O → {swapped?'B':'A'} → C</span>
        <span>
          <Tex math={swapped?'\\overrightharpoon{v}':'\\overrightharpoon{u}'}/>
          <Tex math="+"/>
          <Tex math={swapped?'\\overrightharpoon{u}':'\\overrightharpoon{v}'}/>
          <Tex math="=\overrightharpoon{OC}"/>
        </span>
      </button>)}
  </div>;
}

function Addition(props:Props){
  const {s,teacher}=props;
  const links=useLink(),{link}=links;
  const exchanged=teacher||s.exchanged;
  return <>
  <div className="vo-pair">
    <div className="space-y-4">
      <h2 className="c3-heading">向量的加法</h2>
      <p className="book-prose">上一課把整支箭頭平移，位移不變。這次要把兩段位移接起來，看看最後走到哪裡。</p>
      <p className="book-prose">現在從 O 出發，先沿<button {...link(s.swapped?'y':'u')}>{s.swapped?'橙':'藍'}箭頭</button>走到 {s.swapped?'B':'A'}，再接上<button {...link(s.swapped?'u':'y')}>{s.swapped?'藍':'橙'}箭頭</button>。</p>
      <div className="vo-given">
        <button {...link('u')}><Tex math="\overrightharpoon{u}=\overrightharpoon{OA}=(3,1)"/></button>
        <button {...link('y')}><Tex math="\overrightharpoon{v}=\overrightharpoon{OB}=(-1,2)"/></button>
      </div>
    </div>
    <Construction {...props} task="sum" links={links}/>
    <div className="vo-after vo-sum-copy">
      <ReadingBeat visible={teacher||s.joined}>
        <p className="book-prose">{s.swapped?'把藍箭頭平移到 B':'把橙箭頭平移到 A'}，位移不變，
          <button {...link(s.swapped?'u':'y')}><Tex math={s.swapped?'\\overrightharpoon{OA}=\\overrightharpoon{BC}':'\\overrightharpoon{OB}=\\overrightharpoon{AC}'}/></button>。</p>
      </ReadingBeat>
      <ReadingBeat visible={teacher||s.sum} className="space-y-3">
        <p className="book-prose">兩支箭頭首尾相接，從 O 到 C 的<button {...link('x')}>綠箭頭</button>表示它們的<b>和向量</b>。這種作圖方法稱為<b>三角形法</b>。</p>
        <div className="vo-equations" aria-live="polite">
          <Tex display math={s.swapped?'\\overrightharpoon{v}+\\overrightharpoon{u}=\\overrightharpoon{OB}+\\overrightharpoon{BC}=\\overrightharpoon{OC}':
            '\\overrightharpoon{u}+\\overrightharpoon{v}=\\overrightharpoon{OA}+\\overrightharpoon{AC}=\\overrightharpoon{OC}'}/>
          <Tex display math={s.swapped?'=(-1+3,2+1)=(2,3)':'=(3+(-1),1+2)=(2,3)'}/>
        </div>
        <p className="book-prose"><b>對應分量相加</b>，向右 2 格、向上 3 格。</p>
        <Routes {...props}/>
      </ReadingBeat>
      <ReadingBeat visible={exchanged} className="space-y-3">
        <h3 className="c3-heading">平行四邊形法</h3>
        <p className="book-prose">兩條路徑圍成平行四邊形 OACB。從共同起點 O 指向對角頂點 C 的<button {...link('x')}>綠箭頭</button>就是和向量。</p>
        <p className="book-prose">交換相加的順序，終點仍是 C，和向量不變。這就是加法的<b>交換律</b>。</p>
        {!teacher&&!s.readExchange&&<ReadThrough onReach={()=>props.update({readExchange:true})}/>}
        <Tex display math="\overrightharpoon{u}+\overrightharpoon{v}=\overrightharpoon{v}+\overrightharpoon{u}"/>
      </ReadingBeat>
    </div>
  </div>
  <ReadingBeat visible={teacher||s.readExchange||s.readSum}>
    <Grouping review={teacher||s.readSum} onRead={()=>props.update({readSum:true})}/>
  </ReadingBeat>
  </>;
}

function Subtraction(props:Props){
  const {s,teacher}=props;
  const links=useLink();
  const common=teacher||s.mode==='common';
  return <div className="vo-pair">
    <div className="space-y-4">
      <h2 className="c3-heading">向量的減法</h2>
      <p className="book-prose">先收起剛加上的第三段 CE，回到 O → A → C。圖 2 的第一段<button {...links.link('u')}>藍箭頭 <Tex math="\overrightharpoon{u}"/></button>不動。如果從 A 朝第二段的反方向走一樣遠，會到哪裡？</p>
      <p className="book-prose">減去<button {...links.link('y')}>橙箭頭 <Tex math="\overrightharpoon{v}"/></button>，就是加上它的反向量。所得的向量稱為<b>差向量</b>。</p>
      <Tex display math="\overrightharpoon{u}-\overrightharpoon{v}=\overrightharpoon{u}+(-\overrightharpoon{v})"/>
    </div>
    <Construction {...props} task="difference" links={links}>{(next,proofStep)=>
    <div className="space-y-4 vo-after">
      <ReadingBeat visible={teacher||s.reversed} className="space-y-3">
        {common&&!s.difference&&!teacher&&<p className="book-prose vo-task">現在兩支箭頭都從 O 出發。連接 A、B 時，哪一端要當起點，才能和<button {...links.link('x')}>虛線 OD</button> 同向、等長？</p>}
        {!common&&<p className="book-prose">從 A 到 C 是向左 1 格、向上 2 格。反向後，從 A 向右 1 格、向下 2 格到 D。兩個分量都變號，{next?<button {...links.link('neg')}><Tex math="-\overrightharpoon{v}=(1,-2)"/></button>:<Tex math="-\overrightharpoon{v}=(1,-2)"/>}。</p>}
        {common&&<p className="book-prose">把第二段反向後，<Tex math="-\overrightharpoon{v}=(1,-2)"/>。因此</p>}
        <Tex display math="\overrightharpoon{u}-\overrightharpoon{v}=(3-(-1),1-2)"/>
        <Tex display math="=(4,-1)=\overrightharpoon{OD}"/>
        {next&&<p className="book-prose">若把兩個向量放回共同起點 O，能不能直接連接 A、B，畫出和<button {...links.link('x')}>綠箭頭 OD</button> 相等的向量？</p>}
        {next}
      </ReadingBeat>
      <ReadingBeat visible={teacher||s.difference} className="space-y-3">
        <h3 className="c3-heading">為什麼從 B 出發？</h3>
        <p className="book-prose">把綠箭頭 OD 的起點平移到 B，終點恰好落在 A。用上一課的「終點減起點」檢查<button {...links.link('x')}>由 B 到 A</button> 的位移，正好是</p>
        <Tex display math="\overrightharpoon{BA}=(3-(-1),1-2)=(4,-1)"/>
        <ReadingBeat visible={proofStep>=1}>
          <p className="book-prose">換一組坐標也會如此嗎？把 B 到 A 分成兩段。從 B 回到 O，走的是 <Tex math="-\overrightharpoon{v}"/>，再從 O 走到 A，走的是 <Tex math="\overrightharpoon{u}"/>。</p>
        </ReadingBeat>
        <ReadingBeat visible={proofStep>=2} className="space-y-3">
          <p className="book-prose">用加法交換律，交換這兩段的順序，就得到</p>
          <Tex display math="\overrightharpoon{BA}=-\overrightharpoon{v}+\overrightharpoon{u}=\overrightharpoon{u}-\overrightharpoon{v}"/>
          <p className="book-prose">若畫成由 A 到 B，得到的是 <Tex math="\overrightharpoon{v}-\overrightharpoon{u}=(-4,1)"/>。</p>
          <ReturnTrip/>
          {!teacher&&!s.readProof&&<ReadThrough onReach={()=>props.update({readProof:true})}/>}
        </ReadingBeat>
      </ReadingBeat>
    </div>
    }</Construction>
  </div>;
}

function ReturnTrip(){
  const [trip,setTrip]=useState(0);
  return <div className="vo-return-trip">
    <p className="book-prose">若從 O 走到 A，再沿原路回到 O，總位移就是<b>零向量</b>。</p>
    <button className="c3-link" onClick={()=>setTrip(n=>n+1)} aria-label="重播往返">
      <svg key={trip} viewBox="0 0 164 38" aria-hidden="true">
        <text x="3" y="25">O</text><text x="146" y="25">A</text>
        <path d="M25 15H137l-7 -4" stroke="#4947be" strokeWidth="2.5" fill="none"/>
        <path d="M137 23H25l7 4" stroke="#b45714" strokeWidth="2.5" fill="none"/>
        <circle className={trip?'vo-run':''} cx="25" cy="19" r="5" fill="#087a68"/>
      </svg>看往返
    </button>
    <Tex display math="\overrightharpoon{u}+(-\overrightharpoon{u})=\overrightharpoon{u}-\overrightharpoon{u}=\overrightharpoon{0}"/>
    <p className="book-prose">若到 A 後停在原地，位移不再改變，所以 <Tex math="\overrightharpoon{u}+\overrightharpoon{0}=\overrightharpoon{u}"/>。</p>
  </div>;
}

function Components({s,teacher,update,tone}:Props){
  return <PracticeCard num={1} title="比較和向量與差向量" solved={teacher||computed(s)}>
    <p className="book-prose">已知 <Tex math="\overrightharpoon{u}=(-2,3)"/>、<Tex math="\overrightharpoon{v}=(1,-2)"/>。分別選出和向量與差向量的坐標。</p>
    {['+','-'].map((sign,i)=>{
      const answer=answerRows[i],chosen=teacher?answer:s.computed[i],correct=chosen===answer;
      return <div className="space-y-2" key={sign}>
        <div className="vi-actions vo-arithmetic" role="group" aria-label={i?'差向量的坐標':'和向量的坐標'}>
          <Tex math={'\\overrightharpoon{u}'+sign+'\\overrightharpoon{v}='}/>
          <div className="vi-actions">{results[i].map((p,n)=>
            <button key={n} className="c3-choice" aria-pressed={chosen===n} disabled={correct}
              onClick={()=>{tone(n===answer);update({computed:s.computed.map((v,j)=>i===j?n:v)});}}>
              <Tex math={'('+p+')'}/>
            </button>)}</div>
        </div>
        {correct?<p className="c3-solution"><Tex math={i?'(-2-1,3-(-2))=(-3,5)':'(-2+1,3+(-2))=(-1,1)'}/></p>:
          chosen>=0&&<Feedback>{chosen===3?(i?'水平分量正確。鉛直分量是 3 減去負數 −2，結果會比 3 大還是小？':'水平分量正確。鉛直分量加上 −2，代表往上走還是往下走？'):
            !i?'求和時，兩個水平分量相加，兩個鉛直分量也相加。':
            chosen===1?'這是從第一支箭頭的終點走向第二支。交換相減順序，兩個分量都會變號。':'這是和向量。減去第二支箭頭時，要把它的兩個分量都變號再相加。'}</Feedback>}
      </div>;
    })}
  </PracticeCard>;
}

function Transfer(props:Props){
  const links=useLink(),done=props.teacher||props.s.transfer;
  return <PracticeCard num={2} title="獨立檢核　畫出差向量" solved={done}>
    <div className="vo-pair" data-panel="final">
      <div className="space-y-3">
        <p className="book-prose">圖 3 中，<button {...links.link('u')}><Tex math="\overrightharpoon{p}=\overrightharpoon{OP}"/></button>，<button {...links.link('y')}><Tex math="\overrightharpoon{q}=\overrightharpoon{OQ}"/></button>。</p>
        <p className="book-prose">已知 <Tex math="P=(3,1)"/>、<Tex math="Q=(-1,-2)"/>。請在圖中畫出 <Tex math="\overrightharpoon{q}-\overrightharpoon{p}"/>。</p>
      </div>
      <Construction {...props} task="transfer" links={links}/>
      <ReadingBeat visible={done} className="vo-after space-y-3">
        <p className="c3-solution">先沿 <Tex math="-\overrightharpoon{p}"/> 走回 O，再走 <Tex math="\overrightharpoon{q}"/>。由 P 指向 Q 的箭頭就是所求。</p>
        <Tex display math="\overrightharpoon{PQ}=(-1-3,-2-1)"/>
        <Tex display math="=(-4,-3)"/>
      </ReadingBeat>
    </div>
  </PracticeCard>;
}

function Summary(){
  return <section className="vi-summary" aria-label="本課重點整理">
    <h2 className="c3-heading">本課重點整理</h2>
    <p className="book-prose">設 <Tex math="\overrightharpoon{u}=(a,b)"/>、<Tex math="\overrightharpoon{v}=(c,d)"/>。</p>
    <dl className="book-prose">
      <dt>加法</dt><dd>兩向量首尾相接，由最初的起點指向最後的終點。也可以用平行四邊形法作圖。
        <div className="vi-formulas"><Tex math="\overrightharpoon{u}+\overrightharpoon{v}=(a+c,b+d)"/></div></dd>
      <dt>減法</dt><dd>減去一個向量，等於加上它的反向量。兩向量同起點時，從 <Tex math="\overrightharpoon{v}"/> 的終點指向 <Tex math="\overrightharpoon{u}"/> 的終點。
        <div className="vi-formulas"><Tex math="\overrightharpoon{u}-\overrightharpoon{v}=(a-c,b-d)"/></div></dd>
      <dt>運算律</dt><dd>向量加法可以交換順序，也可以改變先合併的兩段。交換相減的順序，得到原來差向量的反向量。</dd>
    </dl>
  </section>;
}
function help(s:OperationState){
  if(!s.joined)return '找到第一支箭頭的尖端，把第二支箭頭的圓圈接上去。';
  if(!s.sum)return '整趟從哪裡出發？經過轉彎的地方，最後停在哪裡？';
  if(!s.exchanged)return '交換相加順序，看看兩種走法的終點。';
  if(!s.difference)return '先把第二段反向，再回到共同起點。看水平分量的正負，決定箭頭向左還是向右。';
  if(!computed(s))return '把第二個向量的兩個分量都變號後再相加，得到的是哪一個差？';
  return '把差改寫成加法。從哪個點出發，才能先走負的那一段回到原點？';
}
export function VectorOperations({chapter,lesson,onBack,onNavigate,onSelectLesson}:ComponentProps<typeof GuidedLesson>){
  const {st:s,setSt,teacherExpand:teacher,toggleTeacher,resetSession,revision}=useLessonSession(
    'visual-aids-book-v1:'+chapter.slug+'-'+lesson.id,initial,
    saved=>resume(saved,getBookProgressMap()[lessonProgressKey(chapter.slug,lesson.id)]??0));
  const {sound,setSound,tone}=useVectorTone();
  const update=(patch:Partial<OperationState>)=>setSt(old=>({...old,...patch}));
  const props={s,teacher,update,tone};
  const [prev,,next]=chapter.lessons!;
  const started=teacher||s.legacy>=4;
  return <TextbookLayout chapter={chapter} lesson={lesson} progress={operationProgress(s,lessonProgress)}
    soundOn={sound} onToggleSound={()=>setSound(!sound)} teacherExpand={teacher} onToggleTeacherExpand={toggleTeacher}
    onReset={()=>{resetSession();window.scrollTo(0,0);}} onBack={onBack} onSelectLesson={onSelectLesson}>
    <div className="c3 vi vo space-y-8" key={revision+':'+teacher}>
      {teacher?<details className="c3-notes" open>
        <summary>授課提示與檢核標準</summary>
        <p>先備知識　向量平移、反向量與位置向量。</p>
        <p>課堂追問　把加法順序交換，對角線會改變嗎？交換減法順序時，箭頭的方向和長度各如何改變？</p>
        <p>獨立檢核　能以分量計算和與差，並用先回到原點的走法解釋差向量的方向。</p>
      </details>:s.legacy>0&&<p className="vi-instruction">已保留原有進度。係數積與混合運算移至下一課。</p>}
      <StepReveal id="exploration" visible><Addition {...props}/></StepReveal>
      <ReadingBeat as="section" id="investigation" visible={teacher||s.readSum||s.legacy>=1}><Subtraction {...props}/></ReadingBeat>
      <ReadingBeat as="section" id="apply" visible={teacher||s.readProof||s.legacy>=2}><Components {...props}/></ReadingBeat>
      <ReadingBeat as="section" id="transfer" visible={started||computed(s)}><Transfer {...props}/></ReadingBeat>
      <ReadingBeat as="section" visible={teacher||finished(s)} className="space-y-5">
        <Summary/>
        <p className="book-prose">沿同一支箭頭連走兩次，位移是原來的兩倍。若反過來走一次，就得到反向量。下一課，我們用「倍數」把這兩種走法連起來。</p>
        <nav aria-label="課末導覽" className="vi-actions border-t border-stone-200 pt-5">
          <button className="c3-link" onClick={()=>onSelectLesson(prev.id)}><ChevronLeft size={16}/>回顧 {prev.code}</button>
          <button className="c3-link" onClick={()=>onNavigate('#/aid/vector-addition-geometry')}>延伸實驗 · 向量加法幾何意義</button>
          <button className="c3-next" onClick={()=>onSelectLesson(next.id)}>{next.code}　{next.title}<ArrowRight size={16}/></button>
        </nav>
      </ReadingBeat>
    </div>
    {!teacher&&<BearTutor toast={null} activeHelp={{hint:help(s)}}/>}
  </TextbookLayout>;
}
