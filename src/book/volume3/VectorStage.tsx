import { useEffect,useRef,useState,type PointerEvent } from 'react';
import { Undo2 } from 'lucide-react';
import { Tex } from '../components/MathFormula';
import { FigureRef as Ref } from '../components/guidedReading/FigureReferences';
import { GlossaryWord as Term } from '../components/guidedReading/ReadingGlossary';
import { Listen } from '../components/guidedReading/GuidedLesson';
import { useIllustration } from '../components/guidedReading/Illustration';
import { Caption,Dot,grid,Label,Mark,Plane,Ray,Spot,shift,ink,rust,teal,O,P,Q,S } from './VectorDrawing';
import { displacement,equal,pair,plus,type Point } from './vectorModel';

const stage=grid(53,180,44);
const origin=stage(O), start=stage(S), fixed=stage(P), end=stage(Q);

function Rehearsal({second=false}:{second?:boolean}){
  const {cue,focus}=useIllustration();
  return <div className="vb-rehearsal">
    <p><b>{second?'第二次':'第一次'}</b>{second?'從 S (1, −1) 出發':'從原點 O 出發'}</p>
    <svg viewBox="0 14 312 240" role="img" data-refs={second?'fixed moved source':'together'}
      aria-label={second?'甲從 S 到 P，乙從 S 到 Q，距離相等，方向不同':'從 O 出發，甲和乙都到達 P (3, 2)'}>
      <Plane project={stage} bounds={[0,5,-1,3]} skipX={second?[1,2,4]:[]}/>
      {second?<><g fill="none" strokeWidth={focus==='legs'?2.9:1.5} strokeDasharray="5 4">
        <path d="M97 224V92H185" stroke={rust}/><path d="M97 224H229V136" stroke={teal}/>
      </g>
      <Ray from={start} to={fixed} color={rust} id="fixed" lit={focus==='compare'}>
        <Label at={fixed} dy={-13}>甲　P (3, 2)</Label>
      </Ray>
      <Ray from={start} to={end} color={teal} id="moved" lit={focus==='compare'}>
        <Label at={end} dx={22} dy={-12}>乙　Q (4, 1)</Label>
      </Ray>
      <Mark id="source" color={ink}><Dot at={start}/><Label at={start} dx={8} dy={21} anchor="start">S (1, −1)</Label></Mark>
      {cue==='changeStart'&&<Spot from={origin} to={start} color={ink}/>}
      {cue==='split'&&<><Spot from={start} to={fixed} color={rust}/><Spot from={start} to={end} color={teal}/></>}
      </>:<Ray from={origin} to={fixed} id="together" lit={focus==='atP'}>
        <Dot at={origin}/><Label at={fixed} dy={-14} dx={-6}>甲、乙　P (3, 2)</Label>
        {cue==='together'&&<Spot from={origin} to={fixed}/>}
      </Ray>}
    </svg>
  </div>;
}

