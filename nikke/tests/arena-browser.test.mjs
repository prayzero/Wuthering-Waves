import assert from "node:assert/strict";
import { before, after, test } from "node:test";
import { access, readFile, mkdir } from "node:fs/promises";
import { join } from "node:path";
import { chromium } from "playwright-core";

// Exercise the production export in an isolated, headless browser context.
// All requests to the site's origin are fulfilled from local build files.
// No user profile, saved roster, visible browser window, or live site is edited.
const screenshotDir = process.env.NIKKE_QA_SCREENSHOT_DIR;
const output = new URL("../dist/client/", import.meta.url);
const roster = JSON.parse(await readFile(new URL("../app/roster.json", import.meta.url), "utf8"));
const catalog = JSON.parse(await readFile(new URL("../app/arena-presets.json", import.meta.url), "utf8"));
const calculationModel = JSON.parse(await readFile(new URL("../app/arena-model.json", import.meta.url), "utf8"));
const html = await readFile(new URL("index.html", output), "utf8");
const site = new URL(html.match(/rel="canonical" href="([^"]+)"/)?.[1] ?? "https://archive.test/");
const ownedKey = "nikke-overload-archive:roster:v1";
const favoriteKey = "nikke-overload-archive:arena:v1";
const fixtureNames = new Set(catalog.presets.filter(({ id }) =>
  ["scarlet-trina-rosanna", "sanis-noah-emilia", "cinderella-blanc-rapunzel"].includes(id)).flatMap(({ members }) => members));
const fixtureIds = roster.filter(({ name }) => fixtureNames.has(name)).map(({ id }) => id);
const mimeTypes = { ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".html": "text/html", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".ico": "image/x-icon" };
let browser;

before(async () => {
  const paths = [process.env.CHROME_PATH, "C:/Program Files/Google/Chrome/Application/chrome.exe", "/usr/bin/google-chrome", "/usr/bin/chromium"].filter(Boolean);
  let executablePath;
  for (const path of paths) { try { await access(path); executablePath = path; break; } catch { /* Try the next installed browser. */ } }
  if (!executablePath) throw new Error("Install Chrome/Chromium or set CHROME_PATH for internal browser tests");
  browser = await chromium.launch({ executablePath, headless: true });
  if (screenshotDir) await mkdir(screenshotDir, { recursive: true });
});
after(async () => { await browser?.close(); });

async function session(t, { owned = [], favoriteSave, blockSave = false, clipboardFails = false, viewport = { width: 1440, height: 1100 } } = {}) {
  const context = await browser.newContext({ viewport });
  t.after(() => context.close());
  const pageErrors = [];
  const page = await context.newPage();
  page.on("pageerror", (error) => pageErrors.push(error.message));
  t.after(() => assert.deepEqual(pageErrors, [], "No client runtime errors"));
  await context.route(`${site.origin}/**`, async (route) => {
    const pathname = decodeURIComponent(new URL(route.request().url()).pathname);
    if (pathname === new URL("../shared/theme.css", site).pathname) {
      return route.fulfill({ contentType: "text/css", body: await readFile(new URL("../../shared/theme.css", import.meta.url)) });
    }
    if (pathname === new URL("../shared/rapi.webp", site).pathname) {
      return route.fulfill({ contentType: "image/webp", body: await readFile(new URL("../../shared/rapi.webp", import.meta.url)) });
    }
    if (!pathname.startsWith(site.pathname)) return route.fulfill({ status: 404, body: "Unknown local asset" });
    const relative = pathname.slice(site.pathname.length) || "index.html";
    const file = new URL(relative, output);
    if (!file.href.startsWith(output.href)) return route.fulfill({ status: 403, body: "Invalid path" });
    try {
      const body = await readFile(file);
      const extension = relative.slice(relative.lastIndexOf("."));
      await route.fulfill({ status: 200, body, contentType: mimeTypes[extension] ?? "application/octet-stream" });
    } catch { await route.fulfill({ status: 404, body: "Missing local asset" }); }
  });
  await context.addInitScript(({ ownedKey, favoriteKey, owned, favoriteSave, blockSave, clipboardFails }) => {
    if (sessionStorage.getItem("fixture-ready") !== "yes") {
      localStorage.setItem(ownedKey, JSON.stringify({ version: 1, ownedIds: owned }));
      if (favoriteSave !== undefined) localStorage.setItem(favoriteKey, favoriteSave);
      sessionStorage.setItem("fixture-ready", "yes");
    }
    if (blockSave) Storage.prototype.setItem = () => { throw new Error("Storage disabled for test"); };
    if (clipboardFails) Object.defineProperty(navigator, "clipboard", { value: { writeText: async () => { throw new Error("Clipboard denied for test"); } } });
  }, { ownedKey, favoriteKey, owned, favoriteSave, blockSave, clipboardFails });
  await page.goto(site.href, { waitUntil: "domcontentloaded" });
  await page.locator('#roster[data-ready="true"]').waitFor({ state: "attached" });
  await page.locator(".arena-readiness small").filter({ hasText: /보유 \d+명/ }).waitFor();
  return page;
}

