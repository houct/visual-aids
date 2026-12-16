import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Check, Clock3, Compass, Link2, Printer, Shapes } from 'lucide-react';
import { readingList } from '../../data/bookshelf';
import { readings, readingUrl, type Reading } from '../../data/readings';
import { CityCover, MeasureCover } from './Covers';
import { CityCircle } from './CityCircle';
import { CommonMeasure } from './CommonMeasure';
import './reading.css';

export default function ReadingPage({item}: {item:Reading}) {
  const city = item.slug === 'city-circle';
  const other = city ? readings[1] : readings[0];
  const Icon = city ? Compass : BookOpen;
  const [large,setLarge] = useState(false);
  const [copy,setCopy] = useState('');
  const [active,setActive] = useState(0);
  const progress = useRef<HTMLDivElement>(null);
  const sections = useRef<HTMLElement>(null);
  const feedback = useRef<number | undefined>(undefined);
  const catalog = '#/book?reading='+item.slug;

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
    try {
      await navigator.clipboard.writeText(location.href);
      setCopy('已複製連結');
      window.clearTimeout(feedback.current);
      feedback.current = window.setTimeout(()=>setCopy(''),2200);
    } catch {
      window.prompt('複製文章連結',location.href);
    }
  }

  const contents = item.sections.map((name,i)=>
    <button type="button" key={name} aria-current={active===i?'location':undefined} onClick={e=>{
      e.currentTarget.closest('details')?.removeAttribute('open');
      const target = sections.current?.querySelectorAll('section')[i];
      target?.focus({preventScroll:true});
      target?.scrollIntoView({block:'start'});
    }}><span>0{i+1}</span>{name}</button>);

  return <div className={'reading '+(city?'city':'measure')+(large?' large':'')}>
    <header className="ra-bar">
      <div className="ra-wrap">
        <a href="#/" className="ra-brand"><Shapes size={23}/>杰出數材</a>
        <a href={catalog} className="ra-back"><ArrowLeft size={16}/><span>第一冊　/　</span>數與式</a>
        <div className="ra-tools">
          <button type="button" aria-pressed={large} aria-label="放大內文字級" title="放大內文字級" onClick={()=>setLarge(!large)}>Aa</button>
          <button type="button" aria-label="複製文章連結" title="複製文章連結" onClick={share}>{copy?<Check/>:<Link2/>}</button>
          <button type="button" aria-label="列印文章" title="列印文章" onClick={()=>window.print()}><Printer/></button>
          <span role="status">{copy}</span>
        </div>
      </div>
      <div className="ra-progress" ref={progress}/>
    </header>
    <main className="ra-wrap">
      <div className="ra-cover">
        {city?<CityCover/>:<MeasureCover/>}
        <div className="ra-lead">
          <div className="ra-series"><Icon size={19}/>{item.series}<i/>{item.category}</div>
          <h1>{city?<>只能沿街走時，<br/>圓會變成菱形嗎？</>:<>正方形的邊與對角線，<br/>有共同的量尺嗎？</>}</h1>
          <p>{item.intro}</p>
          <div className="ra-meta"><Clock3 size={15}/>約 {item.minutes} 分鐘 <i/> {item.level} <i/> {item.lessons[0].split('.')[0]} {city?'絕對值與分點公式':'數與數線'}</div>
        </div>
      </div>
      <div className="ra-layout">
        <nav className="ra-nav" aria-label="文章目錄"><h2>本文目錄</h2>{contents}
          <div className="ra-prior"><h2>先備知識</h2>{item.prior}</div>
        </nav>
        <details className="ra-mobile-nav"><summary>本文目錄與先備知識</summary>{contents}<p>先備　{item.prior}</p></details>
        <article ref={sections} className="ra-prose">
          {city?<CityCircle titles={item.sections}/>:<CommonMeasure titles={item.sections}/>}
          <footer>
            <h2>接著讀</h2>
            <a className="ra-next" href={readingUrl(other)}><span>{other.series}<strong>{other.title}</strong></span><ArrowRight/></a>
            {item.lessons.map(code=>{
              const link=readingList.find(r=>r.lesson.code===code);
              return link && <a key={code} href={link.href}>{code}　{link.lesson.title}<ArrowRight size={16}/></a>;
            })}
            <a href={catalog}><ArrowLeft size={16}/>回到第一章「數與式」</a>
          </footer>
        </article>
      </div>
    </main>
  </div>
}
