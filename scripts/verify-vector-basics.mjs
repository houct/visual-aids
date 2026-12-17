import assert from 'node:assert/strict';

// Called inside the regular chapter runner, in a fresh browser context per viewport.
export async function verifyVectorBasics({page,click,progress,inspect,width}){
  const $=s=>page.locator(s);
  const button=name=>page.getByRole('button',{name,exact:true});
  const choose=name=>click(button(name));
  const plane=$('[data-panel=main]');
  const svg=plane.locator('svg[role=img]');
  const draw=async(x,y)=>{
    await svg.evaluate(el=>el.scrollIntoView({block:'center'}));
    const p=await svg.evaluate((el,[x,y])=>{
      const pt=new DOMPoint(39+38*(x+4),31+38*(4-y)).matrixTransform(el.getScreenCTM());
      return [pt.x,pt.y];
    },[x,y]);
    if(width<=768)await page.touchscreen.tap(...p);
    else await page.mouse.click(...p);
  };
  const preview=async()=>{
    const before=await progress();
    await choose('老師全展');
    await $('[data-panel=transfer]').waitFor();
    assert.equal(await $('article figure').count(),4);
    assert.equal(await $('[data-practice]').count(),3);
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
  const rows=$('.vi-sum');
  const tile=(i,j)=>click(rows.nth(i).locator('.vi-bank button').nth(j));
  await tile(0,1);await tile(0,0);await tile(1,0);
  assert.ok(await button('核對列式').isDisabled());
  await tile(1,1);
  await choose('核對列式');
  assert.match(await rows.nth(1).innerText(),/負值/);
  assert.equal(await $('#reason').count(),0);
  const partial=await progress();
  await page.reload();
  await rows.first().waitFor();
  assert.equal(await progress(),partial);
  assert.match(await rows.first().innerText(),/順序正確/);
  await preview();
  assert.match(await rows.nth(1).innerText(),/負值/);
  await click(rows.nth(1).locator('.vi-slot').first());
  await tile(1,0);
  await choose('核對列式');
  const reverse=$('[data-panel=variant]');
  await reverse.waitFor();
  await choose('交換起終點');
  assert.match(await reverse.locator('svg[role=img]').getAttribute('aria-label'),/BA.*−3, −4.*5/);
  await choose('讓 B 與 A 重合');
  assert.match(await reverse.innerText(),/兩點重合/);
  await reverse.locator('input').fill('-1');
  assert.match(await reverse.locator('svg[role=img]').getAttribute('aria-label'),/BA.*3, 4.*5/);
  await inspect('reverse');
  const practice=i=>$('[data-practice="'+i+'"]');
  const answer=async(i,text,wrong)=>{
    const field=practice(i).locator('math-field');
    await field.waitFor();
    const pct=Number(await progress());
    await click(field);
    if(width<=768){
      const key=name=>click($('.book-math-keys').getByRole('button',{name,exact:true}).first());
      await key('清空');
      for(const ch of text)await key(ch==='-'?/^[−-]$/:ch);
      await key('確認');
    }else{
      await page.waitForFunction(el=>document.activeElement===el,await field.elementHandle());
      if(await field.getAttribute('aria-invalid')==='true')await page.keyboard.press('Control+a');
      await page.keyboard.type(text);
      await page.keyboard.press('Enter');
    }
    if(wrong){
      assert.match(await practice(i).innerText(),wrong,'unexpected feedback after '+text+': '+await practice(i).innerText());
      assert.equal(Number(await progress()),pct);
    }else await page.waitForFunction(p=>Number(document.querySelector('[role=progressbar]').getAttribute('aria-valuenow'))>p,pct);
  };
  await answer(1,'-5',/方向反/);
  await answer(1,width>768?'4+1':'5');
  await answer(1,'-12');
  await answer(1,'169',/平方/);
  await answer(1,'13');
  const pick=i=>click($('.vi-options button').nth(i));
  await pick(0);await choose('核對選取');
  assert.match(await practice(2).innerText(),/還有一支/);
  await pick(2);await choose('核對選取');
  assert.match(await practice(2).innerText(),/相反/);
  assert.equal(await $('#transfer').count(),0);
  await pick(2);await pick(3);await choose('核對選取');
  await answer(3,'-3',/位移/);
  await answer(3,'-1');
  await page.reload();
  await practice(3).waitFor();
  await answer(3,'3');
  assert.notEqual(await progress(),'100');
  await answer(3,'5');
  assert.equal(await progress(),'100');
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
      assert.equal(await $('math-field').count(),2);
    }
    await click($('[title="重新閱讀本課"]'));
  }
  await choose('目錄');
  await $('.book-index a[aria-current][href="#/book/vector-combinations-a/1"]').waitFor();
}
