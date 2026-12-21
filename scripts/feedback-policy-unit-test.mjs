import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import {createHash,randomBytes} from 'node:crypto';
const require = createRequire(import.meta.url);
const p = require('../assets/feedback-policy.js');
for(const text of ['', 'abc', 'calm — İstanbul', 'x'.repeat(55),'x'.repeat(56),'x'.repeat(64),'x'.repeat(10000),
  ...Array.from({length:100},(_,i)=>randomBytes(i*3).toString('base64'))]){
  assert.equal(p.fingerprint(text),createHash('sha256').update(text).digest('hex'),'Source digests match platform SHA-256');
}
const today = '2026-10-24', now = today+'T10:00:00.000Z';
const line = (date,text,reaction='missed',extra={}) => ({date,text,reaction,surface:'morning nudge',...extra});
const ledger = [line('2026-10-23','new miss'),line('2026-10-22','second miss'),line('2026-10-21','third miss'),
  line('2026-10-23','new success','landed',{reactionReason:'PRIVATE_CANARY'}),line('2026-10-10','boundary success','landed'),
  line('2026-10-09','old success','landed'),line(today,'today success','landed'),line('2026-10-25','future miss'),
  line('2026-02-30','invalid date'),line('2026-10-23','pool miss','missed',{kind:'return-finished'}),
  line('2026-10-23','Sunday miss','missed',{surface:'Sunday reflection'}),line('2026-10-23','unvoted',null)];
assert.deepEqual(p.taskReadingFeedback(ledger,today),{landed:['new success','boundary success'],missed:['new miss','second miss']});
assert.ok(!p.feedbackText(p.taskReadingFeedback(ledger,today)).includes('PRIVATE_CANARY'));
assert.deepEqual(p.taskReadingFeedback([],today),{landed:[],missed:[]});
assert.deepEqual(p.taskReadingFeedback(ledger,'bad'),{landed:[],missed:[]});
assert.equal(p.taskReadingFeedback([line('2026-10-23','x'.repeat(300),'landed')],today).landed[0].length,200);
assert.equal(p.taskReadingFeedback([line('2026-03-08','spring')],'2026-03-09').missed.length,1);
assert.equal(p.taskReadingFeedback([line('2026-11-01','fall')],'2026-11-02').missed.length,1);
const revised = structuredClone(ledger); revised[0].reaction=null;
assert.deepEqual(p.taskReadingFeedback(revised,today).missed,['second miss','third miss']);
const missed = (text, reason, date='2026-10-23') => line(date,text,'missed',{reactionReason:reason});
const falseLine = missed('The courier is already waiting.', 'not_true');
const visible = missed('The shelf brackets are on the list.', 'already_knew');
const late = missed('There is something to reflect on this week.', 'wrong_moment');
const landed = line('2026-10-22','You have a plan and a backup.','landed');
const learning = p.morningLearning([falseLine, visible, landed],today);
assert.ok(learning.guidance.includes('directly supported') && learning.guidance.includes('visible task titles'));
assert.ok(learning.guidance.includes('earlier lines that landed'));
assert.ok(learning.repeatsMiss('THE COURIER IS ALREADY WAITING!'));
assert.ok(!learning.repeatsMiss('The courier confirmed a pickup today.'));
assert.deepEqual(p.taskReadingFeedback([falseLine, visible, landed],today).missed,[visible.text]);
assert.ok(!/not_true|already_knew|courier|shelf brackets/.test(learning.guidance));
assert.ok(p.morningLearning([late],today).guidance.includes('relevant this morning'));
assert.ok(p.morningLearning([missed('A general remark.','not_useful')],today).guidance.includes('choice or commitment'));
assert.equal(p.morningLearning([falseLine], '2026-11-07').guidance,'');
assert.equal(p.morningLearning([{...falseLine,reaction:'landed'}],today).repeatsMiss(falseLine.text),false);
const c = {kind:'feeling-vs-revive',feeling:'calm',more_context:'when you brought a task back from Past',
  less_context:'when you finished tasks without bringing one back',more_dates:['2026-10-20','2026-10-19','2026-10-18','2026-10-17'],
  less_dates:['2026-10-16','2026-10-15','2026-10-14','2026-10-13']};
