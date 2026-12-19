import * as C from '../core/config.js';
import { S, updateHUD } from '../core/state.js';
import { beep } from '../core/audio.js';
import { makeEnemy, spawnEnemyDrone } from '../entities/enemy.js';
import { spawnTruck } from '../entities/truck.js';

export function spawnEnemy() {
  // Drone địch (xác suất thấp)
  if (S.wave >= C.ED_DRONE_WAVE_MIN && Math.random() < C.ED_DRONE_SPAWN_CHANCE) {
    spawnEnemyDrone();
    return;
  }

  const side = Math.floor(Math.random() * 4);
  let x, y;
  const pad = 30;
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

export function updateWave(dt) {
  S.waveTimer += dt;
  S.spawnTimer -= dt;
  if (S.spawnTimer <= 0) {
    spawnEnemy();
    const interval = Math.max(0.35, 1.4 - S.wave * 0.08);
    S.spawnTimer = interval * (0.7 + Math.random() * 0.6);
  }
  if (S.waveTimer > C.WAVE_DURATION) {
    S.waveTimer = 0;
    S.wave += 1;
    updateHUD();
    beep(440, 0.2, 'triangle', 0.05);
    if (S.wave % 2 === 0 && Math.random() < 0.85) {
      spawnTruck();
    }
  }
}

export function updateDroneRegen(dt) {
  S.droneRegen += dt;
  if (S.droneRegen >= C.DRONE_REGEN_TIME) {
    S.droneRegen = 0;
    if (S.dronesAvailable < S.droneMax) S.dronesAvailable += 1;
  }
}
