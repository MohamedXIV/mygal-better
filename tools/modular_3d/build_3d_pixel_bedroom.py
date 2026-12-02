#!/usr/bin/env python3
"""
MYGAL — 3D-Projected Modular Pixel-Art Builder for Milo's Bedroom (apartment_bedroom).
Matches the approved concept (watermarked_img_5849581397666473870.jpg) & shares the EXACT
3D Dollhouse camera, pixel density (480x270), selout style, floor contact shadows,
exact 3D tangent-space Normal Maps (_n.png), and 3D-projected colliders/interactables
as apartment_living!
"""
import json
import math
import os
import sys
import numpy as np
from PIL import Image, ImageDraw

BASE = "/working_dir/c_2b5e380d2e6681b7/artifacts/file_generation/ttl=63d/intermediate/aseprite_modular_3d"
sys.path.insert(0, BASE)
import build_3d_pixel_modular_room as liv

PROPS_DIR = os.path.join(BASE, "props")
ROOMS_DIR = os.path.join(BASE, "rooms")
OUT_DIR = "/working_dir/c_2b5e380d2e6681b7/artifacts/file_generation/ttl=63d/output"
MILO_SHEET = "/working_dir/c_2b5e380d2e6681b7/artifacts/file_generation/ttl=63d/intermediate/aseprite_milo/milo_sheet.png"

W, H = liv.W, liv.H
ROOM_X0, ROOM_X1 = liv.ROOM_X0, liv.ROOM_X1
ROOM_Y0, ROOM_Y1 = liv.ROOM_Y0, liv.ROOM_Y1
ROOM_Z1 = liv.ROOM_Z1


# =========================================================================
# Bedroom-Specific Cozy Pixel-Art Textures
# =========================================================================
def tex_wall_bedroom(w=160, h=72, is_back=False):
    arr = np.zeros((h, w, 3), dtype=np.uint8)
    arr[:, :] = (242, 234, 218)
    for x in range(0, w, 16):
        arr[:, x] = (236, 228, 212)
    for i in range(5):
        fac = 0.92 + 0.08 * (i / 5.0)
        arr[i, :] = (arr[i, :] * fac).astype(np.uint8)
    if is_back:
        for i in range(6):
            fac = 0.88 + 0.12 * (i / 6.0)
            arr[:, i] = (arr[:, i] * fac).astype(np.uint8)
            arr[:, w - 1 - i] = (arr[:, w - 1 - i] * fac).astype(np.uint8)
    # Warm oak baseboard matching the cozy bedroom trim
    arr[h - 7:, :] = (166, 124, 82)
    arr[h - 7, :] = (118, 86, 54)
    arr[h - 1, :] = (92, 66, 42)
    return arr


def tex_bed_quilt(w=72, h=48):
    # Quilted sage-teal comforter with crisp cream folded top edge & subtle stitching grid!
    arr = np.zeros((h, w, 3), dtype=np.uint8)
    arr[:, :] = (122, 152, 134)
    for y in range(h):
        for x in range(w):
            if y % 10 == 0 or x % 10 == 0:
                arr[y, x] = (98, 126, 110)
            elif (x + y) % 10 == 2:
                arr[y, x] = (138, 168, 148)
    # Crisp cream folded sheet band on left (headboard side)
    arr[:, 0:11] = (238, 232, 218)
    arr[:, 10:12] = (196, 188, 172)
    return arr


