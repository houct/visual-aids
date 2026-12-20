import { useVectorCue } from './VectorNarrator';
import { useLessonLinks } from '../components/guidedReading/FigureReferences';

// Only the narrated overlay moves. All drag targets stay at the learner's coordinates.
export function Trace({path,ink,draw=true}:{path:string;ink:string;draw?:boolean}){
  return <path className={draw?'vn-trace':undefined} pathLength="1" d={path}
    fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" pointerEvents="none"/>;
}

export function Street(){
  const {beat,part,focus}=useVectorCue();
  const {link}=useLessonLinks();
  return <svg className="vn-street" viewBox="0 0 320 175" role="img" aria-label="從同一路口出發，一人向東三公里，另一人向北三公里">
    {Array.from({length:12},(_,i)=><rect key={i} x={96+38*(i%4)} y={25+38*Math.floor(i/4)} width="28" height="28" fill={i%3?'#e2ece7':'#d7e7de'} rx="5"/>)}
    <path d="M91 15V134H257" stroke="#a7bbb6" strokeDasharray="4 4" fill="none"/>
    <g strokeWidth="19" strokeLinecap="round" fill="none" aria-hidden="true">
      <path className="vo-light" d="M91 134H200" stroke="#c2c0ff" opacity={focus==='east'||focus==='both'?1:0}/>
      <path className="vo-light" d="M91 134V25" stroke="#8edbc5" opacity={focus==='north'||focus==='both'?1:0}/>
      <circle className="vo-light" cx="91" cy="134" r="11" stroke="#e9be57" opacity={focus==='cross' ? .72:0}/>
    </g>
    <g fill="#4947be"><Trace path="M91 134H200" ink="#4947be" draw={false}/>
      <path d="M205 134l-12-7v14z"/><text x="215" y="140">東</text><text x="123" y="158">3 km</text></g>
    <g fill="#087a68"><Trace path="M91 134V25" ink="#087a68" draw={false}/>
      <path d="M91 20l-7 12h14z"/><text x="61" y="25">北</text><text x="34" y="83">3 km</text></g>
    {beat===1&&<g aria-hidden="true" className="vn-route">
      <circle cx="91" cy="134" r="9" fill="#665bdd" style={{transform:'translateX(calc(109px * var(--vn-p)))',opacity:part===1?1:0}}/>
      <circle cx="91" cy="134" r="9" fill="#087a68" style={{transform:'translateY(calc(-109px * var(--vn-p)))',opacity:part===2?1:0}}/>
    </g>}
    <circle cx="91" cy="134" r="6" fill="white" stroke="#26333e" strokeWidth="3"/><text x="42" y="141">路口</text>
    <g fill="transparent">
      <rect {...link('east')} x="107" y="116" width="132" height="50"/>
      <rect {...link('north')} x="30" y="8" width="78" height="108"/>
      <rect {...link('cross')} x="36" y="116" width="71" height="38"/>
    </g>
  </svg>;
}
