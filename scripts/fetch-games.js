'use strict';

const fs = require('node:fs/promises');
const path = require('node:path');

const FEED = 'https://rss.gamemonetize.com/rssfeed.php?format=json&category=All&type=html5&amount=300&page=1';
const OUTPUT = path.resolve(__dirname, '..', 'games.json');

function safeUrl(value, kind) {
  try {
    const u = new URL(value);
    const h = u.hostname;
    const allowed = kind === 'game'
      ? ['html5.gamemonetize.com', 'html5.gamemonetize.co', 'html5.gamemonetize.games']
      : ['img.gamemonetize.com', 'img.gamemonetize.co'];
    return u.protocol === 'https:' && allowed.includes(h) && !u.username && !u.password && !u.port
      ? u.href : '';
  } catch { return ''; }
}

function normalize(rows) {
  if (!Array.isArray(rows)) throw new Error('Expected a JSON array from GameMonetize');
  const seen = new Set(), urls = new Set();
  const games = [];
  for (const row of rows) {
    if (!row || typeof row !== 'object') continue;
    const id = String(row.id ?? '').trim();
    const title = String(row.title ?? '').trim();
    const url = safeUrl(row.url, 'game');
    const thumb = safeUrl(row.thumb, 'image');
    if (id === '40') continue; // Removed by the site owner.
    if (!id || !title || !url || !thumb || seen.has(id) || urls.has(url)) continue;
    if (!/^[\w-]+$/.test(id)) continue;
    seen.add(id);
    urls.add(url);
    const slug = title.normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
      .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'game';
    const dimension = (value, fallback) => {
      const n = Number(value);
      return Number.isFinite(n) && n > 0 && n <= 8192 ? Math.round(n) : fallback;
    };
    games.push({
      id, title, slug: slug + '-' + id,
      category: String(row.category || 'Other').trim() || 'Other',
      thumb, url,
      width: dimension(row.width, 800),
      height: dimension(row.height, 600)
    });
  }
  return games;
}

async function download(FEED) {
  const response = await fetch(FEED, {
    headers: { Accept: 'application/json', 'User-Agent': 'Rollzivo-feed-updater/1.0' },
    signal: AbortSignal.timeout(45000),
    redirect: 'follow'
  });
  if (!response.ok) throw new Error('Feed HTTP ' + response.status);
  return await response.json();
}

const sources = ['mostplayed','hotgames','bestgames','editorpicks','iomostplayed'];
async function readList(source) {
  const io = source === 'iomostplayed';
  const url = FEED.replace('category=All',io?'category=.IO':'category=All')
    .replace('amount=300','popularity=' + (io?'mostplayed':source) + '&company=All&amount=' + (io?50:500));
  for (let attempt=1; attempt<=3; attempt++) {
    try {
      const rows = normalize(await download(url));
      if (rows.length < (io?5:100)) throw Error('Incomplete feed');
      return rows;
    } catch (error) {
      console.warn(source,attempt,error.message);
      if (attempt<3) await new Promise(resolve=>setTimeout(resolve,attempt*1500));
    }
  }
  return [];
}

function build(previous, lists) {
  const base = previous.length===501 ? previous : previous.filter(g=>g.original);
  if (base.length!==501 || normalize(base).length!==501) throw Error('Invalid base catalog');
  const originals = new Map(base.map(g=>[g.id,g]));
  const ids = new Set(), paths = new Set(), names = new Set(), slugs = new Set();
  const titleKey = g => g.title.toLowerCase().replace(/[^a-z0-9]+/g,'');
  const pathKey = g => new URL(g.url).pathname.replaceAll('/','');
  const reserve = g => {
    ids.add(g.id); paths.add(pathKey(g)); names.add(titleKey(g)); slugs.add(g.slug);
  };
  base.forEach(reserve);
  const ranked = new Map();
  // Preserve order within each publisher list. Most Played and Hot get two slots each.
  const queues = lists.map(list=>list.slice());
  while (queues.slice(0,4).some(q=>q.length)) {
    for (const i of [0,1,2,0,1,3]) {
      const game = queues[i].shift();
      if (game && !ranked.has(game.id)) ranked.set(game.id,game);
    }
  }
  const chosen = new Map(base.map(g=>[g.id,{...g,original:true}]));
  function add(g) {
    if (g.id==='40' || chosen.size>=1001 || ids.has(g.id) || slugs.has(g.slug) ||
        paths.has(pathKey(g)) || names.has(titleKey(g))) return false;
    reserve(g);
    chosen.set(g.id,g);
    return true;
  }
  // Keep the user's explicitly featured game in the catalog on daily refreshes.
  const pinned = previous.find(game => game.id === '13446') || ranked.get('13446');
  if (pinned && normalize([pinned]).length === 1) add(pinned);
  for (const category of ['.IO','3D','Action','Racing','Shooting','Puzzles','Hypercasual','Adventure']) {
    let count=0;
    for (const g of category==='.IO'?lists[4]:ranked.values()) {
      if (g.category===category && add(g) && ++count===8) break;
    }
  }
  for (const g of ranked.values()) add(g);
  if (chosen.size!==1001) throw Error('Incomplete selection');
  return rankGames([...chosen.values()], lists);
}

// Prioritize high places in Most Played, Hot Games and Best Games.
// Editor Picks contributes a smaller discovery signal. No synthetic counts.
function rankGames(games, lists) {
  const scores = new Map();
  [2.4, 2, 1.6, 0.4].forEach((weight, source) => {
    lists[source].forEach(({id}, index) => {
      scores.set(id, (scores.get(id) || 0) + weight / (13 + index));
    });
  });
  return games.slice().sort((a,b) => (scores.get(b.id)||0) - (scores.get(a.id)||0)
    || Number(b.id)-Number(a.id))
    .map((game,i)=>{
      const {id,title,slug,category,thumb,url,width,height}=game;
      return {id,title,slug,category,thumb,url,width,height,original:game.original===true,rank:i+1,featured:i<60};
    });
}
async function main() {
  const previous = JSON.parse(await fs.readFile(OUTPUT,'utf8'));
  const lists = await Promise.all(sources.map(readList));
  if (lists.some(list=>!list.length) && previous.length===1001) {
    console.warn('Feed unavailable, using last complete catalog');
    return;
  }
  const games=build(previous,lists);
  await fs.writeFile(OUTPUT+'.tmp',JSON.stringify(games)+'\n');
  await fs.rename(OUTPUT+'.tmp',OUTPUT);
}
if (require.main===module) main().catch(error=>{console.error(error);process.exitCode=1});
module.exports={normalize,build,rankGames};
