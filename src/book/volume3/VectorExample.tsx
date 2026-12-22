import { Tex } from '../components/MathFormula';
import { FigureRef } from '../components/guidedReading/FigureReferences';
import { WorkedExample } from '../components/guidedReading/WorkedExample';
import { useVectorCue } from './VectorNarrator';
import { VectorExampleFigure } from './VectorExampleFigure';
import { exampleSection, exampleSteps, isExample } from './vectorExampleGuide';

export function VectorExample(){
  const {file,part,reading,focus}=useVectorCue();
  const speech=!reading&&isExample(file)?exampleSteps[file]:undefined;
  return <WorkedExample num={1} title="求向量的坐標與長度" from={exampleSection.from}
    active={speech?focus:undefined} figure={<VectorExampleFigure spoken={speech?.marks[part]}/>}
    problem={<>已知 <FigureRef id="exA" label="對照起點 A"><Tex math="A=(-2,1)"/></FigureRef>、
      <FigureRef id="exB" label="對照終點 B"><Tex math="B=(-5,5)"/></FigureRef>，<span className="whitespace-nowrap">求 <Tex math="\overrightharpoon{AB}"/> 的坐標與長度。</span> 若將起點平移到原點 <Tex math="O"/>，新終點 <Tex math="R"/> 在哪裡？</>}
    lines={[
      {id:'order',body:'箭頭向左上方，兩個分量應先負後正。用終點坐標減去起點坐標，得'},
      {id:'difference',lhs:<Tex math="\overrightharpoon{AB}"/>,body:<>
        <Tex math="{}=("/><FigureRef id="exX" label="對照水平分量"><Tex math="-5-(-2)"/></FigureRef>
        <Tex math=",\,"/><FigureRef id="exY" label="對照鉛直分量"><Tex math="5-1"/></FigureRef><Tex math=")"/>
      </>},
      {id:'pair',lhs:null,body:<><Tex math="{}="/><FigureRef id="exVector" label="對照例題的向量 AB"><Tex math="(-3,4)"/></FigureRef></>},
      {id:'length',body:'將兩個分量的平方和開根號，得'},
      {id:'squares',lhs:<Tex math="|\overrightharpoon{AB}|"/>,body:<><Tex math="{}="/>
        <FigureRef id="exSquares" label="對照兩股與斜邊"><Tex math="\sqrt{(-3)^2+4^2}"/></FigureRef></>},
      {id:'result',lhs:null,body:<><Tex math="{}="/><FigureRef id="exLength" label="對照例題的向量長度"><Tex math="\sqrt{25}=5"/></FigureRef></>},
      {id:'origin',body:<>平移後 <Tex math="\overrightharpoon{OR}=\overrightharpoon{AB}"/>。從原點出發，所以 <Tex math="R=(-3,4)"/>。</>},
    ]}/>;
}
