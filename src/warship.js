// Brig-of-war, after the Royal Navy's Cruizer-class brig-sloops (1797-1826): flush deck, 10 carronades a side,
// copper-sheathed bottom, black hull with a painted gun band, two square-rigged masts, jibs and a gaff spanker.
// Fighting sail: courses furled, topsails, topgallants, jibs and spanker set. Every mast section is a separate piece so it can be shot away.
const WS=(()=>{const{M,V,Mesh,Lines}=W3;
const ss=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)},c01=v=>Math.max(0,Math.min(1,v)),lerp=(a,b,t)=>a+(b-a)*t;
const ZB=-14,ZS=12,BM=3.9,ZM=-1.5,DECK=4.0,WL=2.5,FLOOR=1.4;
const B=z=>z<ZM?BM*Math.pow(Math.max(0,1-((z-ZM)/(ZB-ZM))**2),.5):BM*(1-.3*((z-ZM)/(ZS-ZM))**2);
const YK=z=>(z<-9?1.7*((-9-z)/5)**2:0)+(z>9?.6*((z-9)/3)**2:0);
const YS=z=>5.15+(z<-3?.55*((z+3)/11)**2:0)+.35*ss(6,12,z);
const KF=z=>{const u=z<ZM?(z-ZM)/(ZB-ZM):(z-ZM)/(ZS-ZM)*.8;return 1.5+2.6*c01(1-u*u)};
const HX=(z,t)=>B(z)*(1-Math.pow(1-c01(t),KF(z)))*(1-.08*ss(.78,1,t));
const hx=(z,y)=>{const yk=YK(z),ys=YS(z);return HX(z,(y-yk)/(ys-yk))};
const P=(z,t,s)=>[s*HX(z,t),YK(z)+(YS(z)-YK(z))*t,z];
const C={copper:[.52,.30,.17],black:[.075,.07,.065],hullw:[.075,.07,.065],ochre:[.66,.48,.17],red:[.50,.12,.07],inner:[.46,.11,.06],deck:[.52,.40,.27],wood:[.40,.27,.15],dark:[.12,.08,.05],
 iron:[.10,.10,.11],mast:[.46,.34,.20],canvas:[.63,.57,.45],rope:[.09,.07,.05],win:[1,.62,.28],brass:[.72,.54,.22],hammock:[.58,.55,.47],pale:[.85,.8,.7]};if(SP.pal)C.mast=C.mast.map(v=>v*(1-.32*SP.pal));
