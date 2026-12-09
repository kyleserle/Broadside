// ---------- the fleet players choose from. Every design keeps the same strength: 10 guns a side and 6 mast sections that are
// shot away at the same damage levels, so the choice is only how your ship looks. Each design returns the brig's interface (warship.js).
const SHIPKIT=(()=>{const{M,V,Mesh,Lines}=W3;
const ss=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)},c01=v=>Math.max(0,Math.min(1,v)),lerp=(a,b,t)=>a+(b-a)*t;
const hash=(a,b,c)=>{let h=a*374761393+b*668265263+c*2147483647;h=(h^(h>>>13))*1274126177;return((h^(h>>>16))>>>0)/4294967296};
const HOLE=[0,.03,.06,.1,.15,.2,.27,.34,.42,.5],CUT=[0,.02,.05,.09,.14,.2,.27,.34,.42,.5];
// hull form from half-breadth B(z), keel YK(z), sheer YS(z), fullness KF(z) and tumblehome TH (starting at fraction TT of the side)
function form(G){const HX=(z,t)=>G.B(z)*(1-Math.pow(1-c01(t),G.KF(z)))*(1-G.TH*ss(G.TT,1,t));
 const hx=(z,y)=>{const yk=G.YK(z),ys=G.YS(z);return HX(z,(y-yk)/(ys-yk))},P=(z,t,s)=>[s*HX(z,t),G.YK(z)+(G.YS(z)-G.YK(z))*t,z];return{HX,hx,P}}
function skin(m,G,F,paint,NZ=96,NT=34){for(const s of[-1,1]){const Gr=[],Nn=[];for(let i=0;i<=NZ;i++){Gr[i]=[];Nn[i]=[];const z=G.ZB+(G.ZS-G.ZB)*i/NZ;for(let j=0;j<=NT;j++){const t=j/NT,e=.01;Gr[i][j]=F.P(z,t,s);
   let n=V.nz(V.cr(V.sub(F.P(z,Math.min(1,t+e),s),F.P(z,Math.max(0,t-e),s)),V.sub(F.P(Math.min(G.ZS,z+e),t,s),F.P(Math.max(G.ZB,z-e),t,s))));if(n[0]*s<0)n=V.sc(n,-1);Nn[i][j]=n}}
  for(let i=0;i<NZ;i++)for(let j=0;j<NT;j++){const a=Gr[i][j],b=Gr[i+1][j],c=Gr[i+1][j+1],d=Gr[i][j+1],col=paint((a[1]+c[1])/2,(a[2]+c[2])/2,i,j,s);
   m.tri(a,b,c,col,0,Nn[i][j],Nn[i+1][j],Nn[i+1][j+1]);m.tri(a,c,d,col,0,Nn[i][j],Nn[i+1][j+1],Nn[i][j+1])}}}
// inside face of the bulwark, from the deck at that point up to the rail
function inner(m,G,F,deckY,z0,z1,col,n=80){for(const s of[-1,1])for(let i=0;i<n;i++){const za=z0+(z1-z0)*i/n,zb=z0+(z1-z0)*(i+1)/n,ya=deckY(za),yb=deckY(zb);if(G.YS(za)-ya<.08)continue;
  m.quad([s*(F.hx(za,ya)-.16),ya,za],[s*(F.hx(zb,yb)-.16),yb,zb],[s*(F.hx(zb,G.YS(zb))-.16),G.YS(zb),zb],[s*(F.hx(za,G.YS(za))-.16),G.YS(za),za],col)}}
function deck(m,F,z0,z1,y,col,n=30){for(let i=0;i<n;i++){const za=z0+(z1-z0)*i/n,zb=z0+(z1-z0)*(i+1)/n,xa=F.hx(za,y)-.1,xb=F.hx(zb,y)-.1;m.quad([-xa,y,za],[-xb,y,zb],[xb,y,zb],[xa,y,za],col,4)}}
// a bulkhead across the ship at z from deck y0 up to y1, with doors and lit windows
function bulkhead(m,F,z,y0,y1,col,dark,doors,lit,face){const w0=F.hx(z,y0)-.12,w1=F.hx(z,y1)-.12;m.quad([-w0,y0,z],[w0,y0,z],[w1,y1,z],[-w1,y1,z],col);
 for(const x of doors)m.bx(x,y0+.65,z+face*.03,.75,1.3,.06,dark);for(const x of lit)m.bx(x,y0+(y1-y0)*.62,z+face*.03,.42,.34,.05,[1,.62,.28],2)}
function rail(m,a,b,y,h,col,n){m.cyl([a[0],y+h,a[1]],[b[0],y+h,b[1]],.07,.07,5,col);for(let i=0;i<=n;i++){const x=lerp(a[0],b[0],i/n),z=lerp(a[1],b[1],i/n);m.cyl([x,y,z],[x,y+h,z],.05,.05,4,col)}}
// masts made of sections that can be shot away; mp(m,y) is a point on mast m at height y
function rigMasts(MAST){const mp=(m,y)=>[0,y,MAST[m].z+(y-MAST[m].base)*MAST[m].rk],SEC=[];
 MAST.forEach((A,m)=>A.tops.forEach((t,k)=>SEC.push({m,k,y0:k?A.tops[k-1]-1.6:A.base,y1:t+.25})));
 SEC.forEach((s,i)=>{s.i=i;s.pivot=mp(s.m,s.y0+(s.k?1.2:0));s.parent=s.k?i-1:-1});return{mp,SEC}}
// sails: square (sq), triangular (tri: also used for lateens) and gaff, with holes, scorching and burning edges as damage grows
function sailer(SAILS,canvas,worn=0){return(i,lvl,seed)=>{const s=new Mesh(),soot=Math.min(.55,lvl*.06),cv=canvas.map(v=>v*(1-soot)),ember=[1,.42,.12];
 for(let n=0;n<SAILS.length;n++){const S=SAILS[n];if(S.sec!==i)continue;const nu=S.nu||7,nv=S.nv||6,hole=HOLE[lvl]||0,burn=lvl>=7?.1+(lvl-7)*.07:0;
  const pt=S.type==="sq"?(u,v)=>{const w=lerp(S.tw,S.bw,v),b=S.belly*Math.pow(Math.sin(Math.PI*u),.7)*Math.sin(Math.PI*v),fl=lvl>3?(hash(seed,n*31+Math.round(u*nu),Math.round(v*nv))-.5)*.25*lvl*.1:0;return[w*(u-.5),lerp(S.ty,S.by,v)+fl,S.z-b]}
   :S.type==="tri"?(u,v)=>{const p=V.add(S.a,V.add(V.sc(V.sub(S.b,S.a),u*(1-v)),V.sc(V.sub(S.c,S.a),v)));p[0]+=S.belly*Math.sin(Math.PI*u)*Math.sin(Math.PI*Math.min(1,v+.1))*(1-v);return p}
   :(u,v)=>{const top=V.lp(S.a,S.b,u),bot=V.lp(S.d,S.c,u),p=V.lp(top,bot,v);p[0]+=S.belly*Math.sin(Math.PI*u)*Math.sin(Math.PI*v);return p};
  const NU=Math.round(nu*SP.sub),NV=Math.round(nv*SP.sub),nrm=sailN(pt,S.type==="tri");
  // tears: a base cell may hold one, an irregular blot stretched a little along the cloth, its edge roughened by noise.
  // Battle damage follows the ship's seed; a design's built-in wear (worn) uses a fixed seed so it looks the same every time.
  const H=[];for(let a=0;a<nu;a++)for(let b=0;b<nv;b++){const h=hash(seed,n*97+a,b),w=worn?hash(7919,n*97+a,b):1,bt=h<hole,sd=bt?seed:7919;if(!bt&&w>=worn)continue;const k=bt?1:.62;
   H.push([(a+.2+.6*hash(sd,n*7+a,b+50))/nu,(b+.2+.6*hash(sd,n*7+a,b+90))/nv,(.4+.5*hash(sd,a+11,b+n))*k/nu,(.48+.6*hash(sd,a+23,b+n))*k/nv])}
  const ns=H.length?(seed%997)+n*13:0,fld=(u,v)=>{let m=9;for(const h of H){const du=(u-h[0])/h[2],dv=(v-h[1])/h[3],d=du*du+dv*dv;if(d<m)m=d}return Math.sqrt(m)+(vnz(ns,u*nu*2.6,v*nv*2.6)-.5)*.6+(vnz(ns+5,u*nu*7,v*nv*7)-.5)*.22};
  for(let a2=0;a2<NU;a2++)for(let b2=0;b2<NV;b2++){const a=Math.floor(a2*nu/NU),stripe=S.stripe&&a%2?S.stripe:null,base=stripe?stripe.map(v=>v*(1-soot)):cv,u0=a2/NU,v0=b2/NV,u1=(a2+1)/NU,v1=(b2+1)/NV;
   if(!H.length||Math.min(fld(u0,v0),fld(u1,v0),fld(u1,v1),fld(u0,v1),fld((u0+u1)/2,(v0+v1)/2))>1.5){sailQ(s,pt,nrm,u0,v0,u1,v1,base,6);continue}
   // near a tear: split the cell 3x3 and cut each piece by the tear's edge, keeping corner triangles so the edge comes out jagged
   const R=3,F=[];for(let x=0;x<=R;x++){F[x]=[];for(let y=0;y<=R;y++)F[x][y]=fld(lerp(u0,u1,x/R),lerp(v0,v1,y/R))}
   for(let x=0;x<R;x++)for(let y=0;y<R;y++){const C=[[x,y],[x+1,y],[x+1,y+1],[x,y+1]],q=C.map(([i,j])=>F[i][j]),inn=q.map(z=>z<1),cnt=inn.filter(Boolean).length;if(cnt>1)continue;
    const av=(q[0]+q[1]+q[2]+q[3])/4,hot=burn&&av<1+burn*3,col=hot?ember:av<1.18?base.map(v=>v*.5):av<1.38?base.map(v=>v*.74):base,kk=hot?2:6,UV=C.map(([i,j])=>[lerp(u0,u1,i/R),lerp(v0,v1,j/R)]);
    if(!cnt){sailQ(s,pt,nrm,UV[0][0],UV[0][1],UV[2][0],UV[2][1],col,kk);continue}
    const o=inn.indexOf(true),T=[1,2,3].map(d=>UV[(o+d)%4]);s.tri(pt(...T[0]),pt(...T[1]),pt(...T[2]),col,kk,nrm(...T[0]),nrm(...T[1]),nrm(...T[2]))}}}
 return s}}
