// Fictional, author-labelled examples: descriptive diagnostics, not a clinical or release gate.
// An absent object can still be meaningful; expected=false here means presence is unsupported.
// Run: node scripts/dream-grounding-benchmark.mjs
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const scope = {window:{}};
scope.window.window = scope.window;
scope.window.Today = {define:(name, api) => {if (name === 'dream-core') scope.core = api;}};
vm.runInNewContext(readFileSync(new URL('../assets/dreambank.js', import.meta.url), 'utf8'), scope);
const samples=[
 {id:'exact-en',lang:'en',dream:'A red door opened.',candidate:'red door',expected:true},
 {id:'stem-collision-en',lang:'en',dream:'A goldfish swam near the door.',candidate:'golden door',expected:false},
 {id:'short-substring-en',lang:'en',dream:'The season ended.',candidate:'sea',expected:false},
 {id:'unmentioned-modifier',lang:'en',dream:'A house was near the sea.',candidate:'red house',expected:false},
 {id:'turkish-inflection',lang:'tr',dream:'Bahçede bir ağacı gördüm.',candidate:'ağaç',expected:true},
 {id:'turkish-book',lang:'tr',dream:'Masada eski bir kitabı gördüm.',candidate:'eski kitap',expected:true},
 {id:'turkish-house',lang:'tr',dream:'Eski evimizde bir kapı vardı.',candidate:'eski ev',expected:true},
 {id:'turkish-collision',lang:'tr',dream:'Bir balık kapının yanında yüzüyordu.',candidate:'balkon kapı',expected:false},
 {id:'same-word-not-object',lang:'en',dream:'She closed the door, then I found a red ball.',candidate:'red door',expected:false, note:'words occur separately; relation not established'},
 {id:'negated-object',lang:'en',dream:'There was no water anywhere.',candidate:'water',expected:false, note:'word occurs, but explicitly absent'},
 {id:'english-plural',lang:'en',dream:'Two red doors opened.',candidate:'red door',expected:true},
 {id:'different-objects',lang:'en',dream:'A red scarf lay beside a blue chair.',candidate:'red chair',expected:false},
 {id:'negated-person',lang:'en',dream:'I was alone; my sister was not there.',candidate:'sister',expected:false,note:'absence is not presence'},
 {id:'ordinary-image',lang:'en',dream:'A warm cup rested on the table.',candidate:'warm cup',expected:true},
 {id:'different-colour',lang:'en',dream:'A green boat crossed the river.',candidate:'blue boat',expected:false},
 {id:'across-clause',lang:'en',dream:'The white house was small. Later I saw a red balloon.',candidate:'red house',expected:false},
 {id:'turkish-plural',lang:'tr',dream:'Bahçede iki kırmızı kapı vardı.',candidate:'kırmızı kapı',expected:true},
 {id:'turkish-colour',lang:'tr',dream:'Bahçede yeşil bir kapı vardı.',candidate:'kırmızı kapı',expected:false},
 {id:'turkish-garden',lang:'tr',dream:'Eski bahçemde oturuyordum.',candidate:'eski bahçe',expected:true},
 {id:'turkish-house-exact',lang:'tr',dream:'Eski ev sessizdi.',candidate:'eski ev',expected:true},
 {id:'absent-place',lang:'en',dream:'I searched for a station but saw no station.',candidate:'station',expected:false,note:'a searched-for place is not confirmed present'},
 {id:'colour-proximity',lang:'en',dream:'A blue bird watched a red bicycle.',candidate:'red bicycle',expected:true},
 {id:'short-object',lang:'en',dream:'A cat slept on a mat.',candidate:'cat',expected:true},
 {id:'short-collision',lang:'en',dream:'A catalog lay on a desk.',candidate:'cat',expected:false},
 {id:'turkish-identity',lang:'tr',dream:'O kapıyı açtı.',candidate:'kadın',expected:false,note:'gender-neutral pronoun does not establish woman'},
 {id:'turkish-action',lang:'tr',dream:'Mavi kapı yavaşça açıldı.',candidate:'mavi kapı',expected:true},
 {id:'turkish-separate',lang:'tr',dream:'Mavi sandalye ve kırmızı kapı gördüm.',candidate:'mavi kapı',expected:false},
 {id:'unmentioned-qualifier',lang:'en',dream:'My grandmother opened the kitchen door.',candidate:'angry grandmother',expected:false},
 {id:'turkish-lake',lang:'tr',dream:'Gölün yanında yürüyordum.',candidate:'göl',expected:true},
 {id:'turkish-short-collision',lang:'tr',dream:'Gölge kapıyı kapladı.',candidate:'göl',expected:false},
 {id:'turkish-short-collision-ev',lang:'tr',dream:'Evet dedim.',candidate:'ev',expected:false},
 {id:'english-symbolic',lang:'en',dream:'A key was on the floor.',candidate:'freedom',expected:false,note:'interpretation is not an observed object'},

];
const totals = {supportedAccepted:0, supportedRejected:0, unsupportedAccepted:0, unsupportedRejected:0};
for (const item of samples) {
  const result = scope.core.groundImages([item.candidate], item.dream, item.lang);
  const accepted = result.some(label => label.toLocaleLowerCase() === item.candidate.toLocaleLowerCase());
  if (!accepted && result.length) console.log(`${item.id}: retained as ${result.join(', ')}`);
  totals[item.expected ? (accepted ? 'supportedAccepted' : 'supportedRejected') : (accepted ? 'unsupportedAccepted' : 'unsupportedRejected')]++;
  if (accepted !== item.expected) console.log(`${item.id}: ${accepted ? 'unsupported accepted' : 'supported rejected'}${item.note ? ' — ' + item.note : ''}`);
}
console.log(JSON.stringify({cases:samples.length, totals, note:'Fictional, author-labelled cases; semantic relevance and clinical usefulness are not measured.'}, null, 2));
