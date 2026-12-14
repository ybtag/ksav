// Storage, text generation and the typing engine. No page layout in here.
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rnd=n=>Math.floor(Math.random()*n), pick=a=>a[rnd(a.length)], clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;};

// storage
const host=window.chrome?.webview||null;
let pendingLoad=null;
if(host)host.addEventListener('message',e=>{if(e.data.cmd==='loaded'&&pendingLoad)pendingLoad(e.data.content);if(e.data.cmd==='saved')toast(L('Saved','נשמר'));if(e.data.cmd==='error')toast(e.data.content);});
const DEFAULTS={uiLang:'en',theme:'system',lang:'en',layoutEn:'qwerty',input:'builtin',errors:'block',sound:true,errSound:true,showKb:true,showHands:true,hands:'on',fontSize:28,sefer:true,target:25,goal:15,unlockAll:false,caret:'block',fade:60,pacer:'off',scoring:'both'};
const newProfile=name=>({id:Date.now().toString(36)+rnd(1e6),name,settings:{...DEFAULTS},lessons:{},keys:{en:{},he:{}},sessions:[],texts:[],ach:{},best:{},groups:{},missed:{en:{},he:{}},books:{},library:[],strokes:0});
let DB=null;
const P=()=>DB.profiles.find(p=>p.id===DB.current), S=()=>P().settings;
function validDB(d){return d&&d.app==='ksav'&&Array.isArray(d.profiles)&&d.profiles.length>0&&d.profiles.every(p=>p&&typeof p.id==='string'&&Array.isArray(p.sessions)&&p.settings);}
function normalizeDB(d){
 d.profiles=d.profiles.map(p=>{const n={...newProfile(''),...p};n.name=String(p.name);n.settings={...DEFAULTS,...p.settings};if(p.settings?.hands===undefined&&p.settings?.showHands===false)n.settings.hands='off';n.keys={en:{},he:{},...p.keys};n.missed={en:{},he:{},...p.missed};return n;});
 if(!d.profiles.some(p=>p.id===d.current))d.current=d.profiles[0].id;
 return d;}
async function loadDB(){
 let raw=null;
 if(host)raw=await new Promise(r=>{pendingLoad=r;host.postMessage({cmd:'load'});});
 else raw=localStorage.getItem('ksav');
 try{const d=JSON.parse(raw);if(validDB(d))DB=normalizeDB(d);}catch{}
 return !!DB;}
function save(){const s=JSON.stringify(DB);if(host)host.postMessage({cmd:'save',content:s});else localStorage.setItem('ksav',s);}
function saveFile(name,content){
 if(host)return host.postMessage({cmd:'saveFile',name,content});
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content]));a.download=name;a.click();}
const L=(en,he)=>(DB&&S().uiLang==='he')?he:en;

// layouts and characters
const layoutId=lang=>lang==='he'?'hebrew':S().layoutEn;
const layout=lang=>LAYOUTS[layoutId(lang)];
const isLetter=c=>/[a-zא-ת]/i.test(c);
const FINALS='ךםןףץ';
function charFor(e,lang){
 if(lang==='he'&&e.altKey&&!e.metaKey&&NIKUD_KEYS[e.code])return NIKUD_KEYS[e.code];
 if(e.ctrlKey||e.altKey||e.metaKey)return null;
 if(e.code==='Space')return ' ';
 if(S().input==='os'||e.code.startsWith('Numpad'))return e.key.length===1?e.key:null;
 const m=layout(lang).map[e.code];if(!m)return null;
 let shift=e.shiftKey;
 if(lang==='en'&&/[a-z]/i.test(m[0])&&e.getModifierState('CapsLock'))shift=!shift;
 return m[shift?1:0];}
function cleanText(t,lang){
 const rev=layout(lang).rev;
 if(lang==='en')t=t.normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 t=t.normalize('NFC').replace(/[֑-ֽֿׁ-ׇ]/g,'').replace(/[־–—]/g,'-').replace(/[‘’׳]/g,"'").replace(/[“”״]/g,'"').replace(/…/g,'...').replace(/׃/g,':').replace(/\s+/g,' ').trim();
 return [...t].filter(c=>rev[c]).join('').replace(/ +/g,' ').trim();}

