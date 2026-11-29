/* ================================================================
   WuWa 픽업 플래너 — 정적 데이터
   캐릭터 로스터 / 역대 픽업 배너 / 확률 모델 상수
   기준일: 2026-11-09 (3.7 후반 재확인 · 3.8 공식 예고)
   ================================================================ */

// 속성 정의 (게임 내 고유 색상)
const ELEMENTS = {
  fusion:  { name: '용융', color: '#e8543f' },
  glacio:  { name: '응결', color: '#41aefb' },
  electro: { name: '전도', color: '#b45bff' },
  aero:    { name: '기류', color: '#3fd6a0' },
  spectro: { name: '회절', color: '#f0d060' },
  havoc:   { name: '인멸', color: '#e64fa0' },
};

// 무기 타입
const WEAPONS = {
  broadblade: '대검', sword: '직검', pistols: '권총', gauntlets: '권갑', rectifier: '증폭기',
};

// 캐릭터 아이콘 (wuthering.gg 공개 위키 CDN — 차단 시 이니셜 타일로 자동 대체)
const WG = n => `https://wuthering.gg/_ipx/q_70&s_100x100/images/iconrolehead150/T_IconRoleHead150_${n}.png`;
const TOPUP = f => `https://cdn.topuplive.com/cdn-cgi/image/quality=low,format=webp/uploads/images/goods/20260709/${f}.webp`;
const ENCORE = n => `https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconRoleHead150/T_IconRoleHead150_${n}.webp`;

// group: 'limited'(한정 5성) | 'standard'(상시 5성) | 'four'(4성)
const CHARACTERS = [
  // ---- 한정 5성 (출시순) ----
  { id: 'jiyan',       name: '기염',       rarity: 5, element: 'aero',    group: 'limited', ver: '1.0', weapon: 'broadblade', role: '딜러',            img: WG('11') },
  { id: 'yinlin',      name: '음림',       rarity: 5, element: 'electro', group: 'limited', ver: '1.0', weapon: 'rectifier',  role: '서브딜러',        img: WG('17') },
  { id: 'jinhsi',      name: '금희',       rarity: 5, element: 'spectro', group: 'limited', ver: '1.1', weapon: 'broadblade', role: '딜러',            img: WG('24_UI') },
  { id: 'changli',     name: '장리',       rarity: 5, element: 'fusion',  group: 'limited', ver: '1.1', weapon: 'sword',      role: '서브딜러',        img: WG('26_UI') },
  { id: 'zhezhi',      name: '절지',       rarity: 5, element: 'glacio',  group: 'limited', ver: '1.2', weapon: 'rectifier',  role: '서브딜러',        img: WG('27_UI') },
  { id: 'xiangliyao',  name: '상리요',     rarity: 5, element: 'electro', group: 'limited', ver: '1.2', weapon: 'gauntlets',  role: '딜러',            img: WG('25_UI') },
  { id: 'shorekeeper', name: '파수인',     rarity: 5, element: 'spectro', group: 'limited', ver: '1.3', weapon: 'rectifier',  role: '힐러/서포터',     img: WG('28_UI') },
  { id: 'camellya',    name: '카멜리아',   rarity: 5, element: 'havoc',   group: 'limited', ver: '1.4', weapon: 'sword',      role: '딜러',            img: WG('29_UI') },
  { id: 'carlotta',    name: '카를로타',   rarity: 5, element: 'glacio',  group: 'limited', ver: '2.0', weapon: 'pistols',    role: '딜러',            img: WG('32_UI') },
  { id: 'roccia',      name: '로코코',     rarity: 5, element: 'havoc',   group: 'limited', ver: '2.0', weapon: 'gauntlets',  role: '서포터',          img: WG('33_UI') },
  { id: 'phoebe',      name: '페비',       rarity: 5, element: 'spectro', group: 'limited', ver: '2.1', weapon: 'rectifier',  role: '딜러/서포터',     img: WG('45_UI') },
  { id: 'brant',       name: '브렌트',     rarity: 5, element: 'fusion',  group: 'limited', ver: '2.1', weapon: 'sword',      role: '딜러/힐러',       img: WG('44_UI') },
  { id: 'cantarella',  name: '칸타렐라',   rarity: 5, element: 'havoc',   group: 'limited', ver: '2.2', weapon: 'rectifier',  role: '서브딜러/힐러',   img: WG('34_UI') },
  { id: 'zani',        name: '젠니',       rarity: 5, element: 'spectro', group: 'limited', ver: '2.3', weapon: 'gauntlets',  role: '딜러',            img: WG('38_UI') },
  { id: 'ciaccona',    name: '샤콘',       rarity: 5, element: 'aero',    group: 'limited', ver: '2.3', weapon: 'pistols',    role: '서포터/서브딜러', img: WG('37_UI') },
  { id: 'cartethyia',  name: '카르티시아', rarity: 5, element: 'aero',    group: 'limited', ver: '2.4', weapon: 'sword',      role: '딜러',            img: WG('40_UI') },
  { id: 'lupa',        name: '루파',       rarity: 5, element: 'fusion',  group: 'limited', ver: '2.4', weapon: 'broadblade', role: '서포터/서브딜러', img: WG('46_UI') },
  { id: 'phrolova',    name: '플로로',     rarity: 5, element: 'havoc',   group: 'limited', ver: '2.5', weapon: 'rectifier',  role: '오프필드 딜러',   img: WG('41_UI') },
  { id: 'augusta',     name: '아우구스타', rarity: 5, element: 'electro', group: 'limited', ver: '2.6', weapon: 'broadblade', role: '딜러',            img: WG('51_UI') },
  { id: 'iuno',        name: '유노',       rarity: 5, element: 'aero',    group: 'limited', ver: '2.6', weapon: 'gauntlets',  role: '힐러/서브딜러',   img: WG('48_UI') },
  { id: 'galbrena',    name: '갈브레나',   rarity: 5, element: 'fusion',  group: 'limited', ver: '2.7', weapon: 'pistols',    role: '딜러',            img: WG('55_UI') },
  { id: 'qiuyuan',     name: '구원',       rarity: 5, element: 'aero',    group: 'limited', ver: '2.7', weapon: 'sword',      role: '서브딜러/서포터', img: WG('56_UI') },
  { id: 'chisa',       name: '치사',       rarity: 5, element: 'havoc',   group: 'limited', ver: '2.8', weapon: 'broadblade', role: '서포터',          img: WG('57_UI') },
  { id: 'lynae',       name: '린네',       rarity: 5, element: 'spectro', group: 'limited', ver: '3.0', weapon: 'pistols',    role: '버퍼/서포터',     img: WG('60_UI') },
  { id: 'mornye',      name: '모니에',     rarity: 5, element: 'fusion',  group: 'limited', ver: '3.0', weapon: 'broadblade', role: '서포터/서브딜러', img: WG('61_UI') },
  { id: 'aemeath',     name: '에이메스',   rarity: 5, element: 'fusion',  group: 'limited', ver: '3.1', weapon: 'sword',      role: '딜러',            img: WG('53_UI') },
  { id: 'luukherssen', name: '루크 · 헤르센', rarity: 5, element: 'spectro', group: 'limited', ver: '3.1', weapon: 'gauntlets', role: '딜러',          img: WG('54_UI') },
  { id: 'sigrika',     name: '시그리카',   rarity: 5, element: 'aero',    group: 'limited', ver: '3.2', weapon: 'gauntlets',  role: '딜러',            img: WG('65_UI') },
  { id: 'hiyuki',      name: '히유키',     rarity: 5, element: 'glacio',  group: 'limited', ver: '3.3', weapon: 'sword',      role: '딜러',            img: WG('67_UI') },
  { id: 'denia',       name: '데니아',     rarity: 5, element: 'fusion',  group: 'limited', ver: '3.3', weapon: 'rectifier',  role: '딜러',            img: WG('64_UI') },
  { id: 'lucy',        name: '루시',       rarity: 5, element: 'spectro', group: 'limited', ver: '3.4', weapon: 'pistols',    role: '딜러 (콜라보 한정)', img: WG('68_UI') },
  { id: 'lucilla',     name: '루실라',     rarity: 5, element: 'glacio',  group: 'limited', ver: '3.4', weapon: 'rectifier',  role: '서브딜러',        img: WG('66_UI') },
  { id: 'rebecca',     name: '레베카',     rarity: 5, element: 'electro', group: 'limited', ver: '3.4', weapon: 'pistols',    role: '버스트 딜러 (콜라보 무료)', img: WG('69_UI') },
  { id: 'xuanling',    name: '양양 · 현령', rarity: 5, element: 'havoc',   group: 'limited', ver: '3.5', weapon: 'sword',      role: '딜러 (양양 SP)',  img: TOPUP('1783586929_0ZcueR8hIW') },
  { id: 'suisui',      name: '수수',       rarity: 5, element: 'glacio',  group: 'limited', ver: '3.5', weapon: 'rectifier',  role: '힐러/서포터',     img: TOPUP('1783586993_DtAuOuxMBY') },
  { id: 'qingxiao',    name: '청초',       rarity: 5, element: 'aero',    group: 'limited', ver: '3.6', weapon: 'sword',      role: '딜러',            img: ENCORE('73_UI') },
  { id: 'jingran',     name: '경연',       rarity: 5, element: 'fusion',  group: 'limited', ver: '3.6', weapon: 'broadblade', role: '딜러',            img: ENCORE('74_UI') },
  { id: 'hsin',        name: '여우의 별자리', rarity: 5, element: 'electro', group: 'limited', ver: '3.7', weapon: 'rectifier', role: '딜러', img: 'https://wutheringwaves.kurogames.com/static4.0/assets/xin-4e9f5c0c.webp' },
  // 역할은 공식 전투 스타일(빠른 협주·전도/공명 스킬 피해 부스트)에 따른 플래너 분류입니다.
  { id: 'suoming',     name: '쇄명',       rarity: 5, element: 'electro', group: 'limited', ver: '3.7', weapon: 'sword', role: '서브딜러/서포터', img: 'https://wutheringwaves.kurogames.com/static4.0/assets/suoming-cc986429.webp' },
  { id: 'lily', name: '릴리', rarity: 5, element: 'spectro', group: 'limited', ver: '3.8', weapon: 'pistols', role: '힐러/서포터', img: 'https://wutheringwaves.kurogames.com/static4.0/assets/lily-485d0de8.webp', releaseDate: '2026-11-12', sourceUrl: 'https://wutheringwaves.kurogames.com/en/main/news/detail/5725' },
  // ---- 상시 5성 ----
  { id: 'rover',       name: '방랑자',     rarity: 5, element: 'spectro', group: 'standard', weapon: 'sword',      role: '주인공 (회절/인멸/기류/전도)', img: WG('5') },
  { id: 'calcharo',    name: '카카루',     rarity: 5, element: 'electro', group: 'standard', weapon: 'broadblade', role: '딜러',            img: WG('18') },
  { id: 'lingyang',    name: '능양',       rarity: 5, element: 'glacio',  group: 'standard', weapon: 'gauntlets',  role: '딜러',            img: WG('14') },
  { id: 'jianxin',     name: '감심',       rarity: 5, element: 'aero',    group: 'standard', weapon: 'gauntlets',  role: '서포터(실드/힐)', img: WG('23_UI') },
  { id: 'encore',      name: '앙코',       rarity: 5, element: 'fusion',  group: 'standard', weapon: 'rectifier',  role: '딜러',            img: WG('8') },
  { id: 'verina',      name: '벨리나',     rarity: 5, element: 'spectro', group: 'standard', weapon: 'rectifier',  role: '힐러/버퍼',       img: WG('3') },
  // ---- 4성 ----
  { id: 'yangyang',    name: '양양',       rarity: 4, element: 'aero',    group: 'four', weapon: 'sword',      role: '서포터',       img: WG('1') },
  { id: 'chixia',      name: '치샤',       rarity: 4, element: 'fusion',  group: 'four', weapon: 'pistols',    role: '딜러',         img: WG('2') },
  { id: 'baizhi',      name: '설지',       rarity: 4, element: 'glacio',  group: 'four', weapon: 'rectifier',  role: '힐러',         img: WG('6') },
  { id: 'sanhua',      name: '산화',       rarity: 4, element: 'glacio',  group: 'four', weapon: 'sword',      role: '서브딜러/버퍼', img: WG('7') },
  { id: 'taoqi',       name: '도기',       rarity: 4, element: 'havoc',   group: 'four', weapon: 'broadblade', role: '탱커/서포터',  img: WG('9') },
  { id: 'danjin',      name: '단근',       rarity: 4, element: 'havoc',   group: 'four', weapon: 'sword',      role: '딜러',         img: WG('10') },
  { id: 'aalto',       name: '알토',       rarity: 4, element: 'aero',    group: 'four', weapon: 'pistols',    role: '서브딜러',     img: WG('12') },
  { id: 'mortefi',     name: '모르테피',   rarity: 4, element: 'fusion',  group: 'four', weapon: 'pistols',    role: '서브딜러(협주)', img: WG('13') },
  { id: 'yuanwu',      name: '연무',       rarity: 4, element: 'electro', group: 'four', weapon: 'gauntlets',  role: '서포터',       img: WG('15') },
  { id: 'lumi',        name: '루미',       rarity: 4, element: 'electro', group: 'four', weapon: 'broadblade', role: '서브딜러/버퍼', img: WG('30_UI') },
  { id: 'youhu',       name: '유호',       rarity: 4, element: 'glacio',  group: 'four', weapon: 'gauntlets',  role: '힐러/버퍼',    img: WG('31_UI') },
  { id: 'buling',      name: '복링',       rarity: 4, element: 'electro', group: 'four', weapon: 'rectifier',  role: '서포터',       img: WG('58_UI') },
];

