'use strict';

const GAME_HOSTS = ['html5.gamemonetize.com', 'html5.gamemonetize.co', 'html5.gamemonetize.games'];
const IMAGE_HOSTS = ['img.gamemonetize.com', 'img.gamemonetize.co'];
const CATALOG_SIZE = 689;
const $ = id => document.getElementById(id);
const grid = $('grid'), query = $('query'), categories = $('categoryList');
const catalogInfo = $('catalogInfo'), retry = $('retry');
const player = $('player'), gameStage = $('gameStage'), intro = $('gameIntro');
const playButton = $('playGame'), playerStatus = $('playerStatus');
const gameCover = $('gameCover'), gameBackdrop = $('gameBackdrop');
const fullscreenControls = $('fullscreenControls'), fullscreenBack = $('fullscreenBack');
const navButtons = [...document.querySelectorAll('#home,#start,#profile,#history,#new')];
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
    if (rawId === '40') return []; // Removed by the site owner.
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
    if (games.length !== CATALOG_SIZE) throw new Error('Incomplete catalog');
    return games;
  } finally { clearTimeout(timeout); }
}
async function loadGames() {
  const version = ++loadVersion;
  loadState = 'loading';
  render();
  // Load only the curated catalog so removed games cannot return via a fallback.
  for (const source of ['./games.json']) {
    try {
      const games = await fetchCatalog(source);
      if (version !== loadVersion) return;
      const order=g=>covers.includes(g.id)?covers.indexOf(g.id):99;
      allGames = games.sort((a,b)=>order(a)-order(b)||Number(b.featured)-Number(a.featured) || a.rank-b.rank);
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
const covers = [39538,39537,39536,36332,39532,39535,15643,38516,12592,37356,36954].map(id=>'gm-'+id);
let recent = readStorage('rollzivo-recent',[]);
if(!Array.isArray(recent)) recent=[];
function historyList(){return recent.map(id=>allGames.find(g=>g.id===id)).filter(Boolean)}
function shelves(){
  $('shelves').hidden=!splitCatalog;
  if(!splitCatalog)return;
  const list=historyList();
  $('recent').hidden=!list.length;
  $('recent').querySelector('.strip').replaceChildren(...list.slice(0,8).map(createTile));
  const score=g=>list.reduce((s,x,i)=>s+(x.category===g.category?20-i:0),0);
  const picks=allGames.filter(g=>!recent.includes(g.id) && !allGames.slice(0,heroSize).includes(g)).sort((a,b)=>score(b)-score(a));
  $('picks').replaceChildren(...picks.slice(0,8).map(createTile));
}
function renderCategories() {
  const names = [...new Set(allGames.map(g => g.category))].filter(name => !/^\.?io$/i.test(name.trim())).sort((a,b) =>
    labelFor(a).localeCompare(labelFor(b)));
  const primary=['3D','Action','Racing','Arcade','Puzzle'];
  names.sort((a,b)=>(primary.indexOf(labelFor(a))+1||99)-(primary.indexOf(labelFor(b))+1||99));
  categories.replaceChildren();
  for (const name of ['All', ...names]) {
    const button = document.createElement('button');
    button.hidden = $('extra').hidden && name!=='All' && name!==selectedCategory && !primary.includes(labelFor(name));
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
  tile.setAttribute('aria-label', 'Play ' + game.title);
  tile.dataset.gameId = game.id;
  const img = document.createElement('img');
  img.alt = '';
  img.loading = 'lazy';
  img.decoding = 'async';
  img.onerror = () => { tile.textContent = game.title; };
  
  if(covers.includes(game.id))tile.className='art';
  else {img.src=game.thumb;tile.append(img);}
  tile.onclick = () => openGame(game, tile);
  return tile;
}
function visibleGames() {
  const term = query.value.trim().toLocaleLowerCase();
  let games = allGames.filter(g => (selectedCategory === 'All' || g.category === selectedCategory)
    && g.title.toLocaleLowerCase().includes(term));
  if (selectedView === 'profile') {
    const byId = new Map(games.map(g => [g.id,g]));
    games = [...favorites].reverse().map(id => byId.get(id)).filter(Boolean);
  }

  if (selectedView==='history')games=historyList().filter(g=>games.includes(g));
  if (selectedView === 'new') games.sort((a,b)=>Number(b.id.slice(3))-Number(a.id.slice(3)));
  return games;
}
// Extend the grid automatically before the visitor reaches its end.
const restGrid = $('restGrid'), restHeading = $('restHeading');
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
  const rest = document.createDocumentFragment();
  const split = splitCatalog;
  for (;shown<end;shown++) {
    const target = split && shown>=heroSize ? rest : fragment;
    target.append(createTile(results[shown]));
  }
  grid.append(fragment);
  restGrid.append(rest);
  restGrid.hidden = restHeading.hidden = !split || shown<=heroSize;
  loadSentinel.hidden = shown >= results.length;
  $('sitePolicy').hidden = !(loadState === 'ready' && selectedView === 'home' && selectedCategory === 'All' && !query.value.trim() && results.length > 0 && shown >= results.length);
  if (!loadSentinel.hidden) queueAutoLoad();
}
const small=matchMedia('(max-width:720px)');
let heroSize=small.matches?9:11;
small.addEventListener('change',()=>{heroSize=small.matches?9:11;render(true)});
let splitCatalog = false;
const savedGames = $('savedGames');
savedGames.onclick = () => $(selectedView === 'profile' ? 'home' : 'profile').click();
function updateSavedCount() {
  $('savedCount').textContent = String(allGames.filter(g => favorites.has(g.id)).length);
}
function render(keepPage=false) {
  updateSavedCount();
  savedGames.setAttribute('aria-pressed', String(selectedView === 'profile'));
  navButtons.forEach(b => {
    b.classList.toggle('active', b.id === selectedView);
    b.setAttribute('aria-pressed', String(b.id === selectedView));
  });
  renderCategories();
  const games = visibleGames();
  splitCatalog = selectedCategory === 'All' && !query.value.trim() &&
    selectedView==='home' && games.length >= 100;
  restGrid.replaceChildren();
  results = games;
  const limit = keepPage===true ? Math.max(shown,batch) : batch;
  shown=0;
  grid.replaceChildren();
  appendBatch(limit);
  grid.classList.toggle("hero",splitCatalog);
  shelves();
  if (!games.length && loadState === 'ready') {
    const message = document.createElement('p');
    message.textContent = selectedView === 'profile' ? 'Open a game and tap ♡ before playing to save it on this device.' : selectedView==='history'?'Play a game to see it here.':'No games found.';
    grid.append(message);
  }

  catalogInfo.textContent = loadState === 'loading' ? 'Loading games…'
    : loadState === 'error' ? 'Unable to load games. Please try again.'
    : games.length + ' of ' + allGames.length + ' games';
  $('heading').textContent=splitCatalog?'Trending Now':query.value.trim()?'Search results':({profile:'Saved',history:'Recently Played',new:'Newest'})[selectedView]||labelFor(selectedCategory);
  $('heading').classList.toggle('hot',splitCatalog);
  catalogInfo.classList.toggle('sr',splitCatalog);
  retry.hidden = loadState !== 'error';
}
navButtons.forEach(button => {
  button.onclick = () => {
    selectedView = button.id==='start'?'home':button.id;
    selectedCategory='All';query.value='';$('extra').hidden=true;
    $('categories').setAttribute('aria-expanded','false');
    render();
  };
});
$('categories').onclick=()=>{
  $('extra').hidden=!$('extra').hidden;
  $('categories').setAttribute('aria-expanded',String(!$('extra').hidden));
  renderCategories();
};
$('random').onclick=()=>{if(allGames.length)openGame(allGames[Math.floor(Math.random()*allGames.length)],$('random'))};
function theme(dark){
 document.body.classList.toggle('dark',dark);
 $('theme').setAttribute('aria-pressed',String(dark));
 document.querySelector('meta[name=theme-color]').content=dark?'#081930':'#cafff5';
}
theme(readStorage('mint-dark',false));
$('theme').onclick=()=>{theme(!document.body.classList.contains('dark'));writeStorage('mint-dark',document.body.classList.contains('dark'))};
query.addEventListener('input',()=>{selectedView='home';render()});
retry.onclick = loadGames;

function renderSimilar(game) {
  const destination = $('similarGrid');
  const matches = allGames.filter(g => g.id !== game.id && g.category === game.category).slice(0,12);
  destination.replaceChildren(...matches.map(createTile));
  if (!matches.length) {
    const p = document.createElement('p');
    p.textContent = 'No similar games yet.';
    destination.append(p);
  }
}
function updateFavorite() {
  if (!currentGame) return;
  const isSaved = favorites.has(currentGame.id);
  favoriteButton.setAttribute('aria-pressed', String(isSaved));
  favoriteButton.setAttribute('aria-label', isSaved ? 'Remove from Saved' : 'Save game');
}
const notice = $('loadNotice');
function showProblem(message) {
  playerStatus.textContent = message;
  notice.hidden = false;
}
$('dismissNotice').onclick = () => {
  notice.hidden = true;
  gameFrame?.focus({preventScroll:true});
};
$('retryGame').onclick = () => {
  if (!player.open) return;
  clearExternal();
  launchGame(true);
};
function clearExternal() {
  notice.hidden = true;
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
function launchGame(retrying = false) {
  if (!currentGame || !player.open || gameFrame) return;
  const url = safeUrl(currentGame.url, GAME_HOSTS);
  if (!url) { showProblem('Game unavailable.'); return; }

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
  const active = () => player.open && gameFrame === iframe;
  iframe.addEventListener('load', () => {
    if (!active()) return;
    clearTimeout(frameTimer);
    notice.hidden = true;
    playerStatus.textContent = '';
    iframe.focus({preventScroll:true});
  }, {once:true});
  iframe.addEventListener('error', () => {
    if (!active()) return;
    clearTimeout(frameTimer);
    showProblem('Could not load game.');
  }, {once:true});
  frameTimer = setTimeout(() => {
    if (active()) showProblem('Still loading…');
  }, 15000);
  iframe.src = url;
  gameStage.append(iframe);
  // Enter fullscreen immediately inside the user's Play click.
  enterFullscreen();
  iframe.focus({preventScroll:true});
  if (retrying) return;
  window.rollzivoTrackGame?.(currentGame);
  plays[currentGame.id] = (Number(plays[currentGame.id]) || 0) + 1;
  writeStorage('rollzivo-plays', plays);
  recent=[currentGame.id,...recent.filter(id=>id!==currentGame.id)].slice(0,20);
  writeStorage('rollzivo-recent',recent);
}
playButton.onclick = () => launchGame();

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
        if (!player.open && nativeFullscreenElement() === gameStage) {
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
  updateSavedCount();
  updateFavorite();
};
player.addEventListener('close', () => {
  resetFullscreen();
  clearExternal();
  currentGame = null;
  if (selectedView === 'profile') {
    const focusId = returnFocus?.dataset.gameId;
    render(true);
    returnFocus = [...grid.querySelectorAll('button'), ...restGrid.querySelectorAll('button')]
      .find(b => b.dataset.gameId === focusId);
  }
  if(splitCatalog){
    const id=returnFocus?.dataset.gameId;
    shelves();
    if(!returnFocus?.isConnected)returnFocus=document.querySelector('[data-game-id="'+id+'"]');
  }
  returnFocus?.focus({preventScroll:true});
  returnFocus = null;
  queueAutoLoad();
});

loadGames();


