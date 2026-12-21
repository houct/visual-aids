import assert from 'node:assert/strict';
import { createServer } from 'vite';

// Import the same authored steps as the app. No duplicate file or timing list.
export async function loadGuide(modulePath){
  const vite=await createServer({configFile:false,appType:'custom',
    server:{middlewareMode:true,watch:null,hmr:false},optimizeDeps:{noDiscovery:true}});
  try{return await vite.ssrLoadModule(modulePath)}
  finally{await vite.close()}
}

export async function auditGuide(page,{steps,sections,beats,audioRoot,silentBeats=[],insertedBeats=[],autoClose=false}){
  const clips=new Map(),heard=new Set();
  for(const [id,step] of Object.entries(steps)){
    assert.ok(step.anchor.scene&&step.label&&step.beat>=1&&step.beat<=beats,id);
    if(step.kind!=='speech'){
      assert.ok(step.instruction,id);
      continue;
    }
    const {at,lines,url,keyPoints}=step;
    assert.ok(url.startsWith(audioRoot)&&url.endsWith('.mp3'),id+' unexpected voice '+url);
    assert.ok(at.length&&at[0]===0&&at.every((v,i)=>Number.isFinite(v)&&(!i||v>at[i-1])),id+' timing');
    assert.equal(lines.length,at.length,id+' subtitles');
    assert.ok(lines.every(line=>line.trim()),id+' blank subtitle');
    if(keyPoints)assert.equal(keyPoints.length,at.length,id+' key points');
    clips.set(url,Math.max(clips.get(url)??0,at.at(-1)));
    heard.add(step.beat);
  }
  const expected=Array.from({length:beats},(_,i)=>i+1).filter(i=>!silentBeats.includes(i)).concat(insertedBeats).sort((a,b)=>a-b);
  assert.deepEqual([...heard].sort((a,b)=>a-b),expected,'unexpected or missing narration');
  assert.deepEqual(Object.values(steps).filter(s=>s.kind==='done').map(s=>s.beat),autoClose?[]:[beats]);
  assert.equal(sections[0].from,1);
  for(const [i,section] of sections.entries()){
    assert.ok(!i||sections[i-1].from<section.from,section.title);
    assert.ok(steps[section.start]?.kind==='speech',section.title);
  }
  // Chrome checks both the deployed path and the actual MP3 metadata.
  const errors=await page.evaluate(async files=>{
    const errors=[];
    async function check(){
      while(files.length){
        const [url,last]=files.shift();
        const a=new Audio();
        const duration=await new Promise(resolve=>{
          const end=value=>{clearTimeout(timer);a.onloadedmetadata=a.onerror=null;resolve(value)};
          const timer=setTimeout(()=>end(0),12000);
          a.onerror=()=>end(0);
          a.onloadedmetadata=()=>end(a.duration);
          a.preload='metadata';
          a.src=new URL(url.replace(/^\//,''),document.baseURI).href;
        });
        if(!Number.isFinite(duration)||duration<=last)errors.push({url,duration,last});
        a.removeAttribute('src');a.load();
      }
    }
    await Promise.all(Array.from({length:4},check));
    return errors;
  },[...clips]);
  assert.deepEqual(errors,[]);
  console.log('PASS',heard.size,'narrated beats,',sections.length,'sections,',clips.size,'distinct audio files and caption timings');
}
