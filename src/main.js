import * as THREE from "./vendor/three.module.js";
import { OrbitControls } from "./vendor/OrbitControls.js";

const canvas=document.querySelector("#view3d"),sceneBox=document.querySelector("#scene");
const loading=document.querySelector("#loading"),error=document.querySelector("#error");
function showFatalError(reason){
  if(!error)return;
  error.hidden=false;
  const message=error.querySelector("span");
  if(message)message.textContent="Chi tiết kỹ thuật: "+String(reason||"Không xác định");
  if(loading)loading.classList.add("done");
}
window.addEventListener("error",event=>showFatalError(event.message||event.error||"JavaScript error"));
window.addEventListener("unhandledrejection",event=>showFatalError(event.reason||"Module initialization failed"));
const scene=new THREE.Scene();scene.background=new THREE.Color("#aebbc1");scene.fog=new THREE.Fog("#aebbc1",42,85);
const camera=new THREE.PerspectiveCamera(36,1,.1,180);camera.position.set(25,27,32);
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:"high-performance"});
renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.8));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;
const orbit=new OrbitControls(camera,canvas);orbit.enableDamping=true;orbit.dampingFactor=.065;orbit.enablePan=false;orbit.enableZoom=true;orbit.minDistance=15;orbit.maxDistance=64;orbit.maxPolarAngle=Math.PI*.47;orbit.minPolarAngle=Math.PI*.19;orbit.target.set(0,.5,0);orbit.update();
scene.add(new THREE.HemisphereLight(0xe8f0f2,0x647078,2.05));
const sun=new THREE.DirectionalLight(0xffe2b7,3.1);sun.position.set(-17,27,18);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-26;sun.shadow.camera.right=26;sun.shadow.camera.top=26;sun.shadow.camera.bottom=-26;sun.shadow.bias=-.00025;scene.add(sun);
const fill=new THREE.DirectionalLight(0xc5def0,1.35);fill.position.set(20,15,-18);scene.add(fill);
const material=(c,r=.72,m=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
const M={slab:material("#c2c7c3",.87),f1:material("#e0d8c7",.82),f2:material("#d2dce0",.82),dark:material("#37434a"),trim:material("#7e898a",.55,.2),glass:new THREE.MeshPhysicalMaterial({color:"#a7c3c8",roughness:.12,metalness:.08,transparent:true,opacity:.23,transmission:.12}),wood:material("#8b694d",.55),wood2:material("#c3a27d",.6),metal:material("#65747a",.42,.6),screen:material("#15222d",.27,.2),chair:material("#414d53"),pot:material("#8e9b91"),leaf:material("#64826e"),amber:material("#d39b58",.4,.25),blue:material("#6d9bb8",.4,.25),white:material("#f0eee7",.55)};
const world=new THREE.Group();scene.add(world);const roomFloors=[],labels=[];let labelsOn=true,cameraMotion=null;
function box(parent,x,y,z,w,h,d,mat,opts={}){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);o.position.set(x,y,z);o.castShadow=opts.castShadow!==false;o.receiveShadow=opts.receiveShadow!==false;parent.add(o);return o}
function cyl(parent,x,y,z,rt,rb,h,mat,n=12){const o=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,n),mat);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
function ball(parent,x,y,z,r,mat,n=12){const o=new THREE.Mesh(new THREE.SphereGeometry(r,n,10),mat);o.position.set(x,y,z);o.castShadow=true;parent.add(o);return o}
function sprite(parent,title,sub,color){const c=document.createElement("canvas");c.width=768;c.height=192;const x=c.getContext("2d");x.fillStyle="rgba(19,31,38,.96)";x.beginPath();x.roundRect(5,5,758,182,24);x.fill();x.strokeStyle=color;x.lineWidth=5;x.beginPath();x.roundRect(5,5,758,182,24);x.stroke();x.fillStyle=color;x.font="700 29px Arial";x.fillText(title.toUpperCase(),34,70);x.fillStyle="#e3e8e6";x.font="500 23px Arial";x.fillText(sub,34,119);x.fillStyle="#aab8ba";x.font="600 15px Arial";x.fillText("AVP OFFICE CAMPUS",34,158);const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthTest:false}));s.scale.set(2.55,.64,1);s.renderOrder=12;parent.add(s);labels.push(s);return s}
function sign(title,sub,color,x,z){const g=new THREE.Group();g.position.set(x,3.05,z);world.add(g);box(g,0,0,0,6.3,1.05,.18,M.dark);const c=document.createElement("canvas");c.width=900;c.height=170;const q=c.getContext("2d");q.fillStyle="#243039";q.fillRect(0,0,900,170);q.strokeStyle=color;q.lineWidth=5;q.strokeRect(4,4,892,162);q.fillStyle=color;q.font="700 40px Arial";q.textAlign="center";q.fillText(title,450,66);q.fillStyle="#e5e9e7";q.font="500 25px Arial";q.fillText(sub,450,112);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const p=new THREE.Mesh(new THREE.PlaneGeometry(5.9,.95),new THREE.MeshBasicMaterial({map:t}));p.position.z=.105;g.add(p)}
function plant(p,x,z,s=1){const g=new THREE.Group();g.position.set(x,.2,z);g.scale.setScalar(s);p.add(g);cyl(g,0,.28,0,.28,.34,.48,M.pot);cyl(g,0,.525,0,.28,.28,.05,M.dark);for(let i=0;i<7;i++){const a=i*Math.PI*2/7,l=ball(g,Math.cos(a)*.22,.9+(i%3)*.12,Math.sin(a)*.22,.18,M.leaf,9);l.scale.set(.65,1.65,.65);l.rotation.z=Math.cos(a)*.36;l.rotation.x=Math.sin(a)*.36}ball(g,0,1.15,0,.18,M.leaf,9)}
function chair(p,x,z,rot=0){const g=new THREE.Group();g.position.set(x,.2,z);g.rotation.y=rot;p.add(g);cyl(g,0,.18,0,.17,.17,.12,M.metal);box(g,0,.42,0,.58,.13,.55,M.chair);box(g,0,.73,-.22,.58,.56,.12,M.chair);for(const dx of[-.21,.21])for(const dz of[-.19,.19])box(g,dx,.18,dz,.055,.34,.055,M.metal)}
function monitor(p,x,y,z,wide=false){const w=wide ? .94 : .72;box(p,x,y+.38,z,w,.52,.09,M.screen);box(p,x,y+.38,z+.052,w-.07,.44,.012,material("#263c48",.3));box(p,x,y+.08,z,.07,.2,.08,M.metal);box(p,x,y-.03,z,.35,.045,.22,M.metal);for(let i=0;i<(wide?5:4);i++){const h=.07+(i*7%4)*.045;box(p,x-.25+i*.12,y+.12+h/2,z+.062,.055,h,.012,i%2?M.blue:M.amber,{castShadow:false})}}
function desk(p,x,z){const g=new THREE.Group();g.position.set(x,0,z);p.add(g);box(g,0,.88,0,1.55,.13,.76,M.wood2);for(const dx of[-.65,.65])for(const dz of[-.27,.27])box(g,dx,.43,dz,.065,.83,.065,M.wood);monitor(g,0,.94,-.22,true);chair(g,0,.8,Math.PI)}
function meeting(p,x,z){const g=new THREE.Group();g.position.set(x,0,z);p.add(g);cyl(g,0,.78,0,.7,.7,.12,M.wood2,28);cyl(g,0,.39,0,.12,.16,.75,M.wood);for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4;chair(g,Math.cos(a)*1.12,Math.sin(a)*1.12,-a+Math.PI/2)}}
function person(p,x,z,shirt){const g=new THREE.Group();g.position.set(x,.2,z);g.rotation.y=Math.PI;p.add(g);cyl(g,0,.23,0,.13,.13,.44,M.dark,8);box(g,0,.78,0,.38,.56,.24,material(shirt));ball(g,0,1.2,0,.19,material("#d9b79a"));const h=ball(g,0,1.32,-.02,.19,material("#473a33"),10);h.scale.set(1,.55,1);for(const dx of[-.13,.13])box(g,dx,.26,0,.1,.48,.11,material("#35434a"))}
function sofa(p,x,z,color){const g=new THREE.Group();g.position.set(x,.2,z);p.add(g);const c=material(color);box(g,0,.38,0,2.5,.34,.85,c);box(g,0,.72,-.32,2.5,.55,.2,c);for(const dx of[-1.12,1.12])box(g,dx,.6,.02,.23,.56,.85,c);for(const dx of[-.78,0,.78])box(g,dx,.58,.05,.76,.15,.69,M.white)}
const R=[
{id:"idea",o:1,x:-11.35,z:-3.12,n:"PHÒNG Ý TƯỞNG",s:"Research · Brainstorm",d:"Nghiên cứu xu hướng, phân tích chủ đề, lên concept và lập kế hoạch nội dung trước khi sản xuất.",t:"Creative Strategy",out:"Brief & content roadmap",task:"Nghiên cứu · Concept · Kế hoạch",type:"meeting"},
{id:"content",o:1,x:-7.65,z:-3.12,n:"PHÒNG NỘI DUNG",s:"Content · Scriptwriting",d:"Phát triển nội dung, viết bài, xây dựng kịch bản, tiêu đề, lời thoại và cấu trúc thông điệp.",t:"Content Team",out:"Bài viết & kịch bản",task:"Viết bài · Kịch bản · Biên tập",type:"desk"},
{id:"video",o:1,x:-3.95,z:-3.12,n:"VIDEO STUDIO",s:"AI Video · Editing",d:"Sản xuất video, tạo hình ảnh và âm thanh, dựng phim, hậu kỳ và kiểm tra chất lượng bản xuất.",t:"Media Production",out:"Video hoàn chỉnh",task:"Tạo video · Dựng · Hậu kỳ",type:"studio"},
{id:"publish",o:1,x:-11.35,z:3.12,n:"PHÒNG XUẤT BẢN",s:"Publishing · Scheduling",d:"Quản lý lịch đăng, chuẩn bị nội dung đa nền tảng và kiểm tra trạng thái xuất bản trước khi phát hành.",t:"Social Publishing",out:"Nội dung đã xuất bản",task:"Lên lịch · Đăng bài · Quản lý kênh",type:"social"},
{id:"analytics",o:1,x:-7.65,z:3.12,n:"PHÒNG PHÂN TÍCH",s:"Performance · Insights",d:"Theo dõi lượt xem, tương tác và hiệu quả từng nội dung; tạo dữ liệu phản hồi cho vòng ý tưởng tiếp theo.",t:"Content Analytics",out:"Báo cáo hiệu quả nội dung",task:"KPI · Xu hướng · Tối ưu",type:"analytics"},
{id:"creative",o:1,x:-3.95,z:3.12,n:"PHÒNG ĐIỀU PHỐI",s:"Creative Review",d:"Khu vực họp nhóm, duyệt ý tưởng, xem trước sản phẩm và bàn giao nội dung sang khâu xuất bản.",t:"Creative Lead",out:"Sản phẩm được duyệt",task:"Review · Duyệt · Bàn giao",type:"meeting"},
{id:"website",o:2,x:3.95,z:-3.12,n:"QUẢN TRỊ WEBSITE",s:"Website · Admin",d:"Theo dõi website, cập nhật trang và nội dung, quản lý người dùng, kiểm tra lỗi và trạng thái hoạt động.",t:"Website Administration",out:"Website ổn định & cập nhật",task:"Quản trị · Cập nhật · Kiểm tra lỗi",type:"web"},
{id:"email",o:2,x:7.65,z:-3.12,n:"EMAIL CENTER",s:"Inbox · Correspondence",d:"Tiếp nhận, phân loại email, đánh dấu ưu tiên, chuẩn bị bản nháp và theo dõi thư cần phản hồi.",t:"Email Operations",out:"Hộp thư được xử lý",task:"Đọc · Phân loại · Soạn phản hồi",type:"desk"},
{id:"social",o:2,x:11.35,z:-3.12,n:"SOCIAL MEDIA",s:"Facebook · TikTok",d:"Theo dõi tin nhắn, bình luận và tương tác trên Facebook, TikTok; phân loại nội dung cần phản hồi.",t:"Social Support",out:"Tin nhắn & bình luận được xử lý",task:"Facebook · TikTok · Tương tác",type:"social"},
{id:"zalo",o:2,x:3.95,z:3.12,n:"ZALO CENTER",s:"Zalo · Customer Inbox",d:"Tiếp nhận tin nhắn Zalo, phân nhóm yêu cầu, lưu lịch sử trao đổi và chuyển tiếp vấn đề cần hỗ trợ.",t:"Zalo Support",out:"Yêu cầu Zalo được tiếp nhận",task:"Tin nhắn · Phân loại · Chuyển xử lý",type:"social"},
{id:"care",o:2,x:7.65,z:3.12,n:"CHĂM SÓC KHÁCH HÀNG",s:"Customer Relations",d:"Quản lý thông tin khách hàng, theo dõi yêu cầu, khiếu nại, lịch sử trao đổi và trạng thái xử lý.",t:"Customer Relations",out:"Yêu cầu khách hàng được giải quyết",task:"CRM · Hỗ trợ · Khiếu nại",type:"web"},
{id:"monitor",o:2,x:11.35,z:3.12,n:"GIÁM SÁT & BÁO CÁO",s:"Monitoring · Reports",d:"Tổng hợp hoạt động từ các kênh, cảnh báo phản hồi chưa xử lý và tạo báo cáo vận hành định kỳ.",t:"Operations Monitoring",out:"Báo cáo vận hành tổng hợp",task:"Giám sát · Cảnh báo · Báo cáo",type:"analytics"}
];
function furnish(g,r){const x=r.x,z=r.z,shirt=r.o===1?"#b98754":"#5e8da9";
if(r.type==="meeting"){meeting(g,x,z);plant(g,x-1.35,z-1.8,.68);box(g,x+1.38,1.25,z-1.8,.1,1.55,1.3,M.dark)}
else if(r.type==="studio"){desk(g,x,z+.9);box(g,x-1.2,1.5,z-1.45,.1,2.35,1.6,material("#607a6e"));box(g,x-1.08,1.5,z-1.45,.035,2.2,1.45,material("#789184"));cyl(g,x+1.12,.88,z-1.35,.08,.09,1.42,M.metal);box(g,x+1.12,1.66,z-1.35,.5,.36,.28,M.dark);plant(g,x-1.25,z+2,.65)}
else if(r.type==="analytics"){desk(g,x,z+.85);box(g,x,1.72,z-1.45,2.65,1.1,.12,M.dark);for(let i=0;i<5;i++)box(g,x-1+i*.48,1.25+(i%3)*.16,z-1.365,.16,.28+(i%3)*.18,.025,i%2?M.blue:M.amber,{castShadow:false});plant(g,x+1.28,z+1.95,.62)}
else if(r.type==="social"){desk(g,x-.35,z+.7);desk(g,x+.75,z-1.25);plant(g,x-1.28,z-2.05,.6);box(g,x,1.55,z-2.45,2.2,.82,.12,M.dark);for(let i=0;i<3;i++)box(g,x-.68+i*.68,1.55,z-2.37,.45,.52,.025,i===0?M.blue:M.amber,{castShadow:false})}
else if(r.type==="web"){desk(g,x-.35,z+.65);desk(g,x+.7,z-1.3);plant(g,x-1.35,z-2.05,.58);box(g,x,1.57,z-2.55,2.55,.82,.12,M.dark);box(g,x,1.58,z-2.48,1.65,.54,.025,M.screen)}
else{desk(g,x,z+.72);plant(g,x-1.28,z-1.95,.64);box(g,x+1.25,1.48,z-1.92,.09,1.7,1.1,M.dark);box(g,x+1.19,1.48,z-1.86,.025,1.48,.92,M.screen)}
if(["content","video","email","zalo"].includes(r.id))person(g,x+.88,z+.75,shirt);if(["care","idea","publish"].includes(r.id))person(g,x-.85,z+.45,shirt)}
function wall(x,z,w,d,h=1.1,m=M.trim){box(world,x,.2+h/2,z,w,h,d,m)}
function boundary(o){const left=o===1,x0=left?-13.35:2.55,x1=left?-2.55:13.35; if(left)[-9.5,-5.8].forEach(x=>wall(x,0,.1,12.5,1));else[5.8,9.5].forEach(x=>wall(x,0,.1,12.5,1));wall((x0+x1)/2,0,x1-x0,.09,.95);wall(x0,0,.13,13.1,2.1,M.glass);wall(x1,0,.13,13.1,2.1,M.glass);wall((x0+x1)/2,-6.55,x1-x0,.13,1.65,M.glass);wall((x0+x1)/2,6.55,x1-x0,.13,1.65,M.glass);sign(left?"01  CREATIVE STUDIO":"02  OPERATIONS CENTER",left?"IDEA · CONTENT · VIDEO · PUBLISHING":"WEBSITE · EMAIL · SOCIAL · CUSTOMER CARE",left?"#b88752":"#709fbd",(x0+x1)/2,6.6);for(let i=0;i<=6;i++){const x=x0+(x1-x0)*i/6;box(world,x,1.27,-6.55,.055,2.55,.08,M.trim);box(world,x,1.27,6.55,.055,2.55,.08,M.trim)}}
function addRoom(r){const g=new THREE.Group();world.add(g);g.name=r.id;const f=box(g,r.x,.035,r.z,3.55,.13,5.88,r.o===1?M.f1:M.f2);f.userData.room=r;roomFloors.push(f);box(g,r.x-1.76,.12,r.z,.035,.025,5.88,r.o===1?M.amber:M.blue,{castShadow:false});box(g,r.x+1.76,.12,r.z,.035,.025,5.88,r.o===1?M.amber:M.blue,{castShadow:false});furnish(g,r);const l=sprite(g,r.n,r.s,r.o===1?"#e0b57f":"#8fc2e8");l.position.set(r.x,2.85,r.z-2.12);g.traverse(v=>{if(v.isMesh)v.userData.room=r})}
function build(){box(world,0,-.43,0,29.2,.72,14.5,M.slab);box(world,0,-.045,0,4.5,.12,13.15,M.f2);box(world,-8,-.045,0,11.2,.12,13.15,M.f1);box(world,8,-.045,0,11.2,.12,13.15,M.f2);for(let z=-5.5;z<=5.5;z+=1.1)box(world,0,.03,z,3.65,.018,.025,material("#98a5a2"),{castShadow:false});boundary(1);boundary(2);R.forEach(addRoom);box(world,0,.28,6.95,4.65,.55,.18,M.dark);box(world,0,.28,-6.95,4.65,.55,.18,M.dark);sofa(world,0,.7,"#7b8985");sofa(world,0,-1.15,"#a0a49a");cyl(world,0,.38,-.2,.62,.62,.18,M.wood2,28);plant(world,-1.55,-5.85,.84);plant(world,1.55,-5.85,.84);const sign3=sprite(world,"AVP OFFICE CAMPUS","CREATIVE + OPERATIONS","#ead1a9");sign3.position.set(0,2.65,6.95);sign3.scale.set(4.8,1.05,1);for(let i=0;i<7;i++){const x=-13.5+i*4.5;box(world,x,-.03,7.55,2.8,.07,.55,material("#74836e"));plant(world,x,7.5,.55);box(world,x,-.03,-7.55,2.8,.07,.55,material("#74836e"))}}
build();const ground=new THREE.Mesh(new THREE.PlaneGeometry(180,180),material("#aab5b4",.95));ground.rotation.x=-Math.PI/2;ground.position.y=-.84;ground.receiveShadow=true;scene.add(ground);
function renderRoomDirectory(filter="all"){
  const list=document.querySelector("#roomList");
  const visible=R.filter(room=>filter==="all"||String(room.o)===filter);
  document.querySelector("#roomCount").textContent=String(visible.length).padStart(2,"0");
  list.innerHTML=visible.map((room,index)=>'<button type="button" class="room-link" data-room="'+room.id+'" data-office="'+room.o+'"><span class="room-link-number">'+String(index+1).padStart(2,"0")+'</span><span class="room-link-copy"><b>'+room.n+'</b><small>'+(room.o===1?"CREATIVE STUDIO":"OPERATIONS CENTER")+'</small></span></button>').join("");
}
function focusOffice(v,move=true){
  document.querySelectorAll(".office-option").forEach(b=>b.classList.toggle("active",b.dataset.office===v));
  document.querySelector("#mode").innerHTML=(v==="all"?"OVERVIEW":("OFFICE 0"+v))+" <span>•</span> ISOMETRIC";
  document.querySelector("#stageSelection").textContent=v==="all"?"ALL AREAS":(v==="1"?"CREATIVE STUDIO":"OPERATIONS CENTER");
  renderRoomDirectory(v);
  const x=v==="1"?-8:v==="2"?8:0;
  if(move)cameraMotion={from:camera.position.clone(),to:v==="all"?new THREE.Vector3(25,27,32):new THREE.Vector3(x+(v==="1"?-15:15),21,25),fromTarget:orbit.target.clone(),toTarget:new THREE.Vector3(x,.45,0),start:performance.now(),duration:900};
}
function resetInspector(){
  document.querySelector("#kind").textContent="CAMPUS OVERVIEW";
  document.querySelector("#detailIcon").textContent="⌂";
  document.querySelector("#roomTitle").textContent="Không gian làm việc";
  document.querySelector("#description").textContent="Hai văn phòng được bố trí trong cùng một tòa nhà, mỗi bên có nhiệm vụ và quy trình chuyên trách.";
  document.querySelector("#team").textContent="Creative & Operations";
  document.querySelector("#output").textContent="Sản xuất nội dung & vận hành hệ thống";
  document.querySelector("#chips").innerHTML="<span>12 khu vực chức năng</span><span>2 văn phòng độc lập</span>";
  document.querySelectorAll(".room-link").forEach(b=>b.classList.remove("active"));
}

