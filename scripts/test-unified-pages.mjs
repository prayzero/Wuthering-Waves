import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(new URL('../nikke/package.json', import.meta.url))('playwright-core');
const artifact = fileURLToPath(new URL('../.pages/', import.meta.url));
const base = new URL('https://prayzero.github.io/Wuthering-Waves/');
const live = process.argv.includes('--live');
const keys = { wuwa: 'wuwa-planner-v1', nikke: 'nikke-overload-archive:roster:v1' };
const types = {
  '.css': 'text/css', '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json',
  '.png': 'image/png', '.webp': 'image/webp', '.ico': 'image/x-icon', '.svg': 'image/svg+xml', '.woff2': 'font/woff2',
  '.webmanifest': 'application/manifest+json',
};

// Work from the exported artifact, with the same origin and path as GitHub Pages.
// Only external artwork is stubbed. Any request to the retired site is an error.
const issues = [];
async function serve(route) {
  const request = route.request();
  const url = new URL(request.url());
  if (url.origin !== base.origin) {
    if (request.resourceType() === 'image') return route.fulfill({
      contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="2" height="2"/>',
    });
    issues.push('Unexpected external resource: ' + url.href);
    return route.abort();
  }
  if (!url.pathname.startsWith(base.pathname)) {
    issues.push('Resource outside unified deployment: ' + url.pathname);
    return route.fulfill({ status: 404, body: 'Project path required' });
  }
  if (live) return route.continue({ headers: { ...request.headers(), 'cache-control': 'no-cache' } });
  const relative = decodeURIComponent(url.pathname.slice(base.pathname.length));
  const file = path.resolve(artifact, relative, url.pathname.endsWith('/') ? 'index.html' : '');
  assert.ok(file.startsWith(path.resolve(artifact) + path.sep));
  let body;
  try { body = await readFile(file); } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    return route.fulfill({ status: 404, body: 'Missing from unified artifact' });
  }
  return route.fulfill({ body, contentType: types[path.extname(file)] ?? 'application/octet-stream' });
}

async function findChrome() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  for (const candidate of [
    'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/usr/bin/chromium',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ]) {
    try { await access(candidate); return candidate; } catch { /* Check the next installation. */ }
  }
  throw new Error('Chrome not found. Set CHROME_PATH to an installed Chrome/Chromium executable.');
}

async function checkLayout(scope) {
  const layout = await scope.evaluate(() => {
    const root = document.documentElement;
    const styles = getComputedStyle(root);
    return {
      width: innerWidth, contentWidth: root.scrollWidth,
      sharedCss: Array.from(document.styleSheets).some(s => s.href && new URL(s.href).pathname.endsWith('/shared/theme.css')),
      background: styles.getPropertyValue('--ui-bg').trim().toLowerCase(),
      accent: styles.getPropertyValue('--ui-accent').trim().toLowerCase(),
    };
  });
  assert.ok(layout.sharedCss, 'Shared theme missing from ' + scope.url());
  assert.ok(layout.background && layout.accent, 'Shared color tokens missing from ' + scope.url());
  assert.ok(layout.contentWidth <= layout.width + 1, 'Horizontal overflow: ' + JSON.stringify(layout));
  return [layout.background, layout.accent];
}

