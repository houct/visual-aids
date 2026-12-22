import type { ReactNode } from 'react';
import { GuidedLesson } from '../components/guidedReading/GuidedLesson';
import { IllustrationClock,useIllustration } from '../components/guidedReading/Illustration';
import { useGuidedReading } from '../components/guidedReading/useGuidedReading';
import type { Preferences } from '../components/guidedReading/GuideSound';
import { vectorSketch,vectorDefinition } from './VectorGlossary';
import { advanceGuide,fullGuide,vectorSections } from './vectorFinal';

export function SelfStudy({id,children}:{id:string;children:ReactNode}){
  const {handOver}=useIllustration();
  return <section id={id} className="vb-study" onPointerDownCapture={handOver} onFocusCapture={handOver}
    onKeyDownCapture={handOver} onClickCapture={handOver}>{children}</section>;
}

const layout={panels:'.vb-figure',frame:'.book-prose,.vb-figure,.worked-line,.vb-equation,.vb-align'};
const glossary={diagram:vectorSketch,describe:vectorDefinition};

export function VectorGuide({prefs,children}:{prefs:Preferences;children:ReactNode}){
  const g=useGuidedReading(fullGuide,advanceGuide,prefs.speed);
  return <GuidedLesson guide={g} sections={vectorSections} voice="女聲 1" description="觀念導讀"
    note="點耳機只聽一段。拖動或作答會暫停。" className="vb-guide"
    layout={layout} captions={prefs.captions} glossary={glossary}>
    {focus=><IllustrationClock guide={g} focus={focus}>{children}</IllustrationClock>}
  </GuidedLesson>;
}
