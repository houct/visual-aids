import {dependents,evaluate} from '../core/dependencies.ts';
import {arithmetic,combine,initialMix,validMix,numberText} from './combination.ts';
import {minus,plus,type XY} from '../plane/view.ts';
import {create,inRange,replace,type Item,type Rule,type Operation} from './model.ts';

type Kind=Item['kind'];
type Spec={label:string;args:Kind[];result:Kind;fields:string[];factor?:string};
export const specs:Record<Operation,Spec>={
  add:{label:'向量加法',args:['vector','vector'],result:'vector',fields:['第一支','第二支']},
  subtract:{label:'向量減法',args:['vector','vector'],result:'vector',fields:['被減向量','減去']},
  scale:{label:'係數積',args:['vector'],result:'vector',fields:['向量'],factor:'係數 k'},
  reverse:{label:'反向量',args:['vector'],result:'vector',fields:['向量']},
  between:{label:'兩點位移',args:['point','point'],result:'vector',fields:['起點','終點']},
  translate:{label:'點加向量',args:['point','vector'],result:'point',fields:['起點','位移']},
  section:{label:'分點',args:['point','point'],result:'point',fields:['起點','終點'],factor:'比例 t'},
  copy:{label:'連動副本',args:['vector'],result:'vector',fields:['向量']},
  mix:{label:'線性組合',args:['vector','vector'],result:'vector',fields:['第一個方向','第二個方向']},
};
export function formula(r:Rule,items:Item[]){
  const [a,b]=r.inputs.map(id=>items.find(o=>o.id===id)?.name??'？');
  const k=r.expression?'('+r.expression+')':String(r.factor).replace('-','−');
  switch(r.op){
    case 'between':return b+' − '+a;
    case 'translate':case 'add':return a+' + '+b;
    case 'subtract':return a+' − '+b;
    case 'reverse':return '−'+a;
    case 'scale':return k+' × '+a;
    case 'section':return a+' + '+k+' × ('+b+' − '+a+')';
    case 'copy':return a;
    case 'mix':return r.mix?numberText(r.mix.s)+' × '+a+' + ('+numberText(r.mix.t)+') × '+b:'';
  }
}
export const value=(o:Item):XY=>o.kind==='vector'?o.delta:o.origin;
const times=([x,y]:XY,k:number):XY=>[k*x,k*y];

function compute(o:Item,parents:Item[]):Item{
  const r=o.rule!;
  if(!Object.hasOwnProperty.call(specs,r.op))throw Error('不支援的運算');
  const spec=specs[r.op];
  let factor=r.factor;
  if(r.expression!==undefined){
    const source=parents[parents.length-1]?.rule?.mix;
    if(!source||!spec.factor||typeof r.expression!=='string')throw Error('請選取斜格作為參數來源');
    factor=arithmetic(r.expression,{s:source.s,t:source.t});
    parents=parents.slice(0,-1);
  }
  if(spec.result!==o.kind||parents.length!==spec.args.length||parents.some((p,i)=>p.kind!==spec.args[i])){
    throw Error(o.name+' 的來源種類或數量不符');
  }
  if(spec.factor&&!Number.isFinite(factor))throw Error(o.name+' 的係數無效，分母不可為零');
  const [a,b]=parents.map(value);
  let result:XY;
  switch(r.op){
    case 'add':case 'translate':result=plus(a,b);break;
    case 'subtract':result=minus(a,b);break;
    case 'between':result=minus(b,a);break;
    case 'copy':result=a;break;
    case 'reverse':result=times(a,-1);break;
    case 'scale':result=times(a,factor!);break;
    case 'section':result=plus(a,times(minus(b,a),factor!));break;
    case 'mix':
      if(!validMix(r.mix))throw Error('斜格的係數或範圍不正確');
      result=combine(a,b,r.mix.s,r.mix.t);break;
  }
  if(!inRange(result))throw Error(o.name+' 的計算結果超出正負一百萬，請調整來源');
  if(o.kind==='point')return {...o,origin:result};
  return {...o,origin:r.op==='between'?a:o.origin,delta:result};
}
export const resolve=(items:Item[],changed?:string)=>evaluate(items,compute,changed);
export function update(items:Item[],o:Item){
  if(!inRange(o.origin)||!inRange(value(o)))throw Error('起點與分量請控制在正負一百萬以內');
  if(!o.name.trim()||items.some(p=>p.id!==o.id&&p.name===o.name))throw Error('請填寫未使用的名稱');
  return resolve(items.some(p=>p.id===o.id)?replace(items,o):[...items,o],o.id);
}
export function build(items:Item[],rule:Rule,existing?:Item){
  const kind=specs[rule.op].result;
  const source=items.find(o=>o.id===rule.inputs[0]);
  const origin=rule.op==='copy'&&source?plus(source.origin,[1,1]):source?.origin??[0,0] as XY;
  const obj=existing??create(kind,items,origin);
  if(!existing&&rule.op==='mix'){
    obj.color='#c25719';
    if(!items.some(o=>o.name==='p'))obj.name='p';
  }
  return {...obj,rule:rule.op==='mix'?{...rule,mix:rule.mix??initialMix()}:rule};
}
export function independent(o:Item):Item{
  const copy={...o};
  delete copy.rule;
  delete copy.guide;
  return copy;
}
export function removeSource(items:Item[],id:string,freeze:boolean){
  const affected=new Set(dependents(items,id).map(o=>o.id));
  return items.filter(o=>o.id!==id&&(freeze||!affected.has(o.id)))
    .map(o=>{
      if(affected.has(o.id))return independent(o);
      const target=o.rule?.mix?.target;
      if(o.rule?.mix&&target&&(target===id||(!freeze&&affected.has(target)))){
        return {...o,rule:{...o.rule,mix:{...o.rule.mix,target:undefined}}};
      }
      return o;
    });
}
export function parseNumber(s:string) {
  return arithmetic(s);
}
