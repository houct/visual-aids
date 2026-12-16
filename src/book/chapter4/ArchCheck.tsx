import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { blue, grey, gold, ink, label, rose, teal } from '../chapter3/drawing';
import { box, center, dot, line } from '../foundations/visuals';

const X=(x:number)=>188+70*x;
const limit=Math.sqrt(3);

export function ArchCheck(){
  const [c,setC]=useState(1.3);
  const left=(10*c-5)/10, right=(10*c+5)/10;
  const low=Math.max(-limit,-1), high=Math.min(limit,3);
  const allowed=left>=low && right<=high;
  const read=left<low?'左端 '+left+' 超出圓盤。':
    right>high?'右端 '+right+' 的門高只有 '+(9-right**2).toFixed(2)+' 公尺。':'整段合格，最左與最右的光點都在兩個範圍內。';
  return <figure className="c3-lab" data-panel="transfer">
    <svg role="img" viewBox="0 0 440 300" aria-label={'指令 '+c+'，可能位置從 '+left+' 到 '+right+'。'+read}>
      {center(27,'把滑軌升到 6 公尺',ink,18)}
      {box(X(low),43,X(high)-X(low),188,teal,.07,3)}
      {line(X(-2),225,X(3),225,grey,1)}
      {[-2,-1,0,1,2,3].map(t=><g key={t}>
        {line(X(t),219,X(t),230,grey,1)}{label(X(t),247,String(t),grey,14)}
      </g>)}
      {center(65,'圓盤允許  [−1, 3]',teal,16)}
      {line(X(-1),81,X(3),81,teal,4)}{dot(X(-1),81,teal)}{dot(X(3),81,teal)}
      {center(116,'拱門允許  [−√3, √3]',blue,16)}
      {line(X(-limit),132,X(limit),132,blue,4)}{dot(X(-limit),132,blue)}{dot(X(limit),132,blue)}
      {line(X(left),190,X(right),190,gold,7)}
      {dot(X(left),190,left<low?rose:gold)}{dot(X(right),190,right>high?rose:gold)}
      {label(X(left),174,String(left),left<low?rose:gold)}
      {label(X(right),174,String(right),right>high?rose:gold)}
      {line(X(c),190,X(c),225,gold,2,true)}
      {center(278,allowed?'整段都在綠色區域內':'有一部分超出綠色區域',allowed?teal:rose,17)}
    </svg>
    <figcaption><b>4-4.4 · 圖 4</b>　橙線標出可能位置。試著找出最靠右的合格指令。</figcaption>
    <div className="c3-instrument">
      <div className="c3-reading" aria-live="polite">{read}</div>
      <div className="flex items-center justify-between">
        <output>指令 c　{c} 公尺</output>
        <button className="c3-link" type="button" onClick={()=>setC(c===1.3?1.2:1.3)}>
          <RotateCcw size={14}/>{c===1.3?'左移 0.1 公尺':'回到原例'}
        </button>
      </div>
      <input type="range" className="w-full block h-9 accent-indigo-700 cursor-pointer"
        aria-label="升高滑軌後的指令位置" min={-1} max={2} step={0.1} value={c}
        onChange={e=>setC(Number(e.target.value))}/>
      <p className="text-sm text-stone-600">每格 0.1 公尺。若指令能再細分，右界應寫成哪個根式？</p>
    </div>
  </figure>;
}
