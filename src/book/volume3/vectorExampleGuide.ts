import type { Speech } from '../components/guidedReading/useGuidedReading';

// Insert a section between 18 and 19 without renumbering the recorded lesson.
export const exampleSection={from:18.5,title:'例題 1，求向量的坐標與長度',start:'exampleRead'} as const;
const card='#apply .worked-example';
const statement={scene:card,first:'[data-line="problem"]',last:'.worked-figure'};
const coordinates={scene:card+' [data-example]',first:'.worked-figure',last:'[data-line="pair"]'};
const length={scene:card+' [data-example] > .grid',first:'.worked-figure',last:'[data-line="result"]'};
const path=import.meta.env.BASE_URL+'audio/vector-basics/f1/example1/';

function explain(file:string,label:string,anchor:Speech['anchor'],
  cues:[number,string,string,string,string][],rest=640):Speech & {marks:string[]}{
  return {kind:'speech',beat:exampleSection.from,anchor,label,url:path+file+'.mp3',
    marks:cues.map(c=>c[4]),at:cues.map(c=>c[0]),focus:cues.map(c=>c[1]),lines:cues.map(c=>c[2]),keyPoints:cues.map(c=>c[3]),
    lead:430,rest};
}

export const exampleSteps={
  exampleRead:explain('read','例題 1　求坐標與長度',statement,[
    [0,'problem','換一組起點跟終點。','從 A 到 B','exEnds'],
    [2.36,'problem','這一次，我們把解題的過程寫下來。','求向量的坐標與長度','exVector'],
  ]),
  exampleOrder:explain('order','先看起點',coordinates,[
    [0,'order','先看起點。','起點 A','exA'],
    [1.19,'order','起點不在原點，','A = (−2, 1)','exA'],
    [2.98,'order','所以，要用終點的坐標，','終點 B','exB'],
    [4.85,'order','減掉起點的坐標。','終點減起點','exA'],
  ]),
  exampleX:explain('x','水平分量',coordinates,[
    [0,'difference','先看第 1 個分量。','橫坐標相減','exX'],
    [1.87,'difference','−5 減負 2，','−5 − (−2)','exX'],
    [3.42,'difference','就是 −5 加 2，','−5 + 2','exX'],
    [5.46,'difference','等於 −3。','水平分量 −3','exX'],
  ]),
  exampleY:explain('y','鉛直分量',coordinates,[
    [0,'difference','再來，5 減 1，','5 − 1','exY'],
    [2.05,'difference','等於 4。','鉛直分量 4','exY'],
    [3.20,'pair','兩個分量依序是 −3 跟 4。','向量 (−3, 4)','exVector'],
  ],950),
  exampleNorm:explain('norm','求向量的長度',length,[
    [0,'length','接著求長度。','兩個分量的平方和開根號','exLength'],
    [1.06,'squares','把 −3 跟 4 分別平方，','(−3)² 和 4²','exSquares'],
    [2.97,'squares','加起來，','(−3)² + 4²','exSquares'],
    [3.57,'squares','再開根號。','√((−3)² + 4²)','exSquares'],
  ]),
  exampleResult:explain('end','向量的長度',length,[
    [0,'result','根號 25，','√25','exLength'],
    [1.66,'result','等於 5。','√25 = 5','exLength'],
    [2.51,'result','這就是這支箭頭的長度。','向量的長度是 5','exLength'],
  ],1300),
};

type ExampleId=keyof typeof exampleSteps;
export function isExample(id:string):id is ExampleId{
  return Object.prototype.hasOwnProperty.call(exampleSteps,id);
}
const order=Object.keys(exampleSteps) as ExampleId[];
export function nextExample(id:ExampleId):ExampleId|undefined{
  return order[order.indexOf(id)+1];
}
