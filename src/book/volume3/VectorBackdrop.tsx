import { WorkedExample } from '../components/guidedReading/WorkedExample';
import { FigureRef, useLessonLinks } from '../components/guidedReading/FigureReferences';
import { Tex } from '../components/MathFormula';
import { Arrow, green, indigo } from './VectorPlane';
import { setA, setB, setC, setD, coords, type Point } from './vectorModel';

const project=([x,y]:Point):Point=>[154+x*29,76-y*29];

function BackdropFigure(){
  const {active,link}=useLessonLinks();
  const ab=active==='setAB',cd=active==='setCD';
  const a=project(setA), b=project(setB), c=project(setC), d=project(setD);
  return <figure className="v-set-plot">
    <svg viewBox="0 0 300 232" role="img" data-refs="setAB setCD" aria-label="布景上兩個記號 A、C 平移到 B、D。兩支箭頭都向右 5 格，向下 3 格。">
      <g stroke="#d3d7ce" strokeWidth="1" fill="none">
        {[-4,-3,-2,-1,0,1,2,3,4].map(i=><path key={i} d={'M'+(154+i*29)+' 18V206'}/>)}
        {[-4,-3,-2,-1,0,1,2].map(i=><path key={i} d={'M26 '+(76-i*29)+'H272'}/>)}
        <path d="M18 76H280 M154 206V10" stroke="#858781" strokeWidth="1.4"/>
        <path d="M273 73l7 3-7 3 M151 17l3-7 3 7" stroke="#858781" strokeWidth="1.5"/>
        <path d={'M'+a+'L'+c+'M'+b+'L'+d} stroke="#818b89" strokeDasharray="5 4" strokeWidth="1.5"/>
      </g>
      <g fill="#595f61" fontFamily="Georgia,serif" fontSize="17" fontStyle="italic">
        <text x="284" y="81">x</text><text x="163" y="16">y</text><text x="161" y="68">O</text>
      </g>
      <g {...link('setAB')}>
        <path d={'M'+a+'L'+b} stroke={ab?'#ffda79':'transparent'} strokeWidth="18" strokeLinecap="round"/>
        <Arrow start={a} end={b} color={indigo} size={.8}/>
        <g fontSize="16" fill={indigo} paintOrder="stroke" stroke="#f5f3eb" strokeWidth="4">
          <text x="36" y="37">A (−2, 1)</text><text x="215" y="157">B (3, −2)</text>
        </g>
      </g>
      <g {...link('setCD')}>
        <path d={'M'+c+'L'+d} stroke={cd?'#ffda79':'transparent'} strokeWidth="18" strokeLinecap="round"/>
        <Arrow start={c} end={d} color={green} size={.8}/>
        <g fontSize="16" fill={green} paintOrder="stroke" stroke="#f5f3eb" strokeWidth="4">
          <text x="8" y="95">C (−4, −1)</text><text x="179" y="216">D (x, y)</text>
        </g>
      </g>
    </svg>
    <figcaption>圖 4　布景上兩個記號的位移</figcaption>
  </figure>;
}

export function SetExample(){
  return <>
    <h2 className="c3-heading">用相等向量找未知點</h2>
    <p className="book-prose mt-2">推動一塊布景，讓它沿著地板平移。只要知道其中一個記號移到哪裡，就能找出其他記號的新位置。為什麼？</p>
    <WorkedExample num={2} title="由位移找終點" figure={<BackdropFigure/>}
      problem={<>布景平移後，第一個記號從 <Tex math={'A='+coords(setA)}/> 移到 <Tex math={'B='+coords(setB)}/>，第二個記號從 <Tex math={'C='+coords(setC)}/> 移到 D。求 D 的坐標。</>}
      lines={[
        {id:'move',body:<>先算第一個記號的位移。</>},
        {id:'known',lhs:<FigureRef id="setAB"><Tex math="\overrightharpoon{AB}"/></FigureRef>,body:<Tex math="=(3-(-2),-2-1)"/>},
        {id:'step',lhs:null,body:<Tex math="=(5,-3)"/>},
        {id:'same',body:<>平移時，每個記號的位移都相同。設 <Tex math="D=(x,y)"/>，則</>},
        {id:'relation',lhs:<FigureRef id="setCD"><Tex math="\overrightharpoon{CD}"/></FigureRef>,body:<Tex math="=\overrightharpoon{AB}"/>},
        {id:'equation',body:<>把 D 的坐標減去 C 的坐標，得到 <Tex math="(x-(-4),\,y-(-1))"/>，所以<Tex display math="(x+4,\,y+1)=(5,-3)"/></>},
        {id:'solve',body:<>比較兩個分量，<Tex math="x+4=5"/>、<Tex math="y+1=-3"/>，解得 <Tex math={'D='+coords(setD)}/>。</>},
        {id:'verify',body:<><b>驗算</b>　從 C 向右 5 格、向下 3 格，恰好走到 <Tex math={coords(setD)}/>。</>},
      ]}/>
    <p className="book-prose"><b>如果只知道終點呢？</b>　試著從 D 走回 C。把原來的兩個分量都變號，向左 5 格、向上 3 格，就回到 <Tex math={coords(setC)}/>。</p>
  </>;
}
