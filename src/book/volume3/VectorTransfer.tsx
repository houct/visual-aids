import { GlossaryWord } from '../components/guidedReading/ReadingGlossary';
import { PracticeCard } from '../components/LessonBlocks';
import { Tex } from '../components/MathFormula';
import { NumericCheck } from '../components/NumericCheck';
import { components, displacement, equal, startC, transfer, transferDone, vectorBasics } from './vectorModel';
import type { WorkProps } from './VectorWork';

const step=components(transfer);
const answers=vectorBasics.practice[2].answers;

// Offer one useful check at a time. A wrong endpoint need not mean a wrong length.
function diagnose([x,y,length]:number[],[xOk,yOk]:boolean[]){
  if(!xOk||!yOk){
    const v=displacement(startC,[x,y]);
    if(equal([x,y],step))return '你填的是位移。從 C 出發，走完這段位移後會到哪裡？';
    if(equal(v,[0,0]))return '這是起點 C。從 A 到 B 有移動，從 C 到 D 呢？';
    if(equal(v,[-step[0],-step[1]]))return '這是回程的方向。請檢查是否用 B 的坐標減去 A 的坐標。';
    if(xOk)return '橫坐標正確。再檢查縱坐標，從 −1 到 y 的變化量是多少？';
    if(yOk)return '縱坐標正確。比一比從 4 到 1，和從 2 到 x 的變化量。';
    return '從 C 到 D，向左或向右、向上或向下各走多少？和從 A 到 B 比一比。';
  }
  if(length<0)return '終點正確。長度表示距離，能是負數嗎？';
  if(length===answers[2]**2)return '終點正確。你算出的是長度的平方，還差哪一步？';
  if(length===Math.abs(step[0])+Math.abs(step[1]))return '終點正確。兩股長度相加是沿直角邊的路程，要求的是斜邊長。';
  if(Math.abs(length-Math.hypot(x,y))<1e-9)return '終點正確。你算的是原點到 D 的距離，這支箭頭從哪裡出發？';
  return '終點正確。平移前後長度不變，試著用 AB 的兩個分量求長度。';
}

function TransferSolution(){
  return <div className="vf-methods">
    <p className="book-prose"><b>設未知數</b>　設 <Tex math="D=(x,y)"/>。平移後，兩個向量相等，所以對應分量相等。</p>
    <Tex display math="\overrightharpoon{CD}=\overrightharpoon{AB}=(-3,4)"/>
    <p className="book-prose">比較橫坐標，<Tex math="x-2=1-4=-3"/>。比較縱坐標，<Tex math="y-(-1)=5-1=4"/>。解得 <Tex math="D=(-1,3)"/>。</p>
    <p className="book-prose"><b>直接用位移</b>　從 C 向左 3 格、向上 4 格，橫坐標是 <Tex math="2-3=-1"/>，縱坐標是 <Tex math="-1+4=3"/>。</p>
    <p className="book-prose"><b>求長度</b>　平移不改變長度。</p>
    <Tex display math="|\overrightharpoon{CD}|=\sqrt{(-3)^2+4^2}=5"/>
  </div>;
}

export function VectorTransfer({s,teacher,update}:Pick<WorkProps,'s'|'teacher'|'update'>){
  return <PracticeCard num={3} title="獨立檢核　找終點" solved={teacher||transferDone(s)}>
    <p className="book-prose">已知 <Tex math="A=(4,1)"/>、<Tex math="B=(1,5)"/>、<span className="vf-given"><Tex math="C=(2,-1)"/>。</span>
      將向量 <Tex math="\overrightharpoon{AB}"/> <GlossaryWord id="平移"/>，使起點移到 C，終點為 D。求 D 的坐標與向量 <Tex math="\overrightharpoon{CD}"/> 的長度。</p>
    <p className="vf-paper">先在紙上自行列式，再填入答案。</p>
    <NumericCheck label="找終點與求長度" labels={['D 的橫坐標 x','D 的縱坐標 y','向量 CD 的長度']}
      answers={answers} work={s.transferWork} update={transferWork=>update({transferWork})} preview={teacher}
      fields={([x,y,length])=><>
        <span className="vf-entry"><Tex math="D="/><span>(</span>{x}<span>,</span>{y}<span>)</span></span>
        <span className="vf-entry"><Tex math="|\overrightharpoon{CD}|="/>{length}</span>
      </>}
      hint="平移後，向量 CD 和向量 AB 有什麼關係？"
      steps={['設 D = (x, y)，分別寫出向量 CD 和向量 AB 的兩個分量。',
        '兩向量相等，所以 (x − 2, y + 1) = (1 − 4, 5 − 1)。比較對應分量。']}
      diagnose={diagnose} solution={<TransferSolution/>}/>
  </PracticeCard>;
}
