// ---------------- FREE-FOR-ALL: three to six ships, each aims in secret at one rival before the question; last ship afloat wins
// Targets stay with the host (H.tg) until the reveal. Volleys land in answer order, so a ship sunk by a faster rival never fires.
// The reveal: about five seconds on one volley (your own, or the one that sank you), then the whole round again from overhead.
const PCOL=["#f2c45a","#ff7a5e","#7ec8ff","#8fe07a","#d99cff","#ff9fcf"],PCOLF=PCOL.map(h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255));
const FFHP=n=>[30,30,30,30,27,24,22][Math.min(6,n)]||22,FF_R=n=>34+n*3.5,FFA=5000,FFB=10000;
// no ship loses more than this in one round (hits past it glance off), so nobody can be sunk before round 4
const FFCAP=h=>Math.floor((h-1)/3);
const FFKEYS=["dn","out","srd","kb","tg","kills","nf","wst","dl","gl"];
const ffOn=()=>!!(ST&&ST.ff&&ST.ph!=="lobby");
const ffLive=st=>st.sh.filter(s=>!s.out&&!s.bye);
const seatOf=s=>ST?ST.sh.findIndex(x=>x.id===s.id):-1;
let PMODE="kr";try{if(localStorage.getItem("bs-mode")==="ff")PMODE="ff"}catch(e){}
function setMode(m){PMODE=m==="ff"?"ff":"kr";try{localStorage.setItem("bs-mode",PMODE)}catch(e){}if(H&&ST&&ST.ph==="lobby"&&!H.solo){ST.md=PMODE;pushState()}}
// ---- host
function ffStartShips(){for(const s of ST.sh){for(const k of FFKEYS)delete s[k];if(ST.ff)Object.assign(s,{dn:0,out:0,srd:0,kb:"",tg:"",kills:0})}H.tg={};H.lastTg={};H.hitBy={}}
// a bot leans toward whoever hit it last round, a rival it can finish, and the strongest hull
function ffBotAim(s,r){const L=ffLive(ST).filter(x=>x!==s);if(!L.length)return"";const hl=x=>hullOf(x),mx=Math.max(...L.map(hl)),mn=Math.min(...L.map(hl)),pv=H.hitBy[s.id]||[];
 const w=L.map(x=>1+(pv.includes(x.id)?1.6:0)+(hl(x)===mn&&hl(x)<=ST.fh*.33?1.2:0)+(hl(x)===mx?.6:0));let k=r()*w.reduce((a,b)=>a+b,0);for(let i=0;i<L.length;i++){k-=w[i];if(k<=0)return L[i].id}return L[L.length-1].id}
function ffAimOk(id,tg){const t=ST.sh.find(x=>x.id===tg);return!!(t&&t.id!==id&&!t.out&&!t.bye)}
function ffDefaultAim(s){const p=H.lastTg[s.id];if(ffAimOk(s.id,p))return p;const L=ffLive(ST).filter(x=>x!==s);return L.length?L[Math.floor(Math.random()*L.length)].id:""}
function ffResolve(q){const order=ffLive(ST).sort((a,b)=>(a.ms<0)-(b.ms<0)||a.ms-b.ms),cap=FFCAP(ST.fh),tk={};H.hitBy={};
 for(const s of ST.sh){s.nf=0;s.wst=0;s.dl=0;s.gl=0;if(s.out||s.bye){s.tg="";Object.assign(s,{txt:"",ok:0,ms:-1,dmg:0,miss:0,mult:1});continue}
  const A=H.ans[s.id];s.txt=A?A.txt:"";s.ms=A?Math.round(A.ms):-1;s.ok=A&&judgeQ(A.txt,q)?1:0;s.tg=H.tg[s.id]||ffDefaultAim(s);H.lastTg[s.id]=s.tg;
  if(s.ok){s.st=(s.st||0)+1;s.mult=streakMult(s.st);s.dmg=Math.round(s.conf*s.mult);s.miss=0;s.tms+=s.ms;s.lg.push(s.dmg)}
  else{s.st=0;s.mult=1;s.dmg=0;s.miss=Math.max(1,Math.round(s.conf*.3));s.duds+=s.conf;s.lg.push(-s.conf)}}
 for(const s of order){if(s.out){s.nf=1;continue}const t=ST.sh.find(x=>x.id===s.tg);if(!t||!s.ok)continue;if(t.out||t.bye){s.wst=1;continue}
  const d=Math.min(s.dmg,cap-(tk[t.id]||0));tk[t.id]=(tk[t.id]||0)+d;s.dl=d;s.gl=s.dmg-d;s.pts+=d;s.hits+=d;t.dn+=d;if(!d)continue;(H.hitBy[t.id]=H.hitBy[t.id]||[]).push(s.id);if(t.dn>=ST.fh){t.out=1;t.srd=ST.rd;t.kb=s.id;s.kills++}}}
