// ---------------- platform capabilities (multiplayer lights up when available)
let ROOM=null,USER=null,SAMPLE=null,canSend=true,names={};
const gotClaude=!!(window.claude&&window.claude.use);
let CANJOIN=null,ROOMWHY="wait";
// inside Claude the artifact room carries duels; on the open web (Vercel) a Supabase Realtime relay does, configured by /api/config
// the project's public Supabase settings (URL + publishable key are meant to be public; Vercel env vars, via /api/config, override them)
const NET_DEFAULT={url:"https://gygmcycwqgoxndnbgfcd.supabase.co",key:"sb_publishable_Mi1NOrs1jInvPSfC4VqRzg_RihZHVSQ"};
async function webNet(){let cfg=window.BROADSIDE_NET||null;
 if(!cfg&&/^https?:$/.test(location.protocol))try{const r=await fetch("/api/config",{cache:"no-store"});if(r.ok)cfg=await r.json()}catch(e){}
 if(!cfg||!cfg.url||!cfg.key)cfg=NET_DEFAULT;
 if(!cfg||!cfg.url||!cfg.key||typeof SBRT==="undefined"){ROOMWHY="nocfg";netNote();return}
 try{ROOM=await sbRoom(cfg.url,cfg.key)}catch(e){ROOMWHY="down";netNote();setTimeout(webNet,15000);return}
 ROOMWHY="ok";CANJOIN=true;MYBY=ROOM.by;const R=ROOM;R.onPeers(()=>lobbyList());R.onConnection(()=>netNote());netNote();linkJoin()}
async function caps(){if(!gotClaude)return webNet();
 const [r,u,s]=await Promise.all(["room","user","sample"].slice(0,2).map(n=>window.claude.use(n).catch(()=>null)));ROOM=r;USER=u;SAMPLE=s;ROOMWHY=ROOM?"ok":"nogrant";netNote();MYBY=await myId();if(MYBY)resolveNames([MYBY]);
 if(ROOM){const R=ROOM;R.onPeers(()=>{lobbyList();if(ROOM)resolveNames(ROOM.peers().map(p=>p.by)).then(lobbyList)},()=>{if(ROOM===R){ROOM=null;ROOMWHY="nogrant";netNote()}});
  // one harmless lobby moment tells us up front whether this viewer may send (Contributor access) before they try to board
  let probed=false;R.onConnection(c=>{if(!c||probed||ROOM!==R)return;probed=true;R.emit("emo",{probe:1}).then(()=>{CANJOIN=true;netNote()},e=>{if(e&&e.code==="not_permitted"){CANJOIN=false;netNote()}else probed=false})},()=>{})}
 linkJoin()}
function accessMsg(){if(!ROOM){if(ROOMWHY==="wait")return "Looking for other sailors…";
  if(ROOMWHY==="nocfg")return "Duels with friends aren't switched on for this site yet. Practice works.";
  if(ROOMWHY==="down")return "Can't reach port right now, trying again shortly. Practice still works.";
  return "To duel friends you need to be signed in to Claude, with this page shared to you by its owner. Practice works for everyone."}
 if(!gotClaude&&!ROOM.connected())return "Reconnecting to port…";
 if(CANJOIN===false||!canSend)return "You can see duels, but to sail in one ask the owner to share this page with you as a Contributor.";return ""}
function netNote(){const m=accessMsg();$('net').textContent=ROOMWHY==="wait"?"":m;$('bHost').disabled=!ROOM||CANJOIN===false;lobbyList()}
async function resolveNames(ids){ids=[...new Set(ids.filter(x=>x&&!(x in names)))];if(!ids.length||!USER)return;try{const ps=await USER.profiles(ids);for(const id of ids)names[id]=(ps[id]&&ps[id].name)||""}catch(e){}}
const shipName=s=>s.bot||cleanName(s.nm)||(s.id==="me"?MYNAME||"You":"")||(s.by&&names[s.by])||("Sailor "+String(s.id).slice(-3).toUpperCase());
// ---------------- views
const OV=["home","join","setup","arena","crew","over","howto","custom","naming","log"];
function show(id){for(const k of OV)$(k).classList.toggle("on",k===id);VIEW=id;if(id==="home")try{dailyLabel()}catch(e){}}
let VIEW="home";
// ---------------- shared game state + local view
// network resilience: room messages can drop, a blip shows up as "left" then "joined" with the same peer, a reload is a new peer with the same user id
const GRACE=25000,NETG=800;let SQ=0,lastSq=-1,lastStAt=0,hostLostAt=0,MYBY=null,QAT=0,MYEL=0;
let ST=null,ME="me",HOSTPEER=null,GR=null,mySeatTimer=null,lastKey="",myPick=0,myAns=null,phDeadline=0,phLen=TQ,FIN=null,INTRO=null;
const vis={};
// which ship design each player sails (index into SHIPT); the demo ships show your own choice against the brig
function shipT(id){const s=ST&&ST.sh&&ST.sh.find(x=>x.id===id);if(s)return SHIPT[s.hull]?s.hull:0;return id==="d0"?MYHULL:0}
const sw=id=>SHIPT[shipT(id)];
function czOf(id){const s=ST&&ST.sh&&ST.sh.find(x=>x.id===id);if(s)return s.cz?cleanCz(s.cz):DEFCZ;return id==="d0"?MYCZ:DEMOCZ}
function V_(id){const t=hullId(shipT(id)),w=czOf(id).w;let v=vis[id];if(v&&v.t!==t){delete vis[id];v=null}if(v){v.w=w;return v}return(vis[id]={t,w,flagB:null,heel:0,hv:0,sink:0,settle:0,pitch:0,hp:HP,sinkT:0,bob:Math.random()*6,emo:null,emoT:0,lvl:0,built:-1,alive:SHIPT[t].SEC.map(()=>1),sail:[],line:null,scars:[],scarB:null,scarDirty:1,seed:1+Math.floor(Math.random()*1e6),list:Math.random()<.5?-1:1,boost:0})}
const hullId=h=>(h=Math.floor(+h),SHIPT[h]?h:0);
// the ship picker: on the home screen (the ship behind the menu is yours) and in the lobby, where a change is sent to the captain
// ---------------- customize: ship, hull wood and flag. Saved on this device; in a lobby the captain is told at once.
const mine=()=>({hull:MYHULL,cz:MYCZ,nm:MYNAME});
function saveMine(){try{localStorage.setItem("bs-ship",MYHULL);localStorage.setItem("bs-name",MYNAME);localStorage.setItem("bs-cz",JSON.stringify(MYCZ))}catch(e){}renderCustom();
 if(ST&&ST.ph==="lobby"){const me=ST.sh.find(s=>s.id===ME);if(H&&me){Object.assign(me,mine());pushState();renderCrew()}else if(GR&&!H)GR.emit("seat",mine()).catch(()=>{})}}
const css=c=>`rgb(${c.map(v=>Math.round(Math.min(1,v)*255)).join(",")})`;
function drawFlag(cv,z){const g=cv.getContext("2d"),p=flagPat(z);for(let i=0;i<16;i++)for(let j=0;j<10;j++){g.fillStyle=css(p(i,j));g.fillRect(i,j,1,1)}}
function czBtn(el,label,on,fn,sw){const b=document.createElement("button");if(sw){const i=document.createElement("i");i.style.background=sw;b.append(i)}if(label)b.append(label);b.classList.toggle("on",on);b.onclick=()=>{fn();tone(880,.04,"square",.02)};el.append(b);return b}
function renderCustom(){if(!$('czShip'))return;const z=MYCZ;for(const k of["czShip","czWood","czDes","czField","czEmb"])$(k).innerHTML="";
 SHIPT.forEach((S,i)=>czBtn($('czShip'),S.name,i===MYHULL,()=>{MYHULL=i;saveMine()}));
 const sh=SHIPT[MYHULL],main=sh.WOOD?sh.C[sh.WOOD[0]]:[.3,.2,.1];
 WOODS.forEach((W,i)=>czBtn($('czWood'),W.n,i===z.w,()=>{MYCZ={...MYCZ,w:i};saveMine()},css(W.c||main)));
 FLAGD.forEach((D,i)=>{const b=czBtn($('czDes'),"",i===z.f[0],()=>{MYCZ={...MYCZ,f:[i,z.f[1],z.f[2]]};saveMine()}),c=document.createElement("canvas");c.width=16;c.height=10;drawFlag(c,{w:0,f:[i,z.f[1],z.f[2]]});b.prepend(c);b.title=D.n;b.setAttribute("aria-label",D.n)});
 FLAGC.forEach((F,i)=>{czBtn($('czField'),"",i===z.f[1],()=>{MYCZ={...MYCZ,f:[z.f[0],i,z.f[2]]};saveMine()},css(F.c)).title=F.n;czBtn($('czEmb'),"",i===z.f[2],()=>{MYCZ={...MYCZ,f:[z.f[0],z.f[1],i]}; saveMine()},css(F.c)).title=F.n});
 if(document.activeElement!==$('czNm'))$('czNm').value=MYNAME;drawFlag($('czFlag'),z);$('czName').textContent=`${MYNAME||"Unnamed"} · ${sh.name} · ${WOODS[z.w].n} hull · ${FLAGC[z.f[1]].n} flag, ${FLAGC[z.f[2]].n} ${FLAGD[z.f[0]].n.toLowerCase()}`}
// ship name: asked for on the first visit, editable in Customize
function setName(v,msg){const n=cleanName(v);if(!n){msg.textContent=String(v).trim().length<2?"Use at least 2 letters.":"That name won't do. Try another.";return false}msg.textContent="";MYNAME=n;saveMine();return true}
function openNaming(){$('nmIn').value=randName();$('nmMsg').textContent="";show("naming");setTimeout(()=>{try{$('nmIn').select()}catch(e){}},50)}
$('nmRand').onclick=()=>{$('nmIn').value=randName();$('nmMsg').textContent=""};
$('nmForm').onsubmit=e=>{e.preventDefault();if(setName($('nmIn').value,$('nmMsg'))){show("home");linkJoin()}};$('nmGo').onclick=()=>$('nmForm').requestSubmit();
$('czNmF').onsubmit=e=>{e.preventDefault();$('czNm').blur()};$('czNm').onchange=()=>{if(!setName($('czNm').value,$('czNmMsg')))$('czNm').value=MYNAME};
$('czNmR').onclick=()=>{$('czNm').value=randName();setName($('czNm').value,$('czNmMsg'))};
let czBack="home";function openCustom(){czBack=VIEW==="crew"?"crew":"home";for(const k in vis)if(vis[k].lvl||vis[k].sinkT)delete vis[k];renderCustom();show("custom");setShot("show")}
const blank=()=>({pts:0,used:[],c:0,a:0,conf:0,txt:"",ok:0,ms:-1,lg:[],tms:0,hits:0,duds:0,st:0,dmg:0,mult:1,miss:0,gone:0});
const rivalOf=s=>ST&&ST.sh.find(x=>x!==s);
const hullOf=s=>{if(ST&&ST.kr)return HP;if(ST&&ST.ff)return Math.max(0,(ST.fh||HP)-(s.dn||0));const r=rivalOf(s);return Math.max(0,HP-(r?r.pts:0))};
// the ships still in it: not gone for good, and in a kraken tie-breaker only the tied captains
const actS=()=>ST.sh.filter(s=>!s.bye&&!(ST.ff&&s.out)&&(!ST.tbset||ST.tbset.includes(s.id)));
const lowestFree=s=>{for(let c=1;c<=10;c++)if(!s.used.includes(c))return c;return 1};
const streakMult=st=>1+.1*Math.min(3,Math.max(0,st-1));
// ---------------- HOST (authoritative)
let H=null;
function hostNew(o){H={goneAt:{},src:o.src,label:o.label,qs:o.qs,sel:o.sel||null,topic:o.topic||"",solo:!!o.solo,daily:!!o.daily,code:o.code||"",seed:o.seed||Math.floor(Math.random()*1e9),picks:{},ans:{},phStart:0,deadline:0,nextAt:0,plan:{},bots:{}};
 ST={e:Math.floor(Math.random()*1e9),ph:"lobby",rd:0,n:Math.min(NQ,o.qs.length),sh:[],code:H.code,src:o.src,label:o.label,md:PMODE};return ST}
function hostAddBot(seed){if(!H||ST.ph!=="lobby"||ST.sh.length>=MAXS)return;const r=rng(seed!=null?seed:H.seed+ST.sh.length*77);
 let nm=BOTN[Math.floor(r()*BOTN.length)],bid="b_"+Math.floor(r()*1e6);for(let k=0;k<30&&ST.sh.some(s=>s.bot===nm);k++)nm=BOTN[Math.floor(r()*BOTN.length)];while(ST.sh.some(s=>s.id===bid))bid+="x";H.bots[bid]={acc:.48+r()*.22,spd:r()};ST.sh.push({id:bid,by:null,bot:nm,hull:Math.floor(r()*SHIPT.length),cz:randCz(r),...blank()});pushState()}
function hostDropBot(){if(!H||ST.ph!=="lobby")return;for(let i=ST.sh.length-1;i>=0;i--)if(ST.sh[i].bot){ST.sh.splice(i,1);break}pushState()}
function hostSeat(id,by,bye,o){o=o||{};const{hull,cz,nm}=o;if(!H)return;let s=ST.sh.find(x=>x.id===id);
 if(bye){if(!s||s.id===ME)return;if(ST.ph==="lobby")ST.sh.splice(ST.sh.indexOf(s),1);else{s.gone=1;s.bye=1;H.goneAt[id]=-1e15}pushState();return}
 if(!s){const g=by&&ST.ph!=="lobby"&&ST.ph!=="over"?ST.sh.find(x=>x.gone&&!x.bye&&!x.bot&&x.by===by):null;
  if(g)remapShip(g,id);else{if(ST.ph!=="lobby"||ST.sh.length>=MAXS)return;s={id,by,bot:null,hull:hullId(hull),cz:cleanCz(cz),nm:cleanName(nm),...blank()};ST.sh.push(s)}}
 else{if(s.gone&&!s.bye){s.gone=0;delete H.goneAt[id]}if(hull!=null&&ST.ph==="lobby")s.hull=hullId(hull);if(cz&&ST.ph==="lobby")s.cz=cleanCz(cz);if(nm&&ST.ph==="lobby")s.nm=cleanName(nm)}
 pushState()}
// a player who reloaded comes back as a new peer: hand them their ship
function remapShip(s,id){const o=s.id;s.id=id;s.gone=0;for(const tb of[H.picks,H.ans,H.plan,H.goneAt,H.tg,H.lastTg,H.hitBy])if(tb&&o in tb){tb[id]=tb[o];delete tb[o]}for(const k in H.tg||{})if(H.tg[k]===o)H.tg[k]=id;for(const x of ST.sh){if(x.tg===o)x.tg=id;if(x.kb===o)x.kb=id}delete H.goneAt[id];if(ST.win===o)ST.win=id;if(ST.sunk===o)ST.sunk=id;if(ST.tbw===o)ST.tbw=id}
// pause every host clock while a player is away (or the host itself has lost the room)
function hostHold(d){H.deadline+=d;H.nextAt+=d;H.phStart+=d;if(H.turnAt)H.turnAt+=d;for(const id in H.plan)H.plan[id].pickAt+=d}
// random seas come from a shuffled bag kept on this device: every sea is dealt once before any comes round again, and never the same one twice running
function bagArena(){const N=ARENAS.length;let b=[],last=-1;try{b=JSON.parse(localStorage.getItem("bs-bag")||"[]");last=+(localStorage.getItem("bs-last")??-1)}catch(e){}
 b=Array.isArray(b)?b.filter(i=>Number.isInteger(i)&&i>=0&&i<N):[];if(!b.length){b=[...Array(N).keys()];for(let i=N-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}if(b[b.length-1]===last&&N>1)[b[0],b[b.length-1]]=[b[b.length-1],b[0]]}
 const i=b.pop();try{localStorage.setItem("bs-bag",JSON.stringify(b));localStorage.setItem("bs-last",String(i))}catch(e){}return i}
function hostStart(){if(!H||ST.sh.length<2)return;for(const s of ST.sh)Object.assign(s,blank());ST.rd=0;ST.e=Math.floor(Math.random()*1e9);delete ST.win;delete ST.sunk;delete ST.tb;delete ST.tbw;
 ST.ar=H.daily?dayArena():bagArena();if(H.arena!=null)ST.ar=H.arena;if(window.__ar!=null)ST.ar=window.__ar;
 // three or more ships: the fleet fights the kraken (never in the Maelstrom, whose whirlpool is where the kraken lives)
 const big=ST.sh.length>=3,md=ST.md==="ff"||ST.md==="bz"?ST.md:ST.sh.length>KRMAX?"ff":"kr";ST.kr=big&&md==="kr"?1:0;ST.ff=big&&md!=="kr"?1:0;ST.bz=big&&md==="bz"?1:0;ST.heat=0;delete ST.hl;delete ST.tq;
 // blitz: its own set of easy questions (the lobby's set comes back for the next match in another mode)
 if(ST.bz){H.qs0=H.qs0||H.qs;H.qs=bankSet(H.sel||ALLC,Math.floor(Math.random()*1e9),true,1,BZN)}else if(H.qs0){H.qs=H.qs0;H.qs0=null}ST.n=ST.bz?H.qs.length:Math.min(NQ,H.qs.length);delete ST.kdead;delete ST.tbset;if(ST.kr){ST.km=KHPS*ST.sh.length;ST.kh=ST.km;}else{delete ST.km;delete ST.kh}
 // free-for-all: hull scales down as the lobby grows, so ships sink inside ten rounds
 if(ST.ff)ST.fh=ST.bz?BZHP(ST.sh.length):FFHP(ST.sh.length);else delete ST.fh;ffStartShips();
 if(ARENAS[ST.ar].noIntro&&!ST.kr&&!ST.ff){hostNextRound();setLobbyPresence();return}ST.ph="intro";H.nextAt=now()+TI+(ST.bz?4200:0);pushState();setLobbyPresence()}
function typo(s,r){if(s.length<6||r()>.3)return s;const i=1+Math.floor(r()*(s.length-3));if(!/[a-z]{2}/i.test(s.slice(i,i+2)))return s;return s.slice(0,i)+s[i+1]+s[i]+s.slice(i+2)}
function botText(q,right,r){if(right)return typo(JUDGE.display(q.a),r);if(r()<.12)return null;
 const pool=QB.filter(x=>x[0]===q.c).map(x=>x[3]).filter(a=>a!==q.a);return pool.length?JUDGE.display(pool[Math.floor(r()*pool.length)]):"No idea"}
function hostNextRound(){ST.rd++;const q=H.qs[ST.rd-1];ST.ph="cat";ST.q={c:q.c,s:q.s};H.picks={};H.ans={};H.tg={};
 for(const s of ST.sh){Object.assign(s,{c:0,a:0,conf:0,txt:"",ok:0,ms:-1,dmg:0,miss:0});if(ST.ff)s.tg=""}H.phStart=now();H.deadline=H.phStart+TC;
 const r=rng(H.seed+ST.rd*913);H.plan={};
 for(const s of ST.sh){const B=H.bots[s.id];if(!B||(ST.ff&&s.out))continue;const right=r()<B.acc+(2-(q.d||2))*.16,free=[1,2,3,4,5,6,7,8,9,10].filter(c=>!s.used.includes(c)),h=Math.ceil(free.length/2);
  const band=r()<.3?free:right?free.slice(free.length-h):free.slice(0,h);
  H.plan[s.id]={pickAt:H.phStart+1200+r()*4500,conf:band[Math.floor(r()*band.length)],ansIn:ST.bz?1600+(1-B.spd)*4500+r()*3200:3500+(1-B.spd)*9000+r()*4000,txt:botText(q,right,r),tg:ST.bz?bzBotAim(s,r):ST.ff?ffBotAim(s,r):""};if(ST.bz){H.plan[s.id].conf=0;H.plan[s.id].pickAt=H.phStart+500+r()*2000}}
 if(ST.bz)H.deadline=H.phStart+BZAIM;pushState()}
function hostPick(id,rd,c,tg){if(!H||ST.ph!=="cat"||rd!==ST.rd)return;const s=ST.sh.find(x=>x.id===id);c=Math.round(Number(c));
 // free-for-all: powder 0 sets the target only, before the powder is loaded
 if(ST.ff&&c===0){if(s&&!s.out&&!H.picks[id]&&ffAimOk(id,tg))H.tg[id]=tg;return}
 if(!s||H.picks[id]||!(c>=1&&c<=10)||s.used.includes(c))return;if(ST.ff){if(s.out)return;if(ffAimOk(id,tg))H.tg[id]=tg}H.picks[id]=c;s.c=1;pushState()}
function hostToQ(){const q=H.qs[ST.rd-1];if(ST.bz){for(const s of ST.sh){s.conf=3;s.auto=0;s.c=1}bzLock();ST.tq=bzTime(ST.heat)}else for(const s of ST.sh){const c=H.picks[s.id]||lowestFree(s);s.conf=c;s.auto=H.picks[s.id]?0:1;s.used.push(c);s.c=1;if(ST.ff&&!s.out&&!ffAimOk(s.id,H.tg[s.id]))H.tg[s.id]=ffDefaultAim(s)}
 ST.ph="q";ST.q={c:q.c,s:q.s,t:q.q};H.phStart=now();H.deadline=H.phStart+(ST.tq||TQ);pushState()}
function hostAns(id,rd,txt,el){if(!H||ST.ph!=="q"||rd!==ST.rd)return;const s=ST.sh.find(x=>x.id===id);if(!s||H.ans[id])return;
 if(ST.tbset&&!ST.tbset.includes(id))return;if(ST.ff&&s.out)return;
 txt=String(txt==null?"":txt).replace(/[\u0000-\u001f]/g," ").trim().slice(0,60);if(!txt)return;
 // answer time: a remote player's own clock (from when the question reached them) takes out network lag, trusted within 2 s of what the host saw
 const meas=now()-H.phStart;let ms=meas;el=Number(el);if(id!==ME&&isFinite(el))ms=Math.min(meas,Math.max(meas-2000,el));
 H.ans[id]={txt,ms:Math.max(0,ms)};s.a=1;pushState()}
// the reveal: each ship's volley in answer order. Shared by host timing and every client's cameras.
const TBV=3;// tie-breaker: full broadsides the winner fires
const FTF=2;// first to fire: when every captain answers right, the fastest gets two extra balls
function ftfBonus(L){for(const s of ST.sh)s.ftf=0;if(L.length<2||!L.every(s=>s.ok&&s.ms>=0))return;const f=[...L].sort((a,b)=>a.ms-b.ms)[0];f.ftf=1;f.dmg+=FTF;f.pts+=FTF;f.hits+=FTF;if(f.lg.length)f.lg[f.lg.length-1]+=FTF}
// the callout at the start of the reveal
function ftfWord(st){const f=st.sh.find(s=>s.ftf);if(!f)return;later(()=>{word("FIRST TO FIRE",`${f.id===ME?"you":shipName(f)} answered first · +${FTF} balls`,"gold",34,1.8,.3);if(f.id===ME)good()},350)}
function revPlan(st){if(st.ff)return st.tb?{list:[],total:4400}:ffPlan(st);let order=[...st.sh].sort((a,b)=>(a.ms<0)-(b.ms<0)||a.ms-b.ms);let t=1700+(st.wait||0);const list=[];
 if(st.tb&&st.tbw){const w=st.sh.find(s=>s.id===st.tbw);if(w)return{list:[{id:w.id,at:t,n:TBV*10,dur:3000+TBV*2300,tb:1}],total:t+3000+TBV*2300+600}}
 if(st.kr){if(st.tb&&!st.tbw)return{list:[],total:t+600};
  // the fleet's hits in answer order; every wrong answer shares one short slot (your own misfire, then the kraken's lash)
  for(const s of order)if(s.ok&&!s.bye){const n=s.dmg;list.push({id:s.id,at:t,n,dur:1500+n*80});t+=1500+n*80}
  if(st.sh.some(s=>!s.ok&&!s.bye&&(!st.tbset||st.tbset.includes(s.id)))){list.push({wrong:1,at:t,dur:2100});t+=2100}
  return{list,total:t+600+(st.kdead?6500:0)}}
 for(const s of order){const n=s.ok?s.dmg:s.conf,dur=s.ok?3500+n*120:3100+n*90;list.push({id:s.id,at:t,n,dur});t+=dur}return{list,total:t+600}}
// flags: typing another real country's exact name is never a typo of this one
const normC=x=>String(x||"").toLowerCase().normalize("NFD").replace(/[^a-z]/g,"");
function judgeQ(txt,q){if(q.c==="Flags"&&typeof FLAGNAMES!=="undefined"){const n=normC(txt);if(FLAGNAMES.has(n)&&!String(q.a).replace(/^!/,"").split(";").some(a=>normC(a)===n))return false}return JUDGE.judge(txt,q.a)}
function hostReveal(){const q=H.qs[ST.rd-1];if(H.daily&&!H.practice&&!dailyRes())jset(DKEY,{done:0,pts:0});ST.ph="rev";ST.q={c:q.c,s:q.s,t:q.q,a:JUDGE.display(q.a)};
 if(ST.ff&&ST.tb){ST.wait=0;for(const s of ST.sh){const A=H.ans[s.id];s.txt=A?A.txt:"";s.ms=A?Math.round(A.ms):-1;s.ok=A&&ST.tbset&&ST.tbset.includes(s.id)&&judgeQ(A.txt,q)?1:0}
  const w=ST.sh.filter(s=>s.ok).sort((a,b)=>a.ms-b.ms)[0];if(w)ST.tbw=w.id;H.nextAt=now()+revPlan(ST).total;pushState();return}
 if(ST.ff){if(ST.bz)bzResolve(q);else ffResolve(q);ST.wait=0;const pl=ffPlan(ST);H.nextAt=now()+pl.total;pushState();return}
 if(ST.tb){ST.wait=0;for(const s of ST.sh){const A=H.ans[s.id];s.txt=A?A.txt:"";s.ms=A?Math.round(A.ms):-1;s.ok=A&&judgeQ(A.txt,q)?1:0;s.dmg=0;s.miss=0;s.slow=0;s.mult=1}
  if(ST.tbset)for(const s of ST.sh)if(!ST.tbset.includes(s.id))s.ok=0;const right=ST.sh.filter(s=>s.ok).sort((a,b)=>a.ms-b.ms),w=right[0];
  if(w){ST.tbw=w.id;w.dmg=TBV*10;w.pts+=w.dmg;w.hits+=w.dmg;for(const s of right.slice(1)){s.slow=1}const sunk=ST.sh.find(s=>hullOf(s)<=0);if(sunk)ST.sunk=sunk.id}
  else for(const s of ST.sh)if(!ST.tbset||ST.tbset.includes(s.id)){s.miss=3;s.duds+=s.conf}
  const pl=revPlan(ST);H.nextAt=now()+pl.total;pushState();return}
 for(const s of ST.sh){const A=H.ans[s.id];s.txt=A?A.txt:"";s.ms=A?Math.round(A.ms):-1;s.ok=A&&judgeQ(A.txt,q)?1:0;
  if(s.ok){s.st=(s.st||0)+1;s.mult=streakMult(s.st);s.dmg=Math.round(s.conf*s.mult);s.miss=0;s.pts+=s.dmg;s.tms+=s.ms;s.hits+=s.dmg;s.lg.push(s.dmg)}
  else{s.st=0;s.mult=1;s.dmg=0;s.miss=Math.max(1,Math.round(s.conf*.3));s.duds+=s.conf;s.lg.push(-s.conf)}}
 ftfBonus(ST.sh.filter(s=>!s.bye&&!s.gone));
 if(ST.kr){ST.kh=Math.max(0,ST.kh-ST.sh.reduce((a,s)=>a+(s.ok?s.dmg:0),0));if(ST.kh<=0)ST.kdead=1;ST.wait=0;const pl=revPlan(ST);H.nextAt=now()+pl.total;pushState();return}
 const sunk=ST.sh.find(s=>hullOf(s)<=0);if(sunk)ST.sunk=sunk.id;
 // the ships come about into the circle once the opening broadside has landed (see turnAt); round 2's guns wait until they bear again
 ST.wait=ST.rd===2&&H.turnAt?Math.max(0,H.turnAt+TURN_CLEAR-now()-1700):0;const pl=revPlan(ST);
 if(ST.rd===1&&!ARENAS[ST.ar||0].noIntro)H.turnAt=now()+turnAt(pl);H.nextAt=now()+pl.total;pushState()}
