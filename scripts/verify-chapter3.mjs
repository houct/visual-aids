// node scripts/verify-chapter3.mjs http://localhost:5173 [--tablet] [3-2.1 ...]
import { chromium } from 'playwright-core';
import { existsSync } from 'node:fs';
import assert from 'node:assert/strict';
import { lessons, BOOK_CHAPTERS } from './check-chapter3.mjs';

const base=(process.argv[2]||'http://localhost:5173')+'/#/book';
const tablet=process.argv.includes('--tablet');
const only=process.argv.slice(3).filter(s=>s!=='--tablet');
const routes = BOOK_CHAPTERS.slice(1).flatMap(ch=>ch.lessons.map(l=>({
  code:l.code,url:base+'/'+ch.slug+'/'+l.id
})));
const jobs=routes.filter(({code})=>!only.length||only.includes(code));
assert.ok(jobs.length>0);
const targets={
  '3-2.1':3, '3-2.2':3, '3-2.3':1, '3-2.4':3,
  '3-3.1':4, '3-3.2':1, '3-3.3':4, '3-3.4':0,
  '3-4.1':90, '3-4.2':1, '3-4.3':30, '3-4.4':-1, '3-4.5':2, '3-4.6':2,
};
const executablePath=['C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(existsSync);
const browser=await chromium.launch({executablePath});
const issues=[];
async function run({code,url},width){
  const tag=code+' @'+width;
  const mobile=width<=768;
  const page=await browser.newPage({viewport:{width,height:tablet?1024:mobile?844:860},hasTouch:mobile,reducedMotion:tablet?'no-preference':'reduce'});
  page.setDefaultTimeout(6500);
  const item=lessons[code];
  const loc=s=>page.locator(s);
  const btn=name=>page.getByRole('button',{name}).first();
  const click=async el=>mobile?el.tap():el.click();
  const progress=()=>loc('[role=progressbar]').getAttribute('aria-valuenow');
  const panel=key=>loc('[data-panel="'+key+'"]');
  const slide=async(name,n)=>{
    const el=panel(name).locator('input');
    if(tablet)await panel(name).locator('svg[role=img]').scrollIntoViewIfNeeded();
    await el.scrollIntoViewIfNeeded();
    await el.fill(String(n));
    assert.equal(Number(await el.inputValue()),n);
  };
  page.on('pageerror',e=>issues.push(tag+' '+e.message));
  page.on('console',m=>{if(m.type()==='error')issues.push(tag+' '+m.text().slice(0,160));});
  async function inspect(stage){
    const errors=await page.evaluate(()=>{
      const out=[];
      if(document.documentElement.scrollWidth>innerWidth+1){
        const items=[...document.querySelectorAll('article *')].filter(e=>e.getBoundingClientRect().right>innerWidth+1);
        out.push('overflow '+(document.documentElement.scrollWidth-innerWidth)+'px '+items.at(-1)?.textContent?.slice(0,55));
      }
      if(document.querySelector('article .katex-error'))out.push('KaTeX error');
      for (const e of document.querySelectorAll('.c3 figure > svg text')){
        if(getComputedStyle(e).visibility==='hidden')continue;
        const b=e.getBoundingClientRect(),f=e.ownerSVGElement.getBoundingClientRect();
        const cut=Math.max(b.right-f.right,f.left-b.left,f.top-b.top,b.bottom-f.bottom);
        if(cut>1)out.push(e.textContent+' clipped '+cut.toFixed(1));
      }
      return out;
    });
    if(errors.length)issues.push(tag+' '+stage+' '+errors.join(', '));
  }
  async function solve(section, ex){
    const wrapper=loc(section);
    for (const blank of [ex[1],ex[3]].filter(Boolean)) {
      const field=wrapper.locator('input[type=text]').first();
      await field.waitFor({state:'attached'});
      if(mobile){
        await click(wrapper.getByText('???',{exact:true}).first());
        for(const ch of String(blank[1])){
          const keys=loc('.origami-open').last().getByRole('button',{name:ch==='-'?/^[−-]$/:ch,exact:true});
          await keys.first().tap();
        }
      } else {
        await field.focus();
        await page.keyboard.type(String(blank[1]));
      }
    }
    await wrapper.locator('.c3-solution').first().waitFor();
  }
  let stage='load';
  try{
    await page.goto(url,{waitUntil:'domcontentloaded',timeout:30000});
    await loc('.c3 #exploration').waitFor({timeout:20000});
    assert.equal(await progress(),'0');
    assert.equal(await loc('article figure').count(),1);
    assert.equal(await panel('main').locator('input').isDisabled(),true);
    await inspect(stage);
    stage='teacher';
    await click(btn('老師全展'));
    await loc('#transfer').waitFor();
    await page.evaluate(()=>document.fonts.ready);
    assert.equal(await loc('article figure').count(),code==='3-4.1'?5:4);
    await inspect(stage);
    if(code==='3-4.1'){
      assert.equal(await panel('roots').locator('svg circle[fill="#047857"]').count(),2);
      await slide('roots',2);
      assert.equal(await panel('roots').locator('svg circle[fill="#047857"]').count(),4);
      await slide('roots',4);
      assert.equal(await panel('roots').locator('svg circle[fill="#047857"]').count(),0);
    }
    for(const [name,spec] of [['main',item.motion],['variant',item.variation.slice(1)]]){
      await slide(name,spec[1]);await inspect(name+' min');
      await slide(name,spec[2]);await inspect(name+' max');
    }
    await click(btn('全課已展開'));
    assert.equal(await progress(),'0');
    assert.equal(await loc('#apply').count(),0);
    stage='prediction';
    await click(loc('[data-predict] button').nth(1-item.predict[2]));
    await slide('main',item.motion[5]);
    await panel('variant').waitFor();
    assert.equal(await loc('.c3-probe').count(),0);
    stage='variation';
    await slide('variant',targets[code]);
    await click(loc('.c3-probe button').nth((item.probe[2]+1)%item.probe[1].length));
    assert.equal(await loc('#reason').count(),0);
    await click(loc('.c3-probe button').nth(item.probe[2]));
    await click(btn('換一題，試著列式'));
    assert.equal(await loc('[data-practice]').count(),0);
    stage='example';
    await solve('[data-example]',item.example);
    stage='practice';
    await solve('[data-practice]',item.practice[0]);
    await loc('#transfer').waitFor();
    assert.equal(await panel('transfer').count(),0);
    stage='independent check';
    await click(loc('#transfer .c3-choice').nth((item.transfer[2]+1)%item.transfer[1].length));
    assert.notEqual(await progress(),'100');
    await click(loc('#transfer .c3-choice').nth(item.transfer[2]));
    await panel('transfer').waitFor();
    assert.equal(await progress(),'100');
    stage='review';
    for(const name of ['example','transfer']){
      const toggle=panel(name).locator('button');
      const svg=panel(name).locator('svg[role=img]');
      const before=await svg.getAttribute('aria-label');
      await click(toggle);assert.notEqual(await svg.getAttribute('aria-label'),before);
      await click(toggle);assert.equal(await svg.getAttribute('aria-label'),before);
    }
    if(code==='3-4.6'){
      for(const c of [-5,-4,0,3,4,5]){
        await slide('transfer',c);
        const reading=await panel('transfer').locator('svg[role=img]').getAttribute('aria-label');
        assert.ok(reading.includes(Math.abs(c)===5?'一處':'兩處'));
        assert.ok(reading.endsWith(' '+(89-16*c)+'。'));
        await inspect('shore '+c);
      }
      await click(panel('transfer').locator('button'));
      assert.equal(await panel('transfer').locator('input').inputValue(),'3');
    }
    const goal=item.motion[5];
    await slide('main',goal!==item.motion[1]?item.motion[1]:item.motion[2]);
    await click(panel('main').locator('button'));
    assert.equal(Number(await panel('main').locator('input').inputValue()),goal);
    assert.equal(await progress(),'100');
    if(!mobile){
      for(let i=1;i<3;i++){
        stage='practice '+i;
        await click(btn('換一題 ·'));
        await solve('[data-practice]',item.practice[i]);
        assert.equal(await progress(),'100');
      }
    }
    await inspect('finished');
    stage='resume';
    await page.reload({waitUntil:'domcontentloaded'});
    await panel('transfer').waitFor();
    assert.equal(await progress(),'100');
    assert.equal(await loc('article figure').count(),code==='3-4.1'?5:4);
    await click(loc('[title="重新閱讀本課"]'));
    assert.equal(await progress(),'0');
    assert.equal(await loc('article figure').count(),1);
    console.log('PASS',tag);
  }catch(e){
    issues.push(tag+' '+stage+' '+e.message.slice(0,310));
  }finally{await page.close();}
}

try{
  for(const width of tablet?[768]:[1360,390]){
    let i=0;
    await Promise.all(Array.from({length:Math.min(3,jobs.length)},async()=>{
      while(i<jobs.length)await run(jobs[i++],width);
    }));
  }
}finally{await browser.close();}
if(issues.length){console.error([...new Set(issues)].join('\n'));process.exitCode=1;}
