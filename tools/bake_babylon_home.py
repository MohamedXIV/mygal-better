"""Bake three diffuse indirect lightmaps with Blender Cycles.

Run via blender --background --threads 6 --python-exit-code 1 --python
tools/bake_babylon_home.py -- INPUT_JSON OUTPUT_DIR.
"""
import base64
import json
from pathlib import Path
import sys

import bpy
from mathutils import Vector

SIZE = 1024
SAMPLES = [
    (0, (0, -.1, -1), (1, .8, .6), 0, (.22, .33, .56), .48),
    (510, (-.32, -.43, -1), (1, .83, .62), 3.6, (.62, .75, 1), .65),
    (1080, (.47, -.24, -1), (1, .48, .23), 3.2, (.67, .44, .48), .50),
]


def position(x, y, z):
    return (x, -z, y)


def make_object(name, data, material):
    values = data['positions']
    points = [position(*values[i:i+3]) for i in range(0, len(values), 3)]
    faces = [tuple(range(i, i+4)) for i in range(0, len(points), 4)]
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(points, [], faces)
    mesh.update()
    mesh.materials.append(material)
    for key, name_uv in [('uvs', 'Color atlas'), ('uvs2', 'Baked indirect')]:
        if key not in data:
            continue
        uv = mesh.uv_layers.new(name=name_uv)
        for i, loop in enumerate(mesh.loops):
            uv.data[i].uv = data[key][2*loop.vertex_index:2*loop.vertex_index+2]
        if key == 'uvs2':
            mesh.uv_layers.active = uv
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    return obj


def main(source, destination):
    data = json.loads(source.read_text())
    destination.mkdir(parents=True, exist_ok=True)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = 'CYCLES'
    scene.cycles.samples = 24
    scene.cycles.max_bounces = 6
    scene.cycles.diffuse_bounces = 5
    scene.cycles.bake_type = 'DIFFUSE'
    scene.render.bake.use_pass_color = False
    scene.render.bake.use_pass_direct = False
    scene.render.bake.use_pass_indirect = True
    scene.render.bake.margin = 3
    scene.render.bake.margin_type = 'EXTEND'

    atlas_path = destination / 'surface-atlas.png'
    atlas_path.write_bytes(base64.b64decode(data['atlas'].split(',', 1)[1]))
    material = bpy.data.materials.new('Room atlas')
    material.use_nodes = True
    nodes = material.node_tree.nodes
    bsdf = nodes.get('Principled BSDF')
    bsdf.inputs['Specular IOR Level'].default_value = 0
    tex = nodes.new('ShaderNodeTexImage')
    tex.image = bpy.data.images.load(str(atlas_path))
    uv = nodes.new('ShaderNodeUVMap')
    uv.uv_map = 'Color atlas'
    material.node_tree.links.new(uv.outputs['UV'], tex.inputs['Vector'])
    material.node_tree.links.new(tex.outputs['Color'], bsdf.inputs['Base Color'])
    output = nodes.new('ShaderNodeTexImage')
    nodes.active = output

    room = make_object('Room', data['meshes']['room'], material)
    blocker = bpy.data.materials.new('Architecture')
    blocker.diffuse_color = (.60, .58, .53, 1)
    make_object('Hidden architecture', data['meshes']['occluder'], blocker)
    # Glazing is an appearance layer. The opening remains optically clear.
    bpy.context.view_layer.objects.active = room
    room.select_set(True)

    light = bpy.data.lights.new('Sun', 'SUN')
    light.angle = .035
    obj = bpy.data.objects.new('Sun', light)
    bpy.context.collection.objects.link(obj)
    scene.world = bpy.data.worlds.new('Sky')
    scene.world.use_nodes = True
    background = scene.world.node_tree.nodes.get('Background')
    for minute, direction, color, energy, sky, strength in SAMPLES:
        image = bpy.data.images.new('indirect-' + str(minute), SIZE, SIZE, alpha=False)
        image.colorspace_settings.name = 'Non-Color'
        output.image = image
        nodes.active = output
        obj.rotation_euler = Vector(position(*direction)).to_track_quat('-Z', 'Y').to_euler()
        light.color, light.energy = color, energy
        background.inputs['Color'].default_value = (*sky, 1)
        background.inputs['Strength'].default_value = strength
        bpy.ops.object.bake(type='DIFFUSE', uv_layer='Baked indirect')
        image.filepath_raw = str(destination / f'indirect-{minute}.png')
        image.file_format = 'PNG'
        image.save()
        bpy.data.images.remove(image)


if __name__ == '__main__':
    main(*(Path(arg).resolve() for arg in sys.argv[sys.argv.index('--')+1:]))
