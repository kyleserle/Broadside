// ---------------- arenas: lighting, sky, sea, weather and scenery. Looks only: nothing here touches the rules.
// kd: key light (moon/sun) direction · gl: horizon glow direction · w: sea colours · amp: swell · dg: dither channel gains
const ARENAS=[
 {name:"Blood Dusk",rays:[.9,.45,.28],milky:.25,mist:0.25,tag:"red sunset, drifting cloud",sky:[[0,"#020104"],[.55,"#0d0509"],[.86,"#3a0f08"],[1,"#8a3a1a"]],stars:1,kd:[-.35,.4,-1],disc:{r:6,c:"#cbb890",g:"rgba(210,190,150,.35)",gr:40},
  key:[.17,.19,.27],hz:[.62,.2,.09],gl:[.1,.2,-1],amb:[.1,.09,.12],fog:.005,
  w:{skyM:[.05,.02,.028],skyT:[.006,.003,.01],deep:[.008,.014,.021],glint:[.62,.64,.7],cap:1,rip:1},amp:1,
  cloud:{c:[.07,.025,.03],l:[.55,.2,.09],cov:.34,a:.55,sp:1.2},rain:50,bolt:22,dg:[1.3,1.14,1.04],vig:"#5a4040",lamp:1,snd:[500,.2,0]},
 {name:"Moonlit Calm",rays:[.45,.55,.75],milky:.35,mist:0.35,tag:"still night, full moon",sky:[[0,"#010208"],[.5,"#040a1a"],[.85,"#0c1a32"],[1,"#1a3050"]],stars:2.2,kd:[.25,.42,-1],disc:{r:10,c:"#eef0f4",g:"rgba(170,195,235,.42)",gr:80},
  key:[.3,.37,.52],hz:[.16,.27,.44],gl:[.25,.25,-1],amb:[.06,.08,.13],fog:.0032,fogc:[.05,.085,.14],
  w:{skyM:[.02,.04,.08],skyT:[.003,.006,.014],deep:[.004,.01,.02],glint:[1.2,1.25,1.4],cap:.12,rip:.5},amp:.42,
  cloud:{c:[.03,.045,.08],l:[.4,.46,.6],cov:.2,a:.45,sp:.6},rain:0,bolt:0,dg:[1.15,1.26,1.52],vig:"#3a4458",lamp:1,snd:[260,.08,0]},
 {name:"Thunderstorm",mist:0.7,tag:"rain, lightning, big swell",sky:[[0,"#020305"],[.5,"#06080c"],[.85,"#12171d"],[1,"#262e36"]],stars:0,kd:[.2,.6,-.6],
  key:[.09,.11,.14],hz:[.17,.21,.25],gl:[.3,.15,-1],amb:[.07,.08,.1],fog:.009,fogc:[.07,.085,.1],
  w:{skyM:[.03,.04,.05],skyT:[.01,.012,.016],deep:[.006,.01,.013],glint:[.3,.34,.4],cap:2.4,rip:1.7},amp:1.9,
  cloud:{c:[.025,.03,.04],l:[.17,.19,.23],cov:.92,a:.94,sp:5},rain:340,wind:.45,bolt:6,dg:[1.21,1.29,1.44],vig:"#2c3238",lamp:1,snd:[900,.3,.11]},
 {name:"The Maelstrom",mist:0.8,tag:"a whirlpool between the ships",sky:[[0,"#010302"],[.5,"#04100c"],[.85,"#0e221c"],[1,"#22443a"]],stars:0,kd:[-.3,.6,-.6],
  key:[.1,.15,.14],hz:[.2,.36,.3],gl:[-.2,.15,-1],amb:[.06,.09,.08],fog:.006,fogc:[.06,.11,.095],
  w:{skyM:[.02,.05,.045],skyT:[.006,.012,.012],deep:[.004,.014,.012],glint:[.4,.55,.5],cap:1.8,rip:1.5},amp:1.25,
  cloud:{c:[.02,.04,.035],l:[.16,.3,.25],cov:.86,a:.92,sp:16},rain:210,wind:.3,bolt:7,dg:[1.15,1.38,1.29],vig:"#26362f",lamp:1,snd:[380,.34,.08],
  vortex:[0,0,24,8],spin:4.8,noIntro:1,scen:"whirl"},
 {name:"Fleet Action",rays:[1,.7,.4],tag:"a great battle all around",sky:[[0,"#17130f"],[.5,"#2b231c"],[.85,"#584331"],[1,"#8c6a48"]],stars:0,kd:[-.25,.2,-1],disc:{r:12,c:"#f0cf98",g:"rgba(240,190,120,.35)",gr:64},
  key:[.5,.4,.28],hz:[.72,.5,.3],gl:[-.25,.15,-1],amb:[.2,.18,.16],fog:.0062,fogc:[.3,.24,.18],
  w:{skyM:[.2,.16,.12],skyT:[.09,.08,.07],deep:[.02,.028,.03],glint:[1.2,.95,.6],cap:.8,rip:1},amp:1,
  cloud:{c:[.12,.1,.09],l:[.62,.46,.3],cov:.6,a:.75,sp:1},rain:0,bolt:0,dg:[1.15,1.1,1],vig:"#4a4036",lamp:.45,snd:[420,.14,0],scen:"fleet"},
 {name:"Island Cove",rays:[1,.86,.6],tag:"golden afternoon, palm islands",sky:[[0,"#2f5f9e"],[.45,"#5f92c4"],[.8,"#d9b98a"],[1,"#f3d29a"]],stars:0,kd:[.55,.3,-1],disc:{r:11,c:"#fff6da",g:"rgba(255,230,170,.5)",gr:95},
  key:[.95,.78,.55],hz:[.95,.72,.46],gl:[.55,.2,-1],amb:[.33,.35,.42],fog:.0024,fogc:[.62,.64,.66],
  w:{skyM:[.34,.48,.64],skyT:[.18,.32,.58],deep:[.02,.11,.12],glint:[1.8,1.5,1],cap:.5,rip:.9},amp:.7,
  cloud:{c:[.62,.62,.68],l:[1,.93,.8],cov:.3,a:.8,sp:1.5},rain:0,bolt:0,dg:[1,1.02,1.02],vig:"#8c7c6c",lamp:.25,snd:[380,.07,0],scen:"islands"},
 {name:"Phosphor Sea",milky:.9,tag:"moonless night, glowing water",sky:[[0,"#020308"],[.5,"#060b18"],[.84,"#0e1c2c"],[1,"#1a3a44"]],stars:1,kd:[.2,.6,-1],
  key:[.1,.13,.2],hz:[.1,.24,.28],gl:[.25,.12,-1],amb:[.07,.09,.13],fog:.0035,fogc:[.03,.07,.09],
  w:{skyM:[.04,.07,.11],skyT:[.015,.025,.05],deep:[.004,.01,.016],glint:[.35,.5,.65],cap:.55,rip:.8,glow:[.08,.62,.55]},amp:.6,
  cloud:null,rain:0,bolt:0,dg:[1.09,1.22,1.29],vig:"#102a30",lamp:1.4,snd:[300,.08,0],scen:"glow"},
 {name:"Ice Floes",milky:.3,mist:0.5,tag:"icebergs, northern lights",sky:[[0,"#060a18"],[.4,"#16223e"],[.78,"#5a5070"],[.93,"#b88a86"],[1,"#e6b29a"]],stars:.7,aurora:1,kd:[.3,.25,-1],
  key:[.34,.38,.5],hz:[.9,.62,.55],gl:[.3,.1,-1],amb:[.16,.18,.24],fog:.0038,fogc:[.3,.29,.36],
  w:{skyM:[.12,.14,.22],skyT:[.03,.05,.1],deep:[.01,.03,.04],glint:[.9,.8,.85],cap:.35,rip:.7},amp:.55,
  cloud:{c:[.18,.18,.27],l:[.9,.62,.56],cov:.24,a:.5,sp:.8},snow:120,rain:0,bolt:0,dg:[1.02,1.08,1.2],vig:"#465062",lamp:1,snd:[600,.16,0],scen:"ice"},
 {name:"Volcano Isle",mist:0.3,tag:"eruptions and falling ash",sky:[[0,"#030101"],[.5,"#110404"],[.84,"#360b04"],[1,"#6c1e08"]],stars:.3,kd:[-.2,.35,-1],
  key:[.13,.08,.07],hz:[.95,.32,.08],gl:[-.18,.12,-1],amb:[.1,.06,.05],fog:.0028,fogc:[.24,.075,.03],
  w:{skyM:[.08,.025,.015],skyT:[.01,.004,.003],deep:[.01,.006,.005],glint:[1.2,.55,.2],cap:.7,rip:1},amp:.9,
  cloud:{c:[.05,.025,.02],l:[.62,.2,.06],cov:.55,a:.82,sp:1.4},ash:150,rain:0,bolt:0,dg:[1.49,1.26,1.15],vig:"#5a3020",lamp:1,snd:[200,.22,0],scen:"volcano"}];