const versions = Object.fromEntries([...c.more_dates,...c.less_dates].map(d=>[d,p.fingerprint('observed-'+d)]));
const r = await p.makeReading(c,versions,'A fictional sentence.','generation',now);
assert.match(r.id,/^[a-f0-9]{64}$/);
assert.equal((await p.makeReading(c,versions,r.text,'generation',today+'T11:00:00.000Z')).id,r.id);
assert.notEqual((await p.makeReading(c,versions,'Changed sentence.','generation',now)).id,r.id);
const options = {today,generation:'generation',versions};
const miss = {...r,reaction:'missed',reactedAt:today+'T10:01:00.000Z'};
const clear = {...r,reaction:null,reactedAt:today+'T10:02:00.000Z'};
assert.ok(p.suppressed(c,[miss]));
assert.ok(!p.suppressed(c,[miss,clear]));
// BUG: one new evening on each side used to bring a "not really" comparison straight back.
{
  const voted = {...miss, votedThrough:'2026-10-20'};
  const grow = (n, m) => ({...c, more_dates:[...c.more_dates, ...Array.from({length:n},(_,i)=>`2026-10-${21+i}`)],
    less_dates:[...c.less_dates, ...Array.from({length:m},(_,i)=>`2026-10-${25+i}`)]});
  assert.ok(p.suppressed(grow(1,1),[voted],'2026-10-27'), 'one new evening each side is not enough');
  assert.ok(p.suppressed(grow(3,4),[voted],'2026-10-29'), 'three on one side is not enough');
  assert.ok(!p.suppressed(grow(4,4),[voted],'2026-10-29'), 'four new evenings each side lets it return');
  assert.ok(!p.suppressed(grow(1,1),[voted],'2026-11-08'), 'after 14 days, any new evening each side lets it return');
  assert.ok(p.suppressed(c,[voted],'2026-11-30'), 'after 14 days with nothing new it stays quiet');
  const second = {...voted, id:'b'.repeat(64), reactedAt:'2026-11-01T10:00:00.000Z', votedThrough:'2026-10-31'};
  assert.ok(p.suppressed(grow(4,4),[voted,second],'2026-11-20'), 'two "not really" votes retire the comparison');
  assert.ok(!p.suppressed(grow(4,4),[voted,{...second,reaction:'landed'}],'2026-11-20'), 'a later "landed" lifts the hold');
}
assert.deepEqual(p.mergeRecords([miss],[clear],options),p.mergeRecords([clear],[miss],options));
assert.equal(p.mergeRecords([miss],[clear],options)[0].reaction,null);
assert.equal(p.mergeRecords([miss],[{...clear,reactedAt:miss.reactedAt}],options)[0].reaction,null);
assert.equal(p.mergeRecords([miss],[r],options)[0].reaction,'missed');
assert.deepEqual(p.mergeRecords([miss],[miss],options),[miss]);
assert.equal(p.canonicalReading(c,versions,[miss]).id,r.id);
assert.equal(p.canonicalReading(c,{...versions,'2026-10-20':'changed'},[miss]),null);
assert.equal(p.mergeRecords([miss],[],{...options,generation:'new-consent'}).length,0);
assert.equal(p.mergeRecords([miss],[],{...options,clearedAt:today+'T10:03:00.000Z'}).length,0);
assert.equal(p.mergeRecords([miss],[],{...options,versions:{...versions,'2026-10-20':'edited'}}).length,0);
// Partial startup evidence is unknown, not withdrawal. All other fences stay live.
const pending = { ...options, versions:{}, sourcesReady:false };
assert.deepEqual(p.mergeRecords([miss],[],pending),[miss]);
assert.equal(p.mergeRecords([miss],[clear],pending)[0].reaction,null);
assert.equal(p.mergeRecords([miss],[],{...pending,generation:'new-consent'}).length,0);
assert.equal(p.mergeRecords([miss],[],{...pending,clearedAt:today+'T10:03:00.000Z'}).length,0);
assert.equal(p.mergeRecords([miss],[],{...pending,sourcesReady:true}).length,0,'Ready missing sources mean actual withdrawal');
// Only proven task-outcome changes may retain a vote; legacy/partial feeling
// fingerprints cannot establish that the sensitive reflection is unchanged.
const feelingVersions = Object.fromEntries(Object.keys(versions).map(date=>[date,p.fingerprint('calm')]));
const tracked = await p.makeReading(c,versions,r.text,'generation',now,false,feelingVersions);
const trackedMiss = {...tracked,reaction:miss.reaction,reactedAt:miss.reactedAt};
const outcomeEdit = {...options,feelingVersions,versions:{...versions,'2026-10-20':p.fingerprint('new outcome')}};
const outcomeExpired = p.mergeRecords([trackedMiss],[],outcomeEdit);
assert.equal(outcomeExpired.length,1);
assert.equal(outcomeExpired[0].expired,true);
assert.ok(p.suppressed(c,outcomeExpired),'An outcome-only edit preserves the withholding decision');
assert.ok(!('text' in outcomeExpired[0]) && !('support' in outcomeExpired[0]) && !('feelingVersions' in outcomeExpired[0]));
assert.deepEqual(p.mergeRecords([trackedMiss],outcomeExpired,outcomeEdit),p.mergeRecords(outcomeExpired,[trackedMiss],outcomeEdit));
assert.equal(p.mergeRecords([tracked],[],outcomeEdit).length,0,'Unvoted readings cannot survive changed evidence');
assert.equal(p.mergeRecords([trackedMiss],[],{...outcomeEdit,feelingVersions:{...feelingVersions,'2026-10-20':p.fingerprint('sad')}}).length,0,'Feeling edits withdraw voted readings');
assert.equal(p.mergeRecords([trackedMiss],[],{...outcomeEdit,feelingVersions:{}}).length,0,'A withdrawn reflection removes its vote');
assert.equal(p.mergeRecords([trackedMiss],[],{...outcomeEdit,feelingVersions:undefined}).length,0,'Older callers cannot prove an outcome-only edit');
assert.equal(p.mergeRecords([miss],[],outcomeEdit).length,0,'Legacy records retain the original edit/withdrawal fence');
assert.equal(p.mergeRecords([{...trackedMiss,feelingVersions:{}}],[],{...outcomeEdit,feelingVersions:{}}).length,0,'Missing fingerprints cannot prove unchanged feelings');
assert.deepEqual(p.mergeRecords([trackedMiss],[],{...outcomeEdit,feelingVersions:{},sourcesReady:false}),[trackedMiss],'Partial startup evidence still preserves the complete record');
// Wording feedback is explicit, independent of insight votes, and bounded by its reading.
const formal={...r,wordingReaction:'formal',wordingAt:today+'T10:04:00.000Z'};
const wordingClear={...r,wordingReaction:null,wordingAt:today+'T10:05:00.000Z'};
assert.match(p.wordingGuidance([formal]),/too formal/);
assert.equal(p.wordingGuidance([miss]),'','A whole-reading miss supplies no wording cause');
assert.equal(p.wordingGuidance([formal,wordingClear]),'');
assert.match(p.wordingGuidance([formal,{...wordingClear,id:'different-reading'}]),/too formal/,'Clearing one reading does not erase a separate active concern');
assert.equal(p.mergeRecords([formal],[{...miss,reactedAt:today+'T10:06:00.000Z'}],options)[0].wordingReaction,'formal','Old-client ordinary votes do not clear wording');
assert.equal(p.mergeRecords([wordingClear],[formal],options)[0].wordingReaction,null);
assert.equal(p.mergeRecords([wordingClear],[{...formal,wordingAt:wordingClear.wordingAt}],options)[0].wordingReaction,null);
assert.deepEqual(p.mergeRecords([wordingClear],[formal],options),p.mergeRecords([formal],[wordingClear],options));
assert.equal(p.mergeRecords([formal],[],{...options,versions:{},sourcesReady:false})[0].wordingReaction,'formal');
assert.equal(p.mergeRecords([formal],[],{...options,versions:{}}).length,0);
assert.equal(p.mergeRecords([{...formal,wordingReaction:'PRIVATE_FREE_TEXT'}],[],options)[0].wordingReaction,undefined);
const sameDay = {...c,more_dates:[...c.more_dates,'2026-10-20'],less_dates:c.less_dates};
assert.ok(p.suppressed(sameDay,[miss]),'Recounting/editing an old evening is not new support');
assert.ok(p.suppressed({...c,more_dates:[...c.more_dates,'2026-10-21']},[miss]));
assert.ok(!p.suppressed({...c,more_dates:[...c.more_dates,'2026-10-21'],less_dates:[...c.less_dates,'2026-10-22']},[miss]));
assert.ok(!p.suppressed({...c,feeling:'present'},[miss]));
// Natural source expiry strips the sentence and every per-evening source value,
// while bounded user feedback still prevents a date-only resurrection.
const later = '2026-11-12';
const retainedVersions = Object.fromEntries(Object.entries(versions).filter(([d])=>d>='2026-10-14'));
const expired = p.mergeRecords([miss],[],{...options,today:later,versions:retainedVersions});
assert.equal(expired.length,1); assert.ok(expired[0].expired);
assert.equal(p.wordingGuidance(p.mergeRecords([{...formal,...miss}],[],{...options,today:later,versions:retainedVersions})), '');
assert.ok(!('text' in expired[0])&&!('support' in expired[0]));
assert.ok(p.suppressed(c,expired));
assert.equal(p.mergeRecords(expired,[miss],{...options,today:later,versions:retainedVersions})[0].expired,true);
assert.equal(p.mergeRecords(expired,[],{...options,today:'2026-11-24',versions:{}}).length,0);
assert.ok(p.mergeRecords([miss],[],{...options,today:later,versions:{},sourcesReady:false})[0].expired,'Natural expiry still strips source prose before readiness');
assert.equal(p.mergeRecords([miss],[],{...pending,today:'2026-11-24'}).length,0);
assert.ok(!JSON.stringify(expired).includes('observed-'));
assert.equal(p.mergeRecords([{...miss,id:'bad'}],[],options).length,0);
console.log('Feedback policy: bounded same-surface examples, date boundaries, revision/clear, identity, merge convergence, new support, consent/deletion and source expiry passed.');
