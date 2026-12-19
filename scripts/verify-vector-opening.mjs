import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { chromium } from 'playwright-core';

// Run against the same local Vite instance as verify-chapter3.mjs. Seek near the
// end of each real clip instead of faking its ended event or granting any answers.
const base=process.argv[2]||'http://127.0.0.1:5173';
const full=process.argv.includes('--full35');
const third=full||process.argv.includes('--first27');
const extended=third||process.argv.includes('--first18');
const url=base+'/'+(full?'':'?guide='+(third?'first27':extended?'first18':'first9'))+'#/book/vector-combinations-a/1';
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
    }catch(err){throw new Error('Expected '+file+' '+status+'; found '+await dock.getAttribute('data-file')+' '+await dock.innerText()+' '+err.message)}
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

async function pilot(width){
  const {page,$,mp3,audio,dock,name,main,opened,wait,finish,off,progress}=await session(width);
  const plot=$('.vi-plane > svg'),button=$('.vi-plane .vi-actions button');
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
    if(extended){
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
      if(!third){await play('finish');await status('end18')}
      assert.ok(Math.abs(initial-await testFrame($('.vi-origin-plot > svg'),move))<2,'origin plot jumped');
      assert.match(await move.innerText(),/回到平移前/);
      assert.ok(Array.from({length:18},(_,i)=>String(i+1).padStart(2,'0')).every(f=>mp3.some(x=>x.endsWith('/f1/'+f+'.mp3'))));
      if(third){
        const diagram=$('.vt-figure > svg'),join=$('.vt-move button').last();
        const restore=$('.vt-move button').first(),reverse=$('.vt-directions button').last();
        await play('fixed','19','20');
        if(early){await wait('near');await join.click();await finish('near')}
        else{
          await play('near');await status('join');await testFrame(diagram,reverse);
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
        await play('21','back');await status('restoreTip');
        const locked=await testFrame(diagram,reverse);
        await restore.click();await status('goBack');
        assert.ok(Math.abs(locked-await testFrame(diagram,reverse))<2,'B reset moved figure');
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
        await play('22','opposite');await status('thinkZero');
        assert.match(await $('.vt-example').innerText(),/\(0, 0\)/);
        assert.ok(!mp3.some(x=>x.endsWith('/23.mp3')));
        assert.ok(Math.abs(locked-await testFrame(diagram,reverse))<2,'reversal moved figure');
        await main();await play('23','newtrip','24');await status('chooseTrip');
        const options=$('.vt-options button');
        const before=await testFrame($('.vt-return-plot'),options.last());
        assert.ok(!mp3.some(x=>x.endsWith('/25.mp3')));
        if(!early){
          await options.nth(0).click();await play('upagain');await status('chooseTrip');
          await options.nth(2).click();await play('leftagain');await status('chooseTrip');
          assert.ok(Math.abs(before-await testFrame($('.vt-return-plot'),options.last()))<2,'choice jumped');
        }
        await options.nth(1).click();await play('right','25','practice','26');await status('fill');
        const bank=$('.vt-calc .vi-bank button'),confirm=$('.vt-calc .vi-confirm button');
        const fill=async indices=>{for(const i of indices)await bank.nth(i).click();await confirm.click()};
        const rowY=(await confirm.boundingBox()).y;
        await testFrame($('.vt-pq'),confirm);
        assert.ok(!mp3.some(x=>x.endsWith('/27.mp3')));
        if(!early){
          await fill([0,2,3,1]);await play('subtract');await status('fill');
          await testFrame($('.vt-pq'),confirm);
          assert.ok(Math.abs(rowY-(await confirm.boundingBox()).y)<2,'incorrect work moved controls');
          assert.ok(await $('.vt-calc [data-slot="2"]').isDisabled());
          assert.ok(!mp3.some(x=>x.endsWith('/27.mp3')));
          for(const i of [0,1])await $('.vt-calc [data-slot]').nth(i).click();
          await fill([2,0]);
        }else await fill([2,0,3,1]);
        await play('nice','27');
        if(!full){
          await play('done');await status('end27');
          assert.ok(await $('[data-practice="1"] .vi-length button').first().isEnabled());
        }else{
          const untouched=file=>assert.ok(!mp3.some(x=>x.endsWith('/'+file+'.mp3')),'premature answer '+file);
          const lengths=$('.vf-length-pq .c3-choice');
          await play('askPQ');await status('pickPQ');untouched('28');
          const ly=await testFrame($('.vf-length-pq .vf-size svg'),lengths.last());
          if(!early){
            await lengths.first().click();await play('rootHint');await status('pickPQ');
            await lengths.last().click();await play('diagonal');await status('pickPQ');
            untouched('28');assert.ok(Math.abs(ly-await testFrame($('.vf-length-pq .vf-size svg'),lengths.last()))<2);
          }
          await lengths.nth(1).click();await play('squareOK','28','sameSize');
          const cards=$('.vf-options button'),check=$('.vf-match-result button');
          if(early){
            await wait('29');await cards.nth(0).click();await cards.nth(3).click();await check.click();
            await finish('29');
          }else{
            await play('29');await status('chooseArrows');untouched('30');
            const top=await testFrame($('.vf-target svg'),check);
            await cards.nth(0).click();await check.click();await play('oneMore');await status('chooseArrows');
            for(const [index,key] of [[1,'checkOrder'],[2,'checkWay']]){
              await cards.nth(index).click();await check.click();await play(key);await status('chooseArrows');
              await cards.nth(index).click();
              assert.ok(Math.abs(top-await testFrame($('.vf-target svg'),check))<2,'card grid moved');
            }
            untouched('30');
            await cards.nth(3).click();await check.click();
          }
          await play('both','30','31a','buildInvite');await status('buildLast');untouched('31b');
          const lastBank=$('.vf-build .vi-bank button'),lastConfirm=$('.vf-build .vi-confirm button');
          await testFrame($('.vf-build .vt-pq'),lastConfirm);
          const buildLast=async ns=>{for(const i of ns)await lastBank.nth(i).click();await lastConfirm.click()};
          if(!early){
            await buildLast([0,2,3,1]);await play('swapLast');await status('buildLast');untouched('31b');
            assert.ok(await $('.vf-build [data-slot="2"]').isDisabled());
            for(const i of [0,1])await $('.vf-build [data-slot]').nth(i).click();
            await buildLast([2,0]);
          }else await buildLast([1,0,3,2]);
          await play('31b','32','locate');await status('placeLast');untouched('33a');
          const grid=$('.vf-grid'),verify=$('.vf-place .vi-confirm button');
          const position=await testFrame(grid,verify);
          const pickD=async(x,y)=>{
            const xy=await grid.evaluate((svg,[x,y])=>{
              const p=new DOMPoint(39+38*(x+4),31+38*(4-y)).matrixTransform(svg.getScreenCTM());
              return [p.x,p.y];
            },[x,y]);
            if(width<700)await page.touchscreen.tap(...xy);else await page.mouse.click(...xy);
            await verify.click();
          };
          if(!early){
            await pickD(-3,4);await play('moveAgain');await status('placeLast');untouched('33a');
            assert.ok(Math.abs(position-await testFrame(grid,verify))<2,'endpoint moved');
          }
          await pickD(-1,3);await play('landed','33a','askCD');await status('pickCD');untouched('33b');
          const distance=$('.vf-length-cd .c3-choice');
          await testFrame($('.vf-length-cd .vf-size svg'),distance.last());
          if(!early){await distance.first().click();await play('distAgain');await status('pickCD');untouched('33b')}
          await distance.last().click();await play('lengthOK','33b','34','recall','35','goodbye');await status('end35');
          await testFrame($('.vf-review svg'),$('.vf-review button').last());
          assert.equal(await progress(),'100');
          for(const f of ['28','29','30','31a','31b','32','33a','33b','34','35'])
            assert.ok(mp3.some(x=>x.endsWith('/f1/'+f+'.mp3')),'missing clip '+f);
        }
        for(let i=19;i<=27;i++)assert.ok(mp3.some(x=>x.endsWith('/f1/'+i+'.mp3')),'missing clip '+i);
      }
    }else {await status('end');await stable();}
    assert.equal(await $('.vi-contrast').getAttribute('aria-pressed'),'true');
    await main();await dock.waitFor({state:'detached'});
    assert.equal(await $('.vi-contrast').getAttribute('aria-pressed'),'true');
    assert.ok(mp3.every(x=>x.includes('/f1/')&&!x.endsWith(full?'/36.mp3':third?'/28.mp3':extended?'/19.mp3':'/10.mp3')));
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
    const saved=await progress();
    await $('[data-vn-from="3"]').click();await wait('arrive','arrive');await off();
    await page.waitForTimeout(1250);
    assert.equal(await progress(),saved);
    assert.ok(await audio.evaluate(a=>a.paused&&!a.hasAttribute('src')));
    console.log('PASS pilot',full?35:third?27:extended?18:9,width,mp3.length,'audio requests');
  }catch(err){
    await shot('failure');
    throw new Error([width,await dock.getAttribute('data-file').catch(()=>'-'),err.stack].join(' '));
  }finally{await page.close()}
}
try{
  const results=await Promise.allSettled([1360,390,320].map(pilot));
  for(const r of results)if(r.status==='rejected')errors.push(r.reason.message);
  assert.deepEqual(errors,[]);
}finally{await browser.close()}
