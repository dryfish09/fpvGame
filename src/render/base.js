import * as C from '../core/config.js';
import { S } from '../core/state.js';

export function drawBase(ctx) {
  ctx.beginPath();
  ctx.arc(S.base.x, S.base.y, S.base.r, 0, Math.PI * 2);
  const grad = ctx.createRadialGradient(S.base.x, S.base.y, 5, S.base.x, S.base.y, S.base.r);
  grad.addColorStop(0, '#2e7df7');
  grad.addColorStop(1, '#0d2a4d');
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.strokeStyle = '#4fc3f7';
  ctx.lineWidth = 3;
  ctx.shadowColor = '#4fc3f7';
  ctx.shadowBlur = 18;
  ctx.stroke();
  ctx.shadowBlur = 0;

  ctx.beginPath();
  ctx.arc(S.base.x, S.base.y, S.base.r * 0.4, 0, Math.PI * 2);
  ctx.fillStyle = '#e3f2fd';
  ctx.fill();

  const hpRatio = Math.max(0, S.baseHP / S.baseMaxHp);
  const barW = 90, barH = 6;
  const bx = S.base.x - barW / 2, by = S.base.y + S.base.r + 12;
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.fillRect(bx - 1, by - 1, barW + 2, barH + 2);
  ctx.fillStyle = hpRatio > 0.5 ? '#4caf50' : hpRatio > 0.25 ? '#ffb300' : '#ff5252';
  ctx.fillRect(bx, by, barW * hpRatio, barH);
}

export function drawFence(ctx) {
  const drawF = (f, R, rgb, pulseOff) => {
    if (!f || f.hp <= 0) return;
    const hpRatio = f.hp / f.maxHp;
    const recentlyHit = (S.time - f.lastDamageTime) < 0.3;
    const pulse = 0.5 + 0.5 * Math.sin(S.time * 6 + pulseOff);
    const alpha = recentlyHit ? 0.85 : (0.28 + pulse * 0.10);
    ctx.save();
    ctx.beginPath();
    ctx.arc(S.base.x, S.base.y, R, 0, Math.PI * 2);
    ctx.strokeStyle = recentlyHit ? `rgba(255,80,80,${alpha})` : `rgba(${rgb},${alpha})`;
    ctx.lineWidth = 6;
    ctx.shadowColor = recentlyHit ? '#ff5252' : `rgb(${rgb})`;
    ctx.shadowBlur = 10;
    ctx.stroke();
    ctx.shadowBlur = 0;

    const a0 = -Math.PI / 2 - Math.PI * 0.65;
    const a1 = -Math.PI / 2 + Math.PI * 0.65;
    ctx.beginPath();
    ctx.arc(S.base.x, S.base.y, R + 8, a0, a0 + (a1 - a0) * hpRatio);
    ctx.strokeStyle = hpRatio > 0.5 ? '#4caf50' : hpRatio > 0.25 ? '#ffb300' : '#ff5252';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.restore();
  };
  drawF(S.fence2, S.base.r + 34 + C.FENCE2_RADIUS_OFFSET, '100,181,246', 1);
  drawF(S.fence, S.base.r + 34, '127,217,138', 0);
}

export function drawAimMarker(ctx) {
  if (!S.aimMarker) return;
  const t = S.aimMarker.life / S.aimMarker.maxLife;
  const r = C.DRONE_EXPLODE_RADIUS;
  const s = r;
  const x = S.aimMarker.x, y = S.aimMarker.y;
  ctx.save();
  ctx.globalAlpha = t;
  ctx.fillStyle = 'rgba(255,60,60,0.08)';
  ctx.fillRect(x - s, y - s, s * 2, s * 2);
  ctx.strokeStyle = 'rgba(255,70,70,0.95)';
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 6]);
  ctx.lineDashOffset = -S.time * 30;
  ctx.strokeRect(x - s, y - s, s * 2, s * 2);
  ctx.setLineDash([]);
  ctx.restore();
}

export function drawDodgeIndicator(ctx) {
  if (!S.dodgeUnlocked) return;
  const pulse = 0.5 + 0.5 * Math.sin(S.time * 5);
  ctx.save();
  ctx.beginPath();
  ctx.arc(S.base.x, S.base.y, S.base.r + 14, 0, Math.PI * 2);
  ctx.strokeStyle = `rgba(255,213,79,${0.2 + pulse * 0.15})`;
  ctx.lineWidth = 2;
  ctx.setLineDash([4, 6]);
  ctx.lineDashOffset = S.time * 12;
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}
