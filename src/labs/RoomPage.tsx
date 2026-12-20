import {useLayoutEffect,useRef} from 'react';
import {ArrowLeft,ArrowRight, ChevronRight, PenTool} from 'lucide-react';
import {stationHref, vectorRoom, type VectorStation} from '../data/labs';
import {resumeMix} from './vector2d/stations/mix/activity';
import './workspace/stations.css';
import './workspace/room.css';

// This is a return position, not a drawing. Keep it local to this tab's navigation.
let returnTo: {id:string; y:number; preview:boolean}|undefined;

function Cover({id}:{id:VectorStation['id']}){
  // Each miniature is a reading of the same drawing language as the live experiment.
  const arrow=(x:number,y:number,a:number,b:number,color:string)=>{
    const angle=Math.atan2(b-y,a-x)*180/Math.PI, length=Math.hypot(b-y,a-x);
    return <g transform={'translate('+x+' '+y+') rotate('+angle+')'} fill={color}>
      <path d={'M0 -5 H'+(length-22)+' v-8 L'+length+' 0 l-28 13 v-8 H0Z'}/>
    </g>;
  };
  const blue='#3954d9', green='#009477', orange='#e76c2b';
  const goal=<g transform="translate(339 60)">
    <circle r="27" stroke="#cc4178" strokeWidth="3" strokeDasharray="6 6" fill="#ffeff5"/>
    <circle r="7" fill="#cc4178"/><text x="29" y="-8" fill="#ac3165">P</text>
  </g>;
  return <svg className="ml-cover" viewBox="0 0 500 340" aria-hidden="true">
    <g fill="none" stroke="#7290cb" opacity=".4" strokeWidth="1.2">
      {[0,1,2,3,4,5,6].map(i=><path key={i} d={'M40 '+(5+i*55)+'h440 M'+(119+i*55)+' 5v330'}/>)}
      <path d="M64 5V335"/>
    </g>
    {id==='mix'&&<>
      <path d="M119 280 229 60H339L229 280Z" fill="#8fe4ca" opacity=".42"/>
      <path d="M119 280 174 170H394L339 280Z" fill="#637cf1" opacity=".16"/>
      <path d="M119 280 229 60H339M174 170H394L339 280" fill="none" stroke="#6087ae" strokeWidth="2" strokeDasharray="6 8"/>
      <path d="M119 280 229 280 284 170Z" fill="#fff" opacity=".74"/>
      <path d="M284 170 339 60" stroke={green} strokeWidth="4" strokeDasharray="7 8"/>
      {goal}{arrow(119,280,229,280,blue)}{arrow(229,280,284,170,green)}{arrow(119,280,284,170,orange)}
      <circle cx="284" cy="170" r="7" fill="white" stroke={orange} strokeWidth="4"/>
      <text x="161" y="316" fill={blue}>u</text><text x="274" y="242" fill={green}>v</text>
      <text x="235" y="160" fill="#bc4e17">Q</text>
    </>}
    {id==='move'&&<>
      <path d="M119 280 229 170M284 170 394 60" stroke="#8298c1" strokeWidth="3" strokeDasharray="6 7"/>
      {arrow(119,280,284,170,blue)}{arrow(229,170,394,60,blue)}</>}
    {id==='relay'&&<>
      <path d="M119 280 229 60 394 170" stroke="#8191b6" strokeWidth="3" fill="none" strokeDasharray="8 8"/>
      {arrow(119,280,284,280,blue)}{arrow(284,280,394,170,green)}{arrow(119,280,394,170,orange)}</>}
    {id==='shadow'&&<>
      <path d="M284 60V280H119Z" fill="#addfd8" opacity=".65"/>
      <path d="M284 60V280h-20v-20h20" stroke={green} strokeWidth="3" strokeDasharray="6 4" fill="none"/>
      {arrow(119,280,394,280,green)}{arrow(119,280,284,60,blue)}{arrow(119,280,284,280,orange)}</>}
    {id==='extrema'&&<>
      <path d="M339 280A220 220 0 0 0 119 60L119 280Z" fill="#ffdc94" fillOpacity=".55" stroke={orange} strokeWidth="3"/>
      {arrow(119,280,394,280,blue)}{arrow(119,280,229,89,green)}</>}
    {id==='area'&&<>
      <path d="M119 280 229 60H449L339 280Z" fill="#9cc9fc" stroke={blue} strokeWidth="3"/>
      <path d="M119 60H339V280H119Z" fill="white" fillOpacity=".45" stroke={green} strokeWidth="3" strokeDasharray="7 6"/>
      {arrow(119,280,339,280,blue)}{arrow(119,280,229,60,green)}</>}
    <circle cx="119" cy="280" r="9" stroke="#233c63" strokeWidth="5" fill="white"/>
  </svg>;
}

