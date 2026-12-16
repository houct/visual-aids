import { ArrowRight, CornerDownLeft, Delete } from 'lucide-react';

const keys = [
  ['加', '+'], ['減', '−'], ['乘', '×'], ['除', '÷'],
  ['分數', '/'], ['次方', '^'], ['平方根', '√'], ['括號', '()'],
] as const;

// The same muted block marks an editable slot in every template.
function SymbolIcon({symbol}:{symbol:string}) {
  const slot = (x:number,y:number,w:number,h:number) =>
    <rect x={x} y={y} width={w} height={h} rx="1.4" stroke="none" fill="#a4a8b4"/>;
  return <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"
    stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" fill="none">
    {symbol==='+' && <path d="M5.5 12h13 M12 5.5v13"/>}
    {symbol==='−' && <path d="M5.5 12h13"/>}
    {symbol==='×' && <path d="M7 7l10 10 M17 7 7 17"/>}
    {symbol==='÷' && <>
      <path d="M5 12h14"/>
      <g fill="currentColor" stroke="none"><circle cx="12" cy="6.5" r="1.55"/><circle cx="12" cy="17.5" r="1.55"/></g>
    </>}
    {symbol==='/' && <>
      {slot(7,3,10,6)}<path d="M4 12h16" strokeWidth="1.9"/>{slot(7,15,10,6)}
    </>}
    {symbol==='^' && <>{slot(2.5,9,11,11)}{slot(15,3,7,7)}</>}
    {symbol==='√' && <>
      <path d="M2 13.5 4.4 12l3.1 7.5L10.2 5H22" strokeWidth="2"/>
      {slot(11.5,8.5,9,10.5)}
    </>}
    {symbol==='()' && <>
      <path d="M6 4Q.8 12 6 20M18 4q5.2 8 0 16" strokeWidth="2.1"/>
      {slot(8,6.5,8,11)}
    </>}
  </svg>;
}

type Props = { insert:(key:string)=>void; touch:boolean };
export function MathSymbols({insert,touch}:Props) {
  return <div role="group" aria-label="數學符號" className="grid grid-cols-4 gap-1">
    {keys.map(([label,key])=>
      <button type="button" aria-label={label} title={label} key={key} onClick={()=>insert(key)}
        className={`grid place-items-center rounded-[5px] text-white hover:bg-[#35394d] active:bg-indigo-600 focus-visible:ring-2 ring-sky-400 ${touch?'h-11 bg-[#2a2f3d]':'h-[34px] bg-[#1b1c28]'}`}>
        <SymbolIcon symbol={key}/>
      </button>
    )}
  </div>;
}

export function TouchKeys({insert, symbols, toggle, submit, clear, backspace, move}: Omit<Props,'touch'> & {
  symbols:boolean; toggle:()=>void; submit:()=>void; clear:()=>void; backspace:()=>void; move:()=>void;
}) {
  const keyStyle='h-10 rounded-lg font-semibold grid place-items-center bg-[#2a2f3d] active:bg-indigo-600';
  return <div className="rounded-2xl bg-[#191b25] p-2 text-white text-base shadow-lg">
    {symbols ? <MathSymbols touch insert={insert}/> :
      <div className="grid grid-cols-4 gap-1">
        {['7','8','9','delete','4','5','6','/','1','2','3','clear','0','−','.','next'].map(key=>{
          if (key==='delete') return <button key={key} type="button" className={keyStyle+' text-rose-200'} aria-label="退格" onClick={backspace}><Delete size={19}/></button>;
          if (key==='clear') return <button key={key} type="button" className={keyStyle+' text-amber-200 text-xs'} onClick={clear}>清空</button>;
          if (key==='next') return <button key={key} type="button" className={keyStyle} aria-label="下一格或移出算式" onClick={move}><ArrowRight size={19}/></button>;
          if (key==='/') return <button key={key} type="button" className={keyStyle} aria-label="分數" onClick={()=>insert(key)}><SymbolIcon symbol={key}/></button>;
          return <button type="button" key={key} className={keyStyle} onClick={()=>insert(key)}>{key}</button>;
        })}
      </div>}
    <div className="mt-1 grid grid-cols-2 gap-1 text-sm">
      <button type="button" className={keyStyle} onClick={toggle}>{symbols?'數字':'數學符號'}</button>
      <button type="button" className="flex justify-center items-center gap-2 rounded-lg bg-[#0874d5] font-bold" onClick={submit}>確認 <CornerDownLeft size={15}/></button>
    </div>
  </div>;
}
