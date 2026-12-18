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
    await page.mouse.move(...p);await page.mouse.down();
    if(key==='main'){
      const ghost=svg.locator('.vo-ghost [data-link=y] [pathLength]');
      const start=await ghost.boundingBox();
      await page.mouse.move((p[0]+q[0])/2,(p[1]+q[1])/2,{steps:6});
      assert.deepEqual(await ghost.boundingBox(),start,'OB stays behind as the orange arrow moves');
      const active=await svg.locator('[data-grab=true] [data-link=y] [pathLength]').boundingBox();
      assert.ok(active.x>start.x+20);
    }
    await page.mouse.move(...q,{steps:10});await page.mouse.up();
  };
  const follows=async (button,selector)=>{
    const bottom=await $(selector).evaluate(el=>el.getBoundingClientRect().bottom);
    assert.ok(await page.getByRole('button',{name:button,exact:true}).evaluate((el,y)=>el.getBoundingClientRect().top>=y,bottom),
      button+' should follow the derivation');
  };
  const motion=await page.evaluate(()=>matchMedia('(prefers-reduced-motion: no-preference)').matches);
  await inspect('initial');
  assert.doesNotMatch(await $('#exploration').innerText(),/和向量|三角形法/);
  assert.equal(await $('#investigation').count(),0);
  await point('main','B');
  assert.equal(await progress(),'0');
  await choose('老師全展');
  await $('.vi-summary').waitFor();
  assert.equal(await $('article figure').count(),3);
  await inspect('teacher');
  await choose('全課已展開');
  assert.equal(await progress(),'0');
  if(width>768)await drag('main','O','A');
  else await point('main','A');
  await panel('main').locator('[data-node=C]').waitFor();
  assert.equal(await panel('main').locator('.vo-ghost [data-link=y]').count(),1);
  assert.match(await $('.vo-sum-copy').innerText(),/OB.*AC/s);
  assert.deepEqual(await panel('main').locator('[data-vector]').allTextContents(),['u','v']);
  await draw('main','C','O');
  assert.match(await panel('main').innerText(),/回程/);
  assert.equal(await $('#investigation').count(),0);
  await draw('main','O','C');
  assert.match(await $('#exploration').innerText(),/和向量/);
  await follows('交換相加順序','.vo-equations');
  assert.match(await $('.vo-equations').innerText(),/OA.*AC/s);
  const sum=panel('main').locator('[data-vector="u+v"],[data-vector="v+u"]');
  const fixed=await sum.evaluate(e=>e.getCTM().e);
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
  const route=$('.vo-routes button[aria-pressed=true]');
  assert.match(await route.innerText(),/O → B → C/);
  if(width<=390){
    const [plot,controls]=await Promise.all([panel('main').locator('svg[role=img]').boundingBox(),route.boundingBox()]);
    assert.ok(controls.y+controls.height-plot.y<=page.viewportSize().height-64-82,'room for the header and tutor when comparing routes');
  }
  assert.equal(await sum.getAttribute('data-vector'),'v+u');
  assert.match(await $('.vo-sum-copy').innerText(),/OA.*BC/s);
  await choose('改走 O → A → C');
  assert.equal(await $('.vo-order').getAttribute('data-swapped'),'false');
  assert.match(await $('.vo-equations').innerText(),/OA/);
  assert.match(await route.innerText(),/O → A → C/);
  assert.equal(await sum.getAttribute('data-vector'),'u+v');
  await click($('.vo-routes button').last());
  assert.equal(await $('.vo-order').getAttribute('data-swapped'),'true');
  assert.equal(await sum.evaluate(e=>e.getCTM().e),fixed);
  await $('#exploration .vo-after .katex-display').last().evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
  await readPast('.vo-grouping');
  const beforeGroup=await progress();
  assert.match(await $('.vo-grouping').innerText(),/選經過 A/);
  if(motion){
    await readPast('.vo-merge');
    // A reader may see only the replay link at the bottom of the viewport.
    await $('.vo-merge .vo-replay').evaluate(el=>el.scrollIntoView({block:'end',behavior:'instant'}));
    await choose('重播三段位移');
    const frame=name=>$('.vo-grouping[data-frame="'+name+'"]').waitFor();
    await frame('recall');
    assert.equal(await $('.vo-merge [data-leg=w]').count(),0);
    assert.equal(await $('.vo-merge [data-merged=OC]').getAttribute('color'),'#087a68');
    await frame('extend');
    assert.ok(await $('.vo-merge').evaluate(el=>el.getBoundingClientRect().bottom<=innerHeight));
    assert.equal(await $('.vo-merge [data-leg=w]').count(),1);
    assert.equal(await $('.vo-merge svg [data-link=x]').count(),0);
    await frame('total');
    assert.equal(await $('.vo-merge svg [data-link=x]').count(),1);
    await frame('select');
    assert.match(await $('.vo-substitute').innerText(),/\+/);
    await frame('merged');
    assert.match(await $('.vo-substitute').innerText(),/OC/);
    assert.equal(await $('.vo-merge [data-merged=OC]').getAttribute('color'),'#20608c');
    const fixedTotal=await $('.vo-merge svg [data-link=x] [pathLength]').elementHandle();
    await frame('restore');
    assert.equal(await $('.vo-merge [data-merged]').count(),0);
    await $('.vo-grouping[data-frame=merged][data-right=true]').waitFor();
    assert.match(await $('.vo-substitute').innerText(),/AE/);
    await $('.vo-law').waitFor();
    assert.ok(await fixedTotal.evaluate(el=>el.isConnected));
    assert.equal(await $('[data-merged]').getAttribute('data-merged'),'AE');
    assert.deepEqual(await $('[data-included=true]').evaluateAll(els=>els.map(el=>el.dataset.leg)),['v','w']);
    await choose('先合併前兩段');
    await $('[data-merged=OC]').waitFor();
  }
  assert.equal(await $('[data-merged]').getAttribute('data-merged'),'OC');
  const total=await $('.vo-merge svg [data-link=x] [pathLength]').elementHandle();
  await choose('先合併後兩段');
  assert.deepEqual(await $('[data-included=true]').evaluateAll(els=>els.map(el=>el.dataset.leg)),['v','w']);
  await $('[data-merged=AE]').waitFor();
  assert.ok(await total.evaluate(el=>el.isConnected),'the same OE survives regrouping');
  assert.equal(await $('[data-merged]').getAttribute('data-merged'),'AE');
  assert.match(await $('.vo-merge-steps').innerText(),/AE/);
  assert.equal(await $('.vo-law [aria-current=true]').count(),1);
  await choose('先合併前兩段');
  await $('[data-merged=OC]').waitFor();
  assert.deepEqual(await $('[data-included=true]').evaluateAll(els=>els.map(el=>el.dataset.leg)),['u','v']);
  assert.match(await $('.vo-merge-steps').innerText(),/OC/);
  assert.equal(await progress(),beforeGroup);
  assert.ok(await $('.vo-groups').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  await inspect('sum');
  await readPast('.vo-law');
  if(motion){
    // Looking back from subtraction, just the two grouping buttons are visible.
    await panel('difference').waitFor();
    await $('.vo-groups').evaluate(el=>window.scrollBy({top:el.getBoundingClientRect().top-90,behavior:'instant'}));
    await choose('先合併後兩段');
    await $('.vo-grouping[data-frame=select][data-right=true]').waitFor();
    await $('.vo-grouping[data-frame=merged][data-right=true]').waitFor();
    assert.ok(await $('.vo-merge').evaluate(el=>el.getBoundingClientRect().top>=48));
    assert.match(await $('.vo-substitute').innerText(),/AE/);
  }
  const guide=await panel('difference').locator('.vo-outward [pathLength]').elementHandle();
  await choose('把第二段反向');
  assert.ok(await guide.evaluate(el=>el.isConnected&&getComputedStyle(el).strokeDasharray!=='none'));
  await follows('回到共同起點作圖','#investigation .vo-after .katex-inline-wrap.block:last-of-type');
  assert.match(await $('.vo-comparison [aria-current=true]').innerText(),/差/);
  await choose('還原第二段');
  assert.match(await $('.vo-comparison [aria-current=true]').innerText(),/和/);
  assert.equal(await $('.vo-comparison b').count(),2);
  await choose('把第二段反向');
  const board=panel('difference');
  const note=await $('#investigation .vo-pair > div:first-child').innerText();
  const readout=await $('.vo-comparison').innerText();
  const reference=await $('.vo-reference [pathLength]').elementHandle();
  assert.ok(await board.locator('[data-vector="−v"]').isVisible());
  const graphTop=()=>board.locator('svg[role=img]').evaluate(el=>el.getBoundingClientRect().top+scrollY);
  const top=await graphTop();
  await choose('回到共同起點作圖');
  if(motion){
    assert.equal(await board.getAttribute('data-arriving'),'true');
    assert.equal(await board.locator('.vo-points').count(),0);
    assert.ok(await reference.evaluate(el=>el.getAnimations().some(a=>a.animationName==='vo-dash')));
  }
  await board.locator('.vo-points').waitFor();
  assert.match(await board.locator('.vi-instruction').innerText(),/A、B.*虛線 OD/);
  assert.doesNotMatch(await $('#investigation .vo-after').innerText(),/從 A 到 C/);
  assert.ok(Math.abs(await graphTop()-top)<2,'OD stays in place throughout the transition');
  assert.equal(await board.locator('.vo-original').evaluate(el=>getComputedStyle(el).opacity),'1');
  assert.equal(await board.locator('.vo-negative').evaluate(el=>getComputedStyle(el).opacity),'0');
  assert.equal(await $('#investigation .vo-pair > div:first-child').innerText(),note);
  assert.equal(await $('.vo-comparison').innerText(),readout);
  assert.ok(await reference.evaluate(el=>el.isConnected&&getComputedStyle(el).strokeDasharray!=='none'));
  assert.equal(await board.locator('.vo-moving-difference,.vo-verification').count(),0);
  assert.equal(await board.locator('.vo-points button').count(),3);
  await page.reload();
  await panel('difference').locator('.vo-points').waitFor();
  assert.equal(await board.getAttribute('data-arriving'),null);
  await draw('difference','A','B');
  await visibleFeedback(panel('difference'));
  assert.match(await panel('difference').innerText(),/水平分量/);
  assert.deepEqual(await $('.vo-compare-parts [data-miss=true]').allInnerTexts(),['−4','1']);
  assert.ok(await $('.vo-compare-parts').evaluate(e=>e.getBoundingClientRect().top>=48));
  assert.equal(await $('#scale').count(),0);
  if(width>768)await drag('difference','B','A');
  else await draw('difference','B','A');
  await $('.vo-verification').waitFor();
  if(motion){
    assert.equal(await $('.vo-return-trip').count(),0);
    await $('.vo-return-trip').waitFor();
  }
  if(width===768){
    await choose('重看走法');
    const delays=await panel('difference').locator('.vo-proof .vi-travel').evaluateAll(paths=>paths.map(p=>parseFloat(getComputedStyle(p).animationDelay)));
    assert.ok(delays.length===2&&delays[0]>=2&&delays[0]<delays[1]);
    const terms=await $('.vo-verification > span').evaluateAll(nodes=>nodes.map(el=>parseFloat(getComputedStyle(el).animationDelay)));
    assert.ok(terms[1]===terms[2]&&terms[1]>=delays[1]&&terms[3]>terms[2],'display a complete sum before applying commutativity');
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
  await $('[data-practice="1"]').waitFor();
  assert.equal(await $('#scale,[data-example],#transfer').count(),0);
  const pick=(i,j)=>click($('.vo-arithmetic').nth(i).locator('button').nth(j));
  await pick(0,0);await visibleFeedback($('#apply'));
  await pick(0,3);await visibleFeedback($('#apply'));
  assert.match(await $('#apply .vi-feedback').innerText(),/鉛直分量加上/);
  await pick(0,2);
  const earned=await progress();
  await pick(1,1);await visibleFeedback($('#apply'));
  assert.match(await $('#apply .vi-feedback').innerText(),/交換相減/);
  assert.equal(await progress(),earned);
  assert.equal(await $('#transfer').count(),0);
  await pick(1,3);await visibleFeedback($('#apply'));
  assert.match(await $('#apply .vi-feedback').innerText(),/減去負數/);
  assert.equal(await progress(),earned);
  await page.reload();
  await $('#apply .vi-feedback').waitFor();
  assert.equal(await progress(),earned);
  await pick(1,0);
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
      assert.equal(await $('.vo-arithmetic button:disabled').count(),0);
    }
  }
}