export default function RoomPage({preview}:{preview:boolean}){
  const last=resumeMix(preview);
  const room=useRef<HTMLElement>(null);
  useLayoutEffect(()=>{
    if(!returnTo||preview!==returnTo.preview)return;
    const target=returnTo;
    const frame=requestAnimationFrame(()=>{
      room.current?.querySelector<HTMLElement>('[data-return="'+target.id+'"]')?.focus({preventScroll:true});
      window.scrollTo(0,target.y);
      returnTo=undefined;
    });
    return ()=>cancelAnimationFrame(frame);
  },[preview]);
  const remember=(id:string)=>{returnTo={id,y:window.scrollY,preview}};
  return <main ref={room} className="ml-page ml-room">
    <header className="ml-bar">
      <svg aria-hidden="true" className="ml-mark" viewBox="0 0 42 42">
        <path fill="#4055d3" d="M1 31 14 6H36L23 31Z"/><path fill="#00a587" d="M6 36 19 11H41L28 36Z"/>
        <path fill="#203e9e" d="M6 36 19 11H33.4L23 31H8.6Z"/>
        <path d="M13 26 26 19M20 17 28 18 25 25" stroke="white" strokeWidth="2.8" fill="none"/>
      </svg>
      <h1>{vectorRoom.title}</h1>
      <a href="#/book?lab=room"><ArrowLeft/>回活課本</a>
    </header>
    <div className="ml-shelf">
      <p className="ml-chapter">{vectorRoom.chapter}{preview?'　／　設計預覽':''}</p>
      <div className="ml-invitation">
        <h2>今天想試試什麼？</h2>
        {last&&<a href={last.href} onClick={()=>remember('mix')}>
          接續上次實驗 · {last.title}<ArrowRight size={17}/>
        </a>}
      </div>
      <div className={preview?'ml-displays is-preview':'ml-displays'}>
        {vectorRoom.stations.filter(s=>s.ready||preview).map(s=>{
          const content=<>
            <div className="ml-cover-info">
              <div className="ml-topic">{s.topic}</div>
              <h3>{s.title}</h3>
              <p>{s.question}</p>
              <span className="ml-open">{s.ready?<>開始實驗 <ArrowRight size={19}/></>:'規劃中'}</span>
            </div>
            <Cover id={s.id}/>
          </>;
          return s.ready?<a key={s.id} className="ml-display" href={stationHref(s.id,preview)}
            data-return={s.id} onClick={()=>remember(s.id)}>{content}</a>:
            <article className="ml-display" key={s.id}>{content}</article>;
        })}
      </div>
      <a href={vectorRoom.base+'?mode=free'} className="ml-advanced" data-return="free" onClick={()=>remember('free')}>
        <span className="ml-pen"><PenTool size={23}/></span>
        <div><h3>自由畫布 <small>進階工具</small></h3><p>自己畫向量、組合圖形，或開啟已儲存的作品。</p></div>
        <ChevronRight size={21}/>
      </a>
    </div>
  </main>;
}
