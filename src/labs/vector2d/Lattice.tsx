import {plus,minus,screen,type XY,type Frame} from '../plane/view';
import {combine,det,projection,times,type Mix,type Answer} from './combination';
import {Arrow} from './Glyph';

export type Scene={
  origin:XY;u:XY;v:XY;mix:Mix;colors:[string,string];target?:XY;
  answer?:Answer;path?:XY;trace:XY[];trial:boolean;
};

// Construct only lines crossing the viewport, even for almost parallel bases.
function family(f:Frame,o:XY,a:XY,b:XY,color:string,name:string){
  const n=Math.hypot(...b);
  if(!n)return null;
  const pitch=Math.abs(det(a,b))*f.unit/n;
  if(!pitch||!Number.isFinite(pitch))return null;
  const stride=2**Math.max(0,Math.ceil(Math.log2(20/pitch)));
  const gap=stride*pitch;
  if(!Number.isFinite(gap))return null;
  const dir:XY=[b[0]/n,-b[1]/n],normal:XY=[-dir[1],dir[0]];
  const d=minus(screen(o,f),times(f.size,.5));
  const offset=(d[0]*normal[0]+d[1]*normal[1])%gap;
  const radius=Math.hypot(...f.size)/2;
  const count=Math.ceil(radius/gap)+1;
  const row=times(dir,radius);
  return <g data-family={name} stroke={color} opacity=".25">
    {Array.from({length:count*2+1},(_,i)=>{
      const p=plus(times(f.size,.5),times(normal,(i-count)*gap+offset));
      return <path key={i} d={'M'+minus(p,row)+'L'+plus(p,row)}/>;
    })}
  </g>
}
function through(f:Frame,o:XY,dir:XY,color:string){
  const n=Math.hypot(...dir);
  const p=screen(o,f);
  if(!n)return <circle r="12" cx={p[0]} cy={p[1]} fill={color} opacity=".28"/>;
  const extent=times([dir[0],-dir[1]],(Math.hypot(...f.size)+Math.hypot(...p))/n);
  return <path d={'M'+minus(p,extent)+'L'+plus(p,extent)} stroke={color} strokeWidth="5" opacity=".45"/>;
}
export function spacing(f:Frame,u:XY,v:XY){
  const d=Math.abs(det(u,v));
  const stride=(a:XY)=>2**Math.max(0,Math.ceil(Math.log2(20*Math.hypot(...a)/(d*f.unit))));
  return d?[stride(v),stride(u)]:null;
}
export function Lattice({scene,frame:f}:{scene:Scene;frame:Frame}){
  const {origin:o,u,v,mix:m,colors:[blue,green],target,answer,trace}=scene;
  const at=(s:number,t:number)=>plus(o,combine(u,v,s,t));
  const pt=(s:number,t:number)=>screen(at(s,t),f);
  const [s,t]=scene.path??[m.s,m.t];
  const [x,y]=pt(s,t);
  const a=pt(0,0),b=m.reverse?pt(0,t):pt(s,0);
  const g=spacing(f,u,v);
  const axis=Math.hypot(...u)?u:v;
  const region=answer?'plane':m.region;
  const flat=!g && region==='plane';
  const foot=target?screen(plus(o,projection(minus(target,o),axis)),f):a;
  const goal=target&&screen(target,f);
  const valid=Number.isFinite(x+y+b[0]+b[1])&&Math.max(Math.abs(b[0]),Math.abs(b[1]))<1e7;
  const show=!answer||!!scene.path;
  return <g pointerEvents="none" data-lattice={region}>
    {g&&m.grid&&<>
      {family(f,o,u,v,blue,'s')}{family(f,o,v,u,green,'t')}
    </>}
    {flat&&through(f,o,axis,blue)}
    {region==='line'&&through(f,plus(o,v),minus(u,v),'#0e9d8d')}
    {region==='segment'&&<path d={'M'+pt(1,0)+'L'+pt(0,1)} stroke="#08a288" strokeWidth="9" opacity=".32"/>}
    {(region==='box'||region==='triangle')&&<path
      d={'M'+a+'L'+pt(1,0)+(region==='box'?'L'+pt(1,1):'')+'L'+pt(0,1)+'Z'}
      stroke="#018975" strokeWidth="2" strokeDasharray="6 3" fill="#12b995" fillOpacity=".16"/>}
    {trace.length>0&&<g data-trace={trace.length} fill="#b65d1d">
      {trace.map((p,i)=>{const q=screen(p,f);return <circle key={i} cx={q[0]} cy={q[1]} r="3.5" opacity=".55"/>})}
    </g>}
    {goal&&<>
      <circle cx={goal[0]} cy={goal[1]} r="13" fill="#c73a8016" stroke="#ac3874" strokeWidth="2" strokeDasharray="4 3"/>
      {flat&&answer?.kind==='none'&&<path d={'M'+goal+'L'+foot} stroke="#ac3874" strokeWidth="2" strokeDasharray="4 5"/>}
    </>}
    {show&&valid&&<>
      <g color={m.reverse?green:blue}><Arrow a={a} b={b} weight={5} dashed guide/></g>
      <g color={m.reverse?blue:green}><Arrow a={b} b={[x,y]} weight={5} dashed guide/></g>
      {answer&&<g color="#c25719"><Arrow a={a} b={[x,y]}/></g>}
      <circle cx={b[0]} cy={b[1]} r="4" fill="white" stroke="#495572" strokeWidth="2"/>
    </>}
  </g>;
}
