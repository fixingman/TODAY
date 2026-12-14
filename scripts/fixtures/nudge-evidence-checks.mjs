import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const require = createRequire(import.meta.url);
const {select,timingStatus,broadAllows,wordingAllows} = require('../../assets/nudge-evidence.js');
const {fingerprint} = require('../../assets/feedback-policy.js');

const now = +new Date(2026,11,7,9), day=86400000, today='2026-12-07';
const make = (...tasks)=>({tasks,now,today,fingerprint});
const focus = {id:'a',text:'Sketch entryway shelves',focusSessions:2,lastActive:now-day};
const actual = select(make(focus));
assert.equal(actual.kind,'focus');
assert.equal(select(make({...focus,lastActive:undefined})),null);
assert.equal(select(make({...focus,lastActive:now-5*day})),null);
assert.equal(select(make({...focus,lastActive:now+1})),null);
assert.equal(select(make({...focus,focusSessions:0})),null);
const prev = {surface:'morning nudge',date:'2026-12-06',text:'You have given the shelves some focus.'};
prev.observationChoice = {key:actual.key,reading:fingerprint(JSON.stringify([prev.date,prev.text,actual.key]))};
assert.equal(select({...make(focus),history:[prev]}),null);
assert.equal(select({...make({...focus,focusSessions:3}),history:[prev]}).kind,'focus');
assert.equal(select({...make(focus),history:[{...prev,text:'Different text'}]}).kind,'focus');
const returned = {id:'b',text:'Choose backing for woven hanging',returnedFrom:'soon',zoneChangedAt:new Date(now-day).toISOString()};
assert.equal(select(make(returned)).kind,'return');
assert.equal(select(make({...returned,returnedFrom:undefined,revived:true})),null);
assert.equal(select(make({...returned,zoneChangedAt:new Date(now-4*day).toISOString()})),null);
assert.equal(select(make(returned,focus)).kind,'return');
assert.equal(select(make(focus,{...focus,id:'c',text:'Review layout'})),null);
const send = {id:'send',text:'Send the access map to Noor'}, depend = {id:'need',text:'Noor needs the access map to write the guide'};
assert.equal(select(make(send,depend)).kind,'handoff');
assert.equal(select(make(send,{...depend,text:'Lee needs the access map to write the guide'})),null);
assert.equal(select(make(send,{...depend,text:'Noor needs the gallery photo to write the guide'})),null);
const cards=[{id:'card',text:'Check display stands',checklist:{done:2,total:3}}];
assert.equal(select({...make(),cards,freshCards:true}).kind,'checklist');
assert.equal(select({...make(),cards,freshCards:false}),null);
// A half-done card is mentioned once per 14 days, however many boxes get ticked meanwhile.
const card = select({...make(),cards,freshCards:true});
const heardCard = {surface:'morning nudge',date:'2026-12-06',text:'Part of the checklist is checked.'};
heardCard.observationChoice = {key:card.key,reading:fingerprint(JSON.stringify([heardCard.date,heardCard.text,card.key]))};
assert.equal(select({...make(),cards:[{...cards[0],checklist:{done:2,total:3}}],freshCards:true,history:[heardCard]}),null);
assert.equal(select({...make(),cards:[{...cards[0],checklist:{done:3,total:5}}],freshCards:true,history:[heardCard]}),null,'ticking another box does not bring it back');
const expired={text:'Finish the flyer needs 30 uninterrupted minutes; send before 08:00.'};
const conditional={text:'Maybe check the draft before 14:00.'};
assert.match(timingStatus(expired.text,now),/passed/);
assert.match(timingStatus(conditional.text,now),/tentative/);
assert.equal(timingStatus('Check the draft before 15:00 tomorrow',now),'');
assert.equal(broadAllows('The flyer needs your attention before 08:00 today.',[expired],now),false);
assert.equal(broadAllows('The draft is due before 14:00.',[conditional],now),false);
assert.equal(broadAllows('Alex is waiting on you.',[],now),false);
assert.equal(broadAllows('That work carried over from yesterday.',[],now),false);
assert.equal(broadAllows('The draft has a deadline at 15:00.',[{text:'Send draft before 15:00 today'}],now),true);
assert.equal(wordingAllows('You put focus time into the entryway shelves today.',actual),false);
assert.equal(wordingAllows('You have already given the entryway shelves some focus time.',actual),true);
const choice = select(make({id:'goal',text:'Choose fabric for kitchen blinds, aiming to filter afternoon glare'}));
assert.equal(wordingAllows('The kitchen blinds choice is about filtering afternoon glare.',choice),true);
assert.equal(wordingAllows('Robin needs the access map, so send it to them.',select(make(send,depend))),false);
assert.equal(broadAllows('Two sessions already planned for the note.',[focus],now),false);
assert.equal(broadAllows('It carried over once already.',[focus],now),false);
const binder = select(make({id:'binder',text:'Pick a binder for the sheet music, aiming to keep loose pages in order'}));
assert.equal(wordingAllows('The binder choice is about keeping loose pages in order.',binder),false);
assert.equal(wordingAllows('The binder has a stated purpose: keep loose pages in order.',binder),true);
assert.equal(wordingAllows('Noor needs the access map: send it to them.',select(make(send,depend))),false);
assert.equal(broadAllows('The storage task and the reminder are the same thread.',[
  {text:'Review painting storage'},{text:'Send painting class reminder to Sam'},
],now),false);
const calendar = require('../../assets/calendar-nudge-policy.js');
assert.equal(calendar.writerTextIsBounded({label:'letter draft',deadlineLabel:'13:30',durationMinutes:35},
  'Your morning looks open around the letter draft, though the gaps before 13:30 are shorter than they first appear.'),false);
