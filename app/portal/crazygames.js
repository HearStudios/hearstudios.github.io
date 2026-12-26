// CrazyGames build. ADS is false for Basic Launch (ads are not allowed there) and true for Full Launch.
{
  const ADS = /*ADS*/false;
  const sdk = () => window.CrazyGames && window.CrazyGames.SDK;
  let ok = false, manager, want = false, sent = false;
  const signal = () => { if (!ok || want === sent) return; sent = want; try { want ? sdk().game.gameplayStart() : sdk().game.gameplayStop(); } catch (e) {} };
  const wait = document.createElement('div');                    // blocks taps while an ad is loading or playing
  wait.id = 'cgWait'; wait.hidden = true;
  wait.style.cssText = 'position:fixed;inset:0;z-index:99;background:#07060fcc';
  const ad = kind => new Promise((done, fail) => {
    if (!ok) return fail(new Error('no sdk'));
    document.body.append(wait); wait.hidden = false;
    let muted = false;
    const end = f => { wait.hidden = true; if (muted) manager.mute(false); f(); };
    sdk().ad.requestAd(kind, {
      adStarted: () => { muted = true; manager.mute(true); },     // only when an ad really starts
      adFinished: () => end(() => done(true)),
      adError: e => end(() => fail(e || new Error('ad'))),
    });
  });
  window.BEATRUSH_ADAPTER = {
    selfMute: true,
    async init(m) { manager = m; await sdk().init(); ok = true; signal(); },
    gameplay(on) { want = on; signal(); },
    showRewarded: () => ADS ? ad('rewarded') : Promise.resolve(false),
    showInterstitial: () => ADS ? ad('midgame') : Promise.resolve(),
    purchase: async () => ({ ok: false }),
    restore: async () => [],
  };
  const css = document.createElement('style');
  css.textContent = '#nav [data-v=shop]' + (ADS ? '' : ',#adb') + '{display:none!important}body{background:radial-gradient(circle at 50% 35%,#3a1466,#0b0718 70%)!important}#over #nav button{font-size:max(.72em,11.2px)!important}';
  document.head.append(css);
}
