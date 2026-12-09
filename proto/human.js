// ===== realistic human riders (Mixamo Xbot base + region-painted outfits) =====
const XBOT_URL = 'https://cdn.jsdelivr.net/gh/mrdoob/three.js@r160/examples/models/gltf/Xbot.glb';
let XBOT = null;
function loadXbot(GLTFLoader) { return XBOT || (XBOT = new Promise((res, rej) => new GLTFLoader().load(XBOT_URL, res, undefined, rej))); }

const REGION_FRAG = `
uniform vec3 uSkin, uHair, uTop, uSleeve, uInner, uTie, uPants, uShoes, uHands, uSide, uBelt;
uniform vec4 uP1; // sleeveX, topY, pantsY, shoeY
uniform vec4 uP2; // hairFront, hairBack, vneck, innerW
uniform vec4 uP3; // sideW, belt, tie, waistY
uniform sampler2D uFace;
varying vec3 vBP; varying vec3 vBN;
vec3 regionColor() {
  vec3 p = vBP; float ax = abs(p.x);
  if (p.y > 1.535 && ax < 0.11) {
    vec3 c = uSkin;
    if (p.z > -0.02 && p.y > 1.555) {
      vec4 f = texture2D(uFace, vec2(0.5 + p.x / 0.18, 0.5 + (p.y - 1.66) / 0.18));
      c = mix(c, f.rgb, f.a * smoothstep(-0.1, 0.35, vBN.z));
    }
    float hl = mix(uP2.y, uP2.x, smoothstep(-0.03, 0.09, p.z));
    if (p.y > hl) c = uHair;
    return c;
  }
  if (ax > 0.17 && p.y > 1.30) {
    if (ax > 0.695) return uHands;
    if (ax < uP1.x) return uSleeve;
    return uSkin;
  }
  if (p.y > uP1.y) {
    if (uP3.x > 0.0 && ax > uP3.x) return uSide;
    float top = 1.535;
    if (p.z > 0.0 && uP2.z > 0.0 && ax < uP2.w * clamp((p.y - (top - uP2.z)) / uP2.z, 0.0, 1.0)) {
      if (uP3.z > 0.5 && ax < 0.016 && p.y < 1.49) return uTie;
      return uInner;
    }
    return uTop;
  }
  if (p.y > uP3.w) return uSkin;
  if (uP3.y > 0.5 && p.y > uP3.w - 0.035) return uBelt;
  if (p.y > uP1.z) { if (uP3.x > 0.0 && ax > 0.13) return uSide; return uPants; }
  if (p.y > uP1.w) return uSkin;
  return uShoes;
}
`;
const OUTFIT_KEYS = ['skin', 'hair', 'top', 'sleeve', 'inner', 'tie', 'pants', 'shoes', 'hands', 'side', 'belt'];
const OUTFIT_DEF = { sleeveX: 0.6, topY: 0.96, pantsY: 0.1, shoeY: 0.1, hairFront: 9, hairBack: 9, vneck: 0, innerW: 0, sideW: 0, beltOn: 0, tieOn: 0, waistY: null };

function regionMaterial(face) {
  const U = { uFace: { value: face }, uP1: { value: new THREE.Vector4() }, uP2: { value: new THREE.Vector4() }, uP3: { value: new THREE.Vector4() } };
  for (const k of OUTFIT_KEYS) U['u' + k[0].toUpperCase() + k.slice(1)] = { value: new THREE.Color() };
  const m = new THREE.MeshStandardMaterial({ roughness: 0.62, metalness: 0.02, envMap: ENV, envMapIntensity: 0.2 });
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vBP; varying vec3 vBN;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvBP = position; vBN = normal;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + REGION_FRAG)
      .replace('vec4 diffuseColor = vec4( diffuse, opacity );', 'vec4 diffuseColor = vec4( regionColor() * 0.7, opacity );');
  };
  m.userData.U = U;
  return m;
}
function applyOutfit(mat, o) {
  const U = mat.userData.U, s = { ...OUTFIT_DEF, ...o };
  for (const k of OUTFIT_KEYS) U['u' + k[0].toUpperCase() + k.slice(1)].value.set(s[k] ?? (k === 'sleeve' ? s.top : k === 'hands' ? s.skin : k === 'inner' ? 0xffffff : k === 'belt' ? 0x111111 : k === 'side' ? s.top : k === 'tie' ? 0xc0102a : 0x222222));
  U.uP1.value.set(s.sleeveX, s.topY, s.pantsY, s.shoeY);
  U.uP2.value.set(s.hairFront, s.hairBack, s.vneck, s.innerW);
  U.uP3.value.set(s.sideW, s.beltOn ? 1 : 0, s.tieOn ? 1 : 0, s.waistY ?? s.topY);
}

