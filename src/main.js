import * as THREE from "./vendor/three.module.js";
import { OrbitControls } from "./vendor/OrbitControls.js";

const $ = (selector) => document.querySelector(selector);
const canvas = $("#officeCanvas");
const stage = $("#visualStage");
const loading = $("#sceneLoading");
const errorLayer = $("#sceneError");
const toast = $("#toast");
let renderer;
let fatalError = false;
let roomSelected = null;
let activeView = "home";
let moveMode = false;
let autoRotate = false;
let cameraTween = null;
let labelVisible = true;
let pointerDown = null;

function showError(error) {
  if (fatalError) return;
  fatalError = true;
  errorLayer.hidden = false;
  $("#sceneErrorMessage").textContent = String(error && (error.message || error) || "WebGL initialization failed");
  loading.classList.add("done");
}
window.addEventListener("error", (event) => {
  if (event.message || event.error) showError(event.message || event.error);
});
window.addEventListener("unhandledrejection", (event) => showError(event.reason || "Module initialization failed"));

function notify(message) {
  toast.textContent = message;
  toast.classList.add("visible");
  clearTimeout(notify.timer);
  notify.timer = setTimeout(() => toast.classList.remove("visible"), 2100);
}
function updateClock() {
  const now = new Date();
  $("#localClock").textContent = now.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit", hour12: false });
  $("#localDate").textContent = now.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" });
}
updateClock();
setInterval(updateClock, 30000);

const scene = new THREE.Scene();
scene.background = new THREE.Color("#07131b");
scene.fog = new THREE.FogExp2("#07131b", 0.0092);
const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 220);
camera.position.set(3.5, 29.5, 45.5);
// Safari does not always expose deviceMemory. Unknown memory is not classified
// as a low-end device; the live frame-time controller still protects weak GPUs.
const deviceCores = navigator.hardwareConcurrency || 6;
const deviceMemory = navigator.deviceMemory || 8;
const lowPowerDevice = deviceCores <= 4 && deviceMemory <= 4;
const midPowerDevice = deviceCores <= 4 || deviceMemory <= 4;
try {
  renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: !lowPowerDevice,
    alpha: false,
    powerPreference: "high-performance",
    stencil: false
  });
} catch (error) {
  showError(error);
  throw error;
}
const maxQualityPixelRatio = Math.min(
  window.devicePixelRatio || 1,
  lowPowerDevice ? 1.0 : midPowerDevice ? 1.35 : 1.65
);
let currentPixelRatio = maxQualityPixelRatio;
renderer.setPixelRatio(currentPixelRatio);
// Dynamic shadow maps are a major GPU cost for this detailed architectural scene.
// The facade and warm emissive strips provide depth without per-frame shadow rendering.
renderer.shadowMap.enabled = false;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

const orbit = new OrbitControls(camera, canvas);
orbit.enableDamping = true;
orbit.dampingFactor = 0.065;
orbit.enablePan = false;
orbit.enableZoom = true;
orbit.minDistance = 17;
orbit.maxDistance = 92;
orbit.minPolarAngle = Math.PI * 0.16;
orbit.maxPolarAngle = Math.PI * 0.49;
orbit.target.set(0, 1.2, 0);
orbit.update();

let renderRequestId = 0;
let lastFrameAt = 0;
let smoothFrameMs = 16.7;
let frameSamples = 0;
let fpsFrames = 0;
let fpsWindowStart = 0;
let lastInteractionAt = 0;
let lastAdaptiveCheck = 0;
function requestRender() {
  if (!renderRequestId && !document.hidden) {
    const now = performance.now();
    if (lastFrameAt && now - lastFrameAt > 500) {
      lastFrameAt = 0;
      fpsWindowStart = 0;
      fpsFrames = 0;
      frameSamples = 0;
    }
    renderRequestId = requestAnimationFrame(renderFrame);
  }
}
orbit.addEventListener("change", () => {
  lastInteractionAt = performance.now();
  requestRender();
});
orbit.addEventListener("start", () => {
  lastInteractionAt = performance.now();
  requestRender();
});

scene.add(new THREE.HemisphereLight(0xbed1d6, 0x4a453c, 1.72));
const moonFill = new THREE.DirectionalLight(0x8aa8c1, 1.0);
moonFill.position.set(21, 30, -18);
scene.add(moonFill);
const keyLight = new THREE.DirectionalLight(0xffdfb1, 2.8);
keyLight.position.set(-19, 34, 26);
keyLight.castShadow = false;
scene.add(keyLight);
const frontLight = new THREE.DirectionalLight(0xffebd1, 0.72);
frontLight.position.set(0, 18, 40);
scene.add(frontLight);
const ambience = new THREE.PointLight(0xf2b96f, 2.7, 18, 2);
ambience.position.set(0, 6.0, -7.2);
scene.add(ambience);

const material = (color, roughness = 0.72, metalness = 0, extras = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extras });
const M = {
  foundation: material("#242d32", 0.84),
  concrete: material("#737d7c", 0.9),
  paving: material("#777e79", 0.88),
  pavingLight: material("#9a9b8e", 0.88),
  tileWarm: material("#aa9c87", 0.86),
  tileCool: material("#8d9995", 0.84),
  wood: material("#9a704c", 0.66),
  woodLight: material("#c59d6f", 0.62),
  woodDark: material("#543d2e", 0.68),
  walnut: material("#4a372b", 0.6),
  wall: material("#b9b4a7", 0.9),
  wallWarm: material("#cbbca8", 0.86),
  plaster: material("#c7c5b9", 0.9),
  frame: material("#344349", 0.48, 0.48),
  frameLight: material("#839092", 0.4, 0.54),
  dark: material("#18262e", 0.6, 0.28),
  monitor: material("#111b22", 0.24, 0.26),
  chair: material("#262f34", 0.78),
  chairTaupe: material("#aaa092", 0.85),
  carpet: material("#77756a", 0.98),
  soil: material("#3c4032", 0.98),
  leaf: material("#526f48", 0.86),
  leafLight: material("#78905a", 0.86),
  instanceLeaf: material("#ffffff", 0.86),
  leafDark: material("#344f3d", 0.88),
  pot: material("#b9b6a7", 0.82),
  gold: material("#d49e57", 0.4, 0.25),
  blue: material("#79a9c7", 0.4, 0.2),
  ivory: material("#e5ddca", 0.86),
  paper: material("#eee8d9", 0.86),
  glass: new THREE.MeshStandardMaterial({ color: "#a8c4c8", roughness: 0.32, metalness: 0.08, transparent: true, opacity: 0.23, side: THREE.DoubleSide, depthWrite: false }),
  windowGlass: new THREE.MeshStandardMaterial({ color: "#789aa9", roughness: 0.38, metalness: 0.12, transparent: true, opacity: 0.2, side: THREE.DoubleSide, depthWrite: false }),
  led: new THREE.MeshStandardMaterial({ color: "#ffdb9d", emissive: "#ffb84d", emissiveIntensity: 2.1, roughness: 0.3, metalness: 0.15 }),
  ledWarm: new THREE.MeshStandardMaterial({ color: "#ffdca0", emissive: "#ff9e32", emissiveIntensity: 1.45, roughness: 0.34 })
};

const world = new THREE.Group();
scene.add(world);
const roomFloors = [];
const roomOutlines = [];
const roomLabels = [];
const lightAccents = [];

