import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

class FakeElement {
  constructor(id = '') {
    this.id = id;
    this.innerHTML = '';
    this.textContent = '';
    this.value = '';
    this.hidden = false;
    this.open = false;
    this.style = {};
    this.dataset = {};
    this.attributes = {};
    this.listeners = {};
    this.focusCount = 0;
    this.classList = { add() {}, remove() {}, toggle() {} };
  }
  addEventListener(type, handler) {
    if (!this.listeners[type]) this.listeners[type] = [];
    this.listeners[type].push(handler);
  }
  focus() { this.focusCount += 1; documentStub.activeElement = this; }
  removeAttribute(name) { delete this.attributes[name]; }
  setAttribute(name, value) { this.attributes[name] = String(value); }
  scrollIntoView(options) { this.lastScroll = options; }
  querySelector() { return new FakeElement(); }
  querySelectorAll() { return []; }
  showModal() { this.open = true; }
  close() { this.open = false; }
  getBoundingClientRect() { return { left: 0, top: 0, width: 720, height: 300 }; }
}

const elements = new Map();
const documentStub = {
  activeElement: null,
  listeners: {},
  getElementById(id) {
    if (!elements.has(id)) elements.set(id, new FakeElement(id));
    return elements.get(id);
  },
  querySelectorAll() { return []; },
  addEventListener(type, handler) {
    if (!this.listeners[type]) this.listeners[type] = [];
    this.listeners[type].push(handler);
  },
};

const storage = new Map();
const localStorageStub = {
  getItem(key) { return storage.has(key) ? storage.get(key) : null; },
  setItem(key, value) { storage.set(key, String(value)); },
};

const RealDate = Date;
const initialClock = RealDate.parse('2026-07-16T12:00:00+09:00');
let clockNow = initialClock;
let scheduledClock;
class FixedDate extends RealDate {
  constructor(...args) {
    super(...(args.length ? args : [clockNow]));
  }
  static now() { return clockNow; }
}

const context = vm.createContext({
  console,
  Date: FixedDate,
  document: documentStub,
  localStorage: localStorageStub,
  navigator: {},
  window: { addEventListener() {}, scrollTo() {}, innerWidth: 1280, innerHeight: 720 },
  confirm: () => true,
  setTimeout(fn, delay) {
    if (fn.name === 'syncBannerClock') scheduledClock = { fn, delay };
    return 1;
  },
  clearTimeout() {},
});

const dataSource = fs.readFileSync(path.join(root, 'js/data.js'), 'utf8');
const appSource = fs.readFileSync(path.join(root, 'js/app.js'), 'utf8');
vm.runInContext(`${dataSource}\n${appSource}\n;globalThis.__qa = {
  normalizeStateData: (value, options) => normalizeStateData(JSON.parse(JSON.stringify(value)), options),
  scheduleGoalPlan, calculatorPullsForSchedule, purchasePlanTotals,
  lunitePurchasePrice, lunitePurchaseAmount, addSelectedLunitePurchase, renderPityCalc, calculatorResultMarkup,
  calculateProgressionWaveplates,
  applyRecordSideEffects, revertRecordSideEffects, rebaseRecordEffectsForDeletion, esc,
  partyRoleKey, memberPlacementIssue, generalModeConflicts, setMember, openPicker, bannerIsActive, bannerIsUpcoming,
  renderBannerCards: (now) => {
    if (typeof historyFilter !== 'undefined') historyFilter = 'all';
    renderBannerCards(now);
  },
  renderPlannerOverview, handleQuickNavigation, save, cycleInfo, contentDateEnd, contentToday, renderContents,
  contentDataInfo: (value, date) => contentDataInfo(JSON.parse(JSON.stringify(value)), date),
  getBanners: () => clone(BANNERS),
  replaceBanners: value => { BANNERS.splice(0, BANNERS.length, ...clone(value)); },
  getState: () => state, setState: value => { state = value; },
  getContentDefaults: () => clone(CONTENT_DEFAULTS),
  getLegacyContentDefaults: () => clone(LEGACY_CONTENT_DEFAULTS_V3),
  getV4ContentDefaults: () => clone(LEGACY_CONTENT_DEFAULTS_V4),
  getV5ContentDefaults: () => clone(LEGACY_CONTENT_DEFAULTS_V5),
  getV6ContentDefaults: () => clone(LEGACY_CONTENT_DEFAULTS_V6),
  getV9ContentDefaults: () => clone(LEGACY_CONTENT_DEFAULTS_V9),
  getV10ContentDefaults: () => clone(LEGACY_CONTENT_DEFAULTS_V10),
  replaceContentDefaults: value => {
    CONTENT_DEFAULTS.splice(0, CONTENT_DEFAULTS.length, ...clone(value));
  }
};`, context, { filename: 'app-bundle.js' });

const app = context.__qa;

const goals = {
  '명함': 160,
  '1돌': 320,
  '6돌': 1120,
  '명함+전무': 240,
  '전무만': 80,
};
for (const [goal, expected] of Object.entries(goals)) {
  assert.equal(app.scheduleGoalPlan(goal).total, expected, `${goal} 목표 뽑기 수`);
}

const fullProgression = app.calculateProgressionWaveplates({ id: 'aemeath' });
assert.equal(fullProgression.totalCredits, 3053300, 'Lv.90 + 포르테 만렙 총 클램 코인');
assert.equal(fullProgression.forgeT1Equivalent, 2413, '단조 재료 T1 환산량');
assert.deepEqual(Array.from(fullProgression.combinedEnemy), [29, 40, 52, 61], '돌파+포르테 일반 드롭 총합');
assert.deepEqual({ ...fullProgression.runs }, { exp: 31, forge: 48, boss: 11, weekly: 9, credits: 26 },
  '최고 난이도 평균 기준 파밍 횟수');
assert.equal(fullProgression.incidentalCredits, 927800, '재료 파밍 중 획득하는 클램 코인 반영');
assert.equal(fullProgression.totalWaveplates, 5400, '일반 공명자 풀육성 예상 게이지');
assert.equal(fullProgression.days, 22.5, '자연 회복 기준 예상 일수');
assert.deepEqual(Array.from(fullProgression.bossRunRange), [10, 12], '강적 드롭 범위별 횟수');
assert.equal(fullProgression.weeklyCycles, 3, '주간 보스 보상 필요 주차');

const roverProgression = app.calculateProgressionWaveplates({ id: 'rover' });
assert.equal(roverProgression.runs.boss, 0, '방랑자는 강적 돌파 파밍 제외');
assert.equal(roverProgression.waveplates.boss, 0, '방랑자 신비한 암호 게이지 0');
assert.equal(roverProgression.totalWaveplates, 4780, '방랑자 풀육성 예상 게이지');

const legacy = app.normalizeStateData({
  parties: [],
  pity: { charCount: 37, charGuaranteed: true, weaponCount: 21 },
});
assert.equal(legacy.pity.charGroups['char-event'].count, 37, 'v1 캐릭터 천장 마이그레이션');
assert.equal(legacy.pity.charGroups['char-event'].guaranteed, true, 'v1 확정 상태 마이그레이션');
assert.equal(legacy.pity.weaponGroups['weapon-event'].count, 21, 'v1 전무 천장 마이그레이션');

const realContentDefaults = app.getContentDefaults();
const legacyContentDefaults = app.getLegacyContentDefaults();
const withoutContentMetadata = value => JSON.parse(JSON.stringify(value), (key, item) =>
  ['dataStart', 'dataEnd', 'verifiedAt', 'sourceUrl', 'dataStatus', 'sources'].includes(key) ? undefined : item);
const refreshedContentDefaults = legacyContentDefaults.map((content, index) => ({
  ...content,
  name: `${content.name} 최신`,
  period: content.period + index + 1,
  start: `2026-09-0${index + 1}`,
  rules: `${content.rules} 최신 규칙`,
  buff: `${content.buff}\n최신 버프`,
  stages: [{ name: `최신 단계 ${index + 1}`, mobs: `최신 적 ${index + 1}` }],
  dataStart: `2026-09-0${index + 1}`,
  dataEnd: app.contentDateEnd(`2026-09-0${index + 1}`, content.period + index + 1),
  verifiedAt: '2026-09-01',
  sourceUrl: 'https://wutheringwaves.kurogames.com/kr/main/news/detail/fixture',
  dataStatus: 'official',
  sources: [],
}));
app.replaceContentDefaults(refreshedContentDefaults);

const migratedV3Contents = app.normalizeStateData({
  schemaVersion: 3,
  parties: [],
  contents: legacyContentDefaults,
});
assert.equal(migratedV3Contents.schemaVersion, 11, 'v3 저장 데이터 스키마 갱신');
assert.equal(JSON.stringify(migratedV3Contents.contents), JSON.stringify(refreshedContentDefaults),
  '수정하지 않은 v3 컨텐츠 기본값을 최신 기본값으로 갱신');

