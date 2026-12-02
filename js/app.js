/* ================================================================
   WuWa 픽업 플래너 — 앱 로직
   ================================================================ */

const STORE_KEY = 'wuwa-planner-v1';
const STATE_SCHEMA_VERSION = 11;
const CHARACTER_PROGRESS_FIELDS = [
  { key: 'level90', label: 'Lv.90 완료' },
  { key: 'skills', label: '스킬 레벨 완료' },
  { key: 'echo', label: '에코 완료' },
  { key: 'weapon', label: '무기 레벨 완료' },
];
const CONTENT_DEFAULTS_REFRESH_VERSION = 11;
const LEGACY_CONTENT_DEFAULTS_V3 = [
  {
    id: 'tower',
    icon: '🗼',
    name: '역경의 탑 (심경 구역)',
    period: 28,
    start: '2026-06-22',
    rules: '37시즌. 스테이지·심경 간섭은 28일마다 전면 교체, 도전·보상은 14일마다 초기화(중간 리셋 7/6). 심경 구역 피로도 40, 잔향·울림의 탑 층당 1/2/3/4, 심연의 탑 층당 5.',
    buff: '잔향의 탑: 기류 저항 -10% · 피해 시 방어력 25% 무시 · 이상 효과 보유 적 받는 피해 +20%\n심연의 탑(1~2층): 회절·인멸 저항 -10%, 용융·응결 저항 +10% · 크리 피해 +25% · 변주 시 강공/일반 피해 +40%\n울림의 탑: 전도 저항 -10% · 변주 시 공격력 +20% · 공명 스킬 시 해방 피해 +30%',
    stages: [
      { name: '잔향의 탑', mobs: '1층 페이 이그니스·미스터 매직, 2층 심판하는 전사·심연의 위병, 3층 갈기늑대·암흑·추방자 두목·흑야 기사, 4층 잔성·밀리너·음험한 백로' },
      { name: '심연의 탑', mobs: '1층 반디의 군세, 2층 파트리시우스 귀족·서리의 기생갑·지옥불 기사, 3층 플로라 메카 레인디어·소용돌이 곰·크로나클라우·폭주의 고릴라, 4층 이름없는 탐색자·플뢰르 드 리스' },
      { name: '울림의 탑', mobs: '1층 거대 인형, 2층 거암 투사·오열하는 전사, 3층 유령 인형, 4층 탄식의 고룡' },
    ],
  },
  {
    id: 'sea',
    icon: '🌊',
    name: '해역 (죽음의 노래와 바닷속 폐허)',
    period: 28,
    start: '2026-07-06',
    rules: '19시즌 (7/6 05:00 ~ 8/3 04:59 확정). 4주 시즌제, 리셋 시 재생 해역(해곡·급류)만 초기화되고 금기의 해역은 유지. 2파티 동시 편성.',
    buff: '피해·처치로 연소 수치 회복, 최대치에서 타오르는 조수 진입(지속 30초)\n공격 명중한 적 5초간 받는 최종 피해 +60%\n조화 소실 적을 스킬로 명중하면 조화도 파괴 피해 발생',
    stages: [
      { name: '12단계 · 끝 없는 심연', mobs: '적 받는 최종 피해 +30% · 모든 증표 무제한 휴대' },
      { name: '상단', mobs: '칵찰찰, 플로라 메카 레인디어, 오열하는 전사, 유령 인형' },
      { name: '하단', mobs: '파종 호박벌, 초록색 왜가리, 오열하는 전사, 유령 인형' },
    ],
  },
  {
    id: 'matrix',
    icon: '🧩',
    name: '매트릭스 더블 폰스',
    period: 125,
    start: '2026-07-10',
    rules: 'S2 단계1 「위험한 경지의 강습」 — 시즌 종료: 3.8 업데이트 시(11월 중순 추정). 안정 프로토콜 최대 3파티 + 특이점 확장 무제한. 출전당 피로도 1(서포터 계열 2), 무기·에코 캐릭터 귀속, 방랑자는 속성 무관 1회.',
    buff: '공용: 적 받는 최종 피해 +20%, 공명 스킬 최종 피해 +20%\n이상 효과: 이상 부여 시 받는 최종 피해 +25%(30초), 암흑 부여 시 내 최종 피해 +30%(15초)\n에코: 에코 어빌리티 최종 피해 +30%, 용융 +20%, 강공격 +20%\n조화도 파괴: 조화 파동 최종 피해 +150%, 조화도·이탈 부여 시 +25%(30초)',
    stages: [
      { name: '등장 몹', mobs: '매트릭스 클러스터, 애곡하는 아익스, 플뢰르 드 리스, 리액터 허스크' },
      { name: '특이점 확장', mobs: '매트릭스 미믹 추가' },
    ],
  },
];
const LEGACY_CONTENT_DEFAULTS_V4 = [
  {
    id: 'tower',
    icon: '🗼',
    name: '역경의 탑 (심경 구역)',
    period: 28,
    start: '2026-07-20', // 38시즌: 2026-07-20 ~ 08-17 (중간 보상 초기화 08-03)
    rules: '38시즌 (7/20 ~ 8/17). 스테이지·심경 간섭은 28일마다 전면 교체, 도전·보상은 14일마다 초기화(중간 리셋 8/3). 심경 구역 피로도 40, 잔향·울림의 탑 층당 1/2/3/4, 심연의 탑 층당 5.',
    buff: '잔향의 탑: 적 인멸 저항 -10% · 일반 공격 피해를 입힐 때 전체 속성 피해 +5%(6초, 최대 8스택·퇴장 시 제거)\n심연의 탑(1~2층): 적 용융·회절 저항 -10%, 기류·전도 저항 +10% · 용융·회절 피해 +30% · 조화도·이탈 부여 시 공격력 +30%(30초)\n심연의 탑(3~4층): 전투 시작 60초 후 공격 명중 시 적 받는 최종 피해 +5%, 이후 5초마다 +5%(최대 +60%) · 적 전체 속성 저항 +15%(이상 효과·조화도·이탈 시 제거) · 조화도 파괴 스킬 후 파티 최종 피해 +10%(15초마다 1회, 최대 3스택) · 암흑 효과 부여 후 자신 최종 피해 +45%(30초)\n울림의 탑: 적 기류 저항 -10% · 변주 스킬 발동 시 크리티컬 피해 +20%, 일반 공격 피해 +40%(18초)',
    stages: [
      { name: '잔향의 탑', mobs: '1층 그린멜팅카멜레온(유체)·그린멜팅카멜레온, 2층 갈기늑대·불꽃·유령 인형 헤드/레프/라잇, 3층 칵찰찰·거암 투사·오열하는 전사·화살곰, 4층 유령 인형·탄식의 고룡' },
      { name: '심연의 탑', mobs: '1층 폭주의 고릴라, 2층 보라색 왜가리·블레이드 댄서·이름없는 탐색자, 3층 스페이스트렉 탐색기·마이닝 메카 레인디어·방랑 기사·천둥의 비늘, 4층 조립식 로봇·뇌운의 비늘' },
      { name: '울림의 탑', mobs: '1층 드레이크·응결, 2층 갈기늑대·눈꽃·유약 암괴, 3층 파트리시우스 귀족·글라디우스 귀족·메르카토르 귀족, 4층 반디의 군세' },
    ],
  },
  {
    id: 'sea',
    icon: '🌊',
    name: '해역 (죽음의 노래와 바닷속 폐허)',
    period: 28,
    start: '2026-08-03', // 20시즌: 2026-08-03 05:00 ~ 08-31 04:59 (KR)
    rules: '20시즌 (8/3 05:00 ~ 8/31 04:59). 4주 시즌제, 리셋 시 재생 해역(해곡·급류)만 초기화되고 금기의 해역은 유지. 2파티 동시 편성.',
    buff: '피해·처치로 연소 수치를 채우면 타오르는 조수 진입(30초) · 공격 명중한 적은 5초간 받는 최종 피해 +60% · 조화 소실 적에게 스킬 명중 시 조화도 파괴 피해 후 상태 종료\n「저편을 비추는 맑은 거울」: 암흑 효과 부여 후 자신 최종 피해 +60%(15초)\n「꿈을 건너는 은빛 베틀」: 적이 받는 용융 최종 피해 +30%, 용융 폭발 피해 +100% · 이상 효과 부여 시 공격력 +20%(5초)\n「영혼의 무게를 가늠하는 저울」: 조화도·이탈 부여 시 자신 최종 피해 +40%(30초) · 조화도 파괴 시 파티 전체 속성 피해 +30% 및 기류 피해 +30%(30초)',
    stages: [
      { name: '12단계 · 끝 없는 심연', mobs: '적 받는 최종 피해 +30% · 모든 증표 무제한 휴대 · 전반 협주 에너지 100%, 후반 공명 에너지 100%로 시작' },
      { name: '전반', mobs: '쓸쓸한 아가씨·블레이드 댄서·구름 바다 요정·불굴의 호위' },
      { name: '후반', mobs: '갈기늑대·천둥·보라색 왜가리·구름 바다 요정·불굴의 호위' },
    ],
  },
  {
    id: 'matrix',
    icon: '🧩',
    name: '종말 매트릭스 · 위험한 경지의 강습',
    period: 34,
    start: '2026-07-17', // 제2 도전 주기 1단계: 2026-07-17 ~ 3.6 점검 전
    rules: '제2 도전 주기 1단계 「위험한 경지의 강습」(3.5~3.8). 단계는 버전 업데이트마다 갱신되며 현재 단계는 3.6 점검 전까지. 안정 프로토콜 최대 3파티 + 특이점 확장 무제한. 출전당 피로도 1, 위기 특수 요원 치사는 추가 피로도 1 보유. 강화 캐릭터: 치사·절지·음림·금희·장리·기염·상리요·로코코·브렌트·칸타렐라·카멜리아·페비·카를로타. 무기·에코는 캐릭터 귀속.',
    buff: '공용: 적 받는 최종 피해 +20%, 적이 받는 공명 스킬 최종 피해 +20%\n이상 효과: 이상 부여 시 적 받는 최종 피해 +25%(30초), 암흑 부여 시 자신 최종 피해 +30%(15초)\n에코: 에코 어빌리티 최종 피해 +30%, 용융 최종 피해 +20%, 강공격 최종 피해 +20%\n조화도 파괴: 조화 파동 최종 피해 +150%, 조화도·이탈 부여 시 최종 피해 +25%(30초)\n특이점 점수 배율: 1라운드 ×1.00 · 2라운드 ×1.15 · 3라운드 이후 ×1.25',
    stages: [
      { name: '안정 프로토콜', mobs: '매트릭스 클러스터·애곡하는 아익스·플뢰르 드 리스·리액터 허스크' },
      { name: '특이점 확장', mobs: '라운드 진행 시 적 강화 · 매트릭스 미믹 추가 점수' },
    ],
  },
];
const LEGACY_CONTENT_DEFAULTS_V5 = [
  {
    id: 'tower',
    icon: '🗼',
    name: '역경의 탑 (심경 구역)',
    period: 28,
    start: '2026-09-14', // 40시즌: 2026-09-14 ~ 10-12 (중간 보상 초기화 09-28)
    rules: '40시즌 (9/14 ~ 10/12). 스테이지·심경 간섭은 28일마다 전면 교체, 도전·보상은 14일마다 초기화(중간 리셋 9/28). 심경 구역 피로도 40, 잔향·울림의 탑 층당 1/2/3/4, 심연의 탑 층당 5.',
    buff: '잔향의 탑: 적 기류 저항 -10% · 피해를 입힐 때 적 방어력 25% 무시 · 이상 효과 보유 적이 받는 피해 +20%\n심연의 탑(1~2층): 적 전도·용융 저항 -10%, 인멸·응결 저항 +10% · 공격력 +30% · 변주 스킬 발동 시 전체 속성 피해 +30%(10초)\n심연의 탑(3~4층): 전투 시작 60초 후 공격 명중 시 적 받는 최종 피해 +5%, 이후 5초마다 +5%(최대 +60%) · 적 전체 속성 저항 +15%(전도·용융 피해 제외) · 적 받는 최종 피해 +20%, 전도 최종 피해 +50% · 실드 획득 시 자신 용융 피해 +12%(3초, 최대 10스택·지속시간 갱신)\n울림의 탑: 적 인멸 저항 -10% · 변주 시 공격력 +20%(15초) · 공명 스킬 발동 시 공명 해방 피해 +30%(5초)',
    stages: [
      { name: '잔향의 탑', mobs: '1층 드레이크·전도·경칩의 사냥꾼, 2층 갈기늑대·천둥·보라색 왜가리, 3층 거암 투사·블레이드 댄서·마접의 악사, 4층 방랑 기사·조립식 로봇' },
      { name: '심연의 탑', mobs: '1층 음험한 백로, 2층 경전차 로봇·갈기늑대·눈꽃·스카·악몽의 유령, 3층 카피타네우스·순회나비·보이드 모스·흑월의 야수·돌아갈 곳이 없는 오류, 4층 하이와티아·애곡하는 아익스' },
      { name: '울림의 탑', mobs: '1층 드레이크·응결, 2층 갈기늑대·눈꽃·유약 암괴, 3층 파트리시우스 귀족·글라디우스 귀족·메르카토르 귀족, 4층 반디의 군세' },
    ],
  },
  {
    id: 'sea',
    icon: '🌊',
    name: '해역 (죽음의 노래와 바닷속 폐허)',
    period: 28,
    start: '2026-08-31', // 21시즌: 2026-08-31 05:00 ~ 09-28 04:59 (KR 리셋 기준; API 날짜 표기는 08-30 ~ 09-27)
    rules: '21시즌 (8/31 05:00 ~ 9/28 04:59). 4주 시즌제, 리셋 시 재생 해역(해곡·급류)만 초기화되고 금기의 해역은 유지. 2파티 동시 편성.',
    buff: '피해·처치로 연소 수치를 채우면 타오르는 조수 진입(30초) · 공격 명중한 적은 5초간 받는 최종 피해 +60% · 조화 소실 적에게 스킬 명중 시 조화도 파괴 피해 후 상태 종료\n「허상을 비추는 등불」: 실드 획득 시 자신 용융 피해 +3%, 강공격 최종 피해 +2.5%(3초, 최대 15스택·지속시간 갱신)\n「심연을 바라보는 눈동자」: 적 받는 서리 효과 최종 피해 +50% · 서리 효과 부여 시 적 받는 응결 최종 피해 +50%(5초)\n「영혼의 무게를 가늠하는 저울」: 조화 밀집·이탈 부여 후 자신 최종 피해 +40%(30초) · 조화도 파괴 시 파티 전체 속성 피해 +30% 및 기류 피해 +30%(30초)',
    stages: [
      { name: '12단계 · 끝 없는 심연', mobs: '적 받는 최종 피해 +30% · 모든 증표 무제한 휴대 · 전반 협주 에너지 100%, 후반 공명 에너지 100%로 시작' },
      { name: '전반', mobs: '삐리릭·불굴의 호위·경칩의 사냥꾼·보라색 왜가리' },
      { name: '후반', mobs: '바위거미 S4형·조각상을 재구성하는 돌멩이·경칩의 사냥꾼·보라색 왜가리' },
    ],
  },
  {
    id: 'matrix',
    icon: '🧩',
    name: '종말 매트릭스 · 위험한 경지의 강습',
    period: 41, // 09-30 갱신 예상; 최종 점검 공지에 따라 조정 필요
    start: '2026-08-20', // 제2 도전 주기 2단계: 3.6 업데이트 후 ~ 3.7 점검 전
    rules: '제2 도전 주기 2단계 「위험한 경지의 강습」(3.5~3.8). 현재 단계는 3.6 업데이트 후 ~ 3.7 점검 전까지이며, 다음 단계는 버전 업데이트 시 갱신. 다음 갱신일 9/30은 3.6 일정 기준 예상이며 최종 점검 공지를 우선합니다. 안정 프로토콜 최대 3파티 + 특이점 확장 무제한. 출전당 피로도 1, 위기 특수 요원 데니아는 추가 피로도 1 보유. 강화 캐릭터: 절지·음림·금희·장리·기염·상리요·로코코·브렌트·칸타렐라·카멜리아·페비·카를로타. 무기·에코는 캐릭터 귀속.',
    buff: '공용: 적 받는 최종 피해 +20%, 적 받는 강공격 최종 피해 +20%\n이상 효과: 이상 부여 시 적 받는 최종 피해 +25%(30초) · 적 받는 서리 효과 최종 피해 +80%\n에코: 에코 어빌리티 최종 피해 +30%, 인멸 최종 피해 +20%, 공명 스킬 최종 피해 +20%\n조화도 파괴: 조화도·이탈 부여 시 파티 전체 최종 피해 +25%(30초) · 조화 밀집·이탈 부여 시 자신 최종 피해 +30%(15초)\n특이점 확장은 라운드가 진행될수록 적이 강화되며, 매트릭스 미믹으로 추가 점수를 획득',
    stages: [
      { name: '안정 프로토콜', mobs: '애곡하는 아익스 / 만와뢰 · 잔해 / 이성(異性) 무장 / 천둥의 비늘' },
      { name: '특이점 확장', mobs: '라운드 진행 시 적 강화 · 매트릭스 미믹 추가 점수' },
    ],
  },
];
const LEGACY_CONTENT_DEFAULTS_V6 = [
  {
    id: 'tower', icon: '🗼', name: '역경의 탑 (심경 구역)',
    period: 28, start: '2026-10-12',
    dataStart: '2026-10-12', dataEnd: '2026-11-09', verifiedAt: '2026-10-23',
    sourceUrl: 'https://aki-gm-resources-back.aki-game.net/notice/image/FPYtMsiebdOVEMDU.jpg',
    dataStatus: 'unverified',
    rules: '공식 3.7 이벤트 노트 일정: 10/12~11/9, 다음 11/9~12/7. 날짜만 공개되어 실제 리셋 시각은 게임 내 안내를 확인해 주세요. 현재 주기의 버프와 등장 몹은 공식 자료 미확인입니다.',
    buff: '', stages: [],
  },
  {
    id: 'sea', icon: '🌊', name: '해역 (죽음의 노래와 바닷속 폐허)',
    period: 28, start: '2026-09-28',
    dataStart: '2026-09-28', dataEnd: '2026-10-26', verifiedAt: '2026-10-23',
    sourceUrl: 'https://aki-gm-resources-back.aki-game.net/notice/image/FPYtMsiebdOVEMDU.jpg',
    dataStatus: 'unverified',
    rules: '공식 3.7 이벤트 노트 일정: 9/28~10/26, 다음 10/26~11/23. 날짜만 공개되어 실제 리셋 시각은 게임 내 안내를 확인해 주세요. 현재 주기의 버프와 등장 몹은 공식 자료 미확인입니다.',
    buff: '', stages: [],
  },
  {
    id: 'matrix', icon: '🧩', name: '종말 매트릭스 · 위험한 경지의 강습',
    period: 36, start: '2026-10-07',
    dataStart: '2026-10-07', dataEnd: '2026-11-12', verifiedAt: '2026-10-23',
    sourceUrl: 'https://aki-gm-resources-back.aki-game.net/notice/image/FPYtMsiebdOVEMDU.jpg',
    dataStatus: 'unverified',
    rules: '공식 3.7 이벤트 노트 일정: 10/7~11/12. 실제 종료 시각과 다음 단계 일정은 미확인입니다. 제2 도전 주기 「위험한 경지의 강습」은 3.5~3.8에 걸쳐 진행됩니다. 안정 프로토콜 최대 3파티, 특이점 확장 파티 수 제한 없음, 출전당 피로도 1. 서로 다른 공명자 간 동일 무기·에코 동시 사용 불가. 현재 버프·강화 공명자·등장 몹은 공식 자료 미확인입니다.',
    buff: '', stages: [],
  },
];
// Published content defaults used by schema 7–9. Keep this snapshot for safe upgrades.
const LEGACY_CONTENT_DEFAULTS_V9 = [
  {
    "id": "tower",
    "icon": "🗼",
    "name": "역경의 탑 (심경 구역)",
    "period": 28,
    "start": "2026-10-12",
    "dataStart": "2026-10-12",
    "dataEnd": "2026-11-09",
    "verifiedAt": "2026-10-23",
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
        "label": "Encore · 탑 41시즌",
        "url": "https://api.encore.moe/ko/toa/41",
        "kind": "community",
        "scope": "한국어 버프·12개 층 등장 몹"
      },
      {
        "label": "아라오지 · 10/12 플레이 기록",
        "url": "https://www.araoji-game.com/entry/wuthering-waves183",
        "kind": "community",
        "scope": "41시즌 버프·보스 실플레이 대조"
      },
      {
        "label": "TOPUPLive · 10/20 공략",
        "url": "https://www.topuplive.com/news/wuthering-waves-3-7-tower-of-adversity-guide.html",
        "kind": "community",
        "scope": "버프 수치·12개 층 몹 대조"
      },
      {
        "label": "인벤 스누피냥 · 41시즌",
        "url": "https://m.inven.co.kr/board/party/6196/3178?vtype=mobile",
        "kind": "community",
        "scope": "국내 플레이 기록의 주요 보스 대조"
      }
    ],
    "rules": "41시즌. 공식 일정 10/12~11/9, 다음 11/9~12/7. 실제 리셋 시각은 게임 내 안내를 확인해 주세요. 아래 버프·몹은 Encore와 별도 실플레이·공략 자료를 대조한 비공식 정보입니다.",
    "buff": "잔향: 적 인멸 저항 -10%. 에코 발동마다 파티 전체 속성 피해 +6%(최대 4스택), 4스택에서 크리티컬 피해 +36%. 동일 캐릭터의 동일 에코로 중복 발동 불가.\n심연 1~2층: 적 전도·용융 저항 -10%, 회절·응결 저항 +10%. 전도·용융 피해 보너스 +30%. 이상 효과 부여 시 크리티컬 피해 +25%(20초).\n심연 3~4층: 전투 시작 60초 뒤 공격 명중 시 적 받는 최종 피해 +5%, 5초마다 +5%(최대 60%). 적 전체 속성 저항 +15%(전도·회절 피해 제외). 변주 발동 시 파티 최종 피해 +15%(20초), 전자 효과 부여 시 자신 최종 피해 +55%(20초), 합일 대응 시 자신 전도 최종 피해 +50%(20초).\n울림: 적 응결 저항 -10%. 변주 발동 후 자신 공격력 매초 +5%(최대 4스택), 4스택에서 공명 스킬 피해 보너스 +40%. 퇴장 시 효과 해제.",
    "stages": [
      {
        "name": "잔향 1층",
        "mobs": "그린멜팅카멜레온(유체) · 그린멜팅카멜레온"
      },
      {
        "name": "잔향 2층",
        "mobs": "갈기늑대 · 불꽃 / 유령 인형 · 헤드 / 유령 인형 · 레프 / 유령 인형 · 라잇"
      },
      {
        "name": "잔향 3층",
        "mobs": "칵찰찰 · 거암 투사 · 오열하는 전사 · 화살곰"
      },
      {
        "name": "잔향 4층",
        "mobs": "유령 인형 · 탄식의 고룡"
      },
      {
        "name": "심연 1층",
        "mobs": "반디의 군세"
      },
      {
        "name": "심연 2층",
        "mobs": "불굴의 호위 · 추방자 장인 · 돌아갈 곳이 없는 오류"
      },
      {
        "name": "심연 3층",
        "mobs": "심연의 위병 · 심판하는 전사 · 잔성 · 밀리너 / 흑야 기사 · 음험한 백로"
      },
      {
        "name": "심연 4층",
        "mobs": "이성(異性) 무장 · 크라운리스"
      },
      {
        "name": "울림 1층",
        "mobs": "드레이크 · 기류"
      },
      {
        "name": "울림 2층",
        "mobs": "초록색 왜가리"
      },
      {
        "name": "울림 3층",
        "mobs": "소용돌이 곰"
      },
      {
        "name": "울림 4층",
        "mobs": "플뢰르 드 리스"
      }
    ]
  },
  {
    "id": "sea",
    "icon": "🌊",
    "name": "해역 (죽음의 노래와 바닷속 폐허)",
    "period": 28,
    "start": "2026-09-28",
    "dataStart": "2026-09-28",
    "dataEnd": "2026-10-26",
    "verifiedAt": "2026-10-23",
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
        "label": "Encore · 해역 22시즌",
        "url": "https://api-v2.encore.moe/api/ko/whiwa/22",
        "kind": "community",
        "scope": "시즌·단계별 몹·진입 효과"
      },
      {
        "label": "Encore · 허상을 비추는 등불",
        "url": "https://api-v2.encore.moe/api/ko/item/71500103",
        "kind": "community",
        "scope": "금색 증표 수치"
      },
      {
        "label": "Encore · 껍데기만 남은 이상",
        "url": "https://api-v2.encore.moe/api/ko/item/71500104",
        "kind": "community",
        "scope": "금색 증표 수치"
      },
      {
        "label": "Encore · 영혼의 무게를 가늠하는 저울",
        "url": "https://api-v2.encore.moe/api/ko/item/71500105",
        "kind": "community",
        "scope": "금색 증표 수치"
      },
      {
        "label": "아라오지 · 9/28 인게임 기록",
        "url": "https://www.araoji-game.com/entry/wuthering-waves179",
        "kind": "community",
        "scope": "금색 증표 3종·9~11단계 저항 속성·12단계 몹·진입 에너지 대조"
      },
      {
        "label": "일본 커뮤니티 위키 · 해역",
        "url": "https://wikiwiki.jp/w-w/%E6%AD%BB%E3%81%AE%E6%AD%8C%E3%81%8C%E7%BA%8F%E3%81%86%E6%B5%B7%E3%81%AE%E5%BB%83%E5%A2%9F",
        "kind": "community",
        "scope": "공통 조수 효과·9~11단계 추가 저항·12단계 추가 피해·증표 제한 예외"
      }
    ],
    "rules": "22시즌. 공식 일정 9/28~10/26, 다음 10/26~11/23. 실제 리셋 시각은 게임 내 안내를 확인해 주세요. 비공식 교차 확인 범위는 공통 효과·금색 증표 3종·9~11단계 추가 저항과 12단계 끝 없는 심연의 전후반입니다. 다른 단계의 전체 몹 목록은 이 요약에 포함하지 않습니다.",
    "buff": "공통: 피해·처치로 연소 수치 충전. 가득 차면 타오르는 조수(30초)에 진입하며, 공격에 맞은 적의 받는 최종 피해 +60%(5초). 조화 소실 상태의 적에게 스킬 명중 시 조화도 파괴 피해 후 해당 상태 종료.\n금색 증표 3종(기본 사용 제한 각 2회):\n「허상을 비추는 등불」: 실드 획득 시 자신 용융 피해 보너스 +3%, 강공격 최종 피해 +2.5%(3초, 최대 15스택, 재획득 시 시간 갱신).\n「껍데기만 남은 이상」: 적 받는 전도 최종 피해 +30%. 변주 발동 시 자신 전도 최종 피해 +30%(15초).\n「영혼의 무게를 가늠하는 저울」: 조화 밀집·이탈 부여 후 자신 최종 피해 +40%(30초). 아군 조화도 파괴 시 파티 전체 속성 피해 보너스 +30%, 기류 추가 +30%(30초).\n9~11단계: 적 추가 속성 저항 +20%(9 용융 / 10 응결 / 11 인멸). 진입 시 전반 협주 에너지 100%, 후반 공명 에너지 100%.\n12단계 끝 없는 심연: 적 받는 최종 피해 +30%, 모든 증표 휴대 무제한. 진입 시 전반 협주 에너지 100%, 후반 공명 에너지 100%.",
    "stages": [
      {
        "name": "12단계 · 전반",
        "mobs": "쓸쓸한 아가씨 · 심연의 위병 · 구름 바다 요정 · 불굴의 호위"
      },
      {
        "name": "12단계 · 후반",
        "mobs": "미스터 매직 · 가시장미버섯 · 구름 바다 요정 · 불굴의 호위"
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
    "verifiedAt": "2026-10-23",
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
    "rules": "제2 도전 주기 3단계(Encore ID 8). 공식 일정 10/7~11/12, 실제 종료 시각과 다음 단계 일정 미확인. 안정 프로토콜 최대 3파티, 특이점 확장 파티 수 제한 없음, 출전당 피로도 1. 서로 다른 공명자 간 동일 무기·에코 동시 사용 불가. 회로·보스는 비공식 교차 확인 자료입니다. 린네는 이번 단계 2회 출전 가능하며, 다른 공명자의 개별 강화 수치는 이 요약에 포함하지 않습니다.",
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
const LEGACY_CONTENT_DEFAULTS_V10 = [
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
      { "name": "잔향 4층", "mobs": "잔성 · 밀리너 / 음험한 백로" },
      { "name": "심연 1층", "mobs": "크라운리스" },
      { "name": "심연 2층", "mobs": "그린멜팅카멜레온 · 아이언후프 · 지옥불 기사" },
      { "name": "심연 3층", "mobs": "추방자 장인 · 아즈즈 · 카피타네우스 · 백야 기사 · 시길룸" },
      { "name": "심연 4층", "mobs": "돌아갈 곳이 없는 오류 · 애곡하는 아익스" },
      { "name": "울림 4층", "mobs": "탄식의 고룡" }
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
      { "name": "12단계 · 전반", "mobs": "미스터 매직 / 갈기늑대 · 눈꽃 / 페이 이그니스 / 심연의 위병" },
      { "name": "12단계 · 후반", "mobs": "상강의 사냥꾼 · 글라디우스 귀족 · 페이 이그니스 · 심연의 위병" }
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
      { "name": "안정 · 등장 순서", "mobs": "지옥불 기사 → 봉정계유 → 크라운리스 → 하늘의 기관 인형 · 겁살" },
      { "name": "특이점 · 반복 순서", "mobs": "지옥불 기사 → 봉정계유 → 크라운리스 → 하늘의 기관 인형 · 겁살 → 매트릭스 미믹" },
      { "name": "보스 속성 저항", "mobs": "지옥불 기사: 용융 / 봉정계유: 응결 / 크라운리스: 인멸 / 하늘의 기관 인형 · 겁살: 기류" }
    ]
  }
];
const DEFAULT_CHAR_PITY_GROUP = 'char-event';
const DEFAULT_WEAPON_PITY_GROUP = 'weapon-event';
const SAFE_ID_RE = /^[A-Za-z0-9_-]{1,80}$/;
const UNSAFE_ID_KEYS = new Set(Object.getOwnPropertyNames(Object.prototype));
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const SCHEDULE_GOALS = new Set(['명함', '1돌', '2돌', '3돌', '4돌', '5돌', '6돌', '명함+전무', '전무만']);
const LUNITE_PACK_BASES = new Set(LUNITE_PACKS.map(pack => pack.base));
const LUNITE_PLATFORM_IDS = new Set(Object.keys(LUNITE_PLATFORMS));
const PARTY_ROLE_GROUPS = Object.freeze([
  { id: 'dealer', label: '딜러', icon: '⚔' },
  { id: 'subdealer', label: '서브딜러', icon: '✦' },
  { id: 'healer', label: '힐러', icon: '✚' },
]);
const PARTY_ROLE_LABELS = new Set(PARTY_ROLE_GROUPS.map(group => group.label));

