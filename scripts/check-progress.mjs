import assert from 'node:assert/strict';
import { data, lessons as geometry } from './check-chapter3.mjs';
import { lessons as foundations } from './check-foundations.mjs';
import { lessons as polynomials } from './check-chapter4.mjs';
import { lessons as volume2 } from './check-volume2.mjs';
import { lessons as volume3 } from './check-volume3.mjs';
import { lessons as electiveB } from './check-elective-b.mjs';
import { lessons as elective } from './check-elective.mjs';
import { lessons as volume4 } from './check-volume4.mjs';

const { guidedProgress }=await data('book/progress');
const lessons={...foundations,...geometry,...polynomials,...volume2,...volume3,...volume4,...elective,...electiveB};
assert.equal(Object.keys(lessons).length,292);
for (const [code,lesson] of Object.entries(lessons)) {
  const state={prediction:'',observed:false,investigated:false,reasoned:false,applying:false,worked:0,attempts:[0,0,0],finished:false};
  const progress=(content=lesson)=>guidedProgress(content,state,lesson.check?.[1]??'操作圖形');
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
  for(let n=1;n<=(lesson.example[3]?2:1);n++){
    state.worked=n;
    values.push(progress());
  }
  for(let n=1;n<=(lesson.practice[0][3]?2:1);n++){
    state.attempts[0]=n;
    values.push(progress());
  }
  state.attempts[1]=2;
  assert.equal(progress(),values.at(-1),code+' optional practice');
  state.finished=true;
  values.push(progress());
  assert.equal(values.at(-1),1);
  assert.ok(values.slice(1).every((p,i)=>p>values[i]),code+' '+values);
  if (code==='1-1.1') console.log(code,values.map(v=>Math.round(100*v)+'%').join(' → '));
}
console.log('PASS weighted content and individual inputs for',Object.keys(lessons).length,'guided lessons');
