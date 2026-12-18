import { useEffect,useRef,useState,type PointerEvent,type ReactNode } from 'react';
import { Tex } from '../components/MathFormula';
import { Arrow,DragPoint,green,indigo,ochre } from './VectorPlane';
import { pair,signed,type Point } from './vectorModel';
import { Feedback } from './OperationFeedback';
import { combine,decompose,destinationHint,secondHint,target,turnTarget,type Props } from './combinations';
import type { Links } from './VectorReading';

const O:Point=[0,0];
const units=(n:number)=>Array.from({length:n},(_,i)=>i);
const pixel=([x,y]:Point):Point=>[150+25*x,154-25*y];
const fit=(n:number,lo:number,hi:number)=>Math.min(hi,Math.max(lo,n));
const at=(p:Point)=>'translate('+pixel(p).join(' ')+')';
function read(e:PointerEvent<SVGSVGElement>):Point{
  const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(e.currentTarget.getScreenCTM()!.inverse());
  return [(p.x-150)/25,(154-p.y)/25];
}
function Grid({extended=false}:{extended?:boolean}){
  return <g fill="#736f66" fontSize="14" aria-hidden>
    <g stroke="#e2e0d9" strokeWidth="1">
      {units(13).map(i=><path key={i} d={'M'+(25+25*i)+' 22V'+(extended?263:211)}/>)}
      {units(extended?10:8).map(i=><path key={i} d={'M18 '+(29+i*25)+'H336'}/>)}
    </g>
    <path d={'M15 154H342l-7 -4m7 4 -7 4 M150 '+(extended?267:216)+'V13l-4 7m4 -7 4 7'} fill="none" stroke="#9e9a92" strokeWidth="1.5"/>
    {[-4,-2,0,2,4,6].map(n=><text key={n} x={150+25*n} y={extended?284:229} textAnchor="middle">{signed(n)}</text>)}
    {(extended?[-4,-2,0,2,4]:[-2,0,2,4]).map(n=><text key={n} x="19" y={159-25*n} textAnchor="end">{signed(n)}</text>)}
    <text x="346" y="159">x</text><text x="160" y="19">y</text>
  </g>;
}
function Goal({point,name}:{point:Point;name:string}){
  return <g transform={at(point)} className="vc-goal" pointerEvents="none">
    <circle r="10" stroke={green} strokeWidth="2" fill="#ddf5e9"/>
    <circle r="3" fill={green}/>
    <text x="13" y="-8" fill={green}>{name}</text>
  </g>;
}
function Segment({a,b,color,id,links,trace=false}:{a:Point;b:Point;color:string;id:string;links:Links;trace?:boolean}){
  return <g {...links.link(id)}>
    <path d={'M'+pixel(a)+'L'+pixel(b)} stroke={color} strokeLinecap="round" strokeWidth="18" opacity={links.active===id?.18:0}/>
    <Arrow start={pixel(a)} end={pixel(b)} color={color} trace={trace}/>
  </g>;
}
function Stepper({name,label,value,min,max,step=1,change,locked=false}:{name:string;label:string;value:number;min:number;max:number;step?:number;change:(n:number)=>void;locked?:boolean}){
  return <div className="vc-step" role="group" aria-label={label}>
    <button aria-label={label+'減少'} disabled={locked||value<=min} onClick={()=>change(value-step)}>−</button>
    <output>{name} = {signed(value)}</output>
    <button aria-label={label+'增加'} disabled={locked||value>=max} onClick={()=>change(value+step)}>＋</button>
  </div>;
}

