/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Maqueta 3D, type: toy-box lettering (fat rounded letters, ink outline, a hard painted drop) and subtitles on a dark tag.
const INK = '#16324f';
let layer = null, capBox = null, capGroups = null, capWordsRef = null, spans = [];
const pool = new Map();
let used = new Set();

function ensure(ctx) {
  if (layer) return;
  layer = document.createElement('div');
  layer.style.cssText = 'position:absolute;inset:0;pointer-events:none;overflow:hidden';
  ctx.fx.appendChild(layer);
  capBox = document.createElement('div');
  capBox.style.cssText = `position:absolute;left:50%;bottom:${1920 - 1392}px;transform:translateX(-50%);max-width:940px;width:max-content;box-sizing:border-box;padding:14px 34px 18px;border-radius:34px;background:${INK};box-shadow:0 8px 0 rgba(8,22,38,.55),0 18px 30px rgba(40,20,0,.28);display:flex;flex-wrap:wrap;justify-content:center;column-gap:15px;font:800 58px Nunito,Figtree,Fallback,sans-serif;line-height:1.14;color:#fff6e4`;
  layer.appendChild(capBox);
}
export function typeBegin(ctx) {
  ensure(ctx); used = new Set();
  ctx.after.push(() => { for (const [k, el] of pool) if (!used.has(k)) el.style.display = 'none'; });
}
// One word or short phrase as a painted sticker. Colour lives in `fill`.
export function sticker(ctx, key, html, { x = 540, y = 300, size = 120, fill = '#fff6e4', alpha = 1, scale = 1, rot = 0, align = 'center', stroke = 0.11, drop = 0.075, ink = INK, weight = 900 } = {}) {
  ensure(ctx);
  let el = pool.get(key);
  if (!el) { el = document.createElement('div'); el.style.cssText = 'position:absolute;white-space:nowrap;line-height:1;letter-spacing:-.012em;paint-order:stroke fill'; layer.appendChild(el); pool.set(key, el); }
  used.add(key);
  if (alpha <= 0.003 || scale <= 0.01) { el.style.display = 'none'; return; }
  if (el.__h !== html) { el.innerHTML = html; el.__h = html; }
  const tx = align === 'center' ? '-50%' : align === 'right' ? '-100%' : '0';
  const d = size * drop, sh = [];
  for (let i = 1; i <= 4; i++) sh.push(`0 ${(d * i / 4).toFixed(1)}px 0 ${ink}`);
  el.style.display = 'block'; el.style.left = x + 'px'; el.style.top = y + 'px'; el.style.opacity = alpha;
  el.style.font = `${weight} ${size}px Nunito,Figtree,Fallback,sans-serif`; el.style.color = fill;
  el.style.webkitTextStroke = `${(size * stroke).toFixed(1)}px ${ink}`;
  el.style.textShadow = sh.join(',') + `,0 ${(d * 1.6).toFixed(1)}px ${(size * 0.1).toFixed(0)}px rgba(40,20,0,.28)`;
  el.style.transform = `translate(${tx},-50%) rotate(${rot}deg) scale(${scale})`;
}
// The way toy letters land: a thunk with a small overshoot, then a slow settle.
export function stamp(U, t, t0) { return t < t0 ? 0 : U.spring(U.clamp((t - t0) / 0.5), 2.6, 7.5); }
export function stampRot(U, t, t0, deg = 5) { return t < t0 ? deg : deg * Math.exp(-(t - t0) * 7) * Math.cos((t - t0) * 16); }
export const leave = (U, t, t1, d = 0.2) => 1 - U.smooth(U.inv(t1 - d, t1, t));

// A label pinned to a point of the model.
export function pin3D(ctx, key, world, html, o = {}) {
  ctx.after.push(() => {
    const p = world.clone().project(ctx.camera);
    sticker(ctx, key, html, { size: 58, stroke: 0.12, drop: 0.07, ...o, x: (p.x * 0.5 + 0.5) * 1080 + (o.dx || 0), y: (-p.y * 0.5 + 0.5) * 1920 + (o.dy || 0) });
  });
  used.add(key);
}

// ---------- subtitles: short phrases, the said word lights up butter yellow ----------
function buildGroups(words, maxChars = 25) {
  const out = []; let cur = [], chars = 0;
  words.forEach((w, i) => {
    const s = String(w.w).replace(/[.,;:]+$/, '');
    if (cur.length && chars + s.length + 1 > maxChars) { out.push(cur); cur = []; chars = 0; }
    cur.push({ s, t: w.s, e: w.e, i }); chars += s.length + 1;
    if (/[.,;:?!]$/.test(w.w)) { out.push(cur); cur = []; chars = 0; }
  });
  if (cur.length) out.push(cur);
  return out;
}
export function captions(ctx, t, { hide = false, accent = [] } = {}) {
  ensure(ctx);
  if (capWordsRef !== ctx.words) { capWordsRef = ctx.words; capGroups = buildGroups(ctx.words); capBox.__g = -1; }
  let gi = -1;
  for (let k = 0; k < capGroups.length; k++) if (t >= capGroups[k][0].t - 0.02) gi = k;
  const g = capGroups[gi], next = capGroups[gi + 1];
  const until = g ? (next ? Math.min(next[0].t - 0.02, g[g.length - 1].e + 0.7) : g[g.length - 1].e + 1) : 0;
  if (!g || hide || t > until) { capBox.style.opacity = 0; return; }
  if (capBox.__g !== gi) { capBox.__g = gi; capBox.innerHTML = g.map((w) => `<span style="display:inline-block">${w.s}</span>`).join(''); spans = [...capBox.children]; }
  const age = ctx.U.clamp((t - g[0].t) / 0.14);
  capBox.style.opacity = ctx.U.clamp(age * 2);
  capBox.style.transform = `translateX(-50%) translateY(${(1 - ctx.U.easeOut(age)) * 12}px)`;
  const keys = new Set(accent);
  g.forEach((w, i) => {
    const on = ctx.U.inv(w.t - 0.04, w.t + 0.05, t), now = t >= w.t - 0.02 && t < (g[i + 1] ? g[i + 1].t : w.e + 0.5), el = spans[i];
    el.style.opacity = 0.22 + 0.78 * on;
    el.style.color = now || (keys.has(w.i) && on > 0) ? '#ffd24a' : '#fff6e4';
    el.style.transform = `translateY(${now ? -2 : 0}px)`;
  });
}
