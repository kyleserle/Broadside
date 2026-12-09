// ---------------- THE KRAKEN: three to six ships in a ring round one monster. Right answers are cannon hits on it; it never
// dies unless the whole fleet plays almost perfectly (KHPS per ship). At the end it destroys every ship but the top gun.
// Only its head breaks the sea: a vast slick dome sunk to the brow, crowded with mismatched eyes, a petalled maw at the
// waterline ringed with teeth and feelers, and eight huge hooked arms rising out of the deep round it.
// Its flesh shows 40 stages of damage: wounds that open and widen, gashes, torn hide, severed arms, burst eyes, torn jaws.
const KR_R=58,KHPS=60,KARMS=8,KNS=28,KLV=40,KNE=12,KNP=6;
const KR={hp:1,max:1,lvl:0,built:-1,rise:1,riseT:-1e9,yaw:0,face:null,flinch:0,dieT:0,thrash:0,beak:0,bite:0,mo:0,roarT:-9,lean:0,acts:[],sp:[],len:Array(KARMS).fill(1),eyes:Array(KNE).fill(1),torn:[],ey:[],wb:null,yo:0};
let KS=[];
const krOn=()=>!!(ST&&ST.kr&&ST.ph!=="lobby");
const KP=()=>[OC[0],0,OC[1]];
// slick near-black hide with bruised and pale blotches; raw flesh, gums, bone and old yellow teeth
const KCOL=[.12,.13,.115],KBRU=[.2,.1,.15],KPALE=[.38,.37,.3],KALG=[.14,.17,.12],KSUCK=[.6,.53,.46],KFLESH=[.34,.06,.06],KRAW=[.09,0,.006],KGUM=[.3,.09,.12],KBONE=[.6,.55,.43],KTOOTH=[.74,.69,.52],KPUS=[.28,.29,.13];
// ---- the head: an ellipsoid sunk to its brow (front is +z), warped by lumps, folds on the crown, a heavy brow and the maw's crater
const KH={c:[0,-3,-5],r:[17,21,25]};
const kL3=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
function kDir(th,ph){const c=Math.cos(ph);return[c*Math.sin(th),Math.sin(ph),c*Math.cos(th)]}
const KMPH=.2,KMD=kDir(0,KMPH);
const KLUMP=(()=>{const r=rng(313),L=[];for(let i=0;i<30;i++){const th=(r()-.5)*6.283,ph=-.2+r()*1.6;L.push([kDir(th,ph),(r()<.25?-1:1)*(.6+r()*2),.12+r()*.2])}return L})();
function kDisp(th,ph){const d=kDir(th,ph);let s=0;
 for(const[q,a,w]of KLUMP){const e=1-(d[0]*q[0]+d[1]*q[1]+d[2]*q[2]);if(e<w*w*6)s+=a*Math.exp(-e/(w*w))}
 const top=c01((ph-.25)/.6),f=Math.max(0,Math.cos(th));
 s+=1.2*Math.pow(Math.abs(Math.sin(th*5+Math.sin(ph*5)*.7)),4)*top*(1-f*.6);
 s+=2.3*Math.exp(-Math.pow((ph-.79-.12*Math.abs(th))/.075,2))*c01(1-Math.abs(th)/.6);
 const m=1-(d[0]*KMD[0]+d[1]*KMD[1]+d[2]*KMD[2]);s-=4.2*Math.exp(-m/.035);return s}
function kS(th,ph){const d=kDir(th,ph),D=kDisp(th,ph);return[KH.c[0]+KH.r[0]*d[0]+d[0]*D,KH.c[1]+KH.r[1]*d[1]+d[1]*D,KH.c[2]+KH.r[2]*d[2]+d[2]*D]}
function kF(th,ph){const p=kS(th,ph),e=.01,pt=V.sub(kS(th+e,ph),kS(th-e,ph)),pp=V.sub(kS(th,ph+e),kS(th,ph-e));let n=V.nz(V.cr(pt,pp));if(V.dot(n,V.sub(p,KH.c))<0)n=V.sc(n,-1);const t=V.nz(pt);return{p,n,t,b:V.cr(n,t)}}
// a frame on the hide: x along it, y out of the skin (kFM) or z out of the skin (kZM)
const kFM=F=>{const z=V.cr(F.t,F.n);return[F.t[0],F.t[1],F.t[2],0,F.n[0],F.n[1],F.n[2],0,z[0],z[1],z[2],0,F.p[0],F.p[1],F.p[2],1]};
const kZM=(F,o)=>{const y=V.cr(F.n,F.t);return[F.t[0],F.t[1],F.t[2],0,y[0],y[1],y[2],0,F.n[0],F.n[1],F.n[2],0,F.p[0]+F.n[0]*o,F.p[1]+F.n[1]*o,F.p[2]+F.n[2]*o,1]};
// eyes of every size, crowded unevenly over the brow and crown (th across, ph up, size); they burst in KEORD order
const KEYES=[[-.33,.6,2.8],[.3,.64,2.4],[0,1.02,1.7],[-.7,.45,1.3],[.72,.52,1.6],[-.18,.95,.85],[.48,.92,1],[-.98,.66,1.1],[1.08,.3,.9],[-.56,.9,.7],[.2,1.2,.65],[-1.25,.3,.8]].map(([th,ph,s])=>{const F=kF(th,ph);return{th,ph,s,F,M:kZM(F,-s*.22)}});
const KEORD=[3,5,8,1,9,4,11,0];
// the maw: a crater at the waterline, lipped, petalled, toothed to the throat
const KMAWP=kS(0,KMPH),KMZ=(()=>{let z=0;for(let i=0;i<12;i++){const a=i/12*6.2832,R=6.9,ux=[1,0,0],uy=V.cr(KMD,ux);let lo=-.6,hi=.6;
  // find the hide point at distance R from the maw's axis in this direction (search th/ph around the maw)
  const th=Math.cos(a)*R/18,ph=KMPH+Math.sin(a)*R/21,q=V.sub(kS(th,ph),KMAWP);z+=V.dot(q,KMD)}return z/12})(),KMAWM=(()=>{const s=Math.sin(KMPH),c=Math.cos(KMPH),p=V.add(KMAWP,V.sc(KMD,KMZ-.3));return[1,0,0,0,0,c,-s,0,0,s,c,0,p[0],p[1],p[2],1]})(),KRL=6.6,KPORD=[1,4];
