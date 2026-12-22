import type { lessonProgress } from '../progress';
import type { NumericWork } from '../components/NumericCheck';

export type Point = [number, number];
export const plus = ([x,y]:Point,[u,v]:Point):Point => [x+u,y+v];
export const displacement = ([x,y]:Point,[u,v]:Point):Point => [u-x,v-y];
export const equal = (a:Point,b:Point) => a[0]===b[0] && a[1]===b[1];
export const signed = (n:number) => String(n).replace('-', '−');
export const operand=(n:number)=>n<0?'('+n+')':String(n);
export const squares=([x,y]:Point)=>operand(x)+'^2+'+operand(y)+'^2';
export const lengthFormula=(p:Point)=>'\\sqrt{'+squares(p)+'}';
export const pair = (p:Point) => '('+p.map(signed).join(', ')+')';

export const a:Point=[-3,0], b:Point=[0,2], c:Point=[1,-1];
export const ab=displacement(a,b);
export const target=plus(c,ab);
// Each row holds the starting and ending coordinate along one axis.
export const vertical:Point[]=[[1,5]];
export const pq:Point[]=[[-1,4],[3,-9]];
export const setA:Point=[-2,1], setB:Point=[3,-2], setC:Point=[-4,-1];
export const setD=plus(setC,displacement(setA,setB));
export const e:Point=[2,-3], f:Point=[-1,1], h:Point=[4,2];
export const startG=plus(h,displacement(f,e));
export const cornerA:Point=[1,4], cornerB:Point=[-3,2], cornerC:Point=[-1,-3];
export const endD=plus(cornerA,displacement(cornerB,cornerC));
export const components=([[x,u],[y,v]]:Point[]):Point=>[u-x,v-y];
export const coords=([x,y]:Point)=>'('+x+','+y+')';

export function compare(d:Point) {
  const v=displacement(c,d);
  if(equal(v,ab))return '起點對齊，終點也重合。兩支箭頭都向右 3 格、向上 2 格。';
  if(equal(c,d))return '現在起點和終點重合了。從 C 出發，先沿水平方向數格子。';
  if(equal(d,ab))return '兩支箭頭一樣長，方向卻不同。從 C 到 D，向右、向上各幾格？';
  if(equal(plus(ab,v),[0,0]))return '兩支箭頭正好反向。請從 C 按照 A 到 B 的方向再走一次。';
  if(v[0]===ab[0])return '向右 3 格，這一步對了。保留 D 的橫坐標，從 C 的高度往上數。';
  if(v[1]===ab[1])return '向上 2 格，這一步對了。保留 D 的縱坐標，再看從 C 要往右走幾格。';
  if(Math.hypot(...v)===Math.hypot(...ab))return '長度相同，但箭頭指向不同。比較水平與鉛直方向各走了幾格。';
  return '起點對齊了，終點沒重合。比較兩支箭頭向右、向上各幾格。';
}

export const vectorBasics={
  prior:'3-1.1',
  practice:[
    {question:'由 $A=(-1,3)$ 到 $B=(4,-9)$，求 $\\overrightharpoon{AB}$ 和它的長度。若把起點移到原點，求新終點 $W$。',answers:[...components(pq),Math.hypot(...components(pq)),...components(pq)]},
    {question:'平移使 $E='+coords(e)+'$ 移到 $F='+coords(f)+'$，同時 $G$ 移到 $H='+coords(h)+'$。求 $G$ 的坐標。',answers:startG},
    {question:'平行四邊形 $ABCD$ 的頂點依序為 $A='+coords(cornerA)+'$、$B='+coords(cornerB)+'$、$C='+coords(cornerC)+'$、$D$。求 $D$ 的坐標。',answers:endD},
  ],
};

