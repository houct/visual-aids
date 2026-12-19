import { useState, type PointerEvent } from 'react';
import { ReadingBeat,ReadThrough,useLink,type Links } from './VectorReading';
import { SubReveal } from '../components/TextbookLayout';
import { Check, RotateCcw } from 'lucide-react';
import { PracticeCard } from '../components/LessonBlocks';
import { Tex } from '../components/MathFormula';
import { Text } from '../chapter3/Text';
import { Arrow, DragPoint, green, indigo, ochre } from './VectorPlane';
import { arrows,stage,complete,matches,pair,signed,vertical,vectorBasics,worked,type Point,type VectorState } from './vectorModel';

export type WorkProps={reached:number;advance:(n:number,changes?:Partial<VectorState>)=>void;s:VectorState;teacher:boolean;update:(changes:Partial<VectorState>)=>void;tone:(ok:boolean)=>void};

function Triangle({value,links,length,play,replay}:{value:number|null;links:Links;length:boolean;play:number;replay:()=>void}){
  const [initial]=useState(value);
  const {active,link}=links;
  const route=active==='route';
  const x=route||active==='x',y=route||active==='y';
  const A:Point=[76,237],B:Point=[220,45],corner:Point=[220,237];
  const direction=value===null?'？':signed(value);
  return <figure data-panel="example" className="vi-triangle" data-focus={active}>
    <svg viewBox="0 0 320 286" role="img" aria-label={'由 A 到 B，水平分量 3，鉛直列式的結果 '+direction+(length?'，斜邊長 5':'')}>
      <path d="M76 237H220V45Z" fill="#e8f3f0"/>
      <path d="M205 237v-15h15" stroke="#747370" strokeWidth="1.5" fill="none"/>
      {x&&<path d="M76 237H220" className="vi-halo" stroke={green}/>}
      {y&&<path d="M220 237V45" className="vi-halo" stroke={ochre}/>}
      {active==='length'&&<path d="M76 237L220 45" className="vi-halo" stroke={indigo}/>}
      <g className="vi-horizontal"><Arrow start={A} end={corner} color={green}/></g>
      {value===null?<path d="M220 237V45" strokeDasharray="5 5" stroke={ochre} strokeWidth="2"/>:
        <g className={initial===value?undefined:value<0?'vi-down':'vi-up'}>
          <Arrow start={value<0?B:corner} end={value<0?corner:B} color={ochre}/>
        </g>}
      <Arrow start={A} end={B} color={indigo}/>
      {length&&play>0&&<g key={play} className="vi-trace" stroke="white" strokeWidth="2.5" aria-hidden="true">
        <circle className="vi-detour" r="8" fill={green}/>
        <circle className="vi-direct" r="8" fill={indigo}/>
      </g>}
      <g fontSize="17" fontWeight="600" fill={indigo}>
        {length&&<g key={'totals-'+play} className={play?'vi-totals':undefined} fontSize="16">
          <text x="12" y="53" fill={green}>路程　3<tspan fill="#475051"> + </tspan><tspan fill={ochre}>4</tspan><tspan> = 7</tspan></text>
          <text x="12" y="81">位移大小　5</text>
        </g>}
        <text x="10" y="226">A (−2, 1)</text><text x="202" y="28">B (1, 5)</text>
        {length&&<text x="122" y="130">5</text>}
        <text x="148" y="265" fill={green} textAnchor="middle">向右 3</text>
        <text x="231" y="150" fill={ochre}>{value===null?'鉛直 ？':(value<0?'向下 ':'向上 ')+Math.abs(value)}</text>
      </g>
      <g stroke="transparent" strokeWidth="34" fill="none">
        <path {...link('x')} d="M76 244H220"/>
        <path {...link('y')} d="M226 237V45"/>
        {length&&<path {...link('length')} d="M76 237L220 45" />}
      </g>
    </svg>
    <figcaption><b>圖 2</b>　兩個分量與位移
      {length&&<button type="button" className="c3-link vi-replay" onClick={replay}>
        <RotateCcw size={14}/>重播路程與位移</button>}
    </figcaption>
  </figure>;
}

