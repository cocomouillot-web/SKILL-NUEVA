# Format: Texto cinético (kinetic typography)

targets: mode=guidance motion=1.5 big=0.2 flat_level=0.6 flat_max=0.4 lines_s=8 helpers_s=0.5

Guidance only: these numbers come from one test reel (motion and flat measured on it, see the test notes).

**When to use.** Strong, quotable scripts where the words themselves are the point: a surprising fact, a rule, a reframe ("you don't forget, you never paid attention"), a punchline, motivation, a short list. Works with no pictures at all, so it is the fastest format to make and very readable with the sound off. Not for scripts that need to show a place, an object or a process.

**Look.** Only words, as big as they fit, moving exactly when they are spoken. Three strong colours that flip from page to page: ink black, bone white and acid yellow. Words in condensed Anton capitals, the small linking words ("de", "o que ele") in Playfair italic lower case. Key words sit on a solid block of the third colour. Four motions: a justified poster that stacks line by line (lines slide in from alternate sides and knock the stack), one huge word at a time that slams in and knocks the last one out (the whole page flips colour on the key word), words that fall and pile up like bricks, and a tunnel where every word arrives from the camera and the older ones recede into the distance. A tiny page number in mono, a fine moving grain, three diagonal colour slabs between pages. Distinct from `numeros` (no single counter, no dark data screen) and from any format with drawings: here there is nothing but type.

**Engine and kit.** canvas2d + `kits/formatos/texto-cinetico/kinetic_kit.js` (`window.KT`). Read the header of `scenes/kinetic_kit.js`. One call builds a whole scene from a word range: `SC.name = KT.scene(i0, i1, {mode: 'stack'|'slam'|'pile'|'tunnel', pal: 'ink'|'bone'|'acid', key: [word indexes], n: '01 / 05'})`. `KT.auto()` builds one scene per sentence with modes and colours cycling (`TIMELINE = () => KT.auto()`, the template). Transitions: `KT.cutAt(cut, {pal})` at load time. `KT.top(K, t)` is already wired into every scene; there are no separate captions, so `reel.json` has `"captions": false`. Pieces for hand-made scenes: `KT.word`, `KT.fit`, `KT.screen`, `KT.bg`. Full example in `kits/formatos/texto-cinetico/ejemplo/`.

**Rules.**
- One scene per sentence (split very long sentences with `clauses()`); 5-12 words per scene reads best.
- Change mode AND colour at every cut; never two `slam` scenes in a row. Open with `stack` or `slam`, end with `stack` (the last page is a complete poster that stays readable).
- Choose 1-2 key words per sentence yourself (`key: [...]` or `KT.capEm`): the word that carries the meaning or the number. Too many blocks kill the effect.
- Keep the script tight: short words, no filler. The type fills the width, so a 14-letter word gets small; prefer short strong words for the key.
- Numbers as digits ("3 segundos" reads bigger than "três segundos").
- To brand it, swap the three colours once: `KT.colors({black, bone, acid})` (keep one dark, one light, one loud).
- Nothing borrowed: no logos, slogans, film or song lines, brand names as decoration.

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
