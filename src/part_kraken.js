// ---------------- THE KRAKEN: three to six ships in a ring round one monster. Right answers are cannon hits on it; it never
// dies unless the whole fleet plays almost perfectly (KHPS per ship). At the end it destroys every ship but the top gun.
// Its flesh shows 40 stages of damage: wounds that open and widen, severed arms, burst eyes, a cracked beak, and it bleeds.
const KR_R=58,KHPS=60,KARMS=8,KNS=24,KLV=40;
const KR={hp:1,max:1,lvl:0,built:-1,rise:1,riseT:-1e9,yaw:0,face:null,flinch:0,dieT:0,thrash:0,beak:0,lean:0,acts:[],sp:[],len:Array(KARMS).fill(1),eyes:[1,1],chip:0,wb:null,yo:0};
let KS=[];
const krOn=()=>!!(ST&&ST.kr&&ST.ph!=="lobby");
const KP=()=>[OC[0],0,OC[1]];
const KCOL=[.27,.245,.23],KSPOT=[.1,.085,.08],KPALE=[.46,.43,.39],KSUCK=[.62,.56,.5],KFLESH=[.3,.045,.035],KRAW=[.09,0,.004];
// the mantle's outline (radius, height), front facing +z
const KPROF=[[0,-9],[8,-9],[10.5,-4],[11.6,.4],[12.1,1.2],[11.7,2],[12.3,2.9],[11.9,3.7],[12.6,5],[13.2,9],[13,14],[11.9,19],[9.8,23.6],[7,27],[3.8,29.4],[0,30.2]];
function kProfR(y){for(let i=1;i<KPROF.length;i++){const[r0,y0]=KPROF[i-1],[r1,y1]=KPROF[i];if(y<=y1)return lerp(r0,r1,c01((y-y0)/(y1-y0||1)))}return 0}
const KEYE=[-1,1].map(s=>{const a=s*.36,R=kProfR(7.2)-.7;return{a,p:[Math.sin(a)*R,7.2,Math.cos(a)*R]}});
// 40 damage stages: W wound, A arm severed, E eye burst, B beak cracked, G great gash, T torn mantle
const KSTAGE="WWWAWWGWAWWEWAWTWAWWGAWWBWAWTWEAWWGWAWWW".split("");
const KWND=(()=>{const r=rng(9177),L=[];for(let i=0;i<KLV;i++){const k=KSTAGE[i];if(k!=="W"&&k!=="G"&&k!=="T")continue;
 const th=L.length*2.4+(r()-.5)*1.2,y=k==="T"?8+r()*10:2+r()*21;L.push({lv:i+1,k,th,y,r:k==="W"?.85+r()*.65:1.3+r()*.5,rot:r()*6.28,seed:Math.floor(r()*1e6)})}return L})();
const KARMCUT=(()=>{const r=rng(4411),o=shuffle([0,1,2,3,4,5,6,7],r),L={};let j=0;KSTAGE.forEach((k,i)=>{if(k==="A")L[i+1]={arm:o[j++],len:.5+r()*.22}});return L})();
const KBUF=RD?(()=>{const o={body:mkM(m=>{m.lathe(KPROF,26,KCOL);const r=rng(77),surf=(th,y,o)=>{const R=kProfR(y)+o;return[Math.sin(th)*R,y,Math.cos(th)*R]};
  // mottled skin: irregular dark and pale patches lying on the hide, and warts
  for(let i=0;i<150;i++){const th=r()*6.283,y=-3+r()*31,sz=.5+r()*1.8*(y<20?1:.6),n=5+Math.floor(r()*3),c=r()<.62?KSPOT:KPALE,pts=[];
   for(let k=0;k<n;k++){const a=k/n*6.283,rr=sz*(.6+r()*.6),R0=kProfR(y)||1;pts.push(surf(th+Math.cos(a)*rr/R0,y+Math.sin(a)*rr,.05+i*.0004))}m.fan(pts,c)}
  for(let i=0;i<45;i++){const th=r()*6.283,y=-1+r()*26;m.at(M.T(...surf(th,y,-.1)),()=>m.sphere(.25+r()*.45,3,r()<.5?KSPOT:KCOL))}
  // heavy sockets and brows round the eyes, the eyes themselves drawn apart (they can burst)
  for(const e of KEYE)m.at(M.ch(M.T(...e.p),M.Ry(e.a)),()=>{m.cyl([0,0,.2],[0,0,1.6],3.3,2.75,12,KCOL);m.cyl([-3.1,2.3,.7],[0,3.5,1.6],1,1.15,6,KCOL);m.cyl([0,3.5,1.6],[3.1,2.3,.7],1.15,1,6,KCOL);m.cyl([-2.8,-2.4,.9],[2.8,-2.4,.9],.6,.6,6,KSPOT)});
  // the web and the short arms round the mouth
  for(let i=0;i<12;i++){const a=i/12*6.283,R=kProfR(0)+.4;m.cyl([Math.sin(a)*R,-1,Math.cos(a)*R],[Math.sin(a)*(R+3),-3.2+Math.cos(i*2)*.6,Math.cos(a)*(R+3)],1,.25,6,KCOL)}}),
 eye:mkM(m=>{m.sphere(2.7,8,[.66,.6,.47]);m.at(M.T(0,0,1.55),()=>m.sphere(1.65,7,[.5,.42,.2]));m.at(M.T(0,0,2.25),()=>m.sphere(1.02,6,[.015,.012,.01]));m.at(M.T(.45,.55,2.92),()=>m.sphere(.22,3,[1,.97,.88],2))}),
 eyeX:mkM(m=>{m.sphere(2.5,6,[.3,.02,.02]);m.at(M.T(0,0,1.9),()=>m.sphere(1.4,4,[.12,0,0]));m.at(M.T(0,-1.6,1.8),()=>m.sphere(.9,3,[.45,.4,.25]))}),
 beakU:mkM(m=>{m.cyl([0,0,0],[0,-.6,4.2],2.1,0,6,[.13,.1,.07]);m.cyl([0,0,0],[0,.5,1.4],2.2,1.6,6,[.2,.15,.1])}),
 beakL:mkM(m=>{m.cyl([0,0,0],[0,.7,3.4],1.7,0,6,[.11,.08,.06])}),
 beakC:mkM(m=>{m.cyl([0,0,0],[0,-.3,2.2],2.1,.9,6,[.13,.1,.07])}),
 seg:mkM(m=>{m.cyl([0,0,0],[0,1,0],1,1,8,KCOL);m.bx(.55,.5,.55,.5,.8,.12,KSPOT);for(const y of[.25,.75])m.at(M.ch(M.T(0,y,-.9),M.Rx(Math.PI/2)),()=>m.cyl([0,0,0],[0,.22,0],.3,.24,6,KSUCK,0,true))}),
 tip:mkM(m=>{m.cyl([0,0,0],[0,1,0],1,.12,8,KCOL);m.bx(0,.3,-.8,.4,.2,.14,KSUCK)}),
 stump:mkM(m=>{m.cyl([0,0,0],[0,.35,0],1.05,.7,8,KRAW);m.cyl([0,.35,0],[0,.4,0],.7,0,8,KFLESH)}),
 chunk:mkM(m=>{m.sphere(.55,3,KRAW);m.bx(.2,.2,0,.5,.35,.45,KFLESH);m.bx(-.3,-.1,.2,.4,.3,.3,KCOL)})};for(const k in o)o[k]=RD.upload(o[k]);return o})():null;
