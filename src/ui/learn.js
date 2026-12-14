// The keyboard course: guided tour, find-the-key quiz, letter groups and lesson introductions.
const fingerCodes=f=>ROWS.slice(1).flat().filter(c=>FINGERS[c]===f);
const lettersOn=(lang,codes)=>codes.map(c=>layout(lang).map[c][0]).filter(isLetter);
const showCh=(lang,c)=>lang==='en'&&isLetter(c)?c.toUpperCase():c;
const HOME=['KeyA','KeyS','KeyD','KeyF','KeyJ','KeyK','KeyL','Semicolon'];

// guided tour
function tourSteps(lang){
 const m=layout(lang).map,rev=layout(lang).rev,at=c=>rev[c].code,nm=c=>`<b><bdi>${esc(showCh(lang,m[c][0]))}</bdi></b>`,list=a=>a.map(nm).join(' ');
 const t=[
  {h:L('Find the two bumps','שתי הבליטות'),p:L(`Two keys in the middle row have a small ridge: ${nm('KeyF')} and ${nm('KeyJ')}. Put your index fingers there.`,`בשורה האמצעית יש בליטה קטנה בשני מקשים: ${nm('KeyF')} ו־${nm('KeyJ')}. שם מקום האצבעות, וכך אפשר למצוא את המקום בלי להביט.`),c:['KeyF','KeyJ']},
  {h:L('The home row','שורת הבית'),p:L(`Keep four fingers of each hand on these keys: ${list(HOME)}. Return here after every key.`,`ארבע אצבעות מכל יד נחות על שמונה מקשים: ${list(HOME)}. אחרי כל הקשה חוזרת האצבע למקומה.`),c:HOME},
  {h:L('The space bar','מקש הרווח'),p:L('Press the space bar with either thumb.','הרווח נעשה באגודל, של איזו יד שנוח.'),c:['Space']}];
 for(let f=0;f<8;f++){const cs=fingerCodes(f);t.push({h:L(...FINGER_NAMES[f]),p:L(`This finger covers ${list(cs)}. Press each one and come back to the home row.`,`אצבע זו ממונה על ${list(cs)}. יש להקיש על כל אחד ולחזור לשורת הבית.`),c:cs});}
 t.push({h:L('The top row','השורה העליונה'),p:L('Reach up from the home row without moving your hand.','האצבע עולה משורת הבית, והיד עומדת במקומה.'),c:ROWS[1]},
  {h:L('The bottom row','השורה התחתונה'),p:L('Reach down from the home row.','האצבע יורדת ונכפפת כלפיך.'),c:ROWS[3]},
  {h:L('The number row','שורת המספרים'),p:L('Each finger types the numbers above it.','כאן צריך להגביה יותר. כל אצבע עולה למספר שמעליה.'),c:ROWS[0].slice(1,11)},
  {h:'Shift',p:L('Hold Shift with the little finger of the opposite hand: left Shift for right-hand keys, and right Shift for left-hand keys.','את Shift לוחצים בזרת של היד שכנגד.'),c:['ShiftLeft','ShiftRight']});
 if(lang==='he')t.push(
  {h:L('The five final letters','אותיות סופיות'),p:L('Each final letter has a key of its own, separate from its regular form.','לכל אות סופית מקש משלה.'),c:[...FINALS].map(at)},
  {h:L('Hebrew punctuation','סימני הפיסוק'),p:L('The comma is next to Enter, the period is at the end of the bottom row, and the geresh is on W.','הפסיק ליד Enter, הנקודה בסוף השורה התחתונה, והגרש במקש W.'),c:[',','.',"'"].map(at)});
 return t;}
