/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Shared headless browser for every engine. Uses Playwright's own Chromium (installed by `npm run browser`),
// or CHROME_PATH if set. GPU flags per platform so three.js scenes render with WebGL everywhere.
import os from 'node:os';

export function chromeArgs() {
  const p = os.platform();
  const a = ['--allow-file-access-from-files', '--enable-gpu-rasterization', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'];
  if (p === 'darwin') a.push('--use-angle=metal');
  else if (p === 'win32') a.push('--use-angle=d3d11');
  else a.push('--use-angle=swiftshader');      // Linux / no GPU: software GL (slower, still correct)
  return a;
}

// Codex on Mac runs commands in a sandbox where Chromium can't start at all (tested: macOS blocks its mach ports),
// and where the frame server can't open its local port. Stop with one clear line instead of a crash.
export function codexSandboxStop(what = 'Drawing frames') {
  if (process.env.CODEX_SANDBOX === 'seatbelt')
    throw new Error(`CODEX SANDBOX: ${what} needs the private browser, which can't start inside Codex's sandbox. ` +
      'Run this exact same command again with escalated permissions (the user approves it in Codex). Nothing is broken.');
}

export async function launch() {
  codexSandboxStop();
  let chromium;
  try { ({ chromium } = await import('playwright')); }
  catch { throw new Error('Playwright is not installed. Run `npm install` inside the skill folder (see SETUP.md).'); }
  const opts = { args: chromeArgs() };
  if (process.env.CHROME_PATH) opts.executablePath = process.env.CHROME_PATH;
  try { return await chromium.launch(opts); }
  catch (e) {
    if (/Executable doesn't exist|browserType.launch/.test(e.message))
      throw new Error('Headless Chromium is missing. Run `npm run browser` inside the skill folder (one-time, ~100 MB).\n' + e.message.split('\n')[0]);
    throw e;
  }
}
