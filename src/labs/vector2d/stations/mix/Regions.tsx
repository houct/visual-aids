import {minus,screen,plus,world,type XY,type Frame} from '../../../plane/view';
import {combine,det} from '../../combination';
import {bounds,equal,origin,type MixState} from './model';

export function latticeStep({u,v}:MixState,unit:number){
  const spacing=Math.abs(det(u,v))*unit/Math.max(1,Math.hypot(...u),Math.hypot(...v));
  return spacing>0?Math.max(1,Math.ceil(18/spacing)):0;
}

export function Regions({data,frame,old=false}:{data:MixState;frame:Frame;old?:boolean}){
  const {u,v,box}=data;
  const [w,h]=frame.size, o=screen(origin,frame);
  const px=(p:XY)=>screen(p,frame);
  const color=old?'#6b7795':'#3976c0';
  const stride=latticeStep(data,frame.unit);
  // Project only the visible coefficient lines. The two families keep a
  // constant stroke width even under large shear or a change of scale.
  function lines(){
    const d=det(u,v);
    const corners=([[0,0],[w,0],[w,h],[0,h]] as XY[]).map(c=>world(c,frame));
    const s=corners.map(c=>det(c,v)/d),t=corners.map(c=>det(u,c)/d);
    const at=(s:number,t:number)=>px(combine(u,v,s,t));
    let path='';
    for(let k=Math.ceil(Math.min(...s)/stride)*stride;k<=Math.max(...s);k+=stride){
      path+='M'+at(k,Math.min(...t))+'L'+at(k,Math.max(...t));
    }
    for(let k=Math.ceil(Math.min(...t)/stride)*stride;k<=Math.max(...t);k+=stride){
      path+='M'+at(Math.min(...s),k)+'L'+at(Math.max(...s),k);
    }
    return path;
  }
  const vertices=bounds(data);
  function collapsed(){
    const axis=equal(u,origin)?v:u;
    if(equal(axis,origin))return <circle cx={o[0]} cy={o[1]} r="14" fill="none" stroke={color} strokeWidth="4"/>;
    const i=Math.abs(axis[0])>Math.abs(axis[1])?0:1;
    vertices.sort((a,b)=>a[i]-b[i]);
    const ray:XY=[axis[0]*(w+h)/Math.hypot(...axis),-axis[1]*(w+h)/Math.hypot(...axis)];
    const [x,y]=box?px(vertices[0]):minus(o,ray);
    const [a,b]=box?px(vertices[3]):plus(o,ray);
    return <line x1={x} y1={y} x2={a} y2={b} stroke={color} opacity=".38"
      strokeLinecap="round" strokeWidth="15" strokeDasharray={old?'5 8':undefined}/>;
  }
  return <g pointerEvents="none">
    {!old&&data.grid&&stride>0&&<path data-lattice="" d={lines()} stroke="#93a7dd" fill="none" strokeWidth="1.25"/>}
    {!stride?collapsed():box&&<polygon points={vertices.map(px).join(' ')} stroke={color} strokeWidth="2"
      strokeDasharray={old?'6 6':undefined} fill={color} fillOpacity={old?.055:.14}/>}
  </g>;
}
