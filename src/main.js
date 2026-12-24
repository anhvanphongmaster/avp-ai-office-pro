import * as THREE from './vendor/three.module.js';

const canvas=document.querySelector('#office-canvas');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.25));renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=false;renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.98;
const scene=new THREE.Scene();scene.background=new THREE.Color('#162019');scene.fog=new THREE.Fog('#162019',72,140);
const camera=new THREE.PerspectiveCamera(38,innerWidth/innerHeight,.1,180);
const target=new THREE.Vector3(0,1.1,0);let theta=.035,phi=1.05,radius=27.5;
function renderScene(){renderer.render(scene,camera)}
function placeCamera(){camera.position.set(radius*Math.sin(theta)*Math.sin(phi),target.y+radius*Math.cos(phi),radius*Math.cos(theta)*Math.sin(phi));camera.lookAt(target)}placeCamera();
scene.add(new THREE.HemisphereLight('#fff0d6','#35434b',2.0));
const sun=new THREE.DirectionalLight('#ffe0ac',2.7);sun.position.set(-15,28,18);sun.castShadow=false;scene.add(sun);
const fill=new THREE.DirectionalLight('#9eb9ce',.42);fill.position.set(18,15,-12);scene.add(fill);
const world=new THREE.Group();scene.add(world);
const M={
 floor:new THREE.MeshStandardMaterial({color:'#d0c5b3',roughness:.48,metalness:.035}),concrete:new THREE.MeshStandardMaterial({color:'#69747a',roughness:.62}),
 wall:new THREE.MeshStandardMaterial({color:'#756858',roughness:.82}),wood:new THREE.MeshStandardMaterial({color:'#4b2c1d',roughness:.72}),
 wood2:new THREE.MeshStandardMaterial({color:'#96704b',roughness:.62}),glass:new THREE.MeshPhysicalMaterial({color:'#d3e1df',roughness:.1,metalness:.025,transparent:true,opacity:.13,side:THREE.DoubleSide}),
 frame:new THREE.MeshStandardMaterial({color:'#232b30',metalness:.55,roughness:.42}),glow:new THREE.MeshStandardMaterial({color:'#ffca74',emissive:'#ff9d35',emissiveIntensity:2.4}),
 dark:new THREE.MeshStandardMaterial({color:'#11191f',roughness:.55}),stone:new THREE.MeshStandardMaterial({color:'#dfd5c2',roughness:.88}),gold:new THREE.MeshStandardMaterial({color:'#efc477',metalness:.62,roughness:.26,emissive:'#6c4114',emissiveIntensity:.6})
};
// Procedural architectural surface maps: warm honed stone and vertical timber grain.
function makeSurface(base,vein,repeatX,repeatY,grain=false){
 const c=document.createElement('canvas');c.width=512;c.height=512;const g=c.getContext('2d');
 g.fillStyle=base;g.fillRect(0,0,512,512);
 for(let i=0;i<(grain?170:240);i++){
  const x=Math.random()*512,y=Math.random()*512,a=.018+Math.random()*.045;
  g.strokeStyle=vein;g.globalAlpha=a;g.lineWidth=grain?1+Math.random()*2:1;
  g.beginPath();g.moveTo(x,y);g.lineTo(x+(grain?Math.random()*3-1.5:18+Math.random()*70),y+(grain?26+Math.random()*140:Math.random()*8-4));g.stroke();
 }
 g.globalAlpha=1;
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(repeatX,repeatY);t.anisotropy=8;return t;
}
M.floor.map=makeSurface('#cfc4b2','#807769',5,3,false);M.floor.needsUpdate=true;
M.wood.map=makeSurface('#493126','#d19b62',1.2,2.4,true);M.wood.needsUpdate=true;
M.wood2.map=makeSurface('#876044','#d8b47e',1.2,2,true);M.wood2.needsUpdate=true;
function box(p,w,h,d,m,x,y,z,cast=true,receive=true){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=cast;o.receiveShadow=receive;p.add(o);return o}
function roundedBoxGeometry(w,h,d,r=.1){
 const x=w/2,y=h/2,rr=Math.min(r,w*.24,h*.24);
 const sh=new THREE.Shape();
 sh.moveTo(-x+rr,-y);sh.lineTo(x-rr,-y);sh.quadraticCurveTo(x,-y,x,-y+rr);
 sh.lineTo(x,y-rr);sh.quadraticCurveTo(x,y,x-rr,y);
 sh.lineTo(-x+rr,y);sh.quadraticCurveTo(-x,y,-x,y-rr);
 sh.lineTo(-x,-y+rr);sh.quadraticCurveTo(-x,-y,-x+rr,-y);
 const geo=new THREE.ExtrudeGeometry(sh,{depth:d,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:rr*.22,bevelThickness:rr*.22,curveSegments:6});
 geo.translate(0,0,-d/2);geo.computeVertexNormals();return geo;
}
function line(p,x1,z1,x2,z2,y,t=.05){const len=Math.hypot(x2-x1,z2-z1),o=box(p,len,t,.06,M.glow,(x1+x2)/2,y,(z1+z2)/2,false,false);o.rotation.y=-Math.atan2(z2-z1,x2-x1);return o}
function drawBoardIcon(g,kind,cx,cy,scale=1){
 g.save();g.translate(cx,cy);g.scale(scale,scale);g.strokeStyle='#f4dcae';g.fillStyle='rgba(244,220,174,.08)';g.lineWidth=11;g.lineCap='round';g.lineJoin='round';
 const path=(points)=>{g.beginPath();points.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke()};
 if(kind==='creative'){g.strokeRect(-54,-38,108,78);path([[-54,-38],[-28,-62],[0,-38],[28,-62],[54,-38]]);g.strokeRect(-45,-58,90,18);g.beginPath();g.moveTo(-1,-10);g.lineTo(24,3);g.lineTo(-1,17);g.closePath();g.stroke()}
 else if(kind==='operations'){path([[-58,-20],[0,-55],[58,-20],[0,15],[-58,-20]]);path([[-58,4],[0,39],[58,4]]);path([[-58,28],[0,63],[58,28]])}
 else if(kind==='idea'){g.beginPath();g.arc(0,-13,34,Math.PI*1.08,Math.PI*1.92);g.stroke();path([[-23,9],[-18,31],[18,31],[23,9]]);path([[-13,45],[13,45]]);path([[0,-72],[0,-58]]);path([[-68,-16],[-54,-11]]);path([[68,-16],[54,-11]]);path([[-47,-62],[-37,-51]]);path([[47,-62],[37,-51]])}
 else if(kind==='content'){g.strokeRect(-43,-58,86,116);path([[-22,-27],[23,-27]]);path([[-22,-4],[23,-4]]);path([[-22,19],[23,19]])}
 else if(kind==='video'){g.strokeRect(-52,-31,72,62);path([[20,-17],[58,-39],[58,39],[20,17]])}
 else if(kind==='website'){g.strokeRect(-57,-43,114,72);path([[-57,-20],[57,-20]]);path([[0,29],[0,49]]);path([[-28,50],[28,50]])}
 else if(kind==='contact'){g.beginPath();g.roundRect(-60,-42,120,75,20);g.stroke();path([[-24,33],[-43,53],[-38,29]]);[-25,0,25].forEach(x=>{g.beginPath();g.arc(x,-5,5,0,Math.PI*2);g.fill()})}
 else if(kind==='support'){g.beginPath();g.arc(0,0,53,Math.PI,Math.PI*2);g.stroke();g.strokeRect(-60,-3,20,42);g.strokeRect(40,-3,20,42);path([[40,37],[24,52],[0,52]])}
 g.restore();
}
function boardTexture(title,subtitle,icon,w=1600,h=430){
 const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');
 g.clearRect(0,0,w,h);g.shadowColor='rgba(244,184,94,.28)';g.shadowBlur=23;
 const r=58;g.beginPath();g.roundRect(13,13,w-26,h-26,r);g.fillStyle='#101820';g.fill();g.shadowBlur=0;
 g.strokeStyle='#d6bd91';g.lineWidth=9;g.stroke();
 g.strokeStyle='rgba(245,213,163,.28)';g.lineWidth=3;g.beginPath();g.roundRect(28,28,w-56,h-56,r-13);g.stroke();
 drawBoardIcon(g,icon,145,h/2,.94);
 const left=285,available=w-left-55;
 g.textAlign='left';g.textBaseline='middle';g.fillStyle='#fff7e8';
 let size=title.length>23?88:title.length>17?98:112;g.font='800 '+size+'px Arial';
 while(g.measureText(title).width>available&&size>48){size-=3;g.font='800 '+size+'px Arial'}
 g.fillText(title,left,subtitle?h*.39:h*.51,available);
 if(subtitle){g.fillStyle='#e2d6c4';let subSize=49;g.font='500 '+subSize+'px Arial';while(g.measureText(subtitle).width>available&&subSize>27){subSize-=2;g.font='500 '+subSize+'px Arial'}g.fillText(subtitle,left,h*.76,available)}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;
}
function labelPanel(p,title,subtitle,icon,x,y,z,w,h){
 const backing=new THREE.Mesh(roundedBoxGeometry(w,h,.12,.13),new THREE.MeshStandardMaterial({color:'#111820',roughness:.34,metalness:.22}));
 backing.position.set(x,y,z-.055);backing.castShadow=false;backing.receiveShadow=false;p.add(backing);
 const face=new THREE.Mesh(new THREE.PlaneGeometry(w-.08,h-.08),new THREE.MeshBasicMaterial({map:boardTexture(title,subtitle,icon),transparent:true,side:THREE.DoubleSide,toneMapped:false}));
 face.position.set(x,y,z+.012);p.add(face);
 return backing;
}
function wallBrand(p,x,y,z,w,h){
 const c=document.createElement('canvas');c.width=1000;c.height=560;const g=c.getContext('2d');
 g.clearRect(0,0,c.width,c.height);g.textAlign='center';g.lineCap='square';g.lineJoin='miter';
 g.shadowColor='#ffc36b';g.shadowBlur=30;g.strokeStyle='#ffe0a4';g.lineWidth=28;
 g.beginPath();g.moveTo(390,240);g.lineTo(500,42);g.lineTo(610,240);g.stroke();
 g.shadowBlur=0;g.fillStyle='#fff0d2';g.font='800 82px Arial';g.fillText('AVP OFFICE PRO',500,365);
 g.fillStyle='#e6d4b6';g.font='500 34px Arial';g.fillText('SÁNG TẠO  •  VẬN HÀNH',500,430);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
 const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,transparent:true,side:THREE.DoubleSide,depthWrite:false,toneMapped:false}));
 m.position.set(x,y,z);p.add(m);return m;
}
function pillar(x,z,h=3.2){box(world,.09,h,.09,M.frame,x,h/2,z,false,false)}
// PHASE 1 — footprint, clipped corners, glass envelope, central spine and main entry.
box(world,100,.25,100,new THREE.MeshStandardMaterial({color:'#202a22',roughness:1}),0,-.3,0,false,true);
box(world,28,.36,15,M.floor,0,0,0,false,true);
const grout=new THREE.MeshStandardMaterial({color:'#999184',roughness:1});
for(let x=-13.5;x<=13.5;x+=1.4)box(world,.012,.008,14.7,grout,x,.184,0,false,false);
for(let z=-7;z<=7;z+=1.4)box(world,27.7,.008,.012,grout,0,.184,z,false,false);
const outline=[[-14,-6.15],[-12.65,-7.5],[12.65,-7.5],[14,-6.15],[14,6.15],[12.65,7.5],[-12.65,7.5],[-14,6.15]];
outline.forEach((a,i)=>{const b=outline[(i+1)%outline.length],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz),ang=-Math.atan2(dz,dx);if(i!==5){if(i===3||i===7){const pane=box(world,len,3.05,.07,M.glass,(a[0]+b[0])/2,1.72,(a[1]+b[1])/2,false,false);pane.rotation.y=ang;for(let n=0;n<=8;n++){const t=n/8;pillar(a[0]+dx*t,a[1]+dz*t,3.18)}}else{const w=box(world,len,3.55,.24,M.wall,(a[0]+b[0])/2,1.95,(a[1]+b[1])/2);w.rotation.y=ang}}const cap=box(world,len,.32,.52,M.concrete,(a[0]+b[0])/2,3.78,(a[1]+b[1])/2);cap.rotation.y=ang});
for(const side of [-1,1]){const start=side<0?-13.35:3.85,end=side<0?-3.85:13.35,step=(end-start)/6;for(let i=0;i<6;i++){const x=start+step*(i+.5);box(world,step-.06,3.08,.055,M.glass,x,1.72,7.34,false,false);pillar(start+i*step,7.34)}}
box(world,6.15,.34,.58,M.concrete,0,3.74,7.43);
const frontGlazing=[[-2.55,1.5],[-1.35,.9],[-.4,.78],[.4,.78],[1.35,.9],[2.55,1.5]];
for(const [x,w] of frontGlazing){box(world,w,3.02,.06,M.glass,x,1.58,7.23,false,false);box(world,.055,3.02,.09,M.frame,x-w/2,1.58,7.18,false,false);box(world,.055,3.02,.09,M.frame,x+w/2,1.58,7.18,false,false)}
for(const x of [-.1,.1])box(world,.035,.62,.07,M.glow,x,1.6,7.12,false,false)
for(const side of [-1,1]){for(let z=-5.9;z<=5.9;z+=1.5)box(world,.08,3.12,.09,M.frame,side*13.88,1.72,z,false,false);line(world,side*13.7,-6.1,side*13.7,6.1,3.99,.06)}
for(let x=-12.5;x<=12.5;x+=1.55)box(world,.045,2.8,.045,M.frame,x,1.55,-7.38,false,false);
// Rear-wall ribbon windows divided into four bays behind the work areas.
for(const x of [-11.55,-5.35,5.35,11.55]){
 const w=Math.abs(x)>10?2.55:2.25;
 box(world,w,1.72,.055,M.glass,x,2.18,-7.34,false,false);
 box(world,w,.07,.09,M.frame,x,1.29,-7.29,false,false);
 box(world,w,.07,.09,M.frame,x,3.07,-7.29,false,false);
 for(const dx of [-w/2,0,w/2])box(world,.055,1.72,.08,M.frame,x+dx,2.18,-7.29,false,false);
 box(world,w-.12,.025,.08,M.glow,x,1.34,-7.23,false,false);
}

