// Мультиплеер без своего сервера: PeerJS (WebRTC), звезда с «хостом» комнаты.
// Комната берётся из адреса: index.html#моякомната (по умолчанию "main").
// Интерфейс совпадает с room из Claude: peers() и presence(patch).
function peerRoom(){
  const code=(location.hash.slice(1).replace(/[^a-z0-9-]/gi,'').slice(0,24)||'main').toLowerCase();
  const hostId='rooster-tag-v1-'+code,mine={},pres=new Map(),conns=new Map();
  let myId='me',peer=null,hostConn=null,isHost=false,retry=null;
  const send=(c,m)=>{try{if(c&&c.open)c.send(m)}catch(e){}};
  const again=()=>{if(retry)return;retry=setTimeout(()=>{retry=null;hostConn=null;pres.clear();try{peer.destroy()}catch(e){}becomeHost()},500+Math.random()*1500)};
  function becomeHost(){
    peer=new Peer(hostId);
    peer.on('open',id=>{isHost=true;myId=id});
    peer.on('connection',c=>{
      c.on('open',()=>{conns.set(c.peer,c);const snap={};pres.forEach((v,k)=>snap[k]=v.p);snap[myId]=mine;send(c,{snap})});
      c.on('data',m=>{if(m&&m.p&&typeof m.p==='object'){pres.set(c.peer,{p:m.p,t:Date.now()});conns.forEach((o,k)=>{if(k!==c.peer)send(o,{id:c.peer,p:m.p})})}});
      c.on('close',()=>{conns.delete(c.peer);pres.delete(c.peer);conns.forEach(o=>send(o,{left:c.peer}))});
    });
    peer.on('error',e=>{if(e.type==='unavailable-id'){try{peer.destroy()}catch(x){}joinHost()}else again()});
  }
  function joinHost(){
    isHost=false;peer=new Peer();
    peer.on('open',id=>{myId=id;const c=peer.connect(hostId);
      c.on('open',()=>{hostConn=c;send(c,{p:mine})});
      c.on('data',m=>{if(!m||typeof m!=='object')return;
        if(m.snap)for(const k in m.snap)if(k!==myId)pres.set(k,{p:m.snap[k],t:Date.now()});
        if(m.id&&m.id!==myId&&m.p)pres.set(m.id,{p:m.p,t:Date.now()});
        if(m.left)pres.delete(m.left)});
      c.on('close',again);c.on('error',again)});
    peer.on('error',again);
  }
  becomeHost();
  return{
    peers(){const now=Date.now(),a=[{peer:myId,kind:'viewer',isMe:true,sameTab:true,guest:false,by:null,presence:mine,updatedAt:now}];
      pres.forEach((v,k)=>{if(now-v.t>4000){pres.delete(k);return}a.push({peer:k,kind:'viewer',isMe:false,sameTab:false,guest:false,by:null,presence:v.p,updatedAt:v.t})});return a},
    presence(patch){for(const k in patch){if(patch[k]===null)delete mine[k];else mine[k]=patch[k]}
      if(isHost)conns.forEach(c=>send(c,{id:myId,p:mine}));else send(hostConn,{p:mine});return Promise.resolve()}
  };
}
window.peerRoom=peerRoom;
