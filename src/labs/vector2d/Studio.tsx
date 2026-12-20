import {useEffect,useLayoutEffect,useRef,useState,type FormEvent} from 'react';
import {ArrowLeftRight,Check,ChevronDown,ChevronLeft,ChevronRight,Crosshair,Grid2X2,Pause,Play,RotateCcw,SlidersHorizontal,X} from 'lucide-react';
import {minus,plus,distance,type Snap,type View,type XY} from '../plane/view';
import {Board} from './Board';
import {end,create,type Item} from './model';
import {update,value} from './operations';
import {arithmetic,coords,constrain,det,limits,regions,restrict,solve,tied,
  type Mix,type Region,type Answer} from './combination';
import {passed} from './trial';
import type {Scene} from './Lattice';

type Props={
  items:Item[];id:string;mode:Snap;setMode:(m:Snap)=>void;trial?:{hints:number;hint:(n:number)=>void};close:()=>void;
  change:(items:Item[])=>void;camera?:View;fitRequest:number;reset:number;
};

function NumberBox({label,n,apply,vars={}}:{
  label:string;n:number;apply:(value:number)=>boolean;vars?:Record<string,number>
}){
  const [text,setText]=useState<string>();
  const [invalid,setInvalid]=useState(false);
  useEffect(()=>{setText(undefined);setInvalid(false)},[n]);
  function submit(){
    if(text===undefined)return;
    const v=arithmetic(text,vars);
    if(Number.isFinite(v)&&apply(v)){setText(undefined);setInvalid(false)}
    else setInvalid(true);
  }
  return <input aria-label={label} autoComplete="off" className="mx-number" aria-invalid={invalid}
    title={invalid?'請檢查數值及範圍，分母不能是零':'可輸入小數或分數'}
    value={text??String(Number(n.toPrecision(10)))} onFocus={e=>e.target.select()}
    onChange={e=>{setText(e.target.value);setInvalid(false)}} onBlur={submit}
    onKeyDown={e=>{
      if(e.key==='Enter'){e.preventDefault();e.currentTarget.blur()}
      if(e.key==='Escape'){setText(undefined);setInvalid(false)}
    }}/>
}

function Range({axis,name,color,m,edit,finish,cancel,trial}:{
  axis:'s'|'t';name:string;color:string;m:Mix;edit:(n:number,preview:boolean)=>boolean;
  finish:()=>void;cancel:()=>void;trial:boolean
}){
  const [lo,hi]=limits(m);
  const disabled=axis==='t'&&tied(m.region);
  const span=Math.max(1,Math.ceil((hi-lo)/m.step));
  const isPointer=useRef(false);
  return <div className="mx-axis" style={{'--tone':color} as React.CSSProperties}>
    <label htmlFor={'mx-'+axis}>{axis} <span>× {name}</span></label>
    <input type="range" id={'mx-'+axis} aria-label={axis+' 滑桿'} min={0} max={span}
      value={m[axis]>=hi?span:Math.max(0,Math.round((m[axis]-lo)/m.step))} aria-valuetext={String(m[axis])}
      disabled={disabled} onPointerDown={e=>{isPointer.current=true;e.currentTarget.setPointerCapture(e.pointerId)}}
      onChange={e=>edit(Math.min(hi,Number((lo+Number(e.target.value)*m.step).toPrecision(12))),isPointer.current)}
      onPointerUp={()=>{isPointer.current=false;finish()}} onPointerCancel={()=>{isPointer.current=false;cancel()}}
      onBlur={()=>{if(isPointer.current){isPointer.current=false;finish()}}}/>
    {disabled?<b>1 − s</b>:<NumberBox label={axis+' 係數'} n={m[axis]} vars={trial?{}:{s:m.s,t:m.t}}
      apply={n=>edit(n,false)}/>}
  </div>
}