test("shared game navigation fits on mobile and hides inside the game hub", async (t) => {
  const page = await session(t, { viewport: { width: 320, height: 800 } });
  const nav = page.getByRole("navigation", { name: "게임 선택" });
  assert.equal(await nav.getByRole("link", { name: "니케" }).getAttribute("aria-current"), "page");
  assert.equal(await nav.getByRole("link", { name: "명조" }).getAttribute("href"), "../#wuwa");
  assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement)
    .getPropertyValue("--ui-accent").trim()), "#aeb9ff");
  assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement)
    .getPropertyValue("--nikke-accent").trim()), "#ffb596");
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
  const banner = page.locator(".workspace-art");
  assert.equal(await banner.isVisible(), false);
  assert.equal(await page.locator(".workspace-shortcuts a").evaluateAll(links => links.every(link => {
    const range = document.createRange();
    range.selectNodeContents(link);
    return range.getClientRects().length === 1;
  })), true);
  await page.setViewportSize({ width: 1200, height: 800 });
  await page.waitForFunction(() => document.querySelector(".workspace-art")?.naturalWidth === 430);
  assert.equal(await banner.isVisible(), true);
  await page.route("**/__test_game_hub__", route => route.fulfill({ contentType: "text/html", body: '<iframe src="' + site.href + '"></iframe>' }));
  await page.goto(new URL("/__test_game_hub__", site).href);
  const frame = page.frameLocator("iframe");
  await frame.locator(".arena-readiness small").filter({ hasText: /보유 \d+명/ }).waitFor();
  await frame.getByRole("heading", { name: "니케", exact: true }).waitFor();
  assert.equal(await frame.getByRole("navigation", { name: "게임 선택" }).count(), 0);
});

test("empty ownership prompts registration without invented teams", async (t) => {
  const page = await session(t);
  assert.equal(await page.locator(".arena-teams .arena-team").count(), 0);
  assert.match(await page.locator("#arena").innerText(), /먼저 보유 니케를 등록/);
  assert.equal(await page.locator(".arena-review").count(), 0);
});

test("Korean recruitment separates upcoming picks and expires them at the announced boundary", async (t) => {
  const page = await session(t, { viewport: { width: 320, height: 820 } });
  await page.clock.install({ time: new Date("2026-11-29T12:00:00+09:00") });
  await page.reload({ waitUntil: "domcontentloaded" });
  const current = page.locator(".recruitment__body");
  const scheduled = page.locator(".recruitment__upcoming");
  await current.getByText("스카이", { exact: true }).waitFor();
  assert.match(await current.innerText(), /12월 3일.*04:59:59/);
  assert.equal(await current.getByRole("link", { name: "공식 공지" }).getAttribute("href"),
    "https://game.naver.com/lounge/nikke/board/detail/8471158");
  assert.doesNotMatch(await current.innerText(), /홍련|브래디|키리/);
  await scheduled.locator("summary").click();
  assert.match(await scheduled.innerText(), /브래디 : 산타 슈톨렌/);
  assert.match(await scheduled.innerText(), /키리 : 블라인드 루돌프/);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
  await page.clock.pauseAt(new Date("2026-12-03T04:59:59+09:00"));
  assert.match(await current.innerText(), /스카이/);
  await page.clock.runFor(1000);
  await current.getByText("현재 확인된 모집이 없습니다.").waitFor();
  assert.match(await scheduled.innerText(), /개시 확인 대기/);
  await page.clock.setSystemTime(new Date("2026-12-10T05:00:00+09:00"));
  await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
  await current.getByText("키리 : 블라인드 루돌프", { exact: true }).waitFor();
  assert.doesNotMatch(await current.innerText(), /스카이|브래디/);
});

