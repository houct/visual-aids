/// <reference types="vite/client" />
import { lazy, Suspense, type ComponentType, useContext, useEffect, useRef, useState, type ContextType } from 'react';
import { LessonKit } from '../foundations/LessonKit';
import { RotateCcw } from 'lucide-react';
import { FigureLayer, cue, useFigureEntrance } from '../components/FigureCues';
import { linearArt } from './LinearArt';
import { circleArt } from './CircleArt';
import { relationArt } from './RelationArt';
import type { MicroLesson } from './types';
import { fmt, type Panel } from './drawing';
import { Text } from './Text';
import { useSmartSilkScroll } from '../components/TextbookLayout';
import { foundations } from '../foundations/content';
import { landingDiagram, numberArt, Thousandths } from '../foundations/NumberArt';
import { divisionStepAt, elevenths, zeroGaps } from '../foundations/DecimalArt';
import { expressionArt } from '../foundations/ExpressionArt';
import { powerArt } from '../foundations/PowerArt';
import { pathDiagram } from '../foundations/visuals';

function art(code:string, panel:Panel, value:number, show:boolean, kit:ContextType<typeof LessonKit>, mode=0, answered=false) {
  const [unit,id] = code.split('.');
  const lesson=kit?.lessons[code]??foundations[code];
  if (lesson) {
    if (code==='1-1.1' && panel==='example') return landingDiagram(value===1);
    if (code==='1-1.2' && panel==='example') return elevenths(value===1);
    if (code==='1-1.2' && panel==='transfer') return zeroGaps(value===1);
    if (panel==='example' || panel==='transfer') {
      return pathDiagram(panel==='example'?lesson.examplePath:lesson.transferPath, value===1);
    }
    if (kit) return kit.draw(code,value,panel==='variant',show,mode);
    const render=unit.startsWith('2-') ? powerArt : ['1-1','1-2'].includes(unit) ? numberArt : expressionArt;
    return render(code,Math.round(value),panel==='variant',show,answered);
  }
  const draw = unit==='3-2' ? linearArt : unit==='3-3' ? circleArt : relationArt;
  return draw(id, panel, value, show);
}

// The number here is the value whose consequences the text investigates, never the student's answer.
export const investigations: Record<string,[number,string]> = {
  ...Object.fromEntries(Object.entries(foundations).map(([code,data])=>[code,data.check])),
  '3-2.1': [3,'把滑桿依序移到第二式、第三式，看實線在哪一步消失。'],
  '3-2.2': [3,'把三張透明紙都疊上去，找出最上面的水平邊。'],
  '3-2.3': [1,'調整紅花的分數，直到等值線和可行域的一條斜邊貼合。再比較兩個端點的得分。'],
  '3-2.4': [3,'滑到最右一欄，比較各欄所能得到的最高利潤。'],
  '3-3.1': [4,'向外移到距離 4。途中會跨過哪一個值？'],
  '3-3.2': [1,'拼到步驟 1 先停一下，看看空缺的兩條邊。'],
  '3-3.3': [4,'把高度移到 4。小正方形的面積會怎樣？'],
  '3-3.4': [0,'讓第三點高度回到 0，留意兩條中垂線。'],
  '3-4.1': [90,'把方向轉到 90°，沿線找兩個出口。'],
  '3-4.2': [1,'把橋翻到下方，對照兩個位置。'],
  '3-4.3': [30,'把直尺偏轉 30°。原來的切點還在，第二個交點在哪裡？'],
  '3-4.4': [-1,'把直線從右側移到左側，找到左邊相切的位置。'],
  '3-4.5': [2,'把高度降到 2，看哪個切點沒有移動。'],
  '3-4.6': [2,'把路移到 x = 2。最近的位置還在水平直徑上嗎？'],
};

const moves:Record<string,(x:number,y:number)=>number>={
  '1-1.1': x=>(x-40)/36,
  '1-1.2': divisionStepAt,
  '1-2.3': x=>(x-40)/90,
  '3-2.1': (_,y)=>(144-y)/33,
  '3-2.2': x=>(x-88)/35,
  '3-2.3': (x,y)=>(2*(x-90)+257-y)/35,
  '3-3.1': (x,y)=>(Math.atan2(151-y,x-208)*180/Math.PI+360)%360,
  '3-3.3': (x,y)=>Math.atan2(Math.abs(150-y),x-220)*180/Math.PI,
  '3-3.4': (_,y)=>(211-y)/21,
  '3-4.1': x=>(x-215)/34,
  '3-4.2': (_,y)=>(150-y)/24,
  '3-4.3': (x,y)=>(Math.atan2(150-y,x-211)*180/Math.PI+360)%360,
  '3-4.4': (x,y)=>(3*(x-220)+4*(150-y))/41,
  '3-4.5': x=>(x-163)/32,
  '3-4.6': x=>(x-166)/23,
  '4-1.4': x=>(x-40)/40-4,
  '4-2.1': x=>(x-40)/60,
  '4-2.2': x=>(x-40)/36,
  '4-3.1': x=>Math.abs((x-220)/45),
  '4-4.1': x=>(x-40)/60,
  '4-4.2': x=>(x-40)/36-4,
  '4-4.3': x=>(x-220)/45,
  '4-4.4': x=>(x-206)/21,
};

