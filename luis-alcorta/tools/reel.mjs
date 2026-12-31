#!/usr/bin/env node
// reel: the one command the AI (Claude Code or Codex) uses to make, preview and render reels.
//
//   node tools/reel.mjs formats [--json]                               the launch formats, their engine and whether their kit is in this copy
//   node tools/reel.mjs new <dir> --format <id> [--channel <name>] [--name x] [--aspect 16:9|1:1|9:16]   scaffold a project for a format (fails if its kit is missing; --experimental overrides, and you must say so to the user)
//   node tools/reel.mjs new <dir> --engine canvas2d|stage3d [--channel <name>]  scaffold a blank project for a format you invented (guides/nuevo-formato.md)
//   node tools/reel.mjs stills <dir> 1.2 3.4 ... [--scale 0.5] [--only <sceneId>] [--out beat3] [--page other.html]   frames → <dir>/stills[/beat3]/ + sheet.jpg
//   node tools/reel.mjs video <dir> [--final] [--from s --to s] [--fps 30] [--blur 2]  low-res draft → build/draft.mp4; --final (1080p) → build/video.mp4
//   Frame size: reel.json "aspect" = "9:16" (default, 1080x1920 Reels/Shorts/TikTok) · "16:9" (1920x1080 YouTube, courses, web) · "1:1" (1080x1080) · any "a:b"
//   node tools/reel.mjs motion <dir>                                   is it as dynamic as this format's target? score + flat stretches
//   node tools/reel.mjs craft <dir>                                    enough ORIGINAL work (custom props per second), or stock pieces?
//   node tools/reel.mjs mix <dir>                                      voice + SFX (+ optional music) → <dir>/build/mix.wav
//   node tools/reel.mjs export <dir>                                   mix + video → <dir>/out/<name>.mp4 (Instagram-ready)
//   node tools/reel.mjs preview <dir>                                  serve the project, print a URL to watch it live
//
// Page contract (every engine's index.html follows it, see engines/CONTRACT.md):
//   window.READY      Promise, resolves when fonts/assets/scenes are loaded
//   window.DURATION   output length in seconds
//   window.renderAt(t) draws output time t (may return a Promise)
//   window.CAPTURE    'canvas' (default: <canvas id="c"> is the frame) or 'screenshot' (DOM overlays on top of WebGL)
//   window.SFX        optional [{t, name, gain}] sound cues → build/sfx.json for the mixer
//
// Only ONE render runs at a time on this machine (lock), so a laptop never melts.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn, spawnSync } from 'node:child_process';
import { launch } from './browser.mjs';
import { serve, SKILL } from './serve.mjs';

const BRAND = (() => { try { return JSON.parse(fs.readFileSync(path.join(SKILL, 'brand.json'), 'utf8')); } catch { return { slug: 'video-skill', brand: 'Video skill', lang: 'en' }; } })();
const CFG = path.join(os.homedir(), '.config', BRAND.slug);
const PY = (() => { const v = path.join(SKILL, '.venv', 'bin', 'python3'); return fs.existsSync(v) ? v : 'python3'; })();

const [cmd, dirArg, ...rest] = process.argv.slice(2);
const flag = (k, d) => { const i = rest.indexOf('--' + k); return i < 0 ? d : (rest[i + 1] && !rest[i + 1].startsWith('--') ? rest[i + 1] : true); };
const has = k => rest.includes('--' + k);
const STYLES = fs.readdirSync(path.join(SKILL, 'engines')).filter(s => fs.existsSync(path.join(SKILL, 'engines', s, 'template')));
const FORMATS = () => (readJSON(path.join(SKILL, 'catalogo', 'formatos.json'), { formatos: [] }).formatos);
const kitOf = id => { const d = path.join(SKILL, 'kits', 'formatos', id); const kit = readJSON(path.join(d, 'kit.json')); return { dir: d, kit, ready: !!kit && !fs.existsSync(path.join(d, 'KIT-PENDIENTE.txt')) }; };

