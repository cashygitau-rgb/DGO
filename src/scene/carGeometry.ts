import * as THREE from "three";

export interface CarAssembly {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  chassisLines: THREE.LineSegments;
  wheels: THREE.Group[];
  underglowMaterial: THREE.MeshBasicMaterial;
  headlightGlow: THREE.MeshBasicMaterial;
  taillightGlow: THREE.MeshBasicMaterial;
  surfaceMeshes: THREE.Mesh[];
  disposables: {
    geometries: THREE.BufferGeometry[];
    materials: THREE.Material[];
    textures: THREE.Texture[];
  };
}

function createGoldGrilleTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const w = 512;
  const h = 256;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#16120b";
  ctx.fillRect(0, 0, w, h);

  // Fine gold diamond mesh echoing A$AP Rocky's custom 190E grille
  ctx.strokeStyle = "#d9ab49";
  ctx.lineWidth = 4;
  const step = 22;
  for (let i = -h; i < w + h; i += step) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + h, h);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(i + h, 0);
    ctx.lineTo(i, h);
    ctx.stroke();
  }

  // Highlight cross sheen
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, "rgba(255, 232, 165, 0.25)");
  grad.addColorStop(0.5, "rgba(229, 185, 91, 0.0)");
  grad.addColorStop(1, "rgba(0, 0, 0, 0.35)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle horizontal slats
  ctx.fillStyle = "#f2cb6e";
  for (let y = 48; y < h; y += 52) {
    ctx.fillRect(0, y, w, 5);
  }
  // Vertical center spine
  ctx.fillRect(w / 2 - 6, 0, 12, h);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createLicensePlateTexture(
  topText: string,
  bottomText: string,
  maxAnisotropy: number,
  darkMode: boolean
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = darkMode ? "#0b0d11" : "#f2f1ec";
  ctx.fillRect(0, 0, 512, 128);

  // Outer gold border
  ctx.strokeStyle = "#e5b95b";
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 496, 112);

  // Left subtle EU/DGO stripe
  ctx.fillStyle = "#16241d";
  ctx.fillRect(14, 14, 58, 100);
  ctx.fillStyle = "#4be88c";
  ctx.font = "700 18px 'JetBrains Mono', monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("15·12", 43, 64);

  ctx.fillStyle = darkMode ? "#f5f4ee" : "#111216";
  ctx.font = "700 58px 'Plus Jakarta Sans', sans-serif";
  ctx.fillText(topText, 290, 56);

  ctx.fillStyle = "#c99d3b";
  ctx.font = "600 19px 'JetBrains Mono', monospace";
  ctx.fillText(bottomText, 290, 99);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createHeadlightTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext("2d")!;

  // Reflector housing
  const grad = ctx.createLinearGradient(0, 0, 0, 128);
  grad.addColorStop(0, "#fffdf5");
  grad.addColorStop(0.55, "#e6dec8");
  grad.addColorStop(1, "#a79f8b");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 128);

  // Subtle glass ribs
  ctx.strokeStyle = "rgba(40,40,45,0.22)";
  ctx.lineWidth = 3;
  for (let x = 16; x < 256; x += 18) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 128);
    ctx.stroke();
  }

  // Iconic bright warm headlamp bulb glow
  const bulb = ctx.createRadialGradient(128, 64, 6, 128, 64, 64);
  bulb.addColorStop(0, "rgba(255, 252, 232, 1)");
  bulb.addColorStop(0.5, "rgba(255, 224, 150, 0.45)");
  bulb.addColorStop(1, "rgba(255, 224, 150, 0)");
  ctx.fillStyle = bulb;
  ctx.fillRect(0, 0, 256, 128);

  // Signature A$AP Rocky racing X-tape over headlights
  ctx.strokeStyle = "#111216";
  ctx.lineWidth = 18;
  ctx.lineCap = "square";
  ctx.beginPath();
  ctx.moveTo(22, 14);
  ctx.lineTo(234, 114);
  ctx.moveTo(234, 14);
  ctx.lineTo(22, 114);
  ctx.stroke();

  // Subtle tape edge highlight
  ctx.strokeStyle = "rgba(255,255,255,0.16)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(22, 6);
  ctx.lineTo(234, 106);
  ctx.moveTo(234, 6);
  ctx.lineTo(22, 106);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createSideLiveryTexture(
  line1: string,
  line2: string,
  bgWhite: boolean,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;

  ctx.clearRect(0, 0, 1024, 256);

  // Sharp motorsport graphic accent bar
  ctx.fillStyle = bgWhite ? "#0b0d12" : "#f2f1ec";
  ctx.fillRect(36, 48, 220, 8);
  ctx.fillStyle = "#e5b95b";
  ctx.fillRect(36, 62, 120, 5);

  ctx.fillStyle = bgWhite ? "#111319" : "#f3f2ed";
  ctx.font = "700 66px 'Plus Jakarta Sans', sans-serif";
  ctx.textBaseline = "middle";
  ctx.fillText(line1, 36, 128);

  ctx.fillStyle = bgWhite ? "#9e7724" : "#e5b95b";
  ctx.font = "600 32px 'JetBrains Mono', monospace";
  ctx.fillText(line2, 36, 192);

  // Subtle emerald race tag on right
  ctx.fillStyle = "#4be88c";
  ctx.font = "600 22px 'JetBrains Mono', monospace";
  ctx.textAlign = "right";
  ctx.fillText("DGO // 190E", 988, 192);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createTaillightTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 96;
  const ctx = canvas.getContext("2d")!;

  // Classic W201 ribbed tri-color rear lights
  ctx.fillStyle = "#180a0c";
  ctx.fillRect(0, 0, 256, 96);

  // Outer amber blinker strip
  ctx.fillStyle = "#e0871d";
  ctx.fillRect(6, 10, 74, 76);

  // Ruby red brake & running lights
  ctx.fillStyle = "#d12438";
  ctx.fillRect(86, 10, 114, 76);

  // Inner reverse lamp
  ctx.fillStyle = "#e9e6df";
  ctx.fillRect(206, 10, 44, 76);

  // Iconic horizontal Mercedes ribbed grooves
  ctx.fillStyle = "rgba(10, 6, 8, 0.45)";
  for (let y = 18; y < 86; y += 13) {
    ctx.fillRect(4, y, 248, 4);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createUnderglowTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  ctx.clearRect(0, 0, size, size);

  // Soft rectangular stretched emerald halo matching A$AP Rocky's 190E underglow
  ctx.save();
  ctx.translate(size / 2, size / 2);
  ctx.scale(0.68, 1.0);
  const grad = ctx.createRadialGradient(0, 0, 40, 0, 0, size * 0.48);
  grad.addColorStop(0, "rgba(75, 232, 140, 0.65)");
  grad.addColorStop(0.45, "rgba(42, 200, 118, 0.28)");
  grad.addColorStop(0.75, "rgba(18, 110, 66, 0.08)");
  grad.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.48, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createFloorGridTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#080a0e";
  ctx.fillRect(0, 0, size, size);

  // Subtle wet studio asphalt speckles
  for (let i = 0; i < 6500; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const v = 10 + Math.floor(Math.random() * 18);
    ctx.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Concentric precision turntable rings
  ctx.strokeStyle = "rgba(229, 185, 91, 0.14)";
  ctx.lineWidth = 2;
  [180, 260, 355, 440].forEach((r) => {
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, r, 0, Math.PI * 2);
    ctx.stroke();
  });

  // Subtle center split line echoing the black/white split-tone car
  ctx.strokeStyle = "rgba(75, 232, 140, 0.22)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(size / 2, 80);
  ctx.lineTo(size / 2, size - 80);
  ctx.stroke();

  // Cross hairline ticks
  ctx.strokeStyle = "rgba(255, 255, 255, 0.06)";
  ctx.lineWidth = 1.5;
  for (let a = 0; a < 12; a++) {
    const rad = (a / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(size / 2 + Math.cos(rad) * 340, size / 2 + Math.sin(rad) * 340);
    ctx.lineTo(size / 2 + Math.cos(rad) * 370, size / 2 + Math.sin(rad) * 370);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createExtrudedHalfFromSideProfile(
  profilePoints: Array<[number, number]>,
  halfWidth: number,
  side: 1 | -1,
  bevelSize = 0.025,
  bevelThickness = 0.025
): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(profilePoints[0][0], profilePoints[0][1]);
  for (let i = 1; i < profilePoints.length; i++) {
    shape.lineTo(profilePoints[i][0], profilePoints[i][1]);
  }
  shape.closePath();

  const depth = Math.max(0.01, halfWidth - bevelThickness * 2);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness,
    bevelSize,
    bevelSegments: 2,
    curveSegments: 8,
  });

  // Shape is in (x = z_car, y = y_car), extruded along +z_local (thickness = width).
  // rotateY(-PI/2): (x, y, z) -> (-z, y, +x), so front (+z_car) aligns with +Z and rear (-z_car) aligns with -Z!
  geo.rotateY(-Math.PI / 2);
  geo.computeBoundingBox();
  if (geo.boundingBox) {
    if (side === 1) {
      // Shift white half so inner seam sits flush at x = 0 (spans [0, +halfWidth])
      geo.translate(-geo.boundingBox.min.x, 0, 0);
    } else {
      // Shift black half so inner seam sits flush at x = 0 (spans [-halfWidth, 0])
      geo.translate(-geo.boundingBox.max.x, 0, 0);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

export function buildMercedes190E(maxAnisotropy: number): CarAssembly {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];
  const surfaceMeshes: THREE.Mesh[] = [];
  const wheels: THREE.Group[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    textures.push(t);
    return t;
  };

  // --- Materials: A$AP Rocky Mercedes-Benz 190E Evo II split-tone livery ---
  const whitePaint = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xf0efe9,
      metalness: 0.14,
      roughness: 0.22,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    })
  );

  const blackPaint = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x0d0f14,
      metalness: 0.36,
      roughness: 0.24,
      clearcoat: 0.95,
      clearcoatRoughness: 0.1,
    })
  );

  const trimBlack = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x121419,
      metalness: 0.15,
      roughness: 0.72,
    })
  );

  const brushedGold = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xe5b95b,
      metalness: 0.94,
      roughness: 0.2,
      clearcoat: 0.65,
      clearcoatRoughness: 0.15,
    })
  );

  const chromeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xd9dde2,
      metalness: 0.96,
      roughness: 0.12,
    })
  );

  const glassMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x0c1118,
      metalness: 0.2,
      roughness: 0.06,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      transparent: true,
      opacity: 0.88,
    })
  );

  const tireMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x141518,
      metalness: 0.05,
      roughness: 0.9,
    })
  );

  const rimDishMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xc9cdd4,
      metalness: 0.92,
      roughness: 0.18,
    })
  );

  const brakeDiscMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x5c6066,
      metalness: 0.88,
      roughness: 0.35,
    })
  );

  const caliperMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xc92a3e,
      metalness: 0.35,
      roughness: 0.32,
    })
  );

  // Textures
  const goldGrilleTex = trackTex(createGoldGrilleTexture(maxAnisotropy));
  const headlightTex = trackTex(createHeadlightTexture(maxAnisotropy));
  const taillightTex = trackTex(createTaillightTexture(maxAnisotropy));
  const plateFrontTex = trackTex(
    createLicensePlateTexture("DGO · 190E", "ALWAYS & FOREVER", maxAnisotropy, false)
  );
  const plateRearTex = trackTex(
    createLicensePlateTexture("15 DEC 25", "GRACE ♡ DAVID", maxAnisotropy, true)
  );
  const sideWhiteTex = trackTex(
    createSideLiveryTexture("ALWAYS & FOREVER", "15 · 12 · 2025", true, maxAnisotropy)
  );
  const sideBlackTex = trackTex(
    createSideLiveryTexture("MY TWIN FOREVER", "15 · 12 · 2025", false, maxAnisotropy)
  );
  const underglowTex = trackTex(createUnderglowTexture());
  const floorTex = trackTex(createFloorGridTexture(maxAnisotropy));

  const grilleMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: goldGrilleTex,
      metalness: 0.78,
      roughness: 0.32,
    })
  );

  const headlightGlow = trackMat(
    new THREE.MeshBasicMaterial({
      map: headlightTex,
      color: 0xfff8e6,
    })
  );

  const taillightGlow = trackMat(
    new THREE.MeshBasicMaterial({
      map: taillightTex,
      color: 0xffd2d6,
    })
  );

  // --- Studio Turntable Ground & Emerald Underglow ---
  const floorGeo = trackGeo(new THREE.CircleGeometry(14, 96));
  floorGeo.rotateX(-Math.PI / 2);
  const floorMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: 0.42,
      metalness: 0.38,
    })
  );
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.position.y = 0;
  floor.receiveShadow = true;
  root.add(floor);

  const underglowGeo = trackGeo(new THREE.PlaneGeometry(3.2, 5.5));
  underglowGeo.rotateX(-Math.PI / 2);
  const underglowMaterial = trackMat(
    new THREE.MeshBasicMaterial({
      map: underglowTex,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const underglowPlane = new THREE.Mesh(underglowGeo, underglowMaterial);
  underglowPlane.position.y = 0.015;
  underglowPlane.renderOrder = 1;
  root.add(underglowPlane);

  // Subtle emerald physical glow strip under the skirts
  const underStripGeo = trackGeo(new THREE.BoxGeometry(0.03, 0.02, 2.1));
  const underStripMat = trackMat(
    new THREE.MeshBasicMaterial({ color: 0x4be88c })
  );
  for (const s of [-1, 1] as const) {
    const strip = new THREE.Mesh(underStripGeo, underStripMat);
    strip.position.set(s * 0.72, 0.14, 0.0);
    bodyGroup.add(strip);
  }

  // --- 1. Primary Lower Body Hull (Split White +X / Black -X) ---
  // Remember: points are [-carZ, carY] so after rotateY(+PI/2) world Z = +carZ!
  const lowerHullProfile: Array<[number, number]> = [
    [-2.18, 0.22], // rear bumper bottom
    [-2.2, 0.48],  // rear bumper face
    [-2.12, 0.56], // rear deck lower edge
    [-2.06, 0.87], // trunk lip
    [-1.44, 0.9],  // trunk top
    [-1.25, 0.89], // rear window base
    [0.52, 0.86],  // beltline / cowl
    [1.82, 0.78],  // long W201 boxy hood
    [2.13, 0.69],  // nose brow
    [2.19, 0.48],  // front bumper top
    [2.21, 0.21],  // deep Evo II front splitter lip
    [1.76, 0.16],  // front arch front
    [-1.78, 0.17], // bottom skirt edge
  ];

  const halfBodyW = 0.82;
  const whiteLower = new THREE.Mesh(
    trackGeo(createExtrudedHalfFromSideProfile(lowerHullProfile, halfBodyW, 1, 0.03, 0.025)),
    whitePaint
  );
  whiteLower.castShadow = true;
  whiteLower.receiveShadow = true;
  bodyGroup.add(whiteLower);
  surfaceMeshes.push(whiteLower);

  const blackLower = new THREE.Mesh(
    trackGeo(createExtrudedHalfFromSideProfile(lowerHullProfile, halfBodyW, -1, 0.03, 0.025)),
    blackPaint
  );
  blackLower.castShadow = true;
  blackLower.receiveShadow = true;
  bodyGroup.add(blackLower);
  surfaceMeshes.push(blackLower);

  // --- 2. Upper Greenhouse Cabin (Boxy Iconic Mercedes 190E Profile) ---
  const cabinProfile: Array<[number, number]> = [
    [-1.42, 0.88], // rear deck base
    [-1.02, 1.32], // classic steep C-pillar
    [-0.9, 1.35],  // rear roof corner
    [0.08, 1.35],  // flat roof peak
    [0.2, 1.33],   // front roof brow
    [0.64, 0.84],  // raked windshield base
  ];

  const halfCabinW = 0.7;
  const whiteCabin = new THREE.Mesh(
    trackGeo(createExtrudedHalfFromSideProfile(cabinProfile, halfCabinW, 1, 0.022, 0.02)),
    whitePaint
  );
  whiteCabin.castShadow = true;
  bodyGroup.add(whiteCabin);
  surfaceMeshes.push(whiteCabin);

  const blackCabin = new THREE.Mesh(
    trackGeo(createExtrudedHalfFromSideProfile(cabinProfile, halfCabinW, -1, 0.022, 0.02)),
    blackPaint
  );
  blackCabin.castShadow = true;
  bodyGroup.add(blackCabin);
  surfaceMeshes.push(blackCabin);

  // Subtle recessed dark-tinted windows (front, rear, sides)
  // Windshield
  const frontGlassGeo = trackGeo(new THREE.PlaneGeometry(1.3, 0.64));
  const frontGlass = new THREE.Mesh(frontGlassGeo, glassMat);
  frontGlass.position.set(0, 1.095, 0.435);
  frontGlass.rotation.x = -0.785;
  bodyGroup.add(frontGlass);

  // Rear window
  const rearGlassGeo = trackGeo(new THREE.PlaneGeometry(1.26, 0.57));
  const rearGlass = new THREE.Mesh(rearGlassGeo, glassMat);
  rearGlass.position.set(0, 1.11, -1.235);
  rearGlass.rotation.y = Math.PI;
  rearGlass.rotation.x = -0.72;
  bodyGroup.add(rearGlass);

  // Iconic side glass panels (front & rear doors with B-pillar divider)
  const sideWinProfile: Array<[number, number]> = [
    [-1.22, 0.91],
    [-0.94, 1.29],
    [0.11, 1.29],
    [0.48, 0.89],
  ];
  const sideWinGeo = trackGeo(createExtrudedHalfFromSideProfile(sideWinProfile, 0.015, 1, 0.0, 0.0));
  for (const s of [-1, 1] as const) {
    const winMesh = new THREE.Mesh(sideWinGeo, glassMat);
    winMesh.position.x = s === 1 ? halfCabinW - 0.008 : -halfCabinW - 0.007;
    bodyGroup.add(winMesh);

    // Matte black B-pillar trim
    const bPillar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.025, 0.39, 0.085)), trimBlack);
    bPillar.position.set(s * (halfCabinW + 0.004), 1.095, -0.3);
    bodyGroup.add(bPillar);
  }

  // Single iconic Mercedes W201 monoblade windshield wiper
  const wiperArm = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.58, 0.018, 0.018)), trimBlack);
  wiperArm.position.set(-0.08, 0.915, 0.585);
  wiperArm.rotation.z = 0.28;
  bodyGroup.add(wiperArm);

  // --- 3. Evolution II Widebody Flared DTM Fender Arches & Side Skirts ---
  const archZPositions = [1.34, -1.325];
  for (const az of archZPositions) {
    for (const s of [-1, 1] as const) {
      const mat = s === 1 ? whitePaint : blackPaint;
      // Boxy squared-off DTM Evo II overfender flare
      const flare = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.145, 0.44, 0.96)),
        mat
      );
      flare.position.set(s * (halfBodyW + 0.035), 0.47, az);
      flare.castShadow = true;
      bodyGroup.add(flare);
      surfaceMeshes.push(flare);

      // Sloped upper arch shoulder
      const shoulder = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.125, 0.14, 0.88)),
        mat
      );
      shoulder.position.set(s * (halfBodyW + 0.02), 0.72, az);
      shoulder.rotation.z = s * -0.45;
      bodyGroup.add(shoulder);

      // Recessed dark wheel well cavity
      const wellGeo = trackGeo(new THREE.CylinderGeometry(0.375, 0.375, 0.34, 24));
      wellGeo.rotateZ(Math.PI / 2);
      const well = new THREE.Mesh(wellGeo, trimBlack);
      well.position.set(s * 0.73, 0.33, az);
      bodyGroup.add(well);
    }
  }

  // Deep DTM Side Skirts (split white / black)
  for (const s of [-1, 1] as const) {
    const mat = s === 1 ? whitePaint : blackPaint;
    const skirt = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.12, 0.17, 1.82)),
      mat
    );
    skirt.position.set(s * (halfBodyW + 0.032), 0.22, 0.01);
    skirt.castShadow = true;
    bodyGroup.add(skirt);
    surfaceMeshes.push(skirt);

    // Subtle dark rubber rocker lip
    const rocker = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.135, 0.04, 1.84)),
      trimBlack
    );
    rocker.position.set(s * (halfBodyW + 0.038), 0.13, 0.01);
    bodyGroup.add(rocker);
  }

  // Lower door livery decals ("ALWAYS & FOREVER" / "MY TWIN FOREVER" · 15 · 12 · 2025)
  const decalGeo = trackGeo(new THREE.PlaneGeometry(1.62, 0.4));
  const decalWhiteSide = new THREE.Mesh(
    decalGeo,
    trackMat(
      new THREE.MeshBasicMaterial({
        map: sideWhiteTex,
        transparent: true,
        polygonOffset: true,
        polygonOffsetFactor: -1,
      })
    )
  );
  decalWhiteSide.position.set(halfBodyW + 0.008, 0.56, -0.02);
  decalWhiteSide.rotation.y = Math.PI / 2;
  bodyGroup.add(decalWhiteSide);

  const decalBlackSide = new THREE.Mesh(
    decalGeo,
    trackMat(
      new THREE.MeshBasicMaterial({
        map: sideBlackTex,
        transparent: true,
        polygonOffset: true,
        polygonOffsetFactor: -1,
      })
    )
  );
  decalBlackSide.position.set(-halfBodyW - 0.008, 0.56, -0.02);
  decalBlackSide.rotation.y = -Math.PI / 2;
  bodyGroup.add(decalBlackSide);

  // Side wing mirrors (split white/black) & door handles
  for (const s of [-1, 1] as const) {
    const mat = s === 1 ? whitePaint : blackPaint;
    const stalk = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.045, 0.06)), trimBlack);
    stalk.position.set(s * (halfCabinW + 0.08), 0.9, 0.46);
    bodyGroup.add(stalk);

    const mirrorHousing = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.18, 0.11, 0.12)),
      mat
    );
    mirrorHousing.position.set(s * (halfCabinW + 0.17), 0.93, 0.45);
    bodyGroup.add(mirrorHousing);

    for (const hz of [0.02, -0.78]) {
      const handle = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.03, 0.035, 0.14)), trimBlack);
      handle.position.set(s * (halfBodyW + 0.028), 0.77, hz);
      bodyGroup.add(handle);
    }
  }

  // --- 4. Iconic Towering Evolution II Two-Tier Rear Wing (Split White / Black) ---
  const wingZ = -1.96;
  // Twin uprights
  for (const s of [-1, 1] as const) {
    const mat = s === 1 ? whitePaint : blackPaint;
    const upright = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.06, 0.52, 0.24)),
      mat
    );
    upright.position.set(s * 0.62, 1.12, wingZ);
    upright.rotation.x = -0.18;
    upright.castShadow = true;
    bodyGroup.add(upright);
    surfaceMeshes.push(upright);

    // Tall Evo II endplates
    const endplate = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.04, 0.62, 0.42)),
      mat
    );
    endplate.position.set(s * 0.85, 1.18, wingZ - 0.03);
    endplate.castShadow = true;
    bodyGroup.add(endplate);
    surfaceMeshes.push(endplate);

    // Subtle gold wing edge stripe
    const edgeGold = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.046, 0.028, 0.42)),
      brushedGold
    );
    edgeGold.position.set(s * 0.85, 1.44, wingZ - 0.03);
    bodyGroup.add(edgeGold);
  }

  // Split main upper Evo II wing blade
  const wingBladeW = 0.87;
  const whiteWingTop = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(wingBladeW, 0.055, 0.34)),
    whitePaint
  );
  whiteWingTop.position.set(wingBladeW / 2, 1.38, wingZ - 0.05);
  whiteWingTop.rotation.x = 0.16;
  whiteWingTop.castShadow = true;
  bodyGroup.add(whiteWingTop);
  surfaceMeshes.push(whiteWingTop);

  const blackWingTop = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(wingBladeW, 0.055, 0.34)),
    blackPaint
  );
  blackWingTop.position.set(-wingBladeW / 2, 1.38, wingZ - 0.05);
  blackWingTop.rotation.x = 0.16;
  blackWingTop.castShadow = true;
  bodyGroup.add(blackWingTop);
  surfaceMeshes.push(blackWingTop);

  // Lower deck gurney spoiler lip
  const whiteWingLow = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.84, 0.045, 0.2)),
    whitePaint
  );
  whiteWingLow.position.set(0.42, 0.96, -2.02);
  whiteWingLow.rotation.x = 0.22;
  bodyGroup.add(whiteWingLow);

  const blackWingLow = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.84, 0.045, 0.2)),
    blackPaint
  );
  blackWingLow.position.set(-0.42, 0.96, -2.02);
  blackWingLow.rotation.x = 0.22;
  bodyGroup.add(blackWingLow);

  // --- 5. Bold Gold Front Grille, Star Hood Ornament, X-Taped Headlights & Front Aero ---
  // Front Evo II deep splitter chin
  const splitter = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.78, 0.045, 0.24)),
    trimBlack
  );
  splitter.position.set(0, 0.175, 2.21);
  bodyGroup.add(splitter);

  // Gold front chin accent pinstripe
  const chinGold = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.78, 0.015, 0.02)),
    brushedGold
  );
  chinGold.position.set(0, 0.195, 2.33);
  bodyGroup.add(chinGold);

  // Bold Gold Grille Frame (classic Mercedes upright rectangular grille)
  const grilleSurround = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.76, 0.34, 0.07)),
    brushedGold
  );
  grilleSurround.position.set(0, 0.56, 2.205);
  bodyGroup.add(grilleSurround);
  surfaceMeshes.push(grilleSurround);

  const grilleInsert = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(0.68, 0.27)),
    grilleMat
  );
  grilleInsert.position.set(0, 0.56, 2.243);
  bodyGroup.add(grilleInsert);

  // Iconic Upright Three-Pointed Mercedes Hood Ornament Star
  const starGroup = new THREE.Group();
  starGroup.position.set(0, 0.77, 2.09);
  const starPedestal = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.012, 0.022, 0.07, 16)),
    brushedGold
  );
  starGroup.add(starPedestal);

  const starRing = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.056, 0.0085, 10, 28)),
    chromeMat
  );
  starRing.position.y = 0.082;
  starGroup.add(starRing);

  for (let i = 0; i < 3; i++) {
    const angle = (i * Math.PI * 2) / 3 + Math.PI / 2;
    const spoke = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.011, 0.054, 0.011)),
      chromeMat
    );
    spoke.position.set(
      Math.cos(angle) * 0.026,
      0.082 + Math.sin(angle) * 0.026,
      0
    );
    spoke.rotation.z = angle - Math.PI / 2;
    starGroup.add(spoke);
  }
  bodyGroup.add(starGroup);

  // Rectangular X-Taped Headlamps + Amber corner blinkers
  for (const s of [-1, 1] as const) {
    const lamp = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.39, 0.17, 0.06)),
      headlightGlow
    );
    lamp.position.set(s * 0.585, 0.575, 2.202);
    bodyGroup.add(lamp);

    const blinker = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.09, 0.17, 0.08)),
      trackMat(new THREE.MeshBasicMaterial({ color: 0xf59e0b }))
    );
    blinker.position.set(s * 0.805, 0.575, 2.178);
    bodyGroup.add(blinker);
  }

  // Front Bumper lower intake mesh
  const lowerIntake = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.84, 0.14, 0.06)),
    trimBlack
  );
  lowerIntake.position.set(0, 0.28, 2.225);
  bodyGroup.add(lowerIntake);

  // Front DGO License Plate
  const frontPlate = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.46, 0.115, 0.025)),
    trackMat(new THREE.MeshBasicMaterial({ map: plateFrontTex }))
  );
  frontPlate.position.set(0, 0.365, 2.255);
  bodyGroup.add(frontPlate);

  // --- 6. Rear Taillights, Plate & Dual Chrome Exhaust ---
  for (const s of [-1, 1] as const) {
    const tail = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.48, 0.165, 0.06)),
      taillightGlow
    );
    tail.position.set(s * 0.58, 0.695, -2.205);
    bodyGroup.add(tail);
  }

  // Subtle rear center deck emblem
  const rearBadge = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.04, 0.008, 8, 24)),
    brushedGold
  );
  rearBadge.position.set(0, 0.72, -2.218);
  bodyGroup.add(rearBadge);

  const rearPlate = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.46, 0.115, 0.025)),
    trackMat(new THREE.MeshBasicMaterial({ map: plateRearTex }))
  );
  rearPlate.position.set(0, 0.68, -2.228);
  rearPlate.rotation.y = Math.PI;
  bodyGroup.add(rearPlate);

  // Rear diffuser apron & twin chrome DTM exhaust pipes
  const diffuser = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.56, 0.14, 0.09)),
    trimBlack
  );
  diffuser.position.set(0, 0.25, -2.2);
  bodyGroup.add(diffuser);

  const pipeGeo = trackGeo(new THREE.CylinderGeometry(0.036, 0.036, 0.24, 18));
  pipeGeo.rotateX(Math.PI / 2);
  for (const ex of [-0.48, -0.39]) {
    const pipe = new THREE.Mesh(pipeGeo, chromeMat);
    pipe.position.set(ex, 0.22, -2.25);
    bodyGroup.add(pipe);
  }

  // --- 7. Four Detailed Deep-Dish Motorsport Wheels (Grounded Flush at y = 0) ---
  const wheelRadius = 0.325;
  const tireWidth = 0.26;
  const tireGeo = trackGeo(new THREE.CylinderGeometry(wheelRadius, wheelRadius, tireWidth, 32));
  tireGeo.rotateZ(Math.PI / 2);

  const rimLipGeo = trackGeo(new THREE.CylinderGeometry(0.22, 0.22, tireWidth + 0.02, 28));
  rimLipGeo.rotateZ(Math.PI / 2);

  const hubGeo = trackGeo(new THREE.CylinderGeometry(0.185, 0.185, 0.05, 24));
  hubGeo.rotateZ(Math.PI / 2);

  const capGeo = trackGeo(new THREE.CylinderGeometry(0.045, 0.045, 0.08, 16));
  capGeo.rotateZ(Math.PI / 2);

  const discGeo = trackGeo(new THREE.CylinderGeometry(0.165, 0.165, 0.035, 24));
  discGeo.rotateZ(Math.PI / 2);

  const spokeGeo = trackGeo(new THREE.BoxGeometry(0.035, 0.36, 0.022));

  const wheelCoords: Array<[number, number]> = [
    [0.835, 1.34],
    [-0.835, 1.34],
    [0.835, -1.325],
    [-0.835, -1.325],
  ];

  wheelCoords.forEach(([wx, wz]) => {
    const side = wx > 0 ? 1 : -1;
    const wg = new THREE.Group();
    wg.position.set(wx, wheelRadius, wz);

    const tire = new THREE.Mesh(tireGeo, tireMat);
    tire.castShadow = true;
    tire.receiveShadow = true;
    wg.add(tire);

    const rim = new THREE.Mesh(rimLipGeo, rimDishMat);
    wg.add(rim);

    const innerFace = new THREE.Mesh(hubGeo, trimBlack);
    innerFace.position.x = side * 0.095;
    wg.add(innerFace);

    // Multi-spoke Evo II / turbofan-inspired spokes in split livery + gold center lock
    const spokeColor = side === 1 ? whitePaint : brushedGold;
    for (let k = 0; k < 6; k++) {
      const sp = new THREE.Mesh(spokeGeo, spokeColor);
      sp.position.x = side * 0.115;
      sp.rotation.x = (k / 6) * Math.PI;
      wg.add(sp);
    }

    const centerLock = new THREE.Mesh(capGeo, brushedGold);
    centerLock.position.x = side * 0.125;
    wg.add(centerLock);

    const disc = new THREE.Mesh(discGeo, brakeDiscMat);
    disc.position.x = -side * 0.02;
    wg.add(disc);

    const caliper = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.075, 0.12, 0.08)),
      caliperMat
    );
    caliper.position.set(side * 0.03, 0.08, wz > 0 ? -0.11 : 0.11);
    wg.add(caliper);

    root.add(wg);
    wheels.push(wg);
  });

  // --- 8. Crisp Wireframe Chassis Edges (for the opening `chassis` blueprint phase) ---
  const wirePositions: number[] = [];
  const pushEdgeGeo = (mesh: THREE.Mesh, threshold = 24) => {
    const edgeGeo = new THREE.EdgesGeometry(mesh.geometry, threshold);
    const attr = edgeGeo.getAttribute("position");
    const mat4 = new THREE.Matrix4().compose(
      mesh.position,
      mesh.quaternion,
      mesh.scale
    );
    const v = new THREE.Vector3();
    for (let i = 0; i < attr.count; i++) {
      v.fromBufferAttribute(attr, i).applyMatrix4(mat4);
      wirePositions.push(v.x, v.y, v.z);
    }
    edgeGeo.dispose();
  };

  [whiteLower, blackLower, whiteCabin, blackCabin, whiteWingTop, blackWingTop, grilleSurround].forEach(
    (m) => pushEdgeGeo(m, 22)
  );

  const wireGeo = trackGeo(new THREE.BufferGeometry());
  wireGeo.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(wirePositions, 3)
  );
  const wireMat = trackMat(
    new THREE.LineBasicMaterial({
      color: 0x4be88c,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const chassisLines = new THREE.LineSegments(wireGeo, wireMat);
  chassisLines.renderOrder = 2;
  root.add(chassisLines);

  // Subtle gold/white center seam strip right along x = 0 so the iconic A$AP Rocky mid-split pops!
  const seamHood = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.014, 0.012, 1.56)),
    brushedGold
  );
  seamHood.position.set(0, 0.858, 1.32);
  seamHood.rotation.x = 0.065;
  bodyGroup.add(seamHood);

  const seamRoof = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.014, 0.012, 1.04)),
    brushedGold
  );
  seamRoof.position.set(0, 1.374, -0.35);
  bodyGroup.add(seamRoof);

  const seamTrunk = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.014, 0.012, 0.68)),
    brushedGold
  );
  seamTrunk.position.set(0, 0.932, -1.76);
  seamTrunk.rotation.x = 0.03;
  bodyGroup.add(seamTrunk);

  return {
    root,
    bodyGroup,
    chassisLines,
    wheels,
    underglowMaterial,
    headlightGlow,
    taillightGlow,
    surfaceMeshes,
    disposables: { geometries, materials, textures },
  };
}
