#!/usr/bin/env python3
"""
MYGAL — 3D-Projected Modular Pixel-Art Builder for Fast-Food Diner (fast_food_diner).
Matches the approved retro diner concept (watermarked_img_14872615614162099841.jpg) & shares
the exact Dollhouse 3/4 camera, pixel density (480x270), selout outlines, floor contact shadows,
exact 3D tangent-space Normal Maps (_n.png), dynamic Day/Dusk/Night panoramic diner window with
red-and-cream striped valance, classic Jukebox, red-vinyl booths with cream stripes, red-and-chrome
service counter + 3 swivel stools, stainless kitchen line (soda fountain, flat-top grill, heat-lamp
shelf), two red/cream enamel pendant lamps, and carryable burger-and-fries tray & milkshake!
"""
import json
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
# Retro Diner Pixel-Art Textures
# =========================================================================
def tex_wall_diner(w=160, h=72, is_back=False):
    # Warm butter-cream upper wall + cherry-red/chrome accent rail + honey-oak wainscoting!
    arr = np.zeros((h, w, 3), dtype=np.uint8)
    arr[:, :] = (247, 235, 206)
    for i in range(5):
        fac = 0.92 + 0.08 * (i / 5.0)
        arr[i, :] = (arr[i, :] * fac).astype(np.uint8)
    wy0 = int(h * 0.62)
    arr[wy0 - 3:wy0 - 1, :] = (196, 54, 52)   # cherry-red diner stripe
    arr[wy0 - 1, :] = (224, 232, 238)         # brushed chrome strip
    arr[wy0:, :] = (176, 128, 76)
    arr[wy0:wy0 + 2, :] = (206, 158, 102)
    arr[wy0 + 2, :] = (118, 82, 46)
    for x in range(0, w, 8):
        arr[wy0 + 3:, x] = (142, 98, 56)
    arr[h - 4:, :] = (128, 88, 50)
    if is_back:
        for i in range(6):
            fac = 0.88 + 0.12 * (i / 6.0)
            arr[:, i] = (arr[:, i] * fac).astype(np.uint8)
            arr[:, w - 1 - i] = (arr[:, w - 1 - i] * fac).astype(np.uint8)
    return arr


def tex_diner_tiles(w=224, h=144):
    # Classic retro mint-teal & butter-cream checkered diner tile floor!
    arr = np.zeros((h, w, 3), dtype=np.uint8)
    tile = 16
    for y in range(h):
        for x in range(w):
            tx, ty = x // tile, y // tile
            if x % tile == 0 or y % tile == 0:
                arr[y, x] = (170, 184, 174)
            else:
                arr[y, x] = (244, 238, 214) if (tx + ty) % 2 == 0 else (134, 194, 174)
    for i in range(7):
        fac = 0.86 + 0.14 * (i / 7.0)
        arr[i, :] = (arr[i, :] * fac).astype(np.uint8)
        arr[:, i] = (arr[:, i] * fac).astype(np.uint8)
        arr[:, w - 1 - i] = (arr[:, w - 1 - i] * fac).astype(np.uint8)
    return arr


