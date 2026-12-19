import assert from 'node:assert/strict';

export async function verifyVectorScale({page,click,progress,inspect,width}){
  const $=s=>page.locator(s);
  const choose=name=>click(page.getByRole('button',{name,exact:true}).first());
  const read=selector=>$(selector).evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
  const motion=await page.evaluate(()=>matchMedia('(prefers-reduced-motion: no-preference)').matches);
  const expectHint=async pattern=>{
    const hint=$('.vi-feedback').first();
    await hint.waitFor();
    assert.match(await hint.innerText(),pattern);
  };
  await inspect('initial');
  await page.evaluate(()=>document.fonts.ready);
  const layout=await $('.vs-stops').evaluate(group=>{
    const rect=group.getBoundingClientRect();
    const buttons=[...group.querySelectorAll('button')];
    const boxes=buttons.map(b=>b.getBoundingClientRect());
    const rows=new Map();
    for(const box of boxes)rows.set(box.top,(rows.get(box.top)??0)+1);
    return {
      width:rect.width,rows:[...rows.values()],
      fit:boxes.every((b,i)=>b.width>=44&&b.height>=44&&b.left>=rect.left-1&&b.right<=rect.right+1
        &&buttons[i].scrollWidth<=buttons[i].clientWidth+1&&buttons[i].scrollHeight<=buttons[i].clientHeight+1
        &&boxes.slice(0,i).every(a=>a.right<=b.left||a.bottom<=b.top)),
    };
  });
  assert.deepEqual(layout.rows,layout.width>=372?[7]:[4,3]);
  assert.ok(layout.fit,'coefficient buttons must fit, stay separate and have 44px touch targets');
  assert.equal(await $('#reason,#transfer').count(),0);
  await choose('老師全展');
  await $('.vi-summary').waitFor();
  assert.equal(await $('article figure').count(),2);
  assert.equal(await $('[data-practice]').count(),3);
  await inspect('teacher');
  await choose('全課已展開');
  assert.equal(await progress(),'0');
  if(motion){
    if(width<=390)assert.equal(await $('.vs-movie').getAttribute('data-playing'),'false');
    await read('.vs-movie');
    await choose('暫停');
    await choose('繼續播放');
    await page.waitForFunction(()=>document.querySelector('.vs-movie svg[role=img]').getAttribute('aria-label').includes('零向量'),null,{timeout:16500});
    await page.waitForFunction(()=>document.querySelector('.vs-movie svg[role=img]').getAttribute('aria-label').includes('反向量'));
    assert.match(await $('.vs-movie .vi-readout').innerText(),/−1/);
  }else assert.ok(!(await $('.vs-movie .vs-replay').isVisible()));
  const before=await progress();
  const buttonOffset=()=>$('.vs-stops').evaluate(el=>el.getBoundingClientRect().top-el.closest('figure').getBoundingClientRect().top);
  const top=await buttonOffset();
  for(const [n,word] of [['0','零向量'],['−1','反向量'],['負二分之三','反向'],['二分之三','同向'],['1','同向'],['2','長度加倍'],['二分之一','一半']]){
    await choose('係數 '+n);
    assert.ok(Math.abs(await buttonOffset()-top)<1,'changing coefficients must not shift the buttons');
    assert.equal(await $('.vs-stops [aria-pressed=true]').getAttribute('aria-label'),'係數 '+n);
    assert.ok((await $('.vo-direction').innerText()).includes(word));
    if(n.endsWith('二分之三')){
      const ends=await $('.vs-shadow .vs-point').allTextContents();
      assert.deepEqual(ends.map(s=>s.replaceAll(' ','')),['(−6,−3)','(6,3)']);
      assert.equal(await $('.vs-shadow .vs-point[fill="#087a68"]').first().textContent(),ends[Number(n==='二分之三')]);
    }else assert.equal(await $('.vs-shadow').count(),0);
    assert.equal(await progress(),before);
  }
  await read('.vo-after > .katex-inline-wrap:last-of-type');
  await choose('在圖 1 對照負一倍');
  assert.match(await $('.vo-direction').innerText(),/反向量/);
  assert.equal(await $('.vs-stops button[aria-pressed=true]').getAttribute('aria-label'),'係數 −1');
  await read('.vo-after > .katex-inline-wrap:last-of-type');
  const mark=i=>click($('.vi-options button').nth(i));
  await mark(0);await choose('核對選取');await expectHint(/負係數/);
  await mark(0);await mark(1);await choose('核對選取');await expectHint(/還有/);
  assert.equal(await $('#reason').count(),0);
  await mark(3);await choose('核對選取');
  await read('.vs-calcs');
  if(motion){
    await $('.vs-calcs .vs-replay').evaluate(el=>el.scrollIntoView({block:'end',behavior:'instant'}));
    await choose('重播算式');
    await page.waitForFunction(()=>document.querySelector('.vs-calcs [data-from=two]').getAnimations().length);
    const travels=await $('.vs-calcs [data-from=two]').evaluateAll(parts=>parts.map(el=>{
      const animation=el.getAnimations()[0];
      return [animation.effect.getTiming().delay,...animation.effect.getKeyframes().map(f=>f.transform)];
    }));
    assert.ok(travels.length===2&&travels[0][0]<travels[1][0]&&travels[0][1]!==travels[1][1]);
    // Reading past the title while the second 2 is moving must not freeze it.
    await page.waitForFunction(()=>(document.querySelectorAll('.vs-calcs [data-from=two]')[1].getAnimations()[0]?.currentTime??0)>3020);
    await $('.vs-calcs').evaluate(el=>window.scrollBy({top:el.getBoundingClientRect().top-14,behavior:'instant'}));
    await $('.vs-calcs [data-complete=true]').waitFor();
    assert.ok(await $('.vs-calcs [data-at]').evaluateAll(parts=>parts.every(el=>
      getComputedStyle(el).opacity==='1'&&getComputedStyle(el).transform==='none'&&getComputedStyle(el).visibility==='visible')));
  }
  await inspect('distributive laws');
  await read('.vs-collect');
  assert.equal(await $('.vs-collect .katex-display').count(),2);
  assert.equal(await $('.vs-collect [data-from],.vs-collect button').count(),0);
  const term=i=>click($('.vo-term').nth(i));
  await term(0);await choose('核對列式');await expectHint(/鉛直/);
  await term(1);await term(3);await choose('核對列式');await expectHint(/第二個向量/);
  await term(2);await choose('核對列式');await expectHint(/括號/);
  assert.equal(await $('.vs-scope .katex').count(),2);
  await term(2);
  assert.equal(await $('.vo-answer').count(),0);
  assert.ok(await $('.vo-expand > span').evaluateAll(rows=>rows.every(row=>{
    const [a,b]=row.querySelectorAll('button');
    return Math.abs(a.getBoundingClientRect().top-b.getBoundingClientRect().top)<2;
  })));
  const work=await progress();
  await term(3);await choose('核對列式');
  await $('.vo-answer').waitFor();
  assert.equal(await $('.vo-work select').count(),0);
  assert.match(await $('.vo-work').innerText(),/減去負數/);
  assert.ok(Number(await progress())>Number(work));
  await page.reload();
  await $('.vo-answer').waitFor();await inspect('example');
  const row=i=>$('#apply select').nth(i);
  await row(0).selectOption('1');await expectHint(/水平分量/);
  await row(0).selectOption('0');await row(1).selectOption('1');
  const select=i=>click($('.vs-targets button').nth(i));
  await select(0);await select(1);await choose('核對終點');await expectHint(/0/);
  await select(2);await select(3);await choose('核對終點');await expectHint(/鉛直分量/);
  assert.equal(await $('.vs-compare,.vi-summary').count(),0);
  assert.notEqual(await progress(),'100');
  await select(2);await choose('核對終點');
  await $('.vi-summary').waitFor();
  assert.match(await $('.vs-caption').innerText(),/−5.*−2/);
  assert.equal(await progress(),'100');
  await inspect('finished');
  for(const n of ['D','B','A','C']){
    await click($('.vs-compare').getByRole('button',{name:n,exact:true}));
    assert.ok((await $('.vs-compare svg').getAttribute('aria-label')).startsWith('比較 '+n));
  }
  await page.reload();await $('.vi-summary').waitFor();
  assert.equal(await progress(),'100');
  await click($('[title="重新閱讀本課"]'));
  assert.equal(await progress(),'0');
  assert.equal(await $('article figure').count(),1);
  if(width>768)await checkSplit(page);
}