// Store tile positions so picking either copy of 1 greys out that exact tile.
// Grade the values, since equal coordinates can be exchanged.
export const bankFor=(terms:Point[])=>[...terms.map(t=>t[0]),...terms.map(t=>t[1])];
export type Draft={ cards:(number|null)[][]; checked:boolean[] };
export const blank=(terms:Point[]):Draft=>({
  cards:terms.map(()=>[null,null]),checked:terms.map(()=>false),
});
export function rowValues(work:Draft,terms:Point[],i:number){
  const bank=bankFor(terms);
  return work.cards[i].map(card=>card===null?null:bank[card]);
}
export function accepted(work:Draft,terms:Point[],i:number){
  const [end,start]=rowValues(work,terms,i);
  return work.checked[i] && end===terms[i][1] && start===terms[i][0];
}
export const solved=(work:Draft,terms:Point[])=>terms.every((_,i)=>accepted(work,terms,i));

export const worked=(terms:Point[]):Draft=>({
  cards:terms.map((_,i)=>[terms.length+i,i]),checked:terms.map(()=>true),
});

// A tile is identified by its original place in the bank. A null destination
// returns it to the bank. Only rows touched by a move lose their feedback.
export function moveCard(work:Draft,terms:Point[],card:number,destination:number|null):Draft {
  const cells=work.cards.flat();
  const source=cells.indexOf(card);
  const locked=(slot:number)=>accepted(work,terms,Math.floor(slot/2));
  if(card<0||card>=cells.length||source===destination||(source>=0&&locked(source)))return work;
  if(destination!==null&&(destination<0||destination>=cells.length||locked(destination)))return work;
  if(source<0&&destination===null)return work;
  if(source>=0)cells[source]=destination===null?null:cells[destination];
  if(destination!==null)cells[destination]=card;
  return {
    cards:terms.map((_,i)=>cells.slice(2*i,2*i+2)),
    checked:work.checked.map((flag,i)=>flag&&i!==Math.floor(source/2)&&
      (destination===null||i!==Math.floor(destination/2))),
  };
}

// Older saves recorded a single high-water mark. Free reading can visit the figures in any order.
export const stage={intro:0,compare:1,length:2,origin:3,position:4,zero:5,returnTrip:6,reverse:7,practice:8};
export type VectorState={
  version:7;
  firstWork:NumericWork;
  tracing:Point;
  explored:boolean;
  reached:number;
  milestones:number[];
  shifted:boolean;
  offset:Point;
  building:boolean;
  d:Point|null;
  compared:boolean;
  built:boolean;
  example:Draft|null;
  scale:number;
  swapped:boolean;
  first:Draft;
  firstLength:boolean;
  startWork:NumericWork;
  transferWork:NumericWork;
  priorTransfer?:NumericWork;
  legacy:number;
  floor:number;
  legacyFinished:boolean;
};
const blankPoint=():NumericWork=>({values:['',''],correct:[false,false]});
export const fresh:VectorState={
  version:7,tracing:[1,-1],explored:false,firstWork:{values:['','','','',''],correct:Array(5).fill(false)},milestones:[],reached:stage.intro,shifted:false,offset:[-1,-2],building:false,d:null,compared:false,built:false,
  example:null,scale:1,swapped:false,first:blank(pq),firstLength:false,
  startWork:blankPoint(),transferWork:blankPoint(),
  legacy:0,floor:0,legacyFinished:false,
};
type OldState=Partial<Omit<VectorState,'version'>>&{
  last?:Draft; endpoint?:Point|null; endpointDraft?:[string,string]; placed?:boolean; lastLength?:boolean;
  version?:1|2|3|4|5|6; identified?:boolean; selected?:number[]; prediction?:string; observed?:boolean; reasoned?:boolean; worked?:number;
  attempts?:number[]; finished?:boolean; count?:number; rows?:number[][]; checked?:boolean[];
};
export const complete=(s:VectorState)=>!!s.example && solved(s.example,vertical);
export const pointDone=(work:NumericWork)=>work.correct[0]&&work.correct[1];
export const finished=(s:VectorState)=>s.legacyFinished || (s.firstWork.correct.every(Boolean) && pointDone(s.startWork) && pointDone(s.transferWork));

const milestones=[stage.compare,stage.position,stage.returnTrip,stage.practice];
export const tried=(s:VectorState,n:number)=>s.milestones.includes(n);
export function register(s:VectorState,n:number):Partial<VectorState>{
  return {reached:Math.max(s.reached,n),milestones:tried(s,n)?s.milestones:[...s.milestones,n]};
}

