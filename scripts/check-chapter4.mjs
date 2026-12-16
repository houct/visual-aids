import assert from 'node:assert/strict';
import { allChapters, data } from './check-chapter3.mjs';
import { checkLessonData } from './check-lesson-data.mjs';

export const BOOK_CHAPTERS=allChapters.filter(ch=>ch.code.startsWith('4-'));
export const lessons={};
for(const file of ['division','quadratics','cubics','signs']){
  Object.assign(lessons,(await data('book/chapter4/'+file))[file]);
}
const registered=BOOK_CHAPTERS.flatMap(ch=>ch.lessons);
assert.deepEqual(registered.map(l=>l.code),Object.keys(lessons));
assert.deepEqual(BOOK_CHAPTERS.map(ch=>ch.curriculumCode),['A-10-2','F-10-1','F-10-2','F-10-3']);
assert.equal(registered.length,19);
const volume=allChapters.filter(ch=>/^[1-4]-/.test(ch.code)).flatMap(ch=>ch.lessons);
assert.equal(volume.length,58);
assert.equal(volume.reduce((n,l)=>n+l.figureCount,0),233);
assert.equal(new Set(volume.map(l=>l.code)).size,volume.length);
const roots=(a,b,c)=>Math.sign(b*b-4*a*c)+1;
const integers=predicate=>Array.from({length:61},(_,i)=>i-30).filter(predicate);
const shift=(a,b)=>-b/(3*a);
const max=(xs,f)=>Math.max(...xs.map(f));
const f=x=>3*x-2;
const g=x=>-2*x**3+5*x;
const expected={
  '4-1.1':[[2*4-3,-3*4],3,1,6+1],
  '4-1.2':[[1,2-1],2-3+4,2**3-4*2,0],
  '4-1.3':[[-1,(-1)**3+4+2],2*3**2+1,2-2,-2],
  '4-1.4':[[(-2*2**3-4)/2,-2+10+4],(-2)**4+6+1,(9-3)/3,(10-4)/(3-1)],
  '4-1.5':[[1+2,3+2],3**2-5*3+1,3*(-2),2*2+4],
  '4-2.1':[[f(4+1),f(4)+1],2*(-2)-5,(2+1)**2-1,5-5],
  '4-2.2':[[(25-7)/6,7+18*4/6],4+20*3/10,12-8*3/4,8-5],
  '4-2.3':[[8/4,2*2**2-8*2+3],7-5**2,-9+18-2,-12/6],
  '4-2.4':[[-3,(-2+3)**2+2],(3*2)**2+1,2+4,2*(-1)-2],
  '4-2.5':[[16-4*2*2,4/4],roots(1,2,5),roots(-1,0,9),36/4],
  '4-2.6':[[24/4,max([0,5],x=>x*(24-2*x))],(3-3)**2+2,max([0,5],x=>(x-3)**2+2),max([1,3],x=>7-(x+1)**2)],
  '4-3.1':[[g(2),g(-2)],(-3)**3+12,7-2,11**3+77+(-11)**3-77],
  '4-3.2':[[shift(1,3),-1+3-2+5],shift(2,-12),-3,1-3+6],
  '4-3.3':[[-2*10**3,80/2000*100],30**3/(9*30),-((-10)**2)-40,3*100**3+7-3*100**3],
  '4-3.4':[[3**2-2*3,2*3-2],-5,3*2**2,100*.1**2],
  '4-4.1':[[(10-2)/(4-2),integers(x=>4*x+2<2*x+10).at(-1)],integers(x=>3*x>=6)[0],integers(x=>5-2*x>0).at(-1),integers(x=>x+8<=3*x+2)[0]],
  '4-4.2':[[1-Math.sqrt(9),1+Math.sqrt(9)],integers(x=>9-x*x>0).length,-4,roots(1,2,5)],
  '4-4.3':[[-3,2],integers(x=>(x+1)**2*(x-3)>0)[0],integers(x=>(x+2)*(x-1)**2<0).at(-1),new Set([2,2,-1,-1]).size],
  '4-4.4':[[Math.max(-4,-2)+1,Math.min(4,6)-1],10-2,-2+4,integers(x=>x-2>=1&&x+2<=9).length],
};
checkLessonData(registered,lessons,expected);
// Boundary checks for the arch, including both extremes of the positioning error.
const valid=(x,h)=>9-x*x>=h&&(x-1)**2<=4;
const safe=(c,h)=>valid(c-.5,h)&&valid(c+.5,h);
for(const n of integers(()=>true))assert.equal(safe(n/10,5),n>=-5&&n<=15);
assert.equal(safe(1.3,6),false);
assert.ok(3/32**2+1/32**3<.003);
