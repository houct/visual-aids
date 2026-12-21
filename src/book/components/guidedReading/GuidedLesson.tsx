import { createContext, useContext, type ComponentProps, type ReactNode } from 'react';
import { Headphones, Play } from 'lucide-react';
import { useBeforeReadingJump } from '../LessonOutline';
import { GuideBar } from './GuideBar';
import { ReadingGlossary } from './ReadingGlossary';
import { ReferenceContext, useReferences, type ReferenceLayout } from './FigureReferences';
import type { Captions, useGuidedReading } from './useGuidedReading';

export type GuideSection<Id extends string>={from:number;title:string;start:Id};
type LocalSection={title:string;play:()=>void;current:boolean;disabled:boolean};
const ListenContext=createContext<((beat:number)=>LocalSection|undefined)|null>(null);

// The reading passage and the full lesson use one player and one audio clock.
export function Listen({from}:{from:number}){
  const section=useContext(ListenContext)?.(from);
  if(!section)return null;
  const title='只聽這段，'+section.title;
  return <button type="button" className="vn-listen" data-vn-from={from}
    disabled={section.disabled} aria-current={section.current?'step':undefined}
    aria-label={title} title={title} onClick={section.play}>
    <Headphones size={16} aria-hidden/>
  </button>;
}

type Props<Id extends string>={
  guide:ReturnType<typeof useGuidedReading<Id>>;
  sections:readonly GuideSection<Id>[];
  voice:string;description:string;note:string;captions:Captions;
  onSkipTask?:()=>void;
  layout:ReferenceLayout;className?:string;task?:string;
  glossary?:Pick<ComponentProps<typeof ReadingGlossary>,'diagram'|'describe'>;
  children:(focus:string)=>ReactNode;
};

export function GuidedLesson<Id extends string>({guide:g,sections,voice,description,note,captions,
  layout,className='',task,glossary,children,onSkipTask}:Props<Id>){
  const {step,reading}=g;
  useBeforeReadingJump(()=>{
    if(step?.kind==='speech'){if(!g.paused)g.pause()}
    else if(step)g.stop();
  });
  const beat=step?.beat??0;
  const refs=useReferences(layout,reading,step?.kind==='speech'?g.pause:undefined);
  const focus=reading?refs.active||(step?.kind==='task'||step?.kind==='think'?g.focus:''):g.focus;
  const current=sections.filter(s=>s.from<=beat).pop();
  const lookup=(from:number)=>{
    const section=sections.find(s=>s.from===from);
    if(section)return {title:section.title,current:section===current,disabled:section===current&&!reading,play:()=>g.listen(section.start,true)};
  };
  return <div className={'vn-root '+className} ref={g.root} data-manual-scroll="true"
    data-vn-beat={reading?0:beat} data-reading={reading} data-point={focus}
    data-file={g.id} data-task={task} data-vn-part={g.part}>
    <div className="vn-entry" role="group" aria-label="語音解說">
      <button className="vn-main" type="button" disabled={g.guided} onClick={()=>g.listen(sections[0].start,false)}>
        <Play size={15} fill="currentColor" aria-hidden/>開始導讀
      </button>
      <span>{voice} · {description}<span>　{note}</span></span>
    </div>
    <ListenContext.Provider value={lookup}>
      <ReferenceContext.Provider value={refs}>
        <ReadingGlossary reading={reading} pause={g.pause} {...glossary}>
          {children(focus)}
        </ReadingGlossary>
      </ReferenceContext.Provider>
    </ListenContext.Provider>
    <audio ref={g.audio} preload="none"/>
    <GuideBar guide={g} captions={captions} onSkipTask={onSkipTask}/>
  </div>;
}
