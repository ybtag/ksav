"""Builds src/ui/hebrew.js from Hebrew Wikisource. Responses are cached in the temp folder."""
import os,tempfile,hashlib,json,re,subprocess,collections,sys
def api(titles):
    a=['curl','-sSfG','--compressed','-m','60','--retry','4','--retry-all-errors','https://he.wikisource.org/w/api.php']
    for k,v in dict(action='query',format='json',formatversion='2',prop='revisions',rvprop='content',rvslots='main',titles='|'.join(titles)).items(): a+=['--data-urlencode',f'{k}={v}']
    f=os.path.join(tempfile.gettempdir(),'ksavws_'+hashlib.md5('|'.join(titles).encode()).hexdigest()+'.json')
    try: return json.load(open(f,encoding='utf8'))
    except (OSError,ValueError): pass
    d=json.loads(subprocess.run(a,capture_output=True,check=True).stdout)
    json.dump(d,open(f,'w',encoding='utf8')); return d
PAGES={}
def fetch(titles):
    need=[t for t in dict.fromkeys(titles) if t not in PAGES]
    for i in range(0,len(need),12):
        for p in api(need[i:i+12])['query']['pages']:
            PAGES[p['title']]='' if p.get('missing') else p['revisions'][0]['slots']['main']['content']
        print('fetched',min(i+12,len(need)),'/',len(need),flush=True)
def num(n):
    out=''
    for v,c in [(100,'ק'),(90,'צ'),(80,'פ'),(70,'ע'),(60,'ס'),(50,'נ'),(40,'מ'),(30,'ל'),(20,'כ')]:
        if n>=v: out+=c; n-=v
    if n in(15,16): return out+{15:'טו',16:'טז'}[n]
    if n>=10: out+='י'; n-=10
    return out+('אבגדהוזחט'[n-1] if n else '')
tan=lambda b,c:f'{b} {num(c)}/כתיב'
mis=lambda b,c:f'משנה {b} {num(c)} דפוסים'
odd=collections.Counter()
def clean(s):
    s=re.sub(r'<ref.*?</ref>|<!--.*?-->','',s,flags=re.S)
    s=re.sub(r'<[^>]+>','',s)
    def tpl(m):
        n,*args=[x.strip() for x in m[1].split('|')]
        pos=[x for x in args if not re.match(r'[^=]*=',x)]
        if n in('כו"ק','קו"כ','מ:כו"ק כתיב מילה חדה וקרי תרתין מילין'): return pos[1]   # read the keri
        if n in('תנא','אמורא'): return pos[-1]                                  # link target, then the text shown
        if n=='מ:קמץ': return args[0].split('=')[1]
        if n in('מ:אות-ג','מ:אות-ק','גלגל-2','צמ','צ','קו"כ-אם'): return pos[0]
        if n in('מ:ששש','ש','סס','ססס','פרשה-מרכז'): return ' '
        if n in('תויט','ממ','מ"מ','הערה','מ:הערה','קטן'): return ''
        odd[n]+=1; return ''
    for _ in range(5): s=re.sub(r'\{\{([^{}]*)\}\}',tpl,s)
    s=re.sub(r'\n[ *:]+',' ',s)
    s=re.sub(r'\[\[(?:[^\]|]*\|)?([^\]]*)\]\]',r'\1',s)
    s=re.sub('[\u0591-\u05bd\u05bf-\u05c7]','',s).replace('־',' ').replace('׳',"'").replace('״','"').replace("'''",'')
    s=re.sub(r'\([^()]*\)|[*:]+\s*$','',s)
    s=re.sub(r'(?<![א-ת])([ושמכלבה]{0,3})יהוה(?![א-ת])',r"\1ה'",s)
    s=re.sub(r'אלה(?=(ים|י|יך|ינו|יכם|יהם|יו)(?![א-ת]))','אלק',s).replace('אלוה','אלוק')
    s=re.sub(r'\s*[—–]\s*',' - ',s)
    s=re.sub(r'\s+',' ',s)
    s=re.sub(r'[\u200c-\u200f]','',s)
    s=re.sub(r'(?<![^\s])(#|\d+\.) ','',s)                 # wiki list bullets
    s=re.sub(r'(\S+) \[\1\]',r'\1',s)                      # variant repeating the word before it
    s=re.sub(r'\[https?:[^\]]*\]','',s).replace('[','').replace(']','')
    return re.sub(r' +(?=[,.;:?!])','',s).strip()
