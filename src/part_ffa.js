// ---------------- FREE-FOR-ALL: three to six ships, each aims in secret at one rival before the question; last ship afloat wins
// Targets stay with the host (H.tg) until the reveal. Volleys land in answer order, so a ship sunk by a faster rival never fires.
// The reveal: about five seconds on one volley (your own, or the one that sank you), then the whole round again from overhead.
const PCOL=["#c9a55c","#c47c66","#7d9cb8","#8ea878","#a58bb0","#6fa59c","#c2819e","#cbc2a4"],PCOLF=PCOL.map(h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255));
const FFHP=n=>[30,30,30,30,28,26,25,24,23][Math.min(8,n)]||23,FF_R=n=>34+n*3.5+Math.max(0,n-6)*3,FFA=5000,FFB=10000;
// every cannonball has this chance to miss: a little luck in every broadside
// a race against the other captains: of everyone who answered right, the fastest never misses, the slowest has a 15% chance per ball, and the rest fall in between
const ffMiss=(s,R)=>{const i=R.indexOf(s);return R.length<2||i<0?0:.15*i/(R.length-1)};
// brace: instead of aiming, a ship braces for as many balls as it wagered; each of those has this chance to glance off. Twice a match.
const FFGLANCE=.7,FFBRACES=2;
const FFKEYS=["dn","out","srd","kb","tg","kills","nf","wst","dl","gl","brc","br","brf","bk","gb","bgl","rk","self","ls","lsn","brk","cc","mk","ccr","mfd","red","ds"];
const ffOn=()=>!!(ST&&ST.ff&&ST.ph!=="lobby");
const ffLive=st=>st.sh.filter(s=>!s.out&&!s.bye);
const seatOf=s=>ST?ST.sh.findIndex(x=>x.id===s.id):-1;
// fleet colours are dealt afresh every match (seeded by the match id, so every screen agrees): a renamed captain can't be picked out by last game's colour
let CPERM=null,CPE=null;
function colIx(s){const i=Math.max(0,seatOf(s)),e=ST&&ST.e||0;if(CPE!==e){CPE=e;const r=rng(e|0),p=PCOL.map((_,i)=>i);for(let k=p.length-1;k>0;k--){const j=Math.floor(r()*(k+1));[p[k],p[j]]=[p[j],p[k]]}CPERM=p}return CPERM[i%PCOL.length]}
let PMODE="kr";try{const v=localStorage.getItem("bs-mode");if(v==="ff"||v==="bz")PMODE=v}catch(e){}
function setMode(m){PMODE=m==="ff"||m==="bz"?m:"kr";try{localStorage.setItem("bs-mode",PMODE)}catch(e){}if(H&&ST&&ST.ph==="lobby"&&!H.solo){ST.md=PMODE;pushState()}}
// ---- host
function ffStartShips(){for(const s of ST.sh){for(const k of FFKEYS)delete s[k];if(ST.ff)Object.assign(s,{dn:0,out:0,srd:0,kb:"",tg:"",kills:0,brc:0})}H.tg={};H.lastTg={};H.hitBy={}}
// a bot leans toward whoever hit it last round, a rival it can finish, and the strongest hull
function ffBotAim(s,r){const L=ffLive(ST).filter(x=>x!==s);if(!L.length)return"";{const n=(H.hitBy[s.id]||[]).length,f=hullOf(s)/ST.fh;if((s.brc||0)<FFBRACES&&(n>=2||(n>=1&&f<.45))&&r()<.5)return"BR"}const hl=x=>hullOf(x),mx=Math.max(...L.map(hl)),mn=Math.min(...L.map(hl)),pv=H.hitBy[s.id]||[];
 const w=L.map(x=>1+(pv.includes(x.id)?1.6:0)+(hl(x)===mn&&hl(x)<=ST.fh*.33?1.2:0)+(hl(x)===mx?.6:0));let k=r()*w.reduce((a,b)=>a+b,0);for(let i=0;i<L.length;i++){k-=w[i];if(k<=0)return L[i].id}return L[L.length-1].id}
function ffAimOk(id,tg){if(tg==="BR"&&ST.bz)return false;if(tg==="BR"){const s=ST.sh.find(x=>x.id===id);return!!(s&&!s.out&&(s.brc||0)<FFBRACES)}const t=ST.sh.find(x=>x.id===tg);return!!(t&&t.id!==id&&!t.out&&!t.bye)}
function ffDefaultAim(s){const p=H.lastTg[s.id];if(p!=="BR"&&ffAimOk(s.id,p))return p;const L=ffLive(ST).filter(x=>x!==s);return L.length?L[Math.floor(Math.random()*L.length)].id:""}
function ffResolve(q){const order=ffLive(ST).sort((a,b)=>(a.ms<0)-(b.ms<0)||a.ms-b.ms);H.hitBy={};
 const rem={};for(const s of ST.sh){Object.assign(s,{nf:0,wst:0,dl:0,gl:0,br:0,brf:0,bk:0,gb:0,bgl:0,ftf:0});if(s.out||s.bye){s.tg="";Object.assign(s,{txt:"",ok:0,ms:-1,dmg:0,miss:0,mult:1});continue}
  const A=H.ans[s.id];s.txt=A?A.txt:"";s.ms=A?Math.round(A.ms):-1;s.ok=A&&judgeQ(A.txt,q)?1:0;s.tg=H.tg[s.id]||ffDefaultAim(s);H.lastTg[s.id]=s.tg;
  if(s.ok){s.st=(s.st||0)+1;s.mult=streakMult(s.st);s.dmg=Math.round(s.conf*s.mult);s.miss=0;s.tms+=s.ms;s.lg.push(s.dmg)}
  else{s.st=0;s.mult=1;s.dmg=0;s.miss=Math.max(1,Math.round(s.conf*.3));s.duds+=s.conf;s.lg.push(-s.conf)}
  if(s.tg==="BR"){s.brc=(s.brc||0)+1;if(s.ok)rem[s.id]=s.br=s.conf;else s.brf=1}}
 // answer order uses this round's times, which the loop above has only just filled in
 order.sort((a,b)=>(a.ms<0)-(b.ms<0)||a.ms-b.ms);
 // first to fire: when every captain afloat answers right, the fastest one aiming at a rival gets two extra balls
 if(order.length>=2&&order.every(s=>s.ok&&s.ms>=0)){const f=order.find(s=>s.tg!=="BR");if(f){f.ftf=1;f.dmg+=FTF;if(f.lg.length)f.lg[f.lg.length-1]+=FTF}}
 const RIGHT=order.filter(s=>s.ok&&s.ms>=0);
 for(const s of order){if(s.tg==="BR")continue;if(s.out){s.nf=1;continue}const t=ST.sh.find(x=>x.id===s.tg);if(!t||!s.ok)continue;if(t.out||t.bye){s.wst=1;continue}
  // the first balls into a braced ship meet the brace (70% glance off); the rest may miss if the shooter answered late
  const pm=ffMiss(s,RIGHT);let d=0,bk=0,gb=0,gl=0;for(let k=0;k<s.dmg;k++){if(rem[t.id]>0){rem[t.id]--;bk++;if(Math.random()<FFGLANCE)gb++;else d++}else if(Math.random()<pm)gl++;else d++}
  Object.assign(s,{dl:d,gl,bk,gb});t.bgl+=gb;s.pts+=d;s.hits+=d;t.dn+=d;if(!d)continue;(H.hitBy[t.id]=H.hitBy[t.id]||[]).push(s.id);if(t.dn>=ST.fh){t.out=1;t.srd=ST.rd;t.kb=s.id;s.kills++}}
 // whatever brace was never used patches the hull: one point for every braced ball that didn't come, never past the starting hull
 for(const s of ST.sh){s.heal=0;if(s.out||!(rem[s.id]>0))continue;const h=Math.min(rem[s.id],s.dn||0);if(h>0){s.heal=h;s.dn-=h}}}
function ffRank(st){return[...st.sh].sort((a,b)=>(b.id===st.win)-(a.id===st.win)||(a.bye||0)-(b.bye||0)||(a.out||0)-(b.out||0)||(a.out&&b.out?(b.srd||0)-(a.srd||0):(a.dn||0)-(b.dn||0))||b.pts-a.pts||a.tms-b.tms)}
// the reveal plan: every volley that went off this round, in answer order, spread across the overhead window
function ffVolleys(st){return[...st.sh].filter(s=>!s.bye&&(!s.out||s.srd===st.rd)&&!s.nf&&s.tg&&s.tg!=="BR").sort((a,b)=>(a.ms<0)-(b.ms<0)||a.ms-b.ms).map(s=>({id:s.id,tg:s.tg,ok:s.ok,wst:s.wst,n:s.ok?s.dmg:s.conf,dl:s.dl||0,gl:s.gl||0,bk:s.bk||0,gb:s.gb||0}))}
const ffSunk=st=>st.sh.filter(s=>s.out&&s.srd===st.rd&&!s.bye).sort((a,b)=>(a.ms<0)-(b.ms<0)||a.ms-b.ms);
function ffPlan(st){if(st.bz)return bzPlan(st);const t0=900+(st.wait||0),L=ffVolleys(st),step=Math.min(1500,8200/Math.max(1,L.length));L.forEach((v,i)=>{v.at=t0+FFA+700+i*step});return{list:L,total:t0+FFA+FFB+300+ffSunk(st).length*SINKD,ff:{t0}}}
// ---- client: the reveal
let FFAIM="",FLOATS=[];
function ffFeat(st,L){const me=st.sh.find(s=>s.id===ME);if(me&&me.tg==="BR"){const k=L.filter(v=>v.tg===ME&&v.ok&&!v.wst).sort((a,b)=>b.n-a.n)[0];if(k)return k}if(me){const m=L.find(v=>v.id===ME);if(m)return m;if(me.out&&me.srd===st.rd){const k=L.find(v=>v.id===me.kb);if(k)return k}}
 return L.filter(v=>v.ok&&!v.wst).sort((a,b)=>b.n-a.n)[0]||L[0]||null}
function onRevFF(st){if(st.bz)return onRevBZ(st);const plan=ffPlan(st),t0=plan.ff.t0,me=st.sh.find(s=>s.id===ME),bm=!!(me&&me.tg==="BR"&&!me.bye),f=bm?null:ffFeat(st,plan.list);REVN=0;FLOATS=[];
 for(const s of st.sh)V_(s.id).hatch=s.br&&s.id!==ME?{t0:time-9}:null;
 // each ship's hull after this round is a floor: balls take it down to there and no further; it sinks when that floor is zero
 for(const s of st.sh){const v=V_(s.id);v.fl=hullOf(s)-(s.heal||0);if(v.hp<v.fl)v.hp=v.fl;v.bsh=s.br||0;v.ba=0}
 const shields=()=>{for(const s of st.sh)V_(s.id).bsh=s.br||0};
 if(bm)ffBraceScene(st,me,t0);
 else if(f){const o={f:f.id,t:f.tg},k=ffPovPick();later(()=>setShot(k,true,{...o,own:k==="v_inc"?null:f.id}),Math.max(0,t0-450));later(()=>ffVolley(st,f,1),t0);
  }
 else setShot("ff_top",false,{dur:1.4});
 // everyone glides up to the overhead together, on the host's clock
 later(()=>{setShot("ff_top",false,{dur:2,keep:1});shields()},t0+FFA);
 for(const v of plan.list)later(()=>ffVolley(st,v,0,v===f),v.at);
 // near the end of the overhead, ships with brace to spare patch their hulls
 for(const s of st.sh)if(s.heal>0)later(()=>ffHeal(s),t0+FFA+FFB-2600);
 // then, once the overhead is done, each ship that went down this round gets its scene, and everyone watches
 ffSunk(st).forEach((s,i)=>{const at=t0+FFA+FFB+i*SINKD;later(()=>setShot("v_sink",false,{dur:1.3,id:s.id,an:Math.random()*6.28}),at);later(()=>ffSinkScene(st,s),at+1100)});
 later(()=>ffSettle(st),plan.total-500)}