export function Components({s,teacher,update,tone,reached,advance}:WorkProps){
  const links=useLink();
  const {active,link}=links;
  const done=teacher||complete(s);
  const length=reached>=stage.length;
  const [play,setPlay]=useState(length?0:1);
  const wrong=!done&&!!s.example?.checked[0];
  const value=done?4:wrong?-4:null;
  const choose=(ok:boolean)=>{
    tone(ok);
    update({example:ok?worked(vertical):{cards:[[0,1]],checked:[true]}});
  };
  return <div data-example="1">
    <h2 className="c3-heading">用坐標表示向量</h2>
    <p className="book-prose">從 <Tex math="A=(-2,1)"/> 到 <Tex math="B=(1,5)"/>，用兩個數記錄橫坐標和縱坐標的變化量，這兩個數就是向量的<b>分量</b>。</p>
    <div className="vi-demo">
      <Triangle value={value} links={links} length={length&&done} play={play} replay={()=>setPlay(n=>n+1)}/>
      <div className="vi-notes space-y-5">
        <div className="vi-given" data-emphasis={active==='x'||active==='route'}>
          <h3>水平分量（<Tex math="x"/> 分量）</h3>
          <p className="book-prose">橫坐標的變化量稱為<button {...link('x')}>水平分量</button>，向右為正，向左為負。</p>
          <p className="book-prose">橫坐標從 −2 變成 1，向右走了 3 格。用終點的橫坐標減去起點的橫坐標。</p>
          <button {...link('x')} className="vi-linked-math" aria-label="對照水平分量 3"><Tex display math="\underbrace{1}_{\text{終點}}-\underbrace{(-2)}_{\text{起點}}=3"/></button>
        </div>
        <div className="vi-turn" data-emphasis={active==='y'||active==='route'}>
          <h3>鉛直分量（<Tex math="y"/> 分量）</h3>
          <p className="book-prose">縱坐標的變化量稱為<button {...link('y')}>鉛直分量</button>，向上為正，向下為負。</p>
          <p className="book-prose">縱坐標從 1 變成 5，鉛直分量要怎麼算？</p>
          <div className="vi-actions" role="group" aria-label="選擇鉛直分量的算式">
            <button className="c3-choice" aria-label="5 減 1" disabled={done}
              aria-pressed={done} onClick={()=>choose(true)}><Tex math="5-1"/></button>
            <button className="c3-choice" aria-label="1 減 5" disabled={done}
              aria-pressed={wrong} onClick={()=>choose(false)}><Tex math="1-5"/></button>
          </div>
          <div role="status" className="vi-answer">
            {done?<button {...link('y')} className="vi-linked-math" aria-label="對照鉛直分量 4"><Tex display math="\underbrace{5}_{\text{終點}}-\underbrace{1}_{\text{起點}}=4"/></button>:
              wrong&&<p className="vi-feedback"><Tex math="1-5=-4"/>，箭頭向下。從 A 到 B 要往上走，想想哪一個數是終點的縱坐標。</p>}
          </div>
        </div>
        <SubReveal visible={done||s.legacy>=3} className="vi-derive">
          <div id="reason">
            <h3 className="vi-subhead">向量的坐標表示</h3>
            <p className="book-prose">先寫水平分量，再寫鉛直分量。從 A 到 B 向右 3 格、向上 4 格，因此</p>
            <div className="vi-pair">
              <Tex math="\overrightharpoon{AB}=\big("/>
              <button {...link('x')} aria-label="第一個分量 3"><Tex math="\underbrace{3}_{\text{水平分量}}"/></button>
              <Tex math=","/>
              <button {...link('y')} aria-label="第二個分量 4"><Tex math="\underbrace{4}_{\text{鉛直分量}}"/></button>
              <Tex math="\big)"/>
            </div>
          </div>
          {!length&&<ReadThrough onReach={()=>advance(stage.length)}/>}
        </SubReveal>
        <ReadingBeat visible={length} className="vi-derive vi-distance">
          <h3 className="vi-subhead">向量的長度</h3>
          <p className="book-prose">沿圖 2 的兩條直角邊走，路程是 <button {...link('route')} aria-label="對照兩條直角邊，3 加 4 等於 7"><span key={play} className={play?'vi-route-sum':undefined}><Tex math="\textcolor{#087a68}{3}+\textcolor{#b45714}{4}=7"/></span></button> 格。位移的大小是從 A 到 B 的直線距離，也就是<button {...link('length')}>斜邊長</button>。由畢氏定理得</p>
          <button {...link('length')} className="vi-linked-math" aria-label="對照斜邊長 5">
            <span key={play} className={play?'vi-direct-sum':undefined}><Tex display math="|\overrightharpoon{AB}|=\sqrt{\textcolor{#087a68}{3}^2+\textcolor{#b45714}{4}^2}=\textcolor{#4947be}{5}"/></span>
          </button>
        </ReadingBeat>
      </div>
    </div>
    <ReadingBeat visible={length} motion="scale" className="c3-rule space-y-2 mt-5 max-w-[750px]">
      <p className="book-prose">設 <Tex math="A=(p,q)"/>、<Tex math="B=(r,s)"/>。以<b>終點坐標減去起點坐標</b>，得到向量的水平分量和鉛直分量。</p>
      <dl className="vi-rules">
        <dt>向量的坐標</dt><dd><Tex display math="\overrightharpoon{AB}=(r-p,\,s-q)"/></dd>
        <dt>向量的長度</dt><dd><Tex display math="|\overrightharpoon{AB}|=\sqrt{(r-p)^2+(s-q)^2}"/></dd>
      </dl>
      {reached===stage.length&&<ReadThrough onReach={()=>advance(stage.origin)}/>}
    </ReadingBeat>
  </div>;
}

