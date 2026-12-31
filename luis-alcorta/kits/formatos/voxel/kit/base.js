/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═══════════════ base.js · shared runtime for this format's kit (stage3d) ═══════════════
// The format's main kit file imports this. You rarely call it directly: the kit wraps it.
//   B.setup(ctx, theme)           once per page (the kit calls it in its world()).
//   B.own(t, spec)                true when this beat owns the frame (the first half of a transition belongs to the previous beat).
//   B.frame(ctx, t, o)            per frame, from the owner beat: background, lights, exposure, bloom, post, captions, HUD sweep.
//   B.el(id, make)                an overlay element that stays visible only on frames that ask for it (immediate mode).
//   B.project(ctx, pos, cb)       screen point of a world position, after the camera is placed: cb(x, y, visible).
//   B.capGroups / B.capStyle      the format's own captions (built from build/words.json; reel.json captions.keys get the key look).
// Everything is a pure function of t.
import * as THREE from 'three';

export const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lp = (a, b, k) => a + (b - a) * k;
export const sm = (k) => { k = cl(k); return k * k * (3 - 2 * k); };
export const eo = (k) => 1 - Math.pow(1 - cl(k), 3);
export const bo = (k, s = 1.9) => { k = cl(k); return 1 + (s + 1) * Math.pow(k - 1, 3) + s * Math.pow(k - 1, 2); };
export const hs = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const bare = (s) => String(s).toLowerCase().replace(/[^\p{L}\p{N}']/gu, '');
export const fmt = (n, lang = 'pt') => Math.round(n).toLocaleString(lang === 'en' ? 'en-US' : 'de-DE');

let R = null;   // runtime state (one per page)
export const capStyle = {};
export function state() { return R; }

export function setup(ctx, theme) {
  if (R) return R;
  R = { ctx, theme, els: {}, used: new Set(), passes: [], capGroups: null, capKey: '' };
  const stage = document.getElementById('stage') || document.body;
  const root = document.createElement('div');
  root.style.cssText = `position:absolute;inset:0;pointer-events:none;overflow:hidden;font-family:${theme.font || 'Figtree, Inter, Fallback, sans-serif'}`;
  stage.appendChild(root); R.root = root;
  const cap = document.createElement('div');
  cap.style.cssText = 'position:absolute;left:90px;width:900px;display:flex;flex-wrap:wrap;justify-content:center;align-items:center;text-align:center';
  cap.dir = 'auto'; root.appendChild(cap); R.cap = cap;
  if (theme.css) { const st = document.createElement('style'); st.textContent = theme.css; document.head.appendChild(st); }
  (theme.passes || []).forEach((p) => { ctx.composer.insertPass(p, ctx.composer.passes.length - 1); p.enabled = false; R.passes.push(p); });
  // the key words a plan.js returns ({ beats, keys }) also get the key look in this kit's captions
  R.planKeys = [];
  const kp = import('/engine/core/plan.js').then((m) => m.loadPlan(ctx.words || [], ctx.reel || {}, new URL('.', location.href), window.STAGE3D?.plan))
    .then((r) => { R.planKeys = r.keys || []; R.capGroups = null; R.capKey = ''; }).catch(() => {});
  if (window.READY) { const r0 = window.READY; window.READY = Promise.all([r0, kp]).then(([v]) => v); }
  return R;
}

export function own(t, spec) {
  const last = spec.n === (R?.ctx.PLAN.length ?? 1) - 1;
  return t >= spec.t0 && (t < spec.t1 || last);
}

// o: { bg: {top, mid, bottom} | hex, exposure, bloom, light: {...theme.light overrides}, focus: [x,y,z], shadowR, captions: true,
//      capY, grade: css background | null, grain: 0..1, post: {...} (handed to theme.post(ctx, t, o)) }
export function frame(ctx, t, o = {}) {
  const th = R.theme, L = { ...th.light, ...(o.light || {}) };
  const bg = o.bg || th.bg;
  ctx.bg = typeof bg === 'string' ? { top: bg, mid: bg, bottom: bg } : bg;
  ctx.capHide = true;                                   // the engine's own captions and top wash stay off: this kit draws its own
  ctx.exposure = o.exposure ?? th.exposure ?? 1;
  ctx.bloomK = o.bloom ?? th.bloom ?? 0.3;
  if (o.fog) ctx.fog = o.fog;
  ctx.hemi.color.set(L.hemi[0]); ctx.hemi.groundColor.set(L.hemi[1]); ctx.hemi.intensity = L.hemi[2];
  ctx.key.color.set(L.key[0]); ctx.key.intensity = L.key[1];
  ctx.rim.color.set(L.rim[0]); ctx.rim.intensity = L.rim[1]; ctx.rim.visible = L.rim[1] > 0;
  ctx.scene.environmentIntensity = L.env ?? 0.3;
  const grade = document.getElementById('grade'), grain = document.getElementById('grain');
  if (grade) grade.style.background = o.grade !== undefined ? (o.grade || 'none') : (th.grade || 'none');
  if (grain) grain.style.opacity = o.grain ?? th.grain ?? 0.03;
  R.passes.forEach((p) => { p.enabled = true; });
  if (th.post) th.post(ctx, t, o);
  // the key light follows the focus point of the shot (studio defaults are for a 40 cm product table)
  const dir = new THREE.Vector3(...(L.dir || [0.5, 1, 0.6])).normalize(), focus = o.focus || th.focus || [0, 0, 0], sr = o.shadowR ?? th.shadowR ?? 60;
  ctx.after.unshift(() => {
    const k = ctx.key, sc = k.shadow.camera;
    k.target.position.set(...focus); k.position.set(focus[0] + dir.x * sr * 3, focus[1] + dir.y * sr * 3, focus[2] + dir.z * sr * 3);
    sc.left = -sr; sc.right = sr; sc.top = sr; sc.bottom = -sr; sc.near = sr * 0.5; sc.far = sr * 6;
    k.shadow.bias = L.bias ?? -0.0004; k.shadow.normalBias = L.normalBias ?? sr * 0.0015; sc.updateProjectionMatrix();
    if (L.rimDir) { ctx.rim.target.position.set(...focus); ctx.rim.position.set(focus[0] + L.rimDir[0] * sr * 3, focus[1] + L.rimDir[1] * sr * 3, focus[2] + L.rimDir[2] * sr * 3); }
  });
  R.used.clear();
  drawCaptions(ctx, t, o);
  ctx.after.push(() => { for (const id in R.els) R.els[id].style.display = R.used.has(id) ? '' : 'none'; });
}

// ── overlay elements (immediate mode) ──
export function el(id, make) { let e = R.els[id]; if (!e) { e = R.els[id] = make(); R.root.appendChild(e); } R.used.add(id); return e; }
export function div(css, html = '') { const d = document.createElement('div'); d.style.cssText = css; d.innerHTML = html; return d; }
const _v = new THREE.Vector3();
export function project(ctx, pos, cb) {
  ctx.after.push(() => { _v.set(pos[0], pos[1], pos[2]).project(ctx.camera); cb((_v.x + 1) / 2 * 1080, (1 - _v.y) / 2 * 1920, _v.z < 1 && _v.z > -1); });
}

// ── captions ──
// theme.cap = { y, size, maxChars, group(el) (style the group box), word(span, w, s) (style one word every frame),
//               make(span, w) (build one word's inner DOM once), gap }
// s = { k: 0..1 appear, cur: being said, said: already said, key: key word of the group, age: seconds since said, t }
export function capGroups(ctx) {
  const st = { maxChars: 24, maxWords: 6, ...R.theme.cap, ...capStyle };
  const words = ctx.words || [], cuts = (ctx.PLAN || []).map((b) => b.t0).filter((x) => x > 0);
  const keys = new Set([...((ctx.reel.captions || {}).keys || []), ...(R.planKeys || []), ...(capStyle.keys || [])].map(bare));
  const groups = []; let cur = [], chars = 0;
  const flush = () => { if (cur.length) groups.push(cur); cur = []; chars = 0; };
  words.forEach((w) => {
    const cutBefore = cur.length && cuts.some((c) => c > cur[cur.length - 1].s + 0.01 && c <= w.s + 0.02);
    const pause = cur.length && w.s - cur[cur.length - 1].e > 0.35;
    if (cutBefore || pause || cur.length >= st.maxWords || chars + w.w.length > st.maxChars) flush();
    cur.push({ w: String(w.w).replace(/[—–]/g, '-'), s: w.s, e: w.e, key: keys.has(bare(w.w)) });
    chars += w.w.length + 1;
    if (/[.!?;:]["”']?$/.test(w.w) || (/,$/.test(w.w) && cur.length >= 3)) flush();
  });
  flush();
  return groups.map((g, i) => { let boxed = false; g.forEach((w) => { if (w.key && !boxed) boxed = true; else w.key = false; }); const nx = groups[i + 1]; return { words: g, t0: g[0].s - 0.12, t1: nx ? nx[0].s - 0.06 : g[g.length - 1].e + 1.5 }; });
}
function drawCaptions(ctx, t, o) {
  if (!R.capGroups) R.capGroups = capGroups(ctx);
  const cap = R.cap, st = { y: 300, size: 64, ...R.theme.cap, ...capStyle };
  const g = o.captions === false ? null : R.capGroups.find((x) => t >= x.t0 && t < x.t1);
  if (!g) { cap.style.opacity = 0; return; }
  cap.style.opacity = 1; cap.style.top = (o.capY ?? st.y) + 'px'; cap.style.fontSize = st.size + 'px';
  const key = g.t0.toFixed(3);
  if (R.capKey !== key) {
    R.capKey = key; cap.innerHTML = '';
    if (st.group) st.group(cap, g);
    g.words.forEach((w) => { const s = document.createElement('span'); s.style.cssText = 'display:inline-block;position:relative;white-space:nowrap'; if (st.make) st.make(s, w); else s.textContent = w.w; cap.appendChild(s); w.el = s; });
  }
  g.words.forEach((w, i) => {
    if (!w.el) return;
    const s = { k: cl((t - (w.s - 0.08)) / 0.18), cur: t >= w.s - 0.08 && t < w.e + 0.05, said: t >= w.e + 0.05, key: w.key, age: t - w.s, t, i, g };
    st.word(w.el, w, s);
  });
}
