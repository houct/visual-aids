import { useEffect, useRef, useState, type ComponentProps, type PointerEvent } from 'react';
import type { Lab } from '../chapter3/Lab';
import { blue, fmt, gold, grey, ink, label, teal } from '../chapter3/drawing';
import { useSmartSilkScroll } from '../components/TextbookLayout';
import { center, dot, line, seq } from './visuals';
import './station.css';

type Props=ComponentProps<typeof Lab> & {firstStop?:number; saveStop?:(x:number)=>void};
const station=2, target=3;
const west=station-target, east=station+target;
const signed=(n:number)=>n>0?'+'+n:fmt(n);
const at=(n:number)=>220+(n-station)*36;

export function Axis({min,max,y}:{min:number;max:number;y:number}) {
  return <g>
    {line(24,y,416,y,ink,2)}
    <path d={'M410 '+(y-5)+'l7 5 -7 5'} fill="none" stroke={ink} strokeWidth="2"/>
    {seq(max-min+1).map(i=>{
      const n=min+i, x=40+360*i/(max-min);
      return <g key={n}>
        {line(x,y-7,x,y+7,n===0?ink:grey,n===0?2.5:1.4)}
        {label(x,y+29,fmt(n),n===0?ink:grey,max-min>12?14:17)}
      </g>;
    })}
  </g>;
}

// Map taps and drags through the SVG viewport, independent of the rendered size.
export function track(min:number,max:number,move:(n:number)=>void) {
  function point(e:PointerEvent<SVGSVGElement>){
    const matrix=e.currentTarget.getScreenCTM();
    if(!matrix)return;
    const {x}=new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse());
    move(Math.min(max,Math.max(min,Math.round(min+(x-40)*(max-min)/360))));
  }
  return {
    className:'station-track',
    onPointerDown:(e:PointerEvent<SVGSVGElement>)=>{
      if(e.button!==0||!e.isPrimary)return;
      e.currentTarget.setPointerCapture(e.pointerId);
      point(e);
    },
    onPointerMove:(e:PointerEvent<SVGSVGElement>)=>{if(e.currentTarget.hasPointerCapture(e.pointerId))point(e);},
  };
}

export function Measure({from,to,y,color=gold}:{from:number;to:number;y:number;color?:string}) {
  return from===to?<circle cx={from} cy={y} r="4" fill={color}/>:<g>
    {line(from,y,to,y,color,3)}
    {line(from,y-6,from,y+6,color)}{line(to,y-6,to,y+6,color)}
  </g>;
}

function Train({x}:{x:number}){
  return <g className="station-train" style={{transform:'translateX('+at(x)+'px)'}}>
    {line(0,88,0,147,gold,1.6,true)}
    <rect x="-24" y="48" width="48" height="31" rx="7" fill="#ffedd5" stroke={gold} strokeWidth="2.4"/>
    {[-18,-5,8].map(a=><rect key={a} x={a} y="54" width="10" height="10" rx="2" fill={gold}/>)}
    {line(-23,71,23,71,gold,3)}
    <circle cx="-14" cy="81" r="5" fill={ink}/><circle cx="14" cy="81" r="5" fill={ink}/>
    {dot(0,147,gold)}
  </g>;
}