function ReadSolution({answer,path,flip}:{answer:Answer;path?:XY;flip:()=>void}){
  if(answer.kind==='unstable')return <p>兩方向太接近平行，現在的精度不足以判定。試著拉開一點。</p>;
  if(answer.kind==='none')return <p><b>無解</b>　目標在可達範圍外。試把目標拖到標出的直線或原點。</p>;
  if(answer.kind==='unique')return <div><b>唯一一組</b>　(s, t) = {coords(answer.pair)}
    {answer.sensitive&&<p>接近平行，方向稍微變動，係數就可能改變很多。</p>}</div>;
  return <div><b>無限多組</b>　(s, t) = {coords(path??answer.pair)}
    <button onClick={flip}><ArrowLeftRight/>換一組走法</button>
    {!answer.axis&&<p>兩支都是零向量，任何係數都留在起點。</p>}</div>
}

function Setup({item,edit}:{item:Item;edit:(item:Item)=>boolean}){
  const xy=value(item);
  return <div className="mx-position"><b style={{color:item.color}}>{item.name}</b>
    {item.rule||item.locked?<span>{coords(xy)}（{item.rule?'連動':'鎖定'}）</span>:
      (['x','y'] as const).map((a,i)=><NumberBox key={a} label={item.name+' 的 '+a} n={xy[i]} apply={n=>{
        const p:XY=i?[xy[0],n]:[n,xy[1]];
        return edit(item.kind==='point'?{...item,origin:p}:{...item,delta:p});
      }}/>)}
  </div>
}

