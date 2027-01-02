// Exercise the live runner with a fictional provider; makes no network requests.
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {readFile, rm} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const root=path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const runner=path.join(root,'scripts/dream-extraction-trial.mjs');
const code=`
process.argv=[process.execPath,${JSON.stringify(runner)},'--run'];
if(process.env.DREAM_TEST_CANDIDATE){process.argv.push('--baseline=local','--set=fresh','--candidate-prompt='+process.env.DREAM_TEST_CANDIDATE);}
if(process.env.DREAM_TEST_CHALLENGE==='1')process.argv.push('--set=challenge');
process.env.ANTHROPIC_API_KEY='fixture-only-key';let calls=0;
globalThis.fetch=async (_url,opts)=>{
 const body=JSON.parse(opts.body);calls++;
 if(body.model!=='claude-sonnet-5-5'||body.max_tokens!==512||body.thinking.type!=='between_tools')throw Error('wrong routing');
 const fail=process.env.DREAM_TEST_FAIL==='1'&&calls===2;
 return new Response(JSON.stringify(fail?{error:{message:'fictional error'}}:{content:[{type:'text',text:JSON.stringify({images:['water'],people:[],role:'waits'})}],usage:{input_tokens:100,output_tokens:20}}),{status:fail?429:200,headers:{'content-type':'application/json'}});
};
await import(${JSON.stringify('file://'+runner)});
`;
for(const [fail,candidate,challenge] of [[false,false,false],[true,false,false],[false,true,false],[false,false,true]]){
 const run=spawnSync(process.execPath,['--input-type=module','-e',code],{cwd:root,encoding:'utf8',env:{...process.env,DREAM_TEST_FAIL:fail?'1':'0',DREAM_TEST_CANDIDATE:candidate?path.join(root,'scripts/dream-prompts/source-phrases-2026-12.txt'):'',DREAM_TEST_CHALLENGE:challenge?'1':'0'}});
 assert.equal(run.status,fail?1:0,run.stderr);
 assert.ok(!run.stdout.includes('fixture-only-key')&&!run.stderr.includes('fixture-only-key'));
 const match=run.stdout.match(/Fictional extraction trial files: (.+)/);assert.ok(match);
 const dir=match[1].trim();
 try {
  const usage=JSON.parse(await readFile(path.join(dir,'usage.json'),'utf8'));
  assert.equal(usage.length,fail?2:16);assert.equal(usage[0].provider.usage.inputTokens,100);
  if(challenge){const metadata=JSON.parse(await readFile(path.join(dir,'metadata.json'),'utf8'));assert.equal(metadata.set,'challenge');}
  if(candidate){const metadata=JSON.parse(await readFile(path.join(dir,'metadata.json'),'utf8'));assert.equal(metadata.baseline,'local app');assert.equal(metadata.set,'fresh');assert.match(metadata.candidatePromptSha256,/^[a-f0-9]{64}$/);}
  if(!fail){const rows=JSON.parse(await readFile(path.join(dir,'blind-extractions.json'),'utf8'));assert.equal(rows.length,8);assert.ok(rows.every(x=>x.A.raw&&x.B.displayed));}
 } finally {await rm(dir,{recursive:true,force:true});}
}
console.log('Extraction comparison: bounded fictional calls, routing, usage and failure handling verified.');
