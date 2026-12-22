import '../chapter3/chapter.css';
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
import { EditorialRow,TextbookLayout } from '../components/TextbookLayout';
import { useLessonSession } from '../components/useLessonSession';
import { lessonProgress } from '../progress';
import { fresh,register,restore,stage,tried,vectorProgress,type VectorState } from './vectorModel';
import { VectorPlane } from './VectorPlane';
import { Components,Variant,ToOrigin,type WorkProps } from './VectorWork';
import { VectorExample } from './VectorExample';
import { VectorPractice } from './VectorPractice';
import { StageOpening, StageReturn, StageLights } from './VectorStage';
import { SetExample } from './VectorBackdrop';
import { ReverseStart, VectorTransfer, AnswerReview } from './VectorTransfer';
import { Review } from './VectorReview';
import { FigureRef, useLessonLinks } from '../components/guidedReading/FigureReferences';
import './vectorBasics.css';
import './vectorReading.css';

const outline=[
  {id:'rehearsal',title:'彩排　位置還是位移？'},
  {id:'exploration',title:'向量的意義與表示法'},
  {id:'displacement',title:'相等向量與平移'},
  {id:'investigation',title:'位移與坐標分量'},
  {id:'rules',title:'坐標與長度公式'},
  {id:'position',title:'位置向量'},
  {id:'apply',title:'例 1　求向量的坐標與長度'},
  {id:'practice-1',title:'隨 1　求向量的坐標與長度'},
  {id:'special',title:'零向量與反向量'},
  {id:'backdrop',title:'例 2　由位移找終點'},
  {id:'practice-2',title:'隨 2　由終點找起點'},
  {id:'transfer',title:'隨 3　平行四邊形的第四點'},
  {id:'review',title:'本課重點整理'},
];

function Guide(){
  return <details className="c3-notes" open>
    <summary>授課提示與檢核標準</summary>
    <p><b>先備知識　</b>平面坐標、兩點距離、畢氏定理。</p>
    <p><b>課堂追問　</b>比較兩次彩排。從 C 出發的兩支箭頭一樣長，為什麼仍落在不同位置？</p>
    <p><b>獨立檢核　</b>請學生先寫出平行四邊形的一對相等向量，再用另一對有向邊驗算。</p>
    <p>教師預覽顯示解答。按「重新畫」可試其他位置，不影響學生紀錄。</p>
  </details>;
}

function Summary(){
  return <section className="vi-summary" aria-labelledby="vi-summary-title">
    <Review/>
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
      <dt>反求端點</dt>
      <dd>設 <Tex math="A=(p,q)"/>、<Tex math="B=(r,s)"/>，且 <Tex math="\overrightharpoon{AB}=(a,b)"/>。<br/>
        從起點出發，<Tex math="B=(p+a,q+b)"/>。<br/>
        從終點往回推，<Tex math="A=(r-a,s-b)"/>。</dd>
      <dt>特殊向量與關係</dt>
      <dd>兩向量<b>相等</b>，當且僅當兩個分量分別相同。<br/>
        <b>零向量</b> <Tex math="\overrightharpoon{0}=(0,0)"/> 的長度為 0，沒有指定方向。<br/>
        <Tex math="(a,b)"/> 的<b>反向量</b>為 <Tex math="(-a,-b)"/>，長度不變。</dd>
    </dl>
  </section>;
}

