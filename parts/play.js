// ---------- game state ----------
let state = 'menu', score = 0, best = +(localStorage.getItem('neonDriftBest') || 0), lives = 3, speed = 30, elapsed = 0;
let power = 0, boosting = false, powerT = 0, invuln = 0, shake = 0, timeScale = 1, spawnAcc = 0, gridOff = 0, deadTimer = 0, streak = 0;
let lane = 1, jumpY = 0, jumpV = 0, shipVX = 0, chatT = 0;
$('best').textContent = 'BEST ' + Math.floor(best);
function setLives() { $('lives').textContent = '\u2665'.repeat(lives) + '\u2661'.repeat(Math.max(0, 3 - lives)); }

let bossC = 0, bossWarned = false, challengeDone = false;
const Q = new URLSearchParams(location.search), CH = { beat: +Q.get('beat') || 0, by: (Q.get('by') || '').slice(0, 24) };
if (CH.beat) { const el = $('challenge'); el.style.display = 'block'; el.textContent = '\u2694 CHALLENGE: BEAT ' + CH.beat.toLocaleString() + (CH.by ? ' (SET WITH ' + CH.by.toUpperCase() + ')' : ''); }
if (Q.has('debug')) window.ND = { score: v => score = v, boss: v => bossC = v, power: v => power = v, over: () => gameOver(), char: n => setChar(CHARS.findIndex(c => c.name === n)), names: () => CHARS.map(c => c.name), spec: () => { spec = 1; useSpecial(); }, fight: () => { BF.next = 0; }, bf: () => ({ on: BF.on, hp: BF.hp, shots: BF.shots.length, clip: CLIP.blob ? CLIP.blob.size : 0, recs: CLIP.recs.length }), tier: n => setTier(n), start: () => startGame(), warp: n => { for (let i = 0; i < n * 30; i++) tick(1 / 30); }, key: c => dispatchEvent(new KeyboardEvent('keydown', { code: c })), god: v => invuln = v, state: () => ({ score, tier, bossC, state, lane, lives, blocks: blocks.length }) };
function bossHit(n) { bossC = clamp(bossC + n, 0, 1); }
function loseLife() {
  lives--; setLives(); streak = 0;
  invuln = 1.6; shake = 1; timeScale = 0.25; flash(); sfx.hit();
  if (lives <= 0) gameOver();
}
//@@SHARE@@
function startGame() {
  initAudio();
  clearWorld();
  state = 'play'; score = 0; lives = 3; speed = 34; elapsed = 0; power = 0.5; powerT = 0; boosting = false; invuln = 1.2; spawnAcc = 1e9; streak = 0; chatT = 6;
  lane = 1; jumpY = 0; jumpV = 0; ship.visible = true; ship.position.x = 0; ship.rotation.set(0, 0, 0);
  setLives(); setTier(0); bossC = 0; bossWarned = false; challengeDone = false;
  $('menu').classList.add('hidden'); $('roster').classList.add('hidden'); $('over').classList.add('hidden'); $('hud').classList.add('on'); $('boostBtn').classList.add('on');
  $('hint').classList.add('on'); setTimeout(() => $('hint').classList.remove('on'), 4500);
  say(def.lines.start);
  spec = 0; clearSpecial(); bossFightReset(); clipStart(); $('specBtn').classList.add('on');
}
function gameOver() {
  takeSnap(); cardScore = score;
  $('boostBtn').classList.remove('on'); $('specBtn').classList.remove('on'); setTimeout(() => clipStop(), 1500); state = 'dead'; deadTimer = 0; ship.visible = false; boosting = false;
  burst(ship.position.x, 1, 0, curAura, 300, 24, 1.4);
  burst(ship.position.x, 1, 0, new THREE.Color(3.5, 1.6, 0.3), 150, 14, 1.2);
  shake = 1.5; sfx.over(); say(def.lines.over);
  const isBest = score > best;
  if (isBest) { best = score; localStorage.setItem('neonDriftBest', best); }
  $('overTitle').textContent = WORLD.boss.name + ' CAUGHT YOU';
  $('final').textContent = Math.floor(score).toLocaleString();
  $('newbest').textContent = isBest ? '\u2605 NEW HIGH SCORE \u2605' : 'BEST ' + Math.floor(best).toLocaleString();
  $('best').textContent = 'BEST ' + Math.floor(best);
  card = makeCard(); $('cardPrev').src = card.toDataURL('image/jpeg', 0.85); $('cardPrev').style.display = 'block';
  setTimeout(() => { $('over').classList.remove('hidden'); $('hud').classList.remove('on'); }, 1100);
}

