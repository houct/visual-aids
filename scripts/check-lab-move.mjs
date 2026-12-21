import assert from 'node:assert/strict';
import {active,at,checkTrial,delta,duplicate,equal,initial,legalTrial,length,nudge,
  original,place,replace,same,scale,target,validScene,words,zero,angle} from '../src/labs/vector2d/stations/move/model.ts';
import {decode,encode,fresh,hasProgress,href,routeOf} from '../src/labs/vector2d/stations/move/activity.ts';
import {step} from '../src/labs/core/history.ts';

assert.equal(words(original),'右 3、上 2');
const goal=place(initial,'body',target);
assert.deepEqual(goal.main,{a:[1,-1],b:[4,1]});
assert.equal(checkTrial(goal),'');
assert.match(checkTrial(initial),/起點/);
assert.match(checkTrial(place(initial,'tip',[4,1])),/分量/);
assert.ok(!legalTrial(duplicate(goal)));
assert.ok(!legalTrial(replace(goal,at(original,[1.1,-1]))));
assert.ok(!legalTrial({...goal,base:goal.main}));
assert.ok(!validScene({...goal,selected:'copy'}));
assert.ok(!validScene(place(initial,'body',[24,0])));
assert.ok(!validScene(place(initial,'tail',[NaN,0])));
for(let x=-5;x<=5;x++)for(let y=-5;y<=5;y++){
  const p=[x,y],moved=place(initial,'body',p);
  assert.deepEqual(moved.main,at(original,p));
  assert.ok(legalTrial(moved));
  assert.equal(!checkTrial(moved),equal(p,target));
  for(const part of ['tip','tail']){
    const fixed=part==='tip'?'a':'b',end=part==='tip'?'b':'a';
    const free=place(initial,part,p).main;
    assert.deepEqual(free[fixed],original[fixed]);
    assert.deepEqual(free[end],p);
    const rotated=place({...initial,lock:'length'},part,p).main;
    assert.deepEqual(rotated[fixed],original[fixed]);
    assert.ok(Math.abs(length(rotated)-Math.sqrt(13))<1e-9);
    const projected=place({...initial,lock:'direction'},part,p);
    assert.deepEqual(projected.main[fixed],original[fixed]);
    assert.ok(validScene(projected));
    const [u,v]=delta(projected.main);
    assert.ok(Math.abs(2*u-3*v)<1e-9&&u>=-1e-9&&v>=-1e-9);
    assert.equal(projected.lock,zero(projected.main)?'none':'direction');
  }
}
const locked={...initial,lock:'direction'};
assert.ok(zero(place(locked,'tip',[-6,-2]).main));
assert.ok(same(scale(locked,original,-1),locked));
const noLength=scale(goal,goal.main,0);
assert.ok(zero(noLength.main));
assert.equal(angle(noLength.main),'無定義');
assert.ok(!validScene({...noLength,lock:'direction'}));
assert.ok(!zero(nudge(noLength,'tip',0,1).main));
assert.ok(zero(nudge(noLength,'body',1,0).main));
assert.deepEqual(delta(scale(noLength,goal.main,-1).main),[-3,-2]);
const copy=duplicate(goal);
const aligned=replace(copy,at(active(copy),target));
assert.deepEqual(aligned.copy,aligned.main);
const changed=nudge(aligned,'tip',0,1);
assert.deepEqual(changed.main,goal.main);
assert.deepEqual(changed.copy.b,[4,2]);
const book=fresh();
assert.equal(hasProgress(book.trial),false);
book.trial.doc=step(book.trial.doc,{type:'commit',value:goal});
book.free.doc=step(book.free.doc,{type:'commit',value:changed});
assert.deepEqual(decode(encode(book)),book);
assert.equal(hasProgress(book.trial),true);
for(const patch of [
  b=>b.trial.doc.future.push(changed),b=>b.trial.doc.past.push(null),
  b=>b.free.doc.present.copy.a=[42,0],b=>b.free.doc.future=Array(101).fill(initial),
  b=>b.trial.hints=4,b=>b.last={play:'try',card:'unknown'},
]){
  const bad=structuredClone(book);patch(bad);
  assert.throws(()=>decode(encode(bad)));
}
assert.throws(()=>decode(encode(book).replace('"taskVersion":1','"taskVersion":2')));
for(const route of [{play:'free'},{play:'try',card:'reverse'},{play:'try',card:'compare'},
  {play:'challenge'},{play:'challenge',card:'compare'}]){
  assert.deepEqual(routeOf(new URLSearchParams(href(route.play,route.card).split('?')[1])),route);
}
for(const q of ['play=challenge&task=V05','play=try&task=V01','play=try&card=unknown','play=free&play=try','back=compare'])
  assert.equal(routeOf(new URLSearchParams(q)),undefined);
console.log('Move OK: 121 positions, both anchors and locks, zero, copy, V01, history and routes');
