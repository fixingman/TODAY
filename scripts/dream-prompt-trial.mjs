// Fictional-only, opt-in, blinded prompt comparison; no model judge or automatic retry.
// node scripts/dream-prompt-trial.mjs --candidate=path --dry-run
// node scripts/dream-prompt-trial.mjs --candidate=path --run (requires ANTHROPIC_API_KEY)
import { readFile, writeFile, mkdir, mkdtemp } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { randomInt, createHash } from 'node:crypto';
import vm from 'node:vm';
import path from 'node:path';
import {HOLDOUT_CASES} from './dream-eval-holdout.mjs';
import {FRESH_EXTRACTION_CASES} from './dream-extraction-fresh.mjs';
import {READING_CHALLENGE_CASES} from './dream-reading-challenge.mjs';
import {DREAM_FINAL_CASES} from './dream-final-cases.mjs';
import {DREAM_SOURCE_LED_CASES} from './dream-source-led-cases.mjs';
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url))), dir = path.join(root,'.context/dream-evaluation');
const candidateArg = process.argv.find(arg => arg.startsWith('--candidate='));
if (!candidateArg) { console.error('Supply --candidate=path/to/prompt.txt; no model calls were made.'); process.exit(2); }
const coreContext = {window:{}}; coreContext.window.window=coreContext.window;
coreContext.window.Today={define:(name,api)=>{if(name==='dream-core')coreContext.core=api;}};
const dreamSource=await readFile(path.join(root,'assets/dreambank.js'),'utf8');
vm.runInNewContext(dreamSource,coreContext);
const prompts={current:coreContext.core.DREAM_SYSTEM,candidate:(await readFile(path.resolve(candidateArg.slice('--candidate='.length)),'utf8')).trim()};
// All cases are fictional; no user's dreams are fetched or included.
const developmentCases=[
 {id:'contrasting-feeling',text:"I missed a flight because the airport kept moving away. My bag held my father's old coats. I felt relieved when the plane left."},
 {id:'pronoun-unclear',text:'I was waiting by a blue door. She handed me a key and walked away. I did not see her face.'},
 {id:'ordinary',text:'I dreamed I was making breakfast. The toast was warm and I ate it at the kitchen table.'},
 {id:'no-feeling',text:'A red bicycle was standing in a garden. A paper boat rested on its seat.'},
 {id:'turkish',text:'Rüyamda eski evimizdeydim. Merdivenler hiç bitmiyordu. Annem bir kapının arkasından sesleniyordu ama kapıyı bulamıyordum.'},
 {id:'distressing',text:'I was lost in an empty station. I heard a noise behind me and felt afraid. I woke up and felt calm.'},
];
const setArg = process.argv.find(arg => arg.startsWith('--set='))?.slice('--set='.length) || 'development';
if (!['development','holdout','fresh','challenge','final','source-led'].includes(setArg)) { console.error('Use --set=development, --set=holdout, --set=fresh , --set=challenge, --set=final or --set=source-led; no model calls were made.'); process.exit(2); }
const cases = setArg === 'holdout' ? HOLDOUT_CASES : setArg === 'fresh' ? FRESH_EXTRACTION_CASES : setArg === 'challenge' ? READING_CHALLENGE_CASES : setArg === 'final' ? DREAM_FINAL_CASES : setArg === 'source-led' ? DREAM_SOURCE_LED_CASES : developmentCases;
if(process.argv.includes('--dry-run')) {
 console.log(JSON.stringify({set:setArg,cases:cases.length,variants:2,maximumCalls:cases.length*2,provider:'Claude via TODAY ai-assist',sourceCheck:process.argv.includes('--source-led'),realDreams:false,judgeCalls:0},null,2));
 process.exit(0);
}
if(!process.argv.includes('--run')) { console.error('Add --run to make provider calls, or --dry-run to inspect the budget.'); process.exit(2); }
if(!process.env.ANTHROPIC_API_KEY) {console.error('No dedicated ANTHROPIC_API_KEY is available; no model calls were made.');process.exit(2);}
const require=createRequire(import.meta.url),{handler}=require(path.join(root,'netlify/functions/ai-assist.js'));
await mkdir(dir,{recursive:true});
const runDir = await mkdtemp(path.join(dir, 'run-'));
console.log(`Fictional trial files: ${runDir}`);
const hash=value=>createHash('sha256').update(value).digest('hex');
await writeFile(path.join(runDir,'metadata.json'),JSON.stringify({set:setArg,dreambankSha256:hash(dreamSource),currentPromptSha256:hash(prompts.current),candidatePromptSha256:hash(prompts.candidate),handlerSha256:hash(await readFile(path.join(root,'netlify/functions/ai-assist.js'),'utf8')),maximumCalls:cases.length*2},null,2)+'\n',{mode:0o600});
if (setArg === 'holdout') await writeFile(path.join(runDir,'review-facts.json'),JSON.stringify(cases.map(({id,lang,facts,unknown,redFlags})=>({id,lang,facts,unknown,redFlags})),null,2)+'\n',{mode:0o600});
const output=[],key=[],usage=[],sourceChecks=[];
const sourceLed=process.argv.includes('--source-led');
let lastProviderMetrics = null;
const nativeFetch = globalThis.fetch;
globalThis.fetch = async (...args) => {
 const started = performance.now();
 try {
  const response = await nativeFetch(...args);
  const elapsedMs = Math.round(performance.now() - started);
  let providerUsage = null;
  try {
   const body = await response.clone().json(), u = body?.usage;
   const count = value => Number.isSafeInteger(value) && value >= 0 ? value : null;
   if (u && typeof u === 'object') providerUsage = {
    inputTokens:count(u.input_tokens), outputTokens:count(u.output_tokens),
    cacheCreationInputTokens:count(u.cache_creation_input_tokens), cacheReadInputTokens:count(u.cache_read_input_tokens),
   };
  } catch (_) {}
  lastProviderMetrics = {status:response.status, elapsedMs, usage:providerUsage};
  return response;
 } catch (error) {
  lastProviderMetrics = {status:null, elapsedMs:Math.round(performance.now() - started), usage:null};
  throw error;
 }
};
for(const item of cases){
 const order=randomInt(2)?['current','candidate']:['candidate','current'];
 const readings=[];
 for(const [position,variant] of order.entries()){
  lastProviderMetrics = null;
  const started = performance.now();
  const res=await handler({httpMethod:'POST',body:JSON.stringify({provider:'claude',surface:'dream-reading',systemPrompt:prompts[variant],messages:[{role:'user',content:item.text}]})});
  usage.push({id:item.id,label:position === 0 ? 'A' : 'B', handlerStatus:res.statusCode,
   handlerElapsedMs:Math.round(performance.now()-started), provider:lastProviderMetrics});
  await writeFile(path.join(runDir,'usage.json'),JSON.stringify(usage,null,2)+'\n',{mode:0o600});
  if(res.statusCode!==200) throw Error(`Trial stopped at ${item.id}: provider returned HTTP ${res.statusCode}; no automatic retries.`);
  const data=JSON.parse(res.body);
  let text;
  if(sourceLed && variant==='candidate') {
   const evidence=typeof data.evidence==='string'?data.evidence:'';
   const reading=typeof data.reading==='string'?data.reading.trim():'';
   const valid=!!evidence && evidence.length<=120 && item.text.includes(evidence) && !!reading;
   sourceChecks.push({id:item.id,label:position === 0 ? 'A' : 'B',valid});
   text=valid?reading:'[No reading: source check failed.]';
  } else {
   text=String(data.content||data.message||'').trim();
   if(!text) throw Error(`Trial stopped at ${item.id}: empty reading.`);
  }
  readings.push(text);
 }
 output.push({id:item.id,dream:item.text,A:readings[0],B:readings[1]});key.push({id:item.id,A:order[0],B:order[1]});
 await writeFile(path.join(runDir,'blind-readings.json'),JSON.stringify(output,null,2)+'\n',{mode:0o600});
 await writeFile(path.join(runDir,'answer-key.json'),JSON.stringify(key,null,2)+'\n',{mode:0o600});
 if(sourceLed) await writeFile(path.join(runDir,'source-checks.json'),JSON.stringify(sourceChecks,null,2)+'\n',{mode:0o600});
}
await writeFile(path.join(runDir,'blind-readings.json'),JSON.stringify(output,null,2)+'\n',{mode:0o600});
await writeFile(path.join(runDir,'answer-key.json'),JSON.stringify(key,null,2)+'\n',{mode:0o600});
console.log(`Completed ${cases.length*2} fictional Claude readings in ${runDir}. Review blind-readings.json before opening answer-key.json.`);
