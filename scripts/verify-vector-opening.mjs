import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { chromium } from 'playwright-core';

// Run against the same local Vite instance as verify-chapter3.mjs. Seek near the
// end of each real clip instead of faking its ended event or granting any answers.
const base=process.argv[2]||'http://127.0.0.1:5173';
const url=base.replace(/\/$/,'')+'/#/book/vector-combinations-a/1';
const exe=[process.env.CHROME_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/usr/bin/chromium','/usr/bin/google-chrome'].find(x=>x&&existsSync(x));
const browser=await chromium.launch({executablePath:exe,args:['--mute-audio']});
const errors=[];
async function session(width){
  const page=await browser.newPage({viewport:{width,height:width===320?568:width===1360?768:844},hasTouch:width<700,
    reducedMotion:width===390?'reduce':'no-preference'});
  page.setDefaultTimeout(10000);
  const mp3=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{if(r.url().includes('/audio/vector-basics/'))mp3.push(r.url())});
  const $=s=>page.locator(s);
  const dock=$('.vn-dock'),audio=$('.vn-root audio');
  const name=text=>page.getByRole('button',{name:text,exact:true});
  const main=()=>dock.locator('.vn-main').click();
  const opened=async()=>{
    await page.goto(url);
    await $('.vn-entry').waitFor();
    assert.equal(await $('.vn-entry button').count(),1);
    assert.equal(await $('.vi figure .vn-listen,.vi-endpoint .vn-listen').count(),0);
    assert.equal(await $('.vn-street').count(),1);
    await name('聲音設定').click();
    assert.equal(await $('.vn-preferences select').first().inputValue(),'off');
    assert.equal(await $('.vn-preferences').getByText(/男聲/).count(),0);
    if(width!==1360)await $('.vn-preferences select').first().selectOption('full');
    await name('關閉設定').click();
    assert.equal(await dock.count(),0);
    assert.equal(mp3.length,0);
  };
  const wait=async(file,status='speak')=>{
    try{
      await page.waitForFunction(({file,status})=>{
        const bar=document.querySelector('.vn-dock'),a=document.querySelector('.vn-root audio');
        return bar?.dataset.file===file&&bar.dataset.status===status&&
          (status!=='speak'||(!a.paused&&a.currentTime>0&&isFinite(a.duration)));
      },{file,status});
    }catch(err){
      const found=await dock.count()?await dock.getAttribute('data-file')+' '+await dock.innerText():'no player';
      throw new Error('Expected '+file+' '+status+'; found '+found+' '+err.message);
    }
    assert.ok(await dock.evaluate(n=>n.getBoundingClientRect().left>=0&&n.scrollWidth<=n.clientWidth+1),'dock overflow');
  };
  async function finish(file){
    await wait(file);
    await audio.evaluate(a=>{a.currentTime=a.duration-.105});
  }
  const off=async()=>{await name('停止伴讀').click();await dock.waitFor({state:'detached'});assert.ok(await audio.evaluate(a=>a.paused&&!a.hasAttribute('src')))};
  const progress=()=>$('[role=progressbar]').getAttribute('aria-valuenow');
  return {page,$,mp3,audio,dock,name,main,opened,wait,finish,off,progress};
}

