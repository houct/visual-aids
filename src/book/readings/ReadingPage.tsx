import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {ReadingMemory, useSaved, useVisit} from './ReadingMemory';
import { ArrowLeft, ArrowRight, BookOpen, Check, Clock3, Compass, Link2, Printer, Shapes } from 'lucide-react';
import { readingList } from '../../data/bookshelf';
import { primaryLesson, readingReferences, readings, readingUrl, type Reading, type ReadingSlug } from '../../data/readings';
import { CityCover, MeasureCover } from './Covers';
import { CityCircle } from './CityCircle';
import { CommonMeasure } from './CommonMeasure';
import { Shoelace } from './Shoelace';
import { Midpoints, MidpointCover } from './Midpoints';
import { EulerLine } from './EulerLine';
import { Ceva, CevaCover } from './Ceva';
import { BoundaryCover, EulerCover } from './VectorCovers';
import './reading.css';
import './geometry.css';
import './readingLabs.css';
import './polynomials.css';
import './vectorReadings.css';
import './midpoints.css';
import './ceva.css';

const pages = {
  'city-circle':[CityCircle,CityCover],
  'common-measure':[CommonMeasure,MeasureCover],
  'shoelace':[Shoelace,BoundaryCover],
  'midpoints':[Midpoints,MidpointCover],
  'euler-line':[EulerLine,EulerCover],
  'ceva-menelaus':[Ceva,CevaCover],
} as const;
const related:Record<ReadingSlug,ReadingSlug[]>={
  'city-circle':['common-measure'],
  'common-measure':['city-circle'],
  'shoelace':[],
  'midpoints':['shoelace'],
  'euler-line':[],
  'ceva-menelaus':['midpoints'],
};
export default function ReadingPage(props: {item:Reading;part:number}) {
  return <ReadingMemory item={props.item}><ReadingContent {...props}/></ReadingMemory>;
}
function ReadingContent({item,part}: {item:Reading;part:number}) {
  const visit=useVisit();
  const [returnTo,setReturnTo]=useSaved<number|null>('figure-source',null);
  const city = item.series === '數學探索';
  const [Article,Cover]=pages[item.slug];
  const {volume,chapter,section}=primaryLesson(item);
  const title=item.title.split(/(?<=[，？])/);
  const Icon = city ? Compass : BookOpen;
  const [large,setLarge] = useSaved('large',false);
  const [copy,setCopy] = useState('');
  const [active,setActive] = useState(0);
  const progress = useRef<HTMLDivElement>(null);
  const sections = useRef<HTMLElement>(null);
  const feedback = useRef<number | undefined>(undefined);
  const catalog = '#/book?reading='+item.slug;

  useLayoutEffect(()=>{
    const article=sections.current!;
    const folds=[...article.querySelectorAll('details')];
    visit.opened.forEach(i=>{if(folds[i])folds[i].open=true});
    const target=article.querySelectorAll('section')[part-1];
    const y=visit.y;
    const position=()=>{
      if(y!==undefined)window.scrollTo(0,y);
      else if(target){
        target.focus({preventScroll:true});
        const num=visit.query.get('figure');
        const lab=num&&/^\d+$/.test(num)?target.querySelector('#reading-figure-'+num):null;
        (lab??target).scrollIntoView({block:'start'});
      }else window.scrollTo(0,0);
    };
    position();
    const frame=requestAnimationFrame(position);
    return ()=>{
      cancelAnimationFrame(frame);
      visit.opened=folds.flatMap((d,i)=>d.open?[i]:[]);
    };
  },[part,visit]);

  useEffect(()=>{
    const original = document.title;
    document.title = item.title+'｜杰出數材';
    const track = () => {
      const extent = document.documentElement.scrollHeight - window.innerHeight;
      if(progress.current) progress.current.style.transform = 'scaleX('+Math.min(1,Math.max(0,window.scrollY / Math.max(1,extent)))+')';
      const list = sections.current?.querySelectorAll('section') ?? [];
      let current = 0;
      list.forEach((element,i)=>{if(element.getBoundingClientRect().top < 130) current=i});
      setActive(window.scrollY >= extent-2 ? list.length-1 : current);
    };
    const resize = new ResizeObserver(track);
    if (sections.current) resize.observe(sections.current);
    window.addEventListener('scroll',track,{passive:true});
    track();
    return ()=>{
      window.clearTimeout(feedback.current);
      resize.disconnect();
      window.removeEventListener('scroll',track);
      document.title=original;
    };
  },[item]);

  async function share() {
    const dest=new URL(location.href);
    const query=new URLSearchParams(visit.query);
    if(active)query.set('part',String(active+1));else query.delete('part');
    dest.hash=readingUrl(item)+(query.size?'?'+query:'');
    const url=dest.href;
    try {
      await navigator.clipboard.writeText(url);
      setCopy('已複製連結');
      window.clearTimeout(feedback.current);
      feedback.current = window.setTimeout(()=>setCopy(''),2200);
    } catch {
      window.prompt('複製文章連結',url);
    }
  }

  const contents = item.sections.map((name,i)=>
    <button type="button" key={name} aria-current={active===i?'location':undefined} onClick={e=>{
      e.currentTarget.closest('details')?.removeAttribute('open');
      const target = sections.current?.querySelectorAll('section')[i];
      target?.focus({preventScroll:true});
      target?.scrollIntoView({block:'start'});
    }}><span>0{i+1}</span>{name}</button>);

  return <div data-article={item.slug} className={'reading '+(city?'city':'measure')+(large?' large':'')}>
    <header className="ra-bar">
      <div className="ra-wrap">
        <a href="#/" className="ra-brand"><Shapes size={23}/>杰出數材</a>
        <a href={catalog} className="ra-back"><ArrowLeft size={16}/><span>{volume.shortLabel}　/　</span>{chapter.name}</a>
        <div className="ra-tools">
          <button type="button" aria-pressed={large} aria-label="放大內文字級" title="放大內文字級" onClick={()=>setLarge(!large)}>Aa</button>
          <button type="button" aria-label="複製文章連結" title="複製文章連結" onClick={share}>{copy?<Check/>:<Link2/>}</button>
          <button type="button" aria-label="列印文章" title="列印文章" onClick={()=>window.print()}><Printer/></button>
          <span role="status">{copy}</span>
        </div>
      </div>
      {visit.previous&&<button className="ra-resume" onClick={()=>history.back()}><ArrowLeft size={15}/>回到剛才的位置　{visit.previous}</button>}
      <div className="ra-progress" ref={progress}/>
    </header>
    {returnTo!==null&&<button className="ra-restore" onClick={()=>{window.scrollTo(0,returnTo);setReturnTo(null)}}>返回剛才的推導</button>}
    <main className="ra-wrap">
      <div className="ra-cover">
        <Cover/>
        <div className="ra-lead">
          <div className="ra-series"><Icon size={19}/>{item.series}<i/>{item.category}</div>
          <h1>{title[0]}<br/>{title.slice(1).join('')}</h1>
          <p>{item.intro}</p>
          <div className="ra-meta"><Clock3 size={15}/>約 {item.minutes} 分鐘 <i/> {item.level} <i/> {section.code} {section.title}</div>
        </div>
      </div>
      <div className="ra-layout">
        <nav className="ra-nav" aria-label="文章目錄"><h2>本文目錄</h2>{contents}
          <div className="ra-prior"><h2>先備知識</h2>{item.prior}</div>
        </nav>
        <details className="ra-mobile-nav"><summary>本文目錄與先備知識</summary>{contents}<p>先備　{item.prior}</p></details>
        <article ref={sections} className="ra-prose">
          <Article titles={item.sections}/>
          <footer>
            <h2>接著讀</h2>
            {related[item.slug].map(slug=>{
              const other=readings.find(r=>r.slug===slug)!;
              return <a key={slug} className="ra-next" href={readingUrl(other)}><span>{primaryLesson(other).chapter.name}　／　{other.series}<strong>{other.title}</strong></span><ArrowRight/></a>;
            })}
            {readingReferences(item).map(code=>{
              const link=readingList.find(r=>r.lesson.code===code);
              return link && <a key={code} href={link.href}>{code}　{link.lesson.title}<ArrowRight size={16}/></a>;
            })}
            <a href={catalog}><ArrowLeft size={16}/>回到{volume.shortLabel}「{chapter.name}」</a>
          </footer>
        </article>
      </div>
    </main>
  </div>
}
