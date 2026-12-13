#!/usr/bin/env python3
"""
MYGAL — Non-Destructive, Modifier-Driven Ground Floor 3D Builder for Blender 5.1+
Design principles:
  1. Subtle, crisp bevels (clean silhouettes that stay razor-sharp at 480x270 pixel art).
  2. Live, non-destructive Blender Modifiers (BEVEL, SOLIDIFY, WEIGHTED_NORMAL) kept intact
     on every object so the artist can tweak bevel width/segments directly in Blender!
  3. Floor-pivot Parent Empty (`PROP_<id>`) for every modular prop so entire furniture pieces
     (sofa, tv_stand, dining_table, fridge, etc.) can be moved/rotated in 1 click before baking!
  4. Nearest-Neighbor ('Closest') Aseprite pixel textures + cozy pixel-art window skyline.
"""
import math
import os
import sys
import bpy
import bmesh
from mathutils import Vector

ROOT_PIPELINE = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
ASE_TEX_DIR = os.path.join(ROOT_PIPELINE, "assets", "aseprite_textures")
GEN_TEX_DIR = os.path.join(ASE_TEX_DIR, "_shell_tex")
os.makedirs(GEN_TEX_DIR, exist_ok=True)

W, H = 480, 270
X0, X1 = -3.70, 3.70
Y0, Y1 = 0.00, 4.65
Z1 = 2.70
CAM_POS = Vector((0.0, -10.65, 7.05))
CAM_TARGET = Vector((0.0, -2.05, 0.90))
FOV_Y_DEG = 32.0

_COL_CACHE = {}
_MAT_CACHE = {}
_IMG_CACHE = {}
_ROOT_CACHE = {}


def srgb_to_lin(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def rgb_lin(r, g, b):
    return (srgb_to_lin(r / 255.0), srgb_to_lin(g / 255.0), srgb_to_lin(b / 255.0), 1.0)


def get_col(name):
    if name in _COL_CACHE:
        return _COL_CACHE[name]
    col = bpy.data.collections.get(name)
    if col is None:
        col = bpy.data.collections.new(name)
        bpy.context.scene.collection.children.link(col)
    _COL_CACHE[name] = col
    return col


def link_obj(obj, col_name):
    col = get_col(col_name)
    for c in list(obj.users_collection):
        c.objects.unlink(obj)
    col.objects.link(obj)
    return obj


def make_prop_root(col_name, pivot_x, pivot_y, pivot_z=0.0, display_size=0.35):
    """Create a floor-pivot Parent Empty `PROP_<col_name>` so the entire prop moves/rotates as one unit!"""
    root_name = f"PROP_{col_name}"
    emp = bpy.data.objects.new(root_name, None)
    emp.empty_display_type = 'ARROWS'
    emp.empty_display_size = display_size
    emp.location = (pivot_x, -pivot_y, pivot_z)
    link_obj(emp, col_name)
    _ROOT_CACHE[col_name] = emp
    return emp


def _parent_to_root(obj, col_name, world_loc):
    root = _ROOT_CACHE.get(col_name)
    if root is not None:
        obj.parent = root
        obj.location = (
            world_loc[0] - root.location.x,
            world_loc[1] - root.location.y,
            world_loc[2] - root.location.z,
        )
    else:
        obj.location = world_loc


def set_smooth(obj, smooth=True):
    mesh = obj.data
    if hasattr(mesh, "polygons"):
        mesh.polygons.foreach_set("use_smooth", [smooth] * len(mesh.polygons))
        mesh.update()


def add_bevel_modifier(obj, width=0.015, segments=2, angle_limit_deg=30.0, harden_normals=False):
    """Attach a LIVE, non-destructive Bevel modifier (+ WeightedNormal for crisp flat faces!)."""
    if width <= 0.0:
        return
    mod = obj.modifiers.new(name="Bevel", type='BEVEL')
    mod.width = width
    mod.offset_type = 'OFFSET'
    mod.segments = segments
    mod.profile = 0.5
    mod.limit_method = 'ANGLE'
    mod.angle_limit = math.radians(angle_limit_deg)
    mod.use_clamp_overlap = True
    mod.harden_normals = harden_normals
    set_smooth(obj, True)
    # WeightedNormal keeps flat faces razor-flat while shading ONLY the beveled edges smoothly!
    wn = obj.modifiers.new(name="WeightedNormal", type='WEIGHTED_NORMAL')
    wn.keep_sharp = False
    wn.weight = 50


def make_mat(name, rgb, roughness=0.78, metallic=0.0, emission_rgb=None, emission_strength=0.0):
    if name in _MAT_CACHE:
        return _MAT_CACHE[name]
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Base Color"].default_value = rgb_lin(*rgb)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if emission_rgb is not None and emission_strength > 0.0:
        bsdf.inputs["Emission Color"].default_value = rgb_lin(*emission_rgb)
        bsdf.inputs["Emission Strength"].default_value = emission_strength
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    _MAT_CACHE[name] = mat
    return mat


def load_img(path):
    if path in _IMG_CACHE:
        return _IMG_CACHE[path]
    img = bpy.data.images.load(path, check_existing=False)
    img.colorspace_settings.name = 'sRGB'
    _IMG_CACHE[path] = img
    return img


def make_tex_mat(name, img_path, roughness=0.82, repeat_x=1.0, repeat_y=1.0, emission_strength=0.0):
    if name in _MAT_CACHE:
        return _MAT_CACHE[name]
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Roughness"].default_value = roughness

    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = load_img(img_path)
    tex.interpolation = 'Closest'  # Crisp Nearest-Neighbor Pixel Art!
    tex.extension = 'REPEAT'

    if repeat_x != 1.0 or repeat_y != 1.0:
        tc = nt.nodes.new("ShaderNodeTexCoord")
        mp = nt.nodes.new("ShaderNodeMapping")
        mp.inputs["Scale"].default_value = (repeat_x, repeat_y, 1.0)
        nt.links.new(tc.outputs["UV"], mp.inputs["Vector"])
        nt.links.new(mp.outputs["Vector"], tex.inputs["Vector"])

    nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
    if emission_strength > 0.0:
        nt.links.new(tex.outputs["Color"], bsdf.inputs["Emission Color"])
        bsdf.inputs["Emission Strength"].default_value = emission_strength
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    _MAT_CACHE[name] = mat
    return mat


def _to_blender_bounds(x0, x1, y0, y1, z0, z1):
    by0, by1 = -y1, -y0
    cx = 0.5 * (x0 + x1)
    cy = 0.5 * (by0 + by1)
    cz = 0.5 * (z0 + z1)
    sx = max(1e-4, abs(x1 - x0))
    sy = max(1e-4, abs(by1 - by0))
    sz = max(1e-4, abs(z1 - z0))
    return (cx, cy, cz), (sx, sy, sz)


def add_box(col_name, name, x0, x1, y0, y1, z0, z1, mat, bevel=0.0, segments=2,
            face_mats=None, visible_camera=True, flip_left_u=False, flip_top_v=False, rot_euler=(0, 0, 0)):
    """
    Create a clean low-poly base box with planar UVs and a LIVE non-destructive Bevel modifier!
    """
    (cx, cy, cz), (sx, sy, sz) = _to_blender_bounds(x0, x1, y0, y1, z0, z1)
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=(sx, sy, sz), verts=bm.verts)

    mats_list = [mat]
    dir_to_slot = {}
    if face_mats:
        for dkey, fmat in face_mats.items():
            if fmat not in mats_list:
                mats_list.append(fmat)
            dir_to_slot[dkey] = mats_list.index(fmat)

    uv_layer = bm.loops.layers.uv.new("UVMap")
    bm.faces.ensure_lookup_table()
    for f in bm.faces:
        n = f.normal
        if abs(n.z) > 0.7:
            dkey = 'top' if n.z > 0 else 'bottom'
        elif abs(n.y) > 0.7:
            dkey = 'front' if n.y < 0 else 'back'
        else:
            dkey = 'right' if n.x > 0 else 'left'
        f.material_index = dir_to_slot.get(dkey, 0)

        for loop in f.loops:
            co = loop.vert.co
            if dkey in ('top', 'bottom'):
                u = (co.x / sx) + 0.5
                v = (-co.y / sy) + 0.5 if flip_top_v else (co.y / sy) + 0.5
            elif dkey == 'front':
                u = (co.x / sx) + 0.5
                v = (co.z / sz) + 0.5
            elif dkey == 'back':
                u = -(co.x / sx) + 0.5
                v = (co.z / sz) + 0.5
            elif dkey == 'left':
                # Looking at west (-X) face from the left: +Y_bl (north/back) -> left edge (u=0), -Y_bl (south/front) -> right edge (u=1)
                u = (-co.y / sy) + 0.5
                if flip_left_u:
                    u = 1.0 - u
                v = (co.z / sz) + 0.5
            else:
                u = (co.y / sy) + 0.5
                v = (co.z / sz) + 0.5
            loop[uv_layer].uv = (u, v)

    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new(name, mesh)
    for m in mats_list:
        obj.data.materials.append(m)
    obj.rotation_euler = rot_euler
    obj.visible_camera = visible_camera
    link_obj(obj, col_name)
    _parent_to_root(obj, col_name, (cx, cy, cz))

    if bevel > 0.0:
        add_bevel_modifier(obj, width=min(bevel, 0.42 * min(sx, sy, sz)), segments=segments)
    return obj