const defaultPity = () => ({
  selectedCharGroup: DEFAULT_CHAR_PITY_GROUP,
  selectedWeaponGroup: DEFAULT_WEAPON_PITY_GROUP,
  charGroups: { [DEFAULT_CHAR_PITY_GROUP]: { count: 0, guaranteed: false, effectOwner: null } },
  weaponGroups: { [DEFAULT_WEAPON_PITY_GROUP]: { count: 0, effectOwner: null } },
});

const defaultState = () => ({
  schemaVersion: STATE_SCHEMA_VERSION,
  owned: Object.create(null), // charId -> true
  characterProgress: Object.create(null), // charId -> four milestones, sequence and signatureWeapon
  customChars: [],      // {id, name, rarity, element, group}
  schedules: [],        // {id, charId, name, start, end, saved, goal, memo}
  parties: [{ id: uid(), name: '파티 1', members: [null, null, null], tag: '' }],
  records: [],          // {id, season, type, charId, weaponName, copy, pulls, lost}
  contents: JSON.parse(JSON.stringify(CONTENT_DEFAULTS)), // 탑/해역/매트릭스 로테이션
  matOverrides: Object.create(null), // charId -> {forge, drop, weekly}
  pity: defaultPity(),
  calc: {
    astrite: 0, lunite: 0, charTickets: 0, weaponTickets: 0,
    purchasePlatform: 'kuro', purchasePack: 6480, purchaseFirst: false, purchases: [],
    legacyLuniteReview: false,
  },
});

let state = loadState();

function uid() {
  return 'id' + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
}

function isPlainObject(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function hasOwn(obj, key) {
  return Object.prototype.hasOwnProperty.call(obj, key);
}

function cleanString(value, max = 200) {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

function cleanId(value) {
  return typeof value === 'string' && SAFE_ID_RE.test(value) && !UNSAFE_ID_KEYS.has(value) ? value : '';
}

function cleanInt(value, min, max, fallback = min) {
  const n = Number(value);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, Math.trunc(n))) : fallback;
}

function lunitePack(base) {
  return LUNITE_PACKS.find(pack => pack.base === Number(base)) || null;
}

function lunitePurchasePrice(purchase) {
  const pack = lunitePack(purchase?.base);
  const platform = LUNITE_PLATFORMS[purchase?.platform] || LUNITE_PLATFORMS.kuro;
  return pack ? pack[platform.priceKey] : 0;
}

function lunitePurchaseAmount(purchase) {
  const pack = lunitePack(purchase?.base);
  return pack ? pack.base + (purchase?.first === true ? pack.base : pack.bonus) : 0;
}

function purchasePlanTotals(calc = state.calc) {
  return (Array.isArray(calc?.purchases) ? calc.purchases : []).reduce((totals, purchase) => ({
    won: totals.won + lunitePurchasePrice(purchase),
    lunite: totals.lunite + lunitePurchaseAmount(purchase),
  }), { won: 0, lunite: 0 });
}

function normalizePurchases(value, { strict = false } = {}) {
  const firstUsed = new Set();
  return (Array.isArray(value) ? value : []).slice(0, 100).flatMap(item => {
    if (!isPlainObject(item)) {
      if (strict) throw new Error('충전 계획 항목이 올바르지 않습니다.');
      return [];
    }
    const base = cleanInt(item.base, 0, 100000, 0);
    const platform = LUNITE_PLATFORM_IDS.has(item.platform) ? item.platform : 'kuro';
    if (!LUNITE_PACK_BASES.has(base) || (strict && !LUNITE_PLATFORM_IDS.has(item.platform))) {
      if (strict) throw new Error('충전 계획의 팩 또는 플랫폼이 올바르지 않습니다.');
      return [];
    }
    let first = item.first === true;
    if (first && firstUsed.has(base)) {
      if (strict) throw new Error('같은 팩의 첫 충전 보너스는 한 번만 적용할 수 있습니다.');
      first = false;
    }
    if (first) firstUsed.add(base);
    return [{ base, platform, first }];
  });
}

function addSelectedLunitePurchase(calc = state.calc) {
  if (!Array.isArray(calc.purchases)) calc.purchases = [];
  if (calc.purchases.length >= 100) return { ok: false, reason: 'limit' };
  const base = LUNITE_PACK_BASES.has(Number(calc.purchasePack)) ? Number(calc.purchasePack) : 6480;
  const platform = LUNITE_PLATFORM_IDS.has(calc.purchasePlatform) ? calc.purchasePlatform : 'kuro';
  const firstUsed = calc.purchases.some(purchase => purchase.first && purchase.base === base);
  if (calc.purchaseFirst === true && firstUsed) {
    calc.purchaseFirst = false;
    return { ok: false, reason: 'first-used' };
  }
  const purchase = { base, platform, first: calc.purchaseFirst === true };
  calc.purchases.push(purchase);
  calc.purchaseFirst = false;
  return { ok: true, purchase };
}

