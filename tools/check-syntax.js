#!/usr/bin/env node
// Syntax gate: every JavaScript file this project ships must parse before anything else runs.
// Cheap, fast, and it catches the class of mistake a test suite cannot: a file that is never
// required by any test, such as a new route or a helper.
const { readdirSync, statSync } = require('fs');
const { execFileSync } = require('child_process');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SKIP = new Set(['node_modules', '.git', '.vercel', 'tools']);
const files = [];

function walk(dir) {
  for (const entry of readdirSync(dir)) {
    if (SKIP.has(entry)) continue;
    const full = path.join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) walk(full);
    else if (entry.endsWith('.js')) files.push(full);
  }
}
walk(ROOT);

let bad = 0;
for (const file of files) {
  try {
    execFileSync(process.execPath, ['--check', file], { stdio: 'pipe' });
  } catch (e) {
    bad++;
    console.log('SYNTAX  ' + path.relative(ROOT, file));
    console.log('        ' + String(e.stderr || e.message).split('\n').slice(0, 3).join('\n        '));
  }
}
console.log(files.length + ' files checked, ' + bad + ' with syntax errors');
process.exit(bad ? 1 : 0);
