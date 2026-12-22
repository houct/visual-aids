import type {Speech} from '../components/guidedReading/useGuidedReading';

// A scene is a reading position, not a slide. Several recordings can share
// its frame. Only the marked drawing or line changes while the voice plays.
type Cue=[time:number,focus:string,caption:string];
const scene=(scene:string,first?:string,last?:string)=>({scene,first,last});
const line=(id:string)=>'[data-line="'+id+'"]';
function clip(id:string,anchor:Speech['anchor'],cues:Cue[],rest=730,file='rehearsal/'+id){
  const speech:Speech={
    kind:'speech',beat:0,label:'',anchor,rest,
    url:import.meta.env.BASE_URL+'audio/vector-basics/f1/'+file+'.mp3',
    focus:cues.map(c=>c[1]),at:cues.map(c=>c[0]),lines:cues.map(c=>c[2]),
  };
  return {id,speech};
}
const intro=scene('.vb-directions','.vb-quotes');
const stage=scene('.vb-stage .vb-pair','.vb-rehearsal:last-child');
const paper=scene('#displacement','.vb-paper');
const change=scene('#investigation','figure');
const rules=scene('#rules','[data-say="whyminus"]','[data-say="eq"]');
const position=scene('#position','figure');
const route=scene('#distance .vb-row','figure');
const ex1=scene('#apply','.worked-figure');
const worked=scene('#apply .worked-solution',line('sign'),line('exLength'));
const trip=scene('#special','figure');
const zero=scene('.vb-zero');
const ex2=scene('#backdrop .worked-example','.worked-figure');
const known=scene('#backdrop .worked-solution',line('carry'),line('setCD'));
const find=scene('#backdrop .worked-solution '+line('solve'));
const sections=[
  {title:'兩次彩排',clips:[
    clip('card',intro,[[0,'card','校慶彩排的時候，兩位燈光師'],[2.67,'card','各拿到一張紙條。'],[4.16,'card','上面都寫著 (3, 2)。']]),
    clip('readA',intro,[[0,'readA','甲說，我要把光點照在 (3, 2) 這個位置。']]),
    clip('readB',intro,[[0,'readB','乙說，我要讓光點從現在的位置，'],[3.22,'readB','往右移 3 格，再往上移 2 格。']]),
    clip('first',scene('.vb-stage','.vb-rehearsal:first-child'),[[0,'together','第一次，兩個光點都從原點出發。'],[3.94,'atP','結果，剛好疊在一起。']]),
    clip('second',stage,[[0,'changeStart','第二次，我們只換個起點。'],[2.32,'source','你猜，兩個光點還會疊在一起嗎？']],2250),
    clip('split',stage,[[0,'split','這一次，甲還是照在原來的地方，'],[3.07,'moved','乙的光點卻落在右下方。']]),
    clip('far',stage,[[0,'compare','哪一個光點離出發的地方比較遠呢？']],2300),
    clip('legs',stage,[[0,'legs','看一下虛線。'],[1.31,'legs','這兩個直角三角形，'],[3.43,'legs','兩股的長度都是 2 格跟 3 格。']]),
    clip('bearing',stage,[[0,'compare','所以，兩支箭頭一樣長。'],[2.2,'fixed','不過，一支比較陡，'],[4.01,'moved','一支比較平，方向就不同了。']]),
    clip('vector',scene('.vb-meaning','[data-say="vector"]'),[[0,'vector','位置的改變，叫做位移。'],[1.9,'vector','像位移這樣，有大小，也有方向的量，'],[5.96,'quantity','我們叫它向量。']],1250),
  ]},
  {title:'平移與相等向量',clips:[
    clip('only',paper,[[0,'bothArrows','換個方式來看。這一次，我們只看乙，'],[3.25,'bothArrows','比較他前後兩次的位移。']]),
    clip('notation',paper,[[0,'op','從起點指向終點，'],[2.13,'firstP','畫出有向線段。'],[3.73,'size','記號兩旁加上直線，'],[5.71,'size','就表示向量的長度。']],800,'03'),
    clip('paper',paper,[[0,'op','想像在透明紙上，描下這支藍色的箭頭。'],[4.01,'slide','紙不要轉，把它往右移 1 格，再往下移 1 格。']]),
    clip('tips',paper,[[0,'trailO','注意看，箭尾對準新的起點，'],[2.33,'trailP','箭尖也剛好落在新的終點。']]),
    clip('trails',paper,[[0,'tips','再看看兩條虛線。'],[1.55,'trails','箭尾往哪裡移，箭尖就跟著往哪裡移。']]),
    clip('sum',paper,[[0,'bothArrows','記得喔，兩個向量要相等，'],[2.35,'bothArrows','長度跟方向都要相同。']],1100,'first9/sum'),
    clip('invite',paper,[[0,'sq','想自己試試看嗎？'],[1.5,'sq','你可以拖動這支箭頭。'],[4.47,'sq','想繼續聽，就讓它接著播。']],3200),
  ]},
  {title:'從兩點求向量',clips:[
    clip('part',change,[[0,'diffSQ','如果手邊沒有圖，只知道兩個點的坐標，'],[3.91,'diffSQ','怎麼說明這支箭頭呢？']],1400),
    clip('horiz',change,[[0,'diffX','先看水平方向。從 1 變成 4，增加了多少？'],[3.7,'horizontal','4 − 1 = 3，也就是向右 3 格。']]),
    clip('vert',change,[[0,'vertical','再看縱坐標。從 −1 變成 1。'],[3.31,'diffY','從 −1 走到 0，再從 0 走到 1，'],[6.58,'vertical','總共往上 2 格。']]),
    clip('write',change,[[0,'horizontal','所以，水平分量是 3，'],[2.56,'vertical','鉛直分量是 2。'],[4.16,'diffSQ','依序寫下來，就記下了這次的位移。']]),
    clip('whyminus',rules,[[0,'whyminus','為什麼要用終點減起點？'],[2.25,'whyminus','想想看，原來的數加上改變的量，'],[5.69,'whyminus','就會得到新的數。']]),
    clip('eq',rules,[[0,'eq','所以，用新的坐標減掉原來的坐標，'],[3.1,'eq','就知道改變了多少。'],[5.06,'eq','兩個分量都這樣算。']]),
    clip('both',scene('#rules [data-say="both"]'),[[0,'both','要判斷兩個向量相不相等，'],[2.48,'both','只要比一比，兩個分量是不是分別相同。']],1300),
  ]},
  {title:'位置向量',clips:[
    clip('origin',position,[[0,'posSQ','還記得第一次彩排嗎？'],[2.18,'toOrigin','把這支箭頭移到從原點出發。']]),
    clip('pos',position,[[0,'posOP','從原點指向一個點的向量，'],[2.38,'posOP','叫做這個點的位置向量。']]),
    clip('zeroCoords',position,[[0,'zeroCoords','從原點出發，'],[1.56,'zeroCoords','橫坐標跟縱坐標都是減掉 0。']],950,'next9/zero'),
    clip('coincide',position,[[0,'posOP','原來，甲指定的是終點，'],[2.64,'posSQ','乙指定的是位移。'],[4.49,'posEqual','從原點出發，兩個光點才會剛好重合。']],1350),
  ]},
  {title:'路程與向量的長度',clips:[
    clip('path',route,[[0,'directPath','這次，我們把終點再往上移 2 格。'],[3.93,'route','從同一個起點出發，沿著格線走，要走幾格呢？']],1800),
    clip('seven',route,[[0,'walkX','往右 3 格，'],[1.18,'walkY','再往上 4 格。'],[2.53,'route','3 + 4，路程是 7 格。']]),
    clip('samepath',route,[[0,'direct','如果改走直線呢？'],[1.93,'directPath','走的路不一樣，起點跟終點卻都沒變。'],[5.56,'directPath','所以，位移相同。']]),
    clip('distance',route,[[0,'route','7 格，是你走過的路程。'],[2.81,'directPath','至於位移的大小，我們要看的是，'],[5.46,'directPath','起點到終點的直線距離。']],830,'next9/distance'),
    clip('hypot',route,[[0,'directPath','看斜邊。'],[1.29,'route','3 的平方，加上 4 的平方，'],[3.84,'routeLength','再開根號，答案是 5。']],1080,'15'),
    clip('abs',scene('.vb-length'),[[0,'abs','這裡要留意，分量可以是負的。'],[2.7,'abs','可是三角形的邊長，要取分量的絕對值。']],1300),
  ]},
  {title:'例題 1　由兩點求向量與長度',clips:[
    clip('left',ex1,[[0,'problem','來看例題 1，保留原來的起點，'],[2.91,'exT','把終點換到左上方。']]),
    clip('sign',ex1,[[0,'sign','先看方向。'],[0.95,'exX','往左走，第一個分量是負的。'],[3.62,'exY','往上走，第二個分量是正的。']]),
    clip('xneg',worked,[[0,'exX','先看水平方向。從 1 變成 −2。'],[3.68,'exX','−2 − 1 = −3。']]),
    clip('ypos',worked,[[0,'exY','縱坐標從 −1 變成 3。'],[2.65,'exY','3 − (−1)，就是 3 + 1，'],[5.06,'exPair','等於 4。']]),
    clip('norm',worked,[[0,'squares','接著求長度。'],[1.06,'squares','把 −3 跟 4 分別平方，'],[2.97,'squares','加起來，再開根號。']],690,'example1/norm'),
    clip('length',worked,[[0,'exLength','√25 = 5。'],[2.51,'exLength','這就是這支箭頭的長度。']],930,'example1/end'),
    clip('newpoint',scene('#apply '+line('newpoint')),[[0,'newpoint','把這支箭頭平移到從原點出發。'],[3.46,'newpoint','往左 3 格，往上 4 格，'],[6.74,'newpoint','就是新的終點。']]),
    clip('mirror',scene('#apply '+line('exMirror')),[[0,'exMirror','如果漏寫負號，箭頭就會指向右邊。'],[3.75,'exMirror','你看，長度還是 5 格，所以還要檢查方向。']],1300),
    clip('practice',scene('#practice-1','p'),[[0,'practice','接下來這一題，你可以先自己算，'],[2.45,'practice','也可以繼續聽，等一下再回來練習。']],3200),
  ]},
  {title:'反向量與零向量',clips:[
    clip('out',trip,[[0,'swap','現在我們把這條路倒過來走。'],[2.31,'out','去程是往左 3 格，往上 4 格。']]),
    clip('back',trip,[[0,'back','回程就要往右 3 格，往下 4 格。'],[3.2,'swap','長度相同，方向相反，'],[5.76,'swap','這兩個向量互為反向量。']]),
    clip('swap',trip,[[0,'swap','起點跟終點一交換，'],[2.2,'swap','兩個分量的正負號就都反過來了。']]),
    clip('trip',trip,[[0,'trip','如果沿著直線走一趟來回，'],[2.27,'trip','去程 5 格，回程 5 格。'],[4.26,'home','走了 10 格，全程的位移呢？']],2200),
    clip('zero',zero,[[0,'home','終點就是起點。'],[1.72,'zero','兩個分量都是 0，我們叫它零向量。']]),
    clip('still',zero,[[0,'still','零向量的長度是 0，不規定方向。'],[3.1,'still','位移是 0，並不代表一路上都沒動喔。']],1400),
  ]},
  {title:'例題 2　平移一支箭頭',clips:[
    clip('unknown',scene('#backdrop','p'),[[0,'unknown','來看例題 2。這次只知道一個端點，'],[3.56,'unknown','還能把整支箭頭畫出來嗎？']],1450),
    clip('equal',ex2,[[0,'carry','先看圖，把藍色箭頭整支平移。'],[3.14,'relation','平移前後，這兩個向量有什麼關係？']],2200),
    clip('relation',known,[[0,'relation','平移前後，長度跟方向都沒變。'],[3.48,'relation','所以，這兩個向量相等。']]),
    clip('calc',known,[[0,'setAB','先求藍色箭頭的兩個分量。'],[2.49,'setAB','3 − (−2) = 5。'],[4.67,'setAB','−2 − 1 = −3。']]),
    clip('set',known,[[0,'set','把終點的兩個坐標先用字母表示。'],[4.16,'setCD','再用終點的坐標減掉起點的坐標。']]),
    clip('solveX',find,[[0,'solveX','先比水平方向。'],[1.6,'solveX','x + 4 = 5。'],[4.44,'solveX','所以 x = 1。']]),
    clip('solveY',find,[[0,'solveY','再看鉛直方向。'],[1.6,'solveY','y + 1 = −3。'],[4.12,'pointD','所以 y = −4。']]),
    clip('check',scene('#backdrop '+line('check')),[[0,'check','我們從新的起點走走看。'],[1.8,'checkX','往右 5 格，'],[3.16,'checkY','再往下 3 格，'],[4.53,'check','剛好走到剛才算出來的終點。']]),
    clip('inverse',scene('.vb-inverse'),[[0,'inverse','如果題目給的是終點呢？'],[2.25,'inverse','把箭頭反過來，從終點往左 5 格，'],[5.82,'inverse','再往上 3 格，就找回起點了。']],1250),
    clip('end',scene('#practice-2','p'),[[0,'end','剩下兩題，留給你自己試試看。'],[2.68,'end','先想一想，哪兩個向量相等，再動筆算。']],1600),
  ]},
];

