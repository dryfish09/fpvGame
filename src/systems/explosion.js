import * as C from '../core/config.js';
import { S, updateHUD } from '../core/state.js';
import { beep } from '../core/audio.js';

export function addExplosionSmall(x, y, color) {
  for (let i = 0; i < 12; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 40 + Math.random() * 140;
    S.particles.push({
      x, y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp,
      life: 0.3 + Math.random() * 0.3,
      maxLife: 0.6,
      color,
      size: 1.5 + Math.random() * 2.5
    });
  }
}

export function explode(x, y, radius) {
  S.explosions.push({ x, y, r: radius, t: 0, life: 0.45, maxLife: 0.45 });
  beep(90, 0.3, 'sawtooth', 0.09);

  // Sát thương kẻ thù
  for (const e of S.enemies) {
    if (e.dead) continue;
    if (Math.hypot(e.x - x, e.y - y) < radius + e.r) {
      e.hp -= C.DRONE_EXPLODE_DAMAGE;
      if (e.hp <= 0) {
        e.dead = true;
        S.score += e.scoreValue || 10;
        addExplosionSmall(e.x, e.y, '#ffb74d');
        updateHUD();
      }
    }
  }
  S.enemies = S.enemies.filter(e => !e.dead);

  // Sát thương xe tải
  for (const tr of S.trucks) {
    if (tr.dead) continue;
    if (Math.hypot(tr.x - x, tr.y - y) < radius + tr.r) {
      tr.hp -= C.DRONE_EXPLODE_DAMAGE * 1.2;
      if (tr.hp <= 0) {
        tr.dead = true;
        S.score += 30 + tr.soldiersLeft * 5;
        S.explosions.push({ x: tr.x, y: tr.y, r: 70, t: 0, life: 0.6, maxLife: 0.6 });
        updateHUD();
      }
    }
  }
  S.trucks = S.trucks.filter(tr => !tr.dead);

  // Sát thương vật chắn
  for (const ob of S.obstacles) {
    if (ob.hp <= 0) continue;
    const nx = Math.max(ob.x, Math.min(x, ob.x + ob.w));
    const ny = Math.max(ob.y, Math.min(y, ob.y + ob.h));
    if (Math.hypot(x - nx, y - ny) < radius) {
      ob.hp -= 25;
      if (ob.hp <= 0) ob.hp = 0;
    }
  }

  // Hạt nổ
  for (let i = 0; i < 28; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 60 + Math.random() * 220;
    S.particles.push({
      x, y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp,
      life: 0.5 + Math.random() * 0.4,
      maxLife: 0.9,
      color: ['#ff5252', '#ffb74d', '#fff176'][i % 3],
      size: 2 + Math.random() * 3
    });
  }
}
