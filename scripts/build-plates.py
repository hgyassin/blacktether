"""Build background plates + heuristic depth maps for the cinematic canyon backdrop.

Usage: python3 -I scripts/build-plates.py <hero_src.jpg> <ground_src.jpg> <out_dir>

hero  : high-res red-sandstone canyon looking up to the sky (Sections 1-2)
ground: dark canyon with sunlit sandy floor (Sections 3-4)

Depth heuristic (no ML model available): near canyon walls show high local
contrast, saturation and deep shadows; far walls are hazy and bright; the sky
is farthest. The result is blurred heavily so parallax never tears edges.
Output depth: white = near, black = far.
"""
import sys
import numpy as np
from PIL import Image, ImageFilter, ImageOps

hero_src, ground_src, out = sys.argv[1], sys.argv[2], sys.argv[3]


def blur(a, r):
    im = Image.fromarray(np.clip(a * 255, 0, 255).astype(np.uint8))
    return np.asarray(im.filter(ImageFilter.GaussianBlur(r)), dtype=np.float32) / 255.0


def depth_map(img: Image.Image, width=512):
    small = img.resize((width, round(img.height * width / img.width)), Image.LANCZOS)
    rgb = np.asarray(small, dtype=np.float32) / 255.0
    lum = rgb @ np.array([0.2126, 0.7152, 0.0722], dtype=np.float32)
    mx, mn = rgb.max(-1), rgb.min(-1)
    sat = (mx - mn) / (mx + 1e-4)
    r = width * 0.012
    m = blur(lum, r)
    std = np.sqrt(np.clip(blur(lum * lum, r) - m * m, 0, 1))
    std = std / (np.percentile(std, 98) + 1e-4)
    # sky: bright, low saturation, bluish
    sky = np.clip((lum - 0.62) * 4, 0, 1) * np.clip((0.35 - sat) * 4, 0, 1)
    sky = np.maximum(sky, np.clip((rgb[..., 2] - rgb[..., 0] + 0.02) * 6, 0, 1) * np.clip((lum - 0.45) * 3, 0, 1))
    shadow = np.clip((0.35 - m) * 2.5, 0, 1)
    near = 0.45 * np.clip(std, 0, 1) + 0.3 * np.clip(sat * 1.6, 0, 1) + 0.25 * shadow
    near = blur(np.clip(near, 0, 1), width * 0.03)
    near = near * (1 - blur(sky, width * 0.01))
    # the corridor recedes toward the sky gap: columns under the sky are far,
    # and the lower part of the frame (canyon floor) comes back toward camera
    h, w = lum.shape
    xs = np.linspace(0, 1, w, dtype=np.float32)[None, :]
    ys = np.linspace(0, 1, h, dtype=np.float32)[:, None]
    cx = float((sky * xs).sum() / (sky.sum() + 1e-4)) if sky.sum() > 10 else 0.5
    corridor = np.exp(-((xs - cx) / 0.17) ** 2) * np.clip(1.15 - ys, 0, 1) ** 0.8
    floor = np.clip((ys - 0.78) / 0.22, 0, 1) ** 1.5
    near = np.clip(near - 0.55 * corridor + 0.6 * floor, 0, 1)
    near = (near - near.min()) / (near.max() - near.min() + 1e-4)
    near = blur(near, width * 0.02)
    return Image.fromarray((np.clip(near, 0, 1) * 255).astype(np.uint8), 'L')


def emit(src, name, widths):
    img = ImageOps.exif_transpose(Image.open(src)).convert('RGB')
    for w in widths:
        w2 = min(w, img.width)
        h2 = round(img.height * w2 / img.width)
        im = img.resize((w2, h2), Image.LANCZOS)
        if w2 < img.width:
            im = im.filter(ImageFilter.UnsharpMask(radius=1.2, percent=40, threshold=2))
        im.save(f'{out}/{name}-{w}.webp', 'WEBP', quality=82, method=6)
        im.save(f'{out}/{name}-{w}.jpg', 'JPEG', quality=84, optimize=True, progressive=True)
    depth_map(img).save(f'{out}/{name}-depth.png', optimize=True)


emit(hero_src, 'hero', [1024, 1600, 2560])
emit(ground_src, 'ground', [1024, 1600])
print('ok')
