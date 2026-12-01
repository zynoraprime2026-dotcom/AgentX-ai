#!/usr/bin/env node
// One command for the whole suite.
//
// The tests were always here, but they were run by hand with a shell loop, which means a
// regression only surfaced when somebody remembered to look. This runner is what CI calls:
// it discovers every test-*.js, runs each in its own process (so one crash cannot take the
// run down), reads the "N passed, M failed" line, and exits non-zero if anything failed.
const { readdirSync } = require('fs');
const { spawn } = require('child_process');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const TIMEOUT_MS = Number(process.env.TEST_TIMEOUT_MS || 120000);

function discover() {
  return readdirSync(ROOT)
    .filter((f) => /^test-.*\.js$/.test(f))
    .sort();
}

function runOne(file) {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [path.join(ROOT, file)], {
      cwd: ROOT,
      env: { ...process.env, NODE_ENV: 'test' },
      stdio: ['ignore', 'pipe', 'pipe']
    });
    let out = '';
    let err = '';
    const timer = setTimeout(() => { child.kill('SIGKILL'); }, TIMEOUT_MS);
    child.stdout.on('data', (d) => { out += d; });
    child.stderr.on('data', (d) => { err += d; });
    child.on('close', (code) => {
      clearTimeout(timer);
      const line = out.trim().split('\n').filter(Boolean).pop() || '';
      const m = /(\d+) passed, (\d+) failed/.exec(line);
      resolve({
        file,
        code,
        passed: m ? Number(m[1]) : 0,
        failed: m ? Number(m[2]) : (code === 0 ? 0 : 1),
        reported: Boolean(m),
        output: (out + err).trim()
      });
    });
  });
}

(async () => {
  const files = discover();
  if (!files.length) {
    console.error('No test-*.js files found in ' + ROOT);
    process.exit(1);
  }
  const only = process.argv.slice(2).filter((a) => !a.startsWith('-'));
  const selected = only.length ? files.filter((f) => only.some((o) => f.includes(o))) : files;
  if (!selected.length) {
    console.error('No test file matched: ' + only.join(' '));
    process.exit(1);
  }

  const results = [];
  for (const file of selected) {
    const r = await runOne(file);
    results.push(r);
    const mark = r.code === 0 && r.failed === 0 ? 'ok  ' : 'FAIL';
    const counts = r.reported ? r.passed + ' passed, ' + r.failed + ' failed' : 'no summary (exit ' + r.code + ')';
    console.log(mark + '  ' + file.padEnd(38) + counts);
    if (mark === 'FAIL') {
      const tail = r.output.split('\n').filter((l) => l.trim()).slice(-6).join('\n    ');
      if (tail) console.log('    ' + tail);
    }
  }

  const totalPassed = results.reduce((n, r) => n + r.passed, 0);
  const totalFailed = results.reduce((n, r) => n + r.failed, 0);
  const broken = results.filter((r) => r.code !== 0 || r.failed > 0);
  console.log('\n' + selected.length + ' files | ' + totalPassed + ' assertions passed | ' + totalFailed + ' failed');
  if (broken.length) {
    console.log('Failing: ' + broken.map((r) => r.file).join(', '));
    process.exit(1);
  }
  process.exit(0);
})();