const notes=[{text:'Maybe review the score by 11:30'}];
assert.equal(require('../../assets/nudge-evidence.js').alternateAllows('You must read the score before lunch.',notes,now),false);
assert.equal(require('../../assets/nudge-evidence.js').alternateAllows('The score is on your list, with time to see what it needs.',notes,now),true);
assert.equal(require('../../assets/nudge-evidence.js').alternateAllows('The score is due at 11:30.',notes,now),false);
assert.equal(select(make({id:'goal',text:'Pick the print colour, aiming for legibility outdoors'})).kind,'choice');
assert.equal(broadAllows('A quick send to Ren.',[{text:'Send photo to Ren'}],now),false);
assert.equal(broadAllows('Check the lamp before anything else today.',[{text:'Check the lamp'}],now),false);
assert.equal(calendar.writerTextIsBounded({label:'garden layout',deadlineLabel:'14:30',durationMinutes:40},
  'Your calendar looks tight before 14:30, worth spotting the gap early for garden layout.'),false);
assert.equal(broadAllows('The lamp socket check comes before envelopes today.',[
  {text:'Verify the lamp socket type'},{text:'Buy envelopes'},
],now),false);
assert.equal(calendar.writerTextIsBounded({label:'transcript edit',deadlineLabel:'14:00',durationMinutes:40},
  "Your calendar's tighter than usual before 14:00, so the 40 uninterrupted minutes for the transcript edit might take some finding."),false);
assert.equal(broadAllows('Lamp socket first, then envelopes.',[{text:'Check lamp socket'},{text:'Buy envelopes'}],now),false);
assert.equal(broadAllows('The lamp socket needs checking before envelopes can wait any longer.',[
  {text:'Verify the lamp socket type'},{text:'Buy envelopes'},
],now),false);
assert.equal(broadAllows('There is no clock pushing you yet.',[{text:'Maybe check the quote before 14:00'}],now),false);
assert.equal(calendar.writerTextIsBounded({label:'transcript edit',deadlineLabel:'14:00',durationMinutes:40},
  'Your calendar looks tight before 14:00, but the 40 minutes the transcript edit needs is still yours to find.'),false);
assert.equal(calendar.writerTextIsBounded({label:'transcript edit',deadlineLabel:'14:00',durationMinutes:40},
  'The recorded Calendar gaps are shorter than the uninterrupted stretch transcript edit calls for.'),true);
