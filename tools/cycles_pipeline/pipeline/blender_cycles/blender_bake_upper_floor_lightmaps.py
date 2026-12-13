#!/usr/bin/env python3
"""
MYGAL — Blender 5.2.4 LTS Cycles Raytraced Enclosed-Room Lightmap Baker for UPPER FLOOR v2
Bakes 16 blotch-free Cycles Raytraced Irradiance Lightmaps (Direct + Smooth 4-bounce GI):
  8 Normal View passes (uf_<pass>.png):
    - 4 Window-Only Moods: morning, dusk, rainy, night
    - 4 Pure Additive Toggleable Lamps: mira_lamp, milo_lamp, bath2, maxos
  8 Bath 2 Cutaway passes (uf_cut_<pass>.png):
    - Identical physics/shadows/GI, with bath2_ws & milo_wardrobe hidden from camera ONLY!
"""
import math
import os
import sys
import numpy as np
import bpy

# === Portable GPU Auto-Configuration (OPTIX / CUDA / HIP / METAL -> CPU fallback) ===
def _mygal_enable_cycles_gpu(scene):
    import os, bpy
    want = os.environ.get("MYGAL_DEVICE", "GPU").upper()
    samples_env = os.environ.get("MYGAL_SAMPLES")
    if samples_env and samples_env.isdigit():
        scene.cycles.samples = int(samples_env)
    if want == "CPU":
        scene.cycles.device = "CPU"
        print(f"[MYGAL Cycles] Forced CPU | samples={scene.cycles.samples}")
        return
    try:
        prefs = bpy.context.preferences.addons["cycles"].preferences
        for backend in ("OPTIX", "CUDA", "HIP", "METAL", "ONEAPI"):
            try:
                prefs.compute_device_type = backend
                prefs.get_devices()
                gpu_devs = [d for d in prefs.devices if d.type != "CPU"]
                if gpu_devs:
                    for d in prefs.devices:
                        d.use = (d.type != "CPU")
                    scene.cycles.device = "GPU"
                    print(f"[MYGAL Cycles] Enabled {backend} GPU ({len(gpu_devs)} device(s)) | samples={scene.cycles.samples}")
                    return
            except Exception:
                continue
    except Exception as exc:
        print(f"[MYGAL Cycles] GPU probe skipped ({exc}), using CPU.")
    scene.cycles.device = "CPU"
    print(f"[MYGAL Cycles] Fallback CPU | samples={scene.cycles.samples}")

from mathutils import Vector

