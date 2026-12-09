// ---------- world objects ----------
const LANES = [-3, 0, 3];
const blockGeo = new THREE.BoxGeometry(2.4, 2.4, 2.4);
const blockEdges = new THREE.EdgesGeometry(blockGeo);
const orbGeo = new THREE.IcosahedronGeometry(0.5, 0);
const orbShell = new THREE.IcosahedronGeometry(0.85, 0);
const orbMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 2.6, 0.4) });
const orbShellMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.0, 1.2, 0.2), wireframe: true, transparent: true, opacity: 0.7 });
const ORB_COLOR = new THREE.Color(3, 2.4, 0.4);
const blocks = [], orbs = [], orbPool = [];
let blockPool = {};
function resetPools() { blockPool = {}; orbPool.length = 0; }
function spawnBlock(lane, z, kind) {
  const list = WORLD.objs, k = kind ?? Math.floor(Math.random() * list.length);
  let b = (blockPool[k] || (blockPool[k] = [])).pop();
  if (!b) {
    b = list[k](blockColors[Math.floor(Math.random() * blockColors.length)]); b.userData.kind = k;
    b.traverse(o => { if (o.isMesh && !o.material.transparent) o.castShadow = true; });
  }
  b.position.set(LANES[lane], 0, z); b.userData.passed = false;
  scene.add(b); blocks.push(b); return b;
}
function spawnOrb(x, z, y = 2.5) {
  let o = orbPool.pop();
  if (!o) o = WORLD.orb();
  o.position.set(x, y, z); o.userData.t = Math.random() * 6; o.userData.y = y;
  scene.add(o); orbs.push(o);
}
function removeBlock(i) { const o = blocks[i]; scene.remove(o); blockPool[o.userData.kind].push(o); blocks[i] = blocks[blocks.length - 1]; blocks.pop(); }
function removeOrb(i) { const o = orbs[i]; scene.remove(o); orbPool.push(o); orbs[i] = orbs[orbs.length - 1]; orbs.pop(); }
function clearWorld() { while (blocks.length) removeBlock(0); while (orbs.length) removeOrb(0); }

const SPAWN_Z = -150;
let lowKinds = [], tallKinds = [], kindsFor = null;
function sortKinds() {
  if (kindsFor === WORLD) return; kindsFor = WORLD; lowKinds = []; tallKinds = [];
  WORLD.objs.forEach((f, k) => { const b = f(blockColors[0]); b.userData.kind = k; b.traverse(o => { if (o.isMesh && !o.material.transparent) o.castShadow = true; }); (b.userData.low ? lowKinds : tallKinds).push(k); (blockPool[k] || (blockPool[k] = [])).push(b); });
}
const pickOf = a => a[Math.floor(Math.random() * a.length)];
function spawnRow() {
  sortKinds();
  const diff = clamp(elapsed / 80, 0, 1), r = Math.random();
  if (r < 0.2) { const lane = Math.floor(Math.random() * 3); for (let i = 0; i < 5; i++) spawnOrb(LANES[lane], SPAWN_Z - i * 4.5); return; }
  const lanes = [0, 1, 2].sort(() => Math.random() - 0.5);
  if (false) {
    // jump row: low objects across every lane, reward above one of them
    for (const l of lanes) spawnBlock(l, SPAWN_Z, pickOf(lowKinds));
    spawnOrb(LANES[lanes[0]], SPAWN_Z, 2.9);
    return;
  }
  const count = Math.random() < 0.35 + diff * 0.4 ? 2 : 1;
  for (let i = 0; i < count; i++) {
    const low = lowKinds.length && (!tallKinds.length || Math.random() < 0.4);
    const b = spawnBlock(lanes[i], SPAWN_Z, pickOf(low ? lowKinds : tallKinds));
    
  }
  if (Math.random() < 0.7) for (let i = 0; i < 3; i++) spawnOrb(LANES[lanes[2]], SPAWN_Z - i * 4.5);
}
