import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';

const steps = [
  ['截出一段邊長','以 A 為圓心，AB 為半徑畫弧，交 AC 於 E。藍色的 AE 跟 AB 一樣長，橘色的 EC 是剩下的一段。'],
  ['作垂線，連接 AF','過 E 作 AC 的垂線，交 BC 於 F。現在有兩個直角三角形，共用同一條斜邊 AF。'],
  ['沿 AF 對摺','兩個直角三角形共用斜邊，且 AB = AE，所以全等。摺過去時，B 落在 E，BF 正好蓋住 EF。'],
  ['找出三段等長的線','在三角形 ECF 中，E 處是直角，C 處是 45°。這是等腰直角三角形，所以 EF = EC。加上剛才的全等，三段一樣長。'],
  ['補出小正方形','沿 EC 和 EF 補上頂點 G。原圖的 CF 成了小正方形 ECGF 的對角線。點選圖下的 EC 和 CF，看看它們各有多長。'],
  ['再做一次','把小正方形轉正、放大來看。從 F 出發，在對角線 FC 上截出一段邊長，又能作出更小的正方形。放大的只有畫面，量尺始終不換。'],
];
const a=200, e=a/Math.SQRT2, f=2*(a-e);
const points=[
  ['A',0,a,-16,18],['B',a,a,6,16],['C',a,0,3,-9],['D',0,0,-19,-6],
  ['E',e,a-e,-21,-5],['F',a,f,11,15],['G',2*a-e,a-e,9,6],
] as const;
const pieces=[
  ['EC',`M${e} ${a-e}L200 0`,'對角線減去一邊，EC = d − a。'],
  ['BF = EF',`M200 200V${f}L${e} ${a-e}`,'沿 AF 摺疊，點 B 落在 E，這兩條綠色線段完全重合。'],
  ['EF = EC',`M200 ${f}L${e} ${a-e}L200 0`,'兩條直角邊對著相等的角，所以等長。'],
  ['CF',`M200 0V${f}`,'從 BC 扣掉 BF，CF = a − (d − a)。'],
] as const;
const square=`200,0 ${2*a-e},${a-e} 200,${f} ${e},${a-e}`;
const legs=`M200 200V${f}L${e} ${a-e}L200 0`;
const arc=`M200 200A200 200 0 0 0 ${e} ${a-e}`;

function Diagram({step,t,focus,guides}:{step:number;t:number;focus:number;guides:boolean}){
  // B and E are mirror images about AF. Orthographic projection of the hinge rotation.
  const u = (1-Math.cos(Math.PI*t))/2;
  const foldX=a+(e-a)*u, foldY=a-e*u;
  const zoom=step===5?Math.min(1,t*1.6):0;
  const draw=(i:number)=>step===i?1-t:0;
  const detail=focus!==-1;
  return <svg className="ra-diagram" viewBox="-28 -26 322 262" role="img" aria-label={detail?pieces[focus][2]:steps[step][1]}>
    <defs><pattern id="proof-grid" patternUnits="userSpaceOnUse" width="16" height="16"><path d="M0 16V0H16" fill="none" stroke="#b6a479" strokeWidth=".45"/></pattern></defs>
    <rect x="-28" y="-26" width="322" height="262" fill="url(#proof-grid)" opacity=".5"/>
    <g transform={`translate(200 0) scale(${Math.pow(Math.SQRT2+1,zoom)}) rotate(${45*zoom}) translate(-200 0)`}>
      <g opacity={1-zoom}>
        <rect width="200" height="200" fill="#fff9e9" stroke="#69543b" strokeWidth="1.8"/>
        {step>=1&&<g fill="#9fbfd7" fillOpacity=".37">
          <polygon points={`0,200 200,200 200,${f}`}/>
          <polygon points={`0,200 ${e},${a-e} 200,${f}`}/>
        </g>}
        {step>=3&&<polygon points={`${e},${a-e} 200,0 200,${f}`} fill="#ffdf95"/>}
        <g fill="none" strokeWidth="2">
          <path d="M0 200L200 0" stroke="#395c78"/>
          {guides&&step<2&&<path d={arc} stroke="#a34f14" pathLength="1" strokeDasharray={step===0?'1':'.04 .03'} strokeDashoffset={draw(0)}/>}
          <path d="M0 200H200" stroke="#305d84" strokeWidth="3"/>
          <path d={`M0 200L${e} ${a-e}`} stroke="#305d84" strokeWidth="3"/>
          <path d={pieces[0][1]} stroke="#ba5215" strokeWidth="4"/>
          {step>=1&&<>
            {(guides||step===2)&&<path d={`M0 200L200 ${f}`} stroke="#305d84" pathLength="1" strokeDasharray="1" strokeDashoffset={draw(1)}/>}
            <path d={`M${e} ${a-e}L200 ${f}`} stroke="#a64b17" pathLength="1" strokeDasharray="1" strokeDashoffset={draw(1)}/>
            <path d={`M187 200v-13h13 M${e} ${a-e}l-9 9 9 9 9 -9`} stroke="#305d84" strokeWidth="1.5"/>
          </>}
          {step===2&&<polygon points={`0,200 ${foldX},${foldY} 200,${f}`} stroke="#175c86" fill="#408cb7" fillOpacity=".35"/>}
          {step>=2&&<path d={step===2?pieces[1][1]:legs} stroke="#b65118" strokeWidth="3.5"/>}
          {step===2&&<circle cx={foldX} cy={foldY} r="5" fill="#175c86"/>}
          {step>=3&&guides&&<path d="M194 157h12 M194 162h12 M166 93l9 -9 M162 89l9 -9 M164 25l10 10 M168 21l10 10" stroke="#8f4010" strokeWidth="2"/>}
        </g>
        <g fill="#413427" fontFamily="Georgia,serif" fontSize="17" fontStyle="italic">
          {points.slice(0,step===0?5:step<4?6:7).map(([name,x,y,dx,dy])=>
            <g key={name}><circle cx={x} cy={y} r="3"/><text x={x+dx} y={y+dy}>{name}</text></g>)}
          <text x="95" y="221" fill="#305d84">a</text><text x="60" y="116" fill="#305d84">a</text>
          {step===3&&<text x="185" y="51" fontSize="13" textAnchor="end">45°</text>}
        </g>
      </g>
      {step>=4&&<g>
        <polygon points={square} fill="#f5c35a" fillOpacity={.52-.25*zoom} stroke="#a64b17" strokeWidth={3-zoom*2}
          pathLength="1" strokeDasharray="1" strokeDashoffset={draw(4)}/>
        <path d={pieces[3][1]} stroke="#6f3212" strokeDasharray="4 3" strokeWidth={2-zoom}/>
      </g>}
      {step===5&&<g transform={`translate(200 0) rotate(-45) scale(${Math.SQRT2-1}) translate(-200 0)`} opacity={Math.max(0,(t-.6)*2.5)}>
        {guides&&<path d={`M0 200L200 ${f}`} stroke="#305d84" strokeWidth="2"/>}
        <path d={`M0 200L${e} ${a-e}`} stroke="#305d84" strokeWidth="3"/>
        <polygon points={square} fill="#f6ce72" stroke="#a64b17" strokeWidth="2.5"/>
        <path d={legs} stroke="#b65118" fill="none" strokeWidth="4"/>
        <path d={pieces[3][1]} stroke="#6f3212" strokeDasharray="5 3" strokeWidth="2"/>
        <g fill="#413427" fontFamily="Georgia,serif" fontSize="17" fontStyle="italic">
          <text x="-16" y="218">F</text><text x="206" y="216">G</text>
          <text x="203" y="-9">C</text><text x="-19" y="-6">E</text>
        </g>
      </g>}
      {detail&&<path d={pieces[focus][1]} stroke="#006958" strokeWidth="6" strokeLinecap="round" fill="none"/>}
    </g>
  </svg>;
}

