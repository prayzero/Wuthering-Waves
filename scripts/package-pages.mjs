import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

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

// The two game archives own their schedules. The home cards carry the same
// windows in the exported HTML so they also expire while the user is offline.
const [template, wuwaData, nikkeData] = await Promise.all([
  readFile(path.join(root, 'games/index.html'), 'utf8'),
  readFile(path.join(root, 'js/data.js'), 'utf8'),
  readFile(path.join(nikke, 'recruitments.json'), 'utf8'),
]);
const { BANNERS, CHARACTERS } = vm.runInNewContext(wuwaData + '\n;({ BANNERS, CHARACTERS })');
const names = new Map(CHARACTERS.map(character => [character.id, character.name]));
const koreaDate = new Intl.DateTimeFormat('ko-KR', {
  timeZone: 'Asia/Seoul', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
});

function pickupRow(label, from, through, lastUnitMs, showSeconds = false) {
  const start = Date.parse(from);
  const end = Date.parse(through);
  if (!label || !Number.isFinite(start) || !Number.isFinite(end) || start > end) throw new Error('픽업 기간 또는 이름 오류: ' + label);
  const parts = Object.fromEntries(koreaDate.formatToParts(end).map(part => [part.type, part.value]));
  const seconds = showSeconds ? ':' + parts.second : '';
  const shortEnd = parts.month + '.' + parts.day + ' ' + parts.hour + ':' + parts.minute + seconds;
  const name = label.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  return '<span class="card-pickup" data-start="' + start + '" data-until="' + (end + lastUnitMs) + '" hidden><span>' + name +
    '</span><time title="한국시간" datetime="' + new Date(end).toISOString() + '">' + shortEnd + '까지</time></span>';
}

const wuwaRows = BANNERS.filter(b => !b.announced && !b.leaked && b.sourceUrl && (b.startAt || b.confirmedLiveAt) && b.endAt).map(b => {
  const characters = [...b.pickup, ...b.rerun].map(id => {
    if (!names.has(id)) throw new Error('알 수 없는 픽업 공명자: ' + id);
    return names.get(id);
  });
  const title = b.phase === '선택형' ? '선택 튜닝' : characters.join(' · ') + ' 픽업';
  return pickupRow(title, b.startAt || b.confirmedLiveAt, b.endAt, 1);
});
const nikkeRows = JSON.parse(nikkeData).banners.filter(b => (b.startsAt || b.activeConfirmedAt) && b.endsAt)
  .map(b => pickupRow(b.nameKo + ' 모집', b.startsAt || b.activeConfirmedAt, b.endsAt, 1000, b.endPrecision !== 'minute'));
const hubHtml = template.replace('<!-- wuwa-pickups -->', () => wuwaRows.join(''))
  .replace('<!-- nikke-pickups -->', () => nikkeRows.join(''));
await mkdir(output, { recursive: true });
await writeFile(path.join(output, 'index.html'), hubHtml);
for (const name of ['hub.css', 'hub.js']) await copy('games/' + name, name);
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