export function ToOrigin({s,update,advance,reached}:WorkProps){
  const {shifted}=s;
  const seen=reached>=stage.position;
  const {link,active}=useLink();
  const preview=active==='op'&&seen;
  const atOrigin=preview||shifted;
  const A:Point=[64,149],B:Point=[148,37];
  return <div className="vi-origin" data-panel="origin" data-seen={seen}>
    <div>
      <h2 className="c3-heading">把起點移到原點</h2>
      <p className="book-prose">把圖 2 的箭頭向右移 2 格、向下移 1 格，讓起點落在原點 <Tex math="O"/>。比較平移前後的兩個分量。</p>
      <table aria-label="平移前後的坐標與分量">
        <thead><tr><th></th><th>起點</th><th>終點</th><th>向量</th></tr></thead>
        <tbody>
          <tr aria-current={!atOrigin}><th>平移前</th><td>A (−2, 1)</td><td>B (1, 5)</td><td>(3, 4)</td></tr>
          <tr aria-current={atOrigin}><th>平移後</th>
            <td>{seen?'O (0, 0)':'—'}</td><td>{seen?'P (3, 4)':'—'}</td><td>{seen?'(3, 4)':'—'}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <div className="vi-origin-plot">
      <svg viewBox="0 0 300 222" role="img"
        aria-label={atOrigin?'由原點到 P (3, 4)，位移 (3, 4)':'由 A (−2, 1) 到 B (1, 5)，位移 (3, 4)'}>
        {Array.from({length:9},(_,i)=><path key={i} stroke="#e0ded8" d={'M'+(36+28*i)+' 9V205'+(i<8?' M36 '+(9+28*i)+'H260':'')}/>)}
        <path d="M25 177H280 M120 5V211" stroke="#959186" strokeWidth="1.4"/>
        <g fontSize="16" fill="#625c56"><text x="104" y="194">O</text><text x="282" y="183">x</text><text x="128" y="14">y</text></g>
        <g opacity={atOrigin ? .24 : 0}><Arrow start={A} end={B} color={indigo}/></g>
        <g className="vi-overlay" style={{transform:atOrigin?'translate(56px,28px)':'none'}}>
          {preview&&<path d="M64 149L148 37" className="vi-halo" stroke={indigo}/>}
          <Arrow start={A} end={B} color={indigo}/>
          <g fontSize="16" fill={indigo} fontWeight="600" stroke="#fffefa" strokeWidth="4" paintOrder="stroke">
            <text x="157" y="37">{atOrigin?'P (3, 4)':'B (1, 5)'}</text>
            {!atOrigin&&<text x="12" y="137">A (−2, 1)</text>}
          </g>
        </g>
        {seen&&shifted&&<path {...link('op')} d="M120 177L204 65" strokeWidth="30" stroke="transparent"/>}
      </svg>
      <button className="c3-choice" onClick={()=>shifted?update({shifted:false}):advance(stage.position,{shifted:true})}>{shifted?'回到平移前':'把 A 移到原點'}</button>
    </div>
    <ReadingBeat visible={seen} className="vi-origin-notes space-y-3">
      <p className="book-prose">兩個端點的橫坐標都加 2，縱坐標都減 1，所以兩個坐標差都不變。判斷向量是否相等，只要比較兩個分量是否分別相同。</p>
      <div className="vi-position">
        <h3 className="vi-subhead">位置向量</h3>
        <p className="book-prose">從原點 <Tex math="O"/> 指向點 <Tex math="P"/> 的向量，稱為點 <Tex math="P"/> 的<button {...link('op')}>位置向量</button>。圖中平移後的終點是 <Tex math="P=(3,4)"/>，所以</p>
        <button {...link('op')} className="vi-linked-math" aria-label="對照位置向量 OP"><Tex display math="\overrightharpoon{OP}=(3-0,\,4-0)=(3,4)"/></button>
        <p className="book-prose">起點在原點時，<b>終點的坐標恰好就是向量的兩個分量</b>。換了起點，同樣的位移會到達另一個終點。</p>
      </div>
    </ReadingBeat>
  </div>;
}

