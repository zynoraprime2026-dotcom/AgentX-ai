#!/usr/bin/env node
// Apply pending migrations from the command line, without booting the app.
//
//   DATABASE_URL=postgres://... node tools/migrate.js          # apply
//   DATABASE_URL=postgres://... node tools/migrate.js --status # report only
//
// Exits non-zero on a failed migration so CI or a deploy script can stop.
const { Pool } = require('pg');
const migrate = require('../lib/migrate');

(async () => {
  const url = process.env.DATABASE_URL;
  if (!url) {
    console.error('DATABASE_URL is not set');
    process.exit(2);
  }
  const ssl = /localhost|127\.0\.0\.1/.test(url) ? false : { rejectUnauthorized: false };
  const pool = new Pool({ connectionString: url, ssl, max: 1 });
  try {
    if (process.argv.includes('--status')) {
      const st = await migrate.status(pool);
      console.log(JSON.stringify(st, null, 2));
      process.exit(st.pending.length || st.drift.length ? 1 : 0);
    }
    const out = await migrate.run(pool, { log: (m) => console.log(m) });
    console.log('\napplied: ' + (out.applied.length ? out.applied.join(', ') : 'none') +
      ' | already current: ' + out.skipped.length +
      (out.drift.length ? ' | drift: ' + out.drift.map((d) => d.id).join(', ') : ''));
    process.exit(out.failed ? 1 : 0);
  } catch (e) {
    console.error('migrate failed: ' + String(e.message || e));
    process.exit(1);
  } finally {
    await pool.end().catch(() => {});
  }
})();