const PORTS=[-9.6,-7.48,-5.36,-3.24,-1.12,1,3.12,5.24,7.36,9.48],PY0=4.12,PY1=4.66;
// ---------- hull (one mesh per band colour)
function hull(band){const m=new Mesh(),NZ=84,NT=28;
 const paint=y=>y<WL-.05?C.copper:y<3.9?C.hullw:y<4.86?band:C.hullw;
 for(const s of[-1,1]){const G=[],Nn=[];for(let i=0;i<=NZ;i++){G[i]=[];Nn[i]=[];const z=ZB+(ZS-ZB)*i/NZ;for(let j=0;j<=NT;j++){const t=j/NT,e=.01;G[i][j]=P(z,t,s);
   let n=V.nz(V.cr(V.sub(P(z,Math.min(1,t+e),s),P(z,Math.max(0,t-e),s)),V.sub(P(Math.min(ZS,z+e),t,s),P(Math.max(ZB,z-e),t,s))));if(n[0]*s<0)n=V.sc(n,-1);Nn[i][j]=n}}
  for(let i=0;i<NZ;i++)for(let j=0;j<NT;j++){const a=G[i][j],b=G[i+1][j],c=G[i+1][j+1],d=G[i][j+1],y=(a[1]+c[1])/2,base=paint(y),col=base===C.copper?V.sc(base,(i+(j>>1))%2?1:.86):V.sc(base,j%2?1:.84);
   m.tri(a,b,c,col,0,Nn[i][j],Nn[i+1][j],Nn[i+1][j+1]);m.tri(a,c,d,col,0,Nn[i][j],Nn[i+1][j+1],Nn[i][j+1])}
  // inner bulwark (red), cap rail, hammock nettings
  for(let i=0;i<NZ;i++){const z0=ZB+(ZS-ZB)*i/NZ,z1=ZB+(ZS-ZB)*(i+1)/NZ;if(z0<-12.8)continue;const a0=s*(hx(z0,DECK)-.16),a1=s*(hx(z1,DECK)-.16),b0=s*(hx(z0,YS(z0))-.16),b1=s*(hx(z1,YS(z1))-.16);
   m.quad([a0,DECK,z0],[a1,DECK,z1],[b1,YS(z1),z1],[b0,YS(z0),z0],C.inner);
   if(i%2==0){const z2=ZB+(ZS-ZB)*(i+2)/NZ;m.cyl([s*hx(z0,YS(z0)-.02)*.98,YS(z0)+.05,z0],[s*hx(z2,YS(z2)-.02)*.98,YS(z2)+.05,z2],.11,.11,5,C.black)}}
  for(const[z0,z1]of[[-11.5,-8.6],[-5.8,1.5],[4.2,10.4]]){const n=Math.round((z1-z0)/.5);for(let i=0;i<n;i++){const za=z0+(z1-z0)*i/n,zb=z0+(z1-z0)*(i+1)/n,x=s*(hx((za+zb)/2,YS(za))-.12);
   m.bx(x,YS(za)+.3,(za+zb)/2,.32,.42,zb-za+.01,(i%3==1?[.5,.47,.4]:C.hammock).map(v=>v*(1-.5*SP.pal)))}}
  // gun band ports, raised lids (red inside), carronades on slides
  for(const z of PORTS){const xa=s*(hx(z,PY0)+.03),xb=s*(hx(z,PY1)+.03);m.quad([xa,PY0,z-.3],[xa,PY0,z+.3],[xb,PY1,z+.3],[xb,PY1,z-.3],C.black);
   if(!globalThis.SHUT_PORTS)m.at(M.ch(M.T(xb,PY1+.02,z),M.Rz(s*1.2),M.T(0,-.27,0)),()=>{m.box(.06,.54,.62,C.black);m.bx(s*-.035,0,0,.01,.5,.58,C.inner)});
   const e=hx(z,4.4)-(globalThis.SHUT_PORTS?.8:0);m.cyl([s*(e-1.1),4.42,z],[s*(e+.32),4.42,z],.2,.15,8,C.iron,0,true);m.cyl([s*(e+.2),4.42,z],[s*(e+.36),4.42,z],.2,.2,8,C.iron,0,true);
   m.bx(s*(e-.75),4.18,z,1.6,.26,.5,C.wood);m.bx(s*(e-1.35),4.3,z,.3,.5,.55,C.dark)}
  // channels, deadeyes, catheads, anchors, quarter lanterns
  for(const z of[-7.9,1.9])m.bx(s*(hx(z,4.9)+.22),4.9,z+.5,.42,.12,3.1,C.black);
  m.bx(s*(hx(-11.2,5.3)+.45),5.45,-11.2,1.3,.3,.3,C.dark);
  m.at(M.T(s*(hx(-10.6,4.6)+.35),3.7,-10.6),()=>{m.cyl([0,-1.1,0],[0,1.1,0],.07,.07,5,C.iron);m.cyl([0,-1.1,-.6],[0,-1.1,.6],.07,.07,5,C.iron);m.cyl([0,.9,-.5],[0,.9,.5],.1,.1,5,C.wood)})}
 // deck with planks, waterways, hatches with gratings, capstan, wheel, binnacle, boat on skids, pumps
 const NDZ=46;for(let i=0;i<NDZ;i++){const za=-12.7+(ZS-.1+12.7)*i/NDZ,zb=-12.7+(ZS-.1+12.7)*(i+1)/NDZ,xa=hx(za,DECK)-.1,xb=hx(zb,DECK)-.1;m.quad([-xa,DECK,za],[-xb,DECK,zb],[xb,DECK,zb],[xa,DECK,za],C.deck,4)}
 for(const[z,w,d]of[[-9.6,1.5,1.4],[-1.9,1.8,2.2],[5.3,1.3,1.2]]){m.bx(0,DECK+.15,z,w+.2,.3,d+.2,C.dark);for(let k=-2;k<=2;k++){m.bx(k*w/5,DECK+.31,z,.05,.02,d,C.dark);m.bx(0,DECK+.31,z+k*d/5,w,.02,.05,C.dark)}m.bx(0,DECK+.3,z,w,.01,d,[.3,.2,.12])}
 m.cyl([0,DECK,6.6],[0,DECK+.9,6.6],.42,.35,10,C.wood,0,true);for(let k=0;k<4;k++){const a=k*Math.PI/4;m.bx(Math.cos(a)*.8,DECK+.75,6.6+Math.sin(a)*.8,.08,.08,.08,C.dark);m.at(M.ch(M.T(0,DECK+.75,6.6),M.Ry(a)),()=>m.box(2.2,.06,.08,C.dark))}
 m.bx(0,DECK+.5,9.6,.25,1,.25,C.dark);for(const zz of[9.35,9.85])for(let i=0;i<14;i++){const a=i/14*Math.PI*2,b=(i+1)/14*Math.PI*2;m.cyl([Math.cos(a)*.6,DECK+1.35+Math.sin(a)*.6,zz],[Math.cos(b)*.6,DECK+1.35+Math.sin(b)*.6,zz],.035,.035,4,C.wood);if(i%2==0)m.cyl([0,DECK+1.35,zz],[Math.cos(a)*.75,DECK+1.35+Math.sin(a)*.75,zz],.03,.03,3,C.wood)}
 m.bx(0,DECK+1.35,9.6,.1,.1,.6,C.dark);m.bx(0,DECK+.45,8.5,.45,.9,.45,C.wood);m.bx(0,DECK+.98,8.5,.35,.2,.35,C.brass);
 for(const x of[-.6,.6])m.bx(x,DECK+.55,-.2,.25,1.1,.25,C.dark);
 {const bz=[-6,-2.4],bn=8;for(let i=0;i<bn;i++)for(let j=0;j<4;j++){const f=(q,t,s)=>{const u=(q/bn)*2-1,z=lerp(bz[0],bz[1],q/bn),b=.85*Math.sqrt(Math.max(0,1-u*u)),x=s*b*(1-Math.pow(1-t/4,2)),y=DECK+1.0+.55*(t/4);return[x,y,z]};
  for(const s of[-1,1])m.quad(f(i,j,s),f(i+1,j,s),f(i+1,j+1,s),f(i,j+1,s),[.32,.24,.15])}for(const z of[-5.5,-2.9])m.bx(0,DECK+.55,z,2.4,.9,.25,C.dark)}
 // transom, stern windows, taffrail lantern, rudder, keel, stem, head, figurehead, bowsprit and jib-boom
 const tr=[];for(let j=0;j<=12;j++)tr.push(P(ZS,j/12,1));for(let j=12;j>=0;j--)tr.push(P(ZS,j/12,-1));m.fan(tr,C.black);
 m.bx(0,YS(ZS)+.25,ZS+.02,2*hx(ZS,YS(ZS))-.2,.5,.12,C.black);m.bx(0,4.75,ZS+.05,5,.1,.06,band);
 for(const x of[-1.8,-.6,.6,1.8]){m.bx(x,4.45,ZS+.06,.6,.55,.04,C.win,2);m.bx(x,4.45,ZS+.08,.06,.55,.05,C.black)}
 m.bx(0,YS(ZS)+1.2,ZS+.3,.42,.6,.42,C.win,2);m.bx(0,YS(ZS)+1.6,ZS+.3,.5,.16,.5,C.black);m.cyl([0,YS(ZS)+.5,ZS+.1],[0,YS(ZS)+.95,ZS+.3],.05,.05,4,C.black);
 m.bx(0,2.2,ZS+.35,.28,4.4,.9,C.black);m.bx(0,-.06,-1,.34,.24,24,C.dark);m.cyl([0,1.7,-13.95],[0,5.9,-14.55],.22,.18,6,C.black);
 for(const s of[-1,1])m.cyl([s*.3,5.4,-13.4],[s*.05,5.25,-15.1],.06,.06,4,C.black);
 m.at(M.T(0,4.6,-14.6),()=>{m.at(M.Rx(.55),()=>m.lathe([[0,0],[.25,0],[.2,.55],[.12,.85],[0,.88]],8,C.pale));m.at(M.T(0,.95,-.45),()=>m.sphere(.15,5,C.pale))});
 return m}
