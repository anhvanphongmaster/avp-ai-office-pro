import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';
const canvas=document.querySelector('#office-canvas');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.6));renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.16;
const scene=new THREE.Scene();scene.background=new THREE.Color('#101820');scene.fog=new THREE.Fog('#101820',55,115);
const camera=new THREE.PerspectiveCamera(38,innerWidth/innerHeight,.1,180);
const target=new THREE.Vector3(0,1.1,0);let theta=.12,phi=.92,radius=39;
function placeCamera(){camera.position.set(radius*Math.sin(theta)*Math.sin(phi),target.y+radius*Math.cos(phi),radius*Math.cos(theta)*Math.sin(phi));camera.lookAt(target)}placeCamera();
scene.add(new THREE.HemisphereLight('#fff0d6','#35434b',2.05));
const sun=new THREE.DirectionalLight('#ffe0ac',3.1);sun.position.set(-15,28,18);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-25;sun.shadow.camera.right=25;sun.shadow.camera.top=25;sun.shadow.camera.bottom=-25;scene.add(sun);
const fill=new THREE.DirectionalLight('#9eb9ce',.75);fill.position.set(18,15,-12);scene.add(fill);
const world=new THREE.Group();scene.add(world);
const M={
 floor:new THREE.MeshStandardMaterial({color:'#b8b0a3',roughness:.78}),concrete:new THREE.MeshStandardMaterial({color:'#626d75',roughness:.62}),
 wall:new THREE.MeshStandardMaterial({color:'#554239',roughness:.82}),wood:new THREE.MeshStandardMaterial({color:'#4b2c1d',roughness:.72}),
 wood2:new THREE.MeshStandardMaterial({color:'#96704b',roughness:.62}),glass:new THREE.MeshPhysicalMaterial({color:'#a9d1dc',roughness:.12,metalness:.08,transparent:true,opacity:.22,side:THREE.DoubleSide}),
 frame:new THREE.MeshStandardMaterial({color:'#232b30',metalness:.55,roughness:.42}),glow:new THREE.MeshStandardMaterial({color:'#ffca74',emissive:'#ff9d35',emissiveIntensity:2.4}),
 dark:new THREE.MeshStandardMaterial({color:'#11191f',roughness:.55}),stone:new THREE.MeshStandardMaterial({color:'#dfd5c2',roughness:.88})
};
function box(p,w,h,d,m,x,y,z,cast=true,receive=true){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=cast;o.receiveShadow=receive;p.add(o);return o}
function line(p,x1,z1,x2,z2,y,t=.05){const len=Math.hypot(x2-x1,z2-z1),o=box(p,len,t,.06,M.glow,(x1+x2)/2,y,(z1+z2)/2,false,false);o.rotation.y=-Math.atan2(z2-z1,x2-x1);return o}
function texture(title,sub='',w=1024,h=256){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.fillStyle='#171d23';g.beginPath();g.roundRect(8,8,w-16,h-16,34);g.fill();g.strokeStyle='#d9bd8b';g.lineWidth=8;g.stroke();g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff5e4';g.font='bold 66px Arial';g.fillText(title,w/2,sub?h*.42:h*.53,w-80);if(sub){g.fillStyle='#d9d2c6';g.font='36px Arial';g.fillText(sub,w/2,h*.76,w-80)}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
function sign(p,title,sub,x,y,z,w,h){const m=new THREE.MeshBasicMaterial({map:texture(title,sub),transparent:true,side:THREE.DoubleSide});const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);o.position.set(x,y,z);p.add(o);return o}
function pillar(x,z,h=3.2){box(world,.09,h,.09,M.frame,x,h/2,z,false,false)}
// PHASE 1 — footprint, clipped corners, glass envelope, central spine and main entry.
box(world,100,.25,100,new THREE.MeshStandardMaterial({color:'#17221f',roughness:1}),0,-.3,0,false,true);
box(world,28,.36,15,M.floor,0,0,0,false,true);
const grout=new THREE.MeshStandardMaterial({color:'#999184',roughness:1});
for(let x=-13.5;x<=13.5;x+=1.4)box(world,.012,.008,14.7,grout,x,.184,0,false,false);
for(let z=-7;z<=7;z+=1.4)box(world,27.7,.008,.012,grout,0,.184,z,false,false);
const outline=[[-14,-6.15],[-12.65,-7.5],[12.65,-7.5],[14,-6.15],[14,6.15],[12.65,7.5],[-12.65,7.5],[-14,6.15]];
outline.forEach((a,i)=>{const b=outline[(i+1)%outline.length],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz),ang=-Math.atan2(dz,dx);if(i!==5){if(i===3||i===7){const pane=box(world,len,3.05,.07,M.glass,(a[0]+b[0])/2,1.72,(a[1]+b[1])/2,false,false);pane.rotation.y=ang;for(let n=0;n<=8;n++){const t=n/8;pillar(a[0]+dx*t,a[1]+dz*t,3.18)}}else{const w=box(world,len,3.55,.24,M.wall,(a[0]+b[0])/2,1.95,(a[1]+b[1])/2);w.rotation.y=ang}}const cap=box(world,len,.32,.52,M.concrete,(a[0]+b[0])/2,3.78,(a[1]+b[1])/2);cap.rotation.y=ang});
for(const side of [-1,1]){const start=side<0?-13.35:3.85,end=side<0?-3.85:13.35,step=(end-start)/6;for(let i=0;i<6;i++){const x=start+step*(i+.5);box(world,step-.06,3.08,.055,M.glass,x,1.72,7.34,false,false);pillar(start+i*step,7.34)}}
box(world,6.15,.34,.58,M.concrete,0,3.74,7.43);
for(const x of [-2.65,-1.12,1.12,2.65]){const w=Math.abs(x)>2?1.48:1.02;box(world,w,3.02,.06,M.glass,x,1.58,7.23,false,false);box(world,.055,3.02,.09,M.frame,x,1.58,7.18,false,false);if(Math.abs(x)<2)box(world,.045,1,.1,M.glow,x+(x<0?.34:-.34),1.55,7.13,false,false)}
for(const side of [-1,1]){for(let z=-5.9;z<=5.9;z+=1.5)box(world,.08,3.12,.09,M.frame,side*13.88,1.72,z,false,false);line(world,side*13.7,-6.1,side*13.7,6.1,3.99,.06)}
for(let x=-12.5;x<=12.5;x+=1.55)box(world,.045,2.8,.045,M.frame,x,1.55,-7.38,false,false);
for(const side of [-1,1]){const x=side*3.45;box(world,.07,3.15,12.5,M.glass,x,1.7,.05,false,false);for(let z=-6.15;z<=6.15;z+=1.5)box(world,.08,3.2,.08,M.frame,x,1.72,z,false,false)}
box(world,4.8,4.15,.5,M.wood,0,2.18,-6.65);
for(let x=-2.25;x<=2.25;x+=.16)box(world,.045,4,.07,M.wood2,x,2.18,-6.35,false,false);
sign(world,'AVP OFFICE PRO','',0,2.85,-6.05,4.25,1.15);
box(world,8,.22,1,M.concrete,0,-.12,8,false,true);
for(let i=0;i<3;i++)box(world,8.6-i*.5,.16,.48,M.stone,0,-.18-i*.11,8.65+i*.43,false,true);
line(world,-3,7.22,3,7.22,3.96,.08);
sign(world,'VĂN PHÒNG 1','CREATIVE STUDIO',-8.7,4.35,-7.1,7,1.55);
sign(world,'VĂN PHÒNG 2','OPERATIONS CENTER',8.7,4.35,-7.1,7,1.55);
const planter=new THREE.MeshStandardMaterial({color:'#25332d',roughness:.92});
for(const x of [-12,-8,-4,4,8,12]){box(world,.9,.42,.9,planter,x,.38,8.2,false,true);const soil=new THREE.Mesh(new THREE.CylinderGeometry(.34,.38,.12,20),new THREE.MeshStandardMaterial({color:'#382b1f'}));soil.position.set(x,.65,8.2);world.add(soil)}
// Drag to orbit; wheel to zoom.
let drag=false,lx=0,ly=0;
canvas.addEventListener('pointerdown',e=>{drag=true;lx=e.clientX;ly=e.clientY;canvas.setPointerCapture(e.pointerId)});
canvas.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-lx,dy=e.clientY-ly;lx=e.clientX;ly=e.clientY;theta-=dx*.005;phi=Math.max(.35,Math.min(1.35,phi+dy*.004));placeCamera()});
canvas.addEventListener('pointerup',()=>drag=false);canvas.addEventListener('pointercancel',()=>drag=false);
canvas.addEventListener('wheel',e=>{e.preventDefault();radius=Math.max(23,Math.min(60,radius+e.deltaY*.025));placeCamera()},{passive:false});
function resize(){renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}addEventListener('resize',resize);
document.querySelector('#reset-view').addEventListener('click',()=>{theta=.12;phi=.92;radius=39;placeCamera()});
document.querySelector('#top-view').addEventListener('click',()=>{theta=0;phi=.18;radius=42;placeCamera()});
document.querySelector('#front-view').addEventListener('click',()=>{theta=0;phi=1.24;radius=40;placeCamera()});
function animate(){requestAnimationFrame(animate);renderer.render(scene,camera)}animate();
