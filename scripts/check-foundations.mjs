import assert from 'node:assert/strict';
import { checkLessonData } from './check-lesson-data.mjs';
import { allChapters, data } from './check-chapter3.mjs';

export const BOOK_CHAPTERS=allChapters.filter(ch=>/^[12]-/.test(ch.code));
export const lessons={};
for(const file of ['reals','distance','cubes','algebra','powers','logs']){
  Object.assign(lessons,(await data('book/foundations/'+file))[file]);
}
const registered=BOOK_CHAPTERS.flatMap(ch=>ch.lessons);
assert.deepEqual(registered.map(l=>l.code),Object.keys(lessons));
assert.equal(registered.length,21);
assert.deepEqual(BOOK_CHAPTERS[0].lessons.map(l=>l.id),['1','2','fractions','3']);
const roots=(a,r)=>[a-r,a+r];
const ends=closed=>({kind:'endpoints',left:closed,right:closed});
const db=r=>10*Math.log10(r);
const expected={
  '1-1.1':[-3+7/10,-4+9/10,-.19-8/100,2+4],
  '1-1.2':[[100%11,2],3,4,Number('142857'[(100-1)%6])],
  '1-1.3':[[100-10,16-1,15/90],45/99,18/999,(45-4)/90],
  '1-1.4':[[2.2,2.3],[1,2],[2.6,2.7],[2.44,2.45]],
  '1-2.1':[[-3,...roots(-3,5)],roots(7,4),roots(3,4),Math.sqrt((2-9)**2)],
  '1-2.2':[[12-0.3,12+0.3,ends(true)],[-1-3,-1+3,ends(false)],[-1-3,-1+3,ends(true)],
    {kind:'integers',values:Array.from({length:11},(_,i)=>i-5).filter(x=>Math.abs(x-1)>=4)}],
  '1-2.3':[[20*2/5,-5+20*2/5],14-12/3,-9+12*3/4,2*5+2],
  '1-3.1':[[3*(-2),3*(-2)**2],3*5**2,3*2**2*(-1),1000-729],
  '1-3.2':[[(11**3-9**3)/2,11**3-9**3],(8**3+2**3)/10,(6**3-4**3)/2,5**3-3*6*5],
  '1-3.3':[[7-1,6/(Math.sqrt(7)-1)-Math.sqrt(7)],(3/(Math.sqrt(5)+Math.sqrt(2))-Math.sqrt(5))/Math.sqrt(2),8/Math.sqrt(8)/Math.sqrt(2),1/(3-Math.sqrt(7))+1/(3+Math.sqrt(7))],
  '1-3.4':[[5,4],(Math.sqrt(7+2*Math.sqrt(12))-2)**2,Math.sqrt(11-6*Math.sqrt(2))+Math.sqrt(2),2*Math.sqrt(4+2+1/4)],
  '1-3.5':[[3,(5**2-9)/(5-3)],(3**3+8)/(3+2),1/(1/3+1/6),12/2+12/4],
  '1-4.1':[[40/2,(40/4)**2],(18/2)**2,2*Math.sqrt(36),2*Math.sqrt(16)],
  '2-1.1':[[2,4],Math.floor(Math.log10(.0000081)),7-2,Math.log10(7800+2200)],
  '2-1.2':[[2-5,3**3],2**-3*2**6,(5**-2)**-1,(-3)**0-2**2],
  '2-1.3':[[81**.25,81**.75],16**.75,27**(-2/3),25**.5*25**.5],
  '2-1.4':[Math.round(100*2**Math.SQRT2)/100,Math.round(3**1.5),Math.abs(1.41**2-2),Math.round(10*Math.sqrt(10))/10],
  '2-1.5':[[242/200,100*(Math.sqrt(242/200)-1)],100-Math.sqrt(81)*10,Math.cbrt(40/5),100*(1.25*.8-1)],
  '2-2.1':[[Math.log10(.001),10**-3],Math.log10(10000),10**Math.log10(37),Math.log10(1)],
  '2-2.2':[[Math.floor(7.62),String(Math.floor(10**7.62)).length],String(1e6).length,Math.floor(-1.2),String(999000000).length],
  '2-2.3':[[10**3,db(10*1000)],db(1e7),db(1e5)-db(1e3),db(100*100)],
};
checkLessonData(registered,lessons,expected);
const diagonal=lessons['1-1.4'];
for(const ex of [diagonal.example,...diagonal.practice]){
  const {radicand,places}=ex[1][3];
  const m=10**places;
  const lower=Math.floor(Math.sqrt(radicand)*m);
  assert.deepEqual([ex[1][1],ex[3][1]],[lower/m,(lower+1)/m],ex[0]);
}
assert.equal(Math.max(...[2,3,4].map(a=>a*(12-a))),32);
assert.equal(db(2e5).toFixed(2),'53.01');
