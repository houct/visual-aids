// Run against a local Vite server. All progress samples live in a disposable browser context.
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { chromium } from 'playwright-core';
import { allChapters, data } from './check-chapter3.mjs';
import { lessons as foundations } from './check-foundations.mjs';
import { lessons as geometry } from './check-chapter3.mjs';
import { lessons as polynomials } from './check-chapter4.mjs';
import { lessons as secondVolume } from './check-volume2.mjs';

const base = process.argv[2] || 'http://127.0.0.1:5173';
const { STUDY_MINUTES } = await data('data/books');
const volume2=process.argv.includes('--volume2');
const volume3=process.argv.includes('--volume3');
const volume4=process.argv.includes('--volume4');
const electiveB=process.argv.includes('--elective-b');
const elective=electiveB||process.argv.includes('--elective');
const higher=electiveB?(await import('./check-elective-b.mjs')).lessons:elective?(await import('./check-elective.mjs')).lessons:volume4?(await import('./check-volume4.mjs')).lessons:volume3?(await import('./check-volume3.mjs')).lessons:{};
const content = {...foundations,...geometry,...polynomials,...secondVolume,...higher};
const sections = allChapters.filter(s=>elective?s.grade===(electiveB?'12乙':'12甲'):volume4?s.code.startsWith('Ⅳ'):volume3?s.code.startsWith('Ⅲ'):volume2?s.code.startsWith('Ⅱ·'):/^[1-4]-/.test(s.code));
const entries = sections.flatMap(s=>s.lessons.map(l=>({ ...l, href:'#/book/'+s.slug+'/'+l.id })));
assert.equal(entries.length,electiveB?54:elective?66:volume4?36:volume3?49:volume2?37:59);
assert.deepEqual(Object.values(STUDY_MINUTES),[[8,12],[12,15],[15,20],[20,25]]);
const time = l=>'約 '+STUDY_MINUTES[l.studyTime].join('～')+' 分鐘';
const counts = lessons=>[lessons.length+' 堂微課',lessons.reduce((sum,l)=>sum+l.figureCount,0)+' 張互動圖解'];
const countTitles = el=>el.locator('.lesson-summary [title]').evaluateAll(items=>items.map(item=>item.title));
for(const entry of entries){
  assert.ok(STUDY_MINUTES[entry.studyTime],entry.code);
  if(content[entry.code])assert.deepEqual(entry.practice,{count:content[entry.code].practice.length,unit:'題'},entry.code);
}

const executablePath=['C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(existsSync);
const browser=await chromium.launch({executablePath});
const errors=[];
try {
  for (const width of [1338,390,320]) {
    const page=await browser.newPage({viewport:{width,height:width===1338?901:844},hasTouch:width<500,reducedMotion:'reduce'});
    page.on('pageerror',e=>errors.push(e.message));
    page.setDefaultTimeout(10000);
    const shot=async name=>{
      if(process.env.HOME_SHOTS) await page.screenshot({path:join(tmpdir(),'book-info-'+name+'-'+width+'.png')});
    };
    const checkWidth=async label=>{
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),label+' at '+width);
    };
    await page.goto(base+'/');
    await page.locator('.book-index').waitFor();
    await page.evaluate(()=>{
      localStorage.setItem('houct_book_lesson_progress_v1',JSON.stringify({'polynomial-division:1':1,'polynomial-division:2':.57}));
      localStorage.setItem('houct_last_book_lesson','polynomial-division:2');
    });
    await page.goto(base+'/#/book');
    await page.locator('.lesson[aria-current][href="#/book/polynomial-division/2"]').waitFor();
    const rings=page.locator('.lesson-progress');
    assert.deepEqual(await rings.evaluateAll(els=>els.slice(0,3).map(el=>el.title)),['已完成','已完成 57%','尚未開始']);
    assert.equal(await rings.first().locator('path[stroke]').count(),1);
    assert.equal(await rings.nth(1).locator('path[fill]').count(),1);
    assert.equal(await rings.nth(2).locator('path').count(),0);
    await page.locator('.book-index article').nth(3).evaluate(el=>el.scrollIntoView({block:'start'}));
    await shot('catalog');
    const tracks=electiveB?[[8,'乙上·',3],[9,'乙下·',3]]:elective?[[6,'甲上·',3],[7,'甲下·',3]]:volume4?[[4,'ⅣA·',4],[5,'ⅣB·',2]]:volume3?[[2,'ⅢA·',3],[3,'ⅢB·',3]]:volume2?[[1,'Ⅱ·',4]]:[[0,'',4]];
    for(const [tab,prefix,chapters] of tracks)for(let i=1;i<=chapters;i++){
      if(tab&&i===1)await page.locator('.volumes button').nth(tab).click();
      const group=sections.filter(s=>s.code.startsWith(prefix+i+'-'));
      const article=page.locator('.book-index article').nth(i-1);
      const button=article.locator('h3 button');
      const featured=prefix==='ⅢA·' && i===3;
      assert.deepEqual(await countTitles(button),featured?counts(group.flatMap(s=>s.lessons)):[]);
      if(!featured)assert.equal(await button.locator('small').textContent(),'開發中');
      if(await button.getAttribute('aria-expanded')!=='true') await button.click();
      for(const [j,s] of group.entries()){
        const details=article.locator('details').nth(j);
        const summary=details.locator('summary');
        assert.deepEqual(await countTitles(summary),featured?counts(s.lessons):[]);
        if(!await details.evaluate(el=>el.open)) await summary.click();
        assert.deepEqual(await details.locator('.lesson-time').allTextContents(),
          s.lessons.map(l=>STUDY_MINUTES[l.studyTime].join('–')+' 分'),s.code);
        await checkWidth(s.code);
      }
    }
    for(const l of entries){
      await page.goto(base+'/'+l.href);
      await page.locator('article h1').filter({hasText:l.title}).waitFor();
      const info=page.locator('article h1 + .lesson-info');
      assert.deepEqual(await info.locator(':scope > span').allTextContents(),
        [time(l),l.figureCount+' 張互動圖解',l.practice.count+' '+l.practice.unit+'練習'],l.code);
      await checkWidth(l.code);
      if((volume2||volume3||volume4||elective)&&width===320){
        await page.getByRole('button',{name:'老師全展'}).click();
        await page.locator(/^ⅢA·3-[12]\./.test(l.code)?'.vi-summary':'[data-panel=transfer]').waitFor();
        await checkWidth(l.code+' expanded');
      }
      if(['3-1.1','4-1.3','4-4.4'].includes(l.code)) await shot(l.code);
      if(l.code.startsWith('3-1.') && width===1338){
        await page.getByRole('button',{name:'老師全展'}).click();
        await page.locator('[data-practice="'+l.practice.count+'"]').waitFor();
        assert.equal(await page.locator('[data-practice]').count(),l.practice.count,l.code);
      }
    }
    await page.close();
    console.log('PASS',width, entries.length,'lesson titles, time ranges, practice counts, chapter and section totals, progress rings');
  }
} finally {
  await browser.close();
}
assert.deepEqual(errors,[]);
