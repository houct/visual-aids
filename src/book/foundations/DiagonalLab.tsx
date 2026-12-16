import { useEffect, useRef, useState, type ComponentProps } from 'react';
import type { Lab } from '../chapter3/Lab';
import { blue, gold, grey, ink, label, teal } from '../chapter3/drawing';
import { box, center, dot, line, seq } from './visuals';
import { useSmartSilkScroll } from '../components/TextbookLayout';
import './diagonal.css';

export type Observations=[number|null,number|null];
type Props=ComponentProps<typeof Lab> & {records?:Observations; onRecord?:(values:Observations)=>void};
const root=Math.SQRT2;
const below=141, above=142;
const square=(n:number)=>(n*n/10000).toFixed(4);
const side=(n:number)=>(n/100).toFixed(2);

// Both squares have the same unit scale. The rotating segment is a rigid radius.
function Pivot({active,turned,tick}:{active:boolean;turned:boolean;tick:number}) {
  const u=103, x=32, y=185, r=u*root, size=tick*u/100;
  const diff=tick*tick-20000, delta=(Math.abs(diff)/10000).toFixed(4);
  const color=diff<0?blue:gold;
  const read=!active?'單位正方形的對角線長 d，兩條直角邊都長 1。':!turned?
    '對角線長 √2。以原點為圓心，把它轉到數線上。':
    '對角線轉到數線上的 √2。'+side(tick)+'² = '+square(tick)+'，比 2 '+(diff<0?'少 ':'多 ')+delta+'。';
  return <svg className="root-board" viewBox="0 0 440 319" role="img" aria-label={read}>
    {!active?<g>
      {center(30,'一個邊長為 1 的正方形',ink,21)}
      {box(126,61,188,188,blue,.07)}
      {line(126,249,314,61,blue,4)}
      <path d="M294 249v-20h20" fill="none" stroke={blue} strokeWidth="2"/>
      {label(220,278,'1',ink,21)}{label(338,160,'1',ink,21)}
      {label(202,145,'d',blue,25)}{dot(126,249,blue)}{dot(314,61,blue)}
      {center(308,'對角線的長度 d 是多少？',blue,18)}
    </g>:<>
      {label(129,24,'d² = 1² + 1² = 2',ink,19)}
      {box(x,y-u,u,u,blue,.06)}
      {label(x-16,y-u/2+6,'1',ink,17)}
      <path d="M120 185v-15h15" stroke={grey} strokeWidth="1.5" fill="none"/>
      {line(11,y,249,y,ink,2)}
      {[0,1,2].map(i=><g key={i}>{line(x+i*u,y-6,x+i*u,y+6,ink)}{label(x+i*u,y+27,String(i),ink,17)}</g>)}
      {line(x,y,x+u,y-u,blue,2,true)}
      <path className={'root-arc'+(turned?' on':'')} d={'M135 82 A'+r+' '+r+' 0 0 1 '+(x+r)+' '+y}
        fill="none" stroke={blue} strokeWidth="2" pathLength="1" strokeDasharray="1"/>
      <g transform={'translate('+x+' '+y+')'}>
        <g className={'root-radius'+(turned?' on':'')}>
          {line(0,0,u,-u,blue,4)}{dot(u,-u,blue)}
        </g>
      </g>
      {dot(x,y,ink)}
      {label(turned?x+r:70,turned?212:126,'√2',blue,20)}
      {label(341,24,'虛線面積為 2',grey,16)}
      {turned&&box(267,y-size,size,size,color,.12)}
      <rect x={267} y={y-r} width={r} height={r} stroke={grey} strokeWidth="2" strokeDasharray="5 4" fill="none"/>
      {label(340,106,turned?side(tick)+'²':'面積',turned?color:ink,21)}
      {label(340,138,turned?'= '+square(tick):'2',turned?color:ink,20)}
      {label(340,212,turned?'邊長 '+side(tick):'邊長 √2',ink,17)}
      {turned?<g>
        {center(250,'面積比 2 '+(diff<0?'少 ':'多 ')+delta,color,21)}
        {line(48,276,392,276,'#dedbd3',7)}
        {line(220,276,220+diff/10,276,color,7)}
        {line(220,264,220,288,ink,2)}
        {label(48,307,'較小',blue,16)}{label(220,307,'面積 2',ink,16)}{label(392,307,'較大',gold,16)}
      </g>:<>
        {center(260,'正的長度 d 滿足 d² = 2，所以 d = √2。',blue,18)}
        {center(298,'轉動看看，這個長度落在數線哪裡？',ink,17)}
      </>}
    </>}
  </svg>;
}

