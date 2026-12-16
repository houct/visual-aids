import { blue, gold, grey, ink, label, teal, view, fmt } from '../chapter3/drawing';
import { box, center, dot, line, seq, stage } from '../foundations/visuals';

function photo(t:number, top:number, color:string){
  return <g transform={`translate(0 ${top})`}>
    {box(22,0,396,90,color,.045,10)}
    {label(79,24,fmt(t)+' 秒',color,17)}
    {label(352,24,fmt(t*t)+' 公尺',color,17)}
    {line(40,68,400,68,grey)}
    {seq(10).map(i=><g key={i}>{line(40+i*38,69,40+i*38,75,grey,1.5)}</g>)}
    <g transform={`translate(${40+38*t*t} 48)`}>
      <path d="M-23 10V-2H-16L-9 -13H7L15 -2L23 2V10Z" fill={color}/>
      <path d="M-10 -3L-6 -10H5L10 -3Z" fill="#fff"/>
      {dot(-13,12,ink)}{dot(13,12,ink)}
    </g>
  </g>
}

export function speed(t:number, variant:boolean, show:boolean){
  if(!variant) return view(<>
    {photo(2,12,blue)}{photo(t,110,gold)}
    {[3,2.5,2.1].map((s,i)=><g key={s} opacity={show && t<=s ? 1:0}>
      {label(82+138*i,235,fmt(s-2)+' 秒內',grey)}
      {label(82+138*i,266,fmt(s+2)+' m/s',teal,19)}
    </g>)}
  </>,show?`位移 ${fmt(t*t-4)} m，歷時 ${fmt(t-2)} s`:'兩張照片，拍攝時刻相差一秒。');
  const h=t;
  const x=(u:number)=>56+110*u, y=(s:number)=>248-22*s;
  return stage('位置（公尺）',<>
    {line(56,248,406,248)}{line(56,248,56,44)}
    {[1,2,3].map(n=><g key={n}>{label(x(n),266,n+' s',ink,14)}{line(x(n),248,x(n),y(n*n),grey,1,true)}</g>)}
    <path d="M56 248 Q221 248 386 50" stroke={blue} strokeWidth="3" fill="none"/>
    {line(x(1),y(-h),x(3),y(8+h),h?gold:teal,3,!h)}
    {dot(x(2),y(4),blue)}
    {!!h && dot(x(2+h),y((2+h)**2),gold)}
    {label(160,85,h?'割線斜率 '+fmt(4+h):'照片重合',gold,17)}
    {!h && label(164,115,'虛線是極限位置',teal)}
  </>,'',h?`位移 ${fmt(4*h+h*h)}，除以 ${fmt(h)} 得 ${fmt(4+h)}`:'差商 0 ÷ 0 沒有定義。切線斜率取極限。');
}

export function trials(n:number,variant:boolean,show:boolean,mode:number){
  const success=mode>=2?(mode===3?[9]:[]):mode===1?[3,5]:[3,5,8];
  const first=success[0], opened=variant?8:n;
  const total=success.filter(k=>k<=opened).length;
  const row=(y:number,stop:number)=>seq(8).map(i=>{
    const x=30+i*48,k=i+1,hit=success.includes(k);
    const color=hit?blue:grey;
    return <g key={k} opacity={k>stop?.27:1}>
      {box(x,y,42,55,k>opened?grey:color,.085,7)}
      {k>opened?label(x+21,y+34,'?',grey,20):hit?<circle cx={x+21} cy={y+27} r="10" fill="none" stroke={blue} strokeWidth="4"/>:line(x+12,y+27,x+30,y+27,grey,3)}
    </g>
  });
  const read=!variant?`已翻 ${n} 次，成功 ${total} 次`:mode>=2?first?'第九張成功，這個例子 T = 9':'八張全失敗，只能說 T > 8':`八次中成功 ${total} 次，首次成功在第 ${first} 次`;
  return stage('做滿八次，數成功的格子',<>
    {seq(8).map(i=><g key={i}>{label(51+i*48,63,String(i+1),grey,14)}</g>)}
    {row(77,8)}
    {variant?<>{center(169,'第一次成功就停',ink,17)}
      {row(185,n)}{line(27+n*48,177,27+n*48,249,gold,4)}
    </>:<>{center(190,'○  成功　　　　─  失敗',blue,18)}
      {center(225,'每次成功機率 1/4',grey,16)}</>}
  </>,variant?mode===3?'再翻一張　○':n===first?'這條線恰好標出首次成功':n<first||!first?'停止線內還沒成功':'線前已有更早的成功':show?`目前有 ${total} 個圓圈`:'',read,show);
}

export function TrialControl({variant,done,enabled,mode,setMode,value,change}:{
  variant:boolean;done:boolean;enabled:boolean;mode:number;setMode:(n:number)=>void;value:number;change:(n:number)=>void
}){
  if(!variant) return <button type="button" disabled={!enabled} className="c3-choice" onClick={()=>change(value===8?0:value+1)}>{value===8?'蓋牌':'翻下一張'}</button>;
  if(!done)return null;
  return <button type="button" disabled={!enabled} className="c3-choice" onClick={()=>{
    const next=(mode+1)%4;setMode(next);change(next>=2?8:3);
  }}>{['把第八張改為失敗','換成八張全失敗','試翻第九張','重看最初八張'][mode]}</button>;
}
