import { useContext, useEffect, useRef, useState } from 'react';
import { LessonKit } from '../foundations/LessonKit';
import { VolumeReview } from '../components/VolumeReview';
import { ArrowRight, Check, ChevronLeft } from 'lucide-react';
import { BOOK_CHAPTERS, type BookChapterMeta, type BookLessonMeta } from '../../data/books';
import { TextbookLayout, StepReveal, SubReveal, EditorialRow, ContinueButton } from '../components/TextbookLayout';
import { useLessonSession } from '../components/useLessonSession';
import { guidedProgress } from '../progress';
import { PredictCard } from '../components/Interactions';
import { BearTutor } from '../components/BearTutor';
import { ExampleCard, PracticeCard } from '../components/LessonBlocks';
import { InlineMathPad } from '../components/InlineMathPad';
import { Tex } from '../components/MathFormula';
import { linear } from './linear';
import { circles } from './circles';
import { relations } from './relations';
import type { Choice, Exercise, MicroLesson } from './types';
import { RootComparison } from './RootComparison';
import { Lab, Sketch, investigations } from './Lab';
import { Text } from './Text';
import { foundations } from '../foundations/content';
import { PowerKeys } from '../foundations/PowerKeys';
import { AIDS } from '../../data/aids';
import './chapter.css';

const content:Record<string, MicroLesson>={...foundations,...linear,...circles,...relations};
const finales:Record<string,string>={
  '乙上·1-4.2':'級數與極限','乙上·2-4.3':'微分與邊際量','乙上·3-4.2':'積分與剩餘',
  '乙下·1-4.2':'二項分布','乙下·2-3.3':'複數與方程式','乙下·3-3.3':'線性規劃',
  '甲上·1-4.4':'極限與連續','甲上·2-4.3':'微分與最佳化','甲上·3-4.2':'積分與累積量',
  '甲下·1-4.3':'機率分布','甲下·2-4.3':'複數與方程式','甲下·3-4.2':'二次曲線',
  '1-4.1':'第一章','2-2.3':'第二章','3-4.6':'第三章','4-4.4':'第一冊',
  'Ⅱ·1-3.6':'數列與級數','Ⅱ·2-2.3':'數據分析','Ⅱ·3-4.3':'排列組合與機率','Ⅱ·4-3.3':'第二冊',
  'ⅢA·1-4.2':'三角函數 A','ⅢB·1-2.3':'三角函數 B',
  'ⅢA·2-3.3':'指數與對數函數 A','ⅢB·2-2.3':'指數與對數函數 B',
  'ⅢA·3-3.2':'第三冊 A','ⅢB·3-2.2':'第三冊 B',
  'ⅣA·1-3.2':'空間向量','ⅣA·2-2.3':'空間中的平面與直線','ⅣA·3-2.2':'條件機率與貝氏定理','ⅣA·4-3.3':'第四冊 A',
  'ⅣB·1-3.2':'空間概念與球面坐標','ⅣB·2-2.3':'第四冊 B',
};
const sequence = BOOK_CHAPTERS.filter(ch=>ch.status==='live').flatMap(ch => (ch.lessons ?? []).filter(l=>l.status==='live').map(l=>({
  url:'#/book/'+ch.slug+'/'+l.id, title:l.title, code:l.code, grade:ch.grade,
})));
const thirdVolumeStarts=['11A','11B'].flatMap(grade=>sequence.filter(l=>l.grade===grade).slice(0,1));
const initial={
  prediction:'', observed:false, investigated:false, reasoned:false, applying:false,
  worked:0, variant:0, attempts:[0,0,0], finished:false, retried:false,
};
type Props={
  chapter:BookChapterMeta; lesson:BookLessonMeta; onBack:()=>void;
  onSelectLesson:(id:string)=>void; onNavigate:(url:string)=>void;
};

function Question({question, solved, onSolve, onMiss}: {
  question:Choice; solved:boolean; onSolve:()=>void; onMiss:()=>void;
}) {
  const [wrong,setWrong]=useState(-1);
  const [prompt,choices,key,why,hint]=question;
  return <div className="space-y-3">
    <p className="book-prose font-semibold"><Text s={prompt}/></p>
    <div className="flex gap-2 flex-wrap">
      {choices.map((c,i)=><button type="button" key={i} disabled={solved}
        className={`c3-choice ${solved ? i===key?'c3-yes':'c3-dim':wrong===i?'c3-no':''}`}
        onClick={()=>{if(i===key) onSolve(); else {setWrong(i);onMiss();}}}>
        {solved && i===key && <Check size={17} className="inline mr-1"/>}<Text s={c}/>
      </button>)}
    </div>
    {wrong>=0 && !solved && <p className="text-base leading-relaxed text-amber-900" role="status"><Text s={hint}/></p>}
    <SubReveal visible={solved} className="book-prose"><Text s={why}/></SubReveal>
  </div>;
}

