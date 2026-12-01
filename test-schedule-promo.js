// The third post is opt-out through data: no code change needed to stop it.
const { mergeSchedule, PROMO_DEFAULT } = require('./lib/schedule');
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) pass++; else { fail++; console.log('FAIL:', n, String(x).slice(0, 240)); } };
const D = { page: "The salafi Da'wah", igAccount: 'the_salafi_dawah' };

const base = mergeSchedule(null, D);
ok('with nothing saved the promo Page is the default', base.promo.page === PROMO_DEFAULT.page, JSON.stringify(base.promo));
ok('the two runs start at the defaults', base.morning.page === D.page && base.evening.page === D.page);

const off = mergeSchedule({ promo: { enabled: false } }, D);
ok('enabled:false takes the promo Page out', off.promo.page === '', JSON.stringify(off.promo));
ok('enabled:false leaves the morning run alone', off.morning.page === D.page, JSON.stringify(off.morning));

const blank = mergeSchedule({ promo: { page: '' } }, D);
ok('an empty page means off, not the default', blank.promo.page === '', JSON.stringify(blank.promo));

const back = mergeSchedule({ promo: { page: 'Zynora Prime' } }, D);
ok('naming the Page puts it back', back.promo.page === 'Zynora Prime', JSON.stringify(back.promo));

const line = mergeSchedule({ promo: { line: 'A reflection from Zynora' } }, D);
ok('a new line keeps the Page', line.promo.page === PROMO_DEFAULT.page && line.promo.line === 'A reflection from Zynora', JSON.stringify(line.promo));

const both = mergeSchedule({ morning: { page: "The salafi Da'wah", ig: 'the_salafi_dawah' }, evening: { page: 'Hikmah Hub', ig: 'thesalafidawah' }, promo: { enabled: false } }, D);
ok('the real saved schedule reads back', both.morning.page === "The salafi Da'wah" && both.evening.page === 'Hikmah Hub' && both.evening.igAccount === 'thesalafidawah', JSON.stringify(both));
ok('and its promo post is off', both.promo.page === '');

const clearedIg = mergeSchedule({ evening: { page: 'Hikmah Hub', ig: '' } }, D);
ok('an empty ig means Facebook only', clearedIg.evening.igAccount === '', JSON.stringify(clearedIg.evening));

ok('garbage saved data falls back to the defaults', mergeSchedule('nonsense', D).promo.page === PROMO_DEFAULT.page);
ok('a missing promo entry cannot crash the merge', mergeSchedule({ morning: null }, D).morning.page === D.page);

console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
