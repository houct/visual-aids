import { useState,type ComponentProps } from 'react';
import { ArrowRight,ChevronLeft } from 'lucide-react';
import type GuidedLesson from '../chapter3/GuidedLesson';
import { BearTutor } from '../components/BearTutor';
import { Tex } from '../components/MathFormula';
import { PracticeCard } from '../components/LessonBlocks';
import { StepReveal,TextbookLayout } from '../components/TextbookLayout';
import { useLessonSession } from '../components/useLessonSession';
import { lessonProgress } from '../progress';
import { ReadingBeat } from './VectorReading';
import { useVectorTone } from './useVectorTone';
import { Arrow,green,ochre } from './VectorPlane';
import { pair,type Point } from './vectorModel';
import { Scaling } from './OperationScale';
import { Laws } from './ScaleLaws';
import { Calculate,Example,Match } from './OperationWork';
import { Feedback } from './OperationFeedback';
import { start,scaleLesson,targets,scaleProgress,exampleDone,finished,rowsDone,reachHint,type ScaleProps,type ScaleState } from './scaleModel';
import './vectorBasics.css';
import './vectorOperations.css';
import './vectorScale.css';

const project=([x,y]:Point):Point=>[193+14.5*x,102-14.5*y];
const names=['A','B','C','D'];
const captions=['\\tfrac32(4,2)=(6,3)','-\\tfrac52(4,2)=(-10,-5)','4k=-10\\Rightarrow k=-\\tfrac52','0(4,2)=(0,0)'];
function Reach({teacher,s,update,tone}:ScaleProps){
  const [feedback,setFeedback]=useState('');
  const [focus,setFocus]=useState(2);
  const done=teacher||s.verified;
  const selected=done?scaleLesson.practice[2].answers:s.targets;
  const pt=targets[focus];
  const check=()=>{
    const error=reachHint(selected);
    tone(!error);setFeedback(error);
    if(!error){update({verified:true});setFocus(2);}
  };
  return <PracticeCard num={3} title="獨立檢核　哪些終點能到達？" solved={done}>
    <p className="book-prose">從原點出發，位移是 <Tex math="k(4,2)"/>，其中 <Tex math="k"/> 可以是任意實數。選出所有能到達的點。</p>
    <div className="vs-targets" role="group" aria-label="選出所有能到達的點">
      {targets.map((p,i)=><button key={i} className="c3-choice" aria-pressed={selected.includes(i)} disabled={done}
        onClick={()=>{setFeedback('');update({targets:selected.includes(i)?selected.filter(j=>i!==j):[...selected,i]});}}>
        <Tex math={names[i]+'=('+p+')'}/>
      </button>)}
    </div>
    {!done&&<button className="c3-next" disabled={!selected.length} onClick={check}>核對終點</button>}
    {feedback&&<Feedback>{feedback}</Feedback>}
    <ReadingBeat visible={done} className="space-y-3">
      <p className="c3-solution">A、B、D 都能到達。B 和 C 的橫坐標同為 −10，為什麼只能到 B？</p>
      <figure className="vi-plane vs-compare" data-panel="transfer">
        <b>圖 2　同一向量的所有實數倍</b>
        <p className="vi-instruction">點選各點的代號，比較對應的係數與終點。</p>
        <svg viewBox="0 0 344 208" role="img" aria-label={'比較 '+names[focus]+pair(pt)+(focus===2?'，向左 10 格，只能到 B，不能到 C':'，在通過原點的直線上')}>
          <path d="M12 102H333 M193 12V194" stroke="#bbb6ad" strokeWidth="1.3"/>
          <path d={'M'+project([-12,-6])+'L'+project([9,4.5])} stroke={green} strokeDasharray="5 4" strokeWidth="2"/>
          {focus===2&&<path d={'M'+project(targets[2])+'L'+project(targets[1])} stroke={ochre} strokeDasharray="4 4" strokeWidth="2"/>}
          <Arrow key={focus} start={project([0,0])} end={project(focus===2?targets[1]:pt)} color={green} trace/>
          {targets.map((p,i)=><g key={i} transform={'translate('+project(p)+')'} fill={i===2?ochre:green}>
            <circle r={focus===i?6:3.5}/>
            <text x={[-2,-3,0,1][i]} y={[-11,22,-10,22][i]} textAnchor="middle">{names[i]}</text>
          </g>)}
        </svg>
        <div className="vi-actions">{names.map((name,i)=><button key={name} className="c3-choice"
          aria-pressed={focus===i} onClick={()=>setFocus(i)}>{name}</button>)}</div>
        <div aria-live="polite" className="vs-caption">
          <Tex display math={captions[focus]}/>
          {focus===2?'用這個倍數，鉛直分量是 −5，終點落在 B。若要到 C，鉛直分量卻得是 −2。':
            ['兩個分量都乘上二分之三。','兩個分量都乘上負二分之五。','','D 就是原點。取零倍，留在原地。'][focus]}
        </div>
      </figure>
      <p className="book-prose">無論怎麼改變 <Tex math="k"/>，終點 <Tex math="(4k,2k)"/> 的橫坐標總是縱坐標的 2 倍。這些點恰好排成通過原點的一條直線。</p>
    </ReadingBeat>
  </PracticeCard>;
}