// Wait for a direction when the two handles coincide. A tap alone must not move either one.
function TouchPlot({label,children,begin,track}:{label:string;children:ReactNode;
  begin:(p:Point)=>string;track:(p:Point,part:string)=>void}){
  const capture=useRef<{id:number;part:string;start:Point}|null>(null);
  return <svg viewBox="0 0 364 236" className="vi-touch" role="img" aria-label={label}
    onPointerDown={e=>{
      if(!e.isPrimary||e.button!==0)return;
      const p=read(e),part=begin(p);
      if(!part)return;
      capture.current={id:e.pointerId,part,start:p};
      e.currentTarget.setPointerCapture(e.pointerId);
      if(part==='turn'||part==='point')track(p,part);
    }}
    onPointerMove={e=>{
      const drag=capture.current;
      if(drag?.id!==e.pointerId)return;
      const p=read(e);
      if(drag.part==='both'){
        const dx=Math.abs(p[0]-drag.start[0]),dy=Math.abs(p[1]-drag.start[1]);
        if(Math.max(dx,dy)<.35)return;
        drag.part=dx>dy?'s':'t';
      }
      track(p,drag.part);
    }}
    onLostPointerCapture={()=>{capture.current=null;}}
    onPointerCancel={()=>{capture.current=null;}}>
    <Grid/>{children}
  </svg>;
}

export function Build({s,update,tone,teacher,links}:Props&{links:Links}){
  const [hint,setHint]=useState('');
  const [touched,setTouched]=useState(false);
  const [preview,setPreview]=useState<Point>(decompose(target));
  const coeff=teacher?preview:s.coeff,[u,v]=coeff;
  const joint:Point=[2*u,0],end=combine(coeff);
  const correct=!destinationHint(coeff),done=teacher||s.built;
  const set=(next:Point)=>{
    setTouched(true);setHint('');
    if(teacher)setPreview(next);else update({coeff:next});
  };
  const check=()=>{
    const error=destinationHint(coeff);tone(!error);setHint(error);
    if(!error)update({built:true});
  };
  return <figure className="vi-plane vc-plot" data-panel="main">
    <div className="vi-toolbar"><b>圖 1　兩段位移</b><button className="c3-link" onClick={()=>set(done?decompose(target):[1,1])}>{done?'回看解答':'復原'}</button></div>
    <p className="vi-instruction">{v===0?'兩圈重合了。左右拖藍圈，斜向拖橙圈，也可用加減鍵。':'左右拖藍圈，沿斜向拖橙圈。也可用加減鍵，每次調整半份。'}</p>
    <TouchPlot label={'水平係數 '+u+'，斜向係數 '+v+'，終點 '+pair(end)+'，目標 P (1, 4)'}
      begin={p=>{
        const near=(q:Point)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
        if(v===0&&near(joint)<.94)return 'both';
        if(near(joint)<.94&&near(joint)<near(end))return 's';
        return near(end)<.94?'t':'';
      }}
      track={([x,y],part)=>{
        if(part==='s')set([fit(Math.round(x)/2,-2,2),v]);
        else set([u,fit(Math.round(2*((x-2*u)+2*y)/5)/2,-1,2.5)]);
      }}>
      <Goal point={target} name="P"/>
      {done&&correct&&<Segment a={O} b={end} color={green} id="x" links={links} trace={!teacher}/>}
      <Segment a={O} b={joint} color={indigo} id="u" links={links}/>
      <Segment a={joint} b={end} color={ochre} id="y" links={links}/>
      {v===0?<circle transform={at(joint)} r="18" fill="none" stroke={indigo} strokeWidth="2"/>:
        <DragPoint at={pixel(joint)} color={indigo} hint={!touched&&!done}/>}
      <DragPoint at={pixel(end)} color={ochre} hint={!touched&&!done}/>
    </TouchPlot>
    <div className="vc-steppers">
      <Stepper name="s" label="水平係數" value={u} min={-2} max={2} step={.5} change={n=>set([n,v])}/>
      <Stepper name="t" label="斜向係數" value={v} min={-1} max={2.5} step={.5} change={n=>set([u,n])}/>
    </div>
    <div className="vc-amounts" aria-live="polite">
      <span>水平</span><span><button {...links.link('u')}><Tex math="2s"/></button> ＋ <button {...links.link('y')}><Tex math="t"/></button></span>
      <span><Tex math={'='+2*u+(v<0?'-':'+')+Math.abs(v)}/></span><strong key={'x'+end[0]}>= {signed(end[0])}</strong>
      <span>鉛直</span><button {...links.link('y')}><Tex math="2t"/></button>
      <span><Tex math={'=2\\times '+(v<0?'('+v+')':v)}/></span><strong key={'y'+end[1]}>= {signed(end[1])}</strong>
    </div>
    <div className="vi-readout">終點 {pair(end)}　目標 P {pair(target)}</div>
    <div className="vi-actions">{done&&correct?<span className="c3-solution">兩段接起來，終點就在 P。</span>:
      <button className="c3-next" onClick={check}>核對終點</button>}</div>
    {hint&&<Feedback>{hint}</Feedback>}
  </figure>;
}

