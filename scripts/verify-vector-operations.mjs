import assert from 'node:assert/strict';

export async function verifyVectorOperations({page,click,progress,inspect,width}){
  const $=s=>page.locator(s);
  const panel=name=>$('[data-panel="'+name+'"]');
  const choose=name=>click(page.getByRole('button',{name,exact:true}).first());
  const readPast=async selector=>$(selector).evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
  const visibleFeedback=async parent=>{
    const hint=parent.locator('.vi-feedback').first();
    await hint.waitFor();
    await page.waitForFunction(e=>{
      const b=e.getBoundingClientRect();
      const limit=b.right>innerWidth-85?innerHeight-82:innerHeight;
      return b.top>=48&&b.bottom<=limit;
    },await hint.elementHandle(),{timeout:3000});
  };
  const point=(key,n)=>click(panel(key).locator('.vo-points button').filter({hasText:n}));
  const draw=async(key,a,b)=>{await point(key,a);await point(key,b);};
  const drag=async(key,a,b)=>{
    const svg=panel(key).locator('svg[role=img]');
    await svg.scrollIntoViewIfNeeded();
    const [p,q]=await svg.evaluate((el,ns)=>ns.map(n=>{
      const target=el.querySelector('[data-node="'+n+'"]');
      const p=new DOMPoint(0,0).matrixTransform(target.getScreenCTM());
      return [p.x,p.y];
    }),[a,b]);
    await page.mouse.move(...p);await page.mouse.down();await page.mouse.move(...q,{steps:10});await page.mouse.up();
  };
  await inspect('initial');
  assert.doesNotMatch(await $('#exploration').innerText(),/和向量|三角形法/);
  assert.equal(await $('#investigation').count(),0);
  await point('main','B');
  assert.equal(await progress(),'0');
  await choose('老師全展');
  await $('.vi-summary').waitFor();
  assert.equal(await $('article figure').count(),4);
  await inspect('teacher');
  await choose('全課已展開');
  assert.equal(await progress(),'0');
  if(width>768)await drag('main','O','A');
  else await point('main','A');
  await panel('main').locator('[data-node=C]').waitFor();
  await draw('main','C','O');
  assert.match(await panel('main').innerText(),/回程/);
  assert.equal(await $('#investigation').count(),0);
  await draw('main','O','C');
  assert.match(await $('#exploration').innerText(),/和向量/);
  const resultLeft=await $('.vo-order button').last().evaluate(e=>e.getBoundingClientRect().left);
  await choose('交換相加順序');
  assert.equal(await $('.vo-order').getAttribute('data-swapped'),'true');
  assert.match(await $('#exploration .book-prose').nth(1).innerText(),/先沿橙箭頭走到 B/);
  await $('.vo-order').evaluate(async el=>{
    await Promise.all(el.getAnimations({subtree:true}).map(a=>a.finished));
  });
  const [blue,orange,result]=await $('.vo-order button').evaluateAll(nodes=>nodes.map(n=>n.getBoundingClientRect().left));
  assert.ok(orange<blue&&Math.abs(result-resultLeft)<1,'terms move, sum remains fixed');
  assert.match(await $('.vo-equations').innerText(),/OB/);
  await choose('改走 O → A → C');
  assert.equal(await $('.vo-order').getAttribute('data-swapped'),'false');
  assert.match(await $('.vo-equations').innerText(),/OA/);
  await readPast('.vo-grouping');
  await click($('.vo-grouping summary'));
  await choose('改成先合併後兩段');
  assert.equal(await $('.vo-groups').getAttribute('data-right'),'true');
  assert.equal(await $('.vo-groups .katex').count(),3);
  assert.ok(await $('.vo-groups').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  await inspect('sum');
  await choose('把第二段反向');
  assert.match(await $('.vo-comparison [aria-current=true]').innerText(),/差/);
  await choose('還原第二段');
  assert.match(await $('.vo-comparison [aria-current=true]').innerText(),/和/);
  assert.equal(await $('.vo-comparison b').count(),2);
  await choose('把第二段反向');
  await choose('回到共同起點作圖');
  await page.reload();
  await panel('difference').locator('.vo-points').waitFor();
  await draw('difference','A','B');
  await visibleFeedback(panel('difference'));
  assert.match(await panel('difference').innerText(),/水平分量/);
  assert.deepEqual(await $('.vo-compare-parts [data-miss=true]').allInnerTexts(),['−4','1']);
  assert.ok(await $('.vo-compare-parts').evaluate(e=>e.getBoundingClientRect().top>=48));
  assert.equal(await $('#scale').count(),0);
  if(width>768)await drag('difference','B','A');
  else await draw('difference','B','A');
  await $('.vo-verification').waitFor();
  if(width===768){
    await choose('重看走法');
    const delays=await panel('difference').locator('.vo-proof .vi-travel').evaluateAll(paths=>paths.map(p=>parseFloat(getComputedStyle(p).animationDelay)));
    assert.ok(delays.length===2&&delays[0]>=2&&delays[0]<delays[1]);
    const ends=await panel('difference').evaluate(async el=>{
      const moving=el.querySelector('.vo-moving-difference');
      const [animation]=moving.getAnimations();
      animation.pause();animation.currentTime=1750;
      return [moving,el.querySelector('.vo-direct')].map(g=>{
        const b=g.querySelector('path').getBoundingClientRect();
        return [b.left,b.top,b.right,b.bottom].map(Math.round);
      });
    });
    assert.deepEqual(ends[0],ends[1]);
  }else{
    assert.equal(await $('.vo-moving-difference').isVisible(),false);
  }
  await readPast('.vo-return-trip');
  const slider=$('#scale input');
  await slider.waitFor();
  assert.equal(await slider.inputValue(),'2');
  assert.equal(await $('#scale [data-copy]').count(),1);
  assert.doesNotMatch(await $('#scale').innerText(),/正係數保持方向/);
  const before=await progress();
  for(const [n,word] of [[0,'零向量'],[-1,'反向量'],[-1.5,'反向'],[1,'同向'],[.5,'一半']]){
    await slider.fill(String(n));
    assert.match(await panel('scale').locator('.vo-direction').innerText(),new RegExp(word));
    assert.equal(await progress(),before);
  }
  await inspect('scale');
  await choose('核對箭頭');
  await visibleFeedback($('#scale'));
  await slider.fill('-1.5');
  assert.equal(await progress(),before);
  assert.equal(await $('[data-example]').count(),0);
  await choose('核對箭頭');
  await $('.vo-laws').waitFor();
  await readPast('.vo-laws');
  await choose('各段加倍');
  assert.match(await $('.vo-method').innerText(),/6,2/);
  await inspect('distributive laws');
  await readPast('.vo-laws > .katex-inline-wrap:last-of-type');
  const term=i=>click($('.vo-term').nth(i));
  await term(0);await choose('核對列式');
  await visibleFeedback($('.vo-work'));
  assert.match(await $('.vo-work .vi-feedback').innerText(),/鉛直/);
  await term(1);await term(3);await choose('核對列式');
  assert.match(await $('.vo-work .vi-feedback').innerText(),/第二個向量/);
  assert.ok(await $('.vo-expand > span').evaluateAll(rows=>rows.every(row=>{
    const [a,b]=row.querySelectorAll('button');
    return Math.abs(a.getBoundingClientRect().top-b.getBoundingClientRect().top)<2;
  })));
  assert.equal(await $('.vo-signs').count(),0);
  await inspect('wrong factor');
  await term(3);await choose('核對列式');
  const sign=i=>$('.vo-signs select').nth(i);
  const initialWork=await progress();
  await sign(0).selectOption('-1');
  await sign(1).selectOption('-1');
  await visibleFeedback($('.vo-work'));
  assert.match(await $('.vo-work .vi-feedback').innerText(),/減去負數/);
  assert.equal(await $('.vo-answer').count(),0);
  assert.equal(await sign(0).isDisabled(),true);
  assert.ok(Number(await progress())>Number(initialWork));
  await page.reload();
  await $('.vo-signs').waitFor();
  assert.equal(await slider.inputValue(),'-1.5');
  assert.equal(await sign(0).isDisabled(),true);
  assert.equal(await sign(1).inputValue(),'-1');
  await sign(1).selectOption('1');
  await $('.vo-answer').waitFor();
  await inspect('example');
  const row=i=>$('#apply select').nth(i);
  await row(0).selectOption('1');
  await visibleFeedback($('#apply'));
  assert.equal(await $('.vi-options').count(),0);
  await row(0).selectOption('0');await row(1).selectOption('1');
  const mark=i=>click($('.vi-options button').nth(i));
  await mark(0);await choose('核對選取');
  await visibleFeedback($('[data-practice="2"]'));
  await mark(0);await mark(1);await choose('核對選取');
  assert.equal(await $('#transfer').count(),0);
  await mark(3);await choose('核對選取');
  await point('transfer','Q');
  // Reproduce a wrong answer with the point buttons flush against the viewport bottom.
  await panel('transfer').locator('.vo-points').evaluate(e=>e.scrollIntoView({block:'end',behavior:'instant'}));
  await point('transfer','P');
  await visibleFeedback(panel('transfer'));
  assert.notEqual(await progress(),'100');
  assert.equal(await $('.vi-summary').count(),0);
  if(width>768)await drag('transfer','P','Q');
  else await draw('transfer','P','Q');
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
      await page.evaluate(f=>localStorage.setItem('visual-aids-book-v1:vector-combinations-a-2',
        JSON.stringify({observed:true,attempts:[1,0,0],finished:f})),finished);
      await page.reload();await $('#transfer').waitFor();
      assert.equal((await progress())==='100',finished);
      assert.equal(await $('.vo-term:disabled').count(),0);
    }
  }
}
