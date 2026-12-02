import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const errors = [];
const check = (condition, message) => { if (!condition) errors.push(message); };
const read = relative => fs.readFileSync(path.join(root, relative), 'utf8');
const exists = relative => fs.existsSync(path.join(root, relative));
const safeId = value => typeof value === 'string' && /^[A-Za-z0-9_-]{1,80}$/.test(value);
const validDate = value => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
};

const required = [
  'index.html', 'css/style.css', 'js/data.js', 'js/app.js', 'sw.js',
  'css/recommendations.css', 'js/teams.js', 'js/optimizer.js', 'js/recommendations.js',
  'css/progress.css', 'js/progress.js',
  'manifest.webmanifest', 'icons/app-180.v2.png', 'icons/app-192.v2.png', 'icons/app-512.v2.png',
];
required.forEach(file => check(exists(file), `필수 파일 누락: ${file}`));

for (const file of ['js/data.js', 'js/teams.js', 'js/app.js', 'js/optimizer.js', 'js/recommendations.js', 'js/progress.js', 'sw.js']) {
  try { new vm.Script(read(file), { filename: file }); }
  catch (error) { errors.push(`${file} 구문 오류: ${error.message}`); }
}

let manifest = null;
try { manifest = JSON.parse(read('manifest.webmanifest')); }
catch (error) { errors.push(`manifest JSON 오류: ${error.message}`); }

