import { Tex } from '../components/MathFormula';
import { FigureRef as Ref } from '../components/guidedReading/FigureReferences';
import { GlossaryWord as Term } from '../components/guidedReading/ReadingGlossary';
import { Listen } from '../components/guidedReading/GuidedLesson';
import { useIllustration } from '../components/guidedReading/Illustration';
import { Caption,Dot,grid,Label,Mark,Plane,Ray,Spot,shift,blue,teal,rust,O,P,Q,R,S } from './VectorDrawing';
import { TracingPaper } from './VectorStage';
import type { VectorState,Point } from './vectorModel';

export type WorkProps={s:VectorState;teacher:boolean;update:(changes:Partial<VectorState>)=>void;tone:(ok:boolean)=>void};

export function Translation({position,move}:{position:Point;move:(p:Point)=>void}){
  return <section id="displacement">
    <div className="vb-row">
      <div className="vb-words">
        <h2>換了起點，位移還能相同嗎？<Listen from={2}/></h2>
        <p className="book-prose">剛才比較的是同一次彩排中的兩個光點。現在只看乙，對照他兩次的操作。</p>
        <p className="book-prose">第一次，光點從 O 移到 P。把線段 OP 加上指向 P 的箭頭，就得到一條<Term id="有向線段"/>。用它來表示這次位移，記作 <Ref id="op"><Tex math="\overrightharpoon{OP}"/></Ref>，讀作「向量 OP」。</p>
        <p className="book-prose"><Ref id="origin">O 是始點</Ref>，也叫起點，<Ref id="firstP">P 是終點</Ref>。箭頭所指的方向就是向量的方向，線段的長度就是向量的大小，也稱為<Term id="向量的長度"/>，記作 <Ref id="size"><Tex math="|\overrightharpoon{OP}|"/></Ref>。</p>
        <p className="book-prose">第二次，乙從 S 移到 Q。想像在透明紙上描下第一支箭頭，再把紙向右移 1 格、向下移 1 格。當 <Ref id="trailO">O 對準 S</Ref>，<Ref id="trailP">P 就對準了 Q</Ref>。</p>
      </div>
      <TracingPaper position={position} move={move}/>
      <div className="vb-words">
        <p className="book-prose">這兩支箭頭都表示向右 3 格、向上 2 格的位移。即使畫在不同位置，它們仍代表同一個向量。</p>
        <div className="vb-equation"><Ref id="op"><Tex math="\overrightharpoon{OP}"/></Ref>＝<Ref id="sq"><Tex math="\overrightharpoon{SQ}"/></Ref></div>
        <p className="book-prose">如果一支箭頭經過<Term id="平移"/>能與另一支完全重合，這兩支箭頭就代表<Term id="相等向量"/>。換句話說，兩個長度不為 0 的向量相等，當且僅當它們<b>等長且同向</b>。</p>
        <aside className="vb-thought"><b>想一想</b>　圖 2 中，箭尾和箭尖一起平移。與 <Ref id="trailO"><Tex math="\overrightharpoon{OS}"/></Ref> 相等的是 <Tex math="\overrightharpoon{PQ}"/> 還是 <Tex math="\overrightharpoon{QP}"/>？</aside>
      </div>
    </div>
  </section>;
}

