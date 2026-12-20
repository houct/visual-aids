import {useEffect,useState} from 'react';
import type {KeyboardEvent,PointerEvent,ReactNode} from 'react';
import {Tex} from '../components/MathFormula';
import {useSaved} from './ReadingMemory';
import {Panel,clamp} from './PolyGraph';
import {Options,plus,minus,times,dot,lengthOf,fmt,svgPoint} from './VectorTools';
import type {Point} from './plane';

type Triangle=[Point,Point,Point];
const O:Point=[0,0],A:Point=[-4,-3],B:Point=[4,-3],C:Point=[3,4];
const base:Triangle=[A,B,C];
const ink='#61482e',blue='#305789',green='#047366',red='#b84a23',gold='#aa7127';
const midpoint=(u:Point,v:Point)=>times(plus(u,v),.5);
const unit=(a:Point)=>times(a,1/(lengthOf(a)||1));
const near=(a:Point,b:Point)=>lengthOf(minus(a,b))<1e-6;
const foot=(v:Point,p:Point,q:Point)=>{
  const dir=unit(minus(q,p));
  return plus(p,times(dir,dot(minus(v,p),dir)));
};

function Segment({a,b,tint=ink,dash=false,w=.07,arrow=false}:{a:Point;b:Point;tint?:string;dash?:boolean;w?:number;arrow?:boolean}){
  if(near(a,b))return null;
  const delta=minus(b,a);
  const tip=arrow?Math.min(.48,lengthOf(delta)*.4):0;
  const end=minus(b,times(unit(delta),tip*.74));
  return <g>
    <line x1={a[0]} y1={a[1]} x2={end[0]} y2={end[1]} stroke={tint} strokeWidth={w} strokeDasharray={dash?'.21 .14':undefined}/>
    {arrow&&<path transform={'translate('+b+') rotate('+(Math.atan2(delta[1],delta[0])*180/Math.PI)+') scale('+tip+')'} d="M0 0L-1 .42L-.8 0L-1 -.42Z" fill={tint}/>}
  </g>;
}
function Square({p,a,b}:{p:Point;a:Point;b:Point}){
  const u=times(unit(minus(a,p)),.3),v=times(unit(minus(b,p)),.3);
  if(near(p,a)||near(p,b))return null;
  return <polyline points={[plus(p,u),plus(plus(p,u),v),plus(p,v)].join(' ')} stroke={gold} fill="none" strokeWidth=".047"/>;
}
function Altitude({v,p,q,h}:{v:Point;p:Point;q:Point;h:Point}){
  const f=foot(v,p,q);
  const outside=dot(minus(p,f),minus(q,f))>1e-6;
  const end=lengthOf(minus(p,f))<lengthOf(minus(q,f))?p:q;
  return <>
    {outside&&<Segment a={end} b={f} dash tint={ink} w={.05}/>}
    <Segment a={v} b={f} tint={red}/>
    {dot(minus(v,h),minus(f,h))>1e-6&&<Segment a={f} b={h} tint={red} dash/>}
    <Square p={f} a={v} b={near(f,p)?q:p}/>
  </>;
}
type Mark=[label:string,p:Point,tint:string,offset?:Point];
function Labels({marks}:{marks:Mark[]}){
  const distinct:Mark[]=[];
  for(const [name,p,color,offset] of marks){
    const existing=distinct.find(m=>near(p,m[1]));
    if(existing){
      existing[0]+=' = '+name;
      existing[2]=color;
      existing[3]=near(p,O)?[0,-.92]:[0,-.72];
    }
    else distinct.push([name,p,color,offset]);
  }
  const used:Point[]=[];
  return distinct.map(([name,p,tint,off])=>{
    const directions:Point[]=[off??times(unit(p),.58),[0,.62],[0,-.65],[.6,0],[-.6,0],[.46,.48],[-.48,.5],[.5,-.48],[-.5,-.48]];
    const candidates=directions.map(v=>plus(p,v));
    const pos=candidates.find(q=>Math.abs(q[0])<5.85&&used.every(r=>lengthOf(minus(r,q))>.92)&&distinct.every(m=>lengthOf(minus(m[1],q))>.47))??candidates[0];
    used.push(pos);
    return <g key={name} fill={tint}>
      <circle cx={p[0]} cy={p[1]} r=".158" stroke="#fffdf7" strokeWidth=".048"/>
      <text x={pos[0]} y={-pos[1]} transform="scale(1 -1)" dy=".31em">{name}</text>
    </g>;
  });
}
const vertices=(tri:Triangle):Mark[]=>tri.map((v,i)=>['ABC'[i],v,ink]);
const centers=(tri:Triangle)=>{
  const h=plus(plus(tri[0],tri[1]),tri[2]);
  return {g:times(h,1/3),h};
};
const centerMarks=(g:Point,h?:Point):Mark[]=>{
  const marks:Mark[]=[['O',O,blue,[-.62,-.15]],['G',g,green,[.26,.6]]];
  if(h)marks.push(['H',h,red,[.44,.44]]);
  return marks;
};
function Board({children,label,tri=base,ring=true,box='-6.4 -6.15 12.8 12.3',guess,onKey}:{
  children:ReactNode;label:string;tri?:Triangle;ring?:boolean;box?:string;
  guess?:(p:Point)=>void;onKey?:(e:KeyboardEvent<SVGSVGElement>)=>void;
}){
  function place(e:PointerEvent<SVGSVGElement>){
    const [x,y]=svgPoint(e);
    guess?.([x,-y]);
  }
  return <svg className={'vr-board'+(guess?' vr-guess':'')} viewBox={box} role="group" aria-label={label}
    tabIndex={guess?0:undefined} onKeyDown={onKey} onPointerDown={guess?place:undefined}>
    <g transform="scale(1 -1)">
      {ring&&<circle r="5" fill="#fffefa" stroke="#bfa77d" strokeWidth=".055"/>}
      <polygon points={tri.join(' ')} fill="#f3d699" fillOpacity=".4" stroke={ink} strokeWidth=".075" strokeLinejoin="round"/>
      {children}
    </g>
  </svg>;
}

