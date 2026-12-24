import * as THREE from "./vendor/three.module.js";
import { OrbitControls } from "./vendor/OrbitControls.js";

const $ = (selector) => document.querySelector(selector);
const canvas = $("#view3d");
const scenePanel = $("#scenePanel");
const loadingScreen = $("#loadingScreen");
const errorScreen = $("#errorScreen");
let renderer;
let fatal = false;

function showFatalError(reason) {
  if (fatal) return;
  fatal = true;
  errorScreen.hidden = false;
  $("#errorMessage").textContent = "Chi tiết: " + String(reason && (reason.message || reason) || "Không xác định");
  loadingScreen.classList.add("done");
}
window.addEventListener("error", (event) => {
  if (event.message || event.error) showFatalError(event.message || event.error);
});
window.addEventListener("unhandledrejection", (event) => showFatalError(event.reason || "Module initialization failed"));

const scene = new THREE.Scene();
scene.background = new THREE.Color("#ccd8d2");
scene.fog = new THREE.Fog("#ccd8d2", 66, 125);

const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 220);
camera.position.set(38, 34, 45);

try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
} catch (error) {
  showFatalError(error);
  throw error;
}
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 900 ? 1.15 : 1.5));
renderer.shadowMap.enabled = window.innerWidth >= 1000;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;

const orbit = new OrbitControls(camera, canvas);
orbit.enableDamping = true;
orbit.dampingFactor = 0.065;
orbit.enablePan = false;
orbit.enableZoom = true;
orbit.minDistance = 17;
orbit.maxDistance = 92;
orbit.minPolarAngle = Math.PI * 0.18;
orbit.maxPolarAngle = Math.PI * 0.47;
orbit.target.set(0, 0.9, 0);
orbit.update();

scene.add(new THREE.HemisphereLight(0xf4f6ef, 0x75847d, 2.05));
const sun = new THREE.DirectionalLight(0xffe6c5, 3.15);
sun.position.set(-24, 35, 28);
sun.castShadow = true;
sun.shadow.mapSize.set(1536, 1536);
sun.shadow.camera.left = -34;
sun.shadow.camera.right = 34;
sun.shadow.camera.top = 34;
sun.shadow.camera.bottom = -34;
sun.shadow.bias = -0.0002;
scene.add(sun);
const fill = new THREE.DirectionalLight(0xc4dced, 1.25);
fill.position.set(24, 18, -22);
scene.add(fill);
const frontFill = new THREE.DirectionalLight(0xfff3df, 0.55);
frontFill.position.set(0, 15, 34);
scene.add(frontFill);

