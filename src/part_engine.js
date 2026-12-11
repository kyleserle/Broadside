// ---------------- canvases + 3D
// the pixel dither runs on the GPU when it can (DQ). The finished 640x360 frame is uploaded as a texture, resampled smoothly to the dither grid
// (about 960 dots across), and quantised there with a 4x4 Bayer matrix, 12 levels a channel. The grid is then blown up to the screen by a whole
// number of pixels, so every dither dot is the same size (uneven scaling is what turns ordered dither into a checkerboard).
const DGW=SP.dgw;let DLV=SP.lv;const DAMP=.96;let DGP=1,DGX=RW,DGY=RH;
function dgSize(){DGP=Math.max(1,Math.round(cv.width/DGW));DGX=Math.ceil(cv.width/DGP);DGY=Math.ceil(cv.height/DGP)}
const DQ=window.__cpuDither?null:(()=>{try{const c=document.createElement("canvas");c.width=RW;c.height=RH;
 const gl=c.getContext("webgl",{antialias:false,alpha:false,depth:false,stencil:false,premultipliedAlpha:false,preserveDrawingBuffer:false});if(!gl)return null;
 const sh=(t,src)=>{const x=gl.createShader(t);gl.shaderSource(x,src);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(x));return x},p=gl.createProgram();
 gl.attachShader(p,sh(gl.VERTEX_SHADER,"attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}"));
 gl.attachShader(p,sh(gl.FRAGMENT_SHADER,`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D T;uniform vec3 G,S,SC;uniform vec2 Z;uniform float N,Q,L,B;
float q(float v,float t){return clamp(floor(v*L+t*${DAMP}+.5),0.,L)/L;}
float lu(vec3 c){return dot(c,vec3(.3,.55,.15));}
void main(){float x=floor(gl_FragCoord.x),y=Z.y-1.-floor(gl_FragCoord.y),x1=mod(x,2.),y1=mod(y,2.),x2=mod(floor(x*.5),2.),y2=mod(floor(y*.5),2.);
 float t=(8.*abs(x1-y1)+4.*y1+2.*abs(x2-y2)+y2)/16.-.47;t+=(fract(sin(dot(vec2(x,y)+N,vec2(12.9898,78.233)))*43758.5453)-.5)*Q;
 vec2 uv=vec2((x+.5)/Z.x,(y+.5)/Z.y),ar=vec2(Z.x/Z.y,1.);vec3 c=texture2D(T,uv).rgb;${SP.ca?"c.r=texture2D(T,uv+(uv-.5)*${SPf(.007*SP.ca)}).r;c.b=texture2D(T,uv-(uv-.5)*${SPf(.007*SP.ca)}).b;":""}
 // god rays: bright sky near the sun or moon, smeared back along the line to it, so masts, sails and arms cut shafts through the light
 if(S.z>0.){vec2 d=(S.xy-uv)/28.,p=uv;float acc=0.,w=1.;for(int i=0;i<28;i++){p+=d;float l=lu(texture2D(T,p).rgb);acc+=smoothstep(.42,.85,l)*(1.-smoothstep(.0,.6,length((p-S.xy)*ar)))*w;w*=.95;}
  c+=SC*acc*S.z*.065*(1.-smoothstep(.1,1.3,length((S.xy-uv)*ar)));}
 // a soft bloom round the brightest things (flashes, fires, the sun on the water)
 if(B>0.){vec3 bl=vec3(0.);for(int i=0;i<8;i++){float a=float(i)*.785+.39;vec2 o=vec2(cos(a),sin(a))*vec2(5.,5.)/Z;vec3 s=texture2D(T,uv+o).rgb+texture2D(T,uv+o*2.2).rgb*.6;bl+=s*smoothstep(.62,1.,lu(s)*.6);}c+=bl*B*.028${SP.halo?`*(1.+${SPf(SP.halo*1.6)})*vec3(1.,.62,.42)`:""};}
 // the grade: a gentle filmic S-curve, cool shadows and warm highlights
 c=clamp(c,0.,1.);float k=lu(c);c=mix(c,c*c*(3.-2.*c),.22);c+=vec3(-.012,.002,.018)*(1.-smoothstep(0.,.35,k))+vec3(.02,.008,-.016)*smoothstep(.5,1.,k);
 {vec3 c0=c;${["","{float k=lu(c);c=mix(vec3(k),c,.8);c+=vec3(-.016,.008,.012)*(1.-smoothstep(0.,.4,k))+vec3(.035,.012,-.03)*smoothstep(.45,1.,k);c=c*.975+.012;}","{float k=lu(c);c=mix(vec3(k),c,.42)*vec3(1.07,.98,.82);c=clamp(c,0.,1.);c=mix(c,c*c*(3.-2.*c),.3);c=c*.9+.045*vec3(1.,.9,.75);}","{float k=lu(c);c=mix(vec3(k),c,1.12);c+=vec3(.025,-.006,.035)*(1.-smoothstep(0.,.35,k));c=clamp(c,0.,1.);c=mix(c,c*c*(3.-2.*c),.25);}"][SP.grade]}c=mix(c0,c,${SPf(SP.gs==null?1:SP.gs)});}${SP.g2?`{vec3 c1=c;{float k=lu(c);c=mix(vec3(k),c,.8);c+=vec3(-.016,.008,.012)*(1.-smoothstep(0.,.4,k))+vec3(.035,.012,-.03)*smoothstep(.45,1.,k);c=c*.975+.012;}c=mix(c1,c,${SPf(SP.g2)});}`:""}
 ${SP.out?`{vec2 tx=1.5/vec2(${RW}.,${RH}.);float e=abs(lu(texture2D(T,uv+vec2(tx.x,0.)).rgb)-lu(texture2D(T,uv-vec2(tx.x,0.)).rgb))+abs(lu(texture2D(T,uv+vec2(0.,tx.y)).rgb)-lu(texture2D(T,uv-vec2(0.,tx.y)).rgb));c*=1.-smoothstep(.1,.3,e)*${SPf(.65*SP.out)};}`:""}
 ${SP.vig?`c*=1.-${SPf(SP.vig)}*smoothstep(.55,1.35,length((uv-.5)*vec2(1.25,1.)*1.6));`:""}
 ${SP.scan?`c*=1.-${SPf(SP.scan)}*mod(y,2.);`:""}
 ${SP.hatch?`{float k=lu(clamp(c,0.,1.)),h1=abs(fract((x+y)/7.)-.5)*2.-.5,h2=abs(fract((x-y)/7.)-.5)*2.-.5;t=mix(t,k<.22?min(h1,h2):h1,.8);}`:""}
 c=clamp(c,0.,1.);
 gl_FragColor=vec4(q(c.r*G.r,t),q(c.g*G.g,t),q(c.b*G.b,t),1.);}`));
 gl.bindAttribLocation(p,0,"a");gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))return null;gl.useProgram(p);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
 gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
 gl.uniform1i(gl.getUniformLocation(p,"T"),0);const uS=gl.getUniformLocation(p,"S"),uSC=gl.getUniformLocation(p,"SC"),uB=gl.getUniformLocation(p,"B"),uZ=gl.getUniformLocation(p,"Z"),uG=gl.getUniformLocation(p,"G"),uN=gl.getUniformLocation(p,"N"),uQ=gl.getUniformLocation(p,"Q"),uL=gl.getUniformLocation(p,"L");
 return{run(src,G,n,g,sun,sc,bl){if(gl.isContextLost())return null;if(c.width!==DGX||c.height!==DGY){c.width=DGX;c.height=DGY}gl.viewport(0,0,DGX,DGY);gl.uniform2f(uZ,DGX,DGY);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);gl.uniform3f(uG,G[0],G[1],G[2]);gl.uniform1f(uN,n);gl.uniform1f(uQ,g);gl.uniform1f(uL,DLV);gl.uniform3fv(uS,sun||[0,0,0]);gl.uniform3fv(uSC,sc||[0,0,0]);gl.uniform1f(uB,bl||0);gl.drawArrays(gl.TRIANGLES,0,3);return c}}}catch(e){return null}})();
