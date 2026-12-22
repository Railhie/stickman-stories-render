#!/usr/bin/env python3
"""Draw the original flat 2D bean character as a transparent PNG (PIL).

Usage: python3 make_character.py [out.png]
Default out: blender/assets/character2d.png (relative to repo root / cwd).
Runs with system Python + Pillow, NOT inside Blender.
"""
import os
import sys


def make_character_png(path):
    from PIL import Image, ImageDraw

    W, H = 512, 768
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    ink = (24, 22, 34, 255)
    # straight stick legs + shoes
    d.line([(226, 560), (206, 700)], fill=ink, width=22)
    d.line([(286, 560), (306, 700)], fill=ink, width=22)
    d.rounded_rectangle([158, 692, 238, 728], 16, fill=(214, 64, 64, 255), outline=ink, width=8)
    d.rounded_rectangle([274, 692, 354, 728], 16, fill=(214, 64, 64, 255), outline=ink, width=8)
    # capsule body (teal hoodie)
    d.rounded_rectangle([176, 360, 336, 580], 70, fill=(18, 140, 150, 255), outline=ink, width=10)
    # straight arms
    d.line([(190, 410), (96, 520)], fill=ink, width=20)
    d.line([(322, 410), (416, 520)], fill=ink, width=20)
    d.ellipse([76, 500, 116, 540], fill=(255, 214, 170, 255), outline=ink, width=7)
    d.ellipse([396, 500, 436, 540], fill=(255, 214, 170, 255), outline=ink, width=7)
    # wide bean head
    d.rounded_rectangle([96, 70, 416, 380], 150, fill=(255, 214, 170, 255), outline=ink, width=12)
    # hair hugging crown
    d.pieslice([96, 40, 416, 300], 180, 360, fill=(38, 44, 92, 255), outline=ink, width=10)
    d.rectangle([96, 168, 416, 196], fill=(38, 44, 92, 255))
    # dot eyes, brows, smile, cheeks
    d.ellipse([186, 238, 214, 266], fill=ink)
    d.ellipse([298, 238, 326, 266], fill=ink)
    d.line([(180, 216), (222, 208)], fill=ink, width=9)
    d.line([(290, 208), (332, 216)], fill=ink, width=9)
    d.arc([216, 268, 296, 336], 15, 165, fill=ink, width=10)
    d.ellipse([140, 286, 196, 322], fill=(255, 150, 140, 160))
    d.ellipse([316, 286, 372, 322], fill=(255, 150, 140, 160))
    os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
    im.save(path)
    print("CHARACTER_PNG_DONE", path)


if __name__ == "__main__":
    make_character_png(sys.argv[1] if len(sys.argv) > 1 else "blender/assets/character2d.png")