def verses(title):
    return {m[1]:clean(m[2]) for m in re.finditer(r'<קטע התחלה=([א-ת]{1,3})/>(.*?)<קטע סוף=\1/>',PAGES.get(title,''),re.S)}
T,M=tan,mis
P=[('Avos 1:1','אבות א, א',M,'אבות',1,1,1),('Avos 1:2','אבות א, ב',M,'אבות',1,2,2),('Avos 1:14','אבות א, יד',M,'אבות',1,14,15),('Avos 2:1','אבות ב, א',M,'אבות',2,1,1),('Avos 4:1','אבות ד, א',M,'אבות',4,1,1),('Avos 5:20','אבות ה, כ',M,'אבות',5,20,20),
('Shir HaMaalos (Tehillim 133)','תהלים קלג',T,'תהלים',133,1,3),('Tehillim 23','תהלים כג',T,'תהלים',23,1,6),('Tehillim 1','תהלים א',T,'תהלים',1,1,6),('Tehillim 121','תהלים קכא',T,'תהלים',121,1,8),
('Bereishis 1','בראשית א, א-ה',T,'בראשית',1,1,5),('Lech Lecha','בראשית יב, א-ג',T,'בראשית',12,1,3),('Mah Tovu','במדבר כד, ה-ז',T,'במדבר',24,5,7),('Shema','דברים ו, ד-ט',T,'דברים',6,4,9),('Haazinu','דברים לב, א-ד',T,'דברים',32,1,4),
('Mishlei 6: the ant','משלי ו, ו-יא',T,'משלי',6,6,11),('Mishlei 3: wisdom','משלי ג, יג-יח',T,'משלי',3,13,18),('Eishes Chayil','משלי לא, י-כ',T,'משלי',31,10,20),('Koheles 1','קהלת א, א-ט',T,'קהלת',1,1,9),('Koheles 3','קהלת ג, א-ח',T,'קהלת',3,1,8),('Shir HaShirim 2','שיר השירים ב, יא-יג',T,'שיר השירים',2,11,13),('Yeshayahu 2','ישעיהו ב, ב-ד',T,'ישעיהו',2,2,4),
('Berachos 1:1','ברכות א, א',M,'ברכות',1,1,1),('Peah 1:1','פאה א, א',M,'פאה',1,1,1),('Rosh Hashanah 1:1','ראש השנה א, א',M,'ראש השנה',1,1,1)]
W=[T('בראשית',i) for i in range(1,31)]+[T('דברים',i) for i in range(4,12)]+[T('משלי',i) for i in range(1,13)]+[T('קהלת',i) for i in range(1,13)]+[M('אבות',i) for i in range(1,7)]+[M('ברכות',i) for i in range(1,7)]
fetch([f(b,c) for _,_,f,b,c,_,_ in P]+W)
texts=[]
for en,he,f,b,c,a,z in P:
    odd.clear(); t=f(b,c); v=verses(t)
    miss=[n for n in range(a,z+1) if not v.get(num(n))]
    if miss: print('SKIPPED',t,'missing',miss,'page size',len(PAGES.get(t,''))); continue
    body=' '.join(v[num(n)].rstrip(':;. ')+'.' for n in range(a,z+1))
    bad=set(re.findall(r"[^א-ת .,;:?!'\"()\-]",body))
    if bad or odd: print('CHECK',en,bad,dict(odd))
    texts.append(dict(id='he%d'%len(texts),title=en,he=he,text=body))
c=collections.Counter()
for t in W:
    v=verses(t)
    if not v: print('no verses',t)
    for s in v.values(): c.update(re.findall(r"(?<![א-ת'\"])[א-ת]{2,8}(?![א-ת'\"])",s))
BAD=re.compile(r"אלק|אלוק|יהוה|^.{0,2}אדני$|^.{0,2}שדי$|^יה$|צבאות|ערו|זנ[הו]|זונ|תועב|שכב|הרג")
words=[w for w,n in c.most_common() if not BAD.search(w)][:1800]
os.makedirs('src/ui',exist_ok=True)
open('src/ui/hebrew.js','w',encoding='utf8').write('// Generated by tools/build_hebrew.py from Hebrew Wikisource (he.wikisource.org).\nconst HE_WORDS='+json.dumps(' '.join(words),ensure_ascii=False)+'.split(" ");\nconst HE_TEXTS='+json.dumps(texts,ensure_ascii=False,indent=0)+';\n')
home=set('שדגכעיחלךף')
print(len(words),'words; home-row only:',sum(set(w)<=home for w in words),'; passages:',len(texts))

