(function () {
'use strict';

// ============================================================
// CẤU HÌNH
// ============================================================
const W = 900;
const H = 640;
const CENTER = { x: W / 2, y: H / 2 };
const BASE_RADIUS = 42;
const BASE_CONTACT_DPS = 18;
const BASE_HP_BONUS = 20;
const DRONE_EXPLODE_DAMAGE = 60;
const DRONE_EXPLODE_RADIUS = 85;
const DRONE_REGEN_TIME = 2.2;
const WAVE_DURATION = 12;

const FENCE_UNLOCK_TIME = 10;
const DRONE_SLOT_UNLOCK_TIME = 20;
const FENCE2_UNLOCK_TIME = 40;
const BASE_HP_UNLOCK_TIME = 50;
const DODGE_UNLOCK_TIME = 60;
const DODGE_BULLET_UNLOCK_TIME = 30;

const FENCE_HP_MULT = 2;
const FENCE_MAX_HP = 200;
const FENCE2_RADIUS_OFFSET = 34;
const FENCE2_HP_MULT = 1.5;
const FENCE_REGEN_INTERVAL = 3;
const FENCE_REGEN_AMOUNT = 10;
const FENCE_REGEN_IDLE_TIME = 1.5;

const TRUCK_HP = 120;
const TRUCK_R = 22;
const TRUCK_SOLDIERS = 9;
const TRUCK_SPAWN_EVERY = 1.5;

const ED_DRONE_HP = 8;
const ED_DRONE_SPEED = 90;
const ED_DRONE_R = 8;
const ED_DRONE_DAMAGE = 10;
const ED_DRONE_SCORE = 12;
const ED_DRONE_SPAWN_CHANCE = 0.06;
const ED_DRONE_WAVE_MIN = 3;

const ED_DRONE_SUICIDE_RANGE = 130;
const ED_DRONE_SUICIDE_MULT = 2;
const ED_DRONE_SUICIDE_BLAST = 70;

const ELITE_CHANCE = 0.5;
const ELITE_SPEED_MULT = 1.6;
const ELITE_RADIUS_MULT = 1.35;
const ELITE_HITS_TO_KILL = 2;

const DODGE_PROBE_DIST = 60;
const DODGE_STEP_ANGLE = Math.PI / 3;

const BULLET_DODGE_LOOKAHEAD = 0.45;
const BULLET_DODGE_MARGIN = 18;
const SNIPER_STANDOFF_DIST = 280;
const SNIPER_FIRE_RANGE = 340;
const GRUNT_DETECT = 220;
const TANK_DETECT = 300;
const SNIPER_DETECT = 340;
const JAMMER_DETECT = 260;

const C = {
  W, H, CENTER, BASE_RADIUS,
  BASE_CONTACT_DPS, BASE_HP_BONUS,
  DRONE_EXPLODE_DAMAGE, DRONE_EXPLODE_RADIUS,
  DRONE_REGEN_TIME, WAVE_DURATION,
  FENCE_UNLOCK_TIME, DRONE_SLOT_UNLOCK_TIME,
  FENCE2_UNLOCK_TIME, BASE_HP_UNLOCK_TIME,
  DODGE_UNLOCK_TIME, DODGE_BULLET_UNLOCK_TIME,
  FENCE_HP_MULT, FENCE_MAX_HP, FENCE2_RADIUS_OFFSET,
  FENCE2_HP_MULT, FENCE_REGEN_INTERVAL,
  FENCE_REGEN_AMOUNT, FENCE_REGEN_IDLE_TIME,
  TRUCK_HP, TRUCK_R, TRUCK_SOLDIERS, TRUCK_SPAWN_EVERY,
  ED_DRONE_HP, ED_DRONE_SPEED, ED_DRONE_R,
  ED_DRONE_DAMAGE, ED_DRONE_SCORE,
  ED_DRONE_SPAWN_CHANCE, ED_DRONE_WAVE_MIN,
  ED_DRONE_SUICIDE_RANGE, ED_DRONE_SUICIDE_MULT, ED_DRONE_SUICIDE_BLAST,
  ELITE_CHANCE, ELITE_SPEED_MULT, ELITE_RADIUS_MULT,
  ELITE_HITS_TO_KILL,
  DODGE_PROBE_DIST, DODGE_STEP_ANGLE,
  BULLET_DODGE_LOOKAHEAD, BULLET_DODGE_MARGIN,
  SNIPER_STANDOFF_DIST, SNIPER_FIRE_RANGE,
  GRUNT_DETECT, TANK_DETECT, SNIPER_DETECT, JAMMER_DETECT,
};

// ============================================================
// STATE
// ============================================================
const S = {
  state: 'menu',
  paused: false,
  time: 0,
  lastTime: 0,
  base: null,
  enemies: [],
  drones: [],
  bullets: [],
  particles: [],
  explosions: [],
  trucks: [],
  obstacles: [],
  buildings: [],
  cityProps: [],
  aimMarker: null,
  score: 0,
  baseHP: 100,
  baseMaxHp: 100,
  baseHpBonusApplied: false,
  wave: 1,
  waveTimer: 0,
  spawnTimer: 1,
  dronesAvailable: 3,
  droneRegen: 0,
  droneMax: 6,
  survivedTime: 0,
  fence: null,
  fence2: null,
  fenceUnlocked: false,
  fence2Unlocked: false,
  slotsUnlocked: false,
  dodgeUnlocked: false,
  dodgeUnlockFlash: 0,
  bulletDodgeUnlocked: false,
  bulletDodgeFlash: 0,
};

function initState() {
  S.state = 'menu';
  S.paused = false;
  S.time = 0;
  S.lastTime = 0;
  S.base = { x: C.CENTER.x, y: C.CENTER.y, r: C.BASE_RADIUS };
  S.enemies = [];
  S.drones = [];
  S.bullets = [];
  S.particles = [];
  S.explosions = [];
  S.trucks = [];
  S.aimMarker = null;
  S.score = 0;
  S.baseHP = 100;
  S.baseMaxHp = 100;
  S.baseHpBonusApplied = false;
  S.wave = 1;
  S.waveTimer = 0;
  S.spawnTimer = 1;
  S.dronesAvailable = 3;
  S.droneRegen = 0;
  S.droneMax = 6;
  S.survivedTime = 0;
  S.fence = null;
  S.fence2 = null;
  S.fenceUnlocked = false;
  S.fence2Unlocked = false;
  S.slotsUnlocked = false;
  S.dodgeUnlocked = false;
  S.dodgeUnlockFlash = 0;
  S.bulletDodgeUnlocked = false;
  S.bulletDodgeFlash = 0;
}

function updateHUD() {
  const hpEl = document.getElementById('hp');
  if (!hpEl) return;
  hpEl.textContent = Math.max(0, Math.ceil(S.baseHP)) + (S.baseMaxHp > 100 ? '/' + S.baseMaxHp : '');
  document.getElementById('score').textContent = S.score;
  document.getElementById('wave').textContent = S.wave;
}

// ============================================================
// AUDIO
// ============================================================
let audioCtx = null;
function initAudio() {
  if (audioCtx) {
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(function(){});
    return;
  }
  try {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(function(){});
  } catch (e) { audioCtx = null; }
}
function beep(freq, dur, type, vol) {
  if (type === undefined) type = 'sine';
  if (vol === undefined) vol = 0.05;
  if (!audioCtx || audioCtx.state !== 'running') return;
  const o = audioCtx.createOscillator();
  const g = audioCtx.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.value = vol;
  o.connect(g);
  g.connect(audioCtx.destination);
  o.start();
  g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
  o.stop(audioCtx.currentTime + dur);
}

// ============================================================
// CITY
// ============================================================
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

function generateCity() {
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
        baseColor: 'rgb(' + shade + ',' + (shade + 4) + ',' + (shade + 10) + ')',
        windows: generateWindows(px, py, bw, bh)
      });
    }
  }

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
    for (let i = 0; i < S.obstacles.length; i++) {
      const ob = S.obstacles[i];
      if (ox < ob.x + ob.w + 20 && ox + w + 20 > ob.x &&
          oy < ob.y + ob.h + 20 && oy + h + 20 > ob.y) {
        overlaps = true; break;
      }
    }
    if (overlaps) continue;
    for (let i = 0; i < S.buildings.length; i++) {
      const b = S.buildings[i];
      if (ox < b.x + b.w && ox + w > b.x && oy < b.y + b.h && oy + h > b.y) {
        overlaps = true; break;
      }
    }
    if (overlaps) continue;
    S.obstacles.push({ x: ox, y: oy, w: w, h: h, hp: 100, maxHp: 100 });
  }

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

