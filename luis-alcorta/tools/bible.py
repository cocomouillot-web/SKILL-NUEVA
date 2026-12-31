#!/usr/bin/env python3
# Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
"""Channel bible: one per account. Keeps style, characters, colours and close, plus a log of past videos, and warns when a new reel repeats an old one.

  python3 tools/bible.py new <channel> [--format papel] [--lang es]
  python3 tools/bible.py list
  python3 tools/bible.py show <channel>
  python3 tools/bible.py set <channel> <field> "<value>"       fields: format, language, audience, tone, close, notes
  python3 tools/bible.py character <channel> "<name>" "<how it looks and behaves>"
  python3 tools/bible.py look <channel> --accent "#hex" --paper "#hex" --ink "#hex" [--caption-font Figtree] [--caption-color "#hex"] [--caption-emphasis "#hex"]
  python3 tools/bible.py invent <channel> "<format name>" --engine canvas2d|stage3d --why "..." --sketch path.jpg     saves an accepted invented format
  python3 tools/bible.py check <channel> --topic "..." --hook "..." --structure "question, object, reversal, payoff" [--first-image "..."]
  python3 tools/bible.py log <channel> --title "..." --topic "..." --hook "..." --structure "..." [--first-image "..."] [--format x] [--file out/x.mp4] [--trial "what was tested"]

check exits 3 and prints a warning when the topic, hook, first image or structure is too close to an earlier video.
Comparison is by words and word order, with no service and no AI: it catches near copies, not every shared idea, so read what it lists.
"""
import difflib, json, re, shutil, sys, time
from pathlib import Path

SKILL = Path(__file__).resolve().parent.parent
try: BRAND = json.loads((SKILL / 'brand.json').read_text())
except Exception: BRAND = {'slug': 'video-skill', 'lang': 'en'}
ROOT = Path.home() / '.config' / BRAND['slug'] / 'channels'
LIMITS = {'topic': 0.45, 'hook': 0.5, 'first_image': 0.5, 'structure': 0.75}
STOP = set("el la los las un una unos unas y o pero que de del a al en con por para sin sobre es son fue este esta esto eso lo le les se su sus tu te mi me como más muy ya no si ni the a an and or but of to in on at for with from by as is are was were it its this that these those you your my we our they their he she his her not so what why how".split())

def opt(k, d=None):
    return sys.argv[sys.argv.index('--' + k) + 1] if '--' + k in sys.argv and sys.argv.index('--' + k) + 1 < len(sys.argv) else d
def die(m): sys.exit('bible: ' + m)
def paths(ch):
    if not re.fullmatch(r'[\w .-]{1,60}', ch): die('use a simple channel name')
    d = ROOT / ch; return d, d / 'bible.json', d / 'log.jsonl'
def load(ch):
    d, b, l = paths(ch)
    if not b.exists(): die(f'no channel "{ch}". Create it: python3 tools/bible.py new "{ch}"')
    return json.loads(b.read_text())
def save(ch, c):
    d, b, l = paths(ch); d.mkdir(parents=True, exist_ok=True); b.write_text(json.dumps(c, indent=2, ensure_ascii=False))
def logs(ch):
    d, b, l = paths(ch)
    return [json.loads(x) for x in l.read_text().splitlines() if x.strip()] if l.exists() else []

def toks(s): return {w for w in re.findall(r'\w+', s.lower()) if w not in STOP and len(w) > 2}
def stem(w): return w[:5]
def sim_text(a, b):
    A, B = {stem(w) for w in toks(a)}, {stem(w) for w in toks(b)}
    jac = len(A & B) / len(A | B) if A | B else 0
    seq = difflib.SequenceMatcher(None, a.lower(), b.lower()).ratio()
    return max(jac, seq * 0.85)
def sim_struct(a, b):
    sp = lambda s: [x.strip().lower() for x in re.split(r'[,>/→\n]+', s) if x.strip()]
    A, B = sp(a), sp(b)
    return difflib.SequenceMatcher(None, A, B).ratio() if A and B else 0

def compare(ch, new):
    hits = []
    for v in logs(ch):
        for k in LIMITS:
            if not new.get(k) or not v.get(k): continue
            s = sim_struct(new[k], v[k]) if k == 'structure' else sim_text(new[k], v[k])
            if s >= LIMITS[k]: hits.append((k, round(s, 2), v.get('title', '?'), v[k]))
    return hits