// smooth value noise from the hash, for roughening tear edges
function vnz(sd,x,y){const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,F=f*f*(3-2*f),G=g*g*(3-2*g),a=hash(sd,i,j),b=hash(sd,i+1,j),c=hash(sd,i,j+1),d=hash(sd,i+1,j+1);return a+(b-a)*F+(c-a)*G+(a-b-c+d)*F*G}
// a sail cell as two triangles with normals taken from the sail's own curve, so the cloth shades smoothly
function sailN(pt,tri){const e=.004;return(u,v)=>{if(tri)v=Math.min(v,.96);const a=V.sub(pt(Math.min(1,u+e),v),pt(Math.max(0,u-e),v)),b=V.sub(pt(u,Math.min(1,v+e)),pt(u,Math.max(0,v-e)));return V.nz(V.cr(a,b))}}
function sailQ(s,pt,nrm,u0,v0,u1,v1,col,k){const P=[[u0,v0],[u1,v0],[u1,v1],[u0,v1]].map(([u,v])=>pt(u,v)),N=[[u0,v0],[u1,v0],[u1,v1],[u0,v1]].map(([u,v])=>nrm(u,v));
 s.tri(P[0],P[1],P[2],col,k,N[0],N[1],N[2]);s.tri(P[0],P[2],P[3],col,k,N[0],N[2],N[3])}
// rigging: each line belongs to a section and is shot through (left hanging slack) as damage grows
function liner(RIG,rope){return(lvl,alive,seed)=>{const L=new Lines(),cut=CUT[lvl]||0;
 for(let n=0;n<RIG.length;n++){const l=RIG[n];if(!alive[l.sec])continue;const h=hash(seed,n,7);if(h<cut){const len=Math.hypot(l.b[0]-l.a[0],l.b[1]-l.a[1],l.b[2]-l.a[2]),top=l.a[1]>l.b[1]?l.a:l.b;
   L.seg(top,[top[0]+(h-.5)*1.5,top[1]-len*.45,top[2]+(hash(seed,n,9)-.5)*1.5],rope);continue}L.seg(l.a,l.b,rope)}return L}}
// shrouds with ratlines from a masthead down to points along the rail on both sides
function shrouds(rl,F,G,mp,m,yTop,zc,sec,n=5,ext=.35,sides=[-1,1]){for(const s of sides){const top=mp(m,yTop),ch=[];for(let k=0;k<n;k++){const zz=zc-.6+k*.55;ch.push([s*(F.hx(zz,G.YS(zz)-.15)+ext),G.YS(zz)-.05,zz])}
  for(const c of ch)rl([s*.35,top[1],top[2]],c,sec);const y0=ch[0][1];
  for(let y=y0+.6;y<top[1]-1.4;y+=.55)for(let k=0;k<n-1;k++){const f=(y-y0)/(top[1]-y0);rl(V.lp(ch[k],[s*.35,top[1],top[2]],f),V.lp(ch[k+1],[s*.35,top[1],top[2]],f),sec)}}}
return{ss,c01,lerp,hash,form,skin,inner,deck,bulkhead,rail,rigMasts,sailer,liner,shrouds,sailN,sailQ,M,V,Mesh,Lines}})();
// the brig (warship.js) shares the same sail builder, so all four designs tear the same way
WS.sails=SHIPKIT.sailer(WS.SAILS,WS.C.canvas);

