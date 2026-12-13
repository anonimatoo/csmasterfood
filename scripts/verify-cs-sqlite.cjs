'use strict';

const { execFileSync } = require('node:child_process');
const electron = require('electron');

// Exercise the native module with Electron's ABI before any installation is packaged.
execFileSync(electron, ['-e', `
  const db = new (require('better-sqlite3'))(':memory:');
  try {
    const result = db.prepare('PRAGMA integrity_check').get();
    require('node:assert/strict').equal(result.integrity_check, 'ok');
  } finally {
    db.close();
  }
`], {
  stdio: 'inherit',
  timeout: 30000,
  env: { ...process.env, ELECTRON_RUN_AS_NODE: '1' },
});
console.log('Electron SQLite integrity check passed.');