const count=(ex:Exercise)=>ex[3]?2:1;
function Work({exercise,complete,teacher,advance,missed}:{
  exercise:Exercise;complete:number;teacher:boolean;advance:(n:number)=>void;missed:()=>void;
}) {
  const [,first,solution,second]=exercise;
  const blanks=second?[first,second]:[first];
  const [retry,setRetry]=useState<number|null>(null);
  return <div className="space-y-2.5">
    {blanks.map(([prompt,n,hint],i)=>
      <SubReveal key={i} visible={teacher||complete>=i} pause={i?420:0} className="flex items-center gap-2 flex-wrap">
        <span><Text s={prompt}/></span>
        <InlineMathPad answers={[String(n)]} display={<Tex math={String(n)}/>} solved={teacher||complete>i}
          onSolved={()=>advance(i+1)} onWrong={()=>{setRetry(i);missed();}}/>
        {retry===i && complete===i && !teacher && <p role="status" className="basis-full text-base leading-relaxed text-amber-900">
          <Text s={hint}/>
        </p>}
      </SubReveal>
    )}
    <SubReveal visible={teacher||complete===blanks.length} className="c3-solution"><Text s={solution}/></SubReveal>
  </div>;
}

function Guide({data,meta}:{data:MicroLesson;meta:BookLessonMeta}) {
  return <details className="c3-notes" open>
    <summary>授課提示與檢核標準</summary>
    <p><b>學習目標　</b>{meta.summary}</p>
    <p><b>先備知識　</b>回顧 {data.prior}　{sequence.find(i=>i.code===data.prior)?.title}</p>
    <p><b>課堂追問　</b><Text s={data.teaching}/></p>
    <p><b>獨立檢核　</b><Text s={data.rubric}/></p>
    <p>全展顯示解答，操作不寫入學生進度。請先讓學生說理由，再展示解法。</p>
  </details>;
}