# whole sefarim, split into exercises at verse ends
def seq(v):
    out=[]; n=1
    while v.get(num(n)): out.append(v[num(n)]); n+=1
    return out,len(v)
B=[('avos','Pirkei Avos','פרקי אבות',M,'אבות',6),('koheles','Koheles','קהלת',T,'קהלת',12),('rus','Rus','רות',T,'רות',4),('esther','Esther','אסתר',T,'אסתר',10)]
fetch([f(b,c) for _,_,_,f,b,n in B for c in range(1,n+1)])
books=[]
for bid,en,he,f,b,n in B:
    ch=[]
    for c in range(1,n+1):
        vs,have=seq(verses(f(b,c)))
        if len(vs)!=have or not vs: print('CHECK book',en,c,len(vs),have)
        cur=''
        for x in vs:
            cur+=(' ' if cur else '')+x.rstrip(':;. ')+'.'
            if len(cur)>320: ch.append([c,cur]); cur=''
        if cur: ch.append([c,cur])
    bad=set(re.findall(r"[^א-ת .,;:?!'\"()\-]",' '.join(t for _,t in ch)))
    print(en,len(ch),'parts',sum(len(t) for _,t in ch),'chars',bad or '')
    books.append(dict(id=bid,title=en,he=he,lang='he',parts=ch))

# pointed passages
MARKS='\u05b0-\u05bc\u05c1\u05c2'
def pointed(title):
    s=PAGES.get(title,''); out={}
    for m in re.finditer(r'<קטע התחלה=([א-ת]{1,3})/>(.*?)<קטע סוף=\1/>',s,re.S):
        t=m[2]
        for _ in range(5): t=re.sub(r'\{\{([^{}]*)\}\}',lambda k:(lambda a:a[2] if a[0] in('כו"ק','קו"כ') and len(a)>2 else a[1].split('=')[1] if a[0]=='מ:קמץ' else a[1] if len(a)>1 and a[0] in('מ:אות-ג','מ:אות-ק','גלגל-2') else ' ')(k[1].split('|')),t)
        t=re.sub(r'<[^>]+>','',t).replace('\u05ba','\u05b9').replace('\u05c7','\u05b8').replace('־',' ')
        t=re.sub('[^א-ת'+MARKS+' .,]','',t); w=[]
        for x in t.split():
            bare=re.sub('['+MARKS+']','',x)
            if 'יהוה' in bare: x=re.sub('יהוה.*','',bare)+"ה'"+('.' if x.endswith('.') else '')
            elif re.search(r'אלה(ים|י|יך|ינו|יכם|יהם|יו)(?![א-ת])',bare): x=re.sub('(ל['+MARKS+']*(?:ו['+MARKS+']*)?)ה',r'\1ק',x,count=1)
            w.append(x)
        out[m[1]]=' '.join(w)
    return out
N=[('Shir HaMaalos (133)','תהלים קלג','תהלים קלג',1,3),('Tehillim 23','תהלים כג','תהלים כג',1,6),('Tehillim 1','תהלים א','תהלים א',1,6),('Shema','שמע','דברים ו',4,9),('Eishes Chayil','אשת חיל','משלי לא',10,15),('Koheles 3','קהלת ג','קהלת ג',1,4),('Mah Tovu','מה טובו','במדבר כד',5,6)]
fetch([t+'/ניקוד' for _,_,t,_,_ in N]); nik=[]
for en,he,t,a,z in N:
    v=pointed(t+'/ניקוד'); miss=[n for n in range(a,z+1) if not v.get(num(n))]
    if miss: print('SKIPPED nikud',t,miss); continue
    nik.append(dict(title=en,he=he,text=' '.join(v[num(n)].rstrip('. ')+'.' for n in range(a,z+1))))
open('src/ui/hebrew.js','a',encoding='utf8').write('const HE_BOOKS='+json.dumps(books,ensure_ascii=False)+';\nconst HE_POINTED='+json.dumps(nik,ensure_ascii=False,indent=0)+';\n')
for x in nik: print(x['text'])
