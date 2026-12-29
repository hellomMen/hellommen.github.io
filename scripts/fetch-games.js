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

const sources = ['mostplayed','hotgames','bestgames','editorpicks'];
const CATALOG_SIZE = 601;
async function readList(source) {
  const url = FEED.replace('amount=300','popularity=' + source + '&company=All&amount=500');
  for (let attempt=1; attempt<=3; attempt++) {
    try {
      const rows = normalize(await download(url));
      if (rows.length < 100) throw Error('Incomplete feed');
      return rows;
    } catch (error) {
      console.warn(source,attempt,error.message);
      if (attempt<3) await new Promise(resolve=>setTimeout(resolve,attempt*1500));
    }
  }
  return [];
}

function build(previous, lists) {
  if (!Array.isArray(previous) || previous.length !== CATALOG_SIZE ||
      normalize(previous).length !== CATALOG_SIZE) throw Error('Invalid curated catalog');
  // Reorder only the owner's approved games, with no automatic additions.
  return rankGames(previous, lists);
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
  if (lists.some(list=>!list.length) && previous.length===CATALOG_SIZE) {
    console.warn('Feed unavailable, using last complete catalog');
    return;
  }
  const games=build(previous,lists);
  await fs.writeFile(OUTPUT+'.tmp',JSON.stringify(games)+'\n');
  await fs.rename(OUTPUT+'.tmp',OUTPUT);
}
if (require.main===module) main().catch(error=>{console.error(error);process.exitCode=1});
module.exports={normalize,build,rankGames};