for(const a of ARENAS){a.kd=V.nz(a.kd);a.fogc=a.fogc||V.sc(a.hz,.42);const g=Math.hypot(a.gl[0],a.gl[2]);a.w.gd=[a.gl[0]/g,a.gl[2]/g]}
let AR=ARENAS[0],ARI=0,ARX=null,ARC=null,AREA_E=null,lflash=0,BOLT=null;const AP=[];
const dayArena=()=>Math.floor(rng(DAY*31+5)()*ARENAS.length);
function setArena(i){i=((i|0)%ARENAS.length+ARENAS.length)%ARENAS.length;if(ARX&&ARI===i)return;ARI=i;AR=ARENAS[i];
 if(ARX&&ARX.free)ARX.free();AP.length=0;BOLT=null;lflash=0;sigReset();SEA.amp=AR.amp;SEA.vx=AR.vortex?[...AR.vortex]:[0,0,0,6];
 AR.ctex=AR.ctex||(AR.cloud?cloudTex(AR.cloud,i*97+11):null);if(AR.milky&&!AR.mtex)AR.mtex=milkyTex(i*31+5);ARX=RD?buildScene(AR.scen,i):null;setAmb()}
// ---- sky: layered clouds (a towering bank along the horizon with sunlit edges, a thin high layer), a milky way on starry nights,
// aurora curtains and lightning, all drawn in 2D behind the 3D scene. The textures wrap round the full horizon.
function noiseTex(W,H,seed,oct,px){const cv=document.createElement("canvas");cv.width=W;cv.height=H;const c=cv.getContext("2d"),im=c.createImageData(W,H),d=im.data,r=rng(seed);
 const O=oct.map(([px,py,a])=>({px,py,a,g:Array.from({length:px*(py+2)},()=>r())}));
 const vn=(o,x,y)=>{const X=x*o.px,Y=y*o.py,i=Math.floor(X),j=Math.floor(Y),fx=X-i,fy=Y-j,sx=fx*fx*(3-2*fx),sy=fy*fy*(3-2*fy),G=(a,b)=>o.g[(((b%(o.py+2))+o.py+2)%(o.py+2))*o.px+((a%o.px)+o.px)%o.px];
  return lerp(lerp(G(i,j),G(i+1,j),sx),lerp(G(i,j+1),G(i+1,j+1),sx),sy)};
 const fb=(x,y)=>{let n=0;for(const o of O)n+=vn(o,x,y)*o.a;return n};
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const q=px(fb,x/W,y/H),i=(y*W+x)*4;d[i]=q[0]*255;d[i+1]=q[1]*255;d[i+2]=q[2]*255;d[i+3]=q[3]*255}c.putImageData(im,0,0);return cv}
// the horizon bank: billows squashed toward the horizon, lit on their tops, dark in their bellies; and a second texture of just the bright rims
function cloudTex(cl,seed){const thr=.78-cl.cov*.55,rim=[],W=2048,H=200;
 const body=noiseTex(W,H,seed,[[6,3,.42],[12,6,.25],[24,12,.15],[48,22,.1],[96,40,.08]].map(([x,y,w])=>[x,Math.round(y*(1+cl.cov*1.3)),w]),(fb,u,v)=>{const yy=v+.8*v*v*v,n=c01((fb(u,yy)-.5)*1.6+.5),nu=c01((fb(u,yy-.035)-.5)*1.6+.5);
  const a=c01((n-thr)/.13)*cl.a*c01(v*6)*(1-c01((v-.94)/.06)*.35),th=c01((n-thr)/.35),lit=c01(.18+Math.pow(v,1.5)*.4+(n-nu)*5.5),dk=1-.3*th*(1-lit);
  rim.push(c01((n-nu)*9)*a);return[lerp(cl.c[0],cl.l[0],lit)*dk,lerp(cl.c[1],cl.l[1],lit)*dk,lerp(cl.c[2],cl.l[2],lit)*dk,a]});
 let k=0;const rimT=noiseTex(W,H,seed,[[1,1,0]],()=>{const a=rim[k++];return[Math.min(1,cl.l[0]*1.3+.12),Math.min(1,cl.l[1]*1.3+.1),Math.min(1,cl.l[2]*1.25+.08),a]});
 // a thin high layer: long streaks for fair skies, ragged scud when it is overcast
 const hi=noiseTex(1024,96,seed+7,[[3,8,.5],[7,16,.25],[14,34,.15],[28,60,.1]].map(([x,y,w])=>[Math.round(x*(1+cl.cov*2.5)),y,w]),(fb,u,v)=>{const n=fb(u,v),a=c01((n-(.62-cl.cov*.25))/.18)*c01(v*4)*c01((1-v)*4),lit=.55+.45*v;
  return[lerp(cl.c[0],cl.l[0],lit),lerp(cl.c[1],cl.l[1],lit),lerp(cl.c[2],cl.l[2],lit),a]});
 return{body,rimT,hi}}
function milkyTex(seed){const r=rng(seed);return noiseTex(1024,140,seed,[[5,4,.5],[11,8,.3],[23,16,.2]],(fb,u,v)=>{const g=Math.exp(-Math.pow((v-.5)/.2,2)),n=fb(u,v),dust=c01((n-.42)*2.2);
  const st=r()<.012+g*.05?.5+r()*.5:0;return[.6+st*.4,.64+st*.36,.78+st*.2,Math.min(1,g*dust*.32+st*(.3+g*.6))]})}
