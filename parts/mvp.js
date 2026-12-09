// original heroes
function buildNova() {
  const SUIT = 0x2a2f6e, WH = 0xe8eef4;
  const r = humanoid({ skin: 0xc68a5e, shirt: SUIT, pants: SUIT, shoes: WH, sleeves: SUIT, hands: WH, eyes: null, nose: null });
  const helmet = r.mats.helmet = std(WH, { roughness: 0.3, metalness: 0.2 }), plate = std(0x9aa4b8, { metalness: 0.6, roughness: 0.3 });
  box(r.head, 0.66, 0.2, 0.62, helmet, 0, 0.5, 0.01); box(r.head, 0.66, 0.5, 0.2, helmet, 0, 0.3, 0.23);
  for (const sx of [-1, 1]) { box(r.head, 0.08, 0.5, 0.5, helmet, sx * 0.3, 0.28, 0.02); box(r.head, 0.05, 0.12, 0.12, plate, sx * 0.36, 0.3, 0.02); }
  box(r.head, 0.5, 0.1, 0.06, helmet, 0, 0.06, -0.26);
  const visor = r.mats.visor = std(0x0a2a3a, { roughness: 0.1, metalness: 0.6, emissive: 0x16c8e8, emissiveIntensity: 1.6 });
  box(r.head, 0.5, 0.2, 0.04, visor, 0, 0.3, -0.27);
  box(r.head, 0.04, 0.3, 0.04, plate, 0.24, 0.72, 0.1); r.head.add(mesh(new THREE.SphereGeometry(0.045, 8, 6), glowMat(3, 0.6, 0.4), 0.24, 0.88, 0.1));
  box(r.body, 0.46, 0.3, 0.04, plate, 0, 0.52, -0.205);
  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.085), glowMat(0.5, 2.6, 3.2)); core.position.set(0, 0.52, -0.24); r.body.add(core);
  box(r.body, 0.74, 0.09, 0.44, plate, 0, 0.05, 0);
  for (const sh of [r.shL, r.shR]) { box(sh, 0.27, 0.14, 0.29, std(WH, { roughness: 0.3 }), 0, 0.0, 0); box(sh, 0.23, 0.06, 0.25, plate, 0, -0.5, 0); }
  for (const h of [r.hipL, r.hipR]) box(h, 0.29, 0.07, 0.32, plate, 0, -0.66, 0);
  box(r.body, 0.5, 0.52, 0.18, plate, 0, 0.44, 0.29);
  const flames = [];
  for (const sx of [-1, 1]) {
    const th = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 0.5, 12), std(WH, { roughness: 0.3 })); th.position.set(sx * 0.17, 0.36, 0.4); r.body.add(th);
    const f = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.5, 10), glowMat(0.6, 2.4, 3.4)); f.rotation.x = Math.PI; f.position.set(sx * 0.17, -0.1, 0.4); r.body.add(f); flames.push(f);
  }
  r.boostFx = (b, t) => { flames.forEach((f, i) => { const k = (b ? 2.2 : 0.8) + Math.sin(t * 38 + i) * 0.25; f.scale.set(b ? 1.4 : 1, k, b ? 1.4 : 1); f.position.y = 0.11 - 0.25 * k; }); core.rotation.y = t * 3; visor.emissiveIntensity = b ? 2.6 : 1.6; };
  return r;
}
function buildShade() {
  const K = 0x1a1c2c;
  const r = humanoid({ skin: 0x8a6a52, shirt: K, pants: K, shoes: 0x101018, sleeves: K, hands: 0x2a2c40, eyes: 0xb46aff, brows: null, nose: null });
  const hood = r.mats.hood = std(0x12131e, { roughness: 0.8 }), scarf = r.mats.scarf = std(0x8a2aff, { roughness: 0.6 }), steel = std(0xc8ccd4, { metalness: 0.9, roughness: 0.25 });
  box(r.head, 0.62, 0.2, 0.58, hood, 0, 0.5, 0.01); box(r.head, 0.62, 0.52, 0.18, hood, 0, 0.29, 0.22);
  for (const sx of [-1, 1]) box(r.head, 0.07, 0.5, 0.46, hood, sx * 0.29, 0.28, 0.03);
  box(r.head, 0.58, 0.24, 0.05, hood, 0, 0.13, -0.26);
  box(r.head, 0.58, 0.05, 0.04, scarf, 0, 0.42, -0.27);
  box(r.body, 0.5, 0.14, 0.5, scarf, 0, 0.8, 0);
  const tails = [-1, 1].map(sx => { const g = grp(r.body, sx * 0.12, 0.8, 0.24); box(g, 0.13, 0.7, 0.03, scarf, 0, -0.35, 0.02); return g; });
  box(r.body, 0.74, 0.1, 0.44, scarf, 0, 0.08, 0);
  box(r.body, 0.1, 0.5, 0.02, std(0x2a2c40), 0.12, 0.5, -0.205).rotation.z = 0.5;
  for (const sh of [r.shL, r.shR]) for (const y of [-0.42, -0.5, -0.58]) box(sh, 0.225, 0.04, 0.245, std(0x3a3c52), 0, y, 0);
  for (const h of [r.hipL, r.hipR]) for (const y of [-0.5, -0.6]) box(h, 0.285, 0.04, 0.315, std(0x3a3c52), 0, y, 0);
  for (const sx of [-1, 1]) { const b = box(r.body, 0.05, 0.95, 0.03, steel, 0, 0.5, 0.26); b.rotation.z = sx * 0.6; const hl = box(r.body, 0.07, 0.24, 0.05, scarf, sx * -0.3, 0.9, 0.26); hl.rotation.z = sx * 0.6; }
  const blade = new THREE.Group();
  blade.add(new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 1.0), glowMat(2.2, 0.8, 3.4)));
  blade.position.set(0, -0.7, -0.5); blade.visible = false; r.shR.add(blade);
  r.boostFx = (b, t) => { blade.visible = b; blade.scale.set(1 + Math.sin(t * 40) * 0.2, 1 + Math.sin(t * 40) * 0.2, 1); tails.forEach((g, i) => g.rotation.x = -(0.5 + Math.sin(t * 9 + i * 1.7) * 0.25)); };
  return r;
}
// ---------- MVP roster: refined block riders ----------
function buildSpeed() {
  const R = 0xc8102e, G = 0x0a6a3a, S = 0x6a4028;
  const r = humanoid({ skin: S, shirt: R, pants: G, shoes: 0xf2f2f2, sleeves: S, eyes: 0x1a1008, eyeH: 0.1, brows: 0x0c0a08, lips: 0x5a3028 });
  for (const sh of [r.shL, r.shR]) box(sh, 0.25, 0.26, 0.27, std(G), 0, -0.08, 0);
  box(r.body, 0.2, 0.05, 0.02, std(G), 0, 0.74, -0.205);
  box(r.body, 0.14, 0.2, 0.02, std(0xf2f2f2), 0, 0.42, -0.205); box(r.body, 0.2, 0.26, 0.01, std(0xf2f2f2), 0, 0.45, 0.206);
  box(r.body, 0.1, 0.1, 0.02, std(0xffc83a), 0.2, 0.6, -0.205);
  for (const h of [r.hipL, r.hipR]) { box(h, 0.275, 0.3, 0.305, r.mats.skin, 0, -0.45, 0); box(h, 0.285, 0.26, 0.31, std(0xf2f2f2), 0, -0.63, 0); }
  box(r.head, 0.2, 0.07, 0.02, std(0xf4f4f4), 0, 0.12, -0.268);
  const H = r.mats.hair = std(0x0c0a08, { roughness: 0.9 });
  box(r.head, 0.58, 0.1, 0.54, H, 0, 0.59, 0.01);
  for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) { const c = box(r.head, 0.08, rand(0.14, 0.24), 0.08, H, -0.22 + i * 0.11, 0.68, -0.18 + j * 0.13); c.rotation.set(rand(-0.3, 0.3), 0, rand(-0.3, 0.3)); }
  const bolt = new THREE.Mesh(new THREE.OctahedronGeometry(0.09), glowMat(3.2, 2.6, 0.4)); bolt.position.set(0, 1.7, 0); r.body.add(bolt);
  r.boostFx = (b, t) => { bolt.visible = b; bolt.rotation.y = t * 9; bolt.scale.setScalar(1 + Math.sin(t * 20) * 0.3); };
  return r;
}
{
  const B = { 'NOVA': buildNova, 'SHADE': buildShade, 'DONALD TRUMP': buildTrump, 'CLAVICULAR': buildClav, 'ANDREW TATE': buildTate, 'ISHOWSPEED': buildSpeed };
  const keep = Object.keys(B).map(n => Object.assign(CHARS.find(c => c.name === n), { build: B[n], feat: 1, style: n === 'SHADE' ? 'ninja' : '' }));
  CHARS.splice(0, CHARS.length, ...keep);
}

