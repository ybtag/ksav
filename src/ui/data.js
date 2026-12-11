// Keyboard layouts, lesson plans and English content.
const ROWS=[
 'Backquote Digit1 Digit2 Digit3 Digit4 Digit5 Digit6 Digit7 Digit8 Digit9 Digit0 Minus Equal'.split(' '),
 'KeyQ KeyW KeyE KeyR KeyT KeyY KeyU KeyI KeyO KeyP BracketLeft BracketRight Backslash'.split(' '),
 'KeyA KeyS KeyD KeyF KeyG KeyH KeyJ KeyK KeyL Semicolon Quote'.split(' '),
 'KeyZ KeyX KeyC KeyV KeyB KeyN KeyM Comma Period Slash'.split(' ')];
// Finger per key: 0-3 left pinky..index, 4-7 right index..pinky, 8 thumbs.
const FINGERS={};
[[0,0,1,2,3,3,4,4,5,6,7,7,7],[0,1,2,3,3,4,4,5,6,7,7,7,7],[0,1,2,3,3,4,4,5,6,7,7],[0,1,2,3,3,4,4,5,6,7]]
 .forEach((r,i)=>r.forEach((f,j)=>FINGERS[ROWS[i][j]]=f));
FINGERS.Space=8;
const FINGER_NAMES=[['Left little finger','זרת שמאל'],['Left ring finger','קמיצה שמאל'],['Left middle finger','אמה שמאל'],['Left index finger','אצבע שמאל'],
 ['Right index finger','אצבע ימין'],['Right middle finger','אמה ימין'],['Right ring finger','קמיצה ימין'],['Right little finger','זרת ימין'],['Thumb','אגודל']];
const mk=(lang,name,n,s)=>{const map={},rev={};ROWS.forEach((r,i)=>r.forEach((c,j)=>{
  map[c]=[n[i][j],s[i][j]];
  // A character reachable two ways is taught on the unshifted key.
  if(!rev[s[i][j]])rev[s[i][j]]={code:c,shift:true};}));
 ROWS.forEach((r,i)=>r.forEach((c,j)=>rev[n[i][j]]={code:c,shift:false}));
 map.Space=[' ',' '];rev[' ']={code:'Space',shift:false};return{lang,name,map,rev};};
const NUM='~!@#$%^&*()_+';
const LAYOUTS={
 qwerty:mk('en','QWERTY',["`1234567890-=","qwertyuiop[]\\","asdfghjkl;'","zxcvbnm,./"],[NUM,"QWERTYUIOP{}|",'ASDFGHJKL:"',"ZXCVBNM<>?"]),
 dvorak:mk('en','Dvorak',["`1234567890[]","',.pyfgcrl/=\\","aoeuidhtns-",";qjkxbmwvz"],["~!@#$%^&*(){}",'"<>PYFGCRL?+|',"AOEUIDHTNS_",":QJKXBMWVZ"]),
 colemak:mk('en','Colemak',["`1234567890-=","qwfpgjluy;[]\\","arstdhneio'","zxcvbkm,./"],[NUM,"QWFPGJLUY:{}|",'ARSTDHNEIO"',"ZXCVBKM<>?"]),
 hebrew:mk('he','עברית (SI-1452)',[";1234567890-=","/'קראטוןםפ][\\","שדגכעיחלךף,","זסבהנמצתץ."],["~!@#$%^&*)(_+","QWERTYUIOP}{|",'ASDFGHJKL:"',"ZXCVBNM><?"])};

const U=[['Home row','שורת הבית'],['Top row','שורה עליונה'],['Bottom row','שורה תחתונה'],['Capitals and punctuation','סימני פיסוק'],['Numbers','מספרים'],['Fluency','מרוצה']];
const k=(unit,...codes)=>({unit,codes:codes.map(c=>c.length==1?'Key'+c:c)});
const rv=unit=>({unit,review:true});
const LESSONS={
 en:[k(0,'F','J'),k(0,'D','K'),k(0,'S','L'),k(0,'A','Semicolon'),k(0,'G','H'),rv(0),
  k(1,'E','I'),k(1,'R','U'),k(1,'T','Y'),k(1,'W','O'),k(1,'Q','P'),rv(1),
  k(2,'V','M'),k(2,'C','Comma'),k(2,'X','Period'),k(2,'Z','Slash'),k(2,'B','N'),rv(2),
  {unit:3,caps:true},{unit:3,chars:".,'"},{unit:3,chars:'?!:"-'},{unit:4,chars:'12345'},{unit:4,chars:'67890'},{unit:4,chars:'@#$%&*()'},
  {unit:5,words:[0,120]},{unit:5,words:[80,400]},{unit:5,long:true},{unit:5,text:0},{unit:5,text:1},{unit:5,text:2}],
 he:[k(0,'F','J'),k(0,'D','K'),k(0,'S','L'),k(0,'A','Semicolon'),k(0,'G','H'),rv(0),
  k(1,'R','U'),k(1,'E','I'),k(1,'T','Y'),k(1,'O','P'),rv(1),
  k(2,'V','M'),k(2,'C','Comma'),k(2,'X','Period'),k(2,'Z','B'),k(2,'N'),rv(2),
  {unit:3,finals:true},{unit:3,chars:'.,'},{unit:3,chars:'\'"'},{unit:3,chars:'?!:-'},{unit:4,chars:'12345'},{unit:4,chars:'67890'},
  {unit:5,words:[0,200]},{unit:5,words:[150,800]},{unit:5,words:[0,1800]},{unit:5,long:true},{unit:5,text:0},{unit:5,text:10},{unit:5,text:15}]};