// kraken flesh thrown off by hits floats with the wreckage
const KDEB=BUF?BUF.deb.push(KBUF.chunk)-1:0;
function krReset(n){KR.max=KHPS*Math.max(3,n||3);KR.hp=KR.max;KR.lvl=0;KR.built=-1;KR.rise=0;KR.riseT=1e9;KR.dieT=0;KR.thrash=0;KR.beak=0;KR.lean=0;KR.acts=[];KR.len.fill(1);KR.eyes=[1,1];KR.chip=0;KR.flinch=0;KR.face=null;KS=[]}
const krLvl=()=>Math.max(0,Math.min(KLV,Math.floor((1-KR.hp/KR.max)*KLV+1e-6)));
function krBody(){const dk=KR.dieT?c01((time-KR.dieT-1.2)/5):0;KR.yo=-(1-KR.rise)*46-sstep(dk)*54;const K0=KP(),y=KR.yo+Math.sin(time*.55)*.7-KR.lvl*.06;
 return M.ch(M.T(K0[0],y,K0[2]),M.Ry(KR.yaw),M.Rx(-.16+KR.flinch*.09+KR.lvl*.005+KR.lean),M.Rz(Math.sin(time*.4)*.03+(KR.dieT?Math.sin(time*6)*.1*(1-dk):0)))}
// world point on the mantle's surface facing direction d (horizontal unit), at body height y
function krSurf(d,y,lat){const K0=KP(),R=kProfR(y)+.3,s=[-d[2],0,d[0]];return[K0[0]+d[0]*R+s[0]*(lat||0),KR.yo+y-KR.lvl*.06,K0[2]+d[2]*R+s[2]*(lat||0)]}
// ---- arms: each a cubic curve from the body, swaying; actions (strikes, grabs, coils) bend them to a target
const bez=(C,u)=>{const v=1-u;return[0,1,2].map(k=>v*v*v*C[0][k]+3*v*v*u*C[1][k]+3*v*u*u*C[2][k]+u*u*u*C[3][k])};
const armAng=i=>i/KARMS*6.2832+.39;
function armIdle(i){const t=time,K0=KP(),a=armAng(i)+.12*Math.sin(t*.27+i*1.3),c=Math.cos(a),s=Math.sin(a),yo=KR.yo,dk=KR.dieT?c01((time-KR.dieT)/3):0,th=1+KR.thrash*2;
 const P0=[K0[0]+c*7,yo-3,K0[2]+s*7];
 if(i%2===0){const R=22+5*Math.sin(t*.33*th+i*2),H=(14+7*Math.sin(t*.5*th+i*1.1))*(1-dk*.9),b=a+.3*Math.sin(t*.4*th+i),T=[K0[0]+Math.cos(b)*R,yo+H-dk*8,K0[2]+Math.sin(b)*R];
  return[P0,[P0[0]+c*6,yo+12*(1-dk*.6),P0[2]+s*6],[T[0]+c*5,T[1]+7*(1-dk),T[2]+s*5],T]}
 const R=33+4*Math.sin(t*.29+i);return[P0,[P0[0]+c*8,yo+13+3*Math.sin(t*.6*th+i)-dk*9,P0[2]+s*8],[K0[0]+c*(R-6),yo+10+3*Math.sin(t*.45*th+i*2)-dk*9,K0[2]+s*(R-6)],[K0[0]+c*R,yo-4,K0[2]+s*R]]}
