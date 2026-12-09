// ---------- special moves ----------
const SPECIALS = {
  'NOVA': { name: 'STAR CANNON', kind: 'beam', dur: 2.2, say: 'Star cannon, full power!' },
  'SHADE': { name: 'MIRROR CLONES', kind: 'clones', dur: 7, say: 'Mirror clones, with me!' },
  'DONALD TRUMP': { name: 'BUILD THE WALL', kind: 'wall', dur: 9, say: 'We are building the wall!' },
  'CLAVICULAR': { name: 'FRAME MOG', kind: 'nuke', dur: 3, say: 'Everybody gets mogged.' },
  'ANDREW TATE': { name: 'BUGATTI', kind: 'ram', dur: 6, say: 'What color is your Bugatti?' },
  'ISHOWSPEED': { name: 'SONIC BARK', kind: 'nuke', dur: 3, say: 'WOOF WOOF WOOF!' },
};
let spec = 0, specT = 0, specDef = null, specObj = null, specTick = 0;
const specGroup = new THREE.Group(); scene.add(specGroup);
function clearSpecial() { specT = 0; while (specGroup.children.length) specGroup.remove(specGroup.children[0]); specObj = null; }
function addSpec(n) { if (specT <= 0 && state === 'play') { const was = spec < 1; spec = Math.min(1, spec + n); if (was && spec >= 1) popup('SPECIAL READY!', tmpV2.set(ship.position.x, 3.6, 0), 'neon-c'); } }
function smashAt(i, col) { const b = blocks[i]; burst(b.position.x, 1.4, b.position.z, col, 40, 16, 0.6); FX.smash(b.position.x, 1.4, b.position.z, col, 8); removeBlock(i); score += 100; }
function useSpecial() {
  if (state !== 'play' || spec < 1 || specT > 0) return;
  const S = specDef = SPECIALS[def.name]; if (!S) return;
  spec = 0; specT = S.dur; specTick = 0; clearSpecial(); specT = S.dur;
  const X = ship.position.x, col = curAura, nc = new THREE.Color().copy(col).multiplyScalar(1 / Math.max(col.r, col.g, col.b, 1));
  popup(S.name + '!', tmpV2.set(X, 3.4, 0), 'neon-y big'); say([S.say], true); flash2(); sfx.boost(); shake = Math.max(shake, 0.8); timeScale = 0.3;
  FX.ring(X, 0.1, 0, col, 22, 0.8); FX.ring(X, 2.4, 0, col, 12, 0.6, false);
  const add = o => new THREE.MeshBasicMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, ...o });
  if (S.kind === 'beam') {
    const g = new THREE.Group();
    const core = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 130, 16, 1, true), add({ color: 0xffffff, opacity: 0.6 })); core.rotation.x = Math.PI / 2; core.position.z = -68;
    const glow = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 130, 16, 1, true), add({ color: 0x3ac8ff, opacity: 0.3, side: THREE.DoubleSide })); glow.rotation.x = Math.PI / 2; glow.position.z = -68;
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.7, 16, 12), add({ color: 0x9ae6ff, opacity: 0.55 })); ball.position.z = -3.2;
    g.add(core, glow, ball); specGroup.add(g); specObj = g;
  } else if (S.kind === 'clones') {
    specObj = [];
    for (let k = 0; k < 2; k++) { const c = def.build(); c.root.scale.setScalar(1.2); c.root.rotation.x = -1.0; c.root.traverse(o => { if (o.isMesh && o.material.isMeshStandardMaterial) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = 0.75; o.material.emissive.set(0x2a6aff); o.material.emissiveIntensity = 0.5; } }); specGroup.add(c.root); specObj.push(c.root); burst(X, 2.4, 0, new THREE.Color(3, 3, 3), 40, 8, 0.5); }
  } else if (S.kind === 'wall') {
    const g = new THREE.Group(), m = std(0xb8862a, { metalness: 0.7, roughness: 0.35, emissive: 0x6a4a10 });
    for (let r = 0; r < 5; r++) for (let c = 0; c < 9; c++) box(g, 1.3, 0.62, 0.5, m, -5.6 + c * 1.4 + (r % 2) * 0.7 - 0.35, 0.33 + r * 0.66, 0);
    g.position.set(0, -4, 3.2); specGroup.add(g); specObj = g; bossC = 0; lives = Math.min(3, lives + 1); setLives(); popup('+1 LIFE', tmpV2.set(X, 2.6, 0), 'neon-p');
  } else if (S.kind === 'ram') {
    const g = new THREE.Group(), blue = std(0x1d4fd6, { metalness: 0.8, roughness: 0.25 }), dk = std(0x0c0c10);
    box(g, 1.7, 0.42, 3.6, blue, 0, 0.42, 0); box(g, 1.4, 0.36, 1.5, dk, 0, 0.78, 0.2); box(g, 1.75, 0.1, 0.5, dk, 0, 0.66, 1.75);
    for (const [x, z] of [[-0.85, -1.1], [0.85, -1.1], [-0.85, 1.1], [0.85, 1.1]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.3, 14), dk); w.rotation.z = Math.PI / 2; w.position.set(x, 0.36, z); g.add(w); }
    for (const x of [-0.6, 0.6]) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), glowMat(3, 3, 2.4)); l.position.set(x, 0.5, -1.82); g.add(l); const tl = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.08, 0.05), glowMat(3, 0.2, 0.2)); tl.position.set(x, 0.55, 1.82); g.add(tl); }
    specGroup.add(g); specObj = g;
  } else if (S.kind === 'nuke') {
    for (let i = blocks.length - 1; i >= 0; i--) if (blocks[i].position.z > -110) smashAt(i, col);
    for (let k = 0; k < 3; k++) setTimeout(() => { FX.ring(ship.position.x, 2.4, -1, curAura, 30 + k * 14, 0.9, false); FX.ring(ship.position.x, 0.1, 0, curAura, 30 + k * 10, 0.9); }, k * 160);
    bossC = Math.max(0, bossC - 0.4); if (BF.on) bossFightHit();
  }
  if (S.kind !== 'nuke' && BF.on && S.kind !== 'clones') bossFightHit();
}
function updateSpecial(dt, dz) {
  if (state !== 'play') { if (specObj || specT > 0) clearSpecial(); return; }
  if (specT <= 0) return;
  specT -= dt; const S = specDef, X = ship.position.x, Y = ship.position.y;
  if (S.kind === 'beam') {
    specObj.position.set(X, Y + 1.0, 0); specObj.scale.x = specObj.scale.y = (1 + Math.sin(t * 40) * 0.12) * Math.min(1, specT * 3);
    for (let i = blocks.length - 1; i >= 0; i--) { const b = blocks[i]; if (Math.abs(b.position.x - X) < 1.6 && b.position.z < 1) smashAt(i, tmpCol.setRGB(0.6, 2.4, 3.4)); }
    shake = Math.max(shake, 0.25); invuln = Math.max(invuln, 0.3);
  } else if (S.kind === 'clones') {
    const others = LANES.filter((_, i) => i !== lane);
    specObj.forEach((c, k) => { c.position.x = lerp(c.position.x, others[k], 0.2); c.position.y = Y + Math.sin(t * 3 + k) * 0.1; c.position.z = 1.2; });
    for (let i = blocks.length - 1; i >= 0; i--) { const b = blocks[i]; if (Math.abs(b.position.z) < 1.4 && Math.abs(b.position.x - X) > 1.5) smashAt(i, curAura); }
    for (const o of orbs) if (Math.abs(o.position.z) < 3) o.position.x = lerp(o.position.x, X, 0.3);
  } else if (S.kind === 'wall') {
    specObj.position.y = lerp(specObj.position.y, specT < 0.6 ? -4 : 0, 0.15); specObj.position.x = X * 0.5; bossC = 0;
  } else if (S.kind === 'ram') {
    specObj.position.set(X, Math.max(0, Y - 1.75), 0.4); specObj.rotation.z = ship.rotation.z * 0.5; invuln = Math.max(invuln, 0.4);
    for (let i = blocks.length - 1; i >= 0; i--) { const b = blocks[i]; if (Math.abs(b.position.x - X) < 1.5 && Math.abs(b.position.z + 1.5) < 2.2) { smashAt(i, tmpCol.setRGB(0.5, 1.2, 3.4)); shake = Math.max(shake, 0.3); } }
    emit(X + rand(-0.6, 0.6), 0.3, 2.3, rand(-1, 1), rand(0.2, 1), rand(4, 9), tmpCol.setRGB(0.5, 1.2, 3.4), 0.4);
  }
  if (specT <= 0) { clearSpecial(); invuln = Math.max(invuln, 0.6); }
}
const tmpCol = new THREE.Color();

