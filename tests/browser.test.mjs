// Browser smoke tests: drive the real game in headless Chrome (via
// playwright-core, no browser download) through menu -> play -> pulse/dash
// -> pause/resume and through a boon choice -> natural game over -> restart,
// asserting on the live DOM and collecting page errors.
// The game is served by a throwaway Node static server on 127.0.0.1 with an
// ephemeral port, so no Python dev server or fixed port is needed.
// Skips cleanly when no Chrome/Edge executable is found, so `npm run verify`
// stays green on machines without a browser; it runs where one exists.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, promises as fsp } from 'node:fs';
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

const CHROME = findChrome();

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

function startServer() {
  const server = http.createServer(async (req, res) => {
    try {
      const urlPath = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname);
      if (urlPath === '/favicon.ico') { res.writeHead(204).end(); return; } // no favicon in the game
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

test('browser: menu -> play -> pulse/dash -> pause/resume, no page errors',
  { skip: CHROME ? false : 'no Chrome/Edge executable found', timeout: 60_000 },
  async (t) => {
    const server = await startServer();
    const port = server.address().port;
    const browser = await chromium.launch({ headless: true, executablePath: CHROME });
    t.after(async () => {
      await browser.close();
      await new Promise((resolve) => server.close(resolve));
    });

    const page = await browser.newPage();
    const pageErrors = [];
    const consoleErrors = [];
    page.on('pageerror', (e) => pageErrors.push(String(e)));
    page.on('console', (msg) => { if (msg.type() === 'error') consoleErrors.push(msg.text()); });

    const shotDir = path.join(os.tmpdir(), 'emberlight-browser-test');
    mkdirSync(shotDir, { recursive: true });

    await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: 'load' });
    await page.locator('#start-btn').waitFor({ state: 'visible' });
    assert.equal(await page.title(), 'Emberlight — Keeper of the Drowning Lanterns');
    const menuShot = await page.screenshot({ path: path.join(shotDir, 'menu.png') });
    assert.ok(menuShot.length > 5000, 'menu screenshot is non-trivial');
    assert.equal(menuShot[0], 0x89, 'menu screenshot is a PNG');

    // Start a run: HUD appears, Wave 1 shown, menu hidden.
    await page.locator('#start-btn').click();
    await page.waitForFunction(() => !document.getElementById('hud').classList.contains('hidden'));
    assert.equal(await page.locator('#wave').textContent(), 'Wave 1');
    assert.ok(await page.locator('#menu').isHidden());

    // UI design pass: the HUD is one grouped panel (four groups, original
    // ids in order), not loose text over the arena.
    assert.equal(await page.locator('.hud-group').count(), 4, 'HUD renders four groups');
    const hudStyle = await page.evaluate(() => {
      const s = getComputedStyle(document.getElementById('hud'));
      return { borderTopWidth: s.borderTopWidth, backgroundImage: s.backgroundImage };
    });
    assert.notEqual(hudStyle.borderTopWidth, '0px', 'HUD panel has a border');
    assert.ok(hudStyle.backgroundImage.includes('gradient'), 'HUD panel uses a gradient background');

    // L-008: the HUD is layout above the canvas, not an overlay over it.
    const hudAboveCanvas = await page.evaluate(() => {
      const hud = document.getElementById('hud').getBoundingClientRect();
      const canvas = document.getElementById('game').getBoundingClientRect();
      return hud.bottom <= canvas.top + 0.5 && canvas.height > 0;
    });
    assert.ok(hudAboveCanvas, 'HUD bottom sits at/above the canvas top — no playfield covered');

    // Lantern drains while playing.
    await page.waitForFunction(() => {
      const n = parseInt(document.getElementById('charge').textContent, 10);
      return Number.isFinite(n) && n < 100;
    }, { timeout: 10_000 });

    // Movement input is exercised (no DOM position readout, so just drive it).
    await page.keyboard.down('KeyW');
    await page.waitForTimeout(400);
    await page.keyboard.up('KeyW');

    // Pulse fires: charge gate passes at start, cooldown appears in the HUD.
    await page.keyboard.press('Space');
    await page.waitForFunction(() => !document.getElementById('pulse-cd').textContent.includes('ready'),
      { timeout: 5_000 });

    // Dash fires: cooldown appears in the HUD.
    await page.keyboard.press('ShiftLeft');
    await page.waitForFunction(() => !document.getElementById('dash-cd').textContent.includes('ready'),
      { timeout: 5_000 });

    const playShot = await page.screenshot({ path: path.join(shotDir, 'play.png') });
    assert.ok(playShot.length > 5000, 'play screenshot is non-trivial');

    // Keyboard pause / resume.
    await page.keyboard.press('KeyP');
    await page.locator('#pause').waitFor({ state: 'visible' });
    // Q02: pause detail is a grouped snapshot (abilities first), and
    // focus lands on Resume so Enter resumes without a mouse.
    const pauseDetail = await page.locator('#pause-detail').textContent();
    assert.ok(pauseDetail.includes('Abilities') && pauseDetail.includes('Pulse'), 'pause detail shows abilities');
    assert.equal(await page.evaluate(() => document.activeElement?.id), 'resume-btn', 'focus moves to Resume on pause');
    await page.keyboard.press('Enter');
    await page.locator('#pause').waitFor({ state: 'hidden' });
    // Re-pause for the screenshot / button-resume path below.
    await page.keyboard.press('KeyP');
    await page.locator('#pause').waitFor({ state: 'visible' });
    const pauseShot = await page.screenshot({ path: path.join(shotDir, 'pause.png') });
    assert.ok(pauseShot.length > 5000, 'pause screenshot is non-trivial');
    await page.locator('#resume-btn').click();
    await page.locator('#pause').waitFor({ state: 'hidden' });

    // HUD pause button (mouse-only path) pauses; Resume restores play.
    await page.locator('#pause-btn').click();
    await page.locator('#pause').waitFor({ state: 'visible' });
    await page.locator('#resume-btn').click();
    await page.locator('#pause').waitFor({ state: 'hidden' });

    assert.deepEqual(pageErrors, [], 'no uncaught page errors');
    assert.deepEqual(consoleErrors, [], 'no console errors');
  });

test('browser: Q02 pause detail stays inside the stage at three viewports',
  { skip: CHROME ? false : 'no Chrome/Edge executable found', timeout: 90_000 },
  async (t) => {
    const server = await startServer();
    const port = server.address().port;
    const browser = await chromium.launch({ headless: true, executablePath: CHROME });
    t.after(async () => {
      await browser.close();
      await new Promise((resolve) => server.close(resolve));
    });
    const page = await browser.newPage();
    const pageErrors = [];
    page.on('pageerror', (e) => pageErrors.push(String(e)));
    await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: 'load' });
    await page.locator('#start-btn').click();
    await page.waitForFunction(() => !document.getElementById('hud').classList.contains('hidden'));
    for (const [w, h] of [[1280, 720], [1366, 768], [1920, 1080]]) {
      await page.setViewportSize({ width: w, height: h });
      await page.keyboard.press('KeyP');
      await page.locator('#pause').waitFor({ state: 'visible' });
      const bounds = await page.evaluate(() => {
        const stage = document.getElementById('stage').getBoundingClientRect();
        const detail = document.getElementById('pause-detail').getBoundingClientRect();
        const resume = document.getElementById('resume-btn').getBoundingClientRect();
        return { docW: document.documentElement.clientWidth, stage, detail, resume };
      });
      assert.equal(bounds.docW, w, `document width matches viewport at ${w}x${h}`);
      assert.ok(bounds.detail.left >= bounds.stage.left && bounds.detail.right <= bounds.stage.right, `pause detail inside stage at ${w}x${h}`);
      assert.ok(bounds.resume.bottom <= bounds.stage.bottom && bounds.resume.top >= bounds.stage.top, `Resume visible at ${w}x${h}`);
      await page.screenshot({ path: path.join(os.tmpdir(), 'emberlight-browser-test', `q02-pause-${w}x${h}.png`) });
      await page.keyboard.press('Enter'); // focused Resume
      await page.locator('#pause').waitFor({ state: 'hidden' });
    }
    assert.deepEqual(pageErrors, [], 'no page errors across viewports');
  });