async function guideTest(width){
  const {page,$,mp3,audio,dock,name,main,opened,wait,finish,off,progress}=await session(width);
  const plot=$('.vi-plane > svg'),button=$('.vi-plane .vi-actions button:not(.vi-contrast)');
  const shot=async key=>{if(process.env.GUIDE_SHOTS)await page.screenshot({path:process.env.GUIDE_SHOTS+'/'+key+width+'.png'})};
  const status=async key=>{await wait(key,'waiting');await shot(key)};
  let origin;
  async function stable(){
    const pos=await plot.boundingBox(),control=await button.boundingBox();
    const bar=await dock.boundingBox();
    origin??=pos.y;
    assert.ok(Math.abs(pos.y-origin)<2,'figure moved '+origin+' -> '+pos.y);
    assert.ok(pos.y>=47&&control.y+control.height<bar.y,'controls covered '+[width,pos.y,control.y+control.height,bar.y]);
  }
  async function play(...ids){
    for(const id of ids){
      await wait(id);await shot(id);
      if(id==='arrive'||origin)await stable();
      if(id==='03'){
        await audio.evaluate(a=>{a.currentTime=4.1});
        await $('.vo-symbols [data-lit=true]').waitFor();
        assert.match(await $('.vo-symbols [data-lit=true]').innerText(),/長度/);
      }
      if(id==='05'&&width!==1360)assert.match(await $('.vn-caption').innerText(),/3 格/);
      await audio.evaluate(a=>{a.currentTime=a.duration-.105});
    }
  }
  const point=async(x,y)=>plot.evaluate((el,[x,y])=>{
    const p=new DOMPoint(39+38*(x+4),31+38*(4-y)).matrixTransform(el.getScreenCTM());
    return [p.x,p.y];
  },[x,y]);
  async function place(x,y){await page.mouse.click(...await point(x,y))}
  try {
    await opened();
    assert.equal(await progress(),'0');
    await $('.vn-entry button').click();
    await wait('01');
    await audio.evaluate(a=>{a.currentTime=1.85});
    if(width!==1360)await page.waitForFunction(()=>document.querySelector('.vn-caption')?.textContent.includes('3 公里'));
    else assert.equal(await $('.vn-caption').count(),0);
    await main();await wait('01','paused');await main();
    await finish('01');await status('think');
    await page.waitForTimeout(750);await wait('think','waiting');
    const early=width===1360;
    await main();await play('02','bridge','arrive','03');
    if(early){await wait('slide');await button.click();await finish('slide')}
    else {await play('slide');await status('translate');await stable();await button.click()}
    await play('04','05');
    if(early)await wait('try');
    else {await play('try');await status('drag')}
    await stable();
    await page.mouse.move(...await point(-1,-2));await page.mouse.down();
    await page.mouse.move(...await point(-2,-1),{steps:6});
    if(early){await finish('try');await status('drag')}
    await page.waitForTimeout(900);
    await wait('drag','waiting');await page.mouse.up();
    await play('same');
    if(early){
      await wait('draw');await button.click();await finish('draw');
      await wait('06');await place(4,1);await finish('06');
    }else{
      await play('draw');await status('build');await stable();await button.click();
      await play('06');await status('place');await stable();
      assert.equal(await button.isDisabled(),true);
    }
    if(width!==1360){
      if(width===320){
        await place(1,-1);await status('check');await button.click();
        await play('count');await status('retry');
      }
      await place(3,2);await status('check');await button.click();
      await play('turn');await status('retry');await stable();
      await place(4,0);await status('check');await button.click();await wait('xok');
      assert.equal(mp3.filter(x=>x.endsWith('/07.mp3')).length,0);
    }
    if(!early)await place(4,1);
    await status('check');await button.click();
    await play(width===1360?'yes':'ok','07','ask','08','09','sum');
    {
      await play('compare','10','change');
      origin=null;
      const fig=$('.vi-triangle'),controls=$('.vo-y .vi-actions');
      const testFrame=async(target,buttons)=>{
        const frame=await target.boundingBox();
        const area=await buttons.boundingBox(),bar=await dock.boundingBox();
        assert.ok(frame.y>=46&&area.y+area.height<=bar.y,'outside viewport '+[frame.y,area.y+area.height,bar.y]);
        return frame.y;
      };
      await wait('find');
      const lockedY=await testFrame(fig,controls);
      await play('find');
      if(width===390){
        await wait('11');await page.waitForTimeout(450);
        await main();await wait('11','paused');
        const at=await audio.evaluate(a=>a.currentTime);
        const y=$('.vi-turn p button[data-link=y]');
        await y.tap();
        await page.waitForFunction(()=>document.querySelector('.vi-triangle').dataset.focus==='y');
        assert.equal(await y.getAttribute('data-lit'),'true');
        await $('.vi-notation button[data-link=arrow]').tap();
        assert.equal(await $('.vi-plane').getAttribute('data-focus'),'arrow');
        assert.equal(await audio.evaluate(a=>a.currentTime),at);
        await main();await wait('11','returning');
        assert.ok(await audio.evaluate(a=>a.paused));
        await wait('11');
        assert.ok(Math.abs(await audio.evaluate(a=>a.currentTime)-at)<.5);
        assert.equal(await fig.getAttribute('data-focus'),'x');
        await testFrame(fig,controls);
        origin=null;
      }
      await play('11','12');
      if(early){
        await wait('pick');await name('5 減 1').click();await finish('pick');
        await play('good');
      }else{
        await play('pick');await status('chooseY');
        await name('1 減 5').click();
        await wait('negative');
        await shot('negative');
        assert.match(await $('.vo-eval').innerText(),/−4/);
        assert.ok(!mp3.some(x=>x.endsWith('/13.mp3')));
        if(width===320){await finish('negative');await status('retryY')}
        if(width===390){
          await main();await wait('negative','paused');
          await name('5 減 1').click();await wait('negative','paused');
          assert.equal(await $('.vo-eval').getAttribute('data-result'),'right');
          await main();await finish('negative');
        }else await name('5 減 1').click();
        await play('fix');
      }
      await play('13','route','14');
      await status('thinkLength');
      await page.waitForTimeout(1050);
      await wait('thinkLength','waiting');
      assert.match(await $('.vo-distance').textContent(),/？/);
      assert.ok(!mp3.some(x=>x.endsWith('/15.mp3')));
      assert.ok(Math.abs(lockedY-await testFrame(fig,controls))<2,'figure jumped');
      await main();await play('straight');
      await wait('15');
      assert.match(await $('.vo-distance').textContent(),/？/);
      await play('15','rule');
      assert.match(await $('.vo-distance').textContent(),/= 5/);
      assert.ok(Math.abs(lockedY-await testFrame(fig,controls))<2,'figure jumped at answer reveal');
      await wait('16');await testFrame($('.vi-rules'),$('.vi-rules'));
      await play('16','originIntro','17');
      const move=$('.vi-origin-plot .c3-choice');
      await wait('move');
      const initial=await testFrame($('.vi-origin-plot > svg'),move);
      if(early){await move.click();await finish('move')}
      else {await play('move');await status('shift');assert.ok(!mp3.some(x=>x.endsWith('/18.mp3')));await move.click()}
      await play('sameMove','18','why');
      assert.ok(Math.abs(initial-await testFrame($('.vi-origin-plot > svg'),move))<2,'origin plot jumped');
      assert.match(await move.innerText(),/回到平移前/);
      assert.ok(Array.from({length:18},(_,i)=>String(i+1).padStart(2,'0')).every(f=>mp3.some(x=>x.endsWith('/f1/'+f+'.mp3'))));
      {
        const beforeExample=await progress();
        for(const [id,line] of [['exampleRead','problem'],['exampleOrder','order'],['exampleX','difference'],
          ['exampleY','difference'],['exampleNorm','length'],['exampleResult','result']]){
          await wait(id);
          const current=$('.worked-line[aria-current=step]');
          assert.equal(await current.getAttribute('data-line'),line);
          await testFrame(current,current);
          await testFrame($('.ve-triangle'),$('.ve-triangle'));
          const last=id==='exampleY'?'pair':id==='exampleNorm'?'squares':null;
          if(last){
            await audio.evaluate(a=>{a.currentTime=a.duration-.8});
            await $('.worked-line[data-line='+last+'][aria-current=step]').waitFor();
            await testFrame(current,current);
          }
          await finish(id);
        }
        assert.equal(await progress(),beforeExample);
        await play('practice');await status('workPQ');
        assert.equal(await $('.vi-variant').count(),1);
        const study=mp3.length;
        assert.ok(await audio.evaluate(a=>a.paused&&!a.hasAttribute('src')));
        const solve=async selector=>{
          const section=$(selector);
          const bank=section.locator('.vi-bank button'),confirm=section.locator('.vi-confirm button');
          const fill=async indices=>{for(const i of indices)await bank.nth(i).click();await confirm.click()};
          if(!early){
            await fill([0,2,3,1]);
            assert.ok(await section.locator('[data-slot="2"]').isDisabled());
            assert.equal(await section.locator('.vi-instruction').getAttribute('data-retry'),'true');
            for(const i of [0,1])await section.locator('[data-slot]').nth(i).click();
            await fill([2,0]);
          }else await fill([2,0,3,1]);
        };
        await solve('.vt-practice');
        {
          const lengths=$('.vf-length-pq .c3-choice');
          for(const i of [0,2]){
            await lengths.nth(i).click();
            assert.equal(await $('.vf-length-pq .vf-note').getAttribute('data-error'),'true');
            assert.equal(await $('.vf-options').count(),1);
          }
          assert.equal(mp3.length,study,'no voice during the first exercise');
          await lengths.nth(1).click();
        }
        const diagram=$('.vt-figure > svg'),join=$('.vt-move button').nth(1);
        const reverse=$('.vt-turn');
        await play('19');
        assert.ok(await reverse.isDisabled());
        assert.doesNotMatch(await $('.vi-variant').innerText(),/一半|減半|原來的去程/);
        if(early){await wait('near');await join.click();await finish('near')}
        else{
          await play('near');await status('join');await testFrame(diagram,join);
          assert.ok(!mp3.some(x=>x.endsWith('/21.mp3')));
          if(width===390){
            const xy=await diagram.evaluate(svg=>[[212,22],[98,174]].map(([x,y])=>{
              const p=new DOMPoint(x,y).matrixTransform(svg.getScreenCTM());
              return [p.x,p.y];
            }));
            await page.mouse.move(...xy[0]);await page.mouse.down();
            await page.mouse.move(...xy[1],{steps:10});
            await wait('join','waiting');
            await page.mouse.up();
          }else await join.click();
        }
        await play('21');await status('goBack');
        const locked=await testFrame(diagram,reverse);
        await reverse.click();
        if(width===390){
          await wait('22');await page.waitForTimeout(370);
          const word=$('[data-glossary="反向量"]');
          await word.evaluate(n=>n.scrollIntoView({block:'center',behavior:'instant'}));
          await word.tap();await wait('22','paused');
          const frozen=await audio.evaluate(a=>a.currentTime);
          await $('.rg-card[data-card="反向量"]').waitFor();await page.keyboard.press('Escape');
          await $('.vt-notes p button[data-link=reverse]').tap();
          assert.equal(await $('.vt-figure').getAttribute('data-focus'),'reverse');
          assert.equal(await audio.evaluate(a=>a.currentTime),frozen);
          await main();await wait('22');assert.ok(Math.abs(await audio.evaluate(a=>a.currentTime)-frozen)<.6);
        }
        await play('22');
        await wait('23');
        assert.match(await diagram.getAttribute('aria-label'),/\(0, 0\)，長度 0/);
        const afterReverse=await testFrame(diagram,reverse);
        assert.ok(Math.abs(locked-afterReverse)<2,'reversal moved figure '+locked+' -> '+afterReverse);
        await finish('23');
        await dock.waitFor({state:'detached'});
        assert.ok(Math.abs(afterReverse-await diagram.evaluate(el=>el.getBoundingClientRect().top))<2);
        assert.ok(await audio.evaluate(a=>a.paused&&!a.hasAttribute('src')));
        const atHandoff=mp3.length;
        const practice=$('.vi-practice');
        assert.equal(await practice.locator('.vn-listen').count(),0);
        assert.equal(await $('[aria-label="台灣黑熊導師"],.vt-question').count(),0);
        assert.notEqual(await progress(),'100');
        {
          const cards=$('.vf-options button'),check=$('.vf-match-result button');
          await cards.nth(0).click();await check.click();
          assert.match(await $('.vf-match .vf-note').innerText(),/還有一支/);
          for(const [index,message] of [[1,/乙/],[2,/丙/]]){
            await cards.nth(index).click();await check.click();
            assert.match(await $('.vf-match .vf-note').innerText(),message);
            await cards.nth(index).click();
          }
          await cards.nth(3).click();await check.click();
        }
        const test=$('#transfer .numeric-check');
        const fields=test.locator('input'),verify=test.locator('.nc-submit');
        await fields.nth(0).fill('-8');await fields.nth(1).fill('-6');await fields.nth(2).fill('10');
        await verify.click();
        assert.match(await test.innerText(),/填的是位移/);
        assert.equal(await fields.nth(2).getAttribute('readonly'),'');
        assert.notEqual(await progress(),'100');
        await fields.nth(0).fill('-6');await fields.nth(1).fill('-7');
        await verify.click();
        await $('.vf-review').waitFor();
        assert.equal(await progress(),'100');
        assert.equal(await dock.count(),0);
        assert.equal(await practice.locator('.vn-listen').count(),0);
        assert.equal(mp3.length,atHandoff,'silent practice must not request any audio');
        assert.ok(!mp3.some(x=>/\/(?:2[6-9]|3[0-5])[ab]?\.mp3$|\/final8\//.test(x)));
        await $('[data-vn-from="35"]').click();await play('35');
        await dock.waitFor({state:'detached'});
        assert.equal(await progress(),'100');
        assert.ok(mp3.some(x=>x.endsWith('/third9/near.mp3')));
        assert.ok(!mp3.some(x=>/\/(?:20|24|25|newtrip)\.mp3$/.test(x)));
        for(const i of [19,21,22,23])assert.ok(mp3.some(x=>x.endsWith('/f1/'+i+'.mp3')),'missing clip '+i);
      }
    }
    assert.equal(await $('.vi-contrast').getAttribute('aria-pressed'),'false','the demonstration leaves the original diagram intact');
    assert.equal(await dock.count(),0);
    assert.ok(mp3.every(x=>x.includes('/f1/')&&!x.endsWith('/36.mp3')));
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
    const saved=await progress();
    await $('[data-vn-from="3"]').click();await wait('arrive','arrive');await off();
    await page.waitForTimeout(1250);
    assert.equal(await progress(),saved);
    assert.ok(await audio.evaluate(a=>a.paused&&!a.hasAttribute('src')));
    console.log('PASS guided concepts, silent practice, optional recap',width,mp3.length,'audio requests');
  }catch(err){
    await shot('failure');
    throw new Error([width,await dock.getAttribute('data-file',{timeout:500}).catch(()=>'-'),err.stack].join(' '));
  }finally{await page.close()}
}
try{
  const results=await Promise.allSettled([1360,390,320].map(guideTest));
  for(const r of results)if(r.status==='rejected')errors.push(r.reason.message);
  assert.deepEqual(errors,[]);
}finally{await browser.close()}
