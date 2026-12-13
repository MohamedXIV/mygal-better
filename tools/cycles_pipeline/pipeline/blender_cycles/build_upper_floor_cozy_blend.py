#!/usr/bin/env python3
"""
MYGAL — Non-Destructive, Modifier-Driven Upper Floor 3D Builder for Blender 5.1+
Matches exact MYGAL Upper Floor v2 layout:
  - North (X -3.70..+1.35, Y 0.0..1.35): Stairwell arrival (NW) + Landing hallway + North Window
  - North-East (X +1.35..+3.70, Y 0.0..1.90): Bath 2 (enclosed roof + live Boolean Door + 3 Y-sorted fixtures)
  - South-West (X -3.70..-0.05, Y 1.35..4.65): Mira's Bedroom (warm peach/cream + dresser + photo board + West Window)
  - South-East (X +0.05..+3.70, Y 1.35..4.65): Milo's Bedroom (sage-teal bed + wardrobe + MaxOS CRT desk + East Window)
Reuses the exact same live Bevel + WeightedNormal + PROP_* + _GI_Blockers + Closest pixel-art architecture!
"""
import math
import os
import sys
import bpy
import bmesh
from mathutils import Vector

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
if SCRIPT_DIR not in sys.path:
    sys.path.insert(0, SCRIPT_DIR)
import build_ground_floor_cozy_blend as gf

W, H = gf.W, gf.H
X0, X1 = gf.X0, gf.X1
Y0, Y1 = gf.Y0, gf.Y1
Z1 = gf.Z1