// ---- tie-breaker: when the duel ends level, sudden-death questions with no powder to bet. First right answer wins
// (the faster one if both are right); the winner fires three full broadsides and the duel is theirs. Wrong all round: go again.
function tieLevel(){if(ST.ff){const L=ffLive(ST);if(L.length<2)return false;const top=Math.min(...L.map(s=>s.dn||0)),T=L.filter(s=>(s.dn||0)===top);if(T.length<2)return false;ST.tbset=T.map(s=>s.id);return true}const live=ST.sh.filter(s=>!s.gone&&!s.bye);if(ST.kr){if(ST.kdead)return false;const top=Math.max(...live.map(s=>s.pts));const T=live.filter(s=>s.pts===top);if(T.length<2)return false;ST.tbset=T.map(s=>s.id);return true}return live.length===2&&live[0].pts===live[1].pts}
// every eligible question has the same chance, drawn fresh each time (never from the lobby's seed, which made every match's tie-breaker the same)
function tbQuestion(){const used=new Set(H.qs.map(q=>q.q)),seen=new Set(seenList()),cats=H.sel&&H.sel.length?H.sel:null,mx=ST.bz?1:2;
 const pick=f=>{const L=QB.filter(q=>!used.has(q[2])&&f(q));if(!L.length)return null;const U=L.filter(q=>!seen.has(qkey(q[2]))),P=U.length?U:L;return P[Math.floor(Math.random()*P.length)]};
 const q=pick(q=>(!cats||cats.includes(q[0]))&&(q[4]||2)<=mx&&(!ST.bz||qShort(q)))||pick(q=>(q[4]||2)<=mx)||pick(()=>true);return{c:q[0],s:q[1],q:q[2],a:q[3],d:q[4]||2}}
function hostTieBreak(){const q=tbQuestion();if(ST.bz)ST.tq=bzTime(ST.heat);ST.tb=(ST.tb||0)+1;ST.rd++;H.qs[ST.rd-1]=q;H.picks={};H.ans={};
 for(const s of ST.sh)Object.assign(s,{c:1,a:0,conf:10,auto:0,txt:"",ok:0,ms:-1,dmg:0,miss:0,slow:0});
 const r=rng(H.seed+ST.rd*913);H.plan={};
 for(const s of ST.sh){const B=H.bots[s.id];if(!B||(ST.tbset&&!ST.tbset.includes(s.id)))continue;const right=r()<B.acc+(2-(q.d||2))*.16;H.plan[s.id]={ansIn:3500+(1-B.spd)*9000+r()*4000,txt:botText(q,right,r)}}
 ST.ph="q";ST.q={c:q.c,s:q.s,t:q.q};H.phStart=now();H.deadline=H.phStart+(ST.tq||TQ);pushState()}
function hostOver(){ST.ph="over";delete ST.hold;const live=ST.sh.filter(s=>!s.gone);let w=null;
 if(ST.ff){delete ST.win;w=(ST.tbw&&ST.sh.find(s=>s.id===ST.tbw&&!s.bye))||(ffLive(ST).length?ffRank(ST).find(s=>!s.bye):null)||null;ST.win=w?w.id:"";ST.forfeit=ST.sh.filter(s=>!s.bye).length===1&&ST.sh.length>1?1:0;pushState();setLobbyPresence();return}
 if(ST.kr){const L=ST.sh.filter(s=>!s.bye),best=[...L].sort((a,b)=>b.pts-a.pts||a.tms-b.tms)[0];w=ST.tbw?ST.sh.find(s=>s.id===ST.tbw):best||null;ST.win=w?w.id:"";ST.forfeit=L.length===1&&ST.sh.length>1?1:0;pushState();setLobbyPresence();return}
 if(live.length===1)w=live[0];else if(ST.sunk)w=ST.sh.find(s=>s.id!==ST.sunk);else if(ST.tbw)w=ST.sh.find(s=>s.id===ST.tbw);else{const[a,b]=ST.sh;if(a&&b){if(a.pts!==b.pts)w=a.pts>b.pts?a:b;else if(a.tms!==b.tms)w=a.tms<b.tms?a:b}}
 ST.win=w?w.id:"";ST.forfeit=live.length===1&&ST.sh.length>1?1:0;pushState();setLobbyPresence()}
function hostTick(){if(!H||!ST)return;const t=now(),dt=Math.max(0,t-(H.lastT||t));H.lastT=t;
 if(H.solo&&["intro","cat","q","rev"].includes(ST.ph)){if(document.hidden){hostHold(dt);H.hid=1;return}if(H.hid){H.hid=0;pushState()}}
 if(["intro","cat","q","rev"].includes(ST.ph)){const away=ST.sh.filter(s=>s.gone);
  if(ST.kr||ST.ff){for(const s of away)if(!s.bye&&t-(H.goneAt[s.id]||0)>GRACE){s.bye=1;if(ST.ff&&!s.out){s.out=1;s.srd=ST.rd}}
   if(ST.ff?ST.ph!=="rev"&&ffLive(ST).length<2:ST.sh.filter(s=>!s.bye).length<2)return hostOver()}
  else if(away.some(s=>t-(H.goneAt[s.id]||0)>GRACE))return hostOver();
  const off=GR&&!H.solo&&GR.connected&&!GR.connected(),aw=away.filter(s=>!s.bye&&!(ST.ff&&s.out));
  if(aw.length||off){hostHold(dt);H.holdT=(H.holdT||0)+dt;const h=aw.length?aw[0].id:"host";if(H.holdT>1500&&ST.hold!==h){ST.hold=h;pushState()}if(t-(H.lastPush||0)>1500&&GR)pushState();return}
  H.holdT=0;if(ST.hold){delete ST.hold;pushState()}}
 const grace=H.solo?0:NETG;
 if(ST.ph==="intro"&&t>=H.nextAt)hostNextRound();
 else if(ST.ph==="cat"){for(const id in H.plan){const p=H.plan[id];if(t>=p.pickAt&&!H.picks[id])hostPick(id,ST.rd,p.conf,p.tg)}
  if(t>=H.deadline+grace||actS().every(s=>H.picks[s.id]))hostToQ()}
 else if(ST.ph==="q"){for(const id in H.plan){const p=H.plan[id];if(p.txt&&t>=H.phStart+p.ansIn&&!H.ans[id])hostAns(id,ST.rd,p.txt)}
  if(t>=H.deadline+grace||actS().every(s=>H.ans[s.id]))hostReveal()}
 else if(ST.ph==="rev"&&t>=H.nextAt){if(ST.ff){if(ST.tbw||ffLive(ST).length<2)hostOver();else if(ST.rd>=ST.n)tieLevel()&&(ST.tb||0)<12?hostTieBreak():hostOver();else hostNextRound()}else if(ST.sunk||ST.tbw)hostOver();else if(ST.rd>=ST.n||ST.kdead)tieLevel()&&(ST.tb||0)<12?hostTieBreak():hostOver();else hostNextRound()}
 if(t-(H.lastPush||0)>1500&&GR)pushState()}
setInterval(hostTick,100);
// free-for-all and blitz rooms hold up to 8 ships: send each ship without the fields still at their starting value, and fill them back in on arrival
const SH0={by:null,bot:null,hull:0,pts:0,used:[],c:0,a:0,conf:0,txt:"",ok:0,ms:-1,lg:[],tms:0,hits:0,duds:0,st:0,dmg:0,mult:1,miss:0,gone:0,kb:"",tg:"",auto:0,ftf:0,heal:0,cf:0,mk:[]};for(const k of FFKEYS)if(!(k in SH0))SH0[k]=0;
function wire(S){if(!S.ff)return S;return{...S,zc:1,sh:S.sh.map(s=>{const t={};for(const k in s){const d=SH0[k],v=s[k];if(d!==undefined&&(v===d||(Array.isArray(d)&&Array.isArray(v)&&!v.length)))continue;t[k]=v}return t})}}
function unwire(S){if(S&&S.zc&&Array.isArray(S.sh))for(const s of S.sh)for(const k in SH0)if(s[k]===undefined)s[k]=Array.isArray(SH0[k])?[]:SH0[k];return S}
function pushState(){if(!H)return;H.lastPush=now();ST.sq=++SQ;ST.left=ST.ph==="cat"||ST.ph==="q"?Math.max(0,Math.round(H.deadline-now())):ST.ph==="intro"?Math.max(0,Math.round(H.nextAt-now())):0;
 const out=GR&&!H.solo?wire(ST):ST;if(GR&&!H.solo&&JSON.stringify(out).length>3900)console.warn("state near the 4 KiB room limit");if(GR&&!H.solo)GR.emit("state",out).catch(e=>{if(e&&e.code==="not_permitted"){canSend=false;netNote()}});onState(ST,true)}
function setLobbyPresence(){if(!ROOM)return;const live=H&&!H.solo&&ST&&["intro","cat","q","rev"].includes(ST.ph);
 ROOM.presence(H&&!H.solo&&ST.ph==="lobby"?{host:{code:H.code,n:ST.sh.length,src:ST.src,label:String(ST.label||"").slice(0,60),nm:MYNAME}}:live?{host:{code:H.code,n:ST.sh.length,play:1,nm:MYNAME,who:ST.sh.map(s=>s.by).filter(Boolean).slice(0,6)}}:{host:null}).catch(()=>{})}
// ---------------- questions: every round a different category (Mixed) and always a different subject
const ALLC=CATS.slice(1);
const SEENK="bs-seen",qkey=t=>{let h=0;for(const c of String(t))h=(h*31+c.charCodeAt(0))|0;return(h>>>0).toString(36)};
function seenList(){try{const L=JSON.parse(localStorage.getItem(SEENK)||"[]");return Array.isArray(L)?L:[]}catch(e){return[]}}
function markSeen(t){try{const L=seenList(),k=qkey(t),i=L.indexOf(k);if(i>=0)L.splice(i,1);L.push(k);while(L.length>2500)L.shift();localStorage.setItem(SEENK,JSON.stringify(L))}catch(e){}}
// Blitz questions: easy, and quick to type (the shortest accepted answer is two words or fewer, 14 letters at most)
function qShort(q){const al=String(q[3]).replace(/^!/,"").split(";").map(x=>x.trim()).filter(Boolean),m=al.reduce((a,b)=>b.length<a.length?b:a,al[0]||"");return m.split(/\s+/).length<=2&&m.length<=14}
function bankSet(cats,seed,fresh,easy,cnt){const r=rng(seed),pool={};for(const q of QB)if(cats.includes(q[0])&&(!easy||(q[4]||2)===1&&qShort(q)))(pool[q[0]]=pool[q[0]]||[]).push(q);
 // seen rank by lookup, not indexOf: the bank is ~2,000 questions and the seen list keeps up to 2,500
 const S=fresh?seenList():null,SR=S?new Map(S.map((k,i)=>[k,i])):null,KC=new Map(),rk=q=>{let k=KC.get(q);if(k===undefined)KC.set(q,k=qkey(q[2]));const v=SR.get(k);return v===undefined?-1:v};
 for(const k in pool){shuffle(pool[k],r);if(S)pool[k].sort((a,b)=>rk(a)-rk(b))}const order=shuffle(Object.keys(pool).sort(),r),out=[],subj=new Set();let i=0,guard=0;
 if(!order.length)return out;
 // every game gets a spread of difficulty: an easier opener, mostly medium, a couple of hard ones, a hard final round
 const TIER=[1,2,1,2,2,3,2,1,2,3];
 while(out.length<(cnt||NQ)&&guard++<600){const k=order[i++%order.length],L=pool[k];if(!L.length){if(order.every(c=>!pool[c].length))break;continue}
  const tg=easy?1:TIER[out.length%TIER.length],cost=(q,x)=>(S&&rk(q)>=0?1000+rk(q):0)+Math.abs((q[4]||2)-tg)*10+(subj.has(q[0]+"|"+q[1])?5:0)+x*.001;
  let j=0,best=1e9;L.forEach((q,x)=>{const c=cost(q,x);if(c<best){best=c;j=x}});const q=L.splice(j,1)[0];subj.add(q[0]+"|"+q[1]);out.push({c:q[0],s:q[1],q:q[2],a:q[3],d:q[4]||2})}
 return out}
// ---------------- setup screen (category picker)
let SETUP="host",SEL=new Set(ALLC),CLAUDE=false;
function selLabel(){return SEL.size===ALLC.length?"Mixed":[...SEL].join(" + ")}
function buildCats(){const el=$('cats');el.innerHTML="";
 const mk=(label,on,fn)=>{const b=document.createElement("button");b.type="button";b.textContent=label;b.classList.toggle("on",on);b.setAttribute("aria-pressed",on?"true":"false");b.onclick=()=>{fn();buildCats();tone(880,.04,"square",.02)};el.append(b)};
 const all=!CLAUDE&&SEL.size===ALLC.length;
 mk("Mixed",all,()=>{CLAUDE=false;SEL=new Set(ALLC)});
 for(const c of ALLC)mk(c,!CLAUDE&&!all&&SEL.has(c),()=>{if(CLAUDE||SEL.size===ALLC.length){CLAUDE=false;SEL=new Set([c])}else if(SEL.has(c)){SEL.delete(c);if(!SEL.size)SEL=new Set(ALLC)}else SEL.add(c)});
 $('sMsg').textContent=!CLAUDE&&SEL.size<ALLC.length&&SEL.size<NQ?"Fewer than ten categories: some repeat, but every round has its own subject.":""}
function botsUI(){$('sBotN').textContent=PBOTS;$('sBotM').disabled=PBOTS<=1;$('sBotP').disabled=PBOTS>=MAXS-1;$('sBotT').textContent=PBOTS<2?"a one-on-one duel":PMODE==="ff"?"every ship for itself":PMODE==="bz"?"blitz · easy questions, every gun at once":"the fleet fights the kraken";if(PBOTS>=KRMAX&&PMODE==="kr")PMODE="ff";$('sModeK').disabled=PBOTS>=KRMAX;$('sModeK').title=PBOTS>=KRMAX?`The kraken takes ${KRMAX} ships at most`:"";$('sMode').hidden=PBOTS<2;$('sModeK').classList.toggle("on",PMODE==="kr");$('sModeF').classList.toggle("on",PMODE==="ff");$('sModeB').classList.toggle("on",PMODE==="bz")}
$('sModeK').onclick=()=>{setMode("kr");botsUI();tone(700,.04,"square",.02)};$('sModeF').onclick=()=>{setMode("ff");botsUI();tone(880,.04,"square",.02)};$('sModeB').onclick=()=>{setMode("bz");botsUI();tone(990,.04,"square",.02)};
$('cModeK').onclick=()=>{if(H)setMode("kr")};$('cModeF').onclick=()=>{if(H)setMode("ff")};$('cModeB').onclick=()=>{if(H)setMode("bz")};
$('sBotM').onclick=()=>{PBOTS=Math.max(1,PBOTS-1);try{localStorage.setItem("bs-bots",PBOTS)}catch(e){}botsUI();tone(700,.04,"square",.02)};$('sBotP').onclick=()=>{PBOTS=Math.min(MAXS-1,PBOTS+1);try{localStorage.setItem("bs-bots",PBOTS)}catch(e){}botsUI();tone(880,.04,"square",.02)};
function openSetup(kind){SETUP=kind;$('sTitle').textContent=kind==="host"?"Host a duel":"Practice vs bots";$('sBots').hidden=kind==="host";botsUI();if(kind==="host")$('sMode').hidden=true;$('sGo').textContent=kind==="host"?"Open the lobby":"Choose arena";buildCats();show("setup")}
async function getSet(){return{src:"bank",qs:bankSet([...SEL],Math.floor(Math.random()*1e9),true),label:selLabel(),sel:[...SEL]}}
async function setupGo(){$('sGo').disabled=true;let set;try{set=await getSet()}catch(m){$('sMsg').textContent=String(m);$('sGo').disabled=false;return}$('sMsg').textContent="";$('sGo').disabled=false;
 if(SETUP==="host")hostLobby(set);else{PSET=set;openArenas()}}
// ---------------- arena picker (practice vs a bot): tap to preview it live behind the menu; the last pick is remembered
let PSET=null,APICK=-1;try{const v=localStorage.getItem("bs-arena");if(v!=null&&v!=="")APICK=+v}catch(e){}
function openArenas(){buildArenas();if(APICK>=0)setArena(APICK);show("arena")}
function buildArenas(){const el=$('arList');el.innerHTML="";
 const mk=(i,label,tag,sw)=>{const b=document.createElement("button");b.type="button";b.className=i<0?"rand":"";b.classList.toggle("on",APICK===i);b.setAttribute("aria-pressed",APICK===i?"true":"false");
  if(sw){const s=document.createElement("i");s.style.background=sw;b.append(s)}const t=document.createElement("span");t.append(label);if(tag){const m=document.createElement("small");m.textContent=tag;t.append(m)}b.append(t);
  b.onclick=()=>{APICK=i;try{localStorage.setItem("bs-arena",String(i))}catch(e){}if(i>=0)setArena(i);buildArenas();tone(880,.04,"square",.02)};el.append(b)};
 ARENAS.forEach((A,i)=>mk(i,A.name,A.tag,`linear-gradient(${A.sky.map(([t,c])=>c+" "+Math.round(t*100)+"%").join(",")})`));
 mk(-1,"Random",null,null)}
$('aBack').onclick=()=>show("setup");$('aGo').onclick=()=>{ambience();if(PSET)soloGame(false,{...PSET,arena:APICK>=0?APICK:null})};
// leave a bot match from the top bar (tap twice: the first tap asks)
let menuArm=0;$('menuB').onclick=()=>{if(rt-menuArm>3){menuArm=rt;$('menuB').textContent="Leave game?";return}menuArm=0;$('menuB').textContent="Menu";leaveGame();show("home")};
function menuVis(){const on=!!(H&&H.solo&&ST&&ST.ph!=="lobby");if($('menuB').hidden===on){$('menuB').hidden=!on;if(!on){$('menuB').textContent="Menu";menuArm=0}}if(menuArm&&rt-menuArm>3){menuArm=0;$('menuB').textContent="Menu"}}
// ---------------- flows
// ---------------- captain's log: lifetime stats kept on this device (every game counts here, practice included)
const LOGK="bs-log",logGet=()=>jget(LOGK,{games:0,wins:0,draws:0,pvp:0,pvpw:0,pts:0,took:0,sunk:0,hits:0,duds:0,best:0,cat:{},e:0});let LOGR={};
function logRound(st){const me=st.sh.find(s=>s.id===ME);if(!me||!st.q)return;const k=st.e+":"+st.rd;if(LOGR[k])return;LOGR[k]={c:st.q.c,ok:me.ok?1:0,st:me.st||0}}
function logGame(st,me,th,w){if(!me)return;const L=logGet();if(L.e===st.e)return;L.e=st.e;L.games++;if(w===me)L.wins++;else if(!w)L.draws++;
 const bots=st.sh.some(s=>s.bot);if(!bots){L.pvp++;if(w===me)L.pvpw++}L.pts+=me.pts;L.took+=th?th.pts:0;if(th&&st.sunk===th.id)L.sunk++;L.hits+=me.hits||0;L.duds+=me.duds||0;
 for(const k in LOGR){if(!k.startsWith(st.e+":"))continue;const r=LOGR[k],c=L.cat[r.c]||(L.cat[r.c]=[0,0]);c[0]+=r.ok;c[1]++;L.best=Math.max(L.best,r.st)}LOGR={};jset(LOGK,L)}
function renderLog(){const L=logGet(),S=dStreak(),el=$('lgStats');el.innerHTML="";$('lgName').textContent=`${MYNAME||"Unnamed"} · ${SHIPT[MYHULL].name}`;drawFlag($('lgFlag'),MYCZ);
 const pct=(a,b)=>b?Math.round(a*100/b)+"%":"–";
 for(const[v,l]of[[L.games,"duels"],[L.wins,"won"],[pct(L.wins,L.games),"win rate"],[L.pts,"points scored"],[L.sunk,"ships sunk"],[pct(...Object.values(L.cat).reduce((a,c)=>[a[0]+c[0],a[1]+c[1]],[0,0])),"answers right"],[L.best,"best answer streak"],[`${liveStreak()} / ${S.best}`,"daily streak / best"],[L.pvp?`${L.pvpw} of ${L.pvp}`:"–","won vs players"]]){
  const d=document.createElement("div"),b=document.createElement("b"),i=document.createElement("i");b.textContent=v;i.textContent=l;d.append(b,i);el.append(d)}
 const C=$('lgCats');C.innerHTML="";const rows=ALLC.map(c=>[c,L.cat[c]||[0,0]]).sort((a,b)=>(b[1][1]?b[1][0]/b[1][1]:-1)-(a[1][1]?a[1][0]/a[1][1]:-1));
 for(const[c,[r,n]]of rows){const d=document.createElement("div"),a=document.createElement("span"),bar=document.createElement("u"),f=document.createElement("s"),e=document.createElement("em");
  a.textContent=c;f.style.width=(n?r*100/n:0)+"%";bar.append(f);e.textContent=n?pct(r,n):"–";d.title=n?`${r} right of ${n}`:"No questions yet";d.append(a,bar,e);C.append(d)}
 $('lgEmpty').hidden=L.games>0}
// ---------------- the Daily: one counted attempt a day (used once the first answer is revealed), replays are practice; a day streak
const DKEY="bs-dres-"+DAY,jget=(k,d)=>{try{return JSON.parse(localStorage.getItem(k)||"null")||d}catch(e){return d}},jset=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const dailyRes=()=>jget(DKEY,null),dStreak=()=>jget("bs-dstreak",{last:0,n:0,best:0}),liveStreak=()=>{const s=dStreak();return s.last>=DAYN-1?s.n:0};
function dailyLabel(){const r=dailyRes(),k=liveStreak();$('bDaily').textContent=r?(r.done?`Daily #${DAYN} · ${r.pts} · replay`:`Daily #${DAYN} · replay`):`Daily duel #${DAYN}`+(k?` · ${k}-day streak`:"")}
function dailyDone(me,th,w,share){const s=dStreak();if(s.last!==DAYN){s.n=s.last===DAYN-1?s.n+1:1;s.last=DAYN;s.best=Math.max(s.best,s.n);jset("bs-dstreak",s)}
 jset(DKEY,{done:1,pts:me.pts,th:th?th.pts:0,win:w===me?1:w?-1:0,share});dailyLabel();return s.n}
function soloGame(daily,set){leaveGame();ME="me";HOSTPEER=null;
 if(daily)set={src:"bank",qs:bankSet(ALLC,DAY),label:"Daily · Mixed",sel:ALLC};
 hostNew({...set,solo:true,daily,seed:daily?DAY*7+3:0});H.practice=!!(daily&&dailyRes());H.arena=set&&set.arena!=null&&!daily?set.arena:null;ST.sh.push({id:"me",by:null,bot:null,...mine(),...blank()});
 if(daily)hostAddBot(DAY*13+1);else for(let i=0;i<PBOTS;i++)hostAddBot();hostStart()}
let PBOTS=1;try{PBOTS=Math.max(1,Math.min(MAXS-1,+localStorage.getItem("bs-bots")||1))}catch(e){}
function code4(){const L="abcdefghjkmnpqrstuvwxyz";let s="";for(let i=0;i<4;i++)s+=L[Math.floor(Math.random()*L.length)];return s}
async function hostLobby(set){leaveGame();const code=code4();
 try{GR=await ROOM.join("bs-"+code)}catch(e){$('sMsg').textContent="Couldn't open a lobby right now. Try again.";GR=null;return}
 const pid=await peerId(GR);if(!pid){GR.leave().catch(()=>{});GR=null;$('sMsg').textContent="Couldn't open a lobby right now. Try again.";return}ME=pid;HOSTPEER=ME;hostNew({...set,code});hostSeat(ME,null,false,mine());ST.sh[0].by=await myId();wireGame();setLobbyPresence();pushState()}
async function myId(){try{return USER?await USER.id():ROOM&&ROOM.by||null}catch(e){return null}}
async function peerId(g){for(let i=0;i<40;i++){const p=(ROOM&&ROOM.peers().find(x=>x.sameTab))||(g&&g.peers().find(x=>x.sameTab));if(p)return p.peer;await new Promise(r=>setTimeout(r,100))}return null}
let LINKCODE=null;try{const q=new URLSearchParams(location.search).get("duel");if(q)LINKCODE=q.toLowerCase().replace(/[^a-z]/g,"").slice(0,4)}catch(e){}
// opened from a host's invite link: board that duel as soon as port is reachable (after the ship has a name)
function linkJoin(){if(!LINKCODE||!ROOM||VIEW==="naming")return;const c=LINKCODE;LINKCODE=null;try{history.replaceState(null,"",location.pathname+location.hash)}catch(e){}joinLobby(c)}
function inviteText(){const st=ST;if(!st)return"";return gotClaude?String(st.code||"").toUpperCase():location.origin+location.pathname+"?duel="+st.code}
function joinErr(m){show("join");lobbyList();$('jMsg').textContent=m}
async function joinLobby(code){if(!ROOM)return joinErr(accessMsg());if(!/^[a-z]{4}$/.test(code))return joinErr("A duel code is 4 letters, shown at the top of the captain's lobby.");
 leaveGame();try{GR=await ROOM.join("bs-"+code)}catch(e){GR=null;return joinErr(e&&e.code==="not_permitted"?accessMsg()||"You can't join duels from this view.":"Couldn't reach that duel. Try again.")}
 const pid=await peerId(GR);if(!pid){GR.leave().catch(()=>{});GR=null;return joinErr("Couldn't reach that duel. Try again.")}
 const g=GR;setTimeout(()=>{if(GR===g&&!H&&!ST){leaveGame();joinErr(`No open duel found with code ${code.toUpperCase()}. It may be full or under way, or the code may be off.`)}},10000);
 ME=pid;HOSTPEER=null;ST=null;lastSq=-1;lastStAt=now();hostLostAt=0;wireGame();seatLoop();$('cTitle').textContent="Boarding…";$('cSub').textContent="Waiting for the captain";$('cList').textContent="";$('cHost').style.display="none";show("crew")}
function seatLoop(){clearInterval(mySeatTimer);const send=()=>{if(!GR)return;if(ST&&(ST.sh.some(s=>s.id===ME)||ST.ph==="over"||(ST.ph!=="lobby"&&!(MYBY&&ST.sh.some(s=>s.gone&&s.by===MYBY)))))return;
 GR.emit("seat",mine()).catch(e=>{if(e&&e.code==="not_permitted"){canSend=false;$('cSub').textContent="You can watch, but to sail in a duel ask the owner to share this page with you as a Contributor.";netNote()}})};send();mySeatTimer=setInterval(send,2000)}
