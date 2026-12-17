import { useEffect,useRef,useState,type ComponentProps } from 'react';
import { ArrowRight,ChevronLeft } from 'lucide-react';
import type GuidedLesson from '../chapter3/GuidedLesson';
import { readings,readingUrl } from '../../data/readings';
import { getBookProgressMap,lessonProgressKey } from '../../utils/bookProgress';
import { BearTutor } from '../components/BearTutor';
import { Tex } from '../components/MathFormula';
import { EditorialRow,StepReveal,TextbookLayout } from '../components/TextbookLayout';
import { useLessonSession } from '../components/useLessonSession';
import { lessonProgress } from '../progress';
import { complete,finished,fresh,pq,restore,solved,vectorProgress,type VectorState } from './vectorModel';
import { VectorPlane } from './VectorPlane';
import { Components,Identify,LengthComparison,Reverse,ToOrigin } from './VectorWork';
import { VectorPractice } from './VectorPractice';
import './vectorBasics.css';

function Guide(){
  return <details className="c3-notes" open>
    <summary>授課提示與檢核標準</summary>
    <p><b>先備知識　</b>平面坐標、兩點距離、畢氏定理。</p>
    <p><b>課堂追問　</b>指定 C (1, −1)，請學生把 D 放到 (3, 2)。兩支箭頭一樣長，疊起來為什麼還會錯開？</p>
    <p><b>獨立檢核　</b>能由起點與位移找出終點，並比較兩組坐標差，說明向量相等的理由。</p>
    <p>全展顯示解答。按「重新畫」可試其他位置，不影響學生紀錄。</p>
  </details>;
}

function help(s:VectorState){
  if(finished(s))return '回到圖 3，試著從去程切換到回程。哪些分量變號？長度呢？';
  if(!s.building)return '試試把箭頭移到橫軸下方。起點和終點一起移動，從頭到尾的走法有變嗎？';
  if(!s.built)return '先數 A 到 B 往右、往上各幾格，再從 C 出發走一次。可用方向鍵移動。';
  if(!complete(s))return '從 A 到 B，最後的位置是 B。分別用 B 的橫坐標和縱坐標減去 A 的對應坐標。';
  if(!s.firstLength)return !solved(s.first,pq)?'先看 Q 在 P 的哪個方向，再核對每個分量的正負。':'水平和鉛直位移是直角三角形的兩股，位移長度是斜邊長。';
  if(!s.identified)return '看清箭頭尖端。從起點到終點，兩個分量要分別相同。';
  return '把 A 到 B 的走法移到 C，找出終點。最後用兩組坐標差驗算。';
}

function Summary(){
  return <section className="vi-summary" aria-labelledby="vi-summary-title">
    <h2 className="c3-heading" id="vi-summary-title">本課重點整理</h2>
    <dl className="book-prose">
      <dt>向量的意義</dt>
      <dd>向量具有大小和方向，可以用有向線段表示。平移整支箭頭，向量不變。</dd>
      <dt>坐標與長度</dt>
      <dd>從 <Tex math="A=(p,q)"/> 到 <Tex math="B=(r,s)"/>，用終點坐標減去起點坐標。
        <div className="vi-formulas">
          <Tex math="\overrightharpoon{AB}=(r-p,\,s-q)"/>
        </div>
        若水平分量為 <Tex math="a"/>，鉛直分量為 <Tex math="b"/>，則
        <div className="vi-formulas">
          <Tex math="\overrightharpoon{AB}=(a,b)"/>
          <Tex math="|\overrightharpoon{AB}|=\sqrt{a^2+b^2}"/>
        </div>
      </dd>
      <dt>位置向量</dt>
      <dd>從原點 <Tex math="O"/> 指向 <Tex math="P=(a,b)"/> 的向量 <Tex math="\overrightharpoon{OP}=(a,b)"/> 是點 <Tex math="P"/> 的位置向量。</dd>
      <dt>向量的關係</dt>
      <dd>水平分量相同、鉛直分量也相同的兩個向量相等。<br/>
        零向量為 <Tex math="\overrightharpoon{0}=(0,0)"/>，長度為 0。<br/>
        <Tex math="(a,b)"/> 的反向量為 <Tex math="(-a,-b)"/>，長度不變。</dd>
    </dl>
  </section>;
}