test("released Sky is searchable, can be owned and has sourced individual settings", async (t) => {
  const page = await session(t);
  await page.getByRole("searchbox").fill("스카이");
  await page.getByRole("button", { name: "스카이 보유 등록", exact: true }).click();
  await page.getByRole("button", { name: /스카이.*세팅 보기/ }).click();
  const dialog = page.getByRole("dialog", { name: "스카이" });
  await dialog.waitFor();
  assert.match(await dialog.innerText(), /렐릭 베어/);
  assert.match(await dialog.innerText(), /2026-11-29/);
  assert.equal(await dialog.getByRole("link", { name: /공식 스킬 소개/ }).getAttribute("href"),
    "https://game.naver.com/lounge/nikke/board/detail/8479216");
  assert.ok(await dialog.locator('a[href="https://www.prydwen.gg/nikke/characters/sky"]').count() > 0);
  await page.keyboard.press("Escape");
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.locator('#roster[data-ready="true"]').waitFor({ state: "attached" });
  await page.getByRole("searchbox").fill("Sky");
  await page.getByRole("button", { name: "스카이 보유 해제", exact: true }).waitFor();
});

test("opening the roster preserves an unreadable save and blocked writes are reported", async (t) => {
  const page = await session(t);
  await page.evaluate(key => localStorage.setItem(key, "{broken"), ownedKey);
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.locator(".arena-readiness small").filter({ hasText: /보유 0명/ }).waitFor();
  assert.equal(await page.evaluate(key => localStorage.getItem(key), ownedKey), "{broken");
  await page.locator(".portrait-toggle").first().click();
  assert.equal(await page.evaluate(key => localStorage.getItem(key), ownedKey), "{broken");
  assert.match(await page.locator(".roster-storage-message").innerText(), /이번 화면/);
  const blocked = await session(t, { blockSave: true });
  const card = blocked.locator(".portrait-toggle").first();
  await card.click();
  assert.equal(await card.getAttribute("aria-pressed"), "true");
  assert.match(await blocked.locator(".roster-storage-message").innerText(), /저장.*이번 화면/);
});

test("owned anniversary units show sourced pending reviews, update on removal and preserve detail focus", async (t) => {
  const owned = roster.filter(({ name }) => ["Marian: Queen", "Rapunzel: Sanctuary", "Scarlet: Goddeath"].includes(name)).map(({ id }) => id);
  const page = await session(t, { owned });
  const panel = page.getByRole("region", { name: "보유 니케의 편성 검토" });
  await panel.waitFor();
  assert.equal(await panel.locator(".arena-review__card").count(), 3);
  assert.equal(await page.locator(".arena-teams .arena-team").count(), 0);
  assert.match(await page.locator(".arena-readiness").innerText(), /보유 3명 · 조건 충족 0조합/);
  for (const review of catalog.pendingReviews) {
    const nikke = roster.find(({ name }) => name === review.name);
    const card = panel.getByRole("article", { name: nikke.nameKo, exact: true });
    await card.getByText("스킬 조건과 확인 자료", { exact: true }).click();
    assert.match(await card.innerText(), /편성 검증 대기/);
    assert.match(await card.innerText(), /2026\.11\.09/);
    for (const note of review.notes) assert.ok((await card.innerText()).includes(note));
    assert.equal(await card.locator('a[target="_blank"][rel="noreferrer"]').count(), review.sourceIds.length);
  }
  const opener = panel.getByRole("button", { name: "라푼젤 : 생츄어리 검토 카드에서 장비 정보 보기" });
  await opener.click();
  await page.getByRole("dialog", { name: "라푼젤 : 생츄어리", exact: true }).waitFor();
  await page.keyboard.press("Escape");
  await page.getByRole("dialog").waitFor({ state: "detached" });
  assert.ok(await opener.evaluate((element) => element === document.activeElement));
  if (screenshotDir) await panel.screenshot({ path: join(screenshotDir, "anniversary-review-desktop.png") });
  await page.setViewportSize({ width: 320, height: 1000 });
  await panel.scrollIntoViewIfNeeded();
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
  if (screenshotDir) await panel.screenshot({ path: join(screenshotDir, "anniversary-review-mobile.png") });
  await page.getByRole("searchbox", { name: "니케 이름 검색" }).fill("Marian: Queen");
  await page.getByRole("button", { name: "마리안 : 퀸 보유 해제", exact: true }).click();
  await panel.getByRole("article", { name: "마리안 : 퀸", exact: true }).waitFor({ state: "detached" });
  assert.equal(await panel.locator(".arena-review__card").count(), 2);
  await page.reload({ waitUntil: "domcontentloaded" });
  await panel.getByRole("article", { name: "라푼젤 : 생츄어리", exact: true }).waitFor();
  assert.equal(await panel.locator(".arena-review__card").count(), 2);
});

