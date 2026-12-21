import {history,type History} from '../../../core/history.ts';
import {stationHref} from '../../../../data/labs.ts';
import {initial,legalTrial,same,validScene,type Scene} from './model.ts';

export const cards={
  compare:{
    title:'搬動和拉長',question:'先搬，再拉長。哪次改了分量？',
    action:'先搬整支，再把尖端往外拉。比較兩次的數字。',
    hints:['先觀察起點和尖端。','搬動時，兩端各走了幾格？','換個起點再做一次，看看結果一不一樣。'],
    why:'平移讓兩端增加相同的位移，所以終點減起點的結果不變。單獨拉動一端，分量就會改變。',
  },
  reverse:{
    title:'零和反向',question:'縮到零，再變成負倍，會怎樣？',
    action:'在「倍數」依序點 0 和 −1，比較長度與方向。',
    hints:['先記下原來的兩個分量。','0 倍時，兩端在哪裡？','對照 1 倍和 −1 倍的分量。'],
    why:'0 倍讓兩端重合，零向量沒有方向。非零向量乘以 −1 時，長度不變，方向相反。',
  },
};
export type Card=keyof typeof cards;
export type Mode='free'|'try'|'challenge';
export type Route={play:Mode;card?:Card};
export const trialHints=['先找出箭尾的小圓圈。','把箭尾移到 C，兩端要一起走。','從原來的 A 往右移 4 格、往下移 1 格。'];
export function routeOf(q:URLSearchParams):Route|undefined{
  const play=q.get('play')??'free',card=q.get('card'),back=q.get('back'),task=q.get('task');
  if(['play','card','task','back'].some(k=>q.getAll(k).length>1))return;
  if(play==='free'&&card===null&&task===null&&back===null)return {play};
  if(play==='try'&&task===null&&back===null&&(card===null||card==='compare'||card==='reverse'))
    return {play,card:card??'compare'};
  if(play==='challenge'&&task==='V01'&&card===null&&(back===null||back==='compare'||back==='reverse'))
    return back?{play,card:back}:{play};
}
export function href(play:Mode,card?:Card){
  const path=stationHref('move');
  if(play==='challenge')return path+'?play=challenge&task=V01'+(card?'&back='+card:'');
  return play==='try'?path+'?play=try&card='+(card??'compare'):path;
}
export type Work={doc:History<Scene>;hints:number};
export type Book={free:Work;trial:Work;last:Route};
export const work=():Work=>({doc:history(initial),hints:0});
export const fresh=():Book=>({free:work(),trial:work(),last:{play:'free'}});
export const storageKey='houct_lab_vector2d_station_move_1';
export const encode=(book:Book)=>JSON.stringify({version:1,taskVersion:1,book});
export function decode(text:string):Book{
  const {version,taskVersion,book}=JSON.parse(text);
  if(version!==1||taskVersion!==1||!book?.last)throw Error('版本不符');
  const {play,card}=book.last;
  if(!['free','try','challenge'].includes(play)||(card!==undefined&&card!=='compare'&&card!=='reverse')
    ||play==='try'&&!card||play==='free'&&card!==undefined)throw Error('無效的玩法');
  for(const id of ['free','trial'] as const){
    const {doc,hints}=book[id] as Work;
    if(!Number.isInteger(hints)||hints<0||hints>3||!Array.isArray(doc.past)||!Array.isArray(doc.future)
      ||doc.past.length+doc.future.length>100)throw Error('無效的紀錄');
    const check=id==='trial'?legalTrial:validScene;
    if(![doc.present,...doc.past,...doc.future].every(check))throw Error('無效的箭頭');
  }
  return book;
}
export function restore(){
  let text:string|null;
  try{text=sessionStorage.getItem(storageKey)}catch{return {book:fresh(),error:'off' as const}}
  if(text===null)return {book:fresh()};
  try{return {book:decode(text)}}catch{return {book:fresh(),error:'invalid' as const}}
}
export function hasProgress({doc,hints}:Work){
  return !!(hints||doc.past.length||doc.future.length||!same(doc.present,initial));
}
export function resumeMove(){
  const {book,error}=restore();
  const {play,card}=book.last;
  if(error||!hasProgress(play==='challenge'?book.trial:book.free))return;
  const title=play==='challenge'?'搬運箭頭':card?cards[card].title:'向量搬運台';
  return {href:href(play,card),title};
}