for(const l in LESSONS)LESSONS[l].forEach((x,i)=>x.id=l+i);

const EN_WORDS=`the and you that was for are with his they this have from one had word but not what all were when your can said there use each which she how their will other about out many then them these some her would make like him into time has look two more write see number way could people than first water been call who oil its now find long down day did get come made may part over new sound take only little work know place year live back give most very after thing our just name good sentence man think say great where help through much before line right too mean old any same tell boy follow came want show also around form three small set put end does another well large must big even such because turn here why ask went men read need land different home move try kind hand picture again change off play spell air away animal house point page letter mother answer found study still learn should world high every near add food between own below country plant last school father keep tree never start city earth eye light thought head under story saw left few while along might close something seem next hard open example begin life always those both paper together got group often run important until children side feet car mile night walk white sea began grow took river four carry state once book hear stop without second late miss idea enough eat face watch far really almost let above girl sometimes mountain cut young talk soon list song being leave family body music color stand sun question fish area mark dog horse birds problem complete room knew since ever piece told usually friends easy heard order red door sure become top ship across today during short better best however low hours black products happened whole measure remember early waves reached listen wind rock space covered fast several hold himself toward five step morning passed vowel true hundred against pattern numeral table north slowly money map farm pulled draw voice seen cold cried plan notice south sing war ground fall king town unit figure certain field travel wood fire upon half ten fly gave box finally wait correct quickly person became shown minutes strong verb stars front feel fact inches street decided contain course surface produce building ocean class note nothing rest carefully scientists inside wheels stay green known island week less machine base ago stood plane system behind ran round boat game force brought understand warm common bring explain dry though language shape deep thousands yes clear equation yet government filled heat full hot check object am rule among noun power cannot able six size dark ball material special heavy fine pair circle include built matter square perhaps bill felt suddenly test direction center farmers ready anything divided general energy subject moon region return believe dance members picked simple cells paint mind love cause rain exercise eggs train blue wish drop developed window difference distance heart sit sum summer wall forest probably legs sat main winter wide written length reason kept interest arms brother race present beautiful store job edge past sign record finished discovered wild happy beside gone sky glass million west lay weather root instruments meet third months paragraph raised represent soft whether clothes flowers shall teacher held describe drive ask fall glad hall lads sash salad flask dash gas half jar zero zone lazy dozen puzzle quiet quick quality request extra exact expect mixed box taxi vast value voice move every jump just jacket major object`.split(/\s+/).filter((w,i,a)=>a.indexOf(w)==i);
const EN_TEXTS=[
 {id:'en0',title:'Walden',text:"I went to the woods because I wished to live deliberately, to front only the essential facts of life, and see if I could not learn what it had to teach, and not, when I came to die, discover that I had not lived."},
 {id:'en1',title:'Moby-Dick',text:"Call me Ishmael. Some years ago - never mind how long precisely - having little or no money in my purse, and nothing particular to interest me on shore, I thought I would sail about a little and see the watery part of the world."},
 {id:'en2',title:'Letter to the Hebrew Congregation in Newport',text:"For happily the Government of the United States, which gives to bigotry no sanction, to persecution no assistance, requires only that they who live under its protection should demean themselves as good citizens, in giving it on all occasions their effectual support."},
 {id:'en3',title:'A Tale of Two Cities',text:"It was the best of times, it was the worst of times, it was the age of wisdom, it was the age of foolishness, it was the epoch of belief, it was the epoch of incredulity, it was the season of Light, it was the season of Darkness, it was the spring of hope, it was the winter of despair."},
 {id:'en4',title:'Gettysburg Address',text:"Four score and seven years ago our fathers brought forth on this continent, a new nation, conceived in Liberty, and dedicated to the proposition that all men are created equal. Now we are engaged in a great civil war, testing whether that nation, or any nation so conceived and so dedicated, can long endure."},
 {id:'en5',title:'Declaration of Independence',text:"When in the Course of human events, it becomes necessary for one people to dissolve the political bands which have connected them with another, a decent respect to the opinions of mankind requires that they should declare the causes which impel them to the separation."},
 {id:'en6',title:'Business letter',text:"Thank you for your order of March 14. We shipped 3 boxes (48 units) this morning, and they should reach you within 5 business days. The total is $276.50, after a 10% discount. If anything is missing, please call our office between 9:00 and 4:30."},
 {id:'en7',title:'Pangrams',text:"The quick brown fox jumps over the lazy dog. Pack my box with five dozen liquor jugs. How vexingly quick daft zebras jump! Sphinx of black quartz, judge my vow. Waltz, bad nymph, for quick jigs vex."}];

// Nekudos: right Alt plus these keys, as on the Windows "Hebrew (Standard)" layout.
const NIKUD_KEYS={KeyQ:'\u05c2',KeyW:'\u05c1',KeyE:'\u05b8',KeyR:'\u05b3',KeyU:'\u05b9',KeyP:'\u05b7',BracketLeft:'\u05b2',KeyA:'\u05b0',KeyS:'\u05bc',KeyJ:'\u05b4',Backslash:'\u05bb',KeyX:'\u05b6',KeyC:'\u05b1',KeyM:'\u05b5'};
for(const c in NIKUD_KEYS)LAYOUTS.hebrew.rev[NIKUD_KEYS[c]]={code:c,shift:false,alt:true};
