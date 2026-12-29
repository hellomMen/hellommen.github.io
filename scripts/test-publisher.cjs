const vm = require('node:vm'), fs = require('node:fs'), assert = require('node:assert/strict');
const path = require('node:path'), { normalize } = require('./fetch-games.js');
const data = JSON.parse(fs.readFileSync(path.join(__dirname,'..','games.json')));
assert.equal(data.length,689);
for(const k of ['id','slug','url']) assert.equal(new Set(data.map(g=>g[k])).size,data.length);
assert.ok(data.every((g,i)=>g.rank===i+1 && g.featured===(i<100)));
const sample = data[0];
const berlin = data.find(g=>g.id==='13446');
assert.ok(berlin, 'retain Subway Surfers In Berlin in the catalog');
assert.ok(!data.some(g=>g.id==='40'),'removed game must not be in the catalog');
assert.equal(normalize([{...berlin,id:'40'}]).length,0,'daily feed excludes the removed game');
const order=[39538,39537,39536,36332,39532,39535,15643,38516,12592,37356,36954].map(String);
const homeGames=[...order.map(id=>data.find(g=>g.id===id)),...data.filter(g=>!order.includes(g.id))];
const {rankGames,build,TOP_IDS}=require('./fetch-games.js');
assert.equal(TOP_IDS.length,100);
assert.deepEqual(data.slice(0,100).map(g=>g.id),TOP_IDS);
const otherGames=data.filter(g=>g.id!==berlin.id);
const removedId='14675';
const refreshed=build(data,[[{...sample,id:removedId},...otherGames],[],[],[]]);
assert.deepEqual(refreshed.map(g=>g.id).sort(),data.map(g=>g.id).sort(),'daily refresh must keep exactly the curated games');
assert.deepEqual(refreshed.slice(0,100).map(g=>g.id),TOP_IDS);
assert.equal(rankGames(data.slice(0,2),[[data[0]],[data[1]],[data[1]],[]])[0].id,data[1].id);
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const introMarkup=html.match(/<div id="gameIntro"[^>]*>([\s\S]*?)<\/div>/)[1];
assert.match(introMarkup,/<img id="gameCover"[^>]*>/);
assert.match(introMarkup,/<img id="gameBackdrop"[^>]*>/);
assert.match(introMarkup,/<button[^>]*>.*Play<\/button>/);
assert.doesNotMatch(introMarkup,/GameMonetize|Luaj|<iframe/);
assert.doesNotMatch(html,/Privatësia dhe reklamat|← Kthehu|Load More/);
assert.match(html,/<div id="loadSentinel"/);
assert.equal(normalize([...data, {...sample,id:'copy'}, {...sample,id:'other',url:'https://example.com/a'}]).length,data.length);
assert.equal(normalize([{...sample,url:'https://html5.gamemonetize.co:444/a'}]).length,0);
assert.equal(normalize([{...sample,url:'https://html5.gamemonetize.games/abc/'}]).length,1);
const els=new Map(), ls=new Map();
class E {
 constructor(tag='div',id=''){this.tagName=tag.toUpperCase();this.id=id;this.children=[];this.dataset={};this.style={};this.events={};this.hidden=false;this.open=false;this.value='';this.textContent='';this.src='';const classes=new Set();this.classList={toggle(){},contains:x=>classes.has(x),remove:x=>classes.delete(x),add:x=>classes.add(x)}}
 append(...nodes){for(const n of nodes){if(n.tagName==='FRAGMENT')this.append(...n.children);else{this.children.push(n);n.parent=this}}}
 replaceChildren(...nodes){this.children=[];this.append(...nodes)}
 remove(){if(this.parent)this.parent.children=this.parent.children.filter(n=>n!==this)}
 setAttribute(k,v){this[k]=v}
 addEventListener(k,v){this.events[k]=v}
 querySelector(s){if(s==='.exit-fallback')return this.children.find(c=>c.className==='exit-fallback')||null;return this[s]??(this[s]=new E())}
 querySelectorAll(){return this.children.filter(c=>c.tagName==='BUTTON')}
 focus(){} scrollIntoView(){}
 showModal(){this.open=true}
 close(){this.open=false;this.events.close?.()}
 click(){return this.onclick?.()}
}
const ids=['start','theme','heading','shelves','recent','picks','history','extra','random','sitePolicy','retryGame','dismissNotice','loadNotice','grid','restGrid','restHeading','savedGames','savedCount','loadSentinel','query','categoryList','catalogInfo','retry','player','gameStage','gameIntro','gameCover','gameBackdrop','playGame','playerStatus','fullscreenControls','fullscreenBack','home','trending','new','categories','search','profile','gameTitle','similarGrid','filters'];
ids.forEach(id=>els.set(id,new E('div',id)));
els.get('fullscreenControls').hidden=true;
const nav=['home','start','new','history','profile'].map(id=>els.get(id));
const documentEvents={}, windowEvents={}, animationFrames=[];
let sentinelTop=10000;
els.get('loadSentinel').getBoundingClientRect=()=>({top:sentinelTop});
const runFrame=()=>animationFrames.shift()?.();
const ctxWindow={innerHeight:800, addEventListener:(name,fn)=>{windowEvents[name]=fn},
 requestAnimationFrame:cb=>animationFrames.push(cb)};
