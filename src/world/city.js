import { W, H, CENTER } from '../core/config.js';
import { S } from '../core/state.js';

function generateWindows(px, py, bw, bh) {
  const windows = [];
  const cols = Math.max(2, Math.floor(bw / 12));
  const rows = Math.max(2, Math.floor(bh / 14));
  const wW = 5, wH = 6;
  const gapX = (bw - cols * wW) / (cols + 1);
  const gapY = (bh - rows * wH) / (rows + 1);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      windows.push({
        x: px + gapX + c * (wW + gapX),
        y: py + gapY + r * (wH + gapY),
        w: wW, h: wH,
        lit: Math.random() < 0.25
      });
    }
  }
  return windows;
}

export function generateCity() {
  S.buildings = [];
  const cellSize = 90;
  for (let bx = 0; bx < W; bx += cellSize) {
    for (let by = 0; by < H; by += cellSize) {
      const cx = bx + cellSize / 2;
      const cy = by + cellSize / 2;
      const distToCenter = Math.hypot(cx - CENTER.x, cy - CENTER.y);
      if (distToCenter < 150) continue;
      if (Math.random() < 0.35) continue;

      const bw = 50 + Math.random() * 30;
      const bh = 50 + Math.random() * 30;
      const px = bx + (cellSize - bw) / 2 + (Math.random() - 0.5) * 10;
      const py = by + (cellSize - bh) / 2 + (Math.random() - 0.5) * 10;
      if (px < 0 || py < 0 || px + bw > W || py + bh > H) continue;

      const shade = 18 + Math.floor(Math.random() * 22);
      S.buildings.push({
        x: px, y: py, w: bw, h: bh,
        baseColor: `rgb(${shade},${shade + 4},${shade + 10})`,
        windows: generateWindows(px, py, bw, bh)
      });
    }
  }

  // Vật chắn
  S.obstacles = [];
  const obstCount = 4 + Math.floor(Math.random() * 3);
  let tries = 0;
  while (S.obstacles.length < obstCount && tries < 200) {
    tries++;
    const w = 55 + Math.random() * 35;
    const h = 22 + Math.random() * 18;
    const ox = 60 + Math.random() * (W - 120 - w);
    const oy = 60 + Math.random() * (H - 120 - h);
    const cx = ox + w / 2, cy = oy + h / 2;
    const distCenter = Math.hypot(cx - CENTER.x, cy - CENTER.y);
    if (distCenter < 130 + Math.max(w, h) / 2) continue;

    let overlaps = false;
    for (const ob of S.obstacles) {
      if (ox < ob.x + ob.w + 20 && ox + w + 20 > ob.x &&
          oy < ob.y + ob.h + 20 && oy + h + 20 > ob.y) {
        overlaps = true; break;
      }
    }
    if (overlaps) continue;
    for (const b of S.buildings) {
      if (ox < b.x + b.w && ox + w > b.x && oy < b.y + b.h && oy + h > b.y) {
        overlaps = true; break;
      }
    }
    if (overlaps) continue;

    S.obstacles.push({ x: ox, y: oy, w, h, hp: 100, maxHp: 100 });
  }

  // Props trang trí
  S.cityProps = [];
  for (let i = 0; i < 18; i++) {
    S.cityProps.push({
      x: 30 + Math.random() * (W - 60),
      y: 30 + Math.random() * (H - 60),
      type: Math.random() < 0.5 ? 'debris' : 'rubble',
      size: 8 + Math.random() * 14,
      angle: Math.random() * Math.PI * 2
    });
  }
}
