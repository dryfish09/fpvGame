import { S } from '../core/state.js';

export function drawEnemy(ctx, e) {
  if (e.isEnemyDrone) {
    drawEnemyDrone(ctx, e);
    return;
  }

  if (e.fleeing) {
    ctx.beginPath();
    ctx.arc(e.x, e.y, e.r + 6, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 2;
    ctx.setLineDash([3, 4]);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  ctx.beginPath();
  ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
  ctx.fillStyle = e.color;
  ctx.shadowColor = e.color;
  ctx.shadowBlur = 10;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(0,0,0,0.5)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#000';
  if (e.type === 'tank') {
    ctx.fillRect(e.x - e.r * 0.35, e.y - e.r * 0.35, e.r * 0.7, e.r * 0.7);
  } else if (e.type === 'sniper') {
    ctx.beginPath();
    ctx.arc(e.x, e.y, e.r * 0.25, 0, Math.PI * 2);
    ctx.fill();
  } else if (e.type === 'jammer') {
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 2;
    for (let i = 1; i <= 2; i++) {
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.r * 0.3 * i, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else {
    const ang = Math.atan2(S.base.y - e.y, S.base.x - e.x);
    ctx.beginPath();
    ctx.arc(e.x + Math.cos(ang) * e.r * 0.4,
            e.y + Math.sin(ang) * e.r * 0.4,
            e.r * 0.25, 0, Math.PI * 2);
    ctx.fill();
  }

  const hpRatio = Math.max(0, e.hp / e.maxHp);
  if (hpRatio < 1) {
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(e.x - e.r, e.y - e.r - 8, e.r * 2, 3);
    ctx.fillStyle = '#ff5252';
    ctx.fillRect(e.x - e.r, e.y - e.r - 8, e.r * 2 * hpRatio, 3);
  }
}

function drawEnemyDrone(ctx, e) {
  if (e.trail) {
    for (let i = 0; i < e.trail.length; i++) {
      const t = e.trail[i];
      if (t.life <= 0) continue;
      const alpha = t.life / 0.45;
      ctx.beginPath();
      ctx.arc(t.x, t.y, 2.5 * alpha, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,80,80,${alpha * 0.45})`;
      ctx.fill();
    }
  }
  ctx.save();
  ctx.translate(e.x, e.y);
  ctx.rotate(e.angle);

  ctx.beginPath();
  ctx.moveTo(9, 0); ctx.lineTo(3, -4); ctx.lineTo(-5, -4);
  ctx.lineTo(-8, 0); ctx.lineTo(-5, 4); ctx.lineTo(3, 4);
  ctx.closePath();
  ctx.fillStyle = e.color;
  ctx.shadowColor = e.color;
  ctx.shadowBlur = 10;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(0,0,0,0.6)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  ctx.strokeStyle = e.color;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-3, -3); ctx.lineTo(-6, -7);
  ctx.moveTo(-3, 3);  ctx.lineTo(-6, 7);
  ctx.moveTo(3, -3);  ctx.lineTo(6, -6);
  ctx.moveTo(3, 3);   ctx.lineTo(6, 6);
  ctx.stroke();

  const rotors = [[-6, -7], [-6, 7], [6, -6], [6, 6]];
  for (const [rx, ry] of rotors) {
    ctx.beginPath();
    ctx.arc(rx, ry, 2.8, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.fill();
    const a = e.rotorPhase;
    ctx.strokeStyle = 'rgba(255,220,220,0.9)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(rx + Math.cos(a) * 2.6, ry + Math.sin(a) * 2.6);
    ctx.lineTo(rx - Math.cos(a) * 2.6, ry - Math.sin(a) * 2.6);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawDrone(ctx, d) {
  for (let i = 0; i < d.trail.length; i++) {
    const t = d.trail[i];
    if (t.life <= 0) continue;
    const alpha = t.life / 0.5;
    ctx.beginPath();
    ctx.arc(t.x, t.y, 3 * alpha, 0, Math.PI * 2);
    ctx.fillStyle = d.jammed ? `rgba(77,208,225,${alpha * 0.5})`
      : d.isElite ? `rgba(255,213,79,${alpha * 0.55})`
      : `rgba(79,195,247,${alpha * 0.4})`;
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(d.tx, d.ty, 4, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(79,195,247,0.5)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.save();
  ctx.translate(d.x, d.y);
  ctx.rotate(d.angle);
  const mainColor = d.jammed ? '#b39ddb' : d.isElite ? '#ffd54f' : '#4fc3f7';

  ctx.beginPath();
  ctx.moveTo(10, 0); ctx.lineTo(4, -4); ctx.lineTo(-6, -4);
  ctx.lineTo(-9, 0); ctx.lineTo(-6, 4); ctx.lineTo(4, 4);
  ctx.closePath();
  ctx.fillStyle = mainColor;
  ctx.shadowColor = mainColor;
  ctx.shadowBlur = 10;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(0,20,40,0.6)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  ctx.strokeStyle = mainColor;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-3, -3); ctx.lineTo(-7, -8);
  ctx.moveTo(-3, 3);  ctx.lineTo(-7, 8);
  ctx.moveTo(4, -3);  ctx.lineTo(7, -7);
  ctx.moveTo(4, 3);   ctx.lineTo(7, 7);
  ctx.stroke();

  const rotors = [[-7, -8], [-7, 8], [7, -7], [7, 7]];
  for (const [rx, ry] of rotors) {
    ctx.beginPath();
    ctx.arc(rx, ry, 3.2, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.fill();
    const a = d.rotorPhase;
    ctx.strokeStyle = 'rgba(230,245,255,0.9)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(rx + Math.cos(a) * 3, ry + Math.sin(a) * 3);
    ctx.lineTo(rx - Math.cos(a) * 3, ry - Math.sin(a) * 3);
    ctx.stroke();
  }
  if (d.isElite) {
    ctx.beginPath();
    ctx.arc(0, 0, 13, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,213,79,0.6)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  ctx.restore();
}

export function drawObstacle(ctx, ob) {
  if (ob.hp <= 0) {
    ctx.fillStyle = 'rgba(50,55,62,0.5)';
    ctx.fillRect(ob.x, ob.y, ob.w, ob.h);
    return;
  }
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.fillRect(ob.x + 3, ob.y + 3, ob.w, ob.h);
  ctx.fillStyle = '#5a6068';
  ctx.fillRect(ob.x, ob.y, ob.w, ob.h);

  ctx.save();
  ctx.beginPath();
  ctx.rect(ob.x, ob.y, ob.w, ob.h);
  ctx.clip();
  for (let i = -ob.h; i < ob.w + ob.h; i += 14) {
    ctx.fillStyle = '#d4a017';
    ctx.beginPath();
    ctx.moveTo(ob.x + i, ob.y);
    ctx.lineTo(ob.x + i + 7, ob.y);
    ctx.lineTo(ob.x + i + 7 + ob.h, ob.y + ob.h);
    ctx.lineTo(ob.x + i + ob.h, ob.y + ob.h);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(0,0,0,0.6)';
  ctx.lineWidth = 2;
  ctx.strokeRect(ob.x, ob.y, ob.w, ob.h);
}

export function drawTruck(ctx, tr) {
  ctx.save();
  ctx.translate(tr.x, tr.y);
  ctx.rotate(tr.angle);
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath();
  ctx.ellipse(2, 3, 28, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a5a3a';
  ctx.strokeStyle = 'rgba(0,0,0,0.6)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(14, -10); ctx.lineTo(24, -10); ctx.lineTo(24, 10); ctx.lineTo(14, 10);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3a4a2c';
  ctx.fillRect(-24, -12, 36, 24);
  ctx.fillStyle = '#5a6a44';
  ctx.fillRect(-24, -12, 36, 4);
  ctx.strokeRect(-24, -12, 36, 24);
  ctx.fillStyle = '#111';
  [[-16, -13], [-16, 13], [14, -13], [14, 13]].forEach(([wx, wy]) => {
    ctx.beginPath();
    ctx.arc(wx, wy, 4, 0, Math.PI * 2);
    ctx.fill();
  });
  if (tr.soldiersLeft > 0) {
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${tr.soldiersLeft}`, -6, 3);
  }
  ctx.restore();

  const hpRatio = tr.hp / tr.maxHp;
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.fillRect(tr.x - 24, tr.y - 30, 48, 5);
  ctx.fillStyle = hpRatio > 0.5 ? '#4caf50' : hpRatio > 0.25 ? '#ffb300' : '#ff5252';
  ctx.fillRect(tr.x - 24, tr.y - 30, 48 * hpRatio, 5);
}