const g=grid(48,168,47),s=g(S),q=g(Q),corner=g([4,-1]);
function ChangePlot({position=false}:{position?:boolean}){
  const {cue,focus}=useIllustration();
  const prefix=position?'pos':'diff';
  return <figure className="vb-figure vb-small">
    <svg viewBox="0 0 320 260" role="img" aria-label={position?'把 SQ 移回原點，與 OP 重合':'S (1, −1) 到 Q (4, 1)，向右 3 格，向上 2 格'}
      data-refs={position?'posOP posSQ':'diffX diffY diffSQ'}>
      <Plane project={g} bounds={[0,5,-1,3]} skipX={[1,2,3,4]} skipY={[2]}/>
      {position?<Ray from={g(O)} to={g(P)} id="posOP" lit={focus==='posEqual'}>
        <Dot at={g(O)}/><Label at={g(P)} dy={-13}>P (3, 2)</Label>
      </Ray>:<>
        <Ray from={s} to={corner} id="diffX" color={teal} dashed weight={2.5} lit={focus==='horizontal'}>
          <Label at={corner} dx={-66} dy={24}>4 − 1 = 3</Label>
        </Ray>
        <Ray from={corner} to={q} id="diffY" color={rust} dashed weight={2.5} lit={focus==='vertical'}>
          <Label at={q} dx={13} dy={74} anchor="start">+2</Label>
        </Ray>
        {cue==='diffX'&&<Spot from={s} to={corner} color={teal}/>}
        {cue==='diffY'&&<Spot from={corner} to={q} color={rust}/>}
      </>}
      <Ray from={s} to={q} id={prefix+'SQ'} color={position?teal:blue} lit={focus==='posEqual'}>
        <Dot at={s}/>
        <Label at={s} dy={-15} dx={position?-4:-10}>{position?'S':'S (1, −1)'}</Label>
        <Label at={q} dy={-13} dx={7}>{position?'Q':'Q (4, 1)'}</Label>
      </Ray>
      {position&&cue==='toOrigin'&&<g style={shift(s,g(O))} pointerEvents="none">
        <Ray from={s} to={q} color={teal} weight={4}/><Mark color={teal}><Dot at={s}/></Mark>
      </g>}
    </svg>
    {position?<Caption title="把始點平移到原點" sequence={[['toOrigin',2300],['posEqual',1000]]}/>:<Caption title="水平分量與鉛直分量" sequence={[['diffX',1350],['diffY',1400],['diffSQ',850]]}/>}
  </figure>;
}

export function Coordinates(){
  return <>
    <section id="investigation" className="vb-row">
      <div className="vb-words">
        <h2>用兩個數記下這支箭頭<Listen from={3}/></h2>
        <p className="book-prose">就算沒有透明紙，只要知道橫坐標和縱坐標各改變多少，也能從任何起點畫出同一支箭頭。以 <Tex math="S=(1,-1)"/> 到 <Tex math="Q=(4,1)"/> 為例，</p>
        <div className="vb-align">
          <Ref id="diffX">橫坐標的改變量　<Tex math="4-1=3"/></Ref>
          <Ref id="diffY">縱坐標的改變量　<Tex math="1-(-1)=2"/></Ref>
        </div>
      </div>
      <ChangePlot/>
      <div className="vb-words">
        <p className="book-prose">這兩個改變量依序稱為向量的<Ref id="diffX">水平分量</Ref>和<Ref id="diffY">鉛直分量</Ref>。把兩個<Term id="分量"/>寫成一對數，就得到向量的<b>坐標表示</b>。用 <Tex math="\vec u"/> 表示乙的位移，便有</p>
        <div className="vb-equation"><Ref id="diffSQ"><Tex math="\vec u=\overrightharpoon{SQ}=(3,2)"/></Ref></div>
      </div>
    </section>
    <section id="rules" className="vb-rule">
      <h2>從兩點的坐標求向量</h2>
      <p className="book-prose">設始點 <Tex math="A=(x_1,y_1)"/>、終點 <Tex math="B=(x_2,y_2)"/>。從 A 到 B，若水平分量是 <Tex math="a"/>，鉛直分量是 <Tex math="b"/>，那麼始點的坐標加上各自的改變量，就得到終點的坐標。</p>
      <div data-say="whyminus"><Tex display math="x_1+a=x_2,\quad y_1+b=y_2"/></div>
      <p className="book-prose">因此，求向量的兩個分量，只要用<b>終點坐標減去始點坐標</b>。</p>
      <div data-say="eq"><Tex display math="\overrightharpoon{AB}=(x_2-x_1,\ y_2-y_1)=(a,b)"/></div>
      <p className="book-prose" data-say="both">向右為正、向左為負，向上為正、向下為負。平移時，兩端的橫坐標改變相同的量，縱坐標也是如此，所以坐標差不變。反過來，若分量分別相同，兩支箭頭的始點一對齊，終點就會重合。</p>
      <p className="book-prose"><b>兩個向量相等，當且僅當它們的分量分別相等。</b></p>
    </section>
    <section id="position" className="vb-row">
      <div className="vb-words">
        <h2>為什麼第一次彩排看不出差別？<Listen from={4}/></h2>
        <p className="book-prose">從原點 O 指向點 P 的向量 <Ref id="posOP"><Tex math="\overrightharpoon{OP}"/></Ref>，稱為點 P 的<Term id="位置向量"/>。若 <Tex math="P=(p,q)"/>，則</p>
        <div data-say="zeroCoords"><Tex display math="\overrightharpoon{OP}=(p-0,q-0)=(p,q)"/></div>
      </div>
      <ChangePlot position/>
      <p className="book-prose">甲指定的終點是 <Ref id="posOP">P (3, 2)</Ref>，乙指定的位移是 <Ref id="posSQ"><Tex math="(3,2)"/></Ref>。<b>從原點出發時，終點的坐標正好等於位移的兩個分量</b>，所以第一次兩人都到了 P。</p>
    </section>
  </>;
}

