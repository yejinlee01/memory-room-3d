import * as THREE from 'three';
import './style.css';
import { move } from './navigation.js';

const canvas = document.querySelector('#world');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.55;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#d6c8bd');
scene.fog = new THREE.FogExp2('#d6c8bd', .012);
const camera = new THREE.PerspectiveCamera(74, innerWidth / innerHeight, .06, 150);
camera.rotation.order = 'YXZ';
const clock = new THREE.Clock();
const C = {
  cream: '#e7d8c9', plaster: '#cbbcb3', floor: '#a9947d', wood: '#8a6a50', woodLight: '#b99572',
  blue: '#74818b', blueLight: '#a6b1b4', quilt: '#d8ccca', blush: '#c6aaa0', grass: '#8b9b79',
  green: '#6e8068', gold: '#f6d89a', paper: '#eee0c9', dark: '#5d4e48', glass: '#dce9e9',
};
const mat = (color, opts = {}) => new THREE.MeshStandardMaterial({ color, roughness: .9, ...opts });
const mats = Object.fromEntries(Object.entries(C).map(([k, v]) => [k, mat(v)]));
const glowMat = new THREE.MeshBasicMaterial({ color: '#fff0ba' });
const group = new THREE.Group(); scene.add(group);
const meshes = [];
function add(mesh, parent = group) { parent.add(mesh); if (mesh.isMesh) { mesh.castShadow = true; mesh.receiveShadow = true; meshes.push(mesh); } return mesh; }
function box(x,y,z,w,h,d,m,rot=0) { const o=add(new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m)); o.position.set(x,y,z);o.rotation.y=rot;return o; }
function sphere(x,y,z,r,m,scale=[1,1,1]) { const o=add(new THREE.Mesh(new THREE.SphereGeometry(r,16,12),m));o.position.set(x,y,z);o.scale.set(...scale);return o; }
function cylinder(x,y,z,rt,rb,h,m,n=12) { const o=add(new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,n),m));o.position.set(x,y,z);return o; }
function tube(points,r,m,segments=32) { const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));return add(new THREE.Mesh(new THREE.TubeGeometry(curve,segments,r,8,false),m)); }
function plane(x,y,z,w,h,m,rotX=0,rotY=0) { const o=add(new THREE.Mesh(new THREE.PlaneGeometry(w,h),m));o.position.set(x,y,z);o.rotation.set(rotX,rotY,0);o.castShadow=false;return o; }
function light(x,y,z,color,intensity,distance) { const l=new THREE.PointLight(color,intensity,distance,2);l.position.set(x,y,z);scene.add(l);return l; }
let seed=65;function rnd(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;}
const palette=[mats.paper,mats.cream,mats.blueLight,mats.blush];

// The ordinary room is oversized relative to the 1.25 m eye height.
box(0,-.33,0,30,.65,22,mats.floor);
box(0,7.5,-11,30,15,.6,mats.plaster);
box(-15,7.5,0,.6,15,22,mats.plaster);
box(15,7.5,0,.6,15,22,mats.plaster);
box(0,15,0,30,.4,22,mats.cream);
for(let i=-14;i<=14;i+=2.1) box(i,.015,0,.035,.025,22,mat('#927f6c'));
for(let i=-10;i<=10;i+=2.1) box(0,.02,i,30,.025,.035,mat('#927f6c'));
for(const z of [-10.65,10.65]) {box(0,.26,z,30,.52,.15,mats.cream);box(0,14.5,z,30,.2,.15,mats.cream);}
for(const x of [-14.65,14.65]) box(x,.26,0,.15,.52,22,mats.cream);
scene.add(new THREE.HemisphereLight('#dce8f2','#a17d69',2.1));
const sun=new THREE.DirectionalLight('#fff0d5',2.8);sun.position.set(-5,13,-8);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-20;sun.shadow.camera.right=20;sun.shadow.camera.top=17;sun.shadow.camera.bottom=-17;sun.shadow.normalBias=.035;scene.add(sun);
light(-9,6,3,'#ffe6b9',2.8,13);light(8,5,0,'#ffdaa5',2.4,12);light(1,5,-7,'#c5e7f2',1.7,12);

