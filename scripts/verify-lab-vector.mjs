// After npm run build: node scripts/verify-lab-vector.mjs
// Optional first argument: a running development server instead of the local dist files.
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {join} from 'node:path';
import {verifyRelations} from './verify-lab-relations.mjs';
import {verifyMix} from './verify-lab-mix.mjs';
import {verifyTools} from './verify-lab-ux.mjs';
const executablePath=['C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(existsSync);
const browser=await chromium.launch({executablePath});
const base=process.argv[2]??'http://localhost';
async function run(width,height) {
  const mobile=width<=760, touch=width<=768;
  const page=await browser.newPage({viewport:{width,height},hasTouch:touch});
  page.setDefaultTimeout(10000);
  page.setDefaultNavigationTimeout(30000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',route=>{
    const url=new URL(route.request().url());
    if(url.origin!==new URL(base).origin)return route.abort();
    if(process.argv[2])return route.continue();
    return route.fulfill({path:join('dist',url.pathname==='/'?'index.html':url.pathname)});
  });
  const button=name=>page.getByRole('button',{name,exact:true});
  const click=name=>button(name).click();
  const input=name=>page.getByLabel(name,{exact:true});
  const svg=page.locator('.vl-plane');
  const rows=page.locator('.vl-item');
  const storage=()=>page.evaluate(()=>JSON.stringify({...localStorage}));
  const cdp=await page.context().newCDPSession(page);
  const send=(type,...positions)=>cdp.send('Input.dispatchTouchEvent',{type,
    touchPoints:positions.map(([x,y],id)=>({x,y,id}))});
  const drag=async(a,b)=>{
    if(touch){
      await send('touchStart',a);
      await send('touchMove',b);
      await send('touchEnd');
    }else{
      await page.mouse.move(...a);await page.mouse.down();
      await page.mouse.move(...b,{steps:4});await page.mouse.up();
    }
  };
  const tap=async p=>touch?page.touchscreen.tap(...p):page.mouse.click(...p);
  const value=async name=>input(name).inputValue();
  const coords=async()=>Promise.all(['起點x','起點y','分量x','分量y'].map(value));
  const panel=async()=>{if(mobile)await click('物件清單')};
  await page.goto(base+'/#/lab/vector2d');
  await svg.waitFor();
  const openInspector=async()=>{
    if(!mobile&&await button('物件').getAttribute('aria-expanded')==='false')await click('物件');
    await page.waitForFunction(()=>{
      const el=document.querySelector('.vl-plane');
      return Number(el?.querySelector('rect')?.getAttribute('width'))===el?.getBoundingClientRect().width;
    });
  };
  await openInspector();
  const before=await storage();
  const {x,y,width:w,height:h}=await svg.boundingBox();
  const unit=Math.max(24,Math.min(52,Math.floor(Math.min(w/10,h/9))));
  const pos=(a,b)=>[x+w/2+a*unit,y+h/2-b*unit];
  const origin=pos(0,0);
  assert.equal(await page.locator('[data-object]').count(),0);
  await drag(pos(-2,-1),pos(1.1,1.2));
  await panel();
  assert.deepEqual(await coords(),['-2','-1','3','2']);
  await panel();
  await drag(pos(-.5,0),pos(.5,1));
  await panel();
  assert.deepEqual(await coords(),['-1','0','3','2']);
  await panel();
  await drag(pos(2,2),pos(1,2));
  await panel();
  assert.deepEqual(await coords(),['-1','0','2','2']);
  await click('復原');
  assert.deepEqual(await coords(),['-1','0','3','2']);
  await click('重做');
  assert.deepEqual(await coords(),['-1','0','2','2']);
  await click('鎖定 u');
  assert.equal(await input('分量x').isDisabled(),true);
  await click('解鎖 u');
  await click('隱藏 u');
  assert.equal(await page.locator('[data-object]').count(),0);
  await button('顯示被隱藏的 1 個物件').waitFor();
  await click('顯示 u');
  await panel();

  await click('向量');
  await tap(origin);
  await tap(origin);
  await panel();
  assert.deepEqual(await coords(),['0','0','0','0']);
  await panel();
  await drag(origin,pos(0,-2));
  await panel();
  assert.deepEqual(await coords(),['0','0','0','-2']);
  await panel();
  await click('點');
  await tap(pos(2,1));
  await panel();
  assert.equal(await rows.count(),3);
  assert.equal(await value('坐標x'),'2');
  await click('新增');
  await click('新增向量');
  await input('名稱').fill('w');
  await input('分量x').fill('-1/2');
  await input('分量y').fill('1/0');
  await click('加入畫布');
  await page.getByRole('alert').waitFor();
  await input('分量y').fill('3');
  await click('加入畫布');
  await panel();
  assert.deepEqual(await coords(),['0','0','-0.5','3']);
  await click('終點');
  await input('終點x').fill('1');
  await click('套用變更');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Shift+ArrowUp');
  assert.deepEqual(await coords(),['1','0','1','4']);
  await click('刪除');
  assert.equal(await rows.count(),3);
  await panel();
  await click('回到原點');
  await click('向量');
  if(touch){
    await send('touchStart',pos(-1,0));await send('touchMove',pos(-1,2));
    await send('touchCancel');
    await send('touchStart',pos(-1,0),pos(1,0));
    await send('touchMove',pos(-2,0),pos(2,0));
    await send('touchEnd');
    await page.waitForFunction(()=>document.querySelector('.vl-zoom span').textContent!=='100%');
  }else{
    await page.mouse.move(...pos(-1,0));await page.mouse.down();
    await page.mouse.move(...pos(-1,2));await page.keyboard.press('Escape');await page.mouse.up();
    await page.mouse.wheel(0,-140);
    await page.waitForFunction(()=>document.querySelector('.vl-zoom span').textContent!=='100%');
  }
  await click('顯示全部');
  assert.equal(await page.locator('[data-object]').count(),3);
  await click('操作說明');
  await click('知道了');
  assert.equal(await storage(),before);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
  const drawing=()=>page.locator('[data-object]').evaluateAll(els=>els.map(el=>el.outerHTML));
  const last=await drawing();
  const zoom=await page.locator('.vl-zoom span').textContent();
  await page.reload();await svg.waitFor();
  await openInspector();
  assert.deepEqual(await drawing(),last);
  assert.equal(await page.locator('.vl-zoom span').textContent(),zoom);
  await click('復原');
  assert.equal(await page.locator('[data-object]').count(),4);
  await click('重做');
  assert.equal(await page.locator('[data-object]').count(),3);
  await panel();
  page.once('dialog',d=>d.accept());
  await click('清空畫布');
  assert.equal(await page.locator('[data-object]').count(),0);
  await page.reload();await svg.waitFor();
  await openInspector();
  assert.equal(await page.locator('[data-object]').count(),0);
  await click('復原');
  assert.equal(await page.locator('[data-object]').count(),3);
  await click('重做');
  await panel();
  await page.locator('.vl-example').click();
  await page.locator('[data-object="u"]').waitFor();
  assert.equal(await page.locator('[data-object]').count(),2);
  await page.getByRole('link',{name:'回活課本'}).click();
  await page.waitForURL('**/#/book');
  await page.locator('.vl-lab').waitFor({state:'detached'});
  await page.goBack();
  await svg.waitFor();
  await openInspector();
  assert.equal(await page.locator('[data-object]').count(),2);
  assert.equal(await storage(),before);
  if(width===1360){
    await click('平移');
    for(let i=0;i<2;i++)await drag(pos(-4,0),pos(5,0));
    await click('找回畫面外的物件');
    assert.equal(await page.locator('[data-object]').count(),2);
    page.once('dialog',d=>d.accept());
    await click('清空畫布');
    // Rebuild the three points from 3-1.1, then move a free arrow between them.
    for(const xy of [[-3,0],[0,2],[1,-1]]){
      await click('點');await tap(pos(...xy));
    }
    await click('向量');await drag(pos(-3,0),pos(0,2));
    assert.deepEqual(await coords(),['-3','0','3','2']);
    await drag(pos(-1.5,1),pos(2.5,0));
    assert.deepEqual(await coords(),['1','-1','3','2']);
    await drag(pos(4,1),pos(3,1));
    assert.deepEqual(await coords(),['1','-1','2','2']);
    await click('新增');await click('新增向量');
    await input('分量x').fill('0');await input('分量y').fill('0');
    await page.keyboard.press('Enter');
    assert.deepEqual(await coords(),['0','0','0','0']);
    await page.keyboard.press('Shift+ArrowRight');
    assert.deepEqual(await coords(),['0','0','1','0']);
    await click('向量');await tap(origin);await tap(origin);
    assert.equal(await rows.count(),6);
    await click('放大');
    await click('回到原點');
    await tap(origin); // cycle through coincident arrows
    assert.equal(await value('名稱'),'v');
  }
  await page.evaluate(()=>sessionStorage.clear());
  await page.reload();await svg.waitFor();
  await verifyRelations(page,mobile,drag,tap);
  await verifyMix(page,drag,tap);
  await verifyTools(page,drag,tap,touch?send:undefined);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
  assert.deepEqual(errors,[]);
  console.log(width+' × '+height+' OK');
  await page.close();
}
try {
  for(const [w,h] of [[1360,860],[768,1024],[390,844],[320,640]])await run(w,h);
}finally{await browser.close()}