// one wrapped band across the screen: x0 is where the texture starts, Wd its full width on screen
let RIMC=null;const scrC=()=>{if(!RIMC){RIMC=document.createElement("canvas");RIMC.width=RW;RIMC.height=RH}const c=RIMC.getContext("2d");c.setTransform(RS,0,0,RS,0,0);c.globalCompositeOperation="source-over";c.clearRect(0,0,LW,LH);return c};
function band(tex,x0,Wd,top,h,al){if(al<=0)return;o.globalAlpha=al;o.drawImage(tex,x0-Wd,top,Wd,h);o.drawImage(tex,x0,top,Wd,h);o.globalAlpha=1}
function drawSky(cam,HZ,fw){
 let g=o.createLinearGradient(0,Math.min(0,HZ-180),0,HZ);for(const[t,c]of AR.sky)g.addColorStop(t,c);o.fillStyle=g;o.fillRect(0,0,LW,LH);
 const ns=Math.round(80*AR.stars);for(let i=0;i<ns&&i<STARS.length;i++){const[x,y,z,b]=STARS[i],p=project(V.add(cam.eye,[x*900,y*900,z*900]));if(p&&p[1]<HZ-4){o.fillStyle=`rgba(210,205,190,${.25+.45*b*(.6+.4*Math.sin(time*2+x*9))})`;o.fillRect(p[0],p[1],.6,.6)}}
 const hf=2*Math.atan(Math.tan(cam.fov*R/2)*LW/LH),ppr=(LW/2)/Math.tan(hf/2),yaw=Math.atan2(fw[0],-fw[2]),Wd=2*Math.PI*ppr,wx=sp=>(((-yaw/(2*Math.PI))*Wd+time*sp)%Wd+Wd)%Wd,el=a=>HZ-Math.tan(a*R)*ppr;
 if(AR.mtex){o.globalCompositeOperation="lighter";band(AR.mtex,wx(.05),Wd,el(62),el(22)-el(62),AR.milky);o.globalCompositeOperation="source-over"}
 if(AR.aurora){const ac=scrC();const ap=i=>{const a=-1.3+i/140*2.6;return project(V.add(cam.eye,[Math.sin(a)*900,260+Math.sin(i*.185+time*.3)*40,-Math.cos(a)*900]))};let pn=ap(0);for(let i=0;i<140;i++){const p=pn;pn=ap(i+1);if(!p)continue;const xa=Math.round(p[0]*RS),xb=pn?Math.round(pn[0]*RS):xa+6,X0=Math.min(xa,xb),Xw=Math.min(34,Math.abs(xb-xa));
   const h=30+22*Math.sin(i*.115+time*.35)+10*Math.sin(i*.305-time*.5),al=.1+.1*Math.sin(i*.085+time*.8)**2;g=ac.createLinearGradient(0,p[1]-h,0,p[1]+8);g.addColorStop(0,"rgba(80,255,170,0)");g.addColorStop(.7,`rgba(80,255,170,${al})`);g.addColorStop(1,`rgba(140,120,255,${al*.5})`);ac.fillStyle=g;ac.setTransform(1,0,0,RS,0,0);ac.fillRect(X0,p[1]-h,Xw,h+8);ac.setTransform(RS,0,0,RS,0,0)}
  o.globalCompositeOperation="lighter";o.drawImage(RIMC,0,0,LW,LH);o.globalCompositeOperation="source-over"}
 SUNP[2]=0;
 if(AR.disc){const mp=project(V.add(cam.eye,V.sc(AR.kd,900)));if(mp){const d=AR.disc;
   // a wide faint halo, the glow, then the disc
   g=o.createRadialGradient(mp[0],mp[1],d.r,mp[0],mp[1],d.gr*2.6);g.addColorStop(0,d.g);g.addColorStop(1,"rgba(0,0,0,0)");o.globalAlpha=.35;o.fillStyle=g;o.fillRect(mp[0]-d.gr*2.6,mp[1]-d.gr*2.6,d.gr*5.2,d.gr*5.2);o.globalAlpha=1;
   g=o.createRadialGradient(mp[0],mp[1],2,mp[0],mp[1],d.gr);g.addColorStop(0,d.g);g.addColorStop(1,"rgba(0,0,0,0)");o.fillStyle=g;o.fillRect(mp[0]-d.gr,mp[1]-d.gr,d.gr*2,d.gr*2);o.fillStyle=d.c;o.beginPath();o.arc(mp[0],mp[1],d.r,0,7);o.fill();
   const u=mp[0]/LW,v=mp[1]/LH,off_=Math.max(Math.abs(u-.5),Math.abs(v-.5));SUNP[0]=u;SUNP[1]=v;SUNP[2]=mp[1]<HZ?1-c01((off_-.5)/.45):0}}
 skyGlow(cam,HZ);
 if(AR.ctex){const C=AR.cloud,T=AR.ctex,top=el(34),bh=HZ-top;band(T.hi,wx(C.sp*.35),Wd,el(48),el(14)-el(48),C.hi==null?.55:C.hi);band(T.body,wx(C.sp),Wd,top,bh-1,1);
  // sunlit rims, strongest on the clouds nearest the sun or moon, drawn in strips across the screen
  // the rim layer is masked by a sideways gradient that peaks toward the sun or moon
  const rk=C.rim==null?(AR.disc?.9:.25):C.rim;if(rk>0){const sy=Math.atan2(AR.kd[0],-AR.kd[2]);
   const rc=scrC();const x0=wx(C.sp);rc.drawImage(T.rimT,x0-Wd,top,Wd,bh-1);rc.drawImage(T.rimT,x0,top,Wd,bh-1);
   const gr=rc.createLinearGradient(0,0,LW,0);let mx=0;for(let k=0;k<=16;k++){const x=k/16*LW,al=rk*Math.pow(Math.max(0,Math.cos(yaw+Math.atan((x-LW/2)/ppr)-sy)),5);mx=Math.max(mx,al);gr.addColorStop(k/16,`rgba(0,0,0,${al.toFixed(3)})`)}
   if(mx>.02){rc.globalCompositeOperation="destination-in";rc.fillStyle=gr;rc.fillRect(0,0,LW,LH);o.drawImage(RIMC,0,0,LW,LH)}}}
 if(BOLT&&rt-BOLT.t<.32&&Math.sin((rt-BOLT.t)*70)>-.4){o.strokeStyle="rgba(225,235,255,.9)";o.lineWidth=.8;o.beginPath();for(const s of BOLT.pts){o.moveTo(s[0][0],s[0][1]);for(const q of s)o.lineTo(q[0],q[1])}o.stroke();
  o.strokeStyle="rgba(160,180,255,.25)";o.lineWidth=3;o.stroke()}}
function boltNow(){lflash=.55+Math.random()*.3;const x=30+Math.random()*(LW-60),pts=[[[x,-4]]];let p=[x,-4];const bot=60+Math.random()*60;
 while(p[1]<bot){p=[p[0]+(Math.random()-.5)*14,p[1]+4+Math.random()*7];pts[0].push(p);if(Math.random()<.12){const b=[[...p]];let q=[...p];for(let k=0;k<5;k++){q=[q[0]+(Math.random()-.5)*12+(Math.random()<.5?-4:4),q[1]+4+Math.random()*5];b.push(q)}pts.push(b)}}
 BOLT={t:rt,pts};noise(2.6,.28,160,.3+Math.random()*1.2);noise(.4,.12,900,.05)}
// ---- weather drawn over the 3D image: rain streaks, snow, falling ash and rising embers
function drawWeather(){
 if(AR.rain){const n=AR.rain,w=AR.wind||.08;o.fillStyle=`rgba(175,180,190,${n>200?.17:.12})`;for(let i=0;i<n;i++){const sp=230+(i%7)*25,x=((i*53.7+time*sp*w)%LW+LW)%LW,y=(i*97.3+time*sp)%LH;o.fillRect(x,y,.5,n>200?2.6:1.8)}
  if(GFX.hi){const nn=Math.round(n/5);o.strokeStyle=`rgba(200,206,215,${n>200?.3:.2})`;o.lineWidth=.7;o.beginPath();for(let i=0;i<nn;i++){const sp=520+(i%5)*60,L=7+(i%4)*2.5,x=((i*131.7+time*sp*w*1.3)%(LW+40)+LW+40)%(LW+40)-20,y=((i*71.9+time*sp)%(LH+30))-15;o.moveTo(x,y);o.lineTo(x-w*L*1.6,y-L)}o.stroke()}}
 if(AR.snow){o.fillStyle="rgba(235,240,250,.6)";for(let i=0;i<AR.snow;i++){const x=((i*53.7+Math.sin(time*.7+i)*8+time*7)%LW+LW)%LW,y=(i*97.3+time*(12+(i%5)*3))%LH,s=i%3?.6:1;o.fillRect(x,y,s,s)}}
 if(AR.ash){o.fillStyle="rgba(120,110,105,.5)";for(let i=0;i<AR.ash;i++){const x=((i*53.7+Math.sin(time*.5+i)*6+time*4)%LW+LW)%LW,y=(i*97.3+time*(8+(i%4)*2.5))%LH;o.fillRect(x,y,.7,.5)}
  for(let i=0;i<24;i++){const x=((i*71.3+Math.sin(time*1.3+i)*10)%LW+LW)%LW,y=LH-((i*37.1+time*(10+i%5*3))%LH),f=.5+.5*Math.sin(time*9+i*3);o.fillStyle=`rgba(255,${130+f*60|0},40,${.35+.4*f})`;o.fillRect(x,y,.7,.7)}}}
