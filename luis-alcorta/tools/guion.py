#!/usr/bin/env python3
# Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
"""Script check, before any voice is generated. Spends nothing and calls no service.

  python3 tools/guion.py <project or script.txt> [--lang es|en|pt] [--speed 1.10] [--sources sources.md] [--hooks hooks.md] [--json]
  python3 tools/guion.py --md FILE.md            check every script in a Markdown file (blocks under **Castellano** / **Spanish** / **English** / **Português**,
                                                 grouped by ## heading; the file's "## Fuentes" or "## Sources" section counts as sources)

Reports:
  words, characters (with audio tags, which is what the voice provider bills), estimated length, cost line.
  ERRORS (exit code 3): AI-sounding patterns, advice on health or money, factual claims with no source.
  WARNINGS: outside 30-50 s, uniform sentence length, slogan fragments, a sign-off, fewer than ten hooks.

sources.md: one line per factual claim:  - <the claim or its figure> | <URL or reference>
hooks.md:   ten hooks, one per line starting with "- ". Mark the three chosen for testing with "*" ("- * The hook").

This is a floor, not a fact-checker. It spots claims by their figures and by words like "study". A claim with no number can get past it,
so the AI still writes a source line for every factual claim. The patterns come from guides about written text: read the script out loud too.
"""
import json, re, sys
from pathlib import Path

TAG = re.compile(r'\[[^\]\n]{1,80}\]')
WPS_AT_1 = 3.0      # measured on finished reels: 3.3 words per second at x1.10 after silence cuts

def opt(k, d=None):
    return sys.argv[sys.argv.index('--' + k) + 1] if '--' + k in sys.argv and sys.argv.index('--' + k) + 1 < len(sys.argv) else d

