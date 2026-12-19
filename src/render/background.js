import { W, H, CENTER } from '../core/config.js';
import { S } from '../core/state.js';

export function drawCityBackground(ctx) {
  ctx.fillStyle = '#14181e';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#1c2229';
  for (let y = 0; y < H; y += 90) ctx.fillRect(0, y, W, 10);
  for (let x = 0; x < W; x += 90) ctx.fillRect(x, 0, 10, H);

  ctx.strokeStyle = 'rgba(200,170,60,0.35)';
  ctx.lineWidth = 2;
  ctx.setLineDash([12, 12]);
  for (let y = 45; y < H; y += 90) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
  ctx.setLineDash([]);

  for (const b of S.buildings) {
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.fillRect(b.x + 4, b.y + 4, b.w, b.h);
    ctx.fillStyle = b.baseColor;
    ctx.fillRect(b.x, b.y, b.w, b.h);
    for (const w of b.windows) {
      ctx.fillStyle = w.lit ? 'rgba(255,220,120,0.85)' : 'rgba(40,50,65,0.9)';
      ctx.fillRect(w.x, w.y, w.w, w.h);
    }
  }
  for (const p of S.cityProps) {
    ctx.fillStyle = 'rgba(60,65,75,0.6)';
    ctx.fillRect(p.x, p.y, p.size, p.size * 0.5);
  }

  const vg = ctx.createRadialGradient(CENTER.x, CENTER.y, 200, CENTER.x, CENTER.y, 620);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(0,0,0,0.55)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, W, H);
}
