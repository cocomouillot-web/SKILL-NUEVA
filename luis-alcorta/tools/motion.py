#!/usr/bin/env python3
# Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
"""Motion check: measures a rendered video and lists the flat stretches.

  python3 tools/motion.py <project> [video.mp4]      (default: the newest of build/draft.mp4 and build/video.mp4)

Measures, at 10 fps on a small grayscale copy:
  motion  = average picture change per 0.1 s
  big/s   = strong changes per second (cuts, slams, whips, big reveals)
  flat    = share of 1.5 s windows with little change

The number to compare with lives in the format's guide, on its "targets:" line (guides/formatos/<format>.md):
  mode=bar       rests on measured finished reels: below it is a fail (exit 3).
  mode=guidance  a starting number, not measured: printed for reading, never a fail. A calm line stays calm on purpose.
A project with no format (an invented one) gets its numbers and no comparison, unless reel.json has "targets".
"""
import json, re, subprocess, sys
from pathlib import Path
import numpy as np

SKILL = Path(__file__).resolve().parent.parent

def targets(rj):
    if rj.get('targets'): return dict(rj['targets'])
    f = SKILL / 'guides' / 'formatos' / f"{rj.get('format')}.md"
    if not f.exists(): return None
    m = re.search(r'^targets:\s*(.+)$', f.read_text(), re.M)
    if not m: return None
    return {k: (v if k == 'mode' else float(v)) for k, v in re.findall(r'(\w+)=([\w.]+)', m.group(1))}

def main():
    if len(sys.argv) < 2: print(__doc__); sys.exit(1)
    P = Path(sys.argv[1]).resolve()
    rj = json.loads((P / 'reel.json').read_text()) if (P / 'reel.json').exists() else {}
    cands = [f for f in [P / 'build' / 'video.mp4', P / 'build' / 'draft.mp4'] if f.exists()]
    vid = Path(sys.argv[2]) if len(sys.argv) > 2 else (max(cands, key=lambda f: f.stat().st_mtime) if cands else None)
    if not vid or not vid.exists(): sys.exit('motion: render a draft first (reel video <project>)')
    # small grayscale copy with the video's own shape (vertical 108x192, horizontal 192x108, square 144x144)
    probe = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', str(vid)], capture_output=True, text=True).stdout.strip().split(',')
    vw, vh = (int(probe[0]), int(probe[1])) if len(probe) == 2 and all(x.isdigit() for x in probe) else (1080, 1920)
    sw, sh = (108, 192) if vh > vw else (192, 108) if vw > vh else (144, 144)
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(vid), '-vf', f'fps=10,scale={sw}:{sh},format=gray', '-f', 'rawvideo', '-'], capture_output=True).stdout
    v = np.frombuffer(raw, np.uint8).reshape(-1, sh, sw).astype(np.float32)
    mask = np.ones((sh, sw), bool)
    if rj.get('presenter'): mask[int(sh * 0.68):, int(sw * 0.65):] = False   # an optional presenter's idle motion (bottom-right bust) doesn't count
    d = np.abs(np.diff(v, axis=0))[:, mask].mean(axis=1)
    if len(d) < 15: sys.exit('motion: video too short')
    motion, big = float(d.mean()), float((d > 12).sum() / (len(d) / 10))
    T = targets(rj)
    lvl = T.get('flat_level', 2.0) if T else 2.0
    win = 15; roll = np.convolve(d, np.ones(win) / win, 'valid'); low = roll < lvl; flat = float(low.mean())
    bar = bool(T) and T.get('mode') == 'bar'
    print(f'motion check (format {rj.get("format") or "none"}, {vid.name}, {len(d) / 10:.1f} s)')
    def row(name, val, key, higher=True, pct=False):
        s = f'{val * 100:4.0f}%' if pct else f'{val:5.2f}'
        if not T or key not in T: print(f'  {name:7s}{s}'); return True
        tv = T[key]; ok = val >= tv if higher else val <= tv
        ts = f'{tv * 100:.0f}%' if pct else f'{tv}'
        mark = '✓' if ok else ('✗' if bar else 'below the starting number')
        print(f'  {name:7s}{s}   {"≥" if higher else "≤"} {ts}   {mark}')
        return ok
    a = [row('motion', motion, 'motion'), row('big/s', big, 'big'), row('flat', flat, 'flat_max', False, True)]
    words = json.loads((P / 'build' / 'words.json').read_text()) if (P / 'build' / 'words.json').exists() else []
    spans, i = [], 0
    while i < len(low):
        if low[i]:
            j = i
            while j < len(low) and low[j]: j += 1
            x, y = i / 10, (j + win) / 10
            if spans and x <= spans[-1][1]: spans[-1] = (spans[-1][0], y)
            else: spans.append((x, y))
            i = j
        else: i += 1
    if spans:
        print('  flat stretches (add an event or a camera move, unless the line should be calm):')
        for x, y in spans[:12]:
            said = ' '.join(w['w'] for w in words if x <= w['s'] < y)
            print(f'    {x:5.1f}-{y:5.1f}s  "{said[:70]}"')
    else: print('  no flat stretches')
    if bar:
        print('PASS' if all(a) else 'BELOW THE BAR measured for this format: see its guide')
        sys.exit(0 if all(a) else 3)
    print('GUIDANCE: this format has no measured bar. Look at the frames and decide.' if T else 'NO BAR: this project has no format number. Look at the frames and decide.')

if __name__ == '__main__': main()