def add_quad(col_name, name, p0, p1, p2, p3, mat, uv_rect=(0.0, 0.0, 1.0, 1.0)):
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    verts = [bm.verts.new((p[0], -p[1], p[2])) for p in (p0, p1, p2, p3)]
    face = bm.faces.new(verts)
    uv_layer = bm.loops.layers.uv.new("UVMap")
    u0, v0, u1, v1 = uv_rect
    uvs = [(u0, v1), (u1, v1), (u1, v0), (u0, v0)]
    for loop, uv in zip(face.loops, uvs):
        loop[uv_layer].uv = uv
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    obj.data.materials.append(mat)
    link_obj(obj, col_name)
    _parent_to_root(obj, col_name, (0.0, 0.0, 0.0))
    return obj


def add_cylinder(col_name, name, x, y, z0, z1, r_bot, r_top, mat, segs=16, bevel_caps=0.0, rot_euler=(0, 0, 0)):
    h = max(1e-4, z1 - z0)
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=segs, radius1=r_bot, radius2=r_top, depth=h)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    obj.rotation_euler = rot_euler
    obj.data.materials.append(mat)
    set_smooth(obj, True)
    link_obj(obj, col_name)
    _parent_to_root(obj, col_name, (x, -y, 0.5 * (z0 + z1)))
    if bevel_caps > 0.0:
        add_bevel_modifier(obj, width=min(bevel_caps, 0.35 * min(r_bot, r_top, h)), segments=2, angle_limit_deg=45.0)
    return obj


def add_ellipsoid(col_name, name, x, y, z, rx, ry, rz, mat, segs=16, rings=10, rot_euler=(0, 0, 0)):
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=segs, v_segments=rings, radius=1.0)
    bmesh.ops.scale(bm, vec=(rx, ry, rz), verts=bm.verts)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    obj.rotation_euler = rot_euler
    obj.data.materials.append(mat)
    set_smooth(obj, True)
    link_obj(obj, col_name)
    _parent_to_root(obj, col_name, (x, -y, z))
    return obj


def _save_rgb_png_bpy(arr_u8, path):
    import numpy as np
    h, w = arr_u8.shape[:2]
    rgba = np.full((h, w, 4), 255, dtype=np.uint8)
    rgba[:, :, :3] = arr_u8
    f = (np.flipud(rgba).astype(np.float32) / 255.0).ravel()
    img = bpy.data.images.new("_tmp_shell_tex", width=w, height=h, alpha=True)
    img.pixels.foreach_set(f)
    img.filepath_raw = path
    img.file_format = 'PNG'
    img.save()
    bpy.data.images.remove(img)


def generate_shell_textures():
    """Export crisp pixel-art shell & window skyline textures using pure numpy + bpy."""
    import numpy as np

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
        arr[:, :] = (166, 122, 78)
        arr[2:h - 2, 2:19] = (182, 138, 92)
        arr[2:h - 2, 21:w - 2] = (182, 138, 92)
        arr[4:h - 4, 4:17] = (172, 128, 84)
        arr[4:h - 4, 23:w - 4] = (172, 128, 84)
        arr[12:18, 14:16] = (214, 186, 124)
        arr[12:18, 24:26] = (214, 186, 124)
        return arr

    def tex_poster(w=32, h=44):
        arr = np.full((h, w, 3), [52, 62, 74], dtype=np.uint8)
        arr[3:h - 3, 3:w - 3] = [238, 224, 198]
        arr[6:24, 6:w - 6] = [108, 166, 198]
        arr[10:17, 13:20] = [248, 204, 102]
        arr[20:32, 6:w - 6] = [212, 124, 92]
        arr[34:37, 9:w - 9] = [74, 84, 98]
        return arr

    def tex_corkboard(w=32, h=24):
        arr = np.full((h, w, 3), [152, 108, 66], dtype=np.uint8)
        arr[2:h - 2, 2:w - 2] = [196, 152, 104]
        arr[5:13, 5:13] = [248, 240, 206]
        arr[6:14, 15:25] = [234, 246, 248]
        arr[14:20, 9:18] = [248, 208, 196]
        arr[5:7, 8:10] = [224, 78, 72]
        arr[6:8, 19:21] = [88, 166, 212]
        return arr

    def tex_window_sky_day(w=64, h=48):
        """Crisp cozy pixel-art daytime sky + fluffy clouds + soft pastel city skyline!"""
        arr = np.zeros((h, w, 3), dtype=np.uint8)
        for y in range(h):
            t = y / max(1, h - 1)
            r = int(124 + t * 76)
            g = int(186 + t * 44)
            b = int(242 + t * 10)
            arr[y, :] = (r, g, b)
        # Fluffy pixel clouds
        for cx, cy, rx, ry in [(15, 12, 9, 4), (44, 9, 10, 4), (32, 18, 7, 3)]:
            for y in range(max(0, cy - ry), min(h, cy + ry + 1)):
                for x in range(max(0, cx - rx), min(w, cx + rx + 1)):
                    if ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.0:
                        arr[y, x] = (248, 250, 255) if y <= cy else (224, 236, 248)
        # Distant pastel city buildings
        bldgs = [(0, 12, 27, (124, 146, 174)), (10, 24, 22, (112, 134, 164)),
                 (22, 34, 30, (134, 154, 180)), (32, 46, 24, (108, 130, 160)),
                 (44, 56, 28, (126, 148, 176)), (54, 64, 21, (116, 138, 166))]
        for bx0, bx1, by0, col in bldgs:
            arr[by0:h, bx0:bx1] = col
            for wy in range(by0 + 3, h - 2, 4):
                for wx in range(bx0 + 2, bx1 - 2, 3):
                    arr[wy:wy + 2, wx:wx + 2] = (206, 226, 244)
        return arr

    bm_tex = np.full((32, 24, 3), [232, 146, 124], dtype=np.uint8)
    bm_tex[3:29, 3:21] = [244, 226, 208]
    bm_tex[7:25, 6:18] = [232, 146, 124]
    bm_tex[12:20, 9:15] = [248, 236, 222]

    tex_map = {
        "oak_floor.png": tex_quiet_oak(128, 128),
        "ivory_tiles.png": tex_ivory_tiles(96, 96),
        "bath_mint_tiles.png": tex_bath_mint_tiles(80, 80),
        "kitchen_partition.png": tex_kitchen_partition(96, 72),
        "wall_back.png": tex_wall_clean(160, 72, is_back=True),
        "wall_side.png": tex_wall_clean(160, 72, is_back=False),
        "citrus_mat.png": tex_citrus_mat(48, 32),
        "vanity_front.png": tex_vanity_front(40, 32),
        "poster.png": tex_poster(),
        "corkboard.png": tex_corkboard(),
        "bath_mat.png": bm_tex,
        "window_sky_day.png": tex_window_sky_day(64, 48),
    }
    out = {}
    for fname, arr in tex_map.items():
        fp = os.path.join(GEN_TEX_DIR, fname)
        _save_rgb_png_bpy(arr, fp)
        out[fname] = fp
    return out


