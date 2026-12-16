import { useState } from 'react';
import { FigureLayer } from '../components/FigureCues';
import { blue,teal,gold,grey,ink,box,line,label,series,graph,frame } from './graphics';
import { conics } from './ConicArt';

// Only mounted after the independent answer. Switching the evidence leaves the student's answer intact.
const cases = {
  '甲上·1-4.4': ['二分前後','查看三輪二分','只看起始區間', (detail:boolean)=>{
    const f=(x:number)=>x**3+x-1,g=graph(0,1,-1.15,1.15);
    const l=detail?5/8:0,r=detail?3/4:1;
    return frame('三次函數的根在哪一段？',g.area(
      box(g.X(l),55,g.sx*(r-l),186,teal,.11),
      g.plot(f),g.at(l,f(l),gold),g.at(r,f(r),teal),
      detail&&g.seg(11/16,-1,11/16,1,grey,true),
      label(g.X(l)+10,g.Y(f(l))-18,detail?'5/8':'0',gold),
      label(g.X(r)-5,g.Y(f(r))+27,detail?'3/4':'1',teal)),
      detail?'估計 11/16　誤差至多 1/16':'左右異號，連續保證有根',true);
  }],
  '甲上·2-4.3': ['規格改變後的可行區間','改成只能剪 3 到 4','恢復原規格', (limited:boolean)=>{
    const a=limited?3:1,f=(x:number)=>x*(12-2*x)**2,g=graph(.7,4.3,0,150);
    return frame(`${a} ≤ x ≤ 4　剪角與容積`,g.area(g.plot(f,'#d3cec3',1,4),g.plot(f,blue,a,4),
      series(4,i=>{
        const x=i+1,y=f(x),c=x<a?grey:x===(limited?3:2)?gold:blue;
        return <>{g.at(x,y,c,x<a)}{label(g.X(x),g.Y(y)-14,String(y),c)}
          {label(g.X(x),235,'x = '+x,c,13)}</>;
      })),limited?'左端最大　108 立方公分':'內部最大　128 立方公分',true);
  }],
  '甲上·3-4.2': ['同一水槽的兩個刻度','改看半滿水位','回到一半高度', (half:boolean)=>{
    const volume=(h:number)=>h*h*(3-h/3);
    let lo=0,hi=3;
    for(let i=0;i<32;i++){
      const mid=(lo+hi)/2;
      if(volume(mid)<9)lo=mid;else hi=mid;
    }
    const h=half?hi:1.5,w=42*Math.sqrt(h*(6-h)),y=223-42*h;
    return frame('高度與容量',<>
      <path d="M21 97 A126 126 0 0 0 273 97" stroke={blue} strokeWidth="3" fill="none"/>
      <path d={`M${147-w} ${y} A126 126 0 0 0 ${147+w} ${y} Z`} fill={teal} fillOpacity=".36"/>
      {line(147-w,y,147+w,y,teal,3)}{line(147,223,147,y,gold,3)}
      {label(147,70,half?'水深約 1.958 公尺':'水深 1.5 公尺',ink,17)}
      {series(16,i=>box(318+(i%4)*23,207-26*Math.floor(i/4),20,22,teal,i<(half?8:5)?.75:.04,3))}
      {label(364,94,'容量',teal,17)}
    </>,half?'半滿時，水深超過一半':'高度 1/2　容量 5/16',true);
  }],
  '甲下·1-4.3': ['門檻 5% 的判斷','只算恰好八次','回到事前規則', (exact:boolean)=>frame(
    exact?'漏算更極端的情況':'成功次數至少八次',<>
      {series(3,i=>{
        const n=[45,10,1][i],x=85+135*i,c=exact&&i?grey:blue;
        return <>{box(x-37,195-2.6*n,74,2.6*n,c,exact&&i?.04:.42)}
          {label(x,180-2.6*n,n+' 條',c,16)}{label(x,223,(8+i)+' 次',c,16)}</>;
      })}
    </>,exact?'45/1024 ≈ 4.39%　會誤判':'56/1024 ≈ 5.47%　未拒絕',true)],
  '甲下·2-4.3': ['根的配對','改配相反數','改配共軛根', (opposite:boolean)=>{
    const g=graph(-3,3,-2.6,2.6,true),d=Math.SQRT2;
    return frame('檢查第一個二次因式',g.area(g.oval(0,0,2,2,grey),
      g.seg(d,d,opposite?-d:d,-d,gold),g.at(d,d,gold),g.at(-d,d),
      g.at(-d,-d,opposite?gold:blue),g.at(d,-d,opposite?blue:gold),
      label(345,96,'45°',gold),label(345,206,'315°',opposite?blue:gold),
      label(95,96,'135°',blue),label(95,206,'225°',opposite?gold:blue)),
      opposite?'和為 0，積為 −4i':'和為 2√2，積為 4',true);
  }],
  '甲下·3-4.2': ['接收先後的影響','只保留和與絕對差','補回接收先後', (unsigned:boolean)=>conics('3-4.2',unsigned?2:3,true,true)],
} as const;
type Key=keyof typeof cases;

function Review({code}:{code:Key}){
  const [alternate,setAlternate]=useState(false);
  const [caption,prompt,back,render]=cases[code];
  const original=render(false),other=render(true);
  return <figure className="c3-sketch" data-panel="transfer">
    <svg role="img" aria-label={(alternate?other:original).read} viewBox="0 0 440 300">
      <FigureLayer visible={!alternate}>{original.art}</FigureLayer>
      <FigureLayer visible={alternate}>{other.art}</FigureLayer>
    </svg>
    <figcaption><b>{code} · 圖 4</b>　{caption}</figcaption>
    <button type="button" className="c3-link" onClick={()=>setAlternate(!alternate)}>{alternate?back:prompt}</button>
  </figure>;
}
export const transfers=Object.fromEntries((Object.keys(cases) as Key[]).map(code=>[code,()=> <Review code={code}/>]));