// ---- the featured volley is filmed from one angle in the pool, a fresh one each round
const FF_POV=["f_chase","v_deck","v_port","v_water","f_side","v_inc","f_gun","f_quarter","f_mast","f_bird","i_tele","i_wide"];let POVL="";
function ffPovPick(){const L=FF_POV.filter(k=>k!==POVL);return POVL=L[Math.floor(Math.random()*L.length)]}
function ffPov(k,a){if(k==="v_sink"){const p=LAY[SHOT.id];if(!p)return{eye:[0,30,60],tgt:[0,0,0],fov:50};const an=(SHOT.an||0)+a*.07;return{eye:[p.x+Math.cos(an)*38,11+a*.3,p.z+Math.sin(an)*38],tgt:[p.x,6.5,p.z],fov:50}}
 if(k==="v_brace"){const id=SHOT.v,I=sw(id).info,s=SHOT.sg||1,zc=(I.ZB+I.ZS)/2;return{eye:loc(id,[s*(18-a*.5),I.DECK+3.4,zc+4-a*.7]),tgt:loc(id,[s*1.2,I.PY+.4,zc+1-a*.3]),fov:46}}
 const g=dg(),S=sw(g.f),I=S.info;
 // on deck: standing behind your guns, looking over the rail
 if(k==="v_deck"){const z=(I.ZB+I.ZS)/2+a*.25;return{eye:loc(g.f,[g.sf*(S.HX(z,I.DECK)-3),I.DECK+3.4,z]),tgt:V.add(g.pt,[0,5,0]),fov:60}}
 // gun port: just behind a muzzle, framed by the hatch
 if(k==="v_port"){const z=S.PORTS[1%S.PORTS.length];return{eye:loc(g.f,[g.sf*(S.HX(z,I.PY)+.7),I.PY+1.1,z+2.4]),tgt:V.add(g.pt,[0,4,0]),fov:34}}
 // waterline: low on the sea between the ships, the balls arcing overhead
 if(k==="v_water"){const P=V.lp(g.pf,g.pt,.32);return{eye:wet(V.add(P,[g.n[0]*9,1.4,g.n[2]*9])),tgt:V.add(V.lp(g.pf,g.pt,.8),[0,9-a*.6,0]),fov:62}}
 // incoming: from behind the target, the volley flying at the lens
 return{eye:V.add(g.pt,[g.d[0]*42+g.n[0]*13,15,g.d[2]*42+g.n[2]*13]),tgt:V.add(V.lp(g.pt,g.pf,.5),[0,4,0]),fov:50}}
// the gun-port hatch: a dark wooden frame drawn under the HUD while the camera looks out of the port
let PORTA=0,PORTR=0;
function ffPort(){PORTA+=((SHOT.k==="v_port"&&!BL?1:0)-PORTA)*Math.min(1,(rt-PORTR)*7);PORTR=rt;if(PORTA<.02)return;
 const w=ctx.canvas.width,h=ctx.canvas.height,m=Math.round(Math.min(w,h)*.11),x0=Math.round(m*1.4),y0=m,x1=w-x0,y1=h-Math.round(m*1.2),u=Math.max(1,Math.round(S));
 ctx.save();ctx.globalAlpha=PORTA;ctx.beginPath();ctx.rect(0,0,w,h);ctx.rect(x0-2*u,y0-2*u,x1-x0+4*u,y1-y0+4*u);ctx.clip("evenodd");
 ctx.fillStyle="#0b0705";ctx.fillRect(0,0,w,h);ctx.fillStyle="#1c120a";for(let y=3*u;y<h;y+=7*u)ctx.fillRect(0,y,w,u);
 ctx.fillStyle="#4a3119";ctx.fillRect(x0-6*u,y0-6*u,x1-x0+12*u,4*u);ctx.fillRect(x0-6*u,y1+2*u,x1-x0+12*u,4*u);ctx.fillRect(x0-6*u,y0-6*u,4*u,y1-y0+12*u);ctx.fillRect(x1+2*u,y0-6*u,4*u,y1-y0+12*u);
 ctx.fillStyle="#7a6650";for(const[x,y]of[[x0-5*u,y0-5*u],[x1+3*u,y0-5*u],[x0-5*u,y1+3*u],[x1+3*u,y1+3*u]])ctx.fillRect(x,y,2*u,2*u);ctx.restore()}
// ---- brace: the camera holds on your ship while the gun-port lids slam shut, one after another
function ffBraceScene(st,me,t0){const L=ffLive(st).filter(s=>s.id!==ME),sg=L.length?sideToward(ME,L[0].id):1,ok=!!me.br;
 later(()=>setShot("v_brace",true,{v:ME,own:ME,sg}),Math.max(0,t0-450));
 later(()=>{if(ok){V_(ME).hatch={t0:time,snd:1};word("BRACE!",`hatches shut · ${plural(me.br,"cannonball")} braced`,"gold",44,2.6)}},t0);
 if(!ok)later(()=>{bad();word("FAILED TO BRACE","wrong answer · the hatches stay open","red",40,2.6)},t0+700)}
const HT0=.45,HTK=.2;
function lidAng(h,k){return sstep(c01((time-h.t0-HT0-k*HTK)/.22))}
// a lid per hull band and side: its outer face matches the band, so a shut port disappears into the hull; the inside is red
const LIDB={};function lidBuf(S,band,sd){const k=S.name+band+sd;if(!LIDB[k]){const out=(S.BAND&&S.BAND[band])||[.66,.48,.17];
 LIDB[k]=RD.upload(mkM(m=>{m.bx(sd*.03,-.35,0,.05,.7,.76,out);m.bx(-sd*.02,-.35,0,.04,.68,.72,[.58,.1,.06]);for(const y of[-.14,-.56])m.bx(sd*.06,y,0,.02,.05,.76,[.1,.09,.08])}))}return LIDB[k]}
function ffHatches(){if(!RD||!ST||!ST.ff||ST.ph!=="rev")return;
 for(const s of ST.sh){const v=V_(s.id),h=v.hatch;if(!h||v.sinkT)continue;const m=shipM(s.id);if(!m)continue;const S=sw(s.id),I=S.info,P=S.PORTS,n=P.length,y1=I.PY+.32,band=bandOf(s.id);
  // the lids shut bow to stern, one after another
  P.forEach((z,k)=>{const u=lidAng(h,k);if(h.snd&&u>.95&&k>=(h.ks||0)){h.ks=k+1;noise(.07,.12,500);tone(80+k*4,.1,"triangle",.05)}
   for(const sd of[-1,1]){const x=sd*(S.HX(z,y1)+.04),cl=Math.atan2(S.HX(z,I.PY-.3)-S.HX(z,y1),.62),a=lerp(1.2,cl,u);RD.draw(lidBuf(S,band,sd),M.ch(m,M.T(x,y1,z),M.Rz(sd*a)))}});
}}
// ---- seven ways to go down, each a short scene in the ship's own frame, the same for everyone watching
const SINKS=[["settle","goes down"],["capsize","capsizes"],["keg","blows up · the powder magazine"],["split","breaks in two"],["bow","plunges bow first"],["stern","slides under stern first"],["burn","burns to the waterline"],["whirl","is dragged into the maelstrom"]],SINKD=6800;
const PULL={};// ships the whirlpool has hold of: their position overrides the sailing layout
function sinkPick(id,rd){if(AR&&AR.spin)return 7;let h=(rd||1)*7919;for(const c of String(id))h=(h*31+c.charCodeAt(0))>>>0;return h%7}
function sinkScene(id,k){const v=V_(id);if(!LAY[id]||v.ks||v.hide)return;if(AR&&AR.spin)k=7;if(k===7)return whirlSink(id);const S=sw(id),I=S.info,T0=time,sd=k%2?1:-1,kind=SINKS[k][0],dk=(a,b,c)=>c01((a-b)/(c-b)),W=(x,y,z)=>M.ap(shipM(id),[x,y,z]);
 const brk=(ax,ry,gap)=>{v.split={cz:-1+Math.random()*2,ax:0,ry:0,gap:0,to:[ax,ry,gap],t0:time}};
 const blast=(q,big)=>{addDebris(q,[0,1,0],big?40:18,1);crack();crunch(0,1);splash([q[0],0,q[2]],24,1.6);shake=Math.max(shake,id===ME?7:3.5);flash=Math.max(flash,big?.3:.1);if(big){boom(1.2);noise(1.6,.4,180)}
  for(let i=0;i<(big?70:24);i++){const f=big?1.6:1;P.push({p:[...q],v:[(Math.random()-.5)*14*f,2+Math.random()*12*f,(Math.random()-.5)*14*f],life:.7+Math.random()*.7,max:1.4,col:[255,140+Math.random()*90,50],sz:.5+Math.random()*.7,grow:2,g:2,kind:"fire"})}
  for(let i=0;i<(big?26:10);i++)P.push({p:[...q],v:[(Math.random()-.5)*4,2+Math.random()*3,(Math.random()-.5)*4],life:4.5,max:4.5,col:[55,50,46],sz:1.3,grow:2.4,g:-.2,kind:"smoke",sd:Math.random()})};
 const groan=()=>{tone(55,1.8,"sawtooth",.05,.5);noise(2.2,.25,240)};
 v.sinkT=time;v.sinkSp={settle:1.1,keg:1.5,split:1.3}[kind]||1;v.boost=1;const pose=!["settle","keg","split"].includes(kind);
 const ev={settle:[[.1,groan]],capsize:[[.2,groan],[1.5,()=>splash(W(sd*7,I.WL,0),30,1.8)],[2.4,()=>{column(W(sd*12,0,-4));column(W(sd*12,0,6))}]],
  keg:[[.2,()=>{tone(900,.5,"square",.02,.3);noise(.5,.08,3000)}],[.75,()=>{blast(W(0,I.DECK+1,-1),1);brk(.32,.55,4.5)}],[1.6,groan]],
  split:[[.25,()=>{crack();blast(W(0,I.DECK,0),0);brk(.6,.18,1.4)}],[1.2,groan]],
  bow:[[.2,groan],[1.6,()=>column(W(0,0,I.ZB))]],stern:[[.2,groan],[1.6,()=>column(W(0,0,I.ZS))]],
  burn:[[.05,()=>{noise(2.5,.2,900);tone(80,2,"sawtooth",.03,.6)}],[3.2,groan]]}[kind].map(e=>({t:e[0],f:e[1]}));
 v.ks=(v2,dt)=>{const a=time-T0;for(const e of ev)if(!e.done&&a>=e.t){e.done=1;e.f()}
  const L=v.split;if(L){const q=sstep(c01((time-L.t0)/.7));L.ax=L.to[0]*q;L.ry=L.to[1]*q;L.gap=L.to[2]*q}
  if(pose){if(a>6.6){v.hide=1;return}
   if(kind==="capsize"){v.heel=sd*172*sstep(dk(a,.3,3.3));v.pitch=0;v.sink=1.5*sstep(dk(a,.3,3.3))+Math.pow(dk(a,3.4,6.6),1.6)*16}
   else if(kind==="bow"||kind==="stern"){const g=kind==="bow"?-1:1;v.pitch=g*56*sstep(dk(a,.4,3.6));v.heel=sd*6*dk(a,0,3);v.sink=2*dk(a,.2,2)+Math.pow(dk(a,2.2,6.6),1.4)*22}
   else{v.heel=sd*7*dk(a,0,5);v.pitch=-3*dk(a,0,5);v.sink=Math.pow(dk(a,.6,6.6),1.25)*11.5;if(a<5.8&&Math.random()<.95)for(let i=0;i<3;i++){const z=I.ZB+2+Math.random()*(I.ZS-I.ZB-4),q=W((Math.random()-.5)*2*S.HX(z,I.DECK),I.DECK+.6,z);if(q[1]<waveH(q[0],q[2],time)+.35)continue;
     P.push({p:q,v:[(Math.random()-.5),2+Math.random()*3,(Math.random()-.5)],life:.6+Math.random()*.5,max:1.1,col:[255,130+Math.random()*90,40],sz:.5+Math.random()*.5,grow:1.6,g:-1,kind:"fire"});if(Math.random()<.35)P.push({p:V.add(q,[0,2,0]),v:[(Math.random()-.5)*.6,1.5,(Math.random()-.5)*.6],life:4,max:4,col:[45,40,38],sz:1,grow:2,g:-.15,kind:"smoke",sd:Math.random()})}}}}}
