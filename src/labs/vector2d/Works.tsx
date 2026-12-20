import {useEffect,useRef,useState} from 'react';
import {ArrowDownToLine,FolderOpen,History,Trash2,Upload,X} from 'lucide-react';
import type {View} from '../plane/view';
import {readView} from './session';
import {deserialize,fileLimit,serialize,template,templates} from './work';
import {formula,value} from './operations';
import type {Item} from './model';
import {pair} from '../plane/view';
import {Arrow} from './Glyph';

import {deleteDraft,listDrafts,saveDraft,type Draft} from './draft';

type Load={title:string;items:Item[];view?:View;question?:string};
function Thumb({index}:{index:number}){
  if(index===3)return <svg viewBox="0 0 112 74" aria-hidden="true">
    <path stroke="#99b6cc" fill="none" d="M0 12H112M0 38H112M0 64H112M-13 74L24 0M13 74L50 0M39 74L76 0M65 74L102 0M91 74L128 0"/>
    <g color="#4751cf"><Arrow a={[18,64]} b={[70,64]}/></g>
    <g color="#008477"><Arrow a={[18,64]} b={[44,12]}/></g>
    <g color="#c25719"><Arrow a={[18,64]} b={[96,12]}/></g>
  </svg>;
  return <svg width="78" height="54" viewBox="0 0 112 74" aria-hidden="true">
    {index===0?<g color="#4751cf"><Arrow a={[8,48]} b={[48,16]}/><Arrow a={[60,64]} b={[100,32]}/></g>:
      index===1?<><g color="#4751cf"><Arrow a={[12,64]} b={[96,42]}/></g>
      <g color="#008477"><Arrow a={[96,42]} b={[68,12]}/></g>
      <g color="#c25719"><Arrow a={[12,64]} b={[68,12]} dashed/></g></>:
      <><g color="#008477"><Arrow a={[10,62]} b={[102,16]}/></g>
      <g color="#4751cf"><Arrow a={[10,62]} b={[56,39]}/></g></>}
  </svg>;
}

