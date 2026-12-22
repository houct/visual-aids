import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { chromium } from 'playwright-core';

const base=process.argv[2]||'http://127.0.0.1:5173';
const url=base.replace(/\/$/,'')+'/#/book/vector-combinations-a/1';
const exe=[process.env.CHROME_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/usr/bin/chromium','/usr/bin/google-chrome'].find(x=>x&&existsSync(x));
const browser=await chromium.launch({executablePath:exe,args:['--mute-audio']});

try{
  const page=await browser.newPage({viewport:{width:1360,height:900}});
  page.setDefaultTimeout(10000);
  const $=s=>page.locator(s).first();
  await page.goto(url);
  await $('.vb').waitFor();
  await $('button[aria-label=聲音設定]').click();
  await $('.vn-preferences select').selectOption('full');
  await page.locator('.vn-preferences select').nth(1).selectOption('1.3');
  await $('button[aria-label=關閉設定]').click();
  await $('[data-vn-from="1"]').click();
  const audio=$('.vn-root audio');
  await page.waitForFunction(()=>document.querySelector('.vn-root audio').currentTime>.05);
  assert.equal(await audio.evaluate(a=>a.playbackRate),1.3);
  await audio.evaluate(a=>{a.currentTime=4.4});
  await page.waitForFunction(()=>document.querySelector('.vn-caption').innerText.includes('(3, 2)'));
  await $('.vn-dock button[aria-label=暫停]').click();
  await $('.vn-dock[data-status=paused]').waitFor();
  const time=await audio.evaluate(a=>a.currentTime);
  await page.waitForTimeout(450);
  assert.equal(await audio.evaluate(a=>a.currentTime),time);
  await $('.vn-dock button[aria-label=停止伴讀]').click();
  await page.locator('[data-vn-from="4"]').evaluate(n=>n.scrollIntoView({block:'center'}));
  await $('[data-vn-from="4"]').click();
  const heard=[];
  for(const id of ['origin','pos','zeroCoords','coincide']){
    await page.waitForFunction(id=>document.querySelector('.vn-dock')?.dataset.file===id&&document.querySelector('.vn-root audio').currentTime>.05,id);
    heard.push(id);
    if(id==='origin'){
      await audio.evaluate(a=>{a.currentTime=2.5});
      await $('[data-motion=toOrigin]').waitFor();
      const offset=()=>$('#position svg g[style]').evaluate(n=>getComputedStyle(n).transform);
      const first=await offset();
      await page.waitForTimeout(350);
      assert.notEqual(await offset(),first);
      await $('.vn-dock button[aria-label=暫停]').click();
      const paused=await offset();
      await page.waitForTimeout(250);
      assert.equal(await offset(),paused);
      await $('.vn-dock button[aria-label=繼續聽]').click();
      await page.waitForFunction(()=>!document.querySelector('.vn-root audio').paused);
    }
    await audio.evaluate(a=>{a.currentTime=a.duration-.09});
  }
  await $('.vn-dock').waitFor({state:'hidden'});
  assert.equal(heard.length,4);
  assert.equal(await $('[role=progressbar]').getAttribute('aria-valuenow'),'0');
  console.log('PASS speed, numeric captions, synchronized drawing clock and local stop');
}finally{await browser.close()}
