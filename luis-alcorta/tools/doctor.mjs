#!/usr/bin/env node
/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Setup check. Prints ✓ / ✗ / ○ for everything the skill needs, with the exact fix. Never prints secrets.
//   node tools/doctor.mjs            (add --quick to skip the browser launch test)
//   ✗ = the engine can't run until this is fixed (exit code 1). ○ = needed later or optional (exit code stays 0).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const SKILL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BRAND = (() => { try { return JSON.parse(fs.readFileSync(path.join(SKILL, 'brand.json'), 'utf8')); } catch { return { slug: 'video-skill', brand: 'Video skill', lang: 'en' }; } })();
const CFG = path.join(os.homedir(), '.config', BRAND.slug);
const mac = os.platform() === 'darwin';
const rows = []; let bad = 0;
const saveCfg = fn => { fs.mkdirSync(CFG, { recursive: true }); const f = path.join(CFG, 'config.json'); let c = {}; try { c = JSON.parse(fs.readFileSync(f, 'utf8')); } catch {} fn(c); fs.writeFileSync(f, JSON.stringify(c, null, 2)); };
// --set-plan <plan>: remember the user's AI plan, Claude or ChatGPT/Codex (decides how much parallel work the skill does)
const PLANS = ['pro', 'max', 'team', 'api', 'codex-plus', 'codex-pro', 'codex-business', 'codex-api', 'other'], FAST = ['max', 'team', 'api', 'codex-pro', 'codex-api'];
const ip = process.argv.indexOf('--set-plan');
if (ip > -1) {
  const v = (process.argv[ip + 1] || '').toLowerCase();
  if (!PLANS.includes(v)) { console.error('--set-plan needs one of: ' + PLANS.join(', ')); process.exit(1); }
  saveCfg(c => { c.agent_plan = v; });
  console.log(`saved: plan = ${v} (effort mode: ${FAST.includes(v) ? 'parallel' : 'one-by-one: next, choose quality with --set-quality best|good'})`); process.exit(0);
}
const iq = process.argv.indexOf('--set-quality');
if (iq > -1) {
  const v = (process.argv[iq + 1] || '').toLowerCase();
  if (!['best', 'good'].includes(v)) { console.error('--set-quality needs best or good'); process.exit(1); }
  saveCfg(c => { c.quality = v; });
  console.log(`saved: quality = ${v}`); process.exit(0);
}
const ok = (name, detail = '') => rows.push(`  ✓ ${name}${detail ? '  ' + detail : ''}`);
const no = (name, fix) => { bad++; rows.push(`  ✗ ${name}\n      fix: ${fix}`); };
const later = (name, fix) => rows.push(`  ○ ${name}\n      when needed: ${fix}`);
const run = (cmd, args) => { const r = spawnSync(cmd, args, { encoding: 'utf8' }); return r.status === 0 ? (r.stdout || r.stderr || '').trim() : null; };


// Node
const nv = +process.versions.node.split('.')[0];
nv >= 18 ? ok('Node.js', 'v' + process.versions.node) : no('Node.js 18+', 'install the LTS from https://nodejs.org (then reopen the terminal)');

// npm packages
const hasMod = m => fs.existsSync(path.join(SKILL, 'node_modules', m, 'package.json'));
hasMod('playwright') && hasMod('three') ? ok('npm packages', 'playwright, three') : no('npm packages', `cd "${SKILL}" && npm install`);

// ffmpeg
const ffv = run('ffmpeg', ['-version']);
ffv ? ok('ffmpeg', ffv.split('\n')[0].split(' ').slice(0, 3).join(' ')) :
  no('ffmpeg', mac ? 'brew install ffmpeg   (no Homebrew? see https://brew.sh)' : 'install ffmpeg with your system package manager');
run('ffprobe', ['-version']) ? null : (ffv && no('ffprobe', 'comes with ffmpeg: reinstall ffmpeg'));

// Python + numpy (the skill's private Python in .venv keeps the system Python untouched)
const venv = path.join(SKILL, '.venv', 'bin', 'python3');
const py = fs.existsSync(venv) ? venv : 'python3';
const pyv = run(py, ['--version']);
if (!pyv) no('Python 3', mac ? 'brew install python' : 'install Python 3 with your system package manager');
else {
  ok('Python', pyv.replace('Python ', 'v') + (py === venv ? ' (private to this skill)' : ''));
  run(py, ['-c', 'import numpy']) !== null ? ok('numpy') : no('numpy (audio mix and motion check)', `npm --prefix "${SKILL}" run python`);
}

// Browser
if (hasMod('playwright') && !process.argv.includes('--quick')) {
  try {
    const { launch } = await import('./browser.mjs');
    const b = await launch(); const p = await b.newPage();
    const gl = await p.evaluate(() => !!document.createElement('canvas').getContext('webgl2'));
    await b.close();
    gl ? ok('headless browser', 'Chromium with WebGL') : no('WebGL in the headless browser', 'The 3D formats need WebGL. Update the system, or set CHROME_PATH to a Chrome install');
  } catch (e) {
    if (/^CODEX SANDBOX/.test(e.message)) no('headless browser (not tested)', 'inside Codex\'s sandbox the browser can\'t start: run this same doctor command again with escalated permissions');
    else no('headless browser', `cd "${SKILL}" && npm run browser   (${e.message.split('\n')[0].slice(0, 120)})`);
  }
}

