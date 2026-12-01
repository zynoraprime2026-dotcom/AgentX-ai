// A migration runner is only trustworthy if it is idempotent, transactional, ordered, and
// honest about drift. All four are checked here against a fake client, so no database is needed.
const fs = require('fs');
const os = require('os');
const path = require('path');
const migrate = require('./lib/migrate');

let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) pass++; else { fail++; console.log('FAIL:', n, String(x).slice(0, 240)); } };

function fakeClient(opts = {}) {
  const state = { applied: new Map(opts.applied || []), queries: [], failOn: opts.failOn || null, committed: [] };
  return {
    state,
    async query(sql, params) {
      const text = String(sql);
      state.queries.push({ text, params });
      if (/^CREATE TABLE IF NOT EXISTS agx_migrations/.test(text)) return { rows: [] };
      if (/^SELECT id, checksum FROM agx_migrations/.test(text)) {
        return { rows: [...state.applied.entries()].map(([id, checksum]) => ({ id, checksum })) };
      }
      if (/^BEGIN/.test(text) || /^COMMIT/.test(text) || /^ROLLBACK/.test(text)) return { rows: [] };
      if (/^INSERT INTO agx_migrations/.test(text)) { state.applied.set(params[0], params[1]); return { rows: [] }; }
      if (state.failOn && text.includes(state.failOn)) throw new Error('syntax error at or near "BOOM"');
      return { rows: [] };
    }
  };
}

function tmpDir(files) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'agx-mig-'));
  for (const [name, sql] of Object.entries(files)) fs.writeFileSync(path.join(dir, name), sql);
  return dir;
}

(async () => {
  ok('the shipped migrations are numbered and readable', migrate.listFiles().every((f) => /^\d{3}_/.test(f)) && migrate.listFiles().length >= 2, migrate.listFiles());
  ok('the baseline comes first', migrate.listFiles()[0].startsWith('001'), migrate.listFiles()[0]);

  const real = migrate.readAll();
  ok('each file has a checksum', real.every((f) => /^[a-f0-9]{16}$/.test(f.checksum)));

  // 1. a fresh database applies everything, in order, in transactions
  const c1 = fakeClient();
  const dir = tmpDir({ '001_a.sql': 'CREATE TABLE a (id int);', '002_b.sql': 'ALTER TABLE a ADD COLUMN x int;' });
  const r1 = await migrate.run(c1, { dir });
  ok('both files applied', r1.applied.join(',') === '001_a,002_b', r1.applied);
  ok('order is filename order', c1.state.queries.filter((q) => /CREATE TABLE a|ALTER TABLE a/.test(q.text)).map((q) => /ALTER/.test(q.text) ? 'b' : 'a').join('') === 'ab');
  ok('each file is wrapped in a transaction', c1.state.queries.filter((q) => /^BEGIN/.test(q.text)).length === 2 && c1.state.queries.filter((q) => /^COMMIT/.test(q.text)).length === 2);
  ok('the migrations table is created first', /agx_migrations/.test(c1.state.queries[0].text));
  ok('no failure reported', r1.failed === null);

  // 2. running again changes nothing
  const c2 = fakeClient({ applied: [['001_a', real.length ? migrate.checksum('CREATE TABLE a (id int);') : '']] });
  const r2 = await migrate.run(c2, { dir });
  ok('a second run applies only what is missing', r2.applied.join(',') === '002_b', r2.applied);
  ok('the applied one is skipped', r2.skipped.includes('001_a'), r2.skipped);

  const c3 = fakeClient();
  await migrate.run(c3, { dir });
  const r3 = await migrate.run(c3, { dir });
  ok('a fully migrated database applies nothing', r3.applied.length === 0 && r3.skipped.length === 2, JSON.stringify(r3));

  // 3. a failing migration rolls back and stops the run
  const badDir = tmpDir({ '001_a.sql': 'CREATE TABLE a (id int);', '002_boom.sql': 'SELECT BOOM;', '003_c.sql': 'CREATE TABLE c (id int);' });
  const c4 = fakeClient({ failOn: 'BOOM' });
  const r4 = await migrate.run(c4, { dir: badDir });
  ok('the first file still applied', r4.applied.join(',') === '001_a', r4.applied);
  ok('the failure is named', r4.failed && r4.failed.id === '002_boom', JSON.stringify(r4.failed));
  ok('a rollback was issued', c4.state.queries.some((q) => /^ROLLBACK/.test(q.text)));
  ok('nothing after the failure ran', !c4.state.queries.some((q) => /CREATE TABLE c/.test(q.text)));
  ok('the failed file is not recorded as applied', !c4.state.applied.has('002_boom'));

  // 4. an edited migration is reported as drift, never re-run
  const driftDir = tmpDir({ '001_a.sql': 'CREATE TABLE a (id int);' });
  const c5 = fakeClient({ applied: [['001_a', 'deadbeefdeadbeef']] });
  const r5 = await migrate.run(c5, { dir: driftDir });
  ok('drift is reported', r5.drift.length === 1 && r5.drift[0].id === '001_a', JSON.stringify(r5.drift));
  ok('a drifted file is not re-applied', r5.applied.length === 0);
  ok('status lists it as drift too', (await migrate.status(c5, driftDir)).drift.length === 1);

  // 5. status separates pending from applied
  const c6 = fakeClient({ applied: [['001_a', migrate.checksum('CREATE TABLE a (id int);')]] });
  const st = await migrate.status(c6, dir);
  ok('status lists the pending file', st.pending.join(',') === '002_b', JSON.stringify(st));
  ok('status lists the applied file', st.applied.includes('001_a'));

  // 6. a directory with no migrations is not an error
  const emptyDir = tmpDir({ 'readme.txt': 'nothing here' });
  const r7 = await migrate.run(fakeClient(), { dir: emptyDir });
  ok('an empty directory applies nothing', r7.applied.length === 0 && r7.failed === null);

  // 7. the app must ship the runner and call it at boot
  const dbTxt = fs.readFileSync(path.join(__dirname, 'db.js'), 'utf8');
  const srvTxt = fs.readFileSync(path.join(__dirname, 'server.js'), 'utf8');
  ok('boot runs the migrations', /lib\/migrate'\)\.run\(pool/.test(dbTxt));
  ok('a failed migration never crashes the boot', /migration runner unavailable/.test(dbTxt));
  ok('the admin can see schema state', /api\/admin\/migrations/.test(srvTxt) === false && /'\/admin\/migrations'/.test(srvTxt));

  console.log('\n' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})();
