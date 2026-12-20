import {lazy} from 'react';
import {vectorRoom,stationHref,type VectorStation} from '../data/labs';

type Available = Extract<VectorStation,{ready:true}>;
const stations = {
  mix: lazy(() => import('./vector2d/stations/mix/MixStation')),
} satisfies Record<Available['id'],unknown>;

export default function Station({id,preview}:{id:string;preview:boolean}){
  const entry=vectorRoom.stations.find(s=>s.id===id);
  if (!entry?.ready) return <main className="p-10 text-center">
    <p role="status">{entry?'這件裝置還在規劃中。':'找不到這件裝置。'}</p>
    <a className="inline-block p-4 text-indigo-700 underline" href={stationHref('room',preview)}>回平面向量實驗室</a>
  </main>;
  const Component=stations[entry.id];
  return <Component station={entry} back={stationHref('room',preview)}/>;
}
