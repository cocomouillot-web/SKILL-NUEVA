# Writing the script

Use this whenever you write a script. If the user gives you a script, use theirs word for word. Fix only obvious typos, and run `tools/guion.py` so they see what it flags. They decide.

Everything here is a working hypothesis. Most of it comes from expert opinion or from research in other media (advertising, memory, TV). Nobody publishes retention by second for short video. Never tell the user these rules are proven, and never promise reach, views, followers or income.

## Shape (30 to 50 s)

100 to 165 words: finished reels ran about 3.3 words per second at x1.10. Length follows the story: a visual explanation can be shorter, a told story longer. Public data has correlations pointing in both directions, so length alone proves nothing.

1. **First image first.** Decide what is on screen at 0.0 s before writing the first line. It must be understood **without sound**, with 3 to 5 large words on it. Image, text and voice say the same thing.
2. **Hook: topic clear, answer hidden.** The viewer knows at once what this is about and doesn't know the answer. A question about something people think they half know works well. Correcting a belief they really hold works well too. Mystery with no topic only works once someone has already stayed.
3. **Line of anticipation.** Right after the hook, one line saying where this is going ("and the reason is in your liver").
4. **Reopen the question.** Each time an idea closes, open the next with "but" or "then". Without this, people leave when the first answer lands.
5. **Concrete.** Real figures, objects, situations. A strange, checkable detail (a rat worth half a ducat) beats any adjective.
6. **Pay off, then stop.** Deliver what you promised and end there. No moral, no goodbye, no "next time you", no request for comments or a keyword unless the user or the channel bible asks for one.

## Images and cuts while writing

- Each cut shows something **new and related**. Never cut to simulate energy. Each sentence should be drawable as one clear picture.
- **Slow down on dense or emotional lines**: fewer cuts, one image that stays. Fast plus intense saturates and hurts memory. No evidence supports frantic editing. Cuts within the same scene did help attention and memory in TV studies.

## Sounding like a person

Banned (the tool flags these in Spanish and English):
- "It's not X, it's Y" and its variants. The most cited sign.
- Reflex lists of three.
- Slogan fragments ("Five ships. Two hundred men.").
- Rhetorical questions answered at once ("The result?").
- Morals, and "next time you".
- "Literally", "in fact", "here's where it gets interesting", "what nobody tells you", "in today's world", "it's worth noting".
- Em dashes, and sentences all the same length.

What to aim for: sentence lengths that vary widely, a person telling a friend something with an opinion, simple words a child would follow. Then **read it aloud**, because the evidence behind the banned list comes from guides about written text. AI detectors are no test: they also accuse human writers.

## Ten hooks per video

Write ten hooks to `hooks.md`, one per line, starting with `- `. Vary the type: question, corrected belief, strange fact, image with no explanation, direct statement. Mark the three you choose with `- * `. The video uses one, the other two become trial reels. A question may beat a statement (a single published test saw double the views in an hour, which is one test, worth trying and not proof).

## Facts

**Every factual claim needs a source.** Write `sources.md` in the project, one line per claim: `- <the claim or its figure> | <URL or reference>`. Look sources up; don't cite from memory. If a claim can't be sourced, cut it or say how shaky it is ("it's estimated", "studies haven't confirmed it"). Never invent stats, prices, quotes or studies, and don't copy a claim about a real company without a source. The tool spots claims by figures and by words like "study". Unnumbered claims can slip past it, and they still need a line from you.

**Health and money: explain, never advise.** How caffeine works: yes. How much coffee to drink: no. How compound interest works, labelled as an example: yes. What to invest in: no. If the user wants advice in the script, explain why you'd write it as explanation, and offer that. If they insist on their own wording, it is their script: use it verbatim, flag it plainly, and let them decide.

## Before voice

```
python3 "$SKILL_DIR/tools/guion.py" <project>
python3 "$SKILL_DIR/tools/bible.py" check <channel> --topic "..." --hook "..." --structure "beat, beat, beat" --first-image "..."
```
Fix the errors. Read the warnings and use judgment. Then show the user the script with its estimated length and the cost line.

## How to test

Say this plainly when delivering: these rules are hypotheses until measured on their own account.
- Publish variants as Instagram trial reels, where the account offers them.
- Change **one thing at a time**, usually the hook.
- Compare "viewed vs swiped away" and seconds watched in the reel's insights. Public view counts don't tell you this, because they include people who swiped right away.
- One test proves little. Topic and angle probably weigh more than the hook, though that is one expert's estimate with no measurement behind it.
- Log what was tested: `bible.py log ... --trial "hook B: question vs statement"`.

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