function wireGame(){const g=GR;
 g.on("state",m=>{if(H||m.sameTab||!m.data)return;if(HOSTPEER&&m.peer!==HOSTPEER&&!(m.data.ph==="lobby"&&!ST))return;
  // drop anything older than what we already have (a late or replayed message must never rewind the game)
  const sq=Number(m.data.sq);if(m.peer===HOSTPEER&&isFinite(sq)&&sq<=lastSq)return;if(isFinite(sq))lastSq=sq;
  HOSTPEER=m.peer;lastStAt=now();hostLostAt=0;if(m.data.bye){captainGone(m.data);return}onState(unwire(m.data),false)});
 g.on("seat",m=>{if(H&&!m.sameTab)hostSeat(m.peer,m.by,!!(m.data&&m.data.bye),m.data||{})});
 g.on("pick",m=>{if(H&&!m.sameTab&&m.data)hostPick(m.peer,m.data.rd,m.data.c,m.data.tg)});
 g.on("ans",m=>{if(H&&!m.sameTab&&m.data)hostAns(m.peer,m.data.rd,m.data.txt,m.data.el)});
 g.on("chat",m=>{if(m.sameTab||!m.data)return;chatAdd(m.peer,m.data.t)});
 g.on("emo",m=>{const d=m.data;if(d&&typeof d.k==="number"&&EMO[d.k]){const v=V_(m.peer);v.emo=EMO[d.k];v.emoT=rt}});
 g.onPeers(ch=>{resolveNames(ch.peers.map(p=>p.by));for(const p of ch.left){if(H){const s=ST.sh.find(x=>x.id===p.peer);if(s){if(ST.ph==="lobby")ST.sh.splice(ST.sh.indexOf(s),1);else if(!s.gone){s.gone=1;H.goneAt[s.id]=now()}pushState()}}
  else if(p.peer===HOSTPEER&&!hostLostAt)hostLostAt=now()}
  for(const p of ch.joined){if(H){const s=ST.sh.find(x=>x.id===p.peer);if(s&&s.gone&&!s.bye){s.gone=0;delete H.goneAt[s.id]}if(ST.ph!=="lobby")pushState()}else if(p.peer===HOSTPEER)hostLostAt=0}})}
function captainGone(st){if(ST&&ST.ph==="over")return;leaveGame();show("home");$('net').textContent="The captain left the duel."}
// client watchdog: resend what the host has not acknowledged (moments can drop), reclaim our ship after a blip, give up on a captain who is gone
setInterval(()=>{if(H||!GR)return;const t=now();
 if(ST&&ST.ph!=="over"&&ST.ph!=="lobby"&&((hostLostAt&&t-hostLostAt>GRACE)||t-lastStAt>GRACE+20000))return captainGone();
 if(!ST)return;const me=meShip();if(!me)return;
 if(ST.ph==="cat"&&myPick&&!me.c)GR.emit("pick",{rd:ST.rd,c:myPick,tg:FFAIM}).catch(()=>{});
 if(ST.ph==="q"&&myAns!=null&&!me.a)GR.emit("ans",{rd:ST.rd,txt:myAns,el:MYEL}).catch(()=>{});
 if(me.gone&&!me.bye)GR.emit("seat",mine()).catch(()=>{})},1000);
function resetBattle(){FIN=null;CS=null;for(const k in PULL)delete PULL[k];INTRO=null;for(const k in vis)delete vis[k];BALLS.length=0;P.length=0;DEB.length=0;FALLS.length=0;WORDS.length=0;FLASH.length=0;TIMERS.forEach(clearTimeout);TIMERS.length=0;TS=1;orbSp=1;navReset();FADE=null;demoDamage();setShot("demo",true)}
function leaveGame(){chatReset();clearInterval(mySeatTimer);aimClose(1);if(GR){const g=GR,bye=H&&!H.solo&&ST?g.emit("state",{...ST,bye:1,sq:++SQ}):!H?g.emit("seat",{bye:1}):Promise.resolve();Promise.resolve(bye).catch(()=>{}).finally(()=>g.leave().catch(()=>{}))}GR=null;hostLostAt=0;if(H&&ROOM)ROOM.presence({host:null}).catch(()=>{});H=null;ST=null;HOSTPEER=null;lastKey="";$('qp').hidden=true;resetBattle()}
const TIMERS=[];const later=(f,ms)=>{const id=setTimeout(()=>{TIMERS.splice(TIMERS.indexOf(id),1);f()},ms);TIMERS.push(id)};
// ---------------- client state handling
function onState(st,local){if(!st||!Array.isArray(st.sh))return;
 if(!local&&!H&&!st.sh.some(s=>s.id===ME)&&!(MYBY&&st.sh.some(s=>s.by===MYBY))){const full=st.ph==="lobby"&&st.sh.length>=MAXS;if(st.ph!=="lobby"||full){leaveGame();return joinErr(full?"That duel is full.":"That duel is already under way.")}}const prev=ST;ST=st;if(!local&&prev&&prev.e!==st.e)lastKey="";
 resolveNames(st.sh.map(s=>s.by));
 if(st.ph==="lobby"){if(VIEW!=="crew"&&VIEW!=="howto"&&VIEW!=="custom")show("crew");renderCrew();$('qp').hidden=true;if(FIN||INTRO||BALLS.length||DEB.length)resetBattle();lastKey="";return}
 if(st.ph==="cat"||st.ph==="q"){phDeadline=now()+(st.left||0);phLen=st.ph==="cat"?(st.bz?BZAIM:TC):(st.tq||TQ)}
 const key=st.e+":"+st.rd+":"+st.ph;
 if(key!==lastKey){lastKey=key;if(st.ph==="intro")onIntro(st);else if(st.ph==="cat")onCat(st);else if(st.ph==="q")onQ(st);else if(st.ph==="rev")onRev(st);else if(st.ph==="over")onOver(st)}
 else refresh(st)}
const ordN=n=>n+(["th","st","nd","rd"][n%100>10&&n%100<14?0:n%10<4?n%10:0]);
function krRank(st){return[...st.sh].sort((a,b)=>(a.bye||0)-(b.bye||0)||b.pts-a.pts||a.tms-b.tms)}
function meShip(){return ST&&ST.sh.find(s=>s.id===ME)}
function themShip(){const me=meShip();return ST&&(me?rivalOf(me):ST.sh[1])}
const plural=(n,w)=>`${n} ${w}${n===1?"":"s"}`;
function panel(id){gChatVis();if(VIEW!=="howto")show(null);$('qp').hidden=!id;for(const k of["pConf","pAns","pRev"])$(k).hidden=k!==id}
function scoreLine(st){const me=meShip(),th=themShip();$('qRd').textContent=st.tb?`Tie-breaker${st.tb>1?" "+st.tb:""} · first right answer wins`:"";
 if(st.kr){const k=st.km?Math.ceil(100*st.kh/st.km):100,rk=krRank(st);$('qScore').textContent=(me?`You ${me.pts} · ${ordN(rk.indexOf(me)+1)} of ${st.sh.length}`:`${shipName(rk[0])} leads ${rk[0].pts}`)+` · Kraken ${k}%`;return}
 if(st.ff){if(st.bz&&!st.tb)$('qRd').textContent=`Blitz · round ${st.rd}`;$('qScore').textContent=(me?(me.out?"Sunk · watching":`Your hull ${hullOf(me)}`):"Watching");return}
 $('qScore').textContent=me&&th?`You ${me.pts} · ${shipName(th)} ${th.pts}`:st.sh.map(s=>`${shipName(s)} ${s.pts}`).join(" · ")}
// ---- opening: the ships spiral in from far apart and pass on opposite headings, yardarm to yardarm, for the opening broadside
// a new game: dress the arena and reset the battle (the Maelstrom skips the intro, so round 1 can be the entry point)
function enterGame(st){if(AREA_E===st.e)return;AREA_E=st.e;resetBattle();setArena(st.ar||0);navReset();
 if(st.kr){navInit("ring",0,st.sh.length,st.ph==="intro"?KR_R+12:KR_R);krReset(st.sh.length);KR.max=st.km||KR.max;KR.hp=st.kh!=null?st.kh:KR.max;KR.floor=KR.hp;krStage(krLvl(),true);if(st.ph!=="intro")KR.rise=1}
 else if(st.ff){const R0=FF_R(st.sh.length);navInit("ring",0,st.sh.length,st.ph==="intro"?R0+12:R0,R0);krReset(0)}else krReset(0);
 if(AR.vortex)SEA.vx=st.kr?[AR.vortex[0],AR.vortex[1],6,15]:[...AR.vortex];
 ARC={t0:rt,name:AR.name}}
function onIntro(st){if(VIEW!=="howto")show(null);$('qp').hidden=true;AREA_E=null;enterGame(st);INTRO={t0:time};
 if(st.kr){KR.riseT=time+.9;setShot("k_ring",true);word("THE FLEET",`${st.sh.length} ships, one sea`,"gold",40,2.2);drum();
  later(()=>{roar(1.4);shake=Math.max(shake,3);setShot("k_rise",true,{v:meShip()?ME:st.sh[0].id,sg:1})},1500);
  later(()=>word("THE KRAKEN RISES","right answers are cannon hits · only the top gun survives","red",38,2.6),3000);return}
 if(st.ff&&st.bz){setShot("ff_ring",true);word("BLITZ",`${st.sh.length} ships · no round limit · last ship afloat wins`,"gold",44,2.4);drum();
  later(()=>{setShot("ff_top",false,{dur:2.4});word("AIM FAST","5 seconds to click a ship · fastest right answer hits hardest","red",32,2.6)},3200);
  later(()=>word("KEEP THE HEAT","every ship right: it heats up · whoever misses takes damage","gold",30,4.4),6000);return}
 if(st.ff){setShot("ff_ring",true);word("FREE-FOR-ALL",`${st.sh.length} ships · last ship afloat wins`,"gold",40,2.4);drum();
  later(()=>{setShot("ff_top",false,{dur:2.4});word("PICK YOUR TARGET","in secret · they find out when the guns go off","red",34,2.6)},3200);return}
 navInit("line",-46);const th=themShip(),me=meShip();
 setShot("intro1",true);{const mn=me?MYNAME:"";word(me&&th?(mn?`${mn} vs ${shipName(th)}`:`You vs ${shipName(th)}`):st.sh.map(shipName).join(" vs "),"","gold",40,2.6)}drum();
 later(()=>{setShot("intro2",false,{dur:2.8});word("RUN OUT THE GUNS","the first question is the opening broadside","red",36,2.2)},3000)}
function drum(){for(let i=0;i<10;i++)tone(i%4===3?90:70,.12,"triangle",.07,.6,i*.17)}
// ---- phase 1: category + confidence
function onCat(st){bzHeatShow("cHeat",st);if(VIEW!=="howto")show(null);enterGame(st);if(INTRO)INTRO.done=1;if(st.bz)return bzAimStart(st);if(st.rd>=2&&NAV.mode==="line")navToOrbit();panel("pConf");scoreLine(st);myPick=0;const me=meShip();$('cKick').textContent=st.q.c;$('cCat').textContent=st.q.s||st.q.c;setShot(st.kr?"k_est":st.ff?"ff_top":"est",false,{dur:2.6,v:me?ME:st.sh[0].id,sg:1});ffAimUI(st);if(st.ff&&!(me&&me.c))setTimeout(()=>aimOpen(ST),350);
 const C=$('conf');C.innerHTML="";for(let c=1;c<=10;c++){const b=document.createElement("button");b.type="button";b.textContent=c;b.disabled=!me||me.used.includes(c)||!!me.c||!!(st.ff&&me.out);b.onclick=()=>pick(c);C.append(b)}if(me&&me.c)myPick=me.conf||-1;
 const stk=me&&me.st>=1?` Hot guns: a hit now counts ×${streakMult(me.st+1).toFixed(1)}.`:"";
 $('cHint').textContent=me&&st.ff&&me.out?"":me?(st.ff?`Pick a target, then how sure you are. Right = that many cannons hit them. Each number once per game.${stk}`:st.kr?`How sure are you? Right = that many cannons hit the kraken. Each number once per game.${stk}`:`How sure are you? Right = that many cannons hit. Each number once per duel.${stk}`):"Watching the duel";
 word(st.rd===1?"Opening round":st.rd>=st.n?"Final round":`Round ${st.rd}`,`${st.q.c} · ${st.q.s||""}`,"dim",30,1.4);tone(392,.12,"triangle",.04);tone(523,.18,"triangle",.04,1,.1)}
function pick(c){if(!ST||ST.ph!=="cat"||myPick)return;const me=meShip();if(!me||me.used.includes(c))return;myPick=c;
 [...$('conf').children].forEach((b,k)=>{b.classList.toggle("pick",k+1===c);b.disabled=true});{const t=ST.ff&&ST.sh.find(s=>s.id===FFAIM);$('cHint').textContent=ST.ff&&FFAIM==="BR"?`Bracing for ${plural(c,"cannonball")}. Answer right to hold.`:`${plural(c,"cannon")} loaded${t?" for "+shipName(t):""}. ${ST.kr||ST.ff?"Waiting for the fleet…":"Waiting for your rival…"}`;if(ST.ff){aimClose();ffAimUI(ST)}}
 tone(300+c*60,.1,"square",.03);if(H)hostPick(ME,ST.rd,c,FFAIM);else if(GR)GR.emit("pick",{rd:ST.rd,c,tg:FFAIM}).catch(()=>{})}
// flag rounds carry a [flag:xx] tag at the end of the question: show the picture, not the tag
const FLAGRX=/\s*\[flag:([a-z-]+)\]\s*$/;
function showQ(el,img,t){t=String(t||"");const m=FLAGRX.exec(t),src=m&&typeof FLAGIMG!=="undefined"?FLAGIMG[m[1]]:null;el.textContent=t.replace(FLAGRX,"");img.hidden=!src;if(src)img.src=src;else img.removeAttribute("src")}
// ---- phase 2: typed answer
function onQ(st){aimClose(st.bz?0:1);if(INTRO)INTRO.done=1;enterGame(st);QAT=now();panel("pAns");scoreLine(st);myAns=null;const me=meShip(),th=themShip();showQ($('qT'),$('qFlag'),st.q.t);if(!st.bz)setShot("shoulder",false,{dur:1.8});
 if(st.tb){word(st.tb>1?"STILL LEVEL!":"TIE-BREAKER!",st.ff?"hulls level · first right answer wins":"first right answer fires three full broadsides and wins","gold",42,2.4);drum()}
 const out=!!(me&&((st.tbset&&!st.tbset.includes(ME))||(st.ff&&me.out))),inp=$('inp');inp.value="";inp.disabled=!me||out;$('fire').disabled=!me||out;
 $('wMine').innerHTML="";$('wTheirs').textContent="";if(me){const b=document.createElement("b");const m=streakMult(me.st+1);b.textContent=plural(me.conf,"cannon")+(m>1?` · 🔥×${m.toFixed(1)}`:"");if(out)$('wMine').textContent=st.ff?"Sunk · watching the fight":"Watching the tie-breaker";else if(st.tb)$('wMine').textContent=st.kr||st.ff?"Sudden death: answer right first to win":"Sudden death: answer right before your rival to win";else{$('wMine').append("Your powder: ",b,me.auto?" (time ran out, lowest left)":"");const t=st.ff&&!me.auto&&st.sh.find(s=>s.id===FFAIM);if(t)$('wMine').append(` → ${shipName(t)}`)}}
 if(st.bz&&me&&!out&&!st.tb){FFAIM=me.tg||FFAIM;const t=st.sh.find(s=>s.id===me.tg),b=document.createElement("b");$('wMine').textContent="";if(t){b.style.color=colOf(t);b.textContent=shipName(t);$('wMine').append("Guns on ",b,st.rd===1?" · fastest right answer hits hardest":"")}}
 bzHeatShow('qHeat',st);if(st.bz){WORDS.length=0;bzTop(.6)}
 if(st.bz&&me&&me.ls&&!out&&!st.tb){word("LAST STAND",`${me.lsn} ships aim at you · your shot counts double`,"red",36,2,.14);$('wMine').append(" · last stand ×2")}
 if(st.ff&&(!me||me.out)){if(st.bz)bzTop(1.6);else setShot("ff_top",false,{dur:1.6})}
 if(st.kr||st.ff)$('wTheirs').textContent=fleetAns(st);else if(th)$('wTheirs').textContent=st.tb?"":`${shipName(th)} bet ${th.conf}`;
 if(me&&!out)try{inp.focus({preventScroll:true})}catch(e){}tone(523,.1,"triangle",.04);tone(784,.16,"triangle",.04,1,.08)}
function submitAns(e){if(e)e.preventDefault();if(!ST||ST.ph!=="q"||myAns!=null)return;const me=meShip();if(!me)return;const txt=$('inp').value.trim().slice(0,60);if(!txt)return;
 myAns=txt;$('inp').disabled=true;$('fire').disabled=true;$('wMine').textContent=ST.bz?"Locked in · guns run out":`Locked in · ${plural(me.conf,"cannon")} primed`;tone(660,.08,"square",.03);
 MYEL=Math.round(now()-QAT);if(H)hostAns(ME,ST.rd,txt);else if(GR)GR.emit("ans",{rd:ST.rd,txt,el:MYEL}).catch(()=>{})}
$('typ').addEventListener("submit",submitAns);
function fleetAns(st){const L=st.sh.filter(s=>!s.bye&&!(st.ff&&s.out)&&(!st.tbset||st.tbset.includes(s.id)));return`${L.filter(s=>s.a).length} of ${L.length} answered`}
function refresh(st){scoreLine(st);const th=themShip();if(st.kr||st.ff){if(st.ph==="q")$('wTheirs').textContent=fleetAns(st);return}
 if(st.ph==="q"&&th)$('wTheirs').textContent=st.tb?(th.a?`${shipName(th)} has answered`:""):`${shipName(th)} bet ${th.conf}${th.a?" · answered":""}`}
// ---- phase 3: reveal + cinematic volleys
// ---- the director: every volley cuts to a firing shot on the shooter, then to an impact shot on the target; no swinging blends
const FIRE_SHOTS=["f_gun","f_quarter","f_bird","f_side","f_muzzle","f_mast","f_low","f_chase"],HIT_SHOTS=["i_close","i_deck","i_low","i_tele","i_bird","i_wide"],MISS_SHOTS=["i_wide","i_miss","i_bird","i_tele","i_low"];
// no shot again within five cuts, and the impact never repeats the firing shot's kind (low after low, overhead after overhead)
const RECENT=[],kind=k=>k.slice(2);function pickShot(L,not){const ok=k=>!not||kind(k)!==kind(not),c=L.filter(k=>!RECENT.includes(k)&&ok(k)),P=c.length?c:L.filter(ok),k=P[Math.floor(Math.random()*P.length)];RECENT.push(k);if(RECENT.length>5)RECENT.shift();return k}
function direct(s,t,p){const o={f:s.id,t:t.id},cut=(L,ms,own,not)=>{const k=pickShot(L,not);later(()=>setShot(k,true,{...o,own}),Math.max(0,ms));return k};
 if(p.tb){// three broadsides: fire, impact, a wide look, the ball home, the final impact
  cut(FIRE_SHOTS.filter(k=>k!=="f_chase"),p.at-450,s.id);cut(HIT_SHOTS,p.at+1050,t.id);cut(["f_bird","f_side","f_quarter"],p.at+2150,s.id);later(()=>setShot("f_chase",true,{...o,own:s.id}),p.at+4400);cut(HIT_SHOTS,p.at+5900,t.id);return}
 const F=cut(FIRE_SHOTS,p.at-450,s.id);cut(s.ok?HIT_SHOTS:MISS_SHOTS,p.at+(F==="f_chase"?1500:1050),t.id,F)}
function onRev(st){aimClose(1);if(INTRO)INTRO.done=1;enterGame(st);logRound(st);if(st.q&&st.q.t)markSeen(st.q.t);panel("pRev");scoreLine(st);showQ($('rQ'),$('rFlag'),st.q.t);$('rA').textContent=st.q.a;{const me0=meShip();$('rA').parentElement.classList.toggle("big",!!(me0&&!me0.ok))}const R_=$('rRes');R_.innerHTML="";
 if(!st.tb)ftfWord(st);
 if(st.ff){if(st.tb)return ffTbRev(st,R_);ffRows(st,R_);return onRevFF(st)}
 const me=meShip(),rows=st.kr?[...st.sh].filter(s=>!s.bye&&(!st.tbset||st.tbset.includes(s.id))).sort((a,b)=>(b===me)-(a===me)||b.ok-a.ok||(a.ms<0)-(b.ms<0)||a.ms-b.ms):me?[me,rivalOf(me)].filter(Boolean):st.sh;
 for(const s of rows){const d=document.createElement("div");d.className=s.ok?"ok":"no";const a=document.createElement("span"),q=document.createElement("q"),b=document.createElement("em");
  a.append(`${s.id===ME?"You":shipName(s)}: `);q.textContent=s.txt?`“${s.txt}”`:"no answer";a.append(q,s.ok?" ✓":" ✗");
  if(s.ok&&s.slow){b.textContent="right, but slower";d.className="no"}else if(s.ok){b.append(st.tb?`🎯 wins the tie-breaker`:`🎯 ${plural(s.dmg,"hit")}${s.ftf?" · first to fire":""}`);if(s.mult>1){const k=document.createElement("b");k.textContent=` 🔥×${s.mult.toFixed(1)}`;b.append(k)}}else b.textContent="no hits";
  d.append(a,b);R_.append(d)}
 if(st.kr)return onRevKr(st);
 const plan=revPlan(st);for(const p of plan.list){const s=st.sh.find(x=>x.id===p.id),t=s&&rivalOf(s);if(s&&t){direct(s,t,p);later(()=>volley(s,t),p.at)}}
 REVN=0;later(()=>setShot("after",false,{dur:1.3,lin:1}),plan.total-900);
 if(st.rd===1&&NAV.mode==="line")later(()=>{if(NAV.mode==="line")navToOrbit()},turnAt(plan));
 if(st.wait>1500)setShot("est",false,{dur:2.6})}
let REVN=0;
// callouts are a fixed set: OPENING BROADSIDE, BROADSIDE!, INCOMING!, MISFIRE!
function volley(s,t){const mine=s.id===ME,atMe=t.id===ME;
 if(ST.tb&&s.id===ST.tbw){const who=mine?"You":shipName(s),whom=atMe?"you":shipName(t);if(mine)good();
  word("TIE-BREAKER WON!",`${who} ${mine?"fire":"fires"} three full broadsides into ${whom}`,"green",44,2);
  for(let v=0;v<TBV;v++){later(()=>{if(v)word(`BROADSIDE ${v+1} OF ${TBV}`,"","green",40,1.1)},v*2300);for(let k=0;k<10;k++)later(()=>shot(s.id,t.id,k,v===TBV-1&&k===9,10),300+v*2300+k*110)}return}
 const first=REVN++===0,open=first&&ST.rd===1&&NAV.mode==="line";
 // who fired at whom, in words: green when the answer was right, red when it was wrong
 const who=mine?"You":shipName(s),whom=atMe?"you":shipName(t);
 if(s.ok){const n=s.dmg;if(mine)good();
  word(open?"OPENING BROADSIDE!":"BROADSIDE!",`${who} ${mine?"hit":"hits"} ${whom} · ${plural(n,"hit")}`,"green",open?42:n>=10?46:42,1.5);
  const g=s.conf;for(let k=0;k<n;k++){const re=k>=g;later(()=>shot(s.id,t.id,re?k-g:k,k===n-1,n),300+k*120+(re?500:0))}}
 else{const n=s.conf,ms=s.miss;
  if(mine)bad();word("MISFIRE!",`${who} ${mine?"miss":"misses"} ${whom} · wrong answer`,"red",42,1.5);
  const order=shuffle([...Array(n)].map((_,k)=>k<ms));order.forEach((fires,k)=>later(()=>fires?missShot(s.id,t.id,k):dud(s.id,t.id,k),300+k*90));}}
// ---- the kraken: the camera stays with your own ship. Your volley gets a firing shot and a hit on the kraken; other ships'
// volleys are seen from beside you, across the water. Of the wrong answers you see only your own: the misses, then a quick lash.
const F_KR=["f_gun","f_quarter","f_muzzle","f_mast","f_low","f_chase"],K_HIT=["k_face","k_low","k_tele"];
function directKr(s,p,vw){const o={f:s.id,t:"KR",v:vw,sg:Math.random()<.5?-1:1},cut=(L,ms,x,not)=>{const k=pickShot(L,not);later(()=>setShot(k,true,{...o,...x}),Math.max(0,ms));return k};
 if(p.tb){if(s.id===vw){cut(F_KR.filter(k=>k!=="f_chase"),p.at-450,{own:s.id});cut(K_HIT,p.at+1050);cut(["f_quarter","f_mast"],p.at+2150,{own:s.id});later(()=>setShot("f_chase",true,{...o,own:s.id}),p.at+4400);cut(K_HIT,p.at+5900)}
  else{later(()=>setShot("k_xfire",true,o),Math.max(0,p.at-350));cut(K_HIT,p.at+1000);later(()=>setShot("k_xfire",true,{...o,sg:-o.sg}),p.at+2600);cut(K_HIT,p.at+5200)}return}
 if(s.id===vw){const F=cut(F_KR,p.at-450,{own:s.id});cut(K_HIT,p.at+(F==="f_chase"?1400:950),{},F)}
 else{later(()=>setShot("k_xfire",true,o),Math.max(0,p.at-350));cut(K_HIT,p.at+900)}}
function onRevKr(st){const me=meShip(),vw=me?ME:null,plan=revPlan(st);REVN=0;
 // the kraken shows its health from before these hits; each ball that lands takes one off, down to the new value
 if(!KR.dieT){const pre=st.tb?st.kh:Math.min(st.km,st.kh+st.sh.reduce((a,s)=>a+(s.ok?s.dmg:0),0));KR.hp=Math.max(KR.hp<pre?KR.hp:pre,st.kh);KR.floor=st.kdead?0:st.kh;krStage(krLvl(),true)}
 for(const p of plan.list){if(p.wrong){krWrong(st,p,vw);continue}const s=st.sh.find(x=>x.id===p.id);if(!s)continue;directKr(s,p,vw||s.id);later(()=>krVolley(s,p),p.at)}
 const v0=vw||st.sh[0].id;
 if(st.kdead)later(()=>{KR.hp=0;krStage(KLV);krDie();setShot("k_die",true,{v:v0,sg:1});word("THE KRAKEN IS SLAIN!","the whole fleet sails home","green",44,3.2);if(me)good()},plan.total-600-6500+500);
 else later(()=>setShot("k_est",false,{dur:1.3,lin:1,v:v0,sg:1}),plan.total-900)}
function krVolley(s,p){const mine=s.id===ME,who=mine?"You":shipName(s);
 if(p.tb){if(mine)good();word("TIE-BREAKER WON!",`${who} ${mine?"fire":"fires"} three full broadsides into the kraken`,"green",44,2);
  for(let v=0;v<TBV;v++){later(()=>{if(v)word(`BROADSIDE ${v+1} OF ${TBV}`,"","green",40,1.1)},v*2300);for(let k=0;k<10;k++)later(()=>krShot(s.id,k,v===TBV-1&&k===9,10),300+v*2300+k*110)}return}
 const n=s.dmg,g=s.conf;if(mine)good();word("BROADSIDE!",`${who} ${mine?"hit":"hits"} the kraken · ${plural(n,"hit")}`,"green",n>=10?46:42,1.4);
 for(let k=0;k<n;k++){const re=k>=g;later(()=>krShot(s.id,re?k-g:k,k===n-1,n),300+k*90+(re?250:0))}}
function krWrong(st,p,vw){const wr=st.sh.filter(s=>!s.ok&&!s.bye&&(!st.tbset||st.tbset.includes(s.id))),me=vw&&wr.find(s=>s.id===vw);
 later(()=>setShot(me?"k_mine":"k_est",true,{v:vw||wr[0].id,sg:Math.random()<.5?-1:1}),Math.max(0,p.at-200));
 if(me)later(()=>{bad();word("MISFIRE!","you miss the kraken · wrong answer","red",42,1.3);shuffle([...Array(me.conf)].map((_,k)=>k<me.miss)).forEach((f,k)=>later(()=>f?krMiss(me.id,k):dud(me.id,"KR",k),120+k*70))},p.at);
 wr.forEach((s,i)=>later(()=>krSlap(s.id),p.at+(s===me?950:450+i*110)))}
