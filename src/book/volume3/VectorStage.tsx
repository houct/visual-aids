import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { FigureRef, useLessonLinks } from '../components/guidedReading/FigureReferences';
import { Tex } from '../components/MathFormula';
import { Arrow, green, indigo, ochre } from './VectorPlane';
import { ab, c, target, type Point } from './vectorModel';

const place=([x,y]:Point):Point=>[47+36*x,123-36*y];
const origin=place([0,0]), start=place(c), fixed=place(ab), moved=place(target);

function Rehearsal({second,run}:{second:boolean;run:number}){
  const {active,link}=useLessonLinks();
  const from=second?start:origin;
  const rays=second?[
    {id:'fixed',to:fixed,color:ochre,label:'甲 T'},
    {id:'moved',to:moved,color:green,label:'乙 D'},
  ]:[{id:'together',to:fixed,color:indigo,label:'T (3, 2)'}];
  return <figure>
    <figcaption>{second?'第二次':'第一次'}<span>{second?'從 C (1, −1) 出發':'從原點 O 出發'}</span></figcaption>
    <svg viewBox="-3 -7 267 196" role="img" data-refs={second?'fixed moved':'together'}
      aria-label={second?'從 C 出發，甲到 T (3, 2)，乙到 D (4, 1)':'從原點出發，兩個光點同時抵達 T (3, 2)'}>
      <g fill="none" stroke="#d5deda" strokeWidth="1">
        {[1,2,3,4,5].map(n=><path key={n} d={'M'+(47+36*n)+' 15V159'}/>)}
        {[15,51,87,159].map(y=><path key={y} d={'M29 '+y+'H227'}/>)}
        <path d="M23 123H241 M47 173V8" stroke="#71848c" strokeWidth="1.3"/>
        <path d="M234 120l7 3-7 3 M44 15l3-7 3 7" stroke="#71848c" strokeWidth="1.5"/>
      </g>
      <g fill="#506775" fontSize="14" textAnchor="middle">
        {[1,2,3,4,5].map(n=><text key={n} x={47+36*n} y="178">{n}</text>)}
        <text x="31" y="92">1</text><text x="31" y="56">2</text><text x="30" y="164">−1</text>
        <g fontFamily="Georgia,serif" fontSize="17" fontStyle="italic">
          <text x="250" y="128">x</text><text x="61" y="14">y</text><text x="33" y="140">O</text>
          {second&&<text x="64" y="153">C</text>}
        </g>
      </g>
      {rays.map(({id,to,color,label})=>{
        const path='M'+from+'L'+to;
        const lit=active===id;
        return <g key={id} {...link(id)}>
          <path d={path} stroke={color} strokeWidth="15" strokeLinecap="round" opacity={lit?.18:0}/>
          <Arrow start={from} end={to} color={color} size={.83}/>
          <circle cx={to[0]} cy={to[1]} r={lit?14:10} fill={color} fillOpacity=".13"/>
          <text x={to[0]+5} y={to[1]-12} fill={color} fontWeight="700" fontSize="16"
            stroke="#f7f9f5" strokeWidth="4" paintOrder="stroke">{label}</text>
          <path d={path} stroke="transparent" strokeWidth="24"/>
          {run>0&&<circle key={run} cx={from[0]} cy={from[1]} r="7" className="v-stage-spot"
            style={{transform:'translate('+(to[0]-from[0])+'px,'+(to[1]-from[1])+'px)'}} fill={color} stroke="#fff" strokeWidth="2"/>}
        </g>;
      })}
      <circle cx={from[0]} cy={from[1]} r="4" fill="white" stroke="#435364" strokeWidth="2" pointerEvents="none"/>
    </svg>
  </figure>;
}

export function StageOpening(){
  const [run,setRun]=useState(0);
  return <section id="rehearsal" className="v-stage">
    <h2 className="c3-heading">同樣是 (3, 2)，光點會重合嗎？</h2>
    <p className="book-prose">校慶彩排，兩位燈光師各拿到一張寫著 <Tex math="(3,2)"/> 的紙條。舞台地板上，每格邊長 1 公尺。</p>
    <div className="v-directions">
      <p className="book-prose"><FigureRef id="fixed">甲</FigureRef><span>把光點移到坐標為 <Tex math="(3,2)"/> 的位置。</span></p>
      <p className="book-prose"><FigureRef id="moved">乙</FigureRef><span>從原來的位置向右移 3 格、向上移 2 格。</span></p>
    </div>
    <div className="v-pair-plots"><Rehearsal run={run} second={false}/><Rehearsal run={run} second/></div>
    <div className="v-replay"><button type="button" className="c3-link" onClick={()=>setRun(r=>r+1)}><RotateCcw size={15}/>重播兩次彩排</button></div>
    <p className="book-prose">第一次，兩個光點都落在 <FigureRef id="together">T (3, 2)</FigureRef>。第二次只換了出發點，甲的光點仍落在 T，乙的卻到了 D。兩人讀的是同一對數，差別在哪裡？</p>
  </section>;
}

