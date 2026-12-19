import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { chromium } from 'playwright-core';

// Run against the same local Vite instance as verify-chapter3.mjs. Seek near the
// end of each real clip instead of faking its ended event or granting any answers.
const base=process.argv[2]||'http://127.0.0.1:5173';
const url=base+'/?guide=classic35#/book/vector-combinations-a/1';
const exe=[process.env.CHROME_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/usr/bin/chromium','/usr/bin/google-chrome'].find(x=>x&&existsSync(x));
const browser=await chromium.launch({executablePath:exe,args:['--mute-audio']});
const errors=[];
const files=Array.from({length:35},(_,i)=>String(i+1).padStart(2,'0'))
  .flatMap(f=>['31','33'].includes(f)?[f+'a',f+'b']:[f]);

async function session(width){
  const page=await browser.newPage({viewport:{width,height:850},hasTouch:width<700,
    reducedMotion:width===390?'reduce':'no-preference'});
  page.setDefaultTimeout(10000);
  const mp3=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{if(r.url().includes('/audio/vector-basics/'))mp3.push(r.url())});
  const $=s=>page.locator(s);
  const dock=$('.vn-dock'),audio=$('.vn-root audio');
  const name=text=>page.getByRole('button',{name:text,exact:true});
  const main=()=>dock.locator('.vn-main').click();
  const opened=async()=>{
    await page.goto(url);
    await $('.vn-entry').waitFor();
    assert.equal(await $('.vn-entry button').count(),1);
    assert.equal(await $('.vi figure .vn-listen,.vi-endpoint .vn-listen').count(),0);
    assert.equal(await $('.vn-street').count(),1);
    await name('聲音設定').click();
    const firstPref=await $('.vn-preferences select').first().inputValue();
    assert.equal(firstPref,await $('.vn-preferences option[value="m2"]').count()?'f1':'1');
    await name('關閉設定').click();
    assert.equal(await dock.count(),0);
    assert.equal(mp3.length,0);
  };
  const wait=async(file,status='playing')=>{
    try{
      await page.waitForFunction(({file,status})=>{
        const bar=document.querySelector('.vn-dock'),a=document.querySelector('.vn-root audio');
        return bar?.dataset.file===file&&bar.dataset.status===status&&
          (status!=='playing'||(!a.paused&&a.currentTime>0&&isFinite(a.duration)));
      },{file,status});
    }catch(err){throw new Error('Expected '+file+' '+status+'; found '+await dock.getAttribute('data-file')+' '+await dock.innerText()+' '+err.message)}
    assert.ok(await dock.evaluate(n=>n.getBoundingClientRect().left>=0&&n.scrollWidth<=n.clientWidth+1),'dock overflow');
  };
  async function finish(file){
    await wait(file);
    await audio.evaluate(a=>{a.currentTime=a.duration-.105});
  }
  const off=async()=>{await name('停止伴讀').click();await dock.waitFor({state:'detached'});assert.ok(await audio.evaluate(a=>a.paused&&!a.hasAttribute('src')))};
  const progress=()=>$('[role=progressbar]').getAttribute('aria-valuenow');
  return {page,$,mp3,audio,dock,name,main,opened,wait,finish,off,progress};
}

