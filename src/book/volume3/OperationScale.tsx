import { useState } from 'react';
import { Tex } from '../components/MathFormula';
import { Arrow,green,indigo } from './VectorPlane';
import { pair,signed,type Point } from './vectorModel';
import { ReadingBeat,useLink } from './VectorReading';
import { Feedback } from './OperationFeedback';
import type { Props } from './operationModel';

const at=(n:number):Point=>[180+74*n,114-37*n];
// The reference arrows sit on a parallel line. The guides show equal projections.
const reference=(n:number):Point=>[at(n)[0]-11,at(n)[1]-22];
const presets=[-2,-1,0,.5,1,2];
const options=['-\\frac23','\\frac32','-\\frac32'];

function describe(k:number){
  if(!k)return '零向量，長度為 0，沒有指定方向。';
  if(k===1)return '與原向量同向、等長，兩個向量相等。';
  if(k===-1)return '與原向量反向、等長，得到反向量。';
  if(k===.5)return '與原向量同向，長度是原來的一半。';
  if(k===2)return '與原向量同向，兩段接起來恰好是原長的 2 倍。';
  return '與原向量'+(k>0?'同向':'反向')+'，長度是原來的 '+Math.abs(k)+' 倍。';
}
export function Scaling({s,teacher,update,tone}:Props){
  const {active,link}=useLink();
  const [choice,setChoice]=useState(-1);
  const k=s.k,done=teacher||s.factor,description=describe(k);
  const [tipX,tipY]=at(k);
  const labelY=k>0?tipY+34:tipY<145?96:tipY-18;
  const setK=(n:number)=>update({k:n,explored:s.explored||n!==k});
  return <section className="space-y-4" id="scale">
    <h2 className="c3-heading">向量的係數積</h2>
    <div className="vo-pair">
      <div className="space-y-3">
        <p className="book-prose">沿同一方向連走兩次 <button {...link('u')}><Tex math="\overrightharpoon{a}=(2,1)"/></button>，總位移為</p>
        <Tex display math="\overrightharpoon{a}+\overrightharpoon{a}=2\overrightharpoon{a}=(4,2)"/>
        <p className="book-prose">把向量的<b>每一個分量</b>都乘上實數 <Tex math="k"/>，得到的向量 <button {...link('x')}><Tex math="k\overrightharpoon{a}"/></button> 稱為<b>係數積</b>。</p>
        <Tex display math="k(x,y)=(kx,ky)"/>
        <p className="book-prose">圖 3 保留藍箭頭作比較。調整 <Tex math="k"/>，看看綠箭頭經過 0 時，長度和方向怎麼變。</p>
      </div>
      <figure className="vi-plane vo-board" data-panel="scale">
        <div className="vi-toolbar"><b>圖 3　向量的伸縮與反向</b><button className="c3-link" onClick={()=>setK(2)}>復原</button></div>
        <svg viewBox="0 0 360 220" role="img" aria-label={'係數 '+k+'，向量 '+pair([2*k,k])+'。'+description}>
          <path d="M12 114H348 M180 8V209" stroke="#b8b6b1"/>
          <path d="M32 188L328 40" stroke="#aaa9a2" strokeDasharray="4 4"/>
          {[0,1,...(k===2||k===.5?[k]:[])].map(n=>
            <path key={n} d={'M'+reference(n)+'L'+at(n)} stroke="#a5a39d" strokeDasharray="3 3"/>)}
          <g {...link('u')} opacity={active==='u'?1:.72}>
            <Arrow start={reference(0)} end={reference(1)} color={indigo} wide={active==='u'}/>
            <text x="194" y="56" fill={indigo}>a</text>
            <path d="M194 42h11l-4 -4" fill="none" stroke={indigo} strokeWidth="1.4"/>
            {k===2&&<g data-copy="true">
              <Arrow start={reference(1)} end={reference(2)} color={indigo} wide={active==='u'} trace={s.explored}/>
              <text x="268" y="22" fill={indigo}>a</text>
              <path d="M268 8h11l-4 -4" fill="none" stroke={indigo} strokeWidth="1.4"/>
            </g>}
            {k===.5&&<circle cx={reference(.5)[0]} cy={reference(.5)[1]} r="4" fill="#fff" stroke={indigo} strokeWidth="2"/>}
          </g>
          <g {...link('x')}>
            {k===0?<circle cx="180" cy="114" r={active==='x'?9:6} fill={green}/>:
              <Arrow start={at(0)} end={at(k)} color={green} wide={active==='x'}/>}
            {k!==0&&<g transform={'translate('+(tipX+(k<0?-9:8))+' '+labelY+')'}>
              <text fill={green} textAnchor="middle">ka</text>
              <path d="M0 -14h12l-4 -4" fill="none" stroke={green} strokeWidth="1.4"/>
            </g>}
          </g>
          <text x="164" y="144">O</text>
        </svg>
        <div className="vi-readout" aria-live="polite"><Tex math={k+'(2,1)=('+(2*k)+','+k+')'}/></div>
        <p className="vo-direction">{description}</p>
        <label className="vo-slider"><span>k ＝ {signed(k)}</span>
          <input type="range" aria-label="係數 k" min="-2" max="2" step=".25" value={k} onChange={e=>setK(Number(e.target.value))}/>
        </label>
        <div className="vi-actions">{presets.map(n=><button className="c3-choice" key={n} aria-pressed={k===n}
          onClick={()=>setK(n)}>{n===.5?'½':signed(n)}</button>)}</div>
      </figure>
      <ReadingBeat visible={s.explored||done} className="vo-after space-y-3">
        <p className="book-prose">對非零向量，正係數保持方向，負係數使方向相反。乘上 0 就得到零向量。長度用係數的<b>絕對值</b>計算。</p>
        <Tex display math="|k\overrightharpoon{a}|=|k|\,|\overrightharpoon{a}|"/>
      </ReadingBeat>
    </div>
    <p className="book-prose">反過來看，若 <Tex math="k(4,2)=(-6,-3)"/>，係數 <Tex math="k"/> 是多少？</p>
    <div className="vi-turn">
      <div className="vi-actions">
        {options.map((math,i)=><button key={math} className="c3-choice" aria-pressed={i===(done?2:choice)} disabled={done}
          onClick={()=>{setChoice(i);tone(i===2);if(i===2)update({factor:true});}}><Tex math={math}/></button>)}
      </div>
      {choice>=0&&!done&&<Feedback>{choice===0?'原來的 4 要變成 −6，長度應該放大還是縮小？':'兩個分量都變號了。正係數能把方向反過來嗎？'}</Feedback>}
    </div>
    {done&&<p className="c3-solution"><Tex math="\frac{-6}{4}=\frac{-3}{2}=-\frac32"/>，兩個分量都乘上同一個負數。</p>}
  </section>;
}
