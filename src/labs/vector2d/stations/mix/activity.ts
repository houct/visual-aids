import {history,type History} from '../../../core/history.ts';
import {stationHref} from '../../../../data/labs.ts';
import {initial,trial,fixedTrial,maxInput,inBox,same,reached,reach,equal,origin,type Scene,type MixState} from './model.ts';

export const cards={
  twice:{
    title:'再走一次',question:'哪支箭頭能改變高度？',action:'只改綠色，再只改藍色。比較兩次的高度。',
    hints:['看橘色終點的第二個數字。','先只改藍色，觀察高度。','再只改綠色，比較兩次高度的差。'],
    why:'每多走一次，增加的高度就是那支箭頭的縱分量。水平箭頭不會改變高度。',
  },
  border:{
    title:'剛才明明走得到',question:'換了規則，還能到同一點嗎？',action:'先留下這次，再改成「各取 0 到 1 份」。',
    hints:['留意 P 和 Q 會不會分開。','看淡色區域的邊界。','找一個 P，需要某個倍數大於 1 或小於 0。'],
    why:'各最多用一份時，兩支不平行的箭頭只能走遍平行四邊形和它的邊。改回不限，看看哪些點又能到達。',
  },
  collapse:{
    title:'格紙怎麼不見了',question:'把綠箭頭壓平，還能走到 P 嗎？',action:'在「改方向」把綠箭頭的 y 調到 0，再移動目標。',
    hints:['先觀察斜格的變化。','兩支箭頭都水平時，還能往上走嗎？','把 P 放在 (4, 0)，試試兩種不同的走法。'],
    why:'在題目的例子裡，把綠色壓成 (1, 0) 後，走不到 (1, 4)。不限倍數時，走 2 次藍色或走 4 次綠色都到 (4, 0)。',
  },
};
export type Card=keyof typeof cards;
export function observation(id:Card,m:Scene){
  if(id==='border'&&!m.box){
    if(reach(m)==='none')return '現在就走不到 P。先換方向或把 P 移到可達範圍內。';
    if(!reached(m))return '先把橘色終點移到 P，再留下這次走法。';
    if(m.saved)return '先猜 P 會不會落在範圍外，再按「改規則」。';
  }
  if(id==='collapse'&&equal(m.u,origin)&&equal(m.v,origin))
    return '兩支都縮成零，只到得了原點。先把一支箭頭拉開。';
  if(id==='collapse'&&m.u[1]===0&&m.v[1]===0){
    if(m.target[1]!==0)return m.box?'目標還在線外。試著把 P 移到線段上。':'目標還在線外。把 P 移到 (4, 0)，再試一次。';
    if(m.box&&reach(m)==='outside')return 'P 在直線上，卻不在線段內。換回「倍數不限」看看。';
    if(reach(m)==='unique')return '目標在線段的端點。換到中間，走法會增加嗎？';
    if(reach(m)==='many')return reached(m)?'到了！記下兩個倍數，還有另一種走法嗎？':'P 在線上。試著用兩種不同的走法到同一點。';
  }
  if(id==='border'&&m.box){
    if(reach(m)==='none')return 'P 不在這兩支箭頭能走到的地方。換個方向試試看。';
    return reach(m)==='outside'?'這次 P 在範圍外。把 P 放到邊上，還能走到嗎？':'把 P 移到淡色範圍外，改回「倍數不限」會怎樣？';
  }
  if(id==='twice'&&m.t!==1)return m.s===1?'換藍色試試，看 Q 的第二個數字會不會變。':'換一組方向，先猜哪支箭頭能改變高度，再驗證。';
  return cards[id].action;
}
export const cardIds=Object.keys(cards) as Card[];
export const trialHints=['哪支箭頭會改變高度？','先讓終點和 P 一樣高。','藍箭頭長 2 格，想往左 1 格要取幾倍？'];
export type Play='free'|'try'|'challenge';
export type Route={play:Play;card?:Card;back?:Card;current?:boolean;invalid?:boolean};
export function routeOf(query:URLSearchParams):Route{
  const play=query.get('play'),card=query.get('card'),task=query.get('task');
  const back=query.get('back'),source=query.get('source'),current=source==='current';
  const invalid:Route={play:'free',invalid:true};
  if(['play','card','task','back','source'].some(k=>query.getAll(k).length>1))return invalid;
  const id=card??back;
  if(id!==null&&!cardIds.includes(id as Card))return invalid;
  if(source!==null&&(!current||!id||id==='collapse'))return invalid;
  const selected=cardIds.find(key=>key===id);
  if(play==='challenge'&&task==='V05'&&card===null)return {play,back:selected,current};
  if(play==='try'&&task===null&&back===null)return {play,card:selected,current};
  if((play===null||play==='free')&&id===null&&task===null)return {play:'free'};
  return invalid;
}