/* ---- 역대 픽업 배너 (1.0 ~ 3.7 후반 / 3.8 공식 예고, 페이즈 단위) ----
   pickup: 신규 픽업 캐릭터 id / rerun: 복각 캐릭터 id
   startAt/endAt: 공식 확정 시각이 있는 경우 한국 표준시로 기록 (endAt 포함).
   3.6 후반 공식 공지: https://wutheringwaves.kurogames.com/en/main/news/detail/5431
   3.7 공식 KR 공지: https://aki-gm-resources-back.aki-game.net/gamenotice/G153/10cd7254d57e58ae560b15d51e34b4c8/ko.json
   근거 공지 ID와 확인 범위: docs/data-sources-2026-10-23.md */
const BANNERS = [
  { ver: '1.0', phase: '전반', start: '2024-05-23', end: '2024-06-13', pickup: ['jiyan'],       rerun: [], note: '출시 버전' },
  { ver: '1.0', phase: '후반', start: '2024-06-06', end: '2024-06-26', pickup: ['yinlin'],      rerun: [], note: '일정이 앞당겨져 기염과 일부 겹침' },
  { ver: '1.1', phase: '전반', start: '2024-06-28', end: '2024-07-22', pickup: ['jinhsi'],      rerun: [] },
  { ver: '1.1', phase: '후반', start: '2024-07-22', end: '2024-08-14', pickup: ['changli'],     rerun: [] },
  { ver: '1.2', phase: '전반', start: '2024-08-15', end: '2024-09-07', pickup: ['zhezhi'],      rerun: [] },
  { ver: '1.2', phase: '후반', start: '2024-09-07', end: '2024-09-29', pickup: ['xiangliyao'],  rerun: [], note: '이벤트 무료 배포 병행' },
  { ver: '1.3', phase: '전반', start: '2024-09-29', end: '2024-10-24', pickup: ['shorekeeper'], rerun: [] },
  { ver: '1.3', phase: '후반', start: '2024-10-24', end: '2024-11-13', pickup: [],              rerun: ['jiyan'], note: '첫 복각' },
  { ver: '1.4', phase: '전반', start: '2024-11-14', end: '2024-12-12', pickup: ['camellya'],    rerun: [] },
  { ver: '1.4', phase: '후반', start: '2024-12-12', end: '2025-01-01', pickup: [],              rerun: ['yinlin', 'xiangliyao'] },
  { ver: '2.0', phase: '전반', start: '2025-01-02', end: '2025-01-23', pickup: ['carlotta'],    rerun: ['zhezhi'], note: '리나시타 오픈' },
  { ver: '2.0', phase: '후반', start: '2025-01-23', end: '2025-02-12', pickup: ['roccia'],      rerun: ['jinhsi'] },
  { ver: '2.1', phase: '전반', start: '2025-02-13', end: '2025-03-06', pickup: ['phoebe'],      rerun: [] },
  { ver: '2.1', phase: '후반', start: '2025-03-06', end: '2025-03-26', pickup: ['brant'],       rerun: ['changli'] },
  { ver: '2.2', phase: '전반', start: '2025-03-27', end: '2025-04-17', pickup: ['cantarella'],  rerun: ['camellya'] },
  { ver: '2.2', phase: '후반', start: '2025-04-17', end: '2025-04-28', pickup: [],              rerun: ['shorekeeper'], note: '단독 복각 (짧은 페이즈)' },
  { ver: '2.3', phase: '전반', start: '2025-04-29', end: '2025-05-22', pickup: ['zani'],        rerun: ['jiyan', 'yinlin', 'zhezhi', 'xiangliyao', 'phoebe'], note: '1주년 대규모 복각' },
  { ver: '2.3', phase: '후반', start: '2025-05-22', end: '2025-06-11', pickup: ['ciaccona'],    rerun: ['jinhsi', 'changli', 'carlotta', 'roccia', 'brant'], note: '1주년 대규모 복각' },
  { ver: '2.4', phase: '전반', start: '2025-06-12', end: '2025-07-03', pickup: ['cartethyia'],  rerun: [] },
  { ver: '2.4', phase: '후반', start: '2025-07-03', end: '2025-07-23', pickup: ['lupa'],        rerun: [] },
  { ver: '2.5', phase: '전반', start: '2025-07-24', end: '2025-08-14', pickup: ['phrolova'],    rerun: ['roccia'] },
  { ver: '2.5', phase: '후반', start: '2025-08-14', end: '2025-08-27', pickup: [],              rerun: ['cantarella', 'brant'] },
  { ver: '2.6', phase: '전반', start: '2025-08-28', end: '2025-09-17', pickup: ['augusta'],     rerun: ['carlotta', 'shorekeeper'] },
  { ver: '2.6', phase: '후반', start: '2025-09-17', end: '2025-10-08', pickup: ['iuno'],        rerun: ['ciaccona'] },
  { ver: '2.7', phase: '전반', start: '2025-10-09', end: '2025-10-30', pickup: ['galbrena'],    rerun: ['lupa'] },
  { ver: '2.7', phase: '후반', start: '2025-10-30', end: '2025-11-19', pickup: ['qiuyuan'],     rerun: ['zani'] },
  { ver: '2.8', phase: '전반', start: '2025-11-20', end: '2025-12-11', pickup: ['chisa'],       rerun: ['phoebe'] },
  { ver: '2.8', phase: '후반', start: '2025-12-11', end: '2025-12-24', pickup: [],              rerun: ['phrolova', 'cantarella'], note: '종료일 추정 (3.0 시작 전일)' },
  { ver: '3.0', phase: '전반', start: '2025-12-25', end: '2026-01-15', pickup: ['lynae'],       rerun: ['cartethyia', 'ciaccona'] },
  { ver: '3.0', phase: '후반', start: '2026-01-15', end: '2026-02-05', pickup: ['mornye'],      rerun: ['augusta', 'iuno'] },
  { ver: '3.1', phase: '전반', start: '2026-02-05', end: '2026-02-26', pickup: ['aemeath'],     rerun: ['chisa', 'lupa'] },
  { ver: '3.1', phase: '후반', start: '2026-02-26', end: '2026-03-18', pickup: ['luukherssen'], rerun: ['galbrena'] },
  { ver: '3.2', phase: '전반', start: '2026-03-19', end: '2026-04-09', pickup: ['sigrika'],     rerun: ['qiuyuan'] },
  { ver: '3.2', phase: '후반', start: '2026-04-09', end: '2026-04-30', pickup: [],              rerun: ['lynae', 'zani', 'phoebe'], note: '신규 없음' },
  { ver: '3.3', phase: '전반', start: '2026-04-30', end: '2026-05-21', pickup: ['hiyuki'],      rerun: ['mornye', 'iuno'], note: '2주년' },
  { ver: '3.3', phase: '후반', start: '2026-05-21', end: '2026-06-08', pickup: ['denia'],       rerun: ['chisa', 'phrolova'], note: '종료일 소스별 상이 (06-07~06-11)' },
  { ver: '3.4', phase: '콜라보', start: '2026-06-08', end: '2026-07-10', pickup: ['lucy'],      rerun: [], charPityGroup: 'char-collab-34', weaponPityGroup: 'weapon-collab-34', note: '사이버펑크: 엣지러너 콜라보 · 별도 슬롯/천장 · 레베카 무료 배포' },
  { ver: '3.4', phase: '일반',  start: '2026-06-13', end: '2026-07-10', pickup: ['lucilla'],    rerun: ['cartethyia'], note: '카르티시아 복각은 06-18부터' },
  { ver: '3.5', phase: '전반', start: '2026-07-10', end: '2026-07-30', pickup: ['xuanling'],    rerun: ['lynae', 'luukherssen'], note: '3.5는 KR 공식 공지 기준 07-10 시작(약 41일) · 최초의 기존 4성(양양) 5성 승격판' },
  { ver: '3.5', phase: '후반', start: '2026-07-30', end: '2026-08-19', pickup: ['suisui'],      rerun: ['aemeath'], note: 'KR 공식 일정 07-30 11:00 ~ 08-19 12:59 · 수수 전무 「노을에 깃든 이슬」' },
  { ver: '3.5', phase: '선택형', start: '2026-07-10', end: '2026-08-19', pickup: [],            rerun: ['jiyan', 'yinlin', 'jinhsi', 'changli', 'zhezhi', 'xiangliyao'], charPityGroup: 'char-select-35', weaponPityGroup: 'weapon-select-35', freePulls: 10, note: '택1 선택형 복각 배너 · 변경 가능 · 첫 10회 무료 · 천장 별도' },
  { ver: '3.6', phase: '전반', start: '2026-08-20', end: '2026-09-10', endAt: '2026-09-10T10:59:59.999+09:00', pickup: ['qingxiao'], rerun: ['denia'], fourStars: ['yangyang', 'baizhi', 'sanhua'],
    note: 'KR 공식 일정: 3.6 업데이트 완료 후 ~ 09-10 10:59 · 청초 전무 「옥빛 구름」' },
  { ver: '3.6', phase: '후반', start: '2026-09-10', end: '2026-09-29', startAt: '2026-09-10T11:00:00+09:00', endAt: '2026-09-29T12:59:59.999+09:00', pickup: ['jingran'], rerun: ['hiyuki', 'mornye'], fourStars: ['mortefi', 'aalto', 'yuanwu'],
    note: 'KR 공식 일정: 09-10 11:00 ~ 09-29 12:59 · 전무 「수많은 인도」·「서린 불꽃」·「별하늘 연산 측정기」 · 4성 무기: 멸망의 주파수·기묘한 울림·천공의 순간' },
  { ver: '3.7', phase: '전반', start: '2026-09-30', end: '2026-10-22', pickup: ['hsin'], rerun: ['chisa', 'iuno'],
    note: '공식 3.7 이벤트 노트 기준 · 3.7 업데이트 완료 후 시작 · 여우의 별자리 전무 「옥궐에 피는 꽃」' },
  { ver: '3.7', phase: '후반', start: '2026-10-22', end: '2026-11-11', startAt: '2026-10-22T11:00:00+09:00', endAt: '2026-11-11T12:59:59.999+09:00', pickup: ['suoming'], rerun: ['lucilla', 'lynae'], fourStars: ['lumi', 'danjin', 'chixia'],
    note: 'KR 공식 일정: 10-22 11:00 ~ 11-11 12:59 · 전무 「적막한 어둠」·「프리즈 프레임」·「스펙트럼 블래스터」 · 4성 무기: 행진의 서곡·역설의 격류·전우의 의리 (11-09 재확인)' },
  // 전반과 선택형은 업데이트 완료 후 개방. confirmedLiveAt은 한국 공식 완료 공지 8451245의 게시 시각입니다.
  { ver: '3.8', phase: '전반', start: '2026-11-12', startCondition: '업데이트 후', confirmedLiveAt: '2026-11-12T12:00:36+09:00',
    end: '2026-12-03', endAt: '2026-12-03T10:59:59.999+09:00', pickup: ['lily'], rerun: ['sigrika', 'qiuyuan'],
    fourStars: ['youhu', 'aalto', 'yangyang'], fourStarWeapons: ['화려한 악곡', '천상의 나선', '굉음'],
    sourceUrl: 'https://game.naver.com/lounge/WutheringWaves/board/detail/8443278' },
  { ver: '3.8', phase: '선택형', start: '2026-11-12', startCondition: '업데이트 후', confirmedLiveAt: '2026-11-12T12:00:36+09:00',
    end: '2026-12-21', endAt: '2026-12-21T12:59:59.999+09:00', pickup: [], rerun: ['camellya', 'roccia', 'phoebe', 'brant'],
    fourStars: ['sanhua', 'danjin', 'chixia'], fourStarWeapons: ['야귀의 신념', '판타지 변주', '금주의 수호'],
    charPityGroup: 'char-select-35', weaponPityGroup: 'weapon-select-35',
    sourceUrl: 'https://game.naver.com/lounge/WutheringWaves/board/detail/8443312',
    weaponSourceUrl: 'https://game.naver.com/lounge/WutheringWaves/board/detail/8443313',
    note: '캐릭터·무기 각각 택1. 같은 종류의 선택형 모집끼리 천장을 이월합니다.' },
  { ver: '3.8', phase: '후반', start: '2026-12-03', startAt: '2026-12-03T11:00:00+09:00',
    end: '2026-12-21', endAt: '2026-12-21T12:59:59.999+09:00', pickup: [], rerun: ['xuanling', 'suisui', 'hiyuki'],
    sourceUrl: 'https://game.naver.com/lounge/WutheringWaves/board/detail/8436623' },
];

