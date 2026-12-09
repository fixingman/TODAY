// Nudge evidence comes from app records. This policy has no storage or I/O.
(function(root) {
'use strict';

const DAY = 86400000;
const RECENT_MS = 3 * DAY;
const rank = {handoff:80, return:72, focus:68, choice:65, checklist:54};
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

function select({tasks=[], cards=[], now, today, freshCards, history=[], fingerprint}, accept = () => true) {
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
        'No claim about overall task progress, remaining effort, or which checklist item is left.',[done,total]);
    }
  }
  candidates.sort((a,b)=>rank[b.kind]-rank[a.kind]);
  const [first,second] = candidates;
  return first && rank[first.kind] !== rank[second?.kind] ? first : null;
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
  const clock = dayFirst?.[5] || clockFirst[3];
  const [,hour,minute,period] = /^(\d{1,2})(?::([0-5]\d))?(?:\s*([ap])m)?$/i.exec(clock);
  const h = Number(hour), m = Number(minute || 0);
  if (period ? h<1 || h>12 : !minute || h>23) return null;
  const hours = period ? h%12 + (period.toLowerCase()==='p' ? 12 : 0) : h;
  const label = String(hours).padStart(2,'0')+':'+String(m).padStart(2,'0');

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

const morningPriority = {'timing-conflict':0,'decision-aim':1,choice:2,question:2,continuity:3,review:3,tentative:4,recipient:5,comparison:5,listed:6,orientation:7};

function ordinaryChoices({tasks, cards, review, now, today, history=[], fingerprint}) {
  const proposals = taskClashes(tasks,now,fingerprint);
  const add = (kind, id, basis, line, source=id, signal=normalize(basis)) => {
    const key = fingerprint?.(JSON.stringify(['ordinary-observation',kind,source,signal]));
    proposals.push({kind,id,basis,line,key});
  };
  for (const [index, task] of tasks.entries()) {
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
    add('listed','task-'+index,subject,'On your list this morning is “'+subject+'”.',task.id);
  }
  for (const [index, card] of cards.entries()) {
    const subject = shortSubject(card.text);
    if (subject) add('listed','card-'+index,subject,'“'+subject+'” is on your list this morning.',card.id);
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
  return {bounded,cards:[...recognizable.slice(0,6-orientation.length),...orientation]};
}

function offeredOrdinary(cards) {
  const unheard=cards.filter(card=>!card.repeated && card.kind!=='orientation');
  if (unheard.length) {
    const best = Math.min(...unheard.map(card=>morningPriority[card.kind]));
    return unheard.filter(card=>morningPriority[card.kind]===best);
  }
  const quiet = cards.filter(card=>card.kind==='orientation');
  return quiet.length ? quiet : cards.slice(0,1);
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

function wordingAllows(line, card) {
  if (typeof line !== 'string' || /[\r\n!]/.test(line) || line.trim().split(/\s+/).length > 24) return false;
  const subject = normalize(card.subject);
  const fragment = subject.replace(/^(?:sketch|revise|choose|pick|check|prepare) (?:the |a |an )?/,'');
  const text = normalize(line);
  const choiceName = card.kind==='choice' ? fragment.split(' ').slice(-2).join(' ') : '';
  const choiceNoun = card.kind==='choice' ? fragment.split(/ (?:for|with) /)[0].split(' ').at(-1) : '';
  const aim = card.kind==='choice' ? card.facts[0].split(': ')[1]?.toLowerCase().replace(/\.$/,'') : '';
  const namesChoiceByPurpose = choiceNoun.length>=4 && text.split(/[^\p{L}]+/u).includes(choiceNoun)
    && aim && text.includes(aim);
  if (!text.includes(subject) && !namesChoiceByPurpose && ![fragment,choiceName].some(value=>value!==subject &&
    value.split(' ').length>=2 && text.includes(value))) return false;
  if (card.kind==='handoff' && /(?:(?:\bso\s+|[:;]\s+)(?:send|give|pass)\b|\b(?:she|he|her|his|waiting|overdue|urgent|first|unsent|yet|still|hasn.t|haven.t|today|this morning|this afternoon)\b)/i.test(line)) return false;
  if (card.kind==='focus' && /\b(?:almost|closer|finished|complete|progress|quick|easy|today|yesterday)\b/i.test(line)) return false;
  return true;
}

const api = Object.freeze({select,timingStatus,ordinaryChoices,offeredOrdinary,chosenOrdinary,qualifiedLine,broadAllows,alternateAllows,wordingAllows});
if (typeof module === 'object' && module.exports) module.exports = api;
if (root.Today) root.Today.define('nudge-evidence',api);
})(globalThis);