function armNear(p,busy){let best=0,bd=1e9;const K0=KP(),a=Math.atan2(p[2]-K0[2],p[0]-K0[0]);for(let i=0;i<KARMS;i++){if(busy&&busy.includes(i))continue;const d=Math.abs(wrapA(armAng(i)-a))+(KR.acts.some(x=>x.arm===i)?1.5:0);if(d<bd){bd=d;best=i}}return best}
function krLook(id,s){KR.face=id;KR.faceUntil=time+s}
function krAct(o){const A={t0:time,inT:.35,outT:.4,ev:[],...o};A.ev=A.ev.map(e=>({t:e[0],f:e[1],done:0}));KR.acts=KR.acts.filter(x=>x.arm!==A.arm);KR.acts.push(A);return A}
function armSpine(i){const C=armIdle(i),N=KNS,out=[];let A=null,k=0;for(const x of KR.acts)if(x.arm===i){A=x;const a=time-x.t0;k=a<x.inT?sstep(c01(a/x.inT)):x.outT&&a>x.dur-x.outT?sstep(c01((x.dur-a)/x.outT)):1}
 const a=A?time-A.t0:0,AC=A&&A.ctrl?A.ctrl(a):null,base=C[0],tip=C[3],sd=V.nz([-(tip[2]-base[2]),0,tip[0]-base[0]]),amp=(1+KR.thrash*2.5+KR.flinch)*(A?1-k*.7:1);
 for(let j=0;j<=N;j++){const u=j/N;let p=bez(C,u);if(A){const q=A.spine?A.spine(u,a):bez(AC,u);p=V.lp(p,q,k)}
  const w=Math.sin(time*2.1*(1+KR.thrash)+u*7+i*1.7)*1.1*u*amp,cu=u>.68?(u-.68)/.32:0,ca=cu*Math.PI*(1.4+.5*Math.sin(time*.6+i)),cr=6.5*(1-cu*.55)*(A?1-k:1)*(i%2?.6:1),cs=i%3?1:-1;
  out.push([p[0]+sd[0]*(w+cs*Math.sin(ca)*cr*cu),p[1]+Math.sin(time*1.7+u*5+i)*.5*u*amp+(1-Math.cos(ca))*cr*cu,p[2]+sd[2]*(w+cs*Math.sin(ca)*cr*cu)])}return out}
// a point along an arm at u (0 base .. 1 tip), on the curve as drawn this frame
function armAt(i,u){const S=KR.sp[i];if(!S)return KP();const f=u*KNS*KR.len[i],j=Math.min(KNS-1,Math.floor(f));return V.lp(S[j],S[j+1],f-j)}
const armR=u=>lerp(2.1,.2,Math.pow(u,.7));
function segM(p0,p1,r){const d=V.sub(p1,p0),L=Math.hypot(d[0],d[1],d[2])||1e-3,y=V.sc(d,1/L),ref=Math.abs(y[1])>.95?[1,0,0]:[0,1,0],x=V.nz(V.cr(y,ref)),z=V.cr(x,y);
 return[x[0]*r,x[1]*r,x[2]*r,0,y[0]*L*1.06,y[1]*L*1.06,y[2]*L*1.06,0,z[0]*r,z[1]*r,z[2]*r,0,p0[0],p0[1],p0[2],1]}
// ---- wounds: rebuilt when the damage stage changes; each grows a little with every later stage
function buildWounds(){if(!RD||KR.built===KR.lvl)return;KR.built=KR.lvl;const m=new W3.Mesh();
 for(const w of KWND){if(w.lv>KR.lvl)continue;const r=rng(w.seed),g=w.r*(1+(KR.lvl-w.lv)*.012)*(w.k==="G"?1.2:1),ex=w.k==="G"?2:w.k==="T"?.7:1,ey=w.k==="T"?3.2:1,cr=Math.cos(w.rot),sr=Math.sin(w.rot);
  // a point on the hide: offsets across (a) and up (b) the wound wrap round the curved mantle; o lifts it off the skin
  const P=(a,b,o)=>{const x=(a*cr-b*sr)*ex,y=(a*sr+b*cr)*ey,yy=w.y+y,R0=kProfR(w.y)||1,th=w.th+x/R0,rr=kProfR(yy)+o;return[Math.sin(th)*rr,yy,Math.cos(th)*rr]},K=12,rim=[],hole=[];
  for(let k=0;k<K;k++){const a=k/K*6.283,j=.8+.45*r();rim.push(P(Math.cos(a)*g*1.5*j,Math.sin(a)*g*1.5*j,.16));hole.push(P(Math.cos(a)*g*.95*j,Math.sin(a)*g*.95*j,.1))}
  const ctr=P(0,0,-.6);for(let k=0;k<K;k++){const k1=(k+1)%K;m.tri(ctr,hole[k],hole[k1],KRAW);m.quad(hole[k],rim[k],rim[k1],hole[k1],KFLESH)}
  // ragged flaps of skin peeled back from the edge
  for(let k=0;k<5;k++){const a=r()*6.283,L=1.6+r()*.6;m.tri(P(Math.cos(a)*g*1.4,Math.sin(a)*g*1.4,.18),P(Math.cos(a)*g*L*1.4,Math.sin(a)*g*L*1.4,.5+r()*.4),P(Math.cos(a+.45)*g*1.4,Math.sin(a+.45)*g*1.4,.18),KCOL)}
  // a dark run of blood down the hide
  const h=g*.32;m.quad(P(-h,-g*1.1,.13),P(h,-g*1.1,.13),P(h*.4,-g*1.1-4.5/ey,.12),P(-h*.4,-g*1.1-4.5/ey,.12),[.26,.01,.02])}
 if(KR.wb)RD.update(KR.wb,m);else KR.wb=RD.upload(m,true)}