export function Descent(){
  const [step,setStep]=useState(0);
  const [play,setPlay]=useState(false);
  const [run,setRun]=useState(0);
  const [t,setT]=useState(1);
  const [focus,setFocus]=useState(-1);
  const [guides,setGuides]=useState(true);
  function jump(next:number,auto=false){
    setFocus(-1);
    setPlay(auto);
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches) setT(0);
    setStep(next);
    setRun(r=>r+1);
  }
  useEffect(()=>{
    if (!run) return;
    let frame=0;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) setT(1);
    else {
      const start=performance.now();
      const move=(time:number)=>{
        const progress=Math.min(1,Math.max(0,(time-start)/(step===5?2300:1250)));
        setT(progress);
        if(progress<1) frame=requestAnimationFrame(move);
      };
      frame=requestAnimationFrame(move);
    }
    return ()=>cancelAnimationFrame(frame);
  },[run,step]);
  useEffect(()=>{
    if(!play)return;
    const timer=setTimeout(()=>{
      if(step===steps.length-1) setPlay(false);
      else jump(step+1,true);
    },4300);
    return ()=>clearTimeout(timer);
  },[play,step,run]);
  return <figure className="ra-panel ra-construction">
    <div className="ra-lab">
      <div className="ra-board">
        <Diagram step={step} t={t} focus={focus} guides={guides}/>
        <div className="ra-pieces">{pieces.map(([label],i)=>
          <button key={label} aria-pressed={focus===i} onClick={()=>{
            setPlay(false);setRun(0);setT(1);setStep(4);setFocus(focus===i?-1:i);
          }}>{label}</button>)}</div>
      </div>
      <div className="ra-controls">
        <div className="ra-steps">{steps.map(([name],i)=><button key={name} aria-label={'第 '+(i+1)+' 步 '+name}
          aria-pressed={step===i} onClick={()=>jump(i)}>{i+1}</button>)}</div>
        <div className="ra-stage" aria-live="polite">
          <strong>{focus<0?steps[step][0]:'對照線段　'+pieces[focus][0]}</strong>
          {focus<0?steps[step][1]:pieces[focus][2]}
        </div>
        <div className="ra-pager">
          <button disabled={!step} onClick={()=>jump(step-1)}><ChevronLeft/>上一步</button>
          <button onClick={()=>jump((step+1)%steps.length)}>{step===5?'重看作圖':'下一步'}<ChevronRight/></button>
        </div>
        <div className="ra-pager ra-play">
          <button onClick={()=>play?setPlay(false):jump(0,true)}>{play?'停止連播':'連續播放'}</button>
          <button onClick={()=>jump(step)}><RotateCcw/>重播本步</button>
        </div>
        <label><input type="checkbox" checked={guides} onChange={()=>setGuides(!guides)}/>顯示輔助線與等長記號</label>
      </div>
    </div>
    <figcaption>圖 2　點選線段名稱，可在完整圖中對照。第六步把小正方形放大到原圖大小，方便看清第二次作圖。</figcaption>
  </figure>;
}