// ---- finale
// with the kraken: it destroys the ships one after another, last place first, each in its own way, and leaves the top gun alone
const KVAR=["side","high","mouth","side","low","low","high","top","side"];
function onOverKr(st){const w=st.sh.find(s=>s.id===st.win),vw=meShip()?ME:(w&&w.id)||st.sh[0].id;FIN={t0:time,st,win:st.win,kr:1,shown:0,lose:null,q:[]};
 if(st.kdead){if(!KR.dieT){KR.hp=0;krStage(KLV,true);krDie();word("THE KRAKEN IS SLAIN!","the whole fleet sails home","green",44,3)}FIN.dead=1;setShot("k_die",false,{v:vw,sg:1});return}
 const losers=st.sh.filter(s=>s.id!==st.win).sort((a,b)=>a.pts-b.pts||b.tms-a.tms),order=shuffle([0,1,2,3,4,5,6,7,8],rng(st.e||1));
 FIN.q=losers.map((s,i)=>({id:s.id,k:order[i%9],at:2.8+i*4.4,done:0}));FIN.end=2.8+losers.length*4.4;
 setShot("k_ring",false,{dur:1.8});roar(1.3);word("THE KRAKEN TAKES ITS DUE",w?`only ${w.id===ME?"you":shipName(w)} will sail home`:"no ship sails home","red",34,2.6)}
function krFin(a){const F=FIN;if(F.dead){if(a>7.5&&!F.shown){F.shown=1;gameOver(F.st)}return}
 for(const q of F.q)if(!q.done&&a>=q.at){q.done=1;const s=F.st.sh.find(x=>x.id===q.id);killScene(q.id,q.k);setShot("k_kill",true,{v:q.id,vr:KVAR[q.k],sg:Math.random()<.5?-1:1});
  word(q.id===ME?"YOU":shipName(s).toUpperCase(),KILLS[q.k][1],"red",40,3.4);if(q.id===ME)bad()}
 if(a>=F.end&&!F.sole&&F.win){F.sole=1;const w=F.st.sh.find(s=>s.id===F.win);krLook(F.win,8);setShot("k_sole",true,{v:F.win});word("SOLE SURVIVOR",F.win===ME?"you alone sail home":`${shipName(w)} alone sails home`,"gold",44,3);if(F.win===ME)good()}
 if(a>=F.end+(F.win?3.6:.8)&&!F.shown){F.shown=1;gameOver(F.st)}}
function onOver(st){aimClose(1);if(INTRO)INTRO.done=1;enterGame(st);$('qp').hidden=true;if(st.kr)return onOverKr(st);if(st.ff)return onOverFF(st);const lose=st.win?st.sh.find(s=>s.id!==st.win):null;FIN={t0:time,st,win:st.win,lose:lose?lose.id:null,fired:0,fall:0,splash:0,shown:0};
 if(lose){FIN.side=-sideToward(lose.id,st.win);V_(lose.id).boost=1}
 setShot("after",false);if(!lose)word("DEAD EVEN","both ships limp home","dim",40,2)}
function gameOverKr(st){const me=st.sh.find(s=>s.id===ME),w=st.sh.find(s=>s.id===st.win),n=st.sh.length,rank=[...st.sh].sort((a,b)=>(b.id===st.win)-(a.id===st.win)||(a.bye||0)-(b.bye||0)||b.pts-a.pts||a.tms-b.tms),pos=me?rank.indexOf(me)+1:0;
 logGame(st,me,null,w);let head;if(st.kdead)head=me&&w===me?"Kraken slain · top gun":"Kraken slain";else if(!w)head="Lost to the deep";else if(me)head=w===me?"Sole survivor":"Taken by the kraken";else head=`${shipName(w)} survives`;
 const tb=st.tbw&&me&&st.tbset&&st.tbset.includes(me.id)?(w===me?" · won the tie-breaker":" · lost the tie-breaker"):"";
 $('oH').textContent=head;$('oS').textContent=me?`You landed ${me.pts} · ${ordN(pos)} of ${n}${st.kdead?" · the fleet killed the kraken":""}${tb}`:rank.map(s=>`${shipName(s)} ${s.pts}`).join(" · ");if(me&&w===me)fanfare();
 const L=$('oList');L.innerHTML="";rank.forEach(s=>{const d=document.createElement("div");d.style.borderLeftColor=colOf(s);const a=document.createElement("span");
  a.textContent=`${shipName(s)}${s.id===ME&&shipName(s)!=="You"?" (you)":""}${s.id===st.win?" ⚓":st.kdead?"":" ☠"}`;const b=document.createElement("em");b.textContent=`${s.pts} pts · ${plural(s.hits,"hit")}`;d.append(a,b);L.append(d)});
 if(me){const tok=me.lg.map(v=>v>0?`+${v}`:`−${-v}`),lines=[tok.slice(0,5).join(" "),tok.slice(5).join(" ")].filter(Boolean);
  const res=st.kdead?`Kraken slain · fleet of ${n} · ${ordN(pos)} with ${me.pts}`:w===me?`Sole survivor of ${n} · ${me.pts}`:`Taken by the kraken · ${ordN(pos)} of ${n} · ${me.pts}`;
  $('share').textContent=`Broadside · Kraken · ${DAYLBL}\n${lines.join("\n")}\n${res}`}
 $('share').hidden=!me;$('oAgain').hidden=!H;$('oAgain').textContent=H&&H.solo?"Play again":"Rematch";show("over")}
function gameOver(st){if(st.kr)return gameOverKr(st);if(st.ff)return gameOverFF(st);const me=st.sh.find(s=>s.id===ME),th=me?st.sh.find(s=>s!==me):null,w=st.sh.find(s=>s.id===st.win);logGame(st,me,th,w);
 let head,sub;if(!w)head="Dead even";else if(me)head=w===me?"Victory · sunk her!":"Sunk";else head=`${shipName(w)} wins`;
 sub=me&&th?`You landed ${me.pts} · took ${th.pts}${st.forfeit&&w===me?" · your rival fled":""}${st.sunk&&w===me?" · sent to the bottom":""}${st.tbw&&me?(w===me?" · won the tie-breaker":" · lost the tie-breaker"):""}`:st.sh.map(s=>`${shipName(s)} ${s.pts}`).join(" · ");if(me&&w===me)fanfare();
 $('oH').textContent=head;$('oS').textContent=sub;const L=$('oList');L.innerHTML="";
 const rank=[...st.sh].sort((a,b)=>(b.id===st.win)-(a.id===st.win)||b.pts-a.pts);
 rank.forEach(s=>{const d=document.createElement("div");d.style.borderLeftColor=colOf(s);const a=document.createElement("span");a.textContent=`${shipName(s)}${s.id===ME&&shipName(s)!=="You"?" (you)":""}${s.id===st.win?" ⚓":w?" ☠":""}`;
  const b=document.createElement("em");b.textContent=`${plural(s.hits,"hit")} · ${plural(s.duds,"misfire")}`;d.append(a,b);L.append(d)});
 if(me){const tok=me.lg.map(v=>v>0?`+${v}`:`−${-v}`),lines=[tok.slice(0,5).join(" "),tok.slice(5).join(" ")].filter(Boolean);
  const daily=H&&H.daily,res=`${!w?"Drew with":w===me?"Sank":"Sunk by"} ${th?shipName(th):""} ${me.pts}–${th?th.pts:0}`;
  let txt=`Broadside · ${DAYLBL}\n${lines.join("\n")}\n${res}`;
  if(daily&&!H.practice){const k=liveStreak()+(dStreak().last===DAYN?0:1);txt=`Broadside #${DAYN} · Daily\n${lines.join("\n")}\n${res}${k>1?` · ${k}-day streak`:""}`;dailyDone(me,th,w,txt);const s=dStreak();$('oS').textContent+=` · ${plural(s.n,"day")} in a row${s.best>s.n?` (best ${s.best})`:""}`}
  else if(daily){const r=dailyRes();$('oS').textContent+=" · practice replay, not counted";if(r&&r.share)txt=r.share}
  $('share').textContent=txt}
 $('share').hidden=!me;$('oAgain').hidden=!H;$('oAgain').textContent=H&&H.solo?(H.daily?"Play again (practice)":"Play again"):"Rematch";
  show("over")}
// three or more ships: every captain has a seat colour, the same on every screen
function colOf(s){if(s&&ST&&ST.sh.length>=3){if(ST.sh.some(x=>x.id===s.id))return PCOL[colIx(s)]}return LABC[s?bandOf(s.id):0]}
// ---------------- lobby chat: short plain-text messages between the crews waiting in a lobby (not kept anywhere)
let CHAT=[],chatLast=0;
function chatReset(){CHAT=[];chatDraw()}
function chatAdd(peer,t){t=String(t||"").replace(/[\u0000-\u001f\u007f]/g," ").trim().slice(0,120);if(!t)return;
 const s=ST&&ST.sh.find(x=>x.id===peer);CHAT.push({nm:s?shipName(s):"A captain",col:s?colOf(s):"#aaa",t,me:peer===ME});if(CHAT.length>40)CHAT.shift();chatDraw();if(peer!==ME)tone(990,.03,"square",.015)}
function chatDraw(){const el=$('chLog');if(!el)return;el.innerHTML="";if(!CHAT.length){const d=document.createElement("div");d.className="chnone";d.textContent="No messages yet. Say ahoy to the crew.";el.append(d);$('gcLog').innerHTML="";return}
 for(const c of CHAT){const d=document.createElement("div"),b=document.createElement("b");b.style.color=c.col;b.textContent=c.nm+(c.me?" (you)":"");d.append(b,c.t);el.append(d)}el.scrollTop=el.scrollHeight;gChatDraw()}
function chatSend(i){const t=i.value.trim();if(!t||!GR)return;if(rt-chatLast<.6)return;chatLast=rt;
 GR.emit("chat",{t:t.slice(0,120)}).then(()=>{},er=>{if(er&&er.code==="not_permitted"){canSend=false;netNote()}});chatAdd(ME,t);i.value=""}
$('chForm').onsubmit=e=>{e.preventDefault();chatSend($('chIn'))};$('gcForm').onsubmit=e=>{e.preventDefault();chatSend($('gcIn'))};
// in a match: the last three lines, small and dim under the question panel; brightens for a moment when a message lands
let gcT=0;function gChatDraw(){const el=$('gcLog');el.innerHTML="";for(const c of CHAT.slice(-3)){const d=document.createElement("div"),b=document.createElement("b");b.style.color=c.col;b.textContent=c.nm;d.append(b,c.t);el.append(d)}
 const g=$('gChat');g.classList.add("new");clearTimeout(gcT);gcT=setTimeout(()=>g.classList.remove("new"),2500)}
function gChatVis(){const on=!!(GR&&!(H&&H.solo));if($('gChat').hidden===on)$('gChat').hidden=!on}
function renderCrew(){const st=ST;if(!st)return;$('cTitle').textContent=`Duel ${String(st.code||"").toUpperCase()}`;
 const md=st.md==="ff"||st.md==="bz"?st.md:st.sh.length>KRMAX?"ff":"kr",big=st.sh.length>=3;$('cSub').textContent=`${st.label||"Mixed"} · ${st.sh.length}/${MAXS} ships${big?md==="ff"?" · free-for-all":md==="bz"?" · blitz":" · the fleet fights the kraken":""}`;
 $('cMode').hidden=!big;$('cModeK').classList.toggle("on",md==="kr");$('cModeF').classList.toggle("on",md==="ff");$('cModeB').classList.toggle("on",md==="bz");$('cModeK').disabled=$('cModeF').disabled=$('cModeB').disabled=!H;$('cModeK').title=st.sh.length>KRMAX?`The kraken takes ${KRMAX} ships at most`:"";if(st.sh.length>KRMAX){$('cModeK').disabled=true;if(H&&st.ph==="lobby"&&md==="kr")later(()=>setMode("ff"),0)}
 const L=$('cList');L.innerHTML="";st.sh.forEach(s=>{const d=document.createElement("div");d.style.borderLeftColor=colOf(s);const a=document.createElement("span");a.textContent=shipName(s)+(s.id===ME&&shipName(s)!=="You"?" (you)":"")+(s.id===HOSTPEER||(H&&s.id===ME)?" · captain":"");const b=document.createElement("em");b.textContent=SHIPT[hullId(s.hull)].name+(s.bot?" · bot":"");d.append(a,b);L.append(d)});
 if(st.sh.length<2){const d=document.createElement("div");d.style.borderLeftColor="#333";const a=document.createElement("span");a.textContent="Waiting for a rival…";a.style.color="#8a7a5c";d.append(a);L.append(d)}
 const inv=!!H&&st.ph==="lobby";$('cShare').hidden=!inv;$('cShareN').hidden=!inv;if(inv&&$('cLink').value!==inviteText())$('cLink').value=inviteText();$('cHost').style.display=H?"flex":"none";$('cStart').disabled=st.sh.length<2;$('cStart').textContent=big?md==="ff"?"Start free-for-all":md==="bz"?"Start blitz":"Fight the kraken":"Start duel";$('cBotP').hidden=st.sh.length>=MAXS;$('cBotP').textContent=st.sh.length>=2?"Add a bot":"Duel a bot";$('cBotM').hidden=!st.sh.some(s=>s.bot);
 if(st.sh.length===2&&H){const d=document.createElement("div");d.style.borderLeftColor="#333";const a=document.createElement("span");a.textContent="A third ship unlocks kraken and free-for-all";a.style.color="#8a7a5c";d.append(a);L.append(d)}}
// ---------------- emotes
const EMO=["Arr!","🎯","😱","☠"];
$('emo').innerHTML="";EMO.forEach((e,k)=>{const b=document.createElement("button");b.type="button";b.textContent=e;b.onclick=()=>{const v=V_(ME);v.emo=e;v.emoT=rt;if(GR&&!(H&&H.solo))GR.emit("emo",{k}).catch(()=>{})};$('emo').append(b)});
// ---------------- big words (real time, unaffected by slow motion)
let WORDS=[];function word(t,sub="",col="gold",size=38,dur=1.2,y=.6){WORDS.push({t,sub,col,size,dur,y,born:0,sc:col==="green"?"#bcd3a6":col==="red"?"#e0ab9c":"#f3e4c0"});if(WORDS.length>3)WORDS.splice(1,1)}
// ---------------- motion: two ships circle each other, broadside to broadside
const P=[],BALLS=[],FLASH=[],DEB=[],FALLS=[];let time=0,rt=0,shake=0,flash=0,hurt=0,nextBolt=8,TS=1,CALM=false;try{CALM=localStorage.getItem("bs-calm")==="1"}catch(e){}
// NAV-BEGIN — ships are steered like real ships (turn rate and acceleration limited, never stopping) toward moving "slots":
// two lanes side by side for the opening broadside, then opposite ends of one circle. Going from lanes to circle, one ship
// sails on and bends gently into the circle while the other wears round in a wide outward U-turn and comes back on the far side.
const ORB_R=32,OM=2*Math.PI/115,LSP=2.2,LZ=14,WMAX=.18,TURN_CLEAR=18500;
// when the last ball of a reveal has landed: shared by the host and every client, so all of them start the turn together
function turnAt(pl){const L=pl.list[pl.list.length-1];return L?L.at+300+L.n*120+1500:pl.total}let orbSp=1,OC=[0,0],NAV;
const sstep=u=>u*u*u*(u*(u*6-15)+10);
const wrapA=a=>Math.atan2(Math.sin(a),Math.cos(a));
// in the Maelstrom the ships are carried round at the whirlpool's own pace (AR.spin times the usual orbit)
const bzSp=()=>ST&&ST.bz&&ST.ph!=="lobby"?1.2*(1+.08*Math.min(5,ST.heat||0)):1;
const omNow=()=>NAV&&NAV.mode==="ring"?OM*.55*(AR&&AR.spin?2.4:1)*bzSp():OM*(AR&&AR.spin||1),wMax=()=>Math.max(WMAX,omNow()*1.5);
const navR=()=>NAV.mode==="ring"?NAV.r:ORB_R;
// each slot wanders a little, on its own slow rhythm: the circle breathes in and out, ships surge ahead and fall back, the lanes drift.
// Driven by the shared phase (not by random numbers), so it plays the same for everyone.
function navWob(i,ph){const s=i*2.39+.7,k=1+(i%3)*.13;return[Math.sin(ph*2.3*k+s)*.8+Math.sin(ph*4.1/k+s*1.7)*.2,Math.sin(ph*2.9/k+s*2.3)*.85+Math.sin(ph*5.2*k+s*.6)*.15]}
function navSlot(i){const n=NAV;if(n.mode==="line"){const q=n.mx*.09,w=navWob(i,q);return{p:[n.mx+w[1]*1.1,(i?-LZ:LZ)+w[0]*.8],a:0,v:LSP,w:0}}
 const ar=n.mode==="ring"?(krOn()?.03:AR&&AR.spin?.04:.07):.11,af=n.mode==="ring"?.06:.1,w=navWob(i,n.ph),R0=navR()*(1+ar*w[0]),f=n.ph+i*2*Math.PI/n.N+af*w[1],om=omNow();
 return{p:[OC[0]+R0*Math.cos(f),OC[1]+R0*Math.sin(f)],a:f+Math.PI/2,v:om*R0,w:om}}
function navInit(mode,mx,N=2,r=KR_R,rt=KR_R){NAV={mode,mx:mx||0,ph:.4,sh:[],N,r,rt};for(let i=0;i<N;i++){const S=navSlot(i);NAV.sh.push({x:S.p[0],z:S.p[1],a:S.a,s:S.v,w:S.w})}}
function navReset(){OC=[0,0];navInit("orbit")}navReset();
function navToOrbit(){const b=NAV.sh[1];OC=[b.x,b.z+ORB_R];NAV.mode="orbit";NAV.ph=Math.PI/2-.3}
function stepNav(dt){const dd=dt*orbSp,n=NAV;if(dd<=0)return;if(n.mode==="line")n.mx+=LSP*dd;else n.ph+=omNow()*dd;if(n.mode==="ring")n.r+=(n.rt-n.r)*Math.min(1,dd*.3);const WM=wMax(),RR=navR();
 n.sh.forEach((sh,i)=>{const S=navSlot(i),o=n.sh[(i+1)%n.sh.length],ex=S.p[0]-sh.x,ez=S.p[1]-sh.z,dx=Math.cos(S.a),dz=Math.sin(S.a),cross=dx*ez-dz*ex;let along=ex*dx+ez*dz;
  let hd=S.a+Math.max(-1.2,Math.min(1.2,Math.atan(cross*.07)));
  if(n.mode!=="line"){const Ri=Math.hypot(S.p[0]-OC[0],S.p[1]-OC[1])||RR,rx=sh.x-OC[0],rz=sh.z-OC[1],r=Math.hypot(rx,rz),th=Math.atan2(rz,rx),hp=th+Math.PI/2+Math.max(-1.1,Math.min(1.1,Math.atan((r-Ri)*.09))),wp=c01(1-(Math.abs(r-Ri)-6)/12);
   hd=hp+wrapA(hd-hp)*(1-wp);along=along*(1-wp)+wrapA(S.a-Math.PI/2-th)*Ri*wp}
  let diff=wrapA(hd-sh.a);
  if(Math.abs(diff)>2.4){const away=-Math.sign(Math.cos(sh.a)*(o.z-sh.z)-Math.sin(sh.a)*(o.x-sh.x))||1;if(Math.sign(diff)!==away)diff-=Math.sign(diff)*2*Math.PI}
  const wd=Math.max(-WM,Math.min(WM,S.w+diff*.45));sh.w+=(wd-sh.w)*Math.min(1,dd/1.4);sh.a+=sh.w*dd;
  const sd=Math.max(.85*S.v,Math.min(1.8*S.v,S.v+along*.12));sh.s+=(sd-sh.s)*Math.min(1,dd/3.5);
  sh.x+=Math.cos(sh.a)*sh.s*dd;sh.z+=Math.sin(sh.a)*sh.s*dd})}
// NAV-END
function shipIds(){return ST&&ST.ph!=="lobby"&&ST.sh.length?ST.sh.map(s=>s.id):["d0","d1"]}
function bandOf(id){if(id==="d1")return 1;if(id==="d0"||!ST)return 0;if(ST.sh.some(s=>s.id===ME))return id===ME?0:1;return Math.max(0,ST.sh.findIndex(s=>s.id===id))%2}
function layout(){const L={},ids=shipIds();
 ids.forEach((id,i)=>{const sh=NAV.sh[i%NAV.sh.length],d=[Math.cos(sh.a),Math.sin(sh.a)],yw=.015*Math.sin(time*.41+i*2.1)+.006*Math.sin(time*.83+i*.7);L[id]={x:sh.x,z:sh.z,yaw:Math.atan2(-d[0],-d[1])+yw,hd:d,tr:sh.w,sp:sh.s}});if(krOn())L.KR={x:OC[0],z:OC[1],yaw:0,hd:[1,0],tr:0,sp:0};if(CS)csLay(L);for(const id in PULL)if(L[id]){const q=PULL[id];L[id]={x:q.x,z:q.z,yaw:Math.atan2(-q.hd[0],-q.hd[1]),hd:q.hd,tr:0,sp:q.sp,cs:1}}return L}
let LAY={};
function shipB(id){const p=LAY[id];return p?M.ch(M.T(p.x,0,p.z),M.Ry(p.yaw)):null}
function shipM(id){const p=LAY[id],v=V_(id);if(!p)return null;
 const m=M.ch(M.T(p.x,-v.sink-v.settle+(v.wy||0),p.z),M.Ry(p.yaw),M.Rz(-v.heel*R+(v.wr||0)),M.Rx(v.pitch*R+(v.wp||0)),v.crush?M.S(v.crush,1+(1-v.crush)*.25,1):M.id(),M.T(0,-(SHIPT[v.t]||WS).info.WL,0));return v.kM?M.mul(v.kM,m):m}
// ride the swell: heave, pitch and roll from the wave field under bow, stern and both sides, lagged for the hull's inertia
function rideWaves(id,dt){const p=LAY[id],v=V_(id);if(!p)return;const h=p.hd,sb=[-h[1],h[0]],W=(a,b)=>waveH(p.x+h[0]*a+sb[0]*b,p.z+h[1]*a+sb[1]*b,time);
 const hy=(W(0,0)*2+W(8,0)+W(-8,0))/4,hp=Math.atan((W(11,0)-W(-13,0))/24)*.8,hs=W(0,4)-W(0,-4),hr=Math.atan(hs/8)*.8;
 if(dt>0){const ds=v.lx==null?0:Math.hypot(p.x-v.lx,p.z-v.lz),th=Math.atan2(h[1],h[0]);if(ds/dt<60){v.vs=lerp(v.vs||0,ds/dt,Math.min(1,dt*1.5));if(v.lth!=null&&ds>1e-3){let d=th-v.lth;d-=Math.round(d/6.2832)*6.2832;v.kc=lerp(v.kc||0,clamp(d/ds,-.08,.08),Math.min(1,dt*1.5))}}v.lx=p.x;v.lz=p.z;v.lth=th}
 const k=v.wy===undefined?1:Math.min(1,dt*2.2);v.wy=lerp(v.wy||0,hy,k);v.wp=lerp(v.wp||0,hp,k);v.wr=lerp(v.wr||0,hr,k)}
const toLocal=(id,p)=>{const m=shipM(id);return m?M.ap(M.inv(m),p):p};
function sideToward(id,other){const p=LAY[id],q=LAY[other];if(!p||!q)return 1;const m=shipB(id);return V.dot(M.dir(m,[1,0,0]),[q.x-p.x,0,q.z-p.z])>0?1:-1}
function portPos(id,side,k){const m=shipM(id);if(!m)return null;const S=sw(id),I=S.info,HX=S.HX,N=S.PORTS.length,z=S.PORTS[((k%N)+N)%N];return{pos:M.ap(m,[side*(HX(z,I.PY)+.45),I.PY,z]),m,z}}
// ---------------- cannon fire, hits, misses, duds
function muzzle(p,from,vol=1,dir=[0,1,0]){FLASH.push({p,until:time+.16});
 for(let i=0;i<12;i++){const sp=2+Math.random()*8;P.push({p:[...p],v:[dir[0]*sp+(Math.random()-.5)*1.6,.3+Math.random()*1.3,dir[2]*sp+(Math.random()-.5)*1.6],life:2.6+Math.random()*2.2,max:4.8,col:[200,192,182],sz:.45+Math.random()*.35,grow:1.05,g:-.12,kind:"smoke",drag:2.4,sd:Math.random()})}
 for(let i=0;i<8;i++){const sp=8+Math.random()*10;P.push({p:[...p],v:[dir[0]*sp+(Math.random()-.5)*2,(Math.random()-.3)*2,dir[2]*sp+(Math.random()-.5)*2],life:.12+Math.random()*.1,max:.22,col:[255,200,90],sz:.55,grow:2,g:0,kind:"fire"})}
 for(let i=0;i<6;i++)P.push({p:[...p],v:[dir[0]*6+(Math.random()-.5)*5,Math.random()*3,dir[2]*6+(Math.random()-.5)*5],life:.35,max:.35,col:[255,210,110],sz:.25,grow:0,g:3,kind:"spark"});
 if(GFX.hi)for(let i=0;i<2;i++)P.push({p:[p[0]+dir[0]*(2+i*3),p[1]+.4,p[2]+dir[2]*(2+i*3)],v:[dir[0]*(1+Math.random()*1.5),.25+Math.random()*.35,dir[2]*(1+Math.random()*1.5)],life:9+Math.random()*5,max:14,col:[176,170,162],sz:1.4,grow:.6,cap:6.5,g:-.02,kind:"smoke",drag:.5,sd:Math.random(),bank:1});
 const v=V_(from);v.hv-=.7;boom((from===ME?.8:.5)*vol);if(from===ME)shake=Math.max(shake,2.5);flash=Math.max(flash,.04)}
function shot(from,to,k,last,n,o){const side=sideToward(from,to),pr=portPos(from,side,k);if(!pr)return;
 const T=sw(to),TI=T.info,mt=shipM(to),hs=sideToward(to,from),hz=TI.ZB+3+Math.random()*(TI.ZS-TI.ZB-6),high=Math.random()<.18,hy=TI.WL+.5+Math.random()*(TI.DECK-TI.WL+.3),
  ry=T.YS(hz)-.45-Math.random()*.4,bl=high?[hs*T.hx(hz,ry),ry,hz]:[hs*T.hx(hz,hy),hy,hz],hit=M.ap(mt,bl);
 const d=Math.hypot(hit[0]-pr.pos[0],hit[2]-pr.pos[2]);muzzle(pr.pos,from,n>7?.55:.75,M.dir(pr.m,[side,0,0]));if(o&&o.bz)bzFlash(pr.pos,M.dir(pr.m,[side,0,0]));
 BALLS.push({a:pr.pos,b:hit,bl,t:0,dur:.3+d/100,h:.4+d*.01,last,to,from,n,high,...o})}
function missShot(from,to,k,intro,o){const side=sideToward(from,to),pr=portPos(from,side,k);if(!pr)return;const mt=shipB(to),hs=sideToward(to,from),r=Math.random();
 const short=r<.6,lp=short?[hs*(sw(to).HX(0,2.5)+12+Math.random()*5),0,-12+Math.random()*24]:r<.8?[hs*(1+Math.random()*6),0,19+Math.random()*6]:[hs*(1+Math.random()*6),0,-(28+Math.random()*5)];
 const b=M.ap(mt,lp);b[1]=waveH(b[0],b[2],time);const d=Math.hypot(b[0]-pr.pos[0],b[2]-pr.pos[2]);muzzle(pr.pos,from,intro?.6:.7,M.dir(pr.m,[side,0,0]));
 BALLS.push({a:pr.pos,b,t:0,dur:.3+d/100,h:short?.25+d*.004:.5+d*.012,to,from,miss:1,skip:short?2:0,...o})}