function validDate(value) {
  if (typeof value !== 'string' || !DATE_RE.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function contentEntryChanged(item, legacy) {
  return item.dataStatus === 'custom' || !legacy ||
    ['name', 'period', 'start', 'rules', 'buff', 'stages', 'dataStart', 'dataEnd', 'verifiedAt', 'sourceUrl', 'dataStatus', 'sources']
      .some(field => hasOwn(item, field) && JSON.stringify(item[field]) !== JSON.stringify(legacy[field]));
}

function contentFieldValue(item, def, legacy, field, sourceSchemaVersion) {
  if (sourceSchemaVersion >= CONTENT_DEFAULTS_REFRESH_VERSION || item.dataStatus === 'custom') return item[field];
  // Preserve an edited published entry as one period, rather than mixing old buffs with new enemies.
  if (sourceSchemaVersion >= 7 && contentEntryChanged(item, legacy)) return item[field];
  const missing = !hasOwn(item, field);
  const matchesLegacy = legacy && hasOwn(legacy, field) && (
    field === 'stages'
      ? JSON.stringify(item[field]) === JSON.stringify(legacy[field])
      : item[field] === legacy[field]
  );
  return missing || matchesLegacy ? def[field] : item[field];
}

function contentSourceUrl(value) {
  return typeof value === 'string' && value.length <= 2000 &&
    /^https:\/\/[a-z0-9.-]+(?::\d+)?(?:[/?#][^\s<>"']*)?$/i.test(value) ? value : '';
}

function normalizeContentSources(value, { strict = false } = {}) {
  if (value === undefined) return [];
  if (!Array.isArray(value) || value.length > 12) {
    if (strict) throw new Error('컨텐츠 출처 목록은 최대 12개의 배열이어야 합니다.');
    return [];
  }
  return value.flatMap(source => {
    if (!isPlainObject(source) || !contentSourceUrl(source.url) ||
        !['official', 'community'].includes(source.kind) ||
        !cleanString(source.label, 120) || !cleanString(source.scope, 240)) {
      if (strict) throw new Error('컨텐츠 출처의 이름·HTTPS 주소·종류·확인 범위가 필요합니다.');
      return [];
    }
    return [{ label: cleanString(source.label, 120), url: source.url,
      kind: source.kind, scope: cleanString(source.scope, 240) }];
  });
}

function managedContentStatus(content, def = CONTENT_DEFAULTS.find(item => item.id === content.id)) {
  if (!def || !['official', 'corroborated'].includes(def.dataStatus) || content.dataStatus !== def.dataStatus) return '';
  const fields = ['period', 'start', 'rules', 'buff', 'stages', 'dataStart', 'dataEnd', 'verifiedAt'];
  if (!fields.every(field => JSON.stringify(content[field]) === JSON.stringify(def[field])) ||
      (content.sourceUrl || '') !== (def.sourceUrl || '') ||
      JSON.stringify(normalizeContentSources(content.sources)) !== JSON.stringify(normalizeContentSources(def.sources))) return '';
  if (!validDate(content.dataStart) || !validDate(content.dataEnd) || content.dataEnd <= content.dataStart ||
      !validDate(content.verifiedAt)) return '';
  const sources = normalizeContentSources(content.sources);
  if (!contentSourceUrl(content.sourceUrl) && !sources.length) return '';
  if (def.dataStatus === 'corroborated' && !sources.some(source => source.kind === 'community')) return '';
  return def.dataStatus;
}

function contentDateEnd(start, period) {
  if (!validDate(start) || !Number.isInteger(Number(period)) || Number(period) < 1 || Number(period) > 999) return '';
  return new Date(Date.parse(`${start}T00:00:00Z`) + Number(period) * 86400000).toISOString().slice(0, 10);
}

function contentMetadata(item, content, def, sourceSchemaVersion, legacy) {
  const fields = ['period', 'start', 'rules', 'buff', 'stages'];
  const matchesDefault = fields.every(field => JSON.stringify(content[field]) === JSON.stringify(def[field]));
  const oldSchema = sourceSchemaVersion < CONTENT_DEFAULTS_REFRESH_VERSION;
  const changedMetadata = sourceSchemaVersion >= 6 && oldSchema &&
    ['dataStart', 'dataEnd', 'verifiedAt', 'sourceUrl', 'dataStatus', 'sources'].some(field =>
      hasOwn(item, field) && JSON.stringify(item[field]) !== JSON.stringify(legacy?.[field] ?? (field === 'sources' ? [] : undefined)));
  const customized = item.dataStatus === 'custom' || oldSchema && (!matchesDefault || changedMetadata ||
    sourceSchemaVersion >= 7 && contentEntryChanged(item, legacy));
  const source = oldSchema && !customized ? def : item;
  // Keep a legacy user's text attached to the dates it was originally written for.
  const fallbackStart = customized && validDate(item.start) ? item.start : content.start;
  const fallbackPeriod = customized && contentDateEnd(fallbackStart, item.period) ? Number(item.period) : content.period;
  const dataStart = validDate(source.dataStart) ? source.dataStart : fallbackStart;
  const dataEnd = validDate(source.dataEnd) && source.dataEnd > dataStart
    ? source.dataEnd : contentDateEnd(dataStart, fallbackPeriod);
  const sourceUrl = contentSourceUrl(source.sourceUrl);
  const sources = normalizeContentSources(source.sources);
  const verifiedAt = validDate(source.verifiedAt) ? source.verifiedAt : '';
  // Legacy overrides have no proof of an official source. Keep their text, and mark it as user data.
  // A backup cannot certify arbitrary text simply by supplying an HTTPS URL.
  const certified = !customized && managedContentStatus({ ...content, dataStart: source.dataStart,
    dataEnd: source.dataEnd, verifiedAt: source.verifiedAt, sourceUrl: source.sourceUrl,
    sources: source.sources, dataStatus: source.dataStatus }, def);
  const untrustedClaim = ['official', 'corroborated'].includes(source.dataStatus) && !certified;
  return { dataStart, dataEnd, verifiedAt: customized ? '' : verifiedAt,
    sourceUrl: customized ? '' : sourceUrl,
    dataStatus: customized || untrustedClaim ? 'custom' : certified || 'unverified',
    sources: customized ? [] : sources };
}

function pityGroupIds(kind) {
  const field = kind === 'char' ? 'charPityGroup' : 'weaponPityGroup';
  const base = kind === 'char' ? DEFAULT_CHAR_PITY_GROUP : DEFAULT_WEAPON_PITY_GROUP;
  return [base, ...BANNERS.map(b => cleanId(b[field])).filter(Boolean)]
    .filter((id, i, list) => list.indexOf(id) === i);
}

function normalizePity(raw) {
  const result = defaultPity();
  if (!isPlainObject(raw)) return result;

  // v1의 단일 천장 값을 일반 이벤트 그룹으로 마이그레이션합니다.
  if (hasOwn(raw, 'charCount') || hasOwn(raw, 'charGuaranteed')) {
    result.charGroups[DEFAULT_CHAR_PITY_GROUP] = {
      count: cleanInt(raw.charCount, 0, GACHA.HARD - 1, 0),
      guaranteed: raw.charGuaranteed === true,
      effectOwner: null,
    };
  }
  if (hasOwn(raw, 'weaponCount')) {
    result.weaponGroups[DEFAULT_WEAPON_PITY_GROUP] = {
      count: cleanInt(raw.weaponCount, 0, GACHA.WEAPON_MAX - 1, 0),
      effectOwner: null,
    };
  }

  const charIds = pityGroupIds('char');
  const weaponIds = pityGroupIds('weapon');
  if (isPlainObject(raw.charGroups)) {
    charIds.forEach(id => {
      const group = raw.charGroups[id];
      if (!isPlainObject(group)) return;
      result.charGroups[id] = {
        count: cleanInt(group.count, 0, GACHA.HARD - 1, 0),
        guaranteed: group.guaranteed === true,
        effectOwner: cleanId(group.effectOwner) || null,
      };
    });
  }
  if (isPlainObject(raw.weaponGroups)) {
    weaponIds.forEach(id => {
      const group = raw.weaponGroups[id];
      if (!isPlainObject(group)) return;
      result.weaponGroups[id] = {
        count: cleanInt(group.count, 0, GACHA.WEAPON_MAX - 1, 0),
        effectOwner: cleanId(group.effectOwner) || null,
      };
    });
  }
  result.selectedCharGroup = charIds.includes(raw.selectedCharGroup)
    ? raw.selectedCharGroup : DEFAULT_CHAR_PITY_GROUP;
  result.selectedWeaponGroup = weaponIds.includes(raw.selectedWeaponGroup)
    ? raw.selectedWeaponGroup : DEFAULT_WEAPON_PITY_GROUP;
  return result;
}

function assertImportShape(data) {
  if (!isPlainObject(data) || !Array.isArray(data.parties)) throw new Error('백업 최상위 구조가 올바르지 않습니다.');
  ['customChars', 'schedules', 'parties', 'records', 'contents'].forEach(key => {
    if (hasOwn(data, key) && !Array.isArray(data[key])) throw new Error(`${key} 항목은 배열이어야 합니다.`);
    if (Array.isArray(data[key]) && data[key].some(item => !isPlainObject(item))) {
      throw new Error(`${key} 배열에 잘못된 항목이 있습니다.`);
    }
  });
  ['owned', 'characterProgress', 'matOverrides', 'pity', 'calc'].forEach(key => {
    if (hasOwn(data, key) && !isPlainObject(data[key])) throw new Error(`${key} 항목이 올바르지 않습니다.`);
  });
  if (hasOwn(data.calc || {}, 'purchases') &&
      (!Array.isArray(data.calc.purchases) || data.calc.purchases.some(item => !isPlainObject(item)))) {
    throw new Error('충전 계획은 배열이어야 합니다.');
  }
  if ((data.customChars?.length || 0) > 300 || (data.schedules?.length || 0) > 500 ||
      data.parties.length > 100 || (data.records?.length || 0) > 5000 || (data.calc?.purchases?.length || 0) > 100) {
    throw new Error('백업 데이터가 허용 범위를 초과했습니다.');
  }
  (data.contents || []).forEach(item => {
    const def = CONTENT_DEFAULTS.find(c => c.id === item.id);
    if (!def) throw new Error('알 수 없는 컨텐츠 ID가 있습니다.');
    if (hasOwn(item, 'icon') && item.icon !== def.icon) throw new Error('컨텐츠 아이콘은 변경할 수 없습니다.');
    if (hasOwn(item, 'stages') && (!Array.isArray(item.stages) || item.stages.some(s => !isPlainObject(s)))) {
      throw new Error('컨텐츠 단계 정보가 올바르지 않습니다.');
    }
    for (const field of ['start', 'dataStart', 'dataEnd', 'verifiedAt']) {
      if (hasOwn(item, field) && !(field === 'verifiedAt' && item[field] === '') && !validDate(item[field])) {
        throw new Error('컨텐츠 날짜가 올바르지 않습니다.');
      }
    }
    if (hasOwn(item, 'period') && (!Number.isInteger(Number(item.period)) || Number(item.period) < 1 || Number(item.period) > 999)) {
      throw new Error('컨텐츠 주기는 1~999일의 정수여야 합니다.');
    }
    if (item.dataStart && item.dataEnd && item.dataEnd <= item.dataStart) throw new Error('컨텐츠 자료 종료일은 시작일 이후여야 합니다.');
    if (hasOwn(item, 'dataStatus') && !['official', 'corroborated', 'unverified', 'custom'].includes(item.dataStatus)) {
      throw new Error('컨텐츠 자료 상태가 올바르지 않습니다.');
    }
    if (hasOwn(item, 'sourceUrl') && item.sourceUrl !== '' && !contentSourceUrl(item.sourceUrl)) {
      throw new Error('컨텐츠 출처는 올바른 HTTPS 주소여야 합니다.');
    }
    const sources = normalizeContentSources(item.sources, { strict: true });
    if (['official', 'corroborated'].includes(item.dataStatus) && (!validDate(item.dataStart) || !validDate(item.dataEnd) ||
        !validDate(item.verifiedAt) || !(contentSourceUrl(item.sourceUrl) || sources.length))) {
      throw new Error('확인된 컨텐츠 자료의 적용 기간·확인일·출처가 필요합니다.');
    }
  });
}

function normalizeRecordEffects(raw, scheduleIds) {
  if (!isPlainObject(raw)) return undefined;
  const effects = {};
  if (isPlainObject(raw.pity)) {
    const type = raw.pity.type === 'weapon' ? 'weapon' : raw.pity.type === 'char' ? 'char' : '';
    const validGroups = type ? pityGroupIds(type) : [];
    const groupId = cleanId(raw.pity.groupId);
    if (type && validGroups.includes(groupId) && isPlainObject(raw.pity.before) && isPlainObject(raw.pity.after)) {
      const max = type === 'char' ? GACHA.HARD - 1 : GACHA.WEAPON_MAX - 1;
      effects.pity = {
        type,
        groupId,
        before: {
          count: cleanInt(raw.pity.before.count, 0, max, 0),
          guaranteed: type === 'char' && raw.pity.before.guaranteed === true,
          effectOwner: cleanId(raw.pity.before.effectOwner) || null,
        },
        after: {
          count: cleanInt(raw.pity.after.count, 0, max, 0),
          guaranteed: type === 'char' && raw.pity.after.guaranteed === true,
        },
      };
    }
  }
  if (isPlainObject(raw.schedule) && scheduleIds.has(raw.schedule.id) &&
      isPlainObject(raw.schedule.before) && isPlainObject(raw.schedule.after)) {
    effects.schedule = {
      id: raw.schedule.id,
      before: {
        saved: cleanInt(raw.schedule.before.saved, 0, 9999, 0),
        effectOwner: cleanId(raw.schedule.before.effectOwner) || null,
      },
      after: { saved: cleanInt(raw.schedule.after.saved, 0, 9999, 0) },
    };
  }
  return Object.keys(effects).length ? effects : undefined;
}

function normalizeStateData(input, { strict = false } = {}) {
  if (strict) assertImportShape(input);
  const raw = isPlainObject(input) ? input : {};
  const result = defaultState();
  const sourceSchemaVersion = cleanInt(raw.schemaVersion, 0, STATE_SCHEMA_VERSION, 0);

  const builtInIds = new Set(CHARACTERS.map(c => c.id));
  const customIds = new Set();
  result.customChars = (Array.isArray(raw.customChars) ? raw.customChars : []).slice(0, 300).flatMap(item => {
    if (!isPlainObject(item)) return [];
    const id = cleanId(item.id);
    const name = cleanString(item.name, 24);
    if (!id || !name || builtInIds.has(id) || customIds.has(id)) {
      if (strict) throw new Error('커스텀 캐릭터 ID 또는 이름이 올바르지 않습니다.');
      return [];
    }
    customIds.add(id);
    const rarity = Number(item.rarity) === 4 ? 4 : 5;
    const element = hasOwn(ELEMENTS, item.element) ? item.element : 'fusion';
    const weapon = hasOwn(WEAPONS, item.weapon) ? item.weapon : undefined;
    const role = PARTY_ROLE_LABELS.has(item.role) ? item.role : '딜러';
    return [{ id, name, rarity, element, role, group: rarity === 5 ? 'limited' : 'four', ...(weapon ? { weapon } : {}) }];
  });

  const charIds = new Set([...builtInIds, ...customIds]);
  result.owned = Object.create(null);
  if (isPlainObject(raw.owned)) {
    Object.entries(raw.owned).forEach(([id, owned]) => {
      if (owned === true && charIds.has(id)) result.owned[id] = true;
    });
  }

  if (isPlainObject(raw.characterProgress)) {
    Object.entries(raw.characterProgress).forEach(([id, progress]) => {
      if (!charIds.has(id)) return;
      if (!isPlainObject(progress)) {
        if (strict) throw new Error('캐릭터 육성 기록이 올바르지 않습니다.');
        return;
      }
      const normalized = {};
      CHARACTER_PROGRESS_FIELDS.forEach(({ key }) => {
        if (strict && hasOwn(progress, key) && typeof progress[key] !== 'boolean') {
          throw new Error('육성 완료 항목은 체크 여부(true/false)여야 합니다.');
        }
        normalized[key] = hasOwn(progress, key) && progress[key] === true;
      });
      result.characterProgress[id] = { ...normalized, ...normalizeCharacterBuild(progress, { strict }) };
    });
  }

  const scheduleIds = new Set();
  result.schedules = (Array.isArray(raw.schedules) ? raw.schedules : []).slice(0, 500).flatMap(item => {
    if (!isPlainObject(item)) return [];
    const id = cleanId(item.id);
    const charId = cleanId(item.charId);
    const start = item.start;
    const end = item.end;
    if (!id || scheduleIds.has(id) || !charIds.has(charId) || !validDate(start) || !validDate(end) || end < start) {
      if (strict) throw new Error('일정 데이터가 올바르지 않습니다.');
      return [];
    }
    scheduleIds.add(id);
    return [{
      id,
      charId,
      name: cleanString(item.name, 80),
      start,
      end,
      saved: cleanInt(item.saved, 0, 9999, 0),
      goal: SCHEDULE_GOALS.has(item.goal) ? item.goal : '명함',
      memo: cleanString(item.memo, 500),
      effectOwner: cleanId(item.effectOwner) || null,
    }];
  });

  const contentIds = new Set(CONTENT_DEFAULTS.map(c => c.id));
  const partyIds = new Set();
  result.parties = (Array.isArray(raw.parties) ? raw.parties : result.parties).slice(0, 100).flatMap(item => {
    if (!isPlainObject(item)) return [];
    const id = cleanId(item.id);
    if (!id || partyIds.has(id)) {
      if (strict) throw new Error('파티 ID가 올바르지 않습니다.');
      return [];
    }
    partyIds.add(id);
    const seen = new Set();
    const sourceMembers = Array.isArray(item.members) ? item.members.slice(0, 3) : [];
    const members = [0, 1, 2].map(i => {
      const member = cleanId(sourceMembers[i]);
      if (!member || !charIds.has(member) || seen.has(member)) return null;
      seen.add(member);
      return member;
    });
    return [{
      id,
      name: cleanString(item.name, 16) || `파티 ${partyIds.size}`,
      members,
      tag: contentIds.has(item.tag) ? item.tag : '',
    }];
  });

  const rawContents = Array.isArray(raw.contents) ? raw.contents : [];
  result.contents = CONTENT_DEFAULTS.map(def => {
    const item = rawContents.find(c => isPlainObject(c) && c.id === def.id);
    if (!item) return clone(def);
    // Already-current managed data is valid regardless of the backup's older schema number.
    if (managedContentStatus(item, def)) return { ...clone(def), name: cleanString(item.name, 24) || def.name };
    const legacyDefaults = sourceSchemaVersion < 4 ? LEGACY_CONTENT_DEFAULTS_V3
      : sourceSchemaVersion < 5 ? LEGACY_CONTENT_DEFAULTS_V4
      : sourceSchemaVersion < 6 ? LEGACY_CONTENT_DEFAULTS_V5
      : sourceSchemaVersion < 7 ? LEGACY_CONTENT_DEFAULTS_V6
      : sourceSchemaVersion < 10 ? LEGACY_CONTENT_DEFAULTS_V9 : LEGACY_CONTENT_DEFAULTS_V10;
    const legacy = legacyDefaults.find(content => content.id === def.id);
    const nameValue = contentFieldValue(item, def, legacy, 'name', sourceSchemaVersion);
    const periodValue = contentFieldValue(item, def, legacy, 'period', sourceSchemaVersion);
    const startValue = contentFieldValue(item, def, legacy, 'start', sourceSchemaVersion);
    const rulesValue = contentFieldValue(item, def, legacy, 'rules', sourceSchemaVersion);
    const buffValue = contentFieldValue(item, def, legacy, 'buff', sourceSchemaVersion);
    const stagesValue = contentFieldValue(item, def, legacy, 'stages', sourceSchemaVersion);
    const stages = Array.isArray(stagesValue) ? stagesValue.slice(0, 50).flatMap(stage => {
      if (!isPlainObject(stage)) return [];
      const name = cleanString(stage.name, 80);
      const mobs = cleanString(stage.mobs, 1000);
      return name || mobs ? [{ name: name || '단계', mobs }] : [];
    }) : clone(def.stages || []);
    const content = {
      id: def.id,
      icon: def.icon,
      name: cleanString(nameValue, 24) || def.name,
      period: cleanInt(periodValue, 1, 999, def.period),
      start: validDate(startValue) ? startValue : def.start,
      rules: typeof rulesValue === 'string' ? cleanString(rulesValue, 2000) : def.rules,
      buff: typeof buffValue === 'string' ? cleanString(buffValue, 3000) : def.buff,
      stages,
    };
    return { ...content, ...contentMetadata(item, content, def, sourceSchemaVersion, legacy) };
  });

  result.matOverrides = Object.create(null);
  if (isPlainObject(raw.matOverrides)) {
    Object.entries(raw.matOverrides).forEach(([id, item]) => {
      if (!charIds.has(id) || !isPlainObject(item)) return;
      result.matOverrides[id] = {
        forge: hasOwn(FORGE_FAMILIES, item.forge) ? item.forge : (CHAR_MATS[id]?.[0] || 'drip'),
        drop: hasOwn(DROP_FAMILIES, item.drop) ? item.drop : (CHAR_MATS[id]?.[1] || 'whisperin'),
        weekly: cleanString(item.weekly, 80),
      };
    });
  }

  result.pity = normalizePity(raw.pity);
  const purchases = normalizePurchases(raw.calc?.purchases, { strict });
  const purchasePack = LUNITE_PACK_BASES.has(Number(raw.calc?.purchasePack))
    ? Number(raw.calc.purchasePack) : 6480;
  const purchaseFirstUsed = purchases.some(purchase => purchase.first && purchase.base === purchasePack);
  const lunite = cleanInt(raw.calc?.lunite, 0, 1000000000, 0);
  result.calc = {
    astrite: cleanInt(raw.calc?.astrite, 0, 1000000000, 0),
    lunite,
    charTickets: cleanInt(raw.calc?.charTickets, 0, 1000000, 0),
    weaponTickets: cleanInt(raw.calc?.weaponTickets, 0, 1000000, 0),
    purchasePlatform: LUNITE_PLATFORM_IDS.has(raw.calc?.purchasePlatform) ? raw.calc.purchasePlatform : 'kuro',
    purchasePack,
    purchaseFirst: raw.calc?.purchaseFirst === true && !purchaseFirstUsed,
    purchases,
    // v2의 빠른 팩 버튼은 구매 계획과 실제 보유 달빛을 구분하지 않았습니다.
    // 출처를 추측해 값을 버리지 않고, 사용자가 한 번 확인하도록 표시합니다.
    legacyLuniteReview: raw.calc?.legacyLuniteReview === true || (sourceSchemaVersion < 3 && lunite > 0),
  };

  const recordIds = new Set();
  result.records = (Array.isArray(raw.records) ? raw.records : []).slice(0, 5000).flatMap(item => {
    if (!isPlainObject(item)) return [];
    const id = cleanId(item.id);
    const type = item.type === 'weapon' ? 'weapon' : item.type === 'char' ? 'char' : '';
    const season = cleanString(item.season, 120);
    const maxPulls = type === 'weapon' ? GACHA.WEAPON_MAX : GACHA.CHAR_MAX;
    const pulls = cleanInt(item.pulls, 1, maxPulls, 0);
    const charId = cleanId(item.charId);
    if (!id || recordIds.has(id) || !type || !season || !pulls || (type === 'char' && !charIds.has(charId))) {
      if (strict) throw new Error('뽑기 기록 데이터가 올바르지 않습니다.');
      return [];
    }
    recordIds.add(id);
    const maxCopy = type === 'char' ? COPY_LABELS.length - 1 : WEAPON_COPY_LABELS.length - 1;
    const record = {
      id,
      season,
      type,
      copy: cleanInt(item.copy, 0, maxCopy, 0),
      pulls,
      lost: type === 'char' && item.lost === true,
      ...(type === 'char' ? { charId } : {
        weaponName: cleanString(item.weaponName, 120) || '픽업 전무',
        ...(charIds.has(charId) ? { charId } : {}),
      }),
    };
    const scheduleId = cleanId(item.scheduleId);
    if (scheduleIds.has(scheduleId)) record.scheduleId = scheduleId;
    const effects = normalizeRecordEffects(item.effects, scheduleIds);
    if (effects) record.effects = effects;
    return [record];
  });

  // 삭제된 기록을 가리키는 구버전 effectOwner는 자동 복원 근거로 사용하지 않습니다.
  const normalizedRecordIds = new Set(result.records.map(record => record.id));
  result.records.forEach(record => {
    const pityEffect = record.effects?.pity;
    if (pityEffect?.before.effectOwner && !normalizedRecordIds.has(pityEffect.before.effectOwner)) {
      delete record.effects.pity;
    }
    const scheduleEffect = record.effects?.schedule;
    if (scheduleEffect?.before.effectOwner && !normalizedRecordIds.has(scheduleEffect.before.effectOwner)) {
      delete record.effects.schedule;
    }
    if (record.effects && !Object.keys(record.effects).length) delete record.effects;
  });
  const recordsById = new Map(result.records.map(record => [record.id, record]));
  Object.entries(result.pity.charGroups).forEach(([groupId, group]) => {
    const effect = recordsById.get(group.effectOwner)?.effects?.pity;
    if (!effect || effect.type !== 'char' || effect.groupId !== groupId) group.effectOwner = null;
  });
  Object.entries(result.pity.weaponGroups).forEach(([groupId, group]) => {
    const effect = recordsById.get(group.effectOwner)?.effects?.pity;
    if (!effect || effect.type !== 'weapon' || effect.groupId !== groupId) group.effectOwner = null;
  });
  result.schedules.forEach(schedule => {
    const effect = recordsById.get(schedule.effectOwner)?.effects?.schedule;
    if (!effect || effect.id !== schedule.id) schedule.effectOwner = null;
  });

  result.schemaVersion = STATE_SCHEMA_VERSION;
  return result;
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return defaultState();
    return normalizeStateData(JSON.parse(raw));
  } catch {
    return defaultState();
  }
}

function save() {
  localStorage.setItem(STORE_KEY, JSON.stringify(state));
  renderPlannerOverview();
}

/* ---------------- 공통 헬퍼 ---------------- */

function allChars() {
  return CHARACTERS.concat(state.customChars);
}

function charById(id) {
  return allChars().find(c => c.id === id) || null;
}

function isOwned(id) {
  return hasOwn(state.owned, id) && state.owned[id] === true;
}

function getCharacterProgress(id) {
  const progress = hasOwn(state.characterProgress || {}, id) ? state.characterProgress[id] : {};
  return Object.fromEntries(CHARACTER_PROGRESS_FIELDS.map(({ key }) => [key, progress?.[key] === true]));
}

function validCharacterSequence(value) {
  return value === null || (Number.isInteger(value) && value >= 0 && value <= 6);
}

function normalizeCharacterBuild(input, { strict = false } = {}) {
  const raw = isPlainObject(input) ? input : {};
  const sequence = hasOwn(raw, 'sequence') ? raw.sequence : null;
  const signatureWeapon = hasOwn(raw, 'signatureWeapon') ? raw.signatureWeapon : null;
  if (strict && !validCharacterSequence(sequence)) throw new Error('캐릭터 돌파 수는 미입력(null) 또는 0~6의 정수여야 합니다.');
  if (strict && signatureWeapon !== null && typeof signatureWeapon !== 'boolean') {
    throw new Error('전용무기 보유 여부는 미입력(null) 또는 true/false여야 합니다.');
  }
  return {
    sequence: validCharacterSequence(sequence) ? sequence : null,
    signatureWeapon: typeof signatureWeapon === 'boolean' ? signatureWeapon : null,
  };
}

function getCharacterBuild(id) {
  return normalizeCharacterBuild(hasOwn(state.characterProgress || {}, id) ? state.characterProgress[id] : null);
}

function persistCharacterProgress(id, patch) {
  const hadProgress = hasOwn(state.characterProgress, id);
  const previous = state.characterProgress[id];
  state.characterProgress[id] = { ...getCharacterProgress(id), ...getCharacterBuild(id), ...patch };
  try { save(); }
  catch {
    if (hadProgress) state.characterProgress[id] = previous;
    else delete state.characterProgress[id];
    return { ok: false, message: '저장하지 못했습니다. 브라우저 저장 공간을 확인해 주세요.' };
  }
  return { ok: true };
}

function setCharacterProgress(id, key, checked) {
  if (!charById(id) || !isOwned(id)) return { ok: false, message: '보유한 캐릭터만 육성 상태를 입력할 수 있습니다.' };
  if (!CHARACTER_PROGRESS_FIELDS.some(field => field.key === key) || typeof checked !== 'boolean') {
    return { ok: false, message: '육성 항목이 올바르지 않습니다.' };
  }
  return persistCharacterProgress(id, { [key]: checked });
}

function setCharacterBuild(id, key, value) {
  if (!charById(id) || !isOwned(id)) return { ok: false, message: '보유한 캐릭터만 세팅을 입력할 수 있습니다.' };
  if (key === 'sequence' ? !validCharacterSequence(value)
    : key === 'signatureWeapon' ? value !== null && typeof value !== 'boolean' : true) {
    return { ok: false, message: '돌파 수 또는 전용무기 보유 여부가 올바르지 않습니다.' };
  }
  return persistCharacterProgress(id, { [key]: value });
}

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, m => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[m]));
}

function avatarHTML(char, { small = false, gray = false } = {}) {
  const el = ELEMENTS[char.element] || { name: '?', color: '#888' };
  const initial = char.name.slice(0, 2);
  const cls = ['avatar', small ? 'small' : '', char.rarity === 5 ? 'r5' : '', gray ? 'gray' : ''].join(' ');
  const title = `${char.name} · ${el.name} ${char.rarity}성${char.role ? ' · ' + char.role : ''}`;
  const photo = char.img
    ? `<img src="${esc(char.img)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">`
    : '';
  return `<span class="${cls}" style="--el:${el.color}" title="${esc(title)}">${esc(initial)}${photo}<span class="el-dot"></span></span>`;
}

let toastTimer = null;
function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
}

function fmtDate(d) {
  return d ? d.replaceAll('-', '.') : '';
}

function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function scheduleGoalPlan(goal) {
  if (goal === '전무만') return { char: 0, weapon: GACHA.WEAPON_MAX, total: GACHA.WEAPON_MAX };
  if (goal === '명함+전무') {
    return { char: GACHA.CHAR_MAX, weapon: GACHA.WEAPON_MAX, total: GACHA.CHAR_MAX + GACHA.WEAPON_MAX };
  }
  const match = /^([1-6])돌$/.exec(goal);
  const copies = match ? Number(match[1]) + 1 : 1;
  const char = copies * GACHA.CHAR_MAX;
  return { char, weapon: 0, total: char };
}

function goalIncludesType(goal, type) {
  const plan = scheduleGoalPlan(goal);
  return type === 'weapon' ? plan.weapon > 0 : plan.char > 0;
}

function calculatorPullsForSchedule(schedule, calc = state.calc) {
  const plan = scheduleGoalPlan(schedule.goal);
  const planned = purchasePlanTotals(calc);
  const pool = Math.max(0, +calc.astrite || 0) + Math.max(0, +calc.lunite || 0) + planned.lunite;
  const poolPulls = Math.floor(pool / ASTRITE_PER_PULL);
  return poolPulls +
    (plan.char ? Math.max(0, +calc.charTickets || 0) : 0) +
    (plan.weapon ? Math.max(0, +calc.weaponTickets || 0) : 0);
}

function pullBreakdown(amount) {
  const safe = Math.max(0, Number(amount) || 0);
  const pulls = Math.floor(safe / ASTRITE_PER_PULL);
  const remain = safe % ASTRITE_PER_PULL;
  return `${pulls}뽑${remain ? ` + ${remain.toLocaleString()} 잔여` : ''}`;
}

function bannerPityGroup(banner, type) {
  if (!banner) return type === 'char' ? DEFAULT_CHAR_PITY_GROUP : DEFAULT_WEAPON_PITY_GROUP;
  const field = type === 'char' ? 'charPityGroup' : 'weaponPityGroup';
  return cleanId(banner[field]) || (type === 'char' ? DEFAULT_CHAR_PITY_GROUP : DEFAULT_WEAPON_PITY_GROUP);
}

function pityGroupLabel(type, id) {
  const defaultId = type === 'char' ? DEFAULT_CHAR_PITY_GROUP : DEFAULT_WEAPON_PITY_GROUP;
  if (id === defaultId) return type === 'char' ? '일반 캐릭터 이벤트' : '일반 전무 이벤트';
  const field = type === 'char' ? 'charPityGroup' : 'weaponPityGroup';
  const banner = BANNERS.find(b => b[field] === id);
  if (banner?.phase === '선택형') return type === 'char' ? '여정이 남긴 캐릭터 튜닝' : '여정이 남긴 무기 튜닝';
  return banner ? `Ver ${banner.ver} ${banner.phase}` : id;
}

function ensurePityGroup(type, id) {
  const map = type === 'char' ? state.pity.charGroups : state.pity.weaponGroups;
  if (!map[id]) map[id] = type === 'char'
    ? { count: 0, guaranteed: false, effectOwner: null }
    : { count: 0, effectOwner: null };
  return map[id];
}

function findBannerBySeason(season) {
  return BANNERS.find(b => !b.leaked && !b.announced && bannerSeasonNames(b).includes(season)) || null;
}

function bannerStartTime(banner) {
  return Date.parse(banner.startAt || banner.confirmedLiveAt || `${banner.start}T00:00:00+09:00`);
}

function bannerEndTime(banner) {
  return Date.parse(banner.endAt || `${banner.end}T23:59:59.999+09:00`);
}

function bannerIsActive(banner, now = Date.now()) {
  if (!banner || banner.leaked || banner.announced || !validDate(banner.start) || !validDate(banner.end)) return false;
  return bannerStartTime(banner) <= now && now <= bannerEndTime(banner);
}

function bannerIsUpcoming(banner, now = Date.now()) {
  if (banner?.announced === true) return !validDate(banner.end) ||
    now <= Date.parse(banner.endAt || `${banner.end}T23:59:59.999+09:00`);
  if (!banner || banner.leaked || !validDate(banner.start) || !validDate(banner.end)) return false;
  return now < bannerStartTime(banner);
}

function bannerPeriod(banner) {
  const start = [fmtDate(banner.start), banner.startCondition || banner.startAt?.slice(11, 16)].filter(Boolean).join(' ');
  const end = [fmtDate(banner.end), banner.endAt?.slice(11, 16)].filter(Boolean).join(' ');
  return `${start} ~ ${end}${banner.startAt || banner.endAt ? ' (한국 시간)' : ''}`;
}

function bannerSourceLink(url, label = '공식 공지') {
  const source = contentSourceUrl(url);
  return source ? `<a href="${esc(source)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>` : '';
}

function featuredWeapons(banner) {
  return [...(banner.pickup || []), ...(banner.rerun || [])].map(id => SIG_WEAPONS[id]).filter(Boolean);
}

function bannerContainsRecordTarget(banner, rec) {
  if (!rec.charId || rec.lost) return true;
  return [...(banner.pickup || []), ...(banner.rerun || [])].includes(rec.charId);
}

function resolveActiveBannerForRecord(rec, schedule = null) {
  const overlapsSchedule = banner => !schedule ||
    (scheduleStatus(schedule) === 'ongoing' && schedule.start <= banner.end && banner.start <= schedule.end);
  const exact = findBannerBySeason(rec.season);
  if (bannerIsActive(exact) && bannerContainsRecordTarget(exact, rec) && overlapsSchedule(exact)) return exact;
  if (!schedule && !bannerIsActive(exact)) return null;
  const matches = BANNERS.filter(b => !b.leaked && bannerIsActive(b) &&
    bannerContainsRecordTarget(b, rec) && overlapsSchedule(b));
  return matches.length === 1 ? matches[0] : null;
}

/* ---------------- 탭 ---------------- */