def tex_wardrobe_front(w=48, h=72):
    arr = np.zeros((h, w, 3), dtype=np.uint8)
    arr[:, :] = (168, 122, 78)
    arr[0:3, :] = (194, 148, 102)
    arr[h-14:h, :] = (154, 110, 68)
    arr[h-15, :] = (102, 72, 44)
    # Two tall closet doors
    arr[6:h-18, 4:w//2-2] = (156, 112, 70)
    arr[6:h-18, w//2+2:w-4] = (156, 112, 70)
    arr[4:h-16, w//2] = (96, 68, 42)
    # Brass door pulls & drawer handle
    arr[32:40, w//2-5:w//2-3] = (228, 194, 112)
    arr[32:40, w//2+3:w//2+5] = (228, 194, 112)
    arr[h-8:h-6, w//2-5:w//2+5] = (228, 194, 112)
    return arr


def tex_door_sage(w=36, h=72):
    # Painted sage-olive bedroom door leading back to living room (matching concept!)
    arr = np.zeros((h, w, 3), dtype=np.uint8)
    arr[:, :] = (128, 92, 58)  # warm wood outer frame
    arr[3:h, 3:w-3] = (102, 128, 102)
    arr[8:30, 7:w-7] = (86, 110, 86)
    arr[8, 7:w-7] = (64, 84, 64); arr[30, 7:w-7] = (124, 150, 122)
    arr[36:62, 7:w-7] = (86, 110, 86)
    arr[36, 7:w-7] = (64, 84, 64); arr[62, 7:w-7] = (124, 150, 122)
    arr[32:36, 5:8] = (234, 200, 114)  # brass doorknob
    return arr


def tex_art_left(w=28, h=34):
    arr = np.zeros((h, w, 3), dtype=np.uint8)
    arr[:, :] = (122, 88, 56)
    arr[2:h-2, 2:w-2] = (242, 236, 222)
    arr[5:16, 4:w-4] = (214, 224, 234)
    arr[16:24, 4:w-4] = (146, 174, 118)
    arr[24:h-4, 4:w-4] = (204, 158, 98)
    return arr


def build_bedroom_3d():
    sc = liv.Scene3D()
    x0, x1, y0, y1, z1 = ROOM_X0, ROOM_X1, ROOM_Y0, ROOM_Y1, ROOM_Z1

    # 1. BEDROOM DOLLHOUSE SHELL (All warm honey-oak wood planks + alabaster walls)
    t_wood = liv.tex_wood_planks()
    t_wall_b = tex_wall_bedroom(is_back=True)
    t_wall_s = tex_wall_bedroom(is_back=False)
    rim_top = (176, 134, 92)
    rim_front = (114, 88, 66)

    sc.add_quad("shell", (x0, y0, 0.0), (x1, y0, 0.0), (x1, y1, 0.0), (x0, y1, 0.0), t_wood)
    sc.add_box("shell", x0 - 0.18, x1 + 0.18, y1, y1 + 0.16, -0.18, 0.02, {"top": rim_top, "front": rim_front, "default": rim_front})

    sc.add_quad("shell", (x0, y0, z1), (x1, y0, z1), (x1, y0, 0.0), (x0, y0, 0.0), t_wall_b)
    sc.add_quad("shell", (x0, y1, z1), (x0, y0, z1), (x0, y0, 0.0), (x0, y1, 0.0), t_wall_s)
    sc.add_quad("shell", (x1, y0, z1), (x1, y1, z1), (x1, y1, 0.0), (x1, y0, 0.0), t_wall_s)

    sc.add_box("shell", x0 - 0.18, x1 + 0.18, -0.18, 0.0, z1, z1 + 0.10, {"top": rim_top, "front": rim_front, "default": rim_front})
    sc.add_box("shell", x0 - 0.18, x0, 0.0, y1 + 0.16, 0.0, z1 + 0.10, {"top": rim_top, "front": rim_front, "skip": ("right",), "default": rim_front})
    sc.add_box("shell", x1, x1 + 0.18, 0.0, y1 + 0.16, 0.0, z1 + 0.10, {"top": rim_top, "front": rim_front, "skip": ("left",), "default": rim_front})

    # 2. FLOOR & WALL PROPS
    # Patterned woven rug beside the bed!
    sc.add_quad("bedroom_rug", (-3.25, 2.55, 0.012), (-0.75, 2.55, 0.012), (-0.75, 4.18, 0.012), (-3.25, 4.18, 0.012), liv.tex_rug())
    # Small mat by the right living-room door
    sc.add_box("bed_door_mat", x1 - 0.62, x1 - 0.04, 1.55, 2.75, 0.012, 0.035, {"top": (196, 156, 112), "default": (146, 112, 78)})

    # Left Wall: Framed Landscape Print + Floating Shelf with Books & Trailing Ivy above Bed!
    sc.add_box("bed_wall_art", x0, x0 + 0.06, 2.35, 3.15, 1.25, 2.05, {"right": tex_art_left(), "default": (122, 88, 56)})
    sc.add_box("wall_shelf_bed", x0, x0 + 0.36, 0.55, 2.15, 1.62, 1.72, {"top": (182, 136, 90), "right": (146, 106, 68), "default": (146, 106, 68)})
    # Books & trailing green ivy on the wall shelf
    sc.add_box("wall_shelf_bed", x0 + 0.06, x0 + 0.30, 1.15, 1.58, 1.72, 2.06, {"right": (88, 134, 162), "top": (204, 86, 74), "default": (212, 174, 82)})
    sc.add_ellipsoid("wall_shelf_bed", x0 + 0.22, 0.82, 1.88, 0.18, 0.20, 0.18, (76, 144, 84), (112, 180, 108), half_only=False, segs=8)
    sc.add_ellipsoid("wall_shelf_bed", x0 + 0.22, 1.88, 1.86, 0.18, 0.20, 0.18, (76, 144, 84), (112, 180, 108), half_only=False, segs=8)
    for vy, vz in [(0.76, 1.54), (0.82, 1.34), (1.88, 1.52), (1.92, 1.32)]:
        sc.add_ellipsoid("wall_shelf_bed", x0 + 0.34, vy, vz, 0.06, 0.08, 0.10, (68, 134, 76), (104, 172, 102), half_only=False, segs=6)

    # Back Wall: Corkboard + Sunlit Window with Warm Mustard-Amber Curtains + Mountain Poster
    sc.add_box("bed_corkboard", -2.75, -1.78, 0.0, 0.06, 1.52, 2.14, {"front": liv.tex_corkboard(), "default": (132, 94, 58)})
    sc.add_box("bedroom_window", -1.12, 0.84, 0.0, 0.08, 1.06, 2.40, {"front": liv.tex_window(), "top": (138, 100, 66), "default": (128, 92, 60)})
    sc.add_box("bedroom_window", -1.52, 1.24, 0.06, 0.14, 2.40, 2.48, {"default": (78, 86, 98)})
    # Warm Mustard-Amber Curtains (sway gently in Phaser 4!)
    liv.add_draped_curtain(sc, "bed_curtain_left", -1.48, -0.86, 0.92, 2.42, (224, 168, 76), is_left=True)
    liv.add_draped_curtain(sc, "bed_curtain_right", 0.58, 1.20, 0.92, 2.42, (224, 168, 76), is_left=False)
    sc.add_box("bed_poster", 1.38, 1.92, 0.0, 0.06, 1.50, 2.22, {"front": liv.tex_poster(), "default": (74, 88, 104)})

    # Right Angled Wall: Sage-Green Door back to Living Room + Coat Hook & Canvas Tote Bag!
    sc.add_box("door_living", x1 - 0.07, x1, 1.50, 2.68, 0.0, 2.22, {"left": tex_door_sage(), "top": (128, 92, 58), "front": (112, 80, 50), "default": (128, 92, 58)})
    # Hanging jacket & canvas tote bag beside the door
    sc.add_box("door_living", x1 - 0.14, x1 - 0.04, 2.86, 3.24, 1.18, 1.62, {"left": (232, 222, 202), "front": (208, 198, 178), "default": (218, 208, 188)})

    # 3. Y-SORTED 3D MODULAR BEDROOM FURNITURE (Solid Outward Normals + Contact Shadows + Colliders!)
    # A) Milo's Cozy Wooden Bed (Left side: X -3.55..-1.05, Y 0.75..2.35)
    sc.add_box("bed_milo", -3.56, -3.40, 0.72, 2.38, 0.0, 1.24, {"right": (162, 118, 76), "top": (184, 138, 92), "default": (136, 96, 60)})  # Headboard
    sc.add_box("bed_milo", -1.14, -1.02, 0.72, 2.38, 0.0, 0.66, {"right": (146, 104, 66), "top": (178, 132, 88), "default": (132, 92, 58)})  # Footboard
    sc.add_box("bed_milo", -3.42, -1.12, 0.74, 2.36, 0.18, 0.44, {"front": (146, 104, 66), "default": (132, 92, 58)})  # Frame
    sc.add_box("bed_milo", -3.40, -1.14, 0.78, 2.32, 0.44, 0.66, {"top": tex_bed_quilt(), "front": (106, 136, 118), "right": (106, 136, 118), "default": (118, 148, 130)})
    # Cozy draped coral throw across foot of bed + plump pillows!
    sc.add_box("bed_milo", -1.96, -1.46, 0.76, 2.35, 0.42, 0.70, {"top": liv.tex_knitted_blanket(), "front": liv.tex_knitted_blanket(), "default": (198, 106, 68)})
    sc.add_ellipsoid("bed_milo", -3.14, 1.24, 0.76, 0.22, 0.34, 0.14, (240, 234, 222), (248, 244, 236), half_only=False, segs=10)
    sc.add_ellipsoid("bed_milo", -3.14, 1.88, 0.76, 0.22, 0.34, 0.14, (240, 234, 222), (248, 244, 236), half_only=False, segs=10)
    sc.add_ellipsoid("bed_milo", -2.96, 1.56, 0.80, 0.20, 0.26, 0.15, (216, 108, 84), (238, 140, 112), half_only=False, segs=10)
    sc.add_shadow("bed_milo", -2.30, 1.62, 1.36, 0.88, 115)
    sc.set_collider("bed_milo", -3.60, -0.98, 0.70, 2.44)

    # B) Nightstand + Warm Bedside Lamp + Alarm Clock (Front-left beside bed: X -3.56..-2.86, Y 2.58..3.32)
    sc.add_box("nightstand", -3.56, -2.88, 2.58, 3.28, 0.0, 0.62, {"top": (186, 140, 94), "front": (148, 106, 68), "right": (138, 98, 62), "default": (142, 102, 66)})
    # Warm Bedside Lamp on nightstand
    sc.add_cylinder("nightstand", -3.26, 2.86, 0.62, 0.84, 0.09, 0.06, (186, 144, 84), (214, 174, 104), segs=8)
    sc.add_cylinder("nightstand", -3.26, 2.86, 0.82, 1.14, 0.20, 0.12, (250, 234, 184), (242, 218, 162), segs=10)
    # Little retro alarm clock
    sc.add_box("nightstand", -3.08, -2.92, 3.04, 3.20, 0.62, 0.78, {"front": (238, 234, 224), "right": (238, 234, 224), "top": (196, 84, 72), "default": (182, 76, 66)})
    sc.add_shadow("nightstand", -3.22, 2.96, 0.40, 0.40, 100)
    sc.set_collider("nightstand", -3.60, -2.84, 2.54, 3.34)

    # C) Laundry Hamper (Back-right next to wardrobe: X 1.48..2.02, Y 0.14..0.68)
    sc.add_box("laundry_hamper", 1.48, 2.00, 0.14, 0.66, 0.0, 0.64, {"front": (224, 214, 194), "top": (118, 142, 162), "left": (204, 194, 174), "default": (152, 114, 76)})
    sc.add_shadow("laundry_hamper", 1.74, 0.44, 0.30, 0.28, 90)
    sc.set_collider("laundry_hamper", 1.44, 2.04, 0.10, 0.72)

    # D) Tall Wooden Wardrobe + Storage Box & Books on top (Back-right: X 2.12..3.32, Y 0.06..0.76)
    sc.add_box("wardrobe", 2.12, 3.32, 0.06, 0.76, 0.0, 2.12, {"front": tex_wardrobe_front(), "top": (186, 140, 94), "left": (146, 104, 66), "default": (156, 112, 72)})
    sc.add_box("wardrobe", 2.74, 3.22, 0.18, 0.64, 2.12, 2.44, {"front": (222, 206, 176), "top": (236, 222, 194), "default": (198, 182, 152)})
    sc.add_box("wardrobe", 2.22, 2.66, 0.22, 0.60, 2.12, 2.34, {"front": (186, 84, 72), "top": (92, 142, 104), "default": (84, 128, 158)})
    sc.add_shadow("wardrobe", 2.72, 0.48, 0.66, 0.38, 105)
    sc.set_collider("wardrobe", 2.08, 3.36, 0.0, 0.82)

    # E) Desk Chair tucked cleanly north of the South-East PC Desk (X 2.32..2.94, Y 3.02..3.60)
    sc.add_cylinder("desk_chair", 2.63, 3.31, 0.0, 0.38, 0.24, 0.06, (58, 64, 74), (78, 84, 96), segs=8)
    sc.add_box("desk_chair", 2.36, 2.90, 3.06, 3.56, 0.38, 0.48, {"top": (84, 104, 126), "default": (64, 82, 102)})
    sc.add_box("desk_chair", 2.38, 2.88, 3.04, 3.14, 0.48, 1.06, {"front": (92, 114, 136), "top": (112, 134, 156), "default": (68, 86, 106)})
    sc.add_shadow("desk_chair", 2.63, 3.34, 0.32, 0.28, 95)
    sc.set_collider("desk_chair", 2.30, 2.96, 3.00, 3.62)

    # F) Freelance Computer Desk flush in the SOUTH-EAST CORNER (X 1.82..3.62, Y 3.70..4.52)!
    # Frees up the entire center & bottom-center of the bedroom for walking!
    sc.add_box("pc_desk", 1.86, 2.32, 3.74, 4.48, 0.0, 0.72, {"front": (146, 104, 66), "left": (134, 94, 58), "default": (142, 100, 64)})
    sc.add_box("pc_desk", 3.46, 3.58, 3.74, 4.48, 0.0, 0.72, {"default": (122, 84, 52)})
    sc.add_box("pc_desk", 3.14, 3.42, 3.88, 4.40, 0.0, 0.50, {"front": (54, 62, 74), "left": (44, 50, 62), "default": (48, 56, 68)})
    sc.add_box("pc_desk", 1.82, 3.62, 3.68, 4.52, 0.72, 0.82, {"top": (196, 150, 100), "front": (152, 110, 70), "default": (146, 104, 66)})
    sc.add_box("pc_desk", 2.58, 2.84, 4.02, 4.16, 0.82, 0.94, {"default": (48, 54, 64)})
    sc.add_box("pc_desk", 2.28, 3.14, 4.06, 4.16, 0.92, 1.48, {"front": (52, 60, 72), "top": (104, 146, 188), "default": (44, 50, 62)})
    sc.add_cylinder("pc_desk", 3.38, 4.04, 0.82, 0.88, 0.11, 0.09, (194, 152, 82), (222, 184, 108), segs=8)
    sc.add_cylinder("pc_desk", 3.38, 4.04, 0.88, 1.24, 0.025, 0.025, (186, 146, 78), (212, 174, 100), segs=6)
    sc.add_cylinder("pc_desk", 3.32, 4.02, 1.18, 1.34, 0.13, 0.07, (242, 198, 108), (222, 174, 86), segs=8)
    sc.add_box("pc_desk", 1.90, 2.18, 3.90, 4.22, 0.82, 0.90, {"top": (182, 76, 68), "front": (236, 228, 212), "default": (146, 58, 52)})
    sc.add_shadow("pc_desk", 2.72, 4.12, 0.94, 0.46, 115)
    sc.set_collider("pc_desk", 1.78, 3.66, 3.64, 4.58)

    # G) Standalone Carryable Coffee Mug on the South-East PC Desk (`bed_mug`!)
    sc.add_cylinder("bed_mug", 2.06, 3.78, 0.82, 0.96, 0.07, 0.075, (234, 228, 216), (114, 72, 46), segs=10)

    return sc


def main():
    sc = build_bedroom_3d()

    shell_c, shell_n, _ = sc.rasterize_objects(["shell"], add_selout=False)
    bg = np.full((H, W, 3), [22, 20, 24], dtype=np.uint8)
    mask_s = shell_c[:, :, 3] > 0
    shell_rgb = np.where(mask_s[:, :, None], shell_c[:, :, :3], bg)
    shell_n_rgb = np.where(mask_s[:, :, None], shell_n[:, :, :3], np.array([128, 128, 255], dtype=np.uint8))

    Image.fromarray(shell_rgb, "RGB").save(os.path.join(ROOMS_DIR, "shell_apartment_bedroom.png"))
    Image.fromarray(shell_n_rgb, "RGB").save(os.path.join(ROOMS_DIR, "shell_apartment_bedroom_n.png"))
    for per in ("day", "dusk", "night"):
        sc_w = liv.Scene3D()
        sc_w.add_box("bedroom_window", -1.12, 0.84, 0.0, 0.08, 1.06, 2.40, {"front": liv.tex_window(period=per, frame_col=(146, 108, 72)), "top": (138, 100, 66), "default": (128, 92, 60)})
        sc_w.add_box("bedroom_window", -1.52, 1.24, 0.06, 0.14, 2.40, 2.48, {"default": (78, 86, 98)})
        wc, wn, _ = sc_w.rasterize_objects(["bedroom_window"], add_selout=True)
        ys_w, xs_w = np.where(wc[:, :, 3] > 0)
        x0w, x1w, y0w, y1w = int(xs_w.min()), int(xs_w.max()) + 1, int(ys_w.min()), int(ys_w.max()) + 1
        Image.fromarray(wc[y0w:y1w, x0w:x1w], "RGBA").save(os.path.join(PROPS_DIR, f"bedroom_window_{per}.png"))

    prop_specs = [
        ("bedroom_rug", "floor", 0.0),
        ("bed_door_mat", "floor", 0.0),
        ("bed_wall_art", "wall", 0.0),
        ("wall_shelf_bed", "wall", 0.0),
        ("bed_corkboard", "wall", 0.0),
        ("bedroom_window", "wall", 0.0),
        ("bed_curtain_left", "wall", 0.0),
        ("bed_curtain_right", "wall", 0.0),
        ("bed_poster", "wall", 0.0),
        ("door_living", "wall", 0.0),
        ("laundry_hamper", "prop", 0.66),
        ("wardrobe", "prop", 0.76),
        ("bed_milo", "prop", 2.38),
        ("desk_chair", "prop", 3.60),
        ("nightstand", "prop", 3.28),
        ("pc_desk", "prop", 4.52),
        ("bed_mug", "carryable", 4.54),
    ]

    layout_props = []
    colliders_640 = []
    full_c = Image.fromarray(shell_rgb, "RGB").convert("RGBA")
    full_n = shell_n_rgb.copy()

    for pid, layer, y_world_front in prop_specs:
        pc, pn, _ = sc.rasterize_objects([pid], add_selout=(layer != "floor"))
        ys, xs = np.where(pc[:, :, 3] > 0)
        if len(xs) == 0:
            continue
        x0, x1 = int(xs.min()), int(xs.max()) + 1
        y0, y1 = int(ys.min()), int(ys.max()) + 1
        Image.fromarray(pc[y0:y1, x0:x1], "RGBA").save(os.path.join(PROPS_DIR, f"{pid}.png"))
        Image.fromarray(pn[y0:y1, x0:x1], "RGBA").save(os.path.join(PROPS_DIR, f"{pid}_n.png"))

        pr_depth = liv.project_pt((0.0, y_world_front, 0.0))
        depth_y = int(round(pr_depth[1])) if pr_depth else y1
        layout_props.append({"id": pid, "asset": pid, "x": x0, "y": y0, "w": x1 - x0, "h": y1 - y0, "layer": layer, "depth_y": depth_y})

        if pid in sc.colliders_3d:
            cx0, cx1, cy0, cy1 = sc.colliders_3d[pid]
            corners = [liv.project_640((cx, cy, 0.0)) for cx in (cx0, cx1) for cy in (cy0, cy1)]
            xs_c = [c[0] for c in corners]
            ys_c = [c[1] for c in corners]
            colliders_640.append({
                "id": pid,
                "x": round(min(xs_c) + 4, 1),
                "y": round(min(ys_c) + 2, 1),
                "w": round(max(12, max(xs_c) - min(xs_c) - 8), 1),
                "h": round(max(10, max(ys_c) - min(ys_c) - 4), 1),
            })

    tl = liv.project_640((ROOM_X0 + 0.18, ROOM_Y0 + 0.25, 0.0))
    tr = liv.project_640((ROOM_X1 - 0.18, ROOM_Y0 + 0.25, 0.0))
    bl = liv.project_640((ROOM_X0 + 0.18, ROOM_Y1 - 0.15, 0.0))
    br = liv.project_640((ROOM_X1 - 0.18, ROOM_Y1 - 0.15, 0.0))
    walk_trapezoid = {"top_y": tl[1], "bot_y": bl[1], "top_x0": tl[0], "top_x1": tr[0], "bot_x0": bl[0], "bot_x1": br[0]}

    interact_3d = {
        "bed": (-0.75, 1.75, 0.0),
        "pc": (2.55, 2.85, 0.0),
        "lamp": (-2.55, 3.15, 0.0),
        "wardrobe": (2.65, 1.10, 0.0),
        "door_living": (ROOM_X1 - 0.40, 2.15, 0.0),
    }
    interactables_640 = {k: {"x": liv.project_640(v)[0], "y": liv.project_640(v)[1]} for k, v in interact_3d.items()}

    surfaces_640 = [
        {"id": "pc_desk", "x": liv.project_640((2.06, 3.82, 0.84))[0], "y": liv.project_640((2.06, 3.82, 0.84))[1], "reach_x": liv.project_640((2.06, 3.05, 0.0))[0], "reach_y": liv.project_640((2.06, 3.05, 0.0))[1], "depth_y": liv.project_640((2.06, 4.54, 0.0))[1] + 2},
        {"id": "nightstand", "x": liv.project_640((-3.10, 2.95, 0.64))[0], "y": liv.project_640((-3.10, 2.95, 0.64))[1], "reach_x": liv.project_640((-2.50, 3.00, 0.0))[0], "reach_y": liv.project_640((-2.50, 3.00, 0.0))[1], "depth_y": liv.project_640((-3.10, 3.32, 0.0))[1] + 2},
    ]

    ambient_anchors_640 = {
        "window_center": {"x": liv.project_640((-0.14, 0.15, 1.70))[0], "y": liv.project_640((-0.14, 0.15, 1.70))[1]},
    }
    spawn_640 = liv.project_640((0.20, 2.20, 0.0))

    # Dynamic Lights (Window Sun/Moon + Warm Bedside Lamp + Cool PC Monitor Glow + Warm Desk Lamp!)
    light_defs_3d = [
        ("window_sun", (-0.14, 0.25, 1.65), 205, "#FFF2D6", "#FF9E58", "#6484C8", 0.44, 0.56, 0.24, False),
        ("floor_lamp", (-3.24, 2.86, 1.05), 185, "#FFCF78", "#FFB454", "#FFA842", 0.78, 0.95, 1.18, False),
        ("tv_glow", (2.68, 3.56, 1.10), 145, "#6EB8FF", "#64B0FF", "#54A4FF", 0.52, 0.72, 0.92, True),
        ("kitchen_light", (3.30, 3.96, 1.25), 155, "#FFE09E", "#FFC86E", "#FFB854", 0.65, 0.85, 1.05, False),
    ]
    lights_json = []
    for lid, pos3, rad, cd, cds, cn, iday, idsk, inight, flk in light_defs_3d:
        lp = liv.project_pt(pos3)
        lights_json.append({
            "id": lid, "x": round(lp[0], 1), "y": round(lp[1], 1), "radius": rad,
            "color_day": cd, "color_dusk": cds, "color_night": cn,
            "intensity_day": iday, "intensity_dusk": idsk, "intensity_night": inight, "flicker": flk,
        })

    layout = {
        "room_id": "apartment_bedroom",
        "shell": "shell_apartment_bedroom",
        "width": W,
        "height": H,
        "spawn_640": {"x": spawn_640[0], "y": spawn_640[1]},
        "walk_trapezoid": walk_trapezoid,
        "colliders_640": colliders_640,
        "interactables_640": interactables_640,
        "surfaces_640": surfaces_640,
        "ambient_anchors_640": ambient_anchors_640,
        "props": layout_props,
        "lights": lights_json,
    }
    with open(os.path.join(ROOMS_DIR, "apartment_bedroom_layout.json"), "w") as f:
        json.dump(layout, f, indent=2)

    # Render Day & Night visual verification preview
    for p in layout_props:
        if p["layer"] in ("floor", "wall"):
            im = Image.open(os.path.join(PROPS_DIR, f"{p['asset']}.png")).convert("RGBA")
            nm = np.array(Image.open(os.path.join(PROPS_DIR, f"{p['asset']}_n.png")).convert("RGBA"))
            full_c.alpha_composite(im, (p["x"], p["y"]))
            m = nm[:, :, 3] > 200
            sub = full_n[p["y"]:p["y"]+p["h"], p["x"]:p["x"]+p["w"]]
            sub[m] = nm[m, :3]

    y_list = []
    for p in layout_props:
        if p["layer"] in ("prop", "carryable"):
            im = Image.open(os.path.join(PROPS_DIR, f"{p['asset']}.png")).convert("RGBA")
            nm = np.array(Image.open(os.path.join(PROPS_DIR, f"{p['asset']}_n.png")).convert("RGBA"))
            y_list.append((p["depth_y"], p["x"], p["y"], im, nm))

    p_feet = liv.project_pt((0.20, 2.20, 0.0))
    milo_vis = Image.open(MILO_SHEET).convert("RGBA").crop((0, 0, 32, 64)).resize((26, 52), Image.Resampling.NEAREST)
    mw, mh = 26, 52
    milo_sh = Image.new("RGBA", (mw + 10, mh + 6), (0, 0, 0, 0))
    ImageDraw.Draw(milo_sh).ellipse([6, mh - 5, mw + 4, mh + 2], fill=(24, 16, 12, 115))
    milo_sh.alpha_composite(milo_vis, (5, 0))
    y_list.append((int(round(p_feet[1])), int(round(p_feet[0] - (mw + 10) / 2)), int(round(p_feet[1] - mh)), milo_sh, None))
    y_list.sort(key=lambda t: t[0])

    for _, x, y, im, nm in y_list:
        full_c.alpha_composite(im, (x, y))
        if nm is not None:
            m = nm[:, :, 3] > 200
            sub = full_n[y:y+nm.shape[0], x:x+nm.shape[1]]
            sub[m] = nm[m, :3]

    nxyz = full_n.astype(np.float32) / 255.0 * 2.0 - 1.0
    albedo = np.array(full_c.convert("RGB")).astype(np.float32) / 255.0
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    ambient = np.array([0.28, 0.30, 0.44], dtype=np.float32)
    light_acc = np.broadcast_to(ambient, (H, W, 3)).copy()
    for lt in lights_json:
        ch = lt["color_night"].lstrip("#")
        lcol = np.array([int(ch[i:i+2], 16) / 255.0 for i in (0, 2, 4)], dtype=np.float32)
        dx = (lt["x"] - xx) / lt["radius"]
        dy = -(lt["y"] - yy) / lt["radius"]
        dz = np.full_like(xx, 0.55)
        falloff = np.clip(1.0 - np.sqrt(dx*dx + dy*dy), 0.0, 1.0) ** 1.45
        dist = np.sqrt(dx*dx + dy*dy + dz*dz) + 1e-5
        ndotl = np.clip((nxyz[:, :, 0]*dx + nxyz[:, :, 1]*dy + nxyz[:, :, 2]*dz) / dist, 0.25, 1.0)
        light_acc += (falloff * ndotl * lt["intensity_night"])[:, :, None] * lcol[None, None, :]

    room_night = Image.fromarray(np.clip(albedo * light_acc * 255.0, 0, 255).astype(np.uint8), "RGB")

    stacked = Image.new("RGB", (W * 2, H * 2 * 2 + 12), (18, 16, 20))
    stacked.paste(full_c.convert("RGB").resize((W * 2, H * 2), Image.Resampling.NEAREST), (0, 0))
    stacked.paste(room_night.resize((W * 2, H * 2), Image.Resampling.NEAREST), (0, H * 2 + 12))
    out_preview = os.path.join(OUT_DIR, "modular_bedroom_3d_pixel_2x.png")
    stacked.save(out_preview)
    print(f"BUILT BEDROOM 3D MODULAR OK: {out_preview} | {len(colliders_640)} colliders | spawn={spawn_640}")


if __name__ == "__main__":
    main()
