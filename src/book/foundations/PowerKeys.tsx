import { useState } from 'react';

type Key = 'xʸ'|'√x'|'10ˣ'|'log';
const visibleNumber = (n:number) => Number(n.toPrecision(12)).toString();
const read = (s:string) => {
  const t=s.trim().replace(/−/g,'-');
  return /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(t) ? Number(t) : NaN;
};

export function PowerKeys() {
  const [x,setX]=useState('2');
  const [y,setY]=useState('3');
  const [last,setLast]=useState<{n:number; expression:string}|null>(null);
  const [error,setError]=useState('');
  function run(op:Key) {
    const a=read(x), b=read(y);
    const fail=(msg:string)=>{setError(msg);setLast(null);};
    if(!Number.isFinite(a) || (op==='xʸ' && !Number.isFinite(b))) return fail('請輸入數字，可用 3.2E-4 這樣的寫法。');
    if(op==='log' && a<=0) return fail('常用對數的輸入必須大於零。');
    if(op==='√x' && a<0) return fail('負數沒有實數平方根。');
    if(op==='xʸ' && a===0 && b<=0) return fail('本課中，底數是零時只計算正次方。');
    if(op==='xʸ' && a<0 && !Number.isInteger(b)) return fail('本課的非整數次方使用正底數。');
    const n=op==='log'?Math.log10(a):op==='√x'?Math.sqrt(a):op==='10ˣ'?10**a:a**b;
    if(!Number.isFinite(n)) return fail('超出計算範圍。試著先估計量級。');
    if(n===0 && (op==='10ˣ'||(op==='xʸ'&&a!==0))) return fail('數值太小，已超出可表示的精度，不能當成真正的零。');
    const expression=op==='xʸ'?'('+a+') ^ ('+b+')':op==='log'?'log('+a+')':op==='√x'?'√('+a+')':'10 ^ ('+a+')';
    setLast({n,expression});setError('');
  }
  return <details className="c3-notes rounded-xl border border-stone-300 p-4">
    <summary>計算機練習　xʸ、√x、10ˣ、log</summary>
    <p>先填 x。只有 xʸ 需要再填 y。下方顯示至多 12 位有效數字。</p>
    <div className="flex gap-4">
      {(['x','y'] as const).map(key=><label key={key} className="flex min-w-0 flex-1 items-center gap-2">
        {key}<input type="text" autoComplete="off" value={key==='x'?x:y}
          aria-label={'計算機 '+key} className="w-full min-w-0 border border-stone-300 rounded-lg px-2"
          onChange={e=>{(key==='x'?setX:setY)(e.target.value);setError('');}}/>
      </label>)}
    </div>
    <div className="flex flex-wrap gap-2">
      {(['xʸ','√x','10ˣ','log'] as const).map(op=><button key={op} className="c3-choice" onClick={()=>run(op)}>{op}</button>)}
    </div>
    <div role="status" className="min-h-10 break-all text-teal-900">
      {error || (last ? last.expression+' ≈ '+visibleNumber(last.n) : '按一個運算鍵，看看結果。')}
    </div>
    <div className="flex flex-wrap gap-2">
      <button className="c3-link disabled:opacity-50" disabled={!last} onClick={()=>last && setX(String(last.n))}>結果帶入 x</button>
      <button className="c3-link disabled:opacity-50" disabled={!last} onClick={()=>last && setY(String(last.n))}>結果帶入 y</button>
    </div>
    <p className="text-sm">帶入時保留瀏覽器算出的精度。試試把 x 設為 2，先按 √x，將結果帶入 y，再按 xʸ 算 2 的 √2 次方。</p>
  </details>;
}