assert.equal(broadAllows("Finding the extension cord and buying labels could be one errand trip if you're heading out today.",[
  {text:'Find the extension cord'},{text:'Buy more labels'},
],now),false);
assert.equal(broadAllows('Sorting the spare screws stands on its own today, no bigger project attached.',[
  {text:'Maybe give the framing plan 20 minutes before 15:10'},{text:'Sort the spare screws'},
],now),false);
assert.equal(calendar.writerTextIsBounded({label:'cover layout',deadlineLabel:'14:45',durationMinutes:40},
  "Today's a tighter fit than it looks — the 40 uninterrupted minutes cover layout needs may be the harder part to find."),false);
const {ordinaryChoices,offeredOrdinary,chosenOrdinary,qualifiedLine} = require('../../assets/nudge-evidence.js');
const list = (tasks,extra={})=>ordinaryChoices({tasks:tasks.map(text=>({text})),cards:[],now,...extra});
const separate = list(['Check floor tile samples','Send the floor plan to Lou']);
assert.equal(separate.bounded,true);
assert.equal(chosenOrdinary(separate.cards,{observation:'task-1',reading:'Lou is waiting.'}).line,
  'Your list names Lou as the recipient for the floor plan.');
assert.equal(chosenOrdinary(separate.cards,{observation:'not-a-real-id'}).id,'task-1');
assert.ok(!separate.cards.some(card=>card.line.includes('waiting')));
assert.equal(list(['Find the extension cord','Buy more labels']).bounded,false);
const tentative = list(['Maybe review the cabinet by 14:30']);
assert.equal(tentative.cards[0].kind,'tentative');
assert.ok(!tentative.cards[0].line.includes('14:30'));
assert.equal(list(['Send report before 08:15']).cards[0].kind,'orientation');
assert.equal(list(['Choose between the dark trim and the white trim']).cards[0].kind,'choice');
assert.equal(list(['Check whether the bulb is a short fitting']).cards[0].kind,'question');
assert.equal(list([],{review:{done:2}}).cards[0].kind,'review');
assert.equal(chosenOrdinary(list([]).cards,null),null);
assert.equal(qualifiedLine(actual),'You have already given “Sketch entryway shelves” some recorded focus.');
assert.equal(wordingAllows('Noor needs the access map this morning.',select(make(send,depend))),false);
assert.equal(calendar.fallbackLine({label:'Transcript edit',kind:'recorded-timing-clash',availability:'unknown'}),
  'Before the deadline, the recorded Calendar gaps are shorter than the uninterrupted stretch “Transcript edit” calls for.');
assert.equal(calendar.fallbackLine({label:'Transcript edit',availability:'unknown'}),'');
const uninterrupted = list(['Table layout needs 30 uninterrupted minutes; send before 14:15.']);
assert.equal(uninterrupted.cards[0].line,'“Table layout” calls for an uninterrupted stretch.');
assert.equal(uninterrupted.bounded,false);
assert.ok(!list(['Maybe the layout needs 30 uninterrupted minutes.']).cards.some(card=>card.kind==='continuity'));
assert.equal(list(Array.from({length:6},(_,index)=>'Fictional task '+index)).cards.at(-1).kind,'orientation');
assert.equal(broadAllows('Table layout needs 30 clear minutes before 14:15 today — worth blocking that stretch early.',
  [{text:'Table layout needs 30 uninterrupted minutes; send before 14:15.'}],now),false);
assert.equal(broadAllows("Print the agenda before the meeting catches you — it's a small thing that's easy to leave until the last minute.",
  [{text:'Print the next meeting agenda'}],now),false);
const unrelated = [{id:'send',text:'Send the draft card to Noor'},
  {id:'choice',text:'Choose between paper tags and wooden tags'}];