export function Studio({items,id,mode,setMode,trial,close,change,camera,fitRequest,reset}:Props){
  const [preview,setPreview]=useState<Item[]>();
  const pending=useRef<Item[]>();
  const [finding,find]=useState(false);
  const [alt,setAlt]=useState(0);
  const [error,setError]=useState('');
  const [record,setRecord]=useState(false);
  const [trace,setTrace]=useState<XY[]>([]);
  const [axis,setAxis]=useState<'s'|'t'>('s');
  const [playing,play]=useState<0|1|-1>(0);
  const hints=trial?.hints??0;
  const [checked,check]=useState(false);
  const [options,expand]=useState(false);
  const [paths,showPaths]=useState(false);
  const [folded,fold]=useState(false);
  const [placing,place]=useState(false);
  const body=useRef<HTMLDivElement>(null);
  useLayoutEffect(()=>{
    const el=body.current!;
    const section=el.querySelector<HTMLElement>('.mx-paths,.mx-settings');
    el.scrollTop=section?Math.max(0,section.getBoundingClientRect().top-el.getBoundingClientRect().top+el.scrollTop-55):0;
  },[paths,options,finding]);
  const shown=preview??items;
  const p=shown.find(o=>o.id===id)!;
  const rule=p.rule!,m=rule.mix!;
  const [one,two]=rule.inputs.map(key=>shown.find(o=>o.id===key)!);
  const u=value(one),v=value(two);
  const target=shown.find(o=>o.kind==='point'&&o.id===m.target);
  const answer=target&&finding?solve(u,v,minus(target.origin,p.origin)):undefined;
  const path:XY|undefined=answer?.kind==='unique'?answer.pair:answer?.kind==='many'?
    [answer.pair[0]+alt*(answer.other[0]-answer.pair[0]),answer.pair[1]+alt*(answer.other[1]-answer.pair[1])]:undefined;
  const scene:Scene={origin:p.origin,u,v,colors:[one.color,two.color],mix:m,target:target?.origin,answer,path,trace,trial:!!trial};
  const [lo,hi]=limits(m);
  const flat=det(u,v)===0;
  const tip=plus(p.origin,value(p));
  const reached=target&&distance(tip,target.origin)<=16*Number.EPSILON*Math.max(1,Math.hypot(...tip));
  const targetLabel=target?.name??'目標';
  const key=tied(m.region)?'s':axis;
  const generation=rule.inputs.join('/')+'|'+u+'|'+v+'|'+p.origin+'|'+m.region;
  const last=useRef(generation);

  function cancel(){
    pending.current=undefined;setPreview(undefined);play(0);
  }
  function finish(){
    const next=pending.current;
    cancel();
    if(next)change(next);
  }
  function edit(o:Item,temporary=false):boolean{
    try{
      const next=update(items,o);
      setError('');check(false);
      if(temporary){pending.current=next;setPreview(next)}
      else{cancel();change(next)}
      return true;
    }catch(e){
      setError((e as Error).message);cancel();return false;
    }
  }
  function adjust(changes:Partial<Mix>,temporary=false){
    if(p.locked){setError('請先在物件清單解鎖結果');return false}
    return edit({...p,rule:{...rule,mix:{...m,...changes}}},temporary);
  }
  function shift(k:'s'|'t',n:number,temporary=false){
    if(trial&&Math.abs(n)>3){setError('試關的係數範圍是 −3 到 3');return false}
    if((m.region!=='line'&&m.region!=='plane')&&(n<0||n>1)){setError('這個範圍只允許 0 到 1');return false}
    return adjust(constrain(m,k,n),temporary);
  }
  function advance(dir:number,temporary=false){
    const n=m[key]+dir*m.step;
    const limited=Math.min(hi,Math.max(lo,Number(n.toPrecision(12))));
    shift(key,limited,temporary);
    if(temporary&&(limited<=lo||limited>=hi))finish();
  }
  useEffect(()=>{
    if(!playing)return;
    const timer=setTimeout(()=>advance(playing,true),95);
    return ()=>clearTimeout(timer);
  },[playing,preview,items]);
  useEffect(()=>{cancel();check(false);place(false)},[items,reset]);
  useEffect(()=>{
    if(last.current!==generation){last.current=generation;setTrace([])}
    if(!record||finding)return;
    const point=end(p);
    setTrace(prev=>prev.length&&distance(prev[prev.length-1],point)<1e-8?prev:[...prev.slice(-239),point]);
  },[generation,m.s,m.t,record,finding]);

  function addTarget(at:XY=end(p)){
    const next=create('point',items,at);
    next.color='#ac3874';
    if(!items.some(o=>o.name==='P'))next.name='P';
    const newP={...p,rule:{...rule,mix:{...m,target:next.id}}};
    change(update([...items,next],newP));cancel();
  }
  function toggleFind(){
    if(playing)finish();
    if(!target&&!finding)addTarget();
    find(!finding);setAlt(0);expand(false);place(false);showPaths(false);
  }
  function switchRegion(r:Region){
    if(tied(r))setAxis('s');
    adjust(restrict(m,r));
  }
  function setLimit(k:'min'|'max'|'step',n:number){
    if(k==='step'&&n<.0001){setError('步長至少為 0.0001');return false}
    if((k==='min'&&n>=m.max)||(k==='max'&&n<=m.min)){setError('上限要比下限大');return false}
    return adjust({[k]:n});
  }
  function configure(e:FormEvent<HTMLSelectElement>){
    const v=e.currentTarget.value;
    if(v==='new')addTarget();else adjust({target:v||undefined});
  }

  return <>
    <Board items={items} shown={shown} selected={id} tool={placing?'point':'select'} mode={mode} setMode={setMode}
      reset={reset} fitRequest={fitRequest} camera={camera} pairIds={[]} hint={false} dismiss={()=>{}}
      select={()=>{if(playing)finish()}} scene={scene}
      commit={o=>{if(!trial){if(placing)addTarget(o.origin);else edit(o)}}} preview={o=>{if(!trial&&o)edit(o,true);else if(!playing)cancel()}}/>
    <aside className="vl-inspector mx-panel" aria-label="斜格實驗" data-folded={folded}
      data-expanded={paths||options||!!trial}>
      <div className="mx-title">
        {folded?<b>{trial?'V05':'斜格紙'}　{p.name} {coords(tip)}</b>:trial?<b>V05　破解斜格</b>:
        <div className="mx-tabs">
          <button aria-pressed={!finding} onClick={()=>{if(finding)toggleFind()}}>試係數</button>
          <button aria-pressed={finding} onClick={()=>{if(!finding)toggleFind()}}>找係數</button>
        </div>}
        <button className="mx-fold" aria-label={folded?'展開控制板':'縮小控制板'} aria-expanded={!folded}
          title={folded?'展開控制板':'縮小控制板'} onClick={()=>{if(playing)finish();fold(!folded);place(false)}}><ChevronDown/></button>
        <button onClick={()=>{if(playing)finish();close()}} title={trial?'離開挑戰':'收起斜格'} aria-label={trial?'離開挑戰':'收起斜格'}><X/></button>
      </div>
      <div className="mx-body" ref={body} hidden={folded}>
        <div className="mx-read" data-reached={!!reached&&!finding}>
          {placing?<span role="status">點一下畫布放置目標</span>:
            !finding&&<strong style={{color:p.color}}>{p.name} {coords(tip)}</strong>}
          {!finding&&target&&<span aria-label="走到">→</span>}
          {target&&<span style={{color:target.color}}>{targetLabel} {coords(target.origin)}</span>}
          {!target&&!trial&&<button className="mx-target" aria-pressed={placing} onClick={()=>{
            if(playing)finish();place(!placing);showPaths(false);expand(false);
          }}><Crosshair/>{placing?'取消放置':'放目標'}</button>}
          {!trial&&reached&&!finding&&<b role="status">到達！</b>}
        </div>
        {answer?<div className="mx-answer">
          <ReadSolution answer={answer} path={path} flip={()=>setAlt(alt===0?1:0)}/>
          {answer.kind==='many'&&<label>試試其他走法
            <input type="range" aria-label="其他走法" min="-2" max="2" step=".05" value={alt}
              onChange={e=>setAlt(Number(e.target.value))}/>
          </label>}
          <p>用整個平面上的自由係數反推。拖動 {targetLabel} 或兩支箭頭，觀察走法。</p>
          {path&&path.every(n=>Math.abs(n)<=1e6)&&<button onClick={()=>{
            if(adjust({s:path[0],t:path[1],region:'plane'}))find(false);
          }}>用這組係數試走</button>}
        </div>:<>
          <div className="mx-controls">
            {(['s','t'] as const).map((k,i)=>{
              const o=i?two:one;
              return <Range key={k} axis={k} name={o.name} color={o.color} m={m} trial={!!trial}
                edit={(n,temp)=>shift(k,n,temp)} cancel={cancel} finish={finish}/>;
            })}
          </div>
          {trial?<div className="mx-check">
            <button className="vl-primary" onClick={()=>check(true)}><Check/>檢查走法</button>
            {checked&&<p role="status">{passed(items)?'過關！兩段位移合起來，正好到達 P。':'還沒到 P。比較終點和 P 的兩個坐標。'}</p>}
            <button onClick={()=>trial.hint(Math.min(3,hints+1))} disabled={hints===3}>提示 {hints}/3</button>
            <button onClick={()=>{trial.hint(0);adjust({s:1,t:1})}}><RotateCcw/>重新試</button>
            <p>{['只能改兩個倍數，把橘色箭頭的尖端送到 P。','哪一支箭頭會改變高度？','先調整 t，讓終點的高度和 P 一樣。','高度是 2t。到達正確高度後，試著往左走一小段。'][hints]}</p>
          </div>:<>
            {!paths&&!options&&!placing&&<p className="mx-clue">{flat?'兩個方向已無法撐開平面。試試「找係數」。':
              reached?'換個順序走，終點會改變嗎？':target?'拖動 '+p.name+' 的尖端，試著走到 '+targetLabel+'。':'拖動箭頭，或拉滑桿改變走法。'}</p>}
            <div className="mx-row mx-quick">
              <button aria-pressed={m.grid} onClick={()=>adjust({grid:!m.grid})}><Grid2X2/>斜格</button>
              <button onClick={()=>adjust({reverse:!m.reverse})}><ArrowLeftRight/>換走法</button>
              <button aria-expanded={paths} onClick={()=>{
                if(playing)finish();showPaths(!paths);expand(false);place(false);
              }}>範圍與軌跡<ChevronDown/></button>
              <button className="mx-precision" aria-label="調整箭頭、目標與步長" title="調整箭頭、目標與步長"
                aria-expanded={options} onClick={()=>{
                  if(playing)finish();expand(!options);showPaths(false);place(false);
                }}><SlidersHorizontal/></button>
            </div>
            {paths&&<div className="mx-paths">
            <label className="mx-row">可達範圍
              <select aria-label="可達範圍" value={m.region} onChange={e=>switchRegion(e.target.value as Region)}>
                {Object.entries(regions).map(([k,n])=><option key={k} value={k}>{n}</option>)}
              </select>
            </label>
            <p>{m.region==='plane'?flat?'方向重合，試試「找係數」。':'選 s 或 t 播放，開啟軌跡記下走法。':
              ({line:'s + t = 1，沿兩個端點連成的直線走',segment:'s + t = 1，且 0 ≤ s ≤ 1',box:'s 和 t 都在 0 到 1 之間',triangle:'s、t 非負，且 s + t ≤ 1'})[m.region]}</p>
            <div className="mx-play">
              <select aria-label="播放係數" disabled={tied(m.region)||!!playing} value={key} onChange={e=>setAxis(e.target.value as 's'|'t')}>
                <option>s</option><option>t</option></select>
              <button aria-label="退一步" disabled={!!playing} onClick={()=>advance(-1)}><ChevronLeft/></button>
              <button aria-label="倒播" aria-pressed={playing===-1} onClick={()=>playing===-1?finish():play(-1)}><Play style={{transform:'rotate(180deg)'}}/></button>
              <button aria-label={playing?'暫停':'播放'} onClick={()=>playing?finish():play(1)}>{playing?<Pause/>:<Play/>}</button>
              <button aria-label="進一步" disabled={!!playing} onClick={()=>advance(1)}><ChevronRight/></button>
            </div>
            <div className="mx-row">
              <button aria-pressed={record} onClick={()=>setRecord(!record)}>{record?'停止記錄':'留軌跡'}</button>
              <button disabled={!trace.length} className="mx-clear" onClick={()=>setTrace([])}>清除軌跡 · {trace.length}</button>
            </div>
            </div>}
          </>}
        </>}
        {error&&<p role="alert">{error}</p>}
        {!trial&&<>
          {answer&&<button className="mx-more" aria-expanded={options} onClick={()=>expand(!options)}>調整箭頭、目標與步長<ChevronDown/></button>}
          {options&&<div className="mx-settings">
            <p>調整箭頭、目標與步長</p>
            <Setup item={one} edit={edit}/><Setup item={two} edit={edit}/>
            <label className="mx-row">目標點<select aria-label="目標點" value={target?.id??''} onChange={configure}>
              {!finding&&<option value="">不指定</option>}
              {items.filter(o=>o.kind==='point'&&!o.rule&&!o.hidden).map(o=><option value={o.id} key={o.id}>{o.name}</option>)}
              <option value="new">新增目標</option>
            </select></label>
            {target&&<Setup item={target} edit={edit}/>}
            <div className="mx-row">{(['min','max','step'] as const).map((k,i)=>{
              const label=['下限','上限','步長'][i];
              return <label key={k}>{label}<NumberBox label={label} n={m[k]} apply={n=>setLimit(k,n)}/></label>
            })}</div>
            <p>自由移動與直線採用自訂上下限。數值欄可以輸入 1/2、1−s 等算式。</p>
          </div>}
        </>}
      </div>
    </aside>
  </>;
}
