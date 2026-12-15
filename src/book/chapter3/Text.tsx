import { Tex } from '../components/MathFormula';
import { Term } from '../components/Term';

export function Text({s}:{s:string}) {
  return <>{s.split(/(\$[^$]+\$|\[\[.+?\]\])/g).map((part,index) => {
    if(part.startsWith('$')) return <Tex key={index} math={part.slice(1,-1)}/>;
    if(part.startsWith('[[')) return <Term key={index} id={part.slice(2,-2)}/>;
    return part;
  })}</>;
}