const material = (color, roughness = 0.74, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
const M = {
  concrete: material("#bfc8c1", 0.9),
  floor: material("#d9d5c9", 0.86),
  floorWarm: material("#ded7c9", 0.82),
  floorCool: material("#d4dfdc", 0.82),
  wood: material("#a98560", 0.66),
  woodLight: material("#d0b18a", 0.62),
  woodDark: material("#75583f", 0.72),
  wall: material("#e7e8df", 0.83),
  wallWarm: material("#cbbca8", 0.86),
  frame: material("#64756f", 0.48, 0.3),
  metal: material("#69777a", 0.42, 0.55),
  dark: material("#283b3d", 0.78),
  screen: material("#142629", 0.25, 0.18),
  chair: material("#596663", 0.82),
  chairLight: material("#a1aaa0", 0.83),
  plant: material("#62816e", 0.83),
  pot: material("#b2b6a7", 0.86),
  amber: material("#c28a4d", 0.48, 0.16),
  blue: material("#719bb5", 0.48, 0.16),
  paper: material("#f0eee5", 0.8),
  softGlass: new THREE.MeshPhysicalMaterial({ color: "#a9c4c0", roughness: 0.16, metalness: 0.05, transparent: true, opacity: 0.26, transmission: 0.08, side: THREE.DoubleSide }),
  clearGlass: new THREE.MeshPhysicalMaterial({ color: "#c5dadd", roughness: 0.1, metalness: 0.08, transparent: true, opacity: 0.31, side: THREE.DoubleSide })
};

const building = new THREE.Group();
scene.add(building);
const roomFloors = [];
const roomOutlines = [];
const roomLabels = [];
const roomGroups = new Map();
let labelsVisible = true;
let activeOffice = "all";
let cameraTween = null;
let firstFrameRendered = false;
let selectedRoom = null;

function addBox(parent, x, y, z, width, height, depth, mat, options = {}) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = options.castShadow !== false && !mat.transparent && renderer.shadowMap.enabled;
  mesh.receiveShadow = options.receiveShadow !== false;
  parent.add(mesh);
  return mesh;
}
function addCylinder(parent, x, y, z, radiusTop, radiusBottom, height, mat, segments = 20) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radiusTop, radiusBottom, height, segments), mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = renderer.shadowMap.enabled;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
function addSphere(parent, x, y, z, radius, mat, segments = 12) {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, segments, 10), mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = renderer.shadowMap.enabled;
  parent.add(mesh);
  return mesh;
}
function addLine(parent, start, end, color = "#81918a", opacity = 1) {
  const geometry = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(...start), new THREE.Vector3(...end)]);
  const line = new THREE.Line(geometry, new THREE.LineBasicMaterial({ color, transparent: opacity < 1, opacity }));
  parent.add(line);
  return line;
}
function makeScreenTexture(kind, title, accent) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 300;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#14272a";
  ctx.fillRect(0, 0, 512, 300);
  ctx.fillStyle = "#20383a";
  ctx.fillRect(0, 0, 512, 36);
  ctx.fillStyle = accent;
  ctx.fillRect(18, 14, 9, 9);
  ctx.fillStyle = "#e4e9e2";
  ctx.font = "600 15px Arial";
  ctx.fillText(title, 39, 25);
  ctx.fillStyle = "#78908a";
  ctx.font = "11px Arial";
  ctx.fillText("AVP WORKSPACE", 20, 58);
  if (kind === "calendar") {
    for (let i = 0; i < 7; i++) {
      ctx.fillStyle = "#6f8981";
      ctx.fillRect(20 + i * 66, 78, 48, 3);
      for (let j = 0; j < 3; j++) {
        ctx.fillStyle = (i + j) % 3 === 0 ? accent : "#294346";
        ctx.fillRect(20 + i * 66, 91 + j * 42, 48, 31);
      }
    }
  } else if (kind === "inbox") {
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = "#223b3e";
      ctx.fillRect(20, 78 + i * 39, 472, 29);
      ctx.fillStyle = i === 0 ? accent : "#7d9991";
      ctx.beginPath(); ctx.arc(36, 92 + i * 39, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#c5d1c8"; ctx.fillRect(51, 87 + i * 39, 155 + (i % 3) * 44, 4);
      ctx.fillStyle = "#607e75"; ctx.fillRect(51, 97 + i * 39, 210, 3);
    }
  } else if (kind === "chart" || kind === "monitor") {
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = "#223b3d";
      ctx.fillRect(20 + i * 119, 77, 105, 52);
      ctx.fillStyle = accent;
      ctx.fillRect(31 + i * 119, 94, 36, 5);
      ctx.fillStyle = "#7c9890";
      ctx.fillRect(31 + i * 119, 108, 67, 4);
    }
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(26, 244);
    for (let i = 0; i < 8; i++) ctx.lineTo(26 + i * 65, 210 - Math.sin(i * 0.85) * 45 - (i % 3) * 9);
    ctx.stroke();
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = "#2a4546";
      ctx.fillRect(25 + i * 94, 265, 69, 9);
    }
  } else if (kind === "social") {
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = "#243f40";
      ctx.fillRect(20, 78 + i * 47, 472, 37);
      ctx.fillStyle = i % 2 ? "#8ab3a1" : accent;
      ctx.beginPath(); ctx.arc(42, 96 + i * 47, 9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#d5ddd4"; ctx.fillRect(62, 89 + i * 47, 160, 5);
      ctx.fillStyle = "#68857d"; ctx.fillRect(62, 100 + i * 47, 300, 4);
    }
  } else {
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = "#223b3d";
      ctx.fillRect(20, 79 + i * 39, 472, 27);
      ctx.fillStyle = i === 0 ? accent : "#7c948b";
      ctx.fillRect(32, 90 + i * 39, 120 + (i % 3) * 51, 4);
      ctx.fillStyle = "#536e66";
      ctx.fillRect(338, 90 + i * 39, 115, 4);
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 4);
  return texture;
}
function makeDisplay(parent, x, y, z, width, height, title, kind = "chart", accent = "#c58d50") {
  addBox(parent, x, y, z - 0.025, width + 0.09, height + 0.09, 0.11, M.dark);
  const texture = makeScreenTexture(kind, title, accent);
  const plane = new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshBasicMaterial({ map: texture, toneMapped: false })
  );
  plane.position.set(x, y, z + 0.04);
  parent.add(plane);
  return plane;
}
function addMonitorStand(parent, x, z, accent, kind, title, wide = false) {
  const width = wide ? 1.18 : 0.85;
  addBox(parent, x, 1.35, z, width + 0.13, 0.72, 0.1, M.dark);
  makeDisplay(parent, x, 1.35, z + 0.057, width, 0.58, title, kind, accent);
  addBox(parent, x, 0.98, z, 0.09, 0.22, 0.1, M.metal);
  addBox(parent, x, 0.88, z + 0.02, 0.43, 0.045, 0.24, M.metal);
}
function makeChair(parent, x, z, rotation = 0, light = false) {
  const g = new THREE.Group();
  g.position.set(x, 0.12, z);
  g.rotation.y = rotation;
  parent.add(g);
  const seat = light ? M.chairLight : M.chair;
  addCylinder(g, 0, 0.27, 0, 0.13, 0.13, 0.13, M.metal, 12);
  addBox(g, 0, 0.47, 0, 0.62, 0.14, 0.58, seat);
  addBox(g, 0, 0.76, -0.22, 0.62, 0.48, 0.13, seat);
  addBox(g, 0, 0.28, 0.03, 0.07, 0.3, 0.07, M.metal);
  for (const dx of [-0.22, 0.22]) for (const dz of [-0.2, 0.2]) addBox(g, dx, 0.16, dz, 0.045, 0.23, 0.045, M.metal);
}
function makeDesk(parent, x, z, options = {}) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  parent.add(g);
  const width = options.width || 1.85;
  const depth = options.depth || 0.86;
  addBox(g, 0, 0.91, 0, width, 0.14, depth, options.top || M.woodLight);
  for (const dx of [-width * 0.39, width * 0.39]) for (const dz of [-depth * 0.32, depth * 0.32]) {
    addBox(g, dx, 0.46, dz, 0.07, 0.88, 0.07, M.woodDark);
  }
  const accent = options.accent || "#c28a4d";
  addMonitorStand(g, options.dual ? -0.44 : 0, -0.22, accent, options.kind || "chart", options.screenTitle || "WORKSPACE", !!options.dual);
  if (options.dual) addMonitorStand(g, 0.48, -0.22, accent, options.kind || "chart", options.screenTitle2 || "REPORT", true);
  addBox(g, 0, 0.995, 0.27, 0.48, 0.025, 0.18, M.dark, { castShadow: false });
  addBox(g, 0.42, 0.995, 0.28, 0.08, 0.025, 0.09, M.paper, { castShadow: false });
  makeChair(g, 0, 0.75, Math.PI);
  return g;
}
function makePlant(parent, x, z, scale = 1) {
  const g = new THREE.Group();
  g.position.set(x, 0.12, z);
  g.scale.setScalar(scale);
  parent.add(g);
  addCylinder(g, 0, 0.29, 0, 0.27, 0.33, 0.48, M.pot, 16);
  addCylinder(g, 0, 0.54, 0, 0.27, 0.27, 0.04, M.woodDark, 16);
  for (let i = 0; i < 8; i++) {
    const angle = i * Math.PI * 2 / 8;
    const leaf = addSphere(g, Math.cos(angle) * 0.22, 0.94 + (i % 3) * 0.1, Math.sin(angle) * 0.22, 0.16, M.plant, 9);
    leaf.scale.set(0.65, 1.7, 0.65);
    leaf.rotation.z = Math.cos(angle) * 0.35;
    leaf.rotation.x = Math.sin(angle) * 0.35;
  }
  addSphere(g, 0, 1.18, 0, 0.18, M.plant, 9);
}
function makePerson(parent, x, z, shirt = "#b78b5e", rotation = Math.PI) {
  const g = new THREE.Group();
  g.position.set(x, 0.12, z);
  g.rotation.y = rotation;
  parent.add(g);
  addCylinder(g, 0, 0.3, 0, 0.13, 0.14, 0.45, M.dark, 9);
  addBox(g, 0, 0.84, 0, 0.39, 0.58, 0.25, material(shirt, 0.82));
  addSphere(g, 0, 1.27, 0, 0.18, material("#d8b99c", 0.86), 12);
  const hair = addSphere(g, 0, 1.37, -0.02, 0.18, material("#4d423a"), 10);
  hair.scale.set(1, 0.52, 1);
  for (const dx of [-0.14, 0.14]) addBox(g, dx, 0.27, 0, 0.105, 0.52, 0.12, M.dark);
  return g;
}
function makeMeetingTable(parent, x, z, seats = 4, radius = 0.95) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  parent.add(g);
  addCylinder(g, 0, 0.86, 0, radius, radius, 0.14, M.woodLight, 32);
  addCylinder(g, 0, 0.43, 0, 0.16, 0.2, 0.72, M.woodDark, 16);
  for (let i = 0; i < seats; i++) {
    const angle = i * Math.PI * 2 / seats;
    makeChair(g, Math.cos(angle) * (radius + 0.46), Math.sin(angle) * (radius + 0.46), -angle + Math.PI / 2, true);
  }
}
function makeShelf(parent, x, z, rotation = 0) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotation;
  parent.add(g);
  addBox(g, 0, 1.0, 0, 1.8, 2.0, 0.22, M.woodDark);
  for (let y = 0.48; y <= 1.65; y += 0.38) {
    addBox(g, 0, y, 0.14, 1.7, 0.055, 0.5, M.woodLight);
    for (let i = 0; i < 5; i++) {
      const h = 0.22 + (i % 3) * 0.04;
      addBox(g, -0.65 + i * 0.31, y + 0.055 + h / 2, 0.12, 0.17, h, 0.18,
        [M.amber, M.blue, M.plant, M.wallWarm, M.dark][i], { castShadow: false });
    }
  }
}
function makeWhiteboard(parent, x, z, width = 2.1, title = "IDEA BOARD") {
  addBox(parent, x, 1.65, z, width + 0.12, 1.32, 0.13, M.frame);
  addBox(parent, x, 1.65, z + 0.073, width, 1.2, 0.022, M.paper);
  const colors = [M.amber, M.blue, M.plant, M.woodLight];
  for (let i = 0; i < 4; i++) {
    addBox(parent, x - width * 0.34 + i * width * 0.22, 1.75 + (i % 2) * 0.08, z + 0.095, 0.34, 0.23, 0.014, colors[i], { castShadow: false });
    addLine(parent, [x - width * 0.36 + i * width * 0.22, 1.42, z + 0.1], [x - width * 0.15 + i * width * 0.22, 1.42, z + 0.1], "#88958b", 0.8);
  }
}
function makeWallScreen(parent, x, z, title, kind, accent, scale = 1) {
  const w = 2.25 * scale;
  const h = 1.32 * scale;
  makeDisplay(parent, x, 2.05 * scale, z, w, h, title, kind, accent);
}
function makeSoftbox(parent, x, z, rotation = 0) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotation;
  parent.add(g);
  for (const dx of [-0.25, 0.25]) addLine(g, [0, 0.08, 0], [dx, 1.7, -0.1], "#68777b");
  addLine(g, [-0.25, 1.7, -0.1], [0.25, 1.7, -0.1], "#68777b");
  addBox(g, 0, 1.83, -0.1, 0.78, 1.02, 0.1, M.paper);
  addBox(g, 0, 1.83, -0.035, 0.58, 0.82, 0.02, material("#eee5d3", 0.75), { castShadow: false });
  return g;
}
function makeTripodCamera(parent, x, z) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  parent.add(g);
  for (let i = 0; i < 3; i++) {
    const angle = i * Math.PI * 2 / 3;
    addLine(g, [0, 1.15, 0], [Math.cos(angle) * 0.5, 0.08, Math.sin(angle) * 0.5], "#4d5c60");
  }
  addCylinder(g, 0, 0.7, 0, 0.07, 0.07, 0.92, M.metal, 10);
  addBox(g, 0, 1.28, -0.1, 0.6, 0.38, 0.42, M.dark);
  addCylinder(g, 0, 1.28, -0.33, 0.16, 0.16, 0.08, M.metal, 20);
  addCylinder(g, 0, 1.28, -0.39, 0.105, 0.105, 0.035, M.screen, 20);
}
function makeServerRack(parent, x, z) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  parent.add(g);
  addBox(g, 0, 1.2, 0, 0.9, 2.35, 0.8, M.dark);
  for (let i = 0; i < 5; i++) {
    addBox(g, 0, 0.35 + i * 0.42, 0.415, 0.72, 0.3, 0.035, M.frame);
    for (let j = 0; j < 3; j++) addSphere(g, -0.25 + j * 0.18, 0.34 + i * 0.42, 0.445, 0.026, j === 0 ? M.plant : M.amber, 8);
  }
}
function makeRoomSign(parent, room, accent) {
  const c = document.createElement("canvas");
  c.width = 640; c.height = 130;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#253a3b";
  ctx.beginPath(); ctx.roundRect(4, 4, 632, 122, 15); ctx.fill();
  ctx.strokeStyle = accent; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.roundRect(4, 4, 632, 122, 15); ctx.stroke();
  ctx.fillStyle = accent; ctx.font = "700 27px Arial"; ctx.fillText(room.name.toUpperCase(), 25, 53);
  ctx.fillStyle = "#dfe8df"; ctx.font = "500 18px Arial"; ctx.fillText(room.subtitle, 25, 88);
  const texture = new THREE.CanvasTexture(c);
  texture.colorSpace = THREE.SRGBColorSpace;
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(2.65, 0.54), new THREE.MeshBasicMaterial({ map: texture, transparent: true, toneMapped: false }));
  plane.position.set(0, 2.55, room.depth / 2 - 0.4);
  parent.add(plane);
  roomLabels.push(plane);
}