const tmpV = new THREE.Vector3(), tmpV2 = new THREE.Vector3();
function popup(text, pos, cls) {
  tmpV.copy(pos); tmpV.y += 0.8; tmpV.project(camera);
  const el = document.createElement('div'); el.className = 'popup ' + cls; el.textContent = text;
  el.style.left = clamp((tmpV.x * 0.5 + 0.5) * innerWidth, 90, innerWidth - 90) + 'px'; el.style.top = ((-tmpV.y * 0.5 + 0.5) * innerHeight) + 'px';
  $('popups').appendChild(el); setTimeout(() => el.remove(), 900);
}
function flash2() { const f = $('flash'); f.style.background = 'radial-gradient(ellipse at center,transparent 40%,rgba(255,230,120,.8) 100%)'; flash(); setTimeout(() => f.style.background = '', 400); }
function flash() { const f = $('flash'); f.style.transition = 'none'; f.style.opacity = 1; requestAnimationFrame(() => { f.style.transition = 'opacity .35s'; f.style.opacity = 0; }); }

// ---------- input ----------
function move(d) { if (state !== 'play') return; const n = clamp(lane + d, 0, 2); if (n !== lane) { lane = n; sfx.near(); } }
function jump() {}
const keys = {}; let touchBoost = false;
addEventListener('keyup', e => keys[e.code] = false); addEventListener('blur', () => { for (const k in keys) keys[k] = false; touchBoost = false; });
function toMenu() { state = 'menu'; clearWorld(); ship.visible = true; ship.position.x = 0; $('over').classList.add('hidden'); $('roster').classList.add('hidden'); $('menu').classList.remove('hidden'); }
function showRoster(on) { $('roster').classList.toggle('hidden', !on); $('menu').classList.toggle('hidden', on); }
addEventListener('keydown', e => {
  const c = e.code, rosterOpen = !$('roster').classList.contains('hidden');
  if (c === 'Space' || c.startsWith('Arrow')) e.preventDefault();
  keys[c] = true;
  if (e.repeat) return;
  if (c === 'KeyV') { voiceOn = !voiceOn; if (!voiceOn && window.speechSynthesis) speechSynthesis.cancel(); $('mute').textContent = '[M] ' + (musicOn ? 'MUSIC' : 'MUTED') + ' \u00b7 [V] ' + (voiceOn ? 'VOICE' : 'NO VOICE'); }
  if (c === 'KeyM') { musicOn = !musicOn; $('mute').textContent = '[M] ' + (musicOn ? 'MUSIC' : 'MUTED') + ' \u00b7 [V] ' + (voiceOn ? 'VOICE' : 'NO VOICE'); }
  if (rosterOpen) { if (c === 'Escape') showRoster(false); return; }
  if (state === 'menu') {
    if (c === 'Enter' || c === 'Space') startGame();
    else if (c === 'ArrowLeft' || c === 'KeyA') setChar(charIdx - 1, true);
    else if (c === 'ArrowRight' || c === 'KeyD') setChar(charIdx + 1, true);
  } else if (state === 'play') {
    if (c === 'ArrowLeft' || c === 'KeyA') move(-1);
    else if (c === 'ArrowRight' || c === 'KeyD') move(1);
    else if (c === 'KeyF' || c === 'KeyE' || c === 'Enter' || c === 'ArrowDown' || c === 'KeyS') useSpecial();
  } else if (c === 'Enter' && deadTimer > 1) startGame();
});
$('play').onclick = startGame; $('retry').onclick = startGame;
$('clip').onclick = shareClip; $('specBtn').addEventListener('pointerdown', e => { e.stopPropagation(); useSpecial(); });
$('share').onclick = shareCard; $('save').onclick = saveCard; $('copy').onclick = shareLink;
$('prev').onclick = () => setChar(charIdx - 1, true); $('next').onclick = () => setChar(charIdx + 1, true);
$('all').onclick = () => showRoster(true); $('back').onclick = () => showRoster(false); $('change').onclick = toMenu;
$('all').textContent = 'ALL RIDERS (' + CHARS.length + ')';
addEventListener('pointerdown', () => initAudio(), { once: true }); addEventListener('keydown', () => initAudio(), { once: true });
CHARS.forEach((c, j) => {
  const col = '#' + c.aura.clone().multiplyScalar(1 / 3.2).convertLinearToSRGB().getHexString();
  if (c.feat) { const b = document.createElement('button'); b.className = 'card'; b.dataset.n = c.name; b.textContent = c.name; b.onclick = () => setChar(j, true); $('cards').appendChild(b); }
  const b = document.createElement('button'); b.className = 'card big'; b.dataset.n = c.name; b.style.setProperty('--c', col);
  b.innerHTML = '<b>' + c.name + '</b><span>' + c.tag + '</span>'; b.onclick = () => { setChar(j, true); showRoster(false); }; $('grid').appendChild(b);
});
addEventListener('touchstart', () => document.body.classList.add('touch'), { once: true });
{ const bb = $('boostBtn'); bb.addEventListener('pointerdown', e => { e.stopPropagation(); touchBoost = true; }); for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) bb.addEventListener(ev, () => touchBoost = false); }
const swipes = new Map();
addEventListener('pointerdown', e => { if (e.target.closest && e.target.closest('button')) return; swipes.set(e.pointerId, { x: e.clientX, y: e.clientY, done: false }); });
addEventListener('pointermove', e => {
  const s = swipes.get(e.pointerId); if (!s || s.done) return;
  const dx = e.clientX - s.x, dy = e.clientY - s.y;
  if (Math.abs(dx) > 28 && Math.abs(dx) > Math.abs(dy)) { s.done = true; move(dx > 0 ? 1 : -1); }
  else if (dy < -28) { s.done = true; jump(); }
});
const endSwipe = e => { const s = swipes.get(e.pointerId); if (s && !s.done && e.type === 'pointerup' && e.pointerType !== 'mouse') { const dx = e.clientX - s.x, dy = e.clientY - s.y; if (Math.abs(dx) >= 10 || Math.abs(dy) >= 10) { if (Math.abs(dx) > Math.abs(dy)) move(dx > 0 ? 1 : -1); } else if (s.x < innerWidth * 0.4) move(-1); else if (s.x > innerWidth * 0.6) move(1); } swipes.delete(e.pointerId); };
// Keep the browser's own gestures (swipe back/forward, pull to refresh, pinch) off the game.
for (const ev of ['touchstart', 'touchmove']) document.addEventListener(ev, e => { if (!e.target.closest || !e.target.closest('button, #grid')) e.preventDefault(); }, { passive: false });
for (const ev of ['gesturestart', 'gesturechange']) document.addEventListener(ev, e => e.preventDefault());
addEventListener('pointerup', endSwipe); addEventListener('pointercancel', endSwipe);
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight); composer.setSize(innerWidth, innerHeight);
});

