#!/usr/bin/env python3
# Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
"""Voiceover + word timings for a reel project.

  python3 tools/tts.py <project> --cost               # prints what the voice would cost. Generates nothing. Needs no key.
  python3 tools/tts.py <project> --yes                # script.txt → audio/vo.mp3 + build/words.json (saved voice). Without --yes it stops at the cost line.
  python3 tools/tts.py <project> --estimate           # free: estimated timings from script.txt, no audio. For sketches and previews only.
  python3 tools/tts.py <project> --voice <voice_id> --yes     # one-off voice
  python3 tools/tts.py <project> --provider openai --yes      # OpenAI TTS (timings via Whisper)
  python3 tools/tts.py <project> --provider file --audio my_take.mp3   # the user's own recording or audio file (timings via Whisper, no credits)
  python3 tools/tts.py <project> --reuse              # re-cut the take already generated, without paying again
  options: --speed 1.10 (playback speed after silence cuts) --gap 0.28 (pause kept where silences are cut) --no-cut --no-fix (keep the raw word text)

script.txt may carry audio tags such as [whispers]. They go to the voice model and never reach the captions.
Words are corrected against script.txt, so captions show what the script says, not what the aligner or Whisper heard.

Model: eleven_v4 by default. If the model is refused, this tool STOPS and says so. It never switches to another model by itself.

Outputs (every engine reads these):
  audio/vo.mp3          final voice (silences tightened, sped, loudness -14 LUFS)
  build/words.json      [{"w": "word", "s": start_s, "e": end_s}, ...] on the FINAL audio clock
  build/word_index.txt  "index  start  end  word" (handy for cueing scenes on words)
  vo_raw/               the untouched take + alignment

Keys: ELEVENLABS_API_KEY / OPENAI_API_KEY env vars, or one line in <config>/elevenlabs.key / openai.key (<config> = ~/.config/<skill slug>)
Voice + defaults: <config>/config.json (set with tools/voices.py use ...), overridable per project in reel.json "voice".
"""
import base64, difflib, json, os, re, shutil, subprocess, sys, urllib.error, urllib.request
from pathlib import Path
from sandbox_check import need_network

SKILL = Path(__file__).resolve().parent.parent
_venv = SKILL / '.venv' / 'bin' / 'python3'
if __name__ == '__main__' and _venv.exists() and Path(sys.prefix).resolve() != (SKILL / '.venv').resolve():
    os.execv(str(_venv), [str(_venv)] + sys.argv)   # the skill's private Python holds numpy and the optional Whisper

try: BRAND = json.loads((SKILL / 'brand.json').read_text())
except Exception: BRAND = {'slug': 'video-skill', 'brand': 'Video skill', 'lang': 'en'}
CFG_DIR = Path.home() / '.config' / BRAND['slug']
API_BASE = os.environ.get('ELEVENLABS_API_BASE', 'https://api.elevenlabs.io').rstrip('/')
OPENAI_BASE = os.environ.get('OPENAI_API_BASE', 'https://api.openai.com').rstrip('/')
ES = BRAND.get('lang') == 'es'
TAG = re.compile(r'\[[^\]\n]{1,80}\]')

def arg(name, default=None):
    if f'--{name}' in sys.argv:
        i = sys.argv.index(f'--{name}')
        return sys.argv[i + 1] if i + 1 < len(sys.argv) and not sys.argv[i + 1].startswith('--') else True
    return default

def die(msg): sys.exit('tts: ' + msg)

def key(provider):
    env = {'elevenlabs': 'ELEVENLABS_API_KEY', 'openai': 'OPENAI_API_KEY'}[provider]
    if os.environ.get(env): return os.environ[env].strip()
    for f in [CFG_DIR / f'{provider}.key', CFG_DIR / f'{provider}.key.txt']:   # .txt: Windows Notepad adds it
        if f.exists():
            k = f.read_text(encoding='utf-8', errors='ignore').replace('\ufeff', '').strip()
            if k: return k
    die(f'no {provider} API key. The user pastes it, as one line, into {CFG_DIR / (provider + ".key")} (never into the chat), or sets {env}. See SETUP.md.')

