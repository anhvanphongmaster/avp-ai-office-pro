import * as THREE from "./vendor/three.module.js";
import { OrbitControls } from "./vendor/OrbitControls.js";
import { buildOffice } from "./office-scene.js";

const canvas=document.querySelector("#officeCanvas");
const stage=document.querySelector("#visualStage");
const fpsLabel=document.querySelector("#fpsStatus");
const errorLayer=document.querySelector("#sceneError");
const errorMessage=document.querySelector("#sceneErrorMessage");
let renderer;
let animationId=0;
let lastFrame=0;
let lastInteraction=performance.now();
let frameCount=0;
let frameWindow=0;
let smoothedFrameMs=16.7;
let qualitySamples=0;
let lastQualityCheck=0;
let roomTween=null;
let currentDpr=1;
let maxDpr=1.35;

function showFatal(error){
  if(errorLayer)errorLayer.hidden=false;
  if(errorMessage)errorMessage.textContent=String(error?.message||error);
  console.error(error);
}

try{
  const cores=navigator.hardwareConcurrency||6;
  const memory=navigator.deviceMemory||8;
  const lowPower=cores<=4&&memory<=4;
  const midPower=cores<=4||memory<=4;
  renderer=new THREE.WebGLRenderer({
    canvas,
    antialias:!lowPower,
    alpha:false,
    powerPreference:"high-performance",
    stencil:false,
    depth:true
  });
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.12;
  renderer.shadowMap.enabled=false;
  maxDpr=Math.min(window.devicePixelRatio||1,lowPower?1.0:midPower?1.25:1.55);
  currentDpr=maxDpr;
  renderer.setPixelRatio(currentDpr);

  const scene=new THREE.Scene();
  scene.background=new THREE.Color("#08141d");
  scene.fog=new THREE.Fog("#08141d",70,145);
  const hemi=new THREE.HemisphereLight(0xdde8ed,0x4a4033,2.0);
  scene.add(hemi);
  const key=new THREE.DirectionalLight(0xffdfb8,2.45);
  key.position.set(-24,34,29);
  scene.add(key);
  const fill=new THREE.DirectionalLight(0x9db9cb,.8);
  fill.position.set(24,18,-20);
  scene.add(fill);

  const {root,roomPickTargets,bounds}=buildOffice(THREE);
  scene.add(root);

  const camera=new THREE.PerspectiveCamera(30,1,.1,220);
  const orbit=new OrbitControls(camera,canvas);
  orbit.enableDamping=true;
  orbit.dampingFactor=.075;
  orbit.enablePan=false;
  orbit.enableZoom=true;
  orbit.minDistance=15;
  orbit.maxDistance=95;
  orbit.minPolarAngle=THREE.MathUtils.degToRad(15);
  orbit.maxPolarAngle=THREE.MathUtils.degToRad(73);
  orbit.target.set(0,1.5,0);

  function fitOverview(){
    const width=Math.max(1,stage.clientWidth);
    const height=Math.max(1,stage.clientHeight);
    camera.aspect=width/height;
    camera.updateProjectionMatrix();
    const size=bounds.getSize(new THREE.Vector3());
    const vFov=THREE.MathUtils.degToRad(camera.fov);
    const hFov=2*Math.atan(Math.tan(vFov/2)*camera.aspect);
    const elevation=THREE.MathUtils.degToRad(28);
    const projectedHeight=size.y*Math.cos(elevation)+size.z*Math.sin(elevation);
    const distH=size.x/(2*Math.tan(hFov/2));
    const distV=projectedHeight/(2*Math.tan(vFov/2));
    const distance=Math.max(distH,distV)*1.12;
    const target=new THREE.Vector3(0,1.05,0);
    camera.position.set(target.x,target.y+Math.sin(elevation)*distance,target.z+Math.cos(elevation)*distance);
    orbit.target.copy(target);
    orbit.update();
  }

  function resize(){
    const w=stage.clientWidth,h=stage.clientHeight;
    if(!w||!h)return;
    fitOverview();
    renderer.setPixelRatio(currentDpr);
    renderer.setSize(w,h,false);
    wake();
  }
  const resizeObserver=new ResizeObserver(resize);
  resizeObserver.observe(stage);
  window.addEventListener("orientationchange",()=>setTimeout(resize,180));

  function wake(){
    lastInteraction=performance.now();
    if(!animationId)animationId=requestAnimationFrame(renderFrame);
  }
  orbit.addEventListener("change",wake);
  orbit.addEventListener("start",wake);
  orbit.addEventListener("end",wake);

  const raycaster=new THREE.Raycaster();
  const pointer=new THREE.Vector2();
  let down=null;
  canvas.addEventListener("pointerdown",e=>{down={x:e.clientX,y:e.clientY};});
  canvas.addEventListener("pointerup",e=>{
    if(!down||Math.hypot(e.clientX-down.x,e.clientY-down.y)>6){down=null;return;}
    down=null;
    const rect=canvas.getBoundingClientRect();
    pointer.set(((e.clientX-rect.left)/rect.width)*2-1,-((e.clientY-rect.top)/rect.height)*2+1);
    raycaster.setFromCamera(pointer,camera);
    const hits=raycaster.intersectObjects(roomPickTargets,false);
    if(hits.length&&hits[0].object.userData.room){
      const room=hits[0].object.userData.room;
      const target=new THREE.Vector3(room.x,1.0,room.z);
      const direction=camera.position.clone().sub(orbit.target).normalize();
      roomTween={
        fromPosition:camera.position.clone(),
        toPosition:target.clone().add(direction.multiplyScalar(19.5)),
        fromTarget:orbit.target.clone(),
        toTarget:target,
        start:performance.now(),
        duration:780
      };
      wake();
    }
  });
  canvas.addEventListener("webglcontextlost",e=>{
    e.preventDefault();
    showFatal("Đã mất ngữ cảnh WebGL. Tải lại trang để dựng lại văn phòng.");
  });
  stage.addEventListener("contextmenu",e=>e.preventDefault());

  function renderFrame(now){
    animationId=0;
    if(document.hidden)return;
    if(lastFrame){
      const dt=Math.min(100,now-lastFrame);
      smoothedFrameMs=smoothedFrameMs*.88+dt*.12;
      qualitySamples++;
    }
    lastFrame=now;
    frameCount++;

    if(roomTween){
      const t=Math.min(1,(now-roomTween.start)/roomTween.duration);
      const k=t*t*(3-2*t);
      camera.position.lerpVectors(roomTween.fromPosition,roomTween.toPosition,k);
      orbit.target.lerpVectors(roomTween.fromTarget,roomTween.toTarget,k);
      orbit.update();
      if(t>=1)roomTween=null;
    }else{
      orbit.update();
    }

    renderer.render(scene,camera);
    if(!frameWindow)frameWindow=now;
    if(now-frameWindow>=700){
      const fps=Math.round(frameCount*1000/Math.max(1,now-frameWindow));
      if(fpsLabel)fpsLabel.textContent="FPS "+fps;
      frameCount=0;
      frameWindow=now;
    }

    if(qualitySamples>=24&&now-lastQualityCheck>1000){
      lastQualityCheck=now;
      let next=currentDpr;
      if(smoothedFrameMs>22)next=Math.max(.72,currentDpr-.1);
      else if(smoothedFrameMs<16&&currentDpr<maxDpr)next=Math.min(maxDpr,currentDpr+.05);
      if(Math.abs(next-currentDpr)>.02){
        currentDpr=next;
        renderer.setPixelRatio(currentDpr);
        renderer.setSize(stage.clientWidth,stage.clientHeight,false);
      }
      qualitySamples=0;
    }

    if(roomTween||now-lastInteraction<850)animationId=requestAnimationFrame(renderFrame);
  }

  document.addEventListener("visibilitychange",()=>{
    if(document.hidden){
      if(animationId)cancelAnimationFrame(animationId);
      animationId=0;
      lastFrame=0;
    }else{
      lastFrame=0;
      wake();
    }
  });

  resize();
  wake();
  window.addEventListener("keydown",e=>{
    if((e.ctrlKey||e.metaKey)&&(["+","=","-","_","0"].includes(e.key)||["NumpadAdd","NumpadSubtract","Numpad0"].includes(e.code))){
      e.preventDefault();e.stopPropagation();
    }
  },true);
  window.addEventListener("wheel",e=>{
    if(e.ctrlKey||e.metaKey)e.preventDefault();
  },{capture:true,passive:false});
  ["gesturestart","gesturechange","gestureend"].forEach(type=>window.addEventListener(type,e=>e.preventDefault(),{passive:false}));
}catch(error){
  showFatal(error);
}
