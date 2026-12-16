import type { Checkpoint } from './checkpoints';
import type { Exercise, MicroLesson } from './chapter3/types';

// Estimated effort in seconds, not a timer. Reading is credited at the associated
// interaction. A choice, a diagram, a calculation and a written argument take different effort.
const effort = { read:0, choice:12, figure:25, blank:30, explain:40 };
type Activity = [done:boolean | number, action:keyof typeof effort, readingSeconds:number];

export function lessonProgress(finished:boolean, activities:Activity[]):number {
  if (finished) return 1;
  let done=0, total=0;
  for (const [reached,kind,reading] of activities) {
    const weight=reading+effort[kind];
    total+=weight;
    done+=Number(reached)*weight;
  }
  // The final check unlocks 100%. Store the same whole percentage the header shows.
  return total ? Math.min(99,Math.round(done*100/total))/100 : 0;
}

// Roughly four Chinese characters per second. Count the math students see,
// with extra reading time per formula, instead of counting TeX commands as words.
function reading(...parts:string[]) {
  let formulaSeconds=0;
  const content=parts.join('').replace(/\[\[(.+?)\]\]/g,'$1')
    .replace(/\$([^$]+)\$/g,(_,tex:string)=>{
      formulaSeconds++;
      return tex.replace(/\\[a-zA-Z]+/g,'×').replace(/[{}]/g,'');
    });
  return content.replace(/\s/g,'').length/4+formulaSeconds;
}

function exerciseWork([problem,first,solution,second,third]:Exercise, answered:number):Activity[] {
  const work:Activity[]=[[answered>=1,'blank',reading(problem,first[0],second?'':solution)]];
  if (second) work.push([answered>=2,'blank',reading(second[0],third?'':solution)]);
  if (third) work.push([answered>=3,'blank',reading(third[0],solution)]);
  return work;
}

type GuidedState = {
  prediction:string; observed:boolean; investigated:boolean; reasoned:boolean; applying:boolean;
  worked:number; attempts:number[]; evidence?:boolean; legacyPractice?:boolean; finished:boolean;
};

export function guidedProgress(data:MicroLesson, st:GuidedState, instruction:string, checkpoint?:Checkpoint) {
  const [question,options,,feedback]=data.predict;
  // One fixed practice budget. A completed short variant earns exactly as much
  // as a completed long one. Switching questions cannot stack partial credits.
  const practiceWeight=exerciseWork(data.practice[0],0)
    .reduce((sum,[,kind,seconds])=>sum+effort[kind]+seconds,0);
  const best=st.legacyPractice?1:Math.max(...data.practice.map((ex,i)=>
    Math.min(1,(st.attempts[i]??0)/(ex[4]?3:ex[3]?2:1))));
  return lessonProgress(st.finished,[
    [!!st.prediction,'choice',reading(data.intro,question,...options)],
    [st.observed,'figure',reading(feedback,data.caption,data.task)],
    [st.investigated,'figure',reading(data.observe,data.variation[0],instruction)],
    [st.reasoned,'choice',reading(data.probe[0],...data.probe[1])],
    [st.applying,'read',reading(data.probe[3],data.rule,data.proof[0],data.conclusion??'')],
    ...exerciseWork(data.example,st.worked),
    [best,'read',practiceWeight],
    [!!st.evidence,'read',checkpoint?effort.blank+reading(checkpoint[1],checkpoint[4]):0],
    [st.finished,'explain',reading(data.transfer[0],...data.transfer[1],data.transfer[3],data.rubric)],
  ]);
}
