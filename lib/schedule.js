// Which Page and Instagram account each daily run serves.
//
// Two runs have a cron of their own (morning 06:00, evening 19:30 UTC). The third, "promo",
// has none: Vercel spends both of a Hobby project's runs already, so it is chained after the
// evening run and reuses that run's verse and picture. It is opt-out through data, because a
// Page that no longer wants the reflection should not need a code change to stop it.
const PROMO_LINE = 'Zynora Prime · a daily reflection';
// kind 'tech' posts original technology/AI content to a business Page; 'reflection' reuses the
// evening verse, which is what the dawah Pages used to receive. Default stays 'reflection' so an
// existing schedule keeps behaving exactly as it did until someone changes it on purpose.
const PROMO_DEFAULT = { page: 'Zynora Prime', igAccount: '', line: PROMO_LINE, kind: 'reflection' };

function mergeSchedule(saved, defaults) {
  const map = {
    morning: { ...defaults },
    evening: { ...defaults },
    promo: { ...PROMO_DEFAULT }
  };
  if (!saved || typeof saved !== 'object') return map;
  for (const slot of ['morning', 'evening', 'promo']) {
    const e = saved[slot];
    if (!e || typeof e !== 'object') continue;
    // Off means off: an empty page or enabled:false removes the promo post entirely.
    // Treating an empty page as "use the default" is what made the third post impossible
    // to silence without editing the code.
    if (slot === 'promo' && (e.enabled === false || e.page === '')) { map.promo.page = ''; continue; }
    if (e.page) map[slot].page = String(e.page).slice(0, 120);
    if (e.ig) map[slot].igAccount = String(e.ig).slice(0, 120);
    if (e.ig === null || e.ig === '') map[slot].igAccount = '';
    if (slot === 'promo' && typeof e.line === 'string') map.promo.line = String(e.line).slice(0, 160);
    if (slot === 'promo' && (e.kind === 'tech' || e.kind === 'reflection')) map.promo.kind = e.kind;
  }
  return map;
}

module.exports = { PROMO_LINE, PROMO_DEFAULT, mergeSchedule };
