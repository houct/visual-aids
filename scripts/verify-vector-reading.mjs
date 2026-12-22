import { strict as assert } from 'node:assert';
import { existsSync } from 'node:fs';
import { chromium } from 'playwright-core';

const base=process.argv[2]||'http://127.0.0.1:5173';
const url=base.replace(/\/$/,'')+'/#/book/vector-combinations-a/1';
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
    assert.equal(await page.locator('[data-glossary]').count(),12);
    {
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
      assert.equal(await $('.vt-figure').count(),1);
      for(const [key,x,y] of [['exA',174,176],['exB',66,32],['exX',110,183],['exY',65,105],
        ['exVector',120,104],['exSquares',87,144],['exLength',145,91]]){
        await revealPair(key,'#apply .worked-example','.ve-triangle',x,y);
      }
      for(const i of [3,1,4,2])await tap('.vt-calc .vi-bank button:nth-child('+i+')');
      await tap('.vt-calc .vi-confirm button');
      await lookup('向量的長度');
      assert.equal(await page.locator('[data-practice="1"] svg[role=img]').count(),0);
      await tap('[data-practice="1"] .vi-length .vi-actions button:nth-child(2)');
      assert.match(await $('.vf-length-pq .vf-note').textContent(),/13/);
      assert.doesNotMatch(await $('.vi-variant').innerText(),/一半|減半/);
      await tap('.vt-move button:nth-child(2)');
      assert.match(await $('.vt-values').innerText(),/長度 0/);
      await lookup('零向量');
      await tap('.vt-turn');
      await lookup('反向量');
      await lookup('相反數');
      assert.equal(await page.locator('[data-glossary]').count(),12);
      await revealPair('reverse','.vt-notes','.vt-figure > svg',155,98);
      {
        await lookup('相等向量');
        await revealPair('fixed','#rehearsal','.v-pair-plots figure:last-child svg',119,105);
        await revealPair('moved','#rehearsal','.v-pair-plots figure:last-child svg',158,109);
        await revealPair('lampBE','.v-lamps','.v-lamps > svg',165,73);
        await revealPair('lampBD','.v-lamps','.v-lamps > svg',115,73);
        await revealPair('setAB','#backdrop .worked-solution','#backdrop .v-set-plot svg',155,82);
        await revealPair('setCD','#backdrop .worked-solution','#backdrop .v-set-plot svg',110,148);
        const back=page.locator('#practice-2 input');
        await back.first().fill('4+3');
        await back.last().fill('2-4');
        await tap('#practice-2 .nc-submit');
        assert.equal(await page.locator('#practice-2 input[readonly]').count(),2);
        await lookup('平移');
        const final=page.locator('#transfer .numeric-check');
        const fields=final.locator('input');
        assert.equal(await page.locator('#transfer svg[role=img]').count(),0);
        await fields.nth(0).fill('1+2');
        await fields.nth(1).fill('4-5');
        await tap('#transfer .nc-submit');
        assert.equal(await final.locator('input[readonly]').count(),2);
        assert.equal(await final.locator('.nc-solution').count(),1);
        await revealPair('diffCD','.vf-review','.vf-review svg',155,82);
        await revealPair('compareCD','.vf-review','.vf-review svg',67,60);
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
    console.log('PASS',width,12,'glossary cards, self-study, stable choices, audio hand-off');
  }catch(error){
    await shot('failed');
    console.error(width,error);
    process.exitCode=1;
  }finally{await page.close()}
}
try{await Promise.all([check(1360,768),check(390,844),check(320,568)])}
finally{await browser.close()}
