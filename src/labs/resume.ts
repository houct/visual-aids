const lastStation='houct_lab_vector2d_last_station';
const loaders={
  move:async()=>(await import('./vector2d/stations/move/activity')).resumeMove(),
  relay:async()=>(await import('./vector2d/stations/relay/activity')).resumeRelay(),
  mix:async()=>(await import('./vector2d/stations/mix/activity')).resumeMix(),
};
export type StationLink={id:keyof typeof loaders;href:string;title:string};
export function rememberStation(id:StationLink['id']){
  try{sessionStorage.setItem(lastStation,id)}catch{/* The station itself was saved. */}
}

export async function resumeStation():Promise<StationLink|undefined>{
  // Older tabs contain only the palette record. Never use a stored URL.
  const last=sessionStorage.getItem(lastStation);
  const ids:StationLink['id'][]=['mix','move','relay'];
  ids.sort((a,b)=>Number(b===last)-Number(a===last));
  for(const id of ids){
    if(!sessionStorage.getItem('houct_lab_vector2d_station_'+id+'_1'))continue;
    const link=await loaders[id]();
    if(link)return {id,...link};
  }
}