// ---- face painting (canvas mapped onto the front of the head) ----
function faceTexture(f) {
  return canvasTex(256, 256, (x, W, H) => {
    x.clearRect(0, 0, W, H);
    const ell = (cx, cy, rx, ry, col, rot = 0) => { x.beginPath(); x.ellipse(cx, cy, rx, ry, rot, 0, Math.PI * 2); x.fillStyle = col; x.fill(); };
    const soft = (cx, cy, r, col) => { const g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(cx - r, cy - r, r * 2, r * 2); };
    if (f.mask) { f.mask(x, W, H); return; }
    // shading for depth
    soft(128, 140, 120, 'rgba(0,0,0,0)');
    for (const s of [-1, 1]) soft(128 + s * 44, 150, 30, f.blush || 'rgba(200,90,80,0.10)');
    soft(128, 112, 20, 'rgba(0,0,0,0.10)');
    if (f.jaw) for (const s of [-1, 1]) soft(128 + s * 70, 215, 40, 'rgba(0,0,0,0.22)');
    // stubble / beard
    if (f.beard) {
      x.save(); x.globalAlpha = f.beard.a ?? 0.9; x.fillStyle = f.beard.c;
      x.beginPath(); x.moveTo(40, 150); x.quadraticCurveTo(40, 256, 128, 262); x.quadraticCurveTo(216, 256, 216, 150);
      x.lineTo(196, 150); x.quadraticCurveTo(190, 196, 160, 196); x.lineTo(96, 196); x.quadraticCurveTo(66, 196, 60, 150); x.closePath(); x.fill();
      x.beginPath(); x.ellipse(128, 194, 34, 12, 0, 0, Math.PI * 2); x.fill();
      if (f.beard.full) { x.fillRect(40, 196, 176, 70); }
      x.restore();
    }
    if (f.goatee) { x.fillStyle = f.goatee; x.beginPath(); x.ellipse(128, 194, 30, 9, 0, 0, Math.PI * 2); x.fill(); x.beginPath(); x.ellipse(128, 236, 18, 16, 0, 0, Math.PI * 2); x.fill(); x.fillRect(118, 215, 20, 20); }
    // nose
    x.strokeStyle = 'rgba(80,40,30,0.35)'; x.lineWidth = 3; x.beginPath(); x.moveTo(120, 170); x.quadraticCurveTo(128, 178, 136, 170); x.stroke();
    soft(118, 168, 8, 'rgba(60,25,20,0.35)'); soft(138, 168, 8, 'rgba(60,25,20,0.35)');
    // mouth
    x.fillStyle = f.lips || '#a0524a';
    x.beginPath(); x.moveTo(104, 212); x.quadraticCurveTo(128, f.smile ? 222 : 206, 152, 212); x.quadraticCurveTo(128, f.smile ? 232 : 222, 104, 212); x.fill();
    if (f.smile) { x.fillStyle = '#fff'; x.fillRect(110, 213, 36, 5); }
    x.strokeStyle = 'rgba(60,20,20,0.6)'; x.lineWidth = 2; x.beginPath(); x.moveTo(104, 212); x.quadraticCurveTo(128, f.smile ? 222 : 214, 152, 212); x.stroke();
    // eyes
    for (const s of [-1, 1]) {
      const cx = 128 + s * 44, cy = 128, ew = f.eyeW || 17, eh = f.eyeH || 8;
      if (f.shadow) soft(cx, cy - 4, 26, f.shadow);
      ell(cx, cy, ew, eh, '#f6f2ee');
      x.save(); x.beginPath(); x.ellipse(cx, cy, ew, eh, 0, 0, Math.PI * 2); x.clip();
      ell(cx + 1, cy, 7.5, 7.5, f.iris || '#4a2e1a'); ell(cx + 1, cy, 3.6, 3.6, '#050505'); ell(cx + 3, cy - 3, 1.8, 1.8, '#fff');
      x.restore();
      x.strokeStyle = f.lash || '#1a0f0a'; x.lineWidth = f.lashW || 3; x.beginPath(); x.ellipse(cx, cy, ew, eh, 0, Math.PI * 1.05, Math.PI * 1.95); x.stroke();
      if (f.wing) { x.beginPath(); x.moveTo(cx + s * ew, cy - 2); x.lineTo(cx + s * (ew + 8), cy - 8); x.stroke(); }
      // brows
      x.strokeStyle = f.brow || '#2a1a10'; x.lineWidth = f.browW || 6; x.lineCap = 'round';
      x.beginPath(); x.moveTo(cx - s * 16, cy - 20 + (f.browTilt || 0)); x.quadraticCurveTo(cx, cy - 27, cx + s * 18, cy - 21 - (f.browTilt || 0)); x.stroke();
    }
    if (f.whiskers) { x.strokeStyle = 'rgba(40,20,10,0.8)'; x.lineWidth = 2.5; for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { x.beginPath(); x.moveTo(128 + s * 34, 162 + k * 9); x.lineTo(128 + s * 62, 158 + k * 11); x.stroke(); } }
    if (f.extra) f.extra(x, W, H);
  });
}

