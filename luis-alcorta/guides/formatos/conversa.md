# Format: Conversa no celular (phone chat)

targets: mode=guidance motion=4.0 big=0.6 flat_level=1.0 flat_max=0.3 lines_s=20 helpers_s=1.2

These numbers are a starting guess from one test reel (it measured motion 8.5, big 2.2, with camera punch-ins). A chat is calmer than a cartoon: reading time is part of the format. The tools report the numbers and never fail on them.

**When to use.** Stories, humour, drama, dialogues, scams or explanations told as a chat: "my mom got this message", a fight between two friends, a job offer that is too good, a customer who never pays, a creepy unknown number. Anything where the twist lives in what someone sends next.

**Look.** A big phone floating on a soft gradient with drifting light and a few drawn emojis. Inside, an original messaging app (its own violet look, no real app's name, colours or icons): status bar, header with a drawn avatar and "online" / "typing..." / "recording audio...", a doodle wallpaper, white incoming bubbles and violet outgoing ones with tails, time stamps and read ticks, an input bar where "me" types letter by letter and a keyboard whose keys pop. Messages pop in after typing dots and the chat scrolls with a spring. Voice notes play, photos and stickers arrive, reactions pop on bubbles, messages get deleted, a transfer request card shows up. Narration appears as a dark caption pill above the phone, key word in the theme colour. Themes: `lilas` (default), `noite` (dark, for mystery and drama), `menta`, `areia`.

**Engine and kit.** canvas2d + `kits/formatos/conversa/cv_kit.js` (`window.CV`). Read the header of `scenes/cv_kit.js` in the project: it lists every primitive. `kits/formatos/conversa/ejemplo/` holds the full test reel (timeline and scenes: the "new number" scam told on a mother's phone) to read before writing your own. A scene builds one `CV.chat({ contact, theme, msgs })` at load and draws it in `back()` after `CV.bg`; `top()` draws `CV.captions` (and any stamp or flash). `reel.json` has `"captions": false`. App words (online, typing, Message, Today, message deleted...) follow the reel's language (pt, es, en; `CV.say`).

**How a reel is built.**
- Decide who is "me" (right, violet) and who is "them" (left, white). The narrator speaks in captions; the people speak in bubbles.
- A message that the voice reads gets `sync: [firstWord, lastWord]` (indices from `build/word_index.txt`): the bubble pops as the words start, unspoken words stay faint (karaoke), and the caption pill stays silent for those words. Lines the voice does not read can be plain `text` with a `t` cued on a nearby word.
- "Them" messages get typing dots automatically (`typing`, default 0.9 s, clipped to the gap). "Me" text messages are typed in the input bar first (`typeMe`).
- Give every beat a change: a reaction (`react: { e, t }`), a photo (`kind: 'image'`, drawn `pic`s: sunset, city, dog, food, doc, selfie, receipt, map, or your own function), a voice note (`kind: 'voice', play: [t0, t1]`), a sticker, a transfer card (`kind: 'pay'`), dots that appear and vanish (`kind: 'typing'`), deletions (`deleted: [[t, index]]`), the contact going offline (`draw(K, t, { offline: t })`).
- Camera: punch in on the key bubble (`focus: [[t0, t1, index, 1.2]]`), `shake` on a shock, `buzz` when a notification arrives, `enter` for the phone's entrance. A lock screen with a notification (`draw(K, t, { lock: { notes } })`) is a strong hook.
- End on the twist: a sticker, a reaction or `CV.stamp`. Hold it: set `END_AT` a second or two after the last word.
- Each reel still invents its own pieces for its story (a drawn photo, a card, a custom `pic` function). The kit's emojis and photos are generic support.

**Rules.**
- The app is fictional and generic. Never a real messaging app's name, logo, colours, tick style, wallpaper or sounds; never a real bank's or payment system's name on a card ("transfer request", not a brand).
- Never real phone numbers, real names of private people or real profile photos. Contacts are first names, roles ("Mom", "New number") and drawn avatars.
- A scam story warns, it never teaches: show how to spot it, not how to run it.
- Messages are short (one to two lines read best). A long sentence is two bubbles.
- Key content above y 1400: the newest bubble sits right above the input bar (screen y ~1390). The keyboard below is decoration under the Instagram UI. Captions at screen y 168, above the phone.

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