// Window: a painted horizon behind a deep seat, so the view remains spatially legible.
box(0,7.4,-10.65,10,8.5,.2,mat('#a8baca',{emissive:'#738b9c',emissiveIntensity:.48}));
for(let i=0;i<7;i++) {const x=-4.4+i*1.5; sphere(x,6.3+rnd()*1.7,-10.46,1.2,mat('#f6ece0',{emissive:'#e9dac6',emissiveIntensity:.35}),[1.5,.38,.2]);}
for(let i=0;i<14;i++){const x=-4.8+i*.75;const h=1.1+rnd()*2.2;box(x,4.5+h/2,-10.38,.65,h,.12,mat(i%3?'#8998a0':'#a5a9a5',{emissive:'#6e7f8a',emissiveIntensity:.18}));}
box(2.5,7,-10.2,.3,7.4,.4,mats.cream);box(-2.5,7,-10.2,.3,7.4,.4,mats.cream);box(0,7,-10.2,.18,7.4,.4,mats.cream);box(0,7,-10.2,9,.2,.4,mats.cream);box(0,9.2,-10.2,9,.2,.4,mats.cream);box(0,4.3,-10.2,10,.42,.6,mats.cream);
box(0,2.85,-8.35,6.3,2.35,3.4,mats.cream);box(0,3.91,-8.3,6.5,.3,3.65,mats.paper);
for(const x of [-2.2,1.7]) sphere(x,4.22,-8.2,.66,mats.blueLight,[1.45,.37,.9]);
for(let i=0;i<4;i++){box(0,.19+i*.38,-4.15-i*.55,3.2,.38,.55,mats.cream);}
// A tiny imagined castle beyond the glass.
for(const [x,h] of [[-.9,2],[-.25,2.8],[.35,2.2],[1.05,3.2]]) {box(x,5.2+h/2,-10.25,.42,h,.12,mat('#778a99'));const roof=add(new THREE.Mesh(new THREE.ConeGeometry(.33,.6,4),mat('#7f8794')));roof.position.set(x,5.2+h+.27,-10.23);}
// Draped window curtains.
for(const side of [-1,1]) {const x=side*4.9;for(let i=0;i<5;i++) tube([[x+i*side*.06,11,-9.9],[x+i*side*.08,8,-9.7],[x+i*side*.04,5,-9.9]],.07,mat('#eee2d7',{transparent:true,opacity:.78}),10);}

// Bed hill and quilted blanket cave. The long ramp actually changes player height.
box(-9,1.13,-4.6,8.3,2.26,7.2,mats.woodLight);
box(-9,2.32,-4.7,8.5,.45,7.4,mats.cream);
sphere(-10.3,2.63,-6.4,1.15,mats.paper,[1.25,.45,.8]);
sphere(-7.9,2.65,-6.5,1.1,mats.blueLight,[1.3,.48,.8]);
for(let i=0;i<5;i++){const z=-6.6+i*1.1;sphere(-9.1,2.6,z,1.25,i%2?mats.blueLight:mats.quilt,[3.15,.27,.62]);}
// The slope surface is built from broad soft bands rather than a single rectangular board.
for(let i=0;i<16;i++){const z=3.8-i*.32;const y=.13+i*.145;box(-5.85,y-.11,z,1.9,.23,.39,i%4===0?mats.blueLight:mats.quilt);}
for(let i=0;i<8;i++) tube([[-11,2.4-i*.29,-1.1+i*.38],[-11.2,2.2-i*.27,.4+i*.4],[-11.4,1.8-i*.22,1.8+i*.4]],.08,mats.blue,12);
// A cave mouth with concentric blankets; the inside is walkable.
for(let j=0;j<6;j++){const z=4.6-j*.52;for(let i=0;i<17;i++){const a=Math.PI*i/16;const x=-9+2.15*Math.cos(a);const y=.05+2.0*Math.sin(a);sphere(x,y,z,.29,j%2?mats.quilt:mats.blueLight,[1.4,.8,.7]);}}
for(let i=0;i<11;i++){const z=4.2-i*.33;box(-9,.06,z,3.4,.09,.32,i%3===0?mats.paper:mats.floor);}
light(-9,1.2,2.5,'#fff0cf',2.3,5);
// A sleeping rabbit marks the hill without turning it into a literal game level.
sphere(-10,3.2,-5.9,.38,mats.paper,[1,.95,.8]);for(const x of [-10.18,-9.83])sphere(x,3.66,-5.95,.13,mats.paper,[.65,2.4,.7]);