test("released anniversary characters can be found, saved, and opened with their sourced builds", async (t) => {
  const page = await session(t);
  for (const name of ["Marian: Queen", "Rapunzel: Sanctuary", "Scarlet: Goddeath"]) {
    const nikke = roster.find((entry) => entry.name === name);
    assert.ok(nikke, `${name} is released and present`);
    await page.getByRole("searchbox", { name: "니케 이름 검색" }).fill(name);
    await page.getByRole("button", { name: `${nikke.nameKo} 보유 등록`, exact: true }).click();
    await page.getByRole("button", { name: `${nikke.nameKo} 보유 해제`, exact: true }).waitFor();
    await page.getByRole("button", { name: new RegExp(`${nikke.nameKo}.*오버로드와 추천 큐브 세팅 보기`) }).click();
    const drawer = page.getByRole("dialog", { name: nikke.nameKo, exact: true });
    await drawer.waitFor();
    assert.match(await drawer.innerText(), /2026-11-09/);
    assert.match(await drawer.innerText(), /우월 코드/);
    assert.match(await drawer.innerText(), /공격력/);
    assert.equal(await drawer.locator('.gear-matrix article').count(), 4);
    assert.ok(await drawer.locator('.cube-option__name strong').count() > 0);
    assert.doesNotMatch(await drawer.innerText(), /출시 전 초기 분석|출시 초기 참고안|추천 옵션 · 줄 수 미지정/);
    assert.ok(await drawer.locator('.recommendation-sources a').count() > 0);
    await page.getByRole("button", { name: "상세 닫기", exact: true }).click();
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.getByRole("searchbox", { name: "니케 이름 검색" }).fill(nikke.nameKo);
    await page.getByRole("button", { name: `${nikke.nameKo} 보유 해제`, exact: true }).waitFor();
  }
});

test("new cube information is reachable and readable on desktop and narrow mobile", async (t) => {
  const page = await session(t);
  await page.getByRole("navigation", { name: "니케 도구" }).getByRole("link", { name: "하모니 큐브" }).click();
  const section = page.getByRole("region", { name: "새 큐브 · Bezel 큐브" });
  assert.match(await section.innerText(), /로스트 섹터 30/);
  assert.match(await section.innerText(), /현재 HP를 회복하는 효과는 아닙니다/);
  assert.equal(await section.locator('.cube-update-levels article').count(), 3);
  assert.deepEqual(await section.locator('.cube-update-levels strong').allTextContents(), ["+4.01%", "+6.01%", "+8.02%"]);
  assert.equal(await section.locator('a[target="_blank"][rel="noreferrer"]').count(), 2);
  if (screenshotDir) await section.screenshot({ path: join(screenshotDir, "bezel-desktop.png") });
  await page.setViewportSize({ width: 320, height: 900 });
  await section.scrollIntoViewIfNeeded();
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
  if (screenshotDir) await section.screenshot({ path: join(screenshotDir, "bezel-mobile.png") });
});

test("production UI renders three disjoint owned teams and persists ownership edits", async (t) => {
  const page = await session(t, { owned: fixtureIds });
  const teams = page.locator(".arena-teams .arena-team");
  assert.equal(await teams.count(), 3);
  const names = await page.locator(".arena-teams .arena-member__name").allTextContents();
  assert.equal(new Set(names).size, 15);
  assert.ok(names.every((name) => roster.some((nikke) => nikke.nameKo === name && fixtureIds.includes(nikke.id))));
  await page.getByRole("button", { name: "센티 보유 해제", exact: true }).click();
  await page.waitForFunction(() => document.querySelectorAll(".arena-teams .arena-team").length < 3);
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.getByRole("button", { name: "센티 보유 등록", exact: true }).waitFor();
  assert.ok(await teams.count() < 3);
  await page.getByRole("button", { name: "센티 보유 등록", exact: true }).click();
  await page.waitForFunction(() => document.querySelectorAll(".arena-teams .arena-team").length === 3);
  await page.locator("#arena").scrollIntoViewIfNeeded();
  await page.waitForFunction(() => [...document.querySelectorAll(".arena-teams img")]
    .filter((image) => { const rect = image.getBoundingClientRect(); return rect.top < innerHeight && rect.bottom > 0; })
    .every((image) => image.complete), undefined, { timeout: 10000 }).catch(() => {});
  if (screenshotDir) await page.screenshot({ path: join(screenshotDir, "desktop.png") });
});

