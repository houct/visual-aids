import { useEffect } from 'react';
import { GlossaryWord } from '../components/guidedReading/ReadingGlossary';
import type { ComponentProps } from 'react';
import { useVectorTone } from './useVectorTone';
import { ArrowRight,ChevronLeft } from 'lucide-react';
import type GuidedLesson from '../chapter3/GuidedLesson';
import { readings,readingUrl } from '../../data/readings';
import { getBookProgressMap,lessonProgressKey } from '../../utils/bookProgress';
import { Listen, SelfStudy, VectorGuide } from './VectorNarrator';
import { useGuideSound, GuideSound } from '../components/guidedReading/GuideSound';
import { Street } from './VectorIllustrations';
import { Tex } from '../components/MathFormula';
import { EditorialRow,StepReveal,SubReveal,TextbookLayout } from '../components/TextbookLayout';
import { useLessonSession } from '../components/useLessonSession';
import { lessonProgress } from '../progress';
import { finished,fresh,restore,stage,transferDone,vectorProgress,type VectorState } from './vectorModel';
import { VectorPlane } from './VectorPlane';
import { Components,Variant,ToOrigin,type WorkProps } from './VectorWork';
import { VectorExample } from './VectorExample';
import { VectorPractice } from './VectorPractice';
import { VectorTransfer } from './VectorTransfer';
import { Review, MatchArrows } from './VectorReview';
import { ReadingBeat } from './VectorReading';
import { FigureRef, useLessonLinks } from '../components/guidedReading/FigureReferences';
import './vectorBasics.css';

function Guide(){
  return <details className="c3-notes" open>
    <summary>授課提示與檢核標準</summary>
    <p><b>先備知識　</b>平面坐標、兩點距離、畢氏定理。</p>
    <p><b>課堂追問　</b>指定 C (1, −1)，請學生把 D 放到 (3, 2)。兩支箭頭一樣長，疊起來為什麼還會錯開？</p>
    <p><b>獨立檢核　</b>先請學生自行列式。核對後可追問「兩組坐標差為什麼相等？」答對數值只能確認結果。</p>
    <p>全展顯示解答。按「重新畫」可試其他位置，不影響學生紀錄。</p>
  </details>;
}

function Summary({showReview}:{showReview:boolean}){
  return <section className="vi-summary" aria-labelledby="vi-summary-title">
    {showReview?<Review/>:<h2 id="vi-summary-title" className="c3-heading">本課重點整理</h2>}
    <dl className="book-prose">
      <dt>向量的意義</dt>
      <dd>有向線段的方向和長度分別表示向量的方向和大小。平移整支箭頭，向量不變。</dd>
      <dt>坐標表示</dt>
      <dd>從 <Tex math="A=(p,q)"/> 到 <Tex math="B=(r,s)"/>，用終點坐標減去起點坐標。
        <div className="vi-formulas">
          <Tex math="\overrightharpoon{AB}=(r-p,\,s-q)"/>
        </div>
      </dd>
      <dt>向量的長度</dt>
      <dd>兩個分量的平方和開根號，就得到向量的長度。
        <div className="vi-formulas">
          <Tex math="\overrightharpoon{AB}=(a,b)"/>
          <Tex math="|\overrightharpoon{AB}|=\sqrt{a^2+b^2}"/>
        </div>
      </dd>
      <dt>位置向量</dt>
      <dd>從原點 <Tex math="O"/> 指向 <Tex math="P=(a,b)"/> 的向量 <Tex math="\overrightharpoon{OP}=(a,b)"/> 是點 <Tex math="P"/> 的位置向量。</dd>
      <dt>特殊向量與關係</dt>
      <dd>兩向量<b>相等</b>，當且僅當兩個分量分別相同。<br/>
        <b>零向量</b> <Tex math="\overrightharpoon{0}=(0,0)"/> 的長度為 0，沒有指定方向。<br/>
        <Tex math="(a,b)"/> 的<b>反向量</b>為 <Tex math="(-a,-b)"/>，長度不變。</dd>
    </dl>
  </section>;
}

