// ---------------- arenas: lighting, sky, sea, weather and scenery. Looks only: nothing here touches the rules.
// kd: key light (moon/sun) direction · gl: horizon glow direction · w: sea colours · amp: swell · dg: dither channel gains
const ARENAS=[
 {name:"Blood Moon",rays:[.9,.2,.15],milky:.2,mist:.4,tag:"a vast red moon, sharks circling",sky:[[0,"#030001"],[.5,"#100204"],[.85,"#2c0606"],[1,"#4a0e08"]],stars:1.6,kd:[0,.32,-1],disc:{r:26,c:"#b8341c",g:"rgba(220,40,20,.45)",gr:130},
  key:[.32,.08,.06],hz:[.45,.1,.06],gl:[0,.25,-1],amb:[.08,.03,.03],fog:.005,fogc:[.14,.03,.03],
  w:{skyM:[.1,.015,.012],skyT:[.025,.004,.004],deep:[.016,.004,.004],glint:[1.3,.25,.15],cap:.8,rip:.9},amp:.6,
  cloud:{c:[.04,.01,.01],l:[.35,.07,.04],cov:.25,a:.5,sp:.6},rain:0,bolt:0,dg:[1.4,1.02,1],vig:"#401010",lamp:1,snd:[400,.18,0],scen:"moon"},
 {name:"World's Edge",rays:[.5,.55,.8],milky:.9,mist:.3,tag:"the sea pours off the end of the world",sky:[[0,"#000006"],[.5,"#05061a"],[.85,"#1a1840"],[1,"#3a3460"]],stars:3,kd:[.3,.42,-1],disc:{r:15,c:"#dfe4ff",g:"rgba(170,180,255,.4)",gr:150},
  key:[.24,.26,.38],hz:[.3,.3,.5],gl:[.3,.2,-1],amb:[.09,.09,.14],fog:.0021,fogc:[.11,.12,.22],
  w:{skyM:[.04,.04,.1],skyT:[.01,.01,.03],deep:[.006,.01,.024],glint:[.6,.65,.95],cap:1.2,rip:1},amp:.9,
  cloud:{c:[.03,.03,.06],l:[.3,.3,.5],cov:.2,a:.4,sp:.6},rain:0,bolt:0,dg:[1.15,1.15,1.35],vig:"#2a2a48",lamp:1,snd:[420,.2,0],scen:"edge"},
 {name:"Leviathan's Graveyard",rays:[1,.68,.42],mist:.3,tag:"giant bones on a mountain isle",sky:[[0,"#1a0f0a"],[.5,"#3e2214"],[.85,"#8a4a20"],[1,"#d88a40"]],stars:0,kd:[-.3,.34,-1],disc:{r:12,c:"#ffe0a8",g:"rgba(255,190,110,.45)",gr:80},
  key:[.82,.6,.4],hz:[.9,.55,.28],gl:[-.3,.2,-1],amb:[.22,.17,.13],fog:.0042,fogc:[.38,.25,.15],
  w:{skyM:[.26,.15,.08],skyT:[.08,.05,.03],deep:[.014,.02,.024],glint:[1.6,1.05,.6],cap:.8,rip:1},amp:.9,
  cloud:{c:[.16,.09,.06],l:[.9,.55,.28],cov:.4,a:.6,sp:.8},rain:0,bolt:0,dg:[1.16,1.08,1],vig:"#4a3020",lamp:.5,snd:[420,.16,0],scen:"bones"},
 {name:"The Maelstrom",mist:0.8,tag:"a whirlpool between the ships",sky:[[0,"#010302"],[.5,"#04100c"],[.85,"#0e221c"],[1,"#22443a"]],stars:0,kd:[-.3,.6,-.6],
  key:[.1,.15,.14],hz:[.2,.36,.3],gl:[-.2,.15,-1],amb:[.06,.09,.08],fog:.006,fogc:[.06,.11,.095],
  w:{skyM:[.02,.05,.045],skyT:[.006,.012,.012],deep:[.004,.014,.012],glint:[.4,.55,.5],cap:1.8,rip:1.5},amp:1.25,
  cloud:{c:[.02,.04,.035],l:[.16,.3,.25],cov:.86,a:.92,sp:16},rain:210,wind:.3,bolt:7,dg:[1.15,1.38,1.29],vig:"#26362f",lamp:1,snd:[380,.34,.08],
  vortex:[0,0,24,8],spin:4.8,noIntro:1,scen:"whirl"},
 {name:"Fleet Action",rays:[1,.7,.4],tag:"a great battle all around",sky:[[0,"#231c16"],[.5,"#3e3226"],[.85,"#7a5c40"],[1,"#b08656"]],stars:0,kd:[-.25,.2,-1],disc:{r:12,c:"#f0cf98",g:"rgba(240,190,120,.35)",gr:64},
  key:[.64,.52,.37],hz:[.8,.58,.36],gl:[-.25,.15,-1],amb:[.27,.24,.21],fog:.0032,fogc:[.4,.33,.25],
  w:{skyM:[.2,.16,.12],skyT:[.09,.08,.07],deep:[.02,.028,.03],glint:[1.2,.95,.6],cap:.8,rip:1},amp:1,
  cloud:{c:[.16,.13,.11],l:[.7,.52,.34],cov:.45,a:.7,sp:1},rain:0,bolt:0,dg:[1.12,1.08,1],vig:"#5a5044",lamp:.45,snd:[420,.14,0],scen:"fleet"},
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
 {name:"Burning Port",rays:[1,.66,.4],mist:.15,tag:"a port town burns at sundown",sky:[[0,"#121834"],[.42,"#3e2c52"],[.7,"#9a4e52"],[.88,"#e8783e"],[1,"#fab060"]],stars:.2,kd:[.15,.07,-1],disc:{r:15,c:"#ffe4a8",g:"rgba(255,180,100,.5)",gr:110},
  key:[.92,.56,.3],hz:[1,.62,.34],gl:[.15,.08,-1],amb:[.24,.17,.17],fog:.003,fogc:[.45,.28,.21],
  w:{skyM:[.3,.17,.14],skyT:[.09,.06,.08],deep:[.012,.015,.022],glint:[1.9,1.12,.55],cap:.8,rip:1},amp:.8,
  cloud:{c:[.2,.12,.18],l:[1,.62,.36],cov:.42,a:.72,sp:.9},rain:0,ash:45,bolt:0,dg:[1.12,1.05,1.03],vig:"#42282a",lamp:1,snd:[420,.16,0],scen:"port"}];
// backlog: retired seas, kept here but not playable
const ARENAS_OLD=[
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
 {name:"Volcano Isle",mist:0.3,tag:"eruptions and falling ash",sky:[[0,"#030101"],[.5,"#110404"],[.84,"#360b04"],[1,"#6c1e08"]],stars:.3,kd:[-.2,.35,-1],
  key:[.13,.08,.07],hz:[.95,.32,.08],gl:[-.18,.12,-1],amb:[.1,.06,.05],fog:.0028,fogc:[.24,.075,.03],
  w:{skyM:[.08,.025,.015],skyT:[.01,.004,.003],deep:[.01,.006,.005],glint:[1.2,.55,.2],cap:.7,rip:1},amp:.9,
  cloud:{c:[.05,.025,.02],l:[.62,.2,.06],cov:.55,a:.82,sp:1.4},ash:150,rain:0,bolt:0,dg:[1.49,1.26,1.15],vig:"#5a3020",lamp:1,snd:[200,.22,0],scen:"volcano"}];
for(const a of[...ARENAS,...ARENAS_OLD]){a.kd=V.nz(a.kd);a.fogc=a.fogc||V.sc(a.hz,.42);const g=Math.hypot(a.gl[0],a.gl[2]);a.w.gd=[a.gl[0]/g,a.gl[2]/g]}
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
 if(ECL>0){o.fillStyle=`rgba(0,0,0,${(.78*ECL).toFixed(3)})`;o.fillRect(0,0,LW,LH)}
 if(AR.disc){const mp=project(V.add(cam.eye,V.sc(AR.kd,900)));if(mp){const d=AR.disc;
   // a wide faint halo, the glow, then the disc
   g=o.createRadialGradient(mp[0],mp[1],d.r,mp[0],mp[1],d.gr*2.6);g.addColorStop(0,d.g);g.addColorStop(1,"rgba(0,0,0,0)");o.globalAlpha=.35*(1-.85*ECL);o.fillStyle=g;o.fillRect(mp[0]-d.gr*2.6,mp[1]-d.gr*2.6,d.gr*5.2,d.gr*5.2);o.globalAlpha=1;
   g=o.createRadialGradient(mp[0],mp[1],2,mp[0],mp[1],d.gr);g.addColorStop(0,d.g);g.addColorStop(1,"rgba(0,0,0,0)");o.globalAlpha=1-.85*ECL;o.fillStyle=g;o.fillRect(mp[0]-d.gr,mp[1]-d.gr,d.gr*2,d.gr*2);o.globalAlpha=1;o.fillStyle=d.c;o.beginPath();o.arc(mp[0],mp[1],d.r,0,7);o.fill();
   if(ECLS&&AR.scen==="moon"){const x=mp[0]+ECLK*d.r*2.5,y=mp[1]+ECLK*d.r*.3;
    if(ECL>.5){g=o.createRadialGradient(mp[0],mp[1],d.r*.95,mp[0],mp[1],d.r*1.9);g.addColorStop(0,`rgba(255,80,50,${(.9*(ECL-.5)/.5).toFixed(3)})`);g.addColorStop(1,"rgba(0,0,0,0)");o.fillStyle=g;o.fillRect(mp[0]-d.r*2,mp[1]-d.r*2,d.r*4,d.r*4)}
    o.fillStyle="#0c0a0b";o.beginPath();o.arc(x,y,d.r*1.05,0,7);o.fill();o.strokeStyle="rgba(170,140,130,.3)";o.lineWidth=.8;o.beginPath();o.arc(x,y,d.r*1.05,0,7);o.stroke()}
   const u=mp[0]/LW,v=mp[1]/LH,off_=Math.max(Math.abs(u-.5),Math.abs(v-.5));SUNP[0]=u;SUNP[1]=v;SUNP[2]=mp[1]<HZ?1-c01((off_-.5)/.45):0}}
 skyGlow(cam,HZ);
 if(AR.ctex){const C=AR.cloud,T=AR.ctex,top=el(34),bh=HZ-top;band(T.hi,wx(C.sp*.35),Wd,el(48),el(14)-el(48),C.hi==null?.55:C.hi);band(T.body,wx(C.sp),Wd,top,bh-1,1);
  // sunlit rims, strongest on the clouds nearest the sun or moon, drawn in strips across the screen
  // the rim layer is masked by a sideways gradient that peaks toward the sun or moon
  const rk=C.rim==null?(AR.disc?.9:.25):C.rim;if(rk>0){const sy=Math.atan2(AR.kd[0],-AR.kd[2]);
   const rc=scrC();const x0=wx(C.sp);rc.drawImage(T.rimT,x0-Wd,top,Wd,bh-1);rc.drawImage(T.rimT,x0,top,Wd,bh-1);
   const gr=rc.createLinearGradient(0,0,LW,0);let mx=0;for(let k=0;k<=16;k++){const x=k/16*LW,al=rk*Math.pow(Math.max(0,Math.cos(yaw+Math.atan((x-LW/2)/ppr)-sy)),5);mx=Math.max(mx,al);gr.addColorStop(k/16,`rgba(0,0,0,${al.toFixed(3)})`)}
   if(mx>.02){rc.globalCompositeOperation="destination-in";rc.fillStyle=gr;rc.fillRect(0,0,LW,LH);o.drawImage(RIMC,0,0,LW,LH)}}}
 if(ECL>0){o.fillStyle=`rgba(0,0,0,${(.5*ECL).toFixed(3)})`;o.fillRect(0,0,LW,LH)}
 if(AR.scen==="edge"){g=o.createLinearGradient(0,HZ,0,LH);g.addColorStop(0,"#0c0c24");g.addColorStop(.2,"#03030e");g.addColorStop(1,"#000003");o.fillStyle=g;o.fillRect(0,HZ,LW,LH-HZ);
  for(let i=0;i<STARS.length;i++){const[x,y,z,b]=STARS[i];for(const sg of[1,-1]){const p=project(V.add(cam.eye,[x*900*sg,-y*900,z*900*sg]));if(p&&p[1]>HZ+2){o.fillStyle=`rgba(215,215,240,${(.3+.55*b).toFixed(2)})`;o.fillRect(p[0],p[1],.7,.7)}}}}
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

