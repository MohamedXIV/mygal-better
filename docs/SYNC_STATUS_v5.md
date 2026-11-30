# MYGAL v5 Sync Status (3D-to-Pixel Modular Engine + Phaser 4 Dynamic Lights)

## Committed Directly to `main`
- `assets/modular_3d/rooms/apartment_living_layout.json` — Exact 3D-projected modular Dollhouse layout, colliders, trapezoid walk bounds, interactables, Smart Objects, tabletop snap surfaces, carryable items, and dynamic light definitions.
- `tools/build_canvas_html.py` — Updated self-contained Canvas builder embedding `window.MYGAL_MODULAR`, hand-crafted Aseprite Milo sprite, and live Phaser 4 Lighting & Post-FX Tweaker UI (`🎛️ FX`).

## Included in `mygal_repo_sync_pack_v5.zip` (Saved in Google Drive `MYGAL Game Art`)
The following large source & binary asset files (exceeding single-call text payload limits) are bundled cleanly with exact repo paths in `mygal_repo_sync_pack_v5.zip`:
- `src/engine_bundle.js` (181 KB — Phases 2, 3, 3.5 + Modular 3D-to-Pixel room rendering + Phaser 4 `Light2D`/Post-FX + in-world `[F]` light toggles & carryable props + live character contact shadows + exact 3D colliders)
- `story/en/mygal.ink` & `story/ar/mygal.ink` (42 EN/AR knots, 8 endings, playable Mira interludes, timeline continuity guards, autonomous NPC initiative knots)
- `tools/generate_assets.py`, `tools/validate_content.py`, `tools/build_3d_pixel_modular_room.py`
- `assets/modular_3d/rooms/` & `assets/modular_3d/props/` (all standalone modular PNGs + exact 3D tangent-space `_n.png` Normal Maps)

## One-Command Local Sync
```bash
unzip -o mygal_repo_sync_pack_v5.zip -d .
git add .
git commit -m "feat: sync MYGAL Phases 2-3.5 + 3D modular living room & Phaser 4 lighting"
git push origin main
```
