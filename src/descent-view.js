import { ARENA_W, ARENA_H, DESCENT_TILE as T } from './game/constants.js';

function box(ctx, color, x, y, w, h) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

function glow(ctx, x, y, radius, color) {
  const light = ctx.createRadialGradient(x, y, 0, x, y, radius);
  light.addColorStop(0, color);
  light.addColorStop(1, 'transparent');
  box(ctx, light, x - radius, y - radius, radius * 2, radius * 2);
}

function stone(ctx, x, y, n, wet) {
  const tone = n % 4;
  box(ctx, ['#30384a', '#343d50', '#394255', '#384056'][tone], x + 1, y + 1, T - 2, T - 2);
  box(ctx, '#64748b88', x + 2, y + 1, T - 4, 2);
  box(ctx, '#17223888', x + 2, y + T - 4, T - 4, 3);
  for (let k = 1; k <= 6; k++) {
    box(ctx, k % 2 ? '#0c182b33' : '#9eb6bd22', x + (n * k) % 39, y + (n + 11 * k) % 43, 3 + k, 2);
  }
  if (wet) box(ctx, '#10647b55', x, y, T, T);
}

function pillar(ctx, x, y) {
  box(ctx, '#060e1a88', x - 21, y - 10, 52, 33);
  for (let i = 0; i < 5; i++) {
    const w = i === 0 || i === 4 ? 44 : 34;
    box(ctx, '#171d31', x - w / 2, y - i * 14, w, 14);
    box(ctx, '#565671', x - w / 2, y - i * 14, w - 5, 11);
    box(ctx, '#868498', x - w / 2, y - i * 14, w - 6, 2);
    box(ctx, '#30354e', x + 6, y - i * 14 + 2, 7, 9);
  }
  box(ctx, '#ffc372', x - 3, y - 31, 6, 17);
  glow(ctx, x, y - 24, 32, '#ff962655');
}

function bookcase(ctx, x, y, n) {
  box(ctx, '#1c1421', x, y, T, T);
  for (let row = 0; row < 2; row++) {
    for (let j = 0; j < 7; j++) {
      const h = 10 + (n + j * 7 + row) % 9;
      box(ctx, ['#944443', '#677079', '#a0794c', '#425665'][(n + row + j) % 4],
        x + 4 + j * 6, y + 21 + row * 22 - h, 5, h);
      box(ctx, '#d6ae6e77', x + 4 + j * 6, y + 17 + row * 22, 5, 1);
    }
    box(ctx, '#755245', x, y + row * 22, T, 3);
  }
  box(ctx, '#513739', x, y, 3, T);
}

