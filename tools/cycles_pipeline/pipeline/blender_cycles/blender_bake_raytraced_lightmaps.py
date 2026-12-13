#!/usr/bin/env python3
"""
MYGAL — Blender 5.2.4 LTS Cycles Raytraced Enclosed-Room Lightmap Baker (v4: Blotch-Free Direct+SmoothGI + Cinema Contrast!)
Builds the EXACT 3D Ground Floor v2 architecture with closed ceiling, closed 4th wall, and real window cutouts.
"""
import math
import os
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

import bmesh
from mathutils import Vector

OUT_LM = os.path.join(os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")), "assets", "lightmaps", "ground_floor")
os.makedirs(OUT_LM, exist_ok=True)

W, H = 480, 270
X0, X1 = -3.70, 3.70
Y0, Y1 = 0.00, 4.65
Z1 = 2.70

CAM_POS = Vector((0.0, -10.65, 7.05))
CAM_TARGET = Vector((0.0, -2.05, 0.90))
FOV_Y_DEG = 32.0


def srgb_to_lin(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def rgb_lin(r, g, b):
    return (srgb_to_lin(r / 255.0), srgb_to_lin(g / 255.0), srgb_to_lin(b / 255.0), 1.0)


def lin_to_srgb(x):
    x = np.clip(x, 0.0, 1.0)
    return np.where(x <= 0.0031308, x * 12.92, 1.055 * (x ** (1.0 / 2.4)) - 0.055)


def srgb_arr_to_lin(a):
    return np.where(a <= 0.04045, a / 12.92, ((a + 0.055) / 1.055) ** 2.4)


def gaussian_blur_rgb(arr, sigma):
    if sigma <= 0.1:
        return arr
    rad = int(math.ceil(sigma * 3.0))
    xs = np.arange(-rad, rad + 1, dtype=np.float32)
    k = np.exp(-0.5 * (xs / sigma) ** 2)
    k /= k.sum()
    pad_x = np.pad(arr, ((0, 0), (rad, rad), (0, 0)), mode='edge')
    tmp = np.zeros_like(arr)
    for i, w in enumerate(k):
        tmp += w * pad_x[:, i:i + arr.shape[1], :]
    pad_y = np.pad(tmp, ((rad, rad), (0, 0), (0, 0)), mode='edge')
    out = np.zeros_like(arr)
    for i, w in enumerate(k):
        out += w * pad_y[i:i + arr.shape[0], :, :]
    return out


def make_bounce_mat(name, rgb, roughness=0.88):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Base Color"].default_value = rgb_lin(*rgb)
    bsdf.inputs["Roughness"].default_value = roughness
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat


def add_box(name, x0, x1, y0, y1, z0, z1, mat, visible_camera=True):
    by0, by1 = -y1, -y0
    sx, sy, sz = abs(x1 - x0), abs(by1 - by0), abs(z1 - z0)
    cx, cy, cz = 0.5 * (x0 + x1), 0.5 * (by0 + by1), 0.5 * (z0 + z1)
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=(sx, sy, sz), verts=bm.verts)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    obj.location = (cx, cy, cz)
    obj.data.materials.append(mat)
    obj.visible_camera = visible_camera
    bpy.context.collection.objects.link(obj)
    return obj


def add_wall_with_window(prefix, axis, fixed_val, t, u0, u1, z0, z1, win_u0, win_u1, win_z0, win_z1, mat):
    def seg(suf, a0, a1, zb, zt):
        if a1 - a0 < 0.01 or zt - zb < 0.01:
            return
        if axis == 'y':
            add_box(f"{prefix}_{suf}", a0, a1, fixed_val, fixed_val + t, zb, zt, mat)
        else:
            add_box(f"{prefix}_{suf}", fixed_val, fixed_val + t, a0, a1, zb, zt, mat)

    seg("left",  u0, win_u0, z0, z1)
    seg("right", win_u1, u1, z0, z1)
    seg("below", win_u0, win_u1, z0, win_z0)
    seg("above", win_u0, win_u1, win_z1, z1)


def save_rgb_png(arr_u8, path):
    h, w = arr_u8.shape[:2]
    rgba = np.full((h, w, 4), 255, dtype=np.uint8)
    rgba[:, :, :3] = arr_u8
    f = (np.flipud(rgba).astype(np.float32) / 255.0).ravel()
    img = bpy.data.images.new("_tmp_lm", width=w, height=h, alpha=True)
    img.pixels.foreach_set(f)
    img.filepath_raw = path
    img.file_format = 'PNG'
    img.save()
    bpy.data.images.remove(img)


def load_png(path):
    img = bpy.data.images.load(path, check_existing=False)
    w, h = img.size
    arr = np.array(img.pixels[:], dtype=np.float32).reshape((h, w, 4))
    bpy.data.images.remove(img)
    return np.flipud(arr)


def setup_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = 'CYCLES'
    scene.cycles.samples = 64
    _mygal_enable_cycles_gpu(scene)
    scene.render.compositor_device = 'CPU'
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 6
    scene.cycles.diffuse_bounces = 4
    scene.cycles.glossy_bounces = 1
    scene.cycles.transmission_bounces = 2
    scene.cycles.transparent_max_bounces = 2

    scene.render.resolution_x = W
    scene.render.resolution_y = H
    scene.render.resolution_percentage = 100
    scene.render.film_transparent = True
    scene.view_settings.view_transform = 'Standard'
    scene.view_settings.look = 'None'

    cam_data = bpy.data.cameras.new("DollhouseCam")
    cam_data.type = 'PERSP'
    cam_data.sensor_fit = 'VERTICAL'
    cam_data.sensor_height = 24.0
    cam_data.lens = 12.0 / math.tan(math.radians(FOV_Y_DEG / 2.0))
    cam_obj = bpy.data.objects.new("DollhouseCam", cam_data)
    scene.collection.objects.link(cam_obj)
    cam_obj.location = CAM_POS
    direction = (CAM_TARGET - CAM_POS).normalized()
    cam_obj.rotation_euler = direction.to_track_quat('-Z', 'Y').to_euler()
    scene.camera = cam_obj

    world = bpy.data.worlds.new("SkyWorld")
    world.use_nodes = True
    scene.world = world

    vl = scene.view_layers[0]
    vl.use_pass_diffuse_direct = True
    vl.use_pass_diffuse_indirect = True
    vl.use_pass_diffuse_color = True
    return scene


def build_enclosed_room():
    m_oak     = make_bounce_mat("OakFloor", (218, 174, 124))
    m_ivory   = make_bounce_mat("IvoryTile", (240, 234, 218))
    m_mint    = make_bounce_mat("MintTile", (218, 236, 224))
    m_wall    = make_bounce_mat("CreamWall", (244, 236, 222))
    m_ceil    = make_bounce_mat("Ceiling", (248, 244, 236))
    m_sofa    = make_bounce_mat("SofaBounce", (142, 174, 134))
    m_wood    = make_bounce_mat("WoodBounce", (206, 162, 114))
    m_white   = make_bounce_mat("WhiteBounce", (242, 238, 232))
    m_fridge  = make_bounce_mat("FridgeBounce", (224, 238, 232))
    m_navy    = make_bounce_mat("NavyBounce", (74, 92, 118))

    add_box("floor_living",  X0, 1.35, Y0, Y1, -0.10, 0.0, m_oak)
    add_box("floor_bath",    1.35, X1, Y0, 2.05, -0.10, 0.0, m_mint)
    add_box("floor_kitchen", 1.35, X1, 2.05, Y1, -0.10, 0.0, m_ivory)

    add_wall_with_window("wall_n", 'y', -0.18, 0.18, X0 - 0.18, X1 + 0.18, 0.0, Z1 + 0.10,
                         -1.75, 0.15, 1.04, 2.38, m_wall)
    add_wall_with_window("wall_w", 'x', X0 - 0.18, 0.18, Y0, Y1 + 0.16, 0.0, Z1 + 0.10,
                         2.85, 3.95, 1.05, 2.25, m_wall)
    add_wall_with_window("wall_e", 'x', X1, 0.18, Y0, Y1 + 0.16, 0.0, Z1 + 0.10,
                         2.55, 3.65, 1.10, 2.25, m_wall)

    add_box("closed_ceiling",    X0 - 0.20, X1 + 0.20, Y0 - 0.20, Y1 + 0.20, Z1, Z1 + 0.16, m_ceil, visible_camera=False)
    add_box("closed_south_wall", X0 - 0.20, X1 + 0.20, Y1, Y1 + 0.18, 0.0, Z1 + 0.10, m_wall, visible_camera=False)

    add_box("bath_wn", 1.32, 1.44, 0.0, 0.85, 0.0, 2.55, m_wall)
    add_box("bath_wt", 1.32, 1.44, 0.85, 1.98, 2.08, 2.55, m_wall)
    add_box("bath_ws", 1.32, X1, 1.98, 2.10, 0.0, 2.55, m_wall)
    add_box("bath_tub", 2.72, X1 - 0.06, 0.14, 1.48, 0.0, 0.54, m_white)
    add_box("bath_van", 1.62, 2.42, 0.12, 0.62, 0.0, 0.80, m_wood)

    for i in range(10):
        sy0 = 2.85 - i * 0.26
        sz1 = (i + 1) * 0.23
        add_box(f"step_{i}", X0 + 0.04, -2.62, sy0, sy0 + 0.28, max(0.0, sz1 - 0.24), sz1, m_wood)
    add_box("bookshelf", 0.38, 1.24, 0.08, 0.52, 0.0, 2.16, m_wood)
    add_box("sofa_back", -1.94, 0.50, 0.84, 1.16, 0.14, 1.06, m_sofa)
    add_box("sofa_seat", -1.94, 0.50, 1.16, 1.72, 0.14, 0.52, m_sofa)
    add_box("coffee_tbl", -1.32, -0.08, 2.00, 2.66, 0.36, 0.46, m_wood)
    add_box("tv_cab", -1.34, -0.04, 3.12, 3.66, 0.08, 0.58, m_navy)
    add_box("tv_scr", -1.26, -0.12, 3.34, 3.44, 0.66, 1.34, m_navy)
    add_box("k_stove", 1.66, 3.58, 2.12, 2.70, 0.0, 0.90, m_white)
    add_box("k_upper", 1.66, 3.58, 2.10, 2.48, 1.56, 2.34, m_white)
    add_box("k_fridge", 2.92, X1 - 0.04, 3.08, 3.92, 0.04, 1.94, m_fridge)
    add_box("dining", 1.56, 2.48, 3.54, 4.26, 0.68, 0.78, m_wood)


def add_light(name, ltype, loc_room, energy, color_rgb, size=0.4, rot_euler=None, dir_blender=None, spread_deg=None):
    ld = bpy.data.lights.new(name=name, type=ltype)
    ld.energy = energy
    ld.color = rgb_lin(*color_rgb)[:3]
    if ltype == 'AREA':
        ld.size = size
        if spread_deg is not None and hasattr(ld, "spread"):
            ld.spread = math.radians(spread_deg)
    elif ltype == 'POINT':
        ld.shadow_soft_size = size
    elif ltype == 'SUN':
        ld.angle = math.radians(size)
    lo = bpy.data.objects.new(name, ld)
    lo.location = (loc_room[0], -loc_room[1], loc_room[2])
    if dir_blender is not None:
        lo.rotation_euler = Vector(dir_blender).normalized().to_track_quat('-Z', 'Y').to_euler()
    elif rot_euler is not None:
        lo.rotation_euler = rot_euler
    bpy.context.collection.objects.link(lo)
    return lo


def setup_compositor(scene, tmp_dir):
    nt = getattr(scene, "compositing_node_group", None)
    if nt is None:
        nt = bpy.data.node_groups.new("LMComp", "CompositorNodeTree")
        scene.compositing_node_group = nt
    nt.nodes.clear()
    rl = nt.nodes.new("CompositorNodeRLayers")
    out_img = nt.nodes.new("CompositorNodeOutputFile")
    out_img.directory = tmp_dir
    if hasattr(out_img, "file_name"):
        out_img.file_name = ""
    out_img.format.media_type = 'IMAGE'
    out_img.format.file_format = 'PNG'
    out_img.format.color_mode = 'RGBA'
    out_img.format.color_depth = '16'
    out_img.file_output_items.clear()
    for name in ("dir", "ind", "alpha"):
        item = out_img.file_output_items.new('RGBA', name)
        item.override_node_format = True
        item.format.file_format = 'PNG'
        item.format.color_mode = 'RGBA'
        item.format.color_depth = '16'
    nt.links.new(rl.outputs["Diffuse Direct"], out_img.inputs["dir"])
    nt.links.new(rl.outputs["Diffuse Indirect"], out_img.inputs["ind"])
    nt.links.new(rl.outputs["Alpha"], out_img.inputs["alpha"])


def clear_lights():
    for o in list(bpy.data.objects):
        if o.type == 'LIGHT':
            bpy.data.objects.remove(o, do_unlink=True)


def set_world(rgb, strength):
    bg = bpy.context.scene.world.node_tree.nodes.get("Background")
    if bg:
        bg.inputs["Color"].default_value = rgb_lin(*rgb)
        bg.inputs["Strength"].default_value = strength


def add_window_portals(north_e, sw_e, east_e, sky_rgb):
    if north_e > 0:
        add_light("win_n", 'AREA', (-0.80, -0.35, 1.72), north_e, sky_rgb, size=1.60,
                  dir_blender=(0.0, -0.96, -0.28), spread_deg=120)
    if sw_e > 0:
        add_light("win_sw", 'AREA', (-4.05, 3.40, 1.65), sw_e, sky_rgb, size=1.10,
                  dir_blender=(0.96, 0.0, -0.28), spread_deg=120)
    if east_e > 0:
        add_light("win_e", 'AREA', (4.05, 3.10, 1.65), east_e, sky_rgb, size=1.10,
                  dir_blender=(-0.96, 0.0, -0.28), spread_deg=120)


def main():
    scene = setup_scene()
    build_enclosed_room()
    tmp_dir = os.path.join(OUT_LM, "_tmp")
    os.makedirs(tmp_dir, exist_ok=True)
    setup_compositor(scene, tmp_dir)

    passes = [
        "morning", "dusk", "rainy", "night",
        "lamp", "kitchen", "bath", "tv"
    ]

    for p in passes:
        clear_lights()
        is_lamp_pass = p in ("lamp", "kitchen", "bath", "tv")
        ind_sigma = 5.5

        if p == "morning":
            set_world((178, 214, 255), 1.05)
            add_light("sun_morning", 'SUN', (0, 0, 6), 11.5, (255, 232, 182), size=2.2,
                      dir_blender=(-0.36, -0.86, -0.68))
            add_window_portals(92, 52, 64, (176, 214, 255))
            floor_clamp, ind_boost, gain, shoulder = 0.24, 1.25, 1.34, 0.34

        elif p == "dusk":
            set_world((112, 108, 184), 0.55)
            add_light("sun_dusk", 'SUN', (0, 0, 6), 13.5, (255, 136, 54), size=2.8,
                      dir_blender=(0.82, -0.44, -0.36))
            add_light("win_n",  'AREA', (-0.80, -0.35, 1.72), 46, (150, 134, 210), size=1.60, dir_blender=(0.0, -0.96, -0.28), spread_deg=120)
            add_light("win_sw", 'AREA', (-4.05, 3.40, 1.65),  82, (255, 152, 86),  size=1.10, dir_blender=(0.96, 0.0, -0.28), spread_deg=115)
            add_light("win_e",  'AREA', (4.05, 3.10, 1.65),   32, (124, 118, 196), size=1.10, dir_blender=(-0.96, 0.0, -0.28), spread_deg=120)
            floor_clamp, ind_boost, gain, shoulder = 0.16, 1.15, 1.26, 0.36

        elif p == "rainy":
            set_world((136, 170, 216), 1.15)
            add_window_portals(115, 78, 82, (158, 194, 238))
            floor_clamp, ind_boost, gain, shoulder = 0.18, 1.25, 1.28, 0.36

        elif p == "night":
            set_world((32, 48, 96), 0.12)
            add_window_portals(14, 10, 10, (84, 128, 222))
            floor_clamp, ind_boost, gain, shoulder = 0.10, 1.0, 1.12, 0.42

        elif p == "lamp":
            set_world((0, 0, 0), 0.0)
            add_light("lamp_bulb", 'POINT', (-2.22, 0.72, 1.48), 145, (255, 186, 102), size=0.22)
            add_light("lamp_up",   'AREA',  (-2.22, 0.72, 1.64), 48,  (255, 200, 126), size=0.40,
                      dir_blender=(0.15, -0.15, 0.98), spread_deg=130)
            floor_clamp, ind_boost, gain, shoulder, ind_sigma = 0.0, 0.85, 1.28, 0.34, 6.5

        elif p == "kitchen":
            set_world((0, 0, 0), 0.0)
            add_light("kit_ceil",  'AREA', (2.48, 3.05, 2.48), 175, (255, 214, 152), size=0.85,
                      dir_blender=(0.0, 0.0, -1.0), spread_deg=128)
            add_light("kit_under", 'AREA', (2.52, 2.45, 1.48), 72,  (255, 202, 128), size=0.70,
                      dir_blender=(0.0, -0.25, -0.96), spread_deg=118)
            floor_clamp, ind_boost, gain, shoulder, ind_sigma = 0.0, 0.80, 1.28, 0.34, 6.5

        elif p == "bath":
            set_world((0, 0, 0), 0.0)
            add_light("bath_ceil", 'AREA', (2.48, 1.02, 2.46), 165, (255, 232, 188), size=0.72,
                      dir_blender=(-0.10, 0.0, -0.99), spread_deg=138)
            floor_clamp, ind_boost, gain, shoulder, ind_sigma = 0.0, 0.75, 1.32, 0.34, 6.5

        elif p == "tv":
            set_world((0, 0, 0), 0.0)
            add_light("tv_scr_lt", 'AREA', (-0.69, 3.16, 0.98), 105, (92, 182, 255), size=0.92,
                      dir_blender=(0.0, 0.92, -0.38), spread_deg=110)
            floor_clamp, ind_boost, gain, shoulder, ind_sigma = 0.0, 0.65, 1.25, 0.36, 6.5

        scene.frame_set(1)
        scene.render.filepath = os.path.join(tmp_dir, f"{p}_dummy.png")
        bpy.ops.render.render(write_still=False)

        def read_s(slot):
            for cand in (f"{slot}.png", f"{slot}0001.png", f"file_name{slot}.png", f"file_name{slot}0001.png", f"Unsaved{slot}.png", f"Unsaved{slot}0001.png"):
                fp = os.path.join(tmp_dir, cand)
                if os.path.exists(fp):
                    return load_png(fp)
            raise FileNotFoundError(slot)

        dir_lin = srgb_arr_to_lin(read_s("dir")[:, :, :3])
        ind_lin = srgb_arr_to_lin(read_s("ind")[:, :, :3])
        alpha_f = read_s("alpha")[:, :, 0]
        mask = alpha_f > 0.25

        ind_smooth = gaussian_blur_rgb(ind_lin * mask[:, :, None], ind_sigma)
        dir_clean = gaussian_blur_rgb(dir_lin, 0.8)

        irrad = dir_clean + ind_smooth * ind_boost
        irrad_tm = irrad / (1.0 + irrad * shoulder)
        lm_srgb = lin_to_srgb(irrad_tm * gain)

        if is_lamp_pass:
            out_rgb = np.where(mask[:, :, None], np.clip(lm_srgb, 0.0, 1.0), 0.0)
        else:
            lm_srgb = np.clip(floor_clamp + lm_srgb * (1.0 - floor_clamp), floor_clamp, 1.0)
            out_rgb = np.where(mask[:, :, None], lm_srgb, 1.0)

        out_u8 = np.clip(out_rgb * 255.0, 0, 255).astype(np.uint8)
        out_path = os.path.join(OUT_LM, f"lightmap_{p}.png")
        save_rgb_png(out_u8, out_path)
        print(f"BAKED RAYTRACED LIGHTMAP {p:8s} -> {out_path} (mean={out_u8[mask].mean():.1f}, max={out_u8[mask].max()})")

    print("ALL 8 BLOTCH-FREE RAYTRACED CYCLES LIGHTMAPS BAKED OK!")


if __name__ == "__main__":
    main()
