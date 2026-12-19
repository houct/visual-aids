// node scripts/check-lab-vector.mjs (Node 22.18+)
import assert from 'node:assert/strict';
import {build,update,resolve,removeSource,value,formula} from '../src/labs/vector2d/operations.ts';
import {serialize,deserialize,template} from '../src/labs/vector2d/work.ts';
import {dependents} from '../src/labs/core/dependencies.ts';
import {history,step} from '../src/labs/core/history.ts';
import {distance, fit, home, reframe, screen, snap, world} from '../src/labs/plane/view.ts';
import {create, end, hits, move, visiblePoints} from '../src/labs/vector2d/model.ts';
import {readDrawing,writeDrawing,readView,writeView} from '../src/labs/vector2d/session.ts';

const points=[[-3,0],[0,2],[1,-1]];
const [a,b,c]=points.map(p=>create('point',[],p));
const arrow=create('vector',[],a.origin,b.origin);
const translated=move(arrow,'body',c.origin);
assert.deepEqual(arrow.delta,[3,2]);
assert.deepEqual(translated.delta,arrow.delta);
assert.deepEqual(end(translated),[4,1]);
const zero=move(arrow,'head',a.origin);
assert.deepEqual(zero.delta,[0,0]);
assert.deepEqual(move(zero,'head',b.origin),arrow);
assert.deepEqual(move({...zero,locked:true},'head',b.origin).delta,[0,0]);
assert.deepEqual(snap([.3,-.7],'0.5',42,[]),[.5,-.5]);
assert.deepEqual(snap([.1,2.1],'point',42,points),[0,2]);
assert.deepEqual(snap([2,3],'point',42,points),[2,3]);

for(const size of [[320,500],[390,714],[768,950],[1360,720]]){
  const frame={...home(size),size};
  const start=[103,170],target=[160,132];
  const next={...reframe(frame,start,target,2),size};
  assert.ok(distance(world(start,frame),world(target,next))<1e-10);
  for(const p of points)assert.ok(distance(world(screen(p,next),next),p)<1e-10);
  assert.equal(hits([zero],screen(a.origin,frame),frame,true)[0].handle,'head');
  assert.equal(hits([a,zero],screen(a.origin,frame),frame,false).length,2);
  const all=visiblePoints([a,b,c,arrow,translated,create('point',[],[-300,500])]);
  const fitted={...fit(all,size),size};
  for(const p of all){
    const [x,y]=screen(p,fitted);
    assert.ok(x>=0&&x<=size[0]&&y>=0&&y<=size[1]);
  }
}
const first=step(history([]),{type:'commit',value:[arrow]});
const second=step(first,{type:'commit',value:[translated]});
const undo=step(second,{type:'undo'});
assert.deepEqual(undo.present,[arrow]);
assert.deepEqual(step(undo,{type:'redo'}),second);
assert.equal(step(undo,{type:'commit',value:[zero]}).future.length,0);
console.log('Vector lab: displacement, zero, snapping, hit testing, camera and undo OK.');

// Simulate refresh, a quota that fits only the current document, and disabled storage.
const memory=new Map();
let limit=Infinity;
Object.defineProperty(globalThis,'sessionStorage',{configurable:true,value:{
  getItem:key=>memory.get(key)??null,
  removeItem:key=>memory.delete(key),
  setItem(key,data){
    if(data.length>limit)throw new Error('quota');
    memory.set(key,data);
  },
}});
assert.deepEqual(readDrawing().doc,history([]));
const oldItem={id:'v01',kind:'vector',name:'u',origin:[1,-1],delta:[3,2],color:'#4751cf',hidden:false,locked:false};
memory.set('houct_lab_vector2d_v1',JSON.stringify({past:[[]],present:[oldItem],future:[],selected:'v01',tool:'select',mode:'1'}));
assert.deepEqual(readDrawing().doc.present,[oldItem]);
assert.deepEqual(step(readDrawing().doc,{type:'undo'}).present,[]);
assert.ok(writeDrawing(undo,arrow.id,'select','0.5'));
assert.deepEqual(readDrawing(),{doc:undo,selected:arrow.id,tool:'select',mode:'0.5'});
const camera={center:[12,4],unit:82};
writeView(camera);
assert.deepEqual(readView(),camera);
writeView(undefined);
assert.equal(readView(),undefined);
const current=history([arrow]);
assert.ok(writeDrawing(current,arrow.id,'select','1'));
limit=[...memory.values()][0].length;
assert.ok(writeDrawing(undo,arrow.id,'select','1'));
assert.deepEqual(readDrawing().doc,current);
limit=0;
assert.equal(writeDrawing(second,translated.id,'select','1'),false);
assert.deepEqual(readDrawing().doc,current);
for(const key of memory.keys())memory.set(key,'{');
assert.ok(readDrawing().warning);
console.log('Vector lab: tab recovery, undo, camera, limited storage and invalid data OK.');

