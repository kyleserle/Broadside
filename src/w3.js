/* Widow3D: the player's ship for the Daily Five voyage, plus a tiny WebGL renderer.
   "The Widow's Lament": a two-masted brigantine, c.1700, about 24 m on deck, 8 m beam.
   Units are metres. Ship-local axes: +x starboard, +y up (keel bottom at y=0), -z toward the bow.
   Render at low resolution and dither afterwards for the 90s pre-rendered look. */
const W3=(()=>{
const c01=v=>Math.max(0,Math.min(1,v)),ss=(a,b,x)=>{const t=c01((x-a)/(b-a));return t*t*(3-2*t)},lerp=(a,b,t)=>a+(b-a)*t;
const V={add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],sc:(a,s)=>[a[0]*s,a[1]*s,a[2]*s],dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
 cr:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nz:a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]},lp:(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)]};
const M={id:()=>[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],inv:m=>{const x=m[12],y=m[13],z=m[14];return[m[0],m[4],m[8],0,m[1],m[5],m[9],0,m[2],m[6],m[10],0,-(m[0]*x+m[1]*y+m[2]*z),-(m[4]*x+m[5]*y+m[6]*z),-(m[8]*x+m[9]*y+m[10]*z),1]},
 mul(a,b){const o=new Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s}return o},
 T:(x,y,z)=>[1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1],S:(x,y,z)=>[x,0,0,0,0,y,0,0,0,0,z,0,0,0,0,1],
 Rx(a){const c=Math.cos(a),s=Math.sin(a);return[1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1]},
 Ry(a){const c=Math.cos(a),s=Math.sin(a);return[c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1]},
 Rz(a){const c=Math.cos(a),s=Math.sin(a);return[c,s,0,0,-s,c,0,0,0,0,1,0,0,0,0,1]},
 ch:(...m)=>m.reduce((a,b)=>M.mul(a,b)),
 ap:(m,p)=>[m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12],m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+m[14]],
 dir:(m,n)=>V.nz([m[0]*n[0]+m[4]*n[1]+m[8]*n[2],m[1]*n[0]+m[5]*n[1]+m[9]*n[2],m[2]*n[0]+m[6]*n[1]+m[10]*n[2]]),
 persp(f,a,n,fa){const t=1/Math.tan(f/2);return[t/a,0,0,0,0,t,0,0,0,0,(fa+n)/(n-fa),-1,0,0,2*fa*n/(n-fa),0]},
 look(e,c,u=[0,1,0]){const f=V.nz(V.sub(c,e)),s=V.nz(V.cr(f,u)),v=V.cr(s,f);return[s[0],v[0],-f[0],0,s[1],v[1],-f[1],0,s[2],v[2],-f[2],0,-V.dot(s,e),-V.dot(v,e),V.dot(f,e),1]}};
// ---------- geometry builders (K: 0 plain, 1 painted hull, 2 emissive, 3 water, 4 planks)
class Mesh{constructor(){this.P=[];this.N=[];this.C=[];this.K=[];this.st=[M.id()]}
 get X(){return this.st[this.st.length-1]}
 at(m,f){this.st.push(M.mul(this.X,m));f();this.st.pop();return this}
 v(p,n,c,k){const q=M.ap(this.X,p),d=M.dir(this.X,n);this.P.push(q[0],q[1],q[2]);this.N.push(d[0],d[1],d[2]);this.C.push(c[0],c[1],c[2]);this.K.push(k)}
 tri(a,b,c,col,k=0,na,nb,nc){if(!na){na=nb=nc=V.nz(V.cr(V.sub(b,a),V.sub(c,a)))}this.v(a,na,col,k);this.v(b,nb,col,k);this.v(c,nc,col,k)}
 quad(a,b,c,d,col,k=0){this.tri(a,b,c,col,k);this.tri(a,c,d,col,k)}
 box(w,h,d,col,k=0){const x=w/2,y=h/2,z=d/2,p=[[-x,-y,-z],[x,-y,-z],[x,y,-z],[-x,y,-z],[-x,-y,z],[x,-y,z],[x,y,z],[-x,y,z]];
  for(const f of[[4,5,6,7],[1,0,3,2],[5,1,2,6],[0,4,7,3],[7,6,2,3],[0,1,5,4]])this.quad(p[f[0]],p[f[1]],p[f[2]],p[f[3]],col,k);return this}
 bx(x,y,z,w,h,d,col,k=0){return this.at(M.T(x,y,z),()=>this.box(w,h,d,col,k))}
 cyl(a,b,r0,r1,seg,col,k=0,caps=false){const ax=V.nz(V.sub(b,a)),hp=Math.abs(ax[1])<.9?[0,1,0]:[1,0,0],u=V.nz(V.cr(ax,hp)),w=V.cr(u,ax),ring=(c,r,i)=>{const t=i/seg*Math.PI*2,n=V.add(V.sc(u,Math.cos(t)),V.sc(w,Math.sin(t)));return[V.add(c,V.sc(n,r)),n]};
  for(let i=0;i<seg;i++){const[p0,n0]=ring(a,r0,i),[p1,n1]=ring(a,r0,i+1),[q0]=ring(b,r1,i),[q1]=ring(b,r1,i+1);this.tri(p0,p1,q1,col,k,n0,n1,n1);this.tri(p0,q1,q0,col,k,n0,n1,n0);
   if(caps){this.tri(a,p1,p0,col,k);this.tri(b,q0,q1,col,k)}}return this}
 lathe(pr,seg,col,k=0){for(let j=0;j<pr.length-1;j++){const[r0,y0]=pr[j],[r1,y1]=pr[j+1],dr=r1-r0,dy=y1-y0;for(let i=0;i<seg;i++){const a0=i/seg*Math.PI*2,a1=(i+1)/seg*Math.PI*2,
  P=(r,y,a)=>[r*Math.cos(a),y,r*Math.sin(a)],Nn=a=>V.nz([Math.cos(a)*dy,-dr,Math.sin(a)*dy]);this.tri(P(r0,y0,a0),P(r1,y1,a1),P(r1,y1,a0),col,k,Nn(a0),Nn(a1),Nn(a0));this.tri(P(r0,y0,a0),P(r0,y0,a1),P(r1,y1,a1),col,k,Nn(a0),Nn(a1),Nn(a1))}}return this}
 sphere(r,seg,col,k=0){const pr=[];for(let i=0;i<=seg;i++){const a=-Math.PI/2+Math.PI*i/seg;pr.push([Math.cos(a)*r,Math.sin(a)*r])}return this.lathe(pr,seg*2,col,k)}
 fan(pts,col,k=0){let c=[0,0,0];for(const p of pts)c=V.add(c,p);c=V.sc(c,1/pts.length);for(let i=0;i<pts.length;i++)this.tri(c,pts[i],pts[(i+1)%pts.length],col,k);return this}}
