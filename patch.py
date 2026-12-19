#!/usr/bin/env python3
"""
patch_game_v2.py — Patch mở rộng game Drone Cảm Tử
Thêm 3 cơ chế:
  1. Sống 40s -> lớp hàng rào thứ 2 (vành đai ngoài)
  2. Sống 50s -> +20 HP vĩnh viễn cho base (kèm maxHp)
  3. Kẻ thù mới: Drone địch (bay thẳng tới base, gây sát thương khi chạm)

Cách dùng:
    python patch_game_v2.py game.html
    python patch_game_v2.py game.html --out patched.html
"""

import argparse
import sys
from pathlib import Path


def read_file(path: Path) -> str:
    if not path.exists():
        sys.exit(f"❌ Không tìm thấy file: {path}")
    return path.read_text(encoding="utf-8")


def write_file(path: Path, content: str) -> None:
    path.write_text(content, encoding="utf-8")


def patch(html: str) -> str:
    original = html
    applied = []
    skipped = []

    # =====================================================================
    # 1) Hằng số mới
    # =====================================================================
    anchor_consts = "  const FENCE_MAX_HP = 200;           // = base full HP * 2"
    if anchor_consts in html:
        new_consts = (
            anchor_consts + "\n"
            "  // --- Cơ chế mới v2 ---\n"
            "  const FENCE2_UNLOCK_TIME = 40;      // sống 40s -> mở hàng rào 2\n"
            "  const FENCE2_RADIUS_OFFSET = 34;    // vành đai 2 cách vành đai 1 bao nhiêu\n"
            "  const FENCE2_HP_MULT = 1.5;         // HP hàng rào 2 = 1.5x hàng rào 1\n"
            "  const BASE_HP_UNLOCK_TIME = 50;     // sống 50s -> +20 HP vĩnh viễn\n"
            "  const BASE_HP_BONUS = 20;\n"
            "  // Drone địch\n"
            "  const ED_DRONE_HP = 8;\n"
            "  const ED_DRONE_SPEED = 90;\n"
            "  const ED_DRONE_R = 8;\n"
            "  const ED_DRONE_DAMAGE = 10;         // sát thương khi chạm base\n"
            "  const ED_DRONE_SCORE = 12;\n"
            "  const ED_DRONE_SPAWN_CHANCE = 0.15; // xác suất mỗi lần spawn enemy\n"
            "  const ED_DRONE_WAVE_MIN = 3;        // chỉ xuất hiện từ đợt 3 trở đi\n"
        )
        html = html.replace(anchor_consts, new_consts, 1)
        applied.append("✅ Thêm hằng số v2 (FENCE2_*, BASE_HP_*, ED_DRONE_*)")
    else:
        skipped.append("⚠️ Không tìm thấy FENCE_MAX_HP — bỏ qua hằng số v2")

    # =====================================================================
    # 2) State mới
    # =====================================================================
    anchor_vars = "  let slotsUnlocked = false;"
    if anchor_vars in html:
        new_vars = (
            "  let slotsUnlocked = false;\n"
            "  let fence2 = null;              // hàng rào lớp 2\n"
            "  let fence2Unlocked = false;\n"
            "  let baseHpBonusApplied = false; // +20 HP vĩnh viễn\n"
            "  let baseMaxHp = 100;            // max HP động (tăng sau 50s)\n"
        )
        html = html.replace(anchor_vars, new_vars, 1)
        applied.append("✅ Thêm state v2: fence2, fence2Unlocked, baseMaxHp, baseHpBonusApplied")
    else:
        skipped.append("⚠️ Không tìm thấy anchor state 'slotsUnlocked' — bỏ qua")

    # =====================================================================
    # 3) init(): khởi tạo state mới
    # =====================================================================
    anchor_init = """    // --- state mới ---
    fence = null;
    droneMax = 6;
    survivedTime = 0;
    fenceUnlocked = false;
    slotsUnlocked = false;
    generateCity();"""

    new_init = """    // --- state mới ---
    fence = null;
    droneMax = 6;
    survivedTime = 0;
    fenceUnlocked = false;
    slotsUnlocked = false;
    // --- v2 ---
    fence2 = null;
    fence2Unlocked = false;
    baseHpBonusApplied = false;
    baseMaxHp = 100;
    generateCity();"""

    if anchor_init in html:
        html = html.replace(anchor_init, new_init, 1)
        applied.append("✅ Khởi tạo state v2 trong init()")
    else:
        skipped.append("⚠️ Không tìm thấy anchor init() v2 — bỏ qua")

    # =====================================================================
    # 4) Thay baseHP/100 -> baseHP/baseMaxHp trong drawBase (thanh HP căn cứ)
    # =====================================================================
    old_drawbase_hp = (
        "    const hpRatio = Math.max(0, baseHP/100);"
    )
    if old_drawbase_hp in html:
        html = html.replace(
            old_drawbase_hp,
            "    const hpRatio = Math.max(0, baseHP/baseMaxHp);",
            1,
        )
        applied.append("✅ Thanh HP căn cứ dùng baseMaxHp động")

    # =====================================================================
    # 5) Sinh drone địch trong spawnEnemy()
    # =====================================================================
    # Chèn vào đầu spawnEnemy() một kiểm tra xác suất
    anchor_spawn = """  function spawnEnemy() {
    const side = Math.floor(Math.random() * 4);"""
    new_spawn = """  function spawnEnemy() {
    // --- Drone địch: xác suất xuất hiện từ đợt ED_DRONE_WAVE_MIN ---
    if (wave >= ED_DRONE_WAVE_MIN && Math.random() < ED_DRONE_SPAWN_CHANCE) {
      spawnEnemyDrone();
      return;
    }
    const side = Math.floor(Math.random() * 4);"""

    if anchor_spawn in html:
        html = html.replace(anchor_spawn, new_spawn, 1)
        applied.append("✅ spawnEnemy() có xác suất sinh Drone địch")
    else:
        skipped.append("⚠️ Không tìm thấy anchor spawnEnemy() — bỏ qua drone địch")

    # Thêm hàm spawnEnemyDrone() trước makeEnemy()
    anchor_makeEnemy = "  function makeEnemy(x, y, type, hpScale) {"
    spawn_drone_fn = """  // ---------- Sinh Drone địch ----------
  function spawnEnemyDrone() {
    const side = Math.floor(Math.random() * 4);
    let x, y;
    const pad = 30;
    if (side === 0) { x = Math.random()*W; y = -pad; }
    else if (side === 1) { x = W+pad; y = Math.random()*H; }
    else if (side === 2) { x = Math.random()*W; y = H+pad; }
    else { x = -pad; y = Math.random()*H; }

    const hpScale = 1 + (wave-1)*0.10;

    enemies.push({
      x, y, type: 'enemyDrone',
      r: ED_DRONE_R,
      hp: ED_DRONE_HP * hpScale,
      maxHp: ED_DRONE_HP * hpScale,
      speed: ED_DRONE_SPEED + wave*3,
      color: '#ff3d3d',
      fleeing: false, fleeTimer: 0,
      dead: false,
      shootCooldown: 999,   // không bắn drone khác
      canShoot: false, shootRange: 0,
      canFlee: false,
      isJammer: false,
      isEnemyDrone: true,
      scoreValue: ED_DRONE_SCORE,
      // Hướng bay (cho hình dạng)
      angle: Math.atan2(CENTER.y - y, CENTER.x - x),
      rotorPhase: Math.random() * Math.PI * 2,
      // Vệt khói
      trail: []
    });
    beep(150, 0.1, 'square', 0.03);
  }

  function makeEnemy(x, y, type, hpScale) {"""

    if anchor_makeEnemy in html:
        html = html.replace(anchor_makeEnemy, spawn_drone_fn, 1)
        applied.append("✅ Thêm hàm spawnEnemyDrone() — tạo kẻ thù drone địch")
    else:
        skipped.append("⚠️ Không tìm thấy anchor makeEnemy() — bỏ qua thêm hàm")

    # =====================================================================
    # 6) Xử lý hành vi enemyDrone trong vòng lặp cập nhật kẻ thù
    #    Chèn ngay đầu vòng lặp "for (const e of enemies)" câu lệnh continue
    #    sau khi cập nhật hành vi drone.
    # =====================================================================
    anchor_enemy_loop = """    // ----- Kẻ thù -----
    for (const e of enemies) {
      if (e.dead) continue;

      const dx = base.x - e.x, dy = base.y - e.y;"""

    new_enemy_loop = """    // ----- Kẻ thù -----
    for (const e of enemies) {
      if (e.dead) continue;

      // === Drone địch: bay thẳng tới base, không bị vật chắn/hàng rào chặn ===
      if (e.isEnemyDrone) {
        const edx = base.x - e.x, edy = base.y - e.y;
        const edist = Math.hypot(edx, edy);
        if (edist < base.r + e.r) {
          // Chạm base -> gây sát thương 1 lần rồi chết
          baseHP -= ED_DRONE_DAMAGE;
          addExplosionSmall(e.x, e.y, '#ff3d3d');
          beep(140, 0.2, 'sawtooth', 0.06);
          updateHUD();
          e.dead = true;
          continue;
        }
        const enx = edx / (edist || 1), eny = edy / (edist || 1);
        e.x += enx * e.speed * dt;
        e.y += eny * e.speed * dt;
        if (Math.hypot(enx, eny) > 0.01) {
          e.angle = Math.atan2(eny, enx);
        }
        e.rotorPhase += dt * 40;
        // Vệt khói
        e.trail.push({x: e.x, y: e.y, life: 0.45});
        if (e.trail.length > 7) e.trail.shift();
        for (const t of e.trail) t.life -= dt;
        continue; // không chạy các logic kẻ thù đi bộ
      }

      const dx = base.x - e.x, dy = base.y - e.y;"""

    if anchor_enemy_loop in html:
        html = html.replace(anchor_enemy_loop, new_enemy_loop, 1)
        applied.append("✅ Drone địch bay thẳng tới base + gây sát thương khi chạm")
    else:
        skipped.append("⚠️ Không tìm thấy anchor vòng lặp kẻ thù — bỏ qua hành vi drone địch")

    # =====================================================================
    # 7) Vẽ drone địch trong drawEnemy()
    # =====================================================================
    anchor_drawenemy = "  function drawEnemy(e) {"
    new_drawenemy = """  function drawEnemy(e) {
    // === Drone địch: vẽ riêng kiểu quadcopter đỏ ===
    if (e.isEnemyDrone) {
      // Vệt khói
      if (e.trail) {
        for (let i = 0; i < e.trail.length; i++) {
          const t = e.trail[i];
          if (t.life <= 0) continue;
          const alpha = t.life / 0.45;
          ctx.beginPath();
          ctx.arc(t.x, t.y, 2.5*alpha, 0, Math.PI*2);
          ctx.fillStyle = `rgba(255,80,80,${alpha*0.45})`;
          ctx.fill();
        }
      }
      ctx.save();
      ctx.translate(e.x, e.y);
      ctx.rotate(e.angle);

      // Thân
      ctx.beginPath();
      ctx.moveTo(9, 0);
      ctx.lineTo(3, -4);
      ctx.lineTo(-5, -4);
      ctx.lineTo(-8, 0);
      ctx.lineTo(-5, 4);
      ctx.lineTo(3, 4);
      ctx.closePath();
      ctx.fillStyle = e.color;
      ctx.shadowColor = e.color;
      ctx.shadowBlur = 10;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = 'rgba(0,0,0,0.6)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Cánh tay
      ctx.strokeStyle = e.color;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-3,-3); ctx.lineTo(-6,-7);
      ctx.moveTo(-3,3);  ctx.lineTo(-6,7);
      ctx.moveTo(3,-3);  ctx.lineTo(6,-6);
      ctx.moveTo(3,3);   ctx.lineTo(6,6);
      ctx.stroke();

      // Rotor
      const rotors = [[-6,-7],[-6,7],[6,-6],[6,6]];
      for (const [rx, ry] of rotors) {
        ctx.beginPath();
        ctx.arc(rx, ry, 2.8, 0, Math.PI*2);
        ctx.fillStyle = 'rgba(255,255,255,0.18)';
        ctx.fill();
        const a = e.rotorPhase;
        ctx.strokeStyle = 'rgba(255,220,220,0.9)';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(rx + Math.cos(a)*2.6, ry + Math.sin(a)*2.6);
        ctx.lineTo(rx - Math.cos(a)*2.6, ry - Math.sin(a)*2.6);
        ctx.stroke();
      }

      // Đèn nhấp nháy
      const blink = 0.5 + 0.5 * Math.sin(time * 14 + e.rotorPhase);
      ctx.beginPath();
      ctx.arc(8, 0, 1.6, 0, Math.PI*2);
      ctx.fillStyle = `rgba(255,255,0,${0.5 + blink*0.5})`;
      ctx.fill();
      ctx.restore();

      // Thanh máu
      const hpRatio = Math.max(0, e.hp / e.maxHp);
      if (hpRatio < 1) {
        ctx.fillStyle = 'rgba(0,0,0,0.5)';
        ctx.fillRect(e.x - e.r, e.y - e.r - 8, e.r*2, 3);
        ctx.fillStyle = '#ff5252';
        ctx.fillRect(e.x - e.r, e.y - e.r - 8, e.r*2 * hpRatio, 3);
      }
      return;
    }

    // ---- Kẻ thù đi bộ (giữ nguyên logic cũ) ----"""

    if anchor_drawenemy in html:
        html = html.replace(anchor_drawenemy, new_drawenemy, 1)
        applied.append("✅ drawEnemy() có nhánh vẽ riêng cho Drone địch (quadcopter đỏ)")
    else:
        skipped.append("⚠️ Không tìm thấy anchor drawEnemy() — bỏ qua")

    # =====================================================================
    # 8) Drone của người chơi tiêu diệt được drone địch (đã tự động nhờ
    #    explode() xử lý mọi enemy trong bán kính).
    #    Nhưng drone địch nhỏ, dễ bị bỏ sót — kiểm tra: explode() gây 60 dmg
    #    cho mọi enemy trong bán kính, drone địch HP 8 -> chết ngay. OK.
    #    Không cần patch thêm.
    # =====================================================================

    # =====================================================================
    # 9) Fence 2 (lớp 2) — mở khóa 40s + hành vi chặn kẻ thù
    # =====================================================================
    # 9a) Mở khóa trong khối update "Cơ chế theo thời gian"
    anchor_unlock = """      // Mốc 20s: mở rộng slot drone
      if (!slotsUnlocked && survivedTime >= DRONE_SLOT_UNLOCK_TIME) {
        slotsUnlocked = true;
        droneMax = 8;
        // Thưởng ngay 2 drone
        dronesAvailable = Math.min(droneMax, dronesAvailable + 2);
        beep(520, 0.2, 'triangle', 0.06);
        beep(780, 0.25, 'triangle', 0.06);
        beep(1040, 0.3, 'triangle', 0.06);
      }
    }"""

    new_unlock = """      // Mốc 20s: mở rộng slot drone
      if (!slotsUnlocked && survivedTime >= DRONE_SLOT_UNLOCK_TIME) {
        slotsUnlocked = true;
        droneMax = 8;
        dronesAvailable = Math.min(droneMax, dronesAvailable + 2);
        beep(520, 0.2, 'triangle', 0.06);
        beep(780, 0.25, 'triangle', 0.06);
        beep(1040, 0.3, 'triangle', 0.06);
      }

      // Mốc 40s: mở hàng rào lớp 2
      if (!fence2Unlocked && survivedTime >= FENCE2_UNLOCK_TIME) {
        fence2Unlocked = true;
        fence2 = {
          hp: FENCE_MAX_HP * FENCE2_HP_MULT,
          maxHp: FENCE_MAX_HP * FENCE2_HP_MULT,
          lastDamageTime: -999,
          regenTimer: FENCE_REGEN_INTERVAL
        };
        // Hiệu ứng nổ sáng vành đai ngoài
        for (let i = 0; i < 32; i++) {
          const a = (i / 32) * Math.PI * 2;
          const r0 = base.r + 34 + FENCE2_RADIUS_OFFSET + 34;
          particles.push({
            x: base.x + Math.cos(a) * r0,
            y: base.y + Math.sin(a) * r0,
            vx: Math.cos(a) * 90,
            vy: Math.sin(a) * 90,
            life: 0.7, maxLife: 0.7,
            color: '#64b5f6', size: 3
          });
        }
        beep(600, 0.25, 'triangle', 0.06);
        beep(900, 0.25, 'triangle', 0.05);
      }

      // Mốc 50s: +20 HP vĩnh viễn cho base
      if (!baseHpBonusApplied && survivedTime >= BASE_HP_UNLOCK_TIME) {
        baseHpBonusApplied = true;
        baseMaxHp += BASE_HP_BONUS;
        baseHP = Math.min(baseMaxHp, baseHP + BASE_HP_BONUS);
        // Hạt vàng bay quanh base
        for (let i = 0; i < 20; i++) {
          const a = Math.random() * Math.PI * 2;
          const rr = base.r + Math.random() * 20;
          particles.push({
            x: base.x + Math.cos(a) * rr,
            y: base.y + Math.sin(a) * rr,
            vx: 0, vy: -40 - Math.random()*30,
            life: 0.9, maxLife: 0.9,
            color: '#ffd54f', size: 3
          });
        }
        beep(500, 0.2, 'sine', 0.06);
        beep(700, 0.2, 'sine', 0.06);
        beep(1000, 0.3, 'sine', 0.07);
        updateHUD();
      }
    }"""

    if anchor_unlock in html:
        html = html.replace(anchor_unlock, new_unlock, 1)
        applied.append("✅ Thêm unlock: hàng rào 2 (40s) + base +20 HP (50s)")
    else:
        skipped.append("⚠️ Không tìm thấy anchor unlock 20s — bỏ qua unlock v2")

    # =====================================================================
    # 10) Cập nhật hồi máu fence2 (tương tự fence)
    # =====================================================================
    anchor_fence_update = """    // ----- Cập nhật hàng rào -----
    if (fence) {"""

    new_fence_update = """    // ----- Cập nhật hàng rào lớp 2 -----
    if (fence2) {
      const idleFor2 = time - fence2.lastDamageTime;
      if (idleFor2 >= FENCE_REGEN_IDLE_TIME && fence2.hp < fence2.maxHp) {
        fence2.regenTimer -= dt;
        if (fence2.regenTimer <= 0) {
          fence2.regenTimer = FENCE_REGEN_INTERVAL;
          const before = fence2.hp;
          fence2.hp = Math.min(fence2.maxHp, fence2.hp + FENCE_REGEN_AMOUNT);
          if (fence2.hp > before) {
            for (let i = 0; i < 6; i++) {
              const a = Math.random() * Math.PI * 2;
              const rr = base.r + 34 + FENCE2_RADIUS_OFFSET + 28 + Math.random() * 8;
              particles.push({
                x: base.x + Math.cos(a) * rr,
                y: base.y + Math.sin(a) * rr,
                vx: -Math.cos(a) * 20,
                vy: -Math.sin(a) * 20,
                life: 0.5, maxLife: 0.5,
                color: '#64b5f6', size: 2
              });
            }
          }
        }
      } else {
        fence2.regenTimer = FENCE_REGEN_INTERVAL;
      }
    }

    // ----- Cập nhật hàng rào -----
    if (fence) {"""

    if anchor_fence_update in html:
        html = html.replace(anchor_fence_update, new_fence_update, 1)
        applied.append("✅ Thêm logic hồi máu cho hàng rào lớp 2")
    else:
        skipped.append("⚠️ Không tìm thấy anchor cập nhật fence — bỏ qua fence2 regen")

    # =====================================================================
    # 11) Kẻ thù đi bộ bị chặn bởi fence2 (vành đai ngoài) nếu fence1 vỡ
    #     hoặc chưa có. Chèn kiểm tra fence2 trước kiểm tra fence.
    # =====================================================================
    anchor_fence_block = """      // Hàng rào chặn: nếu còn hàng rào, kẻ thù phải dừng lại tại
      // vành đai ngoài (bán kính = base.r + 34) và đánh vào hàng rào.
      const FENCE_RADIUS = base.r + 34;
      const fenceAlive = fence && fence.hp > 0;

      if (fenceAlive && distToBase <= FENCE_RADIUS + e.r) {"""

    new_fence_block = """      // Hàng rào chặn: kiểm tra fence2 (vành đai ngoài) trước.
      const FENCE_RADIUS = base.r + 34;
      const FENCE2_RADIUS = FENCE_RADIUS + FENCE2_RADIUS_OFFSET;
      const fenceAlive = fence && fence.hp > 0;
      const fence2Alive = fence2 && fence2.hp > 0;

      // Nếu còn fence2 -> kẻ thù dừng ở vành đai ngoài và đánh fence2
      if (fence2Alive && distToBase <= FENCE2_RADIUS + e.r) {
        fence2.hp -= 22 * dt;
        fence2.lastDamageTime = time;
        if (Math.random() < dt * 8) {
          const ang = Math.atan2(e.y - base.y, e.x - base.x);
          const rr = FENCE2_RADIUS + e.r * 0.5;
          particles.push({
            x: base.x + Math.cos(ang) * rr,
            y: base.y + Math.sin(ang) * rr,
            vx: Math.cos(ang) * 40 * (Math.random()-0.5),
            vy: Math.sin(ang) * 40 * (Math.random()-0.5),
            life: 0.3, maxLife: 0.3,
            color: '#64b5f6', size: 2
          });
        }
        if (fence2.hp <= 0) {
          fence2.hp = 0;
          beep(120, 0.4, 'sawtooth', 0.08);
          for (let i = 0; i < 36; i++) {
            const a = (i / 36) * Math.PI * 2;
            particles.push({
              x: base.x + Math.cos(a) * FENCE2_RADIUS,
              y: base.y + Math.sin(a) * FENCE2_RADIUS,
              vx: Math.cos(a) * 120,
              vy: Math.sin(a) * 120,
              life: 0.8, maxLife: 0.8,
              color: ['#64b5f6','#4fc3f7','#fff'][i % 3],
              size: 2 + Math.random() * 2
            });
          }
          fence2 = null;
        }
        // Kẻ thù đứng yên khi đánh fence2
        continue;
      }

      if (fenceAlive && distToBase <= FENCE_RADIUS + e.r) {"""

    if anchor_fence_block in html:
        html = html.replace(anchor_fence_block, new_fence_block, 1)
        applied.append("✅ Kẻ thù bị fence2 chặn (vành đai ngoài) trước khi tới fence1")
    else:
        skipped.append("⚠️ Không tìm thấy anchor chặn hàng rào — bỏ qua fence2 blocking")

    # =====================================================================
    # 12) Chặn di chuyển của kẻ thù xuyên qua fence2 khi fence1 còn sống
    # =====================================================================
    anchor_move_block = """        // Nếu bước đi xuyên qua vành đai hàng rào thì chặn lại
        let blockedByFence = false;
        if (fenceAlive) {
          const tryDist = Math.hypot(tryX - base.x, tryY - base.y);
          if (tryDist < FENCE_RADIUS + e.r && distToBase >= FENCE_RADIUS + e.r) {
            blockedByFence = true;
          }
        }"""

    new_move_block = """        // Nếu bước đi xuyên qua vành đai hàng rào thì chặn lại
        let blockedByFence = false;
        if (fence2Alive) {
          const tryDist = Math.hypot(tryX - base.x, tryY - base.y);
          if (tryDist < FENCE2_RADIUS + e.r && distToBase >= FENCE2_RADIUS + e.r) {
            blockedByFence = true;
          }
        }
        if (fenceAlive) {
          const tryDist = Math.hypot(tryX - base.x, tryY - base.y);
          if (tryDist < FENCE_RADIUS + e.r && distToBase >= FENCE_RADIUS + e.r) {
            blockedByFence = true;
          }
        }"""

    if anchor_move_block in html:
        html = html.replace(anchor_move_block, new_move_block, 1)
        applied.append("✅ Chặn kẻ thù xuyên fence2 khi đang tìm đường vòng")
    else:
        skipped.append("⚠️ Không tìm thấy anchor chặn di chuyển — bỏ qua")

    # =====================================================================
    # 13) Vẽ fence2 — sửa drawFence() để vẽ cả fence1 + fence2
    # =====================================================================
    anchor_drawfence = "  // ----- Vẽ hàng rào (fence) -----\n  function drawFence() {"

    # Thay toàn bộ drawFence() cũ bằng phiên bản mới vẽ cả 2 lớp
    # Cần tìm chính xác khối code cũ
    old_drawfence_start = anchor_drawfence
    old_drawfence_end = "  function drawBase() {"

    idx_start = html.find(old_drawfence_start)
    idx_end = html.find(old_drawfence_end)

    if idx_start != -1 and idx_end != -1 and idx_start < idx_end:
        new_drawfence = """  // ----- Vẽ hàng rào (fence) — hỗ trợ 2 lớp -----
  function drawFence() {
    // Vẽ fence2 (vành đai ngoài) trước để fence1 vẽ đè lên
    if (fence2 && fence2.hp > 0) {
      const R2 = base.r + 34 + FENCE2_RADIUS_OFFSET;
      const hpRatio2 = fence2.hp / fence2.maxHp;
      const recentlyHit2 = (time - fence2.lastDamageTime) < 0.3;
      const pulse2 = 0.5 + 0.5 * Math.sin(time * 6 + 1);
      const baseAlpha2 = 0.28 + pulse2 * 0.10;
      const hitAlpha2 = 0.75 + 0.25 * pulse2;

      ctx.save();
      ctx.beginPath();
      ctx.arc(base.x, base.y, R2, 0, Math.PI * 2);
      ctx.strokeStyle = recentlyHit2
        ? `rgba(255,80,80,${hitAlpha2})`
        : `rgba(100,181,246,${baseAlpha2})`;
      ctx.lineWidth = 6;
      ctx.shadowColor = recentlyHit2 ? '#ff5252' : '#64b5f6';
      ctx.shadowBlur = 12;
      ctx.stroke();
      ctx.shadowBlur = 0;

      ctx.beginPath();
      ctx.arc(base.x, base.y, R2 - 4, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(100,181,246,${0.30 + pulse2 * 0.12})`;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 8]);
      ctx.lineDashOffset = -time * 20;
      ctx.stroke();
      ctx.setLineDash([]);

      // Cung HP fence2
      ctx.beginPath();
      const startAngle2 = -Math.PI / 2 - Math.PI * 0.65;
      const endAngle2 = -Math.PI / 2 + Math.PI * 0.65;
      ctx.arc(base.x, base.y, R2 + 8, startAngle2, endAngle2);
      ctx.strokeStyle = 'rgba(0,0,0,0.45)';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.stroke();

      ctx.beginPath();
      const hpAngle2 = startAngle2 + (endAngle2 - startAngle2) * hpRatio2;
      ctx.arc(base.x, base.y, R2 + 8, startAngle2, hpAngle2);
      ctx.strokeStyle = hpRatio2 > 0.5 ? '#4caf50'
                      : hpRatio2 > 0.25 ? '#ffb300' : '#ff5252';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.stroke();

      // Hạt hồi máu fence2
      const idleFor2 = time - fence2.lastDamageTime;
      if (idleFor2 >= FENCE_REGEN_IDLE_TIME && fence2.hp < fence2.maxHp) {
        const t2 = time * 2;
        for (let i = 0; i < 6; i++) {
          const a = t2 + i * (Math.PI * 2 / 6);
          const rr = R2 - 8 - ((time * 20 + i * 12) % 22);
          ctx.beginPath();
          ctx.arc(base.x + Math.cos(a) * rr,
                  base.y + Math.sin(a) * rr, 2, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(100,181,246,0.65)';
          ctx.fill();
        }
      }
      ctx.restore();
    }

    // Vẽ fence1 (vành đai trong)
    if (fence && fence.hp > 0) {
      const R = base.r + 34;
      const hpRatio = fence.hp / fence.maxHp;
      const recentlyHit = (time - fence.lastDamageTime) < 0.3;
      const pulse = 0.5 + 0.5 * Math.sin(time * 6);
      const baseAlpha = 0.28 + pulse * 0.10;
      const hitAlpha = 0.75 + 0.25 * pulse;

      ctx.save();
      ctx.beginPath();
      ctx.arc(base.x, base.y, R, 0, Math.PI * 2);
      ctx.strokeStyle = recentlyHit
        ? `rgba(255,80,80,${hitAlpha})`
        : `rgba(127,217,138,${baseAlpha})`;
      ctx.lineWidth = 6;
      ctx.shadowColor = recentlyHit ? '#ff5252' : '#7fd98a';
      ctx.shadowBlur = 12;
      ctx.stroke();
      ctx.shadowBlur = 0;

      ctx.beginPath();
      ctx.arc(base.x, base.y, R - 4, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(79,195,247,${0.35 + pulse * 0.15})`;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 8]);
      ctx.lineDashOffset = -time * 24;
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.beginPath();
      const startAngle = -Math.PI / 2 - Math.PI * 0.65;
      const endAngle = -Math.PI / 2 + Math.PI * 0.65;
      ctx.arc(base.x, base.y, R + 8, startAngle, endAngle);
      ctx.strokeStyle = 'rgba(0,0,0,0.45)';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.stroke();

      ctx.beginPath();
      const hpAngle = startAngle + (endAngle - startAngle) * hpRatio;
      ctx.arc(base.x, base.y, R + 8, startAngle, hpAngle);
      ctx.strokeStyle = hpRatio > 0.5 ? '#4caf50'
                      : hpRatio > 0.25 ? '#ffb300' : '#ff5252';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.stroke();

      const idleFor = time - fence.lastDamageTime;
      if (idleFor >= FENCE_REGEN_IDLE_TIME && fence.hp < fence.maxHp) {
        const t = time * 2;
        for (let i = 0; i < 6; i++) {
          const a = t + i * (Math.PI * 2 / 6);
          const rr = R - 8 - ((time * 20 + i * 12) % 22);
          ctx.beginPath();
          ctx.arc(base.x + Math.cos(a) * rr,
                  base.y + Math.sin(a) * rr, 2, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(127,217,138,0.65)';
          ctx.fill();
        }
      }
      ctx.restore();
    }
  }

"""
        html = html[:idx_start] + new_drawfence + html[idx_end:]
        applied.append("✅ drawFence() hỗ trợ vẽ cả 2 lớp hàng rào với HP cung riêng")
    else:
        skipped.append("⚠️ Không tìm thấy anchor drawFence() — bỏ qua vẽ fence2")

    # =====================================================================
    # 14) Cập nhật HUD/legend để hiển thị drone địch
    # =====================================================================
    anchor_legend = """      <div><span style="color:#4a5a3a">■ Xe tải</span> — thả 9 lính mỗi 10s</div>
      <div><span style="color:#d4a017">▬ Vật chắn</span> — drone KHÔNG bay xuyên qua</div>
    </div>"""

    new_legend = """      <div><span style="color:#4a5a3a">■ Xe tải</span> — thả 9 lính mỗi 10s</div>
      <div><span style="color:#d4a017">▬ Vật chắn</span> — drone KHÔNG bay xuyên qua</div>
      <div><span style="color:#ff3d3d">✈ Drone địch</span> — bay thẳng tới căn cứ (từ đợt 3)</div>
    </div>"""

    if anchor_legend in html:
        html = html.replace(anchor_legend, new_legend, 1)
        applied.append("✅ Legend cập nhật thêm Drone địch")
    else:
        skipped.append("⚠️ Không tìm thấy anchor legend — bỏ qua")

    # =====================================================================
    # 15) Cập nhật hiển thị HP trên HUD (dùng baseMaxHp)
    #     updateHUD đang hiển thị số nguyên của baseHP. Sửa để hiện baseHP/baseMaxHp
    # =====================================================================
    anchor_hud = """    document.getElementById('hp').textContent = Math.max(0, Math.ceil(baseHP));"""
    new_hud = """    document.getElementById('hp').textContent =
      Math.max(0, Math.ceil(baseHP)) + (baseMaxHp > 100 ? '/' + baseMaxHp : '');"""
    if anchor_hud in html:
        html = html.replace(anchor_hud, new_hud, 1)
        applied.append("✅ HUD hiển thị 'HP/maxHP' khi đã cộng bonus +20 HP")
    else:
        skipped.append("⚠️ Không tìm thấy anchor updateHUD() — bỏ qua")

    # =====================================================================
    # Kiểm tra
    # =====================================================================
    if html == original:
        print("❌ Không có thay đổi nào được áp dụng! Kiểm tra lại file HTML gốc.")
        sys.exit(1)

    print("\n" + "=" * 60)
    print("📋 KẾT QUẢ PATCH v2")
    print("=" * 60)
    for line in applied:
        print("  " + line)
    if skipped:
        print("\n  --- Bỏ qua ---")
        for line in skipped:
            print("  " + line)
    print("=" * 60)

    return html


def main():
    parser = argparse.ArgumentParser(
        description="Patch mở rộng game Drone Cảm Tử (hàng rào 2, +20 HP, drone địch)"
    )
    parser.add_argument("input", help="Đường dẫn file HTML (đã patch v1 hoặc gốc)")
    parser.add_argument("--out", "-o", default=None,
                        help="Đường dẫn file output (mặc định ghi đè)")
    args = parser.parse_args()

    in_path = Path(args.input)
    out_path = Path(args.out) if args.out else in_path

    html = read_file(in_path)
    patched = patch(html)
    write_file(out_path, patched)

    print(f"\n💾 Đã ghi: {out_path}")
    if out_path != in_path:
        print(f"   (file gốc giữ nguyên: {in_path})")


if __name__ == "__main__":
    main()
