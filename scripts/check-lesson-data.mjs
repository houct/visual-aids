import assert from 'node:assert/strict';
import katex from 'katex';
import { allChapters, data } from './check-chapter3.mjs';

const { GLOSSARY }=await data('data/glossary');
const { AIDS }=await data('data/aids');
const codes=allChapters.flatMap(ch=>ch.lessons.map(l=>l.code));

export function checkLessonData(registered, lessons, expected) {
  let blanks=0,formulae=0;
  for(const meta of registered){
    const key=meta.code,l=lessons[key];
    assert.ok(key==='1-1.1'||codes.includes(l.prior),key+' prior '+l.prior);
    for(const slug of meta.relatedAidSlugs)assert.ok(AIDS.some(a=>a.slug===slug),slug);
    for(const [_,choices,i] of [l.predict,l.probe,l.transfer]){
      assert.ok(choices[i] && choices.length===new Set(choices).size);
    }
    for(const [min,max,init,demo,goal,step=1] of [l.motion.slice(1),[...l.variation.slice(2,5),l.variation[4],l.check[0],l.variation[5]]]){
      assert.notEqual(demo,goal,key);
      for(const n of [init,demo,goal]){
        const ticks=(n-min)/step;
        assert.ok(n>=min && n<=max && Math.abs(ticks-Math.round(ticks))<1e-8,key);
      }
    }
    assert.equal(l.practice.length,3);
    [l.example,...l.practice].forEach((ex,i)=>{
      const nums=[ex[1],ex[3],ex[4]].filter(Boolean).map(b=>b[1]);
      const answers=[expected[key][i]].flat();
      assert.equal(nums.length,answers.length,key);
      nums.forEach((n,j)=>{
        if(typeof n==='object'){
          assert.deepEqual(n,answers[j],key+' '+ex[0]);
          return;
        }
        if(typeof n==='string'){
          assert.match(n,/^\d+\/[1-9]\d*$/);
          const [a,b]=n.split('/').map(Number);
          const gcd=(x,y)=>y?gcd(y,x%y):x;
          assert.equal(gcd(a,b),1);
          n=a/b;
        }
        assert.ok(Math.abs(n-answers[j])<1e-9,key+' '+ex[0]);
      });
      blanks+=nums.length;
    });
    for(const text of Object.values(l).flat(5).filter(s=>typeof s==='string')){
      assert.equal(text.split('$').length%2,1,key+' '+text);
      for(const [,m] of text.matchAll(/\$([^$]+)\$/g)){katex.renderToString(m,{throwOnError:true}); formulae++;}
      for(const [,t] of text.matchAll(/\[\[(.*?)\]\]/g))assert.ok(GLOSSARY[t],t);
    }
  }
  console.log('PASS',registered.length,'lessons,',blanks,'answers,',formulae,'KaTeX expressions');
}