// the damage stage moves with the hits; new stages land with a wet crack (an arm torn off, an eye burst)
function krStage(lv,quiet){const old=KR.lvl;KR.lvl=lv;if(lv<=old)return;for(let s=old+1;s<=lv;s++){const k=KSTAGE[s-1];
 if(k==="A"&&KARMCUT[s]){const c=KARMCUT[s];if(KR.len[c.arm]<1)continue;const p=KR.sp[c.arm]?armAt(c.arm,c.len):KP();KR.len[c.arm]=c.len;if(!quiet){gore(p,40,1.6);for(let j=0;j<4;j++)fleshChunk(p,[Math.random()-.5,1,Math.random()-.5]);splash([p[0],0,p[2]],14,1.2);crunch(0,.7);roar(.5)}}
 else if(k==="E"){KR.eyes[KR.eyes[0]?0:1]=0;if(!quiet){const B=krBody(),e=KEYE[KR.eyes[1]?0:1];gore(M.ap(B,e.p),30,1.2);roar(.8)}}
 else if(k==="B")KR.chip=1}}
// blood: spurts that fall and leave a red slick on the water
function gore(p,n,big=1,dir){for(let i=0;i<n;i++){const sp=(2+Math.random()*7)*big;P.push({p:[...p],v:[(dir?dir[0]*sp*.6:0)+(Math.random()-.5)*sp,1.5+Math.random()*6*big,(dir?dir[2]*sp*.6:0)+(Math.random()-.5)*sp],life:1.6,max:1.6,col:[150+Math.random()*50,8,10],sz:.1+Math.random()*.12,grow:.05,g:9,kind:"blood"})}}
function fleshChunk(p,dir){if(!BUF)return;const sp=4+Math.random()*7;DEB.push({k:KDEB,p:[...p],v:[dir[0]*sp+(Math.random()-.5)*3,3+Math.random()*6,dir[2]*sp+(Math.random()-.5)*3],r:[Math.random()*6,Math.random()*6,Math.random()*6],w:[(Math.random()-.5)*12,(Math.random()-.5)*12,(Math.random()-.5)*12],st:0,life:20+Math.random()*15,sink:0,ph:Math.random()*6})}
function roar(v=1){tone(52,1.9*v,"sawtooth",.07*v,.62);tone(78,1.5*v,"square",.025*v,.55,.05);nz(2.1*v,.32*v,"lowpass",300,90,1.1);nz(1.2*v,.1*v,"bandpass",700,380,2,.1)}
function squelch(v=1){nz(.25,.2*v,"lowpass",700,180,1.5);tone(160,.16,"sine",.08*v,.5)}
// ---- cannon fire at the kraken: hits land on the mantle or a nearby arm; a misfire falls in the sea round it
function krTarget(from){const p=LAY[from],K0=KP(),d=V.nz([p.x-K0[0],0,p.z-K0[2]]);
 if(Math.random()<.28){let bi=0,bd=1e9;for(let i=0;i<KARMS;i++){const q=armAt(i,.45),dd=(q[0]-p.x)**2+(q[2]-p.z)**2;if(dd<bd&&q[1]>0){bd=dd;bi=i}}if(bd<1e9)return armAt(bi,.25+Math.random()*.55)}
 return krSurf(d,3+Math.random()*19,(Math.random()-.5)*14)}
function krShot(from,k,last,n){const side=sideToward(from,"KR"),pr=portPos(from,side,k);if(!pr)return;const hit=krTarget(from),d=Math.hypot(hit[0]-pr.pos[0],hit[2]-pr.pos[2]);
 muzzle(pr.pos,from,n>7?.55:.75,M.dir(pr.m,[side,0,0]));BALLS.push({a:pr.pos,b:hit,t:0,dur:.3+d/100,h:.6+d*.012,last,to:"KR",from,n})}
function krMiss(from,k){const side=sideToward(from,"KR"),pr=portPos(from,side,k);if(!pr)return;const K0=KP(),p=LAY[from],d=V.nz([p.x-K0[0],0,p.z-K0[2]]),s=[-d[2],0,d[0]],r=Math.random();
 const lp=r<.55?V.add(K0,V.add(V.sc(d,15+Math.random()*9),V.sc(s,(Math.random()-.5)*20))):r<.8?V.add(K0,V.add(V.sc(d,4+Math.random()*8),V.sc(s,(Math.random()<.5?-1:1)*(17+Math.random()*8)))):V.add(K0,V.add(V.sc(d,-16-Math.random()*8),V.sc(s,(Math.random()-.5)*10)));
 lp[1]=waveH(lp[0],lp[2],time);const dd=Math.hypot(lp[0]-pr.pos[0],lp[2]-pr.pos[2]);muzzle(pr.pos,from,.7,M.dir(pr.m,[side,0,0]));
 BALLS.push({a:pr.pos,b:lp,t:0,dur:.3+dd/100,h:r>=.8?6+dd*.02:.5+dd*.012,to:"KR",from,miss:1,skip:r<.55?1:0})}