const makeChoices = (tasks,history=[],clock=now)=>ordinaryChoices({tasks,cards:[],now:clock,today,fingerprint,history});
const fresh = makeChoices(unrelated);
// Every unheard candidate is offered, in the shared order (the owner, 2026-12-10: weigh them against each other).
assert.deepEqual(offeredOrdinary(fresh.cards).map(card=>card.kind),['choice','recipient']);
assert.equal(chosenOrdinary(fresh.cards,{observation:'task-0'}).kind,'recipient'); // an offered pick is honoured
const priorLine = fresh.cards[0].line;
const priorChoice={surface:'morning nudge',date:'2026-12-06',text:priorLine};
assert.equal(chosenOrdinary(makeChoices(unrelated,[priorChoice]).cards,null).kind,'recipient');
assert.equal(chosenOrdinary(makeChoices(unrelated,[{...priorChoice,surface:'Sunday reflection'}]).cards,null).kind,'choice');
const tag=fresh.cards[0].key;
const reworded={...priorChoice,text:'Paper or wooden tags is an open choice.'};
reworded.observationChoice={key:tag,reading:fingerprint(JSON.stringify([reworded.date,reworded.text,tag]))};
assert.equal(chosenOrdinary(makeChoices([...unrelated].reverse(),[reworded]).cards,null).kind,'recipient');
assert.equal(chosenOrdinary(makeChoices([unrelated[0],{...unrelated[1],text:'Choose between paper tags and glass tags'}],[reworded]).cards,null).kind,'choice');
assert.equal(chosenOrdinary(makeChoices(unrelated,[{...priorChoice,date:'2026-11-27',reaction:'missed'}]).cards,null).kind,'recipient');
assert.equal(chosenOrdinary(makeChoices(unrelated,[{...priorChoice,date:'2026-11-27',reaction:'landed'}]).cards,null).kind,'choice');
assert.equal(chosenOrdinary(makeChoices(unrelated,fresh.cards.map(card=>({...priorChoice,text:card.line}))).cards,null).kind,'orientation');
assert.equal(chosenOrdinary(list(['Compare the green label with the gold label']).cards,null).kind,'comparison');
assert.equal(chosenOrdinary(list(['Check if the lamp base takes a small socket']).cards,null).kind,'question');
const finish = {id:'finish',text:'Compare wax with oil, aiming for durability outdoors.'};
const aim = makeChoices([finish]).cards[0];
assert.equal(aim.kind,'decision-aim');
assert.equal(aim.line,'For wax versus oil, your stated aim is durability outdoors.');
assert.equal(makeChoices([{...finish,text:'Compare Wax against Oil, aiming for durability outdoors'}]).cards[0].key,aim.key);
assert.notEqual(makeChoices([{...finish,text:'Compare wax with oil, aiming for easy cleaning.'}]).cards[0].key,aim.key);
assert.notEqual(makeChoices([{...finish,text:'Compare oil against wax, aiming for durability outdoors.'}]).cards[0].key,aim.key);
const pair = {id:'trim',text:'Choose between wood and metal, aiming to make the frame lighter.'};
assert.equal(select(make(pair)),null);
const original = makeChoices([pair]).cards[0];
const rearranged = {...pair,text:'Pick between metal or wood, aiming to make the frame lighter'};
assert.equal(makeChoices([rearranged]).cards[0].key,original.key);
const heard = {...priorChoice,text:original.line,
  observationChoice:{key:original.key,reading:fingerprint(JSON.stringify([priorChoice.date,original.line,original.key]))}};
assert.equal(chosenOrdinary(makeChoices([rearranged],[heard]).cards,null).kind,'orientation');
assert.equal(chosenOrdinary(makeChoices([{...rearranged,text:'Pick between metal or bamboo, aiming to make the frame lighter'}],[heard]).cards,null).kind,'decision-aim');
assert.equal(chosenOrdinary(makeChoices([{...finish,text:'Compare wax with oil'}, {id:'other',text:'Check whether the clips fit the narrow rail'}]).cards,null).kind,'question');

const pickup = {id:'pickup',text:'Pick up exhibition prints Fri 18:00'};
const cutoff = {id:'cutoff',text:'The only drop-off for exhibition prints closes Fri 17:00'};
const clashesFor = (tasks, clock=now, history=[]) => makeChoices(tasks,history,clock).cards;
const clash = (left,right,clock=now) => clashesFor([left,right],clock).find(row=>row.kind==='timing-conflict');
const timing = clash(pickup,cutoff);
assert.equal(timing.line,'For “exhibition prints” on Friday, the cutoff is 17:00 and pickup is at 18:00.');
assert.equal(clash({...pickup,text:'Collect the exhibition prints on Friday at 6pm'},cutoff).key,timing.key);
assert.notEqual(clash(pickup,{...cutoff,text:'The only drop-off for exhibition prints closes Fri 17:30'}).key,timing.key);
assert.match(clash({id:'available',text:'Proofs are available at 16:00 today'},
  {id:'courier',text:'Courier cutoff for proofs at 15:00 today'}).line,/cutoff is 15:00 and availability is at 16:00/);