const customizedV3Contents = structuredClone(legacyContentDefaults);
Object.assign(customizedV3Contents[0], {
  name: '내 탑',
  period: 7,
  start: '2026-08-01',
  rules: '내 규칙',
  buff: '내 버프',
  stages: [{ name: '내 단계', mobs: '내 적' }],
});
delete customizedV3Contents[1].rules;
const migratedCustomV3Contents = app.normalizeStateData({
  schemaVersion: 3,
  parties: [],
  contents: customizedV3Contents,
});
assert.deepEqual(withoutContentMetadata(migratedCustomV3Contents.contents[0]), customizedV3Contents[0],
  'v3에서 사용자가 수정한 컨텐츠 필드는 보존');
assert.equal(migratedCustomV3Contents.contents[1].rules, refreshedContentDefaults[1].rules,
  'v3에서 누락된 컨텐츠 필드는 최신 기본값으로 보완');
assert.equal(JSON.stringify(migratedCustomV3Contents.contents[1].stages), JSON.stringify(refreshedContentDefaults[1].stages),
  'v3에서 수정하지 않은 나머지 필드는 최신 기본값으로 갱신');

const v4ContentDefaults = app.getV4ContentDefaults();
const migratedV4Contents = app.normalizeStateData({
  schemaVersion: 4,
  parties: [],
  contents: v4ContentDefaults,
  owned: { jingran: true },
});
assert.equal(migratedV4Contents.schemaVersion, 11, 'v4 저장 데이터 스키마 갱신');
assert.equal(migratedV4Contents.owned.jingran, true, '컨텐츠 갱신 시 보유 캐릭터 보존');
assert.equal(JSON.stringify(migratedV4Contents.contents), JSON.stringify(refreshedContentDefaults),
  '수정하지 않은 v4 컨텐츠 기본값을 최신 기본값으로 갱신');
const customizedV4Contents = structuredClone(v4ContentDefaults);
customizedV4Contents[0].buff = '직접 정한 버프';
customizedV4Contents[1].stages = [{ name: '내 단계', mobs: '내 적' }];
const migratedCustomV4Contents = app.normalizeStateData({ schemaVersion: 4, parties: [], contents: customizedV4Contents });
assert.equal(migratedCustomV4Contents.contents[0].buff, '직접 정한 버프', 'v4 사용자 버프 보존');
assert.equal(migratedCustomV4Contents.contents[0].rules, refreshedContentDefaults[0].rules, 'v4 수정하지 않은 규칙 갱신');
assert.equal(JSON.stringify(migratedCustomV4Contents.contents[1].stages), JSON.stringify(customizedV4Contents[1].stages),
  'v4 사용자 단계 보존');
const v5ContentDefaults = app.getV5ContentDefaults();
const migratedV5Contents = app.normalizeStateData({ schemaVersion: 5, parties: [], contents: v5ContentDefaults });
assert.equal(JSON.stringify(migratedV5Contents.contents), JSON.stringify(refreshedContentDefaults),
  '수정하지 않은 v5 기본 자료는 메타데이터를 포함한 최신 자료로 갱신');
const customizedV5Contents = structuredClone(v5ContentDefaults);
customizedV5Contents[0].buff = '직접 작성한 버프';
customizedV5Contents[1].stages = [{ name: '직접 작성한 층', mobs: '내 적' }];
const migratedCustomV5 = app.normalizeStateData({ schemaVersion: 5, parties: [], contents: customizedV5Contents });
assert.equal(migratedCustomV5.contents[0].buff, '직접 작성한 버프', 'v5 사용자 버프 보존');
assert.equal(migratedCustomV5.contents[0].dataStatus, 'custom', '사용자 버프를 공식 확인으로 승격하지 않음');
assert.equal(migratedCustomV5.contents[0].sourceUrl, '', '새 기본값의 공식 출처를 사용자 버프에 붙이지 않음');
assert.equal(migratedCustomV5.contents[0].dataStart, v5ContentDefaults[0].start, 'v5 사용자 버프의 원래 주기 보존');
assert.equal(migratedCustomV5.contents[0].dataEnd, app.contentDateEnd(v5ContentDefaults[0].start, v5ContentDefaults[0].period));
assert.equal(app.contentDataInfo(migratedCustomV5.contents[0], '2026-10-23').expired, true,
  '지난 주기에 작성한 사용자 버프를 새로운 적용 기간으로 이동하지 않음');
assert.equal(migratedCustomV5.contents[0].rules, refreshedContentDefaults[0].rules, 'v5 기본 규칙 갱신');
assert.equal(JSON.stringify(migratedCustomV5.contents[1].stages), JSON.stringify(customizedV5Contents[1].stages), 'v5 사용자 몹 보존');
const preservedV5Contents = app.normalizeStateData({
  schemaVersion: 5,
  parties: [],
  contents: legacyContentDefaults,
});
for (const [index, content] of legacyContentDefaults.entries()) {
  for (const field of ['name', 'period', 'start', 'rules', 'buff', 'stages']) {
    const expected = JSON.stringify(content[field]) === JSON.stringify(v5ContentDefaults[index][field])
      ? refreshedContentDefaults[index][field] : content[field];
    assert.equal(JSON.stringify(preservedV5Contents.contents[index][field]), JSON.stringify(expected),
      'v5 기본 스냅샷과 다른 필드는 보존하고 동일한 필드만 갱신');
  }
}
assert.equal(preservedV5Contents.contents[0].dataStatus, 'custom');
assert.equal(JSON.stringify(app.normalizeStateData(migratedCustomV5).contents), JSON.stringify(migratedCustomV5.contents),
  'v7 재로딩은 사용자 수정과 메타데이터를 그대로 보존');

const v6ContentDefaults = app.getV6ContentDefaults();
const migratedV6Contents = app.normalizeStateData({ schemaVersion: 6, parties: [], contents: v6ContentDefaults });
assert.equal(JSON.stringify(migratedV6Contents.contents), JSON.stringify(refreshedContentDefaults),
  '미수정 v6 자료를 새 기본값과 검증 상태로 갱신');
const customV6Contents = structuredClone(v6ContentDefaults);
Object.assign(customV6Contents[0], { buff: '내 v6 버프', dataStatus: 'custom' });
Object.assign(customV6Contents[1], { buff: '', stages: [], dataStatus: 'custom' });
const customV6State = { schemaVersion: 6, parties: [{ id: 'preserved-party', name: '내 파티', members: ['jiyan', null, null], tag: '' }],
  owned: { jiyan: true }, contents: customV6Contents };
const migratedCustomV6 = app.normalizeStateData(customV6State);
assert.equal(migratedCustomV6.contents[0].buff, '내 v6 버프');
assert.equal(migratedCustomV6.contents[0].dataStart, customV6Contents[0].dataStart, 'v6 사용자 자료의 원래 시작일 유지');
assert.equal(migratedCustomV6.contents[0].dataEnd, customV6Contents[0].dataEnd, 'v6 사용자 자료의 원래 종료일 유지');
assert.equal(migratedCustomV6.contents[1].buff, '', '사용자 상태로 저장한 빈 버프를 최신 기본 버프로 덮지 않음');
assert.equal(JSON.stringify(migratedCustomV6.contents[1].stages), '[]');
assert.equal(migratedCustomV6.owned.jiyan, true);
assert.equal(migratedCustomV6.parties[0].id, 'preserved-party');
assert.equal(JSON.stringify(app.normalizeStateData(migratedCustomV6)), JSON.stringify(migratedCustomV6), 'v7 재저장·재로딩은 멱등');
const metadataOnlyV6 = structuredClone(v6ContentDefaults);
metadataOnlyV6[0].dataStart = '2026-08-01';
metadataOnlyV6[0].dataEnd = '2026-08-29';
const migratedMetadataOnlyV6 = app.normalizeStateData({ schemaVersion: 6, parties: [], contents: metadataOnlyV6 });
assert.equal(migratedMetadataOnlyV6.contents[0].dataStart, '2026-08-01', 'v6 백업에서 따로 수정한 자료 기간 보존');
assert.equal(migratedMetadataOnlyV6.contents[0].dataEnd, '2026-08-29');
assert.equal(migratedMetadataOnlyV6.contents[0].dataStatus, 'custom', '기간을 수정한 자료를 새 기간의 검증 자료로 인증하지 않음');

