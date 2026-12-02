import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const scope = 'https://example.test/subgame/wuwa/';
const listeners = new Map();
const deleted = [];
const stores = new Map();
const writes = [];
let fetched = 0;
let fetchImpl = async () => { throw new Error('offline'); };

const requestKey = request => typeof request === 'string' ? request : request.url;
const cacheFor = name => {
  if (!stores.has(name)) stores.set(name, new Map());
  const entries = stores.get(name);
  return {
    async addAll(files) { files.forEach(file => entries.set(file, { shell: true, url: file })); },
    async match(request) { return entries.get(requestKey(request)); },
    async put(request, response) {
      await new Promise(resolve => setTimeout(resolve, 5));
      entries.set(requestKey(request), response);
      writes.push({ cache: name, request: requestKey(request) });
    },
  };
};

const context = vm.createContext({
  URL,
  Response,
  location: { origin: 'https://example.test' },
  setTimeout,
  fetch: async request => { fetched += 1; return fetchImpl(request); },
  caches: {
    async open(name) { return cacheFor(name); },
    async keys() { return ['other-app-v1', 'wuwa-planner-v32', 'wuwa-toolkit-planner-v1', 'wuwa-toolkit-planner-v2', 'wuwa-toolkit-planner-v3', 'wuwa-toolkit-planner-v4', 'wuwa-toolkit-planner-images-v1']; },
    async delete(name) { deleted.push(name); stores.delete(name); return true; },
  },
  self: {
    registration: { scope },
    addEventListener(type, listener) { listeners.set(type, listener); },
    async skipWaiting() {},
    clients: { async claim() {} },
  },
});

vm.runInContext(fs.readFileSync(path.join(root, 'sw.js'), 'utf8'), context, { filename: 'sw.js' });

async function dispatchLifecycle(type) {
  let pending;
  listeners.get(type)({ waitUntil(promise) { pending = promise; } });
  await pending;
}

async function dispatchFetch(request) {
  let response;
  listeners.get('fetch')({ request, respondWith(promise) { response = promise; } });
  return response ? response : null;
}

await dispatchLifecycle('install');
const shell = stores.get('wuwa-toolkit-planner-v4');
assert(shell?.has('./index.html'), '설치 시 앱 셸을 캐시해야 합니다.');
assert(shell?.has('./js/app.js'), '설치 시 앱 로직을 캐시해야 합니다.');
assert(shell?.has('./manifest.webmanifest'), '설치 시 앱 매니페스트를 캐시해야 합니다.');
for (const asset of ['css/style.css', 'css/recommendations.css', 'js/data.js', 'js/teams.js', 'js/optimizer.js', 'js/app.js', 'js/recommendations.js', 'js/progress.js', 'css/progress.css']) {
  assert(shell?.has(`./${asset}?v=36`), '새 UI의 버전별 자산도 오프라인 캐시에 포함해야 합니다.');
}
assert(shell.has('../shared/theme.css'), '공통 테마는 명조에서 오프라인으로 제공해야 합니다.');

await dispatchLifecycle('activate');
assert.deepEqual(deleted, ['wuwa-toolkit-planner-v1', 'wuwa-toolkit-planner-v2', 'wuwa-toolkit-planner-v3'], '자체 구버전 캐시만 삭제해야 합니다.');

const opaqueImage = { ok: false, type: 'opaque', clone() { return this; } };
fetchImpl = async () => opaqueImage;
const imageResponse = await dispatchFetch({
  url: 'https://cdn.example.test/character.png', method: 'GET', destination: 'image', mode: 'no-cors',
});
assert.equal(imageResponse, opaqueImage, '외부 이미지 응답을 반환해야 합니다.');
assert(writes.some(write => write.cache === 'wuwa-toolkit-planner-images-v1'), 'opaque 외부 이미지를 전용 캐시에 저장해야 합니다.');

