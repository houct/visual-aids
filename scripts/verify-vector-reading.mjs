import { strict as assert } from 'node:assert';
import { existsSync } from 'node:fs';
import { chromium } from 'playwright-core';

const base=process.argv[2]||'http://127.0.0.1:5173';
const full=process.argv.includes('--full35');
const third=full||process.argv.includes('--first27');
const url=base+'/'+(full?'':'?guide='+(third?'first27':'first18'))+'#/book/vector-combinations-a/1';
const exe=[process.env.CHROME_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/usr/bin/chromium','/usr/bin/google-chrome'].find(x=>x&&existsSync(x));
const browser=await chromium.launch({executablePath:exe,args:['--mute-audio']});

// Start as a reader. No microphone, speech synthesis or autoplay. Touch the
// actual plot and controls before testing the hand-off to and from narration.
async function check(width,height){
  const mobile=width<700;
  const page=await browser.newPage({viewport:{width,height},hasTouch:mobile,reducedMotion:width===390?'reduce':'no-preference'});
  page.setDefaultTimeout(6500);
  const $=s=>page.locator(s).first();
  const center=s=>$(s).evaluate(n=>n.scrollIntoView({block:'center',behavior:'instant'}));
  const activate=s=>mobile?$(s).tap():$(s).click();
  const tap=async s=>{await center(s);await activate(s)};
  const shot=async name=>{if(process.env.GUIDE_SHOTS)await page.screenshot({path:process.env.GUIDE_SHOTS+'/dual-'+name+width+'.png'})};
  const errors=[],audioRequests=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{if(r.url().includes('/audio/vector-basics/'))audioRequests.push(r.url())});
  const select=id=>'button[data-glossary="'+id+'"]';
  const tip='.rg-card',plot='.vi-plane > svg';
  const geom=sel=>$(sel).evaluate(el=>{
    const r=el.getBoundingClientRect();
    return [scrollY,r.left,r.top,r.width,r.height,el.closest('p')?.offsetHeight];
  });
  const lookup=async(id,method='click',keep=false)=>{
    const s=select(id);
    await $(s).waitFor();
    // Measure card placement after the preceding chapter reveal, so that
    // the reader is comparing the same paragraph at rest.
    await $(s).evaluate(async n=>{
      const animations=[];
      for(let el=n;el;el=el.parentElement)animations.push(...el.getAnimations());
      await Promise.allSettled(animations.map(a=>a.finished));
    });
    await center(s);await page.waitForTimeout(180);
    const before=await geom(s);
    if(method==='hover')await $(s).hover();
    else if(method==='keyboard'){await $(s).focus();await page.keyboard.press('Enter')}
    else await activate(s);
    await $(tip).waitFor();await page.waitForTimeout(280);
    assert.equal(await page.locator(tip).count(),1);
    assert.equal(await $(tip).getAttribute('data-card'),id);
    assert.ok(await $(tip+' > svg').isVisible());
    assert.ok(await $(tip).evaluate(n=>{
      const r=n.getBoundingClientRect();
      const bottom=document.querySelector('.vn-dock')?.getBoundingClientRect().top??innerHeight;
      return r.left>=0&&r.right<=innerWidth&&r.top>=46&&r.bottom<=bottom&&n.scrollWidth<=n.clientWidth+1&&n.scrollHeight<=n.clientHeight+1;
    }),id+' clipped or covered');
    assert.deepEqual(await geom(s),before,id+' moved on lookup');
    if(id==='向量')assert.equal(await page.locator(tip+' .katex').count(),0);
    await shot(id);
    if(keep)return;
    if(method==='hover')await page.mouse.move(1,1);
    else if(mobile)await page.touchscreen.tap(3,155);
    else await page.keyboard.press('Escape');
    await $(tip).waitFor({state:'detached'});
    assert.deepEqual(await geom(s),before,id+' moved on close');
  };
  const state=mode=>page.waitForFunction(m=>document.querySelector('.vn-dock')?.dataset.status===m,mode);
  try{
    await page.goto(url);
    await $('.vn-entry').waitFor();
    await page.evaluate(()=>document.fonts.ready);
    await lookup('向量',mobile?'click':'hover');
    await lookup('有向線段',mobile?'click':'keyboard');
    await tap('.vi-plane .vi-actions button');
    await lookup('位移');
    await tap('.vi-plane .vi-actions button');
    await center(plot);
    const xy=await $(plot).evaluate(svg=>{
      const p=new DOMPoint(343,145).matrixTransform(svg.getScreenCTM());
      return [p.x,p.y];
    });
    if(mobile)await page.touchscreen.tap(...xy);else await page.mouse.click(...xy);
    await tap('.vi-plane .vi-actions button');
    await $('.vi-triangle').waitFor();
    await lookup('分量');
    await center('.vi-triangle');
    await shot('question');
    const q=await $('.rg-prompt').boundingBox(),choices=await $('.vo-y .vi-actions').boundingBox();
    assert.ok(q.y>=48&&q.y+q.height<=choices.y&&choices.y+choices.height<=height,'detached prompt');
    assert.equal(await page.locator('[aria-label="5 減 1"]').count(),1);
    const button='[aria-label="5 減 1"]',y=async()=>(await $(button).boundingBox()).y;
    const originalY=await y();
    await activate('[aria-label="1 減 5"]');
    assert.equal(await $('.vo-eval').getAttribute('data-result'),'wrong');
    assert.ok(Math.abs(await y()-originalY)<2,'error moved choice');
    await activate(button);
    assert.equal(await $('.vo-eval').getAttribute('data-result'),'right');
    assert.ok(Math.abs(await y()-originalY)<2,'answer moved choice');
    await center('#reason');await $('.vi-distance').waitFor();
    await lookup('畢氏定理');
    await center('.vi-rules');
    await tap('.vi-origin-plot .c3-choice');
    await lookup('位置向量');
    assert.equal(await page.locator('[data-glossary]').count(),6);
    if(third){
      const revealPair=async(id,text,svg,x,y)=>{
        const word=text+' button[data-link="'+id+'"]';
        await tap(word);
        const visible=async selector=>page.waitForFunction(selector=>{
          const box=document.querySelector(selector).getBoundingClientRect();
          return box.top>=46&&box.bottom<=innerHeight;
        },selector);
        await visible(svg);await page.waitForTimeout(210);
        assert.equal(await $(word).getAttribute('data-lit'),'true',id+' did not highlight');
        assert.equal(await $(svg+' [data-link="'+id+'"]').getAttribute('data-lit'),'true',id+' missing plot highlight');
        await page.keyboard.press('Escape');
        await center(svg);await page.waitForTimeout(150);
        const xy=await $(svg).evaluate((svg,[x,y])=>{
          const p=new DOMPoint(x,y).matrixTransform(svg.getScreenCTM());
          return [p.x,p.y];
        },[x,y]);
        if(mobile)await page.touchscreen.tap(...xy);else await page.mouse.click(...xy);
        await visible(word);
        assert.equal(await $(word).getAttribute('data-lit'),'true',id+' did not return to text');
        await page.keyboard.press('Escape');
      };
      await tap('.vt-move button:nth-child(2)');
      assert.match(await $('.vt-values').innerText(),/長度 2.5/);
      await tap('.vt-move button:last-child');
      await lookup('零向量');
      await tap('.vt-move button:first-child');
      await tap('.vt-directions button:last-child');
      await lookup('反向量');
      await lookup('相反數');
      assert.equal(await page.locator('[data-glossary]').count(),9);
      await revealPair('reverse','.vt-notes','.vt-figure > svg',155,98);
      await revealPair('tripX','.vt-trip','.vt-return-plot',73,13);
      await tap('.vt-options button:nth-child(2)');
      await revealPair('backX','.vt-question','.vt-return-plot',76,120);
      await revealPair('backY','.vt-question','.vt-return-plot',23,66);
      await revealPair('pPoint','.vt-practice','.vt-pq',66,16);
      await revealPair('pqY','.vt-work','.vt-pq',190,78);
      for(const i of [3,1,4,2])await tap('.vt-calc .vi-bank button:nth-child('+i+')');
      await tap('.vt-calc .vi-confirm button');
      await revealPair('pqX','.vt-explain','.vt-pq',200,16);
      if(full){
        await lookup('向量的長度');
        await revealPair('lenPQ','.vf-length-pq','.vf-length-pq svg',58,58);
      }
      await tap('[data-practice="1"] .vi-length .vi-actions button:nth-child(2)');
      assert.match(await $(full?'.vf-length-pq .vf-note':'[data-practice="1"] .vi-length .c3-solution').textContent(),/13/);
      if(full){
        await lookup('相等向量');
        await revealPair('aimX','.vf-target','.vf-target svg',33,54);
        for(const i of [1,4])await tap('.vf-options button:nth-child('+i+')');
        await tap('.vf-match-result button');
        await tap('.vf-options button:nth-child(3)');
        assert.equal(await $('.vf-note button[data-link=card2]').getAttribute('data-lit'),'true');
        assert.equal(await $('.vf-options button:nth-child(3)').getAttribute('aria-pressed'),'false');
        await lookup('平移');
        await revealPair('pointB','.vf-build','.vf-build .vf-plot',42,14);
        await revealPair('lastX','.vf-build','.vf-build .vf-plot',145,126);
        for(const i of [2,1,4,3])await tap('.vf-build .vi-bank button:nth-child('+i+')');
        await tap('.vf-build .vi-confirm button');
        await center('.vf-grid');await $('.vf-grid').focus();
        for(const key of ['ArrowLeft','ArrowLeft','ArrowLeft','ArrowUp','ArrowUp','ArrowUp','ArrowUp'])
          await page.keyboard.press(key);
        await tap('.vf-place .vi-confirm button');
        await revealPair('endD','.vf-answer','.vf-grid',153,69);
        await revealPair('destY','.vf-answer','.vf-grid',153,151);
        await revealPair('lenCD','.vf-length-cd','.vf-length-cd svg',71,53);
        await tap('.vf-length-cd .c3-choice:last-child');
        await revealPair('diffCD','.vf-review','.vf-review svg',100,98);
        await revealPair('compareCD','.vf-review','.vf-review svg',141,59);
        assert.equal(await page.locator('[data-glossary]').count(),12);
        assert.equal(await $('[role=progressbar]').getAttribute('aria-valuenow'),'100');
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      }
    }
    assert.equal(await page.locator('[data-link] [data-glossary],[data-glossary] [data-link]').count(),0);
    assert.equal(await page.locator('.vn-dock').count(),0);
    assert.equal(audioRequests.length,0);
    const progress=()=>$('[role=progressbar]').getAttribute('aria-valuenow');
    const marked=await progress();
    // Speech owns hover. A direct lookup pauses the exact audio element.
    await tap('.vn-entry button');await state('speak');
    await page.waitForTimeout(520);
    if(!mobile){
      await $(select('向量')).hover();await page.waitForTimeout(320);
      assert.equal(await page.locator(tip).count(),0);
      await state('speak');
    }
    await lookup('向量','click',true);
    await state('paused');
    const read=()=>$('.vn-root audio').evaluate(a=>[a.currentSrc,a.currentTime,a.paused]);
    const pause=await read();assert.equal(pause[2],true);
    await page.keyboard.press('Escape');
    await lookup('分量','click',true);
    assert.deepEqual(await read(),pause);
    // Read the clock at the media event, before any screenshot or UI polling.
    await $('.vn-root audio').evaluate(a=>{
      a.addEventListener('playing',()=>{a.dataset.resumed=String(a.currentTime)},{once:true});
    });
    await activate('.vn-dock .vn-main');
    await $(tip).waitFor({state:'detached'});await state('speak');
    const resumed=await read();
    assert.equal(pause[0],resumed[0]);
    const started=Number(await $('.vn-root audio').getAttribute('data-resumed'));
    assert.ok(started>=pause[1]-.02&&started-pause[1]<.55,'audio resumed from '+started+' instead of '+pause[1]);
    await activate('[aria-label="停止伴讀"]');
    assert.equal(await progress(),marked);
    assert.equal(await $('.vo-eval').getAttribute('data-result'),'right');
    assert.deepEqual(errors,[]);
    console.log('PASS',width,full?12:third?9:6,'glossary cards, self-study, stable choices, audio hand-off');
  }catch(error){
    await shot('failed');
    console.error(width,error);
    process.exitCode=1;
  }finally{await page.close()}
}
try{await Promise.all([check(1360,768),check(390,844),check(320,568)])}
finally{await browser.close()}
