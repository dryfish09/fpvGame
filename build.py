#!/usr/bin/env python3
"""build.py — Gộp module ES6 trong src/ -> index.html, tránh xung đột biến."""
import argparse, re
from pathlib import Path

SRC_DIR = Path(__file__).parent / "src"
TEMPLATE = SRC_DIR / "index.html"

ORDER = [
    "core/config.js",
    "core/state.js",
    "core/audio.js",
    "world/city.js",
    "world/collision.js",
    "systems/explosion.js",
    "entities/enemy.js",
    "entities/truck.js",
    "entities/drone.js",
    "systems/spawn.js",
    "systems/upgrades.js",
    "systems/fence.js",
    "render/background.js",
    "render/base.js",
    "render/entities.js",
    "render/hud.js",
    "main.js",
]

def strip_imports_exports(code: str) -> str:
    code = re.sub(r'^\s*import\s+[^;]+;\s*$', '', code, flags=re.MULTILINE)
    code = re.sub(r'^\s*export\s+function\s+', 'function ', code, flags=re.MULTILINE)
    code = re.sub(r'^\s*export\s+const\s+', 'const ', code, flags=re.MULTILINE)
    code = re.sub(r'^\s*export\s+let\s+', 'let ', code, flags=re.MULTILINE)
    code = re.sub(r'^\s*export\s+default\s+', '', code, flags=re.MULTILINE)
    code = re.sub(r'^\s*export\s*\{[^}]*\}\s*;?\s*$', '', code, flags=re.MULTILINE)
    return code

def build(out_path=None):
    if not TEMPLATE.exists():
        raise SystemExit(f"❌ Không tìm thấy template: {TEMPLATE}")

    parts = []
    seen_decl = {}
    for rel in ORDER:
        p = SRC_DIR / rel
        if not p.exists():
            raise SystemExit(f"❌ Thiếu module: {p}")
        raw = p.read_text(encoding="utf-8")
        code = strip_imports_exports(raw)

        # Kiểm tra khai báo trùng lặp top-level (const/let/function)
        for m in re.finditer(r'^\s*(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=', code, re.MULTILINE):
            name = m.group(1)
            if name in seen_decl:
                print(f"⚠️  TRÙNG BIẾN top-level: '{name}' ở {rel} (đã khai báo ở {seen_decl[name]})")
            else:
                seen_decl[name] = rel

        parts.append(f"// ===== {rel} =====\n{code}")

    bundle = "\n\n".join(parts)

    # Sửa xung đột W/H nếu main.js khai báo lại
    bundle = re.sub(
        r'^\s*(?:const|let|var)\s+W\s*=\s*canvas\.width\s*,\s*H\s*=\s*canvas\.height\s*;?\s*$',
        '// W, H lấy từ config.js',
        bundle, flags=re.MULTILINE
    )
    bundle = re.sub(
        r'^\s*(?:const|let|var)\s+W\s*=\s*canvas\.width\s*;?\s*$',
        '// W lấy từ config.js', bundle, flags=re.MULTILINE
    )
    bundle = re.sub(
        r'^\s*(?:const|let|var)\s+H\s*=\s*canvas\.height\s*;?\s*$',
        '// H lấy từ config.js', bundle, flags=re.MULTILINE
    )

    # Bọc toàn bộ trong IIFE để tránh đụng biến global của trang
    bundle = "(function(){\n'use strict';\n" + bundle + "\n})();"

    template = TEMPLATE.read_text(encoding="utf-8")
    result = template.replace("/*__BUNDLE__*/", bundle)

    if out_path is None:
        out_path = Path(__file__).parent / "index.html"
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(result, encoding="utf-8")
    print(f"✅ Đã build: {out_path} ({len(result)} bytes, {len(ORDER)} modules)")

    # Kiểm tra cú pháp bằng node nếu có
    import shutil, subprocess
    if shutil.which("node"):
        js_path = out_path.with_suffix(".check.js")
        # trích script cuối ra file tạm
        m = re.search(r'<script[^>]*>(.*?)</script>', result, re.DOTALL)
        if m:
            js_path.write_text(m.group(1), encoding="utf-8")
            r = subprocess.run(["node", "--check", str(js_path)], capture_output=True, text=True)
            if r.returncode == 0:
                print("✅ node --check: cú pháp JS hợp lệ")
            else:
                print("❌ LỖI CÚ PHÁP JS:")
                print(r.stderr)
            js_path.unlink(missing_ok=True)

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--out", "-o", default=None)
    args = parser.parse_args()
    build(Path(args.out) if args.out else None)
