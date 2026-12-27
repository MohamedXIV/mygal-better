#!/usr/bin/env python3
"""
MYGAL — Reusable VRoid (.vrm) + Mixamo (.fbx) -> Pixel-Art Spritesheet Pipeline
Runs headless in Blender 5.1+ (GPU Cycles / BOX pixel filter 0.01) on ANY VRoid Studio .vrm character.

Features:
  - True World-Space Rest-Pose Delta Quaternion Retargeting from ANY Mixamo .fbx onto ANY VRM Humanoid rig
    (height-scaled Hips Z-offset + optional XY root lock for crisp in-place cycles).
  - Outputs under tools/cycles_pipeline/assets/vroid_sprites/<char_id>/:
      * <char_id>_sheet.png       (48x64 frames, Albedo + 1px warm selout)
      * <char_id>_sheet_n.png     (48x64 frames, View-Space Normal Map for Phaser Light2D)
      * <char_id>_sheet_mask.png  (48x64 frames, RGB Dynamic Clothing Tint Mask: R=Top, G=Bottom/Onepiece, B=Shoes)
      * <char_id>_sheet.json      (Phaser animation & frame atlas metadata)

Usage:
  blender --background --python tools/cycles_pipeline/pipeline/vroid_to_spritesheet.py -- --vrm tools/cycles_pipeline/assets/vroid_chars/milo.vrm --id milo --gender male
"""
import argparse
import json
import math
import os
import sys
import bpy
import numpy as np
from mathutils import Euler, Matrix, Vector

ROOT_PIPELINE = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
OUT_BASE = os.path.join(ROOT_PIPELINE, "assets", "vroid_sprites")
ANIM_BASE = os.path.join(ROOT_PIPELINE, "assets", "animations")

# Ordered top-down hierarchy: (Mixamo suffix, VRM bone name)
MIXAMO_TO_VRM = [
    ("Hips",           "J_Bip_C_Hips"),
    ("Spine",          "J_Bip_C_Spine"),
    ("Spine1",         "J_Bip_C_Chest"),
    ("Spine2",         "J_Bip_C_UpperChest"),
    ("Neck",           "J_Bip_C_Neck"),
    ("Head",           "J_Bip_C_Head"),
    ("LeftShoulder",   "J_Bip_L_Shoulder"),
    ("LeftArm",        "J_Bip_L_UpperArm"),
    ("LeftForeArm",    "J_Bip_L_LowerArm"),
    ("LeftHand",       "J_Bip_L_Hand"),
    ("RightShoulder",  "J_Bip_R_Shoulder"),
    ("RightArm",       "J_Bip_R_UpperArm"),
    ("RightForeArm",   "J_Bip_R_LowerArm"),
    ("RightHand",      "J_Bip_R_Hand"),
    ("LeftUpLeg",      "J_Bip_L_UpperLeg"),
    ("LeftLeg",        "J_Bip_L_LowerLeg"),
    ("LeftFoot",       "J_Bip_L_Foot"),
    ("LeftToeBase",    "J_Bip_L_ToeBase"),
    ("RightUpLeg",     "J_Bip_R_UpperLeg"),
    ("RightLeg",       "J_Bip_R_LowerLeg"),
    ("RightFoot",      "J_Bip_R_Foot"),
    ("RightToeBase",   "J_Bip_R_ToeBase"),
]


def parse_args():
    argv = sys.argv
    if "--" in argv:
        argv = argv[argv.index("--") + 1:]
    else:
        argv = []
    ap = argparse.ArgumentParser()
    ap.add_argument("--vrm", required=True, help="Path to input .vrm file")
    ap.add_argument("--id", required=True, help="Character ID (e.g. milo, mira, lumi_light)")
    ap.add_argument("--gender", choices=("male", "female"), default="male", help="Locomotion style pack")
    ap.add_argument("--no-phone", action="store_true", help="Omit phone/texting clips (e.g. for Lumi)")
    ap.add_argument("--frame-w", type=int, default=48, help="Sprite frame width in pixels (default 48)")
    ap.add_argument("--frame-h", type=int, default=64, help="Sprite frame height in pixels (default 64)")
    ap.add_argument("--pitch-deg", type=float, default=26.0, help="Camera downward pitch matching MYGAL DollhouseCam")
    ap.add_argument("--samples", type=int, default=12, help="Cycles samples per Albedo frame (default 12)")
    return ap.parse_args(argv)