test('browser: boon choice -> natural game over -> restart, no page errors',
  { skip: CHROME ? false : 'no Chrome/Edge executable found', timeout: 120_000 },
  async (t) => {
    const server = await startServer();
    const port = server.address().port;
    const browser = await chromium.launch({ headless: true, executablePath: CHROME });
    t.after(async () => {
      await browser.close();
      await new Promise((resolve) => server.close(resolve));
    });

    const page = await browser.newPage();
    const pageErrors = [];
    const consoleErrors = [];
    page.on('pageerror', (e) => pageErrors.push(String(e)));
    page.on('console', (msg) => { if (msg.type() === 'error') consoleErrors.push(msg.text()); });

    const shotDir = path.join(os.tmpdir(), 'emberlight-browser-test');
    mkdirSync(shotDir, { recursive: true });

    await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: 'load' });
    await page.locator('#start-btn').waitFor({ state: 'visible' });
    await page.locator('#start-btn').click();
    await page.waitForFunction(() => !document.getElementById('hud').classList.contains('hidden'));
    assert.equal(await page.locator('#wave').textContent(), 'Wave 1');

    // Clear wave 1 the same way tests/main.test.mjs does: empty the field and
    // the spawn queue through the module's exported `game` (dynamic import
    // returns the already-loaded module, no re-execution). A blind
    // pulse-only bot cannot clear wave 1 in a real browser — pulsing from
    // t=0 drains the lantern before any enemy reaches pulse range — so the
    // clear itself is arranged here; what this test pins is the real
    // browser overlay, card click and wave advance that follow it.
    await page.evaluate(async () => {
      const { game } = await import('/src/main.js');
      game.enemies.length = 0;
      game.spawnQueue.length = 0;
    });
    await page.locator('#boon').waitFor({ state: 'visible', timeout: 5_000 });
    assert.equal(await page.locator('#boon-title').textContent(), 'Wave 1 cleared — choose a boon');
    assert.equal(await page.locator('.boon-card').count(), 3, 'boon overlay offers three cards');
    const boonShot = await page.screenshot({ path: path.join(shotDir, 'boon.png') });
    assert.ok(boonShot.length > 5000, 'boon screenshot is non-trivial');
    assert.equal(boonShot[0], 0x89, 'boon screenshot is a PNG');

    // Mouse boon choice hides the overlay and starts wave 2.
    await page.locator('.boon-card').first().click();
    await page.locator('#boon').waitFor({ state: 'hidden' });
    await page.waitForFunction(() => document.getElementById('wave').textContent === 'Wave 2',
      { timeout: 5_000 });

    // Game over by real contact: drop to 1 HP and stand still, so the first
    // wave-2 enemy to reach the player ends the run through the normal
    // enemy-loop path (no state is forced to 'gameover'). Clear any
    // Thorn Glow picked above first: its passive burn kills shades inside
    // the lantern long before they can touch the player, so a Thorn Glow
    // first card would make this wait time out (seen in a real run).
    await page.evaluate(async () => {
      const { game } = await import('/src/main.js');
      game.boonCounts['thorn-glow'] = 0;
      game.player.hp = 1;
      game.player.invuln = 0;
    });
    await page.locator('#gameover').waitFor({ state: 'visible', timeout: 60_000 });
    assert.match(await page.locator('#final-stats').textContent(),
      /Score \d+ · Wave 2 · \d+ shades banished · Best score \d+ · Best wave 2/);
    const overShot = await page.screenshot({ path: path.join(shotDir, 'gameover.png') });
    assert.ok(overShot.length > 5000, 'game-over screenshot is non-trivial');
    assert.equal(overShot[0], 0x89, 'game-over screenshot is a PNG');

    // Restart from the game-over screen starts a fresh wave 1.
    await page.locator('#restart-btn-2').click();
    await page.waitForFunction(() => !document.getElementById('hud').classList.contains('hidden'));
    await page.waitForFunction(() => document.getElementById('wave').textContent === 'Wave 1',
      { timeout: 5_000 });
    assert.ok(await page.locator('#gameover').isHidden());
    assert.ok(await page.locator('#boon').isHidden());

    assert.deepEqual(pageErrors, [], 'no uncaught page errors');
    assert.deepEqual(consoleErrors, [], 'no console errors');
  });