function TrainLab({lesson,active,done,demo,onGoal,firstStop,saveStop,snapshot,saveDiagram}:Props) {
  const [x,position]=useState(snapshot?.[0]??(done?west:firstStop??station));
  const [folded,fold]=useState(!!snapshot?.[1]);
  const setX=(n:number)=>{
    position(n);
    saveDiagram?.([n,Number(folded)]);
  };
  const mirror=2*station-x;
  const ref=useRef<HTMLDivElement>(null);
  const prevDemo=useRef(demo);
  useSmartSilkScroll(ref,active);
  useEffect(()=>{
    if(prevDemo.current===demo)return;
    prevDemo.current=demo;
    setX(firstStop===west?east:west);
    ref.current?.closest('figure')?.scrollIntoView({block:'center'});
  },[demo,firstStop]);
  const diff=x-station, distance=Math.abs(diff), direction=Math.sign(diff);
  const [,min,max]=lesson.motion;
  const valid=distance===target&&x!==firstStop;
  const records=done?[west,east]:firstStop===undefined?[]:[firstStop];
  const status=x===firstStop?'這裡已經記下了。換個方向再找找。':
    valid?'符合回報。按「記下位置」保留這個點。':
    firstStop===undefined?(distance===0?'先往任一端移動。哪裡離站恰好 3 公里？':distance>target?'已超過 3 公里，往車站靠近一點。':'還不到 3 公里。沿原方向再走幾格？'):
    '已記下 '+fmt(firstStop)+'。還有哪裡也離車站 3 公里？';
  return <figure data-panel="main" className="station-figure">
    <svg viewBox="0 0 440 320" role="img" aria-label={!active?'車站位於 2，列車離站 3 公里，方向未知。':'車站在 2，列車在 '+fmt(x)+'。座標差 '+signed(diff)+'，距離 '+distance+' 公里。'+(folded?'沿車站對摺，對面是 '+fmt(mirror)+'。':'')}
      {...(active?track(min,max,setX):{})}>
      {label(40,26,'← 西',grey,17)}{center(26,'車站 2',ink,19)}{label(400,26,'東 →',grey,17)}
      {line(220,36,220,147,grey,1.6,true)}
      <Axis min={min} max={max} y={147}/>
      {dot(220,147,ink)}
      {active&&<Train x={x}/>}
      {records.map(n=><circle key={n} cx={at(n)} cy="147" r={n===x?10:6} stroke={teal} strokeWidth="3" fill={n===x?'none':teal}/>)}
      {active&&<g>
      {direction!==0?<g>
        {line(220,113,at(x)-direction*6,113,blue,3)}
        <path d={'M'+at(x)+' 113l'+(-direction*11)+' -6v12Z'} fill={blue}/>
        <circle cx="220" cy="113" r="3.5" fill={blue}/>
      </g>:<circle cx="220" cy="113" r="4" fill={blue}/>}
      <Measure from={220} to={at(x)} y={201}/>
      {done&&<g className="station-fold" style={{transform:folded?'scaleX(-1)':'scaleX(1)'}}>
        <path d={'M220 191H'+at(x)} stroke={teal} strokeWidth="4" strokeLinecap="round"/>
        <circle cx={at(x)} cy="191" r="6" fill={teal}/>
      </g>}
      <rect x="14" y="222" width="412" height="42" rx="8" fill="#eeedff"/>
      <rect x="14" y="270" width="412" height="42" rx="8" fill="#ffefd9"/>
      {label(34,250,'座標差',blue,18,'start')}{label(396,250,fmt(x)+' − 2 = '+signed(diff),blue,20,'end')}
      {label(34,298,'距離',gold,18,'start')}{label(396,298,(firstStop!==undefined||done?'|'+fmt(x)+' − 2| = ':'')+distance+' 公里',gold,20,'end')}
      </g>}
      {!active&&<g>{center(226,'列車回報',grey,18)}{center(273,'「我離車站 3 公里。」',ink,23)}</g>}
    </svg>
    <figcaption><b>1-2.1 · 圖 1</b>　{lesson.caption}</figcaption>
    <div className="station-controls" hidden={!active} ref={ref}>
      <div className="station-row">
        <label htmlFor="station-position">列車位置　x = {fmt(x)}</label>
        <button className="c3-link" onClick={()=>{fold(false);position(done?west:station);saveDiagram?.([done?west:station,0]);}}>{done?'回看西側':'回到車站'}</button>
      </div>
      <input id="station-position" type="range" min={min} max={max} step="1" value={x}
        disabled={!active} onChange={e=>setX(Number(e.target.value))}/>
      {done?<><div className="station-row station-pairing">
        <button type="button" aria-pressed={folded} className="c3-link" onClick={()=>{
          fold(!folded);saveDiagram?.([x,Number(!folded)]);
        }}>沿車站對摺</button>
        <span role="status">{!folded?'另一端會落在哪裡？':x===station?'兩端重合在 2':fmt(x)+' 和 '+fmt(mirror)+' 都離站 '+distance+' 公里'}</span>
      </div>
      <table className="station-results">
        <caption className="station-saved">已記下　{records.map(fmt).join('、')}</caption>
        <thead><tr><th>列車位置</th><th>座標差</th><th>距離</th></tr></thead>
        <tbody>{records.map(n=><tr key={n} className={n===x?'station-current':''}>
          <th scope="row">{fmt(n)}（{n<station?'西':'東'}側）</th>
          <td>{fmt(n)} − {station} = {signed(n-station)}</td>
          <td>{Math.abs(n-station)} 公里</td>
        </tr>)}</tbody>
      </table></>:<>
        <div className="station-row">
          <span className="station-saved" aria-live="polite">{records.length?'已記下　'+records.map(fmt).join('、'):'尚未記錄位置'}</span>
          <button className="station-save" disabled={!valid} onClick={()=>{
            if(firstStop===undefined)saveStop?.(x);
            else onGoal();
          }}>記下位置</button>
        </div>
        <p role="status">{status}</p>
      </>}
    </div>
  </figure>;
}