function ffVolley(st,v,feat,rep){const s=st.sh.find(x=>x.id===v.id),t=st.sh.find(x=>x.id===v.tg);if(!s||!t||!LAY[s.id]||!LAY[t.id])return;
 const mine=s.id===ME,atMe=t.id===ME,who=mine?"You":shipName(s),whom=atMe?"you":shipName(t),col=PCOLF[colIx(s)],sp=feat?120:55,o={col,hx:PCOL[colIx(s)],ov:!feat,rp:!!feat};
 if(feat){if(v.wst)word("TOO LATE!",`${atMe?"you were":whom+" was"} already going down`,"dim",40,1.8);
  else if(v.ok&&!v.dl&&v.gb){if(atMe)good();else if(mine)bad();word("BRACED!",`${atMe?"you shrug":whom+" shrugs"} off ${mine?"your":who+"'s"} volley · ${v.gb} glanced`,"gold",42,1.8)}
  else if(v.ok){if(mine)good();word("BROADSIDE!",`${who} ${mine?"hit":"hits"} ${whom} · ${v.n>v.dl?`${v.dl} of ${v.n} hit`:plural(v.dl,"hit")}${v.gb?` · ${v.gb} glanced`:""}`,"green",42,1.6)}
  else{if(mine)bad();word("MISFIRE!",`${who} ${mine?"miss":"misses"} ${whom} · wrong answer`,"red",42,1.6)}}
 // the misses are scattered through the volley; the hits strike the hull
 if(v.ok&&!v.wst){const bk=Math.min(v.bk||0,v.n),A=shuffle([...Array(bk)].map((_,k)=>k<(v.gb||0)?"g":"h")),B=shuffle([...Array(v.n-bk)].map((_,k)=>k<(v.gl||0)?"m":"h")),pat=[...A,...B];let h=0;
  for(let k=0;k<v.n;k++){const c=pat[k],bc=k<bk?1:0;if(c==="h"){const j=++h;later(()=>shot(s.id,t.id,k,j===v.dl,v.dl,{...o,bc,pop:j===v.dl&&!feat?`−${v.dl}`:null}),150+k*sp)}
   else if(c==="g")later(()=>shot(s.id,t.id,k,false,v.dl,{...o,bc,gla:1}),150+k*sp);else later(()=>missShot(s.id,t.id,k,0,o),150+k*sp)}}
 else if(v.ok){for(let k=0;k<Math.min(v.n,6);k++)later(()=>missShot(s.id,t.id,k,0,o),150+k*sp)}
 else{const ms=s.miss||1;for(let k=0;k<v.n;k++)later(()=>k<ms?missShot(s.id,t.id,k,0,{...o,pop:k===0&&!feat?"miss":null}):dud(s.id,t.id,k),150+k*sp)}}
function ffGlance(b){const p=b.b,v=LAY[b.to]?V_(b.to):null;if(v)v.bfl=time;const c=LAY[b.to]?[LAY[b.to].x,0,LAY[b.to].z]:p,out=V.nz([p[0]-c[0],0,p[2]-c[2]]),fd=V.nz([b.b[0]-b.a[0],0,b.b[2]-b.a[2]]);
 for(let i=0;i<14;i++)P.push({p:[...p],v:[out[0]*(2+Math.random()*5)+(Math.random()-.5)*4,1+Math.random()*4,out[2]*(2+Math.random()*5)+(Math.random()-.5)*4],life:.5,max:.5,col:[255,225,110],sz:.13,grow:0,g:5,kind:"spark"});
 P.push({p:[...p],v:[0,0,0],life:.2,max:.2,col:[255,230,130],sz:1,grow:12,g:0,kind:"shock"});
 const L=7+Math.random()*7,dx=out[0]*.75+fd[0]*.5,dz=out[2]*.75+fd[2]*.5,nb=[p[0]+dx*L,0,p[2]+dz*L];nb[1]=waveH(nb[0],nb[2],time);
 BALLS.push({a:[...p],b:nb,t:0,dur:.45+L/60,h:2+Math.random()*2,to:null,from:b.from,plop:1,ov:b.ov,col:b.col});
 tone(1500+Math.random()*300,.09,"triangle",.03,.5);tone(720,.14,"square",.012,.6);noise(.06,.05,4200)}
function ffSink(id){const v=V_(id);if(v.sinkT)return;if(AR&&AR.spin&&LAY[id]&&!v.hide)return whirlSink(id);v.sinkT=time;v.sinkSp=1.2;v.boost=1}
function ffSinkScene(st,s){const k=sinkPick(s.id,st.rd),kb=st.sh.find(x=>x.id===s.kb),me=s.id===ME;sinkScene(s.id,k);
 word(me?"YOU'RE SUNK!":"SUNK!",`${me?"you":shipName(s)} ${SINKS[k][1]}${kb?` · sunk by ${kb.id===ME?"you":shipName(kb)}`:""}`,"red",36,3.2,.24);if(me){bad();hitFeel(12)}else if(kb&&kb.id===ME)good()}
function ffHeal(s){const v=V_(s.id);v.fl=hullOf(s);v.hp=Math.min(ST&&ST.fh||HP,v.hp+s.heal);healFx(s.id,s.heal);if(s.id===ME)word("REPAIRED",`unused brace repairs ${plural(s.heal,"point")} of hull`,"green",36,2)}
function ffSettle(st){for(const s of st.sh){const v=V_(s.id);v.hp=hullOf(s);if(s.out)ffSink(s.id)}}
function ffRows(st,R_){if(st.bz)return bzRows(st,R_);const me=meShip(),rows=[...st.sh].filter(s=>!s.bye&&(!s.out||s.srd===st.rd)).sort((a,b)=>(b===me)-(a===me)||(a.ms<0)-(b.ms<0)||a.ms-b.ms);
 for(const s of rows){const d=document.createElement("div");d.className=(s.ok&&!s.nf&&!s.wst&&s.dl?"ok":"no")+" ffr";d.style.borderLeft=`4px solid ${colOf(s)}`;const a=document.createElement("span"),q=document.createElement("q"),b=document.createElement("em");
  a.append(`${s.id===ME?"You":shipName(s)}: `);q.textContent=s.txt?`“${s.txt}”`:"no answer";a.append(q,s.ok?" ✓":" ✗");
  const t=st.sh.find(x=>x.id===s.tg),tn=t?(t.id===ME?"you":shipName(t)):"";
  const gx=s.gb?` · ${s.gb} glanced`:"";
  if(s.tg==="BR"){b.textContent=s.ok?"braced":"failed to brace";if(s.ok){b.style.color="#ffd25e";d.className="ok ffr"}}
  else b.textContent=s.nf?"sunk before firing":!t?"":s.wst?`→ ${tn} · too late`:s.ok&&!s.dl?`→ ${tn} · ${s.gb?`0 of ${s.dmg} hit${gx}`:`all ${s.gl} missed`}`:s.ok?`→ ${tn} · ${s.gl||s.gb?`${s.dl} of ${s.dmg} hit`:plural(s.dl,"hit")}${gx}${s.mult>1?` ×${s.mult.toFixed(1)}`:""}${s.ftf?" · first to fire":""}`:`→ ${tn} · missed`;
  d.append(a,b);R_.append(d)}}
// ---- client: the aim picker, shown with the powder
// the target picker: the name-and-hull list in the top left grows and slides to the middle of the battle; tap a ship to lock it in,
// and it slides back. The right panel keeps one line: the target, and a way to change it.
let AIMV=0,AIMT=null,FFBRD=0;
function ffAimUI(st){const el=$('aim'),me=meShip();el.innerHTML="";el.hidden=!st.ff;if(!st.ff){aimClose(1);return}el.className="aim aimln";
 if(!me||me.out){el.textContent=me?"You're sunk. Watching the fight.":"Watching the fight";aimClose(1);return}
 const L=ffLive(st).filter(s=>s.id!==ME);if(FFAIM==="BR"&&(FFBRD!==st.rd||(me.brc||0)>=FFBRACES))FFAIM="";if(FFAIM!=="BR"&&!L.some(s=>s.id===FFAIM))FFAIM=L.length?L[Math.floor(Math.random()*L.length)].id:"";
 const t=st.sh.find(s=>s.id===FFAIM),locked=!!(myPick||me.c);
 if(FFAIM==="BR"){const b=document.createElement("b");b.style.color="#ffd25e";b.textContent="Bracing";el.append(b)}
 else if(t){const b=document.createElement("b");b.style.color=colOf(t);b.textContent=shipName(t);el.append("Target: ",b)}
 if(!locked){const c=document.createElement("button");c.type="button";c.textContent="Change";c.onclick=()=>aimOpen(ST);el.append(c)}}
function aimRows(st){const R_=$('tgRows'),me=meShip();R_.innerHTML="";
 for(const s of st.sh){const b=document.createElement("button");b.type="button";b.className="tr";b.style.setProperty("--c",colOf(s));const gone=s.bye||s.out,mine=s.id===ME;
  if(gone)b.classList.add("gone");if(mine)b.classList.add("me");b.disabled=gone||mine;b.classList.toggle("on",s.id===FFAIM&&!gone&&!mine);
  let nm=mine?"You":shipName(s);if(nm.length>12)nm=nm.slice(0,11)+"…";const n=document.createElement("span");n.className="nm";n.textContent=nm;b.append(n);
  if(gone){const k=document.createElement("span");k.className="sk";k.textContent=s.bye?"left":"sunk";b.append(k)}
  else{const h=hullOf(s),f=h/(st.fh||HP),br=document.createElement("span"),i=document.createElement("i");br.className="br";i.style.width=Math.round(c01(f)*100)+"%";i.style.background=barCol(f);br.append(i);
   const hn=document.createElement("span");hn.className="hn";hn.textContent=h;if(st.bz&&!mine&&s.mk&&s.mk.length)b.classList.add("mfd");if(st.bz&&me&&(me.mk||[]).includes(s.id)){b.classList.add("mfd");const x=document.createElement("span");x.className="mx";x.textContent="×2";b.append(x)}b.append(br,hn)}
  b.onclick=()=>aimPick(s.id);if(st.bz){b.onpointerenter=()=>{BZRH=s.id};b.onpointerleave=()=>{if(BZRH===s.id)BZRH=""}}R_.append(b)}
 {const h=$('aimOv').querySelector('.tgh');if(h)h.innerHTML=st.bz?`Pick your target<small>${BZAIM/1000} seconds · no pick keeps your last target</small>`:"Pick your target<small>tap a ship · nobody knows until the guns fire</small>"}
 if(st.bz)return;
 // brace for impact: no shot this round; the balls you wagered for, if you answer right, have a 70% chance to glance off
 if(me&&!me.out){const left=FFBRACES-(me.brc||0),b=document.createElement("button");b.type="button";b.className="tr brc";b.disabled=left<=0;b.classList.toggle("on",FFAIM==="BR");
  const n=document.createElement("span");n.className="nm";n.textContent="Brace for impact";const k=document.createElement("span");k.className="bk";k.textContent=left>0?`${left} left`:"used";b.append(n,k);b.onclick=()=>aimPick("BR");R_.append(b)}}
function aimOpen(st){const me=meShip();if(!st||!st.ff||st.ph!=="cat"||!me||me.out||myPick||me.c)return;clearTimeout(AIMT);aimRows(st);const o=$('aimOv');o.hidden=false;AIMV=1;
 // one straight slide from the corner to the middle: work out the scale and offset from the list's own size
 const L=o.firstElementChild,W=o.clientWidth,Hh=o.clientHeight,w=L.offsetWidth,h=L.offsetHeight,k=Math.min(2.05,W*.8/w,Hh*.72/h),x=(W-w*k)/2-L.offsetLeft,y=Hh*.56-h*k/2-L.offsetTop;
 L.style.setProperty("--to",`translate(${x}px,${y}px) scale(${k})`);requestAnimationFrame(()=>requestAnimationFrame(()=>o.classList.add("open")))}
