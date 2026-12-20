// Run after npm run build, or pass the base URL of a dev server or GitHub Pages.
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {preview} from 'vite';

const server=process.argv[2]?null:await preview({preview:{host:'127.0.0.1',port:4197}});
const url=process.argv[2]||server.resolvedUrls.local[0];
const executablePath=['C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(existsSync);
const browser=await chromium.launch({executablePath});
try{
  for(const [width,height] of [[1280,900],[390,844],[320,568]]){
    const mobile=width<500;
    const page=await browser.newPage({viewport:{width,height},hasTouch:mobile,isMobile:mobile});
    page.setDefaultTimeout(10000);
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.route('https://**/*',r=>new URL(r.request().url()).origin===new URL(url).origin?r.continue():r.abort());
    const get=s=>page.locator(s);
    const fig=n=>get('#reading-figure-'+n);
    const button=(n,name)=>fig(n).getByRole('button',{name,exact:true});
    const press=async(n,name)=>mobile?button(n,name).tap():button(n,name).click();
    const slider=(n,name)=>fig(n).getByRole('slider',{name,exact:true});
    const vertices=selector=>get(selector).evaluate(el=>Array.from(el.points,p=>[p.x,p.y]));
    const storage=()=>page.evaluate(()=>['houct_last_book_lesson','houct_book_lesson_progress_v1'].map(k=>localStorage.getItem(k)));
    const fits=async()=>{
      await page.evaluate(()=>document.fonts.ready);
      assert.equal(await get('.katex-error').count(),0);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
      assert.deepEqual(await get('figure, .katex-inline-wrap, .mp-stage, .mp-lab .vr-stack, .mp-lab .vr-options')
        .evaluateAll(ns=>ns.filter(el=>el.clientWidth>0&&el.scrollWidth>el.clientWidth+1).map(el=>el.className)),[]);
    };
    async function drag(n,index,dx,dy){
      const handle=fig(n).locator('.mp-grip circle[tabindex]').nth(index);
      await handle.evaluate(el=>el.scrollIntoView({block:'center'}));
      const [x,y,scale]=await handle.evaluate(el=>{
        const {x,y,width,height}=el.getBoundingClientRect();
        return [x+width/2,y+height/2,el.getScreenCTM().a];
      });
      if(mobile){
        const touch=await page.context().newCDPSession(page);
        try{
          for(let i=0;i<=8;i++){
            await touch.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',
              touchPoints:[{x:x+dx*scale*i/8,y:y-dy*scale*i/8}]});
          }
          await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
        }finally{await touch.detach()}
        return;
      }
      await page.mouse.move(x,y);
      await page.mouse.down();
      await page.mouse.move(x+dx*scale,y-dy*scale,{steps:8});
      await page.mouse.up();
    }
    await page.goto(url+'#/book?reading=midpoints',{waitUntil:'domcontentloaded'});
    await get('[data-reading=midpoints]').waitFor();
    assert.deepEqual(await get('.chapter-readings a').evaluateAll(ns=>ns.map(el=>el.dataset.reading)),['shoelace','midpoints','euler-line']);
    const before=await storage();
    await get('[data-reading=midpoints]').click();
    await fig(1).waitFor();
    assert.equal(await get('.ra-prose section').count(),6);
    assert.equal(await get('.mp-lab').count(),6);
    assert.equal(await get('.ra-prose footer a[href^="#/book/"]').count(),2);
    await fits();
    const pairs=()=>get('.mp-pairs b').allTextContents();
    const v=await pairs();
    await drag(1,0,1,0);
    assert.deepEqual(await pairs(),['(4.5, 2)',v[1]]);
    await get('.mp-free input').check();
    await press(1,'凹進去');
    assert.match(await get('.mp-free .vr-note').innerText(),/凹四邊形/);
    assert.ok(await button(4,'帶入圖 1').isDisabled());
    await press(2,'帶入圖 1 的外框');
    assert.deepEqual(await vertices('.mp-arrows .mp-outer'),await vertices('.mp-free .mp-outer'));
    await press(2,'沿 BD');
    await press(2,'拼到對角線上');
    assert.equal(await slider(2,'平移').inputValue(),'100');
    assert.match(await get('.mp-identity').innerText(),/走完 BD/);
    await press(1,'重設');
    for(const [preset,expected] of [['只垂直','矩形'],['只等長','菱形'],['兩者都有','正方形']]){
      await press(3,preset);
      assert.equal(await get('.mp-types .vr-note b').innerText(),expected);
    }
    await slider(3,'夾角').press('ArrowRight');
    assert.equal(await get('.mp-types .vr-note b').innerText(),'菱形');
    await press(4,'換長方形');
    await press(4,'切 BD');
    assert.deepEqual(await get('.mp-area .mp-stats b').allTextContents(),['24','6','？']);
    await press(4,'合起來');
    assert.deepEqual(await get('.mp-area .mp-stats b').allTextContents(),['24','12','12']);
    await press(4,'帶入圖 1');
    assert.deepEqual(await get('.mp-area .mp-stats b').allTextContents(),['45','22.5','22.5']);
    for(const [action,point] of [['找 B','(9, 2)'],['找 C','(9, 6)'],['找 D','(3, 6)'],['檢查能否回到 A','(3, 2)']]){
      await press(5,action);
      assert.ok((await get('.mp-calculation').innerText()).endsWith(point));
    }
    await press(5,'移錯 S');
    for(let i=0;i<2;i++){
      assert.match(await get('.mp-recover .vr-note').innerText(),/差了 \(−2, 2\)/);
      await press(5,'換起點 A');
    }
    await drag(5,0,1,-1);
    assert.match(await get('.mp-recover .vr-note').innerText(),/四邊閉合/);
    await press(6,'留下底稿');
    const base=await vertices('.mp-originals .mp-outer');
    const pins=await vertices('.mp-originals .mp-inner');
    await drag(6,0,1,.5);
    assert.deepEqual(await vertices('.mp-ghost'),base);
    assert.deepEqual(await vertices('.mp-originals .mp-outer'),[[4,2.5],[8,1.5],[10,6.5],[2,5.5]]);
    await press(6,'斜著移');
    for(const [y,kind] of [[2.5,'凸四邊形'],[3,'三點共線'],[3.5,'凹四邊形']]){
      await slider(6,'A 縱坐標').fill(String(y));
      assert.equal(await get('.mp-status b').innerText(),kind);
      assert.equal(await button(6,'更新底稿').isDisabled(),y===3);
      const actual=await vertices('.mp-originals .mp-outer');
      const mid=actual.map((p,i)=>p.map((v,j)=>(v+actual[(i+1)%4][j])/2));
      assert.deepEqual(mid,pins);
      assert.deepEqual(await get('.mp-originals .mp-stats b').allTextContents().then(xs=>xs.slice(1)),[y===3?'—':'24','12']);
    }
    await press(6,'放大圖解');
    await press(6,'向右移');
    await page.keyboard.press('Escape');
    await get('.mp-originals:not(.is-large)').waitFor();
    await get('.ra-tools button').first().click();
    await page.evaluate(()=>document.querySelectorAll('.ra-prose details').forEach(d=>d.open=true));
    await fits();
    await get('.ra-next').click();
    await get('.vr-laces').waitFor();
    await page.goBack();
    await get('.mp-ghost').waitFor();
    assert.equal(await slider(6,'A 橫坐標').inputValue(),'4.5');
    await get('.ra-back').click();
    await get('[data-reading=midpoints]').waitFor();
    assert.deepEqual(await storage(),before);
    assert.deepEqual(errors,[]);
    await page.close();
    console.log(width+'px: 6 diagrams, inverse construction, midpoint invariance, article links and progress OK');
  }
}finally{
  await browser.close();
  await server?.close();
}