// 40 damage stages: W wound, G great gash, T torn hide, A arm severed, E eye burst, B jaw torn away
const KSTAGE="WWEWAWGWEWWBWAEWTWWEGWAWWEBWTWEWAWGEWTGW".split("");
const KWND=(()=>{const r=rng(9177),L=[];for(let i=0;i<KLV;i++){const k=KSTAGE[i];if(k!=="W"&&k!=="G"&&k!=="T")continue;
 let th=(r()-.5)*3.4,ph=.22+r()*.95;if(Math.abs(th)<.45&&ph<.5)ph+=.45;
 L.push({lv:i+1,k,th,ph,p:kS(th,ph),r:k==="W"?1.2+r()*.8:1.8+r()*.7,rot:r()*6.28,seed:Math.floor(r()*1e6)})}return L})();
const KARMCUT=(()=>{const r=rng(4411),o=shuffle([0,1,2,3,4,5,6,7],r),L={};let j=0;KSTAGE.forEach((k,i)=>{if(k==="A")L[i+1]={arm:o[j++],len:.45+r()*.22}});return L})();
function kSkin(p,r){const n1=Math.sin(p[0]*.21+Math.sin(p[2]*.17)*2.1)*Math.sin(p[2]*.19+p[1]*.31+Math.sin(p[0]*.13)),n2=Math.sin(p[0]*.53+p[1]*.7)*Math.sin(p[2]*.47-p[1]*.41),j=.86+.26*r();
 let c=KCOL;if(n1>.42)c=kL3(KCOL,KBRU,c01((n1-.42)*4));if(n2>.7)c=kL3(c,KPALE,c01((n2-.7)*5)*.8);if(p[1]<2.2)c=kL3(c,KALG,c01((2.2-p[1])/2.5));
 const dm=Math.hypot(p[0]-KMAWP[0],p[1]-KMAWP[1],p[2]-KMAWP[2]);if(dm<11)c=kL3(c,KGUM,c01((11-dm)/4)*.7);return V.sc(c,j)}
