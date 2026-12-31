#!/usr/bin/env python3
# Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
"""Craft check: how much ORIGINAL work is in this reel, and is it leaning on stock pieces?

  python3 tools/craft.py <project>

Measures the project's own files (scenes/*.js, timeline.js, plan.js, kit_*.js, lib/*.js). Ignored: untouched template and engine copies, the
format's shipped kit files, and throwaway previews named scenes/preview*.js or scenes/props*.js.
  lines/s    non-empty, non-comment lines of code per second of video
  helpers/s  custom drawing or motion functions you wrote per second
  stock      calls to showcase props: fine once if the script is literally about them, generic if they carry the reel

The number to compare with lives in the format's guide, on its "targets:" line (lines_s, helpers_s):
  mode=bar       rests on measured finished reels: below it is a fail (exit 3).
  mode=guidance  a starting number, not measured: printed for reading, never a fail.
A stock prop reused more than once is flagged in every mode.
"""
import json, re, sys
from pathlib import Path

SKILL = Path(__file__).resolve().parent.parent
STOCK = ['commentSheet', 'makeTracker', 'makeHandset', 'makeCharges', 'makeGrid', 'makeHand']
SCENERY = {'commentSheet', 'makeHand', 'makeCharges'}   # backdrops: reusing them across beats is normal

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
    style = rj.get('style', 'canvas2d')
    words = json.loads((P / 'build' / 'words.json').read_text()) if (P / 'build' / 'words.json').exists() else []
    dur = (words[-1]['e'] + 0.6) if words else None
    if not dur: sys.exit('craft: no build/words.json (tts.py --estimate or the voice first)')
    files = sorted({f for pat in ['scenes/*.js', 'timeline.js', 'plan.js', 'kit_*.js', 'lib/*.js', 'scenes/**/*.js'] for f in P.glob(pat)})
    tpl = SKILL / 'engines' / style / 'template'
    kit_dir = SKILL / 'kits' / 'formatos' / str(rj.get('format'))
    def stock_copy(f):
        txt = f.read_text(errors='ignore')
        if kit_dir.exists() and any(k.is_file() and k.read_text(errors='ignore') == txt for k in kit_dir.rglob(f.name)): return True
        t = tpl / f.relative_to(P)
        if t.exists() and t.read_text(errors='ignore') == txt: return True
        return any(e.read_text(errors='ignore')[:4000] == txt[:4000] for e in (SKILL / 'engines' / style).rglob(f.name) if e.is_file())
    def preview(f):
        return f.name.startswith('kit_preview') or f.name == 'showcase.js' or (f.parent.name == 'scenes' and f.name.startswith(('preview', 'props')))
    skipped = [f for f in files if stock_copy(f) or preview(f)]
    files = [f for f in files if f not in skipped]
    src = '\n'.join(f.read_text(errors='ignore') for f in files)
    code = [l for l in src.splitlines() if l.strip() and not l.strip().startswith(('//', '*', '/*'))]
    helpers = len(re.findall(r'\bfunction\s+[A-Za-z_]\w*\s*\(|\b(?:const|let)\s+[A-Za-z_]\w*\s*=\s*(?:\([^)]*\)|[A-Za-z_]\w*)\s*=>', src))
    own = {a or b for a, b in re.findall(r'\bfunction\s+([A-Za-z_]\w*)|\b(?:const|let)\s+([A-Za-z_]\w*)\s*=', src)}
    stock = {s: len(re.findall(r'(?<![.\w])' + s + r'\s*\(', src)) for s in STOCK if s not in own}
    stock = {k: v for k, v in stock.items() if v}
    lps, hps = len(code) / dur, helpers / dur
    T = targets(rj); bar = bool(T) and T.get('mode') == 'bar'
    print(f'craft check (format {rj.get("format") or "none"}, {dur:.1f} s, {len(files)} files of your own' + (f', {len(skipped)} template, kit or preview files ignored' if skipped else '') + ')')
    ok = True
    for name, val, key in [('lines/s', lps, 'lines_s'), ('helpers/s', hps, 'helpers_s')]:
        if T and key in T:
            good = val >= T[key]; ok = ok and good
            print(f'  {name:10s}{val:6.1f}   ≥ {T[key]:g}   {"✓" if good else ("✗ build custom props for THIS script" if bar else "below the starting number")}')
        else: print(f'  {name:10s}{val:6.1f}')
    heavy = {k: v for k, v in stock.items() if v >= 2 and k not in SCENERY}
    print('  stock props: ' + (', '.join(f'{k}×{v}' for k, v in stock.items()) + ('   ✗ reused: generic' if heavy else '   (ok if the script is literally about them)') if stock else 'none'))
    if bar:
        good = ok and not heavy
        print('PASS' if good else 'BELOW THE BAR measured for this format: see guides/patterns.md')
        sys.exit(0 if good else 3)
    print('GUIDANCE: this format has no measured bar. Original work is still the point.' if T else 'NO BAR: this project has no format number.')
    if heavy: sys.exit(3)

if __name__ == '__main__': main()