// A published v7-v9 content entry is one dated record. Refresh only untouched
// records; a single edit must never mix old text with the next cycle's enemies.
const publishedV9Defaults = app.getV9ContentDefaults();
const novemberFixtureDefaults = publishedV9Defaults.map((entry, index) => ({
  ...entry,
  period: entry.period + 1,
  start: `2026-11-${String(9 + index).padStart(2, '0')}`,
  dataStart: `2026-11-${String(9 + index).padStart(2, '0')}`,
  dataEnd: `2026-12-${String(7 + index).padStart(2, '0')}`,
  verifiedAt: '2026-11-09',
  rules: `새 규칙 ${index}`,
  buff: `새 버프 ${index}`,
  stages: [{ name: `새 단계 ${index}`, mobs: `새 몹 ${index}` }],
  sourceUrl: 'https://wutheringwaves.kurogames.com/kr/main/news/detail/november-fixture',
  dataStatus: 'corroborated',
  sources: [
    { label: '시험 공식 일정', url: 'https://wutheringwaves.kurogames.com/kr/main/news/detail/november-fixture', kind: 'official', scope: '일정' },
    { label: '시험 커뮤니티', url: 'https://example.com/november', kind: 'community', scope: '버프와 몹' },
  ],
}));
app.replaceContentDefaults(novemberFixtureDefaults);
const preservedV9User = app.normalizeStateData({
  schemaVersion: 9,
  owned: { jiyan: true, verina: true },
  characterProgress: {
    jiyan: { level90: true, skills: false, echo: true, weapon: true, sequence: 2, signatureWeapon: true },
    verina: { level90: false, skills: true, echo: false, weapon: false, sequence: 0, signatureWeapon: false },
  },
  parties: [{ id: 'november-party', name: '내 편성', members: ['jiyan', 'verina', null], tag: 'tower' }],
  schedules: [{ id: 'november-schedule', charId: 'jiyan', name: '내 일정', start: '2026-11-01', end: '2026-11-20', saved: 123, goal: '명함+전무', memo: '유지' }],
  records: [{ id: 'november-record', season: '내 픽업', type: 'char', charId: 'jiyan', copy: 0, pulls: 70, lost: false }],
  calc: { astrite: 12345, lunite: 600, charTickets: 9, weaponTickets: 2 },
  pity: { charCount: 37, charGuaranteed: true, weaponCount: 21 },
  contents: publishedV9Defaults,
});
const withoutContentAndSchema = value => JSON.parse(JSON.stringify(value), (key, item) =>
  ['contents', 'schemaVersion'].includes(key) ? undefined : item);
const plainContent = value => JSON.parse(JSON.stringify(value));
const preservedRecordFields = ['name', 'period', 'start', 'rules', 'buff', 'stages', 'dataStart', 'dataEnd'];
for (const version of [7, 8, 9, 10]) {
  const baselineDefaults = version === 10 ? app.getV10ContentDefaults() : publishedV9Defaults;
  const source = { ...plainContent(preservedV9User), schemaVersion: version, contents: plainContent(baselineDefaults) };
  const before = JSON.stringify(source);
  const refreshed = app.normalizeStateData(source, { strict: true });
  assert.equal(refreshed.schemaVersion, 11, `v${version}→v11 스키마`);
  assert.deepEqual(plainContent(refreshed.contents), plainContent(novemberFixtureDefaults), `v${version} 미수정 게시 자료 전체 갱신`);
  assert.deepEqual(withoutContentAndSchema(refreshed), withoutContentAndSchema(preservedV9User), `v${version} 육성·돌파·전무·보유·편성·일정·뽑기·재화 보존`);
  assert.equal(JSON.stringify(source), before, `v${version} 가져오기 원본을 변경하지 않음`);
  assert.deepEqual(plainContent(app.normalizeStateData(refreshed, { strict: true })), plainContent(refreshed), `v${version} 미수정 갱신의 재로딩 멱등`);

  const editedCases = [
    ['사용자 상태만', { dataStatus: 'custom' }],
    ['버프 한 필드', { buff: '직접 적은 버프' }],
    ['단계 한 필드', { stages: [{ name: '직접 적은 층', mobs: '직접 적은 몹' }] }],
    ['명시적 빈 버프', { buff: '' }],
    ['명시적 빈 규칙', { rules: '' }],
    ['명시적 빈 단계', { stages: [] }],
    ['이름만 수정', { name: '직접 붙인 이름' }],
    ['주기만 수정', { period: 13 }],
    ['일정 시작만 수정', { start: '2026-10-01' }],
    ['자료 기간만 수정', { dataStart: '2026-10-01', dataEnd: '2026-10-29' }],
    ['확인일만 수정', { verifiedAt: '2026-10-24' }],
    ['원문 URL만 수정', { sourceUrl: 'https://example.com/my-source' }],
    ['출처 목록만 수정', { sources: [{ label: '내 메모', url: 'https://example.com/my-note', kind: 'community', scope: '직접 확인' }] }],
    ['명시적 빈 출처 목록', { sources: [] }],
  ];
  for (const [label, patch] of editedCases) {
    const edited = { ...plainContent(baselineDefaults[0]), ...patch };
    const changedInput = { ...source, contents: [edited, ...plainContent(baselineDefaults.slice(1))] };
    const changed = app.normalizeStateData(changedInput, { strict: true });
    for (const field of preservedRecordFields) {
      assert.equal(JSON.stringify(changed.contents[0][field]), JSON.stringify(edited[field]), `v${version}/${label}: ${field} 원래 자료와 기간 보존`);
    }
    assert.equal(changed.contents[0].dataStatus, 'custom', `v${version}/${label}: 자동 인증 금지`);
    assert.equal(changed.contents[0].sourceUrl, '', `v${version}/${label}: 출처 인증 제거`);
    assert.equal(changed.contents[0].verifiedAt, '');
    assert.equal(JSON.stringify(changed.contents[0].sources), '[]');
    assert.deepEqual(plainContent(changed.contents.slice(1)), plainContent(novemberFixtureDefaults.slice(1)), `v${version}/${label}: 다른 미수정 콘텐츠는 갱신`);
    assert.deepEqual(withoutContentAndSchema(changed), withoutContentAndSchema(preservedV9User), `v${version}/${label}: 사용자 기록 보존`);
    assert.deepEqual(plainContent(app.normalizeStateData(changed, { strict: true })), plainContent(changed), `v${version}/${label}: 재로딩 멱등`);
  }

  const alreadyCurrent = app.normalizeStateData({ ...source, contents: novemberFixtureDefaults }, { strict: true });
  assert.deepEqual(plainContent(alreadyCurrent.contents), plainContent(novemberFixtureDefaults), `v${version} 번호의 이미 최신인 자료는 검증 상태를 유지`);
  for (const patch of [
    { buff: '인증을 흉내 낸 버프' },
    { stages: [{ name: '위조 단계', mobs: '위조 몹' }] },
    { sources: [{ ...novemberFixtureDefaults[0].sources[1], url: 'https://example.net/forged' }] },
    { sourceUrl: 'https://example.net/forged' },
    { dataStatus: 'official' },
  ]) {
    const forged = app.normalizeStateData({ ...source, contents: [{ ...novemberFixtureDefaults[0], ...patch }] }, { strict: true });
    assert.equal(forged.contents[0].dataStatus, 'custom', `v${version}: 현재 자료 일부를 변조한 인증 금지`);
    assert.equal(app.contentDataInfo(forged.contents[0], '2026-11-10').current, false);
  }
}
console.log('v10 콘텐츠 갱신 검사 통과: v7/8/9 미수정 갱신, 42가지 수정·빈 값·메타데이터 보존, 위조 인증 방지·다른 기록 보존·멱등.');
app.replaceContentDefaults(realContentDefaults);

const forgedOfficial = app.normalizeStateData({ schemaVersion: 6, parties: [], contents: [{
  ...realContentDefaults[0], buff: '임의로 작성한 버프', dataStatus: 'official',
  sourceUrl: 'https://example.com/user-note', verifiedAt: '2026-10-23',
}] }, { strict: true });
assert.equal(forgedOfficial.contents[0].dataStatus, 'custom', '백업의 임의 공식 인증은 사용자 자료로 처리');
assert.equal(app.contentDataInfo(forgedOfficial.contents[0], '2026-10-23').current, false);

const contentFixture = { ...structuredClone(realContentDefaults[0]), start: '2026-10-12', period: 28,
  dataStart: '2026-10-12', dataEnd: '2026-11-09', verifiedAt: '2026-10-12', dataStatus: 'official',
  sourceUrl: 'https://wutheringwaves.kurogames.com/kr/main/news/detail/fixture', buff: '검증 fixture 버프', stages: [], sources: [] };
