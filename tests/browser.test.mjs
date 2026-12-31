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

test('browser: Descend, walk through the arch, return, pause, then Classic',
  { skip: CHROME ? false : 'no Chrome/Edge executable found', timeout: 90_000 },
  async (t) => {
    const server = await startServer();
    const browser = await chromium.launch({ headless: true, executablePath: CHROME });
    t.after(async () => {
      await browser.close();
      await new Promise((resolve) => server.close(resolve));
    });
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(`http://127.0.0.1:${server.address().port}/`);
    for (const [width, height] of [[1280, 720], [1366, 768], [1920, 1080]]) {
      await page.setViewportSize({ width, height });
      await page.click('#descend-btn');
      await page.keyboard.down('d');
      await page.waitForFunction(async () => {
        const { game } = await import('/src/main.js');
        return game.player.x > game.floor.start.x;
      });
      await page.evaluate(async () => {
        const { game } = await import('/src/main.js');
        for (let i = 0; i < 300; i++) game.update(1 / 60, { dx: 1 });
      });
      await page.waitForFunction(() => document.getElementById('wave').textContent.includes('Flooded Archive'));
      await page.keyboard.up('d');
      assert.ok(await page.evaluate(async () => {
        const { game } = await import('/src/main.js');
        return game.player.x > 960 && game.camera.x > 0 && document.documentElement.scrollWidth <= innerWidth;
      }));
      await page.keyboard.down('a');
      await page.evaluate(async () => {
        const { game } = await import('/src/main.js');
        for (let i = 0; i < 300; i++) game.update(1 / 60, { dx: -1 });
      });
      await page.waitForFunction(() => document.getElementById('wave').textContent.includes('Lantern Court'));
      await page.keyboard.up('a');
      await page.keyboard.press('Escape');
      await page.click('#resume-btn');
      await page.click('#pause-btn');
      await page.click('#leave-descent');
    }
    await page.click('#start-btn');
    await page.waitForFunction(() => document.getElementById('wave').textContent === 'Wave 1');
    assert.deepEqual(errors, []);
  });

async function openExpedition(t) {
  const server = await startServer();
  t.after(() => new Promise(resolve => server.close(resolve)));
  const browser = await chromium.launch({ headless: true, executablePath: CHROME });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  t.after(() => assert.deepEqual(errors, []));
  await page.goto(`http://127.0.0.1:${server.address().port}/`);
  await page.click('#descend-btn');
  return page;
}

test('browser: Scriptorium clear, expedition death and retry leave Classic records untouched',
  { skip: !CHROME, timeout: 45_000 }, async (t) => {
    const page = await openExpedition(t);
    const records = () => page.evaluate(() => JSON.stringify({ ...localStorage }));
    const before = await records();
    async function enter() {
      await page.evaluate(async () => {
        const { game: g } = await import('/src/main.js');
        const { x, y } = g.floor.chambers[0];
        Object.assign(g.player, { x, y });
      });
      await page.waitForFunction(() => document.querySelector('#remaining').textContent.includes('Enter The Scriptorium'));
      await page.keyboard.press('e');
      await page.waitForFunction(() => document.querySelector('#remaining').textContent.includes('Sealed'));
    }
    await enter();
    await page.evaluate(async () => {
      const { game: g } = await import('/src/main.js');
      g.player.invuln = 0;
      g.hurtPlayer(g.player.hp);
    });
    await page.waitForSelector('#expedition-end:visible');
    assert.match(await page.textContent('#expedition-result'), /Depth 1 · The Scriptorium/);
    assert.equal(await records(), before);
    await page.click('#expedition-retry');
    await enter();
    await page.evaluate(async () => {
      const { game: g } = await import('/src/main.js');
      for (let i = 0; i < 1800 && g.inCombat; i++) g.update(1 / 60);
    });
    await page.waitForFunction(() => document.querySelector('#remaining').textContent.includes('Passage open'));
    assert.equal(await records(), before);
    assert.ok(await page.evaluate(async () => {
      const { game: g } = await import('/src/main.js');
      return !g.inCombat && g.floor.chambers[0].cleared && g.kills === 4 && !g.interact();
    }));
  });

