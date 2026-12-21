import assert from 'node:assert/strict';
import {step} from '../src/labs/core/history.ts';
import {closed,checkTrial,components,end,equal,initial,insert,materials,nudge,origin,place,
  propose,remove,reorder,reverse,road,same,satisfies,target,toggleLoop,trialPath,validScene,validTrial}
  from '../src/labs/vector2d/stations/relay/model.ts';
import {decode,encode,fresh,href,routeOf} from '../src/labs/vector2d/stations/relay/activity.ts';

const swap=reorder(initial,0,1);
assert.deepEqual(swap.path.points,[origin,[1,2],[3,2]]);
assert.deepEqual(swap.path.ids,[2,1]);
assert.equal(road(swap.path),road(initial.path));
assert.ok(same(reorder(swap,1,0),initial));
assert.deepEqual(end(reverse(initial,1).path),[1,-2]);
assert.ok(same(initial,reverse(reverse(initial,1),1)));
assert.deepEqual(components(remove(initial,1).path),[[3,2]]);
assert.ok(same(remove(insert(initial,1),2),initial));
const many=insert(insert(initial,1),2);
assert.equal(many.path.ids.length,4);
for(const path of [many.path,insert(toggleLoop(initial),1).path]){
  for(const p of path.points.slice(1,-1)){
    assert.ok(p.every(n=>Number.isInteger(2*n)));
    for(const q of path.points)if(p!==q)assert.ok(Math.hypot(p[0]-q[0],p[1]-q[1])>=1);
  }
}
assert.equal(insert(many,2),many);
assert.ok(same(toggleLoop(toggleLoop(many)),many));
for(const path of [many,toggleLoop(many)]){
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
    const next=reorder(path,i,j);
    assert.ok(validScene(next));
    assert.deepEqual(end(next.path),end(path.path));
    assert.ok(same(reorder(next,j,i),path));
    assert.deepEqual(components(next.path)[j],components(path.path)[i]);
    assert.ok(same(reverse(reverse(many,j),j),many));
  }
}
const loop=toggleLoop(initial);
assert.ok(closed(loop.path));
assert.equal(propose(loop,'right'),undefined);
assert.equal(propose(many,'equal'),undefined);
assert.equal(propose(many,'right'),undefined);
assert.equal(place(initial,0,[7,7]),undefined);
assert.equal(place(initial,2,[7,7]),undefined);
assert.equal(validScene(place(initial,1,[25,0])),false);
const line=propose(initial,'equal'),circle=propose(initial,'right'),plane=propose(loop,'equal');
assert.ok(line&&circle&&plane);
for(const p of [origin,[3,2],[1.5,1],[-3,-2],[6,4]])assert.equal(place(circle,1,p),undefined);
for(const restricted of [line,circle,plane]){
  assert.ok(validScene(restricted));
  assert.equal(insert(restricted,1),restricted);
  assert.equal(reverse(restricted,1),restricted);
  assert.equal(remove(restricted,1),restricted);
  assert.equal(toggleLoop(restricted),restricted);
  assert.equal(reorder(restricted,0,1),restricted);
  let current=restricted;
  for(let i=0;i<35;i++){
    current=nudge(current,1,i%2?1:-1,0);
    assert.ok(validScene(current));
  }
}
for(let x=-6;x<=6;x++)for(let y=-6;y<=6;y++){
  const p=[x,y],moved=place(initial,1,p);
  assert.deepEqual(moved.path.points,[origin,p,[3,2]]);
  assert.ok(validScene(moved));
  assert.deepEqual(end(reorder(moved,1,0).path),[3,2]);
  assert.ok(satisfies(place(line,1,p).path,'equal'));
  assert.deepEqual(place(plane,1,p).path.points,[origin,p,origin]);
  assert.ok(validScene(place(plane,1,p)));
  const turn=place(circle,1,p);
  if(turn){
    const [u,v]=components(turn.path);
    assert.ok(!equal(u,origin)&&!equal(v,origin));
    assert.ok(Math.abs(u[0]*v[0]+u[1]*v[1])<1e-8);
    assert.ok(validScene(turn));
  }else assert.equal(x*2,y*3);
}

const solutions=[];
for(let i=0;i<8;i++){
  const steps=[1,2,4].map(bit=>i&bit?'v':'u');
  const path=trialPath(steps);
  assert.equal(validTrial(steps),true);
  assert.deepEqual(path.points[0],origin);
  assert.deepEqual(components(path),steps.map(k=>materials[k]));
  if(!checkTrial(steps)){
    solutions.push(steps.join(''));
    assert.deepEqual(end(path),target);
  }
}
assert.deepEqual(solutions.sort(),['uuv','uvu','vuu']);
for(const steps of [[],['u','v'],['u','v','x'],['u','u','v','v'],['u','u',{start:[5,4],end:[3,3]}]])
  assert.ok(checkTrial(steps));
const book=fresh();
book.free=step(book.free,{type:'commit',value:{...circle,base:many.path}});
book.trial.doc=step(book.trial.doc,{type:'commit',value:['u','v']});
book.last={play:'challenge',card:'loop'};
assert.deepEqual(decode(encode(book)),book);
for(const mutate of [
  b=>b.free.present.path.points[1]=origin,b=>b.free.present.path.ids=[1,1],
  b=>b.free.present.base.points[0]=[1,2],b=>b.free.past.push(null),
  b=>b.trial.doc.present.push('w'),b=>b.trial.doc.future=[['u','v','v','u']],
  b=>b.trial.tips=-1,b=>b.trial.doc.future=Array(101).fill([]),b=>b.last.card='unknown',
]){
  const bad=structuredClone(book);mutate(bad);assert.throws(()=>decode(encode(bad)));
}
assert.throws(()=>decode(encode(book).replace('"taskVersion":1','"taskVersion":2')));
for(const route of [{play:'free'},{play:'try',card:'compare'},{play:'try',card:'loop'},
  {play:'try',card:'locus'},{play:'challenge'},{play:'challenge',card:'locus'}])
  assert.deepEqual(routeOf(new URLSearchParams(href(route.play,route.card).split('?')[1])),route);
for(const query of ['play=challenge&task=V01','play=challenge&task=V02&card=loop',
  'play=try&card=no','play=free&play=try','task=V02','play=try&card=compare&card=loop'])
  assert.equal(routeOf(new URLSearchParams(query)),undefined);
console.log('Relay OK: 169 positions, constraints, loops, order, reversal, all V02 paths, history and routes.');
