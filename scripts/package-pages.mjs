import { cp, mkdir, readFile, readdir, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = path.join(root, '.pages');
const nikke = path.join(root, 'nikke', 'dist', 'client');
const nikkeHtml = await readFile(path.join(nikke, 'index.html'), 'utf8');
if (!nikkeHtml.includes('id="roster"') || !nikkeHtml.includes('Content-Security-Policy')) {
  throw new Error('니케의 정적 빌드와 CSP 검사를 먼저 완료해 주세요.');
}

await rm(output, { recursive: true, force: true });
async function copy(source, destination) {
  const target = path.join(output, destination);
  await mkdir(path.dirname(target), { recursive: true });
  await cp(path.join(root, source), target, { recursive: true });
}

for (const name of ['index.html', 'hub.css', 'hub.js']) await copy('games/' + name, name);
for (const name of ['index.html', 'css', 'js', 'icons', 'manifest.webmanifest', 'sw.js']) await copy(name, 'wuwa/' + name);
await copy('shared', 'shared');
await copy('pages/hub-sw.js', 'sw.js');
await copy('pages/manifest.webmanifest', 'manifest.webmanifest');
await copy('pages/legacy-games.html', 'games/index.html');
await copy('.nojekyll', '.nojekyll');

for (const entry of await readdir(nikke, { withFileTypes: true })) {
  if (entry.name.startsWith('.') || entry.name.endsWith('-manifest.json')) continue;
  await copy('nikke/dist/client/' + entry.name, 'nikke/' + entry.name);
}
console.log('GitHub Pages 패키지 생성 완료: .pages/ (통합 홈, 명조, 니케)');
