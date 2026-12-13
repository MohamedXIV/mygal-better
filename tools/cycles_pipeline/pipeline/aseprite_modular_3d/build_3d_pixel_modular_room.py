#!/usr/bin/env python3
"""
MYGAL v4 — Polished 3D-Projected Modular Pixel-Art Room:
Fixes from v3 zoomed-in review:
  1. Split L-Kitchen counter into clean counter_back + counter_side (ZERO overlap with stove!).
  2. Fixed outward face winding in add_dome & add_cylinder (100% solid plump pillows,
     domed red kettle, round terracotta pot, and leafy plant crown!).
  3. Fresh, vibrant cozy color palette (breaks brown monopoly — sage-olive sofa with coral &
     mustard pillows, cream-white kitchen cabinets with butcher-block oak top & mint-sage
     backsplash, slate-navy TV console & side cabinet, honey-birch bookshelf, white-legged
     dining table with teal runner, off-white baseboards; still zero purple wash!).
  4. Exports exact 3D-projected interactables_640 (so TV, Sofa, Kitchen, Bookshelf, Doors
     triggers match their exact new 3D positions — zero old ghost triggers!).
"""
import json
import math
import os
import numpy as np
from PIL import Image, ImageDraw

BASE = os.path.join(os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")), "pipeline", "aseprite_modular_3d")
PROPS_DIR = os.path.join(BASE, "props")
ROOMS_DIR = os.path.join(BASE, "rooms")
OUT_DIR = os.path.join(os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")), "previews")
MILO_SHEET = os.path.join(os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")), "assets", "aseprite_milo", "milo_sheet.png")

os.makedirs(PROPS_DIR, exist_ok=True)
os.makedirs(ROOMS_DIR, exist_ok=True)
os.makedirs(OUT_DIR, exist_ok=True)

W, H = 480, 270
SCALE_TO_640 = 640.0 / W

ROOM_X0, ROOM_X1 = -3.70, 3.70
ROOM_Y0, ROOM_Y1 = 0.00, 4.65
ROOM_Z1 = 2.70

CAM_POS = np.array([0.0, 10.65, 7.05], dtype=np.float64)
CAM_TARGET = np.array([0.0, 2.05, 0.90], dtype=np.float64)
CAM_UP = np.array([0.0, 0.0, 1.0], dtype=np.float64)
FOV_Y_DEG = 32.0

fwd = CAM_TARGET - CAM_POS
fwd /= np.linalg.norm(fwd)
right = -np.cross(fwd, CAM_UP)
right /= np.linalg.norm(right)
up = np.cross(fwd, right)
up /= np.linalg.norm(up)

f_y = (H / 2.0) / math.tan(math.radians(FOV_Y_DEG / 2.0))
f_x = f_y


def project_pt(p):
    rel = np.asarray(p, dtype=np.float64) - CAM_POS
    xc = float(np.dot(rel, right))
    yc = float(np.dot(rel, up))
    zc = float(np.dot(rel, fwd))
    if zc <= 0.1:
        return None
    u = W / 2.0 + (xc / zc) * f_x
    v = H / 2.0 - (yc / zc) * f_y
    return (u, v, zc)


def project_640(p):
    pr = project_pt(p)
    return (round(pr[0] * SCALE_TO_640, 1), round(pr[1] * SCALE_TO_640, 1))


# =========================================================================
# Fresh Cozy Palette UV Textures (Balanced Warmth, ZERO Brown Overload!)
# =========================================================================
def tex_solid(col, w=8, h=8):
    arr = np.zeros((h, w, 3), dtype=np.uint8)
    arr[:, :] = col
    return arr


def tex_wood_planks(w=160, h=128):
    # Rich cozy pixel-art honey-amber wood planks with subtle grain & plank variation (inspired by image_e4f71d.jpg!)
    arr = np.zeros((h, w, 3), dtype=np.uint8)
    rng = np.random.default_rng(42)
    tones = [(198, 152, 102), (188, 142, 94), (204, 158, 108), (182, 136, 88)]
    for y in range(h):
        row = y // 8
        seam = (y % 8 == 0)
        base = tones[row % len(tones)]
        if seam:
            arr[y, :] = (132, 94, 58)
        else:
            arr[y, :] = base
            off = (row * 31) % 44
            for x in range(w):
                if (x - off) % 44 == 0:
                    arr[y, x] = (138, 100, 62)
                elif (y % 8 == 2) and (x % 5 == 0):
                    arr[y, x] = tuple(min(255, c + 14) for c in base)
                elif (y % 8 == 5) and ((x + row * 3) % 7 == 0):
                    arr[y, x] = tuple(max(0, c - 12) for c in base)
    for i in range(6):
        fac = 0.84 + 0.16 * (i / 6.0)
        arr[i, :] = (arr[i, :] * fac).astype(np.uint8)
        arr[:, i] = (arr[:, i] * fac).astype(np.uint8)
    return arr


def tex_tiles(w=80, h=128):
    # Crisp airy sage-cream checkerboard kitchen tiles
    arr = np.zeros((h, w, 3), dtype=np.uint8)
    for y in range(h):
        for x in range(w):
            tx, ty = x // 16, y // 16
            if x % 16 == 0 or y % 16 == 0:
                arr[y, x] = (188, 192, 184)
            else:
                arr[y, x] = (238, 236, 228) if (tx + ty) % 2 == 0 else (222, 230, 222)
    for i in range(6):
        fac = 0.88 + 0.12 * (i / 6.0)
        arr[i, :] = (arr[i, :] * fac).astype(np.uint8)
        arr[:, w - 1 - i] = (arr[:, w - 1 - i] * fac).astype(np.uint8)
    return arr


def tex_wall_cream(w=160, h=72, is_back=False):
    # Soft warm alabaster plaster + crisp off-white baseboard + mint-sage kitchen backsplash!
    arr = np.zeros((h, w, 3), dtype=np.uint8)
    arr[:, :] = (242, 236, 224)
    for x in range(0, w, 16):
        arr[:, x] = (236, 230, 218)
    for i in range(5):
        fac = 0.92 + 0.08 * (i / 5.0)
        arr[i, :] = (arr[i, :] * fac).astype(np.uint8)
    if is_back:
        for i in range(6):
            fac = 0.88 + 0.12 * (i / 6.0)
            arr[:, i] = (arr[:, i] * fac).astype(np.uint8)
            arr[:, w - 1 - i] = (arr[:, w - 1 - i] * fac).astype(np.uint8)
        # Soft mint-sage subway backsplash tiles in kitchen zone
        bx0 = int(w * 0.72)
        for y in range(int(h * 0.42), h - 8):
            for x in range(bx0, w - 2):
                is_g = (y % 5 == 0) or ((x + (y // 5) * 4) % 9 == 0)
                arr[y, x] = (182, 198, 186) if is_g else (216, 232, 220)
    # Crisp painted off-white baseboard (breaks up brown!)
    arr[h - 7:, :] = (224, 218, 206)
    arr[h - 7, :] = (182, 174, 162)
    arr[h - 1, :] = (146, 138, 128)
    return arr


def tex_rug(w=112, h=80):
    # Cozy patterned sage-and-cream diamond woven rug with warm terracotta accent border!
    arr = np.zeros((h, w, 3), dtype=np.uint8)
    arr[:, :] = (232, 224, 204)
    # Outer sage border + inner cream trim + subtle geometric woven diamonds
    arr[0:5, :] = (122, 144, 112); arr[h-5:, :] = (122, 144, 112)
    arr[:, 0:5] = (122, 144, 112); arr[:, w-5:] = (122, 144, 112)
    arr[6:8, 6:w-6] = (198, 116, 86); arr[h-8:h-6, 6:w-6] = (198, 116, 86)
    arr[6:h-6, 6:8] = (198, 116, 86); arr[6:h-6, w-8:w-6] = (198, 116, 86)
    arr[10:h-10, 10:w-10] = (238, 232, 214)
    for y in range(12, h - 12):
        for x in range(12, w - 12):
            dx = abs((x % 12) - 6)
            dy = abs((y % 12) - 6)
            if dx + dy == 4:
                arr[y, x] = (138, 158, 128)
            elif dx + dy <= 1:
                arr[y, x] = (206, 174, 128)
    return arr


def tex_door(w=36, h=72):
    # Soft warm painted dove-cream bedroom door with brass doorknob!
    arr = np.zeros((h, w, 3), dtype=np.uint8)
    arr[:, :] = (188, 178, 164)
    arr[3:h, 3:w-3] = (226, 218, 204)
    arr[8:30, 7:w-7] = (210, 202, 188)
    arr[8, 7:w-7] = (176, 168, 154); arr[30, 7:w-7] = (240, 234, 222)
    arr[36:62, 7:w-7] = (210, 202, 188)
    arr[36, 7:w-7] = (176, 168, 154); arr[62, 7:w-7] = (240, 234, 222)
    arr[32:36, w-8:w-5] = (228, 188, 96)
    arr[33, w-7] = (252, 236, 174)
    return arr


def tex_bookshelf_front(w=52, h=72):
    # Light birch bookshelf packed with colorful books!
    arr = np.zeros((h, w, 3), dtype=np.uint8)
    arr[:, :] = (206, 168, 122)
    arr[0:2, :] = (226, 192, 148)
    pal = [(204, 82, 72), (72, 134, 176), (226, 182, 74), (82, 154, 98), (218, 126, 82), (88, 156, 154)]
    for si, sy in enumerate([6, 22, 38, 54]):
        arr[sy:sy+12, 4:w-4] = (108, 82, 58)
        arr[sy+12:sy+14, 4:w-4] = (218, 182, 136)
        bx = 5
        for bi in range(9):
            bw = 5 if bi % 2 == 0 else 4
            bh = 11 if bi % 3 != 0 else 9
            if bx + bw < w - 4:
                c = pal[(si * 3 + bi) % len(pal)]
                arr[sy + 12 - bh:sy + 12, bx:bx + bw - 1] = c
                arr[sy + 12 - bh, bx:bx + bw - 1] = tuple(min(255, v + 22) for v in c)
                arr[sy + 12 - bh:sy + 12, bx + bw - 1] = (58, 44, 34)
                bx += bw
    return arr


def tex_window(w=96, h=64, period="day", frame_col=(214, 206, 194)):
    """Rich multi-layer pixel-art city skyline window with Day / Dusk / Night skies!"""
    arr = np.zeros((h, w, 3), dtype=np.uint8)
    arr[:, :] = frame_col
    # Sky gradient per time of day
    for y in range(3, h - 5):
        t = (y - 3) / max(1, h - 8)
        if period == "day":
            r = int(118 + 94 * t); g = int(182 + 54 * t); b = int(236 + 10 * t)
        elif period == "dusk":
            r = int(124 + 126 * t); g = int(86 + 92 * t); b = int(134 - 38 * t)
        else:  # night
            r = int(18 + 26 * t); g = int(26 + 34 * t); b = int(58 + 42 * t)
        arr[y, 4:w-4] = (np.clip(r, 0, 255), np.clip(g, 0, 255), np.clip(b, 0, 255))

    # Celestial / Clouds
    if period == "day":
        for cx, cy, cw in [(16, 12, 16), (58, 10, 20), (36, 18, 12)]:
            arr[cy:cy+4, cx:cx+cw] = (248, 250, 254)
            arr[cy-2:cy, cx+3:cx+cw-4] = (252, 254, 255)
    elif period == "dusk":
        # Glowing warm sunset sun & coral-gold clouds
        arr[26:34, 42:54] = (255, 224, 134)
        arr[28:32, 44:52] = (255, 246, 198)
        for cx, cy, cw in [(12, 14, 22), (56, 12, 24), (28, 21, 18)]:
            arr[cy:cy+3, cx:cx+cw] = (252, 158, 112)
            arr[cy+3:cy+4, cx+2:cx+cw-2] = (255, 204, 128)
    else:
        # Twinkling stars + warm crescent moon
        for sx, sy in [(12, 9), (24, 15), (34, 8), (52, 11), (64, 16), (78, 9), (84, 19), (44, 17), (18, 22)]:
            arr[sy, sx] = (238, 244, 255)
        arr[9:16, 70:77] = (250, 238, 186)
        arr[9:14, 72:77] = (24, 34, 68)  # crescent cutout

    # Distant background skyline (silhouettes)
    bg_col = (146, 178, 204) if period == "day" else ((118, 78, 102) if period == "dusk" else (34, 44, 74))
    for bx, bw, bh in [(6, 12, 26), (19, 14, 32), (35, 16, 28), (53, 14, 34), (69, 12, 24), (82, 10, 29)]:
        arr[h-5-bh:h-5, bx:min(w-4, bx+bw)] = bg_col

    # Foreground detailed apartment buildings + rooftop details + lit windows!
    fg_col = (118, 142, 166) if period == "day" else ((78, 56, 76) if period == "dusk" else (24, 30, 52))
    fg_lit = (152, 174, 194) if period == "day" else ((136, 92, 96) if period == "dusk" else (36, 44, 72))
    win_on = (218, 236, 248) if period == "day" else ((255, 214, 118) if period == "dusk" else (255, 224, 132))
    bldgs = [(6, 15, 22), (23, 17, 27), (43, 13, 19), (58, 18, 25), (78, 13, 21)]
    for bi, (bx, bw, bh) in enumerate(bldgs):
        y0 = h - 5 - bh
        arr[y0:h-5, bx:min(w-4, bx+bw)] = fg_col
        arr[y0:h-5, bx:bx+2] = fg_lit  # sunlit/moonlit left edge
        # Rooftop antenna / parapet
        arr[y0-2:y0, bx+bw//2] = fg_col
        # Little apartment windows grid
        for wy in range(y0 + 3, h - 8, 5):
            for wx in range(bx + 3, min(w - 6, bx + bw - 3), 4):
                if period == "day" or ((wx * 7 + wy * 3 + bi) % 3 != 0):
                    arr[wy:wy+2, wx:wx+2] = win_on

    # Crisp wooden window mullions (2x3 classic apartment panes) + sill
    mull = tuple(max(0, c - 14) for c in frame_col)
    arr[3:h-5, w//2 - 1:w//2 + 2] = mull
    arr[h//2 - 1:h//2 + 1, 4:w-4] = mull
    arr[3:h-5, w//4:w//4 + 1] = mull
    arr[3:h-5, (3*w)//4:(3*w)//4 + 1] = mull
    arr[h-5:, :] = tuple(min(255, c + 12) for c in frame_col)
    arr[h-5, :] = tuple(max(0, c - 36) for c in frame_col)
    return arr


def tex_pleated_curtain(base_rgb, w=32, h=64):
    """Rich vertical pleated drapery texture with soft folds, tie-back ribbon & hem!"""
    arr = np.zeros((h, w, 3), dtype=np.uint8)
    r0, g0, b0 = base_rgb
    for y in range(h):
        for x in range(w):
            # 3 soft vertical sinusoidal cloth pleats across width
            pleat = math.sin((x / max(1, w - 1)) * math.pi * 6.0)
            # Slight vertical light gradient (brighter top, warmer deeper folds below)
            vshade = 1.04 - 0.12 * (y / float(h))
            fac = (0.94 + 0.16 * pleat) * vshade
            arr[y, x] = (
                int(np.clip(r0 * fac, 0, 255)),
                int(np.clip(g0 * fac, 0, 255)),
                int(np.clip(b0 * fac, 0, 255)),
            )
    # Top gathered header rings & soft tie-back sash at 62% height!
    arr[0:3, :] = (int(r0 * 0.72), int(g0 * 0.72), int(b0 * 0.72))
    ty = int(h * 0.62)
    arr[ty:ty+3, :] = (238, 228, 208)  # warm cream fabric tie-back ribbon!
    arr[ty+3, :] = (int(r0 * 0.65), int(g0 * 0.65), int(b0 * 0.65))
    arr[h-2:, :] = (int(r0 * 0.80), int(g0 * 0.80), int(b0 * 0.80))
    return arr


def add_draped_curtain(sc, obj_id, x0, x1, z_bot, z_top, base_rgb, is_left=True):
    """3D pinched & flared pleated drapery (upper gathered panel -> pinched tie-back -> flared lower skirt)!"""
    tex = tex_pleated_curtain(base_rgb)
    y_back, y_front = 0.04, 0.17
    z_tie = z_bot + (z_top - z_bot) * 0.36
    w = x1 - x0
    # Upper draped section (gathers smoothly inward toward the tie-back!)
    # Pinch toward outer edge (left curtain pinches left, right curtain pinches right)
    if is_left:
        px0, px1 = x0, x0 + w * 0.68
        fx0, fx1 = x0, x0 + w * 0.94
    else:
        px0, px1 = x1 - w * 0.68, x1
        fx0, fx1 = x1 - w * 0.94, x1
    # Upper trapezoid quad (front face) + pinched lower flared skirt quad!
    sc.add_quad(obj_id, (x0, y_front, z_top), (x1, y_front, z_top), (px1, y_front, z_tie), (px0, y_front, z_tie), tex[:40, :])
    sc.add_quad(obj_id, (px0, y_front, z_tie), (px1, y_front, z_tie), (fx1, y_front, z_bot), (fx0, y_front, z_bot), tex[40:, :])
    # Soft side thickness
    side_c = tuple(int(c * 0.78) for c in base_rgb)
    if is_left:
        sc.add_quad(obj_id, (x1, y_front, z_top), (x1, y_back, z_top), (px1, y_back, z_tie), (px1, y_front, z_tie), tex_solid(side_c))
        sc.add_quad(obj_id, (px1, y_front, z_tie), (px1, y_back, z_tie), (fx1, y_back, z_bot), (fx1, y_front, z_bot), tex_solid(side_c))
    else:
        sc.add_quad(obj_id, (x0, y_back, z_top), (x0, y_front, z_top), (px0, y_front, z_tie), (px0, y_back, z_tie), tex_solid(side_c))
        sc.add_quad(obj_id, (px0, y_back, z_tie), (px0, y_front, z_tie), (fx0, y_front, z_bot), (fx0, y_back, z_bot), tex_solid(side_c))
    # Curtain rod rings along top
    for ri in range(4):
        rx = x0 + (ri + 0.5) * (w / 4.0)
        sc.add_box(obj_id, rx - 0.03, rx + 0.03, 0.06, 0.16, z_top - 0.02, z_top + 0.06, {"default": (78, 90, 108)})


def tex_stove_front(w=40, h=46):
    arr = np.zeros((h, w, 3), dtype=np.uint8)
    arr[:, :] = (232, 230, 224)
    arr[0:8, :] = (244, 242, 236)
    arr[8, :] = (162, 160, 154)
    for kx in [5, 12, 24, 31]:
        arr[2:6, kx:kx+3] = (52, 56, 64)
        arr[2, kx+1] = (192, 198, 208)
    arr[11:13, 6:w-6] = (172, 180, 190)
    arr[11, 7:w-7] = (232, 238, 244)
    arr[15:35, 6:w-6] = (44, 50, 60)
    arr[17:33, 8:w-8] = (60, 68, 80)
    for i in range(9):
        arr[18+i, 11+i:14+i] = (118, 134, 150)
    arr[38, :] = (166, 162, 156)
    return arr


def tex_stove_top(w=40, h=40):
    arr = np.zeros((h, w, 3), dtype=np.uint8)
    arr[:, :] = (242, 240, 234)
    arr[3:h-3, 3:w-3] = (54, 58, 66)
    for bx, by in [(10, 10), (28, 10), (10, 28), (28, 28)]:
        arr[by-4:by+5, bx-4:bx+5] = (32, 36, 42)
        arr[by-2:by+3, bx-2:bx+3] = (86, 92, 104)
        arr[by, bx-4:bx+5] = (124, 130, 142)
        arr[by-4:by+5, bx] = (124, 130, 142)
    return arr


def tex_fridge_front(w=36, h=72):
    # Retro soft pastel mint-white / pearl fridge!
    arr = np.zeros((h, w, 3), dtype=np.uint8)
    arr[:, :] = (234, 242, 240)
    arr[:, 0:2] = (246, 252, 250)
    arr[:, w-2:] = (206, 218, 216)
    arr[25, :] = (146, 160, 158)
    arr[9:20, 4:7] = (166, 176, 184)
    arr[30:47, 4:7] = (166, 176, 184)
    arr[8:16, 15:23] = (252, 224, 116)
    arr[14:21, 24:31] = (156, 206, 236)
    arr[32:41, 14:23] = (242, 158, 138)
    return arr


def tex_cabinet_cream(w=48, h=28):
    # Airy cream-white shaker kitchen cabinets with warm brass handles!
    arr = np.zeros((h, w, 3), dtype=np.uint8)
    arr[:, :] = (236, 230, 218)
    arr[0:2, :] = (248, 244, 236)
    arr[h-2:, :] = (196, 188, 176)
    arr[4:h-4, 4:w//2-3] = (224, 218, 204)
    arr[4:h-4, w//2+3:w-4] = (224, 218, 204)
    arr[:, w//2] = (176, 168, 156)
    arr[h-9:h-4, w//2 - 4:w//2 - 2] = (218, 178, 92)
    arr[h-9:h-4, w//2 + 3:w//2 + 5] = (218, 178, 92)
    return arr


def tex_cabinet_navy(w=48, h=28):
    # Modern slate-navy cabinet front for TV console & side sideboard!
    arr = np.zeros((h, w, 3), dtype=np.uint8)
    arr[:, :] = (68, 86, 106)
    arr[0:2, :] = (92, 112, 134)
    arr[h-2:, :] = (46, 60, 76)
    arr[4:h-4, 4:w//2-3] = (58, 74, 92)
    arr[4:h-4, w//2+3:w-4] = (58, 74, 92)
    arr[:, w//2] = (38, 50, 64)
    arr[h-10:h-6, w//2 - 5:w//2 - 2] = (228, 192, 110)
    arr[h-10:h-6, w//2 + 3:w//2 + 6] = (228, 192, 110)
    return arr


def tex_sofa_sage(w=72, h=28):
    # Warm Sage-Olive upholstered sofa fabric (pops richly off the honey-oak floor & ivory rug!)
    arr = np.zeros((h, w, 3), dtype=np.uint8)
    arr[:, :] = (122, 146, 116)
    arr[0:4, :] = (148, 172, 140)
    arr[h-4:, :] = (92, 114, 88)
    for y in range(5, h - 5, 4):
        for x in range(4, w - 4, 5):
            arr[y, x] = (134, 158, 128)
    for sx in [w//3, (2*w)//3]:
        arr[:, sx] = (68, 86, 66)
        arr[:, sx-1] = (98, 120, 94)
    for cx in [w//6, w//2, (5*w)//6]:
        arr[h//2, cx] = (74, 92, 72)
        arr[h//2 + 1, cx] = (146, 170, 138)
    return arr



def tex_corkboard(w=34, h=26):
    arr = np.zeros((h, w, 3), dtype=np.uint8)
    arr[:, :] = (138, 98, 62)
    arr[2:h-2, 2:w-2] = (196, 154, 106)
    # Pinned Polaroids & sticky notes!
    arr[5:13, 5:13] = (246, 242, 232); arr[6:11, 6:12] = (118, 168, 192); arr[5, 8] = (212, 68, 62)
    arr[6:13, 16:23] = (252, 230, 132); arr[6, 19] = (78, 146, 98)
    arr[14:21, 10:18] = (244, 184, 158); arr[14, 14] = (86, 134, 178)
    arr[13:21, 21:29] = (246, 242, 232); arr[14:19, 22:28] = (146, 176, 124); arr[13, 25] = (212, 68, 62)
    return arr

def tex_knitted_blanket(w=24, h=24):
    # Warm textured terracotta-rust knitted throw blanket!
    arr = np.zeros((h, w, 3), dtype=np.uint8)
    for y in range(h):
        for x in range(w):
            if (x + y) % 3 == 0:
                arr[y, x] = (224, 136, 84)
            elif y % 4 == 0:
                arr[y, x] = (182, 92, 56)
            else:
                arr[y, x] = (206, 114, 70)
    arr[h-2:, ::2] = (238, 186, 134)  # tassel fringe
    return arr

def tex_poster(w=26, h=34):
    arr = np.zeros((h, w, 3), dtype=np.uint8)
    arr[:, :] = (64, 78, 94)
    arr[2:h-2, 2:w-2] = (246, 240, 228)
    arr[6:18, 5:w-5] = (96, 166, 194)
    arr[18:26, 5:w-5] = (224, 132, 92)
    arr[9:14, 11:16] = (250, 214, 108)
    return arr


def tex_dining_top(w=52, h=42):
    arr = np.zeros((h, w, 3), dtype=np.uint8)
    arr[:, :] = (206, 164, 114)
    arr[0:2, :] = (226, 186, 138)
    # Soft teal-sage table runner down the center
    arr[:, w//2 - 7:w//2 + 7] = (106, 154, 152)
    arr[:, w//2 - 7] = (78, 118, 118)
    arr[:, w//2 + 6] = (78, 118, 118)
    return arr


# =========================================================================
# 3D Multi-Primitive Mesh Builder (Fixed Outward Winding on Cylinders & Domes!)
# =========================================================================
class Scene3D:
    def __init__(self):
        self.objects = {}
        self.shadows = {}
        self.colliders_3d = {}
        self.obj_verts = []
        self.obj_groups = {}

    def add_shadow(self, obj_id, cx, cy, rx, ry, alpha=105):
        self.shadows.setdefault(obj_id, []).append((cx, cy, rx, ry, alpha))

    def set_collider(self, obj_id, x0, x1, y0, y1):
        self.colliders_3d[obj_id] = (x0, x1, y0, y1)

    def add_quad(self, obj_id, p0, p1, p2, p3, tex, outward_hint=None):
        q0, q1, q2, q3 = [np.array(p, dtype=np.float64) for p in (p0, p1, p2, p3)]
        if outward_hint is not None:
            n = np.cross(q1 - q0, q2 - q0)
            if np.dot(n, outward_hint) < 0:
                q1, q3 = q3, q1  # Guarantee outward normal so front faces NEVER get culled!
        self.objects.setdefault(obj_id, []).append((q0, q1, q2, q3, tex))
        base = len(self.obj_verts) + 1
        self.obj_verts.extend([tuple(q0), tuple(q1), tuple(q2), tuple(q3)])
        self.obj_groups.setdefault(obj_id, []).append((base, base+1, base+2, base+3))

    def add_box(self, obj_id, x0, x1, y0, y1, z0, z1, tex_map):
        def get_t(face):
            t = tex_map.get(face, tex_map.get("default", (180, 150, 120))) if isinstance(tex_map, dict) else tex_map
            return tex_solid(t) if isinstance(t, tuple) else t

        skip = tex_map.get("skip", ()) if isinstance(tex_map, dict) else ()
        faces = {
            "top":   ((x0,y0,z1), (x1,y0,z1), (x1,y1,z1), (x0,y1,z1)),
            "front": ((x0,y1,z1), (x1,y1,z1), (x1,y1,z0), (x0,y1,z0)),
            "left":  ((x0,y0,z1), (x0,y1,z1), (x0,y1,z0), (x0,y0,z0)),
            "right": ((x1,y1,z1), (x1,y0,z1), (x1,y0,z0), (x1,y1,z0)),
            "back":  ((x1,y0,z1), (x0,y0,z1), (x0,y0,z0), (x1,y0,z0)),
        }
        for fname, pts in faces.items():
            if fname in skip:
                continue
            self.add_quad(obj_id, pts[0], pts[1], pts[2], pts[3], get_t(fname))

    def add_cylinder(self, obj_id, cx, cy, z0, z1, r_bot, r_top, col_side, col_top=None, segs=12):
        ts = tex_solid(col_side)
        tt = tex_solid(col_top if col_top else col_side)
        for i in range(segs):
            a0 = 2.0 * math.pi * i / segs
            a1 = 2.0 * math.pi * (i + 1) / segs
            amid = 0.5 * (a0 + a1)
            out_dir = np.array([math.cos(amid), math.sin(amid), 0.0], dtype=np.float64)
            b0 = (cx + r_bot * math.cos(a0), cy + r_bot * math.sin(a0), z0)
            b1 = (cx + r_bot * math.cos(a1), cy + r_bot * math.sin(a1), z0)
            t1 = (cx + r_top * math.cos(a1), cy + r_top * math.sin(a1), z1)
            t0 = (cx + r_top * math.cos(a0), cy + r_top * math.sin(a0), z1)
            self.add_quad(obj_id, b0, b1, t1, t0, ts, outward_hint=out_dir)
            if r_top > 0.01:
                c_top = (cx, cy, z1)
                self.add_quad(obj_id, c_top, t0, t1, c_top, tt, outward_hint=np.array([0.0, 0.0, 1.0]))

    def add_ellipsoid(self, obj_id, cx, cy, cz, rx, ry, rz, col_main, col_top=None, half_only=False, segs=12):
        """100% solid, guaranteed-outward-normal 3D plump pillow / kettle / leaf crown!"""
        lat_vals = [0.0, 0.35, 0.72, 1.0] if half_only else [-0.85, -0.35, 0.25, 0.75, 1.0]
        for r_i in range(len(lat_vals) - 1):
            phi0 = lat_vals[r_i] * math.pi * 0.5
            phi1 = lat_vals[r_i + 1] * math.pi * 0.5
            pm = 0.5 * (phi0 + phi1)
            col = col_top if (pm > 0.35 and col_top) else col_main
            tc = tex_solid(col)
            for s in range(segs):
                a0 = 2.0 * math.pi * s / segs
                a1 = 2.0 * math.pi * (s + 1) / segs
                am = 0.5 * (a0 + a1)
                out_dir = np.array([
                    math.cos(pm) * math.cos(am),
                    math.cos(pm) * math.sin(am),
                    math.sin(pm),
                ], dtype=np.float64)
                def sp(phi, a):
                    return (
                        cx + rx * math.cos(phi) * math.cos(a),
                        cy + ry * math.cos(phi) * math.sin(a),
                        cz + rz * math.sin(phi),
                    )
                p0 = sp(phi0, a0); p1 = sp(phi0, a1); p2 = sp(phi1, a1); p3 = sp(phi1, a0)
                self.add_quad(obj_id, p0, p1, p2, p3, tc, outward_hint=out_dir)

    def rasterize_objects(self, obj_ids, add_selout=True):
        zbuf = np.full((H, W), np.inf, dtype=np.float64)
        cbuf = np.zeros((H, W, 4), dtype=np.uint8)
        nbuf = np.zeros((H, W, 4), dtype=np.uint8)
        nbuf[:, :, 0] = 128; nbuf[:, :, 1] = 128; nbuf[:, :, 2] = 255; nbuf[:, :, 3] = 0

        sh_img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        sd = ImageDraw.Draw(sh_img)
        for oid in obj_ids:
            for (cx, cy, rx, ry, alpha) in self.shadows.get(oid, []):
                pts_o, pts_i = [], []
                for k in range(16):
                    ang = 2.0 * math.pi * k / 16.0
                    po = project_pt((cx + rx * 1.12 * math.cos(ang), cy + ry * 1.12 * math.sin(ang), 0.004))
                    pi = project_pt((cx + rx * 0.84 * math.cos(ang), cy + ry * 0.84 * math.sin(ang), 0.004))
                    if po: pts_o.append((po[0], po[1]))
                    if pi: pts_i.append((pi[0], pi[1]))
                if len(pts_o) >= 3: sd.polygon(pts_o, fill=(28, 22, 18, int(alpha * 0.48)))
                if len(pts_i) >= 3: sd.polygon(pts_i, fill=(24, 18, 14, alpha))
        sh_arr = np.array(sh_img)

        for oid in obj_ids:
            for (p0, p1, p2, p3, tex) in self.objects.get(oid, []):
                e1 = p1 - p0; e2 = p2 - p0
                n_world = np.cross(e1, e2)
                nlen = np.linalg.norm(n_world)
                if nlen < 1e-9:
                    continue
                n_world /= nlen
                centroid = (p0 + p1 + p2 + p3) * 0.25
                if np.dot(n_world, CAM_POS - centroid) <= 0:
                    continue

                nx_c = float(np.dot(n_world, right))
                ny_c = float(np.dot(n_world, up))
                nz_c = float(np.dot(n_world, -fwd))
                nmag = math.sqrt(nx_c*nx_c + ny_c*ny_c + nz_c*nz_c) + 1e-9
                nx_c /= nmag; ny_c /= nmag; nz_c /= nmag
                ncol = np.array([
                    int(np.clip((nx_c * 0.5 + 0.5) * 255.0, 0, 255)),
                    int(np.clip((ny_c * 0.5 + 0.5) * 255.0, 0, 255)),
                    int(np.clip((nz_c * 0.5 + 0.5) * 255.0, 0, 255)),
                    255,
                ], dtype=np.uint8)

                plane_tint = 1.03 if n_world[2] > 0.65 else (0.93 if abs(n_world[0]) > 0.65 else 0.98)

                pr = [project_pt(p) for p in (p0, p1, p2, p3)]
                if any(x is None for x in pr):
                    continue
                th, tw = tex.shape[:2]

                for (ia, ib, ic, uva, uvb, uvc) in [
                    (0, 1, 2, (0.0, 0.0), (1.0, 0.0), (1.0, 1.0)),
                    (0, 2, 3, (0.0, 0.0), (1.0, 1.0), (0.0, 1.0)),
                ]:
                    x0, y0, z0 = pr[ia]; x1, y1, z1 = pr[ib]; x2, y2, z2 = pr[ic]
                    min_x = max(0, int(math.floor(min(x0, x1, x2))))
                    max_x = min(W - 1, int(math.ceil(max(x0, x1, x2))))
                    min_y = max(0, int(math.floor(min(y0, y1, y2))))
                    max_y = min(H - 1, int(math.ceil(max(y0, y1, y2))))
                    if min_x > max_x or min_y > max_y:
                        continue
                    denom = (y1 - y2) * (x0 - x2) + (x2 - x1) * (y0 - y2)
                    if abs(denom) < 1e-6:
                        continue
                    yy, xx = np.mgrid[min_y:max_y+1, min_x:max_x+1]
                    px_c = xx + 0.5; py_c = yy + 0.5
                    w0 = ((y1 - y2) * (px_c - x2) + (x2 - x1) * (py_c - y2)) / denom
                    w1 = ((y2 - y0) * (px_c - x2) + (x0 - x2) * (py_c - y2)) / denom
                    w2 = 1.0 - w0 - w1
                    mask = (w0 >= -1e-4) & (w1 >= -1e-4) & (w2 >= -1e-4)
                    if not np.any(mask):
                        continue
                    inv_z = w0 / z0 + w1 / z1 + w2 / z2
                    z = 1.0 / np.where(inv_z > 1e-9, inv_z, 1e-9)
                    sub_z = zbuf[min_y:max_y+1, min_x:max_x+1]
                    hit = mask & (z < sub_z)
                    if not np.any(hit):
                        continue
                    u_uv = (w0 * (uva[0] / z0) + w1 * (uvb[0] / z1) + w2 * (uvc[0] / z2)) * z
                    v_uv = (w0 * (uva[1] / z0) + w1 * (uvb[1] / z1) + w2 * (uvc[1] / z2)) * z
                    tu = np.clip((u_uv * tw).astype(np.int32), 0, tw - 1)
                    tv = np.clip((v_uv * th).astype(np.int32), 0, th - 1)
                    sampled = np.clip(tex[tv, tu].astype(np.float32) * plane_tint, 0, 255).astype(np.uint8)

                    sub_z[hit] = z[hit]
                    sub_c = cbuf[min_y:max_y+1, min_x:max_x+1]
                    sub_c[hit, :3] = sampled[hit]
                    sub_c[hit, 3] = 255
                    sub_n = nbuf[min_y:max_y+1, min_x:max_x+1]
                    sub_n[hit] = ncol

        if add_selout:
            alpha = cbuf[:, :, 3] > 0
            dil = np.zeros_like(alpha)
            nb_rgb = np.zeros((H, W, 3), dtype=np.float32)
            nb_cnt = np.zeros((H, W), dtype=np.float32)
            for dy, dx in [(-1, 0), (1, 0), (0, -1), (0, 1)]:
                sy0, sy1 = max(0, -dy), min(H, H - dy)
                sx0, sx1 = max(0, -dx), min(W, W - dx)
                dy0, dy1 = max(0, dy), min(H, H + dy)
                dx0, dx1 = max(0, dx), min(W, W + dx)
                m = alpha[sy0:sy1, sx0:sx1]
                dil[dy0:dy1, dx0:dx1] |= m
                nb_rgb[dy0:dy1, dx0:dx1] += cbuf[sy0:sy1, sx0:sx1, :3] * m[:, :, None]
                nb_cnt[dy0:dy1, dx0:dx1] += m
            ring = dil & (~alpha)
            avg = nb_rgb / np.maximum(1.0, nb_cnt[:, :, None])
            sel = np.clip(avg * 0.44, 34, 120).astype(np.uint8)
            cbuf[ring, :3] = sel[ring]
            cbuf[ring, 3] = 255
            nbuf[ring] = [128, 128, 255, 255]

        if np.any(sh_arr[:, :, 3] > 0):
            empty = cbuf[:, :, 3] == 0
            has_sh = empty & (sh_arr[:, :, 3] > 0)
            cbuf[has_sh] = sh_arr[has_sh]
            nbuf[has_sh, :3] = [128, 168, 245]
            nbuf[has_sh, 3] = sh_arr[has_sh, 3]

        return cbuf, nbuf, zbuf


def build_v4_living_3d():
    sc = Scene3D()
    x0, x1, y0, y1, z1 = ROOM_X0, ROOM_X1, ROOM_Y0, ROOM_Y1, ROOM_Z1
    split_x = 1.25

    # 1. ROOM SHELL (Light honey-oak + sage-cream tiles + alabaster walls + slate-wood rim)
    t_wood = tex_wood_planks()
    t_tile = tex_tiles()
    t_wall_b = tex_wall_cream(is_back=True)
    t_wall_s = tex_wall_cream(is_back=False)
    rim_top = (182, 152, 118)
    rim_front = (116, 98, 82)

    sc.add_quad("shell", (x0, y0, 0.0), (split_x, y0, 0.0), (split_x, y1, 0.0), (x0, y1, 0.0), t_wood)
    sc.add_quad("shell", (split_x, y0, 0.0), (x1, y0, 0.0), (x1, y1, 0.0), (split_x, y1, 0.0), t_tile)
    sc.add_box("shell", x0 - 0.18, -0.62, y1, y1 + 0.16, -0.18, 0.02, {"top": rim_top, "front": rim_front, "default": rim_front})
    sc.add_box("shell", 0.62, x1 + 0.18, y1, y1 + 0.16, -0.18, 0.02, {"top": rim_top, "front": rim_front, "default": rim_front})
    sc.add_box("shell", -0.68, 0.68, y1, y1 + 0.48, -0.18, 0.02, {"top": (206, 168, 122), "front": rim_front, "default": rim_front})

    sc.add_quad("shell", (x0, y0, z1), (x1, y0, z1), (x1, y0, 0.0), (x0, y0, 0.0), t_wall_b)
    sc.add_quad("shell", (x0, y1, z1), (x0, y0, z1), (x0, y0, 0.0), (x0, y1, 0.0), t_wall_s)
    sc.add_quad("shell", (x1, y0, z1), (x1, y1, z1), (x1, y1, 0.0), (x1, y0, 0.0), t_wall_s)

    sc.add_box("shell", x0 - 0.18, x1 + 0.18, -0.18, 0.0, z1, z1 + 0.10, {"top": rim_top, "front": rim_front, "default": rim_front})
    sc.add_box("shell", x0 - 0.18, x0, 0.0, y1 + 0.16, 0.0, z1 + 0.10, {"top": rim_top, "front": rim_front, "skip": ("right",), "default": rim_front})
    sc.add_box("shell", x1, x1 + 0.18, 0.0, y1 + 0.16, 0.0, z1 + 0.10, {"top": rim_top, "front": rim_front, "skip": ("left",), "default": rim_front})

    # 2. FLOOR & WALL PROPS (Separate window frame + swaying curtains!)
    sc.add_quad("sandstone_rug", (-2.15, 0.90, 0.012), (0.85, 0.90, 0.012), (0.85, 3.85, 0.012), (-2.15, 3.85, 0.012), tex_rug())
    sc.add_box("entry_mat", -0.50, 0.50, y1 + 0.02, y1 + 0.40, 0.02, 0.045, {"top": (196, 112, 86), "default": (142, 78, 58)})

    sc.add_box("door_wood", x0, x0 + 0.07, 1.50, 2.65, 0.0, 2.22, {"right": tex_door(), "top": (188, 178, 164), "front": (176, 166, 152), "default": (188, 178, 164)})

    # Separate window_frame (static) and curtain_left / curtain_right (live animated cloth breeze in Phaser 4!)
    sc.add_box("window_frame", -1.62, 0.34, 0.0, 0.08, 1.08, 2.42, {"front": tex_window(), "top": (214, 206, 194), "default": (204, 196, 184)})
    sc.add_box("window_frame", -2.02, 0.74, 0.06, 0.14, 2.42, 2.50, {"default": (72, 86, 104)})
    add_draped_curtain(sc, "curtain_left", -1.98, -1.36, 0.94, 2.44, (224, 152, 118), is_left=True)
    add_draped_curtain(sc, "curtain_right", 0.08, 0.70, 0.94, 2.44, (224, 152, 118), is_left=False)

    sc.add_box("wall_poster", 0.88, 1.40, 0.0, 0.06, 1.56, 2.28, {"front": tex_poster(), "default": (68, 84, 102)})
    # Corkboard with pinned photos/notes between bookshelf & window (inspired by image_e4f71d.jpg!)
    sc.add_box("corkboard", -2.36, -1.78, 0.0, 0.06, 1.56, 2.12, {"front": tex_corkboard(), "default": (132, 94, 58)})
    # Trailing Hanging Ivy Vines cascading down from top of bookshelf!
    sc.add_ellipsoid("bookshelf", -2.62, 0.36, 2.30, 0.22, 0.18, 0.16, (72, 138, 78), (108, 174, 104), half_only=False, segs=8)
    for vi, (vx, vz) in enumerate([(-2.46, 2.08), (-2.42, 1.88), (-2.48, 1.68), (-2.56, 2.00), (-2.54, 1.78)]):
        sc.add_ellipsoid("bookshelf", vx, 0.54, vz, 0.09, 0.06, 0.10, (68, 134, 76), (104, 172, 102), half_only=False, segs=6)
    # Cozy pair of leather boots neatly tucked by the bedroom door!
    sc.add_box("door_wood", x0 + 0.10, x0 + 0.28, 2.70, 2.86, 0.0, 0.26, {"default": (118, 76, 48)})
    sc.add_box("door_wood", x0 + 0.10, x0 + 0.28, 2.90, 3.06, 0.0, 0.26, {"default": (118, 76, 48)})

    # Airy Cream-White Upper Cabinets + Stainless Hood
    sc.add_box("upper_cabinets", 1.72, x1 - 0.02, 0.0, 0.44, 1.74, 2.48, {"front": tex_cabinet_cream(), "top": (244, 240, 230), "left": (214, 208, 196), "default": (228, 222, 210)})
    sc.add_box("upper_cabinets", x1 - 0.46, x1 - 0.02, 0.44, 2.20, 1.74, 2.48, {"left": tex_cabinet_cream(), "top": (244, 240, 230), "front": (214, 208, 196), "default": (228, 222, 210)})
    sc.add_box("upper_cabinets", 1.78, 2.54, 0.02, 0.50, 1.58, 1.74, {"front": (196, 204, 212), "top": (218, 224, 230), "default": (172, 180, 188)})

    # 3. Y-SORTED PROPS (Solid Plump Pillows, Clean Split Kitchen Counters, Rich Colors!)
    sc.add_box("bookshelf", -3.48, -2.42, 0.04, 0.54, 0.0, 2.22, {"front": tex_bookshelf_front(), "top": (224, 190, 146), "right": (186, 150, 108), "default": (204, 168, 122)})
    sc.add_shadow("bookshelf", -2.95, 0.36, 0.58, 0.30, 100)
    sc.set_collider("bookshelf", -3.50, -2.40, 0.0, 0.62)

    # Slate-Navy Side Console + Warm Oak Top + Terracotta Bowl
    sc.add_box("side_console", x0 + 0.04, x0 + 0.64, 3.05, 4.02, 0.0, 0.68, {"right": tex_cabinet_navy(), "front": (58, 74, 92), "default": (68, 86, 106)})
    sc.add_box("side_console", x0 + 0.02, x0 + 0.66, 3.02, 4.05, 0.68, 0.76, {"top": (212, 174, 126), "default": (172, 134, 92)})
    sc.add_cylinder("side_console", x0 + 0.34, 3.52, 0.76, 0.90, 0.10, 0.16, (214, 114, 88), (242, 172, 124), segs=10)
    sc.add_shadow("side_console", x0 + 0.36, 3.56, 0.38, 0.54, 105)
    sc.set_collider("side_console", x0, x0 + 0.70, 3.00, 4.08)

    # Brass Floor Lamp with Warm Cream Shade
    sc.add_cylinder("floor_lamp", 1.02, 0.36, 0.0, 0.08, 0.16, 0.14, (194, 158, 86), (222, 188, 112), segs=12)
    sc.add_cylinder("floor_lamp", 1.02, 0.36, 0.08, 1.44, 0.035, 0.035, (206, 172, 98), (228, 196, 122), segs=8)
    sc.add_cylinder("floor_lamp", 1.02, 0.36, 1.38, 1.78, 0.24, 0.15, (250, 236, 192), (242, 220, 168), segs=12)
    sc.add_shadow("floor_lamp", 1.02, 0.38, 0.22, 0.16, 95)
    sc.set_collider("floor_lamp", 0.82, 1.22, 0.16, 0.56)

    # Solid Organic Potted Plant (Fixed Outward Winding -> Full Lush 3D Pot & Crown!)
    sc.add_cylinder("potted_plant", 1.42, 0.38, 0.0, 0.42, 0.14, 0.21, (196, 108, 76), (108, 70, 46), segs=12)
    sc.add_ellipsoid("potted_plant", 1.42, 0.38, 0.62, 0.28, 0.26, 0.30, (78, 146, 88), (112, 182, 114), half_only=False, segs=10)
    sc.add_ellipsoid("potted_plant", 1.28, 0.46, 0.66, 0.18, 0.18, 0.20, (92, 162, 98), (126, 194, 124), half_only=False, segs=8)
    sc.add_ellipsoid("potted_plant", 1.54, 0.34, 0.68, 0.18, 0.18, 0.20, (68, 134, 78), (102, 170, 106), half_only=False, segs=8)
    sc.add_shadow("potted_plant", 1.42, 0.42, 0.24, 0.18, 100)
    sc.set_collider("potted_plant", 1.20, 1.64, 0.18, 0.60)

    # WARM SAGE-OLIVE 3-SEAT SHARED SOFA with SOLID PLUMP Coral & Mustard Throw Pillows!
    sc.add_box("sofa_mygal", -1.72, 0.44, 0.42, 0.74, 0.42, 1.08, {"front": tex_sofa_sage(), "top": (150, 174, 142), "default": (106, 130, 102)})
    sc.add_box("sofa_mygal", -1.72, 0.44, 0.74, 1.36, 0.14, 0.52, {"top": tex_sofa_sage(), "front": (112, 136, 108), "default": (98, 122, 94)})
    sc.add_box("sofa_mygal", -1.92, -1.70, 0.42, 1.38, 0.14, 0.74, {"top": (146, 170, 138), "front": (110, 134, 106), "left": (96, 118, 92), "default": (104, 128, 100)})
    sc.add_box("sofa_mygal", 0.42, 0.64, 0.42, 1.38, 0.14, 0.74, {"top": (146, 170, 138), "front": (110, 134, 106), "right": (96, 118, 92), "default": (104, 128, 100)})
    for lx in (-1.84, 0.46):
        sc.add_box("sofa_mygal", lx, lx + 0.14, 1.20, 1.34, 0.0, 0.14, {"default": (124, 88, 56)})
    # 100% Solid Plump Throw Pillows (Warm Terracotta-Coral + Sunny Mustard-Gold!)
    sc.add_ellipsoid("sofa_mygal", -1.38, 0.88, 0.68, 0.24, 0.14, 0.24, (216, 106, 82), (238, 138, 110), half_only=False, segs=12)
    sc.add_ellipsoid("sofa_mygal", 0.10, 0.88, 0.68, 0.24, 0.14, 0.24, (226, 178, 76), (244, 206, 114), half_only=False, segs=12)
    # Warm knitted terracotta throw blanket draped over the backrest of the olive sofa!
    sc.add_box("sofa_mygal", -0.82, -0.18, 0.40, 0.78, 0.72, 1.12, {"front": tex_knitted_blanket(), "top": tex_knitted_blanket(), "default": (196, 104, 66)})
    sc.add_shadow("sofa_mygal", -0.64, 0.96, 1.38, 0.54, 115)
    sc.set_collider("sofa_mygal", -1.96, 0.68, 0.40, 1.44)

    # COFFEE TABLE (White-painted legs + Warm Oak Top + Coral & Mint Mugs + Remote)
    for lx in (-1.22, -0.06):
        sc.add_box("coffee_table", lx, lx + 0.10, 1.88, 2.46, 0.0, 0.38, {"default": (222, 216, 206)})
    sc.add_box("coffee_table", -1.30, 0.06, 1.84, 2.52, 0.36, 0.48, {"top": (208, 166, 118), "front": (168, 128, 86), "default": (158, 118, 78)})
    sc.add_cylinder("mug_mint", -0.94, 2.12, 0.48, 0.62, 0.07, 0.075, (124, 182, 174), (118, 76, 48), segs=10)
    sc.add_cylinder("mug_coral", -0.32, 2.16, 0.48, 0.62, 0.07, 0.075, (222, 116, 92), (112, 72, 46), segs=10)
    sc.add_box("coffee_table", -0.70, -0.50, 2.24, 2.34, 0.48, 0.53, {"top": (54, 60, 70), "default": (40, 44, 52)})
    # Stack of 2 hardcover books + tiny daisy flower vase on the coffee table!
    sc.add_box("coffee_table", -1.16, -0.84, 1.94, 2.18, 0.48, 0.55, {"top": (182, 76, 68), "front": (236, 228, 212), "default": (146, 58, 52)})
    sc.add_box("coffee_table", -1.14, -0.86, 1.96, 2.16, 0.55, 0.61, {"top": (82, 134, 152), "front": (236, 228, 212), "default": (62, 104, 118)})
    sc.add_cylinder("coffee_table", -0.58, 2.00, 0.48, 0.66, 0.055, 0.065, (186, 214, 218), (146, 186, 182), segs=8)
    sc.add_ellipsoid("coffee_table", -0.58, 2.00, 0.72, 0.11, 0.10, 0.09, (92, 154, 88), (248, 246, 232), half_only=False, segs=8)
    sc.add_shadow("coffee_table", -0.62, 2.22, 0.74, 0.38, 105)
    sc.set_collider("coffee_table", -1.34, 0.10, 1.82, 2.56)

    # BACK-FACING TV + SLATE-NAVY MEDIA CONSOLE!
    sc.add_box("tv_stand", -1.32, 0.08, 3.24, 3.78, 0.08, 0.50, {"front": tex_cabinet_navy(), "default": (58, 74, 92)})
    sc.add_box("tv_stand", -1.34, 0.10, 3.22, 3.80, 0.50, 0.58, {"top": (208, 166, 118), "front": (168, 128, 86), "default": (158, 118, 78)})
    sc.add_box("tv_stand", -1.24, -1.12, 3.60, 3.74, 0.0, 0.08, {"default": (46, 58, 72)})
    sc.add_box("tv_stand", -0.12, 0.00, 3.60, 3.74, 0.0, 0.08, {"default": (46, 58, 72)})
    sc.add_box("tv_stand", -0.74, -0.50, 3.44, 3.56, 0.58, 0.68, {"default": (44, 48, 56)})
    sc.add_box("tv_stand", -1.20, -0.04, 3.46, 3.56, 0.66, 1.36, {"front": (46, 52, 62), "top": (96, 134, 174), "left": (36, 40, 48), "right": (36, 40, 48), "default": (42, 46, 56)})
    sc.add_box("tv_stand", -0.96, -0.28, 3.56, 3.60, 0.82, 1.20, {"front": (36, 40, 48), "default": (32, 36, 44)})
    sc.add_shadow("tv_stand", -0.62, 3.54, 0.76, 0.32, 110)
    sc.set_collider("tv_stand", -1.36, 0.12, 3.22, 3.82)

    # CLEAN SPLIT L-KITCHEN (ZERO overlap between stove, counter_back, and counter_side!)
    # A) Stove + 100% Solid Rounded Cherry-Red Kettle (X: 1.78..2.52, Y: 0.06..0.82)
    sc.add_box("stove_kettle_mygal", 1.78, 2.52, 0.06, 0.82, 0.0, 0.92, {"front": tex_stove_front(), "top": tex_stove_top(), "left": (212, 210, 204), "default": (222, 220, 214)})
    sc.add_box("stove_kettle_mygal", 1.78, 2.52, 0.04, 0.14, 0.92, 1.08, {"front": (240, 238, 232), "top": (248, 246, 240), "default": (222, 220, 214)})
    sc.add_ellipsoid("red_kettle", 2.00, 0.36, 1.02, 0.14, 0.14, 0.13, (206, 62, 54), (234, 96, 82), half_only=False, segs=12)
    sc.add_cylinder("red_kettle", 2.00, 0.36, 1.13, 1.24, 0.06, 0.06, (44, 48, 56), (68, 74, 84), segs=8)
    sc.add_shadow("stove_kettle_mygal", 2.15, 0.50, 0.42, 0.40, 95)
    sc.set_collider("stove_kettle_mygal", 1.76, 2.54, 0.0, 0.86)

    # B) Slim Side Counter strictly PARALLEL to the Right Wall ONLY (X: 3.04..3.68, Y: 0.06..2.08)
    # Leaves a clean 0.52m gap to the right of the stove (X: 1.78..2.52) -> ZERO overlap in 3D or 2D!
    sc.add_box("counter_side", x1 - 0.66, x1 - 0.02, 0.06, 2.08, 0.0, 0.84, {"left": tex_cabinet_cream(), "front": (214, 208, 196), "default": (224, 218, 206)})
    sc.add_box("counter_side", x1 - 0.68, x1 - 0.02, 0.04, 2.10, 0.84, 0.92, {"top": (212, 174, 126), "left": (176, 138, 94), "front": (176, 138, 94), "default": (176, 138, 94)})
    sc.add_box("counter_side", x1 - 0.54, x1 - 0.18, 0.24, 0.54, 0.92, 1.12, {"left": (182, 206, 204), "front": (168, 192, 190), "top": (146, 166, 166), "default": (168, 192, 190)})
    sc.add_box("counter_side", x1 - 0.54, x1 - 0.16, 1.00, 1.66, 0.92, 0.95, {"top": (162, 174, 184), "default": (122, 134, 144)})
    sc.add_shadow("counter_side", x1 - 0.36, 1.08, 0.38, 1.02, 85)
    sc.set_collider("counter_side", x1 - 0.72, x1, 0.0, 2.12)

    # D) Retro Mint-Pearl White Fridge along Right Wall
    sc.add_box("fridge", x1 - 0.84, x1 - 0.04, 2.14, 3.06, 0.0, 2.02, {"left": tex_fridge_front(), "front": (224, 234, 232), "top": (244, 250, 248), "default": (218, 228, 226)})
    sc.add_shadow("fridge", x1 - 0.46, 2.64, 0.48, 0.52, 115)
    sc.set_collider("fridge", x1 - 0.88, x1, 2.12, 3.10)

    # E) Fresh White-Legged Dining Table + Teal Runner + Fruit Bowl + Painted Sage-Wood Chairs!
    sc.add_box("chair_back", 1.72, 2.16, 2.08, 2.48, 0.0, 0.44, {"top": (206, 166, 118), "default": (222, 216, 206)})
    sc.add_box("chair_back", 1.72, 2.16, 2.08, 2.16, 0.44, 0.94, {"front": (224, 218, 208), "top": (238, 232, 222), "default": (204, 198, 188)})
    sc.add_shadow("chair_back", 1.94, 2.30, 0.28, 0.22, 90)
    sc.set_collider("chair_back", 1.68, 2.20, 2.04, 2.48)

    sc.add_box("dining_table", 1.46, 2.42, 2.50, 3.30, 0.68, 0.78, {"top": tex_dining_top(), "front": (176, 138, 94), "default": (168, 130, 88)})
    for lx, ly in [(1.50, 2.54), (2.30, 2.54), (1.50, 3.18), (2.30, 3.18)]:
        sc.add_box("dining_table", lx, lx + 0.08, ly, ly + 0.08, 0.0, 0.68, {"default": (224, 218, 208)})
    sc.add_cylinder("fruit_bowl", 1.94, 2.90, 0.78, 0.90, 0.09, 0.16, (218, 114, 84), (242, 194, 84), segs=10)
    sc.add_shadow("dining_table", 1.94, 2.94, 0.56, 0.44, 105)
    sc.set_collider("dining_table", 1.44, 2.44, 2.48, 3.34)

    sc.add_box("chair_front", 1.72, 2.16, 3.24, 3.64, 0.0, 0.44, {"top": (206, 166, 118), "default": (222, 216, 206)})
    sc.add_box("chair_front", 1.72, 2.16, 3.56, 3.64, 0.44, 0.94, {"front": (224, 218, 208), "top": (238, 232, 222), "default": (204, 198, 188)})
    sc.add_shadow("chair_front", 1.94, 3.46, 0.28, 0.22, 95)
    sc.set_collider("chair_front", 1.68, 2.20, 3.24, 3.68)

    return sc


def main():
    sc = build_v4_living_3d()

    shell_c, shell_n, _ = sc.rasterize_objects(["shell"], add_selout=False)
    bg = np.full((H, W, 3), [22, 20, 24], dtype=np.uint8)
    mask_s = shell_c[:, :, 3] > 0
    shell_rgb = np.where(mask_s[:, :, None], shell_c[:, :, :3], bg)
    shell_n_rgb = np.where(mask_s[:, :, None], shell_n[:, :, :3], np.array([128, 128, 255], dtype=np.uint8))

    Image.fromarray(shell_rgb, "RGB").save(os.path.join(ROOMS_DIR, "shell_apartment_living.png"))
    Image.fromarray(shell_n_rgb, "RGB").save(os.path.join(ROOMS_DIR, "shell_apartment_living_n.png"))
    # Export Dusk & Night dynamic city-skyline window variants!
    for per in ("day", "dusk", "night"):
        sc_w = Scene3D()
        sc_w.add_box("window_frame", -1.62, 0.34, 0.0, 0.08, 1.08, 2.42, {"front": tex_window(period=per), "top": (214, 206, 194), "default": (204, 196, 184)})
        sc_w.add_box("window_frame", -2.02, 0.74, 0.06, 0.14, 2.42, 2.50, {"default": (72, 86, 104)})
        wc, wn, _ = sc_w.rasterize_objects(["window_frame"], add_selout=True)
        ys_w, xs_w = np.where(wc[:, :, 3] > 0)
        x0w, x1w, y0w, y1w = int(xs_w.min()), int(xs_w.max()) + 1, int(ys_w.min()), int(ys_w.max()) + 1
        Image.fromarray(wc[y0w:y1w, x0w:x1w], "RGBA").save(os.path.join(PROPS_DIR, f"window_frame_{per}.png"))

    prop_specs = [
        ("sandstone_rug", "floor", 0.0),
        ("entry_mat", "floor", 0.0),
        ("door_wood", "wall", 0.0),
        ("window_frame", "wall", 0.0),
        ("curtain_left", "wall", 0.0),
        ("curtain_right", "wall", 0.0),
        ("wall_poster", "wall", 0.0),
        ("corkboard", "wall", 0.0),
        ("upper_cabinets", "wall", 0.0),
        ("bookshelf", "prop", 0.54),
        ("floor_lamp", "prop", 0.44),
        ("potted_plant", "prop", 0.54),
        ("stove_kettle_mygal", "prop", 0.82),
        ("sofa_mygal", "prop", 1.38),
        ("counter_side", "prop", 2.08),
        ("chair_back", "prop", 2.48),
        ("coffee_table", "prop", 2.52),
        ("fridge", "prop", 3.06),
        ("dining_table", "prop", 3.30),
        ("chair_front", "prop", 3.64),
        ("tv_stand", "prop", 3.78),
        ("side_console", "prop", 4.02),
        ("red_kettle", "carryable", 0.85),
        ("mug_mint", "carryable", 2.55),
        ("mug_coral", "carryable", 2.55),
        ("fruit_bowl", "carryable", 3.32),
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

        pr_depth = project_pt((0.0, y_world_front, 0.0))
        depth_y = int(round(pr_depth[1])) if pr_depth else y1
        layout_props.append({"id": pid, "asset": pid, "x": x0, "y": y0, "w": x1 - x0, "h": y1 - y0, "layer": layer, "depth_y": depth_y})

        if pid in sc.colliders_3d:
            cx0, cx1, cy0, cy1 = sc.colliders_3d[pid]
            corners = [project_640((cx, cy, 0.0)) for cx in (cx0, cx1) for cy in (cy0, cy1)]
            xs_c = [c[0] for c in corners]
            ys_c = [c[1] for c in corners]
            colliders_640.append({
                "id": pid,
                "x": round(min(xs_c) + 4, 1),
                "y": round(min(ys_c) + 2, 1),
                "w": round(max(12, max(xs_c) - min(xs_c) - 8), 1),
                "h": round(max(10, max(ys_c) - min(ys_c) - 4), 1),
            })

    # Exact walkable trapezoid bounds (in 640x360)
    tl = project_640((ROOM_X0 + 0.18, ROOM_Y0 + 0.25, 0.0))
    tr = project_640((ROOM_X1 - 0.18, ROOM_Y0 + 0.25, 0.0))
    bl = project_640((ROOM_X0 + 0.18, ROOM_Y1 - 0.15, 0.0))
    br = project_640((ROOM_X1 - 0.18, ROOM_Y1 - 0.15, 0.0))
    walk_trapezoid = {"top_y": tl[1], "bot_y": bl[1], "top_x0": tl[0], "top_x1": tr[0], "bot_x0": bl[0], "bot_x1": br[0]}

    # Exact 3D-projected Interactable Trigger Positions (fixes old TV trigger at left wall!)
    interact_3d = {
        "tv": (-0.62, 3.25, 0.0),          # NEW TV location in front of coffee table!
        "sofa": (-0.64, 1.56, 0.0),        # NEW Sofa location under window!
        "kitchen": (2.15, 1.15, 0.0),      # NEW Stove/Counter location!
        "lamp": (1.02, 0.95, 0.0),         # In front of Floor Lamp!
        "bookshelf": (-2.90, 0.85, 0.0),   # Back-left bookshelf
        "window": (-0.64, 1.50, 0.0),      # Window above sofa
        "door_bedroom": (ROOM_X0 + 0.35, 2.10, 0.0),  # Left angled bedroom door
        "door_hall": (0.0, ROOM_Y1 - 0.20, 0.0),      # Bottom-center entry mat
    }
    interactables_640 = {k: {"x": project_640(v)[0], "y": project_640(v)[1]} for k, v in interact_3d.items()}

    # Ambient live-effect anchor points (kettle steam spout, window sunbeams, plant rustle!)
    ambient_anchors_640 = {
        "kettle_steam": {"x": project_640((2.00, 0.36, 1.26))[0], "y": project_640((2.00, 0.36, 1.26))[1]},
        "window_center": {"x": project_640((-0.64, 0.15, 1.70))[0], "y": project_640((-0.64, 0.15, 1.70))[1]},
        "plant_center": {"x": project_640((1.42, 0.38, 0.50))[0], "y": project_640((1.42, 0.38, 0.50))[1]},
    }

    smart_3d = [
        ("sofa_l", (-1.35, 1.56, 0.0), "🛋", "energy", 6.5),
        ("sofa_c", (-0.64, 1.56, 0.0), "🛋", "energy", 6.5),
        ("sofa_r", (0.08, 1.56, 0.0), "🛋", "energy", 6.5),
        ("kitchen_tea", (2.15, 1.25, 0.0), "☕", "hunger", 5.0),
        ("tv_watch", (-0.62, 2.86, 0.0), "📺", "curiosity", 6.0),
        ("window_gaze", (-0.64, 1.56, 0.0), "🪟", "curiosity", 5.5),
        ("bookshelf_browse", (-2.85, 0.92, 0.0), "📖", "curiosity", 5.0),
    ]
    smart_640 = [{"id": sid, "x": project_640(pt3)[0], "y": project_640(pt3)[1], "icon": ic, "advertises": adv, "duration": dur} for sid, pt3, ic, adv, dur in smart_3d]
    spawn_640 = project_640((0.92, 2.15, 0.0))

    # Composite Day & Night preview
    p_feet = project_pt((0.92, 2.15, 0.0))
    milo_idle = Image.open(MILO_SHEET).convert("RGBA").crop((0, 0, 32, 64))
    mw, mh = 26, 52
    milo_vis = milo_idle.resize((mw, mh), Image.Resampling.NEAREST)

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

    milo_with_sh = Image.new("RGBA", (mw + 10, mh + 6), (0, 0, 0, 0))
    md = ImageDraw.Draw(milo_with_sh)
    md.ellipse([6, mh - 5, mw + 4, mh + 2], fill=(24, 16, 12, 115))
    milo_with_sh.alpha_composite(milo_vis, (5, 0))
    mx = int(round(p_feet[0] - (mw + 10) / 2))
    my = int(round(p_feet[1] - mh))
    y_list.append((int(round(p_feet[1])), mx, my, milo_with_sh, None))
    y_list.sort(key=lambda t: t[0])

    for _, x, y, im, nm in y_list:
        full_c.alpha_composite(im, (x, y))
        if nm is not None:
            m = nm[:, :, 3] > 200
            sub = full_n[y:y+nm.shape[0], x:x+nm.shape[1]]
            sub[m] = nm[m, :3]

    light_defs_3d = [
        ("window_sun", (-0.64, 0.25, 1.65), 195, "#FFF2D6", "#FF9E58", "#6484C8", 0.42, 0.56, 0.24, False),
        ("floor_lamp", (1.02, 0.36, 1.58), 205, "#FFCF78", "#FFB454", "#FFA842", 0.78, 0.95, 1.18, False),
        ("tv_glow", (-0.62, 2.85, 0.85), 155, "#6EB8FF", "#64B0FF", "#54A4FF", 0.52, 0.72, 0.92, True),
        ("kitchen_light", (2.55, 0.90, 1.65), 185, "#FFE8B4", "#FFD084", "#FFC266", 0.68, 0.86, 1.05, False),
    ]
    lights_json = []
    for lid, pos3, rad, cd, cds, cn, iday, idsk, inight, flk in light_defs_3d:
        lp = project_pt(pos3)
        lights_json.append({
            "id": lid, "x": round(lp[0], 1), "y": round(lp[1], 1), "radius": rad,
            "color_day": cd, "color_dusk": cds, "color_night": cn,
            "intensity_day": iday, "intensity_dusk": idsk, "intensity_night": inight, "flicker": flk,
        })

    # Tabletop snap surfaces for placing carried items cleanly!
    surfaces_640 = [
        {"id": "stove", "x": project_640((2.05, 0.42, 0.95))[0], "y": project_640((2.05, 0.42, 0.95))[1], "reach_x": project_640((2.05, 1.10, 0.0))[0], "reach_y": project_640((2.05, 1.10, 0.0))[1], "depth_y": project_640((2.05, 0.86, 0.0))[1] + 2},
        {"id": "coffee_table", "x": project_640((-0.62, 2.14, 0.50))[0], "y": project_640((-0.62, 2.14, 0.50))[1], "reach_x": project_640((-0.62, 2.65, 0.0))[0], "reach_y": project_640((-0.62, 2.65, 0.0))[1], "depth_y": project_640((-0.62, 2.54, 0.0))[1] + 2},
        {"id": "dining_table", "x": project_640((1.94, 2.90, 0.80))[0], "y": project_640((1.94, 2.90, 0.80))[1], "reach_x": project_640((1.35, 2.90, 0.0))[0], "reach_y": project_640((1.35, 2.90, 0.0))[1], "depth_y": project_640((1.94, 3.32, 0.0))[1] + 2},
        {"id": "side_console", "x": project_640((ROOM_X0 + 0.34, 3.52, 0.78))[0], "y": project_640((ROOM_X0 + 0.34, 3.52, 0.78))[1], "reach_x": project_640((ROOM_X0 + 0.95, 3.52, 0.0))[0], "reach_y": project_640((ROOM_X0 + 0.95, 3.52, 0.0))[1], "depth_y": project_640((ROOM_X0 + 0.34, 4.04, 0.0))[1] + 2},
        {"id": "counter_side", "x": project_640((ROOM_X1 - 0.36, 0.82, 0.94))[0], "y": project_640((ROOM_X1 - 0.36, 0.82, 0.94))[1], "reach_x": project_640((ROOM_X1 - 1.05, 0.90, 0.0))[0], "reach_y": project_640((ROOM_X1 - 1.05, 0.90, 0.0))[1], "depth_y": project_640((ROOM_X1 - 0.36, 2.10, 0.0))[1] + 2},
    ]
    layout = {
        "room_id": "apartment_living",
        "surfaces_640": surfaces_640,
        "shell": "shell_apartment_living",
        "width": W,
        "height": H,
        "spawn_640": {"x": spawn_640[0], "y": spawn_640[1]},
        "walk_trapezoid": walk_trapezoid,
        "colliders_640": colliders_640,
        "interactables_640": interactables_640,
        "ambient_anchors_640": ambient_anchors_640,
        "smart_objects_640": smart_640,
        "props": layout_props,
        "lights": lights_json,
    }
    with open(os.path.join(ROOMS_DIR, "apartment_living_layout.json"), "w") as f:
        json.dump(layout, f, indent=2)

    # Render Night Dynamic Lights preview
    nxyz = full_n.astype(np.float32) / 255.0 * 2.0 - 1.0
    albedo = np.array(full_c.convert("RGB")).astype(np.float32) / 255.0
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    ambient = np.array([0.31, 0.33, 0.46], dtype=np.float32)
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
    out_preview = os.path.join(OUT_DIR, "modular_living_room_3d_pixel_v4_2x.png")
    stacked.save(out_preview)
    print("BUILT V4 OK:", out_preview)


if __name__ == "__main__":
    main()