class Lines{constructor(k=0){this.P=[];this.N=[];this.C=[];this.K=[];this.st=[M.id()];this.k=k}
 get X(){return this.st[this.st.length-1]}
 seg(a,b,c){for(const p of[a,b]){const q=M.ap(this.X,p);this.P.push(q[0],q[1],q[2]);this.N.push(0,1,0);this.C.push(c[0],c[1],c[2]);this.K.push(this.k)}return this}
 poly(ps,c){for(let i=1;i<ps.length;i++)this.seg(ps[i-1],ps[i],c);return this}
 box(c0,c1,c){const[a,b,d]=c0,[e,f,g]=c1,p=[[a,b,d],[e,b,d],[e,f,d],[a,f,d],[a,b,g],[e,b,g],[e,f,g],[a,f,g]];for(const[i,j]of[[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]])this.seg(p[i],p[j],c);return this}}
// ---------- palette
const C={wood:[.40,.25,.14],dark:[.13,.08,.05],iron:[.12,.12,.13],rope:[.10,.08,.06],canvas:[.80,.74,.60],brass:[.72,.54,.22],gold:[1,.78,.3],red:[.44,.09,.06],
 deck:[.50,.36,.22],beam:[.30,.19,.10],frame:[.26,.16,.09],rail:[.30,.08,.05],mast:[.38,.27,.16],black:[.03,.03,.035],pale:[.80,.75,.64],lamp:[1,.66,.3],win:[1,.6,.25],
 chalk:[.70,.66,.56],stone:[.44,.43,.40],bronze:[.58,.42,.18],burlap:[.52,.40,.24],silk:[.50,.08,.11],tallow:[.46,.42,.33]};