// lessons and generated text
const WORDS=l=>l==='he'?HE_WORDS:EN_WORDS, TEXTS=l=>l==='he'?HE_TEXTS:EN_TEXTS;
const charsOf=(codes,lang)=>codes.map(c=>layout(lang).map[c][0]);
function known(lang,upto){const s=new Set();LESSONS[lang].slice(0,upto+1).forEach(x=>x.codes&&charsOf(x.codes,lang).forEach(c=>s.add(c)));return s;}
const allLetters=lang=>lang==='he'?[...'אבגדהוזחטיכלמנסעפצקרשת'+FINALS]:[...'abcdefghijklmnopqrstuvwxyz'];
const wordsFrom=(lang,set)=>WORDS(lang).filter(w=>[...w].every(c=>set.has(c)));
// Made-up words, used when few real ones fit. Hebrew final letters only appear at the end.
// Made-up words must not spell a Shem or a vulgar word.
const NOT_ALLOWED=/יה|הי$|אלה|אלו|אדנ|שדי|אהי|צבא|זנ|זונ|fuc|fuk|shi?t|cun|cum|dic?k|ass|tit|sex|fag|nig|rap|coc?k|pis|slut|hor|jew|naz/;
function pseudo(lang,set,focus){for(let i=0;i<40;i++){const w=pseudoRaw(lang,set,focus);if(!NOT_ALLOWED.test(w))return w;}return pick([...set]);}
function pseudoRaw(lang,set,focus){
 const all=[...set].filter(isLetter);let mid=lang==='he'?all.filter(c=>!FINALS.includes(c)):all;
 if(!mid.length)return pick([...set]);
 const V='aeiou',vs=mid.filter(c=>V.includes(c)),cs=mid.filter(c=>!V.includes(c));
 const n=2+rnd(4);let w='';
 for(let i=0;i<n;i++){
  const f=focus.filter(c=>isLetter(c)&&(!FINALS.includes(c)||i===n-1));
  if(f.length&&Math.random()<.4)w+=pick(f);
  else if(lang==='en'&&vs.length&&cs.length)w+=pick((i+(w.length&&V.includes(w.at(-1))?0:1))%2?cs:vs);
  else if(i===n-1&&lang==='he'&&Math.random()<.3)w+=pick(all);
  else w+=pick(mid);}
 return w;}
function drill(chars){
 const a=chars,b=a.length>1?a[1]:a[0],x=a[0],out=[];
 [x+x+x,b+b+b,x+b+x,b+x+b,x+x+b+b].forEach(g=>out.push(g));
 for(let i=0;i<13;i++){let g,tries=0;do{g='';const n=2+rnd(3);for(let j=0;j<n;j++)g+=pick(a);}while(NOT_ALLOWED.test(g)&&++tries<30);out.push(g);}
 return out.join(' ');}
function practiceWords(lang,set,focus,count){
 const real=wordsFrom(lang,set),hit=real.filter(w=>focus.some(c=>w.includes(c)));
 const punct=focus.filter(c=>!isLetter(c)),out=[];
 for(let i=0;i<count;i++){
  let w;
  if(hit.length>5&&Math.random()<.65)w=pick(hit);
  else if(real.length>14&&Math.random()<.7)w=pick(real);
  else w=pseudo(lang,set,focus);
  if(punct.length&&Math.random()<.35)w+=pick(punct);
  if(w!==out.at(-1))out.push(w);else i--;}
 return out.join(' ');}