// reel.json "aspect" → [width, height, 'a:b'] (short side 1080). Same rule as the engines (canvas2d core/lib.js, stage3d core/main.js).
function frameSize(a) {
  const k = String(a || '9:16').trim().toLowerCase().replace(/\s+/g, '');
  const alias = { vertical: '9:16', portrait: '9:16', reel: '9:16', reels: '9:16', shorts: '9:16', tiktok: '9:16', story: '9:16',
    horizontal: '16:9', landscape: '16:9', youtube: '16:9', widescreen: '16:9', square: '1:1', cuadrado: '1:1', feed: '1:1' };
  const m = (alias[k] || k).replace(/[x/]/g, ':').match(/^(\d+(?:\.\d+)?):(\d+(?:\.\d+)?)$/);
  if (!m || !(+m[1] > 0 && +m[2] > 0)) die(`reel.json "aspect": "${a}" is not an aspect ratio. Use "9:16" (vertical), "16:9" (horizontal), "1:1" (square) or any "a:b".`);
  const r = +m[1] / +m[2], even = x => Math.round(x / 2) * 2;
  return r >= 1 ? [even(1080 * r), 1080, m[1] + ':' + m[2]] : [1080, even(1080 / r), m[1] + ':' + m[2]];
}
function die(msg) { console.error('reel: ' + msg); process.exit(1); }
function readJSON(f, d) { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return d; } }
function project(dir) {
  if (!dir) die('missing project folder');
  const p = path.resolve(dir), cfg = readJSON(path.join(p, 'reel.json'));
  if (!cfg) die(`${p} is not a reel project (no reel.json). Create one with: node tools/reel.mjs new ${dir} --format <id>`);
  if (!STYLES.includes(cfg.style)) die(`unknown style "${cfg.style}" in reel.json (have: ${STYLES.join(', ')})`);
  const [fw, fh, aspect] = frameSize(cfg.aspect);
  return { dir: p, cfg, name: cfg.name || path.basename(p), W: fw, H: fh, aspect };
}
function ff(args, opts = {}) {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args], { stdio: opts.input ? ['pipe', 'inherit', 'inherit'] : 'inherit', input: opts.input });
  if (r.status !== 0) die('ffmpeg failed: ' + args.join(' ').slice(0, 300));
}

// ── one render at a time ──
const LOCK = path.join(os.tmpdir(), `${BRAND.slug}-render.lock`);
async function withLock(fn) {
  let waited = 0;
  for (;;) {
    try { fs.mkdirSync(LOCK); fs.writeFileSync(path.join(LOCK, 'pid'), String(process.pid)); break; }
    catch {
      const pid = +readFileSafe(path.join(LOCK, 'pid'));
      if (pid && !alive(pid)) { fs.rmSync(LOCK, { recursive: true, force: true }); continue; }
      if (waited === 0) console.log('another render is running; waiting for it to finish...');
      await new Promise(r => setTimeout(r, 2000)); waited += 2;
    }
  }
  const release = () => { try { fs.rmSync(LOCK, { recursive: true, force: true }); } catch {} };
  process.on('exit', release); process.on('SIGINT', () => { release(); process.exit(130); }); process.on('SIGTERM', () => { release(); process.exit(143); });
  try { return await fn(); } finally { release(); }
}
function readFileSafe(f) { try { return fs.readFileSync(f, 'utf8'); } catch { return ''; } }
function alive(pid) { try { process.kill(pid, 0); return true; } catch { return false; } }