def load_cfg(proj):
    c = {'provider': 'elevenlabs', 'model': 'eleven_v4', 'speed': 1.10, 'gap': 0.28, 'stability': 0.45, 'similarity': 0.8, 'style': 0.2}
    f = CFG_DIR / 'config.json'
    if f.exists(): c.update(json.loads(f.read_text()).get('voice', {}))
    rj = proj / 'reel.json'
    if rj.exists():
        r = json.loads(rj.read_text())
        c.update(r.get('voice', {}) or {})
        if r.get('language') and not (r.get('voice') or {}).get('language'): c['language'] = r['language']   # reel language → voice accent
    return c

def dur(f):
    return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(f)], capture_output=True, text=True).stdout or 0)

def strip_tags(text): return re.sub(r'[ \t]{2,}', ' ', TAG.sub(' ', text)).strip()

def cost_line(chars, model='eleven_v4', provider='elevenlabs'):
    if provider == 'openai':
        return (f'Costo de voz: {chars} caracteres con OpenAI. Se cobra según los precios de tu cuenta de OpenAI.' if ES else
                f'Voice cost: {chars} characters with OpenAI. Billed at your OpenAI account prices.')
    return (f'Costo de voz: {chars} caracteres con {model}, aproximadamente {chars} créditos de ElevenLabs (aprox. 1 crédito por carácter; tu plan y el modelo mandan). Cada generación se cobra de nuevo.' if ES else
            f'Voice cost: {chars} characters with {model}, approximately {chars} ElevenLabs credits (approx. 1 credit per character; your plan and the model decide). Every generation is charged again.')

def terms_line():
    return ('El uso comercial de la voz lo definen los términos y el plan de tu proveedor. Los planes gratis pueden no permitirlo: revísalo antes de publicar.' if ES else
            "Commercial use of the voice is governed by your provider's terms and plan. Free plans may not allow it: check before publishing.")

CJK = re.compile(r'[぀-ヿ㐀-鿿가-힯]')

def words_from_chars(chars, starts, ends):
    """ElevenLabs character alignment → words. CJK has no spaces: every CJK character is its own 'word'. Text inside [audio tags] is dropped."""
    words, cur, st, pe, depth = [], '', None, None, 0
    def flush():
        nonlocal cur
        if cur: words.append([cur, st, pe]); cur = ''
    for c, cs, ce in zip(chars, starts, ends):
        if c == '[': flush(); depth += 1; continue
        if c == ']': depth = max(0, depth - 1); continue
        if depth: continue
        if c.isspace(): flush(); continue
        if CJK.match(c):
            flush(); words.append([c, cs, ce]); continue
        if not cur: st = cs
        cur += c; pe = ce
    flush()
    # attach stray punctuation to the previous word
    out = []
    for w in words:
        if out and re.fullmatch(r'[^\w]+', w[0]): out[-1][0] += w[0]; out[-1][2] = w[2]
        else: out.append(w)
    return out