test("favorite conditions unlock only after confirmation and survive reload", async (t) => {
  const preset = catalog.presets.find(({ id }) => id === "hero-blanc-jackal");
  const owned = roster.filter(({ name }) => preset.members.includes(name)).map(({ id }) => id);
  const page = await session(t, { owned });
  assert.equal(await page.locator(".arena-teams .arena-team").count(), 0);
  await page.getByRole("checkbox", { name: "센티", exact: true }).check();
  await page.getByRole("checkbox", { name: "헬름", exact: true }).check();
  await page.locator(".arena-teams .arena-team").waitFor();
  assert.equal(await page.locator(".arena-teams .arena-team").count(), 1);
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.locator(".arena-teams .arena-team").waitFor();
  assert.ok(await page.getByRole("checkbox", { name: "헬름", exact: true }).isChecked());
  await page.getByRole("checkbox", { name: "센티", exact: true }).uncheck();
  await page.locator(".arena-teams").waitFor({ state: "detached" });
});

test("malformed or blocked favorite storage keeps the roster usable", async (t) => {
  const page = await session(t, { owned: fixtureIds, favoriteSave: "{broken", blockSave: true });
  assert.equal(await page.locator(".arena-teams .arena-team").count(), 3);
  assert.match(await page.locator(".arena-storage-message").innerText(), /읽지 못했습니다/);
  await page.getByRole("checkbox", { name: "센티", exact: true }).check();
  assert.match(await page.locator(".arena-storage-message").innerText(), /이번 화면에서만/);
});

test("denied clipboard offers complete text and character details retain focus", async (t) => {
  const pendingIds = roster.filter(({ name }) => catalog.pendingReviews.some((review) => review.name === name)).map(({ id }) => id);
  const page = await session(t, { owned: [...fixtureIds, ...pendingIds], clipboardFails: true });
  assert.equal(await page.locator(".arena-review__card").count(), 3);
  await page.getByRole("button", { name: /추천 3팀 복사/ }).click();
  const text = await page.getByRole("textbox", { name: "직접 복사할 추천 편성" }).inputValue();
  assert.equal((text.match(/\/ P5 /g) ?? []).length, 3);
  assert.equal((text.match(/첫 버스트:/g) ?? []).length, 3);
  assert.doesNotMatch(text, /마리안 : 퀸|라푼젤 : 생츄어리|홍련 : 신살/);
  const opener = page.locator(".arena-teams .arena-member__button").first();
  await opener.click();
  await page.getByRole("dialog").waitFor();
  await page.keyboard.press("Escape");
  await page.getByRole("dialog").waitFor({ state: "detached" });
  assert.ok(await opener.evaluate((element) => element === document.activeElement));
});

test("mobile layout preserves five slots without horizontal overflow", async (t) => {
  const page = await session(t, { owned: fixtureIds, viewport: { width: 375, height: 900 } });
  for (const width of [375, 320]) {
    await page.setViewportSize({ width, height: 900 });
    const layout = await page.locator("#arena").evaluate((section) => ({
      overflow: document.documentElement.scrollWidth > window.innerWidth,
      lineups: [...section.querySelectorAll(".arena-teams .arena-lineup")].map((list) => ({
        count: list.children.length, columns: getComputedStyle(list).gridTemplateColumns.split(" ").length,
      })),
    }));
    assert.equal(layout.overflow, false, `No overflow at ${width}px`);
    assert.ok(layout.lineups.every(({ count, columns }) => count === 5 && columns === 5));
  }
  await page.locator(".arena-teams").scrollIntoViewIfNeeded();
  await page.waitForFunction(() => [...document.querySelectorAll(".arena-teams img")]
    .filter((image) => { const rect = image.getBoundingClientRect(); return rect.top < innerHeight && rect.bottom > 0; })
    .every((image) => image.complete), undefined, { timeout: 10000 }).catch(() => {});
  if (screenshotDir) await page.screenshot({ path: join(screenshotDir, "mobile.png") });
});