// 캐릭터명 변경 전 기록과의 호환용 (현 표기 → 예전 표기 목록)
const OLD_NAME_ALIASES = {
  '로코코': ['로치아'], '페비': ['피비'], '브렌트': ['브란트'], '젠니': ['자니'],
  '샤콘': ['샤코나', '시아코나'], '플로로': ['프롤로바'],
  '구원': ['추원'], '모니에': ['모르네'], '린네': ['리네'], '카르티시아': ['카르테시아'], '카카루': ['카카로'],
  '벨리나': ['버리나', '버디나'], '알토': ['아토'], '연무': ['위안우', '원무'], '단근': ['단진'], '파수인': ['수안인'],
  '양양 · 현령': ['현령'], '루크 · 헤르센': ['루크 헤르센'], '에이메스': ['에메스'], '설지': ['백지'], '복링': ['복령'],
  '청초': ['천초'],
  '여우의 별자리': ['Hsin', 'hsin', 'Xin', 'xin'], '쇄명': ['Suoming', 'suoming'],
  "릴리": ["Lily","lily"],
};

/* ---- 확률 모델 ----
   공식 공개 수치: 5성 기본 0.8%, 종합(천장 포함) 1.8%, 80회 내 확정.
   66회부터 확률이 상승하는 소프트 천장 곡선은 공식 미공개 → 커뮤니티 추정 모델 사용. */
