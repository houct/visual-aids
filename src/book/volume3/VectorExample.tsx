import { Tex } from '../components/MathFormula';
import { FigureRef as Ref } from '../components/guidedReading/FigureReferences';
import { WorkedExample } from '../components/guidedReading/WorkedExample';
import { useIllustration } from '../components/guidedReading/Illustration';
import { Caption, Dot, grid, Label, Mark, Plane, Ray, grey, rust, teal, R,S,T } from './VectorDrawing';

const g=grid(111,159,41), s=g(S),t=g(T),r=g(R),corner=g([-2,-1]);
function Mirror(){
  const {focus}=useIllustration();
  return <figure className="vb-figure">
    <svg viewBox="0 0 320 238" data-refs="exS exT exX exY exArrow exLength exMirror" role="img" aria-label="從 S 到 T 向左 3 格、向上 4 格，從 S 到 R 向右 3 格、向上 4 格。兩支箭頭一樣長。">
      <Plane project={g} bounds={[-2,4,-1,3]} skipY={[-1,1,3]} skipX={[-2,1]}/>
      <Ray from={s} to={r} id="exMirror" color={grey} weight={2.4}><Label at={r} dy={-12}>R (4, 3)</Label></Ray>
      <path d={'M'+t+'H'+r[0]} stroke={grey} strokeDasharray="4 5"/>
      <Ray from={s} to={corner} id="exX" color={teal} weight={2} dashed lit={focus==='sign'||focus==='squares'}>
        <Label at={corner} dx={57} dy={23}>−3</Label>
      </Ray>
      <Ray from={corner} to={t} id="exY" color={rust} weight={2} dashed lit={focus==='sign'||focus==='squares'}>
        <Label at={corner} dx={-14} dy={-77}>4</Label>
      </Ray>
      <Ray from={s} to={t} id="exArrow" lit={focus==='exLength'||focus==='exMirror'||focus==='exPair'}/>
      <Mark id="exS"><Dot at={s}/><Label at={s} dx={12} dy={10} anchor="start">S (1, −1)</Label></Mark>
      <Mark id="exT"><Label at={t} dy={-13} dx={12}>T (−2, 3)</Label></Mark>
      <Mark id="exLength" lit={focus==='squares'}><Label at={t} dx={36} dy={77}>5</Label></Mark>
    </svg>
    <Caption number={4} title="從 S 看，T 在左上方"/>
  </figure>;
}

export function VectorExample(){
  const {focus}=useIllustration();
  return <WorkedExample num={1} from={6} title="由兩點求向量與長度" active={focus} figure={<Mirror/>}
    problem={<>已知 <Ref id="exS"><Tex math="S=(1,-1)"/></Ref>、<Ref id="exT"><Tex math="T=(-2,3)"/></Ref>，求 <Tex math="\overrightharpoon{ST}"/> 的坐標與長度。若將這支箭頭平移，使始點移到原點 O，求新終點 U 的坐標。</>}
    lines={[
      {id:'sign',body:'先看方向。從 S 到 T 要向左、向上，兩個分量應該先負後正。'},
      {id:'exDiff',lhs:<Tex math="\overrightharpoon{ST}"/>,body:<><Tex math="{}=("/><Ref id="exX"><Tex math="-2-1"/></Ref>，
        <Ref id="exY"><Tex math="3-(-1)"/></Ref><Tex math=")"/></>},
      {id:'exPair',lhs:null,body:<Ref id="exArrow"><Tex math="{}=(-3,4)"/></Ref>},
      {id:'squares',lhs:<Tex math="|\overrightharpoon{ST}|"/>,body:<Tex math="{}=\sqrt{(-3)^2+4^2}"/>},
      {id:'exLength',lhs:null,body:<Ref id="exLength"><Tex math="{}=\sqrt{25}=5"/></Ref>},
      {id:'newpoint',body:<>平移後，<Tex math="\overrightharpoon{OU}=\overrightharpoon{ST}=(-3,4)"/>。由於始點是原點，因此 <Tex math="U=(-3,4)"/>。</>},
      {id:'exMirror',body:<>只看長度，能發現漏寫了負號嗎？
        <div className="vb-compare">
          <Ref id="exArrow"><span aria-hidden>↖</span> <Tex math="\overrightharpoon{ST}=(-3,4)"/></Ref>
          <Ref id="exMirror"><span aria-hidden>↗</span> <Tex math="\overrightharpoon{SR}=(3,4)"/></Ref>
        </div>
        從 S 出發，向左上到 T，向右上到 R。兩支箭頭的長度都是 5，方向卻不同。</>},
    ]}/>;
}
