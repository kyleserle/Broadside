// Question bank checker: node qcheck.cjs [new files...]  (checks new lines against bank.txt and each other)
const fs=require('fs'),J=require('../src/judge.js');
const CATS=["General","Geography","Science","History","Movies & TV","Music","Pop culture","Sports","Food & drink","Nature","Art & books","Words"];
const rd=f=>fs.readFileSync(f,'utf8').split('\n').map((l,i)=>({l,i:i+1,f})).filter(x=>x.l.trim()&&!x.l.startsWith('#'));
const old=rd(__dirname+'/../src/bank.txt'),neu=process.argv.slice(2).flatMap(rd);let bad=0;const P=(...a)=>{bad++;console.log(...a)};
const parse=x=>{const p=x.l.split('|');return{...x,p,c:p[0],s:p[1],q:p[2],a:p[3],d:p[4]}};
const O=old.map(parse),N=neu.map(parse),qn=s=>J.norm(s).replace(/ /g,'');
const seen=new Map();for(const x of O)seen.set(qn(x.q),x);
const keyword=a=>{const w=J.norm(a.replace(/^!/,'').split(';')[0]).split(' ');return w.length>1};
for(const x of N){const at=`${x.f.split('/').pop()}:${x.i}`;
 if(x.p.length!==5){P('FIELDS',at,x.l);continue}
 if(!CATS.includes(x.c))P('CAT',at,x.c);if(!/^[123]$/.test(x.d))P('DIFF',at,x.l);
 if(!/[?.]$/.test(x.q))P('PUNCT',at,x.q);if(x.q.length>120)P('LONG',at,x.q.length,x.q);
 if(/[<>|]/.test(x.q+x.a))P('CHARS',at,x.l);
 const k=qn(x.q);if(seen.has(k))P('DUPQ',at,x.q,'==',seen.get(k).f.split('/').pop()+':'+seen.get(k).i);seen.set(k,x);
 for(const alt of x.a.replace(/^!/,'').split(';'))if(!J.judge(alt,x.a))P('SELF',at,alt,x.a);
 if(J.display(x.a).length>34)P('ANSLONG',at,x.a);
 // the same answer already in this category (possible repeat question)
 for(const y of [...O,...N]){if(y===x||y.c!==x.c)continue;const ya=J.display(y.a);
  if(J.judge(ya,x.a)&&J.judge(J.display(x.a),y.a)){if(O.includes(y)||N.indexOf(y)<N.indexOf(x))console.log('SAMEANS',at,`[${x.q}] ~ [${y.q}] -> ${ya}`)}
  else if(J.judge(ya,x.a))console.log('LENIENT',at,`"${ya}" accepted for [${x.q}] (${x.a})`)}}
// the same fact asked elsewhere: same answer and most of the question's words shared, in any category
const STOP=new Set('which what does called name country city from with that this have their there into known many much most first only after before about used made also kind type usually common commonly world famous'.split(' '));const W=q=>new Set(J.norm(q).split(' ').filter(w=>w.length>3&&!STOP.has(w)));
for(const x of N){const wx=W(x.q);for(const y of [...O,...N]){if(y===x||y.c===x.c&&!O.includes(y))continue;if(!(J.judge(J.display(y.a),x.a)))continue;
 const wy=W(y.q);let k=0;for(const w of wx)if(wy.has(w))k++;if(k/Math.max(1,Math.min(wx.size,wy.size))>=.5&&(N.indexOf(y)<N.indexOf(x)||O.includes(y)))console.log('SAMEFACT',`${x.f.split('/').pop()}:${x.i}`,`[${x.q}] ~ ${y.c}: [${y.q}]`)}}
const c={};for(const x of[...O,...N])c[x.c]=(c[x.c]||0)+1;console.log('totals',JSON.stringify(c),'new',N.length,'errors',bad);
