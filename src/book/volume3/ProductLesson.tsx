import { useRef,type ComponentProps } from 'react';
import { ArrowRight,ChevronLeft } from 'lucide-react';
import type GuidedLesson from '../chapter3/GuidedLesson';
import { getBookProgressMap,lessonProgressKey } from '../../utils/bookProgress';
import { BearTutor } from '../components/BearTutor';
import { TextbookLayout } from '../components/TextbookLayout';
import { useLessonSession } from '../components/useLessonSession';
import { lessonProgress } from '../progress';
import { useVectorTone } from './useVectorTone';
import { products,fresh,restore,productProgress } from './products';
import { ProductSession } from './ProductTasks';
import { Coordinates } from './ProductMeaning';
import { Meaning } from './ProjectionMeaning';
import { Decomposition } from './Decomposition';
import { Inequality,Extrema } from './ProductBounds';
import './vectorBasics.css';
import './products.css';

const pages=[Meaning,Coordinates,Decomposition,Inequality,Extrema];

export function ProductLesson({chapter,lesson,onBack,onNavigate,onSelectLesson}:ComponentProps<typeof GuidedLesson>){
  const key=chapter.slug+'-'+lesson.id;
  const {st:s,setSt,teacherExpand:teacher,toggleTeacher,resetSession,revision}=useLessonSession(
    'visual-aids-book-v1:'+key,fresh,saved=>restore(saved,getBookProgressMap()[lessonProgressKey(chapter.slug,lesson.id)]??0,lesson.code));
  const {sound,setSound,tone}=useVectorTone();
  const readingPosition=useRef(0);
  function switchView(){
    // Restore the viewport before the student's reading markers mount.
    if(teacher)window.scrollTo({top:readingPosition.current,behavior:'instant'});
    else readingPosition.current=window.scrollY;
    toggleTeacher();
  }
  const course=products[lesson.code];
  const index=chapter.lessons!.findIndex(l=>l.id===lesson.id);
  const Page=pages[index],prev=chapter.lessons![index-1],next=chapter.lessons![index+1];
  const done=(id:string)=>teacher||s.completed.includes(id);
  const solve=(id:string)=>{
    if(id!=='read')tone(true);
    setSt(old=>old.completed.includes(id)?old:{...old,completed:[...old.completed,id]});
  };
  const change=(id:string,value:number)=>setSt(old=>({...old,values:{...old.values,[id]:value}}));
  const pick=(id:string,values:number[])=>setSt(old=>({...old,picks:{...old.picks,[id]:values}}));
  const ratio=productProgress(course,s,lessonProgress);
  return <TextbookLayout chapter={chapter} lesson={lesson} progress={ratio} teacherExpand={teacher}
    soundOn={sound} onToggleSound={()=>setSound(!sound)} onToggleTeacherExpand={switchView}
    onReset={()=>{resetSession();window.scrollTo({top:0,behavior:'instant'});}} onBack={onBack} onSelectLesson={onSelectLesson}>
    <ProductSession.Provider value={{s,teacher,tone,done,solve,change,pick,answers:course.practice.map(p=>p.answers)}}>
      <div className="c3 vi dp space-y-7" key={key+revision+teacher}>
        {teacher?<details open className="c3-notes"><summary>授課提示與檢核標準</summary><p>{course.guide}</p></details>:
          s.floor>0&&<p className="vi-instruction">{s.floor===1?'已保留舊版完課紀錄。新版題目可重新練習。':'已保留舊版進度。完成新版練習超過原進度後，百分比會繼續上升。'}</p>}
        <Page/>
        {(teacher||ratio===1)&&<nav className="vi-actions border-t border-stone-200 pt-5" aria-label="課末導覽">
          {prev?<button className="c3-link" onClick={()=>onSelectLesson(prev.id)}><ChevronLeft size={16}/>回顧 {prev.code}</button>:
            <button className="c3-link" onClick={onBack}>返回目錄</button>}
          {lesson.relatedAidSlugs?.map(aid=><button key={aid} className="c3-link" onClick={()=>onNavigate('#/aid/'+aid)}>延伸實驗 · 柯西不等式</button>)}
          <button className="c3-next" onClick={()=>next?onSelectLesson(next.id):onNavigate('#/book/determinants-a/1')}>
            {next?next.code+'　'+next.title:'ⅢA·3-3　面積與二階行列式'}<ArrowRight size={16}/></button>
        </nav>}
      </div>
    </ProductSession.Provider>
    {!teacher&&<BearTutor toast={null} activeHelp={{hint:course.hint}}/>}
  </TextbookLayout>;
}
