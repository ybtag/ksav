// Navigation shell, the typing screen, lessons, tests and games.
let view='home',active=null,keyHandler=null,cleanup=null;
const app=$('#app');
function toast(t){const d=document.createElement('div');d.textContent=t;$('#toasts').append(d);setTimeout(()=>d.remove(),3200);}
const langName=l=>l==='he'?L('Lashon Hakodesh','לשון הקודש'):L('English','אנגלית');
const stars=n=>'★'.repeat(n)+'☆'.repeat(3-n);
const mmss=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
const NAV=[['home','⌂','Home','בית'],['learn','⌨','Keyboard','מקלדת'],['lessons','✎','Lessons','שיעורים'],['practice','◎','Weak keys','חיזוק'],['test','◷','Speed test','מבחן'],['texts','❏','Texts','מקורות'],['games','♞','Games','משחקים'],['stats','▤','Progress','התקדמות'],['awards','★','Awards','עיטורים']];
function applyTheme(){
 const s=S(),dark=s.theme==='dark'||(s.theme==='system'&&matchMedia('(prefers-color-scheme: dark)').matches);
 const r=document.documentElement;r.dataset.theme=dark?'dark':'light';r.lang=s.uiLang;r.dir=s.uiLang==='he'?'rtl':'ltr';r.classList.toggle('sefer',s.sefer);r.dataset.caret=s.caret;r.style.setProperty('--fade',s.fade+'%');r.style.setProperty('--fs',s.fontSize+'px');
 host?.postMessage({cmd:'theme',dark});}
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>DB&&applyTheme());
function go(v,...a){
 if(active){active.stop();save();}
 active=null;keyHandler=null;cleanup?.();cleanup=null;view=v;applyTheme();
 const btn=(id,ic,t)=>`<button data-go="${id}" class="${v===id?'on':''}" title="${t}"><span class="ic">${ic}</span><span class="tx">${t}</span></button>`;
 app.innerHTML=`<nav><div class="logo">Ksav<span>כתב</span></div>${NAV.map(([id,ic,en,he])=>btn(id,ic,L(en,he))).join('')}<div class="grow"></div>${btn('profiles','☺',esc(P().name))}${btn('settings','⚙',L('Settings','הגדרות'))}</nav><main><div class="wrap" id="v"></div></main>`;
 $$('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));
 VIEWS[v](...a);}
const V=()=>$('#v');
const on=(sel,f,ev='click')=>$$(sel,V()).forEach(b=>b.addEventListener(ev,e=>f(b,e)));
const langSeg=()=>`<div class="seg" role="group">${['en','he'].map(l=>`<button data-lang="${l}" class="${S().lang===l?'on':''}" aria-pressed="${S().lang===l}">${langName(l)}</button>`).join('')}</div>`;
const bindLang=()=>on('[data-lang]',b=>{S().lang=b.dataset.lang;save();go(view);});
const head=(t,sub='',right='')=>`<div class="row" style="margin-bottom:18px"><div><h1>${t}</h1><div class="mut">${sub}</div></div><div class="sp"></div>${right}</div>`;

// keyboard and hands
function keyboardHTML(lang,heat){
 const m=layout(lang).map,en=LAYOUTS.qwerty.map;
 const key=c=>{const ch=m[c][0],sh=m[c][1],up=isLetter(ch)&&lang==='en'?ch.toUpperCase():ch;
  const corner=lang==='he'?(isLetter(en[c][0])?en[c][0].toUpperCase():sh):(isLetter(ch)?'':sh);
  return `<div class="key${c==='KeyF'||c==='KeyJ'?' bump':''}" data-code="${c}" style="--fc:var(--f${FINGERS[c]});${heat?'--h:'+(heat[ch]||0):''}" ${heat?`title="${esc(up)}: ${heat[ch+'_t']||'-'}"`:''}>${esc(up)}${corner?`<small>${esc(corner)}</small>`:''}</div>`;};
 const w=(t,px,code)=>`<div class="key wide" style="width:${px}px" ${code?`data-code="${code}"`:''}>${t}</div>`;
 return `<div class="kb${heat?' heat':''}" aria-hidden="true"><div class="kr">${ROWS[0].map(key).join('')}${w('⌫',88)}</div><div class="kr">${w('Tab',66)}${ROWS[1].map(key).join('')}</div><div class="kr">${w('Caps',80)}${ROWS[2].map(key).join('')}${w('Enter',100)}</div><div class="kr">${w('Shift',106,'ShiftLeft')}${ROWS[3].map(key).join('')}${w('Shift',124,'ShiftRight')}</div><div class="kr" style="justify-content:center">${w('',320,'Space')}${lang==='he'?w('AltGr',62,'AltRight'):''}</div></div>`;}
function handsHTML(onKeyboard=true){
 if(S().hands==='off')return '';
 if(S().hands==='on'&&onKeyboard){requestAnimationFrame(()=>Hands.init());return '<div class="fname" id="fname"></div>';}
 const x=[8,40,72,104],fg=(f,x,y,h)=>`<rect class="fg" data-f="${f}" style="--fc:var(--f${f})" x="${x}" y="${y}" width="26" height="${h}" rx="13"/>`;
 const hand=(ids,hs)=>ids.map((f,i)=>fg(f,x[i],hs[i],62)).join(''),palm='<rect class="palm" x="8" y="62" width="122" height="38" rx="14"/>';
 return `<div class="hands" aria-hidden="true"><svg viewBox="0 0 170 100">${palm}${hand([0,1,2,3],[30,14,6,16])}${fg(8,134,58,42)}</svg><svg viewBox="0 0 170 100"><g transform="translate(32,0)">${palm}${hand([4,5,6,7],[16,6,14,30])}</g>${fg(8,10,58,42)}</svg></div><div class="fname" id="fname"></div>`;}
function showNext(lang,ch){
 $$('.key.next').forEach(k=>k.classList.remove('next'));$$('.fg.on').forEach(k=>k.classList.remove('on'));
 const r=layout(lang).rev[ch];if(!r){Hands.pose(null);return;}
 $(`.key[data-code="${r.code}"]`)?.classList.add('next');
 const f=FINGERS[r.code];$$(`.fg[data-f="${f}"]`).forEach(x=>x.classList.add('on'));
 let n=L(...FINGER_NAMES[f]);
 if(r.shift){const left=f>=4;$(`.key[data-code="${left?'ShiftLeft':'ShiftRight'}"]`)?.classList.add('next');$(`.fg[data-f="${left?0:7}"]`)?.classList.add('on');n+=' + Shift';}
 if(r.alt){$('.key[data-code="AltRight"]')?.classList.add('next');$('.handov .fg[data-f="8"][data-side="r"]')?.classList.add('on');n=L('Right Alt','Alt ימני')+' + '+n+' · '+markName(ch);}
 Hands.pose(r.code,r.shift,r.alt);Hands.restack();
 const el=$('#fname');if(el)el.textContent=n;}
function flash(code,ok){if(ok)Hands.tap(code);const k=$(`.key[data-code="${code}"]`);if(!k)return;const c=ok?'hit':'err';k.classList.add(c);setTimeout(()=>k.classList.remove(c),130);}

// the typing screen
// o: title, sub, steps[], lang, type, back, again(), and optionally timeLimit, more, mode, wallClock, top, onProgress, finish(result)
function typePage(o){
 let step=0;const res=[];
 const leave=()=>go(o.back||'home');
 function startStep(){
  active?.stop();document.activeElement?.blur();
  const kb=S().showKb,hands=S().hands!=='off';
  V().innerHTML=head(esc(o.title),esc(o.sub||'')+(o.steps.length>1?` · ${L('Part','חלק')} ${step+1} / ${o.steps.length}`:''),`<button class="btn sm" id="again">↻ ${L('Restart','מתחילה')} (Tab)</button><button class="btn sm" id="back">✕ ${L('Leave','יציאה')} (Esc)</button>`)
   +`<div class="caps" id="caps" hidden>${L('Caps Lock is on','מקש Caps Lock דלוק')}</div>${o.top||''}<div class="typebox ${kb||hands?'':'solo'}" id="tb"></div>
   <div class="live"><span><b id="lw">0</b>${L('wpm','תיבות לדקה')}</span><span><b id="la">100</b>%</span><span><b id="lt">0:00</b></span><span class="sp"></span><div class="bar" style="width:34%;align-self:center"><i id="lp" style="width:0"></i></div></div>${kb?keyboardHTML(o.lang):''}${hands?handsHTML(kb):''}`;
  $('#again').onclick=startStep;$('#back').onclick=leave;Hands.init();
  active=new Typer({text:o.steps[step],lang:o.lang,el:$('#tb'),timeLimit:o.timeLimit||0,wallClock:o.wallClock,more:o.more,mode:o.mode,pace:paceFor(o.lang),
   onFix:()=>{const f=$('#fname');if(f)f.textContent=L('Press Backspace to fix the mistake','יש למחוק ולתקן');},
   onNext:c=>showNext(o.lang,c),onKey:flash,
   onProgress:s=>{if(!$('#lw'))return;$('#lw').textContent=s.wpm;$('#la').textContent=s.acc;$('#lt').textContent=mmss(o.timeLimit?Math.ceil(Math.max(0,o.timeLimit-s.dur)):s.dur);$('#lp').style.width=(o.timeLimit?s.dur/o.timeLimit:s.progress)*100+'%';o.onProgress?.(s);},
   onDone:r=>{res.push(r);if(++step<o.steps.length)startStep();else finish();}});
  active.onProgress(active.stats());}
 function finish(){
  const r=res.reduce((a,x)=>({chars:a.chars+x.chars,errors:a.errors+x.errors,dur:a.dur+x.dur}),{chars:0,errors:0,dur:0});
  const keys=res.reduce((a,x)=>a+x.keys,0);
  r.wpm=r.dur?Math.round(r.chars/5/(r.dur/60)):0;r.acc=keys?Math.round((keys-r.errors)/keys*1000)/10:0;
  const missed=new Set(res.flatMap(x=>[...x.missed])),slow=res.flatMap(x=>x.slow),avg=slow.reduce((a,x)=>a+x[1],0)/(slow.length||1);
  const slowW=[...new Set(slow.filter(x=>x[1]>avg*1.6&&![...x[0]].some(isMark)).sort((a,b)=>b[1]-a[1]).map(x=>x[0]))].filter(w=>!missed.has(w)).slice(0,5);
  const extra=o.finish?.(r,missed)||{};active=null;
  if(['test','text','book','race','drill'].includes(o.type))noteMissed(o.lang,missed);
  const chips=(t,ws)=>ws.length?`<p class="mut">${t}: ${ws.slice(0,10).map(w=>`<bdi class="chip">${esc(w)}</bdi>`).join(' ')}</p>`:'',samples=res.at(-1).samples;
record(o.type,o.lang,r);beep('win');
  const weak=weakKeys(o.lang,4),tile=(v,t)=>`<div class="tile"><b>${v}</b>${t}</div>`;
  V().innerHTML=`<div class="card" style="max-width:620px;margin:40px auto;text-align:center"><h1>${esc(extra.title||L('Well done!','יפה מאד!'))}</h1>${extra.stars!==undefined?`<div class="stars" style="font-size:40px">${stars(extra.stars)}</div>`:''}<p class="mut">${esc(extra.msg||'')}</p>
   <div class="row" style="justify-content:space-around;margin:18px 0">${tile(r.wpm,L('wpm','תיבות לדקה'))}${tile(r.acc+'%',L('accuracy','דיוק'))}${tile(r.errors,L('mistakes','טעויות'))}${tile(mmss(r.dur),L('time','זמן'))}</div>
   ${weak.length?`<p class="mut">${L('Keys to strengthen','אותיות לחיזוק')}: <b dir="auto">${weak.map(esc).join('  ')}</b></p>`:''}
   ${chips(L('Missed words','תיבות שנכשלת בהן'),[...missed])}${chips(L('Slow words','תיבות איטיות'),slowW)}${samples.length>2?`<div style="text-align:start"><b>${L('Speed during this run (wpm)','המהירות במשך התרגול')}</b><div id="run"></div></div>`:''}
   <div class="row" style="justify-content:center">${missed.size||slowW.length?`<button class="btn" id="dr">${L('Drill these words ×5','חזרה על תיבות אלו ×5')}</button>`:''}<button class="btn" id="re">${L('Again','עוד פעם')}</button><button class="btn" id="bk">${L('Back','חזרה')}</button>${extra.next?`<button class="btn pri" id="nx">${L('Next (Enter)','הבא (Enter)')}</button>`:''}</div></div>`;
  if($('#run'))lineChart($('#run'),samples,'wpm',L('Speed','מהירות'));
  if($('#dr'))$('#dr').onclick=()=>drillWords(o.lang,[...missed,...slowW],o.back);
  $('#re').onclick=()=>o.again();$('#bk').onclick=leave;if(extra.next)$('#nx').onclick=extra.next;
  keyHandler=e=>{if(e.key==='Escape')leave();else if(e.key==='Enter'&&extra.next&&document.activeElement===document.body){e.preventDefault();extra.next();}};}
 keyHandler=e=>{
  if(e.key==='Escape')return leave();
  if(e.key==='Tab'){e.preventDefault();if(!e.repeat)startStep();return;}
  if(e.key==='Enter'&&e.target.closest?.('button'))return;
  const c=$('#caps');if(c)c.hidden=!e.getModifierState('CapsLock');
  active?.key(e);};
 startStep();}

function startLesson(lang,i,skipIntro){
 go('lessons');
 if(!skipIntro)return lessonIntro(lang,i,()=>startLesson(lang,i,true));
 typePage({title:L('Lesson ','שיעור ')+(i+1)+': '+lessonName(lang,i),sub:langName(lang),steps:lessonSteps(lang,i),lang,type:'lesson',back:'lessons',again:()=>startLesson(lang,i,true),
  finish:r=>{const st=starsFor(r.wpm,r.acc),id=layoutId(lang)+':'+LESSONS[lang][i].id,o=P().lessons[id];
   if(st)P().lessons[id]={stars:Math.max(st,o?.stars||0),wpm:Math.max(r.wpm,o?.wpm||0),acc:Math.max(r.acc,o?.acc||0)};
   return{stars:st,title:st?undefined:L('Almost there','עוד מעט'),msg:st===3?'':st?L(`Three stars: ${S().target} wpm at 97% accuracy.`,`לשלשה כוכבים: ${S().target} תיבות לדקה בדיוק של 97%.`):L('Reach 88% accuracy to pass. Slow down a little.','צריך דיוק של 88%. לאט לאט.'),next:st&&i+1<LESSONS[lang].length?()=>startLesson(lang,i+1):null};}});}
function practice(lang){
 const f=weakKeys(lang);if(!f.length)return;
 const set=new Set(allLetters(lang));go('practice');
 typePage({title:L('Strengthening: ','חיזוק: ')+f.join(' '),sub:langName(lang),steps:[practiceWords(lang,set,f,20),practiceWords(lang,set,f,24)],lang,type:'weak',back:'practice',again:()=>practice(lang)});}
function test(lang,sec,kind){
 const ws=WORDS(lang).slice(0,kind==='hard'?1800:300);
 const gen=()=>kind==='text'?cleanText(pick(TEXTS(lang)).text,lang):kind==='num'?withChars(lang,'1234567890',40):Array.from({length:40},()=>pick(ws)).join(' ');
 go('test');typePage({title:L('Speed test','מבחן מהירות'),sub:langName(lang)+' · '+sec+L(' seconds',' שניות'),steps:[gen()],more:gen,lang,type:'test',timeLimit:sec,mode:'free',back:'test',again:()=>test(lang,sec,kind),
 finish:r=>{const b=Math.max(0,...P().sessions.filter(s=>s.type==='test'&&s.lang===lang).map(s=>s.wpm));return{msg:r.wpm>b?L('A new personal best!','שיא חדש!'):L('Personal best: ','השיא: ')+b+L(' wpm','')};}});}
function typeText(lang,t){
 const body=cleanText(t.text,lang);if(!body)return toast(L('Nothing here can be typed on this layout.','אין כאן מה להקליד.'));
 go('texts');typePage({title:S().uiLang==='he'&&t.he?t.he:t.title,sub:langName(lang),steps:[body],lang,type:'text',back:'texts',again:()=>typeText(lang,t)});}
function race(lang){
 const recent=P().sessions.filter(s=>s.lang===lang).slice(-8),base=Math.max(12,recent.length?recent.reduce((x,s)=>x+s.wpm,0)/recent.length:18);
 const bots=[['🐢 '+L('Turtle','צב'),.8],['🦌 '+L('Deer','צבי'),1.03],['🦅 '+L('Eagle','נשר'),1.2]].map(([n,k])=>({n,wpm:base*k*(.95+Math.random()*.1),p:0}));
 const ws=WORDS(lang).slice(0,300),text=Array.from({length:28},()=>pick(ws)).join(' ');
 const lane=(n,id,me)=>`<div class="lane ${me?'me':''}"><span>${esc(n)}</span><div class="tr"><i id="${id}" style="width:0"></i></div></div>`;
 go('games');typePage({title:L('Race','מרוץ'),sub:langName(lang)+' · '+L('starts with your first key','מתחיל בהקשה ראשונה'),steps:[text],lang,type:'race',wallClock:true,back:'games',again:()=>race(lang),
  top:lane('🏃 '+P().name,'me',1)+bots.map((b,i)=>lane(b.n,'bot'+i)).join('')+'<div style="height:10px"></div>',
  onProgress:s=>{if(!$('#me'))return;$('#me').style.width=s.progress*100+'%';bots.forEach((b,i)=>{b.p=Math.min(1,b.wpm*5/60*s.dur/text.length);$('#bot'+i).style.width=b.p*100+'%';});},
  finish:r=>{const place=1+bots.filter(b=>b.wpm*5/60*r.dur>=text.length).length;if(place===1)P().best.race=1;return{title:place===1?L('You won!','נצחת!'):L('You came in number ','הגעת במקום ')+place};}});}
function rain(lang){
 go('games');
 const ws=WORDS(lang).filter(w=>/^[a-zא-ת]{2,7}$/.test(w)).slice(0,500);
 let drops=[],buf='',score=0,lives=5,level=1,spawnT=9e9,prev=performance.now(),over=false,paused=false,raf;
 V().innerHTML=head(L('Word Rain','גשם תיבות'),L('Type each word before it lands','יש להקליד כל תיבה קודם שתיפול'),`<button class="btn sm" id="back">✕ ${L('Leave','יציאה')} (Esc)</button>`)+`<div class="live"><span><b id="rs">0</b>${L('points','נקודות')}</span><span><b id="rl">1</b>${L('level','שלב')}</span><span id="rh"></span></div><div class="rain" id="rain"></div>`;
 $('#back').onclick=()=>go('games');document.activeElement?.blur();
 const box=$('#rain'),hud=()=>{$('#rs').textContent=score;$('#rl').textContent=level;$('#rh').textContent='♥'.repeat(lives)+'♡'.repeat(5-lives);};hud();
 const paint=d=>{const n=d.lock?buf.length:0;d.el.innerHTML=`<i>${esc(d.w.slice(0,n))}</i>${esc(d.w.slice(n))}`;d.el.classList.toggle('lock',!!d.lock);};
 const drop=d=>{d.el.remove();drops=drops.filter(x=>x!==d);};
 function spawn(){
  const used=new Set(drops.map(d=>d.w[0])),c=ws.filter(w=>!used.has(w[0]));if(!c.length)return;
  const el=document.createElement('div'),d={w:pick(c),el,y:-30};el.className='drop';el.dir=lang==='he'?'rtl':'ltr';box.append(el);drops.push(d);paint(d);
  el.style.left=rnd(Math.max(1,box.clientWidth-el.offsetWidth-16))+8+'px';}
 const loop=now=>{
  const dt=Math.min(100,now-prev);prev=now;
  if(!paused){
   spawnT+=dt;if(spawnT>Math.max(900,2600-level*170)){spawnT=0;spawn();}
   for(const d of [...drops]){d.y+=dt*(.022+level*.007);d.el.style.top=d.y+'px';
    if(d.y>box.clientHeight-34){if(d.lock)buf='';drop(d);lives--;beep('err');hud();if(lives<=0)return end();}}}
  raf=requestAnimationFrame(loop);};
 const blur=()=>{paused=true;},foc=()=>{paused=false;prev=performance.now();};
 addEventListener('blur',blur);addEventListener('focus',foc);raf=requestAnimationFrame(loop);
 cleanup=()=>{over=true;cancelAnimationFrame(raf);removeEventListener('blur',blur);removeEventListener('focus',foc);save();};
 keyHandler=e=>{
  if(e.key==='Escape')return go('games');if(over)return;
  let d=drops.find(x=>x.lock);
  if(e.key==='Backspace'){e.preventDefault();if(d){d.lock=false;buf='';paint(d);}return;}
  let ch=charFor(e,lang);if(!ch||e.repeat)return;e.preventDefault();ch=ch.toLowerCase();if(ch===' ')return;
  if(!d){d=drops.find(x=>x.w[0]===ch);if(!d)return beep('err');d.lock=true;buf=ch;}
  else if(d.w[buf.length]===ch)buf+=ch;else return beep('err');
  P().strokes++;beep('key');
  if(buf===d.w){score+=d.w.length*2+level;level=1+Math.floor(score/90);drop(d);buf='';hud();}else paint(d);};
 function end(){over=true;const b=P().best.rain||0;P().best.rain=Math.max(b,score);checkAch();save();
  V().innerHTML=`<div class="card" style="max-width:480px;margin:60px auto;text-align:center"><h1>${score>b?L('New best!','שיא חדש!'):L('Game over','סוף המשחק')}</h1><div class="tile"><b>${score}</b>${L('points','נקודות')}</div><p class="mut">${L('Best: ','השיא: ')}${P().best.rain}</p><button class="btn pri" id="re">${L('Again','עוד פעם')}</button> <button class="btn" id="bk">${L('Back','חזרה')}</button></div>`;
  $('#re').onclick=()=>rain(lang);$('#bk').onclick=()=>go('games');}}