const GACHA = {
  BASE5: 0.008,          // 5성 기본 확률
  SOFT_START: 66,        // 소프트 천장 시작 (66뽑째부터 상승)
  SOFT_STEP: 0.06,       // 소프트 천장 구간 회당 상승폭 (추정)
  HARD: 80,              // 하드 천장 (80뽑 내 5성 확정)
  CHAR_PICKUP_RATE: 0.5, // 캐릭터 5성 획득 시 픽업일 확률 (반천장, 픽뚫 가능)
  CHAR_MAX: 160,         // 캐릭터 픽업 확정 천장
  WEAPON_MAX: 80,        // 무기(전무) 픽업 확정 천장 (픽뚫 없음)
  BASE4: 0.06,           // 4성 기본 확률
};

// n뽑째의 5성 등장 확률 (천장 카운트 기준)
function rateAt(n) {
  if (n >= GACHA.HARD) return 1;
  if (n < GACHA.SOFT_START) return GACHA.BASE5;
  return Math.min(1, GACHA.BASE5 + (n - GACHA.SOFT_START + 1) * GACHA.SOFT_STEP);
}

// 천장 0에서 시작해 k뽑째에 5성이 나올 확률 분포 (index 1..80)
function fiveStarPmf() {
  const pmf = new Array(GACHA.HARD + 1).fill(0);
  let survive = 1;
  for (let k = 1; k <= GACHA.HARD; k++) {
    const r = rateAt(k);
    pmf[k] = survive * r;
    survive *= (1 - r);
  }
  return pmf;
}

// 픽업 캐릭터 확보까지의 뽑기 수 분포 (50% 픽업 + 픽뚫 시 다음 5성 확정, index 1..160)
function charPickupPmf() {
  const p1 = fiveStarPmf();
  const pmf = new Array(GACHA.CHAR_MAX + 1).fill(0);
  for (let a = 1; a <= GACHA.HARD; a++) {
    pmf[a] += GACHA.CHAR_PICKUP_RATE * p1[a];
    for (let b = 1; b <= GACHA.HARD; b++) {
      pmf[a + b] += (1 - GACHA.CHAR_PICKUP_RATE) * p1[a] * p1[b];
    }
  }
  return pmf;
}

// 전무(무기) 확보까지의 분포 — 픽업 100%, 80 확정 (index 1..80)
function weaponPickupPmf() {
  return fiveStarPmf();
}

// N뽑으로 획득했을 때 "상위 몇 %의 운"인지 (낮을수록 운이 좋음)
function luckTopPercent(pulls, pmf) {
  const maxN = pmf.length - 1;
  const n = Math.max(1, Math.min(pulls, maxN));
  let below = 0;
  for (let k = 1; k < n; k++) below += pmf[k];
  const at = pmf[n] || 0;
  return Math.min(100, Math.max(0, (below + at * 0.5) * 100));
}

function expectedPulls(pmf) {
  let e = 0;
  for (let k = 1; k < pmf.length; k++) e += k * pmf[k];
  return e;
}

function luckGrade(top) {
  if (top < 10)  return { label: '대박 운', cls: 'luck-great' };
  if (top < 30)  return { label: '운 좋음', cls: 'luck-good' };
  if (top < 60)  return { label: '평범',    cls: 'luck-avg' };
  if (top < 85)  return { label: '아쉬움',  cls: 'luck-bad' };
  return { label: '눈물의 천장', cls: 'luck-worst' };
}

/* ================================================================
   스킬(포르테) 육성 재료 — 검증 데이터 (게임 데이터 및 캐릭터 DB 대조, 2026-08-20)
   재료명은 한국어 정식 명칭 (encore.moe KR DB 대조, 2026-08-20) — 미확인분만 영어 유지
   ================================================================ */

// 단조(합성) 재료 세트 — 4단계 등급, 한국어 정식 명칭 (wuthering.gg KR DB 대조, 2026-08-06)
const FORGE_FAMILIES = {
  drip:       { name: '금속 액적 — 직검 (Metallic Drip)',            tiers: ['비활성 금속 액적', '활성 금속 액적', '분극 금속 액적', '이성질화 금속 액적'] },
  residue:    { name: '비명 이상 키메라 — 대검 (Waveworn Residue)',  tiers: ['비명 이상 키메라 210', '비명 이상 키메라 226', '비명 이상 키메라 235', '비명 이상 키메라 239'] },
  phlogiston: { name: '결정화 연소 — 권총 (Phlogiston)',             tiers: ['헤테로 결정화 연소', '조추출 결정화 연소', '정류 결정화 연소', '고순도 결정화 연소'] },
  cadence:    { name: '음률 — 권갑 (Cadence)',                       tiers: ['음률의 배주', '음률의 새싹', '음률의 새잎', '음률의 꽃망울'] },
  helix:      { name: '와전류 — 증폭기 (Helix)',                     tiers: ['렌토 와전류', '아다지오 와전류', '안단테 와전류', '프레스토 와전류'] },
  polarizer:  { name: '날개 편광체 — 직검·3.x (Polarizer)',          tiers: ['손상 날개 편광체', '한쪽 날개 편광체', '여러 날개 편광체', '중첩 날개 편광체'] },
  crystal:    { name: '절단된 결정 — 대검·3.x (Carved Crystal)',     tiers: ['저주파수 절단된 결정', '중주파수 절단된 결정', '고주파수 절단된 결정', '전주파수 절단된 결정'] },
  combustor:  { name: '응집 연소체 — 권총·3.x (Combustor)',          tiers: ['결손 응집 연소체', '잔음 응집 연소체', '잔향 응집 연소체', '울림 응집 연소체'] },
  shard:      { name: '비명 이상 결정 조각 — 권갑·3.x (Waveworn Shard)', tiers: ['저주파수 비명 이상 결정 조각', '중주파수 비명 이상 결정 조각', '고주파수 비명 이상 결정 조각', '전주파수 비명 이상 결정 조각'] },
  string:     { name: '현 — 증폭기·3.x (String)',                    tiers: ['긁어모은 현', '끊어진 현', '응고된 현', '노래하는 현'] },
};

