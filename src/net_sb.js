// ---------------- off-Claude multiplayer: the same room interface the game uses inside Claude
// (emit/on, presence/peers/onPeers, connected/onConnection, join/leave), carried over Supabase Realtime
// broadcast + presence channels. No database tables: nothing is stored, exactly like the Claude room.
function sbRoom(url,key){
 const SB=new SBRT.RealtimeClient(String(url).replace(/\/+$/,"").replace(/^http/,"ws")+"/realtime/v1",{params:{apikey:key},heartbeatIntervalMs:15000});
 const rid=()=>Math.random().toString(36).slice(2,10);
 let BY=null;try{BY=localStorage.getItem("bs-uid");if(!BY){BY="u"+rid()+rid();localStorage.setItem("bs-uid",BY)}}catch(e){BY="u"+rid()+rid()}
 const PEER="p"+rid()+rid();const rooms={};
 const err=(code,message)=>{const e=new Error(message||code);e.code=code;return e};
 function mk(name,lobby){return new Promise((resolve,reject)=>{
  const ch=SB.channel("broadside:"+name,{config:{broadcast:{self:false,ack:false},presence:{key:PEER}}});
  let pres={},snap=Object.freeze([]),prevMap=new Map(),subs={},psubs=[],csubs=[],conn=false,left=false,settled=false,trackT=0,trackQ=null,firstSent=false;
  const sender=d=>({peer:String(d&&d.p||""),by:d&&typeof d.b==="string"?d.b:null,isMe:!!d&&d.b===BY,sameTab:false,kind:"viewer",guest:false});
  const pjOf=new Map();
  function rebuild(){const st=ch.presenceState(),all=[];const mk_=(base,pr)=>Object.freeze({...base,presence:Object.freeze({...pr}),updatedAt:Date.now()});
   const reuse=(id,pr,base)=>{const pj=JSON.stringify(pr||{}),o=prevMap.get(id);if(o&&pjOf.get(id)===pj)return o;pjOf.set(id,pj);return mk_(base,pr||{})};
   all.push(reuse(PEER,pres,{peer:PEER,by:BY,isMe:true,sameTab:true,kind:"viewer",guest:false}));
   for(const k in st){const metas=st[k];const m=metas&&metas[metas.length-1];if(!m||typeof m.p!=="string"||m.p===PEER||all.some(x=>x.peer===m.p))continue;
    all.push(reuse(m.p,m.s&&typeof m.s==="object"?m.s:{},{...sender(m),peer:m.p}))}
   const next=new Map(all.map(p=>[p.peer,p])),joined=[],gone=[],updated=[];
   for(const p of all){const o=prevMap.get(p.peer);if(!o)joined.push(p);else if(o!==p)updated.push(p)}
   for(const [k,o] of prevMap)if(!next.has(k)){gone.push(o);pjOf.delete(k)}
   prevMap=next;snap=Object.freeze(all);if(!firstSent||joined.length||gone.length||updated.length){firstSent=true;const ch_={peers:snap,joined,left:gone,updated};for(const f of psubs.slice())try{f(ch_)}catch(e){console.error(e)}}}
  const setConn=c=>{if(c===conn)return;conn=c;for(const f of csubs.slice())try{f(c)}catch(e){console.error(e)}};
  const sendTrack=()=>{trackQ=null;trackT=Date.now();if(conn&&!left)ch.track({p:PEER,b:BY,s:pres}).catch(()=>{})};
  const queueTrack=()=>{if(trackQ)return;const wait=Math.max(0,250-(Date.now()-trackT));trackQ=setTimeout(sendTrack,wait)};
  ch.on("broadcast",{event:"*"},m=>{if(left)return;const d=m&&m.payload;if(!d||typeof d!=="object")return;const fs=subs[m.event];if(!fs)return;const msg={topic:m.event,data:d.d,...sender(d)};for(const f of fs.slice())try{f(msg)}catch(e){console.error(e)}});
  ch.on("presence",{event:"sync"},()=>{if(!left)rebuild()});
  const R={name,
   emit(topic,data){if(left)return Promise.reject(err("invalid_argument","left"));let s;try{s=JSON.stringify(data===undefined?null:data)}catch(e){return Promise.reject(err("invalid_argument","not JSON"))}
    if(s.length>60000)return Promise.reject(err("invalid_argument","too large"));const d={p:PEER,b:BY,d:data===undefined?null:JSON.parse(s)};
    const local=subs[topic];if(local){const msg={topic,data:d.d,peer:PEER,by:BY,isMe:true,sameTab:true,kind:"viewer",guest:false};for(const f of local.slice())try{f(msg)}catch(e){console.error(e)}}
    if(!conn)return Promise.resolve();return ch.send({type:"broadcast",event:topic,payload:d}).then(()=>{},()=>{})},
   on(topic,fn){if(typeof fn!=="function")throw new TypeError("handler");(subs[topic]=subs[topic]||[]).push(fn);return()=>{const a=subs[topic];if(a){const i=a.indexOf(fn);if(i>=0)a.splice(i,1)}}},
   presence(patch){if(left)return Promise.reject(err("invalid_argument","left"));for(const k in patch||{}){if(patch[k]===null)delete pres[k];else pres[k]=JSON.parse(JSON.stringify(patch[k]))}rebuild();queueTrack();return Promise.resolve()},
   peers:()=>snap,
   onPeers(fn){psubs.push(fn);Promise.resolve().then(()=>{if(!left&&psubs.includes(fn))fn({peers:snap,joined:snap,left:[],updated:[]})});return()=>{const i=psubs.indexOf(fn);if(i>=0)psubs.splice(i,1)}},
   connected:()=>conn,
   onConnection(fn){csubs.push(fn);Promise.resolve().then(()=>{if(csubs.includes(fn))fn(conn)});return()=>{const i=csubs.indexOf(fn);if(i>=0)csubs.splice(i,1)}},
   join(n){if(!lobby)return Promise.reject(err("invalid_argument","join from the lobby"));n=String(n);if(!/^[a-z0-9][a-z0-9_.-]{0,47}$/.test(n))return Promise.reject(err("invalid_argument","name"));
    if(rooms[n])return rooms[n];const p=mk(n,false);rooms[n]=p;p.catch(()=>{delete rooms[n]});return p},
   leave(){if(left)return Promise.resolve();left=true;setConn(false);psubs.length=0;csubs.length=0;for(const k in subs)delete subs[k];if(!lobby)delete rooms[name];clearTimeout(trackQ);return SB.removeChannel(ch).then(()=>{},()=>{})}};
  const to=setTimeout(()=>{if(!settled){settled=true;left=true;SB.removeChannel(ch).catch(()=>{});reject(err("upstream_error","no answer"))}},10000);
  ch.subscribe(status=>{if(left&&settled)return;
   if(status==="SUBSCRIBED"){setConn(true);sendTrack();rebuild();if(!settled){settled=true;clearTimeout(to);resolve(R)}}
   else if(status==="CHANNEL_ERROR"||status==="TIMED_OUT"||status==="CLOSED")setConn(false)});
  rebuild();
  // the socket can drop without a channel status; keep connected() honest
  const iv=setInterval(()=>{if(left){clearInterval(iv);return}setConn(SB.isConnected()&&ch.state==="joined")},1000);
 })}
 return mk("lobby",true).then(R=>{R.by=BY;return R})}