// ---- helpers for attachments in model space ----
const HEAD_C = new THREE.Vector3(0, 1.685, 0.0);
function boneHolder(root, boneName) {
  let bone = null; root.traverse(o => { if (o.isBone && o.name === boneName) bone = o; });
  const h = new THREE.Group(); bone.add(h);
  root.updateMatrixWorld(true);
  const m = new THREE.Matrix4().copy(bone.matrixWorld).invert().multiply(root.matrixWorld);
  m.decompose(h.position, h.quaternion, h.scale);
  return h;
}
function hairCap(col, o = {}) {
  const g = new THREE.Group(), mat = col.isMaterial ? col : std(col, { roughness: 0.8 });
  const cap = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 16, 0, Math.PI * 2, 0, o.theta ?? 1.25), mat);
  cap.scale.set(0.097 * (o.w ?? 1), 0.13 * (o.h ?? 1), 0.135 * (o.d ?? 1)); cap.position.set(0, (o.y ?? 1.67), (o.z ?? -0.005)); cap.rotation.x = o.tilt ?? -0.25;
  g.add(cap); g.userData.mat = mat; return g;
}
function spikes(g, mat, list) {
  for (const [x, y, z, rx, rz, len, rad] of list) {
    const c = new THREE.Mesh(new THREE.ConeGeometry(rad, len, 6), mat); c.position.set(x, y, z); c.rotation.set(rx, 0, rz); c.translateY(len / 2); g.add(c);
  }
}

// ---- character factory ----
function makeHuman(gltf, spec) {
  const root = SkeletonUtils.clone(gltf.scene);
  const face = faceTexture(spec.face || {});
  const mat = regionMaterial(face);
  root.traverse(o => { if (o.isSkinnedMesh) { o.material = mat; o.castShadow = true; o.frustumCulled = false; } });
  const head = boneHolder(root, 'mixamorigHead'), chest = boneHolder(root, 'mixamorigSpine2'), handR = boneHolder(root, 'mixamorigRightHand'), hips = boneHolder(root, 'mixamorigHips');
  const r = { root, mat, head, chest, handR, hips, acc: {}, mats: {} };
  spec.hair?.(r);
  addAccessories(r);
  spec.extra?.(r);
  root.traverse(o => { if (o.isMesh && !o.isSkinnedMesh) o.castShadow = true; });
  head.parent.scale.setScalar(1.3);
  if (spec.female) root.scale.set(0.92, 0.97, 0.92);
  const mixer = new THREE.AnimationMixer(root), clip = n => gltf.animations.find(a => a.name === n);
  r.mixer = mixer; r.actions = { run: mixer.clipAction(clip('run')), idle: mixer.clipAction(clip('idle')) };
  for (const a of Object.values(r.actions)) a.play();
  r.setRun = w => { r.actions.run.setEffectiveWeight(w); r.actions.idle.setEffectiveWeight(1 - w); };
  r.setRun(0);
  r.outfit = o => applyOutfit(mat, o);
  r.outfit(spec.outfit);
  return r;
}
function addAccessories(r) {
  const gold = std(0xffc83a, { metalness: 1, roughness: 0.22 });
  const chain = new THREE.Group(); r.chest.add(chain); r.acc.chain = chain;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.012, 6, 28), gold); ring.scale.set(1, 1.25, 1); ring.rotation.x = Math.PI / 2 - 1.0; ring.position.set(0, 1.45, 0.06); chain.add(ring);
  const pend = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.045, 0.01), gold); pend.position.set(0, 1.33, 0.135); chain.add(pend);
  const shades = new THREE.Group(); r.head.add(shades); r.acc.shades = shades;
  const lens = std(0x050508, { metalness: 0.9, roughness: 0.05 });
  for (const s of [-1, 1]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.03, 0.01), lens); l.position.set(s * 0.033, 1.662, 0.126); shades.add(l); }
  const br = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.008, 0.008), lens); br.position.set(0, 1.676, 0.126); shades.add(br);
  const crown = new THREE.Group(); crown.position.set(0, 1.8, 0); r.head.add(crown); r.acc.crown = crown;
  crown.add(new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.07, 0.04, 18, 1, true), gold));
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, c = new THREE.Mesh(new THREE.ConeGeometry(0.015, 0.05, 4), gold); c.position.set(Math.cos(a) * 0.072, 0.04, Math.sin(a) * 0.072); crown.add(c); }
  for (const a of Object.values(r.acc)) a.visible = false;
}