// ---------- spars and sails by section
const MAST=[{z:-7.2,rk:.012,L:14.6,T:21.6,G:27.0,yl:[14.2,10.8,7.2],flag:null},{z:2.8,rk:.04,L:15.6,T:23.0,G:28.8,yl:[15.2,11.8,7.8]}];
const mp=(m,y)=>[0,y,MAST[m].z+(y-DECK)*MAST[m].rk];// a point on mast m at height y (raked aft)
const SEC=[];// {m,k,y0,y1,pivot}
for(let m=0;m<2;m++){const A=MAST[m];SEC.push({m,k:0,y0:DECK,y1:A.L+.3});SEC.push({m,k:1,y0:A.L-1.9,y1:A.T+.25});SEC.push({m,k:2,y0:A.T-1.3,y1:A.G+.2})}
SEC.forEach((s,i)=>{s.i=i;s.pivot=mp(s.m,s.y0+(s.k?1.2:0));s.parent=s.k?i-1:-1});
const FALL=[8,6,3,9,7,5];// damage level at which each section is shot away
const yardY=(m,k)=>{const A=MAST[m];return k===0?A.L-1.0:k===1?A.L+(A.T-A.L)*.62:A.T+(A.G-A.T)*.52};
function spars(i){const s=SEC[i],m=new Mesh(),A=MAST[s.m],r0=[.4,.24,.13][s.k],r1=[.32,.16,.07][s.k];m.cyl(mp(s.m,s.y0),mp(s.m,s.y1),r0,r1,9,C.mast);
 if(s.k===0){const t=mp(s.m,A.L);m.bx(t[0],t[1],t[2]+.2,3.1,.14,2.3,C.dark);m.bx(t[0],t[1]+.25,t[2],.75,.45,.75,C.black);for(const x of[-1.5,1.5])m.bx(x,t[1]+.08,t[2]+.2,.06,.04,2.3,C.black)}
 if(s.k===1){const t=mp(s.m,A.T);m.bx(t[0],t[1],t[2],2.2,.1,.3,C.dark);m.bx(t[0],t[1],t[2],.3,.1,1.4,C.dark);m.bx(t[0],t[1]+.18,t[2],.45,.3,.45,C.black)}
 if(s.k===2){const t=mp(s.m,A.G+.2);m.at(M.T(t[0],t[1]+.12,t[2]),()=>m.sphere(.13,3,C.black))}
 const y=yardY(s.m,s.k),c=mp(s.m,y),len=A.yl[s.k];m.cyl([0,y,c[2]-.38],[-len/2,y,c[2]-.38],.17-.04*s.k,.07,6,C.dark);m.cyl([0,y,c[2]-.38],[len/2,y,c[2]-.38],.17-.04*s.k,.07,6,C.dark);
 if(s.k===0){m.cyl([-len*.45,y+.12,c[2]-.55],[len*.45,y+.12,c[2]-.55],.32,.32,7,C.canvas)}// furled course
 if(s.m===1&&s.k===0){m.cyl(mp(1,A.L-1.6),[0,A.L+1.1,c[2]+8.6],.14,.08,6,C.dark);m.cyl(mp(1,DECK+3.4),[0,DECK+3.8,c[2]+13.4],.18,.11,6,C.dark)}// gaff and boom
 if(s.m===0&&s.k===0){m.cyl([0,5.3,-13.2],[0,9.0,-22.6],.36,.2,8,C.mast);m.cyl([0,8.2,-20.8],[0,10.4,-28.4],.14,.07,6,C.mast);m.cyl([0,8.6,-21.6],[0,6.4,-21.9],.06,.05,4,C.dark)}// bowsprit, jib-boom, dolphin striker
 return m}