app.replaceContentDefaults([contentFixture, ...realContentDefaults.slice(1)]);
assert.equal(app.contentToday(Date.parse('2026-10-11T14:59:59Z')), '2026-10-11', '한국 자정 직전 날짜');
assert.equal(app.contentToday(Date.parse('2026-10-11T15:00:00Z')), '2026-10-12', '한국 자정 당일 경계는 실행 환경 시간대와 무관');
const beforeCycle = app.cycleInfo(contentFixture, '2026-10-11');
assert.equal(beforeCycle.upcoming, true, '최초 시작일 전은 예정 주기');
assert.equal(beforeCycle.left, 1);
assert.equal(beforeCycle.start.toISOString().slice(0, 10), '2026-10-12', '예정 주기 헤더에서 한 주기 전 날짜를 빼지 않음');
assert.equal(beforeCycle.end.toISOString().slice(0, 10), '2026-11-09');
assert.equal(app.contentDataInfo(contentFixture, '2026-10-11').current, false, '예정 공식 자료를 현재로 표시하지 않음');
assert.equal(app.cycleInfo(contentFixture, '2026-10-12').left, 28, '시작 당일 새 주기');
assert.equal(app.contentDataInfo(contentFixture, '2026-10-12').current, true, '적용 시작일 포함');
assert.equal(app.contentDataInfo(contentFixture, '2026-11-08').current, true, '적용 종료일 전까지 유효');
assert.equal(app.cycleInfo(contentFixture, '2026-11-09').start.toISOString().slice(0, 10), '2026-11-09', '종료일 일정 계산은 다음 주기로 이동');
assert.equal(app.contentDataInfo(contentFixture, '2026-11-09').expired, true, '자료 종료일 미포함');
assert.equal(app.contentDataInfo(contentFixture, '2026-12-07').current, false, '여러 주기가 지나도 과거 버프는 현재 자료가 되지 않음');
assert.equal(app.contentDataInfo({ ...contentFixture, dataStatus: 'unverified' }, '2026-10-23').current, false,
  '일정과 확인일만 있어도 미검증 버프는 현재 공식 자료가 아님');
assert.equal(app.contentDataInfo({ ...contentFixture, dataStatus: 'custom' }, '2026-10-23').custom, true);
for (const start of ['', '2026-02-30', 'wrong-date']) {
  assert.equal(app.cycleInfo({ ...contentFixture, start }, '2026-10-23').valid, false, '잘못된 시작일은 계산하지 않음');
  assert.equal(app.contentDataInfo({ ...contentFixture, dataStart: start }, '2026-10-23').current, false);
}
for (const period of [0, -1, 3.5, 'invalid', Infinity]) {
  assert.equal(app.cycleInfo({ ...contentFixture, period }, '2026-10-23').valid, false, '잘못된 주기는 계산하지 않음');
}
for (const override of [
  { start: '2026-02-30' }, { dataEnd: '2026-10-11' }, { verifiedAt: 'yesterday' },
  { sourceUrl: 'javascript:alert(1)' }, { dataStatus: 'trusted' }, { period: 1.5 },
  { sourceUrl: '' },
]) {
  assert.throws(() => app.normalizeStateData({ parties: [], contents: [{ ...contentFixture, ...override }] }, { strict: true }),
    /컨텐츠|공식/, '잘못된 날짜·상태·출처 JSON 가져오기 거부');
}
const emptyUserContent = app.normalizeStateData({ schemaVersion: 6, parties: [],
  contents: [{ ...contentFixture, dataStatus: 'custom', buff: '', rules: '' }] });
assert.equal(emptyUserContent.contents[0].buff, '', '사용자가 비운 버프는 오래된 기본값으로 복구하지 않음');
assert.equal(emptyUserContent.contents[0].rules, '');

const contentStateBeforeRender = app.getState();
app.setState({ ...contentStateBeforeRender, contents: [{ ...contentFixture, start: '2026-05-01',
  dataStart: '2026-05-01', dataEnd: '2026-05-29' }] });
app.renderContents();
assert.match(elements.get('content-grid').innerHTML, /<details class="ct-archive"><summary>이전 주기 자료 보기/);
assert.match(elements.get('content-grid').innerHTML, /검증 fixture 버프/, '지난 자료 원문 보존');
assert.doesNotMatch(elements.get('content-grid').innerHTML, /이번 주기 버프|현재 주기 버프/);
assert.match(elements.get('content-grid').innerHTML, /예상 주기/);
app.setState(contentStateBeforeRender);

const corroboratedFixture = { ...contentFixture, dataStatus: 'corroborated', sources: [
  { label: '공식 일정', url: contentFixture.sourceUrl, kind: 'official', scope: '주기 일정만' },
  { label: '커뮤니티 A', url: 'https://example.com/a', kind: 'community', scope: '이번 주기 버프·등장 몹' },
  { label: '커뮤니티 B', url: 'https://example.org/b', kind: 'community', scope: '이번 주기 버프 교차 확인' },
] };
app.replaceContentDefaults([corroboratedFixture, ...realContentDefaults.slice(1)]);
const trustedCorroborated = app.normalizeStateData({ schemaVersion: 7, parties: [], contents: [corroboratedFixture] }, { strict: true }).contents[0];
assert.equal(trustedCorroborated.dataStatus, 'corroborated', '관리 기본값과 내용·기간·출처가 같은 교차 확인 자료만 유지');
assert.equal(app.contentDataInfo(trustedCorroborated, '2026-10-23').official, false, '교차 확인은 공식 자료가 아님');
assert.equal(app.contentDataInfo(trustedCorroborated, '2026-10-23').current, true);
assert.equal(app.contentDataInfo(trustedCorroborated, '2026-10-23').label, '교차 확인 자료 · 비공식');
assert.match(app.contentDataInfo(trustedCorroborated, '2026-10-11').label, /예정 주기/);
assert.equal(app.contentDataInfo(trustedCorroborated, '2026-11-09').expired, true);
assert.equal(app.contentDataInfo(trustedCorroborated, '2026-11-09').current, false);
assert.match(app.contentDataInfo(trustedCorroborated, '2026-11-09').label, /이전 주기.*비공식/);
const differentSource = corroboratedFixture.sources.map((source, index) => index === 1 ? { ...source, scope: '임의 변경 범위' } : source);
for (const change of [{ buff: '조작 버프' }, { rules: '조작 규칙' }, { stages: [{ name: '내 층', mobs: '내 적' }] },
  { dataStart: '2026-10-13' }, { dataEnd: '2026-11-10' }, { verifiedAt: '2026-10-23' },
  { sourceUrl: 'https://example.net/forged' }, { sources: differentSource }, { sources: [] }, { dataStatus: 'official' }]) {
  const normalized = app.normalizeStateData({ schemaVersion: 7, parties: [], contents: [{ ...corroboratedFixture, ...change }] }, { strict: true }).contents[0];
  assert.equal(normalized.dataStatus, 'custom', '관리 기본값과 다른 인증 주장은 사용자 자료로 낮춤');
  assert.equal(app.contentDataInfo(normalized, '2026-10-23').current, false);
}
for (const sources of [null, {}, [null], Array(13).fill(corroboratedFixture.sources[1]),
  [{ ...corroboratedFixture.sources[1], url: 'javascript:alert(1)' }],
  [{ ...corroboratedFixture.sources[1], kind: 'trusted' }],
  [{ ...corroboratedFixture.sources[1], scope: '' }], [{ ...corroboratedFixture.sources[1], label: '' }]]) {
  assert.throws(() => app.normalizeStateData({ schemaVersion: 7, parties: [], contents: [{ ...corroboratedFixture, sources }] }, { strict: true }),
    /컨텐츠 출처/, '잘못된 출처 구조·URL·종류·빈 범위 거부');
}
app.replaceContentDefaults(realContentDefaults);

const announcedBanner = { ver: '3.8', phase: '예고 검사', start: '2026-11-12', end: '', announced: true };
assert.equal(app.bannerIsActive(announcedBanner, Date.parse('2026-11-12T12:00:00+09:00')), false, '예정 점검 종료 시각을 실제 출시로 자동 승격하지 않음');
assert.equal(app.bannerIsUpcoming(announcedBanner, Date.parse('2026-11-09T12:00:00+09:00')), true, '종료일 미공개 공식 예고 표시');
assert.equal(app.bannerIsUpcoming({ ...announcedBanner, start: '' }), true, '전체 일정 미정 공식 예고 표시');
assert.equal(app.bannerIsUpcoming({ ...announcedBanner, end: '2026-12-03' }, Date.parse('2026-12-04T00:00:00+09:00')), false, '종료일이 지난 예고를 현재 목록에서 제외');
assert.equal(app.bannerIsUpcoming({ start: '2026-11-12', end: '2026-12-03' }, Date.parse('2026-11-11T23:59:59+09:00')), true);
assert.equal(app.bannerIsUpcoming({ start: '2026-11-12', end: '2026-12-03' }, Date.parse('2026-11-12T00:00:00+09:00')), false);

const timedBanner = { start: '2026-09-10', end: '2026-09-29',
  startAt: '2026-09-10T11:00:00+09:00', endAt: '2026-09-29T12:59:59+09:00' };
assert.equal(app.bannerIsActive(timedBanner, Date.parse('2026-09-10T10:59:59+09:00')), false, '픽업 시작 시각 전');
assert.equal(app.bannerIsActive(timedBanner, Date.parse(timedBanner.startAt)), true, '픽업 시작 시각');
assert.equal(app.bannerIsActive(timedBanner, Date.parse(timedBanner.endAt)), true, '픽업 종료 시각 포함');
assert.equal(app.bannerIsActive(timedBanner, Date.parse('2026-09-29T13:00:00+09:00')), false, '픽업 종료 후');
assert.equal(app.bannerIsActive({ ...timedBanner, leaked: true }, Date.parse('2026-09-16')), false, '예고는 진행 중이 아님');
assert.equal(app.bannerIsActive({ start: '2026-07-16', end: '2026-07-16' }), true, '시각 없는 과거 배너 날짜 호환');