const KBUF=RD?(()=>{const o={body:mkM(m=>{const NT=64,NP=30,P0=-.62,P1=1.5607,G=[],Nn=[],r=rng(91);
  for(let j=0;j<=NP;j++){const ph=P0+(P1-P0)*j/NP;G.push([]);Nn.push([]);for(let i=0;i<=NT;i++){const f=kF(-Math.PI+i/NT*6.2832,ph);G[j].push(f.p);Nn[j].push(f.n)}}
  for(let j=0;j<NP;j++)for(let i=0;i<NT;i++){const a=G[j][i],b=G[j][i+1],c=G[j+1][i+1],d=G[j+1][i],col=kSkin(a,r),q=V.sub(V.sc(V.add(a,c),.5),KMAWP),qa=V.dot(q,KMD);if(qa>-8&&Math.hypot(...V.sub(q,V.sc(KMD,qa)))<KRL-.4)continue;m.tri(a,b,c,col,5,Nn[j][i],Nn[j][i+1],Nn[j+1][i+1]);m.tri(a,c,d,col,5,Nn[j][i],Nn[j+1][i+1],Nn[j+1][i])}
  const on=(th,ph,f)=>m.at(kFM(kF(th,ph)),f);
  // a crest of bone spines down the crown and back
  for(let i=0;i<11;i++){const th=i<4?(r()-.5)*1.6:Math.PI+(r()-.5)*1.4,ph=i<4?1.05+r()*.4:.55+r()*.5,L=2.2+r()*4.6,s=.8+r()*.5,lb=-.3-r()*.5;
   on(th,ph,()=>{m.cyl([0,-.5,0],[0,L*.55,lb*L*.25],.8*s,.45*s,6,[.22,.2,.16],5);m.cyl([0,L*.55,lb*L*.25],[0,L,lb*L*.75],.45*s,0,6,[.34,.31,.24],5)})}
  // barnacle crusts round the waterline and old pustules on the hide
  for(let i=0;i<46;i++){const th=(r()-.5)*6.283,ph=.06+r()*.42;if(Math.abs(th)<.4&&ph<.5)continue;on(th,ph,()=>{for(let k=0;k<3;k++){const x=(r()-.5)*2,z=(r()-.5)*2,h=.4+r()*.5;m.cyl([x,-.2,z],[x,h,z],.55,.32,6,KPALE);m.cyl([x,h,z],[x,h+.02,z],.3,0,6,[.04,.04,.035])}})}
  for(let i=0;i<34;i++){const th=(r()-.5)*4.4,ph=.3+r()*1.1,rr=.35+r()*.8;on(th,ph,()=>m.at(M.T(0,rr*.3,0),()=>m.sphere(rr,4,r()<.4?[.3,.17,.12]:KPUS,5)))}
  // heavy lidded sockets round every eye
  for(const e of KEYES){const s=e.s;on(e.th,e.ph,()=>m.cyl([0,-.6*s,0],[0,.12*s,0],1.45*s,1.12*s,12,[.07,.05,.05],5));
   m.at(kZM(e.F,-s*.22),()=>{const arc=(a0,a1,R,z,t,c)=>{for(let k=0;k<8;k++){const u0=lerp(a0,a1,k/8),u1=lerp(a0,a1,(k+1)/8),bulge=u=>1-.25*Math.pow((u-(a0+a1)/2)/((a1-a0)/2),2);
     m.cyl([Math.cos(u0)*R,Math.sin(u0)*R,z*bulge(u0)],[Math.cos(u1)*R,Math.sin(u1)*R,z*bulge(u1)],t*bulge(u0),t*bulge(u1),6,c,5)}};
    arc(.15,Math.PI-.15,1.02*s,.62*s,.42*s,KCOL);arc(Math.PI+.35,2*Math.PI-.35,1.0*s,.5*s,.3*s,KBRU)})}}),
 // lip, gullet and four rings of teeth down the throat (maw frame: +z out of the face)
 maw:mkM(m=>{const r=rng(17),RL=KRL;for(let i=0;i<24;i++){const p=a=>[Math.cos(a)*RL,Math.sin(a)*RL,.2];const w=1.15+.35*Math.sin(i*2.3)*Math.sin(i*.7);m.cyl(p(i/24*6.2832),p((i+1)/24*6.2832),w,1.15+.35*Math.sin((i+1)*2.3)*Math.sin((i+1)*.7),7,i%3?KGUM:[.2,.07,.09],5)}
  m.cyl([0,0,.4],[0,0,-14],RL-.4,.6,18,KRAW);for(const z of[-2.2,-5.2,-8.2,-11.2]){const R=lerp(RL-.4,.6,(.4-z)/14.4)-.1;for(let i=0;i<18;i++){const a=i/18*6.2832;m.cyl([Math.cos(a)*R,Math.sin(a)*R,z],[Math.cos(a+.35)*R,Math.sin(a+.35)*R,z],.35,.35,4,[.2,.02,.04])}}
  for(const[z,n,s]of[[-.6,22,1.6],[-3.6,17,1.3],[-6.8,13,1.05],[-9.8,10,.8]]){const R=lerp(RL-.4,.6,(.4-z)/14.4);for(let k=0;k<n;k++){const a=(k+z*.37)/n*6.2832+(r()-.5)*.15,c=Math.cos(a),sn=Math.sin(a),L=s*(.7+r()*.5);
   m.cyl([c*R,sn*R,z],[c*(R-L*1.1),sn*(R-L*1.1),z-L*.7],.34*s,0,5,r()<.15?[.42,.37,.24]:KTOOTH)}}
  m.cyl([0,0,-13.8],[0,0,-14.2],.8,0,8,[0,0,0])}),
 // one jaw-petal: hinged on the lip at its base, hide outside, raw flesh and teeth inside (+z)
 petal:mkM(m=>pet(m,1)),petalX:mkM(m=>pet(m,.32)),
 eye:mkM(m=>{m.sphere(1,8,[.42,.36,.26],5);const r=rng(5),P=(t,a)=>[Math.sin(t)*Math.cos(a)*1.015,Math.sin(t)*Math.sin(a)*1.015,Math.cos(t)*1.015];
  for(let i=0;i<26;i++){const a=r()*6.283,w=(r()-.5)*.5,t0=.52,t1=1.1+r()*.5;m.quad(P(t0,a-.035),P(t0,a+.035),P(t1,a+w+.06),P(t1,a+w-.06),[.48,.05,.05])}
  m.at(M.ch(M.T(0,0,.8),M.S(1,1,.36)),()=>m.sphere(.52,8,[.36,.19,.03],2));m.bx(0,0,.985,.86,.22,.06,[0,0,0],2);m.at(M.T(.26,.3,.94),()=>m.sphere(.07,3,[.9,.9,.8],2))}),
 eyeX:mkM(m=>{m.sphere(.85,5,[.22,.02,.03],5);m.at(M.T(0,-.5,.6),()=>m.sphere(.5,4,[.42,.38,.2],5));m.at(M.T(.2,.2,.7),()=>m.sphere(.38,3,[.08,0,0],5))}),
 // arm segment (unit cylinder along y): dark hide, pale belly (-z) with two rows of rimmed suckers, warts on the back
 seg:mkM(m=>{const N=10,p=(a,y)=>[Math.cos(a),y,Math.sin(a)],n=a=>[Math.cos(a),0,Math.sin(a)];for(let i=0;i<N;i++){const a0=i/N*6.2832,a1=(i+1)/N*6.2832,c=-Math.sin((a0+a1)/2)>.45?[.4,.33,.3]:i%3?KCOL:[.16,.14,.14];
   m.tri(p(a0,0),p(a1,0),p(a1,1),c,5,n(a0),n(a1),n(a1));m.tri(p(a0,0),p(a1,1),p(a0,1),c,5,n(a0),n(a1),n(a0))}
  for(const y of[.25,.75])for(const s of[-.36,.36])m.at(M.ch(M.T(s,y,-.9),M.Rx(-Math.PI/2)),()=>{m.cyl([0,0,0],[0,.16,0],.32,.28,7,KSUCK,5);m.cyl([0,.16,0],[0,.17,0],.2,0,6,[.12,.03,.04])})}),
 // the club at the tip, armed with hooks
 tip:mkM(m=>{m.cyl([0,0,0],[0,.5,0],1,1.3,10,KCOL,5);m.cyl([0,.5,0],[0,1,0],1.3,.1,10,KCOL,5);for(const[y,s]of[[.25,-.45],[.42,.45],[.6,-.35],[.78,.25]])m.cyl([s,y,-1.1],[s,y+.15,-1.9],.22,0,5,KBONE)}),
 fseg:mkM(m=>m.cyl([0,0,0],[0,1,0],1,1,6,[.26,.11,.14],5)),
 stump:mkM(m=>{const r=rng(3);m.cyl([0,0,0],[0,.3,0],1.08,.85,10,KFLESH,5);m.cyl([0,.3,0],[0,.36,0],.85,0,10,KRAW,5);for(let i=0;i<9;i++){const a=i/9*6.283;m.tri([Math.cos(a)*1.05,.2,Math.sin(a)*1.05],[Math.cos(a+.7)*1.05,.2,Math.sin(a+.7)*1.05],[Math.cos(a+.35)*(1+r()*.3),.6+r()*.9,Math.sin(a+.35)*(1+r()*.3)],i%2?KCOL:KFLESH)}m.cyl([.3,.3,.2],[.4,.9,.3],.25,.1,5,KBONE)}),
 chunk:mkM(m=>{m.sphere(.55,3,KRAW);m.bx(.2,.2,0,.5,.35,.45,KFLESH);m.bx(-.3,-.1,.2,.4,.3,.3,KCOL)})};for(const k in o)o[k]=RD.upload(o[k]);return o})():null;