export function StageReturn(){
  return <div className="v-return">
    <h3 className="vi-subhead">回到彩排，為什麼第一次看不出差別？</h3>
    <p className="book-prose">從原點出發，<Tex math="T=(3,2)"/>，而 <Tex math="\overrightharpoon{OT}=(3,2)"/>。甲指定終點，乙指定移動的方式，結果剛好相同。換到 <Tex math="C=(1,-1)"/> 出發，兩種讀法就分開了。</p>
    <table aria-label="第二次彩排的終點和位移">
      <thead><tr><th>第二次</th><th>終點</th><th>位移</th><th>位移大小</th></tr></thead>
      <tbody>
        <tr><th>甲</th><td>T (3, 2)</td><td>(2, 3)</td><td><Tex math="\sqrt{13}"/></td></tr>
        <tr><th>乙</th><td>D (4, 1)</td><td>(3, 2)</td><td><Tex math="\sqrt{13}"/></td></tr>
      </tbody>
    </table>
    <p className="book-prose">如果導演只問「光點離出發點多遠」，就能知道誰照到 T 嗎？兩個光點都離 C <Tex math="\sqrt{13}"/> 公尺，因為 <Tex math="2^2+3^2=3^2+2^2"/>。要分辨兩次位移，還得看<b>方向</b>。</p>
  </div>;
}

const lights:Point[]=[[40,116],[140,116],[240,116],[90,29.4],[190,29.4],[290,29.4]];
const edges=[[0,3,'lampAD'],[1,4,'lampBE'],[2,5,'lampCF'],[1,3,'lampBD']] as const;
export function StageLights(){
  const {active,link}=useLessonLinks();
  return <div className="v-lamps">
    <div>
      <h3 className="vi-subhead">換個位置，還是同一個向量嗎？</h3>
      <p className="book-prose">六盞地燈排成四個全等的正三角形。沿著小三角形的邊，還有哪些箭頭代表 <FigureRef id="lampAD"><Tex math="\overrightharpoon{AD}"/></FigureRef>？</p>
    </div>
    <svg viewBox="0 0 330 148" role="img" aria-label="下排 A、B、C，上排 D、E、F。AD、BE、CF 同向且等長，BD 指向左上。"
      data-refs="lampAD lampBE lampCF lampBD">
      <path d="M40 116H240L290 29.4H90L40 116 M90 29.4L140 116 190 29.4 240 116"
        fill="none" stroke="#94a7ac" strokeWidth="1.8"/>
      {lights.map(([x,y],i)=><g key={i}>
        <circle cx={x} cy={y} r="4" fill="white" stroke="#415c6b" strokeWidth="2"/>
        <text x={x} y={y+(i<3?23:-10)} textAnchor="middle" fontFamily="Georgia,serif" fontStyle="italic" fontSize="19" fill="#283951">{'ABCDEF'[i]}</text>
      </g>)}
      {edges.map(([i,j,id])=><g key={id} {...link(id)}>
        <path d={'M'+lights[i]+'L'+lights[j]} strokeWidth="26" stroke={active===id?'#ffdd87':'transparent'} opacity=".62"/>
        {(i===0||active===id)&&<Arrow start={lights[i]} end={lights[j]} size={.84} color={id==='lampBD'?ochre:green}/>}
      </g>)}
    </svg>
    <p className="book-prose">把這支箭頭平移，讓 A 落在 B，尖端就落在 E。從 C 出發，尖端就落在 F。因此 <Tex math="\overrightharpoon{AD}"/><span> = </span><FigureRef id="lampBE"><Tex math="\overrightharpoon{BE}"/></FigureRef><span> = </span><FigureRef id="lampCF"><Tex math="\overrightharpoon{CF}"/></FigureRef>。<FigureRef id="lampBD"><Tex math="\overrightharpoon{BD}"/></FigureRef> 雖然一樣長，卻朝左上方。</p>
    <details className="v-aside">
      <summary>延伸思考　沿邊可以畫出幾種向量？</summary>
      <p className="book-prose">只取每個小三角形的邊，兩個方向都畫，相等的向量只算一次。</p>
      <p className="book-prose">先按走向分成水平、右上斜、左上斜三類。每一類都有兩個相反的方向，邊長又都相同，所以共有 <Tex math="3\times 2=6"/> 種。</p>
    </details>
  </div>;
}