def enable_vrm_addon():
    import addon_utils
    for m in addon_utils.modules():
        if "vrm" in m.__name__.lower():
            try:
                bpy.ops.preferences.addon_enable(module=m.__name__)
            except Exception:
                pass


def configure_gpu(scene, samples):
    scene.render.engine = 'CYCLES'
    scene.cycles.samples = samples
    scene.cycles.use_denoising = False  # Crisp pixel-art: no denoiser blur!
    scene.cycles.pixel_filter_type = 'BOX'
    scene.cycles.filter_width = 0.01
    scene.cycles.max_bounces = 2
    scene.cycles.diffuse_bounces = 1
    scene.cycles.glossy_bounces = 0
    scene.cycles.transparent_max_bounces = 8
    try:
        prefs = bpy.context.preferences.addons["cycles"].preferences
        for backend in ("OPTIX", "CUDA", "HIP", "METAL", "ONEAPI"):
            try:
                prefs.compute_device_type = backend
                prefs.get_devices()
                devs = [d for d in prefs.devices if d.type == backend]
                if devs:
                    for d in prefs.devices:
                        d.use = (d.type == backend)
                    scene.cycles.device = 'GPU'
                    print(f"[VRoid2Sprite] Enabled {backend} GPU | samples={samples}")
                    return
            except Exception:
                continue
    except Exception:
        pass
    scene.cycles.device = 'CPU'
    print(f"[VRoid2Sprite] Using CPU | samples={samples}")


def save_rgba_png(arr_u8, path):
    h, w = arr_u8.shape[:2]
    f = (np.flipud(arr_u8).astype(np.float32) / 255.0).ravel()
    img = bpy.data.images.new("_tmp_spr", width=w, height=h, alpha=True)
    img.pixels.foreach_set(f)
    img.filepath_raw = path
    img.file_format = 'PNG'
    img.save()
    bpy.data.images.remove(img)


def load_rgba_u8(path):
    img = bpy.data.images.load(path, check_existing=False)
    w, h = img.size
    arr = np.array(img.pixels[:], dtype=np.float32).reshape((h, w, 4))
    bpy.data.images.remove(img)
    return np.clip(np.flipud(arr) * 255.0, 0, 255).astype(np.uint8)


def add_selout_1px(rgba_u8):
    """Crisp 1px selective warm dark outline around opaque pixels (MYGAL pixel-art craft!)."""
    out = rgba_u8.copy()
    h, w = out.shape[:2]
    alpha = out[:, :, 3] >= 128
    out[~alpha] = 0
    out[alpha, 3] = 255

    padded = np.pad(alpha, 1, mode='constant', constant_values=False)
    touch = (
        padded[0:h, 1:w+1] | padded[2:h+2, 1:w+1] |
        padded[1:h+1, 0:w] | padded[1:h+1, 2:w+2]
    ) & (~alpha)

    ys, xs = np.where(touch)
    for y, x in zip(ys, xs):
        nbrs = []
        for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
            ny, nx = y + dy, x + dx
            if 0 <= ny < h and 0 <= nx < w and alpha[ny, nx]:
                nbrs.append(out[ny, nx, :3].astype(np.float32))
        if nbrs:
            avg = np.mean(nbrs, axis=0)
            ol = np.clip(avg * 0.34 + np.array([18.0, 12.0, 16.0]), 22, 110).astype(np.uint8)
            out[y, x, :3] = ol
            out[y, x, 3] = 255
    return out


def dilate_mask_to_albedo(mask_u8, albedo_u8):
    """
    Fill 1px subpixel-mismatch gaps where Albedo is opaque (alpha=255) but Mask had alpha=0
    (caused by 1-sample emission vs 12-sample albedo + 1px selout), without EVER touching
    pixels where Mask already has alpha=255 (e.g. Skin/Face/Hair = [0,0,0,255]).
    """
    out = mask_u8.copy()
    h, w = out.shape[:2]
    for _ in range(2):
        need = (albedo_u8[:, :, 3] >= 128) & (out[:, :, 3] < 128)
        if not np.any(need):
            break
        have = out[:, :, 3] >= 128
        ys, xs = np.where(need)
        updates = []
        for y, x in zip(ys, xs):
            nbrs = []
            for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                ny, nx = y + dy, x + dx
                if 0 <= ny < h and 0 <= nx < w and have[ny, nx]:
                    nbrs.append(out[ny, nx, :3].astype(np.float32))
            if nbrs:
                avg = np.mean(nbrs, axis=0)
                updates.append((y, x, np.clip(avg, 0, 255).astype(np.uint8)))
        for y, x, rgb in updates:
            out[y, x, :3] = rgb
            out[y, x, 3] = 255
    return out


