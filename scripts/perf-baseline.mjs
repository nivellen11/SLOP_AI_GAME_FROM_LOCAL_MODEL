// Perf baseline probe (roadmap L-002). No behaviour change: this only
// measures the already-shipped game in headless Chrome and prints the
// numbers. Usage: node scripts/perf-baseline.mjs [results-json-path]
//
// Worst case, arranged deterministically through the exported `game`:
// MAX_ENEMIES (30) enemies of every normal type on a grid, 300 particles
// (a single pulse killing 30 enemies bursts 10 each), a full pulse flash,
// full lantern charge, and a handful of embers. Three CPU costs are timed
// in the page: render only (Renderer.draw), simulation only
// (Game.update), and render + simulation together, plus live
// requestAnimationFrame deltas while the worst-case field is under the
// real main loop. The empty-field draw is the control floor. Results go
// to stdout and to a JSON file (default: <tmpdir>/emberlight-perf-baseline.json).
import { existsSync, mkdirSync, promises as fsp, writeFileSync } from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const ROOT = fileURLToPath(new URL('..', import.meta.url));

function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    process.env.CHROMIUM_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/snap/bin/chromium',
  ].filter(Boolean);
  return candidates.find((p) => existsSync(p)) ?? null;
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
};

function startServer() {
  const server = http.createServer(async (req, res) => {
    try {
      const urlPath = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname);
      if (urlPath === '/favicon.ico') { res.writeHead(204).end(); return; }
      const file = path.normalize(path.join(ROOT, urlPath === '/' ? 'index.html' : urlPath));
      if (!file.startsWith(ROOT)) { res.writeHead(403).end(); return; }
      const body = await fsp.readFile(file);
      res.writeHead(200, { 'content-type': MIME[path.extname(file)] ?? 'application/octet-stream' });
      res.end(body);
    } catch {
      res.writeHead(404).end('not found');
    }
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server)));
}

const CHROME = findChrome();
if (!CHROME) {
  console.error('perf-baseline: no Chrome/Edge executable found (set CHROME_PATH)');
  process.exit(1);
}

