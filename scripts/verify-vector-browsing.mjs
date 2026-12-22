import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { chromium } from 'playwright-core';

const base=(process.argv[2]||'http://127.0.0.1:5173').replace(/\/$/,'');
const url=base+'/#/book/vector-combinations-a/1';
const executablePath=[process.env.CHROME_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/usr/bin/chromium','/usr/bin/google-chrome'].find(x=>x&&existsSync(x));
const browser=await chromium.launch({executablePath,args:['--mute-audio']});
const key='visual-aids-book-v1:vector-combinations-a-1';
const errors=[];
async function visit(width){
  const mobile=width<1280;
  const page=await browser.newPage({viewport:{width,height:width===320?690:860},hasTouch:mobile,reducedMotion:'reduce'});
  page.setDefaultTimeout(9000);
  const $=s=>page.locator(s);
  const btn=name=>page.getByRole('button',{name,exact:true});
  const shot=async name=>{
    if(process.env.GUIDE_SHOTS)await page.screenshot({path:process.env.GUIDE_SHOTS+'/browse-'+name+width+'.png'});
  };
  const requests=[];
  page.on('request',r=>{if(r.url().includes('/audio/vector-basics/'))requests.push(r.url())});
  page.on('pageerror',e=>errors.push(e.message));
  const progress=()=>$('[role=progressbar]').getAttribute('aria-valuenow');
  const state=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  const jump=async title=>{
    if(mobile)await btn('本課段落').click();
    const button=$('[role=group][aria-label=本課段落]:visible button').filter({hasText:title});
    await button.click();
    await page.waitForFunction(()=>!!document.activeElement.id&&document.activeElement.getBoundingClientRect().top>=48);
  };
  const top=selector=>$(selector).evaluate(el=>el.getBoundingClientRect().top);
  try{
    await page.goto(url);
    await $('#review').waitFor();
    await page.evaluate(()=>document.fonts.ready);
    await shot('open');
    if(mobile){
      await btn('本課段落').click();
      await shot('menu');
      assert.ok(await page.getByRole('navigation',{name:'跳讀'}).isVisible());
      await page.keyboard.press('Escape');
    }
    assert.equal(await $('[data-vn-from]:enabled').count(),14);
    assert.equal(await $('[data-glossary]').count(),12);
    assert.equal(await $('[data-practice]').count(),3);
    assert.equal(await $('.nc-solution,.vn-dock').count(),0);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    assert.equal(await $('[data-example]').count(),2);
    assert.equal(await $('.v-pair-plots svg').count(),2);
    await jump('例 2');
    assert.ok(Math.abs(await top('#backdrop')-72)<2);
    await jump('本課重點整理');
    for(const item of await $('.v-coda details').all()){
      await item.locator('summary').click();
      assert.ok(await item.locator('.book-prose').first().isVisible());
      await item.locator('summary').click();
    }
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await shot('summary');
    assert.doesNotMatch(await $('.vf-recap').innerText(),/−6, −7/);
    assert.match(await $('.vf-recap').innerText(),/4, 1/);
    await jump('例 1');
    await shot('example');
    assert.ok(Math.abs(await top('#apply')-72)<2);
    await jump('坐標與長度公式');
    await shot('rules');
    assert.equal(await progress(),'0');
    assert.equal(requests.length,0);
    await jump('隨 3');
    const x=$('#transfer input').first();
    await x.fill('-2');
    await page.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).transferWork.values[0]==='-2',key);
    const y=await top('#transfer');
    await page.reload();
    await $('#review').waitFor();
    await page.evaluate(()=>document.fonts.ready);
    assert.equal(await x.inputValue(),'-2');
    assert.ok(Math.abs(await top('#transfer')-y)<25,'restore exercise on reload');
    await jump('零向量與反向量');
    await btn('回程').click();
    assert.equal(await $('.vt-turn').getAttribute('aria-pressed'),'true');
    const work=await state();
    assert.equal(work.milestones.length,1);
    assert.ok(!work.built&&!work.shifted&&!work.startWork.correct.some(Boolean)&&!work.firstLength);
    await jump('本課重點整理');
    // The actual link is below the review. Save the reading position at
    // the link, not the position before Playwright scrolls it into view.
    const next=$('.vi-actions.c3-next,.vi-actions .c3-next').last();
    await next.scrollIntoViewIfNeeded();
    await page.waitForFunction(()=>{
      const saved=JSON.parse(sessionStorage.getItem('visual-aids:position:vector-combinations-a-1')??'{}');
      return saved.id==='review'&&Math.abs(saved.offset-document.querySelector('#review').getBoundingClientRect().top)<2;
    });
    const leaveAt=await top('#review');
    await next.click();
    await page.waitForURL(/vector-combinations-a\/2$/);
    await page.goBack();
    await $('#review').waitFor();
    assert.ok(Math.abs(await top('#review')-leaveAt)<25,'restore section on return');
    assert.equal(await x.inputValue(),'-2');
    assert.equal(await $('.vt-turn').getAttribute('aria-pressed'),'true');
    assert.equal(requests.length,0);
    await jump('例 1');
    await $('#apply .vn-listen').click();
    await $('.vn-dock[data-status=speak]').waitFor();
    await jump('位置向量');
    await $('.vn-dock[data-status=paused]').waitFor();
    await $('[data-vn-from="18"]').click();
    await $('.vn-dock[data-file="18"][data-status=speak]').waitFor();
    await page.evaluate(()=>window.scrollTo(0,0));
    await $('.vn-dock[data-file="18"][data-status=paused]').waitFor();
    await btn('停止伴讀').click();
    assert.deepEqual(await state(),work);
    await $('[title=重新閱讀本課]').click();
    await page.waitForFunction(()=>scrollY===0);
    assert.equal(await progress(),'0');
    console.log('PASS free navigation, independent progress, bookmark and switching audio at',width);
    if(width===390){
      // Follow the optional route with real recordings, without completing a single task.
      const before=await state();
      await btn('開始導讀').click();
      const seen=[];
      while(seen.length<75){
        await page.waitForFunction(last=>{
          const dock=document.querySelector('.vn-dock'), audio=document.querySelector('.vn-root audio');
          if(!dock)return last==='23';
          return dock.dataset.file!==last&&(dock.dataset.status==='waiting'||
            dock.dataset.status==='speak'&&audio.currentTime>0&&Number.isFinite(audio.duration));
        },seen.at(-1));
        const dock=$('.vn-dock');
        if(!await dock.count())break;
        const id=await dock.getAttribute('data-file');
        seen.push(id);
        if(await dock.getAttribute('data-step')==='speech'){
          if(id==='07')assert.match(await $('.vi-coordinates').innerText(),/4, 1/);
          if(id==='18')assert.match(await $('.vi-origin-plot > svg').getAttribute('aria-label'),/原點/);
          await $('.vn-root audio').evaluate(a=>{a.currentTime=a.duration-.105});
        }else{
          if(await dock.getAttribute('data-step')==='task')assert.equal(await dock.locator('.vn-main').innerText(),'繼續聽');
          await dock.locator('.vn-main').click();
        }
      }
      for(const id of ['translate','07','chooseY','shift','exampleResult','workPQ','join','goBack','23']){
        assert.ok(seen.includes(id),'expected '+id+' in '+seen);
      }
      assert.deepEqual(await state(),before);
      assert.equal(await progress(),'0');
      assert.equal(await $('.vn-dock').count(),0);
      assert.ok(requests.every(url=>url.includes('/f1/')));
      console.log('PASS optional narration without any answers or progress');
    }
  }finally{await page.close()}
}

try{
  for(const width of [1360,390,320])await visit(width);
  assert.deepEqual(errors,[]);
}finally{await browser.close()}
