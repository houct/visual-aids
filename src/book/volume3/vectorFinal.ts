import { cue, main, task, lengthPQ, lengthCD, buildAB, recap } from './vectorGuide';
import { first27, nextStep, allSections, type GuideId as EarlierId } from './vectorThird';
import { solved, transfer, type VectorState } from './vectorModel';
import type { GuideStep } from '../components/guidedReading/useGuidedReading';

// Each answer has its own audio boundary. A local listen ends at the first
// unsolved question, while a continuous visit waits for a checked response.
const endSteps={
  askPQ:{...first27.done,beat:28,label:'試算長度',anchor:lengthPQ,focus:['legPQ','lenPQ']},
  pickPQ:task(28,'選出求向量長度的算式','lenPQ'),
  rootHint:cue('rootHint',28,'還差一步',['legPQ','lenPQ','lenPQ'],[0,3.16,4.07],
    ['這個算式算出的是長度的平方。','再想想，','還少哪一步？'],660,720),
  diagonal:cue('diagonal',28,'比較路程與長度',['legPQ','lenPQ'],[0,.87],['想想看，','我們要量的是哪一條邊呢？'],650,780),
  squareOK:cue('squareOK',28,'認出直角三角形',['lenPQ','legPQ'],[0,.76],['對了。','這裡用到的，就是畢氏定理。'],730,830),
  '28':main(28,'從分量求長度',['legPQ','lenPQ','lenPQ'],['5² 和 (−12)²','平方和開根號','長度 13'],
    ['把 5 跟 −12 分別平方，','相加再開根號，','長度是 13。']),
  sameSize:cue('sameSize',29,'比較四支箭頭',['four','four','four','four'],[0,.93,2.43,3.55],
    ['接下來，','看看這 4 支箭頭。','它們一樣長，','方向也一樣嗎？'],820,1000),
  '29':main(29,'找出相等向量',['four','aimX','aimY'],['練習 2','向右 2 格','向上 1 格'],
    ['第 2 題，','哪幾支箭頭都向右 2 格、','向上 1 格？']),
  chooseArrows:task(29,'選出所有符合的箭頭，再核對','four'),
  checkWay:cue('checkWay',29,'再比較方向',['card2','aimX','card2'],[0,1.64,2.55],
    ['再看一下箭頭的方向。','是往右，','還是往左呢？'],600,650),
  checkOrder:cue('checkOrder',29,'再比較分量',['aimX','aimY'],[0,2.16],['先數往右幾格，','再數往上幾格。'],630,660),
  oneMore:cue('oneMore',29,'繼續找',['four','four','four'],[0,1.7,2.58],
    ['這支選對了。','還有一支，','找找看。'],650,670),
  both:cue('both',30,'找到相同的位移',['matched','matched','matched'],[0,.71,2.28],
    ['很好！','雖然起點不同，','走法卻一樣。'],760,850),
  '30':main(30,'等長就相等嗎？',['matched','card1','card2'],['甲和丁相等','乙的分量對調','丙的方向相反']),
  '31a':main(31,'從 A 到 B',['abFinal','abFinal'],['練習 3','看藍色箭頭'],undefined,'31a'),
  buildInvite:cue('build',31,'列出兩個分量',['pointB','abFinal'],[0,2.25],
    ['先用終點減掉起點。','換你把兩個分量算出來。'],350,540),
  buildLast:task(31,'用 B 減 A，填入兩列再核對','abFinal'),
  swapLast:{...first27.subtract,beat:31,anchor:buildAB,focus:['pointB','pointA']},
  '31b':main(31,'核對 A 到 B 的位移',['lastX','lastY'],['向左 3 格','向上 4 格'],
    ['橫坐標減少 3，','縱坐標增加 4。'],'31b'),
  '32':main(32,'從 C 出發',['startC','startC'],['起點 C (2, −1)','終點在哪裡？']),
  locate:cue('locate',32,'找終點 D',['startC','setD'],[0,2.1],['請在圖上點出終點，','再按核對。'],540,420),
  placeLast:task(32,'從 C 出發，點格點放置 D，再核對','setD'),
  moveAgain:cue('moveAgain',32,'先找綠色起點',['startC','refX','refY'],[0,1.66,2.67],
    ['從綠色的點出發。','先往左，','再往上。'],670,720),
  landed:cue('landed',33,'位置正確',['endD','cdFinal','cdFinal'],[0,.93,2.25],
    ['找到了！','我們一起看看，','你是怎麼走的。'],790,810),
  '33a':main(33,'從起點找終點',['destX','destX','destY','destY'],['2 − 3','橫坐標 −1','−1 + 4','縱坐標 3'],
    ['從 2 往左 3 格，','到 −1。','從 −1 往上 4 格，','到 3。'],'33a'),
  askCD:{...first27.done,beat:33,anchor:lengthCD,focus:['legCD','lenCD']},
  pickCD:{...task(33,'選出向量 CD 長度的算式','lenCD'),anchor:lengthCD},
  distAgain:{...cue('diagonal',33,'確認兩個端點',['legCD','lenCD'],[0,.87],
    ['想想看，','我們要量的是哪一條邊呢？'],650,780),anchor:lengthCD},
  lengthOK:{...cue('lengthOK',33,'長度不變',['lenCD','legCD','lenCD'],[0,.59,1.28],
    ['對了。','平移以後，','長度也不會改變。'],720,720),anchor:lengthCD},
  '33b':{...main(33,'驗算長度',['lenCD'],['長度 5'],['位移的大小是 5。'],'33b'),anchor:lengthCD},
  '34':main(34,'平移後驗算',['compareCD','diffCD','diffCD','compareCD','compareCD'],
    ['驗算','D 減 C','(−3, 4)','平移 AB','兩支箭頭重合'],
    ['我們再驗算一次。','用終點減去綠色起點，','得到 −3 跟 4。','兩支箭頭平移後，','剛好重合。']),
  recall:cue('recall',35,'整理三題的做法',['','', ''],[0,.58,2.38],
    ['這 3 題，','剛好用到 3 個方法。','我們來整理一下。'],840,850),
  '35':main(35,'本課重點整理',['','diffCD','sumCD','compareCD','compareCD'],
    ['看起點與終點','終點減起點','起點加位移','比較分量','兩個分量分別相同']),
  goodbye:cue('goodbye',35,'回想箭頭的走法',['','sumCD','sumCD',''],[0,1.12,2.66,3.85],
    ['下次看到箭頭，','先看看從哪裡出發，','又往哪裡走。','今天就到這裡。'],950,950),
  end35:{kind:'done',beat:35,label:'導讀完成',anchor:recap,focus:[],instruction:'本課已聽完，可回看圖和算式。'},
} satisfies Record<string,GuideStep>;