// tier gear that reads from the chase camera: cape, back emblem, energy wings, halo
const GEAR = {
  'NOVA': { cape: null, wing: [0.4, 2.6, 3.2] },
  'SHADE': { cape: 0x14141e, hem: 0x9a3aff, wing: [2.2, 0.8, 3.4] },
  'DONALD TRUMP': { cape: 0xb22234, hem: 0xf4f4f4, wing: [3.2, 2.4, 0.5] },
  'CLAVICULAR': { cape: 0xe8f6ff, hem: 0x2ad6ff, wing: [0.6, 2.2, 3.2] },
  'ANDREW TATE': { cape: 0x111114, hem: 0xc9a227, wing: [3.2, 2.4, 0.5] },
  'ISHOWSPEED': { cape: 0x0a6a3a, hem: 0xc8102e, wing: [3.2, 2.4, 0.4] },
};
function addGear(r, name) {
  const g = GEAR[name]; r.gear = [new THREE.Group(), new THREE.Group(), new THREE.Group()];
  r.gear.forEach(x => { x.visible = false; r.body.add(x); });
  if (g.pole) { const p = box(r.gear[0], 0.07, 1.25, 0.07, std(0xc8201c, { roughness: 0.4 }), 0, 0.45, 0.27); p.rotation.z = 0.6; box(r.gear[0], 0.09, 0.1, 0.09, std(0xffc83a, { metalness: 0.8, roughness: 0.3 }), 0.34, 0.95, 0.27).rotation.z = 0.6; }
  if (g.cape) {
    const c = r.cape = grp(r.gear[0], 0, 0.76, 0.215);
    box(c, 0.74, 1.0, 0.035, std(g.cape, { roughness: 0.7 }), 0, -0.5, 0.02); box(c, 0.76, 0.16, 0.04, std(g.hem, { roughness: 0.6 }), 0, -0.95, 0.02);
    box(c, 0.8, 0.09, 0.44, std(g.hem), 0, 0.03, -0.2);
  }
  const wm = new THREE.MeshBasicMaterial({ color: new THREE.Color(...g.wing), transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  r.wings = [-1, 1].map(sd => {
    const w = grp(r.gear[1], sd * 0.22, 0.6, 0.24);
    for (let i = 0; i < 4; i++) { const f = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.95 - i * 0.16), wm); f.position.set(sd * (0.16 + i * 0.2), 0.12 - i * 0.07, 0.02 + i * 0.03); f.rotation.z = -sd * (0.5 + i * 0.2); w.add(f); }
    w.userData.sd = sd; return w;
  });
  const halo = r.halo = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.035, 8, 32), new THREE.MeshBasicMaterial({ color: new THREE.Color(...g.wing) })); halo.rotation.x = Math.PI / 2; halo.position.set(0, 1.72, 0); r.gear[2].add(halo);
  for (const sh of [-1, 1]) { const o = new THREE.Mesh(new THREE.OctahedronGeometry(0.1), new THREE.MeshBasicMaterial({ color: new THREE.Color(...g.wing) })); o.position.set(sh * 0.62, 1.0, 0.1); r.gear[2].add(o); (r.orbsG = r.orbsG || []).push(o); }
}
function animGear(R, t, F) {
  if (R.cape) R.cape.rotation.x = -(0.12 + 0.3 * F + Math.sin(t * 11) * 0.12 * (0.4 + F));
  if (R.wings) for (const w of R.wings) { w.rotation.y = w.userData.sd * (0.25 + Math.sin(t * 7) * 0.3); }
  if (R.halo) { R.halo.rotation.z = t * 2; R.orbsG.forEach((o, i) => { o.rotation.y = t * 4; o.position.y = 1.0 + Math.sin(t * 5 + i * 3) * 0.12; }); }
}
voiceOn = false;
let flyK = 0;
function animRig(t, k, b, air, menu) {
  flyK = lerp(flyK, menu ? 0 : 1, 0.08);
  const F = flyK, kick = Math.sin(t * (5 + k * 6)) * 0.22, R = rig;
  R.root.rotation.x = -(b ? 1.2 : 1.0) * F; R.root.position.set(0, 0, 1.0 * F);
  R.body.rotation.x = 0; R.head.rotation.x = 0.85 * F;
  R.hipL.rotation.x = kick * F + (1 - F) * 0.12; R.hipR.rotation.x = -kick * F - (1 - F) * 0.08;
  const sway = Math.sin(t * 2.2) * 0.08;
  if (def.style === 'ninja') { R.shL.rotation.set(-0.5 * F, 0, -0.3 - sway); R.shR.rotation.set(b ? 2.9 * F : -0.5 * F, 0, b ? 0 : 0.3 + sway); }
  else if (def.name === 'NOVA') { R.shL.rotation.set(-0.45 * F, 0, -0.55 * F - sway); R.shR.rotation.set((b ? 2.95 : -0.45) * F, 0, b ? 0 : 0.55 * F + sway); }
  else if (def.name === 'DONALD TRUMP') { R.shL.rotation.set(2.9 * F, 0, -0.45 * F - sway); R.shR.rotation.set(2.9 * F, 0, 0.45 * F + sway); }
  else if (def.name === 'ISHOWSPEED') { R.shL.rotation.set(-0.35 * F, 0, -1.2 * F - sway); R.shR.rotation.set(-0.35 * F, 0, 1.2 * F + sway); }
  else { R.shL.rotation.set(2.95 * F, 0, -0.12 - sway); R.shR.rotation.set(2.95 * F, 0, 0.12 + sway); }
  if (R.tie) R.tie.rotation.x = 0.2 + Math.sin(t * 14) * 0.25 * F;
  animGear(R, t, F);
  R.boostFx?.(b, t);
}
const dimC = c => { const m = Math.max(c.r, c.g, c.b); if (m > 0.62) c.multiplyScalar(0.62 / m); return c; };
function dimRig(r) { r.root.traverse(o => { if (o.isMesh && o.material.isMeshStandardMaterial) { dimC(o.material.color); o.material.envMapIntensity = 0.25; } }); }
function blockTier(n) {
  const r = rig; r.tier = n; r.orig = r.orig || {};
  for (const k in r.orig) { const m = r.mats[k]; m.color.copy(r.orig[k].c); m.emissive.copy(r.orig[k].e); }
  if (r.hairBase0) r.hairBase.copy(r.hairBase0);
  for (const a of Object.values(r.acc || {})) a.visible = false;
  if (!r.gear) addGear(r, def.name);
  r.gear.forEach((x, i) => x.visible = i < n);
  dimRig(r);
  for (let i = 0; i < n; i++) {
    const t = def.tiers[i];
    for (const [key, list] of [['c', t.c], ['e', t.e]]) for (const [k, v] of Object.entries(list || {})) {
      if (k === 'hair' && r.hairBase && key === 'c') { r.hairBase.set(v); continue; }
      const m = r.mats?.[k]; if (!m) continue;
      if (!r.orig[k]) r.orig[k] = { c: m.color.clone(), e: m.emissive.clone() };
      (key === 'c' ? m.color : m.emissive).set(v);
    }
    for (const a of t.acc || []) if (r.acc?.[a]) r.acc[a].visible = true;
  }
  dimRig(r); if (r.hairBase) dimC(r.hairBase);
}
