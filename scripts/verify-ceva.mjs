// Run after npm run build, or pass a Vite or Pages URL.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {chromium} from 'playwright-core';
import {preview} from 'vite';

const server=process.argv[2]?null:await preview({preview:{host:'127.0.0.1',port:4213}});
const url=process.argv[2]||server.resolvedUrls.local[0];
const executablePath=['C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(existsSync);
const browser=await chromium.launch({executablePath});
const cross=([x,y],[u,v],[a,b])=>(u-x)*(b-y)-(v-y)*(a-x);
const near=(u,v)=>assert.ok(Math.abs(u-v)<1e-6,u+' ≠ '+v);

// Measure the actual diagram independently of the article's fraction formulas.
async function checkDiagram(fig,i,j){
  const points=await fig.locator('.cv-marks g').evaluateAll(labels=>Object.fromEntries(labels.map(el=>{
    const p=el.querySelector('circle');
    return [el.querySelector('text').textContent,[+p.getAttribute('cx'),+p.getAttribute('cy')]];
  })));
  const {A,B,C,D,E,P,F}=points;
  near(cross(A,D,P),0);
  near(cross(B,E,P),0);
  near(cross(C,F,P),0);
  const r=i/(12-i)*j/(12-j);
  near((F[0]-A[0])/(B[0]-F[0])*r,1);
  const status=await fig.locator('.cv-dual b').allTextContents();
  if(i+j===12){
    near(D[1],E[1]);
    assert.deepEqual(status,['有向比 1','兩線平行']);
    assert.ok(!points['F′']);
    assert.equal(await fig.locator('.cv-entire').count(),0);
  }else{
    const x=D[0]+(E[0]-D[0])*(A[1]-D[1])/(E[1]-D[1]);
    near((x-A[0])/(B[0]-x)*r,-1);
    if(points['F′'])near(points['F′'][0],x);
    else {
      assert.ok(x<15||x>365);
      assert.equal(await fig.locator('.cv-entire').count(),1);
    }
    const [a,b=1]=status[0].slice(4).split('/').map(Number);
    near(a/b*r,1);
    assert.equal(status[1],status[0].replace('比 ','比 −'));
  }
}
try{
  for(const [width,height] of [[1280,900],[390,844],[320,568]]){
    const mobile=width<500;
    const page=await browser.newPage({viewport:{width,height},hasTouch:mobile,isMobile:mobile});
    page.setDefaultTimeout(11000);
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.route('https://**/*',r=>new URL(r.request().url()).origin===new URL(url).origin?r.continue():r.abort());
    const get=s=>page.locator(s);
    const fig=n=>get('#reading-figure-'+n);
    const text=n=>fig(n).innerText();
    const press=async(n,name)=>{
      const b=fig(n).getByRole('button',{name,exact:true});
      if(mobile)await b.tap();else await b.click();
    };
    const input=(n,k=0)=>fig(n).locator('input[type=range]').nth(k);
    const storage=()=>page.evaluate(()=>['houct_last_book_lesson','houct_book_lesson_progress_v1'].map(k=>localStorage.getItem(k)));
    async function fits(){
      await page.evaluate(()=>document.fonts.ready);
      assert.equal(await get('.katex-error').count(),0);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
      assert.deepEqual(await get('figure, .katex-inline-wrap, .cv-split, .cv-lab .vr-stack, .cv-lab .vr-options')
        .evaluateAll(ns=>ns.filter(el=>el.clientWidth>0&&el.scrollWidth>el.clientWidth+1).map(el=>el.className)),[]);
      assert.ok(await get('.cv-laws .katex-display').first().evaluate(el=>el.clientHeight<100));
    }
    async function drag(n,k,dx,dy){
      const h=fig(n).locator('.cv-grip circle[tabindex]').nth(k);
      await h.evaluate(el=>el.scrollIntoView({block:'center'}));
      const [x,y,s]=await h.evaluate(el=>{
        const box=el.getBoundingClientRect();
        return [box.left+box.width/2,box.top+box.height/2,el.getScreenCTM().a];
      });
      if(!mobile){
        await page.mouse.move(x,y);
        await page.mouse.down();
        await page.mouse.move(x+s*dx,y+s*dy,{steps:10});
        await page.mouse.up();
        return;
      }
      const touch=await page.context().newCDPSession(page);
      try{
        for(let i=0;i<=8;i++)await touch.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',
          touchPoints:[{x:x+s*dx*i/8,y:y+s*dy*i/8}]});
        await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
      }finally{await touch.detach()}
    }
    await page.goto(url+'#/book?reading=ceva-menelaus',{waitUntil:'domcontentloaded'});
    const card=get('[data-reading=ceva-menelaus]');
    await card.waitFor();
    assert.equal(await card.getAttribute('data-series'),'數學專題');
    const before=await storage();
    await card.click();
    await fig(6).waitFor();
    assert.equal(await get('.ra-prose section').count(),6);
    assert.equal(await get('.cv-lab').count(),6);
    assert.equal(await get('.ra-prose footer a[href^="#/book/"]').count(),2);
    await fits();
    await press(1,'提示，延長 CP');
    await drag(1,0,-75,0);
    assert.match(await text(1),/三線共點/);
    for(const [round,x] of [['第二題','8'],['第三題','3']]){
      await press(1,round);
      await input(1).fill(x);
      assert.match(await text(1),/三線共點/);
    }
    await input(2,1).fill('8');
    const products=()=>fig(2).locator('.cv-product b').allTextContents();
    assert.deepEqual(await products(),['2','2','1/4','？']);
    await press(2,'換個三角形');
    await press(2,'核對乘積');
    assert.deepEqual(await products(),['2','2','1/4','1']);
    await press(3,'帶入圖 2 的分點');
    for(const [section,result] of [['BD / DC','z / y'],['CE / EA','x / z'],['AF / FB','y / x']]){
      await press(3,section);
      assert.match(await fig(3).locator('.cv-eq').innerText(),new RegExp(result));
    }
    await press(4,'畫出三條垂線');
    assert.equal(await fig(4).locator('.cv-paper polyline').count(),3);
    await press(4,'第二組');
    assert.match(await text(4),/沒有交點/);
    await press(4,'第三組');
    assert.match(await text(4),/B 的右側/);
    await drag(5,0,-100,0);
    assert.equal(await input(5).inputValue(),'-8');
    for(const [t,result] of [[-6,'−1/3'],[0,'0'],[4,'1/2'],[12,'無定義'],[18,'−3']]){
      await input(5).fill(String(t));
      assert.ok((await text(5)).includes('有向比 '+result));
    }
    await drag(6,0,103/4,186/4);
    assert.equal(await input(6).inputValue(),'6');
    await checkDiagram(fig(6),6,6);
    await drag(6,1,-61/4,186/4);
    assert.equal(await input(6,1).inputValue(),'9');
    await checkDiagram(fig(6),6,9);
    await press(6,'帶入圖 2 的分點');
    await checkDiagram(fig(6),8,8);
    await press(6,'只看共點');
    assert.equal(await fig(6).locator('.cv-dual b').count(),1);
    await press(6,'只看共線');
    assert.equal(await fig(6).locator('.cv-dual b').innerText(),'有向比 −1/4');
    await press(6,'一起看');
    const values=mobile?[3,6,7,9]:[3,4,5,6,7,8,9];
    for(const i of values){
      await input(6).fill(String(i));
      for(const j of values){
        await input(6,1).fill(String(j));
        await checkDiagram(fig(6),i,j);
      }
    }
    await press(6,'放大圖解');
    await press(6,'另組平行');
    await checkDiagram(fig(6),8,4);
    await fits();
    await page.keyboard.press('Escape');
    await get('.cv-both:not(.is-large)').waitFor();
    await get('.ra-tools button').first().click();
    await page.evaluate(()=>document.querySelectorAll('.ra-prose details').forEach(d=>d.open=true));
    await fits();
    await get('.ra-next').click();
    await get('.mp-recover').waitFor();
    await page.goBack();
    await fig(6).waitFor();
    assert.equal(await input(6,1).inputValue(),'4');
    await get('.ra-back').click();
    await card.waitFor();
    assert.deepEqual(await storage(),before);
    assert.deepEqual(errors,[]);
    await page.close();
    console.log(width+'px: six diagrams, '+values.length**2+' point pairs, signs, parallel lines, layout and navigation OK');
  }
}finally{
  await browser.close();
  await server?.close();
}
