export type History<T> = { past: T[]; present: T; future: T[] };
export type Change<T> = { type:'commit'; value:T } | { type:'undo' | 'redo' };

export function history<T>(present:T):History<T> {
  return {past:[], present, future:[]};
}

// Only committed document changes participate. Panning, selection and previews don't.
export function step<T>(h:History<T>, change:Change<T>):History<T> {
  const {past,present,future}=h;
  switch(change.type) {
    case 'commit':
      return present===change.value ? h : {past:[...past.slice(-99),present], present:change.value, future:[]};
    case 'undo':
      return past.length ? {past:past.slice(0,-1),present:past[past.length-1],future:[present,...future]} : h;
    case 'redo':
      return future.length ? {past:[...past,present],present:future[0],future:future.slice(1)} : h;
  }
}