// ===== GALLEON: a Spanish war galleon of the 1600s. High forecastle and stepped stern castle, gun ports along the lower hull,
// a gilded stern with two tiers of lit gallery windows and three lanterns, beakhead with a lion, steep bowsprit with a spritsail,
// fighting tops, square courses and topsails on fore and main, and a lateen mizzen.
const GAL=(()=>{const K=SHIPKIT,{M,V,Mesh,ss,c01,lerp}=K;
const ZB=-13,ZS=12.5,ZM=-1,WL=2.5,DECK=4.4,FC=6.7,QD=6.9,PD=8.6,ZF=-9.3,ZQ=2.3,ZP=7.1;
const C={tar:[.16,.12,.08],wood:[.3,.18,.1],sternw:[.17,.1,.06],dark:[.13,.08,.05],black:[.07,.06,.05],gold:[.8,.6,.22],deck:[.5,.39,.26],inner:[.42,.12,.07],
 mast:[.44,.32,.19],canvas:[.62,.56,.44],rope:[.09,.07,.05],iron:[.1,.1,.11],win:[1,.62,.28],pale:[.82,.76,.62],ochre:[.66,.48,.17],red:[.52,.13,.08]};if(SP.pal)C.mast=C.mast.map(v=>v*(1-.32*SP.pal));
const G={ZB,ZS,TH:.2,TT:.5,
 B:z=>z<ZM?4.3*Math.pow(Math.max(0,1-((z-ZM)/(ZB-ZM))**2),.5):4.3*(1-.33*((z-ZM)/(ZS-ZM))**2),
 YK:z=>(z<-8?1.4*((-8-z)/5)**2:0)+(z>9?.5*((z-9)/3.5)**2:0),
 YS:z=>5.6+1.6*ss(-8.8,-9.8,z)+.35*ss(-11,-13,z)+1.9*ss(1.8,2.8,z)+1.7*ss(6.6,7.6,z)+.4*ss(10.5,12.5,z),
 KF:z=>{const u=z<ZM?(z-ZM)/(ZB-ZM):(z-ZM)/(ZS-ZM)*.8;return 1.6+2.4*c01(1-u*u)}};
const F=K.form(G),hx=F.hx,YS=G.YS;
const deckY=z=>z<ZF?FC:z<ZQ?DECK:z<ZP?QD:PD;
const PORTS=[-9.4,-7.3,-5.2,-3.1,-1,1.1,3.2,5.3,7.4,9.5],PY0=3.55,PY1=4.15;
function hull(band){const m=new Mesh();
 const paint=(y,z,i,j)=>{const sh=j%2?1:.86;if(y<WL-.05)return C.tar.map(v=>v*sh);if(Math.abs(y-3.15)<.13||Math.abs(y-4.75)<.13||Math.abs(y-6.25)<.12)return C.black;
  if(y>4.95&&y<5.45)return band.map(v=>v*sh);if(y>6.4){if(y>6.62&&y<7.12)return band.map(v=>v*.9*sh);const pil=Math.abs((z*1.25)%1)<.1;return pil?C.gold.map(v=>v*.8):C.wood.map(v=>v*.78*sh)}return C.wood.map(v=>v*sh)};
 K.skin(m,G,F,paint);
 K.inner(m,G,F,deckY,ZB+.7,ZS-.12,C.inner);
 // decks: waist, forecastle, quarterdeck and poop, with the bulkheads between them
 K.deck(m,F,ZF,ZQ,DECK,C.deck);K.deck(m,F,ZB+.7,ZF,FC,C.deck,12);K.deck(m,F,ZQ,ZP,QD,C.deck,10);K.deck(m,F,ZP,ZS-.1,PD,C.deck,12);
 K.bulkhead(m,F,ZF,DECK,FC,C.wood,C.dark,[-1.3,1.3],[0],1);K.bulkhead(m,F,ZQ,DECK,QD,C.wood,C.dark,[-1.5,1.5],[-2.6,0,2.6],-1);K.bulkhead(m,F,ZP,QD,PD,C.wood,C.dark,[0],[-1.8,1.8],-1);
 for(const[z,y]of[[ZF,FC],[ZQ,QD],[ZP,PD]]){const w=hx(z,y)-.2;K.rail(m,[-w,z],[w,z],y,.75,C.gold,14)}
 // gun deck: ports with red-lined lids raised, long guns run out; closed ports on the castles
 for(const s of[-1,1]){for(const z of PORTS){const xa=s*(hx(z,PY0)+.03),xb=s*(hx(z,PY1)+.03);m.quad([xa,PY0,z-.32],[xa,PY0,z+.32],[xb,PY1,z+.32],[xb,PY1,z-.32],C.black);
   if(!globalThis.SHUT_PORTS)m.at(M.ch(M.T(xb,PY1+.02,z),M.Rz(s*1.15),M.T(0,-.28,0)),()=>{m.box(.06,.56,.66,C.dark);m.bx(s*-.035,0,0,.01,.52,.6,C.inner)});
   const e=hx(z,3.85)-(globalThis.SHUT_PORTS?.8:0);m.cyl([s*(e-.8),3.85,z],[s*(e+.55),3.85,z],.16,.12,8,C.iron,0,true);m.cyl([s*(e+.42),3.85,z],[s*(e+.58),3.85,z],.17,.17,8,C.iron,0,true)}
  for(const z of[3.6,5.2,8.2,9.8,-10.8,-11.9]){const y=z>0?(z<ZP?7.55:9.1):7.15,x=s*(hx(z,y)+.02);m.bx(x,y,z,.05,.42,.46,C.black);m.bx(x+s*.02,y,z,.03,.5,.54,C.gold)}
  // channels, chains, catheads, quarter galleries
  for(const z of[-6.6,0.2,7.4]){const y=z>ZQ?7.9:6.0;m.bx(s*(hx(z,y)+.24),y,z+.4,.46,.12,2.8,C.black)}
  m.bx(s*(hx(-11.4,7.2)+.4),7.35,-11.4,1.1,.28,.28,C.dark);
  m.at(M.T(s*(hx(10.4,7.6)+.32),7.6,10.4),()=>{m.box(.7,2.6,2.2,C.wood);m.bx(0,1.4,0,.9,.25,2.4,C.gold);m.bx(0,-1.35,0,.9,.25,2.4,C.gold);
   for(const z of[-.6,.6]){m.bx(s*.36,.25,z,.04,.7,.42,C.win,2);m.bx(s*.38,.25,z,.04,.8,.52,C.gold)}m.at(M.T(0,-1.6,0),()=>m.lathe([[.9,0],[.5,-.6],[0,-.9]],8,C.gold))})}
 // waist: hatch gratings, capstan, ship's boat, bell
 for(const[z,w,d]of[[-6.4,1.6,1.6],[-1.8,1.9,2.2]]){m.bx(0,DECK+.15,z,w+.2,.3,d+.2,C.dark);for(let k=-2;k<=2;k++){m.bx(k*w/5,DECK+.31,z,.05,.02,d,C.dark);m.bx(0,DECK+.31,z+k*d/5,w,.02,.05,C.dark)}m.bx(0,DECK+.3,z,w,.01,d,[.3,.2,.12])}
 m.cyl([0,DECK,1.2],[0,DECK+.9,1.2],.42,.35,10,C.wood,0,true);for(let k=0;k<4;k++){const a=k*Math.PI/4;m.at(M.ch(M.T(0,DECK+.75,1.2),M.Ry(a)),()=>m.box(2.2,.06,.08,C.dark))}
 {const bz=[-5.2,-2.6],bn=8;for(let i=0;i<bn;i++)for(let j=0;j<4;j++){const f=(q,t,s)=>{const u=(q/bn)*2-1,z=lerp(bz[0],bz[1],q/bn),b=.8*Math.sqrt(Math.max(0,1-u*u)),x=s*b*(1-Math.pow(1-t/4,2)),y=DECK+1.0+.5*(t/4);return[x,y,z]};
  for(const s of[-1,1])m.quad(f(i,j,s),f(i+1,j,s),f(i+1,j+1,s),f(i,j+1,s),[.3,.22,.14])}for(const z of[-4.9,-2.9])m.bx(0,DECK+.55,z,2.2,.9,.22,C.dark)}
 m.at(M.T(0,FC+.9,ZF-.4),()=>{m.bx(0,.2,0,.7,.08,.08,C.dark);m.at(M.T(0,-.12,0),()=>m.lathe([[0,.18],[.12,.12],[.2,-.18],[.24,-.24]],8,C.gold))});
 m.bx(0,QD+.5,5.6,.25,1,.25,C.dark);for(let i=0;i<14;i++){const a=i/14*Math.PI*2,b=(i+1)/14*Math.PI*2;m.cyl([Math.cos(a)*.55,QD+1.3+Math.sin(a)*.55,5.4],[Math.cos(b)*.55,QD+1.3+Math.sin(b)*.55,5.4],.035,.035,4,C.wood)}
 // stern: flat transom, two galleries of lit windows with gilded frames, a stern walk, carved crest and three lanterns
 const tr=[];for(let j=0;j<=12;j++)tr.push(F.P(ZS,j/12,1));for(let j=12;j>=0;j--)tr.push(F.P(ZS,j/12,-1));m.fan(tr,C.sternw);
 for(const[y,n,w]of[[6.25,5,.62],[7.95,4,.66]]){const half=hx(ZS,y)-.4;for(let k=0;k<n;k++){const x=-half+(2*half)*(k+.5)/n;m.bx(x,y,ZS+.06,w,.62,.04,C.win,2);m.bx(x,y,ZS+.08,.07,.66,.05,C.gold);m.bx(x,y,ZS+.08,w,.06,.05,C.gold)}
  m.bx(0,y-.45,ZS+.1,2*half+.5,.12,.12,C.gold);m.bx(0,y+.45,ZS+.1,2*half+.5,.12,.12,C.gold)}
 {const yw=7.15,w=hx(ZS,yw);m.bx(0,yw,ZS+.45,2*w,.1,.9,C.dark);K.rail(m,[-w,ZS+.85],[w,ZS+.85],yw,.6,C.gold,12)}
 m.at(M.T(0,YS(ZS)-.25,ZS+.12),()=>{m.box(2.4,.9,.12,C.gold);m.bx(0,.2,.05,1.2,.5,.08,band);m.at(M.T(0,.6,0),()=>m.lathe([[.0,.5],[.35,.2],[.4,0],[0,0]],6,C.gold))});
 for(const[x,y,r]of[[0,YS(ZS)+1.0,.5],[-2.05,YS(ZS)+.55,.32],[2.05,YS(ZS)+.55,.32]]){m.cyl([x,YS(ZS)-.1,ZS+.2],[x,y-r,ZS+.3],.05,.05,4,C.black);m.at(M.T(x,y,ZS+.3),()=>{m.lathe([[0,-r],[r*.75,-r*.6],[r*.8,r*.3],[r*.5,r*.7],[0,r*.9]],6,C.win,2);m.at(M.T(0,r*.95,0),()=>m.sphere(r*.2,3,C.gold))})}
 // rudder, keel, stem, beakhead with a gilded lion, bowsprit and spritsail yard
 m.bx(0,2.4,ZS+.38,.3,4.8,1.0,C.dark);m.bx(0,-.06,-.5,.34,.24,24,C.dark);m.cyl([0,1.5,ZB-.1],[0,7.9,ZB-.55],.24,.2,6,C.dark);
 {const pts=[[0,5.35,ZB-.2],[0,5.15,ZB-3.6]];for(const s of[-1,1]){m.quad([s*1.3,5.5,ZB+.2],[s*.25,5.25,ZB-3.5],[s*.25,5.45,ZB-3.5],[s*1.3,5.7,ZB+.2],C.wood);K.rail(m,[s*1.25,ZB+.1],[s*.3,ZB-3.3],5.6,.55,C.gold,5)}
  m.quad([-1.3,5.55,ZB+.2],[1.3,5.55,ZB+.2],[.25,5.3,ZB-3.5],[-.25,5.3,ZB-3.5],C.deck,4);m.cyl(pts[0],pts[1],.3,.18,6,C.wood)}
 m.at(M.T(0,5.75,ZB-3.9),()=>{m.at(M.Rx(-.35),()=>m.lathe([[0,0],[.32,.05],[.36,.5],[.3,.85],[0,1]],8,C.gold));m.at(M.T(0,1.05,-.35),()=>{m.sphere(.32,5,C.gold);m.bx(0,-.05,-.3,.22,.2,.3,C.gold)})});
 return m}
// ---- masts: fore (2 sections), main (3), lateen mizzen on the quarterdeck (1)
const MAST=[{z:-7,rk:-.02,base:DECK,tops:[16.4,23.0],yl:[13.5,8.6]},{z:-.3,rk:.01,base:DECK,tops:[18.8,26.2,31.0],yl:[15.6,10.2,5.6]},{z:7.4,rk:.03,base:QD,tops:[19.2],yl:[0]}];
const{mp,SEC}=K.rigMasts(MAST),FALL=[8,5,9,6,3,7];
const yardY=(m,k)=>{const A=MAST[m],t=A.tops;return k===0?t[0]-1.2:t[k-1]+(t[k]-t[k-1])*(k===1?.66:.56)};
const LAT={a:[.55,20.2,7.4+6.9],b:[.55,9.1,7.4-5.4]};// mizzen lateen yard, high aft end and low fore end
function spars(i){const s=SEC[i],m=new Mesh(),A=MAST[s.m];if(s.m===2){m.cyl(mp(2,s.y0),mp(2,s.y1),.3,.16,8,C.mast);m.cyl(LAT.b,LAT.a,.14,.07,6,C.dark);
  const t=mp(2,A.tops[0]);m.at(M.T(t[0],t[1]-.6,t[2]),()=>m.lathe([[.55,0],[.7,.55],[0,.55]],10,C.dark));return m}
 const r0=[.44,.26,.14][s.k],r1=[.34,.17,.08][s.k];m.cyl(mp(s.m,s.y0),mp(s.m,s.y1),r0,r1,9,C.mast);
 // round fighting top (galleon-style tub) at the lower masthead, a smaller one above
 if(s.k<2){const t=mp(s.m,A.tops[s.k]),R=s.k?.8:1.25;m.at(M.T(t[0],t[1]-.55,t[2]),()=>{m.cyl([0,0,0],[0,.62,0],R,R*1.06,14,C.dark);const ring=[];for(let k=0;k<14;k++){const a=k/14*Math.PI*2;ring.push([Math.cos(a)*R,.05,Math.sin(a)*R])}m.fan(ring,C.dark);
  m.cyl([0,.62,0],[0,.7,0],R*1.08,R*1.08,14,C.gold)})}
 if(s.k===A.tops.length-1){const t=mp(s.m,A.tops[s.k]+.25);m.at(M.T(t[0],t[1]+.1,t[2]),()=>m.sphere(.14,3,C.gold))}
 const y=yardY(s.m,s.k),c=mp(s.m,y),len=A.yl[s.k];m.cyl([0,y,c[2]-.4],[-len/2,y,c[2]-.4],.18-.04*s.k,.07,6,C.dark);m.cyl([0,y,c[2]-.4],[len/2,y,c[2]-.4],.18-.04*s.k,.07,6,C.dark);
 if(s.m===0&&s.k===0){m.cyl([0,6.8,ZB+.3],[0,12.4,-22.4],.4,.22,8,C.mast);m.cyl([-3.4,10.3,-19.3],[3.4,10.3,-19.3],.1,.06,6,C.dark);m.at(M.T(0,12.5,-22.5),()=>m.cyl([0,0,0],[0,1.6,.3],.07,.05,4,C.mast))}
 return m}
const SAILS=[];
for(const[m,k]of[[0,0],[0,1],[1,0],[1,1],[1,2]]){const top=yardY(m,k),bot=k?yardY(m,k-1)+.3:(m?7.6:8.4),c=mp(m,(top+bot)/2),yl=MAST[m].yl;
 SAILS.push({sec:SEC.findIndex(s=>s.m===m&&s.k===k),type:"sq",ty:top-.15,by:bot,tw:yl[k]*.92,bw:(k?yl[k-1]:yl[k])*(k?.88:.98),z:c[2]-.5,belly:1.2+.25*k})}
SAILS.push({sec:0,type:"sq",ty:10.15,by:7.3,tw:6.4,bw:5.9,z:-19.5,belly:.8,nu:5,nv:4});// spritsail under the bowsprit
SAILS.push({sec:5,type:"tri",a:V.add(LAT.a,[.05,0,0]),b:V.add(LAT.b,[.05,0,0]),c:[.5,QD+1.6,12.2],belly:1.4});
// rigging
const RIG=[],rl=(a,b,sec)=>RIG.push({a,b,sec});
for(let m=0;m<2;m++){const A=MAST[m],s0=SEC.findIndex(s=>s.m===m&&s.k===0),s1=s0+1;K.shrouds(rl,F,G,mp,m,A.tops[0]-.6,A.z-.6,s0);
 for(const sd of[-1,1]){const tt=mp(m,A.tops[1]-.3);for(let k=0;k<3;k++)rl([sd*.2,tt[1],tt[2]],[sd*1.1,A.tops[0]+.05,mp(m,A.tops[0])[2]+k*.5-.5],s1)}
 for(let k=0;k<A.tops.length;k++){const y=yardY(m,k),c=mp(m,y),len=A.yl[k],sec=s0+k;for(const sd of[-1,1]){rl([0,y+1.4,c[2]-.2],[sd*len/2,y,c[2]-.4],sec);rl([sd*len/2,y,c[2]-.4],[sd*(hx(c[2]+6,YS(c[2]+6))-.1),YS(c[2]+6),c[2]+6],sec)}}}
K.shrouds(rl,F,G,mp,2,17.6,7.1,5,4);
rl(mp(0,15.6),[0,10.0,-19],0);rl(mp(0,22.4),[0,12.3,-22.2],1);rl(mp(1,18.0),mp(0,DECK+1.4),2);rl(mp(1,25.6),mp(0,16.0),3);rl(mp(1,30.4),mp(0,22.6),4);rl(mp(2,18.6),mp(1,DECK+1.6),5);
rl(LAT.a,[0,PD+.3,ZS-.3],5);rl(LAT.b,[0,DECK+.6,1.4],5);rl([-3.4,10.3,-19.3],[0,6.2,ZB+.6],0);rl([3.4,10.3,-19.3],[0,6.2,ZB+.6],0);
// flags: a big ensign on the stern staff (black with a bone saltire, or red with a gold one), drawn while the main lower mast stands
function flags(t,kind,pat){pat=pat||flagPat(DEFCZ);const s=new Mesh(),st=[0,YS(ZS)+4.6,ZS+.75],nx=16,ny=10,F2=(i,j)=>{const z=i/nx*3.6,y=j/ny*2.4;return[Math.sin(z*2.1-t*5.5)*.3*(z/3.6+.12),st[1]-.15-y,st[2]+.1+z]};
 for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)s.quad(F2(i,j),F2(i+1,j),F2(i+1,j+1),F2(i,j+1),pat(i,j));
 s.cyl([0,YS(ZS)-.2,ZS+.7],[0,st[1]+.3,ZS+.75],.07,.06,5,C.dark);s.at(M.T(0,st[1]+.4,ZS+.75),()=>s.sphere(.13,3,C.gold));return s}
const FIRES=[[0,DECK+.3,-4.2],[1.6,DECK+.4,.6],[-1.7,DECK+.4,-7.4],[0,QD+.3,4.2],[0,FC+.3,-11],[1.4,PD+.3,9.6],[-1.6,QD+.3,5.8],[2,DECK+.3,-2.2],[-1.1,DECK+.3,1.6],[0,PD+.3,11.4]];
return{name:"Galleon",HX:hx,hx,YS,FLAGSEC:2,hull,spars,sails:K.sailer(SAILS,C.canvas),lines:K.liner(RIG,C.rope),flags,SEC,FALL,PORTS,FIRES,BAND:[C.ochre,C.red],WOOD:["wood","sternw","dark"],
 info:{ZB,ZS,DECK,WL,FLOOR:1.4,PY:3.85},stern:[0,YS(ZS)+1.0,ZS+.3],MAST,C}})();

