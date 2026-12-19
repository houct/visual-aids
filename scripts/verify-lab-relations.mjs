import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

// Run on the same page as the v0.1 interactions, without a separate test fixture.
export async function verifyRelations(page,mobile,drag,tap) {
  const button=name=>page.getByRole('button',{name,exact:true});
  const click=name=>button(name).click();
  const label=name=>page.getByLabel(name,{exact:true});
  const shapes=page.locator('[data-object]');
  const expression=()=>page.locator('.vl-expression').innerText();
  const point=async name=>page.locator('[data-object="'+name+'"]>g').last().evaluate(el=>{
    const pt=new DOMPoint().matrixTransform(el.getScreenCTM());return [pt.x,pt.y];
  });
  const tip=async name=>page.locator('[data-object="'+name+'"]>g').last().evaluate(el=>{
    const head=el.querySelector('path[fill="currentColor"]');
    const pt=head.getPointAtLength(0).matrixTransform(head.getScreenCTM());return [pt.x,pt.y];
  });
  await click('拿兩支箭頭試試');
  assert.equal(await page.locator('.vl-inspector').count(),0);
  await click('接起來');
  assert.equal(await shapes.count(),3);
  assert.match(await expression(),/u \+ v/);
  const finish=await tip('w');
  await click('換順序');
  assert.match(await expression(),/v \+ u/);
  assert.deepEqual(await tip('w'),finish);
  const [x,y]=await tip('u'),[ox]=await point('u');
  await drag([x,y],[x-(x-ox)/3,y]);
  await tap(await tip('w'));
  assert.match(await expression(),/\(1, 3\)/);
  await click('更多');
  await click('修改關係');
  await label('運算方式').selectOption('subtract');
  await click('交換順序');
  await click('套用關係');
  if(mobile)await click('物件清單');
  assert.match(await page.locator('.vl-rule').innerText(),/v − u/);
  await click('選取 u');await click('刪除');
  await click('取消');
  await click('刪除');
  await click('保留結果，解除連動');
  assert.equal(await shapes.count(),2);
  await click('選取 w');
  assert.equal(await page.locator('.vl-rule').count(),0);
  await click('復原');
  await click('選取 u');await click('刪除');
  await click('一併刪除');
  assert.equal(await shapes.count(),1);
  await click('復原');
  assert.equal(await shapes.count(),3);

  await click('範本與檔案');
  const download=page.waitForEvent('download');
  await click('匯出 JSON');
  const file=await download;
  const bytes=await readFile(await file.path());
  const data=JSON.parse(bytes.toString());
  assert.equal(data.objects[2].op,'subtract');
  assert.deepEqual(data.objects[2].inputs,[data.objects[1].id,data.objects[0].id]);
  await page.locator('.vl-card').nth(2).click();
  await click('開啟作品');
  assert.equal(await shapes.count(),2);
  await label('圖上倍數').focus();
  await page.keyboard.press('Home');
  assert.match(await expression(),/−3 × u/);
  await page.keyboard.press('End');
  assert.match(await expression(),/3 × u/);
  await click('範本與檔案');
  const upload=async buffer=>label('開啟 JSON').setInputFiles({name:'test.json',mimeType:'application/json',buffer});
  await upload(Buffer.from('{"schemaVersion":999}'));
  await page.locator('.vl-works [role=alert]').waitFor();
  assert.equal(await shapes.count(),2);
  await upload(bytes);
  await click('開啟作品');
  assert.equal(await shapes.count(),3);
  assert.match(await expression(),/v − u/);
  await page.reload();
  await page.locator('.vl-expression').waitFor();
  assert.match(await expression(),/v − u/);

  if(!mobile){
    await click('物件');
    await click('選取 u');
    await label('分量x').fill('4');
    await click('套用變更');
    assert.match(await page.locator('[data-name=w]').innerText(),/−5, 1/);
    await click('建立運算');
    await label('運算方式').selectOption('scale');
    await label('向量').selectOption({index:2});
    await label('係數 k').fill('1/2');
    await click('留下結果');
    await click('選取 w');
    await click('修改關係');
    await label('被減向量').selectOption({index:2});
    await page.getByText(/循環引用/).waitFor();
    assert.ok(await button('套用關係').isDisabled());
    await click('取消');
  }

  await click('範本與檔案');
  await page.locator('.vl-card').first().click();await click('開啟作品');
  assert.equal(await shapes.count(),5);
  // Loading a work closes the inspector. Wait for the board's resized coordinate system.
  await page.waitForFunction(()=>{
    const el=document.querySelector('.vl-plane');
    return +el.querySelector('rect').getAttribute('width')===el.getBoundingClientRect().width;
  });
  const position=async name=>page.locator('[data-object="'+name+'"] circle').last().evaluate(el=>{
    const b=el.getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2];
  });
  const [bx,by]=await position('B');
  const [dx,dy]=await position('D');
  const step=(dx-bx)/4;
  await drag([bx,by],[bx-step,by+step]);
  const [nx,ny]=await position('D');
  assert.ok(Math.abs(dx-nx-step)<.1&&Math.abs(ny-dy-step)<.1,'D follows B '+JSON.stringify({bx,by,dx,dy,nx,ny,step}));
  await click('範本與檔案');await page.locator('.vl-card').nth(1).click();await click('開啟作品');
  assert.match(await expression(),/u \+ v/);
}
