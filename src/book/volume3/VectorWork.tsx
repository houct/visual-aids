import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { Check } from 'lucide-react';
import { PracticeCard } from '../components/LessonBlocks';
import { Tex } from '../components/MathFormula';
import { Text } from '../chapter3/Text';
import { Arrow, green, indigo, ochre } from './VectorPlane';
import { arrows,complete,matches,pair,signed,vertical,vectorBasics,worked,type Point,type VectorState } from './vectorModel';

export type WorkProps={s:VectorState;teacher:boolean;update:(changes:Partial<VectorState>)=>void;tone:(ok:boolean)=>void};

function Triangle({value}:{value:number|null}){
  const A:Point=[76,237],B:Point=[220,45],corner:Point=[220,237];
  const direction=value===null?'？':signed(value);
  return <figure data-panel="example" className="vi-triangle">
    <svg viewBox="0 0 320 286" role="img" aria-label={'由 A 到 B，水平分量 3，鉛直列式的結果 '+direction}>
      <path d="M76 237H220V45Z" fill="#e8f3f0"/>
      <path d="M205 237v-15h15" stroke="#747370" strokeWidth="1.5" fill="none"/>
      <g className="vi-horizontal"><Arrow start={A} end={corner} color={green}/></g>
      {value===null?<path d="M220 237V45" strokeDasharray="5 5" stroke={ochre} strokeWidth="2"/>:
        <g className={value<0?'vi-down':'vi-up'}>
          <Arrow start={value<0?B:corner} end={value<0?corner:B} color={ochre}/>
        </g>}
      <g key={value} className={value===4?'vi-hypotenuse':undefined}><Arrow start={A} end={B} color={indigo}/></g>
      <g fontSize="17" fontWeight="600" fill={indigo}>
        <text x="10" y="226">A (−2, 1)</text><text x="202" y="28">B (1, 5)</text>
        <text x="148" y="265" fill={green} textAnchor="middle">向右 3</text>
        <text x="231" y="150" fill={ochre}>{value===null?'鉛直 ？':(value<0?'向下 ':'向上 ')+Math.abs(value)}</text>
      </g>
    </svg>
    <figcaption><b>圖 2</b>　兩個分量與位移</figcaption>
  </figure>;
}

export function Components({s,teacher,update,tone}:WorkProps){
  const done=teacher||complete(s);
  const wrong=!done&&!!s.example?.checked[0];
  const value=done?4:wrong?-4:null;
  const choose=(ok:boolean)=>{
    tone(ok);
    update({example:ok?worked(vertical):{cards:[[0,1]],checked:[true]}});
  };
  return <div data-example="1">
    <h2 className="c3-heading">用坐標表示向量</h2>
    <p className="book-prose">從 <Tex math="A=(-2,1)"/> 到 <Tex math="B=(1,5)"/>，橫坐標和縱坐標的變化量就是向量的兩個<b>分量</b>。</p>
    <div className="vi-demo">
      <div className="vi-given">
        <h3>水平分量（<Tex math="x"/> 分量）</h3>
        <p className="book-prose">橫坐標的變化量稱為<b>水平分量</b>，向右為正，向左為負。</p>
        <p className="book-prose">橫坐標從 −2 變成 1，向右走了 3 格。用終點的橫坐標減去起點的橫坐標。</p>
        <Tex display math="\underbrace{1}_{\text{終點}}-\underbrace{(-2)}_{\text{起點}}=3"/>
      </div>
      <Triangle value={value}/>
      <div className="vi-turn">
        <h3>鉛直分量（<Tex math="y"/> 分量）</h3>
        <p className="book-prose">縱坐標的變化量稱為<b>鉛直分量</b>，向上為正，向下為負。</p>
        <p className="book-prose">縱坐標從 1 變成 5，鉛直分量要怎麼算？</p>
        <div className="vi-actions" role="group" aria-label="選擇鉛直分量的算式">
          <button className="c3-choice" aria-label="5 減 1" disabled={done}
            aria-pressed={done} onClick={()=>choose(true)}><Tex math="5-1"/></button>
          <button className="c3-choice" aria-label="1 減 5" disabled={done}
            aria-pressed={wrong} onClick={()=>choose(false)}><Tex math="1-5"/></button>
        </div>
        <div role="status" className="vi-answer">
          {done?<Tex display math="\underbrace{5}_{\text{終點}}-\underbrace{1}_{\text{起點}}=4"/>:
            wrong&&<p className="vi-feedback"><Tex math="1-5=-4"/>，箭頭向下。從 A 到 B 要往上走，想想哪一個數是終點的縱坐標。</p>}
        </div>
      </div>
    </div>
  </div>;
}

