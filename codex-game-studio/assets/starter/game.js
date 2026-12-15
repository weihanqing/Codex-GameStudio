// Adapted from Donchitos' one-shot-lean. See LICENSE-Game-Studios.txt.
'use strict';
const params = new URLSearchParams(location.search);
const tune = new Proxy({}, {get: (_, k) => CONFIG[k].value});
const STEP=1/60, clock=window.GAME_CLOCK || {now:()=>performance.now()/1000};
const CHEAP=params.get('render')==='cheap';
const el = id=>document.getElementById(id);
const canvas=el('game'), renderer=new THREE.WebGLRenderer({canvas,antialias:!CHEAP});
renderer.setPixelRatio(CHEAP ? .5 : Math.min(devicePixelRatio||1,2));
const world=new THREE.Scene(), camera=new THREE.PerspectiveCamera(52,1,.1,155);
world.fog=new THREE.Fog(0xffddc4,19,76);
const sky=document.createElement('canvas'); sky.width=8; sky.height=512;
const ctx=sky.getContext('2d'), grad=ctx.createLinearGradient(0,0,0,512);
['#335cc1','#68beea','#ffddbc','#f29994','#6b76ba'].forEach((c,i)=>grad.addColorStop(i/4,c));
ctx.fillStyle=grad; ctx.fillRect(0,0,8,512);
world.background=new THREE.CanvasTexture(sky); world.background.colorSpace=THREE.SRGBColorSpace;
world.add(new THREE.HemisphereLight(0xfffaf5,0x818bc7,1.55));
const sun=new THREE.DirectionalLight(0xffefc0,1.78); sun.position.set(6,9,4);world.add(sun);
function mesh(parent,geo,color,x,y,z,unlit=false){
  const material=unlit?new THREE.MeshBasicMaterial({color}):new THREE.MeshStandardMaterial({color,flatShading:true});
  const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);parent.add(m);return m;
}
const disk=mesh(world,new THREE.SphereGeometry(5,42,20),0xfff3b7,13,9,-67,true);disk.material.fog=false;
const plane=new THREE.Group();world.add(plane);
const sphere=new THREE.SphereGeometry(1,14,10),box=new THREE.BoxGeometry(1,1,1);
mesh(plane,sphere,0xff602d,0,0,0).scale.set(.31,.31,1.04);
mesh(plane,sphere,0x1c486a,0,.19,0).scale.set(.25,.26,.51);
mesh(plane,box,0xfdf1cf,0,-.01,-.12).scale.set(2.52,.105,.46);
mesh(plane,box,0xfef7dc,0,.1,.79).scale.set(1.08,.09,.29);
mesh(plane,box,0xff572a,0,.28,.83).scale.set(.11,.59,.37);
for(const s of [-1,1])mesh(plane,box,0xff612e,1.08*s,0,-.12).scale.set(.18,.113,.47);
const prop=mesh(plane,box,0x26384a,0,0,-1.02);prop.scale.set(.09,1.23,.055);
let deco=9281;
const rnd=()=>((deco=Math.imul(deco,1664525)+1013904223>>>0)/4294967296);
const hills=[];
for(let i=0;i<64;i++){
  const h=3+rnd()*13, x=(i%2?1:-1)*(10+rnd()*21);
  const m=mesh(world,new THREE.ConeGeometry(4+rnd()*7,h,6),[0x585894,0x7573b0,0x997fb9,0x506899][i%4],x,h*.5-9,0);
  m.userData.z=rnd()*85;hills.push(m);
}
for(let i=0;i<96;i++){
  const puff=mesh(world,sphere,0xfff9f4,(rnd()-.5)*44,-3-rnd()*3,0);
  puff.scale.set(2+rnd()*4,.9+rnd()*1.5,2+rnd()*4);puff.userData.z=rnd()*85;hills.push(puff);
}
const rings=Array.from({length:4},()=>{
  const group=new THREE.Group();world.add(group);
  mesh(group,new THREE.TorusGeometry(1.47,.149,10,48),0xffad17,0,0,0);
  mesh(group,new THREE.TorusGeometry(1.42,.046,8,48),0xfff6b8,0,0,.138,true);
  for(let i=0;i<8;i++)mesh(group,box,0xfff9da,1.47*Math.sin(i*Math.PI/4),1.47*Math.cos(i*Math.PI/4),.15,true).scale.set(.095,.095,.06);
  return group;
});
function fit(){
  camera.aspect=innerWidth/innerHeight;
  camera.position.set(0,5.15,Math.max(7.5,10.7/camera.aspect));
  camera.lookAt(0,2.84,0);camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);
}
addEventListener('resize',fit);fit();
const down=new Set(),hit=new Set(),events=[];
let state,scene,seed,audio,muted=false;
function rng(){
  seed=(seed+0x6D2B79F5)|0;
  let t=Math.imul(seed^(seed>>>15),seed|1);
  t^=t+Math.imul(t^(t>>>7),t|61);
  return ((t^(t>>>14))>>>0)/4294967296;
}
function tone(freq){
  if(!audio||muted||!tune.volume)return;
  const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;
  o.frequency.value=freq;g.gain.setValueAtTime(tune.volume*.4,t);g.gain.exponentialRampToValueAtTime(.0001,t+.18);
  o.connect(g).connect(audio.destination);o.start(t);o.stop(t+.19);
}
function press(code){
  if(!audio && window.AudioContext)audio=window.GAME_AUDIO||new AudioContext();
  if(audio?.state==='suspended')audio.resume();
  hit.add(code);
}
addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight','KeyA','KeyD','KeyR','KeyP','KeyM','Escape','Enter','Space'].includes(e.code))return;
  if(e.target.closest('input,textarea,select'))return;
  e.preventDefault();if(!e.repeat){down.add(e.code);press(e.code)}
});
addEventListener('keyup',e=>down.delete(e.code));
canvas.addEventListener('pointerdown',e=>press(scene==='play'?(e.clientX<innerWidth/2?'ArrowLeft':'ArrowRight'):'Enter'));
el('go').onclick=()=>press('Enter');el('pause').onclick=()=>press('KeyP');
addEventListener('blur',()=>{down.clear();hit.clear();if(scene==='play'&&!params.has('manual'))scene='pause'});
function reset(){
  seed=Number(params.get('seed'))||CONFIG.seed;
  state={t:0,score:0,lives:3,lane:0,x:0,distance:0,next:0,lanes:[0,-1,1],message:'',until:0};
  for(let i=3;i<13;i++)state.lanes.push((state.lanes[i-1]+2+Math.floor(rng()*2))%3-1);
  events.length=0;
}
const is=(...keys)=>keys.some(k=>hit.has(k));
const ringZ=i=>state.distance-19-i*tune.spacing;
function update(){
  if(is('KeyM'))muted=!muted;
  if(is('KeyR')){reset();scene='play';return}
  if(scene==='pause'){if(is('KeyP','Escape','Enter','Space'))scene='play';return}
  if(scene!=='play'){if(is('Enter','Space')){reset();scene='play'}return}
  if(is('KeyP','Escape')){scene='pause';return}
  state.t+=STEP;state.distance+=tune.speed*STEP;
  state.lane=THREE.MathUtils.clamp(state.lane+Number(is('ArrowRight','KeyD'))-Number(is('ArrowLeft','KeyA')),-1,1);
  state.x+=(3.2*state.lane-state.x)*(1-Math.exp(-tune.steering*STEP));
  if(ringZ(state.next)>=0){
    const ok=Math.abs(state.x-3.2*state.lanes[state.next++])<=tune.radius;
    if(ok){state.score++;tone(820)}else{state.lives--;tone(170)}
    events.push(ok?'score':'miss');state.message=ok?'+1':'漏掉一个';state.until=state.t+.6;
    if(state.score>=8)scene='results';else if(!state.lives)scene='over';
  }
}
function draw(){
  plane.position.set(state.x,1.8+.065*Math.sin(state.t*4),0);
  plane.rotation.z=(state.x-state.lane*3.2)*.16;prop.rotation.z=state.t*40;
  hills.forEach(m=>m.position.z=(m.userData.z+state.distance*.65)%85-76);
  rings.forEach((m,i)=>{
    const k=state.next+i;
    m.visible=scene!=='title' && k<state.lanes.length && ringZ(k)>-76;
    m.position.set(3.2*(state.lanes[k]||0),1.8,ringZ(k));
  });
  renderer.render(world,camera);
  document.querySelector('header').hidden=scene==='title';el('score').textContent='金环  '+state.score+' / 8';el('life').textContent='机会  '+state.lives;
  el('pause').hidden=scene!=='play';el('panel').hidden=scene==='play'||scene==='figures';
  el('note').textContent=state.t<state.until?state.message:'';
  const info={title:[document.title,'开始飞行'],pause:['已暂停','继续飞行'],results:['穿云成功','再飞一次'],over:['航程结束','再试一次']}[scene];
  if(info){el('title').textContent=info[0];el('go').textContent=info[1]}
}
function step(n=1,render=true){for(let i=0;i<n;i++){update();hit.clear()}if(render)draw()}
window.game={get scene(){return scene},get state(){return state},events,press:code=>hit.add(code),hold(code,on){
  if(on&&!down.has(code)){down.add(code);hit.add(code)}else if(!on)down.delete(code)
},step};
reset();scene=['title','play','figures'].includes(params.get('scene'))?params.get('scene'):'title';
let last=clock.now(),acc=0;
function frame(){
  const now=clock.now();acc+=Math.min(.25,Math.max(0,now-last));last=now;
  while(acc>=STEP){step(1,false);acc-=STEP}
  draw();requestAnimationFrame(frame);
}
draw();if(params.get('manual')!=='1')requestAnimationFrame(frame);
