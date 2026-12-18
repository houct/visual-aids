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
const motion=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches;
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
    <p className="vi-instruction">{v===0?'兩圈重合了。左右拖藍圈，斜向拖橙圈，也可用加減鍵。':'左右拖藍圈，斜向拖橙圈，讓終點落在 P。也可按加減鍵，每次調整半份。'}</p>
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
    <table className="vc-amounts" aria-label="兩段位移的分量與目標">
      <thead><tr><th scope="col">分量</th>
        <th scope="col"><button {...links.link('u')}>第一段</button></th>
        <th scope="col"><button {...links.link('y')}>第二段</button></th>
        <th scope="col">合計</th><th scope="col">目標 P</th>
      </tr></thead>
      <tbody>{['水平','鉛直'].map((label,i)=><tr key={label}>
        <th scope="row">{label}</th>
        <td data-lit={links.active==='u'}><Tex math={i?'0':'2s='+2*u}/></td>
        <td data-lit={links.active==='y'}><Tex math={i?'2t='+2*v:'t='+v}/></td>
        <td data-reached={end[i]===target[i]}><strong key={end[i]}>{signed(end[i])}</strong></td>
        <td>{target[i]}</td>
      </tr>)}</tbody>
    </table>
    <div className="vi-readout" aria-live="polite">終點 {pair(end)}　目標 P {pair(target)}</div>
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
  // Only the student's construction or an explicit replay starts the proof.
  // Reading on, moving Q and restoring a saved answer never depend on it.
  const [run,setRun]=useState(0);
  const [step,setStep]=useState(3);
  const explain=()=>{
    if(!motion())return;
    setStep(0);setRun(n=>n+1);
  };
  useEffect(()=>{
    if(!run)return;
    const timers=[1450,3050,4820].map((delay,i)=>window.setTimeout(()=>setStep(i+1),delay));
    return ()=>timers.forEach(id=>window.clearTimeout(id));
  },[run]);
  const change=(q:Point)=>{setRun(0);setStep(3);update({free:q});};
  const cues=['第一段沿藍向量走，轉彎處 A 一定在橫軸上。','第二段沿橙向量走，A 也在過 Q 的橙色直線上。','兩條直線只交於 A，兩段位移就都確定了。','拖曳 Q 或選下方的坐標，觀察橙色虛線與橫軸的交點 A。'];
  const check=()=>{
    const ok=x===2;tone(ok);
    if(ok){update({turned:true});explain();}
    else setHint(x===4?'若在正下方轉彎，第二段會直上。橙箭頭每向上 2 格也向右 1 格。':
      x<2?'第二段向右走得太多。要向上 4 格，應該向右幾格？':'第二段向右走得不夠。從 Q 沿斜向往回看。');
  };
  return <figure className="vi-plane vc-plot" data-panel="turn" data-step={done?step:undefined}>
    <div className="vi-toolbar"><b>圖 2　找出轉彎處</b>
      {done&&<div className="vc-tools">
        <button className="c3-link vc-replay" onClick={explain}>重播交點</button>
        <button className="c3-link" onClick={()=>change(turnTarget)}>復原</button>
      </div>}</div>
    <p className="vi-instruction" aria-live="polite">{done?cues[step]:'左右拖曳 A，或點橫軸選位置。灰箭頭表示從 A 到 Q 還要走的位移。'}</p>
    <TouchPlot label={'轉彎處 A '+pair(joint)+'，目標 Q '+pair(p)} begin={()=>done?'point':'turn'}
      track={([a,b])=>{if(done)change([fit(Math.round(a),-3,5),fit(Math.round(b),-2,4)]);else choose(a);}}>
      {!done&&<g className="vc-prior" aria-hidden="true">
        <path d="M175 54H250" stroke={green} strokeWidth="1.6" strokeDasharray="4 4"/>
        <circle cx="175" cy="54" r="4" fill={green}/>
        <text x="163" y="46" fill={green}>P</text>
      </g>}
      {done&&step<3&&<path key={run} className="vc-axis-proof" d="M150 154H338 M150 154H18" stroke={indigo} strokeWidth="3" pathLength="1"/>}
      {done&&step>=1&&<path className="vc-guide" d={'M'+pixel([x-1.25,-2.5])+'L'+pixel([x+2.5,5])}
        stroke={ochre} strokeDasharray="6 5" strokeWidth="2.3"/>}
      {done&&step===1&&<path className="vc-backward" d={'M'+pixel(p)+'L'+pixel([x-1.25,-2.5])+'M'+pixel(p)+'L'+pixel([x+2.5,5])}
        pathLength="1" stroke={ochre} strokeWidth="3"/>}
      <Goal point={p} name="Q"/>
      {done&&step>=2&&<Segment a={O} b={p} color={green} id="x" links={links} trace={step===2}/>}
      <Segment a={O} b={joint} color={indigo} id="u" links={links}/>
      <Segment a={joint} b={p} color={done&&step>=1?ochre:'#77736d'} id="y" links={links}/>
      {done&&step===2&&<circle className="vc-crossing" transform={at(joint)} stroke={indigo} fill="none" r="12" strokeWidth="3"/>}
      <g transform={at(joint)}><text x={p[1]<0?15:-15} y={p[1]<0?-12:24} textAnchor="middle" fill={indigo}>{x===0?'O,A':'A'}</text></g>
      {x!==0&&<text x="139" y={x<0?141:175} textAnchor="middle" fill={indigo}>O</text>}
      <DragPoint at={pixel(done?p:joint)} color={done?green:indigo} hint={!done&&s.turn===0}/>
    </TouchPlot>
    <div className="vi-readout vc-turn-values">
      <span>A = {pair(joint)}</span><span>第二段 {pair([p[0]-x,p[1]])}</span>
      {done&&step>=2?<div className="vc-equation"><Tex math={'Q=('+p+'),\\quad s='+u+',\\quad t='+v}/></div>:
        <div className="vc-equation">目標 Q {pair(p)}　橙向量 (1, 2)</div>}
    </div>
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
  const end=Number((2*a+b).toFixed(2));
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
  const [compare,setCompare]=useState(false);
  const negative=compare&&h===-2;
  const select=(value:number)=>{setCompare(false);move(value);};
  const end=combine([1,2],h);
  const drag=useRef<number|null>(null);
  const track=(e:PointerEvent<SVGSVGElement>)=>{
    const [,y]=read(e);
    setCompare(false);
    change(fit(Math.round(y*10)/20,-2,2));
  };
  const keyStep=(key:string)=>{
    if(key==='ArrowUp'||key==='ArrowRight')change(fit(Math.round(h*20+5)/20,-2,2));
    else if(key==='ArrowDown'||key==='ArrowLeft')change(fit(Math.round(h*20-5)/20,-2,2));
    else if(key==='Home')change(-2);
    else if(key==='End')change(2);
    else return false;
    setCompare(false);return true;
  };
  return <figure className="vi-plane vc-plot" data-panel="parallel">
    <div className="vi-toolbar"><b>圖 3　改變橙向量的方向</b></div>
    <p className="vi-instruction">上下拖曳橙圈，或選下方的方向。小點只列出幾組整數係數的終點。</p>
    <svg viewBox="0 0 364 292" className="vc-incline" role="group"
      aria-label={'橙向量 (1, '+signed(h)+')，原配法終點 '+pair(end)+'，Q (4, 4)，R (4, 0)'+(negative?'，改用係數 3 和負2，經過 (6, 0) 到 Q':'')}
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
      <g opacity={negative?.3:1}>
        <Arrow start={pixel(O)} end={pixel([2,0])} color={indigo}/>
        <Arrow start={pixel([2,0])} end={pixel(end)} color={ochre}/>
      </g>
      {negative&&<g className="vc-rescue">
        <Arrow start={pixel(O)} end={pixel([6,0])} color={indigo} trace/>
        <Arrow start={pixel([6,0])} end={pixel(turnTarget)} color={ochre} trace/>
      </g>}
      <DragPoint at={pixel(end)} color={ochre} hint={!teacher&&s.height===2}/>
      <path d="M250 39V269" stroke="transparent" strokeWidth="52" className="vc-rail" aria-hidden="true"/>
      <circle transform={at(end)} r="19" tabIndex={0} role="slider" className="vc-handle"
        aria-orientation="vertical" aria-label="橙向量的鉛直分量" aria-valuemin={-2} aria-valuemax={2} aria-valuenow={h}
        onKeyDown={e=>{if(keyStep(e.key))e.preventDefault();}}/>
    </svg>
    <div className="vc-slope"><span>橙向量 (1, {signed(h)})</span><span>原配法終點 {pair(end)}</span></div>
    <div className="vi-actions">{[2,0,-2].map((n,i)=>
      <button key={i} className="c3-choice" aria-pressed={h===n&&!negative} onClick={()=>select(n)}>{['右上','水平','右下'][i]}</button>
    )}</div>
    <div className="vc-observe" aria-live="polite">{negative?<><span>橙向量取負兩倍，從 (6, 0) 向左上走到 Q。</span>
      <Tex display math="3(2,0)-2(1,-2)=(4,4)"/></>:<>
      <Tex math={'(2,0)+2(1,'+h+')=('+end+')'}/>
      <p>{h===0?'所有小點落在橫軸上，箭頭停在 R。':h===2?'這組係數恰好能到 Q。':'這組係數到不了 Q。'}</p>
    </>}</div>
    <div className="vc-another">
      <p>當橙向量<b>恰好水平</b>時，改變兩個係數，還能從原點到 Q 嗎？</p>
      <div className="vi-actions">{['到不了','可以，增加第二個係數'].map((label,i)=>
        <button className="c3-choice" key={i} disabled={trial} aria-pressed={trial?i===0:s.outside===i}
          onClick={()=>{select(0);tone(i===0);update({outside:i});}}>{label}</button>)}</div>
      {!trial&&s.outside===1&&<Feedback>水平向量的鉛直分量是 0。乘上任何實數後，能增加高度嗎？</Feedback>}
    </div>
    {trial&&<div className="vi-actions">
      <button className="c3-choice" aria-pressed={negative} onClick={e=>{
        const svg=e.currentTarget.closest('figure')?.querySelector('svg');
        if(svg&&svg.getBoundingClientRect().top<54)svg.scrollIntoView({block:'center',behavior:motion()?'smooth':'instant'});
        setCompare(!negative);move(-2);
      }}>{negative?'比較原配法 (1, 2)':'橙向量朝右下，試用 (3, −2) 到 Q'}</button>
    </div>}
  </figure>;
}

