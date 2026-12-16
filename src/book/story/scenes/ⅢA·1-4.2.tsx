import type { LabProps } from '../../chapter3/Lab';
import { blue, orange, green, ink, faint, line, dot, label, seq, fmt, portion, useStage, Stage, Scale } from '../Stage';

const rad=Math.PI/180;
const peak=Math.atan2(3,4)/rad;
const a=(x:number)=>3*Math.sin(x*rad);
const b=(x:number)=>4*Math.cos(x*rad);
const sum=(x:number)=>a(x)+b(x);
const y=(v:number)=>144-v*18;

export default function StageLight(props:LabProps){
  const alt=!!props.variant;
  const state=useStage(props,[0],[90],alt?700:2000);
  const {values:[v],move,p,ready}=state;
  const end=alt?180:360;
  const x=(degrees:number)=>42+degrees*332/end;
  const best=alt?Math.max(v,peak):peak;
  const first=portion(p,0,.36),second=portion(p,.29,.65),last=alt?p:portion(p,.65,1);
  function curve(f:(n:number)=>number,color:string,draw:number,from=0,to=end,thin=false){
    if(!draw)return null;
    const points=seq(181).map(i=>{
      const t=from+(to-from)*i/180;
      return x(t)+','+y(f(t));
    });
    return <polyline points={points.join(' ')} fill="none" stroke={color} strokeWidth={thin?2:3.6}
      pathLength="1" strokeDasharray={draw+' 1'} strokeLinecap="round"/>;
  }
  const read=alt?'允許範圍從 '+v+'° 到 180°，最高約 '+fmt(8+sum(best))+' 公尺':
    '角度 '+fmt(v)+'°，兩個分量為 '+fmt(a(v))+' 與 '+fmt(b(v))+'，燈高約 '+fmt(8+sum(v))+' 公尺';
  const hint=!props.done?(alt?'把左界推到 90°。綠色那段還包含原來的峰頂嗎？':'試著滑到 90°。途中最高的地方，兩個分量各自在峰頂嗎？'):
    alt?(v>peak?'原來的波峰被排除了。為什麼剩下這一段的左端最高？':'綠色範圍仍包含原來的波峰。'):
    v===peak?'兩個分量都沒到自己的最高點，和卻最大。圖上數值取近似。':'同一條直線串起兩個分量與燈高。選「對準峰頂」比較。';
  const tick=v===peak?'約 36.87°':v+'°';
  return <Stage state={state} height={288} description={ready?read:'吊燈的中線在 8 公尺，兩個分量的振幅為 3 和 4。'}
    hint={hint} caption={alt?'淡線是原來的軌跡，綠線是允許的部分。':'以 8 公尺為中線。藍、橘是位移，綠線是燈高。'}
    controls={<Scale name={alt?'允許起點':'轉動角度'} min={0} max={alt?150:360} step={alt?15:1}
      value={Math.round(v)} readout={tick} onChange={n=>move([n],n===90)}/>}
    extra={!alt&&props.done&&<button type="button" onClick={()=>move([peak])}>對準峰頂</button>}>
    {[-5,0,5].map(h=><g key={h}>{line(42,y(h),374,y(h),faint,1.5,h!==0)}{label(21,y(h)+6,h+8)}</g>)}
    {seq(5).map(i=><g key={i}>{label(x(end*i/4),266,end*i/4+'°',ink,15)}</g>)}
    {alt?<>{curve(sum,'#bcc6d9',1)}
      <rect x={x(v)} y={46} width={x(180)-x(v)} height={195} fill={green} opacity=".07"/>
      {label(200,29,v+'° 到 180°',green,18)}</>:<>
      {label(72,29,ready?'藍 '+fmt(a(v)):'振幅 3',blue)}
      {label(187,29,ready?'橘 '+fmt(b(v)):'振幅 4',orange)}
      {curve(a,blue,first,0,end,true)}{curve(b,orange,second,0,end,true)}
      {ready&&label(322,29,(v===peak?'燈高 ':'燈高約 ')+fmt(8+sum(v)),green)}
    </>}
    {curve(sum,green,last,alt?v:0)}
    {ready&&<>
      {line(x(v),44,x(v),241,ink,1.3,true)}
      {!alt&&<>{dot(x(v),y(a(v)),blue)}{dot(x(v),y(b(v)),orange)}</>}
      {dot(x(v),y(sum(v)),green,6)}
      <circle cx={x(best)} cy={y(sum(best))} r="8" stroke={green} strokeWidth="2" fill="none"/>
      {alt&&label(295,222,'最高約 '+fmt(8+sum(best))+' 公尺',green)}
    </>}
  </Stage>;
}