assert.match(clash({id:'cables',text:'Collect cables Thursday after 5pm'},
  {id:'courier',text:'Cables go with courier, last pickup Thursday 4pm'}).line,/cutoff is 16:00 and pickup is after 17:00/);
assert.equal(clash({...pickup,text:'Maybe pick up exhibition prints Fri 18:00'},cutoff),undefined);
assert.equal(clash({...pickup,text:'Pick up exhibition prints next Fri 18:00'},cutoff),undefined);
assert.equal(clash({...pickup,text:'Pick up exhibition prints Thu 18:00'},cutoff),undefined);
assert.equal(clash({...pickup,text:'Pick up exhibition prints Fri 16:00'},cutoff),undefined);
assert.equal(clash({...pickup,text:'Pick up exhibition prints Fri 17:00'},cutoff),undefined);
assert.equal(clash({...pickup,text:'Pick up exhibition photos Fri 18:00'},cutoff),undefined);
assert.equal(clash(pickup,{...cutoff,text:'Confirm the drop-off for exhibition prints closes Fri 17:00'}),undefined);
assert.equal(clash(pickup,cutoff,+new Date(2026,11,11,17,1)),undefined);
assert.equal(clash(pickup,cutoff,+new Date(2026,11,12,9)),undefined);
assert.ok(!clashesFor([pickup,cutoff,{...pickup,id:'pickup-2',text:'Collect exhibition prints Fri 19:00'}])
  .some(row=>row.kind==='timing-conflict'));