export const fullGuide={...first27,...endSteps};
type FinalId=keyof typeof endSteps;
export type GuideId=keyof typeof fullGuide;
export const finalSections:Record<number,GuideId>={...allSections,29:'29',31:'31a',35:'35'};
export const isEarlier=(id:GuideId):id is EarlierId=>id in first27;

export function advanceGuide(id:GuideId,local:boolean,s:VectorState,exploring:boolean,teacher:boolean,extended:boolean,third:boolean,full:boolean):GuideId|null{
  if(full&&id==='27')return teacher||s.firstLength?'28':local?null:'askPQ';
  if(isEarlier(id))return nextStep(id,local,s,exploring,teacher,extended,third);
  const match=teacher||s.identified,ab=teacher||solved(s.last,transfer),placed=teacher||s.placed;
  switch(id){
    case 'askPQ':case 'rootHint':case 'diagonal':return s.firstLength?'squareOK':'pickPQ';
    case 'squareOK':return '28';
    case '28':return local?null:'sameSize';
    case 'sameSize':return '29';
    case '29':return match?'30':local?null:'chooseArrows';
    case 'checkWay':case 'checkOrder':case 'oneMore':return match?'both':'chooseArrows';
    case 'both':return '30';
    case '30':return local?null:'31a';
    case '31a':return ab?'31b':local?null:'buildInvite';
    case 'buildInvite':case 'swapLast':return ab?'31b':'buildLast';
    case '31b':return '32';
    case '32':return placed?'33a':local?null:'locate';
    case 'locate':case 'moveAgain':return placed?'landed':'placeLast';
    case 'landed':return '33a';
    case '33a':return teacher||s.lastLength?'33b':local?null:'askCD';
    case 'askCD':case 'distAgain':return s.lastLength?'lengthOK':'pickCD';
    case 'lengthOK':return '33b';
    case '33b':return '34';
    case '34':return local?null:'recall';
    case 'recall':return '35';
    case '35':return local?null:'goodbye';
    case 'goodbye':return 'end35';
    case 'end35':case 'pickPQ':case 'chooseArrows':case 'buildLast':case 'placeLast':case 'pickCD':return null;
  }
}

const invitations={
  askPQ:'pickPQ',rootHint:'pickPQ',diagonal:'pickPQ',
  '29':'chooseArrows',checkWay:'chooseArrows',checkOrder:'chooseArrows',oneMore:'chooseArrows',
  '31a':'buildLast',buildInvite:'buildLast',swapLast:'buildLast',
  '32':'placeLast',locate:'placeLast',moveAgain:'placeLast',
  askCD:'pickCD',distAgain:'pickCD',
} as const;
export type FinalTask=typeof invitations[keyof typeof invitations];
export type Report=(task:FinalTask,reply?:FinalId)=>void;
export const invited=(id:GuideId|undefined):FinalTask|undefined=>
  id&&id in invitations?invitations[id as keyof typeof invitations]:undefined;
