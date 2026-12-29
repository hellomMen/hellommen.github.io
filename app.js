'use strict';

const FEED = 'https://rss.gamemonetize.com/rssfeed.php?format=json&category=All&type=html5&amount=200&page=1';
const PROXY = 'https://api.allorigins.win/raw?url=' + encodeURIComponent(FEED);
const $ = (id) => document.getElementById(id);
const grid = $('grid'), query = $('query'), categories = $('categoryList');
const catalogInfo = $('catalogInfo'), retry = $('retry');
const box = $('box'), player = $('player'), gameFrame = $('gameFrame');
const gameStage = $('gameStage'), hud = $('hud'), screenGame = $('screenGame');
const start = $('start'), help = $('help');
const navButtons = [...document.querySelectorAll('nav button')];

const originalGames = [
  { id:'local-0', title:'Neon Drift', category:'Racing', mode:0 },
  { id:'local-1', title:'Orbita', category:'Arcade', mode:1 },
  { id:'local-2', title:'Kulla', category:'Puzzles', mode:2 },
  { id:'local-3', title:'Rolling Ball Run Numbers Game', category:'Hypercasual',
    thumb:'rolling.jpg',
    url:'https://html5.gamedistribution.com/3d1d145a54c24d1fabc645b8226904b2/?gd_sdk_referrer_url=' +
      encodeURIComponent(location.origin + location.pathname),
    width:800, height:600 }
];
const originalOrder = [originalGames[3], ...originalGames.slice(0,3)];
const names = originalGames.slice(0,3).map(g => g.title);
const instructions = [
  'Shmang blloqet. Përdor ← → ose prek anën e ekranit.',
  'Kap kristalet. Përdor ← → ose prek anën e ekranit. Ke 3 jetë.',
  'Prek ekranin ose shtyp hapësirën për të vendosur bllokun.'
];
const categoryLabels = {Puzzles:'Puzzle', Shooting:'Shooter', Hypercasual:'Casual'};
const labelFor = (category) => categoryLabels[category] || category;

function readStorage(key, fallback) {
  try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; }
  catch { return fallback; }
}
function writeStorage(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}
const legacyFav = readStorage('games', []);
const legacyPlays = readStorage('plays', []);
const savedFavorites = readStorage('rollzivo-favorites', Array.isArray(legacyFav)
  ? legacyFav.filter(n => Number.isInteger(n) && n >= 0 && n < 4).map(n => 'local-' + n) : []);
let favorites = new Set(Array.isArray(savedFavorites) ? savedFavorites : []);
let plays = readStorage('rollzivo-plays', Object.fromEntries(originalGames.map((g, i) =>
  [g.id, Array.isArray(legacyPlays) ? Number(legacyPlays[i]) || 0 : 0])));
if (!plays || typeof plays !== 'object' || Array.isArray(plays)) plays = {};
let remoteGames = [], allGames = originalOrder.slice();
let selectedCategory = 'All', selectedView = 'home', loadState = 'loading';
let currentGame = null, returnFocus = null, loadVersion = 0, frameTimer;
let mode = 0, lane = 0, time = 0, score = 0, lives = 3;
let items = [], running = false, last, stack = [], x = 0, dir = 1, frame;

