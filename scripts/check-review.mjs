// Whole-book checks. Use --list to print a reading-order worksheet for content review.
import assert from 'node:assert/strict';
import katex from 'katex';
import {lessons, BOOK_CHAPTERS} from './check-progress.mjs';
import {data} from './check-chapter3.mjs';
const {checkpoints}=await data('book/checkpoints');
const {numericValue, matchesAnswer}=await data('utils/mathExpression');
const entries=BOOK_CHAPTERS.flatMap(section=>section.lessons).filter(l=>lessons[l.code]);
assert.equal(entries.length,296);
const volumes=new Map();
const customVector=/^ⅢA·3-(1\.[1-4]|2\.[1-5])$/;
const {reasoning,classificationHint}=await data('book/volume3/combinations');
// Count the two single-choice questions that remain in the bespoke lessons.
// Constructions and multi-select tasks have no single correct option index.
const vectorChoices={
  probe:[null,['右上','正下','左上'],lessons['ⅢA·3-1.4'].practice[1].answers[0]],
  transfer:[null,reasoning,reasoning.findIndex((_,reason)=>!classificationHint({
    reason,judgments:lessons['ⅢA·3-1.4'].practice[2].answers,
  }))],
};
assert.equal(vectorChoices.transfer[2],1);
let fields=0;
for(const {code,title} of entries){
  const volume=code.includes('·')?code.split('·')[0]:'Ⅰ';
  if(!volumes.has(volume))volumes.set(volume,[]);
  volumes.get(volume).push(code);
  const d=lessons[code];
  // The custom vector lessons use constructions and multi-part checks, verified in check-volume3.
  if(customVector.test(code)){
    assert.equal(d.practice.length,entries.find(l=>l.code===code).practice.count);
    if(process.argv.includes('--list'))console.log([code,title,d.prior,'作圖與分項檢核'].join('\t'));
    continue;
  }
  for(const part of ['predict','probe','transfer']){
    const [question,choices,key,,,hints]=d[part];
    assert.ok(question.trim()&&Number.isInteger(key)&&choices[key],code+' '+part);
    assert.equal(new Set(choices.map(c=>c.trim())).size,choices.length,code);
    if(hints)assert.equal(hints.length,choices.length,code);
  }
  for(const ex of [d.example,...d.practice]){
    for(const blank of [ex[1],ex[3],ex[4]].filter(Boolean)){
      const n=blank[1];
      if(typeof n!=='number') continue;
      fields++;
      assert.ok(matchesAnswer('('+n+')×2÷2',[String(n)]),code+' '+ex[0]);
      assert.ok(!matchesAnswer(String(n+1),[String(n)]),code);
    }
  }
  if(process.argv.includes('--list'))console.log([code,title,d.prior,d.predict[0],d.task,d.check?.[1]??'見 Lab',d.transfer[0],d.transfer[1][d.transfer[2]],d.rubric].join('\t'));
}
assert.equal(volumes.size,10);
for(const part of ['probe','transfer']){
  let last=-1,run=0,max=0;
  const totals={};
  for(const [name,volume] of volumes){
    const groups={};
    for(const code of volume){
      if(customVector.test(code)&&code!=='ⅢA·3-1.4'){last=-1;run=0;continue;}
      const [,choices,key]=code==='ⅢA·3-1.4'?vectorChoices[part]:lessons[code][part];
      const n=choices.length;
      (groups[n]??=Array(n).fill(0))[key]++;
      (totals[n]??=Array(n).fill(0))[key]++;
      run=key===last?run+1:1; last=key; max=Math.max(run,max);
      assert.ok(run<=3,part+' repeated key at '+code);
    }
    for(const bins of Object.values(groups))assert.ok(Math.max(...bins)-Math.min(...bins)<=1,name+' '+part+' '+bins);
  }
  console.log('PASS',part,totals,'longest run',max);
}
const expected={
  '1-4.1':3+1,'2-2.3':2*10**(60/10)/10,'3-4.6':(8-3)**2+5**2-3**2,'4-4.4':1.3+5/10,
  'Ⅱ·1-3.6':8**2+3*8,'Ⅱ·2-2.3':4+1.5*(100-2),'Ⅱ·3-4.3':3/5*2/4,'Ⅱ·4-3.3':3*6*4*.5/2,
  'ⅢA·1-4.2':7+3,'ⅢA·2-3.3':2**2+1,'ⅢA·3-3.2':4*3*2**2/2,
  'ⅢB·1-2.3':(80-20)/2,'ⅢB·2-2.3':10**3-10**2,'ⅢB·3-2.2':100*2/40,
  'ⅣA·1-3.2':4+2*0,'ⅣA·2-2.3':Math.abs(1*4-2*2),'ⅣA·3-2.2':.8*10+.2*90,'ⅣA·4-3.3':2*2,
  'ⅣB·1-3.2':0-0,'ⅣB·2-2.3':120-(120-120),
  '甲上·1-4.4':1/2**4,'甲上·2-4.3':3*(12-2*3)**2,'甲上·3-4.2':(3*1.5**2-1.5**3/3)/18,
  '甲下·1-4.3':10*9/2+10+1,'甲下·2-4.3':-(2**2),'甲下·3-4.2':(13**2-15**2)/28,
  '乙上·1-4.2':.5/(1-.5),'乙上·2-4.3':(45-10)/2,'乙上·3-4.2':6*(40+4*6),
  '乙下·1-4.2':10*9/2+10+1,'乙下·2-3.3':-10/-2,'乙下·3-3.3':11/3,
};
assert.deepEqual(Object.keys(checkpoints).sort(),Object.keys(expected).sort());
for(const [code,[,prompt,n,hint,solution,fraction]] of Object.entries(checkpoints)){
  assert.ok(lessons[code]&&prompt&&hint&&solution,code);
  assert.equal(n,expected[code],code);
  assert.equal(numericValue(fraction??String(n)),n);
  for(const [,math] of solution.matchAll(/\$([^$]+)\$/g))katex.renderToString(math,{throwOnError:true});
}
assert.equal(lessons['乙上·2-4.1'].predict[2],2);
assert.equal(lessons['2-1.4'].example[1][1],2.67);
assert.doesNotMatch(lessons['ⅣA·3-2.2'].check[1],/20|二十/);
console.log('PASS',fields,'equivalent numerical expressions and',Object.keys(checkpoints).length,'chapter calculations');