// ===== XEBEC: a Mediterranean corsair. Long, low and narrow, with a strong sheer, a spur beak forward and a stern platform
// overhanging the rudder. Three raked lateen masts, each carrying a pole topmast (square topsails on fore and main, a
// triangular topsail on the mizzen). Guns fire through ports in a painted bulwark; small sweep ports run below them.
const XEB=(()=>{const K=SHIPKIT,{M,V,Mesh,ss,c01,lerp}=K;
const ZB=-12.5,ZS=11,ZM=-1,WL=2.2,DECK=3.6,PY=4.15;
const C={tar:[.15,.11,.08],wood:[.33,.2,.11],dark:[.13,.08,.05],black:[.07,.06,.05],gold:[.78,.6,.24],deck:[.52,.41,.27],inner:[.4,.16,.09],
 mast:[.46,.33,.2],canvas:[.64,.58,.45],rope:[.09,.07,.05],iron:[.1,.1,.11],win:[1,.62,.28],ochre:[.66,.48,.17],red:[.5,.12,.07]};if(SP.pal)C.mast=C.mast.map(v=>v*(1-.32*SP.pal));
const G={ZB,ZS,TH:.08,TT:.6,
 B:z=>z<ZM?3.5*Math.pow(Math.max(0,1-((z-ZM)/(ZB-ZM))**2),.6):3.5*(1-.45*((z-ZM)/(ZS-ZM))**2),
 YK:z=>(z<-8?1.6*((-8-z)/4.5)**2:0)+(z>7?.9*((z-7)/4)**2:0),
 YS:z=>4.85+1.0*ss(-6,-12.5,z)+1.15*ss(4.5,11,z),
 KF:z=>{const u=z<ZM?(z-ZM)/(ZB-ZM):(z-ZM)/(ZS-ZM)*.85;return 1.5+2.2*c01(1-u*u)}};
const F=K.form(G),hx=F.hx,YS=G.YS,deckY=()=>DECK;
const PORTS=[-8.6,-6.8,-5,-3.2,-1.4,.4,2.2,4,5.8,7.6];
const PZ=ZS+3.1,PYP=YS(ZS)-.5;// stern platform: aft end and deck height
function hull(band){const m=new Mesh();
 const paint=(y,z,i,j)=>{const sh=j%2?1:.86;if(y<WL-.05)return C.tar.map(v=>v*sh);if(Math.abs(y-3.15)<.12)return C.black;if(y>YS(z)-.16)return C.black;
  if(y>DECK+.05)return band.map(v=>v*sh*(Math.abs(y-PY)<.32?1:.86));return C.wood.map(v=>v*sh)};
 K.skin(m,G,F,paint,90,30);
 K.inner(m,G,F,deckY,ZB+.8,ZS-.12,C.inner);
 K.deck(m,F,ZB+.8,ZS-.1,DECK,C.deck,40);
 // guns run out through square ports in the bulwark; sweep ports for the oars below
 for(const s of[-1,1]){for(const z of PORTS){const x=s*(hx(z,PY)+.02);m.bx(x,PY,z,.05,.5,.55,C.black);
   const e=hx(z,PY)-(globalThis.SHUT_PORTS?.8:0);m.cyl([s*(e-.9),PY,z],[s*(e+.5),PY,z],.14,.11,8,C.iron,0,true);m.cyl([s*(e+.38),PY,z],[s*(e+.52),PY,z],.15,.15,8,C.iron,0,true);
   m.bx(s*(e-.75),DECK+.2,z,.6,.4,.7,C.dark)}
  for(let z=-9.5;z<9;z+=1.8){const zz=z+.9;if(zz>8.6)continue;m.bx(s*(hx(zz,3.45)+.02),3.45,zz,.04,.16,.18,C.black)}
  // catheads and a long wale capping the bulwark
  m.bx(s*(hx(-9.6,YS(-9.6)-.3)+.35),YS(-9.6)-.3,-9.6,.9,.22,.22,C.dark)}
 // spur beak: a long tapering ram forward of the stem, with a small grating and a gilded tip
 {const s0=[0,3.2,ZB-.2],tip=[0,4.3,ZB-5.4];m.cyl(s0,tip,.42,.12,6,C.wood);m.cyl([0,1.5,ZB],[0,YS(ZB)+.3,ZB-.6],.22,.2,6,C.dark);
  for(const s of[-1,1]){m.quad([s*.9,4.6,ZB+.4],[s*.15,4.25,ZB-3.4],[s*.15,4.45,ZB-3.4],[s*.9,4.8,ZB+.4],C.wood);K.rail(m,[s*.85,ZB+.3],[s*.18,ZB-3.2],4.6,.4,C.dark,4)}
  m.quad([-.9,4.62,ZB+.4],[.9,4.62,ZB+.4],[.15,4.3,ZB-3.4],[-.15,4.3,ZB-3.4],C.deck,4);
  m.at(M.T(tip[0],tip[1],tip[2]),()=>m.sphere(.2,3,C.gold))}
 // stern: narrow transom with two lit windows, rudder, and the overhanging platform on two outrigger beams
 {const tr=[];for(let j=0;j<=10;j++)tr.push(F.P(ZS,j/10,1));for(let j=10;j>=0;j--)tr.push(F.P(ZS,j/10,-1));m.fan(tr,C.dark);
  for(const x of[-.55,.55]){m.bx(x,4.6,ZS+.05,.4,.42,.04,C.win,2);m.bx(x,4.6,ZS+.07,.48,.06,.05,C.gold)}
  m.bx(0,2.1,ZS+.3,.24,3.6,.9,C.dark);
  for(const s of[-1,1]){m.cyl([s*1.1,3.7,ZS-1.2],[s*1.0,PYP-.12,PZ-.2],.12,.1,5,C.dark);m.cyl([s*1.2,PYP-.1,ZS-2],[s*1.0,PYP-.1,PZ],.1,.1,5,C.dark)}
  const pw=z=>lerp(1.7,1.1,(z-ZS+.4)/(PZ-ZS+.4));
  m.quad([-pw(ZS-.4),PYP,ZS-.4],[pw(ZS-.4),PYP,ZS-.4],[pw(PZ),PYP,PZ],[-pw(PZ),PYP,PZ],C.deck,4);m.bx(0,PYP-.08,lerp(ZS-.4,PZ,.5),2.4,.14,PZ-ZS+.4,C.dark);
  for(const s of[-1,1])K.rail(m,[s*pw(ZS),ZS],[s*pw(PZ),PZ],PYP,.6,C.dark,4);K.rail(m,[-pw(PZ),PZ],[pw(PZ),PZ],PYP,.6,C.dark,3);
  m.cyl([0,PYP,PZ-.1],[0,PYP+2.2,PZ-.1],.05,.05,4,C.black);m.at(M.T(0,PYP+2.5,PZ-.1),()=>{const r=.42;m.lathe([[0,-r],[r*.75,-r*.6],[r*.8,r*.3],[r*.5,r*.7],[0,r*.9]],6,C.win,2);m.at(M.T(0,r*.95,0),()=>m.sphere(r*.2,3,C.gold))})}
 // deck: hatches, a capstan, the tiller and a low companion aft
 for(const[z,w,d]of[[-5.8,1.3,1.4],[-.2,1.5,1.8],[4.6,1.2,1.2]]){m.bx(0,DECK+.14,z,w+.2,.28,d+.2,C.dark);m.bx(0,DECK+.29,z,w,.01,d,[.3,.2,.12]);for(let k=-2;k<=2;k++){m.bx(k*w/5,DECK+.3,z,.05,.02,d,C.dark);m.bx(0,DECK+.3,z+k*d/5,w,.02,.05,C.dark)}}
 m.cyl([0,DECK,2.3],[0,DECK+.8,2.3],.36,.3,10,C.wood,0,true);for(let k=0;k<4;k++){const a=k*Math.PI/4;m.at(M.ch(M.T(0,DECK+.68,2.3),M.Ry(a)),()=>m.box(1.9,.05,.07,C.dark))}
 m.bx(0,DECK+.5,8.6,1.6,1,1.6,C.wood);m.bx(0,DECK+1.02,8.6,1.8,.08,1.8,C.dark);m.bx(0,DECK+.5,7.79,.6,.8,.04,C.dark);
 m.cyl([0,DECK+.9,ZS-.4],[0,DECK+.9,ZS-2.6],.07,.06,4,C.dark);
 m.bx(0,-.04,-1,.3,.22,22,C.dark);
 return m}
// ---- masts: three lateen masts raked forward, each with a pole topmast (two sections apiece)
const MAST=[{z:-8.6,rk:-.12,base:DECK,tops:[13.6,18.6]},{z:-.8,rk:-.05,base:DECK,tops:[15.6,21.2]},{z:7.0,rk:-.01,base:DECK,tops:[11.8,15.8]}];
const{mp,SEC}=K.rigMasts(MAST),FALL=[8,4,9,5,7,3];
const LY=[[13.0,.70,9.6,9.4],[15.0,.70,9.8,12.2],[11.2,.70,6.6,8.8]].map(([y,a,fl,al],m)=>{const P=mp(m,y),d=[0,Math.sin(a),Math.cos(a)],x=m===1?-.5:.5;
 return{P:[x,P[1],P[2]],lo:[x,P[1]-d[1]*fl,P[2]-d[2]*fl],hi:[x,P[1]+d[1]*al,P[2]+d[2]*al]}});
function spars(i){const s=SEC[i],m=new Mesh(),k=s.k;m.cyl(mp(s.m,s.y0),mp(s.m,s.y1),k?.17:.34,k?.07:.2,8,C.mast);
 if(k===0){const L=LY[s.m];m.cyl(L.lo,L.P,.08,.17,6,C.dark);m.cyl(L.P,L.hi,.17,.06,6,C.dark);const t=mp(s.m,MAST[s.m].tops[0]);m.at(M.T(t[0],t[1]-.3,t[2]),()=>m.box(.7,.5,.7,C.dark))}
 else{const t=mp(s.m,s.y1);m.at(M.T(t[0],t[1]+.08,t[2]),()=>m.sphere(.12,3,C.gold));}
 return m}
const SAILS=[];
for(let m=0;m<3;m++){const L=LY[m],sg=m===1?-1:1,clew=[.45*sg,DECK+1.3,[-3.6,6.3,13.2][m]];SAILS.push({sec:SEC.findIndex(s=>s.m===m&&s.k===0),type:"tri",a:L.hi,b:L.lo,c:clew,belly:(1.6-.3*(m===2))*sg,nu:7,nv:6})}
{const L=LY[2];SAILS.push({sec:5,type:"tri",a:mp(2,15.3),b:[.2,L.P[1]+.4,mp(2,L.P[1]+.4)[2]],c:L.hi,belly:.7,nu:5,nv:4})}
const RIG=[],rl=(a,b,sec)=>RIG.push({a,b,sec});
for(let m=0;m<3;m++){const A=MAST[m],s0=SEC.findIndex(s=>s.m===m&&s.k===0),L=LY[m];K.shrouds(rl,F,G,mp,m,A.tops[0]-.5,mp(m,DECK)[2]+.4,s0,3,.15,[-1]);
 const sg=m===1?-1:1;rl(L.lo,[0,m?DECK+.4:4.4,m?L.lo[2]+.6:ZB-4.9],s0);rl(L.hi,[.45*sg,DECK+1.3,[-3.6,6.3,13.2][m]],s0);rl(mp(m,A.tops[0]-.2),L.P,s0);rl([.45*sg,DECK+1.3,[-3.6,6.3,13.2][m]],[hx(mp(m,DECK)[2]+5,YS(mp(m,DECK)[2]+5))-.1,YS(mp(m,DECK)[2]+5),mp(m,DECK)[2]+5],s0);
 const s1=s0+1,tt=mp(m,A.tops[1]-.3);for(const sd of[-1,1])rl([-.15,tt[1],tt[2]],[-.45,A.tops[0]-.1,mp(m,A.tops[0])[2]+sd*.25],s1);if(m<2)rl(V.add(tt,[-.2,0,0]),[-.25,4.4,ZB-4.9],s1);else rl(V.add(tt,[-.2,0,0]),[-.3,PYP+.6,PZ-.2],s1)}
rl(V.add(mp(1,15),[-.3,0,0]),V.add(mp(0,DECK+1),[-.4,0,0]),2);rl(V.add(mp(2,11.4),[.3,0,0]),V.add(mp(1,DECK+1),[.4,0,0]),4);
// flag on the stern staff: a swallow-tailed ensign, black with a bone bar or red with a gold one
function flags(t,kind,pat){pat=pat||flagPat(DEFCZ);const s=new Mesh(),st=[0,PYP+5.4,PZ+.1],nx=16,ny=10,F2=(i,j)=>{const z=i/nx*3.4,y=j/ny*2.1;return[Math.sin(z*2.2-t*5.8)*.28*(z/3.4+.12),st[1]-.15-y,st[2]+.1+z]};
 for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const u=(i+.5)/nx,v=(j+.5)/ny;if(u>.8&&Math.abs(v-.5)<(u-.8)*1.8)continue;s.quad(F2(i,j),F2(i+1,j),F2(i+1,j+1),F2(i,j+1),pat(i,j))}
 s.cyl([0,PYP,PZ+.05],[0,st[1]+.3,PZ+.1],.07,.06,5,C.dark);s.at(M.T(0,st[1]+.4,PZ+.1),()=>s.sphere(.13,3,C.gold));return s}
const FIRES=[[0,DECK+.3,-4.2],[1.2,DECK+.3,.8],[-1.2,DECK+.3,-7.2],[0,DECK+.3,5.6],[0,DECK+.3,-9.8],[.8,DECK+.3,9.4],[-1.1,DECK+.3,3.2],[1.3,DECK+.3,-2.2],[-1,DECK+.3,-.8],[0,PYP+.3,ZS+1.6]];
return{name:"Xebec",HX:hx,hx,YS,FLAGSEC:2,hull,spars,sails:K.sailer(SAILS,C.canvas),lines:K.liner(RIG,C.rope),flags,SEC,FALL,PORTS,FIRES,BAND:[C.ochre,C.red],WOOD:["wood","dark"],
 info:{ZB,ZS,DECK,WL,FLOOR:1.2,PY},stern:[0,PYP+2.5,PZ-.1],MAST,C}})();

