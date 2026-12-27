// Browser build: no shop. Ads use Google H5 Games Ads and stay off, with their button hidden, until ADSENSE holds an approved "ca-pub-..." id.
{
  const ADSENSE = '', TEST = false;                             // TEST: Google test ads
  let manager;
  const load = () => {
    window.adsbygoogle = window.adsbygoogle || [];
    window.adBreak = window.adConfig = o => window.adsbygoogle.push(o);
    const s = document.createElement('script');
    s.async = true; s.crossOrigin = 'anonymous'; s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + ADSENSE;
    s.dataset.tagForChildDirectedTreatment = '1'; s.dataset.adFrequencyHint = '60s'; if (TEST) s.dataset.adbreakTest = 'on';
    document.head.append(s); window.adConfig({ preloadAdBreaks: 'on', sound: 'on' });
  };
  // Resolves true only when a rewarded ad was watched to the end. If no ad starts within 4 seconds the game goes on.
  const show = (type, name) => new Promise(done => {
    let over = false, won = false, muted = false;
    const end = () => { if (muted) { muted = false; manager.mute(false); } if (!over) { over = true; done(won); } };
    const timer = setTimeout(end, 4000);
    const o = { type, name, beforeAd: () => { clearTimeout(timer); muted = true; manager.mute(true); }, afterAd: () => { if (over) end(); }, adBreakDone: () => { clearTimeout(timer); end(); } };
    if (type === 'reward') Object.assign(o, { beforeReward: go => { if (!over) { clearTimeout(timer); go(); } }, adDismissed: () => {}, adViewed: () => { won = true; } });
    window.adBreak(o);
  });
  window.BEATRUSH_ADAPTER = {
    selfMute: true,
    async init(m) { manager = m; if (ADSENSE) load(); },
    showRewarded: async () => ADSENSE ? show('reward', 'reward') : false,
    showInterstitial: async () => { if (ADSENSE) await show('next', 'between-levels'); },
    purchase: async () => ({ ok: false }),
    restore: async () => [],
  };
  const css = document.createElement('style'); css.textContent = (ADSENSE ? '' : '#adb,') + '#nav [data-v=shop]{display:none!important}'; document.head.append(css);
}
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
