// Run with an optional local Vite base URL, or serve the current dist in memory.
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {join} from 'node:path';
import {verifyPlay,verifyRecovery} from './verify-lab-play.mjs';
import {verifyTeaching} from './verify-lab-teaching.mjs';
import {verifyMove} from './verify-lab-move.mjs';
import {verifyRelay} from './verify-lab-relay.mjs';

const base=process.argv[2]??'http://localhost';
const browser=await chromium.launch({executablePath:[
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
].find(existsSync)});

async function check(width,height){
  const touch=width<=768;
  const page=await browser.newPage({hasTouch:touch,viewport:{width,height}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(10000);
  await page.route('**/*',route=>{
    const url=new URL(route.request().url());
    if(url.origin!==new URL(base).origin)return route.abort();
    if(process.argv[2])return route.continue();
    return route.fulfill({path:join('dist',url.pathname==='/'?'index.html':url.pathname)});
  });
  const go=part=>page.goto(base+'/#/lab/vector2d'+part);
  const group=page.locator('.chapter-labs[open]');
  const enter=group.locator('[data-lab=mix]');
  const focused=selector=>page.waitForFunction(s=>document.activeElement?.matches(s),selector);
  const back=page.getByRole('link',{name:'回實驗室'});
  const button=name=>page.getByRole('button',{name,exact:true});
  const click=name=>button(name).click();
  const slider=page.locator('.ml-station').getByRole('slider');
  const value=()=>slider.getAttribute('aria-valuenow');
  const read=()=>page.locator('.mc-readout').innerText();
  const position=async selector=>page.locator(selector).evaluate(el=>{
    const t=el.getScreenCTM();
    return [t.e,t.f];
  });
  const center=async locator=>{
    const box=await locator.boundingBox();
    return [box.x+box.width/2,box.y+box.height/2];
  };
  const stop=n=>center(slider.locator('.mc-stop b').nth(n+3));
  const cdp=await page.context().newCDPSession(page);
  const send=(type,...points)=>cdp.send('Input.dispatchTouchEvent',{type,
    touchPoints:points.map(([x,y],id)=>({x,y,id}))});
  const tap=pt=>touch?page.touchscreen.tap(...pt):page.mouse.click(...pt);
  async function drag(from,to,cancel=false){
    if(touch){
      await send('touchStart',from);await send('touchMove',to);
      await send(cancel?'touchCancel':'touchEnd');
    }else{
      await page.mouse.move(...from);await page.mouse.down();await page.mouse.move(...to,{steps:6});
      if(cancel)await page.keyboard.press('Escape');
      await page.mouse.up();
    }
  }
  async function fits(){
    await page.waitForFunction(()=>document.querySelector('.mc-graph [data-target]'));
    const stats=await page.evaluate(()=>{
      const panel=document.querySelector('.ml-controls');
      const plot=document.querySelector('.mc-graph').getBoundingClientRect();
      const points=[...document.querySelectorAll('[data-target],[data-endpoint]')].map(g=>g.getScreenCTM());
      return {
        horizontal:document.documentElement.scrollWidth-innerWidth,
        vertical:panel.scrollHeight-panel.clientHeight,
        outside:points.some(t=>t.e<plot.left||t.e>plot.right||t.f<plot.top||t.f>plot.bottom)
      };
    });
    assert.ok(stats.horizontal<=0&&!stats.outside&&stats.vertical<=1,JSON.stringify(stats));
  }

  await go('/room');
  await focused('.chapter-labs summary');
  assert.equal(new URL(page.url()).hash,'#/book?lab=vector2d');
  assert.equal(await group.locator('.index-title').innerText(),'平面向量實驗室');
  assert.deepEqual(await group.locator('.lab-entry .lesson-name').allTextContents(),['向量搬運台','向量接力場','向量調色盤','自由畫布']);
  assert.equal(await group.locator('.lab-resume').count(),0);
  if(touch)await enter.tap();else await enter.press('Enter');
  await slider.waitFor();
  assert.equal(await value(),'1');
  assert.match(await read(),/Q \(3, 2\)/);
  assert.match(await read(),/P \(4, 4\)/);
  await fits();
  const knob=()=>center(slider.locator('.mc-knob'));
  const [x]=await stop(2),[,y]=await knob();
  await drag(await knob(),[x,y],true);
  assert.equal(await value(),'1');
  assert.ok(await button('復原').isDisabled());
  await drag(await knob(),[x,y]);
  assert.equal(await value(),'2');
  assert.match(await read(),/Q \(4, 4\)/);
  assert.match(await page.locator('.mc-delta').innerText(),/向右 1 格、向上 2 格/);
  assert.equal(await page.locator('.mc-old').count(),1);
  assert.deepEqual(await position('[data-endpoint]'),await position('[data-target]'));
  await fits();
  await click('復原');
  assert.equal(await value(),'1');
  assert.ok(await button('復原').isDisabled());
  await click('重做');await click('重來');
  assert.equal(await value(),'1');
  assert.equal(await page.locator('.mc-old').count(),0);
  await page.keyboard.press('Control+z');
  assert.equal(await value(),'2');
  await click('重來');
  await slider.press('ArrowRight');
  assert.equal(await value(),'1.25');
  assert.match(await read(),/Q \(3.25, 2.5\)/);
  await tap(await stop(2));
  assert.equal(await value(),'2');
  await click('重來');
  await click('藍箭頭 × 1');
  await page.keyboard.press('Home');
  assert.match(await read(),/Q \(−5, 2\)/);
  await tap(await stop(0));
  assert.match(await read(),/Q \(1, 2\)/);
  await click('重來');
  const target=await position('[data-target]'),q=await position('[data-endpoint]');
  await drag(target,q,true);
  assert.match(await read(),/P \(4, 4\)/);
  await drag(target,q);
  assert.match(await read(),/P \(3, 2\)/);
  await click('x 減 1');await click('y 加 1');
  assert.match(await read(),/P \(2, 3\)/);
  await fits();
  if(touch){
    await page.setViewportSize({width:height,height:width});
    await page.waitForTimeout(120);
    await fits();
    assert.match(await read(),/P \(2, 3\)/);
    await page.setViewportSize({width,height});
  }
  await click('重來');
  await click('移動目標');
  await tap(await position('[data-endpoint]'));
  assert.match(await read(),/P \(3, 2\)/);
  await back.click();
  await focused('[data-lab=mix][aria-current]');
  assert.equal(new URL(page.url()).hash,'#/book?lab=mix');
  await group.locator('.lab-resume').waitFor();
  await go('/room?preview=all');
  await focused('.chapter-labs summary');
  assert.equal(new URL(page.url()).hash,'#/book?lab=vector2d');
  assert.equal(await group.locator('.lab-entry').count(),4);
  await page.goBack();
  await focused('[data-lab=mix][aria-current]');
  assert.equal(new URL(page.url()).hash,'#/book?lab=mix');
  await page.goto(base+'/#/book?lab=room');
  await page.waitForURL('**/#/book?lab=vector2d');
  await focused('.chapter-labs summary');
  assert.ok(await enter.evaluate(el=>{
    const r=el.getBoundingClientRect();
    return r.top>=0&&r.bottom<=innerHeight&&document.documentElement.scrollWidth<=innerWidth;
  }));
  await go('/unknown');
  await page.getByRole('link',{name:'回平面向量實驗室'}).click();
  await focused('.chapter-labs summary');
  await verifyPlay({page,go,click,slider,position,drag,read});
  await verifyTeaching({page,enter,click,slider,position,drag,read});
  await verifyMove({page,go,click,position,drag,tap,back});
  await verifyRelay({page,go,click,position,drag,tap,back,send,touch});
  if(width===1360||width===390)await preserveDrawing(page,go,click,enter,slider,back);
  await verifyRecovery(page,go,slider);
  assert.deepEqual(errors,[]);
  console.log(width+' × '+height+' OK');
  await page.close();
}

async function preserveDrawing(page,go,click,enter,slider,back){
  const snapshot=()=>page.evaluate(async()=>{
    const db=await new Promise((resolve,reject)=>{
      const request=indexedDB.open('houct_lab_vector2d');
      request.onsuccess=()=>resolve(request.result);
      request.onerror=()=>reject(request.error);
    });
    const drafts=await new Promise((resolve,reject)=>{
      const request=db.transaction('drafts').objectStore('drafts').getAll();
      request.onsuccess=()=>resolve(request.result);
      request.onerror=()=>reject(request.error);
    });
    db.close();
    return {drafts,work:sessionStorage.houct_lab_vector2d_v1,
      view:sessionStorage.houct_lab_vector2d_v1_view,trial:localStorage.houct_lab_vector2d_V05_1};
  });
  await go('?challenge=V05');
  await page.getByLabel('s 滑桿').press('ArrowLeft');
  await click('離開挑戰');
  await click('拿兩支箭頭試試');
  await click('放大');
  const saved=page.locator('.vl-save[data-state=saved]');
  await saved.waitFor();
  const original=await snapshot();
  assert.ok(original.trial&&original.view&&original.drafts.length&&JSON.parse(original.work).past.length);
  await go('/room');
  await page.locator('.chapter-labs[open] [data-lab=move]').click();
  await click('往右移');await page.reload();await page.locator('.mv-board').waitFor();
  assert.deepEqual(await snapshot(),original);
  await back.click();
  await page.locator('.lab-resume[data-resume=move]').waitFor();
  await page.locator('.chapter-labs[open] [data-lab=relay]').click();
  await click('往上移');await page.reload();await page.locator('.rl-board').waitFor();
  assert.deepEqual(await snapshot(),original);
  await back.click();await page.locator('.lab-resume[data-resume=relay]').waitFor();
  await enter.click();
  await slider.press('End');await page.reload();await slider.waitFor();
  assert.deepEqual(await snapshot(),original);
  await back.click();
  await page.locator('.lab-resume[data-resume=mix]').waitFor();
  await page.locator('.chapter-labs [data-lab=free]').click();await saved.waitFor();
  assert.equal(await page.locator('[data-object]').count(),2);
  assert.deepEqual(await snapshot(),original);
  await click('復原');await click('重做');
  assert.equal(await page.locator('[data-object]').count(),2);
}
try{
  for(const [width,height] of [[1360,860],[768,1024],[390,844],[320,640]])await check(width,height);
}finally{await browser.close()}