// a lone mountain isle with a wide sand beach round its foot (the Leviathan's Graveyard)
const mtnSh=(a,ph)=>1+.13*Math.sin(a*2+ph[0])+.08*Math.sin(a*3+ph[1])+.05*Math.sin(a*5+ph[2]);
function mountainMesh(seed,ph){const r=rng(seed),m=new W3.Mesh(),NA=40,prof=[[372,-8],[338,.7],[318,1.4],[300,2.4],[276,8],[230,34],[178,80],[124,138],[80,188],[44,222],[14,238]];
 const G=prof.map(([rr,y],j)=>Array.from({length:NA},(_,i)=>{const a=i/NA*6.283,k=mtnSh(a,ph)*(j>3?1+(r()-.5)*.1:1);return[Math.cos(a)*rr*k,y+(j>4&&j<10?(r()-.5)*14:0),Math.sin(a)*rr*k]}));
 const col=y=>y<3?[.8,.68,.48]:y<12?[.5,.45,.34]:y<60?[.22,.25,.13]:y<150?[.32,.28,.23]:[.25,.22,.19];
 for(let j=0;j<prof.length-1;j++)for(let i=0;i<NA;i++){const a=G[j][i],b=G[j][(i+1)%NA],c=G[j+1][(i+1)%NA],d=G[j+1][i],cc=V.sc(col((a[1]+c[1])/2),.88+.24*r());m.tri(a,c,b,cc);m.tri(a,d,c,cc)}
 const top=[0,250,0];for(let i=0;i<NA;i++)m.tri(G[prof.length-1][i],top,G[prof.length-1][(i+1)%NA],[.24,.21,.18]);m.G=G;return m}
// a beached sea giant: a ribcage arching over the sand, the spine along its top, and the skull at the water's edge
function bonesMesh(seed){const r=rng(seed),m=new W3.Mesh(),len=150,bone=[.95,.9,.76],old=[.8,.74,.6];
 for(let i=0;i<14;i++){if(i===5||i===10)continue;const u=i/13,z=(u-.5)*len,env=Math.sin(Math.PI*(.15+u*.75)),H=36*env+8,W=30*env+6;
  for(const sd of[-1,1]){if(r()<.12)continue;const brk=r()<.25?6+Math.floor(r()*3):10;let prev=null;for(let j=0;j<=brk;j++){const t=j/10*Math.PI*.92,p=[sd*W*Math.sin(t)*.95,H*(1-Math.cos(t))/2*1.4-4,z+(r()-.5)*.6];
   if(prev)m.cyl(prev,p,1.9-j*.1,1.8-j*.1,6,i%3?bone:old);prev=p}}}
 for(let i=0;i<16;i++){const u=i/15,env=Math.sin(Math.PI*(.15+u*.75));m.at(M.T(0,(36*env+8)*1.4-2,(u-.5)*len*1.1),()=>m.sphere(2.6,4,bone))}
 for(let i=0;i<6;i++){const z=len*.56+i*7;m.at(M.T(0,6-i*1.4,z),()=>m.sphere(2.2-i*.2,4,old))}// the tail, sinking into the sand
 m.at(M.ch(M.T(0,4,-len*.62),M.Rx(.18)),()=>{m.box(24,17,36,bone);m.bx(0,-7,-21,19,5,16,old);m.bx(6.5,4,-4,5.5,5.5,1,[.05,.04,.03]);m.bx(-6.5,4,-4,5.5,5.5,1,[.05,.04,.03]);
  for(let t=0;t<7;t++)m.cyl([-8+t*2.7,-4,-28],[-8+t*2.7,-10,-28],.9,.1,5,[.92,.88,.76])});
 return m}
// a port town on a low green island: stone quays, houses in rows up the slope, a church, a fort on the point
const portSh=(a,ph)=>1+.07*Math.sin(a*2+ph[0])+.04*Math.sin(a*3+ph[1]);
const PORTP=[[340,-6],[306,.4],[298,2.6],[262,3.4],[214,6],[160,22],[110,46],[56,64],[0,70]];
function portY(rr){for(let j=0;j<PORTP.length-1;j++){const[r0,y0]=PORTP[j],[r1,y1]=PORTP[j+1];if(rr<=r0&&rr>=r1)return y0+(y1-y0)*(r0-rr)/(r0-r1)}return 70}
function portMesh(seed,ph){const r=rng(seed),m=new W3.Mesh(),NA=48;
 const G=PORTP.map(([rr,y])=>Array.from({length:NA},(_,i)=>{const a=i/NA*6.283,k=portSh(a,ph);return[Math.cos(a)*rr*k,y,Math.sin(a)*rr*k]}));
 const col=y=>y<1?[.2,.18,.16]:y<3?[.33,.3,.27]:y<8?[.27,.22,.16]:[.14,.17,.1];
 for(let j=0;j<PORTP.length-1;j++)for(let i=0;i<NA;i++){const a=G[j][i],b=G[j][(i+1)%NA],c=G[j+1][(i+1)%NA],d=G[j+1][i],cc=V.sc(col((a[1]+c[1])/2),.9+.2*r());m.tri(a,c,b,cc);m.tri(a,d,c,cc)}
 return m}
// ---- lived-in detail: a kit of small props (huts, docks, boats, trees, lamps, wrecks) laid out per sea, all baked into one mesh per sea,
// plus a few things that move (boats, drifting wreckage, windmill sails) and chimneys and cook-fires that smoke
const PC={wood:[.32,.22,.14],dwood:[.17,.11,.07],plank:[.42,.32,.21],thatch:[.46,.38,.2],stone:[.44,.42,.38],dstone:[.27,.26,.25],white:[.8,.78,.72],red:[.46,.12,.08],
 leaf:[.17,.27,.1],pine:[.09,.17,.1],snow:[.86,.89,.93],bone:[.9,.85,.72],hide:[.5,.4,.27],win:[2.3,1.35,.5],iron:[.1,.1,.11],sail:[.74,.69,.57],black:[.03,.025,.02]};
function pHut(m,r,o={}){const w=4.5+r()*2.5,d=3.8+r()*1.6,h=2.8+r()*.8,y0=o.stilt?2.2:0,wl=o.wall||V.sc(PC.wood,.85+r()*.3),rc=o.roof||V.sc(PC.thatch,.85+r()*.3),W=w/2+.5,D=d/2+.5,ry=y0+h;
 if(o.stilt){for(const x of[-w/2+.3,w/2-.3])for(const z of[-d/2+.3,d/2-.3])m.cyl([x,-4,z],[x,y0,z],.18,.18,4,PC.dwood);m.bx(0,y0-.15,-.4,w+1.6,.3,d+2,PC.plank)}
 m.bx(0,y0+h/2,0,w,h,d,wl);m.quad([-W,ry-.2,D],[0,ry+2.2,D],[0,ry+2.2,-D],[-W,ry-.2,-D],rc);m.quad([0,ry+2.2,D],[W,ry-.2,D],[W,ry-.2,-D],[0,ry+2.2,-D],rc);
 m.tri([-w/2,ry,-d/2],[0,ry+2,-d/2],[w/2,ry,-d/2],wl);m.tri([w/2,ry,d/2],[0,ry+2,d/2],[-w/2,ry,d/2],wl);
 m.bx(-w*.22,y0+.95,-d/2-.03,.9,1.9,.1,PC.black);const lit=o.lit!=null?o.lit:r()<.6;m.bx(w*.22,y0+h*.58,-d/2-.04,.8,.7,.1,lit?PC.win:PC.black,lit?2:0);
 if(o.chim){m.bx(w*.3,ry+1.4,d*.2,.7,2.6,.7,PC.dstone)}return[w*.3,ry+2.8,d*.2]}
function pBoat(m,r,o={}){const c=o.col||V.sc([.32,.21,.12],.8+r()*.4),B=[0,.75,-2.7],S1=[.85,.6,.2],S2=[-.85,.6,.2],T1=[.65,.62,2.4],T2=[-.65,.62,2.4],K1=[0,-.3,-1.6],K2=[0,-.35,.4],K3=[0,-.25,2.3];
 m.tri(B,S1,K1,c);m.tri(S1,K2,K1,c);m.tri(S1,T1,K2,c);m.tri(T1,K3,K2,c);m.tri(B,K1,S2,c);m.tri(S2,K1,K2,c);m.tri(S2,K2,T2,c);m.tri(T2,K2,K3,c);m.tri(T1,T2,K3,c);m.tri(T2,T1,K3,c);
 m.quad([.6,.22,-1.4],[.6,.22,2],[-.6,.22,2],[-.6,.22,-1.4],[.14,.09,.06]);m.bx(0,.45,-.3,1.5,.08,.3,PC.plank);m.bx(0,.45,1.2,1.3,.08,.3,PC.plank);
 if(o.mast){m.cyl([0,.2,-.6],[0,6,-.6],.08,.06,4,PC.dwood);m.tri([0,1,-.5],[0,5.8,-.55],[0,1,2],V.sc(PC.sail,.8+r()*.3));m.tri([0,1,2],[0,5.8,-.55],[0,1,-.5],V.sc(PC.sail,.8+r()*.3))}
 if(o.oars){for(const s of[-1,1])m.cyl([s*.7,.6,0],[s*2.6,-.2,.5],.05,.05,3,PC.wood)}if(o.lamp)m.bx(0,1.3,2.1,.28,.38,.28,PC.win,2)}
