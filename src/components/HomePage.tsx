import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from 'react';
import { ArrowRight, ArrowUpRight, BookOpen, Box, ChartSpline, ChevronDown, Clock, Compass, FlaskConical, Layers, Search, Shapes, Star, Wrench } from 'lucide-react';
import { GRADES, type AidItem } from '../types/aid';
import { sumStarStats, type StarMap } from '../utils/stars';
import { featuredLesson, readingList, readingState, shelf } from '../data/bookshelf';
import { stationHref, vectorRoom } from '../data/labs';
import { resumeStation, type StationLink } from '../labs/resume';
import { readings, readingUrl, primaryLesson, type Reading } from '../data/readings';
import { LessonTime } from '../book/components/LessonInfo';
import { PieProgressRing } from '../book/components/PieProgressRing';
import type { BookLessonMeta } from '../data/books';
import { lessonProgressKey } from '../utils/bookProgress';
import './HomePage.css';

const tools = [
  ['graphing', '函數繪圖', ChartSpline],
  ['geometry', '幾何畫板', Compass],
  ['3d', '3D 繪圖', Box],
] as const;

function LessonSummary({ lessons }: { lessons: BookLessonMeta[] }) {
  const figures = lessons.reduce((total, lesson) => total + lesson.figureCount, 0);
  return <small className="lesson-summary">
    <span title={lessons.length+' 堂微課'}>
      <BookOpen size={15} aria-hidden="true"/>{lessons.length}<span className="sr-only"> 堂微課</span>
    </span>
    <span title={figures+' 張互動圖解'}>
      <Layers size={15} aria-hidden="true"/>{figures}<span className="sr-only"> 張互動圖解</span>
    </span>
  </small>;
}

const readingSeries = [
  {name: '數學探索', Icon: Compass},
  {name: '數學專題', Icon: BookOpen},
] as const;

const vectorChapter = readingList.find(item => item.volume.id === 'vol-3a' && item.chapter.name === '平面向量');
const vectorExperiments = [
  ...vectorRoom.stations.filter(station => station.ready).map(station => ({
    id: station.id, title: station.title, topic: station.topic, href: stationHref(station.id),
  })),
  {id: 'free', title: '自由畫布', topic: '進階工具', href: vectorRoom.base+'?mode=free'},
];

type CatalogEntry = {reading?: string; lab?: string};

// Keep a return target on this history entry without changing lesson progress.
function rememberEntry(event: MouseEvent<HTMLAnchorElement>) {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  const {reading, lab, resume} = event.currentTarget.dataset;
  history.replaceState({...history.state, catalogEntry: {reading, lab: lab ?? resume}}, '');
}

function ReadingSections({items, selected}: {items: Reading[]; selected?: Reading}) {
  return readingSeries.map(({name, Icon}) => {
    const articles = items.filter(item => item.series === name);
    if (!articles.length) return null;
    return <details className="chapter-readings" key={name} data-series={name} open={selected?.series === name}>
      <summary>
        <ChevronDown size={15} aria-hidden="true"/>
        <span className="index-title">{name}</span>
        <small>{articles.length} 篇</small>
      </summary>
      {articles.map((item, i) =>
        <a className="catalog-entry reading-entry" key={item.slug} data-series={name} data-reading={item.slug}
          aria-current={selected === item ? 'location' : undefined} href={readingUrl(item)} onClick={rememberEntry}>
          <Icon size={18} aria-hidden="true"/>
          <span className="lesson-code">第 {i+1} 篇</span>
          <span className="lesson-name">{item.title}</span>
          <span className="lesson-time inline-flex items-center gap-1 whitespace-nowrap tabular-nums">
            <Clock size={14} aria-hidden="true"/>{item.minutes} 分
          </span>
        </a>
      )}
    </details>;
  });
}

function VectorLabs({selected}: {selected?: string}) {
  const [expanded, setExpanded] = useState(!!selected);
  const [last, setLast] = useState<StationLink>();
  useEffect(() => {
    if (!expanded) return;
    // Validate the tab's work only when the chapter list is open.
    let active = true;
    resumeStation().then(link => {
      if (active) setLast(link);
    }).catch(() => { if (active) setLast(undefined); });
    return () => { active = false; };
  }, [expanded]);
  return <details className="chapter-labs" open={expanded} onToggle={event => setExpanded(event.currentTarget.open)}>
    <summary aria-current={selected === 'vector2d' ? 'location' : undefined}>
      <ChevronDown size={15} aria-hidden="true"/>
      <span className="index-title">{vectorRoom.title}</span>
      <small>{vectorExperiments.length} 項</small>
    </summary>
    {vectorExperiments.map((item, i) =>
      <a key={item.id} className="catalog-entry lab-entry" href={item.href} data-lab={item.id}
        aria-current={selected === item.id ? 'location' : undefined} onClick={rememberEntry}>
        <FlaskConical size={18} aria-hidden="true"/>
        <span className="lesson-code">第 {i+1} 項</span>
        <span className="lesson-name">{item.title}</span>
        <span className="lesson-time">{item.topic}</span>
      </a>
    )}
    {last && <a className="lab-resume" href={last.href} data-resume={last.id} onClick={rememberEntry}>
      接續上次實驗 · {last.title} <ArrowRight size={16} aria-hidden="true"/>
    </a>}
  </details>;
}