def build_architecture_shell(shell_tex):
    m_oak = make_tex_mat("Shell_OakFloor", shell_tex["oak_floor.png"], roughness=0.80, repeat_x=2.2, repeat_y=2.2)
    m_mint = make_tex_mat("Shell_MintTiles", shell_tex["bath_mint_tiles.png"], roughness=0.55, repeat_x=1.8, repeat_y=1.8)
    m_ivory = make_tex_mat("Shell_IvoryTiles", shell_tex["ivory_tiles.png"], roughness=0.65, repeat_x=1.6, repeat_y=1.6)
    m_wall_b = make_tex_mat("Shell_WallBack", shell_tex["wall_back.png"], roughness=0.88)
    m_wall_s = make_tex_mat("Shell_WallSide", shell_tex["wall_side.png"], roughness=0.88)
    m_kit_part = make_tex_mat("Shell_KitchenBacksplash", shell_tex["kitchen_partition.png"], roughness=0.72)
    m_win_sky = make_tex_mat("Arch_WindowSkyDay", shell_tex["window_sky_day.png"], roughness=0.30, emission_strength=0.65)

    m_cream = make_mat("Arch_CreamPlaster", (238, 229, 210), roughness=0.88)
    m_ceil = make_mat("Arch_Ceiling", (248, 244, 236), roughness=0.90)
    m_rim_top = make_mat("Arch_RimTop", (184, 144, 100), roughness=0.72)
    m_rim_side = make_mat("Arch_RimSide", (134, 98, 66), roughness=0.78)
    m_wood_warm = make_mat("Arch_WoodWarm", (206, 158, 106), roughness=0.68)
    m_wood_mid = make_mat("Arch_WoodMid", (166, 118, 72), roughness=0.72)
    m_wood_dark = make_mat("Arch_WoodDark", (136, 92, 54), roughness=0.74)
    m_sill = make_mat("Arch_WindowSill", (214, 166, 114), roughness=0.65)
    m_win_frame = make_mat("Arch_WindowFrame", (246, 240, 228), roughness=0.58)
    m_baseboard = make_mat("Arch_Baseboard", (152, 108, 66), roughness=0.72)
    m_front_mat = make_mat("Arch_FrontMat", (196, 114, 88), roughness=0.92)

    # 1. FLOORS
    add_box("shell", "floor_living", X0, 1.35, Y0, Y1, -0.10, 0.0, m_wood_mid, face_mats={"top": m_oak})
    add_box("shell", "floor_bath", 1.35, X1, Y0, 2.05, -0.10, 0.0, m_cream, face_mats={"top": m_mint})
    add_box("shell", "floor_kitchen", 1.35, X1, 2.05, Y1, -0.10, 0.0, m_cream, face_mats={"top": m_ivory})

    def add_wall_cutout(prefix, side, fixed, thick, u0, u1, z0, z1, wu0, wu1, wz0, wz1, inner_mat):
        def seg(suf, a0, a1, zb, zt):
            if a1 - a0 < 0.01 or zt - zb < 0.01:
                return
            if side == 'north':
                add_box("shell", f"{prefix}_{suf}", a0, a1, fixed - thick, fixed, zb, zt, m_cream)
                add_quad("shell", f"{prefix}_{suf}_tex",
                         (a0, fixed + 0.002, zt), (a1, fixed + 0.002, zt),
                         (a1, fixed + 0.002, zb), (a0, fixed + 0.002, zb),
                         inner_mat, uv_rect=((a0 - u0) / (u1 - u0), zb / z1, (a1 - u0) / (u1 - u0), zt / z1))
            elif side == 'west':
                add_box("shell", f"{prefix}_{suf}", fixed - thick, fixed, a0, a1, zb, zt, m_cream)
                add_quad("shell", f"{prefix}_{suf}_tex",
                         (fixed + 0.002, a0, zt), (fixed + 0.002, a1, zt),
                         (fixed + 0.002, a1, zb), (fixed + 0.002, a0, zb),
                         inner_mat, uv_rect=((a0 - u0) / (u1 - u0), zb / z1, (a1 - u0) / (u1 - u0), zt / z1))
            elif side == 'east':
                add_box("shell", f"{prefix}_{suf}", fixed, fixed + thick, a0, a1, zb, zt, m_cream)
                add_quad("shell", f"{prefix}_{suf}_tex",
                         (fixed - 0.002, a1, zt), (fixed - 0.002, a0, zt),
                         (fixed - 0.002, a0, zb), (fixed - 0.002, a1, zb),
                         inner_mat, uv_rect=((a0 - u0) / (u1 - u0), zb / z1, (a1 - u0) / (u1 - u0), zt / z1))

        seg("left", u0, wu0, z0, z1)
        seg("right", wu1, u1, z0, z1)
        seg("below", wu0, wu1, z0, wz0)
        seg("above", wu0, wu1, wz1, z1)

    add_wall_cutout("wall_n_liv", 'north', Y0, 0.18, X0, 1.35, 0.0, Z1, -1.75, 0.15, 1.04, 2.38, m_wall_b)
    add_box("shell", "wall_n_bath", 1.35, X1, -0.18, Y0, 0.0, Z1, m_cream, face_mats={"front": m_mint})
    add_wall_cutout("wall_w", 'west', X0, 0.18, Y0, Y1, 0.0, Z1, 2.85, 3.95, 1.05, 2.25, m_wall_s)
    add_box("shell", "wall_e_bath", X1, X1 + 0.18, Y0, 2.05, 0.0, Z1, m_cream, face_mats={"left": m_mint})
    add_wall_cutout("wall_e_kit", 'east', X1, 0.18, 2.05, Y1, 0.0, Z1, 2.55, 3.65, 1.10, 2.25, m_wall_s)

    # Crisp subtly-beveled cutaway wall rim (live Bevel modifier!)
    add_box("shell", "rim_n", X0 - 0.20, X1 + 0.20, -0.20, 0.02, Z1 - 0.01, Z1 + 0.10, m_rim_side,
            bevel=0.016, segments=2, face_mats={"top": m_rim_top})
    add_box("shell", "rim_w", X0 - 0.20, X0 + 0.02, -0.18, Y1 + 0.16, Z1 - 0.01, Z1 + 0.10, m_rim_side,
            bevel=0.016, segments=2, face_mats={"top": m_rim_top})
    add_box("shell", "rim_e", X1 - 0.02, X1 + 0.20, -0.18, Y1 + 0.16, Z1 - 0.01, Z1 + 0.10, m_rim_side,
            bevel=0.016, segments=2, face_mats={"top": m_rim_top})
    add_box("shell", "rim_w_cap", X0 - 0.19, X0 + 0.01, Y1, Y1 + 0.16, 0.0, Z1, m_rim_side, bevel=0.012, segments=2)
    add_box("shell", "rim_e_cap", X1 - 0.01, X1 + 0.19, Y1, Y1 + 0.16, 0.0, Z1, m_rim_side, bevel=0.012, segments=2)

    add_box("shell", "baseboard_n", X0 + 0.01, 1.32, 0.0, 0.032, 0.0, 0.11, m_baseboard, bevel=0.008, segments=2)
    add_box("shell", "baseboard_w", X0, X0 + 0.032, 0.02, Y1, 0.0, 0.11, m_baseboard, bevel=0.008, segments=2)

    # Closed ceiling & south wall (hidden in 3D Viewport so you can edit freely, active in Cycles Render for 4-bounce GI!)
    c_ceil = add_box("_GI_Blockers", "gi_closed_ceiling", X0 - 0.20, X1 + 0.20, Y0 - 0.20, Y1 + 0.20, Z1 + 0.04, Z1 + 0.20,
                     m_ceil, visible_camera=False)
    c_south = add_box("_GI_Blockers", "gi_closed_south_wall", X0 - 0.20, X1 + 0.20, Y1, Y1 + 0.18, 0.0, Z1 + 0.10,
                      m_cream, visible_camera=False)
    for gi_ob in (c_ceil, c_south):
        gi_ob.hide_viewport = True
        gi_ob.hide_render = False
        gi_ob.visible_camera = False

    # Recessed 3D Windows WITH crisp mullions + pixel-art skyline glass pane!
    def add_cozy_window(wname, side, fixed, u0, u1, z0, z1):
        um = 0.5 * (u0 + u1)
        zm = 0.5 * (z0 + z1)
        ft = 0.06
        mt = 0.038
        if side == 'north':
            add_box("shell", f"{wname}_f_l", u0, u0 + ft, -0.16, -0.02, z0, z1, m_win_frame, bevel=0.008, segments=2)
            add_box("shell", f"{wname}_f_r", u1 - ft, u1, -0.16, -0.02, z0, z1, m_win_frame, bevel=0.008, segments=2)
            add_box("shell", f"{wname}_f_t", u0, u1, -0.16, -0.02, z1 - ft, z1, m_win_frame, bevel=0.008, segments=2)
            add_box("shell", f"{wname}_f_b", u0, u1, -0.16, -0.02, z0, z0 + ft, m_win_frame, bevel=0.008, segments=2)
            add_box("shell", f"{wname}_mv", um - mt * 0.5, um + mt * 0.5, -0.15, -0.06, z0 + ft * 0.5, z1 - ft * 0.5, m_win_frame, bevel=0.006, segments=2)
            add_box("shell", f"{wname}_mh", u0 + ft * 0.5, u1 - ft * 0.5, -0.15, -0.06, zm - mt * 0.5, zm + mt * 0.5, m_win_frame, bevel=0.006, segments=2)
            add_box("shell", f"{wname}_sill", u0 - 0.09, u1 + 0.09, -0.17, 0.10, z0 - 0.065, z0 + 0.018, m_sill, bevel=0.012, segments=2)
            pane = add_quad("shell", f"{wname}_glass",
                            (u0 + ft * 0.5, -0.17, z1 - ft * 0.5), (u1 - ft * 0.5, -0.17, z1 - ft * 0.5),
                            (u1 - ft * 0.5, -0.17, z0 + ft * 0.5), (u0 + ft * 0.5, -0.17, z0 + ft * 0.5),
                            m_win_sky)
            pane.visible_shadow = False
            pane.visible_diffuse = False
        elif side == 'west':
            add_box("shell", f"{wname}_f_l", fixed - 0.16, fixed - 0.02, u0, u0 + ft, z0, z1, m_win_frame, bevel=0.008, segments=2)
            add_box("shell", f"{wname}_f_r", fixed - 0.16, fixed - 0.02, u1 - ft, u1, z0, z1, m_win_frame, bevel=0.008, segments=2)
            add_box("shell", f"{wname}_f_t", fixed - 0.16, fixed - 0.02, u0, u1, z1 - ft, z1, m_win_frame, bevel=0.008, segments=2)
            add_box("shell", f"{wname}_f_b", fixed - 0.16, fixed - 0.02, u0, u1, z0, z0 + ft, m_win_frame, bevel=0.008, segments=2)
            add_box("shell", f"{wname}_mv", fixed - 0.15, fixed - 0.06, um - mt * 0.5, um + mt * 0.5, z0 + ft * 0.5, z1 - ft * 0.5, m_win_frame, bevel=0.006, segments=2)
            add_box("shell", f"{wname}_mh", fixed - 0.15, fixed - 0.06, u0 + ft * 0.5, u1 - ft * 0.5, zm - mt * 0.5, zm + mt * 0.5, m_win_frame, bevel=0.006, segments=2)
            add_box("shell", f"{wname}_sill", fixed - 0.17, fixed + 0.09, u0 - 0.07, u1 + 0.07, z0 - 0.065, z0 + 0.018, m_sill, bevel=0.012, segments=2)
            pane = add_quad("shell", f"{wname}_glass",
                            (fixed - 0.17, u0 + ft * 0.5, z1 - ft * 0.5), (fixed - 0.17, u1 - ft * 0.5, z1 - ft * 0.5),
                            (fixed - 0.17, u1 - ft * 0.5, z0 + ft * 0.5), (fixed - 0.17, u0 + ft * 0.5, z0 + ft * 0.5),
                            m_win_sky)
            pane.visible_shadow = False
            pane.visible_diffuse = False
        elif side == 'east':
            add_box("shell", f"{wname}_f_l", fixed + 0.02, fixed + 0.16, u0, u0 + ft, z0, z1, m_win_frame, bevel=0.008, segments=2)
            add_box("shell", f"{wname}_f_r", fixed + 0.02, fixed + 0.16, u1 - ft, u1, z0, z1, m_win_frame, bevel=0.008, segments=2)
            add_box("shell", f"{wname}_f_t", fixed + 0.02, fixed + 0.16, u0, u1, z1 - ft, z1, m_win_frame, bevel=0.008, segments=2)
            add_box("shell", f"{wname}_f_b", fixed + 0.02, fixed + 0.16, u0, u1, z0, z0 + ft, m_win_frame, bevel=0.008, segments=2)
            add_box("shell", f"{wname}_mv", fixed + 0.06, fixed + 0.15, um - mt * 0.5, um + mt * 0.5, z0 + ft * 0.5, z1 - ft * 0.5, m_win_frame, bevel=0.006, segments=2)
            add_box("shell", f"{wname}_mh", fixed + 0.06, fixed + 0.15, u0 + ft * 0.5, u1 - ft * 0.5, zm - mt * 0.5, zm + mt * 0.5, m_win_frame, bevel=0.006, segments=2)
            add_box("shell", f"{wname}_sill", fixed - 0.09, fixed + 0.17, u0 - 0.07, u1 + 0.07, z0 - 0.065, z0 + 0.018, m_sill, bevel=0.012, segments=2)
            pane = add_quad("shell", f"{wname}_glass",
                            (fixed + 0.17, u1 - ft * 0.5, z1 - ft * 0.5), (fixed + 0.17, u0 + ft * 0.5, z1 - ft * 0.5),
                            (fixed + 0.17, u0 + ft * 0.5, z0 + ft * 0.5), (fixed + 0.17, u1 - ft * 0.5, z0 + ft * 0.5),
                            m_win_sky)
            pane.visible_shadow = False
            pane.visible_diffuse = False

    add_cozy_window("living_window", 'north', Y0, -1.75, 0.15, 1.04, 2.38)
    add_cozy_window("sw_window", 'west', X0, 2.85, 3.95, 1.05, 2.25)
    add_cozy_window("east_window", 'east', X1, 2.55, 3.65, 1.10, 2.25)

    # Flat rugs & mats
    m_rug = make_tex_mat("Shell_LivingRug", os.path.join(ASE_TEX_DIR, "tex_rug_boho.png"), roughness=0.92)
    m_citrus = make_tex_mat("Shell_CitrusMat", shell_tex["citrus_mat.png"], roughness=0.90)
    m_bmat = make_tex_mat("Shell_BathMat", shell_tex["bath_mat.png"], roughness=0.92)
    add_box("shell", "living_rug", -2.18, 0.88, 1.18, 3.88, 0.0, 0.015, m_rug, bevel=0.005, segments=2, face_mats={"top": m_rug})
    add_box("shell", "citrus_mat", 1.68, 2.52, 2.75, 3.30, 0.0, 0.014, m_citrus, bevel=0.005, segments=2, face_mats={"top": m_citrus})
    add_box("shell", "bath_mat", 2.34, 2.78, 0.88, 1.42, 0.0, 0.015, m_bmat, bevel=0.005, segments=2, face_mats={"top": m_bmat})
    add_box("shell", "front_mat", -1.15, -0.15, Y1 - 0.10, Y1 + 0.24, 0.0, 0.042, m_front_mat, bevel=0.010, segments=2)

    # Framed Poster & Corkboard
    m_poster = make_tex_mat("Wall_Poster", shell_tex["poster.png"], roughness=0.72)
    m_cork = make_tex_mat("Wall_Corkboard", shell_tex["corkboard.png"], roughness=0.86)
    m_frame_dk = make_mat("Wall_FrameDark", (62, 72, 84), roughness=0.65)
    add_box("shell", "wall_poster", -2.44, -2.02, 0.0, 0.05, 1.56, 2.18, m_frame_dk, bevel=0.008, segments=2, face_mats={"front": m_poster})
    add_box("shell", "wall_corkboard", -2.44, -2.02, 0.0, 0.05, 0.92, 1.44, m_wood_mid, bevel=0.008, segments=2, face_mats={"front": m_cork})

    # 2. BATH 1 PARTITION WALLS (each with Parent Empty!)
    make_prop_root("bath1_wall_w", 1.38, 1.00, 0.0)
    add_box("bath1_wall_w", "bath1_wall_w_pillar", 1.32, 1.44, 0.0, 0.85, 0.0, 2.55, m_cream,
            bevel=0.010, segments=2, face_mats={"right": m_mint, "top": m_rim_top})
    add_box("bath1_wall_w", "bath1_wall_w_header", 1.32, 1.44, 0.85, 1.98, 2.08, 2.55, m_cream,
            bevel=0.010, segments=2, face_mats={"top": m_rim_top})

    make_prop_root("bath1_wall_s", 2.50, 2.04, 0.0)
    add_box("bath1_wall_s", "bath1_wall_s_body", 1.32, X1, 1.98, 2.10, 0.0, 2.55, m_cream,
            bevel=0.010, segments=2, face_mats={"front": m_kit_part, "back": m_mint, "top": m_rim_top})

    # 3. WEST INTERNAL STAIRCASE (Parent Empty `PROP_staircase` + crisp subtly-beveled treads & handrail!)
    make_prop_root("staircase", -3.14, 1.65, 0.0, display_size=0.45)
    for i in range(10):
        sy0 = 2.85 - i * 0.26
        sy1 = sy0 + 0.28
        sz1 = (i + 1) * 0.23
        add_box("staircase", f"stair_riser_{i}", X0 + 0.04, -2.64, sy0 + 0.02, sy1 - 0.02, 0.0, max(0.04, sz1 - 0.04),
                m_wood_mid, bevel=0.008, segments=2)
        add_box("staircase", f"stair_tread_{i}", X0 + 0.02, -2.58, sy0 - 0.01, sy1 + 0.02, sz1 - 0.052, sz1,
                m_wood_warm, bevel=0.012, segments=2)

    for i in range(10):
        by = 2.94 - i * 0.26
        z_step = (i + 1) * 0.23
        z_rail = z_step + 0.72
        if i in (0, 5, 9):
            add_box("staircase", f"stair_post_{i}", -2.67, -2.57, by - 0.055, by + 0.055, z_step - 0.10, z_rail + 0.06,
                    m_wood_dark, bevel=0.014, segments=2)
            add_ellipsoid("staircase", f"stair_finial_{i}", -2.62, by, z_rail + 0.105, 0.064, 0.064, 0.060, m_wood_warm, segs=16, rings=10)
        else:
            add_cylinder("staircase", f"stair_baluster_{i}", -2.62, by, z_step - 0.04, z_rail, 0.024, 0.021, m_wood_mid, segs=12)

    def add_sloped_beam(name, p_start_mygal, p_end_mygal, radius, mat):
        a = Vector((p_start_mygal[0], -p_start_mygal[1], p_start_mygal[2]))
        b = Vector((p_end_mygal[0], -p_end_mygal[1], p_end_mygal[2]))
        d = b - a
        mesh = bpy.data.meshes.new(name)
        bm = bmesh.new()
        bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=14, radius1=radius, radius2=radius, depth=d.length)
        bm.to_mesh(mesh); bm.free()
        obj = bpy.data.objects.new(name, mesh)
        obj.rotation_euler = d.normalized().to_track_quat('Z', 'Y').to_euler()
        obj.data.materials.append(mat)
        set_smooth(obj, True)
        link_obj(obj, "staircase")
        _parent_to_root(obj, "staircase", 0.5 * (a + b))
        return obj

    add_sloped_beam("stair_handrail", (-2.62, 2.94, 0.96), (-2.62, 0.60, 3.02), 0.044, m_wood_warm)
    add_sloped_beam("stair_midrail", (-2.62, 2.94, 0.52), (-2.62, 0.60, 2.58), 0.022, m_wood_dark)

    # 4. CURTAINS (with Parent Empties + live Solidify modifier!)
    m_curt = make_mat("Curtain_Terracotta", (218, 134, 98), roughness=0.88)
    m_curt_tie = make_mat("Curtain_Tie", (242, 214, 152), roughness=0.75)
    mesh = bpy.data.meshes.new("curtain_rod")
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=12, radius1=0.024, radius2=0.024, depth=2.48)
    bm.to_mesh(mesh); bm.free()
    rod = bpy.data.objects.new("curtain_rod", mesh)
    rod.location = (-0.80, -0.10, 2.44)
    rod.rotation_euler = (0.0, math.pi / 2.0, 0.0)
    rod.data.materials.append(m_wood_dark)
    set_smooth(rod, True)
    link_obj(rod, "shell")
    add_ellipsoid("shell", "curtain_finial_l", -2.06, 0.10, 2.44, 0.046, 0.046, 0.046, m_wood_warm)
    add_ellipsoid("shell", "curtain_finial_r", 0.46, 0.10, 2.44, 0.046, 0.046, 0.046, m_wood_warm)

    def add_pleated_curtain(col_name, name, x_min, x_max, z_bot, z_top, is_left):
        cx = 0.5 * (x_min + x_max)
        make_prop_root(col_name, cx, 0.12, z_bot, display_size=0.22)
        mesh = bpy.data.meshes.new(name)
        bm = bmesh.new()
        nx, nz = 16, 12
        grid = []
        for iz in range(nz + 1):
            tz = iz / nz
            z = z_bot + tz * (z_top - z_bot)
            pinch = math.exp(-((tz - 0.38) / 0.22) ** 2) * 0.30
            row = []
            for ix in range(nx + 1):
                tx = ix / nx
                if is_left:
                    x = x_min + (x_max - x_min) * (tx * (1.0 - pinch * 0.52))
                else:
                    x = x_max - (x_max - x_min) * ((1.0 - tx) * (1.0 - pinch * 0.52))
                y_pleat = 0.09 + 0.048 * (0.5 + 0.5 * math.sin(tx * math.pi * 5.0))
                row.append(bm.verts.new((x - cx, -y_pleat + 0.12, z - z_bot)))
            grid.append(row)
        for iz in range(nz):
            for ix in range(nx):
                bm.faces.new((grid[iz][ix], grid[iz][ix + 1], grid[iz + 1][ix + 1], grid[iz + 1][ix]))
        bm.to_mesh(mesh); bm.free()
        obj = bpy.data.objects.new(name, mesh)
        obj.data.materials.append(m_curt)
        set_smooth(obj, True)
        mod = obj.modifiers.new("Solidify", 'SOLIDIFY')
        mod.thickness = 0.026
        mod.offset = 0.0
        link_obj(obj, col_name)
        _parent_to_root(obj, col_name, (cx, -0.12, z_bot))

        tx_mid = x_min + 0.35 * (x_max - x_min) if is_left else x_max - 0.35 * (x_max - x_min)
        add_box(col_name, f"{name}_tie", tx_mid - 0.15, tx_mid + 0.15, 0.06, 0.17,
                z_bot + 0.36 * (z_top - z_bot) - 0.028, z_bot + 0.36 * (z_top - z_bot) + 0.028,
                m_curt_tie, bevel=0.010, segments=2)

    add_pleated_curtain("curtain_l", "curtain_l_drape", -1.98, -1.42, 0.96, 2.43, is_left=True)
    add_pleated_curtain("curtain_r", "curtain_r_drape", -0.16, 0.38, 0.96, 2.43, is_left=False)