function fizz(){noise(.22,.07,3200);tone(900,.18,"square",.012,.3);tone(140,.12,"triangle",.03,.6,.05)}
function dud(from,to,k){const side=sideToward(from,to),pr=portPos(from,side,k);if(!pr)return;const p=pr.pos;
 for(let i=0;i<5;i++)P.push({p:[...p],v:[(Math.random()-.5)*2.5,Math.random()*2.5,(Math.random()-.5)*2.5],life:.35,max:.35,col:[255,220,120],sz:.18,grow:0,g:4,kind:"spark"});
 for(let i=0;i<4;i++)P.push({p:[...p],v:[(Math.random()-.5)*.6,.5+Math.random()*.6,(Math.random()-.5)*.6],life:1.8,max:1.8,col:[120,118,115],sz:.35,grow:.5,g:-.1,kind:"smoke"});
 if(Math.random()<.4){const S=sw(from),out=M.ap(pr.m,[side*(S.HX(pr.z,S.info.PY)+1.6+Math.random()),S.info.WL-.2,pr.z+(Math.random()-.5)]);out[1]=waveH(out[0],out[2],time);BALLS.push({a:p,b:out,t:0,dur:.5,h:.4,to:null,from,plop:1})}
 fizz()}
// splash: a crown of droplets thrown up and out in a ring, a fine inner spout, and a spreading ring of foam on the swell
const RG=[];function ring(p,s){RG.push({x:p[0],z:p[2],t0:time,s});if(RG.length>8)RG.shift()}
function splash(p,n=10,big=1){const y=waveH(p[0],p[2],time);ring(p,Math.min(1.6,.45+big*.45));
 for(let i=0;i<n;i++)P.push({p:[p[0]+(Math.random()-.5)*.6*big,y,p[2]+(Math.random()-.5)*.6*big],v:[(Math.random()-.5)*1.6*big,2+Math.random()*3.5*big,(Math.random()-.5)*1.6*big],life:1.1,max:1.1,col:[205,218,220],sz:.16+Math.random()*.1,grow:.15,g:8,kind:"spray"});
 const nc=Math.round(n*1.4);for(let i=0;i<nc;i++){const a=i/nc*6.283+Math.random()*.2,r=.5*big,o=(1.6+Math.random()*1.4)*big;P.push({p:[p[0]+Math.cos(a)*r,y+.1,p[2]+Math.sin(a)*r],v:[Math.cos(a)*o,(2.2+Math.random()*2.2)*Math.sqrt(big),Math.sin(a)*o],life:.9,max:.9,col:[215,225,228],sz:.1+Math.random()*.08,grow:.05,g:9,kind:"spray"})}
 for(let i=0;i<Math.ceil(n/2);i++){const a=Math.random()*6.28,r=.3+Math.random()*1.1*big,o=.4+Math.random()*.8*big;P.push({p:[p[0]+Math.cos(a)*r,0,p[2]+Math.sin(a)*r],v:[Math.cos(a)*o,0,Math.sin(a)*o],life:4.5,max:4.5,col:[210,220,220],sz:.45+Math.random()*.3*big,grow:.3,g:0,kind:"foam",sd:Math.random()})}}
function column(p){splash(p,30,2.2);
 for(let i=0;i<16;i++)P.push({p:[p[0]+(Math.random()-.5)*.9,p[1],p[2]+(Math.random()-.5)*.9],v:[(Math.random()-.5)*1.3,6+Math.random()*7,(Math.random()-.5)*1.3],life:1.9,max:1.9,col:[215,225,228],sz:.5+Math.random()*.4,grow:.5,g:9,kind:"spray"});
 for(let i=0;i<5;i++)P.push({p:[p[0],p[1]+1+Math.random()*3,p[2]],v:[(Math.random()-.5)*1.5,1.2+Math.random()*2,(Math.random()-.5)*1.5],life:2.8,max:2.8,col:[190,200,205],sz:.9,grow:1.3,g:-.05,kind:"mist",drag:1});
 P.push({p:[p[0],0,p[2]],v:[0,0,0],life:5,max:5,col:[210,220,220],sz:1,grow:1.4,g:0,kind:"foam",sd:.3});splashS(.9)}
function addDebris(p,dir,n,burn){for(let i=0;i<n;i++){if(DEB.length>170){const j=DEB.findIndex(d=>d.st===1);DEB.splice(j>=0?j:0,1)}const r=Math.random(),k=r<.38?0:r<.7?1:r<.8?2:r<.86?3:r<.92?5:r<.97?6:4,sp=3+Math.random()*7;
 DEB.push({k,p:[...p],v:[dir[0]*sp+(Math.random()-.5)*4,2.5+Math.random()*6,dir[2]*sp+(Math.random()-.5)*4],r:[Math.random()*6,Math.random()*6,Math.random()*6],w:[(Math.random()-.5)*14,(Math.random()-.5)*14,(Math.random()-.5)*14],st:0,life:25+Math.random()*25,sink:0,ph:Math.random()*6,burn:burn&&Math.random()<.35})}}
function impact(b){const p=b.b;if(b.plop){splash(p,8,.6);splashS(.35);return}if(b.bc&&LAY[b.to]){const v=V_(b.to);if(v.bsh>0)v.bsh--}if(b.gla)return ffGlance(b);if(b.pop)FLOATS.push({id:b.to,txt:b.pop,col:b.hx||"#fff",t:rt});if(b.popN){const f=FLOATS.find(f=>f.id===b.to&&f.n&&rt-f.t<1.1);if(f){f.n+=b.popN;f.txt=`−${f.n}`;f.t=Math.max(f.t,rt-.35);f.bump=rt}else FLOATS.push({id:b.to,n:b.popN,txt:`−${b.popN}`,col:"#ffd8b0",t:rt,bump:rt})}if(b.miss){if(b.skip){splash(p,12,1);splashS(.45);const fd=V.nz([b.b[0]-b.a[0],0,b.b[2]-b.a[2]]),L=b.skip*(2+Math.random()*1.5),nb=[p[0]+fd[0]*L,0,p[2]+fd[2]*L];nb[1]=waveH(nb[0],nb[2],time);
   BALLS.push({a:[...p],b:nb,t:0,dur:.14+L/45,h:.2+L*.07,to:b.to,from:b.from,miss:1,skip:b.skip-1,sk:1})}else if(b.sk){splash(p,16,1.2);splashS(.5)}else column(p);return}if(b.to==="KR")return krImpact(b);if(!LAY[b.to])return;const v=V_(b.to);
 const out=V.nz([p[0]-LAY[b.to].x,0,p[2]-LAY[b.to].z]),inb=V.sc(out,-1),fd=V.nz([b.b[0]-b.a[0],0,b.b[2]-b.a[2]]);
 for(let i=0;i<16;i++)P.push({p:[...p],v:[fd[0]*(2+Math.random()*7)+(Math.random()-.5)*5,1+Math.random()*5,fd[2]*(2+Math.random()*7)+(Math.random()-.5)*5],life:1.2,max:1.2,col:[150,110,70],sz:.14,grow:0,g:9.8,kind:"bit"});
 for(let i=0;i<8;i++)P.push({p:[...p],v:[(Math.random()-.5)*4,Math.random()*3,(Math.random()-.5)*4],life:.4,max:.4,col:[255,170,60],sz:.3,grow:0,g:0,kind:"spark"});
 for(let i=0;i<6;i++)P.push({p:[...p],v:[out[0]*1.5+(Math.random()-.5),.8+Math.random(),out[2]*1.5+(Math.random()-.5)],life:2.8,max:2.8,col:[95,85,76],sz:.5,grow:1.2,g:-.1,kind:"smoke",sd:Math.random()});
 P.push({p:[...p],v:[0,0,0],life:.22,max:.22,col:[255,200,120],sz:1.2,grow:14,g:0,kind:"shock"});
 for(let i=0;i<10;i++)P.push({p:[...p],v:[fd[0]*(3+Math.random()*6)+(Math.random()-.5)*6,1+Math.random()*5,fd[2]*(3+Math.random()*6)+(Math.random()-.5)*6],life:.6+Math.random()*.6,max:1.2,col:[255,170,70],sz:.1,grow:0,g:6,kind:"spark"});
 for(let i=0;i<4;i++)P.push({p:[...p],v:[fd[0]*3+(Math.random()-.5)*2,1+Math.random()*2,fd[2]*3+(Math.random()-.5)*2],life:.3,max:.3,col:[255,190,90],sz:.6,grow:2.5,g:0,kind:"fire"});
 FLASH.push({p,until:time+.12});crunch(0,b.n>8?.6:1);if(b.bz)bzBoom(p,fd,b);v.hv+=(Math.random()<.5?-1:1)*1.6;
 if(b.rp){addDebris(p,inb,1,0);if(b.last&&b.n>=8&&!CALM)TS=.3;if(b.last&&b.to===ME)hitFeel(b.n);return}
 if(b.fin){addDebris(p,Math.random()<.5?out:inb,3,1);return}
 addDebris(p,Math.random()<.6?inb:out,b.high?2:4+Math.floor(Math.random()*3),v.lvl>=4);
 if(!b.high){const lp=toLocal(b.to,p);v.scars.push({p:lp,s:lp[0]>0?1:-1,r:.22+Math.random()*.2+(b.n>8?.06:0),seed:Math.floor(Math.random()*1e6)});if(v.scars.length>90)v.scars.shift();v.scarDirty=1}
 else for(let i=0;i<5;i++)P.push({p:[...p],v:[(Math.random()-.5)*2,-.5-Math.random(),(Math.random()-.5)*2],life:2.5,max:2.5,col:[200,190,160],sz:.2,grow:0,g:2.5,kind:"bit"});
 v.hp=Math.max(v.fl||0,v.hp-1);if(b.to===ME&&!b.last)shake=Math.max(shake,1+b.n*.1);
 if(b.last&&b.n>=8&&!CALM&&!b.ov)TS=.3;
 if(!b.last)return;
 if(b.to===ME)hitFeel(b.n)}
// being hit: the more guns hit, the firmer the jolt; a faint red edge, gone in under half a second, never over the question
function hitFeel(n){n=Math.min(13,n);if(!CALM){shake=Math.max(shake,2+n*.55);try{if(navigator.vibrate)navigator.vibrate(Math.round(25+n*9))}catch(e){}}hurt=Math.max(hurt,.12+n*.03)}
function shipNameId(id){const s=ST&&ST.sh.find(x=>x.id===id);return s?shipName(s):"A ship"}
// ---------------- damage model: ten states by hull, applied per ship
const lvlOf=hp=>Math.max(0,Math.min(9,Math.floor((1-hp/(ST&&ST.ff&&ST.fh||HP))*10+1e-6)));
function applyLevel(id,lvl,instant){const v=V_(id),up=lvl>v.lvl;v.lvl=lvl;
 const S=(SHIPT[v.t]||WS);for(let i=0;i<S.SEC.length;i++)if(v.alive[i]&&S.FALL[i]<=lvl){if(instant||!LAY[id])killSec(v,i);else startFall(id,i)}
 }
function killSec(v,i){const S=(SHIPT[v.t]||WS).SEC;for(let j=i;j<S.length;j++)if(S[j].m===S[i].m&&S[j].k>=S[i].k)v.alive[j]=0;v.built=-1}
function startFall(id,i){const v=V_(id),S=(SHIPT[v.t]||WS).SEC,secs=[];for(let j=i;j<S.length;j++)if(S[j].m===S[i].m&&S[j].k>=S[i].k&&v.alive[j])secs.push(j);if(!secs.length)return;
 const m=shipM(id),piv=S[i].pivot,p=LAY[id],other=Object.keys(LAY).find(k=>k!==id),away=other?-sideToward(id,other):1,tip=Math.random()<.75?away:-away;
 FALLS.push({id,ht:v.t,hw:v.w,secs,sail:secs.map(j=>v.sail[j]),piv,pos:M.ap(m,piv),yaw:p.yaw,heel:v.heel,tip,tilt:(Math.random()-.5)*.5,ang:.02,w:.25,vel:[0,0,0],ph:0,t:0,top:S[secs[secs.length-1]].y1});
 for(const j of secs){v.alive[j]=0;v.sail[j]=null}v.built=-1;crack();shake=Math.max(shake,id===ME?6:2);
 const tp=M.ap(m,[0,S[i].y1-1,piv[2]]);for(let k=0;k<14;k++)P.push({p:[...tp],v:[(Math.random()-.5)*5,Math.random()*3,(Math.random()-.5)*5],life:1.2,max:1.2,col:[150,110,70],sz:.16,grow:0,g:9.8,kind:"bit"})}
function fallM(f){return M.ch(M.T(...f.pos),M.Ry(f.yaw),M.Rz(-f.heel*R-f.tip*f.ang),M.Rx(f.tilt*f.ang),M.T(-f.piv[0],-f.piv[1],-f.piv[2]))}
function stepFalls(dt){for(let i=FALLS.length;i--;){const f=FALLS[i];f.t+=dt;
 if(f.ph===0){f.w+=2.4*Math.sin(f.ang+.15)*dt;f.ang+=f.w*dt;if(f.ang>.9){f.ph=1;const lever=(f.top-f.piv[1])*.25,dir=M.dir(M.Ry(f.yaw),[f.tip,0,0]);f.vel=[dir[0]*f.w*lever,-1.5,dir[2]*f.w*lever]}}
 else if(f.ph===1){f.vel[1]-=9*dt;for(let k=0;k<3;k++)f.pos[k]+=f.vel[k]*dt;f.ang=Math.min(1.55,f.ang+f.w*dt);const top=M.ap(fallM(f),[0,f.top,f.piv[2]]);
  if(top[1]<.4||f.pos[1]<.2){f.ph=2;column([top[0],0,top[2]]);column(V.lp(top,f.pos,.5));splashS(1.4);shake=Math.max(shake,2)}}
 else{f.ang+=(1.53-f.ang)*dt*1.5;f.pos[1]+=(-.25-f.pos[1])*dt*1.2;f.vel[0]*=.99;f.vel[2]*=.99;f.pos[0]+=f.vel[0]*dt*.2;f.pos[2]+=f.vel[2]*dt*.2;if(f.t>40){f.pos[1]-=dt*.3;if(f.t>55)FALLS.splice(i,1)}}}}
// damage rebuilds of sails and rigging are spread out, at most one ship per frame, so a volley hitting many ships at once doesn't stall a frame
let BLDT=-1,FRN=0;function buildShip(id){const v=V_(id);if(!RD||v.built===v.lvl)return;if(v.built!==undefined&&v.line&&BLDT===FRN)return;BLDT=FRN;
 const S=(SHIPT[v.t]||WS);for(let i=0;i<S.SEC.length;i++){if(!v.alive[i])continue;const m=S.sails(i,v.lvl,v.seed+i);if(v.sail[i])RD.update(v.sail[i],m);else v.sail[i]=RD.upload(m,true)}
 const L=S.lines(v.lvl,v.alive,v.seed);if(v.line)RD.update(v.line,L);else v.line=RD.upload(L,true);v.built=v.lvl}
function buildScars(id){const v=V_(id);if(!RD||!v.scarDirty)return;v.scarDirty=0;const m=new W3.Mesh(),hole=[.02,.015,.01],scorch=[.1,.06,.035],wood=[.72,.56,.36];
 for(const sc of v.scars){const r=rng(sc.seed),[x,y,z]=sc.p,s=sc.s,n=[s,0,0],x0=s*(Math.abs(x)+.05),pts=[],sp=[];
  for(let k=0;k<10;k++){const a=k/10*6.283,rr=sc.r*(.55+.6*r());pts.push([x0+s*.012,y+Math.sin(a)*rr*.85,z+Math.cos(a)*rr]);const rs=sc.r*(1.5+.9*r());sp.push([x0,y+Math.sin(a)*rs*.8,z+Math.cos(a)*rs])}
  for(let k=0;k<10;k++)m.tri([x0,y,z],sp[k],sp[(k+1)%10],scorch,0,n,n,n);
  for(let k=0;k<10;k++)m.tri([x0+s*.012,y,z],pts[k],pts[(k+1)%10],hole,0,n,n,n);
  for(let k=0;k<5;k++){const a=r()*6.283,rr=sc.r*(.8+.3*r()),b0=[x0+s*.02,y+Math.sin(a)*rr*.8,z+Math.cos(a)*rr],l=.25+r()*.35,tip=[x0+s*(.12+r()*.25),y+Math.sin(a)*(rr+l)*.8,z+Math.cos(a)*(rr+l)];
   m.tri(b0,tip,[b0[0],b0[1]+.05,b0[2]+.05],wood,0,n,n,n)}}
 if(v.scarB)RD.update(v.scarB,m);else v.scarB=RD.upload(m,true)}
// ---------------- plank + pirate (finale)
const PZ=-3.4,PX0=HX(PZ,WS.YS(PZ)),PY=WS.YS(PZ)+.12;
const FIG=RD?{plank:RD.upload(mkM(m=>{m.box(3.9,.12,.7,[.62,.45,.28]);for(const x of[-1.6,-.6,.4,1.4])m.bx(x,.061,0,.03,.01,.7,[.3,.2,.12])})),
 coat:RD.upload(mkM(m=>{m.bx(0,1.12,0,.32,.64,.5,[.62,.58,.52]);for(const z of[-.32,.32])m.bx(0,1.1,z,.15,.58,.14,[.62,.58,.52])})),
 head:RD.upload(mkM(m=>{m.bx(0,1.6,0,.3,.32,.3,[.78,.58,.44]);m.bx(.155,1.64,.07,.02,.08,.1,[.05,.04,.04]);m.bx(0,1.79,0,.52,.05,.6,[.07,.06,.06]);m.bx(0,1.9,0,.3,.2,.34,[.07,.06,.06]);for(const z of[-.32,.32])m.bx(0,.82,z,.16,.1,.16,[.12,.1,.09])})),
 leg:RD.upload(mkM(m=>{m.bx(0,-.4,0,.18,.8,.18,[.2,.16,.13]);m.bx(.05,-.78,0,.28,.08,.2,[.06,.05,.05])}))}:null;
function finState(){if(!FIN||!FIN.lose)return null;const a=time-FIN.t0,s=FIN.side||1;
 const ext=c01((a-2.1)/.7),walk=c01((a-2.9)/3.2),fallT=a-6.9;let X=PX0-.4+walk*3.1,Y=PY,tip=0,sway=0,sw=walk>0&&walk<1?Math.sin(walk*3.2*Math.PI*2.4):0;
 if(walk>=1&&fallT<0)sway=Math.sin(a*7)*.12*c01((a-6.1)/.3);
 if(fallT>=0){X+=fallT*1.1;Y=PY-4.9*fallT*fallT;tip=Math.min(1.5,fallT*2.6);sw=.6}
 return{a,s,ext,show:a>2.6&&Y>I.WL-1.2,X,Y,tip,sway,sw,fallT}}
const PLANK=false; // the plank walk is kept but switched off
function drawFinale(){if(!PLANK)return;const f=finState();if(!f||!FIG)return;const m=shipM(FIN.lose),v=V_(FIN.lose);if(!m||(v.sinkT&&time-v.sinkT>9))return;const s=f.s;
 if(f.ext>0)RD.draw(FIG.plank,M.ch(m,M.T(s*(PX0-.55+1.95*f.ext),PY-.06,PZ)));
 if(!f.show)return;const Fm=M.ch(m,M.T(s*f.X,f.Y,PZ),M.Ry(s>0?0:Math.PI),M.Rz(-f.tip+f.sway),M.S(1.65,1.65,1.65));
 RD.tint(COAT[bandOf(FIN.lose)]);RD.draw(FIG.coat,Fm);RD.tint(null);RD.draw(FIG.head,Fm);
 for(const z of[-.13,.13])RD.draw(FIG.leg,M.ch(Fm,M.T(0,.8,z),M.Rz((z>0?1:-1)*f.sw*.5)))}
function finUpdate(){if(!FIN)return;const a=time-FIN.t0;orbSp=Math.max(0,1-a/4);if(FIN.kr)return krFin(a);if(FIN.ff)return ffFin(a);
 if(!FIN.lose){if(a>2.4&&!FIN.shown){FIN.shown=1;gameOver(FIN.st)}return}
 if(!PLANK){finSink(a);return}
 if(!FIN.fired&&a>.3){FIN.fired=1;for(let k=0;k<6;k++)later(()=>{if(!FIN)return;const sd=sideToward(FIN.win,FIN.lose),pr=portPos(FIN.win,sd,k);if(!pr)return;const mt=shipM(FIN.lose),hz=-8+Math.random()*14,hit=M.ap(mt,[sideToward(FIN.lose,FIN.win)*HX(hz,3.8),3.8+Math.random(),hz]);muzzle(pr.pos,FIN.win,.6,M.dir(pr.m,[sd,0,0]));BALLS.push({a:pr.pos,b:hit,t:0,dur:1.2,h:2,to:FIN.lose,from:FIN.win,fin:1})},k*140)}
 if(a>1.9&&SHOT.k!=="fin")setShot("fin",false,{dur:1.3});
 const f=finState();
 if(f&&f.fallT>=0&&!FIN.fall){FIN.fall=1;tone(620,.9,"triangle",.05,.3)}
 if(f&&f.fallT>=0&&!f.show&&!FIN.splash){FIN.splash=1;const m=shipM(FIN.lose);if(m){const p=M.ap(m,[f.s*f.X,I.WL,PZ]);splash([p[0],0,p[2]],30,1.4);splashS(1.2)}}
 const v=V_(FIN.lose);if(a>7.4&&!v.sinkT){v.sinkT=time;noise(3,.35,250,.2);tone(60,2.5,"sawtooth",.05,.4,.2)}
 if(a>11.6&&!FIN.shown){FIN.shown=1;gameOver(FIN.st)}}
// the closing broadside: all ten guns, then she settles and goes down
function finSink(a){if(!FIN.fired&&a>.4){FIN.fired=1;for(let k=0;k<10;k++)later(()=>{if(!FIN)return;const sd=sideToward(FIN.win,FIN.lose),pr=portPos(FIN.win,sd,k);if(!pr)return;const mt=shipM(FIN.lose),LI=sw(FIN.lose).info,hz=LI.ZB+4+k*(LI.ZS-LI.ZB-8)/9+Math.random(),hy=LI.WL+.9+Math.random()*1.4,bl=[sideToward(FIN.lose,FIN.win)*sw(FIN.lose).hx(hz,hy),hy,hz],hit=M.ap(mt,bl);
  muzzle(pr.pos,FIN.win,.6,M.dir(pr.m,[sd,0,0]));const d=Math.hypot(hit[0]-pr.pos[0],hit[2]-pr.pos[2]);BALLS.push({a:pr.pos,b:hit,bl,t:0,dur:.3+d/100,h:.4+d*.01,to:FIN.lose,from:FIN.win,fin:1,n:10})},k*120)}
 if(a>1.2&&SHOT.k!=="sink")setShot("sink",false,{dur:2});
 const v=V_(FIN.lose);if(a>2.9&&!v.sinkT){if(FIN.sk==null)FIN.sk=sinkPick(FIN.lose,FIN.st.rd||0);sinkScene(FIN.lose,FIN.sk);word("SUNK!",`${FIN.lose===ME?"you":shipName(FIN.st.sh.find(s=>s.id===FIN.lose)||{})} ${SINKS[FIN.sk][1]}`,"red",36,2.8,.24)}
 if(a>9.6&&!FIN.shown){FIN.shown=1;gameOver(FIN.st)}}
// ---------------- cinematic camera: named shots joined by arcing blends (or a dip to black onto the deck)
let SHOT={k:"demo",t0:0},BL=null,CAM=null,LB=0,FADE=null;const LBH=21;// cutscene letterbox: close to 2.35:1
function setShot(k,mode,o={}){if(mode==="fade"&&CAM){FADE={t0:rt};const go=()=>{BL=null;SHOT={k,t0:time,...o}};later(go,260);return}
 if(!mode&&CAM)BL={from:{eye:[...CAM.eye],tgt:[...CAM.tgt],fov:CAM.fov},t0:rt,dur:o.dur||2.4,lin:o.lin,own:o.keep&&SHOT?SHOT.own:null};else BL=null;SHOT={k,t0:time,...o}}
const wpos=(id,y=0)=>{const p=LAY[id];return p?[p.x,y,p.z]:[0,y,0]};
const loc=(id,q)=>{const b=shipB(id);return b?M.ap(b,q):q};
function sceneC(){if(krOn()||ffOn())return[OC[0],0,OC[1]];const ids=shipIds(),a=wpos(ids[0]),b=wpos(ids[1]);return V.lp(a,b,.5)}
// shooter/target geometry for the director's shots: d points from shooter to target, n is d turned a quarter to the left
const wet=e=>{e[1]=Math.max(e[1],waveH(e[0],e[2],time)+1.7);return e};
function dg(){const f=SHOT.f,t=SHOT.t,pf=wpos(f),pt=wpos(t,t==="KR"?9:0),d=V.nz(V.sub(pt,pf)),sep=Math.hypot(pt[0]-pf[0],pt[2]-pf[2]);
 return{f,t,pf,pt,d,n:[-d[2],0,d[0]],sep,C:V.lp(pf,pt,.5),sf:sideToward(f,t),st:sideToward(t,f)}}