// ── open the project page in headless Chromium ──
async function openPage(P, scale, query = '') {
  const { server, url } = await serve(P.dir, P.cfg.style);
  const browser = await launch();
  const page = await browser.newPage({ viewport: { width: P.W, height: P.H }, deviceScaleFactor: scale });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  const warnings = new Set();
  const isWarn = t => /^\s*(\[warn\]|warning:)/i.test(t);
  page.on('console', m => { if (m.type() !== 'error' || /404|Not Found/i.test(m.text())) return; if (isWarn(m.text())) warnings.add(m.text().split('\n')[0].slice(0, 240)); else errors.push(m.text()); });   // optional files may 404
  await page.goto(`${url}/${flag('page', 'index.html')}${query}`, { timeout: 60000 });
  try { await page.waitForFunction(() => window.READY !== undefined, null, { timeout: 30000 }); await page.evaluate(() => window.READY); }
  catch (e) { die('page never became READY.\n' + errors.slice(0, 8).join('\n') + '\n' + e.message); }
  const real = errors.filter(e => e && e.trim());
  if (real.length) { process.exitCode = 2; console.error(`\n⚠ ${real.length} error(s) while LOADING the page (a scene or kit file failed: everything it draws is missing). Fix first:\n  ` + real.slice(0, 8).join('\n  ')); }
  const meta = await page.evaluate(() => ({ dur: window.DURATION, capture: window.CAPTURE || 'canvas', sfx: window.SFX || null, frame: window.FRAME || null }));
  if (!(meta.dur > 0)) die('window.DURATION is not set by the page');
  if (meta.frame && (meta.frame.W !== P.W || meta.frame.H !== P.H)) die(`the page draws ${meta.frame.W}x${meta.frame.H} but reel.json "aspect" asks for ${P.W}x${P.H}: the engine copy in this skill is older than tools/reel.mjs.`);
  if (meta.sfx) fs.writeFileSync(path.join(P.dir, 'build', 'sfx.json'), JSON.stringify(meta.sfx, null, 1));
  const frameErrors = new Map();                          // message → [times]: errors thrown while DRAWING frames (scenes catch them, so they'd be invisible)
  let cur = null, loaded = errors.length;
  page.on('pageerror', e => { if (cur !== null) note(e.message); });
  page.on('console', m => { if (cur !== null && m.type() === 'error' && !/404|Not Found/i.test(m.text()) && !isWarn(m.text())) note(m.text()); });
  const note = msg => { const k = msg.split('\n')[0].replace(/@\s*-?\d+(\.\d+)?/g, '').replace(/\bt=\s*-?\d+(\.\d+)?/g, '').slice(0, 220); if (!frameErrors.has(k)) frameErrors.set(k, []); frameErrors.get(k).push(cur); };
  const report = () => {
    if (warnings.size) console.warn(`\nwarnings (not errors, but worth a look):\n  ` + [...warnings].slice(0, 10).join('\n  '));
    const ef = path.join(P.dir, 'build', 'render_errors.txt');
    if (!frameErrors.size) { try { fs.rmSync(ef); } catch {} return; }   // clean run: no stale error list
    process.exitCode = 2;
    const lines = [...frameErrors].map(([m, ts]) => `  ${ts.length}x  t=${ts[0].toFixed(2)}${ts.length > 1 ? '..' + ts[ts.length - 1].toFixed(2) : ''}  ${m}`);
    fs.writeFileSync(path.join(P.dir, 'build', 'render_errors.txt'), lines.join('\n') + '\n');
    console.error(`\n⚠ ${frameErrors.size} kind(s) of error while drawing frames: those frames are INCOMPLETE. Fix before going on (also in build/render_errors.txt):\n` + lines.slice(0, 12).join('\n'));
  };
  const grab = async (t, q = 0.92) => {
    cur = t;
    await page.evaluate(async t => { await window.renderAt(t); }, t);
    if (meta.capture === 'screenshot') return page.screenshot({ type: 'jpeg', quality: Math.round(q * 100) });
    const b64 = await page.evaluate(q => (document.getElementById('c') || document.querySelector('canvas')).toDataURL('image/jpeg', q).split(',')[1], q);
    return Buffer.from(b64, 'base64');
  };
  return { page, grab, meta, errors, close: async () => { report(); await browser.close().catch(() => {}); server.close(); } };
}

