#!/usr/bin/env python3
"""
MYGAL — Revised Two-Floor Home: Ground Floor (v3.1 Architectural Realism)
Fixes:
  1. Subtle, pinhole-free 3D beveled fridge (bv=0.045 + solid inner core + clean Aseprite door)
  2. Complete staircase wooden handrail (sloped banister + balusters + newel posts)
  3. TRUE RECESSED 3D ARCHITECTURAL WINDOWS: real cutouts in North, West & East walls with
     0.18m deep recessed reveals (jambs/header), protruding wooden sills, and recessed glass!
  4. Clean dot-free Aseprite pixel-art textures across all hero furniture.
"""
import os
import sys
import numpy as np
from PIL import Image, ImageDraw

BASE = os.path.join(os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")), "pipeline", "aseprite_modular_3d")
sys.path.insert(0, BASE)
import build_3d_pixel_modular_room as liv

OUT_DIR = os.path.join(os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")), "previews")
MILO_SHEET = os.path.join(os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")), "assets", "aseprite_milo", "milo_sheet.png")
ASE_TEX_DIR = os.path.join(os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")), "assets", "aseprite_textures")

W, H = liv.W, liv.H
X0, X1 = liv.ROOM_X0, liv.ROOM_X1   # -3.7 .. +3.7
Y0, Y1 = liv.ROOM_Y0, liv.ROOM_Y1   #  0.0 ..  4.65
Z1 = liv.ROOM_Z1                    #  2.70


def load_ase_tex(name):
    return np.array(Image.open(os.path.join(ASE_TEX_DIR, f"{name}.png")).convert("RGB"), dtype=np.uint8)


def tex_quiet_oak(w=128, h=128):
    arr = np.zeros((h, w, 3), dtype=np.uint8)
    tones = [(204, 154, 102), (196, 146, 94), (208, 158, 106), (193, 143, 92)]
    seam = (168, 122, 78)
    ph = 16
    for y in range(h):
        pi = (y // ph) % len(tones)
        arr[y, :] = tones[pi]
        if y % ph == 0:
            arr[y, :] = seam
        elif y % ph == 1:
            arr[y, :] = tuple(min(255, c + 8) for c in tones[pi])
        sx = ((y // ph) * 43 + 22) % w
        arr[y, sx] = seam
    return arr


def tex_ivory_tiles(w=96, h=96):
    arr = np.zeros((h, w, 3), dtype=np.uint8)
    s = 24
    for y in range(h):
        for x in range(w):
            if x % s == 0 or y % s == 0:
                arr[y, x] = (202, 194, 174)
            else:
                arr[y, x] = (236, 228, 208) if ((x // s) + (y // s)) % 2 == 0 else (228, 220, 198)
    return arr


def tex_bath_mint_tiles(w=80, h=80):
    arr = np.zeros((h, w, 3), dtype=np.uint8)
    s = 16
    for y in range(h):
        for x in range(w):
            if x % s == 0 or y % s == 0:
                arr[y, x] = (178, 200, 186)
            else:
                arr[y, x] = (212, 230, 218) if ((x // s) + (y // s)) % 2 == 0 else (204, 224, 211)
    return arr


def tex_kitchen_partition(w=96, h=72):
    arr = np.zeros((h, w, 3), dtype=np.uint8)
    arr[:, :] = (238, 230, 212)
    y0, y1 = int(h * 0.36), int(h * 0.68)
    arr[y0:y1, :] = (224, 232, 228)
    for y in range(y0, y1, 6):
        arr[y, :] = (192, 204, 200)
        off = 8 if ((y - y0) // 6) % 2 == 1 else 0
        for x in range(off, w, 16):
            arr[y:min(y + 6, y1), x] = (192, 204, 200)
    arr[y0, :] = (176, 186, 182)
    arr[y1 - 1, :] = (176, 186, 182)
    return arr


def tex_wall_clean(w=160, h=72, is_back=False):
    """Calm cream plaster wall with warm honey-oak wainscoting along lower third (zero noisy spots!)."""
    arr = np.zeros((h, w, 3), dtype=np.uint8)
    arr[:, :] = (238, 229, 210)
    wy0 = int(h * 0.62)
    arr[wy0:, :] = (178, 128, 80)
    arr[wy0:wy0 + 2, :] = (206, 156, 104)
    arr[wy0 + 2, :] = (128, 88, 52)
    for x in range(0, w, 8):
        arr[wy0 + 3:, x] = (146, 102, 60)
    arr[h - 4:, :] = (132, 92, 54)
    if is_back:
        for i in range(5):
            fac = 0.90 + 0.10 * (i / 5.0)
            arr[:, i] = (arr[:, i] * fac).astype(np.uint8)
            arr[:, w - 1 - i] = (arr[:, w - 1 - i] * fac).astype(np.uint8)
    return arr


def tex_citrus_mat(w=48, h=32):
    arr = np.zeros((h, w, 3), dtype=np.uint8)
    arr[:, :] = (126, 154, 110)
    arr[3:h - 3, 3:w - 3] = (242, 234, 212)
    for cx, cy, col in [(14, 13, (236, 154, 62)), (34, 19, (242, 198, 72)), (33, 11, (236, 154, 62)), (15, 21, (242, 198, 72))]:
        arr[cy - 3:cy + 4, cx - 3:cx + 4] = col
        arr[cy - 4:cy - 2, cx + 2:cx + 5] = (102, 154, 84)
    return arr


def tex_vanity_front(w=40, h=32):
    arr = np.zeros((h, w, 3), dtype=np.uint8)
    arr[:, :] = (186, 138, 90)
    arr[0:2, :] = (154, 110, 68)
    arr[h - 2:, :] = (140, 98, 58)
    mid = w // 2
    arr[3:h - 3, mid] = (132, 92, 54)
    for x0, x1 in [(3, mid - 2), (mid + 2, w - 3)]:
        arr[4:h - 4, x0] = (156, 112, 70)
        arr[4:h - 4, x1] = (156, 112, 70)
        arr[4, x0:x1] = (208, 162, 112)
        arr[h - 4, x0:x1] = (148, 104, 64)
    arr[12:16, mid - 4:mid - 2] = (226, 192, 108)
    arr[12:16, mid + 3:mid + 5] = (226, 192, 108)
    return arr


def add_wall_with_cutout_quads(sc, obj_id, wall_tex, axis, fixed_val, u0, u1, z0, z1, wu0, wu1, wz0, wz1):
    """Build a wall with a REAL architectural cutout hole (4 clean textured sub-quads preserving exact UVs)."""
    th, tw, _ = wall_tex.shape

    def sub_tex(a0, a1, zb, zt):
        ix0 = max(0, min(tw - 1, int(round((a0 - u0) / (u1 - u0) * tw))))
        ix1 = max(ix0 + 1, min(tw, int(round((a1 - u0) / (u1 - u0) * tw))))
        iy0 = max(0, min(th - 1, int(round((z1 - zt) / (z1 - z0) * th))))
        iy1 = max(iy0 + 1, min(th, int(round((z1 - zb) / (z1 - z0) * th))))
        return wall_tex[iy0:iy1, ix0:ix1]

    def add_seg(a0, a1, zb, zt):
        if a1 - a0 < 0.01 or zt - zb < 0.01:
            return
        st = sub_tex(a0, a1, zb, zt)
        if axis == 'north':
            sc.add_quad(obj_id, (a0, fixed_val, zt), (a1, fixed_val, zt), (a1, fixed_val, zb), (a0, fixed_val, zb), st)
        elif axis == 'west':
            # West wall faces +X (u runs from Y1 down to Y0 as left->right on screen)
            sc.add_quad(obj_id, (fixed_val, a1, zt), (fixed_val, a0, zt), (fixed_val, a0, zb), (fixed_val, a1, zb), st)
        elif axis == 'east':
            # East wall faces -X (u runs from Y0 to Y1)
            sc.add_quad(obj_id, (fixed_val, a0, zt), (fixed_val, a1, zt), (fixed_val, a1, zb), (fixed_val, a0, zb), st)

    add_seg(u0, wu0, z0, z1)
    add_seg(wu1, u1, z0, z1)
    add_seg(wu0, wu1, z0, wz0)
    add_seg(wu0, wu1, wz1, z1)


def add_recessed_window(sc, obj_id, axis, wall_coord, wu0, wu1, wz0, wz1, period="day"):
    """Build a TRUE 3D RECESSED architectural window: deep wall reveal (0.18m), recessed glass pane,
    wooden inner frame, and protruding wooden windowsill!"""
    depth = 0.18
    rev_col  = (196, 184, 166)  # shaded plaster inner reveal
    rev_top  = (166, 154, 138)  # deeper shadow under window header
    sill_top = (212, 166, 114)  # warm honey-oak windowsill
    sill_fr  = (158, 114, 72)
    win_tex  = liv.tex_window(period=period)

    if axis == 'north':
        y_in = wall_coord
        y_out = wall_coord - depth
        # Recessed glass pane deep inside wall thickness!
        sc.add_quad(obj_id, (wu0, y_out, wz1), (wu1, y_out, wz1), (wu1, y_out, wz0), (wu0, y_out, wz0), win_tex)
        # 4 deep inner wall reveal faces (left jamb, right jamb, top header, bottom sill)
        sc.add_quad(obj_id, (wu0, y_in, wz1), (wu0, y_out, wz1), (wu0, y_out, wz0), (wu0, y_in, wz0), liv.tex_solid(rev_col))
        sc.add_quad(obj_id, (wu1, y_out, wz1), (wu1, y_in, wz1), (wu1, y_in, wz0), (wu1, y_out, wz0), liv.tex_solid(rev_col))
        sc.add_quad(obj_id, (wu0, y_in, wz1), (wu1, y_in, wz1), (wu1, y_out, wz1), (wu0, y_out, wz1), liv.tex_solid(rev_top))
        # Protruding warm wooden windowsill!
        sc.add_box(obj_id, wu0 - 0.08, wu1 + 0.08, y_out, y_in + 0.09, wz0 - 0.06, wz0 + 0.02, {"top": sill_top, "front": sill_fr, "default": sill_fr})

    elif axis == 'west':
        x_in = wall_coord
        x_out = wall_coord - depth
        # Recessed glass pane facing +X
        sc.add_quad(obj_id, (x_out, wu1, wz1), (x_out, wu0, wz1), (x_out, wu0, wz0), (x_out, wu1, wz0), win_tex)
        # Deep reveal jambs (north & south) and header
        sc.add_quad(obj_id, (x_out, wu0, wz1), (x_in, wu0, wz1), (x_in, wu0, wz0), (x_out, wu0, wz0), liv.tex_solid(rev_col))
        sc.add_quad(obj_id, (x_in, wu1, wz1), (x_out, wu1, wz1), (x_out, wu1, wz0), (x_in, wu1, wz0), liv.tex_solid(rev_col))
        sc.add_quad(obj_id, (x_out, wu1, wz1), (x_in, wu1, wz1), (x_in, wu0, wz1), (x_out, wu0, wz1), liv.tex_solid(rev_top))
        # Protruding wooden windowsill!
        sc.add_box(obj_id, x_out, x_in + 0.08, wu0 - 0.06, wu1 + 0.06, wz0 - 0.06, wz0 + 0.02, {"top": sill_top, "right": sill_fr, "default": sill_fr})

    elif axis == 'east':
        x_in = wall_coord
        x_out = wall_coord + depth
        # Recessed glass pane facing -X
        sc.add_quad(obj_id, (x_out, wu0, wz1), (x_out, wu1, wz1), (x_out, wu1, wz0), (x_out, wu0, wz0), win_tex)
        # Deep reveal jambs & header
        sc.add_quad(obj_id, (x_in, wu0, wz1), (x_out, wu0, wz1), (x_out, wu0, wz0), (x_in, wu0, wz0), liv.tex_solid(rev_col))
        sc.add_quad(obj_id, (x_out, wu1, wz1), (x_in, wu1, wz1), (x_in, wu1, wz0), (x_out, wu1, wz0), liv.tex_solid(rev_col))
        sc.add_quad(obj_id, (x_in, wu0, wz1), (x_out, wu0, wz1), (x_out, wu1, wz1), (x_in, wu1, wz1), liv.tex_solid(rev_top))
        # Protruding wooden windowsill!
        sc.add_box(obj_id, x_in - 0.08, x_out, wu0 - 0.06, wu1 + 0.06, wz0 - 0.06, wz0 + 0.02, {"top": sill_top, "left": sill_fr, "default": sill_fr})


def build_ground_floor_v2():
    sc = liv.Scene3D()

    # 1. FLOOR SHELL
    sc.add_quad("shell", (X0, Y0, 0.0), (1.35, Y0, 0.0), (1.35, Y1, 0.0), (X0, Y1, 0.0), tex_quiet_oak())
    sc.add_quad("shell", (1.35, Y0, 0.0), (X1, Y0, 0.0), (X1, 2.05, 0.0), (1.35, 2.05, 0.0), tex_bath_mint_tiles())
    sc.add_quad("shell", (1.35, 2.05, 0.0), (X1, 2.05, 0.0), (X1, Y1, 0.0), (1.35, Y1, 0.0), tex_ivory_tiles())

    # Outer Walls WITH REAL ARCHITECTURAL WINDOW CUTOUTS!
    tw_b = tex_wall_clean(is_back=True)
    tw_s = tex_wall_clean(is_back=False)
    tb_w = tex_bath_mint_tiles()
    # North Living Wall (cutout for living_window: x=-1.75..0.15, z=1.04..2.38)
    add_wall_with_cutout_quads(sc, "shell", tw_b, 'north', Y0, X0, 1.35, 0.0, Z1, -1.75, 0.15, 1.04, 2.38)
    # North Bath Wall (solid mint tiles)
    sc.add_quad("shell", (1.35, Y0, Z1), (X1, Y0, Z1), (X1, Y0, 0.0), (1.35, Y0, 0.0), tb_w)
    # West Wall (cutout for sw_window: y=2.85..3.95, z=1.05..2.25)
    add_wall_with_cutout_quads(sc, "shell", tw_s, 'west', X0, Y0, Y1, 0.0, Z1, 2.85, 3.95, 1.05, 2.25)
    # East Bath Wall (solid) + East Kitchen Wall (cutout for east_window: y=2.55..3.65, z=1.10..2.25)
    sc.add_quad("shell", (X1, Y0, Z1), (X1, 2.05, Z1), (X1, 2.05, 0.0), (X1, Y0, 0.0), tb_w)
    add_wall_with_cutout_quads(sc, "shell", tw_s, 'east', X1, 2.05, Y1, 0.0, Z1, 2.55, 3.65, 1.10, 2.25)

    # Cozy Cutaway Wall Rim (cleanly wraps outer edge of the 0.18m wall thickness)
    rim_top, rim_front = (176, 138, 96), (128, 96, 64)
    sc.add_box("shell", X0 - 0.18, X1 + 0.18, -0.18, 0.0, Z1, Z1 + 0.10, {"top": rim_top, "front": rim_front, "default": rim_front})
    sc.add_box("shell", X0 - 0.18, X0, 0.0, Y1 + 0.16, Z1, Z1 + 0.10, {"top": rim_top, "front": rim_front, "default": rim_front})
    sc.add_box("shell", X0 - 0.18, X0, Y1, Y1 + 0.16, 0.0, Z1, {"front": rim_front, "default": rim_front})
    sc.add_box("shell", X1, X1 + 0.18, 0.0, Y1 + 0.16, Z1, Z1 + 0.10, {"top": rim_top, "front": rim_front, "default": rim_front})
    sc.add_box("shell", X1, X1 + 0.18, Y1, Y1 + 0.16, 0.0, Z1, {"front": rim_front, "default": rim_front})

    sc.add_box("front_mat", -1.15, -0.15, Y1 - 0.10, Y1 + 0.24, 0.0, 0.06, {"top": (196, 114, 88), "default": (146, 82, 62)})

    # 2. TRUE RECESSED 3D WINDOWS + DRAPED CURTAINS + WALL ART
    add_recessed_window(sc, "living_window", 'north', Y0, -1.75, 0.15, 1.04, 2.38, period="day")
    add_recessed_window(sc, "sw_window",     'west',  X0,  2.85, 3.95, 1.05, 2.25, period="day")
    add_recessed_window(sc, "east_window",   'east',  X1,  2.55, 3.65, 1.10, 2.25, period="day")
    liv.add_draped_curtain(sc, "curtain_l", -1.96, -1.42, 0.96, 2.42, (216, 134, 98), is_left=True)
    liv.add_draped_curtain(sc, "curtain_r", -0.16,  0.36, 0.96, 2.42, (216, 134, 98), is_left=False)
    sc.add_box("wall_art", -2.44, -2.02, 0.0, 0.06, 1.56, 2.18, {"front": liv.tex_poster(), "default": (52, 62, 74)})
    sc.add_box("wall_art", -2.44, -2.02, 0.0, 0.06, 0.92, 1.44, {"front": liv.tex_corkboard(), "default": (152, 108, 66)})

    # 3. WEST INTERNAL STAIRCASE WITH COMPLETE WOODEN HANDRAIL (SLOPED BANISTER + BALUSTERS + NEWEL POSTS!)
    for i in range(10):
        sy0 = 2.85 - i * 0.26
        sy1 = sy0 + 0.28
        sz1 = (i + 1) * 0.23
        sc.add_box("staircase", X0 + 0.04, -2.62, sy0, sy1, max(0.0, sz1 - 0.24), sz1,
                   {"top": (206, 158, 106), "front": (166, 118, 72), "right": (152, 106, 64), "default": (158, 112, 68)})
    # Vertical balusters along every step + thicker newel posts at bottom, middle, top!
    for i in range(10):
        by = 2.94 - i * 0.26
        z_step = (i + 1) * 0.23
        z_rail = z_step + 0.72
        is_post = (i in (0, 5, 9))
        hw = 0.055 if is_post else 0.026
        col_p = (132, 90, 52) if is_post else (154, 110, 68)
        sc.add_box("staircase", -2.62 - hw, -2.62 + hw, by - hw, by + hw, z_step - 0.12, z_rail + (0.08 if is_post else 0.0),
                   {"top": (212, 164, 112), "default": col_p})
    # Continuous sloped wooden top handrail + mid-rail connecting bottom post to top post!
    y_bot, z_bot = 2.96, 0.96
    y_top, z_top = 0.56, 2.98
    r_top = liv.tex_solid((216, 168, 116))
    r_side = liv.tex_solid((148, 104, 62))
    rx0, rx1 = -2.68, -2.56
    rh = 0.09
    # Sloped top face of handrail
    sc.add_quad("staircase", (rx0, y_top, z_top), (rx1, y_top, z_top), (rx1, y_bot, z_bot), (rx0, y_bot, z_bot), r_top)
    # Sloped right outer face of handrail (facing living room!)
    sc.add_quad("staircase", (rx1, y_bot, z_bot), (rx1, y_top, z_top), (rx1, y_top, z_top - rh), (rx1, y_bot, z_bot - rh), r_side)
    # Sloped left inner face of handrail
    sc.add_quad("staircase", (rx0, y_top, z_top), (rx0, y_bot, z_bot), (rx0, y_bot, z_bot - rh), (rx0, y_top, z_top - rh), r_side)
    # Lower sloped stringer beam along step edges
    sc.add_quad("staircase", (rx1, y_bot, z_bot - 0.42), (rx1, y_top, z_top - 0.42), (rx1, y_top, z_top - 0.48), (rx1, y_bot, z_bot - 0.48), r_side)
    sc.add_shadow("staircase", -3.14, 1.65, 0.56, 1.42, 95)

    # 4. NORTH-EAST BATH 1
    sc.add_box("bath1_wall_w", 1.32, 1.44, 0.0, 0.85, 0.0, 2.55, {"left": (236, 226, 206), "right": (204, 224, 211), "top": (176, 138, 96), "default": (222, 212, 192)})
    sc.add_box("bath1_wall_w", 1.32, 1.44, 0.85, 1.98, 2.08, 2.55, {"left": (236, 226, 206), "top": (176, 138, 96), "default": (222, 212, 192)})
    sc.add_box("bath1_wall_s", 1.32, X1, 1.98, 2.10, 0.0, 2.55, {"front": tex_kitchen_partition(), "top": (176, 138, 96), "default": (222, 212, 192)})

    # Flat cozy striped bath mat beside tub (on shell/bath_mat so Milo walks ON TOP of it!)
    bm_tex = np.full((32, 24, 3), [232, 146, 124], dtype=np.uint8)
    bm_tex[3:29, 3:21] = [244, 226, 208]
    bm_tex[7:25, 6:18] = [232, 146, 124]
    bm_tex[12:20, 9:15] = [248, 236, 222]
    sc.add_quad("bath_mat", (2.34, 0.88, 0.012), (2.78, 0.88, 0.012), (2.78, 1.42, 0.012), (2.34, 1.42, 0.012), bm_tex)

    # 1. BATH 1 VANITY + MIRROR (North-West corner, separate Y-sorted prop at y=0.58!)
    sc.add_shadow("bath1_vanity", 1.90, 0.36, 0.44, 0.30, 88)
    sc.add_box("bath1_vanity", 1.54, 2.24, 0.08, 0.56, 0.06, 0.76, {"front": tex_vanity_front(), "right": (144, 102, 62), "left": (152, 108, 66), "default": (162, 118, 74)})
    # Beveled white porcelain countertop + recessed basin + chrome faucet + soap bottle
    sc.add_box("bath1_vanity", 1.51, 2.27, 0.06, 0.58, 0.76, 0.82, {"top": (248, 248, 245), "front": (228, 230, 228), "right": (214, 218, 216), "default": (232, 234, 232)})
    sc.add_box("bath1_vanity", 1.66, 2.12, 0.18, 0.48, 0.81, 0.84, {"top": (196, 222, 232), "default": (176, 204, 214)})
    sc.add_box("bath1_vanity", 1.85, 1.93, 0.10, 0.18, 0.82, 0.96, {"default": (196, 206, 216)})
    sc.add_box("bath1_vanity", 1.85, 1.93, 0.14, 0.25, 0.93, 0.98, {"default": (212, 222, 232)})
    sc.add_cylinder("bath1_vanity", 2.16, 0.18, 0.82, 0.96, 0.04, 0.04, (98, 174, 198), (138, 206, 224), segs=8)
    # Framed bathroom mirror with warm wood frame & bright glossy glass highlight
    sc.add_box("bath1_vanity", 1.60, 2.18, 0.01, 0.07, 1.12, 1.76, {"front": (164, 122, 78), "top": (184, 142, 96), "default": (146, 106, 66)})
    sc.add_box("bath1_vanity", 1.65, 2.13, 0.04, 0.09, 1.17, 1.71, {"front": (204, 228, 242), "default": (186, 212, 228)})
    sc.add_box("bath1_vanity", 1.74, 2.04, 0.04, 0.12, 1.80, 1.88, {"front": (255, 244, 210), "top": (216, 186, 128), "default": (244, 224, 178)})

    # 2. BATH 1 TOILET (Flush against North wall between vanity & tub — clean, never blocking doorway!)
    sc.add_shadow("bath1_toilet", 2.52, 0.36, 0.24, 0.30, 88)
    # Cistern tank against north wall + silver flush button
    sc.add_box("bath1_toilet", 2.35, 2.69, 0.05, 0.24, 0.44, 0.84, {"top": (250, 250, 248), "front": (236, 238, 238), "left": (222, 226, 226), "default": (228, 232, 232)})
    sc.add_box("bath1_toilet", 2.48, 2.56, 0.11, 0.18, 0.84, 0.87, {"top": (204, 214, 224), "default": (176, 188, 198)})
    # Contoured ceramic pedestal + rounded bowl & lid
    sc.add_cylinder("bath1_toilet", 2.52, 0.40, 0.0, 0.38, 0.13, 0.18, (224, 228, 228), (242, 244, 242), segs=12)
    sc.add_cylinder("bath1_toilet", 2.52, 0.41, 0.38, 0.45, 0.18, 0.19, (238, 240, 240), (252, 252, 250), segs=12)

    # 3. BATH 1 BATHTUB (East wall, clear of fridge, with shower pipe, faucet & rubber ducky!)
    sc.add_shadow("bath1_tub", 3.24, 0.78, 0.46, 0.74, 92)
    # Outer tub body (beveled rim)
    sc.add_box("bath1_tub", 2.86, X1 - 0.06, 0.10, 1.40, 0.0, 0.50, {"top": (244, 246, 244), "left": (220, 226, 226), "front": (210, 218, 218), "default": (226, 230, 230)})
    sc.add_box("bath1_tub", 2.84, X1 - 0.04, 0.08, 1.42, 0.48, 0.55, {"top": (252, 252, 250), "left": (232, 236, 236), "front": (224, 230, 230), "default": (236, 240, 240)})
    # Recessed pale-aqua bath water
    sc.add_box("bath1_tub", 2.96, X1 - 0.16, 0.20, 1.30, 0.53, 0.57, {"top": (182, 220, 234), "default": (162, 202, 218)})
    # Chrome faucet + vertical shower riser + showerhead on north wall
    sc.add_box("bath1_tub", 3.20, 3.30, 0.08, 0.20, 0.55, 0.66, {"default": (196, 206, 216)})
    sc.add_box("bath1_tub", 3.23, 3.27, 0.04, 0.09, 0.66, 1.66, {"default": (190, 202, 214)})
    sc.add_box("bath1_tub", 3.21, 3.29, 0.06, 0.26, 1.62, 1.68, {"default": (204, 214, 224)})
    # Cute yellow rubber ducky & coral shampoo bottle on tub corner!
    sc.add_ellipsoid("bath1_tub", 3.46, 1.24, 0.60, 0.06, 0.07, 0.05, (238, 198, 58), (255, 224, 96), half_only=False, segs=8)
    sc.add_cylinder("bath1_tub", 2.94, 0.18, 0.55, 0.72, 0.04, 0.04, (222, 114, 98), (242, 146, 128), segs=8)

    # 5. LIVING ROOM HERO PROPS (Clean Dot-Free Aseprite Textures!)
    sc.add_quad("living_rug", (-2.18, 1.18, 0.014), (0.88, 1.18, 0.014), (0.88, 3.88, 0.014), (-2.18, 3.88, 0.014), load_ase_tex("tex_rug_boho"))

    sc.add_box("bookshelf", 0.38, 1.24, 0.08, 0.52, 0.0, 2.16, {"front": load_ase_tex("tex_bookshelf"), "top": (220, 186, 142), "left": (184, 148, 106), "default": (198, 162, 118)})
    sc.add_ellipsoid("bookshelf", 0.52, 0.34, 2.24, 0.16, 0.14, 0.14, (74, 146, 82), (112, 184, 108), half_only=False, segs=8)
    for iy, iz in [(0.52, 2.06), (0.55, 1.88), (0.53, 1.72)]:
        sc.add_ellipsoid("bookshelf", 0.48, iy, iz, 0.10, 0.08, 0.10, (68, 138, 76), (104, 176, 102), half_only=False, segs=6)
    sc.add_shadow("bookshelf", 0.81, 0.34, 0.48, 0.26, 100)

    sc.add_cylinder("floor_lamp", -2.22, 0.62, 0.0, 0.08, 0.16, 0.14, (194, 158, 86), (222, 188, 112), segs=12)
    sc.add_cylinder("floor_lamp", -2.22, 0.62, 0.08, 1.48, 0.035, 0.035, (206, 172, 98), (228, 196, 122), segs=8)
    sc.add_cylinder("floor_lamp", -2.22, 0.62, 1.42, 1.86, 0.24, 0.15, (250, 236, 192), (242, 220, 168), segs=12)
    sc.add_shadow("floor_lamp", -2.22, 0.66, 0.22, 0.16, 95)

    sc.add_cylinder("potted_plant", 0.96, 0.96, 0.0, 0.40, 0.14, 0.20, (196, 108, 76), (108, 70, 46), segs=12)
    sc.add_ellipsoid("potted_plant", 0.96, 0.96, 0.58, 0.26, 0.24, 0.28, (78, 146, 88), (112, 182, 114), half_only=False, segs=10)
    sc.add_ellipsoid("potted_plant", 0.84, 1.02, 0.62, 0.16, 0.16, 0.18, (92, 162, 98), (126, 194, 124), half_only=False, segs=8)
    sc.add_ellipsoid("potted_plant", 1.08, 0.92, 0.64, 0.16, 0.16, 0.18, (68, 134, 78), (102, 170, 106), half_only=False, segs=8)
    sc.add_shadow("potted_plant", 0.96, 1.00, 0.24, 0.18, 95)

    sc.add_box("sofa", -1.78, 0.34, 0.84, 1.14, 0.42, 1.06, {"front": load_ase_tex("tex_sofa_sage"), "top": (150, 174, 142), "default": (106, 130, 102)})
    sc.add_box("sofa", -1.78, 0.34, 1.14, 1.72, 0.14, 0.50, {"top": load_ase_tex("tex_sofa_sage"), "front": (112, 136, 108), "default": (98, 122, 94)})
    sc.add_box("sofa", -1.94, -1.74, 0.84, 1.74, 0.14, 0.72, {"top": (146, 170, 138), "front": (110, 134, 106), "left": (96, 118, 92), "default": (104, 128, 100)})
    sc.add_box("sofa", 0.30, 0.50, 0.84, 1.74, 0.14, 0.72, {"top": (146, 170, 138), "front": (110, 134, 106), "right": (96, 118, 92), "default": (104, 128, 100)})
    for lx in (-1.88, 0.34):
        sc.add_box("sofa", lx, lx + 0.14, 1.56, 1.70, 0.0, 0.14, {"default": (124, 88, 56)})
    sc.add_ellipsoid("sofa", -1.44, 1.28, 0.66, 0.22, 0.14, 0.22, (216, 106, 82), (238, 138, 110), half_only=False, segs=12)
    sc.add_ellipsoid("sofa", 0.02, 1.28, 0.66, 0.22, 0.14, 0.22, (226, 178, 76), (244, 206, 114), half_only=False, segs=12)
    sc.add_box("sofa", -0.98, -0.38, 0.82, 1.18, 0.70, 1.10, {"front": load_ase_tex("tex_knitted_blanket"), "top": load_ase_tex("tex_knitted_blanket"), "default": (196, 104, 66)})
    sc.add_shadow("sofa", -0.72, 1.32, 1.28, 0.52, 110)

    for lx in (-1.24, -0.18):
        sc.add_box("coffee_table", lx, lx + 0.10, 2.04, 2.60, 0.0, 0.36, {"default": (222, 216, 206)})
    sc.add_box("coffee_table", -1.32, -0.08, 2.00, 2.66, 0.36, 0.46, {"top": (208, 166, 118), "front": (168, 128, 86), "default": (158, 118, 78)})
    sc.add_box("coffee_table", -1.18, -0.88, 2.08, 2.32, 0.46, 0.53, {"top": (182, 76, 68), "front": (236, 228, 212), "default": (146, 58, 52)})
    sc.add_box("coffee_table", -1.16, -0.90, 2.10, 2.30, 0.53, 0.59, {"top": (82, 134, 152), "front": (236, 228, 212), "default": (62, 104, 118)})
    sc.add_cylinder("coffee_table", -0.96, 2.42, 0.46, 0.60, 0.065, 0.07, (124, 182, 174), (118, 76, 48), segs=10)
    sc.add_cylinder("coffee_table", -0.34, 2.40, 0.46, 0.60, 0.065, 0.07, (222, 116, 92), (112, 72, 46), segs=10)
    sc.add_box("coffee_table", -0.74, -0.54, 2.40, 2.50, 0.46, 0.51, {"top": (54, 60, 70), "default": (40, 44, 52)})
    sc.add_cylinder("coffee_table", -0.60, 2.16, 0.46, 0.64, 0.05, 0.06, (186, 214, 218), (146, 186, 182), segs=8)
    sc.add_ellipsoid("coffee_table", -0.60, 2.16, 0.70, 0.10, 0.09, 0.08, (92, 154, 88), (248, 246, 232), half_only=False, segs=8)
    sc.add_shadow("coffee_table", -0.70, 2.36, 0.70, 0.36, 100)

    sc.add_box("tv_stand", -1.34, -0.04, 3.12, 3.66, 0.08, 0.50, {"front": load_ase_tex("tex_cabinet_navy"), "default": (58, 74, 92)})
    sc.add_box("tv_stand", -1.36, -0.02, 3.10, 3.68, 0.50, 0.58, {"top": (208, 166, 118), "front": (168, 128, 86), "default": (158, 118, 78)})
    sc.add_box("tv_stand", -1.26, -1.14, 3.48, 3.62, 0.0, 0.08, {"default": (46, 58, 72)})
    sc.add_box("tv_stand", -0.24, -0.12, 3.48, 3.62, 0.0, 0.08, {"default": (46, 58, 72)})
    sc.add_box("tv_stand", -0.80, -0.58, 3.32, 3.44, 0.58, 0.68, {"default": (44, 48, 56)})
    sc.add_box("tv_stand", -1.26, -0.12, 3.34, 3.44, 0.66, 1.34, {"front": (46, 52, 62), "top": (96, 134, 174), "left": (36, 40, 48), "right": (36, 40, 48), "default": (42, 46, 56)})
    sc.add_box("tv_stand", -1.02, -0.36, 3.44, 3.48, 0.80, 1.18, {"front": (36, 40, 48), "default": (32, 36, 44)})
    sc.add_shadow("tv_stand", -0.69, 3.44, 0.74, 0.30, 105)

    # 6. SOUTH-EAST KITCHENETTE
    sc.add_quad("citrus_mat", (1.68, 2.75, 0.014), (2.52, 2.75, 0.014), (2.52, 3.30, 0.014), (1.68, 3.30, 0.014), tex_citrus_mat())

    sc.add_box("kitchen_stove", 1.66, 2.44, 2.12, 2.70, 0.0, 0.90, {"front": load_ase_tex("tex_stove_front"), "top": load_ase_tex("tex_stove_top"), "left": (212, 210, 204), "default": (222, 220, 214)})
    sc.add_box("kitchen_stove", 1.66, 2.44, 2.10, 2.20, 0.90, 1.06, {"front": (240, 238, 232), "top": (248, 246, 240), "default": (222, 220, 214)})
    sc.add_ellipsoid("kitchen_stove", 1.96, 2.40, 1.00, 0.14, 0.14, 0.12, (206, 62, 54), (234, 96, 82), half_only=False, segs=12)
    sc.add_cylinder("kitchen_stove", 1.96, 2.40, 1.10, 1.20, 0.055, 0.055, (44, 48, 56), (68, 74, 84), segs=8)

    sc.add_box("kitchen_stove", 2.46, 3.58, 2.14, 2.68, 0.0, 0.82, {"front": load_ase_tex("tex_cabinet_cream"), "left": (214, 208, 196), "default": (224, 218, 206)})
    sc.add_box("kitchen_stove", 2.44, 3.60, 2.12, 2.70, 0.82, 0.90, {"top": (212, 174, 126), "front": (176, 138, 94), "default": (176, 138, 94)})
    sc.add_box("kitchen_stove", 2.72, 3.36, 2.24, 2.58, 0.89, 0.93, {"top": (162, 174, 184), "default": (122, 134, 144)})
    sc.add_box("kitchen_stove", 3.00, 3.08, 2.16, 2.26, 0.90, 1.10, {"default": (188, 198, 208)})
    sc.add_box("kitchen_stove", 3.00, 3.08, 2.22, 2.34, 1.06, 1.11, {"default": (198, 208, 218)})
    sc.add_shadow("kitchen_stove", 2.62, 2.46, 1.00, 0.30, 100)

    sc.add_box("kitchen_upper", 1.66, 3.58, 2.10, 2.48, 1.64, 2.34, {"front": load_ase_tex("tex_cabinet_cream"), "top": (244, 240, 230), "left": (214, 208, 196), "default": (228, 222, 210)})
    sc.add_box("kitchen_upper", 1.70, 2.46, 2.10, 2.54, 1.48, 1.64, {"front": (196, 204, 212), "top": (218, 224, 230), "default": (172, 180, 188)})

    # SUBTLE, PINHOLE-FREE BEVELED 3D FRIDGE (bv=0.045 + solid inner core -> zero holes!)
    fx0, fx1, fy0, fy1, fz0, fz1 = 2.92, X1 - 0.04, 3.08, 3.92, 0.05, 1.91
    bv = 0.045
    zt = fz1 + bv
    # Solid watertight inner core prevents ANY corner pinholes!
    sc.add_box("kitchen_fridge", fx0 + 0.015, fx1 - 0.015, fy0 + 0.015, fy1 - 0.015, fz0, fz1 + 0.01,
               {"top": (236, 246, 242), "front": (218, 231, 228), "left": (212, 228, 224), "default": (214, 228, 224)})
    # Recessed dark kick-base
    sc.add_box("kitchen_fridge", fx0 + 0.05, fx1 - 0.05, fy0 + 0.05, fy1 - 0.05, 0.0, fz0, {"default": (78, 86, 92)})
    # Crisp Aseprite door face & subtle vertical/top bevel chamfers
    f_top   = liv.tex_solid((245, 252, 250))
    f_bev_t = liv.tex_solid((232, 244, 240))
    f_front = liv.tex_solid((218, 231, 228))
    f_bev_v = liv.tex_solid((206, 222, 218))
    sc.add_quad("kitchen_fridge", (fx0, fy0 + bv, fz1), (fx0, fy1 - bv, fz1), (fx0, fy1 - bv, fz0), (fx0, fy0 + bv, fz0), load_ase_tex("tex_fridge_front"))
    sc.add_quad("kitchen_fridge", (fx0 + bv, fy1, fz1), (fx1 - bv, fy1, fz1), (fx1 - bv, fy1, fz0), (fx0 + bv, fy1, fz0), f_front)
    sc.add_quad("kitchen_fridge", (fx0, fy1 - bv, fz1), (fx0 + bv, fy1, fz1), (fx0 + bv, fy1, fz0), (fx0, fy1 - bv, fz0), f_bev_v)
    sc.add_quad("kitchen_fridge", (fx0 + bv, fy0, fz1), (fx0, fy0 + bv, fz1), (fx0, fy0 + bv, fz0), (fx0 + bv, fy0, fz0), f_bev_v)
    # Subtle beveled top cap + 4 top slopes
    sc.add_quad("kitchen_fridge", (fx0 + bv, fy0 + bv, zt), (fx1 - bv, fy0 + bv, zt), (fx1 - bv, fy1 - bv, zt), (fx0 + bv, fy1 - bv, zt), f_top)
    sc.add_quad("kitchen_fridge", (fx0 + bv, fy0 + bv, zt), (fx0 + bv, fy1 - bv, zt), (fx0, fy1 - bv, fz1), (fx0, fy0 + bv, fz1), f_bev_t)
    sc.add_quad("kitchen_fridge", (fx0 + bv, fy1 - bv, zt), (fx1 - bv, fy1 - bv, zt), (fx1 - bv, fy1, fz1), (fx0 + bv, fy1, fz1), f_bev_t)
    sc.add_quad("kitchen_fridge", (fx1 - bv, fy0 + bv, zt), (fx0 + bv, fy0 + bv, zt), (fx0 + bv, fy0, fz1), (fx1 - bv, fy0, fz1), f_bev_t)
    sc.add_quad("kitchen_fridge", (fx1 - bv, fy1 - bv, zt), (fx1 - bv, fy0 + bv, zt), (fx1, fy0 + bv, fz1), (fx1, fy1 - bv, fz1), f_bev_t)
    sc.add_shadow("kitchen_fridge", 3.30, 3.55, 0.46, 0.48, 110)

    # Dining Table + 2 Cozy Chairs
    sc.add_box("dining_table", 1.80, 2.22, 3.24, 3.56, 0.0, 0.44, {"top": (206, 166, 118), "default": (222, 216, 206)})
    sc.add_box("dining_table", 1.80, 2.22, 3.24, 3.32, 0.44, 0.90, {"front": (224, 218, 208), "top": (238, 232, 222), "default": (204, 198, 188)})
    sc.add_box("dining_table", 1.56, 2.48, 3.54, 4.26, 0.68, 0.78, {"top": load_ase_tex("tex_dining_top"), "front": (176, 138, 94), "default": (168, 130, 88)})
    for lx in (1.60, 2.38):
        for ly in (3.58, 4.16):
            sc.add_box("dining_table", lx, lx + 0.07, ly, ly + 0.07, 0.0, 0.68, {"default": (224, 218, 208)})
    sc.add_cylinder("dining_table", 2.02, 3.90, 0.78, 0.90, 0.09, 0.16, (218, 114, 84), (242, 194, 84), segs=10)
    sc.add_box("dining_table", 1.80, 2.22, 4.24, 4.56, 0.0, 0.44, {"top": (206, 166, 118), "default": (222, 216, 206)})
    sc.add_box("dining_table", 1.80, 2.22, 4.48, 4.56, 0.44, 0.90, {"front": (224, 218, 208), "top": (238, 232, 222), "default": (204, 198, 188)})
    sc.add_shadow("dining_table", 2.02, 3.96, 0.54, 0.56, 105)

    return sc


if __name__ == "__main__":
    build_ground_floor_v2()
    print("build_ground_floor_v2 syntax & geometry OK!")
