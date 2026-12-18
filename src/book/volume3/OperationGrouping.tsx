import { useState } from 'react';
import { Tex } from '../components/MathFormula';
import { Arrow,green,indigo,ochre } from './VectorPlane';
import { useLink } from './VectorReading';
import { VectorTag } from './OperationFigures';
import type { Point } from './vectorModel';

// Same scale in both directions. E is one unit east of C.
const O:Point=[40,220],A:Point=[226,158],C:Point=[164,34],E:Point=[226,34];
const plum='#88418a',chord='#20608c';

export function Grouping(){
  const [right,setRight]=useState(false);
  const {link,active}=useLink();
  const pair=right?'AE':'OC';
  const [start,end]=right?[A,E]:[O,C];
  return <div className="vo-grouping vo-pair" data-right={right}>
    <div className="space-y-3">
      <h3 className="c3-heading">三個向量的加法</h3>
      <p className="book-prose">沿圖 1 的藍箭頭走到 A，再沿橙箭頭走到 C。現在多走一段，從 C 向右走 1 格到 E。把這段位移記作 <Tex math="\overrightharpoon{w}=\overrightharpoon{CE}"/>。</p>
      <p className="book-prose">沿著 O → A → C → E 走，順序固定。可以先把哪兩段合成一支箭頭？</p>
    </div>
    <div className="vo-merge">
      <svg viewBox="0 0 280 248" role="img" aria-label={'依序走 OA、AC、CE，先合成 '+pair+'，總位移都是 OE'}>
        <g className="vo-legs">
          <g opacity={right?1:.42}><Arrow start={O} end={A} color={indigo}/></g>
          <g opacity=".42"><Arrow start={A} end={C} color={ochre}/></g>
          <g opacity={right ? .42 : 1}><Arrow start={C} end={E} color={plum}/></g>
        </g>
        <g key={pair} {...link('chord')} data-merged={pair}>
          {active==='chord'&&<path d={'M'+start+'L'+end} className="vi-halo" stroke={chord}/>}
          <Arrow start={start} end={end} color={chord} trace/>
        </g>
        <g {...link('x')}>
          {active==='x'&&<path d={'M'+O+'L'+E} className="vi-halo" stroke={green}/>}
          <Arrow start={O} end={E} color={green}/>
        </g>
        <g className="vo-letters" fill="#393951" textAnchor="middle">
          <text x="25" y="238">O</text><text x="242" y="167">A</text>
          <text x="150" y="28">C</text><text x="240" y="30">E</text>
          <VectorTag x={141} y={213} name="u" color={indigo}/>
          <VectorTag x={180} y={128} name="v" color={ochre}/>
          <VectorTag x={196} y={24} name="w" color={plum}/>
        </g>
      </svg>
      <div className="vo-groups" role="group" aria-label="選擇先合併的兩段">
        <button aria-pressed={!right} onClick={()=>setRight(false)}>先合併前兩段</button>
        <button aria-pressed={right} onClick={()=>setRight(true)}>先合併後兩段</button>
      </div>
      <div className="vo-merge-steps" aria-live="polite">
        <div>{right?'從 A 經 C 到 E':'從 O 經 A 到 C'}，
          <button {...link('chord')}><Tex math={right?'\\overrightharpoon{v}+\\overrightharpoon{w}=\\overrightharpoon{AE}':
            '\\overrightharpoon{u}+\\overrightharpoon{v}=\\overrightharpoon{OC}'}/></button>。</div>
        <div><Tex math={right?'\\overrightharpoon{OA}+\\overrightharpoon{AE}':'\\overrightharpoon{OC}+\\overrightharpoon{CE}'}/>
          <button {...link('x')}><Tex math="=\overrightharpoon{OE}"/></button></div>
      </div>
    </div>
    <div className="vo-after space-y-3">
      <p className="book-prose">先合併前兩段，就從 O 直達 C，再走到 E。先合併後兩段，就走到 A，再從 A 直達 E。</p>
      <p className="book-prose">括號表示先合併的兩段。改變括號的位置，總位移仍是<button {...link('x')}><Tex math="\overrightharpoon{OE}"/></button>。這就是向量加法的<b>結合律</b>。</p>
      <div className="vo-law">
        <span aria-current={!right}><Tex math="(\overrightharpoon{u}+\overrightharpoon{v})+\overrightharpoon{w}"/></span>
        <Tex math="="/>
        <span aria-current={right}><Tex math="\overrightharpoon{u}+(\overrightharpoon{v}+\overrightharpoon{w})"/></span>
      </div>
    </div>
  </div>;
}
