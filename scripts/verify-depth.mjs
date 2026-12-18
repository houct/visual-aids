// From a built checkout: node scripts/verify-depth.mjs 1 [2 ...]
// Optional existing server: SITE=http://127.0.0.1:5204. No data is written to a real profile.
import {preview} from 'vite';
import {chromium} from 'playwright-core';
import {existsSync, readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {lessons,BOOK_CHAPTERS} from './check-progress.mjs';
const focusOnly=process.argv.includes('--focus-only');
const target=process.argv.slice(2).filter(arg=>arg!=='--focus-only').map(Number);
const workbook=readFileSync(new URL('../BOOK_PHASE3_AUDIT.md',import.meta.url),'utf8');
const rows=[...workbook.matchAll(/^\| (\S+) \| .+? \| ([ABCD]) \| (.+?) \| /gm)];
const entries=BOOK_CHAPTERS.flatMap(ch=>ch.lessons.map(l=>({code:l.code,key:ch.slug+'-'+l.id,path:ch.slug+'/'+l.id})));
assert.equal(entries.length,301);
assert.deepEqual(rows.map(r=>r[1]),entries.map(l=>l.code));
const chapters=[...new Set(entries.map(l=>l.code.split('-')[0]))];
assert.equal(chapters.length,32);
assert.ok(target.length&&target.every(n=>chapters[n-1]));
// Expected successful positions and a check on the corresponding explanation.
// These are independent of scene.goal. Buttons are indexed from zero.
const orders=limit=>Array.from({length:(limit+1)**2},(_,i)=>[i%(limit+1),Math.floor(i/(limit+1))])
  .filter(([x,y])=>2*x+y<=limit&&x+2*y<=limit);
const best=(pairs,a,b)=>Math.max(...pairs.map(([x,y])=>a*x+b*y));
const targetBatches=best(orders(10),1,1);
assert.deepEqual(orders(10).filter(([x,y])=>x+y===targetBatches),[[4,2],[3,3],[2,4]]);
const expected={
  '1-3.5':[2+2,'分母變成 0'],
  '2-1.5':[(100-80)*100/80,'互為倒數'],
  '3-2.4':[[[3,3],[3,2],[2,3]].findIndex(([x,y])=>30*x+20*y===best(orders(8),30,20)),'可行且利潤最高'],
  '4-4.3':[1,'偶數次方'],
  'Ⅱ·1-2.3':[2,'前四項'],
  'Ⅱ·2-1.2':[1,'平均仍是 5'],
  'Ⅱ·3-4.1':[14-4,'各有三格'],
  'Ⅱ·4-3.1':[4,'相切'],
  'ⅢA·1-4.2':[0,'振幅才是 7'],
  'ⅢA·2-1.1':[[6,12,24,25.5].indexOf(Math.sqrt(3*48)),'都乘 4'],
  'ⅢA·3-1.4':[1,'只能在縱軸上'],
  'ⅢB·1-2.3':[0,'降到最低點'],
  'ⅢB·2-2.3':[1,'翻倍'],
  'ⅢB·3-1.2':[180,'等長反向'],
  'ⅣA·1-1.2':[0,'才真的相交'],
  'ⅣA·2-2.2':[2,'所有實數'],
  'ⅣA·3-1.2':[2,'十六分之一'],
  'ⅣA·4-3.2':[1,'矩陣乘積右邊'],
  'ⅣB·1-2.2':[[2,4,5].findIndex(k=>k*k+(11-k)**2===61),'61'],
  'ⅣB·2-2.3':[120*2/3,'各移動 20'],
  '甲上·1-4.1':[3,'連續'],
  '甲上·2-4.1':[[2,3,4],'兩處導數都不為零'],
  '甲上·3-2.1':[3,'速率'],
  '甲下·1-2.2':[2,'變異數達到 1'],
  '甲下·2-4.2':[3,'420°'],
  '甲下·3-4.2':[2,'中垂線'],
  '乙上·1-2.1':[1,'右段實心'],
  '乙上·2-3.3':[1,'由升轉降'],
  '乙上·3-3.2':[(1+2+6)/3,'多出 3 公升'],
  '乙下·1-4.1':[1,'右尾'],
  '乙下·2-2.1':[3,'實部是 0'],
  '乙下·3-3.3':[targetBatches,'三種'],
};
assert.deepEqual(Object.keys(expected),rows.filter(row=>row[2]==='D').map(row=>row[1]));
const server=process.env.SITE?null:await preview({preview:{host:'127.0.0.1',port:4197,strictPort:true}});
const site=(process.env.SITE||server.resolvedUrls.local[0]).replace(/\/$/,'')+'/#/book';
const browser=await chromium.launch({executablePath:['C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(existsSync)});
try{
  const errors=[];
  for(const width of [1360,390]){
    const page=await browser.newPage({viewport:{width,height:880},hasTouch:width===390,reducedMotion:'reduce'});
    page.setDefaultTimeout(9000);
    page.on('pageerror',e=>errors.push(e.message));
    page.on('dialog',d=>d.accept());
    await page.goto(site);
    const button=name=>page.getByRole('button',{name}).first();
    const progress=()=>page.locator('[role=progressbar]').getAttribute('aria-valuenow');
    const inspect=async code=>{
      assert.equal(await page.locator('.katex-error').count(),0,code);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false,code+' page overflow');
      assert.deepEqual(errors,[],code);
    };
    for(const num of target){
      const list=entries.filter(l=>l.code.split('-')[0]===chapters[num-1]);
      const focus=rows.filter(r=>r[1].split('-')[0]===chapters[num-1]&&r[2]==='D');
      assert.equal(focus.length,1);
      for(const {code,key,path} of list){
        const core=code===focus[0][1];
        if(focusOnly&&!core)continue;
        const lesson=lessons[code];
        const storage='visual-aids-book-v1:'+key;
        const state=lesson?{prediction:'1',observed:true,investigated:true,reasoned:true,applying:true,worked:1,
          attempts:[3,0,0],evidence:true,wholeFractions:true,pairedBounds:true,pairedSolutions:true,fullIntervals:true}:{};
        await page.evaluate(([k,v])=>localStorage.setItem(k,JSON.stringify(v)),[storage,state]);
        await page.goto(site+'/'+path);
        await page.locator('article h1').waitFor();
        if(!lesson||/^ⅢA·3-(1\.[123]|2\.[1-5])$/.test(code)){
          await button('老師全展').click();
          await page.locator('[data-practice]').last().waitFor();
          await inspect(code);
          await button('全課已展開').click();
          continue;
        }
        const combinations=code==='ⅢA·3-1.4';
        const answers=page.locator(combinations?'#transfer select':'#transfer .c3-choice');
        await answers.first().waitFor();
        const before=await progress();
        if(core){
          const scene=page.locator('[data-depth]');
          if(code==='ⅢA·1-4.2'){
            await scene.waitFor({state:'attached'});
            assert.equal(await scene.isVisible(),false);
            await page.locator('details:has([data-depth]) summary').click();
          }
          await scene.waitFor();
          assert.equal(await scene.getAttribute('data-depth'),code);
          const status=scene.locator('.depth-result');
          assert.equal((await status.innerText()).trim(),'');
          const buttons=scene.locator('button'), slider=scene.locator('input');
          const steps=Number(await scene.locator('.depth-options[data-steps]').count()
            ?await scene.locator('[data-steps]').getAttribute('data-steps'):0);
          let position=0;
          const trial=async n=>{
            if(steps){
              while(position!==n){
                await buttons.nth(position<n?1:0).click();
                position+=position<n?1:-1;
              }
            }else if(await slider.count()){
              await slider.evaluate((el,n)=>{
                Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(el,String(n));
                el.dispatchEvent(new Event('input',{bubbles:true}));
              },n);
            } else if(width===390)await buttons.nth(n).tap();
            else await buttons.nth(n).click();
          };
          let values=await buttons.evaluateAll(a=>a.map((_,i)=>i));
          if(steps)values=[...Array.from({length:steps},(_,i)=>i+1),0];
          if(!values.length){
            const [a,b,s,v]=await slider.evaluate(el=>[+el.min,+el.max,+el.step,+el.value]);
            values=Array.from({length:Math.round((b-a)/s)+1},(_,i)=>+(a+i*s).toFixed(7));
            if(values[0]===v) values.reverse();
          }
          const hit=[],miss=[];
          for(const v of values){
            await trial(v);
            assert.ok((await status.innerText()).trim(),code+' empty '+v);
            ((await status.getAttribute('data-hit'))==='true'?hit:miss).push(v);
            assert.ok(await scene.evaluate(el=>el.scrollWidth<=el.clientWidth+1),code+' scene overflow '+v);
            await inspect(code);
          }
          assert.ok(hit.length&&miss.length,code+' needs a contrast');
          const [positions,reason]=expected[code];
          assert.deepEqual(hit.sort((a,b)=>a-b),[positions].flat(),code+' successful positions');
          await trial(miss[0]);
          const old=await status.innerText();
          // The vector challenge is now a required practice. Re-exploring retains its credit.
          if(combinations)assert.ok(Number(await progress())>Number(before));
          else assert.equal(await progress(),before);
          await button('老師全展').click();
          await scene.locator('[data-hit=true]').waitFor();
          const studentPosition=position;
          if(steps)await buttons.nth(0).click();
          else await trial(miss.at(-1));
          position=studentPosition;
          await button('全課已展開').click();
          await page.reload();
          await scene.waitFor();
          assert.equal(await status.innerText(),old,code+' resume');
          await trial(hit[0]);
          await scene.locator('[data-hit=true]').waitFor();
          assert.ok((await status.innerText()).includes(reason),code+' explanation must include '+reason);
          if(process.env.DEPTH_SHOTS){
            await scene.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
            await scene.screenshot({path:process.env.DEPTH_SHOTS+'/'+num+'-'+width+'.png'});
          }
          console.log('FOCUS',code,width,values.length,'positions',hit.join(','));
        }
        if(combinations){
          const earned=await progress();
          for(const [i,n] of [0,0,1].entries())await answers.nth(i).selectOption(String(n));
          await page.locator('#transfer input').nth(1).check();
          await button('一起核對三式與理由').click();
          await page.locator('#transfer p[role=status]').first().waitFor();
          assert.equal(await progress(),earned);
          for(const [i,n] of [2,0,1].entries())await answers.nth(i).selectOption(String(n));
          await button('一起核對三式與理由').click();
          assert.notEqual(await progress(),'100',code+' still needs both coefficients');
          await inspect(code);
          await page.locator('[title="重新閱讀本課"]').click();
          assert.equal(await progress(),'0');
          assert.equal(await page.locator('[data-depth]').count(),0);
          continue;
        }
        const correct=lesson.transfer[2];
        await answers.nth((correct+1)%lesson.transfer[1].length).click();
        assert.equal(await progress(),before,code);
        await page.locator('#transfer p[role=status]').first().waitFor();
        await answers.nth(correct).click();
        await page.locator('[data-panel=transfer]').waitFor();
        assert.equal(await progress(),'100',code);
        await inspect(code);
        if(core){
          await page.locator('[title="重新閱讀本課"]').click();
          await page.locator('[role=progressbar][aria-valuenow="0"]').waitFor({state:'attached'});
          assert.equal(await page.locator('[data-depth]').count(),0);
        }
      }
      console.log('PASS chapter',num,width,focusOnly?1:list.length,'lessons');
    }
    await page.close();
  }
}finally{await browser.close();await server?.close()}
