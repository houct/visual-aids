import { useEffect,useRef,useState,type PointerEvent } from 'react';
import { Hand } from 'lucide-react';
import { Tex } from '../components/MathFormula';
import { Arrow,DragPoint,green,indigo,ochre } from './VectorPlane';
import { pair,signed,plus,displacement,type Point } from './vectorModel';
import { checkArrow,points,type Task,type Props } from './operationModel';
import type { Links } from './VectorReading';
import { Feedback } from './OperationFeedback';

const unit=44;
const screen=([x,y]:Point):Point=>[142+x*unit,167-y*unit];
const at=(name:string)=>screen(points[name]);
const move=([x,y]:Point)=>'translate('+x+' '+y+')';
const shifts:Record<string,Point>={O:[-14,22],A:[17,5],B:[-13,-10],C:[15,-6],D:[14,15],P:[15,-10],Q:[-15,17]};
const distance=(p:Point,q:Point)=>Math.hypot(...displacement(p,q));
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
    <button {...links.link('u')} aria-label="藍箭頭的分量"><Tex math="(3,1)"/></button>
    <span>＋</span>
    <button {...links.link('y')} aria-label="橙箭頭的分量"><Tex math="(-1,2)"/></button>
    <button {...links.link('x')} aria-label="全程的分量"><Tex math="=(2,3)"/></button>
  </div>;
}