export function VectorBasics({chapter,lesson,onBack,onSelectLesson}:ComponentProps<typeof GuidedLesson>){
  const {st:s,setSt,teacherExpand:teacher,toggleTeacher,resetSession,revision}=useLessonSession<VectorState>(
    'visual-aids-book-v1:'+chapter.slug+'-'+lesson.id,fresh,
    saved=>restore(saved,getBookProgressMap()[lessonProgressKey(chapter.slug,lesson.id)]??0));
  const [sound,setSound]=useState(false);
  const audio=useRef<AudioContext|null>(null);
  useEffect(()=>()=>{void audio.current?.close();},[]);
  const tone=(ok:boolean)=>{
    if(!sound||!window.AudioContext)return;
    try{
      const ctx=audio.current??=new AudioContext();
      if(ctx.state==='suspended')void ctx.resume();
      const osc=ctx.createOscillator(),gain=ctx.createGain();
      osc.frequency.value=ok?660:260;osc.connect(gain);gain.connect(ctx.destination);
      gain.gain.setValueAtTime(.045,ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+.18);
      osc.start();osc.stop(ctx.currentTime+.19);
    }catch{/* Reading still works without sound. */}
  };
  const update=(patch:Partial<VectorState>)=>setSt(old=>({...old,...patch}));
  const props={s,update,teacher,tone};
  const showWork=teacher||s.built||s.legacy>=2;
  const showRule=teacher||complete(s)||s.legacy>=3;
  const showFinal=teacher||s.legacy>=4||(s.firstLength&&s.identified);
  const next=chapter.lessons![1];
  return <TextbookLayout chapter={chapter} lesson={lesson} progress={vectorProgress(s,lessonProgress)}
    soundOn={sound} onToggleSound={()=>setSound(!sound)} teacherExpand={teacher} onToggleTeacherExpand={toggleTeacher}
    onReset={()=>{resetSession();window.scrollTo(0,0);}} onBack={onBack} onSelectLesson={onSelectLesson}>
    <div className="c3 vi space-y-8" key={revision+':'+teacher}>
      {teacher?<Guide/>:s.legacy>0&&<p className="vi-instruction">已保留改版前的閱讀進度。新增的作圖、列式和練習可以在這裡補做。</p>}
      <StepReveal id="exploration" visible>
        <EditorialRow prose={<>
          <h2 className="c3-heading">向量的意義</h2>
          <p className="book-prose">從同一個路口出發，一人向東走 3 公里，另一人向北走 3 公里。兩人的位移<b>大小</b>都是 3 公里，<b>方向</b>卻不同。</p>
          <p className="book-prose">像位移、速度、力這些兼具大小和方向的量，稱為<b>向量</b>。</p>
          <h2 className="c3-heading">向量的表示法</h2>
          <p className="book-prose">在線段上用箭頭標出方向，就得到一條<b>有向線段</b>。看圖 1 的藍箭頭，起點是 <Tex math="A"/>，終點是 <Tex math="B"/>。</p>
          <dl className="vi-notation book-prose">
            <dt><Tex math="\overrightharpoon{AB}"/></dt>
            <dd>表示從 <Tex math="A"/> 指向 <Tex math="B"/> 的<b>向量</b>。</dd>
            <dt><Tex math="|\overrightharpoon{AB}|"/></dt>
            <dd>表示這個<b>向量的大小</b>，也稱為<b>向量的長度</b>，就是線段 <Tex math="\overline{AB}"/> 的長度。</dd>
          </dl>
          <h2 className="c3-heading">不同起點，相同位移</h2>
          <p className="book-prose">從 <Tex math="A=(-3,0)"/> 到 <Tex math="B=(0,2)"/>，向右 3 格、向上 2 格。把這段位移記作 <Tex math="(3,2)"/>。</p>
          <p className="book-prose">平移圖 1 的綠箭頭，起點和終點會一起移動。只要兩支箭頭<b>長度相同、方向也相同</b>，就表示相等的向量。</p>
        </>} figure={<VectorPlane state={s} teacher={teacher} update={update} tone={tone}/>}/>
      </StepReveal>
      <StepReveal id="investigation" visible={showWork} pause={900}>
        <p className="book-prose c3-rule">點 <Tex math="(3,2)"/> 說明位置，向量 <Tex math="(3,2)"/> 描述位移。從不同的起點，向右 3 格、向上 2 格，會走到不同的終點。</p>
        <Components {...props}/>
      </StepReveal>
      {showRule&&<section id="reason" className="space-y-5 scroll-mt-20">
        <div className="max-w-[750px] space-y-5">
          <div className="vi-derive">
            <h3 className="vi-subhead">把兩個分量寫成一個有序數對</h3>
            <p className="book-prose">從 A 到 B，向右 3 格、向上 4 格。先寫水平分量，再寫鉛直分量，就得到向量的坐標表示。</p>
            <Tex display math="\overrightharpoon{AB}=\big(\underbrace{\textcolor{#087a68}{3}}_{\text{水平分量}},\,\underbrace{\textcolor{#b45714}{4}}_{\text{鉛直分量}}\big)"/>
          </div>
          <LengthComparison/>
          <div className="c3-rule space-y-2">
            <p className="book-prose">設 <Tex math="A=(p,q)"/>、<Tex math="B=(r,s)"/>。以<b>終點坐標減去起點坐標</b>，得到向量的水平分量和鉛直分量。</p>
            <dl className="vi-rules">
              <dt>向量的坐標</dt><dd><Tex display math="\overrightharpoon{AB}=(r-p,\,s-q)"/></dd>
              <dt>向量的長度</dt><dd><Tex display math="|\overrightharpoon{AB}|=\sqrt{(r-p)^2+(s-q)^2}"/></dd>
            </dl>
          </div>
        </div>
        <ToOrigin/>
        <div className="vi-variant">
          <h2 className="c3-heading">零向量與反向量</h2>
          <p className="book-prose">兩個端點一起平移時，向量保持不變。現在回到圖 2 的位移 <Tex math="(3,4)"/>，固定起點 <Tex math="A"/>，只把終點 <Tex math="B"/> 往 <Tex math="A"/> 移。</p>
          <EditorialRow stickyFigure={false} prose={<>
            <p className="book-prose">當 <Tex math="B"/> 與 <Tex math="A"/> 重合，兩個分量都變成 0。這個向量稱為<b>零向量</b>，記作 <Tex math="\overrightharpoon{0}=(0,0)"/>。它的長度為 0，沒有指定方向。</p>
            <h3 className="vi-subhead">把去程換成回程</h3>
            <p className="book-prose">讓 <Tex math="B"/> 回到原位，切換圖 3 的去程與回程。去程從 <Tex math="A"/> 到 <Tex math="B"/>，向右 3 格、向上 4 格。回程從 <Tex math="B"/> 到 <Tex math="A"/>，向左 3 格、向下 4 格。</p>
            <Tex display math="\overrightharpoon{AB}=(3,4),\quad\overrightharpoon{BA}=(-3,-4)"/>
            <p className="book-prose">去、回兩程的位移長度都是 5，方向相反。這兩個向量互為<b>反向量</b>。</p>
            <p className="book-prose">在向量記號前加上負號，表示取它的反向量。讀到 <Tex math="-\overrightharpoon{AB}"/> 時，把兩個分量各自換成相反數，長度仍是 5。</p>
            <Tex display math="-\overrightharpoon{AB}=(-3,-4)=\overrightharpoon{BA}"/>
          </>} figure={<Reverse {...props}/>}/>
        </div>
      </section>}
      {showRule&&<section id="apply" className="space-y-5 scroll-mt-20">
        <VectorPractice {...props}/>
        <Identify {...props}/>
      </section>}
      {showFinal&&<section id="transfer" className="space-y-5 scroll-mt-20">
        <div data-panel="transfer"><VectorPractice {...props} final/></div>
      </section>}
      {(finished(s)||teacher)&&<section className="space-y-5">
        <h2 className="c3-heading">回看你的作圖</h2>
        <p className="book-prose">圖 1 中，若把終點放在 <Tex math="(3,2)"/>，從 <Tex math="C=(1,-1)"/> 出發的位移就成了 <Tex math="(2,3)"/>。兩支箭頭的長度都是 <Tex math="\sqrt{13}"/>，你能用分量說明為什麼它們不能重合嗎？</p>
        <Summary/>
        {readings.filter(item=>item.lessons.some(key=>key===lesson.code)).map(item=>
          <a key={item.slug} className="c3-link" href={readingUrl(item)}>{item.series} · {item.title}<ArrowRight size={16}/></a>)}
        <nav aria-label="課末導覽" className="vi-actions border-t border-stone-200 pt-5">
          <button className="c3-link" onClick={onBack}><ChevronLeft size={16}/>返回目錄</button>
          <button className="c3-next" onClick={()=>onSelectLesson(next.id)}>{next.code}　{next.title}<ArrowRight size={16}/></button>
        </nav>
      </section>}
    </div>
    {!teacher&&<BearTutor toast={null} activeHelp={{hint:help(s)}}/>}
  </TextbookLayout>;
}