for(const side of [-1,1]){const x=side*3.45;box(world,.07,3.15,12.5,M.glass,x,1.7,.05,false,false);for(let z=-6.15;z<=6.15;z+=1.5)box(world,.08,3.2,.08,M.frame,x,1.72,z,false,false)}
box(world,4.8,4.15,.5,M.wood,0,2.18,-6.65);
for(let x=-2.25;x<=2.25;x+=.16)box(world,.045,4,.07,M.wood2,x,2.18,-6.35,false,false);
wallBrand(world,0,2.82,-6.365,3.75,2.1);
box(world,8,.22,1,M.concrete,0,-.12,8,false,true);
for(let i=0;i<3;i++)box(world,8.6-i*.5,.16,.48,M.stone,0,-.18-i*.11,8.65+i*.43,false,true);
line(world,-3,7.22,3,7.22,3.96,.08);
labelPanel(world,'VĂN PHÒNG 1','SÁNG TẠO • SẢN XUẤT','creative',-8.7,4.35,-7.1,7.1,1.48);
labelPanel(world,'VĂN PHÒNG 2','VẬN HÀNH • HỖ TRỢ','operations',8.7,4.35,-7.1,7.1,1.48);
const planter=new THREE.MeshStandardMaterial({color:'#25332d',roughness:.92});
for(const x of [-12,-8,-4,4,8,12]){box(world,.9,.42,.9,planter,x,.38,8.2,false,true);const soil=new THREE.Mesh(new THREE.CylinderGeometry(.34,.38,.12,20),new THREE.MeshStandardMaterial({color:'#382b1f'}));soil.position.set(x,.65,8.2);world.add(soil)}