function aimClose(now){const o=$('aimOv');clearTimeout(AIMT);if(!o)return;o.classList.remove("open");if(now||o.hidden){o.hidden=true;AIMV=0;return}AIMT=setTimeout(()=>{o.hidden=true;AIMV=0},480)}
function aimPick(id){if(ST&&ST.bz){if(id==="BR")return;bzPick(id);[...$('tgRows').children].forEach((b,k)=>b.classList.toggle("on",!!(ST.sh[k]&&ST.sh[k].id===FFAIM)));return}const me=meShip(),br=id==="BR";if(!ST||ST.ph!=="cat"||!me||myPick||me.c||!(br?(me.brc||0)<FFBRACES:ffLive(ST).some(s=>s.id===id&&s.id!==ME)))return;FFAIM=id;if(br)FFBRD=ST.rd;tone(620,.05,"square",.025);
 [...$('tgRows').children].forEach((b,k)=>b.classList.toggle("on",b.classList.contains("brc")?br:!!(ST.sh[k]&&ST.sh[k].id===id)));ffAimUI(ST);
 // tell the host straight away (powder 0 = aim only), so the target holds even if the powder timer runs out
 if(H)hostPick(ME,ST.rd,0,id);else if(GR)GR.emit("pick",{rd:ST.rd,c:0,tg:id}).catch(()=>{});
 AIMT=setTimeout(()=>aimClose(),260)}
// the ship your camera looks at over the rail while you answer: your target
function ffThem(me){const L=ST.sh.filter(s=>s.id!==me&&!s.out&&!s.bye);return(L.find(s=>s.id===FFAIM)||L[0]||ST.sh.find(s=>s.id!==me)).id}
// ---- camera: the whole ring from above, your own ship nearest the lens
function ffCam(k,a){const R0=navR(),C=[OC[0],0,OC[1]];
 if(k==="ff_push"){const p=LAY[SHOT.id];if(p){const id=ST&&ST.sh.some(s=>s.id===ME)?ME:ST&&ST.sh[0].id,q=LAY[id],an=q?Math.atan2(q.z-C[2],q.x-C[0]):.8,o=26-a*1.5,h=58-a*3;
  return{eye:[p.x+Math.cos(an)*o,h,p.z+Math.sin(an)*o],tgt:[p.x,2,p.z],fov:50}}k="ff_top"}
 if(k==="ff_ring"){const an=.4+a*.06,r=R0+72;return{eye:[C[0]+Math.cos(an)*r,40-a*.8,C[2]+Math.sin(an)*r],tgt:[C[0],3,C[2]],fov:52}}
 const id=ST&&ST.sh.some(s=>s.id===ME)?ME:ST&&ST.sh[0].id,p=LAY[id],an=p?Math.atan2(p.z-C[2],p.x-C[0]):.8,o=R0*1.05,h=R0*2.3+30+Math.max(0,(ST?ST.sh.length:0)-6)*12;
 return{eye:[C[0]+Math.cos(an)*o,h,C[2]+Math.sin(an)*o],tgt:[C[0]+Math.cos(an)*R0*.1,0,C[2]+Math.sin(an)*R0*.1],fov:52}}
// ---- HUD: every ship in its seat colour with its hull, top left; tags with hull bars over the ships in the overhead
function ffHud(bot){const st=ST,me=meShip();
 if(!AIMV)st.sh.filter(s=>!st.bz||s.id===ME||s.bye||s.out&&(st.ph!=="rev"||V_(s.id).sinkT)).forEach((s,i)=>{const y=10+i*9,v=V_(s.id),gone=s.bye||(s.out&&(st.ph!=="rev"||v.sinkT));let nm=s.id===ME?"You":shipName(s);if(nm.length>12)nm=nm.slice(0,11)+"…";
  ctx.globalAlpha=gone?.42:1;T(nm,6,y,8,colOf(s),"left");if(gone)T(s.bye?"left":"sunk",92,y,8,"#a08a70","right");else ffBar(66,y-1.5,26,v.hp/st.fh);ctx.globalAlpha=1});
 if(me){const vm=V_(me.id);if(me.st>=2&&st.ph!=="rev"&&!me.out&&!st.bz)T(`🔥 ${me.st} in a row · next ×${streakMult(me.st+1).toFixed(1)}`,8,LH-14-bot,8,"#ffb040","left");if(vm.emo&&rt-vm.emoT<2.5)T(vm.emo,44,LH-28-bot,11,"#fff2d0")}
 if(st.ph==="cat"||st.ph==="q"){const left=phLeft();T(String(Math.ceil(left/1000)),LW/2,12,16,left<(st.ph==="cat"?3000:5000)?"#d27a62":"#f0e0c0")}
 if(st.bz&&st.heat&&st.ph!=="over"){const y=st.ph==="q"||st.ph==="cat"?25:12;T(`HEAT ${st.heat}`,LW/2,y,9,"#ff8a3c")}}
function ffBar(x,y,w,f){ctx.fillStyle="#000b";ctx.fillRect((x-.6)*S,(y-.6)*S,(w+1.2)*S,3.6*S);ctx.fillStyle=barCol(f);ctx.fillRect(x*S,y*S,w*c01(f)*S,2.4*S)}
function ffTags(){if(!CAM||FIN||!ST)return;const top=SHOT.k==="ff_top"||SHOT.k==="ff_ring",sh=SHOT.k==="shoulder";if(!top&&!sh)return;const fa=c01((time-SHOT.t0)/.5);
 for(const s of ST.sh){const v=V_(s.id);if(s.bye||(v.sinkT&&time-v.sinkT>3.5))continue;if(sh&&s.id!==FFAIM)continue;const m=shipM(s.id);if(!m)continue;const q=project(M.ap(m,[0,sh?31:24,2]));if(!q||q[1]<8)continue;
  const x=clamp(22,q[0],LW-22),y=q[1]-(sh?0:6);ctx.globalAlpha=fa*(v.sinkT?c01(1-(time-v.sinkT)/3.5):1);
  if(sh){tagText("YOUR TARGET",x,y-9,"#ffd860");tagText(shipName(s),x,y,colOf(s))}else{tagText(s.id===ME?"YOU":shipName(s),x,y,colOf(s));ffBar(x-11,y+4,22,v.hp/ST.fh)}ctx.globalAlpha=1}
 // damage as it lands, in the shooter's colour, rising off the ship it hit
 for(let i=FLOATS.length;i--;){const f=FLOATS[i],k=(rt-f.t)/1.6;if(k>=1){FLOATS.splice(i,1);continue}if(!top)continue;const m=shipM(f.id);if(!m)continue;const q=project(M.ap(m,[0,24,2]));if(!q)continue;
  ctx.globalAlpha=c01((1-k)*2.5);T(f.txt,clamp(22,q[0]+10,LW-12),q[1]-14-k*14,(f.n?11:10)*(1+.3*c01(1-(rt-(f.bump||0))/.12)),f.col,"left");ctx.globalAlpha=1}}
function ffShield(){if(!ST||ST.ph!=="rev"||FIN||!CAM)return;const u=S,ov=SHOT.k==="ff_top";
 for(const s of ST.sh){const v=V_(s.id);if(!s.br)continue;v.ba=(v.ba||0)+((ov&&v.bsh>0&&!v.sinkT?1:0)-(v.ba||0))*Math.min(1,(rt-(v.bat||rt))*2.2);v.bat=rt;if(v.ba<.02)continue;
  const m=shipM(s.id);if(!m)continue;const S2=sw(s.id),I=S2.info,y=I.DECK+.4,fl=v.bfl?c01(1-(time-v.bfl)/.4):0,Q=[];
  for(const sd of[1,-1])for(let i=0;i<=16;i++){const t=i/16,z=sd>0?lerp(I.ZB,I.ZS,t):lerp(I.ZS,I.ZB,t),q=project(M.ap(m,[sd*(S2.HX(z,y)+.35),y,z]));if(!q){Q.length=0;break}Q.push(q)}
  if(Q.length<34)continue;ctx.save();ctx.globalAlpha=v.ba;ctx.beginPath();Q.forEach((q,i)=>i?ctx.lineTo(q[0]*u,q[1]*u):ctx.moveTo(q[0]*u,q[1]*u));ctx.closePath();
  ctx.shadowColor="rgba(255,205,80,.9)";ctx.shadowBlur=(5+fl*6)*u;ctx.strokeStyle=`rgba(255,222,120,${.42+fl*.45})`;ctx.lineWidth=Math.max(1,1.2*u);ctx.stroke();ctx.stroke();ctx.restore();
  const top=project(M.ap(m,[0,24,2]));if(top&&v.bsh>0){ctx.globalAlpha=v.ba;T(String(v.bsh),clamp(12,top[0],LW-12),top[1]-19,12,"#ffd25e");ctx.globalAlpha=1}}}
// ---- finale and results
function onOverFF(st){const w=st.sh.find(s=>s.id===st.win),L=w?ffLive(st).filter(s=>s.id!==w.id).map(s=>s.id):[],last=!L.length;FIN={t0:time,st,win:st.win,ff:1,shown:0,end:4.4};WORDS.length=0;CS=null;for(const s of st.sh)if(s.out)ffSink(s.id);
 if(w){setShot("k_sole",false,{v:w.id,dur:2});word(last?"LAST SHIP AFLOAT":"THE GUNS FALL SILENT",w.id===ME?(last?"you alone sail home":"your hull held best · now finish them"):`${shipName(w)} ${last?"alone sails home":"held the strongest hull"}`,"gold",42,3,.6);if(w.id===ME)good()}
 else{setShot("ff_top",false,{dur:2});word("ALL SOULS LOST","no one survives","red",40,2.6)}
 if(w&&L.length){FIN.cs=L;FIN.end=99}}
// the dip to black, the set piece, the winner alone on the water, then the results
function ffFin(a){const F=FIN;if(F.cs&&!F.csOn&&a>3.1){F.csOn=1;later(()=>{if(FIN!==F)return;csScene(F.st,F.st.sh.find(s=>s.id===F.win),F.cs);F.end=a+.3+CS.dur+3.6},240);setShot("cs","fade")}
 if(CS&&F.csOn){const t=time-CS.t0;csStep(t);if(t>CS.dur&&!F.alone){F.alone=1;const w=CS.w;setShot("k_sole",false,{v:w.id,dur:2.2});word("LAST SHIP AFLOAT",w.id===ME?"you alone sail home":`${shipName(w)} alone sails home`,"gold",42,3.2,.6);if(w.id===ME)good()}}
 if(a>F.end&&!F.shown){F.shown=1;gameOver(F.st)}}
function gameOverFF(st){const me=st.sh.find(s=>s.id===ME),w=st.sh.find(s=>s.id===st.win),n=st.sh.length,rank=ffRank(st),pos=me?rank.indexOf(me)+1:0,last=ffLive(st).length<=1,kb=me&&me.kb?st.sh.find(s=>s.id===me.kb):null,nm=s=>s.id===ME?"you":shipName(s);
 logGame(st,me,null,w);let head;if(!w)head="All souls lost";else if(me)head=w===me?(last?"Last ship afloat":"Victory · strongest hull"):me.out?"Sunk":"Outlasted";else head=`${shipName(w)} wins`;
 const sank=me&&me.kills?` · sank ${plural(me.kills,"ship")}`:"";
 $('oH').textContent=head;$('oS').textContent=me?`${w?"":"No one survives · "}${ordN(pos)} of ${n} · dealt ${me.pts}${sank}${me.out?` · sunk in round ${me.srd}${kb?" by "+nm(kb):""}`:""}${st.forfeit&&w===me?" · the rest fled":""}`:rank.map(s=>shipName(s)).join(" · ");if(me&&w===me)fanfare();
 const L=$('oList');L.innerHTML="";rank.forEach(s=>{const d=document.createElement("div");d.style.borderLeftColor=colOf(s);const a=document.createElement("span");
  a.textContent=`${shipName(s)}${s.id===ME&&shipName(s)!=="You"?" (you)":""}${s.id===st.win?" ⚓":s.out?" ☠":""}`;const b=document.createElement("em");
  b.textContent=`${s.bye?"left":s.out?`sunk round ${s.srd}`:`hull ${hullOf(s)}`} · dealt ${s.pts}${s.kills?` · sank ${s.kills}`:""}`;d.append(a,b);L.append(d)});
 if(me){const tok=me.lg.map(v=>v>0?`+${v}`:v<0?`−${-v}`:"·"),lines=[tok.slice(0,5).join(" "),tok.slice(5).join(" ")].filter(Boolean);
  const res=w===me?(last?`Last ship afloat of ${n}`:`Strongest hull of ${n}`):me.out?`Sunk in round ${me.srd} · ${ordN(pos)} of ${n}`:`${ordN(pos)} of ${n} · hull ${hullOf(me)}`;
  $('share').textContent=`Broadside · ${st.bz?"Blitz":"Free-for-all"} · ${DAYLBL}\n${(st.bz?[tok.slice(0,8).join(" "),tok.slice(8,16).join(" "),tok.slice(16,24).join(" ")+(tok.length>24?` +${tok.length-24} more`:"")].filter(Boolean):lines).join("\n")}\n${res}${me.kills?` · sank ${me.kills}`:""}`}
 $('share').hidden=!me;$('oAgain').hidden=!H;$('oAgain').textContent=H&&H.solo?"Play again":"Rematch";show("over")}
