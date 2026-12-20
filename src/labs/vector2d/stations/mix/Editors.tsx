import {useState} from 'react';
import {ArrowLeft,ArrowLeftRight,Grid2X2} from 'lucide-react';
import {PointControls} from './Controls';
import {coords,description,difference,endpoint,equal,picture,reached,reachText,rules,shape,withRule,type Scene,type MixState} from './model';

type EditorProps={data:Scene;commit:(value:Scene)=>void;close:()=>void};
export function Back({close}:{close:()=>void}){
  return <button className="mc-back" onClick={close}><ArrowLeft/>回到操作</button>;
}
export function Directions({data,commit,close,id,choose}:EditorProps & {id:'u'|'v';choose:(id:'u'|'v')=>void}){
  return <div className="mc-editor">
    <Back close={close}/>
    <h2>改方向</h2>
    <p>拖 u、v 的圓把手，或點格點。倍數保持不變。</p>
    <div className="mc-options">
      {(['u','v'] as const).map(k=><button key={k} data-tone={k==='u'?'s':'t'}
        aria-pressed={k===id} onClick={()=>choose(k)}>{k} {coords(data[k])}</button>)}
    </div>
    <div data-tone={id==='u'?'s':'t'}><PointControls data={data} handle={id} commit={commit}/></div>
    <div className="mc-options">
      <button aria-pressed={data.grid} onClick={()=>commit({...data,grid:!data.grid})}><Grid2X2/>斜格紙</button>
      <button onClick={()=>commit({...data,reverse:!data.reverse})}><ArrowLeftRight/>換順序</button>
    </div>
    <p>現在先走{data.reverse?'綠色 v，再走藍色 u':'藍色 u，再走綠色 v'}。</p>
  </div>;
}

export function Rules({data,commit,close,box,select}:EditorProps & {box:boolean;select:(box:boolean)=>void}){
  const next=withRule(data,box);
  const changed=data.s!==next.s||data.t!==next.t;
  return <div className="mc-editor">
    <Back close={close}/>
    <h2>改規則</h2>
    <p>兩支箭頭和 P 不動，試著限制倍數。</p>
    <div className="mc-options">{[false,true].map(b=>
      <button key={String(b)} aria-pressed={b===box} onClick={()=>select(b)}>{rules({...data,box:b})}</button>)}</div>
    <div className="mc-result" role="status">
      <b>{box!==data.box?'預覽':'目前'} · {shape(next)}</b>
      <p>{reachText(next)}。</p>
      {changed&&<p>原倍數超出 0 到 1。套用後{description(next)}。</p>}
    </div>
    <div className="mc-options">
      <button onClick={close}>保留原規則</button>
      <button className="mc-primary" onClick={()=>{commit(next);close()}}>套用規則</button>
    </div>
  </div>;
}

function Summary({value,label,showArrows}:{value:MixState;label:string;showArrows:boolean}){
  return <div className="mc-summary">
    <strong>{label} · {rules(value)}</strong>
    {showArrows&&<p>u {coords(value.u)}　v {coords(value.v)}</p>}
    <p>{description(value)}</p>
    <p>P {coords(value.target)}　{reached(value)?'已抵達':reachText(value)}</p>
  </div>;
}
export function Compare({data,commit,close}:EditorProps){
  const [replace,ask]=useState(false);
  const old=data.saved;
  if(!old)return <div className="mc-editor"><Back close={close}/><p>目前沒有保留的圖。</p></div>;
  const changed=!equal(data.u,old.u)||!equal(data.v,old.v);
  return <div className="mc-editor mc-compare">
    <div className="mc-compare-head"><Back close={close}/><h2>比較兩次走法</h2></div>
    <p className="mc-insight" role="status">{difference(old,data)}</p>
    <Summary value={old} label="虛線" showArrows={changed}/>
    <Summary value={data} label="實線" showArrows={changed}/>
    {!equal(data.target,old.target)&&<button className="mc-align" onClick={()=>commit({...data,target:old.target})}>
      把 P 放回 {coords(old.target)}
    </button>}
    {replace?<div className="mc-result">
      <p>要改用 Q {coords(endpoint(data))} 這張圖來比較嗎？</p>
      <div className="mc-options">
        <button onClick={()=>ask(false)}>取消</button>
        <button className="mc-primary" onClick={()=>{commit({...data,saved:picture(data)});close()}}>確認替換</button>
      </div>
    </div>:<div className="mc-options">
      <button onClick={()=>{commit(picture(data));close()}}>清除比較</button>
      <button onClick={()=>ask(true)}>替換留圖</button>
    </div>}
  </div>;
}
