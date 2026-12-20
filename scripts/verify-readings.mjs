// Run after npm run build, or pass a running Vite URL as the first argument.
import { chromium } from 'playwright-core';
import { existsSync } from 'node:fs';
import assert from 'node:assert/strict';
import { preview } from 'vite';

const server = process.argv[2] ? null : await preview({ preview: { host:'127.0.0.1', port:4196 } });
const url = process.argv[2] || server.resolvedUrls.local[0];
const executablePath = ['C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(existsSync);
const browser = await chromium.launch({ executablePath });
try {
  for (const width of [1280,390,320]) {
    const page = await browser.newPage({viewport:{width,height:820},hasTouch:width<500});
    const errors = [];
    page.on('pageerror',e=>errors.push(e.message));
    page.setDefaultTimeout(6000);
    await page.route('https://**/*',r=>r.abort());
    const get = s=>page.locator(s);
    const button = name=>page.getByRole('button',{name,exact:true});
    const storage = ()=>page.evaluate(()=>[localStorage.getItem('houct_last_book_lesson'),localStorage.getItem('houct_book_lesson_progress_v1')]);
    const fits = async ()=>{
      assert.equal(await get('.katex-error').count(),0);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
    };
    await page.goto(url+'#/book?reading=city-circle');
    await get('[data-reading=city-circle]').waitFor();
    assert.equal(await get('.sections > details.chapter-readings').count(),2);
    assert.equal(await get('.chapter-readings a').count(),2);
    const before=await storage();
    await get('[data-reading=city-circle]').click();
    await get('.ra-pick').waitFor();
    await fits();
    await button('走直線').click();
    assert.match(await get('.ra-reading').first().innerText(),/2.83/);
    await get('[aria-label="目的地 x 坐標"]').press('Home');
    await button('沿街走').click();
    assert.match(await get('.ra-reading').first().innerText(),/7 格/);
    const map=get('.ra-pick');
    await map.scrollIntoViewIfNeeded();
    const box=await map.boundingBox();
    const point={x:box.width/4,y:box.height/3};
    if(width<500) await map.tap({position:point});
    else await map.click({position:point});
    assert.equal(await get('.ra-controls output').first().innerText(),'-3');
    assert.match(await get('.ra-reading annotation').first().textContent(),/\|-3\|/);
    const walk = async path=>{
      for(const direction of path) await button('向'+direction+'走').click();
    };
    await walk('東西');
    assert.match(await get('.ra-route .ra-reading').innerText(),/多走 2 格/);
    await button('退一步').click();
    await walk('東東北北');
    for(const path of ['東東東北北','北北東東東']){
      await button('重新走').click();
      await walk(path);
    }
    assert.equal(await get('.ra-solutions span').count(),2);
    await button('整個平面').click();
    await get('.ra-grid polygon').waitFor();
    await get('[aria-label="半徑"]').press('End');
    await get('input[type=checkbox]').check();
    await button('只看路口').click();
    assert.match(await get('.ra-reading').nth(2).innerText(),/20 個路口/);
    for(let i=0;i<3;i++) await button('再走一邊').click();
    assert.match(await get('.ra-around .ra-reading').innerText(),/32 ÷ 8 = 4/);
    await get('[aria-label="量周長的半徑"]').press('End');
    assert.match(await get('.ra-around .ra-reading').innerText(),/40 ÷ 10 = 4/);
    await button('比較直線量法').click();
    assert.match(await get('.ra-around').innerText(),/28.28/);
    await button('(3, 4)').click();
    assert.deepEqual(await get('.ra-shapes strong').allTextContents(),['在外面','在外面','在邊界上']);
    assert.deepEqual(await get('.ra-shapes > div > span:last-of-type').allTextContents(),['5 格','7 格','4 格']);
    await button('詢問路口 0, 3').click();
    assert.match(await get('.ra-mystery .ra-reading').innerText(),/三種量法的結果相同/);
    await button('重新選路口').click();
    await button('詢問路口 3, 4').click();
    await button('直線距離').click();
    assert.match(await get('.ra-mystery .ra-reading').innerText(),/得到 5 格/);
    await button('切比雪夫距離').click();
    await button('換一座城市').click();
    await button('詢問路口 -2, 2').click();
    assert.match(await get('.ra-mystery .ra-reading').innerText(),/約 2.83 格/);
    await get('.ra-prose details summary').nth(1).click();
    await fits();
    await get('.ra-next').click();
    await get('.ra-ruler').waitFor();
    await button('29 格').click();
    assert.match(await get('.ra-ruler .ra-reading').innerText(),/1681[\s\S]*1682/);
    for(let i=0;i<4;i++) await button('下一步').click();
    assert.match(await get('.ra-stage').innerText(),/小正方形/);
    await button('CF').click();
    assert.match(await get('.ra-stage').innerText(),/CF = a/);
    await button('下一步').click();
    assert.match(await get('.ra-stage').innerText(),/再做一次/);
    await button('重看作圖').click();
    assert.ok(await button('上一步').isDisabled());
    await button('連續播放').click();
    await button('停止連播').click();
    for(let i=0;i<2;i++) await button('反推下一組').click();
    assert.match(await get('.ra-approx .ra-reading').innerText(),/41 ÷ 29[\s\S]*−1/);
    await button('往回遞降').click();
    assert.match(await get('.ra-approx .ra-reading').innerText(),/17 ÷ 12[\s\S]*\+1/);
    for(let i=0;i<6;i++) await button('反推下一組').click();
    assert.match(await get('.ra-approx .ra-reading').innerText(),/3363 ÷ 2378/);
    await button('回到第一組').click();
    assert.ok(await button('往回遞降').isDisabled());
    await button('式 (2)').click();
    assert.equal(await page.evaluate(()=>document.activeElement.id),'measure-eq-2');
    if(width<500) await get('.ra-mobile-nav summary').click();
    await get(width<500?'.ra-mobile-nav button':'.ra-nav button').nth(2).click();
    await get('.ra-prose details summary').last().click();
    await button('放大內文字級').click();
    await fits();
    await get('.ra-back').click();
    await get('[data-reading=common-measure]').waitFor();
    assert.equal(await get('.chapter-readings[open]').getAttribute('data-series'),'數學專題');
    await get('.chapter-readings[data-series=數學探索] summary').click();
    await get('[data-reading=city-circle]').waitFor();
    assert.deepEqual(await storage(),before);
    assert.deepEqual(errors,[]);
    await page.close();
    console.log(width,'px · two readings OK');
  }
} finally {
  await browser.close();
  await server?.close();
}