function pDock(m,len){m.bx(0,1.1,len/2,2.6,.25,len,PC.plank);for(let z=0;z<=len;z+=4)for(const x of[-1.2,1.2])m.cyl([x,-4,z],[x,1.5,z],.16,.16,4,PC.dwood)}
function pCrates(m,r){const n=2+Math.floor(r()*4);for(let i=0;i<n;i++){const s=.8+r()*.5,x=(r()-.5)*2.6,z=(r()-.5)*2.6;if(r()<.5)m.bx(x,s/2,z,s,s,s,[.42+r()*.1,.3,.18]);else m.cyl([x,0,z],[x,s*1.25,z],s*.45,s*.45,6,[.3,.2,.12],0,true)}}
function pLamp(m,h=3.4){m.cyl([0,0,0],[0,h,0],.1,.08,4,PC.iron);m.bx(0,h+.25,0,.38,.5,.38,PC.win,2)}
function pPine(m,r,h,snow){m.cyl([0,-1,0],[0,h*.3,0],.03*h,.022*h,4,PC.dwood);for(let k=0;k<3;k++){const y=h*(.18+k*.24),rr=h*(.3-k*.075);m.cyl([0,y,0],[0,y+h*.4,0],rr,0,6,snow&&k===2?PC.snow:V.sc(PC.pine,.8+r()*.4))}}
function pTree(m,r,h){m.cyl([0,-.5,0],[0,h*.55,0],.03*h,.022*h,4,PC.dwood);for(let k=0;k<3;k++)m.at(M.T((r()-.5)*h*.28,h*(.58+r()*.22),(r()-.5)*h*.28),()=>m.sphere(h*(.2+r()*.1),3,V.sc(PC.leaf,.75+r()*.5)))}
function pRock(m,r,s,col){m.at(M.ch(M.Ry(r()*6),M.S(s*(.8+r()*.5),s*(.75+r()*.5),s*(.8+r()*.4))),()=>m.sphere(1,3,V.sc(col||PC.dstone,.75+r()*.45)))}
function pWreck(m,r){m.cyl([0,0,-10],[0,.8,10],.4,.35,4,PC.dwood);for(let z=-8;z<=8;z+=2)for(const s of[-1,1]){if(r()<.3)continue;const a=[0,0,z],b=[s*2.6,1.4,z],c=[s*3,3.6+r(),z];m.cyl(a,b,.22,.2,4,PC.dwood);if(r()<.7)m.cyl(b,c,.2,.16,4,PC.dwood)}
 for(let i=0;i<5;i++){const z=-6+i*2.4;m.quad([2.65,1.5,z],[2.65,1.5,z+2.3],[2.95,3.3,z+2.3],[2.95,3.3,z],V.sc(PC.wood,.7+r()*.3))}
 m.cyl([0,.5,-2],[1.6,10,-1],.3,.2,5,PC.dwood);m.tri([1.2,8.6,-1.1],[1.5,9.6,-1],[2.6,5,2.5],V.sc(PC.sail,.55));m.tri([2.6,5,2.5],[1.5,9.6,-1],[1.2,8.6,-1.1],V.sc(PC.sail,.55))}
function pTower(m,r,lit=1){m.cyl([0,-2,0],[0,16,0],4.2,3.8,10,PC.stone);for(let i=0;i<9;i++){const a=i/9*6.283;if(r()<.3)continue;m.bx(Math.cos(a)*3.6,16+r()*1.8,Math.sin(a)*3.6,1.6,1.2+r()*2.4,1.6,PC.stone)}
 m.bx(0,10,-3.95,.9,1.5,.3,lit?PC.win:PC.black,lit?2:0);m.bx(0,1.2,-4.1,1.4,2.6,.3,PC.black)}
function pLighthouse(m){for(let k=0;k<6;k++)m.cyl([0,k*4,0],[0,k*4+4,0],3.4-k*.25,3.4-(k+1)*.25,10,k%2?PC.red:PC.white);m.cyl([0,24,0],[0,24.6,0],2.6,2.6,10,PC.iron,0,true);
 m.cyl([0,24.6,0],[0,27.4,0],1.3,1.3,8,[2.6,2.1,1.2],2);m.cyl([0,27.4,0],[0,29.6,0],1.8,0,8,PC.red);m.bx(5.5,2,0,6,4,5,PC.white);m.bx(5.5,4.4,0,6.6,.8,5.6,PC.red);m.bx(3.4,2.4,-2.55,.8,.7,.1,PC.win,2)}
function pBuoy(m,r){m.cyl([0,-1,0],[0,.8,0],.8,.6,6,r()<.5?PC.red:[.12,.2,.12],0,true);for(let i=0;i<3;i++){const a=i/3*6.283;m.cyl([Math.cos(a)*.45,.8,Math.sin(a)*.45],[0,2.6,0],.06,.06,3,PC.iron)}m.bx(0,2.8,0,.36,.4,.36,PC.win,2)}
function pRack(m,r){for(const x of[-2,2])m.cyl([x,0,0],[x,2.6,0],.1,.1,4,PC.dwood);m.cyl([-2.2,2.4,0],[2.2,2.4,0],.07,.07,4,PC.dwood);for(let i=0;i<6;i++){const x=-1.7+i*.68;m.bx(x,1.85,0,.18,.9,.08,[.55,.56,.55])}}
function pFire(m){for(let i=0;i<7;i++){const a=i/7*6.283;m.bx(Math.cos(a)*.9,.15,Math.sin(a)*.9,.4,.3,.4,PC.dstone)}m.cyl([-.6,.2,-.2],[.6,.35,.2],.14,.14,4,[2.4,1,.3],2);m.cyl([-.4,.2,.5],[.4,.35,-.5],.14,.14,4,[2.4,.9,.25],2)}
function pBoneHut(m,r){const d=4+r()*2;for(let i=0;i<4;i++){const z=-d/2+i*d/3;let pv=null;for(let j=0;j<=6;j++){const t=j/6*Math.PI,p=[Math.cos(t)*2.6,Math.sin(t)*3,z];if(pv)m.cyl(pv,p,.16,.16,4,PC.bone);pv=p}}
 for(let j=0;j<6;j++){const t0=j/6*Math.PI,t1=(j+1)/6*Math.PI,a=[Math.cos(t0)*2.5,Math.sin(t0)*2.9],b=[Math.cos(t1)*2.5,Math.sin(t1)*2.9];if(j===2&&r()<.6)continue;m.quad([a[0],a[1],-d/2],[b[0],b[1],-d/2],[b[0],b[1],d/2],[a[0],a[1],d/2],V.sc(PC.hide,.8+r()*.3))}
 m.bx(0,.9,-d/2-.05,1,1.8,.1,PC.black)}
function pWarehouse(m,r){const w=10+r()*6;m.bx(0,3.5,0,w,7,8,V.sc(PC.stone,.85+r()*.2));m.quad([-w/2-.4,7,4.4],[0,10,4.4],[0,10,-4.4],[-w/2-.4,7,-4.4],PC.red);m.quad([0,10,4.4],[w/2+.4,7,4.4],[w/2+.4,7,-4.4],[0,10,-4.4],PC.red);
 m.tri([-w/2,7,-4],[0,9.8,-4],[w/2,7,-4],PC.stone);m.tri([w/2,7,4],[0,9.8,4],[-w/2,7,4],PC.stone);m.bx(0,2.2,-4.05,3.4,4.4,.1,PC.dwood);m.bx(-w*.32,4.8,-4.06,.9,.9,.1,PC.win,2)}
function pCrane(m){m.cyl([0,0,0],[0,9,0],.4,.3,5,PC.dwood);m.cyl([0,8.4,0],[0,9.4,-7],.22,.18,4,PC.dwood);m.cyl([0,9.2,-6.8],[0,4,-6.8],.04,.04,3,PC.iron);m.bx(0,3.4,-6.8,1.4,1.2,1.4,[.42,.3,.18])}
function pWindmill(m){m.lathe([[3.4,0],[3.2,8],[2.5,14],[0,16]],8,PC.white);m.bx(0,1.3,-3.3,1.2,2.6,.3,PC.black);m.bx(0,9,-2.95,.7,.8,.2,PC.win,2)}
function pSails(){const m=new W3.Mesh();for(let i=0;i<4;i++)m.at(M.Rz(i*Math.PI/2),()=>{m.bx(0,4.4,0,.25,8.8,.25,PC.dwood);m.bx(.7,5.2,.05,1.3,6.6,.08,V.sc(PC.sail,.9))});return m}
function pDebris(r){const m=new W3.Mesh();for(let i=0;i<5;i++){const x=(r()-.5)*6,z=(r()-.5)*6;if(r()<.5)m.at(M.ch(M.T(x,.1,z),M.Ry(r()*6)),()=>m.box(.5,.3,3+r()*3,V.sc(PC.wood,.7+r()*.4)));else m.at(M.ch(M.T(x,.1,z),M.Rz(Math.PI/2),M.Ry(r()*6)),()=>m.cyl([0,-.7,0],[0,.7,0],.5,.5,6,[.3,.2,.12],0,true))}
 if(r()<.5)m.at(M.ch(M.T(0,.2,0),M.Ry(r()*6)),()=>{m.cyl([0,0,-5],[0,.3,5],.25,.2,4,PC.dwood);m.tri([0,.3,-4],[2.5,.1,-1],[0,.3,2],V.sc(PC.sail,.6))});return m}
function addMover(S,buf,f){S.movers=S.movers||[];S.draws.push([buf,M.id()]);S.movers.push({i:S.draws.length-1,f})}
const floatM=(x,z,yaw,ph,s=1,lift=0)=>M.ch(M.T(x,waveH(x,z,time)*.8+lift,z),M.Ry(yaw),M.Rz(Math.sin(time*1.3+ph)*.06),M.Rx(Math.sin(time*1.05+ph)*.05),M.S(s,s,s));
// a boat rowing round a loop; its bow (local -z) faces along the way it is going
function loopBoat(S,buf,cx,cz,R,w,ph,s=1){addMover(S,buf,t=>{const a=ph+w*t,x=cx+Math.cos(a)*R,z=cz+Math.sin(a)*R,hx=-Math.sin(a)*Math.sign(w),hz=Math.cos(a)*Math.sign(w);return floatM(x,z,Math.atan2(-hx,-hz),ph,s)})}
function islShore(I,wa,u){const wx=Math.cos(wa),wz=Math.sin(wa),c=Math.cos(I.ro),s=Math.sin(I.ro),lx=c*wx-s*wz,lz=s*wx+c*wz,a=Math.atan2(lz,lx),r=rng(I.sd),ph=[r()*9,r()*9,r()*9,r()*9];
 const rad=I.R*(1+.2*Math.sin(a*2+ph[0])+.12*Math.sin(a*3+ph[1])+.07*Math.sin(a*5+ph[2])),y=u>1?-1.6*(u-1)/.14:u>.94?.5*(1-u)/.06:.5+I.H*Math.pow((.94-u)/.94,1.25)*(.78+.3*Math.sin(a*3+ph[3])+.12*Math.sin(a*7+u*9));
 return[I.x+wx*rad*u,y,I.z+wz*rad*u]}
