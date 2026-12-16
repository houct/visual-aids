import { useContext, useEffect, useRef, useState } from 'react';
import { LessonKit } from '../foundations/LessonKit';
import { VolumeReview } from '../components/VolumeReview';
import { ArrowRight, Check, ChevronLeft } from 'lucide-react';
import { BOOK_CHAPTERS, type BookChapterMeta, type BookLessonMeta } from '../../data/books';
import { readings, readingUrl } from '../../data/readings';
import { TextbookLayout, StepReveal, SubReveal, EditorialRow, ContinueButton } from '../components/TextbookLayout';
import { Depth } from '../depth/Depth';
import { Reasoning } from '../review/Reasoning';
import { useLessonSession } from '../components/useLessonSession';
import { guidedProgress } from '../progress';
import { checkpoints, type Checkpoint } from '../checkpoints';
import { PredictCard } from '../components/Interactions';
import { BearTutor } from '../components/BearTutor';
import { ExampleCard, PracticeCard } from '../components/LessonBlocks';
import { InlineMathPad } from '../components/InlineMathPad';
import { Tex } from '../components/MathFormula';
import { linear } from './linear';
import { circles } from './circles';
import { relations } from './relations';
import { blanksOf, type Choice, type Exercise, type MicroLesson } from './types';
import { DecimalLab, DecimalComparison, DecimalExample, Nines } from '../foundations/DecimalLesson';
import { DiagonalLab, type Observations } from '../foundations/DiagonalLab';
import { BoundsWork, DisplayBoard, RealNumbers, RootExample } from '../foundations/DiagonalWork';
import { StationLab } from '../foundations/StationLab';
import { IntervalLab } from '../foundations/IntervalLab';
import { BoltExample, HalfOpen, IntervalRule, IntervalWork } from '../foundations/IntervalWork';
import { DistanceRule, EqualTowers, StationExample, StationWork } from '../foundations/StationWork';
import { RootComparison } from './RootComparison';
import { Lab, Sketch, investigations } from './Lab';
import { Text } from './Text';
import { foundations } from '../foundations/content';
import { PowerKeys } from '../foundations/PowerKeys';
import { AIDS } from '../../data/aids';
import './chapter.css';

const content:Record<string, MicroLesson>={...foundations,...linear,...circles,...relations};
const sequence = BOOK_CHAPTERS.filter(ch=>ch.status==='live').flatMap(ch => (ch.lessons ?? []).filter(l=>l.status==='live').map(l=>({
  url:'#/book/'+ch.slug+'/'+l.id, title:l.title, code:l.code, grade:ch.grade,
})));
const thirdVolumeStarts=['11A','11B'].flatMap(grade=>sequence.filter(l=>l.grade===grade).slice(0,1));
const initial={
  prediction:'', observed:false, investigated:false, reasoned:false, applying:false,
  worked:0, variant:0, attempts:[0,0,0], finished:false, retried:false,
};
type ReadingState=typeof initial & {
  mainDiagram?:number[];
  secondDiagram?:number[];
  experiment?:number;
  previewExperiment?:number;
  investigationValue?:number;
  previewValue?:number;
  evidence?:boolean; legacyPractice?:boolean; wholeFractions?:boolean; pairedBounds?:boolean; rootTicks?:Observations;
  pairedSolutions?:boolean; firstStop?:number;
  fullIntervals?:boolean; firstLimit?:number; visited?:number[];
};
function upgradeIntervals(saved:ReadingState):ReadingState {
  const s={...initial,...saved};
  if(s.fullIntervals)return s;
  // Keep access earned with the old scaled lengths and integer counts.
  return {...s,fullIntervals:true,worked:s.worked===2?3:s.worked,
    legacyPractice:s.attempts.some(Boolean),attempts:[0,0,0],variant:0};
}
function upgradeStation(saved:ReadingState):ReadingState {
  const s={...initial,...saved};
  if(s.pairedSolutions)return s;
  // The old worked example gave the center. Keep prior solutions and access to the check.
  return {...s,pairedSolutions:true,worked:s.worked?s.worked+1:0,
    legacyPractice:s.attempts.some(Boolean),attempts:[0,s.attempts[1],s.attempts[2]]};
}
// The old 1-1.3 recorded numerator and denominator separately. Only a complete
// pair counts as a fraction. Retain access to practice for returning readers.
function upgradeFractions(saved:typeof initial & {wholeFractions?:boolean}) {
  const s={...initial,...saved};
  if(s.wholeFractions) return s;
  return {...s,wholeFractions:true,worked:s.worked===2?3:s.worked,
    attempts:s.attempts.map(n=>n===2?1:0)};
}
// The old first exercise unlocked the check after a single lower bound.
// Keep that access. The last optional practice now asks about a different root.
function upgradeBounds(saved:ReadingState) {
  const s={...initial,...saved};
  if(s.pairedBounds) return s;
  return {...s,pairedBounds:true,legacyPractice:s.attempts.some(Boolean),attempts:[s.attempts[0]?1:0,s.attempts[1],0]};
}
type Props={
  chapter:BookChapterMeta; lesson:BookLessonMeta; onBack:()=>void;
  onSelectLesson:(id:string)=>void; onNavigate:(url:string)=>void;
};

