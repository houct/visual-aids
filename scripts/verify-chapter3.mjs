// node scripts/verify-chapter3.mjs http://localhost:5173 [--tablet] [3-2.1 ...]
import { chromium } from 'playwright-core';
import { existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';
const foundations=process.argv.includes('--foundations');
const {lessons, BOOK_CHAPTERS}=await import(process.argv.includes('--elective-b')?'./check-elective-b.mjs':process.argv.includes('--elective')?'./check-elective.mjs':process.argv.includes('--volume4')?'./check-volume4.mjs':
  process.argv.includes('--volume3')?'./check-volume3.mjs':
  process.argv.includes('--volume2')?'./check-volume2.mjs':process.argv.includes('--sequences')?'./check-sequences.mjs':
  process.argv.includes('--chapter4')?'./check-chapter4.mjs':foundations?'./check-foundations.mjs':'./check-chapter3.mjs');

const base=(process.argv[2]||'http://localhost:5173')+'/#/book';
const tablet=process.argv.includes('--tablet');
const only=process.argv.slice(3).filter(s=>!s.startsWith('--'));
const routes = BOOK_CHAPTERS.filter(ch=>ch.code!=='3-1').flatMap(ch=>ch.lessons.map(l=>({
  code:l.code,url:base+'/'+ch.slug+'/'+l.id
})));
const jobs=routes.filter(({code})=>!only.length||only.some(id=>id===code||code.startsWith(id+'-')));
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
  const page=await browser.newPage({viewport:{width,height:tablet?1024:mobile?844:860},hasTouch:mobile,reducedMotion:tablet?'no-preference':'reduce'});
  page.setDefaultTimeout(6500);
  const item=lessons[code];
  const loc=s=>page.locator(s);
  const btn=name=>page.getByRole('button',{name}).first();
  const click=async el=>mobile?el.tap():el.click();
  const progress=()=>loc('[role=progressbar]').getAttribute('aria-valuenow');
  const capture=async name=>{
    if(process.env.HOME_SHOTS)await page.screenshot({path:join(tmpdir(),'book-'+name+'-'+width+'.png'),timeout:20000});
  };
  const panel=key=>loc('[data-panel="'+key+'"]');
  const slide=async(name,n)=>{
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
    for (const blank of [ex[1],ex[3]].filter(Boolean)) {
      const field=wrapper.locator('math-field').first();
      await field.waitFor({state:'attached'});
      const before=await progress();
      assert.doesNotMatch(await wrapper.innerText(),/第 \d+ 空／共/);
      if(mobile){
        await click(field);
        for(const ch of String(blank[1])){
          const keys=loc('.book-math-keys').getByRole('button',{name:ch==='-'?/^[−-]$/:ch,exact:true});
          await keys.first().tap();
        }
      } else {
        await focusAnswer(field);
        await page.keyboard.type(String(blank[1]));
        await page.keyboard.press('Enter');
      }
      if(before!=='100') assert.ok(Number(await progress())>Number(before),tag+' answering '+blank[0]+' should advance progress');
    }
    await wrapper.locator('.c3-solution').first().waitFor();
  }
  let stage='load';
  try{
    await page.goto(url,{waitUntil:'domcontentloaded',timeout:30000});
    await loc('.c3 #exploration').waitFor({timeout:20000});
    assert.equal(await progress(),'0');
    assert.equal(await loc('article figure').count(),1);
    assert.equal(await panel('main').locator('input').isDisabled(),true);
    if(code==='1-1.1'){
      assert.equal(await loc('[role=progressbar]').getAttribute('aria-valuetext'),'0%');
      assert.match(await panel('main').getByRole('img').getAttribute('aria-label'),/你在 −2.0.*−1.7.*−1.4/);
      await capture('start');
    }
    await inspect(stage);
    stage='teacher';
    await click(btn('老師全展'));
    await loc('#transfer').waitFor();
    assert.equal(await loc('[role=progressbar]').count(),0);
    await page.evaluate(()=>document.fonts.ready);
    assert.equal(await loc('article figure').count(),code==='3-4.1'?5:4);
    if(code==='4-4.4')assert.match(await loc('[aria-label="第一冊學習紀錄"]').innerText(),/已完成 0 \/ 58/);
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
      const read=name=>panel(name).locator('svg[role=img]').getAttribute('aria-label');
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
    if(code.startsWith('乙')){
      assert.match(await loc('[data-predict]').innerText(),/你的預測/);
      assert.equal(await loc('#investigation').count(),0);
    }
    await slide('main',item.motion[5]);
    await panel('variant').waitFor();
    assert.equal(await loc('.c3-probe').count(),0);
    stage='variation';
    await slide('variant',item.check?.[0] ?? targets[code]);
    await click(loc('.c3-probe button').nth((item.probe[2]+1)%item.probe[1].length));
    assert.equal(await loc('#reason').count(),0);
    await click(loc('.c3-probe button').nth(item.probe[2]));
    if(code==='1-1.1'){
      const bar=loc('[role=progressbar]');
      const pct=await progress();
      assert.ok(Number(pct)>0 && Number(pct)<100);
      assert.equal(await bar.innerText(),pct+'%');
      assert.equal(await bar.locator('[aria-hidden] > div').evaluate(el=>el.style.width),pct+'%');
      assert.match(await loc('.c3-probe').innerText(),/1700 公尺/);
      await loc('#investigation').evaluate(el=>el.scrollIntoView({block:'center'}));
      await capture('zoom');
      const term=page.getByRole('button',{name:'數線',exact:true});
      await term.waitFor();
      await term.evaluate(el=>el.scrollIntoView({block:'center'}));
      if(mobile)await term.tap();else await term.hover();
      const tip=page.locator('[role=tooltip].origami-open');
      await tip.waitFor();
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
    await click(btn(code==='1-1.1'?'試著找出落點':'換一題，試著列式'));
    assert.ok(Number(await progress())>beforeReading);
    const beforeExample=await progress();
    assert.equal(await loc('[data-practice]').count(),0);
    stage='example';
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
    await solve('[data-practice]',item.practice[0]);
    await loc('#transfer').waitFor();
    assert.equal(await panel('transfer').count(),0);
    stage='independent check';
    await click(loc('#transfer .c3-choice').nth((item.transfer[2]+1)%item.transfer[1].length));
    assert.notEqual(await progress(),'100');
    await click(loc('#transfer .c3-choice').nth(item.transfer[2]));
    await panel('transfer').waitFor();
    assert.equal(await progress(),'100');
    assert.equal(await loc('[role=progressbar]').getAttribute('aria-valuetext'),'100%');
    if(code==='4-4.4')assert.match(await loc('[aria-label="第一冊學習紀錄"]').innerText(),/已完成 1 \/ 58/);
    if(code==='Ⅱ·4-3.3')assert.match(await loc('[aria-label="第二冊學習紀錄"]').innerText(),/已完成 1 \/ 37/);
    if(code==='甲上·3-4.2')assert.match(await loc('[aria-label="選修數學甲上學習紀錄"]').innerText(),/已完成 1 \/ 36/);
    if(code==='甲下·3-4.2')assert.match(await loc('[aria-label="選修數學甲下學習紀錄"]').innerText(),/已完成 1 \/ 30/);
    if(code==='乙上·3-4.2')assert.match(await loc('[aria-label="選修數學乙上學習紀錄"]').innerText(),/已完成 1 \/ 30/);
    if(code==='乙下·3-3.3')assert.match(await loc('[aria-label="選修數學乙下學習紀錄"]').innerText(),/已完成 1 \/ 24/);
    stage='review';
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
    await click(panel('main').locator('button').first());
    assert.equal(Number(await panel('main').locator('input').inputValue()),goal);
    assert.equal(await progress(),'100');
    if(!mobile){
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
      assert.ok((await review.innerText()).includes('已完成 1 / '+(code[1]==='A'?29:17)));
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
  for(const width of tablet?[768]:[1360,390]){
    let i=0;
    await Promise.all(Array.from({length:Math.min(3,jobs.length)},async()=>{
      while(i<jobs.length)await run(jobs[i++],width);
    }));
  }
}finally{await browser.close();}
if(issues.length){console.error([...new Set(issues)].join('\n'));process.exitCode=1;}