const MTNP=[[372,-8],[338,.7],[318,1.4],[300,2.4],[276,8],[230,34],[178,80],[124,138],[80,188],[44,222],[14,238]];
function mtnY(rr){for(let j=0;j<MTNP.length-1;j++){const[r0,y0]=MTNP[j],[r1,y1]=MTNP[j+1];if(rr<=r0&&rr>=r1)return y0+(y1-y0)*(r0-rr)/(r0-r1)}return 238}

// ground height on the mountain isle, read from its own mesh rings (so trees and bones sit on the slope, not above it)
function mtnAt(G,lx,lz){const NA=G[0].length,a=(Math.atan2(lz,lx)+6.283185)%6.283185,fi=a/6.283185*NA,i0=Math.floor(fi)%NA,i1=(i0+1)%NA,t=fi-Math.floor(fi),rr=Math.hypot(lx,lz);
 const R=j=>{const p=G[j][i0],q=G[j][i1];return[Math.hypot(p[0],p[2])*(1-t)+Math.hypot(q[0],q[2])*t,p[1]*(1-t)+q[1]*t]};
 for(let j=0;j<G.length-1;j++){const[r0,y0]=R(j),[r1,y1]=R(j+1);if(rr<=r0&&rr>=r1)return y0+(y1-y0)*(r0-rr)/Math.max(.01,r0-r1)}return rr>R(0)[0]?R(0)[1]:R(G.length-1)[1]}
// a beached sea giant laid along the shore: the spine half sunk in the sand, ribs arching from it down into the shallows, skull and jaws at one end
function beachSkeleton(D,r,sp,a0,rS,s){const bone=[.93,.88,.74],old=[.8,.74,.6],L=150*s,da=L/rS,tan=a=>{const p=sp(a-.004,rS),q=sp(a+.004,rS);return Math.atan2(q[0]-p[0],q[2]-p[2])};
 const N=Math.round(34*Math.min(1,s+.3));for(let i=0;i<N;i++){const u=i/(N-1),a=a0+(u-.42)*da*1.1,p=sp(a,rS),k=s*(u<.55?1:1-(u-.55)/.45*.75);
  D.at(M.ch(M.T(p[0],p[1]-.5*k,p[2]),M.Ry(tan(a))),()=>{D.box(3.4*k,2.4*k,3*k,i%2?bone:old);if(u<.7)D.bx(0,1.8*k,0,.7*k,2.4*k,1.2*k,bone)})}
 for(let i=0;i<14;i++){const u=i/13,a=a0+(u*.62-.3)*da,env=Math.sin(Math.PI*(.12+u*.8)),W=(32*env+8)*s,H=(30*env+6)*s;if(r()<.12)continue;
  const p0=sp(a,rS),p1=sp(a+.004*W/s,rS+W),tE=r()<.3?Math.PI*(.5+r()*.3):Math.PI;p0[1]+=.2;p1[1]=Math.max(p1[1],-4);let pv=null;
  for(let j=0;j<=12;j++){const t=Math.min(tE,j/12*Math.PI),e=(1-Math.cos(t))/2,p=[p0[0]+(p1[0]-p0[0])*e,p0[1]+(p1[1]-p0[1])*e+H*Math.sin(t),p0[2]+(p1[2]-p0[2])*e];if(pv)D.cyl(pv,p,(1.7-j*.06)*s,(1.6-j*.06)*s,6,i%3?bone:old);pv=p;if(t>=tE)break}}
 {const a=a0-.47*da*1.1,p=sp(a,rS);D.at(M.ch(M.T(p[0],p[1],p[2]),M.Ry(tan(a)),M.S(s,s,s)),()=>{D.bx(0,5.4,0,22,12,22,bone);D.cyl([0,4,-10],[0,2.2,-46],8,2.4,8,bone);D.bx(6.5,7,-6,5,5,1,[.05,.04,.03]);
   for(const sd of[-1,1]){let pv=[sd*9,.7,4];for(let j=1;j<=8;j++){const t=j/8,q=[sd*(9+Math.sin(t*Math.PI)*8),.7,4-t*48];D.cyl(pv,q,1.6,1.4,6,old);pv=q}}})}
 for(let i=0;i<3;i++){const a=a0+(r()-.5)*da*.6,p=sp(a,rS-8-r()*6),q=sp(a+.03,rS-14-r()*6);p[1]+=.3;q[1]+=.3;D.cyl(p,q,1.2*s,1*s,5,old)}}
// the Blood Moon lighthouse island: cliffs all round a flat green top
function lightIsle(seed){const r=rng(seed),m=new W3.Mesh(),NA=30,prof=[[48,-6],[42,.5],[39,4],[36,10],[34,14],[31,15],[20,15.2],[0,15.3]],ph=[r()*9,r()*9],K=a=>1+.12*Math.sin(a*2+ph[0])+.07*Math.sin(a*3+ph[1]);
 const G=prof.map(([rr,y],j)=>Array.from({length:NA},(_,i)=>{const a=i/NA*6.283,k=K(a)*(j>0&&j<5?1+(r()-.5)*.08:1);return[Math.cos(a)*rr*k,y+(j>1&&j<5?(r()-.5)*2:0),Math.sin(a)*rr*k]}));
 const col=y=>y<1?[.12,.1,.1]:y<14.5?V.sc([.2,.17,.16],.8+r()*.4):[.12,.14,.08];
 for(let j=0;j<prof.length-1;j++)for(let i=0;i<NA;i++){const a=G[j][i],b=G[j][(i+1)%NA],c=G[j+1][(i+1)%NA],d=G[j+1][i],cc=col((a[1]+c[1])/2);m.tri(a,c,b,cc);m.tri(a,d,c,cc)}
 m.ph=a=>{const aa=-a;return K(a)};return m}
