// Exercises the isolated live-check script with an in-process fictional Dropbox, never the network.
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const script = path.join(root,'scripts/dream-dropbox-fixture-test.mjs');
const preload = `
process.argv=[process.execPath,${JSON.stringify(script)},'--run'];
process.env.TODAY_DREAM_DROPBOX_TOKEN='fixture-only-token';
let folder='', removed=false, unexpected=false, calls=0, contents='', rev='', history=new Map();
const json=(value,status=200)=>new Response(JSON.stringify(value),{status,headers:{'content-type':'application/json'}});
globalThis.fetch=async(url,opts)=>{
 calls++; const u=String(url);
 if(!u.startsWith('https://api.dropboxapi.com/2/files/')&&!u.startsWith('https://content.dropboxapi.com/2/files/')) {unexpected=true;throw Error('unexpected endpoint');}
 if(opts.headers.Authorization!=='Bearer fixture-only-token') throw Error('unexpected authorization');
 if(u.endsWith('/create_folder_v2')) {
  const body=JSON.parse(opts.body); folder=body.path;
  if(!/^\\/TODAY dream fixture [0-9a-f-]+$/.test(folder)||body.autorename!==false) {unexpected=true;throw Error('unsafe fixture path');}
  if(process.env.DREAM_MOCK_CASE==='uncertain-create') throw Error('simulated lost create response');
  return json({metadata:{name:'fixture'}});
 }
 if(u.endsWith('/delete_v2')) {
  const body=JSON.parse(opts.body); if(body.path!==folder){unexpected=true;throw Error('unsafe deletion');}
  removed=true;return json({metadata:{name:'fixture'}});
 }
 if(u.endsWith('/list_revisions')) {
  const body=JSON.parse(opts.body);if(body.path!==folder+'/dream.md'||body.limit!==10){unexpected=true;throw Error('unsafe history');}
  if(process.env.DREAM_MOCK_CASE==='interrupted') { process.emit('SIGINT'); throw Error('simulated interruption'); }
  if(process.env.DREAM_MOCK_CASE==='history-failure') return json({error:'fictional failure'},500);
  return json({is_deleted:false,entries:[...history.keys()].map(rev=>({rev}))});
 }
 const arg=JSON.parse(opts.headers['Dropbox-API-Arg']);
 if(u.endsWith('/upload')) {
  if(arg.path!==folder+'/dream.md'){unexpected=true;throw Error('unsafe upload');}
  if(typeof arg.mode==='object'&&arg.mode.update!==rev)return json({error:'conflict'},409);
  if(arg.mode==='add'&&rev)return json({error:'exists'},409);
  contents=opts.body; rev=rev?'bbbbbbbbb':'aaaaaaaaa';history.set(rev,contents);return json({rev});
 }
 if(u.endsWith('/download')) {
  const requested=arg.path.startsWith('rev:')?history.get(arg.path.slice(4)):(arg.path===folder+'/dream.md'?contents:undefined);
  if(requested===undefined){unexpected=true;return json({error:'not found'},409);}
  const returnedRev=arg.path.startsWith('rev:')?arg.path.slice(4):rev;
  return new Response(requested,{status:200,headers:{'Dropbox-API-Result':JSON.stringify({rev:returnedRev})}});
 }
 unexpected=true;throw Error('unexpected operation');
};
await import(${JSON.stringify(pathToFileURL(script).href)});
console.log('MOCK_SUMMARY ' + JSON.stringify({removed,unexpected,calls}));
`;
for(const [mode,expectedExit,expectCleanup] of [['success',0,true],['history-failure',1,true],['interrupted',1,true],['uncertain-create',1,false]]) {
 const run=spawnSync(process.execPath,['--input-type=module','-e',preload],{cwd:root,encoding:'utf8',env:{...process.env,DREAM_MOCK_CASE:mode}});
 assert.equal(run.status,expectedExit,run.stderr);
 assert.ok(!run.stdout.includes('fixture-only-token')&&!run.stderr.includes('fixture-only-token'));
 const match=run.stdout.match(/MOCK_SUMMARY (.+)/);assert.ok(match,run.stderr);
 const summary=JSON.parse(match[1]);assert.equal(summary.unexpected,false);assert.equal(summary.removed,expectCleanup);
 if(mode==='uncertain-create')assert.match(run.stderr,/inspect this exact path/);
}
const dry=spawnSync(process.execPath,[script,'--dry-run'],{cwd:root,encoding:'utf8'});
assert.equal(dry.status,0);assert.equal(JSON.parse(dry.stdout).network,false);
console.log('Dropbox fixture check: isolated paths, cleanup, uncertain creation and failure handling verified without network.');
