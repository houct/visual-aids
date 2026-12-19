import type { GuideStep } from '../components/guidedReading/useGuidedReading';
import { complete, type VectorState } from './vectorModel';
import { cue, main, origin, task, triangle } from './vectorGuide';
import { following, opening } from './vectorOpeningSteps';

const position=main(10,'位置和走法',['pair','where','walk'],['同樣寫成 (3, 2)','點 T 的位置','從 C 到 D 的位移'],
  ['同樣寫成 3 跟 2，','點告訴你在哪裡，','向量告訴你怎麼走。']);

export const first18={
  ...opening,
  compare:cue('compare',10,'回看圖 1 的兩支箭頭',['where','walk'],[0,2.24],
    ['你看橘色箭頭的終點，','再看看綠色箭頭的走法。'],550,900),
  '10':position,
  // A reader tapping the paragraph may have switched back to the translation exercise.
  terms:{...position,anchor:{scene:'#investigation > p'}},
  change:cue('change',10,'從兩點找出走法',['walk'],[0,3.34],
    ['那，如果只給你起點和終點的坐標，','怎麼知道要往哪裡走呢？'],550,1050),
  find:cue('find',11,'看圖 2 的起點和終點',['from','to'],[0,2.3],
    ['先找左下角的起點，','再找到右上角的終點。'],650,750),
  '11':main(11,'橫坐標的變化',['x','xEnds','subtractX','subtractX','x'],
    ['看圖 2','橫坐標 −2 → 1','1 − (−2)','水平分量 3','向右 3 格'],
    ['看第 2 張圖。','橫坐標從 −2 變成 1。','1 − (−2)，','等於 3，','表示向右 3 格。']),
  '12':main(12,'再看縱坐標',['yEnds','y'],['縱坐標 1 → 5','該怎麼減？'],['縱坐標從 1 變成 5，','該怎麼減呢？']),
  pick:cue('pick',12,'換你算鉛直分量',['chooseY'],[0,.87,2.02],
    ['換你來選。','哪一個算式，','表示往上走呢？'],500,180),
  chooseY:task(12,'選出往上走的算式','chooseY'),
  negative:cue('negative',12,'看看箭頭的方向',['negative','y','yEnds','chooseY'],[0,2.25,3.37,4.78],
    ['你看，算出來是負的，','箭頭就往下了。','我們要往上走，','哪個數要放在前面呢？'],750,520),
  retryY:task(12,'再試一次，從 1 到 5 要怎麼減？','chooseY'),
  good:cue('good',13,'算式正確',['subtractY'],[0,1.14],['對，你有注意到，','要用終點減掉起點。'],700,850),
  fix:cue('fix',13,'方向改對了',['y'],[0,.70],['對了！','這一次，箭頭就往上了。'],720,900),
  '13':main(13,'先水平，再鉛直',['subtractY','y','components'],['5 − 1','向上 4 格','向量 (3, 4)'],
    ['用 5 減 1，','得到 4。','兩個分量依序是 3 跟 4。']),
  route:cue('route',14,'比較兩條路線',['x','y','length','length'],[0,1.56,2.33,4.83],
    ['剛才我們先往右，','再往上。','可是，你看這支藍色的箭頭，','它走的是哪一條路呢？'],650,1000),
  '14':main(14,'沿兩條直角邊走',['route','distance','length'],['先向右，再向上','路程 3 + 4 = 7','位移大小也等於 7 嗎？'],
    ['沿著兩條直角邊走，','一共走了 7 格。','位移的大小也是 7 嗎？']),
  thinkLength:{beat:14,anchor:triangle,kind:'think',label:'想一想',focus:['length'],instruction:'位移的大小也是 7 嗎？'},
  straight:cue('distance',15,'從 A 直達 B',['route','length','length','length'],[0,2.81,4.19,5.46],
    ['7 格，是你走過的路程。','至於位移的大小，','我們要看的是，','起點到終點的直線距離。'],450,650),
  '15':main(15,'看斜邊的長度',['length','squares','squares','lengthValue'],['斜邊 AB','3² + 4²','√(3² + 4²)','位移大小 5'],
    ['看斜邊。','3 的平方，加上 4 的平方，','再開根號，','答案是 5。']),
  rule:cue('rule',15,'把數字換成字母',['components'],[0,2.73,4.07],
    ['如果把坐標換成字母，','算法也一樣。','我們一起來整理。'],770,750),
  '16':main(16,'整理坐標與長度',['diff','diff','norm','norm','norm'],['終點減起點','(r − p, s − q)','兩個分量分別平方','相加後開根號','向量的長度']),
  originIntro:cue('origin',16,'再看一次平移',['diff'],[0,1.88],
    ['最後，我們把這支箭頭，','搬到一個很特別的地方。'],580,900),
  '17':main(17,'把起點移到原點',['east2','down1','zero'],['向右 2 格','向下 1 格','起點在 O (0, 0)'],
    ['把這支箭頭向右移 2 格，','再往下移 1 格。','起點剛好落在原點。']),
  move:cue('move',17,'換你平移箭頭',['originBtn'],[0,1.21,3.81],
    ['換你來試。','請按一下圖下面的按鈕，','把起點移到原點。'],450,200),
  shift:task(17,'按「把 A 移到原點」','originBtn'),
  sameMove:cue('round',18,'比一比平移前後',['zero','zero','zero','invariant'],[0,.81,1.32,2.5],
    ['很好。','你看，','起點換了，','走法還是一樣。'],1050,860),
  '18':main(18,'點 P 的位置向量',['zero','pointP','op'],['從原點 O 出發','終點 P (3, 4)','點 P 的位置向量']),
  why:cue('zero',18,'為什麼兩對數字相同？',['zero','pointP','op'],[0,1.56,3.15],
    ['從原點出發，','橫坐標跟縱坐標，','都是減掉 0。'],500,800),
  finish:cue('finish',18,'回想位置與走法',['pointP','pointP','op'],[0,2.43,4.1],
    ['下次看到一對數字，先想一想，','它說的是位置，','還是走法？'],500,1350),
  end18:{beat:18,kind:'done',anchor:origin,label:'導讀完成',focus:['op'],instruction:'從 O 到 P，位移是 (3, 4)。'},
} satisfies Record<string,GuideStep>;