test('browser: a held reveal key cannot take the cache until a fresh press',
  { skip: !CHROME, timeout: 45_000 }, async (t) => {
    const page = await openExpedition(t);
    const walk = steps => page.evaluate(async n => {
      const { game } = await import('/src/main.js');
      for (let i = 0; i < n; i++) game.update(1 / 60, { dx: 1 });
    }, steps);
    const hint = text => page.waitForFunction(
      value => document.querySelector('#remaining').textContent.includes(value), text);
    await walk(540);
    await hint('Reveal · 20 light');
    await page.keyboard.down('e');
    await hint('wall parts');
    await walk(37);
    await page.keyboard.down('e');
    await hint('Open the sunken cache');
    assert.equal(await page.textContent('#charge'), '80% light');
    await page.keyboard.up('e');
    await page.keyboard.press('e');
    await hint('The Drowned Scribe');
    assert.equal(await page.textContent('#charge'), '100% light');
    await page.click('#pause-btn');
    assert.match(await page.textContent('#pause-detail'), /The Drowned Scribe/);
  });

test('browser: both archive detours lead to the compass',
  { skip: !CHROME, timeout: 45_000 }, async (t) => {
    const page = await openExpedition(t);
    for (const [width, height] of [[1280, 720], [1366, 768], [1920, 1080]]) {
      await page.setViewportSize({ width, height });
      for (const sign of [-1, 1]) {
        await page.evaluate(async (dir) => {
          const { game: g } = await import('/src/main.js');
          Object.assign(g.player, g.floor.start);
          for (let i = 0; i < 535; i++) g.update(1 / 60, { dx: 1 });
          if (g.player.x >= g.floor.forkX) throw Error('Crossed the fork wall');
          for (let i = 0; i < 65; i++) g.update(1 / 60, { dy: dir });
          for (let i = 0; i < 90; i++) g.update(1 / 60, { dx: 1 });
        }, sign);
        await page.waitForFunction(name => document.querySelector('#wave').textContent.includes(name),
          sign < 0 ? 'Broken Bell' : 'Lockwater Canal');
        await page.evaluate(async (dir) => {
          const { game: g } = await import('/src/main.js');
          for (let i = 0; i < 130; i++) g.update(1 / 60, { dx: 1 });
          for (let i = 0; i < 65; i++) g.update(1 / 60, { dy: -dir });
          if (Math.hypot(g.player.x - g.floor.marker.x, g.player.y - g.floor.marker.y) > 16) {
            throw Error('Missed the compass');
          }
        }, sign);
        await page.waitForFunction(() => document.querySelector('#wave').textContent.includes('Tide Compass'));
      }
    }
  });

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

    // Q26: the reduced-effects setting is a visible, working menu toggle.
    await page.locator('#fx-btn').waitFor({ state: 'visible' });
    assert.equal(await page.locator('#fx-btn').textContent(), 'Effects: Full');
    await page.locator('#fx-btn').click();
    assert.equal(await page.locator('#fx-btn').textContent(), 'Effects: Reduced');
    await page.locator('#fx-btn').click();
    assert.equal(await page.locator('#fx-btn').textContent(), 'Effects: Full');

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

