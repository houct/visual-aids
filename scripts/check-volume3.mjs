import assert from 'node:assert/strict';
import { allChapters, data } from './check-chapter3.mjs';
import { checkLessonData } from './check-lesson-data.mjs';

export const BOOK_CHAPTERS=allChapters.filter(ch=>ch.code.startsWith('Ⅲ'));
export const lessons={};
for(const name of ['radians','sectors','graphs','models','identities','synthesis',
  'exponentials','logLaws','logGraphs','growth','scales','products','determinants','forces','design']){
  Object.assign(lessons,(await data('book/volume3/'+name))[name]);
}
const intro=await data('book/volume3/vectorModel');
lessons['ⅢA·3-1.1']=intro.vectorBasics;
const ops=await data('book/volume3/operationModel');
lessons['ⅢA·3-1.2']=ops.operations;
const combos=await data('book/volume3/combinations');
const scale=await data('book/volume3/scaleModel');
lessons['ⅢA·3-1.3']=scale.scaleLesson;
lessons['ⅢA·3-1.4']=combos.combinations;
const registered=BOOK_CHAPTERS.flatMap(ch=>ch.lessons);
assert.deepEqual(registered.map(l=>l.code).sort(),Object.keys(lessons).sort());
assert.equal(registered.length,49);
for(const {code} of registered) {
  const prior=lessons[code].prior;
  if(prior.startsWith('Ⅲ'))assert.equal(prior.slice(0,2),code.slice(0,2),code+' wrong track');
}
const {sin,cos,tan,PI:pi,hypot}=Math;
const tanDiff=(a,b)=>(a-b)/(1+a*b);
const det=(a,b,c,d)=>a*d-b*c;
const dot=(a,b,c,d)=>a*c+b*d;
const log=(a,x)=>Math.log(x)/Math.log(a);
// The first vector lesson checks a construction, coordinate differences and both directions of translation.
const {vectorBasics,vertical,pq,blank,solved,compare,target,displacement}=intro;
assert.deepEqual(target,[4,1]);
assert.match(compare([3,2]),/一樣長/);
assert.match(compare([4,-1]),/向右 3 格/);
assert.match(compare([0,1]),/向上 2 格/);
assert.deepEqual(displacement(intro.c,target),[3,2]);
for(const terms of [vertical,pq]){
  const work=blank(terms);
  work.cards=terms.map((_,i)=>[i,terms.length+i]);
  work.checked.fill(true);
  assert.equal(solved(work,terms),false);
  work.cards=work.cards.map(row=>row.slice().reverse());
  assert.ok(solved(work,terms));
}
const repeated=[[4,1],[1,5]];
for(const cards of [[[1,0],[3,2]],[[2,0],[3,1]]]){
  assert.equal(solved({cards,checked:[false,true]},repeated),false);
  assert.ok(solved({cards,checked:[true,true]},repeated));
}
assert.equal(solved({cards:[[3,1],[2,0]],checked:[true,true]},pq),false);
assert.deepEqual(intro.setD,[1,-4]);
assert.deepEqual(displacement(intro.setA,intro.setB),displacement(intro.setC,intro.setD));
assert.deepEqual(displacement(intro.e,intro.f),displacement(intro.startG,intro.h));
assert.deepEqual(displacement(intro.cornerA,intro.endD),displacement(intro.cornerB,intro.cornerC));
assert.deepEqual(displacement(intro.endD,intro.cornerC),displacement(intro.cornerA,intro.cornerB));
// Test all unique arrangements of the two 1 tiles, including cross-row swaps.
const {moveCard,worked}=intro;
for(const terms of [pq,repeated]){
  const initial=worked(terms);
  assert.ok(solved(initial,terms));
  for(let card=0;card<4;card++){
    for(const dest of [0,1,2,3,null]){
      assert.equal(moveCard(initial,terms,card,dest),initial);
      const draft={...initial,checked:[false,false]};
      const source=draft.cards.flat().indexOf(card);
      const changed=moveCard(draft,terms,card,dest);
      const flat=changed.cards.flat();
      assert.equal(flat.filter(v=>v!==null).length,dest===null?3:4);
      if(dest!==null)assert.equal(flat[dest],card);
      assert.deepEqual(moveCard(changed,terms,card,source),draft);
    }
  }
  const half={...initial,checked:[true,false]};
  assert.equal(moveCard(half,terms,half.cards[1][0],0),half);
  assert.equal(moveCard(half,terms,half.cards[0][0],2),half);
}
assert.equal(intro.restore({...intro.fresh,version:5,scale:-1},0).scale,0);
// Old readers could already see both practice cards once the example was correct.
const v2={...intro.fresh,version:2,building:true,built:true,example:intro.worked(vertical)};
const migrated=intro.restore({...v2,selected:[0],first:intro.worked(pq)},.55);
assert.equal(migrated.reached,intro.stage.practice);
assert.deepEqual(migrated.selected,[0]);
assert.ok(intro.solved(migrated.first,pq));
assert.equal(migrated.floor,.55);
assert.equal(intro.restore({...v2,example:null},.1).reached,intro.stage.compare);
assert.equal(intro.restore({...intro.fresh,version:2},0).reached,intro.stage.intro);
assert.deepEqual(vectorBasics.practice.map(p=>p.answers),[
  [4-(-1),-9-3,hypot(5,-12),5,-12],[7,-2],[3,-1],
]);
console.log('PASS vector construction, component differences, endpoint, starting point and parallelogram');
const chapter=BOOK_CHAPTERS.find(ch=>ch.slug==='vector-combinations-a');
assert.equal(chapter.curriculumCode,'G-11A-1');
assert.deepEqual(chapter.lessons.map(l=>[l.id,l.title,l.figureCount,l.practice.count]),[
  ['1','向量的意義與坐標表示',8,3],['2','向量的加法與減法',3,2],
  ['scale','向量的係數積',2,3],['3','向量的線性組合',4,3],
]);
assert.equal(chapter.figureCount,17);
for(const [i,l] of chapter.lessons.entries()){
  if(i)assert.equal(lessons[l.code].prior,chapter.lessons[i-1].code);
  assert.equal(lessons[l.code].practice.length,l.practice.count);
}
const {AIDS}=await data('data/aids');
for(const slug of chapter.relatedAidSlugs)assert.equal(AIDS.find(a=>a.slug===slug).curriculumCode,chapter.curriculumCode);
const {points:t,checkArrow}=ops;
assert.deepEqual(intro.plus(t.A,t.B),t.C);
assert.deepEqual(displacement(t.B,t.A),t.D);
assert.deepEqual(displacement(t.P,t.Q),[-4,-3]);
for(const [task,names,answer] of [['sum','OABC','OC'],['difference','OAB','BA'],['transfer','OPQ','PQ']]){
  for(const from of names)for(const to of names)assert.equal(!checkArrow(task,from,to),from+to===answer);
}
assert.deepEqual(ops.operations.practice.map(p=>p.answers),[[[-1,1],[-3,5]],['P','Q']]);
for(const [i,row] of ops.results.entries()){
  const [x,y]=row[ops.answerRows[i]];
  assert.ok(row.some(([a,b])=>a===x&&b!==y),'both components must be checked');
}
for(let mask=0;mask<16;mask++){
  const picked=scale.example.flatMap((_,i)=>mask&(1<<i)?[i]:[]);
  assert.equal(!scale.factorHint(picked),mask===3);
  assert.equal(!scale.reachHint(picked),mask===11);
}
assert.deepEqual(scale.factors.map(i=>2*scale.example[i]-scale.example[i+2]),[0,7]);
assert.equal(scale.exampleDone({...scale.start,doubled:true,signs:[-1,0]}),true);
assert.equal(scale.exampleDone({...scale.start,signs:[-1,1]}),false);
assert.deepEqual(scale.targets,[[6,3],[-10,-5],[-10,-2],[0,0]]);
assert.deepEqual(scale.scaleLesson.practice.map(p=>p.answers),[[1,3],[-2+3*1,3+3*(-2)],[0,1,3]]);
assert.equal(lessons['ⅢA·3-3.1'].prior,'ⅢA·3-1.4');
console.log('PASS vector operations, scalar multiples, reachable points and stable lesson IDs');
assert.deepEqual(combos.decompose(combos.target),[-.5,2]);
assert.deepEqual(combos.decompose(combos.turnTarget),[1,2]);
assert.deepEqual(combos.decompose(combos.exampleTarget),[2,3]);
for(let x=-3;x<=5;x++)for(let y=-2;y<=4;y++){
  const [s,t]=combos.decompose([x,y]);
  assert.deepEqual(combos.splitAt([x,y]),[2*s,0]);
  assert.equal(2*s+t,x);
  assert.equal(2*t,y);
}
for(let a=-2;a<=2;a+=.5)for(let b=-1;b<=2.5;b+=.5){
  assert.equal(!combos.destinationHint([a,b]),a===-.5&&b===2);
}
for(let a=-1;a<=3;a++)for(let b=-2;b<=6;b++){
  assert.equal(!combos.secondHint([a,b]),2*a+b===4&&a!==1);
}
for(const {b,p,answer} of combos.cases){
  assert.equal(answer,det(1,1,...b)!==0?1:det(1,1,...p)!==0?0:2);
}
assert.deepEqual(combos.combinations.practice[0].answers,[1,-2]);
assert.ok(combos.coefficientHint(0,0));
assert.ok(combos.coefficientHint(1,2));
assert.equal(combos.coefficientHint(1,-2),null);
for(let i=0;i<81;i++){
  const judgments=[i%3,Math.floor(i/3)%3,Math.floor(i/9)%3],reason=Math.floor(i/27);
  const trial={...combos.initial,judgments,reason};
  assert.ok(!combos.classified(trial));
  assert.equal(combos.classified({...trial,verified:true}),judgments.join()==='2,0,1'&&reason===1);
}
console.log('PASS linear combinations, direction constraints and numbers of solutions');
const dp=await data('book/volume3/products');
const productLessons=BOOK_CHAPTERS.find(ch=>ch.slug==='dot-products-a').lessons;
assert.deepEqual(productLessons.map(l=>l.id),['1','2','projection','3','5']);
assert.deepEqual(productLessons.map(l=>dp.products[l.code].practice.map(t=>t.answers)),[
  [[8*(-.5),5*8*(-.5)],[-18/6,0,2]],[[-2*3],[135,45]],
  [[dot(2,1,-2,3)/5],[1,2,4,-2]],[[0,2,3],[-6,dot(2,3,-4,-6)]],
  [[2*hypot(5,12),10/13,24/13],[-3]],
]);
for(const length of [1,2,4])for(let a=0;a<=180;a++){
  const t=a*Math.PI/180, A=[length,0],B=[6*Math.cos(t),6*Math.sin(t)];
  const forward=dp.shadowOf(a,false,length),reverse=dp.shadowOf(a,true,length);
  assert.equal(forward.p,dp.shadowOf(a).p);
  assert.equal(forward.product,length*dp.shadowOf(a,false,1).product);
  assert.equal(2*forward.product,dp.shadowOf(a,false,2*length).product);
  assert.ok(Math.abs(2*forward.product-dp.dot(A,B.map(x=>2*x)))<1e-10);
  assert.ok(Math.abs(forward.product-reverse.product)<1e-10);
  for(const [z,from,onto] of [[forward,B,A],[reverse,A,B]]){
    const h=dp.projection(from,onto);
    assert.ok(h.every((n,i)=>Math.abs(n-z.foot[i])<1e-10));
    assert.ok(Math.abs(Math.hypot(...h)-Math.abs(z.p))<1e-10);
    assert.ok(Math.abs(dp.dot(A,B)-z.product)<1e-10);
  }
}
assert.deepEqual([60,90,120].map(a=>[dp.shadowOf(a).p,dp.shadowOf(a,true).p]),[[3,2],[0,0],[-3,-2]]);
assert.equal(dp.projection([1,2],[0,0]),null);
for(const u of [[1,1],[2,2],[-1,-1]])assert.deepEqual(dp.projection([1,3],u),[2,2]);
for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++)for(let c=-3;c<=3;c++)for(let d=-3;d<=3;d++){
  const p=dp.projection([a,b],[c,d]);
  if(p){
    assert.ok(Math.abs(dot(a-p[0],b-p[1],c,d))<1e-9);
    assert.ok(Math.abs(det(...p,c,d))<1e-9);
  }
  const gap=(a*a+b*b)*(c*c+d*d)-dp.dot([a,b],[c,d])**2;
  assert.equal(gap,det(a,b,c,d)**2);
}
// A point must satisfy both the length constraint and the equality condition.
const [cap,wx,wy]=dp.products['ⅢA·3-2.5'].practice[0].answers;
assert.equal(dp.bounds([5,12],2),cap);
assert.ok(Math.abs(hypot(wx,wy)-2)<1e-12);
assert.ok(Math.abs(dp.dot([5,12],[wx,wy])-cap)<1e-12);
assert.deepEqual(dp.arcSamples,[[1,0],[.8,.6],[.6,.8],[0,1]]);
for(const [i,p] of dp.arcSamples.entries()){
  assert.ok(Math.abs(hypot(...p)-1)<1e-12);
  assert.ok(Math.abs(dp.arcValue(p)-[-3,-4.8,-5,-4][i])<1e-12);
}
for(let i=0;i<=90;i++){
  const p=[cos(pi*i/180),sin(pi*i/180)];
  assert.ok(dp.arcValue(p)<=-3+1e-12);
  assert.equal(Math.abs(dp.arcValue(p)+3)<1e-12,i===0);
}
assert.ok(!dp.sameSelection([0,3],[0,2,3]));
assert.ok(!dp.sameSelection([0,1,2,3],[0,2,3]));
assert.ok(dp.sameSelection([3,2,0],[0,2,3]));
console.log('PASS orthogonal decomposition, angles, Cauchy equality and bounds');
checkLessonData(registered.filter(l=>!/^ⅢA·3-[12]\./.test(l.code)),lessons,{
  'ⅢA·1-1.1':[[1.2*100,120/80],6/4,8*.75,9/2],
  'ⅢA·1-1.2':[[-225/180,360-225],135/180,5*180/6,-2*2.5],
  'ⅢA·1-1.3':[[6*1.5,6**2*1.5/2],5**2*2/2,8*12/2,18*2/6**2],
  'ⅢA·1-2.1':[[4*pi/(2*pi),4+1],sin(3*pi/2),sin(5*pi/2),6/2],
  'ⅢA·1-2.2':[[-.6,-.8],cos(-pi),sin(-pi/2),sin(Math.acos(.5)+pi/2)],
  'ⅢA·1-2.3':[[2-3,2+3],4,2/4,(11+3)/2],
  'ⅢA·1-2.4':[[2,2+1],tan(5*pi/4),tan(3*pi/4),3],
  'ⅢA·1-3.1':[[.6*.8,sin(2*Math.asin(.6))],cos(2*pi/3),cos(Math.asin(.4)+pi/2),sin(Math.acos(-.6)+pi/2)],
  'ⅢA·1-3.2':[[1+3*1,tanDiff(3,1)],sin(pi/3)**2,cos(pi/3),tanDiff(1,3)],
  'ⅢA·1-3.3':[[.6**2,1-2*.6**2],2*.5**2-1,2*.8*(-.6),sin(pi/4)**2],
  'ⅢA·1-4.1':[[hypot(-3,4),-3/5],hypot(5,12),-6/hypot(8,-6),Math.abs(-7)],
  'ⅢA·1-4.2':[[10+hypot(6,8),10+6],2-hypot(3,4),5+2*sin(pi/6),4-3*cos(0)],
  'ⅢB·1-1.1':[40/80,70/70,60*.5,72/1.2],
  'ⅢB·1-1.2':[[5/20,360*5/20],360*3/8,2*.5,16*270/360],
  'ⅢB·1-1.3':[[36-4,(36-4)/2],100/4,25-9,(64-16)/4],
  'ⅢB·1-2.1':[[18-15,18+15],20/4,21-3,12*3/4],
  'ⅢB·1-2.2':[[(7+3)/2,(7-3)/2],10*(4-1),4-1.5,(9-1)/2],
  'ⅢB·1-2.3':[[10-3,20-3],12-5,12%8,16/2],
  'ⅢA·2-1.1':[[9**.5,9**1.5],16**.5,8**(2/3),4**(-.5)],
  'ⅢA·2-1.2':[[(1/3)**(-2),(1/3)**0],.5**3,log(5,1),1],
  'ⅢA·2-1.3':[[log(3,27),log(9,27)],log(2,16)-1,log(4,1/8),Math.floor(log(1/3,1/9))+1],
  'ⅢA·2-2.1':[[log(3,27),log(3,1/27)],log(5,125),log(4,2),log(.5,8)],
  'ⅢA·2-2.2':[[48/3,log(2,48)-log(2,3)],log(3,9*3),log(5,25**3),log(2,3/12)],
  'ⅢA·2-2.3':[[log(2,32),log(4,32)],3*log(8,4),log(3,5)*log(5,3),Math.ceil(log(2,10))],
  'ⅢA·2-3.1':[[3**2,log(3,9)],log(2,2**(-4)),3**log(3,7),5**0],
  'ⅢA·2-3.2':[[0-4,1-4],5,7-1,3/2],
  'ⅢA·2-3.3':[[3**2+2,3**2+3],2**3+1,.5**(-3)-1,2**2-1],
  'ⅢB·2-1.1':[[80*1.25,80*1.25**2],50+8*3,200*1.05,90/60],
  'ⅢB·2-1.2':[[5000*.8,5000*.8**2],96*.5**(9/3),600*.9,log(.5,8/64)],
  'ⅢB·2-1.3':[[160/4,Math.ceil(log(.5,25/160))],Math.ceil(log(.5,30/100)),log(.5,10/80),log(.5,10/80)+1],
  'ⅢB·2-2.1':[[10**3,.1*10**3],2*10,500/100,log(10,3000/3)],
  'ⅢB·2-2.2':[[65-35,10**((65-35)/10)],10**1,10**(-1),10*log(10,100)],
  'ⅢB·2-2.3':[[20/5,80*80/20],1000-100,180/60,32*8/2],
  'ⅢA·3-3.1':[[det(1,3,4,2),Math.abs(det(1,3,4,2))],det(3,0,0,4),det(0,4,3,0),6/2],
  'ⅢA·3-3.2':[[dot(3,4,-4,3),det(3,4,-4,3)/2],det(6,0,2,5)/2,hypot(8,6),4*6*sin(pi/6)/2],
  'ⅢB·3-1.1':[[6+8,hypot(-6,8)],8-3,5+5,hypot(-5,-12)],
  'ⅢB·3-1.2':[[6**2+8**2,hypot(6,8)],7+4,7-4,hypot(9,12)],
  'ⅢB·3-1.3':[[-(-6),-8],-5,hypot(3,4),-(7-2)],
  'ⅢB·3-2.1':[[13-8,13/8],21-13,1/(1.5-1),1],
  'ⅢB·3-2.2':[[40-2*2,40*25-36*21],30-6,24/16,50*3**2],
});