def classify_mask_color(mat_name):
    """
    Map VRoid material names to RGB clothing tint channels:
      R (1,0,0) = Tops / Hoodie / Jacket / Shirt
      G (0,1,0) = Bottoms / Pants / Skirt / Onepiece
      B (0,0,1) = Shoes / Socks / Boots
      Black     = Skin / Face / Eye / Hair (never tinted!)
    """
    n = mat_name.lower()
    if any(k in n for k in ("skin", "face", "eye", "hair", "brow", "mouth", "sclera", "iris")):
        return (0.0, 0.0, 0.0)
    if any(k in n for k in ("tops", "jacket", "coat", "hoodie", "shirt", "sweater", "cardigan", "vest")):
        return (1.0, 0.0, 0.0)
    if any(k in n for k in ("bottom", "pants", "jeans", "skirt", "shorts", "onepiece", "dress")):
        return (0.0, 1.0, 0.0)
    if any(k in n for k in ("shoe", "boot", "sneaker", "sock", "foot")):
        return (0.0, 0.0, 1.0)
    if "cloth" in n:
        return (1.0, 0.0, 0.0)
    return (0.0, 0.0, 0.0)


def build_view_normal_material():
    """Camera/View-space Normal Map shader for Phaser Light2D (X=Right, Y=Up, Z=Toward Camera -> RGB 0..1)."""
    mat = bpy.data.materials.new("_ViewNormalMat")
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    emit = nt.nodes.new("ShaderNodeEmission")
    geo = nt.nodes.new("ShaderNodeNewGeometry")
    vtx = nt.nodes.new("ShaderNodeVectorTransform")
    vtx.vector_type = 'NORMAL'
    vtx.convert_from = 'WORLD'
    vtx.convert_to = 'CAMERA'
    vm = nt.nodes.new("ShaderNodeVectorMath")
    vm.operation = 'MULTIPLY_ADD'
    vm.inputs[1].default_value = (0.5, 0.5, 0.5)
    vm.inputs[2].default_value = (0.5, 0.5, 0.5)
    nt.links.new(geo.outputs["Normal"], vtx.inputs["Vector"])
    nt.links.new(vtx.outputs["Vector"], vm.inputs[0])
    nt.links.new(vm.outputs["Vector"], emit.inputs["Color"])
    nt.links.new(emit.outputs["Emission"], out.inputs["Surface"])
    return mat


def make_flat_emit_mat(name, rgb, alpha_tex=None):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    emit = nt.nodes.new("ShaderNodeEmission")
    emit.inputs["Color"].default_value = (rgb[0], rgb[1], rgb[2], 1.0)
    if alpha_tex is not None:
        trans = nt.nodes.new("ShaderNodeBsdfTransparent")
        mix = nt.nodes.new("ShaderNodeMixShader")
        tex = nt.nodes.new("ShaderNodeTexImage")
        tex.image = alpha_tex
        tex.interpolation = 'Closest'
        nt.links.new(tex.outputs["Alpha"], mix.inputs["Fac"])
        nt.links.new(trans.outputs["BSDF"], mix.inputs[1])
        nt.links.new(emit.outputs["Emission"], mix.inputs[2])
        nt.links.new(mix.outputs["Shader"], out.inputs["Surface"])
    else:
        nt.links.new(emit.outputs["Emission"], out.inputs["Surface"])
    return mat


def extract_alpha_image(mat):
    if not mat or not mat.use_nodes:
        return None
    for n in mat.node_tree.nodes:
        if n.type == 'TEX_IMAGE' and n.image is not None:
            return n.image
    return None


