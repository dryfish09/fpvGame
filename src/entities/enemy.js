import * as C from '../core/config.js';
import { S, updateHUD } from '../core/state.js';
import { beep } from '../core/audio.js';
import { enemyHitsObstacle } from '../world/collision.js';
import { addExplosionSmall } from '../systems/explosion.js';

// ---------- Factory ----------
export function makeEnemy(x, y, type, hpScale) {
  const baseE = {
    x, y, type,
    fleeing: false, fleeTimer: 0, dead: false,
    shootCooldown: 0.5 + Math.random() * 1.2,
  };

  if (type === 'grunt') {
    return {
      ...baseE, r: 14,
      hp: 20 * hpScale, maxHp: 20 * hpScale,
      speed: 30 + Math.random() * 15 + S.wave * 1.5,
      color: '#ff7043',
      canShoot: false, shootRange: 0,
      canFlee: false, isJammer: false,
      scoreValue: 10
    };
  }
  if (type === 'tank') {
    return {
      ...baseE, r: 19,
      hp: 55 * hpScale, maxHp: 55 * hpScale,
      speed: (28 + S.wave * 1.2) * 0.65,
      color: '#b07cff',
      canShoot: true, shootRange: 300,
      canFlee: false, isJammer: false,
      scoreValue: 20
    };
  }
  if (type === 'sniper') {
    return {
      ...baseE, r: 11,
      hp: 14 * hpScale, maxHp: 14 * hpScale,
      speed: (32 + S.wave * 1.8) * 1.35,
      color: '#ffd54f',
      canShoot: true, shootRange: 340,
      canFlee: true, isJammer: false,
      scoreValue: 15
    };
  }
  // jammer
  return {
    ...baseE, r: 15,
    hp: 26 * hpScale, maxHp: 26 * hpScale,
    speed: (30 + S.wave * 1.4) * 0.85,
    color: '#4dd0e1',
    canShoot: false, shootRange: 0,
    canFlee: true, isJammer: true,
    jamRadius: 170, jamStrength: 150,
    scoreValue: 15
  };
}

export function spawnEnemyDrone() {
  const side = Math.floor(Math.random() * 4);
  let x, y;
  const pad = 30;
  if (side === 0) { x = Math.random() * C.W; y = -pad; }
  else if (side === 1) { x = C.W + pad; y = Math.random() * C.H; }
  else if (side === 2) { x = Math.random() * C.W; y = C.H + pad; }
  else { x = -pad; y = Math.random() * C.H; }

  const hpScale = 1 + (S.wave - 1) * 0.10;
  S.enemies.push({
    x, y, type: 'enemyDrone',
    r: C.ED_DRONE_R,
    hp: C.ED_DRONE_HP * hpScale,
    maxHp: C.ED_DRONE_HP * hpScale,
    speed: C.ED_DRONE_SPEED + S.wave * 3,
    color: '#ff3d3d',
    fleeing: false, fleeTimer: 0, dead: false,
    shootCooldown: 999, canShoot: false, shootRange: 0,
    canFlee: false, isJammer: false,
    isEnemyDrone: true, scoreValue: C.ED_DRONE_SCORE,
    angle: Math.atan2(C.CENTER.y - y, C.CENTER.x - x),
    rotorPhase: Math.random() * Math.PI * 2,
    trail: []
  });
  beep(150, 0.1, 'square', 0.03);
}

