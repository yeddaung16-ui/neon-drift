// ===== rider looks =====
const SKIN = { light: 0xf2c6a4, fair: 0xf6d4bc, tan: 0xe2a77c, olive: 0xd8a27a, brown: 0x8a5a3a };
function longHair(r, col, o = {}) {
  const mat = std(col, { roughness: 0.7 }); r.mats.hair = mat;
  const g = hairCap(mat, { theta: 1.5, w: 1.08, h: 1.02, d: 1.06, y: 1.67, tilt: -0.1 }); r.head.add(g);
  const back = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, o.len ?? 0.3, 4, 12), mat); back.scale.set(1.15, 1, 0.55); back.position.set(0, 1.62 - (o.len ?? 0.3) / 2 + 0.05, -0.075); r.head.add(back);
  for (const s of [-1, 1]) { const side = new THREE.Mesh(new THREE.CapsuleGeometry(0.03, 0.17, 4, 8), mat); side.position.set(s * 0.088, 1.6, -0.01); r.head.add(side); }
  if (o.bangs) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.045, 0.04), mat); b.position.set(0, 1.735, 0.115); b.rotation.x = 0.2; r.head.add(b); }
  return mat;
}
const RIDERS = {
  'DONALD TRUMP': {
    outfit: { skin: 0xe8a070, hair: 0xf0d080, top: 0x1a2342, pants: 0x1a2342, shoes: 0x0c0c0c, inner: 0xffffff, vneck: 0.32, innerW: 0.075, tieOn: 1, tie: 0xc0102a, hairFront: 1.75, hairBack: 1.62 },
    face: { iris: '#4a7ab0', brow: '#e0c080', browW: 5, lips: '#c07060', eyeH: 6, shadow: 'rgba(255,255,255,0.18)' },
    hair(r) {
      const mat = r.mats.hair = std(0xf0d080, { roughness: 0.55 }); r.head.add(hairCap(mat, { w: 1.08, h: 1.0, d: 1.08, y: 1.675 }));
      const sw = new THREE.Mesh(new THREE.CapsuleGeometry(0.04, 0.12, 4, 10), mat); sw.rotation.z = Math.PI / 2 + 0.25; sw.position.set(0.01, 1.775, 0.08); sw.scale.set(1, 1, 0.7); r.head.add(sw);
    },
  },
  'CLAVICULAR': {
    outfit: { skin: SKIN.light, hair: 0x6a4428, top: 0x111114, pants: 0x3a4f78, shoes: 0xf2f2f2, sleeveX: 0.3, hairFront: 1.74, hairBack: 1.6 },
    face: { iris: '#3a80c8', brow: '#4a3020', browW: 7, browTilt: 4, eyeH: 6, jaw: true, beard: { c: 'rgba(90,60,40,1)', a: 0.18 } },
    hair(r) {
      const mat = r.mats.hair = std(0x6a4428, { roughness: 0.6 }); r.head.add(hairCap(mat, { w: 1.06, d: 1.07 }));
      const q = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.1, 4, 10), mat); q.rotation.set(1.2, 0, Math.PI / 2 - 0.2); q.position.set(0.01, 1.78, 0.07); q.scale.set(1.2, 1, 0.8); r.head.add(q);
    },
  },
  'ANDREW TATE': {
    outfit: { skin: 0xdcae88, top: 0x121214, pants: 0x121214, shoes: 0x0a0a0a, sleeveX: 0.3 },
    face: { iris: '#4a6a4a', brow: '#2a2018', browW: 7, beard: { c: '#2a2018', a: 0.9 }, lips: '#9a5a4a', eyeH: 7 },
    extra(r) {
      const cig = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.09, 8), std(0x6a4020)); cig.rotation.x = Math.PI / 2 - 0.15; cig.position.set(0.03, 1.598, 0.17); r.head.add(cig);
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.009, 8, 6), glowMat(3, 0.9, 0.2)); tip.position.set(0.03, 1.605, 0.215); r.head.add(tip); r.cigTip = tip;
    },
  },
  'WIZARD LIZ': {
    female: true,
    outfit: { skin: SKIN.fair, hair: 0xf0d8a0, top: 0xff6fb5, sleeve: 0xff6fb5, pants: 0xf4f0f8, shoes: 0xf4f0f8, sleeveX: 0.19, topY: 1.12, waistY: 1.02, pantsY: 0.72, shoeY: 0.16, hairFront: 1.76, hairBack: 1.58 },
    face: { iris: '#3a78c8', brow: '#a08050', browW: 4, lips: '#e0607a', lashW: 4, wing: true, shadow: 'rgba(230,120,200,0.25)', blush: 'rgba(255,110,140,0.22)', smile: true },
    hair(r) { longHair(r, 0xf0d8a0, { len: 0.34 }); },
    extra(r) {
      const ph = new THREE.Group(); r.handR.add(ph); ph.position.set(-0.76, 1.44, 0.04);
      ph.add(new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.13, 0.065), std(0xf0c0d0, { metalness: 0.6, roughness: 0.3 })));
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.055), glowMat(1.6, 1.6, 2)); scr.rotation.y = -Math.PI / 2; scr.rotation.z = Math.PI / 2; scr.position.x = -0.007; ph.add(scr);
    },
  },
  'MYRON': {
    outfit: { skin: 0xd2a07a, hair: 0x15110e, top: 0x6a6e78, sleeve: 0x6a6e78, pants: 0x18181c, shoes: 0xf2f2f2, sleeveX: 0.68, hairFront: 1.745, hairBack: 1.6 },
    face: { iris: '#2a1a10', brow: '#15110e', browW: 7, beard: { c: '#15110e', a: 0.95, full: true }, eyeH: 7 },
    hair(r) { const mat = r.mats.hair = std(0x15110e, { roughness: 0.9 }); r.head.add(hairCap(mat, { w: 1.03, h: 0.96, d: 1.03 })); },
  },
  'THE WEEKND': {
    outfit: { skin: 0x7a4e30, hair: 0x0c0a08, top: 0xc8101e, pants: 0x111114, shoes: 0x0a0a0a, hands: 0x111114, inner: 0x0a0a0c, vneck: 0.3, innerW: 0.07, hairFront: 1.745, hairBack: 1.6 },
    face: { iris: '#1a1008', brow: '#0a0806', browW: 6, goatee: '#0c0a08', lips: '#6a3a30', eyeH: 6, blush: 'rgba(0,0,0,0)' },
    hair(r) { const mat = r.mats.hair = std(0x0c0a08, { roughness: 0.95 }); r.head.add(hairCap(mat, { w: 1.08, h: 1.02, d: 1.07 })); },
  },
  'LISA': {
    female: true,
    outfit: { skin: SKIN.fair, hair: 0x3a2418, top: 0x111114, sleeve: 0x111114, pants: 0xff5fa8, shoes: 0x111114, shoeY: 0.4, sleeveX: 0.19, topY: 1.12, waistY: 1.03, pantsY: 0.76, hairFront: 1.76, hairBack: 1.58 },
    face: { iris: '#2a1a10', brow: '#3a2418', browW: 4, lips: '#d0506a', lashW: 4, wing: true, eyeW: 18, eyeH: 7, blush: 'rgba(255,110,140,0.2)', shadow: 'rgba(160,80,120,0.2)' },
    hair(r) { longHair(r, 0x3a2418, { len: 0.36, bangs: true }); },
  },
};
