Example reel for the voxel kit (pt-BR, "the journey of a bread roll", 7 beats). After `node tools/reel.mjs new <project> --format voxel`:
copy plan.js, script.txt and scenes/*.js from here into the project (keep scenes/kit/), run
`python3 tools/tts.py <project> --estimate` (or the real voice) and `node tools/reel.mjs stills <project> 1 3 6 9 12 15 18`.