// PHASE 2 — six workstations arranged in two wings, matching the reference image.
const deskTop=new THREE.MeshStandardMaterial({color:'#d6b98b',roughness:.58});
const deskEdge=new THREE.MeshStandardMaterial({color:'#9b784e',roughness:.62});
const chairMat=new THREE.MeshStandardMaterial({color:'#171c20',roughness:.7});
const metal=new THREE.MeshStandardMaterial({color:'#4d5559',metalness:.72,roughness:.34});
function screenMap(title,index){
 const c=document.createElement('canvas');c.width=768;c.height=480;const g=c.getContext('2d');
 const grad=g.createLinearGradient(0,0,768,480);grad.addColorStop(0,'#183342');grad.addColorStop(1,'#07131d');g.fillStyle=grad;g.fillRect(0,0,768,480);
 g.fillStyle='#d9b978';g.fillRect(0,0,768,54);g.fillStyle='#172c38';g.font='700 27px Arial';g.textBaseline='middle';g.textAlign='left';
 let fs=27;while(g.measureText(title).width>720&&fs>16){fs-=1;g.font='700 '+fs+'px Arial'}g.fillStyle='#172c38';g.fillText(title,22,27);
 g.fillStyle='#263d4b';g.fillRect(18,74,185,385);g.fillRect(220,74,530,170);g.fillRect(220,260,250,199);g.fillRect(488,260,262,199);
 for(let n=0;n<7;n++){g.fillStyle=n%2?'#406b78':'#8cb7b8';g.fillRect(35,98+n*48,90+((index+n)%3)*22,17)}
 g.strokeStyle='#79c0c7';g.lineWidth=6;g.beginPath();g.moveTo(245,220);for(let n=0;n<8;n++)g.lineTo(260+n*62,175+Math.sin(n+index)*48);g.stroke();
 for(let n=0;n<5;n++){g.fillStyle=['#d5a45c','#69a9ab','#8294b1','#b6c8b2','#9e7caa'][n];g.fillRect(242+n*43,430-(n*33),24,38+n*33)}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;
}
function monitor(x,z,title,index){
 box(world,.94,.67,.105,M.dark,x,1.34,z,false,false);
 const face=new THREE.Mesh(new THREE.PlaneGeometry(.83,.55),new THREE.MeshBasicMaterial({map:screenMap(title,index)}));face.position.set(x,1.34,z+.057);world.add(face);
 box(world,.09,.22,.11,metal,x,1.0,z,false,false);box(world,.42,.055,.28,metal,x,.88,z+.01,false,false);
}
function chair(x,z){
 const chairSeat=new THREE.Mesh(roundedBoxGeometry(.78,.16,.72,.07),chairMat);chairSeat.position.set(x,.72,z);chairSeat.castShadow=true;world.add(chairSeat);
 const chairBack=new THREE.Mesh(roundedBoxGeometry(.78,.82,.16,.08),chairMat);chairBack.position.set(x,1.15,z+.28);chairBack.castShadow=true;world.add(chairBack);
 box(world,.12,.48,.14,metal,x,.39,z);
 for(const dx of [-.43,.43]){
  const arm=new THREE.Mesh(roundedBoxGeometry(.12,.09,.55,.035),chairMat);arm.position.set(x+dx,.99,z+.08);world.add(arm);
  box(world,.045,.22,.045,metal,x+dx, .83,z+.08,false,false);
 }
 const hub=new THREE.Mesh(new THREE.CylinderGeometry(.12,.12,.1,14),metal);hub.position.set(x,.24,z);world.add(hub);
 for(let a=0;a<5;a++){const angle=a*Math.PI*2/5,dx=Math.cos(angle)*.39,dz=Math.sin(angle)*.39;const leg=box(world,.42,.055,.065,metal,x+dx/2,.2,z+dz/2);leg.rotation.y=-angle;const wheel=new THREE.Mesh(new THREE.SphereGeometry(.075,8,8),chairMat);wheel.position.set(x+dx,.12,z+dz);world.add(wheel)}
}
function workstation(zone){
 const x=zone.side*8.65,z=zone.row*4.35;
 box(world,7.25,.14,1.28,deskTop,x,.91,z);
 box(world,7.3,.07,1.32,deskEdge,x,.82,z);
 for(const dx of [-3.18,3.18])box(world,.12,.78,.12,metal,x+dx,.42,z,false,true);
 // Two integrated drawer pedestals under the desk, with shallow drawer fronts and brass pulls.
 for(const dx of [-2.88,2.88]){
  box(world,.68,.66,.82,deskEdge,x+dx,.43,z-.02,false,true);
  for(const y of [.28,.48,.68]){
   box(world,.58,.15,.025,deskTop,x+dx,y,z+.405,false,false);
   box(world,.12,.025,.035,M.gold,x+dx,y,z+.43,false,false);
  }
 }
 zone.screens.forEach((offset,i)=>monitor(x+offset,z-.35,zone.screenTitle,i+zone.row*3+(zone.side>0?8:0)));
 // Keyboard / mouse details at each active work position.
 for(const dx of [-1.8,1.8]){
  box(world,.72,.035,.28,M.dark,x+dx,.995,z+.34,false,false);
  const mouse=new THREE.Mesh(new THREE.SphereGeometry(.09,10,8),chairMat);mouse.scale.set(1,.35,1.35);mouse.position.set(x+dx+.48,1.0,z+.32);world.add(mouse);
  chair(x+dx,z+1.28);
 }
 const tag=labelPanel(world,zone.label,zone.description,zone.icon,x,2.5,z+.72,3.65,.92);
 zone.group=tag;
}
const zones=[
 {side:-1,row:-1,label:'Ý TƯỞNG',description:'NGHIÊN CỨU • LẬP KẾ HOẠCH',icon:'idea',screenTitle:'Ý TƯỞNG & KẾ HOẠCH',screens:[-2.55,-1.7,1.7,2.55]},
 {side:-1,row:0,label:'NỘI DUNG',description:'BIÊN TẬP • KỊCH BẢN • TÀI LIỆU',icon:'content',screenTitle:'NỘI DUNG',screens:[-1.65,1.65]},
 {side:-1,row:1,label:'SẢN XUẤT VIDEO',description:'QUAY • DỰNG • HẬU KỲ',icon:'video',screenTitle:'DỰNG VIDEO',screens:[-2.8,-1.4,0,1.4,2.8]},
 {side:1,row:-1,label:'QUẢN TRỊ WEBSITE',description:'PHÁT TRIỂN • CẬP NHẬT • BẢO TRÌ',icon:'website',screenTitle:'QUẢN TRỊ WEBSITE',screens:[-2.8,-1.4,0,1.4,2.8]},
 {side:1,row:0,label:'KÊNH LIÊN HỆ',description:'GMAIL • ZALO • FACEBOOK • TIKTOK',icon:'contact',screenTitle:'KÊNH LIÊN HỆ',screens:[]},
 {side:1,row:1,label:'CHĂM SÓC KHÁCH HÀNG',description:'TIẾP NHẬN • TƯ VẤN • HỖ TRỢ',icon:'support',screenTitle:'CHĂM SÓC KHÁCH HÀNG',screens:[-2.45,-1.25,1.25,2.45]}
];
zones.forEach(workstation);
// The contact hub uses four service tiles instead of desktop monitors, as in the reference.
const channelX=8.65,channelZ=0;
function iconTile(x,z,kind){
 const c=document.createElement('canvas');c.width=220;c.height=220;const g=c.getContext('2d');
 g.fillStyle='#f6f6f2';g.beginPath();g.roundRect(9,9,202,202,36);g.fill();
 g.strokeStyle='#d4d8d6';g.lineWidth=3;g.stroke();
 if(kind==='gmail'){
  g.lineWidth=17;g.lineCap='round';g.lineJoin='round';
  g.strokeStyle='#4285f4';g.beginPath();g.moveTo(47,157);g.lineTo(47,75);g.lineTo(109,123);g.stroke();
  g.strokeStyle='#ea4335';g.beginPath();g.moveTo(47,75);g.lineTo(110,123);g.lineTo(173,75);g.stroke();
  g.strokeStyle='#34a853';g.beginPath();g.moveTo(173,75);g.lineTo(173,157);g.stroke();
  g.strokeStyle='#fbbc04';g.beginPath();g.moveTo(47,119);g.lineTo(47,157);g.stroke();
 }else if(kind==='zalo'){
  g.fillStyle='#0879e8';g.beginPath();g.roundRect(28,47,164,120,35);g.fill();
  g.beginPath();g.moveTo(70,159);g.lineTo(58,186);g.lineTo(102,164);g.fill();
  g.fillStyle='#fff';g.font='bold 54px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText('Zalo',110,109);
 }else if(kind==='facebook'){
  g.fillStyle='#1877f2';g.beginPath();g.roundRect(42,26,136,168,30);g.fill();
  g.fillStyle='#fff';g.font='bold 166px Arial';g.textAlign='center';g.textBaseline='alphabetic';g.fillText('f',116,170);
 }else if(kind==='tiktok'){
  g.fillStyle='#101318';g.beginPath();g.roundRect(12,12,196,196,34);g.fill();
  g.lineWidth=22;g.lineCap='round';g.strokeStyle='#25f4ee';g.beginPath();g.moveTo(119,48);g.lineTo(119,132);g.quadraticCurveTo(116,173,76,164);g.stroke();
  g.strokeStyle='#fe2c55';g.beginPath();g.moveTo(137,42);g.lineTo(137,126);g.quadraticCurveTo(134,167,94,158);g.stroke();
  g.strokeStyle='#fff';g.lineWidth=17;g.beginPath();g.moveTo(128,40);g.lineTo(128,124);g.quadraticCurveTo(125,165,85,156);g.stroke();
  g.fillStyle='#fff';g.beginPath();g.arc(82,151,19,0,Math.PI*2);g.fill();
 }
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
 const m=new THREE.Mesh(new THREE.PlaneGeometry(.72,.72),new THREE.MeshBasicMaterial({map:t,side:THREE.DoubleSide}));
 m.position.set(x,1.85,z);world.add(m);
}
['gmail','zalo','facebook','tiktok'].forEach((kind,i)=>iconTile(channelX-1.55+i*1.03,channelZ-.31,kind));
// Video-production green screen, tripod and camera on the outer left side of the video desk.
box(world,.12,2.42,.1,M.frame,-12.25,1.55,4.0,false,false);
box(world,1.55,2.3,.08,new THREE.MeshStandardMaterial({color:'#28a34d',roughness:.5,emissive:'#0b4018',emissiveIntensity:.25}),-12.25,1.58,4.0,false,false);
const camBody=box(world,.55,.38,.42,M.dark,-12.15,1.7,5.15);
const lens=new THREE.Mesh(new THREE.CylinderGeometry(.12,.16,.32,18),metal);lens.rotation.x=Math.PI/2;lens.position.set(-12.15,1.7,5.52);world.add(lens);
for(let a=0;a<3;a++){const ang=a*Math.PI*2/3,leg=box(world,.07,1.45,.07,metal,-12.15+Math.cos(ang)*.45,.78,5.15+Math.sin(ang)*.45);leg.rotation.z=Math.cos(ang)*-.3;leg.rotation.x=Math.sin(ang)*.3}
// Rear shelving units behind left and right wings, with book spines.
function bookshelf(x){
 box(world,3.1,2.55,.22,M.wood,x,1.45,-7.05);
 for(const y of [.35,1.15,1.95,2.55])box(world,3.1,.075,.38,deskEdge,x,y,-6.82);
 for(const dx of [-1.48,0,1.48])box(world,.07,2.55,.3,M.wood2,x+dx,1.45,-6.8,false,false);
 for(let s=0;s<2;s++)for(let n=0;n<9;n++){const h=.35+(n%3)*.12;box(world,.12,h,.24,new THREE.MeshStandardMaterial({color:['#7a4934','#b18b54','#40565b','#8b7770'][ (n+s)%4],roughness:.85}),x-1.35+n*.32,.4+h/2+s*1.05,-6.8,false,false)}
}
bookshelf(-8.9);bookshelf(8.9);


