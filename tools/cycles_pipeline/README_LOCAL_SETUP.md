# MYGAL — Local Dev & Blender GPU Baking Setup

## 1. Prerequisites
- **Node.js 20+** & `npm` (for `MohamedXIV/mygal-better`: Phaser 4.2.1 + Vite 6.4.6 + TypeScript)
- **Python 3.10+** (`pip install -r requirements.txt` -> `numpy`, `pillow`)
- **Blender 4.2+ or 5.2 LTS** (optional if you only edit Phaser/JS; required when editing 3D geometry or re-baking Cycles GI lightmaps)
- **Aseprite** (optional, for editing `.aseprite` textures or `milo.aseprite`)

## 2. Re-Baking Cycles GI Lightmaps on Your GPU
All 4 Blender scripts in `pipeline/blender_cycles/` auto-detect **OPTIX -> CUDA -> HIP -> METAL -> ONEAPI** and fall back to CPU automatically.

```bash
# High-quality GPU bake (256 samples — ~5–15 seconds per pass on RTX/Apple Silicon!)
MYGAL_SAMPLES=256 blender --background --python pipeline/blender_cycles/blender_bake_raytraced_lightmaps.py
MYGAL_SAMPLES=256 blender --background --python pipeline/blender_cycles/blender_bake_cutaway_lightmaps.py
MYGAL_SAMPLES=256 blender --background --python pipeline/blender_cycles/blender_bake_upper_floor_lightmaps.py
MYGAL_SAMPLES=256 blender --background --python pipeline/blender_cycles/blender_bake_empty_room_lightmaps.py
```

On Windows PowerShell:
```powershell
$env:MYGAL_SAMPLES="256"
blender --background --python pipeline/blender_cycles/blender_bake_empty_room_lightmaps.py
```

## 3. Exporting Modular Packs & Standalone Previews
```bash
python pipeline/aseprite_modular_3d/export_ground_floor_v2_modular.py
python pipeline/aseprite_modular_3d/export_home_two_floors_phaser.py
python pipeline/aseprite_modular_3d/export_decor_build_mode.py
```
Outputs go to `previews/` (open directly in browser; do **not** commit generated `.html` files to `mygal-better` per `CONTRIBUTING.md`).