def main():
    a = sys.argv[1:]
    if not a or a[0] in ('-h', '--help'): print(__doc__); return
    cmd = a[0]
    if cmd == 'list':
        for p in sorted(ROOT.glob('*/bible.json')): print(p.parent.name, f'· {len(logs(p.parent.name))} videos')
        return
    if len(a) < 2: die('say which channel')
    ch = a[1]
    if cmd == 'new':
        if paths(ch)[1].exists(): die(f'"{ch}" already exists')
        save(ch, {'channel': ch, 'created': time.strftime('%Y-%m-%d'), 'format': opt('format'), 'language': opt('lang', BRAND.get('lang')), 'audience': '', 'tone': '', 'close': '', 'characters': {}, 'look': {}, 'invented_formats': [], 'notes': ''})
        print(f'channel "{ch}" created at {paths(ch)[0]}')
    elif cmd == 'show':
        c = load(ch); L = logs(ch); print(json.dumps(c, indent=2, ensure_ascii=False)); print(f'\n{len(L)} past videos')
        for v in L[-15:]: print(f"  {v.get('date', '')}  {v.get('title', '')}  [{v.get('format', '')}]  hook: {v.get('hook', '')[:70]}")
    elif cmd == 'set':
        if len(a) < 4: die('set <channel> <field> "<value>"')
        if a[2] not in ('format', 'language', 'audience', 'tone', 'close', 'notes'): die('fields: format, language, audience, tone, close, notes')
        c = load(ch); c[a[2]] = a[3]; save(ch, c); print('saved', a[2])
    elif cmd == 'character':
        if len(a) < 4: die('character <channel> "<name>" "<description>"')
        c = load(ch); c['characters'][a[2]] = a[3]; save(ch, c); print('saved character', a[2])
    elif cmd == 'look':
        c = load(ch); th = c['look'].setdefault('theme', {}); cp = c['look'].setdefault('captions', {})
        for k in ('accent', 'paper', 'ink'):
            if opt(k): th[k] = opt(k)
        for k, t in (('caption-font', 'font'), ('caption-color', 'color'), ('caption-emphasis', 'emphasis')):
            if opt(k): cp[t] = opt(k)
        save(ch, c); print('saved look', json.dumps(c['look'], ensure_ascii=False))
    elif cmd == 'invent':
        if len(a) < 3: die('invent <channel> "<format name>" --engine ... --why ... --sketch ...')
        c = load(ch); sk = opt('sketch'); rec = {'name': a[2], 'engine': opt('engine'), 'why': opt('why', ''), 'date': time.strftime('%Y-%m-%d')}
        if sk:
            if not Path(sk).exists(): die(f'no sketch at {sk}')
            d = paths(ch)[0] / 'formats'; d.mkdir(parents=True, exist_ok=True)
            dst = d / (re.sub(r'\W+', '-', a[2].lower()).strip('-') + Path(sk).suffix); shutil.copy(sk, dst); rec['sketch'] = str(dst)
        c['invented_formats'].append(rec); save(ch, c); print('saved invented format', a[2])
    elif cmd in ('check', 'log'):
        load(ch)
        new = {'topic': opt('topic'), 'hook': opt('hook'), 'structure': opt('structure'), 'first_image': opt('first-image')}
        if not any(new.values()): die('give at least --topic, --hook or --structure')
        hits = compare(ch, new)
        if hits:
            print('REPETITION WARNING. Every video needs its own story. Too close to earlier videos:')
            for k, s, title, old in hits: print(f'  {k} {s:.2f}  «{title}»: {old[:90]}')
        else: print(f'no repetition found against {len(logs(ch))} past videos')
        if cmd == 'log':
            rec = dict(new, date=time.strftime('%Y-%m-%d'), title=opt('title', new.get('topic') or ''), format=opt('format', ''), file=opt('file', ''), trial=opt('trial', ''))
            with paths(ch)[2].open('a') as f: f.write(json.dumps(rec, ensure_ascii=False) + '\n')
            print('logged')
        elif hits: sys.exit(3)
    else: print(__doc__); sys.exit(1)

if __name__ == '__main__': main()
