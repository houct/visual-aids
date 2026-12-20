import {useState} from 'react';
import {ArrowUpRight,Check,ChevronRight,Minus,Plus,Target,Pencil,X} from 'lucide-react';
import type {XY} from '../../../plane/view';
import {Factor} from './Factor';
import {clampTarget,coords,display,readFactor,type Scene,type FactorKey,type Handle} from './model';

type Props={
  data:Scene; axis:FactorKey; choose:(axis:FactorKey)=>void;
  commit:(data:Scene)=>void;
};

export function PointControls({data,handle,commit}:{data:Scene;handle:Handle;commit:(data:Scene)=>void}){
  const point=data[handle];
  return <div className="mc-position">
    {(['x','y'] as const).map((axis,i)=>{
      const move=(n:number)=>{
        const p:XY=[...point];p[i]=clampTarget(p[i]+n);commit({...data,[handle]:p});
      };
      return <div key={axis}>
        <button disabled={point[i]<=-6} aria-label={axis+' 減 1'} onClick={()=>move(-1)}><Minus/></button>
        <b>{axis} = {display(point[i])}</b>
        <button disabled={point[i]>=6} aria-label={axis+' 加 1'} onClick={()=>move(1)}><Plus/></button>
      </div>;
    })}
  </div>;
}

function NumberInput({data,axis,commit}:{data:Scene;axis:FactorKey;commit:(data:Scene)=>void}){
  const [text,setText]=useState<string>();
  const [invalid,fail]=useState(false);
  const name=axis==='t'?'綠色倍數':'藍色倍數';
  function close(){setText(undefined);fail(false)}
  if(text===undefined)return <button className="mc-number" aria-label={'輸入'+name} onClick={()=>{
    const shown=display(data[axis]);
    setText(shown.includes('/')?shown:String(data[axis]));
  }}>
    × {display(data[axis])} <Pencil/></button>;
  return <form className="mc-number-form" onSubmit={e=>{
    e.preventDefault();
    const n=readFactor(text,data.box);
    if(n===undefined){fail(true);return}
    commit({...data,[axis]:n});close();
  }}>
    <input aria-label={name} autoFocus value={text} onFocus={e=>e.target.select()}
      onChange={e=>{fail(false);setText(e.target.value)}} placeholder="例 1/2"
      onKeyDown={e=>{if(e.key==='Escape'){e.stopPropagation();close()}}}/>
    <button aria-label="套用倍數"><Check/></button>
    <button type="button" aria-label="取消輸入" onClick={close}><X/></button>
    {invalid&&<small role="alert">{data.box?'請輸入 0 到 1 之間的數':'請輸入 −100 到 100 的數或分數'}</small>}
  </form>;
}

type AdjustProps=Props & {
  target:boolean; allowTarget:boolean; editTarget:()=>void; cycle:number; guide:boolean;
  limit:number; preview:(data:Scene)=>void; finish:()=>void; cancel:()=>void;
};

export function Adjust({data,axis,choose,commit,allowTarget,editTarget,cycle,target,guide,limit,preview,finish,cancel}:AdjustProps){
  const other=axis==='t'?'s':'t';
  function button(key:FactorKey){
    return <button data-tone={key} onClick={()=>choose(key)}>
      <ArrowUpRight/>{key==='t'?'綠箭頭':'藍箭頭'} × {display(data[key])}<ChevronRight/>
    </button>;
  }
  return <>
    <div className="mc-main" data-tone={target?'target':axis}>
      <div className="mc-label">
        {target?<><Target/>目標 P <strong>{coords(data.target)}</strong></>:
          <><ArrowUpRight/>{axis==='s'?'藍箭頭 u':'綠箭頭 v'}
            <NumberInput key={axis+cycle} axis={axis} data={data} commit={commit}/></>}
      </div>
      {target?<PointControls data={data} handle="target" commit={commit}/>:
        <Factor key={axis+cycle} label={axis==='t'?'綠箭頭 v 的倍數':'藍箭頭 u 的倍數'} value={data[axis]}
          limit={limit} guide={guide} box={data.box} preview={n=>preview({...data,[axis]:n})} change={n=>commit({...data,[axis]:n})}
          finish={finish} cancel={cancel}/>}
    </div>
    <div className="mc-switches">
      {target?<>{button('t')}{button('s')}</>:<>
        {button(other)}
        {allowTarget&&<button data-tone="target" onClick={editTarget}><Target/>移動目標<ChevronRight/></button>}
      </>}
    </div>
  </>;
}
