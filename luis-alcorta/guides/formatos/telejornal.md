# Format: Telejornal (TV news broadcast)

targets: mode=guidance motion=5.0 big=0.8 flat_level=1.2 flat_max=0.3 lines_s=25 helpers_s=1.2

These numbers are a starting guess from one test reel (it measured motion 6.3, big 1.1). The tools report them and never fail on them.

**When to use.** News-style facts, tech and AI news, "what happened", announcements, anything that gains from the urgency of a live bulletin. It works best when the script has a clear headline and two to four facts that can each get their own graphic.

**Look.** A fictional news channel at night: a dark-blue studio with a giant LED wall (rotating globe, city skyline or graphic grid), light pillars and a glossy floor; an illustrated anchor at a curved desk who talks in sync with the voice, points at the graphics and gestures. Over it, the broadcast layer: channel mark and clock top-left and top-right, a red LIVE pill, a closed-caption box at the top (white Inter 800, key word in yellow), red-and-white lower thirds that wipe in with a sheen, and a news ticker crawling at the bottom. Cuts between camera shots, full-screen infographics (map with pins, bar and line charts, rolling numbers, quotes, icon tiles), split screens with a field reporter, and a red-white-blue sting between sections.

**Engine and kit.** canvas2d + `kits/formatos/telejornal/tj_kit.js` (`window.TJ`). Read the header of `scenes/tj_kit.js` in the project: it lists every primitive. `kits/formatos/telejornal/ejemplo/` holds the full test reel (timeline and scenes: an AI that learns chess) to read before writing your own. Each scene paints the whole frame itself: `back()` draws the studio under the TV camera (`TJ.shot`), `top()` draws the broadcast graphics (`TJ.overlay`, `TJ.win`, `TJ.sting`). `reel.json` has `"captions": false`: the captions come from `TJ.captions` inside `TJ.overlay`. Every label (LIVE, BREAKING, NOW, ANALYSIS...) follows the reel's language (pt, es, en; `TJ.say`).

**How a reel is built.**
- One beat per sentence, each with its own picture: the anchor in a medium shot with an over-the-shoulder window (`TJ.win`), a full-screen graphic (`TJ.full`) with a map (`TJ.map`), chart (`TJ.bars`, `TJ.lineChart`) or number (`TJ.number`), the video wall in close-up (`TJ.studio({ wall: fn })`), a split with a field reporter (`TJ.split` + `TJ.field`).
- Hook: `TJ.overlay(..., { breaking: [0, t1] })` slams the BREAKING slab over the first second, with the studio in red alert (`TJ.studio({ alert: 1 })`).
- Cut camera shots on words (`TJ.shot` keys: wide, medium, close, wall), punch in on the big word (`{ punch: [t] }`). Between sections use `TJ.sting(K, t, cut)` in `top()` of both scenes, and a `whoosh` cue.
- A lower third per beat (`lowers: [{ t0, t1, tag, title, sub }]`): title three to six words, a real headline, not the caption repeated. The ticker repeats the reel's own facts (`ticker: { items }`, default: the script's sentences).
- Silence the captions while the slab or a graphic says the same words: `TJ.capOff = [[t0, t1]]`.
- Each reel still invents its own props for its story (the test reel drew a knight, a chessboard and a trophy). The kit's icons and charts are generic support, never the whole reel.

**Rules.**
- The channel is fictional. Never a real channel's name, logo, colours or presenter, never a real journalist's face. `TJ.channel` can rename the channel word: keep it invented.
- Facts only. Every figure and claim on a lower third, chart or ticker comes from the script or `sources.md`. No invented quotes, no invented numbers, no fake "sources".
- Don't fake real events as breaking news: if the fact is old, the lower third says so (a year, "in 2017"). Use `tag` ANALYSIS or UPDATE instead of BREAKING when it is not news.
- No real people's portraits, no real places' footage: the field reporter, the studio and the map are generic on purpose. Real place names on labels are fine.
- Key content above y 1400 (the ticker sits at 1352-1418). Lower third at y 1150, captions at y 244. Graphics windows in `top()` are screen space: keep them inside x 60-1020.

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