// 무기 타입 → 단조 세트 (황룡/검은 해안/리나시타 계열 — 직접 추가한 캐릭터의 기본값)
const WEAPON_FORGE = {
  sword: 'drip',
  broadblade: 'residue',
  pistols: 'phlogiston',
  gauntlets: 'cadence',
  rectifier: 'helix',
};

// 일반 몹 드랍 계열 — 4단계 등급, 한국어 정식 명칭 (wuthering.gg KR DB 대조, 2026-08-06)
const DROP_FAMILIES = {
  whisperin:  { name: '의음 성핵 (Whisperin Core)',      tiers: ['저주파수 의음 성핵', '중주파수 의음 성핵', '고주파수 의음 성핵', '전주파수 의음 성핵'] },
  howler:     { name: '포효 성핵 (Howler Core)',         tiers: ['저주파수 포효 성핵', '중주파수 포효 성핵', '고주파수 포효 성핵', '전주파수 포효 성핵'] },
  ring:       { name: '구속팔찌 — 추방자 드랍 (Ring)',    tiers: ['낡은 구속팔찌', '보통 구속팔찌', '개량 구속팔찌', '특제 구속팔찌'] },
  polygon:    { name: '취합 성핵 (Polygon Core)',        tiers: ['저주파수 취합 성핵', '중주파수 취합 성핵', '고주파수 취합 성핵', '전주파수 취합 성핵'] },
  tidal:      { name: '침식 선형 구조물 (Tidal Residuum)', tiers: ['저주파수 침식 선형 구조물', '중주파수 침식 선형 구조물', '고주파수 침식 선형 구조물', '전주파수 침식 선형 구조물'] },
  exoswarm:   { name: '엑소스웜 성핵 (Exoswarm Core)',   tiers: ['저주파수 엑소스웜 성핵', '중주파수 엑소스웜 성핵', '고주파수 엑소스웜 성핵', '전주파수 엑소스웜 성핵'] },
  mech:       { name: '메카 성핵 (Mech Core)',           tiers: ['저주파수 메카 성핵', '중주파수 메카 성핵', '고주파수 메카 성핵', '전주파수 메카 성핵'] },
  pendant:    { name: '엑소스웜 펜던트 (Exoswarm Pendant)', tiers: ['파손된 엑소스웜 펜던트', '허름한 엑소스웜 펜던트', '흠집이 있는 엑소스웜 펜던트', '완전한 엑소스웜 펜던트'] },
  autopuppet: { name: '기관 인형 중추 핵심 (Autopuppet Kernel)', tiers: ['저주파수 기관 인형 중추 핵심', '중주파수 기관 인형 중추 핵심', '고주파수 기관 인형 중추 핵심', '전주파수 기관 인형 중추 핵심'] }, // 인게임 한글 정식 명칭
};

// 주간 보스 재료 → 드랍 보스 (한국어 정식 명칭 — wuthering.gg KR DB 대조, 2026-08-06)
const WEEKLY_BOSS_MATS = {
  '끊임없는 파괴 (Unending Destruction)':      '스카 (1.0 황룡)',
  '무망의 깃털 (Dreamless Feather)':           '무망자 · Dreamless (1.0 황룡)',
  '비문 고종 (Monument Bell)':                 '타종 거북이 (1.0 황룡)',
  "사계의 단검 (Sentinel's Dagger)":           '수호자 각 · Jué (1.1 황룡)',
  '파도의 장창 (Wave-Cutting Tooth)':          '미실장 — 데이터상 회유의 고래 드랍 예정',
  "저편 세계의 눈빛 (The Netherworld's Stare)": '헤카테 (2.0 리나시타)',
  '붓꽃이 만발하던 날 (When Irises Bloom)':    '플뢰르 드 리스 (2.2 리나시타)',
  '심해의 저주 (Curse of the Abyss)':          '명식 · 레비아탄 (2.7)',
  '기억 속 금빛 (Gold in Memory)':             '시길룸 (3.1 라하이로이)',
  '되묻는 우리 (We Who Question)':             '주간 보스 데니아 (3.3)',
  '하늘길 유리의 마음 (Skyward Glazed Heart)': '천괴중루 (3.5)',
  'Remnant of the Wheel': '보스명·한국어 명칭 확인 필요 (3.7 공식 육성 가이드)',
};

// 캐릭터별 스킬 재료 [단조 세트, 몹 드랍, 주간 보스 재료] — Game8 검증 데이터
const CHAR_MATS = {
  jiyan:       ['residue',    'howler',     '비문 고종 (Monument Bell)'],
  yinlin:      ['helix',      'whisperin',  '무망의 깃털 (Dreamless Feather)'],
  jinhsi:      ['residue',    'howler',     "사계의 단검 (Sentinel's Dagger)"],
  changli:     ['drip',       'ring',       "사계의 단검 (Sentinel's Dagger)"],
  zhezhi:      ['helix',      'howler',     '비문 고종 (Monument Bell)'],
  xiangliyao:  ['cadence',    'whisperin',  '끊임없는 파괴 (Unending Destruction)'],
  shorekeeper: ['helix',      'whisperin',  "사계의 단검 (Sentinel's Dagger)"],
  camellya:    ['drip',       'whisperin',  '무망의 깃털 (Dreamless Feather)'],
  carlotta:    ['phlogiston', 'polygon',    "저편 세계의 눈빛 (The Netherworld's Stare)"],
  roccia:      ['cadence',    'tidal',      "저편 세계의 눈빛 (The Netherworld's Stare)"],
  phoebe:      ['helix',      'whisperin',  "사계의 단검 (Sentinel's Dagger)"],
  brant:       ['drip',       'tidal',      "저편 세계의 눈빛 (The Netherworld's Stare)"],
  cantarella:  ['helix',      'polygon',    '붓꽃이 만발하던 날 (When Irises Bloom)'],
  zani:        ['cadence',    'polygon',    "저편 세계의 눈빛 (The Netherworld's Stare)"],
  ciaccona:    ['phlogiston', 'tidal',      '붓꽃이 만발하던 날 (When Irises Bloom)'],
  cartethyia:  ['drip',       'tidal',      '붓꽃이 만발하던 날 (When Irises Bloom)'],
  lupa:        ['residue',    'howler',     "저편 세계의 눈빛 (The Netherworld's Stare)"],
  phrolova:    ['helix',      'polygon',    "저편 세계의 눈빛 (The Netherworld's Stare)"],
  augusta:     ['residue',    'tidal',      '붓꽃이 만발하던 날 (When Irises Bloom)'],
  iuno:        ['cadence',    'polygon',    "저편 세계의 눈빛 (The Netherworld's Stare)"],
  galbrena:    ['phlogiston', 'tidal',      '심해의 저주 (Curse of the Abyss)'],
  qiuyuan:     ['drip',       'whisperin',  '심해의 저주 (Curse of the Abyss)'],
  chisa:       ['residue',    'polygon',    '붓꽃이 만발하던 날 (When Irises Bloom)'],
  lynae:       ['combustor',  'exoswarm',   '무망의 깃털 (Dreamless Feather)'],
  mornye:      ['crystal',    'mech',       "저편 세계의 눈빛 (The Netherworld's Stare)"],
  aemeath:     ['polarizer',  'exoswarm',   '기억 속 금빛 (Gold in Memory)'],
  luukherssen: ['shard',      'pendant',    '기억 속 금빛 (Gold in Memory)'],
  sigrika:     ['shard',      'pendant',    '기억 속 금빛 (Gold in Memory)'],
  hiyuki:      ['polarizer',  'exoswarm',   '되묻는 우리 (We Who Question)'],
  denia:       ['string',     'mech',       '되묻는 우리 (We Who Question)'],
  lucy:        ['combustor',  'exoswarm',   '기억 속 금빛 (Gold in Memory)'],
  rebecca:     ['combustor',  'mech',       '되묻는 우리 (We Who Question)'], // 인게임 확인 (스킬 1개 1→10: ×4)
  lucilla:     ['string',     'mech',       '되묻는 우리 (We Who Question)'],
  xuanling:    ['polarizer',  'autopuppet', '하늘길 유리의 마음 (Skyward Glazed Heart)'],
  suisui:      ['string',     'autopuppet', '하늘길 유리의 마음 (Skyward Glazed Heart)'],
  qingxiao:    ['polarizer',  'autopuppet', '되묻는 우리 (We Who Question)'],
  jingran:     ['crystal',    'whisperin',  '하늘길 유리의 마음 (Skyward Glazed Heart)'],
  // 3.7 공식 영문 가이드의 소재 표를 직접 확인했습니다. 신규 명칭은 임의 번역하지 않습니다.
  hsin:        ['string',     'autopuppet', 'Remnant of the Wheel'],
  suoming:     ['polarizer',  'howler',     'Remnant of the Wheel'],
  rover:       ['drip',       'whisperin',  '끊임없는 파괴 (Unending Destruction)'], // 회절 기준 (인멸: Dreamless Feather, 기류: When Irises Bloom)
  calcharo:    ['residue',    'ring',       '비문 고종 (Monument Bell)'],
  lingyang:    ['cadence',    'whisperin',  '끊임없는 파괴 (Unending Destruction)'],
  jianxin:     ['cadence',    'whisperin',  '끊임없는 파괴 (Unending Destruction)'],
  encore:      ['helix',      'whisperin',  '끊임없는 파괴 (Unending Destruction)'],
  verina:      ['helix',      'howler',     '비문 고종 (Monument Bell)'],
  yangyang:    ['drip',       'ring',       '끊임없는 파괴 (Unending Destruction)'],
  chixia:      ['phlogiston', 'whisperin',  '비문 고종 (Monument Bell)'],
  baizhi:      ['helix',      'howler',     '비문 고종 (Monument Bell)'],
  sanhua:      ['drip',       'whisperin',  '끊임없는 파괴 (Unending Destruction)'],
  taoqi:       ['residue',    'howler',     '무망의 깃털 (Dreamless Feather)'],
  danjin:      ['drip',       'ring',       '무망의 깃털 (Dreamless Feather)'],
  aalto:       ['phlogiston', 'howler',     '비문 고종 (Monument Bell)'],
  mortefi:     ['phlogiston', 'whisperin',  '비문 고종 (Monument Bell)'],
  yuanwu:      ['cadence',    'ring',       '끊임없는 파괴 (Unending Destruction)'],
  lumi:        ['residue',    'howler',     "사계의 단검 (Sentinel's Dagger)"],
  youhu:       ['cadence',    'ring',       '비문 고종 (Monument Bell)'],
  buling:      ['helix',      'whisperin',  '심해의 저주 (Curse of the Abyss)'],
  "lily": ["combustor","exoswarm","기억 속 금빛 (Gold in Memory)"],
};