// ===== BLACK CORSAIR: a pirate frigate painted black, ship-rigged on three masts (a lower mast and topmast apiece) with
// weathered, patched sails, a spanker on the mizzen, jibs on a long jibboom, a skull figurehead and a skull-and-bones flag.
const BCR=(()=>{const K=SHIPKIT,{M,V,Mesh,ss,c01,lerp}=K;
const ZB=-13,ZS=12,ZM=-1,WL=2.3,DECK=4.2,FC=5.0,QD=5.25,ZF=-9.6,ZQ=5.2,PY=3.7;
const C={tar:[.12,.1,.08],hull:[.075,.07,.07],dark:[.1,.08,.07],black:[.04,.035,.035],bone:[.8,.76,.64],deck:[.4,.32,.23],inner:[.36,.08,.06],
 mast:[.24,.19,.14],canvas:[.36,.33,.29],rope:[.07,.06,.05],iron:[.12,.12,.13],win:[1,.42,.16],ochre:[.66,.48,.17],red:[.5,.12,.07]};
const G={ZB,ZS,TH:.14,TT:.55,
 B:z=>z<ZM?4.0*Math.pow(Math.max(0,1-((z-ZM)/(ZB-ZM))**2),.55):4.0*(1-.36*((z-ZM)/(ZS-ZM))**2),
 YK:z=>(z<-8.5?1.5*((-8.5-z)/4.5)**2:0)+(z>9?.6*((z-9)/3)**2:0),
 YS:z=>5.5+.55*ss(-9,-13,z)+.95*ss(4.4,5.8,z)+.3*ss(9,12,z),
 KF:z=>{const u=z<ZM?(z-ZM)/(ZB-ZM):(z-ZM)/(ZS-ZM)*.85;return 1.6+2.3*c01(1-u*u)}};
const F=K.form(G),hx=F.hx,YS=G.YS,deckY=z=>z<ZF?FC:z<ZQ?DECK:QD;
const PORTS=[-9.2,-7.2,-5.2,-3.2,-1.2,.8,2.8,4.8,6.8,8.8];
function hull(band){const m=new Mesh();
 const paint=(y,z,i,j)=>{const sh=j%2?1:.86;if(y<WL-.05)return C.tar.map(v=>v*sh);if(Math.abs(y-2.95)<.12||Math.abs(y-4.65)<.1)return C.black;
  if(Math.abs(y-PY)<.42)return band.map(v=>v*sh*.92);if(y>YS(z)-.14)return band.map(v=>v*.7);return C.hull.map(v=>v*(sh+.1))};
 K.skin(m,G,F,paint);
 K.inner(m,G,F,deckY,ZB+.7,ZS-.12,C.inner);
 K.deck(m,F,ZF,ZQ,DECK,C.deck);K.deck(m,F,ZB+.7,ZF,FC,C.deck,10);K.deck(m,F,ZQ,ZS-.1,QD,C.deck,14);
 K.bulkhead(m,F,ZF,DECK,FC,C.dark,C.black,[-1.3,1.3],[],1);K.bulkhead(m,F,ZQ,DECK,QD,C.dark,C.black,[-1.4,1.4],[0],-1);
 for(const[z,y]of[[ZF,FC],[ZQ,QD]]){const w=hx(z,y)-.2;K.rail(m,[-w,z],[w,z],y,.7,C.dark,12)}
 // ports with raised lids, red inside, long guns run out
 for(const s of[-1,1]){for(const z of PORTS){const ya=PY-.32,yb=PY+.32,xa=s*(hx(z,ya)+.03),xb=s*(hx(z,yb)+.03);m.quad([xa,ya,z-.33],[xa,ya,z+.33],[xb,yb,z+.33],[xb,yb,z-.33],C.black);
   if(!globalThis.SHUT_PORTS)m.at(M.ch(M.T(xb,yb+.02,z),M.Rz(s*1.15),M.T(0,-.3,0)),()=>{m.box(.06,.6,.68,C.black);m.bx(s*-.035,0,0,.01,.54,.62,C.inner)});
   const e=hx(z,PY)-(globalThis.SHUT_PORTS?.8:0);m.cyl([s*(e-.8),PY,z],[s*(e+.55),PY,z],.16,.12,8,C.iron,0,true);m.cyl([s*(e+.42),PY,z],[s*(e+.58),PY,z],.17,.17,8,C.iron,0,true)}
  for(const z of[-6.8,-.2,6.4]){const y=z>ZQ?6.2:5.25;m.bx(s*(hx(z,y)+.22),y,z+.4,.42,.12,2.6,C.black)}
  m.bx(s*(hx(-10.6,FC+.6)+.35),FC+.6,-10.6,1,.26,.26,C.dark);
  // quarter galleries
  m.at(M.T(s*(hx(10.4,5.6)+.25),5.6,10.4),()=>{m.box(.55,1.8,1.8,C.hull);m.bx(0,.95,0,.7,.16,2,band.map(v=>v*.7));for(const z of[-.45,.45])m.bx(s*.29,.15,z,.04,.55,.36,C.win,2);
   m.at(M.T(0,-1.05,0),()=>m.lathe([[.75,0],[.4,-.5],[0,-.7]],8,C.hull))})}
 // waist: gratings, capstan, a boat on the booms, helm and binnacle aft
 for(const[z,w,d]of[[-6.2,1.5,1.5],[-1.8,1.8,2]]){m.bx(0,DECK+.15,z,w+.2,.3,d+.2,C.black);m.bx(0,DECK+.3,z,w,.01,d,[.2,.14,.1]);for(let k=-2;k<=2;k++){m.bx(k*w/5,DECK+.31,z,.05,.02,d,C.black);m.bx(0,DECK+.31,z+k*d/5,w,.02,.05,C.black)}}
 m.cyl([0,DECK,1.6],[0,DECK+.9,1.6],.4,.33,10,C.dark,0,true);for(let k=0;k<4;k++){const a=k*Math.PI/4;m.at(M.ch(M.T(0,DECK+.75,1.6),M.Ry(a)),()=>m.box(2.1,.06,.08,C.black))}
 {const bz=[-5,-2.6],bn=8;for(let i=0;i<bn;i++)for(let j=0;j<4;j++){const f=(q,t,s)=>{const u=(q/bn)*2-1,z=lerp(bz[0],bz[1],q/bn),b=.75*Math.sqrt(Math.max(0,1-u*u)),x=s*b*(1-Math.pow(1-t/4,2)),y=DECK+.95+.45*(t/4);return[x,y,z]};
  for(const s of[-1,1])m.quad(f(i,j,s),f(i+1,j,s),f(i+1,j+1,s),f(i,j+1,s),[.2,.15,.11])}for(const z of[-4.7,-2.9])m.bx(0,DECK+.5,z,2,.85,.2,C.black)}
 m.bx(0,QD+.5,8.2,.22,1,.22,C.dark);for(let i=0;i<14;i++){const a=i/14*Math.PI*2,b=(i+1)/14*Math.PI*2;m.cyl([Math.cos(a)*.55,QD+1.3+Math.sin(a)*.55,8],[Math.cos(b)*.55,QD+1.3+Math.sin(b)*.55,8],.035,.035,4,C.dark)}
 m.bx(0,QD+.5,6.4,.5,.9,.5,C.dark);
 // stern: black transom with a row of red-lit windows, band trim and two lanterns
 {const tr=[];for(let j=0;j<=12;j++)tr.push(F.P(ZS,j/12,1));for(let j=12;j>=0;j--)tr.push(F.P(ZS,j/12,-1));m.fan(tr,C.hull);
  const y=5.75,half=hx(ZS,y)-.35;for(let k=0;k<5;k++){const x=-half+(2*half)*(k+.5)/5;m.bx(x,y,ZS+.06,.58,.6,.04,C.win,2);m.bx(x,y,ZS+.08,.07,.64,.05,band.map(v=>v*.7))}
  m.bx(0,y-.42,ZS+.1,2*half+.4,.1,.1,band.map(v=>v*.7));m.bx(0,y+.42,ZS+.1,2*half+.4,.1,.1,band.map(v=>v*.7));
  for(const x of[-1.6,1.6]){const yl=YS(ZS)+.8,r=.36;m.cyl([x,YS(ZS)-.1,ZS+.2],[x,yl-r,ZS+.3],.05,.05,4,C.black);m.at(M.T(x,yl,ZS+.3),()=>m.lathe([[0,-r],[r*.75,-r*.6],[r*.8,r*.3],[r*.5,r*.7],[0,r*.9]],6,C.win,2))}}
 // rudder, keel, stem, head rails and a skull figurehead
 m.bx(0,2.3,ZS+.36,.28,4.6,.9,C.black);m.bx(0,-.06,-.5,.32,.22,24,C.black);m.cyl([0,1.4,ZB-.1],[0,6.4,ZB-.6],.22,.2,6,C.black);
 for(const s of[-1,1])m.cyl([s*.9,5.4,ZB+.5],[s*.15,5.0,ZB-1.8],.07,.06,4,band.map(v=>v*.7));
 m.at(M.T(0,5.15,ZB-1.6),()=>{m.at(M.Rx(-.5),()=>m.lathe([[0,0],[.24,.05],[.28,.5],[0,.7]],8,C.black));m.at(M.T(0,.55,-.42),()=>{m.sphere(.34,5,C.bone);m.bx(0,-.28,-.12,.3,.18,.3,C.bone);
  for(const x of[-.13,.13])m.bx(x,.02,-.3,.12,.12,.06,C.black)})});
 return m}
// ---- masts: fore, main and mizzen, each a lower mast with its top and a topmast
const MAST=[{z:-7,rk:.02,base:DECK,tops:[15.4,23.2],yl:[13,9]},{z:-.5,rk:.03,base:DECK,tops:[16.8,25.6],yl:[14.6,10.4]},{z:6.8,rk:.05,base:QD,tops:[14.2,20.2],yl:[0,7]}];
const{mp,SEC}=K.rigMasts(MAST),FALL=[8,4,9,5,7,3];
const yardY=(m,k)=>{const t=MAST[m].tops;return k===0?t[0]-1.2:t[0]+(t[1]-t[0])*.62};
const GF={a:mp(2,13.2),b:[0,15.4,ZS+1.6]},BOOM={d:mp(2,QD+1.7),c:[0,QD+1.4,ZS+3.6]};// mizzen gaff and boom for the spanker
function spars(i){const s=SEC[i],m=new Mesh(),A=MAST[s.m],k=s.k;m.cyl(mp(s.m,s.y0),mp(s.m,s.y1),k?.2:.38,k?.09:.27,9,C.mast);
 if(k===0){const t=mp(s.m,A.tops[0]);m.at(M.T(t[0],t[1]-.5,t[2]+.2),()=>m.box(2.2,.16,1.8,C.dark))}
 else{const t=mp(s.m,s.y1);m.at(M.T(t[0],t[1]+.1,t[2]),()=>m.sphere(.13,3,C.bone))}
 if(A.yl[k]){const y=yardY(s.m,k),c=mp(s.m,y),len=A.yl[k];m.cyl([0,y,c[2]-.4],[-len/2,y,c[2]-.4],.17-.04*k,.07,6,C.dark);m.cyl([0,y,c[2]-.4],[len/2,y,c[2]-.4],.17-.04*k,.07,6,C.dark)}
 if(s.m===2&&k===0){m.cyl(GF.a,GF.b,.12,.07,6,C.dark);m.cyl(BOOM.d,BOOM.c,.13,.08,6,C.dark)}
 if(s.m===0&&k===0){m.cyl([0,6.1,ZB+.2],[0,10.2,-21.2],.36,.18,8,C.mast);m.cyl([0,9.4,-19.6],[0,11.8,-25.2],.16,.08,6,C.mast)}
 return m}
const SAILS=[];
for(const[m,k]of[[0,0],[0,1],[1,0],[1,1],[2,1]]){const top=yardY(m,k),bot=k?yardY(m,0)+.3:DECK+3.2,c=mp(m,(top+bot)/2),yl=MAST[m].yl;
 SAILS.push({sec:SEC.findIndex(s=>s.m===m&&s.k===k),type:"sq",ty:top-.15,by:bot,tw:yl[k]*.92,bw:(k&&yl[0]?yl[0]:yl[k])*(k?.88:.98),z:c[2]-.5,belly:1.1+.2*k})}
SAILS.push({sec:4,type:"gaff",a:V.add(GF.a,[0,0,.3]),b:GF.b,c:V.add(BOOM.c,[0,.2,0]),d:V.add(BOOM.d,[0,.2,.3]),belly:.9});
SAILS.push({sec:1,type:"tri",a:V.add(mp(0,21.6),[.2,0,0]),b:[.2,11.6,-24.8],c:[.2,7.4,-14.6],belly:.9});
SAILS.push({sec:0,type:"tri",a:V.add(mp(0,14.6),[-.3,0,0]),b:[-.3,9.9,-20.6],c:[-.3,6.6,-12.6],belly:-.8});
const RIG=[],rl=(a,b,sec)=>RIG.push({a,b,sec});
for(let m=0;m<3;m++){const A=MAST[m],s0=SEC.findIndex(s=>s.m===m&&s.k===0),s1=s0+1;K.shrouds(rl,F,G,mp,m,A.tops[0]-.6,A.z-.4,s0);
 for(const sd of[-1,1]){const tt=mp(m,A.tops[1]-.3);for(let q=0;q<3;q++)rl([sd*.18,tt[1],tt[2]],[sd*1.0,A.tops[0]-.4,mp(m,A.tops[0])[2]+q*.5-.3],s1)}
 for(let k=0;k<2;k++){if(!A.yl[k])continue;const y=yardY(m,k),c=mp(m,y),len=A.yl[k],sec=s0+k;for(const sd of[-1,1]){rl([0,y+1.3,c[2]-.2],[sd*len/2,y,c[2]-.4],sec);const zz=Math.min(c[2]+5.5,ZS-.5);rl([sd*len/2,y,c[2]-.4],[sd*(hx(zz,YS(zz))-.1),YS(zz),zz],sec)}}}
rl(mp(0,14.6),[0,9.9,-20.6],0);rl(mp(0,21.6),[0,11.6,-24.8],1);rl(mp(1,16.2),mp(0,DECK+1.4),2);rl(mp(1,25),mp(0,22.6),3);rl(mp(2,13.8),mp(1,DECK+1.6),4);rl(mp(2,19.6),mp(1,24),5);
rl(GF.b,[0,QD+.6,ZS-.3],4);rl(mp(2,14),GF.b,4);rl([0,11.8,-25.2],[0,1.6,ZB-.4],0);
// flag flown from the spanker gaff: a skull over crossed bones, bone on black or gold on red
function flags(t,kind,pat){pat=pat||flagPat(DEFCZ);const s=new Mesh(),pk=GF.b,nx=16,ny=10,F2=(i,j)=>{const z=i/nx*3.4,y=j/ny*2.2;return[Math.sin(z*2.2-t*5.6)*.28*(z/3.4+.12),pk[1]+.1-y,pk[2]+.25+z]};
 for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)s.quad(F2(i,j),F2(i+1,j),F2(i+1,j+1),F2(i,j+1),pat(i,j));
 s.cyl([0,pk[1]-.1,pk[2]+.15],[0,pk[1]+.3,pk[2]+.25],.05,.05,4,C.dark);return s}
const FIRES=[[0,DECK+.3,-4.2],[1.6,DECK+.3,.6],[-1.7,DECK+.3,-7.2],[0,QD+.3,7.4],[0,FC+.3,-11],[1.4,QD+.3,10],[-1.6,QD+.3,6],[2,DECK+.3,-2.2],[-1.1,DECK+.3,2.4],[0,DECK+.3,-9]];
return{name:"Black Corsair",HX:hx,hx,YS,FLAGSEC:4,hull,spars,sails:K.sailer(SAILS,C.canvas,.05),lines:K.liner(RIG,C.rope),flags,SEC,FALL,PORTS,FIRES,BAND:[C.ochre,C.red],WOOD:["hull","dark"],
 info:{ZB,ZS,DECK,WL,FLOOR:1.3,PY},stern:[0,YS(ZS)+.8,ZS+.3],MAST,C}})();

