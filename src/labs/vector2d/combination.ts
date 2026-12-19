import {plus,minus,type XY} from '../plane/view.ts';

export const regions={
  plane:'自由移動',box:'平行四邊形',triangle:'三角形',segment:'線段',line:'直線',
};
export type Region=keyof typeof regions;
export type Mix={
  s:number;t:number;region:Region;min:number;max:number;step:number;
  grid:boolean;target?:string;reverse:boolean;
};
export function initialMix(target?:string):Mix{
  return {s:1,t:1,min:-3,max:3,step:.25,grid:true,region:'plane',target,reverse:false};
}
export function validMix(m?:Mix):m is Mix{
  return !!m&&typeof m==='object'&&typeof m.region==='string'&&Object.prototype.hasOwnProperty.call(regions,m.region)
    &&[m.s,m.t,m.min,m.max,m.step].every(n=>Number.isFinite(n)&&Math.abs(n)<=1e6)
    &&m.min<m.max&&m.step>=.0001&&typeof m.grid==='boolean'&&typeof m.reverse==='boolean'
    &&(m.target===undefined||typeof m.target==='string')&&allowed(m.region,m.s,m.t);
}
export const times=([x,y]:XY,k:number):XY=>[x*k,y*k];
export const combine=(a:XY,b:XY,s:number,t:number)=>plus(times(a,s),times(b,t));
export const det=(a:XY,b:XY)=>a[0]*b[1]-a[1]*b[0];
export const tied=(r:Region)=>r==='line'||r==='segment';
export function allowed(region:Region,s:number,t:number){
  const e=1e-10;
  if(region==='plane')return true;
  if(tied(region)&&Math.abs(s+t-1)>e)return false;
  if(region==='line')return true;
  return Math.min(s,t)>=-e&&Math.max(s,t)<=1+e&&(region!=='triangle'||s+t<=1+e);
}
export function limits(m:Mix):XY{
  return m.region==='plane'||m.region==='line'?[m.min,m.max]:[0,1];
}
export function constrain(m:Mix,key:'s'|'t',n:number):Mix{
  if(m.region==='plane')return {...m,[key]:n};
  const x=m.region==='line'?n:Math.max(0,Math.min(1,n));
  if(tied(m.region))return {...m,s:x,t:1-x};
  const other=key==='s'?'t':'s';
  return {...m,[key]:x,[other]:Math.max(0,Math.min(m.region==='triangle'?1-x:1,m[other]))};
}
export function restrict(m:Mix,region:Region){
  return constrain({...m,region},'s',m.s);
}

// Short scalar expressions only. No JS evaluation or arbitrary identifiers.
export function arithmetic(text:string,vars:Record<string,number>={}):number{
  if(text.length>96)return NaN;
  const source=text.replace(/−/g,'-').replace(/×/g,'*').replace(/÷/g,'/');
  let i=0;
  function peek(){while(/\s/.test(source[i]??''))i++;return source[i]}
  function atom():number{
    const c=peek();
    if(c==='-'||c==='+'){i++;return (c==='-'?-1:1)*atom()}
    if(c==='('){i++;const v=sum();if(peek()!==')')return NaN;i++;return v}
    if(c==='s'||c==='t'){i++;return vars[c]??NaN}
    const token=/^(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?/i.exec(source.slice(i));
    if(!token)return NaN;
    i+=token[0].length;
    const n=Number(token[0]);return Number.isFinite(n)?n:NaN;
  }
  function product(){
    let v=atom();
    while(peek()==='*'||peek()==='/'){
      const op=source[i++],n=atom();
      v=op==='*'?v*n:n===0?NaN:v/n;
      if(!Number.isFinite(v))return NaN;
    }
    return v;
  }
  function sum(){
    let v=product();
    while(peek()==='+'||peek()==='-'){
      const op=source[i++],n=product();
      v=op==='+'?v+n:v-n;
    }
    return v;
  }
  const n=sum();return i===source.length&&Number.isFinite(n)?n:NaN;
}

export type Answer={kind:'none'}|{kind:'unstable'}|{kind:'unique';pair:XY; sensitive:boolean}|
  {kind:'many';pair:XY;other:XY;axis:XY|null};
const zero=([x,y]:XY)=>x===0&&y===0;
const near=(a:XY,b:XY)=>Math.abs(det(a,b))<=Number.EPSILON*8*(Math.abs(a[0]*b[1])+Math.abs(a[1]*b[0]));
const none={kind:'none'} as const;
const uncertain={kind:'unstable'} as const;

// Solve the unrestricted question first. Bounds are a separate geometric test.
export function solve(u:XY,v:XY,q:XY):Answer{
  const d=det(u,v);
  if(d!==0){
    if(near(u,v))return uncertain;
    const pair:XY=[det(q,v)/d,det(u,q)/d];
    if(!pair.every(Number.isFinite))return uncertain;
    return {kind:'unique',pair,sensitive:Math.abs(d)<1e-4*Math.hypot(...u)*Math.hypot(...v)};
  }
  if(zero(u)&&zero(v))return zero(q)?{kind:'many',axis:null,pair:[0,0],other:[1,1]}:none;
  const axis=zero(u)?v:u;
  if(det(axis,q)!==0)return near(axis,q)?uncertain:none;
  const j=Math.abs(axis[0])>=Math.abs(axis[1])?0:1;
  const a=u[j],b=v[j],c=q[j];
  const pair:XY=Math.abs(a)>=Math.abs(b)?[c/a,0]:[0,c/b];
  const other:XY=Math.abs(a)>=Math.abs(b)?[(c-2*b)/a,2]:[2,(c-2*a)/b];
  if(![...pair,...other].every(Number.isFinite))return uncertain;
  return {kind:'many',axis,pair,other};
}
export function projection(q:XY,axis:XY):XY{
  const n=Math.hypot(...axis);
  if(!n)return [0,0];
  const u=times(axis,1/n);
  return times(u,q[0]*u[0]+q[1]*u[1]);
}
export function dragCoefficients(m:Mix,u:XY,v:XY,q:XY):Mix{
  if(tied(m.region)){
    const a=minus(u,v),p=minus(q,v);
    const norm=a[0]**2+a[1]**2;
    return norm?constrain(m,'s',(p[0]*a[0]+p[1]*a[1])/norm):m;
  }
  const answer=solve(u,v,q);
  if(answer.kind!=='unique')return m;
  const [s,t]=answer.pair;
  return constrain(constrain(m,'s',s),'t',t);
}
export function numberText(n:number){
  if(n===0)return '0';
  const value=Number(n.toPrecision(8));
  return (value===n?'':'≈')+String(value).replace('-','−');
}
export const coords=(v:XY)=>'('+v.map(numberText).join(', ')+')';
