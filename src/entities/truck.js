import * as C from '../core/config.js';
import { S } from '../core/state.js';
import { beep } from '../core/audio.js';
import { makeEnemy } from './enemy.js';

export function spawnTruck() {
  const side = Math.floor(Math.random() * 4);
  let x, y, angle;
  const pad = 40;
  if (side === 0) { x = -pad; y = 80 + Math.random() * (C.H - 160); angle = 0; }
  else if (side === 1) { x = C.W + pad; y = 80 + Math.random() * (C.H - 160); angle = Math.PI; }
  else if (side === 2) { x = 80 + Math.random() * (C.W - 160); y = -pad; angle = Math.PI / 2; }
  else { x = 80 + Math.random() * (C.W - 160); y = C.H + pad; angle = -Math.PI / 2; }

  const dirX = Math.cos(angle), dirY = Math.sin(angle);
  const stopX = C.CENTER.x - dirX * 280;
  const stopY = C.CENTER.y - dirY * 280;

  S.trucks.push({
    x, y, stopX, stopY,
    angle: Math.atan2(stopY - y, stopX - x),
    hp: C.TRUCK_HP, maxHp: C.TRUCK_HP, r: C.TRUCK_R,
    dead: false, arrived: false,
    soldiersLeft: C.TRUCK_SOLDIERS,
    deployTimer: 0, deployInterval: C.TRUCK_SPAWN_EVERY,
    speed: 45
  });
  beep(100, 0.4, 'sawtooth', 0.05);
}

export function updateTrucks(dt) {
  for (const tr of S.trucks) {
    if (tr.dead) continue;

    if (!tr.arrived) {
      const dx = tr.stopX - tr.x, dy = tr.stopY - tr.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 4) tr.arrived = true;
      else {
        tr.x += (dx / dist) * tr.speed * dt;
        tr.y += (dy / dist) * tr.speed * dt;
        tr.angle = Math.atan2(dy, dx);
      }
    } else if (tr.soldiersLeft > 0) {
      tr.deployTimer -= dt;
      if (tr.deployTimer <= 0) {
        tr.deployTimer = tr.deployInterval;
        const ang = Math.random() * Math.PI * 2;
        const sx = tr.x + Math.cos(ang) * (tr.r + 10);
        const sy = tr.y + Math.sin(ang) * (tr.r + 10);
        const hpScale = 1 + (S.wave - 1) * 0.15;
        const sol = makeEnemy(sx, sy, 'grunt', hpScale);
        sol.speed *= 1.15;
        sol.fromTruck = true;
        S.enemies.push(sol);
        tr.soldiersLeft -= 1;
        beep(300, 0.08, 'square', 0.02);
      }
    } else {
      // Hết lính — rời đi
      const ang = Math.atan2(tr.y - C.CENTER.y, tr.x - C.CENTER.x);
      tr.x += Math.cos(ang) * tr.speed * dt;
      tr.y += Math.sin(ang) * tr.speed * dt;
      tr.angle = ang;
      if (tr.x < -80 || tr.x > C.W + 80 || tr.y < -80 || tr.y > C.H + 80) {
        tr.dead = true;
      }
    }
  }
  S.trucks = S.trucks.filter(tr => !tr.dead);
}
