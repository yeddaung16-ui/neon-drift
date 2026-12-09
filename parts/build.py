import re
R=lambda f:open('parts/'+f,encoding='utf8').read()
L=R('base.html').split('\n')
def idx(s,start=0):
    for i in range(start,len(L)):
        if L[i].startswith(s): return i
    raise Exception('missing '+s)
def cut(a,b,new=''):
    i=idx(a); j=idx(b,i+1); L[i:j]=new.split('\n') if new else []
human=R('../proto/human.js'); human='\n'.join(l for l in human.split('\n') if not l.startswith(('const XBOT_URL','let XBOT','function loadXbot')))
specs=R('../proto/specs.js')
loader='const GLTF = null;'
_unused='''const GLTF = await new Promise((res, rej) => { const ld = new GLTFLoader(); ld.load('models/Xbot.glb', res, undefined, () => ld.load('https://cdn.jsdelivr.net/gh/mrdoob/three.js@r160/examples/models/gltf/Xbot.glb', res, undefined, rej)); });'''
share='\n'.join(L[idx('let snap = null'):idx('function startGame')])
play=R('play.js').replace('//@@SHARE@@',share)
# from the end backwards
i=idx('// ---------- game state'); L[i:]=(R('fx.js')+R('extra2.js')+play).split('\n')
cut('// ---------- world objects','// ---------- audio',R('game.js'))
cut('const CHARS = [','// ---------- particles',R('chars.js')+R('chars2.js')+R('mvp.js')+R('rig.js'))
i=idx('function buildBoss('); L[i:i]=R('objects.js').split('\n')
i=idx('const W_SYNTH = {'); L[i:i]=(human+'\n'+specs+'\n'+loader).split('\n')
i=idx('<div id="hud">'); j=idx('<script type="module">'); L[i:j]=R('body.html').split('\n')
i=idx('</style>'); L[i:i]=R('extra.css').rstrip().split('\n')
s='\n'.join(L)
def rep(a,b,n=1):
    global s
    assert s.count(a)>=n,(a,s.count(a)); s=s.replace(a,b)