const SHIPT=[WS,GAL,XEB,BCR];

// ===== customization: flag designs on a 16 x 10 grid (i along the fly from the hoist, j from the top), dyed cloth colours,
// and hull woods. A player's choice is {w: wood, f: [design, field colour, emblem colour]}.
const FLAGD=(()=>{const art=rows=>{const h=rows.length,w=rows[0].length,x0=Math.floor((16-w)/2),y0=Math.floor((10-h)/2);return(i,j)=>{const r=rows[j-y0],c=i-x0;return!!r&&c>=0&&c<w&&r[c]==="X"}};
 return[
 {n:"Skull",p:art(["..XXXXX..",".XXXXXXX.","XXXXXXXXX","XX..X..XX","XX..X..XX","XXXX.XXXX",".XXXXXXX.","..X.X.X.."])},
 {n:"Swords",p:art(["X........X",".X......X.","..X....X..","...X..X...","....XX....","...XXXX...","..XX..XX..",".XX....XX."])},
 {n:"Saltire",p:(i,j)=>{const u=(i+.5)/16,v=(j+.5)/10;return Math.abs(u-v)<.11||Math.abs(u-(1-v))<.11}},
 {n:"Cross",p:(i,j)=>i===5||i===6||j===4||j===5},
 {n:"Bar",p:(i,j)=>j>=3&&j<=6},
 {n:"Quarters",p:(i,j)=>(i<8)!==(j<5)},
 {n:"Hourglass",p:art(["XXXXXXX",".X...X.","..X.X..","...X...","...X...","..XXX..",".XXXXX.","XXXXXXX"])},
 {n:"Star",p:art(["....X....","....X....","...XXX...","XXXXXXXXX",".XXXXXXX.","..XXXXX..","..XX.XX..",".X.....X."])},
 {n:"Anchor",p:art(["....X....","...XXX...","....X....","..XXXXX..","....X....","X...X...X",".X..X..X.","..XXXXX.."])},
 {n:"Diagonal",p:(i,j)=>(j+.5)/10>(i+.5)/16}]})();
