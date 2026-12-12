# MYGAL — Engineering Handoff & Quickstart for Local / Antigravity / Neon

> **IMPORTANT FOR AGENTS (Antigravity / Neon)**:
> - **Start strictly from `main` + PR #89 (`feat/cycles-gi-two-floors-decor-handoff`)**.
> - **Do NOT close, merge, or modify open PRs `#84`–`#88`** (they may contain earlier N2 / Babylon work the owner wants to inspect manually later).
> - Follow `CONTRIBUTING.md`: always work in a focused branch & PR; never push directly to `main`; never commit generated `.html` previews, caches, or `node_modules`.

---

## 1. Quickstart — How to Start Locally (5 Steps)

1. **Checkout the branch**:
   ```bash
   git fetch origin
   git checkout feat/cycles-gi-two-floors-decor-handoff
   npm install
   ```
2. **Download binary assets & previews from Google Drive**:
   - **Drive Folder (`MYGAL_Cycles_GI_Handoff_Pack`)**: https://drive.google.com/drive/folders/1scHfpJjXVGZL3sCCqE_QRRdOXtScM9nx
   - **Active Dev Pack (`mygal_local_dev_handoff_pack.zip`)**: https://drive.google.com/file/d/1m0l_K6xjSxZJ9JtYXcMbXvlZzvlY3rcx/view?usp=drivesdk
   - **Safe Rollback Checkpoint (`mygal_two_floors_cycles_gi_checkpoint.zip`)**: https://drive.google.com/file/d/1q8dPhVapdCVRAu8IVUma9G8aX4aOl925/view?usp=drivesdk
3. **Unzip binary assets & Python 3D-to-Pixel exporters into the workspace**:
   - Unzip `mygal_local_dev_handoff_pack.zip` and copy `assets/` and `pipeline/aseprite_modular_3d/` into `tools/cycles_pipeline/`.
   - Keep `previews/*.html` outside git commits (open directly in browser as visual reference).
4. **Install Python dependencies (for regenerating modular PNGs / JSON)**:
   ```bash
   pip install -r tools/cycles_pipeline/requirements.txt
   ```
5. **(Optional) Re-bake Cycles GI Lightmaps on Local GPU (10–30× faster)**:
   All 4 Blender scripts in `tools/cycles_pipeline/pipeline/blender_cycles/` auto-detect **OPTIX -> CUDA -> HIP -> METAL -> ONEAPI** (with CPU fallback) and accept `MYGAL_SAMPLES`:
   ```bash
   MYGAL_SAMPLES=256 blender --background --python tools/cycles_pipeline/pipeline/blender_cycles/blender_bake_empty_room_lightmaps.py
   ```
   *(Windows PowerShell: `$env:MYGAL_SAMPLES="256"; blender --background --python ...`)*

---

## 2. Locked-In Visual & Lighting Pipeline Architecture
The owner explicitly locked in **3D-to-Pixel + Aseprite Textures + Blender Cycles 4-Bounce Raytraced GI** (do **not** revert to flat 2D):
- **Repo Stack**: `phaser@4.2.1`, `inkjs@2.2.4`, `vite@6.4.6`, `typescript@5.6.3`.
- **Canonical Naming (`AGENTS.md`)**: **MaxOS**, **Knock**, **PostDesk**, **Horizon**; characters **Milo**, **Mira**, **Lumi** (physical presence, no phone/digital literacy), **Roxy**.
- **Native Resolution**: `480×270` (`pixelArt: true`, `roundPixels: true`, `Phaser.Scale.FIT`).
- **3D Room Coordinate Space**: `X ∈ [-3.70, 3.70]`, `Y ∈ [0.00, 4.65]`, `Z ∈ [0.00, 2.70]`.
- **Blotch-Free Cycles GI**:
  - Separate `Diffuse Direct` (crisp sunbeams & shadows) + Gaussian-blurred `Diffuse Indirect` (eliminates 100% of OIDN blotches).
  - **4 Base Window Moods**: `morning`, `rainy`, `dusk`, `night` (window light only).
  - **Additive Indoor Lamp Passes**: composited on a `480×270` canvas (`globalCompositeOperation = "lighter"`) and multiplied over the scene (`Phaser.BlendModes.MULTIPLY`), while Phaser `Light2D` stays neutral/bright purely for normal-map relief on Milo & props.