function FirstFigures({props,showWork}:{props:WorkProps;showWork:boolean}){
  const {s,teacher,update,tone,advance,reached}=props;
  const links=useLessonLinks();
  const {link}=links;
  return <>
    <StepReveal id="exploration" visible>
      <div className="vn-intro">
        <div className="space-y-3">
        <h2 className="c3-heading">向量的意義<Listen from={1}/>
          <small className="vo-key" aria-hidden="true">橘線查詞 · 色字看圖</small></h2>
        <p className="book-prose">從同一個<FigureRef id="cross">路口</FigureRef>出發，一人<span data-route="east"><FigureRef id="east">向東走 3 公里</FigureRef></span>，另一人<span data-route="north"><FigureRef id="north">向北走 3 公里</FigureRef></span>。兩人的位移<b>大小</b>都是 3 公里，<b>方向</b>卻不同。</p>
        <p className="book-prose">像位移、速度、力這些兼具大小和方向的量，稱為<GlossaryWord id="向量"/>。</p>
        </div>
        <Street/>
      </div>
      <EditorialRow stickyFigure={false} prose={<>
        <h2 className="c3-heading">向量的表示法<Listen from={3}/></h2>
        <p className="book-prose">在線段上用箭頭標出方向，就得到一條<GlossaryWord id="有向線段"/>。圖 1 的藍箭頭從<button {...link('start')}>起點 <Tex math="A"/></button> 指向<button {...link('end')}>終點 <Tex math="B"/></button>。</p>
        <dl className="vi-notation book-prose">
          <dt><button {...link('arrow')} aria-label="對照向量 AB"><Tex math="\overrightharpoon{AB}"/></button></dt>
          <dd>表示從 <Tex math="A"/> 指向 <Tex math="B"/> 的<b>向量</b>。</dd>
          <dt><button {...link('size')} aria-label="對照向量的長度"><Tex math="|\overrightharpoon{AB}|"/></button></dt>
          <dd>表示這個<b>向量的大小</b>，也稱為<b>向量的長度</b>，就是線段 <Tex math="\overline{AB}"/> 的長度。</dd>
        </dl>
        <SubReveal visible={reached>=stage.compare} dir="left" className="vi-displacement space-y-3">
          <h2 className="c3-heading">不同起點，相同位移<Listen from={4}/></h2>
          <p className="book-prose">從 <Tex math="A=(-3,0)"/> 到 <Tex math="B=(0,2)"/>，向右 3 格、向上 2 格。從起點指向終點的向量稱為<GlossaryWord id="位移"/>，這裡記作 <FigureRef id="walk" label="對照位移 (3, 2)"><Tex math="(3,2)"/></FigureRef>。</p>
          <p className="book-prose">平移整支箭頭，起點和終點會一起移動。兩個端點往同一方向移動相同的距離，所以從起點到終點的走法不變。只要兩支箭頭<b>長度相同、方向也相同</b>，就表示相等的向量。</p>
          <p className="book-prose">若只想說明這段位移，可以用一個字母加上箭號來記，譬如 <Tex math="\overrightharpoon{u}=\overrightharpoon{AB}=(3,2)"/>。</p>
        </SubReveal>
      </>} figure={<VectorPlane state={s} teacher={teacher} update={update} tone={tone} links={links}
        comparing={reached>=stage.compare} startCompare={()=>advance(stage.compare)}/>}/>
    </StepReveal>
    <StepReveal id="investigation" visible={showWork} pause={900}>
      <p className="book-prose"><FigureRef id="where">點 <Tex math="(3,2)"/></FigureRef> 說明<b>位置</b>，<FigureRef id="walk">向量 <Tex math="(3,2)"/></FigureRef> 描述<b>位移</b>。從不同的起點，向右 3 格、向上 2 格，會走到不同的終點。<Listen from={10}/></p>
      <Components {...props}/>
    </StepReveal>
  </>;
}

