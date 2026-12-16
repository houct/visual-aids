import assert from 'node:assert/strict';
import { checkLessonData } from './check-lesson-data.mjs';
import { allChapters, data } from './check-chapter3.mjs';
export const BOOK_CHAPTERS=allChapters.filter(ch=>ch.grade==='12甲');
export const lessons={};
for(const name of ['pilots','limits','derivatives','integrals','chance','complex','conics']){
  const group=(await data('book/electiveA/'+name))[name];
  for(const code of Object.keys(group))assert.ok(!lessons[code],code+' duplicate lesson');
  Object.assign(lessons,group);
}

const registered=BOOK_CHAPTERS.flatMap(ch=>ch.lessons);
const units=(await data('data/curriculum')).CURRICULUM['12甲'];
const {AIDS}=await data('data/aids');
assert.equal(units.length,6);
assert.equal(BOOK_CHAPTERS.length,24);
assert.equal(registered.length,66);
assert.equal(new Set(allChapters.map(s=>s.slug)).size,allChapters.length);
assert.deepEqual(registered.map(l=>l.code).sort(),Object.keys(lessons).sort());
for(const [i,chapter] of units.entries()){
  const sections=BOOK_CHAPTERS.filter(s=>s.unit===chapter.name);
  assert.equal(sections.length,4);
  assert.equal(chapter.subUnits.length,4);
  assert.equal(sections.flatMap(s=>s.lessons).length,[13,12,11,10,10,10][i]);
  sections.forEach((s,j)=>{
    const prefix=(i<3?'甲上·':'甲下·')+(i%3+1)+'-'+(j+1);
    assert.equal(s.code,prefix);
    assert.equal(s.subUnit,chapter.subUnits[j].name);
    assert.equal(s.curriculumCode,chapter.subUnits[j].curriculumCode);
    assert.equal(s.status,'live');
    s.lessons.forEach((l,k)=>{
      assert.equal(l.code,prefix+'.'+(k+1));
      assert.equal(l.status,'live');
      for(const slug of l.relatedAidSlugs){
        const a=AIDS.find(a=>a.slug===slug);
        assert.deepEqual([a.volume,a.unit,a.subUnit,a.curriculumCode],['elec-a',s.unit,s.subUnit,s.curriculumCode]);
      }
    });
  });
}
for(const [code,lesson] of Object.entries(lessons)){
  for(const value of [...lesson.predict[1],lesson.predict[3],lesson.task,lesson.check[1],...lesson.examplePath,...lesson.transferPath]){
    assert.doesNotMatch(value,/\$|\[\[|MISSING/,code+' plain text');
  }
  assert.notEqual(lesson.prior,code);
  assert.equal(new Set([lesson.example,...lesson.practice].map(p=>p[0])).size,4,code);
}
assert.equal(registered.flatMap(l=>l.relatedAidSlugs).length,4);
// Independent answer keys in reading order. Rows contain the worked example and all three variants.
const keys=[
  [8,100,12,25].map(n=>n+1),[6/2,9/3,1/4,8/2],[7,0,4,-2],
  [4,8,2,10].map(p=>p*1.5**2),[3/.5,6/1.5,3/.75,5],[[1,3],[2,3],[3,11],[2,11]],
  [11,5,1,7],[4,2,-.5,0],[-5,-4,2,6],
  [7,5,1,-4],[3,1,4,.5].map(x=>2*x),[3,-2,0,5],[8/8,2/8,4/16,1/16],
  [[6,9],[2,2],[8,19],[1,5.25]],[2,3,0,-1].map(k=>[-k,k]),[12,-4,0,-8],
  [14,0,6,2],[[4,2],[2,2],[3,1],[4,4]].map(([u,v])=>[2*v+u,(2*v-u)/v**2]),[6,12,9,0],
  [[3,1],[1,-2],[4,0],[2,5]],[2,-1,0,.5].map(x=>6*x),[9+.6,25-1,4+1,1+.4],
  [1.5,2.25,3,-2],[[3,0],[3,0],[5,2],[2,0]],[6,12,18,24].map(s=>[s/6,s/6*(2*s/3)**2]),
  [2*(1+3),1+2,1+2+3+4,2*(1+3+5)],[4,8,3,9].map(k=>[k,3*k]),[4,8,10,5].map(n=>1/n),
  [[-2,1],[-3,2],[-5,1],[-2,3]].map(([u,v])=>[u+2*v,-u+2*v]),[7-4,6-8,12-12,5-2],
  [2,1,3,0].map(t=>[2*t+1,t*t+t]),[4,2.5,5,10],[3,6,9,1.5].map(x=>x*x/3),
  [2,4,3,1].map(r=>r*r/2),[3,6,1.5,9].map(r=>r**3/3),[1.5,3,0,.75].map(h=>[h*(6-h),h*h*(3-h/3)]),
  [3,5,6,2].map(n=>2*n-1),[1,-2,0,.5],[4,3,2,5].map(s=>[s*s,s]),[2,4,6,1].map(a=>[a,a*a/2]),
  [1/4,2/5,4/8,8/10],[10,20,7,1],[16,36,64,100].map(n=>[n/2,Math.sqrt(n)/2]),
  [.5**3,.5**3,.8**2,1-.6**2],[4,2,5,10].map(n=>[n,n*(n-1)]),[6,8,5,7].map(n=>n+1),
  [[3,4],[2,5],[1,3],[4,6]],[[1,-2],[3,-1],[2,-3],[3,-4]],
  [4,5,7,10].map(n=>[n,3]),[[3,2],[1,4],[2,5],[4,1]].map(([x,y])=>[-2*x,x*x+y*y]),
  [5,13,10,25],[2,1,3,5].map(a=>[2*a*a,135]),[[-6,2],[-8,4],[-2,6],[-4,10]],
  [30,60,150,100].map(d=>[8,(d*3)%360]),[[2,120],[3,90],[2,60],[2,72]],[4,9,1,16].map(v=>[v,2*v]),
  [2,4,6,-2].map(x=>[x*x/4,1+x*x/4]),[-3,4,2,-1].map(p=>[p,-p]),[[4,0],[2,4],[4,-2],[2,6]],
  [[5,4],[5,3],[13,12],[10,6]],[3,4,12,8].map(c=>[c,c-2]),[[3,12],[4,3],[5,27],[2,3]],
  [12,24,20,24].map(d=>[d,d/2]),[[16,9],[64,36],[25,144],[144,81]].map(([a,b])=>[Math.sqrt(a+b),b/a]),
  [4,2,3,1].map(m=>[1+m,2-2*m]),[[13,15],[15,13],[8.75,8.75],[25,25]].map(([a,b])=>{
    const x=(a*a-b*b)/28;
    return [x,Math.sqrt(a*a-(x+7)**2)];
  }),
];
assert.equal(keys.length,registered.length);
checkLessonData(registered,lessons,Object.fromEntries(registered.map(({code},j)=>[code,keys[j]])));
