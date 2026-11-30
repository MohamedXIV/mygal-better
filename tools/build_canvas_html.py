#!/usr/bin/env python3
"""
Builds the self-contained Canvas-playable MYGAL HTML game:
- Pins Phaser 4.2.1 and inkjs 2.2.4 from jsDelivr CDN (with graceful offline fallback)
- Inlines all deterministic procedural pixel art (18 rooms, 6 spritesheets, 45 portraits) as base64 data URIs
- Embeds both authored .ink scripts (English & Arabic)
"""
import base64
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT_HTML = ROOT.parent.parent / "output" / "mygal.html"
OUT_HTML.parent.mkdir(parents=True, exist_ok=True)


def to_data_uri(path: Path) -> str:
    data = base64.b64encode(path.read_bytes()).decode("ascii")
    return f"data:image/png;base64,{data}"


def main():
    manifest = json.loads((ROOT / "assets" / "generated" / "manifest.json").read_text(encoding="utf-8"))

    assets = {"rooms": {}, "sprites": {}, "portraits": {}}
    for rid, periods in manifest["rooms"].items():
        assets["rooms"][rid] = {p: to_data_uri(ROOT / rel) for p, rel in periods.items()}
    for cid, meta in manifest["sprites"].items():
        assets["sprites"][cid] = to_data_uri(ROOT / meta["path"])
    for cid, exprs in manifest["portraits"].items():
        assets["portraits"][cid] = {ex: to_data_uri(ROOT / rel) for ex, rel in exprs.items()}

    # Use hand-crafted Aseprite Milo spritesheet if available
    ase_milo = ROOT.parent / "aseprite_milo" / "milo_sheet.png"
    if ase_milo.exists():
        assets["sprites"]["milo"] = to_data_uri(ase_milo)

    # Load Modular Aseprite Room Shell + Standalone Props + Normal Maps + Layout JSON
    mod_root = ROOT.parent / "aseprite_modular_3d"
    modular = {"rooms": {}, "props": {}}
    layout_path = mod_root / "rooms" / "apartment_living_layout.json"
    if layout_path.exists():
        lay = json.loads(layout_path.read_text(encoding="utf-8"))
        shell_png = mod_root / "rooms" / f"{lay['shell']}.png"
        shell_n = mod_root / "rooms" / f"{lay['shell']}_n.png"
        modular["rooms"]["apartment_living"] = {
            "layout": lay,
            "shell": to_data_uri(shell_png),
            "shell_n": to_data_uri(shell_n) if shell_n.exists() else None,
        }
        seen_assets = set(p["asset"] for p in lay["props"])
        for aid in sorted(seen_assets):
            p_png = mod_root / "props" / f"{aid}.png"
            p_n = mod_root / "props" / f"{aid}_n.png"
            s_png = mod_root / "props" / f"{aid}_sheet.png"
            s_n = mod_root / "props" / f"{aid}_sheet_n.png"
            from PIL import Image
            w, h = Image.open(p_png).size
            entry = {
                "w": w, "h": h,
                "img": to_data_uri(p_png),
                "n": to_data_uri(p_n) if p_n.exists() else None,
            }
            if s_png.exists():
                sw, sh = Image.open(s_png).size
                entry["sheet"] = to_data_uri(s_png)
                entry["sheet_n"] = to_data_uri(s_n) if s_n.exists() else None
                entry["frames"] = max(1, sw // w)
            modular["props"][aid] = entry
    modular_json = json.dumps(modular, separators=(",", ":")).replace("</", "<\\/")

    ink_sources = {
        "en": (ROOT / "story" / "en" / "mygal.ink").read_text(encoding="utf-8"),
        "ar": (ROOT / "story" / "ar" / "mygal.ink").read_text(encoding="utf-8"),
    }
    engine_js = (ROOT / "src" / "engine_bundle.js").read_text(encoding="utf-8")

    # Escape </script> safely inside embedded JSON/JS
    assets_json = json.dumps(assets, separators=(",", ":")).replace("</", "<\\/")
    ink_json = json.dumps(ink_sources, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")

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
    #app-root {{ position: relative; width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; background: #171412; }}
    #game-container {{ width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; }}
    #game-container canvas {{ image-rendering: pixelated; image-rendering: crisp-edges; }}
    #title-screen {{
      position: absolute; inset: 0; z-index: 50;
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      padding: 20px;
      background: linear-gradient(180deg, rgba(24, 20, 17, 0.72), rgba(24, 20, 17, 0.92)), url("{assets['rooms']['apartment_living']['dusk']}") center/cover no-repeat;
    }}
    .title-card {{ width: min(460px, 94vw); background: rgba(31, 26, 22, 0.92); border: 2px solid var(--border-warm); border-radius: 16px; padding: 28px 24px 22px; text-align: center; box-shadow: 0 22px 50px rgba(0, 0, 0, 0.55); }}
    .title-portraits {{ display: flex; justify-content: center; gap: 10px; margin-bottom: 14px; }}
    .title-portraits img {{ width: 68px; height: 76px; object-fit: contain; image-rendering: pixelated; background: rgba(246, 239, 228, 0.08); border-radius: 10px; border: 1px solid rgba(217, 119, 6, 0.35); padding: 2px; }}
    .title-card h1 {{ font-size: 2.3rem; font-weight: 800; letter-spacing: 0.12em; color: #f6e7cf; }}
    #title-subtitle {{ color: var(--amber-soft); font-weight: 700; margin-top: 2px; font-size: 1rem; }}
    #title-tagline {{ color: var(--muted); font-size: 0.86rem; margin: 6px 0 18px; }}
    .title-actions {{ display: flex; flex-direction: column; gap: 9px; }}
    .menu-btn {{ padding: 11px 16px; border-radius: 10px; border: 1px solid var(--border-warm); background: #332b24; color: var(--cream); font-weight: 700; font-size: 0.95rem; cursor: pointer; transition: transform 0.12s, background 0.15s; }}
    .menu-btn:hover {{ background: #44382e; transform: translateY(-1px); }}
    .menu-btn.primary {{ background: var(--amber); border-color: #f59e0b; color: #1b140d; }}
    .menu-btn.primary:hover {{ background: var(--amber-soft); }}
    .title-row {{ display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }}
    #engine-badge {{ margin-top: 14px; font-size: 0.72rem; color: #9c8f7e; }}
    #game-hud {{ position: absolute; top: 10px; left: 10px; right: 10px; z-index: 20; display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: space-between; gap: 8px; pointer-events: none; }}
    .hud-left, .hud-right {{ display: flex; flex-wrap: wrap; align-items: center; gap: 6px; pointer-events: auto; }}
    .hud-chip {{ background: var(--panel-bg); border: 1px solid var(--border-warm); border-radius: 10px; padding: 6px 11px; font-size: 0.8rem; font-weight: 600; color: var(--cream); box-shadow: 0 4px 12px rgba(0, 0, 0, 0.35); }}
    .hud-chip.room-chip {{ color: #fde68a; }}
    #hud-lumi-state[data-state="light"] {{ border-color: #d4a853; color: #fef3c7; }}
    #hud-lumi-state[data-state="flicker"] {{ border-color: #f59e0b; color: #fde047; }}
    #hud-lumi-state[data-state="fire"] {{ border-color: #c084fc; color: #f3e8ff; }}
    .hud-btn {{ position: relative; background: var(--panel-bg); border: 1px solid var(--border-warm); border-radius: 10px; padding: 6px 10px; font-size: 0.78rem; font-weight: 700; color: var(--cream); cursor: pointer; transition: background 0.15s; }}
    .hud-btn:hover {{ background: #3f342b; }}
    .badge-dot {{ position: absolute; top: -5px; right: -5px; background: #dc2626; color: #fff; font-size: 0.68rem; font-weight: 800; padding: 1px 5px; border-radius: 99px; }}
    #hud-needs {{ display: flex; flex-wrap: wrap; gap: 5px; width: 100%; }}
    .need-pill {{ background: rgba(29,25,22,0.88); border: 1px solid var(--border-warm); border-radius: 8px; padding: 3px 8px; font-size: 0.74rem; color: var(--cream); }}
    .need-pill.need-low {{ border-color: #ef4444; background: rgba(127,29,29,0.85); color: #fee2e2; }}
    .need-pill.money-pill {{ border-color: #4d7c59; color: #bbf7d0; }}
    #hud-objective {{ width: 100%; max-width: 520px; margin-top: 2px; background: rgba(29, 25, 22, 0.82); border-inline-start: 3px solid var(--amber); padding: 5px 10px; border-radius: 6px; font-size: 0.78rem; color: #efe4d2; }}
    #interact-pill {{ position: absolute; bottom: 22px; left: 50%; transform: translateX(-50%); z-index: 22; background: rgba(28, 23, 19, 0.95); border: 2px solid var(--amber-soft); color: #fffbeb; font-weight: 700; font-size: 0.88rem; padding: 8px 18px; border-radius: 999px; cursor: pointer; box-shadow: 0 8px 22px rgba(0, 0, 0, 0.45); }}
    #mobile-controls {{ position: absolute; bottom: 16px; left: 14px; right: 14px; z-index: 18; display: none; justify-content: space-between; align-items: flex-end; pointer-events: none; }}
    @media (hover: none) and (pointer: coarse), (max-width: 760px) {{ #mobile-controls {{ display: flex; }} }}
    .dpad {{ display: grid; grid-template-columns: repeat(3, 40px); grid-template-rows: repeat(3, 40px); gap: 4px; pointer-events: auto; }}
    .pad-btn {{ background: rgba(31, 27, 24, 0.82); border: 1px solid var(--border-warm); border-radius: 8px; color: var(--cream); font-weight: 800; font-size: 0.95rem; touch-action: none; }}
    .pad-act {{ pointer-events: auto; width: 58px; height: 58px; border-radius: 50%; background: var(--amber); border: 2px solid #fde68a; color: #1b140d; font-weight: 800; font-size: 0.88rem; }}
    #vn-overlay {{ position: absolute; inset: 0; z-index: 35; display: flex; flex-direction: column; justify-content: flex-end; align-items: center; padding: 12px 14px 16px; background: linear-gradient(180deg, rgba(16, 13, 11, 0.08) 0%, rgba(16, 13, 11, 0.52) 100%); }}
    .vn-stage {{ width: min(860px, 98%); display: flex; flex-direction: column; gap: 8px; }}
    .vn-portrait-row {{ display: flex; align-items: flex-end; justify-content: flex-start; padding-inline: 16px; min-height: 150px; pointer-events: none; }}
    #vn-portrait {{ width: 168px; height: 188px; object-fit: contain; image-rendering: pixelated; filter: drop-shadow(0 8px 14px rgba(0, 0, 0, 0.55)); margin-bottom: -10px; }}
    #vn-choices {{ display: flex; flex-direction: column; gap: 7px; margin-bottom: 4px; }}
    .vn-choice-btn {{ text-align: start; padding: 11px 16px; border-radius: 10px; background: rgba(36, 30, 25, 0.96); border: 1.5px solid var(--amber); color: #fffbeb; font-size: 0.92rem; font-weight: 600; cursor: pointer; transition: background 0.14s, transform 0.12s; }}
    .vn-choice-btn:hover {{ background: #4a3a2c; transform: translateX(3px); }}
    body.rtl-mode .vn-choice-btn:hover {{ transform: translateX(-3px); }}
    #vn-card {{ background: rgba(25, 21, 18, 0.95); border: 1.5px solid var(--border-warm); border-top: 4px solid var(--amber); border-radius: 14px; padding: 14px 18px 14px; min-height: 118px; cursor: pointer; box-shadow: 0 14px 36px rgba(0, 0, 0, 0.6); }}
    .vn-top-row {{ display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px; }}
    #vn-speaker {{ display: inline-block; background: #3b3026; color: #fde68a; padding: 3px 11px; border-radius: 999px; font-weight: 800; font-size: 0.84rem; }}
    .vn-tools {{ display: flex; gap: 6px; }}
    .vn-tool-btn {{ background: #2f2721; border: 1px solid var(--border-warm); color: var(--muted); border-radius: 6px; padding: 3px 8px; font-size: 0.72rem; font-weight: 700; cursor: pointer; }}
    .vn-tool-btn.active-pill {{ background: var(--amber); color: #1b140d; border-color: #fde68a; }}
    #vn-text {{ font-size: 1.02rem; line-height: 1.62; color: #faf4ea; min-height: 48px; }}
    #modal-backdrop {{ position: absolute; inset: 0; z-index: 60; background: rgba(14, 11, 9, 0.72); backdrop-filter: blur(2px); display: flex; align-items: center; justify-content: center; padding: 14px; }}
    #modal-panel {{ width: min(500px, 96vw); max-height: 84vh; overflow-y: auto; background: #241e1a; border: 2px solid var(--border-warm); border-radius: 14px; padding: 18px; box-shadow: 0 20px 44px rgba(0, 0, 0, 0.65); }}
    .modal-hdr {{ display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; border-bottom: 1px solid #3f342a; padding-bottom: 10px; }}
    .modal-hdr h3 {{ font-size: 1.08rem; color: #fde68a; }}
    .icon-btn {{ background: #362d26; border: 1px solid var(--border-warm); color: var(--cream); width: 30px; height: 30px; border-radius: 8px; cursor: pointer; font-weight: 700; }}
    .grid-list {{ display: flex; flex-direction: column; gap: 8px; }}
    .list-card {{ display: flex; justify-content: space-between; align-items: center; padding: 11px 14px; border-radius: 10px; background: #2f2721; border: 1px solid #4c3e32; color: var(--cream); font-weight: 700; cursor: pointer; text-align: start; }}
    .list-card:hover {{ background: #3e332a; }}
    .active-card {{ border-color: var(--amber); }}
    .tag-pill {{ font-size: 0.74rem; padding: 3px 8px; border-radius: 99px; background: #3f352d; color: var(--muted); }}
    .tag-story {{ background: var(--amber); color: #1b140d; font-weight: 800; }}
    .msg-group {{ margin-bottom: 12px; }}
    .msg-sender {{ font-size: 0.78rem; font-weight: 800; color: #fde68a; margin-bottom: 4px; }}
    .msg-bubble {{ background: #302822; border: 1px solid #46392d; border-radius: 10px; padding: 8px 11px; margin-bottom: 6px; font-size: 0.88rem; line-height: 1.5; }}
    .phone-section h4, .journal-block h4 {{ font-size: 0.84rem; color: var(--amber-soft); margin: 10px 0 6px; text-transform: uppercase; letter-spacing: 0.04em; }}
    .highlight-box {{ background: #332a22; border-inline-start: 3px solid var(--amber); padding: 9px 12px; border-radius: 8px; font-size: 0.9rem; }}
    .clean-list {{ padding-inline-start: 18px; display: flex; flex-direction: column; gap: 6px; font-size: 0.88rem; line-height: 1.5; }}
    .save-row, .ending-card {{ display: flex; justify-content: space-between; align-items: center; gap: 10px; padding: 10px 12px; border-radius: 10px; background: #2f2721; border: 1px solid #483b2f; }}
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
    #room-controls-bar {{ position: absolute; left: 10px; bottom: 10px; z-index: 22; display: flex; gap: 6px; flex-wrap: wrap; align-items: center; background: rgba(24, 21, 18, 0.84); border: 1px solid var(--border-warm); border-radius: 10px; padding: 3px 5px; backdrop-filter: blur(4px); }}
    .rc-btn {{ background: #2f2822; color: var(--cream); border: 1px solid #6b5845; border-radius: 7px; padding: 3px 6px; font-size: 10px; font-weight: 700; cursor: pointer; transition: all 0.15s ease; }}
    .rc-btn:hover {{ background: #3f352d; }}
    #fx-tweaker-panel {{ position: absolute; left: 10px; bottom: 52px; z-index: 26; width: 256px; background: rgba(20, 17, 15, 0.94); border: 1px solid var(--border-warm); border-radius: 11px; padding: 10px 12px; backdrop-filter: blur(6px); font-size: 11px; color: var(--cream); box-shadow: 0 8px 24px rgba(0,0,0,0.5); }}
    #fx-tweaker-panel h4 {{ font-size: 12px; margin-bottom: 8px; display: flex; justify-content: space-between; align-items: center; color: var(--amber-soft); }}
    .fx-row {{ display: flex; flex-direction: column; gap: 2px; margin-bottom: 7px; }}
    .fx-row label {{ display: flex; justify-content: space-between; color: var(--muted); font-size: 11px; }}
    .fx-row input[type="range"] {{ width: 100%; accent-color: var(--amber-soft); cursor: pointer; }}
    .fx-actions {{ display: flex; gap: 6px; margin-top: 8px; }}
    .fx-actions button {{ flex: 1; padding: 5px; font-size: 11px; font-weight: 700; border-radius: 6px; border: 1px solid #6b5845; background: #2f2822; color: var(--cream); cursor: pointer; }}
    .fx-actions button:hover {{ background: #3f352d; }}
    #toast {{ position: absolute; top: 62px; left: 50%; transform: translateX(-50%); z-index: 80; background: var(--sage); color: #fff; font-weight: 700; font-size: 0.85rem; padding: 7px 16px; border-radius: 999px; box-shadow: 0 6px 18px rgba(0, 0, 0, 0.4); }}
  </style>
</head>
<body>
  <div id="app-root">
    <div id="game-container"></div>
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
    <div id="mobile-controls" class="hidden">
      <div class="dpad">
        <div></div><button id="pad-up" class="pad-btn">▲</button><div></div>
        <button id="pad-left" class="pad-btn">◀</button><div></div><button id="pad-right" class="pad-btn">▶</button>
        <div></div><button id="pad-down" class="pad-btn">▼</button><div></div>
      </div>
      <button id="pad-act" class="pad-act">E</button>
    </div>
    <div id="vn-overlay" class="hidden">
      <div class="vn-stage">
        <div class="vn-portrait-row"><img id="vn-portrait" class="hidden" alt="Character portrait" /></div>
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
    <div id="modal-backdrop" class="hidden"><div id="modal-panel"></div></div>
    <div id="room-controls-bar" class="hidden"><button id="rc-fx" class="rc-btn" title="Lighting & Post-FX Settings">🎛️ FX</button></div>
    <div id="fx-tweaker-panel" class="hidden">
      <h4><span>🎛️ Lighting & Post-FX</span><button id="fx-close" style="background:none;border:none;color:#c2b5a3;cursor:pointer;font-size:13px;">✕</button></h4>
      <div class="fx-row"><label><span>Ambient Brightness</span><span id="fxv-amb">0.54</span></label><input id="fx-amb" type="range" min="0.10" max="1.00" step="0.02" value="0.54"></div>
      <div class="fx-row"><label><span>Window Sun / Moon</span><span id="fxv-sun">0.46</span></label><input id="fx-sun" type="range" min="0.00" max="1.40" step="0.02" value="0.46"></div>
      <div class="fx-row"><label><span>GI Floor Bounce</span><span id="fxv-gi">0.14</span></label><input id="fx-gi" type="range" min="0.00" max="0.80" step="0.02" value="0.14"></div>
      <div class="fx-row"><label><span>Depth Falloff / Vignette</span><span id="fxv-vig">0.42</span></label><input id="fx-vig" type="range" min="0.00" max="0.85" step="0.02" value="0.42"></div>
      <div class="fx-row"><label><span>Sunbeams Softness</span><span id="fxv-beam">0.00</span></label><input id="fx-beam" type="range" min="0.00" max="0.30" step="0.01" value="0.00"></div>
      <div class="fx-row"><label><span>Phaser 4 Bloom</span><span id="fxv-bloom">0.35</span></label><input id="fx-bloom" type="range" min="0.00" max="1.80" step="0.05" value="0.35"></div>
      <div class="fx-row"><label><span>Contrast / Grade</span><span id="fxv-con">1.08</span></label><input id="fx-con" type="range" min="0.80" max="1.35" step="0.02" value="1.08"></div>
      <div class="fx-actions"><button id="fx-reset">Reset</button><button id="fx-copy">Copy Preset</button></div>
    </div>
    <div id="toast" class="hidden"></div>
  </div>
  <script src="https://cdn.jsdelivr.net/npm/phaser@4.2.1/dist/phaser.min.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/inkjs@2.2.4/dist/ink-full.js"></script>
  <script>
    window.MYGAL_ASSETS = {assets_json};
    window.MYGAL_MODULAR = {modular_json};
    window.MYGAL_INK_SOURCES = {ink_json};
  </script>
  <script>
{engine_js}
  </script>
</body>
</html>
"""

    OUT_HTML.write_text(html, encoding="utf-8")
    print(f"Built self-contained game: {OUT_HTML} ({OUT_HTML.stat().st_size / 1024:.1f} KB)")


if __name__ == "__main__":
    main()
