const lastStation='houct_lab_vector2d_last_station';
export type StationLink={id:'move'|'mix';href:string;title:string};
export function rememberStation(id:StationLink['id']){
  try{sessionStorage.setItem(lastStation,id)}catch{/* The station itself was saved. */}
}

export async function resumeStation():Promise<StationLink|undefined>{
  // Older tabs contain only the palette record. Never use a stored URL.
  const moveFirst=sessionStorage.getItem(lastStation)==='move';
  const ids:StationLink['id'][]=moveFirst?['move','mix']:['mix','move'];
  for(const id of ids){
    if(!sessionStorage.getItem('houct_lab_vector2d_station_'+id+'_1'))continue;
    const link=id==='move'?(await import('./vector2d/stations/move/activity')).resumeMove()
      :(await import('./vector2d/stations/mix/activity')).resumeMix();
    if(link)return {id,...link};
  }
}
