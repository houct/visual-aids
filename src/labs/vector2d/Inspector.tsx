import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowUpRight, Check, ChevronDown, CircleDot, Copy, Eye, EyeOff, Layers, Lock, LockOpen, Plus, Trash2, X } from 'lucide-react';
import { format, minus, pair, plus, type XY } from '../plane/view';
import { Arrow } from './Glyph';
import {formula,parseNumber,value} from './operations';
import {create, end, palette, type Item, type Operation} from './model';

type Props={
  connect:(op:Operation,existing?:Item)=>void; shown:Item[]; items:Item[]; active?:Item; preview?:Item; draft?:Item;
  close:()=>void; select:(id:string)=>void; edit:(item?:Item)=>void;
  save:(item:Item)=>boolean; remove:(item:Item)=>void; example:()=>void; clear:()=>void;
};


function Editor({item,items,save,cancel,adding,preview}:{
  item:Item; items:Item[]; save:Props['save']; cancel:()=>void; adding:boolean; preview?:Item
}){
  const vector=item.kind==='vector';
  const [name,setName]=useState(item.name);
  const [color,setColor]=useState(item.color);
  const [weight,setWeight]=useState(item.weight??4);
  const [dashed,setDash]=useState(!!item.dashed);
  const [labelOff,setOff]=useState(!!item.labelOff);
  const [error,setError]=useState('');
  const [tip,setTip]=useState(false);
  const [values,setValues]=useState([...item.origin,...(vector?item.delta:[])].map(String));
  const fields=preview?[...preview.origin,...(preview.kind==='vector'?(tip?end(preview):preview.delta):[])].map(format):values;
  function coordinates(i:number):XY{return [parseNumber(values[i]),parseNumber(values[i+1])]}
  function submit(e:FormEvent){
    e.preventDefault();
    if(!name.trim()||items.some(o=>o.id!==item.id&&o.name===name.trim())){setError('請填寫未使用的名稱');return}
    if(values.some(v=>!Number.isFinite(parseNumber(v)))){setError('請填寫數字或分數，分母不能為零');return}
    const origin=coordinates(0);
    const update={...item,origin,name:name.trim(),color,weight,dashed,labelOff};
    const ok=save(vector?{...update,kind:'vector',delta:tip?minus(coordinates(2),origin):coordinates(2)}:update);
    if(ok===false)setError('起點與分量請控制在正負一百萬以內');
  }
  const row=(i:number)=> <div className="vl-pair">{['x','y'].map((axis,index)=>{
    const n=i+index;
    const label=i===0?(vector?'起點':'坐標'):tip?'終點':'分量';
    return <label key={n}><i>{axis}</i><input aria-label={label+axis} value={fields[n]}
      autoComplete="off" onChange={e=>{setValues(values.map((v,k)=>k===n?e.target.value:v));setError('')}}/></label>
  })}</div>;
  return <form className="vl-editor" onSubmit={submit}>
    <div className="vl-row"><strong>{adding?'新增':''}{item.rule?'外觀與位置':vector?'自由向量':'點'}</strong>
      {adding&&<button type="button" aria-label="取消新增" onClick={cancel}><X/></button>}</div>
    <fieldset disabled={item.locked}>
      <div className="vl-style">
        <input aria-label="名稱" className="vl-name" value={name} maxLength={10} onChange={e=>setName(e.target.value)}/>
        {palette.map((c,i)=><button type="button" aria-label={['靛藍','青綠','橙','莓紅','海藍','紫'][i]} aria-pressed={color===c}
          key={c} onClick={()=>setColor(c)}><span style={{background:c}}>{color===c&&<Check size={15}/>}</span></button>)}
      </div>
      <div className="vl-style-options">
        <select aria-label="粗細" value={weight} onChange={e=>setWeight(Number(e.target.value))}>
          <option value={2}>細</option><option value={4}>標準</option><option value={6}>粗</option>
        </select>
        {vector&&<label><input type="checkbox" checked={dashed} onChange={e=>setDash(e.target.checked)}/> 虛線</label>}
        <label><input type="checkbox" checked={!labelOff} onChange={e=>setOff(!e.target.checked)}/> 標籤</label>
      </div>
      {(!item.rule||(vector&&item.rule.op!=='between'))&&<>
        <div className="vl-field">{vector?'起點':'坐標'}</div>
        {row(0)}
      </>}
      {vector&&!item.rule&&<>
        <div className="vl-switch">{['分量','終點'].map((label,i)=><button type="button" key={label}
          aria-pressed={tip===!!i} onClick={()=>{
            if(tip===!!i)return;
            const next=(tip?minus:plus)(coordinates(2),coordinates(0));
            if(!next.every(Number.isFinite)){setError('請先填好坐標');return}
            setValues([...values.slice(0,2),...next.map(String)]);setTip(!tip);setError('');
          }}>{label}</button>)}</div>
        {row(2)}
      </>}
    </fieldset>
    {error&&<div role="alert">{error}</div>}
    {item.locked?<p>已鎖定，請先在清單解鎖。</p>:<button className="vl-primary" type="submit"><Check/>{adding?'加入畫布':'套用變更'}</button>}
  </form>;
}