function camFor(){const a=time-SHOT.t0,ids=shipIds(),A=ids[0],B=ids[1],me=ST&&ST.sh.some(s=>s.id===ME)?ME:A,kr=krOn(),them=kr?"KR":ffOn()?ffThem(me):me===A?B:A,C=sceneC(),sep=kr?KR_R:ffOn()?navR():Math.hypot(wpos(A)[0]-wpos(B)[0],wpos(A)[2]-wpos(B)[2]);
 // kraken shots are framed from one ship (v, your own unless it is a cutscene) toward the monster: d points at it, n is across
 const kv=()=>{const v=SHOT.v&&LAY[SHOT.v]?SHOT.v:me,pv=wpos(v),K=KP(),d=V.nz([K[0]-pv[0],0,K[2]-pv[2]]),sg=SHOT.sg||1;return{v,pv,K,d,n:[-d[2]*sg,0,d[0]*sg]}};
 const at=(p,d,a2,n,b,y)=>[p[0]+d[0]*a2+n[0]*b,y,p[2]+d[2]*a2+n[2]*b];
 if(SHOT.k==="ff_top"||SHOT.k==="ff_ring"||SHOT.k==="ff_push")return ffCam(SHOT.k,a);
 if(SHOT.k.startsWith("v_"))return ffPov(SHOT.k,a);
 if(SHOT.k==="cs"){const c=CS&&CS.cam(time-CS.t0);if(c)return c}
 switch(SHOT.k){
  case"k_est":{const g=kv();return{eye:at(g.pv,g.d,-34-a*.4,g.n,17,19),tgt:V.add(g.K,[0,9,0]),fov:54}}
  case"k_face":{const g=kv();return{eye:at(g.K,g.d,-50+a*.9,g.n,14,12),tgt:V.add(g.K,[0,8,0]),fov:50}}
  case"k_low":{const g=kv();return{eye:wet(at(g.pv,g.d,11+a*.5,g.n,7,1.6)),tgt:V.add(g.K,[0,17,0]),fov:56}}
  case"k_tele":{const g=kv();return{eye:at(g.pv,g.d,-20,g.n,9,10),tgt:V.add(g.K,[0,11-a*.3,0]),fov:24-a*.4}}
  case"k_xfire":{const g=kv(),ps=wpos(SHOT.f);return{eye:at(g.pv,g.d,-7,g.n,24,14),tgt:V.add(V.lp(g.K,ps,.4),[0,6,0]),fov:60}}
  case"k_mine":{const g=kv();return{eye:at(g.pv,g.d,-24,g.n,22,12),tgt:V.add(V.lp(g.pv,g.K,.35),[0,5,0]),fov:54}}
  case"k_rise":{const g=kv();return{eye:wet(at(g.K,g.d,-46-a*1.5,g.n,10,2.4)),tgt:V.add(g.K,[0,5+16*KR.rise,0]),fov:56}}
  case"k_ring":{const K=KP(),an=.6+a*.05,r=KR_R+78;return{eye:[K[0]+Math.cos(an)*r,52,K[2]+Math.sin(an)*r],tgt:V.add(K,[0,2,0]),fov:54}}
  case"k_die":{const g=kv();return{eye:at(g.pv,g.d,-30,g.n,16,16),tgt:V.add(g.K,[0,Math.max(2,10+KR.yo*.4),0]),fov:58}}
  case"k_kill":{const g=kv(),o=V.sc(g.d,-1),t=g.n,P0=g.pv,L=V.lp(P0,g.K,.3);switch(SHOT.vr){
   case"high":return{eye:at(P0,o,34,t,9,36),tgt:V.add(V.lp(P0,g.K,.25),[0,4,0]),fov:52};
   case"mouth":{const M0=V.lp(g.K,P0,.55);return{eye:at(M0,o,0,t,38,12),tgt:V.add(V.lp(g.K,P0,.5),[0,9,0]),fov:52}}
   case"low":return{eye:wet(at(P0,o,28,t,9,2.2)),tgt:V.add(V.lp(P0,g.K,.15),[0,6,0]),fov:58};
   case"top":return{eye:at(P0,o,14,t,4,72-a*2),tgt:P0,fov:50};
   default:return{eye:at(P0,o,40,t,13,13),tgt:V.add(L,[0,8,0]),fov:52}}}
  case"k_sole":{const g=kv(),o=V.sc(g.d,-1),an=a*.12,c=Math.cos(an),sn=Math.sin(an),e=[o[0]*c-o[2]*sn,0,o[0]*sn+o[2]*c];return{eye:V.add(g.pv,[e[0]*36,11,e[2]*36]),tgt:V.add(g.pv,[0,7,0]),fov:50}}

  // customize: a slow turn around your own ship, framed to the right of the panel
  case"show":{const ang=.5+a*.045,P=loc(A,[0,9,0]),E=loc(A,[Math.cos(ang)*44,9.5,Math.sin(ang)*44]),f=V.nz(V.sub(P,E)),r=V.nz([-f[2],0,f[0]]);return{eye:E,tgt:V.add(P,V.sc(r,-12)),fov:46}}
  case"intro1":{return{eye:[C[0]+64-a*2.4,2.4,C[2]+3],tgt:[C[0]+4,7.5,C[2]],fov:44}}
  case"intro2":{const s=sideToward(A,B);return{eye:loc(A,[-s*15,6.5,26-a*1.2]),tgt:V.add(V.lp(wpos(A),wpos(B),.8),[0,4.5,0]),fov:50}}
  case"est":{const pm=wpos(me),ang=Math.atan2(pm[2]-C[2],pm[0]-C[0])+.75+a*.012,r=38+sep*.55;return{eye:[C[0]+Math.cos(ang)*r,14+sep*.15,C[2]+Math.sin(ang)*r],tgt:[C[0],6,C[2]],fov:50}}
  case"shoulder":{// frame built on the line to the enemy, so it holds while the ships manoeuvre
   const pm=wpos(me),pt=wpos(them,kr?7:0),e1=V.nz(V.sub(pt,pm)),aft=M.dir(shipB(me),[0,0,1]);let e2=[-e1[2],0,e1[0]];if(V.dot(e2,aft)<0)e2=V.sc(e2,-1);const bob=CALM?0:(V_(me).wy||0)*.6;
   return{eye:V.add(pm,[e1[0]*9+e2[0]*31,8+bob,e1[2]*9+e2[2]*31]),tgt:V.lp(V.add(pt,[0,5,0]),V.add(pm,[e1[0]*2-e2[0]*8,2,e1[2]*2-e2[2]*8]),.68),fov:58}}
  case"after":{const pa=wpos(A),pb=wpos(B),d=V.nz(V.sub(pb,pa)),hd=LAY[A]?LAY[A].hd:[1,0],dg=V.nz([-hd[1]*.3+d[0]*.95,0,hd[0]*.3+d[2]*.95]),side=V.nz(V.add([d[2],0,-d[0]],V.sc(dg,.0))),dir=V.nz(V.add(side,V.sc(d,.75))),r=46+sep*.5;return{eye:V.add(C,[dir[0]*r,20+sep*.08,dir[2]*r]),tgt:[C[0],5,C[2]],fov:50}}
  // ---- the director's volley shots: all built from the shooter (f) and the target (t), so they read the same from either side
  case"f_gun":{const g=dg();return{eye:loc(g.f,[g.sf*8,6,30-a*1.4]),tgt:V.add(V.lp(g.pf,g.pt,.6),[0,3.5,0]),fov:50}}
  case"f_quarter":{const g=dg(),r=34-a*1.6;return{eye:V.add(g.pf,[-g.d[0]*r+g.n[0]*13,16-a*.6,-g.d[2]*r+g.n[2]*13]),tgt:V.add(V.lp(g.pf,g.pt,.55),[0,3,0]),fov:50}}
  case"f_bird":{const g=dg(),h=64+g.sep*.55+a*2;return{eye:V.add(g.C,[-g.d[0]*g.sep*.2,h,-g.d[2]*g.sep*.2]),tgt:V.add(g.C,[g.d[0]*g.sep*.04,0,g.d[2]*g.sep*.04]),fov:52}}
  case"f_side":{const g=dg(),r=g.sep*.72+40-a*1.2;return{eye:V.add(g.C,[g.n[0]*r,5.5+a*.3,g.n[2]*r]),tgt:V.add(g.C,[0,5,0]),fov:50}}
  case"f_muzzle":{const g=dg();return{eye:loc(g.f,[g.sf*7,3.6,-30+a*.8]),tgt:loc(g.f,[g.sf*17,5,8]),fov:54}}
  case"f_mast":{const g=dg();return{eye:loc(g.f,[-g.sf*3,27,6]),tgt:V.add(g.pt,[0,2,0]),fov:54}}
  case"f_low":{const g=dg();return{eye:wet(loc(g.f,[-g.sf*30,1.5,-30+a*1.2])),tgt:loc(g.f,[0,9,0]),fov:50}}
  case"f_chase":{const g=dg(),E0=V.add(g.pf,[-g.d[0]*20+g.n[0]*6,13,-g.d[2]*20+g.n[2]*6]),T0=V.add(g.pt,[0,4,0]);
   if(!SHOT.ball){const b=BALLS.find(b=>b.from===g.f&&!b.sk&&!b.fin&&!b.miss)||BALLS.find(b=>b.from===g.f&&!b.sk&&!b.fin);if(b)SHOT.ball=b}
   const b=SHOT.ball;if(!b)return{eye:E0,tgt:T0,fov:50};
   // ride behind the first ball half the way, then let it fly on into the target
   const u=Math.min(b.t,.5),dir=V.nz(V.sub(b.b,b.a)),bp=ballPos({...b,t:u}),k=sstep(c01(b.t*3)),E1=V.add(bp,[-dir[0]*11,2.8,-dir[2]*11]);
   return{eye:V.lp(E0,E1,k),tgt:V.lp(T0,V.add(b.b,[0,1,0]),k),fov:lerp(50,46,k)}}
  case"i_close":{const g=dg();return{eye:loc(g.t,[g.st*13,5.5,-34+a*1.5]),tgt:loc(g.t,[g.st*1,4,-2]),fov:40}}
  case"i_deck":{const g=dg();return{eye:loc(g.t,[-g.st*5,13,33-a*.8]),tgt:V.add(V.lp(g.pt,g.pf,.75),[0,4,0]),fov:54}}
  case"i_low":{const g=dg();return{eye:wet(loc(g.t,[g.st*22,1.5,-30+a*1.3])),tgt:loc(g.t,[g.st*2,6,0]),fov:48}}
  case"i_tele":{const g=dg();return{eye:V.add(g.pf,[-g.d[0]*8+g.n[0]*44,12,-g.d[2]*8+g.n[2]*44]),tgt:V.add(g.pt,[0,5-a*.2,0]),fov:Math.max(16,30-g.sep*.12)-a*.6}}
  case"i_bird":{const g=dg(),h=88-a*2.5;return{eye:V.add(g.pt,[-g.d[0]*12,h,-g.d[2]*12]),tgt:V.add(g.pt,[g.d[0]*2,0,g.d[2]*2]),fov:50}}
  case"i_wide":{const g=dg(),r=40-a;return{eye:V.add(g.pt,[g.d[0]*r-g.n[0]*20,10,g.d[2]*r-g.n[2]*20]),tgt:V.add(V.lp(g.pt,g.pf,.3),[0,3,0]),fov:52}}
  case"i_miss":{const g=dg();return{eye:loc(g.t,[g.st*26,8,-22+a]),tgt:loc(g.t,[g.st*3,3,0]),fov:54}}
  case"view":return{eye:loc(SHOT.id,SHOT.e),tgt:loc(SHOT.id,SHOT.g),fov:SHOT.fov||45};
  case"dbg":return{eye:SHOT.e,tgt:SHOT.g,fov:SHOT.fov||50};
  case"sink":{const id=FIN&&FIN.lose;if(!id||!LAY[id])break;if(PULL[id]){const C=[SEA.vx[0],0,SEA.vx[1]],q=LAY[id],f=Math.atan2(q.z-C[2],q.x-C[0])-.5;if(SHOT.f0==null)SHOT.f0=f;const g=SHOT.f0+a*.12;return{eye:[C[0]+Math.cos(g)*62,26,C[2]+Math.sin(g)*62],tgt:[q.x*.6+C[0]*.4,-4,q.z*.6+C[2]*.4],fov:50}}const s=-sideToward(id,FIN.win);return{eye:loc(id,[s*36,12,-26+a*1.4]),tgt:loc(id,[0,4,0]),fov:46}}
  case"fin":{const id=FIN&&FIN.lose;if(!id||!LAY[id])break;const b=shipB(id),s=FIN.side||1;return{eye:M.ap(b,[s*15,9,-13]),tgt:M.ap(b,[s*(PX0+1.2),3.4,PZ+.5]),fov:42}}}
 const ang=time*.035;return{eye:[C[0]+Math.sin(ang)*72,17,C[2]+Math.cos(ang)*72],tgt:[C[0],5,C[2]],fov:52}}
// blends swing around the scene on an arc, lifting a little, instead of cutting straight through the ships
function arcBlend(f,t,u,C,Rc){const pa=V.sub(f.eye,C),pb=V.sub(t.eye,C),ra=Math.hypot(pa[0],pa[2]),rb=Math.hypot(pb[0],pb[2]);let aa=Math.atan2(pa[2],pa[0]),d=Math.atan2(pb[2],pb[0])-aa;d=((d+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;
 const r0=lerp(ra,rb,u),r=r0+Math.max(0,Rc-r0)*Math.sin(Math.PI*u),ang=aa+d*u,lift=Math.min(10,V.dot(V.sub(f.eye,t.eye),V.sub(f.eye,t.eye))**.5*.12)*Math.sin(Math.PI*u);
 return{eye:[C[0]+Math.cos(ang)*r,lerp(pa[1],pb[1],u)+C[1]+lift,C[2]+Math.sin(ang)*r],tgt:V.lp(f.tgt,t.tgt,u),fov:lerp(f.fov,t.fov,u)}}
// keep the lens out of hulls, sails and rigging: push it to the surface of each ship's envelope
function clearEye(eye,skip){for(const id of shipIds()){if(id===skip)continue;const v=V_(id);if(v.kM||v.crush||v.hide||v.split)continue;const m=shipM(id);if(!m)continue;const q=M.ap(M.inv(m),eye),dx=q[0]/13,dy=(q[1]-14)/21,dz=(q[2]+6)/26,r=Math.hypot(dx,dy,dz);
  // a lens low on the water slides out sideways and keeps its height, so it is never pushed under the sea
  if(r<1.38){const hz=Math.hypot(dx,dz);if(q[1]<8&&hz>.05){const k=Math.sqrt(1.38*1.38-dy*dy)/hz;eye=M.ap(m,[q[0]*k,q[1],-6+(q[2]+6)*k])}else{const k=1.38/Math.max(r,.05);eye=M.ap(m,[q[0]*k,14+(q[1]-14)*k,-6+(q[2]+6)*k])}}}
 // and out of the kraken's body
 if(krOn()&&KR.rise>.2){const K=KP(),dx=eye[0]-K[0],dz=eye[2]-K[2],r=Math.hypot(dx,dz),top=KR.yo+26;if(r<27&&eye[1]<top){const k=27/Math.max(r,.01);eye=[K[0]+dx*k,eye[1],K[2]+dz*k]}}return eye}
// ---------------- update/render
let last=now(),NAVRAW=0;
let QL=0,qT=0,qBad=0;
// slow devices: trim the particle budget and the shot trails, never the render size (the dithered look needs the 3D drawn 1:1)
function qualityWatch(raw){if(!ST||ST.ph==="lobby"||document.hidden||raw>.5||!RD)return;qT+=raw;if(raw>1/24)qBad+=raw;
 if(qT>=5){if(qBad/qT>.7){if(GFX.hi&&GFX.pick==="auto"){GFX.hi=false;gfxLabel()}else if(QL<2)QL++}qT=0;qBad=0}}
function loop(t){const raw=Math.max(0,(t-last)/1000),rdt=Math.min(.05,raw);last=t;NAVRAW+=raw;TS+=(1-TS)*Math.min(1,rdt*(TS<.9?1.4:4));const dt=rdt*TS;time+=dt;rt+=rdt;qualityWatch(raw);update(dt,rdt);render();menuVis();requestAnimationFrame(loop)}
function syncVis(){if(!ST||FIN||ST.ph==="rev"||ST.ph==="lobby"||BALLS.length)return;if(ST.kr&&!KR.dieT&&ST.kh!=null&&KR.hp!==ST.kh){KR.hp=ST.kh;KR.floor=ST.kh;krStage(krLvl(),true)}for(const s of ST.sh){const v=V_(s.id);v.hp=hullOf(s);if(ST.ff&&s.out){if(!v.sinkT)ffSink(s.id,true)}else if(v.sinkT){v.sinkT=0;v.sink=0}}}
function demoDamage(){V_("d0").hp=HP*.78;V_("d1").hp=HP*.42}
const hsh=n=>{const x=Math.sin(n*12.9898)*43758.5453;return x-Math.floor(x)};
// steam where a fire meets the sea: a white hissing burst, then wisps off the surface
function steamPuff(q,k){const l=2+Math.random()*1.5;P.push({p:[...q],v:[(Math.random()-.5)*.8,2.2+Math.random()*2*k,(Math.random()-.5)*.8],life:l,max:l,col:[205,208,212],sz:.5*k+.3,grow:1.3*k,g:-.3,kind:"smoke",cap:3,drag:.6,sd:Math.random()})}
let hissT=0;function steamBurst(q){for(let i=0;i<7;i++)steamPuff([q[0]+(Math.random()-.5)*1.4,q[1]+.3,q[2]+(Math.random()-.5)*1.4],1.2);
 for(let i=0;i<8;i++)P.push({p:[...q],v:[(Math.random()-.5)*2.5,2+Math.random()*3,(Math.random()-.5)*2.5],life:.8,max:.8,col:[210,220,225],sz:.16,grow:.1,g:9,kind:"spray"});
 if(time-hissT>.35){hissT=time;noise(1.1,.045,5200)}}
function sinkBoil(id,v,m,S,dt){const I=S.info,a=(time-v.sinkT)*(v.sinkSp||1),L=I.ZS-I.ZB,R=(x,z)=>M.ap(m,[x,I.WL,z]);if(a>7.5)return;
 // foam boiling up along the hull where it meets the water
 if(Math.random()<dt*[40,28,18][QL])for(const s of[-1,1]){const z=I.ZB+1+Math.random()*(L-2),q=R(s*(S.HX(z,I.WL)+.2),z),y=waveH(q[0],q[2],time);if(Math.abs(q[1]-y)>3)continue;P.push({p:[q[0],0,q[2]],v:[(Math.random()-.5)*1.4,0,(Math.random()-.5)*1.4],life:4,max:4,col:[215,222,224],sz:.5+Math.random()*.5,grow:.5,g:0,kind:"foam",sd:Math.random()})}
 // bubbles welling up around her
 if(Math.random()<dt*[26,18,12][QL]){const z=I.ZB+Math.random()*L,q=R((Math.random()-.5)*2*(S.HX(z,I.WL)+2.5),z);P.push({p:[q[0],0,q[2]],v:[0,0,0],life:.5+Math.random()*.7,max:1.2,col:[200,210,215],sz:.12+Math.random()*.22,grow:.2,g:0,kind:"bub"})}
 // trapped air bursting out of hatches and ports as she goes
 if(a>1&&Math.random()<dt*(1+a*.35)){const z=I.ZB+2+Math.random()*(L-4),q=R((Math.random()-.5)*2*S.HX(z,I.WL),z),y=waveH(q[0],q[2],time);
  for(let i=0;i<9;i++)P.push({p:[q[0],y,q[2]],v:[(Math.random()-.5)*2.4,3+Math.random()*4,(Math.random()-.5)*2.4],life:.9,max:.9,col:[210,220,225],sz:.18+Math.random()*.1,grow:.15,g:9,kind:"spray"});
  P.push({p:[q[0],0,q[2]],v:[0,0,0],life:2.5,max:2.5,col:[215,222,224],sz:1.1,grow:1.3,g:0,kind:"foam",sd:Math.random()})}
 // the last gulp: a churning patch of white water where the hull disappears
 if(a>5.2&&!v.gulp){v.gulp=1;const c=R(0,(I.ZB+I.ZS)/2);splash([c[0],0,c[2]],26,1.6);for(let i=0;i<40;i++){const r=Math.random()*L*.4,t=Math.random()*6.283;P.push({p:[c[0]+Math.cos(t)*r,0,c[2]+Math.sin(t)*r],v:[Math.cos(t)*.6,0,Math.sin(t)*.6],life:5+Math.random()*3,max:8,col:[215,222,224],sz:.8+Math.random()*.8,grow:.4,g:0,kind:"foam",sd:Math.random()})}}}
function fires(v){return v.boost?10:v.lvl<3?0:Math.min(10,Math.round((v.lvl-2)*1.4))}
function update(dt,rdt){shake*=Math.pow(.01,rdt);flash=Math.max(0,flash-rdt*1.4);hurt=Math.max(0,hurt-rdt*1.25);
 {let rem=Math.min(NAVRAW,600);NAVRAW=0;while(rem>1e-4){const h=Math.min(.05,rem);stepNav(h);rem-=h}}LAY=layout();syncVis();sceneUpdate(dt);for(const id of shipIds())rideWaves(id,dt);finUpdate();
 for(const id of shipIds()){const v=V_(id),L=lvlOf(v.hp);if(L!==v.lvl)applyLevel(id,L,!ST||ST.ph==="lobby"||(ST.ph!=="rev"&&!FIN&&Math.abs(L-v.lvl)>1));
  let tgt=2+v.list*v.lvl*1.1;if(v.sinkT){const k=c01((time-v.sinkT)/7*(v.sinkSp||1));tgt=lerp(tgt,26*v.list,easeIO(c01(k*2)));v.pitch=lerp(0,-12,k);v.sink=easeIO(k)*13}else{v.pitch+=((v.lvl>=8?-1.6:0)-v.pitch)*dt}
  v.settle+=(v.lvl*.075-v.settle)*dt*.5;v.hv+=(tgt+Math.sin(time*.9+v.bob)*.5-v.heel)*5*dt;v.hv-=v.hv*1.8*dt;v.heel+=v.hv*dt;if(v.ks)v.ks(v,dt);
  const m=shipM(id),p=LAY[id];if(!m||!p||v.hide)continue;
  // wake, hull-side foam and bow spray, all scaled by the ship's way through the water
  const S=(SHIPT[v.t]||WS),I=S.info,HX=S.HX,sp=p.cs?p.sp:p.sp*orbSp,wk=Math.min(1.4,sp/1.4);
  if(sp>.15&&!v.sinkT){const sb=M.dir(shipB(id),[1,0,0]);
   if(Math.random()<dt*13*wk)for(const s of[-1,1]){const q=M.ap(m,[s*(.8+Math.random()*.9),I.WL,I.ZS-1.5+Math.random()*3]);P.push({p:[q[0],0,q[2]],v:[sb[0]*s*.35+(Math.random()-.5)*.2,0,sb[2]*s*.35+(Math.random()-.5)*.2],life:7,max:7,col:[200,210,210],sz:.4+Math.random()*.35,grow:.28,g:0,kind:"foam",sd:Math.random()})}
   if(Math.random()<dt*22*wk){const s=Math.random()<.5?-1:1,z=I.ZB+2.5+Math.random()*(I.ZS-I.ZB-6),q=M.ap(m,[s*(HX(z,I.WL)+.15),I.WL,z]);P.push({p:[q[0],0,q[2]],v:[sb[0]*s*.6,0,sb[2]*s*.6],life:2.6,max:2.6,col:[215,225,225],sz:.35+Math.random()*.3,grow:.35,g:0,kind:"foam",sd:Math.random()})}
   if(Math.random()<dt*18*wk)for(const s of[-1,1]){const bw=M.ap(m,[s*(HX(I.ZB+1.8,I.WL)+.2),I.WL,I.ZB+1.8]);P.push({p:[bw[0],0,bw[2]],v:[sb[0]*s*1.1,0,sb[2]*s*1.1],life:3.4,max:3.4,col:[220,230,230],sz:.4,grow:.4,g:0,kind:"foam",sd:Math.random()})}
   const bp=-(v.wp||0);if(Math.random()<dt*(10+Math.max(0,bp)*260)*wk){const s=Math.random()<.5?-1:1,q=M.ap(m,[s*(.3+Math.random()*.6),I.WL+.2,I.ZB+1.2]),f=M.dir(shipB(id),[0,0,-1]);
    for(let k=0;k<3;k++)P.push({p:[...q],v:[f[0]*1.2+sb[0]*s*(1+Math.random()*1.4),1.4+Math.random()*2,f[2]*1.2+sb[2]*s*(1+Math.random()*1.4)],life:.9,max:.9,col:[210,220,225],sz:.16+Math.random()*.1,grow:.1,g:9,kind:"spray"})}}
  // fire and smoke from damage; a fire the sea reaches goes out in a burst of steam
  const nf=fires(v),big=1+v.lvl*.06+(v.boost?.1:0);if(!v.drown)v.drown=[];let cx=0,cy=0,cz=0,lit=0;
  for(let k=0;k<nf;k++){const fp=S.FIRES[k],q0=M.ap(m,fp),wl=waveH(q0[0],q0[2],time);
   if(q0[1]<wl+.35){if(!v.drown[k]){v.drown[k]=time;steamBurst(q0)}if(time-v.drown[k]<3.5&&Math.random()<dt*6)steamPuff([q0[0]+(Math.random()-.5)*2,wl+.2,q0[2]+(Math.random()-.5)*2],.7);continue}
   v.drown[k]=0;lit++;cx+=q0[0];cy+=q0[1];cz+=q0[2];
   if(Math.random()<dt*(14+v.lvl*2.2)){const q=M.ap(m,[fp[0]+(Math.random()-.5)*1.5*big,fp[1]+Math.random()*.4,fp[2]+(Math.random()-.5)*1.7*big]);const l=.45+Math.random()*.5;P.push({p:q,v:[(Math.random()-.5)*.6,1.8+Math.random()*2.4,(Math.random()-.5)*.6],life:l,max:l,col:[255,200,90],sz:(.32+Math.random()*.3)*big,grow:-.25,g:-.8,kind:"fire"})}
   if(Math.random()<dt*(1.8+v.lvl*.35)){const q=M.ap(m,[fp[0],fp[1]+.6,fp[2]]);P.push({p:q,v:[(Math.random()-.5)*1.4,2.5+Math.random()*2.5,(Math.random()-.5)*1.4],life:1.6+Math.random(),max:2.6,col:[255,170,70],sz:.09,grow:0,g:-.4,kind:"ember",ph:Math.random()*9})}
   if(Math.random()<dt*(2.2+v.lvl*.45)){const q=M.ap(m,[fp[0]+(Math.random()-.5)*.8,fp[1]+1.6,fp[2]+(Math.random()-.5)*.8]);const l=5+v.lvl*.4+Math.random()*1.5;P.push({p:q,v:[.4+(Math.random()-.5)*.6,2.2+Math.random()*1.4,(Math.random()-.5)*.6],life:l,max:l,col:v.lvl>=6?[58,52,48]:[92,84,76],sz:.6,grow:.6,g:-.35,kind:"smoke",cap:3,drag:.45,warm:1,sd:Math.random()})}}
  // over a burning ship, one column of smoke that grows with every fire, billows up into the sky and trails away downwind
  if(lit&&Math.random()<dt*lit*[.85,.6,.4][QL]){const n=lit,l=10+n*.7+Math.random()*3;P.push({p:[cx/n+(Math.random()-.5)*2,cy/n+3+Math.random(),cz/n+(Math.random()-.5)*2],v:[(Math.random()-.5)*.5,2.6+n*.18+Math.random(),(Math.random()-.5)*.5],life:l,max:l,
   col:v.lvl>=6?[40,36,34]:[66,60,55],sz:1.2+n*.08,grow:.42+n*.045,g:-1.25,kind:"smoke",cap:3.2+n*.5,drag:.3,warm:1,col_:1,sd:Math.random()})}
  // going down: the hull boils foam at the waterline, trapped air bursts out, and the water churns where she went under
  if(v.sinkT)sinkBoil(id,v,m,S,dt);
  // burning rigging drops embers
  if(v.lvl>=7&&v.sink<6&&Math.random()<dt*6){const up=S.SEC.filter((c,i)=>c.k>0&&v.alive[i]),c=up[Math.floor(Math.random()*up.length)];const q=c&&M.ap(m,[(Math.random()-.5)*6,c.y0+Math.random()*(c.y1-c.y0),c.pivot[2]]);if(q)P.push({p:q,v:[(Math.random()-.5),1+Math.random(),(Math.random()-.5)],life:.8,max:.8,col:[255,150,40],sz:.18,grow:0,g:-1,kind:"spark"})}
  // oily water and flotsam slick around a badly holed ship
  if(v.lvl>=5&&!v.sinkT&&Math.random()<dt*(v.lvl-4)*.6){const z=I.ZB+4+Math.random()*(I.ZS-I.ZB-6),s=Math.random()<.5?-1:1,q=M.ap(m,[s*(HX(z,I.WL+.2)+.1),I.WL+.2,z]);P.push({p:[q[0],.05,q[2]],v:[0,0,0],life:2,max:2,col:[60,55,50],sz:.4,grow:.3,g:0,kind:"foam"})}}
 stepFalls(dt);krUpdate(dt);
 for(let i=BALLS.length;i--;){const b=BALLS[i];if(b.bl&&LAY[b.to]){const m=shipM(b.to);if(m)b.b=M.ap(m,b.bl)}b.t+=dt/b.dur;if(b.t>=1){BALLS.splice(i,1);impact(b)}else if(!b.plop){const p=ballPos(b),q=b.lp||b.a,m=Math.min([4,3,2][QL],Math.ceil(Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])/.7));b.lp=p;
  for(let j=0;j<m;j++){const u=(j+Math.random())/m;P.push({p:[lerp(q[0],p[0],u),lerp(q[1],p[1],u),lerp(q[2],p[2],u)],v:[(Math.random()-.5)*.15,.12,(Math.random()-.5)*.15],life:1.1,max:1.1,col:[175,168,158],sz:.17,grow:.9,g:0,kind:"smoke",sd:Math.random()})}}}
 for(let i=DEB.length;i--;){const d=DEB[i];if(d.st===0){d.v[1]-=9*dt;for(let k=0;k<3;k++){d.p[k]+=d.v[k]*dt;d.r[k]+=d.w[k]*dt}
   if(d.burn&&Math.random()<dt*20)P.push({p:[...d.p],v:[0,.6,0],life:.4,max:.4,col:[255,150,40],sz:.25,grow:-.2,g:-.5,kind:"fire"});
   if(d.p[1]<.05&&d.v[1]<0){d.st=1;splash(d.p,d.k===2||d.k===3?9:4,.5);if(Math.random()<.3)splashS(.25);d.v=[d.v[0]*.15,0,d.v[2]*.15];d.w=[0,(Math.random()-.5)*.4,0];
    d.r[0]=Math.atan2(Math.sin(d.r[0]),Math.cos(d.r[0]));d.r[2]=Math.atan2(Math.sin(d.r[2]),Math.cos(d.r[2]));d.burn=d.burn&&Math.random()<.5}}
  else{d.life-=dt;d.v[0]*=1-dt*.3;d.v[2]*=1-dt*.3;
   // wreckage caught by the whirlpool is carried round and down the throat
   if(AR.spin){const dx=d.p[0]-SEA.vx[0],dz=d.p[2]-SEA.vx[1],rr=Math.hypot(dx,dz)+.01,sp=rr*2.6/(1+rr*.36),inw=.5+6/(rr+3),k=Math.min(1,dt*.8);d.v[0]+=(-dz/rr*sp-dx/rr*inw-d.v[0])*k;d.v[2]+=(dx/rr*sp-dz/rr*inw-d.v[2])*k;d.w[1]+=(sp/(rr+2)-d.w[1])*k;if(rr<4)d.sink+=dt*.5}d.p[0]+=d.v[0]*dt;d.p[2]+=d.v[2]*dt;d.r[1]+=d.w[1]*dt;
   for(const k of[0,2]){const tg=Math.abs(d.r[k])>Math.PI/2?Math.sign(d.r[k])*Math.PI:0;d.r[k]+=(tg-d.r[k])*dt*2}
   if(d.life<0)d.sink+=dt*.15;d.p[1]=.02-d.sink+Math.sin(time*1.3+d.ph)*.05+(AR.spin?funnel(d.p[0],d.p[2]):0);
   if(d.burn&&Math.random()<dt*10)P.push({p:[...d.p],v:[0,.8,0],life:.5,max:.5,col:[255,140,40],sz:.3,grow:-.2,g:-.5,kind:"fire"});if(d.sink>.8)DEB.splice(i,1)}}
 for(let i=P.length;i--;){const p=P[i];p.v[1]-=p.g*dt;for(let k=0;k<3;k++)p.p[k]+=p.v[k]*dt;if(p.kind==="smoke"||p.kind==="mist"){const k=Math.exp(-(p.drag||.9)*dt);p.v[0]*=k;p.v[2]*=k;p.v[1]*=Math.exp(-.6*dt);const hh=Math.max(0,p.p[1]);p.p[0]+=(.5+hh*.05)*dt;p.p[2]+=hh*.016*dt}p.sz=Math.max(.05,p.sz+p.grow*dt);p.life-=dt;
  if(p.kind==="spray"&&p.p[1]<0&&p.v[1]<0)p.life=0;if(p.kind==="blood"&&p.p[1]<0&&p.v[1]<0){p.life=0;if(Math.random()<.25)P.push({p:[p.p[0],0,p.p[2]],v:[0,0,0],life:6,max:6,col:p.col,sz:.5+Math.random()*.6,grow:.25,g:0,kind:"slick",sd:Math.random()})}if(p.kind==="ember"){p.v[0]+=Math.sin(time*3+p.ph)*dt*.9;p.v[2]+=Math.cos(time*2.3+p.ph)*dt*.9}if(p.life<=0||((p.kind==="bit"||p.kind==="spark")&&p.p[1]<0)){if(p.kind==="bit"&&Math.random()<.2)P.push({p:[p.p[0],0,p.p[2]],v:[0,1.2,0],life:.4,max:.4,col:[200,210,210],sz:.18,grow:.4,g:3,kind:"spray"});P.splice(i,1)}}
 {const cap=[2600,1600,1000][QL];if(P.length>cap)P.splice(0,P.length-cap)}
 for(let i=FLASH.length;i--;)if(FLASH[i].until<time)FLASH.splice(i,1);
 if(ST&&(ST.ph==="cat"||ST.ph==="q")){const left=phLeft();{const k=c01(left/phLen),f=$('tfill');f.style.setProperty('--k',k);f.classList.toggle('lit',k>0&&!ST.hold);f.classList.toggle('low',left<(ST.ph==="cat"?3000:5000))}const sec=Math.ceil(left/1000),waiting=ST.ph==="cat"?!myPick:myAns==null;
  if(sec<=(ST.ph==="cat"?3:5)&&sec>0&&sec!==lastSec&&waiting&&meShip()){lastSec=sec;tick()}}else{const f=$('tfill');f.style.setProperty('--k',0);f.classList.remove('lit','low')}
 const cine=ST&&(ST.ph==="intro"||ST.ph==="rev"||ST.ph==="over");LB+=((cine?1:0)-LB)*Math.min(1,rdt*3);
 const w=WORDS[0];if(w){if(!w.born)w.born=rt;if(rt-w.born>w.dur){WORDS.shift();if(WORDS[0])WORDS[0].born=rt}}}
