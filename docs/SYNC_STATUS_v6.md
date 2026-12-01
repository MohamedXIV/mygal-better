# MYGAL v6 Sync Status (5 Modular 3D-to-Pixel Rooms + Phaser 4 Dynamic Lighting)

## Committed Directly to `main`
- `assets/modular_3d/rooms/apartment_living_layout.json` — Living Room v5 layout, colliders, trapezoid bounds, carryables, dynamic skyline & lights.
- `assets/modular_3d/rooms/apartment_bedroom_layout.json` — Bedroom v2 layout (SE corner PC desk, pleated curtains, dynamic skyline, carryable mug).
- `assets/modular_3d/rooms/cafe_layout.json` — Neighborhood Café layout (booth, bistro table, espresso bar, brass pendants, carryable latte & croissant).
- `assets/modular_3d/rooms/fast_food_diner_layout.json` — Fast-Food Diner layout (mint/cream tiles, red vinyl booths, jukebox, red/chrome counter, grill, carryable burger tray & shake).
- `assets/modular_3d/rooms/corner_mart_layout.json` — Corner Mini-Mart layout (illuminated coolers, produce crates, gondola aisles, hot-bun steamer, carryable snack basket & cold drink).
- `tools/build_canvas_html.py` — Auto-discovers all `*_layout.json` rooms and `*_day/dusk/night.png` window variants.

## Full Backup & Large Binary/Source Pack (`mygal_repo_sync_pack_v6.zip`)
Saved in Google Drive (`MYGAL Game Art`) with all 220 files:
- `src/engine_bundle.js` (185 KB)
- `story/en/mygal.ink` & `story/ar/mygal.ink`
- `tools/modular_3d/*.py` (all 5 3D-to-pixel room generators)
- `assets/modular_3d/rooms/*.png` & `assets/modular_3d/props/*.png` (all shells, props, normal maps, day/dusk/night windows)
- `dist/mygal.html` (self-contained playable build)

## One-Command Local Sync
```bash
unzip -o mygal_repo_sync_pack_v6.zip -d .
git add .
git commit -m "feat: sync MYGAL v6 (5 modular 3D rooms + engine + assets)"
git push origin main
```