const networkCss = { ok: true, type: 'basic', clone() { return this; } };
fetchImpl = async () => networkCss;
const cssRequest = { url: scope + 'css/style.css', method: 'GET', destination: 'style', mode: 'cors' };
assert.equal(await dispatchFetch(cssRequest), networkCss, '같은 출처 네트워크 응답을 반환해야 합니다.');
assert(writes.some(write => write.cache === 'wuwa-toolkit-planner-v4' && write.request === cssRequest.url),
  '같은 출처 정상 응답을 현재 셸 캐시에 저장해야 합니다.');

const cachedJs = { ok: true, type: 'basic', cached: true };
stores.get('wuwa-toolkit-planner-v4').set(scope + 'js/app.js', cachedJs);
fetchImpl = async () => { throw new Error('offline'); };
const themeUrl = new URL('../shared/theme.css', scope).href;
const cachedTheme = { ok: true, type: 'basic', cached: true };
shell.set(themeUrl, cachedTheme);
assert.equal(await dispatchFetch({ url: themeUrl, method: 'GET', destination: 'style', mode: 'cors' }), cachedTheme);
const jsResponse = await dispatchFetch({
  url: scope + 'js/app.js', method: 'GET', destination: 'script', mode: 'cors',
});
assert.equal(jsResponse, cachedJs, '오프라인에서는 현재 셸 캐시의 자산을 반환해야 합니다.');

const beforeNonImage = fetched;
const ignored = await dispatchFetch({
  url: 'https://api.example.test/data', method: 'GET', destination: '', mode: 'cors',
});
assert.equal(ignored, null, '외부 비이미지 요청을 가로채지 않아야 합니다.');
assert.equal(fetched, beforeNonImage, '외부 비이미지 요청에 서비스 워커 fetch를 호출하지 않아야 합니다.');

const navigate = url => dispatchFetch({ url, method: 'GET', destination: 'document', mode: 'navigate' });
assert.equal((await navigate(scope + 'index.html?test=offline')).url, './index.html');
assert.equal((await navigate(scope + 'missing.html')).type, 'error');
const beforeSibling = fetched;
assert.equal(await navigate('https://example.test/subgame/nikke/'), null, '다른 게임 탐색에 명조의 오프라인 문서를 반환하지 않음');
assert.equal(await dispatchFetch({ url: 'https://example.test/subgame/nikke/icon.png', method: 'GET', destination: 'image' }), null);
assert.equal(fetched, beforeSibling, '같은 출처의 다른 프로젝트 요청을 캐시하지 않음');

// Chromium can pass the fragment in a navigation FetchEvent even though the
// cached document URL has no fragment. Each hash route needs the same shell.
const hubScope = new URL('../', scope).href;
const hubCache = new Map();
const hubEvents = new Map();
const hub = vm.createContext({
  URL, Response, fetch: async () => { throw new Error('offline'); },
  self: {
    registration: { scope: hubScope }, skipWaiting() {},
    addEventListener(type, handler) { hubEvents.set(type, handler); },
  },
  caches: { open: async () => ({
    async addAll(paths) {
      for (const path of paths) {
        const url = new URL(path, hubScope).href;
        hubCache.set(url, { cachedUrl: url });
      }
    },
    async match(url) { return hubCache.get(url); },
  }) },
});
vm.runInContext(fs.readFileSync(path.join(root, 'pages/hub-sw.js'), 'utf8'), hub, { filename: 'hub-sw.js' });
let install;
hubEvents.get('install')({ waitUntil(promise) { install = promise; } });
await install;
for (const suffix of ['#home', '#wuwa', '?launch=installed#nikke', 'index.html#wuwa']) {
  const request = { url: hubScope + suffix, method: 'GET', mode: 'navigate' };
  let response;
  hubEvents.get('fetch')({ request, respondWith(promise) { response = promise; } });
  const expected = suffix.startsWith('index.html') ? hubScope + 'index.html' : hubScope;
  assert.equal((await response)?.cachedUrl, expected, '오프라인 통합 주소에서 캐시된 홈 문서를 반환해야 합니다: ' + suffix);
}

console.log('서비스 워커 테스트 통과: 캐시 격리, 저장 완료, 외부 이미지, 명조 및 통합 해시 경로 오프라인 폴백');
