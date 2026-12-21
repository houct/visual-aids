import {useEffect,useLayoutEffect,useRef,useState} from 'react';
import {ArrowDown,ArrowLeft,ArrowRight,ArrowUp,Check,Copy,Lightbulb,LockKeyhole,Move,SlidersHorizontal} from 'lucide-react';
import StationPage,{StationModes,type StationProps} from '../../../StationPage';
import {step} from '../../../core/history';
import {rememberStation} from '../../../resume';
import {format,pair} from '../../../plane/view';
import {active,angle,at,checkTrial,delta,duplicate,equal,initial,legalTrial,length,nudge,replace,same,sameArrow,
  scale,target,validScene,zero,type Lock,type Part,type Scene} from './model';
import {cards,encode,hasProgress,href,restore,routeOf,storageKey,trialHints,work,type Route,type Work} from './activity';
import {MoveBoard} from './MoveBoard';
import './move.css';

export default function MoveStation(props:StationProps){
  const [loaded]=useState(restore);
  const [book,setBook]=useState(loaded.book);
  const [error,fail]=useState(loaded.error);
  const route=routeOf(new URLSearchParams(location.hash.split('?')[1]));
  useLayoutEffect(()=>{
    if(book===loaded.book||error)return;
    try{sessionStorage.setItem(storageKey,encode(book));rememberStation('move')}catch{fail('off')}
  },[loaded,book,error]);
  if(!route||error==='invalid')return <main className="ml-page mv-warning">
    <h1>{route?'這份搬運紀錄無法讀取':'找不到這個問題或挑戰'}</h1>
    {route?<><p>舊紀錄會保留。也可以開一張不寫入暫存的新圖。</p>
      <button onClick={()=>location.reload()}>重試</button><button onClick={()=>fail('off')}>開新例子</button></>:
      <a href={href('free')}>回自由玩</a>}
    <a href={props.back}>回實驗室</a>
  </main>;
  const id=route.play==='challenge'?'trial':'free';
  return <Experiment {...props} key={route.play+(route.card??'')} route={route} page={book[id]} offline={!!error}
    save={next=>setBook({...book,[id]:next,last:route})}
    adopt={scene=>{
      const doc=step(book.free.doc,{type:'commit',value:scene});
      setBook({...book,free:{...book.free,doc},last:{play:'free'}});
      location.hash=href('free');
    }}/>;
}

type Panel='walk'|'compare'|'scale'|'locks'|'adopt';
type Props=StationProps&{route:Route;page:Work;offline:boolean;save:(w:Work)=>void;adopt:(s:Scene)=>void};
const directions=[
  {name:'左',key:'ArrowLeft',dx:-1,dy:0,Icon:ArrowLeft},
  {name:'右',key:'ArrowRight',dx:1,dy:0,Icon:ArrowRight},
  {name:'上',key:'ArrowUp',dx:0,dy:1,Icon:ArrowUp},
  {name:'下',key:'ArrowDown',dx:0,dy:-1,Icon:ArrowDown},
];
const locks:Record<Lock,string>={none:'自由拉動',length:'鎖長旋轉',direction:'鎖方向伸縮'};