export function StageOpening(){
  return <section id="rehearsal">
    <div className="vb-directions">
      <h2><span>同樣寫著 <Tex math="(3,2)"/>，</span><span>光點會落在同一處嗎？<Listen from={1}/></span></h2>
      <p className="book-prose" data-say="card">校慶彩排時，兩位燈光師各拿到一張只寫著 <Tex math="(3,2)"/> 的紙條。舞臺地板上用方格標出<Term id="平面坐標"/>，每格邊長 1 公尺。從上方看，向右是 <Tex math="x"/> 軸的正向，向上是 <Tex math="y"/> 軸的正向。</p>
      <div className="vb-quotes">
        <p data-say="readA"><Ref id="fixed">甲</Ref>「把光點移到 <Tex math="(3,2)"/> 這個位置。」</p>
        <p data-say="readB"><Ref id="moved">乙</Ref>「讓光點從現在的位置向右移 3 格、向上移 2 格。」</p>
      </div>
    </div>
    <p className="book-prose">第一次，兩個光點都從原點 <Tex math="O"/> 出發，恰好疊在 <Ref id="together">P</Ref>。第二次，兩人都改從 <Ref id="source">S (1, −1)</Ref> 出發。紙條沒換，光點卻分開了。</p>
    <figure className="vb-figure vb-stage">
      <div className="vb-pair"><Rehearsal/><Rehearsal second/></div>
      <Caption number={1} title="兩次彩排只換了起點" sequence={[['together',1900],['changeStart',1050],['split',2200],['legs',1200],['compare',1350]]}/>
    </figure>
    <div className="vb-meaning">
      <p className="book-prose">對甲來說，紙條指定了<b>終點</b>，所以換了起點，光點仍落在 <Ref id="fixed">P (3, 2)</Ref>。對乙來說，紙條指定了<b>怎麼移動</b>。從 S 向右移 3 格、向上移 2 格，就到了 <Ref id="moved">Q (4, 1)</Ref>。</p>
      <h3>第二次彩排，哪一個光點離起點比較遠？</h3>
      <p className="book-prose">從 S 看，甲的光點在右方 2 格、上方 3 格，乙的在右方 3 格、上方 2 格。沿著圖中的虛線看，兩個直角三角形的兩股長都是 2 和 3，所以斜邊一樣長。</p>
      <h3>位移有大小，也有方向</h3>
      <p className="book-prose" data-say="vector">從起點到終點，位置的改變稱為<Term id="位移"/>。第二次彩排時，兩個光點的位移雖然一樣大，從 S 指向 P 和從 S 指向 Q 的方向卻不同。要說清楚這兩次位移，光說距離還不夠。</p>
      <p className="book-prose" data-say="quantity">像位移、速度、力這樣，兼有<b>大小</b>和<b>方向</b>的量，稱為<Term id="向量"/>。</p>
    </div>
  </section>;
}

const desk=grid(84,185,44);
const o=desk(O),p=desk(P),s=desk(S),q=desk(Q);
const arrows:Record<string,Point>={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]};
const limit=([x,y]:Point):Point=>[Math.max(-1,Math.min(2,x)),Math.max(-2,Math.min(1,y))];
const paperSequence=[['op',900],['slide',2100],['tips',950],['trails',1900]] as const;
function cursor(e:PointerEvent<SVGGElement>):Point{
  const point=new DOMPoint(e.clientX,e.clientY).matrixTransform(e.currentTarget.ownerSVGElement!.getScreenCTM()!.inverse());
  return [point.x/44,-point.y/44];
}

