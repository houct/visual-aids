import type { ComponentProps } from 'react';
import { PracticeCard } from '../components/LessonBlocks';
import { FirstSolution } from './VectorPractice';
import { GlossaryWord } from '../components/guidedReading/ReadingGlossary';
import { Tex } from '../components/MathFormula';
import { NumericCheck } from '../components/NumericCheck';
import { coords, cornerA, cornerB, cornerC, displacement, e, endD, equal, f, h,
  plus, pointDone, startG, type Point } from './vectorModel';
import type { WorkProps } from './VectorWork';

type PracticeProps=Pick<WorkProps,'s'|'teacher'|'update'|'tone'>;
type PointCheckProps=Pick<ComponentProps<typeof NumericCheck>,
  'label'|'work'|'update'|'hint'|'steps'|'diagnose'|'solution'|'preview'> & {name:string;answers:Point};

function PointCheck({name,...props}:PointCheckProps){
  return <NumericCheck {...props} reviewOnRequest labels={[name+' 的橫坐標 x',name+' 的縱坐標 y']}
    fields={([x,y])=><span className="vf-entry"><Tex math={name+'='}/><span>(</span>{x}<span>,</span>{y}<span>)</span></span>}/>;
}

const step=displacement(e,f), side=displacement(cornerB,cornerC);

function StartSolution(){
  return <div className="vf-methods">
    <Tex display math="\overrightharpoon{EF}=(-1-2,\ 1-(-3))=(-3,4)"/>
    <p className="book-prose">設 <Tex math="G=(x,y)"/>，由 <Tex math="\overrightharpoon{GH}=\overrightharpoon{EF}"/> 得</p>
    <Tex display math="(4-x,\,2-y)=(-3,4)"/>
    <p className="book-prose">解得 <Tex math={'G='+coords(startG)}/>。從 H 向右走 3 格、向下走 4 格，也回到同一點。</p>
  </div>;
}

function CornerSolution(){
  return <div className="vf-methods">
    <p className="book-prose">依頂點順序，從 A 到 D 與從 B 到 C 等長且同向。設 <Tex math="D=(x,y)"/>，則</p>
    <Tex display math="\overrightharpoon{AD}=\overrightharpoon{BC}"/>
    <p className="book-prose">從 B 到 C，橫坐標改變 <Tex math="-1-(-3)=2"/>，縱坐標改變 <Tex math="-3-2=-5"/>。所以</p>
    <Tex display math="(x-1,\,y-4)=(2,-5)"/>
    <p className="book-prose">解得 <Tex math={'D='+coords(endD)}/>。也可以從另一對邊列式，<Tex math="\overrightharpoon{DC}=\overrightharpoon{AB}=(-4,-2)"/>。</p>
  </div>;
}

export function ReverseStart({s,teacher,update,tone}:PracticeProps){
  return <PracticeCard num={2} title="由終點找起點" solved={teacher||pointDone(s.startWork)}>
    <p className="book-prose">已知 <Tex math={'E='+coords(e)}/>、<Tex math={'F='+coords(f)}/>、<Tex math={'H='+coords(h)}/>。若 <Tex math="\overrightharpoon{GH}=\overrightharpoon{EF}"/>，求 G 的坐標。</p>
    <PointCheck name="G" label="由終點找起點" answers={startG} work={s.startWork} update={startWork=>{if(startWork.checked&&!s.startWork.checked)tone(pointDone(startWork));update({startWork})}} preview={teacher}
      hint="G 是起點還是終點？從 H 找回 G，該沿哪個方向走？"
      steps={['從 E 到 F 向左 3 格、向上 4 格。從 G 到 H 也一樣。',
        '設 G = (x, y)。用 H 的坐標減去 G 的坐標，得到 (4 − x, 2 − y) = (−3, 4)。']}
      diagnose={([x,y],[xOk,yOk])=>{
        if(equal([x,y],step))return '這是從 E 到 F 的位移。要找的是到達 H 之前的起點 G。';
        if(equal([x,y],plus(h,step)))return '這是從 H 再往前走。H 已是終點，要沿反方向回去。';
        if(xOk)return '橫坐標正確。從 G 向上走 4 格才到 H，G 的縱坐標比 2 大還是小？';
        if(yOk)return '縱坐標正確。到 H 之前向左移了 3 格，G 在 H 的哪一邊？';
        return '試著由你填的 G 走到 H。兩個分量和從 E 到 F 的一樣嗎？';
      }} solution={<StartSolution/>}/>
  </PracticeCard>;
}

export function VectorTransfer({s,teacher,update,tone}:PracticeProps){
  const done=teacher||pointDone(s.transferWork);
  return <PracticeCard num={3} title="獨立檢核　平行四邊形的第四點" solved={done}>
    <p className="book-prose"><GlossaryWord id="平行四邊形"/>的四個頂點依序為 A、B、C、D。已知 <Tex math={'A='+coords(cornerA)}/>、<Tex math={'B='+coords(cornerB)}/>、<Tex math={'C='+coords(cornerC)}/>。求 D 的坐標。</p>
    <p className="vf-paper">{s.priorTransfer&&!done&&'本題已更新，原進度已保留。'}先在紙上自行列式，寫出你用到的向量等式，再填入坐標。</p>
    <PointCheck name="D" label="平行四邊形的第四點" answers={endD} work={s.transferWork} update={transferWork=>{if(transferWork.checked&&!s.transferWork.checked)tone(pointDone(transferWork));update({transferWork})}} preview={teacher}
      hint="依序想像四個頂點。從 A 指向 D，和哪一條對邊上的箭頭等長且同向？"
      steps={['設 D = (x, y)。向量 AD 和向量 BC 相等。注意兩支箭頭的方向。',
        '從 B 到 C 向右 2 格、向下 5 格。比較分量，得到 (x − 1, y − 4) = (2, −5)。']}
      diagnose={([x,y],[xOk,yOk])=>{
        if(equal([x,y],side))return '你填的是位移。從 A 出發，走完這段位移會到哪裡？';
        if(equal([x,y],plus(cornerA,displacement(cornerC,cornerB))))return '你用的是從 C 到 B 的方向。沿著四邊形依序標出頂點，再看 AD 的方向。';
        if(equal([x,y],plus(cornerC,displacement(cornerA,cornerB))))return '從 C 找 D 時，方向和從 A 到 B 的方向相同嗎？';
        if(xOk)return '橫坐標正確。從 B 到 C，縱坐標減少多少？從 A 到 D 也一樣。';
        if(yOk)return '縱坐標正確。從 B 到 C 是向左還是向右？從 A 到 D 呢？';
        return '先檢查你選的兩支箭頭。除了等長，它們的方向也相同嗎？';
      }} solution={<CornerSolution/>}/>
  </PracticeCard>;
}

export function AnswerReview(){
  return <div className="v-coda">
    <h3>自我核對</h3>
    <details className="v-aside"><summary>圖 2　另一對相等向量</summary>
      <p className="book-prose"><Tex math="\overrightharpoon{OS}=\overrightharpoon{PQ}"/>。兩支箭頭都向右 1 格、向下 1 格。如果寫成 <Tex math="\overrightharpoon{QP}"/>，方向就反了。四邊形 OPQS 的兩組對邊分別平行且等長，所以它是平行四邊形。</p>
    </details>
    <details className="v-aside"><summary>隨 1　由兩點求向量與長度</summary><FirstSolution/></details>
    <details className="v-aside"><summary>隨 2　由終點找起點</summary><StartSolution/></details>
    <details className="v-aside"><summary>隨 3　平行四邊形的第四點</summary><CornerSolution/></details>
  </div>;
}
