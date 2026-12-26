// Real SDK adapter for BEAT RUSH. Loaded before the game; MonetizationManager picks it up by itself.
import { AdMob, InterstitialAdPluginEvents as IE, RewardAdPluginEvents as RE, MaxAdContentRating } from '@capacitor-community/admob';
import { store, ProductType, Platform } from 'capacitor-plugin-cdv-purchase';

import ids from './ids.json';

const TEST = ids.test, AD = ids;                              // everything to edit lives in ids.json
const ONCE = ['starter_pack', 'no_ads'], PACKS = ['coins_s', 'coins_m', 'coins_l'];
const waiting = {};

// Resolves when the ad closes: true if the reward event fired first
async function show(prepare, open, ev) {
  await prepare();
  let won = false;
  const subs = [];
  try {
    return await new Promise(async (done, fail) => {
      if (ev.Rewarded) subs.push(await AdMob.addListener(ev.Rewarded, () => { won = true; }));
      subs.push(await AdMob.addListener(ev.Dismissed, () => done(won)));
      subs.push(await AdMob.addListener(ev.FailedToShow, fail));
      open().catch(fail);
    });
  } finally { subs.forEach(s => s.remove()); }
}

window.BEATRUSH_ADAPTER = {
  async init(manager) {
    await AdMob.initialize({ initializeForTesting: TEST, tagForChildDirectedTreatment: true, maxAdContentRating: MaxAdContentRating.General });
    store.register([
      ...ONCE.map(id => ({ id, type: ProductType.NON_CONSUMABLE, platform: Platform.GOOGLE_PLAY })),
      ...PACKS.map(id => ({ id, type: ProductType.CONSUMABLE, platform: Platform.GOOGLE_PLAY })),
    ]);
    store.when().approved(t => {                               // also fires for purchases finished after a restart
      t.products.forEach(p => {
        manager.grant(p.id, t.transactionId);                  // saves first, ignores duplicates
        waiting[p.id]?.({ ok: true, token: t.transactionId });
      });
      t.finish();
    });
    await store.initialize([Platform.GOOGLE_PLAY]);
  },
  showRewarded: () => show(() => AdMob.prepareRewardVideoAd({ adId: AD.rewarded, isTesting: TEST, npa: true }), () => AdMob.showRewardVideoAd(), RE),
  showInterstitial: () => show(() => AdMob.prepareInterstitial({ adId: AD.interstitial, isTesting: TEST, npa: true }), () => AdMob.showInterstitial(), IE),
  async purchase(sku) {
    const offer = store.get(sku, Platform.GOOGLE_PLAY)?.getOffer();
    if (!offer) throw new Error('product not loaded: ' + sku);
    const result = new Promise(done => { waiting[sku] = done; setTimeout(done, 60000, { ok: false }); }); // slow payments are granted later by approved()
    const error = await store.order(offer);
    if (error) { delete waiting[sku]; return { ok: false }; }  // cancelled or failed
    return result;
  },
  async restore() {
    await store.restorePurchases();
    return ONCE.filter(id => store.owned({ id, platform: Platform.GOOGLE_PLAY }));
  },
};