// ---- ambient sound bed: filtered wind, plus rain hiss for the wet arenas
function setAmb(){if(!amb||!AC)return;const[f,g,rn]=AR.snd,t=AC.currentTime;amb.f.frequency.setTargetAtTime(f,t,.8);amb.g.gain.setTargetAtTime(muted?0:g,t,.8);amb.r.gain.setTargetAtTime(muted?0:rn,t,.8);if(amb.h)amb.h.gain.setTargetAtTime(muted||!AR.spin?0:.16,t,1.5)}
// ---- arena scenery
function freeBufs(bs){const gl=RD.gl;for(const b of bs)if(b&&b.b)b.b.forEach(x=>gl.deleteBuffer(x))}
const ARP={x:0,z:0};// a world point used by arena effects
function buildScene(k,seed){const S={bufs:[],draws:[],up:null,sky:null};S.free=()=>freeBufs(S.bufs);
 const up=m=>{const b=RD.upload(m);S.bufs.push(b);return b},r=rng(seed*7+3),at=(ang,dist)=>[Math.sin(ang)*dist,-Math.cos(ang)*dist];
 if(k==="islands"){const spots=[[-.9,330,70,34],[-.35,520,120,60],[.25,410,85,40],[.9,600,140,48],[1.9,450,90,30],[2.8,560,110,44],[-2.3,380,60,26]];
  for(const[a,dist,Rr,Ht]of spots){const[x,z]=at(a+(r()-.5)*.2,dist);S.draws.push([up(islandMesh(Rr,Ht,Math.floor(r()*1e6),Math.round(Rr/7))),M.ch(M.T(x,0,z),M.Ry(r()*6))])}
  const[x,z]=at(.6,150);S.draws.push([up(islandMesh(15,2.6,Math.floor(r()*1e6),5)),M.T(x,0,z)]);
  const[x2,z2]=at(-1.6,190);S.draws.push([up(rockMesh(9,14,Math.floor(r()*1e6))),M.T(x2,0,z2)])}
 if(k==="ice"){S.bergs=[];for(let i=0;i<11;i++){const a=r()*6.283,dist=120+r()*480,Rr=8+r()*34,Ht=Rr*(.5+r()*.7),[x,z]=at(a,dist);S.bergs.push({x,z,R:Rr,H:Ht});S.draws.push([up(bergMesh(Rr,Ht,Math.floor(r()*1e6))),M.ch(M.T(x,0,z),M.Ry(r()*6))])}
  const fl=[];for(let i=0;i<4;i++)fl.push(up(floeMesh(Math.floor(r()*1e6))));
  S.floes=[];for(let i=0;i<34;i++){const a=r()*6.283,dist=62+r()*130;S.floes.push({x:Math.cos(a)*dist,z:Math.sin(a)*dist,y:r()*6,s:.6+r()*1.1,b:fl[i%4]})}}
 if(k==="volcano"){const ang=Math.atan2(AR.gl[0],-AR.gl[2]),[x,z]=at(ang,470);ARP.x=x;ARP.z=z;S.draws.push([up(volcanoMesh(Math.floor(r()*1e6))),M.T(x,0,z)]);
  const[x2,z2]=at(ang+.55,380);S.draws.push([up(rockMesh(30,42,Math.floor(r()*1e6))),M.T(x2,0,z2)]);const[x3,z3]=at(ang-.7,330);S.draws.push([up(islandMesh(45,22,Math.floor(r()*1e6),0,1)),M.T(x3,0,z3)]);
  S.erupt=3;S.glow=0}
 if(k==="fleet"){S.fleet=[];const lv=[0,2,1,7,3,9,0,6];for(let i=0;i<8;i++){const a=-2.6+i*.72+(r()-.5)*.3,dist=150+r()*230,[x,z]=at(a,dist),lvl=lv[i],v={alive:[1,1,1,1,1,1],built:0};
   for(let j=0;j<6;j++)if(v.alive[j]&&WS.FALL[j]<=lvl)killSec(v,j);const sails=[];for(let j=0;j<6;j++)if(v.alive[j])sails[j]=up(WS.sails(j,lvl,9+i*7+j));
   S.fleet.push({x,z,yaw:a+(r()<.5?0:Math.PI)+(r()-.5)*.5,band:i%2,lvl,alive:v.alive,sails,line:up(WS.lines(lvl,v.alive,9+i)),sc:1.25+r()*.25,sink:lvl>=9?3.2:lvl*.08,pitch:lvl>=9?-13:0,heel:lvl>=9?18:(r()-.5)*4,next:r()*4,bob:r()*6})}}
 if(k==="glow"){for(let i=0;i<7;i++){const a=r()*6.283,[x,z]=at(a,170+r()*260);S.draws.push([up(rockMesh(6+r()*10,14+r()*26,Math.floor(r()*1e6))),M.ch(M.T(x,0,z),M.Ry(r()*6.283))])}S.chime=4}
 return S}
// irregular island: sand rim, jungle slopes, rocky crown; optional palms on the shore
function islandMesh(Rr,Ht,seed,palms,bare){const r=rng(seed),m=new W3.Mesh(),NA=30,us=[1.14,1,.94,.84,.7,.55,.4,.26,.12,0],ph=[r()*9,r()*9,r()*9,r()*9];
 const rad=a=>Rr*(1+.2*Math.sin(a*2+ph[0])+.12*Math.sin(a*3+ph[1])+.07*Math.sin(a*5+ph[2]));
 const hgt=(a,u)=>u>1?-1.6*(u-1)/.14:u>.94?.5*(1-u)/.06:.5+Ht*Math.pow((.94-u)/.94,1.25)*(.78+.3*Math.sin(a*3+ph[3])+.12*Math.sin(a*7+u*9));
 const G=us.map(u=>Array.from({length:NA},(_,i)=>{const a=i/NA*6.283,j=1+(r()-.5)*.06*(u<1?1:0);return[Math.cos(a)*rad(a)*u*j,hgt(a,u),Math.sin(a)*rad(a)*u*j]}));
 const col=(y,s)=>bare?(y<1?[.12,.09,.08]:[.16,.12,.1]):y<1.3?[.84,.74,.52]:s>.75?[.4,.36,.3]:y>Ht*.75?[.25,.33,.17]:[.2,.34,.13];
 for(let j=0;j<us.length-1;j++)for(let i=0;i<NA;i++){const a=G[j][i],b=G[j][(i+1)%NA],c=G[j+1][(i+1)%NA],d=G[j+1][i],ym=(a[1]+b[1]+c[1]+d[1])/4,sl=Math.abs(c[1]-a[1])/(Math.hypot(c[0]-a[0],c[2]-a[2])+.01),cc=V.sc(col(ym,sl),.9+.2*r());
  m.tri(a,c,b,cc);m.tri(a,d,c,cc)}
 for(let k=0;k<palms;k++){const i=Math.floor(r()*NA),u=.82+r()*.08,a=i/NA*6.283,base=[Math.cos(a)*rad(a)*u,hgt(a,u)-.2,Math.sin(a)*rad(a)*u];palm(m,base,7+r()*5,a+Math.PI+(r()-.5),r)}
 return m}
function palm(m,b,h,lean,r){let p=b,dir=[Math.cos(lean)*.35,1,Math.sin(lean)*.35];const tr=[.42,.32,.2];
 for(let s=0;s<5;s++){const q=V.add(p,V.sc(V.nz(dir),h/5));m.cyl(p,q,.32-s*.035,.3-s*.035,5,V.sc(tr,.9+(s%2)*.15));p=q;dir=V.add(dir,[Math.cos(lean)*.12,0,Math.sin(lean)*.12])}
 for(let f=0;f<8;f++){const a=f/8*6.283+r(),L=3.6+r()*1.6,dx=Math.cos(a),dz=Math.sin(a),mid=V.add(p,[dx*L*.5,.7,dz*L*.5]),tip=V.add(p,[dx*L,-1.2-r(),dz*L]),sd=[-dz*.55,0,dx*.55],c=[.16+r()*.06,.32+r()*.06,.11];
  m.tri(p,V.add(mid,sd),mid,c);m.tri(mid,V.add(mid,sd),tip,c);m.tri(p,mid,V.sub(mid,sd),V.sc(c,.85));m.tri(mid,tip,V.sub(mid,sd),V.sc(c,.85))}}
function rockMesh(Rr,Ht,seed){const r=rng(seed),m=new W3.Mesh(),NA=9,us=[1.2,1,.75,.45,0],L=us.map((u,j)=>Array.from({length:NA},(_,i)=>{const a=i/NA*6.283+(r()-.5)*.3,rr=Rr*u*(.75+r()*.5);return[Math.cos(a)*rr,j===0?-2:Ht*(1-u*u)*(.8+r()*.4)+(j===1?.5:0),Math.sin(a)*rr]}));
 for(let j=0;j<us.length-1;j++)for(let i=0;i<NA;i++){const c=V.sc([.16,.14,.13],.8+.4*r());m.tri(L[j][i],L[j+1][(i+1)%NA],L[j][(i+1)%NA],c);m.tri(L[j][i],L[j+1][i],L[j+1][(i+1)%NA],c)}return m}
// faceted iceberg: steep sides, a broken top, bluish below
function bergMesh(Rr,Ht,seed){const r=rng(seed),m=new W3.Mesh(),NA=8+Math.floor(r()*4),prof=[[1.18,-4],[1,Ht*.12],[.96,Ht*(.45+r()*.3)],[.8,Ht*(.8+r()*.2)],[.45,Ht*(.9+r()*.25)],[0,Ht*(.85+r()*.4)]];
 const L=prof.map(([u,y])=>Array.from({length:NA},(_,i)=>{const a=i/NA*6.283+(r()-.5)*.35,rr=Rr*u*(.7+r()*.55);return[Math.cos(a)*rr,y*(.85+r()*.3),Math.sin(a)*rr]}));
 for(let j=0;j<prof.length-1;j++)for(let i=0;i<NA;i++){const up=j>=2,c=V.sc(up?[.86,.9,.96]:[.55,.7,.82],.88+.16*r());m.tri(L[j][i],L[j+1][(i+1)%NA],L[j][(i+1)%NA],c);m.tri(L[j][i],L[j+1][i],L[j+1][(i+1)%NA],c)}return m}
function floeMesh(seed){const r=rng(seed),m=new W3.Mesh(),n=7,top=[],bot=[];for(let i=0;i<n;i++){const a=i/n*6.283,rr=2+r()*2.8;top.push([Math.cos(a)*rr,.35,Math.sin(a)*rr]);bot.push([Math.cos(a)*rr*1.05,-.5,Math.sin(a)*rr*1.05])}
 m.fan(top,[.88,.92,.97]);for(let i=0;i<n;i++){const j=(i+1)%n;m.quad(bot[i],bot[j],top[j],top[i],[.6,.74,.84])}return m}
