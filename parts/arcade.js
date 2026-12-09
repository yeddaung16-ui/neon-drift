// Saves: kept in memory, mirrored to localStorage where it exists and to the Arcade when framed.
const IN_FRAME = (() => { try { return window.parent !== window; } catch (e) { return true; } })();
if (IN_FRAME) document.body.classList.add('framed');
try { if (matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0) document.body.classList.add('touch'); } catch (e) {}
const ST = {
  d: {},
  get(k) { return k in this.d ? this.d[k] : null; },
  set(k, v) {
    this.d[k] = String(v);
    try { localStorage.setItem(k, v); } catch (e) {}
    try { if (IN_FRAME && window.Arcade) Arcade.save(this.d); } catch (e) {}
  },
};
for (const k of ['neonDriftBest', 'neonDriftRider']) { try { const v = localStorage.getItem(k); if (v != null) ST.d[k] = v; } catch (e) {} }
if (IN_FRAME && window.Arcade) {
  try {
    const s = await Promise.race([Arcade.load(), new Promise(r => setTimeout(() => r(null), 1500))]);
    if (s && typeof s === 'object') for (const k in s) if (typeof s[k] === 'string') ST.d[k] = s[k];
  } catch (e) {}
}