const originalBanners = app.getBanners();
const current38 = originalBanners.filter(b => b.ver === '3.8');
const active38 = date => current38.filter(b => app.bannerIsActive(b, Date.parse(date))).map(b => b.phase).join();
assert.equal(active38('2026-11-12T00:00:00+09:00'), '', '업데이트를 확인하기 전에는 자정에 진행 중으로 전환하지 않음');
assert.equal(active38('2026-11-12T12:00:36+09:00'), '전반,선택형');
assert.equal(active38('2026-12-03T10:59:59.999+09:00'), '전반,선택형');
assert.equal(active38('2026-12-03T11:00:00+09:00'), '선택형,후반');
assert.equal(active38('2026-12-21T12:59:59.999+09:00'), '선택형,후반');
assert.equal(active38('2026-12-21T13:00:00+09:00'), '');
const previousState = app.getState();
const oldSelection = app.normalizeStateData({ parties: [], pity: {
  selectedCharGroup: 'char-select-35', selectedWeaponGroup: 'weapon-select-35',
  charGroups: { 'char-select-35': { count: 49, guaranteed: true } },
  weaponGroups: { 'weapon-select-35': { count: 31 } },
}, records: [{ id: 'old-select', season: '3.5-선택형', type: 'char', charId: 'jiyan', copy: 0, pulls: 60 }] });
const select38 = current38.find(b => b.phase === '선택형');
assert.equal(oldSelection.pity.charGroups[select38.charPityGroup].count, 49);
assert.equal(oldSelection.pity.charGroups[select38.charPityGroup].guaranteed, true);
assert.equal(oldSelection.pity.weaponGroups[select38.weaponPityGroup].count, 31);
assert.equal(oldSelection.records[0].season, '3.5-선택형');
app.setState(oldSelection);
const beforeBoundary = JSON.stringify(app.getState());
clockNow = Date.parse('2026-12-03T10:59:59.999+09:00');
documentStub.listeners.visibilitychange[0]();
assert.equal(scheduledClock.delay, 1);
const overview = () => elements.get('planner-overview').innerHTML;
const history = () => elements.get('banner-cards').innerHTML;
assert.match(overview(), /릴리<\/b>[^]*?럴러바이/);
assert.match(overview(), /카멜리아<\/b>[^]*?날카로운 봄/);
assert.match(history(), /data-upcoming-banner="3\.8-후반"/);
clockNow++;
scheduledClock.fn();
assert.doesNotMatch(overview(), /럴러바이/);
assert.match(overview(), /서린 불꽃/);
assert.match(history(), /data-banner="3\.8-후반"/);
assert.doesNotMatch(history(), /data-banner="3\.8-전반"/);
clockNow = Date.parse('2026-12-21T13:00:00+09:00');
documentStub.listeners.visibilitychange[0]();
assert.match(overview(), /현재 확인된 픽업 일정이 없습니다/);
assert.equal(JSON.stringify(app.getState()), beforeBoundary, '마감, 탭 복귀, 선택형 이월 후 기존 기록 보존');
app.setState(previousState);
clockNow = initialClock;
documentStub.listeners.visibilitychange[0]();
const overviewState = app.normalizeStateData({
  owned: { jingran: true, qingxiao: true },
  parties: [
    { id: 'overview-a', name: '편성한 파티', members: ['jingran', null, null] },
    { id: 'overview-b', name: '빈 파티', members: [null, null, null] },
  ],
});
overviewState.schedules.push({ id: 'overview-schedule' });
app.setState(overviewState);
app.replaceBanners([
  { ver: '이전', phase: '전반', start: '2026-09-01', end: '2026-09-29', pickup: ['qingxiao'], rerun: [] },
  { ver: '3.6', phase: '후반', ...timedBanner, pickup: ['jingran'], rerun: ['hiyuki', 'mornye'], note: '<img onerror="alert(1)">' },
  { ver: '미확정', phase: '예고', start: '2026-09-15', end: '2026-10-01', pickup: ['qingxiao'], leaked: true },
]);
app.renderPlannerOverview(Date.parse('2026-09-16T12:00:00+09:00'));
const overviewHtml = elements.get('planner-overview').innerHTML;
assert.match(overviewHtml, /Ver 3\.6 · 후반/, '대시보드는 현재 진행 중인 모든 픽업 표시');
assert.match(overviewHtml, /Ver 이전/, '기간이 겹치는 두 번째 픽업 표시');
assert.doesNotMatch(overviewHtml, /Ver 미확정/, '미확정 픽업 제외');
assert.match(overviewHtml, /경연/, '신규 공명자 표시');
assert.match(overviewHtml, /히유키<\/b>.*?복각[\s\S]*?서린 불꽃/);
assert.match(overviewHtml, /모니에<\/b>.*?복각[\s\S]*?별하늘 연산 측정기/);
assert.match(overviewHtml, /보유 캐릭터 2명/, '대시보드 보유 캐릭터 수');
assert.match(overviewHtml, /편성 파티 1개/, '빈 파티는 편성 파티 수에서 제외');
assert.match(overviewHtml, /픽업 계획 1개/, '대시보드 픽업 계획 수');
assert.doesNotMatch(overviewHtml, /<img onerror=/, '안전하지 않은 배너 메모는 홈에 표시하지 않음');
app.renderPlannerOverview(Date.parse('2027-01-01T12:00:00+09:00'));
assert.match(elements.get('planner-overview').innerHTML, /현재 확인된 픽업 일정이 없습니다/, '확정 픽업이 없을 때 빈 상태');
overviewState.owned.qingxiao = false;
overviewState.parties[0].members = [null, null, null];
overviewState.schedules = [];
app.save();
assert.match(elements.get('planner-overview').innerHTML, /보유 캐릭터 1명/, '저장 즉시 요약 보유 수 갱신');
assert.match(elements.get('planner-overview').innerHTML, /편성 파티 0개/, '저장 즉시 요약 파티 수 갱신');
assert.match(elements.get('planner-overview').innerHTML, /픽업 계획 0개/, '저장 즉시 요약 일정 수 갱신');
app.replaceBanners(originalBanners);

const navigationTabs = ['planner', 'materials', 'roster'].map(name => {
  const button = new FakeElement(`nav-${name}`);
  button.dataset.tab = name;
  return button;
});
const navigationPanels = navigationTabs.map(button => new FakeElement(`tab-${button.dataset.tab}`));
const originalQuerySelectorAll = documentStub.querySelectorAll;
documentStub.querySelectorAll = selector => selector === '.tab-btn' ? navigationTabs
  : selector === '.tab-panel' ? navigationPanels : [];
app.handleQuickNavigation({ target: { closest: () => ({ dataset: { goTab: 'materials' } }) } });
assert.equal(navigationTabs[1].attributes['aria-current'], 'page', '바로가기 실행 시 활성 메뉴 접근성 표시');
assert.equal(navigationTabs[1].attributes['aria-controls'], 'tab-materials', '메뉴가 연결된 패널 식별');
assert.equal(navigationTabs[1].focusCount, 1, '다른 탭 바로가기 키보드 포커스 이동');
assert.equal(navigationPanels[0].hidden, true, '비활성 패널 숨김');
assert.equal(navigationPanels[1].hidden, false, '활성 패널 표시');
app.handleQuickNavigation({ target: { closest: () => ({ dataset: { jumpSection: 'wallet-section' } }) } });
const walletSection = elements.get('wallet-section');
assert.equal(walletSection.open, true, '재화 계산기 바로가기는 접힌 상세 영역도 펼침');
assert.equal(walletSection.attributes.tabindex, '-1', '섹션은 순차 탭 순서에 추가하지 않고 프로그램 포커스만 허용');
assert.equal(walletSection.focusCount, 1, '섹션 이동 시 키보드 포커스 이동');
assert.equal(walletSection.lastScroll.block, 'start', '섹션 상단으로 이동');
let keyPrevented = false;
elements.get('tabs').listeners.keydown[0]({
  key: 'End', target: { closest: () => navigationTabs[0] }, preventDefault() { keyPrevented = true; },
});
assert.equal(keyPrevented, true, '메뉴 탐색키의 페이지 스크롤 방지');
assert.equal(navigationTabs[2].attributes['aria-current'], 'page', 'End 키로 마지막 메뉴 선택');
assert.equal(navigationTabs[2].focusCount, 1, '메뉴 탐색키 포커스 이동');
elements.get('tabs').listeners.keydown[0]({
  key: 'ArrowRight', target: { closest: () => navigationTabs[2] }, preventDefault() {},
});
assert.equal(navigationTabs[0].attributes['aria-current'], 'page', '오른쪽 화살표로 첫 메뉴 순환');
documentStub.querySelectorAll = originalQuerySelectorAll;

