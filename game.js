// Kick:Arcade Kickboxing — Three.js, без сборки. Открой index.html или включи GitHub Pages.
const $=id=>document.getElementById(id);
const scene=new THREE.Scene();scene.background=new THREE.Color(0x0a0f1e);scene.fog=new THREE.Fog(0x0a0f1e,18,40);
const cam=new THREE.PerspectiveCamera(45,1,.1,100);
const ren=new THREE.WebGLRenderer({antialias:true});ren.shadowMap.enabled=true;$('game').appendChild(ren.domElement);
function resize(){ren.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
addEventListener('resize',resize);resize();
scene.add(new THREE.HemisphereLight(0xffffff,0x334466,.9));
const sun=new THREE.DirectionalLight(0xffffff,.7);sun.position.set(4,10,6);sun.castShadow=true;scene.add(sun);
const M=c=>new THREE.MeshLambertMaterial({color:c});
const box=(w,h,d,c)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),M(c));m.castShadow=true;return m};
// ринг
const mat=new THREE.Mesh(new THREE.PlaneGeometry(16,9),M(0x1d5fd1));mat.rotation.x=-Math.PI/2;mat.receiveShadow=true;scene.add(mat);
const ring=new THREE.Mesh(new THREE.RingGeometry(2.6,2.9,48),new THREE.MeshBasicMaterial({color:0xffffff,side:2}));ring.rotation.x=-Math.PI/2;ring.position.y=.01;scene.add(ring);
const wall=box(16,1.2,.3,0xc0262d);wall.position.set(0,.6,-4.6);scene.add(wall);
// толпа
const cols=[0xf5c518,0xf5c518,0xf5c518,0xd9a800,0xffffff,0xc0262d,0x222222];
for(let r=0;r<7;r++)for(let i=-14;i<=14;i++){const c=box(.7,.9,.6,cols[Math.random()*cols.length|0]);c.position.set(i*.8+Math.random()*.2,1.2+r*.8,-6-r*.9);c.userData={y:c.position.y,p:Math.random()*6};scene.add(c)}
const crowd=scene.children.filter(o=>o.userData.p!==undefined);
// бойцы
function limb(w,h,c,x,y,z,glove){const p=new THREE.Group();p.position.set(x,y,z);const m=box(w,h,w,c);m.position.y=-h/2;p.add(m);if(glove){const g=box(w+.12,w+.12,w+.12,glove);g.position.y=-h;p.add(g)}return p}
function makeFighter(shorts,gloves,skin,dir,x){
  const g=new THREE.Group(),T=box(.8,1,.5,skin);T.position.y=1.7;g.add(T);
  const H=box(.5,.5,.5,skin);H.position.y=2.5;g.add(H);
  const S=box(.84,.45,.54,shorts);S.position.y=1.05;g.add(S);
  const aF=limb(.28,.9,skin,0,2.1,.38,gloves),aR=limb(.28,.9,skin,0,2.1,-.38,gloves);
  const lF=limb(.34,1,skin,0,1.0,.2,0x111111),lR=limb(.34,1,skin,0,1.0,-.2,0x111111);
  g.add(aF,aR,lF,lR);scene.add(g);
  return {g,T,H,aF,aR,lF,lR,x,dir,hp:100,st:100,atk:null,stun:0,block:false,cd:0,mats:[T,H].map(m=>m.material)};
}
const ATK={jab:{d:5,r:2,dur:.28,st:7,at:.4,arm:'aF'},cross:{d:9,r:2.2,dur:.4,st:13,at:.5,arm:'aR'},kick:{d:14,r:2.7,dur:.55,st:22,at:.5,arm:'lF'}};
let P,E,wins=[0,0],round=1,over=true,t0=0;
function reset(){
  [P,E].forEach(f=>f&&scene.remove(f.g));
  P=makeFighter(0xc0262d,0xc0262d,0xe0a77a,1,-2.5);E=makeFighter(0x111111,0xf5c518,0x8d5a3b,-1,2.5);
  E.g.rotation.y=Math.PI;over=false;
}
function say(t){const m=$('msg');m.textContent=t;m.classList.remove('show');void m.offsetWidth;m.classList.add('show')}
function start(f,n){const a=ATK[n];if(f.atk||f.stun>0||over||f.st<a.st)return;f.st-=a.st;f.atk={n,t:0,hit:false,...a}}
function hit(f,o){
  const dist=Math.abs(f.x-o.x),a=f.atk;if(dist>a.r)return;
  if(o.block&&Math.sign(f.x-o.x)===o.dir){o.hp-=a.d*.12;o.st-=a.d;o.x-=f.dir*.2;if(o.st<0){o.st=0;o.stun=.5}return}
  o.hp-=a.d;o.stun=a.n==='kick'?.55:.3;o.x+=f.dir*(a.n==='kick'?.9:.4);o.atk=null;
  o.mats.forEach(m=>m.emissive.setHex(0xffffff));setTimeout(()=>o.mats.forEach(m=>m.emissive.setHex(0)),70);
  if(f===P)say({jab:'JAB.',cross:'CROSS.',kick:'KICK.'}[a.n]);
  if(o.hp<=0){o.hp=0;ko(o,f)}
}
function ko(loser,winner){
  over=true;const pw=winner===P;wins[pw?0:1]++;say('K.O.');loser.fall=0;
  setTimeout(()=>{
    if(wins[0]===2||wins[1]===2){$('overlay').classList.remove('hide');$('overlay').querySelector('p').textContent=wins[0]===2?'ПОБЕДА! Ты чемпион.':'Поражение. Реванш?';$('start').textContent='Ещё раз';wins=[0,0];round=1}
    else{round++;reset()}
    $('round').textContent='РАУНД '+round;
  },2500);
}
function pose(f,dt){
  const g=f.g;const A=f.atk;
  let aF=.9,aR=1.1,lF=0,lR=0;
  if(f.block){aF=aR=1.5}
  if(A){const s=Math.sin(Math.PI*Math.min(A.t/A.dur,1));
    if(A.arm==='aF')aF=.9+.7*s;if(A.arm==='aR')aR=1.1+.5*s;if(A.arm==='lF'){lF=1.6*s;aF=.9-.3*s;f.T.rotation.z=-.25*s}else f.T.rotation.z=0}
  else f.T.rotation.z=0;
  if(f.stun>0){aF=aR=.2;f.T.rotation.z=.25}
  f.aF.rotation.z=aF;f.aR.rotation.z=aR;f.lF.rotation.z=lF;f.lR.rotation.z=lR;
  g.position.x=f.x;
  if(f.fall!==undefined){f.fall=Math.min(f.fall+dt*2.2,1.45);g.rotation.z=f.fall;g.position.y=-.3*f.fall}
}
function tick(f,o,dt){
  f.st=Math.min(100,f.st+(f.block?6:14)*dt);f.stun-=dt;
  if(f.atk){f.atk.t+=dt;if(!f.atk.hit&&f.atk.t>=f.atk.dur*f.atk.at){f.atk.hit=true;hit(f,o)}if(f.atk&&f.atk.t>=f.atk.dur)f.atk=null}
}
// управление
const keys={};
addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(!keys[k]){keys[k]=1;if(k==='j')start(P,'jab');if(k==='k')start(P,'cross');if(k==='l')start(P,'kick')}});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=0);
document.querySelectorAll('#pad button').forEach(b=>{const k=b.dataset.k;
  b.addEventListener('pointerdown',e=>{e.preventDefault();keys[k]=1;if(k==='j')start(P,'jab');if(k==='k')start(P,'cross');if(k==='l')start(P,'kick')});
  ['pointerup','pointerleave','pointercancel'].forEach(ev=>b.addEventListener(ev,()=>keys[k]=0))});
