import * as C from './core/config.js';
import { S, initState, updateHUD } from './core/state.js';
import { initAudio, beep } from './core/audio.js';
import { generateCity } from './world/city.js';
import { spawnEnemy } from './systems/spawn.js';
import { updateDrones, updateBullets, launchDrone } from './entities/drone.js';
import { updateEnemies } from './entities/enemy.js';
import { updateTrucks } from './entities/truck.js';
import { updateWave, updateDroneRegen } from './systems/spawn.js';
import { updateSurvivalUpgrades } from './systems/upgrades.js';
import { updateFenceRegen } from './systems/fence.js';
import { drawCityBackground } from './render/background.js';
import { drawBase, drawFence, drawAimMarker, drawDodgeIndicator } from './render/base.js';
import { drawEnemy, drawDrone, drawObstacle, drawTruck } from './render/entities.js';
import { drawDronePanel } from './render/hud.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
// W, H: dùng từ config.js (đã import)
// ============ UPDATE ============
function update(dt) {
  S.time += dt;

  if (S.aimMarker) {
    S.aimMarker.life -= dt;
    if (S.aimMarker.life <= 0) S.aimMarker = null;
  }
  if (S.dodgeUnlockFlash > 0) S.dodgeUnlockFlash -= dt;

  updateDroneRegen(dt);
  updateWave(dt);
  updateTrucks(dt);
  updateEnemies(dt);
  updateDrones(dt);
  updateBullets(dt);

  // Hạt
  for (const p of S.particles) {
    p.x += p.vx * dt; p.y += p.vy * dt;
    p.vx *= 0.96; p.vy *= 0.96; p.life -= dt;
  }
  S.particles = S.particles.filter(p => p.life > 0);

  // Nổ
  for (const ex of S.explosions) { ex.t += dt; ex.life -= dt; }
  S.explosions = S.explosions.filter(ex => ex.life > 0);

  // Unlock theo thời gian + hồi máu hàng rào
  updateSurvivalUpgrades(dt);
  updateFenceRegen(dt);

  // Thua
  if (S.baseHP <= 0) {
    S.baseHP = 0;
    updateHUD();
    S.state = 'gameover';
    showGameOver();
  }
}

