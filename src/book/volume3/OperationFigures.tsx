import { useEffect,useRef,useState,type PointerEvent,type ReactNode } from 'react';
import { Hand } from 'lucide-react';
import { Tex } from '../components/MathFormula';
import { Arrow,DragPoint,green,indigo,ochre } from './VectorPlane';
import { pair,signed,plus,displacement,type Point } from './vectorModel';
import { checkArrow,points,type Task,type Props } from './operationModel';
import type { Links } from './VectorReading';
import { Feedback } from './OperationFeedback';

const unit=44;
const motionAllowed=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches;
const screen=([x,y]:Point):Point=>[142+x*unit,167-y*unit];
const at=(name:string)=>screen(points[name]);
const move=([x,y]:Point)=>'translate('+x+' '+y+')';
const shifts:Record<string,Point>={O:[-14,22],A:[17,5],B:[-13,-10],C:[15,-6],D:[14,15],P:[15,-10],Q:[-15,17]};
const distance=(p:Point,q:Point)=>Math.hypot(...displacement(p,q));

// A control follows the derivation in reading order. On a narrow screen the
// arrows may be just above the viewport when the reader chooses a new walk.
export function showWalk(control:HTMLButtonElement){
  const board=control.closest('.vo-pair')?.querySelector('figure');
  if(!board||matchMedia('(min-width:920px)').matches&&board.getBoundingClientRect().top>=0)return;
  const target=board.dataset.panel==='difference'?board:board.querySelector('svg[role=img]');
  if(!target)return;
  const top=target.getBoundingClientRect().top-64;
  if(top<0)window.scrollBy({top,behavior:motionAllowed()?'smooth':'instant'});
}

// Draw a single barb over each letter, as in the adjacent KaTeX notation.
export function VectorTag({x,y,name,color}:{x:number;y:number;name:string;color:string}){
  const letters=[...name],wide=name.includes('w');
  return <g className="vo-symbol" transform={'translate('+x+' '+y+')'} fill={color} stroke={color}
    textAnchor="middle" data-vector={name} aria-hidden>
    {letters.map((letter,i)=><g key={i} transform={'translate('+(i-(letters.length-1)/2)*16+' 0)'}>
      <text>{letter}</text>
      {letter!=='+'&&letter!=='−'&&<path d={wide?'M-9 -13h18l-4 -4':'M-7 -13h14l-4 -4'}/>}
    </g>)}
  </g>;
}
const readPoint=(e:PointerEvent<SVGSVGElement>,last:boolean):Point=>{
  const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(e.currentTarget.getScreenCTM()!.inverse());
  return [p.x,p.y+(last?44:0)];
};
function grid(transfer:boolean,reverse:boolean){
  const y=transfer?123:167;
  return <g stroke="#deddd5" strokeWidth="1" aria-hidden>
    {Array.from({length:8},(_,i)=><path key={i} d={'M'+(10+i*unit)+' 16V235'}/>)}
    {Array.from({length:5},(_,i)=><path key={i} d={'M10 '+(35+i*unit)+'H337'}/>)}
    <path d={'M10 '+y+'H337 M142 16V235'} stroke="#9f9e98" strokeWidth="1.6"/>
    <path d={'M330 '+(y-4)+'l7 4 -7 4 M138 23l4 -7 4 7'} fill="none" stroke="#84847f" strokeWidth="1.6"/>
    <g fill="#72726d" stroke="none" fontSize="16">
      <text x="345" y={y+5}>x</text><text x="151" y="20">y</text>
      <text x="181" y={y+(transfer?15:reverse?29:19)}>1</text><text x={transfer?124:150} y={y-39}>1</text>
    </g>
  </g>;
}
function DragCue(){
  const cue=useRef<SVGGElement>(null);
  useEffect(()=>{
    const el=cue.current;
    if(!el)return;
    const observer=new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting)return;
      el.classList.add('vo-show-hand');
      observer.disconnect();
    },{rootMargin:'-48px 0px 0px'});
    observer.observe(el);
    return ()=>observer.disconnect();
  },[]);
  return <g ref={cue} className="vo-cue" pointerEvents="none" aria-hidden>
    <Hand x={at('O')[0]+3} y={at('O')[1]+3} width="27" height="27" stroke={ochre} fill="#fff8e8"/>
  </g>;
}

