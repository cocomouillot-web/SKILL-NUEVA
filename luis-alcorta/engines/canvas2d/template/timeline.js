/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ───────────────────────── timeline: scene files, cut points, captions, sparse SFX ─────────────────────────
// Loaded AFTER build/words.json (WORDS, SENTENCES are ready) and BEFORE the scene files, so the cut times below are visible to
// every scene. Everything is cued on words: wordAt('comment'), sentenceAfter(t), wi(index). Never hard-code seconds.
// Look at build/word_index.txt for "index start end word" to pick your cue words.
// The starter scenes are a PATTERN SKELETON (guides/engines/canvas2d.md §0): a stage that BUILDS UP on the stressed words, live
// elements that never freeze, wipes. Their hook/middle props are plain placeholders: replace each
// "THIS REEL'S METAPHOR" block with objects invented for your script (guides/patterns.md); motion primitives: kits/mechanics.js.

SCENE_FILES = ['scenes/hook.js', 'scenes/middle.js'];

// cut 1: the first sentence that starts after ~18% of the voice (the hook is the first 1-2 sentences)
const CUT_MIDDLE = sentenceAfter(Math.max(1.6, frac(0.18))) - 0.1;
// the reel ends when the voice pays off. No sign-off, no request for comments, unless the user or the channel bible asks for one.
const CUT_END = DUR_END();

// Stressed words of ANY script: up to n word indices in [t0, t1) (strongest content words: numbers, then the longest non-stop words),
// at least `gap` s apart, in time order. Starter scenes cue their build-up events on these, with fractions of the beat as fallbacks.
function tplBeats(t0, t1, n, gap = 0.4) {
  const c = [];
  for (let i = 0; i < WORDS.length; i++) {
    const w = WORDS[i]; if (w.s < t0 || w.s >= t1 || isStopWord(w.w)) continue;
    const k = norm(w.w).replace(/'/g, ''); if (k.length < 3 && !/\d/.test(k)) continue;
    c.push({ i, t: w.s, sc: (/\d/.test(k) ? 100 : 0) + k.length + (/[,.;:?!]$/.test(w.w) ? 1.5 : 0) });
  }
  c.sort((a, b) => b.sc - a.sc || a.t - b.t);
  const out = [];
  for (const q of c) { if (out.length >= n) break; if (out.every(o => Math.abs(o.t - q.t) >= gap)) out.push(q); }
  return out.sort((a, b) => a.t - b.t);
}
// a UI word with a language-neutral fallback (reel.json "ui" can set any key: "ui": { "problem": "stress" })
const tplText = (key, fb) => { const v = uiText(key); return v === key ? fb : v; };
// a spoken word as an on-screen label (CAPS, no punctuation; '' if too long to read at size)
const tplWord = (i, max = 10) => { const s = cleanWord(i).toUpperCase(); return s.length <= max ? s : ''; };

TIMELINE = () => [
  ['hook', 0],
  ['middle', CUT_MIDDLE],
];

// captions: null = automatic phrasing + emphasis (reel.json captions.emphasize lists the words to emphasise).
// For full control, list phrases by word index: [[firstIdx, lastIdx, [emphasised idxs]], ...]
PHRASES = null;

// optional top-right readout: t => ({ k: 'LABEL', v: 'value', hot: bool }), shown only when reel.json has "chrome": true
READOUT = null;

// SFX: sparse and quiet. A whoosh into the cut.
cue(CUT_MIDDLE - 0.12, 'whoosh', -4);
wipe(CUT_MIDDLE, 1);       // dot wipe: covers the hook's stage, clears onto the middle's
