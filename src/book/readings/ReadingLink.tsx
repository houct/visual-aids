import { ArrowRight } from 'lucide-react';
import { primaryLesson, readings, readingUrl, type ReadingSlug } from '../../data/readings';
import { useSaved } from './ReadingMemory';

export function ReadingLink({to,part,params,children}:{to:ReadingSlug;part?:number;params?:Record<string,string>;children:string}){
  const item=readings.find(r=>r.slug===to)!;
  return <a className="ra-bridge" href={readingUrl(item,part)+(params?(part?'&':'?')+new URLSearchParams(params):'')}>
    <span><small>{primaryLesson(item).chapter.name}　／　{item.series}{part?'　·　'+String(part).padStart(2,'0'):''}</small>
      <b>{children}</b></span><ArrowRight size={19}/>
  </a>;
}

export function FigureLink({num}:{num:number}){
  const [,remember]=useSaved<number|null>('figure-source',null);
  return <button type="button" className="ra-cite" onClick={()=>{
    remember(window.scrollY);
    const figure=document.getElementById('reading-figure-'+num);
    figure?.focus({preventScroll:true});
    figure?.scrollIntoView({block:'center'});
  }}>圖 {num}</button>;
}
