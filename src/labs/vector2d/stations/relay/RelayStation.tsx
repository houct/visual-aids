import {useEffect,useLayoutEffect,useState} from 'react';
import {ArrowLeft,Check,Lightbulb,LockKeyhole,Undo2} from 'lucide-react';
import StationPage,{StationModes,type StationProps} from '../../../StationPage';
import {step} from '../../../core/history';
import {rememberStation} from '../../../resume';
import {pair} from '../../../plane/view';
import {cards,encode,hints,href,inProgress,newTrial,restore,routeOf,storageKey,type Route,type Trial} from './activity';
import {checkTrial,materials,trialPath,type Piece,type Scene} from './model';
import {ink,RelayBoard} from './RelayBoard';
import {Playground} from './Playground';
import './relay.css';

export default function RelayStation(props:StationProps){
  const [loaded]=useState(restore);
  const [book,setBook]=useState(loaded.book);
  const [error,fail]=useState(loaded.error);
  const route=routeOf(new URLSearchParams(location.hash.split('?')[1]));
  useLayoutEffect(()=>{
    if(book===loaded.book||error)return;
    try{sessionStorage.setItem(storageKey,encode(book));rememberStation('relay')}catch{fail('off')}
  },[book,error,loaded]);
  if(error==='invalid'||!route)return <main className="ml-page rl-panel rl-warning">
    <h1>{route?'這份接力紀錄無法讀取':'找不到這個問題或挑戰'}</h1>
    {route?<><p>舊紀錄會保留，也可以開一張不寫回的圖。</p>
      <button onClick={()=>location.reload()}>重試</button><button onClick={()=>fail('off')}>開新例子</button></>:
      <a href={href('free')}>回自由玩</a>}
    <a href={props.back}>回實驗室</a>
  </main>;
  const modes=<StationModes current={route.play} href={mode=>href(mode,mode==='free'?undefined:route.card)}/>;
  const shared={...props,route,modes,offline:!!error};
  if(route.play==='challenge')return <Challenge {...shared} key={route.card} trial={book.trial}
    save={trial=>setBook({...book,trial,last:route})}
    adopt={value=>{
      setBook({...book,free:step(book.free,{type:'commit',value}),last:{play:'free'}});
      location.hash=href('free');
    }}/>;
  return <Playground {...shared} key={route.card??'free'} doc={book.free}
    save={free=>setBook({...book,free,last:route})}/>;
}

type Props=StationProps&{modes:React.ReactNode;route:Route;offline:boolean;trial:Trial;save:(trial:Trial)=>void;adopt:(s:Scene)=>void};
function Challenge({route,trial,save,adopt,offline,...props}:Props){
  const {doc,tips}=trial,{past,present,future}=doc;
  const [panel,open]=useState<'resume'|'play'|'adopt'>(()=>inProgress(trial)?'resume':'play');
  const [checked,check]=useState(false);
  const blocked=panel!=='play';
  const path=trialPath(present),data:Scene={path,rule:'free'};
  const result=checked?checkTrial(present):undefined;
  const back=<a href={route.card?href('try',route.card):href('free')} title={route.card?cards[route.card].title:'自由玩'}><ArrowLeft/>回原圖</a>;
  function commit(next:Piece[]){
    if(blocked)return;
    check(false);
    save({doc:step(doc,{type:'commit',value:next}),tips:next.length?tips:0});
  }
  function add(k:Piece){
    if(present.length<3)commit([...present,k]);
  }
  function travel(type:'undo'|'redo'){
    if(blocked)return;
    check(false);save({...trial,doc:step(doc,{type})});
  }
  useEffect(()=>{
    function key(e:KeyboardEvent){
      if(e.key==='Escape'&&panel==='adopt')open('play');
      if(blocked||e.altKey)return;
      if(e.ctrlKey||e.metaKey){
        const k=e.key.toLowerCase();
        if(k==='z'||k==='y'){e.preventDefault();travel(e.shiftKey||k==='y'?'redo':'undo')}
      }else if(!e.repeat&&(e.key==='u'||e.key==='v'))add(e.key);
    }
    window.addEventListener('keydown',key);
    return ()=>window.removeEventListener('keydown',key);
  });
  const controls=panel==='resume'?<>
    <h2>繼續拼出位移嗎？</h2><p>這個分頁保留了 V02 的走法。</p>
    <div className="rl-row">
      <button className="rl-primary" onClick={()=>open('play')}>接續上次</button>
      <button onClick={()=>{save(newTrial());open('play')}}>重新開始</button>
    </div>{back}
  </>:panel==='adopt'?<>
    <h2>帶回自由玩？</h2><p>這條路線會取代原圖。按「復原」可以找回。</p>
    <div className="rl-row"><button onClick={()=>open('play')}>取消</button>
      <button className="rl-primary" onClick={()=>adopt(data)}>帶回自由玩</button></div>
  </>:<>
    <div className="rl-caption"><LockKeyhole/>V02　拼出位移
      <button className="rl-hint" aria-label="提示" onClick={()=>{check(false);save({...trial,tips:tips%3+1})}}>
        <Lightbulb/>提示{tips?' '+tips+'/3':''}</button>
    </div>
    <h2>從 O 走三段，到達 P (3, 3)。</h2>
    <p role="status" data-pass={result===''}>{result!==undefined?result||'成功！三段首尾相接，到達 (3, 3)。換個順序也行嗎？':
      tips?hints[tips-1]:present.length===3?'按「檢查位置」，或先退一段換別支箭頭。':'點 u 或 v 接下一段，同一支可以重複用。'}</p>
    <div className="rl-row rl-pieces">{(['u','v'] as const).map((k,i)=>
      <button key={k} style={{color:ink(i+1)}} disabled={present.length===3} onClick={()=>add(k)}
        aria-label={'接上 '+k}><i>{k}</i> {pair(materials[k])}</button>)}</div>
    <div className="rl-slots" aria-label="已選路線">{[0,1,2].map(i=>
      <b key={i} style={{color:present[i]?ink(present[i]==='u'?1:2):undefined}}>{present[i]??'·'}</b>)}
      <button disabled={!present.length} onClick={()=>commit(present.slice(0,-1))}><Undo2/>退一段</button>
    </div>
    <div className="rl-row">{back}<button className="rl-primary" onClick={()=>check(true)}><Check/>檢查位置</button></div>
    <button disabled={!present.length} onClick={()=>open('adopt')}>拿這題自由玩</button>
  </>;
  return <StationPage {...props}
    undo={!blocked&&past.length?()=>travel('undo'):undefined} redo={!blocked&&future.length?()=>travel('redo'):undefined}
    reset={blocked?undefined:()=>commit([])}
    board={<>
      <RelayBoard data={data} trial={present} add={add} locked={blocked} selected={0} cycle={0} editable={false} trace={false}/>
      {offline&&<div className="rl-notice" role="status">暫存無法使用，離開前請記下走法。</div>}
    </>}
    controls={<div key={panel} className="rl-panel">{controls}</div>}/>;
}
