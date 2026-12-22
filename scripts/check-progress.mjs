import assert from 'node:assert/strict';
import { data, lessons as geometry } from './check-chapter3.mjs';
import { lessons as foundations } from './check-foundations.mjs';
import { lessons as polynomials } from './check-chapter4.mjs';
import { lessons as volume2 } from './check-volume2.mjs';
import { lessons as volume3 } from './check-volume3.mjs';
import { lessons as electiveB } from './check-elective-b.mjs';
import { lessons as elective } from './check-elective.mjs';
import { lessons as volume4 } from './check-volume4.mjs';

const { guidedProgress,lessonProgress }=await data('book/progress');
const {checkpoints}=await data('book/checkpoints');
export {allChapters as BOOK_CHAPTERS} from './check-chapter3.mjs';
export const lessons={...foundations,...geometry,...polynomials,...volume2,...volume3,...volume4,...elective,...electiveB};
assert.equal(Object.keys(lessons).length,296);
const dp=await data('book/volume3/products');
for (const [code,lesson] of Object.entries(lessons)) {
  if(code.startsWith('ⅢA·3-2.')){
    const s={...dp.fresh,completed:[]},read=()=>dp.productProgress(lesson,s,lessonProgress);
    assert.equal(read(),0);
    for(const [id] of lesson.tasks){
      const before=read();
      assert.ok(before<1);
      s.completed.push(id);
      assert.ok(read()>before);
    }
    assert.equal(read(),1);
    assert.equal(dp.productProgress(lesson,dp.restore({worked:1},.68),lessonProgress),.68);
    if(code==='ⅢA·3-2.1'){
      const old={...dp.fresh,completed:['read','project','product','base'],values:{angle:120,length:4}};
      const migrated=dp.restore(old,1,code);
      assert.deepEqual(migrated.completed,['shadow','read','base']);
      assert.equal(dp.productProgress(lesson,migrated,lessonProgress),1);
      assert.equal(migrated.values.angle,120);
      assert.deepEqual(dp.restore(migrated,1,code),migrated);
    }
    assert.equal(dp.productProgress(lesson,dp.restore({finished:true},0),lessonProgress),1);
    continue;
  }
  if(code==='ⅢA·3-1.4'){
    const {initial,restore,combinationProgress}=await data('book/volume3/combinations');
    const s={...initial},read=()=>combinationProgress(s,lessonProgress);
    assert.equal(read(),0);
    for(const patch of [{built:true},{turned:true},{equations:[1,-1]},
        {equations:[1,2]},{numeric:[false,true]},{numeric:[true,true]},{outside:0},{second:true},{challenge:true}]){
      const before=read();
      Object.assign(s,patch);
      assert.ok(before<1&&read()>before);
    }
    const before=read();
    for(const patch of [{judgments:[2,-1,-1]},{judgments:[2,0,1]},{reason:1}]){
      Object.assign(s,patch);
      assert.equal(read(),before);
    }
    s.verified=true;
    assert.equal(read(),1);
    const legacy=restore({...initial,version:1,collapsed:true,turned:true,built:true,second:true},.66);
    assert.ok(legacy.readUnique&&legacy.readDefinition);
    assert.equal(legacy.height,0);
    assert.equal(combinationProgress(legacy,lessonProgress),.66);
    const completed=restore({...s,version:1,collapsed:false,verified:false,reason:-1},0);
    assert.equal(combinationProgress(completed,lessonProgress),1);
    assert.equal(completed.verified,false);
    assert.equal(combinationProgress(restore({attempts:[1,0,0]},.81),lessonProgress),.81);
    assert.equal(combinationProgress(restore({finished:true},1),lessonProgress),1);
    continue;
  }
  if(code==='ⅢA·3-1.2'){
    const {initial,resume,operationProgress}=await data('book/volume3/operationModel');
    const s={...initial},read=()=>operationProgress(s,lessonProgress);
    assert.equal(read(),0);
    for(const patch of [{joined:true},{sum:true},{exchanged:true},{reversed:true},{difference:true},
        {computed:[2,-1]},{computed:[2,0]},{transfer:true}]){
      const before=read();
      Object.assign(s,patch);
      assert.ok(before<1&&read()>before);
    }
    assert.equal(read(),1);
    assert.equal(operationProgress(resume({attempts:[1,0,0]},.82),lessonProgress),.82);
    assert.equal(operationProgress(resume({finished:true},1),lessonProgress),1);
    const v1={...initial,version:1,exchanged:true,difference:true,doubled:true,exampleHalf:true,exampleDone:false};
    for(const key of ['signs','explored','picked','readSum','readProof'])delete v1[key];
    const partial=resume(v1,.65);
    assert.ok(partial.readSum&&partial.readProof);
    assert.deepEqual(partial.computed,[-1,-1]);
    assert.ok(operationProgress(partial,lessonProgress)>=.65);
    assert.equal(operationProgress(resume({...v1,version:2,transfer:true},1),lessonProgress),1);
    continue;
  }
  if(code==='ⅢA·3-1.3'){
    const {start,inheritScale,scaleProgress}=await data('book/volume3/scaleModel');
    const s={...start},read=()=>scaleProgress(s,lessonProgress);
    assert.equal(read(),0);
    for(const patch of [{viewed:true},{identified:true},{readLaws:true},{doubled:true},{rows:[0,-1]},{rows:[0,1]}]){
      const before=read();
      Object.assign(s,patch);
      assert.ok(read()>before&&read()<1);
    }
    s.targets=[0,1,3];assert.ok(read()<1);s.verified=true;assert.equal(read(),1);
    assert.equal(inheritScale({joined:true}),start);
    const migrated=inheritScale({...s,factor:true});
    assert.equal(migrated.verified,false);
    assert.ok(scaleProgress(migrated,lessonProgress)<1);
    assert.ok(inheritScale({doubled:true,signs:[-1,0]}).doubled);
    assert.equal(scaleProgress({...s,signs:[0,0]},lessonProgress),1);
    continue;
  }
  if(code==='ⅢA·3-1.1'){
    const {fresh,vectorProgress,restore}=await data('book/volume3/vectorModel');
    const s={...fresh}, read=()=>vectorProgress(s,lessonProgress);
    assert.equal(read(),0);
    for(const patch of [{explored:true},
        ...[1,2,3,4,5].map(n=>({firstWork:{values:['5','-12','13','5','-12'],correct:[0,1,2,3,4].map(i=>i<n)}})),
        ...[1,2].map(n=>({startWork:{values:['7','-2'],correct:[0,1].map(i=>i<n)}})),
        ...[1,2].map(n=>({transferWork:{values:['3','-1'],correct:[0,1].map(i=>i<n)}}))]){
      const before=read();
      assert.ok(before<1);
      Object.assign(s,patch);
      assert.ok(read()>before);
    }
    assert.equal(read(),1);
    assert.equal(vectorProgress({...s,explored:false},lessonProgress),1);
    const v6=restore({...fresh,version:6,first:{cards:[[2,0],[3,1]],checked:[true,true]},firstLength:true},.62);
    assert.deepEqual(v6.firstWork.values,['5','-12','13','','']);
    assert.equal(vectorProgress(v6,lessonProgress),.62);
    s.firstLength=true;
    const v1=restore({version:1,built:true,count:3,identified:true,rows:[[1,-2],[5,1]],checked:[true,true]},.84);
    assert.equal(v1.legacy,4);
    assert.equal(v1.firstLength,false);
    assert.equal(vectorProgress(v1,lessonProgress),.84);
    assert.equal(vectorProgress({...v1,transferWork:s.transferWork},lessonProgress),.84);
    const v3={...s,version:3,identified:true,transferWork:undefined,last:{cards:[[1,0],[3,2]],checked:[true,true]}};
    const draft=restore({...v3,endpointDraft:['-','4']},.9);
    assert.deepEqual(draft.priorTransfer.values,['-','4','']);
    assert.deepEqual(draft.transferWork,fresh.transferWork);
    assert.equal(vectorProgress(draft,lessonProgress),.9);
    const partial=restore({...v3,placed:true},.95);
    assert.deepEqual(partial.transferWork,fresh.transferWork);
    const prior={values:['-1','3','5'],correct:[true,true,true],revealed:true};
    const v5=restore({...s,version:5,identified:true,transferWork:prior},.98);
    assert.equal(vectorProgress(v5,lessonProgress),1);
    assert.deepEqual(v5.priorTransfer,prior);
    assert.deepEqual(v5.startWork,fresh.startWork);
    assert.deepEqual(v5.transferWork,fresh.transferWork);
    const v4=restore({...s,version:4,identified:true,transferWork:prior},1);
    assert.equal(vectorProgress(v4,lessonProgress),1);
    assert.deepEqual(v4.priorTransfer,prior);
    assert.deepEqual(v4.transferWork,fresh.transferWork);
    assert.deepEqual(restore({...v4,transferWork:s.transferWork},1).transferWork,s.transferWork);
    const unfinished=restore({...s,version:4,transferWork:{...prior,correct:[true,false,true]}},.96);
    assert.equal(vectorProgress(unfinished,lessonProgress),.96);
    assert.deepEqual(unfinished.transferWork,fresh.transferWork);
    assert.ok(vectorProgress(partial,lessonProgress)>=.95&&vectorProgress(partial,lessonProgress)<1);
    assert.equal(vectorProgress(restore({...v3,placed:true,lastLength:true},1),lessonProgress),1);
    assert.ok(vectorProgress({...s,transferWork:{values:['','-1'],correct:[false,true],revealed:true}},lessonProgress)<1);
    assert.equal(vectorProgress(restore({attempts:[1,0,0]},.85),lessonProgress),.85);
    assert.equal(vectorProgress(restore({finished:true},1),lessonProgress),1);
    continue;
  }
  const state={prediction:'',observed:false,investigated:false,reasoned:false,applying:false,worked:0,attempts:[0,0,0],finished:false};
  const progress=(content=lesson)=>guidedProgress(content,state,lesson.check?.[1]??'操作圖形',checkpoints[code]);
  const values=[progress()];
  assert.equal(values[0],0);
  for(const name of ['prediction','observed','investigated','reasoned','applying']){
    state[name]=name==='prediction'?'1':true;
    values.push(progress());
    if (name==='prediction') {
      assert.ok(progress({...lesson,intro:lesson.intro.repeat(3)})>progress(),code+' more opening text');
      assert.ok(progress({...lesson,rule:lesson.rule+'增加推導內容'.repeat(100)})<progress(),code+' more remaining text');
    }
  }
  const count=ex=>[ex[1],ex[3],ex[4]].filter(Boolean).length;
  for(let n=1;n<=count(lesson.example);n++){
    state.worked=n;
    values.push(progress());
  }
  for(let n=1;n<=count(lesson.practice[0]);n++){
    state.attempts[0]=n;
    values.push(progress());
  }
  for(const [index,ex] of lesson.practice.entries()){
    state.attempts=[0,0,0];
    let prev=progress();
    for(let n=1;n<=count(ex);n++){
      state.attempts[index]=n;
      const pct=progress();
      assert.ok(pct>prev,code+' variant '+index+' step '+n);
      prev=pct;
    }
    assert.equal(progress(),values.at(-1),code+' complete variant '+index);
  }
  state.attempts[1]=2;
  assert.equal(progress(),values.at(-1),code+' optional practice');
  if(checkpoints[code]){
    state.evidence=true;
    values.push(progress());
    assert.ok(values.at(-1)<1,code+' needs independent judgment');
  }
  state.finished=true;
  values.push(progress());
  assert.equal(values.at(-1),1);
  assert.ok(values.slice(1).every((p,i)=>p>values[i]),code+' '+values);
  if (code==='1-1.1') console.log(code,values.map(v=>Math.round(100*v)+'%').join(' → '));
}
console.log('PASS weighted content and individual inputs for',Object.keys(lessons).length,'guided lessons');
