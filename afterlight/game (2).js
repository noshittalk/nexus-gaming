import * as THREE from 'three';
import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js';

const root = document.querySelector('#scene');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x070b18);
scene.fog = new THREE.FogExp2(0x09101f, 0.0125);
const camera = new THREE.PerspectiveCamera(78, innerWidth / innerHeight, 0.1, 500);
camera.position.set(0, 1.75, 55);
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
root.appendChild(renderer.domElement);
const controls = new PointerLockControls(camera, renderer.domElement);
const touchMode = matchMedia('(pointer: coarse)').matches || innerWidth <= 800;
const touchStick = { x: 0, y: 0, active: false };
let lookPointer = null, lookLastX = 0, lookLastY = 0;
// PointerLockControls rotates the camera directly; the camera is already in the scene.

scene.add(new THREE.HemisphereLight(0x8eaaff, 0x10111c, 1.15));
const moon = new THREE.DirectionalLight(0x9cb8ff, 1.8); moon.position.set(-35, 55, 25); moon.castShadow = true; moon.shadow.mapSize.set(1024,1024); scene.add(moon);
const cyanLight = new THREE.PointLight(0x28e8ef, 80, 70, 2); cyanLight.position.set(-25, 10, -4); scene.add(cyanLight);
const pinkLight = new THREE.PointLight(0xf044aa, 75, 70, 2); pinkLight.position.set(26, 9, -25); scene.add(pinkLight);
const violetLight = new THREE.PointLight(0x7960ff, 65, 60, 2); violetLight.position.set(2, 12, 30); scene.add(violetLight);

const mat = (color, roughness=.72, metalness=.18, emissive=0x000000, intensity=0) => new THREE.MeshStandardMaterial({color,roughness,metalness,emissive,emissiveIntensity:intensity});
const asphalt = mat(0x111827,.35,.45), concrete = mat(0x202a3b,.82,.15), darkGlass = mat(0x101a31,.22,.65,0x08152a,.5), cyan = mat(0x43f7f0,.28,.35,0x22dfe5,2.4), pink = mat(0xff4fb9,.28,.25,0xf01891,2.1), violet = mat(0x9c83ff,.28,.3,0x6749ff,2.1), yellow = mat(0xffd36b,.35,.2,0x9a5a0b,.7);

const floor = new THREE.Mesh(new THREE.PlaneGeometry(150,150), asphalt); floor.rotation.x=-Math.PI/2; floor.receiveShadow=true; scene.add(floor);
// Three long lanes, separated by architecture and marked with luminous road lines.
for (const x of [-20,0,20]) {
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(.12,.025,112), x===0?pink:cyan);
  stripe.position.set(x,.025,0); scene.add(stripe);
  const laneLabel = makeText(x===-20?'WEST LANE':x===0?'MIDLINE':'EAST LANE', x===0?pink:cyan);
  laneLabel.position.set(x,3,-48); scene.add(laneLabel);
}
for(let z=-54;z<=54;z+=12){const dash=new THREE.Mesh(new THREE.BoxGeometry(1.1,.025,.16),mat(0x46536b,.5,.1,0x27384c,.5));dash.position.set(0,.035,z);scene.add(dash)}
// Wet street patches with glossy reflections.
for(let i=0;i<38;i++){
  const w=1+Math.random()*5,h=.5+Math.random()*2;
  const puddle=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({color:0x26384a,roughness:.12,metalness:.8,transparent:true,opacity:.46}));
  puddle.rotation.x=-Math.PI/2;puddle.position.set((Math.random()-.5)*82,.045,(Math.random()-.5)*105);scene.add(puddle);
}