// ---- the closing set piece: the winner finishes every ship still afloat, a different scene for each number left (1–5).
// After a dip to black the survivors are staged around the arena centre; CS.pos overrides their layout, CS.ev fires on scene time.
let CS=null;
function csLay(L){if(!CS)return;for(const id in CS.pos){const q=CS.pos[id];if(!L[id])continue;const d=q.hd;L[id]={x:q.x,z:q.z,yaw:Math.atan2(-d[0],-d[1]),hd:d,tr:0,sp:q.sp||0,cs:1}}}
const csW=(a,b,y=0)=>[CS.C[0]+CS.F[0]*a+CS.N[0]*b,y,CS.C[1]+CS.F[1]*a+CS.N[1]*b];
function csD(a,b){const l=Math.hypot(a,b)||1;return[(CS.F[0]*a+CS.N[0]*b)/l,(CS.F[1]*a+CS.N[1]*b)/l]}
function csPut(id,a,b,ha,hb,sp){const p=csW(a,b);CS.pos[id]={x:p[0],z:p[2],hd:csD(ha,hb),sp:sp||0}}
// a ball from the winner's broadside into the target, on whichever side faces it
function csFire(from,to,k){const sd=sideToward(from,to),pr=portPos(from,sd,k);if(!pr||!LAY[to])return;const T=sw(to),TI=T.info,mt=shipM(to),hs=sideToward(to,from),
  hz=TI.ZB+3+Math.random()*(TI.ZS-TI.ZB-6),hy=TI.WL+.8+Math.random()*1.6,bl=[hs*T.hx(hz,hy),hy,hz],hit=M.ap(mt,bl),d=Math.hypot(hit[0]-pr.pos[0],hit[2]-pr.pos[2]);
 muzzle(pr.pos,from,.55,M.dir(pr.m,[sd,0,0]));BALLS.push({a:pr.pos,b:hit,bl,t:0,dur:.3+d/100,h:.4+d*.01,to,from,fin:1,n:10})}
const csBroad=(t,from,to,n=10,gap=.1)=>{const E=[];for(let k=0;k<n;k++)E.push([t+k*gap,()=>csFire(from,to,k)]);return E};
const csSink=(t,id,k)=>[t,()=>{const s=FIN.st.sh.find(x=>x.id===id);if(AR&&AR.spin)k=7;sinkScene(id,k);word("SUNK!",`${id===ME?"you":shipName(s||{})} ${SINKS[k][1]}`,"red",30,2.4,.24)}];
// cameras: a chase from behind and above, a low one running ahead and looking back, and fixed set-ups
function csChase(id,back,up,side,ahead){const p=LAY[id];if(!p)return null;const h=[p.hd[0],0,p.hd[1]],n=[-h[2],0,h[0]];
 return{eye:wet([p.x-h[0]*back+n[0]*side,up,p.z-h[2]*back+n[2]*side]),tgt:[p.x+h[0]*ahead,3,p.z+h[2]*ahead],fov:50}}
const csFix=(e,t,fov=48)=>({eye:wet(e),tgt:t,fov});
function csScene(st,w,L){const n=L.length,an=(st.e||1)%628/100;CS={t0:time,w,L,pos:{},C:[OC[0],OC[1]],F:[Math.cos(an),Math.sin(an)],N:[-Math.sin(an),Math.cos(an)],ev:[],n};
 // in the Maelstrom each scene is laid out so the whirlpool sits where it can take the beaten ships without swallowing the winner
 if(AR&&AR.spin){const q=[[0,45],[55,12],[0,0],[0,45]][n-1]||[0,60];CS.C=[SEA.vx[0]-CS.F[0]*q[0]-CS.N[0]*q[1],SEA.vx[1]-CS.F[1]*q[0]-CS.N[1]*q[1]]}
 const W=w.id,ev=CS.ev,at=(t,f)=>ev.push([t,f]);let path,cam,dur;
 if(n===1){// the ram: she gathers way and drives her bow through the last ship's side, which breaks in two
  const X=L[0];csPut(X,0,0,0,1);const ta=6.5,a0=-50,a1=-15;
  path=t=>{let a,sp;if(t<ta){const u=t/ta;a=a0+(a1-a0)*(.5*u+.5*u*u);sp=(a1-a0)*(.5+u)/ta}else{const r=t-ta;a=a1-1.6*(1-Math.exp(-r*4))-(r>3?Math.min(8,(r-3)*1.4):0);sp=r>3?1.4:0}return[a,0,1,0,sp/5]};
  at(ta,()=>{const c=csW(a1+15-4.5,0,3);crunch(0,1);crack();boom(1.3);noise(1.4,.45,200);shake=Math.max(shake,8);flash=Math.max(flash,.12);addDebris(c,[CS.F[0],0,CS.F[1]],34,0);
   for(const id of[W,X]){const v=V_(id);v.hv+=id===X?9:-3}splash([c[0],0,c[2]],30,1.8);word("RAMMED!","","red",44,1.6,.3)});
  ev.push(csSink(ta+.5,X,3));
  cam=t=>t<ta-1.3?csChase(W,26,7,-14,30):csFix(csW(-12,-50,9),csW(-8,0,4),44);dur=15}
 else if(n===2){// pass and rake: a broadside into the first as she goes by, then hard about to rake the second across her stern
  const[X,Y]=L;csPut(X,-5,22,1,0);csPut(Y,48,-30,1,0);const v=6,s1=25,R=18,s2=Math.PI/2*R;
  path=t=>{const d=t*v;if(d<s1)return[-17+d,0,1,0,v/5];if(d<s1+s2){const q=(d-s1)/R;return[8+R*Math.sin(q),-R+R*Math.cos(q),Math.cos(q),-Math.sin(q),v/5]}return[8+R,-R-(d-s1-s2),0,-1,v/5]};
  ev.push(...csBroad(1.4,W,X),csSink(3,X,1),...csBroad(10.4,W,Y,10,.12),csSink(12.2,Y,5));
  cam=t=>t<7?csFix(csW(-28+t*2,74,18),csW(-12+t*2.5,0,3),46):csFix(csW(84,-13,10),csW(38,-31,4),46);dur=17.5}
 else if(n===3){// the circle: she sails a tight ring inside theirs, guns trained outward, and they go down one by one
  const R0=50;L.forEach((id,i)=>{const q=i*1.047;csPut(id,R0*Math.cos(q),R0*Math.sin(q),-Math.sin(q),Math.cos(q))});const R=30,om=.2,q0=-.3;
  path=t=>{const q=q0+om*t;return[R*Math.cos(q),R*Math.sin(q),-Math.sin(q),Math.cos(q),om*R/5]};
  L.forEach((id,i)=>{const tt=(i*1.047-q0)/om-.9;ev.push(...csBroad(tt,W,id,10,.09),csSink(tt+1.5,id,[4,0,2][i]))});
  cam=t=>{const q=4.19+t*.03,c=[10,8];return csFix(csW(c[0]+Math.cos(q)*82,c[1]+Math.sin(q)*82,44),csW(c[0],c[1],0),52)};dur=17}
 else if(n===4){// the powder train: one broadside into a fleet lashed close, and the fire runs from magazine to magazine
  [[-15,-6],[-15,6],[15,-6],[15,6]].forEach((p,i)=>csPut(L[i],p[0],p[1],1,0));const v=4;
  path=t=>[-14+t*v,-62,1,0,v/5];
  ev.push(...csBroad(1.6,W,L[0],10,.1),[3,()=>AR&&AR.spin?word("THE MAELSTROM TAKES THEM","","gold",30,2,.3):word("THE POWDER GOES UP","","gold",30,2,.3)]);[0,1,2,3].forEach((i,j)=>ev.push(csSink(3+j*1.15,L[i],2)));
  cam=t=>{const k=Math.min(1,t/12);return csFix(csW(-48+k*8,-92+k*10,12-k*2),csW(0,-10,5),48)};dur=13.5}
 else{// the gauntlet: she sails down between their lines firing both broadsides, and leaves them burning astern
  const A=[];L.forEach((id,i)=>{const sd=i%2?-1:1,a=-32+i*16;A.push(a);csPut(id,a,sd*19,-1,0)});const v=6.5,a0=-52;
  path=t=>[a0+t*v,0,1,0,v/5];const K=[0,1,3,4,6];
  L.forEach((id,i)=>{const tt=(A[i]-4-a0)/v;ev.push(...csBroad(tt,W,id,8,.08),csSink(tt+1.2,id,K[i%K.length]))});
  cam=t=>t<6.2?csChase(W,52,36,0,40):csChase(W,-48,6,12,-14);dur=Math.max(14,(A[n-1]-4-a0)/v+6)}
 if(AR&&AR.spin){dur+=3;if(n!==3){const c0=cam,last=L[n-1];cam=t=>PULL[last]&&!V_(last).hide?whirlCam(last,t):c0(t)}}CS.path=path;CS.cam=cam;CS.dur=dur;ev.sort((a,b)=>a[0]-b[0]);
 for(const s of st.sh)if(s.out){const v=V_(s.id);v.hide=1}
 csStep(0)}
function csStep(t){const p=CS.path(t);csPut(CS.w.id,p[0],p[1],p[2],p[3],p[4]);for(const e of CS.ev)if(!e.done&&t>=e[0]){e.done=1;e[1]()}}
// the free-for-all tie-breaker reveal: only the ships tied for the strongest hull answered; the fastest right answer takes it
function ffTbRev(st,R_){WORDS.length=0;const me=meShip(),T=st.sh.filter(s=>!s.bye&&(!st.tbset||st.tbset.includes(s.id))).sort((a,b)=>(b.id===st.tbw)-(a.id===st.tbw)||b.ok-a.ok||(a.ms<0)-(b.ms<0)||a.ms-b.ms);
 for(const s of T){const d=document.createElement("div");d.className=s.id===st.tbw?"ok":"no";const a=document.createElement("span"),q=document.createElement("q"),b=document.createElement("em");
  a.append(`${s.id===ME?"You":shipName(s)}: `);q.textContent=s.txt?`“${s.txt}”`:"no answer";a.append(q,s.ok?" ✓":" ✗");b.textContent=s.id===st.tbw?"first right · wins":s.ok?"right, but slower":"wrong";d.append(a,b);R_.append(d)}
 if(SHOT.k!=="ff_top")setShot("ff_top",false,{dur:1.6});const w=st.sh.find(s=>s.id===st.tbw);
 later(()=>{if(w){word(w.id===ME?"YOU TAKE IT":"TIE BROKEN",w.id===ME?"first right answer":`${shipName(w)} answered first`,"gold",40,2.4);if(w.id===ME)good();else if(me&&st.tbset&&st.tbset.includes(ME))bad()}else{word("ALL WRONG","another question","dim",38,2)}},700)}
