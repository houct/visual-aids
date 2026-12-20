import {history, type History} from '../core/history.ts';
import type {Snap, View, XY} from '../plane/view.ts';
import {inRange, type Item, type Tool} from './model.ts';
import {resolve} from './operations.ts';

// Each browser tab owns a scratch drawing. No book progress or cross-tab writes.
const key='houct_lab_vector2d_v1';
const viewKey=key+'_view';
type Drawing=History<Item[]>&{studio?:string|null;selected?:string;tool?:Tool;mode?:Snap};
const validXY=(v:unknown):v is XY=>Array.isArray(v)&&v.length===2&&v.every(Number.isFinite);
function validList(value:unknown):value is Item[]{
  return Array.isArray(value)&&value.every(o=>o&&typeof o.id==='string'&&typeof o.name==='string'
    &&typeof o.color==='string'&&typeof o.hidden==='boolean'&&typeof o.locked==='boolean'
    &&validXY(o.origin)&&inRange(o.origin)
    &&(o.kind==='point'||(o.kind==='vector'&&validXY(o.delta)&&inRange(o.delta))))
    &&new Set(value.map(o=>o.id)).size===value.length;
}

export function readDrawing():{doc:History<Item[]>;studio?:string;selected?:string;tool?:Tool;mode?:Snap;warning?:string}{
  const empty=history<Item[]>([]);
  try{
    const text=sessionStorage.getItem(key);
    if(!text)return {doc:empty};
    const value:Drawing=JSON.parse(text);
    if(!validList(value.present))return {doc:empty,warning:'暫存內容無法讀取'};
    const stack=(s:Item[][])=>{
      try{return Array.isArray(s)&&s.every(validList)?s.map(items=>resolve(items)):[]}
      catch{return []}
    };
    const doc={present:resolve(value.present),past:stack(value.past),future:stack(value.future)};
    const selected=doc.present.find(o=>o.id===value.selected)?.id;
    const tool=value.tool&&['select','vector','point','pan'].includes(value.tool)?value.tool:'select';
    const mode=value.mode&&['1','0.5','0.1','point','off'].includes(value.mode)?value.mode:'1';
    // Older drawings stored the active experiment implicitly in the selection.
    const id=value.studio===undefined?selected:value.studio;
    const studio=doc.present.find(o=>o.id===id&&o.rule?.mix)?.id;
    return {doc,selected,tool,mode,...(studio?{studio}:{})};
  }catch{return {doc:empty,warning:'無法讀取分頁暫存'}}
}

export function writeDrawing(doc:History<Item[]>,selected:string|undefined,tool:Tool,mode:Snap,studio?:string|null){
  // If history fills the quota, keep the latest drawing before sacrificing any objects.
  const {past,present,future}=doc;
  for(const limit of [100,10,0]){
    try{
      const data:Drawing={present,past:limit?past.slice(-limit):[],future:future.slice(0,limit),selected,tool,mode,studio};
      sessionStorage.setItem(key,JSON.stringify(data));
      return true;
    }catch{ /* Retry with less undo history. */ }
  }
  return false;
}

export function readView():View|undefined{
  try{
    const v=JSON.parse(sessionStorage.getItem(viewKey)??'null');
    if(v&&validXY(v.center)&&Number.isFinite(v.unit)&&v.unit>0&&v.unit<=640)return v;
  }catch{ /* The camera is optional. */ }
}

export function writeView(view:View|undefined){
  try{
    if(view)sessionStorage.setItem(viewKey,JSON.stringify(view));
    else sessionStorage.removeItem(viewKey);
  }catch{ /* The drawing has priority when storage is full. */ }
}
