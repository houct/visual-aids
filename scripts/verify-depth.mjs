// From a built checkout: node scripts/verify-depth.mjs 1 [2 ...]
// Optional existing server: SITE=http://127.0.0.1:5204. No data is written to a real profile.
import {preview} from 'vite';
import {chromium} from 'playwright-core';
import {existsSync, readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {lessons,BOOK_CHAPTERS} from './check-progress.mjs';
const target=process.argv.slice(2).map(Number);
const workbook=readFileSync(new URL('../BOOK_PHASE3_AUDIT.md',import.meta.url),'utf8');
const rows=[...workbook.matchAll(/^\| (\S+) \| .+? \| ([ABCD]) \| (.+?) \| /gm)];
const entries=BOOK_CHAPTERS.flatMap(ch=>ch.lessons.map(l=>({code:l.code,key:ch.slug+'-'+l.id,path:ch.slug+'/'+l.id})));
assert.equal(entries.length,298);
assert.deepEqual(rows.map(r=>r[1]),entries.map(l=>l.code));
const chapters=[...new Set(entries.map(l=>l.code.split('-')[0]))];
assert.equal(chapters.length,32);
assert.ok(target.length&&target.every(n=>chapters[n-1]));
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
        const lesson=lessons[code];
        const storage='visual-aids-book-v1:'+key;
        const state=lesson?{prediction:'1',observed:true,investigated:true,reasoned:true,applying:true,worked:1,
          attempts:[3,0,0],evidence:true,wholeFractions:true,pairedBounds:true,pairedSolutions:true,fullIntervals:true}:{};
        await page.evaluate(([k,v])=>localStorage.setItem(k,JSON.stringify(v)),[storage,state]);
        await page.goto(site+'/'+path);
        await page.locator('article h1').waitFor();
        if(!lesson){
          await button('老師全展').click();
          await page.locator('[data-practice]').last().waitFor();
          await inspect(code);
          await button('全課已展開').click();
          continue;
        }
        const answers=page.locator('#transfer .c3-choice');
        await answers.first().waitFor();
        const before=await progress();
        if(core){
          const scene=page.locator('[data-depth]');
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
          await trial(miss[0]);
          const old=await status.innerText();
          assert.equal(await progress(),before);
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
          if(process.env.DEPTH_SHOTS){
            await scene.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
            await scene.screenshot({path:process.env.DEPTH_SHOTS+'/'+num+'-'+width+'.png'});
          }
          console.log('FOCUS',code,width,values.length,'positions',hit.join(','));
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
      console.log('PASS chapter',num,width,list.length,'lessons');
    }
    await page.close();
  }
}finally{await browser.close();await server?.close()}
