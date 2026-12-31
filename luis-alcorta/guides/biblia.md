# Channel bible

One per account. It keeps the reel 30 looking like reel 1, with a different story every time. Files: `~/.config/luis-alcorta/channels/<channel>/` (`bible.json` + `log.jsonl`).

## When

- **Ask once**, before the first full reel: "Is this for an account you'll post to regularly?" If yes, create it. If it's a one-off, skip it.
- If the user has channels, ask which one (`bible.py list`) unless it's obvious.

## What it holds

```
python3 tools/bible.py new <channel> --format papel --lang es
python3 tools/bible.py set <channel> audience "..."
python3 tools/bible.py set <channel> tone "..."
python3 tools/bible.py set <channel> close "..."      (empty = the reel ends on the payoff)
python3 tools/bible.py character <channel> "Luz" "girl with green cap, curious, always holds a magnifier"
python3 tools/bible.py look <channel> --accent "#hex" --paper "#hex" --caption-font Figtree --caption-emphasis "#hex"
python3 tools/bible.py show <channel>
```
`reel new ... --channel <channel>` applies its look to the project.

## Every reel

1. Read the bible (`show`) before writing.
2. **Before voice**, run the check:
   `python3 tools/bible.py check <channel> --topic "..." --hook "..." --structure "question, object, reversal, payoff" --first-image "..."`
   Exit 3 means it's too close to an earlier video. Tell the user which one, and change the angle, the hook or the structure. They can overrule it.
3. **After export**, log it (`bible.py log`, same fields, plus `--title`, `--format`, `--file`, `--trial`).

## Why this matters

Every video has its own story. Same characters and same look is a series. Same story with other words is a template. Platforms treat mass-produced, near-identical videos badly, at channel level, and that's reason enough to change a video that repeats.

The check compares words and word order. It catches near copies and can miss two videos with the same idea in different words, so read the list of past videos too.

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