export function TurningPoint({s,teacher,update,tone,links}:Props&{links:Links}){
  const done=teacher||s.turned;
  const [hint,setHint]=useState('');
  const p=done?s.free:turnTarget;
  const [u,v]=decompose(p);
  const x=done?2*u:s.turn;
  const joint:Point=[x,0];
  const choose=(n:number)=>{setHint('');update({turn:fit(Math.round(n),-3,5)});};
  const change=(q:Point)=>update({free:q});
  const check=()=>{
    const ok=x===2;tone(ok);
    if(ok)update({turned:true});
    else setHint(x===4?'若在正下方轉彎，第二段會直上。橙箭頭每向上 2 格也向右 1 格。':
      x<2?'第二段向右走得太多。要向上 4 格，應該向右幾格？':'第二段向右走得不夠。從 Q 沿斜向往回看。');
  };
  return <figure className="vi-plane vc-plot" data-panel="turn">
    <div className="vi-toolbar"><b>圖 2　找出轉彎處</b>
      {done&&<button className="c3-link" onClick={()=>change(turnTarget)}>復原</button>}</div>
    <p className="vi-instruction">{done?'拖曳 Q 或選下方的坐標，觀察交點 A 和兩個係數。':'左右移動 A，讓從 A 到 Q 的灰箭頭落在橙色虛線上。'}</p>
    <TouchPlot label={'轉彎處 A '+pair(joint)+'，目標 Q '+pair(p)} begin={()=>done?'point':'turn'}
      track={([a,b])=>{if(done)change([fit(Math.round(a),-3,5),fit(Math.round(b),-2,4)]);else choose(a);}}>
      <path d={'M'+pixel([p[0]-p[1]/2-1.25,-2.5])+'L'+pixel([p[0]-p[1]/2+2.5,5])}
        stroke={ochre} strokeDasharray="6 5" strokeWidth="2.3"/>
      <Goal point={p} name="Q"/>
      {done&&<Segment a={O} b={p} color={green} id="x" links={links}/>}
      <Segment a={O} b={joint} color={indigo} id="u" links={links}/>
      <Segment a={joint} b={p} color={done?ochre:'#77736d'} id="y" links={links}/>
      <g transform={at(joint)}><text x={p[1]<0?15:-15} y={p[1]<0?-12:24} textAnchor="middle" fill={indigo}>{x===0?'O,A':'A'}</text></g>
      {x!==0&&<text x="139" y={x<0?141:175} textAnchor="middle" fill={indigo}>O</text>}
      <DragPoint at={pixel(done?p:joint)} color={done?green:indigo} hint={!done&&s.turn===0}/>
    </TouchPlot>
    <div className="vi-readout">{done?<><span>Q = {pair(p)}</span><span>A = {pair(joint)}</span>
      <div className="vc-equation"><Tex math={'s='+u+',\\quad t='+v}/></div></>:<>A = {pair(joint)}　第二段 {pair([p[0]-x,p[1]])}</>}</div>
    {done?<div className="vi-actions">{[turnTarget,[0,-2] as Point,[-2,2] as Point,[3,0] as Point].map(q=>
      <button className="c3-choice" key={q.join()} aria-pressed={q[0]===p[0]&&q[1]===p[1]} onClick={()=>change(q)}>{pair(q)}</button>)}</div>:
      <div className="vi-actions"><Stepper name="x" label="A 的橫坐標" value={x} min={-3} max={5} change={choose}/>
        <button className="c3-next" onClick={check}>核對轉彎處</button></div>}
    {hint&&<Feedback>{hint}</Feedback>}
  </figure>;
}