if (manifest) {
  ['name', 'short_name', 'start_url', 'display', 'icons'].forEach(key =>
    check(manifest[key], `manifest 필수 키 누락: ${key}`));
  check(Array.isArray(manifest.icons) && manifest.icons.length > 0, 'manifest 아이콘이 없습니다.');
  const manifestUrl = new URL('https://example.test/manifest.webmanifest');
  const startUrl = new URL(manifest.start_url, manifestUrl);
  const scopeUrl = new URL(manifest.scope || './', manifestUrl);
  check(startUrl.href.startsWith(scopeUrl.href), 'manifest start_url이 scope 밖에 있습니다.');
  const startFile = startUrl.pathname.replace(/^\//, '') || 'index.html';
  check(exists(startFile), `manifest start_url 파일 누락: ${manifest.start_url}`);
  for (const icon of manifest.icons || []) {
    check(!String(icon.purpose || '').split(/\s+/).includes('maskable'), '전용 안전 여백 파일 없는 maskable 아이콘 선언이 있습니다.');
    check(exists(icon.src), `manifest 아이콘 파일 누락: ${icon.src}`);
    check(icon.type === 'image/png', `manifest 아이콘 MIME 오류: ${icon.src}`);
    if (!exists(icon.src) || icon.type !== 'image/png') continue;
    const png = fs.readFileSync(path.join(root, icon.src));
    const signature = png.subarray(0, 8).toString('hex');
    check(signature === '89504e470d0a1a0a', `PNG 서명 오류: ${icon.src}`);
    if (png.length >= 24) {
      const actual = `${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`;
      check(icon.sizes === actual, `아이콘 크기 불일치: ${icon.src} (${icon.sizes} != ${actual})`);
    }
  }
}

const html = read('index.html');
const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
const seenIds = new Set();
ids.forEach(id => {
  check(!seenIds.has(id), `HTML 중복 id: ${id}`);
  seenIds.add(id);
});

const htmlLocalAssets = new Set();
const htmlLocalRequests = new Set();
// The packaging step places the planner under wuwa/ and the hub at its parent.
function sourceForPlannerPath(relative) {
  if (relative === '../') return 'games/index.html';
  if (relative === '../shared/theme.css') return 'shared/theme.css';
  return relative;
}
for (const match of html.matchAll(/<(\w+)\b[^>]*?\b(?:src|href)=(['"])(.*?)\2/g)) {
  const value = match[3].split(/[?#]/)[0];
  if (!value || /^(?:https?:|data:|#)/.test(value)) continue;
  check(exists(sourceForPlannerPath(value)), `HTML 로컬 자산 누락: ${value}`);
  if (match[1] === 'a') continue;
  htmlLocalAssets.add(value.replace(/^\.\//, ''));
  htmlLocalRequests.add(match[3].split('#')[0].replace(/^\.\//, ''));
}
for (const match of html.matchAll(/<label\b([^>]*)>([\s\S]*?)<\/label>/g)) {
  const forMatch = match[1].match(/\bfor=(['"])(.*?)\1/);
  if (forMatch) check(seenIds.has(forMatch[2]), `label for 대상 누락: ${forMatch[2]}`);
  else check(/<(?:input|select|textarea)\b/.test(match[2]), `입력과 연결되지 않은 label: ${match[2].replace(/<[^>]+>/g, '').trim()}`);
}
for (const match of read('css/style.css').matchAll(/url\((['"]?)([^)'"\s]+)\1\)/g)) {
  const value = match[2].split(/[?#]/)[0];
  if (/^(?:https?:|data:)/.test(value)) continue;
  check(exists(path.normalize(path.join('css', value))), `CSS 로컬 자산 누락: ${value}`);
}

const sw = read('sw.js');
const shellMatch = sw.match(/const APP_SHELL\s*=\s*\[([\s\S]*?)\];/);
check(shellMatch, '서비스 워커 APP_SHELL을 찾을 수 없습니다.');
const shellAssets = new Set();
const shellRequests = new Set();
for (const match of shellMatch?.[1].matchAll(/['"](\.\.?\/[^'"]*)['"]/g) || []) {
  const request = match[1].replace(/^\.\//, '') || 'index.html';
  const relative = request.split(/[?#]/)[0];
  check(exists(sourceForPlannerPath(relative)), `APP_SHELL 파일 누락: ${relative}`);
  shellAssets.add(relative);
  shellRequests.add(request);
}
htmlLocalAssets.forEach(asset => check(shellAssets.has(asset), `HTML 핵심 자산이 APP_SHELL에 없습니다: ${asset}`));
htmlLocalRequests.forEach(asset => check(shellRequests.has(asset), `버전 포함 자산이 오프라인 캐시에 없습니다: ${asset}`));
check(sw.includes("const CACHE_PREFIX = 'wuwa-toolkit-planner-'"), '서비스 워커 캐시 접두사가 없습니다.');
check(sw.includes("k.startsWith(CACHE_PREFIX)"), '서비스 워커가 자체 캐시만 정리하지 않습니다.');
check(sw.includes("e.request.destination !== 'image'"), '외부 이미지 런타임 캐시가 없습니다.');
check(sw.includes("e.request.mode === 'navigate'"), 'HTML 폴백이 탐색 요청으로 제한되지 않았습니다.');

const cssWithoutComments = read('css/style.css').replace(/\/\*[\s\S]*?\*\//g, '');
let depth = 0;
for (const char of cssWithoutComments.replace(/(['"])(?:\\.|(?!\1).)*\1/g, '')) {
  if (char === '{') depth += 1;
  if (char === '}') depth -= 1;
  check(depth >= 0, 'CSS 닫는 중괄호가 더 많습니다.');
}
check(depth === 0, 'CSS 중괄호 짝이 맞지 않습니다.');

try {
  const context = vm.createContext({});
  vm.runInContext(`${read('js/data.js')}\n${read('js/teams.js')}\n;globalThis.__qa = {
    CHARACTERS, PARTY_RECOMMENDATIONS, BANNERS, CONTENT_DEFAULTS, ELEMENTS, WEAPONS, CHAR_MATS, ASC_MATS,
    SIG_WEAPONS, FORGE_FAMILIES, DROP_FAMILIES, WEEKLY_BOSS_MATS, LUNITE_PRICE_CHECKED,
    ASC_TOTALS, FORTE_TOTALS, WAVEPLATE_FARMING,
    charPickupPmf, weaponPickupPmf
  };`, context, { filename: 'js/data.js' });
  const data = context.__qa;
  const charIds = new Set();
  const charNames = new Set();
  for (const character of data.CHARACTERS) {
    check(safeId(character.id), `잘못된 캐릭터 ID: ${character.id}`);
    check(!charIds.has(character.id), `중복 캐릭터 ID: ${character.id}`);
    check(!charNames.has(character.name), `중복 캐릭터 이름: ${character.name}`);
    check(Object.hasOwn(data.ELEMENTS, character.element), `${character.id}의 속성이 유효하지 않습니다.`);
    check(Object.hasOwn(data.WEAPONS, character.weapon), `${character.id}의 무기 유형이 유효하지 않습니다.`);
    charIds.add(character.id);
    charNames.add(character.name);
  }

  const teamIds = new Set(), teamMembers = new Set(), coveredCharacters = new Set();
  for (const team of data.PARTY_RECOMMENDATIONS) {
    check(safeId(team.id) && !teamIds.has(team.id), `잘못되거나 중복된 추천 ID: ${team.id}`);
    teamIds.add(team.id);
    check(Array.isArray(team.members) && team.members.length === 3 && new Set(team.members).size === 3,
      `추천 파티는 서로 다른 3명이어야 합니다: ${team.id}`);
    const key = [...team.members].sort().join(',');
    check(!teamMembers.has(key), `중복 추천 조합: ${team.id}`);
    teamMembers.add(key);
    team.members.forEach(id => { check(charIds.has(id), `추천의 알 수 없는 캐릭터: ${team.id}/${id}`); coveredCharacters.add(id); });
    check(typeof team.label === 'string' && team.label.length > 0 && typeof team.reason === 'string' && team.reason.length > 0,
      `추천 설명 누락: ${team.id}`);
    check(!team.members.includes('rover') || /방랑자.*(?:회절|인멸|기류|전도)/.test(team.condition || ''),
      `방랑자 속성 조건 누락: ${team.id}`);
    check(validDate(team.verifiedAt), `추천 확인일 오류: ${team.id}`);
    check(Array.isArray(team.sources) && team.sources.length > 0, `추천 출처 누락: ${team.id}`);
    if (team.requirements !== undefined) {
      check(Array.isArray(team.requirements) && team.requirements.length <= 3, `추천 필수 조건 배열 오류: ${team.id}`);
      for (const requirement of Array.isArray(team.requirements) ? team.requirements : []) {
        check(requirement && team.members.includes(requirement.characterId), `필수 조건 캐릭터 오류: ${team.id}`);
        check(requirement && (Number.isInteger(requirement.minSequence) && requirement.minSequence >= 0 && requirement.minSequence <= 6 ||
          requirement.signatureWeapon === true), `필수 조건 값 오류: ${team.id}`);
        if (requirement && Object.hasOwn(requirement, 'minSequence')) check(Number.isInteger(requirement.minSequence) &&
          requirement.minSequence >= 0 && requirement.minSequence <= 6, `필수 돌파 조건 오류: ${team.id}`);
        if (requirement && Object.hasOwn(requirement, 'signatureWeapon')) check(requirement.signatureWeapon === true, `필수 전무 조건 오류: ${team.id}`);
      }
    }
    for (const source of team.sources || []) {
      let url; try { url = new URL(source.url); } catch {}
      check(url?.protocol === 'https:' && !url.username && !url.password && !!source.label && ['official', 'community'].includes(source.kind),
        `추천 출처 형식 오류: ${team.id}`);
    }
  }
  charIds.forEach(id => check(coveredCharacters.has(id) || data.CHARACTERS.find(c => c.id === id)?.announced === true,
    `추천이 없는 출시 캐릭터: ${id}`));

  const bannerKeys = new Set();
  for (const banner of data.BANNERS) {
    const key = `${banner.ver}-${banner.phase}`;
    check(!bannerKeys.has(key), `중복 배너: ${key}`);
    bannerKeys.add(key);
    if (banner.announced) {
      check(!banner.leaked && /^https:\/\//.test(banner.sourceUrl || ''), `공식 예고 출처 누락: ${key}`);
      check(!banner.start || validDate(banner.start), `공식 예고 시작일 오류: ${key}`);
      check(!banner.end || validDate(banner.end), `공식 예고 종료일 오류: ${key}`);
      check(!banner.start || !banner.end || banner.start <= banner.end, `공식 예고 날짜 순서 오류: ${key}`);
    } else if (!banner.leaked) {
      check(validDate(banner.start) && validDate(banner.end) && banner.start <= banner.end, `배너 날짜 오류: ${key}`);
    }
    for (const field of ['startAt', 'endAt']) {
      if (banner[field]) check(Number.isFinite(Date.parse(banner[field])) &&
        banner[field].startsWith(banner[field === 'startAt' ? 'start' : 'end']) &&
        banner[field].endsWith('+09:00'), `배너 한국 시각 오류: ${key}/${field}`);
    }
    if (banner.startAt && banner.endAt) check(Date.parse(banner.startAt) <= Date.parse(banner.endAt), `배너 시각 순서 오류: ${key}`);
    const refs = [...(banner.pickup || []), ...(banner.rerun || [])];
    check(new Set(refs).size === refs.length, `배너 내 캐릭터 중복: ${key}`);
    refs.forEach(id => check(charIds.has(id), `배너의 알 수 없는 캐릭터: ${key}/${id}`));
    const fourStars = banner.fourStars || [];
    check(new Set(fourStars).size === fourStars.length, `배너 내 4성 캐릭터 중복: ${key}`);
    fourStars.forEach(id => check(data.CHARACTERS.find(character => character.id === id)?.rarity === 4,
      `배너의 잘못된 4성 캐릭터: ${key}/${id}`));
    if (banner.charPityGroup) check(safeId(banner.charPityGroup), `잘못된 캐릭터 천장 그룹: ${key}`);
    if (banner.weaponPityGroup) check(safeId(banner.weaponPityGroup), `잘못된 전무 천장 그룹: ${key}`);
  }

  const collab = data.BANNERS.find(b => b.ver === '3.4' && b.phase === '콜라보');
  const selection = data.BANNERS.find(b => b.ver === '3.5' && b.phase === '선택형');
  const previousBanner = data.BANNERS.find(b => b.ver === '3.6' && b.phase === '전반');
  const currentBanner = data.BANNERS.find(b => b.ver === '3.6' && b.phase === '후반');
  const phase37First = data.BANNERS.find(b => b.ver === '3.7' && b.phase === '전반');
  const phase37Second = data.BANNERS.find(b => b.ver === '3.7' && b.phase === '후반');
  const phase38First = data.BANNERS.find(b => b.ver === '3.8' && b.phase === '전반');
  const phase38Second = data.BANNERS.find(b => b.ver === '3.8' && b.phase === '후반');
  const lily = data.CHARACTERS.find(c => c.id === 'lily');
  check(lily && !lily.announced && lily.releaseDate === '2026-11-12' && lily.name === '릴리' &&
    lily.rarity === 5 && lily.element === 'spectro' && lily.weapon === 'pistols', '릴리 공식 공개 정보 오류');
  check(data.SIG_WEAPONS.lily === '럴러바이' &&
    data.CHAR_MATS.lily?.join('|') === 'combustor|exoswarm|기억 속 금빛 (Gold in Memory)' &&
    data.ASC_MATS.lily?.join('|') === '꿈결 백합|태양을 노리는 손끝', '릴리 공식 가이드 무기·소재 오류');
  const selection38 = data.BANNERS.find(b => b.ver === '3.8' && b.phase === '선택형');
  for (const banner of [phase38First, selection38]) {
    check(banner && !banner.announced && banner.start === '2026-11-12' && banner.startCondition === '업데이트 후' &&
      !banner.startAt && banner.confirmedLiveAt === '2026-11-12T12:00:36+09:00', '점검 완료 공지 시각 오류');
  }
  check(phase38First?.endAt === '2026-12-03T10:59:59.999+09:00' && phase38First.pickup.join() === 'lily' &&
    phase38First.rerun.join() === 'sigrika,qiuyuan' && phase38First.fourStars.join() === 'youhu,aalto,yangyang', '3.8 전반 구성 오류');
  check(selection38?.endAt === '2026-12-21T12:59:59.999+09:00' && selection38.rerun.join() === 'camellya,roccia,phoebe,brant' &&
    selection38.charPityGroup === selection.charPityGroup && selection38.weaponPityGroup === selection.weaponPityGroup && !selection38.freePulls,
    '3.8 선택형 천장 이월 또는 무료 뽑기 오류');
  check(phase38Second?.start === '2026-12-03' && phase38Second.end === '2026-12-21' &&
    phase38Second.rerun.join() === 'xuanling,suisui,hiyuki' &&
    phase38Second.fourStars?.join() === 'danjin,baizhi,yuanwu', '3.8 후반 공식 복각·4성 구성 오류');
  check(collab?.charPityGroup && collab?.weaponPityGroup, '3.4 콜라보 별도 천장 그룹이 없습니다.');
  check(selection?.charPityGroup && selection?.weaponPityGroup, '3.5 선택형 별도 천장 그룹이 없습니다.');
  check(selection?.freePulls === 10, '3.5 선택형 무료 10뽑 데이터가 없습니다.');
  check(previousBanner?.start === '2026-08-20' && previousBanner?.end === '2026-09-10', '3.6 전반 공식 일정이 올바르지 않습니다.');
  check(previousBanner?.pickup?.includes('qingxiao') && previousBanner?.rerun?.includes('denia'), '3.6 전반 픽업 구성이 올바르지 않습니다.');
  check(previousBanner?.fourStars?.join(',') === 'yangyang,baizhi,sanhua', '3.6 전반 4성 픽업 구성이 올바르지 않습니다.');
  check(currentBanner?.start === '2026-09-10' && currentBanner?.end === '2026-09-29', '3.6 후반 공식 일정이 최신값이 아닙니다.');
  check(currentBanner?.startAt === '2026-09-10T11:00:00+09:00' &&
    currentBanner?.endAt === '2026-09-29T12:59:59.999+09:00', '3.6 후반 한국 시작·종료 시각 오류');
  check(currentBanner?.pickup?.join(',') === 'jingran' && currentBanner?.rerun?.join(',') === 'hiyuki,mornye', '3.6 후반 픽업 구성이 최신값이 아닙니다.');
  check(currentBanner?.fourStars?.join(',') === 'mortefi,aalto,yuanwu', '3.6 후반 4성 픽업 구성이 최신값이 아닙니다.');
  check(!data.BANNERS.some(b => b.ver === '3.7' && b.leaked), '출시된 3.7을 미공개 예고로 표시합니다.');
  check(phase37First?.start === '2026-09-30' && phase37First?.end === '2026-10-22' &&
    phase37First?.pickup?.join(',') === 'hsin' && phase37First?.rerun?.join(',') === 'chisa,iuno',
    '3.7 전반 공식 이벤트 노트 구성 오류');
  check(phase37Second?.startAt === '2026-10-22T11:00:00+09:00' &&
    phase37Second?.endAt === '2026-11-11T12:59:59.999+09:00', '3.7 후반 한국 시간 오류');
  check(phase37Second?.pickup?.join(',') === 'suoming' && phase37Second?.rerun?.join(',') === 'lucilla,lynae' &&
    phase37Second?.fourStars?.join(',') === 'lumi,danjin,chixia', '3.7 후반 공식 픽업 구성 오류');
  check(data.SIG_WEAPONS.hsin === '옥궐에 피는 꽃' && data.SIG_WEAPONS.suoming === '적막한 어둠', '3.7 전용 무기 공식명 오류');
  check(data.CHAR_MATS.hsin?.join('|') === 'string|autopuppet|천연륜 잔해 (Remnant of the Wheel)' &&
    data.CHAR_MATS.suoming?.join('|') === 'polarizer|howler|천연륜 잔해 (Remnant of the Wheel)', '3.7 공식 육성 가이드 스킬 소재 오류');
  check(data.ASC_MATS.hsin?.[0] === '염원을 기울인 꽃' && data.ASC_MATS.hsin?.[1] === '화염에 새겨진 정의' &&
    data.ASC_MATS.suoming?.[0] === '악장의 흔적이 남은 그루터기' && data.ASC_MATS.suoming?.[1] === '가짜 선인의 한숨',
    '3.7 공식 육성 가이드 돌파 소재 오류');
  check(data.SIG_WEAPONS.qingxiao === '옥빛 구름', '청초 전용 무기 공식명이 최신값이 아닙니다.');
  check(data.SIG_WEAPONS.jingran === '수많은 인도', '경연 전용 무기 공식명이 최신값이 아닙니다.');
  check(data.CHARACTERS.find(c => c.id === 'suisui')?.role.startsWith('힐러'), '수수 역할이 힐러로 분류되지 않았습니다.');
  check(data.CHARACTERS.find(c => c.id === 'rover')?.role.includes('전도'), '방랑자 전도 속성이 역할 설명에 없습니다.');

  for (const character of data.CHARACTERS) {
    check(Object.hasOwn(data.CHAR_MATS, character.id), `스킬 재료 누락: ${character.id}`);
    check(Object.hasOwn(data.ASC_MATS, character.id), `돌파 재료 누락: ${character.id}`);
    if (character.rarity === 5 && character.group === 'limited') {
      check(Object.hasOwn(data.SIG_WEAPONS, character.id), `한정 5성 전무 키 누락: ${character.id}`);
    }
    const mats = data.CHAR_MATS[character.id];
    if (mats) {
      check(Object.hasOwn(data.FORGE_FAMILIES, mats[0]), `단조 재료 참조 오류: ${character.id}/${mats[0]}`);
      check(Object.hasOwn(data.DROP_FAMILIES, mats[1]), `몹 재료 참조 오류: ${character.id}/${mats[1]}`);
      if (mats[2]) check(Object.hasOwn(data.WEEKLY_BOSS_MATS, mats[2]), `주간 재료 참조 오류: ${character.id}/${mats[2]}`);
    }
  }

  const contentIds = new Set();
  for (const content of data.CONTENT_DEFAULTS) {
    check(safeId(content.id) && !contentIds.has(content.id), `컨텐츠 ID 오류: ${content.id}`);
    check(validDate(content.start), `컨텐츠 시작일 오류: ${content.id}`);
    check(Number.isInteger(content.period) && content.period > 0 && content.period <= 999, `컨텐츠 주기 오류: ${content.id}`);
    check(Array.isArray(content.stages), `컨텐츠 단계 배열 오류: ${content.id}`);
    check(validDate(content.dataStart) && validDate(content.dataEnd) && content.dataStart < content.dataEnd,
      `컨텐츠 자료 유효기간 오류: ${content.id}`);
    check(validDate(content.verifiedAt), `컨텐츠 확인일 오류: ${content.id}`);
    check(['official', 'corroborated', 'unverified', 'custom'].includes(content.dataStatus), `컨텐츠 출처 상태 오류: ${content.id}`);
    check(/^https:\/\//.test(content.sourceUrl || ''), `컨텐츠 근거 URL 누락: ${content.id}`);
    if (content.dataStatus === 'corroborated') {
      check(Array.isArray(content.sources) && content.sources.length >= 3 && content.sources.length <= 12,
        `교차 확인 출처 목록 오류: ${content.id}`);
      const communityHosts = new Set();
      for (const source of content.sources || []) {
        check(typeof source.label === 'string' && source.label.length > 0 && typeof source.scope === 'string' && source.scope.length > 0,
          `출처 명칭·확인 범위 누락: ${content.id}`);
        check(['official', 'community'].includes(source.kind), `출처 구분 오류: ${content.id}`);
        let url;
        try { url = new URL(source.url); } catch {}
        check(url?.protocol === 'https:', `안전하지 않은 출처 주소: ${content.id}`);
        if (source.kind === 'community' && url) communityHosts.add(url.hostname.replace(/^api(?:-v2)?\./, ''));
      }
      check(communityHosts.size >= 2, `독립 출처가 부족합니다: ${content.id}`);
      check(content.sources.some(s => s.kind === 'official' && s.scope.includes('일정')), `공식 일정 출처 누락: ${content.id}`);
      check(content.buff.length > 0 && content.stages.length > 0, `교차 확인 전투 데이터 누락: ${content.id}`);
    }
    contentIds.add(content.id);
  }
  check(data.CONTENT_DEFAULTS.find(c => c.id === 'tower')?.start === '2026-11-09' &&
    data.CONTENT_DEFAULTS.find(c => c.id === 'tower')?.dataEnd === '2026-12-07', '공식 이벤트 노트 역경의 탑 일정 오류');
  check(data.CONTENT_DEFAULTS.find(c => c.id === 'sea')?.start === '2026-11-23' &&
    data.CONTENT_DEFAULTS.find(c => c.id === 'sea')?.dataEnd === '2026-12-21', '공식 이벤트 노트 해역 일정 오류');
  check(data.CONTENT_DEFAULTS.find(c => c.id === 'matrix')?.start === '2026-11-19' &&
    data.CONTENT_DEFAULTS.find(c => c.id === 'matrix')?.dataEnd === '2026-12-22', '공식 이벤트 노트 매트릭스 일정 오류');
  check(data.CONTENT_DEFAULTS.every(c => c.dataStatus === 'corroborated'),
    '비공식 교차 확인 전투 자료의 상태 표시가 올바르지 않습니다.');
  const towerContent = data.CONTENT_DEFAULTS.find(c => c.id === 'tower');
  check(towerContent.stages.length === 6 && towerContent.stages.find(s => s.name === '심연 4층')?.mobs.includes('애곡하는 아익스'),
    '42시즌 탑의 교차 확인 6개 층/보스가 올바르지 않습니다.');
  check(towerContent.buff.includes('전도·에코 어빌리티 피해 제외') && towerContent.buff.includes('에코 어빌리티 최종 피해 +50%') &&
    !towerContent.buff.includes('전도·회절 피해 제외'), '42시즌 탑의 교차 확인 버프가 올바르지 않습니다.');
  const seaContent = data.CONTENT_DEFAULTS.find(c => c.id === 'sea');
  check(seaContent.buff.includes('저편을 비추는 맑은 거울') && seaContent.buff.includes('영감이 샘솟은 정교한 기술') &&
    seaContent.buff.includes('긴 밤을 밝히는 횃불') && seaContent.buff.includes('9 전도 / 10 응결 / 11 기류') &&
    seaContent.stages.some(s => s.mobs.includes('바위거미 S4형')), '24시즌 해역의 증표/몹이 올바르지 않습니다.');
  const matrixContent = data.CONTENT_DEFAULTS.find(c => c.id === 'matrix');
  check(matrixContent.buff.includes('서리 효과 최종 피해 +80%') && matrixContent.buff.includes('에코 어빌리티 최종 피해 +65%') &&
    matrixContent.rules.includes('루실라'),
    'S2 단계4 매트릭스 버프/추가 출전 정보가 교차 확인값과 다릅니다.');
  check(matrixContent.stages[1]?.mobs === '폭주의 고릴라 → 데니아 → 크라운리스 → 시길룸 → 매트릭스 미믹',
    '매트릭스 특이점 보스 순서가 올바르지 않습니다.');
  check(data.LUNITE_PRICE_CHECKED === '2026-08-06', '결제 가격 확인일이 최신값이 아닙니다.');

  check(data.ASC_TOTALS.exp === 2438000 && data.ASC_TOTALS.premiumPotions === 122,
    'Lv.1→90 경험치 총량이 올바르지 않습니다.');
  check(data.ASC_TOTALS.levelCredits + data.ASC_TOTALS.credits + data.FORTE_TOTALS.credits === 3053300,
    'Lv.90 + 포르테 만렙 클램 코인 총량이 올바르지 않습니다.');
  check(JSON.stringify(data.FORTE_TOTALS.forge) === JSON.stringify([25, 28, 55, 67]),
    '포르테 단조 재료 총량이 올바르지 않습니다.');
  check(data.WAVEPLATE_FARMING.checked === '2026-08-07', '웨이브 플레이트 파밍 수치 확인일이 최신값이 아닙니다.');
  check(data.WAVEPLATE_FARMING.perDay === 240 && data.WAVEPLATE_FARMING.exp.cost === 40 &&
    data.WAVEPLATE_FARMING.boss.cost === 60 && data.WAVEPLATE_FARMING.weekly.claimsPerWeek === 3,
  '웨이브 플레이트 파밍 기준값이 올바르지 않습니다.');

  for (const [label, pmf, expectedLength] of [['캐릭터', data.charPickupPmf(), 161], ['전무', data.weaponPickupPmf(), 81]]) {
    check(pmf.length === expectedLength, `${label} 확률 분포 길이 오류: ${pmf.length}`);
    pmf.forEach((value, index) => check(Number.isFinite(value) && value >= 0 && value <= 1,
      `${label} 확률 분포 값 오류: ${index}/${value}`));
    const total = pmf.reduce((sum, value) => sum + value, 0);
    check(Math.abs(total - 1) < 1e-9, `${label} 확률 분포 합 오류: ${total}`);
  }
} catch (error) {
  errors.push(`데이터 검증 실행 오류: ${error.message}`);
}

if (errors.length) {
  console.error(errors.map(error => `- ${error}`).join('\n'));
  process.exit(1);
}

console.log('정적 사이트 검증 통과: 구문, PWA, 로컬 자산, 데이터 무결성');