function ffRank(st){return[...st.sh].sort((a,b)=>(b.id===st.win)-(a.id===st.win)||(a.bye||0)-(b.bye||0)||(a.out||0)-(b.out||0)||(a.out&&b.out?(b.srd||0)-(a.srd||0):(a.dn||0)-(b.dn||0))||b.pts-a.pts||a.tms-b.tms)}
// the reveal plan: every volley that went off this round, in answer order, spread across the overhead window
function ffVolleys(st){return[...st.sh].filter(s=>!s.bye&&(!s.out||s.srd===st.rd)&&!s.nf&&s.tg).sort((a,b)=>(a.ms<0)-(b.ms<0)||a.ms-b.ms).map(s=>({id:s.id,tg:s.tg,ok:s.ok,wst:s.wst,n:s.ok?s.dmg:s.conf,dl:s.dl||0}))}
function ffPlan(st){const t0=900+(st.wait||0),L=ffVolleys(st),step=Math.min(1500,8200/Math.max(1,L.length));L.forEach((v,i)=>{v.at=t0+FFA+700+i*step});return{list:L,total:t0+FFA+FFB+300,ff:{t0}}}
// ---- client: the reveal
let FFAIM="",FLOATS=[];
function ffFeat(st,L){const me=st.sh.find(s=>s.id===ME);if(me){const m=L.find(v=>v.id===ME);if(m)return m;if(me.out&&me.srd===st.rd){const k=L.find(v=>v.id===me.kb);if(k)return k}}
 return L.filter(v=>v.ok&&!v.wst).sort((a,b)=>b.n-a.n)[0]||L[0]||null}
function onRevFF(st){const plan=ffPlan(st),t0=plan.ff.t0,f=ffFeat(st,plan.list);REVN=0;FLOATS=[];
 // each ship's hull after this round is a floor: balls take it down to there and no further; it sinks when that floor is zero
 for(const s of st.sh){const v=V_(s.id);v.fl=hullOf(s);if(v.hp<v.fl)v.hp=v.fl}
 if(f){const o={f:f.id,t:f.tg};later(()=>setShot("f_chase",true,{...o,own:f.id}),Math.max(0,t0-450));later(()=>ffVolley(st,f,1),t0);
  later(()=>setShot(pickShot(f.ok&&!f.wst?["i_close","i_low","i_deck"]:MISS_SHOTS,"f_chase"),true,{...o,own:f.tg}),t0+1550);
  later(()=>setShot("i_wide",true,{...o,own:f.tg}),t0+3500)}
 else setShot("ff_top",false,{dur:1.4});
 later(()=>setShot("ff_top",false,{dur:1.5}),t0+FFA);
 for(const v of plan.list)later(()=>ffVolley(st,v,0,v===f),v.at);
 later(()=>ffSettle(st),plan.total-500)}
