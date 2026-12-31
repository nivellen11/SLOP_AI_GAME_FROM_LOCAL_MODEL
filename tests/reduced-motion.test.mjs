import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

// Q59: first-run motion settings seed from the OS prefers-reduced-motion
// preference. main.js reads settings once at import, so each scenario
// runs in a fresh process via scripts/reduced-motion-q59-probe.mjs.
const probe = fileURLToPath(new URL('../scripts/reduced-motion-q59-probe.mjs', import.meta.url));
const run = (mode) => execFileSync(process.execPath, [probe, mode], { encoding: 'utf8' });

test('first run seeds shake off / reduced FX on under prefers-reduced-motion', () => {
  const out = run('os-reduce');
  assert.match(out, /shake=Screen shake: Off/, 'reduced-motion OS should default shake off');
  assert.match(out, /fx=Effects: Reduced/, 'reduced-motion OS should default reduced FX on');
  assert.match(out, /mute=.*Sound: On/, 'mute has no OS analogue and stays off');
});

test('first run without reduced-motion preference keeps full-motion defaults', () => {
  const out = run('os-no-preference');
  assert.match(out, /shake=Screen shake: On/);
  assert.match(out, /fx=Effects: Full/);
});

test('stored settings win over the OS preference once chosen', () => {
  const out = run('stored-wins');
  assert.match(out, /shake=Screen shake: On/, 'explicit stored shake=true beats OS reduce');
  assert.match(out, /fx=Effects: Full/, 'explicit stored reducedFx=false beats OS reduce');
});