export function Alternative({s,teacher,update,tone}:Props){
  const [error,setError]=useState('');
  const solved=teacher||s.second;
  const answer:Point=teacher?[2,0]:s.alternative;
  const [run,setRun]=useState(0);
  const [sample,setSample]=useState<number|null>(null);
  const play=()=>{if(motion())setRun(n=>n+1);};
  const first=answer[0];
  useEffect(()=>{
    if(!run)return;
    // Vary s continuously along 2s + t = 4. Return to the submitted solution.
    const stops=[first,1,1.5,first];
    let frame=0,start:number|undefined;
    const animate=(now:number)=>{
      // A frame timestamp can precede performance.now() at the moment of the tap.
      start??=now;
      const time=(now-start)/1750,i=Math.floor(time);
      if(i>=3){setSample(null);return;}
      const f=fit((time-i)*1.55,0,1);
      const v=stops[i]+(stops[i+1]-stops[i])*f*f*(3-2*f);
      setSample(Math.round(v*20));
      frame=requestAnimationFrame(animate);
    };
    frame=requestAnimationFrame(animate);
    return ()=>cancelAnimationFrame(frame);
  },[run,first]);
  const [a,b]=sample===null?answer:[sample/20,(80-2*sample)/20];
  const set=(alternative:Point)=>{setError('');update({alternative});};
  const check=()=>{
    const feedback=secondHint(s.alternative);setError(feedback);tone(!feedback);
    if(!feedback){update({second:true});play();}
  };
  return <div className="vi-plane vc-plot" data-panel="alternative">
    <div className="vi-toolbar"><b>終點固定在 R</b>
      {solved&&<button className="c3-link vc-replay" onClick={play}>重播補足過程</button>}</div>
    <p className="vi-instruction">{solved?'第一段多走多少，第二段就少走多少。注意終點始終在綠色虛線上。':'調整係數，讓兩段的水平位移合起來仍是 4。綠色虛線標出 R 的位置。'}</p>
    <HorizontalSum a={a} b={b}/>
    <div className="vc-steppers" aria-hidden={sample!==null}>
      <Stepper name="s" label="第一個係數" min={-1} max={3} value={a} locked={solved} change={n=>set([n,b])}/>
      <Stepper name="t" label="第二個係數" min={-2} max={6} value={b} locked={solved} change={n=>set([a,n])}/>
    </div>
    <div className="vc-result"><Tex math={'2\\times'+(a<0?'('+a+')':a)+'+'+(b<0?'('+b+')':b)+'='+(solved?4:2*a+b)}/></div>
    <div className="vi-actions">{solved?<p className="c3-solution">原來的 <Tex math="(1,2)"/> 和你找到的 <Tex math={'('+answer+')'}/> 都能到 R。</p>:<button className="c3-next" onClick={check}>核對另一組</button>}</div>
    {error&&<Feedback>{error}</Feedback>}
  </div>;
}