test("calculator is opt-in, keyboard accessible, and produces disjoint teams with an explicit score basis", async (t) => {
  const page = await session(t, { owned: roster.map(({ id }) => id) });
  const guideMode = page.getByRole("radio", { name: "공략 조합", exact: true });
  assert.ok(await guideMode.isChecked());
  assert.equal(await page.locator(".arena-calculator").count(), 0);
  assert.equal(await page.locator(".arena-review__card").count(), 3);
  await guideMode.focus();
  await page.keyboard.press("ArrowRight");
  await page.locator(".arena-calculator").waitFor();
  assert.ok(await page.getByRole("radio", { name: "자체 계산", exact: true }).isChecked());
  assert.equal(await page.locator(".arena-review__card").count(), 0);
  assert.equal(await page.locator(".arena-teams").count(), 0);
  const teams = page.locator(".arena-calculator__teams .arena-calculated-team");
  assert.equal(await teams.count(), 3);
  const allNames = await teams.locator(".arena-member__name").allTextContents();
  assert.equal(allNames.length, 15);
  assert.equal(new Set(allNames).size, 15);
  assert.ok(allNames.every((name) => roster.some(({ nameKo }) => nameKo === name)));
  assert.match(await page.locator(".arena-calculator__notice").innerText(), /실전에서 검증하지 않은 조합/);
  assert.match(await page.locator(".arena-calculator__notice").innerText(), /승률이나 버스트까지 걸리는 초가 아닙니다/);
  for (let index = 0; index < 3; index++) {
    const team = teams.nth(index);
    assert.match(await team.locator(".arena-calculated-team__badge").innerText(), /실전 미검증/);
    assert.equal(await team.locator(".arena-lineup > li").count(), 5);
    const members = await team.locator(".arena-member__name").allTextContents();
    const expectedBurst = ["1", "2", "3"].map((stage) => members.find((name) => roster.some((nikke) => nikke.nameKo === name && nikke.burst === stage)));
    const renderedBurst = await team.locator(".arena-burst li > span:last-child").allTextContents();
    assert.deepEqual(renderedBurst, expectedBurst, "Displayed burst follows the displayed P1 to P5 order");
  }
  await page.getByText("계산 방식과 한계", { exact: true }).click();
  assert.match(await page.locator(".arena-calculator__method").innerText(), /근사 탐색/);
  assert.match(await page.locator(".arena-calculator__formula").innerText(), /3 : 4 : 3/);
  await teams.first().getByText("점수 근거와 니케별 기여", { exact: true }).click();
  assert.equal(await teams.first().locator(".arena-contributions > li").count(), 5);
  assert.match(await teams.first().locator(".arena-team__sources").innerText(), /이 5인 조합의 검증 출처는 아닙니다/);
  await page.getByRole("radio", { name: "버스트 수급 우선", exact: true }).check();
  assert.match(await page.locator(".arena-calculator__summary").innerText(), /버스트 수급 우선/);
  assert.match(await page.locator(".arena-calculator__formula").innerText(), /5 : 3 : 2/);
  await page.getByRole("radio", { name: "생존 우선", exact: true }).check();
  assert.match(await page.locator(".arena-calculator__formula").innerText(), /2 : 3 : 5/);
  await page.getByRole("radio", { name: "루키 1팀", exact: true }).check();
  assert.equal(await teams.count(), 1);
  assert.match(await page.locator(".arena-calculator__summary").innerText(), /1\s*\/ 1팀/);
  const opener = teams.first().locator(".arena-member__button").first();
  await opener.click();
  await page.getByRole("dialog").waitFor();
  await page.keyboard.press("Escape");
  await page.getByRole("dialog").waitFor({ state: "detached" });
  assert.ok(await opener.evaluate((element) => element === document.activeElement));
  await guideMode.check();
  assert.equal(await page.locator(".arena-calculator").count(), 0);
  assert.equal(await page.locator(".arena-review__card").count(), 3);
  assert.equal(await page.locator(".arena-teams .arena-team").count(), 3);
});