const vecA={...create('vector',[],[0,0],[3,1]),name:'a'};
const vecB={...create('vector',[],[0,0],[1,2]),name:'b'};
let items=[vecA,vecB];
function link(name,op,inputs,factor){
  const item={...build(items,{op,inputs,factor}),name};
  items=update(items,item);
  return item.id;
}
const twice=link('t','scale',[vecA.id],2);
const sum=link('c','add',[twice,vecB.id]);
const diff=link('d','subtract',[sum,vecA.id]);
const linked=link('e','copy',[diff]);
const reverse=link('f','reverse',[linked]);
const by=(id,list=items)=>list.find(o=>o.id===id);
assert.deepEqual(value(by(sum)),[7,4]);
assert.deepEqual(value(by(diff)),[4,3]);
assert.deepEqual(value(by(reverse)),[-4,-3]);
items=update(items,{...vecA,delta:[0,1],name:'a1'});
assert.deepEqual(value(by(diff)),[1,3]);
assert.equal(formula(by(diff).rule,items),'c − a1');
assert.deepEqual(value(by(sum)),[1,4]);
assert.deepEqual(value(by(diff,resolve([...items].reverse()))),[1,3]);
assert.deepEqual(dependents(items,vecA.id).map(o=>o.id),[twice,sum,diff,linked,reverse]);
const swapB=update(items,{...by(sum),rule:{op:'add',inputs:[twice,vecA.id]}});
assert.deepEqual(value(by(diff,swapB)),[0,2]);
assert.throws(()=>update(items,{...by(twice),rule:{op:'scale',factor:2,inputs:[diff]}}),/循環/);
assert.throws(()=>update(items,{...by(twice),rule:{op:'scale',factor:2e7,inputs:[vecB.id]}}),/超出/);
assert.deepEqual(value(by(diff)),[1,3]);
const frozen=removeSource(items,vecA.id,true);
assert.ok(!by(diff,frozen).rule);
assert.deepEqual(value(by(diff,frozen)),[1,3]);
const cut=removeSource(items,vecA.id,false);
assert.deepEqual(cut,[vecB]);
assert.deepEqual(step(step(history(items),{type:'commit',value:cut}),{type:'undo'}).present,items);
const asText=serialize(items,camera);
limit=Infinity;
assert.ok(writeDrawing(history(items),sum,'select','1'));
assert.deepEqual(value(by(diff,update(readDrawing().doc.present,{...vecB,delta:[2,3]}))),[2,4]);
const reloaded=deserialize(asText);
assert.deepEqual(reloaded.view,camera);
assert.deepEqual(value(by(diff,update(reloaded.items,vecB))),[1,3]);
assert.deepEqual(value(by(diff,update(reloaded.items,{...vecB,delta:[2,3]}))),[2,4]);
const bad=JSON.parse(asText);
bad.objects[2].inputs=[diff];
assert.throws(()=>deserialize(JSON.stringify(bad)),/循環/);
bad.objects[2].inputs=['absent'];
assert.throws(()=>deserialize(JSON.stringify(bad)),/來源/);
bad.objects[2].op='between';
assert.throws(()=>deserialize(JSON.stringify(bad)));
bad.schemaVersion=99;
assert.throws(()=>deserialize(JSON.stringify(bad)),/格式/);
const same=template('same-move');
assert.deepEqual(same[4].origin,[4,1]);
assert.deepEqual(update(same,{...same[1],origin:same[0].origin})[4].origin,same[2].origin);
assert.deepEqual(value(template('walks')[2]),[2,3]);
assert.deepEqual(value(template('scale-line')[1]),[8,4]);
const midpoint=build(same,{op:'section',inputs:[same[0].id,same[1].id],factor:.5});
assert.deepEqual(update(same,midpoint).at(-1).origin,[-1.5,1]);
console.log('Vector lab: dependencies, definitions, freeze/cascade, JSON and three templates OK.');
