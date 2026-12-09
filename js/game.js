const R=new THREE.WebGLRenderer({antialias:true});
R.setPixelRatio(Math.min(devicePixelRatio,2));R.setSize(innerWidth,innerHeight);
R.xr.enabled=true;R.xr.setReferenceSpaceType('local-floor');document.body.appendChild(R.domElement);
const S=new THREE.Scene();S.background=new THREE.Color(0x8fd3ff);S.fog=new THREE.Fog(0x8fd3ff,25,70);
const cam=new THREE.PerspectiveCamera(70,innerWidth/innerHeight,.05,200);
const rig=new THREE.Group();rig.add(cam);S.add(rig);cam.position.y=1.6;
S.add(new THREE.HemisphereLight(0xffffff,0x6a8a5a,1));
const sun=new THREE.DirectionalLight(0xffffff,.6);sun.position.set(5,10,3);S.add(sun);
const M=c=>new THREE.MeshLambertMaterial({color:c});
const fl=new THREE.Mesh(new THREE.PlaneGeometry(60,60),M(0x6fcf6f));fl.rotation.x=-Math.PI/2;S.add(fl);
const grid=new THREE.GridHelper(60,60,0x3a9a3a,0x3a9a3a);grid.position.y=.01;S.add(grid);
const solids=[],pal=[0xff6b6b,0xffd93d,0x6bcBff,0xc77dff,0xff9f43];
[[-6,-4,3,1,3],[5,-8,2,2.2,2],[0,-12,4,.6,4],[-10,4,2,3.2,2],[9,3,3,1.6,3],[-3,8,2.5,.9,2.5],[12,-2,2,4,2],[-14,-10,3,2.4,3],[2,2,1.5,1.2,1.5],[-8,-14,2,3.6,2],[14,10,2.5,2,2.5],[-14,12,3,1.4,3]]
.forEach(([x,z,w,h,d],i)=>box(x,z,w,h,d,pal[i%5]));
[[0,-20.5,42,6,1],[0,20.5,42,6,1],[-20.5,0,1,6,42],[20.5,0,1,6,42]].forEach(a=>box(...a,0xb8c8ff));
function box(x,z,w,h,d,c){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),M(c));m.position.set(x,h/2,z);S.add(m);
 solids.push({x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2,top:h})}
function solid(p){if(p.y<.05)return true;const r=.08;
 for(const b of solids)if(p.x>b.x0-r&&p.x<b.x1+r&&p.z>b.z0-r&&p.z<b.z1+r&&p.y<b.top+r)return true;return false}
function blocked(x,z){for(const b of solids)if(b.top>.1&&x>b.x0-.4&&x<b.x1+.4&&z>b.z0-.4&&z<b.z1+.4)return true;return false}
const bots=[];
for(let i=0;i<6;i++){const g=new THREE.Group(),b=new THREE.Mesh(new THREE.SphereGeometry(.24,14,10),M(0xb5532a));b.scale.set(1,.9,1.25);g.add(b);
 const add=(geo,c,x,y,z,rx)=>{const m=new THREE.Mesh(geo,M(c));m.position.set(x,y,z);if(rx)m.rotation.x=rx;g.add(m)};
 add(new THREE.SphereGeometry(.12,12,8),0xb5532a,0,.26,-.2);
 add(new THREE.BoxGeometry(.04,.1,.14),0xe02020,0,.4,-.2);
 add(new THREE.ConeGeometry(.04,.12,8),0xffc21a,0,.25,-.34,-Math.PI/2);
 add(new THREE.SphereGeometry(.035,8,8),0xe02020,0,.15,-.3);
 [-.06,.06].forEach(x=>add(new THREE.SphereGeometry(.025,6,6),0x111111,x,.3,-.29));
 [[-.08,0x1f8a4c],[0,0x2a6fdb],[.08,0xe8a000]].forEach(([x,c],k)=>add(new THREE.BoxGeometry(.04,.32,.06),c,x,.25,.3+k%2*.03,.5));
 [-.07,.07].forEach(x=>add(new THREE.CylinderGeometry(.02,.02,.2,6),0xffc21a,x,-.2,0));
 g.userData={b,tagged:false,dir:new THREE.Vector3(),wt:0};S.add(g);bots.push(g)}