function Compare({active,lesson,done,onGoal,demo,records,onRecord}:Props) {
  const [lo,hi]=done?[below,above]:records??[null,null];
  const [turned,turn]=useState(done||!!records);
  const [tick,setTick]=useState(lo??hi??140);
  const controls=useRef<HTMLDivElement>(null);
  useSmartSilkScroll(controls,active);
  const previous=useRef(demo);
  useEffect(()=>{
    if(previous.current===demo)return;
    previous.current=demo;
    turn(true);
    setTick(lo===below?above:below);
    controls.current?.closest('figure')?.scrollIntoView({block:'center'});
  },[demo,lo]);
  function record(){
    const lower=tick<root*100?tick:lo, upper=tick>root*100?tick:hi;
    if(lower===below&&upper===above)onGoal();
    else onRecord?.([lower,upper]);
  }
  const canRecord=!done&&turned&&(tick<=below?lo===null||tick>lo:hi===null||tick<hi);
  const status=!turned?'先旋轉對角線，再比較面積。':done?'上下界相差 0.01。試試其他邊長。':
    lo===null&&hi===null?'找出平方在 2 兩側的相鄰邊長，分別記下來。':
    lo===null?'還缺下界。找一個面積小於 2 的邊長。':
    hi===null?'還缺上界。找一個面積大於 2 的邊長。':
    '兩端之間還有刻度，試著把範圍縮到 0.01。';
  return <figure className="root-figure" data-panel="main">
    <Pivot active={active} turned={turned} tick={tick}/>
    <figcaption><b>1-1.4 · 圖 1</b>　{active?lesson.caption:'藍線連接正方形的兩個對角。用畢氏定理，想想它的平方是多少。'}</figcaption>
    <div className="root-controls" ref={controls} hidden={!active}>
      <button className="root-action root-turn" aria-pressed={turned} onClick={()=>turn(!turned)}>{turned?'轉回正方形':'把對角線轉到數線上'}</button>
      <div className="root-row">
        <label htmlFor="root-length">{lesson.motion[0]}　<strong>{side(tick)}</strong></label>
        {done?<button className="c3-link" onClick={()=>{turn(true);setTick(below);}}>回到原例</button>:
          <button className="root-action root-record" disabled={!canRecord} onClick={record}>記下比較</button>}
      </div>
      <input id="root-length" type="range" min={lesson.motion[1]} max={lesson.motion[2]} step={lesson.motion[6]}
        value={tick/100} disabled={!active||!turned} onChange={e=>setTick(Math.round(Number(e.target.value)*100))}/>
      <div className="root-records" aria-live="polite">
        <span>{lo===null?'下界待記錄':side(lo)+'² = '+square(lo)+' < 2'}</span>
        <span>{hi===null?'上界待記錄':side(hi)+'² = '+square(hi)+' > 2'}</span>
      </div>
      <p role="status">{status}</p>
    </div>
  </figure>;
}

const X=(i:number)=>48+i*34.4;
function Scale({places,y}:{places:number;y:number}) {
  const m=10**places, lower=Math.floor(root*m), pos=X(10*(root*m-lower));
  return <g>
    {line(X(0),y,X(10),y,ink)}
    {seq(11).map(i=><g key={i}>{line(X(i),y-7,X(i),y+7,grey,1.6)}</g>)}
    {label(X(0),y+32,(lower/m).toFixed(places),ink,17)}
    {label(X(10),y+32,((lower+1)/m).toFixed(places),ink,17)}
    {dot(pos,y,blue)}{label(pos,y-16,'√2',blue,18)}
  </g>;
}
function Zoom({lesson,done,onGoal,demo}:Props) {
  const [places,setPlaces]=useState(done?4:1);
  const [previousPlaces,setPrevious]=useState(places);
  const prevDemo=useRef(demo);
  const ref=useRef<HTMLDivElement>(null);
  const change=(n:number)=>{
    setPrevious(places);
    setPlaces(n);
    if(!done&&n>=4)onGoal();
  };
  useEffect(()=>{
    if(prevDemo.current===demo)return;
    prevDemo.current=demo;
    change(4);
    ref.current?.closest('figure')?.scrollIntoView({block:'center'});
  },[demo,change]);
  const m=10**places, a=Math.floor(root*m);
  const start=X(a%10), width=X(1)-X(0);
  const interval=(a/m).toFixed(places)+' < √2 < '+((a+1)/m).toFixed(places);
  const gap=(1/m).toFixed(places);
  return <figure className="root-figure" data-panel="variant">
    <svg className="root-board" viewBox="0 0 440 302" role="img" aria-label={interval+'，區間長度 '+gap+'。'}>
      {center(23,'第 '+places+' 次放大',ink,19)}
      <path d={'M'+start+' 69h'+width+' L392 202 H48Z'} fill="#e5e7ff" fillOpacity=".68"/>
      <rect x={start} y="55" width={width} height="28" rx="4" fill="#c7d2fe" stroke={blue} strokeWidth="2"/>
      <Scale places={places-1} y={69}/>
      {center(142,'放大 10 倍',blue,17)}
      {/* Scale about the point that maps the bottom endpoints onto the highlighted cell. */}
      <g key={places} className={places>previousPlaces?'root-expand':''}
        style={{transformOrigin:(start-.1*X(0))/.9+'px '+(69-.1*202)/.9+'px'}}>
        <Scale places={places} y={202}/>
      </g>
      {center(269,interval,teal,20)}
      {center(295,'兩端相距 '+gap,ink,17)}
    </svg>
    <figcaption><b>1-1.4 · 圖 2</b>　{lesson.variationCaption}</figcaption>
    <div className="root-controls" ref={ref}>
      <div className="root-row"><label htmlFor="root-places">{lesson.variation[1]}　{places}</label>
        <button className="c3-link" onClick={()=>change(done?4:1)}>{done?'回到第四位':'回到起點'}</button>
      </div>
      <input id="root-places" type="range" min={1} max={5} step={1} value={places} onChange={e=>change(Number(e.target.value))}/>
      <p role="status">{done?'每放大一層，區間長度縮為原來的十分之一。':'逐層放大到小數第 4 位。每次放大後，兩端的距離怎麼變？'}</p>
    </div>
  </figure>;
}
export function DiagonalLab(props:Props){
  return props.variant?<Zoom {...props}/>:<Compare {...props}/>;
}