function krImpact(b){const p=b.b,fd=V.nz([b.b[0]-b.a[0],0,b.b[2]-b.a[2]]),back=V.sc(fd,-1);
 gore(p,22,1,back);for(let i=0;i<10;i++)P.push({p:[...p],v:[back[0]*4+(Math.random()-.5)*6,Math.random()*5,back[2]*4+(Math.random()-.5)*6],life:1,max:1,col:[120,14,18],sz:.16,grow:0,g:9.8,kind:"bit"});
 for(let i=0;i<4;i++)P.push({p:[...p],v:[(Math.random()-.5)*2,.8+Math.random(),(Math.random()-.5)*2],life:2.2,max:2.2,col:[95,80,76],sz:.6,grow:1.2,g:-.1,kind:"smoke",sd:Math.random()});
 P.push({p:[...p],v:[0,0,0],life:.22,max:.22,col:[255,190,120],sz:1.4,grow:14,g:0,kind:"shock"});FLASH.push({p,until:time+.12});
 if(Math.random()<.3)fleshChunk(p,back);crunch(0,b.n>8?.5:.8);squelch(.8);KR.flinch=Math.min(1.4,KR.flinch+.35);
 if(!KR.dieT){KR.hp=Math.max(KR.floor||0,KR.hp-1);krStage(krLvl())}if(b.last&&b.n>=8&&!CALM)TS=.35;if(b.last&&Math.random()<.6)roar(.45)}
// ---- the kraken lashes a ship whose captain answered wrong: quick and short, no real damage
function krSlap(id){const p=LAY[id];if(!p)return;const K0=KP(),o=V.nz([p.x-K0[0],0,p.z-K0[2]]),t=[-o[2],0,o[0]],SH=[p.x,0,p.z],arm=armNear(SH),sg=Math.random()<.5?-1:1;
 krAct({arm,dur:.95,inT:.22,outT:.35,ctrl:a=>{const B=armIdle(arm),up=V.add(SH,[-o[0]*7+t[0]*sg*5,15,-o[2]*7+t[2]*sg*5]),dn=V.add(SH,[-o[0]*4.5,2.6,-o[2]*4.5]),T=a<.3?up:V.lp(up,dn,sstep(c01((a-.3)/.12)));
   return[B[0],V.add(B[0],[o[0]*14,20,o[2]*14]),V.add(T,[-o[0]*8,10,-o[2]*8]),T]},
  ev:[[.42,()=>{const q=V.add(SH,[-o[0]*6,0,-o[2]*6]);column(q);splash(V.add(SH,[-o[0]*3,0,-o[2]*3]),16,1.3);const v=V_(id);v.hv+=7*(Math.random()<.5?-1:1);crunch(0,.9);
   for(let i=0;i<14;i++)P.push({p:V.add(SH,[-o[0]*4,4,-o[2]*4]),v:[(Math.random()-.5)*6,2+Math.random()*4,(Math.random()-.5)*6],life:1.1,max:1.1,col:[150,110,70],sz:.14,grow:0,g:9.8,kind:"bit"});
   if(id===ME)hitFeel(5);else shake=Math.max(shake,1.5)}]]});krLook(id,1.1);tone(70,.5,"sawtooth",.05,.6)}
// ---- the kraken's death, if the fleet was good enough
function krDie(){if(KR.dieT)return;KR.dieT=time;KR.thrash=1;roar(1.6);later(()=>roar(1.2),1600);KR.acts=[];
 for(let k=0;k<14;k++)later(()=>{const K0=KP(),a=Math.random()*6.28,r=8+Math.random()*16,q=[K0[0]+Math.cos(a)*r,0,K0[2]+Math.sin(a)*r];column(q);gore([q[0],3,q[2]],20,1.4)},400+k*330);
 later(()=>{const K0=KP();for(let i=0;i<40;i++){const a=Math.random()*6.28,r=Math.random()*22;P.push({p:[K0[0]+Math.cos(a)*r,0,K0[2]+Math.sin(a)*r],v:[Math.cos(a)*.8,0,Math.sin(a)*.8],life:16,max:16,col:[70,4,8],sz:1.4+Math.random()*1.2,grow:.5,g:0,kind:"slick",sd:Math.random()})}},3500)}
