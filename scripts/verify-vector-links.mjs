import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { chromium } from 'playwright-core';

const base=process.argv[2]||'http://127.0.0.1:5173';
const url=base.replace(/\/$/,'')+'/#/book/vector-combinations-a/1';
const exe=[process.env.CHROME_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/usr/bin/chromium','/usr/bin/google-chrome'].find(x=>x&&existsSync(x));
const browser=await chromium.launch({executablePath:exe,args:['--mute-audio']});

async function check(width,height){
  const mobile=width<700;
  const page=await browser.newPage({viewport:{width,height},hasTouch:mobile,
    reducedMotion:width===390?'reduce':'no-preference'});
  page.setDefaultTimeout(11000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const $=s=>page.locator(s).first();
  const plot='.vi-plane > svg',triangle='.vi-triangle > svg';
  const audio=$('.vn-root audio'),dock=$('.vn-dock');
  const center=sel=>$(sel).evaluate(n=>n.scrollIntoView({block:'center',behavior:'instant'}));
  const tap=async(sel)=>{
    await center(sel);
    if(mobile)await $(sel).tap();else await $(sel).click();
  };
  const point=async(sel,x,y)=>{
    await center(sel);
    const xy=await $(sel).evaluate((svg,[x,y])=>{
      const pt=new DOMPoint(x,y).matrixTransform(svg.getScreenCTM());
      return [pt.x,pt.y];
    },[x,y]);
    if(mobile)await page.touchscreen.tap(...xy);else await page.mouse.click(...xy);
  };
  const shown=async sel=>{
    await page.waitForFunction(s=>{
      const box=document.querySelector(s)?.getBoundingClientRect();
      const bottom=document.querySelector('.vn-dock')?.getBoundingClientRect().top??innerHeight;
      return box&&box.top>=48&&box.bottom<=bottom;
    },sel,{timeout:3200});
  };
  const match=async(key,word,target)=>{
    assert.equal(await $(word).getAttribute('data-lit'),'true',word);
    assert.equal(await $('.vector-guide').getAttribute('data-point'),key);
    await shown(target);
    // A term can enter the viewport a few frames before the glide ends.
    // Do not scroll the test page again until its position has settled.
    await page.evaluate(()=>new Promise(resolve=>{
      let last=scrollY,frames=0;
      function tick(){
        frames=last===scrollY?frames+1:0;
        last=scrollY;
        if(frames>=5)resolve();else requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    }));
    await shown(target);
  };
  const status=async(file,state='speak')=>page.waitForFunction(([file,state])=>{
    const dock=document.querySelector('.vn-dock'),a=document.querySelector('.vn-root audio');
    return dock?.dataset.file===file&&dock.dataset.status===state&&
      (state!=='speak'||(!a.paused&&a.currentTime>0&&Number.isFinite(a.duration)));
  },[file,state]);
  const toggle=()=>$('.vn-dock .vn-main').click();
  const stop=()=>$('.vn-dock [aria-label="停止伴讀"]').click();
  const read=()=>audio.evaluate(a=>[a.currentSrc,a.currentTime,a.paused]);
  const progress=()=>$('[role=progressbar]').getAttribute('aria-valuenow');
  try{
    await page.goto(url);
    await $('.vn-entry').waitFor();
    const start='button[data-link=start]',end='button[data-link=end]';
    await point('.vn-street',90,55);
    await match('north','button[data-link=north]','button[data-link=north]');
    await tap(start);await match('start',start,plot);
    await point(plot,191,107);await match('end',end,end);
    await tap('.vi-notation button[data-link=size]');
    await match('size','.vi-notation button[data-link=size]',plot);
    if(!mobile){
      await page.keyboard.press('Escape');
      await $(start).focus();await page.keyboard.press('Enter');
      await match('start',start,plot);
      await page.keyboard.press('Escape');
      assert.equal(await $(start).getAttribute('data-lit'),'false');
    }
    // Hovering protects the narrator's cue. An intentional tap may take over.
    await tap('.vn-entry button');await status('01');
    if(!mobile){
      await $('button[data-link=north]').hover();
      assert.equal(await $('button[data-link=north]').getAttribute('data-lit'),'false');
      await status('01');
    }
    await tap('button[data-link=east]');await status('01','paused');
    await match('east','button[data-link=east]','.vn-street');
    await stop();
    await tap('.vi-plane .vi-actions button');
    const coords=()=>$('.vi-coordinates b').textContent();
    const before=await coords();
    await point(plot,134,145);
    await match('arrow','.vi-notation button[data-link=arrow]','.vi-notation button[data-link=arrow]');
    assert.equal(await coords(),before,'blue arrow moved the green vector');
    await tap('.vi-plane .vi-actions button');
    await point(plot,77,183);
    await match('start',start,start);
    assert.equal(await $('.vi-plane .vi-actions button').isDisabled(),true);
    await point(plot,343,145);await tap('.vi-plane .vi-actions button');
    await $('.vi-triangle').waitFor();
    const y='.vi-turn p button[data-link=y]',x='.vi-given p button[data-link=x]';
    await point(triangle,220,45);
    await match('to','button[data-link=to]','button[data-link=to]');
    await tap(x);await match('x',x,triangle);
    await point(triangle,220,153);await match('y',y,y);
    await tap('.vi-contrast');
    await point(plot,305,107);
    await match('where','#investigation > p [data-link=where]','#investigation > p [data-link=where]');
    await tap('[data-vn-from="11"]');await status('find');
    await audio.evaluate(a=>a.currentTime=a.duration-.1);
    await status('11');
    await page.waitForTimeout(650);
    await toggle();await status('11','paused');
    const paused=await read();
    const value=await progress();
    await tap(y);await match('y',y,triangle);
    assert.equal(await $('.vi-triangle').getAttribute('data-focus'),'y');
    await point(triangle,132,237);await match('x',x,x);
    await tap(start);await match('start',start,plot);
    assert.equal(await $('.vi-triangle').getAttribute('data-focus'),'');
    assert.deepEqual(await read(),paused);
    assert.equal(await progress(),value);
    await toggle();await status('11','returning');
    assert.deepEqual(await read(),paused);
    if(!mobile){
      await page.mouse.wheel(0,150);
      await status('11','paused');
      await toggle();
    }
    await status('11');
    const resumed=await read();
    assert.equal(resumed[0],paused[0]);
    assert.ok(resumed[1]>=paused[1]&&resumed[1]-paused[1]<.55);
    await shown(triangle);
    assert.equal(await $('.vi-triangle').getAttribute('data-focus'),'x');
    await toggle();await status('11','paused');
    await tap('[aria-label="5 減 1"]');
    assert.equal(await $('.vo-eval').getAttribute('data-result'),'right');
    await status('11','paused');
    await stop();
    await tap('.vi-pair button[data-link=y]');await match('y','.vi-pair button[data-link=y]',triangle);
    await center('#reason');
    await $('.vi-distance').waitFor();
    await tap('.vi-distance button[data-link=length]');
    await match('length','.vi-distance button[data-link=length]',triangle);
    await point(triangle,89,40);
    await match('route','.vi-distance button[data-link=route]','.vi-distance button[data-link=route]');
    await center('.vi-rules');
    await $('.vi-origin').waitFor();
    await tap('.vi-origin-plot .c3-choice');
    const op='.vi-position p button[data-link=op]';
    await point('.vi-origin-plot > svg',162,121);
    await match('op',op,op);
    await tap('.vi-origin-plot .c3-choice');
    await tap(op);await match('op',op,'.vi-origin-plot > svg');
    assert.match(await $('.vi-origin-plot .c3-choice').innerText(),/移到原點/);
    assert.equal(await dock.count(),0);
    assert.ok(await audio.evaluate(a=>a.paused&&!a.hasAttribute('src')));
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    assert.deepEqual(errors,[]);
    console.log('PASS links, pause, resume and answers',width,height);
  }catch(err){
    if(process.env.GUIDE_SHOTS)await page.screenshot({path:process.env.GUIDE_SHOTS+'/links'+width+'.png'});
    console.error(width,await $('.vector-guide').getAttribute('data-point'),errors);
    throw err;
  }finally{await page.close()}
}
try{
  const results=await Promise.allSettled([check(1360,768),check(390,844),check(320,568)]);
  for(const r of results)if(r.status==='rejected')console.error(r.reason);
  if(results.some(r=>r.status==='rejected'))process.exitCode=1;
}finally{await browser.close()}