// Desk forest, with a table-top route joined to the observatory by a book bridge.
box(8.2,3.05,-2.7,10,.42,6.2,mats.woodLight);
for(const x of [4.15,12.2])for(const z of [-5.15,-.25]) {const leg=box(x,1.42,z,.53,2.84,.6,mats.wood);leg.rotation.z=x<8?-.07:.07;}
box(8.1,2.5,-5.35,9,.16,.2,mats.wood);box(8.1,2.48,-.15,9,.16,.2,mats.wood);
for(let i=0;i<11;i++){const x=2.5+i*.28;const y=1.72+i*.13;const b=box(x,y,-5.9,.45,.19,1.2,i%2?mats.paper:mats.blue);b.rotation.z=-.1;}
// Table props: little paper mountains, books, pencils and a lamp.
for(let i=0;i<20;i++){const x=4.4+rnd()*7.5,z=-4.8+rnd()*3.7,h=.12+rnd()*.36;box(x,3.3+h/2,z,.34+rnd()*.3,h,.7+rnd()*.22,palette[i%palette.length],rnd()*.4-.2);}
for(let i=0;i<7;i++)cylinder(9.8+rnd()*1.1,3.35,-4.4+rnd()*1.1,.03,.03,.5+rnd()*.6,mats.woodLight,8);
cylinder(10.7,3.43,-4.7,.35,.45,.35,mats.dark);tube([[10.7,3.6,-4.7],[11.25,4.7,-4.7],[11.8,5.2,-4.7]],.06,mats.dark);sphere(11.8,5.2,-4.7,.55,mats.dark,[1,.55,1]);light(11.8,4.85,-4.5,'#ffe0a6',2.1,6);
// Under-desk den, set apart by fabric, lamps, and a small seat.
for(const x of [5.6,10.9]) tube([[x,2.8,-.15],[x+.1,2.2,.2],[x,1.3,.65]],.16,mats.quilt);
box(8.5,.4,-3.2,3.5,.35,1.5,mats.cream);sphere(8.5,.7,-3.2,1.15,mats.blush,[1.5,.35,.65]);
for(let i=0;i<5;i++){const x=6.4+i*.8;sphere(x,2.35,-4.75,.17,glowMat);light(x,2.33,-4.75,'#ffdba5',.28,2.3);}
// Climbing plant on the desk.
tube([[3.7,3.3,-3.1],[3.1,4.7,-3.5],[3.5,6,-3.9],[4.5,7,-4.2]],.08,mats.green,22);
for(let i=0;i<24;i++){const x=3.4+(rnd()-.5)*2,y=3.7+rnd()*4,z=-4+rnd()*1.5;sphere(x,y,z,.2,i%3?mats.green:mats.grass,[.8,1.4,.45]);}

// Fabric tunnel: repeated suspended arches and a path that loops to the drawer.
for(let j=0;j<9;j++){const z=2.5+j*.6;for(let i=0;i<=18;i++){const a=Math.PI*i/18;const x=9.9+2.45*Math.cos(a);const y=.25+2.6*Math.sin(a);sphere(x,y,z,.22,j%2?mats.paper:mats.quilt,[1.25,.75,.7]);}}
for(let i=0;i<11;i++)box(9.9,.065,2.7+i*.5,3.6,.1,.45,i%2?mats.floor:mats.paper);
light(9.8,1.6,5.6,'#ffe8c7',1.2,6);
// Drawer archive, with two open miniature landscapes.
box(13.2,4,-4.1,2.7,7.5,6.2,mats.woodLight);box(13.15,7.87,-4.1,3.1,.3,6.6,mats.wood);
for(let i=0;i<4;i++){const y=1.1+i*1.45;box(11.65,y,-4.1,.3,1.25,5.8,mats.woodLight);sphere(11.41,y,-4.1,.12,mats.gold);}
box(10.95,2.55,-4.1,1.8,.18,2.7,mats.woodLight);box(10.05,3.15,-4.1,.16,1.1,2.7,mats.woodLight);
for(let i=0;i<11;i++){const z=-5.2+rnd()*2.3;sphere(10.8+rnd()*.7,2.85,z,.13,i%2?mats.glass:mats.gold,[.7,1.7,.8]);}
light(10.45,3,-4,'#e2eafa',1.5,3);
// The drawer's accessible memory object is in front of the cabinet at floor level.
box(10.95,.45,-1.1,1.45,.22,1.1,mats.woodLight);sphere(10.95,.76,-1.1,.29,glowMat);

