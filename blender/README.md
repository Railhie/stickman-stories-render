# Blender — 2D characters, 3D background

Railhie's route (2026-12-22): flat 2D characters inside a real lit Blender
3D world. Three.js/Remotion stays for videos already built in that engine
(Milo/Moon, Cone). Blender is for richer sets, real lights, reflective
surfaces, and camera moves. Blender changes the renderer, never the niche
design: Milo/Moon look is the reference for What-If + 2D Stickman, straight
limbs, always-moving body/eyes, clean captions, frames first, approval,
then render.

## Works without the repo (local, slow)

Blender is already installed and connected on Luna's computer
(Blender 5.3.1, headless Cycles CPU, verified 2026-12-22). No repo, no
GitHub, and no account are needed to render check frames locally.
The catch is speed: one VM CPU core pool, so a 270x480 check still at
8 samples took about 9 seconds and a 540x960 still at 24 samples about
53 seconds. A 60s video is 1800 frames — locally that is many hours.
The repo route exists only to split frames across 6 parallel GitHub
Actions jobs. Local = check frames and short tests. Repo = long renders.

## Layout

- `scenes/demo_2d3d.py` — proof scene: flat 2D bean character plane on a
  sidewalk in front of lit 3D buildings, warm windows, lamp, moon;
  gentle bob/sway animation frames 1-90. Pipeline proof, not final art.
- `scenes/test_scene.py` — minimal smoke-test scene.
- `scripts/make_character.py` — draws the transparent 2D character PNG
  (system Python + Pillow, not Blender Python).
- `scripts/render_frames.py` — Cycles CPU render setup + frame range;
  run as the last `--python` script. Writes `frame_####.png`.
- `assets/` — generated character PNG lands here (not committed).

Local check frame:

```sh
python3 blender/scripts/make_character.py blender/assets/character2d.png
blender -b --factory-startup -noaudio \
  --python blender/scenes/demo_2d3d.py \
  --python blender/scripts/render_frames.py -- \
  --start 1 --end 1 --out-dir blender/out \
  --width 270 --height 480 --samples 8
```

## Cloud render (after the browser steps below)

Actions tab -> "Blender cloud render" -> Run workflow. Defaults render
one 540x960 still at 16 samples. For motion set end frame (90 = 3s at
30fps); frames split across 6 jobs, artifact `blender-render` holds the
PNG frames plus `blender-render.mp4` and a 1fps contact sheet.
CI installs Blender from apt (older than local 5.3.1); scripts use only
stable API (Cycles CPU, Principled BSDF "Emission Color"). Eevee is not
used: headless Eevee is untested locally and varies by version.