// volcano: ash-dark cone, glowing crater rim and lava runs (emissive, bright enough to burn through the haze)
function volcanoMesh(seed){const r=rng(seed),m=new W3.Mesh(),NA=36,prof=[[330,-6],[300,4],[240,30],[170,80],[105,140],[62,178],[48,184],[36,176],[24,168]];
 const L=prof.map(([rr,y],j)=>Array.from({length:NA},(_,i)=>{const a=i/NA*6.283,k=1+(r()-.5)*(j>6?.08:.16);return[Math.cos(a)*rr*k,y+(j>0&&j<6?(r()-.5)*10:0),Math.sin(a)*rr*k]}));
 for(let j=0;j<prof.length-1;j++)for(let i=0;i<NA;i++){const c=j>=6?[3.2,1.1,.25]:V.sc(j>3?[.13,.1,.09]:[.1,.075,.065],.8+.4*r());m.tri(L[j][i],L[j+1][(i+1)%NA],L[j][(i+1)%NA],c,j>=6?2:0);m.tri(L[j][i],L[j+1][i],L[j+1][(i+1)%NA],c,j>=6?2:0)}
 for(let s=0;s<6;s++){let i=Math.floor(r()*NA);const w=.5+r()*.4;for(let j=5;j>1-(s%2);j--){const a=L[j][i],b=L[j-1][(i+(r()<.5?0:1))%NA],n=V.nz([a[0],60,a[2]]),o1=V.add(a,V.sc(n,1.5)),o2=V.add(b,V.sc(n,1.5)),sd=V.sc(V.nz(V.cr(V.sub(o2,o1),n)),6*w),hot=V.sc([3,.95,.2],1-(5-j)*.13);
   m.tri(V.sub(o1,sd),V.add(o2,sd),V.add(o1,sd),hot,2);m.tri(V.sub(o1,sd),V.sub(o2,sd),V.add(o2,sd),hot,2);i=(i+(r()<.5?0:1))%NA}}
 return m}
function sceneDraw(){if(!ARX)return;for(const[b,m]of ARX.draws)RD.draw(b,m);
 if(ARX.floes)for(const f of ARX.floes)RD.draw(f.b,M.ch(M.T(f.x,waveH(f.x,f.z,time)*.8,f.z),M.Ry(f.y),M.S(f.s,f.s,f.s)));
 if(ARX.fleet)for(const s of ARX.fleet){const m=fleetM(s);RD.draw(BUF.hull[s.band],m);for(let i=0;i<6;i++){if(!s.alive[i])continue;RD.draw(BUF.spar[i],m);if(s.sails[i])RD.draw(s.sails[i],m)}RD.draw(s.line,m,null,1e4,0,true);if(s.alive[3])RD.draw(BUF.flag[s.band],m)}}
function fleetM(s){const h=waveH(s.x,s.z,time)*.6;return M.ch(M.T(s.x,h-s.sink,s.z),M.Ry(s.yaw),M.Rz((s.heel+Math.sin(time*.7+s.bob)*1.2)*R),M.Rx((s.pitch+Math.sin(time*.5+s.bob)*.6)*R),M.S(s.sc,s.sc,s.sc),M.T(0,-I.WL,0))}
// per-frame arena life: distant gunfire, burning wrecks, the eruption, whirlpool spray, drifting fog, gulls and bells
function sceneUpdate(dt){sigUpdate(dt);
 if(AR.bolt){nextBolt-=dt;if(nextBolt<=0){nextBolt=AR.bolt*(.5+Math.random());boltNow()}}
 lflash=Math.max(0,lflash-dt*2.2);
 for(let i=AP.length;i--;){const p=AP[i];if(p.sw){const dx=p.p[0]-SEA.vx[0],dz=p.p[2]-SEA.vx[1],rr=Math.hypot(dx,dz)+.01,sp=rr*2.6/(1+rr*.36),inw=.8+9/(rr+3);p.v[0]=-dz/rr*sp-dx/rr*inw;p.v[2]=dx/rr*sp-dz/rr*inw;if(p.k==="foam"||p.k==="wood")p.p[1]=waveH(p.p[0],p.p[2],time)+.05;if(rr<2.2)p.life=0}
  p.v[1]-=p.g*dt;for(let k=0;k<3;k++)p.p[k]+=p.v[k]*dt;p.sz+=p.grow*dt;p.life-=dt;if(p.life<=0)AP.splice(i,1)}
 const S=ARX;if(!S)return;
 if(S.fleet)for(const s of S.fleet){const hd=[-Math.sin(s.yaw),-Math.cos(s.yaw)],sp=s.lvl>=9?.15:1.1;s.x+=hd[0]*sp*dt;s.z+=hd[1]*sp*dt;
  if(s.lvl>=6&&Math.random()<dt*7){const m=fleetM(s),fp=WS.FIRES[Math.floor(Math.random()*4)],q=M.ap(m,[fp[0]+(Math.random()-.5),fp[1]+1,fp[2]]);AP.push({p:q,v:[(Math.random()-.5)*.6,3+Math.random()*2,(Math.random()-.5)*.6],life:1.2,max:1.2,sz:2.4,grow:-.6,g:0,k:"fire"});
   if(Math.random()<.35)AP.push({p:V.add(q,[0,3,0]),v:[.6,2.2,0],life:16,max:16,sz:4,grow:2.2,g:-.02,k:"smoke",sd:Math.random(),c:[.09,.075,.065]})}
  if(s.lvl<9){s.next-=dt;if(s.next<=0){s.next=2+Math.random()*5;const m=fleetM(s),side=Math.random()<.5?-1:1,n=3+Math.floor(Math.random()*5);
   for(let k=0;k<n;k++){const z=WS.PORTS[k%WS.PORTS.length],q=M.ap(m,[side*(HX(z,I.PY)+.6),I.PY,z]),d=M.dir(m,[side,0,0]);AP.push({p:q,v:[0,0,0],life:.14+k*.06,max:.14+k*.06,sz:5,grow:0,g:0,k:"flash",dl:k*.06});
    AP.push({p:V.add(q,V.sc(d,2)),v:V.add(V.sc(d,3),[0,.4,0]),life:9,max:9,sz:2.5,grow:1.6,g:-.03,k:"smoke",sd:Math.random(),c:[.42,.4,.38],dl:k*.06})}
   const e=CAM?CAM.eye:[0,0,0],dd=Math.hypot(s.x-e[0],s.z-e[2]);boom(.05+14/dd,dd/343);
   const tg=S.fleet[Math.floor(Math.random()*S.fleet.length)];if(tg!==s)for(let k=0;k<3;k++){const p=[tg.x+(Math.random()-.5)*40,0,tg.z+(Math.random()-.5)*40];for(let j=0;j<10;j++)AP.push({p:[...p],v:[(Math.random()-.5)*3,6+Math.random()*8,(Math.random()-.5)*3],life:1.6,max:1.6,sz:.9,grow:.6,g:9,k:"spray",dl:.6+k*.15})}}}}
 if(AR.scen==="volcano"){S.erupt-=dt;S.glow=Math.max(0,S.glow-dt*.4);const top=[ARP.x,182,ARP.z];
  if(Math.random()<dt*1.4)AP.push({p:V.add(top,[(Math.random()-.5)*20,0,(Math.random()-.5)*20]),v:[2+Math.random()*2,9+Math.random()*5,(Math.random()-.5)*2],life:28,max:28,sz:30,grow:5,g:-.05,k:"smoke",sd:Math.random(),c:[.12,.07,.06],hot:1});
  if(S.erupt<=0){S.erupt=7+Math.random()*9;S.glow=1;noise(3.2,.3,90,.9);tone(38,2.6,"sawtooth",.05,.6,.9);
   for(let i=0;i<46;i++){const a=Math.random()*6.283,sp=12+Math.random()*26;AP.push({p:[...top],v:[Math.cos(a)*sp*.5,24+Math.random()*30,Math.sin(a)*sp*.5],life:4+Math.random()*2,max:6,sz:3+Math.random()*3,grow:0,g:9.8,k:"bomb"})}
   for(let i=0;i<8;i++)AP.push({p:V.add(top,[(Math.random()-.5)*30,Math.random()*20,(Math.random()-.5)*30]),v:[(Math.random()-.5)*6,14+Math.random()*8,(Math.random()-.5)*6],life:24,max:24,sz:40,grow:6,g:-.02,k:"smoke",sd:Math.random(),c:[.1,.06,.05],hot:1})}}
 if(AR.scen==="whirl"){const n=Math.floor(dt*[150,105,64][QL]+Math.random());for(let i=0;i<n;i++){const a=Math.random()*6.283,rr=5+Math.random()*30,p=[Math.cos(a)*rr,0,Math.sin(a)*rr];
   AP.push({p,v:[0,0,0],life:6,max:6,sz:1.1+Math.random()*1.8,grow:.6,g:0,k:"foam",sw:1,sd:Math.random()});if(Math.random()<.55){const a2=Math.random()*6.283,r2=1+Math.random()*5,q=[Math.cos(a2)*r2,0,Math.sin(a2)*r2];q[1]=waveH(q[0],q[2],time);AP.push({p:q,v:[0,3+Math.random()*3,0],life:5,max:5,sz:2,grow:2.2,g:-.1,k:"mist",sw:1,sd:Math.random()})}
   if(Math.random()<.5){const a3=Math.random()*6.283,r3=6+Math.random()*8,q=[Math.cos(a3)*r3,0,Math.sin(a3)*r3];q[1]=waveH(q[0],q[2],time)+.3;AP.push({p:q,v:[0,0,0],life:2.2,max:2.2,sz:1.2+Math.random(),grow:1.8,g:0,k:"mist",sw:1,sd:Math.random()})}
   if(rr<16&&Math.random()<.5)AP.push({p:[p[0],waveH(p[0],p[2],time)+.6,p[2]],v:[0,.4,0],life:3.5,max:3.5,sz:2.2,grow:1.4,g:-.05,k:"mist",sw:1,sd:Math.random()})}}
 if(AR.scen==="glow"){if(AP.length<36&&Math.random()<dt*8){const a=Math.random()*6.283,rr=10+Math.random()*90,x=OC[0]+Math.cos(a)*rr,z=OC[1]+Math.sin(a)*rr;AP.push({p:[x,0,z],v:[(Math.random()-.5)*.3,0,(Math.random()-.5)*.3],life:6+Math.random()*5,max:11,sz:.12+Math.random()*.16,grow:0,g:0,k:"mote",sd:Math.random(),ph:Math.random()*6})}
  S.chime-=dt;if(S.chime<=0){S.chime=9+Math.random()*8;const f=[660,784,880,990][Math.floor(Math.random()*4)];tone(f,2.2,"sine",.012,1,0);tone(f*1.5,1.6,"sine",.006,1,.35)}}
 if(AR.scen==="islands"&&Math.random()<dt*.12){const f=1100+Math.random()*500;for(let k=0;k<2+Math.floor(Math.random()*2);k++)tone(f,.22,"sine",.012,.7,k*.26)}
 if(AR.scen==="ice"&&Math.random()<dt*.07){noise(1.4,.05,260);tone(64,1.2,"sawtooth",.012,1.5)}}