// ---- nine ways to die: each a short scene on one ship, built in that ship's frame so it reads from any side
const KILLS=[["swipe","snapped in two"],["stab","run through"],["swallow","swallowed whole"],["coil","crushed in its coils"],["drag","dragged into the deep"],["slam","lifted and slammed"],["tear","torn apart"],["whirl","pulled into the whirlpool"],["smash","smashed flat"]];
function killScene(id,kk){const p=LAY[id],v=V_(id);if(!p)return;const K0=KP(),o=V.nz([p.x-K0[0],0,p.z-K0[2]]),tn=[-o[2],0,o[0]],SH=[p.x,0,p.z],S=sw(id),I=S.info,kind=KILLS[kk][0],T0=time;
 const W=(x,y,z)=>M.ap(shipM(id),[x,y,z]),sd=sideToward(id,"KR"),A=armNear(SH),B=armNear(SH,[A]),dk=(a,b,c)=>c01((a-b)/(c-b));
 const piv=(mat,y)=>M.ch(M.T(p.x,y,p.z),mat,M.T(-p.x,-y,-p.z));
 const brk=(ax,ry,gap)=>{v.split={cz:-1+Math.random()*2,ax:0,ry:0,gap:0,to:[ax,ry,gap],t0:time}};
 const boom_=(q,n=24)=>{addDebris(q,[o[0]*-.3,0,o[2]*-.3],n,1);crunch(0,1);crack();shake=Math.max(shake,id===ME?8:4);splash([q[0],0,q[2]],20,1.6)};
 const sinkIt=(sp=1)=>{if(!v.sinkT){v.sinkT=time;v.sinkSp=sp;noise(2.4,.3,250,.1);tone(60,2.2,"sawtooth",.05,.4,.1)}};
 const reach=(arm,dur,tipF,lift=18,ev=[])=>krAct({arm,dur,inT:.6,outT:.6,ctrl:a=>{const C=armIdle(arm),T=tipF(a);return[C[0],V.add(C[0],[o[0]*16,lift,o[2]*16]),V.add(T,[-o[0]*10,lift*.6,-o[2]*10]),T]},ev});
 const sc={id,t0:T0,kind,ctl:null};let ctl=null;krLook(id,4.6);roar(.9);
 switch(kind){
  case"swipe":reach(A,3.4,a=>{const hi=V.add(SH,V.add(V.sc(o,-12),V.add(V.sc(tn,-6),[0,24,0]))),lo=V.add(SH,V.add(V.sc(o,24),V.sc(tn,2)));lo[1]=2;return a<1.15?hi:V.lp(hi,lo,sstep(dk(a,1.15,1.6)))},16,
   [[1.38,()=>{brk(.14,.6,3.5);boom_(W(0,I.DECK,0),34);v.hp=Math.min(v.hp,HP*.04);column(V.add(SH,V.sc(o,10)))}],[1.9,()=>sinkIt(1.4)]]);break;
  case"stab":reach(A,3.6,a=>a<1.3?V.add(SH,[-o[0]*2,46,-o[2]*2]):V.lp(V.add(SH,[-o[0]*2,46,-o[2]*2]),W(0,-6,1),sstep(dk(a,1.3,1.55))),34,
   [[1.5,()=>{brk(-.42,0,.4);boom_(W(0,I.DECK,0),26);gore(W(0,I.DECK+1,0),10,1);v.hp=Math.min(v.hp,HP*.15)}],[1.75,()=>sinkIt(1.8)]]);break;
  case"swallow":{const MP=V.add(K0,[o[0]*14,4,o[2]*14]);KR.lean=0;
   for(const[k,arm]of[[1,A],[-1,B]])krAct({arm,dur:3.6,inT:.7,outT:.3,ctrl:a=>{const C=armIdle(arm),T=W(k*S.HX(0,I.DECK),I.DECK+.5,k*4);return[C[0],V.add(C[0],[o[0]*10,14,o[2]*10]),V.add(T,[0,8,0]),T]}});
   ctl=a=>{const h=sstep(dk(a,.9,2.9)),pos=V.lp(SH,MP,h),sc_=a<2.5?1:Math.max(.05,1-dk(a,2.5,3.2)*.95);KR.lean=.25*sstep(dk(a,.6,1.6))*(1-dk(a,3.3,4));KR.beak=dk(a,1.8,2.5)*(1-dk(a,3.1,3.4));
    v.kM=M.ch(M.T(pos[0]-SH[0],Math.sin(h*Math.PI)*9,pos[2]-SH[2]),piv(M.ch(M.Rx(-.35*h),M.S(sc_,sc_,sc_)),4));if(a>3.25&&!v.hide){v.hide=1;tone(90,.5,"sine",.15,.35);squelch(1.4);splash(MP,20,1.4);gore(MP,14,1)}};break}
  case"coil":{const helix=(arm,ph)=>krAct({arm,dur:4.4,inT:1.1,outT:0,spine:(u,a)=>{const C=armIdle(arm);if(u<.42){const H=W(6.5,4.5,ph>0?-13:11);return bez([C[0],V.add(C[0],[o[0]*12,14,o[2]*12]),V.add(H,[0,10,0]),H],u/.42)}
    const w=(u-.42)/.58,cr=1-.45*sstep(dk(a,1.4,2.6)),ang=w*6.283*2.6+ph,z=ph>0?lerp(-13,11,w):lerp(11,-13,w);return W(Math.cos(ang)*6.5*cr,4.5+Math.sin(ang)*6*cr,z)}});
   helix(A,0);helix(B,Math.PI);ctl=a=>{v.crush=1-.45*sstep(dk(a,1.4,2.6));if(a>1.5&&!sc.c1){sc.c1=1;crack();v.hp=Math.min(v.hp,HP*.04)}if(a>2.1&&!sc.c2){sc.c2=1;boom_(W(0,I.DECK,0),18);crack()}if(a>2.7)sinkIt(1.5)};break}
  case"drag":for(const[arm,z]of[[A,-7],[B,7]])krAct({arm,dur:4.4,inT:.8,outT:0,ctrl:a=>{const C=armIdle(arm),T=W(sd*S.HX(z,I.DECK),I.DECK+.3,z);return[C[0],V.add(C[0],[o[0]*12,12,o[2]*12]),V.add(T,[-o[0]*6,9,-o[2]*6]),T]}});
   ctl=a=>{const h=sstep(dk(a,1,1.8));v.heel=lerp(v.heel,sd*40,h);v.kM=M.T(-o[0]*10*sstep(dk(a,1.6,4.4)),0,-o[2]*10*sstep(dk(a,1.6,4.4)));if(a>1.2&&!sc.c1){sc.c1=1;crack();splash(W(sd*5,I.WL,0),24,1.6)}if(a>1.7)sinkIt(2.2)};break;
  case"slam":{let lv=0;krAct({arm:A,dur:3.8,inT:.7,outT:.5,ctrl:a=>{const C=armIdle(A),T=W(0,.2,0);return[C[0],V.add(C[0],[o[0]*12,16,o[2]*12]),V.add(T,[-o[0]*8,-6,-o[2]*8]),T]}});
   ctl=a=>{const up=sstep(dk(a,.9,2.1)),dn=Math.pow(dk(a,2.2,2.55),2),h=up*26*(1-dn)-dn*2,r=up*.5+dn*.4;v.kM=M.ch(M.T(0,h,0),piv(M.mul(M.Ry(Math.atan2(tn[0],tn[2])),M.Rz(r*.9)),4),piv(M.Ry(-Math.atan2(tn[0],tn[2])),0));
    if(a>1&&a<2.2&&Math.random()<.5)P.push({p:W((Math.random()-.5)*6,1,(Math.random()-.5)*20),v:[0,-1,0],life:1.4,max:1.4,col:[200,210,215],sz:.2,grow:.1,g:9,kind:"spray"});
    if(a>2.55&&!lv){lv=1;for(let k=0;k<4;k++)column(V.add(SH,V.sc(tn,(k-1.5)*8)));brk(.5,.1,1.5);boom_(W(0,I.DECK,0),30);v.hp=Math.min(v.hp,HP*.04)}if(a>2.8)sinkIt(1.6)};break}
  case"tear":reach(A,2.2,a=>a<1?W(0,27,-2):V.add(W(0,27,-2),[-o[0]*10*dk(a,1,1.6),8*dk(a,1,1.6),-o[2]*10*dk(a,1,1.6)]),22,[[1.15,()=>{v.hp=Math.min(v.hp,HP*.04);crack();shake=Math.max(shake,4)}]]);
   later(()=>reach(B,2.4,a=>a<.8?W(0,4,I.ZB-1):V.add(W(0,4,I.ZB-1),[-o[0]*8*dk(a,.8,1.4),2,-o[2]*8*dk(a,.8,1.4)]),12,[[1,()=>{brk(.15,.65,7);boom_(W(0,I.DECK,0),28)}],[1.5,()=>sinkIt(1.4)]]),1900);break;
  case"whirl":{KR.thrash=.6;for(const[arm,ph]of[[A,0],[B,Math.PI]])krAct({arm,dur:4.4,inT:.9,outT:.5,ctrl:a=>{const C=armIdle(arm),an=ph+a*2.6,T=V.add(SH,[Math.cos(an)*13,1,Math.sin(an)*13]);return[C[0],V.add(C[0],[o[0]*12,12,o[2]*12]),V.add(T,[0,9,0]),T]}});
   ctl=a=>{const s=sstep(dk(a,.6,4.2));v.kM=piv(M.Ry(s*s*9),0);v.heel=lerp(v.heel,22,s);v.sinkO=Math.pow(dk(a,1.4,4.4),1.6)*16;
    if(Math.random()<.9){const an=Math.random()*6.28,r=4+Math.random()*16*(1-s*.5);P.push({p:[SH[0]+Math.cos(an)*r,0,SH[2]+Math.sin(an)*r],v:[-Math.sin(an)*r*.6-Math.cos(an)*1.5,0,Math.cos(an)*r*.6-Math.sin(an)*1.5],life:3,max:3,col:[210,220,220],sz:.6+Math.random()*.5,grow:.3,g:0,kind:"foam",sd:Math.random()})}
    if(a>2&&!sc.c1){sc.c1=1;v.hp=Math.min(v.hp,HP*.15);crack()}if(a>4.2&&!v.hide){v.hide=1;splash(SH,24,1.8);KR.thrash=0}};break}
  case"smash":for(const[arm,k]of[[A,1],[B,-1]])reach(arm,3.4,a=>{const hi=W(k*18,24,k*3),lo=W(k*1.5,I.DECK+.6,k*3);return a<1.3?hi:V.lp(hi,lo,sstep(dk(a,1.3,1.58)))},20,k>0?[[1.55,()=>{v.crush=.42;brk(.2,0,.6);boom_(W(0,I.DECK,0),30);column(W(9,I.WL,0));column(W(-9,I.WL,0));v.hp=Math.min(v.hp,HP*.04)}],[2,()=>sinkIt(1.7)]]:[]);break}
 v.ks=(v2,dt)=>{const a=time-T0;if(ctl)ctl(a);const L=v.split;if(L){const k=sstep(c01((time-L.t0)/.7));L.ax=L.to[0]*k;L.ry=L.to[1]*k;L.gap=L.to[2]*k}if(v.sinkO)v.sink=v.sinkO};
 KS.push(sc);return sc}