function help(s:ScaleState){
  if(!s.identified)return '先看係數的正負，再看長度變成幾倍。平移一支箭頭會改變這兩件事嗎？';
  if(!exampleDone(s))return '看看係數 2 緊接著哪一個括號。減去負數時，原來的數會變大還是變小？';
  if(!rowsDone(s))return '只有第二個向量要乘以 3，記得檢查它的兩個分量。';
  return '從橫坐標求出倍數，這個倍數也能讓鉛直分量符合嗎？';
}
export function VectorScale({chapter,lesson,onBack,onSelectLesson}:ComponentProps<typeof GuidedLesson>){
  const {st:s,setSt,teacherExpand:teacher,toggleTeacher,resetSession,revision}=useLessonSession(
    'visual-aids-book-v1:'+chapter.slug+'-'+lesson.id,start);
  const {sound,setSound,tone}=useVectorTone();
  const props={s,teacher,tone,update:(patch:Partial<ScaleState>)=>setSt(old=>({...old,...patch}))};
  const [,prev,,next]=chapter.lessons!;
  const showWork=teacher||s.readLaws;
  return <TextbookLayout chapter={chapter} lesson={lesson} progress={scaleProgress(s,lessonProgress)}
    soundOn={sound} onToggleSound={()=>setSound(!sound)} teacherExpand={teacher} onToggleTeacherExpand={toggleTeacher}
    onReset={()=>{resetSession();window.scrollTo(0,0);}} onBack={onBack} onSelectLesson={onSelectLesson}>
    <div className="c3 vi vo vs space-y-8" key={revision+':'+teacher}>
      {teacher?<details className="c3-notes" open>
        <summary>授課提示與檢核標準</summary>
        <p>先備知識　向量加減、反向量與零向量。</p>
        <p>課堂追問　非零向量乘上負數，為什麼長度仍是正數？若原來就是零向量呢？</p>
        <p>獨立檢核　能用同一個實數檢查兩個分量，說明為何有些點無法到達。</p>
      </details>:s.carried&&<p className="vi-instruction">已沿用原 3-1.2 的係數積作答。課末新增了終點判斷。</p>}
      <StepReveal id="exploration" visible><Scaling {...props}/></StepReveal>
      <ReadingBeat visible={teacher||s.viewed}><Match {...props}/></ReadingBeat>
      <ReadingBeat as="section" id="reason" visible={teacher||s.identified||s.carried&&s.viewed}><Laws {...props}/></ReadingBeat>
      <ReadingBeat visible={showWork} motion="scale"><Example {...props}/></ReadingBeat>
      <ReadingBeat as="section" id="apply" visible={teacher||exampleDone(s)}><Calculate {...props}/></ReadingBeat>
      <ReadingBeat as="section" id="transfer" visible={teacher||rowsDone(s)}>
        {!teacher&&!s.identified?<button className="c3-link" onClick={()=>document.querySelector('.vs [data-practice="1"]')?.scrollIntoView({block:'center'})}>回到練習 1，完成負係數與箭頭</button>:<Reach {...props}/>}
      </ReadingBeat>
      <ReadingBeat as="section" visible={teacher||finished(s)} className="space-y-5">
        <section className="vi-summary" aria-label="本課重點整理">
          <h2 className="c3-heading">本課重點整理</h2>
          <dl className="book-prose">
            <dt>係數積</dt><dd><Tex math="k(x,y)=(kx,ky)"/>。兩個分量同乘一個實數。</dd>
            <dt>方向與長度</dt><dd>正倍同向、負倍反向，這裡的原向量須為非零向量。零倍是零向量。<Tex display math="|k\overrightharpoon{a}|=|k|\,|\overrightharpoon{a}|"/></dd>
            <dt>分配律</dt><dd><Tex display math="k(\overrightharpoon{u}+\overrightharpoon{v})=k\overrightharpoon{u}+k\overrightharpoon{v}"/><Tex display math="m\overrightharpoon{a}+n\overrightharpoon{a}=(m+n)\overrightharpoon{a}"/></dd>
            <dt>可達範圍</dt><dd>從原點出發，一個非零向量的所有實數倍，能到達的點恰好落在它所決定的直線上。</dd>
          </dl>
        </section>
        <p className="book-prose">只改變一個向量的倍數，終點只能在一條直線上。如果再給一個不平行的向量，分別調整兩個向量的倍數再相加，能到達平面上任意一點嗎？</p>
        <nav aria-label="課末導覽" className="vi-actions border-t border-stone-200 pt-5">
          <button className="c3-link" onClick={()=>onSelectLesson(prev.id)}><ChevronLeft size={16}/>回顧 {prev.code}</button>
          <button className="c3-next" onClick={()=>onSelectLesson(next.id)}>{next.code}　{next.title}<ArrowRight size={16}/></button>
        </nav>
      </ReadingBeat>
    </div>
    {!teacher&&<BearTutor toast={null} activeHelp={{hint:help(s)}}/>}
  </TextbookLayout>;
}
