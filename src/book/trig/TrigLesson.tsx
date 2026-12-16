import { blue, fmt, gold, grey, ink, label, rad, teal } from '../chapter3/drawing';
import { box, dot, line, seq, stage } from '../foundations/visuals';
import { guidedChapter, type Illustration } from '../foundations/guidedChapter';
import { angles } from './angles';
import { triangles } from './triangles';

function arc(x:number,y:number,angle:number,r=28) {
  const t=rad(angle);
  return <path d={`M${x+r} ${y} A${r} ${r} 0 ${Math.abs(angle)>180?1:0} ${angle<0?1:0} ${x+r*Math.cos(t)} ${y-r*Math.sin(t)}`}
    fill="none" stroke={gold} strokeWidth="3"/>;
}
function slope(n:number,top=false,scale=13) {
  const k=scale*n, x=220-2*k,y=143+1.5*k;
  return <>
    {line(x,y,x+4*k,y,top?teal:blue,4)}
    {line(x+4*k,y,x+4*k,y-3*k,top?blue:teal,4)}
    {line(x,y,x+4*k,y-3*k,ink,3)}
    {box(x+4*k-11,y-11,11,11,grey)}
    {top?<path d={`M${x+4*k} ${y-3*k+28} a28 28 0 0 1 -22.4 -11.2`} stroke={gold} strokeWidth="3" fill="none"/>:
      arc(x,y,36.87,Math.min(26,k))}
    {label(220,y+23,String(4*n),top?teal:blue,17)}
    {label(x+4*k+20,151,String(3*n),top?blue:teal,17)}
    {label(205,135,String(5*n),ink,18)}
  </>;
}

const ratios:Illustration=(v,alt,show)=>{
  const n=alt?1:v;
  return stage(alt?'角 '+v+'　／　看橙色弧線':'斜坡模型（公分）',slope(n,alt&&v===2,alt?45:13),
    alt?'綠色為對邊，藍色為鄰邊':`上升 ${3*v}　水平 ${4*v}`,
    alt?`角 ${v} 的對邊為${v===2?'水平邊':'鉛直邊'}。`:`上升量除以水平距離是 ${3*n}/${4*n}。`,show);
};
const special:Illustration=(v,alt,show)=>{
  const side=alt?39*v:23*v,x=220-side/2,h=alt?side:side*Math.sqrt(3)/2,y=143+h/2;
  return stage(alt?'沿對角線切開':'從頂點垂直切開',<>
    {alt?<>{box(x,y-h,side,side,teal)}{line(x,y,x+side,y-h,blue,3)}</>:
      <>
        <polygon points={`${x},${y} 220,${y-h} ${x+side},${y}`} fill={teal} fillOpacity=".09" stroke={teal} strokeWidth="2"/>
        {line(220,y,220,y-h,blue,2,true)}{box(220,y-10,10,10,grey)}
      </>}
    {label(alt?x-26:x+side/4-20,139,String(v),teal,18)}
    {label(alt?220:x+side/4,y+21,String(alt?v:v/2),teal,16)}
    {!alt&&label(x+side*.75,y+21,String(v/2),teal,16)}
  </>,alt?`對角線長 ${v} × √2`:`高為 ${v/2} × √3`,alt?'兩股等長。':'兩個直角三角形全等。',show);
};
const identity:Illustration=(v,alt,show)=>{
  if(alt)return stage('同一個角的兩個比',slope(v),
    `正弦 ${3*v}/${5*v}　餘弦 ${4*v}/${5*v}`,'用正弦除以餘弦。');
  const c=Math.cos(rad(v)),s=Math.sin(rad(v)),x=119+176*c,y=221-176*s;
  return stage(`角度 ${v}°　／　斜邊長 1`,<>
    {line(119,221,x,221,blue,4)}{line(x,221,x,y,teal,4)}
    {line(119,221,x,y,ink,3)}{arc(119,221,v)}
    {label(x+32,(y+221)/2+5,fmt(s),teal,17)}
    {label((x+119)/2,242,fmt(c),blue,17)}
  </>,'正弦平方 ＋ 餘弦平方 ＝ 1',`正弦約 ${fmt(s)}，餘弦約 ${fmt(c)}。`,show);
};