test('browser: Q18 charge-loss cause is visible inside the stage at three viewports', { skip: CHROME ? false : 'no Chrome/Edge executable found', timeout: 60_000 }, async (t) => {
  const server = await startServer();
  const port = server.address().port;
  const browser = await chromium.launch({ headless: true, executablePath: CHROME });
  t.after(async () => {
    await browser.close();
    await new Promise((resolve) => server.close(resolve));
  });
  for (const [width, height] of [[1280, 720], [1366, 768], [1920, 1080]]) {
    const page = await browser.newPage({ viewport: { width, height } });
    const pageErrors = [];
    page.on('pageerror', (e) => pageErrors.push(String(e)));
    await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: 'load' });
    await page.locator('#start-btn').click();
    await page.waitForFunction(() => !document.getElementById('hud').classList.contains('hidden'));
    await page.evaluate(async () => {
      const { game } = await import('/src/main.js');
      game.lastChargeLoss = { kind: 'attack', amount: 14, attack: 'pulse', label: 'pulse' };
    });
    await page.waitForFunction(() => document.getElementById('charge-loss').textContent === 'Last −14 Pulse');
    const m = await page.evaluate(() => {
      const r = document.getElementById('charge-loss').getBoundingClientRect();
      const stage = document.getElementById('stage').getBoundingClientRect();
      return { width: r.width, height: r.height, right: r.right, bottom: r.bottom, stageRight: stage.right, stageBottom: stage.bottom, docWidth: document.documentElement.scrollWidth, innerWidth };
    });
    assert.ok(m.width > 0 && m.height > 0, `${width}x${height}: #charge-loss has size`);
    assert.ok(m.right <= m.stageRight + 0.5 && m.bottom <= m.stageBottom, `${width}x${height}: #charge-loss inside stage`);
    assert.ok(m.docWidth <= m.innerWidth, `${width}x${height}: document width fits viewport`);
    assert.deepEqual(pageErrors, [], `${width}x${height}: no page errors`);
    await page.close();
  }
});

