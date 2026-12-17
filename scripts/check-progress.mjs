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
assert.equal(Object.keys(lessons).length,293);
for (const [code,lesson] of Object.entries(lessons)) {
  if(code==='ⅢA·3-1.1'){
    const {fresh,vectorProgress,restore}=await data('book/volume3/vectorModel');
    const s={...fresh}, read=()=>vectorProgress(s,lessonProgress);
    assert.equal(read(),0);
    for(const patch of [{building:true},{built:true},{rows:[[1,-2],[1,5]],checked:[true,true]},
        {rows:[[1,-2],[5,1]]},{count:1},{count:2},{count:3},{identified:true},{finalCount:1},{finalCount:2},{finished:true}]){
      const before=read();
      assert.ok(before<1);
      Object.assign(s,patch);
      assert.ok(read()>before);
    }
    assert.equal(read(),1);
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
