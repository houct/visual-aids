import {lazy} from 'react';
import {vectorRoom,labCatalogHref,type VectorStation} from '../data/labs';

type Available = Extract<VectorStation,{ready:true}>;
const stations = {
  move: lazy(() => import('./vector2d/stations/move/MoveStation')),
  relay: lazy(() => import('./vector2d/stations/relay/RelayStation')),
  mix: lazy(() => import('./vector2d/stations/mix/MixStation')),
} satisfies Record<Available['id'],unknown>;

export default function Station({id}:{id:string}){
  const entry=vectorRoom.stations.find(s=>s.id===id);
  if (!entry?.ready) return <main className="p-10 text-center">
    <p role="status">{entry?'這件裝置還在規劃中。':'找不到這件裝置。'}</p>
    <a className="inline-block p-4 text-indigo-700 underline" href={labCatalogHref()}>回平面向量實驗室</a>
  </main>;
  const Component=stations[entry.id];
  return <Component station={entry} back={labCatalogHref(entry.id)}/>;
}