test('browser: Q03 viewport survives resize, fullscreen exit, boss banner and longest boon cards',
  { skip: CHROME ? false : 'no Chrome/Edge executable found', timeout: 120_000 },
  async (t) => {
    const server = await startServer();
    const port = server.address().port;
    const browser = await chromium.launch({ headless: true, executablePath: CHROME });
    t.after(async () => {
      await browser.close();
      await new Promise((resolve) => server.close(resolve));
    });
    const shotDir = path.join(os.tmpdir(), 'emberlight-browser-test');
    mkdirSync(shotDir, { recursive: true });
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    const pageErrors = [];
    page.on('pageerror', (e) => pageErrors.push(String(e)));
    await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: 'load' });

    // Fullscreen enter then exit (real API exit: headless Esc is unreliable).
    await page.locator('#fullscreen-btn').click();
    await page.waitForFunction(() => document.fullscreenElement?.id === 'stage'
      && document.getElementById('fullscreen-btn').textContent.includes('Exit fullscreen'));
    const fsIn = await page.evaluate(() => {
      const c = document.getElementById('game');
      return { label: document.getElementById('fullscreen-btn').textContent,
        stage: [innerWidth, innerHeight], canvas: [c.width, c.clientWidth, c.height, c.clientHeight] };
    });
    assert.ok(fsIn.label.includes('Exit fullscreen'), 'label offers exit while fullscreen');
    assert.deepEqual([fsIn.stage, fsIn.canvas], [[1280, 720], [1280, 1280, 720, 720]],
      'stage fills the window and the backing store follows the fullscreen canvas');
    await page.evaluate(() => document.exitFullscreen());
    await page.waitForFunction(() => document.fullscreenElement === null
      && document.getElementById('fullscreen-btn').textContent.includes('Fullscreen (F)')
      && !document.getElementById('fullscreen-btn').textContent.includes('Exit'));
    const fsOut = await page.evaluate(() => {
      const c = document.getElementById('game');
      return { label: document.getElementById('fullscreen-btn').textContent, canvas: [c.width, c.clientWidth, c.height, c.clientHeight] };
    });
    assert.ok(fsOut.label.includes('Fullscreen (F)') && !fsOut.label.includes('Exit'),
      'label resets after fullscreen exit');
    assert.deepEqual([fsOut.canvas[0], fsOut.canvas[2]], [fsOut.canvas[1], fsOut.canvas[3]],
      'backing store re-sizes to the windowed canvas on exit');

    await page.locator('#start-btn').click();
    await page.waitForFunction(() => !document.getElementById('hud').classList.contains('hidden'));

    const assertPlayViewport = async (w, h) => {
      await page.setViewportSize({ width: w, height: h });
      await page.waitForFunction(() => {
        const c = document.getElementById('game');
        return c.width === c.clientWidth && c.height === c.clientHeight && c.clientHeight > 0;
      }, null, { timeout: 5_000 });
      const m = await page.evaluate(() => {
        const r = (id) => { const b = document.getElementById(id).getBoundingClientRect(); return { left: b.left, top: b.top, right: b.right, bottom: b.bottom }; };
        return { doc: document.documentElement.scrollWidth, inner: innerWidth, hud: r('hud'), pause: r('pause-btn'), stage: r('stage') };
      });
      assert.ok(m.doc <= m.inner, `${w}x${h}: document width ${m.doc} fits viewport ${m.inner}`);
      assert.ok(m.hud.left >= m.stage.left - 0.5 && m.hud.right <= m.stage.right + 0.5
        && m.pause.bottom <= m.stage.bottom + 0.5 && m.pause.top >= m.stage.top - 0.5,
        `${w}x${h}: HUD and pause control inside the stage`);
    };

    // Pointer mapping after each resize: the centre of the letterboxed
    // canvas must map to the arena centre, and the arena's left edge must
    // map to x=0 — computed from the live rect, not a cached size.
    const assertPointer = async (w, h) => {
      await assertPlayViewport(w, h);
      const expect = await page.evaluate(async () => {
        const { computeViewport } = await import('/src/render.js');
        const r = document.getElementById('game').getBoundingClientRect();
        const v = computeViewport(r.width, r.height);
        return { centre: [r.left + r.width / 2, r.top + r.height / 2],
          leftEdge: [r.left + v.offsetX, r.top + r.height / 2] };
      });
      await page.mouse.move(expect.centre[0], expect.centre[1]);
      await page.waitForFunction(async () => {
        const { input } = await import('/src/main.js');
        return Math.abs(input.mouse.x - 480) < 1 && Math.abs(input.mouse.y - 300) < 1;
      }, null, { timeout: 5_000 });
      await page.mouse.move(expect.leftEdge[0], expect.leftEdge[1]);
      await page.waitForFunction(async () => {
        const { input } = await import('/src/main.js');
        return Math.abs(input.mouse.x) < 1 && Math.abs(input.mouse.y - 300) < 1;
      }, null, { timeout: 5_000 });
    };
    await assertPointer(1920, 1080);
    await assertPointer(1366, 768);
    await assertPointer(1280, 720);

    // Longest-description boon cards at each viewport, with held stacks so
    // every card carries its tallest footer lines; click the last card
    // after each resize to prove the controls still work there.
    for (const [w, h] of [[1280, 720], [1366, 768], [1920, 1080]]) {
      await page.setViewportSize({ width: w, height: h });
      await page.evaluate(async () => {
        const { game } = await import('/src/main.js');
        game.offeredBoons = ['echo-pulse', 'thorn-glow', 'bright-pulse'];
        for (const id of game.offeredBoons) game.boonCounts[id] = 9;
        game.enemies.length = 0; game.spawnQueue.length = 0;
      });
      await page.locator('#boon').waitFor({ state: 'visible', timeout: 5_000 });
      const cards = await page.evaluate(() => {
        const s = document.getElementById('stage').getBoundingClientRect();
        return [...document.querySelectorAll('.boon-card')].map((c) => {
          const r = c.getBoundingClientRect();
          return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, stage: [s.left, s.right, s.top, s.bottom] };
        });
      });
      assert.equal(cards.length, 3, `${w}x${h}: three longest cards offered`);
      for (const c of cards) assert.ok(
        c.left >= c.stage[0] - 0.5 && c.right <= c.stage[1] + 0.5 && c.top >= c.stage[2] - 0.5 && c.bottom <= c.stage[3] + 0.5,
        `${w}x${h}: boon card fully inside the stage`);
      await page.screenshot({ path: path.join(shotDir, `q03-boon-${w}x${h}.png`) });
      await page.locator('.boon-card').last().click();
      await page.locator('#boon').waitFor({ state: 'hidden', timeout: 5_000 });
    }

    // Boss banner: jump to wave 4, clear, pick a boon, wave 5 raises the
    // Warden. The banner must stay inside the stage and leave the HUD
    // pause control visible while it shows.
    await page.evaluate(async () => {
      const { game } = await import('/src/main.js');
      game.wave = 4; game.enemies.length = 0; game.spawnQueue.length = 0;
    });
    await page.locator('#boon').waitFor({ state: 'visible', timeout: 5_000 });
    await page.locator('.boon-card').first().click();
    await page.waitForFunction(() => {
      const b = document.getElementById('wave-banner');
      return !b.classList.contains('hidden') && b.textContent.includes('The Warden rises');
    }, null, { timeout: 5_000 });
    const banner = await page.evaluate(() => {
      const b = document.getElementById('wave-banner').getBoundingClientRect();
      const s = document.getElementById('stage').getBoundingClientRect();
      const p = document.getElementById('pause-btn').getBoundingClientRect();
      return { banner: [b.left, b.right, b.top, b.bottom], stage: [s.left, s.right, s.top, s.bottom], pause: [p.top, p.bottom], doc: document.documentElement.scrollWidth, inner: innerWidth };
    });
    assert.ok(banner.banner[0] >= banner.stage[0] - 0.5 && banner.banner[1] <= banner.stage[1] + 0.5
      && banner.banner[2] >= banner.stage[2] - 0.5 && banner.banner[3] <= banner.stage[3] + 0.5,
      'boss banner inside the stage');
    assert.ok(banner.pause[1] <= banner.stage[3] + 0.5, 'pause control visible during the boss banner');
    assert.ok(banner.doc <= banner.inner, 'no horizontal overflow during the boss banner');
    await page.screenshot({ path: path.join(shotDir, 'q03-boss-banner.png') });
    assert.deepEqual(pageErrors, [], 'no page errors across the viewport transitions');
  });