function Experiment({route,page,save,adopt,offline,...props}:Props){
  const {doc}=page,{past,present,future}=doc;
  const trial=route.play==='challenge';
  const card=route.play==='try'&&route.card?cards[route.card]:undefined;
  const [resume,ask]=useState(()=>trial&&hasProgress(page));
  const [checked,check]=useState(false);
  const [explain,show]=useState(false);
  const [tips,hint]=useState(trial?page.hints:0);
  const [part,choose]=useState<Part>('body');
  const [panel,open]=useState<Panel>('walk');
  const [base,anchor]=useState(present);
  const [replaceBase,confirmBase]=useState(false);
  const [temp,preview]=useState<Scene>();
  const [cycle,resetPointer]=useState(0);
  const [note,tell]=useState('');
  const controls=useRef<HTMLDivElement>(null);
  const data=temp??present,v=active(data);
  const matches=equal(delta(v),delta(data.base));
  const atC=equal(v.a,target);
  const blocked=resume||panel==='adopt';
  const back=route.card?href('try',route.card):href('free');
  const returnLink=<a href={back}><ArrowLeft/>回原圖</a>;
  const name=data.selected==='main'?'藍':'綠';
  const other=data.selected==='main'?data.copy:data.main;
  const result=trial&&checked?checkTrial(present):undefined;
  const issue=offline?'無法寫入暫存，離開前請記下走法。':note;
  function cancel(){preview(undefined);resetPointer(n=>n+1)}
  function change(next:Panel){
    cancel();open(next);tell('');confirmBase(false);
    if(next==='scale')anchor(present);
  }
  function commit(s:Scene){
    preview(undefined);
    if(!validScene(s)){tell('超出操作範圍。試著靠近原點或縮短箭頭。');return}
    if(trial&&!legalTrial(s)||same(s,present))return;
    save({...page,doc:step(doc,{type:'commit',value:s})});
    check(false);tell('');
  }
  function travel(type:'undo'|'redo'){
    if(blocked)return;
    change('walk');check(false);
    save({...page,doc:step(doc,{type})});
  }
  function reset(){
    change('walk');choose('body');check(false);hint(0);show(false);
    save({doc:same(present,initial)?doc:step(doc,{type:'commit',value:initial}),hints:0});
  }
  function selectOther(){
    if(!present.copy||trial)return;
    const selected=present.selected==='main'?'copy':'main';
    save({...page,doc:{...doc,present:{...present,selected,lock:'none'}}});
    choose('body');
  }
  function adjust(dx:number,dy:number){
    if(!blocked&&!temp&&panel!=='scale')commit(nudge(present,trial?'body':part,dx,dy));
  }
  useLayoutEffect(()=>{
    if(controls.current?.parentElement)controls.current.parentElement.scrollTop=0;
  },[panel,resume]);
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
      if(e.key==='Escape'){
        if(temp)cancel();else change('walk');
        return;
      }
      if(e.altKey||blocked)return;
      if(e.ctrlKey||e.metaKey){
        const k=e.key.toLowerCase();
        if(k==='z'||k==='y'){e.preventDefault();travel(e.shiftKey||k==='y'?'redo':'undo')}
        return;
      }
      const d=directions.find(a=>a.key===e.key);
      if(d&&panel==='walk'){e.preventDefault();adjust(d.dx,d.dy)}
    }
    window.addEventListener('keydown',key);
    return ()=>window.removeEventListener('keydown',key);
  });

  const heading=zero(v)?'長度為 0，方向無定義。':part==='tip'?'起點固定，拉動尖端。':part==='tail'?'尖端固定，移動起點。':
    atC&&matches?'搬到了！分量沒變。':!matches?'兩個分量還相同嗎？':
    !sameArrow(v,data.base)?'位置變了，分量沒變。':'把'+name+'箭頭搬到 C，兩個數字會變嗎？';
  const prompt=zero(v)?'拖同心圓拉開兩端，或選「搬整支」移動零向量。':
    data.lock!=='none'?locks[data.lock]+'中。長度 '+format(length(v))+'，方向角 '+angle(v)+'。':
    part!=='body'?'點格點也能移動選定的端點。換回「搬整支」試試。':
    atC?'改拉尖端，看看分量還會不會一樣。':'拖「搬我」讓箭尾對準 C，也可以直接點 C。';
  const tipsButton=<button className="mv-hint" aria-label="提示" onClick={()=>{
    const n=tips%3+1;hint(n);check(false);show(false);
    if(trial)save({...page,hints:n});
  }}><Lightbulb/>提示{tips?' '+tips+'/3':''}</button>;
  const backButton=<button className="mv-back" onClick={()=>change('walk')}><ArrowLeft/>回到操作</button>;
  const compare=(title:string,arrow:typeof v)=><div className="mv-line">
    <b>{title}</b><span>{pair(delta(arrow))}</span><span>長度 {format(length(arrow))}</span>
  </div>;
  function body(){
    if(resume)return <>
      <h2>繼續搬運箭頭嗎？</h2><p>這個分頁保留了 V01 的走法。</p>
      <div className="mv-row">
        <button className="mv-primary" onClick={()=>ask(false)}>接續上次</button>
        <button onClick={()=>{save(work());hint(0);ask(false)}}>重新開始</button>
      </div>{returnLink}
    </>;
    if(panel==='adopt')return <>
      <h2>帶回自由玩？</h2><p>這支箭頭將取代目前的自由圖。可以按「復原」找回原圖。</p>
      <div className="mv-row"><button onClick={()=>change('walk')}>取消</button>
        <button className="mv-primary" onClick={()=>adopt(present)}>帶回自由玩</button></div>
    </>;
    if(panel==='compare')return <>
      {backButton}
      <h2>{matches?name+'箭頭和基準向量相等。':'和基準箭頭比較'}</h2>
      {compare('灰色基準',data.base)}{compare(name+'箭頭',v)}
      {other&&compare(data.selected==='main'?'綠箭頭':'藍箭頭',other)}
      {other&&<p>兩支箭頭{equal(delta(v),delta(other))?'相等。':'分量不同。'}</p>}
      <div className="mv-row">
        {other?<button onClick={selectOther}>改選{data.selected==='main'?'綠':'藍'}箭頭</button>:
          <button onClick={()=>{commit(duplicate(present));choose('body')}}><Copy/>複製箭頭</button>}
        <button onClick={()=>commit(replace(present,at(v,(other??data.base).a)))}>對齊起點</button>
      </div>
      {replaceBase?<div className="mv-row">
        <button onClick={()=>confirmBase(false)}>取消</button>
        <button className="mv-primary" onClick={()=>{commit({...present,base:v});confirmBase(false)}}>確認替換基準</button>
      </div>:<div className="mv-row">
        <button onClick={()=>confirmBase(true)}>設為基準</button>
        {other&&<button onClick={()=>commit({main:present.main,selected:'main',base:present.base,lock:'none'})}>移除綠色副本</button>}
      </div>}
    </>;
    if(panel==='locks')return <>
      {backButton}<h2>拉端點時，固定什麼？</h2>
      <p>{zero(v)?'零向量沒有方向，請先拉出尖端。':'鎖長時可以旋轉。鎖方向時只能沿同一射線伸縮。'}</p>
      <div className="mv-row">{(Object.keys(locks) as Lock[]).map(k=>
        <button key={k} disabled={k!=='none'&&zero(v)} aria-pressed={k===data.lock}
          onClick={()=>{commit({...present,lock:k});choose('tip');change('walk')}}>{locks[k]}</button>)}</div>
      <div className="mv-line"><b>長度 {format(length(v))}</b><span>方向 {angle(v)}</span></div>
      <p>方向角從正 x 軸逆時針量起。</p>
    </>;
    if(panel==='scale'){
      const source=active(base);
      return <>
        {backButton}<h2>箭頭要變成幾倍？</h2>
        <p>{base.lock==='length'?'長度已鎖定。先解除限制再改倍數。':base.lock==='direction'?'方向已鎖定。反向前先解除限制。':
          zero(source)?'零向量乘任何數仍是零向量。回去拉出尖端再試。':'固定起點，以打開面板時的箭頭為 1 倍。'}</p>
        <div className="mv-row mv-factors">{[-2,-1,-.5,0,.5,1,2].map(k=>{
          const next=scale(base,source,k);
          return <button key={k} disabled={zero(source)||base.lock==='length'||base.lock==='direction'&&k<0}
            aria-label={format(k)+' 倍'} aria-pressed={!zero(source)&&sameArrow(active(next),v)&&
            (base.lock!=='direction'||k>=0)&&(base.lock!=='length'||k===1)}
            onClick={()=>commit(next)}>{format(k)}</button>;
        })}</div>
        {compare('1 倍',source)}{compare('現在',v)}
        <p>{zero(v)?'長度為 0，方向無定義。':('目前的方向角是 '+angle(v)+'。')}</p>
        {base.lock!=='none'&&<button onClick={()=>{const next:Scene={...present,lock:'none'};commit(next);anchor({...base,lock:'none'})}}>解除限制</button>}
      </>;
    }
    return <>
      {trial?<div className="mv-prompt">
        <div className="mv-caption"><LockKeyhole/>V01　搬運箭頭{tipsButton}</div>
        <h2>只用平移，把起點搬到 C。</h2>
        <p role="status" data-pass={result===''}>{result!==undefined?result||'成功！兩個分量沒變，終點到了 (4, 1)。':tips?trialHints[tips-1]:'拖動整支箭頭，完成後按「檢查位置」。'}</p>
      </div>:card?<div className="mv-prompt">
        <div className="mv-caption">
          <a href={href('try',route.card==='compare'?'reverse':'compare')}>換問題</a>{tipsButton}
          <button onClick={()=>show(!explain)}>{explain?'收起':'看解說'}</button>
        </div>
        <h2>{card.question}</h2><p role="status">{explain?card.why:tips?card.hints[tips-1]:card.action}</p>
      </div>:<div className="mv-prompt" role="status">
        <h2>{heading}</h2><p>{prompt}</p>
      </div>}
      <div className="mv-coords">
        <span>起點 <b>{pair(v.a)}</b></span><span>尖端 <b>{pair(v.b)}</b></span>
      </div>
      {!trial&&<div className="mv-row mv-selector">{(['body','tip','tail'] as const).map((key,i)=>
        <button key={key} aria-pressed={key===part} onClick={()=>choose(key)}>{i===0&&<Move/>}{['搬整支','拉尖端','移起點'][i]}</button>)}</div>}
      <div className="mv-row mv-arrows">{directions.map(({name,dx,dy,Icon})=>
        <button key={name} aria-label={'往'+name+'移'} title={'往'+name+'移'} onClick={()=>adjust(dx,dy)}><Icon/></button>)}</div>
      {trial?<><div className="mv-row">{returnLink}
        <button className="mv-primary" onClick={()=>check(true)}><Check/>檢查位置</button>
      </div><button className="mv-back" onClick={()=>change('adopt')}>拿這題自由玩</button></>:<>
        <div className="mv-row mv-actions">
          <button onClick={()=>change('compare')}><Copy/>複製比較</button>
          <button onClick={()=>change('locks')}><SlidersHorizontal/>{data.lock==='none'?'鎖定':locks[data.lock]}</button>
          <button onClick={()=>change('scale')}>× 倍數</button>
        </div>
        {other&&<button className="mv-back" onClick={selectOther}>改選{data.selected==='main'?'綠':'藍'}箭頭</button>}
        {card&&<a href={href('free')}>關閉問題，保留改動</a>}
      </>}
    </>;
  }
  return <StationPage {...props} modes={<StationModes current={route.play} href={mode=>href(mode,mode==='free'?undefined:route.card)}/>}
    undo={!blocked&&past.length?()=>travel('undo'):undefined} redo={!blocked&&future.length?()=>travel('redo'):undefined}
    reset={blocked?undefined:reset}
    board={<>
      <MoveBoard data={data} part={part} trial={trial} locked={blocked||panel==='scale'} cycle={cycle}
        choose={choose} preview={preview} commit={commit} selectOther={selectOther}/>
      {issue&&<div className="mv-notice" role="status">{issue}</div>}
    </>}
    controls={<div className="mv-panel" ref={controls}>{body()}</div>}/>;
}