const FLAGC=[{n:"Black",c:[.04,.035,.035]},{n:"Bone",c:[.84,.8,.7]},{n:"Crimson",c:[.55,.05,.04]},{n:"Navy",c:[.06,.1,.28]},{n:"Green",c:[.08,.26,.12]},{n:"Gold",c:[.85,.62,.2]},{n:"Rust",c:[.6,.25,.08]},{n:"Purple",c:[.3,.08,.3]}];
const WOODS=[{n:"Natural",c:null},{n:"Oak",c:[.4,.27,.15]},{n:"Teak",c:[.47,.31,.16]},{n:"Walnut",c:[.25,.165,.1]},{n:"Mahogany",c:[.38,.16,.09]},{n:"Cedar",c:[.52,.3,.18]},{n:"Weathered",c:[.37,.34,.3]},{n:"Tarred",c:[.085,.08,.075]}];
const DEFCZ={w:0,f:[0,0,1]},DEMOCZ={w:0,f:[2,2,5]};
const ci=(v,n,d)=>{v=Math.floor(+v);return v>=0&&v<n?v:d};
function cleanCz(z){if(!z||typeof z!=="object")return DEFCZ;const f=Array.isArray(z.f)?z.f:[];return{w:ci(z.w,WOODS.length,0),f:[ci(f[0],FLAGD.length,0),ci(f[1],FLAGC.length,0),ci(f[2],FLAGC.length,1)]}}
function randCz(r){const a=Math.floor(r()*FLAGC.length);let b=Math.floor(r()*(FLAGC.length-1));if(b>=a)b++;return{w:r()<.4?0:Math.floor(r()*WOODS.length),f:[Math.floor(r()*FLAGD.length),a,b]}}
const FPAT={};function flagPat(z){const k=z.f.join(),d=FLAGD[z.f[0]].p,a=FLAGC[z.f[1]].c,b=FLAGC[z.f[2]].c;return FPAT[k]||(FPAT[k]=(i,j)=>d(i,j)?b:a)}
// rebuild a design's hull and spars in another wood: the main wood takes the chosen colour, darker trim woods keep their shade
function withWood(S,w,fn){const W=WOODS[w]&&WOODS[w].c;if(!W||!S.WOOD)return fn();const keep=S.WOOD.map(k=>S.C[k].slice()),lum=c=>(c[0]+c[1]+c[2])/3,l0=lum(keep[0]);
 S.WOOD.forEach((k,i)=>{const f=i?Math.min(lum(keep[i])/l0,.6):1;for(let q=0;q<3;q++)S.C[k][q]=Math.min(1,W[q]*f)});try{return fn()}finally{S.WOOD.forEach((k,i)=>{for(let q=0;q<3;q++)S.C[k][q]=keep[i][q]})}}