const off=document.createElement("canvas");off.width=RW;off.height=RH;const o=off.getContext("2d");o.setTransform(RS,0,0,RS,0,0);
const glc=document.createElement("canvas");glc.width=RW;glc.height=RH;
const cv=$('c'),ctx=cv.getContext("2d");let S=1;
function size(){const d=Math.min(2,devicePixelRatio||1);cv.width=Math.round(cv.clientWidth*d);cv.height=Math.round(cv.clientHeight*d);S=cv.width/LW;dgSize()}
new ResizeObserver(size).observe(cv);size();
let RD=null;try{RD=W3.renderer(glc)}catch(e){console.error(e)}
// GPU meshes for each ship design, built the first time that design is needed
// hull and spar buffers per ship design and hull wood, built on first use
// deck stores: barrels, crates and a shot rack at the foot of each mast that stands on the main deck (every design gets the same kit)
function dress(S,m){const I=S.info,y=I.DECK,BR=[.34,.21,.1],HP=[.1,.09,.08],CR=[.42,.3,.16],CS=[.22,.15,.08],IR=[.08,.08,.09];
 const bar=(x,z,s)=>m.at(M.T(x,y,z),()=>{m.lathe([[0,0],[.25*s,0],[.3*s,.2*s],[.32*s,.4*s],[.3*s,.6*s],[.25*s,.8*s],[0,.8*s]],8,BR);for(const h of[.12,.68])m.at(M.T(0,h*s,0),()=>m.lathe([[.29*s,0],[.32*s,.02],[.32*s,.07],[.29*s,.09]],8,HP))});
 const crate=(x,z,w,h,d,a)=>m.at(M.ch(M.T(x,y,z),M.Ry(a)),()=>{m.bx(0,h/2,0,w,h,d,CR);m.bx(0,h-.02,0,w+.03,.05,d+.03,CS);m.bx(0,.04,0,w+.03,.08,d+.03,CS)});
 (S.MAST||[]).forEach((A,i)=>{if((A.base!=null&&A.base!==I.DECK)||A.z<I.ZB+5||A.z>I.ZS-4)return;const z=A.z+1.35,sd=i%2?1:-1;
  bar(sd*1.05,z,1);bar(sd*1.62,z+.15,.95);bar(sd*1.3,z+.62,.9);crate(-sd*1.25,z+.1,.8,.62,.7,.3*sd);crate(-sd*1.2,z+.05,.55,.42,.5,-.4*sd+.1);
  for(let k=0;k<6;k++)m.at(M.T(-sd*(1.05+(k%3)*.19),y+.47+Math.floor(k/3)*.15,z+.55+(k>2?.09:0)),()=>m.sphere(.085,3,IR))});}
