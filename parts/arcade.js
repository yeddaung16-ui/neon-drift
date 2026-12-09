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
    try { if (IN_FRAME && window.Arcade && !this.late) Arcade.save(this.d); } catch (e) {}
  },
};
for (const k of ['neonDriftBest', 'neonDriftRider']) { try { const v = localStorage.getItem(k); if (v != null) ST.d[k] = v; } catch (e) {} }
if (IN_FRAME && window.Arcade) {
  // A save that arrives after the wait is merged in, and nothing is sent before it, so a slow load never overwrites it.
  const merge = s => {
    if (!s || typeof s !== 'object') return;
    for (const k in s) if (typeof s[k] === 'string' && (!(k in ST.d) || (k === 'neonDriftBest' && +s[k] > +ST.d[k]))) ST.d[k] = s[k];
  };
  try {
    const loading = Promise.resolve(Arcade.load());
    const s = await Promise.race([loading, new Promise(r => setTimeout(() => r(ST), 1500))]);
    if (s === ST) {
      ST.late = true;
      const done = s2 => { if (!ST.late) return; ST.late = false; merge(s2); try { ST.onLate && ST.onLate(); } catch (e) {} try { if (Object.keys(ST.d).length) Arcade.save(ST.d); } catch (e) {} };
      loading.then(done, () => done(null)); setTimeout(() => done(null), 15000);
    } else merge(s);
  } catch (e) {}
}