function sceneParticles(pq){sigParticles(pq);for(const p of AP){if(p.dl&&p.max-p.life<p.dl)continue;const a=c01(p.life/p.max),in_=c01((p.max-p.life)*2);switch(p.k){
  case"fire":pq(p.p,p.sz*1.15,0,lerp3([.5,.3,.25],[1,1,1],Math.min(1,a*1.4)),4.47+(p.max*37%1)*.4,-(.3+.6*a));break;
  case"flash":pq(p.p,p.sz*(.6+.4*a),0,[1,.7,.35],1,-.95*a);break;
  case"bomb":pq(p.p,p.sz,0,[1,.45,.12],1,-.9*Math.min(1,a*2));break;
  case"smoke":{let c=p.c;if(p.hot){const v=ARX?ARX.glow||0:0;c=lerp3([.5,.16,.05],c,c01((p.max-p.life)/6-v*.3))}pq(p.p,p.sz,0,c,5+p.sd*.9,a*in_*.6);break}
  case"spray":pq(p.p,p.sz,0,[.6,.62,.6],2,.6*a);break;
  case"foam":{const y=waveH(p.p[0],p.p[2],time)+.08,b=.3+.25*a,gw=AR.w.glow;gw?pq([p.p[0],y,p.p[2]],p.sz,1,gw,3+p.sd*.9,-.5*a*in_):pq([p.p[0],y,p.p[2]],p.sz,1,[b*.9,b,b*.95],3+p.sd*.9,.45*a*in_);break}
  case"ice":pq(p.p,p.sz,0,[.6,.72,.82],3.5,Math.min(1,a*3));break;
  case"mist":pq(p.p,p.sz,0,[.34,.44,.41],3+p.sd*.9,.26*a*in_);break;
  case"mote":{const g=AR.w.glow||[.1,.6,.5],fk=.55+.45*Math.sin(time*2.3+p.ph),y=waveH(p.p[0],p.p[2],time)+.15+p.sd*.4;pq([p.p[0],y,p.p[2]],p.sz,0,g,1,-Math.min(1,a*2)*in_*fk*.8);break}}}}
// the volcano's glow on the sky, behind everything
function skyGlow(cam,HZ){if(AR.scen!=="volcano"||!ARX)return;const p=project([ARP.x,190,ARP.z]);if(!p)return;const k=.35+.5*ARX.glow+.06*Math.sin(time*3);
 const g=o.createRadialGradient(p[0],p[1],2,p[0],p[1],90);g.addColorStop(0,`rgba(255,120,40,${k*.55})`);g.addColorStop(1,"rgba(0,0,0,0)");o.fillStyle=g;o.fillRect(p[0]-90,p[1]-90,180,180)}