const SBUF={};function shipBuf(t,w){w=w||0;const key=t+"|"+w;if(SBUF[key])return SBUF[key];const S=SHIPT[t]||WS;
 return SBUF[key]=withWood(S,w,()=>({hull:S.BAND.map(c=>{const m=S.hull(c);dress(S,m);return RD.upload(m)}),spar:S.SEC.map((s,i)=>RD.upload(S.spars(i)))}))}
// the same hull with the gun ports battened down (lids off, guns run in), built when a ship first braces
function shutHull(t,w,band){const B=shipBuf(t,w);if(!B.hullS){const S=SHIPT[t]||WS;B.hullS=withWood(S,w||0,()=>{globalThis.SHUT_PORTS=1;try{return S.BAND.map(c=>{const m=S.hull(c);dress(S,m);return RD.upload(m)})}finally{globalThis.SHUT_PORTS=0}})}return B.hullS[band]}
// your ship and colours, remembered between visits
let MYHULL=0,MYCZ=DEFCZ,MYNAME="";try{MYHULL=+localStorage.getItem("bs-ship")||0;MYNAME=cleanName(localStorage.getItem("bs-name")||"");MYCZ=cleanCz(JSON.parse(localStorage.getItem("bs-cz")||"null"))}catch(e){}if(!SHIPT[MYHULL])MYHULL=0;
const I=WS.info,HX=WS.hx,mkM=f=>{const m=new W3.Mesh();f(m);return m};
const BUF=RD?{hull:[RD.upload(WS.hull(WS.C.ochre)),RD.upload(WS.hull(WS.C.red))],spar:WS.SEC.map((s,i)=>RD.upload(WS.spars(i))),water:RD.upload(W3.water()),flag:[RD.upload(WS.flags(0,0),true),RD.upload(WS.flags(0,1),true)],
 deb:[mkM(m=>m.box(1.3,.09,.3,[.42,.3,.18])),mkM(m=>m.box(.75,.05,.08,[.66,.52,.34])),mkM(m=>m.box(.45,.34,.3,[.28,.19,.11])),mkM(m=>m.lathe([[0,-.35],[.22,-.35],[.27,0],[.22,.35],[0,.35]],8,[.36,.23,.12])),
  mkM(m=>m.cyl([-1.1,0,0],[1.1,0,0],.1,.08,6,[.46,.34,.2])),mkM(m=>m.box(1.2,.1,.3,[.08,.075,.07])),mkM(m=>m.box(.9,.26,.32,[.6,.57,.5]))].map(m=>RD.upload(m))}:null;