const obstacles=[]; const rooftops=[]; const zipLines=[]; const stairRuns=[];
function building(x,z,w,d,h,accent=cyan,name=''){
  const group=new THREE.Group(); group.position.set(x,0,z); scene.add(group);
  const body=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),concrete);body.position.y=h/2;body.castShadow=true;body.receiveShadow=true;group.add(body);
  const roof=new THREE.Mesh(new THREE.BoxGeometry(w+.15,.28,d+.15),mat(0x26334a,.5,.4));roof.position.y=h+.14;roof.castShadow=true;group.add(roof);
  const cap=new THREE.Mesh(new THREE.BoxGeometry(w*.82,.12,.12),accent);cap.position.set(0,h+.34,d/2+.02);group.add(cap);
  for(let y=1.2;y<h-0.4;y+=1.6){for(let xx=-w/2+1;xx<w/2-0.5;xx+=2.5){const win=new THREE.Mesh(new THREE.BoxGeometry(.95,.62,.055),Math.random()>.52?darkGlass:mat(0x29465a,.28,.2,0x0b6870,.7));win.position.set(xx,y,d/2+.035);group.add(win)}}
  if(name){const sign=makeText(name,accent);sign.position.set(0,h+1.35,d/2+.15);group.add(sign)}
  obstacles.push({x,z,w,d,h}); rooftops.push({x,z,w,d,h});
  return group;
}
function makeText(text, material){const c=document.createElement('canvas');c.width=512;c.height=96;const ctx=c.getContext('2d');ctx.clearRect(0,0,512,96);ctx.font='900 46px Arial';ctx.textAlign='center';ctx.shadowColor='#5cf4ef';ctx.shadowBlur=18;ctx.fillStyle='#e9ffff';ctx.fillText(text,256,64);const tex=new THREE.CanvasTexture(c);const m=new THREE.Mesh(new THREE.PlaneGeometry(8,1.5),new THREE.MeshBasicMaterial({map:tex,transparent:true,side:THREE.DoubleSide,depthWrite:false}));return m;}

// Buildings form three distinct close-quarters routes, leaving cross-connectors open.
building(-34,-36,17,19,3.2,cyan,'NIGHT MARKET'); building(-34,-4,17,18,5,pink,'NEON TEA'); building(-34,31,17,19,3.2,violet,'KAIRO');
building(0,-39,16,16,3.2,pink,'AFTERLIGHT'); building(0,-4,18,17,9,cyan,'SECTOR 09'); building(0,34,16,17,3.2,violet,'NEXUS');
building(34,-34,17,20,3.2,violet,'VOIDLINE'); building(34,2,17,18,5,cyan,'ARCADE'); building(34,35,17,18,3.2,pink,'SYNTH');
// Rooftop stair runs make the low zipline buildings climbable on foot.
function addStairs(x,z,depth=19,height=3.2){const count=6,stepDepth=.82,rise=height/count,front=z+depth/2;for(let i=0;i<count;i++){const top=(i+1)*rise,sz=front+(count-i-.5)*stepDepth;const step=new THREE.Mesh(new THREE.BoxGeometry(3.1,top,stepDepth),mat(0x29364b,.78,.2));step.position.set(x,top/2,sz);step.castShadow=true;step.receiveShadow=true;scene.add(step);stairRuns.push({x,z:sz,w:3.1,d:stepDepth,h:top});}}
addStairs(-34,-36);addStairs(-34,31);addStairs(0,-39,16);addStairs(0,34,17);addStairs(34,-34,20);addStairs(34,35,18);

// Small cover blocks and alley barriers.
for(const [x,z,w,d,h] of [[-14,-22,5,7,2.1],[14,-21,5,7,2.1],[-15,20,5,7,2.1],[15,20,5,7,2.1],[-7,48,8,3,1.6],[7,-50,8,3,1.6]]){
 const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(0x344258,.8,.18));b.position.set(x,h/2,z);b.castShadow=true;b.receiveShadow=true;scene.add(b);obstacles.push({x,z,w,d,h});
}
// Raised roof access: low platforms at the outer edges, reachable with a running jump.
for(const [x,z] of [[-34,-36],[-34,31],[0,-39],[0,34],[34,-34],[34,35]]){
 const roof=rooftops.find(r=>r.x===x&&r.z===z); if(!roof)continue;
 const beacon=new THREE.Mesh(new THREE.CylinderGeometry(.18,.18,.2,12),cyan);beacon.position.set(x,roof.h+.5,z);scene.add(beacon);
 const ring=new THREE.Mesh(new THREE.TorusGeometry(.62,.045,8,32),cyan);ring.rotation.x=Math.PI/2;ring.position.set(x,roof.h+.8,z);scene.add(ring);
}

