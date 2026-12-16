import { useEffect, useState } from 'react';
import type { LabProps } from '../../chapter3/Lab';
import { blue, orange, green, ink, line, dot, label, seq, fmt, portion, useStage, Stage, Scale } from '../Stage';

function useView(side:number){
  const [view,setView]=useState(side);
  useEffect(()=>{
    const from=view;
    if(from===side)return;
    if(matchMedia('(prefers-reduced-motion: reduce)').matches){setView(side);return;}
    let id=0;
    const start=performance.now();
    const tick=(time:number)=>{
      const u=portion(time-start,0,570);
      setView(from+(side-from)*(1-Math.cos(Math.PI*u))/2);
      if(u<1)id=requestAnimationFrame(tick);
    };
    id=requestAnimationFrame(tick);
    return ()=>cancelAnimationFrame(id);
  },[side]);
  return view;
}

export default function Beam(props:LabProps){
  const alt=!!props.variant;
  const state=useStage(props,alt?[-1,0,0]:[0,0,0],alt?[0,0,0]:[3,0,0]);
  const {values:[n,side,low],move,p,ready}=state;
  const view=1-useView(side);
  const az=.48*view,el=.43*view;
  // Orthographic projection on the camera's two perpendicular screen axes.
  const project=(x:number,y:number,z:number):[number,number]=>[
    200+27*(x*Math.cos(az)-y*Math.sin(az)),
    178-27*(z*Math.cos(el)+(x*Math.sin(az)+y*Math.cos(az))*Math.sin(el)),
  ];
  const h=low?0:3, k=alt?n:-1;
  const pos=(t:number)=>project(t,0,h+k*t);
  const contact=k===0?null:-h/k;
  const height=h+k*n;
  const result=alt?(contact===null?(low?'整條線在桌面內':'沒有交點'):
    '相交於 t = '+fmt(contact)+(contact<0?'，在起點後方':'')):
    height===0?'光點落在桌面上':(height>0?'桌面上方 ':'桌面下方 ')+Math.abs(height)+' 單位';
  const bounds=k?[(-2.5-h)/k,(4.5-h)/k]:[-5,5];
  const a=alt?Math.max(-5,Math.min(...bounds)):0,b=alt?Math.min(5,Math.max(...bounds)):5;
  const ticks=[a,b,0,...(contact===null?[]:[contact])].sort((u,v)=>u-v);
  const message=alt&&!props.answered&&k===0?'每一點的高度都是 '+h:result;
  const read=(side?'側視':'斜看')+'，起點高度 '+h+(alt?'，鉛直分量 '+fmt(k):'，參數 '+fmt(n))+'，'+message;
  const hint=alt?(!props.done?'改變方向，讓整條線到桌面的距離都一樣。':
    k===0?(props.answered?'保持水平方向。改變起點高度會改變交點數嗎？':'從側面看，整條線的高度有沒有變？'):'藍線沿正方向，橘線在起點後方。射線能碰到交點嗎？'):
    (props.done?'斜看和側看，交點的參數會改變嗎？':'讓光點抵達桌面。若看不準，可以換到側面比較高度。');
  return <Stage state={state} height={300} hint={hint} description={ready?read:'起點高度 3，水平桌面高度 0。'}
    caption={alt?'藍色為正向，橘色為反向。虛線在桌面下方。':'光點沿藍線前進，灰點是它在桌面上的投影。'}
    controls={<Scale name={alt?'鉛直分量 k':'參數 t'} value={n} min={alt?-2:0} max={alt?2:5}
      onChange={v=>move([v,side,low],alt?v===0:v===3)}/>}
    extra={<>
      <button type="button" aria-pressed={!!side} onClick={()=>move([n,1-side,low])}>側面看</button>
      {alt&&props.answered&&<button type="button" aria-pressed={!!low}
        onClick={()=>move([n,side,1-low])}>起點貼桌</button>}
    </>}>
    {label(200,26,alt?'起點高度 '+h+'　方向 (1, 0, '+fmt(k)+')':'桌面高度為 0',ink,18)}
    <polygon points={[[-5,-3],[5,-3],[5,3],[-5,3]].map(([x,y])=>project(x,y,0).join(',')).join(' ')}
      fill="#d2eeea" stroke={green} strokeWidth="1.8"/>
    {seq(9).map(i=><g key={i}>{line(...project(i-4,-3,0),...project(i-4,3,0),'#91c7c0',1)}</g>)}
    {line(...project(-5,0,0),...project(5,0,0),green,1.8)}
    {ticks.slice(1).map((t,i)=>{
      const s=ticks[i];
      if(t===s)return null;
      const u=s<0?t:s,v=s<0?s:t;
      return <g key={i}>{line(...pos(u),...pos(u+(v-u)*portion(p,Math.abs(u)/6,Math.abs(v)/6)),
        s<0?orange:blue,3,h+k*(s+t)/2<0)}</g>;
    })}
    {dot(...pos(0),blue,5)}
    {ready&&!alt&&<>
      {line(...pos(n),...project(n,0,0),ink,1.4,true)}
      {dot(...project(n,0,0),'#67768c',5)}{dot(...pos(n),height?orange:green,7)}
    </>}
    {ready&&alt&&contact!==null&&dot(...pos(contact),green,7)}
    {ready&&label(200,282,message,green,18)}
  </Stage>;
}
