# Format: Terminal hacker (hacker terminal)

targets: mode=guidance motion=3.0 big=0.25 flat_level=2.0 flat_max=0.15 lines_s=6 helpers_s=0.1

These numbers are a starting guess from one test reel (the example in the kit). The tools report them and never fail on them. Thin text on black changes few pixels, so a terminal reel measures calmer than it looks: judge the frames, and add camera punches (`HK.kick`) rather than noise.

**When to use.** Technology, AI, security and privacy, internet curiosities, "how it works" for digital things (passwords, data, networks, files, algorithms). The screen itself is the stage: everything is shown as something a terminal would print.

**Look.** A black screen on an old curved monitor: phosphor-green monospace text that types itself, block cursor, scanlines, glass glare and colour fringing at the edges, a slow refresh band rolling down. Windows with box borders open like a CRT line, ASCII-art drawings (a lock, a server, a fingerprint, a globe...), segmented progress bars, node diagrams with packets travelling along dashed links, big "access granted" style boxes, code rain behind, glitch cuts. Captions are the command line at the top: "> " and the phrase typing word by word, one key word in inverse video. Amber is the alternative theme (`theme: 'amber'`).

**Engine and kit.** canvas2d + `kits/formatos/hacker/hacker_kit.js` (`window.HK`). Read the header of `scenes/hacker_kit.js` in the project: it lists every primitive, ASCII shape and option. Each scene draws the whole frame from `back()` in screen space with `HK.stage(K, t, opts, (S, t) => { ... })`; the stage types the captions and runs the CRT pass, so `reel.json` has `"captions": false`. A finished example (four scenes, pt-BR, "the site doesn't keep your password") is in `kits/formatos/hacker/ejemplo/`: copy its `timeline.js` and `scenes/senha.js` into a project after `reel new`.

**Rules.**
- Everything is generic. No real operating system, terminal, browser, app, company or product screen, no real logos, no real commands that do harm. Use invented, harmless commands (`cat senhas.txt`, `run scan --deep`) and the reel's own language for messages.
- Explain, never instruct. This format is for understanding how digital things work, not for teaching anyone to break into anything. No real attack steps, tools, exploits or targets.
- Each reel invents its own diagram: draw the idea with `HK.node` + `HK.link`, and any object as ASCII with `HK.ascii` (a draw function) or the ready shapes in `HK.art`.
- One focus per beat: the newest window, node or box. Earlier ones stay and keep living (logs scroll, packets travel, bars fill, cursors blink).
- Text that must be read: at least 40 px (the mono font is wide: about 21 characters per line at 64 px). Logs, hex and timestamps at 22-28 px are texture.
- Key content between y 420 and 1480 and inside x 70..1010; the CRT curvature darkens the corners, so nothing important in them.
- Red (`HK.C.red`) only for errors and "denied", amber for warnings, the theme colour for everything else.
- Glitches mark cuts and the one big reveal (`HK.cut`, `HK.spike`); a glitch on every word makes it unreadable.

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