let lastSec=0;
const ballPos=b=>{const t=b.t;return[lerp(b.a[0],b.b[0],t),lerp(b.a[1],b.b[1],t)+Math.sin(t*Math.PI)*b.h,lerp(b.a[2],b.b[2],t)]};
let VP=null;
const PL=[],lerp3=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
const MISTP=Array.from({length:46},(_,i)=>{const r=rng(i*977+5);return[r()*2-1,r()*2-1,r(),r(),r()]});
function mistPuffs(pq,cam){const m=AR.mist||0;if(!m||!GFX.hi)return;const c=cam.tgt,Rr=150,w=(AR.wind||.08)*14+1.2,fc=AR.fogc,col=[Math.min(1,fc[0]*1.5+.05),Math.min(1,fc[1]*1.5+.05),Math.min(1,fc[2]*1.5+.06)];
 for(const[a,b,h,s,ph]of MISTP){const x=c[0]+(((a*Rr+time*w*(.6+s*.5)-c[0])%(2*Rr)+3*Rr)%(2*Rr))-Rr,z=c[2]+(((b*Rr+time*w*.3-c[2])%(2*Rr)+3*Rr)%(2*Rr))-Rr,dd=Math.hypot(x-cam.eye[0],z-cam.eye[2]);if(dd<14)continue;
  pq([x,1.5+h*4+Math.sin(time*.2+ph*6)*.6,z],10+s*14,0,col,3+ph*.9,Math.min(.1,.035+dd*.0008)*m*c01((dd-14)/20))}}
let OVH=0;
// particle entries come from a pool reused every frame, so thousands of smoke puffs don't churn the garbage collector
const PLP=[];let PLN=0;
function drawParticles(cam,ids,fl){if(!PR)return;PL.length=0;PLN=0;{const dv=V.nz(V.sub(cam.tgt,cam.eye));OVH=dv[1]<-.6&&cam.eye[1]>30?Math.max(8,cam.eye[1]*.2):0}const E=cam.eye,FC=AR.fogc,FD=AR.fog,pq=(p,s,flat,c,sh,a)=>{const dd=d2(p,E),f=Math.exp(-Math.sqrt(dd)*FD);if(a<0)a*=f;else if(f<.995)c=[lerp(FC[0],c[0],f),lerp(FC[1],c[1],f),lerp(FC[2],c[2],f)];const e=PLP[PLN]||(PLP[PLN]=new Array(11));PLN++;e[0]=p[0];e[1]=p[1];e[2]=p[2];e[3]=s;e[4]=flat;e[5]=c[0];e[6]=c[1];e[7]=c[2];e[8]=sh;e[9]=a;e[10]=dd;PL.push(e)};sceneParticles(pq);mistPuffs(pq,cam);
 for(let i=0;i<P.length;i++){const p=P[i],a=c01(p.life/p.max),c=p.col;switch(p.kind){
  case"smoke":{const z=Math.min(p.sz,p.cap||3.2),in_=c01((p.max-p.life)*(p.col_?1.5:4)),age=1-a;let col=[c[0]/255*.5,c[1]/255*.48,c[2]/255*.46];if(p.warm)col=lerp3([.42,.2,.08],col,c01(age*(p.col_?6:3)));const nf_=c01((Math.sqrt(d2(p.p,E))-z*.8)/(z*2.5)),hf=OVH?c01((OVH-p.p[1])/(OVH*.6)):1;if(nf_*hf<.01)break;
   pq(p.p,z*1.15,0,col,5+(p.sd||0)*.9,nf_*hf*(p.col_?a*in_*.4:(p.bank?Math.min(a*1.6,1)*c01((p.max-p.life)*1.2)*.26:a*in_*.5)));break}
  case"core":pq(p.p,p.sz,0,[1,.85,.55],1,-.9*a);break;
  case"heal":{const fk=.6+.4*Math.sin(time*14+p.ph);pq(p.p,p.sz*(1+.3*fk),0,[.55,.95,.5],1,-a*fk*.9);pq(p.p,p.sz*.4,0,[.9,1,.85],0,-a*fk);break}
  case"ember":{const fk=.6+.4*Math.sin(time*23+p.ph);pq(p.p,.07,0,[1,.55,.18],0,-a*fk);break}
  case"shock":pq(p.p,p.sz,0,[1,.7,.35],1,-a*.7);break;
  case"mist":pq(p.p,p.sz,0,[c[0]/255*.55,c[1]/255*.58,c[2]/255*.6],3,a*.22);break;
  case"fire":pq(p.p,p.sz*1.35,0,lerp3([.5,.3,.25],[1,1,1],Math.min(1,a*1.4)),4.47+(i%11)*.04,-(.3+.6*a));break;
  case"bub":{const y=waveH(p.p[0],p.p[2],time)+.05;pq([p.p[0],y,p.p[2]],p.sz,0,[.7,.76,.78],2,.75*Math.min(1,a*3));pq([p.p[0]-p.sz*.25,y+p.sz*.3,p.p[2]],p.sz*.3,0,[.95,.97,.98],2,.6*a);break}
  case"spark":for(let k=0;k<4;k++)pq([p.p[0]-p.v[0]*k*.012,p.p[1]-p.v[1]*k*.012,p.p[2]-p.v[2]*k*.012],Math.max(.05,p.sz*.32),0,[c[0]/255,c[1]/255,c[2]/255],0,-a*(1-k*.22));break;
  case"bit":for(let k=0;k<2;k++)pq([p.p[0]-p.v[0]*k*.01,p.p[1]-p.v[1]*k*.01,p.p[2]-p.v[2]*k*.01],p.sz*.4,0,[c[0]/255*.55,c[1]/255*.5,c[2]/255*.45],0,1);break;
  case"spray":{const al=.85*Math.min(1,a*1.6);for(let k=0;k<3;k++)pq([p.p[0]-p.v[0]*k*.016,p.p[1]-p.v[1]*k*.016,p.p[2]-p.v[2]*k*.016],p.sz*(.5-k*.1),0,[.72,.78,.8],2,al*(1-k*.3));break}
  case"blood":for(let k=0;k<2;k++)pq([p.p[0]-p.v[0]*k*.02,p.p[1]-p.v[1]*k*.02,p.p[2]-p.v[2]*k*.02],p.sz*(.6-k*.15),0,[c[0]/255*.62,c[1]/255,c[2]/255],0,Math.min(1,a*2));break;
  case"slick":{const in_=c01((p.max-p.life)*2),y=waveH(p.p[0],p.p[2],time)+.06;pq([p.p[0],y,p.p[2]],p.sz,1,[c[0]/255*.45,c[1]/255*.4,c[2]/255*.4],3+(p.sd||0)*.9,.6*a*in_);break}
  case"foam":{const in_=c01((p.max-p.life)*3),y=waveH(p.p[0],p.p[2],time)+.07,b=.24+.22*a,gw=AR.w.glow;gw?pq([p.p[0],y,p.p[2]],p.sz*.85,1,gw,3+(p.sd||0)*.9,-.45*a*a*in_):pq([p.p[0],y,p.p[2]],p.sz*.85,1,[b*.9,b*.97,b],3+(p.sd||0)*.9,.4*a*a*in_);break}}}
 for(const b of BALLS){const q=ballPos(b);pq(q,.17,0,[.03,.03,.03],2,1);pq(q,.09,0,[1,.55,.25],0,-.6);
  // overhead: each ball trails a faint, washed-out hint of its shooter's colour so you can follow who fired at whom
  // overhead trails punch through fog and rain (only a little fog applies), and a short flame licks out of the gun for the first part of the flight
  if(b.bz&&!b.sk){for(let k=1;k<12;k++){const q2=ballPos({...b,t:Math.max(0,b.t-k*.016)}),dd=d2(q2,E);PL.push([q2[0],q2[1],q2[2],.62-k*.04,0,1,.45-k*.025,.12,0,-.8*(1-k*.075)*Math.pow(Math.exp(-Math.sqrt(dd)*FD),.3),dd])}}
  if(b.ov&&b.col&&!b.sk){const c=b.col,l=(c[0]*.3+c[1]*.55+c[2]*.15),tc=[lerp(l,c[0],.4)*.9+.08,lerp(l,c[1],.4)*.88+.08,lerp(l,c[2],.4)*.82+.08],
    pa=(q,sz,cc,al)=>{const dd=d2(q,E);PL.push([q[0],q[1],q[2],sz,0,cc[0],cc[1],cc[2],0,al*Math.pow(Math.exp(-Math.sqrt(dd)*FD),.3),dd])};
   for(let k=0;k<14;k++)pa(ballPos({...b,t:Math.max(0,b.t-k*.018)}),.72-k*.035,tc,-.36*(1-k*.06));
   const fk=1-c01(b.t/.32);if(fk>0){for(let k=0;k<9;k++){const tt=Math.max(0,b.t-k*.012);pa(ballPos({...b,t:tt}),(1.2-k*.1)*(.5+.5*fk),k<3?[1,.82,.5]:[1,.5,.18],-.7*fk*(1-k*.09))}
    const g=1-c01(b.t/.14);if(g>0){pa(b.a,4.4*(.55+.45*g),[1,.6,.26],-.85*g);pa(b.a,1.6,[1,.93,.75],-g)}}}}
 for(const f of FLASH){const k=c01((f.until-time)/.16);pq(f.p,5*(.6+.4*k),0,[1,.62,.28],1,-.95*k);pq(f.p,1.5,0,[1,.95,.8],1,-k)}
 for(const id of ids){const m=shipM(id),v=V_(id);if(!m||(v.sinkT&&time-v.sinkT>3))continue;const S=(SHIPT[v.t]||WS);pq(M.ap(m,S.stern),1.4,0,[1,.55,.2],1,-.3*fl);
  const nf=fires(v),big=1+v.lvl*.06+(v.boost?.1:0),TJ=[3,2,2][QL];for(let k=0;k<nf;k++){if(v.drown&&v.drown[k])continue;const fp=S.FIRES[k],fk=.75+.25*Math.sin(time*(9+k)+k*2);pq(M.ap(m,[fp[0],fp[1]+.7,fp[2]]),2.8,0,[1,.38,.08],1,-.3*fk);
   // the flames themselves: a few tall tongues that flip frames like an old sprite, each frame a new shape
   for(let j=0;j<TJ;j++){const fr=Math.floor(time*(8+j*1.5)+j*3.7+k*5.1),h1=hsh(fr*7.1+k*13+j),h2=hsh(fr*11.3+j*3+k),sz=(.46+.3*h2)*big*(1-j*.15);const q=M.ap(m,[fp[0]+(h1-.5)*1.4*big,fp[1],fp[2]+(h2-.5)*1.6*big]);
    pq([q[0],q[1]+sz*1.25,q[2]],sz,0,[1,1,1],4.46+hsh(fr*3.3+j)*.46,-.82)}}}
 PL.sort((a,b)=>b[10]-a[10]);const f=V.nz(V.sub(cam.tgt,E)),r=V.nz(V.cr(f,[0,1,0])),u=V.cr(r,f);PR.draw(PL,VP,r,u,Math.tan(cam.fov*R/2)/glc.height*1.2)}
function project(p){const m=VP;if(!m)return null;const x=m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12],y=m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13],w=m[3]*p[0]+m[7]*p[1]+m[11]*p[2]+m[15];if(w<=.05)return null;return[(x/w*.5+.5)*LW,(.5-y/w*.5)*LH,w]}
// a ship wholly outside the camera's view is skipped in the colour pass (it still casts its shadow)
let FRV=null,FRP=null;function inView(p,r){if(!VP)return true;if(FRV!==VP){FRV=VP;const m=VP;FRP=[];for(const[a,sg]of[[0,1],[0,-1],[1,1],[1,-1],[2,1],[2,-1]]){const q=[m[3]+sg*m[a],m[7]+sg*m[4+a],m[11]+sg*m[8+a],m[15]+sg*m[12+a]],l=Math.hypot(q[0],q[1],q[2]);FRP.push(q.map(x=>x/l))}}
 for(const q of FRP)if(q[0]*p[0]+q[1]*p[1]+q[2]*p[2]+q[3]<-r)return false;return true}
function drawShip(id){const m0=shipM(id),v=V_(id);if(!m0||v.hide||(v.sinkT&&time-v.sinkT>9.5/(v.sinkSp||1)))return;
 if(!RD.inShadow&&!v.split&&!inView([m0[12],m0[13]+12,m0[14]],40))return;buildShip(id);buildScars(id);const band=bandOf(id);
 const S=(SHIPT[v.t]||WS),B=shipBuf(v.t,v.w),soot=v.lvl>=4?[1-v.lvl*.04,1-v.lvl*.05,1-v.lvl*.055]:null,F=M.S(1,1,-1),sp=v.split;
 if(!RD.inShadow&&v.alive[S.FLAGSEC]){const fm=S.flags(time+band*1.3,band,flagPat(czOf(id)));if(v.flagB)RD.update(v.flagB,fm);else v.flagB=RD.upload(fm,true)}
 const D=(m,O,cut,rim)=>{RD.draw(v.hatch&&ST&&ST.ff&&ST.ph==="rev"?shutHull(v.t,v.w,band):B.hull[band],m,O,cut,rim);if(v.scarB)RD.draw(v.scarB,m,O,cut,rim);
  for(let i=0;i<S.SEC.length;i++){if(!v.alive[i])continue;RD.draw(B.spar[i],m,O,cut,rim);if(soot)RD.tint(soot);if(v.sail[i]){if(GFX.hi)RD.wave([.13,1.6+(i%3)*.17,band*2.1+i*.9+id.length]);RD.recv(0);RD.draw(v.sail[i],m,O,cut,rim);RD.recv(1);RD.wave(null)}RD.tint(null)}
  if(v.line)RD.draw(v.line,m,O,cut,0,true);if(v.alive[S.FLAGSEC]&&v.flagB)RD.draw(v.flagB,m,O,cut,rim)};
 if(!sp)return D(m0,null,1e4,0);D(M.mul(m0,krHalf(sp,-1,S)),null,sp.cz,1);D(M.ch(m0,krHalf(sp,1,S),F),F,-sp.cz,1)}
// shadows: the ships seen from the key light (moon or sun), in a box that follows what the camera is looking at
function ortho(h,n,f){return[1/h,0,0,0,0,1/h,0,0,0,0,-2/(f-n),0,0,0,-(f+n)/(f-n),1]}
function shadowPass(cam,ids){const d=Math.hypot(cam.eye[0]-cam.tgt[0],cam.eye[1]-cam.tgt[1],cam.eye[2]-cam.tgt[2]),hs=clamp(d*.8,30,170),
  fw=V.nz([cam.tgt[0]-cam.eye[0],0,cam.tgt[2]-cam.eye[2]]),c=[cam.tgt[0]+fw[0]*hs*.25,0,cam.tgt[2]+fw[2]*hs*.25],kd=AR.kd,up=Math.abs(kd[1])>.95?[0,0,1]:[0,1,0];
 const lvp=M.mul(ortho(hs,170,360),M.look(V.add(c,V.sc(kd,260)),c,up));if(!RD.shadowBegin(lvp,time))return null;
 for(const id of ids)drawShip(id);krDraw(1);for(const f of FALLS){const m=fallM(f);f.secs.forEach((j,k)=>{RD.draw(shipBuf(f.ht,f.hw).spar[j],m);if(f.sail[k])RD.draw(f.sail[k],m)})}
 RD.shadowEnd();return lvp}
// what the sea needs to know about the ships (foam collar, bow wave, wake) and the splashes (ripple rings)
const SHW=new Float32Array(32),SDW=new Float32Array(32),RGW=new Float32Array(32);
function seaFx(ids){SHW.fill(0);SDW.fill(0);RGW.fill(0);let i=0;
 for(const id of ids){if(i>=8)break;const p=LAY[id],v=V_(id);if(!p||!p.hd||v.hide)continue;const S=sw(id),I=S.info,zc=(I.ZB+I.ZS)/2,h=p.hd;
  const fade=v.sinkT?c01(1-(time-v.sinkT)*(v.sinkSp||1)*.22):1;if(fade<=0)continue;
  SHW.set([p.x-h[0]*zc,p.z-h[1]*zc,h[0],h[1]],i*4);SDW.set([(I.ZS-I.ZB)/2,S.HX(zc,I.WL)+.15,clamp((v.vs||0)/5,.4,1.3)*fade*(GFX.hi?1:.8),v.kc||0],i*4);i++}
 let j=0;for(const r of RG){const a=time-r.t0;if(a>6||a<0)continue;RGW.set([r.x,r.z,a,r.s],j*4);j++}
 return{sh:SHW,sd:SDW,rg:RGW,rain:AR.rain?Math.min(1,AR.rain/300):0}}
function render(){FRN++;let c=camFor();if(BL&&BL.lin){const u=sstep(c01((rt-BL.t0)/BL.dur));c={eye:V.lp(BL.from.eye,c.eye,u),tgt:V.lp(BL.from.tgt,c.tgt,u),fov:lerp(BL.from.fov,c.fov,u)};if(u>=1)BL=null}else if(BL){const u=sstep(c01((rt-BL.t0)/BL.dur));{const ids=shipIds(),sep=krOn()?KR_R*2:ffOn()?navR()*2:Math.hypot(wpos(ids[0])[0]-wpos(ids[1])[0],wpos(ids[0])[2]-wpos(ids[1])[2]);c=arcBlend(BL.from,c,u,sceneC(),sep/2+30)}if(u>=1)BL=null}
 c.eye=clearEye(c.eye,BL?BL.own:SHOT.own);if(!CALM){const dd=Math.hypot(c.tgt[0]-c.eye[0],c.tgt[1]-c.eye[1],c.tgt[2]-c.eye[2])*.006;c={...c,tgt:[c.tgt[0]+(Math.sin(rt*.31)+.4*Math.sin(rt*.77))*dd,c.tgt[1]+(Math.sin(rt*.43)+.3*Math.sin(rt*1.1))*dd*.7,c.tgt[2]+(Math.cos(rt*.37)+.4*Math.sin(rt*.69))*dd]}}CAM=c;const cam=CAM;
 VP=M.mul(M.persp(cam.fov*R,LW/LH,.3,3000),M.look(cam.eye,cam.tgt));
 const fw=V.nz([cam.tgt[0]-cam.eye[0],0,cam.tgt[2]-cam.eye[2]]),hp=project([cam.eye[0]+fw[0]*2500,0,cam.eye[2]+fw[2]*2500]),HZ=hp?hp[1]:LH*.35;
 o.globalCompositeOperation="source-over";drawSky(cam,HZ,fw);let g;
 const ids=shipIds();
 if(RD){const fl=.85+.15*Math.sin(time*11)*Math.sin(time*7.3),L=[];
  for(const f of FLASH)if(L.length<3){const k=.45+.55*c01((f.until-time)/.16);L.push([f.p,[6.5*k,3.6*k,1.5*k]])}
  if(PLANK&&FIN&&FIN.lose&&time-FIN.t0>2){const m=shipM(FIN.lose);if(m)L.push([M.ap(m,[(FIN.side||1)*(PX0+1.4),PY+2.6,PZ+1.2]),[1.6*fl,1.0*fl,.5*fl]])}
  for(const id of ids){const v=V_(id),m=shipM(id),nf=fires(v);if(m&&nf&&v.sink<6&&L.length<5){const ff=(.7+.3*Math.sin(time*13+id.length)*Math.sin(time*5.1))*Math.min(1.6,.5+nf*.12);
   const fp=sw(id).FIRES[Math.min(nf-1,2)];L.push([M.ap(m,[fp[0],fp[1]+2,fp[2]]),[2.6*ff,1.1*ff,.3*ff]])}}
  const lamps=ids.map(id=>{const m=shipM(id);return m&&[M.ap(m,sw(id).stern),V_(id)]}).filter(Boolean).sort((a,b)=>d2(a[0],cam.eye)-d2(b[0],cam.eye));
  beamLights(L,ids);
  for(const[p,v]of lamps){if(L.length>=6)break;if(v.sinkT&&time-v.sinkT>3)continue;const lk=AR.lamp*fl*(1+1.3*ECL);L.push([p,[1.2*lk,.65*lk,.26*lk]])}
  krLight(L);while(L.length<6)L.push([[0,-999,0],[0,0,0]]);
  const am=V.add(V.add(AR.amb,V.sc([.5,.5,.6],flash>.1?flash:0)),V.sc([.55,.6,.75],lflash));const lvp=GFX.hi&&RD.shadows?shadowPass(cam,ids):null;
  RD.frame({vp:VP,eye:cam.eye,hz:AR.hz,amb:am,moon:AR.kd,key:lflash>0?V.add(AR.key,V.sc([.9,.95,1.15],lflash)):AR.key,gl:AR.gl,fogc:AR.fogc,t:time,fog:AR.fog,ship:[1e5,1e5],lights:L,lvp});sceneDraw();
  for(const id of ids)drawShip(id);krDraw();
  for(const f of FALLS){const m=fallM(f);f.secs.forEach((j,k)=>{RD.draw(shipBuf(f.ht,f.hw).spar[j],m);if(f.sail[k])RD.draw(f.sail[k],m)})}
  for(const d of DEB)RD.draw(BUF.deb[d.k],M.ch(M.T(d.p[0],d.p[1],d.p[2]),M.Ry(d.r[1]),M.Rx(d.r[0]),M.Rz(d.r[2])));
  drawFinale();ffHatches();
  if(WR)WR.draw({vp:VP,eye:cam.eye,t:time,hz:AR.hz,amb:am,moon:AR.kd,fog:AR.fog,fogc:AR.fogc,w:AR.w,lights:L,lvp,...seaFx(ids)});else RD.water(BUF.water);drawParticles(cam,ids,fl);o.drawImage(glc,0,0,LW,LH)}
 drawWeather();sigDraw();
 o.globalCompositeOperation="multiply";g=o.createRadialGradient(LW/2,LH/2,70,LW/2,LH/2,260);g.addColorStop(0,"#ffffff");g.addColorStop(1,AR.vig);o.fillStyle=g;o.fillRect(0,0,LW,LH);o.globalCompositeOperation="source-over";
 if(flash>0){o.fillStyle=`rgba(255,200,160,${flash*.3})`;o.fillRect(0,0,LW,LH)}if(lflash>0){o.fillStyle=`rgba(200,215,255,${lflash*.22})`;o.fillRect(0,0,LW,LH)}
 if(hurt>0){const hg=o.createRadialGradient(LW/2,LH/2,LH*.42,LW/2,LH/2,LW*.62);hg.addColorStop(0,"rgba(190,20,10,0)");hg.addColorStop(1,`rgba(190,20,10,${Math.min(.55,hurt)})`);o.fillStyle=hg;o.fillRect(0,0,LW,LH)}
 if(ST&&ST.bz||FLK>0)bzFlames(o,LB*LBH);
 worldText();
 const fr=dither();
 const sk=CALM?0:shake;ctx.imageSmoothingEnabled=false;const sx=Math.round((Math.random()-.5)*sk*S/DGP)*DGP,sy=Math.round((Math.random()-.5)*sk*S/DGP)*DGP;ctx.fillStyle="#000";ctx.fillRect(0,0,cv.width,cv.height);ctx.drawImage(fr,0,0,DGX,DGY,sx,sy,DGX*DGP,DGY*DGP);
 if(FADE){const k=(rt-FADE.t0)/.52;if(k>=1)FADE=null;else{ctx.fillStyle=`rgba(0,0,0,${Math.sin(Math.PI*k)})`;ctx.fillRect(0,0,cv.width,cv.height)}}
 if(LB>.01){const h=LB*LBH*S;ctx.fillStyle="#000";ctx.fillRect(0,0,cv.width,h);ctx.fillRect(0,cv.height-h,cv.width,h)}
 hud()}