// Dragging changes the component directly. Animate only a switch between the three reference positions.
function useInclination({s,teacher,update}:Props){
  const [sample,setSample]=useState<number|null>(teacher?0:null);
  const frame=useRef(0);
  const h=sample??s.height;
  useEffect(()=>()=>cancelAnimationFrame(frame.current),[]);
  const change=(value:number)=>{
    cancelAnimationFrame(frame.current);
    setSample(null);
    update({height:value});
  };
  const move=(to:number)=>{
    cancelAnimationFrame(frame.current);
    if(h===to||matchMedia('(prefers-reduced-motion: reduce)').matches){change(to);return;}
    const start=performance.now();
    const step=(now:number)=>{
      const f=Math.min(1,(now-start)/700);
      if(f===1){change(to);return;}
      setSample(Math.round((h+(to-h)*f*f*(3-2*f))*20)/20);
      frame.current=requestAnimationFrame(step);
    };
    frame.current=requestAnimationFrame(step);
  };
  return {h,move,change};
}

// Offset the two horizontal legs so an opposite second leg never hides the first.
function HorizontalSum({a,b}:{a:number;b:number}){
  const end=2*a+b;
  const px=(x:number)=>100+20*x;
  return <svg className="vc-strip" viewBox="0 0 364 93" role="img"
    aria-label={'第一段從 0 到 '+2*a+'，第二段到 '+end+'，目標為 4'}>
    <path d="M20 65H340" stroke="#aaa59c" strokeWidth="1.3"/>
    {units(17).map(i=><g key={i} transform={'translate('+px(i-4)+' 65)'}>
      <path d="M0 -3V4" stroke="#aaa59c"/>
      {i%2===0&&<text textAnchor="middle" y="21" fontSize="15" fill="#68645e">{signed(i-4)}</text>}
    </g>)}
    <path d={'M'+px(4)+' 6V66'} stroke={green} strokeWidth="2" strokeDasharray="4 4"/>
    <path d={'M'+px(0)+' 16V65 M'+px(2*a)+' 16V45 M'+px(end)+' 45V65'} stroke="#6d7170" strokeDasharray="3 3"/>
    <Arrow start={[px(0),16]} end={[px(2*a),16]} color={indigo}/>
    <Arrow start={[px(2*a),45]} end={[px(end),45]} color={ochre}/>
    <circle cx={px(end)} cy="65" r="5" fill={end===4?green:ochre}/>
  </svg>;
}
export function Parallel(props:Props){
  const {s,teacher,update,tone}=props;
  const {h,move,change}=useInclination(props);
  const trial=teacher||s.outside===0;
  const end=combine([1,2],h);
  const drag=useRef<number|null>(null);
  const track=(e:PointerEvent<SVGSVGElement>)=>{
    const [,y]=read(e);
    change(fit(Math.round(y*10)/20,-2,2));
  };
  const keyStep=(key:string)=>{
    if(key==='ArrowUp'||key==='ArrowRight')change(fit(Math.round(h*20+5)/20,-2,2));
    else if(key==='ArrowDown'||key==='ArrowLeft')change(fit(Math.round(h*20-5)/20,-2,2));
    else if(key==='Home')change(-2);
    else if(key==='End')change(2);
    else return false;
    return true;
  };
  return <figure className="vi-plane vc-plot" data-panel="parallel">
    <div className="vi-toolbar"><b>圖 3　改變橙向量的方向</b></div>
    <p className="vi-instruction">上下拖曳橙圈，或選下方的方向。小點表示幾組整數係數的終點。</p>
    <svg viewBox="0 0 364 292" className="vc-incline" role="group"
      aria-label={'橙向量 (1, '+signed(h)+')，終點 '+pair(end)+'，Q (4, 4)，R (4, 0)'}
      onPointerDown={e=>{
        if(!e.isPrimary||e.button!==0||Math.abs(read(e)[0]-4)>1.1)return;
        drag.current=e.pointerId;e.currentTarget.setPointerCapture(e.pointerId);
        if(Math.abs(read(e)[1]-end[1])>.7)track(e);
      }}
      onPointerMove={e=>{if(drag.current===e.pointerId)track(e);}}
      onLostPointerCapture={()=>{drag.current=null;}} onPointerCancel={()=>{drag.current=null;}}>
      <Grid extended/>
      <path d="M250 54V254" stroke={ochre} strokeDasharray="4 4" strokeWidth="1.5"/>
      {units(5).map(j=>{
        const t=j-2;
        return <g key={j}>
          <path d={'M25 '+(154-25*t*h)+'h300'} stroke={green} strokeWidth="1.6" opacity=".25"/>
          {units(7).map(i=>{
            const point=combine([i-3,t],h);
            return point[0]>=-5&&point[0]<=7&&<circle key={i} transform={at(point)} r="3.5" fill={green} opacity=".6"/>;
          })}
        </g>;
      })}
      <Goal point={turnTarget} name="Q"/><Goal point={[4,0]} name="R"/>
      <Arrow start={pixel(O)} end={pixel([2,0])} color={indigo}/>
      <Arrow start={pixel([2,0])} end={pixel(end)} color={ochre}/>
      <DragPoint at={pixel(end)} color={ochre} hint={!teacher&&s.height===2}/>
      <path d="M250 39V269" stroke="transparent" strokeWidth="52" className="vc-rail" aria-hidden="true"/>
      <circle transform={at(end)} r="19" tabIndex={0} role="slider" className="vc-handle"
        aria-orientation="vertical" aria-label="橙向量的鉛直分量" aria-valuemin={-2} aria-valuemax={2} aria-valuenow={h}
        onKeyDown={e=>{if(keyStep(e.key))e.preventDefault();}}/>
    </svg>
    <div className="vc-slope"><span>橙向量 (1, {signed(h)})</span><span>終點 {pair(end)}</span></div>
    <div className="vi-actions">{[2,0,-2].map((n,i)=>
      <button key={i} className="c3-choice" aria-pressed={h===n} onClick={()=>move(n)}>{['右上','水平','右下'][i]}</button>
    )}</div>
    <p className="vc-observe" aria-live="polite">{h===0?'所有小點都落在橫軸上，箭頭停在 R。':
      h===2?'此時橙向量是 (1, 2)，箭頭停在 Q。':h<0?'箭頭指向右下方，小點又分散到橫軸兩側。':'越接近水平，幾排小點就靠得越近。'}</p>
    <div className="vc-another">
      <p>當橙向量<b>恰好水平</b>時，改變兩個係數，還能從原點到 Q 嗎？</p>
      <div className="vi-actions">{['到不了','可以，增加第二個係數'].map((label,i)=>
        <button className="c3-choice" key={i} disabled={trial} aria-pressed={trial?i===0:s.outside===i}
          onClick={()=>{move(0);tone(i===0);update({outside:i});}}>{label}</button>)}</div>
      {!trial&&s.outside===1&&<Feedback>水平向量的鉛直分量是 0。乘上任何實數後，能增加高度嗎？</Feedback>}
    </div>
  </figure>;
}

