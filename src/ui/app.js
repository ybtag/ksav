// Pages, dialogs and startup.
// chart: one series, crosshair and tooltip
function lineChart(el,pts,unit,label){
 if(pts.length<2){el.innerHTML=`<p class="mut">${L('Finish two sessions to see a chart.','אחרי שני תרגולים יופיע כאן תרשים.')}</p>`;return;}
 const W=600,H=180,l=34,r=14,t=12,b=14,vs=pts.map(p=>p.y),pc=unit==='%',lo=pc?Math.max(0,Math.floor(Math.min(...vs)/10)*10-10):0,hi=pc?100:Math.max(20,Math.ceil(Math.max(...vs)/10)*10);
 const x=i=>l+i*(W-l-r)/(pts.length-1),y=v=>H-b-(v-lo)/(hi-lo)*(H-t-b),ticks=[lo,(lo+hi)/2,hi];
 el.className='chart';
 el.innerHTML=`<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="${label}">${ticks.map(v=>`<line x1="${l}" x2="${W-r}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)" vector-effect="non-scaling-stroke"/>`).join('')}<polyline points="${pts.map((p,i)=>x(i)+','+y(p.y)).join(' ')}" fill="none" stroke="var(--series)" stroke-width="2" stroke-linejoin="round" vector-effect="non-scaling-stroke"/><line class="cx" y1="${t}" y2="${H-b}" stroke="var(--mut)" visibility="hidden" vector-effect="non-scaling-stroke"/></svg>${ticks.map(v=>`<span class="mut" style="position:absolute;left:0;top:${y(v)-9}px;font-size:12px;background:var(--card);padding-right:4px">${v}</span>`).join('')}<span class="dot" style="position:absolute;display:none;width:10px;height:10px;border-radius:50%;background:var(--series);border:2px solid var(--card);transform:translate(-50%,-50%);pointer-events:none"></span><div class="tip"></div>`;
 const svg=$('svg',el),tip=$('.tip',el),cx=$('.cx',el),dot=$('.dot',el);
 svg.onpointermove=e=>{
  const R=svg.getBoundingClientRect(),i=clamp(Math.round(((e.clientX-R.left)/R.width*W-l)/(W-l-r)*(pts.length-1)),0,pts.length-1),px=x(i)/W*R.width;
  cx.setAttribute('x1',x(i));cx.setAttribute('x2',x(i));cx.setAttribute('visibility','visible');
  dot.style.display='block';dot.style.left=px+'px';dot.style.top=y(pts[i].y)+'px';
  tip.textContent=`${pts[i].y}${pc?'%':' '+unit} · ${pts[i].d}`;tip.style.display='block';tip.style.left=clamp(px-60,0,R.width-tip.offsetWidth)+'px';};
 svg.onpointerleave=()=>{tip.style.display=dot.style.display='none';cx.setAttribute('visibility','hidden');};}