E = {  # (regex, what to say)
 'es': [
  (r'\bno es\b[^.?!\n]{1,70}[,;:.]\s*(?:es|sino)\b', '"No es X, es Y": la señal más citada de texto de IA. Afirma lo que es, sin negar primero.'),
  (r'\bno (?:se trata|tiene que ver)\b[^.?!\n]{0,70}[,;:.]?\s*(?:se trata|sino|tiene que ver)\b', 'Variante de "No es X, es Y".'),
  (r'\bno (?:solo|sólo)\b[^.?!\n]{1,60}\bsino\b', '"No solo X sino Y": fórmula. Dilo directo.'),
  (r'\bm[aá]s que\b[^.?!\n]{1,40},\s*es\b', '"Más que X, es Y": variante de la misma fórmula.'),
  (r'¿\s*(?:el|la|los|las|y el|y la|lo)\s+\w+\s*\?', 'Pregunta retórica que se contesta sola ("¿El resultado?").'),
  (r'\bla pr[oó]xima vez que\b', 'Cierre con "la próxima vez que".'),
  (r'\bliteralmente\b', 'Muletilla: "literalmente".'),
  (r'\bde hecho\b', 'Muletilla: "de hecho".'),
  (r'\baqu[ií] viene lo interesante\b', 'Muletilla: "aquí viene lo interesante".'),
  (r'\blo que nadie te (?:cuenta|dice)\b', 'Muletilla: "lo que nadie te cuenta".'),
  (r'\ben el mundo actual\b|\bhoy en d[ií]a\b', 'Relleno: "en el mundo actual".'),
  (r'\bcabe destacar\b|\bes importante destacar\b|\bvale la pena mencionar\b', 'Relleno de redacción: "cabe destacar".'),
  (r'\bal final del d[ií]a\b|\bla lecci[oó]n (?:es|aqu[ií])\b|\bmoraleja\b|\brecuerda que\b', 'Cierre con moraleja. Paga lo prometido y termina.'),
  (r'\bun antes y un despu[eé]s\b|\bcambia las reglas del juego\b|\brevolucion(?:a|ar|ario)\b', 'Frase de folleto.'),
  (r'[—–]', 'Raya larga: no suena hablado. Usa coma o punto.'),
 ],
 'en': [
  (r"\b(?:it|this|that)(?:'s| is)(?: not|n't)\b[^.?!\n]{1,70}[,;:.]\s*(?:it|this|that)(?:'s| is)\b", '"It\'s not X, it\'s Y": the most cited sign of AI text. Say what it is.'),
  (r"\bis(?: not|n't)\b[^.?!\n]{1,60}[.;:,]\s*(?:it|they)(?:'s| is| are)\b", 'Variant of "It\'s not X, it\'s Y".'),
  (r"\bnot (?:just|only|merely)\b[^.?!\n]{1,60}\bbut\b", '"Not just X but Y": a formula. Say it directly.'),
  (r"\bmore than (?:just )?[^.?!\n]{1,40},\s*(?:it|this)(?:'s| is)\b", '"More than X, it\'s Y": same formula.'),
  (r"(?:^|[.!?]\s)(?:the|and the|so the)\s+\w+\?", 'Rhetorical question answered at once ("The result?").'),
  (r"\bnext time you\b", 'Closing on "next time you".'),
  (r"\bliterally\b", 'Filler: "literally".'),
  (r"\bin fact\b|\bas a matter of fact\b", 'Filler: "in fact".'),
  (r"\bhere(?:'s| is) (?:the thing|where it gets interesting|the kicker|the twist)\b|\bthis is where it gets\b", 'Filler: "here\'s where it gets interesting".'),
  (r"\bwhat nobody (?:tells|told) you\b|\bnobody talks about\b", 'Filler: "what nobody tells you".'),
  (r"\bin today's world\b|\bin this day and age\b", 'Padding: "in today\'s world".'),
  (r"\bit(?:'s| is) worth noting\b|\bit bears mentioning\b|\bneedless to say\b", 'Padding: "it\'s worth noting".'),
  (r"\bat the end of the day\b|\bthe lesson (?:is|here)\b|\bthe moral\b|\bremember:", 'Moral at the end. Pay off and stop.'),
  (r"\bgame.?changer\b|\brevolutioni[sz]e\b|\bdelve\b|\bunlock the\b|\bseamless\b", 'Brochure word.'),
  (r'[—–]', 'Em dash: does not sound spoken. Use a comma or a full stop.'),
 ],
 'pt': [
  (r'\bn[aã]o (?:[eé]|era|foi)\b[^.?!\n]{1,70}[,;:.]\s*(?:[eé]|era|foi|e sim|mas sim)\b', '"Não é X, é Y": o sinal mais citado de texto de IA. Diga o que é, sem negar antes.'),
  (r'\bn[aã]o (?:se trata|tem a ver)\b[^.?!\n]{0,70}[,;:.]?\s*(?:se trata|e sim|mas sim|tem a ver)\b', 'Variante de "Não é X, é Y".'),
  (r'\bn[aã]o (?:[eé] )?(?:s[oó]|apenas|somente)\b[^.?!\n]{1,60}\b(?:mas|como) tamb[eé]m\b', '"Não só X, mas também Y": fórmula. Diga direto.'),
  (r'\bmais (?:do )?que\b[^.?!\n]{1,40},\s*[eé]\b', '"Mais que X, é Y": variante da mesma fórmula.'),
  (r'(?:^|[.!?]\s)(?:o|a|os|as|e o|e a)\s+\w+\s*\?', 'Pergunta retórica que se responde sozinha ("O resultado?").'),
  (r'\bda pr[oó]xima vez que\b|\bna pr[oó]xima vez que\b', 'Fechamento com "da próxima vez que".'),
  (r'\bliteralmente\b', 'Muleta: "literalmente".'),
  (r'\bna verdade\b|\bde fato\b', 'Muleta: "na verdade".'),
  (r'\b(?:a[ií]|aqui) (?:vem|est[aá]) (?:a parte interessante|o pulo do gato)\b|\bagora vem a parte\b', 'Muleta: "aí vem a parte interessante".'),
  (r'\bo que ningu[eé]m (?:te )?(?:conta|fala|diz)\b', 'Muleta: "o que ninguém te conta".'),
  (r'\bno mundo (?:atual|de hoje)\b|\bnos dias de hoje\b|\bhoje em dia\b', 'Enchimento: "no mundo atual".'),
  (r'\bvale (?:a pena )?(?:destacar|ressaltar|mencionar)\b|\b[eé] importante (?:destacar|ressaltar)\b', 'Enchimento de redação: "vale destacar".'),
  (r'\bno fim das contas\b|\ba li[cç][aã]o (?:[eé]|aqui)\b|\bmoral da hist[oó]ria\b|\blembre(?:-se)? que\b', 'Fechamento com moral. Entregue o prometido e termine.'),
  (r'\bum divisor de [aá]guas\b|\bmuda as regras do jogo\b|\brevolucion(?:a|ar|[aá]rio)\b', 'Frase de folheto.'),
  (r'[—–]', 'Travessão: não soa falado. Use vírgula ou ponto.'),
 ],
}
TRIPLET = {'es': r'\b(\w+(?: \w+){0,2}), (\w+(?: \w+){0,2}) y (\w+(?: \w+){0,2})\b', 'en': r'\b(\w+(?: \w+){0,2}), (\w+(?: \w+){0,2}),? and (\w+(?: \w+){0,2})\b',
           'pt': r'\b(\w+(?: \w+){0,2}), (\w+(?: \w+){0,2}) e (\w+(?: \w+){0,2})\b'}