test('browser: keyboard start and Digit/Numpad boon picks, no page errors',
  { skip: CHROME ? false : 'no Chrome/Edge executable found', timeout: 60_000 },
  async (t) => {
    const server = await startServer();
    const port = server.address().port;
    const browser = await chromium.launch({ headless: true, executablePath: CHROME });
    t.after(async () => {
      await browser.close();
      await new Promise((resolve) => server.close(resolve));
    });

    const page = await browser.newPage();
    const pageErrors = [];
    const consoleErrors = [];
    page.on('pageerror', (e) => pageErrors.push(String(e)));
    page.on('console', (msg) => { if (msg.type() === 'error') consoleErrors.push(msg.text()); });

    await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: 'load' });
    await page.locator('#start-btn').waitFor({ state: 'visible' });

    // Keyboard start (Enter), not the Start button click the other tests use.
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => !document.getElementById('hud').classList.contains('hidden'));
    assert.equal(await page.locator('#wave').textContent(), 'Wave 1');
    assert.ok(await page.locator('#menu').isHidden());

    // Clear the wave the same way as the boon-click test: emptying the field
    // and queue through the exported `game` makes the next fixed step emit
    // waveclear, so what is pinned here is the real keyboard path into the
    // boon overlay (Digit/Numpad), not wave-clearing by play.
    const clearWave = () => page.evaluate(async () => {
      const { game } = await import('/src/main.js');
      game.enemies.length = 0;
      game.spawnQueue.length = 0;
      return { offered: [...game.offeredBoons], counts: { ...game.boonCounts } };
    });

    // Top-row Digit2 picks the second offered boon.
    await clearWave();
    await page.locator('#boon').waitFor({ state: 'visible', timeout: 5_000 });
    assert.equal(await page.locator('.boon-card').count(), 3, 'boon overlay offers three cards');
    const beforeDigit = await page.evaluate(async () => {
      const { game } = await import('/src/main.js');
      return { offered: [...game.offeredBoons], counts: { ...game.boonCounts } };
    });
    assert.equal(beforeDigit.offered.length, 3, 'three boons offered for the Digit2 pick');
    await page.keyboard.press('Digit2');
    await page.locator('#boon').waitFor({ state: 'hidden' });
    await page.waitForFunction(() => document.getElementById('wave').textContent === 'Wave 2',
      { timeout: 5_000 });
    const afterDigit = await page.evaluate(async () => {
      const { game } = await import('/src/main.js');
      return { counts: { ...game.boonCounts } };
    });
    assert.equal(afterDigit.counts[beforeDigit.offered[1]], (beforeDigit.counts[beforeDigit.offered[1]] ?? 0) + 1,
      'Digit2 picked the second offered boon');

    // Numpad1 picks the first offered boon: e.code distinguishes Numpad1
    // from Digit1, and the numpad path was previously headless-only.
    await clearWave();
    await page.locator('#boon').waitFor({ state: 'visible', timeout: 5_000 });
    const beforeNumpad = await page.evaluate(async () => {
      const { game } = await import('/src/main.js');
      return { offered: [...game.offeredBoons], counts: { ...game.boonCounts } };
    });
    assert.equal(beforeNumpad.offered.length, 3, 'three boons offered for the Numpad1 pick');
    await page.keyboard.press('Numpad1');
    await page.locator('#boon').waitFor({ state: 'hidden' });
    await page.waitForFunction(() => document.getElementById('wave').textContent === 'Wave 3',
      { timeout: 5_000 });
    const afterNumpad = await page.evaluate(async () => {
      const { game } = await import('/src/main.js');
      return { counts: { ...game.boonCounts } };
    });
    assert.equal(afterNumpad.counts[beforeNumpad.offered[0]], (beforeNumpad.counts[beforeNumpad.offered[0]] ?? 0) + 1,
      'Numpad1 picked the first offered boon');

    assert.deepEqual(pageErrors, [], 'no uncaught page errors');
    assert.deepEqual(consoleErrors, [], 'no console errors');
  });