// Short captions follow the idea on screen. Do not give away the answer
// while an invitation to predict is still being spoken.
const points:Record<string,string>={
  card:'兩張紙條都寫著 (3, 2)', readA:'甲指定光點的位置', readB:'乙指定光點要移動多少',
  first:'從 O 出發，兩人都到 P',second:'換成從 S 出發，還會重合嗎？',split:'甲到 P，乙到 Q',
  far:'哪個光點離 S 較遠？',legs:'比較虛線圈出的兩股',bearing:'等長，方向不同',vector:'位移有大小，也有方向',
  only:'只看乙的兩次位移',notation:'箭頭表示方向，線段長表示大小',paper:'整張紙向右 1 格、向下 1 格',
  tips:'箭尾對準 S，箭尖對準 Q',trails:'箭尾和箭尖的位移相同',sum:'非零向量等長又同向',invite:'拖動綠箭頭就會暫停',
  part:'怎麼用兩個數記下位移？',horiz:'橫坐標從 1 到 4',vert:'縱坐標從 −1 到 1',write:'先水平，再鉛直',
  whyminus:'原來的坐標 ＋ 改變量 ＝ 新的坐標',eq:'終點坐標 − 始點坐標',both:'分量分別相等，向量就相等',
  origin:'把始點平移到原點',pos:'從 O 指向 P 的位置向量',zeroCoords:'兩個坐標都減去 0',coincide:'指定終點和指定位移有何不同？',
  path:'沿格線要走幾格？',seven:'沿格線走了 7 格',samepath:'路不同，位移相同',distance:'位移的大小看直線距離',
  hypot:'用畢氏定理求斜邊長',abs:'兩股長取分量的絕對值',left:'從 S 指向左上方的 T',sign:'先看方向，預測正負號',
  xneg:'水平分量為 −2 − 1',ypos:'鉛直分量為 3 − (−1)',norm:'兩個分量平方和再開根號',length:'√25 = 5',
  newpoint:'從原點出發，向左 3 格、向上 4 格',mirror:'只看長度，能發現負號漏了嗎？',practice:'可以先動筆，也可以稍後再練',
  out:'去程從 S 到 T',back:'回程從 T 到 S',swap:'交換兩端，兩個分量都變號',trip:'來回走了 10 格，位移是多少？',
  zero:'始點和終點重合',still:'位移為零，途中仍可能移動',unknown:'已知一端和位移，求另一端',equal:'平移前後，兩個向量有什麼關係？',
  relation:'由 A 到 B 與由 C 到 D 的位移相同',calc:'先求從 A 到 B 的兩個分量',set:'設 D = (x, y)，用終點減始點',
  solveX:'比較水平分量',solveY:'比較鉛直分量',check:'從 C 向右 5 格、向下 3 格',inverse:'從終點沿反向量找回始點',
  end:'先想哪兩個向量相等，再列式',
};

export const vectorSections=sections.map(({title,clips},i)=>({from:i+1,title,start:clips[0].id}));
export const fullGuide:Record<string,Speech>={};
const order:string[]=[];
sections.forEach(({title,clips},i)=>{
  for(const {id,speech} of clips){
    fullGuide[id]={...speech,beat:i+1,label:title,keyPoints:speech.lines.map(()=>points[id])};
    order.push(id);
  }
});
export function advanceGuide(id:string,local:boolean){
  const next=order[order.indexOf(id)+1];
  if(!next||local&&(fullGuide[next].beat!==fullGuide[id].beat||['invite','practice','end'].includes(next)))return null;
  return next;
}