export function GuessH(){
  const [pick,choose]=useSaved<Point|null>('guess-h',null);
  const [reveal,check]=useSaved('reveal-h',false);
  const [layer,set]=useSaved('guides',0);
  const {g,h}=centers(base);
  function place([x,y]:Point){
    choose([clamp(Math.round(x*10)/10,-5.8,5.8),clamp(Math.round(y*10)/10,-4.4,4.8)]);
  }
  function key(e:KeyboardEvent<SVGSVGElement>){
    const dirs:Record<string,Point>={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]};
    if(dirs[e.key]){e.preventDefault();place(plus(pick??O,times(dirs[e.key],e.shiftKey ? .1 : .5)))}
  }
  const error=pick?lengthOf(minus(pick,h)):null;
  return <Panel name="vr-lab vr-find" n={1} title="你會把 H 標在哪裡？" reset={()=>{choose(null);check(false);set(0)}}
    caption="點圖放置猜點，也可聚焦圖面後用方向鍵移動。按住 Shift 可微調。核對後保留猜點的空心圈。">
    <div className="vr-split">
      <Board label="在三角形上猜兩條高的交點，可用方向鍵移動" guess={reveal?undefined:place} onKey={reveal?undefined:key} ring={false} box="-6.4 -5.3 12.8 10.2">
        {base.map((v,i)=>{
          const p=base[(i+1)%3],q=base[(i+2)%3],m=midpoint(p,q);
          if(layer===1)return <g key={i}>
            <Segment a={times(m,-1.4)} b={times(m,1.65)} tint={blue} dash/>
            <Square p={m} a={p} b={O}/>
          </g>;
          if(layer===2)return <Segment key={i} a={v} b={m} tint={green} dash/>;
          return layer===3&&i<2?<Altitude key={i} v={v} p={p} q={q} h={h}/>:null;
        })}
        <Labels marks={[...vertices(base),...centerMarks(g,reveal?h:undefined)]}/>
        {pick&&<circle cx={pick[0]} cy={pick[1]} r=".31" fill="none" stroke="#804592" strokeWidth=".09"/>}
      </Board>
      <div className="vr-stack">
        <Options names={reveal?['三心','中垂線','中線','兩條高']:['兩點','中垂線','中線']} choice={layer} select={set} label="輔助線"/>
        <div className="vr-legend">
          <span style={{color:blue}}>O　外心</span><span style={{color:green}}>G　重心</span>
          {reveal&&<span style={{color:red}}>H　兩條高的交點</span>}
        </div>
        <button className="geo-primary" onClick={()=>{if(reveal){choose(null);set(0);check(false)}else{check(true);set(3)}}}>
          {reveal?'再猜一次':pick?'核對猜點':'直接看兩條高'}</button>
      </div>
    </div>
    <div className="vr-note" aria-live="polite">{reveal?
      (error===null?'':error<.2?'猜得很準！':error<1?'已經很接近了。':'比一比空心圈與 H 的位置。')+'從 A、B 畫出的高交於 H。從 O 經過 G 再往前走，會遇見它嗎？':
      ['先在圖上點一下，留下自己的猜點。','每條中垂線都穿過一邊的中點，並且跟那條邊垂直。','從頂點連到對邊中點，三條中線在 G 相遇。'][layer]}</div>
  </Panel>;
}

