# Delivery: what to hand the user with the video

1. **The file**: `<project>/out/<name>.mp4` (30 fps, H.264 + AAC, any length), in the size of reel.json `"aspect"`. Upload it as-is.
   | Destination | aspect | size |
   |---|---|---|
   | Instagram Reels, Stories, TikTok, YouTube Shorts, Facebook Reels | `9:16` (default) | 1080x1920 |
   | YouTube (normal video), courses / classes, website, presentations, LinkedIn, X | `16:9` | 1920x1080 |
   | Instagram / Facebook feed post, LinkedIn feed | `1:1` (or `4:5`, 1080x1350, taller in the feed) | 1080x1080 |
   Instagram's "Upload at highest quality" setting should be on. For YouTube, the cover is a 1280x720 thumbnail: suggest the frame for it.
2. **Caption** (also write it to `out/caption.txt`):
   - Line 1: a second hook that adds context, not a repeat of the first line of the video.
   - Line 2-3: one line of context, and the source when the reel states facts.
   - 3-5 specific hashtags. If it is a paid partnership, use the platform's paid-partnership label.
   - No request for comments or a keyword unless the user asks. If they want "comment X and I'll send it", remind them it needs an auto-reply set up on their account first.
3. **Cover frame**: suggest the timestamp of the clearest, most intriguing frame.
4. **What to test** (only if you wrote the hooks; skip it for their own script): offer the other two chosen hooks as trial reels (`guides/guion.md`, "How to test").
5. **Log it** (only if there's a channel): `python3 tools/bible.py log <channel> --title ... --topic ... --hook ... --structure ... --first-image ... --format ... --file ...`
6. **Terms**: if the voice came from a provider, remind once that the provider's terms and plan govern commercial use, and that free plans may not allow it.
7. Offer one round of changes (`guides/aprende.md` lists how to ask).

Never post or upload anything yourself.

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
