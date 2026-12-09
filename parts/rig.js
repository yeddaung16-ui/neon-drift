let charIdx = 0, def, rig, model;
{ const saved = localStorage.getItem('neonDriftRider'), k = CHARS.findIndex(c => c.name === saved); charIdx = k < 0 ? 0 : k; }
const models = {};
function setChar(i, speak) {
  charIdx = (i + CHARS.length) % CHARS.length; def = CHARS[charIdx]; if (speak) localStorage.setItem('neonDriftRider', def.name);
  if (model) ship.remove(model);
  if (!models[def.name]) {
    const m = new THREE.Group(); let r;
    if (def.ship) { r = buildShip(); m.add(r.root); m.traverse(o => { if (o.isMesh) o.castShadow = true; }); }
    else { r = makeHuman(GLTF, RIDERS[def.name]); r.root.rotation.y = Math.PI; m.add(r.root); m.scale.setScalar(1.3); }
    models[def.name] = { r, m };
  }
  ({ r: rig, m: model } = models[def.name]);
  ship.add(model);
  shield.position.y = def.ship ? 0 : 1.1;
  $('charName').textContent = def.name;
  $('charTag').innerHTML = def.tag + '<br><small>CHASED BY ' + def.world.boss.name + ' &middot; OUTFITS: ' + def.tiers.map(t => t.label).join(' \u2192 ') + '</small>';
  document.querySelectorAll('.card').forEach(c => c.classList.toggle('on', c.dataset.n === def.name));
  applyWorld(def.world); STEP = 60 / def.song.bpm / 4; stepIdx = 0; setTier(0);
  if (speak) say(def.lines.pick);
}