def build_living_room_props():
    m_sage_tex = make_tex_mat("Sofa_SageTex", os.path.join(ASE_TEX_DIR, "tex_sofa_sage.png"), roughness=0.88)
    m_sage = make_mat("Sofa_Sage", (126, 154, 120), roughness=0.88)
    m_sage_dk = make_mat("Sofa_SageDark", (102, 128, 96), roughness=0.90)
    m_blanket = make_tex_mat("Sofa_BlanketTex", os.path.join(ASE_TEX_DIR, "tex_knitted_blanket.png"), roughness=0.94)
    m_pillow_coral = make_mat("Sofa_PillowCoral", (222, 114, 88), roughness=0.90)
    m_pillow_gold = make_mat("Sofa_PillowGold", (232, 184, 82), roughness=0.90)
    m_wood_leg = make_mat("Furn_WoodLeg", (134, 94, 58), roughness=0.68)
    m_oak_top = make_mat("Furn_OakTop", (210, 168, 120), roughness=0.62)
    m_oak_side = make_mat("Furn_OakSide", (170, 128, 86), roughness=0.68)
    m_cream_leg = make_mat("Furn_CreamLeg", (230, 222, 210), roughness=0.68)
    m_navy_tex = make_tex_mat("TV_NavyTex", os.path.join(ASE_TEX_DIR, "tex_cabinet_navy.png"), roughness=0.65)
    m_navy = make_mat("TV_Navy", (58, 76, 98), roughness=0.68)
    m_brass = make_mat("Furn_Brass", (214, 178, 102), roughness=0.36, metallic=0.65)
    m_shade = make_mat("Lamp_Shade", (252, 238, 198), roughness=0.78, emission_rgb=(255, 220, 155), emission_strength=0.18)
    m_terracotta = make_mat("Plant_Terracotta", (202, 114, 80), roughness=0.76)
    m_soil = make_mat("Plant_Soil", (92, 62, 42), roughness=0.95)
    m_leaf_1 = make_mat("Plant_LeafBright", (92, 164, 94), roughness=0.62)
    m_leaf_2 = make_mat("Plant_LeafDeep", (66, 134, 76), roughness=0.65)
    m_book_shelf = make_tex_mat("Book_ShelfTex", os.path.join(ASE_TEX_DIR, "tex_bookshelf.png"), roughness=0.78)
    m_tv_bezel = make_mat("TV_Bezel", (44, 50, 60), roughness=0.42)
    m_tv_back = make_mat("TV_BackShell", (36, 40, 48), roughness=0.52)
    m_tv_screen = make_mat("TV_Screen", (78, 126, 168), roughness=0.18, emission_rgb=(88, 168, 240), emission_strength=0.32)
    m_led = make_mat("TV_LED", (98, 242, 142), roughness=0.2, emission_rgb=(98, 242, 142), emission_strength=2.2)

    # --- 1. STRUCTURED COZY SOFA (subtle crisp bevels, all live Bevel modifiers, 1 Parent Empty!) ---
    make_prop_root("sofa", -0.72, 1.28, 0.0, display_size=0.45)
    for lx in (-1.84, 0.40):
        for ly in (0.94, 1.62):
            add_cylinder("sofa", f"sofa_leg_{lx:.1f}_{ly:.1f}", lx, ly, 0.0, 0.14, 0.036, 0.048, m_wood_leg, segs=12, bevel_caps=0.008)
    add_box("sofa", "sofa_base", -1.86, 0.42, 0.86, 1.72, 0.13, 0.29, m_sage_dk, bevel=0.022, segments=2)
    cush_xs = [(-1.74, -1.04), (-1.04, -0.34), (-0.34, 0.34)]
    for idx, (cx0, cx1) in enumerate(cush_xs):
        add_box("sofa", f"sofa_seat_{idx}", cx0 + 0.01, cx1 - 0.01, 1.10, 1.73, 0.28, 0.51,
                m_sage, bevel=0.036, segments=3, face_mats={"top": m_sage_tex})
    for idx, (cx0, cx1) in enumerate(cush_xs):
        add_box("sofa", f"sofa_back_{idx}", cx0 + 0.01, cx1 - 0.01, 0.84, 1.16, 0.46, 1.05,
                m_sage, bevel=0.038, segments=3, face_mats={"front": m_sage_tex})
    # Structured subtly-beveled armrests (cozy, clean silhouette!)
    add_box("sofa", "sofa_arm_l", -1.94, -1.73, 0.84, 1.74, 0.14, 0.72, m_sage, bevel=0.036, segments=3)
    add_box("sofa", "sofa_arm_r", 0.31, 0.52, 0.84, 1.74, 0.14, 0.72, m_sage, bevel=0.036, segments=3)
    # 2 cute tucked throw pillows nestled cleanly in the sofa corners
    add_box("sofa", "sofa_pillow_coral", -1.68, -1.32, 1.14, 1.32, 0.50, 0.82,
            m_pillow_coral, bevel=0.042, segments=3, rot_euler=(0.14, 0.14, 0.22))
    add_box("sofa", "sofa_pillow_gold", -0.10, 0.26, 1.14, 1.32, 0.50, 0.82,
            m_pillow_gold, bevel=0.042, segments=3, rot_euler=(0.14, -0.14, -0.22))
    # Draped knitted blanket over center backrest
    add_box("sofa", "sofa_blanket_top", -0.96, -0.38, 0.82, 1.19, 0.96, 1.08,
            m_blanket, bevel=0.024, segments=3, face_mats={"top": m_blanket, "front": m_blanket})
    add_box("sofa", "sofa_blanket_front", -0.95, -0.39, 1.14, 1.21, 0.64, 1.02,
            m_blanket, bevel=0.018, segments=2, face_mats={"front": m_blanket})

    # --- 2. COFFEE TABLE (crisp subtle bevels + 1 Parent Empty!) ---
    make_prop_root("coffee_table", -0.70, 2.33, 0.0, display_size=0.35)
    for lx in (-1.20, -0.20):
        for ly in (2.08, 2.56):
            add_box("coffee_table", f"ct_leg_{lx:.1f}_{ly:.1f}", lx - 0.035, lx + 0.035, ly - 0.035, ly + 0.035,
                    0.0, 0.36, m_cream_leg, bevel=0.008, segments=2)
    add_box("coffee_table", "ct_shelf", -1.16, -0.24, 2.12, 2.52, 0.14, 0.18, m_cream_leg, bevel=0.008, segments=2)
    add_box("coffee_table", "ct_top", -1.32, -0.08, 2.00, 2.66, 0.36, 0.46, m_oak_side, bevel=0.016, segments=2, face_mats={"top": m_oak_top})
    m_bk_red = make_mat("Prop_BookRed", (192, 82, 70), roughness=0.75)
    m_bk_teal = make_mat("Prop_BookTeal", (82, 142, 158), roughness=0.75)
    m_pages = make_mat("Prop_Pages", (244, 236, 220), roughness=0.85)
    add_box("coffee_table", "ct_book1", -1.18, -0.86, 2.08, 2.33, 0.46, 0.525, m_bk_red, bevel=0.006, segments=2, face_mats={"front": m_pages})
    add_box("coffee_table", "ct_book2", -1.15, -0.89, 2.10, 2.31, 0.525, 0.585, m_bk_teal, bevel=0.006, segments=2, face_mats={"front": m_pages}, rot_euler=(0, 0, 0.10))
    m_mug1 = make_mat("Prop_MugMint", (130, 190, 180), roughness=0.32)
    m_mug2 = make_mat("Prop_MugCoral", (228, 122, 98), roughness=0.32)
    m_coffee = make_mat("Prop_Coffee", (96, 62, 38), roughness=0.25)
    for idx, (mx, my, mm) in enumerate(((-0.96, 2.42, m_mug1), (-0.34, 2.40, m_mug2))):
        add_cylinder("coffee_table", f"ct_mug_{idx}", mx, my, 0.46, 0.60, 0.056, 0.062, mm, segs=14, bevel_caps=0.008)
        add_cylinder("coffee_table", f"ct_coffee_{idx}", mx, my, 0.585, 0.602, 0.046, 0.046, m_coffee, segs=12)
    add_box("coffee_table", "ct_remote", -0.74, -0.54, 2.40, 2.50, 0.46, 0.50, m_tv_bezel, bevel=0.006, segments=2)
    m_vase = make_mat("Prop_Vase", (190, 220, 222), roughness=0.35)
    m_blossom = make_mat("Prop_Blossom", (252, 232, 142), roughness=0.65)
    add_cylinder("coffee_table", "ct_vase", -0.60, 2.16, 0.46, 0.63, 0.048, 0.058, m_vase, segs=12, bevel_caps=0.008)
    add_ellipsoid("coffee_table", "ct_foliage", -0.60, 2.16, 0.68, 0.09, 0.08, 0.07, m_leaf_1, segs=12, rings=8)
    add_ellipsoid("coffee_table", "ct_flower", -0.60, 2.16, 0.74, 0.048, 0.048, 0.038, m_blossom, segs=10, rings=8)

    # --- 3. TV STAND + CRISP RECOGNIZABLE TV (subtle 0.008–0.014m bevels, unmistakable silhouette!) ---
    make_prop_root("tv_stand", -0.69, 3.39, 0.0, display_size=0.40)
    for lx in (-1.24, -0.14):
        for ly in (3.20, 3.56):
            add_box("tv_stand", f"tv_leg_{lx:.1f}_{ly:.1f}", lx - 0.04, lx + 0.04, ly - 0.04, ly + 0.04,
                    0.0, 0.09, m_navy, bevel=0.006, segments=2)
    add_box("tv_stand", "tv_cabinet", -1.34, -0.04, 3.12, 3.66, 0.09, 0.50, m_navy,
            bevel=0.014, segments=2, face_mats={"front": m_navy_tex})
    add_box("tv_stand", "tv_top", -1.37, -0.01, 3.09, 3.69, 0.50, 0.58, m_oak_side,
            bevel=0.012, segments=2, face_mats={"top": m_oak_top})
    for kx in (-0.98, -0.40):
        add_ellipsoid("tv_stand", f"tv_knob_{kx:.1f}", kx, 3.67, 0.32, 0.022, 0.018, 0.022, m_brass, segs=10, rings=8)
    # Crisp, unmistakably recognizable modern/retro TV!
    add_box("tv_stand", "tv_stand_base", -0.94, -0.44, 3.24, 3.52, 0.58, 0.615, m_tv_bezel, bevel=0.006, segments=2)
    add_box("tv_stand", "tv_stand_neck", -0.78, -0.60, 3.34, 3.44, 0.61, 0.70, m_tv_bezel, bevel=0.006, segments=2)
    # Crisp thin bezel frame with subtle 0.012m bevel (NOT blobby!)
    add_box("tv_stand", "tv_panel", -1.28, -0.10, 3.32, 3.42, 0.68, 1.36, m_tv_bezel, bevel=0.012, segments=2)
    # Recessed distinct rear electronics housing on the south face (visible from DollhouseCam!)
    add_box("tv_stand", "tv_rear_box", -1.06, -0.32, 3.41, 3.49, 0.80, 1.22, m_tv_back, bevel=0.012, segments=2)
    # Thin horizontal vent strip & power LED so the TV back reads instantly as a TV!
    add_box("tv_stand", "tv_vent_bar", -0.98, -0.40, 3.485, 3.50, 1.12, 1.16, m_tv_bezel, bevel=0.004, segments=1)
    add_box("tv_stand", "tv_power_led", -0.20, -0.15, 3.415, 3.43, 0.71, 0.74, m_led)
    # Glowing north-facing screen (faces sofa!)
    add_box("tv_stand", "tv_screen", -1.23, -0.15, 3.30, 3.33, 0.73, 1.31, m_tv_screen)

    # --- 4. FLOOR LAMP (1 Parent Empty!) ---
    make_prop_root("floor_lamp", -2.22, 0.62, 0.0, display_size=0.25)
    add_cylinder("floor_lamp", "lamp_base", -2.22, 0.62, 0.0, 0.07, 0.17, 0.135, m_brass, segs=18, bevel_caps=0.012)
    add_cylinder("floor_lamp", "lamp_pole", -2.22, 0.62, 0.07, 1.48, 0.030, 0.026, m_brass, segs=12)
    add_cylinder("floor_lamp", "lamp_shade", -2.22, 0.62, 1.42, 1.88, 0.245, 0.155, m_shade, segs=22, bevel_caps=0.012)

    # --- 5. POTTED PLANT (1 Parent Empty!) ---
    make_prop_root("potted_plant", 0.96, 0.96, 0.0, display_size=0.25)
    add_cylinder("potted_plant", "plant_pot", 0.96, 0.96, 0.0, 0.36, 0.145, 0.205, m_terracotta, segs=18, bevel_caps=0.012)
    add_cylinder("potted_plant", "plant_rim", 0.96, 0.96, 0.34, 0.42, 0.222, 0.225, m_terracotta, segs=18, bevel_caps=0.012)
    add_cylinder("potted_plant", "plant_soil", 0.96, 0.96, 0.36, 0.40, 0.185, 0.185, m_soil, segs=16)
    leaf_specs = [
        (0.0, 0.0, 0.72, 0.16, 0.14, 0.18, m_leaf_1, (0.0, 0.0, 0.0)),
        (-0.15, 0.08, 0.62, 0.16, 0.13, 0.11, m_leaf_1, (0.35, -0.45, 0.4)),
        (0.16, 0.06, 0.64, 0.16, 0.13, 0.11, m_leaf_2, (0.30, 0.45, -0.3)),
        (-0.12, -0.12, 0.66, 0.15, 0.13, 0.11, m_leaf_2, (-0.35, -0.40, -0.2)),
        (0.12, -0.12, 0.68, 0.15, 0.13, 0.11, m_leaf_1, (-0.30, 0.40, 0.2)),
        (0.0, 0.16, 0.56, 0.16, 0.13, 0.10, m_leaf_1, (0.55, 0.0, 0.0)),
        (-0.18, -0.02, 0.52, 0.14, 0.12, 0.09, m_leaf_2, (0.10, -0.60, 0.1)),
        (0.18, -0.02, 0.54, 0.14, 0.12, 0.09, m_leaf_1, (0.10, 0.60, -0.1)),
    ]
    for idx, (dx, dy, lz, rx, ry, rz, lm, rot) in enumerate(leaf_specs):
        add_ellipsoid("potted_plant", f"plant_leaf_{idx}", 0.96 + dx, 0.96 + dy, lz, rx, ry, rz, lm, segs=14, rings=10, rot_euler=rot)

    # --- 6. BOOKSHELF (crisp subtle bevels + 1 Parent Empty!) ---
    make_prop_root("bookshelf", 0.81, 0.30, 0.0, display_size=0.35)
    m_bs_wood = make_mat("Book_Wood", (196, 158, 114), roughness=0.72)
    m_bs_top = make_mat("Book_WoodTop", (218, 182, 138), roughness=0.66)
    add_box("bookshelf", "bookshelf_body", 0.38, 1.24, 0.08, 0.52, 0.0, 2.12, m_bs_wood,
            bevel=0.014, segments=2, face_mats={"front": m_book_shelf, "top": m_bs_top})
    add_box("bookshelf", "bookshelf_crown", 0.36, 1.26, 0.06, 0.54, 2.11, 2.18, m_bs_top, bevel=0.012, segments=2)
    add_cylinder("bookshelf", "ivy_pot", 0.54, 0.30, 2.18, 2.34, 0.09, 0.11, m_terracotta, segs=14, bevel_caps=0.010)
    for idx, (ix, iy, iz, ir) in enumerate((
        (0.54, 0.32, 2.38, 0.125), (0.46, 0.44, 2.24, 0.095),
        (0.48, 0.53, 2.06, 0.090), (0.50, 0.55, 1.88, 0.082), (0.49, 0.54, 1.72, 0.072)
    )):
        add_ellipsoid("bookshelf", f"ivy_clump_{idx}", ix, iy, iz, ir, ir * 0.85, ir, m_leaf_1 if idx % 2 == 0 else m_leaf_2, segs=12, rings=8)


