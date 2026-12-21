import assert from 'node:assert/strict';
import {vectorRoom,stationHref,labCatalogHref} from '../src/data/labs.ts';
import {history,step} from '../src/labs/core/history.ts';
import {clampTarget,endpoint,equal,factor,initial,joint,movement,same,checkTrial,trial,
  reach,readFactor,reached,moveEndpoint,withRule,shape,display,difference,reference} from '../src/labs/vector2d/stations/mix/model.ts';
import {decode,encode,fresh,routeOf,slot,observation} from '../src/labs/vector2d/stations/mix/activity.ts';

const ids=vectorRoom.stations.map(s=>s.id);
assert.equal(new Set(ids).size,6);
assert.deepEqual(vectorRoom.stations.filter(s=>s.ready).map(s=>s.id),['move','relay','mix']);
assert.equal(stationHref('relay'),'#/lab/vector2d/relay');
assert.equal(stationHref('mix'),'#/lab/vector2d/mix');
assert.equal(labCatalogHref(),'#/book?lab=vector2d');
assert.equal(labCatalogHref('mix'),'#/book?lab=mix');
const goal={...initial,t:2};
assert.deepEqual(endpoint(initial),[3,2]);
assert.deepEqual(endpoint(goal),initial.target);
assert.equal(movement(endpoint(initial),endpoint(goal)),'向右 1 格、向上 2 格');
assert.equal(movement(endpoint(goal),endpoint(initial)),'向左 1 格、向下 2 格');
assert.equal(movement(initial.target,initial.target),'');
assert.equal(factor(1.27),1.25);
assert.equal(factor(3.21),3);
assert.equal(factor(-4),-3);
assert.equal(clampTarget(10),6);
assert.equal(clampTarget(-1.7),-2);
for(let s=-3;s<=3;s+=.25){
  for(let t=-3;t<=3;t+=.25){
    const state={...initial,s,t,target:[2,4]};
    assert.ok(equal(joint(state),[2*s,0]));
    assert.ok(equal(endpoint(state),[2*s+t,2*t]));
    assert.ok(equal(endpoint(state),endpoint({...state,target:[0,0]})));
  }
}
const changed=step(history(initial),{type:'commit',value:goal});
const reset=step(changed,{type:'commit',value:initial});
assert.ok(same(step(reset,{type:'undo'}).present,goal));
assert.ok(same(step(changed,{type:'undo'}).present,initial));
assert.deepEqual(joint({...initial,reverse:true}),initial.v);
assert.deepEqual(endpoint({...initial,reverse:true}),endpoint(initial));
assert.equal(readFactor('−1/2',false),-.5);
assert.equal(readFactor('2/3',true),2/3);
assert.equal(display(1/3),'1/3');
assert.equal(display(-2/3),'−2/3');
assert.equal(display(1.25),'1.25');
for(const input of ['','1/0','101','-100.01','NaN'])assert.equal(readFactor(input,false),undefined);
assert.equal(readFactor('1.01',true),undefined);
assert.equal(readFactor('−1/2',true),undefined);
const bounded=withRule(goal,true);
assert.equal(reference(goal,{...initial,t:1.75}),initial);
assert.equal(reference({...goal,saved:bounded},initial),bounded);
assert.match(difference(initial,goal),/藍色沒變.*向右 1 格、向上 2 格/);
assert.match(difference(goal,bounded),/綠色需大於 1/);
assert.match(difference(goal,{...bounded,target:[2,0]}),/P 不同/);
assert.match(difference(goal,{...goal,v:[1,0]}),/分量變了/);
const nearPoint={...initial,target:[1,0]};
assert.match(difference(nearPoint,withRule(nearPoint,true)),/都能到/);
const negative={...initial,s:-1,target:[-1,2]};
assert.match(difference(negative,withRule(negative,true)),/藍色需小於 0/);
const along={...initial,v:[1,0],target:[4,0]};
assert.match(difference(along,withRule(along,true)),/線段外/);
assert.match(difference({...along,target:[1,2]},withRule({...along,target:[1,2]},true)),/都到不了/);
assert.match(observation('collapse',{...along,u:[0,0],v:[0,0]}),/原點/);
assert.match(observation('collapse',withRule(along,true)),/不在線段內/);
assert.match(observation('border',initial),/先把橘色終點/);
assert.deepEqual(bounded,{...initial,box:true});
assert.equal(reach(bounded),'outside');
assert.equal(reach({...bounded,target:[3,2]}),'unique');
assert.equal(reach({...bounded,target:[0,1]}),'outside');
assert.equal(moveEndpoint(bounded,[0,0]),bounded);
assert.ok(same(moveEndpoint(initial,[4,4]),goal));
const answer=moveEndpoint(trial,trial.target);
assert.equal(checkTrial(answer),'');
assert.deepEqual([answer.s,answer.t],[-.5,2]);
assert.ok(checkTrial({...answer,grid:true}));
assert.ok(checkTrial({...answer,s:-.5000000000001}));
assert.ok(checkTrial({...answer,target:[3,2]}));
assert.ok(checkTrial(trial));
const below=moveEndpoint({...trial,v:[1,-2]},trial.target);
assert.deepEqual([below.s,below.t],[1.5,-2]);
assert.ok(reached(below));
const line={...trial,v:[1,0]};
assert.equal(reach(line),'none');
assert.equal(reach({...line,target:[4,0]}),'many');
assert.equal(moveEndpoint(line,[0,0]),line);
assert.equal(shape(line),'一條直線');
assert.equal(shape({...line,box:true}),'一條線段');
// Independent reference: intersect the two non-negative lengths along a line.
for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++)for(let x=-7;x<=7;x++){
  const m={...line,u:[0,a],v:[0,b],target:[0,x],box:true};
  const low=Math.max(Math.min(0,a),x-Math.max(0,b));
  const high=Math.min(Math.max(0,a),x-Math.min(0,b));
  const expected=low>high?(a||b?'outside':'none'):low===high&&a&&b?'unique':'many';
  assert.equal(reach(m),expected,JSON.stringify(m));
}
assert.equal(shape({...line,u:[0,0],v:[0,0]}),'只有原點');
assert.equal(reach({...line,u:[0,0],v:[0,0],target:[0,0]}),'many');
assert.equal(reach({...trial,u:[1,0],v:[1,1e-6],target:[0,1]}),'unique');
const route=q=>routeOf(new URLSearchParams(q));
assert.equal(slot(route('play=try&card=collapse')),'collapse');
assert.equal(slot(route('play=try&card=twice&source=current')),'free');
assert.equal(slot(route('play=challenge&task=V05&back=border')),'V05');
for(const q of ['play=try&card=collapse&source=current','play=challenge&task=V05&card=twice',
  'play=challenge&task=V03','play=try&card=other','play=try&play=free','source=current']){
  assert.ok(route(q).invalid);
}
const book=fresh();
book.free.doc=step(book.free.doc,{type:'commit',value:{...bounded,saved:goal}});
book.V05.doc=step(book.V05.doc,{type:'commit',value:answer});
assert.deepEqual(decode(encode(book)),book);
for(const tamper of [
  b=>b.V05.start.s=2,b=>b.V05.doc.present.target=[2,2],b=>b.V05.doc.past[0].v=[0,0],
  b=>b.free.doc.present.t=2,b=>b.free.doc.present.saved.s=null,b=>b.twice.hints=4,
  b=>b.collapse.doc.future=Array(101).fill(initial)
]){
  const bad=decode(encode(book));
  tamper(bad);
  assert.throws(()=>decode(encode(bad)));
}
assert.throws(()=>decode(encode(book).replace('"taskVersion":1','"taskVersion":2')));
console.log('Station catalogue, 625 coefficient pairs, 735 constrained collinear cases, V05, routes and recovery OK.');
