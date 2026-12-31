#!/usr/bin/env python3
# Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
"""Background music for a reel, composed on this computer: no internet, no key, no cost.

  python3 tools/musica.py --list                                   the moods
  python3 tools/musica.py <project> --mood calma [--seed 3]        writes audio/musica.wav, as long as the reel, and turns it on in reel.json
  python3 tools/musica.py <project> --off                          turns the music off
  python3 tools/musica.py --demo <folder>                          a 12 s sample of every mood, to listen and choose
Then run the mix again: node tools/reel.mjs mix <project>

Everything is synthesized from code (sine waves, noise, chords): it contains no recordings or songs by anyone.
Another --seed gives another tune in the same mood.
"""
import json, subprocess, sys
from pathlib import Path

SKILL = Path(__file__).resolve().parent.parent
_venv = next((v for v in (SKILL / '.venv' / 'bin' / 'python3', SKILL / '.venv' / 'Scripts' / 'python.exe') if v.exists()), None)
if __name__ == '__main__' and _venv and Path(sys.prefix).resolve() != (SKILL / '.venv').resolve():
    sys.exit(subprocess.run([str(_venv)] + sys.argv).returncode)   # the skill's private Python holds numpy
try: import numpy as np
except ImportError: sys.exit('musica: numpy is missing. Run "npm run python" inside the skill folder and try again.')

SR = 48000
BLOCK = 96.0  # longer videos repeat this block with a crossfade

# mood: bpm, chord progressions (semitones over the root, one chord per bar), root note, layers
MOODS = {
    'calma':    dict(desc='suave y cálida: explicaciones, historias personales, bienestar', bpm=78, root=53, prog=[[(0,4,7,11),(4,7,11,14),(9,12,16,19),(5,9,12,16)], [(0,4,7,11),(9,12,16,19),(5,9,12,16),(7,11,14,17)]], pad=.05, keys='slow', drums=None),
    'lofi':     dict(desc='relajada con batería suave: curiosidades, estudio, día a día', bpm=82, root=50, prog=[[(0,3,7,10),(5,8,12,15),(10,14,17,21),(3,7,10,14)], [(0,3,7,10),(8,12,15,19),(3,7,10,14),(10,14,17,20)]], pad=.03, keys='chop', drums='lofi'),
    'impulso':  dict(desc='rítmica y optimista: tecnología, negocios, listas', bpm=112, root=48, prog=[[(0,4,7,12),(7,11,14,19),(9,12,16,21),(5,9,12,17)], [(9,12,16,21),(5,9,12,17),(0,4,7,12),(7,11,14,19)]], pad=.035, keys='arp', drums='pop'),
    'alegre':   dict(desc='juguetona, de cuerdas pulsadas: animales, humor, niños', bpm=120, root=55, prog=[[(0,4,7,12),(5,9,12,17),(0,4,7,12),(7,11,14,19)], [(0,4,7,12),(9,12,16,21),(5,9,12,17),(7,11,14,19)]], pad=0, keys='pizz', drums='clap'),
    'misterio': dict(desc='oscura y lenta: misterios, crímenes, espacio, historia', bpm=66, root=45, prog=[[(0,3,7,12),(8,12,15,20),(5,8,12,17),(7,10,14,19)], [(0,3,7,12),(1,5,8,13),(0,3,7,12),(7,11,14,19)]], pad=.07, keys='bell', drums='heart'),
    'tension':  dict(desc='pulso constante que crece: cuentas regresivas, datos fuertes', bpm=100, root=43, prog=[[(0,3,7,12),(0,3,8,12),(0,5,8,12),(0,3,7,12)], [(0,3,7,12),(8,12,15,20),(3,7,10,15),(10,14,17,22)]], pad=.045, keys='pulse', drums='tick'),
    'epica':    dict(desc='grande, con tambores: hazañas, deporte, historia', bpm=90, root=50, prog=[[(0,3,7,12),(8,12,15,20),(3,7,10,15),(10,14,17,22)], [(0,3,7,12),(3,7,10,15),(8,12,15,20),(10,14,17,22)]], pad=.07, keys='strings', drums='toms'),
    '8bits':    dict(desc='de videojuego clásico: retro, juegos, pixel art', bpm=132, root=60, prog=[[(0,4,7,12),(9,12,16,21),(5,9,12,17),(7,11,14,19)], [(0,4,7,12),(7,11,14,19),(9,12,16,21),(5,9,12,17)]], pad=0, keys='chip', drums='chip'),
}

hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def tt(d): return np.arange(max(1, int(SR * d))) / SR
def env(t, a, k): return np.minimum(1, t / a) * np.exp(-t * k)
def soft(x, n):  # gentle low-pass
    return np.convolve(x, np.hanning(n + 2)[1:-1] / np.hanning(n + 2)[1:-1].sum(), 'same')

def pad_v(m, d):
    t = tt(d); fr = hz(m); s = sum(np.sin(2*np.pi*fr*(1+k)*t + p) for k, p in ((-.003, 0), (0, 1), (.0035, 2))) / 3 + .22*np.sin(4*np.pi*fr*t)
    return s * np.minimum(1, t / .7) * np.minimum(1, (d - t) / .7)
def keys_v(m, d):
    t = tt(d); fr = hz(m); return (np.sin(2*np.pi*fr*t) + .35*np.sin(4*np.pi*fr*t)*np.exp(-3*t) + .1*np.sin(6*np.pi*fr*t)*np.exp(-6*t)) * env(t, .008, 1.7)
def pluck_v(m, d):
    t = tt(d); fr = hz(m); return (np.sin(2*np.pi*fr*t) + .3*np.sin(6*np.pi*fr*t)*np.exp(-12*t)) * env(t, .003, 8)
def pizz_v(m, d):
    t = tt(d); fr = hz(m); return sum(np.sin(2*np.pi*fr*k*t) * np.exp(-t*(9 + 5*k)) / k for k in (1, 2, 3, 4)) * np.minimum(1, t / .003)
def bell_v(m, d):
    t = tt(d); fr = hz(m); return (np.sin(2*np.pi*fr*t + 1.4*np.exp(-2.5*t)*np.sin(2*np.pi*fr*2.76*t))) * env(t, .004, 1.5)
def str_v(m, d):
    t = tt(d); fr = hz(m); v = 1 + .004*np.sin(2*np.pi*5*t); ph = 2*np.pi*fr*np.cumsum(v)/SR
    return sum(np.sin(k*ph) / k**1.6 for k in range(1, 7)) * np.minimum(1, t / .09) * np.minimum(1, (d - t) / .12)
def chip_v(m, d):
    t = tt(d); fr = hz(m); return soft(np.where((t*fr) % 1 < .25, 1., -1.), 5) * env(t, .002, 5) * .6
def bass_v(m, d):
    t = tt(d); fr = hz(m); return np.tanh(1.6*(np.sin(2*np.pi*fr*t) + .3*np.sin(4*np.pi*fr*t))) * np.minimum(1, t / .01) * np.minimum(1, (d - t) / .05) * np.exp(-1.2*t)

def kick(k=9., low=52): t = tt(.4); return np.sin(2*np.pi*np.cumsum(low + 90*np.exp(-t*30))/SR) * np.exp(-t*k)
def tom(fr): t = tt(.7); return np.sin(2*np.pi*np.cumsum(fr*(1 + .5*np.exp(-t*18)))/SR) * np.exp(-t*5)
def noise(rng, d, k, bright=True):
    t = tt(d); x = rng.uniform(-1, 1, len(t)); x = np.diff(np.concatenate([[0], x])) if bright else soft(x, 12); return x * np.exp(-t*k)
def snare(rng): t = tt(.2); return .7*noise(rng, .2, 22, False)*2.2 + .35*np.sin(2*np.pi*185*t)*np.exp(-t*24)

