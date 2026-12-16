import assert from 'node:assert/strict';
import { allChapters, data } from './check-chapter3.mjs';
import { checkLessonData } from './check-lesson-data.mjs';

export const BOOK_CHAPTERS = allChapters.filter(ch=>ch.unit==='數列與級數');
export const lessons = {};
for (const file of ['terms','recursion','sums','powers']) {
  Object.assign(lessons,(await data('book/sequences/'+file))[file]);
}
const registered=BOOK_CHAPTERS.flatMap(ch=>ch.lessons);
assert.deepEqual(registered.map(l=>l.code),Object.keys(lessons));
assert.deepEqual(BOOK_CHAPTERS.map(s=>s.lessons.length),[4,3,6]);
const allCodes=allChapters.flatMap(s=>s.lessons.map(l=>l.code));
assert.equal(new Set(allCodes).size,allCodes.length);
const values=(n,f)=>Array.from({length:n},(_,i)=>f(i+1));
const sum=(n,f)=>values(n,f).reduce((s,x)=>s+x,0);
const ring=n=>n**2-(n-1)**2;
const total=(n,extra)=>sum(n,i=>ring(i)+extra);
const capacity=(budget,extra)=>values(budget,n=>n).filter(n=>total(n,extra)<=budget).at(-1);
const tower=n=>n?2*tower(n-1)+1:0;
const expected={
  'Ⅱ·1-1.1':[[35+1,(35+1)/2],ring(25),(81+1)/2,8*9],
  'Ⅱ·1-1.2':[[20/5,13-2*4],40-3*9,(-8-7)/5,1+45/5],
  'Ⅱ·1-1.3':[[5-1,3*(-2)**4],64/2**3,-18/6,-2*(-3)**3],
  'Ⅱ·1-1.4':[[(3+27)/2,Math.sqrt(3*27)],(-8+2)/2,-Math.sqrt(2*32),10**2/5],
  'Ⅱ·1-2.1':[[2/2+5,6/2+5],(12/2+2)/2+2,7*2,2*(2*(2*1-3)-3)-3],
  'Ⅱ·1-2.2':[[tower(5),tower(6)],tower(7),Math.log2(255+1),values(10,tower).filter(s=>s<=60).length],
  'Ⅱ·1-2.3':[[ring(8),sum(8,ring)],ring(13),8+1,20-4],
  'Ⅱ·1-3.1':[[4**2+8,5**2+10-24],sum(4,k=>k+2),26-31,sum(7,()=>3)],
  'Ⅱ·1-3.2':[[12+14*2,sum(15,k=>10+2*k)],sum(100,k=>k),sum(5,k=>21-3*k),sum(13,k=>5+2*k)],
  'Ⅱ·1-3.3':[[96*2,sum(6,k=>3*2**(k-1))],sum(4,k=>3**(k-1)),sum(12,()=>5),sum(5,k=>32/2**k)],
  'Ⅱ·1-3.4':[[sum(6,k=>k*k),sum(4,k=>(k+2)**2)],sum(10,k=>k*k),sum(4,k=>2*k*k),sum(5,k=>k*k-k)],
  'Ⅱ·1-3.5':[[sum(8,k=>k),sum(8,k=>k**3)],sum(6,k=>k**3),sum(3,k=>(k+2)**3),values(10,n=>sum(n,k=>k**3)).indexOf(100)+1],
  'Ⅱ·1-3.6':[[total(9,2),total(10,2)],capacity(80,2),total(10,3),total(9,1)-total(8,1)],
};
checkLessonData(registered,lessons,expected);
assert.equal(capacity(90,3),8);
assert.equal(ring(100),199);
for (let n=1;n<=100;n++) {
  assert.equal(sum(n,k=>k*k),n*(n+1)*(2*n+1)/6);
  assert.equal(sum(n,k=>k**3),(n*(n+1)/2)**2);
  assert.equal(total(n,2),n*n+2*n);
}
