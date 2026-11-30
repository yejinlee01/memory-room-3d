import { readFile, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const dist = new URL('./dist/', import.meta.url);
const html = await readFile(new URL('index.html', dist), 'utf8');
const assets = await readdir(new URL('assets/', dist));
const cssName = assets.find(name => name.endsWith('.css'));
const jsName = assets.find(name => name.endsWith('.js'));
if (!cssName || !jsName) throw new Error('Vite build assets are missing. Run pnpm build first.');
const css = await readFile(new URL(`assets/${cssName}`, dist), 'utf8');
const js = await readFile(new URL(`assets/${jsName}`, dist), 'utf8');
if (/\bimport\s*(?:\(|["'{*])/.test(js)) throw new Error('JavaScript still contains imports; cannot make a standalone HTML file.');
const output = html
  .replace(/\s*<script type="module" crossorigin src="\/assets\/[^\"]+"><\/script>/, '')
  .replace(/\s*<link rel="stylesheet" crossorigin href="\/assets\/[^\"]+">/, '')
  .replace('</head>', () => `<style>${css}</style>\n  </head>`)
  .replace('</body>', () => `<script>${js.replaceAll('</script', '<\\/script')}</script>\n  </body>`);
if (output.includes('src="/assets/') || output.includes('href="/assets/')) throw new Error('Standalone file still references external assets.');
const target = new URL('./The-Memory-Room.html', import.meta.url);
await writeFile(target, output, 'utf8');
console.log(`Created ${join(target.pathname, '')} (${Math.round(Buffer.byteLength(output)/1024)} KB)`);