function switchTab(name, { scroll = true, focus = false } = {}) {
  let activeButton = null;
  document.querySelectorAll('.tab-btn').forEach(b => {
    const active = b.dataset.tab === name;
    b.classList.toggle('active', active);
    b.setAttribute('aria-controls', 'tab-' + b.dataset.tab);
    if (active) {
      b.setAttribute('aria-current', 'page');
      activeButton = b;
    }
    else b.removeAttribute('aria-current');
  });
  document.querySelectorAll('.tab-panel').forEach(p => {
    const active = p.id === 'tab-' + name;
    p.classList.toggle('active', active);
    p.hidden = !active;
  });
  if (name === 'roster' && typeof renderRecommendations === 'function') renderRecommendations();
  if (name === 'roster' && typeof renderCharacterProgress === 'function') renderCharacterProgress();
  if (scroll) window.scrollTo({ top: 0 });
  if (focus) activeButton?.focus();
}

document.getElementById('tabs').addEventListener('click', e => {
  const btn = e.target.closest('.tab-btn');
  if (btn) switchTab(btn.dataset.tab);
});
document.getElementById('tabs').addEventListener('keydown', e => {
  const current = e.target.closest('.tab-btn');
  if (!current || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
  const buttons = Array.from(document.querySelectorAll('.tab-btn'));
  if (!buttons.length) return;
  const index = buttons.indexOf(current);
  if (index < 0) return;
  const next = e.key === 'Home' ? 0 : e.key === 'End' ? buttons.length - 1
    : (index + (e.key === 'ArrowRight' ? 1 : -1) + buttons.length) % buttons.length;
  e.preventDefault();
  switchTab(buttons[next].dataset.tab, { scroll: false, focus: true });
});
document.getElementById('goto-roster').addEventListener('click', () => {
  if (typeof showRosterView === 'function') showRosterView('owned');
  switchTab('roster', { focus: true });
});

function handleQuickNavigation(e) {
  const action = e.target.closest?.('[data-go-tab], [data-jump-section]');
  if (!action) return;
  const tab = action.dataset.goTab;
  if (tab && ['planner', 'contents', 'materials', 'roster', 'history', 'rates'].includes(tab)) {
    if (tab === 'roster' && typeof showRosterView === 'function') showRosterView('owned');
    switchTab(tab, { focus: true });
    return;
  }
  const sectionId = action.dataset.jumpSection;
  if (!['party-section', 'schedule-section', 'wallet-section'].includes(sectionId)) return;
  const section = document.getElementById(sectionId);
  if (!section) return;
  switchTab('planner', { scroll: false });
  if (sectionId === 'wallet-section') section.open = true;
  section.setAttribute('tabindex', '-1');
  section.focus({ preventScroll: true });
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  section.scrollIntoView?.({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
}
document.addEventListener('click', handleQuickNavigation);

/* ---------------- 홈 대시보드 ---------------- */

function renderPickupSummary(banner) {
  const ids = [...(banner.pickup || []), ...(banner.rerun || [])];
  const rows = ids.map(id => {
    const character = charById(id);
    if (!character) return '';
    const kind = banner.phase === '선택형' ? '' : (banner.pickup || []).includes(id) ? '신규' : '복각';
    return `<div class="overview-pair">
      <dt>${avatarHTML(character, { small: true })}<span><b>${esc(character.name)}</b>${kind ? ' <small>' + kind + '</small>' : ''}</span></dt>
      <dd>${esc(SIG_WEAPONS[id] || '미확인')}</dd>
    </div>`;
  }).join('');
  return `<section class="overview-pickup" aria-label="Ver ${esc(banner.ver)} ${esc(banner.phase)} 픽업">
    <div class="overview-banner-top"><h2>Ver ${esc(banner.ver)} · ${esc(banner.phase)}${banner.phase === '선택형' ? ' 복각 (택1)' : ''}</h2><span class="badge live">진행 중</span></div>
    <div class="overview-pair overview-pair-labels" aria-hidden="true"><span>공명자</span><span>전용무기</span></div>
    <dl class="overview-pairs" aria-label="픽업 공명자와 전용무기">${rows}</dl>
    <div class="overview-banner-dates">${esc(bannerPeriod(banner))} ${bannerSourceLink(banner.sourceUrl)}</div>
  </section>`;
}

function renderPlannerOverview(now = Date.now()) {
  const wrap = document.getElementById('planner-overview');
  if (!wrap) return;
  const characters = allChars();
  const owned = characters.filter(character => isOwned(character.id)).length;
  const parties = state.parties.filter(party => party.members.some(Boolean)).length;
  const activeBanners = BANNERS.filter(banner => bannerIsActive(banner, now))
    .sort((a, b) => bannerEndTime(a) - bannerEndTime(b) || bannerStartTime(b) - bannerStartTime(a));
  let bannerMarkup = `
    <div class="overview-banner-empty">
      <h2>픽업 일정</h2>
      <p>현재 확인된 픽업 일정이 없습니다.</p>
      <button type="button" class="text-btn" data-go-tab="history">픽업 기록 보기 <span aria-hidden="true">↗</span></button>
    </div>`;
  if (activeBanners.length) {
    bannerMarkup = activeBanners.map(renderPickupSummary).join('') +
      '<button type="button" class="text-btn" data-go-tab="history">픽업 기록 보기 <span aria-hidden="true">↗</span></button>';
  }
  wrap.innerHTML = `
    <div class="overview-copy">
      <img class="planner-portrait" src="icons/app-512.v2.png" alt="" width="512" height="512">
      <h1>내 플래너</h1>
      <div class="overview-actions">
        <button type="button" class="primary-btn" data-open-recommendations>추천 파티 <span aria-hidden="true">→</span></button>
        <button type="button" class="ghost-btn" data-jump-section="party-section">파티 편성</button>
      </div>
    </div>
    <div class="overview-banner">${bannerMarkup}</div>
    <div class="overview-stats" aria-label="내 플래너 요약">
      <button type="button" class="overview-stat" data-go-tab="roster" aria-label="보유 캐릭터 ${owned}명, 전체 ${characters.length}명. 보유 캐릭터 관리">
        <span class="overview-stat-label">보유 캐릭터</span><strong>${owned}<small> / ${characters.length}</small></strong><span class="overview-stat-hint">공명자 관리 <span aria-hidden="true">↗</span></span>
      </button>
      <button type="button" class="overview-stat" data-jump-section="party-section" aria-label="편성 파티 ${parties}개. 파티 편성으로 이동">
        <span class="overview-stat-label">편성 파티</span><strong>${parties}<small> 파티</small></strong><span class="overview-stat-hint">나의 조합 보기 <span aria-hidden="true">↗</span></span>
      </button>
      <button type="button" class="overview-stat" data-jump-section="schedule-section" aria-label="픽업 계획 ${state.schedules.length}개. 픽업 일정으로 이동">
        <span class="overview-stat-label">픽업 계획</span><strong>${state.schedules.length}<small> 일정</small></strong><span class="overview-stat-hint">목표 확인하기 <span aria-hidden="true">↗</span></span>
      </button>
    </div>`;
}

/* ================================================================
   1. 픽업 일정
   ================================================================ */

function scheduleStatus(s) {
  const t = today();
  if (s.start <= t && t <= s.end) return 'ongoing';
  if (s.start > t) return 'upcoming';
  return 'past';
}

function dday(s) {
  const t = new Date(today());
  const status = scheduleStatus(s);
  const target = new Date(status === 'upcoming' ? s.start : s.end);
  const diff = Math.round((target - t) / 86400000);
  if (status === 'ongoing') return diff === 0 ? '오늘 종료!' : `종료까지 D-${diff}`;
  if (status === 'upcoming') return diff === 0 ? '오늘 시작!' : `시작까지 D-${diff}`;
  return '종료됨';
}

function renderSchedules() {
  const wrap = document.getElementById('schedule-list');
  const order = { ongoing: 0, upcoming: 1, past: 2 };
  const list = [...state.schedules].sort((a, b) => {
    const d = order[scheduleStatus(a)] - order[scheduleStatus(b)];
    if (d !== 0) return d;
    return a.start.localeCompare(b.start);
  });

  if (!list.length) {
    wrap.innerHTML = `<div class="empty-note">아직 등록된 픽업 일정이 없어요. [+ 일정 추가]로 뽑을 캐릭터의 픽업 계획을 세워보세요!</div>`;
    return;
  }

  wrap.innerHTML = list.map(s => {
    const ch = charById(s.charId);
    const status = scheduleStatus(s);
    const badge = status === 'ongoing' ? '<span class="badge live">진행 중</span>'
      : status === 'upcoming' ? '<span class="badge soon">예정</span>'
      : '<span class="badge done-b">종료</span>';
    const saved = Math.max(0, +s.saved || 0);
    const plan = scheduleGoalPlan(s.goal);
    const pct = Math.min(100, saved / plan.total * 100);
    const milestones = [];
    for (let n = GACHA.CHAR_MAX; n < plan.char; n += GACHA.CHAR_MAX) milestones.push(n);
    if (plan.char > 0 && plan.weapon > 0) milestones.push(plan.char);
    const milestoneMarks = milestones.map(n =>
      `<div class="mark half" style="left:${(n / plan.total * 100).toFixed(2)}%" title="${n}뽑 지점"></div>`
    ).join('');
    const goalSummary = plan.char && plan.weapon
      ? `캐릭터 ${plan.char} + 전무 ${plan.weapon}`
      : plan.weapon ? `전무 ${plan.weapon}` : `캐릭터 ${plan.char}`;
    return `
    <div class="schedule-card ${status}">
      ${ch ? avatarHTML(ch) : ''}
      <div class="info">
        <div class="schedule-title">
          ${esc(ch ? ch.name : '?')} 픽업 ${badge}
          <span class="badge">목표: ${esc(s.goal)}</span>
        </div>
        <div class="schedule-meta">${esc(s.name || '')}${s.name ? ' · ' : ''}${fmtDate(s.start)} ~ ${fmtDate(s.end)} · <b>${dday(s)}</b></div>
        <div class="gauge-wrap">
          <div class="gauge-label"><span>모아둔 뽑기</span><b>${saved} / ${plan.total}뽑</b></div>
          <div class="gauge">
            <div class="fill" style="width:${pct}%"></div>
            ${milestoneMarks}
            <div class="mark" style="left:100%;margin-left:-2px" title="목표 ${plan.total}뽑"></div>
          </div>
          <div class="gauge-legend">
            <span><span class="k" style="background:var(--ink-2)"></span>${goalSummary}</span>
            <span><span class="k" style="background:var(--accent)"></span>목표 최악 기준 ${plan.total}뽑</span>
          </div>
        </div>
        ${s.memo ? `<div class="schedule-memo">${esc(s.memo)}</div>` : ''}
      </div>
      <div class="schedule-actions">
        <button class="icon-btn" data-edit-schedule="${s.id}" aria-label="${esc(ch ? ch.name : '픽업')} 일정 수정">수정</button>
        <button class="icon-btn danger-btn" data-del-schedule="${s.id}" aria-label="${esc(ch ? ch.name : '픽업')} 일정 삭제">삭제</button>
      </div>
    </div>`;
  }).join('');
}

document.getElementById('schedule-list').addEventListener('click', e => {
  const editBtn = e.target.closest('[data-edit-schedule]');
  const delBtn = e.target.closest('[data-del-schedule]');
  if (editBtn) openScheduleModal(editBtn.dataset.editSchedule);
  if (delBtn) {
    const target = state.schedules.find(s => s.id === delBtn.dataset.delSchedule);
    if (!target || !confirm(`"${charById(target.charId)?.name || '픽업'}" 일정을 삭제할까요?`)) return;
    state.schedules = state.schedules.filter(s => s.id !== delBtn.dataset.delSchedule);
    save(); renderSchedules(); renderPityCalc(); toast('일정을 삭제했어요');
  }
});

let editingScheduleId = null;

function openScheduleModal(id = null) {
  editingScheduleId = id;
  const modal = document.getElementById('schedule-modal');
  const sel = document.getElementById('sch-char');
  const fives = allChars().filter(c => c.rarity === 5 && c.group !== 'standard');
  sel.innerHTML = fives.map(c => `<option value="${c.id}">${esc(c.name)}${c.ver ? ` (${c.ver})` : ''}</option>`).join('');

  const s = id ? state.schedules.find(x => x.id === id) : null;
  document.getElementById('schedule-modal-title').textContent = s ? '픽업 일정 수정' : '픽업 일정 추가';
  sel.value = s ? s.charId : fives[fives.length - 1].id;
  document.getElementById('sch-name').value = s ? s.name : '';
  document.getElementById('sch-start').value = s ? s.start : today();
  document.getElementById('sch-end').value = s ? s.end : '';
  document.getElementById('sch-saved').value = s ? s.saved : 0;
  document.getElementById('sch-goal').value = s ? s.goal : '명함';
  document.getElementById('sch-memo').value = s ? s.memo : '';
  modal.showModal();
}

document.getElementById('add-schedule-btn').addEventListener('click', () => openScheduleModal());

document.getElementById('schedule-form').addEventListener('submit', e => {
  e.preventDefault();
  const data = {
    charId: document.getElementById('sch-char').value,
    name: document.getElementById('sch-name').value.trim(),
    start: document.getElementById('sch-start').value,
    end: document.getElementById('sch-end').value,
    saved: Math.max(0, +document.getElementById('sch-saved').value || 0),
    goal: document.getElementById('sch-goal').value,
    memo: document.getElementById('sch-memo').value.trim(),
  };
  if (!data.start || !data.end) { toast('시작일과 종료일을 입력해주세요'); return; }
  if (data.end < data.start) { toast('종료일이 시작일보다 빠를 수 없어요'); return; }
  if (editingScheduleId) {
    Object.assign(state.schedules.find(s => s.id === editingScheduleId), data, { effectOwner: null });
  } else {
    state.schedules.push(Object.assign({ id: uid(), effectOwner: null }, data));
  }
  save(); renderSchedules(); renderPityCalc();
  document.getElementById('schedule-modal').close();
  toast('픽업 일정을 저장했어요');
});

/* ================================================================
   1.5 천장 현황 & 재화 계산기
   ================================================================ */

function calculatorResultMarkup(calc = state.calc) {
  const purchaseTotals = purchasePlanTotals(calc);
  const pool = Math.max(0, +calc.astrite || 0) + Math.max(0, +calc.lunite || 0) + purchaseTotals.lunite;
  const poolPulls = Math.floor(pool / ASTRITE_PER_PULL);
  const poolRemain = pool % ASTRITE_PER_PULL;
  const charTickets = Math.max(0, +calc.charTickets || 0);
  const weaponTickets = Math.max(0, +calc.weaponTickets || 0);
  return `
    <div class="calc-total">공용 재화 <b>${pool.toLocaleString()}</b> = <b>${poolPulls}뽑</b> <small>(잔여 ${poolRemain.toLocaleString()})</small></div>
    <div>캐릭터 배너: <b>${poolPulls + charTickets}뽑</b> <small>(공용 ${poolPulls} + 캐릭터권 ${charTickets})</small></div>
    <div>전무 배너: <b>${poolPulls + weaponTickets}뽑</b> <small>(공용 ${poolPulls} + 전무권 ${weaponTickets})</small></div>
    <p class="calc-warning">공용 재화 ${poolPulls}뽑은 두 배너에 동시에 사용할 수 없습니다.</p>`;
}

function updateCalculatorResult() {
  const result = document.getElementById('calc-result');
  if (result) result.innerHTML = calculatorResultMarkup();
}

const CALC_VALUE_INPUTS = {
  'calc-astrite': ['astrite', 1000000000],
  'calc-lunite': ['lunite', 1000000000],
  'calc-chart': ['charTickets', 1000000],
  'calc-weapont': ['weaponTickets', 1000000],
};

function updateCalcValueInput(target, { commit = false } = {}) {
  const config = hasOwn(CALC_VALUE_INPUTS, target?.id) ? CALC_VALUE_INPUTS[target.id] : null;
  if (!config) return false;
  const [field, max] = config;
  const value = cleanInt(target.value, 0, max, 0);
  state.calc[field] = value;
  if (commit) target.value = String(value);
  save(); updateCalculatorResult();
  return true;
}

function renderPityCalc(focusId = '') {
  const wrap = document.getElementById('pity-calc');
  const p = state.pity;
  const c = state.calc;

  const charGroupId = p.selectedCharGroup;
  const weaponGroupId = p.selectedWeaponGroup;
  const charGroup = ensurePityGroup('char', charGroupId);
  const weaponGroup = ensurePityGroup('weapon', weaponGroupId);

  const charLeft5 = GACHA.HARD - Math.min(charGroup.count, GACHA.HARD - 1);
  const charLeftPickup = charGroup.guaranteed ? charLeft5 : charLeft5 + GACHA.HARD;
  const weaponLeft = GACHA.WEAPON_MAX - Math.min(weaponGroup.count, GACHA.WEAPON_MAX - 1);

  const purchaseTotals = purchasePlanTotals(c);

  const schedOpts = state.schedules.map(s => {
    const ch = charById(s.charId);
    return `<option value="${s.id}">${esc(s.name || (ch ? ch.name + ' 픽업' : '일정'))}</option>`;
  }).join('');

  const selectedPack = lunitePack(c.purchasePack) || LUNITE_PACKS[LUNITE_PACKS.length - 1];
  const selectedPlatform = LUNITE_PLATFORMS[c.purchasePlatform] || LUNITE_PLATFORMS.kuro;
  const selectedPrice = selectedPack[selectedPlatform.priceKey];
  const selectedFirstUsed = c.purchases.some(purchase => purchase.first && purchase.base === selectedPack.base);
  const selectedFirst = c.purchaseFirst === true && !selectedFirstUsed;
  const selectedAmount = selectedPack.base + (selectedFirst ? selectedPack.base : selectedPack.bonus);
  const platformOptions = Object.entries(LUNITE_PLATFORMS).map(([id, platform]) =>
    `<option value="${id}" ${id === c.purchasePlatform ? 'selected' : ''}>${esc(platform.label)}</option>`
  ).join('');
  const packOptions = LUNITE_PACKS.map(pack => {
    const price = pack[selectedPlatform.priceKey];
    return `<option value="${pack.base}" ${pack.base === selectedPack.base ? 'selected' : ''}>${pack.base.toLocaleString()} 달빛 · ₩${price.toLocaleString()}</option>`;
  }).join('');
  const purchaseRows = c.purchases.map((purchase, index) => {
    const pack = lunitePack(purchase.base);
    const platform = LUNITE_PLATFORMS[purchase.platform] || LUNITE_PLATFORMS.kuro;
    const price = lunitePurchasePrice(purchase);
    const amount = lunitePurchaseAmount(purchase);
    return `<li>
      <span>${esc(platform.label)} · ${pack.base.toLocaleString()} 팩${purchase.first ? ' · 첫 충전' : ''}</span>
      <b>₩${price.toLocaleString()} → +${amount.toLocaleString()} 달빛</b>
      <button type="button" class="link-btn danger-text" id="calc-remove-purchase-${index}" data-remove-purchase="${index}" aria-label="${index + 1}번째 충전 계획 삭제">삭제</button>
    </li>`;
  }).join('');
  const groupOptions = (type, selected) => pityGroupIds(type).map(id =>
    `<option value="${id}" ${id === selected ? 'selected' : ''}>${esc(pityGroupLabel(type, id))}</option>`
  ).join('');

  wrap.innerHTML = `
  <div class="card pity-card">
    <h3>🎯 캐릭터 배너 천장</h3>
    <label class="pity-group-label" for="pity-char-group">천장 그룹</label>
    <select class="pity-group-select" id="pity-char-group">${groupOptions('char', charGroupId)}</select>
    <div class="pity-count">
      <label class="sr-only" for="pity-char-count">캐릭터 천장 카운트</label>
      <input type="number" id="pity-char-count" min="0" max="${GACHA.HARD - 1}" value="${charGroup.count}" aria-label="캐릭터 천장 카운트">
      <span class="max">/ ${GACHA.HARD}</span>
    </div>
    <button class="chip ${charGroup.guaranteed ? 'active' : ''}" id="pity-guaranteed" aria-pressed="${charGroup.guaranteed}">
      ${charGroup.guaranteed ? '★ 픽업 확정 상태 (픽뚫 이후)' : '반반 상태 (픽뚫 가능)'}
    </button>
    <div class="pity-info">
      다음 5성까지 최대 <b>${charLeft5}뽑</b><br>
      픽업 확보까지 최대 <b>${charLeftPickup}뽑</b> ${charGroup.guaranteed ? '(확정)' : '(픽뚫 시 기준)'}
    </div>
    <div class="pity-btns">
      <button class="ghost-btn" data-pity="char:1" aria-label="캐릭터 천장 1 증가">+1</button>
      <button class="ghost-btn" data-pity="char:10" aria-label="캐릭터 천장 10 증가">+10</button>
      <button class="ghost-btn danger-btn" data-pity="char:reset" aria-label="캐릭터 천장 초기화">초기화</button>
    </div>
    <p class="pity-note">픽업 기록 저장 시 자동으로 리셋돼요.</p>
  </div>

  <div class="card pity-card">
    <h3>⚔ 전무 배너 천장</h3>
    <label class="pity-group-label" for="pity-weapon-group">천장 그룹</label>
    <select class="pity-group-select" id="pity-weapon-group">${groupOptions('weapon', weaponGroupId)}</select>
    <div class="pity-count">
      <label class="sr-only" for="pity-weapon-count">전무 천장 카운트</label>
      <input type="number" id="pity-weapon-count" min="0" max="${GACHA.WEAPON_MAX - 1}" value="${weaponGroup.count}" aria-label="전무 천장 카운트">
      <span class="max">/ ${GACHA.WEAPON_MAX}</span>
    </div>
    <div class="pity-info">
      픽업 전무 확보까지 최대 <b>${weaponLeft}뽑</b> (픽뚫 없음 · 확정)
    </div>
    <div class="pity-btns">
      <button class="ghost-btn" data-pity="weapon:1" aria-label="전무 천장 1 증가">+1</button>
      <button class="ghost-btn" data-pity="weapon:10" aria-label="전무 천장 10 증가">+10</button>
      <button class="ghost-btn danger-btn" data-pity="weapon:reset" aria-label="전무 천장 초기화">초기화</button>
    </div>
    <p class="pity-note">전무 기록 저장 시 자동으로 리셋돼요.</p>
  </div>

  <div class="card calc-card">
    <h3>💎 재화·충전 계산기</h3>
    <fieldset class="calc-section">
      <legend>보유 재화</legend>
      <div class="calc-rows">
        <label>별의 소리 (Astrite) <input type="number" id="calc-astrite" min="0" step="1" inputmode="numeric" value="${c.astrite}"></label>
        <label>달빛 (Lunite) <input type="number" id="calc-lunite" min="0" step="1" inputmode="numeric" value="${c.lunite}"></label>
        <label>한정 캐릭터 뽑기권 <input type="number" id="calc-chart" min="0" step="1" inputmode="numeric" value="${c.charTickets}"></label>
        <label>전무 뽑기권 <input type="number" id="calc-weapont" min="0" step="1" inputmode="numeric" value="${c.weaponTickets}"></label>
      </div>
      ${c.legacyLuniteReview ? `
      <div class="legacy-calc-warning" role="note" aria-label="기존 달빛 값 확인">
        <p><b>기존 달빛 값을 확인해 주세요.</b> 이전 버전의 빠른 팩 버튼으로 더한 값과 직접 입력한 보유량을 구분할 수 없어 그대로 보존했습니다.</p>
        <div>
          <button type="button" class="ghost-btn" id="calc-legacy-keep">현재 보유값으로 확인</button>
          <button type="button" class="ghost-btn danger-btn" id="calc-legacy-clear">달빛 0으로 초기화</button>
        </div>
      </div>` : ''}
    </fieldset>

    <fieldset class="calc-section purchase-planner" aria-describedby="purchase-source">
      <legend>충전 계획</legend>
      <p class="pity-note purchase-source" id="purchase-source">한국 공식 가격 · ${LUNITE_PRICE_CHECKED.replaceAll('-', '.')} 확인. 플랫폼에 따라 결제액이 다릅니다.</p>
      <div class="purchase-controls">
        <label for="calc-platform">가격 기준
          <select id="calc-platform">${platformOptions}</select>
        </label>
        <label for="calc-pack">달빛 팩
          <select id="calc-pack">${packOptions}</select>
        </label>
      </div>
      <label class="purchase-first" for="calc-first">
        <input type="checkbox" id="calc-first" ${selectedFirst ? 'checked' : ''} ${selectedFirstUsed ? 'disabled' : ''} aria-describedby="purchase-first-note">
        <span>이 팩의 첫 충전 보너스 적용</span>
      </label>
      <p class="pity-note" id="purchase-first-note">${selectedFirstUsed ? '이 계획에서 이미 한 번 적용했습니다.' : '계정에 해당 팩의 보너스가 남아 있을 때만 선택하세요. 팩별 1회입니다.'}</p>
      <div class="purchase-preview" aria-live="polite">
        <span>${selectedFirst ? '첫 충전' : '이후 구매'}</span>
        <b>₩${selectedPrice.toLocaleString()} → ${selectedAmount.toLocaleString()} 달빛 → ${pullBreakdown(selectedAmount)}</b>
      </div>
      <button type="button" class="ghost-btn purchase-add" id="calc-add-purchase">구매 계획에 추가</button>

      <div class="purchase-summary" role="status" aria-live="polite">
        <div><span>예상 결제액</span><b>₩${purchaseTotals.won.toLocaleString()}</b></div>
        <div><span>충전으로 추가</span><b>${purchaseTotals.lunite.toLocaleString()} 달빛</b></div>
      </div>
      ${c.purchases.length ? `
      <ol class="purchase-list">${purchaseRows}</ol>
      <button type="button" class="link-btn danger-text purchase-clear" id="calc-clear-purchases">충전 계획 전체 삭제</button>` : '<p class="pity-note purchase-empty">아직 추가한 구매 계획이 없습니다.</p>'}
    </fieldset>

    <div class="calc-result" id="calc-result" role="status" aria-live="polite">${calculatorResultMarkup(c)}</div>
    ${state.schedules.length ? `
    <div class="calc-apply">
      <select id="calc-schedule" aria-label="계산 결과를 반영할 일정">${schedOpts}</select>
      <button class="ghost-btn" id="calc-apply-btn">일정에 반영</button>
    </div>` : '<p class="pity-note">픽업 일정을 추가하면 계산 결과를 일정 게이지에 바로 반영할 수 있어요.</p>'}
    <details class="pack-details">
      <summary>팩 가격·보너스 비교</summary>
      <div class="pack-table-wrap" role="region" tabindex="0" aria-label="플랫폼별 달빛 팩 가격과 보너스 비교표">
        <table class="banner-table">
          <caption class="sr-only">플랫폼별 달빛 팩 가격과 일반·첫 충전 지급량</caption>
          <thead><tr><th scope="col">팩</th><th scope="col">쿠로 공시</th><th scope="col">PS5</th><th scope="col">이후 구매</th><th scope="col">첫 충전</th></tr></thead>
          <tbody>${LUNITE_PACKS.map(pack => {
            const regular = pack.base + pack.bonus;
            const first = pack.base * 2;
            return `<tr>
              <td>${pack.base.toLocaleString()}</td>
              <td>₩${pack.price.toLocaleString()}</td>
              <td>₩${pack.psPrice.toLocaleString()}</td>
              <td>${regular.toLocaleString()} <small>${pullBreakdown(regular)}</small></td>
              <td>${first.toLocaleString()} <small>${pullBreakdown(first)}</small></td>
            </tr>`;
          }).join('')}</tbody>
        </table>
      </div>
      <p class="pity-note">가격·보너스는 쿠로게임즈 한국 상품 정보와 PlayStation 한국 스토어 기준입니다. 실제 결제 전 게임 또는 스토어 결제 화면의 금액과 보너스를 최종 확인하세요.</p>
    </details>
  </div>`;
  if (focusId) document.getElementById(focusId)?.focus?.();
}

document.getElementById('pity-calc').addEventListener('click', e => {
  const pityBtn = e.target.closest('[data-pity]');
  if (pityBtn) {
    const [kind, act] = pityBtn.dataset.pity.split(':');
    const groupId = kind === 'char' ? state.pity.selectedCharGroup : state.pity.selectedWeaponGroup;
    const group = ensurePityGroup(kind, groupId);
    group.effectOwner = null;
    if (kind === 'char') {
      if (act === 'reset') { group.count = 0; group.guaranteed = false; }
      else group.count = Math.min(GACHA.HARD - 1, group.count + +act);
    } else {
      group.count = act === 'reset' ? 0 : Math.min(GACHA.WEAPON_MAX - 1, group.count + +act);
    }
    save(); renderPityCalc();
    return;
  }
  if (e.target.closest('#pity-guaranteed')) {
    const group = ensurePityGroup('char', state.pity.selectedCharGroup);
    group.guaranteed = !group.guaranteed;
    group.effectOwner = null;
    save(); renderPityCalc();
    return;
  }
  if (e.target.closest('#calc-add-purchase')) {
    const result = addSelectedLunitePurchase();
    if (!result.ok) {
      if (result.reason === 'limit') toast('충전 계획은 최대 100개까지 추가할 수 있어요');
      else toast('같은 팩의 첫 충전 보너스는 한 번만 적용할 수 있어요');
      save(); renderPityCalc('calc-add-purchase');
      return;
    }
    save(); renderPityCalc('calc-add-purchase');
    toast(`₩${lunitePurchasePrice(result.purchase).toLocaleString()} 구매 계획을 추가했어요`);
    return;
  }
  const removePurchase = e.target.closest('[data-remove-purchase]');
  if (removePurchase) {
    const index = Number(removePurchase.dataset.removePurchase);
    if (Number.isInteger(index) && index >= 0 && index < state.calc.purchases.length) {
      state.calc.purchases.splice(index, 1);
      state.calc.purchaseFirst = false;
      const nextIndex = Math.min(index, state.calc.purchases.length - 1);
      const nextFocus = nextIndex >= 0 ? `calc-remove-purchase-${nextIndex}` : 'calc-add-purchase';
      save(); renderPityCalc(nextFocus);
    }
    return;
  }
  if (e.target.closest('#calc-clear-purchases')) {
    state.calc.purchases = [];
    state.calc.purchaseFirst = false;
    save(); renderPityCalc('calc-add-purchase');
    return;
  }
  if (e.target.closest('#calc-legacy-keep')) {
    state.calc.legacyLuniteReview = false;
    save(); renderPityCalc('calc-lunite');
    toast('현재 달빛을 보유값으로 확인했어요');
    return;
  }
  if (e.target.closest('#calc-legacy-clear')) {
    if (!confirm('기존 달빛 값을 0으로 초기화할까요?')) return;
    state.calc.lunite = 0;
    state.calc.legacyLuniteReview = false;
    save(); renderPityCalc('calc-lunite');
    toast('기존 달빛 값을 0으로 초기화했어요');
    return;
  }
  if (e.target.closest('#calc-apply-btn')) {
    const sel = document.getElementById('calc-schedule');
    const s = state.schedules.find(x => x.id === sel.value);
    if (!s) return;
    const pulls = calculatorPullsForSchedule(s);
    s.saved = pulls;
    s.effectOwner = null;
    save(); renderSchedules(); renderPityCalc();
    toast(`일정의 모아둔 뽑기를 ${pulls}뽑으로 반영했어요`);
  }
});

document.getElementById('pity-calc').addEventListener('input', e => {
  updateCalcValueInput(e.target);
});

document.getElementById('pity-calc').addEventListener('change', e => {
  const id = e.target.id;
  const v = Math.max(0, +e.target.value || 0);
  if (updateCalcValueInput(e.target, { commit: true })) return;
  if (id === 'pity-char-group' && pityGroupIds('char').includes(e.target.value)) {
    state.pity.selectedCharGroup = e.target.value;
  } else if (id === 'pity-weapon-group' && pityGroupIds('weapon').includes(e.target.value)) {
    state.pity.selectedWeaponGroup = e.target.value;
  } else if (id === 'pity-char-count') {
    const group = ensurePityGroup('char', state.pity.selectedCharGroup);
    group.count = Math.min(GACHA.HARD - 1, v);
    group.effectOwner = null;
  } else if (id === 'pity-weapon-count') {
    const group = ensurePityGroup('weapon', state.pity.selectedWeaponGroup);
    group.count = Math.min(GACHA.WEAPON_MAX - 1, v);
    group.effectOwner = null;
  }
  else if (id === 'calc-platform' && LUNITE_PLATFORM_IDS.has(e.target.value)) {
    state.calc.purchasePlatform = e.target.value;
  }
  else if (id === 'calc-pack' && LUNITE_PACK_BASES.has(Number(e.target.value))) {
    state.calc.purchasePack = Number(e.target.value);
    state.calc.purchaseFirst = false;
  }
  else if (id === 'calc-first') {
    const firstUsed = state.calc.purchases.some(purchase => purchase.first && purchase.base === state.calc.purchasePack);
    state.calc.purchaseFirst = e.target.checked === true && !firstUsed;
  }
  else return;
  const restoreFocus = ['calc-platform', 'calc-pack', 'calc-first'].includes(id) ? id : '';
  save(); renderPityCalc(restoreFocus);
});

// 진행 중인 배너 기록만 해당 천장 그룹과 겹치는 일정을 갱신합니다.
function applyRecordSideEffects(rec) {
  const explicitSchedule = rec.scheduleId
    ? state.schedules.find(s => s.id === rec.scheduleId) : null;
  const referencedBanner = findBannerBySeason(rec.season);
  const banner = resolveActiveBannerForRecord(rec, explicitSchedule);
  if (!banner) {
    return referencedBanner && !bannerIsActive(referencedBanner)
      ? ' (과거·예정 배너라 현재 천장과 일정은 유지)'
      : ' (현재 배너와 기록 대상을 확인할 수 없어 천장과 일정은 유지)';
  }

  const notes = [];
  const groupId = bannerPityGroup(banner, rec.type);
  const group = ensurePityGroup(rec.type, groupId);
  const beforePity = {
    count: group.count,
    guaranteed: rec.type === 'char' && group.guaranteed === true,
    effectOwner: group.effectOwner || null,
  };
  const afterPity = {
    count: 0,
    guaranteed: rec.type === 'char' && rec.lost === true,
  };
  rec.effects = {
    pity: { type: rec.type, groupId, before: beforePity, after: afterPity },
  };
  group.count = afterPity.count;
  if (rec.type === 'char') group.guaranteed = afterPity.guaranteed;
  group.effectOwner = rec.id;
  if (beforePity.count > 0 || beforePity.guaranteed !== afterPity.guaranteed) {
    notes.push(`${pityGroupLabel(rec.type, groupId)} 천장 갱신`);
  }
  if (rec.type === 'char') state.pity.selectedCharGroup = groupId;
  else state.pity.selectedWeaponGroup = groupId;

  if (rec.charId) {
    const schedules = state.schedules.filter(s =>
      s.charId === rec.charId &&
      scheduleStatus(s) === 'ongoing' &&
      s.start <= banner.end && banner.start <= s.end &&
      goalIncludesType(s.goal, rec.type) &&
      (!rec.scheduleId || s.id === rec.scheduleId)
    );
    if (schedules.length === 1 && schedules[0].saved > 0) {
      const sched = schedules[0];
      const before = sched.saved;
      sched.saved = Math.max(0, sched.saved - rec.pulls);
      rec.effects.schedule = {
        id: sched.id,
        before: { saved: before, effectOwner: sched.effectOwner || null },
        after: { saved: sched.saved },
      };
      sched.effectOwner = rec.id;
      notes.push(`일정 뽑기 ${before} → ${sched.saved}`);
    }
  }
  renderSchedules(); renderPityCalc();
  return notes.length ? ` (${notes.join(' · ')})` : '';
}

function revertRecordSideEffects(rec) {
  const notes = [];
  const pityEffect = rec.effects?.pity;
  if (pityEffect) {
    const group = ensurePityGroup(pityEffect.type, pityEffect.groupId);
    const unchanged = group.effectOwner === rec.id &&
      group.count === pityEffect.after.count &&
      (pityEffect.type !== 'char' || group.guaranteed === pityEffect.after.guaranteed);
    if (unchanged) {
      group.count = pityEffect.before.count;
      if (pityEffect.type === 'char') group.guaranteed = pityEffect.before.guaranteed;
      group.effectOwner = pityEffect.before.effectOwner;
      notes.push('천장 복원');
    } else {
      notes.push('이후 변경된 천장은 유지');
    }
  }
  const scheduleEffect = rec.effects?.schedule;
  if (scheduleEffect) {
    const schedule = state.schedules.find(s => s.id === scheduleEffect.id);
    if (schedule && schedule.effectOwner === rec.id && schedule.saved === scheduleEffect.after.saved) {
      schedule.saved = scheduleEffect.before.saved;
      schedule.effectOwner = scheduleEffect.before.effectOwner;
      notes.push('일정 뽑기 복원');
    } else {
      notes.push('이후 변경된 일정은 유지');
    }
  }
  return notes.length ? ` (${notes.join(' · ')})` : '';
}

// 오래된 기록을 먼저 삭제해도 최신 기록의 복원 체인이 끊기지 않게 이전 상태를 넘겨줍니다.
function rebaseRecordEffectsForDeletion(rec) {
  const sourcePity = rec.effects?.pity;
  const sourceSchedule = rec.effects?.schedule;
  state.records.forEach(other => {
    if (other.id === rec.id) return;
    const targetPity = other.effects?.pity;
    if (sourcePity && targetPity && targetPity.before.effectOwner === rec.id &&
        targetPity.type === sourcePity.type && targetPity.groupId === sourcePity.groupId) {
      targetPity.before = clone(sourcePity.before);
    }
    const targetSchedule = other.effects?.schedule;
    if (sourceSchedule && targetSchedule && targetSchedule.before.effectOwner === rec.id &&
        targetSchedule.id === sourceSchedule.id) {
      targetSchedule.before = clone(sourceSchedule.before);
    }
  });
}

/* ================================================================
   2. 파티 편성 (드래그 & 드롭)
   ================================================================ */

function partyRoleKey(character) {
  const role = String(character?.role || '');
  if (role.startsWith('힐러')) return 'healer';
  if (role.startsWith('서브딜러') || role.startsWith('오프필드')) return 'subdealer';
  if (role.startsWith('딜러') || role.startsWith('버스트 딜러') || role.startsWith('주인공')) return 'dealer';
  if (role.includes('힐') || role.includes('회복')) return 'healer';
  if (['서브딜러', '서포터', '버퍼', '탱커', '오프필드'].some(keyword => role.includes(keyword))) {
    return 'subdealer';
  }
  return 'dealer';
}

function partyRoleGroup(character) {
  return PARTY_ROLE_GROUPS.find(group => group.id === partyRoleKey(character)) || PARTY_ROLE_GROUPS[0];
}

function ignoredPartySlot(ignoreSlots, partyId, idx) {
  return ignoreSlots.some(slot => slot.partyId === partyId && slot.idx === idx);
}

function memberPlacementIssue(partyId, idx, charId, { ignoreSlots = [] } = {}) {
  if (!charId) return null;
  const party = state.parties.find(item => item.id === partyId);
  if (!party) return { code: 'missing-party', message: '파티를 찾을 수 없어요' };

  const sameParty = party.members.some((member, memberIdx) =>
    member === charId &&
    memberIdx !== idx &&
    !ignoredPartySlot(ignoreSlots, party.id, memberIdx));
  if (sameParty) {
    return { code: 'same-party', party, message: '현재 파티에 편성 중' };
  }

  if (!party.tag) {
    const otherParty = state.parties.find(item =>
      item.id !== party.id &&
      item.members.some((member, memberIdx) =>
        member === charId && !ignoredPartySlot(ignoreSlots, item.id, memberIdx)));
    if (otherParty) {
      return {
        code: 'other-party',
        party: otherParty,
        message: `${otherParty.name} 편성 중`,
      };
    }
  }
  return null;
}

function generalModeConflicts(party) {
  if (!party) return [];
  return [...new Set(party.members.filter(Boolean))].filter(charId =>
    state.parties.some(item =>
      item.id !== party.id &&
      item.members.includes(charId)));
}

function existingGeneralPartyConflicts(party) {
  if (!party || party.tag) return [];
  return [...new Set(party.members.filter(Boolean))].filter(charId =>
    state.parties.some(item =>
      item.id !== party.id &&
      !item.tag &&
      item.members.includes(charId)));
}

function placementToast(issue) {
  if (!issue) return '';
  if (issue.code === 'same-party') return '이미 이 파티에 있는 캐릭터예요';
  if (issue.code === 'other-party') {
    return `일반 파티에서는 "${issue.party.name}"과 같은 캐릭터를 쓸 수 없어요`;
  }
  return issue.message;
}

function renderRosterStrip() {
  const strip = document.getElementById('roster-strip');
  const owned = allChars().filter(c => isOwned(c.id));
  if (!owned.length) {
    strip.innerHTML = `<div class="empty-note" style="border:none;width:100%">보유 캐릭터를 먼저 선택해 주세요.</div>`;
    return;
  }
  strip.innerHTML = PARTY_ROLE_GROUPS.map(group => {
    const characters = owned.filter(character => partyRoleKey(character) === group.id);
    return `
      <section class="roster-role-group" aria-labelledby="roster-role-${group.id}">
        <h3 id="roster-role-${group.id}">
          <span aria-hidden="true">${group.icon}</span> ${group.label}
          <span class="role-count">${characters.length}</span>
        </h3>
        <div class="roster-role-list">
          ${characters.length ? characters.map(character => `
            <div class="roster-chip" draggable="true" data-drag-char="${character.id}" title="${esc(character.role || group.label)}">
              ${avatarHTML(character)}
              <span class="nm">${esc(character.name)}</span>
            </div>`).join('') : '<span class="role-empty">보유 캐릭터 없음</span>'}
        </div>
      </section>`;
  }).join('');
}

function renderParties() {
  const wrap = document.getElementById('party-list');
  if (!state.parties.length) {
    wrap.innerHTML = `<div class="empty-note">등록된 파티가 없습니다.</div>`;
    return;
  }
  wrap.innerHTML = state.parties.map(p => {
    const conflicts = existingGeneralPartyConflicts(p);
    const modeText = p.tag
      ? '콘텐츠 · 중복 편성 가능'
      : conflicts.length
        ? '일반 파티 · 기존 중복 캐릭터를 빼 주세요'
        : '일반 · 중복 편성 불가';
    return `
    <div class="party-card ${conflicts.length ? 'has-conflict' : ''}" data-party="${p.id}">
      <div class="party-head">
        <input class="party-name" value="${esc(p.name)}" maxlength="16" data-party-name="${p.id}" aria-label="${esc(p.name)} 이름">
        <select class="party-tag" data-party-tag="${p.id}" title="콘텐츠를 선택하면 다른 파티와 캐릭터를 중복 편성할 수 있어요" aria-label="${esc(p.name)} 콘텐츠 선택">
          <option value="">일반 파티</option>
          ${state.contents.map(c => `<option value="${c.id}" ${p.tag === c.id ? 'selected' : ''}>${esc(c.icon || '')} ${esc(c.name)}</option>`).join('')}
        </select>
        <button class="icon-btn danger-btn" data-del-party="${p.id}" title="파티 삭제" aria-label="${esc(p.name)} 삭제">✕</button>
      </div>
      <p class="party-mode-note ${conflicts.length ? 'conflict' : p.tag ? 'content-mode' : ''}">
        <span aria-hidden="true">${p.tag ? '↻' : conflicts.length ? '!' : '🔒'}</span> ${modeText}
      </p>
      <div class="party-slots">
        ${p.members.map((m, i) => {
          const ch = m ? charById(m) : null;
          if (ch) {
            return `<div class="party-slot filled" draggable="true" data-slot data-party-id="${p.id}" data-idx="${i}" data-drag-char="${ch.id}" role="group" aria-label="${esc(p.name)} ${i + 1}번 슬롯, ${esc(ch.name)}">
              ${avatarHTML(ch)}
              <span class="nm">${esc(ch.name)}</span>
              <button class="slot-remove" data-remove-member title="빼기" aria-label="${esc(p.name)}에서 ${esc(ch.name)} 빼기">✕</button>
            </div>`;
          }
          return `<button type="button" class="party-slot" data-slot data-party-id="${p.id}" data-idx="${i}" aria-label="${esc(p.name)} ${i + 1}번 빈 슬롯에 캐릭터 추가">
            <span class="plus">＋</span><span>캐릭터 추가</span>
          </button>`;
        }).join('')}
      </div>
    </div>`;
  }).join('');
}

document.getElementById('add-party-btn').addEventListener('click', () => {
  state.parties.push({ id: uid(), name: `파티 ${state.parties.length + 1}`, members: [null, null, null], tag: '' });
  save(); renderParties();
});

const partyList = document.getElementById('party-list');

partyList.addEventListener('click', e => {
  const del = e.target.closest('[data-del-party]');
  if (del) {
    const target = state.parties.find(p => p.id === del.dataset.delParty);
    if (!target || !confirm(`"${target.name}" 파티를 삭제할까요?`)) return;
    state.parties = state.parties.filter(p => p.id !== del.dataset.delParty);
    save(); renderParties(); renderContents();
    return;
  }
  const rm = e.target.closest('[data-remove-member]');
  if (rm) {
    const slot = rm.closest('[data-slot]');
    setMember(slot.dataset.partyId, +slot.dataset.idx, null);
    return;
  }
  const slot = e.target.closest('[data-slot]');
  if (slot && !slot.classList.contains('filled')) {
    openPicker(slot.dataset.partyId, +slot.dataset.idx);
  }
});

partyList.addEventListener('change', e => {
  const input = e.target.closest('[data-party-name]');
  if (input) {
    const p = state.parties.find(x => x.id === input.dataset.partyName);
    p.name = input.value.trim() || p.name;
    save(); renderContents(); renderParties();
    return;
  }
  const tagSel = e.target.closest('[data-party-tag]');
  if (tagSel) {
    const p = state.parties.find(x => x.id === tagSel.dataset.partyTag);
    if (!p) return;
    const nextTag = tagSel.value;
    if (!nextTag && p.tag && generalModeConflicts(p).length) {
      const names = generalModeConflicts(p)
        .map(charId => charById(charId)?.name)
        .filter(Boolean)
        .join(', ');
      tagSel.value = p.tag;
      toast(`${names || '중복 캐릭터'}를 다른 일반 파티에서 먼저 빼 주세요`);
      return;
    }
    p.tag = nextTag;
    save(); renderContents(); renderParties();
    const ct = state.contents.find(c => c.id === nextTag);
    if (ct) toast(`"${p.name}" 파티를 ${ct.name}에 연결했어요`);
    else toast(`"${p.name}" 파티를 일반 파티로 변경했어요`);
  }
});

function setMember(partyId, idx, charId, { silent = false } = {}) {
  const p = state.parties.find(x => x.id === partyId);
  if (!p) return false;
  const issue = memberPlacementIssue(partyId, idx, charId);
  if (issue) {
    if (!silent) toast(placementToast(issue));
    return false;
  }
  p.members[idx] = charId;
  save(); renderParties(); renderContents();
  return true;
}

/* ----- 드래그 & 드롭 ----- */

let dragData = null; // {charId, fromParty, fromIdx}

document.addEventListener('dragstart', e => {
  const el = e.target.closest('[data-drag-char]');
  if (!el) return;
  dragData = {
    charId: el.dataset.dragChar,
    fromParty: el.dataset.partyId || null,
    fromIdx: el.dataset.idx != null ? +el.dataset.idx : null,
  };
  e.dataTransfer.setData('text/plain', el.dataset.dragChar);
  e.dataTransfer.effectAllowed = 'move';
});

document.addEventListener('dragover', e => {
  const slot = e.target.closest('[data-slot]');
  if (slot && dragData) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    slot.classList.add('drag-over');
  }
});

document.addEventListener('dragleave', e => {
  const slot = e.target.closest('[data-slot]');
  if (slot) slot.classList.remove('drag-over');
});

document.addEventListener('drop', e => {
  const slot = e.target.closest('[data-slot]');
  if (!slot || !dragData) return;
  e.preventDefault();
  slot.classList.remove('drag-over');

  const toParty = slot.dataset.partyId;
  const toIdx = +slot.dataset.idx;
  const { charId, fromParty, fromIdx } = dragData;
  dragData = null;

  const pTo = state.parties.find(x => x.id === toParty);
  if (!pTo) return;

  // 같은 슬롯이면 무시
  if (fromParty === toParty && fromIdx === toIdx) return;

  const displaced = pTo.members[toIdx]; // 대상 슬롯에 있던 캐릭터

  if (fromParty) {
    // 파티 내/파티 간 이동: 스왑 처리
    const pFrom = state.parties.find(x => x.id === fromParty);
    if (!pFrom) return;
    if (pFrom.members[fromIdx] !== charId) return;
    if (fromParty === toParty) {
      pTo.members[fromIdx] = displaced ?? null;
      pTo.members[toIdx] = charId;
    } else {
      const ignoreSource = [{ partyId: fromParty, idx: fromIdx }];
      const targetIssue = memberPlacementIssue(toParty, toIdx, charId, { ignoreSlots: ignoreSource });
      if (targetIssue) {
        toast(placementToast(targetIssue));
        return;
      }
      const sourceIssue = displaced
        ? memberPlacementIssue(fromParty, fromIdx, displaced, {
          ignoreSlots: [{ partyId: toParty, idx: toIdx }],
        })
        : null;
      if (sourceIssue) {
        toast(`교환할 수 없어요: ${placementToast(sourceIssue)}`);
        return;
      }
      pFrom.members[fromIdx] = displaced ?? null;
      pTo.members[toIdx] = charId;
    }
    save(); renderParties(); renderContents();
  } else {
    // 로스터에서 추가
    setMember(toParty, toIdx, charId);
  }
});

/* ----- 클릭으로 추가 (모달 피커) ----- */

let pickerTarget = null;

function openPicker(partyId, idx) {
  pickerTarget = { partyId, idx };
  const party = state.parties.find(p => p.id === partyId);
  if (!party) return;
  const grid = document.getElementById('picker-grid');
  const owned = allChars().filter(c => isOwned(c.id));
  const cell = character => {
    const issue = memberPlacementIssue(partyId, idx, character.id);
    const group = partyRoleGroup(character);
    const ariaLabel = issue
      ? `${character.name}, 선택 불가: ${issue.message}`
      : `${character.name}, ${group.label}로 선택`;
    return `
      <button type="button" class="picker-cell" data-pick="${character.id}" ${issue ? 'disabled' : ''}
        aria-label="${esc(ariaLabel)}"
        title="${esc(issue?.message || character.role || group.label)}">
        ${avatarHTML(character, { small: false, gray: Boolean(issue) })}
        <span class="nm">${esc(character.name)}</span>
        ${issue ? `<span class="picker-state">${esc(issue.message)}</span>` : ''}
      </button>`;
  };
  grid.innerHTML = owned.length
    ? PARTY_ROLE_GROUPS.map(group => {
      const characters = owned.filter(character => partyRoleKey(character) === group.id);
      return `
        <section class="picker-role-group" aria-labelledby="picker-role-${group.id}">
          <div class="picker-role-head">
            <h4 id="picker-role-${group.id}"><span aria-hidden="true">${group.icon}</span> ${group.label}</h4>
            <span>${characters.length}명</span>
          </div>
          <div class="picker-role-list">
            ${characters.length ? characters.map(cell).join('') : '<p class="picker-role-empty">보유 캐릭터가 없어요.</p>'}
          </div>
        </section>`;
    }).join('')
    : '<div class="empty-note">보유 캐릭터가 없어요. 보유 캐릭터 탭에서 먼저 등록해 주세요.</div>';
  document.getElementById('picker-modal-title').textContent = `${party.name} · ${idx + 1}번 슬롯`;
  document.getElementById('picker-note').textContent = party.tag
    ? '콘텐츠 파티는 다른 파티에서 사용 중인 캐릭터도 선택할 수 있어요. 같은 파티 안에서는 중복할 수 없습니다.'
    : '일반 파티는 다른 모든 파티에서 사용 중인 캐릭터를 선택할 수 없습니다. 콘텐츠를 선택한 파티만 중복 편성이 가능합니다.';
  document.getElementById('picker-modal').showModal();
}

document.getElementById('picker-grid').addEventListener('click', e => {
  const btn = e.target.closest('[data-pick]');
  if (!btn || !pickerTarget) return;
  if (setMember(pickerTarget.partyId, pickerTarget.idx, btn.dataset.pick)) {
    document.getElementById('picker-modal').close();
  }
});

/* ================================================================
   3. 보유 캐릭터
   ================================================================ */

let rosterFilter = 'all';

function characterMatchesSearch(character, query) {
  const normalize = value => String(value || '').normalize('NFKC').replace(/[\s·ㆍ]/g, '').toLocaleLowerCase();
  const search = normalize(query);
  return !search || [character.name, ...(OLD_NAME_ALIASES[character.name] || [])]
    .some(name => normalize(name).includes(search));
}

function renderRoster() {
  const grid = document.getElementById('roster-grid');
  const chars = allChars();
  const query = document.getElementById('roster-search')?.value || '';
  const groups = [
    { key: 'limited', title: '한정 5성' },
    { key: 'standard', title: '상시 5성' },
    { key: 'four', title: '4성' },
  ];

  const matchesGroup = c =>
    rosterFilter === 'all' ? true :
    rosterFilter === 'owned' ? isOwned(c.id) :
    c.group === rosterFilter;
  const matches = c => matchesGroup(c) && characterMatchesSearch(c, query);

  grid.innerHTML = groups.map(g => {
    const list = chars.filter(c => c.group === g.key && matches(c));
    if (!list.length) return '';
    return `<div class="group-title">${g.title}</div>
      <div class="char-grid">${list.map(c => `
        <div class="char-cell-wrap">
          <button type="button" class="char-cell ${isOwned(c.id) ? 'owned' : ''}" data-toggle-own="${c.id}" aria-pressed="${isOwned(c.id)}" aria-label="${esc(c.name)} 보유 상태 ${isOwned(c.id) ? '해제' : '등록'}">
            ${avatarHTML(c, { gray: !isOwned(c.id) })}
            <span class="nm">${esc(c.name)}</span>
            <span class="tag">${ELEMENTS[c.element]?.name ?? ''}${c.ver ? ' · ' + c.ver : ''}</span>
            ${c.announced ? `<span class="tag">출시 예정${validDate(c.releaseDate) ? ' · ' + esc(fmtShort(new Date(`${c.releaseDate}T00:00:00Z`))) : ''}</span>` : ''}
            <span class="owned-check">✔ 보유</span>
          </button>
          ${isOwned(c.id) ? `<button type="button" class="char-progress-btn" data-progress-char="${c.id}" aria-label="${esc(c.name)} 육성 현황">육성 ${Object.values(getCharacterProgress(c.id)).filter(Boolean).length}/4</button>` : ''}
          ${!state.customChars.some(x => x.id === c.id)
            ? `<button type="button" class="char-recommend-btn" data-recommend-char="${c.id}" aria-label="${esc(c.name)} 추천 파티">추천 파티</button>` : ''}
          ${state.customChars.some(x => x.id === c.id)
            ? `<button type="button" class="custom-char-delete" data-del-custom="${c.id}" aria-label="${esc(c.name)} 커스텀 캐릭터 삭제">삭제</button>` : ''}
        </div>`).join('')}
      </div>`;
  }).join('') || `<div class="empty-note">조건에 맞는 캐릭터가 없어요. 검색어를 지우거나 다른 필터를 선택해 주세요.</div>`;

  const total = chars.length;
  const ownedN = chars.filter(c => isOwned(c.id)).length;
  const visibleN = chars.filter(matches).length;
  document.getElementById('own-summary').textContent =
    `보유 ${ownedN} / ${total} · ${visibleN}명 표시`;
  if (typeof renderRecommendations === 'function') renderRecommendations();
  if (typeof renderCharacterProgress === 'function') renderCharacterProgress();
}

document.getElementById('roster-search')?.addEventListener('input', renderRoster);

document.getElementById('roster-grid').addEventListener('click', e => {
  const customDelete = e.target.closest('[data-del-custom]');
  if (customDelete) {
    const id = customDelete.dataset.delCustom;
    const character = state.customChars.find(c => c.id === id);
    if (!character || !confirm(`"${character.name}" 커스텀 캐릭터와 연결된 일정·기록을 모두 삭제할까요?`)) return;
    state.customChars = state.customChars.filter(c => c.id !== id);
    delete state.owned[id];
    delete state.matOverrides[id];
    delete state.characterProgress[id];
    state.schedules = state.schedules.filter(s => s.charId !== id);
    state.records = state.records.filter(r => r.charId !== id);
    state.parties.forEach(p => { p.members = p.members.map(m => m === id ? null : m); });
    save(); renderAll(); toast(`${character.name} 캐릭터를 삭제했어요`);
    return;
  }
  const cell = e.target.closest('[data-toggle-own]');
  if (!cell) return;
  const id = cell.dataset.toggleOwn;
  if (isOwned(id)) {
    const inParty = state.parties.some(p => p.members.includes(id));
    if (inParty && !confirm('보유를 해제하면 편성된 모든 파티에서도 빠집니다. 계속할까요?')) return;
    delete state.owned[id];
    // 파티에서도 제거
    state.parties.forEach(p => {
      p.members = p.members.map(m => (m === id ? null : m));
    });
  } else {
    state.owned[id] = true;
  }
  save(); renderRoster(); renderRosterStrip(); renderParties(); renderContents();
});

document.getElementById('roster-filter').addEventListener('click', e => {
  const chip = e.target.closest('.chip');
  if (!chip) return;
  rosterFilter = chip.dataset.filter;
  document.querySelectorAll('#roster-filter .chip').forEach(c => {
    const active = c === chip;
    c.classList.toggle('active', active);
    c.setAttribute('aria-pressed', String(active));
  });
  renderRoster();
});

/* ----- 커스텀 캐릭터 ----- */

document.getElementById('add-custom-btn').addEventListener('click', () => {
  document.getElementById('custom-form').reset();
  document.getElementById('custom-modal').showModal();
});

document.getElementById('custom-form').addEventListener('submit', e => {
  e.preventDefault();
  const name = document.getElementById('cus-name').value.trim();
  if (!name) return;
  const rarity = +document.getElementById('cus-rarity').value;
  state.customChars.push({
    id: uid(),
    name,
    rarity,
    element: document.getElementById('cus-element').value,
    role: document.getElementById('cus-role').value,
    group: rarity === 5 ? 'limited' : 'four',
  });
  save(); renderRoster(); renderRosterStrip();
  document.getElementById('custom-modal').close();
  toast(`${name} 캐릭터를 추가했어요`);
});

/* ================================================================
   4. 픽업 기록
   ================================================================ */

// 배너(페이즈) 식별 키 & 기록 시즌 매칭
function bannerKey(b) {
  return `${b.ver}-${b.phase}`;
}

// 이 배너에 귀속되는 시즌 이름들 (키 + 예전 "OO 픽업" 형식 + 개명 전 이름 호환)
function bannerSeasonNames(b) {
  const names = [bannerKey(b)];
  [...(b.pickup || []), ...(b.rerun || [])].forEach(id => {
    const c = charById(id);
    if (!c) return;
    [c.name, ...(OLD_NAME_ALIASES[c.name] || [])]
      .forEach(name => names.push(`${name} 픽업`));
  });
  return [...new Set(names)];
}

const ALL_BANNER_SEASONS = new Set(BANNERS.flatMap(b => (b.leaked || b.announced ? [] : bannerSeasonNames(b))));

function bcRecordRow(r) {
  const top = recordLuck(r);
  const g = luckGrade(top);
  const label = r.type === 'char'
    ? `<b>${esc(charById(r.charId)?.name ?? '?')}</b> · ${COPY_LABELS[r.copy] ?? '명함'}${r.lost ? ' · <span style="color:var(--serious)">픽뚫</span>' : ''}`
    : `<b>${esc(r.weaponName || '전무')}</b> · ${WEAPON_COPY_LABELS[r.copy] ?? '1개'}`;
  return `
  <div class="bc-rec">
    <span class="what">${label} · ${r.pulls}뽑</span>
    <span class="lk ${g.cls}"><span class="pct">상위 ${top.toFixed(1)}%</span></span>
    <button class="record-del" data-del-record="${r.id}" title="삭제" aria-label="${esc(r.type === 'char' ? (charById(r.charId)?.name || '캐릭터') : (r.weaponName || '전무'))} 기록 삭제">✕</button>
  </div>`;
}

let historyFilter = 'current';

function renderBannerCards(now = Date.now()) {
  const wrap = document.getElementById('banner-cards');
  const recordedBanners = new Set(state.records.map(record => findBannerBySeason(record.season)).filter(Boolean));
  const banners = [...BANNERS].reverse().filter(banner =>
    historyFilter === 'current' ? banner.leaked || bannerIsActive(banner, now) || bannerIsUpcoming(banner, now) :
    historyFilter === 'records' ? recordedBanners.has(banner) : true);
  if (historyFilter === 'current') banners.sort((a, b) => Number(bannerIsActive(b, now)) - Number(bannerIsActive(a, now)) ||
    bannerEndTime(a) - bannerEndTime(b));
  const filterLabels = { current: '현재 · 예고', records: '내 기록', all: '전체 픽업' };
  const status = document.getElementById('banner-filter-status');
  if (status) status.textContent = `${filterLabels[historyFilter]} · ${banners.length}개 픽업${historyFilter === 'records' ? ' · 기타 시즌 기록은 아래에서 확인하세요.' : ''}`;
  document.querySelectorAll('#history-filter [data-history-filter]').forEach(button => {
    const active = button.dataset.historyFilter === historyFilter;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  wrap.innerHTML = banners.map(b => {
    const key = bannerKey(b);
    const label = `Ver ${b.ver} · ${b.phase}`;

    if (b.announced) {
      const characters = [...(b.pickup || []), ...(b.rerun || [])].map(charById).filter(Boolean);
      const source = contentSourceUrl(b.sourceUrl);
      return `<div class="bc-card bc-announced" data-announced-banner="${esc(key)}">
        <div class="bc-head"><span class="pill copy">${esc(label)}</span><span class="badge soon">공식 예고</span>
          <span class="bc-dates">${validDate(b.start) ? esc(fmtDate(b.start)) + ' 예정' : '시작일 미공개'} · ${validDate(b.end) ? esc(fmtDate(b.end)) + ' 종료 예정' : '종료일 미공개'}</span></div>
        <div class="bc-chars">${characters.map(c => `<div class="bc-char">${avatarHTML(c, { small: true })}<span class="nm">${esc(c.name)}</span><span class="el">${(b.pickup || []).includes(c.id) ? '신규' : '복각'}</span></div>`).join('')}</div>
        ${b.note ? `<p class="bc-note">${esc(b.note)}</p>` : ''}
        ${source ? `<p class="bc-note"><a href="${esc(source)}" target="_blank" rel="noopener noreferrer">공식 공지</a></p>` : ''}
      </div>`;
    }

    // 일정·픽업 순서 미확정 배너는 예고 정보 카드로만 표시
    if (b.leaked) {
      return `
      <div class="bc-card bc-leak">
        <div class="bc-head">
          <span class="pill lost">${esc(label)}</span>
          <span class="bc-dates">일정 미정</span>
        </div>
        <div class="bc-empty" style="padding:14px 0">${(b.leakNames || []).map(esc).join(' · ')}</div>
        ${b.note ? `<p class="bc-note">⚠ ${esc(b.note)}</p>` : ''}
      </div>`;
    }

    const live = bannerIsActive(b, now);
    const upcoming = bannerIsUpcoming(b, now);
    const pickupChars = (b.pickup || []).map(charById).filter(Boolean);
    const rerunChars = (b.rerun || []).map(charById).filter(Boolean);
    const fourStarChars = (b.fourStars || []).map(charById).filter(Boolean);
    // 이름만 저장한 옛 기록은 기존 최초 배너에만 귀속해 복각 카드의 중복 표시를 막습니다.
    const recs = state.records.filter(r => findBannerBySeason(r.season) === b);

    // 대상 선택지: 신규 → 복각 → 전무(신규/복각 순)
    const allChars = [...pickupChars.map(c => ({ c, tag: '신규' })), ...rerunChars.map(c => ({ c, tag: '복각' }))];
    const targetOpts =
      allChars.map(({ c, tag }) => `<option value="char|${c.id}|${key}">${esc(c.name)} (${tag})</option>`).join('') +
      allChars.map(({ c }) => `<option value="weapon|${c.id}|${key}">${esc(c.name)} 전무${SIG_WEAPONS[c.id] ? ` · ${esc(SIG_WEAPONS[c.id])}` : ''}</option>`).join('');

    let luckFoot = `<div class="t"><span>이 시즌 내 운</span><b style="color:var(--muted)">기록 없음</b></div>`;
    if (recs.length) {
      const avg = recs.reduce((a, r) => a + recordLuck(r), 0) / recs.length;
      const g = luckGrade(avg);
      const pulls = recs.reduce((a, r) => a + r.pulls, 0);
      luckFoot = `
        <div class="t">
          <span>이 시즌 내 운 · ${recs.length}건 · ${pulls}뽑</span>
          <b class="${g.cls}"><span class="pct">평균 상위 ${avg.toFixed(1)}% (${g.label})</span></b>
        </div>
        <div class="luck-bar"><div class="fill" style="width:${(100 - avg).toFixed(1)}%"></div></div>`;
    }

    return `
    <div class="bc-card ${live ? 'bc-live' : ''}" ${upcoming ? 'data-upcoming-banner' : 'data-banner'}="${key}">
      <div class="bc-head">
        <span class="pill copy">${esc(label)}</span>
        ${live ? '<span class="badge live">진행 중</span>' : upcoming ? '<span class="badge soon">예정</span>' : ''}
        <span class="bc-dates">${esc(bannerPeriod(b))}</span>
      </div>
      ${pickupChars.length ? `
      <div class="bc-chars">
        ${pickupChars.map(c => `
        <div class="bc-char">
          ${avatarHTML(c)}
          <span class="nm">${esc(c.name)}</span>
          <span class="el"><span class="dot" style="background:${ELEMENTS[c.element].color}"></span>${ELEMENTS[c.element].name} · ${WEAPONS[c.weapon] ?? ''}</span>
        </div>`).join('')}
      </div>` : ''}
      ${rerunChars.length ? `
      <div class="bc-rerun">
        <span class="bc-rerun-lbl">복각</span>
        ${rerunChars.map(c => `
        <span class="bc-rerun-chip" title="${esc(c.name)}">
          ${avatarHTML(c, { small: true })}
          <span class="rn">${esc(c.name)}</span>
        </span>`).join('')}
      </div>` : ''}
      ${fourStarChars.length ? `
      <div class="bc-rerun">
        <span class="bc-rerun-lbl">4성 UP</span>
        ${fourStarChars.map(c => `
        <span class="bc-rerun-chip" title="${esc(c.name)}">
          ${avatarHTML(c, { small: true })}
          <span class="rn">${esc(c.name)}</span>
        </span>`).join('')}
      </div>` : ''}
      ${b.sourceUrl && featuredWeapons(b).length ? `<p class="bc-note"><b>5성 전무</b> ${esc(featuredWeapons(b).join(' · '))}</p>` : ''}
      ${b.fourStarWeapons ? `<p class="bc-note"><b>4성 무기</b> ${esc(b.fourStarWeapons.join(' · '))}</p>` : ''}
      ${b.note ? `<p class="bc-note">${esc(b.note)}</p>` : ''}
      ${b.sourceUrl ? `<p class="bc-note">${bannerSourceLink(b.sourceUrl)} ${bannerSourceLink(b.weaponSourceUrl, '공식 무기 공지')}</p>` : ''}
      ${recs.length || !upcoming ? `<div class="bc-records">
        ${recs.length ? recs.map(bcRecordRow).join('') : '<div class="bc-empty">기록 없음</div>'}
      </div>` : ''}
      ${upcoming ? '' : `
      <div class="bc-add">
        <select class="bc-target" aria-label="${esc(label)} 기록 대상">${targetOpts}</select>
        <select class="bc-copy" aria-label="${esc(label)} 획득 회차"></select>
        <input class="bc-pulls" type="number" min="1" max="${GACHA.CHAR_MAX}" placeholder="몇 뽑?" aria-label="${esc(label)} 소모한 뽑기 수">
        <label class="bc-lost"><input type="checkbox" class="bc-lost-chk"> 픽뚫</label>
        <button class="bc-save primary-btn" aria-label="${esc(label)} 뽑기 기록 저장">기록</button>
      </div>
      <div class="bc-luck">${luckFoot}</div>`}
    </div>`;
  }).join('') || `<div class="empty-note" style="grid-column:1/-1">${historyFilter === 'records'
    ? '아직 저장한 픽업 기록이 없어요. 현재 픽업이나 전체 목록에서 첫 기록을 남겨 보세요.'
    : '현재 진행 중이거나 예고된 픽업이 없어요. 전체 목록에서 지난 픽업을 확인할 수 있어요.'}</div>`;

  // 카드별 획득 회차 선택지 초기화
  wrap.querySelectorAll('.bc-card[data-banner]').forEach(card => refreshBcCopy(card));
}

document.getElementById('history-filter')?.addEventListener('click', event => {
  const button = event.target.closest('[data-history-filter]');
  if (!button || !['current', 'records', 'all'].includes(button.dataset.historyFilter)) return;
  historyFilter = button.dataset.historyFilter;
  renderBannerCards();
});

function refreshBcCopy(card) {
  const type = card.querySelector('.bc-target').value.split('|')[0];
  const labels = type === 'weapon' ? WEAPON_COPY_LABELS : COPY_LABELS;
  card.querySelector('.bc-copy').innerHTML = labels.map((l, i) => `<option value="${i}">${l}</option>`).join('');
  card.querySelector('.bc-lost').style.display = type === 'weapon' ? 'none' : '';
  card.querySelector('.bc-pulls').max = type === 'weapon' ? GACHA.WEAPON_MAX : GACHA.CHAR_MAX;
}

const bannerCardsEl = document.getElementById('banner-cards');

bannerCardsEl.addEventListener('change', e => {
  if (e.target.classList.contains('bc-target')) refreshBcCopy(e.target.closest('.bc-card'));
});

bannerCardsEl.addEventListener('click', e => {
  const btn = e.target.closest('.bc-save');
  if (!btn) return;
  const card = btn.closest('.bc-card');
  const [type, charId, season] = card.querySelector('.bc-target').value.split('|');
  const pulls = +card.querySelector('.bc-pulls').value;
  const maxP = type === 'weapon' ? GACHA.WEAPON_MAX : GACHA.CHAR_MAX;
  if (!pulls || pulls < 1 || pulls > maxP) {
    toast(`뽑기 수는 1~${maxP} 사이로 입력해주세요 (천장 ${maxP}뽑)`);
    return;
  }
  const rec = {
    id: uid(),
    season,
    type,
    charId,
    copy: +card.querySelector('.bc-copy').value,
    pulls,
    lost: type === 'char' && card.querySelector('.bc-lost-chk').checked,
  };
  if (type === 'char') {
    if (!rec.lost && !isOwned(charId)) {
      state.owned[charId] = true;
      renderRoster(); renderRosterStrip();
    }
  } else {
    const cname = charById(charId)?.name ?? '';
    rec.weaponName = SIG_WEAPONS[charId]
      ? `${cname} 전무 (${SIG_WEAPONS[charId]})`
      : `${cname} 전무`.trim();
  }
  state.records.push(rec);
  const extra = applyRecordSideEffects(rec);
  save(); renderRecords();
  const top = recordLuck(rec);
  toast(`기록 완료! 상위 ${top.toFixed(1)}%의 운이었어요${extra}`);
});

const CHAR_PMF = charPickupPmf();
const WEAPON_PMF = weaponPickupPmf();

function recordLuck(r) {
  const pmf = r.type === 'weapon' ? WEAPON_PMF : CHAR_PMF;
  return luckTopPercent(r.pulls, pmf);
}

function renderRecords() {
  const stats = document.getElementById('record-stats');
  const recs = state.records;

  // 통계 타일 (전체 기록 합산)
  if (!recs.length) {
    stats.innerHTML = `<div class="empty-note" style="grid-column:1/-1">픽업 카드에서 첫 뽑기 결과를 기록하면 통계가 표시돼요.</div>`;
  } else {
    const totalPulls = recs.reduce((a, r) => a + r.pulls, 0);
    const freePulls = BANNERS.reduce((sum, banner) => {
      if (!banner.freePulls) return sum;
      const seasons = new Set(bannerSeasonNames(banner));
      const used = recs.filter(r => r.type === 'char' && seasons.has(r.season))
        .reduce((n, r) => n + r.pulls, 0);
      return sum + Math.min(banner.freePulls, used);
    }, 0);
    const paidPulls = Math.max(0, totalPulls - freePulls);
    const avgLuck = recs.reduce((a, r) => a + recordLuck(r), 0) / recs.length;
    const grade = luckGrade(avgLuck);
    const charRecs = recs.filter(r => r.type === 'char');
    const weaponRecs = recs.filter(r => r.type === 'weapon');
    stats.innerHTML = `
      <div class="stat-tile"><div class="lbl">총 소모 뽑기</div><div class="val">${totalPulls.toLocaleString()}뽑</div><div class="sub">약 ${(paidPulls * ASTRITE_PER_PULL).toLocaleString()} 별의 소리${freePulls ? ` · 무료 ${freePulls}뽑 제외` : ''}</div></div>
      <div class="stat-tile"><div class="lbl">획득 기록</div><div class="val">${recs.length}건</div><div class="sub">캐릭터 ${charRecs.length} · 전무 ${weaponRecs.length}</div></div>
      <div class="stat-tile"><div class="lbl">평균 운 (상위 %)</div><div class="val">${avgLuck.toFixed(1)}%</div><div class="sub"><span class="${grade.cls}"><span class="grade">${grade.label}</span></span></div></div>
      <div class="stat-tile"><div class="lbl">픽뚫 횟수</div><div class="val">${charRecs.filter(r => r.lost).length}회</div><div class="sub">캐릭터 기록 기준</div></div>`;
  }

  renderBannerCards();

  // 기타 시즌 기록 (역대 배너 목록에 없는 시즌)
  const wrap = document.getElementById('record-list');
  const customs = recs.filter(r => !ALL_BANNER_SEASONS.has(r.season));
  if (!customs.length) {
    wrap.innerHTML = `<div class="empty-note">목록에 없는 시즌 기록은 [+ 직접 기록 추가]로 등록할 수 있어요.</div>`;
    return;
  }
  wrap.innerHTML = [...customs].reverse().map(r => {
    const top = recordLuck(r);
    const g = luckGrade(top);
    const ch = r.type === 'char' ? charById(r.charId) : null;
    const nameHtml = r.type === 'char'
      ? `${esc(ch ? ch.name : '?')} <span class="pill copy">${COPY_LABELS[r.copy] ?? '명함'}</span>${r.lost ? '<span class="pill lost">픽뚫</span>' : ''}`
      : `${esc(r.weaponName || '전무')} <span class="pill weapon">전무 ${WEAPON_COPY_LABELS[r.copy] ?? ''}</span>`;
    return `
    <div class="record-row">
      ${ch ? avatarHTML(ch, { small: true }) : `<span class="avatar small" style="--el:#7db3f0">武</span>`}
      <div class="what">
        <div class="title">${nameHtml}</div>
        <div class="meta">${esc(r.season)} · ${r.pulls}뽑 소모</div>
      </div>
      <div class="luck-badge ${g.cls}">
        <span class="pct">상위 ${top.toFixed(1)}%</span>
        <span class="grade">${g.label}</span>
      </div>
      <button class="record-del" data-del-record="${r.id}" title="기록 삭제" aria-label="${esc(r.type === 'char' ? (ch?.name || '캐릭터') : (r.weaponName || '전무'))} 기록 삭제">✕</button>
    </div>`;
  }).join('');
}

// 기록 삭제 — 배너 카드와 기타 목록 양쪽에서 동작
document.addEventListener('click', e => {
  const del = e.target.closest('[data-del-record]');
  if (!del) return;
  const record = state.records.find(r => r.id === del.dataset.delRecord);
  if (!record || !confirm('이 뽑기 기록을 삭제할까요? 자동 반영된 천장·일정도 가능한 범위에서 복원됩니다.')) return;
  rebaseRecordEffectsForDeletion(record);
  const extra = revertRecordSideEffects(record);
  state.records = state.records.filter(r => r.id !== del.dataset.delRecord);
  save(); renderRecords(); renderSchedules(); renderPityCalc(); toast(`기록을 삭제했어요${extra}`);
});

/* ----- 기록 추가 모달 ----- */

function refreshRecordFormOptions() {
  const bannerSel = document.getElementById('rec-banner');
  const opts = [...BANNERS].filter(b => !b.leaked && !b.announced && !bannerIsUpcoming(b)).reverse().map(b => {
    const names = (b.pickup || []).map(id => charById(id)?.name).filter(Boolean).join('/') || '복각';
    return `<option value="${esc(bannerKey(b))}">${b.ver} ${b.phase} · ${esc(names)}</option>`;
  });
  const scheduleOpts = state.schedules.map(s => {
    const c = charById(s.charId);
    const label = s.name || `${c ? c.name : '?'} 픽업`;
    return `<option value="schedule:${s.id}">내 일정 · ${esc(label)}</option>`;
  });
  bannerSel.innerHTML =
    scheduleOpts.join('') + opts.join('') +
    `<option value="__custom__">직접 입력...</option>`;

  const charSel = document.getElementById('rec-char');
  const fives = allChars().filter(c => c.rarity === 5);
  charSel.innerHTML = fives.map(c => `<option value="${c.id}">${esc(c.name)}${c.group === 'standard' ? ' (상시)' : ''}</option>`).join('');
}

function refreshCopyOptions() {
  const type = document.getElementById('rec-type').value;
  const copySel = document.getElementById('rec-copy');
  const labels = type === 'weapon' ? WEAPON_COPY_LABELS : COPY_LABELS;
  copySel.innerHTML = labels.map((l, i) => `<option value="${i}">${l}</option>`).join('');
  document.getElementById('rec-char-row').hidden = type === 'weapon';
  document.getElementById('rec-weapon-row').hidden = type !== 'weapon';
  document.getElementById('rec-lost-row').style.display = type === 'weapon' ? 'none' : '';
  document.getElementById('rec-pulls').max = type === 'weapon' ? GACHA.WEAPON_MAX : GACHA.CHAR_MAX;
}

document.getElementById('rec-type').addEventListener('change', refreshCopyOptions);

function syncRecordScheduleCharacter(value = document.getElementById('rec-banner').value) {
  document.getElementById('rec-banner-custom-row').hidden = value !== '__custom__';
  if (!value.startsWith('schedule:')) return;
  const schedule = state.schedules.find(s => s.id === value.slice('schedule:'.length));
  if (schedule) document.getElementById('rec-char').value = schedule.charId;
}

document.getElementById('rec-banner').addEventListener('change', e => {
  syncRecordScheduleCharacter(e.target.value);
});

document.getElementById('add-record-btn').addEventListener('click', () => {
  refreshRecordFormOptions();
  refreshCopyOptions();
  document.getElementById('record-form').reset();
  refreshCopyOptions();
  syncRecordScheduleCharacter();
  document.getElementById('record-modal').showModal();
});

document.getElementById('record-form').addEventListener('submit', e => {
  e.preventDefault();
  const type = document.getElementById('rec-type').value;
  let season = document.getElementById('rec-banner').value;
  let scheduleId = null;
  let linkedSchedule = null;
  if (season.startsWith('schedule:')) {
    scheduleId = season.slice('schedule:'.length);
    linkedSchedule = state.schedules.find(s => s.id === scheduleId);
    if (!linkedSchedule) { toast('연결된 일정을 찾을 수 없어요'); return; }
    season = linkedSchedule.name || `${charById(linkedSchedule.charId)?.name || '픽업'} 일정`;
  }
  if (season === '__custom__') {
    season = document.getElementById('rec-banner-custom').value.trim();
    if (!season) { toast('시즌 이름을 입력해주세요'); return; }
  }
  const pulls = +document.getElementById('rec-pulls').value;
  const maxP = type === 'weapon' ? GACHA.WEAPON_MAX : GACHA.CHAR_MAX;
  if (!pulls || pulls < 1 || pulls > maxP) {
    toast(`뽑기 수는 1~${maxP} 사이여야 해요 (천장 ${maxP}뽑)`);
    return;
  }
  const rec = {
    id: uid(),
    season,
    type,
    copy: +document.getElementById('rec-copy').value,
    pulls,
    lost: type === 'char' && document.getElementById('rec-lost').checked,
  };
  if (scheduleId) rec.scheduleId = scheduleId;
  if (type === 'char') {
    rec.charId = linkedSchedule?.charId || document.getElementById('rec-char').value;
    // 기록한 캐릭터는 자동으로 보유 처리
    if (!isOwned(rec.charId)) {
      state.owned[rec.charId] = true;
      renderRoster(); renderRosterStrip();
    }
  } else {
    rec.weaponName = document.getElementById('rec-weapon-name').value.trim() || '픽업 전무';
    if (linkedSchedule) rec.charId = linkedSchedule.charId;
  }
  state.records.push(rec);
  const extra = applyRecordSideEffects(rec);
  save(); renderRecords();
  document.getElementById('record-modal').close();
  const top = recordLuck(rec);
  toast(`기록 완료! 이번 뽑기는 상위 ${top.toFixed(1)}%의 운이었어요${extra}`);
});

/* ================================================================
   4.5 엔드 컨텐츠 (탑 / 해역 / 매트릭스)
   ================================================================ */

// 일정은 일자 단위 예상치이며, 저장된 버프의 적용 기간과 별도로 계산합니다.
function contentToday(now = Date.now()) {
  return new Date(now + 9 * 3600000).toISOString().slice(0, 10);
}

function cycleInfo(c, date = contentToday()) {
  const end = contentDateEnd(c.start, c.period);
  if (!end || !validDate(date)) return { valid: false };
  const t = new Date(`${date}T00:00:00Z`);
  const start = new Date(`${c.start}T00:00:00Z`);
  const period = Number(c.period);
  const dayMs = 86400000;
  let cycleStart;
  if (t < start) {
    cycleStart = start; // 아직 첫 주기 전 — 시작일까지 카운트
    return { valid: true, start, end: new Date(`${end}T00:00:00Z`), next: start,
      left: Math.round((start - t) / dayMs), progress: 0, upcoming: true };
  }
  const elapsed = Math.floor((t - start) / dayMs);
  const into = elapsed % period;
  cycleStart = new Date(start.getTime() + (elapsed - into) * dayMs);
  const next = new Date(cycleStart.getTime() + period * dayMs);
  return { valid: true, start: cycleStart, end: next, next, left: period - into, progress: into / period, upcoming: false };
}

function fmtShort(d) {
  return `${d.getUTCMonth() + 1}/${d.getUTCDate()}`;
}

function contentDataInfo(c, date = contentToday()) {
  const start = hasOwn(c, 'dataStart') ? c.dataStart : c.start;
  const end = hasOwn(c, 'dataEnd') ? c.dataEnd : contentDateEnd(start, c.period);
  const valid = validDate(date) && validDate(start) && validDate(end) && end > start;
  const expired = valid && date >= end;
  const upcoming = valid && date < start;
  const managedStatus = managedContentStatus(c);
  const official = managedStatus === 'official';
  const corroborated = managedStatus === 'corroborated';
  const custom = c.dataStatus === 'custom' || ['official', 'corroborated'].includes(c.dataStatus) && !managedStatus;
  const current = (official || corroborated) && valid && !expired && !upcoming;
  const label = !valid ? '자료 적용 기간 확인 필요'
    : expired ? (custom ? '이전 주기 사용자 자료' : corroborated ? '이전 주기 교차 확인 자료 · 비공식' : '이전 주기 자료')
    : custom ? (upcoming ? '예정 주기 사용자 자료' : '사용자 입력 자료')
    : official ? (upcoming ? '예정 주기 공식 자료' : '현재 주기 공식 자료')
    : corroborated ? (upcoming ? '예정 주기 교차 확인 자료 · 비공식' : '교차 확인 자료 · 비공식')
    : upcoming ? '예정 자료 · 확인 필요' : '최신 정보 확인 필요';
  const note = expired ? '저장된 버프·등장 몹의 적용 기간이 지났습니다. 최신 정보 확인이 필요합니다.'
    : !valid ? '자료 날짜가 올바르지 않아 현재 적용 여부를 판단할 수 없습니다.'
    : custom ? '직접 수정한 자료입니다. 공식 최신 정보와 다를 수 있습니다.'
    : corroborated ? '일정과 버프·등장 몹의 출처를 구분해 확인했습니다. 비공식 자료가 포함되어 있으므로 실제 내용은 게임 내에서 확인해 주세요.'
    : !official ? '저장된 버프·등장 몹의 공식 확인이 필요합니다.'
    : upcoming ? '아직 시작되지 않은 자료입니다.' : '아래 내용은 표시된 공식 자료의 적용 기간에 해당합니다.';
  return { start, end, valid, expired, upcoming, official, corroborated, custom, current, label, note };
}

function contentSourcesMarkup(c) {
  const sources = normalizeContentSources(c.sources);
  const def = CONTENT_DEFAULTS.find(item => item.id === c.id);
  const managedSources = normalizeContentSources(def?.sources);
  const links = sources.map(source => {
    const managed = managedSources.some(item => JSON.stringify(item) === JSON.stringify(source));
    const kind = managed ? (source.kind === 'official' ? '공식 출처' : '비공식 출처') : '사용자 참고 출처';
    return `<li><a href="${esc(source.url)}" target="_blank" rel="noopener noreferrer">${kind} · ${esc(source.label)}</a><small>확인 범위: ${esc(source.scope)}</small></li>`;
  });
  if (contentSourceUrl(c.sourceUrl) && !sources.some(source => source.url === c.sourceUrl)) {
    const label = c.sourceUrl === def?.sourceUrl ? '기존 자료 출처' : '사용자 참고 출처';
    links.push(`<li><a href="${esc(c.sourceUrl)}" target="_blank" rel="noopener noreferrer">${label}</a></li>`);
  }
  return links.length ? `<details class="ct-source-details"><summary>출처 ${links.length}개</summary><ul class="ct-sources">${links.join('')}</ul></details>` : '';
}

function renderContents() {
  const grid = document.getElementById('content-grid');
  grid.innerHTML = state.contents.map(c => {
    const info = cycleInfo(c);
    const data = contentDataInfo(c);
    const stages = (c.stages || []).map(s => `
      <div class="stage-row">
        <span class="sn">${esc(s.name)}</span>
        <span class="mobs">${s.mobs.split(',').map(m => m.trim()).filter(Boolean)
          .map(m => `<span class="mob-chip">${esc(m)}</span>`).join('')}</span>
      </div>`).join('');
    return `
    <div class="content-card">
      <div class="content-head">
        <span class="ct-icon">${esc(c.icon || '📌')}</span>
        <div class="t">
          <b>${esc(c.name)}</b>
          <small>${info.valid ? `${fmtShort(info.start)} ~ ${fmtShort(info.end)} · ${info.upcoming ? '예정' : '예상'} 주기` : '주기 날짜 확인 필요'}</small>
        </div>
        <button class="icon-btn" data-edit-content="${c.id}" aria-label="${esc(c.name)} 정보 수정">수정</button>
      </div>
      ${info.valid ? `<div class="reset-badge">
        <div class="dd ${info.left <= 3 ? 'soon-reset' : ''}">${info.upcoming ? '시작' : '교체'} D-${info.left}</div>
        <div class="sub">${fmtShort(info.next)} 예상 · KST 일자 기준</div>
        <div class="reset-bar"><div class="fill" style="width:${(info.progress * 100).toFixed(1)}%"></div></div>
      </div>` : ''}
      <div class="ct-data-status ${data.current ? data.corroborated ? 'corroborated' : 'verified' : 'needs-review'}">
        <strong>${esc(data.label)}</strong>
        ${!data.current ? `<p>${esc(data.note)}</p>` : ''}
        ${data.valid ? `<small>적용 ${esc(data.start)} ~ ${esc(data.end)}</small>` : ''}
        ${validDate(c.verifiedAt) ? `<small>${esc(c.verifiedAt)} 확인</small>` : ''}
        ${contentSourcesMarkup(c)}
      </div>
      ${data.expired ? '<details class="ct-archive"><summary>이전 주기 자료 보기</summary>' : ''}
      ${c.rules ? `<details class="ct-rules-details"><summary>규칙 · 확인 범위</summary><p class="ct-rules">${esc(c.rules)}</p></details>` : ''}
      <div class="ct-block">
        <h4>✨ ${data.current ? `현재 주기 버프${data.corroborated ? ' · 비공식' : ''}` : data.expired ? '이전 주기 버프' : data.upcoming ? '예정 자료의 버프' : '저장된 버프 · 확인 필요'}</h4>
        <div class="ct-buff">${esc(c.buff || '버프 미입력')}</div>
      </div>
      <details class="ct-block ct-monsters">
        <summary>${data.expired ? '이전 주기 등장 몹' : data.current ? `현재 주기 등장 몹${data.corroborated ? ' · 비공식' : ''}` : '저장된 등장 몹'} <span>${c.stages?.length || 0}개 구간</span></summary>
        ${stages || '<div class="empty-note" style="padding:14px">단계를 추가해 주세요</div>'}
      </details>
      ${data.expired ? '</details>' : ''}
      ${(() => {
        const linked = state.parties.filter(p => p.tag === c.id);
        if (!linked.length) return '';
        return `<div class="ct-block">
          <h4>🧑‍🤝‍🧑 연결된 파티</h4>
          ${linked.map(p => `
          <div class="ct-party">
            <span class="ct-party-nm">${esc(p.name)}</span>
            ${p.members.filter(Boolean).map(id => {
              const ch = charById(id);
              return ch ? avatarHTML(ch, { small: true }) : '';
            }).join('') || '<span class="pity-note">멤버 없음</span>'}
          </div>`).join('')}
        </div>`;
      })()}
    </div>`;
  }).join('');
}

let editingContentId = null;

document.getElementById('content-grid').addEventListener('click', e => {
  const btn = e.target.closest('[data-edit-content]');
  if (!btn) return;
  editingContentId = btn.dataset.editContent;
  const c = state.contents.find(x => x.id === editingContentId);
  document.getElementById('content-modal-title').textContent = `${c.name} — 정보 수정`;
  document.getElementById('ct-name').value = c.name;
  document.getElementById('ct-start').value = c.start;
  document.getElementById('ct-period').value = c.period;
  document.getElementById('ct-rules').value = c.rules || '';
  document.getElementById('ct-buff').value = c.buff || '';
  document.getElementById('ct-stages').value = (c.stages || []).map(s => `${s.name}: ${s.mobs}`).join('\n');
  document.getElementById('content-modal').showModal();
});

document.getElementById('content-form').addEventListener('submit', e => {
  e.preventDefault();
  const c = state.contents.find(x => x.id === editingContentId);
  if (!c) return;
  const start = document.getElementById('ct-start').value;
  const period = Number(document.getElementById('ct-period').value);
  if (!validDate(start) || !contentDateEnd(start, period)) {
    toast('올바른 시작일과 1~999일의 정수 주기를 입력해 주세요');
    return;
  }
  const previous = JSON.stringify([c.start, c.period, c.rules, c.buff, c.stages]);
  c.name = document.getElementById('ct-name').value.trim() || c.name;
  c.start = start;
  c.period = period;
  c.rules = document.getElementById('ct-rules').value.trim();
  c.buff = document.getElementById('ct-buff').value.trim();
  c.stages = document.getElementById('ct-stages').value.split('\n')
    .map(line => line.trim()).filter(Boolean)
    .map(line => {
      const i = line.indexOf(':');
      return i === -1
        ? { name: '단계', mobs: line }
        : { name: line.slice(0, i).trim(), mobs: line.slice(i + 1).trim() };
    });
  if (previous !== JSON.stringify([c.start, c.period, c.rules, c.buff, c.stages])) {
    Object.assign(c, { dataStart: c.start, dataEnd: contentDateEnd(c.start, c.period),
      dataStatus: 'custom', verifiedAt: '', sourceUrl: '', sources: [] });
  }
  save(); renderContents();
  document.getElementById('content-modal').close();
  toast('컨텐츠 정보를 저장했어요');
});

/* ================================================================
   4.6 캐릭터별 스킬 재료
   ================================================================ */

let selectedMatChar = null;

// 캐릭터의 재료 구성 (검증 데이터 + 사용자 수정 병합, 커스텀 캐릭터는 무기 기반 기본값)
function charMats(c) {
  const ov = state.matOverrides[c.id] || {};
  const base = CHAR_MATS[c.id] || [WEAPON_FORGE[c.weapon] || 'drip', 'whisperin', ''];
  return {
    forge: ov.forge || base[0],
    drop: ov.drop || base[1],
    weekly: ov.weekly !== undefined && ov.weekly !== '' ? ov.weekly : base[2],
  };
}

function renderMatStrip() {
  const strip = document.getElementById('mat-char-strip');
  const query = document.getElementById('material-search')?.value || '';
  strip.innerHTML = allChars().filter(character => characterMatchesSearch(character, query)).map(c => `
    <button class="mat-char ${selectedMatChar === c.id ? 'selected' : ''}" data-mat-char="${c.id}" aria-pressed="${selectedMatChar === c.id}">
      ${avatarHTML(c, { small: true })}
      <span class="nm">${esc(c.name)}</span>
    </button>`).join('') || '<div class="empty-note" style="grid-column:1/-1">검색 결과가 없어요. 캐릭터 이름을 다시 확인해 주세요.</div>';
}

document.getElementById('material-search')?.addEventListener('input', renderMatStrip);

function calculateProgressionWaveplates(character = {}) {
  const isRover = character?.id === 'rover';
  const totalCredits = ASC_TOTALS.levelCredits + ASC_TOTALS.credits + FORTE_TOTALS.credits;
  const forgeT1Equivalent = FORTE_TOTALS.forge.reduce((sum, count, tier) => sum + count * (3 ** tier), 0);
  const combinedEnemy = FORTE_TOTALS.drop.map((count, tier) => count + ASC_TOTALS.enemy[tier]);

  const expRuns = Math.ceil(ASC_TOTALS.exp / WAVEPLATE_FARMING.exp.reward);
  const forgeRuns = Math.ceil(forgeT1Equivalent / WAVEPLATE_FARMING.forge.t1Average);
  const bossRuns = isRover ? 0 : Math.ceil(ASC_TOTALS.boss / WAVEPLATE_FARMING.boss.average);
  const weeklyRuns = Math.ceil(FORTE_TOTALS.weekly / WAVEPLATE_FARMING.weekly.reward);
  const incidentalCredits =
    expRuns * WAVEPLATE_FARMING.exp.credits +
    forgeRuns * WAVEPLATE_FARMING.forge.credits +
    bossRuns * WAVEPLATE_FARMING.boss.credits +
    weeklyRuns * WAVEPLATE_FARMING.weekly.credits;
  const creditNeeded = Math.max(0, totalCredits - incidentalCredits);
  const creditRuns = Math.ceil(creditNeeded / WAVEPLATE_FARMING.credits.reward);

  const runs = { exp: expRuns, forge: forgeRuns, boss: bossRuns, weekly: weeklyRuns, credits: creditRuns };
  const waveplates = {
    exp: expRuns * WAVEPLATE_FARMING.exp.cost,
    forge: forgeRuns * WAVEPLATE_FARMING.forge.cost,
    boss: bossRuns * WAVEPLATE_FARMING.boss.cost,
    weekly: weeklyRuns * WAVEPLATE_FARMING.weekly.cost,
    credits: creditRuns * WAVEPLATE_FARMING.credits.cost,
  };
  const totalWaveplates = Object.values(waveplates).reduce((sum, value) => sum + value, 0);
  const bossRunRange = isRover ? [0, 0] : [
    Math.ceil(ASC_TOTALS.boss / WAVEPLATE_FARMING.boss.max),
    Math.ceil(ASC_TOTALS.boss / WAVEPLATE_FARMING.boss.min),
  ];

  return {
    isRover,
    totalCredits,
    combinedEnemy,
    forgeT1Equivalent,
    runs,
    waveplates,
    incidentalCredits,
    creditNeeded,
    totalWaveplates,
    days: totalWaveplates / WAVEPLATE_FARMING.perDay,
    bossRunRange,
    weeklyCycles: Math.ceil(weeklyRuns / WAVEPLATE_FARMING.weekly.claimsPerWeek),
  };
}

function renderMatDetail() {
  const wrap = document.getElementById('mat-detail');
  const c = selectedMatChar ? charById(selectedMatChar) : null;
  if (!c) {
    wrap.innerHTML = `<div class="empty-note mat-empty">위에서 캐릭터를 선택하면 스킬(포르테) 육성 재료가 표시돼요.</div>`;
    return;
  }
  const m = charMats(c);
  const forgeFam = FORGE_FAMILIES[m.forge];
  const dropFam = DROP_FAMILIES[m.drop];
  const asc = ASC_MATS[c.id] || [null, null];
  const progression = calculateProgressionWaveplates(c);
  const num = value => Number(value).toLocaleString('ko-KR');
  const days = progression.days.toFixed(1).replace(/\.0$/, '');
  const bossRange = progression.isRover ? '' :
    ` <small>(${progression.bossRunRange[0]}~${progression.bossRunRange[1]}회)</small>`;
  const bossWaveplateRange = progression.isRover ? '' :
    ` <small>(${num(progression.bossRunRange[0] * WAVEPLATE_FARMING.boss.cost)}~${num(progression.bossRunRange[1] * WAVEPLATE_FARMING.boss.cost)})</small>`;
  const tierRow = (label, i, cnt) => `
    <div class="mat-row">
      <span class="tier-dot" style="background:${TIER_COLORS[i]}">T${i + 1}</span>
      <span class="mn">${esc(label)}</span>
      <span class="cnt">×${cnt}</span>
    </div>`;
  wrap.innerHTML = `
  <div class="mat-detail-card">
    <div class="mat-detail-head">
      ${avatarHTML(c)}
      <div class="who">
        <b>${esc(c.name)}</b>
        <div class="chips">
          <span class="pill">${ELEMENTS[c.element]?.name ?? '?'}</span>
          <span class="pill">${WEAPONS[c.weapon] ?? '무기 미지정'}</span>
          <span class="pill copy">${c.rarity}성</span>
          ${c.role ? `<span class="pill">${esc(c.role)}</span>` : ''}
          ${c.ver ? `<span class="pill">Ver ${c.ver}</span>` : ''}
          ${c.announced ? '<span class="pill">출시 예정 · 공식 가이드</span>' : ''}
          ${SIG_WEAPONS[c.id] !== undefined ? `<span class="pill weapon">전무: ${SIG_WEAPONS[c.id] ? esc(SIG_WEAPONS[c.id]) : '확인 불가'}</span>` : ''}
        </div>
      </div>
      <button class="ghost-btn" id="edit-mats-btn">재료 수정</button>
    </div>
    <span class="progress-kicker">Lv.90 + 포르테 전 노드 만렙 · 육성 요약</span>
    <div class="progress-summary mat-cost-summary">
      <div class="progress-stat"><span>총 클램 코인</span><b>${num(progression.totalCredits)}</b><small>레벨·돌파·포르테 합계</small></div>
      <div class="progress-stat"><span>공명자 EXP</span><b>${num(ASC_TOTALS.exp)}</b><small>특급 촉진제 ${ASC_TOTALS.premiumPotions}개 상당</small></div>
      <div class="progress-stat accent"><span>예상 결정 웨이브 플레이트</span><b>${num(progression.totalWaveplates)}</b><small>자연 회복 약 ${days}일</small></div>
      <div class="progress-stat"><span>주간 제한</span><b>${progression.weeklyCycles}주차</b><small>주간 보스 ${progression.runs.weekly}회 보상</small></div>
    </div>
    <details class="material-breakdown"><summary>필요한 돌파 · 포르테 재료 자세히 보기</summary>
    <div class="mat-section">
      <h4>🔨 단조 재료 — ${esc(forgeFam.name)}</h4>
      <div class="mat-rows">${forgeFam.tiers.map((t, i) => tierRow(t, i, FORTE_TOTALS.forge[i])).join('')}</div>
    </div>
    <div class="mat-section">
      <h4>👹 일반 몹 드랍 — ${esc(dropFam.name)}</h4>
      <div class="mat-rows">${dropFam.tiers.map((t, i) => tierRow(t, i, FORTE_TOTALS.drop[i])).join('')}</div>
    </div>
    <div class="mat-section">
      <h4>🗓 주간 보스 & 기타</h4>
      <div class="mat-rows">
        <div class="mat-row">
          <span class="tier-dot" style="background:${TIER_COLORS[3]}">주간</span>
          <span class="mn">${m.weekly
            ? `${esc(m.weekly)}${WEEKLY_BOSS_MATS[m.weekly] ? ` <small style="color:var(--muted)">— ${esc(WEEKLY_BOSS_MATS[m.weekly])}</small>` : ''}`
            : '<i>확인 불가 — [재료 수정]에서 입력</i>'}</span>
          <span class="cnt">×${FORTE_TOTALS.weekly}</span>
        </div>
        <div class="mat-row">
          <span class="tier-dot" style="background:#8f8d85">💰</span>
          <span class="mn">클램 코인</span>
          <span class="cnt">${num(FORTE_TOTALS.credits)}</span>
        </div>
      </div>
    </div>
    <div class="mat-section">
      <h4>⛰ 돌파 재료 (Lv.1→90 · 스킬 재료와 별도)</h4>
      <div class="mat-rows">
        <div class="mat-row">
          <span class="tier-dot" style="background:${TIER_COLORS[0]}">특산</span>
          <span class="mn">${asc[0] ? esc(asc[0]) : '<i>공식 데이터 미확인</i>'}</span>
          <span class="cnt">×${ASC_TOTALS.specialty}</span>
        </div>
        <div class="mat-row">
          <span class="tier-dot" style="background:${TIER_COLORS[2]}">${progression.isRover ? '임무' : '보스'}</span>
          <span class="mn">${asc[1] ? esc(asc[1]) : '<i>공식 데이터 미확인</i>'}</span>
          <span class="cnt">×${progression.isRover ? 5 : ASC_TOTALS.boss}</span>
        </div>
        <div class="mat-row">
          <span class="tier-dot" style="background:${TIER_COLORS[1]}">몹</span>
          <span class="mn">${esc(dropFam.name)} T1~T4</span>
          <span class="cnt">×${ASC_TOTALS.enemy.join('/')}</span>
        </div>
        <div class="mat-row">
          <span class="tier-dot" style="background:#8f8d85">💰</span>
          <span class="mn">클램 코인</span>
          <span class="cnt">${num(ASC_TOTALS.credits)}</span>
        </div>
      </div>
    </div>
    <p class="mat-note">※ 수량은 포르테 풀강(전 노드) / 돌파(0→6돌파, Lv.90 상한) 기준 공통 수치. 주간 재료는 스킬 1개 1→10에 ×4씩. Lv.1→90은 공명자 EXP ${num(ASC_TOTALS.exp)}(특급 공명 촉진제 ×${ASC_TOTALS.premiumPotions} 상당)와 클램 코인 ${num(ASC_TOTALS.levelCredits + ASC_TOTALS.credits)}이 들어요. 재료명은 한국어 정식 명칭(2026-08-06 DB 대조) 기준.</p>
    </details>
  </div>
  <div class="progress-calc-card" aria-label="Lv.90 포르테 만렙 육성 계산">
    <div class="progress-calc-head">
      <div>
        <span class="progress-kicker">육성 비용 · 게이지 계산</span>
        <h3>필요한 파밍 횟수와 게이지</h3>
      </div>
      <span class="pill">SOL3 단계 8 기준</span>
    </div>
    <div class="banner-table-wrap progression-table-wrap">
      <table class="banner-table progression-table">
        <thead><tr><th>파밍 항목</th><th>최고 난이도 1회 보상</th><th>필요 횟수</th><th>게이지</th></tr></thead>
        <tbody>
          <tr>
            <td class="cname">공명자 EXP</td>
            <td>평균 ${num(WAVEPLATE_FARMING.exp.reward)} EXP</td>
            <td>${progression.runs.exp}회</td>
            <td><b>${num(progression.waveplates.exp)}</b></td>
          </tr>
          <tr>
            <td class="cname">${esc(forgeFam.name)} 단조 재료</td>
            <td>T1 환산 평균 ${WAVEPLATE_FARMING.forge.t1Average}개</td>
            <td>약 ${progression.runs.forge}회</td>
            <td><b>약 ${num(progression.waveplates.forge)}</b></td>
          </tr>
          <tr>
            <td class="cname">${progression.isRover ? '방랑자 돌파 재료' : esc(asc[1] || '강적 돌파 재료')}</td>
            <td>${progression.isRover ? '스토리 획득 · 게이지 없음' : `${WAVEPLATE_FARMING.boss.min}~${WAVEPLATE_FARMING.boss.max}개`}</td>
            <td>${progression.isRover ? '신비한 암호 5개' : `약 ${progression.runs.boss}회${bossRange}`}</td>
            <td><b>${progression.isRover ? '0' : `약 ${num(progression.waveplates.boss)}`}</b>${bossWaveplateRange}</td>
          </tr>
          <tr>
            <td class="cname">${m.weekly ? esc(m.weekly) : '주간 보스 재료'}</td>
            <td>${WAVEPLATE_FARMING.weekly.reward}개 · 주 ${WAVEPLATE_FARMING.weekly.claimsPerWeek}회 제한</td>
            <td>${progression.runs.weekly}회</td>
            <td><b>${num(progression.waveplates.weekly)}</b></td>
          </tr>
          <tr>
            <td class="cname">부족한 클램 코인</td>
            <td>${num(WAVEPLATE_FARMING.credits.reward)} 클램</td>
            <td>${progression.runs.credits}회</td>
            <td><b>${num(progression.waveplates.credits)}</b></td>
          </tr>
          <tr class="world-farm-row">
            <td class="cname">월드 파밍</td>
            <td colspan="2">특산물 ×${ASC_TOTALS.specialty} · ${esc(dropFam.name)} T1~T4 ×${progression.combinedEnemy.join('/')}</td>
            <td><b>0</b></td>
          </tr>
        </tbody>
        <tfoot><tr><th colspan="3">예상 총 게이지</th><th>${num(progression.totalWaveplates)}</th></tr></tfoot>
      </table>
    </div>
    <p class="progress-note">다른 재료를 캐며 함께 받는 클램 코인 ${num(progression.incidentalCredits)}을 총비용에서 먼저 뺀 계산이에요. 경험치·강적·단조 보상은 SOL3 단계 8 실측 평균이라 실제 드롭에 따라 달라지고, 이벤트·상점·2배 보상·이미 보유한 재료는 반영하지 않았어요.</p>
  </div>`;

  document.getElementById('edit-mats-btn').addEventListener('click', () => openMatModal(c));
}

// 주간 보스 재료 참고표 & 자동완성 목록
function renderWeeklyTable() {
  document.getElementById('weekly-table').innerHTML =
    `<tr><th>재료</th><th>드랍 보스 (등장 시기)</th></tr>` +
    Object.entries(WEEKLY_BOSS_MATS).map(([mat, boss]) =>
      `<tr><td class="cname">${esc(mat)}</td><td>${esc(boss)}</td></tr>`).join('');
  document.getElementById('weekly-mats').innerHTML =
    Object.keys(WEEKLY_BOSS_MATS).map(m => `<option value="${esc(m)}">`).join('');
}

document.getElementById('mat-char-strip').addEventListener('click', e => {
  const btn = e.target.closest('[data-mat-char]');
  if (!btn) return;
  selectedMatChar = btn.dataset.matChar;
  renderMatStrip(); renderMatDetail();
  document.getElementById('mat-detail')?.scrollIntoView?.({ block: 'start', behavior: 'auto' });
});

function openMatModal(c) {
  const m = charMats(c);
  document.getElementById('mat-modal-title').textContent = `${c.name} — 스킬 재료 수정`;
  document.getElementById('mat-forge').innerHTML = Object.entries(FORGE_FAMILIES)
    .map(([k, f]) => `<option value="${k}" ${k === m.forge ? 'selected' : ''}>${f.name} (${f.tiers[0]} 계열)</option>`).join('');
  document.getElementById('mat-drop').innerHTML = Object.entries(DROP_FAMILIES)
    .map(([k, f]) => `<option value="${k}" ${k === m.drop ? 'selected' : ''}>${f.name}</option>`).join('');
  document.getElementById('mat-weekly').value = m.weekly;
  document.getElementById('mat-modal').showModal();
}

document.getElementById('mat-form').addEventListener('submit', e => {
  e.preventDefault();
  if (!selectedMatChar) return;
  state.matOverrides[selectedMatChar] = {
    forge: document.getElementById('mat-forge').value,
    drop: document.getElementById('mat-drop').value,
    weekly: document.getElementById('mat-weekly').value.trim(),
  };
  save(); renderMatDetail();
  document.getElementById('mat-modal').close();
  toast('재료 정보를 저장했어요');
});

/* ================================================================
   5. 확률 정보 — 누적 확률 곡선 (SVG)
   ================================================================ */

function cdfOf(pmf) {
  const cdf = [0];
  for (let k = 1; k < pmf.length; k++) cdf[k] = cdf[k - 1] + pmf[k];
  return cdf;
}

const compactChart = window.matchMedia?.('(max-width: 520px)');
function renderChart() {
  const svg = document.getElementById('pity-chart');
  const W = compactChart?.matches ? 320 : 720;
  const H = compactChart?.matches ? 204 : 300;
  const L = 46, R = 20, T = 18, B = 34;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  const pw = W - L - R, ph = H - T - B;
  const charCdf = cdfOf(CHAR_PMF);   // 1..160
  const wpCdf = cdfOf(WEAPON_PMF);   // 1..80
  const maxX = GACHA.CHAR_MAX;

  const x = n => L + (n / maxX) * pw;
  const y = p => T + (1 - p) * ph;

  const path = (cdf, maxN) => {
    let d = '';
    for (let n = 1; n <= maxN; n++) {
      d += (n === 1 ? 'M' : 'L') + x(n).toFixed(1) + ' ' + y(cdf[n]).toFixed(1);
    }
    return d;
  };

  const gridY = [0, 0.25, 0.5, 0.75, 1];
  const gridX = [40, 80, 120, 160];

  svg.innerHTML = `
    ${gridY.map(p => `
      <line x1="${L}" y1="${y(p)}" x2="${W - R}" y2="${y(p)}" stroke="var(--grid)" stroke-width="1"/>
      <text x="${L - 8}" y="${y(p) + 4}" fill="var(--muted)" font-size="12" text-anchor="end">${p * 100}%</text>`).join('')}
    ${gridX.map(n => `
      <line x1="${x(n)}" y1="${T}" x2="${x(n)}" y2="${T + ph}" stroke="var(--grid)" stroke-width="1" stroke-dasharray="${n === 80 || n === 160 ? '4 3' : 'none'}"/>
      <text x="${x(n)}" y="${H - B + 16}" fill="var(--muted)" font-size="12" text-anchor="${n === maxX ? 'end' : 'middle'}">${n}뽑</text>`).join('')}
    <line x1="${L}" y1="${T + ph}" x2="${W - R}" y2="${T + ph}" stroke="var(--baseline)" stroke-width="1"/>
    <path d="${path(wpCdf, GACHA.WEAPON_MAX)}" fill="none" stroke="var(--gold)" stroke-width="2" stroke-linejoin="round"/>
    <path d="${path(charCdf, GACHA.CHAR_MAX)}" fill="none" stroke="var(--blue)" stroke-width="2" stroke-linejoin="round"/>
    <text x="${x(76)}" y="${y(wpCdf[70]) - 8}" fill="var(--gold)" font-size="12" text-anchor="end">전무</text>
    <text x="${x(120)}" y="${y(charCdf[120]) - 8}" fill="var(--blue)" font-size="12" text-anchor="middle">픽업 캐릭터</text>
    <circle id="hover-dot-c" r="4" fill="var(--blue)" stroke="var(--page)" stroke-width="2" style="display:none"/>
    <circle id="hover-dot-w" r="4" fill="var(--gold)" stroke="var(--page)" stroke-width="2" style="display:none"/>
    <line id="hover-line" y1="${T}" y2="${T + ph}" stroke="var(--accent)" stroke-width="1" style="display:none"/>
  `;

  // 포인터(마우스·터치)와 키보드 툴팁
  const tip = document.getElementById('chart-tip');
  const status = document.getElementById('chart-status');
  const dotC = svg.querySelector('#hover-dot-c');
  const dotW = svg.querySelector('#hover-dot-w');
  const hline = svg.querySelector('#hover-line');
  let activeN = GACHA.HARD;

  function showTipAt(n, clientX, clientY, announce = false) {
    n = Math.max(1, Math.min(maxX, Math.round(n)));
    activeN = n;
    const cp = charCdf[n];
    const wp = n <= GACHA.WEAPON_MAX ? wpCdf[n] : null;
    hline.setAttribute('x1', x(n)); hline.setAttribute('x2', x(n));
    hline.style.display = '';
    dotC.setAttribute('cx', x(n)); dotC.setAttribute('cy', y(cp));
    dotC.style.display = '';
    let wpText = '';
    if (wp !== null) {
      dotW.setAttribute('cx', x(n)); dotW.setAttribute('cy', y(wp));
      dotW.style.display = '';
      wpText = `<br>전무: <b>${(wp * 100).toFixed(1)}%</b>`;
    } else {
      dotW.style.display = 'none';
    }
    tip.innerHTML = `<b>${n}뽑</b> 이내 획득 확률<br>픽업 캐릭터: <b>${(cp * 100).toFixed(1)}%</b>${wpText}`;
    tip.style.display = 'block';
    const rect = svg.getBoundingClientRect();
    const px = Number.isFinite(clientX) ? clientX : rect.left + rect.width / 2;
    const py = Number.isFinite(clientY) ? clientY : rect.top + rect.height / 2;
    tip.style.left = Math.max(8, Math.min(window.innerWidth - 180, px + 14)) + 'px';
    tip.style.top = Math.max(8, Math.min(window.innerHeight - 90, py + 14)) + 'px';
    if (announce) {
      status.textContent = `${n}뽑 이내 픽업 캐릭터 획득 확률 ${(cp * 100).toFixed(1)}%` +
        (wp !== null ? `, 전무 획득 확률 ${(wp * 100).toFixed(1)}%` : '');
    }
  }

  function showTipFromPointer(e, announce = false) {
    const rect = svg.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width * W;
    const n = Math.round((relX - L) / pw * maxX);
    if (n < 1 || n > maxX) { hideTip(); return; }
    showTipAt(n, e.clientX, e.clientY, announce);
  }

  function hideTip() {
    tip.style.display = 'none';
    dotC.style.display = 'none';
    dotW.style.display = 'none';
    hline.style.display = 'none';
  }
  svg.onpointermove = e => showTipFromPointer(e);
  svg.onpointerdown = e => showTipFromPointer(e, true);
  svg.onpointerleave = () => {
    if (document.activeElement !== svg) hideTip();
  };
  svg.onfocus = () => showTipAt(activeN, undefined, undefined, true);
  svg.onblur = hideTip;
  svg.onkeydown = e => {
    const changes = {
      ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1,
      PageDown: -10, PageUp: 10,
    };
    if (e.key === 'Home') activeN = 1;
    else if (e.key === 'End') activeN = maxX;
    else if (hasOwn(changes, e.key)) activeN += changes[e.key];
    else return;
    e.preventDefault();
    showTipAt(activeN, undefined, undefined, true);
  };
  if (document.activeElement === svg) showTipAt(activeN, undefined, undefined, true);
  else hideTip();

  document.getElementById('exp-char').textContent = Math.round(expectedPulls(CHAR_PMF));
  document.getElementById('exp-weapon').textContent = Math.round(expectedPulls(WEAPON_PMF));
}

/* ================================================================
   6. 내보내기 / 가져오기
   ================================================================ */

document.getElementById('export-btn').addEventListener('click', () => {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `wuwa-planner-backup-${today()}.json`;
  a.click();
  URL.revokeObjectURL(a.href);
  toast('백업 파일을 다운로드했어요');
});

document.getElementById('import-btn').addEventListener('click', () => {
  document.getElementById('import-file').click();
});

document.getElementById('import-file').addEventListener('change', e => {
  const file = e.target.files[0];
  if (!file) return;
  if (file.size > 5 * 1024 * 1024) {
    toast('백업 파일은 5MB 이하여야 해요');
    e.target.value = '';
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(reader.result);
      const nextState = normalizeStateData(data, { strict: true });
      if (!confirm('현재 데이터를 백업 내용으로 교체할까요?')) return;
      const previousState = state;
      state = nextState;
      try {
        renderAll();
        save();
      } catch (error) {
        state = previousState;
        renderAll();
        throw error;
      }
      toast('백업을 불러왔어요');
    } catch (error) {
      toast(`백업을 불러오지 못했어요: ${cleanString(error?.message, 80) || '형식 오류'}`);
    }
  };
  reader.readAsText(file);
  e.target.value = '';
});

/* ---------------- 모달 공통 닫기 ---------------- */

document.querySelectorAll('dialog [data-close]').forEach(btn => {
  btn.addEventListener('click', () => btn.closest('dialog').close());
});
document.querySelectorAll('dialog').forEach(d => {
  d.addEventListener('click', e => { if (e.target === d) d.close(); });
});

/* ================================================================
   7. PWA — 서비스 워커 등록 & 앱 설치 버튼
   ================================================================ */

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => { /* http 환경 등에서는 무시 */ });
  });
}