def generate_upper_textures(base_tex):
    import numpy as np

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
        arr[4:h - 4, 3:w // 2 - 2] = [156, 114, 70]
        arr[6:h - 6, 5:w // 2 - 4] = [166, 122, 76]
        arr[4:h - 4, w // 2 + 2:w - 3] = [156, 114, 70]
        arr[6:h - 6, w // 2 + 4:w - 5] = [166, 122, 76]
        arr[3:h - 3, w // 2 - 1:w // 2 + 1] = [116, 82, 50]
        arr[h // 2 - 3:h // 2 + 3, w // 2 - 5:w // 2 - 3] = [224, 190, 96]
        arr[h // 2 - 3:h // 2 + 3, w // 2 + 3:w // 2 + 5] = [224, 190, 96]
        return arr

    def tex_maxos_screen(w=32, h=28):
        arr = np.full((h, w, 3), [36, 98, 126], dtype=np.uint8)
        arr[0:3, :] = [212, 206, 190]
        arr[6:20, 4:24] = [234, 228, 214]
        arr[6:9, 4:24] = [56, 134, 168]
        arr[11:13, 7:21] = [120, 146, 158]
        arr[15:17, 7:18] = [120, 146, 158]
        return arr

    bm2 = np.full((32, 24, 3), [132, 174, 166], dtype=np.uint8)
    bm2[3:29, 3:21] = [244, 236, 220]
    bm2[7:25, 6:18] = [132, 174, 166]
    bm2[12:20, 9:15] = [248, 242, 228]

    tex_map = {
        "mira_rug.png": tex_mira_rug(),
        "milo_rug.png": tex_milo_rug(),
        "landing_runner.png": tex_landing_runner(),
        "photo_board.png": tex_photo_board(),
        "wardrobe_front.png": tex_wardrobe_front(),
        "maxos_screen.png": tex_maxos_screen(),
        "bath2_mat.png": bm2,
    }
    out = dict(base_tex)
    for fname, arr in tex_map.items():
        fp = os.path.join(gf.GEN_TEX_DIR, fname)
        gf._save_rgb_png_bpy(arr, fp)
        out[fname] = fp
    return out


def build_upper_architecture(tex):
    m_oak = gf.make_tex_mat("Shell_OakFloor", tex["oak_floor.png"], roughness=0.80, repeat_x=2.2, repeat_y=2.2)
    m_mint = gf.make_tex_mat("Shell_MintTiles", tex["bath_mint_tiles.png"], roughness=0.55, repeat_x=1.8, repeat_y=1.8)
    m_wall_b = gf.make_tex_mat("Shell_WallBack", tex["wall_back.png"], roughness=0.88)
    m_wall_s = gf.make_tex_mat("Shell_WallSide", tex["wall_side.png"], roughness=0.88)
    m_win_sky = gf.make_tex_mat("Arch_WindowSkyDay", tex["window_sky_day.png"], roughness=0.30, emission_strength=0.65)

    m_cream = gf.make_mat("Arch_CreamPlaster", (238, 229, 210), roughness=0.88)
    m_ceil = gf.make_mat("Arch_Ceiling", (248, 244, 236), roughness=0.90)
    m_rim_top = gf.make_mat("Arch_RimTop", (184, 144, 100), roughness=0.72)
    m_rim_side = gf.make_mat("Arch_RimSide", (134, 98, 66), roughness=0.78)
    m_wood_warm = gf.make_mat("Arch_WoodWarm", (206, 158, 106), roughness=0.68)
    m_wood_mid = gf.make_mat("Arch_WoodMid", (166, 118, 72), roughness=0.72)
    m_wood_dark = gf.make_mat("Arch_WoodDark", (124, 84, 50), roughness=0.74)
    m_sill = gf.make_mat("Arch_WindowSill", (214, 166, 114), roughness=0.65)
    m_win_frame = gf.make_mat("Arch_WindowFrame", (246, 240, 228), roughness=0.58)
    m_stair_pit = gf.make_mat("Stair_PitDark", (68, 48, 32), roughness=0.88)

    # 1. FLOORS
    gf.add_box("shell", "floor_west_landing_mira", X0, 1.35, Y0, Y1, -0.10, 0.0, m_wood_mid, face_mats={"top": m_oak})
    gf.add_box("shell", "floor_bath2", 1.35, X1, Y0, 1.90, -0.10, 0.0, m_cream, face_mats={"top": m_mint})
    gf.add_box("shell", "floor_milo", 1.35, X1, 1.90, Y1, -0.10, 0.0, m_wood_mid, face_mats={"top": m_oak})

    def add_wall_cutout(prefix, side, fixed, thick, u0, u1, z0, z1, wu0, wu1, wz0, wz1, inner_mat):
        def seg(suf, a0, a1, zb, zt):
            if a1 - a0 < 0.01 or zt - zb < 0.01:
                return
            if side == 'north':
                gf.add_box("shell", f"{prefix}_{suf}", a0, a1, fixed - thick, fixed, zb, zt, m_cream)
                gf.add_quad("shell", f"{prefix}_{suf}_tex",
                            (a0, fixed + 0.002, zt), (a1, fixed + 0.002, zt),
                            (a1, fixed + 0.002, zb), (a0, fixed + 0.002, zb),
                            inner_mat, uv_rect=((a0 - u0) / (u1 - u0), zb / z1, (a1 - u0) / (u1 - u0), zt / z1))
            elif side == 'west':
                gf.add_box("shell", f"{prefix}_{suf}", fixed - thick, fixed, a0, a1, zb, zt, m_cream)
                gf.add_quad("shell", f"{prefix}_{suf}_tex",
                            (fixed + 0.002, a0, zt), (fixed + 0.002, a1, zt),
                            (fixed + 0.002, a1, zb), (fixed + 0.002, a0, zb),
                            inner_mat, uv_rect=((a0 - u0) / (u1 - u0), zb / z1, (a1 - u0) / (u1 - u0), zt / z1))
            elif side == 'east':
                gf.add_box("shell", f"{prefix}_{suf}", fixed, fixed + thick, a0, a1, zb, zt, m_cream)
                gf.add_quad("shell", f"{prefix}_{suf}_tex",
                            (fixed - 0.002, a1, zt), (fixed - 0.002, a0, zt),
                            (fixed - 0.002, a0, zb), (fixed - 0.002, a1, zb),
                            inner_mat, uv_rect=((a0 - u0) / (u1 - u0), zb / z1, (a1 - u0) / (u1 - u0), zt / z1))
        seg("left", u0, wu0, z0, z1)
        seg("right", wu1, u1, z0, z1)
        seg("below", wu0, wu1, z0, wz0)
        seg("above", wu0, wu1, wz1, z1)

    # Outer walls with exact Upper Floor window cutouts!
    add_wall_cutout("wall_n_land", 'north', Y0, 0.18, X0, 1.35, 0.0, Z1, -1.55, 0.05, 1.06, 2.34, m_wall_b)
    gf.add_box("shell", "wall_n_bath2", 1.35, X1, -0.18, Y0, 0.0, Z1, m_cream, face_mats={"front": m_mint})
    add_wall_cutout("wall_w_mira", 'west', X0, 0.18, Y0, Y1, 0.0, Z1, 2.20, 3.30, 1.08, 2.24, m_wall_s)
    gf.add_box("shell", "wall_e_bath2", X1, X1 + 0.18, Y0, 1.90, 0.0, Z1, m_cream, face_mats={"left": m_mint})
    add_wall_cutout("wall_e_milo", 'east', X1, 0.18, 1.90, Y1, 0.0, Z1, 2.45, 3.55, 1.08, 2.24, m_wall_s)

    # Cutaway wall rim
    gf.add_box("shell", "rim_n", X0 - 0.20, X1 + 0.20, -0.20, 0.02, Z1 - 0.01, Z1 + 0.10, m_rim_side, bevel=0.016, segments=2, face_mats={"top": m_rim_top})
    gf.add_box("shell", "rim_w", X0 - 0.20, X0 + 0.02, -0.18, Y1 + 0.16, Z1 - 0.01, Z1 + 0.10, m_rim_side, bevel=0.016, segments=2, face_mats={"top": m_rim_top})
    gf.add_box("shell", "rim_e", X1 - 0.02, X1 + 0.20, -0.18, Y1 + 0.16, Z1 - 0.01, Z1 + 0.10, m_rim_side, bevel=0.016, segments=2, face_mats={"top": m_rim_top})
    gf.add_box("shell", "rim_w_cap", X0 - 0.19, X0 + 0.01, Y1, Y1 + 0.16, 0.0, Z1, m_rim_side, bevel=0.012, segments=2)
    gf.add_box("shell", "rim_e_cap", X1 - 0.01, X1 + 0.19, Y1, Y1 + 0.16, 0.0, Z1, m_rim_side, bevel=0.012, segments=2)

    # Closed GI ceiling & south wall (hidden in viewport, active in Cycles!)
    c_ceil = gf.add_box("_GI_Blockers", "gi_closed_ceiling", X0 - 0.20, X1 + 0.20, Y0 - 0.20, Y1 + 0.20, Z1 + 0.04, Z1 + 0.20, m_ceil, visible_camera=False)
    c_south = gf.add_box("_GI_Blockers", "gi_closed_south_wall", X0 - 0.20, X1 + 0.20, Y1, Y1 + 0.18, 0.0, Z1 + 0.10, m_cream, visible_camera=False)
    for gi_ob in (c_ceil, c_south):
        gi_ob.hide_viewport = True
        gi_ob.hide_render = False
        gi_ob.visible_camera = False

    # Recessed 3D Windows WITH mullions + pixel-art skyline
    def add_cozy_window(wname, side, fixed, u0, u1, z0, z1):
        um, zm, ft, mt = 0.5 * (u0 + u1), 0.5 * (z0 + z1), 0.06, 0.038
        if side == 'north':
            gf.add_box("shell", f"{wname}_f_l", u0, u0 + ft, -0.16, -0.02, z0, z1, m_win_frame, bevel=0.008)
            gf.add_box("shell", f"{wname}_f_r", u1 - ft, u1, -0.16, -0.02, z0, z1, m_win_frame, bevel=0.008)
            gf.add_box("shell", f"{wname}_f_t", u0, u1, -0.16, -0.02, z1 - ft, z1, m_win_frame, bevel=0.008)
            gf.add_box("shell", f"{wname}_f_b", u0, u1, -0.16, -0.02, z0, z0 + ft, m_win_frame, bevel=0.008)
            gf.add_box("shell", f"{wname}_mv", um - mt * 0.5, um + mt * 0.5, -0.15, -0.06, z0 + ft * 0.5, z1 - ft * 0.5, m_win_frame, bevel=0.006)
            gf.add_box("shell", f"{wname}_mh", u0 + ft * 0.5, u1 - ft * 0.5, -0.15, -0.06, zm - mt * 0.5, zm + mt * 0.5, m_win_frame, bevel=0.006)
            gf.add_box("shell", f"{wname}_sill", u0 - 0.09, u1 + 0.09, -0.17, 0.10, z0 - 0.065, z0 + 0.018, m_sill, bevel=0.012)
            pane = gf.add_quad("shell", f"{wname}_glass", (u0 + ft * 0.5, -0.17, z1 - ft * 0.5), (u1 - ft * 0.5, -0.17, z1 - ft * 0.5),
                               (u1 - ft * 0.5, -0.17, z0 + ft * 0.5), (u0 + ft * 0.5, -0.17, z0 + ft * 0.5), m_win_sky)
        elif side == 'west':
            gf.add_box("shell", f"{wname}_f_l", fixed - 0.16, fixed - 0.02, u0, u0 + ft, z0, z1, m_win_frame, bevel=0.008)
            gf.add_box("shell", f"{wname}_f_r", fixed - 0.16, fixed - 0.02, u1 - ft, u1, z0, z1, m_win_frame, bevel=0.008)
            gf.add_box("shell", f"{wname}_f_t", fixed - 0.16, fixed - 0.02, u0, u1, z1 - ft, z1, m_win_frame, bevel=0.008)
            gf.add_box("shell", f"{wname}_f_b", fixed - 0.16, fixed - 0.02, u0, u1, z0, z0 + ft, m_win_frame, bevel=0.008)
            gf.add_box("shell", f"{wname}_mv", fixed - 0.15, fixed - 0.06, um - mt * 0.5, um + mt * 0.5, z0 + ft * 0.5, z1 - ft * 0.5, m_win_frame, bevel=0.006)
            gf.add_box("shell", f"{wname}_mh", fixed - 0.15, fixed - 0.06, u0 + ft * 0.5, u1 - ft * 0.5, zm - mt * 0.5, zm + mt * 0.5, m_win_frame, bevel=0.006)
            gf.add_box("shell", f"{wname}_sill", fixed - 0.17, fixed + 0.09, u0 - 0.07, u1 + 0.07, z0 - 0.065, z0 + 0.018, m_sill, bevel=0.012)
            pane = gf.add_quad("shell", f"{wname}_glass", (fixed - 0.17, u0 + ft * 0.5, z1 - ft * 0.5), (fixed - 0.17, u1 - ft * 0.5, z1 - ft * 0.5),
                               (fixed - 0.17, u1 - ft * 0.5, z0 + ft * 0.5), (fixed - 0.17, u0 + ft * 0.5, z0 + ft * 0.5), m_win_sky)
        else:
            gf.add_box("shell", f"{wname}_f_l", fixed + 0.02, fixed + 0.16, u0, u0 + ft, z0, z1, m_win_frame, bevel=0.008)
            gf.add_box("shell", f"{wname}_f_r", fixed + 0.02, fixed + 0.16, u1 - ft, u1, z0, z1, m_win_frame, bevel=0.008)
            gf.add_box("shell", f"{wname}_f_t", fixed + 0.02, fixed + 0.16, u0, u1, z1 - ft, z1, m_win_frame, bevel=0.008)
            gf.add_box("shell", f"{wname}_f_b", fixed + 0.02, fixed + 0.16, u0, u1, z0, z0 + ft, m_win_frame, bevel=0.008)
            gf.add_box("shell", f"{wname}_mv", fixed + 0.06, fixed + 0.15, um - mt * 0.5, um + mt * 0.5, z0 + ft * 0.5, z1 - ft * 0.5, m_win_frame, bevel=0.006)
            gf.add_box("shell", f"{wname}_mh", fixed + 0.06, fixed + 0.15, u0 + ft * 0.5, u1 - ft * 0.5, zm - mt * 0.5, zm + mt * 0.5, m_win_frame, bevel=0.006)
            gf.add_box("shell", f"{wname}_sill", fixed - 0.09, fixed + 0.17, u0 - 0.07, u1 + 0.07, z0 - 0.065, z0 + 0.018, m_sill, bevel=0.012)
            pane = gf.add_quad("shell", f"{wname}_glass", (fixed + 0.17, u1 - ft * 0.5, z1 - ft * 0.5), (fixed + 0.17, u0 + ft * 0.5, z1 - ft * 0.5),
                               (fixed + 0.17, u0 + ft * 0.5, z0 + ft * 0.5), (fixed + 0.17, u1 - ft * 0.5, z0 + ft * 0.5), m_win_sky)
        pane.visible_shadow = False
        pane.visible_diffuse = False

    add_cozy_window("landing_window", 'north', Y0, -1.55, 0.05, 1.06, 2.34)
    add_cozy_window("mira_window", 'west', X0, 2.20, 3.30, 1.08, 2.24)
    add_cozy_window("milo_window", 'east', X1, 2.45, 3.55, 1.08, 2.24)

    # Rugs & Mats
    m_runner = gf.make_tex_mat("UF_LandingRunner", tex["landing_runner.png"], roughness=0.92)
    m_mira_rug = gf.make_tex_mat("UF_MiraRug", tex["mira_rug.png"], roughness=0.92)
    m_milo_rug = gf.make_tex_mat("UF_MiloRug", tex["milo_rug.png"], roughness=0.92)
    m_bmat2 = gf.make_tex_mat("UF_Bath2Mat", tex["bath2_mat.png"], roughness=0.92)
    gf.add_box("shell", "landing_runner", -2.25, 1.05, 0.42, 1.02, 0.0, 0.014, m_runner, bevel=0.005, face_mats={"top": m_runner})
    gf.add_box("shell", "mira_rug", -2.60, -0.55, 2.45, 4.15, 0.0, 0.014, m_mira_rug, bevel=0.005, face_mats={"top": m_mira_rug})
    gf.add_box("shell", "milo_rug", 0.55, 2.45, 2.55, 4.15, 0.0, 0.014, m_milo_rug, bevel=0.005, face_mats={"top": m_milo_rug})
    gf.add_box("shell", "bath2_mat", 2.34, 2.78, 0.86, 1.38, 0.0, 0.014, m_bmat2, bevel=0.005, face_mats={"top": m_bmat2})

    # 2. STAIRWELL ARRIVAL (NW) + BALUSTER GUARDRAIL
    gf.make_prop_root("stairwell", -3.10, 0.65, 0.0, display_size=0.35)
    gf.add_box("stairwell", "stairwell_pit", X0 + 0.05, -2.54, 0.10, 1.15, 0.0, 0.035, m_stair_pit)
    for si in range(4):
        sx0 = -3.60 + si * 0.24
        gf.add_box("stairwell", f"stair_step_{si}", sx0, sx0 + 0.22, 0.14, 1.10, 0.03, 0.08 + si * 0.02, m_wood_warm, bevel=0.010)
    # Guardrail with balusters & rounded newel posts!
    gf.add_box("stairwell", "stair_rail_top", X0 + 0.04, -2.48, 1.10, 1.22, 0.82, 0.90, m_wood_warm, bevel=0.014)
    gf.add_box("stairwell", "stair_rail_bot", X0 + 0.04, -2.48, 1.12, 1.20, 0.0, 0.10, m_wood_mid, bevel=0.010)
    for bi in range(5):
        bx = -3.56 + bi * 0.26
        if bi in (0, 4):
            gf.add_box("stairwell", f"stair_newel_{bi}", bx - 0.05, bx + 0.05, 1.11, 1.21, 0.0, 0.92, m_wood_dark, bevel=0.012)
            gf.add_ellipsoid("stairwell", f"stair_finial_{bi}", bx, 1.16, 0.96, 0.058, 0.058, 0.054, m_wood_warm)
        else:
            gf.add_cylinder("stairwell", f"stair_bal_{bi}", bx, 1.16, 0.08, 0.83, 0.022, 0.020, m_wood_mid, segs=12)

    # 3. INTERIOR PARTITION WALLS + ENCLOSED BATH 2 ROOF (ready for live Boolean door cutout!)
    wh = 1.65
    gf.make_prop_root("bath2_wall_w", 1.38, 0.95, 0.0)
    gf.add_box("bath2_wall_w", "bath2_wall_w_pillar", 1.32, 1.44, 0.0, 1.92, 0.0, 2.50, m_cream,
               bevel=0.010, face_mats={"right": m_mint, "top": m_rim_top})
    # Enclosed Bath 2 Roof (matching user's Bath 1 roof workflow!)
    gf.add_box("bath2_wall_w", "bath2_wall_w_roof", 1.32, X1, 0.0, 1.92, 2.50, 2.62, m_cream, bevel=0.008)

    gf.make_prop_root("bath2_wall_s", 2.50, 1.86, 0.0)
    gf.add_box("bath2_wall_s", "bath2_wall_s_body", 1.32, X1, 1.80, 1.92, 0.0, 2.50, m_cream,
               bevel=0.010, face_mats={"back": m_mint, "top": m_rim_top})

    gf.make_prop_root("landing_wall", -1.10, 1.36, 0.0)
    gf.add_box("landing_wall", "land_w1", X0, -2.05, 1.30, 1.42, 0.0, wh, m_cream, bevel=0.010, face_mats={"top": m_rim_top})
    gf.add_box("landing_wall", "land_w2", -1.15, 0.25, 1.30, 1.42, 0.0, wh, m_cream, bevel=0.010, face_mats={"top": m_rim_top})
    gf.add_box("landing_wall", "land_w3", 1.10, 1.42, 1.30, 1.42, 0.0, wh, m_cream, bevel=0.010, face_mats={"top": m_rim_top})

    gf.make_prop_root("center_divider", -0.05, 3.00, 0.0)
    gf.add_box("center_divider", "center_div_body", -0.12, 0.02, 1.38, Y1, 0.0, wh, m_cream, bevel=0.010, face_mats={"top": m_rim_top})


def build_upper_props(tex):
    m_van_fr = gf.make_tex_mat("Bath_VanityFront", tex["vanity_front.png"], roughness=0.68)
    m_photo = gf.make_tex_mat("Mira_PhotoBoard", tex["photo_board.png"], roughness=0.78)
    m_ward_fr = gf.make_tex_mat("Milo_WardrobeFront", tex["wardrobe_front.png"], roughness=0.70)
    m_maxos = gf.make_tex_mat("Milo_MaxOSScreen", tex["maxos_screen.png"], roughness=0.18, emission_strength=0.95)

    m_porc = gf.make_mat("Bath_Porcelain", (248, 248, 245), roughness=0.22)
    m_water = gf.make_mat("Bath_Water", (178, 222, 236), roughness=0.14)
    m_mirror = gf.make_mat("Bath_Mirror", (206, 230, 244), roughness=0.08, metallic=0.45)
    m_sconce = gf.make_mat("Bath_Sconce", (255, 242, 204), roughness=0.35, emission_rgb=(255, 232, 178), emission_strength=0.65)
    m_chrome = gf.make_mat("Metal_Chrome", (216, 226, 236), roughness=0.22, metallic=0.82)
    m_van_wood = gf.make_mat("Bath_VanityWood", (166, 122, 78), roughness=0.68)
    m_mira_wood = gf.make_mat("Mira_WoodWarm", (196, 148, 98), roughness=0.68)
    m_mira_side = gf.make_mat("Mira_WoodSide", (164, 118, 72), roughness=0.72)
    m_milo_wood = gf.make_mat("Milo_WoodOak", (166, 122, 78), roughness=0.68)
    m_milo_dark = gf.make_mat("Milo_WoodDark", (132, 94, 58), roughness=0.72)
    m_lamp_coral = gf.make_mat("Mira_LampBase", (222, 128, 98), roughness=0.45)
    m_lamp_teal = gf.make_mat("Milo_LampBase", (92, 128, 124), roughness=0.45)
    m_shade = gf.make_mat("Lamp_Shade", (252, 238, 198), roughness=0.78, emission_rgb=(255, 220, 155), emission_strength=0.35)
    m_cam_body = gf.make_mat("Mira_Camera", (54, 58, 66), roughness=0.42)
    m_brass = gf.make_mat("Furn_Brass", (214, 178, 102), roughness=0.36, metallic=0.65)
    m_crt_beige = gf.make_mat("MaxOS_CRTBeige", (228, 220, 202), roughness=0.52)
    m_crt_dark = gf.make_mat("MaxOS_CRTDark", (184, 178, 166), roughness=0.60)
    m_chair_navy = gf.make_mat("Milo_ChairNavy", (68, 86, 108), roughness=0.72)
    m_chair_metal = gf.make_mat("Milo_ChairMetal", (58, 62, 70), roughness=0.38, metallic=0.65)
    m_mug_coral = gf.make_mat("Prop_MugCoral", (228, 122, 98), roughness=0.32)

    # --- 1. BATH 2 VANITY, TOILET, TUB ROOT (tub will get Kenney CC0 Bathtub!) ---
    gf.make_prop_root("bath2_vanity", 1.89, 0.32, 0.0, display_size=0.28)
    gf.add_box("bath2_vanity", "b2_van_cab", 1.54, 2.24, 0.08, 0.56, 0.05, 0.76, m_van_wood, bevel=0.014, face_mats={"front": m_van_fr})
    gf.add_box("bath2_vanity", "b2_van_top", 1.51, 2.27, 0.06, 0.58, 0.76, 0.82, m_porc, bevel=0.012)
    gf.add_box("bath2_vanity", "b2_van_basin", 1.66, 2.12, 0.18, 0.48, 0.81, 0.835, m_water, bevel=0.008)
    gf.add_cylinder("bath2_vanity", "b2_van_faucet", 1.89, 0.14, 0.82, 0.96, 0.022, 0.018, m_chrome, segs=12)
    gf.add_box("bath2_vanity", "b2_van_spout", 1.86, 1.92, 0.13, 0.25, 0.93, 0.97, m_chrome, bevel=0.006)
    gf.add_box("bath2_vanity", "b2_van_mirror_fr", 1.60, 2.18, 0.01, 0.07, 1.12, 1.76, m_van_wood, bevel=0.014)
    gf.add_box("bath2_vanity", "b2_van_mirror_gl", 1.65, 2.13, 0.055, 0.08, 1.17, 1.71, m_mirror, bevel=0.006)
    gf.add_box("bath2_vanity", "b2_van_sconce", 1.74, 2.04, 0.04, 0.12, 1.80, 1.88, m_sconce, bevel=0.018, segments=3)

    gf.make_prop_root("bath2_toilet", 2.52, 0.34, 0.0, display_size=0.25)
    gf.add_box("bath2_toilet", "b2_toilet_tank", 2.35, 2.69, 0.05, 0.24, 0.44, 0.84, m_porc, bevel=0.020, segments=3)
    gf.add_cylinder("bath2_toilet", "b2_toilet_flush", 2.52, 0.14, 0.84, 0.87, 0.030, 0.030, m_chrome, segs=12, bevel_caps=0.006)
    gf.add_cylinder("bath2_toilet", "b2_toilet_ped", 2.52, 0.40, 0.0, 0.38, 0.135, 0.18, m_porc, segs=16, bevel_caps=0.014)
    gf.add_ellipsoid("bath2_toilet", "b2_toilet_bowl", 2.52, 0.43, 0.39, 0.19, 0.21, 0.09, m_porc, segs=16, rings=10)
    gf.add_ellipsoid("bath2_toilet", "b2_toilet_lid", 2.52, 0.43, 0.455, 0.18, 0.20, 0.038, m_porc, segs=16, rings=8)

    gf.make_prop_root("bath2_tub", 3.24, 0.74, 0.0, display_size=0.32)
    gf.add_cylinder("bath2_tub", "b2_tub_riser", 3.25, 0.07, 0.66, 1.66, 0.020, 0.020, m_chrome, segs=10)
    gf.add_box("bath2_tub", "b2_tub_arm", 3.22, 3.28, 0.06, 0.24, 1.62, 1.68, m_chrome, bevel=0.008)
    gf.add_cylinder("bath2_tub", "b2_tub_head", 3.25, 0.24, 1.56, 1.63, 0.065, 0.030, m_chrome, segs=14, bevel_caps=0.008)

    # --- 2. MIRA'S BEDROOM PROPS (SW) ---
    gf.make_prop_root("mira_bed", -2.90, 2.62, 0.0, display_size=0.40)

    gf.make_prop_root("mira_nightstand", -3.30, 3.76, 0.0, display_size=0.25)
    gf.add_box("mira_nightstand", "mira_ns_body", X0 + 0.10, -2.96, 3.44, 4.08, 0.0, 0.60, m_mira_side, bevel=0.014, face_mats={"top": m_mira_wood})
    gf.add_ellipsoid("mira_nightstand", "mira_ns_knob", -3.32, 4.09, 0.36, 0.022, 0.018, 0.022, m_brass, segs=10, rings=8)
    gf.add_cylinder("mira_nightstand", "mira_lamp_base", -3.32, 3.74, 0.60, 0.80, 0.072, 0.056, m_lamp_coral, segs=14, bevel_caps=0.010)
    gf.add_cylinder("mira_nightstand", "mira_lamp_shade", -3.32, 3.74, 0.78, 1.05, 0.155, 0.10, m_shade, segs=18, bevel_caps=0.010)
    # Real Cycles bedside light parented to Mira's nightstand!
    ld_mira = bpy.data.lights.new("Mira_Lamp_Light", type='POINT')
    ld_mira.energy = 55.0; ld_mira.color = gf.rgb_lin(255, 198, 128)[:3]; ld_mira.shadow_soft_size = 0.12
    lo_mira = bpy.data.objects.new("Mira_Lamp_Light", ld_mira)
    gf.link_obj(lo_mira, "mira_nightstand")
    gf._parent_to_root(lo_mira, "mira_nightstand", (-3.32, -3.74, 0.92))
    # Cute retro camera on Mira's nightstand!
    gf.add_box("mira_nightstand", "mira_camera", -3.26, -3.04, 3.84, 3.98, 0.60, 0.72, m_cam_body, bevel=0.008)
    gf.add_cylinder("mira_nightstand", "mira_cam_lens", -3.15, 4.00, 0.64, 0.69, 0.036, 0.036, m_chrome, segs=12, rot_euler=(math.pi/2, 0, 0))

    gf.make_prop_root("mira_dresser", -0.50, 2.64, 0.0, display_size=0.35)
    gf.add_box("mira_dresser", "mira_dresser_body", -0.82, -0.18, 2.02, 3.26, 0.0, 0.88, m_mira_side, bevel=0.014, face_mats={"top": m_mira_wood})
    for dz in (0.28, 0.56, 0.76):
        gf.add_ellipsoid("mira_dresser", f"mira_dr_knob_{dz:.2f}", -0.83, 2.64, dz, 0.018, 0.024, 0.024, m_brass, segs=10, rings=8)

    gf.make_prop_root("mira_photos", -0.62, 1.45, 0.86, display_size=0.22)
    gf.add_box("mira_photos", "mira_photo_board", -1.02, -0.22, 1.42, 1.48, 0.86, 1.42, m_mira_side, bevel=0.010, face_mats={"front": m_photo})

    # --- 3. MILO'S BEDROOM PROPS (SE) ---
    gf.make_prop_root("milo_bed", 0.82, 2.65, 0.0, display_size=0.40)

    gf.make_prop_root("milo_nightstand", 0.41, 3.76, 0.0, display_size=0.25)
    gf.add_box("milo_nightstand", "milo_ns_body", 0.10, 0.72, 3.45, 4.08, 0.0, 0.60, m_milo_dark, bevel=0.014, face_mats={"top": m_milo_wood})
    gf.add_ellipsoid("milo_nightstand", "milo_ns_knob", 0.41, 4.09, 0.36, 0.022, 0.018, 0.022, m_brass, segs=10, rings=8)
    gf.add_cylinder("milo_nightstand", "milo_lamp_base", 0.40, 3.74, 0.60, 0.80, 0.072, 0.056, m_lamp_teal, segs=14, bevel_caps=0.010)
    gf.add_cylinder("milo_nightstand", "milo_lamp_shade", 0.40, 3.74, 0.78, 1.05, 0.155, 0.10, m_shade, segs=18, bevel_caps=0.010)
    ld_milo = bpy.data.lights.new("Milo_Lamp_Light", type='POINT')
    ld_milo.energy = 55.0; ld_milo.color = gf.rgb_lin(255, 204, 136)[:3]; ld_milo.shadow_soft_size = 0.12
    lo_milo = bpy.data.objects.new("Milo_Lamp_Light", ld_milo)
    gf.link_obj(lo_milo, "milo_nightstand")
    gf._parent_to_root(lo_milo, "milo_nightstand", (0.40, -3.74, 0.92))

    # Tall Wardrobe below Bath 2 South Wall (auto-fades on Bath 2 Cutaway!)
    gf.make_prop_root("milo_wardrobe", 2.50, 2.20, 0.0, display_size=0.35)
    gf.add_box("milo_wardrobe", "milo_wardrobe_body", 1.88, 3.12, 1.94, 2.46, 0.0, 2.02, m_milo_dark,
               bevel=0.014, face_mats={"front": m_ward_fr, "top": m_milo_wood})

    # Milo's MaxOS Retro CRT PC Desk + Chair (SE corner!)
    gf.make_prop_root("maxos_desk", 2.86, 3.96, 0.0, display_size=0.40)
    gf.add_box("maxos_desk", "desk_top", 2.46, X1 - 0.06, 3.46, 4.46, 0.68, 0.76, m_milo_dark, bevel=0.014, face_mats={"top": m_mira_wood})
    for lx in (2.52, 3.56):
        for ly in (3.52, 4.40):
            gf.add_box("maxos_desk", f"desk_leg_{lx:.1f}_{ly:.1f}", lx - 0.032, lx + 0.032, ly - 0.032, ly + 0.032, 0.0, 0.68, m_milo_dark, bevel=0.006)
    # Chunky Retro Beige MaxOS CRT Monitor with glowing petrol-blue MaxOS screen!
    gf.add_box("maxos_desk", "maxos_crt_base", 3.04, 3.44, 3.76, 4.16, 0.76, 0.82, m_crt_dark, bevel=0.008)
    gf.add_box("maxos_desk", "maxos_crt_bezel", 2.94, 3.30, 3.68, 4.24, 0.81, 1.26, m_crt_beige, bevel=0.018, face_mats={"left": m_maxos}, flip_left_u=True)
    gf.add_box("maxos_desk", "maxos_crt_back", 3.26, 3.54, 3.78, 4.14, 0.88, 1.18, m_crt_dark, bevel=0.018)
    # Real Cycles CRT cyan-blue glow light!
    ld_crt = bpy.data.lights.new("MaxOS_CRT_Light", type='AREA')
    ld_crt.energy = 45.0; ld_crt.color = gf.rgb_lin(84, 194, 242)[:3]; ld_crt.size = 0.55
    lo_crt = bpy.data.objects.new("MaxOS_CRT_Light", ld_crt)
    lo_crt.rotation_euler = Vector((-0.92, 0.0, -0.35)).normalized().to_track_quat('-Z', 'Y').to_euler()
    gf.link_obj(lo_crt, "maxos_desk")
    gf._parent_to_root(lo_crt, "maxos_desk", (2.88, -3.96, 1.04))
    # Retro Keyboard + Coffee Mug + Swivel Desk Chair
    gf.add_box("maxos_desk", "maxos_keyboard", 2.60, 2.86, 3.74, 4.18, 0.76, 0.80, m_crt_beige, bevel=0.006)
    gf.add_cylinder("maxos_desk", "maxos_mug", 2.74, 3.58, 0.76, 0.88, 0.044, 0.048, m_mug_coral, segs=12, bevel_caps=0.008)
    gf.add_box("maxos_desk", "desk_chair_seat", 1.98, 2.40, 3.74, 4.18, 0.42, 0.48, m_chair_navy, bevel=0.016)
    gf.add_box("maxos_desk", "desk_chair_back", 1.96, 2.04, 3.74, 4.18, 0.48, 0.96, m_chair_navy, bevel=0.016)
    gf.add_cylinder("maxos_desk", "desk_chair_stem", 2.19, 3.96, 0.0, 0.42, 0.16, 0.036, m_chair_metal, segs=12, bevel_caps=0.008)


def build_all():
    gf._COL_CACHE.clear()
    gf._MAT_CACHE.clear()
    gf._IMG_CACHE.clear()
    gf._ROOT_CACHE.clear()
    gf.clear_scene_preserve_ui()
    gf.setup_camera_and_preview_lights()
    base_tex = gf.generate_shell_textures()
    tex = generate_upper_textures(base_tex)
    build_upper_architecture(tex)
    build_upper_props(tex)
    print("MYGAL Upper Floor Base built! PROP roots:", sorted(o.name for o in bpy.data.objects if o.name.startswith("PROP_")))


if __name__ == "__main__":
    build_all()
