# Troubleshooting

Read the message, fix the cause, and run `doctor` when it looks like setup. Never quietly switch approach.

| Symptom | Cause and fix |
|---|---|
| `/luis-alcorta` isn't listed after install | Claude Code watches `~/.claude/skills/`. If that folder didn't exist when the session started, run `/reload-skills` or restart. |
| `$luis-alcorta` isn't listed in Codex | Codex reads `~/.agents/skills/`. Restart Codex. Older Codex versions read `~/.codex/skills/` instead: copy the `luis-alcorta` folder there too. |
| In Codex: "Operation not permitted", ENOTFOUND, `getaddrinfo`, `bootstrap_check_in`, or the browser closes at launch | Codex's sandbox blocked it (no internet, no writing outside the open folder, no private browser). Run the same command again with escalated permissions; the user approves it. Nothing is broken. |
| Codex asks permission all the time | Normal for install, voice and rendering. The user can pick "don't ask again" for that command when Codex offers it. Don't change their settings yourself. |
| `headless browser ✗` | `npm run browser` in the skill folder. |
| `npm` or `ffmpeg` not found | Install it (`brew install node ffmpeg python`, Homebrew at https://brew.sh), then reopen the terminal. |
| `numpy ✗` | `npm run python` in the skill folder. It creates a private Python in `.venv`; the system Python stays untouched. |
| `pip` says "externally managed" | Don't force it. Use `npm run python`. |
| ElevenLabs 401 | Bad key or no credits. The user creates a new key and replaces the file's content. |
| The voice model is refused | `tts.py` stopped on purpose. See `guides/voz.md`. |
| The sound effects sound like synth pings | The natural ones were not generated yet. `python3 tools/sonidos.py`, cost line, the user's OK, `--yes`, then `reel export <project> --remix`. |
| Whisper missing | Only for own audio or OpenAI voices. `.venv/bin/python3 -m pip install faster-whisper`. |
| `error while drawing frames` | Those frames are broken. Read `build/render_errors.txt`, fix the scene, and re-render. |
| Page never READY | A scene file failed to load. The message shows it. Check `SCENE_FILES` or `plan.js`. |
| Captions in another script show boxes | `python3 tools/fonts.py check <project>` fetches the font. |
| Captions show the wrong word | Check `script.txt` matches what was said, then `tts.py --reuse`. |
| `reel export` refuses: estimated timings | The project has no voice yet. Generate it, then re-cue scenes. |
| "another render is running" | One render at a time, by design. It continues by itself. |
| Fan gets loud | Normal during a final. Drafts are low-res on purpose. |
| A usage limit stops the work | Everything is saved in the project. After the reset, say "continue the reel": read `STORYBOARD.md` and the scenes and pick up there. Don't regenerate the voice. |
| Instagram crops or covers something | Key content above y 1400 and inside x 60-1020. |

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