// ---------- boss fight ----------
const BF = { on: false, next: 32, hp: 3, lane: 1, t: 0, shotT: 0, moveT: 0, hitCd: 0, shots: [], warn: null, x: 0 };
const shotGeo = new THREE.IcosahedronGeometry(0.75, 1), shotMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.4, 0.5, 0.3) });
const warnMat = new THREE.MeshBasicMaterial({ color: 0xff2030, transparent: true, opacity: 0, depthWrite: false, fog: false });
const warnStrip = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 60), warnMat); warnStrip.rotation.x = -Math.PI / 2; warnStrip.position.set(0, 0.05, -30); scene.add(warnStrip);
function bossFightReset() { BF.on = false; BF.next = 32; for (const s of BF.shots) scene.remove(s); BF.shots.length = 0; warnMat.opacity = 0; $('bossWrap').classList.remove('fight'); $('bossName').textContent = WORLD.boss.name; }
function bossFightStart() {
  BF.on = true; BF.hp = 3; BF.t = 0; BF.shotT = 2.2; BF.moveT = 3; BF.hitCd = 1; BF.lane = lane; BF.x = bossObj.position.x;
  while (blocks.length) removeBlock(0);
  popup(WORLD.boss.name + ' ATTACKS!', tmpV2.set(ship.position.x, 3.6, 0), 'neon-p big'); say(['BOOST into ' + WORLD.boss.name + ' 3 times!'], true); sfx.over?.(); shake = Math.max(shake, 0.7); flash();
  $('bossWrap').classList.add('fight');
}
function bossFightHit() {
  if (!BF.on || BF.hitCd > 0) return;
  BF.hp--; BF.hitCd = 1.1; score += 500; shake = Math.max(shake, 0.9); timeScale = 0.3; sfx.smash(); flash2();
  const p = bossObj.position; burst(p.x, p.y, p.z, tmpCol.setRGB(3.4, 1.2, 0.3), 120, 22, 0.9); FX.smash(p.x, p.y, p.z, tmpCol, 14); FX.ring(p.x, p.y, p.z, tmpCol, 14, 0.6, false);
  popup(BF.hp > 0 ? 'HIT! +500' : WORLD.boss.name + ' DEFEATED! +2000', tmpV2.set(ship.position.x, 3.4, 0), 'neon-y big');
  if (BF.hp <= 0) { score += 2000; bossC = 0; BF.on = false; BF.next = elapsed + 40; for (const s of BF.shots) scene.remove(s); BF.shots.length = 0; warnMat.opacity = 0; $('bossWrap').classList.remove('fight'); say(def.lines.hype); power = 1; addSpec(0.5); bossObj.position.y = -8; }
  else { BF.lane = (BF.lane + 1 + Math.floor(Math.random() * 2)) % 3; BF.moveT = 3.5; }
}
function updateBossFight(dt, dz) {
  if (state !== 'play') { if (BF.on || BF.shots.length) bossFightReset(); return false; }
  if (!BF.on) { if (elapsed > BF.next && bossObj) bossFightStart(); else return false; }
  BF.t += dt; BF.hitCd -= dt; BF.shotT -= dt; BF.moveT -= dt;
  if (BF.moveT <= 0) { BF.lane = lane; BF.moveT = 3.2; }
  const near = BF.t > 1.5, bz = -12;
  BF.x = lerp(BF.x, LANES[BF.lane], 1 - Math.pow(0.02, dt));
  const k = 1 - Math.exp(-dt * 3.5), o = bossObj;
  o.position.x = lerp(o.position.x, BF.x, k * 2); o.position.y = lerp(o.position.y, 4.3 + Math.sin(t * 3) * 0.3, k); o.position.z = lerp(o.position.z, bz, k);
  o.scale.setScalar(lerp(o.scale.x, 1.5, k)); o.rotation.x = 0; o.rotation.y = 0; o.rotation.z = Math.sin(t * 2.2) * 0.1 + (BF.hitCd > 0.6 ? Math.sin(t * 60) * 0.25 : 0);
  o.userData.hands.forEach((h, i) => { h.position.z = 0.4 + Math.sin(t * 5 + i * 3) * 0.3; });
  // telegraphed shots down the player's lane
  if (BF.shotT <= 0.7 && BF.shotT + dt > 0.7) { BF.warn = lane; warnStrip.position.x = LANES[lane]; }
  warnMat.opacity = BF.shotT <= 0.7 && BF.shotT > 0 ? 0.25 + Math.sin(t * 30) * 0.15 : lerp(warnMat.opacity, 0, 0.2);
  if (BF.shotT <= 0) {
    BF.shotT = Math.max(1.1, 1.9 - BF.t * 0.03);
    const s = new THREE.Mesh(shotGeo, shotMat); s.position.set(LANES[BF.warn ?? lane], 2.6, bz + 3); scene.add(s); BF.shots.push(s); sfx.near();
  }
  const X = ship.position.x;
  for (let i = BF.shots.length - 1; i >= 0; i--) {
    const s = BF.shots[i]; s.position.z += (dz * 0.5 + 14 * dt); s.rotation.x += dt * 6; s.rotation.y += dt * 4;
    emit(s.position.x, s.position.y, s.position.z, rand(-1, 1), rand(-1, 1), -4, tmpCol.setRGB(3.4, 0.6, 0.2), 0.25);
    let gone = s.position.z > 12;
    if (!gone && Math.abs(s.position.z) < 1.3 && Math.abs(s.position.x - X) < 1.3) {
      gone = true; burst(s.position.x, 2.4, 0, tmpCol.setRGB(3.4, 0.6, 0.2), 50, 14, 0.6);
      if (boosting || specT > 0) { score += 150; popup('DEFLECT +150', ship.position, 'neon-c'); sfx.smash(); }
      else if (invuln <= 0) { FX.hurt(); loseLife(); }
    }
    if (gone) { scene.remove(s); BF.shots.splice(i, 1); }
  }
  // boost into the boss: same lane while boosting
  if (near && boosting && Math.abs(X - o.position.x) < 1.4) bossFightHit();
  $('bossName').textContent = WORLD.boss.name + ' \u2665'.repeat(Math.max(BF.hp, 0));
  $('bossFill').style.width = (BF.hp / 3 * 100) + '%';
  if (BF.on && BF.t > 26) { BF.on = false; BF.next = elapsed + 30; popup(WORLD.boss.name + ' RETREATS', tmpV2.set(X, 3.4, 0), 'neon-p'); bossC = Math.min(1, bossC + 0.3); warnMat.opacity = 0; $('bossWrap').classList.remove('fight'); $('bossName').textContent = WORLD.boss.name; }
  return BF.on;
}