function addZip(a,b,label){
 const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b);
 const curve=new THREE.LineCurve3(start,end);const cable=new THREE.Mesh(new THREE.TubeGeometry(curve,32,.055,6,false),cyan);scene.add(cable);
 for(const p of [start,end]){const orb=new THREE.Mesh(new THREE.SphereGeometry(.28,12,10),cyan);orb.position.copy(p);scene.add(orb);const halo=new THREE.Mesh(new THREE.TorusGeometry(.58,.035,8,28),violet);halo.position.copy(p);halo.rotation.x=Math.PI/2;scene.add(halo)}
 zipLines.push({start,end,label});
}
addZip([-34,4.5,-36],[0,4.5,-39],'WEST TO MID');addZip([0,4.5,-39],[34,4.5,-34],'MID TO EAST');addZip([-34,4.5,31],[0,4.5,34],'LOWER CROSSING');addZip([0,4.5,34],[34,4.5,35],'EAST ROOFTOPS');
// Distant skyline silhouettes.
for(let i=0;i<34;i++){const x=(Math.random()-.5)*145,z=(Math.random()>.5?-1:1)*(65+Math.random()*24),w=3+Math.random()*8,d=3+Math.random()*8,h=12+Math.random()*30;const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(0x101a2c,.9,.1));m.position.set(x,h/2,z);scene.add(m);}

// Rain streaks.
const rainCount=1000, rainGeo=new THREE.BufferGeometry(), rainPos=new Float32Array(rainCount*3);
for(let i=0;i<rainCount;i++){rainPos[i*3]=(Math.random()-.5)*110;rainPos[i*3+1]=Math.random()*35;rainPos[i*3+2]=(Math.random()-.5)*110;}
rainGeo.setAttribute('position',new THREE.BufferAttribute(rainPos,3));const rain=new THREE.Points(rainGeo,new THREE.PointsMaterial({color:0x8cdcff,size:.075,transparent:true,opacity:.55}));scene.add(rain);

