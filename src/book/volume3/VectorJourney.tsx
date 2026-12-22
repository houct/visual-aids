import { Tex } from '../components/MathFormula';
import { FigureRef as Ref } from '../components/guidedReading/FigureReferences';
import { GlossaryWord as Term } from '../components/guidedReading/ReadingGlossary';
import { Listen } from '../components/guidedReading/GuidedLesson';
import { useIllustration } from '../components/guidedReading/Illustration';
import { Caption, Dot, grid, Label, Mark, Plane, Ray, Spot, blue, teal, rust, S,T } from './VectorDrawing';

const g=grid(189,210,44),s=g(S),t=g(T);
function ReturnPlot(){
  const {focus,cue}=useIllustration();
  const returning=cue==='back';
  return <figure className="vb-figure">
    <svg viewBox="0 0 315 293" data-refs="out back home" role="img" aria-label="從 S 到 T 再沿原路返回 S。去程與回程等長、方向相反，來回位移為零。">
      <Plane project={g} bounds={[-3,2,-1,4]} skipX={[1]} skipY={[1]}/>
      <g transform="translate(-4 3)">
        <Ray from={s} to={t} color={blue} id="out" lit={focus==='trip'||focus==='swap'}>
          <Label at={t} dx={-9} dy={88}>去程 5</Label>
        </Ray>
      </g>
      <g transform="translate(4 -3)">
        <Ray from={t} to={s} color={teal} id="back" lit={focus==='trip'||focus==='swap'}>
          <Label at={t} dx={117} dy={69}>回程 5</Label>
        </Ray>
      </g>
      <Mark color={blue}><Dot at={t}/><Label at={t} dy={-15}>T (−2, 3)</Label></Mark>
      <Mark id="home" color={rust} lit={focus==='zero'}>
        <circle cx={s[0]} cy={s[1]} r="13" stroke={rust} fill="none" strokeDasharray="3 3"/>
        <Dot at={s}/><Label at={s} dy={25}>S (1, −1)</Label>
      </Mark>
      {(cue==='out'||returning)&&<Spot from={returning?t:s} to={returning?s:t} color={returning?teal:blue}/>}
    </svg>
    <Caption title="沿原路折返" sequence={[['out',1800],['back',1800],['trip',800],['zero',1100]]}/>
  </figure>;
}

export function VectorJourney(){
  return <section className="vb-row" id="special">
    <div className="vb-words">
      <h2>同一條線段，反過來走呢？<Listen from={7}/></h2>
      <p className="book-prose">回到例題 1。從 S 到 T，向左 3 格、向上 4 格。若從 T 沿原路回到 S，就要向右 3 格、向下 4 格。</p>
      <div className="vb-align">
        <Ref id="out"><Tex math="\overrightharpoon{ST}=(-3,4)"/></Ref>
        <Ref id="back"><Tex math="\overrightharpoon{TS}=(3,-4)=-\overrightharpoon{ST}"/></Ref>
      </div>
      <p className="book-prose">和一個非零向量等長、方向相反的向量，稱為它的<Term id="反向量"/>。交換始點和終點，兩個坐標差的相減順序都顛倒了，兩個分量各自變成原來的<Term id="相反數"/>。</p>
      <div data-say="swap"><Tex display math="\vec u=(a,b)\ \Rightarrow\ -\vec u=(-a,-b)"/></div>
    </div>
    <ReturnPlot/>
    <div className="vb-words vb-zero">
      <h3>來回走了 10 格，全程的位移是多少？</h3>
      <p className="book-prose">去程和回程各走 5 格。看全程時，從 S 出發，最後<Ref id="home">又回到 S</Ref>，兩個坐標都沒有改變。這樣的位移稱為<Term id="零向量"/>，記作 <Tex math="\vec 0"/>。</p>
      <div data-say="zero"><Tex display math="\overrightharpoon{SS}=(0,0)=\vec 0,\quad |\vec 0|=0"/></div>
      <p className="book-prose" data-say="still">零向量不規定方向，它的反向量仍是它自己。只知道位移為零，無法判斷是否曾經離開過起點。</p>
    </div>
  </section>;
}