let deferredInstall = null;
const installBtn = document.getElementById('install-btn');

window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  deferredInstall = e;
  installBtn.hidden = false;
});

installBtn.addEventListener('click', async () => {
  if (!deferredInstall) return;
  deferredInstall.prompt();
  const { outcome } = await deferredInstall.userChoice;
  if (outcome === 'accepted') toast('앱이 설치됐어요! 홈 화면에서 실행할 수 있어요');
  deferredInstall = null;
  installBtn.hidden = true;
});

window.addEventListener('appinstalled', () => {
  installBtn.hidden = true;
  toast('설치 완료! 홈 화면에서 명조 도구를 실행하세요');
});

/* ---------------- 초기 렌더 ---------------- */

let bannerTimer;
let renderedAt = Date.now();

function nextBannerBoundary(now) {
  let next = Infinity;
  for (const banner of BANNERS) {
    if (banner.leaked) continue;
    const boundaries = [bannerEndTime(banner) + 1];
    if (!banner.announced) boundaries.push(bannerStartTime(banner));
    for (const boundary of boundaries) {
      if (boundary > now && boundary < next) next = boundary;
    }
  }
  return next;
}

function syncBannerClock() {
  clearTimeout(bannerTimer);
  const now = Date.now();
  if (now < renderedAt || now >= nextBannerBoundary(renderedAt)) {
    renderPlannerOverview(now);
    renderBannerCards(now);
  }
  renderedAt = now;
  const delay = nextBannerBoundary(now) - now;
  if (Number.isFinite(delay)) bannerTimer = setTimeout(syncBannerClock, Math.min(delay, 2147483647));
}

function renderAll() {
  renderPlannerOverview();
  renderSchedules();
  renderRosterStrip();
  renderParties();
  renderRoster();
  renderRecords();
  renderContents();
  renderMatStrip();
  renderMatDetail();
  renderWeeklyTable();
  renderPityCalc();
}

switchTab('planner', { scroll: false });
if (window.self !== window.top) document.getElementById('game-switcher')?.setAttribute('hidden', '');
renderAll();
syncBannerClock();
window.addEventListener('pageshow', syncBannerClock);
document.addEventListener('visibilitychange', () => { if (!document.hidden) syncBannerClock(); });
document.getElementById('tabs').removeAttribute('inert');
renderChart();
compactChart?.addEventListener?.('change', renderChart);
