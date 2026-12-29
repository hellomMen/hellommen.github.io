'use strict';

const FEED = 'https://rss.gamemonetize.com/rssfeed.php?format=json&category=All&type=html5&amount=300&page=1';
const GAME_HOSTS = ['html5.gamemonetize.com', 'html5.gamemonetize.co', 'html5.gamemonetize.games'];
const IMAGE_HOSTS = ['img.gamemonetize.com', 'img.gamemonetize.co'];
const MIN_GAMES = 201;
const $ = id => document.getElementById(id);
const grid = $('grid'), query = $('query'), categories = $('categoryList');
const catalogInfo = $('catalogInfo'), retry = $('retry');
const player = $('player'), gameStage = $('gameStage'), intro = $('gameIntro');
const playButton = $('playGame'), playerStatus = $('playerStatus');
const gameCover = $('gameCover'), gameBackdrop = $('gameBackdrop');
const fullscreenControls = $('fullscreenControls'), fullscreenBack = $('fullscreenBack');
const navButtons = [...document.querySelectorAll('nav button')];
const favoriteButton = player.querySelector('[data-favorite]');
const categoryLabels = {Puzzles:'Puzzle', Shooting:'Shooter', Hypercasual:'Casual'};
const labelFor = category => categoryLabels[category] || category;

function readStorage(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
}
function writeStorage(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}
const saved = readStorage('rollzivo-favorites', []);
const favorites = new Set(Array.isArray(saved) ? saved.filter(id => typeof id === 'string' && id.startsWith('gm-')) : []);
let plays = readStorage('rollzivo-plays', {});
if (!plays || typeof plays !== 'object' || Array.isArray(plays)) plays = {};

let allGames = [], selectedCategory = 'All', selectedView = 'home', loadState = 'loading';
let currentGame = null, returnFocus = null, loadVersion = 0;
let gameFrame = null, frameTimer, fullscreenVersion = 0;

