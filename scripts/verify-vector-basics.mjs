import assert from 'node:assert/strict';

// These checks run with mouse or touch in a fresh browser, and never require
// narration or an earlier correct response to open a later exercise.
export async function verifyVectorBasics({page,click,progress,inspect}){
  const $=s=>page.locator(s);
  await page.evaluate(()=>document.fonts.ready);
  await inspect('manuscript');
  assert.equal(await $('.vb > section').count(),13);
  assert.equal(await $('.vb .worked-example').count(),2);
  assert.equal(await $('.vb-study input').count(),9);
  assert.equal(await $('.vb-study figure,.vb-study .vn-listen,.vn-dock').count(),0);
  assert.equal(await $('.vn-listen').count(),8);
  assert.equal(await $('.vb .illustration-replay').count(),7);
  assert.equal(await $('.vb [data-glossary]').count(),15);
  assert.equal(await $('.vn-root audio').getAttribute('src'),null);
  const help=$('#transfer .step-help');
  const top=()=>$('#review').evaluate(el=>el.offsetTop);
  const before=await top();
  for(const index of [0,1,0]){
    await click(help.locator('button').nth(index));
    assert.equal(await top(),before);
  }
  const fill=async(id,values)=>{
    const section=$('#'+id);
    for(const [i,value] of values.entries()){
      const field=section.locator('input').nth(i);
      if(!await field.isEditable())continue;
      await field.fill(String(value));
    }
    await click(section.locator('.nc-submit'));
  };
  await fill('transfer',[2,-5]);
  assert.match(await $('#transfer [role=status]').innerText(),/位移/);
  assert.equal(await progress(),'0');
  await fill('transfer',[3,-1]);
  assert.ok(Number(await progress())>0);
  assert.equal(await $('#transfer .nc-solution').count(),0);
  await click($('#transfer .nc-reveal'));
  await $('#transfer .nc-solution').waitFor();
  const gap=()=>page.evaluate(()=>document.querySelector('#special').offsetTop-document.querySelector('#practice-1').offsetTop);
  const start=await gap();
  await fill('practice-1',[5,-12]);
  assert.equal(await $('#practice-1 input[readonly]').count(),2);
  assert.equal(await $('#practice-1 input[aria-invalid=true]').count(),0);
  assert.match(await $('#practice-1 [role=status]').innerText(),/填好的部分都正確/);
  await fill('practice-1',[5,-12,17]);
  assert.match(await $('#practice-1 [role=status]').innerText(),/路程/);
  const tips=$('#practice-1 .step-help');
  for(const button of [0,1,1,1]){
    await click(tips.locator('button').nth(button));
    assert.equal(await gap(),start);
  }
  assert.equal(await tips.locator('.nc-reveal').count(),1);
  assert.equal(await $('#practice-1 .nc-solution').count(),0);
  await fill('practice-1',[5,-12,17,5,-12]);
  assert.match(await $('#practice-1 [role=status]').innerText(),/路程/);
  assert.equal(await $('#practice-1 input[readonly]').count(),4);
  const saved=await progress();
  await page.reload();
  await $('.vb').waitFor();
  assert.equal(await progress(),saved);
  assert.equal(await $('#practice-1 input').nth(2).inputValue(),'17');
  await fill('practice-1',[5,-12,13,5,-12]);
  assert.equal(await gap(),start);
  assert.equal(await $('#practice-1 .nc-solution').count(),0);
  await fill('practice-2',[1,6]);
  assert.match(await $('#practice-2 [role=status]').innerText(),/終點/);
  await fill('practice-2',[7,-2]);
  assert.equal(await progress(),'100');
  assert.equal(await $('.vb-study [data-state=done]').count(),3);
  await page.locator('#review details').evaluateAll(list=>list.forEach(el=>el.open=true));
  await inspect('solutions');
}
