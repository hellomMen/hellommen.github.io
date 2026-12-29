'use strict';
(() => {
  const measurementId = 'G-2H9LZMJP97';
  const key = 'rollzivo-analytics-consent-v1';
  const notice = document.getElementById('analyticsNotice');
  const settings = document.getElementById('analyticsSettings');
  let choice = null, started = false;
  try { choice = localStorage.getItem(key); } catch {}
  const privacySignal = navigator.globalPrivacyControl === true || navigator.doNotTrack === '1';
  function gtag() { window.dataLayer = window.dataLayer || []; window.dataLayer.push(arguments); }
  const consent = granted => ({analytics_storage:granted?'granted':'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
  const page = location.origin + location.pathname;
  function start() {
    if (choice === 'decline' || privacySignal) return;
    const granted = choice === 'allow';
    window['ga-disable-' + measurementId] = false;
    window.gtag = gtag;
    if (started) { gtag('consent','update',consent(granted)); return; }
    started = true;
    // Unset consent permits only Google's limited cookieless measurement signals.
    // Never treat the absence of a choice as consent to analytics storage.
    gtag('consent','default',consent(granted));
    gtag('set','ads_data_redaction',true);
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
    if (value === 'allow' && !privacySignal) start();
    else {
      window['ga-disable-' + measurementId] = true;
      if (started) gtag('consent','update',consent(false));
      for (const cookie of document.cookie.split(';')) {
        const name = cookie.split('=')[0].trim();
        if (/^_ga(?:_|$)/.test(name)) {
          document.cookie = name+'=; Max-Age=0; Path=/; SameSite=Lax';
          document.cookie = name+'=; Max-Age=0; Path=/; Domain='+location.hostname+'; SameSite=Lax';
        }
      }
    }
    notice.hidden = true;
    settings.hidden = false;
  }
  window.rollzivoTrackGame = game => {
    if (choice === 'decline' || privacySignal || !started) return;
    gtag('event','game_start',{game_id:String(game.id).slice(0,100),game_title:String(game.title).slice(0,100),game_category:String(game.category).slice(0,100),page_location:page});
  };
  document.getElementById('analyticsAccept').onclick = () => select('allow');
  document.getElementById('analyticsDecline').onclick = () => select('decline');
  settings.onclick = () => { notice.hidden = false; settings.hidden = true; };
  // Keep the catalog clear. Preferences are accessible from Privacy at any time.
  notice.hidden = true;
  settings.hidden = false;
  start();
})();