// ---------- the ship
function brigantine(){
 const m=new Mesh(),L=new Lines();
 const ZB=-12.5,ZS=11,BM=4.1,ZM=-1,FLOOR=1.2,DECK=3.8,WL=2.3;
 const B=z=>z<ZM?BM*Math.pow(Math.max(0,1-((z-ZM)/(ZB-ZM))**2),.55):BM*(1-.28*((z-ZM)/(ZS-ZM))**2);
 const YK=z=>(z<-7?1.9*((-7-z)/5.5)**2:0)+(z>8?.5*((z-8)/3)**2:0);
 const YS=z=>4.9+(z<-2?((z+2)/10.5)**2:0)+1.4*ss(5.8,7.2,z);
 const KF=z=>{const u=z<ZM?(z-ZM)/(ZB-ZM):(z-ZM)/(ZS-ZM)*.75;return 1.4+2.6*c01(1-u*u)};
 const HX=(z,t)=>B(z)*(1-Math.pow(1-c01(t),KF(z)))*(1-.07*ss(.8,1,t));
 const hx=(z,y)=>{const yk=YK(z),ys=YS(z);return HX(z,(y-yk)/(ys-yk))};
 const P=(z,t,s)=>[s*HX(z,t),YK(z)+(YS(z)-YK(z))*t,z];
 // hull skin (painted in the shader by height: tallow bottom, wales, ochre gun band, red cap)
 const NZ=72,NT=22,W=[1,1,1];
 for(const s of[-1,1]){const G=[],Nn=[];for(let i=0;i<=NZ;i++){G[i]=[];Nn[i]=[];const z=ZB+(ZS-ZB)*i/NZ;for(let j=0;j<=NT;j++){const t=j/NT,e=.01;G[i][j]=P(z,t,s);
   let n=V.nz(V.cr(V.sub(P(z,Math.min(1,t+e),s),P(z,Math.max(0,t-e),s)),V.sub(P(Math.min(ZS,z+e),t,s),P(Math.max(ZB,z-e),t,s))));if(n[0]*s<0)n=V.sc(n,-1);Nn[i][j]=n}}
  for(let i=0;i<NZ;i++)for(let j=0;j<NT;j++){m.tri(G[i][j],G[i+1][j],G[i+1][j+1],W,1,Nn[i][j],Nn[i+1][j],Nn[i+1][j+1]);m.tri(G[i][j],G[i+1][j+1],G[i][j+1],W,1,Nn[i][j],Nn[i+1][j+1],Nn[i][j+1])}
  for(let i=0;i<NZ;i+=2)m.cyl(V.add(P(ZB+(ZS-ZB)*i/NZ,1,s),[0,.06,0]),V.add(P(ZB+(ZS-ZB)*(i+2)/NZ,1,s),[0,.06,0]),.1,.1,5,C.rail)}
 // transom with lit stern windows, rudder, keel, stem
 const tr=[];for(let j=0;j<=12;j++)tr.push(P(ZS,j/12,1));for(let j=12;j>=0;j--)tr.push(P(ZS,j/12,-1));m.fan(tr,C.dark);
 for(const x of[-2,-.7,.7,2]){m.bx(x,5.45,ZS+.04,.7,.6,.04,C.win,2);m.bx(x,5.45,ZS+.06,.08,.6,.05,C.dark)}
 m.bx(0,6.15,ZS+.08,5.4,.14,.12,C.brass);m.bx(0,4.85,ZS+.08,5.6,.14,.12,C.rail);
 m.bx(0,2.1,ZS+.35,.26,4.1,.9,C.dark);m.bx(0,-.08,1.5,.32,.26,19,C.dark);m.cyl([0,1.8,-12.45],[0,5.7,-12.95],.2,.16,6,C.dark);
 // figurehead: a pale widow in black under the bowsprit
 m.at(M.T(0,4.05,-13.05),()=>{m.at(M.Rx(.5),()=>m.lathe([[0,0],[.28,0],[.22,.6],[.12,.9],[0,.92]],8,C.black));m.at(M.T(0,.95,-.42),()=>m.sphere(.16,5,C.pale))});
 // decks
 const deck=(y,z0,z1,hole)=>{const n=Math.max(2,Math.round((z1-z0)/.5));for(let i=0;i<n;i++){const za=z0+(z1-z0)*i/n,zb=z0+(z1-z0)*(i+1)/n,xa=hx(za,y)-.03,xb=hx(zb,y)-.03,zm=(za+zb)/2;
   if(hole&&zm>hole[2]&&zm<hole[3]){m.quad([-xa,y,za],[-xb,y,zb],[hole[0],y,zb],[hole[0],y,za],C.deck,4);m.quad([hole[1],y,za],[hole[1],y,zb],[xb,y,zb],[xa,y,za],C.deck,4)}
   else m.quad([-xa,y,za],[-xb,y,zb],[xb,y,zb],[xa,y,za],C.deck,4)}};
 const wall=(z,y0,y1,col,k=4)=>{for(let y=y0;y<y1-1e-6;y+=.25){const yb=Math.min(y1,y+.25),a=hx(z,y)-.02,b=hx(z,yb)-.02;m.quad([-a,y,z],[a,y,z],[b,yb,z],[-b,yb,z],col,k)}};
 const HATCH=[-.95,.95,2.5,5.0];deck(DECK,-9.5,6.5,HATCH);deck(4.7,-12.3,-9.5);wall(-9.5,DECK,4.7,C.wood);deck(5.15,6.5,ZS-.05);wall(6.5,DECK,5.15,C.wood);
 for(const x of[-1.1,1.1])m.bx(x,4.45,6.46,.8,1.25,.06,C.dark);m.bx(0,4.6,6.45,.55,.35,.04,C.win,2);m.bx(-1.1,3.86,6.43,.7,.05,.03,C.win,2);
 for(const[x,z,w,d]of[[0,2.5,2.1,.12],[0,5,2.1,.12],[-1.01,3.75,.12,2.6],[1.01,3.75,.12,2.6]])m.bx(x,DECK+.12,z,w,.26,d,C.dark);
 // the hold: floor, bulkhead, frames, beams, pillars, lanterns, chalked lanes
 deck(FLOOR,-8,9.5);wall(2.0,FLOOR,DECK,C.deck);
 for(let z=2.3;z<5.7;z+=.6)for(const s of[-1,1])for(let y=FLOOR;y<4.7;y+=.35){const a=s*(hx(z,y)-.06),b=s*(hx(z,y+.35)-.06);m.quad([a,y,z-.08],[b,y+.35,z-.08],[b,y+.35,z+.08],[a,y,z+.08],C.frame)}
 for(const z of[2.35,5.15])m.bx(0,3.58,z,2*hx(z,3.58)-.12,.22,.26,C.beam);
 for(const z of[3.15,3.95,4.6])for(const s of[-1,1]){const e=hx(z,3.58)-.06;m.bx(s*(.95+e)/2,3.58,z,e-.95,.22,.24,C.beam)}
 for(const x of[-1.25,1.25])m.bx(x,2.5,2.15,.2,2.6,.2,C.beam);
 for(const x of[-1.35,1.35]){m.bx(x,3.12,2.5,.15,.2,.15,C.lamp,2);m.bx(x,3.25,2.5,.2,.05,.2,C.dark);L.seg([x,3.47,2.5],[x,3.27,2.5],C.rope)}
 for(const x of[-.775,.775])m.bx(x,FLOOR+.006,3.9,.035,.01,3.6,C.chalk);
 // gunports with open lids, deck guns
 for(const z of[-7.6,-4.6,-1.6,4.1])for(const s of[-1,1]){const xa=s*(hx(z,3.95)+.03),xb=s*(hx(z,4.42)+.03);m.quad([xa,3.95,z-.28],[xa,3.95,z+.28],[xb,4.42,z+.28],[xb,4.42,z-.28],C.black);
  m.at(M.ch(M.T(xb,4.45,z),M.Rz(s*1.15),M.T(0,-.24,0)),()=>m.box(.06,.48,.58,C.red));const e=hx(z,4.15);
  m.cyl([s*(e-1.45),4.15,z],[s*(e+.3),4.2,z],.14,.1,7,C.iron,0,true);m.bx(s*(e-.95),3.97,z,1,.3,.56,C.wood)}
 // channels (chainplate ledges)
 for(const z of[-6,1.8])for(const s of[-1,1])m.bx(s*(hx(z,4.7)+.18),4.7,z+.4,.36,.12,2.6,C.dark);
 // capstan, wheel, binnacle, ship's boat, stern lanterns
 m.cyl([0,DECK,6.0],[0,4.55,6.0],.36,.3,10,C.wood,0,true);m.bx(0,4.35,6.0,1.9,.08,.1,C.dark);m.bx(0,4.35,6.0,.1,.08,1.9,C.dark);
 m.bx(0,5.55,8.8,.25,.8,.25,C.dark);for(let i=0;i<12;i++){const a=i/12*Math.PI*2,b=(i+1)/12*Math.PI*2;m.cyl([Math.cos(a)*.55,6.15+Math.sin(a)*.55,8.6],[Math.cos(b)*.55,6.15+Math.sin(b)*.55,8.6],.04,.04,4,C.wood);if(i%2==0)m.cyl([0,6.15,8.6],[Math.cos(a)*.68,6.15+Math.sin(a)*.68,8.6],.03,.03,3,C.wood)}
 m.bx(0,5.5,7.6,.4,.7,.4,C.wood);m.bx(0,5.95,7.6,.3,.2,.3,C.brass);
 {const bz=[-4.9,-1.1],bn=8;for(let i=0;i<bn;i++)for(let j=0;j<4;j++){const f=(q,t,s)=>{const u=(q/bn)*2-1,z=lerp(bz[0],bz[1],q/bn),b=.95*Math.sqrt(Math.max(0,1-u*u)),x=s*b*(1-Math.pow(1-t/4,2)),y=DECK+.35+.6*(t/4);return[x,y,z]};
   for(const s of[-1,1])m.quad(f(i,j,s),f(i+1,j,s),f(i+1,j+1,s),f(i,j+1,s),[.36,.27,.17])}for(const z of[-4.2,-1.8])m.bx(0,DECK+.2,z,1.4,.4,.3,C.dark)}
 for(const[x,y,z]of[[0,7.25,ZS+.55],[-2.3,6.75,ZS+.25],[2.3,6.75,ZS+.25]]){m.bx(x,y,z,.3,.42,.3,C.lamp,2);m.bx(x,y+.27,z,.36,.12,.36,C.dark);m.bx(x,y-.25,z-.2,.08,.08,.5,C.dark)}
 // masts, tops, yards, gaff, boom, bowsprit
 const MASTS=[{z:-6.2,top:16,yards:[[13.2,12],[18.6,9.4],[22.4,6.4]]},{z:1.5,top:17,yards:[[19.6,8.6],[23.4,5.8]]}];
 for(const ms of MASTS){const z=ms.z,t=ms.top;m.cyl([0,FLOOR,z],[0,t,z],.32,.25,9,C.mast);m.bx(0,t,z+.1,2.7,.13,1.9,C.dark);m.bx(0,t+.2,z,.6,.4,.6,C.dark);
  m.cyl([0,t-1.4,z],[0,t+6.6,z],.18,.12,7,C.mast);m.bx(0,t+6.6,z,.45,.3,.45,C.dark);m.cyl([0,t+6.2,z],[0,t+10.5,z],.1,.06,6,C.mast);m.at(M.T(0,t+10.55,z),()=>m.sphere(.12,3,C.dark));
  for(const[y,len]of ms.yards){m.cyl([0,y,z-.35],[-len/2,y,z-.35],.17,.07,6,C.mast);m.cyl([0,y,z-.35],[len/2,y,z-.35],.17,.07,6,C.mast)}}
 m.cyl([0,15.4,1.85],[0,18.2,8.6],.13,.08,6,C.mast);m.cyl([0,6.2,1.9],[0,5.7,13.4],.17,.1,6,C.mast);
 m.cyl([0,4.4,-10.4],[0,8.6,-20.4],.33,.15,8,C.mast);m.cyl([0,7.9,-18.6],[0,10.1,-25.2],.12,.07,6,C.mast);
 // rigging
 const R=C.rope;
 for(const ms of MASTS){const z=ms.z,t=ms.top;for(const s of[-1,1]){const sh=[];for(let k=0;k<4;k++){const zz=z+.2+k*.62;sh.push([[s*.3,t-.4,z],[s*(hx(zz,4.75)+.32),4.75,zz]])}
   for(const[a,b]of sh)L.seg(a,b,R);for(let y=5.3;y<t-1.2;y+=.5)for(let k=0;k<3;k++){const p=(sh_,yy)=>{const[a,b]=sh_,f=(yy-b[1])/(a[1]-b[1]);return V.lp(b,a,f)};L.seg(p(sh[k],y),p(sh[k+1],y),R)}
   L.seg([s*.15,t+6.2,z],[s*1.3,t+.06,z+.3],R);L.seg([s*.15,t+6.2,z],[s*1.3,t+.06,z+.9],R);
   L.seg([s*.12,t+6.4,z],[s*(hx(z+5,4.8)+.3),4.8,z+5],R)}
  for(const[y,len]of ms.yards){L.seg([0,y+1.6,z],[-len/2,y,z-.35],R);L.seg([0,y+1.6,z],[len/2,y,z-.35],R);const fr=[];for(let i=0;i<=8;i++){const u=i/8-.5;fr.push([u*len*.96,y-.12-.55*(1-4*u*u),z-.3])}L.poly(fr,R)}}
 L.seg([0,16,-6.2],[0,8.3,-19.8],R);L.seg([0,22.4,-6.2],[0,10,-25],R);L.seg([0,25.8,-6.2],[0,10.05,-25.1],R);L.seg([0,17,1.5],[0,4.0,-5.6],R);L.seg([0,23.4,1.5],[0,16.2,-6.2],R);L.seg([0,27.3,1.5],[0,22.4,-6.2],R);
 L.seg([0,8.4,-19.8],[0,2.5,-12.4],R);L.seg([0,27,1.5],[0,18.2,8.6],R);L.seg([0,17.2,1.5],[0,5.7,13.2],R);
 for(const s of[-1,1]){L.seg([s*6,13.2,-6.55],[s*.3,14,1.5],R);L.seg([s*4.7,18.6,-6.55],[s*.3,17.4,1.5],R);L.seg([s*4.3,19.6,1.15],[s*(hx(9.5,5.2)),5.2,9.5],R);L.seg([s*2.9,23.4,1.15],[s*(hx(10,5.3)),5.3,10],R)}
 // sails: furled in harbour, set at sea. f = 0 (furled) .. 1 (set)
 const SQ=[[-6.2,13.1,11.6,6.4,12.6],[-6.2,18.5,9,13.4,11.4],[-6.2,22.3,6,18.8,8.8],[1.5,19.5,8.2,17.2,9],[1.5,23.3,5.4,19.8,7.9]];
 const sails=f=>{const s=new Mesh(),cv=C.canvas;
  for(const[z,ty,tw,by,bw]of SQ){if(f<.98)s.cyl([-tw*.45,ty-.22,z-.42],[tw*.45,ty-.22,z-.42],.24*(1-f)+.03,.24*(1-f)+.03,6,cv);if(f<.02)continue;const H=(ty-by)*f,nu=6,nv=5,pt=(u,v)=>[lerp(tw,bw*(.6+.4*f),v)*(u-.5),ty-.15-v*H,z-.45-1.5*f*Math.sin(Math.PI*u)*Math.sin(Math.PI*Math.min(1,v*1.05))];
   for(let i=0;i<nu;i++)for(let j=0;j<nv;j++)s.quad(pt(i/nu,j/nv),pt((i+1)/nu,j/nv),pt((i+1)/nu,(j+1)/nv),pt(i/nu,(j+1)/nv),cv)}
  if(f<.98)s.cyl([0,15.2,2.1],[0,17.9,8.3],.22*(1-f)+.03,.18*(1-f)+.03,6,cv);
  if(f>.02){const T0=[0,15.2,2.0],T1=[0,18.0,8.4],B0=[0,6.4,2.0],B1=[0,6.0,13.0],n=6;const pt=(u,v)=>{const top=V.lp(T0,T1,u),bot=V.lp(B0,B1,u),p=V.lp(top,bot,v*f);p[0]+=1.3*f*Math.sin(Math.PI*u)*Math.sin(Math.PI*v);return p};
   for(let i=0;i<n;i++)for(let j=0;j<n;j++)s.quad(pt(i/n,j/n),pt((i+1)/n,j/n),pt((i+1)/n,(j+1)/n),pt(i/n,(j+1)/n),cv);
   for(const[hd,tk,cl]of[[[0,20.5,-8.6],[0,9.6,-23],[.4,6.2,-11.8]],[[0,15.2,-7.6],[0,8.3,-19.8],[.3,5.8,-10.9]]]){const n2=4,pp=(a,b)=>{const p=V.add(hd,V.add(V.sc(V.sub(tk,hd),a),V.sc(V.sub(cl,hd),b)));p[0]+=.9*f*Math.sin(Math.PI*Math.min(1,a+b))*(1-Math.abs(a-b));return V.add(tk,V.sc(V.sub(p,tk),f))};
    for(let i=0;i<n2;i++)for(let j=0;j<n2-i;j++){s.tri(pp(i/n2,j/n2),pp((i+1)/n2,j/n2),pp(i/n2,(j+1)/n2),cv);if(i+j<n2-1)s.tri(pp((i+1)/n2,j/n2),pp((i+1)/n2,(j+1)/n2),pp(i/n2,(j+1)/n2),cv)}}}
  return s};
 // the black flag
 const flag=t=>{const s=new Mesh(),nx=8,ny=5,F=(i,j)=>{const z=i/nx*1.9,y=j/ny*1.25;return[Math.sin(z*2.6-t*7)*.22*(z/1.9+.15),27.45-y,1.62+z]};
  for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)s.quad(F(i,j),F(i+1,j),F(i+1,j+1),F(i,j+1),C.black);const c=F(4,2.4);s.at(M.T(c[0],c[1],c[2]),()=>s.box(.05,.3,.26,C.pale));s.bx(0,26.9,1.5,.04,1.6,.04,C.dark);return s};
 const room=[2.05,5.75],floorW=Math.min(...[2.1,2.6,3.2,3.8,4.4,5,5.7].map(z=>hx(z,FLOOR+.03)))-.08;
 return{mesh:m,lines:L,sails,flag,hx,info:{ZB,ZS,FLOOR,DECK,WL,CEIL:3.46,room,floorW,hatch:HATCH,mainZ:1.5},
  lamps:{hold:[[-1.35,3.0,2.65],[1.35,3.0,2.65]],stern:[0,7.2,ZS+.9]}}}
