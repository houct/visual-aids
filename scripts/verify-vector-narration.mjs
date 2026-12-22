import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { chromium } from 'playwright-core';
import { loadGuide, auditGuide } from './guide-audit.mjs';

const base=(process.argv[2]||'http://127.0.0.1:5173').replace(/\/$/,'')+'/';
const route='#/book/vector-combinations-a/1';
const exe=[process.env.CHROME_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/usr/bin/chromium','/usr/bin/google-chrome'].find(x=>x&&existsSync(x));
const {fullGuide:steps,vectorSections:sections}=await loadGuide('/src/book/volume3/vectorFinal.ts');
const browser=await chromium.launch({executablePath:exe,args:['--mute-audio']});
const errors=[];
try{
  const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'});
  const $=selector=>page.locator(selector);
  const button=name=>page.getByRole('button',{name,exact:true});
  const dock=$('.vn-dock'),audio=$('.vn-root audio');
  const off=async()=>{await button('停止伴讀').click();await dock.waitFor({state:'detached'})};
  const status=(id,state='speak')=>page.waitForFunction(([id,state])=>{
    const bar=document.querySelector('.vn-dock'),a=document.querySelector('.vn-root audio');
    return bar?.dataset.file===id&&bar.dataset.status===state&&(state!=='speak'||!a.paused&&a.currentTime>0);
  },[id,state],{timeout:12000});
  const requested=[];
  page.on('request',r=>{if(r.url().includes('/audio/vector-basics/'))requested.push(r.url())});
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(base+route);
  await $('.vn-entry').waitFor();
  await page.evaluate(()=>localStorage.setItem('visual-aids:vector-basics:voice:v1',
    JSON.stringify({speed:1.15,captions:'focus',voice:'m2'})));
  await button('試試平移').click();
  const progress=()=>$('[role=progressbar]').getAttribute('aria-valuenow');
  const saved=await progress();
  assert.notEqual(saved,'0');
  // These are compatibility probes only. There is just one lesson.
  for(const key of ['first9','first18','first27','classic35','full35']){
    await page.goto(base+'?from=bookmark&guide='+key+route);
    await page.waitForURL(base+'?from=bookmark'+route);
    await $('.vn-entry').waitFor();
    assert.match(await $('.vn-entry').innerText(),/女聲 1 · 觀念導讀/);
    assert.equal(await progress(),saved);
    assert.equal(await dock.count(),0);
    assert.ok(await audio.evaluate(a=>a.paused&&!a.hasAttribute('src')));
    assert.equal(requested.length,0);
  }
  await button('聲音設定').click();
  const menus=$('.vn-preferences select');
  assert.equal(await menus.count(),2);
  assert.equal(await menus.first().inputValue(),'focus');
  assert.equal(await menus.last().inputValue(),'1.15');
  await menus.last().selectOption('1.3');
  await button('關閉設定').click();
  await $('[data-vn-from="3"]').click();
  await status('arrive');
  assert.equal(await audio.evaluate(a=>a.playbackRate),1.3);
  await audio.evaluate(a=>{a.currentTime=a.duration-.12});
  await status('03');
  await audio.evaluate(a=>{a.currentTime=a.duration-.12});
  await dock.waitFor({state:'detached'});
  assert.equal(await progress(),saved);
  assert.ok(requested.every(url=>url.includes('/f1/')));
  await button('開始導讀').click();await status('01');
  await button('教師預覽').click();
  await dock.waitFor({state:'detached'});
  await $('.vf-review').waitFor();
  const visible=await $('[data-vn-from]').evaluateAll(els=>els.map(n=>Number(n.dataset.vnFrom)));
  assert.deepEqual(visible.slice().sort((a,b)=>a-b),sections.map(s=>s.from));
  // The adjacent concepts can be read or replayed independently of the exercise.
  const finish=()=>audio.evaluate(a=>{a.currentTime=a.duration-.13});
  await $('[data-vn-from="18"]').click();
  for(const id of ['18','why']){await status(id);await finish()}
  await dock.waitFor({state:'detached'});
  const card=$('#apply .worked-example'), active=card.locator('.worked-line[aria-current=step]');
  const layout=()=>card.locator('.worked-line').evaluateAll(lines=>lines.map(el=>[el.offsetTop,el.offsetHeight]));
  const initialLayout=await layout();
  const before=requested.length;
  await card.locator('.vn-listen').click();
  for(const id of ['exampleRead','exampleOrder','exampleX','exampleY','exampleNorm','exampleResult']){
    await status(id);
    assert.equal(await active.count(),1);
    if(id==='exampleX'){
      const triangle=card.locator('.ve-triangle');
      assert.equal(await triangle.getAttribute('data-focus'),'exX');
      await button('暫停').click();await status(id,'paused');
      assert.equal(await active.count(),0);
      assert.deepEqual(await layout(),initialLayout);
      await triangle.locator('[data-link=exY]').tap();
      assert.equal(await card.locator('button[data-link=exY]').getAttribute('data-lit'),'true');
      assert.equal(await triangle.getAttribute('data-focus'),'exY');
      await button('繼續聽').click();await status(id);
      assert.equal(await triangle.getAttribute('data-focus'),'exX');
      await button('重聽這句').click();await status(id);
      assert.equal(await active.getAttribute('data-line'),'difference');
    }
    await finish();
  }
  await dock.waitFor({state:'detached'});
  assert.ok(requested.slice(before).every(url=>url.includes('/f1/example1/')));
  assert.equal(await active.count(),0);
  assert.deepEqual(await layout(),initialLayout);
  await $('[data-vn-from="35"]').click();await status('35');
  await button('回自讀').click();
  await dock.waitFor({state:'detached'});
  assert.equal(await progress(),saved);
  await page.route('**/audio/vector-basics/**',r=>r.abort());
  await button('開始導讀').click();await status('01','error');
  await page.unroute('**/audio/vector-basics/**');
  await button('重試').click();await status('01');await off();
  await button('從 C 畫箭頭').click();
  assert.ok(await button('核對箭頭').isVisible());
  assert.deepEqual(errors,[]);
  console.log('PASS legacy URLs, preferences, local listening, teacher view, missing audio and retry');
  assert.deepEqual(sections.filter(s=>s.from>23).map(s=>s.from),[35]);
  await auditGuide(page,{steps,sections,beats:35,insertedBeats:[18.5],silentBeats:[24,25,26,27,28,29,30,31,32,33,34],autoClose:true,audioRoot:'/audio/vector-basics/f1/'});
}finally{await browser.close()}
