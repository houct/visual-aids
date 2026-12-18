// Run against the local Vite server. Set HOME_SHOTS=1 for temporary previews.
import { chromium } from 'playwright-core';
import { existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';
const chapter4=process.argv.includes('--chapter4');
const volume3=process.argv.includes('--volume3');
const volume4=process.argv.includes('--volume4');
const electiveB=process.argv.includes('--elective-b');
const elective=electiveB||process.argv.includes('--elective');
const auditControls=elective||volume4||volume3||process.argv.includes('--volume2');
const { BOOK_CHAPTERS }=await import(electiveB?'./check-elective-b.mjs':elective?'./check-elective.mjs':volume4?'./check-volume4.mjs':volume3?'./check-volume3.mjs':auditControls?'./check-volume2.mjs':chapter4?'./check-chapter4.mjs':'./check-foundations.mjs');

const base=process.argv[2] || 'http://127.0.0.1:5173';
const executablePath=['C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(existsSync);
const browser=await chromium.launch({executablePath});
const errors=new Set();
try{
  const page=await browser.newPage({viewport:{width:1338,height:901},reducedMotion:'reduce'});
  const shot=async key=>{
    if(process.env.HOME_SHOTS) await page.screenshot({path:join(tmpdir(),'book-'+key+'.png')});
  };
  page.setDefaultTimeout(12000);
  page.on('pageerror',e=>errors.add(e.message));
  await page.goto(base+'/#/book/lines-and-slope/1');
  await page.getByRole('button',{name:'目錄',exact:true}).click();
  const current=page.locator('.book-index a[aria-current]');
  await current.waitFor();
  assert.equal(await current.getAttribute('href'),'#/book/lines-and-slope/1');
  assert.ok(await current.evaluate(el=>el.getBoundingClientRect().top<innerHeight));
  await shot('back');
  if(chapter4){
    await page.goto(base+'/#/book/circle-and-line/6');
    await page.getByRole('button',{name:'老師全展'}).click();
    await page.locator('.c3-next').click();
    await page.waitForURL('**/#/book/polynomial-division/1');
    await page.locator('[data-panel=main]').waitFor();
    await shot('polynomials');
  }
  for(const section of BOOK_CHAPTERS) for(const lesson of section.lessons){
    await page.goto(base+'/#/book/'+section.slug+'/'+lesson.id);
    await page.locator('[data-panel=main]').waitFor();
    if(lesson.code==='1-1.1'||auditControls) await shot('intro-'+lesson.code);
    await page.getByRole('button',{name:'老師全展'}).click();
    await page.locator(/^ⅢA·3-[12]\./.test(lesson.code)?'.vi-summary':'[data-panel=transfer]').waitFor();
    if(lesson.code==='2-2.1'){
      const keys=page.locator('details').filter({hasText:'計算機練習'}).last();
      await keys.locator('summary').click();
      const hit=label=>keys.getByRole('button',{name:label,exact:true}).click();
      const value=()=>keys.getByRole('status').innerText();
      await hit('√x'); await hit('結果帶入 y'); await hit('xʸ');
      assert.match(await value(),/2\.66514/);
      await keys.getByLabel('計算機 x').fill('0');
      await hit('log');assert.match(await value(),/大於零/);
      await keys.getByLabel('計算機 x').fill('-2');
      await hit('10ˣ');await hit('結果帶入 x');await hit('log');
      assert.match(await value(),/≈ -2/);
    }
    if(auditControls || chapter4 || ['1-3.1','1-1.2','2-2.3'].includes(lesson.code)) {
      await page.locator('#exploration').scrollIntoViewIfNeeded();
      await shot(lesson.code);
    }
    const issues=await page.evaluate(async auditControls=>{
      await document.fonts.ready;
      const out=new Set();
      for(const input of document.querySelectorAll('.c3-lab input[type=range],.interval-figure input[type=range]')){
        const svg=input.closest('figure').querySelector('svg');
        const anchor=()=>[input.getBoundingClientRect().x,input.getBoundingClientRect().y,
          input.closest('figure').querySelector('figcaption').getBoundingClientRect().top];
        const initial=anchor();
        const set=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;
        const steps=Math.round((Number(input.max)-Number(input.min))/Number(input.step));
        for(let i=0;i<=steps;i++){
          const v=Number((Number(input.min)+i*Number(input.step)).toFixed(8));
          set.call(input,String(v));
          input.dispatchEvent(new Event('input',{bubbles:true}));
          await new Promise(resolve=>requestAnimationFrame(resolve));
          if(auditControls&&anchor().some((pos,j)=>Math.abs(pos-initial[j])>.5))out.add('slider shift');
          if(/NaN|undefined|Infinity/.test(svg.outerHTML))out.add('invalid value');
          const bounds=svg.getBoundingClientRect();
          const labels=[...svg.querySelectorAll('text')].map(el=>[el.textContent,el.getBoundingClientRect()]);
          for(let i=0;i<labels.length;i++){
            const [name,b]=labels[i];
            if(b.left<bounds.left||b.top<bounds.top||b.right>bounds.right||b.bottom>bounds.bottom)out.add('clip '+name);
            for(const [t,c] of labels.slice(i+1)){
              const w=Math.min(b.x+b.width,c.x+c.width)-Math.max(b.x,c.x);
              const h=Math.min(b.y+b.height,c.y+c.height)-Math.max(b.y,c.y);
              if(w>1&&h>2)out.add('overlap '+name+' / '+t);
            }
          }
        }
      }
      if(auditControls)for(const figure of document.querySelectorAll('.c3 figure')){
        const positions=()=>[...figure.querySelectorAll('input,figcaption')].flatMap(e=>{
          const {x,y}=e.getBoundingClientRect();return [x,y];
        });
        const initial=positions();
        for(const button of figure.querySelectorAll('button')){
          button.click();
          await new Promise(resolve=>requestAnimationFrame(resolve));
          if(positions().some((p,j)=>Math.abs(p-initial[j])>.5))out.add('button shift');
        }
      }
      return [...out];
    },auditControls);
    for(const issue of issues)errors.add(lesson.code+' '+issue);
    if(auditControls)for(const term of await page.locator('article span[role=button]').all()){
      await term.evaluate(el=>el.scrollIntoView({block:'center'}));
      const top=()=>term.evaluate(el=>el.parentElement.getBoundingClientRect().bottom+scrollY);
      const before=await top();
      await term.hover();
      await page.locator('[role=tooltip].origami-open').filter({hasText:await term.textContent()}).waitFor();
      assert.equal(await top(),before,lesson.code+' glossary shift');
      await page.mouse.move(0,0);
      await page.locator('[role=tooltip].origami-open').waitFor({state:'hidden'});
    }
    if(lesson.code==='4-4.4'){
      await page.locator('[data-panel=transfer]').scrollIntoViewIfNeeded();
      await shot('arch');
      await page.locator('.c3-next').scrollIntoViewIfNeeded();
      await shot('volume');
      await page.locator('.c3-next').click();
      await page.waitForURL('**/#/book/sequences/1');
      await page.locator('[data-panel=main]').waitFor();
    }
  }
} finally {await browser.close();}
assert.deepEqual([...errors],[]);
console.log('PASS: original slope menu,',elective?'elective controls':volume4?'volume 4 controls':volume3?'volume 3 controls':auditControls?'volume 2 controls':chapter4?'chapter transition and volume review':'calculator', 'and both diagrams at every slider position');
