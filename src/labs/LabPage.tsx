import {useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState} from 'react';
import { ArrowLeft, ArrowUpRight, CircleDot, CircleHelp, Hand, Layers, MousePointer2, Redo2, Undo2, X } from 'lucide-react';
import {dependents} from './core/dependencies';
import {Actions} from './vector2d/Actions';
import {Works} from './vector2d/Works';
import {Studio} from './vector2d/Studio';
import {Challenge} from './vector2d/Challenge';
import {initialMix} from './vector2d/combination';
import {Connect,begin,plan,chooseInput,type Draft} from './vector2d/Connect';
import {build,specs,update,removeSource} from './vector2d/operations';
import {step} from './core/history';
import {readDrawing,writeDrawing} from './vector2d/session';
import {clean, pair, plus, type Snap, type XY, type View} from './plane/view';
import {Board} from './vector2d/Board';
import {Inspector} from './vector2d/Inspector';
import {create, end, move, type Item, type Rule, type Operation, type Tool} from './vector2d/model';
import './workspace/lab.css';
import './workspace/relations.css';
import './workspace/studio.css';
import './workspace/touch.css';

const tools=[
  ['select','選取','S',MousePointer2],['point','點','P',CircleDot],
  ['vector','向量','V',ArrowUpRight],['pan','平移','H',Hand],
] as const;
const directions:Record<string,XY>={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowDown:[0,-1],ArrowUp:[0,1]};

