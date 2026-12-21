// Rehearse task paths on the same local station. No student observations or
// response times are inferred from browser automation.
import assert from 'node:assert/strict';
import {storageKey} from '../src/labs/vector2d/stations/mix/activity.ts';

export async function verifyTeaching({page,enter,click,slider,position,drag,read}){
  const link=name=>page.getByRole('link',{name,exact:true}).click();
  const book=()=>page.evaluate(key=>sessionStorage.getItem(key),storageKey);
  const panel=page.locator('.ml-controls');
  const project=page.locator('.mc-project');
  const insight=()=>page.locator('.mc-insight').innerText();
  const setNumber=async (color,n)=>{
    await click('輸入'+color+'倍數');
    await page.getByLabel(color+'倍數',{exact:true}).fill(n);
    await click('套用倍數');
  };
  const visible=async selector=>{
    const result=await page.locator(selector).evaluate(el=>{
      const r=el.getBoundingClientRect(),p=el.closest('.ml-controls')?.getBoundingClientRect();
      return r.top>=(p?.top??0)-1&&r.bottom<=(p?.bottom??innerHeight)+1&&r.left>=0&&r.right<=innerWidth+1;
    });
    assert.ok(result,selector+' outside view');
  };
  const hidden=async ()=>{
    assert.equal(await project.locator('.mc-readout,.mc-ticks,.mc-reading,.mc-shape').count(),0);
    assert.doesNotMatch(await project.innerText(),/\d|到不了|已抵達|成功/);
    assert.doesNotMatch(await project.locator('svg[role=img]').getAttribute('aria-label'),/\d/);
  };
  // First use. Check the entire movement despite four separate keyboard inputs.
  await enter.click();
  await slider.waitFor();
  assert.equal(await slider.locator('[data-guide=true]').count(),2);
  for(let i=0;i<4;i++)await slider.press('ArrowRight');
  assert.match(await panel.innerText(),/綠色多走一次，藍色沒變/);
  assert.match(await panel.innerText(),/從 \(3, 2\) 移到 \(4, 4\)/);
  assert.match(await panel.innerText(),/向右 1 格、向上 2 格/);
  await visible('.mc-delta');
  await visible('.mc-hide');

  // The original figure, comparison and undo history must survive projection.
  const before=await book();
  await click('隱藏讀數');
  await hidden();
  await click('顯示兩次結果');
  assert.match(await project.innerText(),/Q \(3, 2\).*Q \(4, 4\)/s);
  await visible('.mc-reading:last-child');
  await click('從現在的位置再猜');
  await click('藍色減少');await hidden();
  await click('顯示兩次結果');
  assert.match(await project.innerText(),/綠色沒變.*向左 2 格/);
  await click('隱藏讀數');await hidden();
  await page.keyboard.press('Control+z');
  await page.keyboard.press('Escape');
  assert.deepEqual(await book(),before);
  assert.ok(await page.locator('.mc-hide').evaluate(el=>el===document.activeElement));
  // Grab the outer ring while P and Q coincide. The orange endpoint stays put.
  const [x,y]=await position('[data-target]');
  const [ox,oy]=await page.locator('.mc-graph>circle').evaluate(c=>{
    const r=c.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2];
  });
  await drag([x+17,y],[ox+17,oy]);
  assert.match(await read(),/Q \(4, 4\).*P \(0, 0\)/s);
  await click('復原');await click('綠箭頭 × 2');
  await click('留下這次');await click('改規則');await click('各取 0 到 1 份');
  await click('套用規則');await click('比較');
  assert.match(await insight(),/綠色需大於 1/);
  await visible('.mc-compare .mc-options');
  const limited=await book();
  await click('隱藏讀數');await hidden();
  await click('顯示兩次結果');
  assert.match(await project.innerText(),/綠色需大於 1/);
  await click('綠色減少');await click('顯示兩次結果');
  assert.match(await project.innerText(),/綠 × 0.75/);
  await click('回原圖');
  assert.deepEqual(await book(),limited);
  await click('回到操作');
  await click('移動目標');await click('x 減 1');await click('比較');
  assert.match(await insight(),/P 不同/);
  await click('把 P 放回 (4, 4)');
  assert.match(await insight(),/綠色需大於 1/);
  await click('復原');
  assert.match(await read(),/P \(3, 4\)/);

  // A counterexample different from the built-in one. The blue multiplier
  // must be negative. Moving P alone does not alter the endpoint.
  await click('重來');await click('藍箭頭 × 1');
  await setNumber('藍色','-1');
  await click('移動目標');
  for(let i=0;i<5;i++)await click('x 減 1');
  for(let i=0;i<2;i++)await click('y 減 1');
  assert.match(await read(),/Q \(−1, 2\).*P \(−1, 2\)/s);
  await click('綠箭頭 × 1');await click('留下這次');
  await click('改規則');await click('各取 0 到 1 份');
  await click('套用規則');await click('比較');
  assert.match(await insight(),/藍色需小於 0/);
  assert.match(await read(),/Q \(1, 2\).*P \(−1, 2\)/s);
  const task=JSON.parse(await book()).book.free;
  await link('挑戰');
  await page.getByRole('button',{name:'檢查走法'}).waitFor();
  assert.equal(await page.locator('.mc-hide').count(),0);
  await slider.press('ArrowRight');await link('回原圖');
  await click('比較');
  assert.deepEqual(JSON.parse(await book()).book.free,task);
  assert.match(await insight(),/藍色需小於 0/);

  // Change the direction of v. The same green step now lowers the endpoint.
  await click('重來');await click('改方向');
  for(let i=0;i<4;i++)await click('y 減 1');
  await click('回到操作');
  await click('隱藏讀數');await click('從現在的位置再猜');
  await click('綠色增加');await click('顯示兩次結果');
  assert.match(await project.innerText(),/向右 1 格、向下 2 格/);
  await click('回原圖');await click('重來');await link('回實驗室');
  await page.locator('.chapter-labs[open] [data-lab=mix][aria-current]').waitFor();
}