const SAILS=[];// {sec,type,...}
for(let m=0;m<2;m++)for(const k of[1,2]){const top=yardY(m,k),bot=yardY(m,k-1),c=mp(m,(top+bot)/2);SAILS.push({sec:SEC.findIndex(s=>s.m===m&&s.k===k),type:"sq",ty:top-.15,by:bot+.2,tw:MAST[m].yl[k]*.92,bw:MAST[m].yl[k-1]*.9,z:c[2]-.45,belly:1.1+.3*k})}
SAILS.push({sec:1,type:"tri",a:mp(0,20.5),b:[0,10.2,-28],c:[0,6.2,-17.5],belly:.9});SAILS.push({sec:1,type:"tri",a:V.add(mp(0,17.2),[-.25,0,0]),b:[-.25,8.7,-22],c:[-.25,5.9,-15],belly:-.7});
SAILS.push({sec:3,type:"gaff",a:mp(1,MAST[1].L-1.3),b:[0,MAST[1].L+.95,MAST[1].z+.0+8.4],c:[0,DECK+3.95,MAST[1].z+12.8],d:mp(1,DECK+3.6),belly:.9});
const hash=(a,b,c)=>{let h=a*374761393+b*668265263+c*2147483647;h=(h^(h>>>13))*1274126177;return((h^(h>>>16))>>>0)/4294967296};
const HOLE=[0,.03,.06,.1,.15,.2,.27,.34,.42,.5];
function sails(i,lvl,seed){const s=new Mesh(),soot=Math.min(.55,lvl*.06),cv=C.canvas.map(v=>v*(1-soot)),ember=[1,.42,.12];
 for(let n=0;n<SAILS.length;n++){const S=SAILS[n];if(S.sec!==i)continue;const nu=7,nv=6,hole=HOLE[lvl]||0,burn=lvl>=7?.1+(lvl-7)*.07:0;
  const pt=S.type==="sq"?(u,v)=>{const w=lerp(S.tw,S.bw,v),b=S.belly*Math.pow(Math.sin(Math.PI*u),.7)*Math.sin(Math.PI*v),fl=lvl>3?(hash(seed,n*31+Math.round(u*nu),Math.round(v*nv))-.5)*.25*lvl*.1:0;return[w*(u-.5),lerp(S.ty,S.by,v)+fl,S.z-b]}
   :S.type==="tri"?(u,v)=>{const p=V.add(S.a,V.add(V.sc(V.sub(S.b,S.a),u*(1-v)),V.sc(V.sub(S.c,S.a),v)));p[0]+=S.belly*Math.sin(Math.PI*u)*Math.sin(Math.PI*Math.min(1,v+.1))*(1-v);return p}
   :(u,v)=>{const top=V.lp(S.a,S.b,u),bot=V.lp(S.d,S.c,u),p=V.lp(top,bot,v);p[0]+=S.belly*Math.sin(Math.PI*u)*Math.sin(Math.PI*v);return p};
  const NU=Math.round(nu*SP.sub),NV=Math.round(nv*SP.sub),e=.004,nrm=(u,v)=>{if(S.type==="tri")v=Math.min(v,.96);const a=V.sub(pt(Math.min(1,u+e),v),pt(Math.max(0,u-e),v)),b=V.sub(pt(u,Math.min(1,v+e)),pt(u,Math.max(0,v-e)));return V.nz(V.cr(a,b))};
  for(let a2=0;a2<NU;a2++)for(let b2=0;b2<NV;b2++){const a=Math.floor(a2*nu/NU),b=Math.floor(b2*nv/NV),h=hash(seed,n*97+a,b);if(h<hole)continue;const nearHole=lvl>=2&&(hash(seed,n*97+a+1,b)<hole||hash(seed,n*97+a,b+1)<hole);
   const col=burn&&h<hole+burn?ember:nearHole?cv.map(v=>v*.62):cv,k=burn&&h<hole+burn?2:6,u0=a2/NU,v0=b2/NV,u1=(a2+1)/NU,v1=(b2+1)/NV,P=[[u0,v0],[u1,v0],[u1,v1],[u0,v1]];
   const Q=P.map(([u,v])=>pt(u,v)),N=P.map(([u,v])=>nrm(u,v));s.tri(Q[0],Q[1],Q[2],col,k,N[0],N[1],N[2]);s.tri(Q[0],Q[2],Q[3],col,k,N[0],N[2],N[3])}}
 return s}