function showRoom(r){
  document.querySelector("#kind").textContent="VĂN PHÒNG 0"+r.o+(r.o===1?" · CREATIVE":" · OPERATIONS");
  document.querySelector("#detailIcon").textContent=r.o===1?"✦":"◈";
  document.querySelector("#roomTitle").textContent=r.n;
  document.querySelector("#description").textContent=r.d;
  document.querySelector("#team").textContent=r.t;
  document.querySelector("#output").textContent=r.out;
  document.querySelector("#chips").innerHTML="<span>"+r.task+"</span><span>ROOM 0"+r.o+"</span>";
  focusOffice(String(r.o),false);
  document.querySelectorAll(".room-link").forEach(b=>b.classList.toggle("active",b.dataset.room===r.id));
  cameraMotion={from:camera.position.clone(),to:new THREE.Vector3(r.x+(r.o===1?7:-7),10.5,r.z+12),fromTarget:orbit.target.clone(),toTarget:new THREE.Vector3(r.x,.45,r.z),start:performance.now(),duration:750};
}
document.querySelector("#roomList").addEventListener("click",event=>{
  const button=event.target.closest("[data-room]");
  if(!button)return;
  const room=R.find(item=>item.id===button.dataset.room);
  if(room)showRoom(room);
});

document.querySelectorAll(".office-option").forEach(b=>b.addEventListener("click",()=>{resetInspector();focusOffice(b.dataset.office)}));