function safeUrl(value, hosts) {
  try {
    const u = new URL(value);
    return u.protocol === 'https:' && hosts.includes(u.hostname)
      && !u.username && !u.password && !u.port ? u.href : '';
  } catch { return ''; }
}
function normalize(rows) {
  if (!Array.isArray(rows)) throw new Error('Invalid catalog');
  const seen = new Set(), urls = new Set();
  const dimension = (v, fallback) => {
    const n = Number(v);
    return Number.isFinite(n) && n > 0 && n <= 8192 ? Math.round(n) : fallback;
  };
  return rows.flatMap(row => {
    if (!row || typeof row !== 'object') return [];
    const rawId = String(row.id ?? '').trim();
    const id = 'gm-' + rawId;
    const title = String(row.title ?? '').trim();
    const url = safeUrl(row.url, GAME_HOSTS);
    const thumb = safeUrl(row.thumb, IMAGE_HOSTS);
    if (!/^[\w-]+$/.test(rawId) || !title || !url || !thumb || seen.has(id) || urls.has(url)) return [];
    seen.add(id);
    urls.add(url);
    return [{ id, title, url, thumb, rank:Number(row.rank)||Infinity, featured:row.featured===true, category:String(row.category || 'Other').trim() || 'Other',
      width:dimension(row.width,800), height:dimension(row.height,600) }];
  });
}
async function fetchCatalog(url) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(url, {signal:controller.signal, cache:'no-cache'});
    if (!response.ok) throw new Error('HTTP ' + response.status);
    const games = normalize(await response.json());
    if (games.length < MIN_GAMES) throw new Error('Incomplete catalog');
    return games;
  } finally { clearTimeout(timeout); }
}
async function loadGames() {
  const version = ++loadVersion;
  loadState = 'loading';
  render();
  // The same-origin copy is refreshed server-side. The only fallback is the official feed.
  for (const source of ['./games.json', FEED]) {
    try {
      const games = await fetchCatalog(source);
      if (version !== loadVersion) return;
      allGames = games.sort((a,b)=>Number(b.featured)-Number(a.featured) || a.rank-b.rank);
      if (!games.some(game => game.category === selectedCategory)) selectedCategory = 'All';
      loadState = 'ready';
      render();
      if (currentGame) renderSimilar(currentGame);
      return;
    } catch (error) {
      console.warn('Catalog source failed:', source, error.message);
    }
  }
  if (version !== loadVersion) return;
  loadState = 'error';
  render();
}
function renderCategories() {
  const names = [...new Set(allGames.map(g => g.category))].sort((a,b) =>
    labelFor(a).localeCompare(labelFor(b)));
  categories.replaceChildren();
  for (const name of ['All', ...names]) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = labelFor(name);
    button.setAttribute('aria-pressed', String(name === selectedCategory));
    button.onclick = () => {
      selectedCategory = name;
      if (selectedView === 'profile') selectedView = 'home';
      render();
    };
    categories.append(button);
  }
}
function createTile(game) {
  const tile = document.createElement('button');
  tile.type = 'button';
  tile.title = game.title;
  tile.setAttribute('aria-label', 'Luaj ' + game.title);
  tile.dataset.gameId = game.id;
  const img = document.createElement('img');
  img.src = game.thumb;
  img.alt = '';
  img.loading = 'lazy';
  img.decoding = 'async';
  img.onerror = () => img.remove();
  tile.append(img);
  tile.onclick = () => openGame(game, tile);
  return tile;
}
// Keep the featured game in the large first tile, then mix the most popular
// action, 3D and racing games before the rest of the ranked catalog.
function homeOrder(games) {
  const chosen = [], seen = new Set();
  const take = game => {
    if (game && !seen.has(game.id)) {
      chosen.push(game);
      seen.add(game.id);
    }
  };
  take(games.find(game => game.id === 'gm-40'));
  for (let round = 0; round < 4; round++) {
    for (const category of ['3D', 'Racing', 'Action']) {
      take(games.find(game => game.category === category && !seen.has(game.id)));
    }
  }
  games.filter(game => ['Action', '3D'].includes(game.category)).forEach(take);
  games.forEach(take);
  return chosen;
}
function visibleGames() {
  const term = query.value.trim().toLocaleLowerCase();
  let games = allGames.filter(g => (selectedCategory === 'All' || g.category === selectedCategory)
    && g.title.toLocaleLowerCase().includes(term));
  if (selectedView === 'profile') games = games.filter(g => favorites.has(g.id));
  if (selectedCategory === 'All' && ['home','categories'].includes(selectedView)) games = homeOrder(games);
  if (selectedView === 'new') games.sort((a,b)=>Number(b.id.slice(3))-Number(a.id.slice(3)));
  return games;
}
// Extend the grid automatically before the visitor reaches its end.
const loadSentinel = $('loadSentinel');
const batch = 60;
const prefetchDistance = 800;
let results = [], shown = 0, checkQueued = false;
function queueAutoLoad() {
  if (checkQueued || shown >= results.length || player.open) return;
  checkQueued = true;
  window.requestAnimationFrame(() => {
    checkQueued = false;
    if (shown >= results.length || player.open || loadSentinel.hidden) return;
    if (loadSentinel.getBoundingClientRect().top <= window.innerHeight + prefetchDistance) {
      appendBatch(shown + batch);
    }
  });
}
window.addEventListener('scroll', queueAutoLoad, {passive:true});
window.addEventListener('resize', queueAutoLoad, {passive:true});
function appendBatch(limit) {
  const fragment = document.createDocumentFragment();
  const end = Math.min(limit,results.length);
  for (;shown<end;shown++) fragment.append(createTile(results[shown]));
  grid.append(fragment);
  loadSentinel.hidden = shown >= results.length;
  if (!loadSentinel.hidden) queueAutoLoad();
}
function render(keepPage=false) {
  navButtons.forEach(b => {
    b.classList.toggle('active', b.id === selectedView);
    b.setAttribute('aria-pressed', String(b.id === selectedView));
  });
  renderCategories();
  const games = visibleGames();
  results = games;
  const limit = keepPage===true ? Math.max(shown,batch) : batch;
  shown=0;
  grid.replaceChildren();
  appendBatch(limit);
  if (!games.length && loadState === 'ready') {
    const message = document.createElement('p');
    message.textContent = selectedView === 'profile' ? 'Prek ♡ para lojës për ta ruajtur këtu.' : 'Nuk u gjet asnjë lojë.';
    grid.append(message);
  }

  catalogInfo.textContent = loadState === 'loading' ? 'Loading games…'
    : loadState === 'error' ? 'Unable to load games. Please try again.'
    : games.length + ' of ' + allGames.length + ' games';
  retry.hidden = loadState !== 'error';
}
navButtons.forEach(button => {
  button.onclick = () => {
    selectedView = button.id;
    selectedCategory = 'All';
    if (button.id !== 'search') query.value = '';
    query.hidden = button.id !== 'search';
    render();
    if (button.id === 'search') query.focus();
    if (button.id === 'categories') $('filters').scrollIntoView({block:'nearest'});
  };
});
query.addEventListener('input', render);
retry.onclick = loadGames;