SCRIPT_DIR = os.path.join(os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")), "pipeline", "blender_cycles")
sys.path.insert(0, SCRIPT_DIR)
import blender_bake_raytraced_lightmaps as base

OUT_UF = os.path.join(os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")), "assets", "lightmaps", "upper_floor")
os.makedirs(OUT_UF, exist_ok=True)

X0, X1 = base.X0, base.X1
Y0, Y1 = base.Y0, base.Y1
Z1 = base.Z1


def build_upper_enclosed_room():
    m_oak    = base.make_bounce_mat("OakFloor", (218, 174, 124))
    m_mint   = base.make_bounce_mat("MintTile", (218, 236, 224))
    m_wall   = base.make_bounce_mat("CreamWall", (244, 236, 222))
    m_ceil   = base.make_bounce_mat("Ceiling", (248, 244, 236))
    m_wood   = base.make_bounce_mat("WoodBounce", (206, 162, 114))
    m_white  = base.make_bounce_mat("WhiteBounce", (242, 238, 232))
    m_peach  = base.make_bounce_mat("PeachBounce", (228, 164, 128))
    m_teal   = base.make_bounce_mat("TealBounce", (96, 136, 132))

    # 1. FLOORS
    base.add_box("floor_left",  X0, 1.35, Y0, Y1, -0.10, 0.0, m_oak)
    base.add_box("floor_bath2", 1.35, X1, Y0, 1.90, -0.10, 0.0, m_mint)
    base.add_box("floor_milo",  1.35, X1, 1.90, Y1, -0.10, 0.0, m_oak)

    # 2. OUTER WALLS WITH REAL WINDOW CUTOUTS (North Landing, West Mira, East Milo)
    base.add_wall_with_window("wall_n", 'y', -0.18, 0.18, X0 - 0.18, X1 + 0.18, 0.0, Z1 + 0.10,
                              -1.55, 0.05, 1.06, 2.34, m_wall)
    base.add_wall_with_window("wall_w", 'x', X0 - 0.18, 0.18, Y0, Y1 + 0.16, 0.0, Z1 + 0.10,
                              2.20, 3.30, 1.08, 2.24, m_wall)
    base.add_wall_with_window("wall_e", 'x', X1, 0.18, Y0, Y1 + 0.16, 0.0, Z1 + 0.10,
                              2.45, 3.55, 1.08, 2.24, m_wall)

    # 3. CLOSED CEILING + CLOSED 4TH (SOUTH) WALL
    base.add_box("closed_ceiling",    X0 - 0.20, X1 + 0.20, Y0 - 0.20, Y1 + 0.20, Z1, Z1 + 0.16, m_ceil, visible_camera=False)
    base.add_box("closed_south_wall", X0 - 0.20, X1 + 0.20, Y1, Y1 + 0.18, 0.0, Z1 + 0.10, m_wall, visible_camera=False)

    # 4. INTERIOR PARTITION WALLS
    wh = 1.65
    base.add_box("bath2_wn", 1.32, 1.44, 0.0, 0.55, 0.0, 2.48, m_wall)
    base.add_box("bath2_wt", 1.32, 1.44, 0.55, 1.80, 2.06, 2.48, m_wall)
    base.add_box("bath2_ws", 1.32, X1, 1.80, 1.92, 0.0, 2.42, m_wall)

    base.add_box("land_w1", X0, -2.05, 1.30, 1.42, 0.0, wh, m_wall)
    base.add_box("land_w2", -1.15, 0.25, 1.30, 1.42, 0.0, wh, m_wall)
    base.add_box("land_w3", 1.10, 1.42, 1.30, 1.42, 0.0, wh, m_wall)
    base.add_box("center_div", -0.12, 0.02, 1.38, Y1, 0.0, wh, m_wall)

    # 5. FURNITURE OCCLUDERS
    base.add_box("stair_rail", X0 + 0.06, -2.52, 1.12, 1.22, 0.0, 0.88, m_wood)
    base.add_box("bath2_tub",  2.84, X1 - 0.04, 0.08, 1.38, 0.0, 0.55, m_white)
    base.add_box("bath2_van",  1.51, 2.27, 0.06, 0.58, 0.0, 0.82, m_wood)
    base.add_box("mira_bed",   X0 + 0.08, -2.18, 2.02, 3.22, 0.0, 0.46, m_peach)
    base.add_box("mira_ns",    X0 + 0.10, -2.96, 3.44, 4.08, 0.0, 0.60, m_wood)
    base.add_box("mira_dress", -0.82, -0.18, 2.02, 3.26, 0.0, 0.88, m_wood)
    base.add_box("milo_bed",   0.08, 1.54, 2.05, 3.25, 0.0, 0.46, m_teal)
    base.add_box("milo_ns",    0.10, 0.72, 3.45, 4.08, 0.0, 0.60, m_wood)
    base.add_box("milo_wardrobe", 1.88, 3.12, 1.94, 2.46, 0.0, 2.02, m_wood)
    base.add_box("maxos_desk", 2.46, X1 - 0.06, 3.46, 4.46, 0.68, 0.76, m_wood)
    base.add_box("maxos_crt",  2.94, 3.52, 3.68, 4.24, 0.76, 1.24, m_white)


def add_uf_window_portals(north_e, west_e, east_e, sky_rgb):
    if north_e > 0:
        base.add_light("win_n", 'AREA', (-0.75, -0.35, 1.70), north_e, sky_rgb, size=1.50,
                       dir_blender=(0.0, -0.96, -0.28), spread_deg=120)
    if west_e > 0:
        base.add_light("win_w", 'AREA', (-4.05, 2.75, 1.66), west_e, sky_rgb, size=1.10,
                       dir_blender=(0.96, 0.0, -0.28), spread_deg=120)
    if east_e > 0:
        base.add_light("win_e", 'AREA', (4.05, 3.00, 1.66), east_e, sky_rgb, size=1.10,
                       dir_blender=(-0.96, 0.0, -0.28), spread_deg=120)


def bake_pass_set(scene, tmp_dir, prefix):
    passes = ["morning", "dusk", "rainy", "night", "mira_lamp", "milo_lamp", "bath2", "maxos"]
    for p in passes:
        base.clear_lights()
        is_lamp_pass = p in ("mira_lamp", "milo_lamp", "bath2", "maxos")
        ind_sigma = 5.5

        if p == "morning":
            base.set_world((178, 214, 255), 1.05)
            base.add_light("sun_morning", 'SUN', (0, 0, 6), 11.5, (255, 232, 182), size=2.2,
                           dir_blender=(-0.38, -0.82, -0.68))
            add_uf_window_portals(92, 58, 68, (176, 214, 255))
            floor_clamp, ind_boost, gain, shoulder = 0.24, 1.25, 1.34, 0.34

        elif p == "dusk":
            base.set_world((112, 108, 184), 0.55)
            base.add_light("sun_dusk", 'SUN', (0, 0, 6), 13.5, (255, 136, 54), size=2.8,
                           dir_blender=(0.82, -0.44, -0.36))
            base.add_light("win_n", 'AREA', (-0.75, -0.35, 1.70), 46, (150, 134, 210), size=1.50, dir_blender=(0.0, -0.96, -0.28), spread_deg=120)
            base.add_light("win_w", 'AREA', (-4.05, 2.75, 1.66),  88, (255, 152, 86),  size=1.10, dir_blender=(0.96, 0.0, -0.28), spread_deg=115)
            base.add_light("win_e", 'AREA', (4.05, 3.00, 1.66),   34, (124, 118, 196), size=1.10, dir_blender=(-0.96, 0.0, -0.28), spread_deg=120)
            floor_clamp, ind_boost, gain, shoulder = 0.16, 1.15, 1.26, 0.36

        elif p == "rainy":
            base.set_world((136, 170, 216), 1.15)
            add_uf_window_portals(115, 84, 86, (158, 194, 238))
            floor_clamp, ind_boost, gain, shoulder = 0.18, 1.25, 1.28, 0.36

        elif p == "night":
            base.set_world((32, 48, 96), 0.12)
            add_uf_window_portals(14, 11, 11, (84, 128, 222))
            floor_clamp, ind_boost, gain, shoulder = 0.10, 1.0, 1.12, 0.42

        elif p == "mira_lamp":
            base.set_world((0, 0, 0), 0.0)
            base.add_light("mira_bulb", 'POINT', (-3.25, 3.74, 1.08), 140, (255, 184, 102), size=0.22)
            base.add_light("mira_up",   'AREA',  (-3.25, 3.74, 1.22), 45,  (255, 198, 124), size=0.38,
                           dir_blender=(0.15, 0.0, 0.98), spread_deg=130)
            floor_clamp, ind_boost, gain, shoulder, ind_sigma = 0.0, 0.85, 1.30, 0.34, 6.5

        elif p == "milo_lamp":
            base.set_world((0, 0, 0), 0.0)
            base.add_light("milo_bulb", 'POINT', (0.45, 3.74, 1.08), 140, (255, 192, 114), size=0.22)
            base.add_light("milo_up",   'AREA',  (0.45, 3.74, 1.22), 45,  (255, 206, 136), size=0.38,
                           dir_blender=(0.10, 0.0, 0.99), spread_deg=130)
            floor_clamp, ind_boost, gain, shoulder, ind_sigma = 0.0, 0.85, 1.30, 0.34, 6.5

        elif p == "bath2":
            base.set_world((0, 0, 0), 0.0)
            base.add_light("bath2_ceil", 'AREA', (2.48, 0.96, 2.46), 165, (255, 232, 188), size=0.72,
                           dir_blender=(-0.10, 0.0, -0.99), spread_deg=138)
            floor_clamp, ind_boost, gain, shoulder, ind_sigma = 0.0, 0.75, 1.32, 0.34, 6.5

        elif p == "maxos":
            base.set_world((0, 0, 0), 0.0)
            base.add_light("maxos_crt_lt", 'AREA', (2.86, 3.96, 1.02), 110, (84, 194, 242), size=0.68,
                           dir_blender=(-0.92, 0.0, -0.38), spread_deg=115)
            floor_clamp, ind_boost, gain, shoulder, ind_sigma = 0.0, 0.65, 1.28, 0.36, 6.5

        scene.frame_set(1)
        scene.render.filepath = os.path.join(tmp_dir, f"{prefix}{p}_dummy.png")
        bpy.ops.render.render(write_still=False)

        def read_s(slot):
            for cand in (f"{slot}.png", f"{slot}0001.png", f"file_name{slot}.png", f"file_name{slot}0001.png", f"Unsaved{slot}.png", f"Unsaved{slot}0001.png"):
                fp = os.path.join(tmp_dir, cand)
                if os.path.exists(fp):
                    return base.load_png(fp)
            raise FileNotFoundError(slot)

        dir_lin = base.srgb_arr_to_lin(read_s("dir")[:, :, :3])
        ind_lin = base.srgb_arr_to_lin(read_s("ind")[:, :, :3])
        alpha_f = read_s("alpha")[:, :, 0]
        mask = alpha_f > 0.25

        ind_smooth = base.gaussian_blur_rgb(ind_lin * mask[:, :, None], ind_sigma)
        dir_clean = base.gaussian_blur_rgb(dir_lin, 0.8)

        irrad = dir_clean + ind_smooth * ind_boost
        irrad_tm = irrad / (1.0 + irrad * shoulder)
        lm_srgb = base.lin_to_srgb(irrad_tm * gain)

        if is_lamp_pass:
            out_rgb = np.where(mask[:, :, None], np.clip(lm_srgb, 0.0, 1.0), 0.0)
        else:
            lm_srgb = np.clip(floor_clamp + lm_srgb * (1.0 - floor_clamp), floor_clamp, 1.0)
            out_rgb = np.where(mask[:, :, None], lm_srgb, 1.0)

        out_u8 = np.clip(out_rgb * 255.0, 0, 255).astype(np.uint8)
        out_path = os.path.join(OUT_UF, f"{prefix}{p}.png")
        base.save_rgb_png(out_u8, out_path)
        print(f"BAKED UPPER LIGHTMAP {prefix}{p:10s} -> {out_path} (mean={out_u8[mask].mean():.1f})")


def main():
    scene = base.setup_scene()
    scene.cycles.samples = 48
    _mygal_enable_cycles_gpu(scene)
    build_upper_enclosed_room()
    tmp_dir = os.path.join(OUT_UF, "_tmp")
    os.makedirs(tmp_dir, exist_ok=True)
    base.setup_compositor(scene, tmp_dir)

    bake_pass_set(scene, tmp_dir, "uf_")

    for name in ("bath2_ws", "milo_wardrobe"):
        obj = bpy.data.objects.get(name)
        if obj is not None:
            obj.visible_camera = False
            print(f"UPPER CUTAWAY CAMERA-HIDE: {name}")
    bake_pass_set(scene, tmp_dir, "uf_cut_")

    print("ALL 16 UPPER FLOOR CYCLES LIGHTMAPS BAKED OK!")


if __name__ == "__main__":
    main()
