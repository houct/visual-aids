import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { chromium } from 'playwright-core';
import { loadGuide, auditGuide } from './guide-audit.mjs';

const base=process.argv[2]||'http://127.0.0.1:5173';
const url=base.replace(/\/$/,'')+'/#/book/vector-combinations-a/1';
const exe=[process.env.CHROME_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/usr/bin/chromium','/usr/bin/google-chrome'].find(x=>x&&existsSync(x));
const browser=await chromium.launch({executablePath:exe,args:['--mute-audio']});

// Exercise the real media element and the production transitions. Skip the
// middle of each recording after decoding, but wait for its actual ended event.
try{
  const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
  await page.goto(url);
  await page.waitForSelector('.vb-guide');
  const audio=page.locator('.vn-root audio');
  assert.equal(await audio.getAttribute('src'),null);
  const {fullGuide,advanceGuide,vectorSections}=await loadGuide('/src/book/volume3/vectorFinal.ts');
  await auditGuide(page,{steps:fullGuide,sections:vectorSections,beats:8,
    audioRoot:'/audio/vector-basics/f1/',autoClose:true});
  for(const {start,from} of vectorSections){
    const local=new Set();
    for(let k=start;k;k=advanceGuide(k,true)){
      assert.equal(fullGuide[k].beat,from);
      assert.ok(!local.has(k),'cycle '+k);
      local.add(k);
    }
  }
  const stats=[];
  for(let k=vectorSections[0].start;k;k=advanceGuide(k,false)){
    const s=fullGuide[k];
    assert.ok(!stats.some(item=>item.k===k),'cycle '+k);
    assert.ok(s.keyPoints.every(Boolean)&&s.focus.length===s.lines.length,k);
    stats.push({k,last:s.at.at(-1),url:s.url,anchor:s.anchor});
  }
  assert.equal(stats.length,59);
  assert.equal(await page.evaluate(stats=>stats.find(({anchor:a})=>{
    const el=document.querySelector(a.scene);
    return !el||a.first&&!el.querySelector(a.first)||a.last&&!el.querySelector(a.last);
  })?.k,stats),undefined,'missing frame');
  await page.locator('.vn-entry button').click();
  let total=0;
  for(const {k,last,url:track} of stats){
    await page.waitForFunction(id=>{
      const dock=document.querySelector('.vn-dock');
      if(dock?.dataset.status==='error')throw Error('audio load failed '+id);
      const a=document.querySelector('.vn-root audio');
      return dock?.dataset.file===id&&!a.paused&&a.currentTime>.03;
    },k,{timeout:12500});
    const t=await audio.evaluate(a=>{
      const data=[a.currentSrc,a.duration,document.documentElement.scrollWidth-innerWidth];
      a.currentTime=a.duration-.09;
      return data;
    });
    assert.ok(t[0].endsWith(track),k);
    assert.ok(t[1]>last,k);
    assert.ok(t[2]<=1,k);
    total+=t[1];
  }
  await page.waitForSelector('.vn-dock',{state:'detached',timeout:6500});
  assert.equal(await page.locator('.vb-study input:read-only').count(),0);
  assert.equal(await page.locator('[role=progressbar]').getAttribute('aria-valuenow'),'0');
  assert.deepEqual(errors,[]);
  console.log('PASS continuous narration',stats.length,'files',total.toFixed(1),'seconds of audio');
}finally{await browser.close()}
