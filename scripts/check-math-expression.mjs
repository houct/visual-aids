import assert from 'node:assert/strict';
import {data} from './check-chapter3.mjs';

const {numericValue,matchesAnswer}=await data('utils/mathExpression');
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