const rooms = [
  { id:"idea", office:1, x:-13.35, z:-5.55, width:7.05, depth:10.85, name:"Idea Lab", subtitle:"Research · Brainstorm", category:"CREATIVE STRATEGY", description:"Nơi nghiên cứu xu hướng, phân tích chủ đề, phát triển concept và lập creative brief trước khi sản xuất nội dung.", team:"Creative Strategy", output:"Ý tưởng và kế hoạch nội dung", task:"Research · Concept · Creative brief", symbol:"✦", accent:"#c18b50", type:"idea" },
  { id:"content", office:1, x:-6.15, z:-5.55, width:7.05, depth:10.85, name:"Content Room", subtitle:"Writing · Scriptwriting", category:"CONTENT DEVELOPMENT", description:"Không gian viết bài, xây dựng kịch bản, tiêu đề, lời thoại và biên tập nội dung cho các kênh.", team:"Content Team", output:"Bài viết và kịch bản hoàn chỉnh", task:"Writing · Script · Editing", symbol:"✎", accent:"#c18b50", type:"content" },
  { id:"video", office:1, x:-13.35, z:5.55, width:7.05, depth:10.85, name:"Video Studio", subtitle:"AI Video · Production", category:"MEDIA PRODUCTION", description:"Studio ghi hình và sản xuất video, có khu phông nền, camera, đèn, bàn dựng và màn hình kiểm duyệt.", team:"Media Production", output:"Video hoàn chỉnh và bản dựng", task:"AI generation · Filming · Editing", symbol:"▶", accent:"#c18b50", type:"video" },
  { id:"publish", office:1, x:-6.15, z:5.55, width:7.05, depth:10.85, name:"Publishing Hub", subtitle:"Scheduling · Distribution", category:"CONTENT DISTRIBUTION", description:"Quản lý lịch xuất bản, chuẩn bị nội dung đa nền tảng, kiểm tra phiên bản và theo dõi trạng thái đăng bài.", team:"Publishing Team", output:"Nội dung được lên lịch và phát hành", task:"Content calendar · Scheduling · Publish", symbol:"↗", accent:"#c18b50", type:"publish" },
  { id:"website", office:2, x:6.15, z:-7.45, width:7.05, depth:7.25, name:"Website Control", subtitle:"Website · Administration", category:"WEBSITE OPERATIONS", description:"Quản trị trang web, cập nhật nội dung, quản lý người dùng, kiểm tra lỗi giao diện và tình trạng hệ thống.", team:"Website Administration", output:"Website được cập nhật và giám sát", task:"CMS · Updates · Website QA", symbol:"⌘", accent:"#719bb5", type:"website" },
  { id:"email", office:2, x:13.35, z:-7.45, width:7.05, depth:7.25, name:"Email Center", subtitle:"Inbox · Correspondence", category:"EMAIL OPERATIONS", description:"Tiếp nhận và phân loại email, xác định mức độ ưu tiên, soạn bản nháp phản hồi và theo dõi thư cần xử lý.", team:"Email Operations", output:"Hộp thư được phân loại và xử lý", task:"Inbox · Triage · Draft reply", symbol:"✉", accent:"#719bb5", type:"email" },
  { id:"social", office:2, x:6.15, z:0, width:7.05, depth:7.25, name:"Social Desk", subtitle:"Facebook · TikTok", category:"SOCIAL CUSTOMER INBOX", description:"Theo dõi tin nhắn, bình luận và tương tác Facebook, TikTok; phân loại hội thoại và chuẩn bị phản hồi.", team:"Social Support", output:"Tin nhắn và bình luận được xử lý", task:"Facebook · TikTok · Comments", symbol:"◎", accent:"#719bb5", type:"social" },
  { id:"zalo", office:2, x:13.35, z:0, width:7.05, depth:7.25, name:"Zalo Center", subtitle:"Zalo · Messaging", category:"ZALO CUSTOMER INBOX", description:"Tiếp nhận tin nhắn Zalo, theo dõi hội thoại, phân nhóm yêu cầu và chuyển tiếp vấn đề đến đúng bộ phận.", team:"Zalo Support", output:"Yêu cầu từ Zalo được tiếp nhận", task:"Zalo inbox · Routing · Follow-up", symbol:"Z", accent:"#719bb5", type:"zalo" },
  { id:"care", office:2, x:6.15, z:7.45, width:7.05, depth:7.25, name:"Customer Relations", subtitle:"CRM · Customer Care", category:"CUSTOMER RELATIONS", description:"Quản lý hồ sơ khách hàng, lịch sử trao đổi, yêu cầu hỗ trợ, khiếu nại và trạng thái giải quyết.", team:"Customer Relations", output:"Yêu cầu khách hàng được theo dõi", task:"CRM · Support · Case handling", symbol:"♡", accent:"#719bb5", type:"care" },
  { id:"monitor", office:2, x:13.35, z:7.45, width:7.05, depth:7.25, name:"Monitoring Room", subtitle:"Quality · Reports", category:"OPERATIONS MONITORING", description:"Tổng hợp hoạt động từ website và các kênh giao tiếp, phát hiện việc tồn đọng và lập báo cáo vận hành.", team:"Operations Monitoring", output:"Báo cáo và cảnh báo vận hành", task:"Monitoring · Alerts · Reports", symbol:"▥", accent:"#719bb5", type:"monitor" }
];