const boxGeometryCache = new Map();
function box(parent, x, y, z, w, h, d, mat, options = {}) {
  const key = w + "|" + h + "|" + d;
  let geometry = boxGeometryCache.get(key);
  if (!geometry) {
    geometry = new THREE.BoxGeometry(w, h, d);
    boxGeometryCache.set(key, geometry);
  }
  const mesh = new THREE.Mesh(geometry, mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = false;
  mesh.receiveShadow = options.receiveShadow !== false;
  parent.add(mesh);
  return mesh;
}
const cylinderGeometryCache = new Map();
function cylinder(parent, x, y, z, radiusTop, radiusBottom, height, mat, segments = 16, options = {}) {
  const key = radiusTop + "|" + radiusBottom + "|" + height + "|" + segments;
  let geometry = cylinderGeometryCache.get(key);
  if (!geometry) {
    geometry = new THREE.CylinderGeometry(radiusTop, radiusBottom, height, segments);
    cylinderGeometryCache.set(key, geometry);
  }
  const mesh = new THREE.Mesh(geometry, mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = false;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
const sphereGeometryCache = new Map();
function sphere(parent, x, y, z, radius, mat, segments = 12, options = {}) {
  const key = radius + "|" + segments;
  let geometry = sphereGeometryCache.get(key);
  if (!geometry) {
    geometry = new THREE.SphereGeometry(radius, segments, Math.max(8, segments - 2));
    sphereGeometryCache.set(key, geometry);
  }
  const mesh = new THREE.Mesh(geometry, mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = false;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
function line(parent, a, b, color = "#8e9a94", opacity = 1) {
  const geometry = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(a[0], a[1], a[2]),
    new THREE.Vector3(b[0], b[1], b[2])
  ]);
  const object = new THREE.Line(geometry, new THREE.LineBasicMaterial({ color, transparent: opacity < 1, opacity }));
  parent.add(object);
  return object;
}
function emissiveBar(parent, x, y, z, w, h, d, mat = M.led) {
  const mesh = box(parent, x, y, z, w, h, d, mat, { castShadow: false, receiveShadow: false });
  lightAccents.push(mesh);
  return mesh;
}
function between(parent, start, end, radius, mat, segments = 8) {
  const a = new THREE.Vector3(...start);
  const b = new THREE.Vector3(...end);
  const direction = new THREE.Vector3().subVectors(b, a);
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, direction.length(), segments), mat);
  mesh.position.copy(a).add(b).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
  mesh.castShadow = renderer.shadowMap.enabled;
  parent.add(mesh);
  return mesh;
}
function canvasTexture(draw, width = 1024, height = 256) {
  const surface = document.createElement("canvas");
  surface.width = width;
  surface.height = height;
  const ctx = surface.getContext("2d");
  draw(ctx, width, height);
  const texture = new THREE.CanvasTexture(surface);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
  return texture;
}
function plaqueTexture(title, subtitle, accent, type = "room") {
  const isOffice = type === "office";
  return canvasTexture((ctx, w, h) => {
    const radius = isOffice ? 28 : 22;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "rgba(13,21,29,0.97)";
    ctx.beginPath(); ctx.roundRect(5, 5, w - 10, h - 10, radius); ctx.fill();
    ctx.strokeStyle = accent; ctx.lineWidth = isOffice ? 7 : 5;
    ctx.beginPath(); ctx.roundRect(5, 5, w - 10, h - 10, radius); ctx.stroke();
    ctx.textAlign = "left";
    if (isOffice) {
      ctx.save();
      ctx.strokeStyle = accent; ctx.fillStyle = accent; ctx.lineWidth = 9;
      ctx.lineCap = "round"; ctx.lineJoin = "round";
      if (title.includes("CREATIVE")) {
        ctx.strokeRect(43, 76, 100, 80);
        ctx.beginPath(); ctx.moveTo(43, 65); ctx.lineTo(66, 42); ctx.lineTo(157, 42); ctx.lineTo(143, 65); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(91, 96); ctx.lineTo(91, 133); ctx.lineTo(124, 115); ctx.closePath(); ctx.fill();
      } else {
        for (let i = 0; i < 3; i++) {
          const yy = 59 + i * 35;
          ctx.beginPath(); ctx.moveTo(94, yy - 13); ctx.lineTo(144, yy + 4); ctx.lineTo(94, yy + 21); ctx.lineTo(44, yy + 4); ctx.closePath(); ctx.stroke();
        }
      }
      ctx.restore();
    }
    ctx.fillStyle = accent;
    ctx.font = "800 " + (isOffice ? 40 : 34) + "px Arial";
    ctx.fillText(title.toUpperCase(), isOffice ? 188 : 32, isOffice ? 99 : 77);
    ctx.fillStyle = "#e6e9e7";
    ctx.font = "500 " + (isOffice ? 25 : 22) + "px Arial";
    ctx.fillText(subtitle, isOffice ? 188 : 32, isOffice ? 145 : 112);
    if (isOffice) {
      ctx.strokeStyle = accent; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(38, 178); ctx.lineTo(w - 38, 178); ctx.stroke();
    }
  }, isOffice ? 1000 : 760, isOffice ? 210 : 150);
}
function addPlaque(parent, x, y, z, width, height, title, subtitle, accent, type = "room") {
  const texture = plaqueTexture(title, subtitle, accent, type);
  const group = new THREE.Group();
  group.position.set(x, y, z);
  parent.add(group);
  box(group, 0, 0, -0.06, width + 0.1, height + 0.1, 0.12, M.dark);
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshBasicMaterial({ map: texture, transparent: true, toneMapped: false, side: THREE.DoubleSide })
  );
  mesh.position.z = 0.012;
  group.add(mesh);
  roomLabels.push(group);
  return group;
}
function brandTexture() {
  return canvasTexture((ctx, w, h) => {
    ctx.fillStyle = "#31251c"; ctx.fillRect(0, 0, w, h);
    const gradient = ctx.createLinearGradient(0, 0, 0, h);
    gradient.addColorStop(0, "#593d29"); gradient.addColorStop(.55, "#241b16"); gradient.addColorStop(1, "#46301e");
    ctx.fillStyle = gradient; ctx.fillRect(0, 0, w, h);
    for (let x = 20; x < w; x += 27) {
      ctx.fillStyle = "rgba(220,168,98,.12)";
      ctx.fillRect(x, 0, 4, h);
    }
    ctx.shadowColor = "#f4bd68"; ctx.shadowBlur = 18;
    ctx.fillStyle = "#f3c778";
    ctx.beginPath(); ctx.moveTo(w * .5, 38); ctx.lineTo(w * .58, 122); ctx.lineTo(w * .5, 101); ctx.lineTo(w * .42, 122); ctx.closePath(); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.textAlign = "center";
    ctx.fillStyle = "#fff1d7"; ctx.font = "800 52px Arial";
    ctx.fillText("AVP", w * .5, 177);
    ctx.font = "700 38px Arial";
    ctx.fillText("OFFICE PRO", w * .5, 225);
    ctx.fillStyle = "#d6ae7b"; ctx.font = "500 17px Arial";
    ctx.fillText("AI WORKSPACE", w * .5, 258);
  }, 700, 310);
}
function screenTexture(title, mode = "dashboard", accent = "#58a6d2") {
  return canvasTexture((ctx, w, h) => {
    ctx.fillStyle = "#10212c"; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#1b3542"; ctx.fillRect(0, 0, w, 44);
    ctx.fillStyle = accent; ctx.fillRect(18, 17, 10, 10);
    ctx.fillStyle = "#d9e5e8"; ctx.font = "600 20px Arial"; ctx.fillText(title, 43, 30);
    ctx.fillStyle = "#75909c"; ctx.font = "13px Arial"; ctx.fillText("AVP WORKSPACE  /  LIVE PREVIEW", 20, 68);
    if (mode === "calendar") {
      for (let i = 0; i < 7; i++) {
        ctx.fillStyle = "#527180"; ctx.fillRect(20 + i * 68, 89, 60, 4);
        for (let j = 0; j < 3; j++) {
          ctx.fillStyle = (i + j) % 3 === 0 ? accent : "#294450";
          ctx.fillRect(20 + i * 68, 105 + j * 42, 60, 32);
        }
      }
    } else if (mode === "inbox" || mode === "social") {
      for (let i = 0; i < 5; i++) {
        ctx.fillStyle = "#1d3946"; ctx.fillRect(18, 91 + i * 39, w - 36, 29);
        ctx.fillStyle = i === 0 ? accent : "#7f9aa5";
        ctx.beginPath(); ctx.arc(36, 105 + i * 39, 6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#c3d0d5"; ctx.fillRect(54, 99 + i * 39, 180 + (i % 3) * 48, 5);
        ctx.fillStyle = "#66828d"; ctx.fillRect(54, 109 + i * 39, 275, 3);
      }
    } else {
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = "#1d3946"; ctx.fillRect(18 + i * 126, 91, 112, 58);
        ctx.fillStyle = accent; ctx.fillRect(29 + i * 126, 107, 42, 6);
        ctx.fillStyle = "#8ba2aa"; ctx.fillRect(29 + i * 126, 123, 72, 4);
      }
      ctx.strokeStyle = accent; ctx.lineWidth = 3; ctx.beginPath();
      ctx.moveTo(24, 238);
      for (let i = 0; i < 9; i++) ctx.lineTo(24 + i * 59, 205 - Math.sin(i * .8) * 37 - (i % 3) * 9);
      ctx.stroke();
      for (let i = 0; i < 6; i++) {
        ctx.fillStyle = "#284652"; ctx.fillRect(25 + i * 77, 262, 55, 9);
      }
    }
  }, 520, 290);
}
function screen(parent, x, y, z, width, height, title, mode = "dashboard", accent = "#58a6d2") {
  box(parent, x, y, z - .035, width + .13, height + .13, .1, M.monitor);
  const texture = screenTexture(title, mode, accent);
  const panel = new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshBasicMaterial({ map: texture, toneMapped: false })
  );
  panel.position.set(x, y, z + .025);
  parent.add(panel);
  return panel;
}
function platformBadge(parent, x, y, z, label, colour, symbol) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  parent.add(g);
  box(g, 0, 0, 0, .92, .78, .14, material(colour, .38, .06));
  const texture = canvasTexture((ctx, w, h) => {
    ctx.fillStyle = colour; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.font = "800 58px Arial"; ctx.fillText(symbol, w / 2, h * .42);
    ctx.font = "700 17px Arial"; ctx.fillText(label, w / 2, h * .82);
  }, 180, 120);
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(.82, .67), new THREE.MeshBasicMaterial({ map: texture, toneMapped: false }));
  plane.position.z = .078; g.add(plane);
}
function chair(parent, x, z, rotation = 0, colour = M.chair) {
  const g = new THREE.Group();
  g.position.set(x, .08, z);
  g.rotation.y = rotation;
  parent.add(g);
  cylinder(g, 0, .38, 0, .1, .1, .42, M.metal, 12, { castShadow: false });
  cylinder(g, 0, .18, 0, .18, .13, .08, M.metal, 12, { castShadow: false });
  box(g, 0, .55, 0, .7, .16, .62, colour);
  box(g, 0, .92, -.24, .68, .65, .14, colour);
  box(g, -.33, .67, -.02, .08, .28, .08, M.metal, { castShadow: false });
  box(g, .33, .67, -.02, .08, .28, .08, M.metal, { castShadow: false });
  for (let i = 0; i < 5; i++) {
    const a = i * Math.PI * 2 / 5;
    const ex = Math.cos(a) * .36, ez = Math.sin(a) * .36;
    line(g, [0, .17, 0], [ex, .12, ez], "#718087");
    cylinder(g, ex, .085, ez, .065, .065, .07, M.metal, 10, { castShadow: false });
  }
}
function desk(parent, x, z, options = {}) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  parent.add(group);
  const width = options.width || 2.55;
  const depth = options.depth || 1.0;
  const top = options.top || M.woodLight;
  box(group, 0, 1.03, 0, width, .16, depth, top);
  box(group, 0, 1.12, 0, width + .04, .035, depth + .04, M.wood, { castShadow: false });
  box(group, -width * .36, .58, -.14, .48, .74, .72, M.woodDark);
  for (let i = 0; i < 3; i++) {
    box(group, -width * .36, .76 - i * .2, .235, .39, .018, .012, M.woodLight, { castShadow: false });
    sphere(group, -width * .36 + .15, .76 - i * .2, .251, .018, M.metal, 8, { castShadow: false });
  }
  for (const dx of [-width * .43, width * .43]) {
    box(group, dx, .51, depth * .34, .07, .92, .07, M.frame);
    box(group, dx, .51, -depth * .34, .07, .92, .07, M.frame);
  }
  const accent = options.accent || "#5aa1c7";
  const count = options.monitors || 2;
  const positions = count === 1 ? [0] : count === 2 ? [-.58, .58] : [-.85, 0, .85];
  positions.forEach((mx, i) => {
    const title = options.screenTitles && options.screenTitles[i] || options.screenTitle || "WORKSPACE";
    box(group, mx, 1.74, -.34, .92, .66, .09, M.monitor);
    screen(group, mx, 1.74, -.288, .82, .55, title, options.mode || "dashboard", accent);
    box(group, mx, 1.37, -.34, .07, .22, .07, M.frame);
    box(group, mx, 1.25, -.29, .34, .05, .18, M.frame);
  });
  box(group, .2, 1.13, .24, .74, .035, .24, M.dark, { castShadow: false });
  for (let i = 0; i < 8; i++) box(group, -.12 + i * .09, 1.154, .19, .052, .009, .014, M.ivory, { castShadow: false });
  cylinder(group, width * .38, 1.2, .25, .105, .105, .18, M.ivory, 12, { castShadow: false });
  cylinder(group, width * .38, 1.3, .25, .085, .085, .03, M.woodDark, 12, { castShadow: false });
  box(group, -width * .18, 1.13, .27, .32, .025, .23, M.paper, { castShadow: false });
  chair(group, 0, .88, Math.PI);
  return group;
}
function plant(parent, x, z, scale = 1, variant = 0) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.scale.setScalar(scale);
  parent.add(g);
  const potHeight = variant === 2 ? .72 : .52;
  cylinder(g, 0, potHeight / 2, 0, .38, .31, potHeight, M.pot, 14, { castShadow: false });
  cylinder(g, 0, potHeight + .015, 0, .31, .31, .035, M.soil, 14, { castShadow: false });
  const leaves = [];
  const pushLeaf = (px, py, pz, radius, sx, sy, sz, colour, rz = 0, rx = 0) => {
    leaves.push({ px, py, pz, radius, sx, sy, sz, colour, rz, rx });
  };
  if (variant === 1) {
    cylinder(g, 0, 1.38, 0, .04, .06, 1.25, M.woodDark, 8, { castShadow: false });
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI * 2 / 8;
      pushLeaf(Math.cos(a) * .38, 1.75 + (i % 3) * .08, Math.sin(a) * .38, .25, .65, 1.6, .55,
        i % 2 ? M.leafLight.color : M.leaf.color, Math.cos(a) * .3, 0);
    }
  } else {
    cylinder(g, 0, 1.0, 0, .055, .075, .92, M.woodDark, 8, { castShadow: false });
    for (let i = 0; i < 9; i++) {
      const a = i * Math.PI * 2 / 9;
      pushLeaf(Math.cos(a) * .34, 1.28 + (i % 3) * .17, Math.sin(a) * .34, .22, .72, 1.72, .78,
        i % 2 ? M.leafLight.color : M.leaf.color, Math.cos(a) * .42, Math.sin(a) * .35);
    }
    pushLeaf(0, 1.74, 0, .24, 1, 1, 1, M.leaf.color);
  }
  const foliage = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 7, 6), M.instanceLeaf, leaves.length);
  foliage.castShadow = false;
  foliage.receiveShadow = false;
  const dummy = new THREE.Object3D();
  leaves.forEach((leaf, index) => {
    dummy.position.set(leaf.px, leaf.py, leaf.pz);
    dummy.rotation.set(leaf.rx, 0, leaf.rz);
    dummy.scale.set(leaf.radius * leaf.sx, leaf.radius * leaf.sy, leaf.radius * leaf.sz);
    dummy.updateMatrix();
    foliage.setMatrixAt(index, dummy.matrix);
    foliage.setColorAt(index, new THREE.Color(leaf.colour));
  });
  foliage.instanceMatrix.needsUpdate = true;
  if (foliage.instanceColor) foliage.instanceColor.needsUpdate = true;
  g.add(foliage);
}
function makePlant(parent, x, z, scale = 1) { plant(parent, x, z, scale, 1); }
function makePerson(parent, x, z, shirtColor = "#748c91", rotation = 0) {
  const person = new THREE.Group();
  person.position.set(x, 0, z);
  person.rotation.y = rotation;
  parent.add(person);

  const shirt = material(shirtColor, 0.88);
  const trousers = material("#303b43", 0.9);
  const skin = material("#c99e7d", 0.92);
  const hair = material("#292b2b", 0.94);
  const shoes = material("#20282d", 0.82);

  // Legs and shoes
  between(person, [-0.105, 0.78, 0], [-0.13, 0.16, 0.015], 0.085, trousers, 9);
  between(person, [0.105, 0.78, 0], [0.13, 0.16, 0.015], 0.085, trousers, 9);
  box(person, -0.13, 0.105, 0.085, 0.19, 0.12, 0.34, shoes);
  box(person, 0.13, 0.105, 0.085, 0.19, 0.12, 0.34, shoes);

  // Torso, collar and neck
  cylinder(person, 0, 1.12, 0, 0.235, 0.19, 0.62, shirt, 12);
  sphere(person, 0, 1.40, 0, 0.19, shirt, 10);
  cylinder(person, 0, 1.49, 0, 0.065, 0.065, 0.16, skin, 10);
  sphere(person, 0, 1.72, 0, 0.19, skin, 14);

  // Hair cap and a small fringe
  sphere(person, 0, 1.81, -0.018, 0.195, hair, 12);
  sphere(person, 0, 1.74, 0.135, 0.15, hair, 10);
  sphere(person, -0.105, 1.69, 0.08, 0.055, hair, 8);
  sphere(person, 0.105, 1.69, 0.08, 0.055, hair, 8);

  // Arms resting naturally near the desk
  between(person, [-0.205, 1.34, 0], [-0.31, 1.04, 0.19], 0.075, shirt, 9);
  between(person, [-0.31, 1.04, 0.19], [-0.24, 0.98, 0.36], 0.052, skin, 9);
  between(person, [0.205, 1.34, 0], [0.31, 1.04, 0.19], 0.075, shirt, 9);
  between(person, [0.31, 1.04, 0.19], [0.24, 0.98, 0.36], 0.052, skin, 9);
  sphere(person, -0.24, 0.98, 0.36, 0.065, skin, 8);
  sphere(person, 0.24, 0.98, 0.36, 0.065, skin, 8);

  return person;
}
const treeSpecs = [];
function tree(parent, x, z, scale = 1, variant = 0) {
  // All campus trees are batched later into shared InstancedMesh objects.
  treeSpecs.push({ x, z, scale, variant });
}
function buildInstancedTrees() {
  if (!treeSpecs.length) return;
  const dummy = new THREE.Object3D();
  const trunkMesh = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(.2, .32, 3.2, 8),
    M.woodDark,
    treeSpecs.length
  );
  trunkMesh.castShadow = false;
  trunkMesh.receiveShadow = false;
  treeSpecs.forEach((treeSpec, index) => {
    dummy.position.set(treeSpec.x, 1.6 * treeSpec.scale, treeSpec.z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(treeSpec.scale);
    dummy.updateMatrix();
    trunkMesh.setMatrixAt(index, dummy.matrix);
  });
  trunkMesh.instanceMatrix.needsUpdate = true;
  world.add(trunkMesh);

  const branchCount = treeSpecs.length * 5;
  const branchMesh = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(.075, .075, 1.7, 6),
    M.woodDark,
    branchCount
  );
  branchMesh.castShadow = false;
  branchMesh.receiveShadow = false;
  let branchIndex = 0;
  for (const treeSpec of treeSpecs) {
    for (let i = 0; i < 5; i++) {
      const angle = i * 2.4 + treeSpec.variant;
      const start = new THREE.Vector3(0, 1.2 + i * .34, 0).multiplyScalar(treeSpec.scale);
      const end = new THREE.Vector3(
        Math.cos(angle) * (1.1 + (i % 2) * .4),
        2.8 + i * .36,
        Math.sin(angle) * (1.1 + (i % 2) * .4)
      ).multiplyScalar(treeSpec.scale);
      const direction = end.clone().sub(start);
      dummy.position.copy(start).add(end).multiplyScalar(.5);
      dummy.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.clone().normalize());
      dummy.scale.set(treeSpec.scale, direction.length() / 1.7, treeSpec.scale);
      dummy.updateMatrix();
      branchMesh.setMatrixAt(branchIndex++, dummy.matrix);
    }
  }
  branchMesh.instanceMatrix.needsUpdate = true;
  world.add(branchMesh);

  const leavesPerTree = 14;
  const leafMesh = new THREE.InstancedMesh(
    new THREE.SphereGeometry(1, 7, 6),
    M.instanceLeaf,
    treeSpecs.length * leavesPerTree
  );
  leafMesh.castShadow = false;
  leafMesh.receiveShadow = false;
  let leafIndex = 0;
  for (const treeSpec of treeSpecs) {
    const baseLeaf = treeSpec.variant % 2 ? M.leafLight : M.leaf;
    for (let i = 0; i < 13; i++) {
      const angle = i * 2.399 + treeSpec.variant;
      const radius = .45 + (i % 4) * .2;
      const size = .72 + (i % 3) * .12;
      dummy.position.set(
        treeSpec.x + Math.cos(angle) * radius * treeSpec.scale,
        (3.25 + (i % 5) * .36) * treeSpec.scale,
        treeSpec.z + Math.sin(angle) * radius * treeSpec.scale
      );
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(size * 1.05 * treeSpec.scale, size * .88 * treeSpec.scale, size * .98 * treeSpec.scale);
      dummy.updateMatrix();
      leafMesh.setMatrixAt(leafIndex, dummy.matrix);
      leafMesh.setColorAt(leafIndex, new THREE.Color(i % 3 === 0 ? M.leafDark.color : baseLeaf.color));
      leafIndex++;
    }
    dummy.position.set(treeSpec.x, 4.45 * treeSpec.scale, treeSpec.z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(.7 * treeSpec.scale);
    dummy.updateMatrix();
    leafMesh.setMatrixAt(leafIndex, dummy.matrix);
    leafMesh.setColorAt(leafIndex, new THREE.Color(M.leafLight.color));
    leafIndex++;
  }
  leafMesh.instanceMatrix.needsUpdate = true;
  if (leafMesh.instanceColor) leafMesh.instanceColor.needsUpdate = true;
  world.add(leafMesh);
}
function tableRound(parent, x, z, radius = .9, y = .83, mat = M.woodLight) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  parent.add(group);
  cylinder(group, 0, y, 0, radius, radius, .14, mat, 32);
  cylinder(group, 0, y / 2, 0, .13, .17, y - .08, M.woodDark, 16);
  return group;
}
function meetingChair(parent, x, z, angle = 0) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = angle;
  parent.add(g);
  box(g, 0, .55, 0, .7, .16, .72, M.chairTaupe);
  box(g, 0, .94, -.24, .7, .67, .16, M.chairTaupe);
  box(g, 0, .16, 0, .12, .3, .12, M.woodDark);
  box(g, 0, .06, 0, .55, .06, .58, M.woodDark);
}
function meetingSet(parent, x, z, seats = 4, radius = 1.08) {
  tableRound(parent, x, z, radius);
  for (let i = 0; i < seats; i++) {
    const a = i * Math.PI * 2 / seats;
    meetingChair(parent, x + Math.cos(a) * (radius + .52), z + Math.sin(a) * (radius + .52), -a + Math.PI / 2);
  }
  plant(parent, x, z, .24, 0);
}
function shelf(parent, x, z, rotation = 0, width = 2.3) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotation;
  parent.add(g);
  box(g, 0, 1.2, 0, width, 2.35, .28, M.woodDark);
  for (let y = .42; y <= 2.08; y += .5) {
    box(g, 0, y, .2, width - .16, .06, .45, M.woodLight);
    for (let i = 0; i < 6; i++) {
      const h = .22 + (i % 3) * .045;
      const book = box(g, -width * .39 + i * (width * .15), y + .06 + h / 2, .14, .19, h, .2,
        [M.gold, M.blue, M.leafDark, M.woodLight, M.ivory, M.gold][i], { castShadow: false });
      book.rotation.z = i % 2 ? .05 : -.025;
    }
  }
  box(g, -width * .44, 1.2, .28, .08, 2.4, .52, M.woodDark);
  box(g, width * .44, 1.2, .28, .08, 2.4, .52, M.woodDark);
}
function whiteboard(parent, x, z, width = 2.5, height = 1.55) {
  box(parent, x, 2.1, z, width + .16, height + .16, .15, M.frame);
  box(parent, x, 2.1, z + .087, width, height, .025, M.ivory);
  for (let i = 0; i < 4; i++) {
    const dx = x - width * .36 + i * width * .22;
    box(parent, dx, 2.18 + (i % 2) * .1, z + .108, .36, .24, .012,
      [M.gold, M.blue, M.leaf, M.woodLight][i], { castShadow: false });
    line(parent, [dx - .11, 1.8, z + .115], [dx + .13, 1.8, z + .115], "#8c9990", .85);
  }
}
function cameraRig(parent, x, z) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  parent.add(g);
  for (let i = 0; i < 3; i++) {
    const a = i * Math.PI * 2 / 3;
    line(g, [0, 1.3, 0], [Math.cos(a) * .56, .08, Math.sin(a) * .56], "#34444a");
  }
  cylinder(g, 0, .74, 0, .07, .07, 1.05, M.metal, 12);
  box(g, 0, 1.45, -.12, .65, .42, .4, M.dark);
  cylinder(g, 0, 1.45, -.34, .16, .16, .08, M.frameLight, 20);
  cylinder(g, 0, 1.45, -.395, .11, .11, .04, M.monitor, 20);
}
function softbox(parent, x, z, rotation = 0) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotation;
  parent.add(g);
  between(g, [-.28, .08, 0], [0, 1.82, 0], .035, M.metal);
  between(g, [.28, .08, 0], [0, 1.82, 0], .035, M.metal);
  box(g, 0, 1.83, 0, .9, 1.05, .12, M.ivory);
  box(g, 0, 1.83, .07, .72, .88, .025, M.paper, { castShadow: false });
  emissiveBar(g, 0, 1.83, .09, .62, .76, .015, M.ledWarm);
}
function serverRack(parent, x, z) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  parent.add(g);
  box(g, 0, 1.35, 0, 1.02, 2.65, .95, M.dark);
  for (let row = 0; row < 6; row++) {
    const y = .35 + row * .39;
    box(g, 0, y, .49, .82, .29, .04, M.frame);
    for (let i = 0; i < 4; i++) {
      cylinder(g, -.3 + i * .19, y, .52, .027, .027, .035, i === 0 ? M.led : M.blue, 8, { castShadow: false });
    }
    box(g, 0, y - .1, .52, .42, .018, .012, M.dark, { castShadow: false });
  }
}
function platformIcons(parent, x, y, z) {
  const icons = [
    { x: x - 1.65, label: "MAIL", colour: "#b84e45", symbol: "M" },
    { x: x - .55, label: "ZALO", colour: "#168cdb", symbol: "Z" },
    { x: x + .55, label: "FACEBOOK", colour: "#2377d3", symbol: "f" },
    { x: x + 1.65, label: "TIKTOK", colour: "#141b20", symbol: "♪" }
  ];
  icons.forEach((item) => {
    const g = new THREE.Group(); g.position.set(item.x, y, z); parent.add(g);
    box(g, 0, 0, 0, .92, .78, .14, material(item.colour, .38, .06));
    const texture = canvasTexture((ctx, w, h) => {
      ctx.fillStyle = item.colour; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.font = "800 58px Arial"; ctx.fillText(item.symbol, w / 2, h * .42);
      ctx.font = "700 17px Arial"; ctx.fillText(item.label, w / 2, h * .82);
    }, 180, 120);
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(.82, .67), new THREE.MeshBasicMaterial({ map: texture, toneMapped: false }));
    panel.position.z = .078; g.add(panel);
  });
}