def eleven(text, cfg, raw):
    vid = cfg.get('voice_id') or die('no voice chosen yet. Pick one first: python3 tools/voices.py search "calm male narrator"  then  voices.py use <voice_id>')
    body = {'text': text, 'model_id': cfg['model'], 'voice_settings': {'stability': cfg['stability'], 'similarity_boost': cfg['similarity'], 'style': cfg['style'], 'use_speaker_boost': True}}
    if cfg.get('language'): body['language_code'] = cfg['language']
    need_network('Making the voice with ElevenLabs')
    def call(fmt=cfg.get('format', 'mp3_44100_192')):
        req = urllib.request.Request(f'{API_BASE}/v1/text-to-speech/{vid}/with-timestamps?output_format={fmt}',
                                     data=json.dumps(body).encode(), headers={'xi-api-key': key('elevenlabs'), 'Content-Type': 'application/json'})
        return json.load(urllib.request.urlopen(req, timeout=300))
    try: r = call()
    except urllib.error.HTTPError as e:
        msg = e.read().decode(errors='replace')[:400]
        if e.code == 403 and 'output_format' in msg:   # lower plans: 192 kbps is not allowed, same model and voice at 128 kbps
            print('This ElevenLabs plan does not allow 192 kbps: same model and voice, at mp3_44100_128.')
            try: r = call('mp3_44100_128')
            except urllib.error.HTTPError as e2: die(f'ElevenLabs HTTP {e2.code}: {e2.read().decode(errors="replace")[:400]}')
        elif e.code in (400, 404, 422) and 'model' in msg.lower():
            die(f'ElevenLabs refused the model {cfg["model"]} (HTTP {e.code}). No voice was generated and no other model was tried. '
                f'Tell the user what happened and let them choose: check the model is available on their plan, or name another model with  voices.py use <voice_id> --model <id>, or use their own audio with --provider file. ElevenLabs said: {msg}')
        elif e.code == 401: die('ElevenLabs rejected the key or is out of credits. No voice was generated. ElevenLabs said: ' + msg)
        else: die(f'ElevenLabs HTTP {e.code}. No voice was generated and no other model was tried. ElevenLabs said: {msg}')
    except urllib.error.URLError as e: die(f'could not reach ElevenLabs ({e.reason}). No voice was generated.')
    raw.write_bytes(base64.b64decode(r['audio_base64']))
    a = r.get('alignment') or r.get('normalized_alignment')   # original text first: the script correction then has little to fix
    (raw.parent / 'align.json').write_text(json.dumps(a))
    return words_from_chars(a['characters'], a['character_start_times_seconds'], a['character_end_times_seconds'])

def openai_tts(text, cfg, raw):
    body = {'model': cfg.get('openai_model', 'gpt-4o-mini-tts'), 'voice': cfg.get('openai_voice', 'ash'), 'input': strip_tags(text), 'format': 'mp3'}   # audio tags are an ElevenLabs feature
    if cfg.get('instructions'): body['instructions'] = cfg['instructions']
    need_network('Making the voice with OpenAI')
    req = urllib.request.Request(f'{OPENAI_BASE}/v1/audio/speech', data=json.dumps(body).encode(),
                                 headers={'Authorization': 'Bearer ' + key('openai'), 'Content-Type': 'application/json'})
    try: raw.write_bytes(urllib.request.urlopen(req, timeout=300).read())
    except urllib.error.HTTPError as e: die(f'OpenAI HTTP {e.code}. No voice was generated. OpenAI said: {e.read().decode(errors="replace")[:400]}')
    return whisper_words(raw, cfg)

def whisper_words(audio, cfg):
    """Word timings from any audio. whisper.cpp (whisper-cli) if installed, else faster-whisper (pip)."""
    wav = audio.parent / 'w16.wav'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(audio), '-ar', '16000', '-ac', '1', str(wav)], check=True)
    lang = cfg.get('language') or 'auto'
    cli = shutil.which('whisper-cli')
    model = next((p for p in [Path(cfg.get('whisper_model', '')), CFG_DIR / 'ggml-base.bin', Path.home() / '.cache/whisper-cpp/ggml-base.bin',
                              Path.home() / '.cache/whisper-cpp/ggml-base.en.bin'] if str(p) not in ('', '.') and p.is_file()), None)
    if cli and model:
        out = audio.parent / 'whisper'
        subprocess.run([cli, '-m', str(model), '-f', str(wav), '-ml', '1', '-sow', '-oj', '-l', lang, '-of', str(out)], capture_output=True, check=True)
        seg = json.loads(Path(str(out) + '.json').read_text())['transcription']
        return [[x['text'].strip(), x['offsets']['from'] / 1000, x['offsets']['to'] / 1000] for x in seg if x['text'].strip()]
    try: from faster_whisper import WhisperModel
    except ImportError: die(f'word timings for an audio file need Whisper. Install it privately:  "{_venv}" -m pip install faster-whisper  (see SETUP.md).')
    m = WhisperModel('base', device='cpu', compute_type='int8')
    # decoded with ffmpeg: recent versions of its audio library break the decoder faster-whisper ships with
    import numpy as np
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(wav), '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    segs, _ = m.transcribe(np.frombuffer(raw, np.float32), word_timestamps=True, language=None if lang == 'auto' else lang)
    return [[w.word.strip(), w.start, w.end] for s in segs for w in s.words if w.word.strip()]