function withChars(lang,chars,count){
 const ws=WORDS(lang).slice(0,300),out=[];
 for(let i=0;i<count;i++){
  let w=pick(ws);const c=pick([...chars]);
  if(/\d/.test(c)){let n='';for(let j=0;j<1+rnd(3);j++)n+=pick([...chars]);out.push(Math.random()<.6?n:w);continue;}
  if(c==='"')w='"'+w+'"';else if(c==='(' )w='('+w+')';else if(c===')')w='('+w+')';
  else if(c==='-')w=w+'-'+pick(ws);else if(c==="'"&&lang==='en')w=w+"'s";
  else if('@#$'.includes(c))w=c+(c==='@'?w:1+rnd(99));else if(c==='%')w=(1+rnd(99))+'%';
  else if(c==='&'||c==='*')w=w+' '+c+' '+pick(ws);else w+=c;
  out.push(w);}
 return out.join(' ');}
const cap=w=>w[0].toUpperCase()+w.slice(1);
// Returns the list of exercise texts that make up a lesson.
function lessonSteps(lang,i){
 const l=LESSONS[lang][i],all=WORDS(lang);
 if(l.codes){const n=charsOf(l.codes,lang),s=known(lang,i);return[drill(n),practiceWords(lang,s,n,18),practiceWords(lang,s,n,24)];}
 if(l.review){const s=known(lang,i),f=[];LESSONS[lang].forEach((x,j)=>{if(j<i&&x.codes&&x.unit===l.unit)f.push(...charsOf(x.codes,lang));});return[practiceWords(lang,s,f,22),practiceWords(lang,s,f,28)];}
 if(l.caps){const g=n=>Array.from({length:n},()=>cap(pick(all))).join(' ');return[g(14),g(20)];}
 if(l.finals){const f=all.filter(w=>FINALS.includes(w.at(-1)));const g=n=>Array.from({length:n},()=>pick(f)).join(' ');return[drill([...FINALS]),g(18),g(24)];}
 if(l.chars)return[drill([...l.chars]),withChars(lang,l.chars,16),withChars(lang,l.chars,20)];
 if(l.words){const ws=all.slice(...l.words),g=n=>Array.from({length:n},()=>pick(ws)).join(' ');return[g(20),g(30)];}
 if(l.long){const ws=all.filter(w=>w.length>=(lang==='he'?5:7)),g=n=>Array.from({length:n},()=>pick(ws)).join(' ');return[g(14),g(20)];}
 return[cleanText(TEXTS(lang)[l.text].text,lang)];}
function lessonName(lang,i){
 const l=LESSONS[lang][i],f=a=>a.map(c=>lang==='en'&&isLetter(c)?c.toUpperCase():c).join('  ');
 if(l.codes)return f(charsOf(l.codes,lang));
 if(l.review)return L('Review','חזרה');if(l.caps)return L('Capital letters','אותיות גדולות');
 if(l.finals)return L('Final letters  ','אותיות סופיות  ')+[...FINALS].join(' ');
 if(l.chars)return [...l.chars].join('  ');if(l.long)return L('Long words','תיבות ארוכות');
 if(l.words)return L('Words ','תיבות ')+(l.words[0]?l.words[0]+'–':L('1–','1–'))+Math.min(l.words[1],WORDS(lang).length);
 const t=TEXTS(lang)[l.text];return lang==='he'?(S().uiLang==='he'?t.he:t.title):t.title;}

// statistics
const keyStats=lang=>Object.entries(P().keys[lang]).filter(([c,k])=>k.n>0&&c!==' ').map(([c,k])=>({c,n:k.n,err:k.err/k.n,ms:k.tn?k.ms/k.tn:0}));
function weakKeys(lang,count=6){
 const ks=keyStats(lang).filter(k=>isLetter(k.c)&&k.c===k.c.toLowerCase()&&k.n>=5);if(ks.length<4)return[];
 const avg=ks.reduce((a,k)=>a+k.ms,0)/ks.length||1;
 return ks.map(k=>({...k,score:k.err*4+k.ms/avg})).sort((a,b)=>b.score-a.score).slice(0,count).map(k=>k.c);}
