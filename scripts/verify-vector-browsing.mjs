import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { chromium } from 'playwright-core';

const base=process.argv[2]||'http://127.0.0.1:5173';
const url=base.replace(/\/$/,'')+'/#/book/vector-combinations-a/1';
const exe=[process.env.CHROME_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/usr/bin/chromium','/usr/bin/google-chrome'].find(x=>x&&existsSync(x));
const browser=await chromium.launch({executablePath:exe,args:['--mute-audio']});

try{
  for(const width of [1360,768,320]){
    const page=await browser.newPage({viewport:{width,height:830},reducedMotion:'reduce',hasTouch:width<800});
    page.setDefaultTimeout(6000);
    const $=s=>page.locator(s).first();
    const hit=el=>width<800?el.tap():el.click();
    const jump=async title=>{
      await hit(page.getByRole('button',{name:'本課段落'}));
      await hit(page.getByRole('group',{name:'本課段落'}).getByRole('button',{name:title}));
    };
    await page.goto(url);
    await $('.vb').waitFor();
    assert.equal(await page.locator('nav[aria-label="章節目錄"] [aria-label="本課段落"]').count(),0);
    assert.equal(await page.getByRole('group',{name:'本課段落'}).count(),0);
    await jump(/平行四邊形的第四點/);
    await page.waitForFunction(()=>Math.abs(document.querySelector('#transfer').getBoundingClientRect().top)<160);
    await $('#transfer input').fill('3');
    const teacher=$('[title^=教師預覽]');
    await hit(teacher);
    await $('.vb-teacher').waitFor();
    assert.equal(await $('.nc-submit').isDisabled(),true);
    assert.equal(await page.locator('.nc-solution').count(),3);
    await hit(teacher);
    await $('.vb-teacher').waitFor({state:'detached'});
    assert.equal(await $('#transfer input').inputValue(),'3');
    assert.equal(await $('#practice-1 input').inputValue(),'');
    await jump(/位置向量/);
    await page.waitForFunction(()=>Math.abs(document.querySelector('#position').getBoundingClientRect().top)<160);
    assert.equal(await $('.vn-root audio').getAttribute('src'),null);
    assert.equal(await $('[role=progressbar]').getAttribute('aria-valuenow'),'0');
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
    console.log('PASS jump and teacher preview',width);
    await page.close();
  }
}finally{await browser.close()}
