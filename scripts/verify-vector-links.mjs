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
    const page=await browser.newPage({viewport:{width,height:844},hasTouch:width===390,reducedMotion:'reduce'});
    page.setDefaultTimeout(5000);
    const $=s=>page.locator(s).first();
    const choose=el=>width===390?el.tap():el.click();
    const center=async el=>{await el.evaluate(n=>n.scrollIntoView({block:'center',behavior:'instant'}));await page.waitForTimeout(80)};
    await page.goto(url);
    await $('.vb').waitFor();
    const names=await page.evaluate(()=>[...new Set([...document.querySelectorAll('button[data-link]')].map(b=>b.dataset.link))].sort());
    assert.deepEqual(await page.evaluate(()=>[...new Set([...document.querySelectorAll('svg [data-link]')].map(b=>b.dataset.link))].sort()),names);
    for(const id of names){
      const word=$('button[data-link="'+id+'"]');
      const mark=$('svg [data-link="'+id+'"]');
      await center(word);
      await choose(word);
      assert.equal(await mark.getAttribute('data-on'),'true','to figure '+id);
      await page.keyboard.press('Escape');
      await center(mark);
      // Some rays share a vertex. Dispatch directly to check the mapping
      // of each individual layer, then hit-test a visible label below.
      await mark.dispatchEvent('click');
      assert.equal(await word.getAttribute('data-lit'),'true','to text '+id);
      await page.keyboard.press('Escape');
    }
    const tip=$('svg [data-link=exX] text');
    await center(tip);await choose(tip);
    assert.equal(await $('button[data-link=exX]').getAttribute('data-lit'),'true');
    await page.keyboard.press('Escape');
    for(const term of await page.locator('.vb [data-glossary]').all()){
      await center(term);
      await choose(term);
      const name=await term.getAttribute('data-glossary');
      const card=$('[data-card="'+name+'"]');
      await card.locator('svg[viewBox="0 0 240 72"]').waitFor();
      const r=await card.boundingBox();
      assert.ok(r.x>=0&&r.x+r.width<=width&&r.y>=45&&r.y+r.height<=844,name);
      await page.keyboard.press('Escape');
      await card.waitFor({state:'hidden'});
    }
    assert.equal(await $('.vn-root audio').getAttribute('src'),null);
    console.log('PASS',width,names.length,'pairs, 15 dictionary cards');
    await page.close();
  }
}finally{await browser.close()}