function tour(lang,i=0){
 go('learn');const T=tourSteps(lang),s=T[i];
 V().innerHTML=head(L('The keyboard','המקלדת'),`${langName(lang)} · <bdi>${i+1} / ${T.length}</bdi>`,`<button class="btn sm" id="back">✕ ${L('Leave','יציאה')} (Esc)</button>`)
  +`<div class="card"><h1>${s.h}</h1><p style="font-size:17px;min-height:52px">${s.p}</p><div class="row"><button class="btn" id="pv" ${i?'':'disabled'}>${L('Previous','הקודם')}</button><button class="btn pri" id="nx">${i+1<T.length?L('Next (Enter)','הבא (Enter)'):L('Now find the keys','עכשיו למצוא את המקשים')}</button></div></div>${keyboardHTML(lang)}${handsHTML()}`;
 $('.kb').classList.add('dim');Hands.init();
 const todo=new Set(s.c);
 s.c.forEach(c=>{$$(`.key[data-code="${c}"]`).forEach(k=>k.classList.add('lit'));const f=c==='ShiftLeft'?0:c==='ShiftRight'?7:FINGERS[c];$$(`.fg[data-f="${f}"]`).forEach(x=>x.classList.add('on'));});Hands.restack();
 $('#fname').textContent=L('Try them: press each lit key','יש להקיש על כל מקש מואר');
 const next=()=>i+1<T.length?tour(lang,i+1):quizSetup(lang);
 $('#pv').onclick=()=>tour(lang,i-1);$('#nx').onclick=next;$('#back').onclick=()=>go('learn');
 keyHandler=e=>{
  if(e.key==='Escape')return go('learn');
  if(e.key==='Enter'){if(e.target.closest?.('button'))return;e.preventDefault();if(!e.repeat)next();return;}
  if(e.code==='Space'||e.code==='Quote'||e.code==='Slash'||e.code==='Backspace')e.preventDefault();
  if(e.repeat)return;
  if(s.c.includes(e.code))Hands.pose(e.code);
  if(todo.delete(e.code)){flash(e.code,true);$(`.key[data-code="${e.code}"]`)?.classList.add('done');beep('key');if(!todo.size){$('#fname').textContent=L('All of them. Press Enter to go on.','יפה! Enter להמשך.');beep('win');}}
  else if(!s.c.includes(e.code)&&$(`.key[data-code="${e.code}"]`)){flash(e.code,false);beep('err');}};
 document.activeElement?.blur();}

// find the key
const QUIZ=[['home','Home row','שורת הבית'],['top','Top row','שורה עליונה'],['bottom','Bottom row','שורה תחתונה'],['letters','All letters','כל האותיות'],['all','Letters, numbers and signs','הכל']];
function quizChars(lang,kind){
 const m=layout(lang).map,row=r=>ROWS[r].map(c=>m[c][0]).filter(isLetter),num=ROWS[0].slice(1,11).map(c=>m[c][0]);
 if(kind==='all')return[...allLetters(lang),...num,'.',',','?','!'];
 return kind==='home'?row(2):kind==='top'?row(1):kind==='bottom'?row(3):allLetters(lang);}
function quizSetup(lang){
 go('learn');
 V().innerHTML=head(L('Find the key','מצא את המקש'),L('The letters are hidden. Press the key you are asked for.','האותיות נעלמו. יש להקיש על המקש המבוקש.'),`<button class="btn sm" id="back">✕ ${L('Leave','יציאה')} (Esc)</button>`)+`<div class="lessons">${QUIZ.map(q=>{const b=P().best['find:'+layoutId(lang)+':'+q[0]];return `<button class="les" data-q="${q[0]}"><span class="nm">${L(q[1],q[2])}</span><small>${b?L('Best: ','השיא: ')+`<bdi>${b} / 20</bdi>`:L('Not tried yet','עדיין לא')}</small></button>`;}).join('')}</div>`;
 $('#back').onclick=()=>go('learn');on('[data-q]',b=>quiz(lang,b.dataset.q));
 keyHandler=e=>{if(e.key==='Escape')go('learn');};}
function quiz(lang,kind){
 go('learn');const set=quizChars(lang,kind),N=20;let q=[],n=0,first=0,missed=false;
 while(q.length<N){const c=pick(set);if(c!==q.at(-1))q.push(c);}
 V().innerHTML=head(L('Find the key','מצא את המקש'),langName(lang),`<button class="btn sm" id="back">✕ ${L('Leave','יציאה')} (Esc)</button>`)+`<div class="card" style="text-align:center"><div id="qc" style="font-size:72px;font-weight:600;line-height:1.3"></div><div class="mut" id="qn"></div></div>${keyboardHTML(lang)}${handsHTML()}`;
 $('.kb').classList.add('blank');Hands.init();$('#back').onclick=()=>quizSetup(lang);document.activeElement?.blur();
 const t0=performance.now();
 const show=()=>{missed=false;Hands.pose(null);$$('.key.next').forEach(k=>k.classList.remove('next'));$$('.fg.on').forEach(k=>k.classList.remove('on'));$('#fname').textContent='';$('#qc').textContent=showCh(lang,q[n]);$('#qn').innerHTML=`<bdi>${n+1} / ${N}</bdi>`;};
 show();
 keyHandler=e=>{
  if(e.key==='Escape')return quizSetup(lang);
  const ch=charFor(e,lang);if(ch===null||e.repeat)return;e.preventDefault();
  if(ch.toLowerCase()!==q[n]){if(!missed){missed=true;showNext(lang,q[n]);}flash(e.code,false);beep('err');return;}
  if(!missed)first++;flash(e.code,true);beep('key');
  if(++n<N)return show();
  const id='find:'+layoutId(lang)+':'+kind,sec=(performance.now()-t0)/1000;P().best[id]=Math.max(P().best[id]||0,first);save();beep('win');
  V().innerHTML=`<div class="card" style="max-width:520px;margin:50px auto;text-align:center"><h1>${first>=18?L('Well done!','יפה מאד!'):L('Getting there','הולך ומתקדם')}</h1><div class="tile"><b><bdi>${first} / ${N}</bdi></b>${L('found on the first try','בפעם הראשונה')}</div><p class="mut">${(sec/N).toFixed(1)} ${L('seconds per key','שניות למקש')}</p><button class="btn pri" id="re">${L('Again','עוד פעם')}</button> <button class="btn" id="bk">${L('Back','חזרה')}</button></div>`;
  $('#re').onclick=()=>quiz(lang,kind);$('#bk').onclick=()=>quizSetup(lang);
  keyHandler=x=>{if(x.key==='Escape')quizSetup(lang);};};}

