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

async function main() {
  const [latest, hot] = await Promise.all([
    download(FEED), download(FEED.replace('amount=300','popularity=hotgames&company=All&amount=500'))
  ]);
  const fresh = normalize(latest).slice(0,301);
  if (fresh.length < 300) throw new Error('Incomplete latest feed');
  const names = new Set(fresh.map(g => g.title.toLowerCase()));
  const games = fresh.slice();
  for (const game of normalize([...fresh, ...hot]).slice(fresh.length)) {
    const key = game.title.toLowerCase();
    if (names.has(key)) continue;
    names.add(key);
    games.push({...game, hot: true});
    if (games.length === 501) break;
  }
  if (games.length !== 501) throw new Error('Incomplete hot games feed');
  const temporary = OUTPUT + '.tmp';
  await fs.writeFile(temporary, JSON.stringify(games, null, 2) + '\n', 'utf8');
  await fs.rename(temporary, OUTPUT);
  console.log('Saved ' + games.length + ' games in ' + OUTPUT);
}

if (require.main === module) main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
module.exports = { normalize };