const rooms = [
  { id:"idea", office:1, x:-14.95, z:-5.15, width:6.45, depth:9.55, name:"Ý TƯỞNG", subtitle:"Nghiên cứu & Kế hoạch", description:"Nghiên cứu xu hướng, lên ý tưởng, lập kế hoạch và xây dựng định hướng nội dung trước khi sản xuất.", team:"Creative Strategy", output:"Ý tưởng và kế hoạch nội dung", task:"Research · Brainstorm · Planning", accent:"#d8a66a", type:"idea" },
  { id:"content", office:1, x:-8.15, z:-5.15, width:6.45, depth:9.55, name:"NỘI DUNG", subtitle:"Bài viết & Kịch bản", description:"Viết bài, biên tập, phát triển kịch bản, lời thoại, tiêu đề và thông điệp cho từng nền tảng.", team:"Content Team", output:"Bài viết và kịch bản hoàn chỉnh", task:"Writing · Script · Editing", accent:"#d8a66a", type:"content" },
  { id:"video", office:1, x:-14.95, z:5.15, width:6.45, depth:9.55, name:"SẢN XUẤT VIDEO", subtitle:"Video Studio & Editing", description:"Studio sản xuất video với phông nền, camera, đèn, khu dựng và màn hình kiểm duyệt sản phẩm.", team:"Media Production", output:"Video hoàn chỉnh và bản dựng", task:"AI Video · Production · Editing", accent:"#d8a66a", type:"video" },
  { id:"publish", office:1, x:-8.15, z:5.15, width:6.45, depth:9.55, name:"XUẤT BẢN", subtitle:"Lịch đăng & Phân phối", description:"Quản lý lịch đăng, chuẩn bị nội dung đa nền tảng, kiểm tra phiên bản và theo dõi trạng thái xuất bản.", team:"Publishing Team", output:"Nội dung được lên lịch và phát hành", task:"Scheduling · Publishing · Analytics", accent:"#d8a66a", type:"publish" },
  { id:"website", office:2, x:8.15, z:-5.15, width:6.45, depth:9.55, name:"QUẢN TRỊ WEBSITE", subtitle:"Website Administration", description:"Quản trị website, cập nhật nội dung, quản lý trang và người dùng, kiểm tra lỗi giao diện và trạng thái hệ thống.", team:"Website Administration", output:"Website được cập nhật và giám sát", task:"CMS · Updates · Website QA", accent:"#8ab9d9", type:"website" },
  { id:"email", office:2, x:14.95, z:-5.15, width:6.45, depth:9.55, name:"EMAIL & HỘP THƯ", subtitle:"Inbox & Correspondence", description:"Tiếp nhận, phân loại email, đánh dấu mức độ ưu tiên, soạn bản nháp và theo dõi thư cần phản hồi.", team:"Email Operations", output:"Hộp thư được phân loại và xử lý", task:"Inbox · Triage · Draft reply", accent:"#8ab9d9", type:"email" },
  { id:"channels", office:2, x:8.15, z:5.15, width:6.45, depth:9.55, name:"KÊNH LIÊN HỆ", subtitle:"Facebook · Zalo · TikTok", description:"Tiếp nhận tin nhắn và bình luận từ Gmail, Zalo, Facebook, TikTok; phân loại hội thoại và theo dõi yêu cầu phản hồi.", team:"Omnichannel Support", output:"Tin nhắn và bình luận được tiếp nhận", task:"Gmail · Zalo · Facebook · TikTok", accent:"#8ab9d9", type:"channels" },
  { id:"care", office:2, x:14.95, z:5.15, width:6.45, depth:9.55, name:"CHĂM SÓC KHÁCH HÀNG", subtitle:"Customer Relations", description:"Quản lý hồ sơ khách hàng, lịch sử trao đổi, yêu cầu hỗ trợ, khiếu nại và trạng thái giải quyết.", team:"Customer Relations", output:"Yêu cầu khách hàng được theo dõi", task:"CRM · Support · Case handling", accent:"#8ab9d9", type:"care" }
];

