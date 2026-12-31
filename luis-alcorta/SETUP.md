# Instalación a mano

Lo normal es pedírselo a tu IA: en Claude Code, arrastra el ZIP y di "instala esto"; en Codex, descomprímelo, abre la carpeta y di "instala esto". Si prefieres hacerlo tú, en una Mac (en **Codex**, cambia `~/.claude/skills` por `~/.agents/skills` en las líneas de abajo):

```
brew install node ffmpeg python
mkdir -p ~/.claude/skills
unzip -o luis-alcorta.zip "luis-alcorta/*" -d ~/.claude/skills/
cd ~/.claude/skills/luis-alcorta
npm install
npm run browser
npm run python
node tools/doctor.mjs
```

`npm run browser` baja un navegador privado de unos 100 MB y `npm run python` crea un Python privado dentro de la skill. Tu navegador y tu Python no se tocan.

## Voz

1. Crea una clave en https://elevenlabs.io/app/settings/api-keys con permisos de Text to Speech y Voices.
2. Pídele a tu IA: "ábreme el archivo de la clave". Ella crea el archivo `~/.config/luis-alcorta/elevenlabs.key` (en Windows: `C:\Users\<tu usuario>\.config\luis-alcorta\elevenlabs.key`) y lo abre en el Bloc de notas o en TextEdit. Pega la clave en una sola línea, guarda y cierra. No la pegues en el chat.
3. Pídele a tu IA: "ayúdame a elegir una voz".

Revisa los términos de tu plan: definen si puedes usar la voz con fines comerciales, y los planes gratis pueden no permitirlo.

¿Tu propia grabación? Di "usa mi audio". Para sacar los tiempos de cada palabra hace falta Whisper: `.venv/bin/python3 -m pip install faster-whisper`.

## Problemas

- El navegador falla: `npm run browser` otra vez.
- No encuentra ffmpeg recién instalado: cierra y abre la terminal.
- ElevenLabs da 401: la clave está mal o no te quedan créditos.
- El ventilador suena fuerte: es normal en el render final.
- En Codex, un comando falla con "Operation not permitted" o sin internet: es la protección de Codex. Pídele que lo corra de nuevo y apruébalo.
- En Codex, `$luis-alcorta` no aparece: cierra y abre Codex. Las versiones viejas de Codex leen `~/.codex/skills`: copia la carpeta ahí también.

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
