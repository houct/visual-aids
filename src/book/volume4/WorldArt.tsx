import { blue, fmt, gold, grey, label, rad, teal } from '../chapter3/drawing';
import { box, dot, line, seq, stage } from '../foundations/visuals';
import type { Illustration } from '../foundations/guidedChapter';
const {sin,cos,PI:pi,sqrt,hypot}=Math;

type XY=[number,number];
function trace(points:XY[],color:string,w=2,dashed=false){
  return <polyline points={points.map(p=>p.join(',')).join(' ')} fill="none" stroke={color}
    strokeWidth={w} strokeDasharray={dashed?'3 4':undefined} strokeLinejoin="round"/>;
}
function globe(phi:number,lon:number,arcs:boolean,pole:boolean){
  const tilt=rad(19),r=91;
  const project=(p:number,l:number)=>{
    const a=rad(p),b=rad(l-45);
    const z=cos(a)*cos(b);
    return {xy:[139+r*cos(a)*sin(b),145-r*(sin(a)*cos(tilt)-z*sin(tilt))] as XY,
      front:z*cos(tilt)+sin(a)*sin(tilt)>=0};
  };
  const arc=(p:number,l:number,u:number,v:number,c:string,w=1)=>{
    const pts=seq(97).map(i=>project(p+(u-p)*i/96,l+(v-l)*i/96));
    const draw=(front:boolean)=>pts.map((a,i)=>{
      if(!i||a.front!==front)return '';
      const from=pts[i-1];
      return (from.front===front&&i!==1?'L':'M'+from.xy.join(',')+' L')+a.xy.join(',');
    }).join('');
    return <>{[false,true].map(f=><path key={String(f)} d={draw(f)} fill="none" stroke={c} strokeWidth={w}
      strokeDasharray={f?undefined:'3 4'} opacity={f?1:.48}/>)}</>;
  };
  const start=pole?-45:0;
  const end=pole?135:lon;
  const pos=project(phi,end).xy;
  return <>
    <circle cx="139" cy="145" r={r} stroke={grey} strokeWidth="1.5" fill="#f1f5f3"/>
    {[-60,-30,0,30,60].map(n=><g key={n}>{arc(n,-180,n,180,n? '#bec8c3':teal,n?1:1.7)}</g>)}
    {seq(6).map(i=><g key={i}>{arc(-90,60*i,90,60*i,'#c1c9c8')}</g>)}
    {arc(-90,end,90,end,blue,1.6)}
    {line(...project(-90,0).xy,...project(90,0).xy,grey,1,true)}
    {arcs?<>{arc(phi,start,phi,end,gold,4)}
      {pole?<>{arc(phi,start,90,start,teal,3)}{arc(phi,end,90,end,teal,3)}</>:arc(0,start,0,end,teal,4)}
      {dot(...project(phi,start).xy,blue)}</>:<>
      {arc(phi,-180,phi,180,gold,2.5)}
      {line(139,145,...pos,blue,2)}{line(139,145-r*sin(rad(phi))*cos(tilt),...pos,gold,2)}
    </>}
    {dot(...pos,gold)}
  </>;
}
const latitude:Illustration=(v,alt,show)=>{
  const p=alt?60:v,l=alt?v:0,r=10*cos(rad(p));
  return stage('半徑 10　／　虛線在球背面',<>
    {globe(p,l,false,false)}
    {label(330,91,(p<0?'南緯 ':'北緯 ')+Math.abs(p)+'°',blue,18)}
    {label(330,131,'東經 '+l+'°',blue,18)}
    {label(330,190,'水平半徑',grey,15)}{label(330,219,fmt(r),teal,20)}
  </>,`坐標約 (${fmt(r*cos(rad(l)))}, ${fmt(r*sin(rad(l)))}, ${fmt(10*sin(rad(p)))})`,
    Math.abs(p)===90?'極點沒有唯一的經度。':'先找水平半徑，再讀經度。',show);
};
const route:Illustration=(v,alt,show)=>{
  const p=alt?v:60,d=alt?180:v;
  const a=10*cos(rad(p))*rad(d),b=10*rad(alt?180-2*p:d);
  return stage('同一個球上的兩段弧',<>
    {globe(p,d,true,alt)}
    {label(330,92,'沿緯線',gold,17)}{label(330,122,fmt(a),gold,21)}
    {label(330,178,alt?'經北極':'沿赤道',teal,17)}{label(330,208,fmt(b),teal,21)}
  </>,`北緯 ${p}°　經度差 ${d}°`,'弧長用球半徑相同的單位表示。',show);
};
const perspective:Illustration=(v,alt,show)=>{
  const cy=alt?209-v*26:157;
  const frame=(d:number,c:string)=>box(220-160/d,cy+(57-cy)/d,320/d,176/d,c,.03);
  return stage('沿走廊向前看',<>
    {line(25,cy,415,cy,grey,1,true)}
    {[60,380].flatMap(x=>[57,233].map(y=><g key={x+'-'+y}>{line(x,y,220,cy,grey,1.4)}</g>))}
    {[1,2,3,4,5,6].map(n=><g key={n}>{frame(n,'#abb7bb')}</g>)}
    {frame(alt?2:v,teal)}{dot(220,cy,gold)}
  </>,alt?'消失點在視平線上':'像高是近框的 1/'+v,'橙點是走廊深度方向的消失點。',show);
};
const net:Illustration=(v,alt,show)=>{
  const w=alt?3:v,h=alt?v:v,k=alt?13:12,x=220-2*w*k,y=145-h*k/2;
  return stage('四個側面與頂、底',<>
    {seq(4).map(i=><g key={i}>
      {box(x+i*w*k,y,w*k,h*k,i<2?blue:grey,.05)}
      {w*k>22&&label(x+(i+.5)*w*k,y+h*k/2+4,String(i+1),grey,13)}
    </g>)}
    {box(x+w*k,y-w*k,w*k,w*k,gold,.11)}{box(x+w*k,y+h*k,w*k,w*k,gold,.11)}
    {line(x+w*k,y,x+w*k,y+h*k,gold,2,true)}
    {show&&line(x,y+h*k,x+2*w*k,y,teal,3)}
  </>,`兩側面展開為 ${2*w} × ${h}`,'跨面直線長約 '+fmt(hypot(2*w,h))+'。',show);
};