export function PickOrigin(){
  const [index,select]=useSaved('origin',0);
  const p=[A,[-2,1] as Point,O][index],name=['A','P','O'][index];
  const colors=[red,green,blue];
  const b=minus(B,p),c=minus(C,p);
  const b2=dot(b,b),c2=dot(c,c);
  return <Panel n={2} name="vr-lab vr-origin" title="同一個三角形，三種原點" reset={()=>select(0)}
    caption="頂點和外心都留在原位。表中的長度取到小數點後兩位，橘、綠、藍箭頭分別指向 A、B、C。">
    <div className="vr-split">
      <Board label={'從 '+name+' 出發的三支位置向量'}>
        {base.map((v,i)=><Segment key={i} a={p} b={v} arrow tint={colors[i]} w={.1}/>)}
        <Labels marks={[...vertices(base),['O',O,blue,[-.5,.4]],...(index===1?[['P',p,ink] as Mark]:[])]}/>
      </Board>
      <div className="vr-stack">
        <Options label="選原點" names={['頂點 A','點 P','外心 O']} choice={index} select={select}/>
        <div className="vr-lengths">{base.map((v,i)=>{
          const len=lengthOf(minus(v,p));
          return <div key={i} style={{color:colors[i]}}>
            <span>{name} → {'ABC'[i]}</span><b>{fmt(len)}</b><i style={{width:(100*len/10)+'%'}}/>
          </div>;
        })}</div>
      </div>
    </div>
    <div className="vr-squares" aria-live="polite">
      <div><span>和向量與差向量的內積</span><Tex math="(\mathbf b+\mathbf c)\cdot(\mathbf c-\mathbf b)"/></div>
      <div><span>兩支向量的長度平方差</span><b><i style={{color:blue}}>{name}C²</i> − <i style={{color:green}}>{name}B²</i> = {c2} − {b2} = {fmt(c2-b2)}</b></div>
    </div>
    <div className="vr-note" aria-live="polite">{['以 A 為原點，第一支向量是零向量。另兩支向量長度不相等。','把原點移到 P，三支箭頭全都改了長度。這次平方差變成負數。把原點放在哪裡可以讓三支箭頭都等長？','三支向量都是半徑，長度同為 R = 5。現在可以用等長消掉平方項。'][index]}</div>
  </Panel>;
}

function Translation({delta,start}:{delta:Point;start:Point}){
  const [t,progress]=useState(()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches?1:0);
  const [paused,pause]=useState(false);
  const finished=t>=1;
  useEffect(()=>{
    if(paused||finished)return;
    let last=performance.now(),frame=0;
    const advance=(now:number)=>{
      const dt=Math.max(0,now-last);
      last=now;
      progress(n=>Math.min(1,n+dt/1450));
      frame=requestAnimationFrame(advance);
    };
    frame=requestAnimationFrame(advance);
    return ()=>cancelAnimationFrame(frame);
  },[paused,finished]);
  const offset=times(start,t*t*(3-2*t));
  return <div className="vr-motion">
    <svg aria-hidden="true" viewBox="-6 -7.65 14 14.45">
      <g transform="scale(1 -1)">
        <Segment a={offset} b={plus(offset,delta)} tint={red} w={.115} arrow/>
      </g>
    </svg>
    <button onClick={()=>{if(finished){progress(0);pause(false)}else pause(!paused)}}>{finished?'重播平移':paused?'繼續平移':'暫停平移'}</button>
  </div>;
}