export type GuideId=keyof typeof first18;

export function afterStep(id:GuideId,local:boolean,s:VectorState,exploring:boolean,teacher:boolean,extended:boolean):GuideId|null{
  switch(id){
    case 'try':return extended&&!exploring?teacher||s.built?'07':'06':'drag';
    case 'sum':return extended&&!local?'compare':following(id,local,s,exploring,teacher);
    case 'compare':return '10';
    case 'terms':return null;
    case '10':return 'change';
    case 'change':return 'find';
    case 'find':return '11';
    case '11':return '12';
    case '12':return local?null:complete(s)||teacher?'13':'pick';
    case 'pick':return 'chooseY';
    case 'negative':return 'retryY';
    case 'good':case 'fix':return '13';
    case '13':return local?null:'route';
    case 'route':return '14';
    case '14':return 'thinkLength';
    case 'thinkLength':return 'straight';
    case 'straight':return '15';
    case '15':return local?null:'rule';
    case 'rule':return '16';
    case '16':return local?null:'originIntro';
    case 'originIntro':return '17';
    case '17':return local?null:teacher||s.shifted?'18':'move';
    case 'move':return s.shifted?'sameMove':'shift';
    case 'sameMove':return '18';
    case '18':return 'why';
    case 'why':return local?null:'finish';
    case 'finish':return 'end18';
    case 'chooseY':case 'retryY':case 'shift':case 'end18':return null;
    default:return following(id,local,s,exploring,teacher);
  }
}

export const sections:Record<number,GuideId>={1:'01',3:'arrive',4:'04',10:'terms',11:'find',13:'13',14:'14',16:'16',17:'17',18:'18'};
