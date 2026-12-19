import assert from 'node:assert/strict';

export async function verifyProducts({page,code,click,progress,inspect,width}){
  const $=s=>page.locator(s);
  const n=Number(code.at(-1));
  const choose=name=>click(page.getByRole('button',{name,exact:true}).first());
  const group=id=>$('[data-question="'+id+'"]');
  const pick=(id,i)=>click(group(id).locator('.c3-choice').nth(i));
  const confirm=id=>click(group(id).locator('.c3-next'));
  const wrong=async(id,act,re)=>{
    const before=await progress();
    await act();
    const hint=group(id).locator('.vi-feedback');
    await hint.waitFor();
    assert.match(await hint.innerText(),re);
    assert.equal(await progress(),before);
  };
  const right=async(id,act)=>{
    const before=await progress();
    await act();await group(id).locator('.c3-solution').waitFor();
    assert.ok(Number(await progress())>Number(before),id+' must advance');
  };
  const enter=async(id,value)=>{
    const field=group(id).locator('math-field');
    await click(field);
    if(width<=768){
      const key=k=>click($('.book-math-keys').getByRole('button',{name:k,exact:true}).first());
      await key('清空');
      for(const c of value)await key(c==='-'?'−':c);
      await key('確認');
    }else{
      await page.waitForFunction(f=>document.activeElement===f,await field.elementHandle());
      await page.keyboard.press('Control+a');
      await page.keyboard.type(value,{delay:50});
      await page.keyboard.press('Enter');
    }
  };
  const read=async()=>{
    await $('.dp .vi-marker').first().evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
    await $('.dp-question').first().waitFor();
  };
  const slide=$('figure .dp-touch');
  await inspect('initial');
  await choose('老師全展');
  await $('.vi-summary').waitFor();
  assert.equal(await $('[data-practice]').count(),2);
  assert.equal(await $('article figure').count(),n===1?5:1);
  if(n===1){
    assert.equal(await $('.pm-weight').getAttribute('data-beat'),'complete');
    assert.equal(await $('.pm-swap').getAttribute('data-beat'),'compare');
    // Measurements have capped ends, no separate vector arrowheads.
    assert.equal(await $('.pm-weight .pm-measure path').count(),1);
    assert.equal(await $('.pm-swap .pm-measure path').count(),2);
    assert.equal(await $('.pm-product').count(),2);
    assert.equal(await $('.pm-work[open]').count(),1);
    for(const [label,deg,joules] of [['水平拉',0,12],['鉛直拉',90,0],['斜向上拉',60,6]]){
      await choose(label);
      await page.waitForFunction(a=>document.querySelector('.pm-work svg[role=img]').getAttribute('aria-label').includes('夾角 '+a+' 度'),deg);
      const work=await $('.pm-work .katex-display .katex-html').last().textContent();
      assert.equal(work.replace(/\s/g,''),'='+joules+'J');
    }
  }
  if(n===4)await click($('.dp-detail summary'));
  await inspect('teacher');
  await choose('全課已展開');
  assert.equal(await progress(),'0');
  if(n===1){
    const advance=async selector=>{
      if(!await $(selector).count())await $('.pm .vi-marker').first().evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
      await $(selector).waitFor();
    };
    const turn=$('.pm-start figcaption button');
    const foot=()=>$('.pm-start svg circle[cx]').getAttribute('cx');
    const x0=await foot();
    await click(turn);
    await page.waitForFunction(()=>Math.abs(Number(document.querySelector('.pm-start svg circle[cx]').getAttribute('cx'))-44*Math.sqrt(20))<.001);
    assert.notEqual(x0,await foot());
    assert.match(await $('.pm-start svg[role=img]').getAttribute('aria-label'),/斜線/);
    await click(turn);
    await page.waitForFunction(x=>document.querySelector('.pm-start svg circle[cx]').getAttribute('cx')===x,x0);
    await advance('.pm-sign');
    await slide.scrollIntoViewIfNeeded();
    if(await page.evaluate(()=>matchMedia('(prefers-reduced-motion:no-preference)').matches)){
      const diagram=$('.pm-sign figure');
      await diagram.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
      await $('.pm-sign figure[data-beat=position]').waitFor();
      await click(diagram.getByRole('button',{name:'暫停'}));
      assert.equal(await diagram.locator('.pm-triad [data-link=route]').isVisible(),false);
      assert.match(await diagram.locator('.pm-shadow').getAttribute('transform'),/180 211/);
      await click(diagram.getByRole('button',{name:'看完整圖解'}));
      assert.equal(await diagram.locator('.pm-triad [data-link=route]').isVisible(),true);
    }
    // Aim at B on the semicircle, independently of the scale below it.
    const [start,end]=await slide.evaluate(svg=>[60,120].map(a=>{
      const t=a*Math.PI/180;
      const pt=new DOMPoint(180+144*Math.cos(t),176-144*Math.sin(t)).matrixTransform(svg.getScreenCTM());
      return [pt.x,pt.y];
    }));
    await page.mouse.move(...start);
    await page.mouse.down();
    await page.mouse.move(...end,{steps:8});
    await page.mouse.up();
    assert.ok(Math.abs(Number(await slide.getAttribute('aria-valuenow'))-120)<=1);
    const angle=async value=>{
      await choose(value+'°');
      await page.waitForFunction(a=>document.querySelector('.pm-sign .dp-touch').getAttribute('aria-valuetext').startsWith(a+' 度'),value);
    };
    await angle(120);
    assert.match(await $('.dp-readout').innerText(),/？[\s\S]*？/);
    assert.equal(await slide.getAttribute('aria-valuetext'),'120 度，H 在 O 的左方');
    assert.equal(await slide.locator('.pm-measure').count(),0);
    assert.equal(await $('.pm-vector-cell').count(),0);
    assert.equal(await slide.getByText('60°',{exact:true}).count(),0);
    assert.equal(await slide.getByText('120°',{exact:true}).count(),1);
    assert.equal(await slide.locator('.pm-ruler').getByText('−3',{exact:true}).count(),0);
    const markerX=()=>slide.locator('.pm-coordinate').getAttribute('cx');
    assert.equal(await markerX(),'108');
    assert.equal(await slide.locator('.pm-foot circle').getAttribute('cx'),await markerX());
    await angle(60);
    assert.equal(await markerX(),'252');
    await angle(90);
    assert.equal(await markerX(),'180');
    await angle(120);
    assert.equal(await $('.pm-calc,.pm-swap').count(),0);
    const signs=$('.pm-check select');
    await signs.first().selectOption('3');
    await page.reload();await signs.first().waitFor();
    assert.equal(await signs.first().inputValue(),'3');
    assert.equal(await signs.last().inputValue(),'99');
    assert.equal(await markerX(),'108');
    assert.match(await $('.dp-readout').innerText(),/？[\s\S]*？/);
    await signs.last().selectOption('3');
    assert.match(await $('.pm-check .vi-feedback').innerText(),/正向/);
    await angle(60);
    assert.equal(await $('.pm-check .vi-feedback').count(),0);
    await angle(120);
    await signs.last().selectOption('-3');
    assert.match(await $('.pm-check .vi-feedback').innerText(),/距離/);
    assert.equal(await progress(),'0');
    await signs.first().selectOption('-3');
    const checkOffset=()=>$('.pm-check').evaluate(el=>el.getBoundingClientRect().top+scrollY);
    const initialOffset=await checkOffset();
    await signs.last().selectOption('3');
    await $('.pm-check .c3-solution').waitFor();
    assert.deepEqual((await $('.pm-vector-cell .katex-html').allTextContents()).map(s=>s.replace(/\s/g,'')),['(3,0)','(0,0)','(−3,0)']);
    if(width<=768)assert.ok(Math.abs(await checkOffset()-initialOffset)<2,'check table moved');
    if(await page.evaluate(()=>matchMedia('(prefers-reduced-motion:no-preference)').matches)){
      await $('.pm-check').evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
      await $('.pm-check[data-beat="90"]').waitFor();
      assert.equal(await markerX(),'180');
      await $('.pm-check[data-beat=complete]').waitFor();
    }
    assert.match(await $('.pm-triad [data-link=y]').innerText(),/−3/);
    assert.match(await $('.pm-triad [data-link=route]').innerText(),/\|p\|\s*＝\s*3/);
    assert.match(await $('.pm-triad [data-link=shadow]').innerText(),/正射影[\s\S]*向左/);
    assert.match(await slide.getAttribute('aria-valuetext'),/正射影向左，投影量 −3，投影長 3/);
    assert.equal(await $('.pm-sign figcaption [data-link=foot]').count(),1);
    assert.equal(await $('.pm-pocket').isVisible(),width<920);
    assert.doesNotMatch(await $('.dp-readout').innerText(),/內積/);
    assert.equal(await slide.locator('.pm-ruler').getByText('−3',{exact:true}).count(),1);
    assert.equal(await slide.getByText('60°',{exact:true}).count(),0);
    await click($('.pm-sign [data-link=acute]'));
    await slide.getByText('60°',{exact:true}).waitFor();
    await inspect('compare angles');
    await angle(90);
    assert.match(await slide.getAttribute('aria-valuetext'),/重合，正射影是零向量，投影量 0，投影長 0/);
    assert.equal(await slide.getByText('60°',{exact:true}).count(),0);
    for(const val of [0,180]){await angle(val);await inspect('collinear '+val);}
    await slide.press('Home');
    await page.waitForFunction(()=>document.querySelector('.pm-sign .dp-touch').getAttribute('aria-valuenow')==='0');
    assert.equal(await markerX(),'324');
    await angle(120);
    await advance('.pm-weight');
    const first=$('.pm-weight'),fig=$('.pm-swap');
    const phase=(panel,name)=>$(panel+'[data-beat="'+name+'"]').waitFor();
    const center=el=>el.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
    const math=async sel=>(await $(sel+' .katex-html').allTextContents()).join('').replace(/\s/g,'');
    const animate=await page.evaluate(()=>matchMedia('(prefers-reduced-motion: no-preference)').matches);
    const footH=()=>first.locator('.pm-foot circle').getAttribute('cx');
    if(animate){
      await center(first);
      await phase('.pm-weight','unit');
      await click(first.getByRole('button',{name:'暫停'}));
      const h=await footH();
      assert.equal(await $('.pm-definition,.pm-swap').count(),0);
      assert.equal(await math('.pm-factor'),'1×');
      assert.match(await math('.pm-constant'),/6cos120∘/);
      assert.match(await math('.pm-constant'),/p=6cos120∘=−3/);
      assert.equal(await math('.pm-result'),'=−3');
      await click(first.getByRole('button',{name:'繼續播放'}));
      await phase('.pm-weight','addTwo');
      assert.equal(await first.locator('.pm-unit').count(),2);
      assert.equal(await math('.pm-addition'),'(−3)+(−3)=−6');
      assert.equal(await math('.pm-factor'),'');
      await phase('.pm-weight','double');
      assert.equal(await footH(),h);
      assert.match(await math('.pm-building'),/2×.*−3.*=−6/);
      await phase('.pm-weight','addFour');
      assert.equal(await first.locator('.pm-unit').count(),4);
      assert.equal(await math('.pm-addition'),'(−6)+(−6)=−12');
      await phase('.pm-weight','complete');
      assert.equal(await footH(),h);
      await fig.waitFor();
      assert.equal(await fig.getAttribute('data-beat'),'alongA');
      assert.equal(await fig.getAttribute('data-paused'),'true');
      await center(fig);
      await phase('.pm-swap','alongA');
      assert.equal(await $('.pm-val').count(),1);
      assert.match(await math('.pm-row:first-child'),/4×\(−3\)=−12/);
    }
    await phase('.pm-swap','judge');
    assert.equal(await $('.pm-val,.pm-product').count(),2);
    assert.equal(await $('.pm-reason,.pm-definition,.pm-axis').count(),0);
    assert.doesNotMatch(await fig.locator('svg').first().getAttribute('aria-label'),/負數|−2|投影量為負/);
    const beforeSign=await progress();
    await choose('正數');
    assert.match(await fig.locator('.vi-feedback').innerText(),/綠箭頭/);
    assert.equal(await progress(),beforeSign);
    await page.reload();await phase('.pm-swap','judge');
    assert.equal(await $('.pm-judge [aria-pressed=true]').innerText(),'正數');
    await angle(90);
    assert.equal(await fig.locator('.vi-feedback').count(),0);
    await choose('負數');
    assert.match(await fig.locator('.vi-feedback').innerText(),/重合/);
    await angle(120);
    assert.equal(await fig.locator('.vi-feedback').count(),0);
    await choose('0');
    assert.match(await fig.locator('.vi-feedback').innerText(),/重合/);
    await center(fig);
    await choose('負數');
    if(animate){
      await phase('.pm-swap','alongB');
      await click(fig.getByRole('button',{name:'暫停'}));
      assert.equal(await $('.pm-val').count(),2);
      assert.equal(await $('.pm-swap .pm-switch').count(),0);
      assert.equal(await $('.pm-product').count(),1);
      assert.equal(await $('.pm-definition').count(),0);
      await click(fig.getByRole('button',{name:'繼續播放'}));
      await phase('.pm-swap','baseB');
      assert.match(await math('.pm-row:last-child'),/6×\(−2\)$/);
      await phase('.pm-swap','compare');
      assert.equal(await fig.getAttribute('data-base'),'OB');
      await click(fig.getByRole('button',{name:'重播'}));
      await phase('.pm-swap','alongA');
      assert.equal(await $('.pm-product').count(),1);
      await click(fig.getByRole('button',{name:'看完整算式'}));
    }
    await phase('.pm-swap','compare');
    assert.match(await math('.pm-times'),/4×\(−3\)=−12/);
    assert.equal(await math('.pm-addition'),'p+p+p+p=4p');
    assert.match(await fig.locator('.pm-narration').innerText(),/逆著綠箭頭/);
    assert.equal(await $('.pm-product').count(),2);
    assert.equal(await $('.pm-work[open]').count(),0);
    await click($('.pm-row').first());
    const row='.pm-row[aria-pressed=true]';
    const definition='.pm-example';
    const points=()=>fig.locator('svg > g[transform]').evaluateAll(gs=>gs.map(g=>g.getAttribute('transform')));
    const given=await points();
    assert.equal(given.length,2);
    assert.match(await math('.pm-calc'),/120∘=−3/);
    assert.match(await math(row),/4×\(−3\)=−12/);
    assert.match(await math(definition),/OA⋅OB=.*OA/);
    await choose('交換投影方向');
    assert.equal(await fig.getAttribute('data-base'),'OB');
    assert.deepEqual(await points(),given);
    assert.match(await math(definition),/OB⋅OA=.*OB/);
    assert.match(await fig.locator(':scope > svg[role="img"]').getAttribute('aria-label'),/A 投影到直線 OB/);
    assert.match(await math(row),/6×\(−2\)=−12/);
    assert.match(await $(row).getAttribute('aria-label'),/投影量 −2，乘積 −12/);
    assert.match(await math('.pm-row[aria-pressed=false]'),/4×\(−3\)=−12/);
    await choose('OA 方向');
    assert.equal(await fig.getAttribute('data-base'),'OA');
    assert.match(await math(definition),/OA⋅OB=.*OA/);
    await choose('OB 方向');
    assert.equal(await fig.getAttribute('data-base'),'OB');
    await inspect('reverse 120');
    await page.reload();await fig.waitFor();
    assert.equal(await fig.getAttribute('data-base'),'OB');
    assert.match(await math(row),/6×\(−2\)=−12/);
    assert.match(await $(row).getAttribute('aria-label'),/投影量 −2，乘積 −12/);
    await choose('改看基準長 2');
    await $('.pm-building[data-moving=false] .pm-result .katex').waitFor();
    await page.waitForFunction(()=>document.querySelector('.pm-scale [aria-current=true] .katex-html').textContent.replace(/\s/g,'').endsWith('=2'));
    assert.match(await math('.pm-building'),/2×.*−3.*=−6/);
    assert.match(await math('.pm-scale'),/OA.*=2/);
    assert.match(await math(row),/6×\(−1\)=−6/);
    assert.match(await math('.pm-calc'),/120∘=−3/);
    await click($('.pm-row').first());
    assert.match(await math(row),/2×\(−3\)=−6/);
    await choose('還原藍箭頭的長度');
    await $('.pm-building[data-moving=false] .pm-result .katex').waitFor();
    await angle(90);
    assert.match(await math('.pm-building'),/4×0=0/);
    assert.match(await math(row),/4×0=0/);
    await choose('交換投影方向');
    assert.match(await math(row),/6×0=0/);
    await inspect('zero foot');
    await angle(60);
    assert.match(await math(row),/6×2=12/);
    await choose('交換投影方向');
    assert.match(await math(row),/4×3=12/);
    await advance('[data-question="compose"]');
    const fields=$('.pm-inputs select');
    const compose=async (base,term)=>{
      await fields.first().selectOption(String(base));
      await fields.last().selectOption(String(term));
      await confirm('compose');
    };
    await wrong('compose',()=>compose(8,0),/另一個方向/);
    assert.match(await math('.pm-preview'),/=−20/);
    await page.reload();await fields.first().waitFor();
    assert.equal(await fields.first().inputValue(),'8');
    assert.equal(await fields.last().inputValue(),'0');
    await wrong('compose',()=>compose(5,1),/120°/);
    await right('compose',()=>compose(5,2));
    assert.match(await math('.pm-preview'),/−4.*−20/);
    await wrong('inverse',()=>enter('inverse','3'),/符號/);
    await right('inverse',()=>enter('inverse',width<=768?'-3':'-18/6'));
    await pick('base',0);await wrong('base',()=>confirm('base'),/正方向/);
    await pick('base',1);await wrong('base',()=>confirm('base'),/長度/);
    await pick('base',1);await pick('base',2);await right('base',()=>confirm('base'));
  }
  if(n===2){
    await choose('坐標差');
    if(width===768)await page.waitForTimeout(5100);
    assert.equal(await $('figure').getAttribute('data-step'),'1');
    await choose('比較兩式');
    for(const [name,state] of [['消去共同項','true'],['還原共同項','false']]){
      await choose(name);
      assert.equal(await $('.dp-board').getAttribute('data-cancel'),state);
      await inspect(name);
    }
    await read();
    await pick('pairs',1);await wrong('pairs',()=>confirm('pairs'),/不同方向/);
    assert.match((await $('.dp-draft .katex-html').innerText()).replace(/\s/g,''),/2×1/);
    await pick('pairs',1);await pick('pairs',0);await pick('pairs',3);
    await right('pairs',()=>confirm('pairs'));
    await wrong('normal',()=>enter('normal','6'),/正負/);
    await right('normal',()=>enter('normal','-6'));
    await wrong('angle',()=>pick('angle',0),/符號/);await right('angle',()=>pick('angle',1));
    await wrong('line',()=>pick('line',0),/反向/);await right('line',()=>pick('line',2));
    await choose('反轉第二支箭頭');
    await $('svg[aria-label*="反向後，向量夾角 45"]').waitFor();
    await choose('還原第二支箭頭');
    await $('svg[aria-label*="原來兩向量夾角 135"]').waitFor();
  }
  if(n===3){
    await choose('核對垂足');
    await $('.vi-feedback').waitFor();
    assert.match(await $('.vi-feedback').innerText(),/鉛直/);
    await $('.dp-turn-angle').waitFor();
    assert.equal(await $('.dp-units').count(),0);
    assert.equal(await progress(),'0');
    await slide.press('ArrowRight');
    await page.reload();await slide.waitFor();
    assert.equal(await slide.getAttribute('aria-valuenow'),'2');
    assert.equal(await $('.dp-right-angle').count(),0);
    await choose('核對垂足');await $('.dp-pair .dp-after').waitFor();
    await $('.dp-right-angle').waitFor();
    assert.ok(Number(await progress())>0);
    assert.match(await $('.dp-join').innerText(),/平行分量[\s\S]*垂直分量/);
    const reach=async sel=>{
      if(!await $(sel).count())await $('.dp .vi-marker').first().evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
      await $(sel).waitFor();
    };
    await reach('.dp-units');
    const unit=i=>click($('.dp-units button').nth(i));
    assert.equal(await $('.dp-units button').count(),2);
    const ruler=$('.dp-ruler');
    const motion=await page.evaluate(()=>matchMedia('(prefers-reduced-motion:no-preference)').matches);
    if(motion){
      await ruler.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
      await $('.dp-ruler[data-beat=two]').waitFor();
      await click(ruler.getByRole('button',{name:'暫停'}));
      assert.match(await $('.dp-factor-eq').innerText(),/2/);
      await click(ruler.getByRole('button',{name:'看完整比較'}));
    }
    await unit(0);
    const measures=async()=>$('.dp-projections .katex-html').allTextContents();
    const original=await measures();
    assert.equal(original.length,2);
    assert.match(await $('.dp-split figure > svg[role="img"]').getAttribute('aria-label'),/平行分量.*垂直分量/);
    await unit(1);
    assert.deepEqual(await measures(),original);
    assert.match(await $('.dp-factor').innerText(),/走一次/);
    assert.equal(await $('.dp-length-pair button').last().getAttribute('aria-pressed'),'true');
    await click($('.dp-length-pair button').first());
    assert.equal(await $('.dp-units button').first().getAttribute('aria-pressed'),'true');
    assert.deepEqual(await measures(),original);
    const before=await progress();
    assert.equal(await $('.dp-before-after svg[role=img]').last().getByText('H',{exact:true}).count(),0);
    await choose('兩者都改變');
    assert.match(await $('.dp-reverse .vi-feedback').innerText(),/垂足/);
    assert.equal(await $('.dp-derive').count(),0);
    assert.equal(await progress(),before);
    await page.reload();
    await $('.dp-reverse .vi-feedback').waitFor();
    assert.equal(await $('.dp-units button').count(),2);
    await choose('只有投影量變號');
    await $('.dp-reverse .c3-solution').waitFor();
    assert.equal(await $('.dp-before-after svg[role=img]').last().getByText('H',{exact:true}).count(),1);
    assert.match(await $('.dp-description .katex-html').first().innerText(),/−1/);
    assert.equal(await $('.dp-units button').nth(2).getAttribute('aria-pressed'),'true');
    assert.deepEqual(await measures(),[original[0].replace('=','=−'),original[1]]);
    assert.match(await $('.dp-split .dp-readout .dp-blue .katex-html').textContent(),/2,\s*2/);
    assert.match(await $('.dp-factor').innerText(),/−2/);
    await reach('.dp-derive');
    await click($('.dp-derive summary'));
    assert.match(await $('.dp-algebra').innerText(),/分配律/);
    await reach('[data-question="factor"]');
    await wrong('factor',()=>enter('factor','-1'),/除以/);
    await wrong('factor',()=>enter('factor','-0.4472'),/投影量/);
    await wrong('factor',()=>enter('factor','0.4472'),/投影長/);
    await right('factor',()=>enter('factor',width<=768?'-0.2':'-1/5'));
    await wrong('split',()=>pick('split',2),/對調/);
    await right('split',()=>pick('split',1));
  }
  if(n===4){
    for(const name of ['鈍角','同向','反向','直角','零向量']){
      await choose(name);
      await $('.dp-range[data-moving=false]').waitFor();
      assert.ok((await $('.dp-current').innerText()).includes(name));
      const signedProjection={'鈍角':-3,'同向':5,'反向':-5,'直角':0,'零向量':0}[name];
      const spoken=await $('.dp-range > svg[role="img"]').getAttribute('aria-label');
      assert.ok(spoken.includes('投影量 '+String(signedProjection).replace('-','−')+'，投影長 '+Math.abs(signedProjection)));
      await inspect(name);
      assert.match(await $('.dp-note').innerText(),name==='零向量'?/不必/:name==='直角'||name==='鈍角'?/小於/:/15/);
    }
    await read();
    await pick('equal',2);await pick('equal',0);
    await wrong('equal',()=>confirm('equal'),/零倍數/);
    await page.reload();await group('equal').waitFor();
    assert.equal(await group('equal').locator('[aria-pressed=true]').count(),2);
    await pick('equal',3);await pick('equal',4);
    await wrong('equal',()=>confirm('equal'),/垂直/);
    await pick('equal',4);await right('equal',()=>confirm('equal'));
    await wrong('parallel',()=>enter('parallel','6'),/負兩倍/);
    await right('parallel',()=>enter('parallel','-6'));
    await wrong('sign',()=>pick('sign',1),/反向/);
    await right('sign',()=>pick('sign',2));
  }
  if(n===5){
    const height=async()=>Math.round((await $('.dp-readout').boundingBox()).height);
    const initialHeight=await height();
    await slide.press('ArrowLeft');
    assert.equal(await slide.getAttribute('aria-valuenow'),'5');
    assert.equal(await height(),initialHeight);
    await choose('同向');assert.match(await $('.dp-readout').innerText(),/1\.2, 1\.6.*10/s);
    assert.match(await slide.getAttribute('aria-valuetext'),/投影量 2，投影長 2，內積 10/);
    await choose('反向');assert.match(await $('.dp-readout').innerText(),/−10/);
    assert.match(await slide.getAttribute('aria-valuetext'),/投影量 −2，投影長 2，內積 −10/);
    await choose('垂直');assert.match(await $('.dp-readout').innerText(),/＝ 0/);
    assert.match(await slide.getAttribute('aria-valuetext'),/正射影 OH 是零向量，投影量 0，投影長 0，內積 0/);
    assert.equal(await height(),initialHeight);
    await read();
    await wrong('cap',()=>enter('cap','13'),/半徑/);
    await right('cap',()=>enter('cap','26'));
    const part=n=>click($('.dp-bank').getByRole('button',{name:n,exact:true}));
    const changeNum=async n=>{await click($('.dp-ratio button').first());await part(n);};
    await part('1');await part('13');
    await page.reload();await group('witness').waitFor();
    assert.equal(await $('.dp-ratio button').last().innerText(),'13');
    await wrong('witness',()=>confirm('witness'),/長度/);
    await changeNum('−2');
    await wrong('witness',()=>confirm('witness'),/反向/);
    await changeNum('2');
    await right('witness',()=>confirm('witness'));
    await wrong('region',()=>pick('region',1),/同向/);
    await right('region',()=>pick('region',0));
    assert.notEqual(await progress(),'100');
    const candidate=i=>click(group('actual').locator('.dp-options button').nth(i));
    const sign=i=>click(group('actual').locator('.dp-line button').nth(i));
    await candidate(3);await sign(2);
    assert.equal(await $('.dp-sample').last().innerText(),'−4');
    await wrong('actual',()=>confirm('actual'),/端點/);
    await candidate(0);await sign(1);
    await wrong('actual',()=>confirm('actual'),/分量/);
    await page.reload();await group('actual').waitFor();
    assert.equal(await group('actual').locator('[aria-pressed=true]').count(),2);
    assert.equal(await $('.dp-sample').last().innerText(),'−4');
    assert.equal(await $('.dp-sample').first().innerText(),'−3');
    await sign(2);await right('actual',()=>confirm('actual'));
  }
  await $('.vi-summary').waitFor();
  assert.equal(await progress(),'100');
  await inspect('completed');
  await page.reload();await $('.vi-summary').waitFor();
  assert.equal(await progress(),'100');
  const route=page.url();
  await click($('.dp nav .c3-next'));
  await page.waitForURL('**/#/book/'+['','dot-products-a/2','dot-products-a/projection','dot-products-a/3','dot-products-a/5','determinants-a/1'][n]);
  await $('article h1').filter({hasText:['','坐標表示與夾角','正射影向量與垂直分解','等號條件','柯西不等式的應用','交換兩條邊'][n]}).waitFor();
  await page.goto(route);await $('.vi-summary').waitFor();
  await click($('[title="重新閱讀本課"]'));
  assert.equal(await progress(),'0');
  assert.equal(await $('.vi-summary').count(),0);
  if(n===1){
    await page.evaluate(()=>{
      localStorage.setItem('visual-aids-book-v1:dot-products-a-1',JSON.stringify({
        format:'dot-v1',completed:['read','project','product','base'],values:{angle:120,length:4},picks:{},floor:0
      }));
    });
    await page.reload();await $('.vi-summary').waitFor();
    assert.equal(await progress(),'100');
    assert.equal(await slide.getAttribute('aria-valuenow'),'120');
    assert.equal(await $('.pm-inputs select').first().inputValue(),'0');
    assert.equal(await group('inverse').locator('.c3-solution').count(),0);
    assert.equal(await group('base').locator('.c3-solution').count(),1);
  }
  if(n===2||n===4){
    await page.evaluate(n=>{
      const id=n===4?'3':'2';
      localStorage.setItem('visual-aids-book-v1:dot-products-a-'+id,JSON.stringify({worked:1,finished:n===4}));
      localStorage.setItem('houct_book_lesson_progress_v1',JSON.stringify({['dot-products-a:'+id]:n===4?1:.53}));
    },n);
    await page.reload();await $('.dp').waitFor();
    if(n===4){
      await page.goto(route.replace(/\/3$/,'/4'));
      await $('article h1').filter({hasText:'等號條件'}).waitFor();
      await $('.vi-summary').waitFor();
      assert.equal(await progress(),'100');
      assert.equal(await $('.dp-question .c3-solution').count(),0);
    }else{
      assert.equal(await progress(),'53');
      await read();
      assert.equal(await $('.dp-question').count(),1);
      assert.equal(await $('.vi-summary').count(),0);
    }
  }
}
