import {minus,plus,format,type XY} from '../../../plane/view.ts';

export type Vector={a:XY;b:XY};
export type Part='body'|'tail'|'tip';
export type Lock='none'|'length'|'direction';
export type Scene={main:Vector;copy?:Vector;selected:'main'|'copy';base:Vector;lock:Lock};
export const original:Vector={a:[-3,0],b:[0,2]};
export const target:XY=[1,-1];
export const initial:Scene={main:original,selected:'main',base:original,lock:'none'};
export const active=(s:Scene)=>s.selected==='copy'?s.copy!:s.main;
export const delta=(v:Vector)=>minus(v.b,v.a);
export const length=(v:Vector)=>Math.hypot(...delta(v));
export const zero=(v:Vector)=>length(v)<1e-9;
export const equal=(p:XY,q:XY)=>Math.abs(p[0]-q[0])<1e-9&&Math.abs(p[1]-q[1])<1e-9;
export const sameArrow=(a:Vector,b:Vector)=>equal(a.a,b.a)&&equal(a.b,b.b);
export const same=(a:Scene,b:Scene)=>a.lock===b.lock&&a.selected===b.selected&&sameArrow(a.main,b.main)
  &&sameArrow(a.base,b.base)&&(!a.copy&&!b.copy||!!a.copy&&!!b.copy&&sameArrow(a.copy,b.copy));
const times=([x,y]:XY,k:number):XY=>[x*k,y*k];
const snap=([x,y]:XY):XY=>[Math.round(x),Math.round(y)];
export const at=(v:Vector,a:XY):Vector=>({a,b:plus(a,delta(v))});
export const limit=24;
function validPoint(p:XY){
  return Array.isArray(p)&&p.length===2&&p.every(n=>Number.isFinite(n)&&Math.abs(n)<=limit);
}
export const validArrow=(v:Vector)=>!!v&&validPoint(v.a)&&validPoint(v.b);
export function validScene(s:Scene){
  return !!s&&validArrow(s.main)&&validArrow(s.base)&&(s.copy===undefined||validArrow(s.copy))&&
    (s.selected==='main'||s.selected==='copy'&&!!s.copy)&&
    (s.lock==='none'||(s.lock==='length'||s.lock==='direction')&&!zero(active(s)));
}
export function replace(s:Scene,v:Vector):Scene{
  return {...s,[s.selected]:v,lock:zero(v)?'none':s.lock};
}

// A new tip holds the tail fixed, and vice versa. Projection onto a ray
// clamps a negative coordinate to zero instead of flipping the direction.
export function place(s:Scene,part:Part,p:XY,grid=true):Scene{
  const v=active(s);
  if(part==='body')return replace(s,at(v,grid?snap(p):p));
  const tip=part==='tip',fixed=tip?v.a:v.b;
  let point=grid?snap(p):p;
  if(s.lock!=='none'&&!zero(v)){
    const from=minus(tip?v.b:v.a,fixed),to=minus(p,fixed);
    if(s.lock==='length'){
      const n=Math.hypot(...to);
      if(n<1e-9)return s;
      point=plus(fixed,times(to,length(v)/n));
    }else{
      const ratio=(to[0]*from[0]+to[1]*from[1])/(from[0]**2+from[1]**2);
      point=plus(fixed,times(from,Math.max(0,ratio)));
    }
  }
  return replace(s,tip?{a:fixed,b:point}:{a:point,b:fixed});
}
export function nudge(s:Scene,part:Part,dx:number,dy:number):Scene{
  const v=active(s);
  return place(s,part,plus(part==='tip'?v.b:v.a,[dx,dy]),false);
}
export function scale(s:Scene,source:Vector,k:number):Scene{
  if(!Number.isFinite(k)||s.lock==='length'||(s.lock==='direction'&&k<0))return s;
  return replace(s,{a:source.a,b:plus(source.a,times(delta(source),k))});
}
export function duplicate(s:Scene):Scene{
  if(s.copy)return s;
  const v=s.main;
  const options:XY[]=[[0,-2],[0,2],[2,0],[-2,0],[0,0]];
  const copy=options.map(d=>at(v,plus(v.a,d))).find(validArrow)!;
  return {...s,copy,selected:'copy',lock:'none'};
}
export function words(v:Vector){
  const [x,y]=delta(v);
  if(zero(v))return '零向量';
  return [Math.abs(x)>1e-9?(x>0?'右 ':'左 ')+format(Math.abs(x)):'',
    Math.abs(y)>1e-9?(y>0?'上 ':'下 ')+format(Math.abs(y)):''].filter(Boolean).join('、');
}
export function angle(v:Vector){
  if(zero(v))return '無定義';
  const [x,y]=delta(v);
  return format((Math.atan2(y,x)*180/Math.PI+360)%360)+'°';
}

// V01 history consists exclusively of integer translations of the given arrow.
export function legalTrial(s:Scene){
  return validScene(s)&&s.selected==='main'&&!s.copy&&s.lock==='none'&&sameArrow(s.base,original)
    &&[...s.main.a,...s.main.b].every(Number.isInteger)&&equal(delta(s.main),delta(original));
}
export function checkTrial(s:Scene){
  if(!legalTrial(s))return '分量改變了。請重來，整支搬動箭頭。';
  if(!equal(s.main.a,target))return '起點還沒對準 C。請看箭尾的小圓圈。';
  return '';
}
