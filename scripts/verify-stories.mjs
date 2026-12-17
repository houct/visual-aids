// node scripts/verify-stories.mjs 1 [2 ...] after npm run build.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {spawn} from 'node:child_process';
import {preview} from 'vite';
import {chromium} from 'playwright-core';
import {allChapters} from './check-chapter3.mjs';

const cases=[
  ['ⅢA·1-4.2',async ({main,slide,read,variant,button,shot,page,check})=>{
    await button(main,'看原來的吊燈').click();
    assert.match(await read(main),/36.87°.*1.8 和 3.2.*13 公尺/);
    await shot(main,'peak');
    await main.locator('.lamp-proof summary').click();
    await shot(main.locator('.lamp-proof'),'why');
    await check();
    await main.locator('.lamp-proof summary').click();
    for(let shift=5;shift<=90;shift+=5){
      await slide(main,shift);
      const h=Number((8+Math.sqrt(25+24*Math.sin(shift*Math.PI/180))).toFixed(2));
      assert.ok((await read(main)).includes('最高約 '+h+' 公尺'));
    }
    assert.match(await read(main),/90°.*3 和 4.*15 公尺/);
    await shot(main,'together');
    for(const angle of [0,45,90,150]){
      await slide(variant,angle);
      const t=Math.max(angle*Math.PI/180,Math.atan2(3,4));
      const h=Number((8+3*Math.sin(t)+4*Math.cos(t)).toFixed(2));
      assert.ok((await read(variant)).includes('最高約 '+h+' 公尺'));
    }
    const phase=page.locator('[data-depth]');
    for(const [i,a] of [7,5,1].entries()){
      await phase.locator('button').nth(i).click();
      assert.match(await read(phase),new RegExp('振幅 '+a+'$'));
    }
    await shot(phase,'phase');
  }],
  ['1-2.1',async ({main,read,slide,button,shot,check})=>{
    await button(main,'沿車站對摺').click();
    for(const x of [-3,-1,1,2,5,7]){
      await slide(main,x);
      const paired=String(4-x).replace('-','−');
      assert.ok((await read(main)).includes('對面是 '+paired+'。'));
      assert.ok((await read(main)).includes('距離 '+Math.abs(x-2)+' 公里'));
      await check();
    }
    await slide(main,1);await shot(main,'fold');
    await button(main,'回看西側').click();
    assert.doesNotMatch(await read(main),/對面是/);
  }],
  ['2-2.1',async ({main,variant,read,slide,button,shot,check})=>{
    for(let n=-3;n<=3;n++){
      await slide(main,n);
      assert.ok((await read(main)).includes('數值 '+10**n));
    }
    await slide(variant,3);
    assert.match(await read(variant),/1.995262.*小於/);
    await button(variant,'放大 0.3 到 0.4').click();
    await button(variant,'放大 0.30 到 0.31').click();
    await slide(variant,1);assert.match(await read(variant),/0.301.*小於/);
    await slide(variant,2);assert.match(await read(variant),/0.302.*大於/);
    await shot(variant,'zoom');await check();
  }],
  ['Ⅱ·3-4.2',async ({main,variant,read,slide,button,check,shot})=>{
    const cards=main.locator('.ticket');
    await button(main,'重播').click();
    for(const i of [4,0])await cards.nth(i).click();
    assert.match(await read(main),/全空 6 組，至少一獎 9 組，其中雙獎 1/);
    await shot(main,'pair');
    for(const [n,blank] of [4,6,4,1,0].entries()){
      await slide(variant,n+1);
      assert.ok((await read(variant)).includes('全空 '+blank+' 組'));
      await check();
    }
    await slide(variant,3);await shot(variant,'three');
  }],
  ['ⅣA·2-2.2',async ({main,variant,read,slide,button,shot,check})=>{
    for(const t of [0,3,5]){
      await slide(main,t);
      assert.ok((await read(main)).includes(t===3?'桌面上':t<3?'上方':'下方'));
    }
    await shot(main,'beam');
    await button(main,'側面看').click();
    assert.match(await read(main),/側視.*下方 2/);
    for(const k of [-2,-1,0,1,2]){
      await slide(variant,k);
      const t=String(-3/k).replace('-','−');
      assert.ok((await read(variant)).includes(k?'t = '+t:'沒有交點'));await check();
    }
    await slide(variant,0);
    await button(variant,'起點貼桌').click();
    assert.match(await read(variant),/整條線在桌面內/);
    await shot(variant,'plane');
    await slide(variant,1);
    assert.match(await read(variant),/相交於 t = 0/);
  }],
  ['甲上·2-1.2',async ({main,variant,read,slide,button,shot,check})=>{
    for(const panel of [main,variant]){
      await slide(panel,0);assert.match(await read(panel),/差商沒有定義/);
      await slide(panel,-.5);
      for(let i=0;i<4;i++){
        await button(panel,'步長減半').click();
        const q=panel===main ? .5/2**(i+1):1;
        assert.ok((await read(panel)).includes('左差商 −'+q+'，右差商 '+q));await check();
        // The line must pass through the origin and its own point on the curve.
        const lines=await panel.locator('[data-secant]').evaluateAll(nodes=>nodes.map(g=>{
          const l=g.querySelector('line');
          const [x,y,u,v]=['x1','y1','x2','y2'].map(k=>Number(l.getAttribute(k)));
          const point=g.querySelector('circle');
          const m=(v-y)/(u-x);
          return [Number(g.dataset.secant),-m,Math.abs(168-y-m*(200-x)),
            Math.abs(point.cy.baseVal.value-y-m*(point.cx.baseVal.value-x))];
        }));
        assert.equal(lines.length,2);
        for(const [sign,m,offset,error] of lines)assert.ok(Math.abs(q*sign-m)<1e-8&&offset<1e-8&&error<1e-8);
        if(i===1)await shot(panel,panel===main?'bowl':'corner');
      }
      await button(panel,'回到原例').click();
      assert.equal(await panel.locator('input').inputValue(),panel===main?'-0.5':'0.5');
    }
  }],
];
const picks=process.argv.slice(2).map(Number);
const tests=picks.length?picks.map(i=>cases[i-1]):cases;
const server=process.env.SITE?null:await preview({preview:{host:'127.0.0.1',port:5214,strictPort:true}});
const site=(process.env.SITE||server.resolvedUrls.local[0]).replace(/\/$/,'');
const browser=await chromium.launch({executablePath:['C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(existsSync)});
try{
  for(const [code,examine] of tests){
    const ch=allChapters.find(c=>c.lessons.some(l=>l.code===code));
    const id=ch.lessons.find(l=>l.code===code).id;
    for(const width of [1360,390,320]){
      const errors=[];
      const page=await browser.newPage({viewport:{width,height:870},hasTouch:width<500,
        reducedMotion:width===390?'no-preference':'reduce'});
      page.setDefaultTimeout(12000);
      page.on('pageerror',err=>errors.push(err.message));
      const main=page.locator('[data-panel=main]'),variant=page.locator('[data-panel=variant]');
      const read=el=>el.locator('svg[role=img]').getAttribute('aria-label');
      const button=(el,name)=>el.getByRole('button',{name,exact:true});
      const slide=async(el,v)=>el.locator('input[type=range]').fill(String(v));
      const progress=()=>page.locator('[role=progressbar]').getAttribute('aria-valuenow');
      const shot=async(el,name)=>{
        await el.evaluate(node=>node.scrollIntoView({block:'center',behavior:'instant'}));
        await el.evaluate(node=>Promise.all(node.getAnimations({subtree:true}).filter(a=>a.effect.getTiming().iterations!==Infinity).map(a=>a.finished.catch(()=>{}))));
        if(process.env.STORY_SHOTS)await el.screenshot({path:process.env.STORY_SHOTS+'/'+code+'-'+name+'-'+width+'.png'});
      };
      const check=async()=>{
        const problems=await page.evaluate(()=>{
          const issues=[];
          if(document.documentElement.scrollWidth>innerWidth+1)issues.push('page overflow');
          if(document.querySelector('.katex-error'))issues.push('KaTeX');
          for(const node of document.querySelectorAll('article figure > svg text,[data-depth] svg text')){
            const b=node.getBoundingClientRect(),s=node.ownerSVGElement.getBoundingClientRect();
            if(Math.max(b.right-s.right,s.left-b.left,b.bottom-s.bottom,s.top-b.top)>1)issues.push(node.textContent);
          }
          return issues;
        });
        assert.deepEqual([...errors,...problems],[],code+' '+width);
      };
      await page.goto(site+'/#/book/'+ch.slug+'/'+id);
      await main.waitFor();
      await page.evaluate(()=>document.fonts.ready);
      await check();
      const key='visual-aids-book-v1:'+ch.slug+'-'+id;
      const saved=()=>page.evaluate(k=>localStorage.getItem(k),key);
      const first=await saved();
      await button(page,'老師全展').click();
      await variant.waitFor();
      await page.locator('#transfer').waitFor();
      await examine({main,variant,read,slide,button,shot,check,page});
      await check();
      await button(page,'全課已展開').click();
      await main.waitFor();
      assert.equal(await saved(),first);
      assert.equal(await progress(),'0');
      await page.locator('[data-predict] button').first().click();
      await main.scrollIntoViewIfNeeded();
      const firstControl=main.locator('input[type=range],.ticket').first();
      await firstControl.scrollIntoViewIfNeeded();
      await page.waitForFunction(el=>!el.matches(':disabled'),await firstControl.elementHandle());
      await shot(main,'entry');
      await check();
      if(code==='Ⅱ·3-4.2'){
        await firstControl.press('Enter');
        await page.reload();
        assert.equal(await firstControl.getAttribute('aria-pressed'),'true');
        await main.locator('.ticket').nth(5).click();
        await variant.waitFor();
      }else if(await main.locator('.story-nav').count()){
        const value=()=>main.locator('input').inputValue();
        const old=await value();
        await main.locator('input').press('ArrowRight');
        if(old===await value())await main.locator('input').press('ArrowLeft');
        const now=await value();
        assert.notEqual(now,old);
        await page.reload();
        await main.waitFor();
        assert.equal(await value(),now);
        await button(main,'重播').click();
        await main.locator('fieldset:enabled').waitFor();
        assert.equal(await value(),old);
      }
      if(code==='ⅢA·1-4.2'&&width!==390){
        // Drag at the visible handle, without setting the underlying input value.
        async function dragTo90(panel){
          const grip=panel.locator('[data-grip]');
          await panel.evaluate(node=>node.scrollIntoView({block:'center',behavior:'instant'}));
          await grip.waitFor();
          const {x,y,target}=await grip.evaluate(el=>{
            const r=el.getBoundingClientRect(),fig=el.ownerSVGElement.getBoundingClientRect();
            return {x:r.x+r.width/2,y:r.y+r.height/2,target:fig.x+.56*fig.width};
          });
          if(width===320){
            const touch=await page.context().newCDPSession(page);
            const send=(type,xx)=>touch.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:xx,y}]});
            await send('touchStart',x);
            for(let i=1;i<=8;i++)await send('touchMove',x+(target-x)*i/8);
            await send('touchEnd');
            await touch.detach();
          }else{
            await page.mouse.move(x,y);
            await page.mouse.down();
            await page.mouse.move(target,y,{steps:10});
            await page.mouse.up();
          }
          assert.equal(await panel.locator('input').inputValue(),'90');
        }
        await dragTo90(main);
        await variant.waitFor();
        await dragTo90(variant);
        await page.locator('.c3-probe button').first().waitFor();
        assert.doesNotMatch(await read(variant),/最高約|11 公尺/);
        await shot(variant,'curtain');
        await page.locator('.c3-probe button').nth(1).click();
        assert.match(await read(variant),/最高約 11 /);
        await check();
        // A returning reader may have stored a time, even beyond today's shift range.
        const earned=await progress();
        await page.evaluate(key=>{
          const s=JSON.parse(localStorage.getItem(key));
          localStorage.setItem(key,JSON.stringify({...s,mainDiagram:[270]}));
        },key);
        await page.reload();
        await main.waitFor();
        assert.match(await read(main),/右移 0°.*13 公尺/);
        assert.equal(await variant.locator('input').inputValue(),'90');
        assert.equal(await progress(),earned);
        await main.locator('input').press('End');
        assert.match(await read(main),/右移 90°.*15 公尺/);
        await main.locator('input').press('Home');
        assert.match(await read(main),/右移 0°.*13 公尺/);
      }
      if(width===390){
        // The guided fallback has its own path. The train still needs the student's confirmation.
        const demonstrate=async()=>{
          await button(page,'台灣黑熊導師').click();
          await button(page,'示範圖中的這一步').click();
        };
        if(code==='1-2.1'){
          await demonstrate();
          await button(main,'記下位置').click();
          await demonstrate();
          await button(main,'記下位置').click();
        }else if(code!=='Ⅱ·3-4.2')await demonstrate();
        await variant.waitFor();
        await demonstrate();
        await page.locator('.c3-probe button').first().waitFor();
        assert.equal(await page.locator('#reason').count(),0);
        const partial=await saved();
        await button(page,'老師全展').click();
        await page.locator('#transfer').waitFor();
        await button(page,'全課已展開').click();
        await variant.waitFor();
        assert.equal(await saved(),partial);
        await check();
        console.log('PASS demonstration',code);
      }
      await page.close();
      console.log('PASS figure',code,width);
    }
  }
  await browser.close();
  if(!process.env.STORY_ONLY){
    const result=await new Promise((resolve,reject)=>{
      const child=spawn(process.execPath,['scripts/verify-chapter3.mjs',site,'--all',...tests.map(([code])=>code)],{stdio:'inherit'});
      child.on('error',reject);
      child.on('exit',resolve);
    });
    assert.equal(result,0,'complete lesson paths');
  }
}finally{await browser.close();await server?.close();}
