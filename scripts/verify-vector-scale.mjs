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
  assert.equal(await $('#reason,#transfer').count(),0);
  await choose('老師全展');
  await $('.vi-summary').waitFor();
  assert.equal(await $('article figure').count(),2);
  assert.equal(await $('[data-practice]').count(),3);
  await inspect('teacher');
  await choose('全課已展開');
  assert.equal(await progress(),'0');
  if(motion){
    await read('.vs-movie');
    await choose('暫停');
    await choose('繼續播放');
    await page.waitForFunction(()=>document.querySelector('.vs-movie svg[role=img]').getAttribute('aria-label').includes('零向量'));
    await page.waitForFunction(()=>document.querySelector('.vs-movie svg[role=img]').getAttribute('aria-label').includes('反向量'));
  }else assert.ok(!(await $('.vs-movie .vs-replay').isVisible()));
  const before=await progress();
  for(const [n,word] of [['0','零向量'],['−1','反向量'],['−1.5','反向'],['1','同向'],['½','一半']]){
    await choose('係數 '+(n==='½'?'0.5':n));
    assert.ok((await $('.vo-direction').innerText()).includes(word));
    assert.equal(await progress(),before);
  }
  await read('.vo-after > .katex-inline-wrap:last-of-type');
  const mark=i=>click($('.vi-options button').nth(i));
  await mark(0);await choose('核對選取');await expectHint(/負係數/);
  await mark(0);await mark(1);await choose('核對選取');await expectHint(/還有/);
  assert.equal(await $('#reason').count(),0);
  await mark(3);await choose('核對選取');
  await read('.vo-law-example');
  if(motion){
    await $('.vs-calcs.vs-play').waitFor();
    await $('.vo-law-example .vs-replay').evaluate(el=>el.scrollIntoView({block:'end',behavior:'instant'}));
    await choose('重播算式');
    await $('.vs-calcs.vs-play').waitFor();
    await page.waitForFunction(()=>document.querySelector('.vs-calcs').getBoundingClientRect().bottom<=innerHeight-70);
    const delays=await $('.vs-calcs > div').evaluateAll(rows=>rows.map(el=>parseFloat(getComputedStyle(el).animationDelay)));
    assert.ok(delays.length===4&&delays.every((d,i)=>!i||d>delays[i-1]));
  }
  await inspect('distributive laws');
  await read('.vs-collect');
  const term=i=>click($('.vo-term').nth(i));
  await term(0);await choose('核對列式');await expectHint(/鉛直/);
  await term(1);await term(3);await choose('核對列式');await expectHint(/第二個向量/);
  assert.equal(await $('.vo-signs').count(),0);
  assert.ok(await $('.vo-expand > span').evaluateAll(rows=>rows.every(row=>{
    const [a,b]=row.querySelectorAll('button');
    return Math.abs(a.getBoundingClientRect().top-b.getBoundingClientRect().top)<2;
  })));
  await term(3);await choose('核對列式');
  const sign=i=>$('.vo-signs select').nth(i);
  const work=await progress();
  await sign(0).selectOption('-1');await sign(1).selectOption('-1');
  await expectHint(/減去負數/);
  assert.equal(await $('.vo-answer').count(),0);
  assert.ok(Number(await progress())>Number(work));
  await page.reload();await $('.vo-signs').waitFor();
  assert.equal(await sign(0).isDisabled(),true);
  assert.equal(await sign(1).inputValue(),'-1');
  await sign(1).selectOption('1');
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
  await page.locator('.vo-signs').waitFor();
  assert.equal(await page.locator('.vo-signs select').first().inputValue(),'-1');
  assert.equal(await page.locator('.vi-summary').count(),0);
  await page.locator('[title="重新閱讀本課"]').click();
  await page.reload();
  await page.locator('.vs-movie').waitFor();
  assert.equal(await page.locator('.vo-signs').count(),0);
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