_n = lambda w: re.sub(r'[^\w]', '', w.lower())

def fix_against_script(W, script):
    """Captions follow the script: keeps each heard word's clock, takes the text from script.txt (tags already stripped).
    Where words differ the time span is shared evenly. Returns (words, how many words were changed)."""
    ref = script.split()
    if not ref or not W: return W, 0
    A, B = [_n(x) for x in ref], [_n(x['w']) for x in W]
    out, changed = [], 0
    for op, i, j, x, y in difflib.SequenceMatcher(None, A, B, autojunk=False).get_opcodes():
        if op == 'equal':
            out += [dict(W[x + q], w=ref[i + q]) for q in range(j - i)]
        elif op == 'insert':
            changed += y - x                                              # heard but not in the script: dropped
        elif j > i and y > x:
            s, e = W[x]['s'], W[y - 1]['e']; d = (e - s) / (j - i); changed += max(j - i, y - x)
            out += [{'w': ref[i + q], 's': round(s + q * d, 3), 'e': round(s + (q + 1) * d, 3)} for q in range(j - i)]
        elif j > i:                                                       # in the script but not heard: zero-length, keeps the caption complete
            s = out[-1]['e'] if out else W[0]['s']; changed += j - i
            out += [{'w': ref[i + q], 's': s, 'e': s} for q in range(j - i)]
    return out, changed

def write_words(proj, W):
    (proj / 'build' / 'words.json').write_text(json.dumps(W, ensure_ascii=False, indent=0))
    (proj / 'build' / 'word_index.txt').write_text('\n'.join(f"{i:4d} {x['s']:7.2f} {x['e']:7.2f}  {x['w']}" for i, x in enumerate(W)))

def estimate(proj, text, speed):
    """Free timings from the script, no audio: enough to draw a sketch or block scenes. Replaced by the real clock when the voice exists."""
    t, W, rate = 0.0, [], 1.0 / speed
    for w in strip_tags(text).split():
        d = (0.16 + min(0.5, len(re.sub(r'[^\w]', '', w)) * 0.045)) * rate
        W.append({'w': w, 's': round(t, 3), 'e': round(t + d, 3)})
        t += d + (0.42 if re.search(r'[.?!]$', w) else 0.2 if re.search(r'[,;:]$', w) else 0.06) * rate
    write_words(proj, W); (proj / 'build' / 'words.estimated').write_text('estimated from script.txt; no audio yet\n')
    print(f'estimated timings: {len(W)} words, about {W[-1]["e"]:.1f} s → build/words.json. Sketches only: re-cue scenes after the real voice.' if W else 'empty script')