// PHASE 3 — signature lobby, indoor planting, warm architectural lighting and facade detail.
const foliage=new THREE.MeshStandardMaterial({color:'#426b3a',roughness:.86});
const foliageLight=new THREE.MeshStandardMaterial({color:'#668a48',roughness:.82});
const ceramic=new THREE.MeshStandardMaterial({color:'#ddd4c3',roughness:.48});

function potPlant(x,z,s=1){
 const pot=new THREE.Mesh(new THREE.CylinderGeometry(.25*s,.34*s,.48*s,20),ceramic);pot.position.set(x,.42*s,z);world.add(pot);
 const soil=new THREE.Mesh(new THREE.CylinderGeometry(.24*s,.24*s,.07*s,18),new THREE.MeshStandardMaterial({color:'#3b2b1d'}));soil.position.set(x,.67*s,z);world.add(soil);
 const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.045*s,.075*s,1.0*s,8),new THREE.MeshStandardMaterial({color:'#735037'}));trunk.position.set(x,1.18*s,z);world.add(trunk);
 const leafGeometry=new THREE.SphereGeometry(1,8,7);
 for(let i=0;i<13;i++){const a=i*Math.PI*2/13,reach=(.32+(i%3)*.09)*s,height=(.68+(i%4)*.12)*s;
  const leaf=new THREE.Mesh(leafGeometry,i%3===0?foliageLight:foliage);leaf.scale.set(.12*s,height*.58,.25*s);
  leaf.position.set(x+Math.cos(a)*reach,1.02*s+height*.36,z+Math.sin(a)*reach);
  leaf.rotation.y=-a;leaf.rotation.z=-Math.cos(a)*.46;leaf.rotation.x=Math.sin(a)*.46;world.add(leaf);
 }
}
function floorTree(){
 const soilMat=new THREE.MeshStandardMaterial({color:'#30291f',roughness:1});
 const bed=new THREE.Mesh(new THREE.CylinderGeometry(1.28,1.34,.28,64),soilMat);bed.position.set(0,.28,2.35);world.add(bed);
 const ring=new THREE.Mesh(new THREE.TorusGeometry(1.43,.055,10,72),M.glow);ring.rotation.x=Math.PI/2;ring.position.set(0,.31,2.35);world.add(ring);
 const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.13,.2,2.35,12),new THREE.MeshStandardMaterial({color:'#765139',roughness:.9}));trunk.position.set(0,1.48,2.35);world.add(trunk);
 const leafGeometry=new THREE.SphereGeometry(1,9,7);
 for(let layer=0;layer<3;layer++)for(let i=0;i<13;i++){
  const a=i*Math.PI*2/13+layer*.24,r=.38+(i%4)*.13;
  const leaf=new THREE.Mesh(leafGeometry,(i+layer)%3===0?foliageLight:foliage);
  leaf.scale.set(.34,.16,.72);leaf.position.set(Math.cos(a)*r,2.38+layer*.36+(i%3)*.08,2.35+Math.sin(a)*r);
  leaf.rotation.y=a;leaf.rotation.x=.18*Math.sin(a);leaf.rotation.z=.22*Math.cos(a);world.add(leaf);
 }
}
function loungeChair(x,z,rot=0){
 const g=new THREE.Group();world.add(g);g.position.set(x,0,z);g.rotation.y=rot;
 const cream=new THREE.MeshStandardMaterial({color:'#e8dfd0',roughness:.9});
 const cushion=new THREE.Mesh(roundedBoxGeometry(1.12,.34,.92,.12),cream);cushion.position.set(0,.62,0);cushion.castShadow=true;g.add(cushion);
 const back=new THREE.Mesh(roundedBoxGeometry(1.12,.92,.22,.13),cream);back.position.set(0,1.12,-.34);back.castShadow=true;g.add(back);
 for(const dx of [-.49,.49]){const arm=new THREE.Mesh(roundedBoxGeometry(.2,.58,.88,.09),cream);arm.position.set(dx,.82,.02);arm.castShadow=true;g.add(arm)}
 for(const dx of [-.38,.38])for(const dz of [-.31,.31])box(g,.07,.34,.07,metal,dx,.24,dz,false,false);
}
function lobbyFurniture(){
 // A pair of low lounge chairs and a round coffee table in front of the AVP logo wall.
 loungeChair(-.92,-2.05,.14);loungeChair(.92,-2.05,-.14);
 const top=new THREE.Mesh(new THREE.CylinderGeometry(.48,.48,.12,32),deskTop);top.position.set(0,.78,-2.18);world.add(top);
 const base=new THREE.Mesh(new THREE.CylinderGeometry(.12,.2,.62,20),metal);base.position.set(0,.42,-2.18);world.add(base);
 floorTree();
 // Matching tall planters flank the timber brand wall.
 potPlant(-2.65,-4.45,1.35);potPlant(2.65,-4.45,1.35);
}
lobbyFurniture();
// Indoor plants soften the glass partitions and office corners without blocking workstations.
[[-12.3,-5.3],[-4.4,-5.3],[-12.5,-1.9],[-4.4,1.8],[-12.5,5.8],[-4.5,5.9],[12.3,-5.3],[4.4,-5.3],[12.5,-1.9],[4.4,1.8],[12.5,5.8],[4.5,5.9]].forEach((p,i)=>potPlant(p[0],p[1],i%3===0?1.12:.88));
// Front approach paving and narrow gravel aprons; keep the double-door axis unobstructed.
const pathStone=new THREE.MeshStandardMaterial({color:'#aaa397',roughness:.82});
for(let i=0;i<3;i++)box(world,5.4,.08,1.05,pathStone,0,-.105,10.25+i*1.12,false,true);
const pebbleMat=[new THREE.MeshStandardMaterial({color:'#b8b0a2',roughness:1}),new THREE.MeshStandardMaterial({color:'#8d887e',roughness:1}),new THREE.MeshStandardMaterial({color:'#d2c9b8',roughness:1})];
for(const side of [-1,1]){
 for(let i=0;i<74;i++){
  const x=side*(13.15+(i%5)*.11),z=-6.9+(i/74)*13.8;
  const pebble=new THREE.Mesh(new THREE.SphereGeometry(.035+(i%3)*.012,6,5),pebbleMat[i%3]);
  pebble.scale.set(1.5,.34,.8);pebble.position.set(x,-.08,z);world.add(pebble);
 }
}
for(let i=0;i<62;i++){
 const x=-13.2+(i/61)*26.4,z=8.05+(i%3)*.09;
 const pebble=new THREE.Mesh(new THREE.SphereGeometry(.035+(i%4)*.012,6,5),pebbleMat[i%3]);
 pebble.scale.set(1.4,.32,.85);pebble.position.set(x,-.08,z);world.add(pebble);
}

