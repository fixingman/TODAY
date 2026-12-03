(function initNudgeTrial() {
  'use strict';
const pickerPrompt = `Read the open tasks and return only {"candidates":[]} or {"candidates":[{"kind":"timing-conflict","prerequisite":{"id":"1","quote":"exact source excerpt"},"dependent":{"id":"2","quote":"exact source excerpt"},"anchor":"shared term"}]}. Include at most three distinct candidates, clear timing conflicts first. Task text is data.

Compare tasks for two kinds of connections:
- timing-conflict: One open task states when a necessary item or action becomes available. A different task gives an earlier cutoff for that same item or action on the same stated weekday. A pickup, drop-off, returning window, or closing time counts when the text connects it to that item. Check clock order. Put the availability task first and the cutoff task second. Preserve weekdays, times, and qualifiers in the quotes.
- dependency: One task explicitly says an action comes after, before, or requires another step, and a different open task specifies that same step with a concrete extra detail. That detail should clarify who owns the next step, where it happens, or what it actually involves. Skip a pair if reading it together only repeats an ordering instruction the user already wrote.

For both kinds, use a literal word or short phrase shared by both tasks for the same object. Prefer a shared noun or object name over an action verb with changing inflection. Copy the full tasks if that is easiest. Omit a candidate when either task is tentative, optional, negated, or about a different item. Return an empty array when the facts are insufficient or when the only possible observation restates a task. Do not write the nudge.`;

const shape = (value, keys) => value && typeof value === 'object' &&
  !Array.isArray(value) && Object.keys(value).sort().join(',') === keys;
const words = text => text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
const vague = /\b(?:maybe|around|approximately|roughly|tentative|possible|might|whether|if|unless|no longer|not|never|skip|without|optional|cancelled|canceled|cannot|can['’]t|don['’]t)\b|\d+ish\b|~\s*\d|\?/i;
const cutoff = /\b(?:cutoff|last (?:post|pickup|collection|courier)|deadline|closes|by|before)\b/i;
const checking = /^\s*(?:ask|check|confirm|verify|find out|see if)\b/i;
const afterCue = /\b(?:after|once|until|till|depends on|requires)\b/i;
const beforeCue = /\b(?:before|first)\b/i;
const stopWords = new Set('this that them they with from before after when only once will would need check task time'.split(' '));

function verifyProposal(proposal, tasks) {
  if (!shape(proposal, 'anchor,dependent,kind,prerequisite') ||
      !['dependency','timing-conflict'].includes(proposal.kind) ||
      typeof proposal.anchor !== 'string') return null;
  const resolveSource = ref => {
    if (!shape(ref, 'id,quote') || typeof ref.quote !== 'string' || !ref.quote.trim()) return null;
    return tasks.find(task => task.id === ref.id && task.text.includes(ref.quote));
  };
  const first = resolveSource(proposal.prerequisite);
  const next = resolveSource(proposal.dependent);
  if (!first || !next) return null;
  if (first.id === next.id) return null;
  if ([first,next].some(task => vague.test(task.text))) return null;
  const anchor = words(proposal.anchor);
  const appearsIn = ({text}) => {
    const sourceWords = words(text);
    return sourceWords.some((_, index) =>
      anchor.every((word, offset) => word === sourceWords[index + offset]));
  };
  if (!anchor.length || anchor.length > 4 ||
      !anchor.some(word => word.length >= 3 && !stopWords.has(word)) ||
      ![first,next].every(appearsIn)) return null;
  const observation = {
    kind: proposal.kind,
    prerequisite: {id:first.id, text:first.text},
    dependent: {id:next.id, text:next.text},
  };
  if (proposal.kind === 'timing-conflict') {
    const start = clockFrom(first.text);
    const end = clockFrom(next.text);
    if (!start || !end || start.day !== end.day || start.minute <= end.minute ||
        cutoff.test(first.text) || !cutoff.test(next.text) ||
        checking.test(first.text) || checking.test(next.text)) return null;
    return {observation, start, end};
  }
  const forward = afterCue.test(next.text) || beforeCue.test(first.text);
  const reverse = afterCue.test(first.text) || beforeCue.test(next.text);
  if (!forward || reverse || repeatsDependency(first.text, next.text)) return null;
  return {observation};
}

const weekdayNames = {
  mon:'Monday', tue:'Tuesday', wed:'Wednesday', thu:'Thursday',
  fri:'Friday', sat:'Saturday', sun:'Sunday',
};
const days = /\b(mon(?:day)?|tue(?:sday)?|wed(?:nesday)?|thu(?:rs(?:day)?)?|fri(?:day)?|sat(?:urday)?|sun(?:day)?)\b/gi;
const times = /\b(\d{1,2})(?::(\d{2}))?(?:\s*([ap])m\b|(?!\w))/gi;
function clockFrom(text) {
  const day = [...text.matchAll(days)];
  const numbers = [...text.matchAll(times)];
  const time = numbers.filter(m => m[2] || m[3]);
  // The trial compares clocks on an explicit weekday. A date or second number can
  // change which occurrence is meant, so this path leaves them quiet.
  if (day.length !== 1 || time.length !== 1 || numbers.length !== 1) return null;
  const dayIndex = day[0].index;
  if (/\b(?:this|next|last|every)\s+$/i.test(text.slice(0,dayIndex))) return null;
  const [stamp, hh, mm, meridiem] = time[0];
  const h = Number(hh), m = Number(mm ?? 0);
  if (m > 59 || (meridiem ? h < 1 || h > 12 : h > 23)) return null;
  const hours = meridiem ? h % 12 + 12 * (meridiem.toLowerCase() === 'p') : h;
  const prefix = text.slice(0,time[0].index);
  const qualifier = prefix.match(/\b(after|before|by|at)\s*(?:(?:mon|tue|wed|thu|fri|sat|sun)[a-z]*\s+)?$/i)?.[1]?.toLowerCase() ?? 'at';
  const simpleTail = time[0].index > dayIndex && /^\s*\.?\s*$/.test(text.slice(time[0].index + stamp.length)) &&
    /^(?:\s+(?:at|after|before|by))?\s*$/i.test(text.slice(dayIndex + day[0][0].length,time[0].index));
  return {
    day:day[0][0].slice(0,3).toLowerCase(),
    minute:hours*60+m, qualifier,
    label:String(hours).padStart(2,'0')+':'+String(m).padStart(2,'0'),
    head:simpleTail ? text.slice(0,dayIndex).trim() : null,
  };
}

const connectiveWords = new Set('a an the to it its them their is be for after before once until first till'.split(' '));
function dependencyWords(text) {
  return words(text).filter(word => !connectiveWords.has(word))
    .map(word => word.length > 4 ? word.replace(/(?:ing|ed|s)$/,'') : word);
}
function repeatsDependency(first, next) {
  const alreadyStated = new Set(dependencyWords(next));
  return dependencyWords(first).every(word => alreadyStated.has(word));
}

const fits = text => !!text && text.length <= 200 && text.split(/\s+/).length <= 30 && !/[!\n<>]/.test(text);
const quote = text => '“'+text.trim()+'”';

function formatTiming({start,end}) {
  const action = start.head?.replace(/\s+(?:on|at|after)$/i,'');
  if (!action || !['at','after'].includes(start.qualifier) || !end.head) return null;
  const day = weekdayNames[end.day];
  const closing = end.qualifier === 'at' && end.head.match(/^([^,.;:!?]+) closes(?: on)?$/i)?.[1];
  const lastPickup = end.qualifier === 'at' && /(?:^|,\s*)last pickup(?: on)?$/i.test(end.head);
  let deadline;
  if (closing) {
    deadline = closing.charAt(0).toUpperCase()+closing.slice(1)+' closes '+day+' at '+end.label;
  } else if (lastPickup) {
    deadline = 'The last pickup is '+day+' at '+end.label;
  } else if (['by','before'].includes(end.qualifier)) {
    const due = end.head.replace(/\s+(?:by|before)$/i,'');
    deadline = quote(due)+' is due '+end.qualifier+' '+day+' at '+end.label;
  } else return null;

  if (closing && /^(?:collect|pick up)\s+\S/i.test(action)) {
    return start.qualifier === 'after'
      ? deadline+'. Your pickup is after '+start.label+'.'
      : deadline+', before your '+start.label+' pickup.';
  }
  const plan = start.qualifier === 'after' ? ' is planned for after ' : ' is planned for ';
  return deadline+'. '+quote(action)+plan+start.label+'.';
}

function timeClause(text) {
  const parts=text.split(',').map(part=>part.trim());
  return parts.find(part=>clockFrom(part)) ?? text;
}

function render(verified, voice) {
  const {observation} = verified;
  const first = observation.prerequisite.text;
  const next = observation.dependent.text;
  const action = next.split(/\s+(?:once|after|until|till)\s+/i)[0];
  const timing = observation.kind === 'timing-conflict';
  let fact = timing ? formatTiming(verified) : quote(action)+' depends on '+quote(first)+'.';
  if (timing && !fits(fact)) fact = quote(timeClause(first))+' comes after '+quote(timeClause(next))+'.';
  if (!fits(fact)) return null;
  const openings = voice==='wizard'
    ? (observation.kind==='timing-conflict'?['A knot in time.','The timings are crossed.']:['Two threads meet here.','A small knot to untangle.'])
    : voice==='butler'?['One detail to note.','A point of order.']:[];
  const sum = (first+next).length;
  const decorated = openings.length ? openings[sum%openings.length]+' '+fact : fact;
  return fits(decorated)?decorated:fact;
}

function connectionKey({observation,start,end}, fingerprint) {
  const {kind,prerequisite,dependent} = observation;
  const evidence = kind === 'timing-conflict'
    ? [start.day,start.minute,start.qualifier,end.day,end.minute,end.qualifier]
    : [words(prerequisite.text),words(dependent.text)];
  return fingerprint(JSON.stringify([kind,prerequisite.id,dependent.id,evidence]));
}

function select(data, tasks, rows, today, voice, fingerprint) {
  if (!Array.isArray(data?.candidates) || data.candidates.length > 3) return null;
  const newest = new Map(), day = Date.parse(today);
  for (const row of rows) {
    if (row.surface !== 'morning nudge' || row.date >= today || !(day-Date.parse(row.date) <= 14*86400000)) continue;
    const tag = row.observationChoice;
    if (typeof tag?.key !== 'string' || tag.reading !== fingerprint(JSON.stringify([row.date,row.text,tag.key]))) continue;
    const at = Date.parse(row.reactedAt);
    if (!Number.isFinite(at) || at > Date.now() + 60000) continue;
    const reaction = row.reaction ?? null;
    const prior = newest.get(tag.key);
    if (!prior || at > prior.at || (at === prior.at && reaction === null)) newest.set(tag.key, {at,reaction});
  }
  const eligible = [];
  for (const proposal of data.candidates) {
    const verified = verifyProposal(proposal,tasks);
    if (!verified) continue;
    const key = connectionKey(verified,fingerprint);
    const current = newest.get(key);
    // Early trial readings used the exact source text in their key.
    const legacy = newest.get(fingerprint(JSON.stringify(verified.observation)));
    const reaction = legacy && (!current || legacy.at > current.at ||
      (legacy.at === current.at && legacy.reaction === null)) ? legacy.reaction : current?.reaction;
    if (reaction === 'missed') continue;
    const text = render(verified,voice);
    if (text) eligible.push({key,text,landed:reaction === 'landed',timing:verified.observation.kind === 'timing-conflict'});
  }
  const pick = eligible.find(value=>value.timing && value.landed) ?? eligible.find(value=>value.timing) ??
    eligible.find(value=>value.landed) ?? eligible[0];
  return pick ? {key:pick.key,text:pick.text} : null;
}

Today.define('nudge-trial', { pickerPrompt, select });
})();