let state='ready',t=0,caught=0;const v=new THREE.Vector3(),T=new THREE.Vector3(),T2=new THREE.Vector3();
function reset(){rig.position.set(0,0,14);v.set(0,0,0);t=0;caught=0;
 bots.forEach((g,i)=>{const a=i/6*6.283;g.position.set(Math.cos(a)*11,.28,Math.sin(a)*11-2);g.scale.setScalar(1);
  g.userData.tagged=false;g.userData.b.material.color.set(0xb5532a)})}
function press(){if(state!=='play'){reset();state='play'}}
const hands=[0,1].map(i=>{const c=R.xr.getController(i);rig.add(c);
 c.add(new THREE.Mesh(new THREE.SphereGeometry(.07,12,8),M(0xff7a1a)));c.addEventListener('selectstart',press);c.addEventListener('connected',e=>{c.userData.gp=e.data.gamepad});
 return{c,prev:new THREE.Vector3(),d:new THREE.Vector3(),vel:new THREE.Vector3(),w:new THREE.Vector3(),touch:false,has:false}});
function physics(dt){const lastY=rig.position.y,lx=rig.position.x,lz=rig.position.z;let any=false;
 for(const h of hands){const c=h.c;if(!c.visible){h.has=false;h.touch=false;continue}
  if(!h.has){h.prev.copy(c.position);h.has=true;h.touch=false}
  h.d.copy(c.position).sub(h.prev);h.w.copy(rig.position).add(c.position);
  if(solid(h.w)){rig.position.sub(h.d);h.vel.lerp(T.copy(h.d).divideScalar(dt),.5);if(!h.touch)buzz(h);h.touch=true;any=true}
  else{if(h.touch){v.copy(h.vel).multiplyScalar(-1.25);if(v.length()>9)v.setLength(9)}h.touch=false;h.vel.multiplyScalar(.8)}
  h.prev.copy(c.position)}
 if(any)v.set(0,0,0);else{v.y-=9.8*dt;v.x*=1-.25*dt;v.z*=1-.25*dt;rig.position.addScaledVector(v,dt)}
 const P0=rig.position,cx=cam.position;if(side(P0.x+cx.x,lz+cx.z,P0.y+.3)){P0.x=lx;v.x=0}if(side(P0.x+cx.x,P0.z+cx.z,P0.y+.3)){P0.z=lz;v.z=0}
 const fx=P0.x+cx.x,fz=P0.z+cx.z;let fy=0;
 for(const b of solids)if(fx>b.x0&&fx<b.x1&&fz>b.z0&&fz<b.z1&&lastY>=b.top-.05&&b.top>fy)fy=b.top;
 if(rig.position.y<fy){rig.position.y=fy;if(v.y<0)v.y=0;v.x*=.8;v.z*=.8}
 rig.position.x=Math.max(-19.5,Math.min(19.5,rig.position.x));rig.position.z=Math.max(-19.5,Math.min(19.5,rig.position.z))}
function botStep(g,dt){const u=g.userData;if(u.tagged)return;
 T.set(g.position.x-rig.position.x-cam.position.x,0,g.position.z-rig.position.z-cam.position.z);const d=T.length();
 if(d<9){T.normalize();u.dir.lerp(T,.1)}else{u.wt-=dt;if(u.wt<=0){u.wt=1.5;u.dir.set(Math.random()-.5,0,Math.random()-.5)}}
 if(Math.abs(g.position.x)>15||Math.abs(g.position.z)>15)u.dir.addScaledVector(T2.set(-g.position.x,0,-g.position.z).normalize(),.15);
 u.dir.normalize();const sp=d<9?3.6:1.5,nx=g.position.x+u.dir.x*sp*dt,nz=g.position.z+u.dir.z*sp*dt;
 if(!blocked(nx,nz)){g.position.x=Math.max(-19,Math.min(19,nx));g.position.z=Math.max(-19,Math.min(19,nz))}else u.dir.set(-u.dir.z,0,u.dir.x);
 g.position.y=.28+Math.abs(Math.sin(performance.now()/130+g.id))*.12;g.rotation.y=Math.atan2(-u.dir.x,-u.dir.z)}