// pages
const VIEWS={
learn(){learnView();},

home(){
 const lang=S().lang,i=nextLesson(lang),done=LESSONS[lang].filter((_,j)=>lessonStars(lang,j)).length,tm=todayMin(),g=S().goal;
 const best=l=>Math.max(0,...P().sessions.filter(s=>s.lang===l).map(s=>s.wpm)),tile=(v,t,x='')=>`<div class="card tile"><b>${v}</b>${t}${x}</div>`;
 V().innerHTML=head(L('Shalom, ','שלום, ')+`<bdi>${esc(P().name)}</bdi>`,'',langSeg())+`
 <div class="card row" style="padding:26px"><div style="flex:1;min-width:240px"><div class="mut">${done?L('Continue','המשך'):L('Start here','התחלה')} · ${langName(lang)}</div><h1 style="white-space:pre-wrap">${L('Lesson ','שיעור ')}${i+1}: <bdi>${esc(lessonName(lang,i))}</bdi></h1><div class="bar" style="max-width:380px;margin-top:10px"><i style="width:${done/LESSONS[lang].length*100}%"></i></div><small class="mut">${done} / ${LESSONS[lang].length} ${L('lessons done','שיעורים')}</small></div><button class="btn pri" id="go" style="font-size:18px;padding:12px 30px">${L('Start','התחל')}</button></div>
 <h2>${L('Today','היום')}</h2><div class="grid">${tile(`<bdi>${Math.round(tm*10)/10} / ${g}</bdi>`,L('minutes practiced','דקות תרגול'),`<div class="bar" style="margin-top:8px"><i style="width:${clamp(tm/g*100,0,100)}%"></i></div>`)}${tile(streak(),L('day streak','ימים רצופים'))}${tile(best('en'),L('best wpm, English','שיא באנגלית'))}${tile(best('he'),L('best wpm, Lashon Hakodesh','שיא בלשון הקודש'))}</div>`;
 bindLang();$('#go').onclick=()=>startLesson(lang,i);},

lessons(){
 const lang=S().lang,nx=nextLesson(lang);
 const card=i=>{const open=isOpen(lang,i),n=lessonStars(lang,i);return `<button class="les ${i===nx?'next':''}" data-i="${i}" ${open?'':'disabled'}><small>${i+1}</small><span class="nm"><bdi>${esc(lessonName(lang,i))}</bdi></span><span class="stars" aria-label="${n}/3">${open?stars(n):'🔒'}</span></button>`;};
 V().innerHTML=head(L('Lessons','שיעורים'),L('Pass a lesson to open the next one','כל שיעור פותח את הבא אחריו'),langSeg())+U.map((u,ui)=>`<h2>${ui===3&&lang==='he'?L('Final letters and punctuation','אותיות סופיות וסימני פיסוק'):L(...u)}</h2><div class="lessons">${LESSONS[lang].map((l,i)=>l.unit===ui?card(i):'').join('')}</div>`).join('');
 bindLang();on('.les',b=>startLesson(lang,+b.dataset.i));},

practice(){
 const lang=S().lang,f=weakKeys(lang);
 V().innerHTML=head(L('Weak keys','חיזוק'),L('Practice for the keys you miss most','תרגול באותיות הקשות לך'),langSeg())+`<div class="card">${f.length?`<p>${L('These need the most work right now:','אלו צריכות חיזוק:')}</p><div dir="${lang==='he'?'rtl':'ltr'}" style="font-size:40px;font-weight:600;letter-spacing:14px;margin-bottom:16px">${f.map(esc).join('')}</div><button class="btn pri" id="go">${L('Start','התחל')}</button>`:`<p>${L('Finish a few lessons first.','אחרי כמה שיעורים יופיעו כאן האותיות לחיזוק.')}</p>`}</div>`;
 const tw=troubleWords(lang);
 V().insertAdjacentHTML('beforeend',`<h2>${L('Words you keep missing','תיבות לחיזוק')}</h2><div class="card">${tw.length?`<p>${tw.map(w=>`<bdi class="chip">${esc(w)}</bdi>`).join(' ')}</p><button class="btn pri" id="tw">${L('Drill the top words','חזרה על התיבות')}</button>`:`<p>${L('Words you miss in tests, texts and races collect here.','כאן יתקבצו תיבות שנכשלת בהן.')}</p>`}</div>`);
 if(tw.length)$('#tw').onclick=()=>drillWords(lang,tw);
 bindLang();if(f.length)$('#go').onclick=()=>practice(lang);},

test(){
 const lang=S().lang,kinds=[['common','Common words','תיבות מצויות'],['hard','All words','כל התיבות'],['text','Passages','מקורות'],['num','With numbers','עם מספרים']];
 V().innerHTML=head(L('Speed test','מבחן מהירות'),L('The clock starts with your first key. Backspace works here.','השעון מתחיל בהקשה הראשונה. אפשר למחוק.'),langSeg())+`<div class="card"><div class="row"><select id="kd" aria-label="${L('Words','תיבות')}">${kinds.map(k=>`<option value="${k[0]}">${L(k[1],k[2])}</option>`).join('')}</select>${[15,30,60,120,300].map(s=>`<button class="btn ${s===60?'pri':''}" data-s="${s}">${s<60?s+L(' sec',' שניות'):s/60+L(' min',' דקות')}</button>`).join('')}</div></div>`;
 bindLang();on('[data-s]',b=>test(lang,+b.dataset.s,$('#kd').value));},

texts(){
 const lang=S().lang,mine=P().texts.filter(t=>t.lang===lang);
 const card=(t,i,m)=>`<div class="card" style="display:flex;flex-direction:column"><b dir="auto">${esc(S().uiLang==='he'&&t.he?t.he:t.title)}</b><p class="mut" dir="auto" style="flex:1;margin-top:6px">${esc(t.text.slice(0,95))}…</p><div class="row"><button class="btn sm pri" data-t="${i}" data-m="${m}">${L('Type it','הקלד')}</button>${m?`<button class="btn sm dan" data-del="${i}">${L('Delete','מחק')}</button>`:''}</div></div>`;
 V().innerHTML=head(lang==='he'?L('Tanach and Mishnah','תנ"ך ומשנה'):L('Texts','קטעים'),'',langSeg())+`<button class="btn" id="add">+ ${L('Add your own text','הוספת טקסט')}</button>${mine.length?`<h2>${L('Mine','שלי')}</h2><div class="grid">${mine.map((t,i)=>card(t,i,1)).join('')}</div>`:''}<h2>${L('Library','ספריה')}</h2><div class="grid">${TEXTS(lang).map((t,i)=>card(t,i,0)).join('')}</div>${lang==='he'?`<p class="mut" style="margin-top:14px">${L('Text from Hebrew Wikisource, CC BY-SA.','הנוסח מתוך ויקיטקסט, CC BY-SA.')}</p>`:''}`;
 V().insertAdjacentHTML('beforeend',(lang==='he'?pointedHTML():'')+booksHTML(lang));bindBooks(lang);on('[data-pt]',b=>typePointed(HE_POINTED[+b.dataset.pt]));
 bindLang();on('[data-t]',b=>typeText(lang,(b.dataset.m==='1'?mine:TEXTS(lang))[+b.dataset.t]));
 on('[data-del]',b=>{const t=mine[+b.dataset.del];ask(L('Delete this text?','למחוק?'),()=>{P().texts=P().texts.filter(x=>x!==t);save();go('texts');});});
 $('#add').onclick=()=>addText(lang);},

games(){
 const lang=S().lang;
 V().innerHTML=head(L('Games','משחקים'),'',langSeg())+`<div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(290px,1fr))"><div class="card"><h1>☂ ${L('Word Rain','גשם תיבות')}</h1><p class="mut">${L('Type each word before it reaches the bottom.','תיבות יורדות כגשם. יש להקליד כל אחת קודם שתגיע לארץ.')}</p><p>${L('Best: ','השיא: ')}${P().best.rain||0}</p><button class="btn pri" id="g1">${L('Play','התחל')}</button></div><div class="card"><h1>🦌 ${L('Race','מרוץ')}</h1><p class="mut">${L('Race three opponents at about your own speed.','רץ כצבי: מרוץ כנגד שלשה, לפי מהירותך.')}</p><p>&nbsp;</p><button class="btn pri" id="g2">${L('Play','התחל')}</button></div></div>`;
 bindLang();$('#g1').onclick=()=>rain(lang);$('#g2').onclick=()=>race(lang);},

stats(){
 const lang=S().lang,ss=P().sessions.filter(s=>s.lang===lang),ks=keyStats(lang),tot=P().sessions.reduce((a,s)=>a+s.dur,0)/60;
 const heat={},mx=Math.max(.02,...ks.map(k=>k.err));ks.forEach(k=>{heat[k.c]=Math.round(k.err/mx*85);heat[k.c+'_t']=Math.round(k.err*100)+L('% missed, ','% טעויות, ')+Math.round(k.ms)+' ms';});
 const last=ss.slice(-60),ten=ss.slice(-10),avg=f=>ten.length?Math.round(ten.reduce((a,s)=>a+s[f],0)/ten.length):0,fmt=t=>new Date(t).toLocaleDateString(S().uiLang==='he'?'he':'en',{month:'short',day:'numeric'});
 const TY={lesson:L('Lesson','שיעור'),weak:L('Weak keys','חיזוק'),group:L('Letter group','קבוצת אותיות'),test:L('Test','מבחן'),text:L('Text','מקור'),race:L('Race','מרוץ'),drill:L('Word drill','תיבות'),book:L('Book','ספר'),nikud:L('Nekudos','נקודות')},tile=(v,t)=>`<div class="card tile"><b>${v}</b>${t}</div>`;
 V().innerHTML=head(L('Progress','התקדמות'),'',langSeg())+`<div class="grid">${tile(avg('wpm'),L('wpm, last 10','תיבות לדקה, 10 אחרונים'))}${tile(avg('acc')+'%',L('accuracy, last 10','דיוק, 10 אחרונים'))}${tile(weekAverage(),L('minutes a day, last 7 days','דקות ליום, שבוע אחרון'))}${tile(Math.round(tot),L('minutes in total','דקות בסך הכל'))}${tile(P().strokes.toLocaleString(),L('keys typed','הקשות'))}</div>
 <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(340px,1fr));margin-top:14px"><div class="card"><b>${L('Speed (wpm)','מהירות')}</b><div id="c1"></div></div><div class="card"><b>${L('Accuracy (%)','דיוק')}</b><div id="c2"></div></div></div>${calendarHTML()}
 <h2>${L('Most-missed keys','מפת הטעויות: מקש כחול יותר, טעויות מרובות')}</h2><div class="card" style="overflow:auto">${keyboardHTML(lang,heat)}</div>
 <h2>${L('History','תולדות')}</h2><div class="card"><button class="btn sm" id="prt">${L('Print this report','הדפסה')}</button> <button class="btn sm" id="csv">${L('Export CSV','יצוא CSV')}</button><table><thead><tr>${[L('Date','תאריך'),L('Type','סוג'),'WPM',L('Accuracy','דיוק'),L('Mistakes','טעויות'),L('Time','זמן')].map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${ss.slice(-40).reverse().map(s=>`<tr><td>${fmt(s.t)}</td><td>${TY[s.type]||esc(s.type)}</td><td>${+s.wpm}</td><td>${+s.acc}%</td><td>${+s.errors}</td><td>${mmss(+s.dur)}</td></tr>`).join('')}</tbody></table></div>`;
 bindLang();
 lineChart($('#c1'),last.map(s=>({y:+s.wpm,d:fmt(s.t)})),'wpm',L('Speed over time','מהירות'));lineChart($('#c2'),last.map(s=>({y:+s.acc,d:fmt(s.t)})),'%',L('Accuracy over time','דיוק'));
 $('#prt').onclick=()=>print();
 $('#csv').onclick=()=>saveFile('ksav-history.csv','date,type,language,layout,wpm,accuracy,seconds,characters,mistakes\r\n'+P().sessions.map(s=>[new Date(s.t).toISOString(),s.type,s.lang,s.layout,s.wpm,s.acc,s.dur,s.chars,s.errors].join(',')).join('\r\n'));},

awards(){V().innerHTML=head(L('Awards','עיטורים'),`<bdi>${Object.keys(P().ach).length} / ${ACH.length}</bdi>`)+`<div class="grid">${ACH.map(a=>`<div class="card ach ${P().ach[a[0]]?'':'no'}"><span class="m">${P().ach[a[0]]?'🏅':'○'}</span><div><b>${L(a[1],a[2])}</b><div class="mut">${L(a[3],a[4])}</div></div></div>`).join('')}</div>`;},

profiles(){
 const by=id=>DB.profiles.find(p=>p.id===id);
 V().innerHTML=head(L('Who is typing?','מי מקליד?'))+`<div class="grid">${DB.profiles.map(p=>`<div class="card"><h1><bdi>${esc(p.name)}</bdi></h1><p class="mut">${p.sessions.length} ${L('sessions','תרגולים')}</p><div class="row">${p.id===DB.current?`<b>✓ ${L('Current','נוכחי')}</b>`:`<button class="btn sm pri" data-u="${esc(p.id)}">${L('Switch','החלף')}</button>`}<button class="btn sm" data-r="${esc(p.id)}">${L('Rename','שינוי שם')}</button>${DB.profiles.length>1?`<button class="btn sm dan" data-d="${esc(p.id)}">${L('Delete','מחק')}</button>`:''}</div></div>`).join('')}</div><p></p><button class="btn" id="add">+ ${L('Add a person','הוספת משתמש')}</button>${scoreboardHTML()}`;
 on('[data-u]',b=>{DB.current=b.dataset.u;save();go('home');});
 on('[data-r]',b=>askName(by(b.dataset.r).name,n=>{by(b.dataset.r).name=n;save();go('profiles');}));
 on('[data-d]',b=>ask(L('Delete this person and all their progress? This cannot be undone.','למחוק לגמרי? אי אפשר לשחזר.'),()=>{DB.profiles=DB.profiles.filter(p=>p.id!==b.dataset.d);if(!P())DB.current=DB.profiles[0].id;save();go('profiles');}));
 $('#add').onclick=()=>askName('',n=>{const p=newProfile(n);p.settings.uiLang=S().uiLang;p.settings.theme=S().theme;DB.profiles.push(p);DB.current=p.id;save();go('home');});},

settings(){
 const s=S(),sel=(k,o)=>`<select data-k="${k}">${o.map(([v,t])=>`<option value="${v}" ${String(s[k])===String(v)?'selected':''}>${t}</option>`).join('')}</select>`,chk=k=>`<input type="checkbox" data-k="${k}" ${s[k]?'checked':''}>`,num=(k,a,b)=>`<input type="number" data-k="${k}" min="${a}" max="${b}" value="${+s[k]}">`;
 const row=(t,c,sub='')=>`<label class="set"><span>${t}${sub?`<small>${sub}</small>`:''}</span>${c}</label>`;
 V().innerHTML=head(L('Settings','הגדרות'))+`<h2>${L('Display','תצוגה')}</h2><div class="card">
 ${row(L('Menu language','לשון התפריטים'),sel('uiLang',[['en','English'],['he','עברית']]))}${row(L('Theme','מראה'),sel('theme',[['system',L('Follow Windows','כמו Windows')],['light',L('Light','בהיר')],['dark',L('Dark','כהה')]]))}${row(L('Text size','גודל אותיות'),sel('fontSize',[[22,L('Small','קטן')],[28,L('Medium','בינוני')],[36,L('Large','גדול')],[46,L('Very large','גדול מאד')]]))}${row(L('Sefer-style Hebrew letters','אותיות ספר'),chk('sefer'))}${row(L('Cursor','סמן'),sel('caret',[['block',L('Block','מלבן')],['line',L('Line','קו')],['under',L('Underline','קו תחתון')]]))}${row(L('Text not typed yet','טקסט שטרם הוקלד'),sel('fade',[[40,L('Faint','בהיר')],[60,L('Medium','בינוני')],[100,L('Full strength','מלא')]]))}${row(L('Show keyboard','הצגת מקלדת'),chk('showKb'))}${row(L('Hands','ידים'),sel('hands',[['on',L('On the keyboard','על המקלדת')],['below',L('Below the keyboard','מתחת למקלדת')],['off',L('Off','ללא')]]))}</div>
 <h2>${L('Typing','הקלדה')}</h2><div class="card">${row(L('Keyboard input','קלט'),sel('input',[['builtin',L('Automatic','אוטומטי')],['os',L('Use the Windows layout','לפי Windows')]]),L('Automatic types the right language without switching Windows with Alt+Shift','באוטומטי אין צורך להחליף שפה ב-Windows'))}${row(L('English layout','מקלדת אנגלית'),sel('layoutEn',[['qwerty','QWERTY'],['dvorak','Dvorak'],['colemak','Colemak']]))}${row(L('When I make a mistake','בשעת טעות'),sel('errors',[['block',L('Wait for the right key','להמתין למקש הנכון')],['fix',L('Make me go back and fix it','לחזור ולתקן')],['free',L('Keep going, allow Backspace','להמשיך, עם מחיקה')]]))}${row(L('Three-star speed (wpm)','מהירות לשלשה כוכבים'),num('target',5,150))}${row(L('Stars are for','כוכבים על'),sel('scoring',[['both',L('Accuracy and speed','דיוק ומהירות')],['acc',L('Accuracy only','דיוק בלבד')]]))}${row(L('Pace cursor','סמן קצב'),sel('pacer',[['off',L('Off','כבוי')],['avg',L('My average','הממוצע שלי')],['best',L('My best','השיא שלי')],['goal',L('Three-star speed','מהירות היעד')]]),L('A second cursor to race against','סמן שני להתחרות בו'))}${row(L('Daily goal (minutes)','דקות ליום'),num('goal',1,240))}${row(L('Open all lessons','פתיחת כל השיעורים'),chk('unlockAll'))}${row(L('Key sounds','צליל הקשה'),chk('sound'))}${row(L('Mistake sound','צליל טעות'),chk('errSound'))}</div>
 <h2>${L('Your data','נתונים')}</h2><div class="card"><div class="row">${host?`<button class="btn" id="sc">${L('Add desktop and Start menu shortcuts','קיצורי דרך')}</button>`:''}<button class="btn" id="ex">${L('Back up','גיבוי')}</button><button class="btn" id="imb">${L('Restore backup','שחזור גיבוי')}</button><input type="file" id="im" accept=".json" hidden><button class="btn dan" id="rs">${L('Reset my progress','איפוס')}</button></div></div>`;
 on('[data-k]',el=>{const k=el.dataset.k;if(el.type==='checkbox')s[k]=el.checked;else if(el.type==='number'){s[k]=clamp(Math.round(+el.value)||+el.min,+el.min,+el.max);el.value=s[k];}else s[k]=k==='fontSize'||k==='fade'?+el.value:el.value;save();if(k==='uiLang')go('settings');else applyTheme();},'change');
 if(host)$('#sc').onclick=()=>host.postMessage({cmd:'shortcut'});
 $('#ex').onclick=()=>saveFile('ksav-backup.json',JSON.stringify(DB));
 $('#imb').onclick=()=>$('#im').click();
 $('#im').onchange=async e=>{const f=e.target.files[0];if(!f)return;let d;try{d=JSON.parse(await f.text());}catch{}
  if(!validDB(d))return toast(L('That is not a Ksav backup.','אין זה קובץ גיבוי.'));
  ask(L('Replace everything here with this backup?','להחליף הכל בגיבוי?'),()=>{DB=normalizeDB(d);save();go('home');});};
 $('#rs').onclick=()=>ask(L('Erase all progress for this person? This cannot be undone.','למחוק את כל ההתקדמות? אי אפשר לשחזר.'),()=>{Object.assign(P(),{lessons:{},keys:{en:{},he:{}},sessions:[],ach:{},best:{},groups:{},missed:{en:{},he:{}},books:{},strokes:0});save();go('home');});}
};