const dayKey=t=>{const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');};
function streak(){
 const days=new Set(P().sessions.map(s=>dayKey(s.t)));let n=0;const d=new Date();
 // Shabbos is never counted as a missed day.
 if(!days.has(dayKey(d)))d.setDate(d.getDate()-1);
 for(;;){if(days.has(dayKey(d)))n++;else if(d.getDay()!==6)break;d.setDate(d.getDate()-1);if(n===0&&d.getDay()!==6&&!days.has(dayKey(d)))break;}
 return n;}
const todayMin=()=>P().sessions.filter(s=>dayKey(s.t)===dayKey(Date.now())).reduce((a,s)=>a+s.dur,0)/60;
const starsFor=(wpm,acc)=>S().scoring==='acc'?(acc>=97?3:acc>=94?2:acc>=88?1:0):acc>=97&&wpm>=S().target?3:acc>=94&&wpm>=S().target*.6?2:acc>=88?1:0;
const lessonStars=(lang,i)=>P().lessons[layoutId(lang)+':'+LESSONS[lang][i].id]?.stars||0;
const isOpen=(lang,i)=>S().unlockAll||i===0||lessonStars(lang,i-1)>0||lessonStars(lang,i)>0;
const nextLesson=lang=>{const i=LESSONS[lang].findIndex((_,j)=>!lessonStars(lang,j));return i<0?LESSONS[lang].length-1:i;};
const ACH=[
 ['first','First steps','צעד ראשון','Finish a lesson','סיום שיעור אחד',p=>Object.keys(p.lessons).length>=1],
 ['ten','Getting warm','מתחממים','Finish 10 lessons','סיום עשרה שיעורים',p=>Object.keys(p.lessons).length>=10],
 ['home','Home again','שורת הבית','3 stars on a lesson','שלשה כוכבים בשיעור',p=>Object.values(p.lessons).some(l=>l.stars===3)],
 ['en','English graduate','סיום אנגלית','Finish the English course','סיום כל שיעורי האנגלית',()=>LESSONS.en.every((_,i)=>lessonStars('en',i))],
 ['he','Sofer mahir','סופר מהיר','Finish the Lashon Hakodesh course','סיום כל שיעורי לשון הקודש',()=>LESSONS.he.every((_,i)=>lessonStars('he',i))],
 ['both','Two tongues','שתי לשונות','Practice both languages in one day','תרגול שתי הלשונות ביום אחד',p=>{const d=dayKey(Date.now()),s=p.sessions.filter(x=>dayKey(x.t)===d);return s.some(x=>x.lang==='en')&&s.some(x=>x.lang==='he');}],
 ...[30,50,70,100].map(n=>['w'+n,n+' WPM',n+' תיבות לדקה','Reach '+n+' words per minute','הגעה למהירות '+n,p=>p.sessions.some(s=>s.wpm>=n&&s.chars>=80)]),
 ['perfect','Not one slip','בלי טעות','100% accuracy over 150 keys','מאה וחמשים הקשות בלי טעות',p=>p.sessions.some(s=>s.acc===100&&s.chars>=150)],
 ...[3,7,30].map(n=>['s'+n,n+'-day streak','רצף '+n+' ימים','Practice '+n+' days running','תרגול '+n+' ימים רצופים',()=>streak()>=n]),
 ['k10','10,000 keys','עשרת אלפים','Type 10,000 keys','עשרת אלפים הקשות',p=>p.strokes>=1e4],
 ['k100','100,000 keys','מאה אלף','Type 100,000 keys','מאה אלף הקשות',p=>p.strokes>=1e5],
 ['rain','Rainmaker','מוריד הגשם','Score 500 in Word Rain','חמש מאות נקודות במשחק הגשם',p=>(p.best.rain||0)>=500],
 ['race','Front runner','רץ כצבי','Win a race','נצחון במרוץ',p=>p.best.race===1]];
function checkAch(){for(const a of ACH)if(!P().ach[a[0]]&&a[5](P())){P().ach[a[0]]=Date.now();toast('🏅 '+L(a[1],a[2]));beep('win');}}
function record(type,lang,r){
 if(r.chars<5)return;
 const p=P();p.sessions.push({t:Date.now(),type,lang,layout:layoutId(lang),wpm:r.wpm,acc:r.acc,dur:Math.round(r.dur),chars:r.chars,errors:r.errors});
 if(p.sessions.length>5000)p.sessions.splice(0,p.sessions.length-5000);
 checkAch();save();}

// sound
let AC=null;
function beep(kind){
 if(!DB||(kind==='err'?!S().errSound:!S().sound))return;
 try{AC=AC||new AudioContext();AC.resume();const t=AC.currentTime;
 const tone=(f,at,len,vol,type)=>{const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(vol,t+at);g.gain.exponentialRampToValueAtTime(.0001,t+at+len);o.connect(g).connect(AC.destination);o.start(t+at);o.stop(t+at+len);};
 if(kind==='key')tone(900+rnd(200),0,.03,.05,'triangle');
 else if(kind==='err')tone(150,0,.12,.1,'square');
 else [523,659,784].forEach((f,i)=>tone(f,i*.1,.25,.08,'sine'));}catch{}}

// typing engine
class Typer{
 constructor(o){Object.assign(this,{timeLimit:0,wallClock:false},o);this.mode=o.mode||S().errors;this.chars=[...o.text];this.bad=new Set();this.pos=0;this.total=0;this.wrong=0;this.active=0;this.start=0;this.last=0;this.done=false;this.slip=false;this.missed=new Set();this.slow=[];this.wordT=0;this.samples=[];this.render();
  if(this.pace)this.pv=setInterval(()=>this.movePace(),100);
  if(this.timeLimit||this.wallClock)this.iv=setInterval(()=>this.tick(),100);}
 render(){
  // A letter and its nekudos share one span so they render together.
  const words=[],cl=[];let w='',n=-1;
  for(let i=0;i<this.chars.length;){
   let t=this.chars[i],j=i+1;while(j<this.chars.length&&isMark(this.chars[j]))t+=this.chars[j++];
   n++;for(;i<j;i++)cl[i]=n;
   const sp=t===' ';w+=`<span class="c${sp?' sp':''}">${esc(t)}</span>`;if(sp||i===this.chars.length){words.push(w);w='';}}
  this.el.innerHTML=`<div class="typetext" dir="${this.lang==='he'?'rtl':'ltr'}" lang="${this.lang}">${words.map(x=>`<span class="w">${x}</span>`).join('')}</div>`;
  const els=$$('.c',this.el);this.spans=cl.map(k=>els[k]);this.mark();}
 movePace(){if(this.done||!this.start)return;const i=Math.floor((performance.now()-this.start)/1000*this.pace*5/60),s=this.spans[Math.min(i,this.spans.length-1)];if(s!==this.ps){this.ps?.classList.remove('pace');s?.classList.add('pace');this.ps=s;}}
 wordAt(i){let a=i,b=i;while(a>0&&this.chars[a-1]!==' ')a--;while(b<this.chars.length&&this.chars[b]!==' ')b++;return wordOnly(this.chars.slice(a,b).join(''));}
 wordDone(now){const i=this.pos-1,w=this.wordAt(i);if(w.length>2&&this.wordT)this.slow.push([w,(now-this.wordT)/w.length]);this.wordT=now;}
 mark(){
  const s=this.spans[this.pos];
  if(this.cur)this.cur.classList.remove('cur','slip');
  this.cur=s;if(s){s.classList.add('cur');
   const box=this.el,top=s.getBoundingClientRect().top-box.getBoundingClientRect().top+box.scrollTop;
   const want=Math.max(0,top-box.clientHeight*.38);if(Math.abs(want-box.scrollTop)>s.offsetHeight*.8||want<box.scrollTop)box.scrollTop=want;}
  this.onNext?.(this.chars[this.pos]);}
 elapsed(){return this.start?(this.wallClock||this.timeLimit?(performance.now()-this.start)/1000:this.active/1000):0;}
 stats(){
  const dur=this.timeLimit?Math.min(this.elapsed(),this.timeLimit):this.elapsed(),good=this.pos-this.bad.size;
  return{wpm:dur>1?Math.round(good/5/(dur/60)):0,acc:this.total?Math.round((this.total-this.wrong)/this.total*1000)/10:100,dur,chars:good,errors:this.wrong,keys:this.total,progress:this.pos/this.chars.length};}
 tick(){if(this.done)return;this.onProgress?.(this.stats());if(this.timeLimit&&this.start&&this.elapsed()>=this.timeLimit)this.finish();}
 key(e){
  if(this.done)return;
  if(e.key==='Backspace'){
   e.preventDefault();if(this.mode==='block'||!this.pos)return;
   do{this.pos--;this.bad.delete(this.pos);this.spans[this.pos].classList.remove('ok','bad');}while(e.ctrlKey&&this.pos&&this.chars[this.pos-1]!==' ');
   this.mark();return;}
  if(e.key==='Alt'||e.key==='AltGraph'){e.preventDefault();return;}
  const ch=charFor(e,this.lang);if(ch===null)return;
  e.preventDefault();if(e.repeat)return;
  const now=performance.now(),dt=this.last?now-this.last:0;
  if(!this.start)this.start=now;else this.active+=Math.min(dt,3000);
  this.last=now;
  if(this.mode==='fix'&&this.bad.size){beep('err');this.onFix?.();return;}
  // Nekudos on one letter may be typed in any order.
  if(isMark(ch))for(let j=this.pos;j<this.chars.length&&isMark(this.chars[j]);j++)if(this.chars[j]===ch){[this.chars[this.pos],this.chars[j]]=[this.chars[j],this.chars[this.pos]];break;}
  const want=this.chars[this.pos],ks=P().keys[this.lang];
  const k=ks[want]||(ks[want]={n:0,err:0,ms:0,tn:0});
  this.total++;P().strokes++;
  const ok=ch===want;
  if(ok){
   if(!this.slip){k.n++;if(dt>0&&dt<2000){k.ms+=dt;k.tn++;}}
   this.slip=false;this.spans[this.pos].classList.add('ok');if(want===' ')this.wordDone(now);if(!this.wordT)this.wordT=now;this.pos++;beep('key');this.onKey?.(e.code,true);
  }else{
   this.wrong++;if(want!==' '){const w=this.wordAt(this.pos);if(w.length>1&&![...w].some(isMark))this.missed.add(w);}beep('err');this.onKey?.(e.code,false);
   if(this.mode==='block'){
    if(!this.slip){k.n++;k.err++;}
    this.slip=true;this.spans[this.pos].classList.add('missed');this.cur.classList.add('slip');this.onProgress?.(this.stats());return;}
   k.n++;k.err++;this.bad.add(this.pos);this.spans[this.pos].classList.add('bad');this.pos++;}
  const el=this.elapsed();if(el>=(this.samples.length+1)*2){const s=this.stats();while(el>=(this.samples.length+1)*2)this.samples.push({y:s.wpm,d:(this.samples.length+1)*2+'s'});}
  if(this.pos>=this.chars.length&&!(this.mode==='fix'&&this.bad.size)){if(this.more){this.extend(this.more());}else return this.finish();}
  this.mark();if(this.mode==='fix'&&this.bad.size)this.onFix?.();this.onProgress?.(this.stats());}
 extend(t){this.chars.push(...' '+t);const keep=this.spans.map(s=>s.className);this.render();this.spans.forEach((s,i)=>{if(keep[i])s.className=keep[i];});this.spans.forEach(s=>s.classList.remove('cur','slip'));this.mark();}
 finish(){if(this.done)return;this.done=true;clearInterval(this.iv);clearInterval(this.pv);const r=this.stats();r.missed=this.missed;r.slow=this.slow;r.samples=this.samples;r.wall=this.start?(performance.now()-this.start)/1000:0;this.onDone?.(r);}
 stop(){this.done=true;clearInterval(this.iv);clearInterval(this.pv);}
}
