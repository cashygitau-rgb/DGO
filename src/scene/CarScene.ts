import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RectAreaLightUniformsLib } from "three/addons/lights/RectAreaLightUniformsLib.js";
import { buildMercedes190E, type CarAssembly } from "./carGeometry";
import { buildWovenPhrases, type WovenPhrasesRig } from "./wovenPhrases";
import { STAGE_DEFS, TOTAL_PHRASES, type StageId } from "../data/languages";

export interface SceneSnapshot {
  elapsed: number;
  stage: StageId;
  phrasesShown: number;
  langsShown: number;
  progress: number;
  exploring: boolean;
}

const TOTAL_DURATION = STAGE_DEFS[STAGE_DEFS.length - 1].end; // 35s full cinematic intro

function getStageFromTime(t: number): StageId {
  for (let i = STAGE_DEFS.length - 1; i >= 0; i--) {
    if (t >= STAGE_DEFS[i].start) return STAGE_DEFS[i].id;
  }
  return "chassis";
}

// Reusable math objects (zero GC inside animation loop)
const _camGoal = new THREE.Vector3();
const _targetGoal = new THREE.Vector3();

export class CarSceneController {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private car: CarAssembly;
  private phrases: WovenPhrasesRig;
  private isSoftwareGl: boolean;
  private frameId = 0;
  private disposed = false;
  private clockStart = 0;
  private lastFrameTime = 0;
  private timelineTime = 0;
  private userInterruptedCamera = false;
  private cameraLerpActive = false;
  private onTick: (snap: SceneSnapshot) => void;
  private lastEmit = 0;
  private highlightedLang: number | null = null;
  private underglowLight: THREE.PointLight;
  private resizeObserver: ResizeObserver;
  private pendingPreset = false;
  private presetPos = new THREE.Vector3(4.3, 1.95, 4.95);
  private presetTarget = new THREE.Vector3(0, 0.72, 0.1);
  private contextLostHandler: (e: Event) => void;

