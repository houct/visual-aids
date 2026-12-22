import { GlossaryWord } from '../components/guidedReading/ReadingGlossary';
import { Tex } from '../components/MathFormula';
import { SolutionBlock } from '../components/LessonBlocks';
import { useVectorHelp } from './VectorHelp';
import { Differences } from './VectorDifferences';
import { accepted,pq,solved,type Draft } from './vectorModel';
import type { WorkProps } from './VectorWork';

export function PracticeCalculation({work,update}:Pick<WorkProps,'update'>&{work:Draft}){
  const ready=solved(work,pq);
  const errors=pq.map((_,i)=>work.checked[i]&&!accepted(work,pq,i));
  const retry=errors.some(Boolean);
  const prompt=ready?'兩列都正確。留意分量的正負號。':
    !retry?'點選或拖曳數字，列出水平和鉛直分量。':
    errors.every(Boolean)?'先分橫、縱坐標，兩列都用 Q 減 P。':
    errors[0]?'水平列先放 Q 的橫坐標，再減 P 的。':'鉛直列先放 Q 的縱坐標，再減 P 的。';
  const help=useVectorHelp('列出 PQ 的兩個分量','從 P 到 Q，每個分量都用終點坐標減去起點坐標。',[
    '水平方向，Q 的橫坐標是 4，P 的是 −1。算 4 − (−1)。',
    '鉛直方向，從 3 到 −9，算 −9 − 3。負號表示向下。',
  ],ready?'向右 5 格、向下 12 格。鉛直分量是負數，因為 Q 比 P 低。':'要改數字，點已填的格子就能取回。');
  return <div className="vt-practice space-y-3">
    <p className="book-prose">已知 <Tex math="P=(-1,3)"/>、<Tex math="Q=(4,-9)"/>，<span className="whitespace-nowrap">求 <Tex math="\overrightharpoon{PQ}"/> 的坐標與<GlossaryWord id="向量的長度">長度</GlossaryWord>。</span> 再想想，若把這支箭頭平移到從原點出發，新終點 W 在哪裡？</p>
    <SolutionBlock>
      <div className="vt-calc">
        <div className="vt-work">
          <p className="vi-instruction" data-retry={retry} role="status">{prompt}</p>
          <Differences work={work} terms={pq} names="PQ" emphasis={help.step-1}
            setWork={first=>update({first})}/>
        </div>
      </div>
      {help.controls}
    </SolutionBlock>
  </div>;
}
