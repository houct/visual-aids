import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { chromium } from 'playwright-core';

const base=process.argv[2]||'http://127.0.0.1:5173';
const url=base.replace(/\/$/,'')+'/#/book/vector-combinations-a/1';
const exe=[process.env.CHROME_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/usr/bin/chromium','/usr/bin/google-chrome'].find(x=>x&&existsSync(x));
const browser=await chromium.launch({executablePath:exe,args:['--mute-audio']});

try {
  const page=await browser.newPage({viewport:{width:1360,height:900},reducedMotion:'no-preference'});
  page.setDefaultTimeout(17000);
  await page.goto(url);
  await page.locator('.vb-stage').waitFor();
  await page.evaluate(()=>{
    const scene=document.querySelector('.illustrations');
    window.traces=[];
    let last;
    const sample=()=>{
      const cue=scene.dataset.motion;
      // Sample the rendered point on both diagrams, including the frame
      // where the next clause starts but the previous point may still exist.
      const dot=scene.querySelector(':is(.vb-stage,#backdrop) g[style] > circle[r="7"]');
      if(dot){
        const {e,f}=new DOMMatrix(getComputedStyle(dot.parentNode).transform);
        if(!last||last.cue!==cue){
          last={cue,distances:[]};
          window.traces.push(last);
        }
        last.distances.push(Math.hypot(e,f));
      }else last=null;
    };
    // Detect style changes inside the player's animation frame before paint.
    const observer=new MutationObserver(sample);
    observer.observe(scene,{attributes:true,attributeFilter:['style','data-motion']});
    observer.observe(scene.closest('.vn-root'),{attributes:true,attributeFilter:['style']});
  });
  await page.locator('.vb-stage .illustration-replay').click();
  await page.waitForSelector('[data-motion="legs"]');
  await page.locator('.vb-stage .illustration-replay').click();
  async function playSection(section,skip){
    const entry=page.locator('[data-vn-from="'+section+'"]').first();
    await entry.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
    await entry.click();
    for(const id of skip){
      await page.waitForFunction(id=>document.querySelector('.vn-root')?.dataset.file===id&&document.querySelector('.vn-root audio').currentTime>.05,id);
      await page.locator('.vn-root audio').evaluate(a=>{a.currentTime=a.duration-.08});
    }
  }
  await playSection(1,['card','readA','readB']);
  await page.waitForSelector('[data-motion="atP"]');
  await page.locator('.vn-dock [aria-label="停止伴讀"]').click();
  await playSection(8,['unknown','equal','relation','calc','set','solveX','solveY']);
  await page.waitForSelector('[data-motion="backY"]',{timeout:25000});
  await page.waitForSelector('[data-motion="backY"]',{state:'detached'});
  const traces=await page.evaluate(()=>window.traces);
  assert.deepEqual(traces.map(t=>t.cue),['together','changeStart','split','together','checkX','checkY','backX','backY']);
  for(const {cue,distances} of traces){
    const length=cue.endsWith('X')?33*5:cue.endsWith('Y')?33*3:44*Math.sqrt(cue==='changeStart'?2:13);
    const jumps=distances.filter((d,i)=>i&&d<distances[i-1]-1);
    console.log(cue,distances.length,'samples, last distances (px)',distances.slice(-4).map(Math.round));
    assert.ok(distances.length>3&&Math.max(...distances)>.9*length);
    assert.deepEqual(jumps,[],cue+' jumped back to its start');
  }
  console.log('PASS silent replay and narrated point stay on course through cue changes');
}finally{await browser.close()}