  constructor(container: HTMLElement, onTick: (snap: SceneSnapshot) => void) {
    this.container = container;
    this.onTick = onTick;

    // Software WebGL guard (matches rendering cost without altering scene fidelity)
    this.isSoftwareGl = (() => {
      try {
        const probe = document.createElement("canvas");
        const gl = probe.getContext("webgl2");
        if (!gl) return true;
        const ext = gl.getExtension("WEBGL_debug_renderer_info");
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension("WEBGL_lose_context")?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return false;
      }
    })();

    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: "high-performance",
      alpha: false,
    });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setClearColor(0x06070a, 1);
    this.container.appendChild(this.renderer.domElement);

    this.contextLostHandler = (e: Event) => {
      e.preventDefault();
    };
    this.renderer.domElement.addEventListener("webglcontextlost", this.contextLostHandler, false);

    // Scene & horizon-matched fog
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x06070a);
    this.scene.fog = new THREE.FogExp2(0x06070a, 0.055);

    // Camera
    this.camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 80);
    this.camera.position.set(4.5, 2.25, 5.2);

    // Zero-dependency Studio Environment Reflection (RoomEnvironment)
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    // Balanced warm/cool studio lighting rig (≤ 3 shadow casters)
    const hemi = new THREE.HemisphereLight(0xd7e4ff, 0x101815, 0.55);
    this.scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff1dc, 2.35);
    keyLight.position.set(5.5, 7.2, 5.0);
    keyLight.castShadow = !this.isSoftwareGl;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 22;
    const d = 4.2;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    this.scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x88b4ff, 1.15);
    rimLight.position.set(-5.0, 4.0, -5.8);
    this.scene.add(rimLight);

    // Emerald underglow bounce light matching A$AP Rocky's custom 190E
    this.underglowLight = new THREE.PointLight(0x4be88c, 2.4, 5.8, 1.6);
    this.underglowLight.position.set(0, 0.25, 0.15);
    this.scene.add(this.underglowLight);

    // Studio Softboxes (RectAreaLight) for silky automotive clearcoat reflections (skip on SwiftShader)
    if (!this.isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const topStrip = new THREE.RectAreaLight(0xffffff, 2.4, 2.2, 5.2);
      topStrip.position.set(0, 4.1, 0.2);
      topStrip.lookAt(0, 0, 0);
      this.scene.add(topStrip);

      const goldAccentPanel = new THREE.RectAreaLight(0xffdfb0, 1.8, 2.4, 1.6);
      goldAccentPanel.position.set(-3.4, 1.8, 3.2);
      goldAccentPanel.lookAt(0, 0.65, 1.2);
      this.scene.add(goldAccentPanel);
    }

    // Build hero custom 1990 Mercedes-Benz 190E Evolution II
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.car = buildMercedes190E(maxAniso);
    this.scene.add(this.car.root);

    // Weave 22,186 glowing phrases right across the 190E Evo II surfaces
    this.phrases = buildWovenPhrases(this.car.surfaceMeshes);
    this.scene.add(this.phrases.group);

    // OrbitControls
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.06;
    this.controls.target.set(0, 0.72, 0.1);
    this.controls.minDistance = 2.6;
    this.controls.maxDistance = 12.5;
    this.controls.maxPolarAngle = Math.PI * 0.485;
    this.controls.minPolarAngle = 0.12;
    this.controls.enablePan = false;

    this.controls.addEventListener("start", () => {
      this.userInterruptedCamera = true;
      this.pendingPreset = false;
      this.cameraLerpActive = false;
    });

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    // ResizeObserver for clean container sizing
    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(this.container);

    this.clockStart = performance.now();
    this.lastFrameTime = this.clockStart;
    this.emitSnapshot(true);
    this.tick();
  }

  private handleResize() {
    if (this.disposed) return;
    const width = Math.max(this.container.clientWidth, 1);
    const height = Math.max(this.container.clientHeight, 1);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
    this.phrases.material.uniforms.uPixelRatio.value = this.isSoftwareGl
      ? 1
      : Math.min(window.devicePixelRatio || 1, 2);
  }

  public skipToExplore() {
    this.timelineTime = TOTAL_DURATION;
    this.goToOverview();
    this.emitSnapshot(true);
  }

  public replay() {
    this.timelineTime = 0;
    this.userInterruptedCamera = false;
    this.pendingPreset = false;
    this.highlightedLang = null;
    this.phrases.setHighlightedLanguage(null);
    this.emitSnapshot(true);
  }

  public jumpToStage(stageId: StageId) {
    const def = STAGE_DEFS.find((s) => s.id === stageId);
    if (!def) return;
    this.timelineTime = def.start + 0.15;
    this.userInterruptedCamera = false;
    this.pendingPreset = false;
    this.emitSnapshot(true);
  }

  public goToOverview() {
    this.presetPos.set(4.55, 2.0, 5.05);
    this.presetTarget.set(0, 0.72, 0.08);
    this.pendingPreset = true;
    this.cameraLerpActive = true;
  }

  public focusLanguage(langIndex: number | null) {
    this.highlightedLang = langIndex;
    this.phrases.setHighlightedLanguage(langIndex);
    if (langIndex !== null) {
      // Smoothly swing around to a flattering dramatic angle echoing the language
      const theta = ((langIndex * 1.17) % (Math.PI * 1.6)) - 0.35;
      const dist = 4.65;
      this.presetPos.set(Math.sin(theta) * dist, 1.55 + (langIndex % 3) * 0.25, Math.cos(theta) * dist);
      this.presetTarget.set(0, 0.72, 0.1);
      this.pendingPreset = true;
      this.cameraLerpActive = true;
    }
  }

  private emitSnapshot(force = false) {
    const now = performance.now();
    if (!force && now - this.lastEmit < 90) return;
    this.lastEmit = now;

    const t = Math.min(this.timelineTime, TOTAL_DURATION);
    const stage = getStageFromTime(t);
    const progress = THREE.MathUtils.clamp(t / TOTAL_DURATION, 0, 1);

    // Smooth count-up mirroring the visual weaving of the 190E
    const phraseCurve = THREE.MathUtils.clamp((t - 1.0) / 16.0, 0, 1);
    const eased = 1 - Math.pow(1 - phraseCurve, 2.2);
    const phrasesShown = Math.round(eased * TOTAL_PHRASES);
    const langsShown = Math.min(122, Math.round(Math.pow(phraseCurve, 0.85) * 122));

    this.onTick({
      elapsed: t,
      stage,
      phrasesShown,
      langsShown,
      progress,
      exploring: t >= TOTAL_DURATION - 0.2,
    });
  }

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== "function") {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private tick = () => {
    if (this.disposed) return;

    const now = performance.now();
    const delta = Math.min((now - this.lastFrameTime) / 1000, 0.08);
    this.lastFrameTime = now;
    const realElapsed = (now - this.clockStart) / 1000;

    if (this.timelineTime < TOTAL_DURATION) {
      this.timelineTime = Math.min(this.timelineTime + delta, TOTAL_DURATION);
    }
    const t = this.timelineTime;
    const stage = getStageFromTime(t);

    // 1. Animate 190E materialization phases
    // Wireframe blueprint strongest during chassis, then softly settles under bodywork
    const wireMat = this.car.chassisLines.material as THREE.LineBasicMaterial;
    if (t < 3.5) {
      wireMat.opacity = THREE.MathUtils.smoothstep(t, 0.0, 1.4) * 0.88;
    } else if (t < 8.5) {
      wireMat.opacity = THREE.MathUtils.lerp(0.88, 0.14, (t - 3.5) / 5.0);
    } else {
      wireMat.opacity = 0.08 + 0.04 * Math.sin(realElapsed * 1.4);
    }

    // Solid sculpted split-tone Mercedes 190E fades & rises smoothly in during `body` stage
    const bodyReveal = THREE.MathUtils.smoothstep(t, 2.2, 6.8);
    this.car.bodyGroup.visible = bodyReveal > 0.02;
    this.car.bodyGroup.scale.setScalar(0.96 + bodyReveal * 0.04);

    // Emerald underglow gently breathes underneath the car
    const underPulse = 0.78 + 0.22 * Math.sin(realElapsed * 1.9);
    this.car.underglowMaterial.opacity = THREE.MathUtils.smoothstep(t, 0.8, 4.0) * 0.82 * underPulse;
    this.underglowLight.intensity = THREE.MathUtils.smoothstep(t, 0.8, 4.0) * (2.2 + 0.55 * Math.sin(realElapsed * 1.9));

    // Gentle subtle showroom wheel sheen rotation only when still in chassis intro
    const phraseReveal = THREE.MathUtils.clamp((t - 0.8) / 14.5, 0, 1);
    const swirl = Math.max(0.25, 1.0 - phraseReveal * 0.75);
    this.phrases.update(realElapsed, phraseReveal, swirl, stage === "read" || this.highlightedLang !== null);

    // 2. Smooth cinematic camera choreography
    if (this.pendingPreset && this.cameraLerpActive) {
      this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, this.presetPos.x, 3.6, delta);
      this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, this.presetPos.y, 3.6, delta);
      this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, this.presetPos.z, 3.6, delta);
      this.controls.target.x = THREE.MathUtils.damp(this.controls.target.x, this.presetTarget.x, 3.6, delta);
      this.controls.target.y = THREE.MathUtils.damp(this.controls.target.y, this.presetTarget.y, 3.6, delta);
      this.controls.target.z = THREE.MathUtils.damp(this.controls.target.z, this.presetTarget.z, 3.6, delta);
      if (this.camera.position.distanceTo(this.presetPos) < 0.05) {
        this.pendingPreset = false;
        this.cameraLerpActive = false;
      }
    } else if (!this.userInterruptedCamera && t < TOTAL_DURATION) {
      // Scripted cinematic hero turntable moves
      if (t < 3.5) {
        // Low heroic front 3/4 showcasing gold grille & wireframe chassis
        const a = -0.35 + (t / 3.5) * 0.5;
        _camGoal.set(Math.sin(a) * 5.2, 1.45, Math.cos(a) * 5.4);
        _targetGoal.set(0, 0.62, 0.2);
      } else if (t < 7.5) {
        // Sweeping side glide revealing the iconic mid-split black/white livery & Evo II wing
        const p = (t - 3.5) / 4.0;
        const a = 0.15 + p * 1.45;
        _camGoal.set(Math.sin(a) * 5.3, 1.65 + p * 0.35, Math.cos(a) * 5.1);
        _targetGoal.set(0, 0.68, 0.0);
      } else if (t < 17.5) {
        // Elevated wrap-around orbiting as all 22,186 phrases cascade over the car
        const p = (t - 7.5) / 10.0;
        const a = 1.6 + p * 2.8;
        _camGoal.set(Math.sin(a) * 5.5, 2.25 - Math.sin(p * Math.PI) * 0.45, Math.cos(a) * 5.3);
        _targetGoal.set(0, 0.72, 0.0);
      } else {
        // Intimate read angle swinging slowly past front gold grille & white/black hood seam
        const p = (t - 17.5) / (TOTAL_DURATION - 17.5);
        const a = 4.4 + p * 2.55;
        _camGoal.set(Math.sin(a) * 4.85, 1.72, Math.cos(a) * 4.95);
        _targetGoal.set(0, 0.72, 0.05);
      }

      this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, _camGoal.x, 2.4, delta);
      this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, _camGoal.y, 2.4, delta);
      this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, _camGoal.z, 2.4, delta);
      this.controls.target.x = THREE.MathUtils.damp(this.controls.target.x, _targetGoal.x, 2.8, delta);
      this.controls.target.y = THREE.MathUtils.damp(this.controls.target.y, _targetGoal.y, 2.8, delta);
      this.controls.target.z = THREE.MathUtils.damp(this.controls.target.z, _targetGoal.z, 2.8, delta);
    } else if (!this.userInterruptedCamera && t >= TOTAL_DURATION && !this.isSoftwareGl) {
      // Very gentle slow gallery drift once in forever/explore mode
      const driftAngle = realElapsed * 0.06;
      const r = this.camera.position.length();
      if (r > 3.2 && r < 9.5) {
        const curAz = Math.atan2(this.camera.position.x, this.camera.position.z);
        const nextAz = curAz + delta * 0.085;
        const horiz = Math.hypot(this.camera.position.x, this.camera.position.z);
        this.camera.position.x = Math.sin(nextAz) * horiz;
        this.camera.position.z = Math.cos(nextAz) * horiz;
        void driftAngle;
      }
    }

    this.controls.update();
    this.renderer.render(this.scene, this.camera);
    this.emitSnapshot(false);

    if (this.isSoftwareGl) this.afterDraw(this.tick);
    else this.frameId = requestAnimationFrame(this.tick);
  };

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.frameId);
    this.resizeObserver.disconnect();
    this.renderer.domElement.removeEventListener("webglcontextlost", this.contextLostHandler);
    this.controls.dispose();
    this.phrases.dispose();
    this.car.disposables.geometries.forEach((g) => g.dispose());
    this.car.disposables.materials.forEach((m) => m.dispose());
    this.car.disposables.textures.forEach((t) => t.dispose());
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
