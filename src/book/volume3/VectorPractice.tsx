import { Tex } from '../components/MathFormula';
import { NumericCheck } from '../components/NumericCheck';
import { PracticeCard } from '../components/LessonBlocks';
import { components,pq } from './vectorModel';
import type { WorkProps } from './VectorWork';

export function FirstSolution(){
  return <div className="vb-answer">
    <Tex display math="\overrightharpoon{AB}=(4-(-1),-9-3)=(5,-12)"/>
    <Tex display math="|\overrightharpoon{AB}|=\sqrt{5^2+(-12)^2}=13"/>
    <p className="book-prose">從原點向右 5 格、向下 12 格，得到 <Tex math="W=(5,-12)"/>。</p>
  </div>;
}

const ab=components(pq);
export function VectorPractice({s,teacher,update,tone}:WorkProps){
  const work=s.firstWork;
  return <PracticeCard num={1} title="由兩點求向量與長度" solved={teacher||work.correct.every(Boolean)}>
    <p className="book-prose">已知 <Tex math="A=(-1,3)"/>、<Tex math="B=(4,-9)"/>。求 <Tex math="\overrightharpoon{AB}"/> 的坐標與長度。若 O 是原點，且 <Tex math="\overrightharpoon{OW}=\overrightharpoon{AB}"/>，求 W 的坐標。</p>
    <NumericCheck label="由兩點求向量與長度" labels={['向量 AB 的水平分量','向量 AB 的鉛直分量','向量 AB 的長度','W 的橫坐標','W 的縱坐標']}
      answers={[...ab,Math.hypot(...ab),...ab]} work={work} preview={teacher} allowPartial reviewOnRequest
      update={firstWork=>{
        if(firstWork.checked&&!work.checked)tone(firstWork.values.every((s,i)=>!s.trim()||firstWork.correct[i]));
        update({firstWork});
      }}
      fields={([x,y,n,u,v])=><span className="vb-first-fields">
        <span><Tex math="\overrightharpoon{AB}="/>（{x}，{y}）</span>
        <span><Tex math="|\overrightharpoon{AB}|="/>{n}</span>
        <span><Tex math="W="/>（{u}，{v}）</span>
      </span>}
      hint="從 A 到 B，往右還是往左？往上還是往下？先判斷正負號。"
      steps={['用終點減始點。水平算 4 − (−1)，鉛直算 −9 − 3。','把兩個分量分別平方，相加後再開根號。','平移到從原點出發，終點的兩個坐標恰好就是向量的兩個分量。']}
      diagnose={([x,y,n],[xOk,yOk,nOk])=>{
        if(x===-5&&y===12)return '這是從 B 走回 A 的位移。想一想，哪一個點是終點？';
        if(!xOk)return '橫坐標從 −1 變成 4。先看有沒有減掉負數。';
        if(!yOk)return '縱坐標從 3 到 −9，這一段往下移，分量應是負數。';
        if(!nOk)return n===17?'17 是沿格線走的路程。位移的大小要看直線距離。':'兩個分量都對了。別忘了平方和還要開根號。';
        return '向量與長度都對了！從原點走同樣的位移，會到哪裡？';
      }} solution={<FirstSolution/>}/>
  </PracticeCard>;
}
