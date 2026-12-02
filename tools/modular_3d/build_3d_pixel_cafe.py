#!/usr/bin/env python3
"""
MYGAL — 3D-Projected Modular Pixel-Art Builder for Neighborhood Café (cafe).
Matches the approved concept (watermarked_img_4074773951802189942.jpg) & shares the exact
Dollhouse 3/4 camera, pixel density (480x270), selout outlines, floor contact shadows,
exact 3D tangent-space Normal Maps (_n.png), dynamic Day/Dusk/Night panoramic street window,
live espresso steam anchor, and exact 3D-projected colliders/Smart Objects!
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
# Café-Specific Cozy Pixel-Art Textures
# =========================================================================
def tex_wall_cafe(w=160, h=72, is_back=False):
    # Alabaster cream upper wall + warm oak vertical-slat wainscoting lower wall!
    arr = np.zeros((h, w, 3), dtype=np.uint8)
    arr[:, :] = (242, 234, 218)
    for i in range(5):
        fac = 0.92 + 0.08 * (i / 5.0)
        arr[i, :] = (arr[i, :] * fac).astype(np.uint8)
    # Warm timber wainscoting lower 36% of wall
    wy0 = int(h * 0.62)
    arr[wy0:, :] = (164, 120, 78)
    arr[wy0:wy0+2, :] = (194, 150, 102)  # chair rail highlight
    arr[wy0+2, :] = (112, 80, 50)
    for x in range(0, w, 8):
        arr[wy0+3:, x] = (132, 94, 60)
    arr[h-4:, :] = (122, 86, 54)
    if is_back:
        for i in range(6):
            fac = 0.88 + 0.12 * (i / 6.0)
            arr[:, i] = (arr[:, i] * fac).astype(np.uint8)
            arr[:, w - 1 - i] = (arr[:, w - 1 - i] * fac).astype(np.uint8)
    return arr


def tex_cafe_tiles(w=80, h=128):
    # Warm cream & muted sage-green checkerboard café tiles!
    arr = np.zeros((h, w, 3), dtype=np.uint8)
    for y in range(h):
        for x in range(w):
            tx, ty = x // 16, y // 16
            if x % 16 == 0 or y % 16 == 0:
                arr[y, x] = (176, 180, 168)
            else:
                arr[y, x] = (236, 230, 214) if (tx + ty) % 2 == 0 else (178, 198, 174)
    for i in range(6):
        fac = 0.88 + 0.12 * (i / 6.0)
        arr[i, :] = (arr[i, :] * fac).astype(np.uint8)
        arr[:, w - 1 - i] = (arr[:, w - 1 - i] * fac).astype(np.uint8)
    return arr


def tex_cafe_window(w=112, h=64, period="day"):
    # Panoramic streetfront café window with warm leafy street trees + city skyline!
    arr = liv.tex_window(w=w, h=h, period=period, frame_col=(154, 112, 72))
    # Add warm sunlit/autumn street tree crowns framing left & right edges of window!
    t_main = (118, 168, 92) if period == "day" else ((228, 152, 76) if period == "dusk" else (36, 54, 64))
    t_hi = (156, 202, 118) if period == "day" else ((248, 194, 108) if period == "dusk" else (52, 74, 88))
    for cx, cy, r in [(14, 14, 10), (24, 10, 8), (w - 16, 14, 10), (w - 26, 10, 8)]:
        for y in range(max(4, cy - r), min(h - 6, cy + r)):
            for x in range(max(4, cx - r), min(w - 4, cx + r)):
                if (x - cx) ** 2 + (y - cy) ** 2 <= r * r:
                    arr[y, x] = t_hi if y < cy else t_main
    # Re-draw crisp wooden window mullions on top of trees
    mull = (128, 90, 56)
    for mx in [w // 3, (2 * w) // 3]:
        arr[3:h-5, mx-1:mx+2] = mull
    arr[h // 2 - 1:h // 2 + 1, 4:w-4] = mull
    return arr


def tex_chalkboard(w=52, h=30):
    arr = np.zeros((h, w, 3), dtype=np.uint8)
    arr[:, :] = (132, 92, 56)
    arr[2:h-2, 2:w-2] = (46, 52, 54)
    # Chalk doodles: coffee cup on left, croissant on right, menu chalk lines!
    arr[6:8, 18:34] = (232, 224, 202)  # MENU header
    for row_y in [11, 15, 19, 23]:
        arr[row_y, 7:22] = (196, 202, 196)
        arr[row_y, 30:45] = (196, 202, 196)
    arr[8:13, 8:13] = (242, 212, 148)  # tiny chalk cup
    arr[8:12, 39:45] = (234, 178, 104)  # tiny chalk croissant
    return arr


def tex_bar_tiles(w=48, h=32):
    arr = np.zeros((h, w, 3), dtype=np.uint8)
    for y in range(h):
        for x in range(w):
            if x % 8 == 0 or y % 8 == 0:
                arr[y, x] = (182, 174, 158)
            else:
                arr[y, x] = (236, 228, 210) if ((x // 8) + (y // 8)) % 2 == 0 else (228, 220, 202)
    return arr


def tex_cafe_door(w=36, h=72):
    # Glass-paned wooden café entrance door with warm golden daylight glass & little sign!
    arr = np.zeros((h, w, 3), dtype=np.uint8)
    arr[:, :] = (146, 104, 66)
    # 6 warm sunlit glass panes
    for py in [7, 22, 37]:
        for px in [6, 19]:
            arr[py:py+12, px:px+11] = (224, 236, 232)
            arr[py:py+4, px:px+11] = (242, 248, 244)
    # Little cream "OPEN" door sign on middle pane
    arr[25:31, 10:26] = (246, 236, 210)
    arr[27:29, 13:23] = (122, 86, 54)
    # Lower wood kick panel + brass handle
    arr[52:h-3, 5:w-5] = (132, 92, 58)
    arr[32:37, w-6:w-3] = (234, 198, 110)
    return arr


def tex_espresso_front(w=40, h=28):
    # Gleaming brass & cream retro espresso machine!
    arr = np.zeros((h, w, 3), dtype=np.uint8)
    arr[:, :] = (222, 184, 104)
    arr[0:4, :] = (244, 218, 148)
    arr[6:14, 4:w-4] = (238, 232, 218)  # front fascia
    arr[14:22, 4:w-4] = (62, 68, 76)    # dark brew group bay
    arr[15:18, 9:15] = (182, 188, 198)  # group head 1
    arr[15:18, 25:31] = (182, 188, 198) # group head 2
    arr[22:26, 4:w-4] = (188, 194, 202) # stainless drip tray
    return arr


def build_cafe_3d():
    sc = liv.Scene3D()
    x0, x1, y0, y1, z1 = ROOM_X0, ROOM_X1, ROOM_Y0, ROOM_Y1, ROOM_Z1
    split_x = 1.05  # Wood lounge (-3.70..1.05) | Checkerboard barista zone (1.05..3.70)

    # 1. CAFÉ DOLLHOUSE SHELL
    t_wood = liv.tex_wood_planks()
    t_tile = tex_cafe_tiles()
    t_wall_b = tex_wall_cafe(is_back=True)
    t_wall_s = tex_wall_cafe(is_back=False)
    rim_top = (176, 134, 92)
    rim_front = (114, 88, 66)

    sc.add_quad("shell", (x0, y0, 0.0), (split_x, y0, 0.0), (split_x, y1, 0.0), (x0, y1, 0.0), t_wood)
    sc.add_quad("shell", (split_x, y0, 0.0), (x1, y0, 0.0), (x1, y1, 0.0), (split_x, y1, 0.0), t_tile)
    sc.add_box("shell", x0 - 0.18, x1 + 0.18, y1, y1 + 0.16, -0.18, 0.02, {"top": rim_top, "front": rim_front, "default": rim_front})

    sc.add_quad("shell", (x0, y0, z1), (x1, y0, z1), (x1, y0, 0.0), (x0, y0, 0.0), t_wall_b)
    sc.add_quad("shell", (x0, y1, z1), (x0, y0, z1), (x0, y0, 0.0), (x0, y1, 0.0), t_wall_s)
    sc.add_quad("shell", (x1, y0, z1), (x1, y1, z1), (x1, y1, 0.0), (x1, y0, 0.0), t_wall_s)

    sc.add_box("shell", x0 - 0.18, x1 + 0.18, -0.18, 0.0, z1, z1 + 0.10, {"top": rim_top, "front": rim_front, "default": rim_front})
    sc.add_box("shell", x0 - 0.18, x0, 0.0, y1 + 0.16, 0.0, z1 + 0.10, {"top": rim_top, "front": rim_front, "skip": ("right",), "default": rim_front})
    sc.add_box("shell", x1, x1 + 0.18, 0.0, y1 + 0.16, 0.0, z1 + 0.10, {"top": rim_top, "front": rim_front, "skip": ("left",), "default": rim_front})

    # 2. FLOOR & WALL PROPS
    sc.add_quad("cafe_rug", (-1.15, 2.55, 0.012), (0.85, 2.55, 0.012), (0.85, 4.18, 0.012), (-1.15, 4.18, 0.012), liv.tex_rug())
    sc.add_box("cafe_mat", x0 + 0.06, x0 + 0.72, 2.72, 3.82, 0.012, 0.035, {"top": (196, 156, 112), "default": (146, 112, 78)})

    # Left Wall: Glass-Paned Café Entrance Door (front-left!)
    sc.add_box("cafe_door", x0, x0 + 0.07, 2.68, 3.84, 0.0, 2.24, {"right": tex_cafe_door(), "top": (146, 104, 66), "front": (122, 86, 54), "default": (146, 104, 66)})

    # Back Wall: Wide Panoramic Streetfront Café Window + Chalkboard Menu + Brass Pendant Lamps!
    sc.add_box("cafe_window", -2.92, 0.22, 0.0, 0.10, 1.02, 2.38, {"front": tex_cafe_window(period="day"), "top": (154, 112, 72), "default": (142, 102, 64)})
    # Little potted herbs on the café windowsill!
    for px in (-2.62, 0.00):
        sc.add_cylinder("cafe_window", px, 0.18, 1.04, 1.24, 0.08, 0.10, (194, 108, 76), (112, 74, 48), segs=8)
        sc.add_ellipsoid("cafe_window", px, 0.18, 1.32, 0.14, 0.12, 0.14, (78, 146, 86), (116, 184, 112), half_only=False, segs=8)

    sc.add_box("cafe_chalkboard", 1.18, 2.74, 0.0, 0.07, 1.54, 2.34, {"front": tex_chalkboard(), "default": (128, 90, 56)})

    # Warm Brass Pendant Lamps hanging over the espresso bar!
    for lx, ly in [(1.62, 1.45), (2.25, 2.25)]:
        sc.add_cylinder("pendant_lights", lx, ly, 2.04, 2.70, 0.02, 0.02, (84, 68, 52), (84, 68, 52), segs=6)
        sc.add_cylinder("pendant_lights", lx, ly, 1.82, 2.06, 0.20, 0.08, (224, 178, 86), (244, 206, 118), segs=10)

    # Right Wall Floating Shelves with Coffee Bean Jars, Mugs & Trailing Ivy!
    for sz in (1.46, 1.98):
        sc.add_box("cafe_shelves", x1 - 0.34, x1, 0.65, 2.65, sz, sz + 0.08, {"top": (182, 136, 90), "left": (146, 106, 68), "default": (146, 106, 68)})
    for jy in (0.95, 1.38, 1.82):
        sc.add_cylinder("cafe_shelves", x1 - 0.18, jy, 2.06, 2.34, 0.09, 0.09, (162, 112, 72), (214, 176, 126), segs=8)
    for my, mc in [(1.05, (238, 232, 220)), (1.48, (124, 168, 148)), (1.92, (214, 116, 88))]:
        sc.add_cylinder("cafe_shelves", x1 - 0.18, my, 1.54, 1.72, 0.07, 0.07, mc, mc, segs=8)
    # Trailing green ivy on the right shelves!
    for vy, vz in [(2.32, 2.16), (2.36, 1.88), (2.32, 1.62), (2.38, 1.36)]:
        sc.add_ellipsoid("cafe_shelves", x1 - 0.24, vy, vz, 0.12, 0.14, 0.12, (74, 142, 82), (112, 180, 108), half_only=False, segs=8)

    # 3. Y-SORTED MODULAR CAFÉ PROPS
    # A) Built-In Sage-Green Cushioned Booth Bench along Left Wall (X -3.66..-2.90, Y 0.35..2.42)
    sc.add_box("booth_bench", x0 + 0.04, x0 + 0.76, 0.35, 2.40, 0.0, 0.44, {"right": (146, 104, 66), "front": (132, 92, 58), "top": (124, 152, 118), "default": (138, 98, 62)})
    sc.add_box("booth_bench", x0 + 0.04, x0 + 0.28, 0.35, 2.40, 0.44, 1.12, {"right": (134, 162, 126), "top": (154, 180, 144), "front": (108, 134, 102), "default": (118, 144, 112)})
    sc.add_shadow("booth_bench", x0 + 0.44, 1.38, 0.44, 1.08, 105)
    sc.set_collider("booth_bench", x0, x0 + 0.80, 0.32, 2.44)

    # B) Two Booth Café Tables + Daisy Vases + Wooden Chairs!
    for tid, ty0, ty1 in [("booth_tbl_back", 0.52, 1.24), ("booth_tbl_front", 1.56, 2.28)]:
        cy = 0.5 * (ty0 + ty1)
        sc.add_box(tid, -2.42, -2.26, cy - 0.08, cy + 0.08, 0.0, 0.68, {"default": (118, 82, 52)})
        sc.add_box(tid, -2.74, -1.94, ty0, ty1, 0.68, 0.78, {"top": (196, 150, 100), "front": (152, 110, 70), "default": (146, 104, 66)})
        # Cute daisy vase on each booth table
        sc.add_cylinder(tid, -2.34, cy, 0.78, 0.94, 0.05, 0.06, (192, 218, 222), (146, 186, 182), segs=8)
        sc.add_ellipsoid(tid, -2.34, cy, 1.00, 0.10, 0.09, 0.08, (88, 150, 86), (248, 246, 232), half_only=False, segs=8)
        # Chair facing booth on right side of table
        sc.add_box(tid, -1.86, -1.46, cy - 0.20, cy + 0.20, 0.0, 0.44, {"top": (124, 152, 118), "default": (138, 98, 62)})
        sc.add_box(tid, -1.54, -1.46, cy - 0.20, cy + 0.20, 0.44, 0.92, {"left": (152, 110, 70), "top": (182, 138, 92), "default": (132, 94, 60)})
        sc.add_shadow(tid, -2.14, cy + 0.04, 0.72, 0.42, 100)
        sc.set_collider(tid, -2.78, -1.44, ty0 - 0.02, ty1 + 0.04)

    # C) Tall Potted Fiddle-Leaf Fig Plant (between window lounge & barista bar!)
    sc.add_cylinder("cafe_plant", 0.68, 0.48, 0.0, 0.46, 0.16, 0.22, (196, 110, 78), (108, 70, 46), segs=10)
    sc.add_cylinder("cafe_plant", 0.68, 0.48, 0.46, 1.02, 0.04, 0.03, (112, 76, 48), (112, 76, 48), segs=6)
    sc.add_ellipsoid("cafe_plant", 0.68, 0.48, 1.18, 0.34, 0.30, 0.44, (74, 142, 82), (112, 182, 110), half_only=False, segs=10)
    sc.add_shadow("cafe_plant", 0.68, 0.52, 0.26, 0.20, 100)
    sc.set_collider("cafe_plant", 0.44, 0.92, 0.24, 0.72)

    # D) Center Round Wooden Bistro Table + 2 Chairs on Patterned Rug!
    sc.add_cylinder("bistro_table", -0.15, 3.36, 0.0, 0.68, 0.26, 0.08, (124, 86, 54), (146, 104, 66), segs=10)
    sc.add_cylinder("bistro_table", -0.15, 3.36, 0.68, 0.78, 0.52, 0.52, (152, 110, 70), (198, 152, 102), segs=14)
    sc.add_cylinder("bistro_table", -0.15, 3.36, 0.78, 0.96, 0.055, 0.065, (192, 218, 222), (146, 186, 182), segs=8)
    sc.add_ellipsoid("bistro_table", -0.15, 3.36, 1.02, 0.11, 0.10, 0.09, (88, 150, 86), (248, 246, 232), half_only=False, segs=8)
    sc.add_shadow("bistro_table", -0.15, 3.40, 0.58, 0.46, 105)
    sc.set_collider("bistro_table", -0.70, 0.40, 2.82, 3.90)

    # Left & Right Bistro Chairs
    sc.add_box("bistro_chair_l", -1.10, -0.68, 3.16, 3.56, 0.0, 0.44, {"top": (182, 138, 92), "default": (138, 98, 62)})
    sc.add_box("bistro_chair_l", -1.10, -1.02, 3.16, 3.56, 0.44, 0.94, {"right": (162, 118, 78), "top": (192, 148, 102), "default": (132, 94, 60)})
    sc.add_shadow("bistro_chair_l", -0.89, 3.38, 0.26, 0.22, 90)
    sc.set_collider("bistro_chair_l", -1.14, -0.66, 3.12, 3.60)

    sc.add_box("bistro_chair_r", 0.38, 0.80, 3.16, 3.56, 0.0, 0.44, {"top": (182, 138, 92), "default": (138, 98, 62)})
    sc.add_box("bistro_chair_r", 0.72, 0.80, 3.16, 3.56, 0.44, 0.94, {"left": (162, 118, 78), "top": (192, 148, 102), "default": (132, 94, 60)})
    sc.add_shadow("bistro_chair_r", 0.59, 3.38, 0.26, 0.22, 90)
    sc.set_collider("bistro_chair_r", 0.36, 0.84, 3.12, 3.60)

    # E) Barista Espresso Bar (Front Tiled Counter + Pastry Case + POS + Back Counter with Brass Espresso Machine!)
    # Front counter running parallel along X: 1.54..2.18, Y: 1.12..3.32
    sc.add_box("bar_front_counter", 1.24, 1.86, 1.14, 3.32, 0.0, 0.88, {"left": tex_bar_tiles(), "front": tex_bar_tiles(), "default": (224, 216, 200)})
    sc.add_box("bar_front_counter", 1.20, 1.90, 1.10, 3.36, 0.88, 0.96, {"top": (192, 146, 96), "left": (152, 110, 70), "front": (152, 110, 70), "default": (152, 110, 70)})
    # Glass Pastry Display Case stocked with golden croissants!
    sc.add_box("bar_front_counter", 1.28, 1.80, 2.02, 2.94, 0.96, 1.44, {"left": (212, 232, 236), "front": (198, 222, 228), "top": (228, 242, 246), "default": (182, 206, 214)})
    for py in (2.22, 2.48, 2.74):
        sc.add_ellipsoid("bar_front_counter", 1.54, py, 1.12, 0.16, 0.10, 0.08, (224, 156, 76), (242, 186, 104), half_only=False, segs=8)
    # Compact POS Register on front counter
    sc.add_box("bar_front_counter", 1.36, 1.74, 1.32, 1.72, 0.96, 1.24, {"left": (52, 58, 66), "front": (62, 68, 78), "top": (84, 92, 104), "default": (48, 54, 62)})
    sc.add_shadow("bar_front_counter", 1.55, 2.26, 0.42, 1.18, 110)
    sc.set_collider("bar_front_counter", 1.18, 1.94, 1.08, 3.40)

    # Back Bar Counter strictly parallel to right wall + Back-bar Espresso Machine!
    sc.add_box("bar_back_counter", 2.98, x1 - 0.02, 0.10, 3.22, 0.0, 0.88, {"left": (158, 114, 74), "front": (146, 104, 66), "default": (152, 110, 70)})
    sc.add_box("bar_back_counter", 2.94, x1 - 0.02, 0.08, 3.26, 0.88, 0.96, {"top": (204, 158, 106), "left": (158, 114, 74), "front": (158, 114, 74), "default": (158, 114, 74)})
    # Gleaming Brass Espresso Machine on back-bar facing the barista!
    sc.add_box("bar_back_counter", 2.98, 3.58, 0.42, 1.26, 0.96, 1.56, {"left": tex_espresso_front(), "front": (214, 176, 98), "top": (238, 212, 142), "default": (202, 166, 92)})
    # Coffee Grinder next to espresso machine
    sc.add_box("bar_back_counter", 3.12, 3.46, 1.52, 1.86, 0.96, 1.36, {"left": (168, 176, 184), "front": (148, 156, 166), "top": (196, 204, 212), "default": (156, 164, 174)})
    sc.add_shadow("bar_back_counter", 3.32, 1.68, 0.40, 1.62, 100)
    sc.set_collider("bar_back_counter", 2.92, x1, 0.06, 3.30)

    # F) Standalone Carryable Café Props!
    # 1) Steaming Latte Mug on the front counter (`cafe_latte`)
    sc.add_cylinder("cafe_latte", 1.44, 3.12, 0.96, 1.12, 0.075, 0.08, (242, 236, 224), (146, 102, 66), segs=10)
    # 2) Golden Croissant Plate on the center bistro table (`cafe_croissant`)
    sc.add_cylinder("cafe_croissant", 0.14, 3.42, 0.78, 0.82, 0.14, 0.15, (238, 234, 224), (246, 242, 234), segs=10)
    sc.add_ellipsoid("cafe_croissant", 0.14, 3.42, 0.87, 0.11, 0.08, 0.06, (224, 154, 74), (242, 186, 104), half_only=False, segs=8)

    return sc


def main():
    sc = build_cafe_3d()

    shell_c, shell_n, _ = sc.rasterize_objects(["shell"], add_selout=False)
    bg = np.full((H, W, 3), [22, 20, 24], dtype=np.uint8)
    mask_s = shell_c[:, :, 3] > 0
    shell_rgb = np.where(mask_s[:, :, None], shell_c[:, :, :3], bg)
    shell_n_rgb = np.where(mask_s[:, :, None], shell_n[:, :, :3], np.array([128, 128, 255], dtype=np.uint8))

    Image.fromarray(shell_rgb, "RGB").save(os.path.join(ROOMS_DIR, "shell_cafe.png"))
    Image.fromarray(shell_n_rgb, "RGB").save(os.path.join(ROOMS_DIR, "shell_cafe_n.png"))

    # Export Dynamic Day / Dusk / Night panoramic streetfront café window variants!
    for per in ("day", "dusk", "night"):
        sc_w = liv.Scene3D()
        sc_w.add_box("cafe_window", -2.92, 0.22, 0.0, 0.10, 1.02, 2.38, {"front": tex_cafe_window(period=per), "top": (154, 112, 72), "default": (142, 102, 64)})
        for px in (-2.62, 0.00):
            sc_w.add_cylinder("cafe_window", px, 0.18, 1.04, 1.24, 0.08, 0.10, (194, 108, 76), (112, 74, 48), segs=8)
            sc_w.add_ellipsoid("cafe_window", px, 0.18, 1.32, 0.14, 0.12, 0.14, (78, 146, 86), (116, 184, 112), half_only=False, segs=8)
        wc, _, _ = sc_w.rasterize_objects(["cafe_window"], add_selout=True)
        ys_w, xs_w = np.where(wc[:, :, 3] > 0)
        x0w, x1w, y0w, y1w = int(xs_w.min()), int(xs_w.max()) + 1, int(ys_w.min()), int(ys_w.max()) + 1
        Image.fromarray(wc[y0w:y1w, x0w:x1w], "RGBA").save(os.path.join(PROPS_DIR, f"cafe_window_{per}.png"))

    prop_specs = [
        ("cafe_rug", "floor", 0.0),
        ("cafe_mat", "floor", 0.0),
        ("cafe_door", "wall", 0.0),
        ("cafe_window", "wall", 0.0),
        ("cafe_chalkboard", "wall", 0.0),
        ("cafe_shelves", "wall", 0.0),
        ("cafe_plant", "prop", 0.56),
        ("booth_tbl_back", "prop", 1.26),
        ("booth_tbl_front", "prop", 2.30),
        ("booth_bench", "prop", 2.42),
        ("bar_back_counter", "prop", 3.26),
        ("bar_front_counter", "prop", 3.36),
        ("bistro_chair_l", "prop", 3.58),
        ("bistro_chair_r", "prop", 3.58),
        ("bistro_table", "prop", 3.88),
        ("cafe_latte", "carryable", 3.38),
        ("cafe_croissant", "carryable", 3.90),
        ("pendant_lights", "prop", 4.60),  # hanging high overhead!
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
        "barista": (1.15, 2.25, 0.0),
        "counter": (1.15, 2.25, 0.0),
        "lamp": (1.18, 1.85, 0.0),
        "table": (-0.15, 2.55, 0.0),
        "door_out": (ROOM_X0 + 0.45, 3.25, 0.0),
    }
    interactables_640 = {k: {"x": liv.project_640(v)[0], "y": liv.project_640(v)[1]} for k, v in interact_3d.items()}

    surfaces_640 = [
        {"id": "bar_counter", "x": liv.project_640((1.72, 3.12, 0.98))[0], "y": liv.project_640((1.72, 3.12, 0.98))[1], "reach_x": liv.project_640((1.18, 3.12, 0.0))[0], "reach_y": liv.project_640((1.18, 3.12, 0.0))[1], "depth_y": liv.project_640((1.72, 3.38, 0.0))[1] + 2},
        {"id": "bistro_table", "x": liv.project_640((0.14, 3.42, 0.80))[0], "y": liv.project_640((0.14, 3.42, 0.80))[1], "reach_x": liv.project_640((-0.15, 2.65, 0.0))[0], "reach_y": liv.project_640((-0.15, 2.65, 0.0))[1], "depth_y": liv.project_640((0.14, 3.90, 0.0))[1] + 2},
    ]

    ambient_anchors_640 = {
        "kettle_steam": {"x": liv.project_640((3.18, 0.85, 1.56))[0], "y": liv.project_640((3.18, 0.85, 1.56))[1]},
        "window_center": {"x": liv.project_640((-1.35, 0.15, 1.65))[0], "y": liv.project_640((-1.35, 0.15, 1.65))[1]},
    }

    smart_3d = [
        ("cafe_t1", (-1.10, 1.15, 0.0), "☕", "hunger", 6.5),
        ("cafe_t2", (-1.10, 2.15, 0.0), "☕", "energy", 6.5),
        ("cafe_cnt", (1.15, 2.25, 0.0), "🥐", "hunger", 4.5),
        ("cafe_t3", (-0.15, 2.60, 0.0), "📖", "curiosity", 6.0),
    ]
    smart_640 = [{"id": sid, "x": liv.project_640(pt3)[0], "y": liv.project_640(pt3)[1], "icon": ic, "advertises": adv, "duration": dur} for sid, pt3, ic, adv, dur in smart_3d]
    spawn_640 = liv.project_640((-2.15, 3.35, 0.0))

    # Dynamic Lights (Panoramic Window Sun + Warm Brass Bar Pendants + Back-Bar Espresso Glow!)
    light_defs_3d = [
        ("window_sun", (-1.35, 0.25, 1.65), 235, "#FFF2D6", "#FF9E58", "#6484C8", 0.44, 0.56, 0.24, False),
        ("floor_lamp", (1.85, 1.85, 1.75), 215, "#FFCF78", "#FFB454", "#FFA842", 0.78, 0.96, 1.18, False),
        ("kitchen_light", (3.10, 1.40, 1.65), 185, "#FFE6A8", "#FFD084", "#FFC266", 0.68, 0.86, 1.05, False),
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
        "room_id": "cafe",
        "shell": "shell_cafe",
        "width": W,
        "height": H,
        "spawn_640": {"x": spawn_640[0], "y": spawn_640[1]},
        "walk_trapezoid": walk_trapezoid,
        "colliders_640": colliders_640,
        "interactables_640": interactables_640,
        "surfaces_640": surfaces_640,
        "ambient_anchors_640": ambient_anchors_640,
        "smart_objects_640": smart_640,
        "props": layout_props,
        "lights": lights_json,
    }
    with open(os.path.join(ROOMS_DIR, "cafe_layout.json"), "w") as f:
        json.dump(layout, f, indent=2)

    # Render Day & Night visual verification preview!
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

    p_feet = liv.project_pt((-0.15, 2.25, 0.0))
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
    ambient = np.array([0.28, 0.30, 0.42], dtype=np.float32)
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
    # Overlay crisp self-illuminated night window in preview!
    nw = Image.open(os.path.join(PROPS_DIR, "cafe_window_night.png")).convert("RGBA")
    win_p = next(p for p in layout_props if p["id"] == "cafe_window")
    rn_rgba = room_night.convert("RGBA")
    rn_rgba.alpha_composite(nw, (win_p["x"], win_p["y"]))
    room_night = rn_rgba.convert("RGB")

    stacked = Image.new("RGB", (W * 2, H * 2 * 2 + 12), (18, 16, 20))
    stacked.paste(full_c.convert("RGB").resize((W * 2, H * 2), Image.Resampling.NEAREST), (0, 0))
    stacked.paste(room_night.resize((W * 2, H * 2), Image.Resampling.NEAREST), (0, H * 2 + 12))
    out_preview = os.path.join(OUT_DIR, "modular_cafe_3d_pixel_2x.png")
    stacked.save(out_preview)
    print(f"BUILT CAFE 3D MODULAR OK: {out_preview} | {len(colliders_640)} colliders | spawn={spawn_640}")


if __name__ == "__main__":
    main()
