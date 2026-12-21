import { GlossaryWord } from '../components/guidedReading/ReadingGlossary';
import { ReadingQuestion } from '../components/guidedReading/ReadingQuestion';
import { VectorJourney } from './VectorJourney';
import { useEffect, useLayoutEffect, useState, type ReactNode } from 'react';
import { ReadingBeat,ReadThrough } from './VectorReading';
import { FigureRef, useLessonLinks, type Links } from '../components/guidedReading/FigureReferences';
import { SubReveal } from '../components/TextbookLayout';
import { RotateCcw } from 'lucide-react';
import { Tex } from '../components/MathFormula';
import { Arrow, green, indigo, ochre } from './VectorPlane';
import { Listen, useVectorCue } from './VectorNarrator';
import { Trace } from './VectorIllustrations';
import { useVectorHelp, WalkDemo } from './VectorHelp';
import { stage,complete,signed,vertical,worked,type Point,type VectorState } from './vectorModel';

export type WorkProps={reached:number;advance:(n:number,changes?:Partial<VectorState>)=>void;s:VectorState;teacher:boolean;update:(changes:Partial<VectorState>)=>void;tone:(ok:boolean)=>void};

function Triangle({value,links,length,answer,play,replay,children}:{answer:boolean;value:number|null;links:Links;length:boolean;play:number;replay:()=>void;children?:ReactNode}){
  const [initial]=useState(value);
  const {beat,part,file,focus,guided}=useVectorCue();
  const {link}=links;
  const help=useVectorHelp('判斷鉛直分量','找出 A、B 的縱坐標。B 比 A 高，鉛直分量應該是正數還是負數？',[
    '看右側綠箭頭。從 A 的高度 1 往上走，直到 B 的高度 5。','先寫終點的 5，再減去起點的 1，才會得到向上的位移。',
  ]);
  const marker=focus??'';
  const active=['xEnds','subtractX','x'].includes(marker)?'x':
    ['yEnds','subtractY','y','negative','chooseY'].includes(marker)?'y':
    ['length','lengthValue','squares'].includes(marker)?'length':
    ['route','distance','components'].includes(marker)?'route':'';
  const route=active==='route';
  const x=route||active==='x',y=route||active==='y';
  const A:Point=[76,237],B:Point=[220,45],corner:Point=[220,237];
  const direction=value===null?'？':signed(value);
  return <figure data-panel="example" className="vi-triangle" data-focus={active}>
    <figcaption><b>圖 2</b>　兩個分量與位移
      {answer&&<button type="button" className="c3-link vi-replay" disabled={guided} onClick={replay}
        aria-label="重播路程與位移"><RotateCcw size={15}/>重播</button>}
    </figcaption>
    <svg data-refs="x y length route components" viewBox="0 0 320 286" role="img" aria-label={'由 A 到 B，水平分量 3，鉛直列式的結果 '+direction+(answer?'，斜邊長 5':'')}>
      <path d="M76 237H220V45Z" fill="#e8f3f0"/>
      <path d="M205 237v-15h15" stroke="#747370" strokeWidth="1.5" fill="none"/>
      <g aria-hidden="true" pointerEvents="none">
        <circle className="vo-light" cx="76" cy="237" r="15" fill="#ffd46b" opacity={marker==='from'?1:0}/>
        <circle className="vo-light" cx="220" cy="45" r="14" fill="#ffd46b" opacity={marker==='to'?1:0}/>
        <rect className="vo-light" x="7" y="208" width="76" height="23" rx="6" fill="#ffedb9"
          opacity={marker==='xEnds'||marker==='yEnds'?1:0}/>
        <rect className="vo-light" x="196" y="10" width="66" height="23" rx="6" fill="#ffedb9"
          opacity={marker==='xEnds'||marker==='yEnds'?1:0}/>
      </g>
      {x&&<path d="M76 237H220" className="vi-halo" stroke={green}/>}
      {y&&<path d="M220 237V45" className="vi-halo" stroke={ochre}/>}
      {active==='length'&&<path d="M76 237L220 45" className="vi-halo" stroke={indigo}/>}
      <g className="vi-horizontal"><Arrow start={A} end={corner} color={green}/></g>
      {value===null?<path d="M220 237V45" strokeDasharray="5 5" stroke={ochre} strokeWidth="2"/>:
        <g className={initial===value?undefined:value<0?'vi-down':'vi-up'}>
          <Arrow start={value<0?B:corner} end={value<0?corner:B} color={ochre}/>
        </g>}
      <Arrow start={A} end={B} color={indigo}/>
      {file==='11'&&part===4&&<Trace path="M76 237H220" ink="#25b590"/>}
      {file==='13'&&part===0&&<Trace path="M220 237V45" ink="#ff9949"/>}
      {beat===14&&file==='14'&&<Trace path="M76 237H220V45" ink="#156957" draw={part===0}/>}
      {beat===15&&file==='15'&&<Trace path="M76 237L220 45" ink="#9e5010" draw={part===0}/>}
      {help.step>0&&<g pointerEvents="none" aria-hidden="true">
        <path d="M220 237H295M220 45H295" stroke="#90aba2" strokeDasharray="4 4" fill="none"/>
        <Arrow start={[295,237]} end={[295,45]} color={green} trace/>
        <g fontSize="15" fill={green} fontWeight="600" textAnchor="middle">
          <text x="295" y="28">示範</text>
          <text x="293" y="263">向上 4</text>
        </g>
        {help.step===2&&<rect x="198" y="9" width="66" height="25" rx="5" fill="#ffedb9"/>}
      </g>}
      {answer&&play>0&&beat!==15&&<g key={play} className="vi-trace" stroke="white" strokeWidth="2.5" aria-hidden="true">
        <circle className="vi-detour" r="8" fill={green}/>
        <circle className="vi-direct" r="8" fill={indigo}/>
      </g>}
      <g fontSize="17" fontWeight="600" fill={indigo}>
        {length&&<g className="vo-distance" fontSize="16">
          <rect x="3" y="27" width="152" height="26" rx="5" fill="#ffedb9" opacity={marker==='distance'||links.active==='route'?1:0}/>
          <rect x="3" y="57" width="152" height="26" rx="5" fill="#ffedb9" opacity={marker==='squares'||marker==='lengthValue'||links.active==='length'?1:0}/>
          <text x="9" y="46" fill={green}>路程　3 + 4 = 7</text>
          {answer||file==='15'?<g className="vo-radical">
            <path d="M9 69h4l4 9 6-19h63" stroke={indigo} strokeWidth="1.5" fill="none"/>
            <text x="26" y="76">3² + 4²</text><text x="91" y="76">= {answer?'5':'？'}</text>
          </g>:<text x="9" y="76">位移大小　？</text>}
        </g>}
        <text x="10" y="226">A (−2, 1)</text><text x="202" y="28">B (1, 5)</text>
        {answer&&<text x="122" y="130">5</text>}
        <text x="148" y="265" fill={green} textAnchor="middle">向右 3</text>
        <text x="231" y="150" fill={ochre}>{value===null?'鉛直 ？':(value<0?'向下 ':'向上 ')+Math.abs(value)}</text>
      </g>
      <g stroke="transparent" strokeWidth="34" fill="none">
        <path {...link('x')} d="M76 244H220"/>
        <path {...link('y')} d="M226 237V45"/>
        {length&&<path {...link('length')} d="M76 237L220 45" />}
      </g>
      <g fill="transparent">
        <rect {...link('from')} x="5" y="202" width="80" height="38"/>
        <rect {...link('to')} x="196" y="6" width="74" height="42"/>
        <rect {...link('x')} x="109" y="248" width="85" height="28"/>
        <rect {...link('y')} x="230" y="122" width="83" height="43"/>
        {length&&<>
          <rect {...link('route')} x="3" y="26" width="152" height="29"/>
          <rect {...link('length')} x="3" y="55" width="152" height="30"/>
          {answer&&<rect {...link('length')} x="111" y="105" width="32" height="35"/>}
        </>}
      </g>
    </svg>
    {children}
    {help.controls}
  </figure>;
}