// ---------- Update một kẻ thù ----------
export function updateEnemies(dt) {
  for (const e of S.enemies) {
    if (e.dead) continue;

    // === Drone địch ===
    if (e.isEnemyDrone) {
      updateEnemyDrone(e, dt);
      continue;
    }

    const dx = S.base.x - e.x, dy = S.base.y - e.y;
    const distToBase = Math.hypot(dx, dy);
    const nx = dx / (distToBase || 1), ny = dy / (distToBase || 1);

    // Tìm drone gần nhất của player
    let nearestDrone = null, nearestDroneDist = Infinity;
    for (const d of S.drones) {
      if (d.dead) continue;
      const dd = Math.hypot(d.x - e.x, d.y - e.y);
      if (dd < nearestDroneDist) { nearestDroneDist = dd; nearestDrone = d; }
    }

    // Bỏ chạy
    if (e.canFlee && nearestDrone) {
      const THREAT = e.type === 'sniper' ? 170 : 120;
      if (nearestDroneDist < THREAT) {
        const toE = { x: e.x - nearestDrone.x, y: e.y - nearestDrone.y };
        if (toE.x * nearestDrone.vx + toE.y * nearestDrone.vy > 0) {
          e.fleeing = true;
          e.fleeTimer = 1.2;
        }
      }
    }
    e.shootCooldown -= dt;

    if (e.fleeing) {
      e.fleeTimer -= dt;
      if (e.fleeTimer <= 0) e.fleeing = false;
      else {
        if (nearestDrone) {
          const fx = e.x - nearestDrone.x, fy = e.y - nearestDrone.y;
          const fl = Math.hypot(fx, fy) || 1;
          const tryX = e.x + (fx / fl) * e.speed * 1.5 * dt;
          const tryY = e.y + (fy / fl) * e.speed * 1.5 * dt;
          if (!enemyHitsObstacle(tryX, tryY, e.r)) { e.x = tryX; e.y = tryY; }
        }
        continue;
      }
    }

    // Hàng rào
    const FENCE_RADIUS = S.base.r + 34;
    const FENCE2_RADIUS = FENCE_RADIUS + C.FENCE2_RADIUS_OFFSET;
    const fenceAlive = S.fence && S.fence.hp > 0;
    const fence2Alive = S.fence2 && S.fence2.hp > 0;

    if (fence2Alive && distToBase <= FENCE2_RADIUS + e.r + 6) {
      S.fence2.hp -= 22 * dt;
      S.fence2.lastDamageTime = S.time;
      if (S.fence2.hp <= 0) {
        S.fence2.hp = 0;
        beep(120, 0.4, 'sawtooth', 0.08);
        for (let i = 0; i < 36; i++) {
          const a = (i / 36) * Math.PI * 2;
          S.particles.push({
            x: S.base.x + Math.cos(a) * FENCE2_RADIUS,
            y: S.base.y + Math.sin(a) * FENCE2_RADIUS,
            vx: Math.cos(a) * 120, vy: Math.sin(a) * 120,
            life: 0.8, maxLife: 0.8,
            color: ['#64b5f6', '#4fc3f7', '#fff'][i % 3],
            size: 2 + Math.random() * 2
          });
        }
        S.fence2 = null;
      }
      continue;
    }

    if (fenceAlive && distToBase <= FENCE_RADIUS + e.r + 6) {
      S.fence.hp -= 22 * dt;
      S.fence.lastDamageTime = S.time;
      if (S.fence.hp <= 0) {
        S.fence.hp = 0;
        beep(110, 0.4, 'sawtooth', 0.08);
        for (let i = 0; i < 36; i++) {
          const a = (i / 36) * Math.PI * 2;
          S.particles.push({
            x: S.base.x + Math.cos(a) * FENCE_RADIUS,
            y: S.base.y + Math.sin(a) * FENCE_RADIUS,
            vx: Math.cos(a) * 120, vy: Math.sin(a) * 120,
            life: 0.8, maxLife: 0.8,
            color: ['#7fd98a', '#4fc3f7', '#fff'][i % 3],
            size: 2 + Math.random() * 2
          });
        }
        S.fence = null;
      }
      continue;
    }

    // Di chuyển về căn cứ / tấn công căn cứ
    if (distToBase > S.base.r + e.r) {
      const tryX = e.x + nx * e.speed * dt;
      const tryY = e.y + ny * e.speed * dt;

      let blockedByFence = false;
      if (fence2Alive) {
        const tryDist = Math.hypot(tryX - S.base.x, tryY - S.base.y);
        if (tryDist < FENCE2_RADIUS + e.r && distToBase >= FENCE2_RADIUS + e.r) blockedByFence = true;
      }
      if (fenceAlive) {
        const tryDist = Math.hypot(tryX - S.base.x, tryY - S.base.y);
        if (tryDist < FENCE_RADIUS + e.r && distToBase >= FENCE_RADIUS + e.r) blockedByFence = true;
      }

      if (!blockedByFence && !enemyHitsObstacle(tryX, tryY, e.r)) {
        e.x = tryX; e.y = tryY;
      } else if (!blockedByFence) {
        if (!enemyHitsObstacle(tryX, e.y, e.r)) e.x = tryX;
        else if (!enemyHitsObstacle(e.x, tryY, e.r)) e.y = tryY;
        else {
          const hitOb = enemyHitsObstacle(tryX, tryY, e.r);
          if (hitOb) {
            hitOb.hp -= 25 * dt;
            if (hitOb.hp <= 0) {
              hitOb.hp = 0;
              for (let i = 0; i < 15; i++) {
                const a = Math.random() * Math.PI * 2;
                S.particles.push({
                  x: hitOb.x + hitOb.w / 2, y: hitOb.y + hitOb.h / 2,
                  vx: Math.cos(a) * 80, vy: Math.sin(a) * 80,
                  life: 0.5, maxLife: 0.5, color: '#8a8a8a', size: 3
                });
              }
              beep(80, 0.25, 'sawtooth', 0.06);
            }
          }
        }
      }
    } else {
      S.baseHP -= C.BASE_CONTACT_DPS * dt;
      updateHUD();
    }

    // Bắn drone của player
    if (e.canShoot && e.shootCooldown <= 0 && S.drones.length > 0) {
      let target = null, bestD = e.shootRange;
      for (const d of S.drones) {
        if (d.dead) continue;
        const dd = Math.hypot(d.x - e.x, d.y - e.y);
        if (dd < bestD) { bestD = dd; target = d; }
      }
      if (target) {
        const ang = Math.atan2(target.y - e.y, target.x - e.x);
        S.bullets.push({
          x: e.x, y: e.y,
          vx: Math.cos(ang) * 320, vy: Math.sin(ang) * 320,
          r: 3.5, life: 2.0,
          color: e.type === 'sniper' ? '#ffd54f' : '#ff5252'
        });
        e.shootCooldown = (e.type === 'sniper' ? 0.8 : 1.4) + Math.random() * 0.6;
        beep(e.type === 'sniper' ? 240 : 180, 0.06, 'sawtooth', 0.025);
      }
    }
  }
}

