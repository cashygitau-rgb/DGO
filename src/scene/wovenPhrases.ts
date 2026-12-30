import * as THREE from "three";
import { LANGUAGES, TOTAL_PHRASES, type LanguagePhrase } from "../data/languages";

export interface WovenPhrasesRig {
  group: THREE.Group;
  points: THREE.Points;
  material: THREE.ShaderMaterial;
  focusRing: THREE.LineLoop;
  focusMaterial: THREE.LineBasicMaterial;
  orbitSprites: Array<{
    sprite: THREE.Sprite;
    angle: number;
    radius: number;
    height: number;
    speed: number;
    tilt: number;
    langIndex: number;
  }>;
  setHighlightedLanguage: (langIndex: number | null) => void;
  update: (elapsed: number, revealProgress: number, swirlStrength: number, activeRead: boolean) => void;
  dispose: () => void;
}

function createSoftGlowSprite(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2
  );
  grad.addColorStop(0.0, "rgba(255,255,255,1)");
  grad.addColorStop(0.28, "rgba(255,255,255,0.85)");
  grad.addColorStop(0.65, "rgba(255,255,255,0.22)");
  grad.addColorStop(1.0, "rgba(255,255,255,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPhraseSpriteTexture(phrase: LanguagePhrase, isHighlight: boolean): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 112;
  const ctx = canvas.getContext("2d")!;

  ctx.clearRect(0, 0, 512, 112);

  // Clean subtle hairline whisper (no bulky boxes)
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  // Soft shadow halo for legibility over dark studio and pearl car
  ctx.shadowColor = isHighlight ? "rgba(229,185,91,0.9)" : "rgba(0,0,0,0.85)";
  ctx.shadowBlur = isHighlight ? 14 : 8;

  ctx.fillStyle = isHighlight ? "#ffe39a" : "#f4f2ec";
  ctx.font = "600 32px 'Noto Sans', 'Plus Jakarta Sans', sans-serif";
  const main = phrase.forever.length > 26 ? phrase.forever.slice(0, 26) + "…" : phrase.forever;
  ctx.fillText(main, 256, 40);

  ctx.shadowBlur = 4;
  ctx.fillStyle = isHighlight ? "#63f09d" : "rgba(229, 185, 91, 0.88)";
  ctx.font = "500 20px 'JetBrains Mono', 'Noto Sans', monospace";
  const sub = `${phrase.lang}  ·  ${phrase.love}`;
  ctx.fillText(sub.length > 36 ? sub.slice(0, 36) + "…" : sub, 256, 78);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Fast seeded PRNG so the sculpted car constellation looks intentional every load
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface TriangleSample {
  ax: number;
  ay: number;
  az: number;
  bx: number;
  by: number;
  bz: number;
  cx: number;
  cy: number;
  cz: number;
  area: number;
  cumArea: number;
}

function sampleSurfaceTriangles(meshes: THREE.Mesh[]): {
  tris: TriangleSample[];
  totalArea: number;
} {
  const tris: TriangleSample[] = [];
  let totalArea = 0;

  const vA = new THREE.Vector3();
  const vB = new THREE.Vector3();
  const vC = new THREE.Vector3();
  const e1 = new THREE.Vector3();
  const e2 = new THREE.Vector3();
  const cross = new THREE.Vector3();
  const mat = new THREE.Matrix4();

  for (const mesh of meshes) {
    mesh.updateMatrixWorld(true);
    mat.copy(mesh.matrixWorld);
    const geo = mesh.geometry;
    const pos = geo.getAttribute("position");
    if (!pos) continue;
    const index = geo.getIndex();
    const triCount = index ? index.count / 3 : pos.count / 3;

    for (let i = 0; i < triCount; i++) {
      const i0 = index ? index.getX(i * 3) : i * 3;
      const i1 = index ? index.getX(i * 3 + 1) : i * 3 + 1;
      const i2 = index ? index.getX(i * 3 + 2) : i * 3 + 2;

      vA.fromBufferAttribute(pos, i0).applyMatrix4(mat);
      vB.fromBufferAttribute(pos, i1).applyMatrix4(mat);
      vC.fromBufferAttribute(pos, i2).applyMatrix4(mat);

      e1.subVectors(vB, vA);
      e2.subVectors(vC, vA);
      cross.crossVectors(e1, e2);
      const area = cross.length() * 0.5;
      if (area <= 0.0001) continue;

      totalArea += area;
      tris.push({
        ax: vA.x,
        ay: vA.y,
        az: vA.z,
        bx: vB.x,
        by: vB.y,
        bz: vB.z,
        cx: vC.x,
        cy: vC.y,
        cz: vC.z,
        area,
        cumArea: totalArea,
      });
    }
  }

  return { tris, totalArea };
}

function findTriangle(tris: TriangleSample[], target: number): TriangleSample {
  let lo = 0;
  let hi = tris.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (tris[mid].cumArea < target) lo = mid + 1;
    else hi = mid;
  }
  return tris[lo];
}