function mosaic(ctx, x, y, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = color;
  for (const r of [98, 102, 125]) {
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (let i = 0; i < 32; i++) {
    ctx.rotate(Math.PI / 16);
    ctx.beginPath();
    ctx.moveTo(-7, 112);
    ctx.lineTo(0, i % 4 ? 106 : 76);
    ctx.lineTo(7, 112);
    ctx.lineTo(0, 121);
    ctx.closePath();
    ctx.stroke();
  }
  ctx.restore();
}

function archway(ctx, x, y, time) {
  for (const side of [-1, 1]) {
    pillar(ctx, x, y + side * T * 2);
    const cy = y + side * T * 2 - 24;
    glow(ctx, x, cy, 110, '#ff982d77');
    box(ctx, '#fff3aa', x - 2, cy - 6, 4, 10);
    for (let k = 0; k < 8; k++) {
      const rise = (time * 28 + k * 17) % 46;
      box(ctx, '#ffce80', x + Math.sin(k + rise / 12) * 9, cy - rise, 2, 2);
    }
  }
  ctx.save();
  ctx.translate(x, y - 24);
  ctx.scale(0.35, 1);
  for (const [width, color] of [[32, '#101629'], [24, '#4b4d69'], [6, '#bd995e']]) {
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.arc(0, 0, T * 2, Math.PI / 2, Math.PI * 1.5);
    ctx.stroke();
  }
  ctx.restore();
}

function brokenBell(ctx, { x, y }) {
  ctx.save();
  ctx.translate(x, y);
  glow(ctx, 0, -22, 118, '#ffb84066');
  for (const side of [-1, 1]) {
    box(ctx, '#543831', side * 46 - 5, -68, 10, 89);
    box(ctx, '#997056', side * 46 - 6, -68, 3, 83);
  }
  box(ctx, '#432c2e', -58, -75, 116, 12);
  box(ctx, '#ad815b', -58, -75, 116, 3);
  box(ctx, '#f4b65b', -6, -63, 12, 72);
  ctx.fillStyle = '#b27735';
  ctx.strokeStyle = '#ffdb91';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-33, 0);
  ctx.bezierCurveTo(-15, -12, -32, -54, 0, -54);
  ctx.bezierCurveTo(32, -54, 15, -12, 33, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  box(ctx, '#fdd18a', -24, -12, 48, 3);
  ctx.strokeStyle = '#301e2b';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(12, 2);
  ctx.lineTo(1, -17);
  ctx.lineTo(11, -25);
  ctx.lineTo(2, -40);
  ctx.stroke();
  ctx.restore();
}

function forkDetails(ctx, floor, time) {
  const { marker, forkX, junctionX, bell } = floor;
  const canalY = marker.y + (marker.y - bell.y);
  box(ctx, '#0b5669', forkX, canalY - T, junctionX - forkX, T * 1.5);
  for (let x = forkX; x < junctionX; x += T) {
    for (let i = 0; i < 7; i++) {
      const shift = Math.sin(i * 19 + x + time * 1.6);
      box(ctx, '#5fbabdaa', x + 12 + shift * 10, canalY - T + i * 10, 14 + shift * 6, 2);
    }
    box(ctx, '#637082', x, canalY + T / 2 - 7, T - 1, 7);
    box(ctx, '#9db7b2', x, canalY + T / 2 - 7, T - 1, 2);
  }
  brokenBell(ctx, bell);
  mosaic(ctx, marker.x, marker.y, '#ffdb91');
  glow(ctx, marker.x, marker.y, 160, '#52dece66');
  ctx.save();
  ctx.translate(marker.x, marker.y);
  for (let i = 0; i < 8; i++) {
    ctx.rotate(Math.PI / 4);
    const r = i % 2 ? 80 : 48;
    for (const side of [-1, 1]) {
      ctx.fillStyle = side < 0 ? '#e5c178' : '#417c8b';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(side * 12, 18);
      ctx.lineTo(0, r);
      ctx.fill();
    }
  }
  ctx.restore();
}

function chamberDoor(ctx, room) {
  const { x, y, cleared } = room;
  const tint = cleared ? '#89ffce' : '#ffc295';
  ctx.save();
  ctx.translate(x, y);
  glow(ctx, 0, -22, 96, cleared ? '#28ce9366' : '#ef372a88');
  ctx.fillStyle = '#090f23';
  ctx.beginPath();
  ctx.arc(0, -25, 28, Math.PI, 2 * Math.PI);
  ctx.lineTo(28, 8);
  ctx.lineTo(-28, 8);
  ctx.closePath();
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#947668';
  ctx.stroke();
  for (let i = 0; i < 4; i++) box(ctx, '#6d6572', -25 - i * 2, i * 5, 50 + i * 4, 3);
  if (!cleared) {
    for (let i = -2; i <= 2; i++) box(ctx, '#93514c', i * 10 - 2, -42, 4, 43);
  }
  ctx.fillStyle = tint;
  ctx.textAlign = 'center';
  ctx.font = 'bold 25px Georgia';
  ctx.fillText(cleared ? '✓' : '⚔', 0, -12);
  box(ctx, '#090e20e8', -83, -83, 166, 25);
  ctx.font = 'bold 15px Georgia';
  ctx.fillStyle = tint;
  ctx.fillText(cleared ? 'Passage open' : room.title, 0, -65);
  ctx.restore();
}

export function drawChamber(ctx) {
  box(ctx, '#192338', 0, 0, ARENA_W, ARENA_H);
  for (let i = 0; i < ARENA_W / T; i++) {
    for (let j = 0; j < ARENA_H / T; j++) stone(ctx, i * T, j * T, i * 43 + j * 7, false);
    if (i !== 9 && i !== 10) bookcase(ctx, i * T, -15, i);
  }
  mosaic(ctx, ARENA_W / 2, ARENA_H / 2, '#c8997288');
  box(ctx, '#080d1e', ARENA_W / 2 - T, 0, 2 * T, 32);
  for (let dx = -40; dx <= 40; dx += 10) box(ctx, '#a15647', ARENA_W / 2 + dx, 0, 4, 32);
  glow(ctx, ARENA_W / 2, 0, 80, '#e34d2877');
}

function mirrorCrypt(ctx, game, time) {
  const { secret, cache, revealed, looted } = game.floor;
  const { x, y } = cache;
  glow(ctx, x, y, 92, looted ? '#4e9e9a44' : '#ffc753aa');
  box(ctx, '#140f28', x - 24, y - 10, 48, 30);
  box(ctx, '#724226', x - 21, y - 8, 42, 24);
  box(ctx, '#efbc64', x - 21, y - 8, 42, 3);
  box(ctx, '#251933', x - 21, y - 5, 42, looted ? 14 : 2);
  for (const side of [-1, 1]) box(ctx, '#ecaf48', x + side * 14 - 2, y - 7, 4, 23);
  if (!looted) box(ctx, '#fff3aa', x - 3, y - 6, 6, 9);
  if (revealed) {
    glow(ctx, secret.x, secret.y, 56, '#62e7ea44');
    return;
  }
  for (let i = -3; i <= 3; i++) {
    box(ctx, '#11192b', secret.x + 10 * i, secret.y - 36, 6, 72);
    box(ctx, '#748096', secret.x + 10 * i, secret.y - 36, 2, 72);
  }
  for (const dy of [-36, 30]) box(ctx, '#556279', secret.x - 34, secret.y + dy, 72, 6);
  if (!game.seesReflection) return;
  // The rippled silhouette lies on the wet stone, facing the sealed threshold.
  const cx = secret.x - T * 1.5;
  glow(ctx, cx, secret.y, 87, '#39cbe366');
  for (let i = 0; i <= 32; i++) {
    const offset = Math.sin(i + time * 3) * 3;
    const h = Math.sqrt(32 ** 2 - i ** 2);
    if (i % 5 === 0) continue;
    for (const side of [-1, 1]) {
      box(ctx, '#adefffdd', cx + offset + side * h, secret.y + i, 4, 1.5);
      box(ctx, '#93efffcc', cx + offset + side * 32, secret.y - i, 4, 1.5);
    }
  }
}

function terrain(ctx, floor, camera, time) {
  const left = Math.floor(camera.x / T);
  const top = Math.floor(camera.y / T);
  box(ctx, '#132439', camera.x, camera.y, ARENA_W, ARENA_H);
  for (let j = top; j <= top + Math.ceil(ARENA_H / T); j++) {
    for (let i = left; i <= left + Math.ceil(ARENA_W / T); i++) {
      const x = i * T, y = j * T;
      const n = ((i + 123) * (j + 91) * 157) % 977;
      const wet = x >= floor.archiveX && x < floor.forkX;
      if (floor.tiles[j]?.[i]) {
        stone(ctx, x, y, n, wet);
        if (!floor.tiles[j - 1]?.[i]) box(ctx, '#060f2466', x, y, T, 13);
        if (!wet) continue;
      } else if (x >= floor.forkX && x < floor.junctionX && y > floor.bell.y - T && y < floor.marker.y + T * 2) {
        stone(ctx, x, y, n, false);
        box(ctx, '#030715bf', x, y + 3, T, T - 3);
        box(ctx, '#0b1021', x, y + T / 2, T, 2);
        continue;
      } else if (floor.tiles[j + 1]?.[i]) {
        if (wet) bookcase(ctx, x, y, n);
        else {
          stone(ctx, x, y, n, false);
          box(ctx, '#13192fa8', x, y + 11, T, T - 11);
          box(ctx, '#8e886e', x + 1, y + 8, T - 2, 2);
        }
        continue;
      }
      for (let k = 0; k < 4; k++) {
        const tx = x + (n * (k + 1)) % 34 + Math.sin(n + k + time) * 5;
        box(ctx, '#68c6d633', tx, y + (n + k * 11) % T, 4 + n % 15, 2);
      }
    }
  }
}

export function drawExpedition(ctx, game, renderer) {
  const { floor, camera, player: p } = game;
  const time = renderer.reducedFx ? 0 : renderer.time;
  ctx.beginPath();
  ctx.rect(0, 0, ARENA_W, ARENA_H);
  ctx.clip();
  ctx.translate(-camera.x, -camera.y);
  terrain(ctx, floor, camera, time);
  if (camera.x + ARENA_W >= floor.forkX) forkDetails(ctx, floor, time);
  const { arch, hearth } = floor;
  mosaic(ctx, hearth.x, hearth.y, '#eab76088');
  mosaic(ctx, floor.archiveX + 8 * T, arch.y, '#80c8c888');
  for (const side of [-1, 1]) {
    const y = arch.y + side * 4 * T;
    for (const i of [2, 3, 5, 6, 10, 11, 13, 14]) {
      const x = floor.archiveX + T * i;
      bookcase(ctx, x, y, i);
      box(ctx, '#17607988', x, y + 32, T, 16);
      box(ctx, '#81e4ef77', x, y + 32, T, 1);
    }
  }
  ctx.save();
  ctx.translate(arch.x, arch.y);
  ctx.strokeStyle = '#af975977';
  ctx.lineWidth = 3;
  for (const x of [-32, -20, -8]) {
    ctx.beginPath();
    ctx.moveTo(x, -10);
    ctx.lineTo(x + 9, 0);
    ctx.lineTo(x, 10);
    ctx.stroke();
  }
  ctx.restore();
  const veil = ctx.createRadialGradient(p.x, p.y, 40, p.x, p.y, 495);
  veil.addColorStop(0, '#ffb24c22');
  veil.addColorStop(0.52, '#09102840');
  veil.addColorStop(1, '#04091bc9');
  box(ctx, veil, camera.x, camera.y, ARENA_W, ARENA_H);
  if (camera.x + ARENA_W >= floor.secret.x - T * 3) mirrorCrypt(ctx, game, time);
  for (const room of floor.chambers) {
    if (room.x >= camera.x - 90 && room.x <= camera.x + ARENA_W + 90) chamberDoor(ctx, room);
  }
  archway(ctx, arch.x, arch.y, time);
  archway(ctx, floor.archiveX, arch.y, time);
  glow(ctx, hearth.x, hearth.y, 175, '#ff922f66');
  renderer.drawBraziers(ctx, game, [hearth]);
  renderer.drawPlayer(ctx, game);
}