// particles drawn in 3D with the scene's depth buffer, so ships hide what is behind them
const PR=RD?(()=>{const gl=RD.gl,sh=(t,src)=>{const o=gl.createShader(t);gl.shaderSource(o,src);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o};
 const pp=gl.createProgram();gl.attachShader(pp,sh(gl.VERTEX_SHADER,`attribute vec3 aP,aO;attribute vec4 aC;attribute float aA;uniform mat4 uVP;uniform vec3 uR,uU;uniform float uMin;varying vec2 vO;varying vec4 vC;varying float vA;
void main(){vO=aO.xy;vC=aC;vA=aA;vec4 c=uVP*vec4(aP,1.);float s=max(abs(aO.z),c.w*uMin),st=aC.w>3.95&&aC.w<4.95?1.9:1.;vec3 p=aO.z<0.?aP+vec3(aO.x,0.,aO.y)*s:aP+(uR*aO.x+uU*aO.y*st)*s+uU*s*(st-1.)*.6;gl_Position=uVP*vec4(p,1.);}`));
 gl.attachShader(pp,sh(gl.FRAGMENT_SHADER,`precision mediump float;varying vec2 vO;varying vec4 vC;varying float vA;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){float d=dot(vO,vO),f=1.,w=vC.w;vec3 cc=vC.rgb;
 if(w>4.95){if(d>1.)discard;float sd=fract(w)*97.;vec2 q=vO*1.5+sd;float n=vn(q)*.5+vn(q*2.03-sd)*.3+vn(q*4.1+sd*.5)*.2;f=smoothstep(0.,.38,(1.-sqrt(d))*1.3-(1.-n)*.82);cc*=.7+.55*n*(.65+.35*vO.y);}
 else if(w>4.45){float t=(vO.y+1.)*.5,wd=mix(1.05,.16,t);float q=(vO.x*vO.x)/(wd*wd)+vO.y*vO.y,sd=(w-4.45)*160.;float n=vn(vec2(vO.x*2.6+sd,vO.y*1.7-sd*.7))*.65+vn(vec2(vO.x*5.3-sd,vO.y*4.-sd))*.35;float ht=(1.-q)*1.3-n*.62-t*.2;if(ht<.06)discard;
  cc=(ht>.66?vec3(1.,.94,.66):ht>.44?vec3(1.,.7,.22):ht>.24?vec3(.94,.36,.07):vec3(.52,.11,.03))*vC.rgb;}
 else if(w>3.95){float t=(vO.y+1.)*.5,wd=mix(1.,.28,t*t);float q=(vO.x*vO.x)/(wd*wd)+vO.y*vO.y;if(q>1.)discard;f=pow(1.-q,1.3)*(.75+.5*vn(vO*3.+w*40.));}
 else if(w>2.5){if(d>1.)discard;float sd=fract(w)*97.,n=vn(vO*2.3+sd)*.62+vn(vO*5.1-sd)*.38;f=clamp((1.-d)*(.25+1.25*n)*1.4-.15,0.,1.);}
 else if(w>.5){if(d>1.)discard;if(w<1.5)f=(1.-d)*(1.-d);}
 float a=abs(vA)*f;gl_FragColor=vec4(cc*a,vA<0.?0.:a);}`));
 ["aP","aO","aC","aA"].forEach((n,i)=>gl.bindAttribLocation(pp,i,n));gl.linkProgram(pp);if(!gl.getProgramParameter(pp,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(pp));
 const U={};for(const n of["uVP","uR","uU","uMin"])U[n]=gl.getUniformLocation(pp,n);const B=[0,1,2,3].map(()=>gl.createBuffer()),CO=[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]];let cap=0,aP,aO,aC,aA;
 // L: [x,y,z, size, flat?, r,g,b, shape(0 square,1 soft,2 disc,3 puff,3.96 flame,4.5 banded flame,5 billow), alpha(<0 = additive), dist]
 return{draw(L,vp,r,u,mn){const n=L.length;if(!n)return;if(n*6>cap){cap=n*6+1200;aP=new Float32Array(cap*3);aO=new Float32Array(cap*3);aC=new Float32Array(cap*4);aA=new Float32Array(cap)}
  let v=0;for(const q of L)for(const c of CO){aP[v*3]=q[0];aP[v*3+1]=q[1];aP[v*3+2]=q[2];aO[v*3]=c[0];aO[v*3+1]=c[1];aO[v*3+2]=q[4]?-q[3]:q[3];aC[v*4]=q[5];aC[v*4+1]=q[6];aC[v*4+2]=q[7];aC[v*4+3]=q[8];aA[v]=q[9];v++}
  const prev=gl.getParameter(gl.CURRENT_PROGRAM);gl.useProgram(pp);gl.uniformMatrix4fv(U.uVP,false,new Float32Array(vp));gl.uniform3fv(U.uR,r);gl.uniform3fv(U.uU,u);gl.uniform1f(U.uMin,mn);
  [[aP,3],[aO,3],[aC,4],[aA,1]].forEach(([arr,k],i)=>{gl.bindBuffer(gl.ARRAY_BUFFER,B[i]);gl.bufferData(gl.ARRAY_BUFFER,arr.subarray(0,v*k),gl.DYNAMIC_DRAW);gl.vertexAttribPointer(i,k,gl.FLOAT,false,0,0)});
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.drawArrays(gl.TRIANGLES,0,v);gl.depthMask(true);gl.disable(gl.BLEND);gl.useProgram(prev)}}})():null;
// ---------------- ocean: camera-centred polar grid with Gerstner swell, per-pixel ripples, fresnel sky, moon and lamp glitter
const WAVES=[[.8,.6,9,.13],[-.5,.87,5.6,.07],[.95,-.3,13,.15],[-.9,-.44,19,.11],[.3,.95,4.2,.045],[.62,-.78,3.1,.03]];
const WK=WAVES.map(([x,z,L,a])=>{const k=2*Math.PI/L,n=Math.hypot(x,z);return[x/n,z/n,k,a,Math.sqrt(9.8/k)*k]});
// sea state set by the arena: swell height and an optional whirlpool [x,z,depth,core radius]
const SEA={amp:1,vx:[0,0,0,6]};
function funnel(x,z){const v=SEA.vx;if(v[2]<=0)return 0;const dx=x-v[0],dz=z-v[1];return-v[2]/(1+(dx*dx+dz*dz)/(v[3]*v[3]))}
function waveH(x,z,t){let h=0;for(const w of WK)h+=w[3]*Math.sin(w[2]*(w[0]*x+w[1]*z)-w[4]*t);return h*SEA.amp+funnel(x,z)}
const WR=RD?(()=>{const gl=RD.gl,sh=(t,src)=>{const o=gl.createShader(t);gl.shaderSource(o,src);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o};
 const NWV=WK.length,HEAD=`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec4 uW[${NWV}];uniform float uWo[${NWV}];uniform float uT,uAmp;uniform vec4 uVx;
float fun(vec2 p){if(uVx.z<=0.)return 0.;vec2 d=p-uVx.xy;return -uVx.z/(1.+dot(d,d)/(uVx.w*uVx.w));}`;
 const pp=gl.createProgram();
 gl.attachShader(pp,sh(gl.VERTEX_SHADER,HEAD+`attribute vec2 aG;uniform mat4 uVP;uniform vec3 uCam;varying vec3 vW;
void main(){vec2 p=uCam.xz+aG.x*vec2(cos(aG.y),sin(aG.y));float fa=1.-smoothstep(60.,240.,aG.x);vec3 o=vec3(0.);
 for(int i=0;i<${NWV};i++){vec4 w=uW[i];if(w.z>1.8)continue;float th=w.z*dot(w.xy,p)-uWo[i]*uT;o.x+=.6*w.w*w.x*cos(th);o.z+=.6*w.w*w.y*cos(th);o.y+=w.w*sin(th);}
 vec3 P=vec3(p.x,fun(p),p.y)+o*fa*uAmp;vW=vec3(p.x,P.y,p.y);gl_Position=uVP*vec4(P,1.);}`));
 gl.attachShader(pp,sh(gl.FRAGMENT_SHADER,HEAD+`varying vec3 vW;uniform vec3 uEye,uHz,uAmb,uMoon,uSkyM,uSkyT,uDeep,uGlint,uFogC;uniform vec2 uGd;uniform vec3 uLP[6];uniform vec3 uLC[6];uniform float uFog,uCap,uRip,uRain;uniform vec3 uGlow;uniform vec4 uSh[6];uniform vec4 uSd[6];uniform vec4 uRg[8];uniform sampler2D uSM;uniform mat4 uLVP;uniform float uShOn;uniform vec3 uEdg;
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
vec3 arm(float a,float lr,float N,float W,float k){float ph=N*(a-W*uT)-k*lr;return vec3(.5+.5*sin(ph),.5*N*cos(ph),-.5*k*cos(ph));}
vec2 rg(vec2 p){float a=vn(p);return vec2(vn(p+vec2(.07,0.))-a,vn(p+vec2(0.,.07))-a)/.07;}
void main(){if(uEdg.z>0.&&dot(vW.xz,uEdg.xy)>uEdg.z)discard;vec2 p=vW.xz;float d=length(vW-uEye);vec2 g=vec2(0.);float hh=0.;
 for(int i=0;i<${NWV};i++){vec4 w=uW[i];float th=w.z*dot(w.xy,p)-uWo[i]*uT;g+=w.w*w.z*w.xy*cos(th);hh+=w.w*sin(th);}
 g*=uAmp;hh*=uAmp;
 float near=1.-smoothstep(25.,180.,d),mid=1.-smoothstep(120.,700.,d);g*=.25+.75*mid;
 // ripple layers are skipped (not faded) where their weight is exactly zero, so distant water costs far less and looks the same
 if(mid>0.)g+=(rg(p*.85+vec2(uT*.31,uT*.17))*.085+rg(p*2.2-vec2(uT*.47,-uT*.29))*.05)*mid*uRip;
 if(near>0.)g+=(rg(p*5.3+vec2(-uT*.8,uT*.55))*.028+rg(p*11.+vec2(uT*1.3,uT*.9))*.014)*near*uRip;
 g+=rg(p*.11+uT*.03)*.03;
 float sw=0.,dk=0.,lip=0.,fo=0.;
 // ships: a foam collar where the hull meets the sea, a bow wave, and a V-shaped wake trailing astern
 for(int i=0;i<6;i++){vec4 S=uSh[i],D=uSd[i];if(D.z<=0.)continue;vec2 q=p-S.xy;float al=dot(q,S.zw),sd=dot(q,vec2(-S.w,S.z));if(abs(al)>D.x+60.||abs(sd)>40.)continue;
  float e=(al/D.x)*(al/D.x)+(sd/D.y)*(sd/D.y),n1=vn(p*1.7+vec2(uT*.6,-uT*.4)),n2=vn(p*4.3-uT*.9);
  float col=smoothstep(1.32,1.02,e)*(.25+.55*n1)*(.55+.45*smoothstep(-.2,1.,al/D.x));
  float bw=smoothstep(.7,1.,al/D.x)*smoothstep(1.9,1.1,e)*(.3+.6*n2)*.8;
  float db=-al-D.x;float wk=0.;if(db>-2.){float dd=max(db,0.),fall=exp(-dd/(15.*D.z+6.)),sc=sd-.5*D.w*dd*dd,ed=abs(sc)-(D.y*.75+dd*.3);
   wk=(exp(-ed*ed*1.6)*.75+exp(-sc*sc/(D.y*D.y*.5+dd*.45))*.7*exp(-dd/9.))*fall*smoothstep(-2.,1.,db)*(.35+.65*n1*n2*2.);}
  fo=max(fo,(col+bw*.6+wk*.5)*D.z*${SPf(SP.foam)});}
 // ripple rings from splashes: a few concentric waves racing out and fading
 for(int i=0;i<8;i++){vec4 Rg=uRg[i];if(Rg.w<=0.)continue;vec2 q=p-Rg.xy;float r=length(q)+.001,R=Rg.z*(3.2+Rg.w*1.4),env=exp(-pow((r-R)/(.9+Rg.z*.5),2.))*exp(-Rg.z*.75)*Rg.w;
  float ph=sin((r-R)*4.2)*env;g+=q/r*ph*.22;fo=max(fo,env*smoothstep(.2,1.,ph)*.45);}
 // rain: every patch of sea gets its own little ring on its own clock
 float rn=uRain*(1.-smoothstep(30.,80.,d));if(rn>0.){vec2 c=floor(p*1.3),f=fract(p*1.3)-.5;float h1=hs(c),cy=uT*(.8+h1*.6)+h1*7.3,ag=fract(cy),r=length(f-(vec2(hs(c+3.1),hs(c+7.7))-.5)*.6);
  if(hs(c+floor(cy)*1.7)<rn*.55){float rr=exp(-pow((r-ag*.36)/.028,2.))*(1.-ag)*(1.-ag)*near;g+=vec2(rr*.3,rr*.2);fo=max(fo,rr*.32);}}
 if(uVx.z>0.){vec2 dv=p-uVx.xy;float q=dot(dv,dv)/(uVx.w*uVx.w),r=length(dv)+.001,R=uVx.w;g+=uVx.z*2.*dv/(R*R)/((1.+q)*(1.+q));
  // the whirlpool: three bands of log-spiral arms, each turning rigidly (so they never wind up into noise), faster toward the throat;
  // the arms are swept inward as they turn, so the water reads as pouring down the funnel
  vec2 rh=dv/r,tn=vec2(-rh.y,rh.x);float a=atan(dv.y,dv.x),lr=log(r+1.);
  float wI=1.-smoothstep(R*.8,R*2.,r),wO=smoothstep(R*2.2,R*4.,r),wM=max(0.,1.-wI-wO),ws=wI+wM+wO;
  vec4 L=vec4(0.);
  L+=wI*vec4(arm(a,lr,5.,2.9,7.),arm(a,lr,13.,3.6,13.).x);
  L+=wM*vec4(arm(a,lr,4.,1.45,5.5),arm(a,lr,11.,1.9,10.).x);
  L+=wO*vec4(arm(a,lr,6.,.62,4.5),arm(a,lr,15.,.85,9.).x);L/=ws;
  float fall=smoothstep(R*7.,R*1.8,r),core=1.-smoothstep(R*.75,R*.28,r);
  g+=(L.y/r*tn+L.z/(r+1.)*rh)*.045*fall*core;
  float det=.55+.45*vn(vec2(r*1.3-uT*2.2,r*.4));
  sw=smoothstep(.2,.68,L.x*.74+L.w*.55*det+.12*det)*fall*core;
  lip=smoothstep(R*1.4,R*.75,r)*core*(.55+.45*L.w);
  dk=smoothstep(.5,uVx.z*.8,-fun(p));}
 vec3 n=normalize(vec3(-g.x,1.,-g.y)),v=normalize(uEye-vW),r=reflect(-v,n);r.y=abs(r.y);
 float fr=.02+.98*pow(1.-max(dot(n,v),0.),5.);
 vec3 sky=mix(uHz*.95,uSkyM,smoothstep(0.,.25,r.y));sky=mix(sky,uSkyT,smoothstep(.25,.85,r.y));
 sky*=.55+.75*pow(max(0.,dot(normalize(r.xz+1e-4),uGd)),3.);
 vec3 deep=uDeep+uAmb*.1+uDeep*2.*clamp(hh*2.2+.2,0.,1.)*near+vec3(.035,.03,.024)*clamp(hh*2.2+.2,0.,1.)*near*.6;
 vec3 col=mix(deep,sky,fr*.9);
 // ship shadows on the sea: they kill the moon/sun glitter and darken the surface a little
 float ss=1.;if(uShOn>.5){vec4 q=uLVP*vec4(vW,1.);vec3 c=q.xyz/q.w*.5+.5;float e=max(abs(c.x-.5),abs(c.y-.5))*2.;if(e<1.&&c.z<1.){ss=0.;for(int i=0;i<4;i++){vec2 o=vec2(mod(float(i),2.)-.5,floor(float(i)*.5)-.5)*(2./1024.);ss+=step(c.z-.003,dot(texture2D(uSM,c.xy+o),vec4(1.,1./255.,1./65025.,1./16581375.)));}ss=mix(ss*.25,1.,smoothstep(.8,1.,e));}}
 col*=.72+.28*ss;
 float mo=max(0.,dot(r,uMoon));col+=uGlint*(pow(mo,220.)*2.6+pow(mo,22.)*.13)*ss;
 for(int i=0;i<6;i++){if(uLC[i].x+uLC[i].y+uLC[i].z<=0.)continue;vec3 L=uLP[i]-vW;float l=length(L);vec3 ld=L/l;float s=max(0.,dot(r,ld));col+=uLC[i]*(pow(s,70.)*7.+pow(s,9.)*.4)/(1.+l*l*.025)+uLC[i]*max(0.,dot(n,ld))*.05/(1.+l*l*.07);}
 float cap=near>0.?smoothstep(.27,.4,hh/max(uAmp,.3)+(vn(p*1.6+uT*.25)-.5)*.2)*near*uCap:0.;
 vec3 fc=vec3(.36,.37,.4)*(.35+uAmb*2.5);col=mix(col,fc,clamp(cap*.4,0.,1.));vec3 fw=vec3(.62,.72,.68)*(.5+uAmb*3.2);col=mix(col,fw,clamp(sw*.9+lip*.55,0.,1.));col*=1.-dk*.9;
 col=mix(col,fw*1.08,clamp(fo,0.,.85));
 // bioluminescent seas: disturbed water (wakes, foam, splashes, crests) glows, plus a faint drifting sparkle
 if(uGlow.x+uGlow.y+uGlow.z>0.){float sp=pow(vn(p*2.7+vec2(uT*.13,-uT*.09)),14.)*near;col=mix(col,col*.35,clamp(fo,0.,.85));col+=uGlow*(clamp(fo,0.,1.)*1.15+cap*.14+sp*.9+(sw*.9+lip*.55)*.8);}
 col=mix(col,uFogC,1.-exp(-d*uFog));gl_FragColor=vec4(col,1.);}`));
 gl.bindAttribLocation(pp,0,"aG");gl.linkProgram(pp);if(!gl.getProgramParameter(pp,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(pp));
 const U={};for(const n of["uVP","uCam","uW","uWo","uT","uAmp","uVx","uEye","uHz","uAmb","uMoon","uSkyM","uSkyT","uDeep","uGlint","uFogC","uGd","uEdg","uLP","uLC","uFog","uCap","uRip","uRain","uGlow","uSh","uSd","uRg","uSM","uLVP","uShOn"])U[n]=gl.getUniformLocation(pp,n);{const pv=gl.getParameter(gl.CURRENT_PROGRAM);gl.useProgram(pp);gl.uniform1i(U.uSM,1);gl.useProgram(pv)}
 // polar grid: fine rings near the camera, coarse to the horizon
 const NS=200,RINGS=[];for(let r=.4;r<4200;r*=1.034)RINGS.push(r);const G=[],IX=[];for(const r of RINGS)for(let j=0;j<=NS;j++)G.push(r,j/NS*Math.PI*2);
 for(let i=0;i<RINGS.length-1;i++)for(let j=0;j<NS;j++){const a=i*(NS+1)+j,b=a+NS+1;IX.push(a,b,a+1,a+1,b,b+1)}
 const vb=gl.createBuffer(),ib=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(G),gl.STATIC_DRAW);
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(IX),gl.STATIC_DRAW);const NI=IX.length;
 const Z3=[0,0,0],Z24=new Float32Array(24),Z32=new Float32Array(32),W4=new Float32Array(WK.flatMap(w=>[w[0],w[1],w[2],w[3]])),WO=new Float32Array(WK.map(w=>w[4]));
 return{draw(o){const prev=gl.getParameter(gl.CURRENT_PROGRAM);gl.useProgram(pp);const w=o.w;
  gl.uniformMatrix4fv(U.uVP,false,new Float32Array(o.vp));gl.uniform3fv(U.uCam,o.eye);gl.uniform3fv(U.uEye,o.eye);gl.uniform4fv(U.uW,W4);gl.uniform1fv(U.uWo,WO);gl.uniform1f(U.uT,o.t);
  gl.uniform1f(U.uAmp,SEA.amp);gl.uniform4fv(U.uVx,SEA.vx);
  gl.uniform3fv(U.uHz,o.hz);gl.uniform3fv(U.uAmb,o.amb);gl.uniform3fv(U.uMoon,V.nz(o.moon));gl.uniform1f(U.uFog,o.fog);gl.uniform3fv(U.uFogC,o.fogc);
  gl.uniform3fv(U.uSkyM,w.skyM);gl.uniform3fv(U.uSkyT,w.skyT);gl.uniform3fv(U.uDeep,w.deep);gl.uniform3fv(U.uGlint,w.glint);gl.uniform2fv(U.uGd,w.gd);gl.uniform3fv(U.uEdg,w.edg||Z3);gl.uniform1f(U.uCap,w.cap);gl.uniform1f(U.uRip,w.rip);gl.uniform3fv(U.uGlow,w.glow||Z3);
  const lp=new Float32Array(18),lc=new Float32Array(18);o.lights.slice(0,6).forEach(([p,c],i)=>{lp.set(p,i*3);lc.set(c,i*3)});gl.uniform3fv(U.uLP,lp);gl.uniform3fv(U.uLC,lc);
  gl.uniform1f(U.uRain,o.rain||0);const so=!!(o.lvp&&RD.shadowTex);gl.uniform1f(U.uShOn,so?1:0);if(so){gl.uniformMatrix4fv(U.uLVP,false,new Float32Array(o.lvp));gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,RD.shadowTex);gl.activeTexture(gl.TEXTURE0)}gl.uniform4fv(U.uSh,o.sh||Z24);gl.uniform4fv(U.uSd,o.sd||Z24);gl.uniform4fv(U.uRg,o.rg||Z32);
  for(let i=1;i<4;i++)gl.disableVertexAttribArray(i);gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);
  gl.depthMask(false);gl.drawElements(gl.TRIANGLES,NI,gl.UNSIGNED_SHORT,0);gl.depthMask(true);for(let i=1;i<4;i++)gl.enableVertexAttribArray(i);gl.useProgram(prev)}}})():null;