export function restore(saved:VectorState|OldState,previous:number):VectorState {
  const result=upgrade(saved,previous);
  return {...result,milestones:saved.milestones??milestones.filter(n=>result.reached>=n)};
}
function upgrade(saved:VectorState|OldState,previous:number):VectorState {
  if(saved.version===7)return saved;
  if(saved.version===6){
    // A and B have the same coordinates as the old P and Q. Carry across
    // checked components, never infer that the new endpoint was answered.
    const correct=[0,1].map(i=>!!saved.first&&accepted(saved.first,pq,i));
    correct.push(!!saved.firstLength,false,false);
    return {...fresh,...saved,version:7,legacyFinished:!!saved.legacyFinished||previous===1,
      floor:Math.max(previous,saved.floor??0),firstWork:{correct,values:correct.map((ok,i)=>ok?String(vectorBasics.practice[0].answers[i]):'')}};
  }
  // Keep earned credit, but never lock old values or disclose the new solution.
  const floor=Math.min(.99,previous);
  if(saved.version===2||saved.version===3||saved.version===4||saved.version===5){
    const {last,placed,lastLength,endpointDraft,endpoint,transferWork,...rest}=saved;
    const prior=transferWork??{
      values:[...(endpointDraft??endpoint?.map(String)??['','']), ''],
      correct:[!!placed,!!placed,!!lastLength],
    };
    const attempted=prior.values.some(Boolean)||prior.correct.some(Boolean)||prior.revealed||!!last;
    const old:VectorState={...fresh,...rest,version:7,firstWork:fresh.firstWork,startWork:blankPoint(),transferWork:blankPoint(),
      floor:Math.max(saved.floor??0,floor),scale:Math.max(0,Math.min(1,saved.scale??1)),
      legacyFinished:!!(previous===1||saved.legacyFinished||saved.firstLength&&saved.identified&&(lastLength||prior.correct.every(Boolean))),
      priorTransfer:attempted?prior:saved.priorTransfer};
    if(saved.version!==2)return old;
    const opened=complete(old)||old.legacy>=3;
    return {...old,reached:opened?stage.practice:old.building||old.legacy||!equal(old.offset,fresh.offset)?stage.compare:stage.intro,
      legacy:opened?Math.max(3,old.legacy):old.legacy};
  }
  if(saved.version===1){
    const {building,built,offset,d,compared,scale,swapped,identified}=saved;
    const row=saved.rows?.[1]??[];
    const example=row.length||saved.checked?.[0]?blank(vertical):null;
    if(example){
      example.cards[0]=vertical[0].map((_,i)=>row[i]===undefined?null:vertical[0].indexOf(row[i]));
      example.checked[0]=!!saved.checked?.[1];
    }
    const access=saved.finished || (saved.count===3&&identified)?4:saved.count?3:0;
    return {...fresh,reached:access>=3?stage.practice:stage.compare,building:!!building,built:!!built,offset:offset??fresh.offset,d:d??null,
      compared:!!compared,scale:Math.max(0,scale??1),swapped:!!swapped,
      example,legacy:Math.max(saved.legacy??0,access),legacyFinished:!!saved.finished,floor};
  }
  const legacy=saved.finished || saved.attempts?.some(Boolean)?4:saved.worked || saved.reasoned?3:
    saved.observed?2:saved.prediction?1:0;
  return {...fresh,reached:legacy>=3?stage.practice:stage.compare,building:legacy>=1,legacy,legacyFinished:!!saved.finished,floor:legacy?floor:0};
}
export function vectorProgress(s:VectorState,progress:typeof lessonProgress) {
  const credit=progress(finished(s),[
    [s.explored,'figure',18],
    ...[s.firstWork,s.startWork,s.transferWork].flatMap(work=>
      work.correct.map(ok=>[ok,'blank',0] as [boolean,'blank',number])),
  ]);
  return Math.max(s.floor,credit);
}