export interface LabProps {
  snapshot?:number[];
  saveDiagram?:(current:number[])=>void;
  code:string;
  lesson:MicroLesson;
  variant?:boolean;
  active:boolean;
  done:boolean;
  answered?:boolean;
  onGoal:()=>void;
  demo:number;
}

// A custom figure takes the place of the original panel, with the same reading milestones.
const panels=Object.fromEntries(Object.entries(import.meta.glob<{default:ComponentType<LabProps>}>('../story/scenes/*.tsx'))
  .map(([file,load])=>[file.slice(file.lastIndexOf('/')+1,-4),lazy(load)]));
export function Lab(props:LabProps) {
  const Scene=panels[props.code];
  return Scene?<Suspense fallback={<p aria-busy="true">準備圖解…</p>}><Scene {...props}/></Suspense>:<StandardLab {...props}/>;
}

export function StandardLab({ code,lesson,variant=false,active,done,answered,onGoal,demo }:LabProps) {
  const [parameter,min,max,from,to,destination,increment=1]=lesson.motion;
  const [,name,lo,hi,initial,step=1]=lesson.variation;
  const puzzle=variant && code==='3-3.2';
  const kit=useContext(LessonKit);
  const [mode,setMode]=useState(0);
  const Control=kit?.controls?.[code];
  const [check,task]=kit?.lessons[code].check??investigations[code];
  const [low,high,unit,start,end,goal]=variant?[lo,hi,step,initial,initial,check]:[min,max,increment,from,to,destination];
  const home=puzzle && answered ? 2 : goal;
  const [value,setValue]=useState(done?home:start);
  useEffect(()=>{if(puzzle && answered) setValue(2);},[puzzle,answered]);
  // A stationary opening lets the learner decide where to move first.
  const [play,setPlay]=useState(start!==end && !done);
  const [run,setRun]=useState(0);
  const [guided,setGuided]=useState(false);
  const seenDemo=useRef(demo);
  const {ref,visible}=useFigureEntrance(done,active);
  const onHit=useRef(onGoal);
  onHit.current=onGoal;
  const unlocked=active && !play;
  const instrument=useRef<HTMLDivElement>(null);
  useSmartSilkScroll(instrument,unlocked);
  const [dragging,setDragging]=useState(false);
  const drag=!variant && unlocked ? kit?.locate?.[code] ?? moves[code] : undefined;
  const update=(raw:number)=>{
    // Snap in step units, then drop floating point noise before comparing to a decimal goal.
    const n = Math.max(low,Math.min(high,Number((low+Math.round((raw-low)/unit)*unit).toFixed(8))));
    setValue(n);
    if (n===goal && !done) onHit.current();
  };

  useEffect(()=>{
    if(seenDemo.current===demo) return;
    seenDemo.current=demo;
    ref.current?.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
    setGuided(true);
    setRun(n=>n+1);
    setPlay(true);
  },[demo,ref]);

  useEffect(()=>{
    if(!play || !visible) return;
    const origin=guided ? value : start;
    const target=guided ? goal : end;
    const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame=0;
    const t0=performance.now();
    const tick=(now:number)=>{
      const p=reduce?1:Math.max(0,Math.min(1,(now-t0-340)/1250));
      const estimated=origin+(target-origin)*(0.5-0.5*Math.cos(Math.PI*p));
      const discrete=variant || !!kit || !!foundations[code] || code==='3-2.4' || code==='3-4.6';
      setValue(discrete?Number((Math.round(estimated/unit)*unit).toFixed(8)):estimated);
      if(p<1) frame=requestAnimationFrame(tick);
      else {
        setValue(target);
        setPlay(false);
        if(guided) onHit.current();
      }
    };
    frame=requestAnimationFrame(tick);
    return ()=>cancelAnimationFrame(frame);
  },[play,visible,run,guided,start,end,goal,variant,unit,code,kit]);

  const {art:drawing,read,readInFigure}=art(code,variant?'variant':'main',value,visible,kit,mode,answered);
  const updatePointer=(e:React.PointerEvent<SVGSVGElement>)=>{
    const matrix=e.currentTarget.getScreenCTM();
    if(!drag || !matrix) return;
    const {x,y}=new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse());
    update(drag(x,y));
  };
  return <figure className="c3-lab" data-panel={variant?'variant':'main'}>
    <svg viewBox="0 0 440 300" role="img" aria-label={read} ref={ref}
      className={drag?'cursor-crosshair':''}
      onPointerDown={e=>{
        // Keep a vertical swipe on the page available. On touch use the large native slider.
        if(!drag || e.pointerType==='touch' || e.button!==0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        setDragging(true);updatePointer(e);
      }}
      onPointerMove={e=>{if(dragging) updatePointer(e);}}
      onPointerUp={()=>setDragging(false)} onLostPointerCapture={()=>setDragging(false)}>
      {drawing}
    </svg>
    <figcaption><b>{code} · 圖 {variant?(code==='3-4.1'?'2A':2):1}</b>　{variant?lesson.variationCaption??name:<Text s={lesson.caption}/>}</figcaption>
    <div className="c3-instrument" {...cue(active,120)}>
      <div className={readInFigure?'sr-only':'c3-reading'} aria-live={unlocked?'polite':'off'}>{read}</div>
      <div ref={instrument} {...cue(unlocked,140)}>
        <div className="flex justify-between items-center gap-2 text-sm font-semibold">
          <span>{variant?name:parameter}　<output className="text-indigo-700">{fmt(value)}</output></span>
          <button className="c3-link" type="button" onClick={()=> {
            if(mode){setMode(0);update(home);return;}
            if(done && value!==home){update(home);return;}
            if(start===end){update(start);return;}
            setValue(start);setGuided(false);setRun(n=>n+1);setPlay(true);
          }}>
            <RotateCcw size={14}/>{done&&(mode||value!==home)?'回到原例':start===end?'回到起點':'重播'}
          </button>
        </div>
        {Control && <Control variant={variant} value={value} change={update} done={done} enabled={unlocked} mode={mode} setMode={setMode}/>}
        <input type="range" className="w-full block cursor-pointer h-8 accent-indigo-700" min={low} max={puzzle&&!answered?1:high} step={unit}
          value={value} disabled={!unlocked} aria-label={variant?name:parameter} onChange={e=>update(Number(e.target.value))}/>
        <p className="min-h-11 text-[14px] leading-relaxed text-stone-600">
          {done ? value===home && !mode ? '' : '探索中。回到原例可對照課文。' : variant?task:lesson.task}
        </p>
      </div>
    </div>
  </figure>;
}

