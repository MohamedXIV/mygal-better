#!/usr/bin/env python3
"""
MYGAL — 3D-Projected Modular Pixel-Art Builder for Corner Mini-Mart (corner_mart).
Matches the approved neighborhood mini-mart concept (watermarked_img_5800680857009671568.jpg) &
shares the exact Dollhouse 3/4 camera, pixel density (480x270), selout outlines, floor contact
shadows, exact 3D tangent-space Normal Maps (_n.png), dynamic Day/Dusk/Night storefront window
with green-and-cream striped valance, illuminated glass-door beverage coolers, fresh produce
crate display, twin wooden snack/ramen gondola aisles, sage-green checkout counter with register,
candy rack & warm hot-bun steamer, amber pendant lamps, and carryable snack basket & drink bottle!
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
# Corner Mini-Mart Pixel-Art Textures
# =========================================================================
def tex_wall_mart(w=160, h=72, stripe_col=(136, 168, 128), is_back=False):
    # Bright convenience-store cream wall with sage-green / warm-orange top fascia & orange accent stripe!
    arr = np.zeros((h, w, 3), dtype=np.uint8)
    arr[:, :] = (246, 240, 222)
    # Top colored convenience-store fascia band
    arr[0:10, :] = stripe_col
    arr[10, :] = tuple(int(c * 0.78) for c in stripe_col)
    if is_back:
        # Left half sage green, right half warm tangerine orange (matching concept art!)
        mid = w // 2
        arr[0:10, :mid] = (136, 168, 128)
        arr[10, :mid] = (106, 134, 100)
        arr[0:10, mid:] = (232, 148, 76)
        arr[10, mid:] = (186, 114, 56)
    # Subtle warm-orange mid-low wall stripe & clean kickboard
    arr[int(h * 0.68):int(h * 0.72), :] = (232, 152, 78)
    arr[h - 6:, :] = (182, 174, 162)
    arr[h - 6, :] = (148, 140, 128)
    if is_back:
        for i in range(6):
            fac = 0.88 + 0.12 * (i / 6.0)
            arr[:, i] = (arr[:, i] * fac).astype(np.uint8)
            arr[:, w - 1 - i] = (arr[:, w - 1 - i] * fac).astype(np.uint8)
    return arr


def tex_mart_tiles(w=224, h=144):
    # Clean cream-white & soft warm-grey checkerboard linoleum mini-mart tiles!
    arr = np.zeros((h, w, 3), dtype=np.uint8)
    tile = 16
    for y in range(h):
        for x in range(w):
            tx, ty = x // tile, y // tile
            if x % tile == 0 or y % tile == 0:
                arr[y, x] = (206, 202, 192)
            else:
                arr[y, x] = (248, 245, 234) if (tx + ty) % 2 == 0 else (228, 224, 212)
    for i in range(7):
        fac = 0.88 + 0.12 * (i / 7.0)
        arr[i, :] = (arr[i, :] * fac).astype(np.uint8)
        arr[:, i] = (arr[:, i] * fac).astype(np.uint8)
        arr[:, w - 1 - i] = (arr[:, w - 1 - i] * fac).astype(np.uint8)
    return arr


def tex_mart_window(w=128, h=64, period="day"):
    # Wide mini-mart storefront window with green-and-cream striped awning + trees + dynamic city skyline!
    arr = liv.tex_window(w=w, h=h, period=period, frame_col=(164, 174, 178))
    t_main = (104, 168, 86) if period == "day" else ((218, 138, 68) if period == "dusk" else (32, 52, 62))
    t_hi = (146, 206, 114) if period == "day" else ((246, 184, 98) if period == "dusk" else (48, 72, 86))
    for cx, cy, r in [(14, 24, 11), (25, 20, 9), (w - 15, 24, 11), (w - 26, 20, 9)]:
        for dy in range(-r, r + 1):
            for dx in range(-r, r + 1):
                if dx * dx + dy * dy <= r * r:
                    px, py = cx + dx, cy + dy
                    if 4 <= px < w - 4 and 12 <= py < h - 4:
                        arr[py, px] = t_hi if (dy < -2 and dx < 3) else t_main
    # Sage-green & butter-cream striped storefront awning across the top!
    aw_grn = (114, 152, 108) if period == "day" else ((104, 132, 96) if period == "dusk" else (58, 82, 68))
    aw_crm = (244, 236, 210) if period == "day" else ((230, 204, 174) if period == "dusk" else (132, 134, 140))
    stripe_w = 8
    for py in range(3, 13):
        for px in range(3, w - 3):
            c = aw_grn if (((px - 3) // stripe_w) % 2 == 0) else aw_crm
            if py == 12:
                c = tuple(int(v * 0.72) for v in c)
            arr[py, px] = c
    arr[0:3, :] = (158, 168, 172)
    arr[h - 3:h, :] = (146, 156, 160)
    arr[:, 0:3] = (158, 168, 172)
    arr[:, w - 3:w] = (158, 168, 172)
    arr[13:h - 3, w // 2 - 1:w // 2 + 1] = (154, 164, 168)
    return arr


def tex_mart_door(w=52, h=86):
    # Automatic sliding glass mini-mart entrance door with aluminum frame & OPEN plaque!
    arr = np.zeros((h, w, 3), dtype=np.uint8)
    arr[:, :] = (168, 178, 184)
    arr[2:h - 2, 2:w - 2] = (192, 202, 208)
    # Twin glass sliding doors
    for gx0, gx1 in [(5, w // 2 - 2), (w // 2 + 2, w - 5)]:
        arr[6:h - 6, gx0:gx1] = (178, 218, 238)
        for y in range(6, h - 6):
            for x in range(gx0, gx1):
                if (x + y) % 16 in (0, 1):
                    arr[y, x] = (224, 244, 254)
        # Mid safety bar
        arr[48:53, gx0:gx1] = (206, 214, 220)
    # Green/cream "OPEN" sign on right door pane
    arr[26:36, w // 2 + 5:w - 8] = (246, 242, 228)
    arr[26, w // 2 + 5:w - 8] = (94, 150, 96)
    arr[35, w // 2 + 5:w - 8] = (94, 150, 96)
    arr[30:32, w // 2 + 8:w - 11] = (94, 150, 96)
    return arr


def tex_cooler_doors(w=120, h=76):
    # Three bright glowing glass-door beverage & dairy coolers packed with colorful drinks!
    arr = np.zeros((h, w, 3), dtype=np.uint8)
    arr[:, :] = (198, 212, 218)  # pale steel cabinet frame
    arr[h - 10:, :] = (138, 152, 162)  # bottom compressor vent grille
    for vx in range(4, w - 4, 4):
        arr[h - 8:h - 2, vx] = (98, 112, 122)

    palette_rows = [
        [(84, 186, 112), (222, 82, 68), (242, 198, 66), (92, 174, 228)],    # sodas & cans
        [(236, 138, 64), (246, 242, 232), (114, 182, 224), (228, 102, 108)], # milk & juice
        [(246, 242, 232), (192, 116, 62), (98, 172, 92), (238, 178, 72)],    # iced tea & bentos
        [(96, 168, 224), (196, 114, 58), (88, 172, 104), (242, 206, 78)],    # bottles
    ]
    door_w = w // 3
    for d in range(3):
        dx0 = d * door_w + 3
        dx1 = (d + 1) * door_w - 3
        # Bright cool-white backlit interior!
        arr[4:h - 13, dx0:dx1] = (224, 244, 252)
        # 4 stocked shelves inside each cooler door
        for r_idx, sy in enumerate((15, 29, 43, 57)):
            arr[sy:sy + 2, dx0 + 1:dx1 - 1] = (162, 186, 198)
            cols = palette_rows[(r_idx + d) % len(palette_rows)]
            bw = 5
            for bx in range(dx0 + 2, dx1 - 4, bw + 2):
                c = cols[((bx - dx0) // (bw + 2)) % len(cols)]
                arr[sy - 10:sy, bx:bx + bw] = c
                arr[sy - 10:sy - 8, bx + 1:bx + bw - 1] = (248, 248, 248)  # bottle cap/highlight
        # Vertical chrome door handle on right side of each door
        arr[26:46, dx1 - 3:dx1 - 1] = (128, 142, 152)
    return arr


def tex_gondola_shelf(w=64, h=42):
    # Warm light-oak mini-mart grocery shelf stocked with colorful snacks, ramen cups & cereal!
    arr = np.zeros((h, w, 3), dtype=np.uint8)
    arr[:, :] = (196, 154, 102)
    arr[0:2, :] = (218, 178, 124)
    arr[h - 4:, :] = (118, 86, 56)
    colors = [
        (224, 68, 58), (244, 194, 56), (92, 172, 92), (82, 152, 214),
        (234, 134, 64), (242, 232, 204), (206, 86, 98), (112, 186, 156),
    ]
    for r_idx, sy in enumerate((12, 24, 36)):
        arr[sy - 10:sy, 2:w - 2] = (138, 104, 68)  # dark shelf recess
        arr[sy:sy + 2, 1:w - 1] = (214, 172, 118)  # oak shelf edge
        for idx, ix in enumerate(range(4, w - 6, 8)):
            c = colors[(r_idx * 3 + idx) % len(colors)]
            arr[sy - 9:sy, ix:ix + 6] = c
            arr[sy - 7:sy - 5, ix + 1:ix + 5] = (248, 244, 232)  # product label band
    return arr


def tex_produce_top(w=64, h=28):
    # Wooden fruit & produce crates bursting with red apples, oranges, yellow bananas & fresh greens!
    arr = np.zeros((h, w, 3), dtype=np.uint8)
    arr[:, :] = (162, 116, 70)
    crates = [
        (3, 16, (214, 54, 52), (238, 92, 82)),      # red apples
        (18, 31, (238, 138, 44), (252, 172, 74)),   # bright oranges
        (33, 46, (246, 208, 62), (254, 232, 114)),  # yellow bananas
        (48, 61, (108, 174, 78), (146, 208, 104)),  # crisp greens
    ]
    for cx0, cx1, c1, c2 in crates:
        arr[3:h - 3, cx0:cx1] = c1
        for py in range(5, h - 4, 4):
            for px in range(cx0 + 2, cx1 - 1, 4):
                arr[py:py + 2, px:px + 2] = c2
    return arr


def tex_steamer_case(w=24, h=24):
    # Glowing warm orange hot-bun / steamed-snack glass warmer case!
    arr = np.zeros((h, w, 3), dtype=np.uint8)
    arr[:, :] = (224, 134, 64)
    arr[3:h - 3, 3:w - 3] = (254, 236, 186)  # bright warm backlit interior
    arr[h // 2:h // 2 + 2, 3:w - 3] = (196, 152, 92)
    # Golden steamed buns / pastries on 2 shelves
    for sy in (9, 17):
        for bx in (6, 13):
            arr[sy - 3:sy, bx:bx + 5] = (246, 214, 146)
            arr[sy - 4:sy - 3, bx + 1:bx + 4] = (254, 236, 188)
    return arr


# =========================================================================
# Assemble Complete 3D Corner Mini-Mart Scene
# =========================================================================
def build_mart_3d():
    sc = liv.Scene3D()
    x0, x1, y0, y1, z1 = ROOM_X0, ROOM_X1, ROOM_Y0, ROOM_Y1, ROOM_Z1

    # 1. ROOM SHELL (Clean Cream/Grey Checkered Linoleum Floor + Sage/Orange Mini-Mart Walls!)
    sc.add_quad("shell", (x0, y0, 0.0), (x1, y0, 0.0), (x1, y1, 0.0), (x0, y1, 0.0), tex_mart_tiles())
    sc.add_quad("shell", (x0, y0, z1), (x1, y0, z1), (x1, y0, 0.0), (x0, y0, 0.0), tex_wall_mart(is_back=True))
    sc.add_quad("shell", (x0, y1, z1), (x0, y0, z1), (x0, y0, 0.0), (x0, y1, 0.0), tex_wall_mart(stripe_col=(136, 168, 128)))
    sc.add_quad("shell", (x1, y0, z1), (x1, y1, z1), (x1, y1, 0.0), (x1, y0, 0.0), tex_wall_mart(stripe_col=(232, 148, 76)))

    rim_top, rim_front = (176, 166, 148), (128, 120, 108)
    sc.add_box("shell", x0 - 0.18, x1 + 0.18, -0.18, 0.0, z1, z1 + 0.10, {"top": rim_top, "front": rim_front, "default": rim_front})
    sc.add_box("shell", x0 - 0.18, x0, 0.0, y1 + 0.16, 0.0, z1 + 0.10, {"top": rim_top, "front": rim_front, "skip": ("right",), "default": rim_front})
    sc.add_box("shell", x1, x1 + 0.18, 0.0, y1 + 0.16, 0.0, z1 + 0.10, {"top": rim_top, "front": rim_front, "skip": ("left",), "default": rim_front})

    # 2. FLOOR & WALL PROPS
    sc.add_box("mart_mat", x0 + 0.08, x0 + 0.80, 2.86, 3.92, 0.012, 0.036, {"top": (162, 146, 114), "default": (124, 112, 86)})
    sc.add_box("mart_door", x0, x0 + 0.07, 2.84, 3.98, 0.0, 2.24, {"right": tex_mart_door(), "top": (168, 178, 184), "default": (148, 158, 164)})
    sc.add_box("mart_window", -3.28, -0.20, 0.0, 0.10, 1.04, 2.38, {"front": tex_mart_window(period="day"), "top": (158, 168, 172), "default": (146, 156, 160)})

    # Warm Amber Pendant Lights over the Checkout Counter!
    for lx, ly in [(2.36, 1.95), (2.36, 3.05)]:
        sc.add_cylinder("mart_pendants", lx, ly, 2.04, 2.70, 0.022, 0.022, (132, 92, 54), (168, 118, 72), segs=6)
        sc.add_cylinder("mart_pendants", lx, ly, 1.88, 2.04, 0.18, 0.08, (232, 148, 68), (252, 212, 126), segs=12)

    # 3. Y-SORTED MODULAR MINI-MART PROPS
    # A) Fresh Fruit & Produce Crate Display tucked right under the Storefront Window!
    sc.add_box("mart_produce", -3.45, -1.45, 0.14, 0.88, 0.0, 0.72, {"top": tex_produce_top(), "front": (176, 128, 78), "right": (156, 112, 68), "default": (162, 116, 70)})
    sc.add_box("mart_produce", -3.45, -1.45, 0.14, 0.34, 0.72, 0.88, {"top": tex_produce_top(), "front": (186, 138, 86), "default": (162, 116, 70)})
    sc.add_shadow("mart_produce", -2.45, 0.54, 1.06, 0.42, 95)
    sc.set_collider("mart_produce", -3.50, -1.40, 0.12, 0.92)

    # B) Three Tall Illuminated Glass-Door Beverage & Dairy Coolers along Back-Right Wall!
    sc.add_box("mart_coolers", 0.18, 3.52, 0.10, 0.80, 0.0, 2.18, {"front": tex_cooler_doors(), "top": (222, 232, 236), "left": (192, 206, 212), "default": (196, 210, 216)})
    sc.add_shadow("mart_coolers", 1.85, 0.52, 1.72, 0.40, 105)
    sc.set_collider("mart_coolers", 0.14, 3.56, 0.08, 0.84)

    # C) Stack of Green Shopping Baskets right beside the Entrance Door!
    for bz in (0.0, 0.12, 0.24, 0.36):
        sc.add_box("mart_baskets", x0 + 0.14, x0 + 0.62, 2.16, 2.60, bz, bz + 0.11, {"top": (82, 148, 86), "front": (66, 126, 72), "right": (74, 138, 78), "default": (68, 128, 74)})
    sc.add_shadow("mart_baskets", x0 + 0.38, 2.40, 0.28, 0.26, 85)
    sc.set_collider("mart_baskets", x0 + 0.10, x0 + 0.66, 2.12, 2.64)

    # D) Two Tidy Wooden Grocery Gondola Aisles in the Center (with generous walkable aisles all around!)
    shelf_tex = tex_gondola_shelf()
    for aid, ax0, ax1 in [("mart_aisle_1", -1.96, -1.30), ("mart_aisle_2", -0.34, 0.32)]:
        sc.add_box(aid, ax0, ax1, 1.52, 3.16, 0.0, 1.18, {"left": shelf_tex, "right": shelf_tex, "front": shelf_tex, "top": (208, 166, 112), "default": (182, 140, 92)})
        sc.add_shadow(aid, 0.5 * (ax0 + ax1), 2.38, 0.42, 0.88, 100)
        sc.set_collider(aid, ax0 - 0.04, ax1 + 0.04, 1.48, 3.20)

    # E) Sage-Green & Light-Oak Checkout Counter on Right Wall + Register + Candy Rack + Warm Hot-Bun Steamer!
    cx0, cx1 = 1.96, 2.74
    sc.add_box("mart_checkout", cx0, cx1, 1.48, 3.56, 0.0, 0.92, {"left": (132, 166, 126), "front": (118, 150, 112), "top": (232, 224, 200), "default": (124, 156, 118)})
    sc.add_box("mart_checkout", cx0 - 0.05, cx1 + 0.04, 1.44, 3.60, 0.92, 0.98, {"top": (240, 232, 210), "left": (196, 188, 166), "default": (214, 206, 184)})
    # Sleek POS Cash Register & mini scanner (North end)
    sc.add_box("mart_checkout", cx0 + 0.12, cx0 + 0.58, 1.58, 2.02, 0.98, 1.16, {"top": (112, 118, 126), "left": (88, 94, 102), "default": (96, 102, 110)})
    sc.add_box("mart_checkout", cx0 + 0.18, cx0 + 0.50, 1.62, 1.84, 1.16, 1.38, {"left": (52, 68, 66), "top": (124, 130, 138), "default": (92, 98, 106)})
    # Glowing Warm Orange Hot-Bun Steamer Case (South end)
    sc.add_box("mart_checkout", cx0 + 0.12, cx0 + 0.66, 2.92, 3.44, 0.98, 1.54, {"left": tex_steamer_case(), "front": tex_steamer_case(), "top": (232, 142, 68), "default": (214, 126, 58)})
    # Mini wooden impulse-buy candy rack at the north-front edge of counter
    sc.add_box("mart_checkout", cx0 - 0.36, cx0 - 0.04, 1.52, 2.08, 0.0, 0.68, {"left": shelf_tex, "front": shelf_tex, "top": (208, 166, 112), "default": (182, 140, 92)})
    sc.add_shadow("mart_checkout", 2.25, 2.54, 0.62, 1.12, 108)
    sc.set_collider("mart_checkout", cx0 - 0.38, cx1 + 0.06, 1.44, 3.60)

    # F) CARRYABLE PROPS: Packed Green Mini-Mart Snack Basket & Chilled Drink Bottle on the Checkout Counter!
    bx, by, bz = 2.32, 2.56, 0.98
    sc.add_box("mart_basket", bx - 0.16, bx + 0.16, by - 0.14, by + 0.14, bz, bz + 0.14, {"top": (92, 164, 96), "left": (72, 138, 78), "front": (66, 128, 72), "default": (76, 144, 82)})
    sc.add_box("mart_basket", bx - 0.10, bx - 0.01, by - 0.08, by + 0.06, bz + 0.12, bz + 0.24, {"default": (228, 68, 58)})
    sc.add_box("mart_basket", bx + 0.02, bx + 0.11, by - 0.06, by + 0.08, bz + 0.12, bz + 0.22, {"default": (244, 198, 62)})

    dx, dy, dz = 2.28, 2.18, 0.98
    sc.add_cylinder("mart_drink", dx, dy, dz, dz + 0.20, 0.055, 0.055, (76, 168, 224), (112, 198, 244), segs=8)
    sc.add_cylinder("mart_drink", dx, dy, dz + 0.20, dz + 0.27, 0.032, 0.028, (238, 244, 248), (222, 68, 64), segs=8)

    return sc


def main():
    os.makedirs(PROPS_DIR, exist_ok=True)
    os.makedirs(ROOMS_DIR, exist_ok=True)
    os.makedirs(OUT_DIR, exist_ok=True)

    sc = build_mart_3d()

    shell_c, shell_n, _ = sc.rasterize_objects(["shell"], add_selout=False)
    bg = np.full((H, W, 3), [22, 20, 24], dtype=np.uint8)
    mask_s = shell_c[:, :, 3] > 0
    shell_rgb = np.where(mask_s[:, :, None], shell_c[:, :, :3], bg)
    shell_n_rgb = np.where(mask_s[:, :, None], shell_n[:, :, :3], np.array([128, 128, 255], dtype=np.uint8))

    Image.fromarray(shell_rgb, "RGB").save(os.path.join(ROOMS_DIR, "shell_corner_mart.png"))
    Image.fromarray(shell_n_rgb, "RGB").save(os.path.join(ROOMS_DIR, "shell_corner_mart_n.png"))

    # Export Dynamic Day / Dusk / Night storefront window variants!
    for per in ("day", "dusk", "night"):
        sc_w = liv.Scene3D()
        sc_w.add_box("mart_window", -3.28, -0.20, 0.0, 0.10, 1.04, 2.38, {"front": tex_mart_window(period=per), "top": (158, 168, 172), "default": (146, 156, 160)})
        wc, _, _ = sc_w.rasterize_objects(["mart_window"], add_selout=True)
        ys_w, xs_w = np.where(wc[:, :, 3] > 0)
        x0w, x1w, y0w, y1w = int(xs_w.min()), int(xs_w.max()) + 1, int(ys_w.min()), int(ys_w.max()) + 1
        Image.fromarray(wc[y0w:y1w, x0w:x1w], "RGBA").save(os.path.join(PROPS_DIR, f"mart_window_{per}.png"))

    prop_specs = [
        ("mart_mat", "floor", 0.0),
        ("mart_door", "wall", 0.0),
        ("mart_window", "wall", 0.0),
        ("mart_coolers", "prop", 0.84),
        ("mart_produce", "prop", 0.90),
        ("mart_baskets", "prop", 2.62),
        ("mart_aisle_1", "prop", 3.18),
        ("mart_aisle_2", "prop", 3.18),
        ("mart_checkout", "prop", 3.58),
        ("mart_basket", "carryable", 3.60),
        ("mart_drink", "carryable", 3.62),
        ("mart_pendants", "prop", 4.60),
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

    cnt_x, cnt_y = liv.project_640((1.36, 2.55, 0.0))
    lmp_x, lmp_y = liv.project_640((1.42, 2.25, 0.0))
    dr_x, dr_y = liv.project_640((-3.15, 3.45, 0.0))
    interactables_640 = {
        "mart_counter": {"x": round(cnt_x, 1), "y": round(cnt_y, 1)},
        "counter": {"x": round(cnt_x, 1), "y": round(cnt_y, 1)},
        "lamp": {"x": round(lmp_x, 1), "y": round(lmp_y, 1)},
        "door_city": {"x": round(dr_x, 1), "y": round(dr_y, 1)},
    }

    surfaces_640 = [
        {
            "id": "mart_checkout",
            "x": liv.project_640((2.32, 2.40, 0.98))[0],
            "y": liv.project_640((2.32, 2.40, 0.98))[1],
            "reach_x": cnt_x, "reach_y": cnt_y,
            "depth_y": int(round(liv.project_640((0.0, 3.62, 0.0))[1])),
        },
    ]

    ambient_anchors_640 = {
        "kettle_steam": {"x": liv.project_640((2.34, 3.18, 1.56))[0], "y": liv.project_640((2.34, 3.18, 1.56))[1]},
        "window_center": {"x": liv.project_640((-1.75, 0.20, 1.65))[0], "y": liv.project_640((-1.75, 0.20, 1.65))[1]},
    }

    smart_3d = [
        ("mart_s1", (-0.40, 2.20, 0.0), "🍜", "hunger", 6.0),
        ("mart_s2", (1.65, 1.15, 0.0), "🥤", "energy", 5.5),
        ("mart_cnt", (1.70, 2.55, 0.0), "🛒", "hunger", 4.5),
        ("mart_prd", (-2.40, 1.22, 0.0), "🍎", "curiosity", 5.5),
    ]
    smart_640 = [{"id": sid, "x": liv.project_640(pt3)[0], "y": liv.project_640(pt3)[1], "icon": ic, "advertises": adv, "duration": dur} for sid, pt3, ic, adv, dur in smart_3d]
    spawn_640 = liv.project_640((-2.25, 3.55, 0.0))

    # Dynamic Lights: Storefront Window + Warm Amber Checkout Pendants + Cool-White Glowing Beverage Coolers!
    light_defs_3d = [
        ("window_sun", (-1.75, 0.25, 1.65), 240, "#FFF4DC", "#FFA056", "#6486CA", 0.44, 0.56, 0.24, False),
        ("floor_lamp", (2.75, 2.55, 1.75), 220, "#FFD684", "#FFB85A", "#FFA844", 0.78, 0.96, 1.18, False),
        ("kitchen_light", (1.85, 0.55, 1.35), 235, "#E8F8FF", "#D8F2FF", "#B6E6FF", 0.58, 0.86, 1.16, False),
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
        "room_id": "corner_mart",
        "shell": "shell_corner_mart",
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
    with open(os.path.join(ROOMS_DIR, "corner_mart_layout.json"), "w") as f:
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

    p_feet = liv.project_pt((-0.40, 2.35, 0.0))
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
    nw = Image.open(os.path.join(PROPS_DIR, "mart_window_night.png")).convert("RGBA")
    win_p = next(p for p in layout_props if p["id"] == "mart_window")
    rn_rgba = room_night.convert("RGBA")
    rn_rgba.alpha_composite(nw, (win_p["x"], win_p["y"]))
    room_night = rn_rgba.convert("RGB")

    stacked = Image.new("RGB", (W * 2, H * 2 * 2 + 12), (18, 16, 20))
    stacked.paste(full_c.convert("RGB").resize((W * 2, H * 2), Image.Resampling.NEAREST), (0, 0))
    stacked.paste(room_night.resize((W * 2, H * 2), Image.Resampling.NEAREST), (0, H * 2 + 12))
    out_preview = os.path.join(OUT_DIR, "modular_mart_3d_pixel_2x.png")
    stacked.save(out_preview)
    print(f"BUILT CORNER MART 3D MODULAR OK: {out_preview} | {len(colliders_640)} colliders | spawn={spawn_640}")


if __name__ == "__main__":
    main()
