import type {ReactNode} from 'react';
import {ArrowLeft,Eye,EyeOff,Minus,Plus,RotateCcw} from 'lucide-react';
import {coords,difference,display,endpoint,maxInput,rules,same,type FactorKey,type MixState} from './model';

// Nothing in this view commits to the student's history or comparison slot.
export type Projection={before:MixState;now:MixState;hidden:boolean};

function Result({data,old}:{data:MixState;old?:boolean}){
  return <div className="mc-reading">
    <strong>{old?'虛線':'實線'}　Q {coords(endpoint(data))}</strong>
    <p><span>藍 × {display(data.s)}</span>　<span>綠 × {display(data.t)}</span></p>
    <small>{rules(data)} · P {coords(data.target)}</small>
  </div>;
}

type Props={value:Projection;set:(next:Projection)=>void;close:()=>void;children:ReactNode};
export function Projector({value,set,close,children}:Props){
  const {now,before,hidden}=value;
  const unchanged=same(before,now);
  function nudge(key:FactorKey){
    const name=key==='t'?'綠色':'藍色';
    const step=now.box?.25:1;
    const adjust=(sign:number)=>{
      const n=Math.max(now.box?0:-maxInput,Math.min(now.box?1:maxInput,now[key]+sign*step));
      return <button aria-label={name+(sign>0?'增加':'減少')} disabled={n===now[key]}
        onClick={()=>set({...value,now:{...now,[key]:n},hidden:true})}>
        {sign>0?<Plus/>:<Minus/>}
      </button>;
    };
    return <div data-tone={key}>{adjust(-1)}<b>{name} {key==='t'?'v':'u'}</b>{adjust(1)}</div>;
  }
  return <main className="ml-page ml-station mc-project">
    <header className="ml-bar">
      <button onClick={close}><ArrowLeft/>回原圖</button>
      <h1>向量調色盤 · 課堂投影</h1>
      <button autoFocus className="mc-reveal" onClick={()=>set({...value,hidden:!hidden})}>
        {hidden?<><Eye/>顯示兩次結果</>:<><EyeOff/>隱藏讀數</>}
      </button>
    </header>
    <section className="ml-desk" aria-label="投影圖">{children}</section>
    <section className="ml-controls" aria-label="投影操作">
      <div className="mc-panel">
        <div role="status">
          {hidden?<div className="mc-guess">
            <h2>{unchanged?'改一支箭頭，終點會往哪裡移？':'從虛線到實線，終點怎麼變了？'}</h2>
            <p>{unchanged?'先猜方向，再按下方的加減鍵。':'哪個條件變了？試著用格數說明。'}</p>
          </div>:<>
            <h2>{difference(before,now)}</h2>
            <Result data={before} old/>
            <Result data={now}/>
          </>}
        </div>
        <div className="mc-nudge">{nudge('t')}{nudge('s')}</div>
        <button className="mc-anchor" disabled={unchanged} onClick={()=>set({before:now,now,hidden:true})}>
          <RotateCcw/>從現在的位置再猜
        </button>
        <p className="mc-copy-note">只改投影副本，回原圖後保留原來的操作。</p>
      </div>
    </section>
  </main>;
}