export function buildWovenPhrases(surfaceMeshes: THREE.Mesh[]): WovenPhrasesRig {
  const group = new THREE.Group();
  const rand = mulberry32(12122025); // anniversary seed: 12 December 2025!

  const { tris, totalArea } = sampleSurfaceTriangles(surfaceMeshes);

  const count = TOTAL_PHRASES; // Exact 22,186 phrases woven!
  const positions = new Float32Array(count * 3);
  const startPositions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const seeds = new Float32Array(count);
  const sizes = new Float32Array(count);
  const langIds = new Float32Array(count);

  const cWhite = new THREE.Color(0xf6f5ef);
  const cGold = new THREE.Color(0xe5b95b);
  const cEmerald = new THREE.Color(0x4be88c);
  const cRose = new THREE.Color(0xd94a64);
  const cSilver = new THREE.Color(0xaec2d8);
  const tmpColor = new THREE.Color();

  const surfaceCount = Math.floor(count * 0.84); // 84% tightly hugging the 190E Evo II body
  for (let i = 0; i < count; i++) {
    let x = 0;
    let y = 0;
    let z = 0;

    if (i < surfaceCount && tris.length > 0) {
      const tri = findTriangle(tris, rand() * totalArea);
      let u = rand();
      let v = rand();
      if (u + v > 1) {
        u = 1 - u;
        v = 1 - v;
      }
      const w = 1 - u - v;
      x = tri.ax * w + tri.bx * u + tri.cx * v;
      y = tri.ay * w + tri.by * u + tri.cy * v;
      z = tri.az * w + tri.bz * u + tri.cz * v;

      // Very tiny hover offset so glowing phrases shimmer just off the clearcoat
      const hover = 0.012 + rand() * 0.025;
      x += (x >= 0 ? 1 : -1) * hover * 0.45;
      y += hover * 0.65;
    } else {
      // Aerodynamic wind-tunnel streamline halo swirling gracefully past the 190E Evo II
      const lane = rand();
      if (lane < 0.35) {
        // Underbody emerald slipstream vortex
        const t = rand() * Math.PI * 2;
        const r = 1.15 + rand() * 2.1;
        x = Math.cos(t) * r * 0.88;
        z = Math.sin(t) * r * 1.48;
        y = 0.05 + rand() * 0.16;
      } else {
        // Over-roof / rear wing airflow ribbon
        z = -3.4 + rand() * 6.8;
        x = (rand() - 0.5) * 3.1;
        const arch = Math.exp(-z * z * 0.22);
        y = 0.35 + arch * 1.28 + rand() * 0.55;
      }
    }

    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;

    // Swirl origin position (galaxy around the car that converges into the 190E!)
    const theta = rand() * Math.PI * 2;
    const radius = 2.6 + rand() * 4.8;
    const sy = 0.2 + rand() * 3.2;
    startPositions[i * 3] = Math.cos(theta) * radius;
    startPositions[i * 3 + 1] = sy;
    startPositions[i * 3 + 2] = Math.sin(theta) * radius * 1.18;

    // Split-tone A$AP Rocky 190E color encoding right in the 22,186 woven phrases
    const isGrilleZone = z > 1.98 && Math.abs(x) < 0.45 && y > 0.35 && y < 0.82;
    const isTaillightZone = z < -1.95 && y > 0.55 && y < 0.85 && Math.abs(x) > 0.25;
    const isUnderglowZone = y < 0.22;
    const isCenterSeam = Math.abs(x) < 0.05 && y > 0.2 && z > -2.1 && z < 2.15;

    if (isCenterSeam || isGrilleZone) {
      tmpColor.copy(cGold).lerp(cWhite, rand() * 0.25);
    } else if (isUnderglowZone) {
      tmpColor.copy(cEmerald).lerp(cWhite, rand() * 0.15);
    } else if (isTaillightZone) {
      tmpColor.copy(cRose).lerp(cGold, rand() * 0.22);
    } else if (x >= 0) {
      // Right half: pearl white with warm champagne gold glints
      tmpColor.copy(cWhite).lerp(cGold, rand() * 0.32);
    } else {
      // Left half: cool dark-silver & emerald/gold glints hugging the satin black paint
      tmpColor.copy(rand() < 0.26 ? cEmerald : rand() < 0.58 ? cGold : cSilver);
    }

    colors[i * 3] = tmpColor.r;
    colors[i * 3 + 1] = tmpColor.g;
    colors[i * 3 + 2] = tmpColor.b;

    seeds[i] = rand();
    sizes[i] = i < surfaceCount ? 1.0 + rand() * 1.65 : 1.3 + rand() * 2.1;
    langIds[i] = i % LANGUAGES.length;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aStart", new THREE.BufferAttribute(startPositions, 3));
  geometry.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
  geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
  geometry.setAttribute("aLangId", new THREE.BufferAttribute(langIds, 1));

  const glowTex = createSoftGlowSprite();

  const material = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uReveal: { value: 0 },
      uSwirl: { value: 1 },
      uHighlightLang: { value: -1 },
      uActiveRead: { value: 0 },
      uSprite: { value: glowTex },
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
    },
    vertexShader: `
      attribute vec3 aStart;
      attribute vec3 aColor;
      attribute float aSeed;
      attribute float aSize;
      attribute float aLangId;

      uniform float uTime;
      uniform float uReveal;
      uniform float uSwirl;
      uniform float uHighlightLang;
      uniform float uActiveRead;
      uniform float uPixelRatio;

      varying vec3 vColor;
      varying float vAlpha;

      void main() {
        float stagger = clamp((uReveal * 1.38) - (aSeed * 0.38), 0.0, 1.0);
        float ease = 1.0 - pow(1.0 - stagger, 3.0);

        // Gentle orbital swirl while phrases converge onto the 190E silhouette
        float ang = (1.0 - ease) * 1.9 + uSwirl * 0.06 * sin(uTime * 0.6 + aSeed * 6.2831);
        float ca = cos(ang);
        float sa = sin(ang);
        vec3 rotatedStart = vec3(
          aStart.x * ca - aStart.z * sa,
          aStart.y,
          aStart.x * sa + aStart.z * ca
        );

        vec3 pos = mix(rotatedStart, position, ease);

        // Sweeping wind-tunnel shimmer wave from front bumper (+Z) to rear Evo II wing (-Z)
        float wave = sin(pos.z * 1.8 - uTime * 2.1 + aSeed * 6.2831);
        float breathe = 0.008 * wave * (0.4 + uActiveRead * 0.6);
        pos.y += breathe;

        // Highlight specific searched/spotlighted language across the 22,186 phrases!
        float isHL = step(abs(aLangId - uHighlightLang), 0.35) * step(-0.5, uHighlightLang);
        float pulse = 0.72 + 0.28 * sin(uTime * 4.5 + aSeed * 12.0);

        vec3 goldBoost = vec3(1.0, 0.88, 0.48);
        vColor = mix(aColor, goldBoost, isHL * 0.85);
        vColor *= (0.85 + 0.25 * wave * 0.5 + isHL * 0.9);

        float baseAlpha = smoothstep(0.0, 0.22, stagger) * (0.42 + 0.45 * pulse);
        float dimOthers = mix(1.0, 0.48, step(-0.5, uHighlightLang) * (1.0 - isHL));
        vAlpha = baseAlpha * dimOthers + isHL * 0.65;

        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        gl_Position = projectionMatrix * mvPosition;

        float dist = max(1.2, -mvPosition.z);
        float ptSize = aSize * (22.0 / dist) * uPixelRatio;
        ptSize *= (1.0 + isHL * 1.65);
        gl_PointSize = clamp(ptSize, 1.2, 18.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D uSprite;
      varying vec3 vColor;
      varying float vAlpha;

      void main() {
        vec4 tex = texture2D(uSprite, gl_PointCoord);
        float a = tex.a * vAlpha;
        if (a < 0.02) discard;
        gl_FragColor = vec4(vColor * tex.rgb, a);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;
  points.renderOrder = 3;
  group.add(points);

  // Subtle emerald/gold focus ring sweeping gently around the car on floor level
  const ringPts: THREE.Vector3[] = [];
  const segs = 128;
  for (let i = 0; i < segs; i++) {
    const a = (i / segs) * Math.PI * 2;
    ringPts.push(new THREE.Vector3(Math.cos(a) * 1.82, 0.04, Math.sin(a) * 2.86));
  }
  const ringGeo = new THREE.BufferGeometry().setFromPoints(ringPts);
  const focusMaterial = new THREE.LineBasicMaterial({
    color: 0xe5b95b,
    transparent: true,
    opacity: 0.45,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const focusRing = new THREE.LineLoop(ringGeo, focusMaterial);
  group.add(focusRing);

  // Orbiting live native-script phrase ribbons ("Always and forever · I love you")
  const featuredIndices = [
    0, 1, 2, 3, 8, 9, 10, 14, 15, 16, 19, 20, 21, 22, 24, 27, 31, 50, 80, 92, 96, 102, 103, 118,
  ];
  const spriteTextures: THREE.CanvasTexture[] = [];
  const spriteMaterials: THREE.SpriteMaterial[] = [];
  const orbitSprites: WovenPhrasesRig["orbitSprites"] = [];

  featuredIndices.forEach((langIdx, idx) => {
    const phrase = LANGUAGES[langIdx % LANGUAGES.length];
    const isHighlight = idx % 4 === 0;
    const tex = createPhraseSpriteTexture(phrase, isHighlight);
    spriteTextures.push(tex);

    const smat = new THREE.SpriteMaterial({
      map: tex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    spriteMaterials.push(smat);

    const sprite = new THREE.Sprite(smat);
    sprite.scale.set(1.52, 0.34, 1);
    group.add(sprite);

    orbitSprites.push({
      sprite,
      angle: (idx / featuredIndices.length) * Math.PI * 2,
      radius: 2.35 + (idx % 3) * 0.48,
      height: 0.72 + (idx % 4) * 0.44,
      speed: 0.1 + (idx % 5) * 0.018,
      tilt: (idx % 2 === 0 ? 1 : -1) * 0.12,
      langIndex: langIdx,
    });
  });

  let activeHighlight: number | null = null;

  return {
    group,
    points,
    material,
    focusRing,
    focusMaterial,
    orbitSprites,
    setHighlightedLanguage(langIndex: number | null) {
      activeHighlight = langIndex;
      material.uniforms.uHighlightLang.value = langIndex === null ? -1 : langIndex;
      focusMaterial.color.setHex(langIndex === null ? 0xe5b95b : 0x4be88c);
    },
    update(elapsed: number, revealProgress: number, swirlStrength: number, activeRead: boolean) {
      material.uniforms.uTime.value = elapsed;
      material.uniforms.uReveal.value = revealProgress;
      material.uniforms.uSwirl.value = swirlStrength;
      material.uniforms.uActiveRead.value = activeRead ? 1 : 0;

      // Subtle breathing on focus ring
      focusMaterial.opacity =
        (activeHighlight !== null ? 0.78 : 0.32) * (0.75 + 0.25 * Math.sin(elapsed * 2.2));
      const ringScale = 1 + 0.015 * Math.sin(elapsed * 1.4);
      focusRing.scale.set(ringScale, 1, ringScale);

      // Update orbiting native-script phrase sprites
      const spriteVisibility = THREE.MathUtils.smoothstep(revealProgress, 0.42, 0.92);
      for (let i = 0; i < orbitSprites.length; i++) {
        const os = orbitSprites[i];
        const a = os.angle + elapsed * os.speed;
        const x = Math.cos(a) * os.radius * 0.9;
        const z = Math.sin(a) * os.radius * 1.28;
        const y = os.height + Math.sin(elapsed * 0.8 + i) * 0.12 + x * os.tilt;
        os.sprite.position.set(x, y, z);

        const frontBoost = THREE.MathUtils.clamp((z + 3.0) / 6.0, 0.28, 1.0);
        const matchHL = activeHighlight !== null && os.langIndex === activeHighlight;
        const dim = activeHighlight !== null && !matchHL ? 0.22 : 1.0;
        const targetOpacity = spriteVisibility * frontBoost * (matchHL ? 1.0 : 0.62) * dim;
        (os.sprite.material as THREE.SpriteMaterial).opacity = targetOpacity;
      }
    },
    dispose() {
      geometry.dispose();
      material.dispose();
      glowTex.dispose();
      ringGeo.dispose();
      focusMaterial.dispose();
      spriteTextures.forEach((t) => t.dispose());
      spriteMaterials.forEach((m) => m.dispose());
    },
  };
}