function sceneDetail(k,S,up,r,at){const D=new W3.Mesh(),put=(x,y,z,ro,f,s=1)=>D.at(M.ch(M.T(x,y,z),M.Ry(ro),M.S(s,s,s)),f),hi=GFX.hi;S.chim=S.chim||[];
 const toward=(x,z)=>Math.atan2(-x,-z);// a yaw that turns a prop's front (local -z) toward the battle
 const boat=up((()=>{const m=new W3.Mesh();pBoat(m,r,{oars:1});return m})()),sloop=up((()=>{const m=new W3.Mesh();pBoat(m,r,{mast:1,lamp:1});return m})());
 if(k==="islands"&&S.isl){const I0=S.isl[0],fa=Math.atan2(-I0.z,-I0.x);
  // a stilt village out over the water, joined to the shore by docks, with boats tied up and cook-fires going
  for(let i=0;i<9;i++){const wa=fa+(i/8-.5)*1.5,p=islShore(I0,wa,1.16+r()*.08),q=islShore(I0,wa,.97);let top;put(p[0],0,p[2],Math.atan2(p[0]-q[0],p[2]-q[2])+Math.PI,()=>{top=pHut(D,r,{stilt:1,chim:r()<.5})});
   const L=Math.hypot(p[0]-q[0],p[2]-q[2]);put(q[0],0,q[2],Math.atan2(p[0]-q[0],p[2]-q[2]),()=>pDock(D,L));
   if(r()<.7)put(p[0]+Math.cos(wa+1.4)*5,.2,p[2]+Math.sin(wa+1.4)*5,r()*6,()=>pBoat(D,r,{}));if(i%3===1)S.chim.push({p:[p[0],8,p[2]],k:"c"})}
  for(const I of S.isl){const n=Math.round(I.R/9);for(let i=0;i<n;i++){const wa=r()*6.283,p=islShore(I,wa,.82+r()*.08);palm(D,[p[0],p[1]-.3,p[2]],7+r()*6,wa+Math.PI+(r()-.5),r)}
   for(let i=0;i<Math.round(I.R/12);i++){const p=islShore(I,r()*6.283,1+r()*.06);put(p[0],-.4,p[2],0,()=>pRock(D,r,1.5+r()*2.5,[.32,.3,.27]))}}
  {const I=S.isl[2],fa2=Math.atan2(-I.z,-I.x);for(let i=0;i<7;i++){const wa=fa2+(i/6-.5)*1.2,p=islShore(I,wa,.88);let c;put(p[0],p[1]-.2,p[2],Math.atan2(I.x-p[0],I.z-p[2])+Math.PI,()=>{c=pHut(D,r,{chim:1})});if(i%2===0)S.chim.push({p:[p[0],p[1]+7,p[2]],k:"c"})}
   for(let i=0;i<4;i++){const p=islShore(I,fa2+(r()-.5)*1.2,.93);put(p[0],p[1]-.1,p[2],r()*6,()=>pRack(D,r))}for(let i=0;i<5;i++){const p=islShore(I,fa2+(r()-.5)*1.4,.97);put(p[0],p[1]+.1,p[2],r()*6,()=>pBoat(D,r,{}))}}
  {const p=islShore(I0,fa,1.4);mkWrecks(S,up,r,[[[p[0],0,p[2]],0]])}
  {const[cx,cz]=at(.6,150),f0=Math.atan2(-cz,-cx);for(let i=0;i<3;i++){const a=f0+(i-1)*.9,x=cx+Math.cos(a)*9,z=cz+Math.sin(a)*9;put(x,1.4,z,Math.atan2(x-cx,z-cz)+Math.PI,()=>pHut(D,r,{chim:i===1}))}S.chim.push({p:[cx+Math.cos(f0)*9,9,cz+Math.sin(f0)*9],k:"c"});
   put(cx+Math.cos(f0)*14,0,cz+Math.sin(f0)*14,Math.atan2(Math.cos(f0),Math.sin(f0)),()=>pDock(D,16));for(let i=0;i<3;i++)put(cx+Math.cos(f0+.3)*(18+i*5),.2,cz+Math.sin(f0+.3)*(18+i*5),f0+r(),()=>pBoat(D,r,{mast:i===0}));
   for(let i=0;i<6;i++){const a=r()*6.283;palm(D,[cx+Math.cos(a)*11,.8,cz+Math.sin(a)*11],6+r()*5,a+Math.PI+(r()-.5),r)}put(cx-Math.cos(f0)*6,1.4,cz-Math.sin(f0)*6,0,()=>pRack(D,r));put(cx+Math.cos(f0+1.6)*8,1.4,cz+Math.sin(f0+1.6)*8,0,()=>pCrates(D,r))}
  for(let i=0;i<5;i++){const[bx,bz]=at(r()*6.283,110+r()*90);loopBoat(S,i%2?sloop:boat,bx,bz,25+r()*30,(.05+r()*.05)*(r()<.5?-1:1),r()*6)}}
 if(k==="glow"){for(let i=0;i<16;i++){const a=i/16*6.283+r()*.2,[x,z]=at(a,85+r()*120);put(x,0,z,0,()=>pBuoy(D,r))}
  const[x,z]=at(2.2,170);put(x,0,z,0,()=>{pRock(D,r,16);D.bx(0,7.5,0,12,1,9,PC.stone);D.at(M.T(0,8,0),()=>pHut(D,r,{lit:1,wall:PC.stone,roof:[.2,.15,.12],chim:1}));D.at(M.ch(M.T(0,0,-6),M.Ry(0)),()=>pDock(D,18))});S.chim.push({p:[x,15,z],k:"c"});
  for(let i=0;i<4;i++){const[bx,bz]=at(r()*6.283,110+r()*80);loopBoat(S,sloop,bx,bz,15+r()*25,(.03+r()*.03)*(r()<.5?-1:1),r()*6)}}
 if(k==="ice"){
  {const[wx,wz]=at(.6,150);put(wx,-1.5,wz,r()*6,()=>D.at(M.ch(M.Rz(.25),M.Rx(-.08),M.S(1.5,1.5,1.5)),()=>pWreck(D,r)))}
  for(const a of[2.1,-2.6]){const[ix,iz]=at(a,330);put(ix,0,iz,0,()=>{pRock(D,r,22,[.32,.33,.36]);for(let i=0;i<12;i++){const b=r()*6.283,rr=r()*12;D.at(M.T(Math.cos(b)*rr,5+(12-rr)*.6,Math.sin(b)*rr),()=>pPine(D,r,6+r()*5,1))}})}
  for(let i=0;i<2;i++){const[bx,bz]=at(r()*6.283,150);loopBoat(S,boat,bx,bz,30,.05*(i?1:-1),r()*6)}}
 if(k==="fleet"){const n=hi?12:7;for(let i=0;i<n;i++){const[x,z]=at(r()*6.283,90+r()*260),db=up(pDebris(r)),yaw=r()*6,ph=r()*6;addMover(S,db,()=>floatM(x,z,yaw+Math.sin(time*.1+ph)*.2,ph,1,-.1));if(i%3===0)S.chim.push({p:[x,.5,z],k:"f"})}
  for(let i=0;i<3;i++){const[x,z]=at(r()*6.283,140+r()*150);loopBoat(S,boat,x,z,40+r()*40,(.04+r()*.03)*(r()<.5?-1:1),r()*6,1.2)}}
 if(k==="whirl"){for(let i=0;i<9;i++){const a=i/9*6.283+r()*.3,[x,z]=at(a,120+r()*110);S.draws.push([up(rockMesh(5+r()*9,18+r()*34,Math.floor(r()*1e6))),M.ch(M.T(x,0,z),M.Ry(r()*6))])}
  {const[x,z]=at(1.3,150);put(x,-2.4,z,r()*6,()=>D.at(M.ch(M.Rz(-.4),M.Rx(.3),M.S(1.4,1.4,1.4)),()=>pWreck(D,r)))}
 }
 if(k==="moon"){const[x,z]=at(.9,200),ro=toward(x,z),T=M.ch(M.T(x,0,z),M.Ry(ro)),isl=lightIsle(Math.floor(r()*1e6));S.draws.push([up(isl),T]);
  put(x,0,z,ro,()=>{D.at(M.T(0,15.2,0),()=>pLighthouse(D));D.at(M.ch(M.T(-10,15.2,8),M.Ry(.4)),()=>pHut(D,r,{wall:PC.white,roof:[.2,.16,.15],lit:1,chim:1}));
   for(let i=0;i<9;i++)D.bx(-15+i*2.5,15.7,-5,2.3,1,.8,PC.dstone);D.at(M.T(6,15.2,-9),()=>pLamp(D,2.6));
   const ja=-.7,kk=isl.ph(ja),sr=40*kk;D.at(M.ch(M.T(Math.cos(ja)*(sr-3),0,Math.sin(ja)*(sr-3)),M.Ry(Math.atan2(Math.cos(ja),Math.sin(ja)))),()=>{pDock(D,16);D.at(M.T(3.4,-.9,10),()=>pBoat(D,r,{}))});
   for(let i=0;i<9;i++){const a=r()*6.283,rr=50+r()*30;D.at(M.T(Math.cos(a)*rr,-1,Math.sin(a)*rr),()=>pRock(D,r,2+r()*4,[.17,.14,.14]))}});
  S.chim.push({p:M.ap(T,[-8.5,23,9]),k:"c"});S.beam={p:M.ap(T,[0,15.2+26,0])};
  {const[cx,cz]=at(1.15,560);S.draws.push([up(islandMesh(170,46,Math.floor(r()*1e6),0,1)),M.ch(M.T(cx,0,cz),M.Ry(r()*6))])}
  {const[cx,cz]=at(.62,470);S.draws.push([up(rockMesh(40,60,Math.floor(r()*1e6))),M.T(cx,0,cz)])}}
 if(k==="bones"&&S.mtn){const{ix,iz,ph,al}=S.mtn,G=S.mtnG,sp=(a,rr)=>{const kk=mtnSh(a,ph),lx=Math.cos(a)*rr*kk,lz=Math.sin(a)*rr*kk;return[ix+lx,mtnAt(G,lx,lz),iz+lz]};
  for(let i=0;i<(hi?160:90);i++){const a=r()*6.283,rr=150+r()*120,p=sp(a,rr);put(p[0],p[1]-1.2,p[2],r()*6,()=>pPine(D,r,7+r()*8))}
  beachSkeleton(D,r,sp,al,312,1.45);beachSkeleton(D,r,sp,al+1.25,330,.55);
  // the scavengers' camp past the skull: bone-and-hide huts, cook-fires, fish racks, boats drawn up on the sand
  for(const sd of[-1,1]){for(let i=0;i<4;i++){const a=al+sd*(.56+i*.07+r()*.03),p=sp(a,308+r()*10);put(p[0],p[1]-.2,p[2],-a+Math.PI/2,()=>pBoneHut(D,r))}
   for(let i=0;i<2;i++){const a=al+sd*(.6+i*.12),p=sp(a,322);put(p[0],p[1],p[2],0,()=>pFire(D));S.chim.push({p:[p[0],p[1]+.6,p[2]],k:"f"})}
   for(let i=0;i<3;i++){const a=al+sd*(.55+r()*.25),p=sp(a,302+r()*8);put(p[0],p[1],p[2],r()*6,()=>pRack(D,r))}
   for(let i=0;i<3;i++){const a=al+sd*(.52+r()*.3),p=sp(a,333);put(p[0],p[1]-.1,p[2],-a+(r()-.5),()=>D.at(M.Rz(.2),()=>pBoat(D,r,{})))}}
  for(let i=0;i<18;i++){const a=al+(r()-.5)*1.1,p=sp(a,322+r()*12);put(p[0],p[1]-.5,p[2],r()*6,()=>{if(r()<.5)D.sphere(.8+r()*1.1,3,PC.bone);else D.cyl([0,.3,0],[2+r()*5,.3,0],.5,.35,5,PC.bone)})}
  for(let i=0;i<3;i++){const p=sp(al+(r()-.5)*.6,400);loopBoat(S,boat,p[0],p[2],30+r()*30,(.04+r()*.04)*(r()<.5?-1:1),r()*6)}}
 if(k==="port"&&S.portI){const{ix,iz,ph,u0}=S.portI,sp=(a,rr)=>{const kk=portSh(a,ph);return[ix+Math.cos(a)*rr*kk,portY(rr),iz+Math.sin(a)*rr*kk]},yawAt=a=>Math.PI/2-a;
  // more of the town up the hill, chimneys smoking where the fire has not reached, trees and a windmill on the crest
  for(let row=0;row<4;row++)for(let i=0;i<18;i++){const a=u0+(i/17-.5)*1.15+(r()-.5)*.02,rr=196-row*15-r()*3,p=sp(a,rr);if(r()<.15)continue;let c;put(p[0],p[1]-.6,p[2],yawAt(a),()=>{c=pHut(D,r,{wall:V.sc([.62,.55,.45],.7+r()*.4),roof:V.sc(PC.red,.7+r()*.5),chim:r()<.5})});if(r()<(hi?.22:.12))S.chim.push({p:[p[0],p[1]+8,p[2]],k:"c"})}
  for(let i=0;i<(hi?70:40);i++){const a=u0+(r()-.5)*2.4,rr=60+r()*110,p=sp(a,rr);put(p[0],p[1]-.5,p[2],r()*6,()=>pTree(D,r,6+r()*6))}
  {const a=u0-.35,p=sp(a,110);put(p[0],p[1]-.5,p[2],yawAt(a),()=>pWindmill(D));const sb=up(pSails()),ry=yawAt(a);addMover(S,sb,t=>M.ch(M.T(p[0],p[1]+13.5,p[2]),M.Ry(ry),M.T(0,0,-3.4),M.Rz(t*.5)))}
  // the waterfront: warehouses and cranes on the quay, cargo stacked, lamps along the wall, boats tied up
  for(let i=0;i<5;i++){const a=u0+(i/4-.5)*1.1+.04,p=sp(a,293);put(p[0],p[1],p[2],yawAt(a),()=>pWarehouse(D,r))}
  for(let i=0;i<3;i++){const a=u0+(i-1)*.42+.2,p=sp(a,301);put(p[0],p[1],p[2],yawAt(a),()=>pCrane(D))}
  for(let i=0;i<14;i++){const a=u0+(r()-.5)*1.3,p=sp(a,299);put(p[0],p[1],p[2],r()*6,()=>pCrates(D,r))}
  for(let i=0;i<30;i++){const a=u0+(i/29-.5)*1.4,p=sp(a,303);put(p[0],p[1],p[2],0,()=>pLamp(D))}
  for(let i=0;i<10;i++){const a=u0+(r()-.5)*1.2,p=sp(a,318+r()*10);put(p[0],.2,p[2],yawAt(a)+(r()-.5)*.4,()=>pBoat(D,r,{mast:r()<.5}))}
  {const a=u0+.6;for(let j=0;j<6;j++){const a0=a+j*.035,a1=a0+.035,p=sp(a0,300),q=sp(a1,300);D.at(M.ch(M.T((p[0]+q[0])/2,p[1]+3,(p[2]+q[2])/2),M.Ry(Math.atan2(q[0]-p[0],q[2]-p[2]))),()=>{D.box(2.4,6,Math.hypot(q[0]-p[0],q[2]-p[2])+.5,PC.stone);for(let z=-4;z<=4;z+=2.4)D.bx(0,3.6,z,2.6,1.2,1.2,PC.stone)})}}
  for(let i=0;i<3;i++){const p=sp(u0+(r()-.5)*.8,380);loopBoat(S,boat,p[0],p[2],25+r()*25,(.05+r()*.04)*(r()<.5?-1:1),r()*6,1.1)}}
 if(D.P.length)S.draws.push([up(D),M.id()])}
// moving props, chimney smoke and cook-fires, every frame
function detailUpdate(S,dt){if(S.movers)for(const v of S.movers)S.draws[v.i][1]=v.f(time);
 if(S.chim)for(const c of S.chim){if(c.k==="c"){if(Math.random()<dt*.6)AP.push({p:[c.p[0]+(Math.random()-.5)*.4,c.p[1],c.p[2]+(Math.random()-.5)*.4],v:[.5+Math.random()*.4,1.4+Math.random()*.6,(Math.random()-.5)*.3],life:8,max:8,sz:1.2,grow:1.1,g:-.02,k:"smoke",sd:Math.random(),c:[.36,.35,.34]})}
  else if(Math.random()<dt*3){const q=[c.p[0]+(Math.random()-.5)*.8,c.p[1],c.p[2]+(Math.random()-.5)*.8];AP.push({p:q,v:[(Math.random()-.5)*.3,1.6+Math.random(),(Math.random()-.5)*.3],life:.8,max:.8,sz:1.3,grow:-.6,g:0,k:"fire"});if(Math.random()<.3)AP.push({p:V.add(q,[0,1.5,0]),v:[.4,1.5,0],life:8,max:8,sz:1.4,grow:1.2,g:-.02,k:"smoke",sd:Math.random(),c:[.2,.18,.17]})}}}
