#!/usr/bin/env python3
"""
MYGAL — Blender 5.2.4 LTS Cycles Bath-Cutaway Lightmap Baker
Identical 3D architecture, closed ceiling, 4th wall, and lighting physics as the main lightmap baker,
EXCEPT `bath_ws`, `k_upper`, and `k_stove` are set to `visible_camera = False` (still 100% solid to
raytracing, shadows, and 4-bounce GI!).
Outputs 8 blotch-free cutaway lightmaps: lightmap_cut_<pass>.png
"""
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


SCRIPT_DIR = os.path.join(os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")), "pipeline", "blender_cycles")
sys.path.insert(0, SCRIPT_DIR)
import blender_bake_raytraced_lightmaps as base


def main():
    scene = base.setup_scene()
    base.build_enclosed_room()

    # Hide ONLY the Bath/Kitchen occluders from the camera while keeping them 100% solid for shadows & GI!
    for name in ("bath_ws", "k_upper", "k_stove"):
        obj = bpy.data.objects.get(name)
        if obj is not None:
            obj.visible_camera = False
            print(f"CUTAWAY CAMERA-HIDE (still casts shadows & GI): {name}")

    tmp_dir = os.path.join(base.OUT_LM, "_tmp_cut")
    os.makedirs(tmp_dir, exist_ok=True)
    base.setup_compositor(scene, tmp_dir)

    passes = [
        "morning", "dusk", "rainy", "night",
        "lamp", "kitchen", "bath", "tv"
    ]

    for p in passes:
        base.clear_lights()
        is_lamp_pass = p in ("lamp", "kitchen", "bath", "tv")
        ind_sigma = 5.5

        if p == "morning":
            base.set_world((178, 214, 255), 1.05)
            base.add_light("sun_morning", 'SUN', (0, 0, 6), 11.5, (255, 232, 182), size=2.2,
                           dir_blender=(-0.36, -0.86, -0.68))
            base.add_window_portals(92, 52, 64, (176, 214, 255))
            floor_clamp, ind_boost, gain, shoulder = 0.24, 1.25, 1.34, 0.34

        elif p == "dusk":
            base.set_world((112, 108, 184), 0.55)
            base.add_light("sun_dusk", 'SUN', (0, 0, 6), 13.5, (255, 136, 54), size=2.8,
                           dir_blender=(0.82, -0.44, -0.36))
            base.add_light("win_n",  'AREA', (-0.80, -0.35, 1.72), 46, (150, 134, 210), size=1.60, dir_blender=(0.0, -0.96, -0.28), spread_deg=120)
            base.add_light("win_sw", 'AREA', (-4.05, 3.40, 1.65),  82, (255, 152, 86),  size=1.10, dir_blender=(0.96, 0.0, -0.28), spread_deg=115)
            base.add_light("win_e",  'AREA', (4.05, 3.10, 1.65),   32, (124, 118, 196), size=1.10, dir_blender=(-0.96, 0.0, -0.28), spread_deg=120)
            floor_clamp, ind_boost, gain, shoulder = 0.16, 1.15, 1.26, 0.36

        elif p == "rainy":
            base.set_world((136, 170, 216), 1.15)
            base.add_window_portals(115, 78, 82, (158, 194, 238))
            floor_clamp, ind_boost, gain, shoulder = 0.18, 1.25, 1.28, 0.36

        elif p == "night":
            base.set_world((32, 48, 96), 0.12)
            base.add_window_portals(14, 10, 10, (84, 128, 222))
            floor_clamp, ind_boost, gain, shoulder = 0.10, 1.0, 1.12, 0.42

        elif p == "lamp":
            base.set_world((0, 0, 0), 0.0)
            base.add_light("lamp_bulb", 'POINT', (-2.22, 0.72, 1.48), 145, (255, 186, 102), size=0.22)
            base.add_light("lamp_up",   'AREA',  (-2.22, 0.72, 1.64), 48,  (255, 200, 126), size=0.40,
                           dir_blender=(0.15, -0.15, 0.98), spread_deg=130)
            floor_clamp, ind_boost, gain, shoulder, ind_sigma = 0.0, 0.85, 1.28, 0.34, 6.5

        elif p == "kitchen":
            base.set_world((0, 0, 0), 0.0)
            base.add_light("kit_ceil",  'AREA', (2.48, 3.05, 2.48), 175, (255, 214, 152), size=0.85,
                           dir_blender=(0.0, 0.0, -1.0), spread_deg=128)
            base.add_light("kit_under", 'AREA', (2.52, 2.45, 1.48), 72,  (255, 202, 128), size=0.70,
                           dir_blender=(0.0, -0.25, -0.96), spread_deg=118)
            floor_clamp, ind_boost, gain, shoulder, ind_sigma = 0.0, 0.80, 1.28, 0.34, 6.5

        elif p == "bath":
            base.set_world((0, 0, 0), 0.0)
            base.add_light("bath_ceil", 'AREA', (2.48, 1.02, 2.46), 165, (255, 232, 188), size=0.72,
                           dir_blender=(-0.10, 0.0, -0.99), spread_deg=138)
            floor_clamp, ind_boost, gain, shoulder, ind_sigma = 0.0, 0.75, 1.32, 0.34, 6.5

        elif p == "tv":
            base.set_world((0, 0, 0), 0.0)
            base.add_light("tv_scr_lt", 'AREA', (-0.69, 3.16, 0.98), 105, (92, 182, 255), size=0.92,
                           dir_blender=(0.0, 0.92, -0.38), spread_deg=110)
            floor_clamp, ind_boost, gain, shoulder, ind_sigma = 0.0, 0.65, 1.25, 0.36, 6.5

        scene.frame_set(1)
        scene.render.filepath = os.path.join(tmp_dir, f"cut_{p}_dummy.png")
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
        out_path = os.path.join(base.OUT_LM, f"lightmap_cut_{p}.png")
        base.save_rgb_png(out_u8, out_path)
        print(f"BAKED CUTAWAY LIGHTMAP {p:8s} -> {out_path}")

    print("ALL 8 BATH-CUTAWAY CYCLES LIGHTMAPS BAKED OK!")


if __name__ == "__main__":
    main()
