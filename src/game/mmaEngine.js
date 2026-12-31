import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { RectAreaLightUniformsLib } from "three/addons/lights/RectAreaLightUniformsLib.js";
import { Reflector } from "three/addons/objects/Reflector.js";
import {
  createCanvasMatTexture,
  createChainLinkTexture,
  createContactShadowTexture,
  createLeatherNormalMap,
  createMuscleNormalMap,
  createShortsMap,
  createSkinAoMap,
  createSkinMap,
  createSkinRoughnessMap,
  createSoftGlowTexture
} from "./mmaTextures";
import { MmaAudio } from "./mmaAudio";
import { MmaCommentary } from "./mmaCommentary";
const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _dummy = new THREE.Object3D();
function detectSoftwareGl() {
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    if (!gl) return true;
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}
const CLOUD_SKY_VERT = (
  /* glsl */
  `
  varying vec3 vWorldPos;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`
);
const CLOUD_SKY_FRAG = (
  /* glsl */
  `
  uniform float uTime;
  uniform vec3 uZenith;
  uniform vec3 uHorizon;
  uniform vec3 uSunColor;
  uniform vec3 uSunDir;
  varying vec3 vWorldPos;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }
  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p *= 2.04;
      a *= 0.5;
    }
    return v;
  }
  void main() {
    vec3 dir = normalize(vWorldPos);
    float h = clamp(dir.y, 0.0, 1.0);
    vec3 sky = mix(uHorizon, uZenith, pow(h, 0.55));

    // Golden-hour sun disc & atmospheric scattering halo
    float sunAmt = max(dot(dir, normalize(uSunDir)), 0.0);
    sky += uSunColor * pow(sunAmt, 12.0) * 0.45;
    sky += uSunColor * smoothstep(0.996, 0.999, sunAmt) * 1.4;

    // Volumetric layered drifting clouds
    if (dir.y > 0.03) {
      vec2 uv = dir.xz / (dir.y + 0.18) * 1.85 + vec2(uTime * 0.018, uTime * 0.008);
      float c = fbm(uv);
      float c2 = fbm(uv * 2.1 - uTime * 0.01);
      float cloud = smoothstep(0.46, 0.78, c * 0.75 + c2 * 0.25);
      vec3 cloudDark = mix(uHorizon * 0.55, vec3(0.28, 0.22, 0.30), 0.5);
      vec3 cloudLit = mix(uSunColor, vec3(1.0, 0.92, 0.8), 0.42);
      vec3 cloudCol = mix(cloudDark, cloudLit, smoothstep(0.3, 0.85, sunAmt * 0.8 + c2 * 0.45));
      sky = mix(sky, cloudCol, cloud * smoothstep(0.03, 0.24, dir.y) * 0.82);
    }

    gl_FragColor = vec4(sky, 1.0);
  }
`
);
export class MmaEngine {
  container;
  onHudUpdate;
  audio = new MmaAudio();
  commentary = new MmaCommentary();
  renderer;
  scene;
  camera;
  composer = null;
  bloomPass = null;
  skyUniforms = null;
  isSoftwareGl;
  quality;
  arena;
  aiVsAi;
  p1;
  p2;
  particles = [];
  fogSprites = [];
  dustMotes = null;
  crowdMesh = null;
  crowdExcite = 0;
  flashLights = [];
  walkoutSpot;
  glowTex;
  shadowTex;
  normalMap;
  skinRoughMap;
  skinAoMap;
  leatherNormalMap;
  phase = "walkout";
  walkoutT = 0;
  round = 1;
  roundTime = 90;
  hitStop = 0;
  shake = 0;
  banner = "";
  bannerT = 0;
  lastCommentary = null;
  winnerName = "";
  method = "";
  hudAcc = 0;
  elapsed = 0;
  keys = /* @__PURE__ */ new Set();
  queuedMove = null;
  frameId = 0;
  disposed = false;
  lastTs = 0;
  fovTarget = 46;
  arenaRadius = 4.65;
  disposables = [];
  constructor(opts) {
    this.container = opts.container;
    this.onHudUpdate = opts.onHudUpdate;
    this.arena = opts.arena;
    this.quality = opts.quality;
    this.aiVsAi = opts.aiVsAi;
    this.isSoftwareGl = detectSoftwareGl();
    const width = Math.max(320, this.container.clientWidth);
    const height = Math.max(240, this.container.clientHeight);
    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl && this.quality !== "school-fast",
      powerPreference: "high-performance"
    });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(this.getTargetPixelRatio());
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = this.arena === "backyard-brawl" ? 1.16 : 1.12;
    this.renderer.shadowMap.enabled = !this.isSoftwareGl && this.quality !== "school-fast";
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.container.appendChild(this.renderer.domElement);
    this.renderer.domElement.addEventListener("webglcontextlost", this.handleContextLost, false);
    this.scene = new THREE.Scene();
    const isGarden = this.arena === "grand-garden";
    const bgHex = isGarden ? 461588 : 2760488;
    this.scene.background = new THREE.Color(bgHex);
    this.scene.fog = new THREE.FogExp2(bgHex, isGarden ? 0.028 : 0.024);
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environment = envTex;
    this.disposables.push(envTex);
    pmrem.dispose();
    this.camera = new THREE.PerspectiveCamera(46, width / height, 0.1, 160);
    this.camera.position.set(0, 2.35, 9.2);
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.glowTex = createSoftGlowTexture();
    this.shadowTex = createContactShadowTexture();
    this.normalMap = createMuscleNormalMap(maxAniso);
    this.skinRoughMap = createSkinRoughnessMap(maxAniso);
    this.skinAoMap = createSkinAoMap(maxAniso);
    this.leatherNormalMap = createLeatherNormalMap(maxAniso);
    this.disposables.push(
      this.glowTex,
      this.shadowTex,
      this.normalMap,
      this.skinRoughMap,
      this.skinAoMap,
      this.leatherNormalMap
    );
    this.setupSkyDome(isGarden);
    this.setupLighting(isGarden);
    this.buildArena(isGarden, maxAniso);
    this.setupAtmosphereParticles(isGarden);
    this.p1 = this.buildFighter(opts.p1, -1.65, 0, maxAniso);
    this.p2 = this.buildFighter(opts.p2, 1.65, 0, maxAniso);
    this.scene.add(this.p1.root, this.p2.root);
    if (!this.isSoftwareGl && this.quality !== "school-fast") {
      this.setupComposer(width, height);
      this.renderer.compile(this.scene, this.camera);
    }
    this.beginWalkout();
    window.addEventListener("resize", this.handleResize);
    window.addEventListener("keydown", this.handleKeyDown);
    window.addEventListener("keyup", this.handleKeyUp);
    this.lastTs = performance.now();
    this.tick();
  }
  getTargetPixelRatio() {
    if (this.isSoftwareGl || this.quality === "school-fast") return 1;
    if (this.quality === "balanced") return Math.min(window.devicePixelRatio, 1.5);
    return Math.min(window.devicePixelRatio, 2);
  }
  setupComposer(width, height) {
    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloomPass = new UnrealBloomPass(
      new THREE.Vector2(Math.max(1, Math.floor(width / 2)), Math.max(1, Math.floor(height / 2))),
      this.arena === "backyard-brawl" ? 0.34 : 0.44,
      0.48,
      0.84
    );
    this.composer.addPass(this.bloomPass);
  }
  setQuality(q) {
    this.quality = q;
    this.renderer.setPixelRatio(this.getTargetPixelRatio());
    this.renderer.shadowMap.enabled = !this.isSoftwareGl && q !== "school-fast";
    if (!this.isSoftwareGl && q !== "school-fast" && !this.composer) {
      this.setupComposer(this.container.clientWidth, this.container.clientHeight);
    }
    if (this.bloomPass) this.bloomPass.enabled = !this.isSoftwareGl && q !== "school-fast";
    this.handleResize();
  }
  setMuted(m) {
    this.audio.setMuted(m);
    if (m) this.commentary.stopVoice();
    else if (this.phase === "walkout") this.audio.startWalkoutSong();
  }
  setVoiceEnabled(v) {
    this.commentary.voiceEnabled = v;
    if (!v) this.commentary.stopVoice();
  }
  skipWalkout() {
    if (this.phase !== "walkout") return;
    this.finishWalkout();
  }
  triggerAction(action) {
    this.audio.unlock();
    if (this.phase === "walkout") return;
    this.queuedMove = action;
  }
  restartMatch() {
    this.audio.unlock();
    this.round = 1;
    this.roundTime = 90;
    this.hitStop = 0;
    this.shake = 0;
    this.winnerName = "";
    this.method = "";
    this.p1.hp = 100;
    this.p2.hp = 100;
    this.p1.stamina = 100;
    this.p2.stamina = 100;
    this.p1.points = 0;
    this.p2.points = 0;
    this.p1.combo = 0;
    this.p2.combo = 0;
    this.p1.action = "idle";
    this.p2.action = "idle";
    this.p1.root.rotation.set(0, Math.PI / 2, 0);
    this.p2.root.rotation.set(0, -Math.PI / 2, 0);
    this.p1.x = -1.65;
    this.p1.z = 0;
    this.p2.x = 1.65;
    this.p2.z = 0;
    this.beginWalkout();
  }
  emitCommentary(event, fighterName, force = false) {
    const line = this.commentary.speak(event, fighterName, force);
    if (line) this.lastCommentary = line;
  }
  beginWalkout() {
    this.phase = "walkout";
    this.walkoutT = 0;
    this.banner = "MAIN EVENT WALKOUT";
    this.bannerT = 2.8;
    this.p1.x = -8.2;
    this.p1.z = 0;
    this.p1.walkoutSash.visible = true;
    this.p2.x = 1.85;
    this.p2.z = 0;
    this.p2.walkoutSash.visible = false;
    this.audio.startWalkoutSong();
    this.emitCommentary("walkout", this.p1.profile.name, true);
    this.pushHud();
  }
  finishWalkout() {
    this.phase = "fight";
    this.audio.stopWalkoutSong();
    this.audio.startCrowdBed(0.036);
    this.p1.x = -1.55;
    this.p1.z = 0;
    this.p2.x = 1.55;
    this.p2.z = 0;
    this.p1.walkoutSash.visible = false;
    this.p2.walkoutSash.visible = false;
    this.banner = "ROUND 1 \xB7 FIGHT!";
    this.bannerT = 1.6;
    this.audio.playBell();
    this.emitCommentary("fightStart", void 0, true);
    this.pushHud();
  }
  /** Volumetric cloud sky dome for Golden Hour Backyard Brawl & moody arena ceiling for Grand Garden */
  setupSkyDome(isGarden) {
    const skyGeo = new THREE.SphereGeometry(78, 32, 18);
    this.skyUniforms = { uTime: { value: 0 } };
    const skyMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: this.skyUniforms.uTime,
        uZenith: { value: new THREE.Color(isGarden ? 329748 : 1780562) },
        uHorizon: { value: new THREE.Color(isGarden ? 1054765 : 14252862) },
        uSunColor: { value: new THREE.Color(isGarden ? 3718648 : 16763764) },
        uSunDir: { value: new THREE.Vector3(isGarden ? 0.1 : -0.65, isGarden ? 0.85 : 0.22, -0.75) }
      },
      vertexShader: CLOUD_SKY_VERT,
      fragmentShader: CLOUD_SKY_FRAG,
      side: THREE.BackSide,
      depthWrite: false
    });
    const dome = new THREE.Mesh(skyGeo, skyMat);
    this.scene.add(dome);
    this.disposables.push(skyGeo, skyMat);
  }
  /** Multi-bounce Global-Illumination-style lighting rig + RectAreaLight softboxes + Golden Hour key */
  setupLighting(isGarden) {
    const hemi = new THREE.HemisphereLight(
      isGarden ? 8172543 : 16638643,
      isGarden ? 2892314 : 6045222,
      isGarden ? 0.72 : 0.92
    );
    this.scene.add(hemi);
    const key = new THREE.DirectionalLight(isGarden ? 16773332 : 16762493, isGarden ? 2.25 : 2.65);
    key.position.set(isGarden ? 3.8 : -7.5, isGarden ? 11 : 6.2, isGarden ? 4.8 : 4.2);
    key.castShadow = !this.isSoftwareGl && this.quality !== "school-fast";
    const smSize = this.quality === "high" ? 2048 : 1024;
    key.shadow.mapSize.set(smSize, smSize);
    key.shadow.camera.near = 1;
    key.shadow.camera.far = 30;
    key.shadow.camera.left = -8.5;
    key.shadow.camera.right = 8.5;
    key.shadow.camera.top = 8.5;
    key.shadow.camera.bottom = -8.5;
    key.shadow.bias = -4e-4;
    key.shadow.normalBias = 0.02;
    this.scene.add(key);
    const rimLeft = new THREE.DirectionalLight(isGarden ? 3718648 : 16757575, 1.55);
    rimLeft.position.set(-7.5, 4.5, -5.5);
    this.scene.add(rimLeft);
    const rimRight = new THREE.DirectionalLight(isGarden ? 16096779 : 6333946, 1.25);
    rimRight.position.set(7.5, 4.2, -4.5);
    this.scene.add(rimRight);
    const bounceFill = new THREE.DirectionalLight(isGarden ? 13940885 : 15902298, 0.45);
    bounceFill.position.set(0, -4, 4);
    this.scene.add(bounceFill);
    if (!this.isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const softA = new THREE.RectAreaLight(isGarden ? 16774624 : 16764808, 2.2, 6, 3);
      softA.position.set(0, 6.8, 1.8);
      softA.lookAt(0, 0, 0);
      this.scene.add(softA);
    }
    this.walkoutSpot = new THREE.SpotLight(16774358, 32, 32, Math.PI / 5, 0.55, 1.25);
    this.walkoutSpot.position.set(-5.5, 8.8, 2.8);
    this.scene.add(this.walkoutSpot);
    this.scene.add(this.walkoutSpot.target);
    for (let i = 0; i < 2; i++) {
      const p = new THREE.PointLight(i === 0 ? 16498468 : 9684477, isGarden ? 2.4 : 4.8, 18);
      p.position.set(i === 0 ? -4.2 : 4.2, 4.8, -4.2);
      this.scene.add(p);
      this.flashLights.push(p);
    }
  }
  buildArena(isGarden, maxAniso) {
    const matTex = createCanvasMatTexture(this.arena, maxAniso);
    this.disposables.push(matTex.map, matTex.roughnessMap, matTex.normalMap);
    const outerGeo = new THREE.CircleGeometry(72, 32);
    const outerMat = new THREE.MeshStandardMaterial({
      color: isGarden ? 725021 : 2503458,
      roughness: 0.94,
      metalness: 0.04
    });
    const outer = new THREE.Mesh(outerGeo, outerMat);
    outer.rotation.x = -Math.PI / 2;
    outer.position.y = -0.58;
    outer.receiveShadow = true;
    this.scene.add(outer);
    this.disposables.push(outerGeo, outerMat);
    const platGeo = new THREE.CylinderGeometry(5.55, 5.75, 0.58, 8);
    const platMat = new THREE.MeshStandardMaterial({
      color: isGarden ? 1449e3 : 4535590,
      roughness: 0.68,
      metalness: 0.22
    });
    const plat = new THREE.Mesh(platGeo, platMat);
    plat.rotation.y = Math.PI / 8;
    plat.position.y = -0.29;
    plat.receiveShadow = true;
    this.scene.add(plat);
    this.disposables.push(platGeo, platMat);
    const useReflector = !this.isSoftwareGl && this.quality === "high";
    if (useReflector) {
      const reflGeo = new THREE.CircleGeometry(5.32, 8);
      const reflector = new Reflector(reflGeo, {
        clipBias: 3e-3,
        textureWidth: 512,
        textureHeight: 512,
        color: isGarden ? 5594216 : 7037010
      });
      reflector.rotation.x = -Math.PI / 2;
      reflector.rotation.z = Math.PI / 8;
      reflector.position.y = -8e-3;
      this.scene.add(reflector);
      this.disposables.push(reflGeo);
    }
    const matGeo = new THREE.CylinderGeometry(5.38, 5.38, 0.02, 8);
    const matMat = new THREE.MeshPhysicalMaterial({
      map: matTex.map,
      roughnessMap: matTex.roughnessMap,
      normalMap: matTex.normalMap,
      normalScale: new THREE.Vector2(0.42, 0.42),
      roughness: 0.72,
      metalness: 0.04,
      clearcoat: useReflector ? 0.35 : 0.22,
      clearcoatRoughness: 0.38,
      transparent: useReflector,
      opacity: useReflector ? 0.84 : 1,
      polygonOffset: true,
      polygonOffsetFactor: -1
    });
    const matMesh = new THREE.Mesh(matGeo, matMat);
    matMesh.rotation.y = Math.PI / 8;
    matMesh.position.y = -2e-3;
    matMesh.receiveShadow = true;
    this.scene.add(matMesh);
    this.disposables.push(matGeo, matMat);
    const chainTex = createChainLinkTexture(maxAniso);
    this.disposables.push(chainTex);
    const postGeo = new THREE.CylinderGeometry(0.115, 0.115, 1.98, 12);
    const railGeo = new THREE.CylinderGeometry(0.058, 0.058, 4.18, 10);
    const fenceMat = new THREE.MeshStandardMaterial({
      map: chainTex,
      alphaTest: 0.32,
      side: THREE.DoubleSide,
      color: isGarden ? 9741240 : 10592682,
      roughness: 0.35,
      metalness: 0.85,
      transparent: true,
      opacity: 0.65
    });
    const fenceGeo = new THREE.PlaneGeometry(4.06, 1.74);
    const railMat = new THREE.MeshStandardMaterial({ color: isGarden ? 988970 : 4144966, roughness: 0.45, metalness: 0.45 });
    const padColors = [14427686, 1920728, 14251782, 1976635];
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * Math.PI * 2 + Math.PI / 8;
      const r = 5.15;
      const px = Math.cos(a) * r;
      const pz = Math.sin(a) * r;
      const padMat = new THREE.MeshPhysicalMaterial({
        color: isGarden ? padColors[i % padColors.length] : 5395035,
        roughness: 0.42,
        clearcoat: 0.35
      });
      const post = new THREE.Mesh(postGeo, padMat);
      post.position.set(px, 0.96, pz);
      post.castShadow = !this.isSoftwareGl;
      this.scene.add(post);
      this.disposables.push(padMat);
      const nextA = (i + 1) / 8 * Math.PI * 2 + Math.PI / 8;
      const mx = (px + Math.cos(nextA) * r) / 2;
      const mz = (pz + Math.sin(nextA) * r) / 2;
      const angle = Math.atan2(mz, mx);
      const isFrontPanel = mz > 3.8;
      const isWalkoutGate = mx < -3.8 && Math.abs(mz) < 2.2;
      if (!isFrontPanel) {
        const panel = new THREE.Mesh(fenceGeo, fenceMat);
        panel.position.set(mx, 0.88, mz);
        panel.rotation.y = -angle + Math.PI / 2;
        if (isWalkoutGate) panel.visible = false;
        this.scene.add(panel);
      }
      const topRail = new THREE.Mesh(railGeo, railMat);
      topRail.position.set(mx, isFrontPanel ? 0.12 : 1.78, mz);
      topRail.rotation.y = -angle;
      topRail.rotation.x = Math.PI / 2;
      this.scene.add(topRail);
    }
    this.disposables.push(postGeo, railGeo, fenceGeo, fenceMat, railMat);
    const rampGeo = new THREE.BoxGeometry(7.2, 0.42, 2.5);
    const rampMat = new THREE.MeshStandardMaterial({
      color: isGarden ? 1120295 : 4534563,
      roughness: 0.38,
      metalness: 0.4
    });
    const ramp = new THREE.Mesh(rampGeo, rampMat);
    ramp.position.set(-8.6, -0.34, 0);
    ramp.receiveShadow = true;
    this.scene.add(ramp);
    this.disposables.push(rampGeo, rampMat);
    if (isGarden) {
      const stripGeo = new THREE.BoxGeometry(7.1, 0.06, 0.08);
      const stripMat = new THREE.MeshBasicMaterial({ color: 16498468 });
      const s1 = new THREE.Mesh(stripGeo, stripMat);
      s1.position.set(-8.6, -0.1, 1.2);
      const s2 = s1.clone();
      s2.position.z = -1.2;
      this.scene.add(s1, s2);
      const rigGeo = new THREE.TorusGeometry(5.8, 0.2, 12, 32);
      const rigMat = new THREE.MeshStandardMaterial({
        color: 988970,
        emissive: 3718648,
        emissiveIntensity: 0.72,
        roughness: 0.28,
        metalness: 0.85
      });
      const rig = new THREE.Mesh(rigGeo, rigMat);
      rig.rotation.x = Math.PI / 2;
      rig.position.y = 7.4;
      this.scene.add(rig);
      const ledGeo = new THREE.TorusGeometry(5.55, 0.06, 8, 32);
      const ledMat = new THREE.MeshBasicMaterial({ color: 16773314 });
      const led = new THREE.Mesh(ledGeo, ledMat);
      led.rotation.x = Math.PI / 2;
      led.position.y = 7.2;
      this.scene.add(led);
      const coneGeo = new THREE.ConeGeometry(4.9, 8.8, 20, 1, true);
      const coneMat = new THREE.MeshBasicMaterial({
        color: 16772306,
        transparent: true,
        opacity: 0.06,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide
      });
      const c1 = new THREE.Mesh(coneGeo, coneMat);
      c1.position.set(0, 4.3, 0);
      const c2 = new THREE.Mesh(coneGeo, coneMat);
      c2.scale.set(0.6, 1, 0.6);
      c2.position.set(-7.5, 4.2, 0);
      this.scene.add(c1, c2);
      this.disposables.push(stripGeo, stripMat, rigGeo, rigMat, ledGeo, ledMat, coneGeo, coneMat);
      const crowdGeo = new THREE.CapsuleGeometry(0.24, 0.54, 4, 6);
      const crowdMat = new THREE.MeshStandardMaterial({ color: 2372167, roughness: 0.9 });
      const count = 260;
      const crowd = new THREE.InstancedMesh(crowdGeo, crowdMat, count);
      const col = new THREE.Color();
      for (let i = 0; i < count; i++) {
        const tier = i % 4;
        const ang = i / count * Math.PI * 2 * 3.1;
        const rad = 10.2 + tier * 2.1 + i % 3 * 0.25;
        _dummy.position.set(Math.cos(ang) * rad, -0.1 + tier * 0.92, Math.sin(ang) * rad);
        _dummy.scale.setScalar(0.9 + i * 17 % 10 * 0.026);
        _dummy.rotation.y = -ang;
        _dummy.updateMatrix();
        crowd.setMatrixAt(i, _dummy.matrix);
        col.setHSL(0.58 + i % 5 * 0.02, 0.16, 0.18 + i * 29 % 10 * 0.02);
        crowd.setColorAt(i, col);
      }
      crowd.computeBoundingSphere();
      this.crowdMesh = crowd;
      this.scene.add(crowd);
      this.disposables.push(crowdGeo, crowdMat);
    } else {
      const bulbGeo = new THREE.SphereGeometry(0.11, 8, 8);
      const bulbMat = new THREE.MeshBasicMaterial({ color: 16765050 });
      for (let i = 0; i < 18; i++) {
        const a = i / 18 * Math.PI * 2;
        const bulb = new THREE.Mesh(bulbGeo, bulbMat);
        bulb.position.set(Math.cos(a) * 6.4, 3.88 + Math.sin(i * 1.4) * 0.18, Math.sin(a) * 6.4);
        this.scene.add(bulb);
      }
      this.disposables.push(bulbGeo, bulbMat);
      const plankGeo = new THREE.BoxGeometry(1.12, 2.4, 0.14);
      const plankMat = new THREE.MeshStandardMaterial({ color: 6046252, roughness: 0.94 });
      const planks = new THREE.InstancedMesh(plankGeo, plankMat, 48);
      for (let i = 0; i < 48; i++) {
        const a = i / 48 * Math.PI * 2;
        _dummy.position.set(Math.cos(a) * 14.5, 0.65, Math.sin(a) * 14.5);
        _dummy.rotation.y = -a + Math.PI / 2;
        _dummy.scale.set(1, 0.95 + i % 3 * 0.05, 1);
        _dummy.updateMatrix();
        planks.setMatrixAt(i, _dummy.matrix);
      }
      planks.computeBoundingSphere();
      this.scene.add(planks);
      this.disposables.push(plankGeo, plankMat);
      const trunkGeo = new THREE.CylinderGeometry(0.24, 0.34, 3.4, 6);
      const trunkMat = new THREE.MeshStandardMaterial({ color: 3877662, roughness: 0.96 });
      const canopyGeo = new THREE.ConeGeometry(2.3, 5.6, 7);
      const canopyMat = new THREE.MeshStandardMaterial({ color: 2376229, roughness: 0.9 });
      for (let i = 0; i < 16; i++) {
        const a = i / 16 * Math.PI * 2 + 0.1;
        const r = 18.5 + i % 3 * 2.5;
        const tx = Math.cos(a) * r;
        const tz = Math.sin(a) * r;
        const trunk = new THREE.Mesh(trunkGeo, trunkMat);
        trunk.position.set(tx, 1, tz);
        const canopy = new THREE.Mesh(canopyGeo, canopyMat);
        canopy.position.set(tx, 4.6, tz);
        this.scene.add(trunk, canopy);
      }
      this.disposables.push(trunkGeo, trunkMat, canopyGeo, canopyMat);
      const specGeo = new THREE.CapsuleGeometry(0.25, 0.56, 4, 6);
      const specMat = new THREE.MeshStandardMaterial({ color: 4018024, roughness: 0.85 });
      const specs = new THREE.InstancedMesh(specGeo, specMat, 42);
      const c = new THREE.Color();
      for (let i = 0; i < 42; i++) {
        const a = i / 42 * Math.PI * 2;
        if (Math.sin(a) > 0.72) continue;
        const r = 7.4 + i % 2 * 1.4;
        _dummy.position.set(Math.cos(a) * r, 0.15, Math.sin(a) * r);
        _dummy.scale.setScalar(0.95 + i % 4 * 0.05);
        _dummy.updateMatrix();
        specs.setMatrixAt(i, _dummy.matrix);
        c.setHSL(i * 0.11 % 1, 0.35, 0.36);
        specs.setColorAt(i, c);
      }
      specs.computeBoundingSphere();
      this.crowdMesh = specs;
      this.scene.add(specs);
      this.disposables.push(specGeo, specMat);
    }
  }
  setupAtmosphereParticles(isGarden) {
    for (let i = 0; i < 16; i++) {
      const mat2 = new THREE.SpriteMaterial({
        map: this.glowTex,
        color: isGarden ? 10405374 : 16764832,
        transparent: true,
        opacity: isGarden ? 0.16 : 0.11,
        depthWrite: false
      });
      const sp = new THREE.Sprite(mat2);
      sp.position.set(-10 + i / 16 * 18, 0.36 + i % 3 * 0.24, (Math.random() - 0.5) * 6);
      sp.scale.set(4.5 + Math.random() * 2.5, 1.4 + Math.random() * 0.6, 1);
      this.scene.add(sp);
      this.fogSprites.push(sp);
      this.disposables.push(mat2);
    }
    const count = 110;
    const pts = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pts[i * 3] = (Math.random() - 0.5) * 16;
      pts[i * 3 + 1] = 0.4 + Math.random() * 5.2;
      pts[i * 3 + 2] = (Math.random() - 0.5) * 12;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pts, 3));
    const mat = new THREE.PointsMaterial({
      map: this.glowTex,
      color: isGarden ? 14742270 : 16768936,
      size: 0.11,
      transparent: true,
      opacity: 0.48,
      depthWrite: false
    });
    this.dustMotes = new THREE.Points(geo, mat);
    this.scene.add(this.dustMotes);
    this.disposables.push(geo, mat);
  }
  buildFighter(profile, x, z, maxAniso) {
    const root = new THREE.Group();
    root.position.set(x, 0, z);
    const h = profile.heightScale;
    const b = profile.buildScale;
    const skinMap = createSkinMap(profile.skinHex, profile.tattooSeed, maxAniso);
    const shortsMap = createShortsMap(profile.shortsPrimary, profile.shortsTrim, maxAniso);
    this.disposables.push(skinMap, shortsMap);
    const skinMat = new THREE.MeshPhysicalMaterial({
      map: skinMap,
      normalMap: this.normalMap,
      normalScale: new THREE.Vector2(0.75, 0.75),
      roughnessMap: this.skinRoughMap,
      aoMap: this.skinAoMap,
      aoMapIntensity: 0.55,
      roughness: 0.54,
      metalness: 0.03,
      clearcoat: 0.48,
      clearcoatRoughness: 0.28,
      sheen: 0.42,
      sheenRoughness: 0.65,
      sheenColor: new THREE.Color(13197892)
      // Subsurface warm crimson scatter hue
    });
    const shortsMat = new THREE.MeshPhysicalMaterial({
      map: shortsMap,
      roughness: 0.76,
      metalness: 0.06,
      sheen: 0.35,
      sheenRoughness: 0.7,
      sheenColor: new THREE.Color(profile.shortsTrim),
      side: THREE.DoubleSide
    });
    const gloveMat = new THREE.MeshPhysicalMaterial({
      color: profile.gloveHex,
      normalMap: this.leatherNormalMap,
      normalScale: new THREE.Vector2(0.85, 0.85),
      roughness: 0.32,
      metalness: 0.14,
      clearcoat: 0.55,
      clearcoatRoughness: 0.24
    });
    const tapeMat = new THREE.MeshStandardMaterial({ color: 15067115, roughness: 0.85, metalness: 0.02 });
    const hairMat = new THREE.MeshStandardMaterial({ color: profile.hairHex, roughness: 0.78, metalness: 0.08 });
    this.disposables.push(skinMat, shortsMat, gloveMat, tapeMat, hairMat);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: this.shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.58
    });
    const shadowGeo = new THREE.PlaneGeometry(1.4 * b, 1.4 * b);
    const shadowDisc = new THREE.Mesh(shadowGeo, shadowMat);
    shadowDisc.rotation.x = -Math.PI / 2;
    shadowDisc.position.y = 0.015;
    root.add(shadowDisc);
    this.disposables.push(shadowGeo, shadowMat);
    const hips = new THREE.Group();
    hips.position.y = 0.96 * h;
    root.add(hips);
    const shortsGeo = new THREE.CylinderGeometry(0.185 * b, 0.238 * b, 0.35 * h, 18, 6, false);
    shortsGeo.setAttribute("uv2", shortsGeo.attributes.uv);
    const basePos = new Float32Array(shortsGeo.attributes.position.array);
    const shortsMesh = new THREE.Mesh(shortsGeo, shortsMat);
    shortsMesh.position.y = -0.04 * h;
    shortsMesh.castShadow = !this.isSoftwareGl;
    hips.add(shortsMesh);
    this.disposables.push(shortsGeo);
    const sashGeo = new THREE.PlaneGeometry(0.42 * b, 0.94 * h, 3, 6);
    const sashMat = new THREE.MeshStandardMaterial({ color: profile.shortsTrim, roughness: 0.48, side: THREE.DoubleSide });
    const walkoutSash = new THREE.Mesh(sashGeo, sashMat);
    walkoutSash.position.set(0, 0.16 * h, -0.22 * b);
    walkoutSash.visible = false;
    hips.add(walkoutSash);
    this.disposables.push(sashGeo, sashMat);
    const torso = new THREE.Group();
    torso.position.y = 0.1 * h;
    hips.add(torso);
    const torsoPts = [
      new THREE.Vector2(0.16 * b, 0),
      new THREE.Vector2(0.175 * b, 0.12 * h),
      new THREE.Vector2(0.205 * b, 0.26 * h),
      new THREE.Vector2(0.255 * b, 0.4 * h),
      new THREE.Vector2(0.225 * b, 0.48 * h),
      new THREE.Vector2(0.095 * b, 0.52 * h)
    ];
    const chestGeo = new THREE.LatheGeometry(torsoPts, 18);
    chestGeo.setAttribute("uv2", chestGeo.attributes.uv);
    const chest = new THREE.Mesh(chestGeo, skinMat);
    chest.scale.set(1.06, 1, 0.72);
    chest.castShadow = !this.isSoftwareGl;
    torso.add(chest);
    this.disposables.push(chestGeo);
    const pecGeo = new THREE.SphereGeometry(0.118 * b, 12, 10);
    const lPec = new THREE.Mesh(pecGeo, skinMat);
    lPec.position.set(-0.088 * b, 0.35 * h, 0.115 * b);
    lPec.scale.set(1.06, 0.75, 0.66);
    const rPec = lPec.clone();
    rPec.position.x = 0.088 * b;
    torso.add(lPec, rPec);
    this.disposables.push(pecGeo);
    const head = new THREE.Group();
    head.position.y = 0.52 * h;
    torso.add(head);
    const neckGeo = new THREE.CylinderGeometry(0.074 * b, 0.092 * b, 0.13 * h, 10);
    const neck = new THREE.Mesh(neckGeo, skinMat);
    neck.position.y = 0.045 * h;
    head.add(neck);
    const skullGeo = new THREE.SphereGeometry(0.13, 16, 16);
    const skull = new THREE.Mesh(skullGeo, skinMat);
    skull.position.y = 0.19 * h;
    skull.scale.set(0.92, 1.09, 0.99);
    skull.castShadow = !this.isSoftwareGl;
    head.add(skull);
    const noseGeo = new THREE.BoxGeometry(0.03, 0.044, 0.04);
    const nose = new THREE.Mesh(noseGeo, skinMat);
    nose.position.set(0, 0.18 * h, 0.12);
    head.add(nose);
    const earGeo = new THREE.SphereGeometry(0.026, 8, 8);
    const lEar = new THREE.Mesh(earGeo, skinMat);
    lEar.position.set(-0.118, 0.185 * h, 0);
    const rEar = lEar.clone();
    rEar.position.x = 0.118;
    head.add(lEar, rEar);
    this.disposables.push(neckGeo, skullGeo, noseGeo, earGeo);
    if (profile.hairStyle !== "bald") {
      const capGeo = profile.hairStyle === "mohawk" ? new THREE.BoxGeometry(0.06, 0.12, 0.23) : new THREE.SphereGeometry(0.135, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.58);
      const cap = new THREE.Mesh(capGeo, hairMat);
      cap.position.y = profile.hairStyle === "mohawk" ? 0.3 * h : 0.21 * h;
      if (profile.hairStyle === "dreads") cap.scale.set(1.09, 1.08, 1.2);
      head.add(cap);
      this.disposables.push(capGeo);
    }
    if (profile.hasBeard) {
      const beardGeo = new THREE.SphereGeometry(0.108, 12, 10, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.45);
      const beard = new THREE.Mesh(beardGeo, hairMat);
      beard.position.set(0, 0.152 * h, 0.036);
      beard.scale.set(0.95, 0.95, 1.06);
      head.add(beard);
      this.disposables.push(beardGeo);
    }
    const makeArm = (side) => {
      const arm = new THREE.Group();
      arm.position.set(side * 0.285 * b, 0.43 * h, 0);
      torso.add(arm);
      const deltGeo = new THREE.SphereGeometry(0.1 * b, 12, 10);
      arm.add(new THREE.Mesh(deltGeo, skinMat));
      const upperGeo = new THREE.CapsuleGeometry(0.066 * b, 0.22 * h, 6, 10);
      const upper = new THREE.Mesh(upperGeo, skinMat);
      upper.position.y = -0.14 * h;
      upper.castShadow = !this.isSoftwareGl;
      arm.add(upper);
      const forearm = new THREE.Group();
      forearm.position.y = -0.28 * h;
      arm.add(forearm);
      const foreGeo = new THREE.CapsuleGeometry(0.055 * b, 0.2 * h, 6, 10);
      forearm.add(new THREE.Mesh(foreGeo, skinMat).translateY(-0.11 * h));
      const tapeGeo = new THREE.CylinderGeometry(0.058 * b, 0.054 * b, 0.065, 10);
      forearm.add(new THREE.Mesh(tapeGeo, tapeMat).translateY(-0.21 * h));
      const gloveGeo = new THREE.SphereGeometry(0.088 * b, 12, 10);
      const glove = new THREE.Mesh(gloveGeo, gloveMat);
      glove.scale.set(0.95, 1.02, 1.15);
      glove.position.y = -0.275 * h;
      glove.castShadow = !this.isSoftwareGl;
      forearm.add(glove);
      this.disposables.push(deltGeo, upperGeo, foreGeo, tapeGeo, gloveGeo);
      return { arm, forearm, glove };
    };
    const left = makeArm(-1);
    const right = makeArm(1);
    const makeLeg = (side) => {
      const leg = new THREE.Group();
      leg.position.set(side * 0.128 * b, -0.06 * h, 0);
      hips.add(leg);
      const thighGeo = new THREE.CapsuleGeometry(0.092 * b, 0.3 * h, 6, 10);
      const thigh = new THREE.Mesh(thighGeo, skinMat);
      thigh.position.y = -0.2 * h;
      thigh.castShadow = !this.isSoftwareGl;
      leg.add(thigh);
      const shin = new THREE.Group();
      shin.position.y = -0.42 * h;
      leg.add(shin);
      const calfGeo = new THREE.CapsuleGeometry(0.068 * b, 0.3 * h, 6, 10);
      shin.add(new THREE.Mesh(calfGeo, skinMat).translateY(-0.18 * h));
      const wrapGeo = new THREE.CylinderGeometry(0.06 * b, 0.06 * b, 0.085, 10);
      shin.add(new THREE.Mesh(wrapGeo, tapeMat).translateY(-0.35 * h));
      const footGeo = new THREE.BoxGeometry(0.112 * b, 0.075, 0.225 * b);
      const foot = new THREE.Mesh(footGeo, skinMat);
      foot.position.set(0, -0.42 * h, 0.06);
      shin.add(foot);
      this.disposables.push(thighGeo, calfGeo, wrapGeo, footGeo);
      return { leg, shin };
    };
    const lL = makeLeg(-1);
    const rL = makeLeg(1);
    const streakGeo = new THREE.PlaneGeometry(0.95, 0.26);
    const streakMat = new THREE.MeshBasicMaterial({
      color: 16639626,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide
    });
    const streakMesh = new THREE.Mesh(streakGeo, streakMat);
    streakMesh.position.set(0, 1.38 * h, 0.45);
    root.add(streakMesh);
    this.disposables.push(streakGeo, streakMat);
    return {
      root,
      hips,
      torso,
      head,
      lArm: left.arm,
      lForearm: left.forearm,
      rArm: right.arm,
      rForearm: right.forearm,
      lLeg: lL.leg,
      lShin: lL.shin,
      rLeg: rL.leg,
      rShin: rL.shin,
      lGlove: left.glove,
      rGlove: right.glove,
      shortsCloth: { geo: shortsGeo, basePos, mesh: shortsMesh },
      shadowDisc,
      walkoutSash,
      streakMesh,
      profile,
      hp: 100,
      stamina: 100,
      x,
      z,
      vx: 0,
      vz: 0,
      facing: x < 0 ? 1 : -1,
      action: "idle",
      actionTime: 0,
      actionDuration: 0,
      cooldown: 0,
      hitConnected: false,
      points: 0,
      combo: 0,
      aiThinkT: 0.4
    };
  }
  spawnParticles(pos, count, colorHex, speed, gravity) {
    const scaleMult = this.quality === "school-fast" ? 0.55 : 1.15;
    const total = Math.max(4, Math.floor(count * scaleMult));
    for (let i = 0; i < total; i++) {
      const mat = new THREE.SpriteMaterial({
        map: this.glowTex,
        color: colorHex,
        transparent: true,
        opacity: 0.92,
        depthWrite: false
      });
      const mesh = new THREE.Sprite(mat);
      mesh.position.copy(pos);
      const s = 0.08 + Math.random() * 0.16;
      mesh.scale.set(s, s, 1);
      this.scene.add(mesh);
      this.particles.push({
        mesh,
        vel: new THREE.Vector3(
          (Math.random() - 0.5) * speed,
          0.7 + Math.random() * speed * 0.72,
          (Math.random() - 0.5) * speed * 0.65
        ),
        life: 0.36 + Math.random() * 0.38,
        maxLife: 0.7,
        gravity
      });
    }
  }
  startAction(f, act) {
    if (f.cooldown > 0 || f.action === "knockdown") return;
    const cost = act === "jab" ? 6 : act === "low" ? 10 : act === "heavy" ? 14 : act === "special" ? 20 : 0;
    if (cost > 0 && f.stamina < cost * 0.6) return;
    f.stamina = Math.max(0, f.stamina - cost);
    f.action = act;
    f.actionTime = 0;
    f.hitConnected = false;
    if (act === "jab") {
      f.actionDuration = 0.24;
      f.cooldown = 0.28;
    } else if (act === "heavy") {
      f.actionDuration = 0.42;
      f.cooldown = 0.48;
    } else if (act === "low") {
      f.actionDuration = 0.36;
      f.cooldown = 0.4;
    } else if (act === "special") {
      f.actionDuration = 0.58;
      f.cooldown = 0.72;
      f.vx += f.facing * 2.8;
    } else {
      f.actionDuration = 0.15;
    }
  }
  resolveHit(att, def) {
    if (att.hitConnected || def.action === "knockdown") return;
    const reach = att.action === "jab" ? 1.54 : att.action === "low" ? 1.74 : att.action === "heavy" ? 1.68 : 1.94;
    if (Math.hypot(def.x - att.x, def.z - att.z) > reach) return;
    if (att.actionTime < att.actionDuration * 0.32) return;
    att.hitConnected = true;
    const powerRatio = att.profile.stats.power / 100;
    const chinFactor = 1.15 - def.profile.stats.chin / 180;
    let dmg = att.action === "jab" ? 5.5 : att.action === "low" ? 8.5 : att.action === "heavy" ? 14.5 : 18.5;
    dmg *= (0.8 + powerRatio * 0.45) * chinFactor;
    if (def.action === "block") {
      dmg *= 0.24;
      this.audio.playBlock();
      this.emitCommentary("block");
      _v1.set((att.x + def.x) / 2, 1.32, (att.z + def.z) / 2);
      this.spawnParticles(_v1, 7, 9684477, 2.2, 4);
      att.combo = 0;
    } else {
      att.combo++;
      att.points += att.action === "special" ? 3 : att.action === "heavy" ? 2 : 1;
      def.hp = Math.max(0, def.hp - dmg);
      def.action = "hit";
      def.actionTime = 0;
      def.actionDuration = att.action === "special" ? 0.34 : 0.2;
      def.vx += att.facing * (att.action === "heavy" || att.action === "special" ? 4 : 1.9);
      const isHeavy = att.action === "heavy" || att.action === "special";
      const isKick = att.action === "low" || att.action === "special" && att.profile.style === "Kickboxer";
      this.hitStop = isHeavy ? 0.088 : 0.04;
      this.shake = isHeavy ? 0.26 : 0.09;
      this.fovTarget = isHeavy ? 42.2 : 44.8;
      this.crowdExcite = Math.min(1, this.crowdExcite + (isHeavy ? 0.75 : 0.25));
      this.audio.playHit(isHeavy ? 0.98 : 0.58, isKick);
      if (att.action === "special") {
        this.audio.playSlam();
        this.banner = `${att.profile.signatureMove.toUpperCase()}!`;
        this.bannerT = 1.15;
        if (att.profile.style === "Pressure Wrestler") this.emitCommentary("specialWrestle");
        else if (att.profile.style === "Submission Expert") this.emitCommentary("specialSub");
        else if (att.profile.style === "Kickboxer") this.emitCommentary("specialKick");
        else this.emitCommentary("specialStrike");
      } else if (def.hp > 0 && def.hp < 24) {
        this.emitCommentary("rocked");
      } else if (att.combo >= 3) {
        this.emitCommentary("combo");
      } else if (att.action === "heavy") {
        this.emitCommentary("heavy");
      } else if (att.action === "low") {
        this.emitCommentary("low");
      } else {
        this.emitCommentary("jab");
      }
      _v1.set(def.x, att.action === "low" ? 0.58 : 1.48, def.z);
      this.spawnParticles(_v1, isHeavy ? 20 : 11, isHeavy ? 16638023 : 14742270, isHeavy ? 4.8 : 3, 7.6);
    }
    if (def.hp <= 0) {
      def.action = "knockdown";
      this.phase = "ko";
      this.hitStop = 0.14;
      this.shake = 0.44;
      this.crowdExcite = 1;
      const isSub = att.profile.style === "Submission Expert" && att.action === "special";
      this.winnerName = att.profile.name;
      this.method = isSub ? "Submission" : "Knockout (KO)";
      this.banner = `${this.method.toUpperCase()} \u2014 ${att.profile.name}!`;
      this.bannerT = 5.5;
      this.audio.playBell();
      this.audio.swellCrowd(0.22, 3);
      this.emitCommentary(isSub ? "subWin" : "ko", att.profile.name, true);
      this.spawnParticles(_v1.set(def.x, 1.4, def.z), 36, 16498468, 5.8, 6);
      this.pushHud();
    }
  }
  updateAi(ai, opp, dt) {
    ai.aiThinkT -= dt;
    const dist = Math.hypot(opp.x - ai.x, opp.z - ai.z);
    const dir = opp.x >= ai.x ? 1 : -1;
    const spd = 2 + ai.profile.stats.speed / 100 * 1.4;
    if (ai.action === "idle" || ai.action === "block") {
      const wantRange = ai.profile.style === "Kickboxer" ? 1.65 : 1.25;
      if (dist > wantRange) ai.vx += dir * spd * dt * 6;
      else if (dist < 0.85 && ai.profile.style === "Kickboxer") ai.vx -= dir * spd * dt * 4;
      ai.vz += Math.sin(this.elapsed * 1.3 + ai.profile.tattooSeed) * dt * 1.5;
    }
    if (ai.aiThinkT <= 0 && dist < 1.95 && ai.action === "idle") {
      ai.aiThinkT = 0.34 + Math.random() * 0.42;
      const roll = Math.random();
      if (opp.action === "heavy" && roll < 0.4) this.startAction(ai, "block");
      else if (ai.profile.style === "Pressure Wrestler" && roll < 0.42) this.startAction(ai, "special");
      else if (ai.profile.style === "Submission Expert" && roll < 0.38) this.startAction(ai, "special");
      else if (ai.profile.style === "Knockout Striker" && roll < 0.48) this.startAction(ai, "heavy");
      else if (roll < 0.35) this.startAction(ai, "low");
      else if (roll < 0.72) this.startAction(ai, "jab");
      else this.startAction(ai, "heavy");
    }
  }
  applyFighterPose(f, dt) {
    const h = f.profile.heightScale;
    const speedMag = Math.hypot(f.vx, f.vz);
    const breath = Math.sin(this.elapsed * 3.1 + (f === this.p1 ? 0 : 1.8));
    const walkWave = this.phase === "walkout" && f === this.p1 ? Math.sin(this.elapsed * 6.5) : Math.sin(this.elapsed * 11) * Math.min(1, speedMag / 2.2);
    let torsoLean = 0.14, torsoTwist = 0;
    let lArmX = -0.95, rArmX = -1.05, lForeX = -1.25, rForeX = -1.35;
    let lLegX = -0.15 + walkWave * 0.36, rLegX = 0.15 - walkWave * 0.36;
    let lShinX = 0.25, rShinX = 0.25;
    let hipY = 0.96 * h + Math.abs(breath) * 0.015;
    let streakOpacity = 0;
    if (this.phase === "walkout" && f === this.p1) {
      torsoLean = 0.04;
      if (this.walkoutT > 3.2 && this.walkoutT < 4.5) {
        lArmX = -2.4;
        rArmX = -2.5;
        lForeX = -0.25;
        rForeX = -0.25;
      } else {
        lArmX = -0.25 + walkWave * 0.45;
        rArmX = -0.25 - walkWave * 0.45;
        lForeX = -0.45;
        rForeX = -0.45;
      }
    } else if (f.action === "jab") {
      const p = Math.sin(f.actionTime / f.actionDuration * Math.PI);
      torsoTwist = 0.42 * p;
      lArmX = -1.55 * p - 0.5 * (1 - p);
      lForeX = -0.15 * p - 1.2 * (1 - p);
      streakOpacity = p * 0.52;
    } else if (f.action === "heavy") {
      const p = Math.sin(f.actionTime / f.actionDuration * Math.PI);
      torsoTwist = -0.68 * p;
      torsoLean = 0.26 * p;
      rArmX = -1.68 * p - 0.4 * (1 - p);
      rForeX = -0.22 * p - 1.3 * (1 - p);
      streakOpacity = p * 0.82;
    } else if (f.action === "low") {
      const p = Math.sin(f.actionTime / f.actionDuration * Math.PI);
      rLegX = -1.1 * p;
      rShinX = 0.1 * p;
      torsoLean = -0.25 * p;
      streakOpacity = p * 0.65;
    } else if (f.action === "special") {
      const p = Math.sin(f.actionTime / f.actionDuration * Math.PI);
      if (f.profile.style === "Kickboxer") {
        rLegX = -1.95 * p;
        torsoLean = -0.42 * p;
      } else {
        torsoLean = 0.65 * p;
        hipY -= 0.24 * p;
        lArmX = -1.3 * p;
        rArmX = -1.3 * p;
      }
      streakOpacity = p * 0.88;
    } else if (f.action === "block") {
      lArmX = -1.42;
      rArmX = -1.42;
      lForeX = -1.85;
      rForeX = -1.85;
      torsoLean = 0.22;
    } else if (f.action === "hit") {
      const p = Math.sin(f.actionTime / Math.max(0.01, f.actionDuration) * Math.PI);
      torsoLean = -0.42 * p;
      lArmX = -0.45;
      rArmX = -0.45;
    } else if (f.action === "knockdown") {
      f.root.rotation.x = THREE.MathUtils.damp(f.root.rotation.x, -Math.PI / 2, 7, dt);
      hipY = 0.28;
    }
    f.hips.position.y = THREE.MathUtils.damp(f.hips.position.y, hipY, 12, dt);
    f.torso.rotation.x = THREE.MathUtils.damp(f.torso.rotation.x, torsoLean, 14, dt);
    f.torso.rotation.y = THREE.MathUtils.damp(f.torso.rotation.y, torsoTwist, 16, dt);
    f.lArm.rotation.x = THREE.MathUtils.damp(f.lArm.rotation.x, lArmX, 16, dt);
    f.rArm.rotation.x = THREE.MathUtils.damp(f.rArm.rotation.x, rArmX, 16, dt);
    f.lForearm.rotation.x = THREE.MathUtils.damp(f.lForearm.rotation.x, lForeX, 16, dt);
    f.rForearm.rotation.x = THREE.MathUtils.damp(f.rForearm.rotation.x, rForeX, 16, dt);
    f.lLeg.rotation.x = THREE.MathUtils.damp(f.lLeg.rotation.x, lLegX, 14, dt);
    f.rLeg.rotation.x = THREE.MathUtils.damp(f.rLeg.rotation.x, rLegX, 14, dt);
    f.lShin.rotation.x = THREE.MathUtils.damp(f.lShin.rotation.x, lShinX, 14, dt);
    f.rShin.rotation.x = THREE.MathUtils.damp(f.rShin.rotation.x, rShinX, 14, dt);
    const posAttr = f.shortsCloth.geo.attributes.position;
    const arr = posAttr.array;
    const base = f.shortsCloth.basePos;
    const swayZ = THREE.MathUtils.clamp(-f.vx * 0.03 * f.facing, -0.095, 0.095);
    const swayX = THREE.MathUtils.clamp(-f.vz * 0.022, -0.065, 0.065);
    for (let i = 0; i < arr.length; i += 3) {
      const by = base[i + 1];
      if (by < -0.04) {
        const w = Math.min(1, (-by - 0.04) / 0.14);
        const flutter = Math.sin(this.elapsed * 9.5 + base[i] * 14) * 0.013 * (0.4 + speedMag * 0.55);
        arr[i] = base[i] + swayX * w + flutter;
        arr[i + 2] = base[i + 2] + swayZ * w + flutter;
      }
    }
    posAttr.needsUpdate = true;
    if (f.walkoutSash.visible) f.walkoutSash.rotation.x = 0.25 + Math.sin(this.elapsed * 6.5) * 0.16;
    f.streakMesh.material.opacity = THREE.MathUtils.damp(
      f.streakMesh.material.opacity,
      streakOpacity,
      18,
      dt
    );
    f.root.position.set(f.x, 0, f.z);
    if (f.action !== "knockdown") {
      f.root.rotation.y = THREE.MathUtils.damp(f.root.rotation.y, f.facing > 0 ? Math.PI / 2 : -Math.PI / 2, 14, dt);
    }
  }
  handleResize = () => {
    if (this.disposed) return;
    const w = Math.max(320, this.container.clientWidth);
    const h = Math.max(240, this.container.clientHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    if (this.composer) this.composer.setSize(w, h);
    if (this.bloomPass) this.bloomPass.resolution.set(Math.max(1, w / 2), Math.max(1, h / 2));
  };
  handleKeyDown = (e) => {
    this.audio.unlock();
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) e.preventDefault();
    this.keys.add(e.code);
    if (this.phase === "fight" && !this.aiVsAi) {
      if (e.code === "KeyJ") this.startAction(this.p1, "jab");
      if (e.code === "KeyK") this.startAction(this.p1, "heavy");
      if (e.code === "KeyL") this.startAction(this.p1, "low");
      if (e.code === "KeyI") this.startAction(this.p1, "special");
    }
  };
  handleKeyUp = (e) => this.keys.delete(e.code);
  handleContextLost = (e) => {
    e.preventDefault();
    cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.frameId);
  };
  pushHud() {
    this.onHudUpdate({
      phase: this.phase,
      round: this.round,
      timeLeft: Math.ceil(this.roundTime),
      p1Hp: Math.round(this.p1.hp),
      p2Hp: Math.round(this.p2.hp),
      p1Stamina: Math.round(this.p1.stamina),
      p2Stamina: Math.round(this.p2.stamina),
      p1Points: this.p1.points,
      p2Points: this.p2.points,
      banner: this.bannerT > 0 ? this.banner : "",
      commentary: this.lastCommentary,
      winnerName: this.winnerName,
      method: this.method,
      combo: this.p1.combo,
      walkoutProgress: Math.min(1, this.walkoutT / 4.8),
      isSoftwareGl: this.isSoftwareGl
    });
  }
  afterDraw(cb) {
    const gl = this.renderer.getContext();
    const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    if (!sync) {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    const poll = () => {
      if (this.disposed) {
        gl.deleteSync(sync);
        return;
      }
      const st = gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (st === gl.UNSIGNALED) this.frameId = window.setTimeout(poll, 5);
      else {
        gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }
  tick = () => {
    if (this.disposed) return;
    const now = performance.now();
    const rawDt = Math.min(0.05, Math.max(1e-3, (now - this.lastTs) / 1e3));
    this.lastTs = now;
    this.elapsed += rawDt;
    if (this.skyUniforms) this.skyUniforms.uTime.value = this.elapsed;
    if (this.bannerT > 0) this.bannerT = Math.max(0, this.bannerT - rawDt);
    this.crowdExcite = Math.max(0, this.crowdExcite - rawDt * 0.65);
    if (this.hitStop > 0) this.hitStop -= rawDt;
    else this.stepSimulation(rawDt);
    if (this.crowdMesh) {
      this.crowdMesh.position.y = Math.sin(this.elapsed * 10) * 0.08 * this.crowdExcite;
    }
    for (let i = 0; i < this.fogSprites.length; i++) {
      const sp = this.fogSprites[i];
      sp.position.x += Math.sin(this.elapsed * 0.4 + i) * rawDt * 0.35;
      const mat = sp.material;
      const targetOp = this.phase === "walkout" ? 0.24 : this.arena === "grand-garden" ? 0.12 : 0.08;
      mat.opacity = THREE.MathUtils.damp(mat.opacity, targetOp, 2, rawDt);
    }
    if (this.dustMotes) {
      this.dustMotes.rotation.y += rawDt * 0.015;
    }
    for (let i = 0; i < this.flashLights.length; i++) {
      this.flashLights[i].intensity = (this.arena === "grand-garden" ? 2.5 : 1.7) + Math.sin(this.elapsed * 4.2 + i * 3) * 0.7;
    }
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life -= rawDt;
      if (pt.life <= 0) {
        this.scene.remove(pt.mesh);
        pt.mesh.material.dispose();
        this.particles.splice(i, 1);
      } else {
        pt.vel.y -= pt.gravity * rawDt;
        pt.mesh.position.addScaledVector(pt.vel, rawDt);
        pt.mesh.material.opacity = Math.max(0, pt.life / pt.maxLife);
      }
    }
    this.updateCamera(rawDt);
    if (this.composer && !this.isSoftwareGl && this.quality !== "school-fast") this.composer.render();
    else this.renderer.render(this.scene, this.camera);
    this.hudAcc += rawDt;
    if (this.hudAcc >= 0.08) {
      this.hudAcc = 0;
      this.pushHud();
    }
    if (this.isSoftwareGl) this.afterDraw(this.tick);
    else this.frameId = requestAnimationFrame(this.tick);
  };
  stepSimulation(dt) {
    if (this.phase === "walkout") {
      this.walkoutT += dt;
      if (this.walkoutT < 3.2) {
        this.p1.x = THREE.MathUtils.lerp(-8.2, -1.65, this.walkoutT / 3.2);
        this.p1.vx = 2;
      } else {
        this.p1.x = -1.65;
        this.p1.vx = 0;
      }
      this.walkoutSpot.position.set(this.p1.x, 8.2, 2.2);
      this.walkoutSpot.target.position.set(this.p1.x, 1, 0);
      this.applyFighterPose(this.p1, dt);
      this.applyFighterPose(this.p2, dt);
      if (this.walkoutT >= 5.2) this.finishWalkout();
      return;
    }
    if (this.phase === "fight") {
      this.roundTime = Math.max(0, this.roundTime - dt);
      if (this.roundTime <= 0) {
        if (this.round < 3) {
          this.round++;
          this.roundTime = 90;
          this.p1.stamina = Math.min(100, this.p1.stamina + 35);
          this.p2.stamina = Math.min(100, this.p2.stamina + 35);
          this.banner = `ROUND ${this.round} \xB7 FIGHT!`;
          this.bannerT = 1.6;
          this.audio.playBell();
          this.emitCommentary("roundEnd", void 0, true);
        } else {
          this.phase = "decision";
          const p1Wins = this.p1.hp > this.p2.hp || this.p1.hp === this.p2.hp && this.p1.points >= this.p2.points;
          this.winnerName = p1Wins ? this.p1.profile.name : this.p2.profile.name;
          this.method = "Unanimous Decision";
          this.banner = `DECISION \u2014 ${this.winnerName}!`;
          this.bannerT = 5.5;
          this.audio.playBell();
          this.emitCommentary("decision", this.winnerName, true);
          this.pushHud();
        }
      }
      if (this.queuedMove) {
        this.startAction(this.p1, this.queuedMove);
        this.queuedMove = null;
      }
      if (this.aiVsAi) {
        this.updateAi(this.p1, this.p2, dt);
      } else {
        const moveSpd = 2.6 + this.p1.profile.stats.speed / 100 * 1.4;
        if (this.keys.has("KeyA") || this.keys.has("ArrowLeft")) this.p1.vx -= moveSpd * dt * 8;
        if (this.keys.has("KeyD") || this.keys.has("ArrowRight")) this.p1.vx += moveSpd * dt * 8;
        if (this.keys.has("KeyW") || this.keys.has("ArrowUp")) this.p1.vz -= moveSpd * dt * 6;
        if (this.keys.has("KeyS") || this.keys.has("ArrowDown")) this.p1.vz += moveSpd * dt * 6;
        if (this.keys.has("Space") || this.keys.has("ShiftLeft") || this.keys.has("ShiftRight")) {
          if (this.p1.action === "idle") this.p1.action = "block";
        } else if (this.p1.action === "block") this.p1.action = "idle";
      }
      this.updateAi(this.p2, this.p1, dt);
      [this.p1, this.p2].forEach((f) => {
        const other = f === this.p1 ? this.p2 : this.p1;
        f.facing = other.x >= f.x ? 1 : -1;
        if (f.cooldown > 0) f.cooldown = Math.max(0, f.cooldown - dt);
        f.stamina = Math.min(100, f.stamina + (f.action === "block" ? 4 : 11) * dt);
        if (f.action !== "idle" && f.action !== "block" && f.action !== "knockdown") {
          f.actionTime += dt;
          if (f.action !== "hit") this.resolveHit(f, other);
          if (f.actionTime >= f.actionDuration) {
            f.action = "idle";
            f.actionTime = 0;
          }
        }
        f.x += f.vx * dt;
        f.z += f.vz * dt;
        f.vx *= Math.exp(-8.5 * dt);
        f.vz *= Math.exp(-8.5 * dt);
        const rad = Math.hypot(f.x, f.z);
        if (rad > this.arenaRadius) {
          f.x = f.x / rad * this.arenaRadius;
          f.z = f.z / rad * this.arenaRadius;
        }
      });
      const dx = this.p2.x - this.p1.x, dz = this.p2.z - this.p1.z, d = Math.hypot(dx, dz);
      if (d < 0.78 && d > 1e-3) {
        const push = (0.78 - d) * 0.5;
        this.p1.x -= dx / d * push;
        this.p1.z -= dz / d * push;
        this.p2.x += dx / d * push;
        this.p2.z += dz / d * push;
      }
    }
    this.applyFighterPose(this.p1, dt);
    this.applyFighterPose(this.p2, dt);
  }
  updateCamera(dt) {
    if (this.phase === "walkout") {
      _v1.set(this.p1.x + 2.4, 2.02, 4.9);
      _v2.set(this.p1.x, 1.15, 0);
    } else {
      const midX = (this.p1.x + this.p2.x) * 0.5;
      const midZ = (this.p1.z + this.p2.z) * 0.5;
      const dist = Math.hypot(this.p2.x - this.p1.x, this.p2.z - this.p1.z);
      const camZ = THREE.MathUtils.clamp(5.2 + dist * 0.92, 5.6, 9.2);
      _v1.set(midX, 2.18, midZ + camZ);
      _v2.set(midX, 1.12, midZ);
    }
    this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, _v1.x, 5.5, dt);
    this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, _v1.y, 5.5, dt);
    this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, _v1.z, 5.5, dt);
    if (this.shake > 0) {
      this.camera.position.x += (Math.random() - 0.5) * this.shake;
      this.camera.position.y += (Math.random() - 0.5) * this.shake;
      this.shake = Math.max(0, this.shake - dt * 1.6);
    }
    this.fovTarget = THREE.MathUtils.damp(this.fovTarget, 46, 5, dt);
    if (Math.abs(this.camera.fov - this.fovTarget) > 0.05) {
      this.camera.fov = this.fovTarget;
      this.camera.updateProjectionMatrix();
    }
    this.camera.lookAt(_v2);
  }
  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.frameId);
    window.removeEventListener("resize", this.handleResize);
    window.removeEventListener("keydown", this.handleKeyDown);
    window.removeEventListener("keyup", this.handleKeyUp);
    this.renderer.domElement.removeEventListener("webglcontextlost", this.handleContextLost);
    this.particles.forEach((p) => p.mesh.material.dispose());
    this.disposables.forEach((d) => d.dispose());
    this.composer?.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) this.container.removeChild(this.renderer.domElement);
    this.audio.dispose();
    this.commentary.stopVoice();
  }
}