// Move the two terms with their arrows, while the sum stays in the same place.
function SumOrder({swap,links}:{swap:boolean;links:Links}){
  return <div className="vo-order" data-swapped={swap} aria-live="polite">
    <button {...links.link('u')} aria-label="藍向量的坐標表示 (3, 1)"><Tex math="(3,1)"/></button>
    <span>＋</span>
    <button {...links.link('y')} aria-label="橙向量的坐標表示 (−1, 2)"><Tex math="(-1,2)"/></button>
    <button {...links.link('x')} aria-label="和向量的坐標表示 (2, 3)"><Tex math="=(2,3)"/></button>
  </div>;
}

function Comparison({mode,seen,links}:{mode:Props['s']['mode'];seen:boolean;links:Links}){
  return <div className="vo-comparison" aria-live="polite">
    {(seen?[false,true]:[false]).map(diff=>{
      const current=diff===(mode!=='sum');
      const part=(id:string,math:string)=>current&&!(id==='neg'&&mode==='common')
        ?<button {...links.link(id)}><Tex math={math}/></button>:<Tex math={math}/>;
      return <div key={String(diff)} aria-current={current}>
        <b>{diff?'差':'和'}</b>
        <span className="vo-parts">{part('u','(3,1)')} ＋ {diff?part('neg','(1,-2)'):part('y','(-1,2)')} ＝ {part('x',diff?'(4,-1)':'(2,3)')}</span>
      </div>;
    })}
  </div>;
}

function DifferenceReadout({done,playing,path}:{
  done:boolean;playing:boolean;path:string;
}){
  if(!done){
    const drawn=path?displacement(points[path[0]],points[path[1]]):null;
    return <div className="vo-compare-parts" aria-live="polite">
      <span/><span>水平</span><span>鉛直</span>
      <b>所求的差</b>{points.D.map((n,i)=><b key={i}>{signed(n)}</b>)}
      <span>{drawn?'你畫的 '+path[0]+'→'+path[1]:'你的箭頭'}</span>
      {points.D.map((goal,i)=><span key={i} data-miss={!!drawn&&drawn[i]!==goal}>
        {drawn?signed(drawn[i]):'？'}
      </span>)}
    </div>;
  }
  return (
    <div className="vo-verification" data-playing={playing} aria-live="polite">
      <span><Tex math="\overrightharpoon{BA}"/></span>
      <span><Tex math="=-\overrightharpoon{v}"/></span>
      <span><Tex math="+\overrightharpoon{u}"/></span>
      <span><Tex math="=\overrightharpoon{u}-\overrightharpoon{v}"/></span>
    </div>);
}