// 전용 무기(전무) 이름 — 한국어 정식 명칭 (공식 공지·encore.moe KR 무기 목록 대조, 2026-08-20)
// null = 확인 불가. 리네: 기존 'Starfield Calibrator' 표기가 모니에 전무로 정정되어 재확인 필요
const SIG_WEAPONS = {
  jiyan: '청룡의 천장',            // Verdant Summit
  yinlin: '꼭두각시의 손',          // Stringmaster
  jinhsi: '태평성대',              // Ages of Harvest
  changli: '솟아오르는 화염',       // Blazing Brilliance
  zhezhi: '옥수 비단',             // Rime-Draped Sprouts
  xiangliyao: '팔방의 천추',        // Verity's Handle
  shorekeeper: '뭇별의 교향곡',     // Stellar Symphony
  camellya: '날카로운 봄',          // Red Spring
  carlotta: '죽음과 춤',           // The Last Dance
  roccia: '희비극',                // Tragicomedy
  phoebe: '광휘의 찬송가',          // Luminous Hymn
  brant: '흔들리지 않는 용기',      // Unflickering Valor
  cantarella: '바다의 속삭임',      // Whispers of Sirens
  zani: '불빛의 심판',             // Blazing Justice
  ciaccona: '숲속의 아리아',        // Woodland Aria
  cartethyia: '숙명에 맞서는 관',   // Defier's Thorn
  lupa: '불길',                    // Wildfire Mark
  phrolova: '잊혀진 피안의 슬픈 악장', // Lethean Elegy
  augusta: '천둥벼락을 다스리는 권능', // Thunderflare Dominion
  iuno: '세상 만물의 진리',         // Moongazer's Sigil
  galbrena: '얽혀진 빛과 그림자',   // Lux & Umbra
  qiuyuan: '푸른 의지',            // Emerald Sentence
  chisa: '쿠모키리',               // Kumokiri (曇斬)
  lynae: '스펙트럼 블래스터',       // Spectrum Blaster (3.0 공식 공지·위키 확인)
  mornye: '별하늘 연산 측정기',     // Starfield Calibrator
  aemeath: '영원한 샛별',          // Everbright Polestar
  luukherssen: '한낮의 의지',      // Daybreaker's Spine
  sigrika: '솔스원의 해석',        // Solsworn Ciphers
  hiyuki: '서린 불꽃',             // Frostburn
  denia: '위조된 작은별',          // Forged Dwarf Star
  lucy: '스펙트럴 트리거',         // Spectral Trigger
  rebecca: '스컬 스래셔',          // Skull Thrasher
  lucilla: '프리즈 프레임',        // Freeze Frame (기존 Forged Dwarf Star 표기는 데니아 전무로 정정)
  xuanling: '아득히 푸른 하늘',    // Azure Oath
  suisui: '노을에 깃든 이슬',      // Firstlight's Herald
  qingxiao: '옥빛 구름',            // Glint of Clouds
  jingran: '수많은 인도',           // Thousandfold Deliverance
  hsin: '옥궐에 피는 꽃',           // 공식 KR 3.7 업데이트 공지 50612
  suoming: '적막한 어둠',           // 공식 KR 후반 무기 튜닝 공지 50594
  "lily": "럴러바이",
};

// 돌파(레벨업) 재료 [지역 특산물, 필드 보스 드랍] — 몹 드랍은 스킬과 같은 계열, null = 확인 불가
const ASC_MATS = {
  jiyan:       ['공작화', '울부짖는 바위주먹'],
  yinlin:      ['구름버섯', '악의 이종 성핵'],
  jinhsi:      ['클레로덴드론', '애가의 성핵'],
  changli:     ['작령 열매', '분노의 성핵'],
  zhezhi:      ['등롱초', '음향의 성핵'],
  xiangliyao:  ['보라색 산호', '벼락의 성핵'],
  shorekeeper: ['신성', '고요한 위상'],
  camellya:    ['신성', '고요한 위상'],
  carlotta:    ['검창포꽃', '백금 기계의 심장'],
  roccia:      ['폭죽 봉선화', '속죄의 소라'],
  phoebe:      ['폭죽 봉선화', '속죄의 소라'],
  brant:       ['「황금 양모」', '화염의 용뼈'],
  cantarella:  ['부유 바다꽃', '속죄의 소라'],
  zani:        ['검창포꽃', '백금 기계의 심장'],
  ciaccona:    ['「황금 양모」', '화염의 용뼈'],
  cartethyia:  ['아이리스', '불후의 영광'],
  lupa:        ['블러드 바이버넘', '불후의 영광'],
  phrolova:    ['「다음 생」', '잠언과 거짓말'],
  augusta:     ['빛나는 금잔', '오염된 꼭두각시 왕관'],
  iuno:        ['달맞이꽃', '심해에 남은 침식물'],
  galbrena:    ['돌장미', '오염된 꼭두각시 왕관'],
  qiuyuan:     ['인동국화', '잠언과 거짓말'],
  chisa:       ['영원한 여름', '심해에 남은 침식물'],
  lynae:       ['서리꽃', '태양을 노리는 손끝'],
  mornye:      ['쌍둥이 포자', '꺼지지 않는 심판'],
  aemeath:     ['모스 엠버', '우리의 선택'],
  luukherssen: ['에델슈네', '태양을 노리는 손끝'],
  sigrika:     ['아르티메틱 셸', '우리의 선택'],
  hiyuki:      ['붉은 은방울꽃', '우리의 선택'],
  denia:       ['별의 꿈', '꺼지지 않는 심판'], // Dream of Stars (Stargrail은 사전 명칭으로 추정)
  lucy:        ['지난날의 환상', '악몽의 잔재'],
  rebecca:     ['지난날의 환상', '악몽의 잔재'], // 인게임/DB 확인
  lucilla:     ['물망초', '태양을 노리는 손끝'],
  xuanling:    ['노을빛 구름 깃털', '화염에 새겨진 정의'], // 인게임 확인
  suisui:      ['노을을 헤엄치는 비단 잉어', '화염에 새겨진 정의'],
  qingxiao:    ['백은 칼날', '가짜 선인의 한숨'],
  jingran:     ['노을빛 구름 깃털', '가짜 선인의 한숨'],
  hsin:        ['Bloom of Hearkening', "Solidarity's Loneflame"],
  suoming:     ['Miasmic Branch', "Forged Empyrean's Sigh"],
  rover:       ['공작화', '신비한 암호'], // Mysterious Code
  calcharo:    ['붓꽃', '번개의 성핵'],
  lingyang:    ['구름버섯', '음향의 성핵'],
  jianxin:     ['등롱초', '울부짖는 바위주먹'],
  encore:      ['공작화', '분노의 성핵'],
  verina:      ['개양귀비', '애가의 성핵'],
  yangyang:    ['인동국화', '울부짖는 바위주먹'],
  chixia:      ['개양귀비', '분노의 성핵'],
  baizhi:      ['등롱초', '음향의 성핵'],
  sanhua:      ['인동국화', '음향의 성핵'],
  taoqi:       ['붓꽃', '파괴의 깃털'],
  danjin:      ['개양귀비', '분쟁의 성핵'],
  aalto:       ['인동국화', '울부짖는 바위주먹'],
  mortefi:     ['구름버섯', '분노의 성핵'],
  yuanwu:      ['검은 연꽃', '벼락의 성핵'],
  lumi:        ['검은 연꽃', '번개의 성핵'],
  youhu:       ['보라색 산호', '고요한 위상'],
  buling:      ['공작화', '오염된 꼭두각시 왕관'],
  "lily": ["Reverie Lily","태양을 노리는 손끝"],
};