// Grass and stepping stones create a gentle floor-scale route through the large furniture.
const stone=mat('#c7b7a6');
for(let i=0;i<105;i++){const x=-13.6+rnd()*27,z=-9.6+rnd()*19;if(x<-5&&z<-1)continue;if(x>5&&x<13&&z>-6&&z<2)continue;const s=sphere(x,.04,z,.11+rnd()*.16,i%8===0?mats.paper:mats.grass,[1,.35,1]);s.castShadow=false;}
for(let i=0;i<62;i++){const x=-13+rnd()*26,z=-9+rnd()*18;if(x<-5&&z<-1)continue;if(x>5&&x<13&&z>-6&&z<2)continue;for(let j=0;j<3;j++)tube([[x,.03,z],[x+(rnd()-.5)*.12,.18+rnd()*.2,z+(rnd()-.5)*.12]],.012,i%3?mats.grass:mats.green,3);}
const route=[[-1,8],[-4,7],[-6,5],[-5,3],[-3,1],[-1,-1],[0,-3],[3,-2],[5,1],[7,4],[10,7],[13,7],[13,3],[11,1],[7,1],[3,3],[0,6],[-1,8]];
for(let i=0;i<route.length-1;i++){const [x,z]=route[i],[nx,nz]=route[i+1];const steps=Math.ceil(Math.hypot(nx-x,nz-z)*2);for(let s=0;s<steps;s++){const t=s/steps;const o=sphere(x+(nx-x)*t,.055,z+(nz-z)*t,.33,stone,[1,.14,.72]);o.rotation.y=Math.atan2(nx-x,nz-z);}}
// Hanging origami stars and fireflies.
const stars=[];
for(let i=0;i<28;i++){const x=-13+rnd()*26,z=-9+rnd()*18,y=4+rnd()*6;sphere(x,y,z,.07,glowMat);stars.push(light(x,y,z,'#ffdfa5',.12,2));}
function star(x,y,z,r){const shape=new THREE.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,rr=i%2?r*.43:r;const xx=Math.cos(a)*rr,yy=Math.sin(a)*rr;i?shape.lineTo(xx,yy):shape.moveTo(xx,yy);}shape.closePath();const o=add(new THREE.Mesh(new THREE.ShapeGeometry(shape),mat('#f1dcac',{side:THREE.DoubleSide})));o.position.set(x,y,z);return o;}
for(let i=0;i<13;i++){const x=-12+rnd()*24,y=8+rnd()*4,z=-8+rnd()*15;star(x,y,z,.22+rnd()*.2);tube([[x,15,z],[x,y+.25,z]],.007,mats.paper,2);}