function FirstFigures({props}:{props:WorkProps}){
  const {s,teacher,update,tone,advance}=props;
  const links=useLessonLinks();
  const {link}=links;
  return <>
    <StageOpening/>
    <section id="exploration" className="space-y-5">
      <div className="vn-intro">
        <div className="space-y-3">
        <h2 className="c3-heading">位移的大小和方向<Listen from={1}/>
          <small className="vo-key" aria-hidden="true">橘線查詞 · 色字看圖</small></h2>
        <p className="book-prose">把光點從起點移到終點，位置的改變就是<GlossaryWord id="位移"/>。只知道移了多遠，能確定終點嗎？</p>
        <p className="book-prose">想像從同一個<FigureRef id="cross">路口</FigureRef>出發，一人<span data-route="east"><FigureRef id="east">向東走 3 公里</FigureRef></span>，另一人<span className="whitespace-nowrap"><span data-route="north"><FigureRef id="north">向北走 3 公里</FigureRef></span>。</span>兩人的位移<b>大小</b>都是 3 公里，<b>方向</b>卻不同。</p>
        <p className="book-prose">像位移、速度、力這些兼具<b>大小</b>和<b>方向</b>的量，稱為<GlossaryWord id="向量"/>。</p>
        </div>
        <Street/>
      </div>
      <EditorialRow stickyFigure={false} prose={<>
        <h2 className="c3-heading">向量的表示法<Listen from={3}/></h2>
        <p className="book-prose">在線段上用箭頭標出方向，就得到一條<GlossaryWord id="有向線段"/>。圖 1 的藍箭頭從<button {...link('start')}>起點 <Tex math="A"/></button> 指向<button {...link('end')}>終點 <Tex math="B"/></button>。起點也稱為始點。</p>
        <dl className="vi-notation book-prose">
          <dt><button {...link('arrow')} aria-label="對照向量 AB"><Tex math="\overrightharpoon{AB}"/></button></dt>
          <dd>表示從 <Tex math="A"/> 指向 <Tex math="B"/> 的<b>向量</b>。</dd>
          <dt><button {...link('size')} aria-label="對照向量的長度"><Tex math="|\overrightharpoon{AB}|"/></button></dt>
          <dd>表示這個<b>向量的大小</b>，也稱為<b>向量的長度</b>，就是線段 <Tex math="\overline{AB}"/> 的長度。</dd>
        </dl>
        <div id="displacement" className="vi-displacement space-y-3">
          <h2 className="c3-heading">不同起點，相同位移<Listen from={4}/></h2>
          <p className="book-prose">從 <Tex math="A=(-3,0)"/> 到 <Tex math="B=(0,2)"/>，向右 3 格、向上 2 格。這段位移記作 <FigureRef id="walk" label="對照位移 (3, 2)"><Tex math="(3,2)"/></FigureRef>。</p>
          <p className="book-prose">想像在透明紙上描下箭頭。保持紙張的方向，把 A 移到另一個起點，箭頭仍然向右 3 格、向上 2 格。這樣<GlossaryWord id="平移"/>整支箭頭，所表示的向量不變。</p>
          <p className="book-prose">兩支長度不為 0 的箭頭，<b>等長且同向</b>就代表<GlossaryWord id="相等向量"/>。把起點對齊，終點也會重合。</p>
          <p className="book-prose">若只想說明這段位移，可以用一個字母加上箭號來記，譬如 <Tex math="\overrightharpoon{u}=\overrightharpoon{AB}=(3,2)"/>。</p>
        </div>
      </>} figure={<VectorPlane state={s} teacher={teacher} update={update} tone={tone} links={links}
        comparing={teacher||tried(s,stage.compare)} startCompare={()=>advance(stage.compare)}/>}/>
    </section>
    <section id="investigation" className="space-y-5">
      <p className="book-prose"><FigureRef id="where">點 <Tex math="(3,2)"/></FigureRef> 說明<b>位置</b>，<FigureRef id="walk">向量 <Tex math="(3,2)"/></FigureRef> 描述<b>位移</b>。從不同的起點，向右 3 格、向上 2 格，會走到不同的終點。<Listen from={10}/></p>
      <p className="book-prose">第二次彩排從 <Tex math="C=(1,-1)"/> 出發。甲把終點定在 <Tex math="T=(3,2)"/>，實際向右 2 格、向上 3 格。乙把位移定為 <Tex math="(3,2)"/>，所以橫坐標變成 <Tex math="1+3=4"/>，縱坐標變成 <Tex math="-1+2=1"/>，終點是 <Tex math="D=(4,1)"/>。</p>
      <StageLights/>
      <Components {...props}/>
    </section>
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
  const advance=(n:number,patch:Partial<VectorState>={})=>
    setSt(old=>({...old,...patch,...register(old,n)}));
  const props={s,update,teacher,tone,advance};
  const next=chapter.lessons![1];
  return <TextbookLayout outline={outline} chapter={chapter} lesson={lesson} progress={vectorProgress(s,lessonProgress)}
    soundControl={<GuideSound {...narration} voice="BreezyVoice · 女聲 1" sound={sound} toggle={()=>setSound(!sound)}/>}
    soundOn={sound} onToggleSound={()=>setSound(!sound)} teacherExpand={teacher} onToggleTeacherExpand={toggleTeacher}
    onReset={()=>{resetSession();window.scrollTo(0,0);}} onBack={onBack} onSelectLesson={onSelectLesson}>
    <VectorGuide s={s} teacher={teacher} prefs={narration.prefs} key={revision+':'+teacher}>
    <div className="c3 vi space-y-8">
      {teacher?<Guide/>:s.legacy>0&&<p className="vi-instruction">已保留改版前的閱讀進度，可回到前面的圖形和算式繼續操作。</p>}
      <FirstFigures props={props}/>
      <section id="position"><ToOrigin {...props}/><StageReturn/></section>
      <section id="apply">
        <VectorExample/>
        <div id="practice-1"><SelfStudy><VectorPractice {...props}/></SelfStudy></div>
      </section>
      <section id="special" className="vi-variant"><Variant {...props}/></section>
      <section id="backdrop"><SetExample/></section>
      <section id="practice-2"><SelfStudy><ReverseStart {...props}/></SelfStudy></section>
      <section id="transfer">
        <SelfStudy><div data-panel="transfer"><VectorTransfer {...props}/></div></SelfStudy>
      </section>
      <section id="review" className="space-y-5">
        <Summary/>
        <AnswerReview/>
        {readings.filter(item=>item.lessons.some(key=>key===lesson.code)).map(item=>
          <a key={item.slug} className="c3-link" href={readingUrl(item)}>{item.series} · {item.title}<ArrowRight size={16}/></a>)}
        <p className="book-prose">如果先走一段位移，再接著走另一段，怎麼用一支箭頭表示總位移？</p>
        <nav aria-label="課末導覽" className="vi-actions border-t border-stone-200 pt-5">
          <button className="c3-link" onClick={onBack}><ChevronLeft size={16}/>返回目錄</button>
          <button className="c3-next" onClick={()=>onSelectLesson(next.id)}>{next.code}　{next.title}<ArrowRight size={16}/></button>
        </nav>
      </section>
    </div>
    </VectorGuide>
  </TextbookLayout>;
}
