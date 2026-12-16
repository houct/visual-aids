import assert from 'node:assert/strict';
import { checkLessonData } from './check-lesson-data.mjs';
import { allChapters, data } from './check-chapter3.mjs';
export const BOOK_CHAPTERS=allChapters.filter(s=>s.grade==='12乙');
export const lessons={};
for(const name of ['pilots','limits','rates','totals','chance','numbers','plans']){
  const group=(await data('book/electiveB/'+name))[name];
  for(const code of Object.keys(group))assert.ok(!lessons[code],code);
  Object.assign(lessons,group);
}
const rows=BOOK_CHAPTERS.flatMap(s=>s.lessons);
// Independently calculated values, in order of example followed by three exercises.
const expected={
  '乙下·3-1.1':[[6-2-3,8-4-3],2*4,5,8/2],
  '乙下·3-1.2':[[10-7,7-3],4,6,2],
  '乙下·3-2.1':[[8/2,8],-2+6,6/2,9/3],
  '乙下·3-2.2':[[4,4],2*4+4,4,8],
  '乙下·3-3.2':[[4,0],7,0,5],
  '乙下·3-3.3':[[4,3*4+4*3],1,3*7,25],
  '乙下·2-1.1':[[2,-5],-1,4*(-1),0],
  '乙下·2-1.2':[[-12,Math.hypot(5,12)],8,7,1+1],
  '乙下·2-1.3':[[-2-2,Math.hypot(3,-4)],1-3,2+2,4],
  '乙下·2-2.1':[[3-2,1+6],4+1,2,-6*-1],
  '乙下·2-2.2':[[0,1],-1,4/2,4+9],
  '乙下·2-3.1':[[-2,3],-4,5,1],
  '乙下·2-3.2':[[-2,10],-1,9+4,16],
  '乙下·2-3.3':[[3,2],2,2,1],
  '乙下·1-1.1':[3/4,1/4,1/4,2],
  '乙下·1-1.2':[.3*10-4,20/2,.8*2+.2*12,.1*50],
  '乙下·1-1.3':[[3**2,3],0,5,10**2],
  '乙下·1-2.1':[3/6,6-2,1-.2,1],
  '乙下·1-2.2':[[1,6],.5**2,1,0],
  '乙下·1-3.1':[3/8,6/16,.8**2,5*4/2],
  '乙下·1-3.2':[[8,Math.sqrt(16/4)],10*.3,10*.2*.8,0],
  '乙下·1-4.1':[5/16,4/16,5/16,1/16],
  '乙下·1-4.2':[1/32,1/16,9,8*7/2],
  '乙上·3-1.1':[7-3,4/2,6/3,5*3-2],
  '乙上·3-1.2':[[12-4,12+4],-3*2,12-4,-7],
  '乙上·3-2.1':[27-1,4,6-2,9],
  '乙上·3-2.2':[[0,4],3*2,-3*2,5+3],
  '乙上·3-3.1':[52*2,(48+50)/2,100+100,350-200],
  '乙上·3-3.2':[72/6,8/2,35/5,8*3],
  '乙上·3-3.3':[3,5-3,2*4/2,27/3],
  '乙上·3-4.1':[[90/3,40+30],50/2,50-40,60*20],
  '乙上·3-4.2':[[200,200],900-720,720-500,900-500],
  '乙上·1-1.1':[[1/16,15/16],7/8,1/4+1/8+1/16,2*(1+2+3)],
  '乙上·1-1.2':[3/1.5,3/.5,6/1.5,2*7],
  '乙上·1-1.3':[[27/9,99/9],4,18+7,1],
  '乙上·1-2.1':[-2,60,-3,2],
  '乙上·1-2.2':[1-5,10,4*2,2+1],
  '乙上·1-2.3':[-7,6,0,4],
  '乙上·1-3.1':[3*2-1,7,Math.floor(2.99),0],
  '乙上·1-3.2':[3+3,-1-1,3/3,0],
  '乙上·1-4.1':[5,0,2,2*.2**2],
  '乙上·1-4.2':[[1-2,4-2],8-5,2,-3],
  '乙上·2-1.1':[(1.5**2-4)/-.5,4+.25,16-9,6],
  '乙上·2-1.2':[5-6,4-2,3-2,7],
  '乙上·2-1.3':[-4,-1,1,6/2],
  '乙上·2-2.1':[3*4,-4,5,0],
  '乙上·2-2.2':[6*4-5,6-4,12,8-3],
  '乙上·2-3.1':[6/2,4/2,3*4,0],
  '乙上·2-3.2':[[6-2,6],-8,12,0],
  '乙上·2-3.3':[[-1,-1+3],1-3,0,12/6],
  '乙上·2-4.2':[[40-36,900-604],60-50,50/2,0],
  '乙上·2-4.3':[[12,300-8**2],300,22,2],
  '乙上·2-4.1':[[104,52],[51,50],[50,50],49],
  '乙下·3-3.1':[[7,2],1,[2,4],12],
};
assert.deepEqual(Object.keys(lessons).sort(),rows.map(l=>l.code).sort());
assert.equal(BOOK_CHAPTERS.length,22);
assert.equal(rows.length,54);
assert.equal(new Set(allChapters.map(s=>s.slug)).size,allChapters.length);
const curriculum=(await data('data/curriculum')).CURRICULUM['12乙'];
assert.equal(curriculum.length,6);
const codes=new Set();
for (const [i,chapter] of curriculum.entries()) {
  const sections=BOOK_CHAPTERS.filter(s=>s.unit===chapter.name);
  assert.equal(sections.length,i<4?4:3);
  assert.equal(sections.length,chapter.subUnits.length);
  assert.equal(sections.flatMap(s=>s.lessons).length,[10,11,9,9,8,7][i]);
  for(const [j,s] of sections.entries()){
    const code=(i<3?'乙上·':'乙下·')+(i%3+1)+'-'+(j+1);
    assert.equal(s.code,code);
    assert.equal(s.subUnit,chapter.subUnits[j].name);
    assert.equal(s.curriculumCode,chapter.subUnits[j].curriculumCode);
    codes.add(s.curriculumCode);
    assert.equal(s.status,'live');
    s.lessons.forEach((l,k)=>{
      assert.equal(l.code,code+'.'+(k+1));
      assert.equal(l.status,'live');
      assert.equal(l.figureCount,4);
      assert.equal(l.practice.count,3);
      const d=lessons[l.code];
      assert.notEqual(d.prior,l.code);
      assert.equal(new Set([d.example,...d.practice].map(e=>e[0])).size,4);
      for(const str of [l.title,...d.predict[1],d.predict[3],d.task,d.check[1],...d.examplePath,...d.transferPath]){
        assert.doesNotMatch(str,/\$|\[\[|undefined/,l.code);
      }
    });
  }
}
assert.equal(codes.size,12);
checkLessonData(rows,lessons,expected);

// End-of-chapter counterexamples and exact discrete answers.
const ints=n=>Array.from({length:n+1},(_,i)=>i);
const jobs=ints(11).flatMap(x=>ints(11).map(y=>[x,y]));
function best(list,score){
  const max=Math.max(...list.map(score));
  return [max,list.filter(t=>score(t)===max)];
}
const cost=q=>q*q+10*q+100;
assert.equal(cost(21)-cost(20),(50+52)/2);
assert.deepEqual(best(ints(20),q=>45*q-cost(q)),[206,[17,18]]);
assert.deepEqual(best(ints(16),q=>45*q-cost(q)),[204,[16]]);
const hits=ints(1023).map(n=>n.toString(2).split('1').length-1);
assert.deepEqual([9,8].map(k=>hits.filter(x=>x>=k).length),[11,56]);
const schedules=jobs.filter(([x,y])=>x+y<=6&&2*x+y<=8);
assert.deepEqual(best(schedules,([x,y])=>x+y),[6,[[0,6],[1,5],[2,4]]]);
assert.deepEqual(best(schedules,([x,y])=>1.5*x+y),[7,[[2,4]]]);
const whole=jobs.filter(([x,y])=>2*x+y<=11&&x+2*y<=11);
assert.deepEqual(best(whole,([x,y])=>4*x+3*y),[25,[[4,3]]]);
assert.deepEqual(ints(5).map(i=>Math.max(...whole.filter(([x])=>x===i).map(([,y])=>y))),[5,5,4,4,3,1]);
const D=x=>100-x*x, S=x=>40+4*x;
assert.equal(D(6),S(6));
assert.equal(36*6-6**3/3,144);
assert.equal((64-S(0))*6/2,72);
for(const x of ints(4)) assert.equal((x-2)*((x-1)**2+4),x**3-4*x*x+9*x-10);