test('browser: Q01 live HUD fits at 1280x720, 1366x768 and 1920x1080', { skip: CHROME ? false : 'no Chrome/Edge executable found', timeout: 60_000 }, async (t) => {
  const server = await startServer();
  const port = server.address().port;
  const browser = await chromium.launch({ headless: true, executablePath: CHROME });
  t.after(async () => {
    await browser.close();
    await new Promise((resolve) => server.close(resolve));
  });
  const shotDir = path.join(os.tmpdir(), 'emberlight-browser-test');
  mkdirSync(shotDir, { recursive: true });
  for (const [width, height] of [[1280, 720], [1366, 768], [1920, 1080]]) {
    const page = await browser.newPage({ viewport: { width, height } });
    const pageErrors = [];
    page.on('pageerror', (e) => pageErrors.push(String(e)));
    await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: 'load' });
    await page.locator('#start-btn').click();
    await page.waitForFunction(() => !document.getElementById('hud').classList.contains('hidden'));
    await page.waitForTimeout(200);
    // Inject a boss so the boss-danger readout is exercised, not just empty.
    await page.evaluate(async () => {
      const { game } = await import('/src/main.js');
      game.enemies.push({ type: 'warden', x: game.player.x + 200, y: game.player.y, radius: 30, hp: 60, maxHp: 60, speed: 0, damage: 2, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
      game.player.pulseCd = 99; game.player.flareCd = 99; game.player.sparkCd = 99; game.player.sunshotCd = 99; game.player.breakerCd = 99;
    });
    await page.waitForFunction(() => document.getElementById('boss').textContent.startsWith('Boss · Warden'));
    const m = await page.evaluate(() => {
      const rect = (id) => { const r = document.getElementById(id).getBoundingClientRect(); return { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height }; };
      const hud = rect('hud'); const stage = rect('stage'); const canvas = rect('game');
      const visible = (id) => { const r = document.getElementById(id).getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.bottom <= stage.bottom && r.right <= stage.right + 0.5; };
      return {
        innerWidth, docWidth: document.documentElement.scrollWidth,
        hud, stage, canvas,
        chips: [...document.querySelectorAll('.hud-group--abilities span')].map((e) => e.id),
        visible: ['hp', 'charge', 'pulse-cd', 'dash-cd', 'wave', 'boss'].map((id) => [id, visible(id)]),
      };
    });
    assert.ok(m.docWidth <= m.innerWidth, `${width}x${height}: document width ${m.docWidth} fits viewport ${m.innerWidth}`);
    assert.ok(m.hud.left >= m.stage.left - 0.5 && m.hud.right <= m.stage.right + 0.5 && m.hud.top >= m.stage.top - 0.5 && m.hud.bottom <= m.stage.bottom,
      `${width}x${height}: HUD inside stage`);
    assert.ok(m.hud.bottom <= m.canvas.top + 0.5 && m.canvas.height > 0, `${width}x${height}: HUD above canvas, arena unobstructed`);
    assert.deepEqual(m.chips, ['pulse-cd', 'dash-cd'], `${width}x${height}: only pulse/dash timers in live strip`);
    for (const [id, ok] of m.visible) assert.ok(ok, `${width}x${height}: #${id} visible inside stage`);
    const shot = await page.screenshot({ path: path.join(shotDir, `q01-play-${width}x${height}.png`) });
    assert.ok(shot.length > 5000, `${width}x${height}: play screenshot is non-trivial`);
    assert.deepEqual(pageErrors, [], `${width}x${height}: no page errors`);
    await page.close();
  }
});