function floorForRoom(room) {
  const group = new THREE.Group();
  group.position.set(room.x, 0, room.z);
  group.name = room.id;
  world.add(group);
  const floorMat = room.office === 1 ? M.tileWarm : M.tileCool;
  const floor = box(group, 0, .13, 0, room.width, .18, room.depth, floorMat, { castShadow: false });
  floor.userData.room = room;
  roomFloors.push(floor);
  for (let z = -room.depth / 2 + 1.05; z < room.depth / 2; z += 1.15) {
    box(group, 0, .225, z, room.width - .15, .012, .012, M.wall, { castShadow: false, receiveShadow: false });
  }
  for (let x = -room.width / 2 + 1.1; x < room.width / 2; x += 1.2) {
    box(group, x, .225, 0, .012, .012, room.depth - .15, M.wall, { castShadow: false, receiveShadow: false });
  }
  const edge = room.office === 1 ? M.gold : M.blue;
  box(group, -room.width / 2 + .09, .245, 0, .035, .02, room.depth - .12, edge, { castShadow: false });
  box(group, room.width / 2 - .09, .245, 0, .035, .02, room.depth - .12, edge, { castShadow: false });
  const outline = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(room.width - .1, .03, room.depth - .1)),
    new THREE.LineBasicMaterial({ color: room.accent, transparent: true, opacity: .9 })
  );
  outline.position.y = .25;
  outline.visible = false;
  group.add(outline);
  roomOutlines.push({ id: room.id, mesh: outline });
  return group;
}
function roomSign(room, group) {
  const texture = plaqueTexture(room.name, room.subtitle, room.accent, "room");
  const plaque = new THREE.Group();
  plaque.position.set(0, 2.45, room.depth / 2 - .48);
  group.add(plaque);
  box(plaque, 0, 0, -.06, 2.9, .67, .12, M.dark);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(2.8, .57), new THREE.MeshBasicMaterial({ map: texture, transparent: true, toneMapped: false, side: THREE.DoubleSide }));
  face.position.z = .012;
  plaque.add(face);
  roomLabels.push(plaque);
}
function furnishIdea(group) {
  meetingSet(group, 0, .2, 5, 1.18);
  whiteboard(group, 0, -4.5, 2.5, 1.6);
  shelf(group, -2.45, -3.1, 0, 1.75);
  makePlant(group, 2.55, 3.4, .72);
  makePerson(group, -1.1, .85, "#a9835c", Math.PI * .86);
}
function furnishContent(group) {
  desk(group, -1.4, .0, { width:2.45, monitors:2, screenTitles:["CONTENT PLAN","SCRIPT EDIT"], mode:"inbox", accent:"#d5a35f" });
  desk(group, 1.35, -.2, { width:2.4, monitors:2, screenTitles:["WRITING DESK","EDITORIAL"], mode:"dashboard", accent:"#d5a35f" });
  whiteboard(group, 0, -4.48, 2.45, 1.55);
  shelf(group, -2.6, 3.0, 0, 1.65);
  makePlant(group, 2.6, 3.7, .64);
  makePerson(group, -1.25, 1.45, "#80978c");
}
function furnishVideo(group) {
  box(group, 0, 1.75, -4.48, 5.25, 2.95, .2, material("#526a53", .92));
  box(group, 0, 1.75, -4.35, 4.88, 2.7, .025, material("#6b9567", .9));
  for (let x = -2.2; x <= 2.2; x += .55) box(group, x, 3.15, -4.315, .018, .03, .015, M.leafDark, { castShadow: false });
  box(group, 0, .42, .1, 3.55, .12, 1.95, M.woodDark);
  cameraRig(group, 0, -1.7);
  softbox(group, -2.35, -1.15, .14);
  softbox(group, 2.35, -1.15, -.14);
  desk(group, -1.55, 3.4, { width:2.35, monitors:2, screenTitles:["VIDEO EDITOR","PREVIEW"], mode:"dashboard", accent:"#d3a05c" });
  screen(group, 1.55, 2.0, -4.27, 1.6, .9, "VIDEO PREVIEW", "dashboard", "#d2a05c");
  makePerson(group, 1.45, 2.75, "#8395a0");
}
function furnishPublish(group) {
  desk(group, -1.35, .7, { width:2.4, monitors:2, screenTitles:["PUBLISH QUEUE","CONTENT CALENDAR"], mode:"calendar", accent:"#d6a261" });
  desk(group, 1.35, .7, { width:2.25, monitors:2, screenTitles:["CHANNEL STATUS","PERFORMANCE"], mode:"dashboard", accent:"#d6a261" });
  screen(group, 0, 2.0, -4.4, 2.95, .86, "CONTENT CALENDAR", "calendar", "#d6a261");
  platformBadge(group, -1.35, 2.0, -3.45, "VIDEO", "#ca2c35", "▶");
  platformBadge(group, 0, 2.0, -3.45, "SHORTS", "#202329", "♪");
  platformBadge(group, 1.35, 2.0, -3.45, "SOCIAL", "#2879cd", "f");
  makePlant(group, -2.65, -3.6, .62);
}
function furnishWebsite(group) {
  desk(group, -1.35, .9, { width:2.45, monitors:2, screenTitles:["WEBSITE ADMIN","SITE HEALTH"], mode:"dashboard", accent:"#72b0d4" });
  desk(group, 1.35, .9, { width:2.35, monitors:2, screenTitles:["CMS EDITOR","QUALITY CHECK"], mode:"inbox", accent:"#72b0d4" });
  serverRack(group, -2.55, -2.7);
  screen(group, .75, 2.0, -4.35, 2.2, .82, "WEB PERFORMANCE", "dashboard", "#7eb5d3");
  makePlant(group, 2.6, -3.7, .62);
}
function furnishEmail(group) {
  desk(group, -1.35, .85, { width:2.4, monitors:2, screenTitles:["INBOX PRIORITY","EMAIL REVIEW"], mode:"inbox", accent:"#79afd0" });
  desk(group, 1.35, .85, { width:2.4, monitors:2, screenTitles:["REPLY DRAFTS","FOLLOW-UP"], mode:"inbox", accent:"#79afd0" });
  screen(group, 0, 2.0, -4.35, 2.7, .85, "MAIL QUEUE", "inbox", "#79afd0");
  makePlant(group, -2.6, -3.5, .6);
}
function furnishChannels(group) {
  desk(group, -1.3, .8, { width:2.5, monitors:2, screenTitles:["SOCIAL INBOX","MESSAGE QUEUE"], mode:"social", accent:"#7db1d1" });
  desk(group, 1.35, .8, { width:2.4, monitors:2, screenTitles:["COMMENT REVIEW","REPLY DESK"], mode:"social", accent:"#7db1d1" });
  platformIcons(group, 0, 2.0, -4.2);
  screen(group, 0, 1.98, -3.85, 2.6, .76, "CHANNEL OVERVIEW", "dashboard", "#7db1d1");
  makePerson(group, 0, 3.3, "#7b9a9b");
}
function furnishCare(group) {
  desk(group, -1.35, .65, { width:2.4, monitors:2, screenTitles:["CUSTOMER PROFILE","SUPPORT CASES"], mode:"inbox", accent:"#7caac4" });
  desk(group, 1.35, .65, { width:2.35, monitors:2, screenTitles:["CRM ACTIVITY","FOLLOW-UP"], mode:"dashboard", accent:"#7caac4" });
  meetingSet(group, 0, -2.85, 3, .7);
  makePlant(group, -2.6, -3.8, .6);
  makePerson(group, 1.4, 2.6, "#aa8e71");
}
function makeRoom(room) {
  const group = floorForRoom(room);
  const furniture = {
    idea: furnishIdea, content: furnishContent, video: furnishVideo, publish: furnishPublish,
    website: furnishWebsite, email: furnishEmail, channels: furnishChannels, care: furnishCare
  };
  furniture[room.type](group);
  roomSign(room, group);
}