const keys=Object.create(null);let velocity=new THREE.Vector3(),vertical=0,grounded=true,jumps=0,crouched=false,sliding=0,zipping=null,zipT=0,lastZip=null,toastTimer=0;
const playerRadius=.48,eyeHeight=1.72,gravity=22;
const stateEl=document.querySelector('#movementState'),zipHint=document.querySelector('#zipHint'),prompt=document.querySelector('#prompt'),toast=document.querySelector('#toast');
function notify(s){toast.textContent=s;toast.classList.add('show');toastTimer=2.0}
function playerFeet(){return camera.position.y-(crouched?1.05:eyeHeight)}
function overlapsBuilding(x,z,feet){for(const b of obstacles){if(x>b.x-b.w/2-playerRadius&&x<b.x+b.w/2+playerRadius&&z>b.z-b.d/2-playerRadius&&z<b.z+b.d/2+playerRadius&&feet<b.h-.05)return true;}return false;}
function roofAt(x,z){let best=0;for(const st of stairRuns){if(x>st.x-st.w/2&&x<st.x+st.w/2&&z>st.z-st.d/2&&z<st.z+st.d/2)best=Math.max(best,st.h);}for(const r of rooftops){if(x>r.x-r.w/2+.25&&x<r.x+r.w/2-.25&&z>r.z-r.d/2+.25&&z<r.z+r.d/2-.25&&camera.position.y-eyeHeight>=r.h-.35)best=Math.max(best,r.h);}return best;}
function closestZip(){let best=null,dist=999;for(const line of zipLines){for(const [p,other] of [[line.start,line.end],[line.end,line.start]]){const d=camera.position.distanceTo(p);if(d<dist){dist=d;best={line,from:p,to:other,dist};}}}return best;}
function tryZip(){const near=closestZip();if(!near||near.dist>3.4){notify('NO ZIPLINE ANCHOR IN RANGE');return;}zipping={from:near.from.clone(),to:near.to.clone(),duration:Math.max(.7,near.from.distanceTo(near.to)/26)};zipT=0;velocity.set(0,0,0);vertical=0;notify('ZIPLINE ENGAGED · '+near.line.label);}
function move(dt){
 if(zipping){zipT+=dt/zipping.duration;const t=Math.min(1,zipT);const p=zipping.from.clone().lerp(zipping.to,t);p.y+=Math.sin(t*Math.PI)*1.8;camera.position.copy(p);camera.position.y-=.15;if(t>=1){zipping=null;vertical=-1;notify('ROOFTOP TRANSFER COMPLETE');}return;}
 const forward=new THREE.Vector3();camera.getWorldDirection(forward);forward.y=0;forward.normalize();const right=new THREE.Vector3().crossVectors(forward,new THREE.Vector3(0,1,0)).normalize();
 const wish=new THREE.Vector3();if(keys.KeyW||keys.ArrowUp)wish.add(forward);if(keys.KeyS||keys.ArrowDown)wish.sub(forward);if(keys.KeyD||keys.ArrowRight)wish.add(right);if(keys.KeyA||keys.ArrowLeft)wish.sub(right);if(touchStick.active){wish.addScaledVector(forward,-touchStick.y);wish.addScaledVector(right,touchStick.x);}if(wish.lengthSq())wish.normalize();
 const sprint=keys.ShiftLeft||keys.ShiftRight||document.querySelector('#touchSprint')?.classList.contains('active');const speed=sliding>0?16:sprint?11:7.3;const target=wish.multiplyScalar(speed);const accel=grounded?13:5;
 velocity.x=THREE.MathUtils.damp(velocity.x,target.x,accel,dt);velocity.z=THREE.MathUtils.damp(velocity.z,target.z,accel,dt);
 const oldX=camera.position.x,oldZ=camera.position.z;let nx=oldX+velocity.x*dt,nz=oldZ+velocity.z*dt;const feet=playerFeet();
 const stepX=roofAt(nx,oldZ),stepZ=roofAt(nx,nz);
 if(stepX>feet+.62||overlapsBuilding(nx,oldZ,feet)){nx=oldX;velocity.x=0;}
 if(stepZ>feet+.62||overlapsBuilding(nx,nz,feet)){nz=oldZ;velocity.z=0;}
 camera.position.x=THREE.MathUtils.clamp(nx,-57,57);camera.position.z=THREE.MathUtils.clamp(nz,-60,60);
 vertical-=gravity*dt;camera.position.y+=vertical*dt;
 let floorY=0;const roof=roofAt(camera.position.x,camera.position.z);if(roof>0)floorY=roof;
 const eye=crouched?1.05:eyeHeight;
 if(camera.position.y<floorY+eye){camera.position.y=floorY+eye;vertical=0;grounded=true;jumps=0;}else grounded=false;
 if(sliding>0)sliding=Math.max(0,sliding-dt);
 if(!grounded&&camera.position.y<eye){camera.position.y=eye;vertical=0;grounded=true;jumps=0;}
}
function updateHud(){const n=closestZip();const ready=n&&n.dist<3.4;zipHint.classList.toggle('ready',!!ready);zipHint.querySelector('b').textContent=ready?'[E] CONNECT':'NOT IN RANGE';document.querySelector('#coords').textContent=`X ${String(Math.round(camera.position.x+60)).padStart(3,'0')} · Z ${String(Math.round(camera.position.z+60)).padStart(3,'0')}`;stateEl.textContent=zipping?'ZIPLINING':sliding>0?'SLIDING':crouched?'CROUCHING':!grounded?'AIRBORNE':keys.ShiftLeft?'SPRINTING':'READY';}
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);if(controls.isLocked||touchMode){move(dt);}else if(zipping){move(dt);}for(let i=0;i<rainCount;i++){rainPos[i*3+1]-=dt*24;if(rainPos[i*3+1]<0){rainPos[i*3+1]=35;rainPos[i*3]=(Math.random()-.5)*110;rainPos[i*3+2]=(Math.random()-.5)*110;}}rainGeo.attributes.position.needsUpdate=true;updateHud();if(toastTimer>0){toastTimer-=dt;if(toastTimer<=0)toast.classList.remove('show');}renderer.render(scene,camera);}
const clock=new THREE.Clock();