// ---------- loop ----------
const clock = new THREE.Clock();
const camLook = new THREE.Vector3(0, 1.1, 0), camBase = new THREE.Vector3(0, 2.2, 5.2);
let t = 0, camRoll = 0;
// Slow devices: after a second of low frame rate, render fewer pixels, then drop the glow pass.
let slowT = 0, okT = 0, quality = 2, lastF = 0;
function lowerQuality() {
  quality--;
  const pr = quality === 1 ? Math.min(devicePixelRatio, 1) : 0.6;
  renderer.setPixelRatio(pr); composer.setPixelRatio(pr);
  if (quality === 0) { bloom.enabled = false; renderer.shadowMap.enabled = false; }
  fitView();
}
function frame(t) {
  requestAnimationFrame(frame);
  const ms = t - lastF; lastF = t;
  if (quality > 0 && ms < 500 && !document.hidden) {
    if (ms > 30) { slowT += ms; okT = 0; if (slowT > 1200) { slowT = 0; lowerQuality(); } }
    else if ((okT += ms) > 400) slowT = 0;
  }
  tick(Math.min(clock.getDelta(), 0.05)); composer.render();
}
function tick(rawDt) {
  timeScale = lerp(timeScale, 1, 1 - Math.pow(0.02, rawDt));
  const dt = rawDt * timeScale;
  t += dt;
  const inMenu = state === 'menu';

  let worldSpeed;
  if (state === 'play') {
    elapsed += dt;
    speed = Math.min(34 + elapsed * 0.45, 78);
    const want = keys.Space || keys.ShiftLeft || keys.ShiftRight || keys.KeyW || keys.ArrowUp || touchBoost;
    if (!boosting && want && power > 0.15) {
      boosting = true; sfx.boost(); flash2(); shake = Math.max(shake, 0.4);
      popup(def.boostText, tmpV2.set(ship.position.x, 2.8, 0), 'neon-y big'); say(def.lines.boost);
    }
    if (boosting) { power = Math.max(0, power - dt * 0.3); if (!want || power <= 0) { boosting = false; invuln = Math.max(invuln, 0.5); } }
    worldSpeed = speed * (boosting ? 1.7 : 1);
    score += worldSpeed * dt * 0.4 * (boosting ? 2 : 1);
    invuln -= dt;
    chatT -= dt; if (chatT <= 0 && performance.now() - lastSay > 5000) { chatT = rand(7, 11); say(def.lines.chat); }
  } else if (inMenu) { worldSpeed = 10; boosting = false; }
  else { worldSpeed = lerp(speed, 0, clamp(deadTimer / 1.2, 0, 1)); deadTimer += dt; }
  const dz = worldSpeed * dt;

  // player
  const tx = inMenu ? 0 : LANES[lane], px = ship.position.x;
  ship.position.x = lerp(px, tx, 1 - Math.pow(0.0006, dt));
  shipVX = (ship.position.x - px) / Math.max(dt, 0.001);
  if (jumpV !== 0 || jumpY > 0) { jumpV -= 42 * dt; jumpY += jumpV * dt; if (jumpY <= 0) { jumpY = 0; jumpV = 0; if (state === 'play') emitRing(ship.position.x); } }
  if (inMenu) { jumpY = 0; jumpV = 0; }
  ship.position.y = def.ship ? 1 + Math.sin(t * 3.2) * 0.08 : (inMenu ? 0.35 : 1.9) + Math.sin(t * 3.2) * 0.12;
  ship.rotation.z = lerp(ship.rotation.z, clamp(-shipVX * 0.045, -0.6, 0.6), 0.2);
  ship.rotation.y = inMenu ? Math.PI + 0.45 + Math.sin(t * 0.6) * 0.45 : lerp(ship.rotation.y, clamp(-shipVX * 0.03, -0.5, 0.5), 0.2);
  ship.rotation.x = def.ship ? Math.sin(t * 2.1) * 0.03 : 0;
  if (rig.mixer) { rig.setRun(inMenu ? 0 : 1); rig.mixer.update(dt * (inMenu ? 1 : jumpY > 0 ? 0.5 : 1.15 + (worldSpeed - 34) / 90)); }
  ship.visible = state !== 'dead' && !(invuln > 0 && state === 'play' && !boosting && Math.floor(t * 14) % 2 === 0);
  blob.visible = false;
  shadowLight.position.set(ship.position.x + 3, 14, 5); shadowLight.target.position.set(ship.position.x, 0, -1); catcher.position.set(ship.position.x, 0.02, -2);
  shield.material.opacity = lerp(shield.material.opacity, boosting ? 0.16 : 0, 0.15);
  shield.rotation.y += dt * 4; shield.rotation.x += dt * 2.3;
  shipLight.position.set(ship.position.x, 2.2, -1);
  boostLight.position.set(ship.position.x, 1.5, -4);
  boostLight.intensity = lerp(boostLight.intensity, boosting ? 30 : 0, 0.1);

  // light trails only (keeps the road readable)
  if (state === 'play') {
    const X = ship.position.x, Y = ship.position.y;
    if (def.ship) for (const o of [-0.5, 0.5]) emit(X + o, Y, 1.6, rand(-0.4, 0.4), rand(-0.2, 0.4), rand(2, 5), boosting ? curAura : def.trail, 0.3);
    else for (const o of [-0.16, 0.16]) emit(X + o + rand(-0.06, 0.06), Y + 0.35 + rand(-0.06, 0.06), 1.5, rand(-0.3, 0.3), rand(-0.3, 0.3), rand(3, 8), boosting ? curAura : def.trail, boosting ? 0.5 : 0.32);
    if (boosting || tier) { const n = boosting ? 2 : Math.random() < 0.3 ? 1 : 0; for (let i = 0; i < n; i++) { const a = Math.random() * 6.28; emit(X + Math.cos(a) * 0.8, Y + rand(0.2, 2), Math.sin(a) * 0.8, 0, rand(2, 5), 0, curAura, 0.3); } }
  }

  // world scroll
  gridOff = (gridOff + dz) % 3; groundMat.uniforms.uOff.value = gridOff;
  groundMat.uniforms.uPulse.value = lerp(groundMat.uniforms.uPulse.value, boosting ? 1.2 : 0, 0.1);
  sunMat.uniforms.uTime.value = t;
  for (const p of pylons) { p.position.z += dz; if (p.position.z > 15) p.position.z -= 280; }

  if (state === 'play') {
    spawnAcc += dz;
    const gap = worldSpeed * Math.max(0.52, 0.85 - elapsed * 0.004);
    if (spawnAcc > gap) { spawnAcc = 0; if (!BF.on) spawnRow(); else if (Math.random() < 0.5) { const l = Math.floor(Math.random() * 3); for (let i = 0; i < 3; i++) spawnOrb(LANES[l], SPAWN_Z - i * 4.5); } }
  }

  const sx = ship.position.x;
  for (let i = blocks.length - 1; i >= 0; i--) {
    const b = blocks[i], u = b.userData;
    b.position.z += dz;
    if (u.roll) u.roll.rotation.x += dt * 5;
    if (u.spinY) u.spinY.rotation.y += dt * 1.5;
    if (u.spinZ) u.spinZ.rotation.z += dt * 4;
    if (u.spinZ2) u.spinZ2.rotation.z += dt * 2;
    const dx = Math.abs(b.position.x - sx), bz = b.position.z;
    if (state === 'play' && dx < 1.3 && Math.abs(bz) < 1.2 && true) {
      if (boosting) {
        burst(b.position.x, 1.2, bz - 3, curAura, 40, 14, 0.6); removeBlock(i);
        score += 100; sfx.smash(); shake = Math.max(shake, 0.3); popup('SMASH +100', ship.position, 'neon-p'); bossHit(-0.02); addSpec(0.12);
        continue;
      } else if (invuln <= 0) {
        burst(b.position.x, 1.2, bz - 3, blockColors[0], 40, 14, 0.6); removeBlock(i);
        bossHit(0.25); loseLife(); continue;
      }
    }
    if (state === 'play' && !u.passed && bz > 1.5) {
      u.passed = true;
      if (u.low && dx < 1.3 && jumpY > 0.5 && !boosting) { score += 50; popup('NICE JUMP +50', ship.position, 'neon-c'); }
    }
    if (bz > 14) removeBlock(i);
  }
  for (let i = orbs.length - 1; i >= 0; i--) {
    const o = orbs[i];
    o.position.z += dz; o.userData.t += dt;
    o.rotation.y += dt * 3;
    o.position.y = o.userData.y + Math.sin(o.userData.t * 4) * 0.15;
    if (state === 'play') {
      const dx = o.position.x - sx, dy = o.position.y - (ship.position.y + (def.ship ? 0 : 1.2)), oz = o.position.z;
      if (boosting && Math.abs(oz) < 6) { o.position.x -= dx * Math.min(1, dt * 12); o.userData.y = lerp(o.userData.y, 2.5, 0.2); }
      if (Math.abs(dx) < 1.4 && Math.abs(oz) < 1.5 && Math.abs(dy) < 4) {
        streak++; score += 50; power = Math.min(1, power + 0.08); addSpec(0.045); sfx.orb(streak % 12); bossHit(-0.02);
        burst(o.position.x, o.position.y, oz - 2, ORB_COLOR, 12, 6, 0.35);
        if (streak === 15 || streak === 40) { popup(streak + ' STREAK!', tmpV2.set(sx, 3, 0), 'neon-y'); say(def.lines.hype); }
        removeOrb(i); continue;
      }
    }
    if (o.position.z > 14) removeOrb(i);
  }

  // outfit upgrades, challenge
  if (state === 'play') {
    const nt = TIER_AT.filter(v => score >= v).length;
    if (nt > tier) {
      setTier(nt); const lb = def.tiers[nt - 1].label;
      popup('\u2605 ' + lb + ' \u2605', tmpV2.set(ship.position.x, 3.2, 0), 'neon-y big'); flash2(); sfx.boost();
      burst(ship.position.x, 1.2, 0, curAura, 60, 10, 0.7); say(def.lines.hype);
    }
    if (CH.beat && !challengeDone && score > CH.beat) { challengeDone = true; popup('CHALLENGE BEATEN!', tmpV2.set(ship.position.x, 3.6, 0), 'neon-c big'); }
  }
  // boss chase
  if (state === 'play') {
    if (elapsed > 15 && !BF.on) bossC += dt * 0.008 * (1 + elapsed / 120);
    if (boosting) bossC -= dt * 0.1;
    bossC = clamp(bossC, 0, 1);
    if (bossC > 0.65 && !bossWarned) { bossWarned = true; popup(WORLD.boss.name + ' IS CATCHING UP!', tmpV2.set(ship.position.x, 3.4, 0), 'neon-p'); }
    if (bossC < 0.45) bossWarned = false;
    if (bossC >= 1 && invuln <= 0) { popup(WORLD.boss.name + ' GOT YOU!', tmpV2.set(ship.position.x, 3, 0), 'neon-p'); bossC = 0.5; loseLife(); }
  }
  updateSpecial(dt, dz);
  const fighting = updateBossFight(dt, dz);
  if (bossObj && !fighting) {
    bossObj.rotation.y = 0;
    const bt = state === 'play' ? bossC : state === 'dead' ? 1.25 : 0;
    const by = inMenu ? -6 : state === 'dead' ? 2.2 : 1.0 + bt * 1.4 + Math.sin(t * 3) * 0.06;
    const bk = 1 - Math.exp(-Math.min(dt, 0.1) * 3);
    bossObj.position.y = lerp(bossObj.position.y, by, bk);
    bossObj.position.x = lerp(bossObj.position.x, ship.position.x * 0.7, bk);
    bossObj.position.z = lerp(bossObj.position.z, state === 'dead' ? 3 : 5.2, bk);
    bossObj.scale.setScalar(lerp(bossObj.scale.x, state === 'dead' ? 1 : 0.5, bk)); bossObj.rotation.x = state === 'dead' ? -0.25 : -0.65;
    bossObj.rotation.z = Math.sin(t * 2.2) * 0.06;
    bossObj.userData.hands.forEach((h, i) => { h.position.z = 0.4 + Math.sin(t * 5 + i * 3) * 0.4 * bt; h.rotation.x = Math.sin(t * 6 + i) * 0.3; });
    if (bossObj.userData.flash) bossObj.userData.flash.visible = Math.sin(t * 9) > 0.7;
    $('bossFill').style.width = (bossC * 100) + '%'; $('bossWrap').classList.toggle('hot', bossC > 0.65);
  }

  updateParticles(dt, dz);

  // camera
  const fov = 66 + (boosting ? 10 : 0) + (worldSpeed - 34) * 0.08;
  camera.fov = lerp(camera.fov, fov, 0.06); camera.updateProjectionMatrix();
  shake = Math.max(0, shake - rawDt * 2.2);
  const sh = shake * shake * 0.5;
  if (inMenu) { camBase.lerp(tmpV2.set(2.3, 1.5, 4.6), 0.06); camLook.lerp(tmpV2.set(0, 1.75, 0), 0.06); }
  else { camBase.lerp(tmpV2.set(sx * 0.55, 4.9, 7.4), 0.08); camLook.lerp(tmpV2.set(sx * 0.9 + shipVX * 0.12, 1.5, -20), 0.08); }
  camera.position.set(camBase.x + rand(-sh, sh), camBase.y + rand(-sh, sh), camBase.z);
  camera.lookAt(camLook);
  camRoll = lerp(camRoll, inMenu ? 0 : clamp(-shipVX * 0.011, -0.2, 0.2), 1 - Math.pow(0.004, rawDt));
  camera.rotation.z += camRoll;

  if (state === 'play') {
    $('score').textContent = Math.floor(score).toLocaleString();
    $('boostFill').style.width = (power * 100) + '%';
    $('boost').classList.toggle('ready', boosting);
    $('powerLbl').textContent = boosting ? def.boostText : 'BOOST';
    const sr = spec >= 1 && specT <= 0; $('specFill').style.width = ((specT > 0 ? specT / specDef.dur : spec) * 100) + '%'; $('specWrap').classList.toggle('ready', sr);
    $('specLbl').textContent = specT > 0 ? specDef.name : sr ? '[F] ' + SPECIALS[def.name].name : 'SPECIAL'; $('specBtn').classList.toggle('ready', sr);
  }
}
function emitRing(x) { for (let k = 0; k < 10; k++) { const a = k / 10 * 6.28; emit(x, 0.08, 0, Math.cos(a) * 3, 0.4, Math.sin(a) * 3, def.trail, 0.25); } }
setLives();
setChar(charIdx);
// A save that arrives after startup still restores the best score and, on the menu, the rider.
ST.onLate = () => {
  best = Math.max(best, +(localStorage.getItem('neonDriftBest') || 0)); $('best').textContent = 'BEST ' + Math.floor(best);
  const k = CHARS.findIndex(c => c.name === localStorage.getItem('neonDriftRider'));
  if (state === 'menu' && k >= 0 && k !== charIdx) setChar(k);
};
$('loading').remove();
frame();
</script>
</body>
</html>
