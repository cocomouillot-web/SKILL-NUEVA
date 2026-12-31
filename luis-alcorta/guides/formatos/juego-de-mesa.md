# Format: Jogo de tabuleiro (board game)

targets: mode=guidance motion=8 big=1.5 flat_level=1.0 flat_max=0.15 lines_s=10 helpers_s=0.4

These numbers are a starting guess from one test reel (motion 15.0, big 4.6/s, flat 0 %: the travelling camera and the hops keep the whole frame moving). The tools report them and never fail on them.

**When to use.** Anything that is a path with rewards and setbacks: money (earn, pay interest, save), habits and routines, learning step by step, a process with stages, rules of a game of life ("do X, move ahead; do Y, go back"). Works best when the script has numbers of steps, a penalty and a goal.

**Look.** A printed board on a wooden table, seen from slightly above: a cardboard board with a navy rim and gold trim, a dotted road and a serpentine path of raised coloured squares (number, white icon, short label). Glossy plastic pawns with dot eyes that hop square by square, a rounded ivory die that tumbles and lands on its number, playing cards that slide off and flip (coloured header, icon, one short line), coins that drop into stacks, poker-style chips, an hourglass, rubber stamps and score pops. Warm lamp light and a soft vignette. The camera is a player leaning over the table: it pushes in, follows the pawn and pulls back to the whole board. Captions sit on a cream score-card plate at the top that grows word by word, the key word on a coloured square. Between big sections a giant card back sweeps across the screen.

**Engine and kit.** canvas2d + `kits/formatos/juego-de-mesa/jm_kit.js` (`window.JM`). Read the header of `scenes/jm_kit.js` in the project: world and camera (`JM.view`, `JM.cam`, `JM.follow`, `JM.kick`, `JM.up`, `JM.layer`), table and board (`JM.table`, `JM.snake`, `JM.board`, `JM.drawBoard` with `lit`), pieces (`JM.pawn`, `JM.walk`, `JM.die`, `JM.card`, `JM.deck`, `JM.coins`, `JM.chip`, `JM.hourglass`), marks (`JM.pop`, `JM.stamp`, `JM.arrow`, `JM.confetti`), 30 flat icons in `JM.icon`. Draw everything on K from `back()`; captions with `JM.captions(K, t)` then `JM.sweeps(K, t, cuts)` in every scene's `top()`, so `reel.json` has `"captions": false`. `JM.ui('start')` etc. give START / FINISH / MISS A TURN in the reel's language.

**Rules.**
- One board per reel, built for THIS script: name the squares after the script (SALÁRIO, JUROS, PAUSA...), choose icons, colour the good squares green/gold and the penalties red. Keep the same board across scenes; scenes change the camera and what happens on it.
- Every stressed word moves something on the table: the pawn hops (`JM.walk`, one hop per square, backwards for setbacks), a die lands on the number said, a card flips with the rule, coins drop, a square lights (`lit`), a stamp slams. Numbers in the script become hops or dice faces, never just text.
- The pawn has a face: happy when it advances, shock while it is thrown back, sad on a penalty. Give it one or two rival pawns that keep moving in the background.
- Cards carry at most 6 words and one drawn icon; put them in screen space over a soft dim, flip them on the word and send them away before the next action.
- Camera: `JM.cam` keys on words, `JM.follow` while the pawn travels, one `JM.kick` on the 1-2 biggest beats per scene. Keep the board's bottom edge below y ≈ 1450 on screen (zoom 1.4-1.7 when close) so the frame never shows a big empty strip of table; key pieces above y ≈ 1400.
- Use `JM.sweeps` only on 1-3 cuts (into a setback, into the payoff); other cuts are hard cuts on the word.
- No real board games, brands, logos or known characters: squares, cards and pieces are generic. No money symbols of real currencies on coins beyond a plain "$".

**Example.** `kits/formatos/juego-de-mesa/ejemplo/` is a finished 20 s test reel (timeline.js, script.txt, props.js with the board and two drawn props, tabuleiro.js with five scenes on one board: salary moves you five squares, card interest sends you back three, instalments make you miss a turn, the golden rule races you to the trophy). Read it before writing a new reel; copy its patterns, not its story.

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