function ffVolley(st,v,feat,rep){const s=st.sh.find(x=>x.id===v.id),t=st.sh.find(x=>x.id===v.tg);if(!s||!t||!LAY[s.id]||!LAY[t.id])return;
 const mine=s.id===ME,atMe=t.id===ME,who=mine?"You":shipName(s),whom=atMe?"you":shipName(t),col=PCOLF[Math.max(0,seatOf(s))%6],sp=feat?120:55,o={col,hx:PCOL[Math.max(0,seatOf(s))%6],ov:!feat,rp:!!rep};
 if(feat){if(v.wst)word("TOO LATE!",`${atMe?"you were":whom+" was"} already going down`,"dim",40,1.8);
  else if(v.ok){if(mine)good();word("BROADSIDE!",`${who} ${mine?"hit":"hits"} ${whom} · ${plural(v.dl,"hit")}${v.n>v.dl?` · ${v.n-v.dl} glance off`:""}`,"green",42,1.6)}
  else{if(mine)bad();word("MISFIRE!",`${who} ${mine?"miss":"misses"} ${whom} · wrong answer`,"red",42,1.6)}}
 // hits that count strike the hull; the ones past the round's limit glance off into the sea beside her
 if(v.ok&&!v.wst){for(let k=0;k<v.n;k++)later(()=>k<v.dl?shot(s.id,t.id,k,k===v.dl-1,v.dl,{...o,pop:k===v.dl-1&&!feat?`−${v.dl}`:null}):missShot(s.id,t.id,k,0,o),150+k*sp)}
 else if(v.ok){for(let k=0;k<Math.min(v.n,6);k++)later(()=>missShot(s.id,t.id,k,0,o),150+k*sp)}
 else{const ms=s.miss||1;for(let k=0;k<v.n;k++)later(()=>k<ms?missShot(s.id,t.id,k,0,{...o,pop:k===0&&!feat?"miss":null}):dud(s.id,t.id,k),150+k*sp)}}
function ffSink(id,quiet){const v=V_(id);if(v.sinkT)return;v.sinkT=time;v.sinkSp=1.2;v.boost=1;const st=FIN?FIN.st:ST,s=st&&st.sh.find(x=>x.id===id);if(quiet||!s)return;
 const k=st.sh.find(x=>x.id===s.kb),me=id===ME;word(me?"YOU'RE SUNK!":"SUNK!",`${me?"you go":shipName(s)+" goes"} down${k?` · sunk by ${k.id===ME?"you":shipName(k)}`:""}`,"red",44,2.2);
 noise(3,.35,250,.2);tone(60,2.5,"sawtooth",.05,.4,.2);if(me){bad();hitFeel(12)}else if(k&&k.id===ME)good()}
function ffSettle(st){for(const s of st.sh){const v=V_(s.id);v.hp=hullOf(s);if(s.out)ffSink(s.id,!!v.sinkT)}}
function ffRows(st,R_){const me=meShip(),rows=[...st.sh].filter(s=>!s.bye&&(!s.out||s.srd===st.rd)).sort((a,b)=>(b===me)-(a===me)||(a.ms<0)-(b.ms<0)||a.ms-b.ms);
 for(const s of rows){const d=document.createElement("div");d.className=(s.ok&&!s.nf&&!s.wst&&s.dl?"ok":"no")+" ffr";d.style.borderLeft=`4px solid ${colOf(s)}`;const a=document.createElement("span"),q=document.createElement("q"),b=document.createElement("em");
  a.append(`${s.id===ME?"You":shipName(s)}: `);q.textContent=s.txt?`“${s.txt}”`:"no answer";a.append(q,s.ok?" ✓":" ✗");
  const t=st.sh.find(x=>x.id===s.tg),tn=t?(t.id===ME?"you":shipName(t)):"";
  b.textContent=s.nf?"sunk before firing":!t?"":s.wst?`→ ${tn} · too late`:s.ok&&!s.dl?`→ ${tn} · all ${s.gl} glanced off`:s.ok?`→ ${tn} · ${plural(s.dl,"hit")}${s.gl?`, ${s.gl} glanced`:""}${s.mult>1?` ×${s.mult.toFixed(1)}`:""}`:`→ ${tn} · missed`;
  d.append(a,b);R_.append(d)}}
// ---- client: the aim picker, shown with the powder
function ffAimUI(st){const el=$('aim'),me=meShip();el.innerHTML="";el.hidden=!st.ff;if(!st.ff)return;
 if(!me||me.out){el.textContent=me?"You're sunk. Watching the fight.":"Watching the fight";el.className="aim note";return}el.className="aim";
 const L=ffLive(st).filter(s=>s.id!==ME);if(!L.some(s=>s.id===FFAIM))FFAIM=L.length?L[Math.floor(Math.random()*L.length)].id:"";
 const lab=document.createElement("span");lab.textContent="Aim at";el.append(lab);
 for(const s of L){const b=document.createElement("button");b.type="button";b.style.setProperty("--c",colOf(s));b.textContent=`${shipName(s)} · ${hullOf(s)}`;b.classList.toggle("on",s.id===FFAIM);b.setAttribute("aria-pressed",s.id===FFAIM?"true":"false");b.disabled=!!me.c||!!myPick;
  b.onclick=()=>{if(myPick||me.c)return;FFAIM=s.id;ffAimUI(ST);tone(620,.04,"square",.02)};el.append(b)}}