function pet(m,len){const NJ=7,L=8.6,w=v=>3.6*Math.pow(1-v,.75)+.15,cz=(x,v)=>.9*Math.pow(x/w(v),2)*(1-v*.4)+Math.sin(v*3)*.5,P=(x,v,o)=>[x,v*L,cz(x,v)+o],nj=Math.max(2,Math.round(NJ*len));
 for(let j=0;j<nj;j++){const v0=j/NJ,v1=(j+1)/NJ;for(let k=0;k<4;k++){const X=(v,q)=>lerp(-w(v),w(v),q/4);
   m.quad(P(X(v0,k),v0,0),P(X(v0,k+1),v0,0),P(X(v1,k+1),v1,0),P(X(v1,k),v1,0),KCOL,5);m.quad(P(X(v0,k),v0,.35),P(X(v0,k+1),v0,.35),P(X(v1,k+1),v1,.35),P(X(v1,k),v1,.35),k%2?KGUM:[.4,.13,.15],5)}
  const v=(j+.5)/NJ,W=w(v);for(const s of[-1,1]){const x=s*W*.92;m.cyl([x,v*L,cz(x,v)+.3],[x-s*.5,v*L+.3,cz(x,v)+1.7*(1-v*.5)],.34,0,5,KTOOTH)}
  if(j<NJ-2)for(const x of[-W*.4,W*.4])m.cyl([x,v*L,cz(x,v)+.3],[x*.8,v*L-.2,cz(x,v)+1.15],.26,0,5,KTOOTH)}
 if(len>=1)m.cyl([0,L-.2,cz(0,1)],[0,L+1.8,cz(0,1)+1.3],.42,0,5,KBONE);
 else{const v=nj/NJ,W=w(v);for(let k=0;k<5;k++){const x=lerp(-W,W,(k+.5)/5);m.cyl([x,v*L-.3,cz(x,v)+.1],[x+(Math.random()-.5),v*L+.6+Math.random(),cz(x,v)+.2],.5,0,4,KFLESH)}}}
// kraken flesh thrown off by hits floats with the wreckage
const KDEB=BUF?BUF.deb.push(KBUF.chunk)-1:0;
function krReset(n){KR.max=KHPS*Math.max(3,n||3);KR.hp=KR.max;KR.lvl=0;KR.built=-1;KR.rise=0;KR.riseT=1e9;KR.dieT=0;KR.thrash=0;KR.beak=0;KR.bite=0;KR.lean=0;KR.acts=[];KR.len.fill(1);KR.eyes=Array(KNE).fill(1);KR.torn=[];KR.flinch=0;KR.face=null;KS=[];
 KR.ey=KEYES.map(()=>({y:0,p:0,ty:0,tp:0,nx:0}))}
const krLvl=()=>Math.max(0,Math.min(KLV,Math.floor((1-KR.hp/KR.max)*KLV+1e-6)));
// the head bobs and slowly swells and sinks back, as if breathing; it recoils from hits and leans in to feed
function krBody(){const dk=KR.dieT?c01((time-KR.dieT-1.2)/5):0;KR.yo=-(1-KR.rise)*46-sstep(dk)*54;const K0=KP(),y=KR.yo+Math.sin(time*.55)*.8-KR.lvl*.05,b=Math.sin(time*.8);
 return M.ch(M.T(K0[0],y,K0[2]),M.Ry(KR.yaw),M.Rx(-KR.flinch*.05+KR.lean),M.Rz(Math.sin(time*.4)*.025+(KR.dieT?Math.sin(time*6)*.08*(1-dk):0)),M.S(1+.012*b,1+.02*Math.sin(time*.8+.5),1+.012*b))}
const krMaw=()=>M.ch(krBody(),KMAWM);
// ---- arms: each a cubic curve rising out of the deep round the head; actions (strikes, grabs, coils) bend them to a target.
// Three kinds of idle: towers that rear high and hook over, arches that break the surface and plunge back, and reachers that lean out over the fleet.
const bez=(C,u)=>{const v=1-u;return[0,1,2].map(k=>v*v*v*C[0][k]+3*v*v*u*C[1][k]+3*v*u*u*C[2][k]+u*u*u*C[3][k])};
const armAng=i=>Math.PI/2-KR.yaw+.75+i*(6.2832-1.5)/(KARMS-1),KAT=[0,1,2,0,2,1,0,2];
function armIdle(i){const t=time,K0=KP(),a=armAng(i)+.1*Math.sin(t*.21+i*1.3),c=Math.cos(a),s=Math.sin(a),yo=KR.yo,dk=KR.dieT?c01((time-KR.dieT)/3):0,th=1+KR.thrash*2,O=(r,y,b)=>{const an=b==null?a:b;return[K0[0]+Math.cos(an)*r,yo+y,K0[2]+Math.sin(an)*r]};
 const P0=O(31,-20),ty=KAT[i];
 if(ty===0){const H=(40+8*Math.sin(t*.37*th+i*2))*(1-dk*.85),R=33+4*Math.sin(t*.3*th+i),b=a+.25*Math.sin(t*.33*th+i);return[P0,O(35,10),O(R+5,H*.7,b),O(R,H,b)]}
 if(ty===1){const H=(26+3*Math.sin(t*.4*th+i))*(1-dk*.6);return[P0,O(35,H*1.25),O(41,H+2*Math.sin(t*.5*th+i*2)),O(46+1.5*Math.sin(t*.3+i),-10)]}
 const b=a+.18*Math.sin(t*.29*th+i);return[P0,O(33,16*(1-dk*.7)),O(41,(38+4*Math.sin(t*.45*th+i))*(1-dk*.8),b),O(46+3*Math.sin(t*.31+i),(29+6*Math.sin(t*.5*th+i*2))*(1-dk*.9),b)]}