// ── commands ──
// channel look (tools/bible.py): a channel can fix the theme, the captions and the close of every reel it makes
function channelLook(name) {
  if (!name) return null;
  const c = readJSON(path.join(CFG, 'channels', String(name), 'bible.json'));
  if (!c) die(`no channel "${name}" yet. Create it: python3 ${path.join(SKILL, 'tools', 'bible.py')} new "${name}"`);
  return c;
}
function cmdFormats() {
  const rows = FORMATS().map(f => { const k = kitOf(f.id); return { id: f.id, name: f.nombre, engine: f.engine, kit: k.ready, image: `catalogo/img/${f.id}.jpg`, image_kind: f.imagen_tipo, guide: `guides/formatos/${f.id}.md` }; });
  if (has('json') || dirArg === '--json') { console.log(JSON.stringify(rows, null, 1)); return; }
  for (const r of rows) console.log(`${r.kit ? 'kit ready  ' : 'NO KIT YET '} ${r.id.padEnd(18)} ${r.engine.padEnd(9)} ${r.name}`);
  const n = rows.filter(r => r.kit).length;
  console.log(`\n${n} of ${rows.length} formats have their kit in this copy. Never promise a format without a kit.`);
}
async function cmdNew() {
  const dst = path.resolve(dirArg || die('usage: reel new <dir> --format <id>   (or --engine canvas2d|stage3d for a format you invented)'));
  if (fs.existsSync(path.join(dst, 'reel.json'))) die(`${dst} already has a reel.json`);
  const fid = flag('format'), asked = flag('engine');
  let fmt = null, style = asked, k = null;
  if (fid) {
    fmt = FORMATS().find(f => f.id === fid);
    if (!fmt) die(`unknown format "${fid}". Formats: ${FORMATS().map(f => f.id).join(', ')}. For an invented format use --engine (guides/nuevo-formato.md).`);
    k = kitOf(fid); style = fmt.engine;
    if (!k.ready && !has('experimental')) die(`the kit for "${fid}" is not in this copy yet, so this format can't be promised. Tell the user, show the sketch, and offer a format with a kit (reel formats). --experimental builds it from the bare engine and the format guide: only with the user's OK, and say the result has no kit behind it.`);
  }
  if (!fid && !asked) die('say what to scaffold: --format <id> or --engine canvas2d|stage3d');
  if (!STYLES.includes(style)) die(`unknown engine "${style}". Engines: ${STYLES.join(', ')}`);
  fs.cpSync(path.join(SKILL, 'engines', style, 'template'), dst, { recursive: true });
  if (k && k.ready) {
    for (const f of k.kit.remove || []) fs.rmSync(path.join(dst, f), { force: true });
    const tpl = path.join(k.dir, k.kit.template || 'template');
    if (fs.existsSync(tpl)) fs.cpSync(tpl, dst, { recursive: true, dereference: true, force: true });
    fs.mkdirSync(path.join(dst, 'scenes'), { recursive: true });
    for (const [from, to] of Object.entries(k.kit.dirs || {})) fs.cpSync(path.join(k.dir, from), path.join(dst, to), { recursive: true, dereference: true });
    for (const f of k.kit.files || []) fs.copyFileSync(path.join(k.dir, f), path.join(dst, 'scenes', path.basename(f)));
  }
  for (const d of ['build', 'audio', 'stills', 'out', 'assets']) fs.mkdirSync(path.join(dst, d), { recursive: true });
  const cfg = readJSON(path.join(dst, 'reel.json'), {});
  Object.assign(cfg, { style, name: flag('name', path.basename(dst)), language: flag('lang', BRAND.lang) });
  const asp = flag('aspect');
  if (asp && asp !== true) { const [aw, ah, a] = frameSize(asp); if (a !== '9:16') cfg.aspect = a; console.log(`aspect ${a} (${aw}x${ah}): the kit's scenes are drawn for 9:16, recompose each one for this frame (guides/engines/${style}.md, "Other aspects").`); }
  if (fmt) { cfg.format = fid; const merge = fmt.reel || {}; for (const [a, v] of Object.entries(merge)) cfg[a] = (v && typeof v === 'object' && !Array.isArray(v) && cfg[a] && typeof cfg[a] === 'object') ? Object.assign({}, cfg[a], v) : v; }
  const chName = flag('channel'), ch = chName ? channelLook(chName) : null;
  if (ch) {
    cfg.channel = chName;
    for (const key of ['theme', 'captions']) if (ch.look && ch.look[key]) cfg[key] = (cfg[key] && typeof cfg[key] === 'object') ? Object.assign({}, cfg[key], ch.look[key]) : ch.look[key];
    if (ch.voice) cfg.voice = ch.voice;
  }
  const user = readJSON(path.join(CFG, 'config.json'), {});
  if (style === 'canvas2d' && user.presenter && (has('presenter') || (ch && ch.presenter))) cfg.presenter = user.presenter;   // optional add-on, never a default
  fs.writeFileSync(path.join(dst, 'reel.json'), JSON.stringify(cfg, null, 2));
  console.log(`new ${fid ? 'format ' + fid : 'blank'} project (engine ${style}) at ${dst}${fmt && !(k && k.ready) ? '\nEXPERIMENTAL: this format has no kit in this copy. Say so to the user.' : ''}\nread ${fid ? path.join(SKILL, 'guides', 'formatos', fid + '.md') : path.join(SKILL, 'guides', 'nuevo-formato.md')} and ${path.join(SKILL, 'guides', 'engines', style + '.md')}\nno voice yet? python3 ${path.join(SKILL, 'tools', 'tts.py')} ${dst} --estimate   (timings from the script, free, for sketches only)\nreal voice: python3 ${path.join(SKILL, 'tools', 'tts.py')} ${dst}   (prints the cost first)`);
}