export function LengthComparison(){
  const sketch=useRef<SVGSVGElement>(null);
  useEffect(()=>{
    const svg=sketch.current;
    if(!svg||!window.IntersectionObserver||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const observer=new IntersectionObserver(([entry])=>{
      if(entry.intersectionRatio<.8)return;
      svg.classList.add('vi-trace');
      observer.disconnect();
    },{threshold:.8});
    observer.observe(svg);
    return ()=>observer.disconnect();
  },[]);
  return <div className="vi-derive vi-distance">
    <div>
      <h3 className="vi-subhead">向量的長度</h3>
      <p className="book-prose">沿圖 2 的兩條直角邊走，路程是 <Tex math="3+4=7"/> 格。位移的大小是從 <Tex math="A"/> 到 <Tex math="B"/> 的直線距離，也就是斜邊長。由畢氏定理得</p>
      <Tex display math="|\overrightharpoon{AB}|=\sqrt{\textcolor{#087a68}{3}^2+\textcolor{#b45714}{4}^2}=\textcolor{#4947be}{5}"/>
    </div>
    <svg ref={sketch} viewBox="0 0 156 172" aria-hidden="true" fill={indigo} fontSize="17" fontWeight="600">
      <path d="M28 144H118V24Z" fill="#e8f3f0" stroke="#c9d4d2" strokeWidth="2"/>
      <path d="M107 144v-11h11" fill="none" stroke="#747370"/>
      <g fill="none" strokeWidth="4" strokeLinecap="round">
        <path pathLength="1" d="M28 144H118" stroke={green}/>
        <path pathLength="1" d="M118 144V24" stroke={ochre}/>
        <path pathLength="1" d="M28 144L118 24" stroke={indigo}/>
      </g>
      <text x="8" y="152">A</text><text x="112" y="17">B</text>
      <text x="68" y="165" fill={green}>3</text><text x="127" y="91" fill={ochre}>4</text>
      <text x="52" y="82">5</text>
    </svg>
  </div>;
}

export function ToOrigin(){
  const [shifted,setShifted]=useState(false);
  const A:Point=[64,149],B:Point=[148,37];
  return <div className="vi-origin" data-panel="origin">
    <div>
      <h2 className="c3-heading">平移與位置向量</h2>
      <p className="book-prose">把圖 2 的箭頭向右移 2 格、向下移 1 格，讓起點落在原點 <Tex math="O"/>。比較平移前後的兩個分量。</p>
      <table aria-label="平移前後的坐標與分量">
        <thead><tr><th></th><th>起點</th><th>終點</th><th>向量</th></tr></thead>
        <tbody>
          <tr aria-current={!shifted}><th>平移前</th><td>A (−2, 1)</td><td>B (1, 5)</td><td>(3, 4)</td></tr>
          <tr aria-current={shifted}><th>平移後</th><td>O (0, 0)</td><td>P (3, 4)</td><td>(3, 4)</td></tr>
        </tbody>
      </table>
    </div>
    <div className="vi-origin-plot">
      <svg viewBox="0 0 300 222" role="img"
        aria-label={shifted?'由原點到 P (3, 4)，位移 (3, 4)':'由 A (−2, 1) 到 B (1, 5)，位移 (3, 4)'}>
        {Array.from({length:9},(_,i)=><path key={i} stroke="#e0ded8" d={'M'+(36+28*i)+' 9V205'+(i<8?' M36 '+(9+28*i)+'H260':'')}/>)}
        <path d="M25 177H280 M120 5V211" stroke="#959186" strokeWidth="1.4"/>
        <g fontSize="16" fill="#625c56"><text x="104" y="194">O</text><text x="282" y="183">x</text><text x="128" y="14">y</text></g>
        <g opacity={shifted ? .24 : 0}><Arrow start={A} end={B} color={indigo}/></g>
        <g className="vi-overlay" style={{transform:shifted?'translate(56px,28px)':'none'}}>
          <Arrow start={A} end={B} color={indigo}/>
          <g fontSize="16" fill={indigo} fontWeight="600" stroke="#fffefa" strokeWidth="4" paintOrder="stroke">
            <text x="157" y="37">{shifted?'P (3, 4)':'B (1, 5)'}</text>
            {!shifted&&<text x="12" y="137">A (−2, 1)</text>}
          </g>
        </g>
      </svg>
      <button className="c3-choice" onClick={()=>setShifted(!shifted)}>{shifted?'回到平移前':'把 A 移到原點'}</button>
    </div>
    <p className="book-prose">兩個端點的橫坐標都加 2，縱坐標都減 1，所以兩個坐標差都不變。判斷向量是否相等，只要比較兩個分量是否分別相同。</p>
    <div className="vi-position">
      <p className="book-prose">從原點 <Tex math="O"/> 指向點 <Tex math="P"/> 的向量，稱為點 <Tex math="P"/> 的<b>位置向量</b>。圖中平移後的終點是 <Tex math="P=(3,4)"/>，所以</p>
      <Tex display math="\overrightharpoon{OP}=(3-0,\,4-0)=(3,4)"/>
      <p className="book-prose">起點在原點時，<b>終點的坐標恰好就是向量的兩個分量</b>。換了起點，同樣的位移會到達另一個終點。</p>
    </div>
  </div>;
}

export function Reverse({s,update}:WorkProps){
  const {scale,swapped}=s;
  const ticks=Math.round(scale*20);
  const zero=ticks===0;
  const origin:Point=[104,192],tip:Point=[104+117*scale,192-156*scale];
  const sign=swapped?-1:1;
  const disp:Point=[sign*3*ticks/20,sign*4*ticks/20];
  const label=swapped?'BA':'AB';
  const move=(n:number)=>update({scale:Math.min(20,Math.max(0,n))/20});
  const follow=(e:PointerEvent<SVGCircleElement>)=>{
    const svg=e.currentTarget.ownerSVGElement!;
    const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM()!.inverse());
    // Project B onto the original segment. A short pull past A still lands on A.
    move(Math.round(20*((p.x-origin[0])*117-(p.y-origin[1])*156)/195**2));
  };
  return <figure data-panel="variant">
    <p className="vi-instruction">把 B 拖向 A，觀察分量和長度。</p>
    <svg viewBox="0 0 336 226" role="group" aria-label={label+' 的分量 '+pair(disp)+'，長度 '+ticks/4}>
      <path d="M25 192H310 M104 10V211" stroke="#d7d4cb" strokeWidth="1.4"/>
      <path d="M104 192L221 36" stroke="#9291b6" strokeDasharray="4 5" strokeWidth="2"/>
      {swapped&&!zero&&<g transform="translate(-13 -10)" opacity=".32">
        <Arrow start={origin} end={tip} color={indigo}/>
      </g>}
      <Arrow start={swapped?tip:origin} end={swapped?origin:tip} color={swapped?green:indigo}/>
      <g fill={indigo} fontSize="19" fontWeight="700">
        <text x="83" y="198" textAnchor="end">{zero?'A = B':'A'}</text>
        {!zero&&<text x={tip[0]+21} y={tip[1]+6}>B</text>}
      </g>
      <circle cx={tip[0]} cy={tip[1]} r="16" stroke={indigo} fill={indigo} fillOpacity=".12"/>
      <circle className="vi-handle" cx={tip[0]} cy={tip[1]} r="26" fill="transparent"
        tabIndex={0} role="slider" aria-label="沿線段移動 B" aria-valuemin={0} aria-valuemax={5}
        aria-valuenow={ticks/4} aria-valuetext={zero?'兩點重合':'距離 A '+ticks/4+' 單位'}
        onPointerDown={e=>{if(e.isPrimary&&e.button===0)e.currentTarget.setPointerCapture(e.pointerId);}}
        onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))follow(e);}}
        onKeyDown={e=>{
          const keys:Record<string,number>={ArrowLeft:ticks-1,ArrowDown:ticks-1,ArrowRight:ticks+1,ArrowUp:ticks+1,Home:0,End:20};
          if(keys[e.key]===undefined)return;
          e.preventDefault();move(keys[e.key]);
        }}/>
    </svg>
    <div className="vi-readout" aria-live="polite">
      <Tex math={'\\overrightharpoon{'+label+'}='+pair(disp).replace(/−/g,'-')}/>
      <span>長度 {ticks/4}</span>
    </div>
    <div className="vi-actions">
      <button className="c3-choice" onClick={()=>move(zero?20:0)}>{zero?'讓 B 回到原位':'讓 B 與 A 重合'}</button>
      {!zero&&ticks<20&&<button className="c3-link" onClick={()=>move(20)}>回到原位</button>}
    </div>
    <div className="vi-trips" role="group" aria-label="選擇行進方向">
      <button className="c3-choice" disabled={zero} aria-pressed={!zero&&!swapped} onClick={()=>update({swapped:false})}>去程 A 到 B</button>
      <button className="c3-choice" disabled={zero} aria-pressed={!zero&&swapped} onClick={()=>update({swapped:true})}>回程 B 到 A</button>
    </div>
    <p className="vi-instruction" role="status">{zero?'兩點重合，零向量沒有指定方向。':swapped?'回程向左下方。淡色箭頭表示去程，兩者等長。':'去程向右上方。切換到回程，比較兩個分量。'}</p>
    <figcaption><b>圖 3</b>　零向量與反向量</figcaption>
  </figure>;
}

