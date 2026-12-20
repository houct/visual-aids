import {useRef,type KeyboardEvent,type PointerEvent} from 'react';
import {display,factor,maxInput} from './model';

type Props={
  label:string; value:number; limit:number; box:boolean; guide:boolean; preview:(value:number)=>void;
  finish:()=>void; change:(value:number)=>void; cancel:()=>void;
};

// One drag, including the release, is one history entry. The seven labelled stops
// use the same track as the quarter-step keyboard and pointer input.
export function Factor({label,value,limit,box,guide,preview,finish,change,cancel}:Props){
  const max=box?1:Math.min(limit,maxInput),min=box?0:-max;
  const stops=box?[0,.25,.5,.75,1]:max===maxInput?[-100,-50,0,50,100]:[-3,-2,-1,0,1,2,3].map(n=>n*max/3);
  const pct=(n:number)=>(n-min)/(max-min)*100;
  const finger=useRef<number>();
  const wholeSteps=useRef(false);
  const at=(e:PointerEvent<HTMLDivElement>)=>{
    const box=e.currentTarget.getBoundingClientRect();
    const n=(max-min)*(e.clientX-box.left-20)/(box.width-40)+min;
    if(wholeSteps.current)return stops.reduce((a,b)=>Math.abs(n-b)<Math.abs(n-a)?b:a);
    return factor(n,min,max);
  };
  function key(e:KeyboardEvent){
    const steps:Record<string,number>={ArrowRight:1,ArrowLeft:-1,ArrowDown:-1,ArrowUp:1};
    const n=e.key==='Home'?min:e.key==='End'?max:
      e.key==='PageUp'?value+1:e.key==='PageDown'?value-1:
      steps[e.key]?value+steps[e.key]*(e.shiftKey?1:.25):undefined;
    if(n===undefined)return;
    e.preventDefault();change(factor(n,min,max));
  }
  function abort(e:PointerEvent<HTMLDivElement>){
    if(finger.current!==e.pointerId)return;
    finger.current=undefined;cancel();
  }
  const position=pct(value);
  return <div className="mc-slider" role="slider" aria-label={label} aria-valuenow={value}
    aria-valuemin={min} aria-valuemax={max} aria-valuetext={display(value)+' 倍'} tabIndex={0}
    onKeyDown={key}
    onPointerDown={e=>{
      if(e.button!==0||!e.isPrimary||finger.current!==undefined)return;
      wholeSteps.current=e.clientY>=e.currentTarget.getBoundingClientRect().top+e.currentTarget.clientHeight*.62;
      e.currentTarget.focus({preventScroll:true});
      e.currentTarget.setPointerCapture(e.pointerId);
      finger.current=e.pointerId;
      preview(at(e));
    }}
    onPointerMove={e=>{if(e.pointerId===finger.current)preview(at(e))}}
    onPointerUp={e=>{
      if(e.pointerId!==finger.current)return;
      finger.current=undefined;preview(at(e));finish();
    }}
    onPointerCancel={abort} onLostPointerCapture={abort}
    onBlur={()=>{if(finger.current!==undefined){finger.current=undefined;cancel()}}}>
    <div className="mc-track" aria-hidden="true">
      <div className="mc-fill" style={{left:Math.min(pct(0),position)+'%',width:Math.abs(pct(0)-position)+'%'}}/>
      {stops.map(n=><div key={n} className="mc-stop" style={{left:pct(n)+'%'}}>
        <b data-active={n===value} data-guide={guide&&(n===1||n===2)}>{display(n)}</b></div>)}
      <div className="mc-knob" style={{left:position+'%'}}><i/><i/><i/></div>
    </div>
  </div>;
}