// the Maelstrom's sinking: the whirlpool takes hold, the ship is drawn round and down the funnel ever faster,
// spun on her own keel and heeled hard into the wall of water, then sucked under at the throat
function whirlSink(id){const v=V_(id),p=LAY[id];if(!p)return;const S=sw(id),I=S.info,T0=time,C=[SEA.vx[0],SEA.vx[1]],r0=Math.max(6,Math.hypot(p.x-C[0],p.z-C[1])),T=5.5+r0/30,a0=Math.atan2(p.hd[1],p.hd[0]);
 let th=Math.atan2(p.z-C[1],p.x-C[0]);const th0=th;v.sinkT=time;v.sinkSp=.001;v.boost=1;
 const ev=[[.15,()=>{tone(55,1.8,"sawtooth",.05,.5);noise(2.2,.25,240)}],[.4,()=>noise(T,.3,160)],[T-1.4,()=>{const q=M.ap(shipM(id),[0,I.WL,(I.ZB+I.ZS)/2]);splash([q[0],0,q[2]],30,1.8);tone(48,2.4,"sawtooth",.05,.6)}]].map(e=>({t:e[0],f:e[1]}));
 PULL[id]={x:p.x,z:p.z,hd:p.hd,sp:0};
 v.ks=(v2,dt)=>{const a=time-T0,u=c01(a/T);for(const e of ev)if(!e.done&&a>=e.t){e.done=1;e.f()}
  if(a>T+.3){v.hide=1;return}
  const r=Math.max(1.2,r0*(1-Math.pow(u,1.5))),om=.25+14/(r+4);th+=om*Math.min(dt,.05)*Math.min(1,a/.8);
  const sp=2*Math.PI*2.2*u*u,al=a0+(th-th0)+sp,hd=[Math.cos(al),Math.sin(al)],x=C[0]+r*Math.cos(th),z=C[1]+r*Math.sin(th);
  PULL[id]={x,z,hd,sp:om*r/5};
  // heel toward the throat: which way that is depends on which side of the keel the centre lies as she spins
  const tc=[C[0]-x,C[1]-z],side=hd[0]*tc[1]-hd[1]*tc[0]>0?1:-1;v.heel+=((side*(8+40*u))-v.heel)*Math.min(1,dt*3);v.hv=0;
  v.pitch=-22*sstep(c01((u-.6)/.4));v.sink=Math.pow(c01((u-.55)/.45),1.4)*16;
  if(Math.random()<dt*30){const q=M.ap(shipM(id),[(Math.random()<.5?-1:1)*(S.HX(0,I.WL)+.3),I.WL,I.ZB+Math.random()*(I.ZS-I.ZB)]);P.push({p:[q[0],waveH(q[0],q[2],time)+.1,q[2]],v:[(Math.random()-.5)*2,1+Math.random()*2.5,(Math.random()-.5)*2],life:1,max:1,col:[210,220,225],sz:.25+Math.random()*.2,grow:.3,g:6,kind:"spray"})}}}
// a view from the rim of the whirlpool, turning slowly, following a ship down the funnel
function whirlCam(id,t){const C=[SEA.vx[0],0,SEA.vx[1]],q=LAY[id];if(!q)return null;const f=Math.atan2(q.z-C[2],q.x-C[0])-.5;if(CS.wf==null)CS.wf=f-t*.12;const g=CS.wf+t*.12;
 return{eye:[C[0]+Math.cos(g)*62,26,C[2]+Math.sin(g)*62],tgt:[q.x*.6+C[0]*.4,-4,q.z*.6+C[2]*.4],fov:50}}

// ---------------- BLITZ: free-for-all at speed. Easy questions on a short clock, no powder to bet. On the reveal every ship that answered
// fires at its target, tightly staggered (slowest first, so the fastest lands the last shot): the fastest right answer hits for 10, the next 7, the rest 5.
// A wrong answer misfires (no shot). When every ship is right the heat rises (faster ships, a second off the clock, faster music,
// tighter volleys). Who broke it pays: when the heat is on, every ship that misses (wrong or no answer) loses 3 hull per heat level.
// no round limit: questions run until one ship is left afloat. BZN is only a safety stop (hull decides) for a fleet that stops answering
// damage by answer order: 10 / 7 / 5 for the rest; once two ships are left it is 10 for the faster right answer, 5 for the slower
const BZMH=10,BZN=40,BZDMG=[10,7,5],BZDMG2=[10,5],BZBRK=3;
// hull by lobby size, so big lobbies still sink down to one ship: 55 for 3-4 ships, 50 for 5, 45 for 6, 42 for 7, 40 for 8
const BZHP=n=>n>=8?40:n===7?42:n===6?45:n===5?50:55;
const bzPay=h=>BZBRK*(h||0);
// the heat explained in one line, for the aim and question panels
function bzHeatLine(h){return`<b>Heat ${h}</b> · every ship was right. Miss this one and you take <b>${bzPay(h)} damage</b>. All right again: heat ${h+1}.`}
const BZAIM=5000,bzTime=h=>Math.max(7000,12000-1000*(h||0)),bzGap=h=>Math.max(70,140-15*(h||0)),BZPL=10;
// aim: what the captain clicked, else the ship they last fired at, else the ship ahead in the circle
function bzAimOf(s){const a=H.tg[s.id],l=H.lastTg[s.id];return a&&ffAimOk(s.id,a)?a:l&&ffAimOk(s.id,l)?l:bzNext(s)}
// pile-on: three or more ships aiming at one ship gives it a last stand (its own shot counts double this round)
function bzLock(){const L=ffLive(ST),n={};for(const s of ST.sh){s.tg=s.out||s.bye?"":bzAimOf(s);H.tg[s.id]=s.tg;s.ls=0;s.lsn=0}for(const s of L)if(s.tg)n[s.tg]=(n[s.tg]||0)+1;for(const s of L){const k=n[s.id]||0;if(k>=3){s.ls=1;s.lsn=k}}}
// a bot leans toward whoever hit it last and a weak hull it could sink for plunder
function bzBotAim(s,r){let L=ffLive(ST).filter(x=>x!==s);{const sf=L.filter(x=>!(x.mk&&x.mk.length));if(sf.length&&sf.length<L.length&&r()<.75)L=sf}if(!L.length)return"";const mk=L.filter(x=>(s.mk||[]).includes(x.id));if(mk.length)return mk.sort((a,b)=>hullOf(a)-hullOf(b))[0].id;const pv=H.hitBy[s.id]||[],mn=Math.min(...L.map(x=>hullOf(x)));
 const w=L.map(x=>1+(pv.includes(x.id)?1.5:0)+(hullOf(x)===mn&&hullOf(x)<=20?1.5:0));let k=r()*w.reduce((a,b)=>a+b,0);for(let i=0;i<L.length;i++){k-=w[i];if(k<=0)return L[i].id}return L[L.length-1].id}
function bzNext(s){const L=ffLive(ST).sort((a,b)=>seatOf(a)-seatOf(b)),i=L.indexOf(s);return i<0||L.length<2?"":L[(i+1)%L.length].id}
function bzResolve(q){const L=ffLive(ST);H.hitBy={};
 for(const s of ST.sh){Object.assign(s,{nf:0,wst:0,dl:0,gl:0,br:0,brf:0,bk:0,gb:0,bgl:0,ftf:0,heal:0,rk:0,self:0,brk:0,cf:0,mult:1,miss:0,dmg:0,ccr:0,mfd:0,ds:0});if(!Array.isArray(s.mk))s.mk=[];s.red=s.mk.length&&!s.out&&!s.bye?1:0;
  if(s.out||s.bye){s.tg="";Object.assign(s,{txt:"",ok:0,ms:-1});continue}
  const A=H.ans[s.id];s.txt=A?A.txt:"";s.ms=A?Math.round(A.ms):-1;s.ok=A&&judgeQ(A.txt,q)?1:0;if(!ffAimOk(s.id,s.tg))s.tg=bzNext(s);H.lastTg[s.id]=s.tg}
 const R=L.filter(s=>s.ok).sort((a,b)=>a.ms-b.ms),all=L.length>=2&&R.length===L.length,h0=ST.heat||0;
 delete ST.cf;ST.heat=all?h0+1:0;ST.hl=!all&&h0>0?h0:0;
 const DT=L.length<=2?BZDMG2:BZDMG;R.forEach((s,i)=>{s.rk=i+1;s.mfd=s.mk.includes(s.tg)?1:0;s.dmg=DT[Math.min(i,DT.length-1)]*(s.ls||s.mfd?2:1);s.st=(s.st||0)+1;s.tms+=s.ms});
 // everyone fires at once, so a ship going down this round still gets its volley off. A ship sunk this round belongs to
 // the fastest right answer among the ships that hit it: that captain gets the sinking and the plunder
 for(const s of R){const t=ST.sh.find(x=>x.id===s.tg);if(!t){s.lg.push(0);continue}
  const d=s.dmg;s.dl=d;s.pts+=d;s.hits+=d;t.dn+=d;s.lg.push(d);(H.hitBy[t.id]=H.hitBy[t.id]||[]).push(s.id)}
 // marked for death: a hit on a ship that nearly sank you lands double and repairs 10 on the spot; the marks are spent
 for(const s of R)if(s.mfd){s.mk=[];const h=Math.min(BZMH,s.dn||0);s.heal=h;s.dn-=h}
 // close call: once a match, a ship that answered right can't be sunk that round. It stays afloat on 1 hull.
 // If it was the fastest right answer, every ship that fired on it is also marked for death by it (ccr 2; a plain save is ccr 1)
 for(const s of R)if(!s.cc&&s.dn>=ST.fh){s.dn=ST.fh-1;s.cc=1;s.ccr=1;if(s===R[0]){s.ccr=2;s.mk=[...new Set(H.hitBy[s.id]||[])].filter(id=>id!==s.id)}}
 // death shot: a red ship (marked for death last round) that sinks this round fires back as it goes down, whether or not it
 // answered right: every ship that hit it takes double what it dealt. It lands after close call, so a close call can't save you from it
 for(const r of L)if(r.red&&r.dn>=ST.fh)for(const s of R)if(s.tg===r.id&&s!==r){const d=2*s.dl;s.ds=(s.ds||0)+d;s.dn+=d}
 for(const t of ST.sh)if(!t.out&&!t.bye&&t.dn>=ST.fh){const k=t.ds&&t.dn-t.ds<ST.fh?ST.sh.find(r=>r.id===t.tg):R.find(s=>s.tg===t.id);t.out=1;t.srd=ST.rd;t.kb=k?k.id:"";if(k)k.kills++}
 // a close call the death shot then sank doesn't count
 for(const t of ST.sh)if(t.out&&t.srd===ST.rd&&t.ccr){t.ccr=0;t.mk=[]}
 // the match is over if fewer than two ships are left: no heat to rise or break
 for(const s of ST.sh)if(s.mk&&s.mk.length)s.mk=s.out||s.bye||s.ccr!==2?[]:s.mk.filter(id=>{const t=ST.sh.find(x=>x.id===id);return t&&!t.out&&!t.bye});
 if(ffLive(ST).length<2){ST.heat=0;ST.hl=0}const pay=bzPay(ST.hl);
 // plunder: every ship you sink repairs 10 of your hull
 for(const s of R){if(s.out)continue;const k=ST.sh.filter(t=>t.out&&t.srd===ST.rd&&t.kb===s.id).length,h=Math.min(BZPL*k,s.dn||0);if(h>0){s.heal=(s.heal||0)+h;s.dn-=h}}
 // who broke it pays: with the heat on, every ship that missed loses 3 hull per heat level (never its last point of hull)
 for(const s of L)if(!s.ok){s.st=0;s.lg.push(0);if(pay&&!s.out){s.brk=1;const k=Math.max(0,Math.min(pay,ST.fh-1-s.dn));s.self=k;s.dn+=k}}}
// the reveal timeline, the same on every screen: right answers fire slowest first so the fastest lands the last shot, misfires after, then any sinkings
function bzPlan(st){const t0=700+(st.wait||0),g=bzGap(st.heat?st.heat-1:0),sh=st.sh.filter(s=>!s.bye&&(!s.out||s.srd===st.rd)&&s.tg),
 R=sh.filter(s=>s.ok).sort((a,b)=>b.ms-a.ms),W=sh.filter(s=>!s.ok&&s.txt).sort((a,b)=>a.ms-b.ms),list=[];
 R.forEach((s,i)=>list.push({id:s.id,tg:s.tg,ok:1,n:s.dl,dl:s.dl,at:t0+i*g}));
 const tw=t0+R.length*g+1000;W.forEach((s,i)=>list.push({id:s.id,tg:s.tg,ok:0,n:3,at:tw+i*g}));
 const hot=st.heat?t0+R.length*g+2300:0,brk=st.hl?Math.max(t0+R.length*g+2300,W.length?tw+W.length*g+900:0):0;
 let t=Math.max(t0+R.length*g+2900,W.length?tw+W.length*g+2200:0,hot?hot+2200:0,brk?brk+3000:0);const DS=[];for(const x of st.sh)if(x.red&&x.out&&x.srd===st.rd)for(const y of st.sh)if(y.ds&&y.ok&&y.tg===x.id)DS.push({id:x.id,tg:y.id,ok:1,n:2*y.dl,dl:2*y.dl});
 const dsAt=t;if(DS.length)t+=4600;const ccAt=t;if(st.sh.some(s=>s.ccr===2))t+=5600;else if(st.sh.some(s=>s.ccr))t+=2600;const sinkAt=t,pl=st.sh.some(s=>s.heal>0);if(ffSunk(st).length)t+=pl?7000:6000;else if(pl)t+=2600;
 return{list,total:t+500,bz:{t0,hot,brk,sinkAt,ccAt,dsAt,DS}}}
