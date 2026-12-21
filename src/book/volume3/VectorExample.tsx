import { Tex } from '../components/MathFormula';
import { WorkedExample } from '../components/guidedReading/WorkedExample';
import { useVectorCue } from './VectorNarrator';
import { exampleSection } from './vectorExampleGuide';

export function VectorExample(){
  const {beat,reading,focus}=useVectorCue();
  return <WorkedExample num={1} title="求向量的坐標與長度" from={exampleSection.from}
    active={!reading&&beat===exampleSection.from?focus:undefined}
    problem={<>已知 <Tex math="A=(-2,1)"/>、<Tex math="B=(1,5)"/>，求 <Tex math="\overrightharpoon{AB}"/> 的坐標與長度。</>}
    lines={[
      {id:'order',body:<>起點 <Tex math="A"/> 不在原點。用終點 <Tex math="B"/> 的坐標減去起點 <Tex math="A"/> 的坐標，得</>},
      {id:'difference',lhs:<Tex math="\overrightharpoon{AB}"/>,body:<Tex math="{}=(1-(-2),\,5-1)"/>,
        note:<>注意　<Tex math="1-(-2)=1+2=3"/></>},
      {id:'pair',lhs:null,body:<Tex math="{}=(3,4)"/>},
      {id:'length',body:'把兩個分量分別平方，相加後再開根號，得'},
      {id:'squares',lhs:<Tex math="|\overrightharpoon{AB}|"/>,body:<Tex math="{}=\sqrt{3^2+4^2}"/>},
      {id:'result',lhs:null,body:<Tex math="{}=\sqrt{25}=5"/>},
    ]}/>;
}
