import assert from 'node:assert/strict';

// Called inside the regular chapter runner, in a fresh browser context per viewport.
export async function verifyVectorBasics({page,click,progress,inspect,width}){
  const $=s=>page.locator(s);
  assert.match(await $('.vn-entry').innerText(),/觀念導讀/);
  assert.equal(await $('[aria-label="台灣黑熊導師"]').count(),0);
  assert.equal(await $('.vn-dock').count(),0);
  await $('.vi [data-panel=main]').waitFor();
  const button=name=>page.getByRole('button',{name,exact:true});
  const choose=name=>click(button(name));
  const plane=$('[data-panel=main]');
  const svg=plane.locator('svg[role=img]');
  const draw=async(x,y,svg=plane.locator("svg[role=img]"))=>{
    await svg.evaluate(el=>el.scrollIntoView({block:'center'}));
    const p=await svg.evaluate((el,[x,y])=>{
      const pt=new DOMPoint(39+38*(x+4),31+38*(4-y)).matrixTransform(el.getScreenCTM());
      return [pt.x,pt.y];
    },[x,y]);
    if(width<=768)await page.touchscreen.tap(...p);
    else await page.mouse.click(...p);
  };
  const practice=i=>$('[data-practice="'+i+'"]');
  const settle=()=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  // Check the learner's references in viewport coordinates. A new derivation
  // can legitimately grow the page below them.
  async function keepPosition(control,selectors,perform=()=>click(control)){
    await control.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
    await settle();
    const sample=()=>page.evaluate(keys=>[scrollY,...keys.flatMap(key=>{
      const {x,y}=document.querySelector(key).getBoundingClientRect();
      return [x,y];
    })],selectors);
    const before=await sample();
    await perform();
    await settle();
    const after=await sample();
    for(const [i,value] of after.entries()){
      const name=i?selectors[Math.floor((i-1)/2)]:'scrollY';
      assert.ok(Math.abs(value-before[i])<1,name+' moved '+before[i]+' → '+value);
    }
  }
  // All demonstrations are independently paced. They may draw guides,
  // but must leave the current choice, draft, drag position and credit alone.
  async function exploreHelp(selector,shot){
    const panel=$(selector),help=panel.locator('.step-help');
    const geometry=()=>help.evaluate(el=>{
      const rect=el.querySelector('button').getBoundingClientRect();
      const svg=el.closest('figure,.vi-origin-plot,.vt-practice,.vf-length,[data-practice]')
        ?.querySelector('svg[role=group],svg[role=img]');
      return [scrollY,el.offsetHeight,rect.x,rect.y,rect.width,rect.height,
        svg?.getBoundingClientRect().top,document.querySelector('.vi-origin table')?.getBoundingClientRect().top];
    });
    const press=async name=>{
      const before=await geometry();
      await click(help.getByRole('button',{name,exact:true}));
      await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
      assert.deepEqual(await geometry(),before,selector+' moved on '+name);
    };
    const state=()=>page.evaluate(()=>localStorage.getItem('visual-aids-book-v1:vector-combinations-a-1'));
    // Scrolling past the preceding text can unlock a reading milestone.
    // Settle that scroll before recording the pre-help baseline.
    await help.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
    const saved=await state(),credit=await progress();
    await press('看提示');
    assert.equal(await help.getAttribute('data-step'),'0');
    assert.ok(await help.locator('[role=status]').innerText());
    await press('看示範');
    assert.match(await help.innerText(),/示範 1／2/);
    await press('下一步');
    assert.match(await help.innerText(),/示範 2／2/);
    assert.equal(await $('.vn-dock').count(),0);
    assert.equal(await progress(),credit);
    assert.equal(await state(),saved,selector+' changed saved work');
    await inspect('help '+selector);
    if(process.env.GUIDE_SHOTS){
      const y=await page.evaluate(()=>scrollY);
      await panel.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
      await page.screenshot({path:process.env.GUIDE_SHOTS+'/'+shot+width+'.png',animations:'disabled'});
      await page.evaluate(y=>scrollTo({top:y,behavior:'instant'}),y);
    }
    await press('再看一次');
    assert.equal(await help.getAttribute('data-step'),'1');
    await press('收起提示');
    assert.equal(await help.getAttribute('data-step'),'-1');
  }
  const formulas=async()=>{
    assert.match(await $('.vi-summary').innerText(),/位置向量/);
    assert.deepEqual(await $('.vi-summary dt').allTextContents(),['向量的意義','坐標表示','向量的長度','位置向量','特殊向量與關係']);
    assert.equal(await page.getByText('回看你的作圖').count(),0);
    assert.equal(await $('.vi nav').getByText(/回顧/).count(),0);
    assert.equal(await $('.vi .katex-error,.vi math-field,.vi .vi-notation .inline-pill-base').count(),0);
    assert.ok(await $('.vi .katex-mathml mover mo').filter({hasText:'⇀'}).count()>=9);
    assert.equal(await $('.vi .katex-mathml mover mo').filter({hasText:'→'}).count(),0);
    const overflow=await $('.vi .katex-inline-wrap').evaluateAll(els=>els.filter(
      el=>el.scrollWidth>el.clientWidth+3||el.querySelector('.katex-display')?.scrollWidth>el.clientWidth+3
    ).map(el=>el.querySelector('annotation')?.textContent));
    assert.deepEqual(overflow,[],'formulas too wide: '+overflow.join(' '));
    { const i=1;
      assert.equal(await practice(i).locator('svg[role="img"],[data-link]').count(),0);
      const cards=await practice(i).locator('.vi-length .c3-choice').evaluateAll(buttons=>buttons.map(el=>{
        const box=el.getBoundingClientRect();
        const math=el.querySelector('.katex');
        const rect=math.getBoundingClientRect();
        return {width:box.width,height:box.height,font:parseFloat(getComputedStyle(math).fontSize),
          center:Math.abs(rect.left+rect.width/2-box.left-box.width/2)};
      }));
      assert.equal(cards.length,3);
      assert.ok(cards.every(c=>c.font>=18&&c.center<1&&Math.abs(c.width-cards[0].width)<1&&c.height===cards[0].height));
      assert.ok(await practice(i).locator('.vi-length .vf-note .katex-accent svg').count()>0);
      assert.equal(await practice(i).locator('.vi-length .vf-note .sqrt svg').count(),1);
      const visual=await practice(i).locator('.katex-html').allTextContents();
      assert.doesNotMatch(visual.join(''),/sqrt|overright/);
      assert.match(visual.join(''),/=13/);
    }
    assert.equal(await practice(3).locator('input[readonly]').count(),3);
    assert.equal(await practice(3).locator('.vf-methods .sqrt svg').count(),1);
    assert.match(await practice(3).locator('.vf-methods').innerText(),/直接用位移/);
    assert.match((await practice(3).locator('.vf-methods annotation').allTextContents()).join(''),/D=\(-6,-7\).*sqrt.*=10/);
  };
  const preview=async()=>{
    const before=await progress();
    await choose('老師全展');
    await $('[data-panel=transfer]').waitFor();
    assert.equal(await $('[data-glossary]').count(),12);
    assert.equal(await $('[data-practice]').count(),3);
    await formulas();
    await inspect('teacher');
    await choose('重新畫');
    await svg.press('ArrowUp');
    await choose('全課已展開');
    assert.equal(await progress(),before);
  };
  assert.equal(await $('[data-predict]').count(),0);
  assert.match(await $('#exploration').innerText(),/有向線段/);
  assert.doesNotMatch(await $('#exploration').innerText(),/零向量|分量/);
  const opening=$('#exploration button[data-link]:not(.vn-intro *,.vi-plane *)');
  assert.deepEqual(await opening.evaluateAll(els=>els.map(el=>el.dataset.link)),['start','end','arrow','size']);
  const tint=el=>el.evaluate(node=>{
    const style=getComputedStyle(node);
    const tint=getComputedStyle(node,'::before');
    return {ink:style.color,background:tint.backgroundColor,line:style.textDecorationLine,
      tintHeight:parseFloat(tint.height),
      width:node.offsetWidth,height:node.offsetHeight};
  });
  assert.equal(await $('.vi-summary').count(),0);
  await inspect('opening');
  await preview();
  assert.equal(await plane.locator('[data-shaft]').count(),0);
  await page.evaluate(()=>document.fonts.ready);
  const start=opening.first();
  const idle=await tint(start);
  assert.equal(idle.line,'none');
  assert.notEqual(idle.background,'rgba(0, 0, 0, 0)');
  assert.ok(idle.height-idle.tintHeight>=5);
  await click(start);
  assert.equal(await plane.getAttribute('data-focus'),'start');
  await start.evaluate(async el=>{
    // On tablets with motion enabled the tint fades in on ::before.
    getComputedStyle(el,'::before').backgroundColor;
    await Promise.allSettled(el.getAnimations({subtree:true}).map(a=>a.finished));
  });
  const lit=await tint(start);
  assert.notEqual(lit.background,idle.background);
  assert.deepEqual({...lit,background:idle.background},idle);
  await button('對照向量 AB').press('Enter');
  assert.equal(await plane.getAttribute('data-focus'),'arrow');
  assert.equal(await plane.locator('.vo-symbols button[data-link=arrow]').getAttribute('data-lit'),'true');
  await button('對照向量的長度').press('Enter');
  assert.equal(await plane.getAttribute('data-focus'),'size');
  await page.keyboard.press('Escape');
  assert.equal(await plane.getAttribute('data-focus'),'');
  const gridTop=()=>svg.evaluate(el=>el.getBoundingClientRect().top+scrollY);
  await exploreHelp('.vi-plane','start');
  const beforeCompare=await gridTop();
  await choose('試試平移');
  await plane.locator('[data-shaft]').waitFor();
  assert.ok(Math.abs(await gridTop()-beforeCompare)<1,'keep the coordinate grid in place');
  assert.equal(await plane.locator('.vi-controls').count(),0);
  assert.equal(await plane.locator('.vi-gesture').count(),1);
  assert.equal(await $('.vi-displacement').evaluate(el=>getComputedStyle(el).animationName===
    (matchMedia('(prefers-reduced-motion: reduce)').matches?'none':'vi-fade')),true);
  if(width>768){
    await svg.scrollIntoViewIfNeeded();
    const xy=await svg.evaluate(el=>{
      const {x,y}=new DOMPoint(210,221).matrixTransform(el.getScreenCTM());
      return [x,y,38*el.getScreenCTM().a];
    });
    await page.mouse.move(xy[0],xy[1]);
    await page.mouse.down();
    await page.mouse.move(xy[0]+xy[2],xy[1]-xy[2],{steps:5});
    await page.mouse.up();
    assert.match(await svg.getAttribute('aria-label'),/綠箭頭從 \(0, −1\) 到 \(3, 1\)/);
  }
  await draw(-4,2);
  assert.match(await plane.locator('.vi-constant').innerText(),/位移 \(3, 2\)/);
  assert.equal(await plane.locator('.vi-gesture').count(),0);
  assert.match(await svg.getAttribute('aria-label'),/綠箭頭從 \(−4, 2\) 到 \(−1, 4\)/);
  await exploreHelp('.vi-plane','slide');
  await choose('從 C 畫箭頭');
  assert.equal(await svg.locator('.vi-pulse').count(),1);
  assert.ok(await button('核對箭頭').isDisabled());
  const before=await progress();
  await draw(3,2);
  assert.equal(await svg.locator('.vi-pulse').count(),0);
  const drawing=['.vi-plane > svg','.vi-plane .vi-actions','.vi-plane .step-help','.vi-displacement'];
  await keepPosition(button('核對箭頭'),drawing);
  assert.match(await plane.innerText(),/一樣長/);
  assert.equal(await progress(),before);
  assert.equal(await $('.vi-components').count(),0);
  await inspect('wrong endpoint');
  await exploreHelp('.vi-plane','draw');
  assert.equal(await button('保留我的箭頭，繼續改').count(),0);
  await keepPosition(svg,drawing,()=>svg.press('ArrowRight'));
  await keepPosition(button('核對箭頭'),drawing);
  assert.match(await plane.innerText(),/向右 3 格，這一步對了/);
  assert.equal(await button('保留我的箭頭，繼續改').count(),0);
  await svg.press('ArrowDown');
  assert.equal(await $('.vi-components').count(),0);
  await choose('核對箭頭');
  await $('.vi-components').waitFor();
  assert.equal(await $('#investigation > .c3-rule').count(),0);
  assert.deepEqual(await $('#investigation > p b').allTextContents(),['位置','位移']);
  await choose('分開看');
  const compare=[...drawing,'.vi-contrast','#investigation > p'];
  await keepPosition(button('比較 (3, 2) 和 (2, 3)'),compare);
  assert.match(await plane.innerText(),/點 T/);
  assert.match(await svg.getAttribute('aria-label'),/D\s*\(4, 1\).*T \(3, 2\)/);
  await keepPosition(button('收起橘箭頭'),compare);
  await choose('回看平移');
  await choose('回到作圖');
  assert.match(await plane.innerText(),/終點也重合/);
  // Resume with a checked mistake. A teacher preview must not overwrite it.
  const center=sel=>$(sel).first().evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
  await center('.vi-triangle');
  const triangle=['.vi-triangle > svg','.vo-y .vi-actions','.vi-triangle .step-help'];
  await keepPosition(button('1 減 5'),width<860?[...triangle,'.vo-return']:triangle);
  await exploreHelp('.vi-triangle','triangle');
  const partial=await progress();
  await page.reload();
  await $('.vo-eval[data-result=wrong]').waitFor();
  assert.equal(await progress(),partial);
  await preview();
  assert.equal(await $('.vo-eval').getAttribute('data-result'),'wrong');
  await keepPosition(button('5 減 1'),triangle,async()=>{
    await button('5 減 1').press('Enter');
    await $('#reason').waitFor();
  });
  await center('#reason');
  await $('.vi-distance').waitFor();
  await choose('重播路程與位移');
  await center('.vi-rules');
  await exploreHelp('.vi-origin-plot','origin');
  await click($('.vi-origin-plot .c3-choice'));
  assert.equal(await $('.vi-variant').count(),0);
  assert.equal(await $('[data-practice]').count(),1);
  const example=$('[data-example="1"]');
  assert.equal(await example.count(),1);
  assert.equal(await example.locator('input,select').count(),0);
  assert.equal(await example.locator('svg.ve-triangle[role="img"]').count(),1);
  assert.equal(await practice(1).locator('svg[role="img"],[data-link]').count(),0);
  assert.equal(await example.locator('.vn-listen').count(),1);
  assert.equal(await example.locator('[aria-current="step"]').count(),0);
  const equations=(await example.locator('annotation').allTextContents()).join('').replace(/\s/g,'');
  assert.ok(equations.includes('-5-(-2)')&&equations.includes('5-1')&&equations.includes('(-3,4)'));
  assert.ok(equations.includes('\\sqrt{(-3)^2+4^2}')&&equations.includes('\\sqrt{25}=5'));
  const fill=async(selector,order)=>{
    const panel=$(selector);
    for(const i of order)await click(panel.locator('.vi-bank button').nth(i));
    await click(panel.locator('.vi-confirm button'));
  };
  const pq=$('.vt-practice');
  const rows=['.vt-practice .vi-bank','.vt-practice .vi-slot','.vt-practice .vi-confirm','.vt-practice .step-help'];
  await click(pq.locator('.vi-bank button').nth(0));
  await exploreHelp('.vt-practice','pq');
  for(const i of [2,3,1])await click(pq.locator('.vi-bank button').nth(i));
  await keepPosition(pq.locator('.vi-confirm button'),rows);
  assert.equal(await pq.locator('.vi-slot:disabled').count(),2);
  for(const i of [0,1])await keepPosition(pq.locator('.vi-slot').nth(i),rows);
  await fill('.vt-practice',[2,0]);
  const length=(n,i)=>click(practice(n).locator('.vi-length .c3-choice').nth(i));
  await length(1,0);
  assert.equal(await $('.vf-length-pq .vf-note').getAttribute('data-error'),'true');
  assert.equal(await $('.vf-match').count(),0);
  await exploreHelp('.vf-length-pq','pq-length');
  await length(1,1);
  const handle=$('.vt-figure [role=slider]');
  await handle.press('ArrowDown');
  assert.equal(await handle.getAttribute('aria-valuenow'),'4.75');
  await exploreHelp('.vt-figure','shrink');
  await handle.press('Home');
  assert.equal(await handle.getAttribute('aria-valuenow'),'0');
  await exploreHelp('.vt-figure','reverse');
  assert.equal(await practice(2).count(),0);
  await click($('.vt-turn'));
  assert.equal(await handle.getAttribute('aria-valuenow'),'5');
  assert.equal(await $('.vt-turn').getAttribute('aria-pressed'),'true');
  assert.deepEqual(await $('.vt-move button').allTextContents(),['去程','重合','回程']);
  assert.deepEqual(await $('.vi-position,.worked-example,.vt-practice,.vt-figure,.vf-match').evaluateAll(els=>els.map(e=>e.classList[0])),
    ['vi-position','worked-example','vt-practice','vt-figure','vf-match']);
  await click($('.vt-move button').first());
  assert.equal(await $('.vt-turn').getAttribute('aria-pressed'),'false');
  await inspect('return trip');
  await exploreHelp('[data-practice="2"]','match');
  for(const i of [0,3])await click($('.vf-options button').nth(i));
  await click($('.vf-match-result button'));
  const task=practice(3);
  await task.waitFor();
  const fields=task.locator('input'),x=fields.nth(0),y=fields.nth(1),size=fields.nth(2);
  const submit=task.locator('.nc-submit');
  const status=task.locator('.step-help-note [role=status]');
  const refs=['#transfer .book-prose','#transfer input','#transfer .vf-entry + .vf-entry','#transfer .nc-submit'];
  const fillAll=async(a,b,c)=>{await x.fill(a);await y.fill(b);await size.fill(c)};
  assert.equal(await fields.count(),3);
  assert.equal(await task.locator('svg[role=img],.vi-bank,.vi-builder,.c3-choice,.nc-solution').count(),0);
  assert.match(await task.innerText(),/在紙上自行列式/);
  assert.doesNotMatch(await task.innerText(),/有什麼關係|兩向量相等|設 D|x − 2|向左 8/);
  assert.ok(await submit.isDisabled());
  const beforeLast=await progress();
  await fillAll('-','-6','100');
  await keepPosition(submit,refs);
  assert.match(await status.innerText(),/是否完整/);
  await x.fill('-8');
  await keepPosition(submit,refs);
  assert.match(await status.innerText(),/填的是位移/);
  assert.equal(await progress(),beforeLast);
  await exploreHelp('#transfer','independent');
  await keepPosition(task.getByRole('button',{name:'看提示'}),refs);
  assert.match(await status.innerText(),/向量 CD 和向量 AB 有什麼關係/);
  await keepPosition(task.getByRole('button',{name:'看示範'}),refs);
  assert.match(await status.innerText(),/設 D/);
  await keepPosition(task.getByRole('button',{name:'下一步'}),refs);
  assert.match(await status.innerText(),/−7 − 1/);
  assert.equal(await task.locator('.nc-solution').count(),0);
  if(width===1360){
    await click(task.locator('.nc-reveal'));
    assert.match(await task.innerText(),/直接用位移/);
    assert.equal(await progress(),beforeLast);
    assert.equal(await $('.vi-summary').count(),0);
    assert.equal(await x.inputValue(),'-8');
    await keepPosition(button('收起解法'),refs);
    assert.equal(await task.locator('.nc-solution').count(),0);
    await keepPosition(button('看完整解法'),refs);
  }
  await x.fill('−6');await keepPosition(submit,refs);
  assert.match(await status.innerText(),/橫坐標正確/);
  assert.equal(await task.locator('input[readonly]').count(),1);
  const partialCredit=await progress();
  if(width===1360||width===320){
    await page.reload();
    await task.waitFor();
    assert.equal(await x.inputValue(),'−6');
    assert.equal(await y.inputValue(),'-6');
    assert.equal(await size.inputValue(),'100');
    assert.equal(await progress(),partialCredit);
    assert.equal(await task.locator('.nc-solution').count(),width===1360?1:0);
    await preview();
    assert.equal(await y.inputValue(),'-6');
  }
  await y.fill('−７');
  await keepPosition(submit,refs);
  assert.match(await status.innerText(),/長度的平方/);
  assert.equal(await task.locator('input[readonly]').count(),2);
  assert.notEqual(await progress(),'100');
  for(const [input,pattern] of [['14',/路程/],['-10',/負數/],['√85',/原點/]]){
    await size.fill(input);await keepPosition(submit,refs);
    assert.match(await status.innerText(),pattern);
  }
  await size.fill(width===1360?'√100':'10');
  await keepPosition(size,refs,()=>size.press('Enter'));
  assert.equal(await task.locator('input[readonly]').count(),3);
  assert.equal(await progress(),'100');
  await formulas();
  await choose('看平移示範');
  assert.equal(await $('.vf-overlay-demo').count(),1);
  assert.equal(await $('.vi-practice .vn-listen,.vn-dock').count(),0);
  await inspect('finished');
  await page.reload();
  await $('#transfer').waitFor();
  assert.equal(await progress(),'100');
  await $('.vi-summary').waitFor();
  if(width===1360){
    await page.evaluate(()=>{
      const key='visual-aids-book-v1:vector-combinations-a-1';
      const saved=JSON.parse(localStorage.getItem(key));
      localStorage.setItem(key,JSON.stringify({...saved,version:4,
        transferWork:{values:['-1','3','5'],correct:[true,true,true]}}));
    });
    await page.reload();
    await $('#transfer').waitFor();
    assert.equal(await progress(),'100');
    assert.deepEqual(await fields.evaluateAll(els=>els.map(el=>el.value)),['','','']);
    assert.equal(await $('.vf-review').count(),0);
    assert.match(await $('.vf-length-pq .vf-note').textContent(),/13/);
  }
  await click($('[title="重新閱讀本課"]'));
  assert.equal(await progress(),'0');
  assert.equal(await $('article figure').count(),1);
  if(width>768){
    for(const finished of [false,true]){
      await page.evaluate(f=>localStorage.setItem('visual-aids-book-v1:vector-combinations-a-1',
        JSON.stringify({observed:true,attempts:[1,0,0],finished:f})),finished);
      await page.reload();
      await $('#transfer').waitFor();
      assert.equal((await progress())==='100',finished);
      assert.equal(await $('[data-practice] .vi-builder').count(),1);
    }
    await page.evaluate(()=>localStorage.setItem('visual-aids-book-v1:vector-combinations-a-1',
      JSON.stringify({version:1,building:true,built:true,d:[4,1],compared:true,rows:[[1,-2],[5,1]],
        checked:[true,true],identified:true,count:3,finished:true})));
    await page.reload();
    await $('#transfer').waitFor();
    assert.equal(await progress(),'100');
    assert.equal(await $('[data-practice] .vi-builder').count(),1);
    await click($('[title="重新閱讀本課"]'));
  }
  await choose('目錄');
  await $('.book-index a[aria-current][href="#/book/vector-combinations-a/1"]').waitFor();
}
