// Hands drawn over the on-screen keyboard (artwork in hand-left.svg; the right hand is its
// mirror image). Fingers rest on the home row and the finger for the next key reaches to it.
const SVGNS='http://www.w3.org/2000/svg';
// Parts of hand-left.svg and the finger number each one gets on the left and right hand.
const HAND_PARTS=[['finger-little',0,7],['finger-ring',1,6],['finger-middle',2,5],['finger-index',3,4],['thumb',8,8]];
const MAX_STRETCH=1.55; // beyond this the whole hand moves toward the key
const Hands={
 art:null,kb:null,svg:null,parts:[],tips:null,last:{code:null},raf:0,ro:null,
 doc:null,
 load(){return this.art??=fetch('hand-left.svg').then(r=>r.text()).then(t=>this.doc=new DOMParser().parseFromString(t,'image/svg+xml'));},
 // Called once the page with the keyboard is on screen.
 init(){
  if(S().hands!=='on')return;
  const kb=$('.kb:not(.heat)');if(!kb||!$('#fname')||kb.querySelector('.handov'))return;
  this.ro?.disconnect();cancelAnimationFrame(this.raf);
  this.kb=kb;kb.classList.add('withhands');
  const svg=this.svg=document.createElementNS(SVGNS,'svg');svg.setAttribute('class','handov');svg.setAttribute('aria-hidden','true');kb.append(svg);
  // The artwork is loaded at startup, so the hands are normally drawn straight away.
  const build=doc=>{
   if(svg!==this.svg||!svg.isConnected)return;
   this.parts=[];
   for(const h of [0,1]){
    const hand=document.createElementNS(SVGNS,'g');hand.setAttribute('class','hand');svg.append(hand);
    // Resting fingers and palm are faint; the finger to press moves to a stronger layer.
    const inner=document.createElementNS(SVGNS,'g'),top=document.createElementNS(SVGNS,'g');inner.setAttribute('class','low');top.setAttribute('class','top');hand.append(inner,top);
    for(const [id,fl,fr] of HAND_PARTS){
     const src=doc.getElementById(id),g=src.cloneNode(true),f=h?fr:fl;
     g.removeAttribute('id');g.setAttribute('class','fg hf');g.dataset.f=f;if(f===8)g.dataset.side=h?'r':'l';
     const num=a=>src.getAttribute(a).split(',').map(Number);
     inner.append(g);this.parts.push({g,h,f,K:num('data-knuckle'),T:num('data-tip')});}
    const palm=doc.getElementById('palm').cloneNode(true);palm.removeAttribute('id');inner.append(palm);
    this.parts.filter(p=>p.h===h).forEach(p=>{p.inner=inner;p.top=top;});}
   this.tips=null;this.layout();this.draw(this.target());
   this.ro=new ResizeObserver(()=>{if(this.svg?.isConnected){this.layout();this.draw(this.target());}else this.ro.disconnect();});
   this.ro.observe(kb);};
  if(this.doc)build(this.doc);else this.load().then(build);},
 at(code){
  const k=this.kb.querySelector(`.key[data-code="${code}"]`);if(!k)return null;
  const a=k.getBoundingClientRect(),b=this.kb.getBoundingClientRect();
  return{x:a.left-b.left+a.width/2,y:a.top-b.top+a.height/2};},
 // Screen position = hand position * scale, mirrored for the right hand.
 toScreen(h,x,y){return{x:this.ox[h]+x*this.sx[h],y:this.oy+y*this.s};},
 toHand(h,p){return[(p.x-this.ox[h])/this.sx[h],(p.y-this.oy)/this.s];},
 layout(){
  const A=this.at('KeyA'),F=this.at('KeyF'),J=this.at('KeyJ');if(!A||!F||!J||!this.parts.length)return;
  const s=this.s=(F.x-A.x)/300;
  // Left: little finger's rest tip (60,100) on A. Right: mirrored, index tip (360,100) on J.
  this.sx=[s,-s];this.ox=[A.x-60*s,J.x+360*s];this.oy=A.y-100*s;
  this.svg.querySelectorAll('.hand').forEach((g,h)=>g.setAttribute('transform',`translate(${this.ox[h]} ${this.oy}) scale(${this.sx[h]} ${s})`));
  this.rest=this.parts.map(p=>this.toScreen(p.h,...p.T));
  const W=this.kb.getBoundingClientRect().width,H=this.oy+470*s,kbH=this.kb.getBoundingClientRect().height-parseFloat(this.kb.style.paddingBottom||0);
  this.svg.setAttribute('width',W);this.svg.setAttribute('height',H);this.svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
  this.kb.style.paddingBottom=Math.max(0,H-kbH)+'px';
  if(!this.tips)this.tips=this.rest.map(q=>({...q}));},
 // Where each fingertip goes for the key asked for.
 target(){
  if(!this.rest)return[];
  const t=this.rest.map(q=>({...q})),{code,shift,alt}=this.last;
  if(!code)return t;
  const go=(f,c,side)=>{const q=this.at(c),i=this.parts.findIndex(p=>p.f===f&&(f!==8||p.h===(side==='r'?1:0)));if(q&&i>=0)t[i]=q;};
  const f=code==='ShiftLeft'?0:code==='ShiftRight'?7:code==='AltRight'?8:code==='Space'?-1:FINGERS[code];
  if(f===8)go(8,code,'r');else if(f>=0&&f!==undefined)go(f,code);
  if(shift)go(f<4?7:0,f<4?'ShiftRight':'ShiftLeft');
  if(alt)go(8,'AltRight','r');
  return t;},
 pose(code,shift=false,alt=false){
  this.last={code,shift,alt};
  if(!this.svg?.isConnected||!this.rest)return;
  const to=this.target(),from=this.tips.map(q=>({...q})),start=performance.now(),ms=matchMedia('(prefers-reduced-motion: reduce)').matches?0:150;
  cancelAnimationFrame(this.raf);
  if(!ms)return this.draw(to);
  const step=now=>{const k=Math.min(1,(now-start)/ms),e=1-(1-k)*(1-k);
   this.draw(to.map((q,i)=>({x:from[i].x+(q.x-from[i].x)*e,y:from[i].y+(q.y-from[i].y)*e})));
   if(k<1)this.raf=requestAnimationFrame(step);};
  this.raf=requestAnimationFrame(step);},
 // Each finger turns around its knuckle and stretches to reach its tip.
 draw(tips){
  if(!this.rest)return;this.tips=tips;
  const moved=this.parts.map((p,i)=>Math.hypot(tips[i].x-this.rest[i].x,tips[i].y-this.rest[i].y)>.5);
  for(const h of [0,1]){
   // Move the whole hand when a finger would have to stretch too far.
   let sh=[0,0];
   this.parts.forEach((p,i)=>{if(p.h!==h||!moved[i])return;
    const [x,y]=this.toHand(h,tips[i]),vx=x-p.K[0],vy=y-p.K[1],len=Math.hypot(vx,vy),max=Math.hypot(p.T[0]-p.K[0],p.T[1]-p.K[1])*MAX_STRETCH;
    if(len>max&&p.f!==8){const k=(len-max)/len;if(Math.abs(vy*k)>Math.abs(sh[1]))sh=[vx*k,vy*k];}});
   const hp=this.parts.find(p=>p.h===h);for(const g of [hp.inner,hp.top])g.setAttribute('transform',`translate(${sh[0]} ${sh[1]})`);
   this.parts.forEach((p,i)=>{if(p.h!==h)return;
    if(!moved[i]){p.g.removeAttribute('transform');return;}
    const [x,y]=this.toHand(h,tips[i]),K=p.K,a0=Math.atan2(p.T[1]-K[1],p.T[0]-K[0]),a1=Math.atan2(y-sh[1]-K[1],x-sh[0]-K[0]);
    const k=Math.min(2.2,Math.max(.55,Math.hypot(x-sh[0]-K[0],y-sh[1]-K[1])/Math.hypot(p.T[0]-K[0],p.T[1]-K[1]))),d=180/Math.PI;
    p.g.setAttribute('transform',`translate(${K[0]} ${K[1]}) rotate(${(a1-a0)*d}) rotate(${a0*d}) scale(${k} 1) rotate(${-a0*d}) translate(${-K[0]} ${-K[1]})`);});}
  this.restack();},
 // Fingers marked 'on' go to the stronger layer; the others stay under the palm.
 restack(){
  for(const p of this.parts){const to=p.g.classList.contains('on')?p.top:p.inner;
   if(p.g.parentNode!==to){if(to===p.inner)to.insertBefore(p.g,to.lastChild);else to.append(p.g);}}},
 tap(code){
  if(!this.svg?.isConnected)return;
  const f=code==='Space'?8:FINGERS[code];
  this.svg.querySelectorAll(`.hf[data-f="${f}"]`).forEach(g=>{g.classList.add('tap');setTimeout(()=>g.classList.remove('tap'),140);});}
};
Hands.load().catch(()=>{});
