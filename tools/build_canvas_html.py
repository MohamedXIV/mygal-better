#!/usr/bin/env python3
"""
Builds the self-contained playable MYGAL HTML game into dist/mygal.html:
- Pins Phaser 4.2.1 and inkjs 2.2.4 from jsDelivr CDN (with graceful offline fallback)
- Inlines all deterministic procedural pixel art (18 rooms, 6 spritesheets, 46 portraits)
- Embeds both authored .ink scripts (English & Arabic)
"""
import base64
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT_HTML = ROOT / "dist" / "mygal.html"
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

    ink_sources = {
        "en": (ROOT / "story" / "en" / "mygal.ink").read_text(encoding="utf-8"),
        "ar": (ROOT / "story" / "ar" / "mygal.ink").read_text(encoding="utf-8"),
    }
    engine_js = (ROOT / "src" / "engine_bundle.js").read_text(encoding="utf-8")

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
    :root {{ --bg-dark:#1d1916; --panel-bg:rgba(31,27,24,0.94); --border-warm:#5c4b3b; --cream:#f6efe4; --muted:#c2b5a3; --amber:#d97706; --amber-soft:#f59e0b; --sage:#4d7c59; }}
    * {{ box-sizing:border-box; margin:0; padding:0; -webkit-tap-highlight-color:transparent; }}
    html, body {{ width:100%; height:100%; overflow:hidden; background:var(--bg-dark); color:var(--cream); font-family:'Inter','Cairo',system-ui,sans-serif; }}
    body.rtl-mode {{ font-family:'Cairo','Inter',system-ui,sans-serif; }}
    .hidden {{ display:none !important; }}
    #app-root {{ position:relative; width:100%; height:100%; display:flex; align-items:center; justify-content:center; background:#171412; }}
    #game-container {{ width:100%; height:100%; display:flex; align-items:center; justify-content:center; }}
    #game-container canvas {{ image-rendering:pixelated; image-rendering:crisp-edges; }}
    #title-screen {{ position:absolute; inset:0; z-index:50; display:flex; flex-direction:column; align-items:center; justify-content:center; padding:20px; background:linear-gradient(180deg,rgba(24,20,17,0.72),rgba(24,20,17,0.92)), url("{assets['rooms']['apartment_living']['dusk']}") center/cover no-repeat; }}
    .title-card {{ width:min(460px,94vw); background:rgba(31,26,22,0.92); border:2px solid var(--border-warm); border-radius:16px; padding:28px 24px 22px; text-align:center; box-shadow:0 22px 50px rgba(0,0,0,0.55); }}
    .title-portraits {{ display:flex; justify-content:center; gap:10px; margin-bottom:14px; }}
    .title-portraits img {{ width:68px; height:76px; object-fit:contain; image-rendering:pixelated; background:rgba(246,239,228,0.08); border-radius:10px; border:1px solid rgba(217,119,6,0.35); padding:2px; }}
    .title-card h1 {{ font-size:2.3rem; font-weight:800; letter-spacing:0.12em; color:#f6e7cf; }}
    #title-subtitle {{ color:var(--amber-soft); font-weight:700; margin-top:2px; font-size:1rem; }}
    #title-tagline {{ color:var(--muted); font-size:0.86rem; margin:6px 0 18px; }}
    .title-actions {{ display:flex; flex-direction:column; gap:9px; }}
    .menu-btn {{ padding:11px 16px; border-radius:10px; border:1px solid var(--border-warm); background:#332b24; color:var(--cream); font-weight:700; font-size:0.95rem; cursor:pointer; }}
    .menu-btn.primary {{ background:var(--amber); border-color:#f59e0b; color:#1b140d; }}
    .title-row {{ display:grid; grid-template-columns:1fr 1fr; gap:8px; }}
    #engine-badge {{ margin-top:14px; font-size:0.72rem; color:#9c8f7e; }}
    #game-hud {{ position:absolute; top:10px; left:10px; right:10px; z-index:20; display:flex; flex-wrap:wrap; align-items:flex-start; justify-content:space-between; gap:8px; pointer-events:none; }}
    .hud-left, .hud-right {{ display:flex; flex-wrap:wrap; align-items:center; gap:6px; pointer-events:auto; }}
    .hud-chip {{ background:var(--panel-bg); border:1px solid var(--border-warm); border-radius:10px; padding:6px 11px; font-size:0.8rem; font-weight:600; color:var(--cream); }}
    .hud-chip.room-chip {{ color:#fde68a; }}
    .hud-btn {{ position:relative; background:var(--panel-bg); border:1px solid var(--border-warm); border-radius:10px; padding:6px 10px; font-size:0.78rem; font-weight:700; color:var(--cream); cursor:pointer; }}
    .badge-dot {{ position:absolute; top:-5px; right:-5px; background:#dc2626; color:#fff; font-size:0.68rem; font-weight:800; padding:1px 5px; border-radius:99px; }}
    #hud-objective {{ width:100%; max-width:520px; margin-top:2px; background:rgba(29,25,22,0.82); border-inline-start:3px solid var(--amber); padding:5px 10px; border-radius:6px; font-size:0.78rem; color:#efe4d2; }}
    #interact-pill {{ position:absolute; bottom:22px; left:50%; transform:translateX(-50%); z-index:22; background:rgba(28,23,19,0.95); border:2px solid var(--amber-soft); color:#fffbeb; font-weight:700; font-size:0.88rem; padding:8px 18px; border-radius:999px; cursor:pointer; }}
    #mobile-controls {{ position:absolute; bottom:16px; left:14px; right:14px; z-index:18; display:none; justify-content:space-between; align-items:flex-end; pointer-events:none; }}
    @media (hover:none) and (pointer:coarse), (max-width:760px) {{ #mobile-controls {{ display:flex; }} }}
    .dpad {{ display:grid; grid-template-columns:repeat(3,40px); grid-template-rows:repeat(3,40px); gap:4px; pointer-events:auto; }}
    .pad-btn {{ background:rgba(31,27,24,0.82); border:1px solid var(--border-warm); border-radius:8px; color:var(--cream); font-weight:800; touch-action:none; }}
    .pad-act {{ pointer-events:auto; width:58px; height:58px; border-radius:50%; background:var(--amber); border:2px solid #fde68a; color:#1b140d; font-weight:800; }}
    #vn-overlay {{ position:absolute; inset:0; z-index:35; display:flex; flex-direction:column; justify-content:flex-end; align-items:center; padding:12px 14px 16px; background:linear-gradient(180deg,rgba(16,13,11,0.08),rgba(16,13,11,0.52)); }}
    .vn-stage {{ width:min(860px,98%); display:flex; flex-direction:column; gap:8px; }}
    .vn-portrait-row {{ display:flex; align-items:flex-end; justify-content:flex-start; padding-inline:16px; min-height:150px; pointer-events:none; }}
    #vn-portrait {{ width:168px; height:188px; object-fit:contain; image-rendering:pixelated; margin-bottom:-10px; }}
    #vn-choices {{ display:flex; flex-direction:column; gap:7px; margin-bottom:4px; }}
    .vn-choice-btn {{ text-align:start; padding:11px 16px; border-radius:10px; background:rgba(36,30,25,0.96); border:1.5px solid var(--amber); color:#fffbeb; font-size:0.92rem; font-weight:600; cursor:pointer; }}
    #vn-card {{ background:rgba(25,21,18,0.95); border:1.5px solid var(--border-warm); border-top:4px solid var(--amber); border-radius:14px; padding:14px 18px; min-height:118px; cursor:pointer; }}
    .vn-top-row {{ display:flex; justify-content:space-between; align-items:center; margin-bottom:6px; }}
    #vn-speaker {{ display:inline-block; background:#3b3026; color:#fde68a; padding:3px 11px; border-radius:999px; font-weight:800; font-size:0.84rem; }}
    .vn-tools {{ display:flex; gap:6px; }}
    .vn-tool-btn {{ background:#2f2721; border:1px solid var(--border-warm); color:var(--muted); border-radius:6px; padding:3px 8px; font-size:0.72rem; font-weight:700; cursor:pointer; }}
    .vn-tool-btn.active-pill {{ background:var(--amber); color:#1b140d; }}
    #vn-text {{ font-size:1.02rem; line-height:1.62; color:#faf4ea; min-height:48px; }}
    #modal-backdrop {{ position:absolute; inset:0; z-index:60; background:rgba(14,11,9,0.72); display:flex; align-items:center; justify-content:center; padding:14px; }}
    #modal-panel {{ width:min(500px,96vw); max-height:84vh; overflow-y:auto; background:#241e1a; border:2px solid var(--border-warm); border-radius:14px; padding:18px; }}
    .modal-hdr {{ display:flex; justify-content:space-between; align-items:center; margin-bottom:14px; border-bottom:1px solid #3f342a; padding-bottom:10px; }}
    .modal-hdr h3 {{ font-size:1.08rem; color:#fde68a; }}
    .icon-btn {{ background:#362d26; border:1px solid var(--border-warm); color:var(--cream); width:30px; height:30px; border-radius:8px; cursor:pointer; font-weight:700; }}
    .grid-list {{ display:flex; flex-direction:column; gap:8px; }}
    .list-card {{ display:flex; justify-content:space-between; align-items:center; padding:11px 14px; border-radius:10px; background:#2f2721; border:1px solid #4c3e32; color:var(--cream); font-weight:700; cursor:pointer; }}
    .active-card {{ border-color:var(--amber); }}
    .tag-pill {{ font-size:0.74rem; padding:3px 8px; border-radius:99px; background:#3f352d; color:var(--muted); }}
    .tag-story {{ background:var(--amber); color:#1b140d; font-weight:800; }}
    .msg-group {{ margin-bottom:12px; }}
    .msg-sender {{ font-size:0.78rem; font-weight:800; color:#fde68a; margin-bottom:4px; }}
    .msg-bubble {{ background:#302822; border:1px solid #46392d; border-radius:10px; padding:8px 11px; margin-bottom:6px; font-size:0.88rem; line-height:1.5; }}
    .phone-section h4, .journal-block h4 {{ font-size:0.84rem; color:var(--amber-soft); margin:10px 0 6px; text-transform:uppercase; }}
    .highlight-box {{ background:#332a22; border-inline-start:3px solid var(--amber); padding:9px 12px; border-radius:8px; font-size:0.9rem; }}
    .clean-list {{ padding-inline-start:18px; display:flex; flex-direction:column; gap:6px; font-size:0.88rem; }}
    .save-row, .ending-card {{ display:flex; justify-content:space-between; align-items:center; gap:10px; padding:10px 12px; border-radius:10px; background:#2f2721; border:1px solid #483b2f; }}
    .ending-card {{ flex-direction:column; align-items:flex-start; }}
    .ending-card.unlocked {{ border-color:var(--amber); background:#352b20; }}
    .row-actions {{ display:flex; gap:6px; }}
    .sm-btn {{ padding:6px 12px; border-radius:8px; border:1px solid var(--border-warm); background:#3b3129; color:var(--cream); font-weight:700; font-size:0.8rem; cursor:pointer; }}
    .sm-btn.primary {{ background:var(--amber); color:#1b140d; }}
    .settings-form {{ display:flex; flex-direction:column; gap:12px; }}
    .settings-form label {{ display:flex; justify-content:space-between; align-items:center; gap:10px; font-size:0.9rem; font-weight:600; }}
    .settings-form select {{ background:#332b24; color:var(--cream); border:1px solid var(--border-warm); border-radius:6px; padding:5px 8px; }}
    .backlog-list {{ display:flex; flex-direction:column; gap:6px; max-height:55vh; overflow-y:auto; }}
    .muted {{ color:var(--muted); }} .small {{ font-size:0.78rem; }}
    #toast {{ position:absolute; top:62px; left:50%; transform:translateX(-50%); z-index:80; background:var(--sage); color:#fff; font-weight:700; font-size:0.85rem; padding:7px 16px; border-radius:999px; }}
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
        <div id="hud-objective"></div>
      </div>
      <div class="hud-right">
        <button id="hud-travel-btn" class="hud-btn">🗺 <span id="hud-travel-lbl">Travel</span></button>
        <button id="hud-phone-btn" class="hud-btn">📱 <span id="hud-phone-lbl">Phone</span><span id="phone-badge" class="badge-dot hidden">0</span></button>
        <button id="hud-journal-btn" class="hud-btn">📓 <span id="hud-journal-lbl">Notes</span></button>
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
    <div id="toast" class="hidden"></div>
  </div>
  <script src="https://cdn.jsdelivr.net/npm/phaser@4.2.1/dist/phaser.min.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/inkjs@2.2.4/dist/ink-full.js"></script>
  <script>window.MYGAL_ASSETS = {assets_json}; window.MYGAL_INK_SOURCES = {ink_json};</script>
  <script>{engine_js}</script>
</body>
</html>"""

    OUT_HTML.write_text(html, encoding="utf-8")
    print(f"Built self-contained game: {OUT_HTML} ({OUT_HTML.stat().st_size / 1024:.1f} KB)")


if __name__ == "__main__":
    main()