export function Components({s,teacher,update,tone,reached,advance}:WorkProps){
  const links=useLessonLinks();
  const {active,link}=links;
  const done=teacher||complete(s);
  const length=reached>=stage.length;
  const {holdLength,guided,task,beat,reading}=useVectorCue();
  const [play,setPlay]=useState(0);
  // The guide can stay on the diagram while adding the next paragraph below it.
  // Only an actual student response grants credit for the subtraction or shift.
  useLayoutEffect(()=>{
    if(!guided||teacher||!done)return;
    if(beat>=16&&reached<stage.origin)advance(stage.origin);
    else if(beat>=14&&reached<stage.length)advance(stage.length);
  },[guided,teacher,done,beat,reached,advance]);
  // Reveal only the result during the first guided reading. Replays never erase it.
  const [seenLength,setSeenLength]=useState(length);
  const answer=length&&(seenLength||!holdLength);
  useEffect(()=>{if(answer)setSeenLength(true)},[answer]);
  const wrong=!done&&!!s.example?.checked[0];
  const value=done?4:wrong?-4:null;
  const choose=(ok:boolean)=>{
    tone(ok);
    update({example:ok?worked(vertical):{cards:[[0,1]],checked:[true]}});
  };
  const choosing=task==='chooseY'||task==='retryY';
  const locked=done||!!(guided&&!choosing);
  const choices=<div className="vi-actions" role="group" aria-label="選擇鉛直分量的算式"
    data-vn-focus={choosing?'task':undefined}>
    <button className="c3-choice" aria-label="5 減 1" disabled={locked}
      aria-pressed={done} onClick={()=>choose(true)}><Tex math="5-1"/></button>
    <button className="c3-choice" aria-label="1 減 5" disabled={locked}
      aria-pressed={wrong} onClick={()=>choose(false)}><Tex math="1-5"/></button>
  </div>;
  return <div className="vi-components">
    <h2 className="c3-heading">用坐標表示向量<Listen from={11}/></h2>
    <p className="book-prose">從 <FigureRef id="from"><Tex math="A=(-2,1)"/></FigureRef> 到 <FigureRef id="to"><Tex math="B=(1,5)"/></FigureRef>，用兩個數記錄橫坐標和縱坐標的變化量，這兩個數就是向量的<GlossaryWord id="分量"/>。</p>
    <div className="vi-demo">
      <div className="vo-figure-column" data-pending={!length}>
        <Triangle answer={answer} value={value} links={links} length={length&&done} play={play} replay={()=>setPlay(n=>n+1)}>
          <div className="vo-components">
            <div className="vo-x"><button {...link('x')}><b>水平</b><span>1 − (−2) = 3</span></button></div>
            <ReadingQuestion prompt="縱坐標從 1 到 5，該怎麼減？"
              result={done?'right':wrong?'wrong':'open'}
              feedback={done?<><button {...link('y')}>5 − 1 = 4</button><button {...link('components')}><b>向量 (3, 4)</b></button></>:
                wrong?'1 − 5 = −4，往下了。再試一次。':'往上為正，往下為負。'}>
              <div className="vo-y"><button {...link('y')}><b>鉛直</b></button>{choices}</div>
            </ReadingQuestion>
          </div>
        </Triangle>
      </div>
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
          <p className="book-prose">從 A 到 B，縱坐標由 1 增加到 5。B 在 A 的上方，所以鉛直分量應該是正數。</p>
          <div role="status" className="vi-answer">
            {done?<button {...link('y')} className="vi-linked-math" aria-label="對照鉛直分量 4"><Tex display math="\underbrace{5}_{\text{終點}}-\underbrace{1}_{\text{起點}}=4"/></button>:
              wrong&&<p className="vi-feedback"><Tex math="1-5=-4"/> 表示向下。哪個數是終點的縱坐標？</p>}
            {!done&&<button {...link('y')} className="vo-return">{wrong?'向上為正，回圖 2 再試一次':'回圖 2 試算鉛直分量'}</button>}
          </div>
        </div>
        <SubReveal visible={done||s.legacy>=3} className="vi-derive">
          <div id="reason">
            <h3 className="vi-subhead">向量的坐標表示{done&&<Listen from={13}/>}</h3>
            <p className="book-prose">先寫水平分量，再寫鉛直分量。從 A 到 B <FigureRef id="components">向右 3 格、向上 4 格</FigureRef>，因此</p>
            <div className="vi-pair">
              <Tex math="\overrightharpoon{AB}=\big("/>
              <button {...link('x')} aria-label="第一個分量 3"><Tex math="\underbrace{3}_{\text{水平分量}}"/></button>
              <Tex math=","/>
              <button {...link('y')} aria-label="第二個分量 4"><Tex math="\underbrace{4}_{\text{鉛直分量}}"/></button>
              <Tex math="\big)"/>
            </div>
          </div>
          {!length&&!guided&&<ReadThrough onReach={()=>advance(stage.length)}/>}
        </SubReveal>
        <ReadingBeat visible={length} className="vi-derive vi-distance">
          <h3 className="vi-subhead">向量的長度<Listen from={14}/></h3>
          <p className="book-prose vi-predict">從 A 到 B，沿兩條直角邊走，或沿箭頭直走，哪條路比較短？</p>
          <p className="book-prose">沿圖 2 的兩條直角邊走，路程是 <button {...link('route')} aria-label="對照兩條直角邊，3 加 4 等於 7"><span key={play} className={play?'vi-route-sum':undefined}><Tex math="\textcolor{#087a68}{3}+\textcolor{#b45714}{4}=7"/></span></button> 格。位移的大小是從 A 到 B 的直線距離，也就是<button {...link('length')}>斜邊長</button>。由<GlossaryWord id="畢氏定理"/>得</p>
          <button {...link('length')} className="vi-linked-math" aria-label={answer?'對照斜邊長 5':'想一想，斜邊長是多少？'}>
            <span key={play} className={play?'vi-direct-sum':undefined}><Tex display math={String.raw`|\overrightharpoon{AB}|=\sqrt{\textcolor{#087a68}{3}^2+\textcolor{#b45714}{4}^2}=\textcolor{#4947be}{${answer?'5':'?'}}`}/></span>
          </button>
          <div className="vo-conclusion">
            {answer?<p className="book-prose">兩條路的起點和終點相同，位移的大小都是 5 格。沿直角邊走，路程多了 2 格。</p>:
              reading&&!guided?<button type="button" className="c3-link" onClick={()=>setSeenLength(true)}>看計算結果</button>:
              <p className="book-prose">想一想，路程改變時，位移也會改變嗎？</p>}
          </div>
        </ReadingBeat>
      </div>
    </div>
    <ReadingBeat visible={length} motion="scale" className="c3-rule space-y-2 mt-5 max-w-[750px]">
      <p className="book-prose">設 <Tex math="A=(p,q)"/>、<Tex math="B=(r,s)"/>。以<b>終點坐標減去起點坐標</b>，得到向量的水平分量和鉛直分量。<Listen from={16}/></p>
      <dl className="vi-rules">
        <dt>向量的坐標</dt><dd><FigureRef id="components"><Tex display math="\overrightharpoon{AB}=(r-p,\,s-q)"/></FigureRef></dd>
        <dt>向量的長度</dt><dd><FigureRef id="length"><Tex display math="|\overrightharpoon{AB}|=\sqrt{(r-p)^2+(s-q)^2}"/></FigureRef></dd>
      </dl>
      {reached===stage.length&&!guided&&<ReadThrough onReach={()=>advance(stage.origin)}/>}
    </ReadingBeat>
  </div>;
}

