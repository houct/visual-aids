import {useEffect,useLayoutEffect,useRef,useState} from 'react';
import {ArrowLeft,Bookmark,Check,Compass,Copy,LockKeyhole,SlidersHorizontal} from 'lucide-react';
import StationPage,{type StationProps} from '../../../StationPage';
import {step} from '../../../core/history';
import {rememberStation} from '../../../resume';
import {MixBoard} from './MixBoard';
import {Adjust} from './Controls';
import {Compare,Directions,Rules} from './Editors';
import {ChooseCard,destination,Hints,Modes,Prompt} from './Activities';
import {cards,encode,observation,restore,routeOf,slot,storageKey,trialHints,work,type Book,type Route,type Work} from './activity';
import {checkTrial,coords,fixedTrial,initial,picture,reference,same,withRule,type FactorKey,type Handle,type Scene} from './model';
import {Projector,type Projection} from './Projector';
import './mix.css';
import './activities.css';
import './teaching.css';

type Panel='walk'|'target'|'u'|'v'|'rules'|'compare';
type RunProps=StationProps & {
  route:Route; page:Work; save:(next:Work)=>void; replaceFree:(value:Scene)=>void;
  notice?:string;
  examplesBook:Book; hintCount:number; hintNext:()=>void;
};

export default function MixStation(props:StationProps){
  const [loaded]=useState(restore);
  const [{book,last},update]=useState({book:loaded.book,last:{play:'free'} as Route});
  const [error,fail]=useState(loaded.error);
  const route=routeOf(new URLSearchParams(location.hash.split('?')[1]));
  const id=slot(route);
  useLayoutEffect(()=>{
    if(book===loaded.book||error)return;
    try{sessionStorage.setItem(storageKey,encode(book,last));rememberStation('mix')}catch{fail('off')}
  },[book,last,error,loaded]);
  const save=(key:keyof Book,next:Work,at=route)=>update(prev=>({book:{...prev.book,[key]:next},last:at}));
  if(route.invalid||error==='invalid')return <main className="ml-page mc-warning">
    <h1>{route.invalid?'找不到這個問題或挑戰':'這份分頁紀錄無法讀取'}</h1>
    {route.invalid?<a href={destination('free')}>回自由玩</a>:<>
      <p>舊紀錄仍保留。你可以重試，或開一張不寫入暫存的新圖。</p>
      <button onClick={()=>location.reload()}>重試</button>
      <button onClick={()=>fail('off')}>開新例子</button>
    </>}
    <a href={props.back}>回實驗室</a>
  </main>;
  const hintId=route.card??id;
  const hintPage=book[hintId];
  return <Run key={route.play+id+(route.card??'')} {...props} route={route} page={book[id]} save={next=>save(id,next)}
    examplesBook={book} hintCount={hintPage.hints}
    hintNext={()=>save(hintId,{...hintPage,hints:Math.min(3,hintPage.hints+1)})}
    notice={error?'無法寫入暫存，請在離開前記下這次走法。':undefined}
    replaceFree={value=>{
      const free=book.free;
      save('free',{...free,doc:step(free.doc,{type:'commit',value:{...picture(value),saved:free.doc.present.saved}})},{play:'free'});
      location.hash=destination('free');
    }}/>;
}