const STARS=Array.from({length:80},()=>{const a=Math.random()*Math.PI*2,e=.04+Math.random()*.9;return[Math.cos(a)*Math.cos(e),Math.sin(e),Math.sin(a)*Math.cos(e),Math.random()]});
const MOON=V.nz([-.35,.4,-1]);
// ---------------- sound
let AC=null,muted=false,amb=null;
function unlock(){if(muted)return;try{if(!AC)AC=new(window.AudioContext||window.webkitAudioContext)();if(AC.state!=="running")AC.resume()}catch(e){}}
for(const ev of["pointerdown","keydown","touchend"])addEventListener(ev,unlock,true);
const live=()=>!muted&&AC&&AC.state==="running";
// everything plays through one bus: a gentle compressor, with a little generated harbour reverb on the effects
let BUS=null,NB=null;
function bus(){if(BUS)return BUS;const comp=AC.createDynamicsCompressor();comp.threshold.value=-16;comp.ratio.value=4;comp.attack.value=.004;comp.release.value=.25;comp.connect(AC.destination);
 const len=Math.floor(AC.sampleRate*2.2),ir=AC.createBuffer(2,len,AC.sampleRate);for(let c=0;c<2;c++){const a=ir.getChannelData(c);for(let i=0;i<len;i++)a[i]=(Math.random()*2-1)*Math.pow(1-i/len,3.2)}
 const cv=AC.createConvolver();cv.buffer=ir;const wet=AC.createGain();wet.gain.value=.22;cv.connect(wet).connect(comp);const dry=AC.createGain();dry.connect(comp);dry.connect(cv);
 NB=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);const n=NB.getChannelData(0);for(let i=0;i<n.length;i++)n[i]=Math.random()*2-1;return BUS={dry,comp}}