const hc=document.createElement('canvas');hc.width=512;hc.height=160;const hx=hc.getContext('2d'),ht=new THREE.CanvasTexture(hc);
const hud=new THREE.Mesh(new THREE.PlaneGeometry(.5,.156),new THREE.MeshBasicMaterial({map:ht,transparent:true,depthTest:false}));
hud.position.set(0,-.3,-.9);hud.renderOrder=999;cam.add(hud);
function drawHud(){hx.clearRect(0,0,512,160);hx.fillStyle='rgba(10,15,35,.75)';hx.fillRect(0,0,512,160);
 hx.fillStyle='#fff';hx.font='bold 38px system-ui,sans-serif';hx.textAlign='center';let a,b;
 if(mp){a=iAmIt?'Ты вод! Лови!':'Беги! Вод — красный';b='Игроков: '+(others.length+1)+(iAmIt?'':' · жив '+Math.floor((performance.now()-freeT0)/1000)+' с')}
 else if(state==='ready'){a='Толкайся руками от пола';b='Курок — старт'}
 else if(state==='play'){a='Пойманы: '+caught+'/6';b='Время: '+Math.ceil(90-t)+' с'}
 else if(state==='win'){a='Победа! '+t.toFixed(1)+' с';b='Курок — ещё раз'}
 else{a='Время вышло';b='Курок — ещё раз'}
 hx.fillText(a,256,70);hx.fillText(b,256,126);ht.needsUpdate=true}