function Evidence({item,done,accept,miss}:{item:Checkpoint;done:boolean;accept:()=>void;miss:()=>void}) {
  const [,question,value,hint,reason,fraction]=item;
  const [retry,setRetry]=useState(false);
  return <div className="my-4 border-l-2 border-indigo-300 pl-4 space-y-2" data-evidence>
    <p className="book-prose">{question}</p>
    <InlineMathPad answers={[String(value)]} solved={done} allowReveal={false}
      numberCheck={{label:'填入數值',check:n=>n!==null&&Math.abs(n-value)<1e-9?null:hint}}
      display={<Tex math={fraction?fraction.replace(/^(\d+)\/(\d+)$/,'\\frac{$1}{$2}'):String(value)}/>}
      onSolved={accept} onWrong={()=>{setRetry(true);miss();}}/>
    {retry&&!done&&<p role="status" className="text-base text-amber-900">{hint}</p>}
    {done&&<p className="book-prose"><Text s={reason}/></p>}
  </div>;
}

function Question({question, solved, onSolve, onMiss, evidence}: {
  question:Choice; solved:boolean; onSolve:()=>void; onMiss:()=>void;
  evidence?:{item:Checkpoint;done:boolean;accept:()=>void};
}) {
  const [wrong,setWrong]=useState(-1);
  const [prompt,choices,key,why,hint,hintsByOption]=question;
  return <div className="space-y-3">
    <p className="book-prose font-semibold"><Text s={prompt}/></p>
    {evidence&&<Evidence {...evidence} miss={onMiss}/>}
    {(!evidence||evidence.done)&&<div className="flex gap-2 flex-wrap">
      {choices.map((c,i)=><button type="button" key={i} disabled={solved}
        className={`c3-choice ${solved ? i===key?'c3-yes':'c3-dim':wrong===i?'c3-no':''}`}
        onClick={()=>{if(i===key) onSolve(); else {setWrong(i);onMiss();}}}>
        {solved && i===key && <Check size={17} className="inline mr-1"/>}<Text s={c}/>
      </button>)}
    </div>}
    {wrong>=0 && !solved && <p className="text-base leading-relaxed text-amber-900" role="status"><Text s={hintsByOption?.[wrong]??hint}/></p>}
    <SubReveal visible={solved} className="book-prose"><Text s={why}/></SubReveal>
  </div>;
}

