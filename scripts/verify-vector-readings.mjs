// Run with a local Vite URL, or after npm run build.
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {preview} from 'vite';

const server=process.argv[2]?null:await preview({preview:{host:'127.0.0.1',port:4198}});
const url=process.argv[2]||server.resolvedUrls.local[0];
const executablePath=['C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(existsSync);
const browser=await chromium.launch({executablePath});
try{
  for(const width of [1280,390,320]){
    const page=await browser.newPage({viewport:{width,height:865},hasTouch:width<500});
    const errors=[];
    page.on('pageerror',err=>errors.push(err.message));
    await page.route('https://**/*',r=>r.abort());
    const get=s=>page.locator(s);
    const click=(s,name)=>get(s).getByRole('button',{name,exact:true}).click();
    const progress=()=>page.evaluate(()=>['houct_last_book_lesson','houct_book_lesson_progress_v1'].map(k=>localStorage.getItem(k)));
    async function verifyLayout(){
      await page.evaluate(()=>document.fonts.ready);
      assert.equal(await get('.ra-prose section').count(),6);
      assert.equal(await get('.ra-prose figure').count(),await get('.vr-cancel').count()?5:4);
      assert.equal(await get('.ra-prose footer a[href^="#/book/"]').count(),2);
      assert.equal(await get('.katex-error').count(),0);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
      assert.deepEqual(await get('figure').evaluateAll(ns=>ns.filter(el=>el.scrollWidth>el.clientWidth+1).map(el=>el.id)),[]);
    }
    await page.goto(url+'#/book?reading=shoelace',{waitUntil:'domcontentloaded'});
    await get('[data-reading=shoelace]').waitFor();
    assert.equal(await get('[data-reading=euler-line]').count(),1);
    const before=await progress();
    await get('[data-reading=shoelace]').click();
    await get('.vr-laces').waitFor();
    await verifyLayout();
    assert.equal(await get('.vr-advanced').getAttribute('open'),null);
    assert.doesNotMatch(await get('.ra-prose').innerText(),/Σ|∑/);
    assert.match(await get('.vr-formulas').last().textContent(),/x_1y_2/);
    await click('.vr-survey','拆開 ABC 核對');
    for(const [v,ans] of [['刪去這項','18'],['改為 −3','15'],['保留 +3','21']]){
      await click('.vr-survey',v);
      assert.ok((await get('.vr-result b').innerText()).endsWith(ans));
    }
    for(const [op,result] of [['看 ABC','12'],['扣掉 ACD','9'],['加回 ADE','15']]){
      await click('.vr-survey',op);
      assert.ok((await get('.vr-result b').innerText()).endsWith(result+' m²'));
    }
    await get('.vr-notch input[type=checkbox]').check();
    for(const [button,abs] of [['x = 1',15],['穿過 AC',15],['x = 3',21],['x = 5',29]]){
      await click('.vr-notch',button);
      assert.deepEqual(await get('.vr-notch .vr-total b').allTextContents(),[abs+' m²','15 m²']);
    }
    const handle=get('.vr-handle');
    await handle.scrollIntoViewIfNeeded();
    const box=await handle.boundingBox();
    const x=box.x+box.width/2,y=box.y+box.height/2;
    await page.mouse.move(x,y);
    await page.mouse.down();
    await page.mouse.move(x-96*box.width/42,y,{steps:4});
    await page.mouse.up();
    assert.equal(await get('.vr-notch output').innerText(),'3');
    const range=get('.vr-notch input[type=range]');
    await range.press('End');
    await range.press('ArrowLeft');
    await range.press('ArrowLeft');
    assert.match(await get('.vr-chart svg').getAttribute('aria-label'),/27/);
    assert.match(await get('.vr-focus b').innerText(),/−3/);
    await click('.vr-laces','沿用圖 2 的 x = 4.5');
    assert.match(await get('.vr-focus b').innerText(),/−6/);
    await click('.vr-laces','回到原例');
    await get('.vr-laces input[type=checkbox]').check();
    await click('.vr-laces','B → C');
    assert.equal(await get('.vr-tally').count(),0);
    assert.equal(await get('.vr-pair button b').allTextContents().then(v=>v.join('')),'？？？？？');
    await click('.vr-laces','核對這條邊');
    assert.match(await get('.vr-focus b').innerText(),/\+12/);
    await get('.vr-laces input[type=checkbox]').uncheck();
    await click('.vr-laces','反向走');
    assert.match(await get('.vr-focus b').innerText(),/C → B.*−12/);
    await click('.vr-laces','反向走');
    await click('.vr-laces','D → E');
    assert.match(await get('.vr-focus b').innerText(),/\+6/);
    for(const action of ['反向走','改從 B 出發','移到 (1, 1)','移到 (3, 3)','下一條邊']){
      await click('.vr-laces',action);
      if(action!=='下一條邊')assert.match(await get('.vr-focus b').innerText(),/E → D/);
      assert.deepEqual((await get('.vr-tally b').allTextContents()).slice(1),['−15','15 m²']);
    }
    await click('.vr-cancel','消去 BD');
    assert.equal(await get('.vr-strike').count(),2);
    await click('.vr-cancel','再消去 AD');
    assert.equal(await get('.vr-strike').count(),4);
    assert.match(await get('.vr-cancel .vr-note').innerText(),/5 項/);
    await get('.vr-advanced summary').click();
    assert.match(await get('.vr-advanced annotation').last().textContent(),/\\sum/);
    await click('.vr-bowtie','繞外框');
    assert.equal(await get('.vr-bowtie .vr-total b').innerText(),'16');
    await click('.vr-bowtie','走蝴蝶結');
    assert.match(await get('.vr-bowtie .vr-total b').innerText(),/= 0/);
    await verifyLayout();
    await get('.ra-back').click();
    await get('[data-reading=euler-line]').click();
    await get('.vr-find').waitFor();
    await verifyLayout();
    assert.doesNotMatch(await get('.vr-find svg.vr-board').textContent(),/H/);
    const board=get('.vr-find svg.vr-board');
    if(width<500)await board.tap();else await board.click();
    await click('.vr-find','核對猜點');
    assert.match(await board.textContent(),/H/);
    assert.equal(await board.locator('circle[fill=none]').count(),1);
    for(const [name,value] of [['頂點 A','34'],['點 P','−18'],['外心 O','0']]){
      await click('.vr-origin',name);
      assert.ok((await get('.vr-squares b').innerText()).endsWith('= '+value));
    }
    assert.deepEqual(await get('.vr-lengths b').allTextContents(),['5','5','5']);
    await click('.vr-build','和向量 b + c');
    await click('.vr-build','平移到頂點');
    await click('.vr-build','暫停平移');
    await click('.vr-build','繼續平移');
    await click('.vr-build','從 B');
    await click('.vr-build','b + c');
    assert.match(await get('.vr-build .vr-note').innerText(),/落在 Y/);
    await click('.vr-build','a + c');
    await click('.vr-build','從 C');
    assert.doesNotMatch(await get('.vr-status').innerText(),/垂心 H/);
    await click('.vr-build','a + b');
    await page.getByRole('button',{name:'重播平移',exact:true}).waitFor();
    await click('.vr-build','重播平移');
    assert.match(await get('.vr-status').innerText(),/垂心 H/);
    await click('.vr-centers','1 ∶ 2');
    await click('.vr-centers','高');
    for(const [shape,h] of [['直角','B = H'],['鈍角','H'],['正三角形','O = G = H']]){
      await click('.vr-centers',shape);
      assert.ok((await get('.vr-centers svg.vr-board').textContent()).includes(h));
    }
    assert.equal(await get('.vr-divide').count(),0);
    assert.equal(await get('.vr-measures').count(),0);
    await click('.vr-centers','銳角');
    await get('.vr-centers input[type=checkbox]').check();
    assert.deepEqual(await get('.vr-measures b').allTextContents(),['1.202','2.404','2']);
    const orbit=get('.vr-grab');
    await get('.vr-orbit').evaluate(el=>el.scrollIntoView({block:'center'}));
    const grip=await orbit.boundingBox();
    const gx=grip.x+grip.width/2,gy=grip.y+grip.height/2;
    await page.mouse.move(gx,gy);
    await page.mouse.down();
    await page.mouse.move(gx-5*grip.width/2.54,gy,{steps:12});
    await page.mouse.up();
    assert.ok(await get('.vr-track-dot').count()>5);
    assert.equal(await get('.vr-centers circle[cy="-9"]').count(),0);
    assert.notEqual(await get('.vr-measures b').first().innerText(),'1.202');
    await click('.vr-centers','清除足跡');
    assert.equal(await get('.vr-track-dot').count(),0);
    await get('.vr-centers input[type=range]').press('Home');
    await click('.vr-centers','揭曉軌跡');
    assert.equal(await get('.vr-centers circle[cy="-9"]').count(),2);
    await click('.vr-centers','放大圖解');
    await page.keyboard.press('Escape');
    await get('.vr-centers:not(.is-large)').waitFor();
    await verifyLayout();
    assert.deepEqual(await progress(),before);
    assert.deepEqual(errors,[]);
    console.log(width+'px: both articles, all figures, chapter links and lesson progress OK');
    await page.close();
  }
}finally{
  await browser.close();
  await server?.close();
}