function addHorizontalPartition(x1, x2, z, doorCenters = []) {
  const sorted = [...doorCenters].sort((a, b) => a - b);
  const addSegment = (start, end) => {
    if (end - start < .15) return;
    const mid = (start + end) / 2, width = end - start;
    box(world, mid, .64, z, width, .92, .16, M.wallWarm);
    box(world, mid, 1.72, z, width, 1.24, .075, M.glass);
    box(world, mid, 2.38, z, width, .1, .18, M.frame);
  };
  let cursor = x1;
  for (const center of sorted) {
    const half = .72;
    addSegment(cursor, center - half);
    box(world, center - half, 1.4, z, .07, 2.65, .1, M.frame);
    box(world, center + half, 1.4, z, .07, 2.65, .1, M.frame);
    box(world, center, 2.76, z, 1.44, .09, .14, M.frame);
    cursor = center + half;
  }
  addSegment(cursor, x2);
}
function addVerticalPartition(x, z1, z2, doorCenters = []) {
  const sorted = [...doorCenters].sort((a, b) => a - b);
  const addSegment = (start, end) => {
    if (end - start < .15) return;
    const mid = (start + end) / 2, length = end - start;
    box(world, x, .64, mid, .16, .92, length, M.wallWarm);
    box(world, x, 1.72, mid, .075, 1.24, length, M.glass);
    box(world, x, 2.38, mid, .18, .1, length, M.frame);
  };
  let cursor = z1;
  for (const center of sorted) {
    const half = .72;
    addSegment(cursor, center - half);
    box(world, x, 1.4, center - half, .1, 2.65, .07, M.frame);
    box(world, x, 1.4, center + half, .1, 2.65, .07, M.frame);
    box(world, x, 2.76, center, .14, .09, 1.44, M.frame);
    cursor = center + half;
  }
  addSegment(cursor, z2);
}
function makeGlassWallZ(z, x1, x2, height = 3.15, mat = M.windowGlass) {
  const mid = (x1 + x2) / 2, width = x2 - x1;
  box(world, mid, height / 2, z, width, height, .11, mat);
  box(world, mid, .2, z, width, .4, .18, M.frame);
  box(world, mid, height, z, width, .14, .18, M.frame);
  for (let x = x1 + 2.25; x < x2; x += 2.25) box(world, x, height / 2, z, .075, height, .2, M.frameLight);
}
function makeGlassWallX(x, z1, z2, height = 3.15) {
  box(world, x, height / 2, (z1 + z2) / 2, .11, height, z2 - z1, M.windowGlass);
  box(world, x, .2, (z1 + z2) / 2, .18, .4, z2 - z1, M.frame);
  box(world, x, height, (z1 + z2) / 2, .18, .14, z2 - z1, M.frame);
  for (let z = z1 + 2.3; z < z2; z += 2.3) box(world, x, height / 2, z, .2, height, .075, M.frameLight);
}
function makeFacadePillars() {
  for (const x of [-18.7, -11.65, -4.15, 4.15, 11.65, 18.7]) {
    box(world, x, 1.65, 10.95, .28, 3.3, .36, M.frame);
    box(world, x, 3.36, 10.95, .48, .13, .54, M.frameLight);
  }
  box(world, 0, 3.1, 10.88, 38.0, .24, .48, M.frame);
  emissiveBar(world, 0, 2.92, 10.61, 37.4, .035, .06, M.ledWarm);
}
function makeLobbyTower() {
  const x = 0, z = -9.35;
  box(world, x, 2.55, z, 7.25, 5.05, .56, M.walnut);
  for (let i = 0; i < 27; i++) {
    const px = -3.35 + i * .258;
    box(world, px, 2.55, z + .32, .09, 4.75, .12, i % 3 === 0 ? M.woodLight : M.woodDark);
  }
  box(world, 0, 5.18, z + .39, 7.7, .12, .34, M.frame);
  emissiveBar(world, -3.55, 2.55, z + .43, .055, 4.8, .05);
  emissiveBar(world, 3.55, 2.55, z + .43, .055, 4.8, .05);
  const logo = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 2.15), new THREE.MeshBasicMaterial({ map: brandTexture(), toneMapped: false }));
  logo.position.set(0, 2.83, z + .45);
  world.add(logo);
  for (const x2 of [-4.0, 4.0]) {
    box(world, x2, 2.6, z + .1, .18, 5.0, .8, M.frame);
    emissiveBar(world, x2 * .93, 2.65, z + .55, .035, 4.7, .04);
  }
}
function makeOfficeBanners() {
  addPlaque(world, -11.1, 5.15, -10.6, 9.9, 2.08, "VĂN PHÒNG 1  ·  CREATIVE STUDIO", "Sáng tạo  •  Sản xuất  •  Xuất bản", "#e8b96f", "office");
  addPlaque(world, 11.1, 5.15, -10.6, 9.9, 2.08, "VĂN PHÒNG 2  ·  OPERATIONS CENTER", "Vận hành  •  Quản trị  •  Hỗ trợ", "#8dc1e2", "office");
}
function makeEntrance() {
  makeGlassWallZ(11.0, -18.65, -2.35, 3.0, M.windowGlass);
  makeGlassWallZ(11.0, 2.35, 18.65, 3.0, M.windowGlass);
  box(world, 0, 1.48, 11.04, 4.7, 2.96, .12, M.glass);
  box(world, -1.12, 1.52, 10.95, .07, 3.0, .15, M.frame);
  box(world, 1.12, 1.52, 10.95, .07, 3.0, .15, M.frame);
  box(world, 0, 3.04, 10.95, 2.3, .13, .18, M.frame);
  box(world, 0, 1.5, 11.15, 2.12, 2.72, .035, M.glass);
  box(world, -.05, 1.45, 11.0, .035, 2.66, .06, M.frameLight);
  box(world, -.91, 1.5, 10.87, .045, .22, .04, M.gold);
  box(world, .91, 1.5, 10.87, .045, .22, .04, M.gold);
  box(world, 0, 3.48, 11.35, 6.8, .24, 1.15, M.frame);
  box(world, 0, 3.36, 11.35, 6.45, .035, .88, M.woodLight);
  emissiveBar(world, 0, 3.31, 11.85, 6.35, .045, .06, M.ledWarm);
  box(world, 0, -.08, 12.0, 11.5, .24, 2.1, M.concrete);
  for (let i = 0; i < 3; i++) {
    const z = 13.2 + i * .65;
    box(world, 0, -.23 - i * .16, z, 9.0, .14, .66, M.pavingLight);
    emissiveBar(world, 0, -.16 - i * .16, z + .31, 8.8, .022, .04, M.ledWarm);
  }
  for (const x of [-3.7, 3.7]) plant(world, x, 11.85, .85, 1);
}
function makeStreetLights() {
  for (const x of [-18.9, -13.5, -8.1, 8.1, 13.5, 18.9]) {
    box(world, x, .42, 14.9, .72, .75, .72, M.walnut);
    cylinder(world, x, 1.25, 14.9, .055, .07, 1.0, M.frame, 10);
    box(world, x, 1.8, 14.9, .32, .12, .32, M.led, { castShadow: false });
    // Emissive fixture only: the shared warm key light illuminates the entrance.
  }
}
function makeTreeLine() {
  // Removed tall perimeter trees that intruded into the office sight lines.
  // The central round-planter tree and all indoor potted plants remain.
}
const shrubSpecs = [];
function makePlanters() {
  for (const side of [-1, 1]) {
    for (let i = 0; i < 7; i++) {
      const z = -9.3 + i * 3.0;
      const x = side * 19.45;
      box(world, x, .18, z, .85, .48, 2.5, M.woodDark);
      for (let j = 0; j < 7; j++) {
        const dz = z - 1.0 + j * .32;
        shrubSpecs.push({ x, y: .68 + (j % 2) * .06, z: dz, colour: j % 2 ? M.leaf.color : M.leafLight.color });
      }
    }
  }
  for (const x of [-17.5, -13.0, -8.5, 8.5, 13.0, 17.5]) {
    box(world, x, .15, 11.85, 2.4, .32, .72, M.woodDark);
    for (let i = 0; i < 5; i++) shrubSpecs.push({ x: x - .85 + i * .42, y: .5, z: 11.82, colour: i % 2 ? M.leaf.color : M.leafLight.color });
  }
}
function buildInstancedShrubs() {
  if (!shrubSpecs.length) return;
  const mesh = new THREE.InstancedMesh(
    new THREE.SphereGeometry(1, 7, 6),
    M.instanceLeaf,
    shrubSpecs.length
  );
  const dummy = new THREE.Object3D();
  shrubSpecs.forEach((spec, index) => {
    dummy.position.set(spec.x, spec.y, spec.z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(.27, .27, .27);
    dummy.updateMatrix();
    mesh.setMatrixAt(index, dummy.matrix);
    mesh.setColorAt(index, new THREE.Color(spec.colour));
  });
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  world.add(mesh);
}
function buildPartitions() {
  addVerticalPartition(-4.2, -10.8, 10.7, [-5.15, 5.15]);
  addVerticalPartition(4.2, -10.8, 10.7, [-5.15, 5.15]);
  addVerticalPartition(-11.55, -10.7, 10.7, [-5.15, 5.15]);
  addVerticalPartition(11.55, -10.7, 10.7, [-5.15, 5.15]);
  addHorizontalPartition(-18.4, -4.25, 0, [-14.95, -8.15]);
  addHorizontalPartition(4.25, 18.4, 0, [8.15, 14.95]);
}
function makeLobbyFurniture() {
  const lounge = new THREE.Group(); world.add(lounge);
  box(lounge, -1.25, .52, -1.3, 1.7, .55, .78, M.chairTaupe);
  box(lounge, -1.25, .86, -1.63, 1.7, .27, .18, M.ivory);
  box(lounge, 1.25, .52, -1.3, 1.7, .55, .78, M.chairTaupe);
  box(lounge, 1.25, .86, -1.63, 1.7, .27, .18, M.ivory);
  box(lounge, 0, .48, .05, 3.6, .15, 1.05, M.chairTaupe);
  tableRound(lounge, 0, -.1, .62, .68);
  plant(lounge, 0, -.08, .22, 0);
  box(world, 0, .55, -6.25, 4.0, 1.05, 1.15, M.walnut);
  box(world, 0, 1.1, -6.25, 4.15, .16, 1.24, M.ivory);
  box(world, 0, .78, -5.66, 3.55, .3, .055, M.dark);
  emissiveBar(world, 0, .78, -5.61, 3.2, .025, .025, M.ledWarm);
  addPlaque(world, 0, 2.18, -6.22, 2.2, .5, "WELCOME", "AVP OFFICE PRO", "#e6bf82");
  cylinder(world, 0, .24, 4.65, 2.05, 2.05, .32, M.frame, 48);
  cylinder(world, 0, .43, 4.65, 1.83, 1.83, .12, M.soil, 48);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.95, .07, 10, 72), M.led);
  ring.rotation.x = Math.PI / 2;
  ring.position.set(0, .48, 4.65);
  world.add(ring);
  tree(world, 0, 4.65, .65, 1.4);
  plant(world, -3.25, -3.45, .75, 1);
  plant(world, 3.25, -3.45, .75, 1);
  plant(world, -3.1, 7.7, .7, 1);
  plant(world, 3.1, 7.7, .7, 1);
}
function makeArchitecture() {
  box(world, 0, -.55, 0, 40.2, .8, 25.5, M.foundation);
  box(world, 0, -.12, 0, 39.3, .13, 24.6, M.concrete);
  box(world, -11.4, .015, 0, 14.2, .13, 21.9, M.tileWarm);
  box(world, 11.4, .015, 0, 14.2, .13, 21.9, M.tileCool);
  box(world, 0, .02, 0, 8.4, .14, 22.0, M.tileWarm);
  box(world, 0, 3.1, -11.0, 38.0, .28, .42, M.frame);
  box(world, -18.85, 1.68, 0, .32, 3.35, 22.4, M.frame);
  box(world, 18.85, 1.68, 0, .32, 3.35, 22.4, M.frame);
  makeGlassWallZ(-10.9, -18.55, -4.25, 3.0);
  makeGlassWallZ(-10.9, 4.25, 18.55, 3.0);
  makeGlassWallX(-18.8, -10.8, 10.9);
  makeGlassWallX(18.8, -10.8, 10.9);
  makeFacadePillars();
  buildPartitions();
  makeLobbyFurniture();
  makeLobbyTower();
  makeOfficeBanners();
  rooms.forEach(makeRoom);
  makeEntrance();
  makeStreetLights();
  makeTreeLine();
  makePlanters();
  for (const side of [-1, 1]) {
    const centerX = side * 11.4;
    emissiveBar(world, centerX, 3.24, -10.55, 14.0, .045, .045, M.ledWarm);
    emissiveBar(world, side * 18.35, 3.22, 0, .045, .04, 21.0, M.ledWarm);
  }
}
makeArchitecture();
buildInstancedTrees();
buildInstancedShrubs();