// one half of a broken hull, turned about the break
function krHalf(sp,s,S){const WL=S.info.WL;return M.ch(M.T(0,WL,sp.cz+s*sp.gap),M.Ry(s*sp.ry),M.Rx(s*sp.ax),M.T(0,-WL,-sp.cz))}
// ---- per frame
function krUpdate(dt){if(!krOn()){KR.acts.length=0;return}
 if(KR.riseT<1e8)KR.rise=sstep(c01((time-KR.riseT)/3.4));KR.flinch=Math.max(0,KR.flinch-dt*1.6);
 const f=KR.face&&time<KR.faceUntil&&LAY[KR.face]?LAY[KR.face]:LAY[ME]||LAY[shipIds()[0]],K0=KP();if(f){const want=Math.atan2(f.x-K0[0],f.z-K0[2]);KR.yaw+=wrapA(want-KR.yaw)*Math.min(1,dt*1.3)}
 for(const A of KR.acts){const a=time-A.t0;for(const e of A.ev)if(!e.done&&a>=e.t){e.done=1;e.f()}}KR.acts=KR.acts.filter(A=>time-A.t0<A.dur);
 for(let i=0;i<KARMS;i++)KR.sp[i]=armSpine(i);
 if(KR.rise>.3&&!(KR.dieT&&time-KR.dieT>5)){const n=KR.lvl;
  // churned water round the body, foam where the arms cross the surface, and blood from every open wound
  if(Math.random()<dt*14){const a=Math.random()*6.28,r=11+Math.random()*3;P.push({p:[K0[0]+Math.cos(a)*r,0,K0[2]+Math.sin(a)*r],v:[Math.cos(a)*.6,0,Math.sin(a)*.6],life:4,max:4,col:[210,220,220],sz:.6+Math.random()*.4,grow:.3,g:0,kind:"foam",sd:Math.random()})}
  for(let i=0;i<KARMS;i++){const S_=KR.sp[i];for(let j=0;j<KNS;j++){if((S_[j][1]>0)!==(S_[j+1][1]>0)&&Math.random()<dt*5){const q=V.lp(S_[j],S_[j+1],.5);P.push({p:[q[0],0,q[2]],v:[(Math.random()-.5),0,(Math.random()-.5)],life:3,max:3,col:[210,220,220],sz:.7,grow:.4,g:0,kind:"foam",sd:Math.random()})}}
   if(KR.len[i]<1&&Math.random()<dt*3){const q=armAt(i,1);if(q[1]>-1)gore(q,1,.5)}}
  if(n&&Math.random()<dt*(1+n*.25)){const B=krBody(),w=KWND.filter(w=>w.lv<=n);const x=w[Math.floor(Math.random()*w.length)];if(x){const R=kProfR(x.y)+.4,q=M.ap(B,[Math.sin(x.th)*R,x.y,Math.cos(x.th)*R]);P.push({p:q,v:[(Math.random()-.5)*.6,-.5,(Math.random()-.5)*.6],life:1.6,max:1.6,col:[140,6,8],sz:.22,grow:.05,g:5,kind:"blood"})}}
  if(n>=8&&Math.random()<dt*n*.05){const a=Math.random()*6.28,r=12+Math.random()*8;P.push({p:[K0[0]+Math.cos(a)*r,0,K0[2]+Math.sin(a)*r],v:[Math.cos(a)*.3,0,Math.sin(a)*.3],life:9,max:9,col:[80,4,8],sz:.9+Math.random(),grow:.35,g:0,kind:"slick",sd:Math.random()})}}}
