# The tour

Give it without being asked: right after install, and whenever the user says "what can you do", "show me", "qué puedes hacer", "muéstrame" and the like. Speak their language. Short, friendly and plain, no terminal jargon.

Before talking, run `node "$SKILL_DIR/tools/reel.mjs" formats --json`. It says which formats have a kit in this copy and what kind of image each has.

## Beats

**1. What it makes (two lines).** "I turn a topic into a finished vertical video: script, voice, animation synced to each word, captions, sound effects, ready for Instagram at 1080x1920. I can also make it horizontal (1920x1080, for YouTube, courses or a website) or square (1080x1080), of any length. It runs on your computer, and you see everything before spending."

**2. The formats, as images.** Show each image so the user really sees it (Claude Code: Read it; Codex: open it on their screen, see "Images" in SKILL.md): the `image` path of each format, one at a time, in the order of the list, with one line each (name + what it's good for, from `catalogo/formatos.json`).
- **Be honest about the images.** When `image_kind` is `boceto`, say once, before the first one: "These are sketches of each format, not frames from finished videos." When it's `cuadro`, it's a real frame.
- **Be honest about kits.** If `kit` is false, say: "this one's kit isn't in your copy yet, so I can show it but can't promise it". Never present it as working.
- **If your client can't show images** (you Read one and the user says they can't see it, or the interface shows no image), run `open "$SKILL_DIR/catalogo/index.html"`. It also filters by what they want to tell. Offer that page anyway at the end. `catalogo/img/todos.jpg` shows them all in one sheet, for a quick reminder.

**3. How to choose.** "You don't have to decide. Give me your script or your topic, and I recommend three formats and draw one scene of it in each. You pick a number. And if none convinces you, I propose new styles, or you design your own: describe it or give me references, like images, screenshots, a video or your brand's colours. I build it, and if you like it, it stays saved for your next reels." Those are real offers: `guides/tres-formatos.md` and `guides/nuevo-formato.md`.

**4. What it costs and what it needs.** Plainly:
- Sketches and the tour: no credits. They do use your AI plan (Claude or ChatGPT/Codex), and a full reel uses a lot of it. Time and usage haven't been measured yet, so don't quote a figure.
- Sounds: natural sound effects are generated once with your ElevenLabs account (the tool shows the cost line first), or you stay with the synthesized ones for free.
- Nothing to connect: no connectors or plugins. The only outside account is optional, the voice.
- Voice: your own recording, with no credits, or ElevenLabs, around 800 credits per 45 s reel (approximately 1 credit per character). Its free account gives 10,000 credits a month, enough to try at least 6 or 7 reels. Commercial use is listed from its paid plans: check their pricing page if the reels are for a brand. I show the exact line before generating.
- No key yet? The sketches still work. When you want voice, you paste the key into a file I'll name, never here in the chat.

**5. A first topic.** Offer one concrete thing: "Tell me a topic. If you don't have one, try: why a flamingo is born gray." End on that question.

## Rules

- Don't dump the whole list of features. If they ask for more, point them to `guides/aprende.md`.
- Don't promise views, followers or income.
- After the first time: `touch ~/.config/luis-alcorta/tour_done`. Later, "what can you do" gets the same tour, faster.

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