def tex_diner_window(w=128, h=64, period="day"):
    # Panoramic diner window with chrome frame, green street trees, city skyline + red/cream striped valance!
    arr = liv.tex_window(w=w, h=h, period=period, frame_col=(184, 192, 198))
    t_main = (106, 168, 88) if period == "day" else ((218, 138, 68) if period == "dusk" else (32, 52, 62))
    t_hi = (146, 204, 114) if period == "day" else ((246, 184, 98) if period == "dusk" else (48, 72, 86))
    for cx, cy, r in [(14, 24, 11), (25, 20, 9), (w - 15, 24, 11), (w - 26, 20, 9)]:
        for dy in range(-r, r + 1):
            for dx in range(-r, r + 1):
                if dx * dx + dy * dy <= r * r:
                    px, py = cx + dx, cy + dy
                    if 4 <= px < w - 4 and 11 <= py < h - 4:
                        arr[py, px] = t_hi if (dy < -2 and dx < 3) else t_main
    # Retro red-and-cream striped valance across top of window
    aw_red = (196, 52, 50) if period == "day" else ((176, 48, 46) if period == "dusk" else (112, 34, 38))
    aw_crm = (246, 236, 214) if period == "day" else ((232, 204, 174) if period == "dusk" else (136, 132, 138))
    stripe_w = 8
    for py in range(3, 12):
        for px in range(3, w - 3):
            is_red = ((px - 3) // stripe_w) % 2 == 0
            c = aw_red if is_red else aw_crm
            if py == 11:
                c = tuple(int(v * 0.72) for v in c)
            arr[py, px] = c
    arr[0:3, :] = (182, 190, 196)
    arr[h - 3:h, :] = (164, 172, 178)
    arr[:, 0:3] = (182, 190, 196)
    arr[:, w - 3:w] = (182, 190, 196)
    arr[12:h - 3, w // 3 - 1:w // 3 + 1] = (176, 184, 190)
    arr[12:h - 3, 2 * w // 3 - 1:2 * w // 3 + 1] = (176, 184, 190)
    return arr


def tex_diner_menu(w=96, h=42):
    # Glowing warm backlit fast-food menu board with burger, fries & hotdog pixel icons!
    arr = np.zeros((h, w, 3), dtype=np.uint8)
    arr[:, :] = (128, 72, 44)
    arr[2:h - 2, 2:w - 2] = (252, 240, 206)
    arr[2:h - 2, 2] = (184, 146, 98)
    arr[2, 2:w - 2] = (184, 146, 98)
    # Mini Burger icon
    arr[7:10, 9:20] = (224, 146, 58)
    arr[10:12, 9:20] = (92, 168, 76)
    arr[12:14, 9:20] = (122, 62, 38)
    arr[14:16, 9:20] = (232, 168, 72)
    # Mini Fries icon
    arr[6:12, 36:44] = (244, 200, 62)
    arr[11:17, 35:45] = (204, 48, 46)
    # Red "MENU" header bar
    arr[6:10, 60:86] = (198, 48, 46)
    for col_x0, col_x1 in [(7, 28), (33, 54), (59, 88)]:
        for row_y in [20, 25, 30, 35]:
            arr[row_y:row_y + 2, col_x0:col_x1 - 5] = (96, 68, 48)
            arr[row_y:row_y + 2, col_x1 - 3:col_x1] = (196, 64, 52)
    return arr


def tex_diner_door(w=48, h=86):
    # Brushed chrome-framed glass diner door with daylight panes + "DINER" sign!
    arr = np.zeros((h, w, 3), dtype=np.uint8)
    arr[:, :] = (186, 194, 200)
    arr[1:h - 1, 1:w - 1] = (204, 212, 218)
    arr[4:h - 4, 4:w - 4] = (176, 184, 190)
    arr[7:48, 7:w - 7] = (182, 216, 236)
    for y in range(7, 48):
        for x in range(7, w - 7):
            if (x + y) % 15 in (0, 1):
                arr[y, x] = (224, 242, 252)
    arr[54:h - 8, 7:w - 7] = (168, 202, 224)
    arr[48:54, 4:w - 4] = (226, 232, 238)
    arr[51:53, 6:w - 6] = (138, 146, 154)
    arr[20:32, 13:w - 13] = (248, 244, 232)
    arr[20, 13:w - 13] = (196, 52, 50)
    arr[31, 13:w - 13] = (196, 52, 50)
    arr[25:27, 17:w - 17] = (196, 52, 50)
    return arr


def tex_diner_counter_front(w=112, h=40):
    # Iconic cherry-red diner counter panel with double gleaming chrome trim strips!
    arr = np.zeros((h, w, 3), dtype=np.uint8)
    arr[:, :] = (188, 46, 48)
    arr[0:3, :] = (224, 230, 236)
    arr[3, :] = (136, 144, 152)
    arr[10:12, :] = (232, 238, 242)
    arr[14:16, :] = (218, 224, 230)
    for x in range(0, w, 28):
        arr[4:h - 5, x] = (146, 34, 36)
    arr[h - 5:, :] = (82, 88, 96)
    arr[h - 5, :] = (148, 156, 164)
    return arr


def tex_jukebox_front(w=36, h=56):
    # Classic retro arched jukebox front with glowing amber tubes, display & speaker!
    arr = np.zeros((h, w, 3), dtype=np.uint8)
    arr[:, :] = (128, 72, 40)
    arr[6:h - 8, 2:5] = (252, 204, 96)
    arr[6:h - 8, w - 5:w - 2] = (252, 204, 96)
    arr[3:9, 6:w - 6] = (238, 114, 68)
    arr[5:8, 9:w - 9] = (254, 224, 134)
    arr[12:24, 7:w - 7] = (248, 238, 202)
    for ry in (15, 18, 21):
        arr[ry, 9:w - 9] = (122, 84, 56)
    arr[25:29, 6:w - 6] = (204, 212, 218)
    arr[32:h - 6, 8:w - 8] = (228, 204, 154)
    for gx in range(10, w - 8, 4):
        arr[32:h - 6, gx] = (128, 86, 52)
    arr[h - 5:, :] = (92, 52, 32)
    return arr


def tex_booth_vinyl(w=48, h=32):
    # Cherry-red pleated diner vinyl with crisp butter-cream center stripe!
    arr = np.zeros((h, w, 3), dtype=np.uint8)
    arr[:, :] = (192, 46, 48)
    c0, c1 = int(w * 0.36), int(w * 0.64)
    arr[:, c0:c1] = (242, 228, 198)
    for x in range(4, w, 6):
        arr[:, x] = (arr[:, x] * 0.84).astype(np.uint8)
    arr[0:3, :] = np.clip(arr[0:3, :] * 1.12, 0, 255).astype(np.uint8)
    return arr


def add_diner_stool(sc, obj_id, cx, cy):
    sc.add_cylinder(obj_id, cx, cy, 0.0, 0.04, 0.14, 0.14, (148, 156, 164), (186, 194, 202), segs=10)
    sc.add_cylinder(obj_id, cx, cy, 0.04, 0.56, 0.035, 0.035, (176, 184, 192), (206, 214, 222), segs=8)
    sc.add_cylinder(obj_id, cx, cy, 0.20, 0.24, 0.11, 0.11, (172, 180, 188), (204, 212, 220), segs=10)
    sc.add_cylinder(obj_id, cx, cy, 0.54, 0.59, 0.18, 0.18, (186, 194, 202), (222, 230, 236), segs=12)
    sc.add_cylinder(obj_id, cx, cy, 0.59, 0.70, 0.175, 0.17, (168, 36, 38), (204, 52, 54), segs=12)


# =========================================================================
# Assemble Complete 3D Fast-Food Diner Scene
# =========================================================================
def build_diner_3d():
    sc = liv.Scene3D()
    x0, x1, y0, y1, z1 = ROOM_X0, ROOM_X1, ROOM_Y0, ROOM_Y1, ROOM_Z1

    # 1. ROOM SHELL (Full Mint-Teal & Butter-Cream Checkered Floor + Retro Diner Walls!)
    sc.add_quad("shell", (x0, y0, 0.0), (x1, y0, 0.0), (x1, y1, 0.0), (x0, y1, 0.0), tex_diner_tiles())
    t_wall_b = tex_wall_diner(is_back=True)
    t_wall_s = tex_wall_diner(is_back=False)
    sc.add_quad("shell", (x0, y0, z1), (x1, y0, z1), (x1, y0, 0.0), (x0, y0, 0.0), t_wall_b)
    sc.add_quad("shell", (x0, y1, z1), (x0, y0, z1), (x0, y0, 0.0), (x0, y1, 0.0), t_wall_s)
    sc.add_quad("shell", (x1, y0, z1), (x1, y1, z1), (x1, y1, 0.0), (x1, y0, 0.0), t_wall_s)

    rim_top, rim_front = (172, 134, 92), (124, 94, 62)
    sc.add_box("shell", x0 - 0.18, x1 + 0.18, -0.18, 0.0, z1, z1 + 0.10, {"top": rim_top, "front": rim_front, "default": rim_front})
    sc.add_box("shell", x0 - 0.18, x0, 0.0, y1 + 0.16, 0.0, z1 + 0.10, {"top": rim_top, "front": rim_front, "skip": ("right",), "default": rim_front})
    sc.add_box("shell", x1, x1 + 0.18, 0.0, y1 + 0.16, 0.0, z1 + 0.10, {"top": rim_top, "front": rim_front, "skip": ("left",), "default": rim_front})

    # 2. FLOOR & WALL PROPS
    sc.add_box("diner_mat", x0 + 0.08, x0 + 0.80, 2.90, 3.92, 0.012, 0.036, {"top": (182, 138, 92), "default": (136, 98, 64)})
    sc.add_box("diner_door", x0, x0 + 0.07, 2.86, 3.96, 0.0, 2.24, {"right": tex_diner_door(), "top": (186, 194, 200), "default": (162, 170, 178)})
    sc.add_box("diner_window", -3.05, 0.10, 0.0, 0.10, 1.02, 2.38, {"front": tex_diner_window(period="day"), "top": (184, 192, 198), "default": (162, 170, 178)})
    sc.add_box("diner_menu_board", 1.48, 3.32, 0.0, 0.07, 1.60, 2.40, {"front": tex_diner_menu(), "default": (128, 72, 44)})

    # Overhead Red-and-Cream Enamel Dome Pendant Lamps over the service counter!
    for lx, ly in [(1.62, 1.62), (1.62, 2.76)]:
        sc.add_cylinder("diner_pendants", lx, ly, 2.08, 2.70, 0.022, 0.022, (168, 176, 184), (204, 212, 220), segs=6)
        sc.add_cylinder("diner_pendants", lx, ly, 1.92, 2.00, 0.22, 0.21, (226, 212, 172), (248, 236, 198), segs=12)
        sc.add_cylinder("diner_pendants", lx, ly, 1.99, 2.12, 0.20, 0.09, (176, 38, 40), (206, 52, 52), segs=12)

    # 3. Y-SORTED MODULAR DINER PROPS
    # A) Potted Diner Plant (Back-Center-Left, right beside window!)
    sc.add_cylinder("diner_plant", 0.42, 0.44, 0.0, 0.44, 0.16, 0.21, (194, 108, 74), (108, 70, 46), segs=10)
    sc.add_cylinder("diner_plant", 0.42, 0.44, 0.44, 0.94, 0.04, 0.035, (112, 76, 48), (112, 76, 48), segs=6)
    sc.add_ellipsoid("diner_plant", 0.42, 0.44, 1.10, 0.30, 0.26, 0.36, (72, 144, 78), (112, 184, 104), half_only=False, segs=10)
    sc.add_shadow("diner_plant", 0.42, 0.48, 0.24, 0.18, 95)
    sc.set_collider("diner_plant", 0.20, 0.64, 0.22, 0.66)

    # B) Classic Retro Arched Jukebox (Back-Center-Right!)
    sc.add_box("diner_jukebox", 0.78, 1.38, 0.14, 0.66, 0.0, 1.24, {"front": tex_jukebox_front(), "top": (196, 104, 58), "default": (122, 68, 38)})
    sc.add_box("diner_jukebox", 0.84, 1.32, 0.16, 0.64, 1.24, 1.40, {"front": (244, 186, 86), "top": (250, 212, 118), "default": (198, 98, 52)})
    sc.add_shadow("diner_jukebox", 1.08, 0.44, 0.36, 0.28, 105)
    sc.set_collider("diner_jukebox", 0.74, 1.42, 0.12, 0.70)

    # C) Two Iconic Cherry-Red Vinyl Diner Booths along Left Wall (with cream stripes, Formica tables, ketchup/mustard & fries!)
    vinyl = tex_booth_vinyl()
    for bid, y_mid, has_back in [("diner_booth_back", 0.92, True), ("diner_booth_front", 2.12, False)]:
        bx0, bx1 = x0 + 0.04, -1.84
        if has_back:
            by0, by1 = y_mid - 0.56, y_mid - 0.22
            sc.add_box(bid, bx0, bx1 - 0.10, by0, by1, 0.0, 0.42, {"default": (106, 66, 46)})
            sc.add_box(bid, bx0, bx1 - 0.08, by0 + 0.02, by1 + 0.02, 0.42, 0.52, {"top": (200, 50, 52), "default": (164, 36, 38)})
            sc.add_box(bid, bx0, bx1 - 0.08, by0, by0 + 0.14, 0.52, 1.04, {"front": vinyl, "top": (208, 56, 56), "default": (164, 36, 38)})
        fy0, fy1 = y_mid + 0.22, y_mid + 0.56
        sc.add_box(bid, bx0, bx1 - 0.10, fy0, fy1, 0.0, 0.42, {"default": (106, 66, 46)})
        sc.add_box(bid, bx0, bx1 - 0.08, fy0 - 0.02, fy1 - 0.02, 0.42, 0.52, {"top": (200, 50, 52), "default": (164, 36, 38)})
        sc.add_box(bid, bx0, bx1 - 0.08, fy1 - 0.14, fy1, 0.52, 1.04, {"front": vinyl, "top": (208, 56, 56), "default": (164, 36, 38)})
        # Chrome-edged Formica table in between
        tx0, tx1 = bx0 + 0.10, bx1 + 0.06
        ty0, ty1 = y_mid - 0.22, y_mid + 0.22
        sc.add_box(bid, 0.5 * (tx0 + tx1) - 0.06, 0.5 * (tx0 + tx1) + 0.06, y_mid - 0.06, y_mid + 0.06, 0.0, 0.72, {"default": (166, 174, 182)})
        sc.add_box(bid, tx0, tx1, ty0, ty1, 0.70, 0.78, {"top": (228, 232, 236), "front": (184, 192, 198), "right": (184, 192, 198), "default": (176, 184, 190)})
        # Ketchup (red) & Mustard (yellow) squeeze bottles + red fries basket!
        sc.add_cylinder(bid, tx0 + 0.20, y_mid - 0.06, 0.78, 0.98, 0.045, 0.04, (196, 42, 42), (218, 56, 54), segs=8)
        sc.add_cylinder(bid, tx0 + 0.34, y_mid - 0.06, 0.78, 0.97, 0.045, 0.04, (226, 184, 42), (246, 208, 62), segs=8)
        sc.add_box(bid, tx0 + 0.68, tx0 + 1.04, y_mid - 0.11, y_mid + 0.11, 0.78, 0.87, {"default": (200, 48, 46)})
        sc.add_box(bid, tx0 + 0.72, tx0 + 1.00, y_mid - 0.08, y_mid + 0.08, 0.87, 0.94, {"top": (246, 204, 68), "default": (224, 176, 52)})
        sc.add_shadow(bid, 0.5 * (bx0 + bx1), y_mid + 0.04, 0.98, 0.62, 100)
        sc.set_collider(bid, bx0, bx1 + 0.10, y_mid - 0.56 if has_back else y_mid - 0.24, y_mid + 0.58)

    # D) Stainless-Steel Back Kitchen Line along Right Wall: Soda Fountain + Flat-Top Grill + Warm Heat-Lamp Shelf!
    kx0, kx1 = x1 - 0.78, x1 - 0.04
    sc.add_box("diner_kitchen_line", kx0, kx1, 0.48, 3.40, 0.0, 0.94, {"left": (176, 186, 192), "front": (146, 156, 164), "top": (214, 222, 228), "default": (162, 172, 178)})
    # Soda Fountain (North end)
    sc.add_box("diner_kitchen_line", kx0 + 0.10, kx1 - 0.06, 0.62, 1.24, 0.94, 1.62, {"left": (62, 74, 92), "front": (52, 62, 78), "top": (88, 102, 122), "default": (58, 70, 88)})
    sc.add_box("diner_kitchen_line", kx0 + 0.06, kx0 + 0.14, 0.68, 1.18, 1.36, 1.56, {"left": (208, 52, 52), "default": (176, 42, 42)})
    for ny in (0.76, 0.92, 1.08):
        sc.add_box("diner_kitchen_line", kx0 + 0.02, kx0 + 0.10, ny, ny + 0.06, 1.18, 1.30, {"default": (222, 230, 236)})
    # Flat-Top Burger Grill (Middle)
    sc.add_box("diner_kitchen_line", kx0 + 0.04, kx1 - 0.04, 1.36, 2.26, 0.94, 1.14, {"top": (84, 88, 94), "left": (148, 156, 164), "default": (132, 140, 148)})
    for py in (1.58, 1.82, 2.06):
        sc.add_cylinder("diner_kitchen_line", kx0 + 0.36, py, 1.14, 1.19, 0.075, 0.075, (96, 48, 28), (124, 64, 38), segs=8)
    # Glowing Warm Heat-Lamp Pass-Through Shelf (South end)
    sc.add_box("diner_kitchen_line", kx0 + 0.04, kx1 - 0.04, 2.40, 3.32, 0.94, 1.05, {"top": (252, 214, 126), "left": (236, 186, 98), "default": (182, 190, 196)})
    sc.add_box("diner_kitchen_line", kx0 + 0.04, kx1 - 0.04, 2.40, 2.48, 1.05, 1.60, {"default": (176, 184, 192)})
    sc.add_box("diner_kitchen_line", kx0 + 0.04, kx1 - 0.04, 3.24, 3.32, 1.05, 1.60, {"default": (176, 184, 192)})
    sc.add_box("diner_kitchen_line", kx0, kx1, 2.38, 3.34, 1.56, 1.72, {"top": (218, 226, 232), "left": (182, 190, 196), "front": (162, 170, 178), "default": (182, 190, 196)})
    sc.add_shadow("diner_kitchen_line", 0.5 * (kx0 + kx1), 1.96, 0.50, 1.52, 105)
    sc.set_collider("diner_kitchen_line", kx0 - 0.04, x1, 0.44, 3.44)

    # E) Iconic Cherry-Red & Chrome Service Counter + Cash Register + 3 Red Chrome Bar Stools!
    cx0, cx1 = 1.34, 1.98
    sc.add_box("diner_front_counter", cx0, cx1, 1.12, 3.44, 0.0, 0.94, {"left": tex_diner_counter_front(), "front": tex_diner_counter_front(), "top": (226, 232, 238), "default": (164, 38, 40)})
    sc.add_box("diner_front_counter", cx0 - 0.05, cx1 + 0.04, 1.08, 3.48, 0.94, 1.02, {"top": (232, 238, 242), "left": (188, 196, 204), "front": (176, 184, 192), "default": (196, 204, 210)})
    # Retro cash register at North end of counter
    sc.add_box("diner_front_counter", cx0 + 0.08, cx1 - 0.06, 1.24, 1.66, 1.02, 1.24, {"top": (218, 210, 192), "left": (196, 188, 170), "default": (184, 176, 158)})
    sc.add_box("diner_front_counter", cx0 + 0.12, cx1 - 0.10, 1.28, 1.54, 1.24, 1.44, {"left": (62, 74, 72), "top": (204, 196, 178), "default": (178, 170, 154)})
    # 3 classic red-top chrome bar stools right in front!
    for sy in (1.58, 2.30, 3.02):
        add_diner_stool(sc, "diner_front_counter", 0.98, sy)
    sc.add_shadow("diner_front_counter", 1.48, 2.30, 0.68, 1.24, 110)
    sc.set_collider("diner_front_counter", 0.78, 2.02, 1.08, 3.50)

    # F) Compact Round Chrome Diner Table + 2 Red Stools in South-Center (leaving huge open center aisle!)
    tx, ty = -0.22, 3.46
    sc.add_cylinder("diner_center_table", tx, ty, 0.0, 0.05, 0.20, 0.20, (148, 156, 164), (186, 194, 202), segs=10)
    sc.add_cylinder("diner_center_table", tx, ty, 0.05, 0.72, 0.045, 0.045, (176, 184, 192), (206, 214, 222), segs=8)
    sc.add_cylinder("diner_center_table", tx, ty, 0.72, 0.80, 0.42, 0.42, (184, 192, 200), (232, 236, 240), segs=14)
    add_diner_stool(sc, "diner_center_table", tx - 0.64, ty + 0.06)
    add_diner_stool(sc, "diner_center_table", tx + 0.64, ty + 0.06)
    sc.add_shadow("diner_center_table", tx, ty + 0.04, 0.84, 0.42, 100)
    sc.set_collider("diner_center_table", tx - 0.86, tx + 0.86, ty - 0.42, ty + 0.44)

    # G) CARRYABLE PROPS: Red Burger-and-Fries Tray & Tall Frosted Milkshake on the Service Counter!
    bx, by, bz = 1.66, 2.15, 1.02
    sc.add_box("diner_burger", bx - 0.16, bx + 0.16, by - 0.13, by + 0.13, bz, bz + 0.04, {"top": (210, 52, 50), "default": (172, 38, 38)})
    sc.add_cylinder("diner_burger", bx - 0.06, by, bz + 0.04, bz + 0.08, 0.075, 0.075, (206, 144, 58), (232, 168, 72), segs=8)
    sc.add_cylinder("diner_burger", bx - 0.06, by, bz + 0.08, bz + 0.12, 0.078, 0.078, (96, 46, 26), (118, 58, 34), segs=8)
    sc.add_cylinder("diner_burger", bx - 0.06, by, bz + 0.12, bz + 0.14, 0.080, 0.080, (74, 148, 60), (98, 178, 80), segs=8)
    sc.add_ellipsoid("diner_burger", bx - 0.06, by, bz + 0.16, 0.076, 0.076, 0.055, (224, 146, 56), (242, 178, 82), half_only=False, segs=8)
    sc.add_box("diner_burger", bx + 0.03, bx + 0.13, by - 0.05, by + 0.05, bz + 0.04, bz + 0.14, {"default": (198, 46, 46)})
    sc.add_box("diner_burger", bx + 0.04, bx + 0.12, by - 0.04, by + 0.04, bz + 0.13, bz + 0.21, {"top": (248, 208, 72), "default": (232, 184, 52)})

    sx, sy, sz = 1.66, 2.86, 1.02
    sc.add_cylinder("diner_shake", sx, sy, sz, sz + 0.04, 0.07, 0.07, (176, 186, 194), (206, 214, 222), segs=8)
    sc.add_cylinder("diner_shake", sx, sy, sz + 0.04, sz + 0.22, 0.068, 0.075, (236, 214, 206), (252, 240, 232), segs=8)
    sc.add_ellipsoid("diner_shake", sx, sy, sz + 0.24, 0.072, 0.072, 0.055, (246, 238, 228), (255, 250, 244), half_only=False, segs=8)
    sc.add_ellipsoid("diner_shake", sx, sy, sz + 0.30, 0.030, 0.030, 0.030, (206, 36, 44), (236, 62, 68), half_only=False, segs=6)
    sc.add_cylinder("diner_shake", sx + 0.03, sy - 0.02, sz + 0.24, sz + 0.36, 0.012, 0.012, (216, 52, 54), (242, 82, 82), segs=6)

    return sc


def main():
    os.makedirs(PROPS_DIR, exist_ok=True)
    os.makedirs(ROOMS_DIR, exist_ok=True)
    os.makedirs(OUT_DIR, exist_ok=True)

    sc = build_diner_3d()

    shell_c, shell_n, _ = sc.rasterize_objects(["shell"], add_selout=False)
    bg = np.full((H, W, 3), [22, 20, 24], dtype=np.uint8)
    mask_s = shell_c[:, :, 3] > 0
    shell_rgb = np.where(mask_s[:, :, None], shell_c[:, :, :3], bg)
    shell_n_rgb = np.where(mask_s[:, :, None], shell_n[:, :, :3], np.array([128, 128, 255], dtype=np.uint8))

    Image.fromarray(shell_rgb, "RGB").save(os.path.join(ROOMS_DIR, "shell_fast_food_diner.png"))
    Image.fromarray(shell_n_rgb, "RGB").save(os.path.join(ROOMS_DIR, "shell_fast_food_diner_n.png"))

    # Export Dynamic Day / Dusk / Night panoramic diner window variants!
    for per in ("day", "dusk", "night"):
        sc_w = liv.Scene3D()
        sc_w.add_box("diner_window", -3.05, 0.10, 0.0, 0.10, 1.02, 2.38, {"front": tex_diner_window(period=per), "top": (184, 192, 198), "default": (162, 170, 178)})
        wc, _, _ = sc_w.rasterize_objects(["diner_window"], add_selout=True)
        ys_w, xs_w = np.where(wc[:, :, 3] > 0)
        x0w, x1w, y0w, y1w = int(xs_w.min()), int(xs_w.max()) + 1, int(ys_w.min()), int(ys_w.max()) + 1
        Image.fromarray(wc[y0w:y1w, x0w:x1w], "RGBA").save(os.path.join(PROPS_DIR, f"diner_window_{per}.png"))

    prop_specs = [
        ("diner_mat", "floor", 0.0),
        ("diner_door", "wall", 0.0),
        ("diner_window", "wall", 0.0),
        ("diner_menu_board", "wall", 0.0),
        ("diner_plant", "prop", 0.62),
        ("diner_jukebox", "prop", 0.68),
        ("diner_booth_back", "prop", 1.50),
        ("diner_booth_front", "prop", 2.70),
        ("diner_kitchen_line", "prop", 3.42),
        ("diner_front_counter", "prop", 3.48),
        ("diner_center_table", "prop", 3.84),
        ("diner_burger", "carryable", 3.52),
        ("diner_shake", "carryable", 3.54),
        ("diner_pendants", "prop", 4.60),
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
            p_tl = liv.project_640((cx0, cy0, 0.0))
            p_br = liv.project_640((cx1, cy1, 0.0))
            colliders_640.append({
                "id": pid,
                "x": round(min(p_tl[0], p_br[0]), 1),
                "y": round(min(p_tl[1], p_br[1]), 1),
                "w": round(abs(p_br[0] - p_tl[0]), 1),
                "h": round(max(10.0, abs(p_br[1] - p_tl[1])), 1),
            })

    walk_trapezoid = {
        "top_y": liv.project_640((0.0, ROOM_Y0 + 0.36, 0.0))[1],
        "bot_y": liv.project_640((0.0, ROOM_Y1 - 0.16, 0.0))[1],
        "top_x0": liv.project_640((ROOM_X0 + 0.20, ROOM_Y0 + 0.36, 0.0))[0],
        "top_x1": liv.project_640((ROOM_X1 - 0.20, ROOM_Y0 + 0.36, 0.0))[0],
        "bot_x0": liv.project_640((ROOM_X0 + 0.20, ROOM_Y1 - 0.16, 0.0))[0],
        "bot_x1": liv.project_640((ROOM_X1 - 0.20, ROOM_Y1 - 0.16, 0.0))[0],
    }

    cnt_x, cnt_y = liv.project_640((0.58, 2.25, 0.0))
    lmp_x, lmp_y = liv.project_640((0.82, 1.95, 0.0))
    juk_x, juk_y = liv.project_640((1.05, 0.92, 0.0))
    dr_x, dr_y = liv.project_640((-3.15, 3.45, 0.0))
    interactables_640 = {
        "diner_counter": {"x": round(cnt_x, 1), "y": round(cnt_y, 1)},
        "counter": {"x": round(cnt_x, 1), "y": round(cnt_y, 1)},
        "lamp": {"x": round(lmp_x, 1), "y": round(lmp_y, 1)},
        "jukebox": {"x": round(juk_x, 1), "y": round(juk_y, 1)},
        "door_city": {"x": round(dr_x, 1), "y": round(dr_y, 1)},
    }

    surfaces_640 = [
        {
            "id": "diner_counter",
            "x": liv.project_640((1.66, 2.48, 1.02))[0],
            "y": liv.project_640((1.66, 2.48, 1.02))[1],
            "reach_x": cnt_x, "reach_y": cnt_y,
            "depth_y": int(round(liv.project_640((0.0, 3.52, 0.0))[1])),
        },
        {
            "id": "diner_center_table",
            "x": liv.project_640((-0.22, 3.46, 0.80))[0],
            "y": liv.project_640((-0.22, 3.46, 0.80))[1],
            "reach_x": liv.project_640((-0.22, 2.90, 0.0))[0],
            "reach_y": liv.project_640((-0.22, 2.90, 0.0))[1],
            "depth_y": int(round(liv.project_640((0.0, 3.86, 0.0))[1])),
        },
    ]

    ambient_anchors_640 = {
        "kettle_steam": {"x": liv.project_640((3.15, 1.82, 1.24))[0], "y": liv.project_640((3.15, 1.82, 1.24))[1]},
        "window_center": {"x": liv.project_640((-1.50, 0.20, 1.65))[0], "y": liv.project_640((-1.50, 0.20, 1.65))[1]},
    }

    smart_3d = [
        ("diner_b1", (-1.35, 0.95, 0.0), "🍔", "hunger", 6.5),
        ("diner_b2", (-1.35, 2.15, 0.0), "🍟", "hunger", 6.5),
        ("diner_cnt", (0.76, 2.25, 0.0), "🥤", "energy", 4.5),
        ("diner_juk", (1.05, 0.95, 0.0), "🎵", "fun", 5.5),
    ]
    smart_640 = [{"id": sid, "x": liv.project_640(pt3)[0], "y": liv.project_640(pt3)[1], "icon": ic, "advertises": adv, "duration": dur} for sid, pt3, ic, adv, dur in smart_3d]
    spawn_640 = liv.project_640((-2.15, 3.45, 0.0))

    # Dynamic Lights (Panoramic Window + Retro Pendant Lamps + Kitchen Heat-Lamp & Menu Glow!)
    light_defs_3d = [
        ("window_sun", (-1.50, 0.25, 1.65), 245, "#FFF2D6", "#FF9A52", "#6282C6", 0.44, 0.56, 0.24, False),
        ("floor_lamp", (1.72, 2.15, 1.80), 225, "#FFD27E", "#FFB454", "#FFA43E", 0.78, 0.98, 1.22, False),
        ("kitchen_light", (3.10, 2.55, 1.55), 195, "#FFE49C", "#FFCA72", "#FFBA52", 0.72, 0.90, 1.12, False),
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
        "room_id": "fast_food_diner",
        "shell": "shell_fast_food_diner",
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
    with open(os.path.join(ROOMS_DIR, "fast_food_diner_layout.json"), "w") as f:
        json.dump(layout, f, indent=2)

    # Render Day & Night visual verification preview!
    for p in layout_props:
        if p["layer"] in ("floor", "wall"):
            im = Image.open(os.path.join(PROPS_DIR, f"{p['asset']}.png")).convert("RGBA")
            nm = np.array(Image.open(os.path.join(PROPS_DIR, f"{p['asset']}_n.png")).convert("RGBA"))
            full_c.alpha_composite(im, (p["x"], p["y"]))
            m = nm[:, :, 3] > 200
            sub = full_n[p["y"]:p["y"] + p["h"], p["x"]:p["x"] + p["w"]]
            sub[m] = nm[m, :3]

    y_list = []
    for p in layout_props:
        if p["layer"] in ("prop", "carryable"):
            im = Image.open(os.path.join(PROPS_DIR, f"{p['asset']}.png")).convert("RGBA")
            nm = np.array(Image.open(os.path.join(PROPS_DIR, f"{p['asset']}_n.png")).convert("RGBA"))
            y_list.append((p["depth_y"], p["x"], p["y"], im, nm))

    p_feet = liv.project_pt((-0.25, 2.15, 0.0))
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
            sub = full_n[y:y + nm.shape[0], x:x + nm.shape[1]]
            sub[m] = nm[m, :3]

    nxyz = full_n.astype(np.float32) / 255.0 * 2.0 - 1.0
    albedo = np.array(full_c.convert("RGB")).astype(np.float32) / 255.0
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    ambient = np.array([0.28, 0.30, 0.42], dtype=np.float32)
    light_acc = np.broadcast_to(ambient, (H, W, 3)).copy()
    for lt in lights_json:
        ch = lt["color_night"].lstrip("#")
        lcol = np.array([int(ch[i:i + 2], 16) / 255.0 for i in (0, 2, 4)], dtype=np.float32)
        dx = (lt["x"] - xx) / lt["radius"]
        dy = -(lt["y"] - yy) / lt["radius"]
        dz = np.full_like(xx, 0.55)
        falloff = np.clip(1.0 - np.sqrt(dx * dx + dy * dy), 0.0, 1.0) ** 1.45
        dist = np.sqrt(dx * dx + dy * dy + dz * dz) + 1e-5
        ndotl = np.clip((nxyz[:, :, 0] * dx + nxyz[:, :, 1] * dy + nxyz[:, :, 2] * dz) / dist, 0.25, 1.0)
        light_acc += (falloff * ndotl * lt["intensity_night"])[:, :, None] * lcol[None, None, :]

    room_night = Image.fromarray(np.clip(albedo * light_acc * 255.0, 0, 255).astype(np.uint8), "RGB")
    nw = Image.open(os.path.join(PROPS_DIR, "diner_window_night.png")).convert("RGBA")
    win_p = next(p for p in layout_props if p["id"] == "diner_window")
    rn_rgba = room_night.convert("RGBA")
    rn_rgba.alpha_composite(nw, (win_p["x"], win_p["y"]))
    room_night = rn_rgba.convert("RGB")

    stacked = Image.new("RGB", (W * 2, H * 2 * 2 + 12), (18, 16, 20))
    stacked.paste(full_c.convert("RGB").resize((W * 2, H * 2), Image.Resampling.NEAREST), (0, 0))
    stacked.paste(room_night.resize((W * 2, H * 2), Image.Resampling.NEAREST), (0, H * 2 + 12))
    out_preview = os.path.join(OUT_DIR, "modular_diner_3d_pixel_2x.png")
    stacked.save(out_preview)
    print(f"BUILT DINER 3D MODULAR OK: {out_preview} | {len(colliders_640)} colliders | spawn={spawn_640}")


if __name__ == "__main__":
    main()