export default function GuidedLesson({chapter,lesson,onNavigate,onBack,onSelectLesson}:Props) {
  const code=lesson.code;
  const extra=useContext(LessonKit)?.lessons[code];
  const data=extra??content[code];
  // Keep prior-lesson references global, but never continue from A into B.
  const track=sequence.filter(item=>item.grade===chapter.grade);
  const idx=track.findIndex(item=>item.code===code);
  const next=track[idx+1], prev=track[idx-1];
  const prior=sequence.find(item=>item.code===data.prior);
  const {st,setSt,teacherExpand:all,toggleTeacher,revision,resetSession}=
    useLessonSession('visual-aids-book-v1:'+chapter.slug+'-'+lesson.id,initial);
  const [sound,setSound]=useState(false);
  const [demos,setDemos]=useState([0,0]);
  const audio=useRef<AudioContext|null>(null);
  useEffect(()=>()=>{void audio.current?.close();},[]);
  const tone=(ok=true)=>{
    if (!sound || !window.AudioContext) return;
    try {
      const ctx=audio.current??=new AudioContext();
      if(ctx.state==='suspended') void ctx.resume();
      const oscillator=ctx.createOscillator(), gain=ctx.createGain();
      oscillator.frequency.value=ok?660:260;
      oscillator.connect(gain);gain.connect(ctx.destination);
      gain.gain.setValueAtTime(0.045,ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001,ctx.currentTime+0.18);
      oscillator.start();oscillator.stop(ctx.currentTime+0.19);
    } catch { /* Silent reading works on browsers without audio permission. */ }
  };
  const mark=(patch:Partial<typeof initial>)=>{
    tone();
    setSt(s=>({...s,...patch}));
  };
  const miss=()=>tone(false);
  const v=st.variant;
  const practice=data.practice[v];
  const completed=st.attempts.map((n,i)=>n===count(data.practice[i]));
  const passed=completed.some(Boolean);
  const exampleDone=st.worked===count(data.example);
  const instruction=(extra?.check??investigations[code])[1];
  const [question,options,key,focus]=data.predict;
  const needsDemo=st.prediction && (!st.observed||!st.investigated);
  const currentStep=st.observed?1:0;
  const hint=!st.prediction?focus:!st.observed?data.task:!st.investigated?instruction:
    !st.reasoned?data.probe[4]:!st.applying?'先用自己的話說出剛才的規律，再拿一道新題試試。':
    !exampleDone?(st.worked?data.example[3]!:data.example[1])[2]:
    !completed[v]?(st.attempts[v]?practice[3]!:practice[1])[2]:
    !st.finished?data.transfer[4]:'回到前面的圖改變一個條件。試著解釋，哪些結論仍然成立？';
  return <TextbookLayout chapter={chapter} lesson={lesson} progress={guidedProgress(data,st,instruction)}
    teacherExpand={all} soundOn={sound} onToggleSound={()=>setSound(!sound)}
    onToggleTeacherExpand={toggleTeacher}
    onReset={()=>{resetSession();setDemos([0,0]);window.scrollTo(0,0);}}
    onBack={onBack} onSelectLesson={onSelectLesson}>
    <div className="c3 space-y-8" key={revision+':'+all}>
      {lesson.extension && <p className="text-sm text-indigo-800 font-medium">延伸選讀　·　從高一的二元一次不等式走向線性規劃</p>}
      {all && <Guide data={data} meta={lesson}/>}
      <StepReveal id="exploration" visible>
        <EditorialRow prose={<>
          <p className="book-prose"><Text s={data.intro}/></p>
          <div data-predict>{chapter.grade==='12乙' && st.prediction && !st.observed && !all
            ? <div className="rounded-xl bg-indigo-50 p-4 text-indigo-950" role="status">
                <Text s={question}/><p className="mt-2 font-semibold">你的預測　{options[Number(st.prediction)-1]}</p>
                <p className="mt-1 text-sm">用圖 1 檢查這個想法。</p>
              </div>
            : <PredictCard prompt={<Text s={question}/>} pickedId={all?String(key+1):st.prediction||null}
            options={options.map((label,i)=>({id:String(i+1),correct:i===key,label,feedback:focus}))}
            onPick={o=>mark({prediction:o.id})}/>}</div>
        </>} figure={<Lab code={code} lesson={data} active={!!st.prediction||all} done={st.observed||all}
          onGoal={()=>mark({observed:true})} demo={demos[0]}/>}/>
        <SubReveal visible={st.observed||all} className="max-w-[740px]">
          <p className="book-prose"><Text s={data.observe}/></p>
        </SubReveal>
      </StepReveal>

      <StepReveal id="investigation" visible={st.observed||all} pause={1300}>
        <div className="c3-investigation">
          <h2 className="c3-heading"><Text s={data.variation[0]}/></h2>
          <Lab variant code={code} lesson={data} active done={st.investigated||all}
          onGoal={()=>mark({investigated:true})} demo={demos[1]} answered={st.reasoned||all}/>
          <SubReveal visible={st.investigated||all} className="c3-probe">
            <Question question={data.probe} solved={st.reasoned||all}
              onSolve={()=>mark({reasoned:true})} onMiss={()=>tone(false)}/>
          </SubReveal>
        </div>
      </StepReveal>

      <StepReveal id="reason" visible={st.reasoned||all} pause={1100}>
        <div className="max-w-[760px] space-y-4">
          <p className="c3-rule book-prose"><Text s={data.rule}/></p>
          <p className="book-prose"><Text s={data.proof[0]}/></p>
          {data.proof.length>1 && <details open={all || st.finished} className="c3-notes">
            <summary>再看一步推導與特殊情況</summary>
            {data.proof.slice(1).map((p,i)=><p key={i}><Text s={p}/></p>)}
          </details>}
          {code==='3-4.1' && <RootComparison/>}
          {code.startsWith('2-') && <PowerKeys/>}
          {!st.applying&&!all&&<ContinueButton label={code==='1-1.1'?'試著找出落點':'換一題，試著列式'} onClick={()=>setSt(s=>({...s,applying:true}))}/>}
        </div>
      </StepReveal>

      <StepReveal id="apply" visible={st.applying||all}>
        <ExampleCard num={1} problem={<Text s={data.example[0]}/>} figureBeforeSolution={code==='1-1.1'}
          solution={<Work teacher={all} exercise={data.example} complete={st.worked}
            advance={worked=>mark({worked})} missed={miss}/>}
          figure={<Sketch code={code} panel="example" solved={exampleDone||all}/>}/>
        <PracticeCard num={1} title="自己試一次" ready={exampleDone} solved={completed[v]||all}
          swapLabel={`換一題 · ${v+1}/3`}
          onSwap={()=>setSt(s=>({...s,variant:(s.variant+1)%3}))}>
          <div key={v} className="space-y-3 text-[17px] leading-loose">
            <p><Text s={practice[0]}/></p>
            <Work teacher={all} exercise={practice} complete={st.attempts[v]}
              advance={n=>mark({attempts:st.attempts.map((p,i)=>v===i?n:p)})} missed={miss}/>
          </div>
          {(all||completed.some((c,i)=>c&&i!==v)) && <details className="c3-notes">
            <summary>{all?'其餘兩題與解法':'回看已完成的變題'}</summary>
            {data.practice.map((item,i)=>i!==v&&(all||completed[i])&&<div key={i}>
              <p><Text s={item[0]}/></p>
              <Work teacher exercise={item} complete={count(item)} advance={()=>{}} missed={miss}/>
            </div>)}
          </details>}
        </PracticeCard>
      </StepReveal>

      <StepReveal id="transfer" visible={passed||all} pause={1200}>
        <h2 className="c3-heading">{finales[code]?finales[code]+'整合任務':'換個條件，還成立嗎？'}</h2>
        <div className="max-w-[740px]">
          <p className="mb-3 text-sm text-stone-600">先在紙上寫下理由，再選答案。</p>
          <Question question={data.transfer} solved={st.finished||all} onSolve={()=>mark({finished:true})}
            onMiss={()=>{tone(false);setSt(s=>({...s,retried:true}));}}/>
        </div>
        <SubReveal visible={st.finished||all} pause={750}>
          <EditorialRow figurePosition="left" figure={<Sketch code={code} panel="transfer" solved/>}
            prose={<>
              <h3 className="text-lg font-bold text-teal-800">{st.retried&&!all?'修正後，再說明一次':'核對你的理由'}</h3>
              <p className="book-prose"><Text s={data.rubric}/></p>
              {prior && <a className="c3-link" href={prior.url}>回顧 {prior.code}　{prior.title}</a>}
            </>}/>
          {['4-4.4','Ⅱ·4-3.3','ⅢA·3-3.2','ⅢB·3-2.2','ⅣA·4-3.3','ⅣB·2-2.3','甲上·3-4.2','甲下·3-4.2','乙上·3-4.2','乙下·3-3.3'].includes(code) && <VolumeReview current={code} finished={st.finished && !all}/>}
          {code==='Ⅱ·4-3.3' && <nav aria-label="選讀第三冊" className="mt-8 border-t border-stone-200 pt-5">
            <h2 className="c3-heading">接讀第三冊 · 三角函數</h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {thirdVolumeStarts.map(start=><a key={start.code} href={start.url}
                className="rounded-xl bg-indigo-50 p-4 text-indigo-950 hover:bg-indigo-100">
                <span className="block text-sm text-indigo-700 font-semibold">數學 {start.grade.slice(-1)}</span>
                <span className="mt-1 flex items-center justify-between font-bold">{start.title}<ArrowRight size={16}/></span>
              </a>)}
            </div>
          </nav>}
          <nav aria-label="前後課" className="mt-6 pt-6 border-t border-stone-300/60 flex flex-wrap justify-between gap-4">
            {prev && <button className="c3-link" onClick={()=>onNavigate(prev.url)}><ChevronLeft size={16}/>回顧 {prev.code}</button>}
            {code==='3-2.2' && <a className="c3-link" href="#/book/circle-equations/1">先讀 3-3.1 圓方程式</a>}
            {['ⅣA·4-3.3','ⅣB·2-2.3'].includes(code) && <>
              <a className="c3-link" href="#/book/sequence-limits-ma/1">選讀　選修數學甲上</a>
              <a className="c3-link" href="#/book/geometric-sums-mb/1">選讀　選修數學乙上</a>
            </>}
            {lesson.relatedAidSlugs?.map(slug=><button key={slug} className="c3-link" onClick={()=>onNavigate('#/aid/'+slug)}>延伸實驗 · {AIDS.find(a=>a.slug===slug)?.title}</button>)}
            <button className="c3-next" onClick={()=>next?onNavigate(next.url):onBack()}>
              {next?(next.code==='3-2.3'?'延伸　':next.code==='Ⅱ·1-1.1'?'第二冊　':code.startsWith('Ⅲ')&&next.code.startsWith('Ⅳ')?'第四冊　':'')+next.code+'　'+next.title:'回到課本目錄'}<ArrowRight size={16}/>
            </button>
          </nav>
        </SubReveal>
      </StepReveal>
    </div>
    {!all && <BearTutor toast={null} activeHelp={{hint,
      demoLabel:'示範圖中的這一步',onDemo:needsDemo?()=>setDemos(d=>d.map((n,i)=>i===currentStep?n+1:n)):undefined
    }}/>}
  </TextbookLayout>;
}