const sums=['b + c','a + c','a + b'];
export function ConstructX(){
  const [mode,show]=useSaved('arrow-mode',0);
  const [index,set]=useSaved('from',0);
  const [answers,answer]=useSaved('arrow-answers',[0,-1,-1]);
  const active=mode===2,choice=active?answers[index]:0;
  const correct=choice===index,wrong=choice>=0&&!correct;
  const done=answers.every((v,i)=>v===i);
  const v=base[index],p=base[(index+1)%3],q=base[(index+2)%3],m=midpoint(p,q);
  const [a,b,c]=[index,(index+1)%3,(index+2)%3].map(i=>'ABC'[i]);
  const {h}=centers(base);
  const t=mode===0?minus(q,p):choice<0?O:minus(h,base[choice]);
  const target=plus(v,t);
  const endpoint=done?'H':'X';
  function select(i:number){show(i);set(0)}
  return <Panel n={3} name="vr-lab vr-build" title="哪支箭頭能決定高的方向？" reset={()=>{select(0);answer([0,-1,-1])}}
    caption="藍箭頭從 O 出發，紅箭頭是它平移後的位置。依次從 B、C 出發，找出能到達同一點的向量。">
    <Options label="箭頭的構造" names={['差向量 c − b','和向量 b + c','平移到頂點']} choice={mode} select={select}/>
    <div className="vr-split">
      <div className={'vr-pin vr-animation'+(wrong?' vr-missed':'')}>
        <Board label={active?'從 '+a+' 出發，驗證垂直於 '+b+c+' 的向量':'比較和向量與差向量'} ring={false}
          box={wrong?'-6 -7.2 18.3 18.9':'-6 -7.65 14 14.45'}>
          <Segment a={p} b={q} tint={green} w={.12} arrow={mode===0}/>
          {!active&&<>
            <Segment a={O} b={p} tint={gold} dash/>
            <Segment a={O} b={q} tint={gold} dash/>
          </>}
          {active&&base.map((u,i)=>i!==index&&answers[i]===i?<Segment key={i} a={u} b={foot(u,base[(i+1)%3],base[(i+2)%3])} tint={red} dash/>:null)}
          <Segment a={O} b={t} tint={blue} w={.095} arrow/>
          {mode===1&&<Square p={m} a={p} b={O}/>}
          {active&&correct&&<>
            <Segment a={v} b={foot(v,p,q)} tint={red} dash/>
            <Square p={foot(v,p,q)} a={v} b={q}/>
          </>}
          {wrong&&<>
            <Segment a={v} b={target} tint={red} arrow w={.11}/>
            <Segment a={target} b={h} tint={gold} dash/>
          </>}
          <Labels marks={[...vertices(base),['O',O,blue,[.32,-.58]],
            ...(mode!==0?[['M',m,green,index===1?[-.56,-.32]:[.55,-.46]] as Mark]:[]),
            ...(active?[[endpoint,h,red,[-.5,.42]] as Mark]:[]),
            ...(wrong?[['Y',target,red,[0,.62]] as Mark]:[])]}/>
        </Board>
        {active&&correct&&<Translation key={index} start={v} delta={t}/>}
      </div>
      <div className="vr-stack">
        {active&&<Options names={['從 A','從 B','從 C']} choice={index} select={set} label="查驗哪一條高"/>}
        {active&&index>0&&<div className="vr-vector-pick">
          <b>從 {a} 到 {endpoint}，該加哪兩支向量？</b>
          <Options label="選擇和向量" names={sums} choice={choice} select={k=>answer(answers.map((v,i)=>i===index?k:v))}/>
        </div>}
        <div className="vr-note" aria-live="polite">
          <b>{mode===0?'沿著 BC 移動':mode===1?'穿過 BC 中點 M':choice<0?'先扣掉起點的位置向量':wrong?'落在 Y，沒有到 X':a+' 出發，終點是 '+endpoint}</b>
          <Tex display math={mode===0?'\\mathbf c-\\mathbf b=\\overrightarrow{BC}':mode===1?'\\mathbf b+\\mathbf c=2\\overrightarrow{OM}':
            choice<0?'\\overrightarrow{'+a+'X}=\\mathbf x-\\mathbf '+a.toLowerCase():
            '\\overrightarrow{'+a+(wrong?'Y':endpoint)+'}=\\mathbf '+sums[choice].replace(' + ','+\\mathbf ')}/>
          {mode===0?'兩支箭頭平行。要找垂直的方向，試試看相加。':mode===1?'從 O 出發，走到 M 再走同樣遠。把這支箭頭移到 A，終點會落在哪裡？':
            choice<0?'三個頂點的位置向量各出現一次，從總和扣掉 '+a.toLowerCase()+' 後還剩什麼？':
            wrong?'這支箭頭適合從 '+('ABC'[choice])+' 出發。從 '+a+' 出發時，這支箭頭與對邊向量的內積是 '+fmt(dot(t,minus(q,p)))+'，還沒有垂直。':
            '紅箭頭和藍箭頭等長、同向。和向量與 '+b+c+' 的內積是 0。'}
        </div>
        {!active?<button className="geo-primary" onClick={()=>select(mode+1)}>{mode===0?'試一試和向量':'從 A 畫出這支箭頭'}</button>:
          <div className="vr-status">{done?'三條高都經過 X，可以稱它為垂心 H。':'已驗證　'+answers.map((v,i)=>v===i?'ABC'[i]:'').join(' ')}</div>}
      </div>
    </div>
  </Panel>;
}

