// Typed-answer judge: forgiving about spelling, articles, accents and partial names.
const JUDGE=(()=>{
const NUMW={zero:0,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,thirteen:13,fourteen:14,fifteen:15,sixteen:16,seventeen:17,eighteen:18,nineteen:19,twenty:20,thirty:30,forty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90,hundred:100};
const GENERIC=new Set("the a an of and in on at to for de la le el los las da di van von du river mount mt mountain mountains lake sea ocean city island islands state states united kingdom republic saint st new great north south east west old big little cape bay gulf shark whale captain queen king sir lord battle empire port royal".split(" "));
const ORD={first:1,second:2,third:3,fourth:4,fifth:5,sixth:6,seventh:7,eighth:8,ninth:9,tenth:10,eleventh:11,twelfth:12,thirteenth:13,fourteenth:14,fifteenth:15,sixteenth:16};
const DIRS=new Set("north south east west northern southern eastern western upper lower".split(" "));
const norm=s=>String(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/&/g," and ").replace(/['’`]/g,"").replace(/[^a-z0-9 ]+/g," ").replace(/\s+/g," ").trim()
 .split(" ").map((w,i,L)=>i>0&&(ROMAN.test(w)||i>1&&L[i-1]==="the"&&w in ORD)?String(ROMAN.test(w)?roman(w):ORD[w]):w).filter(w=>w&&!["the","a","an"].includes(w)).map(w=>w in NUMW?String(NUMW[w]):w).join(" ");
// regnal numbers after a name: Louis XIV, Louis the Fourteenth and Louis 14 read alike, and XIV is never XVI (X-ray and The Sixth Sense are left alone)
const ROMAN=/^(?=[ivx])x{0,3}(ix|iv|v?i{0,3})$/,roman=w=>{const v={i:1,v:5,x:10};let n=0;for(let k=0;k<w.length;k++){const a=v[w[k]],b=v[w[k+1]]||0;n+=a<b?-a:a}return n};
function dl(a,b){const m=a.length,n=b.length;if(!m)return n;if(!n)return m;const d=[];for(let i=0;i<=m;i++){d[i]=[i];for(let j=1;j<=n;j++)d[i][j]=i?0:j}
 for(let i=1;i<=m;i++)for(let j=1;j<=n;j++){const c=a[i-1]===b[j-1]?0:1;d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+c);if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])d[i][j]=Math.min(d[i][j],d[i-2][j-2]+1)}return d[m][n]}
function close(u,a){if(!u||!a)return false;if(u===a)return true;const un=/\d/.test(u),an=/\d/.test(a);if(un||an){if(u.replace(/\D/g,"")!==a.replace(/\D/g,""))return false;const ul=u.replace(/[\d ]/g,""),al=a.replace(/[\d ]/g,"");if(!al)return ul.length<3;return close(ul,al)}
 const t=tol(Math.max(u.length,a.length)),[s,l]=u.length<a.length?[u,a]:[a,u];
 // a whole word with extra letters on the end is a different word (Constantine, Constantinople), not a typo
 if(l.length-s.length>=2&&l.startsWith(s.slice(0,-1))&&!/^(.)\1*$/.test(l.slice(s.length-1)))return false;
 return Math.abs(u.length-a.length)<=t&&dl(u,a)<=t}
const tol=L=>L<=4?0:L<=7?1:L<=11?2:3;
// real names one typo apart: never a typo of each other
const CONF=new Set("gambia zambia austria australia slovakia slovenia iran iraq niger nigeria mali malawi dominica dominican republic guinea guyana sweden swaziland latvia lithuania mauritania mauritius".split(" ").concat(["guinea bissau","equatorial guinea","papua new guinea"]));
// sound-alike spelling, word by word: Hendricks/Hendrix, Philips/Phillips, Katie/Katy, Chaikovsky/Tchaikovsky
const ph=x=>x.split(" ").map(w=>/\d/.test(w)||w.length<4?w:w.replace(/^tch/,"ch").replace(/ph/g,"f").replace(/ck/g,"k").replace(/[kc]s/g,"x").replace(/c(?=[eiy])/g,"s").replace(/c/g,"k").replace(/q/g,"k").replace(/wh/g,"w").replace(/(ie|ey|ee|y)$/,"i").replace(/(.)\1+/g,"$1")).join(" ");
// the usual short forms of first names: Mike Jordan, Jimmy Hendrix, Tom Hanks
const NICK={};for(const g of ["michael mike mick mickey","james jim jimmy jimi jamie","robert rob bob bobby robbie bert","william will bill billy willie liam","thomas tom tommy","david dave davey","daniel dan danny","christopher chris kit","steven stephen steve stevie","joseph joe joey","anthony tony","alexander alex alec sandy","andrew andy drew","benjamin ben benny","samuel sam sammy","matthew matt","nicholas nick nicky","peter pete","richard rick ricky dick rich","edward ed eddie ted teddy","frederick fred freddie freddy","albert al bert","alfred alf al fred","elizabeth liz lizzie beth betty eliza","katherine catherine kate katie kathy cathy kat","jennifer jen jenny","abraham abe","charles charlie chuck","lawrence larry","john jon johnny jack","henry harry hank","gerald jerry","francis frank frankie","gregory greg","ronald ron ronnie","donald don donnie","kenneth ken kenny","timothy tim timmy","patrick pat paddy","susan sue suzy","margaret maggie meg peggy","rafael rafa","cristiano cristiano","leonardo leo","maximilian max","vincent vince vinny","zachary zach zack","jacob jake","joshua josh","nathaniel nathan nate","raymond ray","walter walt","theodore theo ted teddy","victoria vicky tori","rebecca becky","deborah debbie deb","jessica jess jessie","samantha sam sammy","pamela pam","barbara barb babs","dorothy dot dolly","isabella bella izzy","gabriel gabe","philip phil","douglas doug","jeffrey jeff","louis lou","marvin marv","mitchell mitch","oliver ollie","reginald reg reggie","sebastian seb","stanley stan","terence terry","vladimir vlad"]){const L=g.split(" ");for(const w of L)(NICK[w]=NICK[w]||new Set()).add(L[0])}
const nick=(w,t)=>w===t||!!(NICK[w]&&NICK[t]&&[...NICK[w]].some(x=>NICK[t].has(x)));
// answers: "Name;Alias;Alias", a leading ! means strict (no single-keyword credit)
function judge(input,answers){const strict=String(answers).startsWith("!"),list=String(answers).replace(/^!/,"").split(";"),u=norm(input);if(!u)return false;
 for(const ans of list){const a=norm(ans);if(!a)continue;const g=x=>x.split(" ").filter(w=>!GENERIC.has(w)).join(" "),ug=g(u),ag=g(a),ns=x=>x.replace(/ /g,"");
  // typo room is measured on the whole answer, but when the common words agree the distinctive ones may differ by at most one more than their own allowance
  // (Cape Horn is not Cape Town, Red Sea is not Dead Sea), and North is never South
  const gw=x=>x.split(" ").filter(w=>GENERIC.has(w)).join(" "),dir=x=>x.split(" ").filter(w=>DIRS.has(w)).join(" ");
  if(dir(u)&&dir(a)&&dir(u)!==dir(a))continue;
  if(u!==a&&CONF.has(u)&&CONF.has(a))continue;
  const near=!(ug&&ag)||gw(u)!==gw(a)||dl(ns(ug),ns(ag))<=tol(Math.max(ns(ug).length,ns(ag).length))+1;
  if(near&&(close(u,a)||close(ns(u),ns(a))))return true;if(ug&&ag&&close(ug,ag))return true;
  // spelled by ear: the same checks on how the words sound
  const pu=ph(u),pa=ph(a);if((pu!==u||pa!==a)&&near&&(close(pu,pa)||close(ns(pu),ns(pa))))return true;
  // a person's name with the first name shortened or spelled by ear: the surname must match, and the first name be the same name (Mike for Michael, Jimmy for Jimi)
  {const uw=u.split(" "),aw=a.split(" "),n=aw.length;if(n>=2&&uw.length===n&&!GENERIC.has(aw[n-1])&&aw[n-1].length>=4&&(close(uw[n-1],aw[n-1])||close(ph(uw[n-1]),ph(aw[n-1])))&&
   uw.slice(0,-1).every((w,i)=>{const t=aw[i];return w===t||GENERIC.has(t)?w===t:nick(w,t)||close(w,t)||close(ph(w),ph(t))||(i===0&&w.length>=3&&t.startsWith(w))}))return true}
  if(strict)continue;const at=a.split(" ").filter(w=>w.length>=4&&!GENERIC.has(w)&&!/^\d+$/.test(w)),ut=u.split(" ");
  const key=(w,t)=>{const L=Math.max(w.length,t.length);return w===t||(L>=6&&dl(w,t)<=(L<=8?1:2))};const uk=ut.filter(w=>!GENERIC.has(w));
  if(at.length&&a.split(" ").length>1&&uk.length&&uk.every(w=>w.length>=5&&at.some(t=>key(w,t))))return true}
 return false}
const display=answers=>String(answers).replace(/^!/,"").split(";")[0];
return{judge,display,norm}})();
if(typeof module!=="undefined")module.exports=JUDGE;
