import * as C from '../core/config.js';
import { S } from '../core/state.js';

export function updateFenceRegen(dt) {
  [S.fence, S.fence2].forEach(f => {
    if (!f) return;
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
  });
}