// Move C along the same circumcircle to give all three paths room for labels.
const stepTriangle:Triangle=[A,B,[1.4,4.8]];
const baseLength=lengthOf(minus(B,A));
const steps=stepTriangle.map((_,i)=>midpoint(stepTriangle[(i+1)%3],stepTriangle[(i+2)%3]));
const endpointAt=(i:number,k:number)=>plus(stepTriangle[i],times(steps[i],k));
const stepH=centers(stepTriangle).h;

function StepDiagram({k,single}:{k:number;single:boolean}){
  const points=stepTriangle.map((_,i)=>endpointAt(i,k));
  const [x,y,z]=points;
  const marks=vertices(stepTriangle);
  const sign=k<2?1:-1;
  if(single){
    marks.push(['O',O,blue,[-.38,.48]],['Mₐ',steps[0],blue,[.8,.54]]);
    if(k!==0&&k!==2)marks.push(['X',x,green,[-.15,.6]]);
    if(k===0)marks[0]=['A = X',A,green,[.2,-.65]];
    marks.push([k===2?'X = H':'H',stepH,red,[.18,-.65]]);
  }else if(k===0){
    marks.forEach((m,i)=>{m[0]+=' = '+'XYZ'[i];m[3]=[0,i===2 ? .68 : -.68]});
  }else if(k!==2){
    marks.push(['X',x,green,[-.56*sign,.32]],['Y',y,green,[.56*sign,.32]],['Z',z,green,[-.49*sign,.43*sign]]);
  }
  return <Board tri={stepTriangle} ring={false} box="-5.9 -6.15 11.8 11.8"
    label={single?'從 A 沿著外心到 BC 中點的方向走 '+fmt(k)+' 倍':k===2?'三個終點都在垂心 H':'倍率 '+fmt(k)+'，從 A、B、C 分別走到 X、Y、Z'}>
    {single?<g>
      <Segment a={O} b={steps[0]} tint={blue} arrow w={.1}/>
      <Square p={steps[0]} a={B} b={O}/>
      <Segment a={A} b={endpointAt(0,3)} tint={blue} dash w={.055}/>
      <Segment a={A} b={x} tint={green} arrow w={.115}/>
      {[1,2,3].map(n=>{
        const tick=times(unit([-steps[0][1],steps[0][0]]),.17);
        const at=endpointAt(0,n);
        return <Segment key={n} a={minus(at,tick)} b={plus(at,tick)} tint={blue}/>;
      })}
    </g>:<>
      {k!==2&&<polygon className="vr-k-shape" points={points.join(' ')} stroke={green} strokeWidth=".095"
        fill={green} fillOpacity=".14" strokeLinejoin="round"/>}
      {stepTriangle.map((v,i)=><g key={i}>
        {k<2&&<Segment a={points[i]} b={stepH} tint={blue} dash w={.045}/>}
        <Segment a={v} b={k===2?minus(points[i],times(unit(steps[i]),.4)):points[i]} tint={blue} arrow w={.085}/>
      </g>)}
      {k===2&&<g className="vr-k-meeting">
        <circle cx={x[0]} cy={x[1]} r=".38" fill="#fffefa" stroke={red} strokeWidth=".08"/>
        <circle cx={x[0]} cy={x[1]} r=".19" fill={red}/>
        <text x={x[0]-.72} y={-x[1]-.26} transform="scale(1 -1)" fill={red}>H</text>
        <text x="0" y="4.57" transform="scale(1 -1)" fill={red}>X = Y = Z = H</text>
      </g>}
    </>}
    <Labels marks={marks}/>
  </Board>;
}

