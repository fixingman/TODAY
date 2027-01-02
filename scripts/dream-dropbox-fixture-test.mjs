// Isolated fictional Dropbox API contract check. No real dreams, model calls or backup access.
// Dry run: node scripts/dream-dropbox-fixture-test.mjs --dry-run
// Live run: supply TODAY_DREAM_DROPBOX_TOKEN privately, then pass --run.
import {randomUUID} from 'node:crypto';

const folder = '/TODAY dream fixture ' + randomUUID();
const file = folder + '/dream.md';
if (process.argv.includes('--dry-run')) {
 console.log(JSON.stringify({folderPattern:'/TODAY dream fixture <uuid>',fictional:true,modelCalls:0,cleanup:'the newly created fixture folder only',network:false},null,2));
 process.exit(0);
}
if (!process.argv.includes('--run')) { console.error('Use --dry-run to inspect or --run to perform the isolated fixture test.'); process.exit(2); }
const token = process.env.TODAY_DREAM_DROPBOX_TOKEN;
if (!token) { console.error('No TODAY_DREAM_DROPBOX_TOKEN is available; no network calls were made.'); process.exit(2); }
const current = '---\nid: "dream_fixture"\n---\n\n## Retelling\n\nA fictional blue bridge.\n\n## Reading\n\nA fictional reading.\n';
const edited = current.replace('blue bridge', 'green bridge').replace('A fictional reading.', '');
let created = false, creationStarted = false, cleaned = false, failure = '';
let interrupted = false;
const operation = new AbortController();
const stop = () => { interrupted = true; operation.abort(); };
process.once('SIGINT', stop); process.once('SIGTERM', stop);
const requestSignal = cleanup => cleanup ? AbortSignal.timeout(20000) : AbortSignal.any([operation.signal, AbortSignal.timeout(20000)]);
const auth = {Authorization:'Bearer ' + token};
async function rpc(endpoint, body, cleanup = false) {
 const response = await fetch('https://api.dropboxapi.com/2/files/' + endpoint,{method:'POST',headers:{...auth,'Content-Type':'application/json'},body:JSON.stringify(body),signal:requestSignal(cleanup)});
 let result = null; try { result = await response.json(); } catch (_) {}
 return {ok:response.ok,status:response.status,result};
}
async function content(endpoint, args, body) {
 const headers = {...auth,'Dropbox-API-Arg':JSON.stringify(args)};
 if (endpoint === 'upload') headers['Content-Type'] = 'application/octet-stream';
 const response = await fetch('https://content.dropboxapi.com/2/files/' + endpoint,{method:'POST',headers,signal:requestSignal(false),...(body === undefined ? {} : {body})});
 let rev = null;
 if (endpoint === 'download') {
  try { rev = JSON.parse(response.headers.get('Dropbox-API-Result') || '{}').rev || null; } catch (_) {}
  return {ok:response.ok,status:response.status,rev,text:await response.text()};
 }
 let result = null; try { result = await response.json(); } catch (_) {}
 return {ok:response.ok,status:response.status,rev:result?.rev || null};
}
const requireOk = (condition, message) => { if (!condition) throw Error(message); };
try {
 creationStarted = true;
 const made = await rpc('create_folder_v2',{path:folder,autorename:false});
 if (!made.ok) { failure = `Folder creation could not be confirmed (HTTP ${made.status}). If it exists, inspect this exact path: ${folder}`; }
 else {
  created = true;
  const first = await content('upload',{path:file,mode:'add',autorename:false,strict_conflict:true,mute:true},current);
  requireOk(first.ok && /^[0-9a-f]{9,}$/i.test(first.rev || ''), 'Initial fixture upload was not confirmed.');
  const initialRead = await content('download',{path:file});
  requireOk(initialRead.ok && initialRead.rev === first.rev && initialRead.text === current, 'Initial fixture read did not match.');
  const update = await content('upload',{path:file,mode:{'.tag':'update',update:first.rev},autorename:false,strict_conflict:true,mute:true},edited);
  requireOk(update.ok && update.rev && update.rev !== first.rev, 'Revision-checked edit was not confirmed.');
  const stale = await content('upload',{path:file,mode:{'.tag':'update',update:first.rev},autorename:false,strict_conflict:true,mute:true},current);
  requireOk(stale.status === 409, 'A stale revision was not rejected.');
  const finalRead = await content('download',{path:file});
  requireOk(finalRead.ok && finalRead.rev === update.rev && finalRead.text === edited, 'Stale write changed the fixture.');
  const versions = await rpc('list_revisions',{path:file,limit:10});
  requireOk(versions.ok && versions.result?.is_deleted === false && Array.isArray(versions.result.entries) && versions.result.entries.some(x=>x.rev===first.rev), 'The first fixture revision was not listed.');
  const old = await content('download',{path:'rev:' + first.rev});
  requireOk(old.ok && old.text === current, 'The earlier fictional version could not be read.');
  console.log('PASS: fictional create, conditional edit, stale-write rejection, version listing and earlier-version read. Model calls: 0.');
 }
} catch (_) { failure = failure || (!created && creationStarted
  ? `Folder creation could not be confirmed. If it exists, inspect this exact path: ${folder}`
  : interrupted ? 'The isolated fixture test was stopped.' : 'The isolated fixture test failed or a network response was lost.'); }
finally {
 if (created) {
  try { const result = await rpc('delete_v2',{path:folder},true); cleaned = result.ok; } catch (_) {}
  if (cleaned) console.log('Removed the test folder and its fictional file.');
  else failure += ` Cleanup was not confirmed; inspect this exact test path: ${folder}`;
 }
}
if (failure) { console.error(failure); process.exitCode = 1; }