export default function LabPage(){
  const [initial]=useState(readDrawing);
  const [doc,dispatch]=useReducer(step<Item[]>,initial.doc);
  const items=doc.present;
  const [selected,setSelected]=useState(initial.selected);
  const [draft,setDraft]=useState<Item>();
  const [preview,setPreview]=useState<Item>();
  const [tool,setTool]=useState<Tool>(initial.tool??'vector');
  const [mode,setMode]=useState<Snap>(initial.mode??'1');
  const [hint,setHint]=useState(true);
  const [panel,setPanel]=useState(false);
  const [studio,setStudio]=useState(initial.studio);
  const [trial,setTrial]=useState(false);
  const study=items.find(o=>o.id===studio&&o.rule?.mix);
  const [link,setLink]=useState<Draft>();
  const [partner,setPartner]=useState<string>();
  const [waiting,setWaiting]=useState(false);
  const [camera,setCamera]=useState<View>();
  const [deleting,setDeleting]=useState<Item>();
  const confirmDelete=useRef<HTMLDialogElement>(null);
  const related=deleting?dependents(items,deleting.id):[];
  const proposed=useMemo(()=>link?plan(items,link):undefined,[items,link]);
  const shown=useMemo(()=>{
    if(proposed)return proposed.items;
    if(preview)try{return update(items,preview)}catch{return items}
    return items;
  },[items,preview,proposed]);
  const [reset,bump]=useReducer((n:number)=>n+1,0);
  const [fitRequest,fit]=useReducer((n:number)=>n+1,0);
  const [notice,setNotice]=useState(initial.warning??'');
  const [saved,setSaved]=useState(true);
  const help=useRef<HTMLDialogElement>(null);
  const active=items.find(o=>o.id===selected);
  useLayoutEffect(()=>{
    if(!doc.present.length&&!doc.past.length&&!doc.future.length)return;
    setSaved(writeDrawing(doc,selected,tool,mode,study?.id??null));
  },[doc,selected,tool,mode,study?.id]);
  const narrow=()=>window.innerWidth<=760;
  function resetPair(){
    setWaiting(false);setPartner(undefined);setLink(undefined);setPreview(undefined);
  }
  function select(id?:string){
    setSelected(id);setDraft(undefined);resetPair();
  }
  function choose(t:Tool){
    bump();setTool(t);setDraft(undefined);resetPair();
    if(t==='point'||t==='vector')select();
    if(narrow())setPanel(false);
  }
  function change(next:Item[],id?:string){
    dispatch({type:'commit',value:next});
    if(!next.some(o=>o.id===studio&&o.rule?.mix))setStudio(undefined);
    select(id); setTool('select');setNotice('');
  }
  function openWork(next:Item[],view?:View){
    const mix=next.find(o=>o.rule?.mix);
    change(next,mix?.id??next[next.length-1]?.id);
    setStudio(mix?.id);setCamera(view);fit();setPanel(false);bump();
  }
  function commit(o:Item){
    try{
      const next=update(items,o);
      change(next,o.id);
      if(o.rule?.mix&&(!items.some(i=>i.id===o.id)||link)){setStudio(o.id);setPanel(false)}
      if(draft||(o.rule&&!items.some(item=>item.id===o.id))){
        setCamera(undefined);fit();if(narrow())setPanel(false)
      }
      return true;
    }catch(e){
      setNotice((e as Error).message);bump();return false;
    }
  }
  function connect(op:Operation,existing?:Item){
    resetPair();bump();setDraft(undefined);setTool('select');
    setLink(begin(items,op,active,existing));
  }
  function pick(id:string){
    const o=items.find(t=>t.id===id);
    if(!o)return;
    if(link){
      const kind=specs[link.op].args[link.slot];
      if(id===link.obj.id||o.kind!==kind){setNotice(kind==='point'?'請選其他點':'請選其他向量');return}
      setLink(chooseInput(link,link.slot,id));
    }else{setPartner(id);setWaiting(false)}
    setNotice('');
  }
  function make(r:Rule){
    if(r.op==='mix'){
      const target=items.find(o=>o.kind==='point'&&!o.rule&&!o.hidden);
      r={...r,mix:initialMix(target?.id)};
    }
    commit(build(items,r));
  }
  function remove(obj:Item){
    if(obj.locked)return;
    if(!dependents(items,obj.id).length){change(removeSource(items,obj.id,false));return}
    setDeleting(obj);confirmDelete.current?.showModal();
  }
  function finishDelete(freeze:boolean){
    if(deleting)change(removeSource(items,deleting.id,freeze));
    confirmDelete.current?.close();
  }
  function travel(type:'undo'|'redo'){
    const target=type==='undo'?doc.past[doc.past.length-1]:doc.future[0];
    if(!target)return;
    dispatch({type});
    const switched=!!target.length&&!target.some(o=>items.some(i=>i.id===o.id));
    if(switched){setCamera(undefined);fit()}
    const mix=target.find(o=>o.rule?.mix&&(o.id===studio||(!items.some(i=>i.id===o.id)&&type==='redo')));
    setStudio(mix?.id);
    select(mix?.id??target.find(o=>!items.some(item=>item.id===o.id))?.id??target.find(o=>o.id===selected)?.id);
    setTool('select');bump();setNotice('');
  }
  function example(){
    const u=create('vector',[],[-3,-2],[1,2]);
    const v=create('vector',[u],[-3,-2],[4,-1]);
    change([u,v],u.id);setCamera(undefined);fit();
    if(narrow())setPanel(false);
  }
  useEffect(()=>{
    const media=window.matchMedia('(max-width: 760px)');
    const sync=()=>{if(media.matches)setPanel(false)};
    media.addEventListener('change',sync);
    return ()=>media.removeEventListener('change',sync);
  },[]);
  useEffect(()=>{
    function onKey(e:KeyboardEvent){
      if(trial)return;
      if(document.querySelector('.vl-lab dialog[open]')||e.target instanceof HTMLInputElement||e.target instanceof HTMLSelectElement||e.altKey)return;
      if(link){
        if(e.key==='Escape'){setLink(undefined);setNotice('')}
        return;
      }
      const key=e.key.toLowerCase();
      if(e.ctrlKey||e.metaKey){
        if(key==='z'||key==='y'){
          e.preventDefault();travel(e.shiftKey||key==='y'?'redo':'undo');
        }
        return;
      }
      if(study){if(e.key==='Escape')setStudio(undefined);return}
      const shortcut=tools.find(t=>t[2].toLowerCase()===key);
      if(shortcut){choose(shortcut[0]);return}
      if(e.key==='Escape'){
        setNotice('');choose('select');return;
      }
      if(!active||active.locked||draft)return;
      if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();remove(active)}
      const dir=directions[e.key];
      if(dir){
        e.preventDefault();
        const amount=Number(mode)||.1;
        const head=e.shiftKey&&active.kind==='vector';
        const origin=head?end(active):active.origin;
        commit(move(active,head?'head':'body',clean(plus(origin,[dir[0]*amount,dir[1]*amount]))));
      }
    }
    window.addEventListener('keydown',onKey);
    return ()=>window.removeEventListener('keydown',onKey);
  });
  if(trial)return <Challenge exit={()=>setTrial(false)}/>;
  const partnerItem=items.find(o=>o.id===partner);
  const tray=!link&&!draft&&active&&!active.hidden&&tool==='select'?<Actions key={active?.id}
    items={items} current={active} tool={tool} partner={partnerItem} waiting={waiting}
    pick={()=>{setPartner(undefined);setWaiting(!waiting)}} make={make}
    explore={()=>setStudio(active.id)}
    save={commit} preview={setPreview} inspect={()=>setPanel(true)} draw={()=>choose('vector')}/>:null;
  return <main className={'vl-lab'+(study?' mx-lab':panel||link?' is-open':'')}>
    <header className="vl-header">
      <a href={new URLSearchParams(location.hash.split('?')[1]).get('mode')==='free'?'#/book?lab=free':'#/book'}
        title="回活課本" aria-label="回活課本"><ArrowLeft/></a>
      <svg className="vl-brand" width="36" height="36" viewBox="0 0 36 36" aria-hidden="true">
        <rect width="36" height="36" rx="10" fill="#404ac4"/>
        <path d="M9 26L26 9M16 9H26V19" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"/>
        <circle cx="10" cy="25" r="3.5" fill="#98f1d2"/>
      </svg>
      <h1>平面向量實驗室</h1><small>v0.3.1</small>
      <div className="vl-spacer"/>
      <Works items={items} challenge={()=>setTrial(true)} load={({items:next,view})=>openWork(next,view)}/>
      <button title="復原 (Ctrl + Z)" aria-label="復原" disabled={!doc.past.length} onClick={()=>travel('undo')}><Undo2/></button>
      <button title="重做 (Ctrl + Shift + Z)" aria-label="重做" disabled={!doc.future.length} onClick={()=>travel('redo')}><Redo2/></button>
      <button title="操作說明" aria-label="操作說明" onClick={()=>help.current?.showModal()}><CircleHelp/><span>操作說明</span></button>
      <button className="vl-open" aria-label="物件" aria-expanded={panel} onClick={()=>{setStudio(undefined);setLink(undefined);setPanel(!panel)}}><Layers/><span>物件</span></button>
    </header>
    {study?<Studio key={study.id} items={items} id={study.id} mode={mode} setMode={setMode} reset={reset} fitRequest={fitRequest}
      camera={camera} change={next=>change(next,study.id)} close={()=>{setPanel(false);setStudio(undefined)}}/>:<>
    <Board items={items} shown={shown} selected={proposed?.result?.id??selected}
      reveal={()=>change(items.map(o=>({...o,hidden:false})),selected)}
      overlay={tray} start={!items.length&&!draft&&!link?(next,placed)=>{
        const mix=next.find(o=>o.rule?.mix);
        change(next,mix?.id??next[0].id);setStudio(mix?.id);setPanel(false);
        setCamera(undefined);if(!placed)fit();bump();
      }:undefined} camera={camera} pairIds={link?.inputs??(partner?[partner]:[])} pick={link||waiting?pick:undefined} select={select} tool={tool} mode={mode} setMode={setMode} commit={commit}
      preview={setPreview} reset={reset} fitRequest={fitRequest} hint={hint} dismiss={()=>setHint(false)}/>
    <nav className="vl-tools vl-float" aria-label="作圖工具">
      {tools.map(([id,label,key,Icon])=><button key={id} title={label+' ('+key+')'} aria-pressed={tool===id}
        onClick={()=>choose(id)}><Icon/>{label}</button>)}
      <button className="vl-mobile" aria-label="物件清單" aria-expanded={panel} onClick={()=>{setLink(undefined);setPanel(!panel)}}><Layers/>物件</button>
    </nav>
    {link&&proposed?<Connect draft={link} plan={proposed} items={items} set={setLink}
      cancel={()=>{setLink(undefined);setNotice('')}}
      apply={()=>{if(proposed.result&&commit(proposed.result)){if(narrow())setPanel(false)}}}/>:
      panel&&<Inspector connect={connect} shown={shown} items={items} active={active} draft={draft} preview={preview}
      close={()=>{setPanel(false);setDraft(undefined)}} select={id=>{select(id);setTool('select');bump()}}
      edit={item=>{bump();setTool('select');setDraft(item)}} save={commit} remove={remove} example={example}
      clear={()=>{
        if(window.confirm('清空目前的 '+items.length+' 個物件？清空後可按「復原」取回。')){
          change([]);choose('vector');setCamera(undefined);fit();
        }
      }}/>}
    </>}
    <div className="sr-only" aria-live="polite">{active?active.name+' '+pair(active.origin)+(active.kind==='vector'?' 分量 '+pair(active.delta):''):items.length+' 個物件'}</div>
    {notice&&<button className="vl-notice" onClick={()=>setNotice('')}>{notice}<X/></button>}
    {!saved&&<div className="vl-notice" role="alert">分頁暫存失敗，重整可能丟失修改</div>}
    <dialog ref={confirmDelete} className="vl-help" aria-label="刪除來源" onClose={()=>setDeleting(undefined)}>
      <h2>刪除 {deleting?.name}？</h2>
      <p>也會影響 {related.map(o=>o.name).join('、')}。保留的圖形會變成獨立物件，不再跟著來源改變。</p>
      <button className="vl-primary" onClick={()=>finishDelete(true)}>保留結果，解除連動</button>
      <div className="vl-row"><button onClick={()=>confirmDelete.current?.close()}>取消</button>
        <button onClick={()=>finishDelete(false)}>一併刪除</button></div>
    </dialog>
    <dialog ref={help} className="vl-help" aria-label="操作說明">
      <div className="vl-row"><h2>自由實驗</h2><button aria-label="關閉說明" onClick={()=>help.current?.close()}><X/></button></div>
      <dl>
        <dt>建立向量 V 或點 P</dt>
        <dd>拖曳或依序點起點、終點。連點同一處可畫零向量。也能從物件面板新增，輸入小數或分數。</dd>
        <dt>從教具開始</dt>
        <dd>空白畫布上，點教具就會自動排好，拖到格子上則能自己決定起點。</dd>
        <dt>選取 S</dt>
        <dd>拖箭身或起點平移，拖尖端改變分量。點重疊處可按名稱選取，再拖動指定物件。整數、格距及點吸附只決定落點，不會建立連動。</dd>
        <dt>把箭頭接起來</dt>
        <dd>畫兩支向量，按「接起來」。換順序試試，再拖動原來的箭頭。選「更多」可以改關係，或在「物件」建立其他運算。</dd>
        <dt>玩斜格</dt>
        <dd>選兩支箭頭後按「玩斜格」。拉動兩個滑桿，或直接拖合向量的尖端。選「找係數」後可拖動目標點，看看不同的走法。</dd>
        <dt>精細調整</dt>
        <dd>選取後以方向鍵移動，Shift 加方向鍵改變分量。步長跟隨格距，其他模式每次 0.1。Delete 刪除，Esc 取消作圖。</dd>
        <dt>平移 H 與縮放</dt>
        <dd>選取時可拖曳空白處。用滾輪或雙指縮放，找不到物件時按「顯示全部」。</dd>
      </dl>
      <p>重整時自動恢復。關閉分頁後，可從「範本與檔案」找回本機草稿。要保留不同版本可另存一份，換裝置前請匯出 JSON。</p>
      <button className="vl-primary" onClick={()=>{setHint(true);help.current?.close()}}>知道了</button>
    </dialog>
  </main>;
}