const zones=[
  {id:'bed',name:'침대 언덕',x:-9.6,z:-4.2,y:2.7,r:2.8,title:'이불이 산이 되던 날',body:'침대 위에 올라서면 늘 같은 방도 멀리까지 펼쳐졌다. 베개 뒤에는 아직 이름 붙이지 않은 길이 있다.'},
  {id:'cave',name:'이불 동굴',x:-9,z:2.7,y:1,r:2.25,title:'나만 아는 작은 동굴',body:'담요 아래에서는 바깥의 소리가 조금 멀어진다. 아무도 찾지 않는 동안, 작은 불빛 하나가 길잡이가 된다.'},
  {id:'window',name:'창가 전망대',x:0,z:-7.5,y:4.15,r:2.6,title:'창밖의 나라',body:'유리 너머 건물은 성이 되고 구름은 지도가 된다. 망원경을 돌리면 오늘 가고 싶은 곳을 마음속으로 정할 수 있다.'},
  {id:'desk',name:'책상 숲',x:7.8,z:-2.7,y:3.35,r:3,title:'책과 연필의 숲',body:'책의 등은 오래된 절벽, 연필은 키 큰 나무였다. 숙제를 하던 책상에도 돌아갈 수 있는 모험길이 숨어 있다.'},
  {id:'den',name:'책상 아래 아지트',x:8.3,z:-2.6,y:.8,r:2.6,title:'책상 아래의 쉼',body:'몸을 작게 접고 앉으면 이곳은 가장 안전한 방이 된다. 별빛은 오래 머물러도 괜찮다고 말하는 것 같다.'},
  {id:'fabric',name:'천 터널',x:9.9,z:5.4,y:1.2,r:2.4,title:'천이 만든 비밀 통로',body:'얇은 천 한 장만 지나도 다른 세계에 들어온 듯하다. 다음 길은 서랍 속의 오래된 물건으로 이어진다.'},
  {id:'drawer',name:'서랍 아카이브',x:10.8,z:-.8,y:.8,r:2.3,title:'작은 것들의 아카이브',body:'잊어버린 종이별과 돌멩이, 아무 이유 없이 간직한 물건들이 아직 여기 있다. 꺼내 보는 순간 그날의 방이 다시 열린다.'},
];
const visited=new Set();const visitedList=document.querySelector('#visited-list');
for(const z of zones){const li=document.createElement('li');li.textContent=z.name;li.id=`visited-${z.id}`;visitedList.append(li);}
const pos=new THREE.Vector3(-1,0,8);let yaw=0,pitch=0,active=false,showMemory=false,showMap=false,currentZone=null;
const keys=new Set();const eye=1.27;const pause=document.querySelector('#pause'),memory=document.querySelector('#memory'),map=document.querySelector('#map'),prompt=document.querySelector('#prompt');
function setActive(v){active=v;pause.classList.toggle('hidden',v);if(v){canvas.requestPointerLock?.();}else if(document.pointerLockElement)document.exitPointerLock?.();}
document.querySelector('#enter').addEventListener('click',()=>setActive(true));
canvas.addEventListener('click',()=>{if(!showMemory&&!showMap&&active&&document.pointerLockElement!==canvas)canvas.requestPointerLock?.();});
document.addEventListener('pointerlockchange',()=>{if(document.pointerLockElement!==canvas&&active&&!showMemory&&!showMap){active=false;pause.classList.remove('hidden');}});
document.addEventListener('mousemove',e=>{if(document.pointerLockElement!==canvas||!active||showMemory||showMap)return;yaw-=e.movementX*.0022;pitch=Math.max(-1.32,Math.min(1.32,pitch-e.movementY*.0022));});
function toggleMap(force){showMap=force??!showMap;map.classList.toggle('hidden',!showMap);if(showMap&&document.pointerLockElement)document.exitPointerLock?.();if(!showMap&&active)canvas.requestPointerLock?.();}
document.querySelector('#map-toggle').onclick=()=>toggleMap();document.querySelector('#map-close').onclick=()=>toggleMap(false);
function toggleMemory(){if(showMemory){showMemory=false;memory.classList.add('hidden');if(active)canvas.requestPointerLock?.();return;}if(!currentZone)return;showMemory=true;visited.add(currentZone.id);document.querySelector(`#visited-${currentZone.id}`).classList.add('done');document.querySelector('#progress').textContent=`${visited.size} / 7 기억 발견`;document.querySelector('#memory-title').textContent=currentZone.title;document.querySelector('#memory-body').textContent=currentZone.body;memory.classList.remove('hidden');if(document.pointerLockElement)document.exitPointerLock?.();}
memory.onclick=toggleMemory;
document.addEventListener('keydown',e=>{if(['KeyW','KeyA','KeyS','KeyD','KeyE','KeyM','Escape'].includes(e.code))e.preventDefault();keys.add(e.code);if(e.repeat)return;if(e.code==='KeyE'){if(showMemory||active)toggleMemory();}if(e.code==='KeyM')toggleMap();if(e.code==='Escape'){if(showMemory){toggleMemory();return;}if(showMap){toggleMap(false);return;}if(active)setActive(false);}});
document.addEventListener('keyup',e=>keys.delete(e.code));
function nearestZone(){let best=null,distance=Infinity;for(const z of zones){const d=Math.hypot(pos.x-z.x,pos.z-z.z,(pos.y+eye-z.y)*1.2);if(d<z.r&&d<distance){best=z;distance=d;}}return best;}
function update(dt){
  if(active&&!showMemory&&!showMap){let dx=0,dz=0;if(keys.has('KeyW'))dz-=1;if(keys.has('KeyS'))dz+=1;if(keys.has('KeyA'))dx-=1;if(keys.has('KeyD'))dx+=1;const n=Math.hypot(dx,dz);if(n){dx/=n;dz/=n;const speed=3.4,cs=Math.cos(yaw),sn=Math.sin(yaw);const next=move(pos,(dx*cs+dz*sn)*speed*dt,(-dx*sn+dz*cs)*speed*dt);pos.copy(new THREE.Vector3(next.x,next.y,next.z));}}
  camera.position.set(pos.x,pos.y+eye+Math.sin(clock.elapsedTime*7)*.018*(keys.size>0&&active?1:0),pos.z);camera.rotation.set(pitch,yaw,0);
  currentZone=nearestZone();prompt.classList.toggle('hidden',!currentZone||showMemory||showMap||!active);if(currentZone)prompt.innerHTML=`<kbd>E</kbd>${currentZone.name} 살펴보기`;
  document.querySelector('#location').textContent=currentZone?.name??(pos.y>2?'높은 길':'방의 가운데');
  const dot=document.querySelector('#map-player');dot.style.left=`${((pos.x+14.3)/28.6)*100}%`;dot.style.top=`${((pos.z+10.3)/20.6)*100}%`;
  for(let i=0;i<stars.length;i++)stars[i].intensity=.09+.07*Math.sin(clock.elapsedTime*1.5+i);
}
function frame(){requestAnimationFrame(frame);update(Math.min(clock.getDelta(),.05));renderer.render(scene,camera);}frame();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