export function Alternative({s,teacher,update,tone}:Props){
  const [error,setError]=useState('');
  const solved=teacher||s.second;
  const [a,b]=teacher?[2,0]:s.alternative;
  const set=(alternative:Point)=>{setError('');update({alternative});};
  const check=()=>{
    const feedback=secondHint(s.alternative);setError(feedback);tone(!feedback);
    if(!feedback)update({second:true});
  };
  return <div className="vi-plane vc-plot" data-panel="alternative">
    <p className="vi-instruction">調整係數，讓兩段的水平位移合起來仍是 4。綠色虛線標出 R 的位置。</p>
    <HorizontalSum a={a} b={b}/>
    <div className="vc-steppers">
      <Stepper name="s" label="第一個係數" min={-1} max={3} value={a} locked={solved} change={n=>set([n,b])}/>
      <Stepper name="t" label="第二個係數" min={-2} max={6} value={b} locked={solved} change={n=>set([a,n])}/>
    </div>
    <div className="vc-result"><Tex math={'2\\times'+(a<0?'('+a+')':a)+'+'+(b<0?'('+b+')':b)+'='+(2*a+b)}/></div>
    <div className="vi-actions">{solved?<p className="c3-solution">兩組係數 <Tex math="(1,2)"/> 和 <Tex math={'('+a+','+b+')'}/> 都能到 R。</p>:<button className="c3-next" onClick={check}>核對另一組</button>}</div>
    {error&&<Feedback>{error}</Feedback>}
  </div>;
}
