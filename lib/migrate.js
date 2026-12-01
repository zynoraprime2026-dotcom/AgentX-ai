// Versioned migrations.
//
// The schema used to be re-invented on every cold start by a block of CREATE TABLE IF NOT
// EXISTS in db.js. That works until it doesn't: a column added on a Tuesday is invisible in
// review, a rename has nowhere to live, and nobody can answer "what changed on this database,
// and when". This runner makes the schema a numbered list of files, applied once, recorded.
//
// Design rules:
//  - Files are named NNN_name.sql and applied in filename order.
//  - Each file runs inside its own transaction, so a failure leaves the database untouched.
//  - An applied file is recorded with a checksum. If the file later changes, that is reported
//    as drift rather than silently re-run, because re-running edited SQL is how data is lost.
//  - A failure stops the run: later files may depend on the one that failed.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DEFAULT_DIR = path.join(__dirname, '..', 'migrations');
const TABLE = 'agx_migrations';

function checksum(text) {
  return crypto.createHash('sha256').update(String(text)).digest('hex').slice(0, 16);
}

function listFiles(dir = DEFAULT_DIR) {
  let names = [];
  try { names = fs.readdirSync(dir); } catch (e) { return []; }
  return names.filter((f) => /^\d{3,}_[A-Za-z0-9_-]+\.sql$/.test(f)).sort();
}

function readAll(dir = DEFAULT_DIR) {
  return listFiles(dir).map((file) => {
    const sql = fs.readFileSync(path.join(dir, file), 'utf8');
    return { id: file.replace(/\.sql$/, ''), file, sql, checksum: checksum(sql) };
  });
}

async function ensureTable(client) {
  await client.query(
    'CREATE TABLE IF NOT EXISTS ' + TABLE + ' (id text PRIMARY KEY, checksum text, applied_at timestamptz DEFAULT now(), ms int)'
  );
}

async function applied(client) {
  const out = new Map();
  try {
    const r = await client.query('SELECT id, checksum FROM ' + TABLE);
    for (const row of (r.rows || [])) out.set(row.id, row.checksum);
  } catch (e) {
    // No table yet: nothing applied.
  }
  return out;
}

async function status(client, dir = DEFAULT_DIR) {
  const files = readAll(dir);
  const done = await applied(client);
  const pending = files.filter((f) => !done.has(f.id)).map((f) => f.id);
  const drift = files
    .filter((f) => done.has(f.id) && done.get(f.id) !== f.checksum)
    .map((f) => ({ id: f.id, recorded: done.get(f.id), now: f.checksum }));
  return { files: files.map((f) => f.id), applied: [...done.keys()], pending, drift };
}

async function run(client, opts = {}) {
  const dir = opts.dir || DEFAULT_DIR;
  const log = opts.log || (() => {});
  const out = { applied: [], skipped: [], drift: [], failed: null };
  await ensureTable(client);
  const done = await applied(client);
  for (const file of readAll(dir)) {
    if (done.has(file.id)) {
      if (done.get(file.id) !== file.checksum) {
        out.drift.push({ id: file.id, recorded: done.get(file.id), now: file.checksum });
        log('drift: ' + file.id + ' changed after it was applied');
      } else {
        out.skipped.push(file.id);
      }
      continue;
    }
    const started = Date.now();
    try {
      await client.query('BEGIN');
      await client.query(file.sql);
      await client.query(
        'INSERT INTO ' + TABLE + ' (id, checksum, ms) VALUES ($1,$2,$3) ON CONFLICT (id) DO NOTHING',
        [file.id, file.checksum, Date.now() - started]
      );
      await client.query('COMMIT');
      out.applied.push(file.id);
      log('applied ' + file.id + ' in ' + (Date.now() - started) + 'ms');
    } catch (e) {
      try { await client.query('ROLLBACK'); } catch (e2) { /* the transaction is already gone */ }
      out.failed = { id: file.id, error: String((e && e.message) || e).slice(0, 300) };
      log('FAILED ' + file.id + ': ' + out.failed.error);
      break;
    }
  }
  return out;
}

module.exports = { TABLE, DEFAULT_DIR, listFiles, readAll, checksum, ensureTable, status, run };
