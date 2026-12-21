import {useEffect,useLayoutEffect,useRef,useState,type ReactNode} from 'react';
import {ArrowDown,ArrowLeft,ArrowRight,ArrowUp,ArrowLeftRight,Bookmark,ChevronDown,ChevronUp,Lightbulb,
  Plus,RotateCcw,SlidersHorizontal,Trash2} from 'lucide-react';
import StationPage,{type StationProps} from '../../../StationPage';
import {step,type History} from '../../../core/history';
import {format,pair} from '../../../plane/view';
import {cards,href,type Route} from './activity';
import {closed,components,end,initial,insert,names,nudge,propose,remove,reorder,reverse,road,same,
  samePath,toggleLoop,validScene,type Path,type Rule,type Scene} from './model';
import {ink,RelayBoard,segment} from './RelayBoard';

const rules={free:'不限制',equal:'兩段等長',right:'兩段垂直'};
const arrows=[
  {name:'左',key:'ArrowLeft',dx:-1,dy:0,Icon:ArrowLeft},
  {name:'右',key:'ArrowRight',dx:1,dy:0,Icon:ArrowRight},
  {name:'上',key:'ArrowUp',dx:0,dy:1,Icon:ArrowUp},
  {name:'下',key:'ArrowDown',dx:0,dy:-1,Icon:ArrowDown},
];
type Panel='edit'|'order'|'rules'|'compare';
type Props=StationProps&{modes:ReactNode;route:Route;offline:boolean;doc:History<Scene>;save:(doc:History<Scene>)=>void};
function Steps({path}:{path:Path}){
  return <div className="rl-sum">{components(path).map((d,i)=>{
    const id=path.ids[i];
    return <span key={id} style={{color:ink(id)}}><i>{segment(id)}</i> {pair(d)}</span>;
  })}</div>;
}
export function Playground({route,offline,doc,save,...props}:Props){
  const {past,present,future}=doc;
  const [panel,setPanel]=useState<Panel>('edit');
  const [selected,select]=useState(1);
  const [temp,preview]=useState<Scene>();
  const [cycle,resetPointer]=useState(0);
  const [note,warn]=useState('');
  const [candidate,pick]=useState<Rule>('free');
  const [trace,showTrace]=useState(false);
  const [tips,hint]=useState(0);
  const [explain,show]=useState(false);
  const [confirm,ask]=useState(false);
  const ref=useRef<HTMLDivElement>(null);
  const card=route.card?cards[route.card]:undefined;
  const data=temp??present,{path,rule}=data,steps=path.ids.length;
  const turn=Math.max(1,Math.min(steps-1,selected));
  const loop=closed(path),locked=rule!=='free';
  const previous=temp?present.path:past[past.length-1]?.path;
  const old=data.base??previous;
  const edited=old&&!samePath(old,path);
  const pending=panel==='rules'?propose(present,candidate):undefined;
  const restricted=locked&&!loop;
  const message=note||(offline?'暫存無法使用，離開前請記下走法。':'');
  function cancel(){
    preview(undefined);resetPointer(n=>n+1);warn('');
  }
  function open(next:Panel){
    cancel();setPanel(next);pick(present.rule);ask(false);
  }
  function commit(s?:Scene){
    preview(undefined);
    if(!s||!validScene(s)){warn('坐標超出 ±24 格，請試另一個位置。');return}
    warn('');
    if(!same(s,present))save(step(doc,{type:'commit',value:s}));
  }
  function travel(type:'undo'|'redo'){
    open('edit');save(step(doc,{type}));
  }
  function reset(){
    open('edit');select(1);showTrace(false);hint(0);show(false);commit(initial);
  }
  function adjust(dx:number,dy:number){
    if(panel==='edit'&&steps>1&&!temp)commit(nudge(present,turn,dx,dy));
  }
  useLayoutEffect(()=>{
    if(ref.current?.parentElement)ref.current.parentElement.scrollTop=0;
  },[panel]);
  useEffect(()=>{
    function second(e:PointerEvent){if(!e.isPrimary)cancel()}
    window.addEventListener('pointerdown',second,true);
    window.addEventListener('blur',cancel);
    window.addEventListener('resize',cancel);
    return ()=>{
      window.removeEventListener('pointerdown',second,true);
      window.removeEventListener('blur',cancel);
      window.removeEventListener('resize',cancel);
    };
  },[]);
  useEffect(()=>{
    function key(e:KeyboardEvent){
      if(e.key==='Escape'){open('edit');return}
      if(e.altKey)return;
      if(e.ctrlKey||e.metaKey){
        const k=e.key.toLowerCase();
        if(k==='z'||k==='y'){e.preventDefault();travel(e.shiftKey||k==='y'?'redo':'undo')}
        return;
      }
      const a=arrows.find(d=>d.key===e.key);
      if(a&&panel==='edit'&&steps>1){e.preventDefault();adjust(a.dx,a.dy)}
    }
    window.addEventListener('keydown',key);
    return ()=>window.removeEventListener('keydown',key);
  });

  const back=<button className="rl-back" onClick={()=>open('edit')}><ArrowLeft/>回到操作</button>;
  const compareLine=(title:string,p:Path)=><section className="rl-compare">
    <strong>{title}　總位移 {pair(end(p))}</strong><p>路程約 {format(Math.round(road(p)*100)/100)} 格</p>
    <Steps path={p}/>
  </section>;
  const mode=<div className="rl-row rl-switch">
    <button aria-pressed={panel==='edit'} onClick={()=>open('edit')}>改路線</button>
    <button aria-pressed={panel==='order'} disabled={locked} onClick={()=>open('order')}><ArrowLeftRight/>換順序</button>
  </div>;
  const heading=locked?rules[rule]+'，B 能走到哪裡？':
    steps===1?'直達終點，也能加一個轉彎。':loop?'繞回 A，總位移是零。':
    edited?'路線變了，總位移呢？':'拖動轉彎處，橘箭頭會跟著變嗎？';
  const detail=locked?loop?'A 和 C 重合，B 放在哪裡都等長。':'拖 B 試試，或用下方按鈕沿軌跡移動。':
    steps===1?'點「加一段」放入轉彎處。':edited?'虛線是'+(data.base?'留下的路線。':'上一次的路線。')+'試試交換各段的先後。':
    '拖藍色圓點 B，或點格紙替它換個位置。';
  const action=route.card!=='locus'&&locked?'先解除限制，再試著改路線或換順序。':
    route.card==='compare'&&steps===1?'先加一段，再拖 B 或交換兩段。':
    route.card==='compare'&&steps>2?'先拖 B，再換順序。用上下鍵移動其中一段。':
    route.card==='loop'&&loop?'現在終點和起點重合。試著再換一次順序。':
    route.card==='locus'&&locked?'拖 B 猜一猜，再按「顯示軌跡」驗證。':card?.action;
  function controls(){
    if(panel==='rules')return <>
      {back}<h2>固定 A、C，限制兩段</h2>
      {steps!==2?<p>目前有 {steps} 段。回到「改路線」，增減到兩段就能試。</p>:<>
        <div className="rl-row rl-choices">{(Object.keys(rules) as Rule[]).map(k=>
          <button key={k} aria-pressed={candidate===k} onClick={()=>pick(k)}>{rules[k]}</button>)}</div>
        <p role="status">{!pending?'A、C 重合，兩段非零箭頭無法垂直。先展開路線。':
          candidate==='free'?'解除限制後，B 可以自由拖動。':loop?'A、C 重合，任何 B 都等長，不必移動。':
          '預覽 B '+pair(pending.path.points[1])+'。灰色虛線保留原路線，按套用才移動。'}</p>
        <div className="rl-row"><button onClick={()=>open('edit')}>取消</button>
          <button className="rl-primary" disabled={!pending||!validScene(pending)} onClick={()=>{
            commit(pending);showTrace(false);open('edit');
          }}>套用限制</button></div>
        {candidate==='right'&&<p>空心的 A、C 不能當作直角頂點，因為會出現零向量。</p>}
      </>}
    </>;
    if(panel==='compare')return <>
      {back}<h2>對照兩條路線</h2>
      {old&&compareLine(data.base?'留下的路線':'上次',old)}
      {compareLine('現在',path)}
      {confirm?<div className="rl-row"><button onClick={()=>ask(false)}>取消</button>
        <button className="rl-primary" onClick={()=>{commit({...present,base:path});open('edit')}}>確認替換基準</button></div>:
        <div className="rl-row">
          <button className="rl-primary" onClick={()=>{if(data.base)ask(true);else{commit({...present,base:path});open('edit')}}}>
            {data.base?'替換基準':'留下這次'}</button>
          {data.base&&<button onClick={()=>{commit({...present,base:undefined});open('edit')}}>取消基準</button>}
        </div>}
    </>;
    if(panel==='order')return <>
      <h2>換個順序，還到得了 C 嗎？</h2>
      <p>換序保留各段分量。反向會改變該段的正負號，終點也可能改變。</p>
      {mode}
      {steps===1&&<p>先到「改路線」加一段，就能交換順序。</p>}
      {steps===2&&<div className="rl-row"><button className="rl-primary" onClick={()=>commit(reorder(present,0,1))}>
        <ArrowLeftRight/>交換兩段</button></div>}
      {path.ids.map((id,i)=><div key={id} className="rl-leg">
        <span style={{color:ink(id)}}><i>{segment(id)}</i> {pair(components(path)[i])}</span>
        {steps>2&&<>
          <button disabled={!i} aria-label={'第 '+(i+1)+' 段往前'} onClick={()=>commit(reorder(present,i,i-1))}><ChevronUp/></button>
          <button disabled={i===steps-1} aria-label={'第 '+(i+1)+' 段往後'} onClick={()=>commit(reorder(present,i,i+1))}><ChevronDown/></button>
        </>}
        <button aria-label={'反轉第 '+(i+1)+' 段'} onClick={()=>commit(reverse(present,i))}><RotateCcw/>反向</button>
      </div>)}
      {edited&&<p>{data.base?'基準':'上次'}的總位移 {pair(end(old))}，現在 {pair(end(path))}。</p>}
    </>;
    return <>
      {card?<div className="rl-prompt">
        <div className="rl-caption">
          <a href={href('try',route.card==='compare'?'loop':route.card==='loop'?'locus':'compare')}>換問題</a>
          <button className="rl-hint" aria-label="提示" onClick={()=>{hint(tips%3+1);show(false)}}>
            <Lightbulb/>提示{tips?' '+tips+'/3':''}</button>
          <button onClick={()=>show(!explain)}>{explain?'收起':'看解說'}</button>
        </div>
        <h2>{card.question}</h2>
        <p role="status">{explain?card.why:tips?card.hints[tips-1]:action}</p>
      </div>:<div className="rl-prompt"><h2>{heading}</h2><p>{detail}</p></div>}
      {mode}
      <div className="rl-fixed">固定 A、C {locked?' · '+rules[rule]:' · '+steps+' 段'}
        {steps>1&&<strong>{names[turn]} {pair(path.points[turn])}</strong>}</div>
      <Steps path={path}/>
      {steps>2&&<div className="rl-row rl-turns">
        {path.points.slice(1,-1).map((_,i)=><button key={i} onClick={()=>select(i+1)} aria-pressed={turn===i+1}>
          移動 {names[i+1]}</button>)}</div>}
      {steps>1&&<div className="rl-row rl-arrows">
        {restricted?<>{[-1,1].map(k=><button key={k} onClick={()=>adjust(k,0)}>
          {rule==='right'?k===1?'逆時針':'順時針':k===1?'沿線前進':'沿線後退'}</button>)}</>:
          arrows.map(({name,dx,dy,Icon})=><button key={name} aria-label={'往'+name+'移'} onClick={()=>adjust(dx,dy)}><Icon/></button>)}
      </div>}
      {locked?<div className="rl-row">
        <button aria-pressed={trace} onClick={()=>showTrace(!trace)}>{trace?'隱藏軌跡':'顯示軌跡'}</button>
        <button onClick={()=>{commit({...present,rule:'free'});showTrace(false)}}>解除限制</button>
      </div>:<div className="rl-row rl-actions">
        <button disabled={steps>=4} onClick={()=>{
          const i=steps===1?0:turn;
          commit(insert(present,i));select(i+1);
        }}><Plus/>加一段</button>
        <button disabled={steps===1} onClick={()=>{commit(remove(present,turn));select(Math.max(1,turn-1))}}>
          <Trash2/>移除 {steps===1?'轉彎':names[turn]}</button>
        <button onClick={()=>commit(toggleLoop(present))}>{loop?'展開路線':'回到 A'}</button>
      </div>}
      <div className="rl-row rl-more">
        <button onClick={()=>open('rules')}><SlidersHorizontal/>限制</button>
        <button onClick={()=>open('compare')}><Bookmark/>{data.base?'看比較':'留下比較'}</button>
      </div>
      {card&&<a href={href('free')}>關閉問題，保留改動</a>}
    </>;
  }
  const board={data:pending??data,old:pending?present.path:old,selected:turn,trace:panel!=='rules'&&trace,
    cycle,locked:panel!=='edit'};
  return <StationPage {...props} undo={past.length?()=>travel('undo'):undefined} redo={future.length?()=>travel('redo'):undefined}
    reset={reset}
    board={<>
      {panel==='edit'?<RelayBoard {...board} editable choose={select} preview={preview} commit={commit} warn={warn}/>:
        <RelayBoard {...board} editable={false}/>}
      {message&&<div className="rl-notice" role="status">{message}</div>}
    </>}
    controls={<div ref={ref} className="rl-panel">{controls()}</div>}/>;
}
