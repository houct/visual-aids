import assert from 'node:assert/strict';
import {arithmetic,combine,constrain,initialMix,limits,restrict,solve,dragCoefficients,validMix} from '../src/labs/vector2d/combination.ts';
import {build,removeSource,update} from '../src/labs/vector2d/operations.ts';
import {deserialize,serialize,template} from '../src/labs/vector2d/work.ts';
import {passed,trialItems} from '../src/labs/vector2d/trial.ts';

const u=[2,0],v=[1,2],p=[1,4],z=[0,0];
assert.deepEqual(solve(u,v,p).pair,[-.5,2]);
assert.deepEqual(solve(u,[1,-2],p).pair,[1.5,-2]);
assert.equal(solve(u,[1,0],p).kind,'none');
const almost=solve([1,0],[1,1/1000000],[0,1]);
assert.equal(almost.kind,'unique');
assert.deepEqual(almost.pair,[-1000000,1000000]);
assert.equal(almost.sensitive,true);
assert.equal(solve([1,1],[1,1+Number.EPSILON],p).kind,'unstable');
assert.equal(solve(z,z,p).kind,'none');
for(const [a,b,q] of [[z,z,z],[u,[1,0],[4,0]],[z,v,[3,6]],[[0,2],[0,-2],[0,1]],[u,z,[4,0]]]){
  const r=solve(a,b,q);
  assert.equal(r.kind,'many');
  assert.notDeepEqual(r.pair,r.other);
  for(const pair of [r.pair,r.other])assert.ok(combine(a,b,...pair).every((n,i)=>n===q[i]));
}
const m=initialMix();
assert.deepEqual(dragCoefficients(m,u,v,p),{...m,s:-.5,t:2});
assert.equal(dragCoefficients(restrict(m,'segment'),u,v,[3,-2]).s,1);
assert.equal(dragCoefficients(restrict(m,'line'),u,v,[3,-2]).s,2);
assert.deepEqual(limits(restrict(m,'triangle')),[0,1]);
for(const region of ['segment','line','box','triangle','plane']){
  for(const k of [-1,.5,1,2]){
    const r=constrain(restrict(m,region),'s',k);
    assert.ok(validMix(r));
    if(region==='line'||region==='segment')assert.equal(r.s+r.t,1);
    if(region==='triangle')assert.ok(r.s+r.t<=1);
  }
}
assert.equal(arithmetic('−(s + 2 × t) ÷ 4',{s:1,t:.5}),-.5);
assert.equal(arithmetic('1/2+1/4'),.75);
for(const invalid of ['','1 / 0','1/(t-t)','2s','1..1','(2','1e999','window.location','s[0]']){
  assert.ok(Number.isNaN(arithmetic(invalid,{s:0,t:1})));
}
const work=template('oblique-grid');
const [a,b,target,result]=work;
assert.deepEqual(result.delta,[3,2]);
const w=build(work,{op:'subtract',inputs:[result.id,a.id]});
const scale=build([...work,w],{op:'scale',inputs:[a.id,result.id],expression:'(s+t)/2'});
const updated=update([...work,w,scale],{...result,rule:{...result.rule,mix:{...result.rule.mix,s:-.5,t:2}}});
const restored=deserialize(serialize(updated)).items;
assert.deepEqual(restored.map(o=>o.delta),[u,v,undefined,p,[-1,4],[1.5,0]]);
assert.deepEqual(restored[3].rule,updated[3].rule);
assert.throws(()=>update(restored,{...scale,rule:{...scale.rule,expression:'1/(s+.5)'}}));
const removed=removeSource(restored,target.id,false);
assert.equal(removed[2].rule.mix.target,undefined);
assert.equal(deserialize(serialize(removed)).items.length,5);
for(const mix of [{region:'foo'},{s:3,region:'box'},{step:0},{min:3},{target:'missing'}]){
  const obj=JSON.parse(serialize(work));
  Object.assign(obj.objects[3].mix,mix);
  assert.throws(()=>deserialize(JSON.stringify(obj)));
}
assert.ok(passed(trialItems(-.5,2)));
assert.ok(!passed(trialItems()));
for(const change of [w=>w[3].origin=[1,4],w=>w[3].rule.inputs.reverse(),w=>w[0].delta=[1,0],w=>w[2].origin=[0,0],w=>w[3].rule.mix.t=0]){
  const answer=trialItems(-.5,2);
  change(answer);
  assert.ok(!passed(answer));
}
console.log('Vector lab v0.3: oblique coordinates, degeneracy, regions, scalar dependencies, JSON and V05 OK.');
