'use strict';
(() => {
  const measurementId = 'G-2H9LZMJP97';
  const key = 'rollzivo-analytics-consent-v1';
  const notice = document.getElementById('analyticsNotice');
  const settings = document.getElementById('analyticsSettings');
  let choice = null, started = false;
  try { choice = localStorage.getItem(key); } catch {}
  function gtag() { window.dataLayer = window.dataLayer || []; window.dataLayer.push(arguments); }
  const consent = granted => ({analytics_storage:granted?'granted':'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
  const page = location.origin + location.pathname;
  function start() {
    window['ga-disable-' + measurementId] = false;
    window.gtag = gtag;
    if (started) { gtag('consent','update',consent(true)); return; }
    started = true;
    gtag('consent','default',consent(true));
    gtag('js',new Date());
    gtag('config',measurementId,{allow_google_signals:false,allow_ad_personalization_signals:false,page_location:page,page_title:'Rollzivo',page_referrer:''});
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
    document.head.append(script);
  }
  function select(value) {
    choice = value;
    try { localStorage.setItem(key,value); } catch {}
    if (value === 'allow') start();
    else {
      window['ga-disable-' + measurementId] = true;
      if (started) gtag('consent','update',consent(false));
      for (const cookie of document.cookie.split(';')) {
        const name = cookie.split('=')[0].trim();
        if (/^_ga(?:_|$)/.test(name)) document.cookie = name+'=; Max-Age=0; Path=/; SameSite=Lax';
      }
    }
    notice.hidden = true;
    settings.hidden = false;
  }
  window.rollzivoTrackGame = game => {
    if (choice !== 'allow' || !started) return;
    gtag('event','game_start',{game_id:String(game.id).slice(0,100),game_title:String(game.title).slice(0,100),game_category:String(game.category).slice(0,100),page_location:page});
  };
  document.getElementById('analyticsAccept').onclick = () => select('allow');
  document.getElementById('analyticsDecline').onclick = () => select('decline');
  settings.onclick = () => { notice.hidden = false; settings.hidden = true; };
  if (choice === 'allow') {start();settings.hidden=false;}
  else if (choice === 'decline') settings.hidden=false;
  else notice.hidden=false;
})();