class MixamoClipLibrary:
    """Loads Mixamo FBX clips once into hidden helper armatures and retargets any frame onto a VRM armature."""

    def __init__(self, vrm_arm):
        self.vrm_arm = vrm_arm
        self.clips = {}  # key -> {"arm": obj, "f_start": float, "f_end": float, "src_bones": dict, "src_rest": dict, "hips_z": float}

        # Precompute VRM world-space rest rotations & parent relationships
        self.vrm_rest = {}
        self.vrm_parent = {}
        mw = vrm_arm.matrix_world.to_3x3().normalized()
        for pb in vrm_arm.pose.bones:
            pb.rotation_mode = 'QUATERNION'
            self.vrm_rest[pb.name] = (mw @ pb.bone.matrix_local.to_3x3()).normalized()
            self.vrm_parent[pb.name] = pb.parent.name if pb.parent else None

        hips_b = vrm_arm.data.bones.get("J_Bip_C_Hips")
        self.vrm_hips_rest_w = vrm_arm.matrix_world @ hips_b.head_local if hips_b else Vector((0, 0, 1.0))

    def load_clip(self, key, fbx_path):
        if key in self.clips:
            return
        if not os.path.isfile(fbx_path):
            raise FileNotFoundError(f"Mixamo FBX not found: {fbx_path}")

        before = set(bpy.data.objects)
        bpy.ops.import_scene.fbx(filepath=fbx_path)
        new_objs = [o for o in bpy.data.objects if o not in before]

        mix_arm = next((o for o in new_objs if o.type == 'ARMATURE'), None)
        # Hide/remove any X-Bot meshes from the imported FBX so they never show up in render
        for o in new_objs:
            if o != mix_arm:
                bpy.data.objects.remove(o, do_unlink=True)
        if mix_arm is None:
            raise RuntimeError(f"No armature in FBX: {fbx_path}")

        mix_arm.hide_viewport = True
        mix_arm.hide_render = True
        bpy.context.view_layer.update()

        f_start, f_end = 1.0, 2.0
        if mix_arm.animation_data and mix_arm.animation_data.action:
            f_start, f_end = mix_arm.animation_data.action.frame_range[:]

        # Map Mixamo bone names (handles 'mixamorig:Hips', 'mixamorig1:Hips', or 'Hips')
        src_map = {}
        for b in mix_arm.data.bones:
            suffix = b.name.split(":")[-1]
            src_map[suffix] = b.name

        mw_rot = mix_arm.matrix_world.to_3x3().normalized()
        src_rest = {}
        for suffix, bname in src_map.items():
            db = mix_arm.data.bones[bname]
            src_rest[suffix] = (mw_rot @ db.matrix_local.to_3x3()).normalized()

        hips_name = src_map.get("Hips")
        hips_rest_w = mix_arm.matrix_world @ mix_arm.data.bones[hips_name].head_local if hips_name else Vector((0, 0, 1.0))

        self.clips[key] = {
            "arm": mix_arm,
            "f_start": float(f_start),
            "f_end": float(f_end),
            "src_map": src_map,
            "src_rest": src_rest,
            "hips_rest_w": hips_rest_w,
        }
        print(f"[MixamoLib] Loaded '{key}' <- {os.path.basename(fbx_path)} | frames={f_start:.0f}..{f_end:.0f}")

    def apply_retarget(self, clip_key, phase_01, lock_xy=True, z_extra=0.0, upright_pitch_scale=1.0):
        """
        Retargets frame at `phase_01` (0.0 .. <1.0) of `clip_key` onto self.vrm_arm using
        exact world-space rest-pose delta quaternions (bone-roll independent!).
        `upright_pitch_scale` < 1.0 softens Mixamo locomotion forward hunch on spine/neck for cozy upright JRPG posture.
        """
        c = self.clips[clip_key]
        mix_arm = c["arm"]
        f_span = max(1.0, c["f_end"] - c["f_start"])
        frame = c["f_start"] + phase_01 * f_span
        bpy.context.scene.frame_set(int(round(frame)))
        bpy.context.view_layer.update()

        # Reset all VRM pose bones cleanly first
        for pb in self.vrm_arm.pose.bones:
            pb.rotation_mode = 'QUATERNION'
            pb.rotation_quaternion = (1.0, 0.0, 0.0, 0.0)
            pb.location = (0.0, 0.0, 0.0)

        mix_mw_rot = mix_arm.matrix_world.to_3x3().normalized()
        vrm_pose_w = {}  # vrm_bone_name -> current world-space 3x3 rotation matrix

        # Helper to get any bone's current world-space rotation (even unmapped intermediate bones)
        def get_parent_pose_w(bname):
            p = self.vrm_parent.get(bname)
            if p is None:
                return None
            if p in vrm_pose_w:
                return vrm_pose_w[p]
            # Unmapped parent inherits its own parent's delta
            gp_pose = get_parent_pose_w(p)
            if gp_pose is None:
                vrm_pose_w[p] = self.vrm_rest[p]
            else:
                gp_name = self.vrm_parent[p]
                vrm_pose_w[p] = gp_pose @ self.vrm_rest[gp_name].inverted() @ self.vrm_rest[p]
            return vrm_pose_w[p]

        for mix_suffix, vrm_name in MIXAMO_TO_VRM:
            src_bname = c["src_map"].get(mix_suffix)
            vrm_pb = self.vrm_arm.pose.bones.get(vrm_name)
            if not src_bname or vrm_pb is None:
                continue

            src_pb = mix_arm.pose.bones[src_bname]
            r_src_rest = c["src_rest"][mix_suffix]
            r_src_pose = (mix_mw_rot @ src_pb.matrix.to_3x3()).normalized()
            # World-space rotation delta from T-pose
            r_delta = r_src_pose @ r_src_rest.inverted()

            # Soften athletic/combat forward hunch on torso & neck when requested (cozy JRPG upright posture)
            if upright_pitch_scale < 0.999 and mix_suffix in ("Spine", "Spine1", "Spine2", "Neck"):
                e_d = r_delta.to_euler('XYZ')
                if e_d.x > 0.0:
                    e_d.x *= upright_pitch_scale
                    r_delta = e_d.to_matrix()

            r_dst_rest = self.vrm_rest[vrm_name]
            r_dst_desired = r_delta @ r_dst_rest

            p_name = self.vrm_parent.get(vrm_name)
            if p_name is None:
                r_basis = r_dst_rest.inverted() @ r_dst_desired
            else:
                r_p_pose = get_parent_pose_w(vrm_name)
                r_p_rest = self.vrm_rest[p_name]
                r_basis = r_dst_rest.inverted() @ r_p_rest @ r_p_pose.inverted() @ r_dst_desired

            vrm_pb.rotation_quaternion = r_basis.to_quaternion()
            vrm_pose_w[vrm_name] = r_dst_desired

        # Scaled Hips translation (keeps feet grounded / sit & sleep heights proportional!)
        src_hips_name = c["src_map"].get("Hips")
        vrm_hips_pb = self.vrm_arm.pose.bones.get("J_Bip_C_Hips")
        if src_hips_name and vrm_hips_pb:
            src_hips_pb = mix_arm.pose.bones[src_hips_name]
            src_cur_w = mix_arm.matrix_world @ src_hips_pb.matrix.translation
            delta_w = src_cur_w - c["hips_rest_w"]
            h_scale = self.vrm_hips_rest_w.z / max(0.2, c["hips_rest_w"].z)
            dx = 0.0 if lock_xy else delta_w.x * h_scale
            dy = 0.0 if lock_xy else delta_w.y * h_scale
            dz = delta_w.z * h_scale + z_extra
            # Convert world-space delta to VRM Hips local rest-bone space
            vrm_hips_pb.location = self.vrm_rest["J_Bip_C_Hips"].inverted() @ Vector((dx, dy, dz))

        bpy.context.view_layer.update()