const ground = new THREE.Mesh(new THREE.PlaneGeometry(180, 180), material("#0d1b1b", .98));
ground.rotation.x = -Math.PI / 2;
ground.position.y = -1.02;
ground.receiveShadow = true;
scene.add(ground);

function setSelection(room) {
  roomSelected = room || null;
  roomOutlines.forEach((entry) => { entry.mesh.visible = !!room && entry.id === room.id; });
  if (room) {
    $("#selectionText").textContent = "VĂN PHÒNG " + room.office + "  /  " + room.name;
    $("#selectionPill").classList.add("room-selected");
  } else {
    $("#selectionText").textContent = activeView === "office1" ? "VĂN PHÒNG 1 · CREATIVE STUDIO" :
      activeView === "office2" ? "VĂN PHÒNG 2 · OPERATIONS CENTER" : "TOÀN CẢNH · AVP OFFICE PRO";
    $("#selectionPill").classList.remove("room-selected");
  }
}
function setNav(view) {
  activeView = view;
  document.querySelectorAll(".nav-item").forEach((button) => button.classList.toggle("active", button.dataset.view === view));
  $("#overviewButton").classList.toggle("active", view === "home");
  $("#office1Button").classList.toggle("active", view === "office1");
  $("#office2Button").classList.toggle("active", view === "office2");
}
function tweenCamera(target, distance, duration = 950) {
  const direction = camera.position.clone().sub(orbit.target).normalize();
  cameraTween = {
    fromPosition: camera.position.clone(),
    toPosition: target.clone().add(direction.multiplyScalar(distance)),
    fromTarget: orbit.target.clone(),
    toTarget: target.clone(),
    start: performance.now(),
    duration
  };
  requestRender();
}
function focusView(view) {
  setNav(view);
  setSelection(null);
  moveMode = false;
  $("#moveButton").classList.remove("active");
  orbit.enablePan = false;
  const targetX = view === "office1" ? -11.35 : view === "office2" ? 11.35 : 0;
  tweenCamera(new THREE.Vector3(targetX, 1.0, 0), view === "home" ? 50 : 34, 1000);
}
function focusRoom(room) {
  setSelection(room);
  const view = room.office === 1 ? "office1" : "office2";
  if (activeView !== view) setNav(view);
  tweenCamera(new THREE.Vector3(room.x, 1.1, room.z), 22.5, 820);
}
$("#brandHome").addEventListener("click", () => focusView("home"));
$("#overviewButton").addEventListener("click", () => focusView("home"));
$("#office1Button").addEventListener("click", () => focusView("office1"));
$("#office2Button").addEventListener("click", () => focusView("office2"));
$("#moveButton").addEventListener("click", () => {
  moveMode = !moveMode;
  orbit.enablePan = moveMode;
  $("#moveButton").classList.toggle("active", moveMode);
  notify(moveMode ? "Di chuyển camera: kéo chuột phải hoặc dùng hai ngón tay." : "Đã tắt chế độ di chuyển camera.");
});
$("#zoomInButton").addEventListener("click", () => zoomCamera(.86));
$("#zoomOutButton").addEventListener("click", () => zoomCamera(1.16));
$("#rotateButton").addEventListener("click", () => {
  autoRotate = !autoRotate;
  orbit.autoRotate = autoRotate;
  orbit.autoRotateSpeed = .48;
  $("#rotateButton").classList.toggle("active", autoRotate);
  requestRender();
});
$("#retryScene").addEventListener("click", () => window.location.reload());