- **Auto Wall/Fixture Cutaway (Bath 1 & Bath 2)**:
  - Entering `bath1` fades `bath1_wall_s`, `kitchen_upper`, `kitchen_stove`, and kettle steam while crossfading the tight `cutBox` Cycles cutaway lightmap patch.
  - Entering `bath2` (Upper Floor) fades `bath2_wall_s` and `milo_wardrobe` with its matching Upper Floor cutaway lightmap patch.

---

## 3. What Is Already Verified in the Handoff Pack
1. **Two-Floor Home (`previews/mygal_phaser_home_two_floors.html`)**:
   - Ground Floor (Living Room, Kitchenette, Bath 1 with 3 individually Y-sorted fixtures `bath1_vanity`, `bath1_toilet`, `bath1_tub`, Staircase, Front Entry) linked via Staircase to Upper Floor (Landing, Mira's Bedroom, Milo's Bedroom with MaxOS CRT desk, Bath 2 with Cutaway).
   - 32 Cycles lightmaps (`assets/lightmaps/ground_floor/` + `assets/lightmaps/upper_floor/`).
2. **Decor / Build Mode Prototype (`previews/mygal_phaser_decor_build_mode.html`)**:
   - Uses **Hybrid Cycles GI**: 6 architecture-only lightmaps (`assets/lightmaps/decor_empty/empty_*.png`) baked with movable furniture occluders removed -> **zero ghost shadows**.
   - Movable props (`sofa`, `coffee_table`, `tv_stand`, `floor_lamp`, `potted_plant`, `dining_table`, `bookshelf` + spawnable extras) have grounded moving contact shadows, continuous `sortY` updates, 12px snap grid, valid/blocked footprint preview, `localStorage` persistence, and instant collider rebuild.
   - Movable lights (`floor_lamp` + spawned lamps + `tv_stand`) paint real-time **wall-clipped** radial light pools (`lightClipPoly`, keeping light out of Bath 1) directly into the `MULTIPLY` lightmap canvas + move `Light2D` point lights at 60 FPS.

---

## 4. Ordered Implementation Backlog for Antigravity / Neon
1. **Asset Integration into `src/` & `public/assets/home/`**:
   - Export modular PNGs (`shell`, `props/*`, `lightmaps/*`) + `layout.json` from `tools/cycles_pipeline/pipeline/aseprite_modular_3d/` into `public/assets/home/`.
   - Port the Phaser 3.88.2 prototype scene (`export_home_two_floors_phaser.py` + `export_decor_build_mode.py`) into TypeScript modules under `src/` compatible with **`phaser@4.2.1`** (verify `Light2D`, `BlendModes.MULTIPLY`, and `CanvasTexture.refresh()` signatures).
2. **Dynamic Navigation Grid Hook**:
   - Wire `DecorMode` furniture placement/drop events to call `navigationGrid.invalidate(roomId)` in `src/world/navigation-grid.js` so autonomous characters (Mira, Lumi, Roxy) immediately pathfind around custom furniture layouts.
3. **Upper Floor Hybrid GI & Save-State Integration**:
   - Create `blender_bake_empty_upper_lightmaps.py` (mirroring `blender_bake_empty_room_lightmaps.py`) and bake on GPU (`MYGAL_SAMPLES=256`).
   - Move `localStorage` decor persistence into MYGAL's canonical local-first save schema.
4. **Interactive Hotspots & Narrative Hooks (`inkjs`)**:
   - Connect Milo's `maxos_desk` (Upper Floor) to launch **MaxOS** (`Knock`, `PostDesk`, `Horizon`).
   - Add interactable hotspots (Sofa, TV, Stove/Kettle, Front Entry) wired to `inkjs` scenes.