function ReturnCheck({s,teacher,advance,tone,reached}:WorkProps){
  const options:Point[]=[[-3,-4],[-3,4],[3,4]];
  const choice=teacher||reached>=stage.practice?1:s.returnChoice;
  const [initial]=useState(choice);
  const correct=choice===1;
  return <div className="vi-return-check">
    <div>
      <p className="book-prose">若去程的位移是 <Tex math="(3,-4)"/>，沿原路回來的位移是哪一個？</p>
      <div className="vi-actions" role="group" aria-label="選出回程的位移">
        {options.map((v,i)=><button type="button" className="c3-choice" key={i}
          aria-pressed={choice===i} disabled={correct} onClick={()=>{
            tone(i===1);
            advance(stage.reverse,{returnChoice:i});
          }}>{pair(v)}</button>)}
      </div>
    </div>
    <svg viewBox="0 0 100 106" width="100" aria-hidden="true">
      <path d="M20 14H80V94" stroke="#b8b2a7" fill="none" strokeDasharray="4 4"/>
      <g opacity={correct ? .35 : 1}><Arrow start={[20,14]} end={[80,94]} color={indigo}/></g>
      {correct&&<Arrow start={[80,94]} end={[20,14]} color={green} trace={initial!==1}/>}
    </svg>
    <div role="status" className={correct?'vi-success':'vi-feedback'}>
      {correct?'回程向左 3 格、向上 4 格，兩個分量都變號。':
        choice===0?'去程向下 4 格，回程還會向下嗎？':choice===2?'去程向右 3 格，回程要往哪邊走？':null}
    </div>
    {correct&&reached===stage.reverse&&<ReadThrough onReach={()=>advance(stage.practice)}/>}
  </div>;
}

