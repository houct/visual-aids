import {ArrowLeftRight,Check,X} from 'lucide-react';
import { dependents } from '../core/dependencies';
import { pair } from '../plane/view';
import {type Item,type Operation} from './model';
import {build,formula,parseNumber,specs,update,value} from './operations';

export type Draft={
  obj:Item; op:Operation; inputs:string[]; factor:string; slot:number; editing:boolean; source?:string;
};
export type Plan={items:Item[];result?:Item;error?:string};

export function begin(items:Item[],op:Operation,first?:Item,existing?:Item):Draft{
  const spec=specs[op];
  const sources=items.filter(o=>o.id!==existing?.id);
  const rule=existing?.rule?.op===op?existing.rule:undefined;
  const inputs:string[]=[];
  spec.args.forEach((kind,i)=>{
    const options=sources.filter(o=>o.kind===kind);
    const preferred=first?.kind===kind&&!inputs.includes(first.id)?first:options.find(o=>!inputs.includes(o.id));
    inputs.push(rule?.inputs[i]??preferred?.id??options[0]?.id??'');
  });
  const factor=rule?.expression??String(rule?.factor??(op==='section'?.5:2));
  const obj=build(items,{op,inputs,factor:Number(factor),mix:rule?.mix},existing);
  return {obj,op,inputs,factor,slot:0,editing:!!existing,source:rule?.expression?rule.inputs[spec.args.length]:undefined};
}

export function plan(items:Item[],draft:Draft):Plan{
  const {op,inputs,factor,obj}=draft;
  if(inputs.some(id=>!id))return {items,error:'先在畫布上畫出需要的點或向量。'};
  try{
    const rule=draft.source?{op,inputs:[...inputs,draft.source],expression:factor}:
      {op,inputs,factor:specs[op].factor?parseNumber(factor):undefined,mix:op==='mix'?obj.rule?.mix:undefined};
    const next=update(items,{...obj,name:obj.name.trim(),rule});
    return {items:next,result:next.find(o=>o.id===obj.id)};
  }catch(e){return {items,error:(e as Error).message}}
}

export function chooseInput(d:Draft,index:number,id:string){
  return {...d,inputs:d.inputs.map((x,i)=>i===index?id:x),slot:(index+1)%d.inputs.length};
}

export function Connect({items,draft:d,set,plan:p,cancel,apply}:{
  items:Item[];draft:Draft;set:(d:Draft)=>void;plan:Plan;cancel:()=>void;apply:()=>void
}){
  const {op,inputs,obj}=d;
  const spec=specs[op];
  const affected=d.editing?dependents(items,obj.id):[];
  const other=spec.args.length===2&&spec.args[0]===spec.args[1];
  return <aside className="vl-inspector vl-connect" aria-label="建構預覽">
    <div className="vl-panel-head vl-row"><h2>{d.editing?'修改關係':'試一試'}</h2>
      <button aria-label="取消建構" onClick={cancel}><X/></button></div>
    <form onSubmit={e=>{e.preventDefault();if(p.result)apply()}}>
      <div className="vl-panel-body">
        <select aria-label="運算方式" value={op} onChange={e=>set(begin(items,e.target.value as Operation,undefined,d.editing?obj:undefined))}>
          {Object.entries(specs).filter(([,s])=>!d.editing||s.result===obj.kind)
            .map(([key,s])=><option key={key} value={key}>{s.label}</option>)}
        </select>
        <div className="vl-result" aria-live="polite">
          {p.result?.rule?<><b style={{color:obj.color}}>{p.result.name} = {formula(p.result.rule,items)}</b>
            <span>{pair(value(p.result))}</span></>:<span role="alert">{p.error}</span>}
        </div>
        <div className="vl-operands">
          {spec.args.map((kind,i)=><label key={i}>
            <span>{spec.fields[i]}</span>
            <select aria-label={spec.fields[i]} value={inputs[i]} onFocus={()=>set({...d,slot:i})}
              onChange={e=>set(chooseInput(d,i,e.target.value))}>
              {!inputs[i]&&<option value="">尚無{kind==='point'?'點':'向量'}</option>}
              {items.filter(o=>o.kind===kind&&o.id!==obj.id).map(o=>
                <option key={o.id} value={o.id}>{o.name} {pair(value(o))}</option>)}
            </select>
          </label>)}
        </div>
        {other&&<button className="vl-flip" type="button" onClick={()=>set({...d,inputs:[...inputs].reverse()})}><ArrowLeftRight/>交換順序</button>}
        {spec.factor&&<div className="vl-factor">
          {items.some(o=>o.rule?.mix&&o.id!==obj.id)&&<select aria-label="參數來源" value={d.source??''}
            onChange={e=>set({...d,source:e.target.value||undefined,factor:e.target.value?'s':'1'})}>
            <option value="">固定數值</option>
            {items.filter(o=>o.rule?.mix&&o.id!==obj.id).map(o=><option key={o.id} value={o.id}>跟著 {o.name} 的 s、t 改變</option>)}
          </select>}
          <label>{spec.factor}<input aria-label={spec.factor} value={d.factor} onChange={e=>set({...d,factor:e.target.value})}/></label>
          {d.source?<p>可用 s、t 和四則運算，例如 (s+t)/2。</p>:<>
          <input type="range" min="-3" max="3" step=".1" aria-label="調整倍數" value={parseNumber(d.factor)||0}
            onChange={e=>set({...d,factor:e.target.value})}/>
          <div>{[-2,-1,0,'1/2',1,2].map(k=><button key={k} type="button" onClick={()=>set({...d,factor:String(k)})}>{k}</button>)}</div>
          </>}
        </div>}
        {(op==='add'||op==='subtract')&&<div className="vl-switch">
          {(['both','path','none'] as const).map((guide,i)=><button type="button" key={guide} aria-pressed={(obj.guide??'both')===guide}
            onClick={()=>set({...d,obj:{...obj,guide}})}>{[(op==='add'?'平行四邊形':'比較尖端'),'首尾相接','只看結果'][i]}</button>)}
        </div>}
        <label className="vl-result-name">結果名稱<input maxLength={10} value={obj.name}
          onChange={e=>set({...d,obj:{...obj,name:e.target.value}})}/></label>
        {affected.length>0&&<p>也會更新 {affected.map(o=>o.name).join('、')}</p>}
        <p>可以直接在圖上選「{spec.fields[d.slot]}」。{op==='add'?'換個順序，終點有改變嗎？':op==='subtract'?'注意差向量指向哪一個尖端。':'改變原圖，結果也會跟著變。'}</p>
      </div>
      <div className="vl-confirm"><button type="button" onClick={cancel}>取消</button>
        <button className="vl-primary" disabled={!p.result}><Check/>{d.editing?'套用關係':'留下結果'}</button></div>
    </form>
  </aside>
}