// the ship your camera looks at over the rail while you answer: your target
function ffThem(me){const L=ST.sh.filter(s=>s.id!==me&&!s.out&&!s.bye);return(L.find(s=>s.id===FFAIM)||L[0]||ST.sh.find(s=>s.id!==me)).id}
// ---- camera: the whole ring from above, your own ship nearest the lens
function ffCam(k,a){const R0=navR(),C=[OC[0],0,OC[1]];
 if(k==="ff_ring"){const an=.4+a*.06,r=R0+72;return{eye:[C[0]+Math.cos(an)*r,40-a*.8,C[2]+Math.sin(an)*r],tgt:[C[0],3,C[2]],fov:52}}
 const id=ST&&ST.sh.some(s=>s.id===ME)?ME:ST&&ST.sh[0].id,p=LAY[id],an=p?Math.atan2(p.z-C[2],p.x-C[0]):.8,o=R0*1.05,h=R0*2.3+30;
 return{eye:[C[0]+Math.cos(an)*o,h,C[2]+Math.sin(an)*o],tgt:[C[0]+Math.cos(an)*R0*.1,0,C[2]+Math.sin(an)*R0*.1],fov:52}}
// ---- HUD: every ship in its seat colour with its hull, top left; tags with hull bars over the ships in the overhead
function ffHud(bot){const st=ST,me=meShip();
 st.sh.forEach((s,i)=>{const y=10+i*9,v=V_(s.id),gone=s.bye||(s.out&&(st.ph!=="rev"||v.sinkT));let nm=s.id===ME?"You":shipName(s);if(nm.length>12)nm=nm.slice(0,11)+"…";
  ctx.globalAlpha=gone?.42:1;T(nm,6,y,8,colOf(s),"left");if(gone)T(s.bye?"left":"sunk",92,y,8,"#a08a70","right");else ffBar(66,y-1.5,26,v.hp/st.fh);ctx.globalAlpha=1});
 if(me){const vm=V_(me.id);if(me.st>=2&&st.ph!=="rev"&&!me.out)T(`🔥 ${me.st} in a row · next ×${streakMult(me.st+1).toFixed(1)}`,8,LH-14-bot,8,"#ffb040","left");if(vm.emo&&rt-vm.emoT<2.5)T(vm.emo,44,LH-28-bot,11,"#fff2d0")}
 if(st.ph==="cat"||st.ph==="q"){const left=phLeft();T(String(Math.ceil(left/1000)),LW/2,12,16,left<(st.ph==="cat"?3000:5000)?"#ff6a4a":"#f0e0c0")}}
function ffBar(x,y,w,f){ctx.fillStyle="#000b";ctx.fillRect((x-.6)*S,(y-.6)*S,(w+1.2)*S,3.6*S);ctx.fillStyle=f>.6?"#7ad04a":f>.3?"#ffb040":"#ff4a2a";ctx.fillRect(x*S,y*S,w*c01(f)*S,2.4*S)}
function ffTags(){if(!CAM||FIN||!ST)return;const top=SHOT.k==="ff_top"||SHOT.k==="ff_ring",sh=SHOT.k==="shoulder";if(!top&&!sh)return;const fa=c01((time-SHOT.t0)/.5);
 for(const s of ST.sh){const v=V_(s.id);if(s.bye||(v.sinkT&&time-v.sinkT>3.5))continue;if(sh&&s.id!==FFAIM)continue;const m=shipM(s.id);if(!m)continue;const q=project(M.ap(m,[0,sh?31:24,2]));if(!q||q[1]<8)continue;
  const x=clamp(22,q[0],LW-22),y=q[1]-(sh?0:6);ctx.globalAlpha=fa*(v.sinkT?c01(1-(time-v.sinkT)/3.5):1);
  if(sh){tagText("YOUR TARGET",x,y-9,"#ffd860");tagText(shipName(s),x,y,colOf(s))}else{tagText(s.id===ME?"YOU":shipName(s),x,y,colOf(s));ffBar(x-11,y+4,22,v.hp/ST.fh)}ctx.globalAlpha=1}
 // damage as it lands, in the shooter's colour, rising off the ship it hit
 for(let i=FLOATS.length;i--;){const f=FLOATS[i],k=(rt-f.t)/1.6;if(k>=1){FLOATS.splice(i,1);continue}if(!top)continue;const m=shipM(f.id);if(!m)continue;const q=project(M.ap(m,[0,24,2]));if(!q)continue;
  ctx.globalAlpha=c01((1-k)*2.5);T(f.txt,clamp(22,q[0]+10,LW-12),q[1]-14-k*14,10,f.col,"left");ctx.globalAlpha=1}}