// 돌파 공통 수량 (0→6돌파, Lv.90 상한 기준 — 인게임 확인)
const ASC_TOTALS = {
  specialty: 60,
  boss: 46,
  enemy: [4, 12, 12, 4],
  credits: 170000,               // 순수 돌파 비용
  exp: 2438000,                  // Lv.1→90 필요 공명자 EXP
  premiumPotions: 122,           // 특급 공명 촉진제 환산(1개 20,000 EXP)
  levelCredits: 853300,          // 경험치 주입 비용
};

// 재료 등급 색 (T1~T4: 초록/파랑/보라/금)
const TIER_COLORS = ['#3fae5c', '#3987e5', '#9a6ee8', '#e6c15a'];

// 포르테(스킬) 풀강(전 노드) 기준 총 필요량 — 전 캐릭터 공통 표준 수치
const FORTE_TOTALS = {
  forge: [25, 28, 55, 67],       // 단조 재료 T1~T4
  drop:  [25, 28, 40, 57],       // 몹 드랍 T1~T4 (포르테분, 돌파분 별도)
  weekly: 26,                    // 주간 보스 재료 (주 3회 보상 제한)
  credits: 2030000,              // 클램 코인
};

// SOL3 단계 8 파밍 환산값. 드롭형 보상은 커뮤니티 실측 평균이므로 결과는 예상치입니다.
// 단조 재료 평균은 T1 환산(상위 등급 합성비 3:1), 2026-08-07 확인.
const WAVEPLATE_FARMING = {
  checked: '2026-08-07',
  perDay: 240,
  exp: { cost: 40, reward: 80000, credits: 4200, sample: 50 },
  credits: { cost: 40, reward: 84000 },
  forge: { cost: 40, t1Average: 51.09, credits: 4200, sample: 2421 },
  boss: { cost: 60, average: 4.51, min: 4, max: 5, credits: 10000, sample: 317 },
  weekly: { cost: 60, reward: 3, credits: 54000, claimsPerWeek: 3 },
};

/* ================================================================
   엔드 컨텐츠 (탑 / 해역 / 매트릭스) 기본값
   주기·버프·몹은 게임 내 로테이션에 맞춰 직접 수정해서 사용
   ================================================================ */
/* 2026-10-23: 일정은 공식 KR 이벤트 노트, 버프·몹은 비공식 DB와 실플레이 자료를 교차 확인.
   출처별 확인 범위: sources 및 docs/content-sources-2026-10-23.md.
   dataEnd는 일자 단위 표시 경계이며, 실제 리셋 시각 확정값이 아닙니다. */