// ===== ship names: 2 to 20 letters, digits, spaces and ' - . ; a short screen for slurs and obscenities
const NAMEBAD=["fuck","shit","cunt","bitch","nigg","faggot","whore","slut","twat","wank","retard","nazi","hitler","kike","chink","porn","rapist","pussy","penis","vagina","jizz","dildo"];
function cleanName(v){if(typeof v!=="string")return"";let s=v.normalize("NFC").replace(/[^\p{L}\p{N} '\-.]/gu,"").replace(/\s+/g," ").trim().slice(0,20).trim();if(s.length<2)return"";
 const flat=s.toLowerCase().replace(/[0@4]/g,c=>({"0":"o","@":"a","4":"a"})[c]).replace(/[1!]/g,"i").replace(/3/g,"e").replace(/[5$]/g,"s").replace(/7/g,"t").replace(/[^a-z]/g,"");
 return NAMEBAD.some(w=>flat.includes(w))?"":s}
const NAMEA=["Grey","Black","Crimson","Silent","Salt","Iron","Bold","Restless","Golden","Scarlet","Northern","Wandering","Swift","Storm","Midnight","Copper","Lucky","Rusty","Hollow","Wild"],
 NAMEN=["Gull","Heron","Widow","Lark","Serpent","Fortune","Tempest","Raven","Mermaid","Kestrel","Marlin","Rose","Gale","Harpy","Albatross","Squall","Dagger","Lantern","Pearl","Wolf"];
function randName(){const p=a=>a[Math.floor(Math.random()*a.length)];return(Math.random()<.6?"The ":"")+p(NAMEA)+" "+p(NAMEN)}