const OUT=()=>bus().dry;
function tone(f,d=.12,type="sine",v=.06,slide=1,delay=0){if(!live())return;try{const t=AC.currentTime+delay,os=AC.createOscillator(),g=AC.createGain();os.type=type;os.frequency.setValueAtTime(f,t);if(slide!==1)os.frequency.exponentialRampToValueAtTime(Math.max(20,f*slide),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);os.connect(g).connect(OUT());os.start(t);os.stop(t+d+.02)}catch(e){}}
// filtered noise burst: type, start and end frequency, resonance, gain and length
function nz(d,v,type,f0,f1=f0,q=.7,delay=0,att=.004){if(!live())return;try{bus();const t=AC.currentTime+delay,s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=NB;f.type=type;f.Q.value=q;
 f.frequency.setValueAtTime(f0,t);if(f1!==f0)f.frequency.exponentialRampToValueAtTime(Math.max(30,f1),t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+att);g.gain.exponentialRampToValueAtTime(.0001,t+d);
 s.connect(f).connect(g).connect(OUT());s.start(t,Math.random()*1.2);s.stop(t+d+.05)}catch(e){}}
function noise(d=.6,v=.2,freq=1200,delay=0){nz(d,v,"lowpass",freq,freq,.7,delay)}
function ambience(){if(amb||!live())return;try{const mk=(d,fn)=>{const b=AC.createBuffer(1,AC.sampleRate*d,AC.sampleRate),a=b.getChannelData(0);fn(a);const s=AC.createBufferSource();s.buffer=b;s.loop=true;return s};const C=bus().comp;
 let l=0;const w=mk(4,a=>{for(let i=0;i<a.length;i++){l=(l+(Math.random()*2-1)*.02)*.995;a[i]=l*6}}),f=AC.createBiquadFilter();f.type="lowpass";f.frequency.value=500;const g=AC.createGain();g.gain.value=0;w.connect(f).connect(g).connect(C);w.start();
 const rn=mk(2,a=>{for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}),hp=AC.createBiquadFilter();hp.type="highpass";hp.frequency.value=2200;const rg=AC.createGain();rg.gain.value=0;rn.connect(hp).connect(rg).connect(C);rn.start();
 // a howl in the rigging that swells and wanders, for the Maelstrom
 const hw=mk(3,a=>{for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}),bp=AC.createBiquadFilter();bp.type="bandpass";bp.Q.value=7;bp.frequency.value=420;const lfo=AC.createOscillator(),ld=AC.createGain();lfo.frequency.value=.09;ld.gain.value=160;lfo.connect(ld).connect(bp.frequency);lfo.start();
 const hg=AC.createGain();hg.gain.value=0;hw.connect(bp).connect(hg).connect(C);hw.start();
 amb={g,f,r:rg,h:hg};setAmb();creakLoop()}catch(e){}}