function addPartitionSegmentX(xStart, xEnd, z) {
  const length = xEnd - xStart;
  if (length <= 0.15) return;
  const center = (xStart + xEnd) / 2;
  addBox(building, center, 0.68, z, length, 1.25, 0.14, M.wallWarm);
  addBox(building, center, 1.93, z, length, 1.18, 0.065, M.softGlass);
  addBox(building, center, 2.55, z, length, 0.08, 0.12, M.frame);
}
function addPartitionX(minX, maxX, z, openings = []) {
  const sorted = [...openings].sort((a, b) => a - b);
  let cursor = minX;
  for (const center of sorted) {
    const gap = 1.38;
    const leftDoor = center - gap / 2;
    const rightDoor = center + gap / 2;
    addPartitionSegmentX(cursor, leftDoor, z);
    addBox(building, leftDoor, 1.43, z, 0.07, 2.85, 0.1, M.frame);
    addBox(building, rightDoor, 1.43, z, 0.07, 2.85, 0.1, M.frame);
    addBox(building, center, 2.86, z, gap, 0.08, 0.12, M.frame);
    cursor = rightDoor;
  }
  addPartitionSegmentX(cursor, maxX, z);
}
function addPartitionSegmentZ(x, zStart, zEnd) {
  const length = zEnd - zStart;
  if (length <= 0.15) return;
  const center = (zStart + zEnd) / 2;
  addBox(building, x, 0.68, center, 0.14, 1.25, length, M.wallWarm);
  addBox(building, x, 1.93, center, 0.065, 1.18, length, M.softGlass);
  addBox(building, x, 2.55, center, 0.12, 0.08, length, M.frame);
}
function addPartitionZ(x, minZ, maxZ, openings = []) {
  const sorted = [...openings].sort((a, b) => a - b);
  let cursor = minZ;
  for (const center of sorted) {
    const gap = 1.35;
    const nearDoor = center - gap / 2;
    const farDoor = center + gap / 2;
    addPartitionSegmentZ(x, cursor, nearDoor);
    addBox(building, x, 1.42, nearDoor, 0.1, 2.82, 0.07, M.frame);
    addBox(building, x, 1.42, farDoor, 0.1, 2.82, 0.07, M.frame);
    addBox(building, x, 2.86, center, 0.12, 0.08, gap, M.frame);
    cursor = farDoor;
  }
  addPartitionSegmentZ(x, cursor, maxZ);
}
function makeExteriorWallZ(z, xMin, xMax) {
  addBox(building, (xMin + xMax) / 2, 0.46, z, xMax - xMin, 0.82, 0.24, M.wallWarm);
  addBox(building, (xMin + xMax) / 2, 1.92, z, xMax - xMin, 2.05, 0.12, M.clearGlass);
  addBox(building, (xMin + xMax) / 2, 3.02, z, xMax - xMin + 0.5, 0.15, 0.25, M.frame);
  for (let x = xMin; x <= xMax + 0.01; x += 2.4) addBox(building, x, 1.88, z, 0.08, 2.15, 0.25, M.frame);
}
function makeExteriorWallX(x, zMin, zMax) {
  addBox(building, x, 0.44, (zMin + zMax) / 2, 0.24, 0.82, zMax - zMin, M.wallWarm);
  addBox(building, x, 1.9, (zMin + zMax) / 2, 0.12, 2.02, zMax - zMin, M.clearGlass);
  addBox(building, x, 3.0, (zMin + zMax) / 2, 0.25, 0.14, zMax - zMin + 0.3, M.frame);
  for (let z = zMin; z <= zMax + 0.01; z += 2.3) addBox(building, x, 1.85, z, 0.25, 2.1, 0.08, M.frame);
}
function makeStructuralColumn(x, z) {
  addBox(building, x, 1.52, z, 0.32, 3.04, 0.32, M.frame);
  addBox(building, x, 3.08, z, 0.48, 0.12, 0.48, M.woodLight);
}
function makeWingSign(x, z, title, subtitle, color) {
  const c = document.createElement("canvas");
  c.width = 720; c.height = 150;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#263b3d"; ctx.fillRect(0, 0, 720, 150);
  ctx.strokeStyle = color; ctx.lineWidth = 5; ctx.strokeRect(4, 4, 712, 142);
  ctx.fillStyle = color; ctx.font = "800 32px Arial"; ctx.textAlign = "center"; ctx.fillText(title, 360, 61);
  ctx.fillStyle = "#e3e9df"; ctx.font = "500 19px Arial"; ctx.fillText(subtitle, 360, 101);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 0.88), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
  panel.position.set(x, 3.36, z);
  building.add(panel);
}
function makeFacade() {
  // Back and side glazing creates a single building shell; the front remains open as an architectural cutaway.
  makeExteriorWallZ(-11.25, -17.3, -2.5);
  makeExteriorWallZ(-11.25, 2.5, 17.3);
  makeExteriorWallX(-17.3, -11.25, 11.25);
  makeExteriorWallX(17.3, -11.25, 11.25);
  for (const x of [-17.3, -9.7, -2.5, 0, 2.5, 9.7, 17.3]) makeStructuralColumn(x, 11.15);
  for (const x of [-17.3, -9.7, -2.5, 0, 2.5, 9.7, 17.3]) makeStructuralColumn(x, -11.25);
  // Roof edge beams make the cutaway read as a real one-storey building.
  addBox(building, 0, 3.17, -11.25, 35.1, 0.18, 0.3, M.frame);
  addBox(building, -17.3, 3.17, 0, 0.3, 0.18, 22.7, M.frame);
  addBox(building, 17.3, 3.17, 0, 0.3, 0.18, 22.7, M.frame);
  makeWingSign(-9.7, -11.05, "01  CREATIVE STUDIO", "IDEA · CONTENT · VIDEO · PUBLISHING", "#d0a06b");
  makeWingSign(9.7, -11.05, "02  OPERATIONS CENTER", "WEBSITE · EMAIL · SOCIAL · CUSTOMER CARE", "#89b5ce");
  // Front entrance canopy and slim glass door frame.
  addBox(building, 0, 3.22, 11.45, 5.7, 0.18, 0.55, M.frame);
  addBox(building, -2.45, 1.58, 11.33, 0.12, 3.12, 0.12, M.frame);
  addBox(building, 2.45, 1.58, 11.33, 0.12, 3.12, 0.12, M.frame);
  addBox(building, 0, 2.92, 11.33, 4.95, 0.12, 0.12, M.frame);
  addBox(building, -1.03, 1.48, 11.3, 0.055, 2.78, 0.06, M.metal);
  addBox(building, 1.03, 1.48, 11.3, 0.055, 2.78, 0.06, M.metal);
}
function makeRoomFloor(room) {
  const group = new THREE.Group();
  group.position.set(room.x, 0, room.z);
  group.name = room.id;
  building.add(group);
  const baseMat = room.office === 1 ? M.floorWarm : M.floorCool;
  const floor = addBox(group, 0, 0.08, 0, room.width, 0.16, room.depth, baseMat);
  floor.userData.room = room;
  roomFloors.push(floor);
  const outline = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(room.width - 0.14, 0.018, room.depth - 0.14)),
    new THREE.LineBasicMaterial({ color: room.office === 1 ? "#c08b50" : "#739bb5", transparent: true, opacity: 0.9 })
  );
  outline.position.y = 0.17;
  outline.visible = false;
  group.add(outline);
  roomOutlines.push({ id: room.id, mesh: outline });
  makeRoomSign(group, room, room.office === 1 ? "#d2a16d" : "#8db6ce");
  roomGroups.set(room.id, group);
  return group;
}
function addFloorDetails(group, room) {
  // Floor inlays visually mark room boundaries without raising separate block-like tiles.
  const c = room.office === 1 ? M.amber : M.blue;
  addBox(group, -room.width / 2 + 0.13, 0.19, 0, 0.045, 0.018, room.depth - 0.24, c, { castShadow: false });
  addBox(group, room.width / 2 - 0.13, 0.19, 0, 0.045, 0.018, room.depth - 0.24, c, { castShadow: false });
}
function furnishIdea(g) {
  makeMeetingTable(g, 0, 0.15, 6, 1.05);
  makeWhiteboard(g, 0, -4.9, 2.6, "IDEA BOARD");
  makeShelf(g, -2.55, -3.55);
  makePlant(g, 2.7, 3.8, 0.8);
  makePerson(g, -1.25, 0.8, "#b68b61", Math.PI * 0.8);
  makePerson(g, 1.35, -0.3, "#708f86", Math.PI * 1.1);
}
function furnishContent(g) {
  makeDesk(g, -1.45, -1.6, { accent:"#c58e53", screenTitle:"SCRIPT DESK", kind:"inbox" });
  makeDesk(g, 1.35, -1.6, { accent:"#c58e53", screenTitle:"CONTENT PLAN", kind:"calendar" });
  makeWhiteboard(g, 0, -4.8, 2.65, "SCRIPT OUTLINE");
  makeShelf(g, -2.55, 3.1);
  makePlant(g, 2.6, 3.5, 0.72);
  makePerson(g, -1.45, 0.35, "#78948a");
}
function furnishVideo(g) {
  addBox(g, 0, 1.62, -4.9, 5.2, 2.65, 0.16, material("#536d68"));
  addBox(g, 0, 1.62, -4.79, 4.85, 2.4, 0.025, material("#79938a"));
  addBox(g, 0, 0.3, 0.7, 3.4, 0.08, 2.0, M.woodDark);
  makeTripodCamera(g, 0, -1.3);
  makeSoftbox(g, -2.35, -2.4, 0.1);
  makeSoftbox(g, 2.35, -2.4, -0.1);
  makePerson(g, 0, -3.35, "#8b9b91", 0);
  makeDesk(g, -2.2, 3.65, { accent:"#c58e53", screenTitle:"EDIT SUITE", kind:"monitor", dual:true });
  makeDisplay(g, 1.65, 1.7, -4.7, 1.55, 0.9, "PREVIEW MONITOR", "monitor", "#d0a06b");
  makePerson(g, 1.8, 3.75, "#788d9a");
}
function furnishPublish(g) {
  makeDesk(g, -1.5, 1.35, { accent:"#c58e53", screenTitle:"PUBLISH QUEUE", kind:"calendar", dual:true });
  makeDesk(g, 1.35, 1.35, { accent:"#c58e53", screenTitle:"CHANNEL STATUS", kind:"social" });
  makeDisplay(g, 0, 1.9, -4.85, 3.4, 1.15, "CONTENT CALENDAR", "calendar", "#d0a06b");
  makePlant(g, -2.7, -3.8, 0.68);
  makePerson(g, 1.35, 3.55, "#b28d69");
}
function furnishWebsite(g) {
  makeDesk(g, -1.55, 1.15, { accent:"#79a6c0", screenTitle:"WEBSITE ADMIN", kind:"chart", dual:true });
  makeDesk(g, 1.35, 1.15, { accent:"#79a6c0", screenTitle:"QUALITY CHECK", kind:"monitor" });
  makeServerRack(g, -2.55, -2.35);
  makeDisplay(g, 1.0, 1.98, -3.35, 2.35, 0.85, "SITE HEALTH", "chart", "#8bb9d2");
}
function furnishEmail(g) {
  makeDesk(g, -1.35, 1.35, { accent:"#82aeca", screenTitle:"INBOX TRIAGE", kind:"inbox", dual:true });
  makeDesk(g, 1.25, 1.35, { accent:"#82aeca", screenTitle:"REPLY DRAFTS", kind:"inbox" });
  makeDisplay(g, 0, 1.95, -3.25, 2.8, 0.9, "MAIL PRIORITY", "inbox", "#8bb9d2");
  makePlant(g, -2.65, -2.7, 0.58);
  makePerson(g, -1.3, -0.05, "#708c9d");
}
function furnishSocial(g) {
  makeDesk(g, -1.55, 1.15, { accent:"#82aeca", screenTitle:"FACEBOOK INBOX", kind:"social" });
  makeDesk(g, 1.35, 1.15, { accent:"#82aeca", screenTitle:"TIKTOK COMMENTS", kind:"social" });
  makeDisplay(g, 0, 1.9, -3.25, 3.0, 0.95, "SOCIAL QUEUE", "social", "#8bb9d2");
  makePerson(g, 1.25, -0.1, "#809b9a");
}
function furnishZalo(g) {
  makeDesk(g, 0, 1.05, { accent:"#82aeca", screenTitle:"ZALO CUSTOMER INBOX", kind:"inbox", dual:true });
  makeDisplay(g, 0, 1.95, -3.25, 2.7, 0.9, "ZALO CONVERSATIONS", "social", "#8bb9d2");
  makePlant(g, -2.7, 2.75, 0.6);
  makePerson(g, 0, -0.1, "#6f91a4");
}
function furnishCare(g) {
  makeDesk(g, -1.45, 1.2, { accent:"#82aeca", screenTitle:"CUSTOMER PROFILE", kind:"inbox" });
  makeDesk(g, 1.35, 1.2, { accent:"#82aeca", screenTitle:"SUPPORT CASES", kind:"inbox" });
  makeMeetingTable(g, 0, -2.0, 3, 0.72);
  makePerson(g, 1.3, -0.15, "#a28e79");
}
function furnishMonitor(g) {
  makeDesk(g, 0, 2.0, { accent:"#82aeca", screenTitle:"OPERATIONS DESK", kind:"monitor", dual:true });
  makeDisplay(g, -1.45, 2.15, -3.25, 1.45, 0.9, "INBOX STATUS", "inbox", "#8bb9d2");
  makeDisplay(g, 0.95, 2.15, -3.25, 1.45, 0.9, "CHANNEL HEALTH", "chart", "#8bb9d2");
  makePlant(g, -2.65, 2.75, 0.58);
  makePerson(g, 0.1, -0.05, "#708b9b");
}
function buildRoom(room) {
  const group = makeRoomFloor(room);
  addFloorDetails(group, room);
  const furniture = {
    idea: furnishIdea,
    content: furnishContent,
    video: furnishVideo,
    publish: furnishPublish,
    website: furnishWebsite,
    email: furnishEmail,
    social: furnishSocial,
    zalo: furnishZalo,
    care: furnishCare,
    monitor: furnishMonitor
  };
  furniture[room.type](group);
  return group;
}

