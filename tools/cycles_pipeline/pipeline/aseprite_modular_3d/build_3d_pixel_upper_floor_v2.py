#!/usr/bin/env python3
"""
MYGAL — Revised Two-Floor Home: Upper Floor (v2 — High-Craft Modular + Bath 2 Cutaway + Recessed Windows)
Exact revised architectural floor plan matching Ground Floor v2:
  - North (X -3.70..+1.35, Y 0.0..1.35): Stairwell arrival (NW) + Landing hallway + Recessed North Window
  - North-East (X +1.35..+3.70, Y 0.0..1.90): Bath 2 (vertically aligned over Bath 1, split cutaway south wall + 3 Y-sorted fixtures!)
  - South-West (X -3.70..-0.05, Y 1.35..4.65): Mira's Bedroom (warm peach/cream + camera/photos + West Window)
  - South-East (X +0.05..+3.70, Y 1.35..4.65): Milo's Bedroom (sage-teal bed + wardrobe + MaxOS CRT desk + East Window)
"""
import os
import sys
import numpy as np
from PIL import Image

BASE = os.path.join(os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")), "pipeline", "aseprite_modular_3d")
sys.path.insert(0, BASE)
import build_3d_pixel_modular_room as liv
import build_3d_pixel_ground_floor_v2 as gf

W, H = liv.W, liv.H
X0, X1 = liv.ROOM_X0, liv.ROOM_X1   # -3.70 .. +3.70
Y0, Y1 = liv.ROOM_Y0, liv.ROOM_Y1   #  0.00 ..  4.65
Z1 = liv.ROOM_Z1                    #  2.70


def tex_mira_rug(w=80, h=64):
    arr = np.zeros((h, w, 3), dtype=np.uint8)
    arr[:, :] = (214, 126, 98)
    b = 6
    arr[b:h - b, b:w - b] = (244, 236, 218)
    sh = (h - 2 * b) / 7.0
    for i in range(7):
        if i % 2 == 1:
            arr[int(b + i * sh):int(b + (i + 1) * sh), b:w - b] = (232, 174, 138)
    return arr


def tex_milo_rug(w=80, h=64):
    arr = np.zeros((h, w, 3), dtype=np.uint8)
    arr[:, :] = (94, 126, 122)
    b = 6
    arr[b:h - b, b:w - b] = (236, 228, 210)
    sh = (h - 2 * b) / 7.0
    for i in range(7):
        if i % 2 == 1:
            arr[int(b + i * sh):int(b + (i + 1) * sh), b:w - b] = (142, 172, 162)
    return arr


def tex_landing_runner(w=96, h=28):
    arr = np.zeros((h, w, 3), dtype=np.uint8)
    arr[:, :] = (182, 102, 74)
    arr[4:h - 4, 4:w - 4] = (236, 224, 198)
    arr[9:h - 9, 8:w - 8] = (212, 166, 86)
    return arr


def tex_milo_quilt(w=48, h=64):
    arr = np.zeros((h, w, 3), dtype=np.uint8)
    arr[:, :] = (96, 136, 132)
    arr[0:14, :] = (240, 236, 226)
    arr[42:56, :] = (206, 104, 72)
    for y in range(16, 42, 8):
        arr[y, :] = (82, 118, 114)
    return arr


def tex_mira_quilt(w=48, h=64):
    arr = np.zeros((h, w, 3), dtype=np.uint8)
    arr[:, :] = (228, 164, 128)
    arr[0:14, :] = (246, 240, 228)
    arr[42:56, :] = (132, 162, 126)
    for y in range(16, 42, 8):
        arr[y, :] = (210, 146, 112)
    return arr


def tex_photo_board(w=44, h=26):
    arr = np.zeros((h, w, 3), dtype=np.uint8)
    arr[:, :] = (164, 118, 72)
    arr[2:h - 2, 2:w - 2] = (196, 154, 104)
    for px, py, sc in [(6, 5, (112, 168, 212)), (18, 6, (118, 168, 104)), (30, 5, (226, 152, 92))]:
        arr[py:py + 12, px:px + 9] = (246, 242, 232)
        arr[py + 2:py + 9, px + 1:px + 8] = sc
    return arr


def tex_wardrobe_front(w=48, h=64):
    arr = np.full((h, w, 3), [170, 126, 80], dtype=np.uint8)
    # Recessed double door panels
    arr[4:h - 4, 3:w // 2 - 2] = [156, 114, 70]
    arr[6:h - 6, 5:w // 2 - 4] = [166, 122, 76]
    arr[4:h - 4, w // 2 + 2:w - 3] = [156, 114, 70]
    arr[6:h - 6, w // 2 + 4:w - 5] = [166, 122, 76]
    # Center seam + brass knobs
    arr[3:h - 3, w // 2 - 1:w // 2 + 1] = [116, 82, 50]
    arr[h // 2 - 3:h // 2 + 3, w // 2 - 5:w // 2 - 3] = [224, 190, 96]
    arr[h // 2 - 3:h // 2 + 3, w // 2 + 3:w // 2 + 5] = [224, 190, 96]
    return arr


def tex_maxos_screen(w=32, h=28):
    # Classic MaxOS Petrol-Blue Desktop Screen with subtle retro window chrome!
    arr = np.full((h, w, 3), [36, 98, 126], dtype=np.uint8)
    arr[0:3, :] = [212, 206, 190]       # top menu bar
    arr[6:20, 4:24] = [234, 228, 214]   # open Notepad / Knock window
    arr[6:9, 4:24] = [56, 134, 168]     # window title bar
    arr[11:13, 7:21] = [120, 146, 158]  # text lines
    arr[15:17, 7:18] = [120, 146, 158]
    return arr


def build_upper_floor_v2():
    sc = liv.Scene3D()

    # 1. FLOOR SHELL (Same exact footprint as Ground Floor!)
    sc.add_quad("shell", (X0, Y0, 0.0), (1.35, Y0, 0.0), (1.35, Y1, 0.0), (X0, Y1, 0.0), gf.tex_quiet_oak())
    sc.add_quad("shell", (1.35, Y0, 0.0), (X1, Y0, 0.0), (X1, 1.90, 0.0), (1.35, 1.90, 0.0), gf.tex_bath_mint_tiles())
    sc.add_quad("shell", (1.35, 1.90, 0.0), (X1, 1.90, 0.0), (X1, Y1, 0.0), (1.35, Y1, 0.0), gf.tex_quiet_oak())

    # Outer Walls (Botanical Cream + Oak Wainscoting; Bath 2 NE has mint tiles!)
    tw_b = gf.tex_wall_clean(is_back=True)
    tw_s = gf.tex_wall_clean(is_back=False)
    tb_w = gf.tex_bath_mint_tiles()
    sc.add_quad("shell", (X0, Y0, Z1), (1.35, Y0, Z1), (1.35, Y0, 0.0), (X0, Y0, 0.0), tw_b)
    sc.add_quad("shell", (1.35, Y0, Z1), (X1, Y0, Z1), (X1, Y0, 0.0), (1.35, Y0, 0.0), tb_w)
    sc.add_quad("shell", (X0, Y1, Z1), (X0, Y0, Z1), (X0, Y0, 0.0), (X0, Y1, 0.0), tw_s)
    sc.add_quad("shell", (X1, Y0, Z1), (X1, 1.90, Z1), (X1, 1.90, 0.0), (X1, Y0, 0.0), tb_w)
    sc.add_quad("shell", (X1, 1.90, Z1), (X1, Y1, Z1), (X1, Y1, 0.0), (X1, 1.90, 0.0), tw_s)

    rim_top, rim_front = (176, 138, 96), (128, 96, 64)
    sc.add_box("shell", X0 - 0.18, X1 + 0.18, -0.18, 0.0, Z1, Z1 + 0.10, {"top": rim_top, "front": rim_front, "default": rim_front})
    sc.add_box("shell", X0 - 0.18, X0, 0.0, Y1 + 0.16, 0.0, Z1 + 0.10, {"top": rim_top, "front": rim_front, "skip": ("right",), "default": rim_front})
    sc.add_box("shell", X1, X1 + 0.18, 0.0, Y1 + 0.16, 0.0, Z1 + 0.10, {"top": rim_top, "front": rim_front, "skip": ("left",), "default": rim_front})

    # 2. REAL RECESSED WINDOWS (0.18m deep architectural reveals — North Landing, West Mira, East Milo!)
    gf.add_recessed_window(sc, "landing_window", 'north', Y0, -1.55, 0.05, 1.06, 2.34, period="day")
    gf.add_recessed_window(sc, "mira_window",    'west',  X0,  2.20, 3.30, 1.08, 2.24, period="day")
    gf.add_recessed_window(sc, "milo_window",    'east',  X1,  2.45, 3.55, 1.08, 2.24, period="day")

    # 3. STAIRWELL ARRIVAL (NW) + LANDING RUNNER
    sc.add_box("stairwell", X0 + 0.06, -2.55, 0.12, 1.15, 0.0, 0.04, {"top": (82, 58, 38), "default": (64, 44, 28)})
    for si in range(4):
        sx0 = -3.60 + si * 0.24
        sc.add_box("stairwell", sx0, sx0 + 0.22, 0.16, 1.10, 0.04, 0.09 + si * 0.02, {"top": (196 - si * 12, 148 - si * 10, 98 - si * 8), "default": (146, 104, 66)})
    # Oak landing guardrail along south edge of stairwell
    sc.add_box("stairwell", X0 + 0.06, -2.52, 1.12, 1.22, 0.0, 0.88, {"top": (196, 148, 98), "front": (162, 116, 72), "default": (146, 104, 64)})
    sc.add_quad("landing_runner", (-2.25, 0.42, 0.014), (1.05, 0.42, 0.014), (1.05, 1.02, 0.014), (-2.25, 1.02, 0.014), tex_landing_runner())

    # 4. INTERIOR PARTITION WALLS (Bath 2 split into West + South Cutaway; low architectural bedroom walls!)
    wh = 1.65
    # Bath 2 West wall (open doorway Y 0.55..1.65!)
    sc.add_box("bath2_wall_w", 1.32, 1.44, 0.0, 0.55, 0.0, 2.48, {"left": (236, 226, 206), "right": (204, 224, 211), "top": rim_top, "default": (222, 212, 192)})
    sc.add_box("bath2_wall_w", 1.32, 1.44, 0.55, 1.80, 2.06, 2.48, {"left": (236, 226, 206), "top": rim_top, "default": (222, 212, 192)})
    # Bath 2 South partition wall (fades smoothly on Bath 2 Cutaway!)
    sc.add_box("bath2_wall_s", 1.32, X1, 1.80, 1.92, 0.0, 2.42, {"front": (236, 226, 206), "top": rim_top, "default": (222, 212, 192)})

    # South Landing Wall separating Landing from Mira's Room (SW) & Milo's Room (SE) with 2 open doorways!
    sc.add_box("landing_wall", X0, -2.05, 1.30, 1.42, 0.0, wh, {"front": (236, 226, 206), "top": rim_top, "default": (218, 208, 188)})
    sc.add_box("landing_wall", -1.15, 0.25, 1.30, 1.42, 0.0, wh, {"front": (236, 226, 206), "top": rim_top, "default": (218, 208, 188)})
    sc.add_box("landing_wall", 1.10, 1.42, 1.30, 1.42, 0.0, wh, {"front": (236, 226, 206), "top": rim_top, "default": (218, 208, 188)})

    # Center Wall separating Mira's Room (Left) & Milo's Room (Right) at X = -0.05
    sc.add_box("center_divider", -0.12, 0.02, 1.38, Y1, 0.0, wh, {"left": (236, 226, 206), "right": (236, 226, 206), "top": rim_top, "default": (220, 210, 190)})

    # 5. BATH 2 HIGH-CRAFT FIXTURES (3 separate Y-sorted props + flat striped bath mat!)
    bm_tex = np.full((32, 24, 3), [132, 174, 166], dtype=np.uint8)
    bm_tex[3:29, 3:21] = [244, 236, 220]
    bm_tex[7:25, 6:18] = [132, 174, 166]
    bm_tex[12:20, 9:15] = [248, 242, 228]
    sc.add_quad("bath2_mat", (2.34, 0.86, 0.012), (2.78, 0.86, 0.012), (2.78, 1.38, 0.012), (2.34, 1.38, 0.012), bm_tex)

    # Bath 2 Vanity + Mirror
    sc.add_shadow("bath2_vanity", 1.90, 0.36, 0.44, 0.30, 88)
    sc.add_box("bath2_vanity", 1.54, 2.24, 0.08, 0.56, 0.06, 0.76, {"front": gf.tex_vanity_front(), "right": (144, 102, 62), "left": (152, 108, 66), "default": (162, 118, 74)})
    sc.add_box("bath2_vanity", 1.51, 2.27, 0.06, 0.58, 0.76, 0.82, {"top": (248, 248, 245), "front": (228, 230, 228), "default": (232, 234, 232)})
    sc.add_box("bath2_vanity", 1.66, 2.12, 0.18, 0.48, 0.81, 0.84, {"top": (196, 222, 232), "default": (176, 204, 214)})
    sc.add_box("bath2_vanity", 1.85, 1.93, 0.10, 0.18, 0.82, 0.96, {"default": (196, 206, 216)})
    sc.add_box("bath2_vanity", 1.60, 2.18, 0.01, 0.07, 1.12, 1.76, {"front": (164, 122, 78), "top": (184, 142, 96), "default": (146, 106, 66)})
    sc.add_box("bath2_vanity", 1.65, 2.13, 0.04, 0.09, 1.17, 1.71, {"front": (204, 228, 242), "default": (186, 212, 228)})
    sc.add_box("bath2_vanity", 1.74, 2.04, 0.04, 0.12, 1.80, 1.88, {"front": (255, 244, 210), "default": (244, 224, 178)})

    # Bath 2 Toilet (flush against north wall)
    sc.add_shadow("bath2_toilet", 2.52, 0.36, 0.24, 0.30, 88)
    sc.add_box("bath2_toilet", 2.35, 2.69, 0.05, 0.24, 0.44, 0.84, {"top": (250, 250, 248), "front": (236, 238, 238), "default": (228, 232, 232)})
    sc.add_box("bath2_toilet", 2.48, 2.56, 0.11, 0.18, 0.84, 0.87, {"top": (204, 214, 224), "default": (176, 188, 198)})
    sc.add_cylinder("bath2_toilet", 2.52, 0.40, 0.0, 0.38, 0.13, 0.18, (224, 228, 228), (242, 244, 242), segs=12)
    sc.add_cylinder("bath2_toilet", 2.52, 0.41, 0.38, 0.45, 0.18, 0.19, (238, 240, 240), (252, 252, 250), segs=12)

    # Bath 2 Tub + Shower
    sc.add_shadow("bath2_tub", 3.24, 0.76, 0.46, 0.70, 92)
    sc.add_box("bath2_tub", 2.86, X1 - 0.06, 0.10, 1.36, 0.0, 0.50, {"top": (244, 246, 244), "left": (220, 226, 226), "front": (210, 218, 218), "default": (226, 230, 230)})
    sc.add_box("bath2_tub", 2.84, X1 - 0.04, 0.08, 1.38, 0.48, 0.55, {"top": (252, 252, 250), "left": (232, 236, 236), "front": (224, 230, 230), "default": (236, 240, 240)})
    sc.add_box("bath2_tub", 2.96, X1 - 0.16, 0.20, 1.26, 0.53, 0.57, {"top": (182, 220, 234), "default": (162, 202, 218)})
    sc.add_box("bath2_tub", 3.20, 3.30, 0.08, 0.20, 0.55, 0.66, {"default": (196, 206, 216)})
    sc.add_box("bath2_tub", 3.23, 3.27, 0.04, 0.09, 0.66, 1.66, {"default": (190, 202, 214)})
    sc.add_box("bath2_tub", 3.21, 3.29, 0.06, 0.26, 1.62, 1.68, {"default": (204, 214, 224)})

    # 6. MIRA'S BEDROOM (SW: X -3.70..-0.12, Y 1.42..4.65 — Warm Peach/Cream + Camera & Photos!)
    sc.add_quad("mira_rug", (-2.60, 2.45, 0.014), (-0.55, 2.45, 0.014), (-0.55, 4.15, 0.014), (-2.60, 4.15, 0.014), tex_mira_rug())
    sc.add_box("mira_bed", X0 + 0.08, -2.18, 2.02, 3.22, 0.0, 0.46, {"top": tex_mira_quilt(), "front": (182, 134, 86), "right": (172, 124, 78), "default": (162, 116, 72)})
    sc.add_box("mira_bed", X0 + 0.06, X0 + 0.22, 1.98, 3.26, 0.0, 1.06, {"right": (196, 148, 98), "top": (208, 162, 112), "default": (162, 116, 72)})
    sc.add_ellipsoid("mira_bed", X0 + 0.46, 2.40, 0.55, 0.20, 0.22, 0.12, (244, 240, 230), (252, 248, 240), half_only=False, segs=8)
    sc.add_ellipsoid("mira_bed", X0 + 0.46, 2.86, 0.55, 0.20, 0.22, 0.12, (148, 178, 142), (172, 200, 164), half_only=False, segs=8)
    sc.add_shadow("mira_bed", -2.92, 2.66, 0.86, 0.68, 100)

    sc.add_box("mira_nightstand", X0 + 0.10, -2.96, 3.44, 4.08, 0.0, 0.60, {"top": (202, 154, 104), "front": (172, 126, 78), "default": (156, 112, 68)})
    sc.add_cylinder("mira_nightstand", -3.32, 3.74, 0.60, 0.80, 0.07, 0.06, (214, 126, 98), (228, 144, 114), segs=8)
    sc.add_cylinder("mira_nightstand", -3.32, 3.74, 0.78, 1.04, 0.15, 0.10, (248, 232, 186), (254, 244, 210), segs=10)
    sc.add_box("mira_nightstand", -3.26, -3.04, 3.84, 3.98, 0.60, 0.72, {"top": (64, 68, 76), "default": (48, 52, 60)})
    sc.add_shadow("mira_nightstand", -3.32, 3.80, 0.42, 0.36, 90)

    sc.add_box("mira_dresser", -0.82, -0.18, 2.02, 3.26, 0.0, 0.88, {"left": (196, 148, 98), "front": (176, 130, 82), "top": (212, 166, 114), "default": (162, 118, 74)})
    sc.add_cylinder("mira_dresser", -0.48, 2.38, 0.88, 1.08, 0.08, 0.10, (196, 112, 82), (108, 72, 48), segs=8)
    sc.add_ellipsoid("mira_dresser", -0.48, 2.38, 1.18, 0.18, 0.16, 0.18, (82, 152, 86), (118, 188, 114), half_only=False, segs=8)
    sc.add_shadow("mira_dresser", -0.50, 2.66, 0.38, 0.66, 95)
    sc.add_box("mira_photos", -1.02, -0.22, 1.42, 1.48, 0.86, 1.42, {"front": tex_photo_board(), "default": (146, 104, 64)})

    # 7. MILO'S BEDROOM (SE: X +0.02..+3.70, Y 1.42..4.65 — Sage-Teal Bed + Wardrobe + MaxOS CRT Desk!)
    sc.add_quad("milo_rug", (0.55, 2.55, 0.014), (2.45, 2.55, 0.014), (2.45, 4.15, 0.014), (0.55, 4.15, 0.014), tex_milo_rug())

    sc.add_box("milo_bed", 0.08, 1.54, 2.05, 3.25, 0.0, 0.46, {"top": tex_milo_quilt(), "front": (152, 110, 72), "right": (142, 102, 66), "default": (136, 96, 62)})
    sc.add_box("milo_bed", 0.06, 0.22, 2.00, 3.28, 0.0, 1.06, {"right": (166, 122, 78), "top": (182, 136, 90), "default": (136, 96, 62)})
    sc.add_ellipsoid("milo_bed", 0.44, 2.42, 0.55, 0.20, 0.22, 0.12, (242, 238, 228), (252, 248, 240), half_only=False, segs=8)
    sc.add_ellipsoid("milo_bed", 0.44, 2.88, 0.55, 0.20, 0.22, 0.12, (214, 116, 86), (232, 138, 106), half_only=False, segs=8)
    sc.add_shadow("milo_bed", 0.82, 2.68, 0.80, 0.68, 100)

    sc.add_box("milo_nightstand", 0.10, 0.72, 3.45, 4.08, 0.0, 0.60, {"top": (176, 132, 86), "front": (146, 106, 68), "default": (134, 96, 60)})
    sc.add_cylinder("milo_nightstand", 0.40, 3.74, 0.60, 0.80, 0.07, 0.06, (86, 118, 114), (108, 142, 136), segs=8)
    sc.add_cylinder("milo_nightstand", 0.40, 3.74, 0.78, 1.04, 0.15, 0.10, (248, 232, 186), (254, 244, 210), segs=10)
    sc.add_shadow("milo_nightstand", 0.41, 3.80, 0.36, 0.36, 90)

    # Tall Wardrobe tucked neatly below Bath 2 South Wall (auto-fades during Bath 2 Cutaway!)
    sc.add_box("milo_wardrobe", 1.88, 3.12, 1.94, 2.46, 0.0, 2.02, {"front": tex_wardrobe_front(), "top": (192, 146, 96), "left": (152, 110, 68), "default": (142, 102, 64)})
    sc.add_shadow("milo_wardrobe", 2.50, 2.24, 0.68, 0.30, 100)

    # Milo's MaxOS Retro CRT PC Desk + Chair in South-East corner!
    sc.add_box("maxos_desk", 2.46, X1 - 0.06, 3.46, 4.46, 0.68, 0.76, {"top": (196, 148, 98), "front": (156, 114, 72), "left": (156, 114, 72), "default": (146, 104, 66)})
    for lx in (2.52, 3.56):
        for ly in (3.52, 4.40):
            sc.add_box("maxos_desk", lx - 0.03, lx + 0.03, ly - 0.03, ly + 0.03, 0.0, 0.68, {"default": (118, 84, 52)})
    sc.add_box("maxos_desk", 2.94, 3.52, 3.68, 4.24, 0.76, 1.24, {"left": tex_maxos_screen(), "front": (222, 214, 196), "top": (232, 224, 206), "default": (206, 198, 180)})
    sc.add_box("maxos_desk", 2.60, 2.86, 3.74, 4.18, 0.76, 0.80, {"top": (226, 220, 206), "default": (184, 178, 166)})
    sc.add_cylinder("maxos_desk", 2.74, 3.58, 0.76, 0.88, 0.045, 0.045, (214, 116, 86), (112, 74, 48), segs=8)
    sc.add_box("maxos_desk", 1.98, 2.40, 3.74, 4.18, 0.42, 0.48, {"top": (74, 92, 114), "default": (54, 68, 86)})
    sc.add_box("maxos_desk", 1.96, 2.04, 3.74, 4.18, 0.48, 0.96, {"right": (84, 104, 128), "default": (54, 68, 86)})
    sc.add_cylinder("maxos_desk", 2.19, 3.96, 0.0, 0.42, 0.16, 0.04, (58, 62, 70), (74, 78, 88), segs=8)
    sc.add_shadow("maxos_desk", 2.84, 4.00, 0.86, 0.56, 100)

    return sc