function DifferenceReadout({mode,seen,done,playing,path}:{
  mode:Props['s']['mode'];seen:boolean;done:boolean;playing:boolean;path:string;
}){
  if(mode==='common'&&!done){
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
  if(mode==='common')return (
    <div className="vo-verification" data-playing={playing} aria-live="polite">
      <span><Tex math="\overrightharpoon{BA}"/></span>
      <span><Tex math="=-\overrightharpoon{v}"/></span>
      <span><Tex math="+\overrightharpoon{u}"/></span>
      <span><Tex math="=\overrightharpoon{u}-\overrightharpoon{v}"/></span>
    </div>);
  return <div className="vo-comparison" aria-live="polite">
    <div aria-current={mode==='sum'}><b>和</b><Tex math="(3,1)+(-1,2)=(2,3)"/></div>
    {seen&&<div aria-current={mode==='reverse'}><b>差</b><Tex math="(3,1)+(1,-2)=(4,-1)"/></div>}
  </div>;
}

type Grab={id:number;start:Point;name:string;arrow:boolean};
export function Construction({task,s,update,teacher,tone,links}:{task:Task;links:Links}&Props){
  const add=task==='sum',sub=task==='difference',last=task==='transfer';
  const joined=teacher||s.joined,done=teacher||s[task],exchanged=teacher||s.exchanged;
  const swap=s.swapped;
  const [mode,setMode]=useState(teacher?'common':s.mode);
  const [replay,setReplay]=useState(0);
  const [trace,setTrace]=useState(false);
  const [touched,setTouched]=useState(false);
  const [from,setFrom]=useState('');
  const [wrong,setWrong]=useState('');
  const [hint,setHint]=useState('');
  const [drag,setDrag]=useState<Point|null>(null);
  const grab=useRef<Grab|null>(null);
  const placing=add&&!joined;
  const common=sub&&mode==='common';
  const drawing=!done&&(add&&joined||common||last);
  const reverse=sub&&mode==='reverse';
  const names=last?'OPQ':common||placing?'OAB':reverse?'OABD':'OABC';
  const answer=add?'OC':last?'PQ':'BA';
  const path=done?answer:wrong;
  const label=add?'圖 1　接續兩段位移':sub?'圖 2　減去一個向量':'圖 4　畫出差向量';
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
      else {setReplay(1);update({[task]:true});}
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
  const vector=(a:string,b:string,color:string,key:string,trace=false)=>
    <g {...links.link(key)}>
      <path d={'M'+at(a)+'L'+at(b)} stroke={links.active===key?color:'transparent'} opacity=".18" strokeWidth="19" strokeLinecap="round"/>
      <Arrow start={at(a)} end={at(b)} color={color} trace={trace}/>
    </g>;
  const shift=(p:Point)=>({transform:'translate('+p[0]+'px,'+p[1]+'px)'});
  const offset=placing&&drag?displacement(at('O'),drag):displacement(at('O'),at(add&&(!joined||swap)?'O':'A'));
  const showProof=common&&done&&replay>0;
  const prompt=placing?<>拖曳<b>橙箭頭的圓圈</b>，把兩段路接起來。也可以點圖上的新起點。</>:
    drawing?(from?'已選 '+from+' 為起點。再選終點。':add?'從出發點直達最後抵達的地方，怎麼畫？依序點起點、終點，或拖曳作圖。':
      <>依序點起點、終點，或從起點拖到終點，畫出{last?<Tex math="\overrightharpoon{q}-\overrightharpoon{p}"/>:<Tex math="\overrightharpoon{u}-\overrightharpoon{v}"/>}。</>):
    sub&&!common?(reverse?'橙箭頭反向，長度不變。綠箭頭表示兩向量的差。':'比較相加和相減時，第二段有什麼不同。'):
    add?(exchanged?'現在走 O → '+(swap?'B':'A')+' → C。兩種走法的終點相同。':'綠箭頭表示全程的位移。試試先走橙箭頭。'):
    last?'從 P 到 Q，向左 4 格、向下 3 格。':'把綠箭頭 OD 平移到 B，剛好指向 A。再看從 B 經 O 到 A 的兩段路。';
  return <figure className="vi-plane vo-board" data-panel={add?'main':task}>
    <div className="vi-toolbar"><b>{label}</b>
      {drawing&&<button className="c3-link" onClick={()=>{setFrom('');setHint('');setWrong('');}}>重畫</button>}
      {common&&done&&<button className="c3-link vo-replay" onClick={()=>setReplay(n=>n+1)}>重看走法</button>}
    </div>
    <p className="vi-instruction" aria-live="polite">{prompt}</p>
    <svg viewBox="0 0 364 248" className={placing||drawing?'vi-touch':''} role="img"
      aria-label={label+'，'+(common&&done?'OABD':names).split('').map(n=>n+pair(points[n])).join('、')+
        (add&&joined?(swap?'，先走 OB 再走 BC':'，先走 OA 再走 AC'):'')+
        (path&&(!sub||common)?'，所畫箭頭 '+path:'')} {...handlers}>
      {grid(last,reverse||common&&done)}
      <g transform={move([0,last?-44:0])}>
        {add&&exchanged&&<polygon points={['O','A','C','B'].map(n=>at(n).join(',')).join(' ')} fill={green} fillOpacity=".055"/>}
        {add&&<g>
          {joined&&<g opacity=".35">{vector('O','B',ochre,'y')}{exchanged&&<>{vector('O','A',indigo,'u')}{vector('B','C',indigo,'u')}{vector('A','C',ochre,'y')}</>}</g>}
          <g className="vo-slide" style={shift(displacement(at('O'),at(swap?'B':'O')))}>{vector('O','A',indigo,'u')}</g>
          <g className={drag?'':'vo-slide'} data-grab={placing?'true':undefined} style={shift(offset)}>
            {vector('O','B',ochre,'y')}
            {placing&&<DragPoint at={at('O')} color={ochre} hint={!touched}/>}
          </g>
        </g>}
        {sub&&<g key={replay}>
          <g className={showProof?'vo-base':''}>
            {vector('O','A',indigo,'u')}
            <g opacity={common?1:.32}>{vector('O','B',ochre,'y')}</g>
          </g>
          {!common&&<g key={mode}>
            {vector('A',reverse?'D':'C',ochre,'y',trace)}
            <g className="vo-second">{vector('O',reverse?'D':'C',green,'x',trace)}</g>
          </g>}
          {common&&done&&<>
            <g className="vo-reference">
              <path d={'M'+at('O')+'L'+at('D')} stroke={green} strokeWidth="2" strokeDasharray="6 5"/>
              <path d={'M'+at('D')+'l-12 2 2 -9Z'} fill={green}/>
              <text x={at('D')[0]+8} y={at('D')[1]+12} fill={green}>D</text>
            </g>
            {showProof&&<>
              <g className="vo-moving-difference">{vector('O','D',green,'x')}</g>
              <g className="vo-proof">
                {vector('B','O',ochre,'y',true)}
                <g className="vo-second">{vector('O','A',indigo,'u',true)}</g>
              </g>
            </>}
          </>}
        </g>}
        {last&&<>{vector('O','P',indigo,'u')}{vector('O','Q',ochre,'y')}</>}
        {path&&(!sub||common)&&<g key={path+replay} className={showProof?'vo-direct':''}>
          {vector(path[0],path[1],done?green:'#ba4835','x',done&&replay>0&&!showProof)}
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
    {(placing||drawing)&&<div className="vi-actions vo-points"><span>{from?'終點':'起點'}</span>
      {names.split('').map(n=><button key={n} className="c3-choice" aria-pressed={from===n} onClick={()=>choose(n)}>{n}</button>)}</div>}
    {hint&&!sub&&<Feedback>{hint}</Feedback>}
    {add&&done&&<>
      <SumOrder swap={swap} links={links}/>
      <div className="vi-actions">
      <button className={exchanged?'c3-choice':'c3-next'} onClick={()=>update({exchanged:true,swapped:!swap})}>
        {swap?'改走 O → A → C':exchanged?'改走 O → B → C':'交換相加順序'}</button>
      </div>
    </>}
    {sub&&<>
      <DifferenceReadout key={replay} mode={mode} seen={teacher||s.reversed} done={done} playing={showProof} path={path}/>
      {hint&&<Feedback>{hint}</Feedback>}
      <div className="vi-actions">
        {!common&&<button className="c3-choice" onClick={()=>{
          const next=reverse?'sum':'reverse';
          setTrace(true);setMode(next);update({reversed:true,mode:next});
        }}>{reverse?'還原第二段':'把第二段反向'}</button>}
        {(s.reversed||teacher)&&<button className={common?'c3-link':'c3-next'} onClick={()=>{
          const next=common?'reverse':'common';
          setMode(next);update({mode:next});setHint('');setFrom('');setWrong('');setReplay(0);
        }}>
          {common?'回看首尾相接':'回到共同起點作圖'}</button>}
      </div>
    </>}
  </figure>;
}
