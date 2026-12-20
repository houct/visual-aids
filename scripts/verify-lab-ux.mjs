import assert from 'node:assert/strict';

// End-to-end actions on the actual SVG and native touch targets, without a test-only app API.
export async function verifyTools(page,drag,tap,send){
  const area=page.locator('.vl-plane');
  const btn=name=>page.getByRole('button',{name,exact:true});
  const click=name=>btn(name).click();
  const count=()=>page.locator('[data-object]').count();
  const center=async el=>{
    const box=await el.boundingBox();
    return [box.x+box.width/2,box.y+box.height/2];
  };
  const origin=name=>page.locator('[data-object="'+name+'"]>g').last().evaluate(g=>{
    const pt=new DOMPoint().matrixTransform(g.getScreenCTM());
    return [pt.x,pt.y];
  });
  const rect=async()=>{await area.waitFor();return area.boundingBox()};
  const fresh=async()=>{
    await page.evaluate(()=>sessionStorage.clear());await page.reload();
    await btn('拿兩支箭頭試試').waitFor();
  };
  await fresh();
  const base=await rect();
  const unit=Math.max(24,Math.min(52,Math.floor(Math.min(base.width/10,base.height/9))));
  const [x,y]=await center(area);
  const pt=[x-unit,y];
  const kit=await center(btn('拿兩支箭頭試試'));
  if(send){
    await send('touchStart',kit);await send('touchMove',pt);await send('touchCancel');
    assert.equal(await count(),0);
  }
  await drag(kit,pt);
  await btn('玩斜格').waitFor();
  assert.equal(await count(),2);
  assert.deepEqual(await origin('u'),pt);
  const row=await page.locator('.vl-context').boundingBox();
  assert.ok(row.x>=0&&row.x+row.width<=base.width&&row.y>=base.y&&row.y+row.height<=base.y+base.height);
  assert.ok(row.y>y||row.y+row.height<y||row.x>x||row.x+row.width<pt[0]);
  await tap(pt);
  await click('改選 v');
  await drag(pt,[x,y-unit]);
  assert.deepEqual(await origin('v'),[x,y-unit]);
  assert.deepEqual(await origin('u'),pt);
  await click('復原');
  assert.deepEqual(await origin('v'),pt);
  await click('玩斜格');
  await click('放目標');
  const target=await center(area);
  await tap(target);
  await page.locator('[data-object=P]').waitFor();
  assert.equal(await count(),4);
  await click('復原');assert.equal(await count(),3);
  await click('重做');assert.equal(await count(),4);
  const open=await rect();
  const tip=await origin('v');
  await click('找係數');await page.locator('.mx-answer').waitFor();
  assert.deepEqual(await origin('v'),tip);
  await click('試係數');
  await click('縮小控制板');
  assert.equal(await page.locator('.mx-body').isVisible(),false);
  const folded=await rect();
  if(base.width<=760)assert.ok(folded.height>open.height+100);
  await click('展開控制板');
  assert.equal(await count(),4);
  await click('收起斜格');
  await page.locator('.vl-save[data-state=saved]').waitFor();
  await page.reload();await area.waitFor();
  assert.equal(await count(),4);
  assert.equal(await page.locator('.mx-panel').count(),0);
  await click('玩斜格');
  await page.locator('.mx-panel').waitFor();
  await fresh();
  await click('範本與檔案');await page.locator('.vl-resume').click();
  await click('開啟作品');
  await page.locator('.mx-panel').waitFor();
  assert.equal(await count(),4);
  await fresh();
  await drag(await center(btn('打開斜格紙')),pt);
  await page.locator('.mx-panel').waitFor();
  assert.equal(await count(),4);
  await click('復原');
  assert.equal(await count(),0);
  await click('重做');
  await page.locator('.mx-panel').waitFor();
  assert.equal(await count(),4);
}