// ИИ
function ai(dt){
  const f=E,d=Math.abs(f.x-P.x);f.cd-=dt;f.block=false;
  if(over||f.atk||f.stun>0)return;
  if(d>2.4)f.x-=2.2*dt;
  else if(d<1.3)f.x+=1.8*dt;
  if(f.cd<=0&&d<2.8){const r=Math.random();
    if(r<.3){f.block=true;f.cd=.4}else if(r<.6)start(f,'jab');else if(r<.82)start(f,'cross');else start(f,'kick');
    f.cd=.35+Math.random()*.6}
  else if(P.atk&&d<2.8&&Math.random()<.04)f.block=true;
}
// цикл
const clock=new THREE.Clock();
function loop(){
  requestAnimationFrame(loop);const dt=Math.min(clock.getDelta(),.05),T=clock.elapsedTime;
  if(P){
    if(!over){
      P.block=!!keys.s&&!P.atk;
      if(!P.atk&&P.stun<=0&&!P.block)P.x+=((keys.d?1:0)-(keys.a?1:0))*3.2*dt;
      ai(dt);
    }
    // не проходить сквозь друг друга, границы ринга
    P.x=Math.max(-7,Math.min(P.x,E.x-1.1));E.x=Math.min(7,Math.max(E.x,P.x+1.1));
    tick(P,E,dt);tick(E,P,dt);pose(P,dt);pose(E,dt);
    $('hp1').style.width=P.hp+'%';$('hp2').style.width=E.hp+'%';$('st1').style.width=P.st+'%';$('st2').style.width=E.st+'%';
    const mid=(P.x+E.x)/2,span=Math.abs(E.x-P.x);
    cam.position.x+=(mid-cam.position.x)*.1;cam.position.y=2.8;cam.position.z=7.5+span*.35;
    cam.lookAt(cam.position.x,1.6,0);
  }
  crowd.forEach(c=>c.position.y=c.userData.y+Math.abs(Math.sin(T*3+c.userData.p))*.08);
  ren.render(scene,cam);
}
$('start').onclick=async()=>{
  $('overlay').classList.add('hide');reset();say('ROUND '+round);
  try{const d=document.documentElement;
    if(d.requestFullscreen&&!document.fullscreenElement)await d.requestFullscreen({navigationUI:'hide'});
    if(screen.orientation&&screen.orientation.lock)await screen.orientation.lock('landscape')}catch(e){}
};
reset();over=true;cam.position.set(0,2.8,9);loop();