export function TracingPaper({position,move}:{position:Point;move:(p:Point)=>void}){
  const {cue,focus,handOver}=useIllustration();
  const [preview,setPreview]=useState<Point>();
  const drag=useRef<{pointer:number;offset:Point;start:Point}|null>(null);
  const grip=useRef<SVGGElement>(null);
  useEffect(()=>{
    // Some mobile browsers pan the document over an SVG child even after
    // pointer capture. Keep normal page scrolling everywhere off the grip.
    const el=grip.current!;
    const hold=(e:TouchEvent)=>{if(e.touches.length===1&&e.cancelable)e.preventDefault()};
    el.addEventListener('touchstart',hold,{passive:false});
    return ()=>el.removeEventListener('touchstart',hold);
  },[]);
  const demonstrating=['op','slide','bothArrows','size','firstP','tips','trails','trailO','trailP','sq'].includes(cue);
  const current=preview??(demonstrating?S:position);
  const original=equal(current,S),tip=plus(current,P);
  const tail=desk(current),head=desk(tip);
  const onPaper=cue==='slide'||cue==='slideX';
  const showTrace=focus==='trails'||focus==='tips';
  function begin(e:PointerEvent<SVGGElement>){
    if(!e.isPrimary||e.button!==0)return;
    handOver();
    drag.current={pointer:e.pointerId,offset:displacement(cursor(e),current),start:current};
    e.currentTarget.setPointerCapture(e.pointerId);
    setPreview(current);
  }
  function update(e:PointerEvent<SVGGElement>,end=false){
    if(e.pointerId!==drag.current?.pointer)return;
    const initial=drag.current.start;
    const next=limit(plus(cursor(e),drag.current.offset));
    const snap=Math.hypot(next[0]-1,next[1]+1)<.22?S:next;
    if(end){
      drag.current=null;
      setPreview(undefined);
      const final=snap.map(Math.round) as Point;
      if(!equal(final,initial))move(final);
    }else setPreview(snap);
  }
  const rounded=current.map(Math.round) as Point;
  return <figure className="vb-figure vb-paper">
    <svg viewBox="0 16 350 286" role="group" aria-label="圖 2　平移整支箭頭，箭尾與箭尖移動相同距離" data-refs="op origin firstP size sq trailO trailP">
      <Plane project={desk} bounds={[-1,5,-2,3]} skipX={[1,2,4]} skipY={[-1,1]}/>
      <Ray id="op" from={o} to={p} lit={focus==='size'||focus==='bothArrows'}>
        <Label at={p} dx={-2} dy={-14}>P (3, 2)</Label>
      </Ray>
      <Mark id="origin"><Dot at={o}/><circle cx={o[0]} cy={o[1]} r="12" fill="transparent"/></Mark>
      <Mark id="firstP"><circle cx={p[0]} cy={p[1]} r="12" fill="transparent"/><Dot at={p}/></Mark>
      <Mark id="size"><Label at={o} dx={54} dy={-57}>長度</Label></Mark>
      <g className="vb-reference" data-muted={!original}>
      <Ray from={o} to={s} id="trailO" dashed color={rust} weight={1.65} lit={showTrace}/>
      <Ray from={p} to={q} id="trailP" dashed color={rust} weight={1.65} lit={showTrace}/>
      <Ray from={s} to={q} id="sq" color={teal} weight={original&&!onPaper?3:1.4} lit={focus==='bothArrows'||focus==='tips'}>
        <Dot at={s}/><Label at={s} dx={-13} dy={19}>S</Label><Label at={q} dx={16} dy={6}>Q</Label>
      </Ray>
      </g>
      <g pointerEvents="none">
        {!original&&<>
          <path d={'M'+o+'L'+tail+' M'+p+'L'+head} stroke={rust} strokeWidth="1.7" strokeDasharray="4 4"/>
          <Ray from={tail} to={head} color={teal}><Dot at={tail}/></Ray>
        </>}
        {onPaper&&<g style={shift(o,s)}><Ray from={o} to={p} color={teal} weight={4}><Dot at={o}/></Ray></g>}
        {cue==='op'&&<Spot from={o} to={p}/>}
        {cue==='trails'&&<><Spot from={o} to={s} color={rust}/><Spot from={p} to={q} color={rust}/></>}
      </g>
      <g ref={grip} className="vb-handle" role="button" tabIndex={0} aria-label="拖曳綠箭頭平移，或按方向鍵移動，按 Enter 對準 S"
        onPointerDown={begin} onPointerMove={e=>update(e)} onPointerUp={e=>update(e,true)}
        onLostPointerCapture={()=>{drag.current=null;setPreview(undefined)}}
        onKeyDown={e=>{
          if(!arrows[e.key]&&!['Enter',' '].includes(e.key))return;
          e.preventDefault();handOver();
          move(arrows[e.key]?limit(plus(current,arrows[e.key])):S);
        }}>
        <path d={'M'+tail+'L'+head} stroke="transparent" strokeWidth="26"/>
        <circle cx={tail[0]} cy={tail[1]} r="20" fill="transparent"/>
        <circle cx={tail[0]} cy={tail[1]} r="11" fill={teal} fillOpacity=".12" stroke={teal} strokeDasharray="3 3"/>
        <circle cx={tail[0]} cy={tail[1]} r="4" fill={teal}/>
      </g>
    </svg>
    <div className="vb-offset" aria-live="polite">
      <span>{pair(rounded)+'　→　'+pair(plus(rounded,P))}<br/>
        {original?'拖動綠箭頭，換個起點':equal(current,O)?'兩支箭頭完全重合':'仍向右 3 格、向上 2 格'}</span>
      <button type="button" disabled={original} aria-label="把綠箭頭移回 S" onClick={()=>{handOver();move(S)}}><Undo2 size={15}/>復位</button>
    </div>
    <Caption number={2} title="透明紙平移" sequence={paperSequence}/>
  </figure>;
}