function makeLobby() {
  // A central circulation spine with reception and a compact waiting lounge.
  addBox(building, 0, 0.08, 0, 4.85, 0.16, 22.0, M.floor);
  for (let z = -9.7; z <= 9.7; z += 1.4) {
    addBox(building, 0, 0.18, z, 4.2, 0.018, 0.025, M.woodLight, { castShadow: false });
  }
  addBox(building, 0, 0.68, 8.25, 3.45, 1.2, 0.85, M.woodDark);
  addBox(building, 0, 1.31, 8.25, 3.15, 0.12, 0.72, M.woodLight);
  addBox(building, 0, 0.99, 8.69, 2.85, 0.32, 0.06, M.dark);
  addBox(building, -0.95, 1.02, 8.73, 0.12, 0.045, 0.02, M.amber, { castShadow: false });
  addBox(building, 0.95, 1.02, 8.73, 0.12, 0.045, 0.02, M.blue, { castShadow: false });
  makeDesk(building, -1.3, 4.4, { width:1.3, depth:0.65, accent:"#bd8b57", screenTitle:"RECEPTION", kind:"inbox" });
  makeDesk(building, 1.25, 4.4, { width:1.3, depth:0.65, accent:"#719bb5", screenTitle:"VISITOR DESK", kind:"inbox" });
  makePlant(building, -1.78, 10.15, 0.7);
  makePlant(building, 1.78, 10.15, 0.7);
  addBox(building, 0, 2.0, -10.85, 3.4, 2.9, 0.18, M.dark);
  makeDisplay(building, 0, 2.0, -10.73, 2.7, 1.3, "AVP OFFICE CAMPUS", "monitor", "#d4ac7d");
  // A restrained waiting bench and table, not a decorative oversized lounge.
  addBox(building, 0, 0.44, -1.9, 2.4, 0.5, 0.66, M.chairLight);
  addBox(building, 0, 0.76, -2.17, 2.4, 0.34, 0.18, M.chairLight);
  addCylinder(building, 0, 0.56, -0.65, 0.45, 0.45, 0.12, M.woodLight, 24);
  addCylinder(building, 0, 0.28, -0.65, 0.09, 0.12, 0.44, M.woodDark, 12);
}
function makeExteriorLandscape() {
  // Entry plinth, three shallow steps, long planters and low-height planting.
  addBox(building, 0, -0.12, 12.2, 8.2, 0.24, 2.1, M.concrete);
  for (let i = 0; i < 3; i++) addBox(building, 0, -0.28 - i * 0.13, 13.2 + i * 0.62, 7.4, 0.12, 0.62, M.floor);
  for (const x of [-14.9, -10.8, -6.7, 6.7, 10.8, 14.9]) {
    addBox(building, x, -0.02, 12.3, 2.5, 0.3, 0.72, M.woodDark);
    makePlant(building, x, 12.2, 0.58);
  }
  for (const x of [-17.2, 17.2]) {
    addBox(building, x, 0.4, 0, 0.24, 0.8, 22.5, M.frame);
  }
}
function buildArchitecture() {
  addBox(building, 0, -0.37, 0, 35.1, 0.72, 24.1, M.concrete);
  addBox(building, -9.7, 0.015, 0, 14.8, 0.1, 22.2, M.floorWarm);
  addBox(building, 9.7, 0.015, 0, 14.8, 0.1, 22.2, M.floorCool);
  makeLobby();
  // Tile seams on the shared floor establish scale and alignment.
  for (let x = -16; x <= 16; x += 2.4) addLine(building, [x, 0.08, -11], [x, 0.08, 11], "#a9b0a5", 0.24);
  for (let z = -10; z <= 10; z += 2.4) addLine(building, [-17, 0.08, z], [17, 0.08, z], "#a9b0a5", 0.24);
  makeFacade();
  // Interior walls are glazed above desk height, with door openings aligned to each room.
  addPartitionZ(-9.75, -11.1, 11.1, [0]);
  addPartitionX(-17.15, -2.45, 0, [-9.75]);
  addPartitionZ(9.75, -11.1, 11.1, [-7.45, 0, 7.45]);
  addPartitionX(2.45, 17.15, -3.725, [9.75]);
  addPartitionX(2.45, 17.15, 3.725, [9.75]);
  addPartitionZ(-2.45, -11.1, 11.1, [-5.55, 5.55]);
  addPartitionZ(2.45, -11.1, 11.1, [-7.45, 0, 7.45]);
  rooms.forEach(buildRoom);
  makeExteriorLandscape();
}
buildArchitecture();

