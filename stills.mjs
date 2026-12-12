import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
const BX = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const root = process.argv[2];
const serveUrl = await bundle({entryPoint: path.join(root, 'src/index.ts')});
const frames = process.argv[3] ? process.argv[3].split(',').map(Number) : [30, 170, 325, 500, 680, 895, 1135, 1300];
for (const id of (process.argv[4] ?? 'RoteiroB,RoteiroE').split(',')) {
  const composition = await selectComposition({serveUrl, id, browserExecutable: BX});
  for (const f of frames) {
    await renderStill({composition, serveUrl, browserExecutable: BX, frame: f, output: path.join(root, `out/storyboard/${id}-${String(f).padStart(4,'0')}.png`)});
    console.log(id, f);
  }
}