function armNear(p,busy){let best=0,bd=1e9;const K0=KP(),a=Math.atan2(p[2]-K0[2],p[0]-K0[0]);for(let i=0;i<KARMS;i++){if(busy&&busy.includes(i))continue;const d=Math.abs(wrapA(armAng(i)-a))+(KR.acts.some(x=>x.arm===i)?1.5:0);if(d<bd){bd=d;best=i}}return best}
function krLook(id,s){KR.face=id;KR.faceUntil=time+s}
function krAct(o){const A={t0:time,inT:.35,outT:.4,ev:[],...o};A.ev=A.ev.map(e=>({t:e[0],f:e[1],done:0}));KR.acts=KR.acts.filter(x=>x.arm!==A.arm);KR.acts.push(A);return A}
function armSpine(i){const C=armIdle(i),N=KNS,out=[],ty=KAT[i];let A=null,k=0;for(const x of KR.acts)if(x.arm===i){A=x;const a=time-x.t0;k=a<x.inT?sstep(c01(a/x.inT)):x.outT&&a>x.dur-x.outT?sstep(c01((x.dur-a)/x.outT)):1}
 // an action's curve leaves the deep steeply, so the arm rears out of the sea before it reaches
 const a=A?time-A.t0:0,AC=A&&A.ctrl?A.ctrl(a):null,base=C[0],tip=C[3],sd=V.nz([-(tip[2]-base[2]),0,tip[0]-base[0]]),amp=(1+KR.thrash*2.5+KR.flinch)*(A?1-k*.7:1);if(AC)AC[1]=V.add(AC[1],[0,18,0]);
 for(let j=0;j<=N;j++){const u=j/N;let p=bez(C,u);if(A){const q=A.spine?A.spine(u,a):bez(AC,u);p=V.lp(p,q,k)}
  const w=Math.sin(time*1.6*(1+KR.thrash)+u*6+i*1.7)*1.7*u*amp,cu=u>.7?(u-.7)/.3:0,ca=cu*Math.PI*(1.3+.5*Math.sin(time*.5+i)),cr=(ty===1?0:9)*(1-cu*.5)*(A?1-k:1),cs=i%3?1:-1;
  out.push([p[0]+sd[0]*(w+cs*Math.sin(ca)*cr*cu),p[1]+Math.sin(time*1.3+u*5+i)*.8*u*amp+(1-Math.cos(ca))*cr*cu,p[2]+sd[2]*(w+cs*Math.sin(ca)*cr*cu)])}return out}
// a point along an arm at u (0 base .. 1 tip), on the curve as drawn this frame
function armAt(i,u){const S=KR.sp[i];if(!S)return KP();const f=u*KNS*KR.len[i],j=Math.min(KNS-1,Math.floor(f));return V.lp(S[j],S[j+1],f-j)}
const armR=u=>lerp(4.6,.35,Math.pow(u,.8));
function segM(p0,p1,r){const d=V.sub(p1,p0),L=Math.hypot(d[0],d[1],d[2])||1e-3,y=V.sc(d,1/L),ref=Math.abs(y[1])>.95?[1,0,0]:[0,1,0],x=V.nz(V.cr(y,ref)),z=V.cr(x,y);
 return[x[0]*r,x[1]*r,x[2]*r,0,y[0]*L*1.06,y[1]*L*1.06,y[2]*L*1.06,0,z[0]*r,z[1]*r,z[2]*r,0,p0[0],p0[1],p0[2],1]}
// ---- wounds: rebuilt when the damage stage changes; each grows a little with every later stage. They follow the hide's curve.
function buildWounds(){if(!RD||KR.built===KR.lvl)return;KR.built=KR.lvl;const m=new W3.Mesh();
 for(const w of KWND){if(w.lv>KR.lvl)continue;const r=rng(w.seed),g=w.r*(1+(KR.lvl-w.lv)*.012)*(w.k==="G"?1.25:1),ex=w.k==="G"?2:w.k==="T"?.7:1,ey=w.k==="T"?3.2:1,cr=Math.cos(w.rot),sr=Math.sin(w.rot);
  const P=(a,b,o)=>{const x=(a*cr-b*sr)*ex,y=(a*sr+b*cr)*ey,ph=w.ph+y/22,th=w.th+x/(19*Math.max(.25,Math.cos(ph)));return V.add(kS(th,ph),V.sc(kDir(th,ph),o))},K=12,rim=[],hole=[];
  for(let k=0;k<K;k++){const a=k/K*6.283,j=.8+.45*r();rim.push(P(Math.cos(a)*g*1.5*j,Math.sin(a)*g*1.5*j,.18));hole.push(P(Math.cos(a)*g*.95*j,Math.sin(a)*g*.95*j,.1))}
  const ctr=P(0,0,-.9);for(let k=0;k<K;k++){const k1=(k+1)%K;m.tri(ctr,hole[k],hole[k1],KRAW);m.quad(hole[k],rim[k],rim[k1],hole[k1],KFLESH)}
  // ragged flaps of hide peeled back from the edge, and a dark run of blood down the head
  for(let k=0;k<5;k++){const a=r()*6.283,L=1.6+r()*.6;m.tri(P(Math.cos(a)*g*1.4,Math.sin(a)*g*1.4,.2),P(Math.cos(a)*g*L*1.4,Math.sin(a)*g*L*1.4,.55+r()*.4),P(Math.cos(a+.45)*g*1.4,Math.sin(a+.45)*g*1.4,.2),KCOL)}
  const h=g*.32;m.quad(P(-h,-g*1.1,.15),P(h,-g*1.1,.15),P(h*.4,-g*1.1-6/ey,.14),P(-h*.4,-g*1.1-6/ey,.14),[.26,.01,.02])}
 if(KR.wb)RD.update(KR.wb,m);else KR.wb=RD.upload(m,true)}