const CONTENT_DEFAULTS = [
  {
    "id": "tower",
    "icon": "🗼",
    "name": "역경의 탑 (심경 구역)",
    "period": 28,
    "start": "2026-11-09",
    "dataStart": "2026-11-09",
    "dataEnd": "2026-12-07",
    "verifiedAt": "2026-11-09",
    "sourceUrl": "https://aki-gm-resources-back.aki-game.net/notice/image/FPYtMsiebdOVEMDU.jpg",
    "dataStatus": "corroborated",
    "sources": [
      {
        "label": "KURO 3.7 이벤트 노트",
        "url": "https://aki-gm-resources-back.aki-game.net/notice/image/FPYtMsiebdOVEMDU.jpg",
        "kind": "official",
        "scope": "일정만 확인 · 버프/몹 근거 아님"
      },
      {
        "label": "Encore · 탑 42시즌",
        "url": "https://api.encore.moe/ko/toa/42",
        "kind": "community",
        "scope": "한국어 버프·층별 등장 몹"
      },
      {
        "label": "아라오지 · 11/9 인게임 기록",
        "url": "https://www.araoji-game.com/entry/wuthering-waves191",
        "kind": "community",
        "scope": "버프 전체·잔향 4층·울림 4층·심연 1~4층 몹 화면 대조"
      }
    ],
    "rules": "42시즌. 공식 일정 11/9~12/7. 몹은 교차 확인한 잔향·울림 4층과 심연 1~4층을 표시합니다. 정확한 리셋 시각은 게임 내 안내를 확인해 주세요.",
    "buff": "잔향: 적 용융 저항 -10%. 변주 발동 시 자신 크리티컬 피해 +20%, 일반 공격 피해 보너스 +40%(18초, 재발동 시 시간 갱신).\n심연 1~2층: 적 전도·응결 저항 -10%, 용융·인멸 저항 +10%. 크리티컬 피해 +25%, 응결 피해 보너스 +30%.\n심연 3~4층: 전투 시작 60초 뒤 공격 명중 시 적 받는 최종 피해 +5%, 5초마다 +5%(최대 60%). 적 전체 속성 저항 +15%(전도·에코 어빌리티 피해 제외). 변주 발동 시 파티 최종 피해 +15%(20초), 전자 효과 부여 시 자신 최종 피해 +55%(20초), 합일 대응 시 자신 전도 최종 피해 +50%(20초). 자신의 에코 어빌리티 최종 피해 +50%.\n울림: 적 회절 저항 -10%. 피해를 입힐 때 적 방어력 25% 무시. 이상 효과가 부여된 적의 받는 피해 증폭 +20%.",
    "stages": [
      {
        "name": "잔향 4층",
        "mobs": "잔성 · 밀리너 / 음험한 백로"
      },
      {
        "name": "심연 1층",
        "mobs": "크라운리스"
      },
      {
        "name": "심연 2층",
        "mobs": "그린멜팅카멜레온 · 아이언후프 · 지옥불 기사"
      },
      {
        "name": "심연 3층",
        "mobs": "추방자 장인 · 아즈즈 · 카피타네우스 · 백야 기사 · 시길룸"
      },
      {
        "name": "심연 4층",
        "mobs": "돌아갈 곳이 없는 오류 · 애곡하는 아익스"
      },
      {
        "name": "울림 4층",
        "mobs": "탄식의 고룡"
      }
    ]
  },
  {
    "id": "sea",
    "icon": "🌊",
    "name": "해역 (죽음의 노래와 바닷속 폐허)",
    "period": 28,
    "start": "2026-10-26",
    "dataStart": "2026-10-26",
    "dataEnd": "2026-11-23",
    "verifiedAt": "2026-11-09",
    "sourceUrl": "https://aki-gm-resources-back.aki-game.net/notice/image/FPYtMsiebdOVEMDU.jpg",
    "dataStatus": "corroborated",
    "sources": [
      {
        "label": "KURO 3.7 이벤트 노트",
        "url": "https://aki-gm-resources-back.aki-game.net/notice/image/FPYtMsiebdOVEMDU.jpg",
        "kind": "official",
        "scope": "일정만 확인 · 버프/몹 근거 아님"
      },
      {
        "label": "Encore · 해역 23시즌",
        "url": "https://api-v2.encore.moe/api/ko/whiwa/23",
        "kind": "community",
        "scope": "시즌 효과·진입 에너지·저항·등장 몹"
      },
      {
        "label": "Encore · 허상을 비추는 등불",
        "url": "https://api-v2.encore.moe/api/ko/item/71500107",
        "kind": "community",
        "scope": "금색 증표 수치"
      },
      {
        "label": "Encore · 영감이 샘솟은 정교한 기술",
        "url": "https://api-v2.encore.moe/api/ko/item/71500108",
        "kind": "community",
        "scope": "금색 증표 수치"
      },
      {
        "label": "Encore · 영혼의 무게를 가늠하는 저울",
        "url": "https://api-v2.encore.moe/api/ko/item/71500109",
        "kind": "community",
        "scope": "금색 증표 수치"
      },
      {
        "label": "아라오지 · 10/26 인게임 기록",
        "url": "https://www.araoji-game.com/entry/wuthering-waves186",
        "kind": "community",
        "scope": "금색 증표 3종·9~11단계 저항 속성·12단계 몹 화면 대조"
      },
      {
        "label": "일본 커뮤니티 위키 · 해역",
        "url": "https://wikiwiki.jp/w-w/%E6%AD%BB%E3%81%AE%E6%AD%8C%E3%81%8C%E7%BA%8F%E3%81%86%E6%B5%B7%E3%81%AE%E5%BB%83%E5%A2%9F",
        "kind": "community",
        "scope": "현재 주기 공통 효과·추가 저항·12단계 효과·증표 제한 대조"
      }
    ],
    "rules": "23시즌. 공식 일정 10/26~11/23. 금색 증표 3종과 공통 효과·9~11단계 저항을 교차 확인했습니다. 몹은 12단계 전후반을 표시합니다. 정확한 리셋 시각은 게임 내 안내를 확인해 주세요.",
    "buff": "공통: 피해·처치로 연소 수치 충전. 가득 차면 타오르는 조수(30초)에 진입하며, 공격에 맞은 적의 받는 최종 피해 +60%(5초). 조화 소실 상태의 적에게 스킬 명중 시 조화도 파괴 피해 후 해당 상태 종료.\n금색 증표 3종(기본 사용 제한 각 2회):\n「허상을 비추는 등불」: 실드 획득 시 자신 용융 피해 보너스 +3%, 강공격 최종 피해 +2.5%(3초, 최대 15스택, 재획득 시 시간 갱신).\n「영감이 샘솟은 정교한 기술」: 전자 효과 부여 시 자신 최종 피해 +65%(20초). 합일 대응 시 자신 전도 최종 피해 +60%(20초).\n「영혼의 무게를 가늠하는 저울」: 조화 밀집·이탈 부여 후 자신 최종 피해 +40%(30초). 아군 조화도 파괴 시 파티 전체 속성 피해 보너스 +30%, 기류 추가 +30%(30초).\n9~11단계: 적 추가 속성 저항 +20%(9 용융 / 10 응결 / 11 인멸). 진입 시 전반 협주 에너지 100%, 후반 공명 에너지 100%.\n12단계 끝 없는 심연: 적 받는 최종 피해 +30%, 모든 증표 휴대 무제한. 진입 시 전반 협주 에너지 100%, 후반 공명 에너지 100%.",
    "stages": [
      {
        "name": "12단계 · 전반",
        "mobs": "미스터 매직 / 갈기늑대 · 눈꽃 / 페이 이그니스 / 심연의 위병"
      },
      {
        "name": "12단계 · 후반",
        "mobs": "상강의 사냥꾼 · 글라디우스 귀족 · 페이 이그니스 · 심연의 위병"
      }
    ]
  },
  {
    "id": "matrix",
    "icon": "🧩",
    "name": "종말 매트릭스 · 위험한 경지의 강습",
    "period": 36,
    "start": "2026-10-07",
    "dataStart": "2026-10-07",
    "dataEnd": "2026-11-12",
    "verifiedAt": "2026-11-09",
    "sourceUrl": "https://aki-gm-resources-back.aki-game.net/notice/image/FPYtMsiebdOVEMDU.jpg",
    "dataStatus": "corroborated",
    "sources": [
      {
        "label": "KURO 3.7 이벤트 노트",
        "url": "https://aki-gm-resources-back.aki-game.net/notice/image/FPYtMsiebdOVEMDU.jpg",
        "kind": "official",
        "scope": "일정만 확인 · 버프/몹 근거 아님"
      },
      {
        "label": "Encore · S2 단계3",
        "url": "https://api-v2.encore.moe/api/ko/dpmatrix/8",
        "kind": "community",
        "scope": "회로 4종·적 순서·린네 추가 출전"
      },
      {
        "label": "아라오지 · 10/13 인게임 기록",
        "url": "https://www.araoji-game.com/entry/wuthering-waves184",
        "kind": "community",
        "scope": "회로 수치·지속시간·보스·린네 2회 출전 대조"
      },
      {
        "label": "SAYO · 3.7 플레이 메모",
        "url": "https://sayo-nyaa.tistory.com/2403",
        "kind": "community",
        "scope": "특이점 보스 4종과 미믹 진행 순서 대조"
      }
    ],
    "rules": "제2 도전 주기 3단계(Encore ID 8). 공식 일정 10/7~11/12. 정확한 종료 시각과 다음 단계 일정은 미확인입니다. 안정 최대 3파티, 특이점 파티 수 제한 없음, 출전당 피로도 1. 서로 다른 공명자 간 동일 무기·에코 동시 사용 불가. 린네는 2회 출전 가능하며, 다른 공명자의 개별 강화 수치는 이 요약에 포함하지 않습니다.",
    "buff": "공용 강화: 적 받는 최종 피해 +20%, 적 받는 일반 공격 최종 피해 +20%.\n이상 효과 강화: 이상 효과 부여 시 목표 받는 최종 피해 +25%, 받는 전도 최종 피해 추가 +30%(30초).\n기본 피해 강화: 에코 어빌리티 최종 피해 +40%. 합일 대응 시 자신 최종 피해 +55%(30초). 실드 획득 시 자신 최종 피해 +11%(최대 5스택, 2초, 퇴장 시 해제).\n조화도 파괴 강화: 조화도·이탈 부여 시 파티 전체 최종 피해 +25%(30초). 해킹·이탈 부여 시 자신 최종 피해 +30%(30초).",
    "stages": [
      {
        "name": "안정 · 등장 순서",
        "mobs": "지옥불 기사 → 봉정계유 → 크라운리스 → 하늘의 기관 인형 · 겁살"
      },
      {
        "name": "특이점 · 반복 순서",
        "mobs": "지옥불 기사 → 봉정계유 → 크라운리스 → 하늘의 기관 인형 · 겁살 → 매트릭스 미믹"
      },
      {
        "name": "보스 속성 저항",
        "mobs": "지옥불 기사: 용융 / 봉정계유: 응결 / 크라운리스: 인멸 / 하늘의 기관 인형 · 겁살: 기류"
      }
    ]
  }
];
/* ---- 재화 ----
   1뽑 = 별의 소리(Astrite) 160. 달빛(Lunite)은 1:1로 별의 소리 전환.
   쿠로게임즈 상품 정보 및 PlayStation 한국 스토어 기준 (2026-08-06 확인). */
const ASTRITE_PER_PULL = 160;
const LUNITE_PRICE_CHECKED = '2026-08-06';
const LUNITE_PLATFORMS = {
  kuro: { label: '쿠로 공식 공시 (KR)', priceKey: 'price' },
  ps5: { label: 'PlayStation 5 (KR)', priceKey: 'psPrice' },
};
const LUNITE_PACKS = [
  // price: 쿠로 공식 한국 공시, psPrice: PlayStation 한국 스토어
  { price: 1200,   psPrice: 1300,   base: 60,   bonus: 0 },
  { price: 5900,   psPrice: 6500,   base: 300,  bonus: 30 },
  { price: 19000,  psPrice: 20900,  base: 980,  bonus: 110 },
  { price: 37000,  psPrice: 40700,  base: 1980, bonus: 260 },
  { price: 65000,  psPrice: 71500,  base: 3280, bonus: 600 },
  { price: 119000, psPrice: 130900, base: 6480, bonus: 1600 },
];

const COPY_LABELS = ['명함', '1돌', '2돌', '3돌', '4돌', '5돌', '6돌'];
const WEAPON_COPY_LABELS = ['1개(1재련)', '2개(2재련)', '3개(3재련)', '4개(4재련)', '5개(5재련)'];