// ============================================================
// COLLISION
// ============================================================
function circleRectCollide(cx, cy, cr, r) {
  const nx = Math.max(r.x, Math.min(cx, r.x + r.w));
  const ny = Math.max(r.y, Math.min(cy, r.y + r.h));
  const dx = cx - nx, dy = cy - ny;
  return dx * dx + dy * dy < cr * cr;
}
function droneHitsObstacle(x, y, r) {
  for (let i = 0; i < S.obstacles.length; i++) {
    const ob = S.obstacles[i];
    if (ob.hp <= 0) continue;
    if (circleRectCollide(x, y, r, ob)) return ob;
  }
  return null;
}
function enemyHitsObstacle(x, y, r) {
  for (let i = 0; i < S.obstacles.length; i++) {
    const ob = S.obstacles[i];
    if (ob.hp <= 0) continue;
    if (circleRectCollide(x, y, r, ob)) return ob;
  }
  return null;
}

// ============================================================
// EXPLOSION
// ============================================================
function addExplosionSmall(x, y, color) {
  for (let i = 0; i < 12; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 40 + Math.random() * 140;
    S.particles.push({
      x: x, y: y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp,
      life: 0.3 + Math.random() * 0.3,
      maxLife: 0.6,
      color: color,
      size: 1.5 + Math.random() * 2.5
    });
  }
}

function explode(x, y, radius, damageMult) {
  if (damageMult === undefined) damageMult = 1;
  S.explosions.push({ x: x, y: y, r: radius, t: 0, life: 0.45, maxLife: 0.45 });
  beep(90, 0.3, 'sawtooth', 0.09);

  const dmg = C.DRONE_EXPLODE_DAMAGE * damageMult;
  let changed = false;
  for (let i = 0; i < S.enemies.length; i++) {
    const e = S.enemies[i];
    if (e.dead) continue;
    if (Math.hypot(e.x - x, e.y - y) < radius + e.r) {
      e.hp -= dmg;
      if (e.hp <= 0) {
        e.dead = true;
        S.score += e.scoreValue || 10;
        changed = true;
        addExplosionSmall(e.x, e.y, '#ffb74d');
      }
    }
  }
  if (changed) updateHUD();
  S.enemies = S.enemies.filter(function(e) { return !e.dead; });

  for (let i = 0; i < S.trucks.length; i++) {
    const tr = S.trucks[i];
    if (tr.dead) continue;
    if (Math.hypot(tr.x - x, tr.y - y) < radius + tr.r) {
      tr.hp -= dmg * 1.2;
      if (tr.hp <= 0) {
        tr.dead = true;
        S.score += 30 + tr.soldiersLeft * 5;
        S.explosions.push({ x: tr.x, y: tr.y, r: 70, t: 0, life: 0.6, maxLife: 0.6 });
        updateHUD();
      }
    }
  }
  S.trucks = S.trucks.filter(function(tr) { return !tr.dead; });

  for (let i = 0; i < S.obstacles.length; i++) {
    const ob = S.obstacles[i];
    if (ob.hp <= 0) continue;
    const nx = Math.max(ob.x, Math.min(x, ob.x + ob.w));
    const ny = Math.max(ob.y, Math.min(y, ob.y + ob.h));
    if (Math.hypot(x - nx, y - ny) < radius) {
      ob.hp -= 25 * damageMult;
      if (ob.hp <= 0) ob.hp = 0;
    }
  }

  const colors = damageMult > 1
    ? ['#ff5252', '#ff1744', '#fff176']
    : ['#ff5252', '#ffb74d', '#fff176'];
  for (let i = 0; i < 28; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 60 + Math.random() * 220;
    S.particles.push({
      x: x, y: y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp,
      life: 0.5 + Math.random() * 0.4,
      maxLife: 0.9,
      color: colors[i % 3],
      size: (damageMult > 1 ? 3 : 2) + Math.random() * 3
    });
  }
}

// ============================================================
// ENEMY
// ============================================================
function makeEnemy(x, y, type, hpScale) {
  const baseE = {
    x: x, y: y, type: type,
    fleeing: false, fleeTimer: 0, dead: false,
    shootCooldown: 0.5 + Math.random() * 1.2
  };
  if (type === 'grunt') {
    return Object.assign({}, baseE, {
      r: 14, hp: 20 * hpScale, maxHp: 20 * hpScale,
      speed: 30 + Math.random() * 15 + S.wave * 1.5, color: '#ff7043',
      canShoot: true, shootRange: C.GRUNT_DETECT,
      canFlee: false, isJammer: false, scoreValue: 10
    });
  }
  if (type === 'tank') {
    return Object.assign({}, baseE, {
      r: 19, hp: 55 * hpScale, maxHp: 55 * hpScale,
      speed: (28 + S.wave * 1.2) * 0.65, color: '#b07cff',
      canShoot: true, shootRange: C.TANK_DETECT,
      canFlee: false, isJammer: false, scoreValue: 20
    });
  }
  if (type === 'sniper') {
    return Object.assign({}, baseE, {
      r: 11, hp: 14 * hpScale, maxHp: 14 * hpScale,
      speed: (32 + S.wave * 1.8) * 1.35, color: '#ffd54f',
      canShoot: true, shootRange: C.SNIPER_FIRE_RANGE,
      canFlee: false, isJammer: false, scoreValue: 15,
      standoff: true,
      standoffDist: C.SNIPER_STANDOFF_DIST
    });
  }
  return Object.assign({}, baseE, {
    r: 15, hp: 26 * hpScale, maxHp: 26 * hpScale,
    speed: (30 + S.wave * 1.4) * 0.85, color: '#4dd0e1',
    canShoot: true, shootRange: C.JAMMER_DETECT,
    canFlee: false, isJammer: true,
    jamRadius: 170, jamStrength: 150, scoreValue: 15
  });
}

function spawnEnemyDrone() {
  const side = Math.floor(Math.random() * 4);
  let x, y; const pad = 30;
  if (side === 0) { x = Math.random() * C.W; y = -pad; }
  else if (side === 1) { x = C.W + pad; y = Math.random() * C.H; }
  else if (side === 2) { x = Math.random() * C.W; y = C.H + pad; }
  else { x = -pad; y = Math.random() * C.H; }
  const hpScale = 1 + (S.wave - 1) * 0.10;
  S.enemies.push({
    x: x, y: y, type: 'enemyDrone',
    r: C.ED_DRONE_R,
    hp: C.ED_DRONE_HP * hpScale, maxHp: C.ED_DRONE_HP * hpScale,
    speed: C.ED_DRONE_SPEED + S.wave * 3, color: '#ff3d3d',
    fleeing: false, fleeTimer: 0, dead: false,
    shootCooldown: 999, canShoot: false, shootRange: 0,
    canFlee: false, isJammer: false,
    isEnemyDrone: true, scoreValue: C.ED_DRONE_SCORE,
    angle: Math.atan2(C.CENTER.y - y, C.CENTER.x - x),
    rotorPhase: Math.random() * Math.PI * 2,
    trail: [],
    suicideTarget: null,
    isSuicidal: false
  });
  beep(150, 0.1, 'square', 0.03);
}