let slowCallback;
const ctx={matchMedia:()=>({matches:false,addEventListener(){}}),window:ctxWindow,document:{body:new E(),querySelector:()=>new E(),addEventListener:(name,fn)=>{documentEvents[name]=fn},getElementById:id=>els.get(id),querySelectorAll:s=>s==='#home,#start,#profile,#history,#new'?nav:[],createElement:tag=>new E(tag),createDocumentFragment:()=>new E('fragment')},
 localStorage:{getItem:k=>ls.get(k)??null,setItem:(k,v)=>ls.set(k,v)},
 URL,AbortController,setTimeout:(fn,ms)=>{if(ms===15000)slowCallback=fn;return 0},clearTimeout(){},console,fetch:async()=>({ok:true,json:async()=>data})};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname,'..','mint.js'),'utf8'),ctx);
setImmediate(async()=>{
 const grid=els.get('grid'), player=els.get('player'), stage=els.get('gameStage');
 const tiles=()=>[...grid.children,...els.get('restGrid').children];
 const frame=()=>stage.children.find(e=>e.tagName==='IFRAME');
 assert.doesNotMatch(html,/Top 100/);
 assert.equal(grid.children.length,11);
 assert.equal(els.get('catalogInfo').textContent, data.length + ' of ' + data.length + ' games');
 assert.ok(!els.get('categoryList').children.some(e=>/^\.?io$/i.test(e.textContent.trim())), 'hide .IO category');
 assert.ok(grid.children.every(t=>!t.children.some(e=>e.className==='game-name')), 'no name strips');
 assert.ok(grid.children.every(t=>t.dataset.gameId.startsWith('gm-')));
 assert.equal(frame(),undefined);
 assert.deepEqual(grid.children.map(t=>t.dataset.gameId),
   homeGames.slice(0,11).map(g=>'gm-'+g.id));
 assert.ok(els.get('restGrid').children.every(t=>t.children[0].loading==='lazy'));
 // Scrolling well away from the end keeps the first batch small.
 runFrame();
 assert.equal(grid.children.length,11);
 // Simulate scrolling near the end. Each frame can add only one batch.
 sentinelTop=1500;
 windowEvents.scroll();
 runFrame();
 assert.equal(tiles().length,120);
 assert.equal(grid.children.length,11);
 assert.equal(els.get('restHeading').hidden,false);
 sentinelTop=10000;
 runFrame();
 assert.equal(tiles().length,120);
 assert.equal(grid.children.length,11);
 assert.equal(els.get('restHeading').hidden,false);
 // Fast scrolling and large viewports still load every remaining game.
 sentinelTop=1500;
 windowEvents.scroll();
 for(let i=0;i<Math.ceil((data.length-120)/60);i++) runFrame();
 assert.equal(tiles().length,data.length);
 assert.equal(new Set(tiles().map(t=>t.dataset.gameId)).size,data.length);
 assert.deepEqual(tiles().map(t=>t.dataset.gameId),homeGames.map(g=>'gm-'+g.id));
 assert.equal(els.get('loadSentinel').hidden,true);
 windowEvents.scroll();
 assert.equal(animationFrames.length,0);
 sentinelTop=10000;
 assert.equal(els.get('heading').textContent,'Trending Now');
 els.get('query').value=data.at(-1).title;
 els.get('query').events.input();
 assert.ok(grid.children.some(g=>g.dataset.gameId==='gm-'+data.at(-1).id));
 assert.equal(els.get('restGrid').children.length,0);
 assert.equal(els.get('restHeading').hidden,true);
 els.get('query').value=sample.title;
 els.get('query').events.input();
 assert.ok(grid.children.length>=1);
 grid.children[0].click();
 assert.equal(player.open,true);
 assert.equal(frame(),undefined,'no iframe before explicit play');
 assert.equal(els.get('gameIntro').hidden,false);
 assert.equal(els.get('gameCover').src,sample.thumb);
 assert.equal(els.get('gameBackdrop').src,sample.thumb);
 assert.equal(els.get('gameCover').hidden,false);
 assert.equal(els.get('fullscreenControls').hidden,false);
 assert.ok(stage.classList.contains('fullscreen-fallback'));
 els.get('playGame').click();
 assert.equal(frame().src,sample.url);
 assert.equal(frame().allow,'fullscreen; autoplay; gamepad');
 assert.equal(frame().allowfullscreen,'');
 assert.equal(frame().referrerPolicy,'strict-origin-when-cross-origin');
 assert.equal(frame().sandbox,undefined);
 const oldFrame=frame(), originalTile=grid.children[0];
 slowCallback();
 assert.equal(els.get('playerStatus').textContent,'Still loading…');
 assert.equal(els.get('loadNotice').hidden,false);
 els.get('retryGame').click();
 assert.notEqual(frame(),oldFrame);
 assert.equal(frame().src,sample.url);
 frame().events.error();
 oldFrame.events.load();
 assert.equal(els.get('loadNotice').hidden,false);
 els.get('dismissNotice').click();
 assert.equal(els.get('loadNotice').hidden,true);
 frame().events.load();
 assert.equal(els.get('gameIntro').hidden,true);
 assert.ok(els.get('similarGrid').children.length>0);
 assert.equal(stage.classList.contains('fullscreen-fallback'),true,'Play immediately enters viewport fullscreen without native API');
 assert.equal(els.get('fullscreenControls').hidden,false);
 els.get('fullscreenBack').click();
 assert.equal(player.open,false);
 assert.equal(grid.children[0],originalTile);
 let nativeRequests=0;
 stage.requestFullscreen=()=>{
   nativeRequests++;
   ctx.document.fullscreenElement=stage;
   documentEvents.fullscreenchange();
   return Promise.resolve();
 };
 ctx.document.exitFullscreen=()=>{
   ctx.document.fullscreenElement=null;
   documentEvents.fullscreenchange();
   return Promise.resolve();
 };
 grid.children[0].click();
 assert.equal(nativeRequests,1);
 els.get('playGame').click();
 assert.equal(nativeRequests,1);
 assert.equal(ctx.document.fullscreenElement,stage);
 assert.equal(stage.classList.contains('fullscreen-fallback'),false);
 assert.equal(els.get('fullscreenControls').hidden,false);
 await Promise.resolve();
 els.get('fullscreenBack').click();
 assert.equal(player.open,false);
 assert.equal(ctx.document.fullscreenElement,null);
 assert.equal(frame(),undefined);
 assert.equal(els.get('fullscreenControls').hidden,true);
 // Reopen and verify favorites/close still work.
 grid.children[0].click();
 player.querySelector('[data-favorite]').click();
 player.close();
 assert.equal(frame(),undefined,'iframe removed when game is closed');
 assert.equal(els.get('savedCount').textContent,'1');
 assert.ok(JSON.parse(ls.get('rollzivo-favorites')).includes('gm-'+sample.id));
 els.get('savedGames').click();assert.equal(grid.children.length,1);
 grid.children[0].click();
 assert.equal(els.get('gameCover').src,sample.thumb);
 player.querySelector('[data-favorite]').click();
 player.close();
 assert.equal(els.get('savedCount').textContent,'0');
 els.get('savedGames').click();assert.equal(grid.children.length,11);
 els.get('home').click();assert.equal(grid.children.length,11);
 grid.children[1].click();
 assert.equal(els.get('gameCover').src,homeGames[1].thumb);
 assert.equal(els.get('gameBackdrop').src,homeGames[1].thumb);
 assert.equal(frame(),undefined);
 player.close();
 const category = sample.category;
 const label = ({Puzzles:'Puzzle', Shooting:'Shooter', Hypercasual:'Casual'})[category] || category;
 els.get('categoryList').children.find(e=>e.textContent===label).click();
 assert.equal(grid.children.length,Math.min(60,data.filter(g=>g.category===category).length));
 assert.equal(frame(),undefined);
 console.log('PASS: ' + data.length + ' official tiles, automatic scrolling, categories, search, favorites, no preloaded iframe, official unmodified URL, automatic native fullscreen, viewport fallback, closing, same-category suggestions, safe URL and duplicate validation.');
});