const trialText = 'The drop-off closes before your pickup.';
for (const key of [timing.key,timing.legacyKey]) {
  const trialHistory = [{date:'2026-12-06',surface:'morning nudge',text:trialText,reaction:'missed',
    observationChoice:{key,reading:fingerprint(JSON.stringify(['2026-12-06',trialText,key]))}}];
  assert.equal(clashesFor([pickup,cutoff],now,trialHistory).find(row=>row.kind==='timing-conflict').repeated,true);
}
// Written deadlines, gathering every source, and voices keeping their facts (2026-12-10 review).
{
  const {readDeadline,deadlineCandidates,deadlineFallback,morningCandidates} = require('../../assets/nudge-evidence.js');
  const dec10 = +new Date(2026,11,10,0,56), dec10day='2026-12-10';
  const read = (text, at=dec10) => readDeadline(text, at);
  // One reader: day + month, weekdays, today/tomorrow, 12- and 24-hour clocks.
  assert.deepEqual(['subject','days','clock'].map(k=>read('Reset Claude before 10 Dec 10 PM')[k]),['Reset Claude',0,'10 PM']);
  assert.equal(read('Pay rent due Dec 10').days,0);
  assert.equal(read('Send invoice by Friday').days,1);
  assert.deepEqual([read('Call bank tomorrow by 9am').subject,read('Call bank tomorrow by 9am').clock],['Call bank','9 AM']);
  assert.equal(read('Submit form until 22:00 today').minute,22*60);
  // Not deadlines: a time with no day, tentative wording, a bare number.
  for (const text of ['Book dentist before 22:00','Maybe send deck by tomorrow','Send deck by tomorrow?','Call by 10'])
    assert.equal(read(text),null,text);
  // Past dates are passed, not next year; far-back dates roll to next year.
  assert.equal(read('Water plants by 5 Dec').passed,true);
  assert.equal(read('Renew passport by 2 Jan').date,'2027-01-02');
  assert.equal(readDeadline('Post cards by 1 Jan',+new Date(2026,11,31,8)).days,1);
  assert.equal(readDeadline('Reset Claude before 10 Dec 10 PM',+new Date(2026,11,10,22,30)).passed,true);

  // Only today or tomorrow becomes a candidate; Trello due dates count too.
  const deadlineTask = {id:'d',text:'Reset Claude before 10 Dec 10 PM'};
  const [due] = deadlineCandidates({tasks:[deadlineTask],now:dec10,fingerprint});
  assert.equal(due.line,'“Reset Claude” is due tonight at 10 PM.');
  assert.equal(deadlineCandidates({tasks:[{id:'x',text:'Renew passport by 12 Dec'}],now:dec10,fingerprint}).length,0);
  assert.equal(deadlineCandidates({cards:[{id:'c',text:'Ship the order',due:new Date(2026,11,11,15).toISOString()}],now:dec10,fingerprint})[0].line,
    '“Ship the order” is due tomorrow at 15:00.');
  // A stamped, unround Trello time is not presented as an appointment, and not as passed.
  assert.equal(deadlineCandidates({cards:[{id:'c',text:'Call the clinic',due:new Date(2026,11,10,21,7).toISOString()}],now:dec10,fingerprint})[0].line,
    '“Call the clinic” is due today.');
  assert.equal(deadlineCandidates({cards:[{id:'c',text:'Call the clinic',due:new Date(2026,11,10,21,30).toISOString()}],now:dec10,fingerprint})[0].line,
    '“Call the clinic” is due tonight at 21:30.');
  assert.equal(deadlineFallback({tasks:[deadlineTask],now:dec10}),'“Reset Claude” is due tonight at 10 PM.');
  assert.equal(deadlineFallback({tasks:[{id:'n',text:'Sort the spare screws'}],now:dec10}),'');

  // The Dec 10 morning: a deadline tonight and a task with recorded focus are both offered,
  // the deadline first; nothing is decided before the chooser weighs them.
  const focused = {id:'f',text:'Charge curtain sliders',focusSessions:1,lastActive:dec10-3600000};
  const morning = morningCandidates({tasks:[focused,deadlineTask],now:dec10,today:dec10day,fingerprint,history:[]});
  const offered = offeredOrdinary(morning.cards);
  assert.deepEqual(offered.slice(0,2).map(card=>card.kind),['deadline','recorded-focus']);
  assert.equal(offered.filter(card=>card.kind==='listed').some(card=>card.basis.includes('Reset Claude')),false,'no duplicate listing');
  assert.equal(chosenOrdinary(morning.cards,{observation:'typed-0'}).kind,'recorded-focus','the chooser may pick another candidate');
  assert.equal(chosenOrdinary(morning.cards,{observation:'unknown'}).kind,'deadline','an unknown pick falls to the deadline');
  // A pool pattern joins the same list; the cap never drops a deadline.
  const withPool = morningCandidates({tasks:[focused,deadlineTask],now:dec10,today:dec10day,fingerprint,history:[],pool:{insight:'A pattern.'}});
  assert.ok(withPool.cards.some(card=>card.source==='pool'));
  const crowded = Array.from({length:8},(_,i)=>({id:'t'+i,text:'Send the draft '+i+' to Noor'}));
  assert.ok(morningCandidates({tasks:[...crowded,deadlineTask],now:dec10,today:dec10day,fingerprint,history:[]}).cards.some(card=>card.kind==='deadline'));
  // A deadline heard yesterday is not offered again; tomorrow's becomes today's and is new.
  const heardDeadline = {surface:'morning nudge',date:'2026-12-09',text:due.line,observationChoice:{key:due.key,
    reading:fingerprint(JSON.stringify(['2026-12-09',due.line,due.key]))}};
  assert.equal(offeredOrdinary(morningCandidates({tasks:[deadlineTask],now:dec10,today:dec10day,fingerprint,history:[heardDeadline]}).cards)[0].kind!=='deadline',true);

  // Voices keep the fact: the Dec 10 Wizard line hid "recorded focus" and is rejected.
  const focusCard = {kind:'focus',subject:'Charge curtain sliders',facts:['The person has previously recorded focus on this task.']};
  assert.equal(wordingAllows('The morning light settles quietly, and I see "Charge curtain sliders" has crossed your path before, like a familiar spell.',focusCard),false);
  assert.equal(wordingAllows('“Charge curtain sliders” already holds some of your recorded focus, a quiet thread to pick up.',focusCard),true);
  assert.equal(wordingAllows('“Return the lamp” came back from Soon this week.',{kind:'return',subject:'Return the lamp'}),true);
  assert.equal(wordingAllows('“Return the lamp” is with you again.',{kind:'return',subject:'Return the lamp'}),false);
  // Deadline lines name the task and its stated time, and stay calm.
  const deadlineCard = due.typed;
  assert.equal(wordingAllows('“Reset Claude” waits for you tonight, by 10 PM.',deadlineCard),true);
  assert.equal(wordingAllows('“Reset Claude” is due tonight.',deadlineCard),true);
  assert.equal(wordingAllows('“Reset Claude” is on your list.',deadlineCard),false,'no stated time');
  for (const line of ['Do “Reset Claude” first, it is due tonight.','Don’t forget “Reset Claude” tonight.','“Reset Claude” is urgent tonight.','Put “Reset Claude” at the top of your list for tonight.'])
    assert.equal(wordingAllows(line,deadlineCard),false,line);
  // Trial slips (2026-12-10): a free-time claim and "has a due" fall back to the plain line.
  for (const line of ['“Reset Claude” waits until 10 PM tonight, sir — the morning, at least, remains entirely unclaimed.',
    '“Reset Claude” has a due tonight at 10 PM.','“Reset Claude” is due tonight, so the day is free until then.'])
    assert.equal(wordingAllows(line,deadlineCard),false,line);
  assert.equal(qualifiedLine(deadlineCard),'“Reset Claude” is due tonight at 10 PM.');
}

