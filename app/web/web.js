// Browser build: no ads, no purchases. Hides both buttons and never opens the test overlays.
window.BEATRUSH_ADAPTER = {
  showRewarded: async () => false,
  showInterstitial: async () => {},
  purchase: async () => ({ ok: false }),
  restore: async () => [],
};
{ const css = document.createElement('style'); css.textContent = '#adb,#nav [data-v=shop]{display:none!important}'; document.head.append(css); }
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
