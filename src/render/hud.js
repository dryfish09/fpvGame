import * as C from '../core/config.js';
import { S } from '../core/state.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function drawDronePanel(ctx) {
  const x0 = 16, y0 = C.H - 78;
  const panelW = 200, panelH = 62;
  ctx.fillStyle = 'rgba(8,18,28,0.72)';
  ctx.strokeStyle = 'rgba(79,195,247,0.35)';
  ctx.lineWidth = 1.5;
  roundRect(ctx, x0, y0, panelW, panelH, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#7fa8c0';
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('DRONE', x0 + 12, y0 + 16);

  if (S.slotsUnlocked) {
    ctx.fillStyle = '#ffd54f';
    ctx.font = 'bold 10px sans-serif';
    ctx.fillText('+2', x0 + 58, y0 + 16);
  }
  if (S.dodgeUnlocked) {
    ctx.fillStyle = '#4fc3f7';
    ctx.font = 'bold 10px sans-serif';
    ctx.fillText('LÁCH', x0 + 76, y0 + 16);
  }

  const avail = Math.floor(S.dronesAvailable);
  ctx.fillStyle = '#4fc3f7';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(`${avail}`, x0 + 12, y0 + 40);
  ctx.fillStyle = '#5c7f95';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText(`/ ${S.droneMax}`, x0 + 12 + ctx.measureText(`${avail}`).width + 6, y0 + 40);

  const dotsX = x0 + 92, dotsY = y0 + 24;
  for (let i = 0; i < S.droneMax; i++) {
    const col = i % 4, row = Math.floor(i / 4);
    const cx = dotsX + col * 16, cy = dotsY + row * 14;
    ctx.beginPath();
    ctx.arc(cx, cy, 5, 0, Math.PI * 2);
    if (i < avail) {
      ctx.fillStyle = '#4fc3f7';
      ctx.shadowColor = '#4fc3f7';
      ctx.shadowBlur = 8;
      ctx.fill();
      ctx.shadowBlur = 0;
    } else {
      ctx.fillStyle = 'rgba(79,195,247,0.15)';
      ctx.fill();
    }
  }

  const barX = x0 + 12, barY = y0 + 48;
  const barW = panelW - 24, barH = 6;
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  roundRect(ctx, barX, barY, barW, barH, 3);
  ctx.fill();

  const ratio = S.dronesAvailable >= S.droneMax
    ? 1
    : Math.min(1, S.droneRegen / C.DRONE_REGEN_TIME);
  if (ratio > 0) {
    ctx.fillStyle = S.dronesAvailable >= S.droneMax ? '#4caf50' : '#4fc3f7';
    roundRect(ctx, barX, barY, barW * ratio, barH, 3);
    ctx.fill();
  }
}