// ---------- rigging: each line belongs to a section, and has a rank at which it is shot through (then it hangs slack)
const RIG=[];const rl=(a,b,sec)=>RIG.push({a,b,sec});
for(let m=0;m<2;m++){const A=MAST[m],zc=m?1.9:-7.9;for(const s of[-1,1]){const top=mp(m,A.L-.4),ch=[];for(let k=0;k<5;k++){const zz=zc-.6+k*.55;ch.push([s*(hx(zz,4.9)+.4),4.95,zz])}
  for(const c of ch)rl([s*.35,top[1],top[2]],c,SEC.findIndex(x=>x.m===m&&x.k===0));
  for(let y=5.6;y<A.L-1.4;y+=.55)for(let k=0;k<4;k++){const f=(y-4.95)/(top[1]-4.95);rl(V.lp(ch[k],[s*.35,top[1],top[2]],f),V.lp(ch[k+1],[s*.35,top[1],top[2]],f),SEC.findIndex(x=>x.m===m&&x.k===0))}
  const tt=mp(m,A.T-.2);for(let k=0;k<3;k++)rl([s*.2,tt[1],tt[2]],[s*1.45,A.L+.08,mp(m,A.L)[2]+k*.55],SEC.findIndex(x=>x.m===m&&x.k===1));
  rl([s*.2,tt[1],tt[2]],[s*(hx(zc+4.2,5.0)+.3),5.0,zc+4.2],SEC.findIndex(x=>x.m===m&&x.k===1));const gt=mp(m,A.G-.3);rl([s*.12,gt[1],gt[2]],[s*(hx(zc+5.4,5.0)+.3),5.0,zc+5.4],SEC.findIndex(x=>x.m===m&&x.k===2));
  for(const k of[0,1,2]){const y=yardY(m,k),c=mp(m,y),len=A.yl[k];rl([0,y+1.5,c[2]-.2],[s*len/2,y,c[2]-.38],SEC.findIndex(x=>x.m===m&&x.k===k))}}}