def main():
    if len(sys.argv) < 2 or sys.argv[1].startswith('--'): print(__doc__); sys.exit(1)
    proj = Path(sys.argv[1]).resolve()
    cfg = load_cfg(proj)
    provider = arg('provider', cfg['provider'])
    if arg('voice'): cfg['voice_id'] = arg('voice')
    if arg('model') and arg('model') is not True: cfg['model'] = arg('model')
    speed, gap = float(arg('speed', 1.0 if provider == 'file' else cfg['speed'])), float(arg('gap', cfg['gap']))   # a recording keeps its own speed
    for d in ['vo_raw', 'audio', 'build']: (proj / d).mkdir(exist_ok=True)
    raw = proj / 'vo_raw' / 'raw.mp3'
    sf = Path(arg('script') or proj / 'script.txt')
    text = re.sub(r'\s+', ' ', sf.read_text()).strip() if sf.exists() else ''
    if arg('estimate'):
        if not text: die(f'no script at {sf}')
        return estimate(proj, text, speed)
    reuse = arg('reuse') and raw.exists() and (proj / 'vo_raw' / 'words_raw.json').exists()
    if provider != 'file' and not reuse:
        if not text: die(f'no script at {sf}')
        line = cost_line(len(text), cfg['model'], provider)
        if arg('cost') or not arg('yes'):
            print(line); print(terms_line())
            print('Nothing generated yet.' if not ES else 'Todavía no se generó nada.')
            print('No se generó nada. Con el OK de la persona: --yes' if ES else 'Nothing generated. With the user\'s OK: --yes')
            return
        print(line)
    if provider == 'file':
        src = Path(arg('audio') or die('--provider file needs --audio <the recording>'))
        if not src.exists(): die(f'no audio file at {src}')
        shutil.copy(src, raw); words = whisper_words(raw, cfg)
    elif reuse:
        words = json.loads((proj / 'vo_raw' / 'words_raw.json').read_text())
    else:
        words = eleven(text, cfg, raw) if provider == 'elevenlabs' else openai_tts(text, cfg, raw) if provider == 'openai' else die(f'unknown provider {provider}')
    words = [[TAG.sub('', w).strip(), s, e] for w, s, e in words if TAG.sub('', w).strip()]   # a tag heard by Whisper or left by an aligner never reaches captions
    if not words: die('no words found in the audio')
    (proj / 'vo_raw' / 'words_raw.json').write_text(json.dumps(words))
    D = dur(raw)
    # silence cuts: every pause longer than MIN shrinks to `gap`, then the whole take is sped up
    MIN = 0.45
    keep = [(max(0.0, words[0][1] - 0.06), None)]
    if not arg('no-cut'):
        log = subprocess.run(['ffmpeg', '-hide_banner', '-i', str(raw), '-af', f'silencedetect=n=-35dB:d={MIN}', '-f', 'null', '-'], capture_output=True, text=True).stderr
        ss = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', log)]; se = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', log)]
        t = keep[0][0]; keep = []
        for s, e in zip(ss, se):
            if e <= t or s < t or e - s <= MIN: continue
            mid = (s + e) / 2; keep.append((t, mid - gap / 2)); t = mid + gap / 2
        keep.append((t, min(D, words[-1][2] + 0.3)))
    else: keep = [(keep[0][0], min(D, words[-1][2] + 0.3))]
    def remap(x):
        acc = 0.0
        for a0, a1 in keep:
            if x <= a1: return (acc + max(0.0, x - a0)) / speed
            acc += a1 - a0
        return acc / speed
    flt = ''.join(f'[0:a]atrim={a0:.4f}:{a1:.4f},asetpts=PTS-STARTPTS[s{i}];' for i, (a0, a1) in enumerate(keep))
    flt += ''.join(f'[s{i}]' for i in range(len(keep))) + f'concat=n={len(keep)}:v=0:a=1,atempo={speed},loudnorm=I=-14:TP=-1.5:LRA=11,aresample=44100[o]'
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', str(raw), '-filter_complex', flt, '-map', '[o]', '-ac', '1', '-b:a', '192k', str(proj / 'audio' / 'vo.mp3')], check=True)
    clean = lambda w: w.replace('“', '').replace('”', '').replace('"', '').replace('’', "'")
    W = [{'w': clean(w), 's': round(remap(s), 3), 'e': round(remap(e), 3)} for w, s, e in words if clean(w)]
    note = ''
    if text and not arg('no-fix'):
        W, changed = fix_against_script(W, clean(strip_tags(text)))
        note = f'  {changed} words corrected against script.txt'
    write_words(proj, W)
    try: (proj / 'build' / 'words.estimated').unlink()
    except FileNotFoundError: pass
    vd = dur(proj / 'audio' / 'vo.mp3')
    print(f'voice: audio/vo.mp3  {vd:.2f} s  (raw take {D:.2f} s, {len(keep) - 1} pauses tightened, x{speed})  words: {len(W)}{note}  → build/words.json, build/word_index.txt')
    print(terms_line())

if __name__ == '__main__': main()