// Keep the student's worked answer visible while testing a different conservation zone.
function Shoreline() {
  const [c,setLimit]=useState(3);
  const {art:drawing,read}=relationArt('6','transfer',c,true);
  return <figure className="c3-lab" data-panel="transfer">
    <svg role="img" aria-label={read} viewBox="0 0 440 300">{drawing}</svg>
    <figcaption><b>3-4.6 · 圖 4</b>　移動保育界線。從哪裡開始只剩一處？</figcaption>
    <div className="c3-instrument">
      <div className="c3-reading" aria-live="polite">{read}</div>
      <div className="flex items-center justify-between">
        <output>可行岸線　x ≤ {fmt(c)}</output>
        <button type="button" className="c3-link" onClick={()=>setLimit(c===3?5:3)}>
          <RotateCcw size={14}/>{c===3?'看整圈湖岸':'回到原例'}
        </button>
      </div>
      <input type="range" aria-label="保育界線的橫座標" min={-5} max={5} step={1}
        className="w-full block cursor-pointer h-9 accent-indigo-700"
        value={c} onChange={e=>setLimit(Number(e.target.value))}/>
      <p className="text-sm text-stone-600">最短距離的平方等於 89 減去界線橫座標的 16 倍。圖上座標取到小數第二位。</p>
    </div>
  </figure>;
}

// These sketches have independent state. Switching the construction never changes an answer.
export function Sketch({code, panel, solved}: {code:string; panel:'example'|'transfer'; solved:boolean}) {
  const [base,setBase]=useState(false);
  const kit=useContext(LessonKit);
  const InteractiveTransfer=code==='1-1.1'?Thousandths:code==='3-4.6'?Shoreline:kit?.transfers?.[code];
  if(panel==='transfer' && InteractiveTransfer) return <InteractiveTransfer/>;
  const first=art(code,panel,0,true,kit), last=art(code,panel,1,true,kit);
  const show=solved && !base;
  return <figure className="c3-sketch" data-panel={panel}>
    <svg role="img" aria-label={show?last.read:first.read} viewBox="0 0 440 300">
      <FigureLayer visible={!show}>{first.art}</FigureLayer>
      <FigureLayer visible={show}>{last.art}</FigureLayer>
    </svg>
    <figcaption><b>{code} · 圖 {panel==='example'?3:4}</b>　{show?last.read:first.read}</figcaption>
    <button disabled={!solved} {...cue(solved)} type="button" className="c3-link" onClick={()=>setBase(!base)}>
      <RotateCcw size={14}/>{show?'看原圖':'看推導圖'}
    </button>
  </figure>;
}
