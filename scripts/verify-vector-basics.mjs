import assert from 'node:assert/strict';

// Called inside the regular chapter runner, in a fresh browser context per viewport.
export async function verifyVectorBasics({page,click,progress,inspect,width}){
  const $=s=>page.locator(s);
  assert.match(await $('.vn-entry').innerText(),/全課 35 拍/);
  assert.equal(await $('.vn-dock').count(),0);
  await $('.vi [data-panel=main]').waitFor();
  const button=name=>page.getByRole('button',{name,exact:true});
  const choose=name=>click(button(name));
  const plane=$('[data-panel=main]');
  const svg=plane.locator('svg[role=img]');
  const draw=async(x,y,svg=plane.locator("svg[role=img]"))=>{
    await svg.evaluate(el=>el.scrollIntoView({block:'center'}));
    const p=await svg.evaluate((el,[x,y])=>{
      const pt=new DOMPoint(39+38*(x+4),31+38*(4-y)).matrixTransform(el.getScreenCTM());
      return [pt.x,pt.y];
    },[x,y]);
    if(width<=768)await page.touchscreen.tap(...p);
    else await page.mouse.click(...p);
  };
  const practice=i=>$('[data-practice="'+i+'"]');
  const formulas=async()=>{
    assert.match(await $('.vi-summary').innerText(),/位置向量/);
    assert.deepEqual(await $('.vi-summary dt').allTextContents(),['向量的意義','坐標表示','向量的長度','位置向量','特殊向量與關係']);
    assert.equal(await page.getByText('回看你的作圖').count(),0);
    assert.equal(await $('.vi nav').getByText(/回顧/).count(),0);
    assert.equal(await $('.vi .katex-error,.vi math-field,.vi .vi-notation .inline-pill-base').count(),0);
    assert.ok(await $('.vi .katex-mathml mover mo').filter({hasText:'⇀'}).count()>=9);
    assert.equal(await $('.vi .katex-mathml mover mo').filter({hasText:'→'}).count(),0);
    const overflow=await $('.vi .katex-inline-wrap').evaluateAll(els=>els.filter(
      el=>el.scrollWidth>el.clientWidth+3||el.querySelector('.katex-display')?.scrollWidth>el.clientWidth+3
    ).map(el=>el.querySelector('annotation')?.textContent));
    assert.deepEqual(overflow,[],'formulas too wide: '+overflow.join(' '));
    for(const i of [1,3]){
      const cards=await practice(i).locator('.vi-length .c3-choice').evaluateAll(buttons=>buttons.map(el=>{
        const box=el.getBoundingClientRect();
        const math=el.querySelector('.katex');
        const rect=math.getBoundingClientRect();
        return {width:box.width,height:box.height,font:parseFloat(getComputedStyle(math).fontSize),
          center:Math.abs(rect.left+rect.width/2-box.left-box.width/2)};
      }));
      assert.equal(cards.length,3);
      assert.ok(cards.every(c=>c.font>=18&&c.center<1&&Math.abs(c.width-cards[0].width)<1&&c.height===cards[0].height));
      assert.ok(await practice(i).locator('.vi-length .vf-note .katex-accent svg').count()>0);
      assert.equal(await practice(i).locator('.vi-length .vf-note .sqrt svg').count(),1);
      const visual=await practice(i).locator('.katex-html').allTextContents();
      assert.doesNotMatch(visual.join(''),/sqrt|overright/);
      assert.match(visual.join(''),i===1?/=13/:/=5/);
    }
  };
  const preview=async()=>{
    const before=await progress();
    await choose('老師全展');
    await $('[data-panel=transfer]').waitFor();
    assert.equal(await $('[data-glossary]').count(),12);
    assert.equal(await $('[data-practice]').count(),3);
    await formulas();
    await inspect('teacher');
    await choose('重新畫');
    await svg.press('ArrowUp');
    await choose('全課已展開');
    assert.equal(await progress(),before);
  };
  assert.equal(await $('[data-predict]').count(),0);
  assert.match(await $('#exploration').innerText(),/有向線段/);
  assert.doesNotMatch(await $('#exploration').innerText(),/零向量|分量/);
  const opening=$('#exploration button[data-link]:not(.vn-intro *,.vi-plane *)');
  assert.deepEqual(await opening.evaluateAll(els=>els.map(el=>el.dataset.link)),['start','end','arrow','size']);
  const tint=el=>el.evaluate(node=>{
    const style=getComputedStyle(node);
    const tint=getComputedStyle(node,'::before');
    return {ink:style.color,background:tint.backgroundColor,line:style.textDecorationLine,
      tintHeight:parseFloat(tint.height),
      width:node.offsetWidth,height:node.offsetHeight};
  });
  assert.equal(await $('.vi-summary').count(),0);
  await inspect('opening');
  await preview();
  assert.equal(await plane.locator('[data-shaft]').count(),0);
  await page.evaluate(()=>document.fonts.ready);
  const start=opening.first();
  const idle=await tint(start);
  assert.equal(idle.line,'none');
  assert.notEqual(idle.background,'rgba(0, 0, 0, 0)');
  assert.ok(idle.height-idle.tintHeight>=5);
  await click(start);
  assert.equal(await plane.getAttribute('data-focus'),'start');
  await start.evaluate(async el=>{
    // On tablets with motion enabled the tint fades in on ::before.
    getComputedStyle(el,'::before').backgroundColor;
    await Promise.allSettled(el.getAnimations({subtree:true}).map(a=>a.finished));
  });
  const lit=await tint(start);
  assert.notEqual(lit.background,idle.background);
  assert.deepEqual({...lit,background:idle.background},idle);
  await button('對照向量 AB').press('Enter');
  assert.equal(await plane.getAttribute('data-focus'),'arrow');
  assert.equal(await plane.locator('.vo-symbols button[data-link=arrow]').getAttribute('data-lit'),'true');
  await button('對照向量的長度').press('Enter');
  assert.equal(await plane.getAttribute('data-focus'),'size');
  await page.keyboard.press('Escape');
  assert.equal(await plane.getAttribute('data-focus'),'');
  const gridTop=()=>svg.evaluate(el=>el.getBoundingClientRect().top+scrollY);
  const beforeCompare=await gridTop();
  await choose('試試平移');
  await plane.locator('[data-shaft]').waitFor();
  assert.ok(Math.abs(await gridTop()-beforeCompare)<1,'keep the coordinate grid in place');
  assert.equal(await plane.locator('.vi-controls').count(),0);
  assert.equal(await plane.locator('.vi-gesture').count(),1);
  assert.equal(await $('.vi-displacement').evaluate(el=>getComputedStyle(el).animationName===
    (matchMedia('(prefers-reduced-motion: reduce)').matches?'none':'vi-fade')),true);
  if(width>768){
    await svg.scrollIntoViewIfNeeded();
    const xy=await svg.evaluate(el=>{
      const {x,y}=new DOMPoint(210,221).matrixTransform(el.getScreenCTM());
      return [x,y,38*el.getScreenCTM().a];
    });
    await page.mouse.move(xy[0],xy[1]);
    await page.mouse.down();
    await page.mouse.move(xy[0]+xy[2],xy[1]-xy[2],{steps:5});
    await page.mouse.up();
    assert.match(await svg.getAttribute('aria-label'),/綠箭頭從 \(0, −1\) 到 \(3, 1\)/);
  }
  await draw(-4,2);
  assert.match(await plane.locator('.vi-constant').innerText(),/位移 \(3, 2\)/);
  assert.equal(await plane.locator('.vi-gesture').count(),0);
  assert.match(await svg.getAttribute('aria-label'),/綠箭頭從 \(−4, 2\) 到 \(−1, 4\)/);
  await choose('從 C 畫箭頭');
  assert.equal(await svg.locator('.vi-pulse').count(),1);
  assert.ok(await button('核對箭頭').isDisabled());
  const before=await progress();
  await draw(3,2);
  assert.equal(await svg.locator('.vi-pulse').count(),0);
  await choose('核對箭頭');
  assert.match(await plane.innerText(),/一樣長/);
  assert.equal(await progress(),before);
  assert.equal(await $('[data-example]').count(),0);
  await inspect('wrong endpoint');
  assert.equal(await button('保留我的箭頭，繼續改').count(),0);
  await svg.focus();
  await page.keyboard.press('ArrowRight');
  await choose('核對箭頭');
  assert.match(await plane.innerText(),/向右 3 格，這一步對了/);
  assert.equal(await button('保留我的箭頭，繼續改').count(),0);
  await svg.press('ArrowDown');
  assert.equal(await $('[data-example]').count(),0);
  await choose('核對箭頭');
  await $('[data-example]').waitFor();
  assert.equal(await $('#investigation > .c3-rule').count(),0);
  assert.deepEqual(await $('#investigation > p b').allTextContents(),['位置','位移']);
  await choose('分開看');
  await choose('比較 (3, 2) 和 (2, 3)');
  assert.match(await plane.innerText(),/點 T/);
  assert.match(await svg.getAttribute('aria-label'),/D\s*\(4, 1\).*T \(3, 2\)/);
  await choose('收起橘箭頭');
  await choose('回看平移');
  await click(plane.locator('.vi-actions button'));
  assert.match(await plane.innerText(),/終點也重合/);
  // Resume with a checked mistake. A teacher preview must not overwrite it.
  const center=sel=>$(sel).first().evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
  await center('.vi-triangle');
  await choose('1 減 5');
  const partial=await progress();
  await page.reload();
  await $('.vo-eval[data-result=wrong]').waitFor();
  assert.equal(await progress(),partial);
  await preview();
  assert.equal(await $('.vo-eval').getAttribute('data-result'),'wrong');
  await button('5 減 1').press('Enter');
  await center('#reason');
  await $('.vi-distance').waitFor();
  await choose('重播路程與位移');
  await center('.vi-rules');
  await click($('.vi-origin-plot .c3-choice'));
  const handle=$('.vt-figure [role=slider]');
  await handle.press('ArrowDown');
  assert.equal(await handle.getAttribute('aria-valuenow'),'4.75');
  await handle.press('Home');
  assert.equal(await handle.getAttribute('aria-valuenow'),'0');
  await handle.press('End');
  await click($('.vt-directions button').last());
  await click($('.vt-options button').first());
  assert.equal(await $('#apply').count(),0);
  await click($('.vt-options button').nth(1));
  await inspect('return trip');

  const fill=async(selector,order)=>{
    const panel=$(selector);
    for(const i of order)await click(panel.locator('.vi-bank button').nth(i));
    await click(panel.locator('.vi-confirm button'));
  };
  await fill('.vt-calc',[2,0,3,1]);
  const length=(n,i)=>click(practice(n).locator('.vi-length .c3-choice').nth(i));
  await length(1,0);
  assert.equal(await $('.vf-length-pq .vf-note').getAttribute('data-error'),'true');
  assert.equal(await $('.vf-match').count(),0);
  await length(1,1);
  for(const i of [0,3])await click($('.vf-options button').nth(i));
  await click($('.vf-match-result button'));
  await fill('.vf-build',[1,0,3,2]);
  const endpoint=$('.vf-grid');
  await endpoint.press('ArrowLeft');
  await click($('.vf-place .vi-confirm button'));
  assert.equal(await $('.vf-place .vf-note').getAttribute('data-error'),'true');
  assert.equal(await $('.vf-length-cd').count(),0);
  for(const key of ['ArrowLeft','ArrowLeft','ArrowUp','ArrowUp','ArrowUp','ArrowUp'])await endpoint.press(key);
  await click($('.vf-place .vi-confirm button'));
  await length(3,0);
  assert.equal(await $('.vi-summary').count(),0);
  assert.match(await practice(3).innerText(),/原點到 D/);
  assert.notEqual(await progress(),'100');
  await length(3,2);
  assert.equal(await $('.vf-length-cd .c3-choice:disabled').count(),3);
  assert.equal(await progress(),'100');
  await formulas();
  await inspect('finished');
  await page.reload();
  await $('#transfer').waitFor();
  assert.equal(await progress(),'100');
  await $('.vi-summary').waitFor();
  await click($('[title="重新閱讀本課"]'));
  assert.equal(await progress(),'0');
  assert.equal(await $('article figure').count(),1);
  if(width>768){
    for(const finished of [false,true]){
      await page.evaluate(f=>localStorage.setItem('visual-aids-book-v1:vector-combinations-a-1',
        JSON.stringify({observed:true,attempts:[1,0,0],finished:f})),finished);
      await page.reload();
      await $('#transfer').waitFor();
      assert.equal((await progress())==='100',finished);
      assert.equal(await $('[data-practice] .vi-builder').count(),2);
    }
    await page.evaluate(()=>localStorage.setItem('visual-aids-book-v1:vector-combinations-a-1',
      JSON.stringify({version:1,building:true,built:true,d:[4,1],compared:true,rows:[[1,-2],[5,1]],
        checked:[true,true],identified:true,count:3,finished:true})));
    await page.reload();
    await $('#transfer').waitFor();
    assert.equal(await progress(),'100');
    assert.equal(await $('[data-practice] .vi-builder').count(),2);
    await click($('[title="重新閱讀本課"]'));
  }
  await choose('目錄');
  await $('.book-index a[aria-current][href="#/book/vector-combinations-a/1"]').waitFor();
}
