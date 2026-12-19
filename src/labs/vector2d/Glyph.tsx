import {screen, format, plus, minus, type Frame, type XY} from '../plane/view';
import {end, type Item} from './model';

export function Arrow({a,b,active=false,weight=4,dashed=false,guide=false}:{a:XY;b:XY;active?:boolean;weight?:number;dashed?:boolean;guide?:boolean}){
  const [dx,dy]=minus(b,a), length=Math.hypot(dx,dy);
  const head=Math.min(length*.55,15);
  if(length<1) return <g transform={'translate('+a+')'}>
    {active && <circle r="17" fill="currentColor" opacity=".12"/>}
    <circle r="9" fill="white" stroke="currentColor" strokeWidth="3.5"/>
    <circle r="2.5" fill="currentColor"/>
  </g>;
  return <g transform={'translate('+a+') rotate('+Math.atan2(dy,dx)*180/Math.PI+')'}>
    {active && <path d={'M0 0H'+length} stroke="currentColor" opacity=".12" strokeWidth="15" strokeLinecap="round"/>}
    <path d={'M0 0H'+(length-head*.7)} stroke="currentColor" strokeWidth={weight} strokeDasharray={dashed?"8 6":undefined} strokeLinecap="round"/>
    <path d={'M'+length+' 0l-'+head+' -7 2 7 -2 7Z'} fill="currentColor"/>
    {!guide&&<circle r="5" fill="white" stroke="currentColor" strokeWidth="3"/>}
    {active && <circle cx={length} r="10" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 3"/>}
  </g>;
}

export function Glyph({item,frame,active,components,offsetLabel=false}:{item:Item;frame:Frame;active:boolean;components:boolean;offsetLabel?:boolean}){
  const a=screen(item.origin,frame), b=screen(end(item),frame);
  const [w,h]=frame.size;
  const left=b[0]>w-55 || (b[0]>55 && b[0]<a[0]);
  const below=b[1]<38 || (b[1]<h-35 && (offsetLabel||b[1]>a[1]));
  return <g color={item.color} data-object={item.name} opacity={item.locked?.8:1}>
    {components && item.kind==='vector' && <g fill="currentColor" textAnchor="middle" fontSize="14" className="vl-ticks">
      <path d={'M'+a+'H'+b[0]+'V'+b[1]} stroke="currentColor" fill="none" strokeDasharray="5 5" strokeWidth="1.5"/>
      {Math.abs(a[0]-b[0])>25 && <text x={(a[0]+b[0])/2} y={a[1]+(below?-10:20)}>{format(item.delta[0])}</text>}
      {Math.abs(a[1]-b[1])>25 && <text x={b[0]+(left?-16:16)} y={(a[1]+b[1])/2}>{format(item.delta[1])}</text>}
    </g>}
    {item.kind==='point' ? <>
      {active && <circle cx={a[0]} cy={a[1]} r="15" fill="currentColor" opacity=".16"/>}
      <circle cx={a[0]} cy={a[1]} r={2.5+(item.weight??4)} fill="currentColor" stroke="white" strokeWidth="2"/>
    </>:<Arrow a={a} b={b} active={active} weight={item.weight} dashed={item.dashed}/>}
    {!item.labelOff&&<text x={b[0]+(left?-12:12)} y={b[1]+(below?24:-12)} textAnchor={left?'end':'start'}
      fill="currentColor" className="vl-letter vl-ticks">{item.name}</text>}
  </g>;
}

// Each auxiliary arrow is a visual copy. It never changes the source vector's position.
export function Guide({item,items,frame}:{item:Item;items:Item[];frame:Frame}){
  const rule=item.rule;
  if(!rule||item.guide==='none'||item.hidden)return null;
  const [a,b]=rule.inputs.map(id=>items.find(o=>o.id===id));
  if(!a||!b)return null;
  if(rule.op==='translate')return <g color={b.color}><Arrow a={screen(a.origin,frame)} b={screen(item.origin,frame)}/></g>;
  if((rule.op!=='add'&&rule.op!=='subtract')||a.kind!=='vector'||b.kind!=='vector')return null;
  const start=item.origin, first=plus(start,a.delta), second=plus(start,b.delta), finish=end(item);
  const path=item.guide==='path';
  const diff=rule.op==='subtract';
  const arrow=(from:XY,to:XY,color:string)=><g color={color}>
    <Arrow a={screen(from,frame)} b={screen(to,frame)} dashed weight={3} guide/>
  </g>;
  const [dx,dy]=minus(screen(b.origin,frame),screen(first,frame));
  return <g key={rule.inputs.join('-')} className="vl-guide" pointerEvents="none">
    {!diff&&!path&&<g opacity=".38">
      {arrow(start,second,b.color)}
      {arrow(second,finish,a.color)}
    </g>}
    {arrow(start,first,a.color)}
    {diff&&!path?<>{arrow(start,second,b.color)}{arrow(second,first,item.color)}</>:
      <g className={diff?'':'vl-step'} style={{'--slide-x':dx+'px','--slide-y':dy+'px'} as React.CSSProperties}>
        {arrow(first,finish,b.color)}
      </g>}
  </g>
}