test("calculator exposes basic profiles and exclusions, and shares favorite settings with guide mode", async (t) => {
  const favoriteProfile = calculationModel.profiles.find(({ name, favorite }) => name === "Centi" && favorite);
  assert.ok(favoriteProfile, "Centi has a distinct favorite item contribution");
  const favoriteNikke = roster.find(({ name }) => name === favoriteProfile.name);
  const blockedEntry = calculationModel.excluded[0];
  assert.ok(blockedEntry, "A conditional burst unit is explicitly excluded by the model");
  const blockedNikke = roster.find(({ name }) => name === blockedEntry.name);
  const basicNikke = roster.find(({ name, burst }) => ["1", "2", "3"].includes(burst)
    && !calculationModel.profiles.some((profile) => profile.name === name)
    && !calculationModel.excluded.some((entry) => entry.name === name));
  assert.ok(basicNikke, "A unit without an individual profile remains visible as a basic calculation");
  const anchors = roster.filter(({ name }) => ["Jackal", "Scarlet", "Rapunzel: Sanctuary"].includes(name));
  const owned = [...new Set([...anchors.map(({ id }) => id), favoriteNikke.id, blockedNikke.id, basicNikke.id])];
  assert.equal(owned.length, 6, "Exactly five eligible units and one excluded unit");
  const page = await session(t, { owned, clipboardFails: true });
  await page.getByRole("radio", { name: "자체 계산", exact: true }).check();
  assert.equal(await page.locator(".arena-calculated-team").count(), 1);
  const eligibility = page.locator(".arena-calculator__eligibility");
  await eligibility.locator("summary").click();
  assert.ok((await eligibility.innerText()).includes(basicNikke.nameKo));
  assert.ok((await eligibility.innerText()).includes(blockedEntry.reason));
  assert.match(await page.locator(".arena-calculated-team__unknown").innerText(), new RegExp(basicNikke.nameKo));
  assert.equal(await page.locator(".arena-calculated-team__favorite").count(), 0);
  await page.getByRole("checkbox", { name: favoriteNikke.nameKo, exact: true }).check();
  await page.getByText("편성 조건과 약점", { exact: true }).click();
  assert.ok((await page.locator(".arena-calculated-team__favorite").innerText()).includes(favoriteNikke.nameKo));
  await page.getByText("점수 근거와 니케별 기여", { exact: true }).click();
  const contribution = page.locator(".arena-contributions > li").filter({ has: page.getByText(favoriteNikke.nameKo, { exact: true }) });
  assert.match(await contribution.innerText(), /애장품 반영/);
  await page.getByRole("button", { name: /계산 1팀 복사/ }).click();
  const copy = await page.getByRole("textbox", { name: "직접 복사할 자체 계산 편성", exact: true }).inputValue();
  assert.ok(copy.includes(`애장품 최종 단계: ${favoriteNikke.nameKo}`));
  assert.ok(copy.includes(`무기·직군 기본값 적용: ${basicNikke.nameKo}`));
  await page.getByRole("radio", { name: "공략 조합", exact: true }).check();
  assert.ok(await page.getByRole("checkbox", { name: favoriteNikke.nameKo, exact: true }).isChecked());
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.getByRole("radio", { name: "공략 조합", exact: true }).waitFor();
  assert.ok(await page.getByRole("radio", { name: "공략 조합", exact: true }).isChecked());
  await page.locator(".arena-readiness small").filter({ hasText: "보유" }).waitFor();
  assert.ok(await page.getByRole("checkbox", { name: favoriteNikke.nameKo, exact: true }).isChecked());
});

test("calculated copy stays separate from guide copy and keeps the unverified warning", async (t) => {
  const page = await session(t, { owned: fixtureIds, clipboardFails: true });
  await page.getByRole("radio", { name: "자체 계산", exact: true }).check();
  await page.getByRole("radio", { name: "루키 1팀", exact: true }).check();
  await page.getByRole("button", { name: /계산 1팀 복사/ }).click();
  const fallback = page.getByRole("textbox", { name: "직접 복사할 자체 계산 편성", exact: true });
  const text = await fallback.inputValue();
  assert.match(text, /루키 아레나 · 자체 계산 1\/1팀/);
  assert.match(text, /실전 미검증 조합/);
  assert.match(text, /승률·버스트 시간이 아닙니다/);
  assert.equal((text.match(/\/ P5 /g) ?? []).length, 1);
  assert.equal((text.match(/예상 첫 버스트:/g) ?? []).length, 1);
  await page.getByRole("radio", { name: "버스트 수급 우선", exact: true }).check();
  assert.equal(await fallback.count(), 0, "Changing calculation settings removes stale copy feedback");
  await page.getByRole("button", { name: /계산 1팀 복사/ }).click();
  assert.match(await fallback.inputValue(), /버스트 수급 우선/);
  await page.getByRole("radio", { name: "공략 조합", exact: true }).check();
  assert.equal(await fallback.count(), 0);
  await page.getByRole("button", { name: /추천 3팀 복사/ }).click();
  const guideText = await page.getByRole("textbox", { name: "직접 복사할 추천 편성", exact: true }).inputValue();
  assert.match(guideText, /공략 확인/);
  assert.doesNotMatch(guideText, /자체 계산|자체 상대 점수/);
});

