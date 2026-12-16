import type { LabProps } from '../../chapter3/Lab';
import { blue, green, orange, ink, label, line, dot, seq, fmt, portion, Stage, Scale, useStage } from '../Stage';

const X=(x:number)=>200+109*x;
const Y=(y:number)=>168-109*y;

export default function TwoSides(props:LabProps){
  const alt=!!props.variant;
  const state=useStage(props,alt?[-.5,0]:[1,0],alt?[.5,0]:[-.5,0],1200);
  const {values:[n,halves],p,ready,move}=state;
  const f=(x:number)=>alt?Math.abs(x):x*x;
  const h=n/2**halves, d=Math.abs(h);
  const slope=(x:number)=>f(x)/x;
  const result=d?'左差商 '+fmt(slope(-d),6)+'，右差商 '+fmt(slope(d),6):'兩點重合，差商沒有定義';
  const hint=!d?'分母成了零。往任一側移開一點，再觀察差商。':
    !props.done?(alt?'移到 0.5。左右距離同樣近，差商也一樣嗎？':'移到 −0.5。另一點會跟著移到 0.5，留意下方兩個刻度。'):
    alt?'再靠近原點。兩點距離縮短時，兩個差商也更接近了嗎？':'讓步長減半。下方兩個差商往哪裡靠？';
  const curve=seq(121).map(i=>{
    const t=(i-60)/55;
    return X(t)+','+Y(f(t));
  }).join(' ');
  return <Stage state={state} height={313} description={ready?'步長 '+fmt(h,6)+'，'+result:'兩側取相同距離，通過原點作割線。'}
    caption={alt?'折角的兩邊本來就是直線，割線疊在各自的那一邊。':'空心點是另一側的對照。下方短尺量的是斜率。'}
    controls={<Scale name="步長 h" value={h} min={-1/2**halves} max={1/2**halves} step={.25/2**halves} readout={fmt(h,6)}
      onChange={v=>move([v*2**halves,halves],v===(alt ? .5 : -.5))}/>}
    extra={props.done&&<button type="button" disabled={!d||halves>=4}
      onClick={()=>move([n,halves+1])}>步長減半</button>} hint={hint}>
    {line(30,168,370,168)}{line(200,34,200,209)}
    {label(377,174,'x',ink,16)}{label(200,23,alt?'折角':'碗底',blue,18)}
    <polyline fill="none" points={curve} stroke={blue} strokeWidth="3.5"/>
    {[-1,1].map(sign=>{
      const t=sign*d;
      const active=t===h;
      const color=sign<0?orange:green;
      const draw=active?portion(p,0,.6):portion(p,.45,1);
      if(!d||!draw)return null;
      const m=slope(t);
      const back=Math.min(1.18,.39/Math.abs(m));
      const end=1.15*sign*draw;
      return <g key={sign} data-secant={sign}>
        {line(X(-back*sign*draw),Y(-back*sign*m*draw),X(end),Y(m*end),color,2.7,!active)}
        <circle cx={X(t)} cy={Y(f(t))} r="5.5" stroke={color} strokeWidth="2.4" fill={active?color:'white'}/>
        {ready&&<>
          {label(sign<0?102:298,239,(sign<0?'左差商 ':'右差商 ')+fmt(m,6),color,17)}
          {dot(200+152*m,266,color,6)}
        </>}
      </g>;
    })}
    {dot(200,168,ink,4)}
    {ready&&!d&&label(200,239,'兩點重合，不能除以零',orange)}
    {ready&&<>
      {line(48,266,352,266,ink,1)}
      {[-1,0,1].map(i=><g key={i}>{label(200+152*i,296,fmt(i),ink,16)}</g>)}
    </>}
  </Stage>;
}