function CompareArrows({factor}:{factor:number}){
  return <div className="vr-k-compare" aria-hidden="true">
    {['AB','XY'].map((name,i)=>{
      const scale=i?factor:1;
      const tint=i?green:ink;
      return <div key={name} style={{color:tint}}>
        <i>{name}</i>
        <svg viewBox="-5 -.55 10 1.1">
          <Segment a={[-4,0]} b={[4,0]} tint="#ddd4c6" w={.055} dash/>
          {scale===0?<circle r=".21" fill={red}/>:<Segment a={[-4*scale,0]} b={[4*scale,0]} tint={tint} w={.135} arrow/>}
        </svg>
        <b>{fmt(baseLength*Math.abs(scale))}</b>
      </div>;
    })}
  </div>;
}

export function Twice(){
  const [k,set]=useSaved('euler-k',1);
  const [view,select]=useSaved('euler-k-view',0);
  const single=view===1;
  const factor=1-k/2;
  const direction=k===2?'三點重合':k<2?'同向':'反向';
  return <Panel n={4} name="vr-lab vr-k" title="為什麼偏偏是兩倍？" reset={()=>{set(1);select(0)}}
    caption="比較 1 倍和 3 倍。從 X 走到 Y，距離和方向各有什麼變化？">
    <div className="vr-split">
      <div className="vr-k-plot">
        <StepDiagram k={k} single={single}/>
        <Options names={['三個終點','從 A 出發']} choice={view} select={select} label="倍率圖解的看法"/>
      </div>
      <div className="vr-stack">
        <div className="vr-k-controls">
          <label>倍率 <i>k</i><input aria-label="倍率 k" type="range" min="0" max="3" step="0.1" value={k}
            onChange={e=>set(e.target.valueAsNumber)}/><output>{fmt(k)}</output></label>
          <Options names={['0 倍','1 倍','2 倍','3 倍']} choice={k} select={set} label="快速選擇倍率"/>
        </div>
        <div className="vr-k-readout" data-single={single} aria-live="polite" aria-atomic="true">
          {single?<><b>從外心到中點算一步</b>
            <Tex math={'\\overrightarrow{AX}='+fmt(k)+'\\,\\overrightarrow{OM_a}'}/>
            <span>把藍箭頭移到 A，箭頭尖端就在第一個刻度。{k===2?'走兩步，X 正好落在 H。':k>2?'X 已經越過 H。':'還要走 '+fmt(2-k)+' 步才到 H。'}</span>
          </>:<>
            <b>{direction}</b>
            <Tex math={factor===0?'\\overrightarrow{XY}=\\mathbf 0':'\\overrightarrow{XY}='+fmt(factor)+'\\,\\overrightarrow{AB}'}/>
            <CompareArrows factor={factor}/>
            <span>{k===2?'X、Y、Z 都到達 H。再加一點，Y 會在 X 的哪一側？':
              'XY 長 '+fmt(baseLength*Math.abs(factor))+'，從 X 往'+(k<2?'右':'左')+'走到 Y。'+(k===0?'三個終點都留在原頂點。':k<2?'試著讓綠色三角形縮成一點。':'負號表示反向，長度仍為正。')}</span>
          </>}
        </div>
      </div>
    </div>
  </Panel>;
}