export type Work={start:MixState;doc:History<Scene>;hints:number};
export type Book=Record<'free'|Card|'V05',Work>;
export const work=(start:MixState):Work=>({start,doc:history<Scene>(start),hints:0});
export const examples:Record<Card,MixState>={
  twice:initial,border:{...initial,t:2},collapse:{...trial,grid:true},
};
export const fresh=():Book=>({
  free:work(initial),twice:work(examples.twice),border:work(examples.border),
  collapse:work(examples.collapse),V05:work(trial),
});
export const slot=(route:Route):keyof Book=>route.play==='challenge'?'V05':route.card&&!route.current?route.card:'free';
export const storageKey='houct_lab_vector2d_station_mix_1';

function valid(m:MixState){
  return m&&[m.u,m.v,m.target].every(p=>Array.isArray(p)&&p.length===2&&p.every(n=>Number.isInteger(n)&&Math.abs(n)<=6))
    &&[m.s,m.t].every(n=>Number.isFinite(n)&&Math.abs(n)<=maxInput&&(!m.box||inBox(n)))
    &&[m.box,m.grid,m.reverse].every(b=>typeof b==='boolean');
}
export function decode(body:string):Book{
  const {version,taskVersion,book}=JSON.parse(body);
  if(version!==1||taskVersion!==1)throw Error('版本不符');
  const defaults=fresh();
  for(const id of ['free',...cardIds,'V05'] as const){
    const {doc,hints,start}=book[id] as Work;
    if(!Number.isInteger(hints)||hints<0||hints>3||!valid(start)||!same(start,defaults[id].start)||'saved' in start||
      !Array.isArray(doc.past)||!Array.isArray(doc.future)||doc.past.length+doc.future.length>100)throw Error('無效的歷程');
    for(const m of [start,doc.present,...doc.past,...doc.future] as Scene[]){
      if(!valid(m)||(m.saved!==undefined&&!valid(m.saved))||(id==='V05'&&!fixedTrial(m)))throw Error('無效的實驗');
    }
  }
  return book;
}
// Only store the identifiers of the last edited scene. Rebuild links from
// validated parameters so a stored string can never become a navigation URL.
export function parameters({play,card,back,current}:Route,preview=false){
  const query=new URLSearchParams();
  if(preview)query.set('preview','all');
  if(play!=='free')query.set('play',play);
  if(play==='challenge')query.set('task','V05');
  if(card)query.set('card',card);
  if(back)query.set('back',back);
  if(current)query.set('source','current');
  return query.toString();
}
export function encode(book:Book,route:Route={play:'free'}){
  return JSON.stringify({version:1,taskVersion:1,book,last:parameters(route)});
}
export function resumeMix(preview:boolean){
  try{
    const text=sessionStorage.getItem(storageKey);
    if(!text)return;
    const book=decode(text);
    const route=routeOf(new URLSearchParams(JSON.parse(text).last));
    if(route.invalid)return;
    const page=book[slot(route)];
    const hints=route.card?book[route.card].hints:page.hints;
    if(!page.doc.past.length&&!page.doc.future.length&&!hints&&same(page.doc.present,page.start)&&!page.doc.present.saved)return;
    const query=parameters(route,preview);
    const title=route.card?cards[route.card].title:route.play==='challenge'?'破解斜格':'向量調色盤';
    return {title,href:stationHref('mix')+(query?'?'+query:'')};
  }catch{return}
}
export function restore(){
  let body:string|null;
  try{body=sessionStorage.getItem(storageKey)}catch{return {book:fresh(),error:'off' as const}}
  if(body!==null){
    try{return {book:decode(body)}}catch{return {book:fresh(),error:'invalid' as const}}
  }
  return {book:fresh()};
}