export function Inspector({connect,shown,items,active,preview,draft,close,select,edit,save,remove,example,clear}:Props){
  const [menu,setMenu]=useState(false);
  const current=shown.find(o=>o.id===active?.id);
  const body=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const selected=body.current?.querySelector<HTMLElement>('.is-current');
    if(selected&&selected.parentElement)selected.parentElement.scrollTop=selected.offsetTop-selected.parentElement.offsetTop;
    if(body.current)body.current.scrollTop=0;
  },[active?.id,draft]);
  const editing=draft??active;
  function add(kind:Item['kind']){
    setMenu(false);
    edit(create(kind,items,[0,0],[2,1]));
  }
  return <aside className="vl-inspector" aria-label="物件面板">
    <div className="vl-panel-head vl-row">
      <h2><Layers/>物件<span>{items.length}</span></h2>
      <button className="vl-add" aria-expanded={menu} onClick={()=>setMenu(!menu)}><Plus/>新增<ChevronDown size={16}/></button>
      <button aria-label="收合物件面板" onClick={close}><X/></button>
    </div>
    {menu&&<div className="vl-add-menu">
      <button onClick={()=>add('point')}><CircleDot/>新增點</button>
      <button onClick={()=>add('vector')}><ArrowUpRight/>新增向量</button>
    </div>}
    <div className="vl-panel-body" ref={body}>
      {!!items.length&&!draft&&<button className="vl-new-link" onClick={()=>connect(active?.kind==='point'?'between':'add')}><Plus/>建立運算</button>}
      {items.length>0&& !draft && <div className="vl-list">
        {items.map(o=>{
          const live=shown.find(v=>v.id===o.id)??o;
          return <div key={o.id} className={'vl-item'+(active?.id===o.id?' is-current':'')} data-name={o.name}>
            <button aria-label={'選取 '+o.name} aria-pressed={o.id===active?.id} onClick={()=>select(o.id)}>
              <span style={{color:o.color}}>{o.kind==='point'?<CircleDot/>:<ArrowUpRight/>}<i className="vl-letter">{o.name}</i></span>
              <span>{pair(value(live))}{o.rule&&<small>{formula(o.rule,items)}</small>}</span>
            </button>
            <button aria-label={(o.locked?'解鎖 ':'鎖定 ')+o.name} title={o.locked?'解鎖':'鎖定'} onClick={()=>save({...o,locked:!o.locked})}>
              {o.locked?<Lock/>:<LockOpen/>}</button>
            <button aria-label={(o.hidden?'顯示 ':'隱藏 ')+o.name} title={o.hidden?'顯示':'隱藏'} onClick={()=>save({...o,hidden:!o.hidden})}>
              {o.hidden?<EyeOff/>:<Eye/>}</button>
          </div>
        })}
      </div>}
      {!items.length&&!draft&&<div className="vl-empty">
        <svg viewBox="0 0 220 140" aria-hidden="true">
          <g stroke="#dfe5f0" strokeWidth="1">
            {[0,1,2,3,4,5,6].map(i=><path key={i} d={'M0 '+(10+i*20)+'h220'}/>)}
            {Array.from({length:11},(_,i)=><path key={i} d={'M'+(10+i*20)+' 0v140'}/>)}
          </g>
          <g color={palette[0]}><Arrow a={[50,110]} b={[130,30]}/></g>
          <g color={palette[1]}><Arrow a={[50,110]} b={[190,90]}/></g>
          <path d="M130 30V110H50" stroke={palette[0]} strokeDasharray="4 5" fill="none"/>
          <circle cx="50" cy="110" r="5" fill="white" stroke={palette[0]} strokeWidth="3"/>
          <text x="142" y="30" className="vl-letter" fill={palette[0]}>u</text>
          <text x="194" y="80" className="vl-letter" fill={palette[1]}>v</text>
        </svg>
        <h3>畫出第一支向量</h3>
        <p>在格線上拖曳，或按「新增」<br/>直接輸入坐標。</p>
        <button className="vl-example" onClick={example}>試試雙向量範例 <ArrowUpRight/></button>
      </div>}
      {editing&&<div className="vl-details">
        {current?.kind==='vector'&&!draft&&<div className="vl-readout">
          <div><small>終點</small><b>{pair(end(current))}</b></div>
          <div><small>長度</small><b>{format(Math.hypot(...current.delta))}</b></div>
        </div>}
        {active?.rule&&!draft&&<div className="vl-rule">
          <b>{active.name} = {formula(active.rule,items)}</b>
          <button disabled={active.locked} onClick={()=>connect(active.rule!.op,active)}>修改關係</button>
          <p>跟著 {active.rule.inputs.map(id=>items.find(t=>t.id===id)?.name).join('、')} 改變</p>
        </div>}
        <Editor key={JSON.stringify(editing)} item={editing} items={items} save={save} adding={!!draft} cancel={()=>edit()} preview={preview?.id===editing.id?preview:undefined}/>
        {active&&!draft&&<div className="vl-actions">
          <button onClick={()=>{
            const fresh=create(active.kind,items,active.origin,end(active));
            edit({...fresh,origin:plus(active.origin,[1,1])});
          }}><Copy/>複製目前值</button>
          {active.kind==='vector'&&<button onClick={()=>connect('copy')}>連動副本</button>}
          <button disabled={active.locked} onClick={()=>remove(active)}><Trash2/>刪除</button>
        </div>}
      </div>}
      {!!items.length&&!draft&&<button className="vl-clear" onClick={clear}><Trash2/>清空畫布</button>}
    </div>
  </aside>
}
