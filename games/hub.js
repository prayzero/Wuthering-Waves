const games = {
  wuwa: { title: '명조 플래너', url: './wuwa/', shell: '#tabs', ready: '#tabs:not([inert])', key: 'wuwa-planner-v1' },
  nikke: { title: '니케 아카이브', url: './nikke/', shell: '#roster', ready: '#roster[data-ready="true"]', key: 'nikke-overload-archive:roster:v1' },
};

const home = document.querySelector('#home');
const workspace = document.querySelector('#workspace');
const standalone = document.querySelector('#standalone');
const notice = document.querySelector('#load-status');
const retry = document.querySelector('#retry');
const frames = new Map();
let activeGame = null;

function refreshCounts() {
  for (const [id, game] of Object.entries(games)) {
    const label = document.getElementById(id + '-count');
    try {
      const raw = localStorage.getItem(game.key);
      const state = raw === null ? {} : JSON.parse(raw);
      let count;
      if (id === 'wuwa') {
        const owned = state.owned ?? {};
        if (typeof owned !== 'object' || Array.isArray(owned)) throw new Error();
        count = Object.values(owned).filter(value => value === true).length;
      } else {
        const ids = state.ownedIds ?? [];
        if (!Array.isArray(ids)) throw new Error();
        count = new Set(ids.filter(value => typeof value === 'string')).size;
      }
      label.textContent = (id === 'wuwa' ? '보유 공명자 ' : '보유 니케 ') + count + '명';
    } catch {
      label.textContent = '보유 기록 확인 불가';
    }
  }
}

function showStatus() {
  const frame = frames.get(activeGame);
  const status = frame?.dataset.status;
  notice.hidden = !frame || status === 'ready';
  retry.hidden = status !== 'failed';
  document.querySelector('#load-message').textContent = status === 'failed'
    ? '게임 화면을 열지 못했습니다.' : '게임을 불러오는 중입니다…';
}

function openFrame(id) {
  const game = games[id];
  const frame = document.createElement('iframe');
  frame.title = game.title;
  frame.dataset.status = 'loading';
  const readinessTimeout = 12000;
  let observer;
  let timeout;
  const stopWaiting = () => {
    observer?.disconnect();
    clearTimeout(timeout);
  };
  const finished = ok => {
    if (ok) stopWaiting();
    frame.dataset.status = ok ? 'ready' : 'failed';
    if (activeGame === id) showStatus();
  };
  frame.addEventListener('load', () => {
    stopWaiting();
    try {
      const doc = frame.contentDocument;
      if (!doc?.querySelector(game.shell)) return finished(false);
      if (doc.querySelector(game.ready)) return finished(true);
      // The exported HTML can arrive before the tools become interactive.
      observer = new MutationObserver(() => {
        if (doc.querySelector(game.ready)) finished(true);
      });
      observer.observe(doc.body, { attributes: true, attributeFilter: ['inert', 'data-ready'], childList: true, subtree: true });
      timeout = setTimeout(() => finished(false), readinessTimeout);
    } catch { finished(false); }
  });
  frame.addEventListener('error', () => finished(false));
  frame.addEventListener('discard', stopWaiting, { once: true });
  timeout = setTimeout(() => finished(false), readinessTimeout);
  frame.src = game.url;
  frames.set(id, frame);
  workspace.append(frame);
}

function renderRoute() {
  const route = location.hash.slice(1);
  activeGame = Object.hasOwn(games, route) ? route : null;
  const game = games[activeGame];
  const openedFromCard = game && home.contains(document.activeElement);
  home.hidden = Boolean(game);
  workspace.hidden = !game;
  standalone.hidden = !game;
  document.body.classList.toggle('viewing', Boolean(game));
  document.title = game ? game.title + ' · 게임 도구' : '게임 도구 · 명조와 니케';
  const homeLink = document.querySelector('#home-link');
  if (game) homeLink.removeAttribute('aria-current');
  else homeLink.setAttribute('aria-current', 'page');
  for (const link of document.querySelectorAll('nav [data-game]')) {
    if (link.dataset.game === activeGame) {
      link.setAttribute('aria-current', 'page');
      if (openedFromCard) link.focus();
    } else link.removeAttribute('aria-current');
  }
  for (const [id, frame] of frames) frame.hidden = id !== activeGame;
  if (game) {
    standalone.href = game.url;
    if (!frames.has(activeGame)) openFrame(activeGame);
  } else {
    refreshCounts();
  }
  showStatus();
}

retry.addEventListener('click', () => {
  if (!activeGame) return;
  const previous = frames.get(activeGame);
  previous?.dispatchEvent(new Event('discard'));
  previous?.remove();
  openFrame(activeGame);
  showStatus();
});
window.addEventListener('hashchange', renderRoute);
window.addEventListener('pageshow', renderRoute);
window.addEventListener('storage', event => {
  if (!activeGame && (!event.key || Object.values(games).some(game => game.key === event.key))) refreshCounts();
});
for (const icon of home.querySelectorAll('img')) {
  const hideUnavailable = () => icon.classList.add('unavailable');
  icon.addEventListener('error', hideUnavailable);
  if (icon.complete && !icon.naturalWidth) hideUnavailable();
}
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
renderRoute();