export function VectorBasics({chapter,lesson,onBack,onSelectLesson}:ComponentProps<typeof GuidedLesson>){
  const {st:s,setSt,teacherExpand:teacher,toggleTeacher,resetSession,revision}=useLessonSession<VectorState>(
    'visual-aids-book-v1:'+chapter.slug+'-'+lesson.id,fresh,
    saved=>restore(saved,getBookProgressMap()[lessonProgressKey(chapter.slug,lesson.id)]??0));
  const {sound,setSound,tone}=useVectorTone();
  // Old trial bookmarks resolve to this very lesson, without another navigation.
  useEffect(()=>{
    const url=new URL(location.href);
    if(!url.searchParams.has('guide'))return;
    url.searchParams.delete('guide');
    history.replaceState(history.state,'',url);
  },[]);
  const narration=useGuideSound('visual-aids:vector-basics:voice:v1');
  const update=(patch:Partial<VectorState>)=>setSt(old=>({...old,...patch}));
  const advance=(reached:number,patch:Partial<VectorState>={})=>
    setSt(old=>({...old,...patch,reached:Math.max(old.reached,reached)}));
  const reached=teacher?stage.practice:s.reached;
  const props={s,update,teacher,tone,advance,reached};
  const showWork=teacher||s.built||s.legacy>=2;
  const showFinal=teacher||s.legacy>=4||(s.firstLength&&s.identified);
  const next=chapter.lessons![1];
  return <TextbookLayout chapter={chapter} lesson={lesson} progress={vectorProgress(s,lessonProgress)}
    soundControl={<GuideSound {...narration} voice="BreezyVoice · 女聲 1" sound={sound} toggle={()=>setSound(!sound)}/>}
    soundOn={sound} onToggleSound={()=>setSound(!sound)} teacherExpand={teacher} onToggleTeacherExpand={toggleTeacher}
    onReset={()=>{resetSession();window.scrollTo(0,0);}} onBack={onBack} onSelectLesson={onSelectLesson}>
    <VectorGuide s={s} teacher={teacher} prefs={narration.prefs} key={revision+':'+teacher}>
    <div className="c3 vi space-y-8">
      {teacher?<Guide/>:s.legacy>0&&<p className="vi-instruction">已保留改版前的閱讀進度，可回到前面的圖形和算式繼續操作。</p>}
      <FirstFigures props={props} showWork={showWork}/>
      <ReadingBeat as="section" visible={reached>=stage.origin} motion="pair">
        <ToOrigin {...props}/>
      </ReadingBeat>
      <ReadingBeat as="section" visible={reached>=stage.position} motion="scale" id="apply">
        <VectorExample/>
        <SelfStudy>
          <VectorPractice {...props}/>
        </SelfStudy>
      </ReadingBeat>
      {/* Keep the figure available to readers who reached it before the exercise moved. */}
      <ReadingBeat as="section" visible={s.firstLength||reached>=stage.returnTrip} motion="pair" className="vi-variant">
        <Variant {...props}/>
      </ReadingBeat>
      <ReadingBeat as="section" visible={reached>=stage.reverse&&(teacher||s.firstLength||s.legacy>=3)} motion="scale">
        <SelfStudy>
          <MatchArrows {...props}/>
          <StepReveal visible={showFinal} id="transfer">
            <div data-panel="transfer"><VectorTransfer {...props}/></div>
          </StepReveal>
        </SelfStudy>
      </ReadingBeat>
      <ReadingBeat as="section" visible={finished(s)||teacher} className="space-y-5">
        <Summary showReview={teacher||transferDone(s)}/>
        {readings.filter(item=>item.lessons.some(key=>key===lesson.code)).map(item=>
          <a key={item.slug} className="c3-link" href={readingUrl(item)}>{item.series} · {item.title}<ArrowRight size={16}/></a>)}
        <nav aria-label="課末導覽" className="vi-actions border-t border-stone-200 pt-5">
          <button className="c3-link" onClick={onBack}><ChevronLeft size={16}/>返回目錄</button>
          <button className="c3-next" onClick={()=>onSelectLesson(next.id)}>{next.code}　{next.title}<ArrowRight size={16}/></button>
        </nav>
      </ReadingBeat>
    </div>
    </VectorGuide>
  </TextbookLayout>;
}
