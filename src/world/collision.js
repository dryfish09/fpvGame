import { S } from '../core/state.js';

export function circleRectCollide(cx, cy, cr, r) {
  const nx = Math.max(r.x, Math.min(cx, r.x + r.w));
  const ny = Math.max(r.y, Math.min(cy, r.y + r.h));
  const dx = cx - nx, dy = cy - ny;
  return dx * dx + dy * dy < cr * cr;
}

export function droneHitsObstacle(x, y, r) {
  for (const ob of S.obstacles) {
    if (ob.hp <= 0) continue;
    if (circleRectCollide(x, y, r, ob)) return ob;
  }
  return null;
}

export function enemyHitsObstacle(x, y, r) {
  for (const ob of S.obstacles) {
    if (ob.hp <= 0) continue;
    if (circleRectCollide(x, y, r, ob)) return ob;
  }
  return null;
}