SIGNOFF = {'es': r'\b(s[ií]gueme|comenta|d[ée]jame|dale like|suscr[ií]bete|comparte este|guarda este)\b', 'en': r'\b(follow me|follow for|comment|like this|subscribe|share this|save this)\b',
           'pt': r'\b(me segue|me siga|siga (?:o perfil|a p[aá]gina)|comente|comenta a[ií]|deixa (?:seu|o) like|curte|inscreva-se|compartilhe|compartilha|salva esse|salve esse)\b'}
ADVICE = {
 'es': (r'\b(deber[ií]as|debes|tienes que|hay que|te recomiendo|toma|tom[aá]|ev[ií]ta|deja de|no tomes|compra|compr[aá]|invierte|invert[ií]|vende|ahorra)\b',
        r'\b(medicamento|remedio|pastilla|dosis|vitamina|suplemento|dieta|ayuno|tratamiento|m[eé]dico|antibi[oó]tico|inversi[oó]n|invertir|acciones|cripto|bitcoin|pr[eé]stamo|deuda|ahorro|d[oó]lares|plata|dinero)\b'),
 'pt': (r'\b(voc[eê] deveria|voc[eê] deve|deveria|tem que|precisa|recomendo|tome|toma|evite|pare de|n[aã]o tome|compre|invista|venda|economize|poupe)\b',
        r'\b(rem[eé]dio|medicamento|comprimido|p[ií]lula|dose|vitamina|suplemento|dieta|jejum|tratamento|m[eé]dico|antibi[oó]tico|investimento|investir|a[cç][oõ]es|cripto|bitcoin|empr[eé]stimo|d[ií]vida|poupan[cç]a|d[oó]lares|reais|dinheiro|grana)\b'),
 'en': (r"\b(you should|you must|you need to|you have to|i recommend|take|avoid|stop taking|don't take|buy|sell|invest|save)\b",
        r'\b(medication|medicine|pill|dose|vitamin|supplement|diet|fasting|treatment|doctor|antibiotic|investment|invest|stocks?|crypto|bitcoin|loan|debt|savings|dollars|money)\b'),
}
NUMWORD = {'pt': r'\b(cem|cento|mil|milh[aã]o|milh[oõ]es|bilh[aã]o|bilh[oõ]es|por cento|d[oó]lares|reais|euros|quil[oô]metros|graus|l[eé]guas)\b',
           'es': r'\b(cien|mil|mill[oó]n|millones|por ciento|d[oó]lares|euros|kil[oó]metros|a[nñ]os? \d)\b', 'en': r'\b(hundred|thousand|million|billion|percent|dollars|euros|kilometers|miles)\b'}
CLAIMW = {'pt': r'\b(estudos?|pesquisas?|cientistas?|pesquisadores|segundo|de acordo com|estima-se|estat[ií]sticas?)\b', 'es': r'\b(estudios?|investigaci[oó]n|cient[ií]ficos?|investigadores|seg[uú]n|se estima|estad[ií]sticas?)\b', 'en': r'\b(stud(?:y|ies)|research|scientists?|researchers|according to|an estimated|statistics)\b'}

def sentences(t): return [s.strip() for s in re.split(r'(?<=[.?!…])\s+', t) if s.strip()]
def figures(s): return re.findall(r'\d[\d.,]*', s)

def detect_lang(t):
    es = len(re.findall(r'\b(el|la|los|las|que|de|y|en|un|una|es|por|para|con)\b', t.lower())); en = len(re.findall(r'\b(the|of|and|to|in|a|is|that|it|for|with|on)\b', t.lower()))
    # portugués: solo con palabras que no existen en castellano ni en inglés, así es y en siguen igual
    pt = len(re.findall(r'\b(n[aã]o|voc[eê]s?|uma|umas|das|ao|aos|é|s[aã]o|isso|isto|tamb[eé]m|muito|muita|mais|ent[aã]o|pra|depois|at[eé]|ainda|ele|ela|eles|elas|n[oó]s|com|em|nas|pelo|pela|seu|sua)\b', t.lower())) + len(re.findall(r'[ãõ]|ç[aãoõu]', t.lower()))
    if pt >= 3 and pt >= es / 2 and not re.search(r'[ñ¿¡]', t): return 'pt'
    return 'es' if es >= en else 'en'