// Exterior front planting beds and low bollard lights, echoing the reference forecourt.
const hedge=new THREE.MeshStandardMaterial({color:'#41483a',roughness:1});
for(const side of [-1,1]){
 box(world,8.6,.36,.72,hedge,side*8.2,-.01,9.55,false,true);
 for(let i=0;i<12;i++){const x=side*(4.25+i*.72);for(let j=0;j<5;j++){const a=j*2.4+i*.61,shrub=new THREE.Mesh(new THREE.SphereGeometry(1,8,6),j%3===0?foliageLight:foliage);shrub.scale.set(.22,.12,.34);shrub.position.set(x+Math.cos(a)*.2,.25+(j%2)*.06,9.5+Math.sin(a)*.22);shrub.rotation.y=a;world.add(shrub)}}
}
for(const x of [-13,-9,-5,5,9,13]){
 box(world,.12,.72,.12,M.frame,x,.36,9.15,false,false);
 box(world,.18,.22,.18,M.glow,x,.78,9.15,false,false);
 const lamp=new THREE.PointLight('#ffbd68',.8,4);lamp.position.set(x,.95,9.15);scene.add(lamp);
}
// Warm vertical façade sconces, front canopy glow and lit step nosings.
for(const x of [-12.7,-4.1,4.1,12.7]){
 box(world,.09,1.5,.12,M.glow,x,1.75,7.22,false,false);
 const light=new THREE.PointLight('#ffba61',1.15,5);light.position.set(x,2,7.0);scene.add(light);
}
for(let i=0;i<3;i++)line(world,-3.75,8.05+i*.43,3.75,8.05+i*.43,-.02+i*.025,.06);
for(const x of [-2.8,2.8])potPlant(x,7.65,1.2);
// Accent lighting along the timber spine and in each functional bay.
for(const x of [-2.36,2.36])box(world,.045,3.5,.08,M.glow,x,2.35,-6.02,false,false);
for(const side of [-1,1])for(const z of [-4.4,0,4.4]){
 const lamp=new THREE.PointLight('#ffe0b0',.58,7);lamp.position.set(side*8.6,3.0,z);scene.add(lamp);
}
// Sculptural AVP mark above the wall lettering, built as three luminous metal strokes.
const markY=3.55,markZ=-5.98;
const strokeA=box(world,.2,1.4,.13,M.gold,-.32,markY,markZ,false,false);strokeA.rotation.z=-.48;
const strokeB=box(world,.2,1.4,.13,M.gold,.32,markY,markZ,false,false);strokeB.rotation.z=.48;
box(world,.7,.16,.14,M.gold,0,3.35,markZ,false,false);
// Brushed brass handles for both central glass door leaves.
for(const x of [-.78,.78])box(world,.045,.62,.06,M.gold,x,1.6,7.12,false,false);
// Low wall wash on the side boundaries and soft warm pools near the lobby.
const lobbyGlow=new THREE.PointLight('#ffc879',1.6,10);lobbyGlow.position.set(0,3.6,-3.4);scene.add(lobbyGlow);