app.setState(app.normalizeStateData({
  parties: [],
  records: [
    { id: 'legacy-hiyuki', season: '히유키 픽업', type: 'char', charId: 'hiyuki', copy: 0, pulls: 70 },
    { id: 'rerun-hiyuki', season: '3.6-후반', type: 'char', charId: 'hiyuki', copy: 1, pulls: 60 },
  ],
}));
app.renderBannerCards(Date.parse('2026-11-29T12:00:00+09:00'));
const bannerHtml = elements.get('banner-cards').innerHTML;
assert.equal((bannerHtml.match(/data-del-record="legacy-hiyuki"/g) || []).length, 1,
  '이름 기반 과거 기록은 복각 카드에 중복 표시하지 않음');
const bannerSections = bannerHtml.split('data-banner="');
assert.match(bannerSections.find(section => section.startsWith('3.3-전반"')), /data-del-record="legacy-hiyuki"/,
  '이름 기반 기록은 기존 최초 배너에 유지');
assert.match(bannerSections.find(section => section.startsWith('3.6-후반"')), /data-del-record="rerun-hiyuki"/,
  '버전 키 기반 복각 기록은 해당 배너에 유지');
assert.equal(app.getState().records[0].season, '히유키 픽업', '표시 수정으로 저장된 시즌명을 변경하지 않음');

assert.equal(app.partyRoleKey({ role: '딜러' }), 'dealer', '딜러 역할 분류');
assert.equal(app.partyRoleKey({ role: '딜러/힐러' }), 'dealer', '복합 역할은 주 역할인 딜러로 분류');
assert.equal(app.partyRoleKey({ role: '서포터/서브딜러' }), 'subdealer', '서브딜러 역할 분류');
assert.equal(app.partyRoleKey({ role: '서브딜러/힐러' }), 'subdealer', '복합 역할은 주 역할인 서브딜러로 분류');
assert.equal(app.partyRoleKey({ role: '힐러/버퍼' }), 'healer', '힐러 역할 분류');
assert.equal(app.partyRoleKey({}), 'dealer', '역할 없는 커스텀 캐릭터 기본 분류');
const customRoleState = app.normalizeStateData({
  parties: [],
  customChars: [{ id: 'custom-healer', name: '테스트 힐러', rarity: 5, element: 'spectro', role: '힐러' }],
});
assert.equal(customRoleState.customChars[0].role, '힐러', '커스텀 캐릭터 역할 저장');

const partyState = app.normalizeStateData({
  owned: { jiyan: true, yinlin: true, shorekeeper: true },
  parties: [
    { id: 'general-a', name: '일반 A', members: ['jiyan', null, null], tag: '' },
    { id: 'general-b', name: '일반 B', members: [null, null, null], tag: '' },
    { id: 'content-a', name: '탑 파티', members: ['yinlin', null, null], tag: 'tower' },
  ],
});
app.setState(partyState);
assert.equal(app.memberPlacementIssue('general-b', 0, 'jiyan')?.code, 'other-party',
  '일반 파티 사이 캐릭터 중복 차단');
assert.equal(app.memberPlacementIssue('general-b', 0, 'yinlin')?.code, 'other-party',
  '일반 파티는 콘텐츠 파티에서 사용 중인 캐릭터도 차단');
assert.equal(app.memberPlacementIssue('content-a', 1, 'jiyan'), null,
  '콘텐츠 파티는 다른 파티 캐릭터 재사용 허용');
assert.equal(app.setMember('general-b', 0, 'jiyan', { silent: true }), false,
  '일반 파티 중복 편성 저장 차단');
assert.equal(app.setMember('general-b', 0, 'yinlin', { silent: true }), false,
  '일반 파티는 콘텐츠 파티 캐릭터 중복 저장도 차단');
assert.equal(app.setMember('content-a', 1, 'jiyan', { silent: true }), true,
  '콘텐츠 파티 중복 편성 저장 허용');
assert.equal(app.memberPlacementIssue('content-a', 2, 'jiyan')?.code, 'same-party',
  '콘텐츠 파티 안의 동일 캐릭터 중복은 차단');
assert.deepEqual(Array.from(app.generalModeConflicts(partyState.parties[2])), ['jiyan'],
  '콘텐츠를 해제할 때 일반 파티 충돌 감지');

app.openPicker('general-b', 0);
const pickerHtml = elements.get('picker-grid').innerHTML;
assert.match(pickerHtml, /딜러/, '캐릭터 선택 창 딜러 그룹 렌더링');
assert.match(pickerHtml, /서브딜러/, '캐릭터 선택 창 서브딜러 그룹 렌더링');
assert.match(pickerHtml, /힐러/, '캐릭터 선택 창 힐러 그룹 렌더링');
assert.match(pickerHtml, /일반 A 편성 중/, '다른 일반 파티 캐릭터 선택 불가 사유 표시');
assert.match(pickerHtml, /탑 파티 편성 중/, '콘텐츠 파티 캐릭터도 일반 파티에서 선택 불가 사유 표시');
assert.doesNotMatch(pickerHtml, /미보유/, '캐릭터 선택 창에는 보유 캐릭터만 표시');

const partyChange = elements.get('party-list').listeners.change?.[0];
const tagTarget = {
  value: '',
  dataset: { partyTag: 'content-a' },
  closest(selector) { return selector === '[data-party-tag]' ? this : null; },
};
partyChange({ target: tagTarget });
assert.equal(partyState.parties[2].tag, 'tower', '중복 상태에서는 콘텐츠 선택 해제 차단');
assert.equal(tagTarget.value, 'tower', '차단 시 콘텐츠 선택값 복원');

