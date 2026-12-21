// Run after npm run build
import { preview } from 'vite';
import { chromium } from 'playwright-core';
import { existsSync } from 'node:fs';
import assert from 'node:assert/strict';

const executablePath = ['C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(existsSync);
const browser = await chromium.launch({ executablePath });
const server = await preview({ build: { outDir: process.env.HOME_DIST || 'dist' }, preview: { host: '127.0.0.1', port: 4185 } });
try {
  for (const width of [1360, 390]) {
    const page = await browser.newPage({viewport:{width, height:860}, hasTouch:width < 500});
    page.setDefaultTimeout(6000);
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(server.resolvedUrls.local[0]);
    await page.locator('.read').waitFor();
    const checkBookLinks = async () => {
      const links = page.locator('.book-index a[href^="#/grade/"], .book-index a[href^="#/aid/"]');
      assert.equal(await links.count(),0);
    };
    await checkBookLinks();
    assert.equal(await page.locator('header a[href="#/search"]').count(),1);
    assert.equal(await page.locator('header a[href="#/guide"]').count(),1);
    assert.ok(await page.locator('.lab .grades a').count());
    if(process.env.HOME_SHOTS) await page.screenshot({path:process.env.TEMP+'/library'+width+'.png'});
    const vectorStart='#/book/vector-combinations-a/1';
    assert.equal(await page.locator('.read').getAttribute('href'),vectorStart);
    assert.equal(await page.locator('.lesson[aria-current]').getAttribute('href'),vectorStart);
    assert.equal(await page.locator('.lesson:visible').count(),4);
    assert.equal(await page.locator('.lesson').count(),11);
    assert.equal(await page.locator('.volumes [aria-pressed=true]').innerText(),'第3冊A');
    assert.match(await page.locator('article h3 [aria-expanded=true]').innerText(),/平面向量/);
    assert.deepEqual(await page.locator('article .lesson-summary [title]').evaluateAll(els=>els.map(el=>el.title)),
      ['11 堂微課','29 張互動圖解','4 堂微課','13 張互動圖解','5 堂微課','8 張互動圖解','2 堂微課','8 張互動圖解']);
    assert.equal(await page.locator('.lesson-time').first().textContent(),'12–15 分');
    const series=page.locator('.sections > details.chapter-readings');
    assert.deepEqual(await series.evaluateAll(nodes=>nodes.map(el=>[el.dataset.series,el.open,el.querySelector('small').textContent])),
      [['數學探索',false,'2 篇'],['數學專題',false,'2 篇']]);
    assert.equal(await page.locator('.sections > details').count(),6);
    const labGroup=page.locator('.sections > details.chapter-labs');
    assert.equal(await labGroup.locator('.index-title').innerText(),'平面向量實驗室');
    assert.equal(await page.locator('header a[href="#/search"]').innerText(),'數學實驗室');
    assert.equal(await page.locator('aside .lab h2').innerText(),'數學實驗室');
    assert.equal(await labGroup.locator('.lab-entry:visible').count(),0);
    await labGroup.locator('summary').click();
    assert.deepEqual(await labGroup.locator('.lab-entry .lesson-name').allTextContents(),['向量搬運台','向量接力場','向量調色盤','自由畫布']);
    assert.equal(await labGroup.locator('a').count(),4);
    await labGroup.locator('[data-lab=mix]').click();
    await page.locator('.ml-station').waitFor();
    await page.getByRole('slider').press('PageUp');
    await page.getByRole('link',{name:'回實驗室'}).click();
    await labGroup.locator('[data-lab=mix][aria-current]').waitFor();
    await labGroup.locator('.lab-resume').waitFor();
    assert.equal(await labGroup.locator('summary small').innerText(),'4 項');
    await labGroup.locator('[data-lab=free]').click();
    await page.locator('.vl-header a[aria-label=回活課本]').click();
    await labGroup.locator('[data-lab=free][aria-current]').waitFor();
    await labGroup.locator('.lab-resume').click();
    await page.locator('.ml-station').waitFor();
    assert.equal(await page.getByRole('slider').getAttribute('aria-valuenow'),'2');
    await page.goBack();
    await labGroup.locator('[data-lab=mix][aria-current]').waitFor();
    assert.equal(await page.locator('.sections > details[open]').count(),1);
    assert.equal(await page.locator('.reading-entry:visible').count(),0);
    await series.first().locator('summary').press('Enter');
    await series.last().locator('summary').click();
    assert.deepEqual(await page.locator('.reading-entry:visible').evaluateAll(nodes=>nodes.map(el=>el.dataset.reading)),
      ['shoelace','midpoints','euler-line','ceva-menelaus']);
    assert.deepEqual(await series.locator('.lesson-code').allTextContents(),['第 1 篇','第 2 篇','第 1 篇','第 2 篇']);
    assert.equal(await series.locator('.lesson-progress').count(),0);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await page.locator('[data-reading=ceva-menelaus]').click();
    await page.locator('[data-article=ceva-menelaus]').waitFor();
    await page.goBack();
    await page.locator('[data-reading=ceva-menelaus][aria-current]').waitFor();
    assert.equal(await page.locator('.sections > details[open]').count(),1);
    assert.equal(await page.locator('.read').getAttribute('href'),vectorStart);
    await page.goto(server.resolvedUrls.local[0]+'#/book');
    await page.locator('.lesson[aria-current]').waitFor();
    for(const [selector, title] of [['h3 [aria-expanded=true]','平面向量'],['summary','向量的運算與線性組合']]){
      const row=page.locator('.book-index '+selector).first();
      const underlined=()=>row.evaluate(el=>[el,...el.querySelectorAll('*')]
        .filter(node=>getComputedStyle(node).textDecorationLine.includes('underline'))
        .map(node=>node.textContent));
      await row.locator('.lesson-summary').hover();
      assert.deepEqual(await underlined(),[title]);
      await page.mouse.move(0,0);
      assert.deepEqual(await underlined(),[]);
    }
    const lessonLinks=()=>page.locator('.lesson').evaluateAll(links=>links.map(link=>link.hash));
    const book = await page.locator('.book-index').boundingBox();
    const side = await page.locator('aside').boundingBox();
    if (width > 900) {
      assert.equal(book.y, side.y);
      assert.ok(Math.abs(book.width / (book.width + side.width) - 0.7) < 0.01);
    } else assert.ok(side.y >= book.y + book.height);
    assert.equal(await page.locator('#tools a').count(),3);
    const range = page.getByRole('slider');
    await range.press('End');
    assert.match(await page.locator('output').innerText(), /相離/);
    await range.press('ArrowLeft');
    assert.match(await page.locator('output').innerText(), /相切/);
    const tabs = page.locator('.volumes button');
    const editions = {};
    const chapterCounts=[[13,8,19,19],[13,7,9,8],[12,9,11],[6,6,5],[7,5,4,8],[6,6],[13,12,11],[10,10,10],[10,11,9],[9,8,7]];
    assert.equal(await tabs.count(),10);
    for(let i=9;i>=0;i--) {
      await tabs.nth(i).click();
      assert.equal(await page.locator('.book-index article').count(),chapterCounts[i].length);
      assert.deepEqual(await page.locator('.book-index h3 .chapter-status').allTextContents(),
        Array(chapterCounts[i].length-Number(i===2)).fill('開發中'));
      if(i>=1&&i<=9){
        const counts=chapterCounts[i];
        const links=[];
        for(const [j,n] of counts.entries()){
          const section=page.locator('.book-index article').nth(j);
          const toggle=section.locator('h3 button');
          if(await toggle.getAttribute('aria-expanded')==='false')await toggle.click();
          await checkBookLinks();
          assert.equal(await section.locator('summary .lesson-summary').count(),i===2 && j===2?3:0);
          assert.equal(await section.locator('.lesson').count(),n);
          links.push(...await lessonLinks());
        }
        assert.equal(new Set(links).size,counts.reduce((a,b)=>a+b));
        if(i!==1){
          assert.ok(links.every(url=>url.includes(i>=8?'-mb/':i>=6?'-ma/':i%2===0?'-a/':'-b/')));
          editions[i]=links;
        }
      }
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth));
    }
    await page.getByRole('button',{name:/數與式/}).click();
    await checkBookLinks();
    assert.equal(await page.locator('.lesson').count(),13);
    const volume=await lessonLinks();
    await page.getByRole('button',{name:/指數與對數/}).click();
    await checkBookLinks();
    assert.equal(await page.locator('.lesson').count(),8);
    volume.push(...await lessonLinks());
    await page.getByRole('button',{name:/多項式/}).click();
    await checkBookLinks();
    assert.equal(await page.locator('.lesson').count(),19);
    volume.push(...await lessonLinks());
    assert.equal(await page.locator('.lesson[href="#/book/polynomial-inequalities/4"]').count(),1);
    await page.getByRole('button',{name:/直線與圓/}).click();
    await checkBookLinks();
    assert.equal(await page.locator('.lesson').count(),19);
    volume.push(...await lessonLinks());
    assert.equal(new Set(volume).size,59);
    await page.locator('summary').nth(2).click();
    const link = page.locator('.lesson[href="#/book/circle-equations/2"]');
    await link.click();
    await page.waitForURL('**/#/book/circle-equations/2');
    await page.waitForFunction(()=>document.body.innerText.includes('配方'));
    await page.getByRole('button',{name:'目錄',exact:true}).click();
    await page.locator('.book-index a[aria-current][href="#/book/circle-equations/2"]').waitFor();
    await page.locator('.read[href="#/book/circle-equations/2"]').waitFor();
    await checkBookLinks();
    await page.locator('.lab input').fill('斜率');
    await page.locator('.lab button').click();
    await page.getByRole('heading',{name:/斜率/}).first().waitFor();
    await page.goBack();
    await page.locator('.stats a').click();
    await page.getByRole('heading',{name:/數學實驗室/}).waitFor();
    await page.goBack();
    await page.locator('nav button').click();
    assert.ok(await page.locator('#tools').evaluate(el=>el.getBoundingClientRect().top < innerHeight));
    // Test a returning student's overview in this disposable browser context only.
    await page.goto(server.resolvedUrls.local[0]+'#/book/polynomial-inequalities/4');
    await page.locator('[data-panel=main]').waitFor();
    const review=page.locator('[aria-label="第一冊學習紀錄"]');
    for(const missing of ['#/book/quadratic-functions/3',null]){
      await page.evaluate(({volume,missing})=>{
        const progress=Object.fromEntries(volume.map(url=>[url.split('/').slice(-2).join(':'),url===missing ? 0.5 : 1]));
        localStorage.setItem('houct_book_lesson_progress_v1',JSON.stringify(progress));
      },{volume,missing});
      await page.getByRole('button',{name:'老師全展'}).click();
      await review.waitFor();
      assert.ok((await review.innerText()).includes(missing?'58 / 59':'59 / 59'));
      assert.equal(await review.locator('a').last().getAttribute('href'),missing??'#/book/polynomial-inequalities/4');
      await page.getByRole('button',{name:'全課已展開'}).click();
    }
    await page.getByRole('button',{name:'目錄',exact:true}).click();
    await page.locator('.book-index a[aria-current][href="#/book/polynomial-inequalities/4"]').waitFor();
    await page.goto(server.resolvedUrls.local[0]+'#/book/triangle-laws/3');
    await page.getByRole('button',{name:'老師全展'}).click();
    const second=page.locator('[aria-label="第二冊學習紀錄"]');
    await second.waitFor();
    assert.match(await second.innerText(),/已完成 0 \/ 37/);
    assert.deepEqual(await second.locator('a').evaluateAll(links=>links.map(l=>l.hash)),
      ['sequences','one-variable','sets','acute-angles'].map(s=>'#/book/'+s+'/1'));
    const paths=['#/book/radians-a/1','#/book/sectors-b/1'];
    const choices=page.locator('[aria-label="選讀第三冊"] a');
    assert.deepEqual(await choices.evaluateAll(links=>links.map(l=>l.hash)),paths);
    await page.locator('.c3-next').click();
    await page.locator('.book-index a[aria-current][href="#/book/triangle-laws/3"]').waitFor();
    for(const [i,path] of paths.entries()){
      await page.goto(server.resolvedUrls.local[0]+'#/book/triangle-laws/3');
      await page.getByRole('button',{name:'老師全展'}).click();
      await choices.nth(i).click();
      await page.waitForURL('**/'+path);
      await page.locator('[data-panel=main]').waitFor();
      const header=page.locator('article header').filter({hasText:i===0?'ⅢA':'ⅢB'}).first();
      await header.waitFor();
      const heading=await header.innerText();
      assert.ok(heading.includes(i===0?'ⅢA':'ⅢB'),heading);
      if(width>=640)assert.ok(heading.includes(i===0?'高二A':'高二B'),heading);
      await page.getByRole('button',{name:'目錄',exact:true}).click();
      await page.locator('.book-index a[aria-current][href="'+path+'"]').waitFor();
      assert.equal(await tabs.nth(2+i).getAttribute('aria-pressed'),'true');
    }
    // Exercise each chapter boundary, then the same-edition volume transition.
    assert.equal(new Set([...editions[6],...editions[7]]).size,66);
    assert.equal(new Set([...editions[8],...editions[9]]).size,54);
    for(const i of [2,3,4,5,6,7,8,9]){
      const edition=i%2===0?'A':'B',links=editions[i];
      const edges=chapterCounts[i].slice(1).map((_,j)=>chapterCounts[i].slice(0,j+1).reduce((a,b)=>a+b));
      for(const n of edges){
        await page.goto(server.resolvedUrls.local[0]+links[n-1]);
        await page.getByRole('button',{name:'老師全展'}).click();
        await page.locator('.c3-next').click();
        await page.waitForURL('**/'+links[n]);
        await page.locator('[data-panel=main]').waitFor();
      }
      await page.goto(server.resolvedUrls.local[0]+links.at(-1));
      await page.locator('[data-panel=main]').waitFor();
      const record=page.locator('[aria-label="'+(i>=6?'選修數學'+(i>=8?'乙':'甲')+(i%2===0?'上':'下'):(i<4?'第三冊 ':'第四冊 ')+edition)+'學習紀錄"]');
      for(const missing of [links[edges[0]],null]){
        await page.evaluate(({links,missing})=>{
          const key='houct_book_lesson_progress_v1';
          const map=JSON.parse(localStorage.getItem(key)??'{}');
          for(const url of links)map[url.split('/').slice(-2).join(':')]=url===missing ? 0.5 : 1;
          localStorage.setItem(key,JSON.stringify(map));
        },{links,missing});
        await page.getByRole('button',{name:'老師全展'}).click();
        assert.ok((await record.innerText()).includes((links.length-Number(!!missing))+' / '+links.length));
        assert.deepEqual(await record.locator('a').evaluateAll(items=>items.map(a=>a.hash)),
          [...edges,links.length].map((n,j)=>j===1&&missing?missing:links[n-1]));
        await page.getByRole('button',{name:'全課已展開'}).click();
      }
      await page.getByRole('button',{name:'老師全展'}).click();
      if(i===4||i===5){
        for(const track of [6,8])assert.equal(await page.locator('nav[aria-label="前後課"] a[href="'+editions[track][0]+'"]').count(),1);
      }
      await page.locator('.c3-next').click();
      if(i<4||i===6||i===8){
        await page.waitForURL('**/'+editions[i>=6?i+1:i+2][0]);
        await page.locator('[data-panel=main]').waitFor();
        assert.equal(await page.locator('[role=progressbar]').getAttribute('aria-valuenow'),'0');
      }else{
        await page.locator('.book-index a[aria-current][href="'+links.at(-1)+'"]').waitFor();
        assert.equal(await tabs.nth(i).getAttribute('aria-pressed'),'true');
      }
    }
    assert.deepEqual(errors,[]);
    console.log(width, 'passed');
    await page.close();
  }
} finally {
  await browser.close();
  server.httpServer.close();
}