// PHASE 4 — façade mullions, timber piers, exterior trees and final reference proportions.
for(const side of [-1,1]){
 const x1=side<0?-13.35:3.85,x2=side<0?-3.85:13.35;
 // Continuous sill and transom rails make each façade bay read as framed glazing.
 box(world,x2-x1,.09,.11,M.frame,(x1+x2)/2,.28,7.34,false,false);
 box(world,x2-x1,.09,.11,M.frame,(x1+x2)/2,3.18,7.34,false,false);
 for(let i=0;i<=6;i++){const x=x1+(x2-x1)*i/6;box(world,.075,2.94,.1,M.frame,x,1.73,7.29,false,false)}
 // Vertical dark-oak piers at the ends of each wing, matching the lower façade.
 for(const x of [side*13.28,side*3.72])box(world,.34,3.42,.36,M.wood,x,1.82,7.12,false,false);
}
// Clad the entrance surround in dark timber and make the central canopy edge glow.
for(const x of [-3.55,3.55])box(world,.28,3.55,.42,M.wood,x,1.84,7.07,false,false);
box(world,6.65,.14,.88,M.wood,0,3.48,7.53,false,false);
line(world,-3.05,7.07,3.05,7.07,3.53,.055);
// Low-level corner lights reinforce the two chamfered front corners.
for(const x of [-13.05,13.05]){const l=new THREE.PointLight('#ffba69',.7,4);l.position.set(x,1.1,6.8);scene.add(l)}
// Background landscaping: stylized evergreen and broadleaf trees outside the rear and side perimeter.
function landscapeTree(x,z,h=4){
 const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.12,.2,h*.55,9),new THREE.MeshStandardMaterial({color:'#4d392b',roughness:1}));trunk.position.set(x,h*.275,z);world.add(trunk);
 const leafGeo=new THREE.SphereGeometry(1,8,7);
 for(let i=0;i<24;i++){const a=i*2.399,r=.25+(i%5)*.19,layer=Math.floor(i/8);
  const crown=new THREE.Mesh(leafGeo,i%4===0?foliageLight:foliage);
  crown.scale.set(.34,.24,.48);crown.position.set(x+Math.cos(a)*r,h*.52+layer*.32+(i%3)*.07,z+Math.sin(a)*r);
  crown.rotation.y=a;crown.rotation.z=.16*Math.sin(a);world.add(crown)}
}
[[-17,-10],[-14,-11],[-10,-10],[10,-10],[14,-11],[17,-10],[-17,1],[17,1],[-17,9],[17,9]].forEach((p,i)=>landscapeTree(p[0],p[1],i%2?3.7:4.5));