function zoomCamera(factor) {
  const offset = camera.position.clone().sub(orbit.target);
  const distance = THREE.MathUtils.clamp(offset.length() * factor, orbit.minDistance, orbit.maxDistance);
  offset.setLength(distance);
  camera.position.copy(orbit.target.clone().add(offset));
  requestRender();
}
function raycastRoom(event) {
  const rect = canvas.getBoundingClientRect();
  const pointer = new THREE.Vector2(
    ((event.clientX - rect.left) / rect.width) * 2 - 1,
    -((event.clientY - rect.top) / rect.height) * 2 + 1
  );
  const raycaster = new THREE.Raycaster();
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(roomFloors, false);
  if (hits.length && hits[0].object.userData.room) focusRoom(hits[0].object.userData.room);
}
canvas.addEventListener("pointerdown", (event) => { pointerDown = { x: event.clientX, y: event.clientY }; });
canvas.addEventListener("pointerup", (event) => {
  if (!pointerDown || Math.hypot(event.clientX - pointerDown.x, event.clientY - pointerDown.y) > 7) {
    pointerDown = null;
    return;
  }
  pointerDown = null;
  raycastRoom(event);
});
canvas.addEventListener("pointermove", (event) => {
  const rect = canvas.getBoundingClientRect();
  const pointer = new THREE.Vector2(
    ((event.clientX - rect.left) / rect.width) * 2 - 1,
    -((event.clientY - rect.top) / rect.height) * 2 + 1
  );
  const raycaster = new THREE.Raycaster();
  raycaster.setFromCamera(pointer, camera);
  canvas.style.cursor = raycaster.intersectObjects(roomFloors, false).length ? "pointer" : "grab";
});
canvas.addEventListener("webglcontextlost", (event) => {
  event.preventDefault();
  showError("WebGL context lost. Tải lại trang để khởi tạo lại canvas.");
});
$("#visualStage").addEventListener("contextmenu", (event) => event.preventDefault());