function Chord() {
  const [d, setD] = useState(3);
  const y = -d * 15;
  const x = Math.sqrt(Math.max(0, 75 ** 2 - y ** 2));
  const result = Math.abs(d) === 5 ? '相切・1 個交點' : x ? '相交・2 個交點' : '相離・沒有交點';
  return <figure className="chord">
    <svg viewBox="-190 -108 380 216" role="img" aria-label={`半徑為 5 的圓與直線，${result}`}>
      <defs><pattern id="grid" width="15" height="15" patternUnits="userSpaceOnUse">
        <path d="M15 0H0V15" fill="none" stroke="#92a4cb" opacity=".33"/>
      </pattern></defs>
      <rect x="-190" y="-108" width="380" height="216" fill="url(#grid)"/>
      <path d="M-178 0H178 M0 -102V102" stroke="#8899bf" strokeDasharray="4 4"/>
      <circle r="75" stroke="#3649a6" strokeWidth="2" fill="#526bdd" fillOpacity=".07"/>
      <circle r="3" fill="#203879"/>
      <g transform="rotate(-22)">
        <path d={`M-155 ${y}H155`} stroke="#bc5126" strokeWidth="2"/>
        {x > 0 && <path d={`M${-x} ${y}H${x}`} stroke="#bc5126" strokeWidth="4"/>}
        {Math.abs(d) <= 5 && (x ? [-x,x] : [0]).map(v =>
          <circle key={v} cx={v} cy={y} r="5" fill="#bc5126" stroke="white" strokeWidth="2"/>)}
      </g>
      <path d="M0 0L45 60" stroke="#3649a6" strokeWidth="1.5"/>
      <text x="29" y="28" fill="#3649a6" fontFamily="Georgia" fontStyle="italic">r = 5</text>
    </svg>
    <label>移動直線<input type="range" min="-6" max="6" value={d} onChange={e => setD(+e.target.value)} aria-label="移動直線"/>
      <output>{result}</output></label>
  </figure>;
}

