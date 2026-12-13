#!/usr/bin/env python3
"""
Export MYGAL Revised Ground Floor (v2 — Upgraded High-Craft Edition) as a Modular Phaser Asset Pack:
  - shell (diffuse + tangent-space normal map) with ceiling-occluded indoor shading
  - separate tightly cropped Y-sorted props (diffuse + normal map) with v4-grade detail:
      fridge, stove+kettle+sink, upper cabinets+hood, dining table+2 chairs, sofa+knitted throw,
      TV console+doors/knobs, coffee table+books/mugs/vase, bookshelf, floor lamp, potted plant, bath fixtures
  - separate animated curtains (curtain_l, curtain_r) for live breeze sway
  - diagonal window sunbeam overlay + self-illuminated night skyline windows (all 3 windows!)
  - live ambient effects: TV flicker + LED + toggle, rising kettle steam, floating window dust motes,
    plant rustle when Milo walks past, warm lamp shimmer, pseudo-GI floor bounce, rainy streaks
  - cylindrical normal map for Milo's Aseprite sprite sheet (shared Light2D shading)
  - exact 3D->2D projected walkable polygon, collision boxes, logical room zones, and light anchors
  - standalone playable Phaser HTML showcase (Y-Sorting, Collision, Light2D, Touch-to-Move, 30/60 FPS)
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

PACK_DIR = os.path.join(os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")), "build_packs", "ground_floor_v2_pack")
OUT_DIR = os.path.join(os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")), "previews")
os.makedirs(PACK_DIR, exist_ok=True)

W, H = liv.W, liv.H  # 480 x 270 native pixel art


def img_to_b64(im):
    buf = io.BytesIO()
    im.save(buf, format="PNG", optimize=True)
    return "data:image/png;base64," + base64.b64encode(buf.getvalue()).decode("ascii")


def make_milo_normal_sheet(milo_im):
    """Generate a smooth cylindrical tangent-space normal map for Milo's 4x4 (32x64) sprite sheet
    so Milo reacts smoothly to Phaser Light2D point lights & window daylight."""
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


def pt2(xyz):
    p = liv.project_pt(xyz)
    return (float(p[0]), float(p[1]))


def build_indoor_sunbeam_overlay():
    """Soft diagonal window sunbeams entering ONLY through the 3 window apertures."""
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    dr = ImageDraw.Draw(im)
    dr.polygon([pt2((-1.75, 0.10, 0.0)), pt2((0.15, 0.10, 0.0)), pt2((0.45, 2.35, 0.0)), pt2((-1.45, 2.35, 0.0))], fill=(255, 240, 195, 58))
    dr.line([pt2((-0.80, 0.10, 0.0)), pt2((-0.50, 2.35, 0.0))], fill=(0, 0, 0, 0), width=4)
    dr.polygon([pt2((-3.65, 2.90, 0.0)), pt2((-3.65, 3.90, 0.0)), pt2((-2.25, 4.10, 0.0)), pt2((-2.25, 3.10, 0.0))], fill=(255, 236, 188, 48))
    dr.polygon([pt2((3.65, 2.60, 0.0)), pt2((3.65, 3.60, 0.0)), pt2((2.25, 3.80, 0.0)), pt2((2.25, 2.80, 0.0))], fill=(255, 242, 200, 44))
    return im.filter(ImageFilter.GaussianBlur(radius=3.0))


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
    neutral = np.array([128, 128, 255, 255], dtype=np.uint8)
    na[na[:, :, 3] < 20] = neutral
    crop_n_rgb = Image.fromarray(na[:, :, :3], "RGB")
    return x0, y0, x1 - x0, y1 - y0, crop_c, crop_n_rgb


def main():
    sc = gf.build_ground_floor_v2()

    # 1. SHELL (Floor + Outer Walls + Flat Rugs/Mats + Recessed Windows + Wall Art; Curtains are SEPARATE for animation!)
    shell_c, shell_n, _ = sc.rasterize_objects(["shell"], add_selout=False)
    bg = np.full((H, W, 3), [20, 17, 22], dtype=np.uint8)
    mask_s = shell_c[:, :, 3] > 0
    full_shell = Image.fromarray(np.where(mask_s[:, :, None], shell_c[:, :, :3], bg), "RGB").convert("RGBA")
    full_shell_n = np.where(mask_s[:, :, None], shell_n[:, :, :3], np.array([128, 128, 255], dtype=np.uint8))

    flat_ids = [
        ("living_rug", False), ("citrus_mat", False), ("bath_mat", False), ("front_mat", True),
        ("living_window", True), ("wall_art", True),
        ("sw_window", True), ("east_window", True),
    ]
    for pid, sel in flat_ids:
        pc, pn, _ = sc.rasterize_objects([pid], add_selout=sel)
        full_shell.alpha_composite(Image.fromarray(pc, "RGBA"))
        m = pn[:, :, 3] > 180
        full_shell_n[m] = pn[m, :3]

    # Clean un-vignetted shell albedo (Cycles 4-bounce Raytraced GI handles all natural shading & depth!)
    full_shell = full_shell.convert("RGB")
    full_shell_n_im = Image.fromarray(full_shell_n, "RGB")

    full_shell.save(os.path.join(PACK_DIR, "shell_ground_floor_v2.png"))
    full_shell_n_im.save(os.path.join(PACK_DIR, "shell_ground_floor_v2_n.png"))

    # Recessed Dusk & Night glowing windows overlays (matching exact 0.18m deep recessed windows!)
    def build_recessed_win_overlay(period_name):
        sc_w = liv.Scene3D()
        gf.add_recessed_window(sc_w, "living_window", 'north', gf.Y0, -1.75, 0.15, 1.04, 2.38, period=period_name)
        gf.add_recessed_window(sc_w, "sw_window",     'west',  gf.X0,  2.85, 3.95, 1.05, 2.25, period=period_name)
        gf.add_recessed_window(sc_w, "east_window",   'east',  gf.X1,  2.55, 3.65, 1.10, 2.25, period=period_name)
        wc, _, _ = sc_w.rasterize_objects(["living_window", "sw_window", "east_window"], add_selout=False)
        return Image.fromarray(wc, "RGBA")

    dusk_win_im = build_recessed_win_overlay("dusk")
    dusk_win_im.save(os.path.join(PACK_DIR, "dusk_windows_ground_floor_v2.png"))
    night_win_im = build_recessed_win_overlay("night")
    night_win_im.save(os.path.join(PACK_DIR, "night_windows_ground_floor_v2.png"))

    sunbeam_im = build_indoor_sunbeam_overlay()
    sunbeam_im.save(os.path.join(PACK_DIR, "sunbeam_ground_floor_v2.png"))

    # 2. SEPARATE ANIMATED CURTAINS + Y-SORTED PROPS (TIGHTLY CROPPED DIFFUSE + NORMAL MAP)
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

    BLENDER_DIR = os.path.join(BASE, "blender_baked_props")
    blender_meta_path = os.path.join(BLENDER_DIR, "blender_props_meta.json")
    blender_meta = {}  # Returned to crisp Python + Aseprite Pixel-Art Textured props!

    props_meta = []
    props_b64 = {}
    for pid, sel, y3d, fixed_depth in prop_specs:
        has_emit = False
        crop_e = None
        if pid in blender_meta:
            bm = blender_meta[pid]
            x0, y0, pw, ph = bm["x"], bm["y"], bm["w"], bm["h"]
            crop_c = Image.open(os.path.join(BLENDER_DIR, f"prop_{pid}.png")).convert("RGBA")
            crop_n_rgb = Image.open(os.path.join(BLENDER_DIR, f"prop_{pid}_n.png")).convert("RGB")
            if bm.get("has_emit"):
                crop_e = Image.open(os.path.join(BLENDER_DIR, f"prop_{pid}_e.png")).convert("RGBA")
                has_emit = True
        else:
            res = export_cropped_prop(sc, pid, sel)
            if not res:
                continue
            x0, y0, pw, ph, crop_c, crop_n_rgb = res

        crop_c.save(os.path.join(PACK_DIR, f"prop_{pid}.png"))
        crop_n_rgb.save(os.path.join(PACK_DIR, f"prop_{pid}_n.png"))

        sort_y = fixed_depth if fixed_depth is not None else round(liv.project_pt((0.0, y3d, 0.0))[1], 1)
        props_meta.append({
            "id": pid,
            "x": x0, "y": y0, "w": pw, "h": ph,
            "sortY": sort_y,
            "hasEmit": has_emit,
            "baked": pid in blender_meta,
        })
        entry = {
            "c": img_to_b64(crop_c),
            "n": img_to_b64(crop_n_rgb),
        }
        if has_emit and crop_e is not None:
            entry["e"] = img_to_b64(crop_e)
        props_b64[pid] = entry

    # 3. EXACT 3D->2D PROJECTED COLLIDERS, WALKABLE FLOOR POLYGON & LOGICAL ROOM ZONES
    floor_poly = [
        [round(p[0], 1), round(p[1], 1)] for p in [
            liv.project_pt((gf.X0 + 0.16, gf.Y0 + 0.22, 0.0)),
            liv.project_pt((gf.X1 - 0.16, gf.Y0 + 0.22, 0.0)),
            liv.project_pt((gf.X1 - 0.16, gf.Y1 - 0.10, 0.0)),
            liv.project_pt((gf.X0 + 0.16, gf.Y1 - 0.10, 0.0)),
        ]
    ]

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
        {"id": "bath1",       "label": "Bath 1 · الحمام الرئيسي",          **project_rect_2d( 1.42,  3.65, 0.15, 1.98)},
        {"id": "kitchenette", "label": "Kitchenette · المطبخ",             **project_rect_2d( 1.35,  3.65, 2.10, 4.65)},
        {"id": "stairs",      "label": "Staircase · السلم العلوي",         **project_rect_2d(-3.65, -2.35, 2.85, 4.20)},
        {"id": "front_entry", "label": "Front Garden Entry · مدخل الجنينة", **project_rect_2d(-1.45,  0.15, 3.95, 4.65)},
        {"id": "living",      "label": "Living Room · الصالة",             **project_rect_2d(-3.65,  1.40, 0.15, 4.65)},
    ]

    lights_meta = [
        {"id": "floor_lamp", "x": round(liv.project_pt((-2.22, 0.62, 1.65))[0], 1), "y": round(liv.project_pt((-2.22, 0.62, 1.65))[1], 1), "r": 185, "color": "0xffaa44"},
        {"id": "kitchen",    "x": round(liv.project_pt(( 2.50, 2.35, 1.45))[0], 1), "y": round(liv.project_pt(( 2.50, 2.35, 1.45))[1], 1), "r": 175, "color": "0xffc46b"},
        {"id": "bath",       "x": round(liv.project_pt(( 2.20, 0.85, 1.75))[0], 1), "y": round(liv.project_pt(( 2.20, 0.85, 1.75))[1], 1), "r": 135, "color": "0xffe6b8"},
        {"id": "tv",         "x": round(liv.project_pt((-0.69, 2.95, 0.96))[0], 1), "y": round(liv.project_pt((-0.69, 2.95, 0.96))[1], 1), "r": 145, "color": "0x58b2ff"},
        {"id": "window_sun", "x": round(liv.project_pt((-0.75, 0.95, 1.45))[0], 1), "y": round(liv.project_pt((-0.75, 0.95, 1.45))[1], 1), "r": 240, "color": "0xfff1cc"},
        {"id": "gi_floor",   "x": round(liv.project_pt((-0.70, 1.95, 0.35))[0], 1), "y": round(liv.project_pt((-0.70, 1.95, 0.35))[1], 1), "r": 210, "color": "0xffe0a8"},
    ]

    # Exact 3D-projected ambient anchors for Kettle Steam, Window Dust Motes, TV LED/Glow & Potted Plant!
    kettle_pt = liv.project_pt((1.96, 2.40, 1.22))
    win_pt = liv.project_pt((-0.80, 0.35, 1.55))
    tv_screen_pt = liv.project_pt((-0.69, 3.30, 1.00))
    tv_led_pt = liv.project_pt((-0.20, 3.44, 0.72))
    plant_pt = liv.project_pt((0.96, 0.96, 0.0))

    anchors = {
        "kettle_steam": {"x": round(float(kettle_pt[0]), 1), "y": round(float(kettle_pt[1]), 1)},
        "window_center": {"x": round(float(win_pt[0]), 1), "y": round(float(win_pt[1]), 1)},
        "tv_screen": {"x": round(float(tv_screen_pt[0]), 1), "y": round(float(tv_screen_pt[1]), 1)},
        "tv_led": {"x": round(float(tv_led_pt[0]), 1), "y": round(float(tv_led_pt[1]), 1)},
        "plant_base": {"x": round(float(plant_pt[0]), 1), "y": round(float(plant_pt[1]), 1)},
    }

    spawn = liv.project_pt((0.65, 2.65, 0.0))
    layout = {
        "width": W, "height": H,
        "spawn": [round(spawn[0], 1), round(spawn[1], 1)],
        "floorPoly": floor_poly,
        "props": props_meta,
        "colliders": colliders,
        "zones": zones,
        "lights": lights_meta,
        "anchors": anchors,
    }
    with open(os.path.join(PACK_DIR, "ground_floor_v2_layout.json"), "w", encoding="utf-8") as f:
        json.dump(layout, f, indent=2, ensure_ascii=False)

    # 4. MILO SPRITE SHEET + GENERATED CYLINDRICAL NORMAL MAP
    milo_im = Image.open(gf.MILO_SHEET).convert("RGBA")
    milo_n_im = make_milo_normal_sheet(milo_im)
    milo_n_im.save(os.path.join(PACK_DIR, "milo_sheet_n.png"))

    # 5. BUILD STANDALONE INTERACTIVE PHASER PLAYABLE HTML
    LM_DIR = os.path.join(os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")), "assets", "lightmaps", "ground_floor")
    lightmaps_b64 = {}
    for _m in ("morning", "dusk", "rainy", "night", "lamp", "kitchen", "bath", "tv"):
        _lm_p = os.path.join(LM_DIR, f"lightmap_{_m}.png")
        lightmaps_b64[_m] = img_to_b64(Image.open(_lm_p).convert("RGB"))

    # Tight bounding box for Bath-Cutaway lightmap patches (union of bath1_wall_s, kitchen_upper, kitchen_stove)
    cut_ids = {"bath1_wall_s", "kitchen_upper", "kitchen_stove"}
    cut_props = [p for p in props_meta if p["id"] in cut_ids]
    cx0 = max(0, min(p["x"] for p in cut_props) - 8)
    cy0 = max(0, min(p["y"] for p in cut_props) - 8)
    cx1 = min(W, max(p["x"] + p["w"] for p in cut_props) + 8)
    cy1 = min(H, max(p["y"] + p["h"] for p in cut_props) + 8)
    cut_box = {"x": cx0, "y": cy0, "w": cx1 - cx0, "h": cy1 - cy0}
    cut_maps_b64 = {}
    for _m in ("morning", "dusk", "rainy", "night", "lamp", "kitchen", "bath", "tv"):
        _cm_p = os.path.join(LM_DIR, f"lightmap_cut_{_m}.png")
        _cm_crop = Image.open(_cm_p).convert("RGB").crop((cx0, cy0, cx1, cy1))
        cut_maps_b64[_m] = img_to_b64(_cm_crop)

    bundle = {
        "layout": layout,
        "shell_c": img_to_b64(full_shell),
        "shell_n": img_to_b64(full_shell_n_im),
        "sunbeam": img_to_b64(sunbeam_im),
        "dusk_win": img_to_b64(dusk_win_im),
        "night_win": img_to_b64(night_win_im),
        "lightmaps": lightmaps_b64,
        "cutLight": {"box": cut_box, "maps": cut_maps_b64},
        "milo_c": img_to_b64(milo_im),
        "milo_n": img_to_b64(milo_n_im),
        "props": props_b64,
    }

    html = f"""<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <title>MYGAL — Phaser Modular Ground Floor v2 (Upgraded Craft &amp; Live Ambience)</title>
  <script src="https://cdn.jsdelivr.net/npm/phaser@3.88.2/dist/phaser.min.js"></script>
  <style>
    :root {{
      --bg: #141116;
      --panel: rgba(26, 20, 22, 0.93);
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
    #game-wrap {{
      width: 100%; height: 100%;
      display: flex; align-items: center; justify-content: center;
    }}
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
      width: 318px; max-width: calc(100vw - 24px);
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
        <span>MYGAL — Ground Floor v2 (Upgraded Craft)</span>
        <span class="pill">Aseprite + Cycles Raytraced GI</span>
      </div>
      <div class="zone-line" id="zoneLabel">📍 Living Room · الصالة</div>
    </div>
    <div class="badge" id="fpsBadge" style="direction:ltr; font-size:11.5px; color:#9de0c3; font-weight:700;">
      60 FPS · 480×270
    </div>
  </div>

  <div class="hint">
    <b>WASD / الأسهم</b> أو <b>اضغط على الأرضية</b> لتحريك Milo &nbsp;|&nbsp; اضغط على <b>التلفاز / الأباجورة / البوتجاز</b> للتحكم المباشر
  </div>

  <div class="controls" id="uiPanel">
    <div class="sec">
      <div class="lbl">الإضاءة والطقس (Window Light + Light2D Normal Maps)</div>
      <div class="row" id="moodRow">
        <button class="ctrl active" data-mood="morning">☀️ صباح</button>
        <button class="ctrl" data-mood="rainy">🌧️ ممطر</button>
        <button class="ctrl" data-mood="dusk">🌇 غروب</button>
        <button class="ctrl" data-mood="night">🌙 ليل دافئ</button>
      </div>
    </div>
    <div class="sec">
      <div class="lbl">أجهزة الغرفة التفاعلية (TV Flicker + Lamps + Steam)</div>
      <div class="row">
        <button class="ctrl" id="btnTv">📺 تلفاز: OFF</button>
        <button class="ctrl" id="btnLamp">💡 أباجورة: OFF</button>
        <button class="ctrl" id="btnKitchen">🔆 مطبخ: OFF</button>
        <button class="ctrl" id="btnBath">🛁 حمام: OFF</button>
      </div>
    </div>
    <div class="sec">
      <div class="lbl">فحص الأداء والتصادم (Mobile-First Tools)</div>
      <div class="row">
        <button class="ctrl" id="btnCutaway">👁️ كشف الحمام: تلقائي</button>
        <button class="ctrl active-green" id="btnFps">⚡ 60 FPS</button>
        <button class="ctrl" id="btnDebug">📦 التصادم</button>
      </div>
    </div>
  </div>

  <script>
    const PACK = {json.dumps(bundle)};
    const L = PACK.layout;

    // Prevent clicks on HUD panel from triggering Touch-to-Move in Phaser
    const uiPanel = document.getElementById("uiPanel");
    ["pointerdown", "mousedown", "touchstart"].forEach(ev => {{
      uiPanel.addEventListener(ev, e => e.stopPropagation());
    }});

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

    function canStandAt(px, py) {{
      if (!pointInPoly(px, py, L.floorPoly)) return false;
      const r = 6;
      for (let i = 0; i < L.colliders.length; i++) {{
        const c = L.colliders[i];
        if (px + r > c.x && px - r < c.x + c.w && py + 3 > c.y && py - 3 < c.y + c.h) {{
          return false;
        }}
      }}
      return true;
    }}

    class GroundFloorScene extends Phaser.Scene {{
      constructor() {{ super("GroundFloor"); }}

      preload() {{
        this.load.image("shell", [PACK.shell_c, PACK.shell_n]);
        this.load.image("sunbeam", PACK.sunbeam);
        this.load.image("dusk_win", PACK.dusk_win);
        this.load.image("night_win", PACK.night_win);
        ["morning", "dusk", "rainy", "night", "lamp", "kitchen", "bath", "tv"].forEach(m => {{
          this.load.image("lm_" + m, PACK.lightmaps[m]);
          this.load.image("lm_cut_" + m, PACK.cutLight.maps[m]);
        }});
        this.load.spritesheet("milo", [PACK.milo_c, PACK.milo_n], {{ frameWidth: 32, frameHeight: 64 }});
        L.props.forEach(p => {{
          this.load.image("prop_" + p.id, [PACK.props[p.id].c, PACK.props[p.id].n]);
          if (p.hasEmit && PACK.props[p.id].e) {{
            this.load.image("prop_" + p.id + "_e", PACK.props[p.id].e);
          }}
        }});
      }}

      ensureSoftTextures() {{
        if (!this.textures.exists("fx_soft_radial")) {{
          const c = document.createElement("canvas");
          c.width = 96; c.height = 96;
          const ctx = c.getContext("2d");
          const g = ctx.createRadialGradient(48, 48, 2, 48, 48, 46);
          g.addColorStop(0.0, "rgba(255,255,255,0.85)");
          g.addColorStop(0.45, "rgba(255,255,255,0.28)");
          g.addColorStop(1.0, "rgba(255,255,255,0)");
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, 96, 96);
          this.textures.addCanvas("fx_soft_radial", c);
        }}
      }}

      create() {{
        this.ensureSoftTextures();
        this.lights.enable().setAmbientColor(0xe6dccd);

        // 1. Shell (Floor + Walls + Detailed Diamond Rug + Citrus Mat + Windows + Wall Art)
        const shell = this.add.image(0, 0, "shell").setOrigin(0, 0).setDepth(0);
        shell.setPipeline("Light2D");

        // 2. Real-Time Composite Cycles Raytraced GI Lightmap (Base Mood + Pure Additive Raytraced Lamp Passes!)
        this.dynLmTex = this.textures.createCanvas("dyn_lm", L.width, L.height);
        this.dynLmCtx = this.dynLmTex.getContext();
        this.cutBox = PACK.cutLight.box;
        this.cutCanvas = document.createElement("canvas");
        this.cutCanvas.width = this.cutBox.w;
        this.cutCanvas.height = this.cutBox.h;
        this.cutCtx = this.cutCanvas.getContext("2d");
        this.cutawayManual = false;
        this.cutawayTarget = 0;
        this.cutawayAlpha = 0;
        this.cutawayIds = ["bath1_wall_s", "kitchen_upper", "kitchen_stove"];
        this.rayLightmap = this.add.image(0, 0, "dyn_lm").setOrigin(0, 0).setDepth(820).setBlendMode(Phaser.BlendModes.MULTIPLY);
        // Subtle atmospheric sunbeam air-dust highlight (morning & dusk only)
        this.sunbeam = this.add.image(0, 0, "sunbeam").setOrigin(0, 0).setDepth(825).setBlendMode(Phaser.BlendModes.ADD);

        // 3. Dusk & Night Recessed Skyline Windows Overlays (sit cleanly behind curtains & fridge!)
        this.duskWin = this.add.image(0, 0, "dusk_win").setOrigin(0, 0).setDepth(3).setAlpha(0);
        this.nightWin = this.add.image(0, 0, "night_win").setOrigin(0, 0).setDepth(3).setAlpha(0);

        // 4. Separate Y-Sorted Props + Animated Curtains (ALL normal-mapped via Light2D!)
        this.propById = {{}};
        L.props.forEach(p => {{
          const isCurtainR = p.id === "curtain_r";
          const sp = this.add.image(isCurtainR ? p.x + p.w : p.x, p.y, "prop_" + p.id)
            .setOrigin(isCurtainR ? 1 : 0, 0);
          sp.setDepth(p.sortY);
          sp.setPipeline("Light2D");
          let emitObj = null;
          if (p.hasEmit) {{
            emitObj = this.add.image(isCurtainR ? p.x + p.w : p.x, p.y, "prop_" + p.id + "_e")
              .setOrigin(isCurtainR ? 1 : 0, 0)
              .setDepth(p.sortY + 0.15)
              .setBlendMode(Phaser.BlendModes.ADD);
          }}
          this.propById[p.id] = {{ obj: sp, emit: emitObj, meta: p, baseX: isCurtainR ? p.x + p.w : p.x, baseY: p.y }};

          // Interactive in-world clicks for TV, Lamp & Kitchen Stove!
          if (p.id === "tv_stand") {{
            sp.setInteractive({{ useHandCursor: true }});
            sp.on("pointerdown", (ptr, lx, ly, ev) => {{
              if (ev && ev.stopPropagation) ev.stopPropagation();
              this.toggleDevice("tv");
            }});
          }} else if (p.id === "floor_lamp") {{
            sp.setInteractive({{ useHandCursor: true }});
            sp.on("pointerdown", (ptr, lx, ly, ev) => {{
              if (ev && ev.stopPropagation) ev.stopPropagation();
              this.toggleDevice("lamp");
            }});
          }} else if (p.id === "kitchen_stove") {{
            sp.setInteractive({{ useHandCursor: true }});
            sp.on("pointerdown", (ptr, lx, ly, ev) => {{
              if (this.cutawayAlpha > 0.45) return; // Let clicks pass through to walk inside Bath 1!
              if (ev && ev.stopPropagation) ev.stopPropagation();
              this.toggleDevice("kitchen");
            }});
          }}
        }});

        // 5. Real-time Light2D Sources (Window Sunlight, Floor Lamp, Kitchen, Bath, Flickering TV, GI Floor Bounce)
        this.roomLights = {{}};
        this.baseLightInt = {{}};
        L.lights.forEach(lt => {{
          this.roomLights[lt.id] = this.lights.addLight(lt.x, lt.y, lt.r, parseInt(lt.color, 16), 0.5);
          this.baseLightInt[lt.id] = 0.5;
        }});

        // 6. TV Soft Screen Flicker Glow + Crisp Power LED Dot
        const tvScr = L.anchors.tv_screen;
        const tvLedPt = L.anchors.tv_led;
        this.tvGlowSprite = this.add.image(tvScr.x, tvScr.y - 10, "fx_soft_radial")
          .setDisplaySize(135, 92)
          .setTint(0x5ab4ff)
          .setBlendMode(Phaser.BlendModes.ADD)
          .setDepth(823)
          .setAlpha(0.0);
        this.tvLed = this.add.rectangle(tvLedPt.x, tvLedPt.y, 2, 2, 0xef4444, 1).setDepth(826);

        // Delicate bulb/shade halo ONLY on the lamp source itself (real room illumination comes from Cycles raytraced lightmaps!)
        const lLamp = L.lights.find(x => x.id === "floor_lamp");
        this.lampHalo = this.add.image(lLamp.x, lLamp.y - 2, "fx_soft_radial")
          .setDisplaySize(44, 44).setTint(0xffd280).setBlendMode(Phaser.BlendModes.ADD).setDepth(822).setAlpha(0);
        this._tvFlickerTimer = 0;

        // 7. Live Ambient Effects: Rising Kettle Steam & Floating Sunbeam Dust Motes!
        this.steamPuffs = [];
        const ks = L.anchors.kettle_steam;
        for (let k = 0; k < 5; k++) {{
          const puff = this.add.rectangle(ks.x, ks.y, 2, 2, 0xf8fafc, 0.55).setDepth(250);
          this.steamPuffs.push({{ obj: puff, bx: ks.x, by: ks.y, phase: k * 0.2 }});
        }}
        this.dustMotes = [];
        const wc = L.anchors.window_center;
        for (let m = 0; m < 8; m++) {{
          const mote = this.add.rectangle(wc.x, wc.y, 2, 2, 0xfff3c4, 0.35).setDepth(245);
          this.dustMotes.push({{
            obj: mote,
            bx: wc.x + (m - 3.5) * 18,
            by: wc.y + 18 + (m % 3) * 18,
            phase: m * 0.77
          }});
        }}

        // 8. Milo Character (Exact Foot Anchor + Soft Contact Shadow + Light2D Normal Map!)
        this.anims.create({{ key: "walk_down",  frames: this.anims.generateFrameNumbers("milo", {{ start: 0, end: 3 }}), frameRate: 8, repeat: -1 }});
        this.anims.create({{ key: "walk_left",  frames: this.anims.generateFrameNumbers("milo", {{ start: 4, end: 7 }}), frameRate: 8, repeat: -1 }});
        this.anims.create({{ key: "walk_right", frames: this.anims.generateFrameNumbers("milo", {{ start: 8, end: 11 }}), frameRate: 8, repeat: -1 }});
        this.anims.create({{ key: "walk_up",    frames: this.anims.generateFrameNumbers("milo", {{ start: 12, end: 15 }}), frameRate: 8, repeat: -1 }});

        this.miloShadow = this.add.ellipse(L.spawn[0], L.spawn[1] - 1, 20, 7, 0x1a100c, 0.42);
        this.milo = this.add.sprite(L.spawn[0], L.spawn[1], "milo", 0).setOrigin(0.5, 1.0);
        this.milo.setScale(0.92);
        this.milo.setPipeline("Light2D");
        this.miloDir = "down";

        // 9. Rainy Opening Streaks (graphics overlay)
        this.rainGfx = this.add.graphics().setDepth(900);
        this.rainDrops = [];
        for (let i = 0; i < 65; i++) {{
          this.rainDrops.push({{ x: Math.random() * L.width, y: Math.random() * L.height, len: 8 + Math.random() * 8, spd: 190 + Math.random() * 90 }});
        }}

        // 10. Touch-to-Move Tap Marker & Debug Collision Layer
        this.tapMarker = this.add.circle(0, 0, 5, 0xf6c98e, 0).setDepth(5).setStrokeStyle(1.5, 0xf6c98e, 0.9);
        this.targetPos = null;

        this.debugGfx = this.add.graphics().setDepth(950).setVisible(false);
        this.drawDebugOverlay();

        // Input: Keyboard + Touch-to-Move
        this.cursors = this.input.keyboard.createCursorKeys();
        this.wasd = this.input.keyboard.addKeys("W,A,S,D");

        this.input.on("pointerdown", (ptr) => {{
          const wx = ptr.worldX, wy = ptr.worldY;
          if (wx >= 0 && wx <= L.width && wy >= 0 && wy <= L.height) {{
            this.targetPos = {{ x: wx, y: wy }};
            this.tapMarker.setPosition(wx, wy).setAlpha(0.95).setScale(1.2);
            this.tweens.add({{ targets: this.tapMarker, alpha: 0, scale: 0.4, duration: 380 }});
          }}
        }});

        this.mood = "morning";
        this.tvOn = false;
        this.lampOn = false;
        this.kitchenOn = false;
        this.bathOn = false;
        this.cap30 = false;
        this.applyMood("morning");
        syncDeviceButtons();

        this.fpsTimer = 0;
        window.__scene = this;
      }}

      toggleDevice(kind) {{
        if (kind === "tv") this.tvOn = !this.tvOn;
        else if (kind === "lamp") this.lampOn = !this.lampOn;
        else if (kind === "kitchen") this.kitchenOn = !this.kitchenOn;
        else if (kind === "bath") this.bathOn = !this.bathOn;
        this.applyMood(this.mood);
        syncDeviceButtons();
      }}

      drawDebugOverlay() {{
        const g = this.debugGfx;
        g.clear();
        g.lineStyle(1.2, 0x7fb69e, 0.85);
        g.beginPath();
        L.floorPoly.forEach((p, i) => i === 0 ? g.moveTo(p[0], p[1]) : g.lineTo(p[0], p[1]));
        g.closePath(); g.strokePath();
        g.fillStyle(0xe55b5b, 0.28);
        g.lineStyle(1, 0xff8a80, 0.9);
        L.colliders.forEach(c => {{
          g.fillRect(c.x, c.y, c.w, c.h);
          g.strokeRect(c.x, c.y, c.w, c.h);
        }});
        g.lineStyle(1, 0xf6c98e, 0.55);
        L.props.forEach(p => {{
          if (p.sortY > 10) g.lineBetween(p.x, p.sortY, p.x + p.w, p.sortY);
        }});
      }}

      rebuildLightmap(tvAlpha = 1.0) {{
        const ctx = this.dynLmCtx;
        if (!ctx) return;
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = 1.0;
        const baseImg = this.textures.get("lm_" + this.mood).getSourceImage();
        ctx.drawImage(baseImg, 0, 0);

        // Physically additive Cycles Raytraced GI for each active indoor light!
        ctx.globalCompositeOperation = "lighter";
        if (this.lampOn) {{
          ctx.globalAlpha = 1.0;
          ctx.drawImage(this.textures.get("lm_lamp").getSourceImage(), 0, 0);
        }}
        if (this.kitchenOn) {{
          ctx.globalAlpha = 1.0;
          ctx.drawImage(this.textures.get("lm_kitchen").getSourceImage(), 0, 0);
        }}
        if (this.bathOn) {{
          ctx.globalAlpha = 1.0;
          ctx.drawImage(this.textures.get("lm_bath").getSourceImage(), 0, 0);
        }}
        if (this.tvOn) {{
          ctx.globalAlpha = Math.max(0.70, Math.min(1.0, tvAlpha));
          ctx.drawImage(this.textures.get("lm_tv").getSourceImage(), 0, 0);
        }}
        // Smoothly crossfade Cycles Bath-Cutaway lightmap patch when wall & kitchen occluders hide!
        if (this.cutawayAlpha > 0.005 && this.cutCtx) {{
          const cctx = this.cutCtx;
          cctx.globalCompositeOperation = "source-over";
          cctx.globalAlpha = 1.0;
          cctx.drawImage(this.textures.get("lm_cut_" + this.mood).getSourceImage(), 0, 0);
          cctx.globalCompositeOperation = "lighter";
          if (this.lampOn)    {{ cctx.globalAlpha = 1.0; cctx.drawImage(this.textures.get("lm_cut_lamp").getSourceImage(), 0, 0); }}
          if (this.kitchenOn) {{ cctx.globalAlpha = 1.0; cctx.drawImage(this.textures.get("lm_cut_kitchen").getSourceImage(), 0, 0); }}
          if (this.bathOn)    {{ cctx.globalAlpha = 1.0; cctx.drawImage(this.textures.get("lm_cut_bath").getSourceImage(), 0, 0); }}
          if (this.tvOn)      {{ cctx.globalAlpha = Math.max(0.70, Math.min(1.0, tvAlpha)); cctx.drawImage(this.textures.get("lm_cut_tv").getSourceImage(), 0, 0); }}
          ctx.globalCompositeOperation = "source-over";
          ctx.globalAlpha = this.cutawayAlpha;
          ctx.drawImage(this.cutCanvas, this.cutBox.x, this.cutBox.y);
        }}
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = 1.0;
        this.dynLmTex.refresh();
      }}

      applyMood(mood) {{
        this.mood = mood;
        const rl = this.roomLights;
        const bi = this.baseLightInt;
        // Cycles Raytraced Lightmap handles 100% of global shadows, sunbeams, 4-bounce GI & toggleable lamp illumination;
        // Light2D stays neutral/bright so it ONLY adds crisp normal-map relief on Milo & 3D props without double-darkening!
        if (mood === "morning") {{
          this.lights.setAmbientColor(0xfaf6ee);
          rl.window_sun.setColor(0xfff2cc); bi.window_sun = 0.24;
          rl.gi_floor.setColor(0xffe6b8);   bi.gi_floor = 0.06;
          bi.floor_lamp = 0.16; bi.kitchen = 0.16; bi.bath = 0.22; bi.tv = 0.14;
          this.sunbeam.setAlpha(0.14).setTint(0xfff0c4);
          this.duskWin.setAlpha(0);
          this.nightWin.setAlpha(0);
        }} else if (mood === "rainy") {{
          this.lights.setAmbientColor(0xebf0f7);
          rl.window_sun.setColor(0xa6c8e8); bi.window_sun = 0.18;
          rl.gi_floor.setColor(0x90aec8);   bi.gi_floor = 0.04;
          bi.floor_lamp = 0.28; bi.kitchen = 0.26; bi.bath = 0.28; bi.tv = 0.22;
          this.sunbeam.setAlpha(0);
          this.duskWin.setAlpha(0);
          this.nightWin.setAlpha(0.15);
        }} else if (mood === "dusk") {{
          this.lights.setAmbientColor(0xf4ebe6);
          rl.window_sun.setColor(0xff9452); bi.window_sun = 0.26;
          rl.gi_floor.setColor(0xffaa6e);   bi.gi_floor = 0.06;
          bi.floor_lamp = 0.30; bi.kitchen = 0.28; bi.bath = 0.28; bi.tv = 0.24;
          this.sunbeam.setAlpha(0.16).setTint(0xff9c58);
          this.duskWin.setAlpha(1.0);
          this.nightWin.setAlpha(0);
        }} else if (mood === "night") {{
          this.lights.setAmbientColor(0xe6ecfa);
          rl.window_sun.setColor(0x7496d8); bi.window_sun = 0.08;
          rl.gi_floor.setColor(0x4a5a8c);   bi.gi_floor = 0.0;
          bi.floor_lamp = 0.38; bi.kitchen = 0.36; bi.bath = 0.36; bi.tv = 0.32;
          this.sunbeam.setAlpha(0);
          this.duskWin.setAlpha(0);
          this.nightWin.setAlpha(1.0);
        }}
        rl.window_sun.setIntensity(bi.window_sun);
        rl.gi_floor.setIntensity(bi.gi_floor);
        rl.bath.setIntensity(this.bathOn ? bi.bath : 0);
        rl.kitchen.setIntensity(this.kitchenOn ? bi.kitchen : 0);
        rl.floor_lamp.setIntensity(this.lampOn ? bi.floor_lamp : 0);
        rl.tv.setIntensity(this.tvOn ? bi.tv : 0);
        this.lampHalo.setVisible(this.lampOn).setAlpha(mood === "night" ? 0.26 : (mood === "morning" ? 0.08 : 0.16));
        this.tvLed.setFillStyle(this.tvOn ? 0x4ade80 : 0xef4444, 1);
        this.tvGlowSprite.setVisible(this.tvOn);
        if (this.propById.floor_lamp && this.propById.floor_lamp.emit) {{
          this.propById.floor_lamp.emit.setVisible(this.lampOn).setAlpha(mood === "night" ? 0.95 : (mood === "morning" ? 0.30 : 0.65));
        }}
        if (this.propById.tv_stand && this.propById.tv_stand.emit) {{
          this.propById.tv_stand.emit.setVisible(this.tvOn).setAlpha(mood === "night" ? 0.95 : 0.55);
        }}
        if (this.propById.kitchen_stove && this.propById.kitchen_stove.emit) {{
          this.propById.kitchen_stove.emit.setVisible(this.kitchenOn).setAlpha(0.85);
        }}
        this.rebuildLightmap(1.0);
      }}

      update(time, delta) {{
        const dt = Math.min(delta / 1000, 0.05);
        let vx = 0, vy = 0;
        if (this.cursors.left.isDown  || this.wasd.A.isDown) vx -= 1;
        if (this.cursors.right.isDown || this.wasd.D.isDown) vx += 1;
        if (this.cursors.up.isDown    || this.wasd.W.isDown) vy -= 1;
        if (this.cursors.down.isDown  || this.wasd.S.isDown) vy += 1;

        if (vx !== 0 || vy !== 0) {{
          this.targetPos = null;
        }} else if (this.targetPos) {{
          const dx = this.targetPos.x - this.milo.x;
          const dy = this.targetPos.y - this.milo.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 4) {{
            this.targetPos = null;
          }} else {{
            vx = dx / dist;
            vy = dy / dist;
          }}
        }}

        if (vx !== 0 || vy !== 0) {{
          const len = Math.hypot(vx, vy);
          vx /= len; vy /= len;
          const speed = 78;
          const nx = this.milo.x + vx * speed * dt;
          const ny = this.milo.y + vy * speed * dt;

          let moved = false;
          if (canStandAt(nx, this.milo.y)) {{ this.milo.x = nx; moved = true; }}
          if (canStandAt(this.milo.x, ny)) {{ this.milo.y = ny; moved = true; }}
          if (!moved && this.targetPos) this.targetPos = null;

          if (Math.abs(vx) > Math.abs(vy)) this.miloDir = vx < 0 ? "left" : "right";
          else this.miloDir = vy < 0 ? "up" : "down";
          this.milo.anims.play("walk_" + this.miloDir, true);
        }} else {{
          this.milo.anims.stop();
          const idleFrame = {{ down: 0, left: 4, right: 8, up: 12 }}[this.miloDir];
          this.milo.setFrame(idleFrame);
        }}

        // Exact Y-Sorting + Grounded Contact Shadow
        this.milo.setDepth(this.milo.y);
        this.miloShadow.setPosition(this.milo.x, this.milo.y - 1).setDepth(this.milo.y - 0.5);

        // === LIVE AMBIENT ANIMATIONS (Learned from v4!) ===
        // 1. Gentle Curtain Breeze Sway!
        const cl = this.propById.curtain_l;
        if (cl) {{
          const swL = 0.042 * Math.sin(time / 920);
          cl.obj.setScale(1 + swL, 1);
        }}
        const cr = this.propById.curtain_r;
        if (cr) {{
          const swR = 0.042 * Math.sin(time / 920 + 0.95);
          cr.obj.setScale(1 + swR, 1);
        }}

        // 2. Organic TV Screen Flicker (modulates REAL raytraced TV lightmap + delicate screen halo!)
        if (this.tvOn) {{
          const flk = 0.86 + 0.10 * Math.sin(time / 130) + 0.06 * Math.sin(time / 47);
          this.roomLights.tv.setIntensity(this.baseLightInt.tv * flk);
          const baseGlow = this.mood === "night" ? 0.12 : (this.mood === "morning" ? 0.04 : 0.08);
          this.tvGlowSprite.setAlpha(baseGlow * flk);
          this._tvFlickerTimer += dt;
          if (this._tvFlickerTimer > 0.085) {{
            this._tvFlickerTimer = 0;
            this.rebuildLightmap(flk);
          }}
        }}
        if (this.lampOn) {{
          const lPulse = 0.96 + 0.04 * Math.sin(time / 420);
          this.roomLights.floor_lamp.setIntensity(this.baseLightInt.floor_lamp * lPulse);
        }}

        // 3. Rising Cherry-Red Kettle Steam Puffs!
        for (let i = 0; i < this.steamPuffs.length; i++) {{
          const st = this.steamPuffs[i];
          const t = ((time / 2200) + st.phase) % 1;
          st.obj.setPosition(st.bx + Math.sin(t * 6.28 + st.phase * 5) * 2.8, st.by - t * 18);
          st.obj.setAlpha((1 - t) * 0.62 * (1 - this.cutawayAlpha));
          st.obj.setScale(0.8 + t * 0.6);
        }}

        // 4. Floating Window Dust Motes (Morning & Dusk)!
        const showMotes = (this.mood === "morning" || this.mood === "dusk");
        for (let i = 0; i < this.dustMotes.length; i++) {{
          const dm = this.dustMotes[i];
          dm.obj.setVisible(showMotes);
          if (showMotes) {{
            dm.obj.setPosition(dm.bx + Math.sin(time / 1600 + dm.phase) * 8, dm.by + Math.cos(time / 1900 + dm.phase) * 6);
            dm.obj.setAlpha(0.20 + 0.32 * (0.5 + 0.5 * Math.sin(time / 900 + dm.phase * 2)));
          }}
        }}

        // 5. Potted Plant Gentle Rustle when Milo walks near!
        const pl = this.propById.potted_plant;
        if (pl) {{
          const pb = L.anchors.plant_base;
          const dPl = Math.hypot(this.milo.x - pb.x, this.milo.y - pb.y);
          if (dPl < 28) pl.obj.x = pl.baseX + Math.sin(time / 70) * 1.2;
          else pl.obj.x = pl.baseX;
        }}

        // Update Logical Room Zone HUD + Auto Bath-Cutaway Detection!
        let zoneId = "living";
        let zoneText = "Living Room · الصالة";
        for (let i = 0; i < L.zones.length; i++) {{
          const z = L.zones[i];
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

        // Smooth Bath 1 Cutaway: fade bath1_wall_s + kitchen_upper + kitchen_stove + crossfade Cycles cutaway lightmap!
        const inBath = (zoneId === "bath1");
        this.cutawayTarget = (inBath || this.cutawayManual) ? 1 : 0;
        if (Math.abs(this.cutawayAlpha - this.cutawayTarget) > 0.002) {{
          const step = dt * 4.8;
          if (this.cutawayAlpha < this.cutawayTarget) this.cutawayAlpha = Math.min(this.cutawayTarget, this.cutawayAlpha + step);
          else this.cutawayAlpha = Math.max(this.cutawayTarget, this.cutawayAlpha - step);
          const visAlpha = 1 - this.cutawayAlpha;
          for (let i = 0; i < this.cutawayIds.length; i++) {{
            const entry = this.propById[this.cutawayIds[i]];
            if (entry) {{
              entry.obj.setAlpha(visAlpha);
              if (entry.emit) entry.emit.setAlpha(visAlpha * 0.85);
            }}
          }}
          this.rebuildLightmap(1.0);
        }}

        // Rainy mood particle overlay
        this.rainGfx.clear();
        if (this.mood === "rainy") {{
          this.rainGfx.lineStyle(1, 0xc8e4ff, 0.36);
          for (let i = 0; i < this.rainDrops.length; i++) {{
            const d = this.rainDrops[i];
            d.x -= d.spd * 0.22 * dt;
            d.y += d.spd * dt;
            if (d.y > L.height) {{ d.y = -10; d.x = Math.random() * (L.width + 60); }}
            this.rainGfx.lineBetween(d.x, d.y, d.x - 2.2, d.y + d.len);
          }}
        }}

        this.fpsTimer += dt;
        if (this.fpsTimer > 0.35) {{
          this.fpsTimer = 0;
          const capLabel = this.cap30 ? "30 Cap" : "60 Cap";
          document.getElementById("fpsBadge").textContent = `${{Math.round(this.game.loop.actualFps)}} FPS (${{capLabel}}) · 480×270`;
        }}
      }}
    }}

    const game = new Phaser.Game({{
      type: Phaser.WEBGL,
      parent: "game-wrap",
      width: L.width,
      height: L.height,
      backgroundColor: "#141116",
      pixelArt: true,
      antialias: false,
      roundPixels: true,
      scale: {{
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
      }},
      fps: {{ target: 60, forceSetTimeOut: false }},
      scene: [GroundFloorScene]
    }});

    // UI Controls
    document.querySelectorAll("#moodRow button").forEach(btn => {{
      btn.addEventListener("click", () => {{
        document.querySelectorAll("#moodRow button").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        if (window.__scene) window.__scene.applyMood(btn.dataset.mood);
      }});
    }});

    const btnTv = document.getElementById("btnTv");
    const btnLamp = document.getElementById("btnLamp");
    const btnKitchen = document.getElementById("btnKitchen");
    const btnBath = document.getElementById("btnBath");

    function syncDeviceButtons() {{
      if (!window.__scene) return;
      const sc = window.__scene;
      btnTv.textContent = sc.tvOn ? "📺 تلفاز: ON" : "📺 تلفاز: OFF";
      btnTv.classList.toggle("active-green", sc.tvOn);
      btnLamp.textContent = sc.lampOn ? "💡 أباجورة: ON" : "💡 أباجورة: OFF";
      btnLamp.classList.toggle("active-green", sc.lampOn);
      btnKitchen.textContent = sc.kitchenOn ? "🔆 مطبخ: ON" : "🔆 مطبخ: OFF";
      btnKitchen.classList.toggle("active-green", sc.kitchenOn);
      btnBath.textContent = sc.bathOn ? "🛁 حمام: ON" : "🛁 حمام: OFF";
      btnBath.classList.toggle("active-green", sc.bathOn);
    }}

    btnTv.addEventListener("click", () => {{ if (window.__scene) window.__scene.toggleDevice("tv"); }});
    btnLamp.addEventListener("click", () => {{ if (window.__scene) window.__scene.toggleDevice("lamp"); }});
    btnKitchen.addEventListener("click", () => {{ if (window.__scene) window.__scene.toggleDevice("kitchen"); }});
    btnBath.addEventListener("click", () => {{ if (window.__scene) window.__scene.toggleDevice("bath"); }});

    const btnFps = document.getElementById("btnFps");
    btnFps.addEventListener("click", () => {{
      if (!window.__scene) return;
      window.__scene.cap30 = !window.__scene.cap30;
      const target = window.__scene.cap30 ? 30 : 60;
      game.loop.targetFps = target;
      game.loop.forceSetTimeOut = window.__scene.cap30;
      game.loop.sleep();
      game.loop.wake();
      btnFps.textContent = window.__scene.cap30 ? "🔋 30 FPS Cap" : "⚡ 60 FPS";
    }});

    const btnCutaway = document.getElementById("btnCutaway");
    btnCutaway.addEventListener("click", () => {{
      if (!window.__scene) return;
      window.__scene.cutawayManual = !window.__scene.cutawayManual;
      const on = window.__scene.cutawayManual;
      btnCutaway.textContent = on ? "👁️ كشف الحمام: مكشوف" : "👁️ كشف الحمام: تلقائي";
      btnCutaway.classList.toggle("active", on);
    }});

    const btnDebug = document.getElementById("btnDebug");
    btnDebug.addEventListener("click", () => {{
      if (!window.__scene) return;
      const vis = !window.__scene.debugGfx.visible;
      window.__scene.debugGfx.setVisible(vis);
      btnDebug.classList.toggle("active", vis);
    }});
  </script>
</body>
</html>
"""

    out_html = os.path.join(OUT_DIR, "mygal_phaser_ground_floor_v2.html")
    with open(out_html, "w", encoding="utf-8") as f:
        f.write(html)
    print(f"EXPORTED UPGRADED MODULAR GROUND FLOOR V2 OK -> {out_html} ({len(html)/1024:.1f} KB, {len(props_meta)} Y-sorted props, {len(colliders)} colliders)")


if __name__ == "__main__":
    main()