// letter groups
// chars: single letters to mix. pats: letter combinations; at: where in a word they must appear.
function groups(lang){
 const f=i=>({chars:lettersOn(lang,fingerCodes(i)),name:L(...FINGER_NAMES[i])}),row=r=>lettersOn(lang,ROWS[r]),hand=a=>a.flatMap(i=>lettersOn(lang,fingerCodes(i)));
 const g=[
  [L('By finger','לפי אצבעות'),Array.from({length:8},(_,i)=>({id:'f'+i,...f(i)}))],
  [L('By hand','לפי ידים'),[{id:'hl',name:L('Left hand','יד שמאל'),chars:hand([0,1,2,3]),pure:true},{id:'hr',name:L('Right hand','יד ימין'),chars:hand([4,5,6,7]),pure:true}]],
  [L('By row','לפי שורות'),[2,1,3].map(r=>({id:'r'+r,name:[,L('Top row','שורה עליונה'),L('Home row','שורת הבית'),L('Bottom row','שורה תחתונה')][r],chars:row(r),pure:true}))]];
 if(lang==='en')g.push(
  ['Letters that go together',[{id:'c1',name:'Common pairs',pats:'th he in er an re on at en nd'.split(' ')},{id:'c2',name:'Sounds',pats:'ch sh th wh ck qu ng'.split(' ')},{id:'c3',name:'Vowel teams',pats:'ea ee oo ou ai ow ay ie'.split(' ')},{id:'c4',name:'Double letters',pats:'ll ss ee oo tt ff pp rr'.split(' ')}]],
  ['Word parts',[{id:'p1',name:'Beginnings',pats:'un re be con pro in'.split(' '),at:'start'},{id:'p2',name:'Endings',pats:'ing ed er ly tion est'.split(' '),at:'end'}]]);
 else{
  const ab='אבגד הוזח טיכל מנסע פצקר שת'.split(' ');
  g.push([L('Alef-beis order','סדר האל"ף בי"ת'),ab.map((x,i)=>({id:'a'+i,name:'',chars:[...x]}))],
  [L('Look-alike letters','אותיות דומות'),['בכ','דר','הח','וזן','םס','טמ','גנ','עצ'].map((x,i)=>({id:'l'+i,name:'',chars:[...x]}))],
  [L('Sound-alike letters','אותיות דומות בקול'),['אע','טת','כק','חכ','סש'].map((x,i)=>({id:'s'+i,name:'',chars:[...x]}))],
  [L('Regular and final forms','כפופות ופשוטות'),['כך','מם','נן','פף','צץ'].map((x,i)=>({id:'e'+i,name:'',chars:[...x]}))],
  [L('Word parts','חלקי התיבה'),[{id:'p1',name:L('Prefixes (משה וכלב)','אותיות משה וכלב'),pats:[...'משהוכלב'],at:'start'},{id:'p2',name:L('Plural endings','סופי רבים'),pats:['ים','ות'],at:'end'},{id:'p3',name:L('Possessive endings','סופי כינויים'),pats:['ך','יך','כם','הם','נו','תי'],at:'end'}]]);}
 if(lang==='he')g.push([L('Nekudos (right Alt + key)','נקודות (Alt ימני)'),nikudGroups()]);
 else if(layoutId(lang)==='qwerty')g.push(['For programmers',[{id:'code',name:'Symbols and code',code:true}]]);
 return g;}
function groupWords(lang,g){
 const all=WORDS(lang);
 if(g.pats)return all.filter(w=>w.length>2&&g.pats.some(p=>g.at==='start'?w.startsWith(p):g.at==='end'?w.endsWith(p):w.includes(p)));
 const own=wordsFrom(lang,new Set(g.chars));if(g.pure&&own.length>=12)return own;
 return all.filter(w=>w.length<9&&g.chars.some(c=>w.includes(c)));}