// dialogs
function dialog(html){const d=document.createElement('dialog');d.innerHTML=html;document.body.append(d);d.onclose=()=>d.remove();d.addEventListener('click',e=>{if(e.target.closest('[data-x]'))d.close();});d.showModal();return d;}
function ask(q,yes){const d=dialog(`<p style="font-size:17px">${q}</p><div class="row"><span class="sp"></span><button class="btn" data-x autofocus>${L('Cancel','ביטול')}</button><button class="btn pri" id="yes">${L('Yes','כן')}</button></div>`);$('#yes',d).onclick=()=>{d.close();yes();};}
function askName(v,f){const d=dialog(`<h1>${L('Name','שם')}</h1><form><p><input type="text" id="nm" maxlength="30" dir="auto" style="width:100%" value="${esc(v)}" autofocus></p><div class="row"><span class="sp"></span><button class="btn" type="button" data-x>${L('Cancel','ביטול')}</button><button class="btn pri">${L('Save','שמירה')}</button></div></form>`);$('form',d).onsubmit=e=>{e.preventDefault();const n=$('#nm',d).value.trim();if(!n)return;d.close();f(n);};}
function addText(lang){
 const d=dialog(`<h1>${L('Add a text','הוספת טקסט')}</h1><p class="mut">${langName(lang)}</p><p><input type="text" id="tt" maxlength="80" dir="auto" style="width:100%" placeholder="${L('Title','כותרת')}"></p><p><textarea id="tx" dir="${lang==='he'?'rtl':'ltr'}" placeholder="${L('Paste text here','כאן מדביקים')}"></textarea></p><div class="row"><button class="btn" id="tfb">${L('Open .txt file','פתיחת קובץ')}</button><input type="file" id="tf" accept=".txt,text/plain" hidden><span class="sp"></span><button class="btn" data-x>${L('Cancel','ביטול')}</button><button class="btn pri" id="ok">${L('Save','שמירה')}</button></div>`);
 $('#tfb',d).onclick=()=>$('#tf',d).click();
 $('#tf',d).onchange=async e=>{
  const f=e.target.files[0];if(!f)return;if(f.size>1e6)return toast(L('That file is too large (1 MB limit).','הקובץ גדול מדי.'));
  const buf=await f.arrayBuffer();let t;try{t=new TextDecoder('utf-8',{fatal:true}).decode(buf);}catch{t=new TextDecoder(lang==='he'?'windows-1255':'windows-1252').decode(buf);}
  $('#tx',d).value=t;if(!$('#tt',d).value)$('#tt',d).value=f.name.replace(/\.txt$/i,'');};
 $('#ok',d).onclick=()=>{
  const full=cleanText($('#tx',d).value,lang),text=full.slice(0,20000);if(text.length<5)return toast(L('No typeable text found for this language.','אין כאן טקסט להקלדה.'));
  // Split long texts into several exercises.
  const parts=[];let cur='';for(const w of text.split(' ')){cur+=(cur?' ':'')+w;if((cur.length>700&&/[.!?:]$/.test(w))||cur.length>1000){parts.push(cur);cur='';}}if(cur)parts.push(cur);
  const title=$('#tt',d).value.trim()||L('My text','טקסט');parts.forEach((p,i)=>P().texts.push({lang,title:title+(parts.length>1?' '+(i+1):''),text:p}));
  if(full.length>text.length)toast(L('Only the first 20,000 characters were kept.','נשמרו רק 20,000 התווים הראשונים.'));
  save();d.close();go('texts');};}