async function student(width){
  const {page,$,mp3,audio,dock,name,main,opened,wait,finish,off,progress}=await session(width);
  const button=text=>name(text).click();
  const apply=async(current,after,operation)=>{
    await finish(current);
    await wait(current,'waiting');
    assert.ok(await audio.evaluate(a=>a.paused));
    const thought=['01','14'].includes(current);
    if(!thought&&after){
      assert.equal(await dock.getAttribute('data-step'),'task');
      assert.equal(await dock.locator('.vn-main').count(),0);
      assert.equal(await $('[data-vn-focus=task]').count(),1);
    }
    if(operation)await operation();
    if(thought)await button('聽老師解釋');
    if(after)await wait(after);
  };
  const place=async(which,x,y)=>{
    const svg=$('[data-panel='+which+'] svg[role=img]');
    await svg.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
    const pt=await svg.evaluate((el,[x,y])=>{
      const p=new DOMPoint(39+38*(x+4),31+38*(4-y)).matrixTransform(el.getScreenCTM());return [p.x,p.y];
    },[x,y]);
    await page.mouse.click(...pt);
  };
  const expression=async n=>{
    const p=$('[data-practice="'+n+'"]');
    for(const i of [2,0,3,1])await p.locator('.vi-bank button').nth(i).click();
    await p.getByRole('button',{name:'核對列式'}).click();
  };
  const length=(n,i)=>$('[data-practice="'+n+'"] .vi-length button').nth(i).click();
  await opened();
  // Compare document positions, excluding deliberate scrolling and reveal transforms.
  const geometry=async selectors=>page.evaluate(selectors=>Object.fromEntries(selectors.map(sel=>{
    const n=document.querySelector(sel);
    if(!n)throw Error('Missing lesson anchor '+sel);
    if(n instanceof SVGElement){
      const box=n.getBoundingClientRect();
      return [sel,[box.top-n.parentElement.getBoundingClientRect().top,box.width,box.height].map(Math.round)];
    }
    let y=0,x=0;
    for(let parent=n;parent;parent=parent.offsetParent){
      x+=parent.offsetLeft;y+=parent.offsetTop;
    }
    return [sel,[x,y,n.offsetWidth,n.offsetHeight]];
  })),selectors);
  const fixed=async initial=>assert.deepEqual(await geometry(Object.keys(initial)),initial,'lesson layout moved');
  await page.evaluate(()=>document.fonts.ready);
  const opening=await geometry(['.vn-intro .book-prose','.vn-intro','.vi-notation','.vi-plane .vi-instruction','.vi-plane .vi-readout','.vi-plane .vi-actions','.vi-plane .vi-actions button']);
  const shape=n=>geometry([' .vn-sketch',' .vi-bank',' .vi-expression',' .vi-instruction'].map(s=>'[data-practice="'+n+'"]'+s));
  const before=await progress();
  await $('[data-vn-from="1"]').click();
  await wait('01');
  await fixed(opening);await off();await fixed(opening);
  await button('整課導讀');
  await wait('01');
  assert.ok(await audio.evaluate(a=>a.src.endsWith('/f1/01.mp3')));
  await main();await wait('01','paused');
  assert.ok(await audio.evaluate(a=>a.paused));
  await main();
  await apply('01','02');await fixed(opening);
  await finish('02');
  await apply('03','04',async()=>{
    assert.equal(await progress(),before);
    await fixed(opening);
    await button('試試平移');await fixed(opening);
  });
  await finish('04');
  await apply('05','06',()=>button('從 C 畫箭頭'));
  await wait('06');await fixed(opening);
  await place('main',3,2);
  await wait('06','waiting');
  assert.ok(await audio.evaluate(a=>a.paused&&!a.hasAttribute('src')));
  await button('重聽這句');
  await apply('06','07',async()=>{
    await place('main',3,2);
    await button('核對箭頭');await fixed(opening);
    assert.ok(!mp3.some(x=>x.endsWith('/07.mp3')));
    assert.equal(await $('#investigation').count(),0);
    assert.equal(await name('保留我的箭頭，繼續改').count(),0);
    await place('main',4,1);
    await button('核對箭頭');
  });
  await fixed(opening);
  for(const f of ['07','08','09','10','11'])await finish(f);
  await apply('12','13',async()=>{
    await button('1 減 5');
    assert.ok(!mp3.some(x=>x.endsWith('/13.mp3')));
    await button('5 減 1');
  });
  await finish('13');
  await apply('14','15',async()=>{
    assert.doesNotMatch(await $('.vi-triangle svg[role=img]').getAttribute('aria-label'),/斜邊長 5/);
    assert.ok(await $('.vi-distance > .vi-linked-math').isVisible());
    assert.match(await $('.vi-distance > .vi-linked-math annotation').textContent(),/\?/);
  });
  await finish('15');
  await wait('16');
  await finish('16');
  await apply('17','18',()=>button('把 A 移到原點'));
  await finish('18');await finish('19');
  await apply('20','21',()=>button('讓 B 與 A 重合'));
  await apply('21','22',async()=>{
    await button('讓 B 回到原位');await button('回程 B 到 A');
  });
  await finish('22');await finish('23');
  await apply('24','25',async()=>{
    await $('.vi-return-check .vi-actions button').first().click();
    assert.ok(!mp3.some(x=>x.endsWith('/25.mp3')));
    await $('.vi-return-check .vi-actions button').nth(1).click();
  });
  await finish('25');
  await wait('26');const p1=await shape(1);
  await apply('26','27',async()=>{await fixed(p1);await expression(1)});
  await fixed(p1);
  await apply('27','28',async()=>{
    await length(1,0);assert.ok(!mp3.some(x=>x.endsWith('/28.mp3')));
    await length(1,1);
  });
  await fixed(p1);await finish('28');
  await apply('29','30',async()=>{
    for(const i of [0,3])await $('.vi-options button').nth(i).click();
    await button('核對選取');
  });
  await finish('30');
  await wait('31a');const p3=await shape(3);
  await apply('31a','31b',async()=>{
    await fixed(p3);
    assert.ok(!mp3.some(x=>x.endsWith('/31b.mp3')));
    await expression(3);
  });
  await fixed(p3);await finish('31b');
  await apply('32','33a',async()=>{
    await fixed(p3);
    const endpoint=await geometry(['.vi-endpoint .vi-confirm','.vi-endpoint .vi-readout']);
    await place('endpoint',-3,4);await button('核對終點');await fixed(endpoint);
    assert.ok(!mp3.some(x=>x.endsWith('/33a.mp3')));
    await place('endpoint',-1,3);await button('核對終點');
  });
  await apply('33a','33b',async()=>{
    assert.ok(!mp3.some(x=>x.endsWith('/33b.mp3')));
    await length(3,2);
  });
  await finish('33b');await finish('34');await apply('35');
  assert.equal(await progress(),'100');
  assert.deepEqual([...new Set(mp3.map(url=>url.split('/').at(-1).split('.')[0]))],files);
  await off();await page.reload();await $('.vi-summary').waitFor();
  assert.equal(await dock.count(),0);assert.equal(await progress(),'100');
  await $('[data-vn-from="35"]').click();await wait('35');
  await $('[title="重新閱讀本課"]').click();
  await dock.waitFor({state:'detached'});
  assert.equal(await progress(),'0');
  await button('整課導讀');await wait('01');
  await page.evaluate(()=>{location.hash='#/book/vector-combinations-a/2'});
  await $('.vn-entry').waitFor({state:'detached'});
  assert.equal(await dock.count(),0);
  await page.close();
  console.log('PASS',width,'stable student · 35 beats · 37 gated clips · wrong attempts · resume');
}

