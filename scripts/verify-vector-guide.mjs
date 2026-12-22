import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const base=process.argv[2]??'http://127.0.0.1:5173';
const lesson=['--volume3','ⅢA·3-1.1'];
const suites=[
  ['vector-browsing'],['vector-narration'],
  ['chapter3',...lesson],['chapter3',...lesson,'--tablet'],['chapter3',...lesson,'--narrow'],
  ['vector-links'],['vector-reading'],['vector-opening'],['vector-motion'],
];
for(const [name,...args] of suites){
  const file=fileURLToPath(new URL('./verify-'+name+'.mjs',import.meta.url));
  console.log('Running',name,...args);
  const result=spawnSync(process.execPath,[file,base,...args],{stdio:'inherit'});
  if(result.error)throw result.error;
  if(result.status!==0)process.exit(result.status??1);
}
console.log('PASS ⅢA·3-1.1');