// ---------- cargo (bottom-centred at the origin; w along x, h up, d along z)
function crate(m,w,h,d,col){m.bx(0,h/2,0,w,h,d,col);const b=C.dark;for(const z of[-d/2-.012,d/2+.012]){m.bx(0,.06,z,w,.08,.025,b);m.bx(0,h-.06,z,w,.08,.025,b);m.at(M.ch(M.T(0,h/2,z),M.Rz(Math.atan2(h,w))),()=>m.box(Math.hypot(w,h)*.92,.07,.025,b))}
 for(const x of[-w/2,w/2])for(const z of[-d/2,d/2])m.bx(x,h/2,z,.07,h,.07,b)}
function barrel(m,r,h,col,band){m.lathe([[0,0],[r*.82,0],[r*.95,h*.25],[r,h*.5],[r*.95,h*.75],[r*.82,h],[0,h]],10,col);for(const y of[.1,.3,.7,.9]){const rr=(y<.5?lerp(r*.84,r,y*2):lerp(r,r*.84,(y-.5)*2))+.012;m.at(M.T(0,y*h,0),()=>m.lathe([[rr,-.03],[rr,.03]],10,band||C.iron))}}
function cargo(kind,w,h,d){const m=new Mesh();
 switch(kind){
 case"cannon":m.bx(0,.17,0,w*.72,.24,d*.78,C.wood);for(const sx of[-1,1])for(const sz of[-1,1])m.cyl([sx*w*.27,.13,sz*d*.4],[sx*w*.27,.13,sz*d*.4+sz*.07],.13,.13,8,C.dark,0,true);
  m.at(M.ch(M.T(-w/2+.08,.44,0),M.Rz(-Math.PI/2)),()=>m.lathe([[0,0],[.21,0],[.23,.06],[.21,.14],[.2,w*.4],[.22,w*.42],[.17,w*.44],[.15,w*.82],[.18,w*.84],[.16,w-.12],[.06,w-.12],[0,w-.14]],9,C.iron));m.at(M.T(-w/2+.04,.44,0),()=>m.sphere(.08,3,C.iron));break;
 case"block":m.bx(0,h/2,0,w,h,d,C.stone);m.bx(w*.1,h+.0,0,w*.6,.02,d*.7,[.36,.35,.33]);break;
 case"anchor":m.bx(0,.16,0,w*.85,.13,.15,C.iron);m.bx(-w/2+.12,.2,0,.14,.14,d,C.wood);for(const s of[-1,1])m.at(M.ch(M.T(w*.33,.12,0),M.Ry(s*.95),M.T(.26,0,0)),()=>m.box(.55,.11,.13,C.iron));m.at(M.T(-w/2+.02,.16,0),()=>m.at(M.Rx(Math.PI/2),()=>m.lathe([[.16,-.03],[.16,.03]],8,C.iron)));break;
 case"shot":crate(m,w,h*.7,d,C.wood);for(let i=0;i<3;i++)for(let j=0;j<3;j++)m.at(M.T((i-1)*w*.3,h*.7+.03,(j-1)*d*.3),()=>m.sphere(.12,3,C.iron));break;
 case"timber":for(let i=0;i<2;i++)for(let j=0;j<2;j++)m.bx((i?.04:-.03),h*(.25+j*.5),(i-.5)*d*.5,w,h/2-.02,d/2-.03,[.52,.36,.2]);for(const x of[-w*.3,w*.3])m.bx(x,h/2,0,.06,h+.02,d+.02,C.rope);break;
 case"bell":m.bx(0,.06,0,w,.12,d,C.wood);m.at(M.T(0,.12,0),()=>m.lathe([[.34,0],[.33,.05],[.27,.18],[.24,.45],[.17,.6],[0,.62]],12,C.bronze));m.bx(0,h-.06,0,.18,.12,.12,C.dark);break;
 case"gold":case"silver":{const met=kind==="gold"?C.gold:[.75,.76,.78];m.bx(0,h*.32,0,w,h*.64,d,kind==="gold"?[.36,.16,.07]:C.dark);m.cyl([-w/2,h*.64,0],[w/2,h*.64,0],d/2,d/2,8,kind==="gold"?[.36,.16,.07]:C.dark,0,true);
  for(const x of[-w*.33,w*.33]){m.bx(x,h*.32,0,.05,h*.66,d+.02,met);m.cyl([x-.026,h*.64,0],[x+.026,h*.64,0],d/2+.01,d/2+.01,8,met)}m.bx(0,h*.55,d/2+.01,.1,.12,.03,met);
  if(kind==="gold")m.bx(0,h*.645,d/2+.006,w*.9,.025,.02,C.gold,2);break}
 case"rum":barrel(m,w/2,h,[.30,.15,.08]);break;case"water":barrel(m,w/2,h,[.48,.34,.19]);break;case"pork":barrel(m,w/2,h,[.40,.27,.15]);break;
 case"keg":barrel(m,w/2,h,[.32,.19,.1],C.red);break;
 case"cloth":m.cyl([-w/2,h/2,0],[w/2,h/2,0],h/2,h/2,9,C.canvas,0,true);for(const x of[-w*.3,w*.3])m.cyl([x-.03,h/2,0],[x+.03,h/2,0],h/2+.015,h/2+.015,9,C.rope);break;
 case"spice":for(const x of[-w*.24,w*.24]){m.at(M.ch(M.T(x,h*.48,0),M.S(w*.27/(h*.5),1,d*.48/(h*.5))),()=>m.sphere(h*.5,4,C.burlap));m.at(M.T(x,h*.95,0),()=>m.sphere(.06,2,C.rope))}break;
 case"silk":for(const x of[-w*.25,w*.25]){m.bx(x,h/2,0,w/2-.03,h,d,C.silk);m.bx(x,h/2,0,.04,h+.01,d+.01,C.pale);m.bx(x,h/2,0,w/2-.02,.04,d+.01,C.pale)}break;
 case"sealed":crate(m,w,h,d,[.30,.20,.12]);for(const s of[-1,1])m.at(M.ch(M.T(0,h/2,d/2+.03),M.Rz(s*.62)),()=>m.box(Math.hypot(w,h)*.8,.08,.01,C.pale));m.at(M.T(0,h/2,d/2+.04),()=>m.at(M.Rx(Math.PI/2),()=>m.lathe([[.09,0],[.09,.02],[0,.02]],8,[.8,.1,.06],2)));break;
 default:crate(m,w,h,d,C.wood)}
 return m}
