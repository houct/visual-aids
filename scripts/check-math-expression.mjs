import assert from 'node:assert/strict';
import {data} from './check-chapter3.mjs';

const {numericValue,matchesAnswer,fractionFeedback,boundFeedback}=await data('utils/mathExpression');
const fifth=(s,upper=false)=>boundFeedback(numericValue(s),upper?2.3:2.2,5,1,upper);
for(const s of ['2.2','2.20','22/10','2+.2'])assert.equal(fifth(s),null);
assert.equal(fifth('2.3',true),null);
for(const [s,re] of [['22',/不必乘/],['2.1',/往右一格/],['2.3',/往左/],['2.23',/十分位/],['1/0',/算式/]])assert.match(fifth(s),re);
assert.match(fifth('2.4',true),/中間還有刻度/);
assert.match(fifth('2.2',true),/上界/);
assert.equal(boundFeedback(2.45,2.45,6,2,true),null);
for(const value of ['5/11','(5)/(11)','５／１１'])assert.equal(fractionFeedback(value,'5/11','retry'),null);
for(const value of ['45/99','(10)/(22)'])assert.match(fractionFeedback(value,'5/11','retry'),/約分/);
for(const value of ['0.4545454545','45/100','5/0','11/5','(5+0)/(11)','5-:11','5/11+0','50000000000000001/110000000000000000']){
  assert.ok(fractionFeedback(value,'5/11','retry'),value);
}
assert.equal(matchesAnswer('45/99',['5/11']),true);
for(const [input,expected] of [
  ['−3＋7×0.1',-2.3],['(−23)/(10)',-2.3],['−３．１',-3.1],
  ['+2 × (3+4) ÷ 7',2],['2^3^2',512],['2^(-3)',.125],['-2^2',-4],
  ['(-2)^2',4],['√(16/4)',2],['sqrt(.09)',.3],['1 / -2',-.5],
]) assert.equal(numericValue(input),expected,input);
assert.ok(matchesAnswer('0.1 + 0.2',['3/10']));
assert.ok(!matchesAnswer('-1.3',['-2.3']));
for(const invalid of [
  '', '1/0','0/0','1÷(2−2)','(2)/(□)','√(-1)','√','(3+4','2^','2^10000',
  '2+','1 2','1.2.3','(2)3','2x','2²','alert(1)','0^0','1+1;2','1'.repeat(161)
]) assert.equal(numericValue(invalid),null,invalid);
console.log('PASS math expression inputs, precedence and invalid answers');
