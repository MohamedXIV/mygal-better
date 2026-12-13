#!/usr/bin/env python3
"""
MYGAL — Unified Two-Floor Home Phaser 3 Exporter (Ground Floor v2 + Upper Floor v2)
- Both floors use 3D-to-Pixel modular sprites + Aseprite pixel textures + Blender Cycles 4-Bounce Raytraced GI!
- Each floor has 4 window-only moods + 4 physically additive Cycles raytraced lamp passes + 8 Bath Cutaway passes!
- Seamless staircase transition between Ground Floor (Living, Kitchen, Bath 1) and Upper Floor (Landing, Mira's Room, Milo's Room + MaxOS CRT, Bath 2)!
- Outputs: /working_dir/c_2b5e380d2e6681b7/artifacts/file_generation/ttl=63d/output/mygal_phaser_home_two_floors.html
"""
import os
import sys
import json
import base64
import io
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

BASE = os.path.join(os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")), "pipeline", "aseprite_modular_3d")
sys.path.insert(0, BASE)
import build_3d_pixel_modular_room as liv
import build_3d_pixel_ground_floor_v2 as gf
import build_3d_pixel_upper_floor_v2 as uf

OUT_DIR = os.path.join(os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")), "previews")
W, H = liv.W, liv.H  # 480 x 270 native pixel art


def img_to_b64(im):
    buf = io.BytesIO()
    im.save(buf, format="PNG", optimize=True)
    return "data:image/png;base64," + base64.b64encode(buf.getvalue()).decode("ascii")


def pt2(xyz):
    p = liv.project_pt(xyz)
    return (float(p[0]), float(p[1]))


def project_rect_2d(x0, x1, y0, y1):
    pts = [
        liv.project_pt((x0, y0, 0.0)),
        liv.project_pt((x1, y0, 0.0)),
        liv.project_pt((x1, y1, 0.0)),
        liv.project_pt((x0, y1, 0.0)),
    ]
    xs = [p[0] for p in pts]
    ys = [p[1] for p in pts]
    return {
        "x": round(min(xs), 1),
        "y": round(min(ys), 1),
        "w": round(max(xs) - min(xs), 1),
        "h": round(max(ys) - min(ys), 1),
    }


def make_milo_normal_sheet(milo_im):
    arr = np.array(milo_im.convert("RGBA"))
    sh, sw, _ = arr.shape
    norm = np.zeros((sh, sw, 4), dtype=np.uint8)
    fw, fh = 32, 64
    for row in range(4):
        for col in range(4):
            sub = arr[row*fh:(row+1)*fh, col*fw:(col+1)*fw]
            alpha = sub[:, :, 3] > 20
            out = np.zeros((fh, fw, 4), dtype=np.uint8)
            for y in range(fh):
                xs = np.where(alpha[y])[0]
                if len(xs) == 0:
                    continue
                x0, x1 = xs[0], xs[-1]
                cx = 0.5 * (x0 + x1)
                rx = max(2.0, 0.5 * (x1 - x0))
                ny = (0.35 - (y / fh) * 0.55)
                for x in xs:
                    nx = np.clip((x - cx) / rx, -0.85, 0.85) * 0.72
                    nz = np.sqrt(max(0.15, 1.0 - nx*nx - ny*ny))
                    out[y, x, 0] = int(round((nx * 0.5 + 0.5) * 255))
                    out[y, x, 1] = int(round((-ny * 0.5 + 0.5) * 255))
                    out[y, x, 2] = int(round((nz * 0.5 + 0.5) * 255))
                    out[y, x, 3] = sub[y, x, 3]
            norm[row*fh:(row+1)*fh, col*fw:(col+1)*fw] = out
    return Image.fromarray(norm, "RGBA")


def export_cropped_prop(sc, pid, sel):
    pc, pn, _ = sc.rasterize_objects([pid], add_selout=sel)
    im_c = Image.fromarray(pc, "RGBA")
    im_n = Image.fromarray(pn, "RGBA")
    bbox = im_c.getbbox()
    if not bbox:
        return None
    x0, y0, x1, y1 = bbox
    crop_c = im_c.crop(bbox)
    crop_n = im_n.crop(bbox)
    na = np.array(crop_n)
    na[na[:, :, 3] < 20] = np.array([128, 128, 255, 255], dtype=np.uint8)
    return x0, y0, x1 - x0, y1 - y0, crop_c, Image.fromarray(na[:, :, :3], "RGB")


def build_floor_pack(floor_id):
    if floor_id == "ground":
        sc = gf.build_ground_floor_v2()
        flat_ids = [
            ("living_rug", False), ("citrus_mat", False), ("bath_mat", False), ("front_mat", True),
            ("living_window", True), ("wall_art", True),
            ("sw_window", True), ("east_window", True),
        ]
        win_defs = [
            ("living_window", 'north', gf.Y0, -1.75, 0.15, 1.04, 2.38),
            ("sw_window",     'west',  gf.X0,  2.85, 3.95, 1.05, 2.25),
            ("east_window",   'east',  gf.X1,  2.55, 3.65, 1.10, 2.25),
        ]
        prop_specs = [
            ("curtain_l",      True, None, 6.0),
            ("curtain_r",      True, None, 6.0),
            ("bath1_vanity",   True, 0.58, None),
            ("bath1_toilet",   True, 0.60, None),
            ("bath1_tub",      True, 1.42, None),
            ("bath1_wall_w",   True, 0.85, None),
            ("bath1_wall_s",   True, 2.08, None),
            ("bookshelf",      True, 0.52, None),
            ("floor_lamp",     True, 0.68, None),
            ("potted_plant",   True, 1.10, None),
            ("sofa",           True, 1.72, None),
            ("coffee_table",   True, 2.62, None),
            ("kitchen_stove",  True, 2.68, None),
            ("kitchen_upper",  True, 2.74, None),
            ("staircase",      True, 3.02, None),
            ("tv_stand",       True, 3.64, None),
            ("kitchen_fridge", True, 3.92, None),
            ("dining_table",   True, 4.55, None),
        ]
        cut_ids = ["bath1_wall_s", "kitchen_upper", "kitchen_stove"]
        lm_dir = os.path.join(os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")), "assets", "lightmaps", "ground_floor")
        lm_prefix, cut_prefix = "lightmap_", "lightmap_cut_"
        lamp_keys = ["lamp", "kitchen", "bath", "tv"]
        colliders = [
            {"id": "staircase",      **project_rect_2d(-3.66, -2.56, 0.20, 2.95)},
            {"id": "bookshelf",      **project_rect_2d( 0.36,  1.26, 0.08, 0.56)},
            {"id": "floor_lamp",     **project_rect_2d(-2.42, -2.02, 0.48, 0.78)},
            {"id": "potted_plant",   **project_rect_2d( 0.76,  1.16, 0.76, 1.14)},
            {"id": "sofa",           **project_rect_2d(-1.90,  0.46, 0.84, 1.72)},
            {"id": "coffee_table",   **project_rect_2d(-1.26, -0.14, 2.02, 2.64)},
            {"id": "tv_stand",       **project_rect_2d(-1.35, -0.05, 3.12, 3.66)},
            {"id": "bath1_wall_n",   **project_rect_2d( 1.28,  1.48, 0.00, 0.88)},
            {"id": "bath1_wall_s",   **project_rect_2d( 1.28,  3.70, 1.94, 2.16)},
            {"id": "bath1_vanity",   **project_rect_2d( 1.50,  2.26, 0.06, 0.58)},
            {"id": "bath1_toilet",   **project_rect_2d( 2.34,  2.72, 0.04, 0.60)},
            {"id": "bath1_tub",      **project_rect_2d( 2.82,  3.66, 0.08, 1.42)},
            {"id": "kitchen_stove",  **project_rect_2d( 1.64,  3.60, 2.12, 2.70)},
            {"id": "kitchen_fridge", **project_rect_2d( 2.90,  3.68, 3.08, 3.94)},
            {"id": "dining_table",   **project_rect_2d( 1.56,  2.48, 3.28, 4.56)},
        ]
        zones = [
            {"id": "bath",        "label": "Bath 1 · الحمام الأرضي",           **project_rect_2d( 1.42,  3.65, 0.15, 1.98)},
            {"id": "kitchenette", "label": "Kitchenette · المطبخ",             **project_rect_2d( 1.35,  3.65, 2.10, 4.65)},
            {"id": "stairs",      "label": "Staircase · السلم العلوي ⬆️",       **project_rect_2d(-3.65, -2.25, 2.85, 3.95)},
            {"id": "front_entry", "label": "Front Garden Entry · مدخل الجنينة", **project_rect_2d(-1.45,  0.15, 3.95, 4.65)},
            {"id": "living",      "label": "Living Room · الصالة",             **project_rect_2d(-3.65,  1.40, 0.15, 4.65)},
        ]
        lights_meta = [
            {"id": "lamp",       "x": round(pt2((-2.22, 0.62, 1.65))[0], 1), "y": round(pt2((-2.22, 0.62, 1.65))[1], 1), "r": 185, "color": "0xffaa44"},
            {"id": "kitchen",    "x": round(pt2(( 2.50, 2.35, 1.45))[0], 1), "y": round(pt2(( 2.50, 2.35, 1.45))[1], 1), "r": 175, "color": "0xffc46b"},
            {"id": "bath",       "x": round(pt2(( 2.20, 0.85, 1.75))[0], 1), "y": round(pt2(( 2.20, 0.85, 1.75))[1], 1), "r": 135, "color": "0xffe6b8"},
            {"id": "tv",         "x": round(pt2((-0.69, 2.95, 0.96))[0], 1), "y": round(pt2((-0.69, 2.95, 0.96))[1], 1), "r": 145, "color": "0x58b2ff"},
            {"id": "window_sun", "x": round(pt2((-0.75, 0.95, 1.45))[0], 1), "y": round(pt2((-0.75, 0.95, 1.45))[1], 1), "r": 240, "color": "0xfff1cc"},
        ]
        spawn = pt2((0.65, 2.65, 0.0))
        stair_spawn = pt2((-2.15, 3.45, 0.0))
        stair_trigger = project_rect_2d(-3.55, -2.40, 2.92, 3.85)
        anchors = {
            "kettle_steam": {"x": round(pt2((1.96, 2.40, 1.22))[0], 1), "y": round(pt2((1.96, 2.40, 1.22))[1], 1)},
            "window_center": {"x": round(pt2((-0.80, 0.35, 1.55))[0], 1), "y": round(pt2((-0.80, 0.35, 1.55))[1], 1)},
            "tv_led": {"x": round(pt2((-0.20, 3.44, 0.72))[0], 1), "y": round(pt2((-0.20, 3.44, 0.72))[1], 1)},
            "plant_base": {"x": round(pt2((0.96, 0.96, 0.0))[0], 1), "y": round(pt2((0.96, 0.96, 0.0))[1], 1)},
            "stair_hint": {"x": round(pt2((-2.95, 3.20, 0.95))[0], 1), "y": round(pt2((-2.95, 3.20, 0.95))[1], 1)},
        }
        devices = [
            {"key": "tv",      "label": "📺 تلفاز",   "prop": "tv_stand",      "flicker": True},
            {"key": "lamp",    "label": "💡 أباجورة", "prop": "floor_lamp",    "flicker": False},
            {"key": "kitchen", "label": "🔆 مطبخ",    "prop": "kitchen_stove", "flicker": False},
            {"key": "bath",    "label": "🛁 حمام 1",  "prop": None,            "flicker": False},
        ]
    else:
        sc = uf.build_upper_floor_v2()
        flat_ids = [
            ("landing_runner", False), ("mira_rug", False), ("milo_rug", False), ("bath2_mat", False),
            ("landing_window", True), ("mira_window", True), ("milo_window", True),
        ]
        win_defs = [
            ("landing_window", 'north', uf.Y0, -1.55, 0.05, 1.06, 2.34),
            ("mira_window",    'west',  uf.X0,  2.20, 3.30, 1.08, 2.24),
            ("milo_window",    'east',  uf.X1,  2.45, 3.55, 1.08, 2.24),
        ]
        prop_specs = [
            ("bath2_vanity",    True, 0.58, None),
            ("bath2_toilet",    True, 0.60, None),
            ("bath2_tub",       True, 1.38, None),
            ("bath2_wall_w",    True, 0.55, None),
            ("stairwell",       True, 1.22, None),
            ("landing_wall",    True, 1.42, None),
            ("mira_photos",     True, 1.48, None),
            ("bath2_wall_s",    True, 1.92, None),
            ("milo_wardrobe",   True, 2.46, None),
            ("mira_bed",        True, 3.22, None),
            ("mira_dresser",    True, 3.26, None),
            ("milo_bed",        True, 3.25, None),
            ("mira_nightstand", True, 4.08, None),
            ("milo_nightstand", True, 4.08, None),
            ("maxos_desk",      True, 4.46, None),
            ("center_divider",  True, 4.65, None),
        ]
        cut_ids = ["bath2_wall_s", "milo_wardrobe"]
        lm_dir = os.path.join(os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")), "assets", "lightmaps", "upper_floor")
        lm_prefix, cut_prefix = "uf_", "uf_cut_"
        lamp_keys = ["mira_lamp", "milo_lamp", "bath2", "maxos"]
        colliders = [
            {"id": "stair_rail",      **project_rect_2d(-3.66, -2.50, 1.08, 1.26)},
            {"id": "land_w1",         **project_rect_2d(-3.70, -2.05, 1.28, 1.44)},
            {"id": "land_w2",         **project_rect_2d(-1.15,  0.25, 1.28, 1.44)},
            {"id": "land_w3",         **project_rect_2d( 1.10,  1.44, 1.28, 1.44)},
            {"id": "center_divider",  **project_rect_2d(-0.14,  0.04, 1.38, 4.65)},
            {"id": "bath2_wn",        **project_rect_2d( 1.30,  1.46, 0.00, 0.58)},
            {"id": "bath2_ws",        **project_rect_2d( 1.30,  3.70, 1.78, 1.94)},
            {"id": "bath2_vanity",    **project_rect_2d( 1.50,  2.26, 0.06, 0.58)},
            {"id": "bath2_toilet",    **project_rect_2d( 2.34,  2.72, 0.04, 0.60)},
            {"id": "bath2_tub",       **project_rect_2d( 2.82,  3.66, 0.08, 1.38)},
            {"id": "mira_bed",        **project_rect_2d(-3.66, -2.16, 2.00, 3.24)},
            {"id": "mira_nightstand", **project_rect_2d(-3.64, -2.94, 3.42, 4.10)},
            {"id": "mira_dresser",    **project_rect_2d(-0.84, -0.16, 2.00, 3.28)},
            {"id": "milo_bed",        **project_rect_2d( 0.06,  1.56, 2.02, 3.26)},
            {"id": "milo_nightstand", **project_rect_2d( 0.08,  0.74, 3.44, 4.10)},
            {"id": "milo_wardrobe",   **project_rect_2d( 1.86,  3.14, 1.92, 2.48)},
            {"id": "maxos_desk",      **project_rect_2d( 1.96,  3.66, 3.44, 4.48)},
        ]
        zones = [
            {"id": "bath",      "label": "Bath 2 · الحمام العلوي",            **project_rect_2d( 1.42,  3.65, 0.12, 1.80)},
            {"id": "stairs",    "label": "Stairwell · النزول للأرضي ⬇️",       **project_rect_2d(-3.65, -2.42, 0.15, 1.06)},
            {"id": "mira_room", "label": "Mira's Bedroom · غرفة ميرا",        **project_rect_2d(-3.65, -0.10, 1.42, 4.65)},
            {"id": "milo_room", "label": "Milo's Bedroom · غرفة ميلو (MaxOS)", **project_rect_2d( 0.02,  3.65, 1.42, 4.65)},
            {"id": "landing",   "label": "Upper Landing · الممر العلوي",      **project_rect_2d(-3.65,  1.42, 0.15, 1.42)},
        ]
        lights_meta = [
            {"id": "mira_lamp",  "x": round(pt2((-3.25, 3.74, 1.08))[0], 1), "y": round(pt2((-3.25, 3.74, 1.08))[1], 1), "r": 175, "color": "0xffb050"},
            {"id": "milo_lamp",  "x": round(pt2(( 0.45, 3.74, 1.08))[0], 1), "y": round(pt2(( 0.45, 3.74, 1.08))[1], 1), "r": 175, "color": "0xffbe68"},
            {"id": "bath2",      "x": round(pt2(( 2.48, 0.96, 1.75))[0], 1), "y": round(pt2(( 2.48, 0.96, 1.75))[1], 1), "r": 135, "color": "0xffe6b8"},
            {"id": "maxos",      "x": round(pt2(( 2.86, 3.96, 1.02))[0], 1), "y": round(pt2(( 2.86, 3.96, 1.02))[1], 1), "r": 150, "color": "0x54c2f2"},
            {"id": "window_sun", "x": round(pt2((-0.75, 0.95, 1.45))[0], 1), "y": round(pt2((-0.75, 0.95, 1.45))[1], 1), "r": 240, "color": "0xfff1cc"},
        ]
        spawn = pt2((-2.05, 0.72, 0.0))
        stair_spawn = pt2((-2.05, 0.72, 0.0))
        stair_trigger = project_rect_2d(-3.55, -2.50, 0.18, 1.04)
        anchors = {
            "window_center": {"x": round(pt2((-0.75, 0.35, 1.55))[0], 1), "y": round(pt2((-0.75, 0.35, 1.55))[1], 1)},
            "stair_hint": {"x": round(pt2((-3.05, 0.65, 0.70))[0], 1), "y": round(pt2((-3.05, 0.65, 0.70))[1], 1)},
        }
        devices = [
            {"key": "maxos",     "label": "🖥️ MaxOS",      "prop": "maxos_desk",      "flicker": True},
            {"key": "mira_lamp", "label": "💡 لمبة ميرا",  "prop": "mira_nightstand", "flicker": False},
            {"key": "milo_lamp", "label": "💡 لمبة ميلو",  "prop": "milo_nightstand", "flicker": False},
            {"key": "bath2",     "label": "🛁 حمام 2",     "prop": None,              "flicker": False},
        ]

    # Build clean un-vignetted shell + flat items
    shell_c, shell_n, _ = sc.rasterize_objects(["shell"], add_selout=False)
    bg = np.full((H, W, 3), [20, 17, 22], dtype=np.uint8)
    mask_s = shell_c[:, :, 3] > 0
    full_shell = Image.fromarray(np.where(mask_s[:, :, None], shell_c[:, :, :3], bg), "RGB").convert("RGBA")
    full_shell_n = np.where(mask_s[:, :, None], shell_n[:, :, :3], np.array([128, 128, 255], dtype=np.uint8))

    for pid, sel in flat_ids:
        pc, pn, _ = sc.rasterize_objects([pid], add_selout=sel)
        full_shell.alpha_composite(Image.fromarray(pc, "RGBA"))
        m = pn[:, :, 3] > 180
        full_shell_n[m] = pn[m, :3]

    full_shell = full_shell.convert("RGB")
    full_shell_n_im = Image.fromarray(full_shell_n, "RGB")

    def build_win_ov(period_name):
        sc_w = liv.Scene3D()
        for wname, side, fixed, u0, u1, z0, z1 in win_defs:
            gf.add_recessed_window(sc_w, wname, side, fixed, u0, u1, z0, z1, period=period_name)
        wc, _, _ = sc_w.rasterize_objects([w[0] for w in win_defs], add_selout=False)
        return Image.fromarray(wc, "RGBA")

    dusk_win_im = build_win_ov("dusk")
    night_win_im = build_win_ov("night")

    # Export cropped props
    props_meta = []
    props_b64 = {}
    for pid, sel, y3d, fixed_depth in prop_specs:
        res = export_cropped_prop(sc, pid, sel)
        if not res:
            continue
        x0, y0, pw, ph, crop_c, crop_n_rgb = res
        sort_y = fixed_depth if fixed_depth is not None else round(liv.project_pt((0.0, y3d, 0.0))[1], 1)
        props_meta.append({"id": pid, "x": x0, "y": y0, "w": pw, "h": ph, "sortY": sort_y})
        props_b64[pid] = {"c": img_to_b64(crop_c), "n": img_to_b64(crop_n_rgb)}

    # Load 8 normal Cycles lightmaps + 8 tightly cropped Bath Cutaway lightmaps
    all_lm_keys = ["morning", "dusk", "rainy", "night"] + lamp_keys
    lightmaps_b64 = {}
    for k in all_lm_keys:
        lightmaps_b64[k] = img_to_b64(Image.open(os.path.join(lm_dir, f"{lm_prefix}{k}.png")).convert("RGB"))

    cut_props = [p for p in props_meta if p["id"] in set(cut_ids)]
    cx0 = max(0, min(p["x"] for p in cut_props) - 8)
    cy0 = max(0, min(p["y"] for p in cut_props) - 8)
    cx1 = min(W, max(p["x"] + p["w"] for p in cut_props) + 8)
    cy1 = min(H, max(p["y"] + p["h"] for p in cut_props) + 8)
    cut_box = {"x": cx0, "y": cy0, "w": cx1 - cx0, "h": cy1 - cy0}
    cut_maps_b64 = {}
    for k in all_lm_keys:
        cm = Image.open(os.path.join(lm_dir, f"{cut_prefix}{k}.png")).convert("RGB").crop((cx0, cy0, cx1, cy1))
        cut_maps_b64[k] = img_to_b64(cm)

    floor_poly = [
        [round(p[0], 1), round(p[1], 1)] for p in [
            liv.project_pt((gf.X0 + 0.16, gf.Y0 + 0.22, 0.0)),
            liv.project_pt((gf.X1 - 0.16, gf.Y0 + 0.22, 0.0)),
            liv.project_pt((gf.X1 - 0.16, gf.Y1 - 0.10, 0.0)),
            liv.project_pt((gf.X0 + 0.16, gf.Y1 - 0.10, 0.0)),
        ]
    ]

    # Save a quick 2x2 visual preview of Upper Floor for verification!
    if floor_id == "upper":
        base_im = full_shell.convert("RGBA")
        for p in sorted(props_meta, key=lambda x: x["sortY"]):
            sp = Image.open(io.BytesIO(base64.b64decode(props_b64[p["id"]]["c"].split(",")[1]))).convert("RGBA")
            base_im.alpha_composite(sp, (p["x"], p["y"]))
        arr = np.array(base_im.convert("RGB"), dtype=np.float32) / 255.0
        base_cut = full_shell.convert("RGBA")
        for p in sorted(props_meta, key=lambda x: x["sortY"]):
            if p["id"] in set(cut_ids):
                continue
            sp = Image.open(io.BytesIO(base64.b64decode(props_b64[p["id"]]["c"].split(",")[1]))).convert("RGBA")
            base_cut.alpha_composite(sp, (p["x"], p["y"]))
        arr_cut = np.array(base_cut.convert("RGB"), dtype=np.float32) / 255.0

        def lma(fn):
            return np.array(Image.open(os.path.join(lm_dir, fn)).convert("RGB"), dtype=np.float32) / 255.0

        p1 = Image.fromarray(np.clip(arr * lma("uf_morning.png") * 255.0, 0, 255).astype(np.uint8), "RGB")
        p2 = Image.fromarray(np.clip(arr * lma("uf_dusk.png") * 255.0, 0, 255).astype(np.uint8), "RGB").convert("RGBA")
        p2.alpha_composite(dusk_win_im)
        lm3 = np.clip(lma("uf_night.png") + lma("uf_mira_lamp.png") + lma("uf_milo_lamp.png") + lma("uf_maxos.png"), 0, 1)
        p3 = Image.fromarray(np.clip(arr * lm3 * 255.0, 0, 255).astype(np.uint8), "RGB").convert("RGBA")
        p3.alpha_composite(night_win_im)
        lm4 = np.clip(lma("uf_cut_night.png") + lma("uf_cut_bath2.png") + lma("uf_cut_maxos.png"), 0, 1)
        p4 = Image.fromarray(np.clip(arr_cut * lm4 * 255.0, 0, 255).astype(np.uint8), "RGB").convert("RGBA")
        p4.alpha_composite(night_win_im)

        grid = Image.new("RGB", (W * 2, H * 2))
        grid.paste(p1, (0, 0))
        grid.paste(p2.convert("RGB"), (W, 0))
        grid.paste(p3.convert("RGB"), (0, H))
        grid.paste(p4.convert("RGB"), (W, H))
        grid.save(os.path.join(OUT_DIR, "upper_floor_v2_check.png"))
        print("SAVED upper_floor_v2_check.png")

    return {
        "id": floor_id,
        "title": "الدور الأرضي (Ground Floor)" if floor_id == "ground" else "الدور العلوي (Upper Floor)",
        "spawn": [round(spawn[0], 1), round(spawn[1], 1)],
        "stairSpawn": [round(stair_spawn[0], 1), round(stair_spawn[1], 1)],
        "stairTrigger": stair_trigger,
        "floorPoly": floor_poly,
        "props": props_meta,
        "propsB64": props_b64,
        "cutIds": cut_ids,
        "colliders": colliders,
        "zones": zones,
        "lights": lights_meta,
        "lampKeys": lamp_keys,
        "devices": devices,
        "anchors": anchors,
        "shell_c": img_to_b64(full_shell),
        "shell_n": img_to_b64(full_shell_n_im),
        "dusk_win": img_to_b64(dusk_win_im),
        "night_win": img_to_b64(night_win_im),
        "lightmaps": lightmaps_b64,
        "cutLight": {"box": cut_box, "maps": cut_maps_b64},
    }


def main():
    ground_pack = build_floor_pack("ground")
    upper_pack = build_floor_pack("upper")

    milo_im = Image.open(gf.MILO_SHEET).convert("RGBA")
    milo_n_im = make_milo_normal_sheet(milo_im)

    bundle = {
        "width": W,
        "height": H,
        "milo_c": img_to_b64(milo_im),
        "milo_n": img_to_b64(milo_n_im),
        "floors": {
            "ground": ground_pack,
            "upper": upper_pack,
        },
    }

    html = f"""<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <title>MYGAL — Two-Floor Home (Ground + Upper · Cycles Raytraced GI)</title>
  <script src="https://cdn.jsdelivr.net/npm/phaser@3.88.2/dist/phaser.min.js"></script>
  <style>
    :root {{
      --bg: #141116;
      --panel: rgba(24, 19, 22, 0.93);
      --border: rgba(244, 211, 168, 0.26);
      --text: #fbf1e6;
      --muted: #cab8a6;
      --accent: #e89b4b;
      --accent2: #7fb69e;
    }}
    * {{ box-sizing: border-box; margin: 0; padding: 0; }}
    html, body {{
      width: 100%; height: 100%; overflow: hidden;
      background: var(--bg);
      font-family: system-ui, -apple-system, "Segoe UI", Tahoma, sans-serif;
      color: var(--text);
      user-select: none;
      touch-action: none;
    }}
    #game-wrap {{ width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; }}
    canvas {{ image-rendering: pixelated; }}

    .hud-top {{
      position: fixed; top: 10px; right: 10px; left: 10px;
      display: flex; justify-content: space-between; align-items: flex-start;
      pointer-events: none; gap: 10px; z-index: 20;
    }}
    .badge {{
      pointer-events: auto;
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 13px;
      padding: 8px 12px;
      box-shadow: 0 6px 18px rgba(0,0,0,0.4);
    }}
    .title-row {{ display: flex; align-items: center; gap: 8px; font-weight: 700; font-size: 13px; }}
    .pill {{
      font-size: 10.5px; font-weight: 700; padding: 2px 8px; border-radius: 999px;
      background: rgba(127, 182, 158, 0.22); color: #9de0c3; border: 1px solid rgba(127, 182, 158, 0.45);
    }}
    .zone-line {{ font-size: 11.5px; color: #f6c98e; margin-top: 3px; font-weight: 600; }}

    .controls {{
      position: fixed; bottom: 12px; right: 12px;
      width: 326px; max-width: calc(100vw - 24px);
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 15px;
      padding: 10px 12px;
      box-shadow: 0 10px 26px rgba(0,0,0,0.45);
      z-index: 20;
    }}
    .sec {{ margin-bottom: 8px; }}
    .sec:last-child {{ margin-bottom: 0; }}
    .lbl {{ font-size: 10.5px; color: var(--muted); margin-bottom: 4px; }}
    .row {{ display: flex; flex-wrap: wrap; gap: 5px; }}
    button.ctrl {{
      flex: 1 1 auto;
      background: rgba(255,255,255,0.08);
      border: 1px solid rgba(255,255,255,0.14);
      color: var(--text);
      padding: 5px 7px;
      border-radius: 8px;
      font-size: 11px;
      font-weight: 600;
      cursor: pointer;
      white-space: nowrap;
    }}
    button.ctrl:hover {{ background: rgba(255,255,255,0.16); }}
    button.ctrl.active {{ background: var(--accent); color: #22140a; border-color: #ffd6a0; }}
    button.ctrl.active-green {{ background: var(--accent2); color: #0f2119; border-color: #bce5d3; }}

    .hint {{
      position: fixed; bottom: 12px; left: 12px;
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 11px;
      padding: 7px 11px;
      font-size: 11px; color: var(--muted);
      pointer-events: none; z-index: 20;
    }}
    .hint b {{ color: #f6c98e; }}
    @media (max-width: 680px) {{ .hint {{ display: none; }} }}
  </style>
</head>
<body>
  <div id="game-wrap"></div>

  <div class="hud-top">
    <div class="badge">
      <div class="title-row">
        <span id="floorTitle">MYGAL — الدور الأرضي (Ground Floor)</span>
        <span class="pill">Cycles Raytraced GI</span>
      </div>
      <div class="zone-line" id="zoneLabel">📍 Living Room · الصالة</div>
    </div>
    <div class="badge" id="fpsBadge" style="direction:ltr; font-size:11.5px; color:#9de0c3; font-weight:700;">
      60 FPS · 480×270
    </div>
  </div>

  <div class="hint">
    <b>WASD / الأسهم</b> أو <b>اضغط على الأرضية</b> لتحريك Milo &nbsp;|&nbsp; امشِ نحو <b>السلم</b> للصعود والنزول بين الدورين
  </div>

  <div class="controls" id="uiPanel">
    <div class="sec">
      <div class="lbl">الدور (أو اصعد/انزل مباشرة عبر السلم)</div>
      <div class="row" id="floorRow">
        <button class="ctrl active" data-floor="ground">🏠 الدور الأرضي</button>
        <button class="ctrl" data-floor="upper">🛏️ الدور العلوي</button>
      </div>
    </div>
    <div class="sec">
      <div class="lbl">الوقت والإضاءة (Cycles 4-Bounce GI)</div>
      <div class="row" id="moodRow">
        <button class="ctrl active" data-mood="morning">☀️ صباح</button>
        <button class="ctrl" data-mood="rainy">🌧️ ممطر</button>
        <button class="ctrl" data-mood="dusk">🌇 غروب</button>
        <button class="ctrl" data-mood="night">🌙 ليل دافئ</button>
      </div>
    </div>
    <div class="sec">
      <div class="lbl" id="devLabel">مصابيح وأجهزة الدور الحالي (Raytraced Additive)</div>
      <div class="row" id="deviceRow"></div>
    </div>
    <div class="sec">
      <div class="row">
        <button class="ctrl" id="btnCutaway">👁️ كشف الحمام: تلقائي</button>
        <button class="ctrl active-green" id="btnFps">⚡ 60 FPS</button>
        <button class="ctrl" id="btnDebug">📦 التصادم</button>
      </div>
    </div>
  </div>

  <script>
    const PACK = {json.dumps(bundle)};

    const uiPanel = document.getElementById("uiPanel");
    ["pointerdown", "mousedown", "touchstart"].forEach(ev => {{
      uiPanel.addEventListener(ev, e => e.stopPropagation());
    }});

    // Persistent World State across Ground & Upper floors!
    const WORLD = {{
      floor: "ground",
      mood: "morning",
      cap30: false,
      debug: false,
      cutawayManual: false,
      devices: {{
        ground: {{ tv: false, lamp: false, kitchen: false, bath: false }},
        upper:  {{ maxos: false, mira_lamp: false, milo_lamp: false, bath2: false }},
      }},
    }};

    function pointInPoly(px, py, poly) {{
      let inside = false;
      for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {{
        const xi = poly[i][0], yi = poly[i][1];
        const xj = poly[j][0], yj = poly[j][1];
        const intersect = ((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi + 1e-6) + xi);
        if (intersect) inside = !inside;
      }}
      return inside;
    }}

    class HomeScene extends Phaser.Scene {{
      constructor() {{ super("HomeScene"); }}

      preload() {{
        this.load.spritesheet("milo", [PACK.milo_c, PACK.milo_n], {{ frameWidth: 32, frameHeight: 64 }});
        ["ground", "upper"].forEach(fid => {{
          const F = PACK.floors[fid];
          this.load.image(fid + "_shell", [F.shell_c, F.shell_n]);
          this.load.image(fid + "_dusk_win", F.dusk_win);
          this.load.image(fid + "_night_win", F.night_win);
          const lmKeys = ["morning", "dusk", "rainy", "night"].concat(F.lampKeys);
          lmKeys.forEach(k => {{
            this.load.image(fid + "_lm_" + k, F.lightmaps[k]);
            this.load.image(fid + "_lm_cut_" + k, F.cutLight.maps[k]);
          }});
          F.props.forEach(p => {{
            this.load.image(fid + "_prop_" + p.id, [F.propsB64[p.id].c, F.propsB64[p.id].n]);
          }});
        }});
      }}

      ensureSoftTextures() {{
        if (!this.textures.exists("fx_soft_radial")) {{
          const c = document.createElement("canvas");
          c.width = 64; c.height = 64;
          const ctx = c.getContext("2d");
          const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
          g.addColorStop(0.0, "rgba(255,255,255,0.85)");
          g.addColorStop(0.45, "rgba(255,255,255,0.28)");
          g.addColorStop(1.0, "rgba(255,255,255,0)");
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, 64, 64);
          this.textures.addCanvas("fx_soft_radial", c);
        }}
      }}

      create() {{
        this.ensureSoftTextures();
        this.lights.enable().setAmbientColor(0xfaf6ee);

        if (!this.anims.exists("walk_down")) {{
          this.anims.create({{ key: "walk_down",  frames: this.anims.generateFrameNumbers("milo", {{ start: 0, end: 3 }}), frameRate: 8, repeat: -1 }});
          this.anims.create({{ key: "walk_left",  frames: this.anims.generateFrameNumbers("milo", {{ start: 4, end: 7 }}), frameRate: 8, repeat: -1 }});
          this.anims.create({{ key: "walk_right", frames: this.anims.generateFrameNumbers("milo", {{ start: 8, end: 11 }}), frameRate: 8, repeat: -1 }});
          this.anims.create({{ key: "walk_up",    frames: this.anims.generateFrameNumbers("milo", {{ start: 12, end: 15 }}), frameRate: 8, repeat: -1 }});
        }}

        this.dynLmTex = this.textures.createCanvas("dyn_lm", PACK.width, PACK.height);
        this.dynLmCtx = this.dynLmTex.getContext();
        this.cutCanvas = document.createElement("canvas");
        this.cutCtx = this.cutCanvas.getContext("2d");

        this.cursors = this.input.keyboard.createCursorKeys();
        this.wasd = this.input.keyboard.addKeys("W,A,S,D");
        this.input.on("pointerdown", (ptr) => {{
          if (this.transitioning) return;
          const wx = ptr.worldX, wy = ptr.worldY;
          if (wx >= 0 && wx <= PACK.width && wy >= 0 && wy <= PACK.height) {{
            this.targetPos = {{ x: wx, y: wy }};
            if (this.tapMarker) {{
              this.tapMarker.setPosition(wx, wy).setAlpha(0.95).setScale(1.2);
              this.tweens.add({{ targets: this.tapMarker, alpha: 0, scale: 0.4, duration: 380 }});
            }}
          }}
        }});

        this.floorGroup = this.add.group();
        this.roomLights = {{}};
        this.transitioning = false;
        this.stairCooldown = 0;
        this.fpsTimer = 0;

        this.loadFloor(WORLD.floor, false);
        window.__scene = this;
      }}

      canStandAt(px, py) {{
        const F = this.F;
        if (!pointInPoly(px, py, F.floorPoly)) return false;
        const r = 6;
        for (let i = 0; i < F.colliders.length; i++) {{
          const c = F.colliders[i];
          if (px + r > c.x && px - r < c.x + c.w && py + 3 > c.y && py - 3 < c.y + c.h) return false;
        }}
        return true;
      }}

      clearFloorObjects() {{
        this.floorGroup.clear(true, true);
        Object.values(this.roomLights).forEach(lt => this.lights.removeLight(lt));
        this.roomLights = {{}};
        this.propById = {{}};
        this.steamPuffs = [];
        this.dustMotes = [];
        this.targetPos = null;
      }}

      loadFloor(fid, fromStairs) {{
        this.clearFloorObjects();
        WORLD.floor = fid;
        const F = PACK.floors[fid];
        this.F = F;
        this.cutBox = F.cutLight.box;
        this.cutCanvas.width = this.cutBox.w;
        this.cutCanvas.height = this.cutBox.h;
        this.cutawayTarget = 0;
        this.cutawayAlpha = 0;
        this._flickerTimer = 0;
        this._lastZone = "";

        const addObj = (o) => {{ this.floorGroup.add(o); return o; }};

        // 1. Shell + Windows
        addObj(this.add.image(0, 0, fid + "_shell").setOrigin(0, 0).setDepth(0).setPipeline("Light2D"));
        this.duskWin  = addObj(this.add.image(0, 0, fid + "_dusk_win").setOrigin(0, 0).setDepth(3).setAlpha(0));
        this.nightWin = addObj(this.add.image(0, 0, fid + "_night_win").setOrigin(0, 0).setDepth(3).setAlpha(0));

        // 2. Real-time Composite Cycles Raytraced Lightmap
        this.rayLightmap = addObj(this.add.image(0, 0, "dyn_lm").setOrigin(0, 0).setDepth(820).setBlendMode(Phaser.BlendModes.MULTIPLY));

        // 3. Y-Sorted Props
        const propToDev = {{}};
        F.devices.forEach(d => {{ if (d.prop) propToDev[d.prop] = d.key; }});
        F.props.forEach(p => {{
          const isCurtainR = p.id === "curtain_r";
          const sp = addObj(this.add.image(isCurtainR ? p.x + p.w : p.x, p.y, fid + "_prop_" + p.id)
            .setOrigin(isCurtainR ? 1 : 0, 0).setDepth(p.sortY).setPipeline("Light2D"));
          this.propById[p.id] = {{ obj: sp, meta: p, baseX: isCurtainR ? p.x + p.w : p.x, baseY: p.y }};
          if (propToDev[p.id]) {{
            const devKey = propToDev[p.id];
            sp.setInteractive({{ useHandCursor: true }});
            sp.on("pointerdown", (ptr, lx, ly, ev) => {{
              if (F.cutIds.includes(p.id) && this.cutawayAlpha > 0.45) return;
              if (ev && ev.stopPropagation) ev.stopPropagation();
              this.toggleDevice(devKey);
            }});
          }}
        }});

        // 4. Subtle Light2D for normal-map relief on Milo & 3D props
        this.baseLightInt = {{}};
        F.lights.forEach(lt => {{
          this.roomLights[lt.id] = this.lights.addLight(lt.x, lt.y, lt.r, parseInt(lt.color, 16), 0.2);
          this.baseLightInt[lt.id] = 0.2;
        }});

        // 5. Floor-specific ambient micro-effects
        if (fid === "ground") {{
          const ks = F.anchors.kettle_steam;
          for (let k = 0; k < 5; k++) {{
            const puff = addObj(this.add.rectangle(ks.x, ks.y, 2, 2, 0xf8fafc, 0.55).setDepth(250));
            this.steamPuffs.push({{ obj: puff, bx: ks.x, by: ks.y, phase: k * 0.2 }});
          }}
          const tl = F.anchors.tv_led;
          this.tvLed = addObj(this.add.rectangle(tl.x, tl.y, 2, 2, 0xef4444, 1).setDepth(826));
        }} else {{
          this.tvLed = null;
        }}

        // Floating window dust motes
        const wc = F.anchors.window_center;
        for (let m = 0; m < 7; m++) {{
          const mote = addObj(this.add.rectangle(wc.x, wc.y, 2, 2, 0xfff3c4, 0.32).setDepth(245));
          this.dustMotes.push({{ obj: mote, bx: wc.x + (m - 3) * 18, by: wc.y + 18 + (m % 3) * 16, phase: m * 0.77 }});
        }}

        // Subtle glowing stair arrow indicator
        const sh = F.anchors.stair_hint;
        this.stairBadge = addObj(this.add.text(sh.x, sh.y, fid === "ground" ? "⬆️ علوي" : "⬇️ أرضي", {{
          fontFamily: "system-ui, Tahoma", fontSize: "9px", fontStyle: "bold",
          color: "#ffe4b5", backgroundColor: "rgba(24,18,22,0.72)", padding: {{ x: 4, y: 2 }}
        }}).setOrigin(0.5).setDepth(835));

        // 6. Milo
        const spPt = fromStairs ? F.stairSpawn : F.spawn;
        this.miloShadow = addObj(this.add.ellipse(spPt[0], spPt[1] - 1, 20, 7, 0x1a100c, 0.42));
        this.milo = addObj(this.add.sprite(spPt[0], spPt[1], "milo", 0).setOrigin(0.5, 1.0).setScale(0.92).setPipeline("Light2D"));
        this.miloDir = fromStairs ? (fid === "upper" ? "right" : "right") : "down";

        // 7. Rain & Debug & Tap Marker
        this.rainGfx = addObj(this.add.graphics().setDepth(900));
        this.rainDrops = [];
        for (let i = 0; i < 60; i++) {{
          this.rainDrops.push({{ x: Math.random() * PACK.width, y: Math.random() * PACK.height, len: 8 + Math.random() * 7, spd: 190 + Math.random() * 80 }});
        }}
        this.tapMarker = addObj(this.add.circle(0, 0, 5, 0xf6c98e, 0).setDepth(5).setStrokeStyle(1.5, 0xf6c98e, 0.9));
        this.debugGfx = addObj(this.add.graphics().setDepth(950).setVisible(WORLD.debug));
        this.drawDebugOverlay();

        syncFloorUI();
        this.applyMood(WORLD.mood);
      }}

      switchFloorAnimated(targetFid, fromStairs) {{
        if (this.transitioning || targetFid === WORLD.floor) return;
        this.transitioning = true;
        this.targetPos = null;
        this.cameras.main.fadeOut(220, 16, 13, 18);
        this.cameras.main.once("camerafadeoutcomplete", () => {{
          this.loadFloor(targetFid, fromStairs);
          this.stairCooldown = 1.4;
          this.cameras.main.fadeIn(240, 16, 13, 18);
          this.cameras.main.once("camerafadeincomplete", () => {{
            this.transitioning = false;
          }});
        }});
      }}

      toggleDevice(key) {{
        const devs = WORLD.devices[WORLD.floor];
        devs[key] = !devs[key];
        this.applyMood(WORLD.mood);
        syncDeviceButtons();
      }}

      rebuildLightmap(flickerAlpha = 1.0) {{
        const ctx = this.dynLmCtx;
        if (!ctx || !this.F) return;
        const fid = WORLD.floor;
        const devs = WORLD.devices[fid];
        const flickerKey = fid === "ground" ? "tv" : "maxos";

        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = 1.0;
        ctx.drawImage(this.textures.get(fid + "_lm_" + WORLD.mood).getSourceImage(), 0, 0);

        ctx.globalCompositeOperation = "lighter";
        this.F.lampKeys.forEach(k => {{
          if (devs[k]) {{
            ctx.globalAlpha = (k === flickerKey) ? Math.max(0.75, Math.min(1.0, flickerAlpha)) : 1.0;
            ctx.drawImage(this.textures.get(fid + "_lm_" + k).getSourceImage(), 0, 0);
          }}
        }});

        if (this.cutawayAlpha > 0.005) {{
          const cctx = this.cutCtx;
          cctx.globalCompositeOperation = "source-over";
          cctx.globalAlpha = 1.0;
          cctx.drawImage(this.textures.get(fid + "_lm_cut_" + WORLD.mood).getSourceImage(), 0, 0);
          cctx.globalCompositeOperation = "lighter";
          this.F.lampKeys.forEach(k => {{
            if (devs[k]) {{
              cctx.globalAlpha = (k === flickerKey) ? Math.max(0.75, Math.min(1.0, flickerAlpha)) : 1.0;
              cctx.drawImage(this.textures.get(fid + "_lm_cut_" + k).getSourceImage(), 0, 0);
            }}
          }});
          ctx.globalCompositeOperation = "source-over";
          ctx.globalAlpha = this.cutawayAlpha;
          ctx.drawImage(this.cutCanvas, this.cutBox.x, this.cutBox.y);
        }}
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = 1.0;
        this.dynLmTex.refresh();
      }}

      applyMood(mood) {{
        WORLD.mood = mood;
        const fid = WORLD.floor;
        const devs = WORLD.devices[fid];
        const rl = this.roomLights;

        if (mood === "morning") {{
          this.lights.setAmbientColor(0xfaf6ee);
          rl.window_sun.setColor(0xfff2cc).setIntensity(0.24);
          this.duskWin.setAlpha(0); this.nightWin.setAlpha(0);
        }} else if (mood === "rainy") {{
          this.lights.setAmbientColor(0xebf0f7);
          rl.window_sun.setColor(0xa6c8e8).setIntensity(0.18);
          this.duskWin.setAlpha(0); this.nightWin.setAlpha(0.15);
        }} else if (mood === "dusk") {{
          this.lights.setAmbientColor(0xf4ebe6);
          rl.window_sun.setColor(0xff9452).setIntensity(0.26);
          this.duskWin.setAlpha(1); this.nightWin.setAlpha(0);
        }} else {{
          this.lights.setAmbientColor(0xe6ecfa);
          rl.window_sun.setColor(0x7496d8).setIntensity(0.08);
          this.duskWin.setAlpha(0); this.nightWin.setAlpha(1);
        }}

        const lampInt = mood === "night" ? 0.36 : (mood === "morning" ? 0.16 : 0.28);
        this.F.lampKeys.forEach(k => {{
          if (rl[k]) rl[k].setIntensity(devs[k] ? lampInt : 0);
        }});
        if (this.tvLed) this.tvLed.setFillStyle(devs.tv ? 0x4ade80 : 0xef4444, 1);
        this.rebuildLightmap(1.0);
      }}

      drawDebugOverlay() {{
        const g = this.debugGfx;
        g.clear();
        g.lineStyle(1.2, 0x7fb69e, 0.85);
        g.beginPath();
        this.F.floorPoly.forEach((p, i) => i === 0 ? g.moveTo(p[0], p[1]) : g.lineTo(p[0], p[1]));
        g.closePath(); g.strokePath();
        g.fillStyle(0xe55b5b, 0.28);
        g.lineStyle(1, 0xff8a80, 0.9);
        this.F.colliders.forEach(c => {{ g.fillRect(c.x, c.y, c.w, c.h); g.strokeRect(c.x, c.y, c.w, c.h); }});
        const st = this.F.stairTrigger;
        g.fillStyle(0xf6c98e, 0.26);
        g.lineStyle(1.2, 0xf6c98e, 0.95);
        g.fillRect(st.x, st.y, st.w, st.h);
        g.strokeRect(st.x, st.y, st.w, st.h);
      }}

      update(time, delta) {{
        const dt = Math.min(delta / 1000, 0.05);
        if (this.stairCooldown > 0) this.stairCooldown -= dt;

        let vx = 0, vy = 0;
        if (!this.transitioning) {{
          if (this.cursors.left.isDown  || this.wasd.A.isDown) vx -= 1;
          if (this.cursors.right.isDown || this.wasd.D.isDown) vx += 1;
          if (this.cursors.up.isDown    || this.wasd.W.isDown) vy -= 1;
          if (this.cursors.down.isDown  || this.wasd.S.isDown) vy += 1;
        }}

        if (vx !== 0 || vy !== 0) {{
          this.targetPos = null;
        }} else if (this.targetPos && !this.transitioning) {{
          const dx = this.targetPos.x - this.milo.x;
          const dy = this.targetPos.y - this.milo.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 4) this.targetPos = null;
          else {{ vx = dx / dist; vy = dy / dist; }}
        }}

        if (vx !== 0 || vy !== 0) {{
          const len = Math.hypot(vx, vy);
          vx /= len; vy /= len;
          const speed = 78;
          const nx = this.milo.x + vx * speed * dt;
          const ny = this.milo.y + vy * speed * dt;
          let moved = false;
          if (this.canStandAt(nx, this.milo.y)) {{ this.milo.x = nx; moved = true; }}
          if (this.canStandAt(this.milo.x, ny)) {{ this.milo.y = ny; moved = true; }}
          if (!moved && this.targetPos) this.targetPos = null;
          if (Math.abs(vx) > Math.abs(vy)) this.miloDir = vx < 0 ? "left" : "right";
          else this.miloDir = vy < 0 ? "up" : "down";
          this.milo.anims.play("walk_" + this.miloDir, true);
        }} else {{
          this.milo.anims.stop();
          this.milo.setFrame({{ down: 0, left: 4, right: 8, up: 12 }}[this.miloDir]);
        }}

        this.milo.setDepth(this.milo.y);
        this.miloShadow.setPosition(this.milo.x, this.milo.y - 1).setDepth(this.milo.y - 0.5);

        // Seamless Staircase Trigger between Ground & Upper Floor!
        if (!this.transitioning && this.stairCooldown <= 0) {{
          const st = this.F.stairTrigger;
          if (this.milo.x >= st.x && this.milo.x <= st.x + st.w && this.milo.y >= st.y && this.milo.y <= st.y + st.h) {{
            this.switchFloorAnimated(WORLD.floor === "ground" ? "upper" : "ground", true);
          }}
        }}
        if (this.stairBadge) {{
          this.stairBadge.y = this.F.anchors.stair_hint.y + Math.sin(time / 420) * 2;
        }}

        // Ground-floor curtains & kettle steam
        const cl = this.propById.curtain_l;
        if (cl) cl.obj.setScale(1 + 0.042 * Math.sin(time / 920), 1);
        const cr = this.propById.curtain_r;
        if (cr) cr.obj.setScale(1 + 0.042 * Math.sin(time / 920 + 0.95), 1);

        for (let i = 0; i < this.steamPuffs.length; i++) {{
          const st = this.steamPuffs[i];
          const t = ((time / 2200) + st.phase) % 1;
          st.obj.setPosition(st.bx + Math.sin(t * 6.28 + st.phase * 5) * 2.8, st.by - t * 18);
          st.obj.setAlpha((1 - t) * 0.62 * (1 - this.cutawayAlpha));
          st.obj.setScale(0.8 + t * 0.6);
        }}

        // Subtle screen flicker on TV (Ground) or MaxOS CRT (Upper)!
        const fid = WORLD.floor;
        const flkKey = fid === "ground" ? "tv" : "maxos";
        if (WORLD.devices[fid][flkKey]) {{
          this._flickerTimer += dt;
          if (this._flickerTimer > 0.09) {{
            this._flickerTimer = 0;
            const flk = 0.88 + 0.08 * Math.sin(time / 130) + 0.04 * Math.sin(time / 47);
            this.rebuildLightmap(flk);
          }}
        }}

        // Dust motes in Morning & Dusk
        const showMotes = (WORLD.mood === "morning" || WORLD.mood === "dusk");
        for (let i = 0; i < this.dustMotes.length; i++) {{
          const dm = this.dustMotes[i];
          dm.obj.setVisible(showMotes);
          if (showMotes) {{
            dm.obj.setPosition(dm.bx + Math.sin(time / 1600 + dm.phase) * 8, dm.by + Math.cos(time / 1900 + dm.phase) * 6);
            dm.obj.setAlpha(0.18 + 0.28 * (0.5 + 0.5 * Math.sin(time / 900 + dm.phase * 2)));
          }}
        }}

        // Plant rustle on Ground Floor
        if (fid === "ground" && this.propById.potted_plant) {{
          const pl = this.propById.potted_plant;
          const pb = this.F.anchors.plant_base;
          pl.obj.x = Math.hypot(this.milo.x - pb.x, this.milo.y - pb.y) < 28 ? pl.baseX + Math.sin(time / 70) * 1.2 : pl.baseX;
        }}

        // Room Zone HUD + Auto Bath Cutaway (works on BOTH Bath 1 & Bath 2!)
        let zoneId = "living";
        let zoneText = this.F.zones[this.F.zones.length - 1].label;
        for (let i = 0; i < this.F.zones.length; i++) {{
          const z = this.F.zones[i];
          if (this.milo.x >= z.x && this.milo.x <= z.x + z.w && this.milo.y >= z.y && this.milo.y <= z.y + z.h) {{
            zoneId = z.id;
            zoneText = z.label;
            break;
          }}
        }}
        if (this._lastZone !== zoneText) {{
          this._lastZone = zoneText;
          document.getElementById("zoneLabel").textContent = "📍 " + zoneText;
        }}

        this.cutawayTarget = (zoneId === "bath" || WORLD.cutawayManual) ? 1 : 0;
        if (Math.abs(this.cutawayAlpha - this.cutawayTarget) > 0.002) {{
          const step = dt * 4.8;
          this.cutawayAlpha = this.cutawayAlpha < this.cutawayTarget
            ? Math.min(this.cutawayTarget, this.cutawayAlpha + step)
            : Math.max(this.cutawayTarget, this.cutawayAlpha - step);
          const visAlpha = 1 - this.cutawayAlpha;
          this.F.cutIds.forEach(cid => {{
            if (this.propById[cid]) this.propById[cid].obj.setAlpha(visAlpha);
          }});
          this.rebuildLightmap(1.0);
        }}

        // Rainy overlay
        this.rainGfx.clear();
        if (WORLD.mood === "rainy") {{
          this.rainGfx.lineStyle(1, 0xc8e4ff, 0.36);
          for (let i = 0; i < this.rainDrops.length; i++) {{
            const d = this.rainDrops[i];
            d.x -= d.spd * 0.22 * dt;
            d.y += d.spd * dt;
            if (d.y > PACK.height) {{ d.y = -10; d.x = Math.random() * (PACK.width + 60); }}
            this.rainGfx.lineBetween(d.x, d.y, d.x - 2.2, d.y + d.len);
          }}
        }}

        this.fpsTimer += dt;
        if (this.fpsTimer > 0.35) {{
          this.fpsTimer = 0;
          const capLabel = WORLD.cap30 ? "30 Cap" : "60 Cap";
          document.getElementById("fpsBadge").textContent = `${{Math.round(this.game.loop.actualFps)}} FPS (${{capLabel}}) · 480×270`;
        }}
      }}
    }}

    const game = new Phaser.Game({{
      type: Phaser.WEBGL,
      parent: "game-wrap",
      width: PACK.width,
      height: PACK.height,
      backgroundColor: "#141116",
      pixelArt: true,
      antialias: false,
      roundPixels: true,
      scale: {{ mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH }},
      fps: {{ target: 60, forceSetTimeOut: false }},
      scene: [HomeScene],
    }});

    function syncFloorUI() {{
      const F = PACK.floors[WORLD.floor];
      document.getElementById("floorTitle").textContent = "MYGAL — " + F.title;
      document.querySelectorAll("#floorRow button").forEach(b => {{
        b.classList.toggle("active", b.dataset.floor === WORLD.floor);
      }});
      const row = document.getElementById("deviceRow");
      row.innerHTML = "";
      F.devices.forEach(d => {{
        const btn = document.createElement("button");
        btn.className = "ctrl";
        btn.dataset.dev = d.key;
        btn.addEventListener("click", () => {{ if (window.__scene) window.__scene.toggleDevice(d.key); }});
        row.appendChild(btn);
      }});
      syncDeviceButtons();
    }}

    function syncDeviceButtons() {{
      const F = PACK.floors[WORLD.floor];
      const devs = WORLD.devices[WORLD.floor];
      document.querySelectorAll("#deviceRow button").forEach(btn => {{
        const d = F.devices.find(x => x.key === btn.dataset.dev);
        const on = !!devs[d.key];
        btn.textContent = `${{d.label}}: ${{on ? "ON" : "OFF"}}`;
        btn.classList.toggle("active-green", on);
      }});
    }}

    document.querySelectorAll("#floorRow button").forEach(btn => {{
      btn.addEventListener("click", () => {{
        if (window.__scene) window.__scene.switchFloorAnimated(btn.dataset.floor, false);
      }});
    }});

    document.querySelectorAll("#moodRow button").forEach(btn => {{
      btn.addEventListener("click", () => {{
        document.querySelectorAll("#moodRow button").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        if (window.__scene) window.__scene.applyMood(btn.dataset.mood);
      }});
    }});

    const btnCutaway = document.getElementById("btnCutaway");
    btnCutaway.addEventListener("click", () => {{
      WORLD.cutawayManual = !WORLD.cutawayManual;
      btnCutaway.textContent = WORLD.cutawayManual ? "👁️ كشف الحمام: مكشوف" : "👁️ كشف الحمام: تلقائي";
      btnCutaway.classList.toggle("active", WORLD.cutawayManual);
    }});

    const btnFps = document.getElementById("btnFps");
    btnFps.addEventListener("click", () => {{
      WORLD.cap30 = !WORLD.cap30;
      game.loop.targetFps = WORLD.cap30 ? 30 : 60;
      game.loop.forceSetTimeOut = WORLD.cap30;
      game.loop.sleep(); game.loop.wake();
      btnFps.textContent = WORLD.cap30 ? "🔋 30 FPS Cap" : "⚡ 60 FPS";
    }});

    const btnDebug = document.getElementById("btnDebug");
    btnDebug.addEventListener("click", () => {{
      WORLD.debug = !WORLD.debug;
      if (window.__scene && window.__scene.debugGfx) window.__scene.debugGfx.setVisible(WORLD.debug);
      btnDebug.classList.toggle("active", WORLD.debug);
    }});
  </script>
</body>
</html>
"""

    out_html = os.path.join(OUT_DIR, "mygal_phaser_home_two_floors.html")
    with open(out_html, "w", encoding="utf-8") as f:
        f.write(html)
    print(f"EXPORTED TWO-FLOOR HOME PHASER APP OK -> {out_html} ({len(html)/1024:.1f} KB)")


if __name__ == "__main__":
    main()