const server = await startServer();
const port = server.address().port;
const browser = await chromium.launch({ headless: true, executablePath: CHROME });
try {
  const page = await browser.newPage({ viewport: { width: 1000, height: 760 } });
  const pageErrors = [];
  page.on('pageerror', (e) => pageErrors.push(String(e)));
  await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: 'load' });
  await page.locator('#start-btn').waitFor({ state: 'visible' });
  await page.locator('#start-btn').click();
  await page.waitForFunction(() => !document.getElementById('hud').classList.contains('hidden'));
  console.log('probe: run started');

  // Phase 1: arrange the worst-case field, time draw / sim / draw+sim.
  const cpu = await page.evaluate(async () => {
    const { game } = await import('/src/main.js');
    const { Renderer } = await import('/src/render.js');
    const { PULSE_FLASH_DURATION } = await import('/src/game/constants.js');
    const renderer = new Renderer(document.getElementById('game'));
    // In-page helpers (Playwright serializes this callback, so helpers must
    // be defined inline here rather than injected from Node scope).
    const pct = (sorted, p) => sorted.length
      ? sorted[Math.min(sorted.length - 1, Math.floor((p / 100) * sorted.length))] : 0;
    const stats = (samples) => {
      const sorted = [...samples].sort((a, b) => a - b);
      const mean = samples.reduce((s, v) => s + v, 0) / samples.length;
      return {
        n: samples.length,
        meanMs: Number(mean.toFixed(3)),
        medianMs: Number(pct(sorted, 50).toFixed(3)),
        p95Ms: Number(pct(sorted, 95).toFixed(3)),
        maxMs: Number(sorted[sorted.length - 1].toFixed(3)),
        minMs: Number(sorted[0].toFixed(3)),
      };
    };
    const timed = (iters, fn) => {
      const samples = [];
      for (let i = 0; i < iters; i++) {
        const t0 = performance.now();
        fn(i);
        samples.push(performance.now() - t0);
      }
      return stats(samples);
    };
    let lcgState = 12345;
    const lcg = () => { lcgState = (Math.imul(lcgState, 1664525) + 1013904223) >>> 0; return lcgState / 4294967296; };
    const particleSnapshot = Array.from({ length: 300 }, () => ({
      x: 60 + lcg() * 840, y: 60 + lcg() * 480,
      vx: (lcg() - 0.5) * 240, vy: (lcg() - 0.5) * 240,
      life: 0.6, maxLife: 0.6, color: '#ffb347', size: 3,
    }));

    // Control floor: empty field, no flash.
    const emptyRender = timed(100, () => {
      game.enemies.length = 0; game.particles.length = 0; game.embers.length = 0;
      game.pulseFlash = 0;
      renderer.draw(game, 0, 1 / 60);
    });

    // Worst case: 30 enemies (6 each of the normal types) on a grid,
    // 300 particles, 12 embers, full charge, player invulnerable so the
    // field cannot end the run mid-measurement.
    const types = ['shade', 'skitter', 'brute', 'bloom', 'dart'];
    game.spawnQueue.length = 0;
    game.enemies.length = 0;
    game.particles = particleSnapshot.map((p) => ({ ...p }));
    game.embers = Array.from({ length: 12 }, (_, i) => ({
      x: 120 + (i % 4) * 240, y: 120 + Math.floor(i / 4) * 160, radius: 6, value: 6,
    }));
    for (let i = 0; i < 30; i++) {
      game.spawnEnemy(types[i % types.length]);
      const e = game.enemies[game.enemies.length - 1]; // spawnEnemy pushes, returns undefined
      e.x = 80 + (i % 6) * 160;
      e.y = 80 + Math.floor(i / 6) * 105;
      e.hp = e.maxHp = 999;
      e.spawnGrace = 0;
      e.touchCd = 0;
    }
    game.player.invuln = 9999;
    game.player.hp = game.player.maxHp;

    const render = timed(300, () => {
      game.player.charge = 100;
      game.pulseFlash = PULSE_FLASH_DURATION;
      renderer.draw(game, 0, 1 / 60);
    });

    const sim = timed(300, () => {
      game.particles = particleSnapshot.map((p) => ({ ...p }));
      game.player.charge = 100;
      game.update(1 / 60, { dx: 1, dy: 0, pulse: false, dash: false });
    });

    const combined = timed(200, () => {
      game.particles = particleSnapshot.map((p) => ({ ...p }));
      game.player.charge = 100;
      game.pulseFlash = PULSE_FLASH_DURATION;
      game.update(1 / 60, { dx: 1, dy: 0, pulse: false, dash: false });
      renderer.draw(game, 0, 1 / 60);
    });

    return {
      scene: {
        enemies: game.enemies.length,
        particleTarget: 300,
        embers: game.embers.length,
        pulseFlash: PULSE_FLASH_DURATION,
        charge: 100,
      },
      emptyRender,
      render,
      sim,
      combined,
    };
  }, undefined, { timeout: 60_000 });
  console.log('probe: CPU timings done');

  // Phase 2: live rAF deltas under the real main loop. The sampler keeps
  // the field at the worst case (particles replenished, flash and charge
  // topped up) and resolves on 180 deltas or after 10 s, whichever first,
  // so a throttled headless rAF reports what it actually delivered
  // instead of hanging the probe.
  const live = await page.evaluate(async () => {
    const { game } = await import('/src/main.js');
    const { PULSE_FLASH_DURATION } = await import('/src/game/constants.js');
    const pct = (sorted, p) => sorted.length
      ? sorted[Math.min(sorted.length - 1, Math.floor((p / 100) * sorted.length))] : 0;
    const stats = (samples) => {
      const sorted = [...samples].sort((a, b) => a - b);
      const mean = samples.reduce((s, v) => s + v, 0) / samples.length;
      return {
        n: samples.length,
        meanMs: Number(mean.toFixed(3)),
        medianMs: Number(pct(sorted, 50).toFixed(3)),
        p95Ms: Number(pct(sorted, 95).toFixed(3)),
        maxMs: Number(sorted[sorted.length - 1].toFixed(3)),
        minMs: Number(sorted[0].toFixed(3)),
      };
    };
    let lcgState = 12345;
    const lcg = () => { lcgState = (Math.imul(lcgState, 1664525) + 1013904223) >>> 0; return lcgState / 4294967296; };
    const particleSnapshot = Array.from({ length: 300 }, () => ({
      x: 60 + lcg() * 840, y: 60 + lcg() * 480,
      vx: (lcg() - 0.5) * 240, vy: (lcg() - 0.5) * 240,
      life: 0.6, maxLife: 0.6, color: '#ffb347', size: 3,
    }));
    return new Promise((resolve) => {
      const deltas = [];
      let last = performance.now();
      let first = true;
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        // stats() divides by samples.length: report zeros, not NaN, if
        // rAF never fired at all (headless throttling).
        resolve(deltas.length
          ? { ...stats(deltas), timedOut: deltas.length < 180 }
          : { n: 0, meanMs: 0, medianMs: 0, p95Ms: 0, maxMs: 0, minMs: 0, timedOut: true });
      };
      // rAF alone cannot be trusted in headless Chrome (a throttled page
      // may stop delivering frames), so a wall-clock fallback resolves
      // with whatever was collected instead of hanging the probe.
      const timer = setTimeout(finish, 10_000);
      const sample = (now) => {
        if (done) return;
        const delta = now - last;
        last = now;
        // Skip only the first sample (its `last` predates registration);
        // gating on deltas.length would never let the first delta in.
        if (!first && delta > 0 && delta < 1000) deltas.push(delta);
        first = false;
        while (game.particles.length < 300) {
          const p = particleSnapshot[game.particles.length % particleSnapshot.length];
          game.particles.push({ ...p });
        }
        game.pulseFlash = PULSE_FLASH_DURATION;
        game.player.charge = 100;
        game.player.invuln = 9999;
        if (deltas.length < 180) requestAnimationFrame(sample);
        else finish();
      };
      requestAnimationFrame(sample);
    });
  }, undefined, { timeout: 20_000 });
  console.log('probe: live rAF sampling done');

  if (pageErrors.length) throw new Error(`page errors during probe: ${pageErrors.join(' | ')}`);

  const report = {
    tool: 'scripts/perf-baseline.mjs (roadmap L-002)',
    date: new Date().toISOString().slice(0, 10),
    node: process.version,
    chrome: browser.version(),
    chromePath: CHROME,
    viewport: '1000x760, canvas 960x600',
    ...cpu,
    live,
  };

  const outPath = process.argv[2] ?? path.join(os.tmpdir(), 'emberlight-perf-baseline.json');
  mkdirSync(path.dirname(outPath), { recursive: true });
  writeFileSync(outPath, `${JSON.stringify(report, null, 2)}\n`);

  const row = (label, s) => `  ${label.padEnd(18)} n=${s.n}  mean ${s.meanMs} ms  median ${s.medianMs} ms  p95 ${s.p95Ms} ms  max ${s.maxMs} ms`;
  console.log(`Perf baseline — ${report.date} — Chrome ${report.chrome} (${CHROME}), Node ${report.node}`);
  console.log('Scene: 30 enemies (6 each shade/skitter/brute/bloom/dart), 300 particles, 12 embers, pulse flash at max, charge 100');
  console.log(row('empty-field draw', report.emptyRender));
  console.log(row('worst-case draw', report.render));
  console.log(row('worst-case sim step', report.sim));
  console.log(row('draw + sim step', report.combined));
  console.log(row('live rAF deltas', report.live));
  console.log(`  live implied fps (mean delta): ${(1000 / report.live.meanMs).toFixed(1)}${report.live.timedOut ? ' (timed out before 180 samples)' : ''}`);
  console.log(`  CPU headroom vs 16.67 ms frame: ${(16.67 - report.combined.p95Ms).toFixed(2)} ms at p95`);
  console.log(`saved to ${outPath}`);
} finally {
  await browser.close();
  await new Promise((resolve) => server.close(resolve));
}
