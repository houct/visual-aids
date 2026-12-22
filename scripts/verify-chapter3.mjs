// node scripts/verify-chapter3.mjs http://localhost:5173 [--tablet] [3-2.1 ...]
import { chromium } from 'playwright-core';
import { existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import {data} from './check-chapter3.mjs';
const {checkpoints}=await data('book/checkpoints');
const foundations=process.argv.includes('--foundations');
const {lessons, BOOK_CHAPTERS}=await import(process.argv.includes('--all')?'./check-progress.mjs':process.argv.includes('--elective-b')?'./check-elective-b.mjs':process.argv.includes('--elective')?'./check-elective.mjs':process.argv.includes('--volume4')?'./check-volume4.mjs':
  process.argv.includes('--volume3')?'./check-volume3.mjs':
  process.argv.includes('--volume2')?'./check-volume2.mjs':process.argv.includes('--sequences')?'./check-sequences.mjs':
  process.argv.includes('--chapter4')?'./check-chapter4.mjs':foundations?'./check-foundations.mjs':'./check-chapter3.mjs');

const base=(process.argv[2]||'http://localhost:5173')+'/#/book';
const tablet=process.argv.includes('--tablet');
const only=process.argv.slice(3).filter(s=>!s.startsWith('--'));
const routes = BOOK_CHAPTERS.filter(ch=>ch.code!=='3-1').flatMap(ch=>ch.lessons.map(l=>({
  code:l.code,url:base+'/'+ch.slug+'/'+l.id
})));
const jobs=routes.filter(({code})=>(!process.argv.includes('--finales')||checkpoints[code])&&
  (!only.length||only.some(id=>id===code||code.startsWith(id+'-'))));
assert.ok(jobs.length>0);
const targets={
  '3-2.1':3, '3-2.2':3, '3-2.3':1, '3-2.4':3,
  '3-3.1':4, '3-3.2':1, '3-3.3':4, '3-3.4':0,
  '3-4.1':90, '3-4.2':1, '3-4.3':30, '3-4.4':-1, '3-4.5':2, '3-4.6':2,
};
const executablePath=['C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(existsSync);
const browser=await chromium.launch({executablePath});
const issues=[];
async function run({code,url},width){
  const tag=code+' @'+width;
  const mobile=width<=768;
  const page=await browser.newPage({viewport:{width,height:tablet?1024:mobile?844:860},hasTouch:mobile,reducedMotion:tablet&&!process.argv.includes('--reduce')?'no-preference':'reduce'});
  page.setDefaultTimeout(12000);
  const item=lessons[code];
  const loc=s=>page.locator(s);
  const btn=name=>page.getByRole('button',{name}).first();
  const click=async el=>mobile?el.tap():el.click();
  const progress=()=>loc('[role=progressbar]').getAttribute('aria-valuenow');
  const capture=async name=>{
    if(process.env.HOME_SHOTS)await page.screenshot({path:join(tmpdir(),'book-'+name+'-'+width+'.png'),timeout:20000});
  };
  const panel=key=>loc('[data-panel="'+key+'"]');
  const fractions=code==='1-1.3';
  const diagonal=code==='1-1.4';
  const station=code==='1-2.1';
  const intervals=code==='1-2.2';
  const digitPanel=name=>fractions&&(name==='main'||name==='variant');
  const read=name=>panel(name).locator('svg[role=img]').getAttribute('aria-label');
  const slide=async(name,n)=>{
    if(code==='Ⅱ·3-4.2'&&name==='main'){
      const cards=panel(name).locator('.ticket');
      for(let j=0;j<6;j++)if(await cards.nth(j).getAttribute('aria-pressed')!==String(j<n))await click(cards.nth(j));
      return;
    }
    if(intervals&&name==='variant'){
      const mode=panel(name).locator('.interval-modes button').nth(n-1);
      await click(mode);
      assert.equal(await mode.getAttribute('aria-pressed'),'true');
      return;
    }
    if(digitPanel(name)){
      const choice=panel(name).locator('.decimal-options button').nth(n-1);
      await click(choice);
      assert.equal(await choice.getAttribute('aria-pressed'),'true');
      await panel(name).locator('.digit-strip').evaluateAll(els=>
        Promise.all(els.flatMap(el=>el.getAnimations()).map(a=>a.finished)));
      return;
    }
    const el=panel(name).locator('input');
    if(tablet)await panel(name).locator('svg[role=img]').scrollIntoViewIfNeeded();
    await el.scrollIntoViewIfNeeded();
    await el.fill(String(n));
    assert.equal(Number(await el.inputValue()),n);
  };
  page.on('pageerror',e=>issues.push(tag+' '+e.message));
  page.on('console',m=>{if(m.type()==='error')issues.push(tag+' '+m.text().slice(0,160));});
  async function inspect(stage){
    const errors=await page.evaluate(()=>{
      const out=[];
      if(document.documentElement.scrollWidth>innerWidth+1){
        const items=[...document.querySelectorAll('article *')].filter(e=>e.getBoundingClientRect().right>innerWidth+1);
        out.push('overflow '+(document.documentElement.scrollWidth-innerWidth)+'px '+items.at(-1)?.textContent?.slice(0,55));
      }
      if(document.querySelector('article .katex-error'))out.push('KaTeX error');
      for (const e of document.querySelectorAll('.c3 figure > svg text')){
        if(getComputedStyle(e).visibility==='hidden')continue;
        const b=e.getBoundingClientRect(),f=e.ownerSVGElement.getBoundingClientRect();
        const cut=Math.max(b.right-f.right,f.left-b.left,f.top-b.top,b.bottom-f.bottom);
        if(cut>1)out.push(e.textContent+' clipped '+cut.toFixed(1));
      }
      return out;
    });
    if(errors.length)issues.push(tag+' '+stage+' '+errors.join(', '));
  }
  const focusAnswer=async field=>{
    await field.click();
    await page.waitForFunction(f=>document.activeElement===f,await field.elementHandle());
  };
  async function solve(section, ex){
    const wrapper=loc(section);
    for (const blank of [ex[1],ex[3],ex[4]].filter(Boolean)) {
      const answer=blank[1];
      if(typeof answer==='object'){
        const before=await progress();
        const confirm=wrapper.locator('.interval-confirm');
        const feedback=wrapper.locator('p[role=status]');
        assert.ok(await confirm.isDisabled());
        if(answer.kind==='endpoints'){
          const select=async(side,closed)=>click(wrapper.locator('.interval-pair [role=group]').nth(side).locator('button').nth(closed?0:1));
          await select(1,!answer.right);
          assert.ok(await confirm.isDisabled());
          await select(0,answer.left);
          await click(confirm);
          assert.match(await feedback.innerText(),/右端/);
          assert.equal(await progress(),before);
          await select(1,answer.right);
          await select(0,!answer.left);
          await click(confirm);
          assert.match(await feedback.innerText(),/左端/);
          assert.equal(await progress(),before);
          assert.equal(await wrapper.locator('.c3-solution:visible').count(),0);
          if(section==='[data-example]')assert.equal(await loc('[data-practice]').count(),0);
          if(before!=='100')assert.equal(await loc('#transfer').count(),0);
          await select(0,answer.left);
        }else{
          const pick=n=>click(wrapper.locator('.interval-integers button').nth(n+5));
          for(const n of [-5,-4,-3,4])await pick(n);
          await click(confirm);
          assert.match(await feedback.innerText(),/檢查 4/);
          await pick(4);await click(confirm);
          assert.match(await feedback.innerText(),/漏了界限/);
          await pick(5);
        }
        await click(confirm);
        if(before!=='100')assert.ok(Number(await progress())>Number(before));
        if(section==='[data-example]')assert.match(await read('example'),/\[11\.7,12\.3\]/);
        continue;
      }
      const field=wrapper.locator('math-field').first();
      await field.waitFor({state:'attached'});
      const before=await progress();
      assert.doesNotMatch(await wrapper.innerText(),/第 \d+ 空／共/);
      if(mobile){
        await click(field);
        const key=name=>loc('.book-math-keys').getByRole('button',{name,exact:true}).first().tap();
        const fraction=typeof blank[1]==='string';
        if(fractions&&blank[1]==='5/11'){
          for(const k of ['4','5','分數','9','9','確認'])await key(k);
          assert.match(await wrapper.locator('p[role=status]').innerText(),/還可以約分/);
          assert.equal(await progress(),before);
          await click(field);
          await key('清空');
        }
        if(fraction) await key('分數');
        for(const ch of String(blank[1])){
          await key(ch==='/'?'下一格或移出算式':ch==='-'?/^[−-]$/:ch);
        }
        if(fraction||diagonal||station||intervals) await key('確認');
      } else {
        await focusAnswer(field);
        if(intervals&&section==='[data-example]'){
          const wrong=blank[0]==='下限'?[['1170',/毫米/],['12.3',/上限/],['0.3',/距離/]]:[['11.7',/下限/],['12',/中心/]];
          for(const [input,hint] of wrong){
            await page.keyboard.type(input);
            await page.keyboard.press('Enter');
            assert.match(await wrapper.locator('p[role=status]').innerText(),hint);
            assert.equal(await progress(),before);
            await page.keyboard.press('Control+a');
          }
        }
        if(station){
          const wrong=section==='[data-example]'?
            {'中心位置':[['3',/中心/]],'較小的解':[['2',/較大的解/],['-5',/格數/]],'較大的解':[['-8',/已經記下/]]}[blank[0]]:
            ({'3':[['14',/兩解的和/],['11',/較大的解/]],'11':[['3',/已經記下/]],'-1':[['-5',/兩倍的距離/]]}[blank[1]]??[]);
          for(const [input,hint] of wrong){
            await page.keyboard.type(input);
            await page.keyboard.press('Enter');
            assert.match(await wrapper.locator('p[role=status]').innerText(),hint,input);
            assert.equal(await progress(),before);
            await page.keyboard.press('Control+a');
          }
        }
        if(diagonal&&section==='[data-example]'){
          const wrong=blank[0]==='下界'?[['22',/不必乘/],['2.23',/十分位/],['2.3',/往左/],['2.1',/往右一格/]]:
            [['2.2',/上界/],['2.4',/中間還有刻度/]];
          for(const [input,hint] of wrong){
            await page.keyboard.type(input);
            await page.keyboard.press('Enter');
            assert.match(await wrapper.locator('p[role=status]').innerText(),hint,input);
            assert.equal(await progress(),before);
            await page.keyboard.press('Control+a');
          }
        }
        if(fractions&&blank[1]==='5/11'){
          for(const [input,hint] of [['45/99',/還可以約分/],['45/100',/有限位/],['0.4545',/有限小數/],['11/5',/放反/],['5/0',/不能是 0/]]){
            await page.keyboard.type(input);
            await page.keyboard.press('Enter');
            assert.match(await wrapper.locator('p[role=status]').innerText(),hint,input);
            assert.equal(await progress(),before);
            await page.keyboard.press('Control+a');
          }
        }
        await page.keyboard.type(String(blank[1]));
        await page.keyboard.press('Enter');
      }
      if(before!=='100') assert.ok(Number(await progress())>Number(before),tag+' answering '+blank[0]+' should advance progress');
      if(intervals){
        assert.equal(await wrapper.locator('.c3-solution:visible').count(),0);
        assert.equal(await wrapper.locator('.interval-pair').count(),blank[0]==='上限'?1:0);
        if(section==='[data-example]')assert.match(await read('example'),blank[0]==='下限'?/下限 11\.7。/:/上限 12\.3。/);
      }
      if(station){
        if(blank[0]==='較小的解'){
          assert.equal(await wrapper.locator('.c3-solution:visible').count(),0);
          if(blank[1]===3)assert.equal(await loc('#transfer').count(),0);
        }
        if(section==='[data-example]'){
          const summary=await read('example');
          if(blank[1]===-3)assert.match(summary,/中心 −3/);
          if(blank[1]===-8)assert.match(summary,/較小的解 −8/);
          if(blank[1]===2)assert.match(summary,/兩解 −8 和 2/);
        }
      }
      if(diagonal&&blank[0]==='下界'){
        assert.equal(await wrapper.locator('.c3-solution:visible').count(),0);
        if(section==='[data-example]')assert.match(await read('example'),/下界 2\.2.*4\.84/);
        if(blank[1]===1)assert.equal(await loc('#transfer').count(),0);
      }
      if(fractions&&section==='[data-example]'){
        const summary=await read('example');
        if(blank[1]===90)assert.match(summary,/90x = □$/);
        if(blank[1]===15)assert.match(summary,/90x = 15$/);
        if(blank[1]==='1/6')assert.match(summary,/x = 1\/6$/);
      }
    }
    await wrapper.locator('.c3-solution').first().waitFor();
  }
  let stage='load';
  try{
    await page.goto(url,{waitUntil:'domcontentloaded',timeout:30000});
    if(code==='ⅢA·3-1.1'){
      await loc('.vb #rehearsal').waitFor({timeout:20000});
    }else{
      await loc('.c3 #exploration').waitFor({timeout:20000});
      await panel('main').waitFor();
    }
    assert.equal(await progress(),'0');
    assert.equal(await loc('article figure').count(),code==='ⅢA·3-1.1'?8:1);
    if(code.startsWith('ⅢA·3-2.')){
      const {verifyProducts}=await import('./verify-products.mjs');
      stage='plane dot products';
      await verifyProducts({page,code,click,progress,inspect,width});
      console.log('PASS',tag);
      return;
    }
    if(code==='ⅢA·3-1.3'){
      const {verifyVectorScale}=await import('./verify-vector-scale.mjs');
      stage='scalar multiplication';
      await verifyVectorScale({page,click,progress,inspect,width});
      console.log('PASS',tag);
      return;
    }
    if(code==='ⅢA·3-1.4'){
      const {verifyVectorCombinations}=await import('./verify-vector-combinations.mjs');
      stage='vector combinations';
      await verifyVectorCombinations({page,click,progress,inspect,width});
      console.log('PASS',tag);
      return;
    }
    if(code==='ⅢA·3-1.2'){
      const {verifyVectorOperations}=await import('./verify-vector-operations.mjs');
      stage='vector operations';
      await verifyVectorOperations({page,click,progress,inspect,width});
      console.log('PASS',tag);
      return;
    }
    if(code==='ⅢA·3-1.1'){
      const {verifyVectorBasics}=await import('./verify-vector-basics.mjs');
      stage='vector construction and independent work';
      await verifyVectorBasics({page,click,progress,inspect,width});
      console.log('PASS',tag);
      return;
    }
    if(fractions){
      assert.equal(await panel('main').locator('.decimal-actions').isVisible(),false);
      assert.doesNotMatch(await read('main'),/10x|100x|99x/);
    }else if(code==='Ⅱ·3-4.2')assert.equal(await panel('main').locator('.ticket').first().isDisabled(),true);
    else assert.equal(await panel('main').locator('input').isDisabled(),true);
    if(intervals){
      assert.doesNotMatch(await read('main'),/合格/);
      assert.equal(await loc('.interval-dot').count(),0);
    }
    if(code==='1-1.1'){
      assert.equal(await loc('[role=progressbar]').getAttribute('aria-valuetext'),'0%');
      assert.match(await read('main'),/你在 −2.0.*−1.7.*−1.4/);
      await capture('start');
    }
    await inspect(stage);
    stage='teacher';
    await click(btn('老師全展'));
    await loc('#transfer').waitFor();
    assert.equal(await loc('[role=progressbar]').count(),0);
    await page.evaluate(()=>document.fonts.ready);
    await panel('variant').waitFor();
    assert.equal(await loc('article figure').count(),code==='3-4.1'?5:4);
    if(code==='1-1.1'||code==='1-1.2'||fractions||diagonal||station){
      stage='figure stability';
      for(const name of ['main','variant','example','transfer']){
        const figure=panel(name);
        const anchors=()=>figure.evaluate(f=>[...f.querySelectorAll('input,figcaption,.decimal-options,.decimal-submit')].flatMap(el=>{
          const r=el.getBoundingClientRect();
          return [r.x+scrollX,r.y+scrollY];
        }));
        const before=await anchors();
        const stable=async()=>{
          const after=await anchors();
          assert.ok(after.every((v,i)=>Math.abs(v-before[i])<=.5),name+' moved '+before+' → '+after);
        };
        const interval=await figure.locator('input').evaluateAll(els=>els.map(el=>[Number(el.min),Number(el.max),Number(el.step)||1]));
        for(const [lo,hi,step] of interval)for(let i=0;i<=Math.round((hi-lo)/step);i++){
          const tick=Number((lo+i*step).toFixed(8));
          await slide(name,tick);
          await stable();
          await inspect(name+' '+tick);
        }
        if(digitPanel(name)){
          for(const n of [1,2,3,name==='main'?2:3]){
            await slide(name,n);
            await stable();
            await inspect(name+' '+n);
          }
          await click(figure.locator('.decimal-submit'));
        }else if(diagonal&&name==='main')await click(figure.locator('.c3-link'));
        else if(station&&name==='main')await click(figure.getByRole('button',{name:'沿車站對摺'}));
        else await click(figure.locator('button'));
        await stable();
      }
    }
    if(code==='1-1.2'||fractions||diagonal||station||intervals){
      stage='number terms';
      for(const name of intervals?['區間','開區間','閉區間','聯集']:station?['絕對值']:diagonal?['實數','有理數','無理數']:[fractions?'錯位相減':'有理數','循環節']){
        const term=page.getByRole('button',{name,exact:true});
        await term.evaluate(el=>el.scrollIntoView({block:'center'}));
        const height=()=>term.evaluate(el=>el.closest('p,section').getBoundingClientRect().height);
        const before=await height();
        if(mobile)await term.tap();else await term.hover();
        const tip=loc('[role=tooltip].origami-open');
        await tip.waitFor();
        assert.equal(await height(),before);
        await click(loc('article h1'));
        await tip.waitFor({state:'hidden'});
      }
    }
    if(code==='4-4.4')assert.match(await loc('[aria-label="第一冊學習紀錄"]').innerText(),/已完成 0 \/ 59/);
    if(code==='Ⅱ·4-3.3')assert.match(await loc('[aria-label="第二冊學習紀錄"]').innerText(),/已完成 0 \/ 37/);
    if(/^[ⅢⅣ]/.test(code)){
      const track=routes.filter(r=>r.code.startsWith(code.slice(0,2)));
      const i=track.findIndex(r=>r.code===code);
      const third=code[0]==='Ⅲ',edition=code[1];
      const next=await loc('.c3-next').innerText();
      assert.ok(next.includes(track[i+1]?.code??(third?'Ⅳ'+edition+'·1-1.1':'回到課本目錄')),next);
      const prev=loc('[aria-label="前後課"] .c3-link').filter({hasText:'回顧'});
      if(i)assert.ok((await prev.innerText()).includes(track[i-1].code));
      else if(!third)assert.ok((await prev.innerText()).includes(edition==='A'?'ⅢA·3-3.2':'ⅢB·3-2.2'));
      else assert.equal(await prev.count(),0);
      if(i===track.length-1){
        const review=loc('[aria-label="'+(third?'第三冊 ':'第四冊 ')+edition+'學習紀錄"]');
        assert.ok((await review.innerText()).includes('已完成 0 / '+track.length));
        assert.equal(await review.locator('a').count(),third?3:edition==='A'?4:2);
      }
    }
    if(code==='ⅣA·1-3.1'){
      await slide('main',0);
      assert.match(await panel('main').locator('svg[role=img]').getAttribute('aria-label'),/零向量/);
    }
    if(code==='ⅣA·2-2.2'){
      await slide('variant',0);
      assert.match(await panel('variant').locator('svg[role=img]').textContent(),/沒有交點/);
    }
    if(code==='ⅣA·3-2.2'){
      await slide('main',10);
      assert.match(await panel('main').locator('svg[role=img]').textContent(),/藍標共 26，甲倉占 30.77%/);
    }
    if(code==='ⅣA·4-1.2'){
      for(const [n,expected] of [[6,/自由變數/],[7,/無解/]]){
        await slide('main',n);
        assert.match(await panel('main').locator('svg[role=img]').textContent(),expected);
      }
    }
    if(code==='ⅣB·1-3.2'){
      for(const [n,expected] of [[0,/圓/],[.5,/橢圓/],[1,/拋物線/],[1.5,/雙曲線/]]){
        await slide('main',n);
        assert.match(await panel('main').locator('svg[role=img]').textContent(),expected);
      }
      await slide('variant',0);
      assert.match(await panel('variant').locator('svg[role=img]').textContent(),/兩條相交直線/);
    }
    if(code==='ⅣB·2-2.3'){
      await slide('variant',80);
      assert.match(await panel('variant').locator('svg[role=img]').getAttribute('aria-label'),/各轉出 20/);
    }
    if(code==='ⅢA·2-3.3'){
      for(const [v,expected] of [[1,/不在定義域/],[5,/等於門檻/],[6,/超過門檻/]]){
        await slide('main',v);
        assert.match(await panel('main').locator('svg[role=img]').getAttribute('aria-label'),expected);
      }
    }
    if(code==='ⅢB·2-2.3'){
      await slide('variant',0);
      assert.match(await panel('variant').locator('svg[role=img]').textContent(),/0 無位置/);
    }
    if(code==='ⅢA·3-3.1'){
      for(const [v,expected] of [[2,/行列式 8.*面積 8/],[0,/行列式 0.*面積 0/],[-2,/行列式 −8.*面積 8/]]){
        await slide('main',v);
        assert.match(await panel('main').locator('svg[role=img]').textContent(),expected);
      }
    }
    if(code==='ⅢB·3-1.2'){
      await slide('main',180);
      assert.match(await panel('main').locator('svg[role=img]').getAttribute('aria-label'),/抵銷/);
    }
    if(code==='ⅢA·1-2.4'){
      const main=panel('main').locator('svg[role=img]');
      for(const angle of [85,90,95]){
        await slide('main',angle);
        assert.match(await main.getAttribute('aria-label'),angle===90?/平行/:/畫面外/);
        assert.match(await main.textContent(),angle===90?/無定義/:angle===85?/≈ 11/:/≈ [−-]11/);
      }
    }
    if(code==='ⅢA·1-4.2'){
      const graph=panel('variant').locator('svg[role=img]');
      await slide('variant',0);
      assert.match(await graph.getAttribute('aria-label'),/最高約 13 /);
      await slide('variant',90);
      assert.match(await graph.getAttribute('aria-label'),/最高約 11 /);
    }
    if(code==='ⅢB·1-2.1'){
      for(const minute of [1,5]){
        await slide('variant',minute);
        assert.match(await panel('variant').locator('svg[role=img]').textContent(),/離地約 17 公尺/);
      }
    }
    await inspect(stage);
    if(code==='3-4.1'){
      assert.equal(await panel('roots').locator('svg circle[fill="#047857"]').count(),2);
      await slide('roots',2);
      assert.equal(await panel('roots').locator('svg circle[fill="#047857"]').count(),4);
      await slide('roots',4);
      assert.equal(await panel('roots').locator('svg circle[fill="#047857"]').count(),0);
    }
    if(code.startsWith('乙')){
      const read=name=>panel(name).locator('svg[role=img]').getAttribute('aria-label');
      assert.doesNotMatch(await loc('article').innerText(),/\$|\[\[/);
      if(code==='乙上·2-4.1'){
        await slide('main',21);
        assert.match(await read('main'),/51 元/);
        await slide('variant',0);
        assert.match(await read('variant'),/無定義.*50/);
      }
      if(code==='乙下·3-3.1'){
        await slide('main',1.5);
        assert.match(await read('main'),/最高 7.*B/);
        await slide('variant',2.5);
        assert.match(await read('variant'),/超量/);
      }
      if(item && ['乙上·1-4.2','乙上·2-4.3','乙上·3-4.2','乙下·1-4.2','乙下·2-3.3','乙下·3-3.3'].includes(code)){
        const value=await read('transfer');
        const toggle=panel('transfer').locator('button');
        await click(toggle);
        assert.notEqual(await read('transfer'),value);
        await click(toggle);
        assert.equal(await read('transfer'),value);
      }
    }
    if(code.startsWith('甲')){
      assert.ok(!/\$|\[\[/.test(await loc('article').innerText()),tag+' raw math or glossary markup');
      if(code==='甲上·2-1.1'){
        await slide('variant',-.1);
        assert.match(await read('variant'),/3\.9/);
        await slide('variant',0);
        assert.match(await read('variant'),/沒有定義/);
      }
      if(code==='甲下·1-4.1'){
        for(const result of ['成功 2 次','T > 8','T = 9','成功 3 次']){
          await click(panel('variant').locator('.c3-choice'));
          assert.ok((await read('variant')).includes(result),result);
        }
      }
      if(code==='甲上·3-2.1')assert.match(await read('main'),/位移 0.*路程 1/);
      if(code==='甲上·3-4.2')assert.match(await read('variant'),/截面積 8π/);
      if(code==='甲下·2-4.3'){
        await slide('main',4);
        assert.match(await read('main'),/相異位置 4/);
      }
      if(code==='甲下·3-4.2'){
        assert.match(await read('main'),/−2, ±12/);
        assert.equal(await panel('main').locator('ellipse[ry]').count(),2);
        for(const [k,count] of [[1,0],[2,4],[3,2],[4,1]]){
          await slide('variant',k);
          assert.equal(await panel('variant').locator('circle').count(),count+2);
        }
      }
    }
    for(const [name,spec] of [['main',item.motion],['variant',item.variation.slice(1)]]){
      await slide(name,spec[1]);await inspect(name+' min');
      await slide(name,spec[2]);await inspect(name+' max');
    }
    await click(btn('全課已展開'));
    assert.equal(await progress(),'0');
    assert.equal(await loc('#apply').count(),0);
    stage='prediction';
    await click(loc('[data-predict] button').nth((item.predict[2]+1)%item.predict[1].length));
    assert.equal(await loc('[data-predict] button svg').count(),0);
    assert.doesNotMatch(await loc('[data-predict]').innerText(),/和觀察結果一致|和原先的預測不同/);
    if(code==='1-1.2'){
      assert.equal(await panel('main').locator('input').inputValue(),'1');
      for(const [i,r] of [3,2,6,4,5].entries()){
        await slide('main',i+1);
        assert.ok((await read('main')).includes('餘 '+r+'。'));
        assert.equal(await panel('variant').count(),0);
        assert.equal(await loc('[data-predict] button svg').count(),0);
      }
    }
    if(code==='1-1.1'){
      assert.equal(await panel('main').locator('input').inputValue(),'0');
      await slide('main',3);
      assert.match(await read('main'),/到達 −1.7/);
      assert.equal(await loc('[data-predict] button svg').count(),0);
      assert.equal(await panel('variant').count(),0);
    }
    if(fractions){
      await slide('main',3);
      assert.equal(await panel('main').locator('.decimal-submit').isDisabled(),true);
      assert.equal(await panel('variant').count(),0);
    }
    if(code.startsWith('乙')){
      assert.match(await loc('[data-predict]').innerText(),/你的預測/);
      assert.equal(await loc('#investigation').count(),0);
    }
    if(diagonal){
      assert.equal(await loc('[data-predict] button svg').count(),0);
      assert.equal(await panel('main').locator('input').isDisabled(),true);
      await click(loc('.root-turn'));
      await loc('.root-radius').evaluate(el=>Promise.all(el.getAnimations().map(a=>a.finished)));
      const end=await loc('.root-radius circle').evaluate(e=>{
        const point=new DOMPoint(e.cx.baseVal.value,e.cy.baseVal.value);
        const p=point.matrixTransform(e.getCTM()).matrixTransform(e.ownerSVGElement.getCTM().inverse());
        return [p.x,p.y];
      });
      assert.ok(Math.abs(end[0]-32-103*Math.SQRT2)<.01&&Math.abs(end[1]-185)<.01,end.join(','));
      await slide('main',1.4);
      await click(loc('.root-record'));
    }
    if(station){
      const save=loc('.station-save');
      assert.equal(await loc('[data-predict] button svg').count(),0);
      assert.match(await read('main'),/在 2。座標差 0，距離 0/);
      await slide('main',1);
      assert.match(await read('main'),/在 1。座標差 −1，距離 1/);
      assert.equal(await save.isDisabled(),true);
      await slide('main',mobile?-1:5);
      assert.match(await read('main'),mobile?/座標差 −3，距離 3/:/座標差 \+3，距離 3/);
      await click(save);
      assert.equal(await save.isDisabled(),true);
      assert.equal(await panel('variant').count(),0);
      assert.equal(await loc('[data-predict] button svg').count(),0);
      if(!mobile){
        await page.reload({waitUntil:'domcontentloaded'});
        await panel('main').waitFor();
        assert.match(await loc('.station-saved').innerText(),/5/);
      }
      await slide('main',mobile?5:-1);
      assert.equal(await panel('variant').count(),0);
      await click(save);
      assert.match(await loc('.station-saved').innerText(),/−1、5/);
      assert.deepEqual(await loc('.station-results tbody td').allTextContents(),['−1 − 2 = −3','3 公里','5 − 2 = +3','3 公里']);
      assert.equal(await loc('[data-predict] button svg').count(),1);
    }else if(intervals){
      const save=panel('main').locator('.interval-confirm');
      for(const n of [17.9,18.1,21.9,22.1]){
        await slide('main',n);
        assert.match(await read('main'),n<18||n>22?/相差 2\.1 公分，不合格/:/相差 1\.9 公分，合格/);
        assert.ok(await save.isDisabled());
      }
      await slide('main',mobile?18:22);
      await click(save);
      assert.ok(await save.isDisabled());
      assert.equal(await panel('variant').count(),0);
      assert.equal(await loc('[data-predict] button svg').count(),0);
      if(!mobile){
        await page.reload({waitUntil:'domcontentloaded'});
        await panel('main').waitFor();
        assert.match(await loc('.interval-record').innerText(),/已記下 22/);
      }
      await slide('main',mobile?22:18);
      await click(save);
      assert.match(await read('main'),/合格區間 \[18,22\]/);
      assert.equal(await loc('[data-predict] button svg').count(),1);
    }else await slide('main',item.motion[5]);
    if(diagonal){
      assert.match(await read('main'),/1\.9881.*少 0\.0119/);
      await click(loc('.root-record'));
      assert.equal(await panel('variant').count(),0);
      assert.equal(await loc('[data-predict] button svg').count(),0);
      if(!mobile){
        await page.reload({waitUntil:'domcontentloaded'});
        await panel('main').waitFor();
        assert.match(await loc('.root-records').innerText(),/1\.41² = 1\.9881/);
        assert.equal(await panel('variant').count(),0);
      }
      await slide('main',1.42);
      assert.match(await read('main'),/2\.0164.*多 0\.0164/);
      assert.equal(await panel('variant').count(),0);
      await click(loc('.root-record'));
      assert.equal(await loc('[data-predict] button svg').count(),1);
    }
    if(fractions){
      assert.equal(await panel('variant').count(),0);
      assert.doesNotMatch(await read('main'),/99x/);
      await click(panel('main').locator('.decimal-submit'));
      assert.match(await read('main'),/99x = 27/);
    }
    await panel('variant').waitFor();
    assert.equal(await loc('.c3-probe').count(),0);
    stage='variation';
    if(code==='1-1.2'){
      assert.match(await read('main'),/0\.142857。.*回到起點/);
      assert.equal(await loc('[data-predict] button svg').count(),1);
      await slide('main',8);
      assert.match(await read('main'),/0\.14285714。.*第 8 位和第 2 位/);
      await click(panel('main').locator('button'));
      assert.equal(await panel('main').locator('input').inputValue(),'6');
      assert.match(await read('variant'),/循環節為 3/);
      await slide('variant',4);
      assert.match(await read('variant'),/1、2、0。除盡/);
      assert.equal(await loc('.c3-probe').count(),0);
    }
    if(code==='1-1.1'){
      assert.equal(await loc('[data-predict] button svg').count(),1);
      await slide('variant',7);
      assert.equal(await loc('.c3-probe').count(),0);
    }
    if(fractions){
      await slide('variant',2);
      assert.equal(await panel('variant').locator('.decimal-submit').isDisabled(),true);
    }
    if(station){
      assert.match(await read('variant'),/兩解，x = −1 或 5/);
      assert.equal(await panel('variant').locator('input').getAttribute('min'),'0');
      await slide('variant',1);
      assert.match(await read('variant'),/兩解，x = 1 或 3/);
      assert.equal(await loc('.c3-probe').count(),0);
    }
    if(intervals){
      assert.match(await read('variant'),/\[18, 22\].*18，距離 2，符合/);
      await slide('variant',1);
      assert.match(await read('variant'),/\(18, 22\).*18，距離 2，不符合/);
      await slide('variant',4);
      assert.match(await read('variant'),/x ≤ 18 或 x ≥ 22.*\(−∞, 18\] ∪ \[22, ∞\).*18，距離 2，符合/);
      assert.equal(await loc('.c3-probe').count(),0);
    }
    await slide('variant',item.check?.[0] ?? targets[code]);
    if(intervals){
      assert.match(await read('variant'),/x < 18 或 x > 22.*\(−∞, 18\) ∪ \(22, ∞\).*18，距離 2，不符合/);
      const range=panel('variant').locator('input');
      for(const [i,ok] of [(d)=>d<2,(d)=>d<=2,(d)=>d>2,(d)=>d>=2].entries()){
        await slide('variant',i+1);
        for(const x of [15,17.9,18,18.1,20,21.9,22,22.1,25]){
          await range.fill(String(x));
          assert.ok((await read('variant')).endsWith(ok(Math.abs(x-20))?'，符合':'，不符合'));
        }
        await inspect('condition '+i);
      }
    }
    if(station)assert.match(await read('variant'),/一解，x = 2/);
    if(diagonal)assert.match(await read('variant'),/1\.4142 < √2 < 1\.4143.*0\.0001/);
    if(fractions){
      assert.equal(await loc('.c3-probe').count(),0);
      await click(panel('variant').locator('.decimal-submit'));
      assert.match(await read('variant'),/90x = 21/);
    }
    if(code==='1-1.2')assert.match(await read('variant'),/1、4、4。從小數第 2 位開始循環，循環節為 6/);
    if(code==='1-1.1'){
      const zoom=panel('variant');
      assert.match(await zoom.innerText(),/80 公尺/);
      assert.doesNotMatch(await zoom.innerText(),/1\.62/);
      assert.doesNotMatch(await read('variant'),/1\.62/);
    }
    assert.equal(await loc('[data-predict] button svg').count(),1);
    await click(loc('.c3-probe button').nth((item.probe[2]+1)%item.probe[1].length));
    assert.equal(await loc('#reason').count(),0);
    if(station){
      assert.match(await loc('.c3-probe [role=status]').innerText(),/更短/);
      await click(loc('.c3-probe button').nth(1));
      assert.match(await loc('.c3-probe [role=status]').innerText(),/座標差/);
    }
    if(diagonal){
      assert.match(await loc('.c3-probe [role=status]').innerText(),/其他所有分數/);
      await click(loc('.c3-probe button').first());
      assert.match(await loc('.c3-probe [role=status]').innerText(),/平方後也會相等/);
    }
    if(fractions){
      assert.match(await loc('.c3-probe [role=status]').innerText(),/第二個 2/);
      await click(loc('.c3-probe button').nth(2));
      assert.match(await loc('.c3-probe [role=status]').innerText(),/圖 1/);
    }
    if(code==='1-1.2'){
      const hint=loc('.c3-probe [role=status]');
      assert.match(await hint.innerText(),/往後還會再剩下 1/);
      await click(loc('.c3-probe button').nth(1));
      assert.match(await hint.innerText(),/4 是餘數/);
      assert.equal(await loc('#reason').count(),0);
    }
    if(code==='1-1.1'){
      const hint=loc('.c3-probe [role=status]');
      assert.match(await hint.innerText(),/位置找對了/);
      await click(loc('.c3-probe button').first());
      assert.match(await hint.innerText(),/−1.70 和 −1.60 之間/);
      assert.equal(await loc('#reason').count(),0);
    }
    await click(loc('.c3-probe button').nth(item.probe[2]));
    if(code==='1-1.1'){
      const bar=loc('[role=progressbar]');
      const pct=await progress();
      assert.ok(Number(pct)>0 && Number(pct)<100);
      assert.equal(await bar.innerText(),pct+'%');
      assert.equal(await bar.locator('[aria-hidden] > div').evaluate(el=>el.style.width),pct+'%');
      assert.match(await loc('.c3-probe').innerText(),/1700 公尺/);
      for(const [v,relation] of [[7,'−1.63 ＜ −1.62'],[9,'−1.61 ＞ −1.62'],[8,'−1.62 ＝ −1.62']]){
        await slide('variant',v);
        assert.ok((await read('variant')).includes(relation));
        assert.equal(await progress(),pct);
      }
      await loc('#investigation').evaluate(el=>el.scrollIntoView({block:'center'}));
      await capture('zoom');
      const term=page.getByRole('button',{name:'數線',exact:true});
      await term.waitFor();
      // Measure the glossary only after the section entrance transform has settled.
      await loc('#reason').evaluate(async section=>{
        await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
        await Promise.all(section.getAnimations().map(a=>a.finished));
      });
      await term.evaluate(el=>el.scrollIntoView({block:'center'}));
      const paragraphTop=()=>loc('#reason .c3-rule + p').evaluate(el=>el.getBoundingClientRect().top+scrollY);
      const beforeTerm=await paragraphTop();
      if(mobile)await term.tap();else await term.hover();
      const tip=page.locator('[role=tooltip].origami-open');
      await tip.waitFor();
      assert.equal(await paragraphTop(),beforeTerm);
      await tip.evaluate(el=>Promise.all(el.getAnimations().map(a=>a.finished)));
      const drawing=tip.locator('svg');
      assert.match(await drawing.textContent(),/原點.*正方向.*單位長/);
      assert.ok(await drawing.evaluate(el=>{
        const r=el.getBoundingClientRect();
        return r.top>=0 && r.bottom<=innerHeight && [...el.querySelectorAll('text')].every(t=>{
          const b=t.getBoundingClientRect();
          return b.left>=r.left && b.right<=r.right && b.top>=r.top && b.bottom<=r.bottom;
        });
      }));
      await capture('number-line');
      await click(loc('#reason .c3-rule'));
      await tip.waitFor({state:'hidden'});
      await click(page.getByRole('button',{name:'三一律',exact:true}));
      await tip.waitFor();
      assert.match(await tip.innerText(),/小於、等於、大於/);
      assert.equal(await paragraphTop(),beforeTerm);
      await click(loc('#reason .c3-rule'));
      await tip.waitFor({state:'hidden'});
      assert.equal(await loc('#reason details').count(),0);
      await click(btn('老師全展'));
      await loc('#transfer').waitFor();
      await click(btn('全課已展開'));
      assert.equal(await progress(),pct);
      await page.reload({waitUntil:'domcontentloaded'});
      await loc('#reason').waitFor({timeout:20000});
      assert.equal(await progress(),pct);
      const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('houct_book_lesson_progress_v1'))['real-numbers:1']);
      assert.equal(saved,Number(pct)/100);
    }
    const beforeReading=Number(await progress());
    if(diagonal){
      assert.equal(await loc('.root-proof').evaluate(el=>el.open),false);
      assert.equal(await loc('.root-proof li').count(),4);
    }
    if(station){
      await loc('.station-rule').waitFor();
      assert.match(await read('variant'),/= −1。無解/);
      for(const [n,msg] of [[-2,/無解/],[0,/一解/],[5,/兩解，x = −3 或 7/]]){
        await slide('variant',n);assert.match(await read('variant'),msg);
      }
    }
    if(intervals){
      const ends=loc('.interval-ends button');
      for(const [i,name] of [[0,'左開右閉'],[1,'開區間'],[0,'左閉右開'],[1,'閉區間']]){
        await click(ends.nth(i));
        assert.ok((await loc('.interval-notation').innerText()).includes(name));
      }
    }
    await click(btn(code==='1-1.1'?'試著找出落點':diagonal?'試著找出上下界':station?'試著找出兩個解':intervals?'試著寫出完整區間':'換一題，試著列式'));
    assert.ok(Number(await progress())>beforeReading);
    const beforeExample=await progress();
    assert.equal(await loc('[data-practice]').count(),0);
    stage='example';
    if(code==='1-1.2'){
      await panel('example').waitFor();
      assert.doesNotMatch(await read('example'),/09|兩位/);
      await loc('[data-example] math-field').first().waitFor({state:'attached'});
      assert.equal(await loc('[data-example] math-field').count(),1);
    }
    if(code==='1-1.1'){
      const example=loc('[data-example]');
      await example.waitFor();
      await example.evaluate(el=>el.scrollIntoView({block:'center'}));
      const line=panel('example').locator('svg[role=img]');
      assert.equal(await line.locator('g[data-cue=in] g path').count(),7);
      assert.match(await line.getAttribute('aria-label'),/每條弧線/);
      await capture('landing');
      if(!mobile){
        const field=example.locator('math-field');
        const expression=()=>field.evaluate(f=>f.getValue('ascii-math').replace(/\s/g,''));
        await focusAnswer(field);
        const tools=page.getByRole('group',{name:'數學符號'});
        const key=name=>tools.getByRole('button',{name,exact:true});
        await tools.waitFor();
        assert.equal(await tools.getByRole('button').count(),8);
        assert.equal(await page.locator('[title="自動填入解答"]').count(),0);
        await tools.evaluate(el=>Promise.all(el.parentElement.getAnimations().map(a=>a.finished)));
        await capture('operators');
        await key('分數').click();
        await page.keyboard.type('7');
        await page.keyboard.press('Tab');
        await page.keyboard.type('10');
        assert.equal(await expression(),'(7)/(10)');
        await capture('fraction');
        await page.keyboard.press('Control+a');
        await page.keyboard.press('Backspace');
        await key('平方根').click();
        await page.keyboard.type('9');
        assert.equal(await expression(),'sqrt(9)');
        await capture('radical');
        await page.keyboard.press('ArrowRight');
        await key('次方').click();
        await page.keyboard.type('2');
        assert.match(await expression(),/^sqrt\(9\)\^\(?2\)?$/);
        await page.keyboard.press('Control+a');
        await key('括號').click();
        assert.match(await expression(),/^\(sqrt\(9\)\^\(?2\)?\)$/);
        await page.keyboard.press('Control+a');
        await page.keyboard.type('-1.3');
        await page.keyboard.press('Enter');
        await example.locator('p[role=status]').waitFor();
        assert.match(await example.innerText(),/還在 −3 和 −2 之間/);
        assert.equal(await progress(),beforeExample);
        await tools.waitFor({state:'hidden'});
        await capture('retry');
        await focusAnswer(field);
        await page.keyboard.press('Control+a');
        await page.keyboard.type('-3+7');
        await key('乘').click();
        await page.keyboard.type('0.1');
        assert.equal(await expression(),'-3+7*0.1');
        await example.getByRole('button',{name:'確認',exact:true}).click();
        await example.locator('.c3-solution').waitFor();
      } else {
        if(width===390) {
          const box=await line.boundingBox();
          const blank=await example.getByText('輸入答案',{exact:true}).boundingBox();
          assert.ok(box.y+box.height < blank.y);
        }
        await solve('[data-example]',item.example);
      }
      assert.match(await line.getAttribute('aria-label'),/−2.3/);
    } else await solve('[data-example]',item.example);
    stage='practice';
    if(code==='1-1.2')assert.match(await read('example'),/09，共兩位/);
    await solve('[data-practice]',item.practice[0]);
    await loc('#transfer').waitFor();
    assert.equal(await panel('transfer').count(),0);
    stage='independent check';
    if(checkpoints[code]){
      const [,,value,hint,,fraction]=checkpoints[code];
      const before=await progress();
      const field=loc('[data-evidence] math-field');
      assert.equal(await loc('#transfer .c3-choice').count(),0);
      if(!mobile){
        await focusAnswer(field);
        await page.keyboard.type('98765');
        await page.keyboard.press('Enter');
        assert.equal(await loc('[data-evidence] > p[role=status]').innerText(),hint);
        assert.equal(await progress(),before);
        assert.equal(await loc('#transfer .c3-choice').count(),0);
        await focusAnswer(field);
        await page.keyboard.press('Control+a');
        await page.keyboard.type(fraction??String(value));
        await page.keyboard.press('Enter');
      }else{
        await click(field);
        const key=name=>loc('.book-math-keys').getByRole('button',{name,exact:true}).first().tap();
        if(fraction)await key('分數');
        for(const c of fraction??String(value))await key(c==='/'?'下一格或移出算式':c==='-'?/^[−-]$/:c);
        await key('確認');
      }
      await loc('#transfer .c3-choice').first().waitFor();
      assert.ok(Number(await progress())>Number(before)&&Number(await progress())<100);
      if(!mobile){
        await page.reload({waitUntil:'domcontentloaded'});
        await loc('#transfer .c3-choice').first().waitFor();
        assert.equal(await field.count(),0);
        assert.notEqual(await progress(),'100');
      }
    }
    await click(loc('#transfer .c3-choice').nth((item.transfer[2]+1)%item.transfer[1].length));
    assert.notEqual(await progress(),'100');
    if(station){
      assert.match(await loc('#transfer [role=status]').innerText(),/一半/);
      await click(loc('#transfer .c3-choice').nth(2));
      assert.match(await loc('#transfer [role=status]').innerText(),/到右塔/);
      assert.equal(await panel('transfer').count(),0);
    }
    if(diagonal){
      assert.match(await loc('#transfer [role=status]').innerText(),/比 13 大還是小/);
      await click(loc('#transfer .c3-choice').nth(1));
      assert.match(await loc('#transfer [role=status]').innerText(),/比較平方/);
      assert.equal(await panel('transfer').count(),0);
    }
    if(code==='1-1.2'){
      assert.match(await loc('#transfer [role=status]').innerText(),/1\/7/);
      await click(loc('#transfer .c3-choice').first());
      assert.match(await loc('#transfer [role=status]').innerText(),/間隔/);
      assert.equal(await panel('transfer').count(),0);
    }
    if(code==='1-1.1'){
      const hint=loc('#transfer [role=status]');
      assert.match(await hint.innerText(),/補一個零/);
      await click(loc('#transfer .c3-choice').last());
      assert.match(await hint.innerText(),/只走 5 公尺/);
      assert.equal(await panel('transfer').count(),0);
    }
    await click(loc('#transfer .c3-choice').nth(item.transfer[2]));
    await panel('transfer').waitFor();
    assert.equal(await progress(),'100');
    assert.equal(await loc('[role=progressbar]').getAttribute('aria-valuetext'),'100%');
    if(code==='4-4.4')assert.match(await loc('[aria-label="第一冊學習紀錄"]').innerText(),/已完成 1 \/ 59/);
    if(code==='Ⅱ·4-3.3')assert.match(await loc('[aria-label="第二冊學習紀錄"]').innerText(),/已完成 1 \/ 37/);
    if(code==='甲上·3-4.2')assert.match(await loc('[aria-label="選修數學甲上學習紀錄"]').innerText(),/已完成 1 \/ 36/);
    if(code==='甲下·3-4.2')assert.match(await loc('[aria-label="選修數學甲下學習紀錄"]').innerText(),/已完成 1 \/ 30/);
    if(code==='乙上·3-4.2')assert.match(await loc('[aria-label="選修數學乙上學習紀錄"]').innerText(),/已完成 1 \/ 30/);
    if(code==='乙下·3-3.3')assert.match(await loc('[aria-label="選修數學乙下學習紀錄"]').innerText(),/已完成 1 \/ 24/);
    stage='review';
    if(intervals){
      assert.match(await read('transfer'),/多收了 7/);
      await click(panel('transfer').locator('button'));
      assert.match(await read('transfer'),/漏掉了 11/);
      await slide('transfer',9);
      assert.match(await read('transfer'),/兩種判斷相同/);
      await click(panel('transfer').locator('button'));
    }
    if(station){
      for(const [x,msg] of [[-6,/左塔 2 公里，離右塔 12 公里/],[8,/相差 10 公里/],[-1,/左塔 3 公里，離右塔 7 公里/],[1,/兩邊一樣遠/]]){
        await slide('transfer',x);
        assert.match(await read('transfer'),msg);
        assert.equal(await progress(),'100');
      }
    }
    if(diagonal){
      assert.equal(await loc('.root-proof').evaluate(el=>el.open),false);
      assert.match(await read('transfer'),/360 公分.*12.96 < 13.*不夠長/);
      await slide('transfer',361);
      assert.match(await read('transfer'),/361 公分.*13.0321 > 13.*夠長/);
      assert.match(await panel('transfer').innerText(),/最少要買 361 公分/);
      assert.equal(await progress(),'100');
    }
    if(fractions){
      await slide('transfer',5);
      assert.match(await read('transfer'),/0\.99999 到 1 還差 0\.00001/);
      await click(panel('transfer').locator('button'));
      assert.match(await read('transfer'),/9x = 9，x = 1/);
      await click(panel('transfer').locator('button'));
    }
    if(code==='1-1.1'){
      for(const [v,reading] of [[0,/−1.710.*左端點/],[10,/−1.700.*右端點/],[1,/−1.709.*兩端之間/],[5,/−1.705.*兩端之間/]]){
        await slide('transfer',v);
        assert.match(await read('transfer'),reading);
        assert.equal(await progress(),'100');
      }
      await panel('transfer').evaluate(el=>el.scrollIntoView({block:'center'}));
      await capture('thousandths');
    }
    for(const name of ['example','transfer']){
      const toggle=panel(name).locator('button');
      const svg=panel(name).locator('svg[role=img]');
      const before=await svg.getAttribute('aria-label');
      await click(toggle);assert.notEqual(await svg.getAttribute('aria-label'),before);
      await click(toggle);assert.equal(await svg.getAttribute('aria-label'),before);
    }
    if(code==='3-4.6'){
      for(const c of [-5,-4,0,3,4,5]){
        await slide('transfer',c);
        const reading=await panel('transfer').locator('svg[role=img]').getAttribute('aria-label');
        assert.ok(reading.includes(Math.abs(c)===5?'一處':'兩處'));
        assert.ok(reading.endsWith(' '+(89-16*c)+'。'));
        await inspect('shore '+c);
      }
      await click(panel('transfer').locator('button'));
      assert.equal(await panel('transfer').locator('input').inputValue(),'3');
    }
    if(code==='4-4.4'){
      for(const c of [-0.6,-0.5,0,1.2,1.3]){
        await slide('transfer',c);
        const read=await panel('transfer').locator('svg[role=img]').getAttribute('aria-label');
        assert.equal(read.includes('整段合格'),c>=-.5 && c<=1.2);
        await inspect('arch '+c);
      }
    }
    const goal=item.motion[5];
    await slide('main',goal!==item.motion[1]?item.motion[1]:item.motion[2]);
    if(fractions){
      await click(panel('main').locator('.c3-link'));
      assert.equal(await panel('main').locator('.decimal-options button').nth(goal-1).getAttribute('aria-pressed'),'true');
    }else{
      const back=panel('main').getByRole('button',{name:'回到原例',exact:true});
      await click(await back.count()?back:panel('main').locator(diagonal?'.c3-link':'button').first());
      if(code==='Ⅱ·3-4.2')assert.equal(await panel('main').locator('.ticket[aria-pressed=true]').count(),goal);
      else assert.equal(Number(await panel('main').locator('input').inputValue()),goal);
    }
    assert.equal(await progress(),'100');
    if(!mobile||intervals){
      for(let i=1;i<3;i++){
        stage='practice '+i;
        await click(btn('換一題 ·'));
        await solve('[data-practice]',item.practice[i]);
        assert.equal(await progress(),'100');
      }
    }
    await inspect('finished');
    stage='resume';
    await page.reload({waitUntil:'domcontentloaded'});
    await panel('transfer').waitFor();
    assert.equal(await progress(),'100');
    if(['ⅢA·3-3.2','ⅢB·3-2.2'].includes(code)){
      const review=loc('[aria-label="第三冊 '+code[1]+'學習紀錄"]');
      assert.ok((await review.innerText()).includes('已完成 1 / '+(code[1]==='A'?30:17)));
    }
    if(['ⅣA·4-3.3','ⅣB·2-2.3'].includes(code)){
      const review=loc('[aria-label="第四冊 '+code[1]+'學習紀錄"]');
      assert.ok((await review.innerText()).includes('已完成 1 / '+(code[1]==='A'?24:12)));
    }
    assert.equal(await loc('article figure').count(),code==='3-4.1'?5:4);
    if(code==='ⅢA·1-1.1'){
      stage='independent edition progress';
      await page.goto(base+'/sectors-b/1');
      await loc('[data-predict] button').first().waitFor();
      assert.equal(await progress(),'0');
      await click(loc('[data-predict] button').first());
      assert.ok(Number(await progress())>0);
      await click(loc('[title="重新閱讀本課"]'));
      assert.equal(await progress(),'0');
      await page.goto(url);
      await panel('transfer').waitFor();
      assert.equal(await progress(),'100');
    }
    await click(loc('[title="重新閱讀本課"]'));
    assert.equal(await progress(),'0');
    assert.equal(await loc('article figure').count(),1);
    await click(btn('目錄'));
    await loc('.book-index a[aria-current][href="'+new URL(url).hash+'"]').waitFor();
    console.log('PASS',tag);
  }catch(e){
    issues.push(tag+' '+stage+' '+e.message.slice(0,1500));
  }finally{await page.close();}
}

try{
  for(const width of tablet?[768]:process.argv.includes('--narrow')?[320]:[1360,390]){
    let i=0;
    await Promise.all(Array.from({length:Math.min(process.argv.includes('--all')?5:3,jobs.length)},async()=>{
      while(i<jobs.length)await run(jobs[i++],width);
    }));
  }
}finally{await browser.close();}
if(issues.length){console.error([...new Set(issues)].join('\n'));process.exitCode=1;}