def build_kitchen_and_bath_props(shell_tex):
    m_stove_fr = make_tex_mat("Kit_StoveFront", os.path.join(ASE_TEX_DIR, "tex_stove_front.png"), roughness=0.52)
    m_stove_top = make_tex_mat("Kit_StoveTop", os.path.join(ASE_TEX_DIR, "tex_stove_top.png"), roughness=0.48)
    m_cab_cream = make_tex_mat("Kit_CabCream", os.path.join(ASE_TEX_DIR, "tex_cabinet_cream.png"), roughness=0.68)
    m_fridge_fr = make_tex_mat("Kit_FridgeFront", os.path.join(ASE_TEX_DIR, "tex_fridge_front.png"), roughness=0.38)
    m_dining_top = make_tex_mat("Kit_DiningTop", os.path.join(ASE_TEX_DIR, "tex_dining_top.png"), roughness=0.62)
    m_vanity_fr = make_tex_mat("Bath_VanityFront", shell_tex["vanity_front.png"], roughness=0.68)

    m_cream_enamel = make_mat("Kit_CreamEnamel", (244, 238, 226), roughness=0.42)
    m_cab_side = make_mat("Kit_CabSide", (228, 222, 210), roughness=0.68)
    m_oak_top = make_mat("Kit_OakTop", (214, 174, 126), roughness=0.60)
    m_oak_side = make_mat("Kit_OakSide", (176, 138, 94), roughness=0.66)
    m_chrome = make_mat("Metal_Chrome", (216, 226, 236), roughness=0.22, metallic=0.82)
    m_kettle_red = make_mat("Kit_KettleRed", (222, 74, 62), roughness=0.28)
    m_dark_handle = make_mat("Kit_DarkHandle", (48, 52, 62), roughness=0.48)
    m_sink_steel = make_mat("Kit_SinkSteel", (176, 188, 198), roughness=0.30, metallic=0.72)
    m_hood = make_mat("Kit_Hood", (204, 212, 220), roughness=0.40, metallic=0.35)
    m_fridge_mint = make_mat("Kit_FridgeMint", (216, 236, 230), roughness=0.32)
    m_fridge_top = make_mat("Kit_FridgeTop", (242, 250, 247), roughness=0.28)
    m_kick = make_mat("Kit_KickBase", (76, 84, 92), roughness=0.68)
    m_chair_cream = make_mat("Din_ChairCream", (236, 230, 218), roughness=0.65)
    m_bowl = make_mat("Din_Bowl", (222, 118, 86), roughness=0.38)
    m_orange = make_mat("Din_Orange", (246, 162, 58), roughness=0.52)
    m_lemon = make_mat("Din_Lemon", (248, 214, 78), roughness=0.50)
    m_apple = make_mat("Din_Apple", (218, 72, 68), roughness=0.40)

    # --- 1. KITCHEN STOVE + COUNTER + KETTLE (1 Parent Empty!) ---
    make_prop_root("kitchen_stove", 2.62, 2.41, 0.0, display_size=0.40)
    add_box("kitchen_stove", "stove_body", 1.66, 2.44, 2.12, 2.70, 0.0, 0.90, m_cream_enamel,
            bevel=0.016, segments=2, face_mats={"front": m_stove_fr, "top": m_stove_top})
    add_box("kitchen_stove", "stove_backsplash", 1.66, 2.44, 2.10, 2.20, 0.89, 1.06, m_cream_enamel, bevel=0.012, segments=2)
    add_box("kitchen_stove", "stove_handle", 1.82, 2.28, 2.70, 2.74, 0.64, 0.68, m_chrome, bevel=0.008, segments=2)
    # Red enamel kettle
    add_ellipsoid("kitchen_stove", "kettle_body", 1.96, 2.40, 1.00, 0.14, 0.14, 0.12, m_kettle_red, segs=18, rings=12)
    add_cylinder("kitchen_stove", "kettle_lid", 1.96, 2.40, 1.10, 1.15, 0.072, 0.052, m_kettle_red, segs=14, bevel_caps=0.008)
    add_ellipsoid("kitchen_stove", "kettle_knob", 1.96, 2.40, 1.17, 0.028, 0.028, 0.024, m_dark_handle, segs=10, rings=8)
    add_cylinder("kitchen_stove", "kettle_spout", 2.09, 2.40, 1.00, 1.14, 0.025, 0.016, m_kettle_red, segs=10, rot_euler=(0.0, 0.55, 0.0))
    add_box("kitchen_stove", "kettle_handle_top", 1.86, 2.06, 2.38, 2.42, 1.17, 1.21, m_dark_handle, bevel=0.008, segments=2)

    add_box("kitchen_stove", "kit_counter_cab", 2.46, 3.58, 2.14, 2.68, 0.0, 0.82, m_cab_side,
            bevel=0.014, segments=2, face_mats={"front": m_cab_cream})
    add_box("kitchen_stove", "kit_counter_top", 2.44, 3.60, 2.12, 2.70, 0.82, 0.90, m_oak_side,
            bevel=0.014, segments=2, face_mats={"top": m_oak_top})
    add_box("kitchen_stove", "kit_sink", 2.72, 3.36, 2.24, 2.58, 0.89, 0.92, m_sink_steel, bevel=0.008, segments=2)
    add_cylinder("kitchen_stove", "kit_faucet_stem", 3.04, 2.20, 0.90, 1.10, 0.022, 0.020, m_chrome, segs=12, bevel_caps=0.006)
    add_box("kitchen_stove", "kit_faucet_spout", 3.01, 3.07, 2.18, 2.34, 1.07, 1.11, m_chrome, bevel=0.008, segments=2)

    # --- 2. KITCHEN UPPER CABINETS + RANGE HOOD (1 Parent Empty!) ---
    make_prop_root("kitchen_upper", 2.62, 2.30, 1.48, display_size=0.35)
    add_box("kitchen_upper", "kit_upper_cab", 1.66, 3.58, 2.10, 2.48, 1.64, 2.34, m_cab_side,
            bevel=0.014, segments=2, face_mats={"front": m_cab_cream})
    add_box("kitchen_upper", "kit_range_hood", 1.70, 2.46, 2.10, 2.54, 1.48, 1.64, m_hood, bevel=0.014, segments=2)

    # --- 3. RETRO FRIDGE (crisp controlled 0.048m live Bevel + fixed UV orientation + 1 Parent Empty!) ---
    fx0, fx1, fy0, fy1, fz0, fz1 = 2.92, X1 - 0.04, 3.08, 3.92, 0.05, 1.94
    make_prop_root("kitchen_fridge", 0.5 * (fx0 + fx1), 0.5 * (fy0 + fy1), 0.0, display_size=0.35)
    add_box("kitchen_fridge", "fridge_kick", fx0 + 0.05, fx1 - 0.05, fy0 + 0.05, fy1 - 0.05, 0.0, fz0 + 0.015, m_kick, bevel=0.008, segments=2)
    # Fixed UV orientation (flip_left_u=False matches north->south cleanly) + clean 0.048m live Bevel modifier!
    add_box("kitchen_fridge", "fridge_body", fx0, fx1, fy0, fy1, fz0, fz1, m_fridge_mint,
            bevel=0.048, segments=3, face_mats={"left": m_fridge_fr, "top": m_fridge_top}, flip_left_u=True)
    # Crisp protruding chrome handles aligned to the texture's handle side!
    add_box("kitchen_fridge", "fridge_handle_top", fx0 - 0.048, fx0 + 0.01, fy1 - 0.22, fy1 - 0.16, 1.26, 1.54, m_chrome, bevel=0.012, segments=2)
    add_box("kitchen_fridge", "fridge_handle_bot", fx0 - 0.048, fx0 + 0.01, fy1 - 0.22, fy1 - 0.16, 0.80, 1.12, m_chrome, bevel=0.012, segments=2)

    # --- 4. DINING TABLE + 2 CHAIRS + FRUIT BOWL (1 Parent Empty!) ---
    make_prop_root("dining_table", 2.02, 3.90, 0.0, display_size=0.40)
    for lx in (1.64, 2.40):
        for ly in (3.62, 4.18):
            add_box("dining_table", f"din_leg_{lx:.1f}_{ly:.1f}", lx - 0.032, lx + 0.032, ly - 0.032, ly + 0.032,
                    0.0, 0.68, m_chair_cream, bevel=0.008, segments=2)
    add_box("dining_table", "din_top", 1.56, 2.48, 3.54, 4.26, 0.68, 0.78, m_oak_side,
            bevel=0.016, segments=2, face_mats={"top": m_dining_top})
    add_cylinder("dining_table", "din_bowl", 2.02, 3.90, 0.78, 0.90, 0.085, 0.16, m_bowl, segs=18, bevel_caps=0.010)
    add_ellipsoid("dining_table", "din_fruit_1", 1.97, 3.88, 0.91, 0.054, 0.054, 0.050, m_orange, segs=12, rings=8)
    add_ellipsoid("dining_table", "din_fruit_2", 2.07, 3.92, 0.91, 0.052, 0.052, 0.048, m_apple, segs=12, rings=8)
    add_ellipsoid("dining_table", "din_fruit_3", 2.02, 3.86, 0.95, 0.056, 0.042, 0.042, m_lemon, segs=12, rings=8)

    def add_cozy_chair(prefix, cx, cy, back_side):
        for dx in (-0.17, 0.17):
            for dy in (-0.13, 0.13):
                add_box("dining_table", f"{prefix}_leg_{dx:.1f}_{dy:.1f}", cx + dx - 0.022, cx + dx + 0.022,
                        cy + dy - 0.022, cy + dy + 0.022, 0.0, 0.42, m_chair_cream, bevel=0.006, segments=2)
        add_box("dining_table", f"{prefix}_seat", cx - 0.21, cx + 0.21, cy - 0.16, cy + 0.16, 0.41, 0.46, m_oak_top, bevel=0.012, segments=2)
        by0, by1 = (cy - 0.16, cy - 0.09) if back_side == 'north' else (cy + 0.09, cy + 0.16)
        add_box("dining_table", f"{prefix}_back", cx - 0.21, cx + 0.21, by0, by1, 0.46, 0.90, m_chair_cream, bevel=0.014, segments=2)

    add_cozy_chair("chair_n", 2.01, 3.40, 'north')
    add_cozy_chair("chair_s", 2.01, 4.40, 'south')

    # --- 5. BATH 1 VANITY + MIRROR + SCONCE (1 Parent Empty!) ---
    m_porc = make_mat("Bath_Porcelain", (248, 248, 245), roughness=0.22)
    m_water = make_mat("Bath_Water", (178, 222, 236), roughness=0.14)
    m_mirror = make_mat("Bath_Mirror", (206, 230, 244), roughness=0.08, metallic=0.45)
    m_sconce = make_mat("Bath_Sconce", (255, 242, 204), roughness=0.35, emission_rgb=(255, 232, 178), emission_strength=0.65)
    m_soap = make_mat("Bath_Soap", (104, 182, 206), roughness=0.35)
    m_duck = make_mat("Bath_Duck", (252, 214, 72), roughness=0.40)
    m_beak = make_mat("Bath_DuckBeak", (236, 128, 56), roughness=0.45)
    m_shampoo = make_mat("Bath_Shampoo", (232, 124, 106), roughness=0.35)
    m_van_wood = make_mat("Bath_VanityWood", (166, 122, 78), roughness=0.68)

    make_prop_root("bath1_vanity", 1.89, 0.32, 0.0, display_size=0.30)
    add_box("bath1_vanity", "vanity_cab", 1.54, 2.24, 0.08, 0.56, 0.05, 0.76, m_van_wood,
            bevel=0.014, segments=2, face_mats={"front": m_vanity_fr})
    add_box("bath1_vanity", "vanity_top", 1.51, 2.27, 0.06, 0.58, 0.76, 0.82, m_porc, bevel=0.012, segments=2)
    add_box("bath1_vanity", "vanity_basin", 1.66, 2.12, 0.18, 0.48, 0.81, 0.835, m_water, bevel=0.008, segments=2)
    add_cylinder("bath1_vanity", "vanity_faucet", 1.89, 0.14, 0.82, 0.96, 0.022, 0.018, m_chrome, segs=12)
    add_box("bath1_vanity", "vanity_spout", 1.86, 1.92, 0.13, 0.25, 0.93, 0.97, m_chrome, bevel=0.006, segments=2)
    add_cylinder("bath1_vanity", "vanity_soap", 2.16, 0.18, 0.82, 0.96, 0.040, 0.036, m_soap, segs=12, bevel_caps=0.008)
    add_box("bath1_vanity", "vanity_mirror_frame", 1.60, 2.18, 0.01, 0.07, 1.12, 1.76, m_van_wood, bevel=0.014, segments=2)
    add_box("bath1_vanity", "vanity_mirror_glass", 1.65, 2.13, 0.055, 0.08, 1.17, 1.71, m_mirror, bevel=0.006, segments=2)
    add_box("bath1_vanity", "vanity_sconce", 1.74, 2.04, 0.04, 0.12, 1.80, 1.88, m_sconce, bevel=0.018, segments=3)

    # --- 6. BATH 1 TOILET (1 Parent Empty!) ---
    make_prop_root("bath1_toilet", 2.52, 0.34, 0.0, display_size=0.25)
    add_box("bath1_toilet", "toilet_tank", 2.35, 2.69, 0.05, 0.24, 0.44, 0.84, m_porc, bevel=0.020, segments=3)
    add_cylinder("bath1_toilet", "toilet_flush", 2.52, 0.14, 0.84, 0.87, 0.030, 0.030, m_chrome, segs=12, bevel_caps=0.006)
    add_cylinder("bath1_toilet", "toilet_pedestal", 2.52, 0.40, 0.0, 0.38, 0.135, 0.18, m_porc, segs=16, bevel_caps=0.014)
    add_ellipsoid("bath1_toilet", "toilet_bowl", 2.52, 0.43, 0.39, 0.19, 0.21, 0.09, m_porc, segs=16, rings=10)
    add_ellipsoid("bath1_toilet", "toilet_lid", 2.52, 0.43, 0.455, 0.18, 0.20, 0.038, m_porc, segs=16, rings=8)

    # --- 7. BATH 1 BATHTUB + DUCKY (1 Parent Empty!) ---
    make_prop_root("bath1_tub", 3.24, 0.75, 0.0, display_size=0.35)
    add_box("bath1_tub", "tub_body", 2.86, X1 - 0.05, 0.10, 1.40, 0.0, 0.50, m_porc, bevel=0.032, segments=3)
    add_box("bath1_tub", "tub_rim", 2.84, X1 - 0.03, 0.08, 1.42, 0.47, 0.55, m_porc, bevel=0.020, segments=3)
    add_box("bath1_tub", "tub_water", 2.97, X1 - 0.17, 0.21, 1.29, 0.525, 0.56, m_water, bevel=0.010, segments=2)
    add_box("bath1_tub", "tub_faucet", 3.20, 3.30, 0.08, 0.20, 0.55, 0.66, m_chrome, bevel=0.010, segments=2)
    add_cylinder("bath1_tub", "tub_riser", 3.25, 0.07, 0.66, 1.66, 0.020, 0.020, m_chrome, segs=10)
    add_box("bath1_tub", "tub_shower_arm", 3.22, 3.28, 0.06, 0.24, 1.62, 1.68, m_chrome, bevel=0.008, segments=2)
    add_cylinder("bath1_tub", "tub_shower_head", 3.25, 0.24, 1.56, 1.63, 0.065, 0.030, m_chrome, segs=14, bevel_caps=0.008)
    add_ellipsoid("bath1_tub", "duck_body", 3.46, 1.24, 0.59, 0.062, 0.075, 0.050, m_duck, segs=14, rings=10)
    add_ellipsoid("bath1_tub", "duck_head", 3.46, 1.19, 0.65, 0.042, 0.042, 0.042, m_duck, segs=14, rings=10)
    add_ellipsoid("bath1_tub", "duck_beak", 3.46, 1.14, 0.64, 0.022, 0.026, 0.013, m_beak, segs=10, rings=8)
    add_cylinder("bath1_tub", "tub_shampoo", 2.94, 0.18, 0.55, 0.72, 0.040, 0.036, m_shampoo, segs=12, bevel_caps=0.008)