// The whole list is weighed (2026-12-13): a recorded fact never hides the plain tasks,
// plain tasks carry how long they have waited, and a habit's daily step is not offered.
{
  const {morningCandidates,offeredOrdinary,namesSubject} = require('../../assets/nudge-evidence.js');
  const list=[{id:'manual_'+(now-13*day),text:'Fix the hallway lamp',lastActive:now-2*day},
    {id:'manual_'+(now-day),text:'Plan bookshelf repairs',focusSessions:2,lastActive:now-day},
    {id:'habit_task_h1::'+today,text:'At midday, do 10 squats.',createdAt:now-day}];
  const halfDone=[{id:'card_1',text:'Sort the storage room',checklist:{done:4,total:9}}];
  const result=morningCandidates({tasks:list,cards:halfDone,now,today,history:[],fingerprint,freshCards:true});
  const offered=offeredOrdinary(result.cards);
  const plain=offered.filter(card=>card.kind==='listed');
  assert.ok(offered.some(card=>card.kind==='checklist') && offered.some(card=>card.kind==='recorded-focus'),'recorded facts are offered');
  assert.ok(plain.some(card=>/On the list 13 days\. Last focus session 2 days ago; progress unknown\./.test(card.basis)),'a plain task is offered with how long it has waited');
  assert.ok(!offered.some(card=>/squats/.test(card.basis)),'a habit step is not a commitment to weigh');
  assert.ok(namesSubject('Your Lumen bookkeeping has had some focus.','Lumen: Optimise further the bookkeeping'),'a natural name is recognisable');
  assert.ok(!namesSubject('The shelves had some focus.','Lumen: Optimise further the bookkeeping'),'another task is not');
}

// Voiced lines about a plain item (2026-12-13 live trial on the real list).
{
  const {listedAllows} = require('../../assets/nudge-evidence.js');
  const item={subject:'Fix the hallway lamp',basis:'Task: “Fix the hallway lamp”. On the list 13 days. Last focus session 2 days ago; progress unknown.'};
  assert.ok(listedAllows('The hallway lamp has waited thirteen days, with a focus session two days ago.',item),'numbers in words that match the facts');
  assert.ok(listedAllows('The lamp has sat on the list 13 days.',item),'a distinctive shortened name');
  assert.ok(!listedAllows('The hallway lamp has sat twelve days.',item),'a number that is not a fact');
  assert.ok(!listedAllows('The hallway lamp has sat 13 days with two days of progress to show.',item),'progress is unknown');
  assert.ok(!listedAllows('The hallway lamp got two days of actual attention, just unfinished.',item),'attention and unfinished claim progress');
  assert.ok(!listedAllows('The porch has waited 13 days.',item),'another item');
}

console.log('Typed state, timing clashes, freshness, novelty, broad fallback, deadline and gathering checks passed.');
