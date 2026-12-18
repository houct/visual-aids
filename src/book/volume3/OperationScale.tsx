import { useState } from 'react';
import { Tex } from '../components/MathFormula';
import { Arrow,green,indigo } from './VectorPlane';
import { pair,signed,type Point } from './vectorModel';
import { ReadingBeat,ReadThrough,useLink } from './VectorReading';
import { Feedback } from './OperationFeedback';
import type { Props } from './operationModel';

const at=(n:number):Point=>[180+74*n,114-37*n];
// The reference arrows sit on a parallel line. The guides show equal projections.
const reference=(n:number):Point=>[at(n)[0]-11,at(n)[1]-22];
const presets=[-2,-1,0,.5,1,2];
const goal=-1.5;
const target=at(goal);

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
  const [preview,setPreview]=useState(goal);
  const [hint,setHint]=useState('');
  const done=teacher||s.factor;
  const k=teacher&&!s.factor?preview:s.k,description=describe(k);
  const [tipX,tipY]=at(k);
  const labelY=k>0?tipY+34:tipY<145?96:tipY-18;
  const setK=(n:number)=>{setHint('');if(teacher&&!s.factor)setPreview(n);else update({k:n,explored:s.explored||n!==k});};
  const compare=()=>{
    tone(k===goal);
    if(k===goal)update({factor:true});
    else setHint(k===0?'現在留在原點。要走到左下方，係數的正負該怎麼選？':
      k>0?'方向相反。要把向右 4 格改成向左 6 格，係數應該是正還是負？':
      k>goal?'方向對了，但還沒走到。長度是原來的 6 ÷ 4 倍。':'方向對了，長度超過了。讓係數往 0 靠近一些。');
  };
  return <section className="space-y-4" id="scale">
    <h2 className="c3-heading">向量的係數積</h2>
    <div className="vo-pair">
      <div className="space-y-3">
        <p className="book-prose">沿同一方向連走兩次 <button {...link('u')}><Tex math="\overrightharpoon{a}=(4,2)"/></button>，總位移為</p>
        <Tex display math="\overrightharpoon{a}+\overrightharpoon{a}=2\overrightharpoon{a}=(8,4)"/>
        <p className="book-prose">把向量的<b>每一個分量</b>都乘上實數 <Tex math="k"/>，得到的向量 <button {...link('x')}><Tex math="k\overrightharpoon{a}"/></button> 稱為<b>係數積</b>。</p>
        <Tex display math="k(x,y)=(kx,ky)"/>
        <p className="book-prose">圖 3 保留藍箭頭作比較。從 2 往左調整 <Tex math="k"/>，看看綠箭頭在 <Tex math="k=0"/> 前後，長度和方向怎麼變。</p>
      </div>
      <figure className="vi-plane vo-board" data-panel="scale">
        <div className="vi-toolbar"><b>圖 3　向量的伸縮與反向</b><button className="c3-link" onClick={()=>setK(done?goal:2)}>{done?'回看重合':'復原'}</button></div>
        <p className="vi-instruction">讓綠箭頭和虛線箭頭 <Tex math="(-6,-3)"/> 重合。</p>
        <svg viewBox="0 0 360 220" role="img" aria-label={'係數 '+k+'，向量 '+pair([4*k,2*k])+'，目標 (−6, −3)。'+description}>
          <path d="M12 114H348 M180 8V209" stroke="#b8b6b1"/>
          <path d="M32 188L328 40" stroke="#aaa9a2" strokeDasharray="4 4"/>
          <g transform={'translate('+target+')'}>
            <path d="M111 -55.5L0 0" stroke="#ad5317" strokeWidth="3.5" strokeDasharray="6 5"/>
            <path d="M7 -10L0 0L13 0" fill="none" stroke="#ad5317" strokeWidth="3"/>
            <circle r="10" stroke="#ad5317" fill="none" strokeWidth="1.5"/>
          </g>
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
        <div className="vi-readout" aria-live="polite"><Tex math={k+'(4,2)=('+(4*k)+','+2*k+')'}/></div>
        <p className="vo-direction">{description}</p>
        <label className="vo-slider"><span>k ＝ {signed(k)}</span>
          <input type="range" aria-label="係數 k" min="-2" max="2" step=".25" value={k} onChange={e=>setK(Number(e.target.value))}/>
        </label>
        <div className="vi-actions vo-presets">{presets.map(n=><button className="c3-choice" key={n} aria-pressed={k===n}
          onClick={()=>setK(n)}>{n===.5?'½':signed(n)}</button>)}</div>
        <div className="vi-actions">{done?<span className="c3-solution">{k===goal?'兩支箭頭重合了。':'再調整係數，對照方向與長度。'}</span>:
          <button className="c3-next" onClick={compare}>核對箭頭</button>}</div>
        {hint&&<Feedback>{hint}</Feedback>}
      </figure>
      <ReadingBeat visible={done} className="vo-after space-y-3">
        <p className="book-prose">重合時，兩個分量都乘上同一個數。</p>
        <Tex display math="k=\frac{-6}{4}=\frac{-3}{2}=-1.5"/>
        <p className="book-prose">負號表示反向，長度則是原來的 1.5 倍。對非零向量，正係數保持方向，負係數使方向相反。乘上 0 就得到零向量。長度用係數的<b>絕對值</b>計算。</p>
        <Tex display math="|k\overrightharpoon{a}|=|k|\,|\overrightharpoon{a}|"/>
      </ReadingBeat>
    </div>
    <ReadingBeat visible={done} className="vo-laws space-y-3">
      <h3 className="c3-heading">係數積的分配律</h3>
      <p className="book-prose">圖 1 的兩段位移是 <Tex math="(3,1)"/> 和 <Tex math="(-1,2)"/>。把總位移加倍，和把兩段各自加倍再相加，結果一樣。</p>
      <Laws/>
      <p className="book-prose">如果兩段都是同一個向量的倍數呢？先走 2 份，再走 3 份，合起來就是 5 份。把兩個係數相加，就得到另一條分配律。</p>
      <Tex display math="2\overrightharpoon{a}+3\overrightharpoon{a}=(2+3)\overrightharpoon{a}"/>
      <Tex display math="m\overrightharpoon{a}+n\overrightharpoon{a}=(m+n)\overrightharpoon{a}"/>
      {!teacher&&!s.readLaws&&<ReadThrough onReach={()=>update({readLaws:true})}/>}
    </ReadingBeat>
  </section>;
}

function Laws(){
  const [each,setEach]=useState(false);
  return <div className="vo-law-example">
    <div className="vi-actions">{['整段加倍','各段加倍'].map((word,i)=>
      <button key={word} className="c3-choice" aria-pressed={each===(i===1)} onClick={()=>setEach(i===1)}>{word}</button>)}</div>
    <div key={String(each)} className="vo-method" aria-live="polite">
      <Tex display math={each?'\\textcolor{#4746ae}{2(3,1)}+\\textcolor{#9a430a}{2(-1,2)}':'2\\big[\\textcolor{#4746ae}{(3,1)}+\\textcolor{#9a430a}{(-1,2)}\\big]'}/>
      <Tex display math={each?'=(6,2)+(-2,4)=(4,6)':'=2(2,3)=(4,6)'}/>
    </div>
    <Tex display math="k(\overrightharpoon{u}+\overrightharpoon{v})=k\overrightharpoon{u}+k\overrightharpoon{v}"/>
  </div>;
}
