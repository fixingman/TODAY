// Nudge evidence comes from app records. This policy has no storage or I/O.
(function(root) {
'use strict';

const DAY = 86400000;
const RECENT_MS = 3 * DAY;
const clean = text => typeof text === 'string' && !/[\r\n]/.test(text) && text.trim().length <= 180
  ? text.trim() : '';
const normalize = text => text.trim().toLowerCase().replace(/^the /,'').replace(/\s+/g,' ');
const recent = (at, now) => Number.isFinite(at) && at <= now && now-at <= RECENT_MS;

function decisionDetails(subject) {
  const aim = /^(.*?), aiming (to|for) ([^.!?]+)[.!]?$/i.exec(subject);
  const statement = aim ? aim[1] : subject.replace(/[.]$/,'');
  const choice = /^(?:pick|choose|decide) between (.+?) (?:and|or) ([^.!?]+)$/i.exec(statement);
  const comparison = /^compare (.+?) (?:with|against) ([^.!?]+)$/i.exec(statement);
  const match = choice || comparison;
  if (!match) return null;
  const [,left,right] = match;
  const options = [normalize(left),normalize(right)];
  if (choice) options.sort();
  const kind = choice ? 'choice' : 'comparison';
  const purpose = aim ? (aim[2].toLowerCase()==='to' ? 'to ' : '') + aim[3] : '';
  const line = purpose ? 'For '+left+' versus '+right+', your stated aim is '+purpose+'.'
    : choice ? 'Your list leaves a choice between '+left+' and '+right+'.'
      : 'Your list puts '+left+' and '+right+' up for comparison.';
  return {kind:purpose ? 'decision-aim' : kind,line,signal:[kind,options,normalize(purpose)]};
}

function typedCandidates({tasks=[], cards=[], now, today, freshCards, history=[], fingerprint}, accept = () => true) {
  if (typeof fingerprint !== 'function') return null;
  const candidates = [];
  const add = (kind, item, subject, facts, limits, signal) => {
    const key = fingerprint(JSON.stringify(['typed-nudge',kind,item.id,subject,signal]));
    const repeated = history.some(row => row?.surface === 'morning nudge'
      && row.date <= today && Date.parse(today)-Date.parse(row.date) <= 14*DAY
      && row.observationChoice?.key === key
      && row.observationChoice.reading === fingerprint(JSON.stringify([row.date,row.text,key])));
    const candidate = {kind,key,subject,facts,limits};
    if (!repeated && accept(candidate)) candidates.push(candidate);
  };
  for (const task of tasks) {
    const subject = clean(task.text);
    if (!subject || !task.id) continue;
    if (task.returnedFrom === 'soon' && recent(Date.parse(task.zoneChangedAt),now)) {
      add('return',task,subject,['The task was brought back from Soon onto the current list.'],
        'No claim about why it returned, how long it was away, or whether the person must do it now.',task.zoneChangedAt);
    }
    if (Number(task.focusSessions)>0 && recent(task.lastActive,now)) {
      add('focus',task,subject,['The person has previously recorded focus on this task.'],
        'The session count is cumulative. Do not date a session or infer progress, completion, ease, or remaining work.',Number(task.focusSessions));
    }
    const choice = /^(?:pick|choose|decide)\s+(.+?), aiming (?:to|for) ([^.!?]+)[.!]?$/i.exec(subject);
    if (choice && !decisionDetails(subject)) add('choice',task,choice[1],['Stated aim: '+choice[2]+'.'],
      'Recognize the stated criterion without advice, urgency, or a claim that the outcome already happened.',subject);

    const need = /^([\p{L}][\p{L}'-]*(?: [\p{L}][\p{L}'-]*)?) needs (.+?) to ([^.!?]+)[.!]?$/iu.exec(subject);
    if (!need) continue;
    const [,recipient,artifact] = need;
    const send = tasks.find(candidate => {
      if (candidate.id === task.id) return false;
      const match = /^send (.+?) to ([\p{L}][\p{L}'-]*(?: [\p{L}][\p{L}'-]*)?)[.!]?$/iu.exec(clean(candidate.text));
      return match && normalize(match[1])===normalize(artifact) && normalize(match[2])===normalize(recipient);
    });
    if (send) add('handoff',task,artifact,[subject],
      'Recognize the stated dependency. Sent status, arrival time, any waiting, gender, urgency, and any separate deadline are unknown.',
      [subject,send.id,send.text]);
  }
  if (freshCards) {
    for (const card of cards) {
      const subject = clean(card.text);
      const done = card.checklist?.done, total = card.checklist?.total;
      if (!subject || !card.id || !Number.isInteger(done) || !Number.isInteger(total) || done<=0 || done>=total) continue;
      add('checklist',card,subject,['Part of this card’s checklist is checked.'],
        // One mention per card per 14 days: ticking another box is not a new observation,
        // and a card that stays half done must not return every morning.
        'No claim about overall task progress, remaining effort, or which checklist item is left.',[]);
    }
  }
  const order = candidate => morningPriority[typedKind[candidate.kind]];
  candidates.sort((a,b)=>order(a)-order(b));
  return candidates;
}

