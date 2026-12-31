Example reel for the miniatura-tiltshift kit (pt-BR, "one day of a city in twenty seconds", 6 beats). After
`node tools/reel.mjs new <project> --format miniatura-tiltshift`: copy plan.js, script.txt and scenes/*.js from here into the project
(keep scenes/kit/), run `python3 tools/tts.py <project> --estimate` (or the real voice) and `node tools/reel.mjs stills <project> 1 5 10 13 16 19`.