const jump=document.getElementById('jump'),flatbtn=document.getElementById('flatbtn'),cv=R.domElement,fh={c:{visible:true},w:new THREE.Vector3()};
let flat=false,yaw=0,pitch=0,jx=0,jz=0,jumpQ=false,mp=false,room=null,myPeer=null,others=[],seq=0,iAmIt=false,noIt=0,cool=0,freeT0=performance.now(),lastSend=0,ll=[0,0],jo=[0,0],lp=null,jp=null;
const K={},avs={},avP={},eul=new THREE.Euler(0,0,0,'YXZ'),cl=x=>Math.max(-1,Math.min(1,x));
const floorAt=(x,z,y)=>{let f=0;for(const b of solids)if(x>b.x0&&x<b.x1&&z>b.z0&&z<b.z1&&y>=b.top-.05&&b.top>f)f=b.top;return f};
const side=(x,z,y)=>{for(const b of solids)if(x>b.x0-.3&&x<b.x1+.3&&z>b.z0-.3&&z<b.z1+.3&&y<b.top-.1)return true;return false};
function buzz(h){try{const g=h.c.userData.gp,a=g&&g.hapticActuators&&g.hapticActuators[0];if(a)a.pulse(.5,40)}catch(e){}}
function act(){if(!mp&&state!=='play')press();else jumpQ=true}
addEventListener('keydown',e=>{K[e.code]=1;if(flat&&(e.code==='Space'||e.code==='Enter')){e.preventDefault();act()}});
addEventListener('keyup',e=>K[e.code]=0);
cv.style.touchAction='none';
cv.addEventListener('pointerdown',e=>{if(!flat)return;cv.setPointerCapture(e.pointerId);if(e.pointerType==='touch'&&e.clientX<innerWidth/2){jp=e.pointerId;jo=[e.clientX,e.clientY]}else{lp=e.pointerId;ll=[e.clientX,e.clientY]}});
cv.addEventListener('pointermove',e=>{if(e.pointerId===jp){jx=cl((e.clientX-jo[0])/50);jz=cl((e.clientY-jo[1])/50)}else if(e.pointerId===lp){yaw-=(e.clientX-ll[0])*.005;pitch=Math.max(-1.2,Math.min(1.2,pitch-(e.clientY-ll[1])*.005));ll=[e.clientX,e.clientY]}});
const pu=e=>{if(e.pointerId===jp){jp=null;jx=jz=0}if(e.pointerId===lp)lp=null};cv.addEventListener('pointerup',pu);cv.addEventListener('pointercancel',pu);
jump.addEventListener('pointerdown',e=>{e.preventDefault();act()});
flatbtn.onclick=()=>{flat=true;card.hidden=true;jump.hidden=false;freeT0=performance.now();state='ready';reset()};
function flatStep(dt){cam.rotation.set(pitch,yaw,0,'YXZ');
 let ix=(K.KeyD||K.ArrowRight?1:0)-(K.KeyA||K.ArrowLeft?1:0)+jx,iz=(K.KeyS||K.ArrowDown?1:0)-(K.KeyW||K.ArrowUp?1:0)+jz;
 const l=Math.hypot(ix,iz);if(l>1){ix/=l;iz/=l}
 const sy=Math.sin(yaw),cy=Math.cos(yaw),tx=(ix*cy+iz*sy)*5.5,tz=(-ix*sy+iz*cy)*5.5,P=rig.position,ly=P.y,on=ly<=floorAt(P.x,P.z,ly)+.02;
 const k=Math.min(1,(on?12:3)*dt);v.x+=(tx-v.x)*k;v.z+=(tz-v.z)*k;if(jumpQ&&on)v.y=6;jumpQ=false;v.y-=9.8*dt;
 const nx=P.x+v.x*dt;if(!side(nx,P.z,P.y))P.x=nx;else v.x=0;const nz=P.z+v.z*dt;if(!side(P.x,nz,P.y))P.z=nz;else v.z=0;
 P.y+=v.y*dt;const fy=floorAt(P.x,P.z,ly);if(P.y<fy){P.y=fy;if(v.y<0)v.y=0}
 P.x=Math.max(-19.5,Math.min(19.5,P.x));P.z=Math.max(-19.5,Math.min(19.5,P.z))}
(async()=>{try{room=(window.claude&&window.claude.use)?await claude.use('room'):(window.peerRoom?peerRoom():null)}catch(e){}})();
function mkAv(){const a=bots[0].clone();a.userData={};a.visible=true;a.children[0].material=M(0xb5532a);a.scale.setScalar(2.6);S.add(a);
 const hm=()=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.09,10,8),M(0xff7a1a));S.add(m);return m};return{a,hl:hm(),hr:hm()}}