// ---------- share clip: rolling recording of the last seconds ----------
const CLIP = { recs: [], blob: null, ok: !IN_FRAME && !!(window.MediaRecorder && HTMLCanvasElement.prototype.captureStream), timer: 0 };
function clipMime() { for (const m of ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm']) if (MediaRecorder.isTypeSupported(m)) return m; return ''; }
function clipNew() {
  const stream = renderer.domElement.captureStream(30);
  try { if (actx && master) { if (!CLIP.dest) { CLIP.dest = actx.createMediaStreamDestination(); master.connect(CLIP.dest); } CLIP.dest.stream.getAudioTracks().forEach(tr => stream.addTrack(tr)); } } catch (e) {}
  const mime = clipMime(), r = { chunks: [], start: performance.now() };
  r.rec = new MediaRecorder(stream, mime ? { mimeType: mime, videoBitsPerSecond: 3e6 } : { videoBitsPerSecond: 3e6 });
  r.rec.ondataavailable = e => { if (e.data.size) r.chunks.push(e.data); };
  r.rec.start(); return r;
}
function clipStart() {
  if (!CLIP.ok) return; clipStop(true); CLIP.blob = null; $('clip').style.display = 'none';
  try {
    CLIP.recs = [clipNew()];
    // two staggered recorders, each restarted every 12s, so one always holds the last 6-12s
    CLIP.timer = setInterval(() => { if (CLIP.recs.length < 2) CLIP.recs.push(clipNew()); else { const old = CLIP.recs.shift(); try { old.rec.stop(); } catch (e) {} CLIP.recs.push(clipNew()); } }, 6000);
  } catch (e) { CLIP.ok = false; }
}
function clipStop(discard) {
  clearInterval(CLIP.timer); const recs = CLIP.recs; CLIP.recs = [];
  if (!recs.length) return;
  const keep = discard ? null : recs[0];
  for (const r of recs) { if (r === keep) { r.rec.onstop = () => { CLIP.blob = new Blob(r.chunks, { type: r.rec.mimeType || 'video/webm' }); $('clip').style.display = ''; }; } try { r.rec.stop(); } catch (e) {} }
}
async function shareClip() {
  if (!CLIP.blob) return;
  copyLink(true);
  const ext = CLIP.blob.type.includes('mp4') ? 'mp4' : 'webm', f = new File([CLIP.blob], 'neon-drift-clip.' + ext, { type: CLIP.blob.type.split(';')[0] });
  if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], title: 'NEON DRIFT', text: 'I scored ' + Math.floor(cardScore).toLocaleString() + ' as ' + def.name + '. Can you beat me? ' + challengeUrl() }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  const a = document.createElement('a'); a.download = f.name; a.href = URL.createObjectURL(CLIP.blob); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