document.querySelector("#toggleLabels").addEventListener("click",()=>{labelsOn=!labelsOn;labels.forEach(l=>l.visible=labelsOn);document.querySelector("#toggleLabels").classList.toggle("selected",!labelsOn)});
document.querySelector("#reset").addEventListener("click",()=>{resetInspector();focusOffice("all")});
function zoomCamera(factor){
  const offset=camera.position.clone().sub(orbit.target);
  const distance=THREE.MathUtils.clamp(offset.length()*factor,orbit.minDistance,orbit.maxDistance);
  offset.setLength(distance);
  camera.position.copy(orbit.target.clone().add(offset));
}
document.querySelector("#plus").addEventListener("click",()=>zoomCamera(.86));
document.querySelector("#minus").addEventListener("click",()=>zoomCamera(1.16));
const ray=new THREE.Raycaster(),pointer=new THREE.Vector2();let down=null;
canvas.addEventListener("pointerdown",e=>down={x:e.clientX,y:e.clientY});
canvas.addEventListener("pointerup",e=>{if(!down||Math.hypot(e.clientX-down.x,e.clientY-down.y)>7){down=null;return}down=null;const r=canvas.getBoundingClientRect();pointer.x=(e.clientX-r.left)/r.width*2-1;pointer.y=-(e.clientY-r.top)/r.height*2+1;ray.setFromCamera(pointer,camera);const hit=ray.intersectObjects(world.children,true).find(h=>h.object.userData.room);if(hit)showRoom(hit.object.userData.room)});
canvas.addEventListener("pointermove",e=>{const r=canvas.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(pointer,camera);canvas.style.cursor=ray.intersectObjects(roomFloors,false).length?"pointer":"grab"});
document.querySelector("#error").hidden=true;
renderRoomDirectory("all");
function resize(){const w=sceneBox.clientWidth,h=sceneBox.clientHeight;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false)}new ResizeObserver(resize).observe(sceneBox);resize();
function animate(now){requestAnimationFrame(animate);if(cameraMotion){const t=Math.min(1,(now-cameraMotion.start)/cameraMotion.duration),e=t*t*(3-2*t);camera.position.lerpVectors(cameraMotion.from,cameraMotion.to,e);orbit.target.lerpVectors(cameraMotion.fromTarget,cameraMotion.toTarget,e);if(t>=1)cameraMotion=null}orbit.update();renderer.render(scene,camera)}requestAnimationFrame(animate);
// Browser zoom is disabled globally. Camera zoom remains available only through
// OrbitControls on the 3D canvas and the explicit camera controls.
window.addEventListener("keydown",event=>{
  const modifier=event.ctrlKey||event.metaKey;
  const zoomKeys=["+","=","-","_","0"];
  if(modifier&&(zoomKeys.includes(event.key)||["NumpadAdd","NumpadSubtract","Numpad0"].includes(event.code))){
    event.preventDefault();event.stopPropagation();
  }
},true);
window.addEventListener("wheel",event=>{
  if(event.ctrlKey||event.metaKey)event.preventDefault();
},{capture:true,passive:false});
["gesturestart","gesturechange","gestureend"].forEach(type=>{
  window.addEventListener(type,event=>event.preventDefault(),{passive:false});
});
document.addEventListener("touchmove",event=>{
  if(event.touches&&event.touches.length>1&&!canvas.contains(event.target))event.preventDefault();
},{passive:false});
setTimeout(()=>loading.classList.add("done"),700);