function welcome(){
 document.documentElement.dataset.theme=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';
 app.innerHTML=`<main><form class="card" style="max-width:480px;margin:8vh auto;padding:32px"><div class="logo" style="padding:0 0 8px">Ksav<span>כתב</span></div><p>Learn to type in English and Lashon Hakodesh.</p><p><label>Your name · שם<br><input type="text" id="nm" maxlength="30" dir="auto" style="width:100%"></label></p><p><label>Menu language · תפריטים<br><select id="ul" style="width:100%"><option value="en">English</option><option value="he">עברית</option></select></label></p><p><label>Start with · התחלה<br><select id="fl" style="width:100%"><option value="en">English</option><option value="he">לשון הקודש</option></select></label></p><button class="btn pri" style="width:100%;margin-top:8px">Start · התחל</button></form></main>`;
 $('#nm').focus();
 $('form').onsubmit=e=>{e.preventDefault();const p=newProfile($('#nm').value.trim()||'Talmid');p.settings.uiLang=$('#ul').value;p.settings.lang=$('#fl').value;DB={app:'ksav',version:1,current:p.id,profiles:[p]};save();go('home');};}

addEventListener('keydown',e=>{if($('dialog[open]'))return;keyHandler?.(e);});
addEventListener('beforeunload',()=>{if(DB)save();});
loadDB().then(ok=>ok?go('home'):welcome());