function Routes(){
  const {cue,focus}=useIllustration();
  const r=g(R);
  return <figure className="vb-figure">
    <svg role="img" aria-label="沿兩股走 7 格，直線走 5 格，從 S 到 R 的位移相同" data-refs="walkX walkY direct routeLength" viewBox="0 -5 320 261">
      <Plane project={g} bounds={[0,5,-1,3]} skipX={[1,4]} skipY={[3]}/>
      <path d={'M'+s+'L'+corner+'L'+r+'Z'} fill="#438972" opacity=".07"/>
      <path d="M221 215v-15h15" stroke="#738693" fill="none"/>
      <Ray from={s} to={corner} id="walkX" color={teal} lit={focus==='route'}><Label at={corner} dx={-69} dy={24}>3</Label></Ray>
      <Ray from={corner} to={r} id="walkY" color={rust} lit={focus==='route'}><Label at={corner} dx={18} dy={-88}>4</Label></Ray>
      <Ray from={s} to={r} id="direct" lit={focus==='routeLength'||focus==='directPath'}><Dot at={s}/>
        <Label at={s} dx={-13} dy={20}>S</Label><Label at={r} dy={-10}>R (4, 3)</Label>
      </Ray>
      <Mark id="routeLength"><Label at={s} dx={51} dy={-92}>5</Label></Mark>
      {cue==='walkX'&&<Spot from={s} to={corner} color={teal}/>}
      {cue==='walkY'&&<Spot from={corner} to={r} color={rust}/>}
      {cue==='direct'&&<Spot from={s} to={r}/>}
    </svg>
    <Caption number={3} title="從 S 到 R 的兩條路" sequence={[['walkX',1200],['walkY',1450],['route',700],['direct',1900],['routeLength',1000]]}/>
  </figure>;
}

export function Distance(){
  return <section id="distance">
    <div className="vb-row">
      <div className="vb-words">
        <h2>沿格線走了 7 格，位移的大小呢？<Listen from={5}/></h2>
        <p className="book-prose">保留起點 <Tex math="S=(1,-1)"/>，把終點改為 <Tex math="R=(4,3)"/>。從 S 到 R 的位移是</p>
        <div className="vb-equation"><Ref id="direct"><Tex math="\overrightharpoon{SR}=(4-1,\ 3-(-1))=(3,4)"/></Ref></div>
      </div>
      <Routes/>
      <div className="vb-words">
        <p className="book-prose">沿格線<Ref id="walkX">向右走 3 格</Ref>，再<Ref id="walkY">向上走 4 格</Ref>，路程是 7 格。若走直線，路程只有 5 格。兩條路的起點、終點相同，位移也相同。位移的大小是兩點間的直線距離。</p>
        <div className="vb-equation"><Ref id="routeLength"><Tex math="|\overrightharpoon{SR}|=\sqrt{3^2+4^2}=5"/></Ref></div>
      </div>
    </div>
    <div className="vb-length">
      <p className="book-prose" data-say="abs">一般而言，若 <Tex math="\overrightharpoon{AB}=(a,b)"/>，且兩個分量都不為 0，兩股長分別是分量的<Term id="絕對值"/> <Tex math="|a|"/>、<Tex math="|b|"/>。由<Term id="畢氏定理"/>，便得到我們熟悉的兩點距離公式。</p>
      <div className="vb-equation"><Tex math="|\overrightharpoon{AB}|=\sqrt{a^2+b^2}"/><Tex math="{}=\sqrt{(x_2-x_1)^2+(y_2-y_1)^2}"/></div>
      <p className="book-prose">水平或鉛直的向量也適用。例如向下移 6 格，向量是 <Tex math="(0,-6)"/>，長度是 6。</p>
    </div>
  </section>;
}