async function mobile(){
  for(const width of [320,390]){
    const {page,$,mp3,audio,dock,name,opened,wait,finish,off,progress,main}=await session(width);
    await opened();
    await $('[data-vn-from="3"]').click();await wait('03');
    await main();await wait('03','paused');
    await name('聲音設定').click();
    const voice=await $('.vn-preferences option[value="m2"]').count()?'m2':'f1';
    if(voice==='m2')await $('.vn-preferences select').first().selectOption(voice);
    await name('關閉設定').click();
    assert.ok(await audio.evaluate(a=>a.paused));
    await main();
    await wait('03');assert.ok(await audio.evaluate((a,v)=>a.src.endsWith('/'+v+'/03.mp3'),voice));
    await name('聲音設定').click();
    await $('.vn-preferences select').last().selectOption('1.3');
    await name('關閉設定').click();
    assert.equal(await audio.evaluate(a=>a.playbackRate),1.3);
    await finish('03');await dock.waitFor({state:'detached'});
    assert.equal(await progress(),'0');
    await name('整課導讀').click();await wait('01');
    await name('老師全展').click();
    await dock.waitFor({state:'detached'});
    await name('聲音設定').click();
    if(voice==='m2')assert.equal(await $('.vn-preferences select').first().inputValue(),voice);
    await name('關閉設定').click();
    await name('整課導讀').click();
    for(const file of files){
      await finish(file);
      if(['01','14'].includes(file)){
        await wait(file,'waiting');
        await dock.locator('.vn-main').click();
      }
    }
    await wait('35','waiting');
    assert.ok(files.every(f=>mp3.some(u=>u.endsWith('/'+voice+'/'+f+'.mp3'))));
    await name('全課已展開').click();
    await dock.waitFor({state:'detached'});
    assert.equal(await progress(),'0');
    await page.route('**/audio/vector-basics/**',r=>r.abort());
    await name('整課導讀').click();await wait('01','error');await off();
    await name('試試平移').click();
    await $('[data-shaft]').waitFor();
    await page.close();
    console.log('PASS',width,'local, voice, speed, teacher, all clips, missing audio');
  }
}

try{
  await Promise.all([1360,390].map(student));
  await mobile();
  assert.deepEqual(errors,[]);
} finally {await browser.close()}