const count=(ex:Exercise)=>blanksOf(ex).length;
function Work({exercise,complete,teacher,advance,missed}:{
  exercise:Exercise;complete:number;teacher:boolean;advance:(n:number)=>void;missed:()=>void;
}) {
  const solution=exercise[2];
  const blanks=blanksOf(exercise);
  const [retry,setRetry]=useState<{index:number;message:string}|null>(null);
  const bounds=exercise[1][3];
  if(bounds) return <BoundsWork {...{bounds,exercise,complete,teacher,advance,missed}}/>;
  return <div className="space-y-2.5">
    {blanks.map(([prompt,n,hint],i)=>
      <SubReveal key={i} visible={teacher||complete>=i} pause={i?420:0} className="flex items-center gap-2 flex-wrap">
        <span><Text s={prompt}/></span>
        <InlineMathPad answers={[String(n)]} fractionHint={typeof n==='string'?hint:undefined}
          display={<Tex math={typeof n==='string'?n.replace(/^(\d+)\/(\d+)$/,'\\frac{$1}{$2}'):String(n)}/>} solved={teacher||complete>i}
          onSolved={()=>advance(i+1)} onWrong={message=>{setRetry({index:i,message:message??hint});missed();}}/>
        {typeof n==='string' && i>0 && complete===i && !teacher && retry?.index!==i &&
          <p className="basis-full text-sm text-stone-600">先輸入分子，按分數鍵或 /，再輸入分母，最後按確認。</p>}
        {retry?.index===i && complete===i && !teacher && <p role="status" className="basis-full text-base leading-relaxed text-amber-900">
          <Text s={retry.message}/>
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
  const fractions=code==='1-1.3';
  const diagonal=code==='1-1.4';
  const station=code==='1-2.1';
  const interval=code==='1-2.2';
  const Exploration=fractions?DecimalLab:diagonal?DiagonalLab:station?StationLab:interval?IntervalLab:Lab;
  const Worksheet=station?StationWork:interval?IntervalWork:Work;
  const extra=useContext(LessonKit)?.lessons[code];
  const data=extra??content[code];
  // Keep prior-lesson references global, but never continue from A into B.
  const track=sequence.filter(item=>item.grade===chapter.grade);
  const idx=track.findIndex(item=>item.code===code);
  const next=track[idx+1], prev=track[idx-1];
  const prior=sequence.find(item=>item.code===data.prior);
  const {st,setSt,teacherExpand:all,toggleTeacher,revision,resetSession}=
    useLessonSession<ReadingState>('visual-aids-book-v1:'+chapter.slug+'-'+lesson.id,
      fractions?{...initial,wholeFractions:true}:diagonal?{...initial,pairedBounds:true}:station?{...initial,pairedSolutions:true}:interval?{...initial,fullIntervals:true}:initial,
      fractions?upgradeFractions:diagonal?upgradeBounds:station?upgradeStation:interval?upgradeIntervals:undefined);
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
  const completed=st.attempts.map((n,i)=>n>=count(data.practice[i]));
  const passed=st.finished||st.legacyPractice||completed.some(Boolean);
  const exampleDone=st.worked>=count(data.example);
  const instruction=(extra?.check??investigations[code])[1];
  const [question,options,key,focus]=data.predict;
  const checkpoint=checkpoints[code];
  const evidenceDone=!!st.evidence||st.finished;
  const needsDemo=st.prediction && (!st.observed||!st.investigated);
  const currentStep=st.observed?1:0;
  const hint=!st.prediction?'先想想有哪些已知條件。選一個你認為可能的結果，再用圖來驗證。':!st.observed?data.task:!st.investigated?instruction:
    !st.reasoned?data.probe[4]:!st.applying?'先用自己的話說出剛才的規律，再拿一道新題試試。':
    !exampleDone?blanksOf(data.example)[st.worked][2]:
    !passed&&!completed[v]?blanksOf(practice)[st.attempts[v]][2]:
    checkpoint&&!evidenceDone?checkpoint[3]:!st.finished?data.transfer[4]:'回到前面的圖改變一個條件。試著解釋，哪些結論仍然成立？';
  return <TextbookLayout chapter={chapter} lesson={lesson} progress={guidedProgress(data,st,instruction,checkpoint)}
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
            reveal={st.observed||all}
            options={options.map((label,i)=>({id:String(i+1),correct:i===key,label,feedback:focus}))}
            onPick={o=>setSt(s=>({...s,prediction:o.id}))}/>}</div>
        </>} figure={<Exploration code={code} lesson={data} active={!!st.prediction||all} done={st.observed||all}
          {...(diagonal?{records:st.rootTicks,onRecord:(rootTicks:Observations)=>setSt(s=>({...s,rootTicks}))}:{})}
          {...(station?{firstStop:st.firstStop,saveStop:(firstStop:number)=>setSt(s=>({...s,firstStop}))}:{})}
          {...(interval?{firstLimit:st.firstLimit,saveLimit:(firstLimit:number)=>setSt(s=>({...s,firstLimit}))}:{})}
          snapshot={all?undefined:st.mainDiagram} saveDiagram={mainDiagram=>setSt(s=>({...s,mainDiagram}))}
          onGoal={()=>mark({observed:true})} demo={demos[0]}/>}/>
        <SubReveal visible={st.observed||all} className="max-w-[740px]">
          <p className="book-prose"><Text s={data.observe}/></p>
        </SubReveal>
      </StepReveal>

      <StepReveal id="investigation" visible={st.observed||all} pause={1300}>
        <div className="c3-investigation">
          <h2 className="c3-heading"><Text s={data.variation[0]}/></h2>
          <Exploration variant code={code} lesson={data} active done={st.investigated||all}
          {...(interval?{visited:st.visited,saveVisits:(visited:number[])=>setSt(s=>({...s,visited}))}:{})}
          snapshot={all?undefined:st.secondDiagram} saveDiagram={secondDiagram=>setSt(s=>({...s,secondDiagram}))}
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
          {diagonal && <RealNumbers/>}
          {station && <DistanceRule/>}
          {interval && <IntervalRule/>}
          <p className="book-prose"><Text s={data.proof[0]}/></p>
          <Reasoning code={code} teacher={all} value={all?st.previewExperiment:st.experiment}
            change={value=>setSt(s=>all?{...s,previewExperiment:value}:{...s,experiment:value})}/>
          <Depth code={code} preview={all} answer={all?st.previewValue:st.investigationValue}
            choose={n=>setSt(s=>all?{...s,previewValue:n}:{...s,investigationValue:n})}/>
          {data.conclusion&&<p className="book-prose"><Text s={data.conclusion}/></p>}
          {diagonal?<details open={all} className="c3-notes root-proof">
            <summary>選讀反證法　為什麼 √2 無法寫成分數？</summary>
            <ol>{data.proof.slice(1).map(p=><li key={p}><Text s={p}/></li>)}</ol>
          </details>:data.proof.length>1 && <details open={all || st.finished} className="c3-notes">
            <summary>{fractions?'對照純循環與混循環的分母':'再看一步推導與特殊情況'}</summary>
            {fractions && <DecimalComparison/>}
            {data.proof.slice(1).map((p,i)=><p key={i}><Text s={p}/></p>)}
          </details>}
          {code==='3-4.1' && <RootComparison/>}
          {code.startsWith('2-') && <PowerKeys/>}
          {!st.applying&&!all&&<ContinueButton label={code==='1-1.1'?'試著找出落點':diagonal?'試著找出上下界':station?'試著找出兩個解':interval?'試著寫出完整區間':'換一題，試著列式'} onClick={()=>setSt(s=>({...s,applying:true}))}/>}
        </div>
      </StepReveal>

      <StepReveal id="apply" visible={st.applying||all}>
        <ExampleCard num={1} problem={<Text s={data.example[0]}/>} figureBeforeSolution={code==='1-1.1'||code==='1-1.2'||fractions||diagonal||station||interval}
          solution={<Worksheet teacher={all} exercise={data.example} complete={st.worked}
            advance={worked=>mark({worked})} missed={miss}/>}
          figure={interval?<BoltExample step={all?3:st.worked}/>:station?<StationExample step={all?3:st.worked}/>:fractions?<DecimalExample step={all?3:st.worked}/>:diagonal?<RootExample step={all?2:st.worked}/>:<Sketch code={code} panel="example" solved={exampleDone||all}/>}/>
        <PracticeCard num={1} title="自己試一次" ready={exampleDone} solved={completed[v]||all}
          swapLabel={`換一題 · ${v+1}/3`}
          onSwap={()=>setSt(s=>({...s,variant:(s.variant+1)%3}))}>
          {st.legacyPractice&&!completed.some(Boolean)&&!all&&
            <p className="mb-3 text-sm text-stone-600">保留了舊版的練習進度。新版增加了作答步驟，可以在這裡重練。</p>}
          <div key={v} className="space-y-3 text-[17px] leading-loose">
            <p><Text s={practice[0]}/></p>
            <Worksheet teacher={all} exercise={practice} complete={st.attempts[v]}
              advance={n=>mark({attempts:st.attempts.map((p,i)=>v===i?n:p)})} missed={miss}/>
          </div>
          {(all||completed.some((c,i)=>c&&i!==v)) && <details className="c3-notes">
            <summary>{all?'其餘兩題與解法':'回看已完成的變題'}</summary>
            {data.practice.map((item,i)=>i!==v&&(all||completed[i])&&<div key={i}>
              <p><Text s={item[0]}/></p>
              <Worksheet teacher exercise={item} complete={count(item)} advance={()=>{}} missed={miss}/>
            </div>)}
          </details>}
        </PracticeCard>
      </StepReveal>

      <StepReveal id="transfer" visible={passed||all} pause={1200}>
        <h2 className="c3-heading">{checkpoint?checkpoint[0]+'整合任務':'換個條件，還成立嗎？'}</h2>
        <div className="max-w-[740px]">
          <p className="mb-3 text-sm text-stone-600">先在紙上寫下理由，再選答案。進度記錄閱讀與作答，請在答後核對推理。</p>
          <Question question={data.transfer} evidence={checkpoint?{item:checkpoint,done:evidenceDone||all,
            accept:()=>{tone();setSt(s=>({...s,evidence:true}));}}:undefined} solved={st.finished||all} onSolve={()=>mark({finished:true})}
            onMiss={()=>{tone(false);setSt(s=>({...s,retried:true}));}}/>
        </div>
        <SubReveal visible={st.finished||all} pause={750}>
          <EditorialRow figurePosition="left" figure={interval?<HalfOpen/>:station?<EqualTowers/>:fractions?<Nines/>:diagonal?<DisplayBoard/>:<Sketch code={code} panel="transfer" solved/>}
            prose={<>
              <h3 className="text-lg font-bold text-teal-800">{st.retried&&!all?'修正後，再說明一次':'核對你的理由'}</h3>
              <p className="book-prose"><Text s={data.rubric}/></p>
              {interval&&<p className="book-prose">知道兩端的位置，就能找出正中央。下一課換成一段步道，從起點走完全程的四分之一，會落在哪裡？</p>}
              {station&&<p className="book-prose">回到車站。離站「恰好 3 公里」可以寫成 <Tex math="|x-2|=3"/>。如果改成「不超過 3 公里」，也就是 <Tex math="|x-2|\le 3"/>，還是只有兩個位置嗎？下一課再來驗證。</p>}
              {diagonal && <p className="book-prose">從數線上的刻度，到能寫成分數的循環小數，再到無法寫成分數的 <Tex math="\sqrt2"/>，每一個實數都有確切的位置。下一節，從兩個點之間的距離認識絕對值。</p>}
              {fractions && <p className="book-prose">有理數都能寫成有限小數或循環小數。那麼，數線上有沒有一個點，無法用分數表示？下一課從正方形的對角線找答案。</p>}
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
          {readings.filter(item=>item.lessons.some(key=>key===code)).map(item=>
            <a key={item.slug} className="c3-link mt-5" href={readingUrl(item)}>{item.series} · {item.title}<ArrowRight size={16}/></a>)}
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
