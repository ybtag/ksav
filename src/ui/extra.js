// Missed-word drills, whole books, nekudos, practice calendar and the family scoreboard.

// words you missed
const wordOnly=w=>w.replace(/^[^a-zא-ת]+|[^a-zא-ת]+$/gi,'');
const troubleWords=(lang,n=20)=>Object.entries(P().missed[lang]).sort((a,b)=>b[1]-a[1]).slice(0,n).map(x=>x[0]);
function noteMissed(lang,words){
 const m=P().missed[lang];for(const w of words)if(w.length>1)m[w]=Math.min(9,(m[w]||0)+1);
 for(const w of Object.entries(m).sort((a,b)=>b[1]-a[1]).slice(200))delete m[w[0]];}
// Each word five times, without immediate repeats where possible.
function drillText(words){
 const out=[];for(let r=0;r<5;r++){let s=shuffle(words);if(s.length>1&&s[0]===out.at(-1))s.push(s.shift());out.push(...s);}
 return out.join(' ');}
function drillWords(lang,words,back='practice'){
 words=[...new Set(words)].slice(0,8);if(!words.length)return;
 go('practice');
 typePage({title:L('Words to strengthen','תיבות לחיזוק'),sub:langName(lang)+' · '+L('each word five times','כל תיבה חמש פעמים'),steps:[drillText(words)],lang,type:'drill',back,again:()=>drillWords(lang,words,back),
  finish:(r,missed)=>{const m=P().missed[lang];for(const w of words)if(!missed.has(w)&&m[w]){m[w]-=2;if(m[w]<=0)delete m[w];}return{};}});}

// pace cursor
function paceFor(lang){
 const k=S().pacer;if(k==='off')return 0;if(k==='goal')return S().target;
 const ss=P().sessions.filter(s=>s.lang===lang&&s.chars>=50);if(!ss.length)return 0;
 return k==='best'?Math.max(...ss.map(s=>s.wpm)):Math.round(ss.slice(-10).reduce((a,s)=>a+s.wpm,0)/Math.min(10,ss.length));}