def check(raw, lang=None, speed=1.10, sources=None, hooks=None, need_sources=True):
    clean = re.sub(r'\s+', ' ', TAG.sub(' ', raw)).strip()
    lang = lang if lang in E else detect_lang(clean)
    words = clean.split(); secs = len(words) / (WPS_AT_1 * speed)
    r = {'lang': lang, 'words': len(words), 'chars_with_tags': len(re.sub(r'\s+', ' ', raw).strip()), 'seconds': round(secs, 1), 'errors': [], 'warnings': []}
    low = clean.lower()
    sents = sentences(clean)
    def locate(a): return clean[max(0, a - 25):a + 55]
    for rx, why in E[lang]:
        for m in re.finditer(rx, low):
            r['errors'].append({'kind': 'ai-pattern', 'why': why, 'at': locate(m.start())})
    # rhetorical two-word question followed by the answer
    for i, s in enumerate(sents[:-1]):
        if s.endswith('?') and len(s.split()) <= 3 and len(s.split()) >= 1 and not re.search(r'^(¿)?(por qu[eé]|c[oó]mo|why|how)\b', s.lower()):
            r['warnings'].append({'kind': 'rhetorical', 'why': 'Very short question answered right away. Keep it only if a person would really ask it.', 'at': s + ' ' + sents[i + 1][:40]})
    # reflex triplets
    for m in re.finditer(TRIPLET[lang], clean):
        a = [len(g.split()) for g in m.groups()]
        if max(a) <= 2: r['warnings'].append({'kind': 'triplet', 'why': 'List of three. Fine if there really are three things; not as a reflex.', 'at': m.group(0)})
    # slogan fragments
    run = 0
    for s in sents:
        run = run + 1 if len(s.split()) <= 3 else 0
        if run == 2: r['errors'].append({'kind': 'ai-pattern', 'why': 'Slogan fragments in a row ("Five ships. Two hundred men."). Join them into a sentence.', 'at': s}); break
    # uniform length
    L = [len(s.split()) for s in sents]
    if len(L) >= 5:
        m = sum(L) / len(L); sd = (sum((x - m) ** 2 for x in L) / len(L)) ** 0.5
        if sd / max(m, 1) < 0.3: r['warnings'].append({'kind': 'rhythm', 'why': f'Sentences of similar length (average {m:.0f} words, spread {sd:.1f}). People vary a lot more.', 'at': ''})
    # length
    if secs < 30 or secs > 50: r['warnings'].append({'kind': 'length', 'why': f'About {secs:.0f} s, outside 30-50 s. Fine only if the user or the story asks for it.', 'at': ''})
    # ending
    if sents and re.search(SIGNOFF[lang], sents[-1].lower()): r['warnings'].append({'kind': 'signoff', 'why': 'The last line asks for something. Default is to pay off and stop, unless the user or the channel bible wants a close.', 'at': sents[-1][:80]})
    # health / money
    va, topic = ADVICE[lang]
    for s in sents:
        ls = s.lower()
        if re.search(va, ls) and re.search(topic, ls):
            r['errors'].append({'kind': 'advice', 'why': 'Reads like advice on health or money. Explain how it works; never tell the viewer what to take, buy or do.', 'at': s[:110]})
    # factual claims need a source
    src = sources or ''
    src_figs = set(x.rstrip('.,') for x in figures(src)); src_low = src.lower()
    claims = []
    for s in sents:
        ls = s.lower(); fig = [x.rstrip('.,') for x in figures(s)]
        if not (fig or re.search(NUMWORD[lang], ls) or re.search(CLAIMW[lang], ls)): continue
        hit = bool(fig) and all(f in src_figs for f in fig)
        if not hit and not fig and src:
            toks = [w for w in re.findall(r'\w{5,}', ls)]
            hit = bool(toks) and sum(t in src_low for t in toks) / len(toks) >= 0.5
        claims.append({'claim': s[:120], 'sourced': hit})
    r['claims'] = claims
    missing = [c for c in claims if not c['sourced']]
    if need_sources:
        for c in missing: r['errors'].append({'kind': 'no-source', 'why': 'Factual claim with no line in sources.md.', 'at': c['claim']})
    if src:
        for line in src.splitlines():
            if line.strip().startswith('- ') and '|' in line and not line.split('|', 1)[1].strip():
                r['errors'].append({'kind': 'no-source', 'why': 'A sources.md line has no URL or reference.', 'at': line.strip()[:100]})
    # hooks
    if hooks is not None:
        hl = [l for l in hooks.splitlines() if l.strip().startswith('- ')]
        chosen = [l for l in hl if l.strip().startswith('- *')]
        r['hooks'] = len(hl); r['hooks_chosen'] = len(chosen)
        if len(hl) < 10: r['warnings'].append({'kind': 'hooks', 'why': f'{len(hl)} hooks in hooks.md. Write ten.', 'at': ''})
        if len(chosen) != 3: r['warnings'].append({'kind': 'hooks', 'why': f'{len(chosen)} hooks marked with "*". Choose three to test.', 'at': ''})
    return r

