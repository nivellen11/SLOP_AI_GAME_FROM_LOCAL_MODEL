// Independent verification: syntax-check every module, then run the test
// suite (which includes a 180-second headless gameplay smoke test).
// Used by ralph.ps1 after each iteration and available as `npm run verify`.
import { execFileSync } from 'node:child_process';

function run(label, args) {
  console.log(`\n=== ${label} ===`);
  execFileSync(process.execPath, args, { stdio: 'inherit' });
}

run('Syntax check', ['scripts/check-syntax.mjs']);
run('Unit + smoke tests', ['--test', 'tests/**/*.test.mjs']);
console.log('\nVERIFY OK');