function circle(a:number,coords:boolean,tangent:boolean,show:boolean) {
  const c=Math.cos(rad(a)),s=Math.sin(rad(a)),x=220+94*c,y=145-94*s;
  const t=a%360, axis= Math.abs(c)<1e-8;
  const position=a%90===0?'在坐標軸上':'第'+'一二三四'[Math.floor(((t+360)%360)/90)]+'象限';
  const note=coords?`(${fmt(c)}, ${fmt(s)})`:position;
  return stage(`${a}°`,<>
    {line(85,145,355,145)}{line(220,39,220,251)}
    {label(371,150,'x')}{label(239,53,'y')}
    <circle cx="220" cy="145" r="94" fill="none" stroke="#c5bfaf" strokeWidth="2"/>
    {coords?<>{line(x,y,x,145,teal,2,true)}{line(x,y,220,y,teal,2,true)}</>:
      seq(Math.floor(Math.abs(a)/360)).map(i=><circle key={i} cx="220" cy="145" r={45+i*12} fill="none" stroke={gold} opacity=".45" strokeWidth="3"/>)}
    {line(220,145,x,y,blue,3)}{arc(220,145,t,33)}{dot(x,y,blue)}
  </>,note,tangent?axis?'正切沒有定義。':'正切約為 '+fmt(s/c):coords?'坐標取到小數第二位。':`${Math.floor(Math.abs(a)/360)} 整圈，餘下 ${t}°。`,show);
}
const rotate:Illustration=(v,_,show)=>circle(v,false,false,show);
const unit:Illustration=(v,alt,show)=>circle(v,true,alt,show);

const sine:Illustration=(v,alt,show)=>{
  if(alt){
    const dx=Math.sqrt(Math.max(0,v*v-16));
    const xs=v<4?[]:v===4?[6]:[6-dx,6+dx].filter(x=>x>0);
    return stage('圓與正向射線',<>
      <g transform="translate(46 42) scale(.78)">
        {line(145,193,413,193,grey)}
        <path d="M403 188 l10 5 -10 5" stroke={grey} fill="none" strokeWidth="2"/>
        {line(145,193,229,137,blue)}
        {line(229,137,229,193,grey,1.6,true)}
        <circle cx="229" cy="137" r={14*v} stroke={teal} fill={teal} fillOpacity=".04" strokeWidth="2"/>
        {xs.map(x=><g key={x}>{line(229,137,145+14*x,193,gold)}{dot(145+14*x,193,gold)}</g>)}
        {dot(145,193)}{dot(229,137)}{label(140,221,'A',ink,19)}{label(229,120,'C',ink,19)}
      </g>
    </>,`半徑 ${v}，有效交點 ${xs.length} 個`,'橙點是 B 的可能位置。');
  }
  const x=62+35*v;
  return stage('河岸 AB 與對岸的樹 C',<>
    {line(62,215,342,215,grey,3)}
    {line(62,215,x,75,blue,3)}{line(342,215,x,75,teal,3)}
    {line(x,75,x,215,gold,2,true)}
    {v>8&&line(342,215,x,215,grey,1,true)}
    {label(62,240,'A')}{label(342,240,'B')}{label(x,61,'C')}
    {show&&label((62+x)/2-17,143,'b',blue,18)}{show&&label((342+x)/2+18,143,'a',teal,18)}
    {label(x,177,'4',gold,17)}
  </>,'兩種算法，共用同一條高',`垂足離 A 為 ${v}，高為 4。`,show);
};

function triangle(angle:number,a:number,b:number,area:boolean,show:boolean) {
  const h=b*Math.sin(rad(angle)), proj=b*Math.cos(rad(angle));
  const k=area?36:49, left=(440-k*(a+Math.min(0,proj)))/2;
  const x=left+proj*k, y=221-h*k, end=left+k*a;
  const d=Math.sqrt(a*a+b*b-2*a*proj);
  return stage(`夾角 ${fmt(angle)}°`,<>
    <polygon points={`${left},221 ${x},${y} ${end},221`} fill={teal} fillOpacity=".09"/>
    {line(Math.min(x,left),221,left,221,grey,1,true)}
    {line(left,221,end,221,blue,3)}{line(left,221,x,y,blue,3)}
    {line(x,y,end,221,teal,3)}{line(x,y,x,221,gold,2,true)}
    {arc(left,221,angle,24)}
    {label((end+left)/2,245,String(a),blue,17)}
    {label((x+left)/2-18,(221+y)/2,String(b),blue,17)}
    {show&&label((x+end)/2+19,(221+y)/2-8,fmt(d),teal,17)}
  </>,area?`高 ≈ ${fmt(h)}　面積 ≈ ${fmt(a*h/2)}`:`對邊平方 ≈ ${fmt(d*d)}`,
    `第三邊約 ${fmt(d)}，圖中數值取到小數第二位。`,show);
}
const cosine:Illustration=(v,alt,show)=>triangle(alt?Math.acos((25-v*v)/24)*180/Math.PI:v,4,3,false,show);
const canvas:Illustration=(v,_,show)=>triangle(v,6,4,true,show);

export default guidedChapter({...angles,...triangles},{
  'Ⅱ·4-1.1':ratios,'Ⅱ·4-1.2':special,'Ⅱ·4-1.3':identity,'Ⅱ·4-2.1':rotate,
  'Ⅱ·4-2.2':unit,'Ⅱ·4-3.1':sine,'Ⅱ·4-3.2':cosine,'Ⅱ·4-3.3':canvas,
});
