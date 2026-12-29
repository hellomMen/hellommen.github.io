'use strict';

const GAME_HOSTS = ['html5.gamemonetize.com', 'html5.gamemonetize.co', 'html5.gamemonetize.games'];
const IMAGE_HOSTS = ['img.gamemonetize.com', 'img.gamemonetize.co'];
const priorityGames = [
  {
    "id": "39590",
    "title": "KEEL POP!",
    "slug": "keel-pop-39590",
    "category": "Puzzles",
    "thumb": "https://img.gamemonetize.com/jocgrr3kuq8wo62jejam9tcrhdnrh5ty/512x384.jpg",
    "url": "https://html5.gamemonetize.co/jocgrr3kuq8wo62jejam9tcrhdnrh5ty/",
    "width": 1280,
    "height": 720
  },
  {
    "id": "39588",
    "title": "Rumble Trail",
    "slug": "rumble-trail-39588",
    "category": "Racing",
    "thumb": "https://img.gamemonetize.com/o1zgzbicoz4n678qgwstw2ndm8i8f87p/512x384.jpg",
    "url": "https://html5.gamemonetize.co/o1zgzbicoz4n678qgwstw2ndm8i8f87p/",
    "width": 120,
    "height": 720
  },
  {
    "id": "39589",
    "title": "Nitronight",
    "slug": "nitronight-39589",
    "category": "Racing",
    "thumb": "https://img.gamemonetize.com/qfpwfz1tomnc0e5k7kl1g93p8bw16gzb/512x384.jpg",
    "url": "https://html5.gamemonetize.co/qfpwfz1tomnc0e5k7kl1g93p8bw16gzb/",
    "width": 1280,
    "height": 720
  },
  {
    "id": "39586",
    "title": "Brrgains R Ice",
    "slug": "brrgains-r-ice-39586",
    "category": "Adventure",
    "thumb": "https://img.gamemonetize.com/i0x6dz3b60dbdp0p8bjdexaukvllmihi/512x384.jpg",
    "url": "https://html5.gamemonetize.co/i0x6dz3b60dbdp0p8bjdexaukvllmihi/",
    "width": 800,
    "height": 600
  },
  {
    "id": "39585",
    "title": "Demolition derby bash",
    "slug": "demolition-derby-bash-39585",
    "category": "Racing",
    "thumb": "https://img.gamemonetize.com/ir8ux5493h1kwzsht0fpbqkap1wk6hyf/512x384.jpg",
    "url": "https://html5.gamemonetize.co/ir8ux5493h1kwzsht0fpbqkap1wk6hyf/",
    "width": 800,
    "height": 600
  },
  {
    "id": "39584",
    "title": "Undertow: Rising Tides",
    "slug": "undertow-rising-tides-39584",
    "category": "Racing",
    "thumb": "https://img.gamemonetize.com/4iipiusz5ax4ocydarm8du5nwmzluofq/512x384.jpg",
    "url": "https://html5.gamemonetize.co/4iipiusz5ax4ocydarm8du5nwmzluofq/",
    "width": 800,
    "height": 600
  },
  {
    "id": "39583",
    "title": "Sprayfin Rivals",
    "slug": "sprayfin-rivals-39583",
    "category": "Racing",
    "thumb": "https://img.gamemonetize.com/v9va92no29woyeh3ojst7dr5s01t8j8l/512x384.jpg",
    "url": "https://html5.gamemonetize.co/v9va92no29woyeh3ojst7dr5s01t8j8l/",
    "width": 960,
    "height": 540
  },
  {
    "id": "39582",
    "title": "SWAT Outpost 3D",
    "slug": "swat-outpost-3d-39582",
    "category": "Shooting",
    "thumb": "https://img.gamemonetize.com/gcxzobb0mpr65bsi4hh9qny46yr3fqqs/512x384.jpg",
    "url": "https://html5.gamemonetize.co/gcxzobb0mpr65bsi4hh9qny46yr3fqqs/",
    "width": 1280,
    "height": 720
  },
  {
    "id": "39580",
    "title": "Sofalanche",
    "slug": "sofalanche-39580",
    "category": "Racing",
    "thumb": "https://img.gamemonetize.com/1qsqdeuhlrbf6a792jl7x08k8nkdzl5x/512x384.jpg",
    "url": "https://html5.gamemonetize.co/1qsqdeuhlrbf6a792jl7x08k8nkdzl5x/",
    "width": 1280,
    "height": 720
  },
  {
    "id": "39579",
    "title": "Evolution Simulator",
    "slug": "evolution-simulator-39579",
    "category": "Adventure",
    "thumb": "https://img.gamemonetize.com/rnngyjz7c618y4crj6eunvne8gm7stpw/512x384.jpg",
    "url": "https://html5.gamemonetize.co/rnngyjz7c618y4crj6eunvne8gm7stpw/",
    "width": 1280,
    "height": 720
  },
  {
    "id": "39577",
    "title": "Blackout Inn",
    "slug": "blackout-inn-39577",
    "category": "Shooting",
    "thumb": "https://img.gamemonetize.com/g7n9mo742wj0nij3gqfggeykbeo8ji5z/512x384.jpg",
    "url": "https://html5.gamemonetize.co/g7n9mo742wj0nij3gqfggeykbeo8ji5z/",
    "width": 1280,
    "height": 720
  },
  {
    "id": "39576",
    "title": "City Runner Dash",
    "slug": "city-runner-dash-39576",
    "category": "Hypercasual",
    "thumb": "https://img.gamemonetize.com/ad4h3cqnv164pdohliwa2b6zcugo0k5g/512x384.jpg",
    "url": "https://html5.gamemonetize.co/ad4h3cqnv164pdohliwa2b6zcugo0k5g/",
    "width": 960,
    "height": 640
  },
  {
    "id": "39575",
    "title": "Mumbai Rush: Tuk Tuk 3D",
    "slug": "mumbai-rush-tuk-tuk-3d-39575",
    "category": "Racing",
    "thumb": "https://img.gamemonetize.com/cdbdon34qc2x9gvgdst2qg1oonqgwseb/512x384.jpg",
    "url": "https://html5.gamemonetize.co/cdbdon34qc2x9gvgdst2qg1oonqgwseb/",
    "width": 1280,
    "height": 720
  },
  {
    "id": "39574",
    "title": "Blocky 3D Tycoon",
    "slug": "blocky-3d-tycoon-39574",
    "category": "Hypercasual",
    "thumb": "https://img.gamemonetize.com/lx6spufe3cv7lbei6axhu6uu5m1wxsrm/512x384.jpg",
    "url": "https://html5.gamemonetize.co/lx6spufe3cv7lbei6axhu6uu5m1wxsrm/",
    "width": 800,
    "height": 600
  },
  {
    "id": "39572",
    "title": "Duckturn Bay",
    "slug": "duckturn-bay-39572",
    "category": "Puzzles",
    "thumb": "https://img.gamemonetize.com/1f8tttd3mbyhmstk4w2wgpvdeejdnm79/512x384.jpg",
    "url": "https://html5.gamemonetize.co/1f8tttd3mbyhmstk4w2wgpvdeejdnm79/",
    "width": 1280,
    "height": 720
  },
  {
    "id": "39571",
    "title": "SIEGE BREAK",
    "slug": "siege-break-39571",
    "category": "Adventure",
    "thumb": "https://img.gamemonetize.com/svodpakl01pxxwihhy4a5ob54ugu26jb/512x384.jpg",
    "url": "https://html5.gamemonetize.co/svodpakl01pxxwihhy4a5ob54ugu26jb/",
    "width": 800,
    "height": 600
  },
  {
    "id": "39570",
    "title": "Sector Zero Owerwatch",
    "slug": "sector-zero-owerwatch-39570",
    "category": "Shooting",
    "thumb": "https://img.gamemonetize.com/eowwkb449bo6x9itlrw239g7gvn00d9w/512x384.jpg",
    "url": "https://html5.gamemonetize.co/eowwkb449bo6x9itlrw239g7gvn00d9w/",
    "width": 800,
    "height": 600
  },
  {
    "id": "39569",
    "title": "Clutch Riot",
    "slug": "clutch-riot-39569",
    "category": "Racing",
    "thumb": "https://img.gamemonetize.com/bmld4l6cfma0pj0lj3g4hl2pxdkews9v/512x384.jpg",
    "url": "https://html5.gamemonetize.co/bmld4l6cfma0pj0lj3g4hl2pxdkews9v/",
    "width": 800,
    "height": 600
  },
  {
    "id": "39568",
    "title": "SWAT OPS: Bodycamera",
    "slug": "swat-ops-bodycamera-39568",
    "category": "Shooting",
    "thumb": "https://img.gamemonetize.com/8rvylw8o88om6j2he8n17c9e5jp5x7bz/512x384.jpg",
    "url": "https://html5.gamemonetize.co/8rvylw8o88om6j2he8n17c9e5jp5x7bz/",
    "width": 1366,
    "height": 768
  },
  {
    "id": "39567",
    "title": "Mr. Green",
    "slug": "mr-green-39567",
    "category": "Adventure",
    "thumb": "https://img.gamemonetize.com/5085l7f8kbuui8zlc777xt28ks1m9y66/512x384.jpg",
    "url": "https://html5.gamemonetize.co/5085l7f8kbuui8zlc777xt28ks1m9y66/",
    "width": 1280,
    "height": 720
  },
  {
    "id": "34369",
    "title": "Obby Rescue",
    "slug": "obby-rescue-34369",
    "category": "Hypercasual",
    "thumb": "https://img.gamemonetize.com/15xmgy0og4ojairdvytqcm0je1zv5xzz/512x384.jpg",
    "url": "https://html5.gamemonetize.co/15xmgy0og4ojairdvytqcm0je1zv5xzz/",
    "width": 480,
    "height": 800
  },
  {
    "id": "31931",
    "title": "Granny Chapter 3 High School",
    "slug": "granny-chapter-3-high-school-31931",
    "category": "Action",
    "thumb": "https://img.gamemonetize.com/ehnw198451t7cygffbjrs4ac50ue011k/512x384.jpg",
    "url": "https://html5.gamemonetize.co/ehnw198451t7cygffbjrs4ac50ue011k/",
    "width": 900,
    "height": 600
  },
  {
    "id": "30439",
    "title": "Mini Bartender Game",
    "slug": "mini-bartender-game-30439",
    "category": "Clicker",
    "thumb": "https://img.gamemonetize.com/cmqty6741av9dx7dxsfw7yulhj45qqgr/512x384.jpg",
    "url": "https://html5.gamemonetize.co/cmqty6741av9dx7dxsfw7yulhj45qqgr/",
    "width": 550,
    "height": 750
  },
  {
    "id": "34445",
    "title": "The Gungame",
    "slug": "the-gungame-34445",
    "category": "Hypercasual",
    "thumb": "https://img.gamemonetize.com/r8cbz6fzaaeki3m0logah9z9d48zft4t/512x384.jpg",
    "url": "https://html5.gamemonetize.co/r8cbz6fzaaeki3m0logah9z9d48zft4t/",
    "width": 1100,
    "height": 600
  },
  {
    "id": "1110",
    "title": "Geometry Dash Bloodbath",
    "slug": "geometry-dash-bloodbath-1110",
    "category": "Arcade",
    "thumb": "https://img.gamemonetize.com/vprj427n2nce955l5x81ewf1t3hohmfd/512x384.jpg",
    "url": "https://html5.gamemonetize.co/vprj427n2nce955l5x81ewf1t3hohmfd/",
    "width": 800,
    "height": 600
  },
  {
    "id": "31612",
    "title": "Mad Max Zombie Arena",
    "slug": "mad-max-zombie-arena-31612",
    "category": "Racing",
    "thumb": "https://img.gamemonetize.com/gmyo0eoy41wbibg657zurkl3zio5nt8f/512x384.jpg",
    "url": "https://html5.gamemonetize.co/gmyo0eoy41wbibg657zurkl3zio5nt8f/",
    "width": 900,
    "height": 550
  },
  {
    "id": "28956",
    "title": "NextBoot Horror Online",
    "slug": "nextboot-horror-online-28956",
    "category": "Adventure",
    "thumb": "https://img.gamemonetize.com/yr9mf562kof41vm1emecwl7ddfpth8oi/512x384.jpg",
    "url": "https://html5.gamemonetize.co/yr9mf562kof41vm1emecwl7ddfpth8oi/",
    "width": 800,
    "height": 600
  },
  {
    "id": "39501",
    "title": "Relaxing Games Cozy Fun",
    "slug": "relaxing-games-cozy-fun-39501",
    "category": "Puzzles",
    "thumb": "https://img.gamemonetize.com/0tyrx01o7y4sygzdu327hak4ksxbcu37/512x384.jpg",
    "url": "https://html5.gamemonetize.co/0tyrx01o7y4sygzdu327hak4ksxbcu37/",
    "width": 1280,
    "height": 720
  },
  {
    "id": "30992",
    "title": "Fishing Life",
    "slug": "fishing-life-30992",
    "category": "Clicker",
    "thumb": "https://img.gamemonetize.com/ng5uppghvrf634jdlnfwu7u9m00j5yyx/512x384.jpg",
    "url": "https://html5.gamemonetize.co/ng5uppghvrf634jdlnfwu7u9m00j5yyx/",
    "width": 750,
    "height": 1624
  },
  {
    "id": "35716",
    "title": "Fruit Jam Master",
    "slug": "fruit-jam-master-35716",
    "category": "Puzzles",
    "thumb": "https://img.gamemonetize.com/utagaibvfznnd8uv6mia0spy81mlubxy/512x384.jpg",
    "url": "https://html5.gamemonetize.co/utagaibvfznnd8uv6mia0spy81mlubxy/",
    "width": 750,
    "height": 1334
  },
  {
    "id": "37134",
    "title": "Variety Mecha",
    "slug": "variety-mecha-37134",
    "category": "Shooting",
    "thumb": "https://img.gamemonetize.com/lcw5kj735t9wseirvvxd5rtdj2jx5d1m/512x384.jpg",
    "url": "https://html5.gamemonetize.co/lcw5kj735t9wseirvvxd5rtdj2jx5d1m/",
    "width": 1280,
    "height": 720
  },
  {
    "id": "33059",
    "title": "Build Your Vehicle Run",
    "slug": "build-your-vehicle-run-33059",
    "category": "Hypercasual",
    "thumb": "https://img.gamemonetize.com/cp974vc56hy4rr4732500z5n3c04aefh/512x384.jpg",
    "url": "https://html5.gamemonetize.co/cp974vc56hy4rr4732500z5n3c04aefh/",
    "width": 750,
    "height": 1334
  },
  {
    "id": "31558",
    "title": "Merge Gun Fps Shooting Zombie",
    "slug": "merge-gun-fps-shooting-zombie-31558",
    "category": "Shooting",
    "thumb": "https://img.gamemonetize.com/fbdxl3fqrfnce405bag3rkhb9zyc7gxm/512x384.jpg",
    "url": "https://html5.gamemonetize.co/fbdxl3fqrfnce405bag3rkhb9zyc7gxm/",
    "width": 720,
    "height": 1280
  }
];
const excludedIds = new Set(["6234","20534"]);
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
    const rows = await response.json();
    const games = normalize(rows);
    if (games.length !== CATALOG_SIZE) throw new Error('Incomplete catalog');
    return normalize([...priorityGames, ...rows].filter(g=>!excludedIds.has(String(g?.id))));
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
      const pinned=priorityGames.map(g=>'gm-'+g.id);
      const order=g=>pinned.includes(g.id)?pinned.indexOf(g.id):pinned.length+(covers.includes(g.id)?covers.indexOf(g.id):99);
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