rl(mp(0,14.4),[0,8.4,-21.4],0);rl(mp(0,20.9),[0,9.8,-27.4],1);rl(mp(0,26.6),[0,10.3,-28.3],2);rl(mp(1,15.2),mp(0,DECK+1.2),3);rl(mp(1,22.6),mp(0,14.8),4);rl(mp(1,28.4),mp(0,21.5),5);rl([0,8.5,-21.6],[0,3.4,-14.2],0);
function lines(lvl,alive,seed){const L=new Lines(),cut=[0,.02,.05,.09,.14,.2,.27,.34,.42,.5][lvl]||0;
 for(let n=0;n<RIG.length;n++){const l=RIG[n];if(!alive[l.sec])continue;const h=hash(seed,n,7);if(h<cut){const len=Math.hypot(l.b[0]-l.a[0],l.b[1]-l.a[1],l.b[2]-l.a[2]);const top=l.a[1]>l.b[1]?l.a:l.b;
   L.seg(top,[top[0]+(h-.5)*1.5,top[1]-len*.45,top[2]+(hash(seed,n,9)-.5)*1.5],C.rope);continue}L.seg(l.a,l.b,C.rope)}return L}
// ---------- flags: ensign at the gaff peak (main lower section), long pennant at the main truck
function flags(t,kind,pat){pat=pat||flagPat(DEFCZ);const s=new Mesh(),A=MAST[1],pk=[0,A.L+.85,A.z+8.55];const nx=16,ny=10,F=(i,j)=>{const z=i/nx*2.6,y=j/ny*1.7;return[Math.sin(z*2.3-t*6)*.25*(z/2.6+.15),pk[1]-.25-y,pk[2]+1.15+z]};
 for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)s.quad(F(i,j),F(i+1,j),F(i+1,j+1),F(i,j+1),pat(i,j));
 const pt=mp(1,A.G+.1),pf=(i,j)=>{const z=i/10*5.5,w=.32*(1-i/10);return[Math.sin(z*1.4-t*7)*.3*(z/5.5),pt[1]-j*w,pt[2]+.1+z]};for(let i=0;i<10;i++)s.quad(pf(i,0),pf(i+1,0),pf(i+1,1),pf(i,1),kind?[.55,.05,.04]:[.6,.48,.15]);return s}
// ---------- fire spots (ship-local), revealed in order as damage grows
const FIRES=[[0,DECK+.3,-1.9],[1.6,DECK+.4,6.2],[-1.8,DECK+.4,-8.5],[0,DECK+1.4,-4.2],[2.2,YS(4)+.2,4],[-2.4,YS(-3)+.2,-3],[0,DECK+.5,9],[1.9,DECK+.3,-6],[-1.2,DECK+.3,3.5],[0,DECK+.2,-11.5]];
return{name:"Brig",HX:hx,FLAGSEC:3,hull,spars,sails,SAILS,lines,flags,SEC,FALL,hx,YS,PORTS,FIRES,WOOD:["hullw","wood","dark"],BAND:[C.ochre,C.red],info:{ZB,ZS,DECK,WL,FLOOR,PY:4.42},stern:[0,YS(ZS)+1.2,ZS+.3],MAST,C}})();
