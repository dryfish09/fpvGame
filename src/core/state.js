import * as C from './config.js';

// State toàn cục — được init() reset mỗi lần chơi
export const S = {
  state: 'menu',      // 'menu' | 'playing' | 'gameover'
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
};

export function initState() {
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
}

export function updateHUD() {
  const hpEl = document.getElementById('hp');
  if (!hpEl) return;
  hpEl.textContent =
    Math.max(0, Math.ceil(S.baseHP)) +
    (S.baseMaxHp > 100 ? '/' + S.baseMaxHp : '');
  document.getElementById('score').textContent = S.score;
  document.getElementById('wave').textContent = S.wave;
}
