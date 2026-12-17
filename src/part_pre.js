const QB=/*QS*/[];
const $=id=>document.getElementById(id),{M,V}=W3;
const LW=384,LH=216,RS=5/3,RW=640,RH=360,R=Math.PI/180,TC=10000,TQ=25000,TI=6500,NQ=10,MAXS=8,KRMAX=6,HP=55;
const clamp=(a,b,c)=>Math.max(a,Math.min(b,c)),lerp=(a,b,t)=>a+(b-a)*t,c01=v=>clamp(0,v,1),easeIO=t=>t<.5?2*t*t:1-(-2*t+2)**2/2;
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const shuffle=(a,r=Math.random)=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const now=()=>performance.now();
// graphics: High draws every effect (wakes, sail cloth, smoke banks, shadows, weather); Low keeps the look but skips the costly extras.
// Auto picks Low on phones and small or slow devices; a saved choice wins.
const GFX={pick:"auto",hi:true};try{GFX.pick=localStorage.getItem("bs-gfx")||"auto"}catch(e){}
function gfxAuto(){const m=matchMedia&&matchMedia("(pointer:coarse)").matches,c=navigator.hardwareConcurrency||4;return!(m||c<4||Math.min(screen.width,screen.height)<500)}
GFX.hi=GFX.pick==="auto"?gfxAuto():GFX.pick==="high";
const D=new Date(),DAY=D.getFullYear()*1e4+(D.getMonth()+1)*100+D.getDate(),DAYLBL=D.toLocaleDateString("en-US",{month:"short",day:"numeric"}),
 DAYN=Math.round((Date.UTC(D.getFullYear(),D.getMonth(),D.getDate())-Date.UTC(2026,11,1))/864e5)+1;// Daily number: #1 was 1 Dec 2026
const CATS=["Mixed","General","Geography","Science","History","Movies & TV","Music","Pop culture","Sports","Food & drink","Nature","Art & books","Words","Flags"];
const LABC=["#f2c45a","#ff7a5e"],COAT=[[1.25,.95,.45],[1.3,.45,.35]];
const BOTN=["Calico Jill","One-Eyed Ned","Mad Maggie","Salt Pete","Barnacle Bess","Grim Hollis","Bonny Reed","Ol' Crabbe"];
const d2=(a,b)=>(a[0]-b[0])**2+(a[1]-b[1])**2+(a[2]-b[2])**2,pickW=a=>a[Math.floor(Math.random()*a.length)];
