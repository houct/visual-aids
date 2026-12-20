import {useId} from 'react';
import {coords,type Point} from './plane';
import {Panel} from './PolyGraph';
import {useSaved} from './ReadingMemory';
import {Options,fmt,lengthOf,minus,svgPoint} from './VectorTools';
import {Grip,Labels,Line,Paper,Shape,Slider,along,blue,intersection,jade,kind,names,rectangle,recover,rust,tenth,type Mark,type Quad} from './MidpointBoard';

const origin:Point=[0,0];
const samples:Point[]=[origin,[-1.5,1],[-1.5,1.5],[3,0],[0,2.5]];
const outline:Point[]=[[3,0],[0,2],[-3,0],[0,-2]];
const at=([u,v]:Point):Point=>[tenth(3+u,-.5,6.5),tenth(2+v,-.5,4.5)];
const same=(a:Point,b:Point)=>lengthOf(minus(a,b))<1e-7;
type Visit={p:Point;type:ReturnType<typeof kind>};
function Footprint({p:[x,y],type}:Visit){
  if(type==='凸四邊形')return <circle cx={x} cy={y} r=".076" fill={jade}/>;
  if(type==='凹四邊形')return <path transform={'translate('+x+' '+y+')'} d="M0 .115L-.1 -.075H.1Z" fill="#c3621d"/>;
  if(type==='邊界交叉')return <path transform={'translate('+x+' '+y+')'} d="M-.09 -.09L.09 .09M.09 -.09L-.09 .09" stroke="#754693" strokeWidth=".065"/>;
  return <rect x={x-.08} y={y-.08} width=".16" height=".16" fill="#b03342"/>;
}

function MapBoard({p,trail,reveal,move}:{p:Point;trail:Visit[];reveal:boolean;move:(p:Point)=>void}){
  const id=useId();
  return <svg className="mp-map" viewBox="-4.32 -3.06 8.64 6.12" role="group" aria-label={'位移平面，當前位置 '+coords(p)}>
    <defs>
      <pattern id={id} width=".5" height=".5" patternUnits="userSpaceOnUse">
        <path d="M.5 0H0V.5" stroke="#d6e3de" strokeWidth=".026" fill="none"/>
      </pattern>
    </defs>
    <rect x="-3.5" y="-2.5" width="7" height="5" fill={'url(#'+id+')'}/>
    <path d="M-3.85 0H3.85l-.15 -.08m.15 .08l-.15 .08M0 2.65V-2.72l-.08 .15m.08 -.15l.08 .15" stroke="#637b81" strokeWidth=".031" fill="none"/>
    <text x="4.04" y=".12">u</text><text x=".26" y="-2.67">v</text>
    {[-3,-2,-1,1,2,3].map(n=><text key={n} x={n} y=".44">{fmt(n)}</text>)}
    {[-2,-1,1,2].map(n=><text key={n} x="-.36" y={.1-n}>{fmt(n)}</text>)}
    <g transform="scale(1 -1)">
      {reveal&&<g className="mp-diamond">
        <polygon points={outline.join(' ')} fill="#48bca4" fillOpacity=".2" stroke={jade} strokeDasharray=".13 .077" strokeWidth=".052"/>
        {outline.map(([x,y])=><circle key={x+','+y} cx={x} cy={y} r=".095" fill="white" stroke={jade} strokeWidth=".045"/>)}
      </g>}
      <g className="mp-trail">{trail.map(v=><Footprint key={v.p.join(',')} {...v}/>)}</g>
      <path d={'M0 '+p[1]+'H'+p[0]+'V0'} stroke={blue} strokeWidth=".035" fill="none" strokeDasharray=".06 .07"/>
      <text className="mp-position" x={p[0]>0?-2.45:2.45} y="-2.57" transform="scale(1 -1)">{coords(p)}</text>
      <rect x="-3.5" y="-2.5" width="7" height="5" fill="transparent"
        onPointerUp={e=>{const [x,y]=svgPoint(e);move([x,-y])}}/>
      <circle cx={p[0]} cy={p[1]} r=".12" fill={rust} stroke="#fff" strokeWidth=".05"/>
      <Grip p={p} name="位移點" move={move} scale={.63}/>
    </g>
  </svg>;
}

