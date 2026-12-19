import { useVectorCue } from './VectorNarrator';
import { useLessonLinks } from './vectorReferences';
import { components, pq, transfer, type Point } from './vectorModel';

// Only the narrated overlay moves. All drag targets stay at the learner's coordinates.
export function Trace({path,ink,draw=true}:{path:string;ink:string;draw?:boolean}){
  return <path className={draw?'vn-trace':undefined} pathLength="1" d={path}
    fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" pointerEvents="none"/>;
}

export function Street(){
  const {beat,part,pilot,focus,extended}=useVectorCue();
  const {link}=useLessonLinks();
  return <svg className="vn-street" viewBox="0 0 320 175" role="img" aria-label="從同一路口出發，一人向東三公里，另一人向北三公里">
    {Array.from({length:12},(_,i)=><rect key={i} x={96+38*(i%4)} y={25+38*Math.floor(i/4)} width="28" height="28" fill={i%3?'#e2ece7':'#d7e7de'} rx="5"/>)}
    <path d="M91 15V134H257" stroke="#a7bbb6" strokeDasharray="4 4" fill="none"/>
    {pilot&&<g strokeWidth="19" strokeLinecap="round" fill="none" aria-hidden="true">
      <path className="vo-light" d="M91 134H200" stroke="#c2c0ff" opacity={focus==='east'||focus==='both'?1:0}/>
      <path className="vo-light" d="M91 134V25" stroke="#8edbc5" opacity={focus==='north'||focus==='both'?1:0}/>
      <circle className="vo-light" cx="91" cy="134" r="11" stroke="#e9be57" opacity={focus==='cross' ? .72:0}/>
    </g>}
    <g fill="#4947be"><Trace path="M91 134H200" ink="#4947be" draw={false}/>
      <path d="M205 134l-12-7v14z"/><text x="215" y="140">東</text><text x="123" y="158">3 km</text></g>
    <g fill="#087a68"><Trace path="M91 134V25" ink="#087a68" draw={false}/>
      <path d="M91 20l-7 12h14z"/><text x="61" y="25">北</text><text x="34" y="83">3 km</text></g>
    {beat===1&&<g aria-hidden="true" className="vn-route">
      <circle cx="91" cy="134" r="9" fill="#665bdd" style={{transform:'translateX(calc(109px * var(--vn-p)))',opacity:part===1?1:0}}/>
      <circle cx="91" cy="134" r="9" fill="#087a68" style={{transform:'translateY(calc(-109px * var(--vn-p)))',opacity:part===2?1:0}}/>
    </g>}
    <circle cx="91" cy="134" r="6" fill="white" stroke="#26333e" strokeWidth="3"/><text x="42" y="141">路口</text>
    {extended&&<g fill="transparent">
      <rect {...link('east')} x="107" y="116" width="132" height="50"/>
      <rect {...link('north')} x="30" y="8" width="78" height="108"/>
      <rect {...link('cross')} x="36" y="116" width="71" height="38"/>
    </g>}
  </svg>;
}

export function PracticeSketch({final}:{final:boolean}){
  const {beat,file,part}=useVectorCue();
  const terms=final?transfer:pq;
  const [dx,dy]=components(terms);
  const unit=final?26:10;
  const [x,y]:Point=final?[214,130]:[120,20];
  const u=x+unit*dx,v=y-unit*dy;
  const horizontal=final?file==='31b'&&part===0:beat===27&&part%2===0;
  const vertical=final?file==='31b'&&part===1:beat===27&&!horizontal;
  const name=(j:number)=>(final?'AB':'PQ')[j]+' ('+terms[0][j]+', '+terms[1][j]+')';
  const angle=Math.atan2(v-y,u-x)*180/Math.PI;
  return <svg className="vn-sketch" viewBox="0 0 320 164" role="img" aria-label={name(0)+' 到 '+name(1)}>
    <path d={'M'+x+' '+y+'H'+u+'V'+v} fill="none" stroke="#c3c6b6" strokeDasharray="4 4" strokeWidth="2"/>
    <Trace path={'M'+x+' '+y+'L'+u+' '+v} ink="#4947be" draw={false}/>
    <path transform={`translate(${u} ${v}) rotate(${angle})`} d="M0 0L-14 -6V6Z" fill="#4947be"/>
    {((!final&&beat===28)||(final&&file==='31a'&&part===0))&&<Trace path={'M'+x+' '+y+'L'+u+' '+v} ink="#9989f6"/>}
    {horizontal&&<Trace path={'M'+x+' '+y+'H'+u} ink="#087a68"/>}
    {vertical&&<Trace path={'M'+u+' '+y+'V'+v} ink="#b45714"/>}
    <g fill="#4947be">
      <circle cx={x} cy={y} r="5"/><circle cx={u} cy={v} r="5"/>
      <text x={x+(final?10:-10)} y={y+5} textAnchor={final?'start':'end'}>{name(0)}</text>
      <text x={u+(final?-10:10)} y={v+5} textAnchor={final?'end':'start'}>{name(1)}</text>
    </g>
  </svg>;
}