export function HomePage({aids, starMap, onNavigate, catalog = false, reading, lab}: CatalogEntry & {
  catalog?: boolean;
  aids: AidItem[]; starMap: StarMap; onNavigate: (hash: string) => void;
}) {
  const [{current, progress}] = useState(readingState);
  const [entry] = useState<CatalogEntry>(() => history.state?.catalogEntry ?? {reading, lab});
  const selection = readings.find(r => r.slug === entry.reading);
  const labId = entry.lab === 'room' ? 'vector2d' : entry.lab;
  const selectedLab = !selection && (labId === 'vector2d' || vectorExperiments.some(e => e.id === labId)) ? labId : undefined;
  const location = selection ? primaryLesson(selection) : selectedLab ? vectorChapter : current;
  const [volume, setVolume] = useState(location?.volume ?? shelf[0]);
  const [open, setOpen] = useState(location?.chapter.name ?? '');
  const pct = Math.round((progress[current?.key] ?? 0) * 100);
  const stars = sumStarStats(aids, starMap);
  const index = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    if (!catalog && !selection && !selectedLab) return;
    const target = index.current?.querySelector<HTMLElement>('[aria-current="location"]') ?? index.current;
    if (selectedLab) target?.focus({preventScroll:true});
    target?.scrollIntoView({block: 'center'});
  }, [catalog, selection, selectedLab]);
  return <div className="library">
    <header><div className="wrap">
      <a href="#/" className="brand"><Shapes size={25}/>杰出數材</a>
      <nav aria-label="主選單">
        <a href="#/book" onClick={() => catalog && index.current?.scrollIntoView()}>互動活課本</a><a href="#/search">數學實驗室</a>
        <button onClick={() => document.getElementById('tools')?.focus()}>工具箱</button>
        <a href="#/guide">教學指南</a>
      </nav>
    </div></header>
    <main className="wrap">
      <section className="cover">
        <div>
          <p className="kicker"><BookOpen size={18}/> 高中數學　／　{current?.volume.label}</p>
          <h1>互動活課本</h1>
          {current && <>
            <p className="headline">{current.lesson.code}　{current.lesson.title}</p>
            <div className="actions">
              <a className="read" href={current.href}>{pct === 100 ? '回讀本課' : pct ? '繼續學習' : '開始閱讀'}<ArrowRight size={18}/></a>
              {pct > 0 && <span>本課 {pct}%</span>}
              <a href="#/book" onClick={() => catalog && index.current?.scrollIntoView()}>課本目錄</a>
            </div>
          </>}
        </div>
        <Chord/>
      </section>
      <div className="layout">
        <section className="book-index" ref={index}>
          <h2><BookOpen/>課本目錄</h2>
          <div className="volumes" role="group" aria-label="選擇冊別">
            {shelf.map(v => <button key={v.id} aria-pressed={v === volume} onClick={() => {
              setVolume(v);
              setOpen(v === featuredLesson?.volume ? featuredLesson.chapter.name : '');
            }}>{v.shortLabel}</button>)}
          </div>
          {volume.chapters.map((chapter,i) => {
            const expanded = open === chapter.name;
            const featured = chapter === featuredLesson?.chapter;
            const extensions = readings.filter(item=>primaryLesson(item).chapter===chapter);
            const selected = selection && extensions.includes(selection) ? selection : undefined;
            const hasLab = chapter === vectorChapter?.chapter;
            const inExtension = !!selected || (hasLab && !!selectedLab);
            const activeSection = current?.chapter === chapter ? current.section : featured ? featuredLesson?.section : undefined;
            const count = chapter.lessons.length;
            return <article key={volume.id+chapter.name}>
              <h3><button aria-expanded={expanded} onClick={() => setOpen(expanded ? '' : chapter.name)}>
                <span className="number">{String(i+1).padStart(2,'0')}</span>
                <span className="index-title">{chapter.name === '指數與常用對數' ? '指數與對數' : chapter.name}</span>
                {featured ? <LessonSummary lessons={chapter.lessons}/> : <small className="chapter-status">開發中</small>}
                <ChevronDown size={17} aria-hidden="true"/>
              </button></h3>
              {expanded && <div className="sections">
                {!count && <p>{chapter.subUnits.map(s=>s.name).join('、')}</p>}
                {chapter.sections.map(s =>
                  <details key={s.slug} open={!inExtension && s === activeSection}>
                    <summary>
                      <ChevronDown size={15} aria-hidden="true"/>
                      <span>{s.code}　<span className="index-title">{s.title}</span></span>
                      {featured && <LessonSummary lessons={s.lessons}/>}
                    </summary>
                    {s.lessons.map(l => {
                      const ratio = progress[lessonProgressKey(s.slug,l.id)] ?? 0;
                      const status = ratio>=0.999 ? '已完成' : ratio>0 ? '已完成 '+Math.round(ratio*100)+'%' : '尚未開始';
                      const isCurrent = !inExtension && current?.lesson === l;
                      return <a className="catalog-entry lesson" key={l.id} aria-current={isCurrent ? 'location' : undefined}
                        href={`#/book/${s.slug}/${l.id}`}>
                        <span className="lesson-progress" title={status}>
                          <PieProgressRing progress={ratio} isCurr={isCurrent} isLive={l.status==='live'}/>
                          <span className="sr-only">{status}　</span>
                        </span>
                        <span className="lesson-code">{l.code}</span>
                        <span className="lesson-name">{l.extension && '延伸 · '}{l.title}</span>
                        <LessonTime lesson={l} compact/>
                      </a>;
                    })}
                  </details>
                )}
                <ReadingSections items={extensions} selected={selected}/>
                {hasLab && <VectorLabs selected={selectedLab}/>}
              </div>}
            </article>;
          })}
        </section>
        <aside>
          <section className="lab">
            <h2><FlaskConical/>數學實驗室</h2>
            <form role="search" onSubmit={e => {
              e.preventDefault();
              const q = String(new FormData(e.currentTarget).get('q')).trim();
              onNavigate('#/search?q='+encodeURIComponent(q));
            }}><input name="q" aria-label="搜尋教具" placeholder="搜尋教具或課綱"/><button aria-label="搜尋"><Search size={18}/></button></form>
            <div className="grades">{GRADES.map(g=><a key={g.id} href={'#/grade/'+encodeURIComponent(g.id)}>{g.shortLabel}</a>)}</div>
            <div className="stats"><a href="#/search">全部 {aids.length} 款 <ArrowRight size={16}/></a><span><Star size={14}/>{stars.earned} / {stars.max}</span></div>
          </section>
          <section id="tools" tabIndex={-1}>
            <h2><Wrench/>工具箱 <small>GeoGebra</small></h2>
            {tools.map(([path,title,Icon])=><a key={path} href={'https://www.geogebra.org/'+path} target="_blank" rel="noopener noreferrer">
              <Icon size={18}/>{title}<ArrowUpRight size={16}/><span className="sr-only">另開分頁</span>
            </a>)}
          </section>
        </aside>
      </div>
    </main>
  </div>;
}
