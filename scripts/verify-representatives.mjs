// Start each investigation from the end of the preceding beat in a fresh profile.
// Run verify-chapter3 and verify-beats separately for the complete lesson paths.
import { chromium } from 'playwright-core';
import { existsSync } from 'node:fs';
import assert from 'node:assert/strict';
import { allChapters } from './check-chapter3.mjs';

const site=(process.argv[2]||'http://localhost:5173').replace(/\/$/,'')+'/#/book';
const browser=await chromium.launch({executablePath:[
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
].find(existsSync)});
const cases={
  '1-1.1': [['放大左半',/−1.6175/],['放大右半',/−1.61625/],['放大左半',/1.25 公尺/],['放大右半',/0.625 公尺/],['回到起點',/−1.615/],['放大右半',/−1.6125/]],
  '1-1.3': [['27/99',/第 3 位開始不同。兩位一起/],['27/90',/第 1 位開始不同。.*除盡/],['25/90',/5\/18/]],
  '3-1.5': [[2,/還能再往右/],[4,/錯過|左邊/],[3,/三分之一/]],
  'Ⅱ·2-2.3': [[3,/平方和 6\s/],[1.5,/最小值是 1.5/]],
  'ⅢA·1-2.2': [['π/3',/右半圓/],['2π/3',/下半圓/],['4π/3',/下半圓/],['5π/3',/右半圓/],['2π/3',/找到了/]],
  'ⅣA·3-2.2': [[/甲倉其他/,/排除/],[/甲倉其他/,/留下 0/],[/乙倉藍標/,/另一倉/],[/甲倉藍標/,/12\/19/]],
  '甲上·2-1.1': [['0.5 秒',/3.5/],['0.1 秒',/3.9/],['0.01 秒',/3.99/]],
  '乙下·3-3.1': [[0,/太小/],[1,/太大/],[.25,/6.5 百元/]],
};
const errors=[];
try{
  const widths=process.argv.includes('--quick')?[390]:[1360,768,390,320];
  for(const width of widths){
    const mobile=width<=768;
    const page=await browser.newPage({viewport:{width,height:width===768?1024:860},hasTouch:mobile,
      reducedMotion:width===768?'no-preference':'reduce'});
    page.setDefaultTimeout(15000);
    page.on('pageerror',err=>errors.push(err.message));
    page.on('dialog',dialog=>dialog.accept());
    await page.goto(site);
    let index=0;
    for(const [code,steps] of Object.entries(cases)){
      const ch=allChapters.find(c=>c.lessons.some(l=>l.code===code));
      const lesson=ch.lessons.find(l=>l.code===code);
      const key='visual-aids-book-v1:'+ch.slug+'-'+lesson.id;
      const state=code==='3-1.5'?{step:6}:{prediction:'1',observed:true,investigated:true,reasoned:true,
        ...(code==='1-1.3'?{wholeFractions:true}:{})};
      await page.evaluate(([k,s])=>localStorage.setItem(k,JSON.stringify(s)),[key,state]);
      await page.goto(site+'/'+ch.slug+'/'+lesson.id);
      const card=page.locator('.book-insight');
      const click=async el=>mobile?el.tap():el.click();
      const progress=()=>page.locator('[role=progressbar]').getAttribute('aria-valuenow');
      const storage=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
      const btn=name=>page.getByRole('button',{name}).first();
      await card.waitFor();
      const before=await progress();
      assert.equal(await card.locator('.ri-answer').count(),0,code);
      const interact=async action=>{
        if(typeof action==='number'){
          const input=card.getByRole('slider');
          await input.focus();
          await input.press('Home');
          const times=await input.evaluate((el,a)=>Math.round((a-Number(el.min))/Number(el.step||1)),action);
          for(let i=0;i<times;i++)await input.press('ArrowRight');
          assert.equal(Number(await input.inputValue()),action,code);
        }else await click(card.getByRole('button',{name:action,exact:typeof action==='string'}));
      };
      for(const [action,check] of steps){
        await interact(action);
        assert.match(await card.innerText(),check,code+' '+action);
        assert.equal(await progress(),before);
        assert.ok(await card.evaluate(el=>el.scrollWidth<=el.clientWidth+1),code+' overflow '+width);
      }
      await page.evaluate(()=>document.fonts.ready);
      const result=await card.innerText();
      if(code==='甲上·2-1.1')assert.match(result,/沒有導數/);
      if(code==='乙下·3-3.1')assert.match(result,/1.25x \+ y ≤ 6.5/);
      assert.equal(await page.locator('.katex-error').count(),0,code);
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),code+' page '+width);
      if(process.argv.includes('--shots')){
        await card.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
        await card.screenshot({path:'docs/review-screens/'+width+'-'+index+'.png',animations:'disabled'});
      }
      const saved=await storage();
      assert.ok(Number.isFinite(saved[code==='3-1.5'?'mirrorEdge':'experiment']),code);
      await click(btn('老師全展'));
      await btn('全課已展開').waitFor();
      await card.locator('.ri-answer').waitFor();
      await interact(steps[0][0]);
      await click(btn('全課已展開'));
      await page.locator('[role=progressbar]').waitFor({state:'attached'});
      assert.equal(await card.innerText(),result,code+' teacher');
      await page.reload();
      await card.waitFor();
      assert.equal(await card.innerText(),result,code+' reload');
      assert.deepEqual(await storage(),saved,code+' save');
      await click(page.locator('[title="重新閱讀本課"]'));
      await page.locator('[role=progressbar][aria-valuenow="0"]').waitFor({state:'attached'});
      assert.equal(await card.count(),0);
      assert.equal((await storage())[code==='3-1.5'?'mirrorEdge':'experiment'],undefined);
      console.log('PASS',code,width);
      index++;
    }
    await page.close();
  }
  assert.deepEqual(errors,[]);
}finally{await browser.close();}