// the Blood Moon lighthouse: a beam that sweeps round the sea
function detailFx(pq){const B=ARX&&ARX.beam;if(!B)return;const a=time*.55,d=[Math.cos(a),-.035,Math.sin(a)],k=1+1.6*ECL;for(let i=1;i<=28;i++){const p=V.add(B.p,V.sc(d,i*9));pq(p,2.5+i*1.2,0,[1,.86,.58],1,-.15*k*(1-i/29))}pq(B.p,7,0,[1,.9,.6],1,-.6*k)}
function mkWrecks(S,up,r,list){S.fleet=S.fleet||[];list.forEach(([p,lvl],i)=>{const v={alive:[1,1,1,1,1,1],built:0};for(let j=0;j<6;j++)if(v.alive[j]&&WS.FALL[j]<=lvl)killSec(v,j);const sails=[];for(let j=0;j<6;j++)if(v.alive[j])sails[j]=up(WS.sails(j,lvl,31+i*7+j));
  S.fleet.push({x:p[0],z:p[2],yaw:r()*6.283,band:i%2,lvl,alive:v.alive,sails,line:up(WS.lines(lvl,v.alive,31+i)),sc:1.3,sink:lvl>=9?2.6:lvl*.12,pitch:lvl>=9?-9:0,heel:lvl>=9?14:(r()-.5)*6,next:99,bob:r()*6,anch:1})})}