// Merge coincident vertices instead of printing labels over each other.
function Diagonals({q,p}:{q:Quad;p:Point}){
  const {t,s}=intersection(p);
  const x=along(q[0],q[2],t);
  const marks:Mark[]=[];
  for(const m of names(q)){
    const match=marks.find(w=>same(m.p,w.p));
    if(match)match.name+='='+m.name;
    else marks.push(m);
  }
  const hit=marks.find(m=>same(x,m.p));
  if(hit)hit.color=rust;
  else marks.push({p:x,name:'X',color:rust});
  return <Paper label={'原四邊形與對角線所在直線的交點 X。'+kind(q)}>
    <Shape points={q}/>
    {[t,s].map((k,i)=>{
      const a=q[i],b=q[i+2],color=i?blue:jade;
      return <g key={i}>
        <Line a={a} b={b} color={color}/>
        {(k<0||k>1)&&<Line a={k<0?a:b} b={x} color={color} dash/>}
      </g>;
    })}
    <circle cx={x[0]} cy={x[1]} r=".34" stroke={rust} strokeWidth=".075" fill="none"/>
    <Labels marks={marks} spacious/>
  </Paper>;
}

function explain(p:Point,type:Visit['type']){
  const {middle,t}=intersection(p);
  if(type==='頂點重合')return '一條邊縮成了點。';
  if(type==='三點共線')return 'X 在端點 '+'ABCD'[middle]+'。';
  if(type==='邊界交叉')return '兩條對角線都要延長。';
  if(type==='凹四邊形')return '延長 '+(t<0||t>1?'AC':'BD')+' 才到 X。';
  return 'X 在兩對角線內部。';
}

export function Region(){
  const [current,set]=useSaved<Point>('mp-uv',origin);
  const [trail,record]=useSaved<Visit[]>('mp-trail',[]);
  const [visible,reveal]=useSaved('mp-region-show',false);
  const [source]=useSaved('mp-a',rectangle[0]);
  const [u,v]=current,a=at(current),q=recover(a),type=kind(q);
  const score=Math.round((2*Math.abs(u)+3*Math.abs(v))*10)/10;
  function move([x,y]:Point){
    const p:Point=[tenth(x,-3.5,3.5),tenth(y,-2.5,2.5)];
    if(same(p,current))return;
    record(prev=>[...prev.filter(entry=>!same(entry.p,current)).slice(-159),{p:current,type}]);
    set(p);
  }
  return <Panel n={7} name="vr-lab mp-lab mp-region mp-sticky" title="A 能走到哪裡？"
    reset={()=>{set(origin);record([]);reveal(false)}}
    caption="位移圖記錄 A 相對於 (3, 2) 的位移。原圖上的橘圈 X 是直線 AC、BD 的交點，虛線表示延長的部分。">
    <div className="mp-views mp-pin">
      <MapBoard p={current} move={move} trail={trail} reveal={visible}/>
      <Diagonals q={q} p={current}/>
      <div className="mp-live mp-where" data-warn={type!=='凸四邊形'} role="status">
        <b>{type}</b><span>{explain(current,type)}</span>
        <span>A {coords(a)}</span>
      </div>
    </div>
    <div className="mp-region-controls">
      <div className="mp-sliders">
        <Slider label="水平 u" min={-3.5} max={3.5} value={u} set={x=>move([x,v])}/>
        <Slider label="垂直 v" min={-2.5} max={2.5} value={v} set={y=>move([u,y])}/>
      </div>
      <div className="vr-stack">
        <div className="mp-key"><span>● 凸形</span><span>▲ 凹形</span><span>■ 退化</span><span>× 交叉</span></div>
        <div className="mp-actions">
          <button className="geo-primary" onClick={()=>reveal(!visible)}>{visible?'隱藏區域':'揭曉可行區域'}</button>
          <button onClick={()=>record([])} disabled={!trail.length}>清除足跡</button>
        </div>
      </div>
    </div>
    {visible?<div className="mp-solution">
      <div className="mp-score">
        <b>2|u| + 3|v| = {fmt(score)} {score<6?'＜ 6':score>6?'＞ 6':''}</b>
        <span>{score===6?'恰好在邊界上，須排除':score<6?'在菱形內部':'在菱形外面'}</span>
      </div>
      <Options label="比較特殊位置" names={['中心','邊上','凹形','尖角','交叉']}
        choice={samples.findIndex(z=>same(z,current))} select={i=>move(samples[i])}/>
    </div>:<div className="vr-note">點選格點或拖曳位移圖上的橘圈。先沿水平軸走，再離開水平軸。綠色足跡會落在哪一塊？</div>}
    <button className="ra-text-btn" onClick={()=>move(minus(source,rectangle[0]))}>帶入圖 6 的 A</button>
  </Panel>;
}
