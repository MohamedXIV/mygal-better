#!/usr/bin/env python3
"""
Export MYGAL — Decor / Build Mode Prototype (Hybrid Cycles Raytraced GI + Live Moving Lights & Colliders).
Uses the newly baked architecture-only Cycles GI lightmaps (`raytraced_lightmaps_empty/`) so moving
furniture leaves ZERO ghost shadows, combined with:
  - per-prop grounded contact shadows that move with each piece
  - real-time wall-clipped dynamic light pools for movable Floor Lamps & TV Stand
  - live Y-sorting, 12px snap grid, valid/blocked footprint preview, and instant collision rebuild
  - spawnable extra decor (+ Potted Plant, + Floor Lamp), delete extra, reset layout, and localStorage save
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

OUT_DIR = os.path.join(os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")), "previews")
W, H = liv.W, liv.H  # 480 x 270


def img_to_b64(im):
    buf = io.BytesIO()
    im.save(buf, format="PNG", optimize=True)
    return "data:image/png;base64," + base64.b64encode(buf.getvalue()).decode("ascii")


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


def pt2(xyz):
    p = liv.project_pt(xyz)
    return (float(p[0]), float(p[1]))


def build_indoor_sunbeam_overlay():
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

    # 1. SHELL (Floor + Outer Walls + Flat Rugs/Mats + Recessed Windows + Wall Art)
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

    full_shell = full_shell.convert("RGB")
    full_shell_n_im = Image.fromarray(full_shell_n, "RGB")

    def build_recessed_win_overlay(period_name):
        sc_w = liv.Scene3D()
        gf.add_recessed_window(sc_w, "living_window", 'north', gf.Y0, -1.75, 0.15, 1.04, 2.38, period=period_name)
        gf.add_recessed_window(sc_w, "sw_window",     'west',  gf.X0,  2.85, 3.95, 1.05, 2.25, period=period_name)
        gf.add_recessed_window(sc_w, "east_window",   'east',  gf.X1,  2.55, 3.65, 1.10, 2.25, period=period_name)
        wc, _, _ = sc_w.rasterize_objects(["living_window", "sw_window", "east_window"], add_selout=False)
        return Image.fromarray(wc, "RGBA")

    dusk_win_im = build_recessed_win_overlay("dusk")
    night_win_im = build_recessed_win_overlay("night")
    sunbeam_im = build_indoor_sunbeam_overlay()

    # 2. PROPS (with Movable Decor metadata + Arabic labels)
    movable_labels = {
        "bookshelf":    "المكتبة",
        "floor_lamp":   "الأباجورة",
        "potted_plant": "الزرعة",
        "sofa":         "الكنبة",
        "coffee_table": "ترابيزة القهوة",
        "tv_stand":     "التلفاز",
        "dining_table": "سفرة الأكل",
    }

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

    # Exact collider rectangles mapped by id
    collider_by_id = {
        "staircase":      project_rect_2d(-3.66, -2.56, 0.20, 2.95),
        "bookshelf":      project_rect_2d( 0.36,  1.26, 0.08, 0.56),
        "floor_lamp":     project_rect_2d(-2.42, -2.02, 0.48, 0.78),
        "potted_plant":   project_rect_2d( 0.76,  1.16, 0.76, 1.14),
        "sofa":           project_rect_2d(-1.90,  0.46, 0.84, 1.72),
        "coffee_table":   project_rect_2d(-1.26, -0.14, 2.02, 2.64),
        "tv_stand":       project_rect_2d(-1.35, -0.05, 3.12, 3.66),
        "bath1_wall_n":   project_rect_2d( 1.28,  1.48, 0.00, 0.88),
        "bath1_wall_s":   project_rect_2d( 1.28,  3.70, 1.94, 2.16),
        "bath1_vanity":   project_rect_2d( 1.50,  2.26, 0.06, 0.58),
        "bath1_toilet":   project_rect_2d( 2.34,  2.72, 0.04, 0.60),
        "bath1_tub":      project_rect_2d( 2.82,  3.66, 0.08, 1.42),
        "kitchen_stove":  project_rect_2d( 1.64,  3.60, 2.12, 2.70),
        "kitchen_fridge": project_rect_2d( 2.90,  3.68, 3.08, 3.94),
        "dining_table":   project_rect_2d( 1.56,  2.48, 3.28, 4.56),
    }

    props_meta = []
    props_b64 = {}
    for pid, sel, y3d, fixed_depth in prop_specs:
        res = export_cropped_prop(sc, pid, sel)
        if not res:
            continue
        x0, y0, pw, ph, crop_c, crop_n_rgb = res
        sort_y = fixed_depth if fixed_depth is not None else round(liv.project_pt((0.0, y3d, 0.0))[1], 1)
        is_mov = pid in movable_labels
        col = collider_by_id.get(pid)
        col_off = None
        if col is not None:
            col_off = {
                "dx": round(col["x"] - x0, 1),
                "dy": round(col["y"] - y0, 1),
                "w": col["w"],
                "h": col["h"],
            }
        props_meta.append({
            "id": pid,
            "kind": pid,
            "label": movable_labels.get(pid, pid),
            "x": x0, "y": y0, "w": pw, "h": ph,
            "sortY": sort_y,
            "sortOffY": round(sort_y - y0, 1),
            "movable": is_mov,
            "colOff": col_off,
        })
        props_b64[pid] = {
            "c": img_to_b64(crop_c),
            "n": img_to_b64(crop_n_rgb),
        }

    # Static colliders only (movable colliders are generated dynamically from live prop positions!)
    static_collider_ids = [
        "staircase", "bath1_wall_n", "bath1_wall_s",
        "bath1_vanity", "bath1_toilet", "bath1_tub",
        "kitchen_stove", "kitchen_fridge",
    ]
    static_colliders = [{"id": cid, **collider_by_id[cid]} for cid in static_collider_ids]

    floor_poly = [
        [round(p[0], 1), round(p[1], 1)] for p in [
            liv.project_pt((gf.X0 + 0.16, gf.Y0 + 0.22, 0.0)),
            liv.project_pt((gf.X1 - 0.16, gf.Y0 + 0.22, 0.0)),
            liv.project_pt((gf.X1 - 0.16, gf.Y1 - 0.10, 0.0)),
            liv.project_pt((gf.X0 + 0.16, gf.Y1 - 0.10, 0.0)),
        ]
    ]

    # Exact L-shaped wall-clipping polygon for Living Room + Kitchen dynamic lights (keeps light out of Bath 1!)
    light_clip_poly = [
        [round(p[0], 1), round(p[1], 1)] for p in [
            liv.project_pt((gf.X0, 0.0, 2.7)),        # NW ceiling
            liv.project_pt((1.30, 0.0, 2.7)),         # Bath 1 W wall top
            liv.project_pt((1.30, 2.02, 2.7)),        # Bath 1 SW corner top
            liv.project_pt((gf.X1, 2.02, 2.7)),       # Bath 1 SE corner top
            liv.project_pt((gf.X1, gf.Y1, 0.0)),      # SE floor
            liv.project_pt((gf.X0, gf.Y1, 0.0)),      # SW floor
        ]
    ]

    # Bath 1 zone rect (for preventing placing living room furniture inside Bath 1 + cutaway trigger)
    bath_zone = project_rect_2d(1.36, 3.66, 0.08, 2.04)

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

    # Relative light/anchor offsets for movable lamp & TV so lights follow them seamlessly!
    lamp_meta = next(p for p in props_meta if p["id"] == "floor_lamp")
    tv_meta = next(p for p in props_meta if p["id"] == "tv_stand")
    lamp_lt = next(l for l in lights_meta if l["id"] == "floor_lamp")
    tv_lt = next(l for l in lights_meta if l["id"] == "tv")
    tv_screen_pt = liv.project_pt((-0.69, 3.30, 1.00))
    tv_led_pt = liv.project_pt((-0.20, 3.44, 0.72))

    kettle_pt = liv.project_pt((1.96, 2.40, 1.22))
    win_pt = liv.project_pt((-0.80, 0.35, 1.55))

    anchors = {
        "kettle_steam": {"x": round(float(kettle_pt[0]), 1), "y": round(float(kettle_pt[1]), 1)},
        "window_center": {"x": round(float(win_pt[0]), 1), "y": round(float(win_pt[1]), 1)},
        "lamp_light_off": {"dx": round(lamp_lt["x"] - lamp_meta["x"], 1), "dy": round(lamp_lt["y"] - lamp_meta["y"], 1)},
        "tv_light_off":   {"dx": round(tv_lt["x"] - tv_meta["x"], 1),     "dy": round(tv_lt["y"] - tv_meta["y"], 1)},
        "tv_screen_off":  {"dx": round(float(tv_screen_pt[0]) - tv_meta["x"], 1), "dy": round(float(tv_screen_pt[1]) - tv_meta["y"], 1)},
        "tv_led_off":     {"dx": round(float(tv_led_pt[0]) - tv_meta["x"], 1),    "dy": round(float(tv_led_pt[1]) - tv_meta["y"], 1)},
    }

    spawn = liv.project_pt((0.65, 2.65, 0.0))
    layout = {
        "width": W, "height": H,
        "spawn": [round(spawn[0], 1), round(spawn[1], 1)],
        "floorPoly": floor_poly,
        "lightClipPoly": light_clip_poly,
        "bathZone": bath_zone,
        "props": props_meta,
        "staticColliders": static_colliders,
        "zones": zones,
        "lights": lights_meta,
        "anchors": anchors,
    }

    # 3. MILO SPRITE SHEET + NORMAL MAP
    milo_im = Image.open(gf.MILO_SHEET).convert("RGBA")
    milo_n_im = make_milo_normal_sheet(milo_im)

    # 4. ARCHITECTURE-ONLY HYBRID CYCLES GI LIGHTMAPS + BATH CUTAWAY PATCHES
    EMPTY_LM_DIR = os.path.join(os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")), "assets", "lightmaps", "decor_empty")
    CUT_LM_DIR = os.path.join(os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")), "assets", "lightmaps", "ground_floor")

    lightmaps_b64 = {}
    for _m in ("morning", "dusk", "rainy", "night", "kitchen", "bath"):
        _p = os.path.join(EMPTY_LM_DIR, f"empty_{_m}.png")
        lightmaps_b64[_m] = img_to_b64(Image.open(_p).convert("RGB"))

    cut_ids = {"bath1_wall_s", "kitchen_upper", "kitchen_stove"}
    cut_props = [p for p in props_meta if p["id"] in cut_ids]
    cx0 = max(0, min(p["x"] for p in cut_props) - 8)
    cy0 = max(0, min(p["y"] for p in cut_props) - 8)
    cx1 = min(W, max(p["x"] + p["w"] for p in cut_props) + 8)
    cy1 = min(H, max(p["y"] + p["h"] for p in cut_props) + 8)
    cut_box = {"x": cx0, "y": cy0, "w": cx1 - cx0, "h": cy1 - cy0}
    cut_maps_b64 = {}
    for _m in ("morning", "dusk", "rainy", "night", "kitchen", "bath"):
        _cm_p = os.path.join(CUT_LM_DIR, f"lightmap_cut_{_m}.png")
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
  <title>MYGAL — Decor &amp; Build Mode (Hybrid Cycles Raytraced GI)</title>
  <script src="https://cdn.jsdelivr.net/npm/phaser@3.88.2/dist/phaser.min.js"></script>
  <style>
    :root {{
      --bg: #141116;
      --panel: rgba(24, 19, 22, 0.94);
      --border: rgba(244, 211, 168, 0.28);
      --text: #fbf1e6;
      --muted: #cab8a6;
      --accent: #e89b4b;
      --accent2: #7fb69e;
      --danger: #e06c75;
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
      box-shadow: 0 6px 18px rgba(0,0,0,0.42);
    }}
    .title-row {{ display: flex; align-items: center; gap: 8px; font-weight: 700; font-size: 13px; flex-wrap: wrap; }}
    .pill {{
      font-size: 10.5px; font-weight: 700; padding: 2px 8px; border-radius: 999px;
      background: rgba(127, 182, 158, 0.22); color: #9de0c3; border: 1px solid rgba(127, 182, 158, 0.45);
    }}
    .pill.build-on {{
      background: rgba(232, 155, 75, 0.28); color: #ffd6a0; border-color: rgba(232, 155, 75, 0.7);
    }}
    .zone-line {{ font-size: 11.5px; color: #f6c98e; margin-top: 3px; font-weight: 600; }}

    .controls {{
      position: fixed; bottom: 12px; right: 12px;
      width: 332px; max-width: calc(100vw - 24px);
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 15px;
      padding: 10px 12px;
      box-shadow: 0 10px 26px rgba(0,0,0,0.48);
      z-index: 20;
    }}
    .sec {{ margin-bottom: 8px; }}
    .sec:last-child {{ margin-bottom: 0; }}
    .lbl {{ font-size: 10.5px; color: var(--muted); margin-bottom: 4px; display: flex; justify-content: space-between; }}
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
      transition: background 0.12s, transform 0.08s;
    }}
    button.ctrl:hover {{ background: rgba(255,255,255,0.16); }}
    button.ctrl:active {{ transform: scale(0.97); }}
    button.ctrl.active {{ background: var(--accent); color: #22140a; border-color: #ffd6a0; }}
    button.ctrl.active-green {{ background: var(--accent2); color: #0f2119; border-color: #bce5d3; }}
    button.ctrl.danger {{ background: rgba(224,108,117,0.22); border-color: rgba(224,108,117,0.55); color: #ffb3ba; }}
    button.ctrl:disabled {{ opacity: 0.4; cursor: not-allowed; }}

    #buildTools {{
      display: none;
      margin-top: 7px;
      padding-top: 7px;
      border-top: 1px solid rgba(244, 211, 168, 0.18);
    }}
    #buildTools.open {{ display: block; }}

    .hint {{
      position: fixed; bottom: 12px; left: 12px;
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 11px;
      padding: 7px 11px;
      font-size: 11px; color: var(--muted);
      pointer-events: none; z-index: 20;
      max-width: 420px;
    }}
    .hint b {{ color: #f6c98e; }}

    #toast {{
      position: fixed; top: 68px; left: 50%; transform: translateX(-50%) translateY(-8px);
      background: rgba(24, 19, 22, 0.96);
      border: 1px solid rgba(232, 155, 75, 0.65);
      color: #ffd6a0;
      padding: 7px 14px;
      border-radius: 999px;
      font-size: 12px; font-weight: 700;
      opacity: 0; pointer-events: none;
      transition: opacity 0.2s, transform 0.2s;
      z-index: 30;
    }}
    #toast.show {{ opacity: 1; transform: translateX(-50%) translateY(0); }}

    @media (max-width: 680px) {{ .hint {{ display: none; }} }}
  </style>
</head>
<body>
  <div id="game-wrap"></div>
  <div id="toast">تم الحفظ!</div>

  <div class="hud-top">
    <div class="badge">
      <div class="title-row">
        <span>MYGAL — Decor &amp; Build Mode</span>
        <span class="pill" id="modePill">Hybrid Cycles GI · Play Mode</span>
      </div>
      <div class="zone-line" id="zoneLabel">📍 Living Room · الصالة</div>
    </div>
    <div class="badge" id="fpsBadge" style="direction:ltr; font-size:11.5px; color:#9de0c3; font-weight:700;">
      60 FPS · 480×270
    </div>
  </div>

  <div class="hint" id="hintBar">
    <b>WASD / الأسهم</b> أو <b>اضغط على الأرضية</b> لتحريك Milo &nbsp;|&nbsp; اضغط <b>🛠️ وضع الفرش (B)</b> لتحريك الأثاث والإضاءة الحية
  </div>

  <div class="controls" id="uiPanel">
    <div class="sec">
      <div class="row">
        <button class="ctrl" id="btnBuildMode">🛠️ وضع الفرش (B)</button>
        <button class="ctrl" id="btnCutaway">👁️ كشف الحمام</button>
        <button class="ctrl" id="btnDebug">📦 التصادم</button>
      </div>
      <div id="buildTools">
        <div class="lbl">
          <span>أدوات الفرش والتصميم (اسحب الأثاث على الأرضية)</span>
          <span id="selLabel" style="color:#ffd6a0;">اختر قطعة</span>
        </div>
        <div class="row" style="margin-bottom:5px;">
          <button class="ctrl" id="btnSpawnPlant">+ 🪴 زرعة</button>
          <button class="ctrl" id="btnSpawnLamp">+ 💡 أباجورة</button>
          <button class="ctrl active-green" id="btnSnap">🧲 شبكة: ON</button>
        </div>
        <div class="row">
          <button class="ctrl danger" id="btnDeleteExtra" disabled>🗑️ حذف الإضافي</button>
          <button class="ctrl" id="btnResetLayout">↩️ افتراضي</button>
          <button class="ctrl active-green" id="btnSaveLayout">💾 حفظ</button>
        </div>
      </div>
    </div>

    <div class="sec">
      <div class="lbl">الإضاءة والطقس (Hybrid Architecture Cycles GI)</div>
      <div class="row" id="moodRow">
        <button class="ctrl active" data-mood="morning">☀️ صباح</button>
        <button class="ctrl" data-mood="rainy">🌧️ ممطر</button>
        <button class="ctrl" data-mood="dusk">🌇 غروب</button>
        <button class="ctrl" data-mood="night">🌙 ليل دافئ</button>
      </div>
    </div>

    <div class="sec">
      <div class="lbl">إضاءة الغرفة الحية (تتحرك مع الأباجورة والتلفاز!)</div>
      <div class="row">
        <button class="ctrl" id="btnTv">📺 تلفاز: OFF</button>
        <button class="ctrl" id="btnLamp">💡 أباجورة: OFF</button>
        <button class="ctrl" id="btnKitchen">🔆 مطبخ: OFF</button>
        <button class="ctrl" id="btnBath">🛁 حمام: OFF</button>
        <button class="ctrl active-green" id="btnFps">⚡ 60</button>
      </div>
    </div>
  </div>

  <script>
    const PACK = {json.dumps(bundle)};
    const L = PACK.layout;
    const STORAGE_KEY = "mygal_decor_layout_v1";

    const uiPanel = document.getElementById("uiPanel");
    ["pointerdown", "mousedown", "touchstart"].forEach(ev => {{
      uiPanel.addEventListener(ev, e => e.stopPropagation());
    }});

    let toastTimer = null;
    function showToast(msg) {{
      const el = document.getElementById("toast");
      el.textContent = msg;
      el.classList.add("show");
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => el.classList.remove("show"), 1900);
    }}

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

    function rectsOverlap(a, b, pad = 0) {{
      return (a.x + pad < b.x + b.w && a.x + a.w - pad > b.x &&
              a.y + pad < b.y + b.h && a.y + a.h - pad > b.y);
    }}

    class DecorFloorScene extends Phaser.Scene {{
      constructor() {{ super("DecorFloor"); }}

      preload() {{
        this.load.image("shell", [PACK.shell_c, PACK.shell_n]);
        this.load.image("sunbeam", PACK.sunbeam);
        this.load.image("dusk_win", PACK.dusk_win);
        this.load.image("night_win", PACK.night_win);
        ["morning", "dusk", "rainy", "night", "kitchen", "bath"].forEach(m => {{
          this.load.image("lm_" + m, PACK.lightmaps[m]);
          this.load.image("lm_cut_" + m, PACK.cutLight.maps[m]);
        }});
        this.load.spritesheet("milo", [PACK.milo_c, PACK.milo_n], {{ frameWidth: 32, frameHeight: 64 }});
        L.props.forEach(p => {{
          this.load.image("prop_" + p.id, [PACK.props[p.id].c, PACK.props[p.id].n]);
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
        this.lights.enable().setAmbientColor(0xfaf6ee);

        // 1. Shell
        const shell = this.add.image(0, 0, "shell").setOrigin(0, 0).setDepth(0);
        shell.setPipeline("Light2D");

        // 2. Hybrid Cycles Raytraced GI Canvas (Architecture-only GI + Real-Time Moving Lamp & TV Light Pools!)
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
        this.sunbeam = this.add.image(0, 0, "sunbeam").setOrigin(0, 0).setDepth(825).setBlendMode(Phaser.BlendModes.ADD);

        // 3. Dusk & Night Recessed Windows
        this.duskWin = this.add.image(0, 0, "dusk_win").setOrigin(0, 0).setDepth(3).setAlpha(0);
        this.nightWin = this.add.image(0, 0, "night_win").setOrigin(0, 0).setDepth(3).setAlpha(0);

        // 4. Build Mode Grid & Footprint Overlay Graphics
        this.gridGfx = this.add.graphics().setDepth(4).setVisible(false);
        this.drawBuildGrid();
        this.selectGfx = this.add.graphics().setDepth(840);
        this.hoverLabel = this.add.text(0, 0, "", {{
          fontFamily: "system-ui, Tahoma, sans-serif",
          fontSize: "10px",
          fontStyle: "bold",
          color: "#fff4e0",
          backgroundColor: "rgba(20,15,18,0.88)",
          padding: {{ x: 4, y: 2 }}
        }}).setOrigin(0.5, 1).setDepth(860).setVisible(false);

        // 5. Real-time Light2D Sources
        this.roomLights = {{}};
        this.baseLightInt = {{}};
        L.lights.forEach(lt => {{
          this.roomLights[lt.id] = this.lights.addLight(lt.x, lt.y, lt.r, parseInt(lt.color, 16), 0.5);
          this.baseLightInt[lt.id] = 0.5;
        }});

        // 6. Props + Movable Decor Registry
        this.propById = {{}};
        this.movableItems = [];
        this.extraCounter = 0;
        this.buildMode = false;
        this.snapEnabled = true;
        this.selectedItem = null;
        this.draggingItem = null;
        this.dragOffset = {{ x: 0, y: 0 }};
        this.dragStartPos = {{ x: 0, y: 0 }};
        this.dragValid = true;
        this.activeColliders = [];

        L.props.forEach(p => {{
          this.createPropInstance(p, false);
        }});

        // 7. TV Soft Screen Flicker Glow + Crisp Power LED Dot (tracks movable TV!)
        this.tvGlowSprite = this.add.image(0, 0, "fx_soft_radial")
          .setDisplaySize(135, 92)
          .setTint(0x5ab4ff)
          .setBlendMode(Phaser.BlendModes.ADD)
          .setDepth(823)
          .setAlpha(0.0);
        this.tvLed = this.add.rectangle(0, 0, 2, 2, 0xef4444, 1).setDepth(826);
        this._tvFlickerTimer = 0;

        // 8. Live Ambient Effects (Kettle Steam & Dust Motes)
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

        // 9. Milo Character
        this.anims.create({{ key: "walk_down",  frames: this.anims.generateFrameNumbers("milo", {{ start: 0, end: 3 }}), frameRate: 8, repeat: -1 }});
        this.anims.create({{ key: "walk_left",  frames: this.anims.generateFrameNumbers("milo", {{ start: 4, end: 7 }}), frameRate: 8, repeat: -1 }});
        this.anims.create({{ key: "walk_right", frames: this.anims.generateFrameNumbers("milo", {{ start: 8, end: 11 }}), frameRate: 8, repeat: -1 }});
        this.anims.create({{ key: "walk_up",    frames: this.anims.generateFrameNumbers("milo", {{ start: 12, end: 15 }}), frameRate: 8, repeat: -1 }});

        this.miloShadow = this.add.ellipse(L.spawn[0], L.spawn[1] - 1, 20, 7, 0x1a100c, 0.42);
        this.milo = this.add.sprite(L.spawn[0], L.spawn[1], "milo", 0).setOrigin(0.5, 1.0);
        this.milo.setScale(0.92);
        this.milo.setPipeline("Light2D");
        this.miloDir = "down";

        // 10. Rain overlay
        this.rainGfx = this.add.graphics().setDepth(900);
        this.rainDrops = [];
        for (let i = 0; i < 65; i++) {{
          this.rainDrops.push({{ x: Math.random() * L.width, y: Math.random() * L.height, len: 8 + Math.random() * 8, spd: 190 + Math.random() * 90 }});
        }}

        // 11. Tap Marker & Debug Overlay
        this.tapMarker = this.add.circle(0, 0, 5, 0xf6c98e, 0).setDepth(5).setStrokeStyle(1.5, 0xf6c98e, 0.9);
        this.targetPos = null;
        this.debugGfx = this.add.graphics().setDepth(950).setVisible(false);

        // 12. Load saved layout from localStorage if present
        this.loadSavedLayout();
        this.rebuildColliders();
        this.syncMovableAnchors();

        // 13. Input: Keyboard + Pointer (Play Mode Touch-to-Move / Build Mode Drag-and-Drop)
        this.cursors = this.input.keyboard.createCursorKeys();
        this.wasd = this.input.keyboard.addKeys("W,A,S,D");
        this.input.keyboard.on("keydown-B", () => this.toggleBuildMode());

        this.input.on("pointerdown", (ptr) => {{
          const wx = ptr.worldX, wy = ptr.worldY;
          if (wx < 0 || wx > L.width || wy < 0 || wy > L.height) return;
          if (this.buildMode) {{
            // If clicking empty floor in build mode, clear selection
            if (!this.draggingItem) {{
              this.setSelectedItem(null);
            }}
            return;
          }}
          this.targetPos = {{ x: wx, y: wy }};
          this.tapMarker.setPosition(wx, wy).setAlpha(0.95).setScale(1.2);
          this.tweens.add({{ targets: this.tapMarker, alpha: 0, scale: 0.4, duration: 380 }});
        }});

        this.input.on("pointermove", (ptr) => {{
          if (!this.buildMode || !this.draggingItem) return;
          let nx = ptr.worldX - this.dragOffset.x;
          let ny = ptr.worldY - this.dragOffset.y;
          if (this.snapEnabled) {{
            const step = 12;
            nx = Math.round(nx / step) * step;
            ny = Math.round(ny / step) * step;
          }}
          // Keep sprite inside viewport bounds
          nx = Phaser.Math.Clamp(nx, 16, L.width - this.draggingItem.meta.w - 16);
          ny = Phaser.Math.Clamp(ny, 8, L.height - this.draggingItem.meta.h - 4);
          this.moveItemVisual(this.draggingItem, nx, ny, true);
          this.dragValid = this.isValidPlacement(this.draggingItem, nx, ny);
          this.drawSelectionOverlay();
          this.syncMovableAnchors();
          this.rebuildLightmap(1.0);
        }});

        this.input.on("pointerup", () => {{
          if (!this.draggingItem) return;
          const item = this.draggingItem;
          this.draggingItem = null;
          item.obj.setAlpha(1.0);
          if (!this.dragValid) {{
            // Smooth bounce back to last valid spot
            this.moveItemVisual(item, this.dragStartPos.x, this.dragStartPos.y, false);
            showToast("المكان ده مسدود — جرب مساحة فاضية!");
          }} else {{
            this.moveItemVisual(item, item.obj.x, item.obj.y, false);
          }}
          this.rebuildColliders();
          this.syncMovableAnchors();
          this.drawSelectionOverlay();
          this.rebuildLightmap(1.0);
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

      createPropInstance(p, isExtra) {{
        const isCurtainR = p.id === "curtain_r";
        const texKey = "prop_" + (p.kind || p.id);
        const sp = this.add.image(isCurtainR ? p.x + p.w : p.x, p.y, texKey)
          .setOrigin(isCurtainR ? 1 : 0, 0);
        sp.setDepth(p.sortY);
        sp.setPipeline("Light2D");

        let shadow = null;
        let halo = null;
        let extraLight = null;

        if (p.movable && p.colOff) {{
          const cx = p.x + p.colOff.dx + p.colOff.w * 0.5;
          const cy = p.y + p.colOff.dy + p.colOff.h * 0.72;
          shadow = this.add.ellipse(cx, cy, p.colOff.w * 1.12, Math.max(8, p.colOff.h * 0.62), 0x160e0b, 0.34);
          shadow.setDepth(p.sortY - 1.5);
        }}

        if (p.kind === "floor_lamp") {{
          const lo = L.anchors.lamp_light_off;
          halo = this.add.image(p.x + lo.dx, p.y + lo.dy - 2, "fx_soft_radial")
            .setDisplaySize(46, 46).setTint(0xffd280).setBlendMode(Phaser.BlendModes.ADD).setDepth(822).setVisible(false);
          if (isExtra) {{
            extraLight = this.lights.addLight(p.x + lo.dx, p.y + lo.dy, 170, 0xffaa44, 0);
          }}
        }}

        const entry = {{
          id: p.id,
          kind: p.kind || p.id,
          label: p.label || p.id,
          obj: sp,
          shadow: shadow,
          halo: halo,
          extraLight: extraLight,
          meta: p,
          baseX: isCurtainR ? p.x + p.w : p.x,
          baseY: p.y,
          isExtra: !!isExtra,
        }};
        this.propById[p.id] = entry;

        if (p.movable) {{
          this.movableItems.push(entry);
          sp.setInteractive({{ useHandCursor: true }});
          sp.on("pointerdown", (ptr, lx, ly, ev) => {{
            if (this.buildMode) {{
              if (ev && ev.stopPropagation) ev.stopPropagation();
              this.setSelectedItem(entry);
              this.draggingItem = entry;
              this.dragOffset = {{ x: ptr.worldX - entry.obj.x, y: ptr.worldY - entry.obj.y }};
              this.dragStartPos = {{ x: entry.obj.x, y: entry.obj.y }};
              this.dragValid = true;
              entry.obj.setAlpha(0.88);
              this.drawSelectionOverlay();
              return;
            }}
            // Play Mode direct device clicks!
            if (entry.kind === "tv_stand") {{
              if (ev && ev.stopPropagation) ev.stopPropagation();
              this.toggleDevice("tv");
            }} else if (entry.kind === "floor_lamp") {{
              if (ev && ev.stopPropagation) ev.stopPropagation();
              this.toggleDevice("lamp");
            }}
          }});
        }} else if (p.id === "kitchen_stove") {{
          sp.setInteractive({{ useHandCursor: true }});
          sp.on("pointerdown", (ptr, lx, ly, ev) => {{
            if (this.buildMode || this.cutawayAlpha > 0.45) return;
            if (ev && ev.stopPropagation) ev.stopPropagation();
            this.toggleDevice("kitchen");
          }});
        }}

        return entry;
      }}

      moveItemVisual(item, x, y, lifting) {{
        item.obj.setPosition(x, y);
        const sortY = y + item.meta.sortOffY;
        item.obj.setDepth(lifting ? sortY + 25 : sortY);
        if (item.shadow && item.meta.colOff) {{
          const cx = x + item.meta.colOff.dx + item.meta.colOff.w * 0.5;
          const cy = y + item.meta.colOff.dy + item.meta.colOff.h * 0.72 + (lifting ? 3 : 0);
          item.shadow.setPosition(cx, cy).setDepth(sortY - 1.5).setAlpha(lifting ? 0.20 : 0.34);
        }}
        item.baseX = x;
        item.baseY = y;
      }}

      getColliderForItemAt(item, x, y) {{
        const co = item.meta.colOff;
        return {{
          id: item.id,
          x: Math.round((x + co.dx) * 10) / 10,
          y: Math.round((y + co.dy) * 10) / 10,
          w: co.w,
          h: co.h,
        }};
      }}

      isValidPlacement(item, x, y) {{
        const r = this.getColliderForItemAt(item, x, y);
        // All 4 corners of footprint must be inside floor polygon
        const corners = [
          [r.x + 2, r.y + 2],
          [r.x + r.w - 2, r.y + 2],
          [r.x + r.w - 2, r.y + r.h - 2],
          [r.x + 2, r.y + r.h - 2],
        ];
        for (let i = 0; i < corners.length; i++) {{
          if (!pointInPoly(corners[i][0], corners[i][1], L.floorPoly)) return false;
        }}
        // Keep living/kitchen furniture outside Bath 1
        if (rectsOverlap(r, L.bathZone, 1)) return false;
        // Check static colliders
        for (let i = 0; i < L.staticColliders.length; i++) {{
          if (rectsOverlap(r, L.staticColliders[i], 2)) return false;
        }}
        // Check other movable items
        for (let i = 0; i < this.movableItems.length; i++) {{
          const other = this.movableItems[i];
          if (other === item) continue;
          const or = this.getColliderForItemAt(other, other.obj.x, other.obj.y);
          if (rectsOverlap(r, or, 2)) return false;
        }}
        // Don't drop directly on top of Milo's feet
        const miloBox = {{ x: this.milo.x - 6, y: this.milo.y - 4, w: 12, h: 8 }};
        if (rectsOverlap(r, miloBox, 0)) return false;
        return true;
      }}

      rebuildColliders() {{
        const list = L.staticColliders.map(c => ({{ ...c }}));
        for (let i = 0; i < this.movableItems.length; i++) {{
          const it = this.movableItems[i];
          if (it.meta.colOff) {{
            list.push(this.getColliderForItemAt(it, it.obj.x, it.obj.y));
          }}
        }}
        this.activeColliders = list;
        this.drawDebugOverlay();
      }}

      canStandAt(px, py) {{
        if (!pointInPoly(px, py, L.floorPoly)) return false;
        const r = 6;
        for (let i = 0; i < this.activeColliders.length; i++) {{
          const c = this.activeColliders[i];
          if (px + r > c.x && px - r < c.x + c.w && py + 3 > c.y && py - 3 < c.y + c.h) {{
            return false;
          }}
        }}
        return true;
      }}

      syncMovableAnchors() {{
        const lamp = this.propById.floor_lamp;
        const lo = L.anchors.lamp_light_off;
        if (lamp) {{
          this.roomLights.floor_lamp.x = lamp.obj.x + lo.dx;
          this.roomLights.floor_lamp.y = lamp.obj.y + lo.dy;
          if (lamp.halo) lamp.halo.setPosition(lamp.obj.x + lo.dx, lamp.obj.y + lo.dy - 2);
        }}
        // Sync any extra spawned lamps
        for (let i = 0; i < this.movableItems.length; i++) {{
          const it = this.movableItems[i];
          if (it.isExtra && it.kind === "floor_lamp") {{
            if (it.halo) it.halo.setPosition(it.obj.x + lo.dx, it.obj.y + lo.dy - 2);
            if (it.extraLight) {{
              it.extraLight.x = it.obj.x + lo.dx;
              it.extraLight.y = it.obj.y + lo.dy;
            }}
          }}
        }}
        const tv = this.propById.tv_stand;
        if (tv) {{
          const tlo = L.anchors.tv_light_off;
          const tso = L.anchors.tv_screen_off;
          const tled = L.anchors.tv_led_off;
          this.roomLights.tv.x = tv.obj.x + tlo.dx;
          this.roomLights.tv.y = tv.obj.y + tlo.dy;
          this.tvGlowSprite.setPosition(tv.obj.x + tso.dx, tv.obj.y + tso.dy - 10);
          this.tvLed.setPosition(tv.obj.x + tled.dx, tv.obj.y + tled.dy);
        }}
      }}

      drawBuildGrid() {{
        const g = this.gridGfx;
        g.clear();
        g.lineStyle(1, 0xf6c98e, 0.14);
        const step = 12;
        for (let x = 24; x < L.width - 20; x += step) {{
          for (let y = 72; y < L.height - 8; y += step) {{
            if (pointInPoly(x, y, L.floorPoly) && !(x >= L.bathZone.x && x <= L.bathZone.x + L.bathZone.w && y >= L.bathZone.y && y <= L.bathZone.y + L.bathZone.h)) {{
              g.lineBetween(x - 2, y, x + 2, y);
              g.lineBetween(x, y - 2, x, y + 2);
            }}
          }}
        }}
      }}

      drawSelectionOverlay() {{
        const g = this.selectGfx;
        g.clear();
        if (!this.buildMode || !this.selectedItem) {{
          this.hoverLabel.setVisible(false);
          return;
        }}
        const it = this.selectedItem;
        const r = this.getColliderForItemAt(it, it.obj.x, it.obj.y);
        const ok = (this.draggingItem === it) ? this.dragValid : true;
        const fillCol = ok ? 0x7fb69e : 0xe06c75;
        const strokeCol = ok ? 0xbce5d3 : 0xff9aa2;
        g.fillStyle(fillCol, 0.28);
        g.lineStyle(1.5, strokeCol, 0.95);
        g.fillRect(r.x, r.y, r.w, r.h);
        g.strokeRect(r.x, r.y, r.w, r.h);
        // Subtle sprite bounding box
        g.lineStyle(1, ok ? 0xf6c98e : 0xff8a80, 0.75);
        g.strokeRect(it.obj.x - 1, it.obj.y - 1, it.meta.w + 2, it.meta.h + 2);

        this.hoverLabel
          .setText(it.label + (ok ? "" : " (مسدود)"))
          .setPosition(it.obj.x + it.meta.w * 0.5, Math.max(16, it.obj.y - 2))
          .setVisible(true);
      }}

      setSelectedItem(item) {{
        this.selectedItem = item;
        const selEl = document.getElementById("selLabel");
        const delBtn = document.getElementById("btnDeleteExtra");
        if (item) {{
          selEl.textContent = item.label + (item.isExtra ? " (إضافي)" : "");
          delBtn.disabled = !item.isExtra;
        }} else {{
          selEl.textContent = "اختر قطعة";
          delBtn.disabled = true;
        }}
        this.drawSelectionOverlay();
      }}

      toggleBuildMode() {{
        this.buildMode = !this.buildMode;
        this.targetPos = null;
        this.draggingItem = null;
        this.gridGfx.setVisible(this.buildMode);
        if (!this.buildMode) this.setSelectedItem(null);
        else this.drawSelectionOverlay();

        const btn = document.getElementById("btnBuildMode");
        const tools = document.getElementById("buildTools");
        const pill = document.getElementById("modePill");
        const hint = document.getElementById("hintBar");
        btn.classList.toggle("active", this.buildMode);
        btn.textContent = this.buildMode ? "✅ إنهاء الفرش (B)" : "🛠️ وضع الفرش (B)";
        tools.classList.toggle("open", this.buildMode);
        pill.classList.toggle("build-on", this.buildMode);
        pill.textContent = this.buildMode ? "Build Mode · اسحب وحرّك الأثاث" : "Hybrid Cycles GI · Play Mode";
        hint.innerHTML = this.buildMode
          ? "<b>اسحب أي قطعة أثاث</b> لتغيير مكانها (الأخضر صالح، الأحمر مسدود) &nbsp;|&nbsp; جرّب تحريك <b>الأباجورة والتلفاز بالليل</b>!"
          : "<b>WASD / الأسهم</b> أو <b>اضغط على الأرضية</b> لتحريك Milo &nbsp;|&nbsp; اضغط <b>🛠️ وضع الفرش (B)</b> لتحريك الأثاث والإضاءة الحية";
      }}

      spawnExtra(kind) {{
        const template = L.props.find(p => p.id === kind);
        if (!template) return;
        this.extraCounter += 1;
        const newId = kind + "_extra_" + this.extraCounter;
        const cloneMeta = JSON.parse(JSON.stringify(template));
        cloneMeta.id = newId;
        cloneMeta.kind = kind;
        cloneMeta.label = template.label + " #" + this.extraCounter;

        // Find first valid open spot near living room center
        const candidates = [
          [185, 130], [235, 130], [150, 155], [260, 165],
          [115, 175], [220, 180], [285, 145], [320, 185], [160, 105]
        ];
        let placed = null;
        const tempItem = {{ id: newId, meta: cloneMeta }};
        for (let i = 0; i < candidates.length; i++) {{
          const [cx, cy] = candidates[i];
          if (this.isValidPlacement(tempItem, cx, cy)) {{
            placed = [cx, cy];
            break;
          }}
        }}
        if (!placed) {{
          showToast("مفيش مساحة فاضية كفاية — وسّع مكان الأول!");
          return;
        }}
        cloneMeta.x = placed[0];
        cloneMeta.y = placed[1];
        cloneMeta.sortY = placed[1] + cloneMeta.sortOffY;
        const item = this.createPropInstance(cloneMeta, true);
        this.moveItemVisual(item, placed[0], placed[1], false);
        this.rebuildColliders();
        this.syncMovableAnchors();
        this.setSelectedItem(item);
        this.applyMood(this.mood);
        showToast("تم إضافة " + item.label);
      }}

      deleteSelectedExtra() {{
        const it = this.selectedItem;
        if (!it || !it.isExtra) return;
        it.obj.destroy();
        if (it.shadow) it.shadow.destroy();
        if (it.halo) it.halo.destroy();
        if (it.extraLight) this.lights.removeLight(it.extraLight);
        delete this.propById[it.id];
        this.movableItems = this.movableItems.filter(x => x !== it);
        this.setSelectedItem(null);
        this.rebuildColliders();
        this.rebuildLightmap(1.0);
        showToast("تم حذف القطعة الإضافية");
      }}

      resetLayout() {{
        // Remove all extras
        const extras = this.movableItems.filter(x => x.isExtra);
        extras.forEach(it => {{
          it.obj.destroy();
          if (it.shadow) it.shadow.destroy();
          if (it.halo) it.halo.destroy();
          if (it.extraLight) this.lights.removeLight(it.extraLight);
          delete this.propById[it.id];
        }});
        this.movableItems = this.movableItems.filter(x => !x.isExtra);

        // Restore original movable positions
        L.props.forEach(p => {{
          if (p.movable && this.propById[p.id]) {{
            this.moveItemVisual(this.propById[p.id], p.x, p.y, false);
          }}
        }});
        localStorage.removeItem(STORAGE_KEY);
        this.setSelectedItem(null);
        this.rebuildColliders();
        this.syncMovableAnchors();
        this.rebuildLightmap(1.0);
        showToast("رجعنا ترتيب الغرفة الافتراضي");
      }}

      saveLayout() {{
        const data = {{
          items: this.movableItems.map(it => ({{
            id: it.id,
            kind: it.kind,
            label: it.label,
            x: Math.round(it.obj.x),
            y: Math.round(it.obj.y),
            isExtra: it.isExtra
          }}))
        }};
        try {{
          localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
          showToast("💾 تم حفظ ترتيب الغرفة!");
        }} catch (e) {{
          showToast("تعذّر الحفظ في المتصفح");
        }}
      }}

      loadSavedLayout() {{
        try {{
          const raw = localStorage.getItem(STORAGE_KEY);
          if (!raw) return;
          const data = JSON.parse(raw);
          if (!data || !Array.isArray(data.items)) return;
          data.items.forEach(saved => {{
            if (saved.isExtra) {{
              const template = L.props.find(p => p.id === saved.kind);
              if (!template) return;
              this.extraCounter += 1;
              const cloneMeta = JSON.parse(JSON.stringify(template));
              cloneMeta.id = saved.id;
              cloneMeta.kind = saved.kind;
              cloneMeta.label = saved.label || template.label;
              cloneMeta.x = saved.x;
              cloneMeta.y = saved.y;
              cloneMeta.sortY = saved.y + cloneMeta.sortOffY;
              const item = this.createPropInstance(cloneMeta, true);
              this.moveItemVisual(item, saved.x, saved.y, false);
            }} else if (this.propById[saved.id]) {{
              this.moveItemVisual(this.propById[saved.id], saved.x, saved.y, false);
            }}
          }});
        }} catch (e) {{
          // ignore corrupted storage
        }}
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
        if (!g) return;
        g.clear();
        g.lineStyle(1.2, 0x7fb69e, 0.85);
        g.beginPath();
        L.floorPoly.forEach((p, i) => i === 0 ? g.moveTo(p[0], p[1]) : g.lineTo(p[0], p[1]));
        g.closePath(); g.strokePath();
        g.fillStyle(0xe55b5b, 0.28);
        g.lineStyle(1, 0xff8a80, 0.9);
        this.activeColliders.forEach(c => {{
          g.fillRect(c.x, c.y, c.w, c.h);
          g.strokeRect(c.x, c.y, c.w, c.h);
        }});
      }}

      paintDynamicLightPool(ctx, cx, cy, rInner, rOuter, c0, c1, c2) {{
        const grad = ctx.createRadialGradient(cx, cy, rInner, cx, cy, rOuter);
        grad.addColorStop(0.0, c0);
        grad.addColorStop(0.45, c1);
        grad.addColorStop(1.0, c2);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, rOuter, 0, Math.PI * 2);
        ctx.fill();
      }}

      rebuildLightmap(tvAlpha = 1.0) {{
        const ctx = this.dynLmCtx;
        if (!ctx) return;
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = 1.0;
        const baseImg = this.textures.get("lm_" + this.mood).getSourceImage();
        ctx.drawImage(baseImg, 0, 0);

        // 1. Static architecture baked lights (Kitchen & Bath)
        ctx.globalCompositeOperation = "lighter";
        if (this.kitchenOn) {{
          ctx.globalAlpha = 1.0;
          ctx.drawImage(this.textures.get("lm_kitchen").getSourceImage(), 0, 0);
        }}
        if (this.bathOn) {{
          ctx.globalAlpha = 1.0;
          ctx.drawImage(this.textures.get("lm_bath").getSourceImage(), 0, 0);
        }}

        // 2. Real-Time Wall-Clipped Dynamic Moving Light Pools (Floor Lamps & TV!)
        if (this.lampOn || this.tvOn) {{
          ctx.save();
          ctx.beginPath();
          L.lightClipPoly.forEach((pt, idx) => {{
            if (idx === 0) ctx.moveTo(pt[0], pt[1]);
            else ctx.lineTo(pt[0], pt[1]);
          }});
          ctx.closePath();
          ctx.clip();

          const nightBoost = this.mood === "night" ? 1.0 : (this.mood === "dusk" ? 0.80 : (this.mood === "rainy" ? 0.68 : 0.42));

          if (this.lampOn) {{
            const lo = L.anchors.lamp_light_off;
            for (let i = 0; i < this.movableItems.length; i++) {{
              const it = this.movableItems[i];
              if (it.kind !== "floor_lamp") continue;
              const lx = it.obj.x + lo.dx;
              const ly = it.obj.y + lo.dy + 12;
              this.paintDynamicLightPool(
                ctx, lx, ly, 4, 128,
                `rgba(255, 206, 130, ${{(0.88 * nightBoost).toFixed(3)}})`,
                `rgba(248, 162, 74, ${{(0.44 * nightBoost).toFixed(3)}})`,
                "rgba(240, 120, 40, 0)"
              );
              // Grounded floor bounce pool right under the lamp base
              this.paintDynamicLightPool(
                ctx, lx, ly + 22, 2, 62,
                `rgba(255, 224, 160, ${{(0.52 * nightBoost).toFixed(3)}})`,
                `rgba(255, 182, 92, ${{(0.20 * nightBoost).toFixed(3)}})`,
                "rgba(255, 160, 70, 0)"
              );
            }}
          }}

          if (this.tvOn && this.propById.tv_stand) {{
            const tv = this.propById.tv_stand;
            const tlo = L.anchors.tv_light_off;
            const tx = tv.obj.x + tlo.dx;
            const ty = tv.obj.y + tlo.dy - 6;
            const tvMult = nightBoost * Math.max(0.72, Math.min(1.0, tvAlpha));
            this.paintDynamicLightPool(
              ctx, tx, ty, 3, 108,
              `rgba(102, 188, 255, ${{(0.72 * tvMult).toFixed(3)}})`,
              `rgba(62, 134, 225, ${{(0.34 * tvMult).toFixed(3)}})`,
              "rgba(36, 86, 175, 0)"
            );
          }}

          ctx.restore();
        }}

        // 3. Bath 1 Cutaway Patch Crossfade
        if (this.cutawayAlpha > 0.005 && this.cutCtx) {{
          const cctx = this.cutCtx;
          cctx.globalCompositeOperation = "source-over";
          cctx.globalAlpha = 1.0;
          cctx.drawImage(this.textures.get("lm_cut_" + this.mood).getSourceImage(), 0, 0);
          cctx.globalCompositeOperation = "lighter";
          if (this.kitchenOn) {{ cctx.globalAlpha = 1.0; cctx.drawImage(this.textures.get("lm_cut_kitchen").getSourceImage(), 0, 0); }}
          if (this.bathOn)    {{ cctx.globalAlpha = 1.0; cctx.drawImage(this.textures.get("lm_cut_bath").getSourceImage(), 0, 0); }}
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
          bi.floor_lamp = 0.42; bi.kitchen = 0.36; bi.bath = 0.36; bi.tv = 0.34;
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

        const haloAlpha = mood === "night" ? 0.30 : (mood === "morning" ? 0.08 : 0.18);
        for (let i = 0; i < this.movableItems.length; i++) {{
          const it = this.movableItems[i];
          if (it.kind === "floor_lamp") {{
            if (it.halo) it.halo.setVisible(this.lampOn).setAlpha(haloAlpha);
            if (it.extraLight) it.extraLight.setIntensity(this.lampOn ? bi.floor_lamp : 0);
          }}
        }}
        this.tvLed.setFillStyle(this.tvOn ? 0x4ade80 : 0xef4444, 1);
        this.tvGlowSprite.setVisible(this.tvOn);
        this.rebuildLightmap(1.0);
      }}

      update(time, delta) {{
        const dt = Math.min(delta / 1000, 0.05);
        let vx = 0, vy = 0;

        if (!this.buildMode) {{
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
            if (dist < 4) this.targetPos = null;
            else {{ vx = dx / dist; vy = dy / dist; }}
          }}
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
          const idleFrame = {{ down: 0, left: 4, right: 8, up: 12 }}[this.miloDir];
          this.milo.setFrame(idleFrame);
        }}

        this.milo.setDepth(this.milo.y);
        this.miloShadow.setPosition(this.milo.x, this.milo.y - 1).setDepth(this.milo.y - 0.5);

        // Curtains breeze
        const cl = this.propById.curtain_l;
        if (cl) cl.obj.setScale(1 + 0.042 * Math.sin(time / 920), 1);
        const cr = this.propById.curtain_r;
        if (cr) cr.obj.setScale(1 + 0.042 * Math.sin(time / 920 + 0.95), 1);

        // TV organic flicker
        if (this.tvOn) {{
          const flk = 0.86 + 0.10 * Math.sin(time / 130) + 0.06 * Math.sin(time / 47);
          this.roomLights.tv.setIntensity(this.baseLightInt.tv * flk);
          const baseGlow = this.mood === "night" ? 0.14 : (this.mood === "morning" ? 0.04 : 0.08);
          this.tvGlowSprite.setAlpha(baseGlow * flk);
          this._tvFlickerTimer += dt;
          if (this._tvFlickerTimer > 0.09) {{
            this._tvFlickerTimer = 0;
            this.rebuildLightmap(flk);
          }}
        }}
        if (this.lampOn) {{
          const lPulse = 0.96 + 0.04 * Math.sin(time / 420);
          this.roomLights.floor_lamp.setIntensity(this.baseLightInt.floor_lamp * lPulse);
        }}

        // Kettle steam
        for (let i = 0; i < this.steamPuffs.length; i++) {{
          const st = this.steamPuffs[i];
          const t = ((time / 2200) + st.phase) % 1;
          st.obj.setPosition(st.bx + Math.sin(t * 6.28 + st.phase * 5) * 2.8, st.by - t * 18);
          st.obj.setAlpha((1 - t) * 0.62 * (1 - this.cutawayAlpha));
          st.obj.setScale(0.8 + t * 0.6);
        }}

        // Dust motes
        const showMotes = (this.mood === "morning" || this.mood === "dusk");
        for (let i = 0; i < this.dustMotes.length; i++) {{
          const dm = this.dustMotes[i];
          dm.obj.setVisible(showMotes);
          if (showMotes) {{
            dm.obj.setPosition(dm.bx + Math.sin(time / 1600 + dm.phase) * 8, dm.by + Math.cos(time / 1900 + dm.phase) * 6);
            dm.obj.setAlpha(0.20 + 0.32 * (0.5 + 0.5 * Math.sin(time / 900 + dm.phase * 2)));
          }}
        }}

        // Plant rustle for ALL plants (original + spawned!)
        if (!this.draggingItem) {{
          for (let i = 0; i < this.movableItems.length; i++) {{
            const it = this.movableItems[i];
            if (it.kind !== "potted_plant") continue;
            const px = it.baseX + it.meta.w * 0.5;
            const py = it.baseY + it.meta.h * 0.85;
            const dPl = Math.hypot(this.milo.x - px, this.milo.y - py);
            if (dPl < 26) it.obj.x = it.baseX + Math.sin(time / 70) * 1.2;
            else it.obj.x = it.baseX;
          }}
        }}

        // Zone HUD + Bath 1 Auto Cutaway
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

        const inBath = (zoneId === "bath1");
        this.cutawayTarget = (inBath || this.cutawayManual) ? 1 : 0;
        if (Math.abs(this.cutawayAlpha - this.cutawayTarget) > 0.002) {{
          const step = dt * 4.8;
          if (this.cutawayAlpha < this.cutawayTarget) this.cutawayAlpha = Math.min(this.cutawayTarget, this.cutawayAlpha + step);
          else this.cutawayAlpha = Math.max(this.cutawayTarget, this.cutawayAlpha - step);
          const visAlpha = 1 - this.cutawayAlpha;
          for (let i = 0; i < this.cutawayIds.length; i++) {{
            const entry = this.propById[this.cutawayIds[i]];
            if (entry) entry.obj.setAlpha(visAlpha);
          }}
          this.rebuildLightmap(1.0);
        }}

        // Rainy overlay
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
      scene: [DecorFloorScene]
    }});

    // UI Controls
    document.getElementById("btnBuildMode").addEventListener("click", () => {{
      if (window.__scene) window.__scene.toggleBuildMode();
    }});
    document.getElementById("btnSpawnPlant").addEventListener("click", () => {{
      if (window.__scene) window.__scene.spawnExtra("potted_plant");
    }});
    document.getElementById("btnSpawnLamp").addEventListener("click", () => {{
      if (window.__scene) window.__scene.spawnExtra("floor_lamp");
    }});
    const btnSnap = document.getElementById("btnSnap");
    btnSnap.addEventListener("click", () => {{
      if (!window.__scene) return;
      window.__scene.snapEnabled = !window.__scene.snapEnabled;
      const on = window.__scene.snapEnabled;
      btnSnap.textContent = on ? "🧲 شبكة: ON" : "🧲 شبكة: OFF";
      btnSnap.classList.toggle("active-green", on);
    }});
    document.getElementById("btnDeleteExtra").addEventListener("click", () => {{
      if (window.__scene) window.__scene.deleteSelectedExtra();
    }});
    document.getElementById("btnResetLayout").addEventListener("click", () => {{
      if (window.__scene) window.__scene.resetLayout();
    }});
    document.getElementById("btnSaveLayout").addEventListener("click", () => {{
      if (window.__scene) window.__scene.saveLayout();
    }});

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
      btnFps.textContent = window.__scene.cap30 ? "🔋 30" : "⚡ 60";
    }});

    const btnCutaway = document.getElementById("btnCutaway");
    btnCutaway.addEventListener("click", () => {{
      if (!window.__scene) return;
      window.__scene.cutawayManual = !window.__scene.cutawayManual;
      const on = window.__scene.cutawayManual;
      btnCutaway.textContent = on ? "👁️ الحمام: مكشوف" : "👁️ كشف الحمام";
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

    out_html = os.path.join(OUT_DIR, "mygal_phaser_decor_build_mode.html")
    with open(out_html, "w", encoding="utf-8") as f:
        f.write(html)
    print(f"EXPORTED DECOR/BUILD MODE OK -> {out_html} ({len(html)/1024:.1f} KB, {len(props_meta)} props, {len(static_colliders)} static colliders)")


if __name__ == "__main__":
    main()