// Intersect z²=x²+y² with z=mx+b. The in-plane coordinate along the cut
// scales x by sqrt(1+m²), so the right-hand view preserves true shape.
function slice(m:number,b:number,show:boolean){
  const k=hypot(1,m),q=1-m*m;
  const type=b===0?'兩條相交直線':m===0?'圓':m<1?'橢圓':m===1?'拋物線':'雙曲線';
  const curves:XY[][]=[];
  if(q>0){
    const a=b*k/q,d=b/sqrt(q);
    const scale=68/Math.max(4,a);
    curves.push(seq(121).map(i=>[326+a*scale*cos(i*pi/60),143+d*scale*sin(i*pi/60)]));
  }else if(q===0){
    curves.push(seq(121).map(i=>{
      const y=(i-60)/20;
      return [283+20*k*(y*y-b*b)/(2*b),144-20*y];
    }));
  }else{
    for(const s of [-1,1]){
      curves.push(seq(121).map(i=>{
        const t=(i-60)/60;
        const x=s*sqrt(b*b+(-q)*t*t*4)/(-q);
        const scale=Math.min(38,65/(sqrt(b*b-4*q)*k/(-q)));
        return [326+scale*k*x,144-scale*t*2];
      }));
    }
  }
  const span=m===0?5:Math.min(5,(5-Math.abs(b))/m);
  return stage('軸截面　／　正對切面',<>
    {line(23,54,203,234,grey,2)}{line(23,234,203,54,grey,2)}
    {line(113,48,113,239,grey,1,true)}
    {line(113-18*span,144-18*(b-m*span),113+18*span,144-18*(b+m*span),gold,3)}
    {dot(113,144-18*b,gold)}
    {curves.map((pts,i)=><g key={i}>{trace(pts,teal,3)}</g>)}
    {label(113,250,'斜率 '+fmt(m),gold,15)}{label(326,250,show?type:'截痕',teal,16)}
  </>,m===0?'圓半徑 '+b:'軸上截距 '+fmt(b),b===0?'切面通過頂點。':'截痕為'+type+'。',show);
}
export const worldArt:Record<string,Illustration>={
  'ⅣB·1-1.1':latitude,'ⅣB·1-1.2':route,'ⅣB·1-2.1':perspective,'ⅣB·1-2.2':net,
  'ⅣB·1-3.1':(v,alt,show)=>slice(alt?v:0,alt?1:v,show),
  'ⅣB·1-3.2':(v,alt,show)=>slice(alt?1.5:v,alt?v:1,show),
};