async function cmdStills() {
  const P = project(dirArg), scale = +flag('scale', 0.5);
  const times = rest.filter((x, i) => /^-?\d+(\.\d+)?$/.test(x) && !(i > 0 && rest[i - 1].startsWith('--'))).map(Number);   // numbers that aren't a flag's value
  if (!times.length) die('give times in seconds, e.g. reel stills <dir> 0.5 2 4.5');
  const only = flag('only'), out = path.join(P.dir, 'stills', typeof flag('out') === 'string' ? flag('out') : '');   // --out <name>: own folder (parallel builders don't clobber each other's sheets)
  fs.mkdirSync(out, { recursive: true });
  await withLock(async () => {
    const pg = await openPage(P, scale, only ? `?only=${only}` : '');
    const files = [];
    for (const t of times) {
      const f = path.join(out, `t${t.toFixed(2)}.jpg`);
      fs.writeFileSync(f, await pg.grab(t)); files.push(f);
    }
    await pg.close();
    console.log('stills:', files.map(f => path.relative(P.dir, f)).join(' '));
    if (has('sheet') || times.length > 1) {
      const cols = Math.min(4, files.length), rows = Math.ceil(files.length / cols), sheet = path.join(out, 'sheet.jpg');
      const list = path.join(out, '.sheet.txt');
      fs.writeFileSync(list, files.map(f => `file '${f.replace(/'/g, "'\\''")}'`).join('\n'));
      const sw = P.W >= P.H ? 640 : 360, sh = Math.round(sw * P.H / P.W / 2) * 2;   // thumbnails keep the frame's aspect
      ff(['-f', 'concat', '-safe', '0', '-i', list, '-vf', `scale=${sw}:${sh},tile=${cols}x${rows}:padding=6:color=white`, '-frames:v', '1', sheet]);
      fs.rmSync(list);
      console.log(`sheet: ${path.relative(P.dir, sheet)}   (open it and LOOK before rendering video)`);
    }
  });
}