const ground = new THREE.Mesh(new THREE.PlaneGeometry(180, 180), material("#aebbb4", 0.96));
ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.76;
ground.receiveShadow = true;
scene.add(ground);

function renderRoomList(filter = "all") {
  const list = $("#roomList");
  const visibleRooms = rooms.filter((room) => filter === "all" || String(room.office) === filter);
  $("#roomCount").textContent = String(visibleRooms.length).padStart(2, "0");
  list.innerHTML = "";
  visibleRooms.forEach((room, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "room-link";
    button.dataset.room = room.id;
    button.dataset.office = String(room.office);
    const number = document.createElement("span");
    number.className = "room-num";
    number.textContent = String(index + 1).padStart(2, "0");
    const copy = document.createElement("span");
    copy.className = "room-copy";
    const name = document.createElement("b");
    name.textContent = room.name;
    const group = document.createElement("small");
    group.textContent = room.office === 1 ? "CREATIVE STUDIO" : "OPERATIONS CENTER";
    copy.append(name, group);
    button.append(number, copy);
    list.append(button);
  });
}
function updateSelection(room) {
  selectedRoom = room || null;
  roomOutlines.forEach((entry) => { entry.mesh.visible = !!room && entry.id === room.id; });
  document.querySelectorAll(".room-link").forEach((button) => {
    button.classList.toggle("active", !!room && button.dataset.room === room.id);
  });
}
function resetInspector() {
  $("#roomSymbol").textContent = "⌂";
  $("#roomCategory").textContent = "CAMPUS OVERVIEW";
  $("#roomTitle").textContent = "AVP Office Campus";
  $("#roomDescription").textContent = "Một tòa nhà hiện đại với hai khu vực làm việc riêng biệt, liên kết bằng sảnh trung tâm.";
  $("#roomTeam").textContent = "Creative & Operations";
  $("#roomOutput").textContent = "Nội dung và vận hành hệ thống";
  $("#roomCapabilities").innerHTML = "<span>10 khu vực chức năng</span><span>2 văn phòng chuyên trách</span>";
  updateSelection(null);
}
function animateCamera(target, distance, duration = 850) {
  const direction = camera.position.clone().sub(orbit.target).normalize();
  const destination = target.clone().add(direction.multiplyScalar(distance));
  cameraTween = {
    fromPosition: camera.position.clone(),
    toPosition: destination,
    fromTarget: orbit.target.clone(),
    toTarget: target.clone(),
    start: performance.now(),
    duration
  };
}
function setOffice(filter, moveCamera = true) {
  activeOffice = filter;
  document.querySelectorAll(".office-choice").forEach((button) => {
    button.classList.toggle("active", button.dataset.office === filter);
  });
  $("#sceneMode").innerHTML = (filter === "all" ? "CAMPUS OVERVIEW" : (filter === "1" ? "CREATIVE STUDIO" : "OPERATIONS CENTER")) + " <i></i> ISOMETRIC";
  $("#selectionLabel").textContent = filter === "all" ? "ALL AREAS" : (filter === "1" ? "CREATIVE STUDIO" : "OPERATIONS CENTER");
  renderRoomList(filter);
  updateSelection(null);
  if (moveCamera) {
    const targetX = filter === "1" ? -9.7 : (filter === "2" ? 9.7 : 0);
    animateCamera(new THREE.Vector3(targetX, 0.7, 0), filter === "all" ? 64 : 47, 900);
  }
}
function showRoom(room) {
  $("#roomSymbol").textContent = room.symbol;
  $("#roomCategory").textContent = "OFFICE 0" + room.office + "  /  " + room.category;
  $("#roomTitle").textContent = room.name;
  $("#roomDescription").textContent = room.description;
  $("#roomTeam").textContent = room.team;
  $("#roomOutput").textContent = room.output;
  $("#roomCapabilities").innerHTML = "<span>" + room.task + "</span><span>ROOM 0" + room.office + "</span>";
  if (activeOffice !== String(room.office)) {
    activeOffice = String(room.office);
    document.querySelectorAll(".office-choice").forEach((button) => button.classList.toggle("active", button.dataset.office === activeOffice));
    renderRoomList(activeOffice);
    $("#sceneMode").innerHTML = (room.office === 1 ? "CREATIVE STUDIO" : "OPERATIONS CENTER") + " <i></i> ISOMETRIC";
    $("#selectionLabel").textContent = room.office === 1 ? "CREATIVE STUDIO" : "OPERATIONS CENTER";
  }
  updateSelection(room);
  animateCamera(new THREE.Vector3(room.x, 1.0, room.z), 25.5, 780);
}
document.querySelectorAll(".office-choice").forEach((button) => {
  button.addEventListener("click", () => {
    resetInspector();
    setOffice(button.dataset.office, true);
  });
});
$("#roomList").addEventListener("click", (event) => {
  const button = event.target.closest("[data-room]");
  if (!button) return;
  const room = rooms.find((item) => item.id === button.dataset.room);
  if (room) showRoom(room);
});
$("#toggleLabels").addEventListener("click", () => {
  labelsVisible = !labelsVisible;
  roomLabels.forEach((label) => { label.visible = labelsVisible; });
  $("#toggleLabels").classList.toggle("selected", !labelsVisible);
});
$("#resetCamera").addEventListener("click", () => {
  resetInspector();
  setOffice("all", true);
});
function zoomCamera(factor) {
  const offset = camera.position.clone().sub(orbit.target);
  const distance = THREE.MathUtils.clamp(offset.length() * factor, orbit.minDistance, orbit.maxDistance);
  offset.setLength(distance);
  camera.position.copy(orbit.target.clone().add(offset));
}
$("#zoomIn").addEventListener("click", () => zoomCamera(0.86));
$("#zoomOut").addEventListener("click", () => zoomCamera(1.16));
$("#retryButton").addEventListener("click", () => window.location.reload());

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let pointerDown = null;
canvas.addEventListener("pointerdown", (event) => {
  pointerDown = { x: event.clientX, y: event.clientY };
});
canvas.addEventListener("pointerup", (event) => {
  if (!pointerDown || Math.hypot(event.clientX - pointerDown.x, event.clientY - pointerDown.y) > 8) {
    pointerDown = null;
    return;
  }
  pointerDown = null;
  const rect = canvas.getBoundingClientRect();
  pointer.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1);
  raycaster.setFromCamera(pointer, camera);
  const hit = raycaster.intersectObjects(roomFloors, false)[0];
  if (hit && hit.object.userData.room) showRoom(hit.object.userData.room);
});
canvas.addEventListener("pointermove", (event) => {
  const rect = canvas.getBoundingClientRect();
  pointer.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1);
  raycaster.setFromCamera(pointer, camera);
  canvas.style.cursor = raycaster.intersectObjects(roomFloors, false).length ? "pointer" : "grab";
});
canvas.addEventListener("webglcontextlost", (event) => {
  event.preventDefault();
  showFatalError("WebGL context lost");
});
$("#scenePanel").addEventListener("contextmenu", (event) => event.preventDefault());

