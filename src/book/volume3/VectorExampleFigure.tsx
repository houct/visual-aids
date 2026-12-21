import { useLessonLinks } from '../components/guidedReading/FigureReferences';
import { Arrow, green, indigo, ochre } from './VectorPlane';
import './vectorExample.css';

// Each square is one coordinate unit. Keep the endpoint labels outside the grid.
function ExampleGrid(){
  return <g aria-hidden="true" stroke="#d4d6cf" strokeWidth=".9">
    {Array.from({length:6},(_,i)=><path key={'x'+i} d={'M'+(30+i*36)+' 26V182'}/>)}
    {Array.from({length:5},(_,i)=><path key={'y'+i} d={'M14 '+(32+i*36)+'H226'}/>)}
  </g>;
}

// Hit regions include the labels and stay fixed regardless of the active cue.
export function VectorExampleFigure({spoken}:{spoken?:string}){
  const {active,link}=useLessonLinks();
  const focus=spoken||active;
  const lit=(...ids:string[])=>ids.includes(focus)?1:0;
  return <svg className="ve-triangle" viewBox="0 0 240 214" role="img"
    aria-label="從 A (−2, 1) 指向 B (−5, 5)，向左 3 格、向上 4 格，長度 5"
    data-refs="exA exB exX exY exVector exSquares exLength" data-focus={focus}>
    <g pointerEvents="none">
      <ExampleGrid/>
      <g className="ve-highlights" fill="none" strokeWidth="10" strokeLinecap="round">
        <path d="M174 176H66" stroke="#91d6c3" opacity={lit('exX','exSquares')}/>
        <path d="M66 176V32" stroke="#fbc59a" opacity={lit('exY','exSquares')}/>
        <path d="M174 176L66 32" stroke="#ffda79" opacity={lit('exVector','exLength','exSquares')}/>
        <circle cx="174" cy="176" r="10" stroke="#ffda79" opacity={lit('exA','exEnds')}/>
        <circle cx="66" cy="32" r="10" stroke="#ffda79" opacity={lit('exB','exEnds')}/>
      </g>
      <path d="M66 165H77V176" fill="none" stroke="#939d8f" strokeWidth="1.2"/>
      <path d="M174 176H66" stroke={green} strokeWidth="1.7" strokeDasharray="5 4"/>
      <path d="M66 176V32" stroke={ochre} strokeWidth="1.7" strokeDasharray="5 4"/>
      <path d="M66 176l9 -3.6v7.2Z" fill={green}/>
      <path d="M66 32l-3.6 9h7.2Z" fill={ochre}/>
      <Arrow start={[174,176]} end={[66,32]} color={indigo} size={.72}/>
      <g fontSize="17" fontWeight="500" fill={indigo}>
        <text x="60" y="21">B (−5, 5)</text>
        <text x="155" y="201">A (−2, 1)</text>
        <text x="120" y="201" textAnchor="middle" fill={green}>−3</text>
        <text x="48" y="93" textAnchor="middle" fill={ochre}>4</text>
        <text x="151" y="93" textAnchor="middle">5</text>
      </g>
    </g>
    <g fill="transparent">
      <path {...link('exSquares')} d="M66 32L174 176H66Z"/>
      <path {...link('exVector')} d="M174 176L66 32" fill="none" stroke="transparent" strokeWidth="28"/>
      <rect {...link('exX')} x="76" y="163" width="75" height="50"/>
      <rect {...link('exY')} x="18" y="54" width="60" height="100"/>
      <rect {...link('exLength')} x="128" y="65" width="48" height="44"/>
      <rect {...link('exA')} x="151" y="156" width="89" height="58"/>
      <rect {...link('exB')} x="38" y="0" width="111" height="49"/>
    </g>
  </svg>;
}
