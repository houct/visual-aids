// Check the catalog against the curriculum and stable lesson URLs.
import assert from 'node:assert/strict';
import { access } from 'node:fs/promises';
import { createServer } from 'vite';

const server = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
});

try {
  const load = file => server.ssrLoadModule('/src/' + file + '.ts');
  const { thirdVolumePlan } = await load('book/volume3/plan');
  const { shelf } = await load('data/bookshelf');
  const { BOOK_CHAPTERS } = await load('data/books');
  const { AIDS } = await load('data/aids');
  const { lessonProgressKey } = await load('utils/bookProgress');
  const codes = new Set();
  const slugs = new Set();
  const keys = new Set();
  const experiments = new Set();
  const reserve = (used, value) => {
    assert.ok(!used.has(value), 'Duplicate: '+value);
    used.add(value);
  };
  const reserveLesson = (slug, code, id) => {
    reserve(codes,code);
    reserve(keys,lessonProgressKey(slug,id));
  };
  for(const section of BOOK_CHAPTERS){
    reserve(slugs,section.slug);
    for(const lesson of section.lessons??[])reserveLesson(section.slug,lesson.code,lesson.id);
  }

  for(const [volumeId, track] of [['vol-3a','A'],['vol-3b','B']]){
    const volume = shelf.find(v=>v.id===volumeId);
    assert.equal(volume.grade,'11'+track);
    const plan = thirdVolumePlan[volumeId];
    assert.equal(volume.chapters.length,plan.length);
    let count=0;
    for(const [i,chapter] of volume.chapters.entries()){
      const expected=plan[i];
      assert.deepEqual(chapter.sections.map(s=>[s.slug,s.lessons.length]),expected,chapter.name);
      assert.equal(chapter.subUnits.length,expected.length);
      for(const [j,section] of chapter.sections.entries()){
        const code='Ⅲ'+track+'·'+(i+1)+'-'+(j+1);
        const unit=chapter.subUnits[j];
        assert.equal(section.code,code);
        assert.equal(section.grade,volume.grade);
        assert.equal(section.subUnit,unit.name);
        assert.equal(section.curriculumCode,unit.curriculumCode);
        for(const [n,l] of section.lessons.entries()){
          const routes={'vector-combinations-a':['1','2','scale','3'],'dot-products-a':['1','2','projection','3','5']};
          assert.equal(l.id,routes[section.slug]?.[n]??String(n+1));
          assert.equal(l.code,code+'.'+(n+1));
          assert.ok(l.title.trim() && l.summary.trim(),l.code);
          for(const aid of l.relatedAidSlugs){
            const item=AIDS.find(a=>a.slug===aid);
            assert.ok(item,aid);
            await access(new URL('../public/'+item.entryPath,import.meta.url));
            experiments.add(aid);
          }
          count++;
        }
      }
    }
    console.log('PASS',volumeId,plan.length,'chapters,',plan.flat().length,'sections,',count,'live lessons');
  }
  const unused = AIDS.filter(a=>['vol-3a','vol-3b'].includes(a.volume)&&!experiments.has(a.slug));
  console.log('PASS unique lesson codes, section slugs and progress keys;',experiments.size,'local aid entries');
  assert.deepEqual(unused.map(a=>a.slug),[]);
} finally {
  await server.close();
}
