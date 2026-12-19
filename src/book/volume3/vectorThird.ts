import { cue, main, task, variation, calculation } from './vectorGuide';
import { afterStep, first18, sections, type GuideId as PreviousId } from './vectorContinuation';
import { accepted, pq, solved, stage, type VectorState } from './vectorModel';
import type { GuideStep } from '../components/guidedReading/useGuidedReading';

const thirdSteps={
  fixed:cue('fixed',19,'只移動終點',['full','shorten','shorten'],[0,2.34,4.34],
    ['剛才是整支箭頭一起移。','這次，只移動終點，','會怎麼樣呢？'],720,900),
  '19':main(19,'固定 A，移動 B',['base','shorten'],['起點 A 固定','觀察箭頭縮短']),
  '20':main(20,'縮短到一半',['half','halfPair','halfLen','halfLen'],
    ['原來的一半','兩個分量減半','長度也減半','長度 2.5'],
    ['先停在一半。','兩個分量都減半，','長度也跟著減半，','變成 2.5。']),
  near:cue('near',20,'換你移動 B',['base','base','base'],[0,1.11,2.9],
    ['換你試試看。','把終點拖到起點，','也可以按下面的「重合」。'],600,430),
  join:task(20,'把 B 拖到 A，或按「重合」','base'),
  '21':main(21,'認識零向量',['base','zeroPair','zeroPair','zeroLen','base'],
    ['兩端重合','兩個分量都是 0','零向量','長度 0','沒有指定方向'],
    ['兩端重合的時候，','兩個分量都是 0。','這是零向量，','長度是 0，','沒有指定方向。']),
  back:cue('back',22,'準備原路折返',['base','full','reverse'],[0,.55,2.65],
    ['很好。','現在讓終點回到原位，','再選回程。'],650,350),
  restoreTip:task(22,'按「回到原位」，讓 B 離開 A','full'),
  goBack:task(22,'選「回程 B 到 A」','reverse'),
  '22':main(22,'反向量',['full','reverse','oppositeSigns','tripLen','reverse'],
    ['從 A 到 B','從 B 回到 A','兩個分量都變號','長度不變','互為反向量']),
  opposite:cue('opposite',23,'想想兩個 0',['base','zeroPair','base'],[0,.63,1.98],
    ['想一想，','零向量的反向量，','會是什麼呢？'],500,1050),
  thinkZero:{kind:'think',beat:23,anchor:variation,label:'想一想',focus:['zeroPair'],instruction:'零向量的反向量是什麼？'},
  '23':main(23,'零向量的反向量',['zeroPair','zeroLen'],['兩個分量都是 0','反向量仍是零向量'],
    ['零向量的兩個分量都是 0，','所以它的反向量還是零向量。']),
  newtrip:cue('newtrip',24,'換一條路',['outbound','outbound'],[0,1.19],['我們換一條路，','試試看。'],730,880),
  '24':main(24,'判斷回程方向',['tripX','tripY','outbound'],['向右 3 格','向下 4 格','回程怎麼走？'],
    ['如果去程往右 3 格、','往下 4 格，','回程呢？']),
  chooseTrip:task(24,'選出回程的位移','outbound'),
  upagain:cue('upagain',24,'再看鉛直方向',['tripY','tripY'],[0,1.74],
    ['去的時候往下走，','回來要往哪裡走呢？'],640,650),
  leftagain:cue('leftagain',24,'再看水平方向',['tripX','tripX'],[0,1.68],
    ['去的時候往右走，','回來還會往右嗎？'],640,650),
  right:cue('right',25,'回程方向正確',['inbound','inbound','inbound'],[0,.56,1.78],
    ['對了！','回來的時候，','兩個方向都要換。'],680,860),
  '25':main(25,'回程的兩個分量',['backX','backY','backX','backY'],
    ['向左 3 格','向上 4 格','水平分量 −3','鉛直分量 4'],
    ['往左 3 格，','往上 4 格。','第一個分量是 −3，','第二個是 4。']),
  practice:cue('practice',26,'從 P 到 Q',['pq','pq'],[0,1.08],['接下來，','換你自己算算看。'],780,900),
  '26':main(26,'練習 1',['pq','ends','pq'],['練習 1','找 P 和 Q','列式求位移，再求長度'],
    ['第 1 題，','先看圖上的兩點。','試著算出位移跟長度。']),
  fill:task(26,'點選數字填入兩列，再核對列式','buildPQ'),
  subtract:cue('subtract',26,'先終點，再起點',['qPoint','pPoint'],[0,1.77],
    ['先放終點的數字，','再減掉起點的數字。'],620,650),
  nice:cue('nice',27,'兩列都算對了',['pq','pq'],[0,.89],
    ['很好。','我們一起核對一下。'],700,820),
  '27':main(27,'核對水平與鉛直分量',['pqX','pqY','pqX','pqY'],
    ['4 − (−1) = 5','−9 − 3 = −12','向右 5 格','向下 12 格'],
    ['4 減負 1 是 5。','負 9 減 3 是負 12。','所以向右 5 格，','向下 12 格。']),
  done:cue('done',27,'接著自己求長度',['pq','pq'],[0,1.65],
    ['試著用這兩個分量，','算出箭頭的長度。'],630,1200),
  end27:{kind:'done',beat:27,anchor:calculation,label:'導讀完成',focus:[],instruction:'從 P 到 Q，位移是 (5, −12)。'},
} satisfies Record<string,GuideStep>;

