# MYGAL — Different Worlds, Same Couch

A complete, original **light romantic comedy** retro 2D JRPG + visual-novel hybrid built with **Phaser 4.2.1**, **Ink / inkjs 2.2.4**, deterministic **procedural oblique 3/4 pixel art**, **Aseprite Lua sprite pipeline**, **Web Audio API**, and full **English + Arabic (RTL)** support.

## Quick Start

```bash
npm install
npm run assets:generate
npm run validate:content
npm run build:single
```

Then open the generated `mygal.html` directly in any modern browser (zero backend required), or run `npm run dev` with Vite.

## Project Structure

- `story/en/mygal.ink` & `story/ar/mygal.ink` — Complete 4-act authored Ink scripts (English & Arabic) with 4 hopeful ending families (`Honest Hearts`, `Choosing Gravity`, `Different Worlds, Found Family`, `Different Worlds, Same Couch`).
- `src/engine_bundle.js` — Phaser 4 world scene, inkjs narrative bridge, authoritative GameState & isolated belief ledger, Web Audio synthesizer, save/load, phone, journal, travel, and EN/AR RTL UI.
- `tools/generate_assets.py` — Deterministic procedural pixel-art pipeline generating 18 oblique 3/4 room backgrounds (6 rooms × day/dusk/night), 6 non-chibi adult character spritesheets, and 46 multi-expression portraits.
- `tools/aseprite/build_milo_aseprite.lua` — Native Aseprite Lua script generating the layered 16-frame 32×64 Milo Moretti pixel-art sprite sample.
- `tools/validate_content.py` — Cross-checks EN/AR knot parity, portrait expression coverage, ending reachability, and canon invariants.
- `tools/build_canvas_html.py` — Bundles the complete self-contained playable HTML build.