rep("import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';","import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';\nimport { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';\nimport * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';")
rep('step(9.0,abs(vW.x))','step(4.5,abs(vW.x))'); rep('abs(abs(vW.x)-9.0)','abs(abs(vW.x)-4.5)')
rep('g.position.set(sd * 11, 0, 10 - i * 20)','g.position.set(sd * 8, 0, 10 - i * 20)')
rep('clearWorld(); blockPool.length = 0; orbPool.length = 0;','clearWorld(); resetPools();')
rep("  near: () =>","  jump: () => actx && tone(300, 0.18, 'sine', 0.14, 700),\n  near: () =>")
rep("  } else if (D === 'phonk') {\n    noise(","  } else if (D === 'trap') {\n    if (s === 0 || s === 6 || s === 11) tone(150, 0.2, 'sine', 0.9, 40, B, t);\n    if (s === 4 || s === 12) { noise(0.14, 0.45, 1800, 'bandpass', B, t); noise(0.1, 0.25, 3000, 'bandpass', B, t + 0.01); }\n    noise(0.03, s % 2 ? 0.07 : 0.14, 9000, 'highpass', B, t);\n    if (bar % 2 && s >= 12) for (let k = 1; k < 3; k++) noise(0.02, 0.1, 9000, 'highpass', B, t + STEP * k / 3);\n  } else if (D === 'phonk') {\n    noise(")
rep("else if (D === 'phonk') { if (s === 0 || s === 6 || s === 10)","else if (D === 'phonk' || D === 'trap') { if (s === 0 || s === 6 || s === 10)")
rep("  else tone(f, d, L, 0.07 * k, null, B, t);","  else if (L === 'supersaw') { for (const dt of [0.992, 1, 1.008]) tone(f * dt, d * 1.2, 'sawtooth', 0.04 * k, null, B, t); }\n  else if (L === 'choir') { for (const m of [0.5, 1, 1.5]) tone(f * m, STEP * 7, 'triangle', 0.06 * k, null, B, t); }\n  else tone(f, d, L, 0.07 * k, null, B, t);")
rep("else { r = makeHuman(GLTF, RIDERS[def.name]); r.root.rotation.y = Math.PI; m.add(r.root); m.scale.setScalar(1.3); }","else { r = def.build(); m.add(r.root); m.scale.setScalar(1.2); m.traverse(o => { if (o.isMesh) o.castShadow = true; }); }")
rep("  if (rig.outfit) {","  if (!def.ship && !rig.outfit) blockTier(n);\n  if (rig.outfit) {")
rep("  if (rig.mixer) {","  if (!def.ship && !rig.mixer) animRig(t, inMenu ? 0 : clamp((worldSpeed - 30) / 60, 0, 1), boosting, false, inMenu);\n  if (rig.mixer) {")
rep("innerHeight), 0.55, 0.3, 0.9);","innerHeight), 0.75, 0.4, 0.93);")
rep("PointsMaterial({ size: 0.22, map: dot","PointsMaterial({ size: 0.32, map: dot")
rep("const n = boosting ? 2 : Math.random() < 0.3 ? 1 : 0;","const n = boosting ? 5 : Math.random() < 0.5 ? 1 : 0;")
rep("[M] MUSIC &middot; [V] VOICE","[M] MUSIC &middot; [V] NO VOICE")
rep('<button class="btn small" id="all">ALL RIDERS</button>','<button class="btn small" id="all" style="display:none">ALL RIDERS</button>')
rep("boosting = true; sfx.boost(); flash2(); shake = Math.max(shake, 0.4);","boosting = true; sfx.boost(); flash2(); shake = Math.max(shake, 0.5); timeScale = 0.5; FX.ring(ship.position.x, 0.1, 0, curAura, 16, 0.6); FX.ring(ship.position.x, 1.3, 0, curAura, 9, 0.5, false); burst(ship.position.x, 1.3, 0, curAura, 70, 12, 0.7);")
rep("burst(b.position.x, 1.2, bz - 3, curAura, 40, 14, 0.6); removeBlock(i);","burst(b.position.x, 1.2, bz - 3, curAura, 60, 18, 0.7); FX.smash(b.position.x, 1.2, bz - 2, curAura, 10); removeBlock(i);")
rep("burst(b.position.x, 1.2, bz - 3, blockColors[0], 40, 14, 0.6); removeBlock(i);","burst(b.position.x, 1.2, bz - 3, blockColors[0], 60, 16, 0.7); FX.smash(b.position.x, 1.2, bz - 2, blockColors[0], 12); FX.hurt(); timeScale = 0.35; removeBlock(i);")
rep("burst(o.position.x, o.position.y, oz - 2, ORB_COLOR, 12, 6, 0.35);","burst(o.position.x, o.position.y, oz - 2, ORB_COLOR, 16, 7, 0.4); FX.ring(o.position.x, o.position.y, oz - 1, ORB_COLOR, 2.2, 0.25, false);")
rep("burst(ship.position.x, 1.2, 0, curAura, 60, 10, 0.7); say(def.lines.hype);","burst(ship.position.x, 1.2, 0, curAura, 90, 12, 0.8); FX.ring(ship.position.x, 0.1, 0, curAura, 18, 0.7); FX.ring(ship.position.x, 1.4, 0, curAura, 10, 0.6, false); timeScale = 0.3; say(def.lines.hype);")
rep("  updateParticles(dt, dz);","  updateParticles(dt, dz);\n  FX.update(dt, dz, worldSpeed, boosting, state === 'play');")
rep("function emitRing(x) {","function emitRing(x) { FX.ring(x, 0.08, 0, def.trail, 4, 0.3);")
open('index.html','w',encoding='utf8').write(s)
print(len(s.split('\n')))