function buildScene(k,seed){const S={bufs:[],draws:[],up:null,sky:null};S.free=()=>freeBufs(S.bufs);
 const up=m=>{const b=RD.upload(m);S.bufs.push(b);return b},r=rng(seed*7+3),at=(ang,dist)=>[Math.sin(ang)*dist,-Math.cos(ang)*dist];
 if(k==="islands"){const spots=[[-.9,330,70,34],[-.35,520,120,60],[.25,410,85,40],[.9,600,140,48],[1.9,450,90,30],[2.8,560,110,44],[-2.3,380,60,26]];
  S.isl=[];for(const[a,dist,Rr,Ht]of spots){const[x,z]=at(a+(r()-.5)*.2,dist),sd=Math.floor(r()*1e6),ro=r()*6;S.draws.push([up(islandMesh(Rr,Ht,sd,Math.round(Rr/7))),M.ch(M.T(x,0,z),M.Ry(ro))]);S.isl.push({x,z,R:Rr,H:Ht,sd,ro})}
  const[x,z]=at(.6,150);S.draws.push([up(islandMesh(15,2.6,Math.floor(r()*1e6),5)),M.T(x,0,z)]);
  const[x2,z2]=at(-1.6,190);S.draws.push([up(rockMesh(9,14,Math.floor(r()*1e6))),M.T(x2,0,z2)])}
 if(k==="ice"){S.bergs=[];for(let i=0;i<11;i++){const a=r()*6.283,dist=120+r()*480,Rr=8+r()*34,Ht=Rr*(.5+r()*.7),[x,z]=at(a,dist);S.bergs.push({x,z,R:Rr,H:Ht});S.draws.push([up(bergMesh(Rr,Ht,Math.floor(r()*1e6))),M.ch(M.T(x,0,z),M.Ry(r()*6))])}
  const fl=[];for(let i=0;i<4;i++)fl.push(up(floeMesh(Math.floor(r()*1e6))));
  S.floes=[];for(let i=0;i<34;i++){const a=r()*6.283,dist=62+r()*130;S.floes.push({x:Math.cos(a)*dist,z:Math.sin(a)*dist,y:r()*6,s:.6+r()*1.1,b:fl[i%4]})}}
 if(k==="volcano"){const ang=Math.atan2(AR.gl[0],-AR.gl[2]),[x,z]=at(ang,470);ARP.x=x;ARP.z=z;S.draws.push([up(volcanoMesh(Math.floor(r()*1e6))),M.T(x,0,z)]);
  const[x2,z2]=at(ang+.55,380);S.draws.push([up(rockMesh(30,42,Math.floor(r()*1e6))),M.T(x2,0,z2)]);const[x3,z3]=at(ang-.7,330);S.draws.push([up(islandMesh(45,22,Math.floor(r()*1e6),0,1)),M.T(x3,0,z3)]);
  S.erupt=3;S.glow=0}
 if(k==="fleet"){S.fleet=[];const lv=[0,2,1,7,3,9,0,6,4,1,8,2,5,0,3,6],N=GFX.hi?16:10;
  for(let pr=0;pr<N/2;pr++){const a=-2.9+pr*(5.8/(N/2-1))+(r()-.5)*.25,dist=170+r()*430,[cx,cz]=at(a,dist),hd=a+Math.PI/2+(r()-.5)*.5,gap=34+r()*30,nx=Math.cos(hd),nz=-Math.sin(hd);
   for(const sd of[-1,1]){const i=pr*2+(sd>0?1:0),x=cx+nx*gap/2*sd,z=cz+nz*gap/2*sd,lvl=lv[i%lv.length],v={alive:[1,1,1,1,1,1],built:0};
    for(let j=0;j<6;j++)if(v.alive[j]&&WS.FALL[j]<=lvl)killSec(v,j);const sails=[];for(let j=0;j<6;j++)if(v.alive[j])sails[j]=up(WS.sails(j,lvl,9+i*7+j));
    S.fleet.push({x,z,yaw:hd+(r()-.5)*.12,band:i%2,lvl,alive:v.alive,sails,line:up(WS.lines(lvl,v.alive,9+i)),sc:1.25+r()*.25,sink:lvl>=9?3.2:lvl*.08,pitch:lvl>=9?-13:0,heel:lvl>=9?18:(r()-.5)*4,next:r()*4,bob:r()*6})}
   const A=S.fleet[S.fleet.length-2],B=S.fleet[S.fleet.length-1];A.foe=B;B.foe=A}}
 if(k==="moon"){S.fins=[];const fm=new W3.Mesh(),fc=[.035,.03,.03];fm.tri([0,0,-1.7],[0,2.5,.7],[0,0,1.3],fc);fm.tri([0,0,1.3],[0,2.5,.7],[0,0,-1.7],fc);fm.tri([0,0,1.3],[0,.9,2.2],[0,0,2.6],fc);fm.tri([0,0,2.6],[0,.9,2.2],[0,0,1.3],fc);const fb=up(fm);
  for(let i=0;i<7;i++){S.fins.push({r:55+r()*60,a:r()*6.283,w:(.07+r()*.07)*(r()<.5?-1:1),s:.38+r()*.17,ph:r()*6,i:S.draws.length});S.draws.push([fb,M.id()])}
  for(let i=0;i<5;i++){const a=r()*6.283,[x,z]=at(a,300+r()*240);S.draws.push([up(rockMesh(10+r()*14,22+r()*34,Math.floor(r()*1e6))),M.ch(M.T(x,0,z),M.Ry(r()*6))])}}
 if(k==="edge"){// the sea runs to a straight brink, endless both ways, and pours off it into the starry dark
  const ang=Math.atan2(AR.kd[0],-AR.kd[2]),D=230,f=[Math.sin(ang),-Math.cos(ang)],t=[Math.cos(ang),Math.sin(ang)],P=(l,d,y)=>[f[0]*d+t[0]*l,y,f[1]*d+t[1]*l],m=new W3.Mesh(),Lw=9000;
  S.edge={f,t,D};AR.w.edg=[f[0],f[1],D];
  for(let i=-40;i<40;i++){const l0=i*Lw/40,l1=(i+1)*Lw/40;
   m.quad(P(l0,D-28,.04),P(l1,D-28,.04),P(l1,D-2,.2),P(l0,D-2,.2),[.3,.34,.52],2);// the white race running to the brink
   m.quad(P(l0,D-2,.2),P(l1,D-2,.2),P(l1,D+.5,.1),P(l0,D+.5,.1),[1.3,1.4,1.8],2);// the lip
   for(let b=0;b<9;b++){const k=Math.pow(1-b/9,1.6),y0=.1-b*9,y1=-(b+1)*9,d0=D+.5+b*b*.25,d1=D+.5+(b+1)*(b+1)*.25;m.quad(P(l0,d0,y0),P(l1,d0,y0),P(l1,d1,y1),P(l0,d1,y1),[.9*k,.96*k,1.25*k],2)}}// the falls going down
  S.draws.push([up(m),M.id()])}
 if(k==="bones"){const ph=[r()*9,r()*9,r()*9],ang=Math.atan2(AR.gl[0],-AR.gl[2])+.75,[ix,iz]=at(ang,440);{const mm=mountainMesh(Math.floor(r()*1e6),ph);S.mtnG=mm.G;S.draws.push([up(mm),M.T(ix,0,iz)])}
  // the beach point that faces the battle, and the skeleton lying along it
  const d=Math.hypot(ix,iz),u=[-ix/d,-iz/d],al=Math.atan2(u[1],u[0]),rb=318*mtnSh(al,ph)-4,_m=(S.mtn={ix,iz,ph,al}),bx=ix+u[0]*rb,bz=iz+u[1]*rb,tn=[-u[1],u[0]];
  for(let i=0;i<3;i++){const a=ang+(r()-.5)*2.4+Math.PI*.9,[x,z]=at(a,380+r()*200);S.draws.push([up(rockMesh(8+r()*10,14+r()*20,Math.floor(r()*1e6))),M.T(x,0,z)])}}
 if(k==="port"){const ph=[r()*9,r()*9],ang=Math.atan2(AR.kd[0],-AR.kd[2])-.55,[ix,iz]=at(ang,440);S.draws.push([up(portMesh(Math.floor(r()*1e6),ph)),M.T(ix,0,iz)]);
  const d=Math.hypot(ix,iz),u0=Math.atan2(-iz/d,-ix/d),_p=(S.portI={ix,iz,ph,u0:Math.atan2(-iz/d,-ix/d)}),m=new W3.Mesh(),win=[2.3,1.15,.4],wd=[[.3,.2,.13],[.36,.32,.28],[.26,.17,.11],[.4,.35,.3]],roof=[[.3,.1,.07],[.2,.12,.09],[.12,.1,.1]];
  S.fires=[];S.smokes=[];S.blasts=[];
  const spot=(a,rr)=>{const k=portSh(a,ph);return[ix+Math.cos(a)*rr*k,portY(rr),iz+Math.sin(a)*rr*k]};
  for(let row=0;row<5;row++)for(let i=0;i<22;i++){const a=u0+(i/21-.5)*1.25+(r()-.5)*.02,rr=284-row*17-r()*4;if(r()<.12)continue;const p=spot(a,rr),w=8+r()*7,h=6+r()*9+(row>1?2:0),burn=r()<.2;
   m.at(M.ch(M.T(p[0],p[1]+h/2-.5,p[2]),M.Ry(Math.PI/2-a)),()=>{m.box(w,h,7,wd[(i+row)%4]);const rc=roof[(i*3+row)%3];
    m.at(M.T(0,h/2,0),()=>{m.tri([-w/2-.5,0,-3.8],[w/2+.5,0,-3.8],[0,4.2,-3.8],rc);m.tri([w/2+.5,0,3.8],[-w/2-.5,0,3.8],[0,4.2,3.8],rc);m.quad([-w/2-.5,0,3.8],[0,4.2,3.8],[0,4.2,-3.8],[-w/2-.5,0,-3.8],rc);m.quad([0,4.2,3.8],[w/2+.5,0,3.8],[w/2+.5,0,-3.8],[0,4.2,-3.8],rc)});
    for(let q=0;q<3;q++)if(r()<(burn?1:.55))m.bx((q-1)*w*.3,(r()-.3)*h*.3,-3.6,1.3,1.8,.2,burn?[3,1.3,.35]:win,2)});
   S.blasts.push([p[0],p[1]+h,p[2]]);if(burn&&S.fires.length<(GFX.hi?16:9))S.fires.push([p[0],p[1]+h+2,p[2]])}
  {const a=u0+.08,p=spot(a,232);m.at(M.ch(M.T(p[0],p[1],p[2]),M.Ry(Math.PI/2-a)),()=>{m.bx(0,9,0,14,18,26,[.42,.38,.33]);m.bx(0,22,12,8,26,8,[.42,.38,.33]);m.at(M.T(0,35,12),()=>m.cyl([0,0,0],[0,18,0],5.4,.2,8,[.16,.13,.12]));m.bx(0,24,7.9,2.5,4,.3,win,2)})}
  {const a=u0+.78,p=spot(a,292);m.at(M.ch(M.T(p[0],p[1]+7,p[2]),M.Ry(Math.PI/2-a)),()=>{m.box(54,16,34,[.38,.35,.31]);for(const[x,z]of[[-27,-17],[27,-17],[-27,17],[27,17]])m.cyl([x,-8,z],[x,19,z],7,6.4,10,[.36,.33,.29]);
    for(let q=-3;q<=3;q++)m.bx(q*7,4,-17.2,2.6,2.6,1,[.06,.05,.05]);m.bx(0,10,-14,10,4,6,[.3,.27,.24])});S.fort={p:[p[0],p[1]+12,p[2]],a,next:8}}
  for(const o of[-.3,.05,.38]){const a=u0+o,p0=spot(a,300),q=spot(a,300),dd=[-Math.cos(a),-Math.sin(a)];m.at(M.ch(M.T(p0[0]+dd[0]*30,1.6,p0[2]+dd[1]*30),M.Ry(Math.atan2(dd[0],dd[1]))),()=>{m.box(6,1.2,62,[.24,.16,.1]);for(let z=-28;z<=28;z+=8)for(const x of[-2.6,2.6])m.cyl([x,-6,z],[x,.6,z],.4,.4,5,[.18,.12,.08])})}
  S.draws.push([up(m),M.id()]);
  // columns of smoke over the town: the burning houses, lit red from below, and thick black above
  const cs=GFX.hi?6:4;for(let i=0;i<cs;i++){const a=u0+(i/(cs-1)-.5)*1.05,p=spot(a,250-r()*30);S.smokes.push([p[0],p[1]+14,p[2]])}
  mkWrecks(S,up,r,[[spot(u0-.2,330),7],[spot(u0+.25,336),9],[spot(u0+.5,322),6]])}
 if(k==="glow"){for(let i=0;i<7;i++){const a=r()*6.283,[x,z]=at(a,170+r()*260);S.draws.push([up(rockMesh(6+r()*10,14+r()*26,Math.floor(r()*1e6))),M.ch(M.T(x,0,z),M.Ry(r()*6.283))])}S.chime=4}
 sceneDetail(k,S,up,r,at);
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
 const S=ARX;if(!S)return;detailUpdate(S,dt);moonUpdate(S);
 if(S.fleet)for(const s of S.fleet){const hd=[-Math.sin(s.yaw),-Math.cos(s.yaw)],sp=s.anch?0:s.lvl>=9?.15:1.1;s.x+=hd[0]*sp*dt;s.z+=hd[1]*sp*dt;
  if(s.lvl>=6&&Math.random()<dt*7){const m=fleetM(s),fp=WS.FIRES[Math.floor(Math.random()*4)],q=M.ap(m,[fp[0]+(Math.random()-.5),fp[1]+1,fp[2]]);AP.push({p:q,v:[(Math.random()-.5)*.6,3+Math.random()*2,(Math.random()-.5)*.6],life:1.2,max:1.2,sz:2.4,grow:-.6,g:0,k:"fire"});
   if(Math.random()<.35)AP.push({p:V.add(q,[0,3,0]),v:[.6,2.2,0],life:16,max:16,sz:4,grow:2.2,g:-.02,k:"smoke",sd:Math.random(),c:[.09,.075,.065]})}
  if(s.lvl<9&&!s.anch){s.next-=dt;if(s.next<=0){s.next=2+Math.random()*5;const m=fleetM(s),rx=M.dir(m,[1,0,0]),side=s.foe?(rx[0]*(s.foe.x-s.x)+rx[2]*(s.foe.z-s.z)>0?1:-1):Math.random()<.5?-1:1,n=3+Math.floor(Math.random()*5);
   for(let k=0;k<n;k++){const z=WS.PORTS[k%WS.PORTS.length],q=M.ap(m,[side*(HX(z,I.PY)+.6),I.PY,z]),d=M.dir(m,[side,0,0]);AP.push({p:q,v:[0,0,0],life:.14+k*.06,max:.14+k*.06,sz:5,grow:0,g:0,k:"flash",dl:k*.06});
    AP.push({p:V.add(q,V.sc(d,2)),v:V.add(V.sc(d,3),[0,.4,0]),life:9,max:9,sz:2.5,grow:1.6,g:-.03,k:"smoke",sd:Math.random(),c:[.42,.4,.38],dl:k*.06})}
   const e=CAM?CAM.eye:[0,0,0],dd=Math.hypot(s.x-e[0],s.z-e[2]);boom(.05+14/dd,dd/343);
   const tg=s.foe&&s.foe.lvl<9?s.foe:S.fleet[Math.floor(Math.random()*S.fleet.length)],sp_=s.foe?22:40;if(tg!==s&&s.foe&&Math.random()<.4){const hp=V.add(M.ap(fleetM(tg),[0,4,0]),[0,0,0]);for(let j=0;j<5;j++)AP.push({p:[hp[0]+(Math.random()-.5)*4,hp[1]+Math.random()*3,hp[2]+(Math.random()-.5)*4],v:[(Math.random()-.5)*3,2+Math.random()*4,(Math.random()-.5)*3],life:.9,max:.9,sz:3+Math.random()*2,grow:-.5,g:0,k:"fire",dl:.7+j*.08});AP.push({p:V.add(hp,[0,2,0]),v:[.5,2,0],life:10,max:10,sz:4,grow:2,g:-.02,k:"smoke",sd:Math.random(),c:[.3,.28,.26],dl:.8})}
   if(tg!==s)for(let k=0;k<3;k++){const p=[tg.x+(Math.random()-.5)*sp_,0,tg.z+(Math.random()-.5)*sp_];for(let j=0;j<10;j++)AP.push({p:[...p],v:[(Math.random()-.5)*3,6+Math.random()*8,(Math.random()-.5)*3],life:1.6,max:1.6,sz:.9,grow:.6,g:9,k:"spray",dl:.6+k*.15})}}}}
 if(S.fins)for(const f of S.fins){f.a+=f.w*dt;const x=OC[0]+Math.cos(f.a)*f.r,z=OC[1]+Math.sin(f.a)*f.r,dx=-Math.sin(f.a)*Math.sign(f.w),dz=Math.cos(f.a)*Math.sign(f.w),y=waveH(x,z,time)-.4+.25*Math.sin(time*.8+f.ph);
  S.draws[f.i][1]=M.ch(M.T(x,y,z),M.Ry(Math.atan2(-dx,-dz)),M.S(f.s,f.s,f.s));if(Math.random()<dt*4)AP.push({p:[x,0,z],v:[0,0,0],life:2.4,max:2.4,sz:.5+Math.random()*.4,grow:.5,g:0,k:"foam",sd:Math.random()})}
 if(AR.scen==="port"){const hi=GFX.hi;
  for(const q of S.fires||[])if(Math.random()<dt*(hi?6:3.5))AP.push({p:[q[0]+(Math.random()-.5)*5,q[1],q[2]+(Math.random()-.5)*5],v:[(Math.random()-.5)*.8,4+Math.random()*3,(Math.random()-.5)*.8],life:1.3,max:1.3,sz:4+Math.random()*3,grow:-.8,g:0,k:"fire"});
  for(const q of S.smokes||[])if(Math.random()<dt*(hi?1.8:1.1)){const red=Math.random()<.4;AP.push({p:[q[0]+(Math.random()-.5)*14,q[1]+Math.random()*6,q[2]+(Math.random()-.5)*14],v:[1.6+Math.random()*1.2,6+Math.random()*3,(Math.random()-.5)*1.2],life:32,max:32,sz:22+Math.random()*12,grow:6,g:-.03,k:"smoke",sd:Math.random(),c:red?[.26,.05,.03]:[.03,.026,.026],hot:1})}
  const F=S.fort;if(F){F.next-=dt;if(F.next<=0){F.next=8+Math.random()*9;const sea=[-Math.cos(F.a),-Math.sin(F.a)],sd=[-sea[1],sea[0]];
   for(let k=0;k<4;k++){const q=[F.p[0]+sea[0]*18+sd[0]*(k-1.5)*7,F.p[1]-6,F.p[2]+sea[1]*18+sd[1]*(k-1.5)*7];AP.push({p:q,v:[0,0,0],life:.2,max:.2,sz:7,grow:0,g:0,k:"flash",dl:k*.12});AP.push({p:q,v:[sea[0]*3,.6,sea[1]*3],life:10,max:10,sz:4,grow:2,g:-.03,k:"smoke",sd:Math.random(),c:[.42,.4,.38],dl:k*.12})}
   const e=CAM?CAM.eye:[0,0,0],dd=Math.hypot(F.p[0]-e[0],F.p[2]-e[2]);boom(.05+16/dd,dd/343);
   for(let k=0;k<4;k++){const L=110+Math.random()*120,o=(Math.random()-.5)*60,c=[F.p[0]+sea[0]*L+sd[0]*o,0,F.p[2]+sea[1]*L+sd[1]*o];for(let j=0;j<12;j++)AP.push({p:[...c],v:[(Math.random()-.5)*3,7+Math.random()*8,(Math.random()-.5)*3],life:1.7,max:1.7,sz:1,grow:.6,g:9,k:"spray",dl:1.4+k*.12})}}}}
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
// the World's Edge curtain: spray boiling up off the brink in a wall that runs to both horizons, laid out round wherever the camera is
function edgeWall(pq){const E=ARX&&ARX.edge;if(!E)return;const ce=CAM?CAM.eye:[0,0,0],b=Math.round((ce[0]*E.t[0]+ce[2]*E.t[1])/40),hs=(c,k)=>{const x=Math.sin(c*12.9898+k*78.233)*43758.5453;return x-Math.floor(x)};
 const ROW=[[0,26,.3],[7,36,.2],[16,50,.11],[29,66,.055],[46,86,.025]];
 for(let c=b-24;c<b+24;c++)for(let k=0;k<ROW.length;k++){const h=hs(c,k),[y0,sz,al]=ROW[k],l=c*40+(h-.5)*16+Math.sin(time*.04+h*6)*6,d=E.D+8+k*6,p=[E.f[0]*d+E.t[0]*l,y0+Math.sin(time*.15+h*9)*2,E.f[1]*d+E.t[1]*l];
  const f=Math.exp(-Math.hypot(p[0]-ce[0],p[2]-ce[2])*AR.fog),T=[.72+h*.06,.76+h*.06,.98],cc=T.map((x,i)=>AR.fogc[i]+(x-AR.fogc[i])/f);pq(p,sz*(.9+h*.25),0,cc,1,al*(.88+.12*Math.sin(time*.25+h*7)))}
 for(let c=b-24;c<b+24;c++){const h=hs(c,9),l=c*40,p=[E.f[0]*(E.D+2)+E.t[0]*l,2+h*2,E.f[1]*(E.D+2)+E.t[1]*l];pq(p,26+h*14,0,[.7,.78,1],1,-.2)}}
function sceneParticles(pq){sigParticles(pq);edgeWall(pq);detailFx(pq);for(const p of AP){if(p.dl&&p.max-p.life<p.dl)continue;const a=c01(p.life/p.max),in_=c01((p.max-p.life)*2);switch(p.k){
  case"fire":pq(p.p,p.sz*1.15,0,lerp3([.5,.3,.25],[1,1,1],Math.min(1,a*1.4)),4.47+(p.max*37%1)*.4,-(.3+.6*a));break;
  case"flash":pq(p.p,p.sz*(.6+.4*a),0,[1,.7,.35],1,-.95*a);break;
  case"bomb":pq(p.p,p.sz,0,[1,.45,.12],1,-.9*Math.min(1,a*2));break;
  case"smoke":{let c=p.c;if(p.hot){const v=ARX?ARX.glow||0:0;c=lerp3([.5,.16,.05],c,c01((p.max-p.life)/6-v*.3))}pq(p.p,p.sz,0,c,5+p.sd*.9,a*in_*.6);break}
  case"veil":pq(p.p,p.sz,0,[.9,.95,1.2],3+p.sd*.9,.3*a*c01((p.max-p.life)/3));break;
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
 if(s==="bones"||s==="islands"){// a flock crosses low over the ships: crows at dusk, gulls in the cove
  // a real flock in the world: gulls wheel round above the ships, crows cross the whole battle in a loose cloud
  const gull=s==="islands",ids=Object.keys(LAY),C=[OC[0],OC[1]],R0=ids.length?ids.reduce((t,id)=>t+Math.hypot(LAY[id].x-C[0],LAY[id].z-C[1]),0)/ids.length:40,B=[];
  const f=CAM?V.nz([CAM.tgt[0]-CAM.eye[0],0,CAM.tgt[2]-CAM.eye[2]]):[0,0,1],dir=Math.random()<.5?[-f[2],0,f[0]]:[f[2],0,-f[0]];
  for(let i=0;i<(gull?11:24);i++)B.push({r:R0*(.55+Math.random()*.8),a0:Math.random()*6.283,w:(.16+Math.random()*.1)*(Math.random()<.5?-1:1),h:gull?9+Math.random()*7:7+Math.random()*4,o:[(Math.random()-.5)*14,(Math.random()-.5)*4,(Math.random()-.5)*10],ph:Math.random()*6.28,f:gull?4+Math.random()*1.5:8+Math.random()*3,gl:Math.random()*9});
  const T=CAM?CAM.tgt:[C[0],0,C[1]];SIG.birds={t0:time,dur:gull?26:15,gull,B,C:gull?C:[T[0],T[2]],dir,L:gull?0:150};
  if(gull){for(let k=0;k<4;k++)tone(1200+Math.random()*500,.22,"sine",.014,.7,1.5+k*.7)}else for(let k=0;k<5;k++)nz(.16,.05,"bandpass",900,600,4,1+k*.5+Math.random()*.3)}
 else if(s==="edge"){const F=CAM?V.nz(V.sub(CAM.tgt,CAM.eye)):[0,0,-1];SIG.star={t0:rt,az:Math.atan2(F[0],-F[2])+(Math.random()-.5)*.6,el:.13+Math.random()*.07,daz:(Math.random()<.5?-1:1)*(.22+Math.random()*.08),del:-.07-Math.random()*.03};tone(1568,2.4,"sine",.008,1,.1);tone(2093,1.8,"sine",.005,1,.4)}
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
  bigBlast(q)}
 else if(s==="moon"){if(force)startEclipse()}// the eclipse is not a regular moment: see moonUpdate
 else if(s==="port"&&ARX&&ARX.blasts){// the harbour powder store goes up
  const E=CAM?CAM.eye:[0,0,0],[,,fw]=sigView(1,0),B=ARX.blasts.slice().sort((a,b)=>{const va=((a[0]-E[0])*fw[0]+(a[2]-E[2])*fw[2])/Math.hypot(a[0]-E[0],a[2]-E[2]),vb=((b[0]-E[0])*fw[0]+(b[2]-E[2])*fw[2])/Math.hypot(b[0]-E[0],b[2]-E[2]);return vb-va});
  const q=B[Math.floor(Math.random()*Math.min(8,B.length))];bigBlast(q);ARX.fires.push([q[0],q[1]+1,q[2]])}
 else if(s==="glow"){// something vast glides under the ships, lighting the water as it passes
  const[vx,vz,f]=sigView(48+Math.random()*20,0),sd=Math.random()<.5?-1:1,dx=-f[2]*sd,dz=f[0]*sd;SIG.deep={t0:time,dur:16,p0:[vx-dx*85,vz-dz*85],d:[dx,dz],sp:10.5};tone(55,6,"sine",.05,.8);tone(82,5,"sine",.02,.9,1.5)}}
function bigBlast(q){const e=CAM?CAM.eye:[0,0,0],dd=Math.hypot(q[0]-e[0],q[2]-e[2]);boom(.4+30/dd,dd/343);boom(.25+20/dd,dd/343+.25);
  AP.push({p:q,v:[0,0,0],life:.9,max:.9,sz:130,grow:0,g:0,k:"flash"});flash=Math.max(flash,.35);
  for(let i=0;i<60;i++){const b=Math.random()*6.283,sp=5+Math.random()*16;AP.push({p:[...q],v:[Math.cos(b)*sp,5+Math.random()*20,Math.sin(b)*sp],life:1.2+Math.random()*1.6,max:2.8,sz:11+Math.random()*12,grow:5,g:1,k:"fire"})}
  for(let i=0;i<14;i++)AP.push({p:[q[0]+(Math.random()-.5)*8,q[1]+4,q[2]+(Math.random()-.5)*8],v:[(Math.random()-.5)*3,7+Math.random()*7,(Math.random()-.5)*3],life:1.6,max:1.6,dl:.5+Math.random()*.5,sz:14+Math.random()*8,grow:4,g:.4,k:"fire"});
  for(let i=0;i<30;i++){const b=Math.random()*6.283,sp=8+Math.random()*20;AP.push({p:[...q],v:[Math.cos(b)*sp,12+Math.random()*26,Math.sin(b)*sp],life:3+Math.random()*2,max:5,sz:.9+Math.random(),grow:0,g:9.8,k:"bomb"})}
  for(let i=0;i<12;i++)AP.push({p:V.add(q,[(Math.random()-.5)*10,4+Math.random()*10,(Math.random()-.5)*10]),v:[1+Math.random(),5+Math.random()*4,(Math.random()-.5)],life:30,max:30,sz:14,grow:3.4,g:-.03,k:"smoke",sd:Math.random(),c:[.08,.065,.055]})}
// Blood Moon eclipse: about half of all matches, once, somewhere in the first two minutes; lasts about half a minute
let ECL=0,ECLK=0,ECLS=null;
function startEclipse(){ECLS={t0:time,dur:34};tone(41,11,"sine",.05,.8);tone(61.7,10,"sine",.025,.9,2)}
function moonUpdate(S){if(AR.scen!=="moon"){if(ECLS){ECLS=null;ECL=0}return}
 const e=(typeof ST!=="undefined"&&ST&&ST.ph&&ST.ph!=="lobby")?ST.e:null;if(e!=null&&e!==S.eclE){S.eclE=e;S.eclAt=e%2===0?time+45+(e>>>1)%60:null}if(S.eclAt&&time>=S.eclAt){S.eclAt=null;startEclipse()}
 if(ECLS){const u=(time-ECLS.t0)/ECLS.dur;if(u>=1){ECLS=null;ECL=0}else{const off=u<.24?1-u/.24:u<.76?0:(u-.76)/.24;ECLK=u<.5?off:-off;const c=c01(1-off*1.15);ECL=c*c*(3-2*c)}}
 const A=AR;if(!A._b)A._b={key:[...A.key],amb:[...A.amb],hz:[...A.hz],fogc:[...A.fogc],skyM:[...A.w.skyM],skyT:[...A.w.skyT],glint:[...A.w.glint],deep:[...A.w.deep],rays:A.rays&&[...A.rays]};
 const B=A._b,E=ECL,sc=(v,k)=>v.map(x=>x*k);A.key=sc(B.key,1-.96*E);A.amb=sc(B.amb,1-.82*E);A.hz=sc(B.hz,1-.85*E);A.fogc=sc(B.fogc,1-.85*E);
 A.w.skyM=sc(B.skyM,1-.9*E);A.w.skyT=sc(B.skyT,1-.9*E);A.w.glint=sc(B.glint,1-.95*E);A.w.deep=sc(B.deep,1-.5*E);if(B.rays)A.rays=sc(B.rays,1-.95*E)}
// the lighthouse beam lights whatever ship it sweeps across
function beamLights(L,ids){const B=ARX&&ARX.beam;if(!B)return;const a=time*.55,d=[Math.cos(a),Math.sin(a)],k=1+2.5*ECL;
 for(const id of ids){if(L.length>=5)break;const m=shipM(id);if(!m)continue;const q=M.ap(m,[0,6,0]),vx=q[0]-B.p[0],vz=q[2]-B.p[2],dl=Math.hypot(vx,vz),c=(vx*d[0]+vz*d[1])/dl;if(c<.984)continue;const w=(c-.984)/.016;
  L.push([[q[0]-vx/dl*7,q[1]+5,q[2]-vz/dl*7],[16*w*k,13*w*k,9*w*k]])}}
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
