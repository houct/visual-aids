// Exercise migrations from the previous release in isolated browser storage.
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { chromium } from 'playwright-core';
import { BOOK_CHAPTERS } from './check-progress.mjs';

const browser=await chromium.launch({executablePath:[
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
].find(existsSync)});
const site=(process.argv[2]||'http://localhost:5173')+'/#/book';
try {
  const page=await browser.newPage({viewport:{width:768,height:1024},hasTouch:true,reducedMotion:'reduce'});
  const button=name=>page.getByRole('button',{name}).first();
  const progress=()=>page.locator('[role=progressbar]').getAttribute('aria-valuenow');
  const errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  await page.goto(site);
  for(const code of ['1-1.3','1-1.4','1-2.1','1-2.2','4-4.4','3-1.5']){
    const chapter=BOOK_CHAPTERS.find(c=>c.lessons.some(l=>l.code===code));
    const lesson=chapter.lessons.find(l=>l.code===code);
    const key='visual-aids-book-v1:'+chapter.slug+'-'+lesson.id;
    const last=code==='3-1.5';
    const completed=code==='4-4.4';
    const saved=last?{step:6}:{
      prediction:'1',observed:true,investigated:true,reasoned:true,applying:true,
      worked:2,variant:0,attempts:[code==='1-1.3'?2:1,0,0],finished:completed,
    };
    await page.evaluate(([k,s])=>localStorage.setItem(k,JSON.stringify(s)),[key,saved]);
    await page.goto(site+'/'+chapter.slug+'/'+lesson.id);
    const read=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
    const marker=last?page.getByText(/3-1 已完成 1\s*\/\s*5 堂/):page.locator('#transfer .c3-choice').first();
    await marker.waitFor();
    const before=await read();
    assert.equal(await progress()==='100',last||completed,code);
    if(!last){
      assert.equal(await page.locator('#transfer .c3-yes').count(),+completed);
      if(completed)await page.locator('[data-evidence] p').last().waitFor();
      if(code==='1-1.3')assert.deepEqual(before.attempts,[1,0,0]);
      if(code==='1-2.2')assert.deepEqual(before.attempts,[0,0,0]);
    }
    await button('老師全展').tap();
    if(last)assert.equal(await marker.count(),0);
    await button('全課已展開').tap();
    await marker.waitFor();
    await page.reload();
    await marker.waitFor();
    assert.deepEqual(await read(),before,code);
    assert.equal(await page.locator('.katex-error').count(),0);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    console.log('PASS legacy',code);
  }
  assert.deepEqual(errors,[]);
}finally{await browser.close();}