const eyeW=k=>M.ap(krBody(),V.add(KEYES[k].F.p,V.sc(KEYES[k].F.n,KEYES[k].s*.6)));
// the damage stage moves with the hits; new stages land with a wet crack (an arm torn off, an eye burst, a jaw ripped away)
function krStage(lv,quiet){const old=KR.lvl;KR.lvl=lv;if(lv<=old)return;for(let s=old+1;s<=lv;s++){const k=KSTAGE[s-1];
 if(k==="A"&&KARMCUT[s]){const c=KARMCUT[s];if(KR.len[c.arm]<1)continue;const p=KR.sp[c.arm]?armAt(c.arm,c.len):KP();KR.len[c.arm]=c.len;if(!quiet){gore(p,50,1.8);for(let j=0;j<5;j++)fleshChunk(p,[Math.random()-.5,1,Math.random()-.5]);splash([p[0],0,p[2]],16,1.4);crunch(0,.7);roar(.6)}}
 else if(k==="E"){const e=KEORD.find(i=>KR.eyes[i]);if(e!=null){KR.eyes[e]=0;if(!quiet){gore(eyeW(e),30+KEYES[e].s*10,1.2);squelch(1.2);roar(.8)}}}
 else if(k==="B"){const pi=KPORD[KR.torn.length];if(pi!=null){KR.torn.push(pi);if(!quiet){const q=M.ap(krMaw(),[Math.cos(pi/KNP*6.2832+Math.PI/2)*KRL,Math.sin(pi/KNP*6.2832+Math.PI/2)*KRL,2]);gore(q,40,1.5);fleshChunk(q,[0,1,0]);fleshChunk(q,[.5,1,0]);crunch(0,.6);roar(.9)}}}}}
// blood: spurts that fall and leave a red slick on the water
function gore(p,n,big=1,dir){for(let i=0;i<n;i++){const sp=(2+Math.random()*7)*big;P.push({p:[...p],v:[(dir?dir[0]*sp*.6:0)+(Math.random()-.5)*sp,1.5+Math.random()*6*big,(dir?dir[2]*sp*.6:0)+(Math.random()-.5)*sp],life:1.6,max:1.6,col:[150+Math.random()*50,8,10],sz:.1+Math.random()*.12,grow:.05,g:9,kind:"blood"})}}
function fleshChunk(p,dir){if(!BUF)return;const sp=4+Math.random()*7;DEB.push({k:KDEB,p:[...p],v:[dir[0]*sp+(Math.random()-.5)*3,3+Math.random()*6,dir[2]*sp+(Math.random()-.5)*3],r:[Math.random()*6,Math.random()*6,Math.random()*6],w:[(Math.random()-.5)*12,(Math.random()-.5)*12,(Math.random()-.5)*12],st:0,life:20+Math.random()*15,sink:0,ph:Math.random()*6})}
function roar(v=1){KR.roarT=time;KR.roarV=v;tone(52,1.9*v,"sawtooth",.07*v,.62);tone(78,1.5*v,"square",.025*v,.55,.05);nz(2.1*v,.32*v,"lowpass",300,90,1.1);nz(1.2*v,.1*v,"bandpass",700,380,2,.1)}
function squelch(v=1){nz(.25,.2*v,"lowpass",700,180,1.5);tone(160,.16,"sine",.08*v,.5)}
// ---- cannon fire at the kraken: hits land on the face and crown turned toward the shooter, an eye, or a nearby arm; a misfire falls in the sea round it
function krTarget(from){const p=LAY[from],K0=KP(),r=Math.random();
 if(r<.28){let bi=0,bd=1e9;for(let i=0;i<KARMS;i++){const q=armAt(i,.45),dd=(q[0]-p.x)**2+(q[2]-p.z)**2;if(dd<bd&&q[1]>0){bd=dd;bi=i}}if(bd<1e9)return armAt(bi,.25+Math.random()*.55)}
 const la=wrapA(Math.atan2(p.x-K0[0],p.z-K0[2])-KR.yaw);
 if(r<.4){const live=KEYES.map((e,k)=>k).filter(k=>KR.eyes[k]&&Math.abs(wrapA(KEYES[k].th-la))<1.2);if(live.length)return eyeW(live[Math.floor(Math.random()*live.length)])}
 return M.ap(krBody(),kS(la+(Math.random()-.5)*.9,.25+Math.random()*.8))}
function krShot(from,k,last,n){const side=sideToward(from,"KR"),pr=portPos(from,side,k);if(!pr)return;const hit=krTarget(from),d=Math.hypot(hit[0]-pr.pos[0],hit[2]-pr.pos[2]);
 muzzle(pr.pos,from,n>7?.55:.75,M.dir(pr.m,[side,0,0]));BALLS.push({a:pr.pos,b:hit,t:0,dur:.3+d/100,h:.6+d*.012,last,to:"KR",from,n})}