// ---------- harbour: dock, warehouses, far town, lighthouse, distant ships
function harbour(){const m=new Mesh(),L=new Lines();let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;
 m.bx(-10,.95,-10,10,.3,56,C.deck,4);for(let z=-37;z<=18;z+=3)for(const x of[-5.2,-14.8])m.cyl([x,-3,z],[x,1.35,z],.19,.17,6,C.dark);
 for(const z of[8,-6,-20])m.cyl([-5.6,1.1,z],[-5.6,1.6,z],.22,.18,7,C.dark,0,true);
 const lamps=[];for(const z of[9.5,-12]){m.cyl([-5.7,1.1,z],[-5.7,4.4,z],.1,.08,5,C.dark);m.bx(-5.45,4.3,z,.5,.08,.08,C.dark);m.bx(-5.25,3.95,z,.26,.38,.26,C.lamp,2);lamps.push([-5.1,3.9,z])}
 for(const[x,z,k,w,h,d]of[[-7.2,6,"crate",.9,.8,.9],[-7.4,4.8,"rum",.6,.8,.6],[-8.4,5.4,"crate",1,.9,.9],[-7.8,-2,"water",.6,.8,.6],[-7.2,-3.2,"cloth",1.3,.4,.45],[-9,-1,"crate",.9,.8,.9],[-7.6,-15,"timber",1.5,.4,.9]])
  m.at(M.T(x,1.1,z),()=>{const c=cargo(k,w,h,d);for(let i=0;i<c.P.length;i+=3){} // merge
   m.P.push(...c.P.map((v,i)=>v+(i%3===0?x:i%3===1?1.1:z)));m.N.push(...c.N);m.C.push(...c.C);m.K.push(...c.K)});
 for(let z=-60;z<30;z+=9+r()*5){const w=7+r()*5,h=6+r()*7,x=-22-r()*6;m.bx(x-w/2,h/2,z,w,h,8,[.16,.11,.08]);m.tri([x-w,h,z-4],[x,h,z-4],[x-w/2,h+3,z-4],[.12,.08,.06]);m.tri([x-w,h,z+4],[x-w/2,h+3,z+4],[x,h,z+4],[.12,.08,.06]);
  m.quad([x-w,h,z-4],[x-w/2,h+3,z-4],[x-w/2,h+3,z+4],[x-w,h,z+4],[.12,.08,.06]);m.quad([x,h,z+4],[x-w/2,h+3,z+4],[x-w/2,h+3,z-4],[x,h,z-4],[.12,.08,.06]);
  for(let k=0;k<3;k++)if(r()<.55)m.bx(x+.02,1.6+r()*(h-3),z-3+r()*6,.05,.5,.4,C.win,2)}
 for(let x=-420;x<320;x+=8+r()*14){const z=-240-r()*70,w=6+r()*10,h=5+r()*18;m.bx(x,h/2,z,w,h,6,[.1,.07,.06]);const n=Math.floor(r()*5);for(let k=0;k<n;k++)m.bx(x-w/2+1+r()*(w-2),1.5+r()*(h-3),z+3.05,.9,1.1,.1,C.win,2)}
 m.bx(-60,14,-262,8,28,8,[.1,.07,.06]);m.cyl([-60,28,-262],[-60,42,-262],5,.05,4,[.1,.07,.06]);
 m.cyl([240,0,-300],[240,30,-300],4,2.6,8,[.2,.18,.16]);m.bx(240,31.5,-300,3.4,3,3.4,C.lamp,2);
 for(const[x,z,sc]of[[120,-160,1],[-110,-140,.8],[60,-210,.7]]){m.bx(x,1.2*sc,z,4*sc,2.4*sc,18*sc,[.06,.05,.05]);for(const dz of[-4,3])L.seg([x,2*sc,z+dz*sc],[x,20*sc,z+dz*sc],[.05,.04,.04]);L.seg([x,20*sc,z-4*sc],[x,4*sc,z-12*sc],[.05,.04,.04]);L.seg([x,20*sc,z+3*sc],[x,4*sc,z+12*sc],[.05,.04,.04])}
 return{mesh:m,lines:L,lamps,light:[240,31.5,-300]}}