const browser = await chromium.launch({ executablePath: await findChrome(), headless: true });
try {
  // Both archives previously saved to this origin under separate, path-independent keys.
  const context = await browser.newContext({
    viewport: { width: 320, height: 800 }, locale: 'ko-KR', serviceWorkers: 'block',
    storageState: { cookies: [], origins: [{ origin: base.origin, localStorage: [
      { name: keys.wuwa, value: JSON.stringify({ schemaVersion: 10, owned: { jiyan: true },
        characterProgress: { jiyan: { level90: true, sequence: 2, signatureWeapon: true } } }) },
      { name: keys.nikke, value: JSON.stringify({ version: 1, ownedIds: ['2536'] }) },
    ] }] },
  });
  context.setDefaultTimeout(15000);
  await context.route('**/*', serve);
  const page = await context.newPage();
  page.on('pageerror', e => issues.push(e.message));
  page.on('response', r => { if (r.status() >= 400) issues.push(r.status() + ' ' + r.url()); });
  page.on('requestfailed', request => {
    // A navigation may cancel outstanding images. Executable assets must complete.
    if (['script', 'stylesheet'].includes(request.resourceType()) && request.failure()?.errorText !== 'net::ERR_ABORTED') {
      issues.push('Failed to load ' + request.url());
    }
  });

  async function activeFrame(game) {
    await page.waitForURL(url => url.pathname === base.pathname && url.hash === '#' + game);
    const iframe = page.locator('iframe:visible');
    await page.locator('iframe[data-status="ready"]:visible').waitFor();
    // WuWa's tab bar is static HTML. The ownership buttons appear after app.js
    // has attached the tab handlers and rendered the saved characters.
    const ready = game === 'wuwa' ? '#roster-grid [data-toggle-own]' : '#roster';
    await iframe.contentFrame().locator(ready).first().waitFor({ state: 'attached' });
    const frame = await (await iframe.elementHandle()).contentFrame();
    const url = new URL(frame.url());
    assert.equal(url.origin, base.origin);
    assert.ok([base.pathname + game + '/', base.pathname + game + '/index.html'].includes(url.pathname), url.href);
    return frame;
  }
  const goto = relative => page.goto(new URL(relative, base).href, { waitUntil: 'domcontentloaded' });
  await goto('./');
  const commonColors = await checkLayout(page);
  for (const cover of await page.locator('.card-cover img').all()) {
    await cover.evaluate(img => img.decode());
  }
  assert.equal(await page.locator('.gamebar:visible').count(), 1);
  const select = game => page.locator('.gamebar a[href$="#' + game + '"]:visible').first().click();
  await select('wuwa');
  let frame = await activeFrame('wuwa');
  await frame.locator('[data-tab="roster"]').click();
  await frame.locator('#tab-roster').waitFor({ state: 'visible' });
  assert.equal(await frame.locator('[data-toggle-own="jiyan"]').getAttribute('aria-pressed'), 'true');
  await frame.locator('[data-toggle-own="verina"]').click();
  assert.deepEqual(await checkLayout(frame), commonColors);
  await select('nikke');
  frame = await activeFrame('nikke');
  await frame.getByRole('button', { name: '2B 보유 해제', exact: true }).waitFor();
  await frame.getByRole('searchbox', { name: '니케 이름 검색' }).fill('2B');
  await frame.getByRole('button', { name: '2B 보유 해제', exact: true }).waitFor();
  await frame.getByRole('searchbox', { name: '니케 이름 검색' }).fill('A2');
  await frame.getByRole('button', { name: 'A2 보유 등록', exact: true }).click();
  await frame.getByRole('button', { name: 'A2 보유 해제', exact: true }).waitFor();
  assert.deepEqual(await checkLayout(frame), commonColors);
  await page.goBack();
  await activeFrame('wuwa');
  // Old hub bookmarks retain their selected game after the move to the project root.
  await goto('games/#nikke');
  await activeFrame('nikke');
  await page.reload({ waitUntil: 'domcontentloaded' });
  await activeFrame('nikke');
  await page.setViewportSize({ width: 1440, height: 900 });
  const navColors = () => page.locator('.gamebar:visible').evaluate(nav => {
    const style = getComputedStyle(nav);
    return [style.backgroundColor, style.color];
  });
  const sharedNavColors = await navColors();
  for (const game of ['wuwa', 'nikke']) {
    await goto(game + '/');
    await page.locator(game === 'wuwa' ? '#tabs' : '#roster').waitFor({ state: 'attached' });
    assert.deepEqual(await checkLayout(page), commonColors);
    assert.deepEqual(await navColors(), sharedNavColors, 'Inconsistent game navigation colors: ' + game);
    const other = game === 'wuwa' ? 'nikke' : 'wuwa';
    await select(other);
    await activeFrame(other);
  }
  const [wuwa, nikke] = await page.evaluate(({ wuwa, nikke }) =>
    [wuwa, nikke].map(key => JSON.parse(localStorage.getItem(key))), keys);
  assert.ok(wuwa.owned.jiyan && wuwa.owned.verina);
  assert.equal(wuwa.characterProgress.jiyan.sequence, 2);
  assert.equal(wuwa.characterProgress.jiyan.signatureWeapon, true);
  assert.equal(wuwa.characterProgress.jiyan.level90, true);
  assert.deepEqual(nikke.ownedIds.sort(), ['2536', '2538']);
  assert.deepEqual(issues, []);
  await page.close();

  // An HTTP 200 shell with a missing game bundle must offer a working retry.
  const failurePage = await context.newPage();
  for (const game of ['wuwa', 'nikke']) {
    const gameRoute = new URL(game + '/', base).href;
    await failurePage.route(gameRoute, route => route.fulfill({
      contentType: 'text/html', body: game === 'wuwa' ? '<nav id="tabs" inert></nav>' : '<div id="roster"></div>',
    }));
    await failurePage.goto(new URL('#' + game, base).href);
    await failurePage.locator('#retry:visible').waitFor({ timeout: 20000 });
    await failurePage.unroute(gameRoute);
    await failurePage.locator('#retry').click();
    await failurePage.locator('iframe[data-status="ready"]:visible').waitFor();
    assert.equal(await failurePage.locator('#load-status').isHidden(), true);
  }
  await failurePage.close();
  const timedContext = await browser.newContext({ locale: 'ko-KR', timezoneId: 'America/New_York', serviceWorkers: 'block' });
  await timedContext.route('**/*', serve);
  const timedPage = await timedContext.newPage();
  await timedPage.clock.install({ time: new Date('2026-11-29T12:00:00+09:00') });
  await timedPage.goto(base.href);
  const regular = timedPage.locator('.wuwa .card-pickup').filter({ hasText: '릴리 · 시그리카 · 구원' });
  const choice = timedPage.locator('.wuwa .card-pickup').filter({ hasText: '선택 튜닝' });
  const secondPhase = timedPage.locator('.wuwa .card-pickup').filter({ hasText: '양양 · 현령' });
  const sky = timedPage.locator('.nikke .card-pickup').filter({ hasText: '스카이' });
  for (const row of [regular, choice, sky]) await row.waitFor({ state: 'visible' });
  assert.match(await regular.innerText(), /12\.3 10:59까지/);
  assert.match(await sky.innerText(), /12\.3 04:59:59까지/);
  // Keep the home open across each Korean closing time. No reload should be needed.
  await timedPage.clock.fastForward(Date.parse('2026-12-03T05:00:01+09:00') - await timedPage.evaluate(() => Date.now()));
  await sky.waitFor({ state: 'hidden' });
  assert.ok(await regular.isVisible());
  await timedPage.clock.fastForward(Date.parse('2026-12-03T11:00:01+09:00') - await timedPage.evaluate(() => Date.now()));
  await regular.waitFor({ state: 'hidden' });
  await secondPhase.waitFor({ state: 'visible' });
  assert.ok(await choice.isVisible());
  await timedPage.clock.fastForward(Date.parse('2026-12-21T13:00:01+09:00') - await timedPage.evaluate(() => Date.now()));
  await choice.waitFor({ state: 'hidden' });
  await secondPhase.waitFor({ state: 'hidden' });
  assert.match(await timedPage.locator('.nikke .card-pickup:visible').innerText(), /키리[\s\S]*12\.31 23:59까지/);
  await timedContext.close();
  assert.deepEqual(issues, []);
  console.log('Unified Pages passed: game switching, saved rosters, shared theme, mobile layout, old hub bookmarks and single-project assets.');
} finally {
  await browser.close();
}