function net(n){if(!room)return;
 const all=room.peers().filter(q=>q.kind==='viewer');for(const q of all)if(q.isMe&&q.sameTab)myPeer=q.peer;
 others=all.filter(q=>!q.isMe&&q.presence&&Array.isArray(q.presence.p)&&q.presence.p.length===3&&q.presence.p.every(Number.isFinite));mp=others.length>0;
 if(flat||R.xr.isPresenting){
  for(const q of others){const o=q.presence;if(myPeer&&o.pass===myPeer&&o.ps&&avP[q.peer]!==o.ps){avP[q.peer]=o.ps;iAmIt=true;cool=n+3000}}
  if(!others.length)iAmIt=false;else{const any=iAmIt||others.some(q=>q.presence.it===1);
   if(any)noIt=n;else if(n-noIt>2500&&myPeer&&all.map(q=>q.peer).sort()[0]===myPeer){iAmIt=true;cool=n+2000;noIt=n}}
  const hd=T2.copy(rig.position).add(cam.position);
  if(iAmIt&&n>cool)for(const q of others){const p=q.presence.p;let dx=hd.x-p[0],dy=hd.y-p[1],dz=hd.z-p[2],hit=dx*dx+dy*dy+dz*dz<.7;
   if(!hit&&!flat)for(const h of hands)if(h.c.visible){dx=h.w.x-p[0];dy=h.w.y-(p[1]-.68);dz=h.w.z-p[2];if(dx*dx+dy*dy+dz*dz<.6)hit=true}
   if(hit){iAmIt=false;seq++;freeT0=n;room.presence({it:0,pass:q.peer,ps:seq});break}}
  if(n-lastSend>50){lastSend=n;const r=x=>Math.round(x*100)/100;eul.setFromQuaternion(cam.quaternion,'YXZ');
   const vh=!flat&&hands[0].c.visible&&hands[1].c.visible;
   room.presence({p:[r(hd.x),r(hd.y),r(hd.z)],y:r(eul.y),h:vh?[r(hands[0].w.x),r(hands[0].w.y),r(hands[0].w.z),r(hands[1].w.x),r(hands[1].w.y),r(hands[1].w.z)]:null,it:iAmIt?1:0})}}
 const seen={};
 for(const q of others){const o=q.presence,p=o.p;seen[q.peer]=1;const a=avs[q.peer]||(avs[q.peer]=mkAv());
  a.a.position.lerp(T.set(p[0],p[1]-.68,p[2]),.35);a.a.rotation.y=Number.isFinite(o.y)?o.y:0;a.a.children[0].material.color.set(o.it===1?0xe02020:0xb5532a);
  const h=o.h,ok=Array.isArray(h)&&h.length===6&&h.every(Number.isFinite);a.hl.visible=a.hr.visible=ok;
  if(ok){a.hl.position.set(h[0],h[1],h[2]);a.hr.position.set(h[3],h[4],h[5])}}
 for(const k in avs)if(!seen[k]){S.remove(avs[k].a,avs[k].hl,avs[k].hr);delete avs[k]}}
reset();let last=performance.now(),acc=0;
R.setAnimationLoop(()=>{const n=performance.now(),dt=Math.min((n-last)/1000,.05);last=n;
 if(R.xr.isPresenting)physics(dt);else if(flat)flatStep(dt);
 net(n);bots.forEach(g=>g.visible=!mp);
 if(state==='play'&&!mp){t+=dt;bots.forEach(g=>botStep(g,dt));
  for(const h of flat?[fh]:hands){if(!h.c.visible)continue;if(flat)h.w.set(rig.position.x+cam.position.x,rig.position.y+.3,rig.position.z+cam.position.z);else h.w.copy(rig.position).add(h.c.position);
   for(const g of bots)if(!g.userData.tagged&&h.w.distanceTo(g.position)<(flat?.6:.38)){g.userData.tagged=true;caught++;g.userData.b.material.color.set(0x44dd66);g.scale.setScalar(.6)}}
  if(caught>=6)state='win';else if(t>=90)state='lose'}
 acc+=dt;if(acc>.15){acc=0;drawHud()}
 R.render(S,cam)});
addEventListener('resize',()=>{if(R.xr.isPresenting)return;cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();R.setSize(innerWidth,innerHeight)});
const btn=document.getElementById('go'),msg=document.getElementById('msg'),card=document.getElementById('card');
const no=()=>msg.textContent='Открой эту ссылку в браузере Meta Quest.';
if(navigator.xr)navigator.xr.isSessionSupported('immersive-vr').then(ok=>ok?btn.hidden=false:no()).catch(no);else no();
btn.onclick=async()=>{try{const s=await navigator.xr.requestSession('immersive-vr',{optionalFeatures:['local-floor','bounded-floor']});
 s.addEventListener('end',()=>card.hidden=false);await R.xr.setSession(s);flat=false;jump.hidden=true;freeT0=performance.now();card.hidden=true;state='ready';reset()}
 catch(e){msg.textContent='Не удалось войти в VR: '+e.message}};

if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