function groupSteps(lang,g){
 if(g.marks)return nikudSteps(g);
 if(g.code)return shuffle(CODE).slice(0,4);
 const ws=groupWords(lang,g),take=n=>{let out=[];while(out.length<n)out.push(...shuffle(ws));return out.slice(0,n).join(' ');};
 const warm=g.pats?shuffle([...g.pats,...g.pats,...g.pats]).join(' '):g.chars.length===1?drill([...g.chars,...g.chars]):drill(g.chars);
 return[warm,take(16),take(22)];}
const groupLabel=(lang,g)=>g.marks?g.marks.slice(0,6).map(m=>'\u25cc'+m).join(' '):g.code?'{ } [ ] ( ) ; =':g.pats?g.pats.join(' '):g.chars.map(c=>showCh(lang,c)).join(' ');
function startGroup(lang,g){
 go('learn');
 typePage({title:(g.name?g.name+': ':'')+groupLabel(lang,g),sub:langName(lang),steps:groupSteps(lang,g),lang,type:'group',back:'learn',again:()=>startGroup(lang,g),
  finish:r=>{const st=starsFor(r.wpm,r.acc),id=layoutId(lang)+':'+g.id;P().groups[id]=Math.max(st,P().groups[id]||0);return{stars:st};}});}

function learnView(){
 const lang=S().lang,G=groups(lang);
 V().innerHTML=head(L('Keyboard and letter groups','המקלדת וקבוצות האותיות'),'',langSeg())
 +`<div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(290px,1fr))"><div class="card"><h1>${L('Learn the keyboard','לימוד המקלדת')}</h1><p class="mut">${L('Where each key is and which finger presses it.','היכן כל מקש, ואיזו אצבע ממונה עליו.')}</p><button class="btn pri" id="tr">${L('Start the tour','התחל')}</button></div><div class="card"><h1>${L('Find the key','מצא את המקש')}</h1><p class="mut">${L('Find each letter on a blank keyboard.','מקלדת חלקה. האם תמצא כל אות מהזכרון?')}</p><button class="btn pri" id="qz">${L('Start','התחל')}</button></div></div>`
 +G.map(([t,a],gi)=>`<h2>${t}</h2><div class="lessons">${a.map((g,i)=>`<button class="les" data-g="${gi}" data-i="${i}">${g.name?`<small>${g.name}</small>`:''}<span class="nm" dir="${lang==='he'?'rtl':'ltr'}" style="font-size:${groupLabel(lang,g).length>16?14:20}px">${esc(groupLabel(lang,g))}</span><span class="stars">${stars(P().groups[layoutId(lang)+':'+g.id]||0)}</span></button>`).join('')}</div>`).join('');
 bindLang();$('#tr').onclick=()=>tour(lang);$('#qz').onclick=()=>quizSetup(lang);
 on('[data-g]',b=>startGroup(lang,G[+b.dataset.g][1][+b.dataset.i]));}

// new keys shown before a lesson
function lessonIntro(lang,i,begin){
 const l=LESSONS[lang][i],cs=l.codes?charsOf(l.codes,lang):l.finals?[...FINALS]:l.chars?[...l.chars]:null;
 if(!cs)return begin();
 let n=0;
 V().innerHTML=head(L('New keys','מקשים חדשים'),L('Lesson ','שיעור ')+(i+1)+' · '+langName(lang),`<button class="btn sm" id="sk">${L('Skip (Enter)','דילוג (Enter)')}</button><button class="btn sm" id="back">✕ ${L('Leave','יציאה')} (Esc)</button>`)
  +`<div class="card" style="text-align:center"><div dir="${lang==='he'?'rtl':'ltr'}" class="row" style="justify-content:center;gap:26px">${cs.map(c=>`<span class="newch">${esc(showCh(lang,c))}</span>`).join('')}</div><div id="it" style="font-size:17px;margin-top:8px"></div></div>${keyboardHTML(lang)}${handsHTML()}`;
 const show=()=>{$$('.newch').forEach((x,j)=>{x.classList.toggle('on',j===n);x.classList.toggle('done',j<n);});showNext(lang,cs[n]);const r=layout(lang).rev[cs[n]];$('#it').innerHTML=`${L('Press','יש להקיש')} <b><bdi>${esc(showCh(lang,cs[n]))}</bdi></b> · ${L(...FINGER_NAMES[FINGERS[r.code]])}${r.shift?' + Shift':''}`;};
 Hands.init();$('#sk').onclick=begin;$('#back').onclick=()=>go('lessons');document.activeElement?.blur();show();
 keyHandler=e=>{
  if(e.key==='Escape')return go('lessons');
  if(e.key==='Enter'){if(e.target.closest?.('button'))return;e.preventDefault();return begin();}
  const ch=charFor(e,lang);if(ch===null||e.repeat)return;e.preventDefault();
  if(ch!==cs[n]){flash(e.code,false);return beep('err');}
  beep('key');if(++n<cs.length)show();else begin();};}