function krMiss(from,k){const side=sideToward(from,"KR"),pr=portPos(from,side,k);if(!pr)return;const K0=KP(),p=LAY[from],d=V.nz([p.x-K0[0],0,p.z-K0[2]]),s=[-d[2],0,d[0]],r=Math.random();
 const lp=r<.55?V.add(K0,V.add(V.sc(d,31+Math.random()*9),V.sc(s,(Math.random()-.5)*24))):r<.8?V.add(K0,V.add(V.sc(d,6+Math.random()*10),V.sc(s,(Math.random()<.5?-1:1)*(26+Math.random()*8)))):V.add(K0,V.add(V.sc(d,-36-Math.random()*8),V.sc(s,(Math.random()-.5)*12)));
 lp[1]=waveH(lp[0],lp[2],time);const dd=Math.hypot(lp[0]-pr.pos[0],lp[2]-pr.pos[2]);muzzle(pr.pos,from,.7,M.dir(pr.m,[side,0,0]));
 BALLS.push({a:pr.pos,b:lp,t:0,dur:.3+dd/100,h:r>=.8?22+dd*.04:r>=.55?4+dd*.03:.5+dd*.012,to:"KR",from,miss:1,skip:r<.55?1:0})}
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
 for(let k=0;k<14;k++)later(()=>{const K0=KP(),a=Math.random()*6.28,r=12+Math.random()*24,q=[K0[0]+Math.cos(a)*r,0,K0[2]+Math.sin(a)*r];column(q);gore([q[0],3,q[2]],20,1.4)},400+k*330);
 later(()=>{const K0=KP();for(let i=0;i<40;i++){const a=Math.random()*6.28,r=Math.random()*34;P.push({p:[K0[0]+Math.cos(a)*r,0,K0[2]+Math.sin(a)*r],v:[Math.cos(a)*.8,0,Math.sin(a)*.8],life:16,max:16,col:[70,4,8],sz:1.4+Math.random()*1.2,grow:.5,g:0,kind:"slick",sd:Math.random()})}},3500)}
