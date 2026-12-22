"""Minimal headless smoke-test scene (cube on ground, sun, camera).

Use with blender/scripts/render_frames.py --start 1 --end 1 for a fast
'does Blender run here at all' check, locally or in CI.
"""
import bpy
import math

bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete()

bpy.ops.mesh.primitive_plane_add(size=20, location=(0, 0, 0))
ground = bpy.context.active_object
mat = bpy.data.materials.new("Ground")
mat.use_nodes = True
mat.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (0.05, 0.35, 0.4, 1)
ground.data.materials.append(mat)

bpy.ops.mesh.primitive_cube_add(size=2, location=(0, 0, 1))
cube = bpy.context.active_object
mat2 = bpy.data.materials.new("Cube")
mat2.use_nodes = True
mat2.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (1, 0.55, 0.1, 1)
cube.data.materials.append(mat2)

bpy.ops.object.light_add(type="SUN", location=(5, -5, 10))
bpy.context.active_object.data.energy = 5

bpy.ops.object.camera_add(location=(6, -8, 5),
                          rotation=(math.radians(62), 0, math.radians(37)))
bpy.context.scene.camera = bpy.context.active_object

world = bpy.data.worlds["World"]
world.use_nodes = True
world.node_tree.nodes["Background"].inputs[0].default_value = (0.02, 0.05, 0.12, 1)
world.node_tree.nodes["Background"].inputs[1].default_value = 1.0

print("MUSE_TEST_SCENE_DONE")
