/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Texto en pantalla del formato: palabras grandes y subtítulos por palabra. Los subtítulos del motor van apagados (reel.json).
// Nunito pesada, blanco con acentos ámbar o celeste y sombra suave sobre negro.

export const WHITE = '#ffffff';
export const AMBER_T = '#ffc861';
export const BLUE_T = '#8fd0ff';

let layer = null, captionBox = null, spans = [], groups = [], wordsRef = null;
const pool = new Map();
let used = new Set();

function ensureLayer(ctx) {
  if (layer) return;
  layer = document.createElement('div');
  layer.style.cssText = 'position:absolute;inset:0;pointer-events:none;overflow:hidden';
  ctx.fx.appendChild(layer);
  captionBox = document.createElement('div');
  captionBox.style.cssText = "position:absolute;left:90px;width:900px;bottom:520px;display:flex;flex-wrap:wrap;justify-content:center;align-content:flex-end;column-gap:15px;row-gap:0;font:800 58px/1.16 Figtree,Inter,Fallback,sans-serif;letter-spacing:-.5px;color:#fff;text-shadow:0 3px 18px rgba(0,0,0,.9),0 0 6px rgba(0,0,0,.6)";
  layer.appendChild(captionBox);
}

// Phrases: a new caption at every comma or period, and at most 26 characters a line, two lines a phrase.
function buildGroups(words) {
  const out = [];
  let cur = [], chars = 0;
  words.forEach((w, i) => {
    const s = String(w.w).replace(/[.,;:]+$/, '');
    if (cur.length && chars + s.length + 1 > 40) { out.push(cur); cur = []; chars = 0; }
    cur.push({ s, t: w.s, e: w.e, i });
    chars += s.length + 1;
    if (/[.,;:]$/.test(w.w)) { out.push(cur); cur = []; chars = 0; }
  });
  if (cur.length) out.push(cur);
  return out;
}

export function typeBegin(ctx) {
  ensureLayer(ctx);
  used = new Set();
  ctx.after.push(() => {
    for (const [key, el] of pool) if (!used.has(key)) el.style.display = 'none';
  });
}

// One big word or phrase. Position is the block's anchor in pixels; align picks which edge sits on x.
export function big(ctx, key, html, { x = 540, y = 400, size = 120, color = WHITE, alpha = 1, align = 'center', rise = 0, scale = 1, weight = 900, font = 'Nunito' } = {}) {
  ensureLayer(ctx);
  let el = pool.get(key);
  if (!el) {
    el = document.createElement('div');
    el.style.cssText = 'position:absolute;white-space:nowrap;letter-spacing:-.015em;line-height:1;text-shadow:0 6px 34px rgba(0,0,0,.85)';
    layer.appendChild(el);
    pool.set(key, el);
  }
  used.add(key);
  if (alpha <= 0.003) { el.style.display = 'none'; return; }
  if (el.__html !== html) { el.innerHTML = html; el.__html = html; }
  const tx = align === 'center' ? '-50%' : align === 'right' ? '-100%' : '0';
  el.style.cssText += `;display:block;left:${x}px;top:${y + rise}px;font:${weight} ${size}px ${font},Figtree,Fallback,sans-serif;color:${color};opacity:${alpha};transform:translate(${tx},-50%) scale(${scale});transform-origin:${align === 'left' ? 'left' : 'center'} center`;
}

// Fade + a small rise, no pops: this reel never slams anything.
export const ink = (U, t, a, b, fi = 0.45, fo = 0.35) => U.win(t, a, b, fi, fo);
export const lift = (U, t, a, px = 16, d = 0.6) => (1 - U.easeOut(U.inv(a, a + d, t))) * px;

// accent: índices de palabra de words.json que van en ámbar (uno por frase, como mucho).
export function captions(ctx, t, { alpha = 1, hide = false, accent = [] } = {}) {
  ensureLayer(ctx);
  if (wordsRef !== ctx.words) {
    wordsRef = ctx.words;
    groups = buildGroups(ctx.words);
    captionBox.__g = -1;
  }
  const accentSet = new Set(accent);
  let gi = -1;
  for (let k = 0; k < groups.length; k++) if (t >= groups[k][0].t - 0.02) gi = k;
  const g = groups[gi];
  const next = groups[gi + 1];
  const until = g ? (next ? Math.min(next[0].t - 0.02, g[g.length - 1].e + 0.9) : g[g.length - 1].e + 0.6) : 0;
  if (!g || hide || t > until) { captionBox.style.opacity = 0; return; }
  if (captionBox.__g !== gi) {
    captionBox.__g = gi;
    captionBox.innerHTML = g.map((w) => `<span style="display:inline-block">${w.s}</span>`).join('');
    spans = [...captionBox.children];
  }
  g.forEach((w, i) => {
    const on = ctx.U.inv(w.t - 0.03, w.t + 0.1, t);
    const isNow = t >= w.t && t < (g[i + 1] ? g[i + 1].t : w.e + 0.4);
    const el = spans[i];
    el.style.opacity = on * (isNow || accentSet.has(w.i) ? 1 : 0.86);
    el.style.color = accentSet.has(w.i) ? AMBER_T : '#ffffff';
    el.style.transform = `translateY(${(1 - on) * 8}px)`;
  });
  captionBox.style.opacity = alpha;
}

// ---------- marks drawn over the 3D picture ----------
let svg = null;
const arcs = new Map();
function ensureSvg(ctx) {
  ensureLayer(ctx);
  if (svg) return;
  svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('width', '1080'); svg.setAttribute('height', '1920');
  svg.style.cssText = 'position:absolute;inset:0;overflow:visible';
  layer.insertBefore(svg, layer.firstChild);
}

// A thin ring around a world point. k = how much of the circle is drawn, starting from 12 o'clock.
export function arc(ctx, key, world, { r = 60, k = 1, color = '#ffc861', alpha = 1, width = 5 } = {}) {
  ensureSvg(ctx);
  let c = arcs.get(key);
  if (!c) {
    c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    c.setAttribute('fill', 'none'); c.setAttribute('stroke-linecap', 'round');
    svg.appendChild(c);
    arcs.set(key, c);
  }
  c.style.display = alpha > 0.003 ? 'block' : 'none';
  if (alpha <= 0.003) return;
  ctx.after.push(() => {
    const p = world.clone().project(ctx.camera);
    const x = (p.x * 0.5 + 0.5) * 1080, y = (0.5 - p.y * 0.5) * 1920;
    const len = 2 * Math.PI * r;
    c.setAttribute('cx', x); c.setAttribute('cy', y); c.setAttribute('r', r);
    c.setAttribute('stroke', color); c.setAttribute('stroke-width', width); c.setAttribute('opacity', alpha);
    c.setAttribute('stroke-dasharray', `${Math.max(0.01, k) * len} ${len}`);
    c.setAttribute('transform', `rotate(-90 ${x} ${y})`);
  });
}
export function hideArcs() { for (const c of arcs.values()) c.style.display = 'none'; }

// La nota honesta ("no a escala"), siempre en el mismo lugar, cuando tamaños o distancias no están en proporción.
export const note = (ctx, text, alpha) => big(ctx, 'note', text, { x: 70, y: 1226, size: 36, align: 'left', alpha: alpha * 0.66, weight: 600, font: 'Figtree' });
