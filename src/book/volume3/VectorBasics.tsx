import '../chapter3/chapter.css';
import { useEffect } from 'react';
import type { ComponentProps } from 'react';
import { useVectorTone } from './useVectorTone';
import { ArrowRight,ChevronLeft } from 'lucide-react';
import type GuidedLesson from '../chapter3/GuidedLesson';
import { readings,readingUrl } from '../../data/readings';
import { getBookProgressMap,lessonProgressKey } from '../../utils/bookProgress';
import { VectorGuide,SelfStudy } from './VectorNarrator';
import { useGuideSound, GuideSound } from '../components/guidedReading/GuideSound';
import { TextbookLayout } from '../components/TextbookLayout';
import { useLessonSession } from '../components/useLessonSession';
import { lessonProgress } from '../progress';
import { fresh,restore,vectorProgress,type VectorState } from './vectorModel';
import { StageOpening } from './VectorStage';
import { Translation, Coordinates, Distance } from './VectorWork';
import { VectorExample } from './VectorExample';
import { SetExample } from './VectorBackdrop';
import { VectorPractice } from './VectorPractice';
import { VectorJourney } from './VectorJourney';
import { ReverseStart, VectorTransfer } from './VectorTransfer';
import { Review } from './VectorReview';
import './vectorReading.css';

const outline=[
  {id:'rehearsal',title:'彩排　位置與位移'},
  {id:'displacement',title:'有向線段與相等向量'},
  {id:'investigation',title:'水平與鉛直分量'},
  {id:'rules',title:'由兩點求向量'},
  {id:'position',title:'位置向量'},
  {id:'distance',title:'路程與向量的長度'},
  {id:'apply',title:'例 1　求向量與長度'},
  {id:'practice-1',title:'隨 1　求向量與長度'},
  {id:'special',title:'反向量與零向量'},
  {id:'backdrop',title:'例 2　平移一支箭頭'},
  {id:'practice-2',title:'隨 2　由終點找起點'},
  {id:'transfer',title:'隨 3　平行四邊形的第四點'},
  {id:'review',title:'重點與自我核對'},
];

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
  const props={s,update,teacher,tone};
  const next=chapter.lessons![1];
  return <TextbookLayout outline={outline} chapter={chapter} lesson={lesson} progress={vectorProgress(s,lessonProgress)}
    soundControl={<GuideSound {...narration} voice="BreezyVoice · 女聲 1" sound={sound} toggle={()=>setSound(!sound)}/>}
    soundOn={sound} onToggleSound={()=>setSound(!sound)} teacherExpand={teacher} onToggleTeacherExpand={toggleTeacher}
    onReset={()=>{resetSession();window.scrollTo(0,0);}} onBack={onBack} onSelectLesson={onSelectLesson}>
    <VectorGuide prefs={narration.prefs} key={revision+':'+teacher}>
      <div className="c3 vi vb">
        {teacher&&<details className="vb-teacher" open>
          <summary>授課提示</summary>
          <p>先比較甲、乙第二次的位移，再比較乙的兩次位移。拖動綠箭頭時，請學生觀察箭尾和箭尖的軌跡。三題練習的答案僅供預覽。</p>
        </details>}
        <StageOpening/>
        <Translation position={s.tracing} move={tracing=>update({tracing,explored:true})}/>
        <Coordinates/>
        <Distance/>
        <section id="apply"><VectorExample/></section>
        <SelfStudy id="practice-1"><VectorPractice {...props}/></SelfStudy>
        <VectorJourney/>
        <SetExample/>
        <SelfStudy id="practice-2"><ReverseStart {...props}/></SelfStudy>
        <SelfStudy id="transfer"><VectorTransfer {...props}/></SelfStudy>
        <Review/>
        <footer>
          {readings.filter(item=>item.lessons.some(key=>key===lesson.code)).map(item=>
            <a key={item.slug} className="c3-link" href={readingUrl(item)}>{item.series} · {item.title}<ArrowRight size={16}/></a>)}
          <nav aria-label="課末導覽">
            <button className="c3-link" onClick={onBack}><ChevronLeft size={16}/>返回目錄</button>
            <button className="c3-next" onClick={()=>onSelectLesson(next.id)}>{next.code}　{next.title}<ArrowRight size={16}/></button>
          </nav>
        </footer>
      </div>
    </VectorGuide>
  </TextbookLayout>;
}
