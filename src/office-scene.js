export function buildOffice(THREE) {
  const root = new THREE.Group();
  root.name = "AVP_OFFICE_ARCHITECTURE_NEW";

  const MAT = {
    foundation: new THREE.MeshStandardMaterial({ color: 0x202a31, roughness: .82, metalness: .34 }),
    stone: new THREE.MeshStandardMaterial({ color: 0x89908d, roughness: .8, metalness: .08 }),
    floorWarm: new THREE.MeshStandardMaterial({ color: 0xb5a68f, roughness: .82 }),
    floorCool: new THREE.MeshStandardMaterial({ color: 0x9fa8a3, roughness: .8 }),
    floorLobby: new THREE.MeshStandardMaterial({ color: 0xc3b9a7, roughness: .77 }),
    grout: new THREE.MeshStandardMaterial({ color: 0x756f65, roughness: .94 }),
    graphite: new THREE.MeshStandardMaterial({ color: 0x202d34, roughness: .44, metalness: .66 }),
    frame: new THREE.MeshStandardMaterial({ color: 0x34434a, roughness: .36, metalness: .72 }),
    frameLight: new THREE.MeshStandardMaterial({ color: 0x879394, roughness: .3, metalness: .78 }),
    brass: new THREE.MeshStandardMaterial({ color: 0xb88950, roughness: .3, metalness: .78 }),
    walnut: new THREE.MeshStandardMaterial({ color: 0x4a3022, roughness: .72 }),
    walnutLight: new THREE.MeshStandardMaterial({ color: 0x8e6340, roughness: .64 }),
    walnutDark: new THREE.MeshStandardMaterial({ color: 0x2d211b, roughness: .72 }),
    woodDesk: new THREE.MeshStandardMaterial({ color: 0xc8aa80, roughness: .68 }),
    woodEdge: new THREE.MeshStandardMaterial({ color: 0x78583b, roughness: .72 }),
    wall: new THREE.MeshStandardMaterial({ color: 0xc9c3b6, roughness: .88 }),
    wallDark: new THREE.MeshStandardMaterial({ color: 0x313b3d, roughness: .72 }),
    glass: new THREE.MeshStandardMaterial({ color: 0x95b5bf, roughness: .22, metalness: .08, transparent: true, opacity: .18, side: THREE.DoubleSide, depthWrite: false }),
    glassBlue: new THREE.MeshStandardMaterial({ color: 0x688c9a, roughness: .2, metalness: .12, transparent: true, opacity: .12, side: THREE.DoubleSide, depthWrite: false }),
    black: new THREE.MeshStandardMaterial({ color: 0x151c22, roughness: .42, metalness: .32 }),
    chair: new THREE.MeshStandardMaterial({ color: 0x252c31, roughness: .72 }),
    chairLeather: new THREE.MeshStandardMaterial({ color: 0x353e42, roughness: .82 }),
    ivory: new THREE.MeshStandardMaterial({ color: 0xe6dfd0, roughness: .78 }),
    paper: new THREE.MeshStandardMaterial({ color: 0xddd5c3, roughness: .9 }),
    greenScreen: new THREE.MeshStandardMaterial({ color: 0x4c8653, roughness: .9 }),
    pot: new THREE.MeshStandardMaterial({ color: 0xaaa89c, roughness: .78 }),
    soil: new THREE.MeshStandardMaterial({ color: 0x37352b, roughness: .96 }),
    chairTaupe: new THREE.MeshStandardMaterial({ color: 0xb5a58e, roughness: .84 }),
    blue: new THREE.MeshStandardMaterial({ color: 0x79a9c7, roughness: .4, metalness: .2 }),
    leaf: new THREE.MeshStandardMaterial({ color: 0x617d4d, roughness: .94 }),
    leafLight: new THREE.MeshStandardMaterial({ color: 0x8ba65c, roughness: .92 }),
    leafDark: new THREE.MeshStandardMaterial({ color: 0x354c39, roughness: .95 }),
    led: new THREE.MeshStandardMaterial({ color: 0xffdca0, emissive: 0xffa947, emissiveIntensity: 1.65, roughness: .3 }),
    ledSoft: new THREE.MeshStandardMaterial({ color: 0xffe0ae, emissive: 0xffc36e, emissiveIntensity: .9, roughness: .34 }),
    rubber: new THREE.MeshStandardMaterial({ color: 0x101619, roughness: .9 }),
    screenBezel: new THREE.MeshStandardMaterial({ color: 0x0d151c, roughness: .32, metalness: .35 })
  };

  const boxCache = new Map();
  const cylinderCache = new Map();
  const roundedSlabCache = new Map();
  const verticalPanelCache = new Map();
  const unitSphere = new THREE.SphereGeometry(1, 12, 10);
  const unitCylinder = new THREE.CylinderGeometry(1, 1, 1, 16);
  const screenTextures = new Map();
  const roomPickTargets = [];
  const roomMeshes = [];
  const roomBounds = [];
  const roomDefs = [
    { id:"idea", x:-11.35, z:-7.25, office:1, title:"Ý TƯỞNG", subtitle:"CREATIVE PLANNING", accent:"#e5bd83", kind:"idea" },
    { id:"content", x:-11.35, z:0, office:1, title:"NỘI DUNG", subtitle:"CONTENT & PUBLISHING", accent:"#e5bd83", kind:"content" },
    { id:"video", x:-11.35, z:7.25, office:1, title:"SẢN XUẤT VIDEO", subtitle:"VIDEO STUDIO", accent:"#e5bd83", kind:"video" },
    { id:"website", x:11.35, z:-7.25, office:2, title:"QUẢN TRỊ WEBSITE", subtitle:"WEBSITE ADMINISTRATION", accent:"#a9c9dc", kind:"website" },
    { id:"channels", x:11.35, z:0, office:2, title:"KÊNH LIÊN HỆ", subtitle:"GMAIL · ZALO · FACEBOOK · TIKTOK", accent:"#a9c9dc", kind:"channels" },
    { id:"care", x:11.35, z:7.25, office:2, title:"CHĂM SÓC KHÁCH HÀNG", subtitle:"CUSTOMER RELATIONS", accent:"#a9c9dc", kind:"care" }
  ];

  function addBox(parent, x, y, z, w, h, d, mat, options = {}) {
    const key = [w,h,d].map(v => Number(v).toFixed(4)).join("|");
    let geometry = boxCache.get(key);
    if (!geometry) {
      geometry = new THREE.BoxGeometry(w, h, d);
      boxCache.set(key, geometry);
    }
    const mesh = new THREE.Mesh(geometry, mat);
    mesh.position.set(x, y, z);
    if (options.rotationY) mesh.rotation.y = options.rotationY;
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    mesh.userData = options.userData || {};
    parent.add(mesh);
    return mesh;
  }

  function addCylinder(parent, x, y, z, rt, rb, height, mat, segments = 16) {
    const key = [rt,rb,height,segments].join("|");
    let geometry = cylinderCache.get(key);
    if(!geometry){
      geometry = new THREE.CylinderGeometry(rt, rb, height, segments);
      cylinderCache.set(key,geometry);
    }
    const mesh = new THREE.Mesh(geometry, mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    parent.add(mesh);
    return mesh;
  }

  function addSphere(parent, x, y, z, sx, sy, sz, mat, geometry = unitSphere) {
    const mesh = new THREE.Mesh(geometry, mat);
    mesh.position.set(x, y, z);
    mesh.scale.set(sx, sy, sz);
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    parent.add(mesh);
    return mesh;
  }

  function addRoundedSlab(parent, x, y, z, width, depth, thickness, radius, mat) {
    const key=[width,depth,thickness,radius].map(v=>Number(v).toFixed(3)).join("|");
    let geometry=roundedSlabCache.get(key);
    if(!geometry){
      const w = width / 2, d = depth / 2, r = Math.min(radius, width / 3, depth / 3);
      const shape = new THREE.Shape();
      shape.moveTo(-w + r, -d);
      shape.lineTo(w - r, -d);
      shape.quadraticCurveTo(w, -d, w, -d + r);
      shape.lineTo(w, d - r);
      shape.quadraticCurveTo(w, d, w - r, d);
      shape.lineTo(-w + r, d);
      shape.quadraticCurveTo(-w, d, -w, d - r);
      shape.lineTo(-w, -d + r);
      shape.quadraticCurveTo(-w, -d, -w + r, -d);
      geometry = new THREE.ExtrudeGeometry(shape, { depth:thickness, bevelEnabled:true, bevelSegments:2, bevelSize:.025, bevelThickness:.018, curveSegments:4 });
      geometry.rotateX(-Math.PI / 2);
      roundedSlabCache.set(key,geometry);
    }
    const mesh = new THREE.Mesh(geometry, mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    parent.add(mesh);
    return mesh;
  }


  function addVerticalRoundedPanel(parent,x,y,z,width,height,thickness,radius,mat) {
    const key=[width,height,thickness,radius].map(v=>Number(v).toFixed(3)).join("|");
    let geometry=verticalPanelCache.get(key);
    if(!geometry){
      const w=width/2,h=height/2,r=Math.min(radius,width/3,height/3);
      const shape=new THREE.Shape();
      shape.moveTo(-w+r,-h);
      shape.lineTo(w-r,-h);
      shape.quadraticCurveTo(w,-h,w,-h+r);
      shape.lineTo(w,h-r);
      shape.quadraticCurveTo(w,h,w-r,h);
      shape.lineTo(-w+r,h);
      shape.quadraticCurveTo(-w,h,-w,h-r);
      shape.lineTo(-w,-h+r);
      shape.quadraticCurveTo(-w,-h,-w+r,-h);
      geometry=new THREE.ExtrudeGeometry(shape,{depth:thickness,bevelEnabled:true,bevelSegments:2,bevelSize:.018,bevelThickness:.012,curveSegments:4});
      verticalPanelCache.set(key,geometry);
    }
    const mesh=new THREE.Mesh(geometry,mat);
    mesh.position.set(x,y,z-thickness/2);
    mesh.castShadow=false;
    mesh.receiveShadow=false;
    parent.add(mesh);
    return mesh;
  }

  function addPolygonSlab(points, y, thickness, mat, bevel = .05) {
    const shape = new THREE.Shape();
    shape.moveTo(points[0][0], -points[0][1]);
    for (let i = 1; i < points.length; i++) shape.lineTo(points[i][0], -points[i][1]);
    shape.closePath();
    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth:thickness, steps:1, curveSegments:1, bevelEnabled:bevel > 0,
      bevelSegments:2, bevelThickness:bevel, bevelSize:bevel
    });
    geometry.rotateX(-Math.PI / 2);
    geometry.computeVertexNormals();
    const mesh = new THREE.Mesh(geometry, mat);
    mesh.position.y = y;
    mesh.castShadow = false;
    mesh.receiveShadow = true;
    root.add(mesh);
    return mesh;
  }

  function addBeam(parent, a, b, thickness, depth, mat) {
    const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z;
    const length = Math.sqrt(dx*dx + dy*dy + dz*dz);
    const mesh = addBox(parent, (a.x+b.x)/2, (a.y+b.y)/2, (a.z+b.z)/2, thickness, length, depth, mat);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0), new THREE.Vector3(dx,dy,dz).normalize());
    return mesh;
  }

  function emissiveStrip(parent, x, y, z, w, h, d, mat = MAT.led) {
    return addBox(parent, x, y, z, w, h, d, mat);
  }

  function makeCanvasTexture(draw, width = 1024, height = 320) {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    draw(ctx, width, height);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    return texture;
  }

  function signTexture(title, subtitle, accent, kind = "room") {
    return makeCanvasTexture((ctx, w, h) => {
      ctx.clearRect(0,0,w,h);
      ctx.fillStyle = "#141e27";
      ctx.beginPath();
      ctx.roundRect(8,8,w-16,h-16,24);
      ctx.fill();
      ctx.strokeStyle = accent;
      ctx.lineWidth = 7;
      ctx.stroke();
      ctx.strokeStyle = "rgba(255,255,255,.16)";
      ctx.lineWidth = 2;
      ctx.strokeRect(24,24,w-48,h-48);
      ctx.fillStyle = accent;
      ctx.font = "bold 48px Arial";
      ctx.textAlign = "left";
      ctx.fillText(kind === "office" ? "◆" : kind === "idea" ? "✧" : kind === "video" ? "▣" : kind === "website" ? "▤" : "◈", 48, 178);
      ctx.fillStyle = "#f4f0e8";
      ctx.font = "bold " + (title.length > 19 ? 48 : 60) + "px Arial";
      ctx.fillText(title, 150, 145, w-190);
      ctx.fillStyle = "#c7c7c0";
      ctx.font = "32px Arial";
      ctx.fillText(subtitle, 152, 205, w-195);
    }, 1024, 256);
  }

  function brandTexture() {
    return makeCanvasTexture((ctx,w,h) => {
      ctx.clearRect(0,0,w,h);
      ctx.fillStyle = "#281d18";
      ctx.fillRect(0,0,w,h);
      const g = ctx.createLinearGradient(0,0,w,h);
      g.addColorStop(0,"#f6d99f");
      g.addColorStop(.5,"#d4a65e");
      g.addColorStop(1,"#a9783e");
      ctx.strokeStyle = g;
      ctx.lineWidth = 26;
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(90,350); ctx.lineTo(205,92); ctx.lineTo(272,92); ctx.lineTo(410,350);
      ctx.lineTo(325,350); ctx.lineTo(238,180); ctx.lineTo(165,350);
      ctx.stroke();
      ctx.fillStyle = g;
      ctx.font = "bold 56px Arial";
      ctx.textAlign = "left";
      ctx.fillText("AVP OFFICE PRO", 475, 205);
      ctx.fillStyle = "#d7c8ac";
      ctx.font = "26px Arial";
      ctx.fillText("AI WORKSPACE", 480, 255);
      ctx.strokeStyle = "rgba(232,192,126,.45)";
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(470,285); ctx.lineTo(930,285); ctx.stroke();
    }, 1024, 420);
  }

  function monitorTexture(kind, accent) {
    const cacheKey = kind + "|" + accent;
    if (screenTextures.has(cacheKey)) return screenTextures.get(cacheKey);
    const tex = makeCanvasTexture((ctx,w,h) => {
      ctx.fillStyle = "#0a1722"; ctx.fillRect(0,0,w,h);
      ctx.fillStyle = "#173146"; ctx.fillRect(0,0,w,48);
      ctx.fillStyle = accent; ctx.fillRect(16,16,16,16);
      ctx.fillStyle = "#d9e5ea"; ctx.font = "bold 18px Arial"; ctx.fillText(kind.toUpperCase(),48,31);
      ctx.fillStyle = "#8ea5b3"; ctx.font = "12px Arial"; ctx.fillText("AVP WORKSPACE",w-145,30);
      ctx.fillStyle = "#183044"; ctx.fillRect(16,64,155,h-80);
      for(let i=0;i<5;i++){
        ctx.fillStyle = i===1 ? accent : "#41627a";
        ctx.fillRect(28,82+i*39,112,8);
      }
      ctx.fillStyle = "#102538"; ctx.fillRect(186,64,w-202,h-80);
      ctx.strokeStyle = accent; ctx.lineWidth = 3;
      ctx.beginPath();
      const vals = [.72,.44,.64,.35,.55,.2,.43,.13,.34];
      for(let i=0;i<vals.length;i++){
        const px=208+i*(w-250)/(vals.length-1), py= h-34-vals[i]*(h-128);
        if(i===0)ctx.moveTo(px,py); else ctx.lineTo(px,py);
      }
      ctx.stroke();
      ctx.fillStyle = "#d2e1e7";
      ctx.font = "bold 14px Arial";
      ctx.fillText(kind==="editor"?"SCRIPT / TIMELINE":kind==="inbox"?"INBOX / RESPONSE":"LIVE OPERATIONS",205,88);
      ctx.fillStyle = "rgba(255,255,255,.1)";
      for(let i=0;i<5;i++)ctx.fillRect(205,108+i*32,w-245,1);
    }, 768, 432);
    screenTextures.set(cacheKey, tex);
    return tex;
  }

  function makeScreen(parent, x, y, z, kind, accent = "#77aeca", width = 1.45, height = .86) {
    addVerticalRoundedPanel(parent,x,y,z,width+.12,height+.12,.09,.06,MAT.screenBezel);
    const face = new THREE.Mesh(
      new THREE.PlaneGeometry(width,height),
      new THREE.MeshBasicMaterial({ map:monitorTexture(kind,accent), toneMapped:false })
    );
    face.position.set(x,y+.006,z+.052);
    parent.add(face);
    return face;
  }

  function makeMonitor(parent, x, deskY, z, kind, accent, width = 1.25) {
    const h = width * .58;
    addBox(parent,x,deskY+.09,z-.03,.055,.18,.07,MAT.frame);
    addRoundedSlab(parent,x,deskY+.19,z-.025,.34,.23,.035,.035,MAT.black);
    addBox(parent,x,deskY+.2,z-.13,.48,.035,.16,MAT.black);
    addVerticalRoundedPanel(parent,x,deskY+.73,z,width,h,.09,.07,MAT.screenBezel);
    const face = new THREE.Mesh(
      new THREE.PlaneGeometry(width-.08,h-.08),
      new THREE.MeshBasicMaterial({map:monitorTexture(kind,accent),toneMapped:false})
    );
    face.position.set(x,deskY+.73,z+.051);
    parent.add(face);
    return face;
  }

  function makeKeyboard(parent,x,y,z) {
    addRoundedSlab(parent,x,y,z,.72,.27,.035,.055,MAT.black);
    for(let row=0;row<4;row++){
      for(let col=0;col<13;col++){
        addBox(parent,x-.31+col*.052,y+.024,z-.09+row*.055,.034,.012,.034,MAT.frameLight);
      }
    }
    addRoundedSlab(parent,x+.58,y+.025,z+.02,.17,.22,.025,.06,MAT.black);
    addSphere(parent,x+.58,y+.044,z+.02,.025,.02,.025,MAT.frameLight);
  }

  function makeDesk(parent, x, z, options = {}) {
    const width = options.width || 4.6;
    const depth = options.depth || 1.28;
    const y = .86;
    addRoundedSlab(parent,x,y,z,width,depth,.14,.12,MAT.woodDesk);
    addBox(parent,x,y-.09,z,width-.12,.055,.045,MAT.woodEdge);
    for(const side of [-1,1]){
      const px=x+side*(width/2-.16);
      addBox(parent,px,.43,z-depth*.34,.095,.72,.095,MAT.frame);
      addBox(parent,px,.43,z+depth*.34,.095,.72,.095,MAT.frame);
      addBox(parent,px,.12,z,.1,.08,depth-.1,MAT.frame);
    }
    addBox(parent,x-width*.31,.53,z-.12,.56,.54,.62,MAT.wallDark);
    addBox(parent,x-width*.31,.82,z-.12,.6,.035,.66,MAT.woodEdge);
    const count=options.monitors || 2;
    const gap = Math.min(1.35,width/(count+1));
    for(let i=0;i<count;i++){
      const mx=x+(i-(count-1)/2)*gap;
      makeMonitor(parent,mx, y+.04,z-.31, options.kind || "dashboard", options.accent || "#d8a86f", count===1?1.62:1.22);
    }
    makeKeyboard(parent,x-.15,y+.055,z+.3);
    addSphere(parent,x+.62,y+.1,z+.27,.07,.035,.085,MAT.black);
    if(options.pc){
      addRoundedSlab(parent,x+width*.34,.54,z-.18,.36,.5,.72,.045,MAT.black);
      addBox(parent,x+width*.34,.6,z+.19,.16,.025,.025,MAT.ledSoft);
    }
    makeOfficeChair(parent,x,z+1.25);
  }

  function makeOfficeChair(parent,x,z) {
    const y=.49;
    addCylinder(parent,x,y-.16,z,.07,.07,.32,MAT.frame,12);
    addBox(parent,x,y-.02,z,.12,.12,.12,MAT.frame);
    addRoundedSlab(parent,x,y+.02,z,.72,.68,.16,.14,MAT.chair);
    addRoundedSlab(parent,x,y+.46,z+.3,.68,.16,.82,.14,MAT.chairLeather);
    for(const side of [-1,1]){
      addBox(parent,x+side*.36,y+.19,z+.04,.07,.35,.07,MAT.frame);
      addRoundedSlab(parent,x+side*.36,y+.37,z+.04,.09,.5,.07,.045,MAT.chair);
      addBeam(parent,{x:x+side*.04,y:y-.15,z},{x:x+side*.38,y:y-.19,z:z-.28},.065,.065,MAT.frame);
      addBeam(parent,{x:x+side*.04,y:y-.15,z},{x:x+side*.38,y:y-.19,z:z+.28},.065,.065,MAT.frame);
      addCylinder(parent,x+side*.38,y-.24,z-.28,.07,.07,.07,MAT.rubber,10);
      addCylinder(parent,x+side*.38,y-.24,z+.28,.07,.07,.07,MAT.rubber,10);
    }
  }

  function makeShelf(parent,x,z,width=2.5,height=2.35) {
    addBox(parent,x,.12,z,width,.16,.48,MAT.walnutDark);
    addBox(parent,x,height+.12,z,width,.12,.5,MAT.walnutDark);
    for(const px of [-width/2+.06,width/2-.06])addBox(parent,x+px,height/2,z,.12,height,.5,MAT.walnutDark);
    for(let level=1;level<4;level++){
      const y=level*height/4;
      addBox(parent,x,y,z,width,.08,.5,MAT.walnutLight);
      const books=10;
      for(let i=0;i<books;i++){
        const bw=.12+(i%3)*.018;
        addBox(parent,x-width/2+.16+i*.22,y+.19,z-.015,bw,.25+(i%4)*.045,.34,
          [MAT.brass,MAT.ivory,MAT.wallDark,MAT.walnut,MAT.leafDark][i%5]);
      }
    }
  }

  function makeWhiteboard(parent,x,z,width=3.2,height=1.45) {
    addBox(parent,x,2.08,z,width,height,.12,MAT.frame);
    addBox(parent,x,2.08,z+.07,width-.12,height-.12,.035,MAT.ivory);
    const colors=[0x83a9b9,0xc99a5e,0x718e68,0xb97870];
    for(let i=0;i<4;i++){
      addRoundedSlab(parent,x-width*.34+i*width*.22,2.28,z+.1,.44,.29,.022,.035,
        new THREE.MeshStandardMaterial({color:colors[i],roughness:.9}));
    }
    addBox(parent,x,1.32,z+.11,width*.48,.035,.06,MAT.brass);
  }

  function makeCameraRig(parent,x,z) {
    const cameraBody=addRoundedSlab(parent,x,.95,z,.55,.35,.38,.08,MAT.black);
    addBox(parent,x,.95,z+.205,.25,.18,.03,MAT.frameLight);
    addCylinder(parent,x,.95,z+.235,.09,.09,.04,MAT.black,16);
    addCylinder(parent,x,.95,z+.265,.065,.065,.025,MAT.blue||MAT.frameLight,16);
    const head={x,y:1.0,z};
    for(const dx of [-.38,0,.38]){
      addBeam(parent,head,{x:x+dx,y:.08,z:z+.33},.055,.055,MAT.frame);
    }
    addBox(parent,x,.1,z+.33,.9,.06,.65,MAT.rubber);
    return cameraBody;
  }

  function makeSoftbox(parent,x,z,rotation=0) {
    const rig=addBox(parent,x,2.2,z,.1,2.4,.1,MAT.frame);
    addBox(parent,x,3.2,z,.1,.1,.1,MAT.frame);
    const panel=addVerticalRoundedPanel(parent,x,2.7,z-.06,.9,1.25,.1,.1,MAT.ivory);
    panel.rotation.y=rotation;
    addVerticalRoundedPanel(parent,x,2.7,z-.14,.78,1.1,.025,.08,MAT.ledSoft).rotation.y=rotation;
    addBeam(parent,{x,y:1.45,z},{x:x-.35,y:.1,z:z+.2},.05,.05,MAT.frame);
    addBeam(parent,{x,y:1.45,z},{x:x+.35,y:.1,z:z+.2},.05,.05,MAT.frame);
    return rig;
  }

  function makeServerRack(parent,x,z) {
    addRoundedSlab(parent,x,1.25,z,.92,.78,2.42,.07,MAT.black);
    for(let level=0;level<5;level++){
      const y=.38+level*.38;
      addBox(parent,x,y,z+.405,.78,.24,.025,MAT.frame);
      for(let k=0;k<4;k++)addBox(parent,x-.28+k*.18,y,z+.425,.08,.08,.018,MAT.frameLight);
      addBox(parent,x+.28,y,z+.43,.06,.08,.02,level%2?MAT.led:MAT.ledSoft);
    }
    addBox(parent,x,.12,z,.98,.1,.82,MAT.graphite);
  }

  function makeMeetingSet(parent,x,z,count=4) {
    addRoundedSlab(parent,x,.52,z,2.9,1.38,.12,.12,MAT.woodDesk);
    for(const dx of [-1.15,1.15]){
      for(const dz of [-.9,.9]){
        makeOfficeChair(parent,x+dx,z+dz*.68);
      }
    }
  }

  function makePlant(parent,x,z,scale=1,variant=0) {
    const group=new THREE.Group();
    group.position.set(x,0,z);
    group.scale.setScalar(scale);
    parent.add(group);
    const ph=variant===1?.7:.52;
    addCylinder(group,0,ph/2,0,.38,.31,ph,MAT.pot,18);
    addCylinder(group,0,ph+.02,0,.31,.31,.035,MAT.soil,18);
    addCylinder(group,0,ph+.53,0,.045,.055,1.05,MAT.walnutDark,8);
    const count=variant===1?8:9;
    const leaves=new THREE.InstancedMesh(new THREE.SphereGeometry(1,8,7),MAT.leaf,count);
    const dummy=new THREE.Object3D();
    for(let i=0;i<count;i++){
      const a=i*Math.PI*2/count;
      dummy.position.set(Math.cos(a)*.32,ph+.73+(i%3)*.1,Math.sin(a)*.32);
      dummy.rotation.set(Math.sin(a)*.3,0,Math.cos(a)*.3);
      dummy.scale.set(.2,variant===1?.48:.35,.13);
      dummy.updateMatrix();
      leaves.setMatrixAt(i,dummy.matrix);
      if(i%2===1)leaves.setColorAt(i,new THREE.Color(MAT.leafLight.color));
    }
    leaves.instanceMatrix.needsUpdate=true;
    if(leaves.instanceColor)leaves.instanceColor.needsUpdate=true;
    group.add(leaves);
  }

  function makeCentralTree(x,z) {
    addCylinder(root,x,.98,z,.22,.29,1.95,MAT.walnutDark,10);
    for(let i=0;i<6;i++){
      const a=i*2.4;
      addBeam(root,{x,y:1.25+i*.12,z},{x:x+Math.cos(a)*.72,y:2.35+i*.1,z:z+Math.sin(a)*.72},.08,.08,MAT.walnutDark);
    }
    const leaves=new THREE.InstancedMesh(new THREE.SphereGeometry(1,9,8),MAT.leaf,18);
    const dummy=new THREE.Object3D();
    for(let i=0;i<18;i++){
      const a=i*2.399;
      const ring=i%3;
      dummy.position.set(x+Math.cos(a)*(.35+ring*.22),2.45+(i%5)*.22,z+Math.sin(a)*(.35+ring*.22));
      dummy.rotation.set(0,a,0);
      const s=.52+(i%3)*.08;
      dummy.scale.set(s,s*.82,s*.92);
      dummy.updateMatrix();
      leaves.setMatrixAt(i,dummy.matrix);
      leaves.setColorAt(i,new THREE.Color(i%4===0?MAT.leafLight.color:MAT.leaf.color));
    }
    leaves.instanceMatrix.needsUpdate=true;
    if(leaves.instanceColor)leaves.instanceColor.needsUpdate=true;
    root.add(leaves);
  }

  function makePotCluster(parent,x,z) {
    makePlant(parent,x,z,.82,1);
    makePlant(parent,x+.52,z+.12,.55,0);
  }

  function makeMonitorArray(parent,x,z) {
    makeScreen(parent,x,2.25,z,"website","#8abbd3",2.1,1.18);
  }

  function addWallSign(parent,x,y,z,width,height,title,subtitle,accent,kind="room") {
    const texture=signTexture(title,subtitle,accent,kind);
    addVerticalRoundedPanel(parent,x,y,z,width,height,.12,.1,MAT.graphite);
    const face=new THREE.Mesh(
      new THREE.PlaneGeometry(width-.12,height-.12),
      new THREE.MeshBasicMaterial({map:texture,transparent:true,toneMapped:false,side:THREE.DoubleSide})
    );
    face.position.set(x,y+.006,z+.069);
    parent.add(face);
    return face;
  }

  function makeHangingRoomSign(parent,room) {
    const x=room.x, z=room.z-2.78;
    addBeam(parent,{x:x-1.2,y:3.38,z},{x:x-1.2,y:3.04,z},.035,.035,MAT.brass);
    addBeam(parent,{x:x+1.2,y:3.38,z},{x:x+1.2,y:3.04,z},.035,.035,MAT.brass);
    addWallSign(parent,x,2.92,z,4.5,.9,room.title,room.subtitle,room.accent,room.kind);
  }

  function makeOfficeHeader(parent,x,title,subtitle,accent) {
    const z=-10.63;
    addBeam(parent,{x:x-3.1,y:3.28,z},{x:x-3.1,y:4.1,z},.055,.055,MAT.brass);
    addBeam(parent,{x:x+3.1,y:3.28,z},{x:x+3.1,y:4.1,z},.055,.055,MAT.brass);
    addWallSign(parent,x,4.2,z,8.2,1.32,title,subtitle,accent,"office");
  }

  function makeMullionedFrontPanel(x1,x2,z,y0=0,y1=3.2) {
    const mid=(x1+x2)/2,w=x2-x1;
    addBox(root,mid,(y0+y1)/2,z,w,y1-y0,.065,MAT.glass);
    addBox(root,mid,y0,z,w,.12,.2,MAT.frame);
    addBox(root,mid,y1,z,w,.13,.2,MAT.frame);
    addBox(root,x1,(y0+y1)/2,z,.11,y1-y0,.19,MAT.frame);
    addBox(root,x2,(y0+y1)/2,z,.11,y1-y0,.19,MAT.frame);
    for(let x=x1+2.35;x<x2-.4;x+=2.35){
      addBox(root,x,(y0+y1)/2,z,.065,y1-y0,.16,MAT.frameLight);
    }
  }

  function makeSideGlass(x,z1,z2,side,y0=0,y1=3.25) {
    const mid=(z1+z2)/2,len=z2-z1;
    addBox(root,x,(y0+y1)/2,mid,.07,y1-y0,len,MAT.glass);
    addBox(root,x,y0,mid,.2,.12,len,MAT.frame);
    addBox(root,x,y1,mid,.2,.13,len,MAT.frame);
    for(let z=z1+2.6;z<z2-.35;z+=2.6){
      addBox(root,x,(y0+y1)/2,z,.18,y1-y0,.065,MAT.frameLight);
    }
    addBox(root,side*19.02,1.75,mid,.22,3.5,.26,MAT.graphite);
  }

  function makeDiagonalWindow(a,b) {
    const dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);
    const angle=-Math.atan2(dz,dx);
    const cx=(a.x+b.x)/2,cz=(a.z+b.z)/2;
    const pane=addBox(root,cx,1.62,cz,len,3.2,.07,MAT.glass);
    pane.rotation.y=angle;
    const sill=addBox(root,cx,.18,cz,len,.14,.18,MAT.frame);
    sill.rotation.y=angle;
    const head=addBox(root,cx,3.23,cz,len,.14,.18,MAT.frame);
    head.rotation.y=angle;
    const mullion=addBox(root,cx,1.62,cz,.07,3.2,.14,MAT.frameLight);
    mullion.rotation.y=angle;
  }

  function makeEntrance() {
    const z=11.08;
    makeMullionedFrontPanel(-18.3,-3.05,z,0,3.2);
    makeMullionedFrontPanel(3.05,18.3,z,0,3.2);
    const doorW=2.9,doorH=2.95;
    addBox(root,-doorW/4,doorH/2,z+.02,doorW/2,doorH,.085,MAT.glass);
    addBox(root,doorW/4,doorH/2,z+.02,doorW/2,doorH,.085,MAT.glass);
    for(const x of [-doorW/2,0,doorW/2])addBox(root,x,doorH/2,z+.07,.07,doorH,.12,MAT.frame);
    addBox(root,0,doorH,z+.07,doorW,.11,.14,MAT.frameLight);
    for(const x of [-.95,.95]){
      addRoundedSlab(root,x,1.42,z+.14,.045,.045,.75,.02,MAT.brass);
    }
    addBox(root,0,3.44,11.52,7.1,.28,1.48,MAT.graphite);
    addBox(root,0,3.29,11.52,6.78,.055,1.3,MAT.walnutLight);
    emissiveStrip(root,0,3.23,12.12,6.55,.045,.07,MAT.led);
    for(let i=0;i<3;i++){
      const zz=12.65+i*.68;
      addRoundedSlab(root,0,-.12-i*.15,zz,10.5,.78,.2,.08,MAT.stone);
      emissiveStrip(root,0,-.02-i*.15,zz+.37,10.15,.02,.035,MAT.ledSoft);
    }
    makePotCluster(root,-4.15,11.55);
    makePotCluster(root,4.15,11.55);
  }

  function makeFacadeAndEnvelope() {
    // Outer stone plinth and thick graphite fascia.
    const fasciaY=3.12;
    const front=addBox(root,0,fasciaY,10.92,34.8,.38,.62,MAT.graphite);
    addBox(root,0,fasciaY+.23,10.92,34.8,.12,.66,MAT.stone);
    addBox(root,-19.0,fasciaY,-.4,.52,.38,20.4,MAT.graphite);
    addBox(root,19.0,fasciaY,-.4,.52,.38,20.4,MAT.graphite);
    addBox(root,-19.0,fasciaY+.22,-.4,.62,.12,20.4,MAT.stone);
    addBox(root,19.0,fasciaY+.22,-.4,.62,.12,20.4,MAT.stone);
    addBeam(root,{x:-19,y:fasciaY,z:8.5},{x:-17.45,y:fasciaY,z:11},.42,.62,MAT.graphite);
    addBeam(root,{x:19,y:fasciaY,z:8.5},{x:17.45,y:fasciaY,z:11},.42,.62,MAT.graphite);
    addBeam(root,{x:-19,y:fasciaY+.22,z:8.5},{x:-17.45,y:fasciaY+.22,z:11},.14,.68,MAT.stone);
    addBeam(root,{x:19,y:fasciaY+.22,z:8.5},{x:17.45,y:fasciaY+.22,z:11},.14,.68,MAT.stone);

    // Front glazing, main entrance and repeated mullion rhythm.
    for(const x of [-17.55,-12.8,-8.0,-3.25,3.25,8.0,12.8,17.55]){
      addBox(root,x,1.62,10.88,.2,3.24,.27,MAT.graphite);
      addBox(root,x,3.26,10.88,.34,.12,.38,MAT.frameLight);
    }
    makeEntrance();

    // Side curtain walls and clipped corner returns.
    makeSideGlass(-18.75,-10.7,8.6,-1);
    makeSideGlass(18.75,-10.7,8.6,1);
    makeDiagonalWindow({x:-18.75,z:8.55},{x:-17.35,z:10.95});
    makeDiagonalWindow({x:18.75,z:8.55},{x:17.35,z:10.95});

    // Rear glazing is split around the central timber brand wall.
    makeMullionedFrontPanel(-18.25,-4.15,-10.86,0,3.18);
    makeMullionedFrontPanel(4.15,18.25,-10.86,0,3.18);
    for(const side of [-1,1]){
      addBox(root,side*18.7,1.68,-10.85,.34,3.36,.34,MAT.graphite);
      emissiveStrip(root,side*18.35,2.9,-10.56,.045,.045,18.7,MAT.ledSoft);
    }

    // Top parapet segments define the cutaway outline.
    addBox(root,0,3.48,-11.2,37.1,.28,.6,MAT.graphite);
    addBox(root,0,3.65,-11.2,37.25,.09,.68,MAT.stone);
    addBox(root,-19.05,3.48,-.8,.58,.28,20.0,MAT.graphite);
    addBox(root,19.05,3.48,-.8,.58,.28,20.0,MAT.graphite);
    addBox(root,-19.05,3.65,-.8,.66,.09,20.0,MAT.stone);
    addBox(root,19.05,3.65,-.8,.66,.09,20.0,MAT.stone);

    // Vertical light bars and concealed warm lines.
    for(const x of [-18.42,-13.3,-7.8,7.8,13.3,18.42]){
      emissiveStrip(root,x,1.9,10.52,.045,2.8,.045,MAT.led);
    }
    emissiveStrip(root,0,2.94,10.51,33.8,.035,.05,MAT.led);
  }

  function makeGlazedPartitionX(x,z1,z2,doorPositions=[]) {
    const sorted=[...doorPositions].sort((a,b)=>a-b);
    let cursor=z1;
    const segment=(a,b)=>{
      if(b-a<.18)return;
      const mid=(a+b)/2,len=b-a;
      addBox(root,x,.56,mid,.12,1.02,len,MAT.wall);
      addBox(root,x,1.78,mid,.075,1.44,len,MAT.glass);
      addBox(root,x,2.52,mid,.15,.1,len,MAT.frame);
      addBox(root,x,.1,mid,.2,.13,len,MAT.frame);
    };
    for(const center of sorted){
      const half=.78;
      segment(cursor,center-half);
      addBox(root,x,1.47,center-half,.1,2.78,.09,MAT.frame);
      addBox(root,x,1.47,center+half,.1,2.78,.09,MAT.frame);
      addBox(root,x,2.84,center, .14,.1,1.56,MAT.frame);
      addBox(root,x,1.45,center,.055,2.65,1.5,MAT.glass);
      cursor=center+half;
    }
    segment(cursor,z2);
  }

  function makeGlazedPartitionZ(z,x1,x2,doorX) {
    const mid=(x1+x2)/2;
    const addSegment=(a,b)=>{
      if(b-a<.2)return;
      const cx=(a+b)/2,w=b-a;
      addBox(root,cx,.55,z,w,1.0,.13,MAT.wall);
      addBox(root,cx,1.75,z,w,1.42,.075,MAT.glass);
      addBox(root,cx,2.5,z,w,.1,.16,MAT.frame);
    };
    const half=.75;
    addSegment(x1,doorX-half);
    addSegment(doorX+half,x2);
    addBox(root,doorX-half,1.42,z,.1,2.75,.1,MAT.frame);
    addBox(root,doorX+half,1.42,z,.1,2.75,.1,MAT.frame);
    addBox(root,doorX,1.42,z,.05,2.62,1.42,MAT.glass);
  }

  function makeInteriorStructure() {
    makeGlazedPartitionX(-4.22,-10.7,10.7,[-7.25,0,7.25]);
    makeGlazedPartitionX(4.22,-10.7,10.7,[-7.25,0,7.25]);
    for(const z of [-3.64,3.64]){
      makeGlazedPartitionZ(z,-18.45,-4.25,-5.4);
      makeGlazedPartitionZ(z,4.25,18.45,5.4);
    }
    // Rear and side display niches.
    for(const side of [-1,1]){
      const sx=side*17.15;
      addBox(root,sx,1.7,-8.9,1.65,3.15,.28,MAT.walnutDark);
      for(let level=0;level<4;level++){
        const y=.55+level*.78;
        addBox(root,sx, y,-8.72,1.55,.07,.42,MAT.walnutLight);
      }
    }
  }

  function makeFloors() {
    const polygon=[
      [-18.5,-11.05],[18.5,-11.05],[20.0,-9.5],[20.0,8.5],
      [17.45,12.05],[-17.45,12.05],[-20.0,8.5],[-20.0,-9.5]
    ];
    addPolygonSlab(polygon,-.93,.76,MAT.foundation,.09);
    addPolygonSlab(polygon,-.17,.16,MAT.stone,.035);
    addRoundedSlab(root,-11.35,.005,0,14.35,21.65,.13,.08,MAT.floorWarm);
    addRoundedSlab(root,11.35,.005,0,14.35,21.65,.13,.08,MAT.floorCool);
    addRoundedSlab(root,0,.015,0,8.42,21.75,.14,.08,MAT.floorLobby);
    // Fine, understated tile joints across all three areas.
    for(const side of [-1,1]){
      const cx=side*11.35;
      for(let z=-9.7;z<=9.7;z+=1.15){
        addBox(root,cx,.09,z,14.0,.008,.012,MAT.grout);
      }
      for(let x=-6.9;x<=6.9;x+=1.2){
        addBox(root,cx+x,.09,0,.012,.008,21.2,MAT.grout);
      }
    }
    for(let z=-10;z<=10;z+=1.2)addBox(root,0,.10,z,8.25,.008,.012,MAT.grout);
    for(let x=-3.8;x<=3.8;x+=1.2)addBox(root,x,.10,0,.012,.008,21.4,MAT.grout);
  }

  function makeRoomFloorTargets() {
    roomDefs.forEach(room=>{
      const hit=addBox(root,room.x,.105,room.z,14.18,.012,7.22,new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}),{userData:{room}});
      hit.userData.room=room;
      roomPickTargets.push(hit);
      roomMeshes.push(hit);
      roomBounds.push({id:room.id,x:room.x,z:room.z});
    });
  }

  function furnishRoom(room) {
    const officeAccent=room.office===1?"#d7a66b":"#7daecb";
    const parent=root;
    const cx=room.x,cz=room.z;
    const local=(x,z)=>({x:cx+x,z:cz+z});
    if(room.kind==="idea"){
      makeMeetingSet(parent,cx,cz-.35,4);
      makeWhiteboard(parent,cx,cz-3.12,4.2,1.35);
      makeShelf(parent,cx-5.85,cz-2.35,1.8,2.05);
      makePotCluster(parent,cx+5.55,cz+2.45);
      makeDesk(parent,cx+3.25,cz+1.5,{width:4.1,kind:"dashboard",accent:officeAccent});
    } else if(room.kind==="content"){
      makeDesk(parent,cx-3.25,cz+.95,{width:4.15,kind:"editor",accent:officeAccent});
      makeDesk(parent,cx+3.25,cz+.95,{width:4.15,kind:"editor",accent:officeAccent});
      makeWhiteboard(parent,cx,cz-3.15,4.5,1.2);
      makeShelf(parent,cx-5.8,cz+2.45,1.75,2.0);
      makePotCluster(parent,cx+5.55,cz-2.55);
    } else if(room.kind==="video"){
      addBox(parent,cx-5.95,1.75,cz-2.85,.18,2.9,5.6,MAT.graphite);
      addBox(parent,cx-5.82,1.75,cz-2.85,.04,2.65,5.35,MAT.greenScreen);
      makeCameraRig(parent,cx-.65,cz-.25);
      makeSoftbox(parent,cx-3.95,cz-.55,.15);
      makeSoftbox(parent,cx+2.7,cz-.55,-.15);
      makeDesk(parent,cx+4.15,cz+1.35,{width:3.7,kind:"editor",accent:officeAccent});
      makeMonitorArray(parent,cx+4.3,cz-2.8);
      makePotCluster(parent,cx-5.6,cz+2.55);
    } else if(room.kind==="website"){
      makeDesk(parent,cx-3.3,cz+.95,{width:4.2,kind:"dashboard",accent:officeAccent});
      makeDesk(parent,cx+3.15,cz+.95,{width:4.2,kind:"inbox",accent:officeAccent});
      makeServerRack(parent,cx-5.85,cz-2.55);
      makeMonitorArray(parent,cx+3.8,cz-2.85);
      makePotCluster(parent,cx+5.65,cz+2.4);
    } else if(room.kind==="channels"){
      makeDesk(parent,cx-3.25,cz+.95,{width:4.2,kind:"social",accent:officeAccent});
      makeDesk(parent,cx+3.25,cz+.95,{width:4.2,kind:"social",accent:officeAccent});
      makeChannelIcons(parent,cx,cz-2.6);
      makePotCluster(parent,cx-5.75,cz+2.45);
      makePotCluster(parent,cx+5.75,cz+2.45);
    } else if(room.kind==="care"){
      makeDesk(parent,cx-3.25,cz+.8,{width:4.2,kind:"inbox",accent:officeAccent});
      makeDesk(parent,cx+3.25,cz+.8,{width:4.2,kind:"dashboard",accent:officeAccent});
      makeMeetingSet(parent,cx,cz-2.55,4);
      makePotCluster(parent,cx-5.65,cz+2.55);
      makePotCluster(parent,cx+5.65,cz+2.55);
    }
    makeHangingRoomSign(parent,room);
  }

  function makeChannelIcons(parent,x,z) {
    const icons=[
      {name:"GMAIL",color:"#d94a40",letter:"M"},
      {name:"ZALO",color:"#1683db",letter:"Z"},
      {name:"FACEBOOK",color:"#2368bc",letter:"f"},
      {name:"TIKTOK",color:"#171d23",letter:"♪"}
    ];
    icons.forEach((item,i)=>{
      const xx=x-2.35+i*1.57;
      addVerticalRoundedPanel(parent,xx,2.4,z,.95,.85,.12,.12,MAT.ivory);
      addVerticalRoundedPanel(parent,xx,2.42,z+.075,.82,.72,.05,.1,new THREE.MeshStandardMaterial({color:item.color,roughness:.6}));
      const tex=makeCanvasTexture((ctx,w,h)=>{
        ctx.fillStyle=item.color;ctx.fillRect(0,0,w,h);
        ctx.fillStyle="#ffffff";ctx.font="bold 170px Arial";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(item.letter,w/2,h/2+10);
      },256,256);
      const face=new THREE.Mesh(new THREE.PlaneGeometry(.55,.55),new THREE.MeshBasicMaterial({map:tex,toneMapped:false}));
      face.position.set(xx,2.42,z+.13);
      parent.add(face);
    });
  }

  function makeLobby() {
    // Central timber feature wall, sized as a real architectural element.
    addVerticalRoundedPanel(root,0,2.62,-10.15,7.7,5.45,.52,.08,MAT.walnut);
    for(let i=0;i<35;i++){
      const x=-3.65+i*.215;
      addBox(root,x,2.62,-9.86,.075,5.15,.12,i%4===0?MAT.walnutLight:MAT.walnutDark);
    }
    addBox(root,0,5.38,-9.83,8.15,.16,.36,MAT.frame);
    emissiveStrip(root,-3.92,2.68,-9.55,.055,5.15,.06,MAT.led);
    emissiveStrip(root,3.92,2.68,-9.55,.055,5.15,.06,MAT.led);
    // AVP is a physical illuminated brand sign on the timber wall, not a web overlay.
    const logoMat=new THREE.MeshBasicMaterial({map:brandTexture(),toneMapped:false});
    const logo=new THREE.Mesh(new THREE.PlaneGeometry(5.65,2.32),logoMat);
    logo.position.set(0,3.0,-9.55);
    root.add(logo);

    // Warm suspended architectural ceiling lights over the lounge.
    for(const x of [-2.8,2.8]){
      addBox(root,x,4.02,-5.85,.055,.75,.055,MAT.brass);
      addCylinder(root,x,3.62,-5.85,.22,.22,.1,MAT.led,18);
    }
    makeLoungeChair(root,-1.45,-5.5,-.16);
    makeLoungeChair(root,1.45,-5.5,.16);
    addRoundedSlab(root,0,.48,-5.2,1.15,.88,.12,.12,MAT.woodDesk);
    addCylinder(root,0,.25,-5.2,.09,.09,.42,MAT.brass,12);
    addCylinder(root,0,.96,-5.2,.48,.48,.08,MAT.ivory,24);
    addCylinder(root,0,.99,-5.2,.18,.18,.04,MAT.brass,18);

    // Circular planter and low ornamental tree on the same central axis.
    addCylinder(root,0,.18,3.4,2.2,2.2,.32,MAT.graphite,64);
    addCylinder(root,0,.37,3.4,1.98,1.98,.13,MAT.soil||MAT.grout,64);
    const ring=new THREE.Mesh(new THREE.TorusGeometry(2.12,.065,10,96),MAT.led);
    ring.rotation.x=Math.PI/2;
    ring.position.set(0,.42,3.4);
    root.add(ring);
    makeCentralTree(0,3.4);
    makePotCluster(root,-3.3,-3.05);
    makePotCluster(root,3.3,-3.05);
    makePotCluster(root,-3.35,7.65);
    makePotCluster(root,3.35,7.65);
  }

  function makeLoungeChair(parent,x,z,rotation=0) {
    const group=new THREE.Group();
    group.position.set(x,0,z);
    group.rotation.y=rotation;
    parent.add(group);
    addRoundedSlab(group,0,.49,0,1.58,.92,.32,.18,MAT.ivory);
    addRoundedSlab(group,0,.94,-.31,1.62,.23,1.0,.16,MAT.ivory);
    addRoundedSlab(group,-.71,.67,.02,.15,.95,.55,.07,MAT.chairTaupe||MAT.ivory);
    addRoundedSlab(group,.71,.67,.02,.15,.95,.55,.07,MAT.chairTaupe||MAT.ivory);
    for(const sx of [-.58,.58])for(const sz of [-.3,.3])addCylinder(group,sx,.15,sz,.045,.045,.3,MAT.frame,8);
  }

  function makeOfficeHeaderSigns() {
    makeOfficeHeader(root,-11.35,"VĂN PHÒNG 1 · CREATIVE STUDIO","Sáng tạo  ·  Sản xuất  ·  Xuất bản","#e4bd82");
    makeOfficeHeader(root,11.35,"VĂN PHÒNG 2 · OPERATIONS CENTER","Vận hành  ·  Quản trị  ·  Hỗ trợ","#a9c9dc");
  }

  function makeLightingAndLandscape() {
    // Emissive architectural lines and small physical light sources only.
    for(const side of [-1,1]){
      emissiveStrip(root,side*18.55,2.55,-.25,.045,4.4,.05,MAT.led);
      emissiveStrip(root,side*18.1,2.55,9.0,.045,4.3,.05,MAT.led);
      for(let i=0;i<5;i++){
        const z=-8.5+i*4.1;
        addCylinder(root,side*20.1,.24,z,.18,.15,.42,MAT.graphite,12);
        emissiveStrip(root,side*20.1,.64,z,.055,.42,.055,MAT.ledSoft);
      }
    }
    for(let i=0;i<7;i++){
      const x=-15+i*5;
      addCylinder(root,x,.35,13.8,.09,.08,.7,MAT.graphite,10);
      emissiveStrip(root,x,.76,13.8,.045,.52,.045,MAT.led);
    }
    const leftLight=new THREE.PointLight(0xffc878,45,19,2);
    leftLight.position.set(-12,4,1);
    root.add(leftLight);
    const rightLight=new THREE.PointLight(0xffd6a0,42,19,2);
    rightLight.position.set(12,4,1);
    root.add(rightLight);
    const lobbyLight=new THREE.PointLight(0xffc77e,36,12,2);
    lobbyLight.position.set(0,4,-4);
    root.add(lobbyLight);
  }

  function makeRearShelvingAndPlants() {
    makeShelf(root,-17.25,-8.95,2.2,2.45);
    makeShelf(root,17.25,-8.95,2.2,2.45);
    makePotCluster(root,-17.0,-2.25);
    makePotCluster(root,17.0,-2.25);
    makePotCluster(root,-17.0,5.0);
    makePotCluster(root,17.0,5.0);
  }


  function makeForecourtAndGround() {
    const groundMat=new THREE.MeshStandardMaterial({color:0x152323,roughness:1});
    const ground=new THREE.Mesh(new THREE.PlaneGeometry(100,100),groundMat);
    ground.rotation.x=-Math.PI/2;
    ground.position.set(0,-1.18,0);
    ground.receiveShadow=false;
    root.add(ground);
    // Wide stone approach aligned to the central entrance.
    addRoundedSlab(root,0,-1.03,16.15,14.8,6.8,.18,.22,MAT.stone);
    for(let i=0;i<4;i++){
      addBox(root,0,-1.0,13.35+i*.7,10.8,.025,.035,MAT.brass);
    }
    // Low planted borders: keep the approach clear and retain the reference building silhouette.
    for(const side of [-1,1]){
      addRoundedSlab(root,side*21.25,-1.05,.4,2.1,18.2,.24,.24,MAT.graphite);
      for(let i=0;i<8;i++){
        const z=-7.6+i*2.1;
        makePlant(root,side*21.25,z,.28+(i%2)*.05,0);
      }
    }
    for(const x of [-16,-10,-5,5,10,16]){
      addCylinder(root,x,-.58,18.2,.09,.09,.9,MAT.graphite,12);
      emissiveStrip(root,x,-.1,18.2,.045,.55,.045,MAT.led);
    }
  }

  function makeFloorAndRoomDetails() {
    roomDefs.forEach(room=>furnishRoom(room));
    roomDefs.forEach(room=>{
      roomBounds.push({id:room.id,x:room.x,z:room.z});
    });
  }

  function build() {
    const footprint=[
      [-18.45,-11.25],[18.45,-11.25],[20.1,-9.55],[20.1,8.55],
      [17.65,12.65],[-17.65,12.65],[-20.1,8.55],[-20.1,-9.55]
    ];
    addPolygonSlab(footprint,-.98,.82,MAT.foundation,.1);
    addPolygonSlab(footprint,-.18,.16,MAT.stone,.035);
    makeFloors();
    makeFacadeAndEnvelope();
    makeInteriorStructure();
    makeLobby();
    makeFloorAndRoomDetails();
    makeRoomFloorTargets();
    makeOfficeHeaderSigns();
    makeRearShelvingAndPlants();
    makeLightingAndLandscape();
    makeForecourtAndGround();
  }

  build();
  const bounds=new THREE.Box3(
    new THREE.Vector3(-22.5,-1.1,-11.5),
    new THREE.Vector3(22.5,5.35,19.5)
  );
  return { root, roomPickTargets, roomDefs, bounds };
}