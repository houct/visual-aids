import type {View,XY} from '../plane/view.ts';
import {create,inRange,type Item,type Rule,type Operation} from './model.ts';
import {build,resolve,specs} from './operations.ts';
import {initialMix,validMix,type Mix} from './combination.ts';

export const templates=[
  {id:'same-move',title:'把同一支箭頭搬到 C',question:'拖動 A、B 或 C。哪兩支箭頭始終等長、同向？'},
  {id:'walks',title:'兩支箭頭接起來',question:'先走 u 和先走 v，終點一樣嗎？試著交換順序。'},
  {id:'scale-line',title:'箭頭可以倒著走嗎？',question:'把倍數從 2 拉到 0，再拉到 −1。方向和長度怎麼變？'},
  {id:'oblique-grid',title:'兩個方向能走到哪裡？',question:'拉動兩個滑桿去找 P，再把綠色箭頭壓平看看。'},
];
export function template(id:string):Item[]{
  const items:Item[]=[];
  function free(name:string,p:XY,point=false){
    const item=create(point?'point':'vector',items,point?p:[0,0],p);
    items.push({...item,name});
    return item.id;
  }
  function link(name:string,op:Operation,inputs:string[],factor?:number){
    const obj=build(items,{op,inputs,factor});
    items.push({...obj,name});return obj.id;
  }
  switch(id){
    case 'same-move':{
      const a=free('A',[-3,0],true),b=free('B',[0,2],true),c=free('C',[1,-1],true);
      const u=link('u','between',[a,b]);
      link('D','translate',[c,u]);
      break;
    }
    case 'walks':link('w','add',[free('u',[3,1]),free('v',[-1,2])]);break;
    case 'scale-line':link('w','scale',[free('u',[4,2])],2);break;
    case 'oblique-grid':{
      const u=free('u',[2,0]),v=free('v',[1,2]),goal=free('P',[1,4],true);
      items[2].color='#ac3874';
      const p=build(items,{op:'mix',inputs:[u,v],mix:initialMix(goal)});
      items.push({...p,name:'p',color:'#c25719'});
      break;
    }
    default:throw Error('找不到範本');
  }
  return resolve(items);
}

export function serialize(items:Item[],view?:View){
  const objects=items.map(o=>{
    const {id,name,color,weight,dashed,labelOff,locked,hidden,guide,rule}=o;
    const style={id,name,color,weight,dashed,labelOff,locked,hidden,guide};
    if(!rule)return {...style,op:o.kind,value:o.kind==='point'?o.origin:o.delta,origin:o.origin};
    return {...style,...rule,origin:o.kind==='vector'&&rule.op!=='between'?o.origin:undefined};
  });
  return JSON.stringify({schemaVersion:1,labId:'vector2d',objects,view},null,2);
}

function position(v:unknown):XY{
  if(!Array.isArray(v)||v.length!==2||!inRange([v[0],v[1]]))throw Error('坐標或分量超出範圍');
  return [v[0],v[1]];
}
const record=(o:unknown):o is Record<string,unknown>=>!!o&&typeof o==='object'&&!Array.isArray(o);
function decode(o:unknown,index:number):Item{
  if(!record(o)||typeof o.id!=='string'||!o.id.trim()||o.id.length>128||
    typeof o.name!=='string'||!o.name.trim()||o.name.length>10||typeof o.op!=='string')
    throw Error('第 '+(index+1)+' 個物件資料不完整');
  const op=o.op;
  const kind=op==='point'||op==='vector'?op:Object.hasOwnProperty.call(specs,op)?specs[op as Operation].result:null;
  if(!kind)throw Error('不支援的運算');
  const color=o.color??'#4751cf';
  if(typeof color!=='string'||!/^#[0-9a-f]{6}$/i.test(color))throw Error('顏色格式不符');
  const weight=o.weight??4;
  if(typeof weight!=='number'||![2,4,6].includes(weight))throw Error('線寬不符');
  const guide=o.guide??'both';
  if(guide!=='path'&&guide!=='both'&&guide!=='none')throw Error('輔助線設定不符');
  let rule:Rule|undefined;
  if(op!=='point'&&op!=='vector'){
    const code=op as Operation;
    if(!Array.isArray(o.inputs)||o.inputs.length!==specs[code].args.length+Number(o.expression!==undefined)||!o.inputs.every(x=>typeof x==='string'))throw Error('運算來源不完整');
    rule={op:code,inputs:o.inputs};
    if(code==='mix'){
      const mix=o.mix as Mix;
      if(!validMix(mix))throw Error('無效的斜格設定');
      const {s,t,region,min,max,step,grid,target,reverse}=mix;
      rule.mix={s,t,region,min,max,step,grid,target,reverse};
    }
    if(o.expression!==undefined){
      if(!specs[code].factor||typeof o.expression!=='string')throw Error('無效的參數算式');
      rule.expression=o.expression;
    }else if(specs[code].factor){
      if(typeof o.factor!=='number'||!Number.isFinite(o.factor))throw Error('無效的係數');
      rule.factor=o.factor;
    }
  }else if(o.inputs!==undefined)throw Error('自由物件不可引用其他物件');
  for(const key of ['locked','hidden','dashed','labelOff']){
    if(o[key]!==undefined&&typeof o[key]!=='boolean')throw Error('設定格式不符');
  }
  const origin=position(op==='point'?o.value:o.origin??[0,0]);
  const base={id:o.id,name:o.name.trim(),color,origin,rule,locked:!!o.locked,hidden:!!o.hidden,
    dashed:!!o.dashed,labelOff:!!o.labelOff,weight,guide:guide as Item['guide']};
  return kind==='point'?{...base,kind}:{...base,kind,delta:rule?[0,0]:position(o.value)};
}
export const fileLimit=2*1024*1024;
export function deserialize(text:string){
  if(text.length>fileLimit)throw Error('檔案超過 2 MB');
  let data:unknown;
  try{data=JSON.parse(text)}catch{throw Error('無法讀取 JSON 檔案')}
  if(!record(data)||data.schemaVersion!==1||data.labId!=='vector2d'||!Array.isArray(data.objects))
    throw Error('請選擇支援的平面向量作品（格式 1）');
  if(data.objects.length>2000)throw Error('最多匯入 2000 個物件');
  const objects=data.objects.map(decode);
  for(const o of objects){
    const target=o.rule?.mix?.target;
    if(target!==undefined&&!objects.some(p=>p.id===target&&p.kind==='point'&&!p.rule))throw Error('找不到獨立的目標點');
  }
  if(new Set(objects.map(o=>o.name)).size!==objects.length)throw Error('物件名稱重複');
  let view:View|undefined;
  if(data.view!==undefined){
    const v=data.view;
    if(!record(v)||typeof v.unit!=='number'||v.unit<.00001||v.unit>640||
      !Array.isArray(v.center)||v.center.length!==2||!v.center.every(n=>Number.isFinite(n)&&Math.abs(n)<=1e12))
      throw Error('無效的視窗範圍');
    view={center:[v.center[0],v.center[1]],unit:v.unit};
  }
  return {items:resolve(objects),view};
}
