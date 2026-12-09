const BA=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>v/16-.47);
// returns the canvas holding the finished, dithered frame: the GPU pass when available, else this canvas after a table-driven CPU pass
let LUTG=null,LUT=null,DCV=null,DGN=0;
// film grain: a faint jitter on the dither threshold, re-rolled 12 times a second so it crawls like old film rather than fizzing
let GRAIN=SP.grain;
// SUNP: the sun or moon on screen (0..1, set by drawSky) and how strongly its rays show; High graphics only
let SUNP=[0,0,0];
function dither(){const G=AR.dg,n=Math.floor(rt*12)%97*7.31;if(DQ){const c=DQ.run(off,G,n,GRAIN,GFX.hi&&AR.rays?SUNP:null,AR.rays,GFX.hi?1:0);if(c)return c}
 if(LUTG!==G+DLV){LUTG=G+DLV;LUT=[0,1,2].map(ch=>{const L=new Uint8ClampedArray(4096);for(let k=0;k<16;k++)for(let v=0;v<256;v++){const w=Math.round(v*G[ch]*DLV/255+BA[k]*DAMP);L[k<<8|v]=w<=0?0:w>=DLV?255:w*255/DLV}return L})}
 if(!DCV)DCV=document.createElement("canvas");if(DCV.width!==DGX||DCV.height!==DGY){DCV.width=DGX;DCV.height=DGY}const dc=DCV.getContext("2d",{willReadFrequently:true});dc.imageSmoothingEnabled=true;dc.drawImage(off,0,0,DGX,DGY);
 const im=dc.getImageData(0,0,DGX,DGY),d=im.data,[L0,L1,L2]=LUT;
 for(let y=0;y<DGY;y++){const by=(y&3)*4;for(let x=0,i=y*DGX*4;x<DGX;x++,i+=4){const k=(by+(x&3))<<8;d[i]=L0[k|d[i]];d[i+1]=L1[k|d[i+1]];d[i+2]=L2[k|d[i+2]]}}dc.putImageData(im,0,0);return DCV}
// type: FD for words that belong to the scene (callouts, banners), FB for everything read (labels, questions)
let FD='"IM Fell English SC",serif',FB='VT323,monospace';if(window.__fonts){FD=window.__fonts[0];FB=window.__fonts[1]}
// UI template fonts for the canvas words, with a size factor for the small text (VT323 runs small, so other faces are drawn smaller)
let FBK=1;{const U=[null,['"Cormorant Garamond",serif','"IBM Plex Sans Condensed",sans-serif',.74],['Cinzel,serif','"EB Garamond",serif',.8],['"Pixelify Sans",sans-serif','VT323,monospace',1],['"Special Elite",monospace','"Courier Prime",monospace',.74]][+document.documentElement.dataset.ui||0];if(U&&!window.__fonts){FD=U[0];FB=U[1];FBK=U[2]}}
// small text (labels, tags, subtitles): crisp at screen resolution, never dithered
// in-game text colours are pulled toward grey a little so they sit in the picture rather than on top of it
const MUTEC={};function muteC(c){if(typeof c!=="string"||c[0]!=="#"||c.length!==7)return c;if(MUTEC[c])return MUTEC[c];const v=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),l=v[0]*.3+v[1]*.55+v[2]*.15;
 return MUTEC[c]="#"+v.map(x=>Math.round(Math.min(255,(l+(x-l)*.68)*.96)).toString(16).padStart(2,"0")).join("")}
function T(s,x,y,sz,col,al="center",font){col=muteC(col);ctx.font=`${Math.round(sz*S*(font?1:FBK))}px ${font||FB}`;ctx.textAlign=al;ctx.textBaseline="middle";ctx.lineJoin="round";ctx.lineWidth=Math.max(2,S*1.1);ctx.strokeStyle="#0c0604";ctx.strokeText(s,x*S,y*S+S*.35);ctx.fillStyle=col;ctx.fillText(s,x*S,y*S)}