// books
const allBooks=lang=>[...(lang==='he'?HE_BOOKS:[]),...P().library.filter(b=>b.lang===lang)];
const bookTitle=b=>S().uiLang==='he'&&b.he?b.he:b.title;
function splitBook(text){
 const parts=[];let cur='';
 for(const w of text.split(' ')){cur+=(cur?' ':'')+w;if((cur.length>300&&/[.!?:]"?$/.test(w))||cur.length>520){parts.push(cur);cur='';}}
 if(cur)parts.push(cur);return parts;}
const partOf=(b,i)=>Array.isArray(b.parts[i])?{ch:b.parts[i][0],text:b.parts[i][1]}:{text:b.parts[i]};
function openBook(b,i=P().books[b.id]||0){
 if(i>=b.parts.length)i=0;
 const p=partOf(b,i),body=cleanText(p.text,b.lang);P().books[b.id]=i;save();
 go('texts');
 typePage({title:bookTitle(b),sub:(p.ch?L('Chapter ','פרק ')+p.ch+' · ':'')+`${L('Part','חלק')} ${i+1} / ${b.parts.length}`,steps:[body],lang:b.lang,type:'book',back:'texts',again:()=>openBook(b,i),
  finish:()=>{P().books[b.id]=i+1;const more=i+1<b.parts.length;return{title:more?undefined:L('You finished the whole book!','סיימת את הספר!'),msg:more?L('Your place is saved.','המקום נשמר.'):'',next:more?()=>openBook(b,i+1):null};}});}
function booksHTML(lang){
 const bs=allBooks(lang);
 return `<h2>${L('Whole books','ספרים שלמים')}</h2><p class="mut">${L('Type a book from beginning to end. Your place is kept.','הקלדת ספר מתחלתו ועד סופו. המקום נשמר.')}</p><div class="grid">${bs.map((b,i)=>{const at=Math.min(P().books[b.id]||0,b.parts.length);return `<div class="card"><b dir="auto">${esc(bookTitle(b))}</b><div class="bar" style="margin:10px 0 4px"><i style="width:${at/b.parts.length*100}%"></i></div><small class="mut"><bdi>${at} / ${b.parts.length}</bdi> ${L('parts','חלקים')}</small><div class="row" style="margin-top:10px"><button class="btn sm pri" data-book="${i}">${at===b.parts.length?L('Start over','מתחילה'):at?L('Continue','המשך'):L('Begin','התחל')}</button><label class="mut">${L('Part','חלק')} <input type="number" data-part="${i}" min="1" max="${b.parts.length}" value="${at===b.parts.length?1:at+1}" style="width:68px;padding:3px 6px"></label>${P().library.includes(b)?`<button class="btn sm dan" data-bdel="${i}">${L('Delete','מחק')}</button>`:''}</div></div>`;}).join('')}</div><p></p><button class="btn" id="addbook">+ ${L('Add a book (.txt or .epub)','הוספת ספר')}</button><input type="file" id="bookfile" accept=".txt,.epub" hidden>`;}
function bindBooks(lang){
 const bs=allBooks(lang);
 on('[data-book]',b=>{const x=bs[+b.dataset.book],n=Math.round(+$(`[data-part="${b.dataset.book}"]`).value)||1;openBook(x,clamp(n-1,0,x.parts.length-1));});
 on('[data-bdel]',b=>{const x=bs[+b.dataset.bdel];ask(L('Delete this book?','למחוק את הספר?'),()=>{P().library=P().library.filter(y=>y!==x);delete P().books[x.id];save();go('texts');});});
 $('#addbook').onclick=()=>$('#bookfile').click();
 $('#bookfile').onchange=async e=>{
  const f=e.target.files[0];if(!f)return;
  try{
   if(f.size>3e7)throw Error(L('That file is too large.','הקובץ גדול מדי.'));
   const buf=await f.arrayBuffer(),r=/\.epub$/i.test(f.name)?await readEpub(buf):{text:decodeText(buf,lang)};
   const full=cleanText(r.text,lang),text=full.slice(0,1.5e6);
   if(text.length<50)throw Error(L('No typeable text found for this language.','אין כאן טקסט להקלדה.'));
   const b={id:'u'+Date.now().toString(36),lang,title:(r.title||f.name.replace(/\.\w+$/,'')).slice(0,80),parts:splitBook(text)};
   P().library.push(b);save();go('texts');toast(full.length>text.length?L('Added. Only the first part of this very long book was kept.','נוסף. נשמר רק חלקו הראשון.'):L('Added','נוסף'));
  }catch(x){toast(x.message||L('That book could not be read.','אי אפשר לקרוא את הספר.'));}};}
function decodeText(buf,lang){try{return new TextDecoder('utf-8',{fatal:true}).decode(buf);}catch{return new TextDecoder(lang==='he'?'windows-1255':'windows-1252').decode(buf);}}
// Reads the text of an EPUB (a zip of XHTML files) in spine order.
async function readEpub(buf){
 const v=new DataView(buf),u8=new Uint8Array(buf),td=new TextDecoder(),files={};let e=buf.byteLength-22;
 while(e>=0&&v.getUint32(e,true)!==0x06054b50)e--;
 const bad=()=>Error(L('That is not a readable EPUB.','אין זה קובץ EPUB תקין.'));if(e<0)throw bad();
 let p=v.getUint32(e+16,true);
 for(let i=v.getUint16(e+10,true);i>0;i--){
  if(v.getUint32(p,true)!==0x02014b50)throw bad();
  const nl=v.getUint16(p+28,true),name=td.decode(u8.subarray(p+46,p+46+nl));
  files[name]={method:v.getUint16(p+10,true),size:v.getUint32(p+20,true),at:v.getUint32(p+42,true)};
  p+=46+nl+v.getUint16(p+30,true)+v.getUint16(p+32,true);}
 const read=async n=>{
  const f=files[n];if(!f)throw bad();
  const s=f.at+30+v.getUint16(f.at+26,true)+v.getUint16(f.at+28,true),raw=u8.subarray(s,s+f.size);
  if(f.method===0)return td.decode(raw);if(f.method!==8)throw bad();
  const rd=new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
  const d=new TextDecoder();let out='',n2=0;
  for(;;){const{done,value}=await rd.read();if(done)break;n2+=value.length;if(n2>8e6){rd.cancel();throw bad();}out+=d.decode(value,{stream:true});}
  return out;};
 const xml=t=>new DOMParser().parseFromString(t,'application/xml'),tags=(d,n)=>[...d.getElementsByTagNameNS('*',n)];
 if(files['META-INF/encryption.xml']&&files['META-INF/rights.xml'])throw Error(L('That EPUB is copy-protected.','הספר נעול.'));
 const opfPath=tags(xml(await read('META-INF/container.xml')),'rootfile')[0]?.getAttribute('full-path');if(!opfPath)throw bad();
 const opf=xml(await read(opfPath)),base=opfPath.includes('/')?opfPath.slice(0,opfPath.lastIndexOf('/')+1):'';
 const items={};tags(opf,'item').forEach(x=>items[x.getAttribute('id')]=x.getAttribute('href'));
 let text='';
 for(const r of tags(opf,'itemref')){
  const h=items[r.getAttribute('idref')];if(!h)continue;
  const path=new URL(h,'http://x/'+base).pathname.slice(1),name=decodeURIComponent(path);if(!files[name])continue;
  const d=new DOMParser().parseFromString(await read(name),'text/html');d.querySelectorAll('script,style,head').forEach(x=>x.remove());
  d.querySelectorAll('p,div,li,br,h1,h2,h3,h4,h5,h6,td').forEach(x=>x.append(' '));
  text+=' '+(d.body?.textContent||'');if(text.length>2e6)break;}
 return{title:tags(opf,'title')[0]?.textContent.trim(),text};}

// nekudos
const MARK_NAMES={'ָ':['Kamatz','קמץ'],'ַ':['Patach','פתח'],'ֵ':['Tzeirei','צירי'],'ֶ':['Segol','סגול'],'ִ':['Chirik','חיריק'],'ְ':['Sheva','שוא'],'ֹ':['Cholam','חולם'],'ֻ':['Kubutz','קובוץ'],'ּ':['Dagesh','דגש'],'ׁ':['Shin dot','נקודת שין'],'ׂ':['Sin dot','נקודת שין שמאלית'],'ֲ':['Chataf patach','חטף פתח'],'ֱ':['Chataf segol','חטף סגול'],'ֳ':['Chataf kamatz','חטף קמץ']};
const NIKUD_GROUPS=['ַָ','ֵֶ','ְִ','ֹֻ','ּ','ׁׂ','ֱֲֳ',Object.keys(MARK_NAMES).join('')].map((m,i)=>({id:'n'+i,marks:[...m],name:m.length>4?L2('All nekudos','כל הנקודות'):[...m].map(x=>x)}));
function L2(en,he){return{en,he};}
const markName=m=>L(...MARK_NAMES[m]);
const nikudGroups=()=>NIKUD_GROUPS.map(g=>({...g,name:Array.isArray(g.name)?g.marks.map(markName).join(' · '):L(g.name.en,g.name.he)}));
const isMark=c=>c>='ְ'&&c<='ׂ';
function nikudSteps(g){
 const L1=[...'אבגדהוזחטיכלמנסעפצקרת'],syl=m=>(m==='ׁ'||m==='ׂ'?'ש':m==='ּ'?pick([...'בגדכפת']):m==='ֹ'?pick([...'בגדוכלמ']):pick(L1))+m;
 // Syllables are separated by spaces so they don't form words.
 const a=Array.from({length:18},(_,i)=>syl(g.marks[i%Math.min(g.marks.length,18)])).join(' '),b=Array.from({length:22},()=>syl(pick(g.marks))).join(' ');
 const ws=[...new Set(HE_POINTED.flatMap(t=>t.text.split(/[ .,]+/)))].filter(w=>w&&!w.includes("'")&&!/ק[ְ-ּ]*[יֵיךנ].*$/.test(w)&&g.marks.some(m=>w.includes(m)));
 let c=[];while(ws.length&&c.length<14)c.push(...shuffle(ws));
 return c.length?[a,b,c.slice(0,14).join(' ')]:[a,b];}
function typePointed(t){
 go('texts');
 typePage({title:(S().uiLang==='he'?t.he:t.title),sub:L('With nekudos','מנוקד'),steps:[t.text],lang:'he',type:'nikud',back:'texts',again:()=>typePointed(t)});}
const pointedHTML=()=>`<h2>${L('With nekudos','מנוקד')}</h2><p class="mut">${L('Hold the right Alt key (AltGr) and press the key shown to add each nekudah. Learn them first on the Keyboard page.','לוחצים על Alt ימני עם המקש המסומן. הלימוד בעמוד המקלדת.')}</p><div class="grid">${HE_POINTED.map((t,i)=>`<div class="card"><b>${esc(S().uiLang==='he'?t.he:t.title)}</b><p class="mut" dir="rtl" style="margin-top:6px">${esc(t.text.slice(0,70))}…</p><button class="btn sm pri" data-pt="${i}">${L('Type it','הקלד')}</button></div>`).join('')}</div>`;

// symbols for programmers
const CODE=['for (let i = 0; i < 10; i++) { sum += a[i]; }','if (x >= 0 && y != null) { return true; }','const name = user["name"] || "guest";','def add(a, b=1): return a + b','print(f"{total:.2f} <- {len(items)}")','<a href="/home" class="link">Home</a>','SELECT * FROM users WHERE id = 42;','git commit -m "fix: #17" && git push','while (!done) { n = n * 2 % 7; }','let map = new Map([["key", 1], ["id", 2]]);','#include <stdio.h> int main(void) { return 0; }','x = [n ** 2 for n in range(5) if n > 1]'];

// calendar, report and scoreboard
function calendarHTML(){
 const by={};P().sessions.forEach(s=>{const k=dayKey(s.t);by[k]=(by[k]||0)+s.dur/60;});
 const end=new Date(),cells=[];const d=new Date(end);d.setDate(d.getDate()-d.getDay()-7*25);
 for(;dayKey(d)<=dayKey(end);d.setDate(d.getDate()+1)){const m=by[dayKey(d)]||0,lv=m===0?0:m<3?1:m<8?2:m<15?3:4;cells.push(`<i class="l${lv}" title="${d.toLocaleDateString(S().uiLang==='he'?'he':'en')}: ${Math.round(m*10)/10} ${L('min','דקות')}"></i>`);}
 return `<h2>${L('Last 26 weeks','עשרים ושש שבועות')}</h2><div class="card"><div class="cal" role="img" aria-label="${L('Practice calendar','לוח תרגול')}">${cells.join('')}</div><div class="row mut" style="margin-top:8px;font-size:13px;gap:5px">${L('Less','פחות')} <span class="cal key1"><i class="l0"></i><i class="l1"></i><i class="l2"></i><i class="l3"></i><i class="l4"></i></span> ${L('More minutes','יותר')}</div></div>`;}
function weekAverage(){const t=Date.now()-7*864e5;return Math.round(P().sessions.filter(s=>s.t>t).reduce((a,s)=>a+s.dur,0)/60/7*10)/10;}
function scoreboardHTML(){
 if(DB.profiles.length<2)return'';
 const best=(p,l)=>Math.max(0,...p.sessions.filter(s=>s.lang===l&&s.chars>=50).map(s=>s.wpm)),week=p=>Math.round(p.sessions.filter(s=>s.t>Date.now()-7*864e5).reduce((a,s)=>a+s.dur,0)/60);
 const rows=DB.profiles.map(p=>({n:p.name,e:best(p,'en'),h:best(p,'he'),w:week(p)})).sort((a,b)=>b.w-a.w);
 return `<h2>${L('Scoreboard','טבלה')}</h2><div class="card"><table><thead><tr><th>${L('Name','שם')}</th><th>${L('Minutes this week','דקות השבוע')}</th><th>${L('Best wpm, English','שיא באנגלית')}</th><th>${L('Best wpm, Lashon Hakodesh','שיא בלשון הקודש')}</th></tr></thead><tbody>${rows.map(r=>`<tr><td><bdi>${esc(r.n)}</bdi></td><td>${r.w}</td><td>${r.e||'-'}</td><td>${r.h||'-'}</td></tr>`).join('')}</tbody></table></div>`;}
