import {createContext, useContext, useLayoutEffect, useState, useSyncExternalStore, type Dispatch, type ReactNode, type SetStateAction} from 'react';
import type {Reading} from '../../data/readings';

// Keep experiments local to one visit. Returning through browser history restores
// that entry, while opening the same article afresh gives it its own workspace.
let sequence=0;
class Visit {
  id=String(++sequence);
  hash=location.hash;
  query=new URLSearchParams(location.hash.split('?')[1]);
  previous?:string;
  y?:number;
  opened:number[]=[];
  data=new Map<string,unknown>();
  listeners=new Set<()=>void>();
  subscribe=(fn:()=>void)=>{
    this.listeners.add(fn);
    return ()=>{this.listeners.delete(fn)};
  };
}
const visits=new Map<string,Visit>();
let pending:{hash:string;title:string}|undefined;
const Context=createContext<Visit|null>(null);
export const useVisit=()=>useContext(Context)!;
export function useSaved<T>(key:string,initial:T):[T,Dispatch<SetStateAction<T>>]{
  const visit=useVisit();
  const [fallback]=useState(initial);
  const get=()=>visit.data.has(key)?visit.data.get(key) as T:fallback;
  const current=useSyncExternalStore(visit.subscribe,get);
  return [current,next=>{
    const val=typeof next==='function'?(next as (prev:T)=>T)(get()):next;
    visit.data.set(key,val);
    visit.listeners.forEach(fn=>fn());
  }];
}
export function ReadingMemory({item,children}:{item:Reading;children:ReactNode}){
  const [entry]=useState(()=>{
    const saved=visits.get(history.state?.readingVisit);
    if(saved?.hash===location.hash)return saved;
    const fresh=new Visit();
    if(pending?.hash===fresh.hash)fresh.previous=pending.title;
    return fresh;
  });
  useLayoutEffect(()=>{
    pending=undefined;
    const restoration=history.scrollRestoration;
    history.scrollRestoration='manual';
    history.replaceState({...history.state,readingVisit:entry.id},'');
    visits.set(entry.id,entry);
    if(visits.size>50)visits.delete(visits.keys().next().value!);
    const remember=()=>{if(location.hash===entry.hash)entry.y=window.scrollY};
    const follow=(e:MouseEvent)=>{
      if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||e.button!==0)return;
      const a=(e.target as Element).closest<HTMLAnchorElement>('a');
      if(a?.hash.startsWith('#/read/')){
        remember();
        pending={hash:a.hash,title:item.title.split(/[，？]/)[0]};
      }
    };
    window.addEventListener('scroll',remember,{passive:true});
    document.addEventListener('click',follow);
    return ()=>{
      history.scrollRestoration=restoration;
      window.removeEventListener('scroll',remember);
      document.removeEventListener('click',follow);
    };
  },[entry,item]);
  return <Context.Provider value={entry}>{children}</Context.Provider>;
}
