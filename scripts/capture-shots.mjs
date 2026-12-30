// Screenshot capture for visual before/after comparison (visual-quality
// programme, iteration 84+). Serves the game on an ephemeral loopback
// port and drives headless Chrome (playwright-core) through menu and
// early gameplay. Usage: node scripts/capture-shots.mjs <outdir>
import { chromium } from 'playwright-core';
import http from 'node:http';
import { promises as fsp } from 'node:fs';
import path from 'node:path';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const OUT = process.argv[2] ?? 'C:\\Temp\\opencode\\shots';
mkdirSync(OUT, { recursive: true });

const MIME = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json' };
const server = http.createServer(async (req, res) => {
  try {
    const p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (p === '/favicon.ico') { res.writeHead(204).end(); return; }
    const file = path.normalize(path.join(ROOT, p === '/' ? 'index.html' : p));
    const body = await fsp.readFile(file);
    res.writeHead(200, { 'content-type': MIME[path.extname(file)] ?? 'application/octet-stream' });
    res.end(body);
  } catch { res.writeHead(404).end(); }
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const port = server.address().port;

const browser = await chromium.launch({ headless: true, executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' });
const page = await browser.newPage({ viewport: { width: 1000, height: 760 } });
page.on('pageerror', (e) => console.log('PAGEERROR', String(e)));
await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: 'load' });
await page.locator('#start-btn').waitFor({ state: 'visible' });
await page.waitForTimeout(600);
await page.screenshot({ path: path.join(OUT, 'menu.png') });
await page.locator('#start-btn').click();
await page.waitForFunction(() => !document.getElementById('hud').classList.contains('hidden'));
await page.keyboard.down('KeyD');
await page.waitForTimeout(1200);
await page.keyboard.up('KeyD');
await page.keyboard.press('Space');
await page.waitForTimeout(500);
await page.screenshot({ path: path.join(OUT, 'play.png') });
await browser.close();
server.close();
console.log('saved to', OUT);