function water(){const m=new Mesh();m.quad([-2000,0,-2000],[-2000,0,2000],[2000,0,2000],[2000,0,-2000],[0,0,0],3);return m}
// ---------- renderer
const VS=`attribute vec3 aP,aN,aC;attribute float aK;uniform mat4 uVP,uS,uO;uniform vec3 uWv;uniform float uTv;varying vec3 vW,vL,vN,vC;varying float vK,vS;
void main(){vec4 l=uO*vec4(aP,1.);vS=0.;
 if(uWv.x>0.){vec3 n=normalize((uO*vec4(aN,0.)).xyz);float ph=uTv*uWv.y+uWv.z,a=sin(ph+l.y*.5+l.z*.32)+.55*sin(ph*2.3+l.y*1.25-l.x*.9+l.z*.6)+.25*sin(ph*4.1+l.x*2.1+l.y*1.7);l.xyz+=n*uWv.x*a;vS=cos(ph+l.y*.5+l.z*.32)*.6+.4*cos(ph*2.3+l.y*1.25-l.x*.9);}
 vL=l.xyz;vec4 w=uS*l;vW=w.xyz;vN=(uS*(uO*vec4(aN,0.))).xyz;vC=aC;vK=aK;gl_Position=uVP*w;${SP.snap?`{vec2 g=vec2(${SPf(SP.snap*16/9)},${SPf(SP.snap)})*.5;gl_Position.xy=floor(gl_Position.xy/gl_Position.w*g+.5)/g*gl_Position.w;}`:""}}`;