// the ship's timbers groan now and then
function creak(v=1){if(!live())return;try{const t=AC.currentTime,o=AC.createOscillator(),f=AC.createBiquadFilter(),g=AC.createGain(),f0=85+Math.random()*70,d=.45+Math.random()*.5;o.type="sawtooth";
 o.frequency.setValueAtTime(f0,t);o.frequency.linearRampToValueAtTime(f0*(1.15+Math.random()*.2),t+d*.6);o.frequency.linearRampToValueAtTime(f0*.95,t+d);f.type="bandpass";f.frequency.value=520+Math.random()*400;f.Q.value=6;
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.11*v,t+.08);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(f).connect(g).connect(OUT());o.start(t);o.stop(t+d+.05)}catch(e){}}
function creakLoop(){setTimeout(()=>{if(amb&&!document.hidden)creak(.7+Math.random()*.5);creakLoop()},3500+Math.random()*6000)}
// a cannon: a falling low thump, a dark roar that closes down, and a sharp crack on top
const boom=(v=1,d=0)=>{tone(95,.9,"sine",.5*v,.34,d);nz(1.3,.55*v,"lowpass",1600,170,.9,d);nz(.07,.22*v,"highpass",2400,2400,.7,d);nz(.5,.12*v,"bandpass",500,220,1.2,d+.04)};
// a ball striking the hull: a thud and splinters
const crunch=(d=0,v=1)=>{tone(120,.22,"sine",.18*v,.55,d);nz(.32,.22*v,"lowpass",1300,500,.8,d);for(let i=0;i<3;i++)nz(.05+Math.random()*.07,.12*v,"bandpass",1800+Math.random()*2800,1500,4,d+.01+i*.03+Math.random()*.03)};
const splashS=(v=1,d=0)=>{nz(.85,.3*v,"lowpass",2600,380,.8,d);nz(.4,.14*v,"bandpass",700,400,1.5,d+.03);for(let i=0;i<3;i++)tone(350+Math.random()*500,.06,"sine",.015*v,1.8,d+.12+Math.random()*.3)};
const crack=()=>{nz(1.4,.4,"lowpass",900,200,.8);tone(95,.9,"sawtooth",.05,.45);nz(.5,.3,"highpass",2600,2600,.7,.05);creak(2.2);creak(1.6)};
const tick=()=>tone(1400,.03,"square",.02);
const good=()=>[523,659,784,1047].forEach((f,i)=>tone(f,.2,"triangle",.05,1,i*.06));
const bad=()=>{tone(180,.35,"sawtooth",.05,.6);tone(120,.4,"sawtooth",.04,.6,.08)};
const fanfare=()=>{[523,659,784,1047,1319].forEach((f,i)=>tone(f,.3,"square",.03,1,i*.08))};
