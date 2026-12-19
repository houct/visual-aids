type Node = {id:string;name:string;rule?:{inputs:string[]}};

// DFS memoizes shared inputs, preserving the author's list order in the returned document.
export function evaluate<T extends Node>(items:T[],compute:(node:T,parents:T[])=>T,changed?:string):T[] {
  const byId=new Map(items.map(o=>[o.id,o]));
  if(byId.size!==items.length)throw Error('物件識別碼重複');
  const cache=new Map<string,T>();
  const depths=new Map<string,number>();
  const path=new Set<string>();
  function visit(o:T):T {
    const ready=cache.get(o.id);
    if(ready)return ready;
    if(path.has(o.id)){
      const names=[...path,o.id].map(id=>byId.get(id)!.name);
      throw Error('循環引用，請更換來源。'+names.join(' → '));
    }
    if(path.size>100)throw Error('連動超過 100 層');
    path.add(o.id);
    const sources=(o.rule?.inputs??[]).map(id=>{
      const source=byId.get(id);
      if(!source)throw Error(o.name+' 找不到來源物件');
      return source;
    });
    const parents=sources.map(visit);
    const depth=parents.length?1+Math.max(...parents.map(x=>depths.get(x.id)!)):0;
    if(depth>100)throw Error('連動超過 100 層');
    depths.set(o.id,depth);
    const affected=!changed||o.id===changed||parents.some((p,i)=>p.id===changed||p!==sources[i]);
    const result=o.rule&&affected?compute(o,parents):o;
    path.delete(o.id);cache.set(o.id,result);
    return result;
  }
  return items.map(visit);
}

export function dependents<T extends Node>(items:T[],source:string){
  const children=new Map<string,string[]>();
  for(const o of items)for(const id of o.rule?.inputs??[]){
    if(!children.has(id))children.set(id,[]);
    children.get(id)!.push(o.id);
  }
  const seen=new Set([source]);
  for(const id of seen)for(const next of children.get(id)??[])seen.add(next);
  return items.filter(o=>o.id!==source&&seen.has(o.id));
}