const FS=`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec3 vW,vL,vN,vC;varying float vK,vS;uniform vec3 uEye,uHz,uAmb,uMoon;uniform vec3 uLP[6];uniform vec3 uLC[6];uniform float uCut,uRim,uT,uFog,uWC;uniform mat4 uInv;uniform vec4 uHW[12];uniform float uHon;uniform vec2 uShip;uniform vec3 uTint,uKey,uGl,uFogC;uniform sampler2D uSM;uniform mat4 uLVP;uniform float uShOn,uRcv;
float h3(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float vn3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 e=vec2(1.,0.);return mix(mix(mix(h3(i),h3(i+e.xyy),f.x),mix(h3(i+e.yxy),h3(i+e.xxy),f.x),f.y),mix(mix(h3(i+e.yyx),h3(i+e.xyx),f.x),mix(h3(i+e.yxx),h3(i+e.xxx),f.x),f.y),f.z);}
vec3 fogit(vec3 c){float d=length(vW-uEye);return mix(c,uFogC,1.-exp(-d*uFog));}
// shadow from the key light (moon or sun): a 4-tap lookup in a depth map rendered from the light, faded out at the map's edges
float shad(vec3 n){if(uShOn<.5||uRcv<.5)return 1.;vec4 q=uLVP*vec4(vW+n*.4+uMoon*.25,1.);vec3 c=q.xyz/q.w*.5+.5;float e=max(abs(c.x-.5),abs(c.y-.5))*2.;if(e>1.||c.z>1.)return 1.;
 float b=.002,s=0.;
 for(int i=0;i<4;i++){vec2 o=vec2(mod(float(i),2.)-.5,floor(float(i)*.5)-.5)*(1.6/1024.);s+=step(c.z-b,dot(texture2D(uSM,c.xy+o),vec4(1.,1./255.,1./65025.,1./16581375.)));}
 return mix(s*.25,1.,smoothstep(.8,1.,e));}
void main(){if(vL.z>uCut)discard;vec3 v=normalize(uEye-vW);
 if(vK>2.5&&vK<3.5){vec2 q=vW.xz;float t=uT;
  vec3 n=normalize(vec3(sin(q.x*.7+t*1.1)*.06+sin(q.x*1.9-q.y*1.3+t*1.9)*.045+sin(q.y*3.1+q.x*.4+t*2.7)*.02,1.,cos(q.y*.6+t*.9)*.06+sin(q.x*1.6+q.y*2.2+t*1.5)*.045));
  if(uHon>.5){vec3 lp=(uInv*vec4(vW,1.)).xyz;if(lp.z>-12.5&&lp.z<11.&&lp.y<4.6){float fz=(lp.z+12.5)/23.5*11.;int i=int(floor(fz));float f=fract(fz);vec4 a=vec4(0.),b=vec4(0.);for(int k=0;k<12;k++){if(k==i)a=uHW[k];if(k==i+1)b=uHW[k];}if(i>=11)b=a;vec4 hw=mix(a,b,f);float fy=clamp(lp.y-.8,0.,3.);vec4 wy=max(vec4(0.),1.-abs(vec4(0.,1.,2.,3.)-fy));if(abs(lp.x)<dot(hw,wy)-.03)discard;}}vec3 r=reflect(-v,n);vec3 col=vec3(.02,.026,.034)+uAmb*.3;float sd=smoothstep(3.,8.,length(vW.xz-uShip));col+=uHz*pow(max(0.,dot(r,normalize(vec3(-.1,.06,-1.)))),9.)*.6;col+=vec3(.55,.6,.68)*pow(max(0.,dot(r,uMoon)),90.)*1.3;
  for(int i=0;i<6;i++){if(uLC[i].x+uLC[i].y+uLC[i].z<=0.)continue;vec3 d=uLP[i]-vW;float l=length(d);col+=uLC[i]*pow(max(0.,dot(r,d/l)),40.)*5.*(.12+.88*sd)/(1.+l*l*.04);}
  col=fogit(col);float a=mix(.32,1.,smoothstep(4.5,10.,length(vW.xz-uShip)));gl_FragColor=vec4(col*a,a);return;}
 if(vK>1.5&&vK<2.5){gl_FragColor=vec4(fogit(vC*1.3),1.);return;}
 vec3 n=normalize(vN);bool ins=dot(n,v)<0.;if(ins)n=-n;vec3 b=vC;
 if(vK>.5&&vK<1.5){float y=vL.y;b=y<2.3?vec3(.46,.42,.33):y<2.75?vec3(.22,.13,.07):y<3.0?vec3(.05,.035,.025):y<3.92?vec3(.26,.15,.08):y<4.45?vec3(.54,.38,.13):vec3(.32,.08,.05);
  b*=.88+.12*step(.5,fract(y*4.5));if(ins)b=vec3(.40,.25,.14)*(.85+.15*step(.5,fract(y*4.)));}
 if(vK>3.5&&vK<4.5)b*=.82+.18*step(.5,fract(vL.x*3.3+floor(vL.z*.5)*.37));
 // weathered canvas (kind 6): grime blotches, rain streaks running down, sewn panel seams and a coarse weave, yellowed where it is dirtiest
 if(vK>5.5){vec3 p=vL;float bl=vn3(p*vec3(.6,.3,.6)+3.)*.6+vn3(p*vec3(1.7,.8,1.7)+9.)*.4,st=vn3(vec3(p.x*3.5,p.y*.22,p.z*3.5)),gr=vn3(p*16.),
  sm=1.-.22*smoothstep(.88,1.,abs(fract((p.x+p.z)*1.1)*2.-1.));float g=mix(1.,(.62+.38*bl)*(.82+.18*st),${SPf(SP.sgrit==null?1:SP.sgrit)})*(1.-${SPf(.14*SP.weave)}*(1.-gr))*mix(1.,sm,${SPf(.4+.6*SP.weave)});b*=g;b*=mix(vec3(1.),vec3(1.,.9,.74),clamp(1.2-bl*1.4,0.,1.)*${SPf(SP.sgrit==null?1:SP.sgrit)});}
${SP.grit?` // grime on everything solid: blotches, rain streaks, scuffs, and a dark wet stain at the waterline
 if(vK<4.5){vec3 p=vL;float bl=vn3(p*.42+7.)*.6+vn3(p*1.3+2.)*.4,fi=vn3(p*6.5),st=vn3(vec3(p.x*2.2,p.y*.18,p.z*2.2)+5.),wl=smoothstep(-.3,1.6,vW.y);
  vec3 gb=b*(.78+.3*bl)*(.88+.14*fi)*(.86+.14*st)*mix(vec3(.5,.56,.5),vec3(1.),wl);gb=mix(vec3(dot(gb,vec3(.3,.55,.15))),gb,.8);b=mix(b,gb,${SPf(SP.grit)});}`:""}
 if(uRim>.5&&vL.z>uCut-.22)b=vec3(.82,.58,.34);
 float sh=shad(n);vec3 lit=uAmb*(.55+.45*n.y)*(.78+.22*sh)+uKey*${SP.bands?`(floor(max(0.,dot(n,uMoon))*sh*${SPf(SP.bands)})+smoothstep(.3,.7,fract(max(0.,dot(n,uMoon))*sh*${SPf(SP.bands)})))/${SPf(SP.bands)}`:"max(0.,dot(n,uMoon))*sh"}+uHz*max(0.,dot(n,uGl))*.5*(.45+.55*sh)+vec3(.05,.05,.07)*max(0.,dot(n,normalize(vec3(.2,.3,1.))));
 for(int i=0;i<6;i++){if(uLC[i].x+uLC[i].y+uLC[i].z<=0.)continue;vec3 d=uLP[i]-vW;float l=length(d);lit+=uLC[i]*(max(0.,dot(n,d/l))*.8+.2)/(1.+l*l*.3);}
 lit*=1.+vS*.16;vec3 o=b*lit*2.*uTint;
 // wet flesh (kind 5): a slick highlight from the key light and the lanterns, and a sheen at grazing angles
 if(vK>4.5&&vK<5.5){vec3 r=reflect(-v,n);o+=(uKey*1.2+uHz*.2)*pow(max(0.,dot(r,uMoon)),32.)*sh*.4+uHz*pow(1.-max(dot(n,v),0.),4.)*.1;
  for(int i=0;i<6;i++){if(uLC[i].x+uLC[i].y+uLC[i].z<=0.)continue;vec3 d=uLP[i]-vW;float l=length(d);o+=uLC[i]*pow(max(0.,dot(r,d/l)),30.)*.35/(1.+l*l*.02);}}
 gl_FragColor=vec4(fogit(o),1.);}`;