test("calculator never fills missing ownership and remains usable at 320 pixels", async (t) => {
  const owned = roster.filter(({ name }) => ["Jackal", "Centi", "Scarlet", "Rapunzel: Sanctuary"].includes(name)).map(({ id }) => id);
  assert.equal(owned.length, 4);
  const page = await session(t, { owned, viewport: { width: 320, height: 1000 } });
  await page.getByRole("radio", { name: "자체 계산", exact: true }).check();
  assert.equal(await page.locator(".arena-calculated-team").count(), 0);
  assert.match(await page.locator(".arena-calculator").innerText(), /계산 조건을 만족하는 5인 팀을 찾지 못했습니다/);
  assert.ok(await page.getByRole("button", { name: /계산 0팀 복사/ }).isDisabled());
  assert.equal(await page.locator(".arena-review").count(), 0);
  await page.getByRole("radio", { name: "루키 1팀", exact: true }).check();
  assert.match(await page.locator(".arena-calculator__summary").innerText(), /0\s*\/ 1팀/);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
  await page.getByRole("searchbox", { name: "니케 이름 검색" }).fill("2B");
  await page.getByRole("button", { name: "2B 보유 등록", exact: true }).click();
  await page.locator(".arena-calculated-team").waitFor();
  assert.equal(await page.locator(".arena-calculated-team .arena-member").count(), 5);
  assert.ok((await page.locator(".arena-calculated-team .arena-member__name").allTextContents()).includes("2B"));
  await page.getByRole("button", { name: "2B 보유 해제", exact: true }).click();
  await page.locator(".arena-calculated-team").waitFor({ state: "detached" });
  assert.ok(await page.getByRole("button", { name: /계산 0팀 복사/ }).isDisabled());
});

test("calculated mobile cards preserve five slots and disclose their score before copying", async (t) => {
  const page = await session(t, { owned: fixtureIds, viewport: { width: 375, height: 900 } });
  await page.getByRole("radio", { name: "자체 계산", exact: true }).check();
  assert.equal(await page.locator(".arena-calculated-team").count(), 3);
  for (const width of [375, 320]) {
    await page.setViewportSize({ width, height: 900 });
    const layout = await page.locator(".arena-calculator").evaluate((section) => ({
      overflow: document.documentElement.scrollWidth > innerWidth,
      lineups: [...section.querySelectorAll(".arena-lineup")].map((lineup) => ({ count: lineup.children.length, columns: getComputedStyle(lineup).gridTemplateColumns.split(" ").length })),
    }));
    assert.equal(layout.overflow, false, `No calculated layout overflow at ${width}px`);
    assert.ok(layout.lineups.every(({ count, columns }) => count === 5 && columns === 5));
  }
  const team = page.locator(".arena-calculated-team").first();
  await team.getByText("점수 근거와 니케별 기여", { exact: true }).click();
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
  await team.scrollIntoViewIfNeeded();
  if (screenshotDir) await team.screenshot({ path: join(screenshotDir, "calculated-mobile.png") });
});

test("released Goddeath participates in the owned calculator with her individual generation profile", async (t) => {
  const names = ["Jackal", "Centi", "Scarlet: Goddeath", "Marian: Queen", "Rapunzel: Sanctuary"];
  const owned = roster.filter(({ name }) => names.includes(name));
  assert.equal(owned.length, 5);
  const page = await session(t, { owned: owned.map(({ id }) => id), viewport: { width: 320, height: 1000 } });
  await page.getByRole("radio", { name: "자체 계산", exact: true }).check();
  const team = page.locator(".arena-calculated-team");
  assert.equal(await team.count(), 1);
  assert.deepEqual(new Set(await team.locator(".arena-member__name").allTextContents()), new Set(owned.map(({ nameKo }) => nameKo)));
  assert.equal(await team.locator(".arena-calculated-team__unknown").count(), 0);
  await team.getByText("점수 근거와 니케별 기여", { exact: true }).click();
  const contribution = team.locator(".arena-contributions > li").filter({ has: page.getByText("홍련 : 신살", { exact: true }) });
  assert.equal(await contribution.locator("dd").first().innerText(), "5");
  assert.match(await contribution.innerText(), /개별 역할 프로필/);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
});