// kraken games: the monster's health along the top, the fleet's standings at the top left
function krHud(bot){const k=KR.max?KR.hp/KR.max:1,w=150,x=LW/2-w/2,y=6;ctx.fillStyle="#000a";ctx.fillRect((x-1)*S,y*S,(w+2)*S,5*S);ctx.fillStyle=k>.5?"#a8503e":k>.2?"#c8764c":"#e0a060";ctx.fillRect(x*S,(y+.7)*S,w*c01(k)*S,3.6*S);
 T(`KRAKEN ${Math.ceil(KR.hp)}`,LW/2,y+11,8,"#d8b0a4","center");
 const rk=krRank(ST);rk.forEach((s,i)=>{const yy=10+i*9,me=s.id===ME;ctx.globalAlpha=s.bye?.45:1;T(`${i+1} ${me?"You":shipName(s)}`,6,yy,8,me?"#ffd860":colOf(s),"left");T(String(s.pts),82,yy,8,me?"#ffd860":"#d9c7a3","right");ctx.globalAlpha=1});
 const me=meShip();if(me){const vm=V_(me.id);if(me.st>=2&&ST.ph!=="rev")T(`🔥 ${me.st} in a row · next ×${streakMult(me.st+1).toFixed(1)}`,8,LH-14-bot,8,"#ffb040","left");if(vm.emo&&rt-vm.emoT<2.5)T(vm.emo,44,LH-28-bot,11,"#fff2d0")}
 if(ST.ph==="cat"||ST.ph==="q"){const left=phLeft();T(String(Math.ceil(left/1000)),LW/2,y+24,14,left<(ST.ph==="cat"?3000:5000)?"#d27a62":"#f0e0c0")}}
// hull bars run from green when whole, through ochre, to red as the ship nears the bottom
function barCol(f){f=c01(f);const G=[104,156,70],Y=[204,164,62],R=[178,58,42],a=f>.5?Y:R,b=f>.5?G:Y,t=f>.5?(f-.5)*2:f*2;return`rgb(${[0,1,2].map(k=>Math.round(a[k]+(b[k]-a[k])*t)).join(",")})`}
function hullBar(x,y,w,f,label,col,al="left"){ctx.fillStyle=SP.bars?"#0b0806d0":"#000a";ctx.fillRect((x-1)*S,y*S,(w+2)*S,4*S);if(SP.bars===1||SP.bars===2){ctx.strokeStyle=SP.bars===1?"#5a4022":"#c8b890";ctx.lineWidth=Math.max(1,S*.5);ctx.strokeRect((x-1)*S,y*S,(w+2)*S,4*S)}ctx.fillStyle=barCol(f);ctx.fillRect(x*S,(y+.6)*S,w*c01(f)*S,2.8*S);if(SP.bars===3){ctx.fillStyle="#0b0806";for(let k=3;k<w;k+=3.5)ctx.fillRect((x+k)*S,y*S,.7*S,4*S)}if(label)T(label,al==="left"?x:x+w,y-5,8,col||"#d9c7a3",al)}
// text that belongs to the scene: drawn into the frame before the dither, so it takes the same pixel texture and colour grade
function worldText(){
 if(ARC){const k=(rt-ARC.t0);if(k>4.6)ARC=null;else{o.globalAlpha=c01(k/.6)*c01((4.6-k)/1);castText(ARC.name,LW/2,(ST&&(ST.kr||ST.ff)?40:ST&&ST.ph==="intro"?13:30)+LB*LBH,13,"dim");o.globalAlpha=1}}
 const w=WORDS[0];if(w&&w.born){const age=rt-w.born,pop=age<.14?lerp(1.8,1,age/.14):1+.03*Math.sin(age*18)*Math.exp(-age*2.5),al=age>w.dur-.25?c01((w.dur-age)/.25):1,px=w.size*.92;
  o.save();o.globalAlpha=al;o.translate(LW/2,LH*w.y);cwFont(px);const tw=o.measureText(cwT(w.t)).width,fit=Math.min(1,LW*.88/Math.max(1,tw));o.scale(pop*fit,pop*fit);
  castText(w.t,0,0,px,w.col);o.restore();WSUB=w.sub?{t:w.sub,y:LH*w.y+px*.62*pop*fit,al,c:w.sc}:null}else WSUB=null}
let WSUB=null;
// cast-metal lettering: dark carved depth below, a lit upper edge, a face that darkens toward its foot
// headline lettering for the big callouts (MISFIRE!, BROADSIDE!, round titles): one straight style, never tilted
// [family, weight, size factor, letter spacing (em), uppercase, treatment] — 4, the 16-bit pixel face, is the one in use
const CWS=[['"IM Fell English SC",serif','',1,0,0,'cast'],['"Pirata One",serif','',1,.02,0,'cast'],['Cinzel,serif','700',.84,.08,0,'cast'],['"Bebas Neue",sans-serif','',1.12,.07,1,'flat'],['"Press Start 2P",monospace','',.5,.02,1,'pix'],['"Grenze Gotisch",serif','700',.98,.01,0,'cast'],['"Stardos Stencil",serif','700',.92,.05,1,'ink'],['VT323,monospace','',1.3,.03,0,'pix']],
 CW=CWS[(()=>{try{const v=localStorage.getItem("bs-cw");return v==null||v===""?4:+v}catch(e){return 4}})()]||CWS[4];
function cwFont(px){o.font=`${CW[1]?CW[1]+" ":""}${Math.round(px*CW[2])}px ${CW[0]}`;try{o.letterSpacing=`${(CW[3]*px*CW[2]).toFixed(1)}px`}catch(e){}}
try{document.fonts.load(`${CW[1]||400} 40px ${CW[0]}`)}catch(e){}
function cwT(t){return CW[4]?t.toUpperCase():t}
function castText(t,x,y,px,kind,al="center"){t=cwT(t);const P=kind==="green"?["#d6e3c6","#93ad78","#3c5430","#0b1308"]:kind==="red"?["#ecd2c4","#c47e66","#6a2e22","#180806"]:kind==="dim"?["#efe6d2","#c9b996","#6a5c44","#140c06"]:["#f0e2c0","#d1a964","#7a4e1e","#180b04"];
 cwFont(px);o.textAlign=al;o.textBaseline="middle";o.lineJoin="round";const u=Math.max(.35,px/60),M=CW[5];
 if(M==="flat"){o.save();o.shadowColor="rgba(0,0,0,.85)";o.shadowBlur=px*.35;o.shadowOffsetY=px*.04;o.fillStyle=P[3];o.fillText(t,x,y);o.shadowColor=P[1];o.shadowBlur=px*.5;o.shadowOffsetY=0;o.globalAlpha*=.45;o.fillStyle=P[1];o.fillText(t,x,y);o.restore();o.fillStyle=P[0];o.fillText(t,x,y);o.save();o.globalAlpha*=.55;o.fillStyle=P[1];o.fillText(t,x,y);o.restore();o.letterSpacing="0px";return}
 if(M==="pix"){const d=Math.max(2,Math.round(px*.07));o.fillStyle=P[3];for(const [a,b] of [[-1,0],[1,0],[0,-1],[0,1],[d,d],[d+1,d]])o.fillText(t,x+a,y+b);
  const g=o.createLinearGradient(0,y-px*.4,0,y+px*.4);g.addColorStop(0,P[0]);g.addColorStop(.48,P[0]);g.addColorStop(.48,P[1]);g.addColorStop(1,P[1]);o.fillStyle=g;o.fillText(t,x,y);o.letterSpacing="0px";return}
 if(M==="ink"){o.fillStyle="rgba(0,0,0,.7)";o.fillText(t,x+u*1.2,y+u*1.8);o.lineWidth=Math.max(1.5,px*.1);o.strokeStyle=P[3];o.strokeText(t,x,y);o.fillStyle=P[1];o.fillText(t,x,y);o.save();o.globalAlpha*=.35;o.fillStyle=P[0];o.fillText(t,x,y-u*.6);o.restore();o.letterSpacing="0px";return}
 o.fillStyle=P[3];for(let d=4;d>=1;d--)o.fillText(t,x+d*u*.35,y+d*u);o.lineWidth=Math.max(1.2,px*.07);o.strokeStyle=P[3];o.strokeText(t,x,y);
 o.fillStyle=P[0];o.fillText(t,x,y-u*.8);const g=o.createLinearGradient(0,y-px*.4,0,y+px*.36);g.addColorStop(0,P[0]);g.addColorStop(.42,P[1]);g.addColorStop(1,P[2]);o.fillStyle=g;o.fillText(t,x,y);o.letterSpacing="0px"}
function tagText(t,x,y,col){T(t,x,y,8.5,col)}
// repairs: green motes rise off the hull in the world, and little pixel crosses float up over the ship with the points it got back
const HEALS=[];
function healFx(id,n){HEALS.push({id,n,t:rt});tone(660,.18,"sine",.03,.4);tone(880,.22,"sine",.025,.4,.12);tone(1320,.3,"sine",.015,.5,.24);
 const m=shipM(id),v=V_(id);if(!m)return;const S=SHIPT[v.t]||WS,I=S.info;
 for(let i=0;i<26+n*4;i++){const z=I.ZB+2+Math.random()*(I.ZS-I.ZB-4),q=M.ap(m,[(Math.random()-.5)*2*S.HX(z,I.DECK),I.DECK+.5+Math.random()*2,z]),l=1.4+Math.random()*1.4;
  P.push({p:q,v:[(Math.random()-.5)*.4,1.4+Math.random()*1.8,(Math.random()-.5)*.4],life:l,max:l,col:[150,230,140],sz:.12+Math.random()*.08,grow:0,g:0,kind:"heal",ph:Math.random()*9})}}
function healDraw(){if(!CAM)return;for(let i=HEALS.length;i--;){const h=HEALS[i],k=(rt-h.t)/2.2;if(k>=1){HEALS.splice(i,1);continue}const m=shipM(h.id);if(!m)continue;const q=project(M.ap(m,[0,26,2]));if(!q)continue;
  const al=c01(k*6)*c01((1-k)*3),px=Math.max(1,Math.round(S)),cr=(x,y,u)=>{x=Math.round(x*S);y=Math.round(y*S);ctx.fillStyle="#0b1308";ctx.fillRect(x-u*px-px,y-u*3*px-px,(2*u+1)*px+2*px,(6*u+1)*px+2*px);ctx.fillRect(x-u*3*px-px,y-u*px-px,(6*u+1)*px+2*px,(2*u+1)*px+2*px);
   ctx.fillStyle="#9fd486";ctx.fillRect(x-u*px,y-u*3*px,(2*u+1)*px,(6*u+1)*px);ctx.fillRect(x-u*3*px,y-u*px,(6*u+1)*px,(2*u+1)*px)};
  ctx.globalAlpha=al;for(let j=0;j<3;j++){const kk=(k*1.4+j*.33)%1;ctx.globalAlpha=al*c01((1-kk)*3)*c01(kk*8);cr(q[0]+(j-1)*9+Math.sin(rt*3+j)*1.5,q[1]-6-kk*22,j===1?1.6:1)}
  ctx.globalAlpha=al;T(`+${h.n}`,clamp(22,q[0]+12,LW-12),q[1]-20-k*10,10,"#bcd3a6","left");ctx.globalAlpha=1}}
function hud(){
 const inGame=ST&&ST.ph!=="lobby"&&!(FIN&&FIN.lose&&time-FIN.t0>1.9),bot=LB*LBH;
 if(inGame&&ST.kr){if(!FIN)krHud(bot)}
 else if(inGame&&ST.ff){ffPort();ffShield();bzRedDraw();bzAimDraw();if(!FIN)ffHud(bot);ffTags();healDraw()}
 else if(inGame&&ST.sh.length===2){const me=meShip()||ST.sh[0],th=rivalOf(me),vm=V_(me.id),vt=V_(th.id);
  hullBar(8,LH-12-bot,70,vm.hp/HP,`${me.id===ME?"YOU":shipName(me).toUpperCase()} ${Math.round(vm.hp)}`,colOf(me));if(me.st>=2&&ST.ph!=="rev")T(`🔥 ${me.st} in a row · next ×${streakMult(me.st+1).toFixed(1)}`,8,LH-26-bot,8,"#ffb040","left");
  hullBar(LW-78,LH-12-bot,70,vt.hp/HP,`${shipName(th).toUpperCase()} ${Math.round(vt.hp)}`,colOf(th),"right");if(th.st>=2&&ST.ph!=="rev")T(`🔥 ${th.st} in a row`,LW-8,LH-26-bot,8,"#ffb040","right");
  if(vm.emo&&rt-vm.emoT<2.5)T(vm.emo,44,LH-38-bot,11,"#fff2d0");if(vt.emo&&rt-vt.emoT<2.5)T(vt.emo,LW-44,LH-38-bot,11,"#fff2d0");
  if(ST.ph==="cat"||ST.ph==="q"){const left=phLeft();T(String(Math.ceil(left/1000)),LW/2,12,16,left<(ST.ph==="cat"?3000:5000)?"#d27a62":"#f0e0c0")}}
 // name tags over the mastheads (crisp)
 if(inGame&&(ST.sh.length===2||(ST.kr&&(SHOT.k==="k_est"||SHOT.k==="shoulder")))&&CAM&&!FIN&&!ARC&&ST.ph!=="intro"){const me=meShip()||ST.sh[0];
  // name tags over the mastheads in wide shots, fading out as the camera closes in
  for(const s of ST.sh){if(s===me&&SHOT.k==="shoulder")continue;const m=shipM(s.id);if(!m)continue;const top=M.ap(m,[0,31,2]),al=c01((Math.sqrt(d2(top,CAM.eye))-30)/14);if(al<.05)continue;const q=project(top);if(!q||q[1]<6)continue;
   ctx.globalAlpha=al;const x=clamp(30,q[0],LW-30);tagText(s.id===ME?"YOU":shipName(s),x,q[1],colOf(s));if(ST.ph==="cat"&&s.c&&s!==me)tagText("✓ bet",x,q[1]+9,"#ffd860");if(ST.ph==="q"&&s!==me)tagText(`bet ${s.conf}${s.a?" ✓":""}`,x,q[1]+9,"#ffb040");ctx.globalAlpha=1}}
 if(WSUB){ctx.globalAlpha=WSUB.al;T(WSUB.t,LW/2,WSUB.y,12,WSUB.c||"#f3e4c0");ctx.globalAlpha=1}
 if(H&&H.solo&&ST&&ST.ph==="rev"&&!FIN)T("tap to skip",LW/2,LH-9,8,"#a8946c","center");
 {const m=netWait();if(m){ctx.fillStyle="#000b";ctx.fillRect((LW/2-110)*S,40*S,220*S,15*S);T(m,LW/2,47.5,9,"#ffd890","center")}}
 if(!RD)T("Broadside needs WebGL, which this browser has turned off.",LW/2,LH/2,10,"#d89c88")}
// the countdown stands still while the duel is held for a reconnecting player
function phLeft(){return ST&&ST.hold?(ST.left||0):Math.max(0,phDeadline-now())}
let HIDAT=0;document.addEventListener("visibilitychange",()=>{if(document.hidden){HIDAT=now();return}if(HIDAT&&now()-HIDAT>1500){BALLS.length=0;P.length=0;WORDS.length=0}HIDAT=0});
function netWait(){if(!ST||H&&H.solo||ST.ph==="lobby"||ST.ph==="over")return"";
 if(!H&&(hostLostAt||now()-lastStAt>5000))return"Waiting for the captain's ship…";
 if(ST.hold){const s=ST.sh.find(x=>x.id===ST.hold);return ST.hold===ME||(ST.hold==="host"&&H)?"Reconnecting…":s?`Waiting for ${shipName(s)} to reconnect…`:"Waiting for the captain's ship…"}return""}
// solo: tap the battle to skip the rest of a reveal (scores are already settled; the ships catch up)
function skipRev(){if(H&&H.solo&&FIN&&(FIN.kr||FIN.ff)&&!FIN.shown&&time-FIN.t0>.6){FIN.shown=1;gameOver(FIN.st);return}if(!H||!H.solo||!ST||ST.ph!=="rev"||FIN)return;TIMERS.forEach(clearTimeout);TIMERS.length=0;BALLS.length=0;WORDS.length=0;TS=1;
 if(ST.rd===1&&NAV.mode==="line"){navToOrbit();H.turnAt=now()}H.nextAt=Math.min(H.nextAt,now()+250)}
$('c').addEventListener("pointerdown",skipRev);
// ---------------- input
addEventListener("keydown",e=>{if(e.target.tagName==="INPUT"||e.ctrlKey||e.metaKey||e.altKey||!ST)return;
 if(ST.ph==="cat"){const k="1234567890".indexOf(e.key);if(k>=0){e.preventDefault();pick(k+1)}}
 else if(ST.ph==="q"&&myAns==null&&e.key.length===1&&!$('inp').disabled&&document.activeElement!==$('inp'))$('inp').focus()});
$('bDaily').onclick=()=>{ambience();soloGame(true)};$('bPractice').onclick=()=>openSetup("practice");
// phones: keep the answer box in view when the on-screen keyboard opens
{const keep=()=>{if(document.activeElement===$('inp'))try{$('inp').scrollIntoView({block:'center'})}catch(e){}};$('inp').addEventListener('focus',()=>setTimeout(keep,300));(window.visualViewport||window).addEventListener('resize',()=>setTimeout(keep,50))}
$('bCust').onclick=openCustom;$('bLog').onclick=()=>{renderLog();show("log")};$('lgDone').onclick=()=>show("home");$('cCust').onclick=openCustom;$('czDone').onclick=()=>{show(czBack);setShot("demo")};$('bHost').onclick=()=>openSetup("host");$('sBack').onclick=()=>show("home");$('sGo').onclick=()=>{ambience();setupGo()};
$('cBotP').onclick=()=>hostAddBot();$('cBotM').onclick=hostDropBot;$('cStart').onclick=()=>{ambience();hostStart()};
$('cLeave').onclick=()=>{leaveGame();show("home");lobbyList()};
$('cCopy').onclick=async()=>{const v=$('cLink').value;let ok=false;try{await navigator.clipboard.writeText(v);ok=true}catch(e){}
 if(!ok){const i=$('cLink');i.focus();i.select();try{ok=document.execCommand("copy")}catch(e){}}$('cCopy').textContent=ok?"Copied!":"Select and copy";clearTimeout(window.__cpT);window.__cpT=setTimeout(()=>{$('cCopy').textContent=gotClaude?"Copy code":"Copy link"},1800)};
$('cLink').onfocus=()=>$('cLink').select();if(gotClaude){$('cCopy').textContent="Copy code";$('cShareN').textContent="Send this code to a friend: they tap Join a duel and type it in."}
$('bJoin').onclick=()=>{lobbyList();show("join");if(!$('jForm').hidden&&matchMedia("(pointer:fine)").matches)$('jCode').focus()};$('jBack').onclick=()=>show("home");
$('jForm').onsubmit=e=>{e.preventDefault();ambience();joinLobby($('jCode').value.toLowerCase().replace(/[^a-z]/g,"").slice(0,4))};
$('oHome').onclick=()=>{leaveGame();show("home");lobbyList()};
$('oAgain').onclick=()=>{if(!H)return;const fresh=bankSet(H.sel||ALLC,Math.floor(Math.random()*1e9),true);
 if(H.solo)return soloGame(false,{src:H.src,qs:fresh,label:H.daily?"Mixed":H.label,sel:H.sel});
 H.qs=fresh;H.qs0=null;ST.ph="lobby";delete ST.win;delete ST.sunk;for(const s of ST.sh)Object.assign(s,blank());ST.sh=ST.sh.filter(s=>!s.gone);resetBattle();setLobbyPresence();pushState()};
$('oCopy').onclick=async()=>{try{await navigator.clipboard.writeText($('share').textContent);$('oCopy').textContent="Copied"}catch(e){$('oCopy').textContent="Select and copy"}};
// full screen where the browser allows it (not inside every frame, not on iPhone)
{const fe=document.documentElement,B=$('fsB'),on=()=>document.fullscreenElement||document.webkitFullscreenElement;
 if(document.fullscreenEnabled||document.webkitFullscreenEnabled){B.hidden=false;
  B.onclick=()=>{try{const r=on()?(document.exitFullscreen||document.webkitExitFullscreen).call(document):(fe.requestFullscreen||fe.webkitRequestFullscreen).call(fe,{navigationUI:"hide"});if(r&&r.catch)r.catch(()=>{})}catch(e){}};
  const lab=()=>{B.textContent=on()?"Exit full screen":"Full screen"};document.addEventListener("fullscreenchange",lab);document.addEventListener("webkitfullscreenchange",lab)}}
let prevView="home";$('help').onclick=()=>{if(VIEW==="howto")return;prevView=VIEW;show("howto")};$('hClose').onclick=()=>show(prevView==="howto"?null:prevView);
$('motB').textContent=CALM?"Screen shake: off":"Screen shake: on";$('motB').onclick=()=>{CALM=!CALM;$('motB').textContent=CALM?"Screen shake: off":"Screen shake: on";try{localStorage.setItem("bs-calm",CALM?"1":"0")}catch(e){}};
// ---------------- music: an original shanty tune on a squeezebox, with bass and a frame drum. It plays in port and in the
// menus, and fades away while the guns are talking.
const MEL=[[62,1],[62,1],[65,1],[67,1],[69,2],[69,1],[67,1],[65,2],[62,2],[64,2],[60,2],[62,1],[62,1],[65,1],[67,1],[69,2],[72,1],[69,1],[67,2],[64,2],[62,4],
 [69,2],[69,2],[72,1],[69,1],[67,1],[65,1],[67,2],[67,2],[69,1],[67,1],[65,1],[64,1],[65,2],[69,2],[67,2],[64,2],[62,2],[60,2],[62,4]],
 BAS=[38,38,36,36,38,38,36,38,41,41,36,36,38,33,36,38];
let MUS={on:true,g:null,next:0,step:0,mi:0,mt:0};try{MUS.on=localStorage.getItem("bs-music")!=="0"}catch(e){}
function mnote(m,t,d,v,kind){const f=440*Math.pow(2,(m-69)/12),g=AC.createGain();g.connect(MUS.g);
 if(kind==="sq"){const lp=AC.createBiquadFilter();lp.type="lowpass";lp.frequency.value=1700;lp.connect(g);for(const dt of[-6,6]){const o=AC.createOscillator();o.type="square";o.frequency.value=f;o.detune.value=dt;o.connect(lp);o.start(t);o.stop(t+d+.08)}
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.03);g.gain.setValueAtTime(v,t+d*.7);g.gain.exponentialRampToValueAtTime(.0001,t+d+.06)}
 else{const o=AC.createOscillator();o.type="triangle";o.frequency.value=f;o.connect(g);o.start(t);o.stop(t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d)}}
function mdrum(t,v){const o=AC.createOscillator(),g=AC.createGain();o.frequency.setValueAtTime(110,t);o.frequency.exponentialRampToValueAtTime(48,t+.18);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+.25);o.connect(g).connect(MUS.g);o.start(t);o.stop(t+.3)}
function musicTick(){if(!live()){MUS.next=0;return}if(!MUS.g){MUS.g=AC.createGain();MUS.g.gain.value=0;MUS.g.connect(bus().comp)}
 const want=MUS.on&&VIEW&&VIEW!=="naming"?1:0,t=AC.currentTime;MUS.g.gain.setTargetAtTime(want*.9,t,want?1.2:.5);if(!want&&MUS.g.gain.value<.01){MUS.next=0;return}
 const E=60/(104*(ST&&ST.bz&&ST.ph!=="lobby"&&ST.ph!=="over"?1.08+.05*Math.min(5,ST.heat||0):1))/2;if(MUS.next<t)MUS.next=t+.1;
 while(MUS.next<t+.35){const s=MUS.step%64,tt=MUS.next;
  if(MUS.mt<=0){const[n,d]=MEL[MUS.mi%MEL.length];mnote(n,tt,d*E*.92,.032,"sq");MUS.mt=d;MUS.mi++}MUS.mt--;
  if(s%4===0)mnote(BAS[(s>>2)%16],tt,E*1.8,.07,"tri");if(s%4===0)mdrum(tt,s%8===0?.12:.07);
  MUS.step++;MUS.next+=E}}
setInterval(musicTick,90);
function gfxLabel(){$('gfx').textContent="Graphics: "+GFX.pick}gfxLabel();
$('gfx').onclick=()=>{GFX.pick={auto:"high",high:"low",low:"auto"}[GFX.pick]||"auto";GFX.hi=GFX.pick==="auto"?gfxAuto():GFX.pick==="high";try{localStorage.setItem("bs-gfx",GFX.pick)}catch(e){}gfxLabel()};
$('music').textContent=MUS.on?"Music: on":"Music: off";$('music').onclick=()=>{MUS.on=!MUS.on;$('music').textContent=MUS.on?"Music: on":"Music: off";try{localStorage.setItem("bs-music",MUS.on?"1":"0")}catch(e){}unlock()};
$('mute').onclick=()=>{muted=!muted;$('mute').textContent=muted?"Sound: off":"Sound: on";try{localStorage.setItem("bs-muted",muted?"1":"0")}catch(e){}if(muted){if(AC)AC.suspend()}else{unlock();tone(660,.12,"triangle",.05)}};
try{if(localStorage.getItem("bs-muted")==="1"){muted=true;$('mute').textContent="Sound: off"}}catch(e){}
function lobbyList(){const el=$('lob');el.innerHTML="";const acc=accessMsg(),blocked=!ROOM||CANJOIN===false;$('jForm').hidden=blocked;
 if(!ROOM){$('jMsg').textContent=acc;$('bJoin').textContent="Join a duel";return}const hosts=ROOM.peers().filter(p=>{const h=p.presence&&p.presence.host;return!p.sameTab&&h&&typeof h.code==="string"&&(!h.play||(MYBY&&Array.isArray(h.who)&&h.who.includes(MYBY)))});
 const head=document.createElement("div");head.className="lh";head.textContent=hosts.length?(hosts.some(p=>p.presence.host.play)?"Your duel":"Open duels"):`${Math.max(0,ROOM.peers().filter(p=>!p.sameTab).length)} other sailors in port`;el.append(head);
 const mine_=hosts.some(p=>p.presence.host.play),open=hosts.filter(p=>!p.presence.host.play).length;$('bJoin').textContent=mine_?"Rejoin your duel":open?`Join a duel (${open})`:"Join a duel";
 $('jMsg').textContent=acc||(hosts.length?"Tap a duel to board it, or type the captain's code.":"No open duels yet. When a friend hosts one it shows up here, or type their duel code.");
 for(const p of hosts){const h=p.presence.host,d=document.createElement("div");d.className="lob";const a=document.createElement("span");const nm=cleanName(h.nm)||(p.by&&names[p.by])||"A captain";
  a.textContent=`${nm}'s duel · ${Number(h.n)||1}/${MAXS}${h.label?" · "+String(h.label).slice(0,40):""}`;const b=document.createElement("button");b.className="btn";b.textContent=h.play?"Rejoin":Number(h.n)>=MAXS?"Full":"Join";b.disabled=blocked||(!h.play&&Number(h.n)>=MAXS);if(h.play)a.textContent=`${nm}'s duel · still under way`;b.onclick=()=>{ambience();joinLobby(String(h.code).replace(/[^a-z]/g,"").slice(0,8))};d.append(a,b);el.append(d)}}
demoDamage();
dailyLabel();
caps();netNote();if(!MYNAME)openNaming();/*SIM*/requestAnimationFrame(loop);