// ---- signature moments: every sea has one rare set piece, purely visual (each player's screen rolls its own)
let SIG={next:9};
function sigReset(){SIG={next:7+Math.random()*5,birds:null,star:null,strike:null,rocks:[],deep:null}}
const sigC=()=>[OC[0]+(Math.random()-.5)*30,OC[1]+(Math.random()-.5)*30];
// a spot on the sea in front of the camera: D ahead, up to w either side
function sigView(D,w){const E=CAM?CAM.eye:[0,20,60],T=CAM?CAM.tgt:[0,0,0],f=V.nz([T[0]-E[0],0,T[2]-E[2]]),x=(Math.random()-.5)*2*w;return[E[0]+f[0]*D-f[2]*x,E[2]+f[2]*D+f[0]*x,f]}
function sigFire(force){const n=AR.name,s=AR.scen,[cx,cz]=sigC();
 if(n==="Blood Dusk"||s==="islands"){// a flock crosses low over the ships: crows at dusk, gulls in the cove
  // a real flock in the world: gulls wheel round above the ships, crows cross the whole battle in a loose cloud
  const gull=s==="islands",ids=Object.keys(LAY),C=[OC[0],OC[1]],R0=ids.length?ids.reduce((t,id)=>t+Math.hypot(LAY[id].x-C[0],LAY[id].z-C[1]),0)/ids.length:40,B=[];
  const f=CAM?V.nz([CAM.tgt[0]-CAM.eye[0],0,CAM.tgt[2]-CAM.eye[2]]):[0,0,1],dir=Math.random()<.5?[-f[2],0,f[0]]:[f[2],0,-f[0]];
  for(let i=0;i<(gull?11:24);i++)B.push({r:R0*(.55+Math.random()*.8),a0:Math.random()*6.283,w:(.16+Math.random()*.1)*(Math.random()<.5?-1:1),h:gull?9+Math.random()*7:7+Math.random()*4,o:[(Math.random()-.5)*14,(Math.random()-.5)*4,(Math.random()-.5)*10],ph:Math.random()*6.28,f:gull?4+Math.random()*1.5:8+Math.random()*3,gl:Math.random()*9});
  const T=CAM?CAM.tgt:[C[0],0,C[1]];SIG.birds={t0:time,dur:gull?26:15,gull,B,C:gull?C:[T[0],T[2]],dir,L:gull?0:150};
  if(gull){for(let k=0;k<4;k++)tone(1200+Math.random()*500,.22,"sine",.014,.7,1.5+k*.7)}else for(let k=0;k<5;k++)nz(.16,.05,"bandpass",900,600,4,1+k*.5+Math.random()*.3)}
 else if(n==="Moonlit Calm"){const F=CAM?V.nz(V.sub(CAM.tgt,CAM.eye)):[0,0,-1];SIG.star={t0:rt,az:Math.atan2(F[0],-F[2])+(Math.random()-.5)*.6,el:.13+Math.random()*.07,daz:(Math.random()<.5?-1:1)*(.22+Math.random()*.08),del:-.07-Math.random()*.03};tone(1568,2.4,"sine",.008,1,.1);tone(2093,1.8,"sine",.005,1,.4)}
 else if(n==="Thunderstorm"){// a bolt strikes the sea beside the ships
  const[vx,vz]=sigView(70+Math.random()*50,30),p=[vx,0,vz];p[1]=waveH(p[0],p[2],time);const pts=[];let x=p[0]+(Math.random()-.5)*30,z=p[2]+(Math.random()-.5)*30;
  for(let y=230;y>0;y-=9+Math.random()*9){pts.push([x,y,z]);const k=y/230;x+=(p[0]-x)*.12+(Math.random()-.5)*9*k;z+=(p[2]-z)*.12+(Math.random()-.5)*9*k}pts.push(p);
  SIG.strike={t0:rt,pts};lflash=1.35;noise(.3,.55,3200);noise(3.4,.4,140,.12);tone(55,2,"sawtooth",.05,.5,.1);
  AP.push({p:[p[0],p[1]+1,p[2]],v:[0,0,0],life:.5,max:.5,sz:22,grow:0,g:0,k:"flash"});
  for(let i=0;i<46;i++){const b=Math.random()*6.283,sp=Math.random()*5;AP.push({p:[p[0],p[1]+.3,p[2]],v:[Math.cos(b)*sp,9+Math.random()*16,Math.sin(b)*sp],life:1.8,max:1.8,sz:.5+Math.random()*.5,grow:0,g:9,k:"spray"})}
  for(let i=0;i<10;i++){const b=Math.random()*6.283;AP.push({p:[p[0]+Math.cos(b)*2,p[1]+1,p[2]+Math.sin(b)*2],v:[Math.cos(b)*2,2+Math.random()*3,Math.sin(b)*2],life:4,max:4,sz:2.4,grow:1.6,g:-.1,k:"mist",sd:Math.random()})}
  for(let i=0;i<40;i++){const b=i/40*6.283;AP.push({p:[p[0]+Math.cos(b)*2,0,p[2]+Math.sin(b)*2],v:[Math.cos(b)*9,0,Math.sin(b)*9],life:2.4,max:2.4,sz:1.6,grow:.8,g:0,k:"foam",sd:Math.random(),drag:1})}}
 else if(s==="volcano"&&ARX){// the eruption lobs burning rocks all the way out to the ships
  ARX.erupt=.01;for(let i=0;i<3+Math.floor(Math.random()*3);i++){const[tx,tz]=sigView(45+Math.random()*60,40),tg=[tx,0,tz],s0=[ARP.x,186,ARP.z],T=3.4+Math.random()*1.1,g=9.8;
   SIG.rocks.push({p:s0,v:[(tg[0]-s0[0])/T,(0-s0[1])/T+.5*g*T,(tg[2]-s0[2])/T],g,dl:.2+i*.3+Math.random()*.3,sz:2.4+Math.random()*1.4,tr:[]})}}
 else if(s==="ice"&&ARX&&ARX.bergs){// the nearest berg calves: a slab shears off into the sea
  let B=ARX.bergs[0],bd=1e9;for(const b of ARX.bergs){const d=Math.hypot(b.x-OC[0],b.z-OC[1]);if(d<bd){bd=d;B=b}}
  const ux=(OC[0]-B.x)/bd,uz=(OC[1]-B.z)/bd,e=[B.x+ux*B.R*.85,0,B.z+uz*B.R*.85];ARX.calve={t0:time,e,u:[ux,uz],B,done:0};
  nz(.5,.3,"highpass",1800,900,.7);noise(4,.35,90,.2);tone(48,3,"sawtooth",.05,.6,.2);
  for(let i=0;i<26;i++)AP.push({p:[e[0]+(Math.random()-.5)*B.R*.7,B.H*(.45+Math.random()*.5),e[2]+(Math.random()-.5)*B.R*.7],v:[ux*(2+Math.random()*4),Math.random()*2,uz*(2+Math.random()*4)],life:2.4+Math.random()*.8,max:3.2,sz:2.5+Math.random()*4,grow:0,g:9.8,k:"ice",dl:Math.random()*.5})}
 else if(s==="fleet"&&ARX&&ARX.fleet){// a distant ship's magazine goes up
  const E=CAM?CAM.eye:[0,0,0],[,,fw]=sigView(1,0),vis=s=>{const dx=s.x-E[0],dz=s.z-E[2];return(dx*fw[0]+dz*fw[2])/Math.hypot(dx,dz)},L=ARX.fleet.filter(f=>f.lvl<9).sort((a,b)=>vis(b)-vis(a));if(!L.length)return;const f=L[0],q=M.ap(fleetM(f),[0,5,0]);f.lvl=9;
  const e=CAM?CAM.eye:[0,0,0],dd=Math.hypot(f.x-e[0],f.z-e[2]);boom(.4+30/dd,dd/343);boom(.25+20/dd,dd/343+.25);
  AP.push({p:q,v:[0,0,0],life:.9,max:.9,sz:130,grow:0,g:0,k:"flash"});flash=Math.max(flash,.35);
  for(let i=0;i<60;i++){const b=Math.random()*6.283,sp=5+Math.random()*16;AP.push({p:[...q],v:[Math.cos(b)*sp,5+Math.random()*20,Math.sin(b)*sp],life:1.2+Math.random()*1.6,max:2.8,sz:11+Math.random()*12,grow:5,g:1,k:"fire"})}
  for(let i=0;i<14;i++)AP.push({p:[q[0]+(Math.random()-.5)*8,q[1]+4,q[2]+(Math.random()-.5)*8],v:[(Math.random()-.5)*3,7+Math.random()*7,(Math.random()-.5)*3],life:1.6,max:1.6,dl:.5+Math.random()*.5,sz:14+Math.random()*8,grow:4,g:.4,k:"fire"});
  for(let i=0;i<30;i++){const b=Math.random()*6.283,sp=8+Math.random()*20;AP.push({p:[...q],v:[Math.cos(b)*sp,12+Math.random()*26,Math.sin(b)*sp],life:3+Math.random()*2,max:5,sz:.9+Math.random(),grow:0,g:9.8,k:"bomb"})}
  for(let i=0;i<12;i++)AP.push({p:V.add(q,[(Math.random()-.5)*10,4+Math.random()*10,(Math.random()-.5)*10]),v:[1+Math.random(),5+Math.random()*4,(Math.random()-.5)],life:30,max:30,sz:14,grow:3.4,g:-.03,k:"smoke",sd:Math.random(),c:[.08,.065,.055]})}
 else if(s==="glow"){// something vast glides under the ships, lighting the water as it passes
  const[vx,vz,f]=sigView(48+Math.random()*20,0),sd=Math.random()<.5?-1:1,dx=-f[2]*sd,dz=f[0]*sd;SIG.deep={t0:time,dur:16,p0:[vx-dx*85,vz-dz*85],d:[dx,dz],sp:10.5};tone(55,6,"sine",.05,.8);tone(82,5,"sine",.02,.9,1.5)}}