def show(r, title=''):
    print(f'{title}{"  " if title else ""}{r["lang"]} · {r["words"]} words · {r["chars_with_tags"]} characters with tags · about {r["seconds"]} s')
    print(f'  voice cost: approximately {r["chars_with_tags"]} credits (approx. 1 credit per character)')
    for k, lab in [('errors', 'ERROR'), ('warnings', 'warn ')]:
        for e in r[k]: print(f'  {lab} [{e["kind"]}] {e["why"]}' + (f'\n         «{e["at"]}»' if e['at'] else ''))
    if 'claims' in r:
        ok = sum(c['sourced'] for c in r['claims'])
        print(f'  factual claims spotted: {len(r["claims"])}, with a source: {ok}')
    if 'hooks' in r: print(f'  hooks: {r["hooks"]}, chosen: {r["hooks_chosen"]}')
    print('  ' + ('PASS' if not r['errors'] else f'{len(r["errors"])} error(s): fix before generating voice'))

def md_blocks(text):
    out, head, lang, buf = [], '', None, []
    def flush():
        nonlocal buf
        if lang and ''.join(buf).strip(): out.append((head, lang, '\n'.join(buf).strip()))
        buf = []
    for line in text.splitlines():
        if line.startswith('#'):
            flush(); lang = None; head = line.lstrip('# ').strip(); continue
        if line.strip() in ('---',): flush(); lang = None; continue
        m = re.fullmatch(r'\*\*(Castellano|Spanish|Español|English|Português|Portugues|Portuguese)\*\*', line.strip())
        if m: flush(); lang = 'en' if m.group(1) == 'English' else 'pt' if m.group(1).startswith('Portu') else 'es'; continue
        if line.startswith('**') and lang: flush(); lang = None; continue
        if lang: buf.append(line)
    flush()
    return out

def main():
    a = [x for i, x in enumerate(sys.argv[1:]) if not x.startswith('--') and sys.argv[i] not in ('--lang', '--speed', '--sources', '--hooks', '--md')]
    speed = float(opt('speed', 1.10)); as_json = '--json' in sys.argv
    if '--md' in sys.argv:
        t = Path(opt('md')).read_text()
        m = re.search(r'^## (?:Fuentes|Sources)\s*$(.*?)(?=^## |\Z)', t, re.S | re.M)
        pool = m.group(1) if m else ''
        results = []
        for head, lang, body in md_blocks(t):
            results.append((head, check(body, lang, speed, pool, None, need_sources=bool(pool))))
        if as_json: print(json.dumps([dict(r, title=h) for h, r in results], ensure_ascii=False, indent=1))
        else:
            for h, r in results: show(r, h)
            print(f'\n{len(results)} scripts, {sum(1 for _, r in results if not r["errors"])} pass, {sum(len(r["errors"]) for _, r in results)} errors, {sum(len(r["warnings"]) for _, r in results)} warnings')
        sys.exit(3 if any(r['errors'] for _, r in results) else 0)
    if not a: print(__doc__); sys.exit(1)
    p = Path(a[0])
    script = p / 'script.txt' if p.is_dir() else p
    if not script.exists(): sys.exit(f'guion: no script at {script}')
    base = script.parent
    sp = Path(opt('sources', base / 'sources.md')); hp = Path(opt('hooks', base / 'hooks.md'))
    r = check(script.read_text(), opt('lang'), speed, sp.read_text() if sp.exists() else '', hp.read_text() if hp.exists() else '')
    if as_json: print(json.dumps(r, ensure_ascii=False, indent=1))
    else: show(r, script.name)
    sys.exit(3 if r['errors'] else 0)

if __name__ == '__main__': main()
