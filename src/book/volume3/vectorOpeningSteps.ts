import type { GuideStep } from '../components/guidedReading/useGuidedReading';
import { ab, c, displacement, stage, target, type VectorState } from './vectorModel';
import { cue, main, plane, street, task } from './vectorGuide';

export const opening={
  '01':main(1,'看路口',['cross','east','north','both'],['同一個起點','向東 3 公里','向北 3 公里','位移相同嗎？'],
    ['從同一個路口出發，','你往東走 3 公里，','我往北走 3 公里。','我們的位移一樣嗎？']),
  think:{beat:1,kind:'think',anchor:street,label:'想一想',instruction:'兩人的位移相同嗎？',focus:['both']},
  '02':main(2,'比較兩條路線',['distance','both','both','both','vector'],['大小相同','方向不同','位移','大小與方向','向量']),
  bridge:cue('bridge',2,'從路口到箭頭',['both'],[0,2.7],['那，方向要怎麼畫出來呢？','我們來看下面這支箭頭。']),
  arrive:cue('arrive',3,'看圖 1 的藍箭頭',['arrow','start','end'],[0,2,3.69],['先看藍色的箭頭。','從左下方的起點，','看到右上方的終點。']),
  '03':main(3,'起點、終點與長度',['start','arrow','size','size'],['從 A 指向 B','有向線段 AB','記號兩側加直線','向量的長度']),
  slide:cue('slide',3,'準備平移',['button'],[0,1.12],['現在，','請你按一下「試試平移」。'],350,200),
  translate:task(3,'按「試試平移」','button'),
  '04':main(4,'看平移前後的箭頭',['arrow','move','green','green'],['看藍箭頭','平移','長度、方向不變','一樣嗎？']),
  '05':main(5,'沿格線數一數',['right','up'],['向右 3 格','向上 2 格'],['我們從起點往右走 3 格，','再往上走 2 格。']),
  try:cue('try',5,'看綠箭頭',['green'],[0,1.03,2.9],['換你試試看。','拖一拖綠色的箭頭，','看看有什麼改變。'],400,180),
  drag:task(5,'移動綠箭頭，再放開','green'),
  same:cue('same',5,'觀察平移後的走法',['green'],[0,1.29,2.3],['你發現了嗎？','不管移到哪裡，','走法都一樣。'],350,1100),
  draw:cue('draw',5,'從 C 畫箭頭',['button'],[0,.82],['接下來，','請按下面的按鈕。'],400,200),
  build:task(5,'按下圖中的作圖按鈕','button'),
  '06':main(6,'從 C 出發',['c'],['準備作圖','換你試試','從 C 出發','D 在哪裡？']),
  place:task(6,'點格點放置終點 D','c'),
  check:task(6,'調整 D，再按「核對箭頭」','button'),
  retry:task(6,'再試一次，移動終點 D','d'),
  turn:cue('turn',6,'比較箭頭的方向',['d'],[0,2.58,3.28],['這兩支箭頭的長度相同。','再看看，','它們指的方向一樣嗎？'],800),
  xok:cue('xok',6,'往右的格數正確',['d','c'],[0,1.53,2.26],['向右的格數對了。','再看看，','往上要走幾格呢？'],800),
  count:cue('count',6,'從 C 再數一次',['c'],[0,.87,2.54],['沒關係，','我們從綠色的起點，','再數一次看看。'],800),
  yes:cue('yes',7,'終點正確',['d'],[0],['對，就是這裡！'],800,980),
  ok:cue('ok',7,'這次畫對了',['d'],[0,.56],['對了！','你把方向跟長度都畫對了。'],800,980),
  '07':main(7,'核對終點 D',['c','upD','d','d'],['向右 3 格','向上 2 格','橫坐標 4','縱坐標 1'],
    ['從綠點往右 3 格，','再往上 2 格。','終點的橫坐標是 4，','縱坐標是 1。']),
  ask:cue('ask',7,'想想怎麼比較',['d'],[0,1.32],['我們怎麼知道，','這兩個向量真的相等呢？'],450,1150),
  '08':main(8,'對齊兩個起點',['align','d','d','d','d'],['對齊起點','看 D','終點重合','長度、方向相同','向量相等']),
  '09':main(9,'比較綠箭頭與橘箭頭',['swap','swap','swap','swap','swap'],['3 和 2 對調','對齊起點','長度相同','方向不同','向量不相等'],
    ['如果把 3 跟 2 對調呢？','把起點對齊。','兩支箭頭一樣長，','方向卻不同，','所以向量不相等。']),
  sum:cue('sum',9,'向量相等的條件',['swap'],[0,.75,2.35,3.56],['記得喔，','兩個向量要相等，','長度跟方向','都要相同。'],550,1200),
  end:{beat:9,kind:'done',anchor:plane,label:'導讀完成',instruction:'向量相等，長度和方向都要相同。',focus:['swap']},
} satisfies Record<string,GuideStep>;
export type StepId=keyof typeof opening;

export function feedback(s:VectorState,corrected:boolean):StepId{
  if(s.built)return corrected?'ok':'yes';
  if(s.d){
    const v=displacement(c,s.d);
    if(Math.hypot(...v)===Math.hypot(...ab))return 'turn';
    if(s.d[0]===target[0])return 'xok';
  }
  return 'count';
}

export function following(id:StepId,local:boolean,s:VectorState,exploring:boolean,teacher:boolean):StepId|null{
  const solved=teacher||s.built;
  switch(id){
    case '01':return 'think';
    case 'think':return '02';
    case '02':return local?null:'bridge';
    case 'bridge':return 'arrive';
    case 'arrive':return '03';
    case '03':return local?null:teacher||s.reached>=stage.compare?'04':'slide';
    case 'slide':return s.reached>=stage.compare?'04':'translate';
    case '04':return '05';
    case '05':
      if(local)return solved&&!exploring?'07':null;
      if(exploring)return 'try';
      return solved?'07':'06';
    case 'try':return 'drag';
    case 'same':return 'draw';
    case 'draw':return exploring?'build':solved?'07':'06';
    case '06':return s.compared?'retry':s.d?'check':'place';
    case 'turn':case 'count':case 'xok':return 'retry';
    case 'yes':case 'ok':return '07';
    case '07':return 'ask';
    case 'ask':return '08';
    case '08':return '09';
    case '09':return 'sum';
    case 'sum':return local?null:'end';
    default:return null;
  }
}
