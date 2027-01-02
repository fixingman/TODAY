// Fictional-only, opt-in comparison of the original dev pipeline and the local pipeline.
// A and B are randomized per dream. No personal data, model judge, or automatic retry.
import {readFile, mkdir, mkdtemp, writeFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {randomInt, createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import vm from 'node:vm';
import {FRESH_EXTRACTION_CASES} from './dream-extraction-fresh.mjs';
import {READING_CHALLENGE_CASES} from './dream-reading-challenge.mjs';
import {DREAM_FINAL_CASES} from './dream-final-cases.mjs';
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
// Fixed pre-DreamBank version: later changes to the checkout cannot change the baseline.
const baseline = 'fa2b250e9fb24a4d8903410caefe3f911e9ad1d8';
const developmentCases = [
 {id:'separate-colours',lang:'en',text:'A red scarf lay beside a blue chair. I saw a yellow key under the table.'},
 {id:'absent-water',lang:'en',text:'There was no water in the basin. A cracked cup sat on the floor.'},
 {id:'searched-station',lang:'en',text:'I searched for a station but saw no station. A bus passed me.'},
 {id:'absent-sister',lang:'en',text:'I was alone; my sister was not there. Her coat hung on a chair.'},
 {id:'pronoun',lang:'en',text:'She handed me a key near a blue door. I did not see her face.'},
 {id:'tr-colours',lang:'tr',text:'Mavi sandalye ve kırmızı kapı gördüm. Masada eski bir kitap vardı.'},
 {id:'tr-absence',lang:'tr',text:'Bahçede hiç kedi yoktu; mavi bir sandalyenin yanında duruyordum.'},
 {id:'tr-ambiguous',lang:'tr',text:'O kapıyı kapattı; kim olduğunu görmedim ve sonra sokakta yürüdüm.'},
];
const setArg=process.argv.find(arg=>arg.startsWith('--set='))?.slice(6)||'development';
if(!['development','fresh','challenge','final'].includes(setArg)){console.error('Use --set=development, --set=fresh --set=challenge or --set=final; no calls made.');process.exit(2);}
const cases=setArg==='fresh'?FRESH_EXTRACTION_CASES:setArg==='challenge'?READING_CHALLENGE_CASES:setArg==='final'?DREAM_FINAL_CASES:developmentCases;
const candidateArg=process.argv.find(arg=>arg.startsWith('--candidate-prompt='));
const baselineLocal=process.argv.includes('--baseline=local');
if (process.argv.includes('--dry-run')) {
 console.log(JSON.stringify({set:setArg,cases:cases.length,variants:2,maximumCalls:cases.length*2,baseline:baselineLocal?'local app':baseline,fictional:true,retries:0,candidatePrompt:candidateArg?'external file':'local app prompt'},null,2)); process.exit(0);
}
if (!process.argv.includes('--run')) {console.error('Use --dry-run or --run. No calls made.');process.exit(2);}
if (!process.env.ANTHROPIC_API_KEY) {console.error('No ANTHROPIC_API_KEY in this process. No calls made.');process.exit(2);}
function core(source) {
 const context={window:{}};context.window.window=context.window;
 context.window.Today={define:(name,api)=>{if(name==='dream-core')context.core=api;}};
 vm.runInNewContext(source,context);if(!context.core)throw Error('Dream core unavailable');return context.core;
}
const oldSource=await readFile(path.join(root,'scripts/fixtures/dream-extraction-baseline.txt'),'utf8');
if(createHash('sha256').update(oldSource).digest('hex')!=='3494ef699261ac9e2caed3c18816c88f0e85082cb39e253df0a07c317afada7b')throw Error('Baseline fixture changed; no calls made.');
const newSource=await readFile(path.join(root,'assets/dreambank.js'),'utf8');
const versions={baseline:core(baselineLocal?newSource:oldSource),candidate:core(newSource)};
if(candidateArg) versions.candidate.EXTRACT_SYSTEM=(await readFile(path.resolve(candidateArg.slice('--candidate-prompt='.length)),'utf8')).trim();
if(!versions.candidate.EXTRACT_SYSTEM)throw Error('Empty candidate prompt; no calls made.');
const {handler}=createRequire(import.meta.url)(path.join(root,'netlify/functions/ai-assist.js'));
const dir=await mkdtemp(path.join(await mkdir(path.join(root,'.context/dream-evaluation'),{recursive:true}).then(()=>path.join(root,'.context/dream-evaluation/')),'extraction-'));
const save=(name,data)=>writeFile(path.join(dir,name),JSON.stringify(data,null,2)+'\n',{mode:0o600});
console.log(`Fictional extraction trial files: ${dir}`);
await save('metadata.json',{set:setArg,baseline:baselineLocal?'local app':baseline,localDreambankSha256:createHash('sha256').update(newSource).digest('hex'),candidatePromptSha256:createHash('sha256').update(versions.candidate.EXTRACT_SYSTEM).digest('hex'),cases:cases.length,maximumCalls:cases.length*2});
const results=[], key=[], usage=[];let metrics=null;
const nativeFetch=globalThis.fetch;
globalThis.fetch=async (...args)=>{
 const started=performance.now();
 try { const response=await nativeFetch(...args);let u=null;
  try {const d=await response.clone().json(), x=d?.usage;const n=v=>Number.isSafeInteger(v)&&v>=0?v:null;
   if(x)u={inputTokens:n(x.input_tokens),outputTokens:n(x.output_tokens),cacheReadInputTokens:n(x.cache_read_input_tokens),cacheCreationInputTokens:n(x.cache_creation_input_tokens)};
  } catch(_) {}
  metrics={status:response.status,elapsedMs:Math.round(performance.now()-started),usage:u};return response;
 } catch (_) {metrics={status:null,elapsedMs:Math.round(performance.now()-started),usage:null};throw Error('Provider request failed');}
};
for(const item of cases){
 const order=randomInt(2)?['baseline','candidate']:['candidate','baseline'];const outputs=[];
 for(const [index,variant] of order.entries()){
  const selected=versions[variant], label=index?'B':'A';metrics=null;
  const response=await handler({httpMethod:'POST',body:JSON.stringify({provider:'claude',surface:'dream-extraction',systemPrompt:selected.EXTRACT_SYSTEM,messages:[{role:'user',content:item.text}]})});
  usage.push({id:item.id,label,handlerStatus:response.statusCode,provider:metrics});await save('usage.json',usage);
  if(response.statusCode!==200)throw Error(`Stopped at ${item.id}: handler HTTP ${response.statusCode}; no retry.`);
  const body=JSON.parse(response.body);let raw=Array.isArray(body.images)?body:null;
  if(!raw&&typeof body.content==='string'){const found=body.content.match(/\{[\s\S]*\}/);try{raw=found?JSON.parse(found[0]):null;}catch(_) {}}
  if(!raw||!Array.isArray(raw.images)||typeof raw.role!=='string')throw Error(`Stopped at ${item.id}: invalid extraction; no retry.`);
  const people=variant==='baseline'&&!baselineLocal?(Array.isArray(raw.people)?raw.people:[]).map(x=>String(x||'').trim().slice(0,60)).filter(Boolean).slice(0,6):selected.groundPeople(raw.people,item.text,item.lang);
  outputs.push({raw:{images:raw.images,people:Array.isArray(raw.people)?raw.people:[],role:raw.role},displayed:{images:selected.groundImages(raw.images,item.text,item.lang),people,role:variant==='baseline'&&!baselineLocal?String(raw.role||'').trim().slice(0,80):selected.groundRole(raw.role,item.text,item.lang)}});
 }
 results.push({id:item.id,lang:item.lang,dream:item.text,A:outputs[0],B:outputs[1]});key.push({id:item.id,A:order[0],B:order[1]});
 await save('blind-extractions.json',results);await save('answer-key.json',key);
}
console.log(`Completed ${usage.length} fictional extraction calls. Review blind-extractions.json before answer-key.json.`);