function sigUpdate(dt){if(!SIG.rocks)sigReset();SIG.next-=dt;if(SIG.next<=0){SIG.next=34+Math.random()*26;sigFire()}
 if(SIG.birds&&time-SIG.birds.t0>SIG.birds.dur)SIG.birds=null;if(SIG.star&&!SIG.hold&&rt-SIG.star.t0>1.6)SIG.star=null;if(SIG.strike&&!SIG.hold&&rt-SIG.strike.t0>.55)SIG.strike=null;
 for(let i=SIG.rocks.length;i--;){const r=SIG.rocks[i];if(r.dl>0){r.dl-=dt;continue}r.v[1]-=r.g*dt;for(let k=0;k<3;k++)r.p[k]+=r.v[k]*dt;r.tr.unshift([...r.p]);if(r.tr.length>10)r.tr.pop();
  if(Math.random()<dt*30)AP.push({p:[...r.p],v:[(Math.random()-.5),1,(Math.random()-.5)],life:3,max:3,sz:2,grow:2.2,g:-.1,k:"smoke",sd:Math.random(),c:[.14,.09,.07],hot:1});
  const wy=waveH(r.p[0],r.p[2],time);if(r.p[1]<=wy){SIG.rocks.splice(i,1);const p=[r.p[0],wy,r.p[2]];const e=CAM?CAM.eye:[0,0,0],dd=Math.hypot(p[0]-e[0],p[2]-e[2]);
   nz(1.8,Math.min(.3,.05+8/dd),"highpass",4200,1400,.6,dd/343);noise(.6,Math.min(.35,.06+10/dd),300,dd/343);
   AP.push({p:[p[0],p[1]+1,p[2]],v:[0,0,0],life:.35,max:.35,sz:9,grow:0,g:0,k:"flash"});
   for(let k=0;k<30;k++){const b=Math.random()*6.283,sp=Math.random()*4;AP.push({p:[...p],v:[Math.cos(b)*sp,8+Math.random()*13,Math.sin(b)*sp],life:1.6,max:1.6,sz:.5+Math.random()*.5,grow:0,g:9,k:"spray"})}
   for(let k=0;k<16;k++)AP.push({p:[p[0]+(Math.random()-.5)*3,p[1]+.5,p[2]+(Math.random()-.5)*3],v:[(Math.random()-.5)*1.5,3+Math.random()*4,(Math.random()-.5)*1.5],life:6,max:6,sz:2.4,grow:2.4,g:-.12,k:"mist",sd:Math.random()})}}
 const C=ARX&&ARX.calve;if(C&&!C.done&&time-C.t0>1.5){C.done=1;const e=C.e,R=C.B.R;
  for(let k=0;k<70;k++){const b=Math.random()*6.283,sp=Math.random()*7;AP.push({p:[e[0]+(Math.random()-.5)*R*.6,0,e[2]+(Math.random()-.5)*R*.6],v:[Math.cos(b)*sp+C.u[0]*4,12+Math.random()*22,Math.sin(b)*sp+C.u[1]*4],life:2.6,max:2.6,sz:.8+Math.random()*1.1,grow:0,g:9,k:"spray"})}
  for(let k=0;k<20;k++)AP.push({p:[e[0]+(Math.random()-.5)*R,2,e[2]+(Math.random()-.5)*R],v:[C.u[0]*3,2+Math.random()*3,C.u[1]*3],life:9,max:9,sz:7,grow:3,g:-.05,k:"mist",sd:Math.random()});
  for(let k=0;k<60;k++){const b=k/60*6.283;AP.push({p:[e[0]+Math.cos(b)*R*.5,0,e[2]+Math.sin(b)*R*.5],v:[Math.cos(b)*14,0,Math.sin(b)*14],life:4.5,max:4.5,sz:3,grow:1,g:0,k:"foam",sd:Math.random(),drag:.4})}}
 const D=SIG.deep;if(D){const a=time-D.t0;if(a>D.dur)SIG.deep=null;else if(Math.random()<dt*26){const c=[D.p0[0]+D.d[0]*D.sp*a,D.p0[1]+D.d[1]*D.sp*a],b=Math.random()*6.283,r=8+Math.random()*16;
   AP.push({p:[c[0]+Math.cos(b)*r,0,c[1]+Math.sin(b)*r],v:[(Math.random()-.5)*.4,0,(Math.random()-.5)*.4],life:4+Math.random()*3,max:7,sz:.16+Math.random()*.2,grow:0,g:0,k:"mote",sd:Math.random(),ph:Math.random()*6})}}}
// the creature's shadow and the ice slab are drawn as scene particles
// each bird is a few points in the world: a body and two wings that flap (gulls glide between beats), lit by the scene's fog and hidden behind sails
function sigBirds(pq){const Bd=SIG.birds;if(!Bd)return;const a=time-Bd.t0,fa=c01(a/1.2)*c01((Bd.dur-a)/1.2);if(fa<=0)return;const col=Bd.gull?[.86,.85,.8]:[.05,.04,.045],tip=Bd.gull?[.18,.18,.2]:col,W=Bd.gull?1.9:1.7;
 for(const b of Bd.B){let p,h;if(Bd.gull){const an=b.a0+b.w*a,r=b.r+Math.sin(a*.3+b.ph)*5;p=[Bd.C[0]+Math.cos(an)*r,b.h+Math.sin(a*.5+b.ph)*1.5,Bd.C[1]+Math.sin(an)*r];h=V.nz([-Math.sin(an)*Math.sign(b.w),0,Math.cos(an)*Math.sign(b.w)])}
  else{const d=Bd.dir,x=-Bd.L/2+a*(Bd.L/Bd.dur);p=[Bd.C[0]+d[0]*x+b.o[0]*d[2]+b.o[2]*d[0]+Math.sin(a*.8+b.ph)*1.5,b.h+b.o[1]+Math.sin(a*1.4+b.ph)*.8,Bd.C[1]+d[2]*x-b.o[0]*d[0]+b.o[2]*d[2]];h=d}
  const rt_=[-h[2],0,h[0]],gli=Bd.gull&&Math.sin(a*.7+b.gl)>.1,an=gli?.12+Math.sin(a*2+b.ph)*.04:Math.sin(a*b.f+b.ph)*.75,ca=Math.cos(an),sa=Math.sin(an),bank=Bd.gull?Math.sign(b.w)*.25:0;
  pq(p,W*.09,0,col,0,fa);pq(V.add(p,V.sc(h,W*.2)),W*.06,0,col,0,fa);pq(V.add(p,V.sc(h,-W*.18)),W*.055,0,col,0,fa);
  for(const sd of[-1,1])for(let j=1;j<=6;j++){const t=j/6,ext=t*W*.5,y=ext*(sa+bank*sd)-t*t*W*.06;pq([p[0]+rt_[0]*sd*ext*ca,p[1]+y,p[2]+rt_[2]*sd*ext*ca],W*(.07-t*.02),0,j>=5?tip:col,0,fa)}}}
function sigParticles(pq){sigBirds(pq);const St=SIG.star;if(St&&CAM){const a=SIG.hold?.55:(rt-St.t0)/1.6,f=Math.sin(Math.PI*c01(a)),E=CAM.eye,dirAt=k=>{const az=St.az+St.daz*k,el=St.el+St.del*k;return[Math.sin(az)*Math.cos(el),Math.sin(el),-Math.cos(az)*Math.cos(el)]};
  for(let j=0;j<16;j++){const k=Math.max(0,a-j*.018),d=dirAt(k),q=[E[0]+d[0]*900,E[1]+d[1]*900,E[2]+d[2]*900];PL.push([q[0],q[1],q[2],j?3:5,0,1,.98,.9,1,-f*(1-j/16)*(j?.85:1),810000])}}const D=SIG.deep;if(D){const a=time-D.t0,f=c01(a/3)*c01((D.dur-a)/3),c=[D.p0[0]+D.d[0]*D.sp*a,D.p0[1]+D.d[1]*D.sp*a];
  const g=AR.w.glow||[.1,.6,.5],pu=.75+.25*Math.sin(time*1.7);
  for(let k=-4;k<=4;k++){const w=1-Math.abs(k)/5.5,q=[c[0]+D.d[0]*k*5.5,0,c[1]+D.d[1]*k*5.5];q[1]=waveH(q[0],q[2],time)+.05;pq(q,14*w+6,1,g,3+k*.1,-.42*f*w*pu);pq(q,6*w+2.5,1,[0,.01,.015],3.2+k*.1,.6*f*w)}
  for(const s of [-1,1]){const q=[c[0]-D.d[1]*s*12+D.d[0]*4,0,c[1]+D.d[0]*s*12+D.d[1]*4];q[1]=waveH(q[0],q[2],time)+.05;pq(q,8,1,g,3.4,-.16*f*pu)}
  const tl=[c[0]-D.d[0]*30,0,c[1]-D.d[1]*30];tl[1]=waveH(tl[0],tl[2],time)+.1;pq(tl,12,1,g,3,-.14*f)}
 const C=ARX&&ARX.calve;if(C&&time-C.t0<2.2){const a=time-C.t0,k=c01((a-.5)/1.1),B=C.B,h=B.H*.8*(1-k*k),q=[C.e[0]+C.u[0]*k*k*6,h*.5,C.e[2]+C.u[1]*k*k*6];
  for(let j=0;j<4;j++)pq([q[0]+C.u[1]*(j-1.5)*B.R*.18,q[1]+j%2*B.H*.12,q[2]-C.u[0]*(j-1.5)*B.R*.18],B.R*.32,0,[.62,.74,.84],3.5,.95)}
 for(const r of SIG.rocks)if(r.dl<=0){pq(r.p,r.sz,0,[1,.62,.25],1,-1);pq(r.p,r.sz*3.2,0,[1,.35,.08],1,-.4);r.tr.forEach((q,k)=>pq(q,r.sz*(1-k*.08),0,[1,.4,.1],1,-.55*(1-k/10)))}}
// flock, shooting star and the strike bolt are drawn flat over the frame
function sigDraw(){o.save();o.globalAlpha=1;o.globalCompositeOperation="source-over";
 const St=SIG.strike;if(St){const a=SIG.hold?.02:rt-St.t0;if(Math.sin(a*60)>-.3||a<.08){const P=St.pts.map(project);o.lineJoin="round";
   for(const [w,c] of [[5,"rgba(150,170,255,.28)"],[2,"rgba(220,230,255,.9)"],[.8,"#fff"]]){o.lineWidth=w;o.strokeStyle=c;o.beginPath();let on=0;for(const q of P){if(!q){on=0;continue}on?o.lineTo(q[0],q[1]):o.moveTo(q[0],q[1]);on=1}o.stroke()}}}o.restore()}