export function ToOrigin({s,update,advance,reached}:WorkProps){
  const {beat,part,file,focus,guided,task,reading}=useVectorCue();
  const help=useVectorHelp('把起點移到原點','觀察 A 的坐標 (−2, 1)。怎麼移動才能讓兩個數都變成 0？',[
    '把 A 往右移 2 格，讓橫坐標從 −2 變成 0。','再往下移 1 格，起點就到原點。B 也要跟著右移 2 格、下移 1 格。',
  ]);
  const {shifted}=s;
  const seen=reached>=stage.position;
  const {link,active}=useLessonLinks();
  const preview=seen&&!reading&&beat===18&&!shifted;
  const atOrigin=preview||shifted;
  const shifting=task==='shift';
  const moving=beat===17&&file==='17';
  const A:Point=[64,149],B:Point=[148,37];
  return <div className="vi-origin" data-panel="origin" data-seen={seen}>
    <div>
      <h2 className="c3-heading">把起點移到原點<Listen from={17}/></h2>
      <p className="book-prose">把圖 2 的箭頭向右移 2 格、向下移 1 格，讓起點落在原點 <Tex math="O"/>。比較平移前後的兩個分量。</p>
      <table aria-label="平移前後的坐標與分量">
        <thead><tr><th></th><th>起點</th><th>終點</th><th>向量</th></tr></thead>
        <tbody>
          <tr aria-current={!atOrigin}><th>平移前</th><td>A (−2, 1)</td><td>B (1, 5)</td><td><FigureRef id="before">(3, 4)</FigureRef></td></tr>
          <tr aria-current={atOrigin}><th>平移後</th>
            <td>{seen?'O (0, 0)':'—'}</td><td>{seen?'P (3, 4)':'—'}</td><td>{seen?<FigureRef id="op">(3, 4)</FigureRef>:'—'}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <div className="vi-origin-plot">
      <svg data-refs="op before" viewBox="0 0 300 222" role="img"
        aria-label={atOrigin?'由原點到 P (3, 4)，位移 (3, 4)':'由 A (−2, 1) 到 B (1, 5)，位移 (3, 4)'}>
        {Array.from({length:9},(_,i)=><path key={i} stroke="#e0ded8" d={'M'+(36+28*i)+' 9V205'+(i<8?' M36 '+(9+28*i)+'H260':'')}/>)}
        <path d="M25 177H280 M120 5V211" stroke="#959186" strokeWidth="1.4"/>
        <g fontSize="16" fill="#625c56"><text x="104" y="194">O</text><text x="282" y="183">x</text><text x="128" y="14">y</text></g>
        {active==='before'&&<path d="M64 149L148 37" className="vi-halo" stroke={indigo}/>}
        <g opacity={atOrigin ? active==='before'?1:.24 : 0}><Arrow start={A} end={B} color={indigo}/></g>
        <g pointerEvents="none" aria-hidden="true">
          <g className="vo-light" opacity={beat===17&&!shifted?1:0}>
            <path d="M64 149H120V177" stroke={green} strokeDasharray="4 3" strokeWidth="2" fill="none"/>
            <text x="93" y="140" fontSize="15" fill={green}>+2</text>
            <text x="91" y="169" fontSize="15" fill={ochre}>−1</text>
          </g>
          <circle className="vo-light" cx="120" cy="177" r="13" fill="#ffe1a0" opacity={focus==='zero'||shifting?1:0}/>
          <circle className="vo-light" cx="204" cy="65" r="12" fill="#ffe1a0" opacity={focus==='pointP'?1:0}/>
        </g>
        <g className="vn-mark" opacity={beat===17&&!shifted ? .55 : 0} aria-hidden="true" style={{transform:!moving?'translate(56px,28px)':part===0?'translateX(calc(56px * var(--vn-p)))':part===1?'translate(56px,calc(28px * var(--vn-p)))':'translate(56px,28px)'}}>
          <Arrow start={A} end={B} color={green} wide/>
        </g>
        <g className="vi-overlay" style={{transform:atOrigin?'translate(56px,28px)':'none'}}>
          {(preview||focus==='op'&&atOrigin)&&<path d="M64 149L148 37" className="vi-halo" stroke={indigo}/>}
          <Arrow start={A} end={B} color={indigo}/>
          <g fontSize="16" fill={indigo} fontWeight="600" stroke="#fffefa" strokeWidth="4" paintOrder="stroke">
            <text x="157" y="37">{atOrigin?'P (3, 4)':'B (1, 5)'}</text>
            {!atOrigin&&<text x="12" y="137">A (−2, 1)</text>}
          </g>
        </g>
        {active==='op'&&!atOrigin&&<g transform="translate(56 28)" pointerEvents="none">
          <path d="M64 149L148 37" className="vi-halo" stroke={indigo}/>
          <Arrow start={A} end={B} color={indigo}/>
          <text x="157" y="37" fill={indigo}>P (3, 4)</text>
        </g>}
        <WalkDemo step={help.step} x="M64 149H120" y="M120 149V177"/>
        <path {...link('before')} d="M64 149L148 37" strokeWidth="30" strokeLinecap="round" stroke="transparent"/>
        {seen&&(atOrigin||active==='op')&&<path {...link('op')} d="M120 177L204 65" strokeWidth="30" strokeLinecap="round" stroke="transparent"/>}
        {atOrigin&&<rect {...link('op')} x="201" y="46" width="83" height="32" fill="transparent"/>}
      </svg>
      <div className="vo-origin-sum">
        {seen?<button {...link('op')}><Tex math="\overrightharpoon{OP}=(3-0,4-0)=(3,4)"/></button>:
          <span>向右 2 格，再向下 1 格</span>}
      </div>
      <button className="c3-choice" disabled={guided&&!shifting} data-vn-focus={shifting?'task':undefined}
        onClick={()=>shifted?update({shifted:false}):advance(stage.position,{shifted:true})}>{shifted?'回到平移前':'把 A 移到原點'}</button>
      {help.controls}
    </div>
    <ReadingBeat visible={seen} className="vi-origin-notes space-y-3">
      <p className="book-prose">兩個端點的橫坐標都加 2，縱坐標都減 1，所以兩個坐標差都不變。判斷向量是否相等，只要比較兩個分量是否分別相同。</p>
      <div className="vi-position">
        <h3 className="vi-subhead">位置向量<Listen from={18}/></h3>
        <p className="book-prose">從原點 <Tex math="O"/> 指向點 <Tex math="P"/> 的<FigureRef id="op" label="對照圖中從 O 指向 P 的向量">向量 <Tex math="\overrightharpoon{OP}"/></FigureRef>，稱為點 <Tex math="P"/> 的<GlossaryWord id="位置向量"/>。圖中平移後的終點是 <Tex math="P=(3,4)"/>，所以</p>
        <button {...link('op')} className="vi-linked-math" aria-label="對照位置向量 OP"><Tex display math="\overrightharpoon{OP}=(3-0,\,4-0)=(3,4)"/></button>
        <p className="book-prose">起點在原點時，<b>終點的坐標恰好就是向量的兩個分量</b>。換了起點，同樣的位移會到達另一個終點。</p>
      </div>
    </ReadingBeat>
  </div>;
}

export function Variant(props:WorkProps){
  const {s,update,advance}=props;
  const [turning,setTurning]=useState(false);
  const move=(n:number)=>{
    setTurning(false);
    if(n<=0)advance(stage.returnTrip,{scale:0,swapped:false});
    else update({scale:Math.min(20,n)/20});
  };
  const turn=(back:boolean)=>{
    if(s.scale===1&&back===s.swapped)return;
    setTurning(true);
    if(back)advance(stage.practice,{scale:1,swapped:true});
    else update({scale:1,swapped:false});
  };
  return <VectorJourney {...props} move={move} turn={turn} turning={turning}/>;
}