function enemyShootDrone(e) {
  if (!e.canShoot || e.shootCooldown > 0) return;
  if (S.drones.length === 0) return;
  let target = null, bestD = e.shootRange;
  for (let i = 0; i < S.drones.length; i++) {
    const d = S.drones[i];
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

function updateEnemyDrone(e, dt) {
  let nearestDrone = null, nearestDist = Infinity;
  for (let i = 0; i < S.drones.length; i++) {
    const d = S.drones[i];
    if (d.dead) continue;
    const dd = Math.hypot(d.x - e.x, d.y - e.y);
    if (dd < nearestDist) { nearestDist = dd; nearestDrone = d; }
  }

  if (nearestDrone && nearestDist < C.ED_DRONE_SUICIDE_RANGE) {
    e.isSuicidal = true;
    e.suicideTarget = nearestDrone;
  } else if (e.isSuicidal && (!nearestDrone || nearestDist > C.ED_DRONE_SUICIDE_RANGE * 1.3)) {
    e.isSuicidal = false;
    e.suicideTarget = null;
  }

  if (e.isSuicidal && e.suicideTarget && !e.suicideTarget.dead) {
    const t = e.suicideTarget;
    const dx = t.x - e.x, dy = t.y - e.y;
    const dist = Math.hypot(dx, dy);
    if (dist < e.r + t.r + 4) {
      const boomX = (e.x + t.x) / 2;
      const boomY = (e.y + t.y) / 2;
      S.explosions.push({
        x: boomX, y: boomY,
        r: C.ED_DRONE_SUICIDE_BLAST,
        t: 0, life: 0.5, maxLife: 0.5
      });
      addExplosionSmall(boomX, boomY, '#ff1744');
      addExplosionSmall(boomX, boomY, '#ffb74d');
      addExplosionSmall(boomX, boomY, '#fff176');
      beep(70, 0.4, 'sawtooth', 0.12);
      beep(110, 0.3, 'sawtooth', 0.08);
      explode(boomX, boomY, C.ED_DRONE_SUICIDE_BLAST, C.ED_DRONE_SUICIDE_MULT);
      t.dead = true;
      e.dead = true;
      updateHUD();
      return;
    }
    const nx = dx / (dist || 1), ny = dy / (dist || 1);
    e.x += nx * e.speed * 1.4 * dt;
    e.y += ny * e.speed * 1.4 * dt;
    e.angle = Math.atan2(ny, nx);
    e.rotorPhase += dt * 60;
    e.trail.push({ x: e.x, y: e.y, life: 0.45 });
    if (e.trail.length > 7) e.trail.shift();
    for (let k = 0; k < e.trail.length; k++) e.trail[k].life -= dt;
    return;
  }

  const edx = S.base.x - e.x, edy = S.base.y - e.y;
  const edist = Math.hypot(edx, edy);
  if (edist < S.base.r + e.r) {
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
  for (let k = 0; k < e.trail.length; k++) e.trail[k].life -= dt;
}

function updateEnemies(dt) {
  for (let i = 0; i < S.enemies.length; i++) {
    const e = S.enemies[i];
    if (e.dead) continue;
    if (e.isEnemyDrone) { updateEnemyDrone(e, dt); continue; }

    const dx = S.base.x - e.x, dy = S.base.y - e.y;
    const distToBase = Math.hypot(dx, dy);
    const nx = dx / (distToBase || 1), ny = dy / (distToBase || 1);

    let nearestDrone = null, nearestDroneDist = Infinity;
    for (let j = 0; j < S.drones.length; j++) {
      const d = S.drones[j];
      if (d.dead) continue;
      const dd = Math.hypot(d.x - e.x, d.y - e.y);
      if (dd < nearestDroneDist) { nearestDroneDist = dd; nearestDrone = d; }
    }

    if (e.canFlee && nearestDrone) {
      const THREAT = e.type === 'sniper' ? 170 : 120;
      if (nearestDroneDist < THREAT) {
        const toE = { x: e.x - nearestDrone.x, y: e.y - nearestDrone.y };
        if (toE.x * nearestDrone.vx + toE.y * nearestDrone.vy > 0) {
          e.fleeing = true; e.fleeTimer = 1.2;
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
        for (let k = 0; k < 36; k++) {
          const a = (k / 36) * Math.PI * 2;
          S.particles.push({
            x: S.base.x + Math.cos(a) * FENCE2_RADIUS,
            y: S.base.y + Math.sin(a) * FENCE2_RADIUS,
            vx: Math.cos(a) * 120, vy: Math.sin(a) * 120,
            life: 0.8, maxLife: 0.8,
            color: ['#64b5f6', '#4fc3f7', '#fff'][k % 3],
            size: 2 + Math.random() * 2
          });
        }
        S.fence2 = null;
      }
      enemyShootDrone(e);
      continue;
    }

    if (fenceAlive && distToBase <= FENCE_RADIUS + e.r + 6) {
      S.fence.hp -= 22 * dt;
      S.fence.lastDamageTime = S.time;
      if (S.fence.hp <= 0) {
        S.fence.hp = 0;
        beep(110, 0.4, 'sawtooth', 0.08);
        for (let k = 0; k < 36; k++) {
          const a = (k / 36) * Math.PI * 2;
          S.particles.push({
            x: S.base.x + Math.cos(a) * FENCE_RADIUS,
            y: S.base.y + Math.sin(a) * FENCE_RADIUS,
            vx: Math.cos(a) * 120, vy: Math.sin(a) * 120,
            life: 0.8, maxLife: 0.8,
            color: ['#7fd98a', '#4fc3f7', '#fff'][k % 3],
            size: 2 + Math.random() * 2
          });
        }
        S.fence = null;
      }
      enemyShootDrone(e);
      continue;
    }

    if (e.standoff && distToBase <= e.standoffDist) {
      // Sniper đứng yên, không tiến vào base
      // Chỉ bắn drone (logic bắn ở dưới)
    } else if (e.standoff && distToBase <= e.standoffDist) {
      // Sniper đứng yên, không tiến vào base
    } else if (distToBase > S.base.r + e.r) {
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
              for (let k = 0; k < 15; k++) {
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

    enemyShootDrone(e);
  }
}

// ============================================================
// TRUCK
// ============================================================
function spawnTruck() {
  const side = Math.floor(Math.random() * 4);
  let x, y, angle; const pad = 40;
  if (side === 0) { x = -pad; y = 80 + Math.random() * (C.H - 160); angle = 0; }
  else if (side === 1) { x = C.W + pad; y = 80 + Math.random() * (C.H - 160); angle = Math.PI; }
  else if (side === 2) { x = 80 + Math.random() * (C.W - 160); y = -pad; angle = Math.PI / 2; }
  else { x = 80 + Math.random() * (C.W - 160); y = C.H + pad; angle = -Math.PI / 2; }
  const dirX = Math.cos(angle), dirY = Math.sin(angle);
  const stopX = C.CENTER.x - dirX * 280;
  const stopY = C.CENTER.y - dirY * 280;
  S.trucks.push({
    x: x, y: y, stopX: stopX, stopY: stopY,
    angle: Math.atan2(stopY - y, stopX - x),
    hp: C.TRUCK_HP, maxHp: C.TRUCK_HP, r: C.TRUCK_R,
    dead: false, arrived: false,
    soldiersLeft: C.TRUCK_SOLDIERS,
    deployTimer: 0, deployInterval: C.TRUCK_SPAWN_EVERY,
    speed: 45
  });
  beep(100, 0.4, 'sawtooth', 0.05);
}

function updateTrucks(dt) {
  for (let i = 0; i < S.trucks.length; i++) {
    const tr = S.trucks[i];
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
      const ang = Math.atan2(tr.y - C.CENTER.y, tr.x - C.CENTER.x);
      tr.x += Math.cos(ang) * tr.speed * dt;
      tr.y += Math.sin(ang) * tr.speed * dt;
      tr.angle = ang;
      if (tr.x < -80 || tr.x > C.W + 80 || tr.y < -80 || tr.y > C.H + 80) {
        tr.dead = true;
      }
    }
  }
  S.trucks = S.trucks.filter(function(tr) { return !tr.dead; });
}

// ============================================================
// DRONE
// ============================================================
function launchDrone(tx, ty) {
  if (S.state !== 'playing' || S.paused) return;
  const d = Math.hypot(tx - S.base.x, ty - S.base.y);
  if (d < S.base.r + 10) return;
  S.aimMarker = { x: tx, y: ty, life: 0.8, maxLife: 0.8 };

  let emergency = false;
  if (S.dronesAvailable < 1) {
    if (S.score >= C.EMERGENCY_ELITE_COST) {
      emergency = true;
      S.score -= C.EMERGENCY_ELITE_COST;
      updateHUD();
      beep(520, 0.15, 'triangle', 0.06);
      beep(700, 0.2, 'triangle', 0.05);
    } else {
      beep(140, 0.1, 'square', 0.03);
      return;
    }
  } else {
    S.dronesAvailable -= 1;
  }

  const angle = Math.atan2(ty - S.base.y, tx - S.base.x);
  const startX = S.base.x + Math.cos(angle) * (S.base.r + 6);
  const startY = S.base.y + Math.sin(angle) * (S.base.r + 6);

  const isElite = emergency || Math.random() < C.ELITE_CHANCE;
  const droneSpeed = isElite ? 260 * C.ELITE_SPEED_MULT : 260;
  const droneExplodeRadius = isElite
    ? C.DRONE_EXPLODE_RADIUS * C.ELITE_RADIUS_MULT
    : C.DRONE_EXPLODE_RADIUS;

  S.drones.push({
    x: startX, y: startY, tx: tx, ty: ty,
    vx: Math.cos(angle) * droneSpeed,
    vy: Math.sin(angle) * droneSpeed,
    speed: droneSpeed,
    r: isElite ? 8.5 : 7,
    dead: false, trail: [], jammed: false,
    angle: angle, rotorPhase: Math.random() * Math.PI * 2,
    isElite: isElite, explodeRadius: droneExplodeRadius,
    hp: isElite ? C.ELITE_HITS_TO_KILL : 1,
    maxHp: isElite ? C.ELITE_HITS_TO_KILL : 1,
    hitFlash: 0,
    emergency: emergency
  });
  beep(isElite ? 300 : 220, 0.12, 'square', 0.04);
  updateHUD();
}

function updateDrones(dt) {
  for (let i = 0; i < S.drones.length; i++) {
    const d = S.drones[i];
    if (d.dead) continue;
    if (d.hitFlash > 0) d.hitFlash -= dt;

    let jamX = 0, jamY = 0, anyJam = false;
    for (let j = 0; j < S.enemies.length; j++) {
      const e = S.enemies[j];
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
      explode(d.x, d.y, d.explodeRadius || C.DRONE_EXPLODE_RADIUS, 1);
      d.dead = true;
      continue;
    }
    const nx = dx / dist, ny = dy / dist;
    let steerX = nx, steerY = ny;

    if (S.bulletDodgeUnlocked) {
      let dodgeVecX = 0, dodgeVecY = 0, dodging = false;
      for (let j = 0; j < S.bullets.length; j++) {
        const b = S.bullets[j];
        if (b.life <= 0) continue;
        const bfx = b.x + b.vx * C.BULLET_DODGE_LOOKAHEAD;
        const bfy = b.y + b.vy * C.BULLET_DODGE_LOOKAHEAD;
        const dfx = d.x + d.vx * C.BULLET_DODGE_LOOKAHEAD;
        const dfy = d.y + d.vy * C.BULLET_DODGE_LOOKAHEAD;
        const dd = Math.hypot(dfx - bfx, dfy - bfy);
        if (dd < C.BULLET_DODGE_MARGIN + d.r) {
          const bl = Math.hypot(b.vx, b.vy) || 1;
          const bx = b.vx / bl, by = b.vy / bl;
          const perp1x = -by, perp1y = bx;
          const perp2x = by, perp2y = -bx;
          const d1 = Math.hypot(d.x + perp1x * 40 - bfx, d.y + perp1y * 40 - bfy);
          const d2 = Math.hypot(d.x + perp2x * 40 - bfx, d.y + perp2y * 40 - bfy);
          const px = d1 > d2 ? perp1x : perp2x;
          const py = d1 > d2 ? perp1y : perp2y;
          dodgeVecX += px;
          dodgeVecY += py;
          dodging = true;
        }
      }
      if (dodging) {
        const dl = Math.hypot(dodgeVecX, dodgeVecY) || 1;
        steerX = nx + dodgeVecX / dl * 1.8;
        steerY = ny + dodgeVecY / dl * 1.8;
        const sl = Math.hypot(steerX, steerY) || 1;
        steerX /= sl; steerY /= sl;
      }
    }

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
      d.vx *= 0.98; d.vy *= 0.98;
      const sp = Math.hypot(d.vx, d.vy);
      const maxSp = d.speed * 1.4;
      if (sp > maxSp) { d.vx = d.vx / sp * maxSp; d.vy = d.vy / sp * maxSp; }
    } else {
      d.vx = steerX * d.speed;
      d.vy = steerY * d.speed;
    }
    const tryX = d.x + d.vx * dt;
    const tryY = d.y + d.vy * dt;
    const hitOb = droneHitsObstacle(tryX, tryY, d.r);
    if (hitOb) {
      explode(d.x, d.y, (d.explodeRadius || C.DRONE_EXPLODE_RADIUS) * 0.5, 1);
      hitOb.hp -= 30;
      if (hitOb.hp <= 0) hitOb.hp = 0;
      d.dead = true;
      beep(160, 0.15, 'square', 0.04);
      continue;
    }
    d.x = tryX; d.y = tryY;
    if (Math.hypot(d.vx, d.vy) > 1) d.angle = Math.atan2(d.vy, d.vx);
    d.rotorPhase += dt * 40;
    d.trail.push({ x: d.x, y: d.y, life: 0.5 });
    if (d.trail.length > 8) d.trail.shift();
    for (let k = 0; k < d.trail.length; k++) d.trail[k].life -= dt;
  }
  S.drones = S.drones.filter(function(d) { return !d.dead; });
}

function updateBullets(dt) {
  for (let i = 0; i < S.bullets.length; i++) {
    const b = S.bullets[i];
    b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
    for (let j = 0; j < S.drones.length; j++) {
      const d = S.drones[j];
      if (d.dead) continue;
      if (Math.hypot(b.x - d.x, b.y - d.y) < d.r + b.r) {
        d.hp -= 1;
        d.hitFlash = 0.15;
        b.life = 0;
        if (d.hp <= 0) {
          d.dead = true;
          addExplosionSmall(d.x, d.y, '#4fc3f7');
          beep(120, 0.15, 'sawtooth', 0.04);
        } else {
          addExplosionSmall(d.x, d.y, '#ffd54f');
          beep(280, 0.1, 'square', 0.04);
        }
        break;
      }
    }
  }
  S.bullets = S.bullets.filter(function(b) { return b.life > 0; });
  S.drones = S.drones.filter(function(d) { return !d.dead; });
}

// ============================================================
// SPAWN
// ============================================================
function spawnEnemy() {
  if (S.wave >= C.ED_DRONE_WAVE_MIN && Math.random() < C.ED_DRONE_SPAWN_CHANCE) {
    spawnEnemyDrone();
    return;
  }
  const side = Math.floor(Math.random() * 4);
  let x, y; const pad = 30;
  if (side === 0) { x = Math.random() * C.W; y = -pad; }
  else if (side === 1) { x = C.W + pad; y = Math.random() * C.H; }
  else if (side === 2) { x = Math.random() * C.W; y = C.H + pad; }
  else { x = -pad; y = Math.random() * C.H; }
  const hpScale = 1 + (S.wave - 1) * 0.15;
  const typeRoll = Math.random();
  let e;
  if (typeRoll < 0.45) e = makeEnemy(x, y, 'grunt', hpScale);
  else if (typeRoll < 0.68) e = makeEnemy(x, y, 'tank', hpScale);
  else if (typeRoll < 0.88) e = makeEnemy(x, y, 'sniper', hpScale);
  else e = makeEnemy(x, y, 'jammer', hpScale);
  S.enemies.push(e);
}

function updateWave(dt) {
  S.waveTimer += dt;
  S.spawnTimer -= dt;
  if (S.spawnTimer <= 0) {
    spawnEnemy();
    const interval = Math.max(0.35, 1.4 - S.wave * 0.08);
    S.spawnTimer = interval * (0.7 + Math.random() * 0.6);
  }
  if (S.waveTimer > C.WAVE_DURATION) {
    S.waveTimer = 0; S.wave += 1; updateHUD();
    beep(440, 0.2, 'triangle', 0.05);
    if (S.wave % 2 === 0 && Math.random() < 0.85) spawnTruck();
  }
}

function updateDroneRegen(dt) {
  S.droneRegen += dt;
  if (S.droneRegen >= C.DRONE_REGEN_TIME) {
    S.droneRegen = 0;
    if (S.dronesAvailable < S.droneMax) S.dronesAvailable += 1;
  }
}

// ============================================================
// UPGRADES + FENCE REGEN
// ============================================================
function updateSurvivalUpgrades(dt) {
  if (S.baseHP <= 0) return;
  S.survivedTime += dt;

  if (!S.fenceUnlocked && S.survivedTime >= C.FENCE_UNLOCK_TIME) {
    S.fenceUnlocked = true;
    S.fence = { hp: C.FENCE_MAX_HP, maxHp: C.FENCE_MAX_HP,
      lastDamageTime: -999, regenTimer: C.FENCE_REGEN_INTERVAL };
    beep(660, 0.25, 'triangle', 0.06);
  }
  if (!S.slotsUnlocked && S.survivedTime >= C.DRONE_SLOT_UNLOCK_TIME) {
    S.slotsUnlocked = true;
    S.droneMax = 8;
    S.dronesAvailable = Math.min(S.droneMax, S.dronesAvailable + 2);
    beep(780, 0.25, 'triangle', 0.06);
  }
  if (!S.bulletDodgeUnlocked && S.survivedTime >= C.DODGE_BULLET_UNLOCK_TIME) {
    S.bulletDodgeUnlocked = true;
    S.bulletDodgeFlash = 1.5;
    beep(880, 0.2, 'triangle', 0.07);
    beep(1100, 0.3, 'triangle', 0.06);
  }
  if (!S.fence2Unlocked && S.survivedTime >= C.FENCE2_UNLOCK_TIME) {
    S.fence2Unlocked = true;
    S.fence2 = { hp: C.FENCE_MAX_HP * C.FENCE2_HP_MULT,
      maxHp: C.FENCE_MAX_HP * C.FENCE2_HP_MULT,
      lastDamageTime: -999, regenTimer: C.FENCE_REGEN_INTERVAL };
    beep(600, 0.25, 'triangle', 0.06);
    beep(900, 0.25, 'triangle', 0.05);
  }
  if (!S.baseHpBonusApplied && S.survivedTime >= C.BASE_HP_UNLOCK_TIME) {
    S.baseHpBonusApplied = true;
    S.baseMaxHp += C.BASE_HP_BONUS;
    S.baseHP = Math.min(S.baseMaxHp, S.baseHP + C.BASE_HP_BONUS);
    beep(700, 0.2, 'sine', 0.06);
    beep(1000, 0.3, 'sine', 0.07);
    updateHUD();
  }
  if (!S.dodgeUnlocked && S.survivedTime >= C.DODGE_UNLOCK_TIME) {
    S.dodgeUnlocked = true;
    S.dodgeUnlockFlash = 1.5;
    beep(950, 0.2, 'sine', 0.06);
    beep(1200, 0.3, 'sine', 0.07);
  }
}

function updateFenceRegen(dt) {
  const arr = [S.fence, S.fence2];
  for (let i = 0; i < arr.length; i++) {
    const f = arr[i];
    if (!f) continue;
    const idle = S.time - f.lastDamageTime;
    if (idle >= C.FENCE_REGEN_IDLE_TIME && f.hp < f.maxHp) {
      f.regenTimer -= dt;
      if (f.regenTimer <= 0) {
        f.regenTimer = C.FENCE_REGEN_INTERVAL;
        f.hp = Math.min(f.maxHp, f.hp + C.FENCE_REGEN_AMOUNT);
      }
    } else {
      f.regenTimer = C.FENCE_REGEN_INTERVAL;
    }
  }
}

// ============================================================
// RENDER
// ============================================================
function drawCityBackground(ctx) {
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
    ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }
  ctx.setLineDash([]);
  for (let i = 0; i < S.buildings.length; i++) {
    const b = S.buildings[i];
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.fillRect(b.x + 4, b.y + 4, b.w, b.h);
    ctx.fillStyle = b.baseColor;
    ctx.fillRect(b.x, b.y, b.w, b.h);
    for (let j = 0; j < b.windows.length; j++) {
      const w = b.windows[j];
      ctx.fillStyle = w.lit ? 'rgba(255,220,120,0.85)' : 'rgba(40,50,65,0.9)';
      ctx.fillRect(w.x, w.y, w.w, w.h);
    }
  }
  for (let i = 0; i < S.cityProps.length; i++) {
    const p = S.cityProps[i];
    ctx.fillStyle = 'rgba(60,65,75,0.6)';
    ctx.fillRect(p.x, p.y, p.size, p.size * 0.5);
  }
  const vg = ctx.createRadialGradient(CENTER.x, CENTER.y, 200, CENTER.x, CENTER.y, 620);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(0,0,0,0.55)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, W, H);
}

function drawBase(ctx) {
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

function drawFence(ctx) {
  const drawF = function(f, R, rgb, pulseOff) {
    if (!f || f.hp <= 0) return;
    const hpRatio = f.hp / f.maxHp;
    const recentlyHit = (S.time - f.lastDamageTime) < 0.3;
    const pulse = 0.5 + 0.5 * Math.sin(S.time * 6 + pulseOff);
    const alpha = recentlyHit ? 0.85 : (0.28 + pulse * 0.10);
    ctx.save();
    ctx.beginPath();
    ctx.arc(S.base.x, S.base.y, R, 0, Math.PI * 2);
    ctx.strokeStyle = recentlyHit ? 'rgba(255,80,80,' + alpha + ')' : 'rgba(' + rgb + ',' + alpha + ')';
    ctx.lineWidth = 6;
    ctx.shadowColor = recentlyHit ? '#ff5252' : 'rgb(' + rgb + ')';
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

function drawAimMarker(ctx) {
  if (!S.aimMarker) return;
  const t = S.aimMarker.life / S.aimMarker.maxLife;
  const r = C.DRONE_EXPLODE_RADIUS;
  const x = S.aimMarker.x, y = S.aimMarker.y;
  ctx.save();
  ctx.globalAlpha = t;
  ctx.fillStyle = 'rgba(255,60,60,0.08)';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,70,70,0.95)';
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 6]);
  ctx.lineDashOffset = -S.time * 30;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = 'rgba(255,255,255,0.8)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x - 8, y); ctx.lineTo(x + 8, y);
  ctx.moveTo(x, y - 8); ctx.lineTo(x, y + 8);
  ctx.stroke();
  ctx.restore();
}

function drawDodgeIndicator(ctx) {
  if (!S.dodgeUnlocked && !S.bulletDodgeUnlocked) return;
  const pulse = 0.5 + 0.5 * Math.sin(S.time * 5);
  ctx.save();
  if (S.bulletDodgeUnlocked) {
    ctx.beginPath();
    ctx.arc(S.base.x, S.base.y, S.base.r + 20, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(0,255,200,' + (0.18 + pulse * 0.12) + ')';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([2, 8]);
    ctx.lineDashOffset = -S.time * 8;
    ctx.stroke();
  }
  if (S.dodgeUnlocked) {
    ctx.beginPath();
    ctx.arc(S.base.x, S.base.y, S.base.r + 14, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,213,79,' + (0.2 + pulse * 0.15) + ')';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 6]);
    ctx.lineDashOffset = S.time * 12;
    ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.restore();
}

function drawEnemy(ctx, e) {
  if (e.isEnemyDrone) { drawEnemyDrone(ctx, e); return; }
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
      ctx.fillStyle = e.isSuicidal
        ? 'rgba(255,30,30,' + (alpha * 0.8) + ')'
        : 'rgba(255,80,80,' + (alpha * 0.45) + ')';
      ctx.fill();
    }
  }
  if (e.isSuicidal) {
    const pulse = 0.5 + 0.5 * Math.sin(S.time * 20);
    ctx.beginPath();
    ctx.arc(e.x, e.y, e.r + 10 + pulse * 4, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,0,0,' + (0.5 + pulse * 0.4) + ')';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.save();
  ctx.translate(e.x, e.y);
  ctx.rotate(e.angle);
  ctx.beginPath();
  ctx.moveTo(9, 0); ctx.lineTo(3, -4); ctx.lineTo(-5, -4);
  ctx.lineTo(-8, 0); ctx.lineTo(-5, 4); ctx.lineTo(3, 4);
  ctx.closePath();
  ctx.fillStyle = e.isSuicidal ? '#ff1744' : e.color;
  ctx.shadowColor = e.color;
  ctx.shadowBlur = e.isSuicidal ? 16 : 10;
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
  for (let k = 0; k < rotors.length; k++) {
    const rx = rotors[k][0], ry = rotors[k][1];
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
  const hpRatio = Math.max(0, e.hp / e.maxHp);
  if (hpRatio < 1) {
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(e.x - e.r - 2, e.y - e.r - 8, e.r * 2 + 4, 3);
    ctx.fillStyle = '#ff5252';
    ctx.fillRect(e.x - e.r - 2, e.y - e.r - 8, (e.r * 2 + 4) * hpRatio, 3);
  }
}

function drawDrone(ctx, d) {
  for (let i = 0; i < d.trail.length; i++) {
    const t = d.trail[i];
    if (t.life <= 0) continue;
    const alpha = t.life / 0.5;
    ctx.beginPath();
    ctx.arc(t.x, t.y, 3 * alpha, 0, Math.PI * 2);
    ctx.fillStyle = d.jammed
      ? 'rgba(77,208,225,' + (alpha * 0.5) + ')'
      : d.isElite ? 'rgba(255,213,79,' + (alpha * 0.55) + ')'
      : 'rgba(79,195,247,' + (alpha * 0.4) + ')';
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
  const hitFlash = d.hitFlash > 0;
  const mainColor = hitFlash ? '#fff' : (d.jammed ? '#b39ddb' : d.isElite ? '#ffd54f' : '#4fc3f7');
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
  for (let k = 0; k < rotors.length; k++) {
    const rx = rotors[k][0], ry = rotors[k][1];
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
  if (d.maxHp > 1) {
    const w = 22, h = 3;
    const x = -w / 2, y = -20;
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#ffd54f';
    ctx.fillRect(x, y, w * (d.hp / d.maxHp), h);
  }
  ctx.restore();
}

function drawObstacle(ctx, ob) {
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

function drawTruck(ctx, tr) {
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
  const wheels = [[-16, -13], [-16, 13], [14, -13], [14, 13]];
  for (let k = 0; k < wheels.length; k++) {
    ctx.beginPath();
    ctx.arc(wheels[k][0], wheels[k][1], 4, 0, Math.PI * 2);
    ctx.fill();
  }
  if (tr.soldiersLeft > 0) {
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(tr.soldiersLeft), -6, 3);
  }
  ctx.restore();
  const hpRatio = tr.hp / tr.maxHp;
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.fillRect(tr.x - 24, tr.y - 30, 48, 5);
  ctx.fillStyle = hpRatio > 0.5 ? '#4caf50' : hpRatio > 0.25 ? '#ffb300' : '#ff5252';
  ctx.fillRect(tr.x - 24, tr.y - 30, 48 * hpRatio, 5);
}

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

function drawDronePanel(ctx) {
  const x0 = 16, y0 = C.H - 78;
  const panelW = 230, panelH = 62;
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
  if (S.bulletDodgeUnlocked) {
    ctx.fillStyle = '#00ffc8';
    ctx.font = 'bold 10px sans-serif';
    ctx.fillText('NÉ ĐẠN', x0 + 76, y0 + 16);
  }
  if (S.dodgeUnlocked) {
    ctx.fillStyle = '#4fc3f7';
    ctx.font = 'bold 10px sans-serif';
    ctx.fillText('LÁCH', x0 + (S.bulletDodgeUnlocked ? 118 : 76), y0 + 16);
  }
  const avail = Math.floor(S.dronesAvailable);
  ctx.fillStyle = '#4fc3f7';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(String(avail), x0 + 12, y0 + 40);
  ctx.fillStyle = '#5c7f95';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('/ ' + S.droneMax, x0 + 12 + ctx.measureText(String(avail)).width + 6, y0 + 40);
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

  // 🔥 Hint: khi hết drone + đủ điểm → mua elite
  if (S.dronesAvailable < 1) {
    const canBuy = S.score >= 10;
    ctx.fillStyle = canBuy ? '#ffd54f' : 'rgba(255,213,79,0.35)';
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(canBuy ? '! BAM DE MUA ELITE (10d)' : 'CAN 10 DIEM', x0 + 12, y0 - 6);
  }

}

// ============================================================
// MAIN
// ============================================================
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');


// ============ FPS COUNTER (stats.js CDN) ============
let stats = null;
if (typeof Stats !== 'undefined') {
  stats = new Stats();
  stats.showPanel(0);
  stats.dom.style.position = 'absolute';
  stats.dom.style.top = '10px';
  stats.dom.style.right = '10px';
  stats.dom.style.left = 'auto';
  stats.dom.style.zIndex = '9999';
  document.body.appendChild(stats.dom);
}
function update(dt) {
  S.time += dt;
  if (S.aimMarker) {
    S.aimMarker.life -= dt;
    if (S.aimMarker.life <= 0) S.aimMarker = null;
  }
  if (S.dodgeUnlockFlash > 0) S.dodgeUnlockFlash -= dt;
  if (S.bulletDodgeFlash > 0) S.bulletDodgeFlash -= dt;
  updateDroneRegen(dt);
  updateWave(dt);
  updateTrucks(dt);
  updateEnemies(dt);
  updateDrones(dt);
  updateBullets(dt);
  for (let i = 0; i < S.particles.length; i++) {
    const p = S.particles[i];
    p.x += p.vx * dt; p.y += p.vy * dt;
    p.vx *= 0.96; p.vy *= 0.96; p.life -= dt;
  }
  S.particles = S.particles.filter(function(p) { return p.life > 0; });
  for (let i = 0; i < S.explosions.length; i++) {
    const ex = S.explosions[i];
    ex.t += dt; ex.life -= dt;
  }
  S.explosions = S.explosions.filter(function(ex) { return ex.life > 0; });
  updateSurvivalUpgrades(dt);
  updateFenceRegen(dt);
  if (S.baseHP <= 0) {
    S.baseHP = 0;
    updateHUD();
    S.state = 'gameover';
    showGameOver();
  }
}

function draw() {
  drawCityBackground(ctx);
  for (let i = 0; i < S.enemies.length; i++) {
    const e = S.enemies[i];
    if (e.dead || !e.isJammer) continue;
    const pulse = 0.5 + 0.5 * Math.sin(S.time * 6 + e.x);
    const r = e.jamRadius * (0.95 + pulse * 0.05);
    const jg = ctx.createRadialGradient(e.x, e.y, 10, e.x, e.y, r);
    jg.addColorStop(0, 'rgba(77,208,225,' + (0.14 + pulse * 0.06) + ')');
    jg.addColorStop(1, 'rgba(77,208,225,0)');
    ctx.fillStyle = jg;
    ctx.beginPath();
    ctx.arc(e.x, e.y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  drawAimMarker(ctx);
  drawDodgeIndicator(ctx);
  drawFence(ctx);
  drawBase(ctx);
  for (let i = 0; i < S.obstacles.length; i++) drawObstacle(ctx, S.obstacles[i]);
  for (let i = 0; i < S.trucks.length; i++) drawTruck(ctx, S.trucks[i]);
  for (let i = 0; i < S.enemies.length; i++) drawEnemy(ctx, S.enemies[i]);
  for (let i = 0; i < S.bullets.length; i++) {
    const b = S.bullets[i];
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.fillStyle = b.color;
    ctx.shadowColor = b.color;
    ctx.shadowBlur = 10;
    ctx.fill();
    ctx.shadowBlur = 0;
  }
  for (let i = 0; i < S.drones.length; i++) drawDrone(ctx, S.drones[i]);
  for (let i = 0; i < S.particles.length; i++) {
    const p = S.particles[i];
    const alpha = Math.max(0, p.life / p.maxLife);
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  for (let i = 0; i < S.explosions.length; i++) {
    const ex = S.explosions[i];
    const prog = ex.t / ex.maxLife;
    const r = ex.r * (0.3 + prog * 0.9);
    const alpha = 1 - prog;
    ctx.beginPath();
    ctx.arc(ex.x, ex.y, r, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,180,80,' + alpha + ')';
    ctx.lineWidth = 4 * alpha + 1;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(ex.x, ex.y, r * 0.6, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,235,150,' + (alpha * 0.4) + ')';
    ctx.fill();
  }
  drawDronePanel(ctx);
  if (S.bulletDodgeFlash > 0) {
    ctx.fillStyle = 'rgba(0,255,200,' + Math.min(0.25, S.bulletDodgeFlash * 0.12) + ')';
    ctx.fillRect(0, 0, W, H);
  }
  if (S.paused) {
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 32px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('TẠM DỪNG', W / 2, H / 2);
  }
}

function loop(ts) {
  if (stats) stats.begin();
  if (!S.lastTime) S.lastTime = ts;
  let dt = (ts - S.lastTime) / 1000;
  S.lastTime = ts;
  if (dt > 0.05) dt = 0.05;
  if (S.state === 'playing' && !S.paused) update(dt);
  draw();
  requestAnimationFrame(loop);

  if (stats) stats.end();
}

function getCanvasPos(evt) {
  const rect = canvas.getBoundingClientRect();
  const cx = evt.touches ? evt.touches[0].clientX : evt.clientX;
  const cy = evt.touches ? evt.touches[0].clientY : evt.clientY;
  return {
    x: (cx - rect.left) * (W / rect.width),
    y: (cy - rect.top) * (H / rect.height)
  };
}

canvas.addEventListener('mousedown', function(e) {
  if (S.state !== 'playing' || S.paused) return;
  const p = getCanvasPos(e);
  launchDrone(p.x, p.y);
});
canvas.addEventListener('touchstart', function(e) {
  var ov = document.getElementById('overlay');
  if (!ov || ov.classList.contains('hidden')) { e.preventDefault(); }
  if (S.state !== 'playing' || S.paused) return;
  const p = getCanvasPos(e);
  launchDrone(p.x, p.y);
}, { passive: false });


// ============ OVERLAY UI ============

// ============ OVERLAY UI (HOME = ENCYCLOPEDIA) ============
const overlay = document.getElementById('overlay');

const ENCYCLOPEDIA_HTML =
  '<div class="ov-ency-header">' +
    '<div class="ov-ency-header-title">Bách Khoa Toàn Thư</div>' +
    '<div class="ov-ency-header-sub">Căn Cứ Phòng Thủ · Drone Cảm Tử</div>' +
  '</div>' +
  '<div class="ov-encyclopedia">' +
    '<div class="ov-ency-section">' +
      '<div class="ov-ency-section-title">Lính Địch</div>' +
      '<div class="ov-ency-item">' +
        '<div class="ov-ency-dot" style="background:#ff7043"></div>' +
        '<div class="ov-ency-text"><b>Lính thường (Grunt)</b> — chậm. <span class="dmg">BẮN drone tầm ngắn</span> khi lại gần.</div>' +
      '</div>' +
      '<div class="ov-ency-item">' +
        '<div class="ov-ency-dot" style="background:#b07cff"></div>' +
        '<div class="ov-ency-text"><b>Xe tăng (Tank)</b> — chậm, nhiều máu. <span class="dmg">BẮN drone tầm trung</span>.</div>' +
      '</div>' +
      '<div class="ov-ency-item">' +
        '<div class="ov-ency-dot" style="background:#ffd54f"></div>' +
        '<div class="ov-ency-text"><b>Bắn tỉa (Sniper)</b> — nhanh, <span class="warn">đứng yên từ xa</span> ở 280px. <span class="dmg">BẮN drone tầm xa</span>, không tiến vào base.</div>' +
      '</div>' +
      '<div class="ov-ency-item">' +
        '<div class="ov-ency-dot" style="background:#4dd0e1"></div>' +
        '<div class="ov-ency-text"><b>Gây nhiễu (Jammer)</b> — <span class="warn">làm lệch hướng drone</span> trong bán kính 170px. <span class="dmg">BẮN drone</span> khi lại gần.</div>' +
      '</div>' +
      '<div class="ov-ency-item">' +
        '<div class="ov-ency-dot" style="background:#4a5a3a; border-radius:2px"></div>' +
        '<div class="ov-ency-text"><b>Xe tải</b> — thả 9 lính thường mỗi 1.5s. Tiêu diệt ngay khi tới nơi để tránh bị áp đảo.</div>' +
      '</div>' +
    '</div>' +

    '<div class="ov-ency-section">' +
      '<div class="ov-ency-section-title">Drone Địch</div>' +
      '<div class="ov-ency-item">' +
        '<div class="ov-ency-dot" style="background:#ff3d3d"></div>' +
        '<div class="ov-ency-text"><b>Drone địch</b> — lao vào base gây <span class="danger">10 sát thương</span>. Nếu gặp drone ta → <span class="danger">đồng quy vu tận</span>, nổ gây <b>x2 sát thương</b> cho kẻ thù xung quanh.</div>' +
      '</div>' +
    '</div>' +

    '<div class="ov-ency-section">' +
      '<div class="ov-ency-section-title">Drone Của Ta</div>' +
      '<div class="ov-ency-item">' +
        '<div class="ov-ency-dot" style="background:#4fc3f7"></div>' +
        '<div class="ov-ency-text"><b>Drone thường</b> — nổ bán kính <span class="good">85px</span>, sát thương <span class="good">60</span>. Chết sau 1 phát đạn.</div>' +
      '</div>' +
      '<div class="ov-ency-item">' +
        '<div class="ov-ency-dot" style="background:#ffd54f"></div>' +
        '<div class="ov-ency-text"><b>Drone Elite</b> — 50% cơ hội khi phóng. Nhanh hơn (x1.6), bán kính nổ <span class="good">115px</span>, <span class="good">chịu 2 phát đạn</span> mới chết.</div>' +
      '</div>' +
      '<div class="ov-ency-item">' +
        '<div class="ov-ency-dot" style="background:#ff5252"></div>' +
        '<div class="ov-ency-text"><b>Mua Elite bằng điểm</b> — khi hết drone, chạm vùng trống sẽ tiêu <span class="dmg">10 điểm</span> để phóng Elite.</div>' +
      '</div>' +
    '</div>' +

    '<div class="ov-ency-section">' +
      '<div class="ov-ency-section-title">Nâng Cấp Theo Thời Gian</div>' +
      '<div class="ov-ency-item">' +
        '<div class="ov-ency-dot" style="background:#7fd98a"></div>' +
        '<div class="ov-ency-text"><b>10s — Hàng rào 1</b> — HP 200, tự hồi 10/3s sau 1.5s không bị đánh.</div>' +
      '</div>' +
      '<div class="ov-ency-item">' +
        '<div class="ov-ency-dot" style="background:#ffd54f"></div>' +
        '<div class="ov-ency-text"><b>20s — Thêm drone</b> — tăng tối đa từ 6 → 8 drone.</div>' +
      '</div>' +
      '<div class="ov-ency-item">' +
        '<div class="ov-ency-dot" style="background:#00ffc8"></div>' +
        '<div class="ov-ency-text"><b>30s — Né đạn</b> — <span class="special">TẤT CẢ drone (thường + elite) tự né đạn</span> trên đường bay.</div>' +
      '</div>' +
      '<div class="ov-ency-item">' +
        '<div class="ov-ency-dot" style="background:#64b5f6"></div>' +
        '<div class="ov-ency-text"><b>40s — Hàng rào 2</b> — HP 300, lớp bảo vệ ngoài.</div>' +
      '</div>' +
      '<div class="ov-ency-item">' +
        '<div class="ov-ency-dot" style="background:#4caf50"></div>' +
        '<div class="ov-ency-text"><b>50s — Máu căn cứ</b> — tăng tối đa 100 → 120.</div>' +
      '</div>' +
      '<div class="ov-ency-item">' +
        '<div class="ov-ency-dot" style="background:#ffd54f"></div>' +
        '<div class="ov-ency-text"><b>60s — Lách vật cản</b> — drone tự lách obstacle trên đường bay.</div>' +
      '</div>' +
    '</div>' +

    '<div class="ov-ency-section">' +
      '<div class="ov-ency-section-title">Mẹo Chơi</div>' +
      '<div class="ov-ency-item">' +
        '<div class="ov-ency-dot" style="background:#4fc3f7"></div>' +
        '<div class="ov-ency-text">Chạm màn hình để phóng drone tới vị trí đó. Vòng đỏ hiện bán kính nổ.</div>' +
      '</div>' +
      '<div class="ov-ency-item">' +
        '<div class="ov-ency-dot" style="background:#4fc3f7"></div>' +
        '<div class="ov-ency-text">Drone hồi 1 con mỗi 2.2s. Đừng phóng lãng phí — chờ đủ tụ lại.</div>' +
      '</div>' +
      '<div class="ov-ency-item">' +
        '<div class="ov-ency-dot" style="background:#4fc3f7"></div>' +
        '<div class="ov-ency-text">Ưu tiên hạ sniper trước (bắn xa, khó tiếp cận) và xe tải (thả lính liên tục).</div>' +
      '</div>' +
      '<div class="ov-ency-item">' +
        '<div class="ov-ency-dot" style="background:#4fc3f7"></div>' +
        '<div class="ov-ency-text">Đạn của sniper là màu vàng — dễ nhận biết để né.</div>' +
      '</div>' +
    '</div>' +
  '</div>';

function _buildOverlay(title, subtitle, isGameOver) {
  var html = '<div class="ov-body"><div class="ov-card ' + (isGameOver ? 'ov-gameover' : '') + '">';

  html += '<h1>' + title + '</h1>';
  html += '<p class="ov-subtitle">' + subtitle + '</p>';

  if (isGameOver) {
    html +=
      '<div class="ov-stats">' +
        '<div class="ov-stat"><div class="ov-stat-label">Điểm</div><div class="ov-stat-value">' + S.score + '</div></div>' +
        '<div class="ov-stat"><div class="ov-stat-label">Đợt</div><div class="ov-stat-value">' + S.wave + '</div></div>' +
      '</div>' +
      '<button class="ov-btn" id="startBtn">CHƠI LẠI</button>';
  } else {
    // Start screen: khối TRANG CHỦ chứa nút bắt đầu
    html +=
      '<div class="ov-home-box">' +
        '<div class="ov-home-label">TRANG CHỦ</div>' +
        '<p>Chạm vào màn hình để phóng drone tới vị trí đó.</p>' +
        '<p><span class="ov-highlight">Vòng đỏ</span> hiển thị bán kính nổ — ngắm chính xác!</p>' +
        '<p>Hết drone? Chạm vùng trống để mua <span class="ov-highlight">Elite</span> với 10 điểm.</p>' +
        '<button class="ov-btn" id="startBtn">BẮT ĐẦU CHƠI</button>' +
      '</div>';
  }

  // Bách khoa toàn thư luôn nằm dưới trong cùng card
  html += ENCYCLOPEDIA_HTML;
  html += '</div></div>';

  overlay.innerHTML = html;

  var startBtn = document.getElementById('startBtn');
  if (startBtn) startBtn.addEventListener('click', startGame);
}

function showMenu() {
  overlay.classList.remove('hidden');
  _buildOverlay('DRONE CẢM TỬ', 'PHÒNG THỦ CĂN CỨ', false);
}

function showGameOver() {
  overlay.classList.remove('hidden');
  _buildOverlay('THẤT THỦ', 'CĂN CỨ ĐÃ BỊ PHÁ HỦY', true);
}

function startGame() {
  overlay.classList.add('hidden');
  initAudio();
  initState();
  generateCity();
  updateHUD();
  S.state = 'playing';
  S.lastTime = 0;
}

document.addEventListener('visibilitychange', function() {
  if (document.hidden) S.paused = true;
  else { S.paused = false; S.lastTime = 0; }
});
window.addEventListener('blur', function() { S.paused = true; });
window.addEventListener('focus', function() { S.paused = false; S.lastTime = 0; });

initState();
generateCity();
updateHUD();
showMenu();
requestAnimationFrame(loop);


// ============ DEV TOOLS (lil-gui CDN, chỉ localhost) ============
if (typeof lil !== 'undefined' && (location.hostname === 'localhost' || location.hostname === '127.0.0.1' || location.hostname === '')) {
  const gui = new lil.GUI({ title: 'Tinh chỉnh game' });
  gui.add(C, 'SNIPER_STANDOFF_DIST', 100, 400, 10).name('Sniper đứng xa');
  gui.add(C, 'SNIPER_FIRE_RANGE', 200, 500, 10).name('Tầm bắn sniper');
  gui.add(C, 'GRUNT_DETECT', 100, 300, 10).name('Tầm grunt');
  gui.add(C, 'TANK_DETECT', 150, 400, 10).name('Tầm tank');
  gui.add(C, 'JAMMER_DETECT', 150, 350, 10).name('Tầm jammer');
  gui.add(C, 'DRONE_EXPLODE_DAMAGE', 20, 200, 5).name('Damage drone');
  gui.add(C, 'DRONE_EXPLODE_RADIUS', 40, 150, 5).name('Bán kính nổ');
  gui.add(C, 'ELITE_CHANCE', 0, 1, 0.05).name('Tỉ lệ elite');
  gui.add(C, 'ED_DRONE_SPAWN_CHANCE', 0, 0.3, 0.01).name('Tỉ lệ drone địch');
  gui.add(C, 'ED_DRONE_SUICIDE_RANGE', 50, 250, 10).name('Tầm tự sát');
  gui.add(C, 'DRONE_REGEN_TIME', 0.5, 5, 0.1).name('Hồi drone (s)');
  gui.add(C, 'FENCE_MAX_HP', 50, 500, 10).name('HP hàng rào');
}


// ===== FIX SCROLL TOUCH JS =====
(function() {
  // Đảm bảo .ov-body có touch-action pan-y khi overlay hiện
  function applyTouchScroll() {
    var ov = document.getElementById('overlay');
    if (!ov) return;
    if (ov.classList.contains('hidden')) return;
    var body = ov.querySelector('.ov-body');
    if (body) {
      body.style.touchAction = 'pan-y';
      body.style.webkitOverflowScrolling = 'touch';
      body.style.overflowY = 'scroll';
    }
  }
  // Gọi mỗi lần overlay render
  var _origShowMenu = window.showMenu;
  if (typeof window.showMenu === 'function') {
    window.showMenu = function() {
      _origShowMenu.apply(this, arguments);
      applyTouchScroll();
    };
  }
  var _origShowGameOver = window.showGameOver;
  if (typeof window.showGameOver === 'function') {
    window.showGameOver = function() {
      _origShowGameOver.apply(this, arguments);
      applyTouchScroll();
    };
  }
  // MutationObserver để bắt lúc overlay DOM thay đổi
  var ov = document.getElementById('overlay');
  if (ov && typeof MutationObserver !== 'undefined') {
    new MutationObserver(function() {
      applyTouchScroll();
    }).observe(ov, { childList: true, subtree: false });
  }
})();

})();