// ============ DRAW ============
function draw() {
  drawCityBackground(ctx);

  // Vùng nhiễu
  for (const e of S.enemies) {
    if (e.dead || !e.isJammer) continue;
    const pulse = 0.5 + 0.5 * Math.sin(S.time * 6 + e.x);
    const r = e.jamRadius * (0.95 + pulse * 0.05);
    const jg = ctx.createRadialGradient(e.x, e.y, 10, e.x, e.y, r);
    jg.addColorStop(0, `rgba(77,208,225,${0.14 + pulse * 0.06})`);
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

  for (const ob of S.obstacles) drawObstacle(ctx, ob);
  for (const tr of S.trucks) drawTruck(ctx, tr);
  for (const e of S.enemies) drawEnemy(ctx, e);

  for (const b of S.bullets) {
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.fillStyle = b.color;
    ctx.shadowColor = b.color;
    ctx.shadowBlur = 10;
    ctx.fill();
    ctx.shadowBlur = 0;
  }

  for (const d of S.drones) drawDrone(ctx, d);

  for (const p of S.particles) {
    const alpha = Math.max(0, p.life / p.maxLife);
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  for (const ex of S.explosions) {
    const prog = ex.t / ex.maxLife;
    const r = ex.r * (0.3 + prog * 0.9);
    const alpha = 1 - prog;
    ctx.beginPath();
    ctx.arc(ex.x, ex.y, r, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255,180,80,${alpha})`;
    ctx.lineWidth = 4 * alpha + 1;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(ex.x, ex.y, r * 0.6, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255,235,150,${alpha * 0.4})`;
    ctx.fill();
  }

  drawDronePanel(ctx);

  if (S.paused) {
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 32px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('TẠM DỪNG', W / 2, H / 2);
  }
}

// ============ LOOP ============
function loop(ts) {
  if (!S.lastTime) S.lastTime = ts;
  let dt = (ts - S.lastTime) / 1000;
  S.lastTime = ts;
  if (dt > 0.05) dt = 0.05;
  if (S.state === 'playing' && !S.paused) update(dt);
  draw();
  requestAnimationFrame(loop);
}

// ============ INPUT ============
function getCanvasPos(evt) {
  const rect = canvas.getBoundingClientRect();
  const cx = evt.touches ? evt.touches[0].clientX : evt.clientX;
  const cy = evt.touches ? evt.touches[0].clientY : evt.clientY;
  return {
    x: (cx - rect.left) * (W / rect.width),
    y: (cy - rect.top) * (H / rect.height)
  };
}

canvas.addEventListener('mousedown', (e) => {
  if (S.state !== 'playing' || S.paused) return;
  const p = getCanvasPos(e);
  launchDrone(p.x, p.y);
});

canvas.addEventListener('touchstart', (e) => {
  e.preventDefault();
  if (S.state !== 'playing' || S.paused) return;
  const p = getCanvasPos(e);
  launchDrone(p.x, p.y);
}, { passive: false });

// ============ OVERLAY ============
const overlay = document.getElementById('overlay');
const LEGEND_HTML = `
  <div class="legend">
    <div><span style="color:#ff7043">● Lính thường</span> — không bắn drone</div>
    <div><span style="color:#b07cff">● Xe tăng</span> — chậm, nhiều máu, BẮN drone</div>
    <div><span style="color:#ffd54f">● Bắn tỉa</span> — nhanh, BẮN drone, hay bỏ chạy</div>
    <div><span style="color:#4dd0e1">● Gây nhiễu</span> — làm LỆCH HƯỚNG drone</div>
    <div><span style="color:#4a5a3a">■ Xe tải</span> — thả 9 lính mỗi 10s</div>
    <div><span style="color:#ff3d3d">✈ Drone địch</span> — nổ khi chạm căn cứ</div>
    <div><span style="color:#ffd54f">✦ Drone vàng</span> — 50% cơ hội, nhanh + nổ rộng</div>
    <div><span style="color:#4fc3f7">⚡ Lách vật cản</span> — mở khóa sau 60s</div>
  </div>
`;

function showMenu() {
  overlay.innerHTML = `
    <h1>DRONE CẢM TỬ</h1>
    <p>Chạm vào màn hình để phóng drone tới vị trí đó.</p>
    <p>Khung vuông đỏ hiển thị bán kính nổ — ngắm chính xác!</p>
    ${LEGEND_HTML}
    <button id="startBtn">BẮT ĐẦU</button>
  `;
  overlay.classList.remove('hidden');
  document.getElementById('startBtn').addEventListener('click', startGame);
}

function showGameOver() {
  overlay.innerHTML = `
    <h1>THẤT THỦ</h1>
    <p>Căn cứ đã bị phá hủy! Điểm: <b style="color:#4fc3f7">${S.score}</b></p>
    <p>Đợt đạt được: <b style="color:#4fc3f7">${S.wave}</b></p>
    ${LEGEND_HTML}
    <button id="startBtn">CHƠI LẠI</button>
  `;
  overlay.classList.remove('hidden');
  document.getElementById('startBtn').addEventListener('click', startGame);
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

// Pause khi mất focus
document.addEventListener('visibilitychange', () => {
  if (document.hidden) S.paused = true;
  else { S.paused = false; S.lastTime = 0; }
});
window.addEventListener('blur', () => { S.paused = true; });
window.addEventListener('focus', () => { S.paused = false; S.lastTime = 0; });

// Khởi động
initState();
generateCity();
updateHUD();
showMenu();
requestAnimationFrame(loop);
