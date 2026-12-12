# MYGAL — Engineering Handoff for Antigravity / Neon

## 1. Context & Target Repository
- **Repo**: `https://github.com/MohamedXIV/mygal-better` (branch from `main` via focused PR; never push directly to `main`; do not commit generated `.html`, caches, or `node_modules` per `CONTRIBUTING.md`).
- **Stack**: `phaser@4.2.1`, `inkjs@2.2.4`, `vite@6.4.6`, `typescript@5.6.3`.
- **Canonical Naming (`AGENTS.md`)**: **MaxOS**, **Knock**, **PostDesk**, **Horizon**; characters **Milo**, **Mira**, **Lumi** (physical presence, no phone/digital literacy), **Roxy**.

## 2. Visual & Lighting Pipeline Architecture (Locked In)
The user explicitly chose **3D-to-Pixel + Aseprite Textures + Blender Cycles 4-Bounce Raytraced GI** (do **not** revert to flat 2D):
- **Native Resolution**: `480×270` (`pixelArt: true`, `roundPixels: true`, `Phaser.Scale.FIT`).
- **3D Room Coordinate Space**: `X ∈ [-3.70, 3.70]`, `Y ∈ [0.00, 4.65]`, `Z ∈ [0.00, 2.70]` (shared orthographic-perspective projection in `pipeline/aseprite_modular_3d/build_3d_pixel_modular_room.py`).
- **Blotch-Free Cycles GI Technique**:
  - Separate `Diffuse Direct` (sharp sunbeams & crisp shadows) from `Diffuse Indirect` (Gaussian-blurred `radius=2.2`, eliminating 100% of OIDN blotches).
  - **4 Base Window Moods**: `morning`, `rainy`, `dusk`, `night` (window light only).
  - **Additive Indoor Lamp Passes**: composited onto a `480×270` canvas (`globalCompositeOperation = "lighter"`) and multiplied over the scene (`Phaser.BlendModes.MULTIPLY`), while Phaser `Light2D` stays neutral/bright purely for normal-map relief on Milo & props.
- **Auto Wall/Fixture Cutaway (Bath 1 & Bath 2)**:
  - Entering `bath1` fades `bath1_wall_s`, `kitchen_upper`, `kitchen_stove`, and kettle steam while smoothly crossfading the tight `cutBox` Cycles cutaway lightmap patch (baked with those occluders hidden from camera only, preserving GI/shadows).
  - Entering `bath2` (Upper Floor) fades `bath2_wall_s` with its matching Upper Floor cutaway lightmap patch.

## 3. What Is Already Built & Verified
1. **Two-Floor Home (`mygal_phaser_home_two_floors.html` in local handoff pack)**:
   - Ground Floor (Living Room, Kitchenette, Bath 1 with 3 individually Y-sorted fixtures `bath1_vanity`, `bath1_toilet`, `bath1_tub`, Staircase, Front Entry) linked via Staircase to Upper Floor (Landing, Mira's Bedroom, Milo's Bedroom with MaxOS CRT desk, Bath 2 with Cutaway).
   - 32 Cycles lightmaps (`ground_floor` + `upper_floor`).
2. **Decor / Build Mode Prototype (`mygal_phaser_decor_build_mode.html` in local handoff pack)**:
   - Uses **Hybrid Cycles GI**: 6 architecture-only lightmaps (`decor_empty/empty_*.png`) baked with movable furniture occluders removed -> **zero ghost shadows**.
   - Movable items (`sofa`, `coffee_table`, `tv_stand`, `floor_lamp`, `potted_plant`, `dining_table`, `bookshelf` + spawnable extras) have live contact shadow ellipses, continuous `sortY` updates, 12px snap grid, valid/blocked footprint preview, `localStorage` persistence, and instant collider rebuild.
   - Movable light sources (`floor_lamp` + spawned lamps + `tv_stand`) paint real-time **wall-clipped** radial light pools (`lightClipPoly`, keeping light out of Bath 1) directly into the `MULTIPLY` lightmap canvas + move their `Light2D` point lights at 60 FPS.

## 4. Recommended Next Tasks for Antigravity / Neon
1. **Integrate Modular Assets into `mygal-better` (`src/`)**:
   - Extract the modular PNGs (`shell`, `props/*`, `lightmaps/*`) + `layout.json` into `public/assets/home/` (commit PNGs/JSON + Python/Blender tools under `tools/cycles_pipeline/`, **not** the standalone `.html` demos).
   - Wire `DecorMode` collider rebuild directly into `src/world/navigation-grid.js` by calling `navigationGrid.invalidate(roomId)` on furniture drop so autonomous NPCs (Mira, Lumi, Roxy) immediately pathfind around the user's custom layout.
2. **Port Decor / Build Mode to Upper Floor & Multi-Room Persistence**:
   - Bake `empty_upper_*.png` (architecture-only Upper Floor lightmaps) using the same pattern as `blender_bake_empty_room_lightmaps.py` on GPU (`MYGAL_SAMPLES=256`).
   - Connect `localStorage` / save-state schema to MYGAL's local-first save manager.
3. **Interactive Objects & Narrative Hooks (`inkjs`)**:
   - Bind Milo's `maxos_desk` (Upper Floor) to launch **MaxOS** (`Knock`, `PostDesk`, `Horizon`).
   - Add interactable hotspots (Sofa, TV, Stove/Kettle, Front Entry) for `inkjs` scenes and autonomous character schedules.
4. **Phaser 4.2.1 Migration Check**:
   - The standalone prototypes use Phaser 3.88.2 CDN; when porting into `mygal-better` (`phaser@4.2.1`), verify `Light2D` pipeline API and `BlendModes.MULTIPLY` / `CanvasTexture.refresh()` signatures against Phaser 4.2.1.