const acute=Math.atan2(4,3)*180/Math.PI,right=90-acute;
const presets=[acute,right,0,90];
const polar=(angle:number):Point=>[5*Math.cos(angle*Math.PI/180),5*Math.sin(angle*Math.PI/180)];
const regular:Triangle=[polar(210),polar(330),polar(90)];
const azimuth=([x,y]:Point)=>(Math.atan2(y,x)*180/Math.PI+360)%360;
const blocked=[azimuth(A),azimuth(B)];
const marker=(n:number)=>plus(polar(n),[0,-6]);
// Save only directions the reader has visited. Skip long jumps between presets.
function extendTrail(trail:number[],start:number,end:number){
  const gap=((end-start+540)%360)-180;
  const points=new Set(trail);
  const steps=Math.abs(gap)>36?0:Math.ceil(Math.abs(gap)/2);
  for(let i=1;i<=steps;i++)points.add((Math.round(start+gap*i/steps)+360)%360);
  points.add(Math.round(end)%360);
  return Array.from(points).filter(a=>blocked.every(t=>Math.abs(a-t)>2));
}

export function ThreeCenters(){
  const [shape,select]=useSaved('shape',0);
  const [angle,set]=useSaved('angle',acute);
  const [ratio,guess]=useSaved('ratio',-1);
  const [trace,track]=useSaved('trace',false);
  const [trail,record]=useSaved<number[]>('trail',[]);
  const [full,reveal]=useSaved('full-trail',false);
  const [guides,guide]=useSaved('guide',1);
  const equal=shape===3;
  const tri:Triangle=equal?regular:[A,B,polar(angle)];
  const {g,h}=centers(tri);
  const traced=trace&&!equal,visible=ratio!==-1;
  const prod=tri.map((v,i)=>dot(minus(tri[(i+1)%3],v),minus(tri[(i+2)%3],v)));
  const kind=equal?'正三角形':Math.min(...prod)<-1e-6?'鈍角三角形':Math.min(...prod)<1e-6?'直角三角形':'銳角三角形';
  const move=(n:number)=>{
    if(traced)record(prev=>extendTrail(prev,angle,n));
    set(n);select(-1);
  };
  function drag(ev:PointerEvent<SVGCircleElement>){
    const [x,y]=svgPoint(ev);
    if(Math.hypot(x,y)<.8)return;
    const angle=azimuth([x,-y]);
    // Use the same integer-degree positions as the slider, avoiding C=A and C=B.
    move(Math.round(angle));
  }
  const nearVertex=!equal&&blocked.some(n=>Math.abs(n-angle)<2);
  const height=traced?18.7:Math.max(13.5,7.5-h[1]);
  const angleControls=!equal&&<label className="geo-slide">移動 C<input type="range" min="0" max="360" step="1" value={Math.round(angle)} onChange={e=>move(+e.target.value)}/><output>{fmt(angle)}°</output></label>;
  const og=lengthOf(g),gh=lengthOf(minus(h,g));
  return <Panel n={5} title="三個中心，相隔多遠？" name={'vr-lab vr-centers'+(traced?' vr-tracing':'')}
    reset={()=>{select(0);set(acute);guess(-1);track(false);guide(1);record([]);reveal(false)}}
    caption="拖動藍圈中的 C 或用滑桿，角度從 O 向右逆時針量起。正三角形採用另一組等分圓周的頂點。">
    <Options names={['銳角','直角','鈍角','正三角形']} label="三角形形狀" choice={shape}
      select={i=>{select(i);set(presets[i]);if(i===3){track(false);record([]);reveal(false)}}}/>
    <div className="vr-split">
      <div className="vr-pin vr-orbit">
        <Board label={kind+'的外心、重心與垂心'} tri={tri} box={'-6.6 -6.25 13.2 '+height}>
          {traced&&<g>
            {trail.map(n=>{
              const [x,y]=marker(n);
              return <circle className="vr-track-dot" key={n} cx={x} cy={y} r=".088" fill={red}/>;
            })}
            {full&&<>
              <circle cy="-6" r="5" stroke={red} fill="none" strokeDasharray=".15 .12" strokeWidth=".06"/>
              {[A,B].map(p=><circle key={p[0]} cx={p[0]} cy="-9" r=".16" stroke={red} fill="#fff" strokeWidth=".07"/>)}
            </>}
            <Segment a={tri[2]} b={h} tint={red} arrow w={.09}/>
          </g>}
          {tri.map((v,i)=>{
            const p=tri[(i+1)%3],q=tri[(i+2)%3];
            if(guides===1)return <Segment key={i} a={v} b={midpoint(p,q)} tint={green} dash w={.05}/>;
            return guides===2?<Altitude key={i} v={v} p={p} q={q} h={h}/>:null;
          })}
          {visible&&!equal&&<>
            <Segment a={times(unit(h),-5.6)} b={plus(h,times(unit(h),.7))} tint={blue} w={.05} dash/>
            <Segment a={O} b={h} tint={blue} w={.11}/>
            <circle cx={g[0]*2} cy={g[1]*2} r=".11" fill={blue}/>
          </>}
          <Labels marks={[...vertices(tri),...centerMarks(g,h)]}/>
          {!equal&&<g>
            <circle cx={tri[2][0]} cy={tri[2][1]} r=".32" fill="none" stroke={blue} strokeWidth=".065"/>
            <circle className="vr-grab" cx={tri[2][0]} cy={tri[2][1]} r={traced?1.27:1.05} fill="transparent"
              onPointerDown={e=>e.currentTarget.setPointerCapture(e.pointerId)}
              onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))drag(e)}}/>
          </g>}
        </Board>
        {angleControls}
      </div>
      <div className="vr-stack">
        <Options names={['只看三心','中線','高']} choice={guides} select={guide} label="三心的輔助線"/>
        {visible&&!equal&&<div className="vr-measures">
          <div>OG <b>{og.toFixed(3)}</b></div><div>GH <b>{gh.toFixed(3)}</b></div><div>GH ÷ OG <b>{fmt(gh/og)}</b></div>
          <small>長度四捨五入至小數第三位，比例用原值計算。</small>
        </div>}
        <div className="vr-note">
          <b>{kind}</b>
          {equal?'三心重合，OG 和 GH 都是 0。向量等式仍成立，但長度比沒有定義，三心也無法決定一條直線。':
            nearVertex?'C 快碰到另一個頂點了。如果完全重合，就不成三角形。':
            kind==='直角三角形'?'AC 是直徑，兩股本身就是高，H 和 B 重合。':
            kind==='鈍角三角形'?'H 在三角形外。選「高」，沿對邊所在直線找垂足。':'H 落在三角形內。試著移動 C，觀察 H 的位置。'}
        </div>
        <div className="vr-legend">
          <span style={{color:blue}}>O　外心</span><span style={{color:green}}>G　重心</span><span style={{color:red}}>H　垂心</span>
        </div>
        {!equal&&<label><input type="checkbox" checked={trace} onChange={e=>{
          track(e.target.checked);reveal(false);if(e.target.checked&&trail.length===0)record(extendTrail([],angle,angle));
        }}/>畫出 H 的軌跡</label>}
        {traced&&<div className="geo-actions">
          <button onClick={()=>{record([]);reveal(false)}}>清除足跡</button>
          <button aria-pressed={full} onClick={()=>reveal(!full)}>{full?'只看足跡':'揭曉軌跡'}</button>
        </div>}
      </div>
    </div>
    {traced&&<div className="vr-note">{full?'把原圓向下平移 6 單位，就得到虛線圓。兩個空心點對應到 C 和 A 或 B 重合，必須排除。':'沿著圓周慢慢拖動 C，觀察 H 留下的橘色足跡。從 C 指向 H 的箭頭有沒有改變？先猜它會畫出什麼形狀，再揭曉。'}</div>}
    {!equal&&<>
      <div className="vr-quiz"><b>猜猜 OG ∶ GH</b>
        <Options names={['1 ∶ 1','1 ∶ 2','1 ∶ 3']} label="OG 與 GH 的長度比" choice={ratio} select={guess}/>
      </div>
      {visible&&<div className="vr-divide" aria-live="polite">
        <div><span>O</span><span>G</span><span></span><span>H</span></div>
        {['G 比中點更靠近 O。從 O 到 H 共三份，G 只走了一份。','答對了。G 在從 O 走向 H 的三分之一處。','整段 OH 有三份，扣去 OG 的一份，GH 還有兩份。'][ratio]}
      </div>}
    </>}
  </Panel>;
}