export function Variant(props:WorkProps){
  const {s,update,advance,reached,teacher}=props;
  const {link,active}=useLink();
  const seenZero=reached>=stage.returnTrip;
  const seenReverse=reached>=stage.reverse;
  const preview=active==='minus';
  const [hint,setHint]=useState(!teacher&&!seenZero&&s.scale===1);
  const [turning,setTurning]=useState(false);
  const ticks=Math.round(s.scale*20);
  const scale=ticks/20;
  const zero=ticks===0;
  const swapped=!zero&&s.swapped;
  const origin:Point=[104,192],tip:Point=[104+117*scale,192-156*scale];
  const x=3*ticks/20,y=4*ticks/20;
  const backward:Point=[-x,-y];
  const disp:Point=swapped?backward:[x,y];
  const label=swapped?'BA':'AB';
  const move=(n:number)=>{
    setHint(false);setTurning(false);
    if(n<=0)advance(stage.returnTrip,{scale:0,swapped:false});
    else update({scale:Math.min(20,n)/20});
  };
  const turn=(back:boolean)=>{
    if(zero||back===swapped)return;
    setTurning(true);
    if(back)advance(stage.reverse,{swapped:true});
    else update({swapped:false});
  };
  const follow=(e:PointerEvent<SVGCircleElement>)=>{
    const svg=e.currentTarget.ownerSVGElement!;
    const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM()!.inverse());
    // Project B onto the original segment. A short pull past A still lands on A.
    move(Math.round(20*((p.x-origin[0])*117-(p.y-origin[1])*156)/195**2));
  };
  return <div className="vi-compare">
      <div className="space-y-3">
        <h2 className="c3-heading">讓起點與終點重合</h2>
        <p className="book-prose">平移時，兩個端點一起移動，向量保持不變。現在固定起點 A，把圖 3 的 B 拖向 A，觀察分量和長度。</p>
      </div>
      <figure data-panel="variant">
        <svg viewBox="0 0 336 226" role="group" aria-label={label+' 的坐標表示 '+pair(disp)+'，長度 '+ticks/4}>
          <path d="M25 192H310 M104 10V211" stroke="#d7d4cb" strokeWidth="1.4"/>
          <path d="M104 192L221 36" stroke="#9291b6" strokeDasharray="4 5" strokeWidth="2"/>
          {!zero&&(swapped||turning||preview)&&<g key={'ghost-'+label} className={turning?'vi-former':undefined} opacity=".28">
            <Arrow start={swapped?origin:tip} end={swapped?tip:origin} color={swapped?indigo:green} wide/>
          </g>}
          {preview&&!zero&&<path d={'M104 192L'+tip.join(' ')} className="vi-halo" stroke={green}/>}
          <Arrow key={label} start={swapped?tip:origin} end={swapped?origin:tip} color={swapped?green:indigo} trace={turning}/>
          {seenReverse&&!zero&&<path {...link('minus')} d={'M104 192L'+tip.join(' ')} strokeWidth="26" stroke="transparent"/>}
          <g fill={indigo} fontSize="19" fontWeight="700">
            <text x="83" y="198" textAnchor="end">{zero?'A = B':'A'}</text>
            {!zero&&<text x={tip[0]+21} y={tip[1]+6}>B</text>}
          </g>
          <DragPoint at={tip} color={indigo} hint={hint}/>
          <circle className="vi-handle" cx={tip[0]} cy={tip[1]} r="26" fill="transparent"
            tabIndex={0} role="slider" aria-label="沿線段移動 B" aria-valuemin={0} aria-valuemax={5}
            aria-valuenow={ticks/4} aria-valuetext={zero?'兩點重合':'距離 A '+ticks/4+' 單位'}
            onPointerDown={e=>{if(e.isPrimary&&e.button===0){setHint(false);e.currentTarget.setPointerCapture(e.pointerId);}}}
            onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))follow(e);}}
            onKeyDown={e=>{
              const keys:Record<string,number>={ArrowLeft:ticks-1,ArrowDown:ticks-1,ArrowRight:ticks+1,ArrowUp:ticks+1,Home:0,End:20};
              if(keys[e.key]===undefined)return;
              e.preventDefault();move(keys[e.key]);
            }}/>
        </svg>
        <div className="vi-readout vi-trip-values" aria-live="polite">
          <span key={label} className={turning?'vi-signs':undefined}>
            <Tex math={'\\overrightharpoon{'+label+'}='+pair(disp).replace(/−/g,'-')}/>
          </span>
          <span>長度 {ticks/4}</span>
        </div>
        <div className="vi-actions">
          <button className="c3-choice" onClick={()=>move(zero?20:0)}>{zero?'讓 B 回到原位':'讓 B 與 A 重合'}</button>
          {!zero&&ticks<20&&<button className="c3-link" onClick={()=>move(20)}>回到原位</button>}
        </div>
        {seenZero&&<div className="vi-trips" role="group" aria-label="選擇行進方向">
          <button className="c3-choice" disabled={zero} aria-pressed={!zero&&!swapped} onClick={()=>turn(false)}>去程 A 到 B</button>
          <button className="c3-choice" disabled={zero} aria-pressed={swapped} onClick={()=>turn(true)}>回程 B 到 A</button>
        </div>}
        <p className="vi-instruction" role="status">{!seenZero?'讓兩點重合，看看兩個分量各是多少。':zero?'兩點重合。讓 B 回到原位，再試試回程。':swapped?'回程向左下方。淡色箭頭表示去程，兩者等長。':'去程向右上方。切換到回程，比較兩個分量。'}</p>
        <figcaption><b>圖 3</b>　{seenZero?'零向量與反向量':'移動終點 B'}</figcaption>
      </figure>
      <div className="space-y-3">
        <ReadingBeat visible={seenZero} className="space-y-3">
          <h3 className="vi-subhead">零向量</h3>
          <p className="book-prose">當 B 與 A 重合，兩個分量都是 0。這個向量稱為<b>零向量</b>，記作 <Tex math="\overrightharpoon{0}=(0,0)"/>。它的長度為 0，沒有指定方向。</p>
          <h3 className="vi-subhead">把去程換成回程</h3>
          <p className="book-prose">{zero?'把 B 移離 A，再比較去程和回程。':
            <>由 A 到 B，向右 {x} 格、向上 {y} 格。{!seenReverse&&'切換到回程，兩個分量會怎麼變？'}</>}</p>
        </ReadingBeat>
        <ReadingBeat visible={seenReverse} className="space-y-3">
          <p className="book-prose">{zero?'此時去、回程的位移都是零向量。零向量的反向量仍是零向量。':
            <>由 B 回到 A，向左 {x} 格、向下 {y} 格。去、回兩程的位移長度都是 {ticks/4}，方向相反，這兩個向量互為<b>反向量</b>。</>}</p>
          <p className="book-prose">在向量前加上<button {...link('minus')}>負號</button>，表示取它的反向量。兩個分量都變成相反數，長度不變。</p>
          <button {...link('minus')} className="vi-linked-math" aria-label="對照負號與反向量">
            <Tex display math={'-\\overrightharpoon{AB}='+pair(backward).replace(/−/g,'-')+'=\\overrightharpoon{BA}'}/>
          </button>
        </ReadingBeat>
      </div>
      <ReadingBeat visible={seenReverse} className="vi-variation"><ReturnCheck {...props}/></ReadingBeat>
    </div>;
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
