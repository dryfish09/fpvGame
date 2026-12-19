import * as C from '../core/config.js';
import { S, updateHUD } from '../core/state.js';
import { beep } from '../core/audio.js';

export function updateSurvivalUpgrades(dt) {
  if (S.baseHP <= 0) return;
  S.survivedTime += dt;

  // 10s: hàng rào 1
  if (!S.fenceUnlocked && S.survivedTime >= C.FENCE_UNLOCK_TIME) {
    S.fenceUnlocked = true;
    S.fence = {
      hp: C.FENCE_MAX_HP, maxHp: C.FENCE_MAX_HP,
      lastDamageTime: -999, regenTimer: C.FENCE_REGEN_INTERVAL
    };
    beep(660, 0.25, 'triangle', 0.06);
  }

  // 20s: +2 slot drone
  if (!S.slotsUnlocked && S.survivedTime >= C.DRONE_SLOT_UNLOCK_TIME) {
    S.slotsUnlocked = true;
    S.droneMax = 8;
    S.dronesAvailable = Math.min(S.droneMax, S.dronesAvailable + 2);
    beep(780, 0.25, 'triangle', 0.06);
  }

  // 40s: hàng rào 2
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

  // 50s: +20 HP vĩnh viễn
  if (!S.baseHpBonusApplied && S.survivedTime >= C.BASE_HP_UNLOCK_TIME) {
    S.baseHpBonusApplied = true;
    S.baseMaxHp += C.BASE_HP_BONUS;
    S.baseHP = Math.min(S.baseMaxHp, S.baseHP + C.BASE_HP_BONUS);
    beep(700, 0.2, 'sine', 0.06);
    beep(1000, 0.3, 'sine', 0.07);
    updateHUD();
  }

  // 60s: lách vật cản
  if (!S.dodgeUnlocked && S.survivedTime >= C.DODGE_UNLOCK_TIME) {
    S.dodgeUnlocked = true;
    S.dodgeUnlockFlash = 1.5;
    beep(950, 0.2, 'sine', 0.06);
    beep(1200, 0.3, 'sine', 0.07);
  }
}