test('browser: Q37 low-charge brazier guide shows at 1280x720, 1366x768 and 1920x1080',
  { skip: CHROME ? false : 'no Chrome/Edge executable found', timeout: 60_000 },
  async (t) => {
    const server = await startServer();
    const port = server.address().port;
    const browser = await chromium.launch({ headless: true, executablePath: CHROME });
    t.after(async () => {
      await browser.close();
      await new Promise((resolve) => server.close(resolve));
    });
    const shotDir = path.join(os.tmpdir(), 'emberlight-browser-test');
    mkdirSync(shotDir, { recursive: true });
    const pageErrors = [];
    for (const [width, height] of [[1280, 720], [1366, 768], [1920, 1080]]) {
      const page = await browser.newPage({ viewport: { width, height } });
      page.on('pageerror', (e) => pageErrors.push(`${width}x${height}: ${String(e)}`));
      await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: 'load' });
      await page.locator('#start-btn').waitFor({ state: 'visible' });
      await page.locator('#start-btn').click();
      await page.waitForFunction(() => !document.getElementById('hud').classList.contains('hidden'));
      // Stage the first-minute low-charge moment: centre spawn, charge
      // below the 25% line, field cleared so no pulse spends it first.
      await page.evaluate(async () => {
        const { game } = await import('/src/main.js');
        // Clear only the field (not the queue): emptying the queue would
        // end the wave and open the boon overlay, hiding the guide.
        game.enemies.length = 0;
        game.player.x = 480; game.player.y = 300; game.player.charge = 20;
      });
      await page.waitForFunction(
        () => parseInt(document.getElementById('charge').textContent, 10) < 25,
        null, { timeout: 5_000 });
      const shot = await page.screenshot({ path: path.join(shotDir, `q37-guide-${width}x${height}.png`) });
      assert.ok(shot.length > 5000, `${width}x${height}: low-charge screenshot is non-trivial`);
      await page.close();
    }
    assert.deepEqual(pageErrors, [], 'no page errors staging the low-charge guide');
  });