function renderer(cv){const gl=cv.getContext("webgl",{antialias:false,alpha:true,premultipliedAlpha:true});if(!gl)throw new Error("no webgl");
 const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o};
 const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));["aP","aN","aC","aK"].forEach((n,i)=>gl.bindAttribLocation(pr,i,n));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(pr));gl.useProgram(pr);
 const A=["aP","aN","aC","aK"].map(n=>gl.getAttribLocation(pr,n)),U={};for(const n of["uVP","uS","uO","uEye","uLP","uLC","uCut","uRim","uT","uHz","uFog","uShip","uAmb","uMoon","uWC","uInv","uHW","uHon","uTint","uKey","uGl","uFogC","uWv","uSM","uLVP","uShOn","uTv","uRcv"])U[n]=gl.getUniformLocation(pr,n);gl.uniform1i(U.uSM,1);
 // shadow map: the scene's casters drawn from the key light into a depth texture (packed into RGBA, which every WebGL device can render to)
 let SH=null,mode=0;const SU={};try{const SMS=1024,sp=gl.createProgram();
  gl.attachShader(sp,sh(gl.VERTEX_SHADER,`attribute vec3 aP,aN,aC;attribute float aK;uniform mat4 uVP,uS,uO;uniform vec3 uWv;uniform float uT;varying float vX;
void main(){vec4 l=uO*vec4(aP,1.);if(uWv.x>0.){vec3 n=normalize((uO*vec4(aN,0.)).xyz);float ph=uT*uWv.y+uWv.z,a=sin(ph+l.y*.5+l.z*.32)+.55*sin(ph*2.3+l.y*1.25-l.x*.9+l.z*.6)+.25*sin(ph*4.1+l.x*2.1+l.y*1.7);l.xyz+=n*uWv.x*a;}vX=l.z;gl_Position=uVP*(uS*l);}`));
  gl.attachShader(sp,sh(gl.FRAGMENT_SHADER,`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying float vX;uniform float uCut;void main(){if(vX>uCut)discard;vec4 e=fract(gl_FragCoord.z*vec4(1.,255.,65025.,16581375.));e-=e.yzww*vec4(1./255.,1./255.,1./255.,0.);gl_FragColor=e;}`));
  ["aP","aN","aC","aK"].forEach((n,i)=>gl.bindAttribLocation(sp,i,n));gl.linkProgram(sp);if(!gl.getProgramParameter(sp,gl.LINK_STATUS))throw 0;
  for(const n of["uVP","uS","uO","uCut","uWv","uT"])SU[n]=gl.getUniformLocation(sp,n);
  const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,SMS,SMS,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
  const rb=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,rb);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,SMS,SMS);
  const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,rb);
  const ok=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindTexture(gl.TEXTURE_2D,null);if(ok)SH={sp,tex,fb,SMS}}catch(e){SH=null}
 A.forEach(a=>gl.enableVertexAttribArray(a));const ID=new Float32Array(M.id()),MS_=new Float32Array(16),MO_=new Float32Array(16);
 const put=(b,m,dyn)=>{b.n=m.P.length/3;[m.P,m.N,m.C,m.K].forEach((arr,i)=>{gl.bindBuffer(gl.ARRAY_BUFFER,b.b[i]);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(arr),dyn?gl.DYNAMIC_DRAW:gl.STATIC_DRAW)});return b};
 // static meshes are stored indexed: identical vertices (position, normal, colour, kind all equal) are merged, so the GPU's vertex cache
 // shades each shared corner once. The triangle list is unchanged, so the picture is identical.
 const putIx=(b,m)=>{const n=m.P.length/3,P=m.P,N=m.N,C=m.C,K=m.K;if(n<64)return put(b,m,false);
  const map=new Map(),ix=new Uint16Array(n),oP=[],oN=[],oC=[],oK=[];let u=0;
  for(let i=0;i<n;i++){const a=i*3,k=P[a]+","+P[a+1]+","+P[a+2]+","+N[a]+","+N[a+1]+","+N[a+2]+","+C[a]+","+C[a+1]+","+C[a+2]+","+K[i];let j=map.get(k);
   if(j===undefined){if(u>65535)return put(b,m,false);j=u++;map.set(k,j);oP.push(P[a],P[a+1],P[a+2]);oN.push(N[a],N[a+1],N[a+2]);oC.push(C[a],C[a+1],C[a+2]);oK.push(K[i])}ix[i]=j}
  if(u>n*.9)return put(b,m,false);put(b,{P:oP,N:oN,C:oC,K:oK},false);b.ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,b.ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix,gl.STATIC_DRAW);b.n=n;return b};
 return{gl,
  upload(m,dyn){const b={b:[0,1,2,3].map(()=>gl.createBuffer()),n:0};return dyn?put(b,m,true):putIx(b,m)},update(b,m){if(b.ib){gl.deleteBuffer(b.ib);b.ib=null}return put(b,m,true)},
  frame(o){gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);gl.depthMask(true);
   gl.uniformMatrix4fv(U.uVP,false,new Float32Array(o.vp));gl.uniform3fv(U.uEye,o.eye);gl.uniform3fv(U.uHz,o.hz);gl.uniform3fv(U.uAmb,o.amb);gl.uniform3fv(U.uMoon,V.nz(o.moon));gl.uniform1f(U.uT,o.t);gl.uniform1f(U.uTv,o.t);gl.uniform1f(U.uFog,o.fog);gl.uniform2fv(U.uShip,o.ship);gl.uniform3fv(U.uTint,[1,1,1]);gl.uniform3fv(U.uWv,[0,0,0]);gl.uniform3fv(U.uKey,o.key||[.17,.19,.27]);gl.uniform3fv(U.uGl,V.nz(o.gl||[.1,.2,-1]));gl.uniform3fv(U.uFogC,o.fogc||V.sc(o.hz,.42));
   const so=!!(o.lvp&&SH);gl.uniform1f(U.uShOn,so?1:0);gl.uniform1f(U.uRcv,1);if(so){gl.uniformMatrix4fv(U.uLVP,false,new Float32Array(o.lvp));gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,SH.tex);gl.activeTexture(gl.TEXTURE0)}
   const lp=new Float32Array(18),lc=new Float32Array(18);o.lights.slice(0,6).forEach(([p,c],i)=>{lp.set(p,i*3);lc.set(c,i*3)});gl.uniform3fv(U.uLP,lp);gl.uniform3fv(U.uLC,lc)},
  draw(b,S,O,cut=1e4,rim=0,lines=false){if(!b.n||(mode&&lines))return;const u=mode?SU:U;gl.uniformMatrix4fv(u.uS,false,S?(MS_.set(S),MS_):ID);gl.uniformMatrix4fv(u.uO,false,O?(MO_.set(O),MO_):ID);gl.uniform1f(u.uCut,cut);if(!mode)gl.uniform1f(U.uRim,rim);
   b.b.forEach((bf,i)=>{gl.bindBuffer(gl.ARRAY_BUFFER,bf);gl.vertexAttribPointer(A[i],i===3?1:3,gl.FLOAT,false,0,0)});if(b.ib){gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,b.ib);gl.drawElements(lines?gl.LINES:gl.TRIANGLES,b.n,gl.UNSIGNED_SHORT,0)}else gl.drawArrays(lines?gl.LINES:gl.TRIANGLES,0,b.n)},
  tint(c){if(!mode)gl.uniform3fv(U.uTint,c||[1,1,1])},
  wave(w){gl.uniform3fv((mode?SU:U).uWv,w||[0,0,0])},
  recv(on){if(!mode)gl.uniform1f(U.uRcv,on?1:0)},
  get shadows(){return!!SH},get shadowTex(){return SH&&SH.tex},get inShadow(){return mode===1},
  shadowBegin(lvp,t){if(!SH||gl.isContextLost())return false;mode=1;gl.bindFramebuffer(gl.FRAMEBUFFER,SH.fb);gl.viewport(0,0,SH.SMS,SH.SMS);gl.clearColor(1,1,1,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.depthMask(true);gl.useProgram(SH.sp);gl.uniformMatrix4fv(SU.uVP,false,new Float32Array(lvp));gl.uniform1f(SU.uT,t);gl.uniform3fv(SU.uWv,[0,0,0]);return true},
  shadowEnd(){mode=0;gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.useProgram(pr)},
  water(b,S,inv=null,hw=null){gl.uniform1f(U.uWC,1e4);gl.uniform1f(U.uHon,inv&&hw?1:0);if(inv&&hw){gl.uniformMatrix4fv(U.uInv,false,new Float32Array(inv));gl.uniform4fv(U.uHW,new Float32Array(hw))}gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);this.draw(b,S,null);gl.depthMask(true);gl.disable(gl.BLEND)}}}
return{M,V,Mesh,Lines,C,brigantine,cargo,harbour,water,renderer}})();