// ---- finale and results
function onOverFF(st){const w=st.sh.find(s=>s.id===st.win),last=ffLive(st).length<=1;FIN={t0:time,st,win:st.win,ff:1,shown:0};WORDS.length=0;for(const s of st.sh)if(s.out)ffSink(s.id,true);
 if(w){setShot("k_sole",false,{v:w.id,dur:2});word(last?"LAST SHIP AFLOAT":"THE GUNS FALL SILENT",w.id===ME?(last?"you alone sail home":"your hull held best"):`${shipName(w)} ${last?"alone sails home":"held the strongest hull"}`,"gold",42,3.2);if(w.id===ME)good()}
 else{setShot("ff_top",false,{dur:2});word("ALL HANDS LOST","","dim",40,2.4)}}
function ffFin(a){if(a>4.4&&!FIN.shown){FIN.shown=1;gameOver(FIN.st)}}
function gameOverFF(st){const me=st.sh.find(s=>s.id===ME),w=st.sh.find(s=>s.id===st.win),n=st.sh.length,rank=ffRank(st),pos=me?rank.indexOf(me)+1:0,last=ffLive(st).length<=1,kb=me&&me.kb?st.sh.find(s=>s.id===me.kb):null,nm=s=>s.id===ME?"you":shipName(s);
 logGame(st,me,null,w);let head;if(!w)head="All hands lost";else if(me)head=w===me?(last?"Last ship afloat":"Victory · strongest hull"):me.out?"Sunk":"Outlasted";else head=`${shipName(w)} wins`;
 const sank=me&&me.kills?` · sank ${plural(me.kills,"ship")}`:"";
 $('oH').textContent=head;$('oS').textContent=me?`${ordN(pos)} of ${n} · dealt ${me.pts}${sank}${me.out?` · sunk in round ${me.srd}${kb?" by "+nm(kb):""}`:""}${st.forfeit&&w===me?" · the rest fled":""}`:rank.map(s=>shipName(s)).join(" · ");if(me&&w===me)fanfare();
 const L=$('oList');L.innerHTML="";rank.forEach(s=>{const d=document.createElement("div");d.style.borderLeftColor=colOf(s);const a=document.createElement("span");
  a.textContent=`${shipName(s)}${s.id===ME&&shipName(s)!=="You"?" (you)":""}${s.id===st.win?" ⚓":s.out?" ☠":""}`;const b=document.createElement("em");
  b.textContent=`${s.bye?"left":s.out?`sunk round ${s.srd}`:`hull ${hullOf(s)}`} · dealt ${s.pts}${s.kills?` · sank ${s.kills}`:""}`;d.append(a,b);L.append(d)});
 if(me){const tok=me.lg.map(v=>v>0?`+${v}`:`−${-v}`),lines=[tok.slice(0,5).join(" "),tok.slice(5).join(" ")].filter(Boolean);
  const res=w===me?(last?`Last ship afloat of ${n}`:`Strongest hull of ${n}`):me.out?`Sunk in round ${me.srd} · ${ordN(pos)} of ${n}`:`${ordN(pos)} of ${n} · hull ${hullOf(me)}`;
  $('share').textContent=`Broadside · Free-for-all · ${DAYLBL}\n${lines.join("\n")}\n${res}${me.kills?` · sank ${me.kills}`:""}`}
 $('share').hidden=!me;$('oAgain').hidden=!H;$('oAgain').textContent=H&&H.solo?"Play again":"Rematch";show("over")}