function onRevBZ(st){const plan=bzPlan(st),B=plan.bz,me=st.sh.find(s=>s.id===ME);REVN=0;FLOATS=[];BZRED={};for(const s of st.sh)if(s.red)BZRED[s.id]=1;
 for(const s of st.sh){const v=V_(s.id);v.fl=Math.max(s.out?0:1,hullOf(s)-(s.heal||0)+(s.self||0));if(v.hp<v.fl)v.hp=v.fl;v.bsh=0;v.ba=0;v.hatch=null}BZLAST=me&&me.tg||BZLAST;
 bzTop(.8);
 for(const v of plan.list)later(()=>bzVolley(st,v),v.at);
 if(me&&!(me.out&&me.srd!==st.rd)&&!me.bye)later(()=>{if(me.ok){good();word(me.mfd?"MARKED FOR DEATH!":me.ls?"LAST STAND!":"BROADSIDE!",`${ordN(me.rk)} fastest${me.mfd?" · double shot · repair 10":me.ls?" · double shot":""} · ${plural(me.dl,"hit")} on ${shipNameId(me.tg)}`,me.mfd?"red":"green",42,1.5)}
  else if(!me.ok&&me.txt){bad();word("MISFIRE!","wrong answer · no shot","red",42,1.5)}else if(!me.ok)word("NO SHOT","the clock ran out","dim",34,1.3)},B.t0+250);
 if(st.heat)later(()=>{word(`HEAT ${st.heat}`,`every ship right · faster · a miss now takes ${bzPay(st.heat)} damage`,"red",42,2,.2);tone(220,.5,"sawtooth",.04,.4);tone(330,.6,"sawtooth",.03,.4,.12)},B.hot)
 // who broke it pays: name the ships that missed, then burn the hull off each of them
 if(st.hl){const br=st.sh.filter(s=>s.brk),mine=br.some(s=>s.id===ME),nm=br.map(s=>s.id===ME?"you":shipName(s));
  const who=nm.length>2?nm.slice(0,-1).join(", ")+" and "+nm[nm.length-1]:nm.join(" and ");
  later(()=>{word(`HEAT ${st.hl} BROKEN`,`${who} missed · ${br.length>1?"each takes":mine?"you take":"takes"} ${bzPay(st.hl)} damage`,"red",40,2.6,.2);tone(180,.5,"sawtooth",.05,.3);tone(120,.7,"sawtooth",.04,.3,.15);if(mine)bad()},B.brk);
  for(const s of br)later(()=>bzPayFx(st,s),B.brk+500)}
 // death shot: push in on the red ship going down and let it fire back at every ship that hit it
 if(B.DS.length){const r=st.sh.find(s=>s.id===B.DS[0].id),nm=s=>s.id===ME?"you":shipName(s),mine=r.id===ME,hitMe=B.DS.some(v=>v.tg===ME),
   sub=B.DS.map(v=>{const y=st.sh.find(s=>s.id===v.tg);return y.id===ME?`you take ${v.n}`:`${shipName(y)} takes ${v.n}`}).join(" · ");
  later(()=>setShot("ff_push",false,{id:r.id,dur:1}),B.dsAt+200);
  later(()=>{WORDS.length=0;word("DEATH SHOT",`${mine?"you go":nm(r)+" goes"} down firing · ${sub}`,"red",40,2.8,.24);tone(130,.8,"sawtooth",.05,.3);tone(98,1,"sawtooth",.04,.3,.2);if(mine)good();if(hitMe)bad()},B.dsAt+700);
  B.DS.forEach((v,i)=>later(()=>bzVolley(st,v),B.dsAt+1300+i*260));
  later(()=>setShot("ff_top",false,{dur:1.3}),B.dsAt+4000)}
 for(const s of st.sh)if(s.red&&s.out&&s.srd===st.rd)later(()=>{delete BZRED[s.id]},B.sinkAt+900);
 // close call: push in on the ship that should have gone down, then name the ships it has marked for death
 const cs=st.sh.find(s=>s.ccr===2),sv=st.sh.filter(s=>s.ccr),svn=sv.map(s=>s.id===ME?"you":shipName(s)),svw=svn.length>2?svn.slice(0,-1).join(", ")+" and "+svn[svn.length-1]:svn.join(" and ");
 // a plain save (not the fastest answer) is only a short callout, no camera move
 if(sv.length&&!cs)later(()=>{WORDS.length=0;word("CLOSE CALL",`${svw} ${sv.length>1||sv[0].id===ME?"stay":"stays"} afloat · 1 hull`,"gold",36,2.2,.24);tone(300,.4,"triangle",.04,.5);if(sv.some(s=>s.id===ME))good()},B.ccAt+200);
 if(cs){const nm=s=>s.id===ME?"you":shipName(s),mine=cs.id===ME,mk=cs.mk.map(id=>{const t=st.sh.find(x=>x.id===id);return t?nm(t):""}).filter(Boolean),
   who=mk.length>2?mk.slice(0,-1).join(", ")+" and "+mk[mk.length-1]:mk.join(" and ");
  later(()=>setShot("ff_push",false,{id:cs.id,dur:1}),B.ccAt+200);
  later(()=>{WORDS.length=0;word("CLOSE CALL",sv.length>1?`${svw} stay afloat · 1 hull`:`${mine?"you":nm(cs)} answered first and ${mine?"stay":"stays"} afloat · 1 hull`,"gold",40,2.4,.24);tone(300,.4,"triangle",.04,.5);tone(450,.5,"triangle",.03,.5,.15);if(sv.some(s=>s.id===ME))good()},B.ccAt+900);
  if(mk.length)later(()=>{BZRED[cs.id]=1;word("MARKED FOR DEATH",`next round only · ${mine?"your":nm(cs)+"'s"} hit on ${who} lands double · sink ${mine?"you":"it"} and take double back`,"red",36,2.6,.24);tone(140,.7,"sawtooth",.05,.3);tone(105,.9,"sawtooth",.04,.3,.18)},B.ccAt+3300);
  later(()=>setShot("ff_top",false,{dur:1.3}),B.ccAt+5000)}
 const sunk=ffSunk(st);if(sunk.length){const nm=s=>s.id===ME?"you":shipName(s),lost=!ffLive(st).length,
   fx=sunk.find(s=>s.id===ME)||sunk.find(s=>s.kb===ME)||sunk[0];
  // push in on the ship going down (yours, then one you sank, else the first), then back overhead
  later(()=>setShot("ff_push",false,{id:fx.id,dur:1}),B.sinkAt+200);later(()=>setShot("ff_top",false,{dur:1.3}),B.sinkAt+4300);
  sunk.forEach((s,i)=>later(()=>sinkScene(s.id,2),B.sinkAt+900+i*350));
  const sub=sunk.map(s=>{const k=st.sh.find(x=>x.id===s.kb);return k?`${nm(s)} sunk by ${nm(k)}${k.heal?` · ${k.id===ME?"you repair":"repairs"} ${k.heal}`:""}`:nm(s)}).join(" · ");
  later(()=>{const mine=sunk.some(s=>s.id===ME);if(lost)word("ALL SOULS LOST","no one survives","red",40,3.4,.24);else word(mine?"YOU'RE SUNK!":"SUNK!",sub,"red",38,3.2,.24);if(mine){bad();hitFeel(12)}else if(sunk.some(s=>s.kb===ME))good()},B.sinkAt+1500)}
 // plunder: after the sinkings, each ship that sank someone patches its hull
 for(const s of st.sh)if(s.heal>0)later(()=>{const v=V_(s.id);v.fl=hullOf(s);v.hp=Math.min(st.fh,v.hp+s.heal);healFx(s.id,s.heal);FLOATS.push({id:s.id,txt:`+${s.heal}`,col:"#9fd486",t:rt});if(s.id===ME)good()},B.sinkAt+(sunk.length?4700:200));
 later(()=>ffSettle(st),plan.total-500)}
function bzVolley(st,v){const s=st.sh.find(x=>x.id===v.id),t=st.sh.find(x=>x.id===v.tg);if(!s||!LAY[s.id])return;const o={col:PCOLF[colIx(s)],hx:PCOL[colIx(s)],ov:1,bz:1},sp=Math.min(70,560/Math.max(1,v.n||1));
 if(!v.ok){if(t&&LAY[t.id])for(let k=0;k<3;k++)later(()=>dud(s.id,t.id,k),k*110);return}
 if(!t||!LAY[t.id])return;const kill=t.out&&t.srd===st.rd&&t.kb===s.id;
 for(let k=0;k<v.n;k++)later(()=>shot(s.id,t.id,k,k===v.n-1,v.n,{...o,popN:1,kill:kill&&k===v.n-1}),k*sp)}
// a heat breaker pays: fire on its deck, the hull bar drops and the loss floats up over it
function bzPayFx(st,s){const v=V_(s.id),m=shipM(s.id);v.fl=hullOf(s)-(s.heal||0);v.hp=Math.max(v.fl,v.hp-(s.self||0));if(s.self)FLOATS.push({id:s.id,txt:`−${s.self}`,col:"#ff7a3c",t:rt});
 if(m){const I=sw(s.id).info;for(let j=0;j<3;j++){const p=M.ap(m,[(Math.random()-.5)*4,I.DECK+1,I.ZB+(I.ZS-I.ZB)*(.25+.25*j)]);bzBoom(p,[0,1,0],{to:s.id,last:j===2})}}
 if(s.id===ME){shake=Math.max(shake,5);hitFeel(6)}}
// a bigger flash and a tongue of flame out of every gun
function bzFlash(p,dir){FLASH.push({p,until:time+.2});flash=Math.max(flash,.07);const n=GFX.hi?16:8;
 for(let i=0;i<n;i++){const sp=5+Math.random()*12;P.push({p:[...p],v:[dir[0]*sp+(Math.random()-.5)*3,(Math.random()-.2)*3,dir[2]*sp+(Math.random()-.5)*3],life:.25+Math.random()*.25,max:.5,col:[255,150+Math.random()*90,50],sz:.8+Math.random()*.6,grow:2.6,g:-1,kind:"fire"})}}
// every hit lands as a fireball
function bzBoom(p,fd,b){const n=GFX.hi?22:11;for(let i=0;i<n;i++)P.push({p:[...p],v:[fd[0]*(1+Math.random()*4)+(Math.random()-.5)*5,1+Math.random()*5,fd[2]*(1+Math.random()*4)+(Math.random()-.5)*5],life:.5+Math.random()*.5,max:1,col:[255,110+Math.random()*110,40],sz:.7+Math.random()*.6,grow:2.2,g:-1,kind:"fire"});
 shake=Math.max(shake,b.to===ME?3.5:1.6);if(b.last){boom(.9);addDebris(p,fd,3,1)}if(b.kill&&!CALM)TS=.22}