function safeUrl(value, hosts) {
  try {
    const u = new URL(value);
    return u.protocol === 'https:' && hosts.includes(u.hostname) && !u.username && !u.password ? u.href : '';
  } catch { return ''; }
}
function normalize(rows) {
  if (!Array.isArray(rows)) throw new Error('Invalid catalog');
  const seen = new Set();
  return rows.flatMap(row => {
    if (!row || typeof row !== 'object') return [];
    const rawId = String(row.id ?? '').trim();
    const id = 'gm-' + rawId;
    const title = String(row.title ?? '').trim();
    const url = safeUrl(row.url, ['html5.gamemonetize.com','html5.gamemonetize.co']);
    const thumb = safeUrl(row.thumb, ['img.gamemonetize.com','img.gamemonetize.co']);
    if (!/^[\w-]+$/.test(rawId) || !title || !url || !thumb || seen.has(id)) return [];
    seen.add(id);
    const dimension = (v, fallback) => {
      const n = Number(v);
      return Number.isFinite(n) && n > 0 && n <= 8192 ? Math.round(n) : fallback;
    };
    return [{ id, title, url, thumb, category:String(row.category || 'Other').trim() || 'Other',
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
    if (games.length < 100) throw new Error('Incomplete catalog');
    return games;
  } finally { clearTimeout(timeout); }
}
async function loadGames() {
  const version = ++loadVersion;
  loadState = 'loading';
  render();
  // The local static file is preferred; the public proxy is only a fallback.
  for (const source of ['./games.json', FEED, PROXY]) {
    try {
      const games = await fetchCatalog(source);
      if (version !== loadVersion) return;
      remoteGames = games;
      allGames = [...originalOrder, ...remoteGames];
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
  if (Number.isInteger(game.mode)) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 520;
    canvas.setAttribute('aria-hidden','true');
    tile.append(canvas);
    paint(canvas, game.mode);
  } else {
    const img = document.createElement('img');
    img.src = game.thumb;
    img.alt = '';
    img.loading = 'lazy';
    img.decoding = 'async';
    img.onerror = () => { img.remove(); };
    tile.append(img);
  }
  const name = document.createElement('span');
  name.className = 'game-name';
  name.textContent = game.title;
  tile.append(name);
  tile.onclick = () => openGame(game, tile);
  return tile;
}
function visibleGames() {
  const term = query.value.trim().toLocaleLowerCase();
  let games = allGames.filter(g => (selectedCategory === 'All' || g.category === selectedCategory)
    && g.title.toLocaleLowerCase().includes(term));
  if (selectedView === 'profile') games = games.filter(g => favorites.has(g.id));
  // Trending reflects the visitor's local play history, not global statistics.
  if (selectedView === 'trending') games.sort((a,b) => (plays[b.id] || 0) - (plays[a.id] || 0));
  if (selectedView === 'new') games.sort((a,b) => Number(b.id.startsWith('gm-')) - Number(a.id.startsWith('gm-')));
  return games;
}
function render() {
  navButtons.forEach(b => {
    b.classList.toggle('active', b.id === selectedView);
    b.setAttribute('aria-pressed', String(b.id === selectedView));
  });
  renderCategories();
  const games = visibleGames();
  const fragment = document.createDocumentFragment();
  for (const game of games) fragment.append(createTile(game));
  if (!games.length) {
    const message = document.createElement('p');
    message.textContent = selectedView === 'profile' ? 'Prek ♡ gjatë lojës për ta ruajtur këtu.' : 'Nuk u gjet asnjë lojë.';
    fragment.append(message);
  }
  grid.replaceChildren(fragment);
  const status = loadState === 'loading' ? ' · Duke ngarkuar lojërat…'
    : loadState === 'error' ? ' · Feed-i nuk u ngarkua; lojërat lokale janë në dispozicion.' : '';
  catalogInfo.textContent = games.length + ' nga ' + allGames.length + ' lojëra' + status;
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
  const destination = Number.isInteger(game.mode) ? $('localSimilar') : $('similarGrid');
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
  const dialog = Number.isInteger(currentGame.mode) ? box : player;
  const button = dialog.querySelector('[data-favorite]');
  const saved = favorites.has(currentGame.id);
  button.textContent = saved ? '♥' : '♡';
  button.setAttribute('aria-pressed', String(saved));
  button.setAttribute('aria-label', saved ? 'Hiq nga të preferuarat' : 'Ruaj si të preferuar');
}
function stopLocal() {
  running = false;
  cancelAnimationFrame(frame);
}
function clearExternal() {
  clearTimeout(frameTimer);
  gameFrame.src = 'about:blank';
  $('playerStatus').textContent = '';
}
function resetFullscreen() {
  if (document.fullscreenElement) document.exitFullscreen().catch(()=>{});
  for (const stage of document.querySelectorAll('.fullscreen-fallback')) {
    stage.classList.remove('fullscreen-fallback');
    stage.querySelector('.exit-fallback')?.remove();
  }
}
function openGame(game, tile) {
  if (!player.open && !box.open) returnFocus = tile;
  stopLocal();
  clearExternal();
  resetFullscreen();
  currentGame = game;
  plays[game.id] = (Number(plays[game.id]) || 0) + 1;
  writeStorage('rollzivo-plays', plays);
  const local = Number.isInteger(game.mode);
  const dialog = local ? box : player;
  const other = local ? player : box;
  if (other.open) other.close();
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  if (local) {
    mode = game.mode;
    $('localTitle').textContent = game.title;
    start.textContent = 'Fillo';
    start.click();
  } else {
    $('gameTitle').textContent = game.title;
    gameFrame.title = game.title;
    gameFrame.src = game.url;
    const ratio = game.height / game.width;
    gameStage.style.height = 'min(76dvh, ' + Math.max(320,Math.min(850,1100*ratio)) + 'px)';
    $('playerStatus').textContent = 'Duke hapur lojën…';
    frameTimer = setTimeout(() => {
      $('playerStatus').textContent = 'Nëse loja nuk shfaqet, kontrollo internetin ose provo një lojë tjetër.';
    }, 15000);
  }
  updateFavorite();
  renderSimilar(game);
}
gameFrame.addEventListener('load', () => {
  if (!player.open || !currentGame || gameFrame.src === 'about:blank') return;
  clearTimeout(frameTimer);
  $('playerStatus').textContent = '';
});
async function fullscreen(dialog) {
  const stage = dialog.querySelector('.stage');
  if (document.fullscreenElement) {
    await document.exitFullscreen().catch(()=>{});
    return;
  }
  if (stage.classList.contains('fullscreen-fallback')) {
    resetFullscreen();
    return;
  }
  try {
    if (!stage.requestFullscreen) throw new Error('Fullscreen unavailable');
    await stage.requestFullscreen();
  } catch {
    stage.classList.add('fullscreen-fallback');
    const exit = document.createElement('button');
    exit.className = 'exit-fallback';
    exit.textContent = '✕ Kthehu';
    exit.onclick = resetFullscreen;
    stage.append(exit);
  }
}
for (const dialog of [box,player]) {
  dialog.querySelector('[data-close]').onclick = () => dialog.close();
  dialog.querySelector('[data-fullscreen]').onclick = () => fullscreen(dialog);
  dialog.querySelector('[data-favorite]').onclick = () => {
    if (!currentGame) return;
    if (favorites.has(currentGame.id)) favorites.delete(currentGame.id);
    else favorites.add(currentGame.id);
    writeStorage('rollzivo-favorites', [...favorites]);
    updateFavorite();
  };
  dialog.addEventListener('close', () => {
    if (box.open || player.open) return;
    stopLocal();
    clearExternal();
    resetFullscreen();
    currentGame = null;
    const focusId = returnFocus?.dataset.gameId;
    render();
    if (focusId) [...grid.querySelectorAll('button')].find(b => b.dataset.gameId === focusId)?.focus();
  });
}

// Original Rollzivo canvas artwork and three local game engines.
function paint(el,m,live=false){
let c=el.getContext('2d'),w=el.width,h=el.height,a=w/2
c.save();c.scale(h/520,h/520);a*=520/h;w*=520/h
function rect(color,...v){c.fillStyle=color;c.fillRect(...v)}
function poly(color,...v){c.fillStyle=color;c.beginPath();for(let i=0;i<v.length;i+=2)c.lineTo(v[i],v[i+1]);c.fill()}
function disc(color,X,Y,r){c.fillStyle=color;c.beginPath();c.arc(X,Y,r,0,7);c.fill()}
let g=c.createLinearGradient(0,0,0,520)
;[['#140e43','#8527b6','#ff538c','#231353'],['#050d37','#1841a2','#18cddb','#092d61'],['#351568','#e44b83','#ffac71','#772963']][m].forEach((v,i)=>g.addColorStop([0,.33,.54,1][i],v))
rect(g,0,0,w,520)
for(let i=1;i<240;i++)disc('#ffffffaa',i*163.1%w,i*i*7.31%310,i%3*.7)
c.shadowBlur=45;c.shadowColor=m===1?'cyan':'#ff5981'
let sun=c.createLinearGradient(0,25,0,260);sun.addColorStop(0,m===1?'#88ffff':'#fff688');sun.addColorStop(1,m===1?'#4148ed':'#ff167e')
disc(sun,a,167,133);c.shadowBlur=0
if(!m){
for(let j=0;j<10;j++)rect('#ba348e',a-133,143+j*14,266,2+j*.65)
for(let i=0;i<100;i++){
let X=a+(i%2?1:-1)*(60+i*14),Y=235-Math.min(190,i*8)*(.35+.65*Math.sin(i*75)**2)
rect('#251350',X-24,Y,49,300-Y);rect('#a34cff',X-24,Y,2,300-Y)
for(let k=0;k<15;k++)rect(k%3?'#5341c5':'#ff47c8',X-17+k%3*12,Y+8+Math.floor(k/3)*14,6,5)
}}
if(m===2){
function block(X,y,r,i){
let col=['#6c58ff','#20e1cb','#ffbd39','#ff5474'][i%4]
poly(col,X-r,y,X,y-41,X+r,y,X,y+41)
poly(col,X-r,y,X,y+41,X+r,y,X+r,y+33,X,y+74,X-r,y+33)
poly('#170d4877',X,y+41,X+r,y,X+r,y+33,X,y+74)
poly('#ffffff44',X-r,y,X,y-41,X+r,y,X,y+41)}
if(live){stack.slice(-9).forEach((s,i,l)=>block(a+s.x,397-i*33,s.r,s.i));block(a+x,397-Math.min(9,stack.length)*33,stack.at(-1).r,stack.length)}
else for(let i=0;i<9;i++)block(a+(i===8?75:0),396-i*36,162,i)
}else{
rect(m?'#07193a':'#100e31',0,270,w,250)
for(let i=-18;i<=18;i++)poly(m?'#20679d':'#742698',a+i*10,270,a+i*150,520,a+i*150+3,520)
for(let i=0;i<13;i++)rect(m?'#23749f':'#762fa4',0,270+250*((i+(live?time*2%1:0))/13)**3,w,2)
for(let i of [-3,-1,1,3])poly(Math.abs(i)==3?'#ff48cf':'#6353ff',a+i*7,270,a+i*130,520,a+i*130+7,520)
if(live)for(let o of items){
let f=1/o.z,X=a+o.l*200*f,Y=260+166*f,r=48*f
if(m){poly('#70ffff',X,Y-2*r,X+r,Y-r,X,Y,X-r,Y-r);poly('#166dfe',X,Y-2*r,X+r,Y-r,X,Y)}
else{rect('#fa315f',X-r,Y-r*1.6,r*2,r*1.6);poly('#ffbe73',X-r,Y-r*1.6,X+r,Y-r*1.6,X+r*.7,Y-r*2,X-r*.7,Y-r*2)}}
c.translate(a+(live?lane*200:0),live?427:411);let scale=live?.39:1;c.scale(scale,scale)
c.shadowBlur=25;c.shadowColor='cyan'
if(m){poly('#eeeaff',0,-248,181,25,45,-10,0,42,-45,-10,-181,25);poly('#5582ed',0,-248,46,-10,0,42,-46,-10);poly('#101550',0,-189,23,-67,-23,-67);rect('#53ffff',-24,20,48,56)}
else{
rect('#2dedff',-141,23,282,12);c.shadowBlur=0
poly('#db43ff',-186,-59,-117,-88,-84,-137,84,-137,117,-88,186,-59,171,21,-171,21)
poly('#291557',-104,-87,-77,-130,77,-130,104,-87)
for(let j=0;j<5;j++)rect('#8341ce',-80-j*4,-125+j*8,160+j*8,3)
poly('#451685',-186,-59,186,-59,172,26,-172,26)
rect('#100d2c',-160,-46,320,48);rect('#100d2c',-163,4,326,32)
for(let i of [-1,1]){c.save();c.scale(i,1);c.shadowColor='#ff005f';c.shadowBlur=18;rect('#ff2067',41,-40,113,22);rect('#fff4bb',44,-35,106,5);rect('#55fbff',81,9,71,4);c.restore()}
rect('#ffdc8f',-27,-30,54,21);rect('#181332',-183,-90,366,9);rect('#181332',-134,-85,8,23);rect('#181332',126,-85,8,23)
}}
c.restore()}
function statusLine(){hud.textContent=names[mode]+' · '+score+' pikë · Rekordi '+(localStorage['best'+mode]||0)+(mode===1?' · ♥ '+lives:'')}
start.onclick=()=>{
cancelAnimationFrame(frame);start.hidden=true;help.textContent=instructions[mode];running=true;time=score=lane=0;lives=3;x=-260;dir=1;items=[{l:0,z:4}];stack=[{x:0,r:135,i:0}];last=performance.now();tick(last)}
function finish(){running=false;localStorage['best'+mode]=Math.max(score,+localStorage['best'+mode]||0);statusLine();help.textContent='Loja mbaroi! Fitove '+score+' pikë.';start.hidden=false;start.textContent='Luaj përsëri'}
function tick(now){
if(!running)return
let dt=Math.min(.05,(now-last)/1000);last=now;time+=dt
if(mode===2){x+=dir*dt*Math.min(600,205+score*12);if(Math.abs(x)>=270)dir=-Math.sign(x)}
else{
let speed=Math.min(5,1.6+time*.06)
items.forEach(o=>o.z-=dt*speed)
if(items.at(-1).z<6)items.push({z:9,l:Math.floor(Math.random()*3)-1})
if(items[0].z<=1){
let hit=items.shift().l===lane
if(!mode&&hit||mode&&!hit&&!--lives)return finish()
if(!mode||hit)score++
}}
paint(screenGame,mode,true);statusLine();frame=requestAnimationFrame(tick)}
function move(d){
if(!running)return
if(mode!==2){lane=Math.max(-1,Math.min(1,lane+d));return}
let s=stack.at(-1),r=s.r-Math.abs(x-s.x)/2
if(r<=0)return finish()
stack.push({x:(x+s.x)/2,r,i:++score});x=score%2?270:-270;dir=-Math.sign(x)}
screenGame.onpointerdown=e=>move(e.offsetX<screenGame.clientWidth/2?-1:1)
window.addEventListener('keydown', e=>{if(!running)return
if(mode===2?e.code==='Space':['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();if(!e.repeat)move(e.key==='ArrowLeft'?-1:1)}})

render();
loadGames();
