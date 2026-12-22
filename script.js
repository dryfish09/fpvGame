(function () {
'use strict';

// ============================================================
// CẤU HÌNH
// ============================================================
const W = 900;
const H = 640;
const CENTER = { x: W / 2, y: H / 2 };

const C = {
  W, H, CENTER,

  // Căn cứ
  BASE_RADIUS: 42,
  BASE_HP_START: 100,
  BASE_HP_BONUS: 20,

  // Drone của bạn
  DRONE_START: 3,
  DRONE_MAX_START: 6,
  DRONE_REGEN_TIME: 1.8,
  DRONE_EXPLODE_DAMAGE: 80,
  DRONE_EXPLODE_RADIUS: 100,
  EMERGENCY_ELITE_COST: 10,
  PLAYER_DRONE_SPEED: 260,
  ELITE_CHANCE: 0.5,
  ELITE_SPEED_MULT: 1.6,
  ELITE_RADIUS_MULT: 1.35,
  ELITE_HITS_TO_KILL: 2,

  // Đợt và nâng cấp
  WAVE_DURATION: 12,
  FENCE_UNLOCK_TIME: 10,
  DRONE_SLOT_UNLOCK_TIME: 20,
  DODGE_BULLET_UNLOCK_TIME: 30,
  FENCE2_UNLOCK_TIME: 40,
  BASE_HP_UNLOCK_TIME: 50,
  DODGE_UNLOCK_TIME: 60,

  // Hàng rào: chặn kẻ thù và drone địch
  FENCE_RADIUS_OFFSET: 34,
  FENCE_MAX_HP: 200,
  FENCE2_RADIUS_OFFSET: 34,
  FENCE2_HP_MULT: 1.5,
  FENCE_REGEN_INTERVAL: 3,
  FENCE_REGEN_AMOUNT: 10,
  FENCE_REGEN_IDLE_TIME: 1.5,
  FENCE_DRONE_DAMAGE: 60,

  // Drone địch (mối nguy duy nhất cho căn cứ)
  ED_DRONE_HP: 8,
  ED_DRONE_SPEED: 90,
  ED_DRONE_R: 8,
  ED_DRONE_DAMAGE: 10,
  ED_DRONE_SCORE: 12,
  ED_DRONE_SPAWN_CHANCE: 0.12,
  ED_DRONE_WAVE_MIN: 2,
  ED_DRONE_SUICIDE_RANGE: 130,
  ED_DRONE_SUICIDE_MULT: 2,
  ED_DRONE_SUICIDE_BLAST: 70,
  ED_DRONE_REPAIR_RANGE: 60,
  ED_DRONE_REPAIR_RATE: 8,

  // Lính địch lang thang
  GROUND_BASE_MAX: 4,
  GROUND_MAX_CAP: 10,
  GROUND_SPAWN_INTERVAL: 3.5,
  GROUND_MIN_SPAWN_INTERVAL: 1.2,

  // Công sự của địch (hình tròn, không giới hạn số lượng)
  FORT_BUILD_TIME: 4,
  FORT_MAX_HP: 120,
  FORT_RADIUS: 18,
  FORT_MIN_BASE_DIST: 140,
  FORT_BUILD_CHANCE: 0.4,
  FORT_REPAIR_RATE: 15,        // máu hồi mỗi giây khi lính đang sửa
  FORT_REPAIR_SEEK_RANGE: 220, // lính tìm công sự hư trong tầm này
  FORT_REPAIR_STAND_DIST: 6,

  // Tháp súng (cũng hình tròn)
  TOWER_WAVE_MIN: 2,
  TOWER_CHANCE: 0.35,
  TOWER_MAX_HP: 180,
  TOWER_BUILD_TIME: 6,
  TOWER_RADIUS: 22,
  TOWER_RANGE: 260,
  TOWER_FIRE_INTERVAL: 1.1,
  TOWER_BULLET_SPEED: 300,
  TOWER_FENCE_DPS: 25,

  // Xe tuần tra
  PATROL_WAVE_MIN: 2,
  PATROL_SPAWN_CHANCE: 0.15,
  PATROL_MAX: 2,
  PATROL_HP: 60,
  PATROL_SPEED: 70,
  PATROL_R: 17,
  PATROL_SCORE: 25,
  PATROL_RANGE: 300,

  // Tầm bắn của lính địch
  GRUNT_RANGE: 220,
  TANK_RANGE: 300,
  SNIPER_RANGE: 340,
  JAMMER_RANGE: 260,
  JAMMER_RADIUS: 170,
  JAMMER_STRENGTH: 150,

  // Né đạn và né vật cản
  DODGE_PROBE_DIST: 60,
  DODGE_STEP_ANGLE: Math.PI / 3,
  BULLET_DODGE_LOOKAHEAD: 0.45,
  BULLET_DODGE_MARGIN: 18,
  DAY_LENGTH: 120,
  DAY_FADE: 8,
  NIGHT_MAX_DARK: 0.6,

  // Trực thăng (mối nguy thứ 2)
  HELI_WAVE_MIN: 4,
  HELI_SPAWN_CHANCE: 0.05,
  HELI_MAX: 1,
  HELI_HP: 90,
  HELI_SPEED: 70,
  HELI_R: 16,
  HELI_HOVER_DIST: 200,
  HELI_BASE_DPS: 8,
  HELI_RANGE: 280,
  HELI_SCORE: 40,

  // Xe tăng (mối nguy thứ 4)
  TANK_HP: 130,
  TANK_FENCE_RANGE: 240,
  TANK_FENCE_DPS: 20,

  // Hồi máu căn cứ
  BASE_REGEN_INTERVAL: 2,
  BASE_REGEN_AMOUNT: 2,

  // Xây lại hàng rào
  FENCE_REBUILD_TIME: 5,
  FENCE_REBUILD_COST: 5,

  // Tăng tốc drone thường
  SPEED_UPGRADE_NEED: 300,
  SPEED_UPGRADE_COST: 200,
  SPEED_UPGRADE_MULT: 1.15,
  SPEED_BTN_X: 258,
  SPEED_BTN_Y: 562,
  SPEED_BTN_W: 170,
  SPEED_BTN_H: 38,

  // Nâng damage drone ta
  DMG_UPGRADE_NEED: 200,
  DMG_UPGRADE_COST: 100,
  DMG_UPGRADE_MULT: 1.2,
  DMG_BTN_X: 438,
  DMG_BTN_Y: 562,
  DMG_BTN_W: 170,
  DMG_BTN_H: 38,

  // Cap nâng cấp drone ta
  SPEED_UPGRADE_CAP: 5,
  DMG_UPGRADE_CAP: 5,
  DRONE_SPEED_MAX: 620,

  // Lính phun lửa
  FLAMER_WAVE_MIN: 40,
  FLAMER_WAVE_STEP: 20,
  FLAMER_HP: 90,
  FLAMER_SHIELD_HITS: 2,
  FLAMER_R: 15,
  FLAMER_SPEED: 26,
  FLAMER_RANGE: 120,
  FLAMER_BASE_DPS: 12,
  FLAMER_FENCE_DPS: 30,
  FLAMER_SCORE: 60,

  // Radar
  RADAR_WAVE_MIN: 80,
  RADAR_WAVE_STEP: 20,
  RADAR_HP: 160,
  RADAR_R: 18,
  RADAR_JAM_RADIUS: 260,
  RADAR_JAM_STRENGTH: 320,
  RADAR_MISSILE_INTERVAL: 7,
  RADAR_MISSILE_SPEED: 210,
  RADAR_MISSILE_TURN: 2.2,
  RADAR_MISSILE_LIFE: 8,
  RADAR_SCORE: 120,

  // Giá nâng cấp tăng theo cấp
  UPGRADE_PRICE_STEP: 25,

  // Drone địch elite
  ED_ELITE_WAVE_MIN: 6,
  ED_ELITE_CHANCE: 0.25,
  ED_ELITE_HP: 36,
  ED_ELITE_SPEED: 135,
  ED_ELITE_R: 11,
  ED_ELITE_DAMAGE: 25,
  ED_ELITE_FENCE_MULT: 2,
  ED_ELITE_BLAST_MULT: 1.5,
  ED_ELITE_SCORE: 40,

  // Cân bằng vụ nổ
  SHOT_DOWN_DMG_MULT: 0.5,
  BLAST_MIN_FALLOFF: 0.25,
};

const PATROL_ROUTE = [
  { x: 120, y: 100 },
  { x: W - 120, y: 100 },
  { x: W - 120, y: H - 100 },
  { x: 120, y: H - 100 }
];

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
  obstacles: [],
  buildings: [],
  cityProps: [],
  aimMarker: null,
  score: 0,
  baseHP: C.BASE_HP_START,
  baseMaxHp: C.BASE_HP_START,
  baseHpBonusApplied: false,
  wave: 1,
  waveTimer: 0,
  spawnTimer: 1,
  dronesAvailable: C.DRONE_START,
  droneRegen: 0,
  droneMax: C.DRONE_MAX_START,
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
  S.base = { x: CENTER.x, y: CENTER.y, r: C.BASE_RADIUS };
  S.enemies = [];
  S.drones = [];
  S.bullets = [];
  S.particles = [];
  S.explosions = [];
  S.aimMarker = null;
  S.score = 0;
  S.baseHP = C.BASE_HP_START;
  S.baseMaxHp = C.BASE_HP_START;
  S.baseHpBonusApplied = false;
  S.wave = 1;
  S.waveTimer = 0;
  S.spawnTimer = 1;
  S.dronesAvailable = C.DRONE_START;
  S.droneRegen = 0;
  S.droneMax = C.DRONE_MAX_START;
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
  S.speedLevel = 0;
  S.baseRegenT = 0;
  S.fenceDownT = 0;
  S.fence2DownT = 0;
  S.fires = [];
  S.smoke = [];
  S.dmgLevel = 0;
  S.bgCanvas = null;
  S.missiles = [];
  S.specialDone = {};
}

function hurtBase(amount, source) {
  if (amount <= 0) return;
  S.baseHP -= amount;
  if (!S.dbgLoss) S.dbgLoss = {};
  S.dbgLoss[source] = (S.dbgLoss[source] || 0) + amount;
  S.dbgMsg = 'BASE HIT: ' + source +
    ' | tổng: ' + Math.round(S.dbgLoss[source]) +
    ' | HP: ' + Math.ceil(S.baseHP);
  S.dbgMsgT = 4;
}

function updateHUD() {
  const hpEl = document.getElementById('hp');
  const scoreEl = document.getElementById('score');
  const waveEl = document.getElementById('wave');
  if (!hpEl || !scoreEl || !waveEl) return;
  hpEl.textContent = Math.max(0, Math.ceil(S.baseHP)) + (S.baseMaxHp > C.BASE_HP_START ? '/' + S.baseMaxHp : '');
  scoreEl.textContent = S.score;
  waveEl.textContent = S.wave;
}

// ============================================================
// AUDIO
// ============================================================
let audioCtx = null;

function initAudio() {
  if (audioCtx) {
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(function () {});
    return;
  }
  try {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(function () {});
  } catch (e) {
    audioCtx = null;
  }
}

let beepBudget = 6;

function beep(freq, dur, type, vol) {
  if (type === undefined) type = 'sine';
  if (vol === undefined) vol = 0.05;
  if (!audioCtx || audioCtx.state !== 'running') return;
  if (beepBudget <= 0) return;
  beepBudget--;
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
      if (Math.hypot(cx - CENTER.x, cy - CENTER.y) < 150) continue;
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
    if (Math.hypot(cx - CENTER.x, cy - CENTER.y) < 130 + Math.max(w, h) / 2) continue;
    if (rectOverlapsObstacles(ox, oy, w, h, 20)) continue;
    let overlapsBuilding = false;
    for (let i = 0; i < S.buildings.length; i++) {
      const b = S.buildings[i];
      if (ox < b.x + b.w && ox + w > b.x && oy < b.y + b.h && oy + h > b.y) {
        overlapsBuilding = true;
        break;
      }
    }
    if (overlapsBuilding) continue;
    S.obstacles.push({ x: ox, y: oy, w: w, h: h, hp: 100, maxHp: 100, owner: 'map', round: false });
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
// VA CHẠM (hỗ trợ cả hình chữ nhật và hình tròn)
// ============================================================
// Khoảng cách từ điểm (x, y) tới biên của obstacle (0 nếu nằm trong)
function obstacleDist(ob, x, y) {
  if (ob.round) {
    const cx = ob.x + ob.w / 2, cy = ob.y + ob.h / 2;
    return Math.max(0, Math.hypot(x - cx, y - cy) - ob.w / 2);
  }
  const nx = Math.max(ob.x, Math.min(x, ob.x + ob.w));
  const ny = Math.max(ob.y, Math.min(y, ob.y + ob.h));
  return Math.hypot(x - nx, y - ny);
}

// Trả về obstacle đang chặn (hp > 0), hoặc null
function hitObstacle(x, y, r) {
  for (let i = 0; i < S.obstacles.length; i++) {
    const ob = S.obstacles[i];
    if (ob.hp <= 0) continue;
    if (obstacleDist(ob, x, y) < r) return ob;
  }
  return null;
}

function rectOverlapsObstacles(x, y, w, h, margin) {
  const rcx = x + w / 2, rcy = y + h / 2;
  const rr = Math.max(w, h) / 2 + margin;
  for (let i = 0; i < S.obstacles.length; i++) {
    const ob = S.obstacles[i];
    if (ob.hp <= 0) continue;
    if (ob.round) {
      const cx = ob.x + ob.w / 2, cy = ob.y + ob.h / 2;
      if (Math.hypot(rcx - cx, rcy - cy) < ob.w / 2 + rr) return true;
    } else {
      if (x < ob.x + ob.w + margin && x + w + margin > ob.x &&
          y < ob.y + ob.h + margin && y + h + margin > ob.y) return true;
    }
  }
  return false;
}

function fenceRadius(which) {
  if (which === 'fence2') return S.base.r + C.FENCE_RADIUS_OFFSET + C.FENCE2_RADIUS_OFFSET;
  return S.base.r + C.FENCE_RADIUS_OFFSET;
}

// Kẻ thù không được đi vào vòng hàng rào. Nếu đã ở trong (do hàng rào mới mọc),
// vẫn cho phép đi ra ngoài để không bị kẹt.
function blockedByFence(e, tryX, tryY) {
  const curD = Math.hypot(e.x - S.base.x, e.y - S.base.y);
  const newD = Math.hypot(tryX - S.base.x, tryY - S.base.y);
  if (newD >= curD) return false;
  if (S.fence && S.fence.hp > 0 && newD < fenceRadius('fence') + e.r) return true;
  if (S.fence2 && S.fence2.hp > 0 && newD < fenceRadius('fence2') + e.r) return true;
  return false;
}

// ============================================================
// HIỆU ỨNG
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

function burstRing(cx, cy, R, colors) {
  for (let k = 0; k < 36; k++) {
    const a = (k / 36) * Math.PI * 2;
    S.particles.push({
      x: cx + Math.cos(a) * R,
      y: cy + Math.sin(a) * R,
      vx: Math.cos(a) * 120,
      vy: Math.sin(a) * 120,
      life: 0.8, maxLife: 0.8,
      color: colors[k % colors.length],
      size: 2 + Math.random() * 2
    });
  }
}

// Nổ: gây sát thương lên địch và công sự/vật cản trong bán kính
function explode(x, y, radius, damageMult) {
  if (damageMult === undefined) damageMult = 1;
  S.explosions.push({ x: x, y: y, r: radius, t: 0, life: 0.45, maxLife: 0.45 });
  spawnFire(x, y, radius);
  beep(90, 0.3, 'sawtooth', 0.09);

  const dmg = C.DRONE_EXPLODE_DAMAGE * damageMult;
  let changed = false;
  for (let i = 0; i < S.enemies.length; i++) {
    const e = S.enemies[i];
    if (e.dead) continue;
    const dist = Math.hypot(e.x - x, e.y - y);
    const reach = radius + e.r;
    if (dist < reach) {
      // Khiên: mỗi vụ nổ trúng tốn một đòn, bất kể damage
      if (e.shield > 0) {
        e.shield -= 1;
        addExplosionSmall(e.x, e.y, '#7fb3d5');
        beep(520, 0.08, 'triangle', 0.04);
        continue;
      }
      // Càng xa tâm nổ, damage càng yếu
      const fall = Math.max(C.BLAST_MIN_FALLOFF, 1 - (1 - C.BLAST_MIN_FALLOFF) * (dist / reach));
      e.hp -= dmg * fall;
      if (e.hp <= 0) {
        e.dead = true;
        S.score += e.scoreValue || 10;
        changed = true;
        addExplosionSmall(e.x, e.y, '#ffb74d');
      }
    }
  }
  if (changed) updateHUD();

  for (let i = 0; i < S.missiles.length; i++) {
    const m = S.missiles[i];
    if (!m.dead && Math.hypot(m.x - x, m.y - y) < radius) {
      m.dead = true;
      addExplosionSmall(m.x, m.y, '#ffb74d');
    }
  }

  for (let i = 0; i < S.obstacles.length; i++) {
    const ob = S.obstacles[i];
    if (ob.hp <= 0) continue;
    if (obstacleDist(ob, x, y) < radius) {
      ob.hp -= 25 * damageMult;
      if (ob.hp < 0) ob.hp = 0;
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
// ĐỊCH: LÍNH LANG THANG
// ============================================================
function makeEnemy(x, y, type, hpScale) {
  const base = {
    x: x, y: y, type: type,
    dead: false,
    shootCooldown: 0.5 + Math.random() * 1.2,
    state: 'wander', pauseLeft: 0, buildLeft: 0,
    tx: x, ty: y,
    isEnemyDrone: false, isPatrol: false, isJammer: false,
    canShoot: true
  };
  if (type === 'grunt') {
    return Object.assign(base, {
      r: 14, hp: 20 * hpScale, maxHp: 20 * hpScale,
      speed: 30 + Math.random() * 15 + S.wave * 1.5, color: '#ff7043',
      shootRange: C.GRUNT_RANGE, scoreValue: 10
    });
  }
  if (type === 'tank') {
    return Object.assign(base, {
      r: 19, hp: C.TANK_HP * hpScale, maxHp: C.TANK_HP * hpScale,
      speed: (22 + S.wave * 0.8), color: '#b07cff',
      shootRange: C.TANK_RANGE, scoreValue: 30
    });
  }
  if (type === 'sniper') {
    return Object.assign(base, {
      r: 11, hp: 14 * hpScale, maxHp: 14 * hpScale,
      speed: (32 + S.wave * 1.8) * 0.9, color: '#ffd54f',
      shootRange: C.SNIPER_RANGE, scoreValue: 15
    });
  }
  // jammer
  return Object.assign(base, {
    r: 15, hp: 26 * hpScale, maxHp: 26 * hpScale,
    speed: (30 + S.wave * 1.4) * 0.85, color: '#4dd0e1',
    shootRange: C.JAMMER_RANGE, scoreValue: 15,
    isJammer: true, jamRadius: C.JAMMER_RADIUS, jamStrength: C.JAMMER_STRENGTH
  });
}

function pickWanderTarget(e) {
  const outer = fenceRadius('fence2') + 30;
  for (let i = 0; i < 15; i++) {
    const x = 60 + Math.random() * (W - 120);
    const y = 60 + Math.random() * (H - 120);
    if (Math.hypot(x - S.base.x, y - S.base.y) > outer) {
      e.tx = x;
      e.ty = y;
      return;
    }
  }
  e.tx = 60;
  e.ty = 60;
}

// Thử đặt công sự hình tròn (tường hoặc tháp) ngay trước mặt lính.
function tryStartFort(e) {
  const isTower = S.wave >= C.TOWER_WAVE_MIN && Math.random() < C.TOWER_CHANCE;
  const r = isTower ? C.TOWER_RADIUS : C.FORT_RADIUS;
  const ang = Math.random() * Math.PI * 2;
  const dist = r + e.r + 4;
  const cx = e.x + Math.cos(ang) * dist;
  const cy = e.y + Math.sin(ang) * dist;
  if (cx - r < 10 || cy - r < 10 || cx + r > W - 10 || cy + r > H - 10) return false;
  if (Math.hypot(cx - S.base.x, cy - S.base.y) < C.FORT_MIN_BASE_DIST) return false;
  if (rectOverlapsObstacles(cx - r, cy - r, 2 * r, 2 * r, 6)) return false;

  const buildTime = isTower ? C.TOWER_BUILD_TIME : C.FORT_BUILD_TIME;
  S.obstacles.push({
    x: cx - r, y: cy - r, w: 2 * r, h: 2 * r,
    round: true,
    hp: 1,
    maxHp: isTower ? C.TOWER_MAX_HP : C.FORT_MAX_HP,
    owner: 'enemy',
    kind: isTower ? 'tower' : 'wall',
    building: true,
    buildT: 0,
    buildTime: buildTime,
    cooldown: 0
  });
  e.state = 'build';
  e.buildLeft = buildTime;
  return true;
}

function updateBuildingForts(dt) {
  for (let i = 0; i < S.obstacles.length; i++) {
    const ob = S.obstacles[i];
    if (!ob.building) continue;
    ob.buildT += dt;
    const frac = Math.min(1, ob.buildT / ob.buildTime);
    ob.hp = Math.max(1, ob.maxHp * frac);
    if (ob.buildT >= ob.buildTime) ob.building = false;
  }
}

// Tháp súng: bắn drone của bạn trong tầm, và phá hàng rào khi ở gần vòng hàng rào
function updateTowers(dt) {
  for (let i = 0; i < S.obstacles.length; i++) {
    const ob = S.obstacles[i];
    if (ob.owner !== 'enemy' || ob.kind !== 'tower' || ob.building || ob.hp <= 0) continue;

    const cx = ob.x + ob.w / 2, cy = ob.y + ob.h / 2;
    ob.cooldown -= dt;
    if (ob.flashT > 0) ob.flashT -= dt;

    if (ob.cooldown <= 0) {
      let target = null, best = C.TOWER_RANGE;
      for (let j = 0; j < S.drones.length; j++) {
        const d = S.drones[j];
        if (d.dead) continue;
        const dd = Math.hypot(d.x - cx, d.y - cy);
        if (dd < best) { best = dd; target = d; }
      }
      if (target) {
        const ang = Math.atan2(target.y - cy, target.x - cx);
        S.bullets.push({
          x: cx, y: cy,
          vx: Math.cos(ang) * C.TOWER_BULLET_SPEED,
          vy: Math.sin(ang) * C.TOWER_BULLET_SPEED,
          r: 4, life: 2.0, color: '#ff8a65'
        });
        ob.cooldown = C.TOWER_FIRE_INTERVAL;
        beep(200, 0.08, 'sawtooth', 0.03);
      }
    }

    const dTower = Math.hypot(cx - S.base.x, cy - S.base.y);
    const angT = Math.atan2(cy - S.base.y, cx - S.base.x);

    if (S.fence && S.fence.hp > 0 && fenceContact(dTower, fenceRadius('fence'), ob.w / 2)) {
      S.fence.hp -= C.TOWER_FENCE_DPS * dt;
      S.fence.lastDamageTime = S.time;
      logFenceHit('fence', C.TOWER_FENCE_DPS * dt, 'tháp súng');
      const R = fenceRadius('fence');
      ob.flashT = 0.12;
      ob.fireX = S.base.x + Math.cos(angT) * R;
      ob.fireY = S.base.y + Math.sin(angT) * R;
      if (S.fence.hp <= 0) { S.fence.hp = 0; breakFence('fence'); }
    }
    if (S.fence2 && S.fence2.hp > 0 && fenceContact(dTower, fenceRadius('fence2'), ob.w / 2)) {
      S.fence2.hp -= C.TOWER_FENCE_DPS * dt;
      S.fence2.lastDamageTime = S.time;
      logFenceHit('fence2', C.TOWER_FENCE_DPS * dt, 'tháp súng');
      const R = fenceRadius('fence2');
      ob.flashT = 0.12;
      ob.fireX = S.base.x + Math.cos(angT) * R;
      ob.fireY = S.base.y + Math.sin(angT) * R;
      if (S.fence2.hp <= 0) { S.fence2.hp = 0; breakFence('fence2'); }
    }
  }
}


// Tìm công sự địch đã hoàn thành nhưng bị hư, gần nhất trong tầm
function findDamagedFort(x, y, range) {
  let best = null, bestD = range;
  for (let i = 0; i < S.obstacles.length; i++) {
    const ob = S.obstacles[i];
    if (ob.owner !== 'enemy' || ob.building || ob.hp <= 0 || ob.hp >= ob.maxHp) continue;
    const d = Math.hypot(ob.x + ob.w / 2 - x, ob.y + ob.h / 2 - y);
    if (d < bestD) { bestD = d; best = ob; }
  }
  return best;
}

// Lính sửa công sự: đi tới công sự hư gần nhất rồi sửa dần. Trả về true nếu đang bận sửa.
function repairStep(e, dt) {
  const f = findDamagedFort(e.x, e.y, C.FORT_REPAIR_SEEK_RANGE);
  if (!f) return false;
  const fx = f.x + f.w / 2, fy = f.y + f.h / 2;
  const d = Math.hypot(fx - e.x, fy - e.y);
  const stand = f.w / 2 + e.r + C.FORT_REPAIR_STAND_DIST;
  if (d > stand) {
    const nx = (fx - e.x) / d, ny = (fy - e.y) / d;
    const tryX = e.x + nx * e.speed * dt;
    const tryY = e.y + ny * e.speed * dt;
    if (!hitObstacle(tryX, tryY, e.r) && !blockedByFence(e, tryX, tryY)) {
      e.x = tryX;
      e.y = tryY;
    }
    return true;
  }
  f.hp = Math.min(f.maxHp, f.hp + C.FORT_REPAIR_RATE * dt);
  return true;
}

// Chỉ gây sát thương hàng rào khi kẻ thù thực sự sát vòng hàng rào
function fenceContact(dist, fenceR, r) {
  return Math.abs(dist - fenceR) < r + 26;
}

// Ghi nhận và hiển thị ai đang đánh hàng rào
function logFenceHit(which, amount, source) {
  if (amount <= 0) return;
  if (!S.dbgFence) S.dbgFence = {};
  const key = source + ' → ' + (which === 'fence2' ? 'hàng rào 2' : 'hàng rào 1');
  S.dbgFence[key] = (S.dbgFence[key] || 0) + amount;
  S.dbgMsg = 'RÀO BỊ ĐÁNH: ' + key + ' | tổng: ' + Math.round(S.dbgFence[key]);
  S.dbgMsgT = 4;
}

function tankShellFence(e, dt) {
  if (!S.dbgTankT || S.time - S.dbgTankT > 2) {
    S.dbgTankT = S.time;
    S.dbgMsg = 'XE TĂNG ở (' + Math.round(e.x) + ', ' + Math.round(e.y) +
      ') | cách tâm ' + Math.round(Math.hypot(e.x - S.base.x, e.y - S.base.y)) + 'px';
    S.dbgMsgT = 3;
  }
  const dBase = Math.hypot(e.x - S.base.x, e.y - S.base.y);
  if (S.fence2 && S.fence2.hp > 0 && fenceContact(dBase, fenceRadius('fence2'), e.r)) {
    S.fence2.hp -= C.TANK_FENCE_DPS * dt;
    logFenceHit('fence2', C.TANK_FENCE_DPS * dt, 'xe tăng');
    S.fence2.lastDamageTime = S.time;
    if (S.fence2.hp <= 0) { S.fence2.hp = 0; breakFence('fence2'); }
  }
  if (S.fence && S.fence.hp > 0 && fenceContact(dBase, fenceRadius('fence'), e.r)) {
    S.fence.hp -= C.TANK_FENCE_DPS * dt;
    logFenceHit('fence', C.TANK_FENCE_DPS * dt, 'xe tăng');
    S.fence.lastDamageTime = S.time;
    if (S.fence.hp <= 0) { S.fence.hp = 0; breakFence('fence'); }
  }
}

function updateGround(e, dt) {
  e.shootCooldown -= dt;
  enemyShootDrone(e);
  if (e.type === 'tank') tankShellFence(e, dt);

  if (e.state === 'build') {
    e.buildLeft -= dt;
    if (e.buildLeft <= 0) {
      e.state = 'wander';
      e.pauseLeft = 1 + Math.random() * 2;
      pickWanderTarget(e);
    }
    return;
  }

  if (repairStep(e, dt)) return;

  if (e.pauseLeft > 0) {
    e.pauseLeft -= dt;
    return;
  }

  if (e.blockT > 0) {
    e.blockT -= dt;
    return;
  }

  const dx = e.tx - e.x, dy = e.ty - e.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 6) {
    if (Math.random() < C.FORT_BUILD_CHANCE && tryStartFort(e)) return;
    e.pauseLeft = 1 + Math.random() * 2;
    pickWanderTarget(e);
    return;
  }

  const nx = dx / dist, ny = dy / dist;
  const tryX = e.x + nx * e.speed * dt;
  const tryY = e.y + ny * e.speed * dt;
  if (!hitObstacle(tryX, tryY, e.r) && !blockedByFence(e, tryX, tryY)) {
    e.x = tryX;
    e.y = tryY;
  } else {
    pickWanderTarget(e);
    e.blockT = 0.5;
  }
}


// ============================================================
// ĐỊCH: XE TUẦN TRA
// ============================================================
function makePatrol(hpScale) {
  const startIdx = Math.floor(Math.random() * PATROL_ROUTE.length);
  const start = PATROL_ROUTE[startIdx];
  return {
    x: start.x, y: start.y,
    type: 'patrol', isPatrol: true,
    r: C.PATROL_R,
    hp: C.PATROL_HP * hpScale, maxHp: C.PATROL_HP * hpScale,
    speed: C.PATROL_SPEED,
    color: '#90a4ae',
    canShoot: true,
    shootRange: C.PATROL_RANGE,
    shootCooldown: 1 + Math.random(),
    scoreValue: C.PATROL_SCORE,
    routeIdx: startIdx,
    dead: false
  };
}

function updatePatrol(e, dt) {
  e.shootCooldown -= dt;
  enemyShootDrone(e);

  if (e.blockT > 0) {
    e.blockT -= dt;
    return;
  }

  const wp = PATROL_ROUTE[e.routeIdx];
  const dx = wp.x - e.x, dy = wp.y - e.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 8) {
    e.routeIdx = (e.routeIdx + 1) % PATROL_ROUTE.length;
    return;
  }

  const nx = dx / dist, ny = dy / dist;
  const tryX = e.x + nx * e.speed * dt;
  const tryY = e.y + ny * e.speed * dt;
  if (!hitObstacle(tryX, tryY, e.r) && !blockedByFence(e, tryX, tryY)) {
    e.x = tryX;
    e.y = tryY;
  } else {
    e.routeIdx = (e.routeIdx + 1) % PATROL_ROUTE.length;
    e.blockT = 0.5;
  }
}


// ============================================================
// ĐỊCH: TRỰC THĂNG (mối nguy thứ 2)
// ============================================================
function spawnHeli() {
  const side = Math.floor(Math.random() * 4);
  let x, y;
  const pad = 30;
  if (side === 0) { x = Math.random() * W; y = -pad; }
  else if (side === 1) { x = W + pad; y = Math.random() * H; }
  else if (side === 2) { x = Math.random() * W; y = H + pad; }
  else { x = -pad; y = Math.random() * H; }

  const hpScale = 1 + (S.wave - 1) * 0.12;
  S.enemies.push({
    x: x, y: y, type: 'heli',
    isHeli: true,
    r: C.HELI_R,
    hp: C.HELI_HP * hpScale, maxHp: C.HELI_HP * hpScale,
    speed: C.HELI_SPEED,
    dead: false,
    canShoot: true,
    shootRange: C.HELI_RANGE,
    shootCooldown: 1.5,
    scoreValue: C.HELI_SCORE,
    angle: 0,
    rotorPhase: Math.random() * Math.PI * 2,
    orbit: Math.atan2(y - CENTER.y, x - CENTER.x),
    hovering: false
  });
  beep(120, 0.3, 'sawtooth', 0.05);
}

function updateHeli(e, dt) {
  e.rotorPhase += dt * 50;
  const dBase = Math.hypot(e.x - S.base.x, e.y - S.base.y);
  if (!e.hovering && dBase <= C.HELI_HOVER_DIST) e.hovering = true;

  if (!e.hovering) {
    const dx = S.base.x - e.x, dy = S.base.y - e.y;
    const d = Math.hypot(dx, dy) || 1;
    e.x += dx / d * e.speed * dt;
    e.y += dy / d * e.speed * dt;
    e.angle = Math.atan2(dy, dx);
  } else {
    e.orbit += dt * 0.15;
    const tx = S.base.x + Math.cos(e.orbit) * C.HELI_HOVER_DIST;
    const ty = S.base.y + Math.sin(e.orbit) * C.HELI_HOVER_DIST;
    const dx = tx - e.x, dy = ty - e.y;
    const d = Math.hypot(dx, dy);
    if (d > 1) {
      const step = Math.min(d, e.speed * dt);
      e.x += dx / d * step;
      e.y += dy / d * step;
    }
    e.angle = Math.atan2(S.base.y - e.y, S.base.x - e.x);
    hurtBase(C.HELI_BASE_DPS * dt, 'heli');
    updateHUD();
  }

  enemyShootDrone(e);
}

// ============================================================
// ĐỊCH: BẮN DRONE CỦA BẠN
// ============================================================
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
  if (!target) return;

  const ang = Math.atan2(target.y - e.y, target.x - e.x);
  const isLong = e.type === 'sniper' || e.type === 'patrol';
  S.bullets.push({
    x: e.x, y: e.y,
    vx: Math.cos(ang) * 320, vy: Math.sin(ang) * 320,
    r: 3.5, life: 2.0,
    color: e.type === 'sniper' ? '#ffd54f' : (e.type === 'patrol' ? '#ff8a65' : '#ff5252')
  });
  e.shootCooldown = (isLong ? 0.8 : 1.4) + Math.random() * 0.6;
  beep(e.type === 'sniper' ? 240 : 180, 0.06, 'sawtooth', 0.025);
}

// ============================================================
// ĐỊCH: DRONE ĐỊCH (mối nguy duy nhất cho căn cứ)
// ============================================================
function spawnEnemyDrone() {
  const side = Math.floor(Math.random() * 4);
  let x, y;
  const pad = 30;
  if (side === 0) { x = Math.random() * W; y = -pad; }
  else if (side === 1) { x = W + pad; y = Math.random() * H; }
  else if (side === 2) { x = Math.random() * W; y = H + pad; }
  else { x = -pad; y = Math.random() * H; }

  const elite = S.wave >= C.ED_ELITE_WAVE_MIN && Math.random() < C.ED_ELITE_CHANCE;
  const hpScale = 1 + (S.wave - 1) * 0.10;
  const baseHp = elite ? C.ED_ELITE_HP : C.ED_DRONE_HP;
  S.enemies.push({
    x: x, y: y, type: 'enemyDrone',
    isEnemyDrone: true,
    elite: elite,
    r: elite ? C.ED_ELITE_R : C.ED_DRONE_R,
    hp: baseHp * hpScale, maxHp: baseHp * hpScale,
    speed: (elite ? C.ED_ELITE_SPEED : C.ED_DRONE_SPEED) + S.wave * 3,
    color: elite ? '#d8a31a' : '#ff3d3d',
    dead: false,
    scoreValue: elite ? C.ED_ELITE_SCORE : C.ED_DRONE_SCORE,
    angle: Math.atan2(CENTER.y - y, CENTER.x - x),
    rotorPhase: Math.random() * Math.PI * 2,
    trail: []
  });
  beep(elite ? 220 : 150, 0.1, 'square', 0.03);
}


function moveEnemyDrone(e, dirX, dirY, speed, dt, rotorRate) {
  e.x += dirX * speed * dt;
  e.y += dirY * speed * dt;
  e.angle = Math.atan2(dirY, dirX);
  e.rotorPhase += dt * rotorRate;
  e.trail.push({ x: e.x, y: e.y, life: 0.45 });
  if (e.trail.length > 7) e.trail.shift();
  for (let k = 0; k < e.trail.length; k++) e.trail[k].life -= dt;
}

// Drone địch bay ngang công sự hư thì sửa một phần
function healNearbyFort(e, dt) {
  const f = findDamagedFort(e.x, e.y, C.ED_DRONE_REPAIR_RANGE);
  if (f) f.hp = Math.min(f.maxHp, f.hp + C.ED_DRONE_REPAIR_RATE * dt);
}

function breakFence(which) {
  const R = fenceRadius(which);
  const colors = which === 'fence2' ? ['#64b5f6', '#a7b67a', '#fff'] : ['#7fd98a', '#a7b67a', '#fff'];
  beep(115, 0.4, 'sawtooth', 0.08);
  burstRing(S.base.x, S.base.y, R, colors);
  if (which === 'fence2') S.fence2 = null;
  else S.fence = null;
}

function absorbEnemyDrone(e, which) {
  const f = which === 'fence2' ? S.fence2 : S.fence;
  const fdmg = C.FENCE_DRONE_DAMAGE * (e.elite ? C.ED_ELITE_FENCE_MULT : 1);
  f.hp -= fdmg;
  logFenceHit(which, fdmg, e.elite ? 'drone địch elite' : 'drone địch');
  f.lastDamageTime = S.time;
  addExplosionSmall(e.x, e.y, '#7fd98a');
  beep(200, 0.1, 'square', 0.04);
  if (f.hp <= 0) {
    f.hp = 0;
    breakFence(which);
  }
  e.dead = true;
}

function suicideBlast(e, t) {
  const boomX = (e.x + t.x) / 2;
  const boomY = (e.y + t.y) / 2;
  t.dead = true;
  e.dead = true; // đánh dấu chết trước để explode() không tính lại chính nó
  S.explosions.push({ x: boomX, y: boomY, r: C.ED_DRONE_SUICIDE_BLAST, t: 0, life: 0.5, maxLife: 0.5 });
  addExplosionSmall(boomX, boomY, '#ff1744');
  addExplosionSmall(boomX, boomY, '#ffb74d');
  beep(70, 0.4, 'sawtooth', 0.12);
  explode(boomX, boomY, C.ED_DRONE_SUICIDE_BLAST * (e.elite ? 1.3 : 1), C.ED_DRONE_SUICIDE_MULT * (e.elite ? C.ED_ELITE_BLAST_MULT : 1));
  updateHUD();
}

function updateEnemyDrone(e, dt) {
  let nearest = null, nearestDist = Infinity;
  for (let i = 0; i < S.drones.length; i++) {
    const d = S.drones[i];
    if (d.dead) continue;
    const dd = Math.hypot(d.x - e.x, d.y - e.y);
    if (dd < nearestDist) { nearestDist = dd; nearest = d; }
  }

  // Gần drone của bạn: lao vào tự nổ
  if (nearest && nearestDist < C.ED_DRONE_SUICIDE_RANGE) {
    const dx = nearest.x - e.x, dy = nearest.y - e.y;
    const dist = Math.hypot(dx, dy) || 1;
    if (dist < e.r + nearest.r + 4) {
      suicideBlast(e, nearest);
      return;
    }
    moveEnemyDrone(e, dx / dist, dy / dist, e.speed * 1.4, dt, 60);
    return;
  }

  // Bay về căn cứ
  const dx = S.base.x - e.x, dy = S.base.y - e.y;
  const dist = Math.hypot(dx, dy) || 1;

  if (S.fence2 && dist < fenceRadius('fence2') + e.r) {
    absorbEnemyDrone(e, 'fence2');
    return;
  }
  if (S.fence && dist < fenceRadius('fence') + e.r) {
    absorbEnemyDrone(e, 'fence');
    return;
  }

  if (dist < S.base.r + e.r) {
    hurtBase(e.elite ? C.ED_ELITE_DAMAGE : C.ED_DRONE_DAMAGE, e.elite ? 'drone elite' : 'enemyDrone');
    S.explosions.push({ x: e.x, y: e.y, r: 40, t: 0, life: 0.4, maxLife: 0.4 });
    addExplosionSmall(e.x, e.y, '#ff3d3d');
    beep(160, 0.25, 'sawtooth', 0.08);
    e.dead = true;
    updateHUD();
    return;
  }

  healNearbyFort(e, dt);
  moveEnemyDrone(e, dx / dist, dy / dist, e.speed, dt, 40);
}

// ============================================================
// CẬP NHẬT ĐỊCH
// ============================================================
function updateEnemies(dt) {
  for (let i = 0; i < S.enemies.length; i++) {
    const e = S.enemies[i];
    if (e.dead) continue;
    if (e.isEnemyDrone) updateEnemyDrone(e, dt);
    else if (e.isHeli) updateHeli(e, dt);
    else if (e.isFlamer) updateFlamer(e, dt);
    else if (e.isRadar) updateRadar(e, dt);
    else if (e.isPatrol) updatePatrol(e, dt);
    else updateGround(e, dt);
  }
}

// ============================================================
// DRONE CỦA BẠN
// ============================================================
function launchDrone(tx, ty) {
  if (S.state !== 'playing' || S.paused) return;
  if (tryBuySpeed(tx, ty) || tryBuyDamage(tx, ty)) return;
  const dToBase = Math.hypot(tx - S.base.x, ty - S.base.y);
  if (dToBase < S.base.r + 10) return;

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

  S.aimMarker = { x: tx, y: ty, life: 0.8, maxLife: 0.8 };

  const angle = Math.atan2(ty - S.base.y, tx - S.base.x);
  const startX = S.base.x + Math.cos(angle) * (S.base.r + 6);
  const startY = S.base.y + Math.sin(angle) * (S.base.r + 6);

  const isElite = emergency || Math.random() < C.ELITE_CHANCE;
  const speed = Math.min(C.DRONE_SPEED_MAX, isElite ? C.PLAYER_DRONE_SPEED * C.ELITE_SPEED_MULT : C.PLAYER_DRONE_SPEED * Math.pow(C.SPEED_UPGRADE_MULT, Math.min(S.speedLevel || 0, C.SPEED_UPGRADE_CAP)));
  const explodeRadius = isElite
    ? C.DRONE_EXPLODE_RADIUS * C.ELITE_RADIUS_MULT
    : C.DRONE_EXPLODE_RADIUS;

  S.drones.push({
    x: startX, y: startY, tx: tx, ty: ty,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    speed: speed,
    r: isElite ? 8.5 : 7,
    dead: false, trail: [], jammed: false,
    angle: angle, rotorPhase: Math.random() * Math.PI * 2,
    isElite: isElite, explodeRadius: explodeRadius,
    hp: isElite ? C.ELITE_HITS_TO_KILL : 1,
    maxHp: isElite ? C.ELITE_HITS_TO_KILL : 1,
    hitFlash: 0
  });
  beep(isElite ? 300 : 220, 0.12, 'square', 0.04);
  updateHUD();
}

function updateDrones(dt) {
  for (let i = 0; i < S.drones.length; i++) {
    const d = S.drones[i];
    if (d.dead) continue;
    if (d.hitFlash > 0) d.hitFlash -= dt;

    // Jammer làm lệch hướng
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

    // Đến đích thì nổ
    const dx = d.tx - d.x, dy = d.ty - d.y;
    const dist = Math.hypot(dx, dy);
    const passed = (dx * d.vx + dy * d.vy) < 0;
    if (dist < Math.max(6, d.speed * dt) || (passed && dist < 40)) {
      explode(d.x, d.y, d.explodeRadius, playerDmgMult());
      d.dead = true;
      continue;
    }

    const nx = dx / dist, ny = dy / dist;
    let steerX = nx, steerY = ny;

    // Né đạn
    if (S.bulletDodgeUnlocked && dist > 60) {
      let dodgeVecX = 0, dodgeVecY = 0, dodging = false;
      for (let j = 0; j < S.bullets.length; j++) {
        const b = S.bullets[j];
        if (b.life <= 0) continue;
        const bfx = b.x + b.vx * C.BULLET_DODGE_LOOKAHEAD;
        const bfy = b.y + b.vy * C.BULLET_DODGE_LOOKAHEAD;
        const dfx = d.x + d.vx * C.BULLET_DODGE_LOOKAHEAD;
        const dfy = d.y + d.vy * C.BULLET_DODGE_LOOKAHEAD;
        if (Math.hypot(dfx - bfx, dfy - bfy) < C.BULLET_DODGE_MARGIN + d.r) {
          const bl = Math.hypot(b.vx, b.vy) || 1;
          const bx = b.vx / bl, by = b.vy / bl;
          const p1x = -by, p1y = bx;
          const p2x = by, p2y = -bx;
          const d1 = Math.hypot(d.x + p1x * 40 - bfx, d.y + p1y * 40 - bfy);
          const d2 = Math.hypot(d.x + p2x * 40 - bfx, d.y + p2y * 40 - bfy);
          dodgeVecX += d1 > d2 ? p1x : p2x;
          dodgeVecY += d1 > d2 ? p1y : p2y;
          dodging = true;
        }
      }
      if (dodging) {
        const dl = Math.hypot(dodgeVecX, dodgeVecY) || 1;
        steerX = nx + dodgeVecX / dl * 1.8;
        steerY = ny + dodgeVecY / dl * 1.8;
        const sl = Math.hypot(steerX, steerY) || 1;
        steerX /= sl;
        steerY /= sl;
      }
    }

    // Lách vật cản
    if (S.dodgeUnlocked && dist > 60) {
      const probeX = d.x + nx * C.DODGE_PROBE_DIST;
      const probeY = d.y + ny * C.DODGE_PROBE_DIST;
      if (hitObstacle(probeX, probeY, d.r + 2)) {
        const baseAng = Math.atan2(ny, nx);
        const leftAng = baseAng - C.DODGE_STEP_ANGLE;
        const rightAng = baseAng + C.DODGE_STEP_ANGLE;
        const leftClear = !hitObstacle(
          d.x + Math.cos(leftAng) * C.DODGE_PROBE_DIST,
          d.y + Math.sin(leftAng) * C.DODGE_PROBE_DIST, d.r + 2);
        const rightClear = !hitObstacle(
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
      if (sp > maxSp) { d.vx = d.vx / sp * maxSp; d.vy = d.vy / sp * maxSp; }
    } else {
      const k = Math.min(1, dt * 10);
      d.vx += (steerX * d.speed - d.vx) * k;
      d.vy += (steerY * d.speed - d.vy) * k;
    }

    const tryX = d.x + d.vx * dt;
    const tryY = d.y + d.vy * dt;
    const hitOb = hitObstacle(tryX, tryY, d.r);
    if (hitOb) {
      explode(d.x, d.y, d.explodeRadius * 0.5, playerDmgMult());
      hitOb.hp -= 30;
      if (hitOb.hp < 0) hitOb.hp = 0;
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
    for (let k = 0; k < d.trail.length; k++) d.trail[k].life -= dt;
  }
  S.drones = S.drones.filter(function (d) { return !d.dead; });
}

function updateBullets(dt) {
  for (let i = 0; i < S.bullets.length; i++) {
    const b = S.bullets[i];
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.life -= dt;
    for (let j = 0; j < S.drones.length; j++) {
      const d = S.drones[j];
      if (d.dead) continue;
      if (Math.hypot(b.x - d.x, b.y - d.y) < d.r + b.r) {
        d.hp -= 1;
        d.hitFlash = 0.15;
        b.life = 0;
        if (d.hp <= 0) {
          d.dead = true;
          // Bị bắn rơi: vẫn nổ nhưng chỉ gây một nửa damage
          explode(d.x, d.y, d.explodeRadius, playerDmgMult() * C.SHOT_DOWN_DMG_MULT);
          beep(120, 0.15, 'sawtooth', 0.04);
        } else {
          addExplosionSmall(d.x, d.y, '#ffd54f');
          beep(280, 0.1, 'square', 0.04);
        }
        break;
      }
    }
  }
  S.bullets = S.bullets.filter(function (b) { return b.life > 0; });
  S.drones = S.drones.filter(function (d) { return !d.dead; });
}



// ============================================================
// SPAWN & WAVE
// ============================================================
function spawnEnemy() {
  let helis = 0;
  for (let i = 0; i < S.enemies.length; i++) {
    if (S.enemies[i].isHeli && !S.enemies[i].dead) helis++;
  }
  if (S.wave >= C.HELI_WAVE_MIN && helis < C.HELI_MAX && Math.random() < C.HELI_SPAWN_CHANCE) {
    spawnHeli();
    return;
  }

  if (S.wave >= C.ED_DRONE_WAVE_MIN && Math.random() < C.ED_DRONE_SPAWN_CHANCE) {
    spawnEnemyDrone();
    return;
  }

  const hpScale = 1 + (S.wave - 1) * 0.15;

  // Xe tuần tra: xuất hiện trên lộ trình
  let patrols = 0;
  for (let i = 0; i < S.enemies.length; i++) {
    if (S.enemies[i].isPatrol && !S.enemies[i].dead) patrols++;
  }
  if (S.wave >= C.PATROL_WAVE_MIN && patrols < C.PATROL_MAX && Math.random() < C.PATROL_SPAWN_CHANCE) {
    S.enemies.push(makePatrol(hpScale));
    return;
  }

  // Lính lang thang: giới hạn số lượng trên bản đồ
  let ground = 0;
  for (let i = 0; i < S.enemies.length; i++) {
    const e = S.enemies[i];
    if (!e.dead && !e.isEnemyDrone && !e.isPatrol && !e.isHeli && !e.isFlamer && !e.isRadar) ground++;
  }
  const maxGround = Math.min(C.GROUND_MAX_CAP, C.GROUND_BASE_MAX + Math.floor(S.wave / 3));
  if (ground >= maxGround) return;

  const side = Math.floor(Math.random() * 4);
  let x, y;
  const pad = 30;
  if (side === 0) { x = Math.random() * W; y = -pad; }
  else if (side === 1) { x = W + pad; y = Math.random() * H; }
  else if (side === 2) { x = Math.random() * W; y = H + pad; }
  else { x = -pad; y = Math.random() * H; }

  const roll = Math.random();
  let type;
  if (roll < 0.45) type = 'grunt';
  else if (roll < 0.68) type = 'tank';
  else if (roll < 0.88) type = 'sniper';
  else type = 'jammer';

  const e = makeEnemy(x, y, type, hpScale);
  pickWanderTarget(e);
  S.enemies.push(e);
}

function updateWave(dt) {
  S.waveTimer += dt;
  S.spawnTimer -= dt;
  if (S.spawnTimer <= 0) {
    spawnEnemy();
    const interval = Math.max(C.GROUND_MIN_SPAWN_INTERVAL, C.GROUND_SPAWN_INTERVAL - S.wave * 0.1);
    S.spawnTimer = interval * (0.7 + Math.random() * 0.6);
  }
  if (S.waveTimer > C.WAVE_DURATION) {
    S.waveTimer = 0;
    S.wave += 1;
    updateHUD();
    beep(440, 0.2, 'triangle', 0.05);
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
// NÂNG CẤP THEO THỜI GIAN & HÀNG RÀO
// ============================================================
function updateSurvivalUpgrades(dt) {
  if (S.baseHP <= 0) return;
  S.survivedTime += dt;

  if (!S.fenceUnlocked && S.survivedTime >= C.FENCE_UNLOCK_TIME) {
    S.fenceUnlocked = true;
    S.fence = {
      hp: C.FENCE_MAX_HP, maxHp: C.FENCE_MAX_HP,
      lastDamageTime: -999, regenTimer: C.FENCE_REGEN_INTERVAL
    };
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
    S.fence2 = {
      hp: C.FENCE_MAX_HP * C.FENCE2_HP_MULT,
      maxHp: C.FENCE_MAX_HP * C.FENCE2_HP_MULT,
      lastDamageTime: -999, regenTimer: C.FENCE_REGEN_INTERVAL
    };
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
let canvas = null;
let ctx = null;

// Căn cứ tự hồi máu
function updateBaseRegen(dt) {
  if (S.baseHP <= 0 || S.baseHP >= S.baseMaxHp) {
    S.baseRegenT = 0;
    return;
  }
  S.baseRegenT = (S.baseRegenT || 0) + dt;
  if (S.baseRegenT >= C.BASE_REGEN_INTERVAL) {
    S.baseRegenT = 0;
    S.baseHP = Math.min(S.baseMaxHp, S.baseHP + C.BASE_REGEN_AMOUNT);
    updateHUD();
  }
}

// Hàng rào bị phá sẽ xây lại sau FENCE_REBUILD_TIME giây, tốn FENCE_REBUILD_COST điểm.
// Nếu chưa đủ điểm thì chờ cho đến khi đủ.
function updateFenceRebuild(dt) {
  if (S.fenceUnlocked && !S.fence) {
    S.fenceDownT = (S.fenceDownT || 0) + dt;
    if (S.fenceDownT >= C.FENCE_REBUILD_TIME && S.score >= C.FENCE_REBUILD_COST) {
      S.score -= C.FENCE_REBUILD_COST;
      S.fence = {
        hp: C.FENCE_MAX_HP, maxHp: C.FENCE_MAX_HP,
        lastDamageTime: -999, regenTimer: C.FENCE_REGEN_INTERVAL
      };
      S.fenceDownT = 0;
      updateHUD();
      beep(660, 0.2, 'triangle', 0.06);
    }
  } else {
    S.fenceDownT = 0;
  }

  if (S.fence2Unlocked && !S.fence2) {
    S.fence2DownT = (S.fence2DownT || 0) + dt;
    if (S.fence2DownT >= C.FENCE_REBUILD_TIME && S.score >= C.FENCE_REBUILD_COST) {
      S.score -= C.FENCE_REBUILD_COST;
      S.fence2 = {
        hp: C.FENCE_MAX_HP * C.FENCE2_HP_MULT, maxHp: C.FENCE_MAX_HP * C.FENCE2_HP_MULT,
        lastDamageTime: -999, regenTimer: C.FENCE_REGEN_INTERVAL
      };
      S.fence2DownT = 0;
      updateHUD();
      beep(600, 0.2, 'triangle', 0.06);
    }
  } else {
    S.fence2DownT = 0;
  }
}

// Bấm nút tăng tốc. Trả về true nếu cú chạm nằm trên nút (để không phóng drone).
function speedCost() {
  return C.SPEED_UPGRADE_COST + C.UPGRADE_PRICE_STEP * (S.speedLevel || 0);
}

function speedNeed() {
  return speedCost() + (C.SPEED_UPGRADE_NEED - C.SPEED_UPGRADE_COST);
}

function dmgCost() {
  return C.DMG_UPGRADE_COST + C.UPGRADE_PRICE_STEP * (S.dmgLevel || 0);
}

function dmgNeed() {
  return dmgCost() + (C.DMG_UPGRADE_NEED - C.DMG_UPGRADE_COST);
}

function tryBuySpeed(x, y) {
  const b = { x: C.SPEED_BTN_X, y: C.SPEED_BTN_Y, w: C.SPEED_BTN_W, h: C.SPEED_BTN_H };
  if (x < b.x || x > b.x + b.w || y < b.y || y > b.y + b.h) return false;
  if ((S.speedLevel || 0) >= C.SPEED_UPGRADE_CAP) {
    beep(140, 0.1, 'square', 0.03);
    return true;
  }
  if (S.score >= speedNeed()) {
    S.score -= speedCost();
    S.speedLevel = (S.speedLevel || 0) + 1;
    updateHUD();
    beep(900, 0.15, 'triangle', 0.06);
  } else {
    beep(140, 0.1, 'square', 0.03);
  }
  return true;
}



function drawSpeedButton(c) {
  const b = { x: C.SPEED_BTN_X, y: C.SPEED_BTN_Y, w: C.SPEED_BTN_W, h: C.SPEED_BTN_H };
  const lv = S.speedLevel || 0;
  const maxed = lv >= C.SPEED_UPGRADE_CAP;
  const can = !maxed && S.score >= speedNeed();
  const n = nightLevel();
  c.save();
  c.shadowColor = can ? '#ffd54f' : '#7fb3d5';
  c.shadowBlur = can ? 8 + 14 * n : 4 + 10 * n;
  c.fillStyle = can ? 'rgba(255,213,79,' + (0.18 + 0.12 * n) + ')' : 'rgba(8,18,28,' + (0.72 + 0.2 * n) + ')';
  c.strokeStyle = can ? '#ffd54f' : 'rgba(150,190,215,' + (0.4 + 0.5 * n) + ')';
  c.lineWidth = 1.5 + n;
  roundRect(c, b.x, b.y, b.w, b.h, 8);
  c.fill();
  c.stroke();
  c.shadowBlur = 0;
  c.textAlign = 'left';
  c.fillStyle = can ? '#ffe082' : (n > 0.3 ? '#c5dbe8' : '#7fa8c0');
  c.font = 'bold 11px sans-serif';
  c.fillText('TĂNG TỐC DRONE (Lv ' + lv + '/' + C.SPEED_UPGRADE_CAP + ')', b.x + 10, b.y + 15);
  c.font = 'bold 10px sans-serif';
  const line = maxed ? 'ĐÃ ĐẠT MAX' : can ? 'Bấm: -' + speedCost() + ' điểm' : 'Cần ' + speedNeed() + ' điểm';
  c.fillText(line, b.x + 10, b.y + 29);
  c.restore();
}




// Hệ số sát thương nổ của drone ta (chỉ áp dụng cho drone ta)
function playerDmgMult() {
  return Math.pow(C.DMG_UPGRADE_MULT, Math.min(S.dmgLevel || 0, C.DMG_UPGRADE_CAP));
}


function tryBuyDamage(x, y) {
  const b = { x: C.DMG_BTN_X, y: C.DMG_BTN_Y, w: C.DMG_BTN_W, h: C.DMG_BTN_H };
  if (x < b.x || x > b.x + b.w || y < b.y || y > b.y + b.h) return false;
  if ((S.dmgLevel || 0) >= C.DMG_UPGRADE_CAP) {
    beep(140, 0.1, 'square', 0.03);
    return true;
  }
  if (S.score >= dmgNeed()) {
    S.score -= dmgCost();
    S.dmgLevel = (S.dmgLevel || 0) + 1;
    updateHUD();
    beep(980, 0.15, 'triangle', 0.06);
  } else {
    beep(140, 0.1, 'square', 0.03);
  }
  return true;
}



function drawDamageButton(c) {
  const b = { x: C.DMG_BTN_X, y: C.DMG_BTN_Y, w: C.DMG_BTN_W, h: C.DMG_BTN_H };
  const lv = S.dmgLevel || 0;
  const maxed = lv >= C.DMG_UPGRADE_CAP;
  const can = !maxed && S.score >= dmgNeed();
  const n = nightLevel();
  c.save();
  c.shadowColor = can ? '#ff5252' : '#7fb3d5';
  c.shadowBlur = can ? 8 + 14 * n : 4 + 10 * n;
  c.fillStyle = can ? 'rgba(255,82,82,' + (0.18 + 0.12 * n) + ')' : 'rgba(8,18,28,' + (0.72 + 0.2 * n) + ')';
  c.strokeStyle = can ? '#ff5252' : 'rgba(150,190,215,' + (0.4 + 0.5 * n) + ')';
  c.lineWidth = 1.5 + n;
  roundRect(c, b.x, b.y, b.w, b.h, 8);
  c.fill();
  c.stroke();
  c.shadowBlur = 0;
  c.textAlign = 'left';
  c.fillStyle = can ? '#ffab91' : (n > 0.3 ? '#c5dbe8' : '#7fa8c0');
  c.font = 'bold 11px sans-serif';
  c.fillText('TĂNG DAMAGE (Lv ' + lv + '/' + C.DMG_UPGRADE_CAP + ')', b.x + 10, b.y + 15);
  c.font = 'bold 10px sans-serif';
  const line = maxed ? 'ĐÃ ĐẠT MAX' : can ? 'Bấm: -' + dmgCost() + ' điểm' : 'Cần ' + dmgNeed() + ' điểm';
  c.fillText(line, b.x + 10, b.y + 29);
  c.restore();
}




function roundRect(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.lineTo(x + w - r, y);
  c.quadraticCurveTo(x + w, y, x + w, y + r);
  c.lineTo(x + w, y + h - r);
  c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  c.lineTo(x + r, y + h);
  c.quadraticCurveTo(x, y + h, x, y + h - r);
  c.lineTo(x, y + r);
  c.quadraticCurveTo(x, y, x + r, y);
  c.closePath();
}

const CAMO = (function () {
  const a = [];
  for (let i = 0; i < 70; i++) a.push({ x: (i * 137) % W, y: (i * 89) % H, r: 16 + (i * 31) % 34, k: i % 3 });
  return a;
})();

function paintCityLayers(c) {
  c.fillStyle = '#4b5634';
  c.fillRect(0, 0, W, H);
  for (let i = 0; i < CAMO.length; i++) {
    const b = CAMO[i];
    c.globalAlpha = 0.35;
    c.fillStyle = b.k === 0 ? '#3e4829' : b.k === 1 ? '#5d6a40' : '#6b5d3c';
    c.beginPath();
    c.ellipse(b.x, b.y, b.r, b.r * 0.6, 0.4 * b.k, 0, Math.PI * 2);
    c.fill();
  }
  c.globalAlpha = 1;

  c.fillStyle = '#2e3122';
  for (let y = 0; y < H; y += 90) c.fillRect(0, y, W, 10);
  for (let x = 0; x < W; x += 90) c.fillRect(x, 0, 10, H);
  c.strokeStyle = 'rgba(220,210,150,0.3)';
  c.lineWidth = 2;
  c.setLineDash([12, 12]);
  for (let y = 45; y < H; y += 90) {
    c.beginPath();
    c.moveTo(0, y);
    c.lineTo(W, y);
    c.stroke();
  }
  c.setLineDash([]);

  for (let i = 0; i < S.buildings.length; i++) {
    const b = S.buildings[i];
    c.fillStyle = 'rgba(0,0,0,0.35)';
    c.fillRect(b.x + 4, b.y + 4, b.w, b.h);
    c.fillStyle = '#6a6b66';
    c.fillRect(b.x, b.y, b.w, b.h);
    c.strokeStyle = '#3f403c';
    c.lineWidth = 2;
    c.strokeRect(b.x, b.y, b.w, b.h);
    c.fillStyle = '#55564f';
    c.fillRect(b.x + 6, b.y + 6, b.w - 12, b.h - 12);
  }

  for (let i = 0; i < S.cityProps.length; i++) {
    const p = S.cityProps[i];
    c.fillStyle = 'rgba(60,58,50,0.7)';
    c.fillRect(p.x, p.y, p.size, p.size * 0.5);
  }

  const vg = c.createRadialGradient(CENTER.x, CENTER.y, 200, CENTER.x, CENTER.y, 620);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(0,0,0,0.55)');
  c.fillStyle = vg;
  c.fillRect(0, 0, W, H);
}

// Vẽ nền một lần vào canvas ẩn, các khung sau chỉ copy ảnh
function drawCityBackground(c) {
  if (!S.bgCanvas) {
    const cv = document.createElement('canvas');
    cv.width = W;
    cv.height = H;
    paintCityLayers(cv.getContext('2d'));
    S.bgCanvas = cv;
  }
  c.drawImage(S.bgCanvas, 0, 0);
}



function drawBase(c) {
  const x = S.base.x, y = S.base.y, r = S.base.r;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fillStyle = '#4a5a36';
  c.fill();
  c.strokeStyle = '#b9b68a';
  c.lineWidth = 3;
  c.stroke();

  c.fillStyle = '#2f3826';
  c.fillRect(x - r * 0.4, y - r * 0.4, r * 0.8, r * 0.8);
  c.strokeStyle = '#c9c28a';
  c.lineWidth = 1.5;
  c.strokeRect(x - r * 0.4, y - r * 0.4, r * 0.8, r * 0.8);

  const hpRatio = Math.max(0, S.baseHP / S.baseMaxHp);
  const barW = 90, barH = 6;
  const bx = x - barW / 2, by = y + r + 12;
  c.fillStyle = '#2b2b2b';
  c.fillRect(bx - 1, by - 1, barW + 2, barH + 2);
  c.fillStyle = hpRatio > 0.5 ? '#8fa35a' : hpRatio > 0.25 ? '#d9a441' : '#c0392b';
  c.fillRect(bx, by, barW * hpRatio, barH);
}


function drawFence(c) {
  const drawF = function (f, R, col, pulseOff) {
    if (!f || f.hp <= 0) return;
    const hpRatio = f.hp / f.maxHp;
    const recentlyHit = (S.time - f.lastDamageTime) < 0.3;
    const pulse = 0.5 + 0.5 * Math.sin(S.time * 4 + pulseOff);
    c.save();
    c.globalAlpha = recentlyHit ? 1 : 0.5 + pulse * 0.2;
    c.beginPath();
    c.arc(S.base.x, S.base.y, R, 0, Math.PI * 2);
    c.strokeStyle = recentlyHit ? '#c0392b' : col;
    c.lineWidth = 6;
    c.stroke();

    const a0 = -Math.PI / 2 - Math.PI * 0.65;
    const a1 = -Math.PI / 2 + Math.PI * 0.65;
    c.globalAlpha = 1;
    c.beginPath();
    c.arc(S.base.x, S.base.y, R + 8, a0, a0 + (a1 - a0) * hpRatio);
    c.strokeStyle = hpRatio > 0.5 ? '#8fa35a' : hpRatio > 0.25 ? '#d9a441' : '#c0392b';
    c.lineWidth = 4;
    c.lineCap = 'butt';
    c.stroke();
    c.restore();
  };
  drawF(S.fence2, fenceRadius('fence2'), '#c2b47a', 1);
  drawF(S.fence, fenceRadius('fence'), '#9fb06a', 0);
}


function drawAimMarker(c) {
  if (!S.aimMarker) return;
  const t = S.aimMarker.life / S.aimMarker.maxLife;
  const r = C.DRONE_EXPLODE_RADIUS;
  const x = S.aimMarker.x, y = S.aimMarker.y;
  c.save();
  c.globalAlpha = t;
  c.fillStyle = 'rgba(255,60,60,0.08)';
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = 'rgba(255,70,70,0.95)';
  c.lineWidth = 2;
  c.setLineDash([8, 6]);
  c.lineDashOffset = -S.time * 30;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.stroke();
  c.setLineDash([]);
  c.strokeStyle = 'rgba(255,255,255,0.8)';
  c.lineWidth = 1.5;
  c.beginPath();
  c.moveTo(x - 8, y); c.lineTo(x + 8, y);
  c.moveTo(x, y - 8); c.lineTo(x, y + 8);
  c.stroke();
  c.restore();
}

function drawDodgeIndicator(c) {
  if (!S.dodgeUnlocked && !S.bulletDodgeUnlocked) return;
  const pulse = 0.5 + 0.5 * Math.sin(S.time * 5);
  c.save();
  if (S.bulletDodgeUnlocked) {
    c.beginPath();
    c.arc(S.base.x, S.base.y, S.base.r + 20, 0, Math.PI * 2);
    c.strokeStyle = 'rgba(0,255,200,' + (0.18 + pulse * 0.12) + ')';
    c.lineWidth = 1.5;
    c.setLineDash([2, 8]);
    c.lineDashOffset = -S.time * 8;
    c.stroke();
  }
  if (S.dodgeUnlocked) {
    c.beginPath();
    c.arc(S.base.x, S.base.y, S.base.r + 14, 0, Math.PI * 2);
    c.strokeStyle = 'rgba(255,213,79,' + (0.2 + pulse * 0.15) + ')';
    c.lineWidth = 2;
    c.setLineDash([4, 6]);
    c.lineDashOffset = S.time * 12;
    c.stroke();
  }
  c.setLineDash([]);
  c.restore();
}

function drawHeli(c, e) {
  c.save();
  c.translate(e.x, e.y);
  c.rotate(e.angle);
  c.fillStyle = '#2f3a2c';
  c.fillRect(-22, -2, 14, 4);
  c.beginPath();
  c.ellipse(0, 0, 12, 8, 0, 0, Math.PI * 2);
  c.fillStyle = '#3f4a3a';
  c.fill();
  c.strokeStyle = 'rgba(0,0,0,0.6)';
  c.lineWidth = 1.5;
  c.stroke();
  c.beginPath();
  c.ellipse(6, 0, 4, 5, 0, 0, Math.PI * 2);
  c.fillStyle = '#8fa3ad';
  c.fill();
  c.restore();

  c.save();
  c.translate(e.x, e.y);
  c.rotate(e.rotorPhase);
  c.strokeStyle = 'rgba(217,217,200,0.8)';
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(-26, 0); c.lineTo(26, 0);
  c.stroke();
  c.restore();

  const hpRatio = Math.max(0, e.hp / e.maxHp);
  if (hpRatio < 1) {
    c.fillStyle = 'rgba(0,0,0,0.5)';
    c.fillRect(e.x - 16, e.y - 26, 32, 3);
    c.fillStyle = '#c0392b';
    c.fillRect(e.x - 16, e.y - 26, 32 * hpRatio, 3);
  }
}


function drawTank(c, e) {
  const ang = Math.atan2(S.base.y - e.y, S.base.x - e.x);
  c.save();
  c.translate(e.x, e.y);
  c.rotate(ang);

  c.fillStyle = '#1f2220';
  c.fillRect(-e.r - 4, -e.r + 2, e.r * 2 + 8, 6);
  c.fillRect(-e.r - 4, e.r - 8, e.r * 2 + 8, 6);

  c.fillStyle = '#4f5340';
  c.fillRect(-e.r, -e.r + 4, e.r * 2, e.r * 2 - 8);
  c.strokeStyle = 'rgba(0,0,0,0.7)';
  c.lineWidth = 2;
  c.strokeRect(-e.r, -e.r + 4, e.r * 2, e.r * 2 - 8);

  c.fillStyle = '#1c1f1a';
  c.fillRect(0, -3, e.r + 10, 6);

  c.beginPath();
  c.arc(0, 0, e.r * 0.45, 0, Math.PI * 2);
  c.fillStyle = '#5f6650';
  c.fill();
  c.stroke();
  c.restore();

  const hpRatio = Math.max(0, e.hp / e.maxHp);
  c.fillStyle = 'rgba(0,0,0,0.5)';
  c.fillRect(e.x - e.r, e.y - e.r - 8, e.r * 2, 3);
  c.fillStyle = '#c0392b';
  c.fillRect(e.x - e.r, e.y - e.r - 8, e.r * 2 * hpRatio, 3);
}


function drawPatrol(c, e) {
  const wp = PATROL_ROUTE[e.routeIdx];
  const ang = Math.atan2(wp.y - e.y, wp.x - e.x);
  c.save();
  c.translate(e.x, e.y);
  c.rotate(ang);

  // Bánh xe
  c.fillStyle = '#1c1f1a';
  c.fillRect(-16, -18, 10, 5);
  c.fillRect(6, -18, 10, 5);
  c.fillRect(-16, 13, 10, 5);
  c.fillRect(6, 13, 10, 5);

  // Thân rằn ri
  roundRect(c, -20, -13, 40, 26, 4);
  c.fillStyle = '#5b5a3c';
  c.fill();
  c.strokeStyle = '#1c1f1a';
  c.lineWidth = 1.2;
  c.stroke();
  c.globalAlpha = 0.75;
  c.fillStyle = '#3e4a2e'; c.fillRect(-12, -7, 6, 4); c.fillRect(10, -8, 5, 3);
  c.fillStyle = '#2e3122'; c.fillRect(4, 3, 7, 4);
  c.fillStyle = '#6e5c3e'; c.fillRect(-4, 6, 5, 3);
  c.globalAlpha = 1;

  // Kính chắn gió
  c.fillStyle = '#2a3340';
  c.fillRect(12, -9, 6, 18);
  c.fillStyle = '#55707d';
  c.fillRect(13, -7, 2, 14);

  // Nòng pháo
  c.fillStyle = '#1c1f1a';
  c.fillRect(4, -2, 16, 4);
  c.fillRect(18, -3, 2, 6);

  // Tháp pháo và nắp
  c.beginPath();
  c.arc(-2, 0, 8, 0, Math.PI * 2);
  c.fillStyle = '#4a4f3c';
  c.fill();
  c.stroke();
  c.beginPath();
  c.arc(-2, -3, 2.2, 0, Math.PI * 2);
  c.fillStyle = '#2c2f26';
  c.fill();

  // Ăng-ten
  c.beginPath();
  c.moveTo(-14, -10);
  c.lineTo(-18, -22);
  c.strokeStyle = '#1c1f1a';
  c.lineWidth = 1;
  c.stroke();
  c.restore();

  const hpRatio = Math.max(0, e.hp / e.maxHp);
  if (hpRatio < 1) {
    c.fillStyle = 'rgba(0,0,0,0.5)';
    c.fillRect(e.x - e.r, e.y - e.r - 8, e.r * 2, 3);
    c.fillStyle = '#c0392b';
    c.fillRect(e.x - e.r, e.y - e.r - 8, e.r * 2 * hpRatio, 3);
  }
}

const MIL_COLOR = { grunt: '#6d5f3a', tank: '#4f5340', sniper: '#3e4a3a', jammer: '#5e6e7a', patrol: '#7a6f4f' };

function drawEnemy(c, e) {
  if (e.isEnemyDrone) { drawEnemyDrone(c, e); return; }
  if (e.isHeli) { drawHeli(c, e); return; }
  if (e.isFlamer) { drawFlamer(c, e); return; }
  if (e.isRadar) { drawRadar(c, e); return; }
  if (e.type === 'tank') { drawTank(c, e); return; }
  if (e.type === 'patrol') { drawPatrol(c, e); return; }

  const col = MIL_COLOR[e.type] || '#6d5f3a';
  c.beginPath();
  c.arc(e.x, e.y, e.r, 0, Math.PI * 2);
  c.fillStyle = col;
  c.fill();
  c.strokeStyle = 'rgba(0,0,0,0.6)';
  c.lineWidth = 2;
  c.stroke();

  if (e.type === 'sniper') {
    c.beginPath();
    c.arc(e.x, e.y, e.r * 0.3, 0, Math.PI * 2);
    c.fillStyle = '#1c201a';
    c.fill();
  } else if (e.type === 'jammer') {
    c.strokeStyle = '#c7d3d9';
    c.lineWidth = 1.2;
    for (let i = 1; i <= 2; i++) {
      c.beginPath();
      c.arc(e.x, e.y, e.r * 0.3 * i, 0, Math.PI * 2);
      c.stroke();
    }
  } else if (e.type === 'patrol') {
    c.fillStyle = '#4a4330';
    c.fillRect(e.x - e.r * 0.5, e.y - e.r * 0.5, e.r, e.r);
  } else {
    const ang = Math.atan2(S.base.y - e.y, S.base.x - e.x);
    c.beginPath();
    c.arc(e.x + Math.cos(ang) * e.r * 0.4, e.y + Math.sin(ang) * e.r * 0.4, e.r * 0.3, 0, Math.PI * 2);
    c.fillStyle = '#2a2e24';
    c.fill();
  }

  const hpRatio = Math.max(0, e.hp / e.maxHp);
  if (hpRatio < 1) {
    c.fillStyle = 'rgba(0,0,0,0.5)';
    c.fillRect(e.x - e.r, e.y - e.r - 8, e.r * 2, 3);
    c.fillStyle = '#c0392b';
    c.fillRect(e.x - e.r, e.y - e.r - 8, e.r * 2 * hpRatio, 3);
  }
}


// Vẽ cánh quạt đang quay
function drawRotors(c, corners, phase, rotorR, spinLen, spinColor) {
  for (let k = 0; k < corners.length; k++) {
    const rx = corners[k][0], ry = corners[k][1];
    c.beginPath();
    c.arc(rx, ry, rotorR, 0, Math.PI * 2);
    c.fillStyle = 'rgba(255,255,255,0.18)';
    c.fill();
    c.strokeStyle = spinColor;
    c.lineWidth = 1.2;
    c.beginPath();
    c.moveTo(rx + Math.cos(phase) * spinLen, ry + Math.sin(phase) * spinLen);
    c.lineTo(rx - Math.cos(phase) * spinLen, ry - Math.sin(phase) * spinLen);
    c.stroke();
  }
}

function drawEnemyDrone(c, e) {
  const trailRgb = e.elite ? '216,163,26' : '181,69,47';
  for (let i = 0; i < e.trail.length; i++) {
    const t = e.trail[i];
    if (t.life <= 0) continue;
    const alpha = t.life / 0.45;
    c.beginPath();
    c.arc(t.x, t.y, 2.5 * alpha * (e.elite ? 1.4 : 1), 0, Math.PI * 2);
    c.fillStyle = 'rgba(' + trailRgb + ',' + (alpha * 0.5) + ')';
    c.fill();
  }

  const col = e.elite ? '#d8a31a' : '#b5452f';
  c.save();
  c.translate(e.x, e.y);
  c.rotate(e.angle);
  if (e.elite) c.scale(1.35, 1.35);

  c.strokeStyle = col;
  c.lineWidth = 1.5;
  c.beginPath();
  c.moveTo(-3, -3); c.lineTo(-6, -7);
  c.moveTo(-3, 3);  c.lineTo(-6, 7);
  c.moveTo(3, -3);  c.lineTo(6, -6);
  c.moveTo(3, 3);   c.lineTo(6, 6);
  c.stroke();

  c.beginPath();
  c.moveTo(9, 0); c.lineTo(3, -4); c.lineTo(-5, -4);
  c.lineTo(-8, 0); c.lineTo(-5, 4); c.lineTo(3, 4);
  c.closePath();
  c.fillStyle = col;
  c.fill();
  c.strokeStyle = '#2a1410';
  c.lineWidth = 1.2;
  c.stroke();

  if (e.elite) {
    c.fillStyle = '#7a1f12';
    c.fillRect(-2, -1.5, 8, 3);
  }

  drawRotors(c, [[-6, -7], [-6, 7], [6, -6], [6, 6]], e.rotorPhase, 2.8, 2.6, 'rgba(240,220,210,0.9)');
  c.restore();

  if (e.elite) {
    c.beginPath();
    c.arc(e.x, e.y, e.r + 6, 0, Math.PI * 2);
    c.strokeStyle = 'rgba(216,163,26,0.75)';
    c.lineWidth = 1.5;
    c.setLineDash([4, 4]);
    c.stroke();
    c.setLineDash([]);
  }

  const hpRatio = Math.max(0, e.hp / e.maxHp);
  if (hpRatio < 1) {
    c.fillStyle = 'rgba(0,0,0,0.5)';
    c.fillRect(e.x - e.r - 2, e.y - e.r - 10, e.r * 2 + 4, 3);
    c.fillStyle = '#c0392b';
    c.fillRect(e.x - e.r - 2, e.y - e.r - 10, (e.r * 2 + 4) * hpRatio, 3);
  }
}



function drawDrone(c, d) {
  for (let i = 0; i < d.trail.length; i++) {
    const t = d.trail[i];
    if (t.life <= 0) continue;
    const alpha = t.life / 0.5;
    c.beginPath();
    c.arc(t.x, t.y, 3 * alpha, 0, Math.PI * 2);
    c.fillStyle = d.jammed
      ? 'rgba(138,127,176,' + (alpha * 0.5) + ')'
      : d.isElite ? 'rgba(214,194,90,' + (alpha * 0.55) + ')'
      : 'rgba(167,182,122,' + (alpha * 0.4) + ')';
    c.fill();
  }

  c.beginPath();
  c.arc(d.tx, d.ty, 4, 0, Math.PI * 2);
  c.strokeStyle = 'rgba(167,182,122,0.5)';
  c.lineWidth = 1.5;
  c.stroke();

  c.save();
  c.translate(d.x, d.y);
  c.rotate(d.angle);
  const mainColor = d.hitFlash > 0 ? '#ffffff' : (d.jammed ? '#8a7fb0' : d.isElite ? '#d6c25a' : '#a7b67a');

  c.strokeStyle = mainColor;
  c.lineWidth = 1.5;
  c.beginPath();
  c.moveTo(-3, -3); c.lineTo(-7, -8);
  c.moveTo(-3, 3);  c.lineTo(-7, 8);
  c.moveTo(4, -3);  c.lineTo(7, -7);
  c.moveTo(4, 3);   c.lineTo(7, 7);
  c.stroke();

  c.beginPath();
  c.moveTo(10, 0); c.lineTo(4, -4); c.lineTo(-6, -4);
  c.lineTo(-9, 0); c.lineTo(-6, 4); c.lineTo(4, 4);
  c.closePath();
  c.fillStyle = mainColor;
  c.fill();
  c.strokeStyle = '#1f241a';
  c.lineWidth = 1.2;
  c.stroke();

  drawRotors(c, [[-7, -8], [-7, 8], [7, -7], [7, 7]], d.rotorPhase, 3.2, 3, 'rgba(230,240,225,0.9)');

  if (d.isElite) {
    c.beginPath();
    c.arc(0, 0, 13, 0, Math.PI * 2);
    c.strokeStyle = 'rgba(214,194,90,0.7)';
    c.lineWidth = 1.5;
    c.stroke();
  }
  if (d.maxHp > 1) {
    c.fillStyle = 'rgba(0,0,0,0.6)';
    c.fillRect(-11, -20, 22, 3);
    c.fillStyle = '#d6c25a';
    c.fillRect(-11, -20, 22 * (d.hp / d.maxHp), 3);
  }
  c.restore();
}


// Tháp súng nhìn từ trên: đế tròn, bao cát quanh viền, bệ xoay, hai nòng và đèn đỏ
function drawTower(c, ob) {
  const cx = ob.x + ob.w / 2, cy = ob.y + ob.h / 2;
  const R = ob.w / 2;
  const ang = Math.atan2(S.base.y - cy, S.base.x - cx);

  c.beginPath();
  c.arc(cx, cy, R, 0, Math.PI * 2);
  c.fillStyle = '#4b4f44';
  c.fill();
  c.strokeStyle = 'rgba(0,0,0,0.6)';
  c.lineWidth = 2;
  c.stroke();

  for (let k = 0; k < 10; k++) {
    const a = (k / 10) * Math.PI * 2;
    c.beginPath();
    c.arc(cx + Math.cos(a) * R * 0.82, cy + Math.sin(a) * R * 0.82, R * 0.2, 0, Math.PI * 2);
    c.fillStyle = '#8a7550';
    c.fill();
    c.strokeStyle = 'rgba(0,0,0,0.4)';
    c.lineWidth = 1;
    c.stroke();
  }

  c.save();
  c.translate(cx, cy);
  c.rotate(ang);
  c.fillStyle = '#1f211d';
  c.fillRect(0, -R * 0.28, R * 0.95, R * 0.14);
  c.fillRect(0, R * 0.14, R * 0.95, R * 0.14);
  c.restore();

  c.beginPath();
  c.arc(cx, cy, R * 0.5, 0, Math.PI * 2);
  c.fillStyle = '#3a3f35';
  c.fill();
  c.strokeStyle = '#6b6f60';
  c.lineWidth = 1.5;
  c.stroke();

  c.beginPath();
  c.arc(cx, cy, R * 0.18, 0, Math.PI * 2);
  c.fillStyle = '#d64c3c';
  c.fill();

  // Tia lửa và loé nòng khi đang đánh hàng rào
  if (ob.flashT > 0 && ob.fireX !== undefined) {
    const a = Math.min(1, ob.flashT / 0.12);
    const tipX = cx + Math.cos(ang) * R * 0.95;
    const tipY = cy + Math.sin(ang) * R * 0.95;
    c.beginPath();
    c.moveTo(tipX, tipY);
    c.lineTo(ob.fireX, ob.fireY);
    c.strokeStyle = 'rgba(255,200,80,' + (0.8 * a) + ')';
    c.lineWidth = 2;
    c.stroke();
    c.beginPath();
    c.arc(tipX, tipY, 4 + 3 * a, 0, Math.PI * 2);
    c.fillStyle = 'rgba(255,235,150,' + a + ')';
    c.fill();
    c.beginPath();
    c.arc(ob.fireX, ob.fireY, 3 + 3 * a, 0, Math.PI * 2);
    c.fillStyle = 'rgba(255,220,120,' + (0.9 * a) + ')';
    c.fill();
  }
}



function drawObstacle(c, ob) {
  if (ob.owner === 'enemy') {
    c.save();
    c.globalAlpha = ob.building ? 0.6 : 1;

    if (ob.kind === 'tower') {
      drawTower(c, ob);
    } else {
      const cx = ob.x + ob.w / 2, cy = ob.y + ob.h / 2;
      const R = ob.w / 2;
      c.beginPath();
      c.arc(cx + 2, cy + 3, R, 0, Math.PI * 2);
      c.fillStyle = 'rgba(0,0,0,0.5)';
      c.fill();
      c.beginPath();
      c.arc(cx, cy, R, 0, Math.PI * 2);
      c.fillStyle = '#8a7550';
      c.fill();
      c.strokeStyle = 'rgba(0,0,0,0.6)';
      c.lineWidth = 2;
      c.stroke();
      c.beginPath();
      c.arc(cx, cy, R * 0.55, 0, Math.PI * 2);
      c.strokeStyle = '#6e5c3e';
      c.lineWidth = 1.5;
      c.stroke();
    }

    const ratio = Math.max(0, ob.hp / ob.maxHp);
    c.fillStyle = 'rgba(0,0,0,0.6)';
    c.fillRect(ob.x, ob.y - 6, ob.w, 3);
    c.fillStyle = ob.building ? '#9fb06a' : '#d9a441';
    c.fillRect(ob.x, ob.y - 6, ob.w * ratio, 3);
    c.restore();
    return;
  }

  if (ob.hp <= 0) {
    c.fillStyle = '#4a4c46';
    c.fillRect(ob.x, ob.y, ob.w, ob.h);
    return;
  }
  c.fillStyle = 'rgba(0,0,0,0.5)';
  c.fillRect(ob.x + 3, ob.y + 3, ob.w, ob.h);
  c.fillStyle = '#6c6e68';
  c.fillRect(ob.x, ob.y, ob.w, ob.h);
  c.fillStyle = '#8a8c85';
  c.fillRect(ob.x, ob.y, ob.w, 3);
  c.fillStyle = '#55564f';
  for (let k = 1; k <= 2; k++) c.fillRect(ob.x + (ob.w * k) / 3 - 1, ob.y, 2, ob.h);
  c.strokeStyle = '#3f403c';
  c.lineWidth = 2;
  c.strokeRect(ob.x, ob.y, ob.w, ob.h);
}


function drawDronePanel(c) {
  const x0 = 16, y0 = H - 78;
  const panelW = 230, panelH = 62;
  c.fillStyle = 'rgba(8,18,28,0.72)';
  c.strokeStyle = 'rgba(167,182,122,0.35)';
  c.lineWidth = 1.5;
  roundRect(c, x0, y0, panelW, panelH, 8);
  c.fill();
  c.stroke();

  c.fillStyle = '#7fa8c0';
  c.font = 'bold 11px sans-serif';
  c.textAlign = 'left';
  c.fillText('DRONE', x0 + 12, y0 + 16);
  if (S.slotsUnlocked) {
    c.fillStyle = '#ffd54f';
    c.font = 'bold 10px sans-serif';
    c.fillText('+2', x0 + 58, y0 + 16);
  }
  if (S.bulletDodgeUnlocked) {
    c.fillStyle = '#00ffc8';
    c.font = 'bold 10px sans-serif';
    c.fillText('NÉ ĐẠN', x0 + 76, y0 + 16);
  }
  if (S.dodgeUnlocked) {
    c.fillStyle = '#a7b67a';
    c.font = 'bold 10px sans-serif';
    c.fillText('LÁCH', x0 + (S.bulletDodgeUnlocked ? 118 : 76), y0 + 16);
  }

  const avail = Math.floor(S.dronesAvailable);
  c.fillStyle = '#a7b67a';
  c.font = 'bold 20px sans-serif';
  c.fillText(String(avail), x0 + 12, y0 + 40);
  c.fillStyle = '#5c7f95';
  c.font = 'bold 13px sans-serif';
  c.fillText('/ ' + S.droneMax, x0 + 12 + c.measureText(String(avail)).width + 6, y0 + 40);

  const dotsX = x0 + 92, dotsY = y0 + 24;
  for (let i = 0; i < S.droneMax; i++) {
    const col = i % 4, row = Math.floor(i / 4);
    const cx = dotsX + col * 16, cy = dotsY + row * 14;
    c.beginPath();
    c.arc(cx, cy, 5, 0, Math.PI * 2);
    if (i < avail) {
      c.fillStyle = '#a7b67a';
      c.shadowColor = '#a7b67a';
      c.shadowBlur = 8;
      c.fill();
      c.shadowBlur = 0;
    } else {
      c.fillStyle = 'rgba(167,182,122,0.15)';
      c.fill();
    }
  }

  const barX = x0 + 12, barY = y0 + 48;
  const barW = panelW - 24, barH = 6;
  c.fillStyle = 'rgba(255,255,255,0.08)';
  roundRect(c, barX, barY, barW, barH, 3);
  c.fill();
  const ratio = S.dronesAvailable >= S.droneMax ? 1 : Math.min(1, S.droneRegen / C.DRONE_REGEN_TIME);
  if (ratio > 0) {
    c.fillStyle = S.dronesAvailable >= S.droneMax ? '#4caf50' : '#a7b67a';
    roundRect(c, barX, barY, barW * ratio, barH, 3);
    c.fill();
  }

  if (S.dronesAvailable < 1) {
    const cost = C.EMERGENCY_ELITE_COST;
    const canBuy = S.score >= cost;
    c.fillStyle = canBuy ? '#ffd54f' : 'rgba(255,213,79,0.35)';
    c.font = 'bold 10px sans-serif';
    c.textAlign = 'left';
    c.fillText(canBuy ? '! BẤM ĐỂ MUA ELITE (' + cost + 'đ)' : 'CẦN ' + cost + ' ĐIỂM', x0 + 12, y0 - 6);
  }
}

function drawDebugMsg(c) {
  if (!S.dbgMsg || S.dbgMsgT <= 0) return;
  c.save();
  c.font = 'bold 14px sans-serif';
  c.textAlign = 'center';
  c.fillStyle = 'rgba(0,0,0,0.7)';
  c.fillRect(W / 2 - 170, 8, 340, 26);
  c.fillStyle = '#ff5252';
  c.fillText(S.dbgMsg, W / 2, 26);
  c.restore();
}

// ============================================================
// HIỆU ỨNG: BÓNG, NGÀY/ĐÊM, LỬA VÀ KHÓI
// ============================================================
function makeFlamer(x, y, hpScale) {
  return {
    x: x, y: y, type: 'flamer', isFlamer: true, r: C.FLAMER_R,
    hp: C.FLAMER_HP * hpScale, maxHp: C.FLAMER_HP * hpScale,
    shield: C.FLAMER_SHIELD_HITS,
    speed: C.FLAMER_SPEED + S.wave * 0.2,
    color: '#5b6038', dead: false,
    scoreValue: C.FLAMER_SCORE,
    canShoot: false, shootCooldown: 999, shootRange: 0,
    flameT: 0, blockT: 0, pauseLeft: 0, buildLeft: 0,
    state: 'advance', tx: S.base.x, ty: S.base.y
  };
}

function makeRadar(x, y, hpScale) {
  return {
    x: x, y: y, type: 'radar', isRadar: true, r: C.RADAR_R,
    hp: C.RADAR_HP * hpScale, maxHp: C.RADAR_HP * hpScale,
    shield: 0, speed: 0, color: '#4f5340', dead: false,
    scoreValue: C.RADAR_SCORE,
    canShoot: false, shootCooldown: 999, shootRange: 0,
    isJammer: true, jamRadius: C.RADAR_JAM_RADIUS, jamStrength: C.RADAR_JAM_STRENGTH,
    missileT: C.RADAR_MISSILE_INTERVAL, rotorPhase: 0,
    blockT: 0, pauseLeft: 0, buildLeft: 0,
    state: 'wander', tx: x, ty: y
  };
}

function spawnEdgePos() {
  const side = Math.floor(Math.random() * 4);
  const pad = 30;
  if (side === 0) return { x: Math.random() * W, y: -pad };
  if (side === 1) return { x: W + pad, y: Math.random() * H };
  if (side === 2) return { x: Math.random() * W, y: H + pad };
  return { x: -pad, y: Math.random() * H };
}

function nearestDrone(x, y) {
  let best = null, bd = Infinity;
  for (let i = 0; i < S.drones.length; i++) {
    const d = S.drones[i];
    if (d.dead) continue;
    const dd = Math.hypot(d.x - x, d.y - y);
    if (dd < bd) { bd = dd; best = d; }
  }
  return best;
}

// Sinh lính phun lửa (đợt 40, 60, ...) và radar (đợt 80, 100, ...), mỗi đợt một lần
function spawnSpecial() {
  if (!S.specialDone) S.specialDone = {};
  const w = S.wave;
  const hpScale = 1 + (w - 1) * 0.12;

  if (w >= C.FLAMER_WAVE_MIN && (w - C.FLAMER_WAVE_MIN) % C.FLAMER_WAVE_STEP === 0 && !S.specialDone['f' + w]) {
    S.specialDone['f' + w] = true;
    const p = spawnEdgePos();
    S.enemies.push(makeFlamer(p.x, p.y, hpScale));
    beep(90, 0.4, 'sawtooth', 0.06);
  }

  if (w >= C.RADAR_WAVE_MIN && (w - C.RADAR_WAVE_MIN) % C.RADAR_WAVE_STEP === 0 && !S.specialDone['r' + w]) {
    S.specialDone['r' + w] = true;
    const a = Math.random() * Math.PI * 2;
    const dist = fenceRadius('fence2') + 80;
    const x = Math.max(60, Math.min(W - 60, CENTER.x + Math.cos(a) * dist));
    const y = Math.max(60, Math.min(H - 60, CENTER.y + Math.sin(a) * dist));
    S.enemies.push(makeRadar(x, y, hpScale));
    beep(200, 0.4, 'square', 0.05);
  }
}

function spawnFlameParticles(e, ang) {
  for (let k = 0; k < 2; k++) {
    const a = ang + (Math.random() - 0.5) * 0.5;
    const sp = 120 + Math.random() * 120;
    S.particles.push({
      x: e.x + Math.cos(ang) * e.r,
      y: e.y + Math.sin(ang) * e.r,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp,
      life: 0.25 + Math.random() * 0.15,
      maxLife: 0.4,
      color: Math.random() < 0.5 ? '#ff7043' : '#ffd54f',
      size: 2 + Math.random() * 2
    });
  }
}

function updateFlamer(e, dt) {
  e.flameT = Math.max(0, e.flameT - dt);
  const dBase = Math.hypot(e.x - S.base.x, e.y - S.base.y);
  const angB = Math.atan2(S.base.y - e.y, S.base.x - e.x);
  let burning = false;

  // Thiêu hàng rào khi đứng sát vòng
  if (S.fence && S.fence.hp > 0 && fenceContact(dBase, fenceRadius('fence'), e.r)) {
    S.fence.hp -= C.FLAMER_FENCE_DPS * dt;
    S.fence.lastDamageTime = S.time;
    logFenceHit('fence', C.FLAMER_FENCE_DPS * dt, 'lính phun lửa');
    if (S.fence.hp <= 0) { S.fence.hp = 0; breakFence('fence'); }
    burning = true;
  }
  if (S.fence2 && S.fence2.hp > 0 && fenceContact(dBase, fenceRadius('fence2'), e.r)) {
    S.fence2.hp -= C.FLAMER_FENCE_DPS * dt;
    S.fence2.lastDamageTime = S.time;
    logFenceHit('fence2', C.FLAMER_FENCE_DPS * dt, 'lính phun lửa');
    if (S.fence2.hp <= 0) { S.fence2.hp = 0; breakFence('fence2'); }
    burning = true;
  }

  // Phun lửa vào căn cứ khi đủ gần
  if (dBase < C.FLAMER_RANGE + S.base.r) {
    hurtBase(C.FLAMER_BASE_DPS * dt, 'lính phun lửa');
    burning = true;
  }

  if (burning) {
    e.flameT = 0.15;
    spawnFlameParticles(e, angB);
  }

  // Tiến về căn cứ, đi vòng vật cản, dừng khi bị vòng hàng rào chặn
  if (dBase > S.base.r + e.r + 18) {
    const dirs = [angB, angB + 0.9, angB - 0.9];
    for (let k = 0; k < dirs.length; k++) {
      const tx = e.x + Math.cos(dirs[k]) * e.speed * dt;
      const ty = e.y + Math.sin(dirs[k]) * e.speed * dt;
      if (!hitObstacle(tx, ty, e.r) && !blockedByFence(e, tx, ty)) {
        e.x = tx;
        e.y = ty;
        break;
      }
    }
  }
}

function updateRadar(e, dt) {
  e.rotorPhase += dt * 2.2;
  e.missileT = (e.missileT || C.RADAR_MISSILE_INTERVAL) - dt;
  if (e.missileT <= 0) {
    e.missileT = C.RADAR_MISSILE_INTERVAL;
    const t = nearestDrone(e.x, e.y);
    if (t) {
      S.missiles.push({
        x: e.x, y: e.y,
        a: Math.atan2(t.y - e.y, t.x - e.x),
        life: C.RADAR_MISSILE_LIFE,
        dead: false, trail: []
      });
      beep(260, 0.12, 'square', 0.05);
    }
  }
}

function updateMissiles(dt) {
  for (let i = 0; i < S.missiles.length; i++) {
    const m = S.missiles[i];
    if (m.dead) continue;
    m.life -= dt;
    if (m.life <= 0) { m.dead = true; continue; }

    const t = nearestDrone(m.x, m.y);
    if (t) {
      let diff = Math.atan2(t.y - m.y, t.x - m.x) - m.a;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      const maxTurn = C.RADAR_MISSILE_TURN * dt;
      m.a += Math.max(-maxTurn, Math.min(maxTurn, diff));
    }
    m.x += Math.cos(m.a) * C.RADAR_MISSILE_SPEED * dt;
    m.y += Math.sin(m.a) * C.RADAR_MISSILE_SPEED * dt;

    m.trail.push({ x: m.x, y: m.y, life: 0.35 });
    if (m.trail.length > 10) m.trail.shift();
    for (let k = 0; k < m.trail.length; k++) m.trail[k].life -= dt;

    if (t && Math.hypot(t.x - m.x, t.y - m.y) < t.r + 8) {
      t.dead = true;
      m.dead = true;
      explode(m.x, m.y, 40, 0.6);
    }
    if (m.x < -120 || m.x > W + 120 || m.y < -120 || m.y > H + 120) m.dead = true;
  }
  S.missiles = S.missiles.filter(function (m) { return !m.dead; });
}

function drawFlamer(c, e) {
  const angB = Math.atan2(S.base.y - e.y, S.base.x - e.x);

  if (e.shield > 0) {
    c.beginPath();
    c.arc(e.x, e.y, e.r + 7, 0, Math.PI * 2);
    c.fillStyle = 'rgba(127,179,213,0.14)';
    c.fill();
    c.strokeStyle = 'rgba(127,179,213,0.9)';
    c.lineWidth = 2.5;
    c.setLineDash([8, 4]);
    c.stroke();
    c.setLineDash([]);
  }

  c.save();
  c.translate(e.x, e.y);
  c.rotate(angB);
  if (e.flameT > 0) {
    c.beginPath();
    c.moveTo(e.r, -5);
    c.quadraticCurveTo(e.r + 30, -16, e.r + 60, 0);
    c.quadraticCurveTo(e.r + 30, 16, e.r, 5);
    c.closePath();
    c.fillStyle = 'rgba(255,112,67,0.7)';
    c.fill();
    c.beginPath();
    c.moveTo(e.r, -2.5);
    c.quadraticCurveTo(e.r + 20, -8, e.r + 36, 0);
    c.quadraticCurveTo(e.r + 20, 8, e.r, 2.5);
    c.closePath();
    c.fillStyle = 'rgba(255,235,150,0.95)';
    c.fill();
  }
  c.fillStyle = '#8a3b2e';
  c.fillRect(-e.r + 2, -6, 9, 12);
  c.beginPath();
  c.arc(0, 0, e.r, 0, Math.PI * 2);
  c.fillStyle = e.color;
  c.fill();
  c.strokeStyle = 'rgba(0,0,0,0.6)';
  c.lineWidth = 1.5;
  c.stroke();
  c.beginPath();
  c.arc(2, 0, 5, 0, Math.PI * 2);
  c.fillStyle = '#3a3f2e';
  c.fill();
  c.stroke();
  c.strokeStyle = '#2a2e24';
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(e.r * 0.4, 0);
  c.lineTo(e.r + 4, 0);
  c.stroke();
  c.restore();

  for (let i = 0; i < e.shield; i++) {
    c.fillStyle = '#7fb3d5';
    c.fillRect(e.x - 6 + i * 8, e.y - e.r - 14, 6, 3);
  }
  const hpRatio = Math.max(0, e.hp / e.maxHp);
  c.fillStyle = 'rgba(0,0,0,0.5)';
  c.fillRect(e.x - e.r, e.y - e.r - 8, e.r * 2, 3);
  c.fillStyle = '#c0392b';
  c.fillRect(e.x - e.r, e.y - e.r - 8, e.r * 2 * hpRatio, 3);
}

function drawRadar(c, e) {
  c.beginPath();
  c.arc(e.x, e.y, C.RADAR_JAM_RADIUS, 0, Math.PI * 2);
  c.strokeStyle = 'rgba(127,179,213,0.22)';
  c.lineWidth = 1;
  c.setLineDash([4, 6]);
  c.stroke();
  c.setLineDash([]);

  c.save();
  c.translate(e.x, e.y);
  c.fillStyle = '#4f5340';
  c.fillRect(-18, -12, 36, 24);
  c.strokeStyle = 'rgba(0,0,0,0.6)';
  c.lineWidth = 1.5;
  c.strokeRect(-18, -12, 36, 24);
  c.fillStyle = '#2a3340';
  c.fillRect(10, -8, 6, 16);
  c.fillStyle = '#2c2f26';
  c.fillRect(-16, -20, 12, 4);
  c.fillRect(4, -20, 12, 4);
  c.fillStyle = '#d9d9c8';
  c.fillRect(-14, -19, 8, 2);
  c.fillRect(6, -19, 8, 2);

  c.save();
  c.translate(-4, 0);
  c.rotate(e.rotorPhase);
  c.beginPath();
  c.ellipse(0, 0, 8, 5, 0, 0, Math.PI * 2);
  c.fillStyle = '#aab7bd';
  c.fill();
  c.strokeStyle = '#1f211d';
  c.lineWidth = 0.8;
  c.stroke();
  c.restore();
  c.beginPath();
  c.arc(-4, 0, 2, 0, Math.PI * 2);
  c.fillStyle = '#2c2f26';
  c.fill();
  c.restore();

  const hpRatio = Math.max(0, e.hp / e.maxHp);
  c.fillStyle = 'rgba(0,0,0,0.5)';
  c.fillRect(e.x - e.r, e.y - e.r - 8, e.r * 2, 3);
  c.fillStyle = '#c0392b';
  c.fillRect(e.x - e.r, e.y - e.r - 8, e.r * 2 * hpRatio, 3);
}

function drawMissiles(c) {
  for (let i = 0; i < S.missiles.length; i++) {
    const m = S.missiles[i];
    for (let k = 0; k < m.trail.length; k++) {
      const t = m.trail[k];
      if (t.life <= 0) continue;
      c.beginPath();
      c.arc(t.x, t.y, 2.5, 0, Math.PI * 2);
      c.fillStyle = 'rgba(200,200,190,' + (t.life / 0.35 * 0.5) + ')';
      c.fill();
    }
    c.save();
    c.translate(m.x, m.y);
    c.rotate(m.a);
    c.beginPath();
    c.moveTo(8, 0);
    c.lineTo(-5, -3.5);
    c.lineTo(-5, 3.5);
    c.closePath();
    c.fillStyle = '#d9d9c8';
    c.fill();
    c.strokeStyle = '#2a1410';
    c.lineWidth = 1;
    c.stroke();
    c.fillStyle = '#ff7043';
    c.fillRect(-9, -1.5, 4, 3);
    c.restore();
  }
}

function nightLevel() {
  // Chu kỳ DAY_LENGTH giây: nửa đầu là ngày, nửa sau là đêm, chuyển sắc DAY_FADE giây
  const L = C.DAY_LENGTH, half = L / 2, f = C.DAY_FADE;
  const t = S.time % L;
  if (t < half - f) return 0;
  if (t < half) return (t - (half - f)) / f;
  if (t < L - f) return 1;
  return 1 - (t - (L - f)) / f;
}


function drawShadows(c) {
  c.fillStyle = 'rgba(0,0,0,0.28)';
  for (let i = 0; i < S.enemies.length; i++) {
    const e = S.enemies[i];
    if (e.dead) continue;
    const ox = e.isHeli ? 12 : 3;
    const oy = e.isHeli ? 16 : 4;
    const rx = e.isHeli ? 13 : e.r * 0.95;
    const ry = e.isHeli ? 9 : e.r * 0.85;
    c.beginPath();
    c.ellipse(e.x + ox, e.y + oy, rx, ry, 0, 0, Math.PI * 2);
    c.fill();
  }
  for (let i = 0; i < S.drones.length; i++) {
    const d = S.drones[i];
    if (d.dead) continue;
    c.beginPath();
    c.ellipse(d.x + 3, d.y + 5, d.r + 1, d.r * 0.85, 0, 0, Math.PI * 2);
    c.fill();
  }
}

const GLOW_CACHE = {};
function glowSprite(rgb) {
  if (!GLOW_CACHE[rgb]) {
    const cv = document.createElement('canvas');
    cv.width = 64;
    cv.height = 64;
    const g = cv.getContext('2d');
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(' + rgb + ',0.55)');
    gr.addColorStop(1, 'rgba(' + rgb + ',0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 64, 64);
    GLOW_CACHE[rgb] = cv;
  }
  return GLOW_CACHE[rgb];
}

function glowAt(c, x, y, r, rgb, a) {
  c.globalAlpha = a;
  c.drawImage(glowSprite(rgb), x - r, y - r, r * 2, r * 2);
  c.globalAlpha = 1;
}


// Lớp tối ban đêm, rồi các đơn vị phát sáng đè lên
function drawNightLayer(c) {
  const n = nightLevel();
  if (n <= 0.01) return;
  c.save();
  c.fillStyle = 'rgba(4,8,28,' + (C.NIGHT_MAX_DARK * n) + ')';
  c.fillRect(0, 0, W, H);
  c.globalCompositeOperation = 'lighter';

  for (let i = 0; i < S.enemies.length; i++) {
    const e = S.enemies[i];
    if (e.dead) continue;
    const rgb = e.isEnemyDrone ? '255,70,60' : e.isHeli ? '170,230,255' : '255,190,110';
    glowAt(c, e.x, e.y, e.r * 2.8, rgb, n);
  }
  for (let i = 0; i < S.drones.length; i++) {
    const d = S.drones[i];
    if (d.dead) continue;
    glowAt(c, d.x, d.y, d.isElite ? 26 : 18, '160,220,255', n);
  }
  for (let i = 0; i < S.bullets.length; i++) {
    const b = S.bullets[i];
    glowAt(c, b.x, b.y, 9, '255,200,80', n);
  }
  c.restore();
}

function spawnFire(x, y, radius) {
  S.fires.push({ x: x, y: y, r: Math.max(18, radius * 0.4), life: 2.2, max: 2.2, smokeT: 0 });
}

function pushSmoke(x, y, size, life, alpha) {
  S.smoke.push({
    x: x, y: y,
    vx: (Math.random() - 0.5) * 12,
    vy: -18 - Math.random() * 10,
    size: size, life: life, max: life, a: alpha
  });
}

// Cập nhật lửa, khói từ lửa và khói từ phương tiện hư hại
function updateSmokeFire(dt) {
  for (let i = 0; i < S.fires.length; i++) {
    const f = S.fires[i];
    f.life -= dt;
    f.smokeT -= dt;
    if (f.smokeT <= 0) {
      f.smokeT = 0.1;
      pushSmoke(f.x + (Math.random() - 0.5) * f.r * 0.5, f.y, 8 + Math.random() * 6, 3.0, 1);
    }
  }
  S.fires = S.fires.filter(function (f) { return f.life > 0; });

  for (let i = 0; i < S.enemies.length; i++) {
    const e = S.enemies[i];
    if (e.dead || e.isEnemyDrone) continue;
    const isVehicle = e.type === 'tank' || e.type === 'patrol' || e.isHeli;
    if (!isVehicle || e.hp / e.maxHp >= 0.5) continue;
    e.smokeT = (e.smokeT || 0) - dt;
    if (e.smokeT <= 0) {
      e.smokeT = 0.18;
      pushSmoke(e.x, e.y - 4, 6, 2.2, 0.6);
    }
  }

  for (let i = 0; i < S.smoke.length; i++) {
    const sm = S.smoke[i];
    sm.life -= dt;
    sm.x += sm.vx * dt;
    sm.y += sm.vy * dt;
    sm.size += dt * 6;
  }
  S.smoke = S.smoke.filter(function (sm) { return sm.life > 0; });
  if (S.smoke.length > 350) S.smoke = S.smoke.slice(-350);
}

function drawSmokeFire(c) {
  for (let i = 0; i < S.smoke.length; i++) {
    const sm = S.smoke[i];
    const t = sm.life / sm.max;
    c.beginPath();
    c.arc(sm.x, sm.y, sm.size, 0, Math.PI * 2);
    c.fillStyle = 'rgba(70,72,68,' + (0.5 * t * sm.a) + ')';
    c.fill();
  }

  for (let i = 0; i < S.fires.length; i++) {
    const f = S.fires[i];
    const t = f.life / f.max;
    const flick = 0.85 + 0.15 * Math.sin(S.time * 18 + f.x);
    const R = f.r * (0.5 + 0.5 * t) * flick;
    c.beginPath();
    c.arc(f.x, f.y - R * 0.2, R, 0, Math.PI * 2);
    c.fillStyle = 'rgba(255,100,30,' + (0.55 * t) + ')';
    c.fill();
    c.beginPath();
    c.arc(f.x, f.y - R * 0.25, R * 0.5, 0, Math.PI * 2);
    c.fillStyle = 'rgba(255,220,120,' + (0.7 * t) + ')';
    c.fill();
  }
}

function draw() {
  drawCityBackground(ctx);

  // Vùng gây nhiễu của jammer
  for (let i = 0; i < S.enemies.length; i++) {
    const e = S.enemies[i];
    if (e.dead || !e.isJammer) continue;
    const pulse = 0.5 + 0.5 * Math.sin(S.time * 6 + e.x);
    const r = e.jamRadius * (0.95 + pulse * 0.05);
    const jg = ctx.createRadialGradient(e.x, e.y, 10, e.x, e.y, r);
    jg.addColorStop(0, 'rgba(190,180,120,' + (0.14 + pulse * 0.06) + ')');
    jg.addColorStop(1, 'rgba(190,180,120,0)');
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
  drawShadows(ctx);
  for (let i = 0; i < S.enemies.length; i++) if (!S.enemies[i].dead) drawEnemy(ctx, S.enemies[i]);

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
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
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

  drawNightLayer(ctx);
  drawSmokeFire(ctx);
  drawMissiles(ctx);
  drawSpeedButton(ctx);
  drawDamageButton(ctx);
  drawDronePanel(ctx);

  if (S.bulletDodgeFlash > 0) {
    ctx.fillStyle = 'rgba(0,255,200,' + Math.min(0.25, S.bulletDodgeFlash * 0.12) + ')';
    ctx.fillRect(0, 0, W, H);
  }

  drawDebugMsg(ctx);
  if (S.paused) {
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 32px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('TẠM DỪNG', W / 2, H / 2);
  }
}

// ============================================================
// VÒNG LẶP CHÍNH
// ============================================================
function update(dt) {
  S.time += dt;
  if (S.dbgMsgT > 0) S.dbgMsgT -= dt;
  S.saveTimer = (S.saveTimer || 0) + dt;
  if (S.saveTimer >= SAVE_EVERY) {
    S.saveTimer = 0;
    saveGame();
  }

  if (S.aimMarker) {
    S.aimMarker.life -= dt;
    if (S.aimMarker.life <= 0) S.aimMarker = null;
  }
  if (S.dodgeUnlockFlash > 0) S.dodgeUnlockFlash -= dt;
  if (S.bulletDodgeFlash > 0) S.bulletDodgeFlash -= dt;

  updateDroneRegen(dt);
  updateWave(dt);
  updateBuildingForts(dt);
  spawnSpecial();
  updateMissiles(dt);
  updateTowers(dt);
  updateEnemies(dt);
  updateDrones(dt);
  updateBullets(dt);

  for (let i = 0; i < S.particles.length; i++) {
    const p = S.particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= 0.96;
    p.vy *= 0.96;
    p.life -= dt;
  }
  S.particles = S.particles.filter(function (p) { return p.life > 0; });
  if (S.particles.length > 400) S.particles = S.particles.slice(-400);

  for (let i = 0; i < S.explosions.length; i++) {
    const ex = S.explosions[i];
    ex.t += dt;
    ex.life -= dt;
  }
  S.explosions = S.explosions.filter(function (ex) { return ex.life > 0; });

  // Dọn sau một lần cập nhật: xóa địch đã chết, công sự địch đã phá
  S.enemies = S.enemies.filter(function (e) { return !e.dead; });
  S.obstacles = S.obstacles.filter(function (ob) { return !(ob.owner === 'enemy' && ob.hp <= 0); });

  updateSmokeFire(dt);
  updateSurvivalUpgrades(dt);
  updateFenceRegen(dt);
  updateFenceRebuild(dt);
  updateBaseRegen(dt);

  if (S.baseHP <= 0) {
    S.baseHP = 0;
    updateHUD();
    S.state = 'gameover';
    clearSave();
    showGameOver();
  }
}

function loop(ts) {
  beepBudget = 6;
  if (!S.lastTime) S.lastTime = ts;
  let dt = (ts - S.lastTime) / 1000;
  S.lastTime = ts;
  if (dt > 0.05) dt = 0.05;
  if (S.state === 'playing' && !S.paused) update(dt);
  draw();
  requestAnimationFrame(loop);
}

// ============================================================
// INPUT
// ============================================================
function getCanvasPos(evt) {
  const rect = canvas.getBoundingClientRect();
  const cx = evt.touches ? evt.touches[0].clientX : evt.clientX;
  const cy = evt.touches ? evt.touches[0].clientY : evt.clientY;
  return {
    x: (cx - rect.left) * (W / rect.width),
    y: (cy - rect.top) * (H / rect.height)
  };
}

// ============================================================
// OVERLAY UI
// ============================================================
let overlay = null;

const ENCYCLOPEDIA_HTML = `
  <div class="ov-ency-header">
    <div class="ov-ency-header-title">Bách Khoa Toàn Thư</div>
    <div class="ov-ency-header-sub">Căn Cứ Phòng Thủ · Drone Cảm Tử</div>
  </div>
  <div class="ov-encyclopedia">
    <div class="ov-ency-section">
      <div class="ov-ency-section-title">Địch Mặt Đất</div>
      <div class="ov-ency-item"><div class="ov-ency-dot" style="background:#ff7043"></div>
        <div class="ov-ency-text"><b>Lính thường</b> — lang thang, xây công sự, <span class="dmg">bắn drone</span> khi lại gần.</div></div>
      <div class="ov-ency-item"><div class="ov-ency-dot" style="background:#b07cff"></div>
        <div class="ov-ency-text"><b>Xe tăng</b> — mối nguy thứ 4. Máu cao, <span class="dmg">bắn phá hàng rào</span> khi ở trong tầm 240px, và bắn drone.</div></div>
      <div class="ov-ency-item"><div class="ov-ency-dot" style="background:#ffd54f"></div>
        <div class="ov-ency-text"><b>Bắn tỉa</b> — <span class="dmg">bắn drone tầm xa</span>. Đạn màu vàng.</div></div>
      <div class="ov-ency-item"><div class="ov-ency-dot" style="background:#4dd0e1"></div>
        <div class="ov-ency-text"><b>Gây nhiễu</b> — <span class="warn">làm lệch hướng drone</span> trong bán kính 170px.</div></div>
      <div class="ov-ency-item"><div class="ov-ency-dot" style="background:#90a4ae"></div>
        <div class="ov-ency-text"><b>Xe tuần tra</b> — chạy vòng quanh bản đồ, <span class="dmg">bắn drone</span>, có nhiều máu. Xuất hiện từ đợt 2.</div></div>
      <div class="ov-ency-item"><div class="ov-ency-dot" style="background:#546e7a"></div>
        <div class="ov-ency-text"><b>Trực thăng</b> — mối nguy thứ 2. Bay thẳng qua hàng rào và công sự, lượn quanh căn cứ gây <span class="danger">8 sát thương/giây</span>. Bắn drone trong tầm 280px. Xuất hiện từ đợt 4.</div></div>
      <div class="ov-ency-item"><div class="ov-ency-dot" style="background:#6b5b3e"></div>
        <div class="ov-ency-text"><b>Công sự</b> — địch xây hình tròn để chặn đường, và sửa khi bị hư. Bạn phá bằng drone nổ.</div></div>
      <div class="ov-ency-item"><div class="ov-ency-dot" style="background:#ff8a65"></div>
        <div class="ov-ency-text"><b>Tháp súng</b> — công sự có súng, <span class="dmg">bắn drone</span> trong tầm 260px và <span class="dmg">phá hàng rào</span> khi ở gần. Có nhiều máu hơn tường.</div></div>
    </div>
    <div class="ov-ency-section">
      <div class="ov-ency-section-title">Drone Địch</div>
      <div class="ov-ency-item"><div class="ov-ency-dot" style="background:#ff3d3d"></div>
        <div class="ov-ency-text"><b>Drone địch</b> — mối nguy duy nhất cho căn cứ. Bay vào base gây <span class="danger">10 sát thương</span>. Gặp drone của bạn thì <span class="danger">đồng quy vu tận</span>, nổ gây <b>x2 sát thương</b>. Có thể sửa công sự địch khi bay ngang.</div></div>
      <div class="ov-ency-item"><div class="ov-ency-dot" style="background:#7fd98a"></div>
        <div class="ov-ency-text">Hàng rào chặn drone địch, mỗi lần chặn sẽ bị trừ máu.</div></div>
      <div class="ov-ency-item"><div class="ov-ency-dot" style="background:#d8a31a"></div>
        <div class="ov-ency-text"><b>Drone địch elite</b> — xuất hiện từ đợt 6. Máu cao, nhanh hơn, gây <span class="danger">25 sát thương</span> lên căn cứ và gấp đôi lên hàng rào.</div></div>
    </div>
    <div class="ov-ency-section">
      <div class="ov-ency-section-title">Drone Của Ta</div>
      <div class="ov-ency-item"><div class="ov-ency-dot" style="background:#4fc3f7"></div>
        <div class="ov-ency-text"><b>Drone thường</b> — nổ bán kính <span class="good">100px</span>, sát thương <span class="good">80</span>. Chết sau 1 phát đạn.</div></div>
      <div class="ov-ency-item"><div class="ov-ency-dot" style="background:#ffd54f"></div>
        <div class="ov-ency-text"><b>Drone Elite</b> — 50% cơ hội khi phóng. Nhanh hơn, nổ <span class="good">115px</span>, <span class="good">chịu 2 phát đạn</span>.</div></div>
      <div class="ov-ency-item"><div class="ov-ency-dot" style="background:#ff5252"></div>
        <div class="ov-ency-text"><b>Mua Elite bằng điểm</b> — khi hết drone, chạm vùng trống sẽ tiêu <span class="dmg">10 điểm</span>.</div></div>
    </div>
    <div class="ov-ency-section">
      <div class="ov-ency-section-title">Nâng Cấp Theo Thời Gian</div>
      <div class="ov-ency-item"><div class="ov-ency-dot" style="background:#7fd98a"></div>
        <div class="ov-ency-text"><b>10s — Hàng rào 1</b> — HP 200, tự hồi sau 1.5s không bị đánh.</div></div>
      <div class="ov-ency-item"><div class="ov-ency-dot" style="background:#ffd54f"></div>
        <div class="ov-ency-text"><b>20s — Thêm drone</b> — tối đa 6 → 8.</div></div>
      <div class="ov-ency-item"><div class="ov-ency-dot" style="background:#00ffc8"></div>
        <div class="ov-ency-text"><b>30s — Né đạn</b> — drone của bạn tự né đạn địch.</div></div>
      <div class="ov-ency-item"><div class="ov-ency-dot" style="background:#64b5f6"></div>
        <div class="ov-ency-text"><b>40s — Hàng rào 2</b> — HP 300, lớp ngoài.</div></div>
      <div class="ov-ency-item"><div class="ov-ency-dot" style="background:#4caf50"></div>
        <div class="ov-ency-text"><b>50s — Máu căn cứ</b> — tối đa 100 → 120.</div></div>
      <div class="ov-ency-item"><div class="ov-ency-dot" style="background:#ffd54f"></div>
        <div class="ov-ency-text"><b>60s — Lách vật cản</b> — drone tự lách vật cản trên đường bay.</div></div>
    </div>
    <div class="ov-ency-section">
      <div class="ov-ency-section-title">Mẹo Chơi</div>
      <div class="ov-ency-item"><div class="ov-ency-dot" style="background:#4fc3f7"></div>
        <div class="ov-ency-text">Chạm màn hình để phóng drone tới vị trí đó. Vòng đỏ là bán kính nổ.</div></div>
      <div class="ov-ency-item"><div class="ov-ency-dot" style="background:#4fc3f7"></div>
        <div class="ov-ency-text">Ưu tiên phá tháp súng và xe tuần tra vì chúng bắn drone của bạn nhiều nhất.</div></div>
      <div class="ov-ency-item"><div class="ov-ency-dot" style="background:#4fc3f7"></div>
        <div class="ov-ency-text">Để ý drone địch: đó là thứ duy nhất có thể làm mất căn cứ.</div></div>
    </div>
  </div>`;

function buildOverlay(title, subtitle, isGameOver) {
  let html = '<div class="ov-body"><div class="ov-card ' + (isGameOver ? 'ov-gameover' : '') + '">';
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
    html +=
      '<div class="ov-home-box">' +
        '<div class="ov-home-label">TRANG CHỦ</div>' +
        '<p>Chạm vào màn hình để phóng drone tới vị trí đó.</p>' +
        '<p><span class="ov-highlight">Vòng đỏ</span> hiển thị bán kính nổ — ngắm chính xác!</p>' +
        '<p>Hết drone? Chạm vùng trống để mua <span class="ov-highlight">Elite</span> với 10 điểm.</p>' +
        (S.hasSave ? '<button class="ov-btn" id="continueBtn">TIẾP TỤC</button>' : '') +
        '<button class="ov-btn" id="startBtn">' + (S.hasSave ? 'BẮT ĐẦU MỚI' : 'BẮT ĐẦU CHƠI') + '</button>' +
      '</div>';
  }

  html += ENCYCLOPEDIA_HTML;
  html += '</div></div>';
  overlay.innerHTML = html;

  const startBtn = document.getElementById('startBtn');
  if (startBtn) startBtn.addEventListener('click', startGame);
  const contBtn = document.getElementById('continueBtn');
  if (contBtn) contBtn.addEventListener('click', continueGame);
}

function showMenu() {
  overlay.classList.remove('hidden');
  buildOverlay('DRONE CẢM TỬ', 'PHÒNG THỦ CĂN CỨ', false);
}

function showGameOver() {
  overlay.classList.remove('hidden');
  buildOverlay('THẤT THỦ', 'CĂN CỨ ĐÃ BỊ PHÁ HỦY', true);
}

function startGame() {
  overlay.classList.add('hidden');
  initAudio();
  clearSave();
  initState();
  generateCity();
  updateHUD();
  S.state = 'playing';
  S.lastTime = 0;
}

// ============================================================
// LƯU GAME (IndexedDB)
// ============================================================
const DB_NAME = 'drone-cam-tu';
const DB_STORE = 'saves';
const SAVE_KEY = 'current';
const SAVE_EVERY = 3;

function openDB() {
  return new Promise(function (resolve, reject) {
    if (!window.indexedDB) { reject(new Error('no indexedDB')); return; }
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = function () {
      req.result.createObjectStore(DB_STORE);
    };
    req.onsuccess = function () { resolve(req.result); };
    req.onerror = function () { reject(req.error); };
  });
}

function dbRun(mode, fn) {
  return openDB().then(function (db) {
    return new Promise(function (resolve, reject) {
      const tx = db.transaction(DB_STORE, mode);
      const req = fn(tx.objectStore(DB_STORE));
      tx.oncomplete = function () { db.close(); resolve(req ? req.result : undefined); };
      tx.onerror = function () { db.close(); reject(tx.error); };
    });
  });
}

function buildSnapshot() {
  return {
    v: 1,
    savedAt: Date.now(),
    buildings: S.buildings,
    cityProps: S.cityProps,
    obstacles: S.obstacles,
    enemies: S.enemies.filter(function (e) { return !e.dead && !e.isEnemyDrone; }),
    game: {
      time: S.time, wave: S.wave, waveTimer: S.waveTimer, spawnTimer: S.spawnTimer,
      score: S.score, baseHP: S.baseHP, baseMaxHp: S.baseMaxHp,
      baseHpBonusApplied: S.baseHpBonusApplied,
      dronesAvailable: S.dronesAvailable, droneRegen: S.droneRegen, droneMax: S.droneMax,
      survivedTime: S.survivedTime, fence: S.fence, fence2: S.fence2,
      fenceUnlocked: S.fenceUnlocked, fence2Unlocked: S.fence2Unlocked,
      slotsUnlocked: S.slotsUnlocked, dodgeUnlocked: S.dodgeUnlocked,
      bulletDodgeUnlocked: S.bulletDodgeUnlocked,
      speedLevel: S.speedLevel || 0,
      dmgLevel: S.dmgLevel || 0,
      specialDone: S.specialDone || {}
    }
  };
}

function saveGame() {
  if (S.state !== 'playing' || S.baseHP <= 0) return;
  const snap = buildSnapshot();
  dbRun('readwrite', function (store) { return store.put(snap, SAVE_KEY); })
    .catch(function (err) { console.warn('Lưu thất bại:', err); });
}

function clearSave() {
  S.hasSave = false;
  dbRun('readwrite', function (store) { return store.delete(SAVE_KEY); })
    .catch(function () {});
}

function loadSave() {
  return dbRun('readonly', function (store) { return store.get(SAVE_KEY); })
    .then(function (snap) { return snap || null; })
    .catch(function () { return null; });
}

function restoreSnapshot(snap) {
  initState();
  S.buildings = snap.buildings;
  S.cityProps = snap.cityProps;
  S.obstacles = snap.obstacles;
  S.enemies = snap.enemies;
  Object.assign(S, snap.game);
  S.drones = [];
  S.bullets = [];
  S.particles = [];
  S.explosions = [];
  S.aimMarker = null;
  S.lastTime = 0;
  S.state = 'playing';
}

function continueGame() {
  loadSave().then(function (snap) {
    if (!snap) { startGame(); return; }
    overlay.classList.add('hidden');
    initAudio();
    restoreSnapshot(snap);
    updateHUD();
  });
}

// ============================================================
// KHỞI TẠO
// ============================================================
canvas = document.getElementById('game');
ctx = canvas.getContext('2d');
overlay = document.getElementById('overlay');

canvas.addEventListener('mousedown', function (e) {
  if (S.state !== 'playing' || S.paused) return;
  const p = getCanvasPos(e);
  launchDrone(p.x, p.y);
});

canvas.addEventListener('touchstart', function (e) {
  if (S.state !== 'playing' || S.paused) return;
  e.preventDefault();
  const p = getCanvasPos(e);
  launchDrone(p.x, p.y);
}, { passive: false });

document.addEventListener('visibilitychange', function () {
  if (document.hidden) {
    S.paused = true;
    saveGame();
  } else {
    S.paused = false;
    S.lastTime = 0;
  }
});

window.addEventListener('blur', function () { S.paused = true; saveGame(); });
window.addEventListener('focus', function () {
  if (!document.hidden) {
    S.paused = false;
    S.lastTime = 0;
  }
});

initState();
generateCity();
updateHUD();
loadSave().then(function (snap) {
  S.hasSave = !!snap;
  showMenu();
});
requestAnimationFrame(loop);

})();
