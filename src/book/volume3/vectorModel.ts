import type { lessonProgress } from '../progress';

export type Point = [number, number];
export const plus = ([x,y]:Point,[u,v]:Point):Point => [x+u,y+v];
export const displacement = ([x,y]:Point,[u,v]:Point):Point => [u-x,v-y];
export const equal = (a:Point,b:Point) => a[0]===b[0] && a[1]===b[1];
export const signed = (n:number) => String(n).replace('-', '−');
export const pair = (p:Point) => '('+p.map(signed).join(', ')+')';

export const a:Point=[-3,0], b:Point=[0,2], c:Point=[1,-1];
export const ab=displacement(a,b);
export const target=plus(c,ab);
export const terms:Point[]=[[-2,1],[1,5]];
export const arrows: [Point,Point][]=[
  [[0,0],[2,1]], [[1,0],[2,2]], [[3,2],[1,1]], [[1,1],[3,2]],
];
export const matches=(i:number)=>equal(displacement(...arrows[i]),[2,1]);

export function compare(d:Point) {
  const v=displacement(c,d);
  if(equal(v,ab))return '兩支箭頭的起點一對齊，終點也重合。從 C 出發，同樣向右 3 格、向上 2 格。';
  if(equal(c,d))return '現在起點和終點重合了。從 C 出發，先沿水平方向數格子。';
  if(equal(d,ab))return '兩支箭頭一樣長，方向卻不同。(3, 2) 說的是從 C 要走幾格。你畫的箭頭向右幾格、向上幾格？';
  if(equal(plus(ab,v),[0,0]))return '兩支箭頭正好反向。請從 C 按照 A 到 B 的方向再走一次。';
  if(v[0]===ab[0])return '水平分量對了。保留 D 的橫坐標，從 C 的高度往上數。';
  if(v[1]===ab[1])return '鉛直分量對了。保留 D 的縱坐標，再看從 C 要往右走幾格。';
  if(Math.hypot(...v)===Math.hypot(...ab))return '長度相同，但箭頭指向不同。比較水平與鉛直方向各走了幾格。';
  return '把起點對齊後，兩個箭頭沒有重合。從 C 開始，比較兩支箭頭向右、向上各走了幾格。';
}

export const vectorBasics={
  prior:'3-1.1',
  practice:[
    {question:'由 $P=(-1,3)$ 到 $Q=(4,-9)$，求 $\\overrightarrow{PQ}$ 和它的長度。',answers:[5,-12,13]},
    {question:'每格為 1 單位。選出所有與 $(2,1)$ 相等的向量。',answers:arrows.map((_,i)=>i).filter(matches)},
    {question:'已知 $A=(4,1)$、$B=(1,5)$、$C=(2,-1)$。若 $\\overrightarrow{CD}=\\overrightarrow{AB}$，求 $D$ 的坐標與 $\\left|\\overrightarrow{CD}\\right|$。',answers:[-1,3,5]},
  ],
};

export type VectorState={
  version:1;
  offset:Point;
  building:boolean;
  d:Point|null;
  compared:boolean;
  built:boolean;
  rows:number[][];
  checked:boolean[];
  scale:number;
  swapped:boolean;
  count:number;
  selected:number[];
  identified:boolean;
  finalCount:number;
  finished:boolean;
  legacy:number;
  floor:number;
};
export const fresh:VectorState={
  version:1,offset:[-1,-2],building:false,d:null,compared:false,built:false,
  rows:[[],[]],checked:[false,false],scale:1,swapped:false,count:0,selected:[],
  identified:false,finalCount:0,finished:false,legacy:0,floor:0,
};
type OldState={prediction?:string;observed?:boolean;reasoned?:boolean;worked?:number;attempts?:number[]};
export function restore(saved:VectorState & OldState,previous:number):VectorState {
  if(saved.version===1)return saved;
  // Keep earlier reading access without recording the old one-number questions as new constructions.
  const legacy=saved.finished || saved.attempts?.some(Boolean)?4:saved.worked || saved.reasoned?3:
    saved.observed?2:saved.prediction?1:0;
  return {...fresh,building:legacy>=1,legacy,finished:!!saved.finished,
    floor:legacy ? Math.min(.99,previous) : 0};
}
export const correctRow=(row:number[],i:number)=>row.length===2 && row[0]===terms[i][1] && row[1]===terms[i][0];
export const complete=(s:VectorState)=>s.checked.every(Boolean) && s.rows.every(correctRow);
export function vectorProgress(s:VectorState,progress:typeof lessonProgress) {
  const credit=progress(s.finished,[
    [s.building&&!s.legacy,'read',34],[s.built,'figure',30],
    [s.checked[0]&&correctRow(s.rows[0],0),'choice',15],[s.checked[1]&&correctRow(s.rows[1],1),'choice',15],
    [s.count>=1,'blank',36],[s.count>=2,'blank',0],[s.count>=3,'blank',0],
    [s.identified,'figure',10],[s.finalCount>=1,'blank',12],[s.finalCount>=2,'blank',0],
    [s.finished,'explain',10],
  ]);
  return s.finished?1:Math.min(.99,s.floor+(1-s.floor)*credit);
}