type Grab={id:number;start:Point;name:string;arrow:boolean};
export function Construction({task,s,update,teacher,tone,links,children}:{
  task:Task;links:Links;children?:(next:ReactNode,proofStep:number)=>ReactNode;
}&Props){
  const add=task==='sum',sub=task==='difference',last=task==='transfer';
  const joined=teacher||s.joined,done=teacher||s[task],exchanged=teacher||s.exchanged;
  const swap=s.swapped;
  const [mode,setMode]=useState(teacher?'common':s.mode);
  const [arriving,setArriving]=useState(false);
  // Only the student's transition needs staging. Resume and teacher views are immediate.
  useEffect(()=>{
    if(!arriving)return;
    const timer=window.setTimeout(()=>setArriving(false),900);
    return ()=>window.clearTimeout(timer);
  },[arriving]);
  const [replay,setReplay]=useState(0);
  const [proofStep,setProofStep]=useState(2);
  const [verified,setVerified]=useState(teacher||s.difference);
  const drawingBoard=useRef<HTMLElement>(null);
  // Match the translation, the walk via O, and the final equality. Replaying
  // the construction never hides the explanation the student has already read.
  useEffect(()=>{
    if(!sub||!replay)return;
    const viaO=window.setTimeout(()=>setProofStep(1),2100);
    const identity=window.setTimeout(()=>{setProofStep(2);setVerified(true);},3760);
    return ()=>{window.clearTimeout(viaO);window.clearTimeout(identity);};
  },[sub,replay]);
  const [trace,setTrace]=useState(false);
  const [touched,setTouched]=useState(false);
  const [from,setFrom]=useState('');
  const [wrong,setWrong]=useState('');
  const [hint,setHint]=useState('');
  const [drag,setDrag]=useState<Point|null>(null);
  const grab=useRef<Grab|null>(null);
  const placing=add&&!joined;
  const common=sub&&mode==='common';
  const drawing=!done&&!arriving&&(add&&joined||common||last);
  const reverse=sub&&mode==='reverse';
  const names=last?'OPQ':common||placing?'OAB':'OABC';
  const answer=add?'OC':last?'PQ':'BA';
  const path=done?answer:wrong;
  const label=add?'圖 1　接續兩段位移':sub?'圖 2　減去一個向量':'圖 3　畫出差向量';
  const closest=(p:Point)=>names.split('').find(n=>distance(p,at(n))<=24)??'';
  const choose=(name:string,first=from)=>{
    setWrong('');setHint('');
    if(placing){
      setTouched(true);
      if(name==='A'){update({joined:true});tone(true);}
      else {tone(false);setHint(name==='B'?'B 是橙箭頭原來的終點。要接續藍箭頭，橙箭頭的起點應該接在哪裡？':'先看藍箭頭走到哪裡，再從那一點接著走。');}
    }else if(drawing){
      if(!first){setFrom(name);return;}
      const feedback=checkArrow(task,first,name);
      setFrom('');tone(!feedback);
      if(feedback){setWrong(first+name);setHint(feedback);}
      else {
        if(motionAllowed()){
          if(sub)setProofStep(0);
          setReplay(1);
        }
        update({[task]:true});
      }
    }
  };
  const handlers={
    onPointerDown(e:PointerEvent<SVGSVGElement>){
      if(!e.isPrimary||e.button!==0||(!placing&&!drawing))return;
      const start=readPoint(e,last),name=closest(start);
      const arrow=placing&&!!(e.target as Element).closest('[data-grab]');
      if(!name&&!arrow)return;
      if(placing)setTouched(true);
      grab.current={id:e.pointerId,start,name,arrow};
      e.currentTarget.setPointerCapture(e.pointerId);
      setHint('');setWrong('');
    },
    onPointerMove(e:PointerEvent<SVGSVGElement>){
      const g=grab.current;
      if(!g||g.id!==e.pointerId)return;
      const p=readPoint(e,last);
      if(g.arrow)setDrag(plus(at('O'),displacement(g.start,p)));
      else if(drawing&&distance(p,g.start)>6){setFrom(g.name);setDrag(p);}
    },
    onPointerUp(e:PointerEvent<SVGSVGElement>){
      const g=grab.current;
      if(!g||g.id!==e.pointerId)return;
      const p=readPoint(e,last),moved=distance(p,g.start)>6;
      grab.current=null;setDrag(null);
      if(g.arrow&&moved)choose(closest(plus(at('O'),displacement(g.start,p))));
      else if(!moved&&g.name)choose(g.name);
      else if(drawing&&closest(p))choose(closest(p),g.name);
      else setHint(placing?'拖曳橙箭頭的圓圈，或點選下方的起點。':'請把箭頭放在有字母的點上。');
    },
    onLostPointerCapture(){grab.current=null;setDrag(null);},
  };
  const vector=(a:string,b:string,color:string,key:string,trace=false,tag?:[number,number,string])=>
    <g {...links.link(key)}>
      <path d={'M'+at(a)+'L'+at(b)} stroke={links.active===key?color:'transparent'} opacity=".18" strokeWidth="19" strokeLinecap="round"/>
      <Arrow start={at(a)} end={at(b)} color={color} trace={trace}/>
      {tag&&<VectorTag x={tag[0]} y={tag[1]} name={tag[2]} color={color}/>}
    </g>;
  const shift=(p:Point)=>({transform:'translate('+p[0]+'px,'+p[1]+'px)'});
  const offset=placing&&drag?displacement(at('O'),drag):displacement(at('O'),at(add&&(!joined||swap)?'O':'A'));
  const showProof=common&&done&&replay>0;
  const next=reverse&&<div className="vi-actions">
    <button className="c3-next" onClick={e=>{
      showWalk(e.currentTarget);
      if(e.currentTarget.matches(':focus-visible'))drawingBoard.current?.focus({preventScroll:true});
      setArriving(!done&&motionAllowed());
      setTrace(false);setMode('common');update({mode:'common'});
    }}>回到共同起點作圖</button>
  </div>;
  const prompt=placing?<>拖曳<b>橙箭頭的圓圈</b>，把兩段路接起來。也可以點圖上的新起點。</>:
    common&&!done&&!from?'在 A、B 之間畫出與虛線 OD 相等的向量。依序點起點、終點，或拖曳作圖。':
    drawing?(from?'已選 '+from+' 為起點。再選終點。':add?'從出發點直達最後抵達的地方，怎麼畫？依序點起點、終點，或拖曳作圖。':
      <>依序點起點、終點，或從起點拖到終點，畫出<Tex math="\overrightharpoon{q}-\overrightharpoon{p}"/>。</>):
    sub&&!common?(reverse?<>從 A 出發，<button {...links.link('y')}>AC</button> 和 <button {...links.link('neg')}>AD</button> 等長、方向相反。<button {...links.link('x')}>綠箭頭 OD</button> 表示兩向量的差。</>:'仍從 O 經 A 到 C。試著把橙箭頭反向。'):
    add?(exchanged?'現在走 O → '+(swap?'B':'A')+' → C。兩種走法的終點相同。':'從 O 經 A 到 C，也可以用一支綠箭頭表示全程的位移。'):
    last?'從 P 到 Q，向左 4 格、向下 3 格。':
    proofStep===0?'平移綠箭頭 OD，讓它從 B 出發。看看終點落在哪裡。':
    proofStep===1?'再從 B 回到 O，沿藍箭頭走到 A。':'直接走 B → A，和經過 O 再到 A，位移相同。';
  return <>
  <figure className="vi-plane vo-board" ref={drawingBoard} tabIndex={sub?-1:undefined}
    data-panel={add?'main':task} data-mode={sub?mode:undefined} data-arriving={arriving||undefined}>
    <div className="vi-toolbar"><b>{label}</b>
      {drawing&&<button className="c3-link" onClick={()=>{setFrom('');setHint('');setWrong('');}}>重畫</button>}
      {common&&done&&<button className="c3-link vo-replay" onClick={()=>{setProofStep(0);setReplay(n=>n+1);}}>重看走法</button>}
    </div>
    <p className="vi-instruction" aria-live="polite"><span key={sub?mode:'walk'}>{prompt}</span></p>
    <svg viewBox="0 0 364 248" className={placing||drawing?'vi-touch':''} role="img"
      aria-label={label+'，'+(common||reverse?names+'D':names).split('').map(n=>n+pair(points[n])).join('、')+
        (last?'':'，藍色 u，橙色 v')+(reverse?'，AD 是負 v':'')+(common?'，虛線 OD 表示 u 減 v':'')+
        (add&&joined?(swap?'，先走 OB 再走 BC':'，先走 OA 再走 AC'):'')+
        (path&&(!sub||common)?'，所畫箭頭 '+path:'')} {...handlers}>
      {grid(last,reverse||common)}
      <g transform={move([0,last?-44:0])}>
        {add&&exchanged&&<polygon points={['O','A','C','B'].map(n=>at(n).join(',')).join(' ')} fill={green} fillOpacity=".055"/>}
        {add&&<g>
          <g className="vo-ghost" opacity=".31" pointerEvents="none" aria-hidden>
            {vector('O','B',ochre,'y')}
            {exchanged&&<>{vector('O','A',indigo,'u')}{vector('B','C',indigo,'u')}{vector('A','C',ochre,'y')}</>}
          </g>
          <g className="vo-slide" style={shift(displacement(at('O'),at(swap?'B':'O')))}>{vector('O','A',indigo,'u',false,[236,160,'u'])}</g>
          <g className={drag?'':'vo-slide'} data-grab={placing?'true':undefined} style={shift(offset)}>
            {vector('O','B',ochre,'y',false,[95,131,'v'])}
            {placing&&<DragPoint at={at('O')} color={ochre} hint={!touched}/>}
          </g>
        </g>}
        {sub&&<g>
          <g key={'base'+replay} className={showProof?'vo-base':''}>
            {vector('O','A',indigo,'u',false,[236,160,'u'])}
            <g className="vo-original">{vector('O','B',ochre,'y',false,mode==='sum'?undefined:[95,131,'v'])}</g>
          </g>
          {!common&&<g className="vo-outward">{vector('A','C',ochre,'y',false,[227,87,'v'])}</g>}
          {mode==='sum'?<g key="sum">
            <g className="vo-second">{vector('O','C',green,'x',trace,[149,96,'u+v'])}</g>
          </g>:<g key="difference">
            <g className="vo-negative">{vector('A','D',ochre,'neg',trace&&!common,[324,151,'−v'])}</g>
            <g className="vo-second vo-reference">{vector('O','D',green,'x',trace&&!common,[245,231,'u−v'])}</g>
            <text className="vo-point-d" x={at('D')[0]+12} y={at('D')[1]+16} fill={green}>D</text>
          </g>}
          {showProof&&<>
              <g key={'slide'+replay} className="vo-moving-difference">{vector('O','D',green,'x')}</g>
              <g key={'steps'+replay} className="vo-proof">
                {vector('B','O',ochre,'neg',true,[85,131,'−v'])}
                <g className="vo-second">{vector('O','A',indigo,'u',true,[236,160,'u'])}</g>
              </g>
          </>}
        </g>}
        {last&&<>{vector('O','P',indigo,'u')}{vector('O','Q',ochre,'y')}</>}
        {path&&(!sub||common)&&<g key={path+replay} className={showProof?'vo-direct':''}>
          {vector(path[0],path[1],done?green:'#ba4835',done?'x':'attempt',done&&replay>0&&!showProof,
            add&&done?[149,96,swap?'v+u':'u+v']:undefined)}
        </g>}
        {drawing&&from&&drag&&<Arrow start={at(from)} end={drag} color={green}/>}
        {names.split('').map(n=><g key={n} transform={move(at(n))} data-node={n}>
          {(drawing||placing)&&<circle r="22" fill="transparent" data-grab={placing&&n==='B'?'true':undefined}/>}
          {drawing&&<circle r="10" fill={from===n?green:'#fff'} fillOpacity={from===n?.5:.15} stroke={green} strokeDasharray={from===n?'':'3 3'}/>}
          <text x={shifts[n][0]} y={last&&n==='O'?-11:shifts[n][1]} textAnchor="middle">{n}</text>
        </g>)}
        {placing&&<circle data-grab="true" cx={at('O')[0]} cy={at('O')[1]} r="19" fill="transparent"/>}
        {placing&&!touched&&<DragCue/>}
      </g>
    </svg>
    {sub&&<Comparison mode={mode} seen={teacher||s.reversed} links={links}/>}
    {(placing||drawing)&&<div className="vi-actions vo-points"><span>{from?'終點':'起點'}</span>
      {names.split('').map(n=><button key={n} className="c3-choice" aria-pressed={from===n} onClick={()=>choose(n)}>{n}</button>)}</div>}
    {hint&&!sub&&<Feedback>{hint}</Feedback>}
    {add&&done&&<SumOrder swap={swap} links={links}/>}
    {sub&&<>
      {common&&!arriving&&<DifferenceReadout key={replay} done={done} playing={showProof} path={path}/>}
      {hint&&<Feedback>{hint}</Feedback>}
      <div className="vi-actions">
        {!common&&<button className="c3-choice" onClick={()=>{
          const next=reverse?'sum':'reverse';
          setTrace(true);setMode(next);update({reversed:true,mode:next});
        }}>{reverse?'還原第二段':'把第二段反向'}</button>}
        {common&&<button className="c3-link" onClick={()=>{
          setMode('reverse');update({mode:'reverse'});setHint('');setFrom('');setWrong('');setReplay(0);setProofStep(2);
          if(done)setVerified(true);
        }}>回看首尾相接</button>}
      </div>
    </>}
  </figure>
  {children?.(next,verified?2:proofStep)}
  </>;
}
