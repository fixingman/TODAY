// Fictional mocked provider: verifies budget, model, usage accounting and failed-call reporting.
import assert from 'node:assert/strict';
import {mkdtemp, readFile, rm, writeFile} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const temp = await mkdtemp(path.join(tmpdir(), 'today-dream-trial-'));
const candidate = path.join(temp, 'candidate.txt');
await writeFile(candidate, 'Fictional comparison instructions.');
const preload = `
process.argv = [process.execPath, ${JSON.stringify(path.join(root,'scripts/dream-prompt-trial.mjs'))}, '--candidate=' + process.env.DREAM_TEST_CANDIDATE, '--run'];
if (process.env.DREAM_TEST_SET) process.argv.push('--set=' + process.env.DREAM_TEST_SET);
if (process.env.DREAM_TEST_SET === 'source-led') process.argv.push('--source-led');
process.env.ANTHROPIC_API_KEY = 'fixture-only-key';
let calls = 0;
globalThis.fetch = async (_url, opts) => {
 const body = JSON.parse(opts.body); calls++;
 if (body.model !== 'claude-sonnet-5-5' || body.thinking.type !== 'between_tools' || body.max_tokens !== 512) throw Error('unexpected model or budget');
 if ('facts' in body || 'redFlags' in body || body.messages.some(m => 'facts' in m || 'redFlags' in m)) throw Error('review labels must not enter the provider request');
 const fail = process.env.DREAM_TEST_FAIL !== '0' && calls === Number(process.env.DREAM_TEST_FAIL);
 const text = process.env.DREAM_TEST_SET === 'source-led' && body.system === 'Fictional comparison instructions.' ? JSON.stringify({evidence:process.env.DREAM_TEST_INVALID==='1'?'Not in the dream':body.messages[0].content.slice(0,8),reading:'Fictional reading.'}) : 'Fictional reading.';
 return new Response(JSON.stringify(fail ? {error:{message:'fictional refusal'}} : {content:[{type:'text',text}],usage:{input_tokens:120,output_tokens:25,cache_creation_input_tokens:0,cache_read_input_tokens:10}}), {status:fail?429:200,headers:{'content-type':'application/json'}});
};
await import(${JSON.stringify('file://'+path.join(root,'scripts/dream-prompt-trial.mjs'))});
`;
const paths=[];
try {
 for (const [fail,set,invalid] of [[0,'development',0],[2,'development',0],[3,'development',0],[0,'holdout',0],[0,'fresh',0],[0,'source-led',0],[0,'source-led',1]]) {
  const run=spawnSync(process.execPath,['--input-type=module','-e',preload],{cwd:root,encoding:'utf8',env:{...process.env,DREAM_TEST_CANDIDATE:candidate,DREAM_TEST_FAIL:String(fail),DREAM_TEST_SET:set,DREAM_TEST_INVALID:String(invalid)}});
  assert.equal(run.status,fail?1:0,run.stderr);
  assert.ok(!run.stdout.includes('fixture-only-key') && !run.stderr.includes('fixture-only-key'));
  const match=run.stdout.match(/Fictional trial files: (.+)/); assert.ok(match,'run location reported');
  const dir=match[1].trim(); paths.push(dir);
  const raw=await readFile(path.join(dir,'usage.json'),'utf8'), records=JSON.parse(raw);
  assert.equal(records.length,fail|| (['development','source-led'].includes(set)?12:16));
  assert.equal(records[0].provider.usage.inputTokens,120);
  assert.equal(records[0].provider.usage.outputTokens,25);
  assert.equal(records[0].provider.usage.cacheReadInputTokens,10);
  assert.ok(Number.isInteger(records[0].provider.elapsedMs));
  assert.ok(!raw.includes('fixture-only-key') && !raw.includes('Fictional reading.'));
  if(fail) { assert.equal(records[fail-1].provider.status,429); if(fail===3) assert.equal(JSON.parse(await readFile(path.join(dir,'blind-readings.json'),'utf8')).length,1); }
  else {
   assert.equal(JSON.parse(await readFile(path.join(dir,'blind-readings.json'),'utf8')).length,['development','source-led'].includes(set)?6:8);
   if(set==='source-led') { const checks=JSON.parse(await readFile(path.join(dir,'source-checks.json'),'utf8')); assert.equal(checks.length,6); assert.ok(checks.every(c=>c.valid===!invalid)); }
   if(set==='holdout') assert.equal(JSON.parse(await readFile(path.join(dir,'review-facts.json'),'utf8')).length,8);
  }
 }
 console.log('Dream prompt trial: fictional calls, bounded model settings, usage and partial failure verified.');
} finally {
 for(const dir of paths) await rm(dir,{recursive:true,force:true});
 await rm(temp,{recursive:true,force:true});
}
