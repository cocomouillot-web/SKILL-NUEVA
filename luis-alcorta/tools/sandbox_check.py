# Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
"""Codex runs commands in a sandbox that, by default, has no internet. When a tool needs the internet
(ElevenLabs, font downloads) and it's running inside that sandbox, stop with one clear line instead of a
confusing network error. Outside Codex, or with network allowed, this does nothing."""
import os, sys

def need_network(what='this command'):
    if os.environ.get('CODEX_SANDBOX_NETWORK_DISABLED') == '1':
        sys.exit(f'CODEX SANDBOX: {what} needs the internet, and Codex\'s sandbox has none. '
                 'Run this exact same command again with escalated permissions (the user approves it in Codex). Nothing is broken.')
