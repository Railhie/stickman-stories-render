"""Proof scene: flat 2D bean character plane in a lit Blender 3D street.

Run inside Blender headless, e.g.:
  blender -b --factory-startup -noaudio --python blender/scenes/demo_2d3d.py \
          --python blender/scripts/render_frames.py -- \
          --start 1 --end 1 --out-dir blender/out --width 540 --height 960 --samples 24

Character PNG path: env MUSE_CHAR_PNG, else blender/assets/character2d.png
(generate it first with blender/scripts/make_character.py).
Animation: character gentle bob/sway + lamp warmth pulse over frames 1-90,
so a frame-range render shows motion. Pipeline proof, not final art:
moon/lamp may sit outside the 9:16 framing.
"""
import bpy
import math
import os

char_png = os.environ.get("MUSE_CHAR_PNG", "blender/assets/character2d.png")

bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete()


def mat(name, rgb, rough=0.85, emit=None, emit_strength=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (*rgb, 1)
    bsdf.inputs["Roughness"].default_value = rough
    if emit:
        # "Emission Color" is the Blender 4.0+ input name (5.3 local, apt CI).
        bsdf.inputs["Emission Color"].default_value = (*emit, 1)
        bsdf.inputs["Emission Strength"].default_value = emit_strength
    return m


def box(name, loc, scale, material):
    bpy.ops.mesh.primitive_cube_add(location=loc)
    o = bpy.context.active_object
    o.name = name
    o.scale = scale
    bpy.ops.object.transform_apply(scale=True)
    o.data.materials.append(material)
    return o


# 3D street: ground, sidewalk, buildings with lit windows, lamp, moon
box("Ground", (0, 2, -0.05), (7, 7, 0.05), mat("Street", (0.10, 0.11, 0.16)))
box("Sidewalk", (0, -0.6, 0.03), (7, 1.1, 0.08), mat("Walk", (0.32, 0.30, 0.34)))
win = mat("WindowLit", (1, 0.72, 0.35), emit=(1, 0.62, 0.25), emit_strength=3.0)
dark = mat("WindowDark", (0.06, 0.09, 0.16), rough=0.3)
for i, (x, hgt, col) in enumerate([(-3.4, 5.2, (0.30, 0.16, 0.22)), (-1.15, 6.4, (0.16, 0.20, 0.34)),
                                   (1.15, 5.6, (0.34, 0.22, 0.14)), (3.4, 6.8, (0.18, 0.26, 0.30))]):
    box(f"Building{i}", (x, 3.2, hgt / 2), (1.05, 0.7, hgt / 2), mat(f"B{i}", col))
    for r in range(int(hgt // 1.1)):
        for c in (-0.5, 0.0, 0.5):
            lit = (r * 3 + int(c * 2) + i) % 3 != 0
            box(f"W{i}_{r}_{c}", (x + c, 2.48, 0.9 + r * 1.1), (0.17, 0.03, 0.26), win if lit else dark)

bpy.ops.mesh.primitive_cylinder_add(radius=0.05, depth=3.2, location=(2.1, 0.4, 1.6))
bpy.context.active_object.data.materials.append(mat("Pole", (0.08, 0.08, 0.10)))
bpy.ops.mesh.primitive_uv_sphere_add(radius=0.17, location=(2.1, 0.4, 3.3))
bpy.context.active_object.data.materials.append(
    mat("LampGlow", (1, 0.8, 0.45), emit=(1, 0.72, 0.35), emit_strength=6.0))
bpy.ops.object.light_add(type="POINT", location=(2.1, 0.2, 3.3))
lamp = bpy.context.active_object
lamp.data.energy = 60
lamp.data.color = (1, 0.75, 0.45)

bpy.ops.mesh.primitive_uv_sphere_add(radius=0.55, location=(-2.6, 6.5, 5.6))
bpy.context.active_object.data.materials.append(
    mat("Moon", (0.95, 0.96, 1.0), emit=(0.85, 0.9, 1.0), emit_strength=1.6))
bpy.ops.object.light_add(type="SUN", location=(-4, -3, 8),
                         rotation=(math.radians(50), 0, math.radians(-30)))
bpy.context.active_object.data.energy = 1.2
bpy.context.active_object.data.color = (0.75, 0.82, 1.0)

# 2D character: camera-facing transparent plane standing on the sidewalk
img = bpy.data.images.load(os.path.abspath(char_png))
cm = bpy.data.materials.new("Char2D")
cm.use_nodes = True
nodes, links = cm.node_tree.nodes, cm.node_tree.links
tex = nodes.new("ShaderNodeTexImage")
tex.image = img
bsdf = nodes["Principled BSDF"]
bsdf.inputs["Roughness"].default_value = 1.0
links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
links.new(tex.outputs["Alpha"], bsdf.inputs["Alpha"])
bpy.ops.mesh.primitive_plane_add(size=1, location=(0, -0.4, 1.15),
                                 rotation=(math.radians(90), 0, 0))
char = bpy.context.active_object
char.name = "Character2D"
char.scale = (1.55, 2.3, 1)
bpy.ops.object.transform_apply(scale=True)
char.data.materials.append(cm)

# soft contact shadow disc under the character
bpy.ops.mesh.primitive_circle_add(radius=0.62, fill_type="NGON", location=(0, -0.4, 0.12))
sh = bpy.context.active_object
sh.scale = (1.25, 0.42, 1)
sh.data.materials.append(mat("Shadow", (0.02, 0.02, 0.04)))

world = bpy.data.worlds["World"]
world.use_nodes = True
world.node_tree.nodes["Background"].inputs[0].default_value = (0.015, 0.03, 0.09, 1)
world.node_tree.nodes["Background"].inputs[1].default_value = 1.0

bpy.ops.object.camera_add(location=(0, -7.6, 2.5), rotation=(math.radians(84), 0, 0))
bpy.context.scene.camera = bpy.context.active_object
bpy.context.active_object.data.lens = 42

# --- simple always-moving animation, frames 1-90 (3s at 30fps) ---
scene = bpy.context.scene
scene.frame_start, scene.frame_end = 1, 90
scene.render.fps = 30
for frame, x, z in [(1, 0.0, 1.15), (23, 0.10, 1.22), (45, 0.0, 1.15),
                    (68, -0.10, 1.22), (90, 0.0, 1.15)]:
    char.location = (x, -0.4, z)
    char.keyframe_insert(data_path="location", frame=frame)
for frame, energy in [(1, 60), (45, 78), (90, 60)]:
    lamp.data.energy = energy
    lamp.data.keyframe_insert(data_path="energy", frame=frame)

print("MUSE_DEMO_SCENE_DONE")