function select(args, accept) {
  const [first,second] = typedCandidates(args, accept) ?? [];
  return first && morningPriority[typedKind[first.kind]] !== morningPriority[typedKind[second?.kind]] ? first : null;
}

function timingStatus(text, now) {
  const clocks = [...text.matchAll(/\b(?:by|before)\s+((?:[01]?\d|2[0-3]):[0-5]\d)\b/gi)];
  if (clocks.length !== 1) return '';
  if (/\b(?:maybe|might|could|if|unless|tentative|try|perhaps)\b|\?/i.test(text))
    return 'tentative time, no confirmed deadline';
  if (/\b(?:tomorrow|yesterday|tonight|next|last|monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b|\d{4}-\d{2}-\d{2}/i.test(text))
    return '';
  const [hour,minute] = clocks[0][1].split(':').map(Number);
  const local = new Date(now);
  local.setHours(hour,minute,0,0);
  if (local.getTime() > now) return '';
  return /\btoday\b/i.test(text) ? 'stated time for today has passed' : 'clock time has passed on this morning’s clock; task date unspecified';
}

const stopWords = new Set(['check','review','choose','send','draft','about','before','after','today','first','another','notes']);
const terms = text => new Set((text.toLowerCase().match(/[\p{L}]{4,}/gu) ?? [])
  .filter(word=>!stopWords.has(word)));
const shortSubject = text => {
  const subject = clean(text);
  return subject && subject.split(/\s+/).length<=12 ? subject : '';
};

const clashDays = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const clashDay = '(today|mon(?:day)?|tue(?:sday)?|wed(?:nesday)?|thu(?:rs(?:day)?)?|fri(?:day)?|sat(?:urday)?|sun(?:day)?)';
const clashClock = '(\\d{1,2}(?::[0-5]\\d)?(?:\\s*[ap]m)?)';
const clashQualifier = '(after|before|by|at)';
const clashDayFirst = new RegExp('^(.+?)\\s+(?:'+clashQualifier+'\\s+)?(?:on\\s+)?'+clashDay+'\\s+(?:'+clashQualifier+'\\s+)?'+clashClock+'\\.?$', 'i');
// The one clock and date reader shared by timing clashes and written deadlines.
// "10 PM", "10:30pm" and "22:00" are clocks; a bare "10" is not.
function readClock(clock) {
  const parsed = /^(\d{1,2})(?::([0-5]\d))?(?:\s*([ap])\.?m\.?)?$/i.exec(String(clock).trim());
  if (!parsed) return null;
  const [,hour,minute,period] = parsed;
  const h = Number(hour), m = Number(minute || 0);
  if (period ? h<1 || h>12 : !minute || h>23) return null;
  const hours = period ? h%12 + (period.toLowerCase()==='p' ? 12 : 0) : h;
  return {minute:hours*60+m, label:String(hours).padStart(2,'0')+':'+String(m).padStart(2,'0'),
    written:period ? String(h)+(minute?':'+minute:'')+' '+period.toUpperCase()+'M' : String(hour)+':'+minute};
}
const monthNames = ['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];
const weekdayNames = ['sunday','monday','tuesday','wednesday','thursday','friday','saturday'];
const month = '(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)';
const clockText = '\\d{1,2}(?::[0-5]\\d)?\\s*[ap]\\.?m\\.?|\\d{1,2}:[0-5]\\d';
const dayText = 'today|tonight|tomorrow|(?:mon|tues?|wed(?:nes)?|thu(?:rs)?|fri|sat(?:ur)?|sun)(?:day)?'+
  '|\\d{1,2}(?:st|nd|rd|th)?\\s+'+month+'|'+month+'\\s+\\d{1,2}(?:st|nd|rd|th)?';
const deadlinePhrase = new RegExp('\\b(?:by|before|until|due)(?:\\s+(?:on|at|by))?\\s+(?:(?<day1>'+dayText+')(?:,?\\s+(?:at\\s+)?(?<clock1>'+clockText+'))?'+
  '|(?<clock2>'+clockText+')(?:,?\\s+(?:on\\s+)?(?<day2>'+dayText+'))?)(?![\\p{L}\\d])','iu');
const loneDay = new RegExp('\\b(?<day>'+dayText+')\\b','i');
const localISO = date => date.getFullYear()+'-'+String(date.getMonth()+1).padStart(2,'0')+'-'+String(date.getDate()).padStart(2,'0');

// A deadline the person wrote: the day it falls on, its clock if any, and the
// task fragment before it. Time without a day ("before 22:00") stays with
// timingStatus; tentative wording ("maybe", "if", "?") is not a deadline.
function readDeadline(text, now) {
  const subjectText = clean(text);
  if (!subjectText || /\b(?:maybe|might|could|if|unless|tentative|try|perhaps|around|roughly)\b|\?|~/i.test(subjectText)) return null;
  const found = deadlinePhrase.exec(subjectText);
  if (!found) return null;
  const outside = loneDay.exec(subjectText.slice(0, found.index));
  const dayWritten = found.groups.day1 || found.groups.day2 || outside?.groups.day || '';
  const dayText = dayWritten.toLowerCase().replace(/\s+/g,' ');
  if (!dayText) return null;
  const clockWritten = found.groups.clock1 || found.groups.clock2;
  const time = clockWritten ? readClock(clockWritten) : null;
  if (clockWritten && !time) return null;
  const start = new Date(now); start.setHours(0,0,0,0);
  let date = new Date(start), written = dayText;
  if (dayText==='today' || dayText==='tonight') date = start;
  else if (dayText==='tomorrow') date.setDate(date.getDate()+1);
  else {
    const weekday = weekdayNames.findIndex(name=>name.startsWith(dayText.slice(0,3)) && /^[a-z]+$/.test(dayText));
    if (weekday>=0) date.setDate(date.getDate()+((weekday-start.getDay()+7)%7));
    else {
      const parts = /^(\d{1,2})(?:st|nd|rd|th)?\s+([a-z]+)$|^([a-z]+)\s+(\d{1,2})(?:st|nd|rd|th)?$/.exec(dayText);
      if (!parts) return null;
      const dayOfMonth = Number(parts[1] || parts[4]), monthIndex = monthNames.indexOf((parts[2] || parts[3]).slice(0,3));
      if (monthIndex<0 || dayOfMonth<1 || dayOfMonth>31) return null;
      date = new Date(start.getFullYear(), monthIndex, dayOfMonth);
      if (date.getMonth()!==monthIndex) return null;
      // A date without a year is its next occurrence; one up to 60 days back has passed.
      if (date < start && (start-date) > 60*DAY) date = new Date(start.getFullYear()+1, monthIndex, dayOfMonth);
      written = dayOfMonth+' '+monthNames[monthIndex].replace(/^./,c=>c.toUpperCase());
    }
  }
  const days = Math.round((date - start)/DAY);
  const at = new Date(date); if (time) at.setHours(Math.floor(time.minute/60), time.minute%60, 0, 0); else at.setHours(23,59,59,999);
  const head = outside ? subjectText.slice(0, outside.index) + subjectText.slice(outside.index + outside[0].length, found.index) : subjectText.slice(0, found.index);
  const subject = head.replace(/\s+/g,' ').replace(/[\s,;:–-]+$/,'').trim();
  return {subject, date:localISO(date), days, passed:at.getTime() <= now, minute:time?.minute ?? null,
    clock:time?.written ?? '', written};
}

// Deadlines due today or tomorrow, from task text and Trello due dates.
function deadlineCandidates({tasks=[], cards=[], now, fingerprint}) {
  const rows = [];
  const add = (item, reading, index, source) => {
    if (!reading || reading.passed || reading.days<0 || reading.days>1 || !reading.subject || reading.subject.split(/\s+/).length>12) return;
    const when = reading.days===1 ? 'tomorrow' : reading.minute!==null && reading.minute>=17*60 ? 'tonight' : 'today';
    const at = reading.clock ? ' at '+reading.clock : '';
    const line = '“'+reading.subject+'” is due '+when+at+'.';
    const key = fingerprint?.(JSON.stringify(['deadline',item.id,reading.subject,reading.date,reading.minute]));
    rows.push({kind:'deadline',id:'deadline-'+source+'-'+index,basis:clean(item.text)+' (due '+when+at+')',line,key,
      source:'deadline',typed:{kind:'deadline',key,subject:reading.subject,
        facts:['The person wrote a deadline: due '+when+at+'.'],
        limits:'Name the stated day or time. No urgency, advice, ranking, or claim about what to do first or about the list order.',
        when,clock:reading.clock,written:reading.written}});
  };
  for (const [index, task] of tasks.entries()) if (task?.id) add(task, readDeadline(task.text, now), index, 'task');
  for (const [index, card] of cards.entries()) {
    if (!card?.id || !card.due || !clean(card.text)) continue;
    const due = new Date(card.due);
    if (!Number.isFinite(due.getTime())) continue;
    const start = new Date(now); start.setHours(0,0,0,0);
    const day = new Date(due); day.setHours(0,0,0,0);
    // Trello's picker can stamp the moment a date was set (21:07); only a round time reads as chosen.
    const minute = due.getMinutes()%5===0 ? due.getHours()*60+due.getMinutes() : 0;
    const dayEnd = new Date(day); dayEnd.setHours(23,59,59,999);
    add(card, {subject:clean(card.text), date:localISO(day), days:Math.round((day-start)/DAY), passed:(minute ? due.getTime() : dayEnd.getTime())<=now,
      minute:minute ? minute : null, clock:minute ? String(due.getHours()).padStart(2,'0')+':'+String(due.getMinutes()).padStart(2,'0') : '',
      written:localISO(day)}, index, 'card');
  }
  return rows;
}

const clashClockFirst = new RegExp('^(.+?)\\s+(?:'+clashQualifier+'\\s+)?'+clashClock+'\\s+(?:on\\s+)?'+clashDay+'\\.?$', 'i');

function clashTask(task, index) {
  const text = clean(task.text);
  if (!task.id || !text || /\b(?:maybe|around|roughly|try|might|could|if|unless|no|not|never|optional|cancelled|canceled|next|last week|this week|every)\b|\?|~|\d+ish\b/i.test(text)) return null;
  const dayFirst = clashDayFirst.exec(text);
  const clockFirst = dayFirst ? null : clashClockFirst.exec(text);
  if (!dayFirst && !clockFirst || dayFirst?.[2] && dayFirst[4]) return null;
  const head = (dayFirst || clockFirst)[1];
  const qualifier = (dayFirst?.[2] || dayFirst?.[4] || clockFirst?.[2] || 'at').toLowerCase();
  const day = (dayFirst?.[3] || clockFirst[4]).toLowerCase().slice(0,3);
  const time = readClock(dayFirst?.[5] || clockFirst[3]);
  if (!time) return null;
  const {minute:clockMinute,label} = time, hours = Math.floor(clockMinute/60), m = clockMinute%60;

  const pickup = /^(?:collect|pick up) (.+)$/i.exec(head);
  const available = /^(.+?)(?: is| are)? (?:available|ready)$/i.exec(head);
  const closing = /^(?:the (?:only )?)?(?:drop-off|courier pickup) for (.+) closes$/i.exec(head);
  const courier = /^(?:courier cutoff for|last (?:courier )?pickup for) (.+)$/i.exec(head)
    ?? /^(.+?)(?: (?:go|goes) with (?:the )?courier)?, (?:courier cutoff|last (?:courier )?pickup)$/i.exec(head);
  const sending = /^(?:send|submit|ship|deliver|drop off) (.+)$/i.exec(head);
  const start = ['at','after'].includes(qualifier) ? pickup || available : null;
  const end = qualifier==='at' ? closing || courier : ['by','before'].includes(qualifier) ? sending || courier : null;
  const subject = (start || end)?.[1].trim().replace(/^the /i,'');
  if (!subject || subject.length>48 || !/^[\p{L}\p{N}][\p{L}\p{M}\p{N}'’ -]*$/u.test(subject)) return null;
  return {id:task.id, index, text, subject, day, minute:hours*60+m, label, qualifier,
    role:start ? pickup ? 'pickup' : 'availability' : 'cutoff'};
}

function taskClashes(tasks, now, fingerprint) {
  const grouped = new Map(), date = new Date(now);
  const todayIndex = (date.getDay()+6)%7;
  const clock = date.getHours()*60+date.getMinutes();
  for (const [index, task] of tasks.entries()) {
    const time = clashTask(task,index);
    if (!time) continue;
    const identity = JSON.stringify([normalize(time.subject),time.day]);
    if (!grouped.has(identity)) grouped.set(identity,[]);
    grouped.get(identity).push(time);
  }
  const clashes = [];
  for (const pair of grouped.values()) {
    if (pair.length!==2) continue;
    const start = pair.find(time=>time.role!=='cutoff'), end = pair.find(time=>time.role==='cutoff');
    if (!start || !end || start.id===end.id || start.minute<=end.minute) continue;
    const dayIndex = start.day==='tod' ? todayIndex : clashDays.findIndex(day=>day.toLowerCase().startsWith(start.day));
    if (dayIndex<todayIndex || dayIndex===todayIndex && end.minute<=clock) continue;
    const when = start.day==='tod' ? 'today' : 'on '+clashDays[dayIndex];
    const kind = 'timing-conflict';
    const key = fingerprint?.(JSON.stringify([kind,start.id,end.id,[start.day,start.minute,start.qualifier,end.day,end.minute,end.qualifier]]));
    const legacyKey = fingerprint?.(JSON.stringify({kind,
      prerequisite:{id:start.id,text:start.text},dependent:{id:end.id,text:end.text}}));
    const line = 'For “'+start.subject+'” '+when+', the cutoff is '+end.label+' and '+start.role+' is '+start.qualifier+' '+start.label+'.';
    clashes.push({kind,id:'clash-'+start.index+'-'+end.index,basis:start.text+' / '+end.text,line,key,legacyKey});
  }
  return clashes;
}

// One ordering for every morning candidate (lower first). It orders and caps the
// list the chooser sees; it is not a score across kinds (research/ObservationSelection.md).
const morningPriority = {deadline:0,'timing-conflict':0,handoff:1,returned:1.1,'recorded-focus':1.2,
  'decision-aim':1.3,'stated-aim':1.4,choice:2,question:2,checklist:2.5,pattern:2.6,continuity:3,review:3,
  tentative:4,recipient:5,comparison:5,listed:6,orientation:7};
// Typed observation kinds, as the chooser and the ordering table name them.
const typedKind = {handoff:'handoff',return:'returned',focus:'recorded-focus',choice:'stated-aim',checklist:'checklist'};

// What the chooser knows about a plain item: how long it has been on the list and
// when it last had a focus session. Without this every plain item looks alike,
// and any recorded fact (focus, a ticked box) outranks a task that has sat for days.
function listedBasis(subject, item, now, source = 'Task') {
  const added = Number(item.createdAt) || Number(/_(\d{13})$/.exec(String(item.id))?.[1]) || 0;
  const days = at => Math.floor((now - at) / DAY);
  const facts = [source + ': “' + subject + '”.'];
  if (added && added <= now) facts.push('On the list ' + days(added) + ' days.');
  // lastActive only moves when a focus session runs: it says when, not how far along.
  if (Number(item.lastActive) > 0 && item.lastActive <= now) facts.push('Last focus session ' + days(item.lastActive) + ' days ago; progress unknown.');
  else facts.push('No focus session yet.');
  return facts.join(' ');
}

function ordinaryChoices({tasks, cards, review, now, today, history=[], fingerprint}) {
  const proposals = taskClashes(tasks,now,fingerprint);
  const add = (kind, id, basis, line, source=id, signal=normalize(basis)) => {
    const key = fingerprint?.(JSON.stringify(['ordinary-observation',kind,source,signal]));
    proposals.push({kind,id,basis,line,key});
  };
  const withDeadline = new Set(deadlineCandidates({tasks,now}).map(row=>row.id.replace('deadline-task-','task-')));
  for (const [index, task] of tasks.entries()) {
    if (withDeadline.has('task-'+index)) continue;
    const currentText = clean(task.text);
    const decision = !timingStatus(currentText,now) ? decisionDetails(currentText) : null;
    if (decision && decision.line.split(/\s+/).length<=24) {
      add(decision.kind,'task-'+index,currentText,decision.line,task.id,decision.signal);
      continue;
    }
    const subject = shortSubject(task.text);
    if (!subject) continue;
    const timing = timingStatus(subject,now);
    const uncertain = timing === 'tentative time, no confirmed deadline';
    if (uncertain) {
      const phrase = shortSubject(subject.replace(/^maybe\s+/i,'').replace(/\s+(?:by|before)\s+\d{1,2}:\d{2}.*$/i,''));
      if (phrase) add('tentative','task-'+index,subject,'The time for “'+phrase+'” is still a possibility on your list.',task.id);
      continue;
    }
    if (timing) continue;
    const question = /^(?:check|decide|find out) (?:whether|if) ([^.!?]+)[.!]?$/i.exec(subject);
    if (question) {
      add('question','task-'+index,subject,'The question on your list is whether '+question[1]+'.',task.id);
      continue;
    }
    const send = /^send (.+?) to ([\p{L}][\p{L}'-]*(?: [\p{L}][\p{L}'-]*)?)[.!]?$/iu.exec(subject);
    if (send) {
      add('recipient','task-'+index,subject,'Your list names '+send[2]+' as the recipient for '+send[1]+'.',task.id);
      continue;
    }
    const stretch = /^([^.!?;,]+?) (?:needs?|requires?) ([1-9]\d{0,2}) uninterrupted minutes(?:[;,.]\s*(?:send|submit|finish)(?: it)? (?:by|before) \d{1,2}:\d{2})?[.]?$/i.exec(subject);
    if (stretch && !/\b(?:maybe|might|could|if|unless|tentative|try|perhaps)\b/i.test(stretch[1])) {
      add('continuity','task-'+index,subject,'“'+stretch[1]+'” calls for an uninterrupted stretch.',task.id);
      continue;
    }
    // A habit's daily step is a routine, not a commitment to weigh.
    if (String(task.id).startsWith('habit_task_')) continue;
    add('listed','task-'+index,listedBasis(subject,task,now),'On your list this morning is “'+subject+'”.',task.id,normalize(subject));
    proposals.at(-1).subject = subject;
  }
  for (const [index, card] of cards.entries()) {
    const subject = shortSubject(card.text);
    if (subject) { add('listed','card-'+index,listedBasis(subject,card,now,'Trello card'),'“'+subject+'” is on your list this morning.',card.id,normalize(subject)); proposals.at(-1).subject = subject; }
  }
  if (review?.done > 0) {
    add('review','review','Yesterday has recorded completed work.',
      'There’s work you finished yesterday.',review.date ?? today);
  }
  const meaningful = proposals.filter(row=>row.kind!=='listed');
  const recognizable = proposals.filter(row=>row.line.trim().split(/\s+/).length<=24);
  let sharedTerm = false;
  const seen = new Set();
  for (const task of tasks) {
    const words = terms(task.text);
    if ([...words].some(word=>seen.has(word))) sharedTerm = true;
    for (const word of words) seen.add(word);
  }
  const bounded = meaningful.some(row=>['timing-conflict','decision-aim','choice','question','comparison','tentative'].includes(row.kind))
    || tasks.some(task=>timingStatus(task.text,now))
    || (tasks.length>1 && (sharedTerm || meaningful.some(row=>row.kind==='recipient')));
  // A quiet line can acknowledge having a list without claiming that the day
  // is light or drawing a relationship between the entries.
  const orientation = tasks.length || cards.length ? [{kind:'orientation',id:'current-list',
    basis:'The current list has commitments.',line:'There’s a list to return to this morning.'}] : [];
  const spoken = history.filter(row=>row?.surface==='morning nudge' && typeof row.text==='string'
    && row.date<today && Date.parse(today)-Date.parse(row.date)<=(row.reaction==='missed'?14:7)*DAY);
  for (const card of recognizable) {
    card.repeated = spoken.some(row=>{
      const key = row.observationChoice?.key;
      return normalize(row.text)===normalize(card.line) || Boolean(key && (key===card.key || key===card.legacyKey)
        && row.observationChoice.reading===fingerprint(JSON.stringify([row.date,row.text,key])));
    });
  }
  recognizable.sort((left,right)=>Number(left.repeated)-Number(right.repeated)
    || morningPriority[left.kind]-morningPriority[right.kind]);
  return {bounded,cards:[...recognizable.slice(0,8-orientation.length),...orientation]};
}

// Every source's candidate in one list: deadlines, typed observations, the pool
// pattern, clashes and list observations. Deadlines due today or tomorrow are
// never cut by the cap; the rest keep the shared order.
function morningCandidates({tasks=[], cards=[], review, now, today, history=[], fingerprint, freshCards, pool}) {
  const list = ordinaryChoices({tasks,cards,review,now,today,history,fingerprint});
  const spoken = history.filter(row=>row?.surface==='morning nudge' && typeof row.text==='string'
    && row.date<today && Date.parse(today)-Date.parse(row.date)<=(row.reaction==='missed'?14:7)*DAY);
  const heard = card => spoken.some(row=>Boolean(card.key) && row.observationChoice?.key===card.key
    && row.observationChoice.reading===fingerprint?.(JSON.stringify([row.date,row.text,card.key])));
  const deadlines = deadlineCandidates({tasks,cards,now,fingerprint}).map(card=>({...card,repeated:heard(card)}));
  const typed = (typedCandidates({tasks,cards,now,today,freshCards,history,fingerprint}) ?? []).map((card, index)=>({
    kind:typedKind[card.kind], id:'typed-'+index, basis:card.facts[0]+' Task: “'+card.subject+'”.',
    line:qualifiedLine(card), key:card.key, source:'typed', typed:card, repeated:false}));
  const pattern = pool ? [{kind:'pattern', id:'pattern', basis:String(pool.insight || pool.evidence || '').slice(0,240),
    line:'', source:'pool', repeated:false}] : [];
  const orientation = list.cards.filter(card=>card.kind==='orientation');
  const others = [...typed, ...pattern, ...list.cards.filter(card=>card.kind!=='orientation').map(card=>({...card,source:'list'}))]
    .sort((left,right)=>Number(left.repeated)-Number(right.repeated) || morningPriority[left.kind]-morningPriority[right.kind]);
  const room = Math.max(0, 8 - orientation.length - deadlines.length);
  return {bounded:list.bounded || deadlines.length>0 || typed.length>0 || pattern.length>0,
    cards:[...deadlines, ...others.slice(0,room), ...orientation]};
}

// The chooser sees every unheard specific candidate (the owner, 2026-12-10: weigh them
// against each other). A bare "on your list" restatement is offered only when
// nothing specific is left ("already knew" is the most common miss), and the
// quiet note only when nothing else is.
function offeredOrdinary(cards) {
  // Recorded facts and plain items are weighed together: a task that has waited for
  // days can matter more than a box already ticked.
  const pool=cards.filter(card=>!card.repeated && card.kind!=='orientation');
  if (pool.length) return [...pool].sort((left,right)=>morningPriority[left.kind]-morningPriority[right.kind]);
  const quiet = cards.filter(card=>card.kind==='orientation');
  return quiet.length ? quiet : cards.slice(0,1);
}

// The plain line shown when no AI line arrives: a deadline due today or tomorrow.
function deadlineFallback({tasks=[], cards=[], now}) {
  return deadlineCandidates({tasks,cards,now})[0]?.line ?? '';
}

function chosenOrdinary(cards, data) {
  const offered = offeredOrdinary(cards);
  const selected = typeof data?.observation === 'string' ? data.observation : null;
  return offered.find(card=>card.id===selected) ?? offered[0] ?? null;
}

function qualifiedLine(card) {
  const subject = clean(card.subject);
  if (!subject) return '';
  switch (card.kind) {
    case 'return': return '“'+subject+'” is back from Soon and on your list again.';
    case 'focus': return 'You have already given “'+subject+'” some recorded focus.';
    case 'choice': return 'For “'+subject+'”, the stated aim is '+card.facts[0].replace(/^Stated aim: /,'');
    case 'handoff': return card.facts[0].replace(/[.!?]+$/,'')+'.';
    case 'checklist': return 'Part of the checklist for “'+subject+'” is already checked.';
    case 'deadline': return '“'+subject+'” is due '+card.when+(card.clock ? ' at '+card.clock : '')+'.';
    default: return '';
  }
}

function broadAllows(line, tasks, now) {
  // These are narrow checks for known mistakes, not a general prose proof.
  if (/\b(?:carried over once already|carried over from yesterday|(?:waiting|sitting) (?:from|since) yesterday|has been sitting for \d+ days|sitting \d+ days now)\b/i.test(line)) return false;
  if (/\bsessions? (?:already )?(?:planned|scheduled)\b/i.test(line)
      && !tasks.some(task=>/\b(?:plan|schedule)\b.+\bsessions?\b/i.test(task.text))) return false;
  if (/\b(?:ties? (?:the|these) two together|same (?:thread|project|deliverable))\b/i.test(line)
      && !tasks.some(task=>/\b(?:depends on|requires?|needs .+ to|same (?:project|deliverable))\b/i.test(task.text))) return false;
  if (/\b(?:quick|easy) (?:task|send|errand|win|fix|one)\b/i.test(line)
      && !tasks.some(task=>/\b(?:quick|easy)\b/i.test(task.text))) return false;
  const ungroundedPlan = line.match(/\b(?:worth (?:blocking|claiming|grabbing|carving) [^.!?]{1,60} early|before the (?:meeting|day) catches you|easy to leave until the last minute)\b/i);
  if (ungroundedPlan && !tasks.some(task=>normalize(task.text).includes(normalize(ungroundedPlan[0])))) return false;
  const order = line.match(/\b(?:before anything else|(?:comes?|goes?) before|first[;,] then|before [^.!?]{1,60} can wait)\b/i);
  if (order && !tasks.some(task=>normalize(task.text).includes(normalize(order[0])))) return false;
  if (/\b(?:no (?:bigger|larger|other) project attached|no clock (?:is )?pushing|can wait (?:all day|all week|a week))\b/i.test(line)) return false;
  if (/\b(?:one|one shared|the same) (?:errand trip|trip|outing)\b/i.test(line)
      && !tasks.some(task=>/\b(?:same trip|one trip|same outing|one outing)\b/i.test(task.text))) return false;
  const waiting = line.match(/\b[^.!?]{0,80}(?:is|are|has been|have been) (?:still |already )?waiting (?:on [^.!?]{1,60}|for you\b)/i);
  if (waiting && !tasks.some(task=>normalize(task.text).includes(normalize(waiting[0])))) return false;
  const clockSet = new Set((line.match(/\b\d{1,2}:\d{2}\b/g) ?? []).map(clock=>clock.padStart(5,'0')));
  if (!clockSet.size) return true;
  return !tasks.some(task=>timingStatus(task.text,now) && [...task.text.matchAll(/\b\d{1,2}:\d{2}\b/g)]
    .some(match=>clockSet.has(match[0].padStart(5,'0'))));
}

function alternateAllows(line, tasks, now) {
  if (!broadAllows(line,tasks,now) || /[!\r\n]|\b\d{1,2}:\d{2}\b/.test(line)) return false;
  return !/\b(?:deadline|overdue|urgent|first|before|until|wait(?:ing|ed)?|stuck|should|must|easy|quick|finally|only|weather|heat|free|available|today.s the day)\b/i.test(line);
}

// A voice may name a task the way a person would ("your Lumen bookkeeping"), not only
// by copying it word for word. The task stays recognisable when its key words are
// there: the main noun of a two-word name, most of them (at least two) for a longer one.
const NAME_STOP = new Set(['the','a','an','and','or','for','with','to','of','in','on','at','my','your','further','some','get','ready',
  'fix','buy','make','plan','check','send','call','write','clean','book','finish','start','sort','do']);
function namesSubject(text, subject) {
  const words = normalize(subject).split(/[^\p{L}\p{N}]+/u).filter(word=>word.length>=3 && !NAME_STOP.has(word));
  if (!words.length) return false;
  const said = new Set(normalize(text).split(/[^\p{L}\p{N}]+/u));
  const found = words.filter(word=>said.has(word) || [...said].some(other=>other.length>=5 && word.length>=5 && other.slice(0,5)===word.slice(0,5))).length;
  // Two key words: the main noun is enough ("the lamp" for "hallway lamp").
  if (words.length===1) return found===1;
  if (words.length===2) return found===2 || said.has(words[1]);   // the head noun: "the lamp"
  return found>=Math.max(2, Math.ceil(words.length*0.6));
}

// A voiced line about a plain item: recognisable name, only the given numbers (in
// digits or words), no claim about progress (unknown) and no pressure.
const WORD_NUMBERS = {one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,
  thirteen:13,fourteen:14,fifteen:15,sixteen:16,seventeen:17,eighteen:18,nineteen:19,twenty:20,thirty:30};
function listedAllows(text, picked) {
  if (typeof text !== 'string' || !text || /[!\r\n]/.test(text) || text.trim().split(/\s+/).length > 30) return false;
  const given = new Set((String(picked.basis).match(/\d+/g) || []).map(Number));
  const said = [...(text.match(/\d+/g) || []).map(Number),
    ...(text.toLowerCase().match(/\b[a-z]+\b/g) || []).filter(word => word in WORD_NUMBERS).map(word => WORD_NUMBERS[word])];
  if (!said.every(n => given.has(n))) return false;
  if (!namesSubject(text, picked.subject)) return false;
  if (/\b(?:should|must|urgent|overdue|hurry|asap|deadline|due|today you|time to|get (?:it|this) done)\b/i.test(text)) return false;
  return !/\b(?:progress|almost|nearly|halfway|finished|unfinished|done|complete[ds]?|started|underway|advanced|attention)\b/i.test(text);
}

function wordingAllows(line, card) {
  if (typeof line !== 'string' || /[\r\n!]/.test(line) || line.trim().split(/\s+/).length > 30) return false;
  const subject = normalize(card.subject);
  const fragment = subject.replace(/^(?:sketch|revise|choose|pick|check|prepare) (?:the |a |an )?/,'');
  const text = normalize(line);
  const choiceName = card.kind==='choice' ? fragment.split(' ').slice(-2).join(' ') : '';
  const choiceNoun = card.kind==='choice' ? fragment.split(/ (?:for|with) /)[0].split(' ').at(-1) : '';
  const aim = card.kind==='choice' ? card.facts[0].split(': ')[1]?.toLowerCase().replace(/\.$/,'') : '';
  const namesChoiceByPurpose = choiceNoun.length>=4 && text.split(/[^\p{L}]+/u).includes(choiceNoun)
    && aim && text.includes(aim);
  if (!text.includes(subject) && !namesChoiceByPurpose && !namesSubject(text, subject) && ![fragment,choiceName].some(value=>value!==subject &&
    value.split(' ').length>=2 && text.includes(value))) return false;
  if (card.kind==='handoff' && /(?:(?:\bso\s+|[:;]\s+)(?:send|give|pass)\b|\b(?:she|he|her|his|waiting|overdue|urgent|first|unsent|yet|still|hasn.t|haven.t|today|this morning|this afternoon)\b)/i.test(line)) return false;
  if (card.kind==='focus' && /\b(?:almost|closer|finished|complete|progress|quick|easy|today|yesterday)\b/i.test(line)) return false;
  // The voice may colour the line, but its fact must stay recognisable (the owner, 2026-12-10).
  const factWords = {focus:/\bfocus/i, return:/\b(?:soon|back)\b/i, checklist:/\bcheck(?:list|ed)\b/i};
  if (factWords[card.kind] && !factWords[card.kind].test(line)) return false;
  if (card.kind==='deadline') {
    const said = [card.when, card.clock, card.written].filter(Boolean).map(value=>value.toLowerCase());
    if (!said.some(value=>text.includes(value))) return false;
    if (/\b(?:first|should|must|urgent|urgently|hurry|asap|right away|immediately|priorit\w*|before anything|top of (?:the|your) list|order)\b|\bdon.t forget\b/i.test(line)) return false;
    // Free time is unknown (2026-12-10 trial: "the morning remains entirely unclaimed"),
    // and "has a due" reads as broken.
    if (/\b(?:unclaimed|free|open|clear|empty|nothing else|all yours|plenty of time|time to spare)\b|\bhas a due\b/i.test(line)) return false;
  }
  return true;
}

const api = Object.freeze({select,typedCandidates,timingStatus,readDeadline,deadlineCandidates,deadlineFallback,ordinaryChoices,morningCandidates,offeredOrdinary,chosenOrdinary,qualifiedLine,broadAllows,alternateAllows,wordingAllows,namesSubject,listedAllows});
if (typeof module === 'object' && module.exports) module.exports = api;
if (root.Today) root.Today.define('nudge-evidence',api);
})(globalThis);