// 파티 변경 후 콘텐츠 탭을 다시 열어도 연결 파티가 이전 편성으로 남지 않아야 합니다.
app.setState(app.normalizeStateData({
  owned: { yinlin: true, shorekeeper: true },
  parties: [
    { id: 'linked', name: '연동 확인 파티', members: [null, null, null], tag: 'tower' },
    { id: 'unlinked', name: '이동 목적지', members: [null, null, null], tag: '' },
  ],
}));
assert.equal(app.setMember('linked', 0, 'yinlin'), true);
assert.match(elements.get('content-grid').innerHTML, /title="음림 ·/, '멤버 추가가 연결 파티에 즉시 표시');
app.setMember('linked', 0, null);
assert.doesNotMatch(elements.get('content-grid').innerHTML, /title="음림 ·/, '멤버 제거가 연결 파티에 즉시 표시');

app.setMember('linked', 0, 'shorekeeper');
const dragSource = {
  dataset: { dragChar: 'shorekeeper', partyId: 'linked', idx: '0' },
  closest(selector) { return selector === '[data-drag-char]' ? this : null; },
};
documentStub.listeners.dragstart[0]({ target: dragSource, dataTransfer: { setData() {} } });
const dropTarget = {
  dataset: { partyId: 'unlinked', idx: '0' },
  classList: { remove() {} },
  closest(selector) { return selector === '[data-slot]' ? this : null; },
};
documentStub.listeners.drop[0]({ target: dropTarget, preventDefault() {} });
assert.equal(app.getState().parties[1].members[0], 'shorekeeper', '드래그로 다른 파티 이동');
assert.doesNotMatch(elements.get('content-grid').innerHTML, /title="파수인 ·/, '드래그 이동이 연결 파티에 즉시 표시');

app.setMember('linked', 0, 'yinlin');
const unownTarget = {
  dataset: { toggleOwn: 'yinlin' },
  closest(selector) { return selector === '[data-toggle-own]' ? this : null; },
};
elements.get('roster-grid').listeners.click[0]({ target: unownTarget });
assert.doesNotMatch(elements.get('content-grid').innerHTML, /title="음림 ·/, '보유 해제에 따른 파티 제거도 즉시 표시');
const deleteTarget = {
  dataset: { delParty: 'linked' },
  closest(selector) { return selector === '[data-del-party]' ? this : null; },
};
elements.get('party-list').listeners.click[0]({ target: deleteTarget });
assert.doesNotMatch(elements.get('content-grid').innerHTML, /연동 확인 파티/, '파티 삭제가 연결 목록에 즉시 표시');

const xssInput = {
  parties: [],
  contents: [{
    id: 'tower',
    icon: '<img src=x onerror=alert(1)>',
    name: '<img src=x onerror=alert(1)>',
    start: '2026-07-01',
    period: 14,
    rules: '규칙',
    buff: '버프',
    stages: [],
  }],
};
const normalizedXss = app.normalizeStateData(xssInput);
assert.equal(normalizedXss.contents[0].icon, '🗼', '가져온 컨텐츠 아이콘 무시');
assert.match(app.esc(normalizedXss.contents[0].name), /^&lt;img src=x onerror=alert/, '동적 텍스트 이스케이프');
assert.throws(() => app.normalizeStateData(xssInput, { strict: true }), /아이콘/, '변조 아이콘 백업 거부');
assert.throws(() => app.normalizeStateData({ parties: 'bad' }, { strict: true }), /최상위 구조/, '잘못된 중첩 타입 거부');
assert.throws(() => app.normalizeStateData({
  parties: [], customChars: [{ id: 'constructor', name: '위험 키', rarity: 5, element: 'fusion' }],
}, { strict: true }), /커스텀 캐릭터 ID/, '프로토타입 위험 ID 거부');

const calcState = app.normalizeStateData({
  parties: [],
  calc: { astrite: 1600, lunite: 0, charTickets: 5, weaponTickets: 7 },
});
app.setState(calcState);
assert.equal(app.calculatorPullsForSchedule({ goal: '명함' }), 15, '캐릭터 목표 티켓 합산');
assert.equal(app.calculatorPullsForSchedule({ goal: '전무만' }), 17, '전무 목표 티켓 합산');
assert.equal(app.calculatorPullsForSchedule({ goal: '명함+전무' }), 22, '복합 목표 티켓 합산');

const legacyCalc = app.normalizeStateData({ parties: [], calc: { astrite: 160 } });
assert.equal(JSON.stringify(legacyCalc.calc.purchases), '[]', '기존 백업은 빈 충전 계획으로 마이그레이션');
assert.equal(legacyCalc.calc.legacyLuniteReview, false, '달빛이 없는 기존 백업은 확인 안내 생략');
const ambiguousLegacyCalc = app.normalizeStateData({ schemaVersion: 2, parties: [], calc: { lunite: 8080 } });
assert.equal(ambiguousLegacyCalc.calc.lunite, 8080, '기존 달빛 값은 임의로 삭제하지 않음');
assert.equal(ambiguousLegacyCalc.calc.legacyLuniteReview, true, '기존 달빛 출처 확인 안내 표시');
const currentCalc = app.normalizeStateData({ schemaVersion: 4, parties: [], calc: { lunite: 8080 } });
assert.equal(currentCalc.calc.legacyLuniteReview, false, '현재 버전 보유 달빛은 재확인하지 않음');

const kuroRegular = { base: 6480, platform: 'kuro', first: false };
const kuroFirst = { base: 6480, platform: 'kuro', first: true };
const psFirst = { base: 6480, platform: 'ps5', first: true };
assert.equal(app.lunitePurchasePrice(kuroRegular), 119000, '쿠로 공식 6480 팩 가격');
assert.equal(app.lunitePurchasePrice(psFirst), 130900, 'PS5 6480 팩 가격');
assert.equal(app.lunitePurchaseAmount(kuroRegular), 8080, '6480 팩 이후 구매 지급량');
assert.equal(app.lunitePurchaseAmount(kuroFirst), 12960, '6480 팩 첫 충전 지급량');
assert.equal(app.lunitePurchaseAmount({ base: 60, platform: 'kuro', first: false }), 60, '60 팩 이후 구매 보너스 없음');

const firstPlan = app.normalizeStateData({
  parties: [], calc: {
    purchasePlatform: 'kuro', purchasePack: 6480, purchaseFirst: true, purchases: [],
  },
});
let purchaseResult = app.addSelectedLunitePurchase(firstPlan.calc);
assert.equal(purchaseResult.ok, true, '첫 충전 계획 추가');
assert.equal(app.purchasePlanTotals(firstPlan.calc).won, 119000, '첫 충전 예상 결제액');
assert.equal(app.purchasePlanTotals(firstPlan.calc).lunite, 12960, '첫 충전 계획 달빛 합계');
assert.equal(app.calculatorPullsForSchedule({ goal: '명함' }, firstPlan.calc), 81, '첫 충전 계획을 뽑기 수에 합산');

firstPlan.calc.purchaseFirst = true;
purchaseResult = app.addSelectedLunitePurchase(firstPlan.calc);
assert.equal(purchaseResult.ok, false, '같은 팩 첫 충전 중복 차단');
assert.equal(purchaseResult.reason, 'first-used', '첫 충전 중복 사유');
assert.equal(firstPlan.calc.purchases.length, 1, '중복 차단 시 구매 계획 유지');

firstPlan.calc.purchaseFirst = false;
purchaseResult = app.addSelectedLunitePurchase(firstPlan.calc);
assert.equal(purchaseResult.ok, true, '같은 팩 이후 구매는 반복 허용');
assert.equal(app.purchasePlanTotals(firstPlan.calc).won, 238000, '첫 충전과 이후 구매 지출 합산');
assert.equal(app.purchasePlanTotals(firstPlan.calc).lunite, 21040, '첫 충전과 이후 구매 달빛 합산');

firstPlan.calc.purchasePack = 3280;
firstPlan.calc.purchaseFirst = true;
assert.equal(app.addSelectedLunitePurchase(firstPlan.calc).ok, true, '다른 팩 첫 충전은 별도 허용');
assert.throws(() => app.normalizeStateData({
  parties: [], calc: { purchases: [kuroFirst, kuroFirst] },
}, { strict: true }), /한 번만/, '가져오기에서도 첫 충전 중복 거부');

app.setState(firstPlan);
app.renderPityCalc();
const calculatorHtml = elements.get('pity-calc').innerHTML;
assert.match(calculatorHtml, /예상 결제액/, '원화 지출 요약 렌더링');
assert.match(calculatorHtml, /role="region" tabindex="0" aria-label="플랫폼별 달빛 팩 가격과 보너스 비교표"/, '모바일 가격표 키보드 접근 가능');
assert.match(calculatorHtml, /PlayStation 5 \(KR\)/, '플랫폼 선택 렌더링');
assert.match(calculatorHtml, /공용 재화 .*두 배너에 동시에 사용할 수 없습니다/, '공용 재화 중복 사용 경고');
assert.match(calculatorHtml, /별의 소리 \(Astrite\)/, '공식 재화명 렌더링');
assert.doesNotMatch(calculatorHtml, /data-addlunite|첫구매 2배|달빛살/, '오해를 부르는 기존 빠른 버튼 제거');

const calcRoot = elements.get('pity-calc');
const calcClick = calcRoot.listeners.click?.[0];
const calcInput = calcRoot.listeners.input?.[0];
const calcChange = calcRoot.listeners.change?.[0];
assert.equal(typeof calcClick, 'function', '계산기 클릭 이벤트 연결');
assert.equal(typeof calcInput, 'function', '계산기 입력 이벤트 연결');
assert.equal(typeof calcChange, 'function', '계산기 변경 이벤트 연결');
const calcTarget = ({ id = '', value = '', checked = false, dataSelector = '', dataset = {} } = {}) => ({
  id, value, checked, dataset,
  closest(selector) {
    if (id && selector === `#${id}`) return this;
    if (dataSelector && selector === dataSelector) return this;
    return null;
  },
});

const eventState = app.normalizeStateData({ schemaVersion: 4, parties: [], calc: {} });
app.setState(eventState);
app.renderPityCalc();
documentStub.getElementById('calc-platform').focusCount = 0;
calcChange({ target: calcTarget({ id: 'calc-platform', value: 'ps5' }) });
assert.equal(eventState.calc.purchasePlatform, 'ps5', '플랫폼 변경 이벤트 반영');
assert.equal(elements.get('calc-platform').focusCount, 1, '플랫폼 변경 후 키보드 포커스 복원');

calcChange({ target: calcTarget({ id: 'calc-first', checked: true }) });
assert.equal(eventState.calc.purchaseFirst, true, '첫 충전 선택 이벤트 반영');
calcChange({ target: calcTarget({ id: 'calc-pack', value: '3280' }) });
assert.equal(eventState.calc.purchasePack, 3280, '팩 변경 이벤트 반영');
assert.equal(eventState.calc.purchaseFirst, false, '팩 변경 시 첫 충전 선택 초기화');
calcChange({ target: calcTarget({ id: 'calc-first', checked: true }) });
documentStub.getElementById('calc-add-purchase').focusCount = 0;
calcClick({ target: calcTarget({ id: 'calc-add-purchase' }) });
assert.equal(eventState.calc.purchases.length, 1, '구매 계획 추가 이벤트 반영');
assert.equal(app.purchasePlanTotals(eventState.calc).won, 71500, 'PS5 3280 팩 지출 이벤트 합산');
assert.equal(elements.get('calc-add-purchase').focusCount, 1, '구매 계획 추가 후 버튼 포커스 복원');

elements.get('calc-add-purchase').focusCount = 0;
calcClick({ target: calcTarget({ dataSelector: '[data-remove-purchase]', dataset: { removePurchase: '0' } }) });
assert.equal(eventState.calc.purchases.length, 0, '구매 계획 개별 삭제 이벤트 반영');
assert.equal(elements.get('calc-add-purchase').focusCount, 1, '마지막 계획 삭제 후 추가 버튼으로 포커스 이동');
calcClick({ target: calcTarget({ id: 'calc-add-purchase' }) });
assert.equal(eventState.calc.purchases.length, 1, '이후 구매 계획 다시 추가');
elements.get('calc-add-purchase').focusCount = 0;
calcClick({ target: calcTarget({ id: 'calc-clear-purchases' }) });
assert.equal(eventState.calc.purchases.length, 0, '구매 계획 전체 삭제 이벤트 반영');
assert.equal(elements.get('calc-add-purchase').focusCount, 1, '전체 삭제 후 추가 버튼으로 포커스 이동');

documentStub.getElementById('calc-lunite').focusCount = 0;
calcInput({ target: calcTarget({ id: 'calc-lunite', value: '160' }) });
assert.equal(eventState.calc.lunite, 160, '보유 달빛 입력 이벤트 반영');
assert.equal(elements.get('calc-lunite').focusCount, 0, '숫자 입력 변경 후 같은 칸에 포커스를 가두지 않음');
assert.match(elements.get('calc-result').innerHTML, /공용 재화 <b>160<\/b> = <b>1뽑<\/b>/, '숫자 입력 시 결과 영역만 갱신');
calcClick({ target: calcTarget({ id: 'calc-add-purchase' }) });
assert.equal(eventState.calc.lunite, 160, '재화 입력 직후 구매 버튼을 눌러도 보유값 유지');
const negativeLuniteTarget = calcTarget({ id: 'calc-lunite', value: '-160' });
calcChange({ target: negativeLuniteTarget });
assert.equal(eventState.calc.lunite, 0, '음수 보유 달빛을 0으로 정규화');
assert.equal(negativeLuniteTarget.value, '0', '정규화한 숫자를 입력칸에도 반영');

const legacyEventState = app.normalizeStateData({ schemaVersion: 2, parties: [], calc: { lunite: 8080 } });
app.setState(legacyEventState);
app.renderPityCalc();
assert.match(elements.get('pity-calc').innerHTML, /기존 달빛 값을 확인해 주세요/, '기존 모의 충전값 확인 안내 렌더링');
documentStub.getElementById('calc-lunite').focusCount = 0;
calcClick({ target: calcTarget({ id: 'calc-legacy-clear' }) });
assert.equal(legacyEventState.calc.lunite, 0, '기존 달빛 초기화 이벤트 반영');
assert.equal(legacyEventState.calc.legacyLuniteReview, false, '초기화 후 확인 안내 해제');
assert.equal(elements.get('calc-lunite').focusCount, 1, '기존값 처리 후 달빛 입력으로 포커스 이동');

function activeState({ charId = 'xuanling', saved = 100, count = 30, guaranteed = false } = {}) {
  return app.normalizeStateData({
    parties: [],
    schedules: [{
      id: 'schedule-active', charId, name: '진행 일정', start: '2026-07-10', end: '2026-07-30',
      saved, goal: '명함', memo: '',
    }],
    pity: {
      selectedCharGroup: 'char-event',
      selectedWeaponGroup: 'weapon-event',
      charGroups: {
        'char-event': { count, guaranteed },
        'char-select-35': { count: 44, guaranteed: false },
      },
      weaponGroups: { 'weapon-event': { count: 0 } },
    },
  });
}

let effectState = activeState();
app.setState(effectState);
const activeRecord = { id: 'record-active', season: '3.5-전반', type: 'char', charId: 'xuanling', copy: 0, pulls: 70, lost: false };
app.applyRecordSideEffects(activeRecord);
assert.equal(effectState.pity.charGroups['char-event'].count, 0, '현재 배너 천장 초기화');
assert.equal(effectState.schedules[0].saved, 30, '현재 배너 일정 뽑기 차감');
app.revertRecordSideEffects(activeRecord);
assert.equal(effectState.pity.charGroups['char-event'].count, 30, '기록 삭제 시 천장 복원');
assert.equal(effectState.schedules[0].saved, 100, '기록 삭제 시 일정 복원');

effectState = activeState();
app.setState(effectState);
const pastRecord = { id: 'record-past', season: '1.0-전반', type: 'char', charId: 'jiyan', copy: 0, pulls: 70, lost: false };
app.applyRecordSideEffects(pastRecord);
assert.equal(effectState.pity.charGroups['char-event'].count, 30, '과거 기록이 현재 천장을 건드리지 않음');
assert.equal(effectState.schedules[0].saved, 100, '과거 기록이 현재 일정을 건드리지 않음');
assert.equal(pastRecord.effects, undefined, '과거 기록에 복원 효과를 저장하지 않음');

effectState = activeState({ charId: 'jiyan', saved: 90, count: 22 });
effectState.schedules[0].end = '2026-08-19';
app.setState(effectState);
const selectionRecord = { id: 'record-select', season: '3.5-선택형', type: 'char', charId: 'jiyan', copy: 0, pulls: 40, lost: false };
app.applyRecordSideEffects(selectionRecord);
assert.equal(effectState.pity.charGroups['char-event'].count, 22, '일반 천장 그룹 유지');
assert.equal(effectState.pity.charGroups['char-select-35'].count, 0, '선택형 천장 그룹만 초기화');

effectState = activeState({ charId: 'jiyan', saved: 90, count: 22 });
effectState.schedules[0].end = '2026-08-19';
app.setState(effectState);
const aliasRecord = {
  id: 'record-alias', season: '기염 픽업', type: 'char', charId: 'jiyan', copy: 0,
  pulls: 40, lost: false, scheduleId: 'schedule-active',
};
app.applyRecordSideEffects(aliasRecord);
assert.equal(effectState.pity.charGroups['char-event'].count, 22, '종료된 시즌 별칭이 일반 천장을 건드리지 않음');
assert.equal(effectState.pity.charGroups['char-select-35'].count, 0, '연결된 일정으로 현재 선택형 배너를 찾음');
assert.equal(effectState.schedules[0].saved, 50, '별칭 기록도 연결한 일정만 차감');

effectState = activeState({ count: 18 });
app.setState(effectState);
const correctedRecord = {
  id: 'record-corrected', season: '3.5-전반', type: 'char', charId: 'jiyan', copy: 0,
  pulls: 35, lost: false,
};
app.applyRecordSideEffects(correctedRecord);
assert.equal(effectState.pity.charGroups['char-event'].count, 18, '대상과 맞지 않는 현재 시즌의 천장을 유지');
assert.equal(effectState.pity.charGroups['char-select-35'].count, 0, '대상 캐릭터의 유일한 현재 배너로 보정');

effectState = activeState({ guaranteed: false });
app.setState(effectState);
const lostRecord = { id: 'record-lost', season: '3.5-전반', type: 'char', charId: 'xuanling', copy: 0, pulls: 50, lost: true };
app.applyRecordSideEffects(lostRecord);
assert.equal(effectState.pity.charGroups['char-event'].guaranteed, true, '픽뚫 기록 후 확정 상태');

effectState = activeState({ saved: 160, count: 40 });
app.setState(effectState);
const firstRecord = { id: 'record-first', season: '3.5-전반', type: 'char', charId: 'xuanling', copy: 0, pulls: 30, lost: false };
const secondRecord = { id: 'record-second', season: '3.5-전반', type: 'char', charId: 'xuanling', copy: 1, pulls: 30, lost: false };
app.applyRecordSideEffects(firstRecord);
app.applyRecordSideEffects(secondRecord);
effectState.records = [firstRecord, secondRecord];
app.rebaseRecordEffectsForDeletion(firstRecord);
app.revertRecordSideEffects(firstRecord);
effectState.records = effectState.records.filter(record => record.id !== firstRecord.id);
assert.equal(effectState.schedules[0].saved, 100, '이전 기록 삭제가 최신 효과를 덮지 않음');
app.rebaseRecordEffectsForDeletion(secondRecord);
app.revertRecordSideEffects(secondRecord);
effectState.records = effectState.records.filter(record => record.id !== secondRecord.id);
assert.equal(effectState.schedules[0].saved, 160, '오래된 기록부터 삭제해도 일정 완전 복원');
assert.equal(effectState.pity.charGroups['char-event'].count, 40, '오래된 기록부터 삭제해도 천장 완전 복원');
assert.equal(effectState.schedules[0].effectOwner, null, '삭제된 일정 효과 소유자가 남지 않음');
assert.equal(effectState.pity.charGroups['char-event'].effectOwner, null, '삭제된 천장 효과 소유자가 남지 않음');

effectState = activeState({ saved: 100, count: 25 });
app.setState(effectState);
const weaponRecord = { id: 'record-weapon', season: '3.5-전반', type: 'weapon', charId: 'xuanling', copy: 0, pulls: 40, lost: false };
app.applyRecordSideEffects(weaponRecord);
assert.equal(effectState.schedules[0].saved, 100, '전무 기록이 캐릭터 전용 일정을 차감하지 않음');

console.log('앱 회귀 테스트 통과: 파티 역할·중복 규칙, 마이그레이션, 충전 계획, 가져오기, 목표 계산, 천장·일정 효과');
