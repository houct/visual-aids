// Drawings and V05 have separate lifetimes. Empty tabs never replace a previous drawing.
export type Draft={id:string;title:string;updated:number;body:string};
let db:Promise<IDBDatabase>|undefined;
function database(){
  return db??=new Promise<IDBDatabase>((resolve,reject)=>{
    const request=indexedDB.open('houct_lab_vector2d',1);
    request.onupgradeneeded=()=>request.result.createObjectStore('drafts',{keyPath:'id'});
    request.onerror=()=>reject(request.error);
    request.onsuccess=()=>resolve(request.result);
  });
}
async function access<T>(action:(store:IDBObjectStore)=>IDBRequest<T>,mode:IDBTransactionMode){
  const connection=await database();
  return new Promise<T>((resolve,reject)=>{
    const tx=connection.transaction('drafts',mode);
    const request=action(tx.objectStore('drafts'));
    tx.oncomplete=()=>resolve(request.result);
    tx.onabort=()=>reject(tx.error);
  });
}
const uid=()=>Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
let tabId:string|undefined;
function current(){
  if(!tabId){
    const key='houct_lab_vector2d_autosave';
    tabId=uid();
    try{
      tabId=sessionStorage.getItem(key)||tabId;
      sessionStorage.setItem(key,tabId);
    }catch{ /* An in-memory key still permits saving when session storage is unavailable. */ }
  }
  return tabId;
}
export function saveDraft(body:string,title?:string,restoring=false){
  const entry:Draft={id:title?uid():current(),title:title||'自動草稿',updated:Date.now(),body};
  if(restoring&&!title){
    // Mounting a saved drawing after visiting a station is not a new edit.
    // The camera has its own session record. Keep draft order and content intact.
    return access<Draft|undefined>(store=>{
      const previous=store.get(entry.id);
      previous.onsuccess=()=>{
        if(previous.result){
          const old=previous.result.body;
          if(old===body)return;
          try{
            if(JSON.stringify(JSON.parse(old).objects)===JSON.stringify(JSON.parse(body).objects))return;
          }catch{ /* Replace an unreadable autosave with the recovered drawing. */ }
        }
        store.put(entry);
      };
      return previous;
    },'readwrite');
  }
  return access(store=>store.put(entry),'readwrite');
}
export async function listDrafts():Promise<Draft[]>{
  const all=await access<Draft[]>(store=>store.getAll(),'readonly');
  return all.sort((a,b)=>b.updated-a.updated);
}
export const deleteDraft=(id:string)=>access(store=>store.delete(id),'readwrite');