function renderSimilar(game) {
  const destination = $('similarGrid');
  const matches = allGames.filter(g => g.id !== game.id && g.category === game.category).slice(0,12);
  destination.replaceChildren(...matches.map(createTile));
  if (!matches.length) {
    const p = document.createElement('p');
    p.textContent = 'Nuk ka ende lojëra të ngjashme në këtë kategori.';
    destination.append(p);
  }
}
function updateFavorite() {
  if (!currentGame) return;
  const isSaved = favorites.has(currentGame.id);
  favoriteButton.setAttribute('aria-pressed', String(isSaved));
  favoriteButton.setAttribute('aria-label', isSaved ? 'Hiq nga të preferuarat' : 'Ruaj si të preferuar');
}
function clearExternal() {
  clearTimeout(frameTimer);
  if (gameFrame) gameFrame.remove();
  gameFrame = null;
  intro.hidden = false;
  player.classList.remove('playing');
  playerStatus.textContent = '';
}
function nativeFullscreenElement() {
  return document.fullscreenElement || document.webkitFullscreenElement || null;
}
function syncFullscreenControls() {
  fullscreenControls.hidden = !player.open;
}
function handleFullscreenChange() {
  if (nativeFullscreenElement() === gameStage) gameStage.classList.remove('fullscreen-fallback');
  syncFullscreenControls();
}
function resetFullscreen() {
  fullscreenVersion++;
  const native = nativeFullscreenElement();
  if (native && (native === gameStage || native === gameFrame)) {
    const exit = document.exitFullscreen || document.webkitExitFullscreen;
    try { Promise.resolve(exit?.call(document)).catch(()=>{}); } catch {}
  }
  gameStage.classList.remove('fullscreen-fallback');
  fullscreenControls.hidden = true;
}
document.addEventListener('fullscreenchange', handleFullscreenChange);
document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
fullscreenBack.onclick = () => {
  resetFullscreen();
  player.close();
};