export function Works({items,load,challenge}:{challenge:()=>void;items:Item[];load:(data:Load)=>void}){
  const dialog=useRef<HTMLDialogElement>(null);
  const [pending,set]=useState<Load>();
  const [error,fail]=useState('');
  const input=useRef<HTMLInputElement>(null);
  const [drafts,list]=useState<Draft[]>([]);
  const [offline,unavailable]=useState(false);
  const [writing,saving]=useState(false);
  const restored=useRef<Item[]|undefined>(items);
  function refresh(){
    listDrafts().then(list).catch(()=>unavailable(true));
  }
  useEffect(()=>{
    if(items!==restored.current)restored.current=undefined;
    if(!items.length){saving(false);return}
    let current=true;
    const body=serialize(items,readView());
    if(items.length>2000||new Blob([body]).size>fileLimit){unavailable(true);saving(false);return}
    saving(true);
    saveDraft(body,undefined,items===restored.current).then(()=>{if(current)unavailable(false)})
      .catch(()=>{if(current)unavailable(true)}).finally(()=>{if(current)saving(false)});
    return ()=>{current=false};
  },[items]);
  function previewDraft(d:Draft){
    try{set({...deserialize(d.body),title:d.title});fail('')}catch(e){fail((e as Error).message)}
  }
  async function snapshot(){
    const name=window.prompt('為這份作品取名','我的向量實驗')?.trim();
    if(!name)return;
    try{await saveDraft(serialize(items,readView()),name.slice(0,50));refresh()}
    catch{unavailable(true)}
  }
  function start(){
    refresh();
    fail('');set(undefined);dialog.current?.showModal();
  }
  function show(t:typeof templates[number]){
    set({...t,items:template(t.id)});
  }
  useEffect(()=>{
    function openLink(){
      const query=new URLSearchParams(location.hash.split('?')[1]);
      if(query.get('challenge')==='V05'){
        history.replaceState(history.state,'','#/lab/vector2d');
        challenge();return;
      }
      const id=query.get('template');
      if(!id)return;
      const found=templates.find(t=>t.id===id);
      start();
      if(found)show(found);else fail('找不到這個範本，請從下方選擇。');
      history.replaceState(history.state,'','#/lab/vector2d');
    }
    openLink();
    window.addEventListener('hashchange',openLink);
    return ()=>window.removeEventListener('hashchange',openLink);
  },[]);
  async function read(file:File){
    try{
      fail('');
      if(file.size>fileLimit)throw Error('檔案超過 2 MB');
      const work=deserialize(await file.text());
      set({...work,title:file.name});
    }catch(e){fail((e as Error).message)}
  }
  function download(){
    const file=new Blob([serialize(items,readView())],{type:'application/json'});
    if(file.size>fileLimit||items.length>2000){fail('作品超出可重新匯入的上限');return}
    const url=URL.createObjectURL(file);
    const a=document.createElement('a');a.download='平面向量.json';a.href=url;a.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  const status=offline?'草稿未儲存，請匯出備份':writing?'儲存中':'已存本機';
  return <>
    <button className="vl-files" aria-label="範本與檔案" title={'範本與檔案'+(items.length?' · '+status:'')} onClick={start}>
      <FolderOpen/><span>範本與檔案</span>
      {items.length>0&&<span className="vl-save" data-state={offline?'failed':writing?'pending':'saved'}>{status}</span>}
    </button>
    <dialog ref={dialog} className="vl-help vl-works" aria-label="範本與檔案">
      <div className="vl-row"><h2>{pending?'開啟預覽':'範本與檔案'}</h2>
        <button aria-label="關閉視窗" onClick={()=>dialog.current?.close()}><X/></button></div>
      {error&&<p role="alert">{error}</p>}
      {pending?<div className="vl-pending">
        <h3>{pending.title}</h3>{pending.question}
        <ul>{pending.items.slice(0,8).map(o=><li key={o.id} style={{color:o.color}}>
          {o.name}{o.rule?' = '+formula(o.rule,pending.items):''}　{pair(value(o))}</li>)}</ul>
        <p>{pending.items.length} 個物件。{items.length?'會換掉目前畫布，可按「復原」返回。':''}</p>
        <div className="vl-confirm"><button onClick={()=>set(undefined)}>返回</button>
          <button className="vl-primary" onClick={()=>{load(pending);dialog.current?.close()}}>開啟作品</button></div>
      </div>:<>
        {!items.length&&drafts.length>0&&<button className="vl-resume" onClick={()=>previewDraft(drafts[0])}>
          <History/>找回最近草稿 <small>{new Date(drafts[0].updated).toLocaleDateString('zh-TW')}</small>
        </button>}
        {templates.map((t,i)=><button key={t.id} className="vl-card" onClick={()=>show(t)}>
          <Thumb index={i}/><span><b>3-1.{i+1}　{t.title}</b><small>{t.question}</small></span></button>)}
        <button className="mx-challenge" onClick={()=>{dialog.current?.close();challenge()}}>V05　破解斜格　›</button>
        <div className="vl-actions">
          <button onClick={()=>input.current?.click()}><Upload/>匯入 JSON</button>
          <button onClick={download} disabled={!items.length}><ArrowDownToLine/>匯出 JSON</button>
        </div>
        <div className="vl-row"><b>本機草稿</b>
          <button onClick={snapshot} disabled={!items.length||offline}>另存一份</button></div>
        {offline?<p role="alert">無法儲存本機草稿，請匯出 JSON 備份。</p>:<small>每個分頁自動保留最後一張非空白畫布。只存在這個瀏覽器。</small>}
        {drafts.map(d=><div className="mx-draft" key={d.id}>
          <button onClick={()=>previewDraft(d)}>{d.title}<small>{new Date(d.updated).toLocaleString('zh-TW')}</small></button>
          <button aria-label={'刪除草稿 '+d.title} onClick={()=>{
            if(confirm('刪除「'+d.title+'」這份本機草稿？'))deleteDraft(d.id).then(refresh).catch(()=>fail('無法刪除草稿'));
          }}><Trash2/></button>
        </div>)}
        <input ref={input} type="file" hidden accept=".json,application/json" aria-label="開啟 JSON" onChange={e=>{
          const file=e.target.files?.[0];if(file)void read(file);e.target.value='';
        }}/>
      </>}
    </dialog>
  </>
}