// Formats
try {
  const list = JSON.parse(fs.readFileSync(path.join(SKILL, 'catalogo', 'formatos.json'), 'utf8')).formatos;
  const ready = list.filter(f => fs.existsSync(path.join(SKILL, 'kits', 'formatos', f.id, 'kit.json')) && !fs.existsSync(path.join(SKILL, 'kits', 'formatos', f.id, 'KIT-PENDIENTE.txt'))).map(f => f.id);
  ok('formats with kit', `${ready.length} of ${list.length}${ready.length ? ': ' + ready.join(', ') : ''}`);
} catch { no('catalogue', 'catalogo/formatos.json is missing: reinstall from the ZIP'); }

// Voice key (never printed) + credits
const keyFile = path.join(CFG, 'elevenlabs.key');
const readKey = f => fs.existsSync(f) ? fs.readFileSync(f, 'utf8').replace(/\uFEFF/g, '').trim() : '';
const key = process.env.ELEVENLABS_API_KEY || readKey(keyFile) || readKey(keyFile + '.txt');   // .txt: Windows Notepad adds it
const cfg = (() => { try { return JSON.parse(fs.readFileSync(path.join(CFG, 'config.json'), 'utf8')); } catch { return {}; } })();
const provider = cfg.voice?.provider || 'elevenlabs';
if (provider === 'elevenlabs') {
  if (!key) later('ElevenLabs API key (not needed for the tour or the sketches)', `the USER creates a key at https://elevenlabs.io/app/settings/api-keys and pastes it, as ONE line, into the file:\n           ${keyFile}\n           (or sets ELEVENLABS_API_KEY). Never into the chat. Their own audio file works with no key.`);
  else {
    try {
      const r = await fetch('https://api.elevenlabs.io/v1/user/subscription', { headers: { 'xi-api-key': key } });
      const body = r.status === 401 ? await r.text() : '';
      if (r.status === 401 && /missing_permissions|user_read/.test(body)) ok('ElevenLabs key', 'saved (the key has no "User: read" permission, so credits can\'t be shown; that\'s fine)');
      else if (r.status === 401) no('ElevenLabs API key', 'the saved key was rejected: create a new one and replace the file content');
      else if (r.ok) { const s = await r.json(); const left = (s.character_limit ?? 0) - (s.character_count ?? 0);
        ok('ElevenLabs key', `plan ${s.tier}, about ${left.toLocaleString()} characters left (a 45 s reel uses about 800)`);
        if (left < 900) later('ElevenLabs credits', 'not enough characters for one reel: top up or wait for the monthly reset'); }
      else ok('ElevenLabs key', `saved (status check returned ${r.status})`);
    } catch { ok('ElevenLabs key', 'saved (offline: could not verify)'); }
  }
} else if (provider === 'openai') {
  (process.env.OPENAI_API_KEY || fs.existsSync(path.join(CFG, 'openai.key'))) ? ok('OpenAI API key') : later('OpenAI API key', `the USER pastes it, as one line, into ${path.join(CFG, 'openai.key')}`);
} else ok('voice', 'the user\'s own audio files');

// Voice chosen
if (provider === 'elevenlabs') cfg.voice?.voice_id ? ok('voice', cfg.voice?.name || cfg.voice?.voice_id)
  : later('voice not chosen yet', 'ask the AI "help me pick a voice" (python3 tools/voices.py search "...")');

// Plan → effort mode (the AI can't read the subscription, so it asks once)
cfg.agent_plan ? ok('AI plan', `${cfg.agent_plan}: ${FAST.includes(cfg.agent_plan) ? 'parallel mode' : `one-by-one mode, ${cfg.quality || 'best'} quality`}`)
  : later('AI plan not set', 'ask the user once (Claude: Pro, Max, Team, API; ChatGPT/Codex: Plus, Pro, Business, API), then: node tools/doctor.mjs --set-plan <' + PLANS.join('|') + '>');

// Whisper (only for the user's own audio or OpenAI voices)
const wcli = run('whisper-cli', ['--help']) !== null;
const wmodel = [cfg.voice && cfg.voice.whisper_model, path.join(CFG, 'ggml-base.bin'), path.join(os.homedir(), '.cache/whisper-cpp/ggml-base.bin'), path.join(os.homedir(), '.cache/whisper-cpp/ggml-base.en.bin')].some(p => p && fs.existsSync(p));
const fw = pyv && run(py, ['-c', 'import faster_whisper']) !== null;
wcli && wmodel || fw ? ok('Whisper', wcli && wmodel ? 'whisper.cpp' : 'faster-whisper') :
  later('Whisper (only for the user\'s own audio or OpenAI voices)', `"${py}" -m pip install faster-whisper`);

// Natural sounds (generated by the user, never shipped)
let soundTakes = []; try { soundTakes = Object.keys(JSON.parse(fs.readFileSync(path.join(SKILL, 'tools', 'sonidos.json'), 'utf8')).takes); } catch {}
const soundMissing = soundTakes.filter(n => !fs.existsSync(path.join(CFG, 'sonidos', n + '.mp3'))).length;
if (cfg.sounds === 'synth') ok('Sounds', 'synthesized (the user chose them)');
else if (!soundMissing) ok('Sounds', 'natural');
else later(`Natural sounds (${soundMissing} of ${soundTakes.length} missing; synthesized sounds are used until then)`, 'python3 tools/sonidos.py shows the cost line; generate only with the user\'s OK');

console.log(`${BRAND.brand} setup check  (${SKILL})\n` + rows.join('\n'));
console.log(bad ? `\n${bad} thing(s) to fix. Fix them top to bottom, then run this again.` : '\nThe engine is ready.');
process.exit(bad ? 1 : 0);
