# Voice

Default: ElevenLabs `eleven_v4`, speed x1.10 applied after silence cuts. Also: OpenAI voices, or the user's own audio file.

## The order is fixed

1. If you wrote the script, `python3 tools/guion.py <project>` passes. If it's theirs, skip this: their script is never checked or blocked.
2. `python3 tools/tts.py <project> --cost` prints the cost line, from the real character count of `script.txt`, tags included, at approximately 1 credit per character. Show it to the user with the terms line.
3. Only after they agree: `python3 tools/tts.py <project> --yes`. Without `--yes` the tool stops at the cost line. Regenerating is charged again: for timing-only changes use `--reuse`, which is free.

## If the model is refused

`tts.py` stops. It never moves to another model on its own. Tell the user what happened in plain words, and let them choose: check the model on their plan, name another model with `voices.py use <voice_id> --model <id>`, or use their own audio. Never switch without their OK.

## Audio tags (eleven_v4)

Official guide: https://elevenlabs.io/docs/overview/capabilities/text-to-speech/best-practices

- Tags go in square brackets before the line they colour: `[curious] Guess how often?`. **Tags are not guaranteed.** The docs call them "not perfect yet", and a voice not trained on a delivery may ignore it or do it badly. Test with the user's voice.
- Listed for voice: `[laughs]`, `[laughs harder]`, `[starts laughing]`, `[wheezing]`, `[whispers]`, `[sighs]`, `[exhales]`, `[sarcastic]`, `[curious]`, `[excited]`, `[crying]`, `[snorts]`, `[mischievously]`.
- Tags can be read as sound-effect requests. Word them as voice quality: `[low, gravelly voice]`.
- Sound effects (`[applause]`, `[gunshot]` and others) and experimental ones (`[strong X accent]`, `[sings]`) exist. Avoid them under narration.
- SSML break tags are not supported. Pauses: ellipses, `[Pause, dry amusement]`-style tags, sentence structure. Capitals add emphasis.
- Write tags in English, in Spanish scripts too. The docs don't say whether they work the same in every language, so test.
- Use few: two to four per reel, where the tone really turns.

Tags never reach the captions: `tts.py` strips them, and corrects captions word by word against `script.txt` (`--no-fix` disables this).

## Speed

x1.10 by default (`--speed`). Speed is applied after the take, on the whole audio, with `atempo`. Timings are recalculated, so re-cue scenes after any change.

## The user's own audio

```
python3 tools/tts.py <project> --provider file --audio take.mp3
```
No key and no credits. Their recording keeps its own speed (x1.00) unless they ask for `--speed`. Timings need Whisper (`doctor` says how to install it privately). The first run can take several minutes, so warn them: it installs Whisper and downloads a model of about 150 MB; it may print a warning about `HF_TOKEN`, which needs no token and can be ignored. Captions are corrected against `script.txt`, so write the script as it was spoken, and drop any lines they skipped. Whisper can mishear a brand or a name: that's what the correction is for.

## Which account to suggest

Say this once, in their language, before the first voice:
- **To try it:** a free ElevenLabs account has 10,000 credits a month, no card. A reel uses about 800, so it covers at least 6 or 7 reels with room for retakes and sounds.
- **For a brand or anything commercial:** ElevenLabs' pricing lists the commercial license from its first paid plan, not on the free one, and free-plan content may need attribution. Prices and terms change, so send them to https://elevenlabs.io/pricing and let them decide. You can't confirm their plan from here.
- **Or their own voice:** a recording costs nothing and has no such limit. `--provider file --audio take.mp3`.

If a library voice is refused on a free account, tell them, then use `python3 tools/voices.py mine` for the voices already in their account, or their own audio.

## Choosing a voice

`python3 tools/voices.py search "<what they want>" [--lang xx]`, give the user three preview links (free), then `voices.py add <owner> <voice_id> "<name>"` and `voices.py use <voice_id> --name "<name>"`. `voices.py preview` generates audio and spends credits, so it stops without `--yes`. A channel can have its own voice in its bible. For non-English scripts prefer a voice tagged with that language.

## Terms

Each provider's terms and plan govern commercial use. Free plans may not allow it. Say this once before the first voice, and at delivery. Check the user's plan with them: you can't confirm it from here. Don't clone or imitate a real person's voice without their permission.

## Sound effects

The default look is natural sounds (knocks, swishes, paper). No audio file ships with the skill: the user generates them once with their own ElevenLabs account, and they stay in `~/.config/luis-alcorta/sonidos/`.

```
python3 tools/sonidos.py          # state and cost line, generates nothing
python3 tools/sonidos.py --yes    # after their OK
python3 tools/sonidos.py --no     # they prefer the synthesized sounds; stops asking
```
Ask once, before the first final mix. No key, or a no: the mixer uses its synthesized sounds, and its last line says which it used. Say so plainly: they sound less natural and cost nothing. If a sound comes out wrong, delete that file and run `--yes` again: only the missing ones are generated. For one reel: `reel mix <project> --sounds synth`, or `"sounds": "synth"` in `reel.json`.

The sounds may go inside their videos under the terms of their plan. Tell the user not to share, sell or hand over the sound files on their own, and check their plan: free plans may not allow commercial use.

## Keys

The user pastes the key, as one line, into `~/.config/luis-alcorta/elevenlabs.key` (or `openai.key`). You create the folder and the empty file and open it for them in Notepad/TextEdit (commands in SKILL.md, "Keys"); they only paste, save and close. `elevenlabs.key.txt` is read too. **Never in chat, never printed, never logged.** If they paste one in chat anyway, tell them to revoke it and create a new one.

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