function bzRows(st,R_){if(st.heat||st.hl){const h=document.createElement("div");h.className="heatln";
  h.innerHTML=st.heat?`<b>Heat ${st.heat}</b> · every ship was right. Ships speed up, the clock drops to ${bzTime(st.heat)/1000}s, and a miss now takes <b>${bzPay(st.heat)} damage</b>.`:`<b>Heat ${st.hl} broken</b> · every ship that missed takes <b>${bzPay(st.hl)} damage</b>. The heat starts again from zero.`;R_.append(h)}
 const me=meShip(),rows=[...st.sh].filter(s=>!s.bye&&(!s.out||s.srd===st.rd)).sort((a,b)=>(b===me)-(a===me)||b.ok-a.ok||(a.ms<0)-(b.ms<0)||a.ms-b.ms);
 for(const s of rows){const d=document.createElement("div");d.className=(s.ok&&s.dl?"ok":"no")+" ffr";d.style.borderLeft=`4px solid ${colOf(s)}`;const a=document.createElement("span"),q=document.createElement("q"),b=document.createElement("em");
  a.append(`${s.id===ME?"You":shipName(s)}: `);q.textContent=s.txt?`“${s.txt}”`:"no answer";a.append(q,s.ok?" ✓":" ✗");
  const tn=s.tg===ME?"you":shipNameId(s.tg);b.textContent=s.ok?`${ordN(s.rk)} → ${tn} · ${s.dl} dmg${s.mfd?" (×2 marked)":s.ls?" (×2)":""}${st.sh.some(t=>t.out&&t.srd===st.rd&&t.kb===s.id)?" · sank":""}${s.heal?` · +${s.heal} hull`:""}${s.ccr?" · close call, 1 hull left":""}${s.ds?` · death shot, took ${s.ds}`:""}`:(s.txt?"misfire":"no answer")+(s.brk?` · took ${s.self} heat damage`:"");
  if(s.red&&s.out&&s.srd===st.rd&&st.sh.some(y=>y.ds&&y.tg===s.id))b.textContent+=" · death shot fired";
  d.append(a,b);R_.append(d)}}

// ---- the aim: five seconds over the circle from above. Move the pointer onto a ship (it lights up in its colour) and click it.
// No click keeps the ship you last fired at. The ships keep sailing, so you have to chase them.
// heat border: pixel flames creep in from the bottom corners and up the sides while the heat holds, taller and brighter each level;
// they stay at the edges (the middle of the bottom edge only smoulders) and fade out when the heat breaks. Drawn before the dither, under every HUD element.
let FLK=0,FLT=0;const FLV=[0,.3,.55,.75,.9,1];
function bzFlames(o,bot){const on=ST&&ST.bz&&!FIN&&(ST.ph==="cat"||ST.ph==="q"||ST.ph==="rev"),tgt=on?FLV[Math.min(5,ST.heat||0)]:0,dt=Math.min(.1,Math.max(0,rt-FLT));FLT=rt;
 FLK+=tgt>FLK?Math.min(tgt-FLK,dt*.7):Math.max(tgt-FLK,-dt*(on?.45:2));if(FLK<.01)return;
 const k=FLK,t=rt,yb=LH-bot,yt=bot,al=.45+.55*k,fl=p=>.62+.22*Math.sin(p*.19+t*2.3)+.14*Math.sin(p*.53-t*5.1)+.1*Math.sin(p*1.37+t*9.7+Math.sin(p*.07)*3),
  C=[`rgba(110,24,10,${.5*al})`,`rgba(196,70,22,${.55*al})`,`rgba(244,168,70,${.55*al})`],band=(h,f)=>[h,h*.62,h*.28];
 const g=o.createLinearGradient(0,yb,0,yb-34*k);g.addColorStop(0,`rgba(190,64,18,${.2*k})`);g.addColorStop(1,"rgba(190,64,18,0)");o.fillStyle=g;o.fillRect(0,yb-34*k,LW,34*k);
 for(let x=0;x<LW;x++){const u=Math.min(x,LW-1-x)/(LW/2),h=Math.round(k*(3+15*(1-u)*(1-u))*fl(x));if(h<1)continue;const B=band(h);
  for(let j=0;j<3;j++){const q=Math.round(B[j]);if(q<1)break;o.fillStyle=C[j];o.fillRect(x,yb-q,1,q)}}
 const span=yb-yt;for(let y=Math.round(yb-span*.72);y<yb;y++){const v=(yb-y)/span,w0=k*16*Math.pow(1-v/.72,2.2);if(w0<.6)continue;
  for(const sd of[0,1]){const w=Math.round(w0*fl(y*1.7+sd*91));if(w<1)continue;const B=band(w);
   for(let j=0;j<3;j++){const q=Math.round(B[j]);if(q<1)break;o.fillStyle=C[j];o.fillRect(sd?LW-q:0,y,q,1)}}}
 if(k>.45){const n=Math.floor(k*16);o.fillStyle=`rgba(250,186,96,${.7*al})`;for(let i=0;i<n;i++){const hs=Math.sin(i*127.1)*43758.5%1,h2=Math.abs(Math.sin(i*311.7)*24634.6%1),a=Math.abs(hs),
   c=(t*(.25+h2*.3)+h2)%1,x=(i%2?a*70:LW-a*70)+Math.sin(t*2+i)*3,y=yb-c*(30+40*k);o.globalAlpha=c01((1-c)*2.5);o.fillRect(Math.round(x),Math.round(y),1,1)}o.globalAlpha=1}}
let BZLAST="",BZH="",BZRH="",BZMX=-1,BZMY=-1;
const bzAiming=()=>{const me=meShip();return!!(ST&&ST.bz&&ST.ph==="cat"&&me&&!me.out&&!me.bye)};
function bzAimStart(st){const me=meShip();panel("pConf");scoreLine(st);$('cKick').textContent=st.q.c;$('cCat').textContent=st.q.s||st.q.c;$('conf').innerHTML="";$('aim').hidden=true;BZH="";
 const L=ffLive(st).filter(s=>s.id!==ME);FFAIM=L.some(s=>s.id===BZLAST)?BZLAST:me?bzNextC(me):"";
 {const rs=ffLive(st).find(s=>s.id!==ME&&s.mk&&s.mk.length);$('cHint').textContent=me&&!me.out?(me.mk&&me.mk.length?"Marked for death, this round only: hit a ship marked ×2 for double damage and 10 hull back. If you sink, every ship that hit you takes double its shot back.":rs?`${shipName(rs)} is marked for death: if it sinks this round, every ship that hit it takes double its shot back.`:"Aim: pick a ship from the list or click it. No pick keeps your last target."):"Watching the fight"}bzHeatShow('cHeat',st);bzTop(.6);
 WORDS.length=0;if(!me||me.out)word("AIM!",`round ${st.rd} · ${st.q.c}`,"red",30,1,.12);tone(392,.12,"triangle",.04);tone(523,.18,"triangle",.04,1,.1);
 // the target list pops up in the middle, as in free-for-all, and stays open for the whole aim
 myPick=0;if(me&&!me.out){ARC=null;later(()=>{if(ST===st||ST&&ST.ph==="cat"&&ST.rd===st.rd)aimOpen(ST)},250)}}
function bzHeatShow(id,st){const e=$(id);if(!e)return;e.hidden=!(st.bz&&st.heat&&!st.tb);if(!e.hidden)e.innerHTML=bzHeatLine(st.heat)}
// Blitz stays overhead: only move the camera when it is somewhere else (re-setting the same shot swings it out and back)
function bzTop(d){if(SHOT.k!=="ff_top")setShot("ff_top",false,{dur:d||.8})}
function bzNextC(me){const L=ffLive(ST).sort((a,b)=>seatOf(a)-seatOf(b)),i=L.indexOf(me);return i<0||L.length<2?"":L[(i+1)%L.length].id}
// screen geometry of a ship in the overhead: its keel line (bow to stern), for hit-testing the pointer
function bzSeg(s){const m=shipM(s.id);if(!m)return null;const I=sw(s.id).info,a=project(M.ap(m,[0,I.DECK,I.ZB])),b=project(M.ap(m,[0,I.DECK,I.ZS]));return a&&b?[a,b]:null}
function bzHit(x,y){let best="",bd=1e9;for(const s of ffLive(ST)){if(s.id===ME)continue;const g=bzSeg(s);if(!g)continue;const[a,b]=g,dx=b[0]-a[0],dy=b[1]-a[1],l2=dx*dx+dy*dy||1,u=c01(((x-a[0])*dx+(y-a[1])*dy)/l2),
  d=Math.hypot(x-a[0]-u*dx,y-a[1]-u*dy),r=Math.max(5,Math.sqrt(l2)*.22);if(d<r&&d<bd){bd=d;best=s.id}}return best}
function bzPtr(e){const r=$('c').getBoundingClientRect();BZMX=(e.clientX-r.left)/r.width*LW;BZMY=(e.clientY-r.top)/r.height*LH;BZH=bzAiming()?bzHit(BZMX,BZMY):""}
$('c').addEventListener("pointermove",bzPtr);
$('c').addEventListener("pointerdown",e=>{if(!bzAiming())return;bzPtr(e);if(BZH)bzPick(BZH)});
function bzPick(id){if(!bzAiming()||!ffLive(ST).some(s=>s.id===id&&s.id!==ME))return;const ch=FFAIM!==id;FFAIM=id;if(ch){tone(620,.05,"square",.025);tone(930,.07,"square",.02,1,.05)}
 if(AIMV)[...$('tgRows').children].forEach((b,k)=>b.classList.toggle("on",!!(ST.sh[k]&&ST.sh[k].id===id)));const t=ST.sh.find(s=>s.id===id);$('cHint').textContent="";const b=document.createElement("b");b.style.color=colOf(t);b.textContent=shipName(t);$('cHint').append("Target: ",b);
 if(H)hostPick(ME,ST.rd,0,id);else if(GR)GR.emit("pick",{rd:ST.rd,c:0,tg:id}).catch(()=>{})}
// the outline: the hull traced in the ship's colour at deck level, bright under the pointer, steady on your target
let BZRED={};
// a ship holding marks glows blood red on every screen (from the moment its close call is announced)
function bzRedDraw(){if(!ST||!ST.bz||FIN||!CAM)return;for(const s of ST.sh){if(s.bye||s.out&&s.srd!==ST.rd)continue;const live=ST.ph==="rev"?BZRED[s.id]:s.mk&&s.mk.length&&!s.out;if(!live)continue;
  const p=.55+.35*Math.sin(rt*4.2);bzOutline(s,p,2.2,"#b0141c");bzOutline(s,p*.6,4.5,"#6a0a10")}}
function bzOutline(s,al,wd,col){const m=shipM(s.id);if(!m)return;const S2=sw(s.id),I=S2.info,y=I.DECK+.4,Q=[],u=S;
 for(const sd of[1,-1])for(let i=0;i<=16;i++){const t=i/16,z=sd>0?lerp(I.ZB,I.ZS,t):lerp(I.ZS,I.ZB,t),q=project(M.ap(m,[sd*(S2.HX(z,y)+.35),y,z]));if(!q)return;Q.push(q)}
 const c=col||colOf(s);ctx.save();ctx.globalAlpha=al;ctx.beginPath();Q.forEach((q,i)=>i?ctx.lineTo(q[0]*u,q[1]*u):ctx.moveTo(q[0]*u,q[1]*u));ctx.closePath();
 ctx.shadowColor=c;ctx.shadowBlur=6*u;ctx.strokeStyle=c;ctx.lineWidth=Math.max(1,wd*u);ctx.stroke();ctx.stroke();ctx.restore()}
function bzAimDraw(){const on=bzAiming()&&!!CAM&&!FIN,cv=$('c'),cur=on?(BZH?"pointer":"crosshair"):"";if(cv.style.cursor!==cur)cv.style.cursor=cur;
 // while the question is up, your locked target stays outlined
 if(!on){const me=meShip();if(ST&&ST.bz&&ST.ph==="q"&&me&&!me.out&&CAM&&!FIN&&SHOT.k==="ff_top"){const t=ffLive(ST).find(s=>s.id===me.tg&&s.id!==ME);if(t)bzOutline(t,.7,1.4)}return}
 BZH=BZRH&&AIMV?BZRH:BZMX>=0?bzHit(BZMX,BZMY):"";
 for(const s of ffLive(ST)){if(s.id===ME)continue;const sel=s.id===FFAIM,hov=s.id===BZH;if(!sel&&!hov)continue;bzOutline(s,hov?1:.8,sel?1.8:1.3);
  if(sel){const m=shipM(s.id),q=m&&project(M.ap(m,[0,30,2]));if(q)tagText("TARGET",clamp(22,q[0],LW-22),q[1]-12,"#ffd860")}}}