function setGamePreview(game) {
  const image = safeUrl(game.thumb, IMAGE_HOSTS);
  for (const preview of [gameCover, gameBackdrop]) {
    preview.hidden = !image;
    preview.onerror = () => { preview.hidden = true; };
    preview.onload = () => { if (currentGame?.id === game.id) preview.hidden = false; };
    if (image) preview.src = image;
    else preview.removeAttribute('src');
  }
}
function openGame(game, tile) {
  if (!player.open) returnFocus = tile;
  resetFullscreen();
  clearExternal();
  currentGame = game;
  setGamePreview(game);
  $('gameTitle').textContent = game.title;
  if (!player.open) player.showModal();
  enterFullscreen();
  player.scrollTop = 0;
  updateFavorite();
  renderSimilar(game);
}
function launchGame() {
  if (!currentGame || !player.open || gameFrame) return;
  const url = safeUrl(currentGame.url, GAME_HOSTS);
  if (!url) { playerStatus.textContent = 'Adresa e lojës nuk është e autorizuar.'; return; }

  // Official publisher embed. The hosted game initializes its own SDK and ad events.
  // Preserve the exact feed URL, referrer origin and fullscreen permission.
  // Do not inject a second SDK or simulate impressions.
  const iframe = document.createElement('iframe');
  iframe.id = 'gameFrame';
  iframe.title = currentGame.title;
  iframe.setAttribute('width', '100%');
  iframe.setAttribute('height', '100%');
  iframe.setAttribute('scrolling','no');
  iframe.setAttribute('frameborder','0');
  iframe.setAttribute('allow','fullscreen; autoplay; gamepad');
  iframe.setAttribute('allowfullscreen','');
  iframe.referrerPolicy = 'strict-origin-when-cross-origin';
  gameFrame = iframe;
  intro.hidden = true;
  player.classList.add('playing');
  playerStatus.textContent = 'Duke hapur lojën…';
  iframe.addEventListener('load', () => {
    if (gameFrame !== iframe) return;
    clearTimeout(frameTimer);
    playerStatus.textContent = '';
  }, {once:true});
  iframe.addEventListener('error', () => {
    if (gameFrame !== iframe) return;
    clearTimeout(frameTimer);
    playerStatus.textContent = 'Loja nuk u hap. Kthehu dhe provo përsëri.';
  }, {once:true});
  frameTimer = setTimeout(() => {
    if (gameFrame === iframe) playerStatus.textContent = 'Nëse loja nuk shfaqet, kontrollo internetin ose provo një lojë tjetër.';
  }, 15000);
  iframe.src = url;
  gameStage.append(iframe);
  // Enter fullscreen immediately inside the user's Play click.
  enterFullscreen();
  plays[currentGame.id] = (Number(plays[currentGame.id]) || 0) + 1;
  writeStorage('rollzivo-plays', plays);
}
playButton.onclick = launchGame;

function enterFullscreen() {
  if (!player.open || nativeFullscreenElement() === gameStage) return;
  const version = ++fullscreenVersion;
  const selected = currentGame;
  // Instant viewport-sized fallback for Android/iOS embedded browsers.
  gameStage.classList.add('fullscreen-fallback');
  syncFullscreenControls();
  const request = gameStage.requestFullscreen || gameStage.webkitRequestFullscreen;
  if (!request) return;
  try {
    // Call without awaiting anything first so browser user activation is preserved.
    const result = request.call(gameStage);
    Promise.resolve(result).then(() => {
      if (version !== fullscreenVersion || currentGame !== selected || !player.open) {
        if (nativeFullscreenElement() === gameStage) {
          const exit = document.exitFullscreen || document.webkitExitFullscreen;
          try { Promise.resolve(exit?.call(document)).catch(()=>{}); } catch {}
        }
        return;
      }
      handleFullscreenChange();
    }).catch(() => {
      // Keep the already active CSS fullscreen if the native API is denied.
      if (version === fullscreenVersion) syncFullscreenControls();
    });
  } catch {
    syncFullscreenControls();
  }
}
favoriteButton.onclick = () => {
  if (!currentGame) return;
  if (favorites.has(currentGame.id)) favorites.delete(currentGame.id);
  else favorites.add(currentGame.id);
  writeStorage('rollzivo-favorites', [...favorites]);
  updateFavorite();
};
player.addEventListener('close', () => {
  resetFullscreen();
  clearExternal();
  currentGame = null;
  const focusId = returnFocus?.dataset.gameId;
  render(true);
  if (focusId) [...grid.querySelectorAll('button')].find(b => b.dataset.gameId === focusId)?.focus();
});

loadGames();

