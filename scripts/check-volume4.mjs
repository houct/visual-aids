import assert from 'node:assert/strict';
import { access } from 'node:fs/promises';
import { allChapters, data } from './check-chapter3.mjs';
import { checkLessonData } from './check-lesson-data.mjs';

export const BOOK_CHAPTERS=allChapters.filter(ch=>ch.code.startsWith('Ⅳ'));
export const lessons={};
for(const name of ['coordinates','spatialDot','cross','planes','spaceLines','chance','elimination','matrices','linear','globe','conics','tables','transitions']){
  Object.assign(lessons,(await data('book/volume4/'+name))[name]);
}
const registered=BOOK_CHAPTERS.flatMap(ch=>ch.lessons);
assert.deepEqual(registered.map(l=>l.code).sort(),Object.keys(lessons).sort());
assert.equal(registered.length,36);
const { CURRICULUM }=await data('data/curriculum');
for(const [grade,track,structure] of [
  ['11A','A',[[3,2,2],[2,3],[2,2],[2,3,3]]],
  ['11B','B',[[2,2,2],[3,3]]],
]){
  const chapters=CURRICULUM[grade].filter(ch=>!['三角函數','指數與對數函數','平面向量','平面向量與比例'].includes(ch.name));
  assert.equal(chapters.length,structure.length);
  chapters.forEach((chapter,i)=>{
    const sections=BOOK_CHAPTERS.filter(s=>s.grade===grade&&s.unit===chapter.name);
    assert.deepEqual(sections.map(s=>s.lessons.length),structure[i],chapter.name);
    assert.equal(sections.length,chapter.subUnits.length);
    sections.forEach((s,j)=>{
      assert.equal(s.code,'Ⅳ'+track+'·'+(i+1)+'-'+(j+1));
      assert.equal(s.subUnit,chapter.subUnits[j].name);
      assert.equal(s.curriculumCode,chapter.subUnits[j].curriculumCode);
      assert.ok(s.slug.endsWith('-'+track.toLowerCase()));
      assert.equal(s.status,'live');
      s.lessons.forEach((l,k)=>{
        assert.equal(l.code,s.code+'.'+(k+1));
        assert.equal(l.id,String(k+1));
        assert.ok(l.summary.trim()&&l.title.trim()&&l.status==='live');
      });
    });
  });
}
for(const {code} of registered){
  const prior=lessons[code].prior;
  if(/^[ⅢⅣ]/.test(prior))assert.equal(prior[1],code[1],code+' prior');
}
await access(new URL('../public/aids/spherical-coordinates-lat-lon/index.html',import.meta.url));
const {cos,PI:pi,hypot}=Math;
const dot=([a,b,c],[x,y,z])=>a*x+b*y+c*z;
const next=a=>.75*a+.5*(120-a);
checkLessonData(registered,lessons,{
  'ⅣA·1-1.1':[[9-3,hypot(2,3,6)],8,hypot(2,6,3),(-4+10)/2],
  'ⅣA·1-1.2':[[7-2,2],9-3,0,1],
  'ⅣA·1-1.3':[[180-135,45],180-150,90,Math.min(80,100)],
  'ⅣA·1-2.1':[[dot([1,2,2],[2,1,-2]),90],dot([1,2,3],[3,2,1]),hypot(2,1,2)**2,-1-2],
  'ⅣA·1-2.2':[[6/2,hypot(3,4)],hypot(3,4),(4+2)/2,(4*2+2*2)/8],
  'ⅣA·1-3.1':[[3*4,3*4/2],-4*3,0-1,0],
  'ⅣA·1-3.2':[[2*3*5,30/6],8*3,42/6,0],
  'ⅣA·2-1.1':[[dot([2,1,1],[1,2,3]),7],6/3,-1,8-1-2],
  'ⅣA·2-1.2':[[3+12-5,10/hypot(3,4)],7,15/5,8/2-1],
  'ⅣA·2-2.1':[[(7-1)/2,1+3],1-2,2,1+2*5],
  'ⅣA·2-2.2':[[6/2,2*3],5-2,90,4/hypot(3,4)],
  'ⅣA·2-2.3':[[2*3,24/6],hypot(3,4),Math.abs(-2),30/5],
  'ⅣA·3-1.1':[[8/40,8/16],2/5,.5*.3,.12/.4],
  'ⅣA·3-1.2':[[.5**2,1-.5**2],.2*.5,0,3/5*2/4],
  'ⅣA·3-2.1':[[.8*.5,.8*.5+.2*.25],1-.7,.6*.2,(.2+.8)/2],
  'ⅣA·3-2.2':[[50*.8+50*.2,40/50],6/20,.15/.25,.2*.5/.5],
  'ⅣA·4-1.1':[[17-14,7-3],3,9-4,(5+3)/2],
  'ⅣA·4-1.2':[[12-10,5-2],0,3-2,1],
  'ⅣA·4-2.1':[[2*5,10-3],3*4,5,-4*(-2)],
  'ⅣA·4-2.2':[[3*4,3*4+2*7],4,3+2*5,2*4-8],
  'ⅣA·4-2.3':[[2-1,2/(2-1)],1/4,6-2*3,1],
  'ⅣA·4-3.1':[[2+2*3,3],3*2,4-3,9*2],
  'ⅣA·4-3.2':[[2,3],1,-5,hypot(3,4)],
  'ⅣA·4-3.3':[[-3,2*1],-2*3,1/4,12/2],
  'ⅣB·1-1.1':[[20*cos(pi/3),10],12,-10*.5,0],
  'ⅣB·1-1.2':[[12*cos(pi/3),6*120/180],8/2,90-40,9/3],
  'ⅣB·1-2.1':[[2/8,6*2/8],12/3,8/4,5*2],
  'ⅣB·1-2.2':[[2+3,hypot(5,12)],6/2,4**2+2**2,6*9],
  'ⅣB·1-3.1':[[8*6/12,4**2],4*2,3**2,6/2],
  'ⅣB·1-3.2':[[6/3,2],4/4,1,1],
  'ⅣB·2-1.1':[[12/60,12/24],9/30,25-8,5/20],
  'ⅣB·2-1.2':[[3/12,5/20],30/40,.4*30,.5*80],
  'ⅣB·2-1.3':[[50*.2+50*.3,10/25],80*.1,4/10,6/30],
  'ⅣB·2-2.1':[[3*100,3*100+2*200],4*80,2*100+150,3],
  'ⅣB·2-2.2':[[80*.75,80*.75+20*.5],40/4,30/2,1-.2],
  'ⅣB·2-2.3':[[next(40),next(next(40))],80/4,20/.5,16/4],
});