function updateEnemyDrone(e, dt) {
  const edx = S.base.x - e.x, edy = S.base.y - e.y;
  const edist = Math.hypot(edx, edy);

  if (edist < S.base.r + e.r) {
    // Nổ khi chạm căn cứ
    S.baseHP -= C.ED_DRONE_DAMAGE;
    S.explosions.push({ x: e.x, y: e.y, r: 40, t: 0, life: 0.4, maxLife: 0.4 });
    addExplosionSmall(e.x, e.y, '#ff3d3d');
    addExplosionSmall(e.x, e.y, '#ffb74d');
    for (let i = 0; i < 14; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 60 + Math.random() * 140;
      S.particles.push({
        x: e.x, y: e.y,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        life: 0.4 + Math.random() * 0.3, maxLife: 0.7,
        color: ['#ff3d3d', '#ffb74d', '#fff176'][i % 3],
        size: 2 + Math.random() * 2
      });
    }
    beep(160, 0.25, 'sawtooth', 0.08);
    beep(90, 0.35, 'sine', 0.05);
    updateHUD();
    e.dead = true;
    return;
  }

  const enx = edx / (edist || 1), eny = edy / (edist || 1);
  e.x += enx * e.speed * dt;
  e.y += eny * e.speed * dt;
  e.angle = Math.atan2(eny, enx);
  e.rotorPhase += dt * 40;
  e.trail.push({ x: e.x, y: e.y, life: 0.45 });
  if (e.trail.length > 7) e.trail.shift();
  for (const t of e.trail) t.life -= dt;
}