def compose(mood, D, seed=1):
    c = MOODS[mood]; rng = np.random.default_rng(1000 + seed)
    prog = c['prog'][seed % 2]; root = c['root'] + (0, 2, -2, 3, -3)[seed % 5]
    beat = 60 / c['bpm']; bar = 4*beat; N = int(SR*(D + 3)); dry = np.zeros((N, 2)); wet = np.zeros((N, 2))
    def add(x, t, pan=0., g=1., rev=.25):
        i = int(t*SR); n = min(len(x), N - i)
        if n <= 0: return
        st = np.stack([x[:n]*(1 - pan), x[:n]*(1 + pan)], 1)*g; dry[i:i+n] += st; wet[i:i+n] += st*rev
    pat = rng.permutation([0, 1, 2, 3]); K = c['keys']
    n_bars = int(np.ceil(D / bar))
    for b in range(n_bars):
        t = b*bar; ch = [root + s for s in prog[b % 4]]; lv = 1. if b else .75  # softer first bar: leaves room for the hook
        full = b % 8 >= 4  # second half of every 8 bars adds a layer
        if c['pad']:
            for m in ch: add(pad_v(m, bar + .7), t, 0, c['pad'], .5)
        if K == 'slow':
            for j in range(6): add(keys_v(ch[(pat[j % 4] + j//4) % 4] + 12, 2.6), t + j*beat*2/3, (-.35, .35)[j % 2], .12*lv*(1 if j % 3 == 0 else .7), .5)
            add(keys_v(ch[0] - 12, bar), t, 0, .12)
        elif K == 'chop':
            for j in (0, 2.5): [add(keys_v(m + 12, 1.3), t + j*beat + i*.012, (-.3, .3)[i % 2], .06*lv, .35) for i, m in enumerate(ch)]
            if full: add(keys_v(ch[pat[b % 4]] + 24, 1.6), t + 1.5*beat, .3, .07, .6)
            for j in (0, 1.5, 2.5): add(bass_v(ch[0] - 12, beat), t + j*beat, 0, .17, 0)
        elif K == 'arp':
            for j in range(8): add(pluck_v(ch[(pat[j % 4] + j) % 4] + 12 + (12 if full and j % 4 == 3 else 0), .5), t + j*beat/2, (-.35, .35)[j % 2], .1*lv, .35)
            for j in range(4): add(bass_v(ch[0] - 12, beat*.8), t + j*beat, 0, .15, 0)
        elif K == 'pizz':
            for j in range(8):
                if j % 2 == 0: add(pizz_v(ch[0] - (0 if j % 4 == 0 else 5), .5), t + j*beat/2, -.15, .2*lv, .2)
                else: [add(pizz_v(m + 12, .35), t + j*beat/2, .2, .065*lv, .25) for m in ch[1:4]]
            for j, s in enumerate(pat[:3 if full else 2]): add(bell_v(ch[s] + 24, .8), t + (j*1.5 + .0)*beat, .3, .05, .5)
        elif K == 'bell':
            for j in range(3 if full else 2): add(bell_v(ch[pat[j]] + 24, 4), t + (j*1.5 + .5)*beat, (-.4, .4)[j % 2], .07*lv, .9)
            add(str_v(ch[0] - 12, bar + .1), t, 0, .07, .4)
        elif K == 'pulse':
            for j in range(16): add(bass_v(ch[0] + (12 if j % 8 == 6 else 0), beat*.22), t + j*beat/4, 0, (.13 if j % 4 == 0 else .085)*lv, .1)
            if full: [add(str_v(m + 12, bar), t, (-.3, .3)[i % 2], .03, .5) for i, m in enumerate(ch[1:3])]
        elif K == 'strings':
            for j in range(8): add(str_v(ch[(0, 2, 1, 2)[j % 4]], beat*.42), t + j*beat/2, -.25, .075*lv, .35)
            if full: add(str_v(ch[pat[b % 4]] + 12, bar), t, .25, .075, .6)
            add(str_v(ch[0] - 12, bar), t, 0, .1, .3)
        elif K == 'chip':
            for j in range(8): add(chip_v(ch[(pat[j % 4] + j) % 4] + (12 if full else 0), .22), t + j*beat/2, (-.2, .2)[j % 2], .1*lv, .1)
            for j in range(8): add(bass_v(ch[0] - 24 + 12*(j % 2), beat*.42), t + j*beat/2, 0, .13, 0)
        dr = c['drums'] if b or c['drums'] == 'heart' else None
        if dr == 'lofi':
            for j in (0, 2.5): add(soft(kick(), 40), t + j*beat, 0, .3, .05)
            for j in (1, 3): add(soft(snare(rng), 14), t + j*beat, 0, .16, .15)
            for j in range(8): add(noise(rng, .05, 90), t + (j/2 + (.07 if j % 2 else 0))*beat, .2, .05, .05)
        elif dr == 'pop':
            for j in range(4): add(kick(), t + j*beat, 0, .3, .03); add(noise(rng, .06, 75), t + (j + .5)*beat, .2, .1, .05)
            if full: [add(snare(rng), t + j*beat, 0, .13, .2) for j in (1, 3)]
        elif dr == 'clap':
            for j in (0, 2): add(kick(12), t + j*beat, 0, .2, .03)
            for j in (1, 3): add(noise(rng, .09, 45, False), t + j*beat, .1, .22, .25)
        elif dr == 'heart':
            for j in (0, .45): add(soft(kick(8, 40), 60), t + j*beat, 0, .28*(1 if j == 0 else .7), .3)
        elif dr == 'tick':
            for j in range(4): add(noise(rng, .03, 160), t + j*beat, (-.3, .3)[j % 2], .13, .3)
            if full: add(kick(6, 42), t, 0, .3, .2)
        elif dr == 'toms':
            for j, fr in ((0, 62), (.75, 62), (1.5, 78), (2, 62), (3, 92), (3.5, 78)): add(tom(fr), t + j*beat, (-.2, .2)[int(j*2) % 2], .26 if full or j in (0, 2) else .14, .5)
        elif dr == 'chip':
            for j in range(4): add(kick(16), t + j*beat, 0, .22, 0); add(noise(rng, .04, 100), t + (j + .5)*beat, 0, .09, 0)
    # room: the wet bus through a decaying noise tail
    L = int(SR*1.6); ir = rng.normal(0, 1, (L, 2))*np.exp(-np.arange(L)/SR*4)[:, None]
    ir = np.stack([soft(ir[:, k], 24) for k in (0, 1)], 1); ir /= np.sqrt((ir**2).sum(0))
    n = 1 << int(np.ceil(np.log2(N + L)))
    room = np.fft.irfft(np.fft.rfft(wet, n, axis=0)*np.fft.rfft(ir, n, axis=0), n, axis=0)[:N]
    x = np.tanh((dry + .5*room)*1.1)
    return x

def track(mood, D, seed=1):
    if D <= BLOCK + 10: x = compose(mood, D, seed)[:int(SR*D)]
    else:
        bar = 240 / MOODS[mood]['bpm']; loop = int(SR*bar*8*max(1, round(BLOCK / (bar*8)))); xf = int(SR*1.0)
        a = compose(mood, loop/SR + 1.0, seed)[:loop + xf]; w = np.linspace(0, 1, xf)[:, None]; x = np.zeros((int(SR*D) + loop + xf, 2), np.float32); i = 0
        while i < SR*D:
            y = a.copy()
            if i: y[:xf] *= w
            y[-xf:] *= 1 - w; x[i:i + len(y)] += y; i += loop
        x = x[:int(SR*D)]
    f = min(int(SR*1.2), len(x)//4); x[-f:] *= np.linspace(1, 0, f)[:, None]; g = int(SR*.02); x[:g] *= np.linspace(0, 1, g)[:, None]
    for _ in range(3): x = np.tanh(x * (.2 / (np.sqrt((x**2).mean()) + 1e-9)))  # same loudness for every mood, no sharp peaks
    return x * min(1, .95 / (np.abs(x).max() + 1e-9))

def save(x, out):
    out.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', str(out)], input=x.astype(np.float32).tobytes(), check=True)

def dur(f):
    if not f.exists(): return 0.
    r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(f)], capture_output=True, text=True).stdout.strip()
    return float(r) if r else 0.

def opt(k, d=None): return sys.argv[sys.argv.index('--' + k) + 1] if '--' + k in sys.argv and sys.argv.index('--' + k) + 1 < len(sys.argv) else d

def main():
    for s in (sys.stdout, sys.stderr):
        try: s.reconfigure(encoding='utf-8')  # Windows consoles
        except Exception: pass
    if '--list' in sys.argv: [print(f'{k:9} {v["desc"]}') for k, v in MOODS.items()]; return
    try: seed = int(opt('seed', 1))
    except ValueError: sys.exit('musica: --seed has to be a whole number')
    if '--demo' in sys.argv:
        d = Path(opt('demo', 'musica-demo'))
        for m in MOODS: save(track(m, 12, seed), d / f'{m}.mp3'); print(d / f'{m}.mp3')
        return
    if len(sys.argv) < 2 or sys.argv[1].startswith('--'): print(__doc__); sys.exit(1)
    P = Path(sys.argv[1]).resolve(); rf = P / 'reel.json'
    if not rf.exists(): sys.exit(f'musica: {rf} not found')
    rj = json.loads(rf.read_text(encoding='utf-8'))
    if '--off' in sys.argv:
        rj.pop('music', None); rf.write_text(json.dumps(rj, ensure_ascii=False, indent=2) + '\n', encoding='utf-8'); print('music: off'); return
    mood = opt('mood')
    if mood not in MOODS: sys.exit('musica: choose --mood ' + ' | '.join(MOODS))
    D = max(dur(P / 'audio' / 'vo.mp3') + .6, dur(P / 'build' / 'video.mp4'))
    if D < 1: sys.exit('musica: no audio/vo.mp3 yet (make the voice first)')
    save(track(mood, D, seed), P / 'audio' / 'musica.wav')
    rj['music'] = 'audio/musica.wav'; rf.write_text(json.dumps(rj, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(f'music: audio/musica.wav  {D:.1f} s  {mood}, seed {seed}. Now run the mix again.')

if __name__ == '__main__': main()