function resizeRenderer() {
  const width = scenePanel.clientWidth;
  const height = scenePanel.clientHeight;
  if (!width || !height) return;
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height, false);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 900 ? 1.15 : 1.5));
}
new ResizeObserver(resizeRenderer).observe(scenePanel);
resizeRenderer();

function preventBrowserZoom(event) {
  const modifier = event.ctrlKey || event.metaKey;
  if (modifier && (["+", "=", "-", "_", "0"].includes(event.key) || ["NumpadAdd", "NumpadSubtract", "Numpad0"].includes(event.code))) {
    event.preventDefault();
    event.stopPropagation();
  }
}
window.addEventListener("keydown", preventBrowserZoom, true);
window.addEventListener("wheel", (event) => {
  if (event.ctrlKey || event.metaKey) event.preventDefault();
}, { capture: true, passive: false });
["gesturestart", "gesturechange", "gestureend"].forEach((type) => {
  window.addEventListener(type, (event) => event.preventDefault(), { passive: false });
});
document.addEventListener("touchmove", (event) => {
  if (event.touches && event.touches.length > 1 && !canvas.contains(event.target)) event.preventDefault();
}, { passive: false });

renderRoomList("all");
let renderCount = 0;
function animate(now) {
  requestAnimationFrame(animate);
  if (cameraTween) {
    const t = Math.min(1, (now - cameraTween.start) / cameraTween.duration);
    const eased = t * t * (3 - 2 * t);
    camera.position.lerpVectors(cameraTween.fromPosition, cameraTween.toPosition, eased);
    orbit.target.lerpVectors(cameraTween.fromTarget, cameraTween.toTarget, eased);
    if (t >= 1) cameraTween = null;
  }
  orbit.update();
  renderer.render(scene, camera);
  if (!firstFrameRendered) {
    firstFrameRendered = true;
    loadingScreen.classList.add("done");
  }
  renderCount++;
}
requestAnimationFrame(animate);
