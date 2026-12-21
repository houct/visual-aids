import { exampleSection } from './vectorExampleGuide';
import { main } from './vectorGuide';
import { journeySteps, nextStep } from './vectorThird';
import type { VectorState } from './vectorModel';
import type { GuideSection } from '../components/guidedReading/GuidedLesson';

// Keep the original identifiers for recordings and captions. The recap is
// an independent, opt-in listen after the three silent exercises.
export const fullGuide={
  ...journeySteps,
  '35':main(35,'本課重點整理',['','diffCD','sumCD','compareCD','compareCD'],
    ['看起點與終點','終點減起點','起點加位移','比較分量','兩個分量分別相同']),
};
export type GuideId=keyof typeof fullGuide;
export const vectorSections=[
  {from:1,title:'認識向量',start:'01'},
  {from:3,title:'有向線段',start:'arrive'},
  {from:4,title:'平移與比較向量',start:'04'},
  {from:10,title:'位置與位移',start:'terms'},
  {from:11,title:'水平與鉛直分量',start:'find'},
  {from:13,title:'向量的坐標',start:'13'},
  {from:14,title:'路程與位移',start:'14'},
  {from:16,title:'坐標與長度',start:'16'},
  {from:17,title:'移到原點',start:'17'},
  {from:18,title:'位置向量',start:'18'},
  exampleSection,
  {from:19,title:'零向量',start:'19'},
  {from:22,title:'反向量',start:'22'},
  {from:35,title:'重點整理',start:'35'},
] as const satisfies readonly GuideSection<GuideId>[];

// Optional demonstrations bypass success feedback and leave all student input intact.
const skipTargets:Partial<Record<GuideId,GuideId>>={
  translate:'04',drag:'07',build:'07',place:'07',check:'07',retry:'07',
  chooseY:'13',retryY:'13',shift:'18',workPQ:'19',join:'21',goBack:'22',
};
export const afterSkip=(id:GuideId)=>skipTargets[id];

export function advanceGuide(id:GuideId,local:boolean,s:VectorState,exploring:boolean,teacher:boolean){
  return id==='35'?null:nextStep(id,local,s,exploring,teacher);
}