function Run({route,page,save,replaceFree,notice,examplesBook,hintCount:hints,hintNext,...props}:RunProps){
  const {doc,start}=page;
  const {present,past,future}=doc;
  const challenge=route.play==='challenge';
  const back=route.back?destination('try',route.back,route.current):destination('free');
  const picking=route.play==='try'&&!route.card;
  const card=route.card&&cards[route.card];
  const [resume,askResume]=useState(()=>challenge&&!!(hints||past.length||future.length||!same(start,present)));
  const [checked,check]=useState(false);
  const [axis,setAxis]=useState<FactorKey>('t');
  const [panel,open]=useState<Panel>('walk');
  const [box,setBox]=useState(present.box);
  const [temp,render]=useState<Scene>();
  const [feedback,explain]=useState('');
  const [detail,showMore]=useState(false);
  const [copy,askCopy]=useState(false);
  const [projection,project]=useState<Projection>();
  const restoreFocus=useRef(false);
  const pending=useRef<Scene>();
  const [cycle,restart]=useState(0);
  const controls=useRef<HTMLDivElement>(null);
  const focusControl=useRef(false);
  const rulePreview=panel==='rules'&&box!==present.box;
  const data=temp??(rulePreview?withRule(present,box):present);
  const prior=rulePreview||temp?present:same(present,start)&&!present.saved?undefined:past[past.length-1];
  const previous=route.play==='free'?reference(data,prior):data.saved??prior;
  const blocked=picking||resume||copy||!!projection;
  const locked=blocked||challenge||panel==='rules'||panel==='compare';
  const target=panel==='target';

  useLayoutEffect(()=>{
    const el=controls.current;
    if(el?.parentElement)el.parentElement.scrollTop=0;
    if(restoreFocus.current&&!projection){
      el?.closest('main')?.querySelector<HTMLButtonElement>('.mc-hide')?.focus({preventScroll:true});
      restoreFocus.current=false;
    }
    if(focusControl.current){
      el?.querySelector<HTMLElement>('[role=slider]')?.focus({preventScroll:true});
      focusControl.current=false;
    }
  },[axis,panel,blocked,cycle]);

  function preview(value:Scene){pending.current=value;render(value);explain('');check(false)}
  function cancel(){
    if(!pending.current)return;
    pending.current=undefined;render(undefined);restart(n=>n+1);
  }
  function commit(next:Scene){
    if(challenge&&!fixedTrial(next))return;
    if(same(next,present)&&next.saved===present.saved)return;
    save({...page,doc:step(doc,{type:'commit',value:next})});
    check(false);explain('');
  }
  function finish(){
    const next=pending.current;
    pending.current=undefined;render(undefined);
    if(next)commit(next);
  }
  function changePanel(next:Panel){
    cancel();explain('');open(next);setBox(present.box);
  }
  function close(){changePanel('walk')}
  function choose(key:FactorKey){
    focusControl.current=true;setAxis(key);close();
  }
  function travel(type:'undo'|'redo'){
    if(blocked)return;
    cancel();check(false);explain('');
    if(panel==='rules'||panel==='compare')open('walk');
    save({...page,doc:step(doc,{type})});
  }
  function reset(){
    close();setAxis('t');check(false);showMore(false);restart(n=>n+1);
    save({...page,hints:0,doc:same(present,start)&&!present.saved?doc:step(doc,{type:'commit',value:start})});
  }
  function startProjection(){
    cancel();
    restoreFocus.current=true;
    project({before:picture(previous??present),now:picture(present),hidden:true});
  }
  useEffect(()=>{
    function key(e:KeyboardEvent){
      if(e.target instanceof HTMLInputElement)return;
      if(e.key==='Escape'){
        if(projection)project(undefined);
        else if(pending.current)cancel();
        else if(copy)askCopy(false);
        else close();
        return;
      }
      if(!(e.ctrlKey||e.metaKey)||e.altKey)return;
      const key=e.key.toLowerCase();
      if(key==='z'||key==='y'){
        e.preventDefault();travel(e.shiftKey||key==='y'?'redo':'undo');
      }
    }
    window.addEventListener('keydown',key);
    return ()=>window.removeEventListener('keydown',key);
  });
  useEffect(()=>{
    function interrupt(e:PointerEvent){if(!e.isPrimary)cancel()}
    window.addEventListener('pointerdown',interrupt,true);
    window.addEventListener('blur',cancel);
    window.addEventListener('resize',cancel);
    return ()=>{
      window.removeEventListener('pointerdown',interrupt,true);
      window.removeEventListener('blur',cancel);
      window.removeEventListener('resize',cancel);
    };
  },[]);

  const solution=challenge&&checked?checkTrial(data):undefined;
  const hintList=card?.hints??trialHints;
  const hint=<Hints count={hints} list={hintList} next={()=>{check(false);showMore(false);hintNext()}}/>;
  const more=()=>{
    if(!present.saved){
      commit({...present,saved:picture(present)});
      explain('已留圖。改條件後，灰色虛線會保留原路。');
    }else changePanel('compare');
  };
  function select(handle:Handle){open(handle)}
  const editor={data:present,commit,close};

  function body(){
    if(picking)return <ChooseCard book={examplesBook}/>;
    if(resume)return <div className="mc-editor">
      <h2>接著破解斜格嗎？</h2>
      <p>這個分頁有上次的 V05 走法。你的自由圖仍然保留。</p>
      <div className="mc-options">
        <button className="mc-primary" onClick={()=>askResume(false)}>接續上次</button>
        <button onClick={()=>{save(work(start));askResume(false)}}>重新開始</button>
      </div>
      <a className="mc-back" href={back}><ArrowLeft/>回原圖</a>
    </div>;
    if(copy)return <div className="mc-editor"><h2>把這次走法帶回自由玩？</h2>
      <p>會替換目前的自由圖。原圖可以用「復原」找回，留圖仍然保留。</p>
      <div className="mc-options">
        <button onClick={()=>askCopy(false)}>取消</button>
        <button className="mc-primary" onClick={()=>replaceFree(present)}>帶回自由玩</button>
      </div></div>;
    if(panel==='rules')return <Rules {...editor} box={box} select={setBox}/>;
    if(panel==='compare')return <Compare {...editor}/>;
    if(panel==='u'||panel==='v')return <Directions {...editor} id={panel} choose={select}/>;

    return <>
      {challenge?<div className="mc-prompt mc-question">
        <div className="mc-caption"><LockKeyhole/>V05　破解斜格 {hint}</div>
        <h2>只改兩個倍數，走到 P。</h2>
        <p role="status" className={checked&&!solution?'mc-pass':''}>
          {checked?(solution||'成功！綠色走兩次，藍色反向走半支。'):hints?trialHints[hints-1]:
            '固定 u '+coords(data.u)+'、v '+coords(data.v)+' 和 P '+coords(data.target)+'。'}
        </p>
      </div>:card?<div className="mc-prompt mc-question">
        <div className="mc-caption"><a href={destination('try')}><ArrowLeft/>換問題</a>{hint}
          <button onClick={()=>showMore(!detail)}>{detail?'收起':'看解說'}</button>
        </div>
        <h2>{card.question}</h2>
        <p role="status">{detail?card.why:hints?card.hints[hints-1]:observation(route.card!,data)}</p>
      </div>:<Prompt data={data} previous={previous} axis={axis} target={target}/>}
      <Adjust data={data} axis={axis} choose={choose} target={target} cycle={cycle} allowTarget={!challenge}
        guide={route.play==='free'&&axis==='t'&&!present.saved&&same(present,initial)}
        editTarget={()=>changePanel('target')} limit={3*Math.max(1,Math.ceil(Math.abs(present[axis])/3))}
        preview={preview} finish={finish} cancel={cancel} commit={commit}/>
      {challenge?<div className="mc-options mc-check">
        <a href={back}><ArrowLeft/>回原圖</a>
        <button className="mc-primary" onClick={()=>check(true)}><Check/>檢查走法</button>
      </div>:<div className="mc-actions">
        <button onClick={()=>changePanel('v')}><Compass/>改方向</button>
        <button data-active={present.box} onClick={()=>changePanel('rules')}><SlidersHorizontal/>改規則</button>
        <button data-active={!!present.saved} onClick={more}><Bookmark/>{present.saved?'比較':'留下這次'}</button>
      </div>}
      {card&&!route.current&&<div className="mc-transfer">
        <a href={destination('free')}>回原圖</a>
        <button onClick={()=>askCopy(true)}><Copy/>採用例子</button>
      </div>}
      {challenge&&<div className="mc-transfer"><button onClick={()=>askCopy(true)}><Copy/>拿這題自由玩</button></div>}
      {card&&route.current&&<div className="mc-transfer"><a href={destination('free')}>關閉問題，保留改動</a></div>}
    </>;
  }
  const actions={preview,finish,cancel,select,explain};
  if(projection)return <Projector value={projection} set={project} close={()=>project(undefined)}>
    <MixBoard {...actions} edit="locked" data={{...projection.now,saved:projection.before}} cycle={cycle}
      reveal={!projection.hidden} concealed={projection.hidden}/>
  </Projector>;
  return <StationPage {...props} modes={<Modes route={route}/>} undo={!blocked&&past.length?()=>travel('undo'):undefined}
    redo={!blocked&&future.length?()=>travel('redo'):undefined} reset={blocked?undefined:reset}
    board={<>
      <MixBoard data={data} previous={previous} edit={locked?'locked':panel==='u'||panel==='v'||target?panel:'mix'}
        {...actions} reveal={!challenge||checked&&!solution} cycle={cycle}
        project={!challenge&&!blocked&&panel!=='rules'?startProjection:undefined}/>
      {(feedback||notice)&&<div className="mc-toast" role="status">{feedback||notice}</div>}
    </>}
    controls={<div className="mc-panel" ref={controls}>{body()}</div>}
  />;
}
