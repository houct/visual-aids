import { cue, main, task } from './vectorGuide';
import { exampleSection, exampleSteps, isExample, nextExample } from './vectorExampleGuide';
import { afterStep, coordinateSteps, type GuideId as PreviousId } from './vectorContinuation';
import { stage, tried, type VectorState } from './vectorModel';
import type { GuideStep } from '../components/guidedReading/useGuidedReading';

const practiceAnchor={scene:'.vt-practice',first:'.book-prose',last:'.vt-calc'};
const thirdSteps={
  practice:{...cue('practice',19,'換你自己練習',['',''],[0,1.08],['接下來，','換你自己算算看。'],780,600),anchor:practiceAnchor},
  workPQ:{kind:'task',beat:19,anchor:practiceAnchor,label:'隨堂練習 1',focus:[''],instruction:'自己算算看，或繼續聽零向量。'},
  '19':main(19,'固定 A，移動 B',['base','shorten'],['起點 A 固定','觀察箭頭縮短']),
  // Beat 20 is the invitation to bring B to A. Scaling belongs to 3-1.3.
  near:cue('near',20,'換你移動 B',['base','base','base'],[0,1.11,2.9],
    ['換你試試看。','把終點拖到起點，','也可以按下面的「重合」。'],600,430),
  join:task(20,'把 B 拖到 A，或按「重合」','base'),
  '21':main(21,'認識零向量',['base','zeroPair','zeroPair','zeroLen','base'],
    ['兩端重合','兩個分量都是 0','零向量','長度 0','沒有指定方向'],
    ['兩端重合的時候，','兩個分量都是 0。','這是零向量，','長度是 0，','沒有指定方向。']),
  goBack:task(22,'按「回程」，看從 B 回到 A 的箭頭。','reverse'),
  '22':main(22,'反向量',['full','reverse','oppositeSigns','tripLen','reverse'],
    ['從 A 到 B','從 B 回到 A','兩個分量都變號','長度不變','互為反向量']),
  '23':main(23,'零向量的反向量',['zeroPair','zeroLen'],['兩個分量都是 0','反向量仍是零向量'],
    ['零向量的兩個分量都是 0，','所以它的反向量還是零向量。']),
} satisfies Record<string,GuideStep>;

export const journeySteps={...coordinateSteps,...exampleSteps,...thirdSteps};
export type GuideId=keyof typeof journeySteps;
export function nextStep(id:GuideId,local:boolean,s:VectorState,exploring:boolean,teacher:boolean):GuideId|null{
  if(id==='why'&&!local)return exampleSection.start;
  if(isExample(id)){
    const next=nextExample(id);
    return next??(local?null:teacher||s.firstLength?'19':'practice');
  }
  switch(id){
    case 'practice':return s.firstLength?'19':'workPQ';
    case '19':return local||teacher||tried(s,stage.returnTrip)?'21':'near';
    case 'near':return s.scale===0?'21':'join';
    case '21':return local?null:teacher||tried(s,stage.practice)?'22':'goBack';
    case '22':return '23';
    case '23':case 'workPQ':case 'join':case 'goBack':return null;
    default:return afterStep(id satisfies PreviousId,local,s,exploring,teacher);
  }
}

export function journeyInvitation(id:GuideId|undefined,s:VectorState){
  if(id==='near'&&s.scale!==0)return 'join';
}

export function journeyResponse(id:GuideId,s:VectorState):GuideId|null{
  if(id==='workPQ'&&s.firstLength)return '19';
  if(id==='join'&&s.scale===0)return '21';
  if(id==='goBack'&&s.swapped)return '22';
  return null;
}
