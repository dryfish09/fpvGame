// ============================================================
// CẤU HÌNH CÂN BẰNG — sửa ở đây để tinh chỉnh game
// ============================================================

export const W = 900;
export const H = 640;
export const CENTER = { x: W / 2, y: H / 2 };

export const BASE_RADIUS = 42;
export const BASE_CONTACT_DPS = 18;
export const BASE_HP_BONUS = 20;

export const DRONE_EXPLODE_DAMAGE = 60;
export const DRONE_EXPLODE_RADIUS = 85;
export const DRONE_REGEN_TIME = 2.2;

export const WAVE_DURATION = 12;

// Mốc thời gian unlock
export const FENCE_UNLOCK_TIME = 10;
export const DRONE_SLOT_UNLOCK_TIME = 20;
export const FENCE2_UNLOCK_TIME = 40;
export const BASE_HP_UNLOCK_TIME = 50;
export const DODGE_UNLOCK_TIME = 60;

// Hàng rào
export const FENCE_HP_MULT = 2;
export const FENCE_MAX_HP = 200;
export const FENCE2_RADIUS_OFFSET = 34;
export const FENCE2_HP_MULT = 1.5;
export const FENCE_REGEN_INTERVAL = 3;
export const FENCE_REGEN_AMOUNT = 10;
export const FENCE_REGEN_IDLE_TIME = 1.5;

// Xe tải
export const TRUCK_HP = 120;
export const TRUCK_R = 22;
export const TRUCK_SOLDIERS = 9;
export const TRUCK_SPAWN_EVERY = 1.5;

// Drone địch
export const ED_DRONE_HP = 8;
export const ED_DRONE_SPEED = 90;
export const ED_DRONE_R = 8;
export const ED_DRONE_DAMAGE = 10;
export const ED_DRONE_SCORE = 12;
export const ED_DRONE_SPAWN_CHANCE = 0.06;
export const ED_DRONE_WAVE_MIN = 3;

// Drone elite
export const ELITE_CHANCE = 0.5;
export const ELITE_SPEED_MULT = 1.6;
export const ELITE_RADIUS_MULT = 1.35;

// Lách vật cản
export const DODGE_PROBE_DIST = 60;
export const DODGE_STEP_ANGLE = Math.PI / 3;