// Start at the shelf, as a returning reader would. Include a partially solved
// mixed calculation and an independent bookmark to the old linear-combination URL.
async function checkSplit(page){
  const root=page.url().split('#')[0];
  await page.evaluate(()=>{
    localStorage.clear();
    const slug='vector-combinations-a',base='visual-aids-book-v1:'+slug+'-';
    localStorage.setItem(base+'2',JSON.stringify({version:2,joined:true,sum:true,exchanged:true,readSum:true,
      difference:true,readProof:true,reversed:true,mode:'common',factor:true,k:-1.5,readLaws:true,
      doubled:true,signs:[-1,0],rows:[-1,-1],selected:[],identified:false}));
    localStorage.setItem(base+'3',JSON.stringify({version:2,built:true,readDefinition:true,turn:2,turned:true,
      readUnique:true,free:[4,4],equations:[1,-1]}));
    localStorage.setItem('houct_book_lesson_progress_v1',JSON.stringify({[slug+':2']:.64,[slug+':3']:.41}));
    localStorage.setItem('houct_last_book_lesson',slug+':2');
  });
  await page.goto(root+'#/book');
  await page.reload();
  const link=page.locator('.book-index a[aria-current][href="#/book/vector-combinations-a/scale"]');
  await link.waitFor();
  await link.click();
  await page.locator('.vo-answer').waitFor();
  assert.equal(await page.locator('.vo-term[aria-pressed=true]').count(),2);
  assert.equal(await page.locator('.vi-summary').count(),0);
  await page.locator('[title="重新閱讀本課"]').click();
  await page.reload();
  await page.locator('.vs-movie').waitFor();
  assert.equal(await page.locator('.vo-answer').count(),0);
  const section=root+'#/book/vector-combinations-a/';
  await page.goto(section+'2');
  await page.locator('.vo-arithmetic').first().waitFor();
  assert.ok(Number(await page.locator('[role=progressbar]').getAttribute('aria-valuenow'))>=64);
  await page.goto(section+'3');
  await page.locator('.vc [data-example]').waitFor();
  assert.equal(await page.locator('[data-example] select').first().inputValue(),'1');
  assert.match(await page.locator('article h1').innerText(),/3-1.4/);
  await page.goto(section+'4');
  await page.locator('.vc [data-example]').waitFor();
  assert.equal(await page.locator('[data-example] select').first().inputValue(),'1');
}
