"""Render setup + frame range. Run as the LAST --python script in Blender.

  blender -b --factory-startup -noaudio --python <scene.py> \
          --python blender/scripts/render_frames.py -- \
          --start 1 --end 90 --out-dir blender/out \
          --width 540 --height 960 --samples 24

Writes frame_####.png into --out-dir. Cycles CPU only (Eevee headless is
untested on the local VM and varies by CI Blender version).
"""
import argparse
import os
import sys

import bpy

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
ap = argparse.ArgumentParser()
ap.add_argument("--start", type=int, default=1)
ap.add_argument("--end", type=int, default=1)
ap.add_argument("--out-dir", default="blender/out")
ap.add_argument("--width", type=int, default=540)
ap.add_argument("--height", type=int, default=960)
ap.add_argument("--samples", type=int, default=24)
ap.add_argument("--fps", type=int, default=30)
a = ap.parse_args(argv)

out_dir = os.path.abspath(a.out_dir)
os.makedirs(out_dir, exist_ok=True)

s = bpy.context.scene
s.render.engine = "CYCLES"
s.cycles.device = "CPU"
s.cycles.samples = a.samples
s.cycles.use_denoising = True
s.render.resolution_x, s.render.resolution_y = a.width, a.height
s.render.resolution_percentage = 100
s.render.fps = a.fps
s.render.image_settings.file_format = "PNG"
s.frame_start, s.frame_end = a.start, a.end
s.render.filepath = os.path.join(out_dir, "frame_")
print(f"MUSE_RENDER_RANGE {a.start}-{a.end} {a.width}x{a.height} samples={a.samples} -> {out_dir}")
bpy.ops.render.render(animation=True)
print("MUSE_RENDER_DONE", out_dir)