function Solutions({lesson,done,answered,demo,onGoal}:Props) {
  const [r,setR]=useState(answered?-1:done?0:target);
  const wasAnswered=useRef(answered);
  const lastDemo=useRef(demo);
  const controls=useRef<HTMLDivElement>(null);
  const min=answered?lesson.variation[2]:0;
  const max=lesson.variation[3];
  const change=(n:number)=>{
    setR(n);
    if(n===0&&!done)onGoal();
  };
  useEffect(()=>{
    if(answered&&!wasAnswered.current)setR(-1);
    wasAnswered.current=answered;
  },[answered]);
  useEffect(()=>{
    if(lastDemo.current===demo)return;
    lastDemo.current=demo;
    change(0);
    controls.current?.closest('figure')?.scrollIntoView({block:'center'});
  },[demo,change]);
  const result=r<0?'無解':r===0?'一解，x = 2':'兩解，x = '+fmt(station-r)+' 或 '+fmt(station+r);
  const explanation=r<0?'到車站的距離不可能小於 0。':r===0?'左右兩點重合，只剩車站這一個位置。':'從 2 向左、向右各量 '+r+' 格。';
  return <figure data-panel="variant" className="station-figure">
    <svg viewBox="0 0 440 287" role="img" aria-label={'|x − 2| = '+fmt(r)+'。'+result+'。'+explanation}>
      {center(30,'|x − 2| = '+fmt(r),ink,24)}
      {center(75,'車站 2',grey,17)}
      {line(220,82,220,158,grey,1.5,true)}
      <Axis min={-3} max={7} y={158}/>
      {r>0&&[-1,1].map(dir=><g key={dir}>
        <Measure from={220+dir*3} to={at(station+dir*r)} y={119}/>
        {label(220+dir*r*18,105,String(r),gold,17)}
      </g>)}
      {r>=0&&[-1,1].map(dir=><circle key={dir} className="station-solution" cx="220" cy="158" r="7" stroke="white" strokeWidth="1.6" fill={teal}
        style={{transform:'translateX('+(dir*r*36)+'px)',opacity:r===0&&dir===1?0:1}}/>)}
      {center(231,result,r<0?gold:teal,22)}
      {center(272,explanation,ink,17)}
    </svg>
    <figcaption><b>1-2.1 · 圖 2</b>　{lesson.variationCaption}</figcaption>
    <div ref={controls} className="station-controls">
      <div className="station-row">
        <label htmlFor="station-r">等號右邊　r = {fmt(r)}</label>
        <button className="c3-link" onClick={()=>change(target)}>回到 3</button>
      </div>
      <input id="station-r" type="range" min={min} max={max} step="1" value={r} onChange={e=>change(Number(e.target.value))}/>
      <p role="status">{answered?'試試負數、零和正數。綠點各有幾個？':done?'先預測 r = −1 的情形，答對後可以試負數。':'把 r 從 3 調到 0，觀察綠點的變化。'}</p>
    </div>
  </figure>;
}

export function StationLab(props:Props) {
  return props.variant?<Solutions {...props}/>:<TrainLab {...props}/>;
}
