const BA=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>v/16-.47);
// returns the canvas holding the finished, dithered frame: the GPU pass when available, else this canvas after a table-driven CPU pass
let LUTG=null,LUT=null;
function dither(){const G=AR.dg;if(DQ){const c=DQ.run(off,G);if(c)return c}
 if(LUTG!==G){LUTG=G;LUT=[0,1,2].map(ch=>{const L=new Uint8ClampedArray(4096);for(let k=0;k<16;k++)for(let v=0;v<256;v++){const w=Math.round(v*G[ch]*32/255+BA[k]*.9);L[k<<8|v]=w<=0?0:w>=32?255:w*255/32}return L})}
 const im=o.getImageData(0,0,RW,RH),d=im.data,[L0,L1,L2]=LUT;
 for(let y=0;y<RH;y++){const by=(y&3)*4;for(let x=0,i=y*RW*4;x<RW;x++,i+=4){const k=(by+(x&3))<<8;d[i]=L0[k|d[i]];d[i+1]=L1[k|d[i+1]];d[i+2]=L2[k|d[i+2]]}}o.putImageData(im,0,0);return off}
// type: FD for words that belong to the scene (callouts, banners), FB for everything read (labels, questions)
let FD='"IM Fell English SC",serif',FB='VT323,monospace';if(window.__fonts){FD=window.__fonts[0];FB=window.__fonts[1]}
// small text (labels, tags, subtitles): crisp at screen resolution, never dithered
function T(s,x,y,sz,col,al="center",font){ctx.font=`${Math.round(sz*S)}px ${font||FB}`;ctx.textAlign=al;ctx.textBaseline="middle";ctx.lineJoin="round";ctx.lineWidth=Math.max(2,S*1.1);ctx.strokeStyle="#0c0604";ctx.strokeText(s,x*S,y*S+S*.35);ctx.fillStyle=col;ctx.fillText(s,x*S,y*S)}
