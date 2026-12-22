import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { chromium } from 'playwright-core';

const base=process.argv[2]||'http://127.0.0.1:5173';
const url=base.replace(/\/$/,'')+'/#/book/vector-combinations-a/1';
const exe=[process.env.CHROME_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/usr/bin/chromium','/usr/bin/google-chrome'].find(x=>x&&existsSync(x));
const browser=await chromium.launch({executablePath:exe,args:['--mute-audio']});

try{
  for(const width of [1360,390]){
    const touch=width<600;
    const page=await browser.newPage({viewport:{width,height:844},hasTouch:touch,reducedMotion:touch?'reduce':'no-preference'});
    page.setDefaultTimeout(9500);
    const $=s=>page.locator(s).first();
    const press=el=>touch?el.tap():el.click();
    const center=async el=>{await el.evaluate(n=>n.scrollIntoView({block:'center',behavior:'instant'}));await page.waitForTimeout(90)};
    await page.goto(url);
    const paper=$('.vb-paper');
    await paper.waitFor();
    const audio=$('.vn-root audio');
    const handle=$('.vb-handle');
    await center(paper);
    const replay=$('.vb-paper .illustration-replay');
    await press(replay);
    await $('[data-replaying] [aria-label=停止透明紙平移]').waitFor();
    await press(replay);
    assert.equal(await audio.getAttribute('src'),null);
    const listen=$('[data-vn-from="2"]');
    await center(listen);
    await press(listen);
    await page.waitForFunction(()=>document.querySelector('.vn-root audio').currentTime>.2);
    const [p,q]=await handle.evaluate(el=>[128,172].map(x=>{
      const pt=new DOMPoint(x,229).matrixTransform(el.getScreenCTM());
      return {x:pt.x,y:pt.y};
    }));
    if(touch){
      const dev=await page.context().newCDPSession(page);
      for(const [type,points] of [['touchStart',[p]],['touchMove',[q]],['touchEnd',[]]])
        await dev.send('Input.dispatchTouchEvent',{type,touchPoints:points});
    }else{
      await page.mouse.move(p.x,p.y);await page.mouse.down();
      await page.mouse.move(q.x,q.y,{steps:6});await page.mouse.up();
    }
    await $('.vn-dock[data-status=paused]').waitFor();
    assert.match(await $('.vb-offset').innerText(),/\(2, −1\).*\(5, 1\)/);
    assert.ok(await audio.evaluate(a=>a.paused));
    await handle.press('ArrowUp');
    assert.match(await $('.vb-offset').innerText(),/\(2, 0\).*\(5, 2\)/);
    const word=$('button[data-link=op]');
    await center(word);await press(word);
    assert.equal(await $('svg [data-link=op]').getAttribute('data-on'),'true');
    await page.keyboard.press('Escape');
    await press($('.vn-dock [aria-label=繼續聽]'));
    await page.waitForFunction(()=>!document.querySelector('.vn-root audio').paused);
    await press($('.vn-dock [aria-label=停止伴讀]'));
    assert.match(await $('.vb-offset').innerText(),/\(2, 0\).*\(5, 2\)/);
    await press($('.vb-offset button'));
    assert.ok(await $('.vb-offset button').isDisabled());
    await press($('.vn-entry button'));
    await page.waitForFunction(()=>!document.querySelector('.vn-root audio').paused);
    await $('#transfer input').focus();
    await $('.vn-dock[data-status=paused]').waitFor();
    await press($('.vn-dock [aria-label=停止伴讀]'));
    assert.equal(await page.locator('.vn-dock').count(),0);
    console.log('PASS silent replay, drag, keyboard, pause, resume and writing',width);
    await page.close();
  }
}finally{await browser.close()}
