// Independent arithmetic checks for the authored question bank. Run with Node 20+.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';
import katex from 'katex';

export async function data(file) {
  const src = await readFile(new URL('../src/'+file+'.ts',import.meta.url),'utf8');
  const { outputText } = ts.transpileModule(src,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}});
  return import('data:text/javascript;base64,'+Buffer.from(outputText).toString('base64'));
}
export const { BOOK_CHAPTERS: allChapters } = await data('data/books');
export const BOOK_CHAPTERS = allChapters.filter(ch=>ch.code.startsWith('3-'));
const { GLOSSARY } = await data('data/glossary');
export const lessons = {};
for(const key of ['linear','circles','relations']){
  Object.assign(lessons,(await data('book/chapter3/'+key))[key]);
}
const registered = BOOK_CHAPTERS.slice(1).flatMap(ch=>ch.lessons.map(l=>l.code));
assert.deepEqual(registered,Object.keys(lessons));
const range=(low,high)=>Array.from({length:high-low+1},(_,i)=>i+low);
const integers=range(-30,30);
const first=(predicate)=>integers.find(predicate);
const last=(predicate)=>integers.filter(predicate).at(-1);
const sq=x=>x*x;
const chord=(r,d)=>2*Math.sqrt(sq(r)-sq(d));
const lineDist=(a,b,c,h,k)=>Math.abs(a*h+b*k-c)/Math.hypot(a,b);
function orders(m,a,b){
  const entries = range(0,m).flatMap(x=>range(0,m).filter(y=>2*x+y<=m&&x+2*y<=m).map(y=>[x,y,a*x+b*y]));
  const best=Math.max(...entries.map(e=>e[2]));
  return [best, entries.filter(e=>e[2]===best).length];
}
const opt=(points,a,b,extreme=Math.max)=>extreme(...points.map(([x,y])=>a*x+b*y));
const extrema=(s,r,line=false)=>[line?Math.max(0,s-r):Math.abs(s-r),s+r];
const tangents=(a,b,h,k,r)=>[-1,1].map(s=>a*h+b*k+s*r*Math.hypot(a,b));
const intersections=(d,r)=>d>r?0:d===r?1:2;
const check={
  '3-2.1': [[first(y=>-2*y<6)],[last(y=>2+2*y<=8)],[first(y=>4-3*y<7)],[last(x=>-2*x>=5)]],
  '3-2.2': [[8-5,2*5-8],[11-7,2*7-11],[10-8,16-10],[last(x=>x<=7&&2*x<=10)]],
  '3-2.3': [[opt([[0,0],[6,0],[0,3]],1,3)],[opt([[0,0],[8,0],[0,4]],3,1)],
    [opt([[0,0],[3,0],[0,6]],1,-2,Math.min)],[opt([[0,0],[5,0],[0,5]],2,2)]],
  '3-2.4': [[last(y=>4+y<=5&&2+2*y<=5),orders(5,40,30)[0]],[orders(4,3,2)[0]],[orders(6,3,2)[0]],[orders(5,2,3)[0]]],
  '3-3.1': [[Math.hypot(3,4),sq(3)+sq(4)],[-4,Math.sqrt(36)],[sq(-3)+sq(-4)],[-1+4,2]],
  '3-3.2': [[sq(3)+sq(-2)-4,Math.sqrt(9)],[sq(-4)+sq(1)-1],[-8/4,Math.sqrt(4+9-4)],[sq(-3)+sq(4)]],
  '3-3.3': [[(-2+4)/2,(sq(6)+sq(4))/4],[(sq(6)+sq(8))/4],[(-4+2)/2,6/2],[(sq(4)+sq(2))/4]],
  '3-3.4': [[4/2,6/2],[Math.hypot(4,3)],[(16-4)/4],[(1+5)/2,sq(2)+sq(3)]],
  '3-4.1': [[lineDist(3,4,21,1,2),intersections(2,3)],[intersections(4,4)],[intersections(3,2)],[lineDist(4,-3,2,3,0),intersections(2,5)]],
  '3-4.2': [[chord(10,6)/2,chord(10,6)],[chord(13,5)],[Math.sqrt(100-sq(12/2))],[lineDist(3,4,20,0,0),chord(5,4)]],
  '3-4.3': [[3*4+4*3],[sq(-3)+sq(4)],[2-3],[3*2-4*(-2)]],
  '3-4.4': [tangents(3,4,1,2,2),[tangents(4,-3,0,0,3)[1]],tangents(0,1,-2,4,5),tangents(3,-4,2,-1,1)],
  '3-4.5': [[Math.sqrt(169-25)],[Math.sqrt(289-64)],[Math.hypot(12,5)],[Math.hypot(3,4),Math.sqrt(25-9)]],
  '3-4.6': [extrema(lineDist(3,4,36,1,2),3,true),extrema(2,6),extrema(3,4,true),extrema(7,2,true)],
};
let formulae=0, blanks=0;
for(const [key,lesson] of Object.entries(lessons)){
  const {example,practice,predict,probe,transfer,motion}=lesson;
  assert.equal(practice.length,3);
  for (const [,choices,index] of [predict,probe,transfer]){
    assert.ok(choices[index] && choices.length===new Set(choices).size);
  }
  assert.ok(motion.slice(3,6).every(v=>v>=motion[1]&&v<=motion[2]));
  const numbers=[example,...practice].map(ex=>[ex[1][1],...(ex[3]?[ex[3][1]]:[])]);
  assert.deepEqual(numbers,check[key],key);
  blanks+=numbers.flat().length;
  const strings=Object.values(lesson).flat(Infinity).filter(e=>typeof e==='string');
  for(const value of strings) {
    assert.equal(value.split('$').length%2,1,value);
    for(const [,math] of value.matchAll(/\$([^$]+)\$/g)) {
      katex.renderToString(math,{throwOnError:true});formulae++;
    }
    for (const [,term] of value.matchAll(/\[\[(.*?)\]\]/g)) assert.ok(GLOSSARY[term],term);
  }
}
assert.deepEqual(orders(7,30,20),[110,1]);
assert.deepEqual(orders(7,20,20),[80,3]);
assert.equal(lineDist(-7,24,75,0,0),3);
assert.equal(-7*3+24*4,75);
for(const t of range(0,360)){
  const x=5*Math.cos(Math.PI*t/180),y=5*Math.sin(Math.PI*t/180);
  if(x<=3) assert.ok(sq(x-8)+sq(y)>=41-1e-8);
}
for (const y of [-4,4]) assert.equal(sq(3-8)+sq(y),41);
console.log('PASS',registered.length,'lessons,',blanks,'numeric answers,',formulae,'KaTeX expressions and selected boundary checks.');
