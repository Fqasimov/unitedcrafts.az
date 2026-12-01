// Renders the opening film into the site's public/intro folder: an H.264 MP4
// for Safari, a VP9 WebM for everything else, and a still for the poster.
// Run with `npm run render` from this folder after editing src/Intro.tsx.
import {bundle} from '@remotion/bundler';
import {renderMedia, renderStill, selectComposition} from '@remotion/renderer';
import {mkdir} from 'node:fs/promises';
import path from 'node:path';

const OUT = path.resolve('../public/intro');
await mkdir(OUT, {recursive: true});

// use a local Chromium when one is provided (CI, sandboxes without downloads)
const browserExecutable = process.env.REMOTION_CHROMIUM || null;

const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const composition = await selectComposition({serveUrl, id: 'Intro', browserExecutable});

await renderMedia({
  composition,
  serveUrl,
  browserExecutable,
  codec: 'h264',
  crf: 20,
  pixelFormat: 'yuv420p',
  outputLocation: path.join(OUT, 'intro.mp4'),
});
await renderMedia({
  composition,
  serveUrl,
  browserExecutable,
  codec: 'vp9',
  crf: 32,
  outputLocation: path.join(OUT, 'intro.webm'),
});
await renderStill({
  composition,
  serveUrl,
  browserExecutable,
  frame: 0,
  output: path.join(OUT, 'poster.png'),
});
console.log('rendered to', OUT);