// Drag to orbit; wheel to zoom.
const activePointers=new Map();let drag=false,lx=0,ly=0,pinchDistance=0;
canvas.addEventListener('pointerdown',e=>{activePointers.set(e.pointerId,{x:e.clientX,y:e.clientY});canvas.setPointerCapture(e.pointerId);if(activePointers.size===1){drag=true;lx=e.clientX;ly=e.clientY}else if(activePointers.size===2){drag=false;const p=[...activePointers.values()];pinchDistance=Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y)}});
canvas.addEventListener('pointermove',e=>{if(!activePointers.has(e.pointerId))return;activePointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(activePointers.size===2){const p=[...activePointers.values()],d=Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y);radius=Math.max(23,Math.min(60,radius-(d-pinchDistance)*.045));pinchDistance=d;placeCamera();renderScene();return}if(!drag)return;const dx=e.clientX-lx,dy=e.clientY-ly;lx=e.clientX;ly=e.clientY;theta-=dx*.005;phi=Math.max(.35,Math.min(1.35,phi+dy*.004));placeCamera();renderScene()});
function releasePointer(e){activePointers.delete(e.pointerId);if(activePointers.size===1){const p=[...activePointers.values()][0];lx=p.x;ly=p.y;drag=true}else drag=false}
canvas.addEventListener('pointerup',releasePointer);canvas.addEventListener('pointercancel',releasePointer);
canvas.addEventListener('wheel',e=>{e.preventDefault();radius=Math.max(23,Math.min(60,radius+e.deltaY*.025));placeCamera();renderScene()},{passive:false});
function resize(){renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderScene()}addEventListener('resize',resize);

// The architecture is static: render once, then only on user interaction or viewport changes.
renderScene();
