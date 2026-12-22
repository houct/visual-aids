import { Tex } from '../components/MathFormula';
import { FigureRef as Ref } from '../components/guidedReading/FigureReferences';
import { Listen } from '../components/guidedReading/GuidedLesson';
import { WorkedExample } from '../components/guidedReading/WorkedExample';
import { useIllustration } from '../components/guidedReading/Illustration';
import { Caption,Dot,grid,Label,Plane,Ray,shift,Spot,teal,blue,rust } from './VectorDrawing';
import { setA,setB,setC,setD,coords,pair,type Point } from './vectorModel';

const across:Point=[setD[0],setC[1]],back:Point=[setC[0],setD[1]];
const g=grid(180,99,33),a=g(setA),b=g(setB),c=g(setC),d=g(setD),corner=g(across),turn=g(back);
function Parallel(){
  const {cue,focus}=useIllustration();
  const relation=focus==='relation';
  return <figure className="vb-figure">
    <svg viewBox="0 0 329 266" data-refs="setAB setCD solveX solveY" role="img" aria-label="平移箭頭 AB 到 CD，都是向右 5 格、向下 3 格">
      <Plane project={g} bounds={[-4,3,-4,2]} skipX={[-3,1]} skipY={[-1,-3]} origin={[-15,23]}/>
      <path d={'M'+a+'L'+c+'M'+b+'L'+d} stroke="#93a3ab" strokeDasharray="5 4" strokeWidth="1.5" fill="none"/>
      <Ray from={c} to={corner} id="solveX" dashed color={teal} weight={1.5}/>
      <Ray from={corner} to={d} id="solveY" dashed color={rust} weight={1.5}/>
      <Ray id="setAB" color={blue} from={a} to={b} lit={relation}>
        <Dot at={a}/><Label at={a} dy={-11}>A</Label><Label at={b} dx={15} dy={7}>B</Label>
      </Ray>
      <Ray id="setCD" color={teal} from={c} to={d} lit={relation||focus==='inverse'}>
        <Dot at={c}/><Label at={c} dx={-15} dy={6}>C</Label><Label at={d} dy={22} dx={5}>D</Label>
      </Ray>
      {cue==='carry'&&<g style={shift(a,c)} pointerEvents="none"><Ray color={teal} from={a} to={b} weight={4}/></g>}
      {cue==='checkX'&&<Spot from={c} to={corner} color={teal}/>}
      {cue==='checkY'&&<Spot from={corner} to={d} color={rust}/>}
      {cue==='backX'&&<Spot from={d} to={turn} color={teal}/>}
      {cue==='backY'&&<Spot from={turn} to={c} color={rust}/>}
    </svg>
    <Caption number={5} title="平移後，從 C 指向 D" sequence={[['carry',2250],['relation',800],['checkX',1550],['checkY',1050]]}/>
  </figure>;
}

// The verbal check also works on a narrow screen where the graph is above the solution.
function CoordinateWalk({reverse=false}:{reverse?:boolean}){
  return <div className="vb-walk">
    <span>{reverse?'D':'C'} {pair(reverse?setD:setC)}</span>
    <b data-say={reverse?'backX':'checkX'}>{reverse?'左':'右'} 5</b>
    <span>{pair(reverse?back:across)}</span>
    <b data-say={reverse?'backY':'checkY'}>{reverse?'上':'下'} 3</b>
    <span>{reverse?'C':'D'} {pair(reverse?setC:setD)}</span>
  </div>;
}

export function SetExample(){
  const {focus}=useIllustration();
  return <section id="backdrop">
    <h2>知道位移，能找出另一端嗎？<Listen from={8}/></h2>
    <p className="book-prose">前面由兩個端點求位移。現在把問題倒過來，已知位移和其中一個端點，試著找出另一個端點。</p>
    <WorkedExample num={2} title="平移一支箭頭" active={focus} figure={<Parallel/>}
      problem={<>已知 <Tex math={'A='+coords(setA)}/>、<Tex math={'B='+coords(setB)}/>、<Tex math={'C='+coords(setC)}/>。將表示 <Ref id="setAB"><Tex math="\overrightharpoon{AB}"/></Ref> 的箭頭平移，使 A 移到 C，B 移到 D。求 D 的坐標。</>}
      lines={[
        {id:'carry',body:'平移後，箭頭的長度和方向都不變，所以'},
        {id:'relation',lhs:<Ref id="setCD"><Tex math="\overrightharpoon{CD}"/></Ref>,body:<Ref id="setAB"><Tex math="{}=\overrightharpoon{AB}"/></Ref>},
        {id:'setAB',lhs:null,body:<Tex math="{}=(3-(-2),-2-1)"/>},
        {id:'known',lhs:null,body:<Tex math="{}=(5,-3)"/>},
        {id:'set',body:<>設 <Tex math="D=(x,y)"/>。由終點減始點，得</>},
        {id:'setCD',body:<Tex math="(x-(-4),y-(-1))=(5,-3)"/>},
        {id:'parts',body:'兩個向量的分量分別相等，得'},
        {id:'solve',body:<><Ref id="solveX"><Tex math="x+4=5"/></Ref>，<Ref id="solveY"><Tex math="y+1=-3"/></Ref>。</>},
        {id:'pointD',body:<>解得 <Tex math="x=1"/>、<Tex math="y=-4"/>，即 <Tex math={'D='+coords(setD)}/>。</>},
        {id:'check',body:<><b>驗算</b>　從 C 出發，走到的是 D 嗎？<CoordinateWalk/></>},
      ]}/>
    <div className="vb-inverse">
      <p className="book-prose"><b data-say="inverse">如果先知道的是終點呢？</b>　遮住 C 的坐標。已知從 C 到 D 的位移是 <Tex math="(5,-3)"/>，從 D 回到 C 就要沿反向量 <Tex math="(-5,3)"/> 走。</p>
      <CoordinateWalk reverse/>
    </div>
  </section>;
}
