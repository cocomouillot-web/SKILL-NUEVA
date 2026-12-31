#!/usr/bin/env python3
# Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
"""Natural sound effects for the mixer, generated once with the user's own ElevenLabs account.
No sound file ships with the skill. Until the user generates them, the mixer uses its synthesized sounds.

  python3 tools/sonidos.py            # state and cost line. Generates nothing. Needs no key.
  python3 tools/sonidos.py --yes      # generates the missing sounds into <config>/sonidos/ (spends the user's credits)
  python3 tools/sonidos.py --no       # remembers the user prefers the synthesized sounds, so the skill stops asking
  python3 tools/sonidos.py --natural  # back to natural sounds as the choice

If a generation is refused, this tool stops and says so. Sounds already saved are kept and never paid for twice.
"""
import json, os, sys, urllib.error, urllib.request
from pathlib import Path
from sandbox_check import need_network

SKILL = Path(__file__).resolve().parent.parent
try: BRAND = json.loads((SKILL / 'brand.json').read_text())
except Exception: BRAND = {'slug': 'video-skill', 'lang': 'en'}
ES = BRAND.get('lang') == 'es'
CFG = Path.home() / '.config' / BRAND['slug']
DIR = CFG / 'sonidos'
DATA = json.loads((SKILL / 'tools' / 'sonidos.json').read_text())
BASE = os.environ.get('ELEVENLABS_API_BASE', 'https://api.elevenlabs.io').rstrip('/')
RATE, PER_GEN = 40, 200   # ElevenLabs docs: 40 credits per second with a set duration. Its pricing page: 200 per generation.

def t(es, en): return es if ES else en

def key():
    if os.environ.get('ELEVENLABS_API_KEY'): return os.environ['ELEVENLABS_API_KEY'].strip()
    for f in (CFG / 'elevenlabs.key', CFG / 'elevenlabs.key.txt'):   # .txt: Windows Notepad adds it
        if f.exists():
            k = f.read_text(encoding='utf-8', errors='ignore').replace('\ufeff', '').strip()
            if k: return k
    return None

def choice(value=None):
    f = CFG / 'config.json'
    c = json.loads(f.read_text()) if f.exists() else {}
    if value:
        c['sounds'] = value; CFG.mkdir(parents=True, exist_ok=True); f.write_text(json.dumps(c, indent=2))
    return c.get('sounds', 'natural')

def missing(): return [n for n in DATA['takes'] if not (DIR / f'{n}.mp3').exists()]

def cost_line(names):
    secs = sum(DATA['takes'][n]['seconds'] for n in names)
    lo, hi = secs * RATE, len(names) * PER_GEN
    return t(f'{len(names)} sonidos, {secs} s en total. Costo aproximado en tu cuenta de ElevenLabs: entre {lo} y {hi} créditos (su documentación y su página de precios dan cifras distintas; mira tu saldo después). Se pagan una vez y sirven para todos tus reels.',
             f'{len(names)} sounds, {secs} s in total. Approximate cost on your ElevenLabs account: between {lo} and {hi} credits (its docs and its pricing page give different figures; check your balance afterwards). Paid once, used for all your reels.')

def generate(name, k):
    take = DATA['takes'][name]
    body = json.dumps({'text': take['prompt'], 'duration_seconds': take['seconds'], 'prompt_influence': 0.6}).encode()
    need_network('Making the sounds with ElevenLabs')
    req = urllib.request.Request(f'{BASE}/v1/sound-generation?output_format=mp3_44100_128', data=body, headers={'xi-api-key': k, 'Content-Type': 'application/json'})
    with urllib.request.urlopen(req, timeout=120) as r: audio = r.read()
    if len(audio) < 500: raise ValueError(t('la respuesta no trae audio', 'the response holds no audio'))
    tmp = DIR / f'{name}.part'; tmp.write_bytes(audio); tmp.replace(DIR / f'{name}.mp3')

def main():
    if '--no' in sys.argv:
        choice('synth'); print(t('Guardado: la mezcla usa los sonidos sintetizados. Para cambiar: --natural', 'Saved: the mix uses the synthesized sounds. To change: --natural')); return
    if '--natural' in sys.argv: choice('natural')
    names = missing()
    if not names:
        print(t(f'Sonidos naturales listos en {DIR}. La mezcla los usa.', f'Natural sounds ready in {DIR}. The mix uses them.')); return
    print(t(f'Faltan {len(names)} de {len(DATA["takes"])} sonidos naturales. Mientras falten, la mezcla usa los sintetizados.', f'{len(names)} of {len(DATA["takes"])} natural sounds are missing. Until they exist, the mix uses the synthesized ones.'))
    print(cost_line(names))
    if '--yes' not in sys.argv:
        print(t('No se generó nada. Con el OK de la persona: --yes. Para quedarse con los sintetizados: --no', 'Nothing generated. With the user\'s OK: --yes. To stay with the synthesized ones: --no')); return
    k = key()
    if not k: sys.exit(t(f'sonidos: falta la clave de ElevenLabs. La persona la pega, en una línea, en {CFG / "elevenlabs.key"} (nunca en el chat).', f'sonidos: no ElevenLabs key. The user pastes it, as one line, into {CFG / "elevenlabs.key"} (never into the chat).'))
    DIR.mkdir(parents=True, exist_ok=True)
    for i, n in enumerate(names, 1):
        try: generate(n, k)
        except urllib.error.HTTPError as e:
            sys.exit(t(f'sonidos: ElevenLabs rechazó "{n}" (HTTP {e.code}). Se detuvo aquí. Guardados: {i - 1} de {len(names)}; los demás no se cobraron. La mezcla seguirá con sintetizados donde falte.', f'sonidos: ElevenLabs refused "{n}" (HTTP {e.code}). Stopped here. Saved: {i - 1} of {len(names)}; the rest were not charged. The mix keeps using synthesized sounds where one is missing.'))
        except Exception as e:
            sys.exit(t(f'sonidos: falló "{n}" ({type(e).__name__}). Se detuvo aquí. Guardados: {i - 1} de {len(names)}.', f'sonidos: "{n}" failed ({type(e).__name__}). Stopped here. Saved: {i - 1} of {len(names)}.'))
        print(f'  {i}/{len(names)} {n}', flush=True)
    choice('natural')
    print(t(f'Listo: {DIR}. Escúchalos en un reel. Si alguno no gusta, borra ese archivo y vuelve a generar solo ese.', f'Done: {DIR}. Hear them in a reel. If one is off, delete that file and generate only that one again.'))

if __name__ == '__main__': main()
