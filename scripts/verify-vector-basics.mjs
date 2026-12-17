import assert from 'node:assert/strict';

// Called inside the regular chapter runner, in a fresh browser context per viewport.
export async function verifyVectorBasics({page,click,progress,inspect,width}){
  const $=s=>page.locator(s);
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
    assert.equal(await $('.vi .katex-error,.vi math-field,.vi .inline-pill-base').count(),0);
    assert.ok(await $('.vi .katex-mathml mover mo').filter({hasText:'⇀'}).count()>=9);
    assert.equal(await $('.vi .katex-mathml mover mo').filter({hasText:'→'}).count(),0);
    const overflow=await $('.vi .katex-inline-wrap').evaluateAll(els=>els.filter(
      el=>el.scrollWidth>el.clientWidth+3||el.querySelector('.katex-display')?.scrollWidth>el.clientWidth+3
    ).map(el=>el.querySelector('annotation')?.textContent));
    assert.deepEqual(overflow,[],'formulas too wide: '+overflow.join(' '));
    for(const i of [1,3]){
      assert.ok(await practice(i).locator('.c3-solution .katex-accent svg').count()>0);
      assert.equal(await practice(i).locator('.c3-solution .sqrt svg').count(),1);
      const visual=await practice(i).locator('.katex-html').allTextContents();
      assert.doesNotMatch(visual.join(''),/sqrt|overright/);
      assert.match(visual.join(''),i===1?/=13/:/=5/);
    }
  };
  const preview=async()=>{
    const before=await progress();
    await choose('老師全展');
    await $('[data-panel=transfer]').waitFor();
    assert.equal(await $('article figure').count(),4);
    assert.equal(await $('[data-practice]').count(),3);
    await formulas();
    await inspect('teacher');
    await choose('重新畫');
    await choose('向上一格');
    await choose('全課已展開');
    assert.equal(await progress(),before);
  };
  assert.equal(await $('[data-predict]').count(),0);
  await inspect('opening');
  await preview();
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
  assert.match(await svg.getAttribute('aria-label'),/綠箭頭從 \(−4, 2\) 到 \(−1, 4\)/);
  await choose('換你畫一支相等的箭頭');
  assert.ok(await button('確認並疊合').isDisabled());
  const before=await progress();
  await draw(3,2);
  await choose('確認並疊合');
  assert.match(await plane.innerText(),/一樣長/);
  assert.equal(await progress(),before);
  assert.equal(await $('[data-example]').count(),0);
  await inspect('wrong endpoint');
  await choose('保留我的箭頭，繼續改');
  await svg.focus();
  await page.keyboard.press('ArrowRight');
  await choose('確認並疊合');
  assert.match(await plane.innerText(),/水平分量對/);
  await choose('保留我的箭頭，繼續改');
  await choose('向下一格');
  assert.equal(await $('[data-example]').count(),0);
  await choose('確認並疊合');
  await $('[data-example]').waitFor();
  await choose('分開看');
  await choose('回看平移');
  await click(plane.locator('.vi-actions button'));
  assert.match(await plane.innerText(),/終點也重合/);
  const sample=$('[data-example]');
  const tile=(panel,j)=>click(panel.locator('.vi-bank button').nth(j));
  const slot=(panel,j)=>panel.locator('[data-slot="'+j+'"]');
  const check=panel=>click(panel.getByRole('button',{name:'核對列式'}));
  const length=(panel,j)=>click(panel.locator('.vi-length button').nth(j));
  assert.equal(await sample.locator('.vi-slot').count(),0);
  await choose('換我算鉛直分量');
  assert.equal(await sample.locator('.vi-slot').count(),2);
  await tile(sample,0);
  assert.ok(await button('核對列式').isDisabled());
  await tile(sample,1);
  assert.match(await sample.innerText(),/向下 4/);
  await check(sample);
  assert.match(await sample.innerText(),/你的箭頭向下/);
  assert.equal(await $('#reason').count(),0);
  const partial=await progress();
  await page.reload();
  await sample.waitFor();
  assert.equal(await progress(),partial);
  await preview();
  assert.match(await sample.innerText(),/你的箭頭向下/);
  await click(slot(sample,0));await click(slot(sample,1));
  await sample.locator('.vi-bank button').nth(1).press('Enter');
  await tile(sample,0);
  assert.match(await sample.innerText(),/向上 4/);
  await check(sample);
  const reverse=$('[data-panel=variant]');
  await reverse.waitFor();
  await choose('交換起終點');
  assert.match(await reverse.locator('svg[role=img]').getAttribute('aria-label'),/BA.*−3, −4.*5/);
  await choose('讓 B 與 A 重合');
  assert.match(await reverse.innerText(),/兩點重合/);
  await reverse.locator('input').fill('-1');
  assert.match(await reverse.locator('svg[role=img]').getAttribute('aria-label'),/BA.*3, 4.*5/);
  await inspect('reverse');
  const first=practice(1);
  await first.waitFor();
  if(width>768){
    const source=first.locator('.vi-bank button').first();
    await first.evaluate(el=>el.scrollIntoView({block:'center'}));
    await source.dragTo(slot(first,1));
  }else{
    await click(slot(first,1));await tile(first,0);
  }
  assert.equal(await slot(first,1).innerText(),'(−1)');
  assert.equal(await slot(first,0).innerText(),'');
  await tile(first,2);await tile(first,1);await tile(first,3);
  await check(first);
  assert.match(await first.innerText(),/方向反/);
  assert.ok(await slot(first,0).isDisabled());
  assert.equal(await first.locator('.vi-length').count(),0);
  await inspect('one correct row');
  await page.reload();
  await first.waitFor();
  assert.ok(await slot(first,0).isDisabled());
  await click(slot(first,2));await click(slot(first,3));
  await tile(first,3);await tile(first,1);
  assert.match(await first.innerText(),/−12/);
  await check(first);
  const atLength=await progress();
  await length(first,0);
  assert.match(await first.innerText(),/長的平方/);
  assert.equal(await progress(),atLength);
  await length(first,2);
  assert.match(await first.innerText(),/路程/);
  await length(first,1);
  const pick=i=>click($('.vi-options button').nth(i));
  await pick(0);await choose('核對選取');
  assert.match(await practice(2).innerText(),/還有一支/);
  await pick(2);await choose('核對選取');
  assert.match(await practice(2).innerText(),/相反/);
  assert.equal(await $('#transfer').count(),0);
  await pick(2);await pick(3);await choose('核對選取');
  const last=practice(3);
  await last.waitFor();
  const one=width>768?2:1;
  const lastBank=last.locator('.vi-bank button');
  await tile(last,one);
  assert.ok(await lastBank.nth(one).isDisabled());
  assert.ok(await lastBank.nth(3-one).isEnabled());
  await tile(last,0);await tile(last,3);await tile(last,3-one);
  const endpoint=last.locator('[data-panel=endpoint] svg');
  assert.equal(await endpoint.count(),0);
  await check(last);
  await endpoint.waitFor();
  assert.equal(await endpoint.locator('.vi-translate').count(),0);
  assert.equal(await last.locator('.vi-length').count(),0);
  assert.ok(await button('核對終點').isDisabled());
  await draw(-3,4,endpoint);
  await choose('核對終點');
  assert.match(await last.innerText(),/位移當成了終點/);
  assert.notEqual(await progress(),'100');
  await page.reload();
  await last.waitFor();
  assert.match(await endpoint.getAttribute('aria-label'),/D \(−3, 4\)/);
  await draw(-1,2,endpoint);
  await choose('核對終點');
  assert.match(await last.innerText(),/水平分量對/);
  await endpoint.focus();await page.keyboard.press('ArrowUp');
  await choose('核對終點');
  assert.equal(await endpoint.locator('.vi-translate').count(),1);
  await length(last,0);
  assert.match(await last.innerText(),/原點到 D/);
  assert.notEqual(await progress(),'100');
  await length(last,2);
  assert.equal(await progress(),'100');
  await formulas();
  await inspect('finished');
  await page.reload();
  await $('#transfer').waitFor();
  assert.equal(await progress(),'100');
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
