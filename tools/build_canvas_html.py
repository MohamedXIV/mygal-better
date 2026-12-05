#!/usr/bin/env python3
"""
Builds the self-contained Canvas-playable MYGAL HTML game:
- Embeds pinned Phaser 4.2.1 and inkjs 2.2.4 from local node_modules
- Inlines all deterministic procedural pixel art (18 rooms, 6 spritesheets, 45 portraits) as base64 data URIs
- Compiles both authored Ink scripts at build time and embeds their runtime JSON
"""
import argparse
import base64
import json
import struct
import subprocess
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT_HTML = ROOT / "dist" / "mygal.html"
OUT_HTML.parent.mkdir(parents=True, exist_ok=True)


def to_data_uri(path: Path) -> str:
    data = base64.b64encode(path.read_bytes()).decode("ascii")
    return f"data:image/png;base64,{data}"


def standalone_glb(path):
    raw = path.read_bytes()
    if len(raw) < 20 or raw[:4] != b'glTF':
        raise ValueError('Expected a binary glTF fixture')
    version, total, length, kind = struct.unpack_from('<IIII', raw, 4)
    if version != 2 or total != len(raw) or kind != 0x4E4F534A or length > len(raw) - 20:
        raise ValueError('Invalid binary glTF header')
    gltf = json.loads(raw[20:20+length])
    for group in ('buffers', 'images'):
        for entry in gltf.get(group, []):
            if 'uri' in entry and not entry['uri'].startswith('data:'):
                raise ValueError('The VRoid fixture must embed its buffers and images')
    return base64.b64encode(raw).decode('ascii')


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--illustration-fixtures", action="store_true",
                        help="build a separately named game with marked illustration fixtures")
    parser.add_argument('--babylon-experiment', action='store_true', help='separate opt-in Babylon world-host experiment')
    parser.add_argument('--babylon-floor', type=Path, help='separate live-home build with this exported geometry')
    parser.add_argument('--home-lightmaps', type=Path, help='directory containing the three baked indirect samples')
    parser.add_argument('--home-vroid', type=Path, help='optional local and self-contained GLB fixture')
    args = parser.parse_args()
    fixture = args.illustration_fixtures
    if sum(map(bool, (fixture, args.babylon_experiment, args.babylon_floor))) > 1:
        parser.error('Use separate illustration, compatibility and live-floor builds')
    if (args.home_lightmaps or args.home_vroid) and not args.babylon_floor:
        parser.error('Home fixtures require --babylon-floor')
    variant = 'floor' if args.babylon_floor else 'compat' if args.babylon_experiment else None
    if variant:
        output = OUT_HTML.with_name('mygal-babylon-home.html' if args.babylon_floor else 'mygal-babylon.html')
    else:
        output = OUT_HTML.with_name('mygal-illustration-fixture.html') if fixture else OUT_HTML
    manifest = json.loads((ROOT / "assets" / "generated" / "manifest.json").read_text(encoding="utf-8"))

    assets = {"rooms": {}, "sprites": {}, "portraits": {}}
    for rid, periods in manifest["rooms"].items():
        assets["rooms"][rid] = {p: to_data_uri(ROOT / rel) for p, rel in periods.items()}
    for cid, meta in manifest["sprites"].items():
        assets["sprites"][cid] = to_data_uri(ROOT / meta["path"])
    for cid, exprs in manifest["portraits"].items():
        assets["portraits"][cid] = {ex: to_data_uri(ROOT / rel) for ex, rel in exprs.items()}

    # Use hand-crafted Aseprite Milo spritesheet if available
    ase_milo = ROOT / "assets" / "modular_3d" / "aseprite_chars" / "milo_sheet.png"
    if ase_milo.exists():
        assets["sprites"]["milo"] = to_data_uri(ase_milo)

    if args.babylon_floor:
        floor = json.loads(args.babylon_floor.read_text(encoding='utf-8'))
        if not floor.get('sky') or not floor.get('meshes', {}).get('room', {}).get('uvs2'):
            parser.error('Export the live geometry with tools/export_babylon_room.py --home-floor')
        assets['homeFloor'] = floor
        floor['feet'] = {}
        for cid, meta in manifest['sprites'].items():
            source = ase_milo if cid == 'milo' and ase_milo.exists() else ROOT / meta['path']
            with Image.open(source) as sheet:
                w, h = sheet.width // 4, sheet.height // 4
                alpha = sheet.convert('RGBA').getchannel('A').point(lambda value: 255 if value >= 128 else 0)
                frames = [alpha.crop((x, y, x + w, y + h)).getbbox()
                          for y in range(0, h * 4, h) for x in range(0, w * 4, w)]
                floor['feet'][cid] = [box[3] / h if box else 1 for box in frames]
        if args.home_lightmaps:
            baked = []
            sizes = set()
            for minute in (0, 510, 1080):
                path = args.home_lightmaps / f'indirect-{minute}.png'
                with Image.open(path) as lightmap:
                    sizes.add(lightmap.size)
                baked.append({'minute': minute, 'uri': to_data_uri(path)})
            if len(sizes) != 1 or next(iter(sizes))[0] != next(iter(sizes))[1]:
                raise ValueError('Baked samples must have the same square dimensions')
            floor['lightmaps'] = {'size': next(iter(sizes))[0], 'samples': baked}
        if args.home_vroid:
            floor['model'] = standalone_glb(args.home_vroid)

    # Load Modular Aseprite Room Shell + Standalone Props + Normal Maps + Layout JSON
    mod_root = ROOT / "assets" / "modular_3d"
    modular = {"rooms": {}, "props": {}}
    expected_rooms = {"apartment_living", "apartment_bedroom", "cafe", "fast_food_diner", "corner_mart"}
    seen_assets = set()
    for layout_path in sorted((mod_root / "rooms").glob("*_layout.json")):
        lay = json.loads(layout_path.read_text(encoding="utf-8"))
        rid = lay["room_id"]
        shell_png = mod_root / "rooms" / f"{lay['shell']}.png"
        shell_n = mod_root / "rooms" / f"{lay['shell']}_n.png"
        modular["rooms"][rid] = {
            "layout": lay,
            "shell": to_data_uri(shell_png),
            "shell_n": to_data_uri(shell_n) if shell_n.exists() else None,
        }
        for p in lay["props"]:
            seen_assets.add(p["asset"])
    missing_rooms = expected_rooms - modular["rooms"].keys()
    if missing_rooms:
        raise FileNotFoundError(f"Missing required modular room layouts: {sorted(missing_rooms)}")
    for pat in ("clerk_*.png", "portrait_clerk_*.png"):
        for clerk_png in sorted((mod_root / "props").glob(pat)):
            if not clerk_png.stem.endswith(("_n", "_sheet", "_sheet_n")):
                seen_assets.add(clerk_png.stem)
    for aid in sorted(seen_assets):
        p_png = mod_root / "props" / f"{aid}.png"
        if not p_png.exists():
            raise FileNotFoundError(f"Missing modular prop: {p_png.relative_to(ROOT)}")
        p_n = mod_root / "props" / f"{aid}_n.png"
        s_png = mod_root / "props" / f"{aid}_sheet.png"
        s_n = mod_root / "props" / f"{aid}_sheet_n.png"
        w, h = Image.open(p_png).size
        entry = {
            "w": w, "h": h,
            "img": to_data_uri(p_png),
            "n": to_data_uri(p_n) if p_n.exists() else None,
        }
        tod = {}
        for per in ("day", "dusk", "night"):
            tp = mod_root / "props" / f"{aid}_{per}.png"
            if tp.exists():
                tod[per] = to_data_uri(tp)
        if tod:
            entry["tod"] = tod
        if s_png.exists():
            sw, sh = Image.open(s_png).size
            entry["sheet"] = to_data_uri(s_png)
            entry["sheet_n"] = to_data_uri(s_n) if s_n.exists() else None
            entry["frames"] = max(1, sw // w)
        modular["props"][aid] = entry
    modular_json = json.dumps(modular, separators=(",", ":")).replace("</", "<\\/")

    ink_compiled = json.loads(subprocess.run(
        ["node", str(ROOT / "tools" / "compile_ink.mjs")],
        cwd=ROOT, check=True, capture_output=True, encoding="utf-8",
    ).stdout)
    illustration_catalog = json.loads((ROOT / "src/narrative/illustration-catalog.json").read_text(encoding="utf-8"))
    illustration_root = ROOT / "assets" / "story_illustrations"
    illustrations = {}
    for cue in illustration_catalog:
        image_path = (illustration_root / f"{cue}.webp").resolve()
        if not image_path.is_relative_to(illustration_root.resolve()):
            raise ValueError(f"Illustration must be inside {illustration_root}: {cue}")
        if image_path.is_file():
            image_data = base64.b64encode(image_path.read_bytes()).decode("ascii")
            illustrations[cue] = f"data:image/webp;base64,{image_data}"
    if fixture:
        illustrations = {
            "rainy-garden": assets["rooms"]["apartment_hall"]["day"],
            "private-revelation": assets["rooms"]["apartment_living"]["day"],
            "act-four": "data:image/webp;base64,AA==",
        }
    illustrations_json = json.dumps(illustrations, separators=(",", ":"))
    engine_js = subprocess.run(
        ["node", str(ROOT / "tools" / "bundle_runtime.mjs")],
        cwd=ROOT, check=True, capture_output=True, encoding="utf-8",
    ).stdout
    # Bundle the same pinned runtimes previously loaded from CDN; no runtime network required.
    def vendor_script(rel: str) -> str:
        path = ROOT / "node_modules" / rel
        if not path.is_file():
            raise FileNotFoundError(f"Missing runtime {rel}; run npm install first")
        return path.read_text(encoding="utf-8").replace("</script", "<\\/script")
    if variant:
        phaser_js = subprocess.run(["node", str(ROOT / "tools" / "bundle_babylon.mjs"), variant], cwd=ROOT, check=True, capture_output=True, encoding="utf-8").stdout.replace("</script", "<\\/script")
    else:
        phaser_js = vendor_script("phaser/dist/phaser.min.js")
    ink_js = vendor_script("inkjs/dist/ink-full.js")

    # Escape </script> safely inside embedded JSON/JS
    assets_json = json.dumps(assets, separators=(",", ":")).replace("</", "<\\/")
    ink_json = json.dumps(ink_compiled, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")

    html = f"""<!DOCTYPE html>
<html lang="en" dir="ltr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <title>MYGAL — Different Worlds, Same Couch</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@500;700;800&family=Inter:wght@400;600;700;800&display=swap" rel="stylesheet">
  <style>
    :root {{
      --bg-dark: #1d1916;
      --panel-bg: rgba(31, 27, 24, 0.94);
      --panel-warm: #2a241f;
      --border-warm: #5c4b3b;
      --cream: #f6efe4;
      --muted: #c2b5a3;
      --amber: #d97706;
      --amber-soft: #f59e0b;
      --sage: #4d7c59;
      --teal: #0f766e;
    }}
    * {{ box-sizing: border-box; margin: 0; padding: 0; -webkit-tap-highlight-color: transparent; }}
    html, body {{
      width: 100%; height: 100%; overflow: hidden;
      background: var(--bg-dark); color: var(--cream);
      font-family: 'Inter', 'Cairo', system-ui, sans-serif;
    }}
    body.rtl-mode {{ font-family: 'Cairo', 'Inter', system-ui, sans-serif; }}
    .hidden {{ display: none !important; }}

    /* Stage */
    #app-root {{ position: relative; width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; background: #171412; }}
    #game-container {{ width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; }}
    #game-container canvas {{ image-rendering: pixelated; image-rendering: crisp-edges; }}

    /* Title Screen — warm cozy cream/charcoal/amber (NO purple wash) */
    #title-screen {{
      position: absolute; inset: 0; z-index: 50;
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      padding: 20px;
      background:
        linear-gradient(180deg, rgba(24, 20, 17, 0.72), rgba(24, 20, 17, 0.92)),
        url("{assets['rooms']['apartment_living']['dusk']}") center/cover no-repeat;
    }}
    .title-card {{
      width: min(460px, 94vw);
      background: rgba(31, 26, 22, 0.92);
      border: 2px solid var(--border-warm);
      border-radius: 16px;
      padding: 28px 24px 22px;
      text-align: center;
      box-shadow: 0 22px 50px rgba(0, 0, 0, 0.55);
    }}
    .title-portraits {{
      display: flex; justify-content: center; gap: 10px; margin-bottom: 14px;
    }}
    .title-portraits img {{
      width: 68px; height: 76px; object-fit: contain; image-rendering: pixelated;
      background: rgba(246, 239, 228, 0.08); border-radius: 10px;
      border: 1px solid rgba(217, 119, 6, 0.35); padding: 2px;
    }}
    .title-card h1 {{
      font-size: 2.3rem; font-weight: 800; letter-spacing: 0.12em; color: #f6e7cf;
    }}
    #title-subtitle {{ color: var(--amber-soft); font-weight: 700; margin-top: 2px; font-size: 1rem; }}
    #title-tagline {{ color: var(--muted); font-size: 0.86rem; margin: 6px 0 18px; }}
    .title-actions {{ display: flex; flex-direction: column; gap: 9px; }}
    .menu-btn {{
      padding: 11px 16px; border-radius: 10px; border: 1px solid var(--border-warm);
      background: #332b24; color: var(--cream); font-weight: 700; font-size: 0.95rem;
      cursor: pointer; transition: transform 0.12s, background 0.15s;
    }}
    .menu-btn:hover {{ background: #44382e; transform: translateY(-1px); }}
    .menu-btn.primary {{ background: var(--amber); border-color: #f59e0b; color: #1b140d; }}
    .menu-btn.primary:hover {{ background: var(--amber-soft); }}
    .title-row {{ display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }}
    #engine-badge {{ margin-top: 14px; font-size: 0.72rem; color: #9c8f7e; }}

    /* Minimal In-World HUD */
    #game-hud {{
      position: absolute; top: 10px; left: 10px; right: 10px; z-index: 20;
      display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: space-between; gap: 8px;
      pointer-events: none;
    }}
    .hud-left, .hud-right {{ display: flex; flex-wrap: wrap; align-items: center; gap: 6px; pointer-events: auto; }}
    .hud-chip {{
      background: var(--panel-bg); border: 1px solid var(--border-warm);
      border-radius: 10px; padding: 6px 11px; font-size: 0.8rem; font-weight: 600;
      color: var(--cream); box-shadow: 0 4px 12px rgba(0, 0, 0, 0.35);
    }}
    .hud-chip.room-chip {{ color: #fde68a; }}
    #hud-lumi-state[data-state="light"] {{ border-color: #d4a853; color: #fef3c7; }}
    #hud-lumi-state[data-state="flicker"] {{ border-color: #f59e0b; color: #fde047; }}
    #hud-lumi-state[data-state="fire"] {{ border-color: #c084fc; color: #f3e8ff; }}
    .hud-btn {{
      position: relative; background: var(--panel-bg); border: 1px solid var(--border-warm);
      border-radius: 10px; padding: 6px 10px; font-size: 0.78rem; font-weight: 700;
      color: var(--cream); cursor: pointer; transition: background 0.15s;
    }}
    .hud-btn:hover {{ background: #3f342b; }}
    .badge-dot {{
      position: absolute; top: -5px; right: -5px; background: #dc2626; color: #fff;
      font-size: 0.68rem; font-weight: 800; padding: 1px 5px; border-radius: 99px;
    }}
        #hud-needs {{ display: flex; flex-wrap: wrap; gap: 5px; width: 100%; }}
    .need-pill {{ background: rgba(29,25,22,0.88); border: 1px solid var(--border-warm); border-radius: 8px; padding: 3px 8px; font-size: 0.74rem; color: var(--cream); }}
    .need-pill.need-low {{ border-color: #ef4444; background: rgba(127,29,29,0.85); color: #fee2e2; }}
    .need-pill.money-pill {{ border-color: #4d7c59; color: #bbf7d0; }}
    #hud-objective {{
      width: 100%; max-width: 520px; margin-top: 2px;
      background: rgba(29, 25, 22, 0.82); border-inline-start: 3px solid var(--amber);
      padding: 5px 10px; border-radius: 6px; font-size: 0.78rem; color: #efe4d2;
    }}

    /* Contextual Interact Prompt */
    #interact-pill {{
      position: absolute; bottom: 22px; left: 50%; transform: translateX(-50%); z-index: 22;
      background: rgba(28, 23, 19, 0.95); border: 2px solid var(--amber-soft);
      color: #fffbeb; font-weight: 700; font-size: 0.88rem;
      padding: 8px 18px; border-radius: 999px; cursor: pointer;
      box-shadow: 0 8px 22px rgba(0, 0, 0, 0.45);
    }}

    /* Mobile Touch Controls */
    #mobile-controls {{
      position: absolute; bottom: 16px; left: 14px; right: 14px; z-index: 18;
      display: none; justify-content: space-between; align-items: flex-end; pointer-events: none;
    }}
    @media (hover: none) and (pointer: coarse), (max-width: 760px) {{
      #mobile-controls {{ display: flex; }}
    }}
    .dpad {{ display: grid; grid-template-columns: repeat(3, 40px); grid-template-rows: repeat(3, 40px); gap: 4px; pointer-events: auto; }}
    .pad-btn {{
      background: rgba(31, 27, 24, 0.82); border: 1px solid var(--border-warm); border-radius: 8px;
      color: var(--cream); font-weight: 800; font-size: 0.95rem; touch-action: none;
    }}
    .pad-act {{
      pointer-events: auto; width: 58px; height: 58px; border-radius: 50%;
      background: var(--amber); border: 2px solid #fde68a; color: #1b140d;
      font-weight: 800; font-size: 0.88rem;
    }}

    /* VN Dialogue Overlay */
    #vn-overlay {{
      position: absolute; inset: 0; z-index: 35;
      display: flex; flex-direction: column; justify-content: flex-end; align-items: center;
      padding: 12px 14px 16px;
      background: linear-gradient(180deg, rgba(16, 13, 11, 0.08) 0%, rgba(16, 13, 11, 0.52) 100%);
    }}
    #story-illustration {{
      position: absolute; inset: 0; background: #191512; pointer-events: none;
    }}
    #story-illustration-image {{ display: block; width: 100%; height: 100%; object-fit: contain; }}
    #story-illustration[data-mode="fullscreen"] ~ .vn-stage {{ visibility: hidden; }}
    #story-illustration-controls {{
      position: absolute; inset-inline-end: 12px; inset-block-start: 12px;
      z-index: 1; display: flex; gap: 8px;
    }}
    #story-illustration-controls button {{ min-height: 44px; padding-inline: 12px; }}
    #story-illustration-fixture {{
      position: absolute; inset-inline-start: 12px; inset-block-start: 12px;
      color: white; background: #191512; padding: 4px 8px;
    }}
    .vn-stage {{
      position: relative;
      width: min(860px, 98%);
      display: flex; flex-direction: column; gap: 8px;
    }}
    .vn-portrait-row {{
      display: flex; align-items: flex-end; justify-content: flex-start; padding-inline: 16px;
      min-height: 150px; pointer-events: none;
    }}
    #vn-portrait {{
      width: 168px; height: 188px; object-fit: contain; image-rendering: pixelated;
      filter: drop-shadow(0 8px 14px rgba(0, 0, 0, 0.55));
      margin-bottom: -10px;
    }}
    #vn-choices {{
      display: flex; flex-direction: column; gap: 7px; margin-bottom: 4px;
    }}
    .vn-choice-btn {{
      text-align: start; padding: 11px 16px; border-radius: 10px;
      background: rgba(36, 30, 25, 0.96); border: 1.5px solid var(--amber);
      color: #fffbeb; font-size: 0.92rem; font-weight: 600; cursor: pointer;
      transition: background 0.14s, transform 0.12s;
    }}
    .vn-choice-btn:hover {{ background: #4a3a2c; transform: translateX(3px); }}
    body.rtl-mode .vn-choice-btn:hover {{ transform: translateX(-3px); }}
    #vn-card {{
      background: rgba(25, 21, 18, 0.95);
      border: 1.5px solid var(--border-warm); border-top: 4px solid var(--amber);
      border-radius: 14px; padding: 14px 18px 14px; min-height: 118px;
      cursor: pointer; box-shadow: 0 14px 36px rgba(0, 0, 0, 0.6);
    }}
    .vn-top-row {{ display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px; }}
    #vn-speaker {{
      display: inline-block; background: #3b3026; color: #fde68a;
      padding: 3px 11px; border-radius: 999px; font-weight: 800; font-size: 0.84rem;
    }}
    .vn-tools {{ display: flex; gap: 6px; }}
    .vn-tool-btn {{
      background: #2f2721; border: 1px solid var(--border-warm); color: var(--muted);
      border-radius: 6px; padding: 3px 8px; font-size: 0.72rem; font-weight: 700; cursor: pointer;
    }}
    .vn-tool-btn.active-pill {{ background: var(--amber); color: #1b140d; border-color: #fde68a; }}
    #vn-text {{ font-size: 1.02rem; line-height: 1.62; color: #faf4ea; min-height: 48px; }}

    /* Modals */
    #modal-backdrop {{
      position: absolute; inset: 0; z-index: 60;
      background: rgba(14, 11, 9, 0.72); backdrop-filter: blur(2px);
      display: flex; align-items: center; justify-content: center; padding: 14px;
    }}
    #modal-panel {{
      width: min(500px, 96vw); max-height: 84vh; overflow-y: auto;
      background: #241e1a; border: 2px solid var(--border-warm); border-radius: 14px;
      padding: 18px; box-shadow: 0 20px 44px rgba(0, 0, 0, 0.65);
    }}
    .modal-hdr {{ display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; border-bottom: 1px solid #3f342a; padding-bottom: 10px; }}
    .modal-hdr h3 {{ font-size: 1.08rem; color: #fde68a; }}
    .icon-btn {{ background: #362d26; border: 1px solid var(--border-warm); color: var(--cream); width: 30px; height: 30px; border-radius: 8px; cursor: pointer; font-weight: 700; }}
    .grid-list {{ display: flex; flex-direction: column; gap: 8px; }}
    .list-card {{
      display: flex; justify-content: space-between; align-items: center;
      padding: 11px 14px; border-radius: 10px; background: #2f2721; border: 1px solid #4c3e32;
      color: var(--cream); font-weight: 700; cursor: pointer; text-align: start;
    }}
    .list-card:hover {{ background: #3e332a; }}
    .active-card {{ border-color: var(--amber); }}
    .tag-pill {{ font-size: 0.74rem; padding: 3px 8px; border-radius: 99px; background: #3f352d; color: var(--muted); }}
    .tag-story {{ background: var(--amber); color: #1b140d; font-weight: 800; }}
    .msg-group {{ margin-bottom: 12px; }}
    .msg-sender {{ font-size: 0.78rem; font-weight: 800; color: #fde68a; margin-bottom: 4px; }}
    .msg-bubble {{ background: #302822; border: 1px solid #46392d; border-radius: 10px; padding: 8px 11px; margin-bottom: 6px; font-size: 0.88rem; line-height: 1.5; }}
    .phone-section h4, .journal-block h4 {{ font-size: 0.84rem; color: var(--amber-soft); margin: 10px 0 6px; text-transform: uppercase; letter-spacing: 0.04em; }}

    #modal-panel.map-wide {{ width: min(680px, 96vw); }}
    .town-map-wrap {{
      position: relative; width: 100%; aspect-ratio: 16 / 9; border-radius: 12px; overflow: hidden;
      border: 2px solid #4c3e32; background: #2d3b2d; margin-bottom: 12px;
      box-shadow: inset 0 0 24px rgba(0,0,0,0.35);
    }}
    .town-map-svg {{ position: absolute; inset: 0; width: 100%; height: 100%; display: block; }}
    .town-pin {{
      position: absolute; transform: translate(-50%, -50%);
      display: flex; flex-direction: column; align-items: center; gap: 2px;
      padding: 5px 8px; border-radius: 10px; background: rgba(34, 28, 24, 0.92);
      border: 1.5px solid #6b5847; color: #f6efe2; cursor: pointer; font-size: 0.72rem; font-weight: 800;
      box-shadow: 0 4px 10px rgba(0,0,0,0.45); transition: transform 0.12s, border-color 0.12s, background 0.12s;
      z-index: 4; white-space: nowrap;
    }}
    .town-pin:hover {{ transform: translate(-50%, -56%) scale(1.04); border-color: #f6b756; z-index: 8; }}
    .town-pin.selected {{ border-color: #fde68a; background: rgba(58, 46, 36, 0.98); box-shadow: 0 0 0 2px rgba(253,230,138,0.45), 0 6px 14px rgba(0,0,0,0.55); z-index: 9; }}
    .town-pin.current {{ border-color: #7ee081; }}
    .town-pin.closed {{ opacity: 0.72; border-color: #7f4444; }}
    .town-pin-top {{ display: flex; align-items: center; gap: 4px; }}
    .town-dot {{ width: 7px; height: 7px; border-radius: 50%; display: inline-block; }}
    .town-dot.open {{ background: #4ade80; box-shadow: 0 0 6px #4ade80; }}
    .town-dot.closed {{ background: #f87171; }}
    .town-pin-meta {{ display: flex; gap: 3px; font-size: 0.64rem; color: #fcd34d; }}
    .town-info-bar {{
      display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 10px;
      padding: 11px 14px; border-radius: 10px; background: #2f2721; border: 1px solid #4c3e32;
    }}
    .town-info-title {{ font-size: 0.96rem; font-weight: 800; color: #fde68a; }}
    .town-info-sub {{ font-size: 0.78rem; color: #d6c8b6; margin-top: 3px; line-height: 1.45; }}
    .town-go-btn {{
      padding: 9px 16px; border-radius: 9px; border: 1.5px solid #f6b756;
      background: linear-gradient(180deg, #f6b756, #d98a2b); color: #1b140d;
      font-weight: 900; cursor: pointer; font-size: 0.84rem;
    }}
    .town-go-btn:disabled {{
      opacity: 0.48; cursor: not-allowed; background: #3f352d; border-color: #5c4e43; color: #a89988;
    }}
    .town-home-rooms {{ display: flex; gap: 6px; flex-wrap: wrap; margin-top: 8px; }}
    .town-sub-btn {{
      padding: 5px 10px; border-radius: 8px; border: 1px solid #5c4d40;
      background: #3a3028; color: #f6efe2; font-size: 0.76rem; font-weight: 700; cursor: pointer;
    }}
    .town-sub-btn.active {{ border-color: #7ee081; color: #a7f3d0; }}
    .list-card.disabled-card {{ opacity: 0.48; cursor: not-allowed; border-color: #5a3c3c; }}


    .clerk-banner {{
      display: flex; justify-content: space-between; align-items: center; gap: 10px;
      padding: 10px 12px; border-radius: 10px; margin-bottom: 12px;
      background: linear-gradient(135deg, #332a22, #29221c); border: 1px solid #59493b;
    }}
    .clerk-meta {{ font-size: 0.78rem; color: #d6c8b6; margin-top: 2px; }}
    .clerk-bar-track {{ width: 130px; height: 6px; border-radius: 99px; background: #1c1713; overflow: hidden; margin-top: 5px; border: 1px solid #4c3e32; }}
    .clerk-bar-fill {{ height: 100%; background: linear-gradient(90deg, #f6b756, #7ee081); }}
    .clerk-chat-bubble {{
      background: #302822; border: 1.5px solid #5a4939; border-radius: 12px;
      padding: 12px 14px; margin-bottom: 12px; font-size: 0.92rem; line-height: 1.65; color: #f6efe2;
      min-height: 78px;
    }}
    .clerk-topics {{ display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; margin-bottom: 10px; }}
    .clerk-topic-btn {{
      padding: 9px 10px; border-radius: 9px; background: #2f2721; border: 1px solid #4c3e32;
      color: #f6efe2; font-weight: 700; font-size: 0.80rem; cursor: pointer; text-align: start;
    }}
    .clerk-topic-btn:hover {{ background: #3e332a; border-color: #f6b756; }}


    .town-actions {{ display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }}
    .town-shift-btn {{
      padding: 9px 14px; border-radius: 9px; border: 1.5px solid #7ee081;
      background: linear-gradient(180deg, #4ade80, #22a055); color: #0c1f12;
      font-weight: 900; cursor: pointer; font-size: 0.82rem;
    }}
    .town-shift-btn:disabled {{
      opacity: 0.45; cursor: not-allowed; background: #2c352d; border-color: #495a4b; color: #96a899;
    }}
    .shift-order-card {{
      background: #302822; border: 1.5px solid #6b5847; border-radius: 12px;
      padding: 14px; margin-bottom: 12px; text-align: center;
    }}
    .shift-order-emoji {{ font-size: 1.9rem; margin-bottom: 4px; }}
    .shift-order-text {{ font-size: 0.96rem; font-weight: 800; color: #fde68a; }}
    .shift-choices {{ display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }}
    .shift-choice-btn {{
      padding: 11px 10px; border-radius: 10px; background: #2f2721; border: 1.5px solid #59493b;
      color: #f6efe2; font-weight: 800; font-size: 0.84rem; cursor: pointer; transition: transform 0.1s, border-color 0.1s;
    }}
    .shift-choice-btn:hover {{ background: #3e332a; border-color: #f6b756; transform: translateY(-1px); }}
    .shift-paycheck {{
      background: linear-gradient(135deg, #2b3328, #241e1a); border: 1.5px solid #7ee081;
      border-radius: 12px; padding: 14px; margin-bottom: 12px; line-height: 1.7;
    }}


    .maxos-shell {{
      border: 2px solid #594b3e; border-radius: 12px; overflow: hidden; background: #1c1917;
      box-shadow: inset 0 0 18px rgba(0,0,0,0.45);
    }}
    .maxos-topbar {{
      display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap;
      padding: 7px 12px; background: linear-gradient(90deg, #2b241e, #362c24); border-bottom: 1px solid #524438;
      font-size: 0.78rem; color: #fde68a; font-weight: 800;
    }}
    .maxos-tabs {{
      display: flex; gap: 6px; padding: 8px 10px; background: #231d18; border-bottom: 1px solid #3f342a; flex-wrap: wrap;
    }}
    .maxos-tab {{
      padding: 6px 11px; border-radius: 8px; border: 1px solid #4c3e32; background: #2f2721;
      color: #e6dac8; font-size: 0.78rem; font-weight: 800; cursor: pointer;
    }}
    .maxos-tab.active {{ background: #f6b756; color: #1b140d; border-color: #fde68a; }}
    .maxos-body {{ padding: 12px; min-height: 290px; }}
    .away-layout {{ display: grid; grid-template-columns: 165px 1fr; gap: 10px; }}
    @media (max-width: 560px) {{ .away-layout {{ grid-template-columns: 1fr; }} }}
    .away-buddies {{ display: flex; flex-direction: column; gap: 6px; }}
    .away-buddy {{
      display: flex; flex-direction: column; align-items: flex-start; gap: 2px;
      padding: 7px 9px; border-radius: 8px; border: 1px solid #46392d; background: #29221c;
      color: #f6efe2; cursor: pointer; text-align: start; font-size: 0.78rem; font-weight: 800;
    }}
    .away-buddy.active {{ border-color: #f6b756; background: #382e25; }}
    .away-status {{ font-size: 0.68rem; color: #c7b8a6; font-weight: 500; }}
    .away-unread {{ background: #ef4444; color: #fff; font-size: 0.65rem; padding: 1px 6px; border-radius: 99px; margin-inline-start: auto; }}
    .away-thread {{
      background: #221c17; border: 1px solid #46392d; border-radius: 10px; padding: 10px;
      display: flex; flex-direction: column; gap: 7px; max-height: 190px; overflow-y: auto; margin-bottom: 8px;
    }}
    .away-msg {{ padding: 7px 10px; border-radius: 9px; font-size: 0.82rem; line-height: 1.45; max-width: 88%; }}
    .away-msg.them {{ background: #322922; border: 1px solid #4c3e32; align-self: flex-start; }}
    .away-msg.me {{ background: #334534; border: 1px solid #537555; align-self: flex-end; }}
    .away-replies {{ display: flex; flex-direction: column; gap: 6px; }}
    .news-paper {{
      background: #f5ecd8; color: #241d16; border-radius: 9px; padding: 14px;
      border: 2px solid #b59d78; font-family: Georgia, serif;
    }}
    .news-masthead {{
      text-align: center; border-bottom: 2px solid #241d16; padding-bottom: 6px; margin-bottom: 10px;
      font-size: 1.05rem; font-weight: 900; letter-spacing: 0.04em;
    }}


    /* === MaxOS 6.0 Full-Screen Diegetic Virtual Computer (Authentic Circa-2006 Chrome) === */
    #maxos-overlay {{
      position: fixed; inset: 0; z-index: 90; background: radial-gradient(circle at 50% 45%, #16181c 0%, #07080a 100%);
      display: flex; align-items: center; justify-content: center; padding: 10px;
      font-family: 'Tahoma', 'MS Sans Serif', 'Verdana', sans-serif; direction: ltr;
    }}
    #maxos-overlay.hidden {{ display: none !important; }}
    #maxos-monitor {{
      position: relative; width: min(1060px, 98vw); height: min(668px, 95vh);
      border-radius: 10px 10px 14px 14px; border: 12px solid #c9c3b3; border-bottom-width: 28px;
      background: #0b0d10;
      box-shadow: 0 28px 70px rgba(0,0,0,0.88), inset 0 0 0 3px #423f38, 0 0 0 2px #7c776b;
      overflow: visible; display: flex; flex-direction: column;
    }}
    #maxos-monitor::after {{
      content: "ORION  TRINITRON-17"; position: absolute; bottom: -22px; left: 50%; transform: translateX(-50%);
      font-size: 10px; font-weight: 900; letter-spacing: 0.24em; color: #5c574d;
      text-shadow: 0 1px 0 rgba(255,255,255,0.45); pointer-events: none;
    }}
    .maxos-led {{
      position: absolute; bottom: -20px; right: 16px; width: 10px; height: 6px; border-radius: 2px;
      background: #4ade80; box-shadow: 0 0 8px #4ade80, inset 0 1px 1px #d9ffe6; border: 1px solid #2b4a36;
      z-index: 50; pointer-events: none;
    }}
    .maxos-screen-wrap {{
      position: relative; flex: 1; overflow: hidden; display: flex; flex-direction: column;
      border: 2px inset #222; background: #0a0c0e;
    }}
    .maxos-screen-wrap::after {{
      content: ""; position: absolute; inset: 0; pointer-events: none; z-index: 45;
      background: repeating-linear-gradient(0deg, rgba(0,0,0,0.06) 0px, rgba(0,0,0,0.06) 1px, transparent 1px, transparent 3px);
    }}
    #maxos-boot {{
      position: absolute; inset: 0; z-index: 40; background: #05080a; color: #b8d8be;
      font-family: 'Courier New', monospace; font-size: 13px; padding: 24px 28px;
      display: flex; flex-direction: column; gap: 5px; line-height: 1.5;
      text-shadow: 0 0 6px rgba(126, 224, 129, 0.35);
    }}
    #maxos-boot.hidden {{ display: none; }}
    #maxos-desktop {{
      position: relative; flex: 1; overflow: hidden; user-select: none;
      background:
        radial-gradient(ellipse at 72% 82%, rgba(232, 184, 114, 0.20) 0%, transparent 52%),
        linear-gradient(172deg, #163b4d 0%, #1d546b 46%, #2a6c78 72%, #1a3d46 72.5%, #122930 100%);
    }}
    #maxos-desktop.wp-olive {{
      background:
        radial-gradient(ellipse at 70% 78%, rgba(236, 206, 134, 0.22) 0%, transparent 50%),
        linear-gradient(172deg, #2d4234 0%, #44624c 52%, #293e2e 52.5%, #1c2b20 100%);
    }}
    #maxos-desktop.wp-slate {{
      background:
        repeating-linear-gradient(45deg, rgba(255,255,255,0.02) 0px, rgba(255,255,255,0.02) 2px, transparent 2px, transparent 6px),
        linear-gradient(180deg, #323c48 0%, #242c36 100%);
    }}
    .maxos-icons {{
      position: absolute; top: 14px; left: 12px; display: flex; flex-direction: column;
      flex-wrap: wrap; max-height: calc(100% - 24px); gap: 8px; z-index: 2;
    }}
    .maxos-dicon {{
      width: 78px; padding: 5px 3px; border: 1px dotted transparent;
      background: transparent; color: #f6f4ec; cursor: pointer;
      display: flex; flex-direction: column; align-items: center; gap: 4px;
      text-shadow: 1px 1px 1px rgba(0,0,0,0.95); font-size: 11px; font-weight: 400; text-align: center;
    }}
    .maxos-dicon:hover {{ background: rgba(255,255,255,0.10); }}
    .maxos-dicon.sel {{ background: rgba(27, 77, 99, 0.72); border-color: #e6dfd0; }}
    .maxos-dicon svg {{ width: 32px; height: 32px; image-rendering: pixelated; filter: drop-shadow(1px 2px 1px rgba(0,0,0,0.55)); }}
    .maxos-win {{
      position: absolute; min-width: 320px; min-height: 220px;
      background: #dbd6c8; color: #16181a;
      border-top: 2px solid #f7f4ec; border-left: 2px solid #f7f4ec;
      border-right: 2px solid #4a473e; border-bottom: 2px solid #4a473e;
      box-shadow: 3px 5px 14px rgba(0,0,0,0.58);
      display: flex; flex-direction: column; overflow: hidden;
    }}
    .maxos-win.inactive {{ box-shadow: 2px 3px 8px rgba(0,0,0,0.35); }}
    .maxos-win-bar {{
      height: 24px; padding: 0 4px 0 6px; cursor: move; flex-shrink: 0;
      background: linear-gradient(90deg, #184a63 0%, #2b6f8a 65%, #4a8aa0 100%); color: #ffffff;
      display: flex; align-items: center; justify-content: space-between; font-size: 11px; font-weight: 700;
      border-bottom: 1px solid #103242;
    }}
    .maxos-win.inactive .maxos-win-bar {{ background: linear-gradient(90deg, #7c7a72 0%, #9b988e 100%); color: #e4e1d8; }}
    .maxos-win-title {{ display: flex; align-items: center; gap: 5px; }}
    .maxos-win-title svg {{ width: 14px; height: 14px; }}
    .maxos-win-btns {{ display: flex; gap: 3px; }}
    .maxos-wbtn {{
      width: 18px; height: 17px; border-top: 1px solid #fff; border-left: 1px solid #fff;
      border-right: 1px solid #4a473e; border-bottom: 1px solid #4a473e;
      background: #dbd6c8; color: #16181a; font-weight: 900; font-size: 10px; cursor: pointer; line-height: 1; padding: 0;
    }}
    .maxos-wbtn:active {{ border-top-color: #4a473e; border-left-color: #4a473e; border-right-color: #fff; border-bottom-color: #fff; }}
    .maxos-wbtn.cls {{ background: #c9584a; color: #fff; border-top-color: #f09b90; border-left-color: #f09b90; border-right-color: #632119; border-bottom-color: #632119; }}
    .maxos-menubar {{
      display: flex; gap: 10px; padding: 2px 8px; background: #dbd6c8; border-bottom: 1px solid #a8a293;
      font-size: 11px; color: #222; flex-shrink: 0;
    }}
    .maxos-win-body {{ flex: 1; overflow: auto; padding: 8px; font-size: 11.5px; background: #e6e2d6; }}
    .maxos-statusbar {{
      height: 20px; padding: 0 8px; background: #d4cfc0; border-top: 1px solid #a8a293;
      display: flex; align-items: center; justify-content: space-between; font-size: 10px; color: #3d3a33; flex-shrink: 0;
    }}
    #maxos-taskbar {{
      height: 30px; background: linear-gradient(180deg, #e4e0d3 0%, #c8c2b2 100%);
      border-top: 2px solid #f7f4ec; display: flex; align-items: center; gap: 5px;
      padding: 0 5px; flex-shrink: 0; z-index: 30; color: #16181a;
    }}
    #maxos-start-btn {{
      height: 23px; padding: 0 10px; border-top: 2px solid #6ab0c9; border-left: 2px solid #6ab0c9;
      border-right: 2px solid #103242; border-bottom: 2px solid #103242;
      background: linear-gradient(180deg, #2b6f8a, #194c63); color: #fff;
      font-weight: 800; font-size: 11px; cursor: pointer; letter-spacing: 0.02em;
    }}
    #maxos-task-list {{ display: flex; gap: 3px; flex: 1; overflow-x: auto; }}
    .maxos-tbtn {{
      height: 22px; padding: 0 8px; border-top: 1px solid #fff; border-left: 1px solid #fff;
      border-right: 1px solid #59554a; border-bottom: 1px solid #59554a;
      background: #dbd6c8; color: #16181a; font-size: 11px; font-weight: 700; cursor: pointer;
      display: flex; align-items: center; gap: 4px; white-space: nowrap;
    }}
    .maxos-tbtn svg {{ width: 13px; height: 13px; }}
    .maxos-tbtn.active {{
      background: #edeae0; border-top: 1px solid #59554a; border-left: 1px solid #59554a;
      border-right: 1px solid #fff; border-bottom: 1px solid #fff;
    }}
    #maxos-tray {{
      display: flex; align-items: center; gap: 8px; padding: 2px 8px; height: 22px;
      background: #cfc9b9; border-top: 1px solid #7d776a; border-left: 1px solid #7d776a;
      border-right: 1px solid #f7f4ec; border-bottom: 1px solid #f7f4ec; font-size: 10.5px; font-weight: 700;
    }}
    #maxos-start-menu {{
      position: absolute; bottom: 30px; left: 4px; width: 225px; z-index: 35;
      background: #dbd6c8; border-top: 2px solid #f7f4ec; border-left: 2px solid #f7f4ec;
      border-right: 2px solid #4a473e; border-bottom: 2px solid #4a473e;
      box-shadow: 4px 6px 18px rgba(0,0,0,0.6); overflow: hidden;
    }}
    #maxos-start-menu.hidden {{ display: none; }}
    .maxos-sm-hdr {{ background: linear-gradient(90deg, #184a63, #2b6f8a); color: #fff; padding: 7px 10px; font-weight: 800; font-size: 11.5px; }}
    .maxos-sm-item {{
      width: 100%; text-align: left; padding: 6px 10px; border: none; background: transparent;
      color: #16181a; font-size: 11.5px; font-weight: 600; cursor: pointer; display: flex; align-items: center; gap: 7px;
    }}
    .maxos-sm-item svg {{ width: 16px; height: 16px; }}
    .maxos-sm-item:hover {{ background: #1e5975; color: #fff; }}
    .maxos-sm-sep {{ height: 1px; background: #a8a293; border-bottom: 1px solid #f7f4ec; margin: 2px 6px; }}
    .os-btn {{
      padding: 3px 9px; border-top: 1px solid #fff; border-left: 1px solid #fff;
      border-right: 1px solid #59554a; border-bottom: 1px solid #59554a;
      background: #dbd6c8; color: #16181a; font-size: 11px; font-weight: 700; cursor: pointer;
    }}
    .os-btn:hover {{ background: #eae6da; }}
    .os-btn:active {{ border-top-color: #59554a; border-left-color: #59554a; border-right-color: #fff; border-bottom-color: #fff; }}
    .os-btn:disabled {{ opacity: 0.45; cursor: not-allowed; }}
    .os-sunken {{
      background: #ffffff; border-top: 2px solid #6e6a5e; border-left: 2px solid #6e6a5e;
      border-right: 2px solid #f7f4ec; border-bottom: 2px solid #f7f4ec;
    }}
    .os-table {{ width: 100%; border-collapse: collapse; font-size: 11px; background: #fff; }}
    .os-table th, .os-table td {{ padding: 4px 6px; border-bottom: 1px solid #dfd9c9; text-align: left; }}
    .os-table th {{ background: #d4cfc0; font-weight: 800; border-bottom: 1px solid #8c8678; }}
    .os-bar {{ height: 11px; background: #111b14; border: 1px inset #6e6a5e; overflow: hidden; }}
    .os-bar-fill {{ height: 100%; background: repeating-linear-gradient(90deg, #32c962 0px, #32c962 5px, #142619 5px, #142619 7px); }}
    .os-bar-fill.warn {{ background: repeating-linear-gradient(90deg, #e05242 0px, #e05242 5px, #2b1210 5px, #2b1210 7px); }}
    .os-urlbar {{ display: flex; gap: 4px; margin-bottom: 6px; align-items: center; }}
    .os-urlbar input {{ flex: 1; padding: 3px 6px; border: 2px inset #7d776a; background: #fff; font-size: 11px; font-family: 'Courier New', monospace; }}
    .os-webpage {{ background: #fff; border: 2px inset #7d776a; padding: 10px; min-height: 220px; line-height: 1.45; font-family: 'Verdana', sans-serif; font-size: 11px; }}
    .os-knock-grid {{ display: grid; grid-template-columns: 148px 1fr; gap: 7px; height: 100%; }}
    .os-knock-msg {{ padding: 5px 7px; margin-bottom: 4px; font-size: 11px; line-height: 1.4; border-bottom: 1px dotted #d6d0c0; }}
    .os-knock-msg.them strong {{ color: #184a63; }}
    .os-knock-msg.me strong {{ color: #7a3e1a; }}

    .highlight-box {{ background: #332a22; border-inline-start: 3px solid var(--amber); padding: 9px 12px; border-radius: 8px; font-size: 0.9rem; }}
    .clean-list {{ padding-inline-start: 18px; display: flex; flex-direction: column; gap: 6px; font-size: 0.88rem; line-height: 1.5; }}
    .save-row, .ending-card {{
      display: flex; justify-content: space-between; align-items: center; gap: 10px;
      padding: 10px 12px; border-radius: 10px; background: #2f2721; border: 1px solid #483b2f;
    }}
    .ending-card {{ flex-direction: column; align-items: flex-start; }}
    .ending-card.unlocked {{ border-color: var(--amber); background: #352b20; }}
    .row-actions {{ display: flex; gap: 6px; }}
    .sm-btn {{ padding: 6px 12px; border-radius: 8px; border: 1px solid var(--border-warm); background: #3b3129; color: var(--cream); font-weight: 700; font-size: 0.8rem; cursor: pointer; }}
    .sm-btn.primary {{ background: var(--amber); color: #1b140d; border-color: #fde68a; }}
    .settings-form {{ display: flex; flex-direction: column; gap: 12px; }}
    .settings-form label {{ display: flex; justify-content: space-between; align-items: center; gap: 10px; font-size: 0.9rem; font-weight: 600; }}
    .settings-form select {{ background: #332b24; color: var(--cream); border: 1px solid var(--border-warm); border-radius: 6px; padding: 5px 8px; }}
    .backlog-list {{ display: flex; flex-direction: column; gap: 6px; max-height: 55vh; overflow-y: auto; }}
    .muted {{ color: var(--muted); }}
    .small {{ font-size: 0.78rem; }}

    /* Compact Room Controls Bar (Lights & Carryables) */
    #room-controls-bar {{
      position: absolute; left: 10px; bottom: 10px; z-index: 22;
      display: flex; gap: 6px; flex-wrap: wrap; align-items: center;
      background: rgba(24, 21, 18, 0.84); border: 1px solid var(--border-warm);
      border-radius: 10px; padding: 3px 5px; backdrop-filter: blur(4px);
    }}
    .rc-btn {{
      background: #2f2822; color: var(--cream); border: 1px solid #6b5845;
      border-radius: 7px; padding: 3px 6px; font-size: 10px; font-weight: 700;
      cursor: pointer; transition: all 0.15s ease;
    }}
    .rc-btn:hover {{ background: #3f352d; }}
    .rc-btn.on {{ background: rgba(217, 119, 6, 0.34); border-color: var(--amber-soft); color: #fffbeb; }}
    .rc-btn.holding {{ background: rgba(15, 118, 110, 0.45); border-color: #5eead4; color: #f0fdfa; }}

    /* Live Lighting & Phaser 4 Post-FX Tweaker Panel */
    #fx-tweaker-panel {{
      position: absolute; left: 10px; bottom: 52px; z-index: 26; width: 256px;
      background: rgba(20, 17, 15, 0.94); border: 1px solid var(--border-warm);
      border-radius: 11px; padding: 10px 12px; backdrop-filter: blur(6px);
      font-size: 11px; color: var(--cream); box-shadow: 0 8px 24px rgba(0,0,0,0.5);
    }}
    #fx-tweaker-panel h4 {{ font-size: 12px; margin-bottom: 8px; display: flex; justify-content: space-between; align-items: center; color: var(--amber-soft); }}
    .fx-row {{ display: flex; flex-direction: column; gap: 2px; margin-bottom: 7px; }}
    .fx-row label {{ display: flex; justify-content: space-between; color: var(--muted); font-size: 11px; }}
    .fx-row input[type="range"] {{ width: 100%; accent-color: var(--amber-soft); cursor: pointer; }}
    .fx-actions {{ display: flex; gap: 6px; margin-top: 8px; }}
    .fx-actions button {{ flex: 1; padding: 5px; font-size: 11px; font-weight: 700; border-radius: 6px; border: 1px solid #6b5845; background: #2f2822; color: var(--cream); cursor: pointer; }}
    .fx-actions button:hover {{ background: #3f352d; }}

    #toast {{
      position: absolute; top: 62px; left: 50%; transform: translateX(-50%); z-index: 80;
      background: var(--sage); color: #fff; font-weight: 700; font-size: 0.85rem;
      padding: 7px 16px; border-radius: 999px; box-shadow: 0 6px 18px rgba(0, 0, 0, 0.4);
    }}
  </style>
</head>
<body>
  <div id="app-root">
    <div id="game-container"></div>

    <!-- Title Screen -->
    <div id="title-screen">
      <div class="title-card">
        <div class="title-portraits">
          <img src="{assets['portraits']['lumi_light']['shy']}" alt="Lumi" />
          <img src="{assets['portraits']['milo']['smiling']}" alt="Milo" />
          <img src="{assets['portraits']['roxy']['teasing']}" alt="Roxy" />
          <img src="{assets['portraits']['mira']['cheerful']}" alt="Mira" />
          <img src="{assets['portraits']['luca']['calm']}" alt="Luca" />
        </div>
        <h1>MYGAL</h1>
        <div id="title-subtitle">Different Worlds, Same Couch</div>
        <div id="title-tagline">A cozy retro JRPG &amp; visual-novel romantic comedy</div>
        <div class="title-actions">
          <button id="btn-new-game" class="menu-btn primary">New Game</button>
          <button id="btn-continue" class="menu-btn hidden">Continue</button>
          <div class="title-row">
            <button id="btn-title-load" class="menu-btn">Load Save</button>
            <button id="btn-title-endings" class="menu-btn">Endings</button>
          </div>
          <div class="title-row">
            <button id="btn-title-settings" class="menu-btn">Settings</button>
            <button id="btn-title-lang" class="menu-btn">العربية</button>
          </div>
        </div>
        <div id="engine-badge">Engine: Phaser 4 • Narrative: inkjs</div>
      </div>
    </div>

    <!-- In-World HUD -->
    <div id="game-hud" class="hidden">
      <div class="hud-left">
        <div id="hud-clock" class="hud-chip">Act 1 • Day 1 • Morning</div>
        <div id="hud-room" class="hud-chip room-chip">Milo's Living Room</div>
        <div id="hud-lumi-state" class="hud-chip hidden" data-state="light">Lumi: Light</div>
        <div id="hud-needs"></div>
        <div id="hud-objective"></div>
      </div>
      <div class="hud-right">
        <button id="hud-travel-btn" class="hud-btn">🗺 <span id="hud-travel-lbl">Travel</span></button>
        <button id="hud-phone-btn" class="hud-btn">📱 <span id="hud-phone-lbl">Phone</span><span id="phone-badge" class="badge-dot hidden">0</span></button>
        <button id="hud-journal-btn" class="hud-btn">📓 <span id="hud-journal-lbl">Notes</span></button>
        <button id="hud-gift-btn" class="hud-btn">🎁 <span id="hud-gift-lbl">Gift</span></button>
        <button id="hud-wait-btn" class="hud-btn">⏱ <span id="hud-wait-lbl">Wait</span></button>
        <button id="hud-save-btn" class="hud-btn">💾 <span id="hud-save-lbl">Save</span></button>
        <button id="hud-menu-btn" class="hud-btn">⚙ <span id="hud-menu-lbl">Menu</span></button>
      </div>
    </div>

    <button id="interact-pill" class="hidden"></button>

    <!-- Mobile Touch Controls -->
    <div id="mobile-controls" class="hidden">
      <div class="dpad">
        <div></div><button id="pad-up" class="pad-btn">▲</button><div></div>
        <button id="pad-left" class="pad-btn">◀</button><div></div><button id="pad-right" class="pad-btn">▶</button>
        <div></div><button id="pad-down" class="pad-btn">▼</button><div></div>
      </div>
      <button id="pad-act" class="pad-act">E</button>
    </div>

    <!-- VN Dialogue Overlay -->
    <div id="vn-overlay" class="hidden">
      <div id="story-illustration" class="hidden">
        <img id="story-illustration-image" alt="" />
        <span id="story-illustration-fixture" class="hidden"></span>
      </div>
      <div id="story-illustration-controls" class="hidden">
        <button id="story-illustration-next" class="vn-tool-btn" type="button">Continue</button>
        <button id="story-illustration-skip" class="vn-tool-btn" type="button">Skip illustration</button>
      </div>
      <div class="vn-stage">
        <div class="vn-portrait-row">
          <img id="vn-portrait" class="hidden" alt="Character portrait" />
        </div>
        <div id="vn-choices" class="hidden"></div>
        <div id="vn-card">
          <div class="vn-top-row">
            <span id="vn-speaker" class="hidden"></span>
            <div class="vn-tools">
              <button id="vn-backlog-btn" class="vn-tool-btn">Log</button>
              <button id="vn-auto-btn" class="vn-tool-btn">Auto</button>
            </div>
          </div>
          <div id="vn-text"></div>
        </div>
      </div>
    </div>

    <!-- Modal Backdrop -->
    
    <div id="maxos-overlay" class="hidden">
      <div id="maxos-monitor">
        <div class="maxos-led" title="Power ON"></div>
        <div class="maxos-screen-wrap">
        <div id="maxos-boot" class="hidden"></div>
        <div id="maxos-desktop">
          <div class="maxos-icons" id="maxos-icons"></div>
          <div id="maxos-windows"></div>
          <div id="maxos-start-menu" class="hidden"></div>
        </div>
        <div id="maxos-taskbar">
          <button id="maxos-start-btn">✦ Start</button>
          <div id="maxos-task-list"></div>
          <div id="maxos-tray">
            <span title="Alderbrook DSL 512 Kbps">DSL 512k</span>
            <span id="maxos-tray-ram">RAM</span>
            <span id="maxos-tray-clock">08:30 AM</span>
          </div>
        </div>
        </div>
      </div>
    </div>

    <div id="modal-backdrop" class="hidden">
      <div id="modal-panel"></div>
    </div>

        <!-- Discreet FX Settings Trigger (World Lights & Carryables are controlled in-world with F!) -->
    <div id="room-controls-bar" class="hidden">
      <button id="rc-fx" class="rc-btn" title="Lighting & Post-FX Settings">🎛️ FX</button>
    </div>

    <!-- Live Lighting & Post-FX Tweaker -->
    <div id="fx-tweaker-panel" class="hidden">
      <h4><span>🎛️ Lighting & Post-FX</span><button id="fx-close" style="background:none;border:none;color:#c2b5a3;cursor:pointer;font-size:13px;">✕</button></h4>
      <div class="fx-row"><label><span>Ambient Brightness</span><span id="fxv-amb">0.54</span></label><input id="fx-amb" type="range" min="0.10" max="1.00" step="0.02" value="0.54"></div>
      <div class="fx-row"><label><span>Window Sun / Moon</span><span id="fxv-sun">0.46</span></label><input id="fx-sun" type="range" min="0.00" max="1.40" step="0.02" value="0.46"></div>
      <div class="fx-row"><label><span>GI Floor Bounce</span><span id="fxv-gi">0.14</span></label><input id="fx-gi" type="range" min="0.00" max="0.80" step="0.02" value="0.14"></div>
      <div class="fx-row"><label><span>Depth Falloff / Vignette</span><span id="fxv-vig">0.42</span></label><input id="fx-vig" type="range" min="0.00" max="0.85" step="0.02" value="0.42"></div>
      <div class="fx-row"><label><span>Sunbeams Softness</span><span id="fxv-beam">0.00</span></label><input id="fx-beam" type="range" min="0.00" max="0.30" step="0.01" value="0.00"></div>
      <div class="fx-row"><label><span>Phaser 4 Bloom</span><span id="fxv-bloom">0.35</span></label><input id="fx-bloom" type="range" min="0.00" max="1.80" step="0.05" value="0.35"></div>
      <div class="fx-row"><label><span>Contrast / Grade</span><span id="fxv-con">1.08</span></label><input id="fx-con" type="range" min="0.80" max="1.35" step="0.02" value="1.08"></div>
      <div class="fx-actions">
        <button id="fx-reset">Reset</button>
        <button id="fx-copy">Copy Preset</button>
      </div>
    </div>

    <div id="toast" class="hidden"></div>
  </div>

  <!-- Pinned local Phaser and inkjs runtimes -->
  <script>{phaser_js}</script>
  <script>{ink_js}</script>

  <!-- Baked Procedural Pixel Art & Precompiled Bilingual Ink -->
  <script>
    window.MYGAL_ASSETS = {assets_json};
    window.MYGAL_MODULAR = {modular_json};
    window.MYGAL_INK_COMPILED = {ink_json};
    window.MYGAL_ILLUSTRATIONS = {illustrations_json};
    window.MYGAL_ILLUSTRATION_FIXTURE = {json.dumps(fixture)};
  </script>
  <script>
{engine_js}
  </script>
</body>
</html>
"""

    if variant:
        # The experiment must not contact an external font provider.
        html = "\n".join(line for line in html.split("\n") if "fonts.googleapis.com" not in line)
    output.write_text(html, encoding="utf-8")
    print(f"Built self-contained game: {output} ({output.stat().st_size / 1024:.1f} KB)")


if __name__ == "__main__":
    main()
