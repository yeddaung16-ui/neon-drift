// ---------- extra visual fx ----------
const FX = (() => {
  const add = o => ({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, ...o });
  // speed lines along the sides and overhead (never in the lanes)
  const lineGeo = new THREE.BoxGeometry(0.05, 0.05, 1), lines = [];
  const lineMat = new THREE.MeshBasicMaterial(add({ color: 0xffffff, opacity: 0 }));
  const place = l => { const side = Math.random() < 0.5 ? -1 : 1, top = Math.random() < 0.25; l.position.set(top ? rand(-6, 6) : side * rand(5.5, 16), top ? rand(6, 11) : rand(0.3, 7), rand(-160, -40)); l.scale.z = rand(4, 12); };
  for (let i = 0; i < 70; i++) { const l = new THREE.Mesh(lineGeo, lineMat); place(l); l.position.z = rand(-160, 10); scene.add(l); lines.push(l); }
  // shockwave rings
  const ringGeo = new THREE.RingGeometry(0.82, 1, 40), rings = [];
  for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial(add({ side: THREE.DoubleSide, opacity: 0 }))); m.visible = false; scene.add(m); rings.push({ m, t: 1, life: 1, grow: 1 }); }
  let ri = 0;
  function ring(x, y, z, col, grow = 9, life = 0.45, flat = true) {
    const r = rings[ri = (ri + 1) % rings.length]; r.t = 0; r.life = life; r.grow = grow; r.m.visible = true;
    r.m.position.set(x, y, z); r.m.rotation.set(flat ? -Math.PI / 2 : 0, 0, 0); r.m.material.color.copy(norm(col)); r.m.scale.setScalar(0.3);
  }
  // debris chunks
  const debGeo = new THREE.BoxGeometry(0.34, 0.34, 0.34), debris = [];
  for (let i = 0; i < 48; i++) { const m = new THREE.Mesh(debGeo, new THREE.MeshBasicMaterial({ color: 0xffffff })); m.visible = false; scene.add(m); debris.push({ m, v: new THREE.Vector3(), t: 9 }); }
  let di = 0;
  function smash(x, y, z, col, n = 9) {
    for (let k = 0; k < n; k++) {
      const d = debris[di = (di + 1) % debris.length]; d.t = 0; d.m.visible = true; d.m.position.set(x + rand(-0.6, 0.6), y + rand(-0.6, 0.8), z);
      d.m.material.color.copy(col).multiplyScalar(rand(0.25, 0.6)); d.m.scale.setScalar(rand(0.5, 1.4));
      const side = d.m.position.x >= x ? 1 : -1; d.v.set(side * rand(5, 16), rand(4, 13), rand(-14, -2));
    }
    ring(x, y, z, col, 11, 0.4, false);
  }
  // power aura: ground disc + rising pillar + twin streaks
  const discTex = canvasTex(128, 128, (c, w) => { const g = c.createRadialGradient(64, 64, 8, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(0.5, 'rgba(255,255,255,0.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, w); });
  const disc = new THREE.Mesh(new THREE.PlaneGeometry(5, 5), new THREE.MeshBasicMaterial(add({ map: discTex, opacity: 0 }))); disc.rotation.x = -Math.PI / 2; scene.add(disc);
  const pillarTex = canvasTex(8, 128, (c, w, h) => { const g = c.createLinearGradient(0, h, 0, 0); g.addColorStop(0, 'rgba(255,255,255,0.7)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
  const pillar = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 4.5, 20, 1, true), new THREE.MeshBasicMaterial(add({ map: pillarTex, opacity: 0, side: THREE.DoubleSide }))); scene.add(pillar);
  const streakTex = canvasTex(8, 128, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,0.8)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
  const streaks = [-1, 1].map(s => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 9), new THREE.MeshBasicMaterial(add({ map: streakTex, opacity: 0, side: THREE.DoubleSide }))); m.rotation.x = -Math.PI / 2; m.userData.s = s; scene.add(m); return m; });
  // screen tint
  const tint = document.createElement('div'); tint.style.cssText = 'position:fixed;inset:0;pointer-events:none;opacity:0;transition:opacity .25s;z-index:1'; document.body.appendChild(tint);
  let hurtT = 0;
  function hurt() { hurtT = 0.5; }
  const css = c => 'rgba(' + [c.r, c.g, c.b].map(v => Math.min(255, v / Math.max(c.r, c.g, c.b, 1) * 255) | 0).join(',');
  function update(dt, dz, ws, boosting, playing) {
    const k = playing ? clamp((ws - 30) / 70, 0, 1) : 0, X = ship.position.x, Y = ship.position.y;
    lineMat.opacity = lerp(lineMat.opacity, playing ? 0.1 + k * 0.3 + (boosting ? 0.25 : 0) : 0, 0.08);
    lineMat.color.lerp(boosting ? tmpC.copy(norm(curAura)) : tmpC.setRGB(1, 1, 1), 0.1);
    for (const l of lines) { l.position.z += dz * 2.2; if (l.position.z > 12) place(l); }
    for (const r of rings) if (r.m.visible) { r.t += dt; const u = r.t / r.life; if (u >= 1) { r.m.visible = false; continue; } r.m.scale.setScalar(0.3 + r.grow * (1 - (1 - u) * (1 - u))); r.m.material.opacity = (1 - u) * 0.7; r.m.position.z += dz * 0.5; }
    for (const d of debris) if (d.m.visible) { d.t += dt; if (d.t > 1.1) { d.m.visible = false; continue; } d.v.y -= 30 * dt; d.m.position.addScaledVector(d.v, dt); d.m.position.z += dz * 0.4; d.m.rotation.x += dt * 9; d.m.rotation.z += dt * 7; if (d.m.position.y < 0.15) { d.m.position.y = 0.15; d.v.y *= -0.4; } }
    const a = boosting && playing ? 1 : 0;
    disc.material.opacity = lerp(disc.material.opacity, a * 0.45 + (playing && tier ? 0.12 : 0), 0.15); disc.material.color.copy(norm(curAura)); disc.position.set(X, 0.06, 0); disc.rotation.z += dt * 2; disc.scale.setScalar(1 + Math.sin(t * 12) * 0.08);
    pillar.material.opacity = lerp(pillar.material.opacity, a * 0.16, 0.15); pillar.material.color.copy(norm(curAura)); pillar.position.set(X, Y + 2.2, 0); pillar.rotation.y += dt * 5; pillar.scale.x = pillar.scale.z = 1 + Math.sin(t * 16) * 0.06;
    for (const s of streaks) { s.material.opacity = lerp(s.material.opacity, a * 0.5 + (playing ? k * 0.2 : 0), 0.15); s.material.color.copy(norm(boosting ? curAura : def.trail)); s.position.set(X + s.userData.s * 0.45, 0.07, 4.9); }
    hurtT -= dt;
    if (hurtT > 0) { tint.style.background = 'radial-gradient(ellipse at center,transparent 35%,rgba(255,20,40,.75) 100%)'; tint.style.opacity = 1; }
    else if (a) { tint.style.background = 'radial-gradient(ellipse at center,transparent 55%,' + css(curAura) + ',.3) 100%)'; tint.style.opacity = 1; }
    else tint.style.opacity = 0;
  }
  const tmpC = new THREE.Color(), nC = new THREE.Color();
  const norm = c => nC.copy(c).multiplyScalar(1 / Math.max(c.r, c.g, c.b, 1));
  return { ring, smash, hurt, update };
})();