function krDraw(){if(!krOn()||!KBUF||KR.rise<.01)return;buildWounds();const B=krBody(),ins=KR.lvl/KLV;
 RD.tint([1-ins*.1,1-ins*.22,1-ins*.22]);RD.draw(KBUF.body,B);RD.tint(null);if(KR.wb)RD.draw(KR.wb,B);
 KEYE.forEach((e,k)=>RD.draw(KR.eyes[k]?KBUF.eye:KBUF.eyeX,M.ch(B,M.T(...e.p),M.Ry(e.a+.06*Math.sin(time*.5+k)),M.Rx(.05*Math.sin(time*.37)))));
 const bm=M.ch(B,M.T(0,1.6,kProfR(1.6)-.6));RD.draw(KBUF.beakU,M.ch(bm,M.Rx(-.25*KR.beak)));RD.draw(KR.chip?KBUF.beakC:KBUF.beakL,M.ch(bm,M.T(0,-.8,0),M.Rx(.75*KR.beak)));
 for(let i=0;i<KARMS;i++){const S_=KR.sp[i],L=KR.len[i],n=Math.max(1,Math.round(KNS*L));let last=null;
  for(let j=0;j<n;j++){const u0=j/KNS,u1=Math.min(L,(j+1)/KNS),p0=armAt(i,u0/L),p1=armAt(i,u1/L);if(p1[1]<KR.yo-14)continue;
   const tip=L>=1&&j===n-1;RD.draw(tip?KBUF.tip:KBUF.seg,segM(p0,p1,armR(u0)));last=[p0,p1,armR(u1)]}
  if(L<1&&last)RD.draw(KBUF.stump,segM(last[1],V.add(last[1],V.sc(V.nz(V.sub(last[1],last[0])),2.4)),last[2]))}}
// the eyes glow faintly and light the water under them
function krLight(L){if(!krOn()||KR.rise<.3||L.length>=6)return;const B=krBody(),k=(KR.eyes[0]+KR.eyes[1])/2;if(k>0)L.push([M.ap(B,[0,7,15]),[.5*k,.42*k,.3*k]])}
