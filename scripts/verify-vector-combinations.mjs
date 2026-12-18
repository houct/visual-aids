import assert from 'node:assert/strict';

export async function verifyVectorCombinations({page,click,progress,inspect,width}){
  const $=selector=>page.locator(selector);
  const motion=await page.evaluate(()=>matchMedia('(prefers-reduced-motion: no-preference)').matches);
  const panel=key=>$('[data-panel="'+key+'"]');
  const choose=name=>click(page.getByRole('button',{name,exact:true}).first());
  const repeat=async(name,n)=>{for(let i=0;i<n;i++)await choose(name);};
  const field=name=>$('math-field[aria-label="係數 '+name+'"]');
  const enter=async(name,value)=>{
    const el=field(name);
    await click(el);
    if(width<=768){
      const key=label=>click($('.book-math-keys').getByRole('button',{name:label,exact:true}).first());
      await key('清空');
      for(const ch of value)await key(ch==='-'?/^[−-]$/:ch);
      await key('確認');
    }else{
      await page.waitForFunction(f=>document.activeElement===f,await el.elementHandle());
      await page.keyboard.press('Control+a');
      await page.keyboard.type(value,{delay:60});
      await page.waitForFunction(f=>!!f.value,await el.elementHandle());
      await page.keyboard.press('Enter');
    }
  };
  const readPast=selector=>$(selector).evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
  const drag=async(a,b,key='main')=>{
    const svg=panel(key).locator('svg').first();
    await svg.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
    const [from,to]=await svg.evaluate((el,points)=>points.map(([x,y])=>{
      const p=new DOMPoint(150+25*x,154-25*y).matrixTransform(el.getScreenCTM());
      return [p.x,p.y];
    }),[a,b]);
    await page.mouse.move(...from);await page.mouse.down();
    await page.mouse.move(...to,{steps:12});await page.mouse.up();
  };
  const read=key=>panel(key).locator('svg[role=img]').first().getAttribute('aria-label');
  const pick=async(scope,i,n)=>$(scope+' select').nth(i).selectOption(String(n));
  const isWrong=async(scope,pattern)=>{
    const hint=$(scope+' .vi-feedback').first();
    await hint.waitFor();assert.match(await hint.innerText(),pattern);
  };
  await inspect('initial');
  await choose('核對終點');
  await isWrong('#exploration',/高度/);
  assert.equal(await progress(),'0');
  assert.equal(await $('#investigation').count(),0);
  await choose('老師全展');await $('.vi-summary').waitFor();
  await $('[data-depth]').waitFor();
  assert.equal(await $('article figure').count(),4);
  await inspect('teacher');
  await choose('全課已展開');
  assert.equal(await progress(),'0');
  assert.equal(await $('.vi-summary').count(),0);
  if(width>768){
    await drag([3,2],[2,0]);
    assert.match(await read('main'),/斜向係數 0/);
    await drag([2,0],[0,0]);
    assert.match(await read('main'),/水平係數 0/);
    await drag([0,0],[2,4]);
    assert.match(await read('main'),/斜向係數 2/);
  }else await repeat('斜向係數增加',2);
  await choose('核對終點');
  await isWrong('#exploration',/偏右/);
  await repeat('水平係數減少',width>768?1:3);
  assert.match(await read('main'),/終點 \(1, 4\)/);
  assert.equal(await $('.vc-amounts [data-reached=true]').count(),2);
  assert.deepEqual(await $('.vc-amounts strong').allTextContents(),['1','4']);
  assert.equal(await progress(),'0');
  await choose('核對終點');
  await readPast('.vc-definition');
  if(width>768){
    const figureBottom=await panel('main').evaluate(el=>el.getBoundingClientRect().bottom);
    assert.ok(figureBottom<=await $('.vc-definition').evaluate(el=>el.getBoundingClientRect().top),'graph stays above definition');
  }
  await panel('turn').waitFor();await inspect('built');
  assert.equal(await $('.vc-guide').count(),0,'let the student choose A before showing the intersection');
  await repeat('A 的橫坐標增加',4);await choose('核對轉彎處');
  await isWrong('#investigation',/直上/);
  await repeat('A 的橫坐標減少',2);await choose('核對轉彎處');
  await $('.vc-current').waitFor();
  if(motion){
    const before=await progress();
    await choose('重播交點');
    const axis=$('[data-panel=turn][data-step="0"] .vc-axis-proof');
    await axis.waitFor({state:'attached'});
    assert.ok(await axis.evaluate(p=>p.getTotalLength()>300&&parseFloat(getComputedStyle(p).strokeWidth)>0&&getComputedStyle(p).animationName==='vi-travel'));
    await $('.vc-backward').waitFor();
    await $('.vc-crossing').waitFor();
    assert.equal(await progress(),before);
    await choose('重播交點');
  }else assert.equal(await $('.vc-guide').count(),1);
  await click(panel('turn').locator('.c3-choice').nth(1));
  assert.equal(await panel('turn').getAttribute('data-step'),'3','moving Q interrupts the demonstration');
  assert.match(await read('turn'),/A \(1, 0\).*Q \(0, −2\)/);
  assert.match(await $('.vc-current').innerText(),/反向走/);
  assert.match(await $('.vc-legs').innerText(),/0.5/);
  if(width<=768){
    const term=$('.vc-legs [data-link=y]');
    await $('.vc-current').evaluate(async el=>{await Promise.all(el.getAnimations().map(a=>a.finished));});
    await readPast('.vc-legs');
    await click(term);
    await page.waitForFunction(()=>{
      const arrow=document.querySelector('[data-panel=turn] svg [data-link=y][data-lit=true]');
      const word=document.querySelector('.vc-legs [data-link=y][data-lit=true]');
      return arrow&&word&&arrow.ownerSVGElement.getBoundingClientRect().top>=50&&word.getBoundingClientRect().bottom<=innerHeight;
    },null,{timeout:3000});
  }
  await click(panel('turn').locator('.c3-choice').last());
  assert.match(await read('turn'),/A \(3, 0\).*Q \(3, 0\)/);
  assert.match(await $('.vc-current').innerText(),/不用走/);
  await inspect('zero second leg');
  await readPast('#investigation .vc-proof p:last-of-type');
  await $('[data-example]').waitFor();
  assert.equal(await panel('parallel').count(),0);
  await pick('[data-example]',0,0);await isWrong('[data-example]',/水平分量/);
  await pick('[data-example]',0,1);
  const partial=await progress();
  await page.reload();await $('[data-example]').waitFor();
  assert.equal(await progress(),partial);
  assert.equal(await $('[data-example] select').first().inputValue(),'1');
  assert.equal(await $('[data-example] .c3-choice').count(),0);
  await pick('[data-example]',1,2);
  await readPast('.vc-elimination');
  assert.equal(await $('[data-example] .c3-choice').count(),0);
  assert.match(await $('.vc-elimination').innerText(),/驗算/);
  if(motion){
    await $('.vc-elimination.vc-playing').waitFor();
    const before=await progress();
    await $('.vc-method .vc-replay').evaluate(el=>el.scrollIntoView({block:'end',behavior:'instant'}));
    await choose('重播代入');
    await $('.vc-elimination.vc-playing').waitFor();
    await page.waitForFunction(()=>document.querySelector('.vc-elimination').getBoundingClientRect().bottom<=innerHeight-(innerWidth<=768?80:20));
    assert.equal(await progress(),before);
    const delays=await $('.vc-elimination > div').evaluateAll(rows=>rows.map(r=>parseFloat(getComputedStyle(r).animationDelay)));
    assert.ok(delays.length===4&&delays.every((d,i)=>!i||d>delays[i-1]));
  }
  await field('t').waitFor();await inspect('example');
  await enter('s','0');await isWrong('#apply',/抵銷/);
  await enter('t','-2');await field('t').waitFor({state:'detached'});
  assert.deepEqual(await $('.vc-sub b').allInnerTexts(),['−2','−4']);
  assert.equal(await $('[data-depth]').count(),0);
  await enter('s','1');
  assert.deepEqual(await $('.vc-sub b').allInnerTexts(),['0','−4']);
  await panel('parallel').waitFor();
  const handle=$('.vc-handle');
  const expectHeight=async n=>{
    await page.waitForFunction(n=>document.querySelector('.vc-handle')?.getAttribute('aria-valuenow')===String(n),n,{timeout:3500})
      .catch(async()=>assert.equal(await handle.getAttribute('aria-valuenow'),String(n),'orange vector height'));
  };
  await readPast('.vc-incline');
  await $('#reason').evaluate(async el=>{await Promise.all(el.getAnimations().map(a=>a.finished));});
  await drag([4,4],[4,-2],'parallel');
  await expectHeight(-1);
  await handle.press('ArrowUp');await expectHeight(-.75);
  await click(panel('parallel').getByRole('button',{name:'水平',exact:true}));
  await expectHeight(0);
  await click(panel('parallel').getByRole('button',{name:'右下',exact:true}));
  await expectHeight(-2);
  await inspect('negative height');
  await choose('可以，增加第二個係數');
  await isWrong('#reason',/乘上任何實數/);
  await expectHeight(0);
  await choose('到不了');
  await choose('橙向量朝右下，試用 (3, −2) 到 Q');
  await expectHeight(-2);
  await $('.vc-rescue').waitFor();
  assert.match(await $('.vc-incline').getAttribute('aria-label'),/經過 \(6, 0\) 到 Q/);
  await choose('比較原配法 (1, 2)');
  assert.equal(await $('.vc-rescue').count(),0);
  await choose('核對另一組');await isWrong('#reason',/原來/);
  await repeat('第一個係數增加',2);
  assert.match(await $('.vc-strip').getAttribute('aria-label'),/第二段到 8/);
  await choose('核對另一組');await isWrong('#reason',/超過/);
  await repeat('第二個係數減少',4);
  await choose('核對另一組');
  assert.match(await $('.vc-strip').getAttribute('aria-label'),/第二段到 4/);
  assert.ok(await panel('alternative').locator('.vc-step button').first().isDisabled());
  if(motion){
    const before=await progress();
    await choose('重播補足過程');
    await page.waitForFunction(()=>document.querySelector('[data-panel=alternative] output')?.textContent==='s = 1.5'
      &&document.querySelector('.vc-strip')?.getAttribute('aria-label')?.includes('第一段從 0 到 3，第二段到 4'));
    await page.waitForFunction(()=>document.querySelector('[data-panel=alternative] .vc-steppers')?.getAttribute('aria-hidden')==='false');
    assert.match(await $('.vc-strip').getAttribute('aria-label'),/第一段從 0 到 6，第二段到 4/);
    assert.equal(await progress(),before);
  }
  await inspect('parallel and opposite legs');
  await $('[data-depth]').waitFor();
  await click($('.depth-options button').nth(2));assert.match(await $('.depth-result').innerText(),/負一倍/);
  assert.equal(await $('#transfer').count(),0);
  await choose('正下');await $('#transfer').waitFor();
  assert.match(await $('.depth-result').innerText(),/縱軸/);
  const pending=await progress();
  await pick('#transfer',0,1);
  await pick('#transfer',0,2);await pick('#transfer',1,0);
  assert.notEqual(await progress(),'100');
  assert.equal(await $('.vi-summary').count(),0);
  await pick('#transfer',2,1);
  assert.equal(await progress(),pending);
  assert.equal(await $('#transfer select:disabled').count(),0);
  assert.ok(await $('#transfer .c3-next').isDisabled());
  await click($('#transfer input').first());
  await choose('一起核對三式與理由');await isWrong('#transfer',/水平分量/);
  assert.equal(await progress(),pending);
  await click($('#transfer input').nth(1));
  await pick('#transfer',1,1);
  await choose('一起核對三式與理由');await isWrong('#transfer',/目標不同/);
  assert.equal(await progress(),pending);
  await pick('#transfer',1,0);
  await choose('一起核對三式與理由');
  await $('.vi-summary').waitFor();
  assert.equal(await progress(),'100');
  await inspect('finished');
  await page.reload();await $('.vi-summary').waitFor();
  assert.equal(await progress(),'100');
  await click($('[title="重新閱讀本課"]'));
  assert.equal(await progress(),'0');
  assert.equal(await $('article figure').count(),1);
  if(width>768){
    for(const finished of [false,true]){
      await page.evaluate(f=>localStorage.setItem('visual-aids-book-v1:vector-combinations-a-3',
        JSON.stringify({observed:true,attempts:[1,0,0],finished:f})),finished);
      await page.reload();await $('#transfer').waitFor();
      assert.equal((await progress())==='100',finished);
      assert.equal(await $('#transfer select:disabled').count(),0);
    }
    await click($('.vc nav .c3-link').first());await $('.vs').waitFor();
    assert.match(page.url(),/\/scale$/);
    await choose('老師全展');await click($('.vs nav .c3-next'));
    await $('.vc .vi-summary').waitFor();
    assert.equal(await progress(),'100');
  }
}