document.addEventListener('keydown',e=>{keys[e.code]=true;if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();if(e.code==='Space'&&!e.repeat&&!zipping){if(grounded||jumps<2){vertical=grounded?8.7:7.8;grounded=false;jumps++;notify(jumps===2?'DOUBLE JUMP':'JUMP');}}if(e.code==='ControlLeft'||e.code==='ControlRight'){crouched=true;if(grounded){sliding=.68;const dir=new THREE.Vector3();camera.getWorldDirection(dir);dir.y=0;dir.normalize();velocity.addScaledVector(dir,9);}}if(e.code==='KeyC')crouched=true;if(e.code==='KeyE'&&!e.repeat)tryZip();if(e.code==='Escape'){zipping=null;}});
document.addEventListener('keyup',e=>{keys[e.code]=false;if(e.code==='ControlLeft'||e.code==='ControlRight'||e.code==='KeyC')crouched=false;});
document.addEventListener('mousemove',()=>{if(controls.isLocked&&zipping)zipping=null;});
renderer.domElement.addEventListener('click',()=>{if(touchMode)return;if(!document.querySelector('#startOverlay').classList.contains('hide'))return;if(!document.querySelector('#helpPanel').hidden)return;if(!controls.isLocked&&!zipping)controls.lock();});
controls.addEventListener('lock',()=>{});controls.addEventListener('unlock',()=>{});
document.querySelector('#deployBtn').addEventListener('click',()=>{document.querySelector('#startOverlay').classList.add('hide');if(!touchMode)controls.lock();else notify('TOUCH CONTROLS ONLINE · SWIPE TO LOOK');});
document.querySelector('#helpBtn').addEventListener('click',()=>{document.querySelector('#helpPanel').hidden=false;if(!touchMode)controls.unlock();});
document.querySelector('#closeHelp').addEventListener('click',()=>document.querySelector('#helpPanel').hidden=true);
// Virtual joystick: left thumb controls forward/back/strafe.
const stickBase=document.querySelector('#stickBase'),stickKnob=document.querySelector('#stickKnob');
let stickPointer=null;
function setStick(e){const r=stickBase.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=e.clientX-cx,dy=e.clientY-cy;const max=43,len=Math.hypot(dx,dy)||1;if(len>max){dx=dx/len*max;dy=dy/len*max;}touchStick.x=dx/max;touchStick.y=dy/max;stickKnob.style.transform=`translate(${dx}px,${dy}px)`;}
stickBase.addEventListener('pointerdown',e=>{e.preventDefault();stickPointer=e.pointerId;stickBase.setPointerCapture(e.pointerId);touchStick.active=true;setStick(e);});
stickBase.addEventListener('pointermove',e=>{if(e.pointerId===stickPointer)setStick(e);});
function releaseStick(e){if(e.pointerId!==stickPointer)return;stickPointer=null;touchStick.active=false;touchStick.x=touchStick.y=0;stickKnob.style.transform='translate(0,0)';}
stickBase.addEventListener('pointerup',releaseStick);stickBase.addEventListener('pointercancel',releaseStick);
// Right-side swipe look. Pointer lock is intentionally not used on phones.
const lookArea=document.querySelector('#touchLook');
lookArea.addEventListener('pointerdown',e=>{if(!touchMode)return;e.preventDefault();lookPointer=e.pointerId;lookLastX=e.clientX;lookLastY=e.clientY;lookArea.setPointerCapture(e.pointerId);});
lookArea.addEventListener('pointermove',e=>{if(e.pointerId!==lookPointer)return;e.preventDefault();const dx=e.clientX-lookLastX,dy=e.clientY-lookLastY;lookLastX=e.clientX;lookLastY=e.clientY;camera.rotation.order='YXZ';camera.rotation.y-=dx*.0042;camera.rotation.x-=dy*.0035;camera.rotation.x=THREE.MathUtils.clamp(camera.rotation.x,-1.35,1.35);});
function endLook(e){if(e.pointerId===lookPointer)lookPointer=null;}lookArea.addEventListener('pointerup',endLook);lookArea.addEventListener('pointercancel',endLook);
function jump(){if(!zipping&&(grounded||jumps<2)){vertical=grounded?8.7:7.8;grounded=false;jumps++;notify(jumps===2?'DOUBLE JUMP':'JUMP');}}
document.querySelector('#touchJump').addEventListener('pointerdown',e=>{e.preventDefault();jump();});
document.querySelector('#touchSprint').addEventListener('pointerdown',e=>{e.preventDefault();e.currentTarget.classList.add('active');});
function stopSprint(e){e.currentTarget.classList.remove('active');}document.querySelector('#touchSprint').addEventListener('pointerup',stopSprint);document.querySelector('#touchSprint').addEventListener('pointercancel',stopSprint);document.querySelector('#touchSprint').addEventListener('pointerleave',stopSprint);
const crouchBtn=document.querySelector('#touchCrouch');crouchBtn.addEventListener('pointerdown',e=>{e.preventDefault();crouched=true;crouchBtn.classList.add('active');});function stopCrouch(){crouched=false;crouchBtn.classList.remove('active');}crouchBtn.addEventListener('pointerup',stopCrouch);crouchBtn.addEventListener('pointercancel',stopCrouch);crouchBtn.addEventListener('pointerleave',stopCrouch);
document.querySelector('#touchSlide').addEventListener('pointerdown',e=>{e.preventDefault();if(grounded){sliding=.68;const dir=new THREE.Vector3();camera.getWorldDirection(dir);dir.y=0;dir.normalize();velocity.addScaledVector(dir,9);notify('SLIDE');}});
document.querySelector('#touchZip').addEventListener('pointerdown',e=>{e.preventDefault();tryZip();});
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));});
animate();