function resize() {
  const width = stage.clientWidth;
  const height = stage.clientHeight;
  if (!width || !height) return;
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(currentPixelRatio);
  renderer.setSize(width, height, false);
  requestRender();
}
const resizeObserver = new ResizeObserver(resize);
resizeObserver.observe(stage);
window.addEventListener("orientationchange", () => setTimeout(resize, 150));
resize();

function renderFrame(now) {
  renderRequestId = 0;
  if (document.hidden) return;

  if (lastFrameAt) {
    const delta = Math.min(100, now - lastFrameAt);
    smoothFrameMs = smoothFrameMs * .88 + delta * .12;
    frameSamples++;
  }
  lastFrameAt = now;
  fpsFrames++;

  if (cameraTween) {
    const t = Math.min(1, (now - cameraTween.start) / cameraTween.duration);
    const eased = t * t * (3 - 2 * t);
    camera.position.lerpVectors(cameraTween.fromPosition, cameraTween.toPosition, eased);
    orbit.target.lerpVectors(cameraTween.fromTarget, cameraTween.toTarget, eased);
    if (t >= 1) cameraTween = null;
  }

  orbit.update();
  renderer.render(scene, camera);

  if (!loading.classList.contains("done") && renderer.info.render.frame > 0) {
    loading.classList.add("done");
  }

  if (!fpsWindowStart) fpsWindowStart = now;
  if (now - fpsWindowStart >= 650) {
    const fps = Math.round(fpsFrames * 1000 / Math.max(1, now - fpsWindowStart));
    const fpsStatus = $("#fpsStatus");
    if (fpsStatus) fpsStatus.textContent = "FPS " + fps + " · " + Math.round(currentPixelRatio * 100) + "%";
    fpsFrames = 0;
    fpsWindowStart = now;
  }

  // Adaptive render resolution: lower it quickly if frame time rises; restore
  // quality slowly only after the device demonstrates spare GPU headroom.
  if (frameSamples >= 24 && now - lastAdaptiveCheck > 900) {
    lastAdaptiveCheck = now;
    let nextRatio = currentPixelRatio;
    if (smoothFrameMs > 21.5) nextRatio = Math.max(.72, currentPixelRatio - .1);
    else if (smoothFrameMs < 15.5 && currentPixelRatio < maxQualityPixelRatio) {
      nextRatio = Math.min(maxQualityPixelRatio, currentPixelRatio + .05);
    }
    if (Math.abs(nextRatio - currentPixelRatio) >= .025) {
      currentPixelRatio = nextRatio;
      renderer.setPixelRatio(currentPixelRatio);
      renderer.setSize(stage.clientWidth, stage.clientHeight, false);
    }
    frameSamples = 0;
  }

  // Keep frames flowing only during camera easing, inertia or auto-rotation.
  if (cameraTween || autoRotate || now - lastInteractionAt < 260) requestRender();
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    if (renderRequestId) cancelAnimationFrame(renderRequestId);
    renderRequestId = 0;
    lastFrameAt = 0;
  } else {
    lastFrameAt = 0;
    requestRender();
  }
});
requestRender();

window.addEventListener("keydown", (event) => {
  if ((event.ctrlKey || event.metaKey) &&
      (["+", "=", "-", "_", "0"].includes(event.key) ||
       ["NumpadAdd", "NumpadSubtract", "Numpad0"].includes(event.code))) {
    event.preventDefault();
    event.stopPropagation();
  }
}, true);
window.addEventListener("wheel", (event) => {
  if (event.ctrlKey || event.metaKey) event.preventDefault();
}, { capture: true, passive: false });
["gesturestart", "gesturechange", "gestureend"].forEach((type) => {
  window.addEventListener(type, (event) => event.preventDefault(), { passive: false });
});
document.addEventListener("touchmove", (event) => {
  if (event.touches && event.touches.length > 1 && !canvas.contains(event.target)) event.preventDefault();
}, { passive: false });
setTimeout(() => {
  if (!fatalError && !loading.classList.contains("done")) loading.classList.add("done");
}, 5000);
