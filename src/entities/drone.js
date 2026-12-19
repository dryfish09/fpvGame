import * as C from '../core/config.js';
import { S, updateHUD } from '../core/state.js';
import { beep } from '../core/audio.js';
import { droneHitsObstacle } from '../world/collision.js';
import { explode, addExplosionSmall } from '../systems/explosion.js';

export function launchDrone(tx, ty) {
  if (S.state !== 'playing' || S.paused) return;
  const d = Math.hypot(tx - S.base.x, ty - S.base.y);
  if (d < S.base.r + 10) return;

  S.aimMarker = { x: tx, y: ty, life: 0.8, maxLife: 0.8 };

  if (S.dronesAvailable < 1) {
    beep(140, 0.1, 'square', 0.03);
    return;
  }

  S.dronesAvailable -= 1;
  const angle = Math.atan2(ty - S.base.y, tx - S.base.x);
  const startX = S.base.x + Math.cos(angle) * (S.base.r + 6);
  const startY = S.base.y + Math.sin(angle) * (S.base.r + 6);

  const isElite = Math.random() < C.ELITE_CHANCE;
  const droneSpeed = isElite ? 260 * C.ELITE_SPEED_MULT : 260;
  const droneExplodeRadius = isElite
    ? C.DRONE_EXPLODE_RADIUS * C.ELITE_RADIUS_MULT
    : C.DRONE_EXPLODE_RADIUS;

  S.drones.push({
    x: startX, y: startY,
    tx, ty,
    vx: Math.cos(angle) * droneSpeed,
    vy: Math.sin(angle) * droneSpeed,
    speed: droneSpeed,
    r: isElite ? 8.5 : 7,
    dead: false,
    trail: [],
    jammed: false,
    angle,
    rotorPhase: Math.random() * Math.PI * 2,
    isElite,
    explodeRadius: droneExplodeRadius
  });
  beep(isElite ? 300 : 220, 0.12, 'square', 0.04);
  updateHUD();
}

export function updateDrones(dt) {
  for (const d of S.drones) {
    if (d.dead) continue;

    // Nhiễu từ jammer
    let jamX = 0, jamY = 0, anyJam = false;
    for (const e of S.enemies) {
      if (e.dead || !e.isJammer) continue;
      const dist = Math.hypot(d.x - e.x, d.y - e.y);
      if (dist < e.jamRadius) {
        const strength = (1 - dist / e.jamRadius) * e.jamStrength;
        const jx = d.x - e.x, jy = d.y - e.y;
        const len = Math.hypot(jx, jy) || 1;
        jamX += (jx / len) * strength;
        jamY += (jy / len) * strength;
        anyJam = true;
      }
    }
    d.jammed = anyJam;

    const dx = d.tx - d.x, dy = d.ty - d.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 6) {
      explode(d.x, d.y, d.explodeRadius || C.DRONE_EXPLODE_RADIUS);
      d.dead = true;
      continue;
    }
    const nx = dx / dist, ny = dy / dist;

    // Lách vật cản
    let steerX = nx, steerY = ny;
    if (S.dodgeUnlocked) {
      const probeX = d.x + nx * C.DODGE_PROBE_DIST;
      const probeY = d.y + ny * C.DODGE_PROBE_DIST;
      if (droneHitsObstacle(probeX, probeY, d.r + 2)) {
        const baseAng = Math.atan2(ny, nx);
        const leftAng = baseAng - C.DODGE_STEP_ANGLE;
        const rightAng = baseAng + C.DODGE_STEP_ANGLE;
        const leftClear = !droneHitsObstacle(
          d.x + Math.cos(leftAng) * C.DODGE_PROBE_DIST,
          d.y + Math.sin(leftAng) * C.DODGE_PROBE_DIST, d.r + 2);
        const rightClear = !droneHitsObstacle(
          d.x + Math.cos(rightAng) * C.DODGE_PROBE_DIST,
          d.y + Math.sin(rightAng) * C.DODGE_PROBE_DIST, d.r + 2);
        if (leftClear) { steerX = Math.cos(leftAng); steerY = Math.sin(leftAng); }
        else if (rightClear) { steerX = Math.cos(rightAng); steerY = Math.sin(rightAng); }
      }
    }

    if (anyJam) {
      d.vx += (steerX * d.speed * 0.6 + jamX) * dt;
      d.vy += (steerY * d.speed * 0.6 + jamY) * dt;
      d.vx *= 0.98;
      d.vy *= 0.98;
      const sp = Math.hypot(d.vx, d.vy);
      const maxSp = d.speed * 1.4;
      if (sp > maxSp) {
        d.vx = d.vx / sp * maxSp;
        d.vy = d.vy / sp * maxSp;
      }
    } else {
      d.vx = steerX * d.speed;
      d.vy = steerY * d.speed;
    }

    const tryX = d.x + d.vx * dt;
    const tryY = d.y + d.vy * dt;
    const hitOb = droneHitsObstacle(tryX, tryY, d.r);
    if (hitOb) {
      explode(d.x, d.y, (d.explodeRadius || C.DRONE_EXPLODE_RADIUS) * 0.5);
      hitOb.hp -= 30;
      if (hitOb.hp <= 0) hitOb.hp = 0;
      d.dead = true;
      beep(160, 0.15, 'square', 0.04);
      continue;
    }

    d.x = tryX;
    d.y = tryY;
    if (Math.hypot(d.vx, d.vy) > 1) d.angle = Math.atan2(d.vy, d.vx);
    d.rotorPhase += dt * 40;
    d.trail.push({ x: d.x, y: d.y, life: 0.5 });
    if (d.trail.length > 8) d.trail.shift();
    for (const t of d.trail) t.life -= dt;
  }
  S.drones = S.drones.filter(d => !d.dead);
}

export function updateBullets(dt) {
  for (const b of S.bullets) {
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.life -= dt;
    for (const d of S.drones) {
      if (d.dead) continue;
      if (Math.hypot(b.x - d.x, b.y - d.y) < d.r + b.r) {
        d.dead = true;
        b.life = 0;
        addExplosionSmall(d.x, d.y, '#4fc3f7');
        beep(120, 0.15, 'sawtooth', 0.04);
        break;
      }
    }
  }
  S.bullets = S.bullets.filter(b => b.life > 0);
  S.drones = S.drones.filter(d => !d.dead);
}