def clear_scene_preserve_ui():
    for obj in list(bpy.data.objects):
        bpy.data.objects.remove(obj, do_unlink=True)
    for col in list(bpy.data.collections):
        bpy.data.collections.remove(col)
    for m in list(bpy.data.meshes):
        bpy.data.meshes.remove(m)
    for mat in list(bpy.data.materials):
        bpy.data.materials.remove(mat)
    for img in list(bpy.data.images):
        bpy.data.images.remove(img)
    for lt in list(bpy.data.lights):
        bpy.data.lights.remove(lt)
    for cam in list(bpy.data.cameras):
        bpy.data.cameras.remove(cam)


def setup_camera_and_preview_lights():
    scene = bpy.context.scene
    scene.render.engine = 'CYCLES'
    scene.cycles.samples = 128
    scene.cycles.use_denoising = True
    scene.cycles.pixel_filter_type = 'BOX'
    scene.cycles.filter_width = 0.01
    scene.render.resolution_x = W
    scene.render.resolution_y = H
    scene.render.resolution_percentage = 100
    scene.render.film_transparent = True
    scene.view_settings.view_transform = 'Standard'
    scene.view_settings.look = 'None'

    cam_data = bpy.data.cameras.new("DollhouseCam")
    cam_data.type = 'PERSP'
    cam_data.sensor_fit = 'VERTICAL'
    cam_data.sensor_height = 24.0
    cam_data.lens = 12.0 / math.tan(math.radians(FOV_Y_DEG / 2.0))
    cam_obj = bpy.data.objects.new("DollhouseCam", cam_data)
    scene.collection.objects.link(cam_obj)
    cam_obj.location = CAM_POS
    cam_obj.rotation_euler = (CAM_TARGET - CAM_POS).normalized().to_track_quat('-Z', 'Y').to_euler()
    scene.camera = cam_obj

    world = scene.world or bpy.data.worlds.new("SkyWorld")
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    if bg:
        bg.inputs["Color"].default_value = rgb_lin(178, 214, 255)
        bg.inputs["Strength"].default_value = 1.05
    scene.world = world

    sun_d = bpy.data.lights.new("PreviewSun", type='SUN')
    sun_d.energy = 6.5
    sun_d.color = rgb_lin(255, 232, 182)[:3]
    sun_o = bpy.data.objects.new("PreviewSun", sun_d)
    scene.collection.objects.link(sun_o)
    sun_o.location = (0, 0, 6)
    sun_o.rotation_euler = Vector((-0.36, -0.86, -0.68)).normalized().to_track_quat('-Z', 'Y').to_euler()


def build_all():
    _COL_CACHE.clear()
    _MAT_CACHE.clear()
    _IMG_CACHE.clear()
    _ROOT_CACHE.clear()
    clear_scene_preserve_ui()
    setup_camera_and_preview_lights()
    shell_tex = generate_shell_textures()
    build_architecture_shell(shell_tex)
    build_living_room_props()
    build_kitchen_and_bath_props(shell_tex)
    print("MYGAL Non-Destructive Ground Floor built! Movable PROP roots:", sorted(o.name for o in bpy.data.objects if o.name.startswith("PROP_")))


if __name__ == "__main__":
    build_all()