export const first27={...first18,...thirdSteps};
export type GuideId=keyof typeof first27;
export const allSections:Record<number,GuideId>={...sections,19:'19',21:'21',22:'22',24:'24',26:'26'};
const tripSolved=(s:VectorState)=>s.reached>=stage.practice||s.returnChoice===1;
const nextTurn=(s:VectorState)=>s.swapped?'22':s.scale<1?'restoreTip':'goBack';

export function nextStep(id:GuideId,local:boolean,s:VectorState,exploring:boolean,teacher:boolean,extended:boolean,third:boolean):GuideId|null{
  if(id==='why'&&third&&!local)return 'fixed';
  const trip=teacher||tripSolved(s);
  const calculated=teacher||solved(s.first,pq);
  switch(id){
    case 'fixed':return '19';
    case '19':return '20';
    case '20':return local?null:teacher||s.reached>=stage.returnTrip?'21':'near';
    case 'near':return s.scale===0?'21':'join';
    case '21':return local?null:teacher||s.reached>=stage.reverse?'22':'back';
    case 'back':return nextTurn(s);
    case '22':return local?'23':'opposite';
    case 'opposite':return 'thinkZero';
    case 'thinkZero':return '23';
    case '23':return local?null:'newtrip';
    case 'newtrip':return '24';
    case '24':return local?trip?'25':null:trip?'25':'chooseTrip';
    case 'upagain':case 'leftagain':return trip?'right':'chooseTrip';
    case 'right':return '25';
    case '25':return local?null:'practice';
    case 'practice':return '26';
    case '26':return calculated?'27':local?null:'fill';
    case 'subtract':return calculated?'nice':'fill';
    case 'nice':return '27';
    case '27':return local?null:teacher||s.firstLength?'end27':'done';
    case 'done':return 'end27';
    case 'join':case 'restoreTip':case 'goBack':case 'chooseTrip':case 'fill':case 'end27':return null;
    default:return afterStep(id satisfies PreviousId,local,s,exploring,teacher,extended);
  }
}

export function invitation27(id:GuideId|undefined,s:VectorState){
  if(id==='near'&&s.scale!==0)return 'join';
  if(id==='back'&&!s.swapped)return nextTurn(s);
  if((id==='24'||id==='leftagain'||id==='upagain')&&!tripSolved(s))return 'chooseTrip';
  if((id==='26'||id==='subtract')&&!solved(s.first,pq))return 'fill';
}

// These transitions consume checked work. Moving or removing a number
// card only edits the draft and never triggers a spoken correction.
export function response27(id:GuideId,old:VectorState,s:VectorState):GuideId|null{
  if(id==='join'&&s.scale===0)return '21';
  if((id==='restoreTip'||id==='goBack')&&(old.scale!==s.scale||old.swapped!==s.swapped)){
    const next=nextTurn(s);
    return id===next?null:next;
  }
  if(['24','chooseTrip','upagain','leftagain'].includes(id)&&old.returnChoice!==s.returnChoice&&s.returnChoice!==undefined)
    return s.returnChoice===1?'right':s.returnChoice===0?'upagain':'leftagain';
  if(['26','fill','subtract'].includes(id)&&s.first!==old.first&&s.first.checked.every(Boolean)){
    return pq.every((_,i)=>accepted(s.first,pq,i))?'nice':'subtract';
  }
  return null;
}