export function Identify({s,update,tone,teacher}:WorkProps){
  const [hint,setHint]=useState('');
  const {question,answers}=vectorBasics.practice[1];
  const done=teacher||s.identified;
  const selected=done?answers:s.selected;
  const pixel=([x,y]:Point):Point=>[14+28*x,72-28*y];
  const check=()=>{
    const extra=selected.findIndex(i=>!matches(i));
    const error=extra>=0?selected[extra]===2?'丙與目標等長，但起終點的順序相反。':'乙向右 1 格、向上 2 格。請比較分量的順序。':
      selected.length!==answers.length?'已選的方向和長度都對。還有一支從別處出發，走法相同。':'';
    tone(!error);setHint(error);if(!error)update({identified:true});
  };
  return <PracticeCard num={2} title="找出所有相等向量" solved={done}>
    <p className="book-prose"><Text s={question}/></p>
    <figure data-panel="identify">
      <div className="vi-options">
        {arrows.map(([from,to],i)=>{
          const on=selected.includes(i);
          return <button type="button" aria-pressed={on} key={i} disabled={done}
            aria-label={'甲乙丙丁'[i]+'，由 '+pair(from)+' 到 '+pair(to)} onClick={()=>{
              setHint('');update({selected:on?selected.filter(k=>k!==i):[...selected,i]});
            }}>
            <svg viewBox="0 0 112 88" aria-hidden="true">
              <path d="M14 16H98M14 44H98M14 72H98M14 16V72M42 16V72M70 16V72M98 16V72" stroke="#d0cfca" fill="none"/>
              <Arrow start={pixel(from)} end={pixel(to)} color={on?green:indigo}/>
            </svg>
            <span>{'甲乙丙丁'[i]}{on&&<Check size={16}/>}</span>
          </button>;
        })}
      </div>
      <figcaption><b>圖 4</b>　{done?'同長的四支箭頭':'點箭頭選取，再點一次取消'}</figcaption>
    </figure>
    {!done&&<button className="c3-next" disabled={!selected.length} onClick={check}>核對選取</button>}
    {hint&&!done&&<p className="vi-feedback" role="status">{hint}</p>}
    {done&&<p className="c3-solution">甲、丁都向右 2 格、向上 1 格。四支箭頭一樣長，乙的分量對調，丙的方向相反。</p>}
  </PracticeCard>;
}