async function cmdVideo() {
  const P = project(dirArg), final = has('final');
  const scale = +flag('scale', final ? 1 : 0.5), fps = +flag('fps', 30), blur = +flag('blur', 1);   // --blur 2 = motion blur (smoother pans, but can double text on camera kicks)
  const crf = final ? 16 : 22, preset = final ? 'medium' : 'veryfast';
  fs.mkdirSync(path.join(P.dir, 'build'), { recursive: true });
  const out = path.resolve(P.dir, flag('out', final ? 'build/video.mp4' : 'build/draft.mp4'));
  await withLock(async () => {
    const pg = await openPage(P, scale);
    const t0 = +flag('from', 0), t1 = Math.min(+flag('to', pg.meta.dur), pg.meta.dur);
    const n = Math.round((t1 - t0) * fps), w = Math.round(P.W * scale / 2) * 2, h = Math.round(P.H * scale / 2) * 2;
    const vf = (blur > 1 ? `tmix=frames=${blur},select='not(mod(n\\,${blur}))',setpts=N/(${fps}*TB),` : '') + `scale=${w}:${h}:flags=lanczos,format=yuv420p`;
    const enc = spawn('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(fps * blur), '-i', '-',
      '-vf', vf, '-r', String(fps), '-c:v', 'libx264', '-preset', preset, '-crf', String(crf), '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
    const started = Date.now();
    for (let i = 0; i < n * blur; i++) {
      const buf = await pg.grab(t0 + i / (fps * blur), final ? 0.95 : 0.88);
      if (!enc.stdin.write(buf)) await new Promise(r => enc.stdin.once('drain', r));
      if (i % 30 === 0) process.stdout.write(`\r${Math.round(100 * i / (n * blur))}%  ${Math.round((Date.now() - started) / 1000)}s `);
    }
    enc.stdin.end(); await new Promise(r => enc.on('close', r)); await pg.close();
    console.log(`\nvideo: ${path.relative(P.dir, out)}  (${(t1 - t0).toFixed(2)} s, ${w}x${h}, ${fps} fps, ${Math.round((Date.now() - started) / 1000)} s)`);
  });
}

function cmdMotion() {
  const P = project(dirArg);
  const r = spawnSync(PY, [path.join(SKILL, 'tools', 'motion.py'), P.dir, ...rest], { stdio: 'inherit' });
  process.exitCode = r.status;
}

function cmdCraft() {
  const P = project(dirArg);
  const r = spawnSync(PY, [path.join(SKILL, 'tools', 'craft.py'), P.dir], { stdio: 'inherit' });
  process.exitCode = r.status;
}

function cmdMix() {
  const P = project(dirArg);
  const r = spawnSync(PY, [path.join(SKILL, 'tools', 'mix.py'), P.dir, ...rest], { stdio: 'inherit' });
  if (r.status !== 0) die('mix failed');
}

async function cmdExport() {
  const P = project(dirArg);
  if (fs.existsSync(path.join(P.dir, 'build', 'words.estimated'))) die('this project still has estimated timings and no voice: generate or import the voice first (tools/tts.py). Scenes cued on estimated words will be out of sync.');
  const video = path.join(P.dir, fs.existsSync(path.join(P.dir, 'build/video.mp4')) ? 'build/video.mp4' : 'build/draft.mp4');
  if (!fs.existsSync(video)) die('no rendered video yet: run  reel video <dir> --final');
  if (!fs.existsSync(path.join(P.dir, 'build/mix.wav')) || has('remix')) cmdMix();
  fs.mkdirSync(path.join(P.dir, 'out'), { recursive: true });
  const out = path.join(P.dir, 'out', `${P.name}.mp4`);
  ff(['-i', video, '-i', path.join(P.dir, 'build/mix.wav'), '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'slow', '-crf', '18',
    '-maxrate', '12M', '-bufsize', '24M', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-r', '30', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000',
    '-shortest', '-movflags', '+faststart', out]);
  console.log('export:', path.relative(process.cwd(), out));
}

async function cmdPreview() {
  const P = project(dirArg);
  const { url } = await serve(P.dir, P.cfg.style, +flag('port', 0));
  console.log(`preview: ${url}/index.html?play     single frame: ${url}/index.html?t=3.5     (Ctrl+C to stop)`);
}

const CMDS = { formats: cmdFormats, new: cmdNew, stills: cmdStills, video: cmdVideo, motion: cmdMotion, craft: cmdCraft, mix: cmdMix, export: cmdExport, preview: cmdPreview };
if (!CMDS[cmd]) { console.log(fs.readFileSync(new URL(import.meta.url), 'utf8').split("\n").slice(1, 22).map(l => l.replace(/^\/\/ ?/, '')).join('\n')); process.exit(cmd ? 1 : 0); }
await CMDS[cmd]();
/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
