import {history,type History} from '../../../core/history.ts';
import {stationHref} from '../../../../data/labs.ts';
import {initial,validScene,validTrial,type Scene,type Piece} from './model.ts';

export const cards={
  compare:{
    title:'拖動與換序',question:'拖 B 和換順序，哪裡不同？',
    action:'先拖 B，再選「換順序」交換兩段。對照每段的分量。',
    hints:['先看橘色的總位移。','拖 B 後，前後兩段的分量各變了多少？','換序後，再看同一個顏色的分量。'],
    why:'拖 B 改變相鄰兩段的分量，換順序保留各段分量。兩種做法都沒有改變總位移。',
  },
  loop:{
    title:'繞回起點',question:'走了好幾段，總位移能是零嗎？',
    action:'用「加一段」拼三段，選「回到 A」。再試四段或換順序。',
    hints:['看終點 C 在哪裡。','回到 A 後，試著拖動任一轉彎處。','把各段向右和向左的量加起來，再看上下。'],
    why:'封閉路線的終點就是起點，各段相加得到零向量。路程可以大於零，換順序後仍會閉合。',
  },
  locus:{
    title:'轉彎處的軌跡',question:'限制兩段後，B 能走到哪裡？',
    action:'保留兩段，打開「限制」，選等長或垂直。拖 B 猜一猜，再顯示軌跡。',
    hints:['留意 B 到 A 和 C 的距離。','兩段垂直時，哪一個角是直角？','如果 A 和 C 重合，還能畫出直角嗎？'],
    why:'A、C 相異時，等長的 B 在中垂線上。直角的 B 在以 AC 為直徑的圓上，須排除 A、C。兩端重合時處處等長，無法形成直角。',
  },
};
export type Card=keyof typeof cards;
export type Play='free'|'try'|'challenge';
export type Route={play:Play;card?:Card};
export const hints=['先接一支箭頭，看看終點往哪裡走。','每段都向上 1 格，還要考慮左右。','兩支 u 共向右 4 格，再用哪一支回到第 3 格？'];
export const isCard=(key:unknown):key is Card=>key==='compare'||key==='loop'||key==='locus';
export function routeOf(q:URLSearchParams):Route|undefined{
  const play=q.get('play')??'free',card=q.get('card'),back=q.get('back'),task=q.get('task');
  if(['play','card','task','back'].some(k=>q.getAll(k).length>1))return;
  if(play==='free'&&card===null&&task===null&&back===null)return {play};
  if(play==='try'&&task===null&&back===null&&(card===null||isCard(card)))return {play,card:card??'compare'};
  if(play==='challenge'&&task==='V02'&&card===null&&(back===null||isCard(back)))return back?{play,card:back}:{play};
}
export function href(play:Play,card?:Card){
  const path=stationHref('relay');
  if(play==='challenge')return path+'?play=challenge&task=V02'+(card?'&back='+card:'');
  return play==='try'?path+'?play=try&card='+(card??'compare'):path;
}
export type Trial={doc:History<Piece[]>;tips:number};
export type Book={free:History<Scene>;trial:Trial;last:Route};
export const newTrial=():Trial=>({doc:history<Piece[]>([]),tips:0});
export const fresh=():Book=>({free:history(initial),trial:newTrial(),last:{play:'free'}});
export const storageKey='houct_lab_vector2d_station_relay_1';
export const encode=(book:Book)=>JSON.stringify({version:1,task:'V02',taskVersion:1,book});
function validHistory<T>(doc:History<T>,test:(x:T)=>boolean){
  return !!doc&&Array.isArray(doc.past)&&Array.isArray(doc.future)&&doc.past.length+doc.future.length<=100
    &&[doc.present,...doc.past,...doc.future].every(test);
}
export function decode(text:string):Book{
  const {version,task,taskVersion,book}=JSON.parse(text);
  if(version!==1||task!=='V02'||taskVersion!==1||!book?.last)throw Error('紀錄版本不符');
  const {play,card}=book.last;
  if(!['free','try','challenge'].includes(play)||(card!==undefined&&!isCard(card))
    ||play==='try'&&!card||play==='free'&&card!==undefined)throw Error('無效的玩法');
  if(!validHistory<Scene>(book.free,validScene)||!validHistory<Piece[]>(book.trial.doc,validTrial)
    ||!Number.isInteger(book.trial.tips)||book.trial.tips<0||book.trial.tips>3)throw Error('無效的紀錄');
  return book;
}
export function restore(){
  let text:string|null;
  try{text=sessionStorage.getItem(storageKey)}catch{return {book:fresh(),error:'off' as const}}
  if(text===null)return {book:fresh()};
  try{return {book:decode(text)}}catch{return {book:fresh(),error:'invalid' as const}}
}
export const inProgress=({doc,tips}:Trial)=>!!(tips||doc.past.length||doc.future.length||doc.present.length);
export function resumeRelay(){
  const {book,error}=restore();
  const {play,card}=book.last;
  if(error||!(play==='challenge'?inProgress(book.trial):book.free.past.length+book.free.future.length))return;
  const title=play==='challenge'?'拼出位移':card?cards[card].title:'向量接力場';
  return {href:href(play,card),title};
}