// ---- nine ways to die: each a short scene on one ship, built in that ship's frame so it reads from any side
const KILLS=[["swipe","snapped in two"],["stab","run through"],["swallow","devoured"],["coil","crushed in its coils"],["drag","dragged into the deep"],["slam","lifted and slammed"],["tear","torn apart"],["whirl","pulled into the whirlpool"],["smash","smashed flat"]];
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
  case"swallow":{// both arms seize the ship and haul it to the maw; the jaws open wide, then slam shut on it and it is dragged under
   const mw=()=>M.ap(krMaw(),[0,0,9]);
   for(const[k,arm]of[[1,A],[-1,B]])krAct({arm,dur:3.6,inT:.7,outT:.3,ctrl:a=>{const C=armIdle(arm),T=W(k*S.HX(0,I.DECK),I.DECK+.5,k*5);return[C[0],V.add(C[0],[o[0]*10,14,o[2]*10]),V.add(T,[0,10,0]),T]}});
   ctl=a=>{const h=sstep(dk(a,.8,2.6)),M0=mw(),pos=V.lp(SH,[M0[0],0,M0[2]],h*.82),dn=sstep(dk(a,2.9,4.3));KR.lean=.16*sstep(dk(a,.4,1.4))*(1-dk(a,3.8,4.6));
    KR.bite=a>2.6&&a<4.6?1:0;KR.beak=a<2.6?sstep(dk(a,.4,1.4)):Math.max(0,.25-dk(a,2.6,2.72))*(1-dk(a,4,4.6));
    v.kM=M.ch(M.T(pos[0]-SH[0]+(M0[0]-pos[0])*dn*.6,Math.sin(h*Math.PI*.5)*2.5-dn*16,pos[2]-SH[2]+(M0[2]-pos[2])*dn*.6),piv(M.Rx(-.25*h),4));
    if(a>2.66&&!sc.c1){sc.c1=1;crunch(0,1.2);crack();brk(.3,.45,1.6);boom_(W(0,I.DECK,0),30);gore(M0,60,1.8);gore(W(0,I.DECK+1,0),30,1.4);v.hp=Math.min(v.hp,HP*.04);shake=Math.max(shake,id===ME?9:5);roar(1.1)}
    if(a>2.9)sinkIt(2.4);if(a>4.4&&!v.hide){v.hide=1;squelch(1.4);splash(M0,22,1.6);gore([M0[0],1,M0[2]],20,1.2);KR.bite=0}};break}
  case"coil":{const helix=(arm,ph)=>krAct({arm,dur:4.4,inT:1.1,outT:0,spine:(u,a)=>{const C=armIdle(arm);if(u<.42){const H=W(6.5,4.5,ph>0?-13:11);return bez([C[0],V.add(C[0],[o[0]*12,32,o[2]*12]),V.add(H,[0,10,0]),H],u/.42)}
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
 // the jaws: slowly working open and shut, gaping on a roar, wide to feed, clamped when they bite
 const rr=time-KR.roarT,ro=rr<2.2?Math.sin(Math.PI*c01(rr/2.2))*Math.min(1,.55+.35*(KR.roarV||1)):0,idle=.12+.1*Math.sin(time*.6)+.05*Math.sin(time*1.7);
 const want=KR.bite?KR.beak:Math.max(KR.beak,ro,idle,KR.dieT?.9:0);KR.mo+=(want-KR.mo)*Math.min(1,dt*(want<KR.mo&&KR.bite?30:5));
 // every eye roves on its own, darting and holding; on the ship it is watching, most of them converge
 KR.ey.forEach((e,k)=>{if(time>e.nx){const lock=KR.face&&time<KR.faceUntil?.25:1;e.ty=(Math.random()-.5)*.8*lock;e.tp=(Math.random()-.5)*.55*lock;e.nx=time+.3+Math.random()*2.4}const q=Math.min(1,dt*16);e.y+=(e.ty-e.y)*q;e.p+=(e.tp-e.p)*q});
 for(const A of KR.acts){const a=time-A.t0;for(const e of A.ev)if(!e.done&&a>=e.t){e.done=1;e.f()}}KR.acts=KR.acts.filter(A=>time-A.t0<A.dur);
 for(let i=0;i<KARMS;i++)KR.sp[i]=armSpine(i);
 if(KR.rise>.3&&!(KR.dieT&&time-KR.dieT>5)){const n=KR.lvl,B=krBody();
  // churned water round the head, foam where the arms break the surface, drool from the maw, and blood from every open wound
  if(Math.random()<dt*22){const q=M.ap(B,kS((Math.random()-.5)*6.283,.15));P.push({p:[q[0],0,q[2]],v:[(q[0]-K0[0])*.03,0,(q[2]-K0[2])*.03],life:4,max:4,col:[210,220,220],sz:.7+Math.random()*.5,grow:.35,g:0,kind:"foam",sd:Math.random()})}
  for(let i=0;i<KARMS;i++){const S_=KR.sp[i];for(let j=0;j<KNS;j++){if((S_[j][1]>0)!==(S_[j+1][1]>0)&&Math.random()<dt*7){const q=V.lp(S_[j],S_[j+1],.5);P.push({p:[q[0],0,q[2]],v:[(Math.random()-.5),0,(Math.random()-.5)],life:3,max:3,col:[210,220,220],sz:1.1,grow:.5,g:0,kind:"foam",sd:Math.random()})}}
   if(KR.len[i]<1&&Math.random()<dt*3){const q=armAt(i,1);if(q[1]>-1)gore(q,1,.5)}}
  if(Math.random()<dt*(2+KR.mo*6)){const a=Math.PI*(.15+Math.random()*.7),q=M.ap(M.ch(B,KMAWM),[Math.cos(a)*KRL*.9,Math.sin(a)*KRL*.9,1]);if(q[1]>0)P.push({p:q,v:[(Math.random()-.5)*.4,-.5,(Math.random()-.5)*.4],life:1.8,max:1.8,col:n>10?[120,20,24]:[110,118,92],sz:.22,grow:.05,g:4,kind:"blood"})}
  if(n&&Math.random()<dt*(1+n*.25)){const w=KWND.filter(w=>w.lv<=n);const x=w[Math.floor(Math.random()*w.length)];if(x){const q=M.ap(B,V.add(x.p,V.sc(kDir(x.th,x.ph),.4)));P.push({p:q,v:[(Math.random()-.5)*.6,-.5,(Math.random()-.5)*.6],life:1.6,max:1.6,col:[140,6,8],sz:.24,grow:.05,g:5,kind:"blood"})}}
  if(n>=8&&Math.random()<dt*n*.06){const a=Math.random()*6.28,r=22+Math.random()*12;P.push({p:[K0[0]+Math.cos(a)*r,0,K0[2]+Math.sin(a)*r],v:[Math.cos(a)*.3,0,Math.sin(a)*.3],life:9,max:9,col:[80,4,8],sz:1.2+Math.random()*1.2,grow:.4,g:0,kind:"slick",sd:Math.random()})}}}
// sh: the shadow pass, which only needs the head and the arms
function krDraw(sh){if(!krOn()||!KBUF||KR.rise<.01)return;buildWounds();const B=krBody(),ins=KR.lvl/KLV;
 if(!sh)RD.tint([1-ins*.1,1-ins*.22,1-ins*.22]);RD.draw(KBUF.body,B);if(!sh){RD.tint(null);if(KR.wb)RD.draw(KR.wb,B)}
 for(let i=0;i<KARMS;i++){const L=KR.len[i],n=Math.max(1,Math.round(KNS*L));let last=null;
  for(let j=0;j<n;j++){const u0=j/KNS,u1=Math.min(L,(j+1)/KNS),p0=armAt(i,u0/L),p1=armAt(i,u1/L),r=armR(u0);if(p0[1]<-r-1&&p1[1]<-r-1)continue;
   const tip=L>=1&&j===n-1;RD.draw(tip?KBUF.tip:KBUF.seg,segM(p0,p1,r));last=[p0,p1,armR(u1)]}
  if(L<1&&last)RD.draw(KBUF.stump,segM(last[1],V.add(last[1],V.sc(V.nz(V.sub(last[1],last[0])),2.4)),last[2]))}
 if(sh)return;
 KEYES.forEach((e,k)=>{const q=KR.ey[k]||{y:0,p:0};RD.draw(KR.eyes[k]?KBUF.eye:KBUF.eyeX,M.ch(B,e.M,M.Ry(q.y),M.Rx(q.p),M.S(e.s,e.s,e.s)))});
 // the jaw-petals fold forward into a beak when shut and peel back flat against the face when it gapes
 const MB=M.ch(B,KMAWM);RD.draw(KBUF.maw,MB);
 for(let i=0;i<KNP;i++){const a=i/KNP*6.2832+Math.PI/2,op=c01(KR.mo+.05*Math.sin(time*1.3+i*1.1)),th=lerp(2.42,-.32,op);
  RD.draw(KR.torn.includes(i)?KBUF.petalX:KBUF.petal,M.ch(MB,M.Rz(a-Math.PI/2),M.T(0,KRL,0),M.Rx(th)))}
 // feelers round the lip, hanging and writhing; they splay as the jaws open
 for(let k=0;k<12;k++){const a=k/12*6.2832+.13,c=Math.cos(a),s=Math.sin(a),L=7+(k%3)*2.2,b=[c*(KRL+1.6),s*(KRL+1.6),-.3];let p0=M.ap(MB,b);if(p0[1]<-2)continue;
  for(let j=1;j<=6;j++){const u=j/6,w=Math.sin(time*2.6+u*5+k*1.7)*u*1.8,w2=Math.sin(time*1.9+u*4+k)*u*.8,sp=u*L*(.3+.45*KR.mo);
   const p1=M.ap(MB,[b[0]+c*(sp+w2)-s*w,b[1]+s*(sp+w2)+c*w-u*u*L*.55,b[2]+u*L*.55]);RD.draw(KBUF.fseg,segM(p0,p1,lerp(.6,.12,u)));p0=p1}}}
// the eyes glow faintly and light the water under them
function krLight(L){if(!krOn()||KR.rise<.3||L.length>=6)return;const B=krBody(),k=KR.eyes.reduce((a,b)=>a+b,0)/KNE;if(k>0)L.push([M.ap(B,[0,12,21]),[.5*k,.44*k,.12*k]])}
