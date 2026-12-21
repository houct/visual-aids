import type { ReactNode } from 'react';
import { ExampleCard } from '../LessonBlocks';
import { Listen } from './GuidedLesson';
import './workedExample.css';

// Keep all the lines on the page. The lesson's audio clock only moves the emphasis.
type Line = {
  id: string;
  body: ReactNode;
  // Omit lhs for prose. An empty lhs continues the preceding equality.
  lhs?: ReactNode;
  note?: ReactNode;
};

export function WorkedExample({num, title, from, active, problem, figure, lines}:{
  num:number; title:string; from?:number; active?:string; problem:ReactNode; figure?:ReactNode; lines:Line[];
}){
  const mark=(id:string)=>({
    'data-line':id, 'aria-current':active===id?'step' as const:undefined,
  });
  return <section className="worked-example" aria-label={`例題 ${num}　${title}`}>
    <ExampleCard num={num} label="例題" figureBeforeSolution={!!figure}
      figure={figure&&<div className="worked-figure">{figure}</div>}
      title={<>{title}{from!==undefined&&<Listen from={from}/>}</>}
      problem={<div className="worked-line" {...mark('problem')}>{problem}</div>}
      solution={<div className="worked-solution">
        {lines.map(({id,body,lhs,note})=>
          <div key={id} className={'worked-line'+(lhs===undefined?'':' worked-equation')} {...mark(id)}>
            {lhs===undefined?body:<>
              <span className="worked-lhs">{lhs}</span>
              <span className="worked-rhs">{body}</span>
            </>}
            {note&&<span className="worked-note">{note}</span>}
          </div>)}
      </div>}/>
  </section>;
}
