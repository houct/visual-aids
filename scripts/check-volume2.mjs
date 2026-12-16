import assert from 'node:assert/strict';
import { allChapters, data } from './check-chapter3.mjs';
import { checkLessonData } from './check-lesson-data.mjs';
import { lessons as sequences } from './check-sequences.mjs';

export const BOOK_CHAPTERS = allChapters.filter(ch=>ch.code.startsWith('Ⅱ·'));
export const lessons = { ...sequences };

const mean=xs=>xs.reduce((a,b)=>a+b)/xs.length;
const variance=xs=>mean(xs.map(x=>(x-mean(xs))**2));
const fact=n=>n<2?1:n*fact(n-1);
const choose=(n,k)=>fact(n)/fact(k)/fact(n-k);
const answers={
  'Ⅱ·2-1.1':[[1+2+3+4+20,mean([1,2,3,4,20])],5,5*8,3*5-8],
  'Ⅱ·2-1.2':[[2,10-2],19-12,35-6,2-2],
  'Ⅱ·2-1.3':[[variance([1,1,7,7]),Math.sqrt(9)],Math.sqrt(variance([3,7])),variance([0,3,6]),Math.sqrt(25)],
  'Ⅱ·2-1.4':[[75-60,15/10],-10/5,Math.abs(-3)*4,55+2*8],
  'Ⅱ·2-2.1':[[-1*2,mean([-2,-2])],3*2,0*(-3),mean([2,2,6,6])],
  'Ⅱ·2-2.2':[[2*5,-6/10],3/(2*3),-.8,-1],
  'Ⅱ·2-2.3':[[6/2,10+3*(5-4)],9-12,8-2*3,.5*8/2],
  'Ⅱ·3-1.1':[[12+15-5,30-22],10-4,7+5-9,9+8-6],
  'Ⅱ·3-1.2':[[3*2,3*2+4],4*3,5+3,2*3+1],
  'Ⅱ·3-2.1':[[6*5,6*5*4],fact(5),3**4,7*6],
  'Ⅱ·3-2.2':[[2*2,fact(5)/4],choose(5,2),fact(4)/fact(4),fact(6)/8],
  'Ⅱ·3-3.1':[[fact(6)/fact(3),choose(6,3)],choose(5,2),choose(8,7),choose(5,2)],
  'Ⅱ·3-3.2':[[choose(4,2),choose(4,2)*4],choose(5,3),-choose(4,1),choose(3,1)*4],
  'Ⅱ·3-4.1':[[4,36/4],2,6,18/36],
  'Ⅱ·3-4.2':[[choose(3,2),1-3/10],1-.5**2,.4+.5-.2,1],
  'Ⅱ·3-4.3':[[(30+3*10)/10,6-5],20/4,4-7,8/.2],
  'Ⅱ·4-1.1':[[Math.hypot(6,8),6/10],3/4,16/20,30*.2],
  'Ⅱ·4-1.2':[[12/2,12**2-6**2],18/2,2*5**2,Math.cos(Math.PI/3)],
  'Ⅱ·4-1.3':[[1-.6**2,.8],.8,.6/.8,1/(1+2**2)],
  'Ⅱ·4-2.1':[[Math.floor(810/360),810%360],360-30,1080%360,720-450],
  'Ⅱ·4-2.2':[[Math.hypot(-3,4),-3/5],-3/5,-3/-4,Math.sin(7*Math.PI/6)],
  'Ⅱ·4-3.1':[[5/.5,10*Math.sin(Math.PI/2)],2*8*.5,7,9/.5/2],
  'Ⅱ·4-3.2':[[9+64-24,Math.sqrt(49)],Math.hypot(5,12),32-32*Math.cos(2*Math.PI/3),36/72],
  'Ⅱ·4-3.3':[[8*.5,10*4/2],5*8*.5/2,6*9/2,3*4/2],
};
for (const file of ['statistics/one','statistics/two','counting/arrange','counting/chance','trig/angles','trig/triangles']){
  Object.assign(lessons,(await data('book/'+file))[file.split('/')[1]]);
}
const registered=BOOK_CHAPTERS.flatMap(ch=>ch.lessons);
assert.deepEqual(registered.map(l=>l.code),Object.keys(lessons));
assert.equal(registered.length,37);
checkLessonData(registered.filter(l=>!sequences[l.code]),lessons,answers);