def main():
    args = parse_args()
    bpy.ops.wm.read_factory_settings(use_empty=True)
    enable_vrm_addon()

    vrm_path = os.path.abspath(args.vrm)
    if not os.path.isfile(vrm_path):
        raise FileNotFoundError(f"VRM file not found: {vrm_path}")

    if hasattr(bpy.ops.import_scene, "vrm"):
        bpy.ops.import_scene.vrm(filepath=vrm_path)
    else:
        bpy.ops.import_scene.gltf(filepath=vrm_path)

    scene = bpy.context.scene
    configure_gpu(scene, args.samples)
    scene.render.resolution_x = args.frame_w
    scene.render.resolution_y = args.frame_h
    scene.render.resolution_percentage = 100
    scene.render.film_transparent = True
    scene.view_settings.view_transform = 'Standard'
    scene.view_settings.look = 'None'

    # Find VRM Armature & Meshes
    vrm_arm = next((o for o in bpy.data.objects if o.type == 'ARMATURE'), None)
    meshes = [o for o in bpy.data.objects if o.type == 'MESH']
    if vrm_arm is None or not meshes:
        raise RuntimeError("No Armature or Meshes found in imported VRM!")

    # Compute standing height from bounding box
    bpy.context.view_layer.update()
    zs = []
    for m in meshes:
        for v in m.bound_box:
            zs.append((m.matrix_world @ Vector(v)).z)
    min_z, max_z = min(zs), max(zs)
    char_h = max(0.5, max_z - min_z)
    print(f"[VRoid2Sprite] Loaded {args.id} ({args.gender}) | height={char_h:.3f}m | meshes={[m.name for m in meshes]}")

    # Load Mixamo Clip Library
    lib = MixamoClipLibrary(vrm_arm)
    gdir = os.path.join(ANIM_BASE, args.gender)
    lib.load_clip("walk",     os.path.join(gdir, "walking.fbx"))
    lib.load_clip("idle",     os.path.join(gdir, "idle.fbx"))
    lib.load_clip("sit_idle", os.path.join(ANIM_BASE, "Sitting Idle.fbx"))
    lib.load_clip("talk",     os.path.join(ANIM_BASE, "Talking.fbx"))
    lib.load_clip("sleep",    os.path.join(ANIM_BASE, "Laying Sleeping.fbx"))
    if not args.no_phone:
        lib.load_clip("typing",   os.path.join(ANIM_BASE, "Typing.fbx"))
        lib.load_clip("texting",  os.path.join(ANIM_BASE, "Texting.fbx"))

    # Neutral bright studio lighting (keeps Albedo clean so Phaser Cycles GI MULTIPLY does the room mood!)
    world = bpy.data.worlds.new("SpriteStudioWorld")
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    bg.inputs["Color"].default_value = (1.0, 0.99, 0.97, 1.0)
    bg.inputs["Strength"].default_value = 1.05
    scene.world = world

    sun_d = bpy.data.lights.new("StudioKey", type='SUN')
    sun_d.energy = 1.5
    sun_d.color = (1.0, 0.98, 0.95)
    sun_o = bpy.data.objects.new("StudioKey", sun_d)
    scene.collection.objects.link(sun_o)
    sun_o.rotation_euler = Euler((math.radians(38), math.radians(-18), math.radians(20)), 'XYZ')

    # Orthographic camera pitched down to match MYGAL's DollhouseCam!
    cam_d = bpy.data.cameras.new("SpriteCam")
    cam_d.type = 'ORTHO'
    cam_d.sensor_fit = 'VERTICAL'
    cam_d.ortho_scale = char_h * 1.18
    cam_o = bpy.data.objects.new("SpriteCam", cam_d)
    scene.collection.objects.link(cam_o)
    pitch = math.radians(args.pitch_deg)
    dist = 5.0
    target = Vector((0.0, 0.0, min_z + char_h * 0.50))
    scene.camera = cam_o

    # Prepare material override maps for Albedo, Normal, and RGB Tint Mask passes!
    orig_mats = {}
    mask_mats = {}
    mask_legend = {}
    norm_mat = build_view_normal_material()

    for m in meshes:
        orig_mats[m.name] = list(m.data.materials)
        mlist = []
        for mat in m.data.materials:
            if mat is None:
                mlist.append(None)
                continue
            rgb = classify_mask_color(mat.name)
            mask_legend[mat.name] = {"rgb": rgb}
            a_img = extract_alpha_image(mat)
            m_mask = make_flat_emit_mat(f"_Mask_{mat.name}", rgb, alpha_tex=a_img)
            mlist.append(m_mask)
        mask_mats[m.name] = mlist

    def set_pass_mode(mode):
        for m in meshes:
            if mode == "albedo":
                for i, om in enumerate(orig_mats[m.name]):
                    m.data.materials[i] = om
            elif mode == "normal":
                for i in range(len(m.data.materials)):
                    m.data.materials[i] = norm_mat
            elif mode == "mask":
                for i, mm in enumerate(mask_mats[m.name]):
                    m.data.materials[i] = mm

    # 8 rows x 6 cols = 48 frames (48x64 each -> 288x512 crisp atlas!)
    # Each tuple: (clip_key, phase_01, yaw_deg, ortho_mult, z_shift_cam, upright_pitch_scale)
    w6 = [i / 6.0 for i in range(6)]
    i4 = [0.05, 0.30, 0.55, 0.80]
    t4 = [0.10, 0.35, 0.60, 0.85]

    row7_frames = (
        [("typing", 0.15, 180.0, 1.0, 0.0, 1.0), ("typing", 0.45, 180.0, 1.0, 0.0, 1.0), ("typing", 0.75, 180.0, 1.0, 0.0, 1.0),
         ("texting", 0.15, 0.0, 1.0, 0.0, 1.0),  ("texting", 0.45, 0.0, 1.0, 0.0, 1.0),  ("texting", 0.75, 0.0, 1.0, 0.0, 1.0)]
        if not args.no_phone else
        [("talk", 0.15, -90.0, 1.0, 0.0, 1.0), ("talk", 0.45, -90.0, 1.0, 0.0, 1.0), ("talk", 0.75, -90.0, 1.0, 0.0, 1.0),
         ("talk", 0.15, 90.0, 1.0, 0.0, 1.0),  ("talk", 0.45, 90.0, 1.0, 0.0, 1.0),  ("talk", 0.75, 90.0, 1.0, 0.0, 1.0)]
    )

    rows = [
        ("walk_down",  [("walk", p, 0.0,   1.0, 0.0, 0.25) for p in w6]),
        ("walk_left",  [("walk", p, -90.0, 1.0, 0.0, 0.25) for p in w6]),
        ("walk_right", [("walk", p, 90.0,  1.0, 0.0, 0.25) for p in w6]),
        ("walk_up",    [("walk", p, 180.0, 1.0, 0.0, 0.25) for p in w6]),
        ("idle",       [("idle", p, 0.0, 1.0, 0.0, 0.20) for p in i4] + [("idle", 0.10, -90.0, 1.0, 0.0, 0.20), ("idle", 0.10, 90.0, 1.0, 0.0, 0.20)]),
        ("sit",        [("sit_idle", 0.10, 0.0, 1.0, 0.0, 1.0), ("sit_idle", 0.55, 0.0, 1.0, 0.0, 1.0),
                        ("sit_idle", 0.10, -90.0, 1.0, 0.0, 1.0), ("sit_idle", 0.10, 90.0, 1.0, 0.0, 1.0),
                        ("sit_idle", 0.10, 180.0, 1.0, 0.0, 1.0), ("sleep", 0.20, 90.0, 1.48, -0.42, 1.0)]),
        ("talk_sleep", [("talk", p, 0.0, 1.0, 0.0, 0.50) for p in t4] + [("sleep", 0.20, -90.0, 1.48, -0.42, 1.0), ("sleep", 0.20, 0.0, 1.48, -0.42, 1.0)]),
        ("life_acts",  row7_frames),
    ]

    fw, fh = args.frame_w, args.frame_h
    n_cols = 6
    n_rows = len(rows)
    out_dir = os.path.join(OUT_BASE, args.id)
    os.makedirs(out_dir, exist_ok=True)
    tmp_png = os.path.join(out_dir, "_frame_tmp.png")

    sheet_albedo = np.zeros((n_rows * fh, n_cols * fw, 4), dtype=np.uint8)
    sheet_normal = np.zeros((n_rows * fh, n_cols * fw, 4), dtype=np.uint8)
    sheet_mask   = np.zeros((n_rows * fh, n_cols * fw, 4), dtype=np.uint8)
    sheet_normal[:, :, :3] = np.array([128, 128, 255], dtype=np.uint8)

    for pass_name, target_sheet in (("albedo", sheet_albedo), ("normal", sheet_normal), ("mask", sheet_mask)):
        set_pass_mode(pass_name)
        scene.cycles.samples = args.samples if pass_name == "albedo" else 1
        for r_idx, (r_name, frames) in enumerate(rows):
            for c_idx, (clip_key, phase, yaw_deg, ortho_mult, z_cam_shift, upright_scale) in enumerate(frames):
                lib.apply_retarget(clip_key, phase, lock_xy=True, upright_pitch_scale=upright_scale)
                cam_d.ortho_scale = char_h * 1.18 * ortho_mult
                frame_target = target + Vector((0.0, 0.0, z_cam_shift * char_h))
                yaw_rad = math.radians(yaw_deg)
                horiz = dist * math.cos(pitch)
                cam_o.location = frame_target + Vector((
                    -horiz * math.sin(yaw_rad),
                    -horiz * math.cos(yaw_rad),
                     dist * math.sin(pitch),
                ))
                cam_o.rotation_euler = (frame_target - cam_o.location).normalized().to_track_quat('-Z', 'Y').to_euler()
                bpy.context.view_layer.update()
                scene.render.filepath = tmp_png
                bpy.ops.render.render(write_still=True)
                fr = load_rgba_u8(tmp_png)
                if pass_name == "albedo":
                    fr = add_selout_1px(fr)
                elif pass_name == "normal":
                    a = fr[:, :, 3] >= 128
                    fr[~a] = np.array([128, 128, 255, 0], dtype=np.uint8)
                    fr[a, 3] = 255
                else:
                    a = fr[:, :, 3] >= 128
                    fr[~a] = 0
                    fr[a, 3] = 255
                y0, x0 = r_idx * fh, c_idx * fw
                target_sheet[y0:y0 + fh, x0:x0 + fw] = fr
        print(f"[VRoid2Sprite] Finished pass: {pass_name}")

    if os.path.exists(tmp_png):
        os.remove(tmp_png)

    p_alb  = os.path.join(out_dir, f"{args.id}_sheet.png")
    p_norm = os.path.join(out_dir, f"{args.id}_sheet_n.png")
    p_mask = os.path.join(out_dir, f"{args.id}_sheet_mask.png")
    p_json = os.path.join(out_dir, f"{args.id}_sheet.json")

    sheet_mask = dilate_mask_to_albedo(sheet_mask, sheet_albedo)

    save_rgba_png(sheet_albedo, p_alb)
    save_rgba_png(sheet_normal, p_norm)
    save_rgba_png(sheet_mask, p_mask)

    anims = {
        "walk_down":   {"row": 0, "frames": [0, 1, 2, 3, 4, 5], "fps": 9},
        "walk_left":   {"row": 1, "frames": [0, 1, 2, 3, 4, 5], "fps": 9},
        "walk_right":  {"row": 2, "frames": [0, 1, 2, 3, 4, 5], "fps": 9},
        "walk_up":     {"row": 3, "frames": [0, 1, 2, 3, 4, 5], "fps": 9},
        "idle_down":   {"row": 4, "frames": [0, 1, 2, 3], "fps": 4},
        "idle_left":   {"row": 4, "frames": [4], "fps": 1},
        "idle_right":  {"row": 4, "frames": [5], "fps": 1},
        "sit_down":    {"row": 5, "frames": [0, 1], "fps": 2},
        "sit_left":    {"row": 5, "frames": [2], "fps": 1},
        "sit_right":   {"row": 5, "frames": [3], "fps": 1},
        "sit_up":      {"row": 5, "frames": [4], "fps": 1},
        "sleep_right": {"row": 5, "frames": [5], "fps": 1},
        "talk_down":   {"row": 6, "frames": [0, 1, 2, 3], "fps": 5},
        "sleep_left":  {"row": 6, "frames": [4], "fps": 1},
        "sleep_down":  {"row": 6, "frames": [5], "fps": 1},
    }
    if not args.no_phone:
        anims["typing_up"]    = {"row": 7, "frames": [0, 1, 2], "fps": 6}
        anims["texting_down"] = {"row": 7, "frames": [3, 4, 5], "fps": 4}
    else:
        anims["talk_left"]  = {"row": 7, "frames": [0, 1, 2], "fps": 5}
        anims["talk_right"] = {"row": 7, "frames": [3, 4, 5], "fps": 5}

    meta = {
        "id": args.id,
        "gender": args.gender,
        "sourceVrm": os.path.basename(vrm_path),
        "frameWidth": fw,
        "frameHeight": fh,
        "cols": n_cols,
        "rows": n_rows,
        "cameraPitchDeg": args.pitch_deg,
        "charHeightMeters": round(char_h, 3),
        "anchor": {"x": 0.5, "y": round((fh - 3) / fh, 3)},
        "sheets": {
            "albedo": os.path.basename(p_alb),
            "normal": os.path.basename(p_norm),
            "mask": os.path.basename(p_mask),
        },
        "animations": anims,
        "maskChannels": {"R": "top", "G": "bottom_or_onepiece", "B": "shoes"},
        "materials": mask_legend,
    }
    with open(p_json, "w", encoding="utf-8") as f:
        json.dump(meta, f, indent=2)

    print("VROID+MIXAMO SPRITESHEET EXPORT COMPLETE ->", out_dir)


if __name__ == "__main__":
    main()
