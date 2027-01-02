#!/usr/bin/env python3
"""Cut-out puppet proof for GROK-9 and the Chaos Goblin.

Parts are cropped from the canon turnaround sheets. The head sprite is the
canon crop itself: it is translated in whole pixels and never rotated,
rescaled, or regenerated. Far limbs are a second instance of the one limb
the profile actually shows.

This script only writes artifacts/rig-proof/. It does not touch the game.
"""

from __future__ import annotations

import json
import math
from dataclasses import dataclass, field
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage

ROOT = Path(__file__).resolve().parents[2]
OUT = Path(__file__).resolve().parent
FONT = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 22)
FONT_SM = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 16)
FONT_LG = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 28)

# Positive pose angles are clockwise on screen (y grows downward), which
# matches scipy.ndimage.rotate(..., axes=(1, 0)) in the self-test below.


def load_rgb(path: Path) -> np.ndarray:
    return np.asarray(Image.open(path).convert("RGB"))


def raster_poly(h: int, w: int, pts: list[tuple[int, int]]) -> np.ndarray:
    im = Image.new("L", (w, h), 0)
    ImageDraw.Draw(im).polygon([(int(x), int(y)) for x, y in pts], fill=255)
    return np.asarray(im) > 0


def to_premul(img: np.ndarray) -> np.ndarray:
    a = img[:, :, 3:4].astype(np.float32) / 255.0
    rgb = img[:, :, :3].astype(np.float32) * a
    return np.dstack([rgb, img[:, :, 3].astype(np.float32)])


def from_premul(p: np.ndarray) -> np.ndarray:
    a = p[:, :, 3]
    rgb = np.zeros(p.shape[:2] + (3,), np.float32)
    m = a > 1.0
    rgb[m] = p[:, :, :3][m] / (a[m, None] / 255.0)
    out = np.zeros(p.shape, np.uint8)
    out[:, :, :3] = np.clip(np.rint(rgb), 0, 255).astype(np.uint8)
    aa = np.clip(np.rint(a), 0, 255).astype(np.uint8)
    # Hard matte. Soft bilinear edges were the light halo.
    aa[a < 170] = 0
    aa[a >= 170] = 255
    out[:, :, 3] = aa
    return out


def rotate_image(img: np.ndarray, angle_deg: float, pivot: tuple[float, float], order: int) -> tuple[np.ndarray, tuple[float, float]]:
    """Rotate around pivot. order 0 keeps source colors; order 1 is bilinear premul."""
    if abs(angle_deg) < 0.05:
        return img, (float(pivot[0]), float(pivot[1]))
    h, w = img.shape[:2]
    px, py = float(pivot[0]), float(pivot[1])
    pad_l = int(np.ceil(max(0.0, (w - 1 - px) - px)))
    pad_r = int(np.ceil(max(0.0, px - (w - 1 - px))))
    pad_u = int(np.ceil(max(0.0, (h - 1 - py) - py)))
    pad_d = int(np.ceil(max(0.0, py - (h - 1 - py))))
    src = to_premul(img) if order > 0 else img.astype(np.float32)
    canvas = np.zeros((h + pad_u + pad_d, w + pad_l + pad_r, 4), np.float32)
    canvas[pad_u : pad_u + h, pad_l : pad_l + w] = src
    # scipy's positive angle is counter-clockwise on screen. Pose angles are
    # clockwise (y down), matching rot_vec, so the image rotation is negated.
    rot = ndimage.rotate(canvas, -angle_deg, axes=(1, 0), reshape=True, order=order, mode="constant", cval=0.0, prefilter=False)
    new_pivot = ((rot.shape[1] - 1) / 2.0, (rot.shape[0] - 1) / 2.0)
    if order > 0:
        out = from_premul(rot)
    else:
        out = np.clip(np.rint(rot), 0, 255).astype(np.uint8)
        out[:, :, 3][out[:, :, 3] < 128] = 0
        out[:, :, 3][out[:, :, 3] >= 128] = 255
    return out, new_pivot


def rot_vec(v: np.ndarray, angle_deg: float) -> np.ndarray:
    a = np.deg2rad(angle_deg)
    c, s = np.cos(a), np.sin(a)
    return np.array([c * v[0] - s * v[1], s * v[0] + c * v[1]], np.float64)


def selftest_rotate() -> None:
    img = np.zeros((41, 61, 4), np.uint8)
    img[10, 15] = (255, 0, 0, 255)
    img[20, 15] = (0, 255, 0, 255)  # straight below the pivot
    rot, piv = rotate_image(img, 90, (15, 10), order=0)
    y, x = int(round(piv[1])), int(round(piv[0]))
    if rot[y, x, 0] < 250:
        raise RuntimeError(f"pivot pixel drifted to {list(zip(*np.where(rot[:,:,0] > 200)))} pivot {piv}")
    # Clockwise 90°: the pixel below the pivot moves to the left of it.
    greens = np.argwhere(rot[:, :, 1] > 200)
    if len(greens) != 1:
        raise RuntimeError(f"green pixel split {greens}")
    gy, gx = int(greens[0, 0]), int(greens[0, 1])
    if gx > x - 5 or abs(gy - y) > 2:
        raise RuntimeError(f"expected clockwise rotation, green landed at {(gx, gy)} pivot {(x, y)}")


def src_over(dst: np.ndarray, src: np.ndarray, x: int, y: int) -> None:
    sh, sw = src.shape[:2]
    dh, dw = dst.shape[:2]
    x0, y0 = max(0, x), max(0, y)
    x1, y1 = min(dw, x + sw), min(dh, y + sh)
    if x0 >= x1 or y0 >= y1:
        return
    sx0, sy0 = x0 - x, y0 - y
    cut = src[sy0 : sy0 + (y1 - y0), sx0 : sx0 + (x1 - x0)]
    a = cut[:, :, 3:4].astype(np.float32) / 255.0
    base = dst[y0:y1, x0:x1]
    ba = base[:, :, 3:4].astype(np.float32) / 255.0
    out_a = a + ba * (1.0 - a)
    prem_s = cut[:, :, :3].astype(np.float32) * a
    prem_d = base[:, :, :3].astype(np.float32) * ba
    prem = prem_s + prem_d * (1.0 - a)
    rgb = np.zeros_like(prem)
    m = out_a[..., 0] > 1e-4
    rgb[m] = prem[m] / out_a[m]
    base[:, :, :3] = np.clip(np.rint(rgb), 0, 255).astype(np.uint8)
    base[:, :, 3] = np.clip(np.rint(out_a[..., 0] * 255), 0, 255).astype(np.uint8)


def paste_exact(dst: np.ndarray, src: np.ndarray, x: int, y: int) -> None:
    """Replace destination pixels where the source is fully opaque. Partial edge uses src-over."""
    sh, sw = src.shape[:2]
    dh, dw = dst.shape[:2]
    x0, y0 = max(0, x), max(0, y)
    x1, y1 = min(dw, x + sw), min(dh, y + sh)
    if x0 >= x1 or y0 >= y1:
        return
    sx0, sy0 = x0 - x, y0 - y
    cut = src[sy0 : sy0 + (y1 - y0), sx0 : sx0 + (x1 - x0)]
    solid = cut[:, :, 3] == 255
    base = dst[y0:y1, x0:x1]
    base[solid] = cut[solid]
    soft = (cut[:, :, 3] > 0) & ~solid
    if soft.any():
        tmp = base.copy()
        src_over(dst, np.where(soft[:, :, None], cut, 0), x0, y0)
        # src_over wrote the whole rect; restore pixels that were not soft
        wrote = dst[y0:y1, x0:x1]
        wrote[~soft] = tmp[~soft]


def neutral_fill(color: np.ndarray, known: np.ndarray, need: np.ndarray) -> np.ndarray:
    """Fill hidden pixels from nearby canon pixels, skipping neon accents.

    Nearest-neighbor from a magenta stripe or a cyan pant stripe smears that
    accent across the hole. Prefer low-chroma pixels (armor white, black
    cloth) when one is close.
    """
    if not need.any():
        out = np.zeros_like(color)
        out[known] = color[known]
        return out
    chroma = color.max(2).astype(np.int16) - color.min(2).astype(np.int16)
    neutral = known & (chroma < 48)
    out = np.zeros_like(color)
    out[known] = color[known]
    if neutral.any():
        dist = ndimage.distance_transform_edt(~neutral)
        use_n = need & (dist <= 36)
        if use_n.any():
            filled = nn_fill(color, neutral, use_n)
            out[use_n] = filled[use_n]
        use_any = need & ~use_n
    else:
        use_any = need
    if use_any.any() and known.any():
        filled = nn_fill(color, known, use_any)
        out[use_any] = filled[use_any]
    return out


def boundary_pivot(a: np.ndarray, b: np.ndarray, fallback: tuple[int, int]) -> tuple[int, int]:
    """Point where two parts meet, so the hinge sits on the real cut."""
    if not a.any() or not b.any():
        return fallback
    da = ndimage.distance_transform_edt(~a)
    db = ndimage.distance_transform_edt(~b)
    band = (da <= 4) & (db <= 4)
    ys, xs = np.where(band)
    if len(xs) < 12:
        return fallback
    return int(np.median(xs)), int(np.median(ys))


def nn_fill(color: np.ndarray, known: np.ndarray, need: np.ndarray) -> np.ndarray:
    out = np.zeros_like(color)
    out[known] = color[known]
    if not need.any() or not known.any():
        return out
    _, (iy, ix) = ndimage.distance_transform_edt(~known, return_indices=True)
    out[need] = color[iy[need], ix[need]]
    return out


def bbox_alpha(img: np.ndarray, thresh: int = 12) -> tuple[int, int, int, int] | None:
    ys, xs = np.where(img[:, :, 3] > thresh)
    if len(xs) == 0:
        return None
    return int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1


def is_studio_chroma(r: np.ndarray, g: np.ndarray, b: np.ndarray, a: np.ndarray) -> np.ndarray:
    key = a < 10
    key |= (g > 220) & (r < 50) & (b < 50)
    key |= (r > 190) & (b > 170) & (g < 110)
    key |= (r > 140) & (g < 90) & (b > 70) & (r - g > 70) & (b - g > 30)
    return key


def chroma_key(img: np.ndarray) -> np.ndarray:
    r, g, b, a = [img[:, :, i].astype(np.int16) for i in range(4)]
    out = img.copy()
    key = is_studio_chroma(r, g, b, a)
    out[key, 3] = 0
    return out


def engine_slot(cell: np.ndarray, dw: int = 84, dh: int = 86) -> np.ndarray:
    """Match prepHeroSheet tight crop + drawSpriteSheet for one already-isolated frame."""
    box = bbox_alpha(cell, 12)
    slot = np.zeros((dh, dw, 4), np.uint8)
    if box is None:
        return slot
    x0, y0, x1, y1 = box
    cw, ch = x1 - x0, y1 - y0
    pad_x = max(2, int(round(cw * 0.08)))
    pad_y = max(2, int(round(ch * 0.06)))
    x0 = max(0, x0 - pad_x)
    y0 = max(0, y0 - pad_y)
    x1 = min(cell.shape[1], x1 + pad_x)
    y1 = min(cell.shape[0], y1 + pad_y)
    crop = cell[y0:y1, x0:x1]
    sw, sh = crop.shape[1], crop.shape[0]
    scale = min(dw / sw, dh / sh)
    out_w = max(1, int(round(sw * scale)))
    out_h = max(1, int(round(sh * scale)))
    resized = np.asarray(Image.fromarray(crop).resize((out_w, out_h), Image.Resampling.NEAREST))
    ox = (dw - out_w) // 2
    oy = dh - out_h
    slot[oy : oy + out_h, ox : ox + out_w] = resized
    return slot


def text_size(draw: ImageDraw.ImageDraw, text: str, font: ImageFont.ImageFont) -> tuple[int, int]:
    box = draw.textbbox((0, 0), text, font=font)
    return box[2] - box[0], box[3] - box[1]


# ---------------------------------------------------------------------------
# Canon extraction
# ---------------------------------------------------------------------------

def grok_crop() -> tuple[np.ndarray, np.ndarray]:
    a = load_rgb(ROOT / "canon/grok-9/grok-9-turnaround-v02.png")
    r, g, b = [a[:, :, i].astype(np.int16) for i in range(3)]
    guide_rows = (180, 280, 395, 490, 819, 1209, 1680)
    guide = (np.abs(r - 0) < 18) & (np.abs(g - 150) < 22) & (np.abs(b - 200) < 22)
    painted = a.copy()
    ys, xs = np.where(guide)
    for y, x in zip(ys.tolist(), xs.tolist()):
        if not any(abs(y - gy) <= 2 for gy in guide_rows):
            continue
        for dy in (4, -4, 5, -5, 6, -6, 8, -8):
            yy = y + dy
            if 0 <= yy < a.shape[0] and not guide[yy, x]:
                painted[y, x] = painted[yy, x]
                break
    crop = painted[170:1690, 1410:1690].copy()
    dist = np.abs(crop.astype(np.int16) - 232).sum(2)
    mask = dist > 10
    mask = ndimage.binary_fill_holes(mask)
    lab, n = ndimage.label(mask)
    if n:
        counts = np.bincount(lab.ravel())
        drop = np.where(counts < 40)[0]
        drop = drop[drop != 0]
        if len(drop):
            mask[np.isin(lab, drop)] = False
    return crop, mask


def goblin_crop() -> tuple[np.ndarray, np.ndarray]:
    a = load_rgb(ROOT / "canon/goblin/chaos-goblin-360-turnaround.jpg")
    # Bottom-right profile. Both right-column profiles face left; this is the
    # lower one. Measured tight box: full-image origin (1372, 935), 172×746.
    crop = a[935:1681, 1372:1544].copy()
    r, g, b = [crop[:, :, i].astype(np.int16) for i in range(3)]
    bg = (r > 248) & (g > 248) & (b > 248)
    mask = ~bg
    mask = ndimage.binary_fill_holes(mask)
    lab, n = ndimage.label(mask)
    if n:
        counts = np.bincount(lab.ravel())
        drop = np.where(counts < 12)[0]
        drop = drop[drop != 0]
        if len(drop):
            mask[np.isin(lab, drop)] = False
    return crop, mask


def soft_alpha(crop: np.ndarray, won: np.ndarray, bg_dist_limit: float) -> np.ndarray:
    """Straight RGBA. Interior RGB is untouched canon. Edge alpha follows the bg cut."""
    dist = np.abs(crop.astype(np.int16) - np.array(bg_dist_limit)).sum(2) if False else None
    del dist
    rgba = np.zeros(crop.shape[:2] + (4,), np.uint8)
    rgba[:, :, :3] = crop
    # Include a 1px fringe so the cut is not a hard stair on the silhouette,
    # but only where the fringe is still clearly not background.
    fringe = ndimage.binary_dilation(won, iterations=1) & ~won
    alpha = np.zeros(won.shape, np.uint8)
    alpha[won] = 255
    alpha[fringe] = 180
    rgba[:, :, 3] = alpha
    return rgba


@dataclass
class Part:
    name: str
    sprite: np.ndarray  # RGBA, canon RGB where opaque
    pivot: tuple[float, float]
    rest: tuple[float, float]  # pivot in crop space
    z: int


@dataclass
class Rig:
    name: str
    crop: np.ndarray
    mask: np.ndarray
    parts: dict[str, Part]
    discs: dict[str, tuple[int, int, int]]  # joint name -> rgb
    disc_radius: dict[str, int]
    heal: bool
    heal_radius: int
    forward_sign: int  # +1 if positive thigh angle swings the foot toward the face
    use_forearm: bool = True
    notes: list[str] = field(default_factory=list)


def drop_light_fringe(img: np.ndarray) -> np.ndarray:
    """Clear the light anti-aliased rim. Interior opaque pixels stay put."""
    out = img.copy()
    opaque = out[:, :, 3] == 255
    if opaque.sum() < 40:
        return out
    interior = ndimage.binary_erosion(opaque, iterations=2)
    if interior.sum() < 20:
        interior = ndimage.binary_erosion(opaque, iterations=1)
    if not interior.any():
        return out
    edge = opaque & ~interior
    _, (iy, ix) = ndimage.distance_transform_edt(~interior, return_indices=True)
    rgb = out[:, :, :3].astype(np.int16)
    src = rgb[iy, ix]
    lighter = edge & (rgb.sum(2) > src.sum(2) + 45)
    out[:, :, 3][lighter] = 0
    return out


def build_sprites(
    crop: np.ndarray,
    won: dict[str, np.ndarray],
    regions: dict[str, np.ndarray],
    pivots: dict[str, tuple[int, int]],
    order: list[str],
    caps: dict[str, list[tuple[int, int, int]]],
) -> dict[str, Part]:
    body = np.zeros(crop.shape[:2], bool)
    for m in won.values():
        body |= m
    body = ndimage.binary_dilation(body, iterations=2)
    parts: dict[str, Part] = {}
    h, w = crop.shape[:2]
    yy, xx = np.ogrid[:h, :w]
    for i, name in enumerate(order):
        known = won[name]
        if name != "head" and not known.any():
            sprite = np.zeros((2, 2, 4), np.uint8)
            px, py = pivots[name]
            parts[name] = Part(name, sprite, (0.0, 0.0), (float(px), float(py)), i)
            continue
        # Reconstruct pixels this part owns geometrically but a higher part covered.
        need = regions[name] & ~known
        # The head stays a straight canon crop: no borrowed fill.
        if name == "head":
            filled = np.zeros_like(crop)
            filled[known] = crop[known]
            need = np.zeros_like(known)
        else:
            filled = neutral_fill(crop, known, need)
        rgba = np.zeros(crop.shape[:2] + (4,), np.uint8)
        rgba[:, :, :3] = filled
        alpha = np.zeros(crop.shape[:2], np.uint8)
        alpha[known] = 255
        # Occlusion fill is solid so a swung limb does not leave a hole.
        alpha[need] = 255
        # A few pixels of joint overlap, feathered, taken from the canon crop.
        if name != "head":
            overlap = ndimage.binary_dilation(known, iterations=2) & ~known & ~need
            body = np.zeros(crop.shape[:2], bool)
            for m in won.values():
                body |= m
            overlap &= body
            # Solid overlap only. A faded edge composites as a light rim.
            alpha[overlap] = 255
            rgba[:, :, :3][overlap] = crop[overlap]
        rgba[:, :, 3] = alpha
        # Extend this part's own colors into a disc at each hinge so the
        # two sides of a bend still meet. Sampled from this part only, so a
        # hand that happens to cover the hip is not copied onto the thigh.
        for cx, cy, rad in caps.get(name, []):
            if name == "head" or rad <= 0:
                continue
            disc = (xx - cx) ** 2 + (yy - cy) ** 2 <= rad * rad
            near = ndimage.binary_dilation(known, iterations=int(rad))
            sel = disc & near & (rgba[:, :, 3] < 250)
            if sel.any() and known.any():
                grown = neutral_fill(crop, known, sel)
                rgba[sel, :3] = grown[sel]
                rgba[sel, 3] = 255
        alpha = rgba[:, :, 3]
        ys, xs = np.where(alpha > 0)
        if len(xs) == 0:
            raise RuntimeError(f"part {name} is empty")
        y0, y1 = int(ys.min()), int(ys.max()) + 1
        x0, x1 = int(xs.min()), int(xs.max()) + 1
        sprite = rgba[y0:y1, x0:x1].copy()
        if name == "head":
            sprite = drop_light_fringe(sprite)
        px, py = pivots[name]
        parts[name] = Part(name, sprite, (px - x0, py - y0), (float(px), float(py)), i)
    return parts


def band_center(mask: np.ndarray, lo: float, hi: float, fallback: tuple[int, int]) -> tuple[int, int]:
    """Interior median of a vertical slice of a part. Avoids the silhouette edge."""
    ys, xs = np.where(mask)
    if len(xs) < 8:
        return fallback
    y0, y1 = int(ys.min()), int(ys.max())
    span = max(1, y1 - y0)
    a = y0 + int(span * lo)
    b = y0 + int(span * hi)
    sel = (ys >= a) & (ys <= b)
    if int(sel.sum()) < 8:
        return fallback
    return int(np.median(xs[sel])), int(np.median(ys[sel]))


def row_center(body: np.ndarray, mask: np.ndarray, frac: float, fallback: tuple[int, int]) -> tuple[int, int]:
    """Center of the full body on a row through `mask`, so a covered socket still hinges in the middle."""
    ys = np.where(mask)[0]
    if len(ys) < 8:
        return fallback
    y = int(np.quantile(ys, frac))
    y = int(np.clip(y, 0, body.shape[0] - 1))
    xs = np.where(body[y])[0]
    if len(xs) < 4:
        return fallback
    return int(np.median(xs)), y


def hinge_pivots(won: dict[str, np.ndarray], fallback: dict[str, tuple[int, int]], radii: dict[str, int]):
    pivots = dict(fallback)
    body = np.zeros_like(next(iter(won.values())))
    for part in won.values():
        body |= part
    pivots["head"] = band_center(won["head"], 0.82, 1.0, fallback["head"])
    hip = row_center(body, won["thigh"], 0.08, fallback["thigh"])
    pivots["torso"] = hip
    pivots["thigh"] = hip
    pivots["upper"] = band_center(won["upper"], 0.05, 0.3, fallback["upper"])
    pivots["fore"] = band_center(won["fore"], 0.0, 0.28, fallback["fore"])
    pivots["hand"] = band_center(won["hand"], 0.0, 0.25, fallback["hand"])
    pivots["shin"] = row_center(body, won["shin"], 0.06, fallback["shin"])
    # Ankle is the top of the boot, not a point up in the calf. Rotating the
    # boot around a mid-shin pivot is what threw the sole off the leg.
    pivots["foot"] = band_center(won["foot"], 0.0, 0.16, fallback["foot"])
    caps = {
        "torso": [(*pivots["torso"], radii["hip"]), (*pivots["upper"], radii["shoulder"])],
        "upper": [(*pivots["upper"], radii["shoulder"]), (*pivots["fore"], radii["elbow"])],
        "fore": [(*pivots["fore"], radii["elbow"]), (*pivots["hand"], radii["wrist"])],
        "hand": [(*pivots["hand"], radii["wrist"])],
        "thigh": [(*pivots["thigh"], radii["hip"]), (*pivots["shin"], radii["knee"])],
        "shin": [(*pivots["shin"], radii["knee"]), (*pivots["foot"], radii["ankle"])],
        "foot": [(*pivots["foot"], radii["ankle"])],
    }
    return pivots, caps


def sample_disc(crop: np.ndarray, xy: tuple[int, int], rad: int = 5) -> tuple[int, int, int]:
    x, y = xy
    y0, y1 = max(0, y - rad), min(crop.shape[0], y + rad + 1)
    x0, x1 = max(0, x - rad), min(crop.shape[1], x + rad + 1)
    patch = crop[y0:y1, x0:x1].reshape(-1, 3)
    med = np.median(patch, axis=0)
    return int(med[0]), int(med[1]), int(med[2])


def make_grok() -> Rig:
    crop, mask = grok_crop()
    h, w = mask.shape
    ys = np.arange(h)[:, None]
    xs = np.arange(w)[None, :]
    upper = raster_poly(h, w, [(145, 370), (258, 350), (252, 530), (178, 578), (138, 500), (146, 400)])
    fore = raster_poly(h, w, [(118, 525), (220, 540), (208, 755), (128, 800), (96, 720), (108, 590)])
    hand = raster_poly(h, w, [(86, 745), (188, 732), (198, 885), (148, 945), (92, 930), (78, 820)])
    upper &= (ys > 340) & (ys < 600) & (xs > 120)
    fore &= (ys > 510) & (ys < 820) & (xs > 90)
    hand &= (ys > 720) & (ys < 970) & (xs > 70)
    regions = {
        "head": mask & (ys < 308),
        "torso": mask & (ys >= 275) & (ys < 830),
        "thigh": mask & (ys >= 700) & (ys < 1125),
        "shin": mask & (ys >= 1000) & (ys < 1435),
        "foot": mask & (ys >= 1310),
        "upper": mask & upper,
        "fore": mask & fore,
        "hand": mask & hand,
    }
    priority = ["hand", "fore", "upper", "head", "foot", "shin", "thigh", "torso"]
    won: dict[str, np.ndarray] = {}
    claimed = np.zeros_like(mask)
    for name in priority:
        won[name] = regions[name] & ~claimed
        claimed |= won[name]
    left = mask & ~claimed
    won["torso"] |= left & (ys < 1040)
    won["shin"] |= left & (ys >= 1040) & (ys < 1360)
    won["foot"] |= left & (ys >= 1360)
    pivots, caps = hinge_pivots(won, {
        "head": (160, 292),
        "torso": (155, 760),
        "upper": (185, 400),
        "fore": (190, 548),
        "hand": (165, 750),
        "thigh": (155, 760),
        "shin": (172, 1045),
        "foot": (175, 1385),
    }, {"hip": 42, "knee": 40, "ankle": 28, "shoulder": 18, "elbow": 18, "wrist": 14})
    print("  grok pivots", pivots)
    parts = build_sprites(crop, won, regions, pivots, priority, caps)
    # Head must stay a pure crop: no occlusion fill, no borrowed pixels.
    head = parts["head"]
    hy0 = int(round(head.rest[1] - head.pivot[1]))
    hx0 = int(round(head.rest[0] - head.pivot[0]))
    sprite = head.sprite
    src = crop[hy0 : hy0 + sprite.shape[0], hx0 : hx0 + sprite.shape[1]]
    solid = sprite[:, :, 3] == 255
    if src.shape == sprite.shape[:2] + (3,) or src.shape[:2] == sprite.shape[:2]:
        bad = solid & np.any(sprite[:, :, :3] != src, axis=2)
        if bad.any():
            sprite[:, :, :3][solid] = src[solid]
    discs = {
        "shoulder": sample_disc(crop, pivots["upper"]),
        "elbow": sample_disc(crop, pivots["fore"]),
        "wrist": sample_disc(crop, pivots["hand"]),
        "hip": sample_disc(crop, pivots["thigh"]),
        "knee": sample_disc(crop, pivots["shin"]),
        "ankle": sample_disc(crop, pivots["foot"]),
    }
    rig = Rig(
        name="grok-9",
        crop=crop,
        mask=mask,
        parts=parts,
        discs=discs,
        disc_radius={"shoulder": 28, "elbow": 24, "wrist": 16, "hip": 46, "knee": 48, "ankle": 36},
        heal=True,
        heal_radius=8,
        forward_sign=-1,  # face is toward -x before the delivery mirror
        notes=[
            "Profile on the turnaround faces left. Delivery frames are a horizontal mirror so the sheet faces right.",
            "The profile shows one arm and one leg. The far pair is that same crop, drawn behind.",
            "Chest wordmark and sine-wave sit on the front plate, which this profile does not show. They were not invented onto the side.",
        ],
    )
    rig.won = won  # type: ignore[attr-defined]
    return rig


def make_goblin() -> Rig:
    crop, mask = goblin_crop()
    h, w = mask.shape
    ys = np.arange(h)[:, None]
    xs = np.arange(w)[None, :]
    r, g, b = [crop[:, :, i].astype(np.int16) for i in range(3)]
    hood = (ys > 168) & (xs > 108) & (r < 95) & (g < 85) & (b < 140)
    # Sleeve only. A wide polygon here steals a rectangle of jacket and it
    # swings off as a block.
    upper = raster_poly(h, w, [(108, 214), (171, 198), (170, 392), (112, 400), (98, 300)])
    fore = raster_poly(h, w, [(78, 368), (132, 358), (128, 418), (72, 428)])
    hand = raster_poly(h, w, [(46, 400), (118, 392), (114, 478), (50, 482), (40, 428)])
    upper &= (ys > 205) & (ys < 405) & (xs > 96)
    fore &= (ys > 350) & (ys < 432) & (xs > 68) & (xs < 140)
    hand &= (ys > 390) & (ys < 490) & (xs > 38) & (xs < 122)
    regions = {
        "head": mask & (ys < 208) & ~hood,
        "torso": mask & (ys >= 170) & (ys < 460),
        "thigh": mask & (ys >= 400) & (ys < 585),
        "shin": mask & (ys >= 530) & (ys < 675),
        "foot": mask & (ys >= 615),
        "upper": mask & upper,
        "fore": mask & fore,
        "hand": mask & hand,
    }
    priority = ["hand", "fore", "upper", "head", "foot", "shin", "thigh", "torso"]
    won: dict[str, np.ndarray] = {}
    claimed = np.zeros_like(mask)
    for name in priority:
        won[name] = regions[name] & ~claimed
        claimed |= won[name]
    left = mask & ~claimed
    won["head"] |= left & (ys < 180) & ~hood
    won["torso"] |= left & (ys >= 180) & (ys < 500)
    won["shin"] |= left & (ys >= 500) & (ys < 630)
    won["foot"] |= left & (ys >= 630)
    # The cuff is only a few pixels tall. Fold it into the sleeve so it
    # cannot rotate into a separate block, and so those pixels still draw.
    won["upper"] = won["upper"] | won["fore"]
    won["fore"] = np.zeros_like(won["fore"])
    pivots, caps = hinge_pivots(won, {
        "head": (86, 196),
        "torso": (98, 432),
        "upper": (124, 252),
        "fore": (108, 358),
        "hand": (82, 408),
        "thigh": (98, 432),
        "shin": (96, 548),
        "foot": (92, 638),
    }, {"hip": 16, "knee": 15, "ankle": 14, "shoulder": 11, "elbow": 10, "wrist": 9})
    print("  goblin pivots", pivots)
    parts = build_sprites(crop, won, regions, pivots, priority, caps)
    head = parts["head"]
    hy0 = int(round(head.rest[1] - head.pivot[1]))
    hx0 = int(round(head.rest[0] - head.pivot[0]))
    sprite = head.sprite
    src = crop[hy0 : hy0 + sprite.shape[0], hx0 : hx0 + sprite.shape[1]]
    solid = sprite[:, :, 3] == 255
    sprite[:, :, :3][solid] = src[solid]
    discs = {
        "shoulder": sample_disc(crop, pivots["upper"], 4),
        "elbow": sample_disc(crop, pivots["fore"], 4),
        "wrist": sample_disc(crop, pivots["hand"], 4),
        "hip": sample_disc(crop, pivots["thigh"], 4),
        "knee": sample_disc(crop, pivots["shin"], 4),
        "ankle": sample_disc(crop, pivots["foot"], 4),
    }
    rig = Rig(
        name="goblin",
        crop=crop,
        mask=mask,
        parts=parts,
        discs=discs,
        disc_radius={"shoulder": 14, "elbow": 12, "wrist": 11, "hip": 18, "knee": 16, "ankle": 14},
        heal=False,  # inked outlines; blur would mush the line art
        heal_radius=0,
        forward_sign=-1,
        notes=[
            "Both profiles on the right of the 360 sheet face left. Delivery frames are a horizontal mirror.",
            "Hair, ear, and face are the canon profile crop. The hood stays on the jacket.",
            "One sleeve and one pant leg are visible. The far pair reuses that crop.",
        "The profile cuff is too short to bend on its own, so the sleeve and hand swing as one piece.",
        ],
        use_forearm=False,
    )
    rig.won = won  # type: ignore[attr-defined]
    return rig


# ---------------------------------------------------------------------------
# Posing
# ---------------------------------------------------------------------------

LIMB_CHAIN = (
    # (part, pivot-joint name, parent angle source)
    # angle world = parent_world + local
)


@dataclass
class Pose:
    thigh_n: float = 0
    knee_n: float = 0
    thigh_f: float = 0
    knee_f: float = 0
    arm_n: float = 0
    elbow_n: float = 0
    arm_f: float = 0
    elbow_f: float = 0
    bob: int = 0  # extra head lift, negative is up. Head is translated only.
    body_bob: int = 0  # whole-body lift, negative is up. Run only.
    lean: float = 0  # torso degrees. Negative leans toward the face. Head does not rotate.
    foot_n: float = 0  # added to the shin angle. 0 keeps the boot glued to the shin.
    foot_f: float = 0


def idle_poses(_rig: Rig | None = None) -> list[Pose]:
    # One angle. Frame 0 is the canon stance. The breath lifts the head and
    # sways the visible arm. Feet stay down, so the lift survives the baseline.
    out = []
    for s in (0.0, 0.7, 1.0, 0.4):
        out.append(Pose(
            arm_n=-20.0 * s,
            elbow_n=26.0 * s,
            arm_f=-20.0 * s,
            elbow_f=26.0 * s,
            bob=-int(round(34 * s)),
        ))
    return out


def _foot_points(rig: Rig) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
    """Toe, heel, and sole offsets from the ankle pivot. Facing left: toe is -x."""
    sp = rig.parts["foot"].sprite
    piv = np.array(rig.parts["foot"].pivot, np.float64)
    ys, xs = np.where(sp[:, :, 3] > 160)
    if len(xs) < 8:
        return np.array([-8.0, 6.0]), np.array([8.0, 6.0]), np.array([0.0, 8.0])
    cut = np.quantile(ys, 0.78)
    bottom = ys >= cut
    bx, by = xs[bottom].astype(np.float64), ys[bottom].astype(np.float64)
    toe = np.array([bx.min(), by[np.argmin(bx)]], np.float64) - piv
    heel = np.array([bx.max(), by[np.argmax(bx)]], np.float64) - piv
    sole = np.array([float(np.median(bx)), float(by.max())], np.float64) - piv
    return toe, heel, sole


def _solve_leg(target: np.ndarray, thigh: np.ndarray, shin: np.ndarray) -> tuple[float, float]:
    """Two-bone IK. Positive knee bend folds the shin toward the back (+x)."""
    L1 = float(np.linalg.norm(thigh))
    L2 = float(np.linalg.norm(shin))
    T = target.astype(np.float64).copy()
    d = float(np.linalg.norm(T))
    max_d = L1 + L2 - 0.75
    min_d = abs(L1 - L2) + 0.75
    if d > max_d and d > 1e-3:
        T *= max_d / d
        d = max_d
    if d < min_d and d > 1e-3:
        T *= min_d / d
        d = min_d
    d2 = d * d
    target_dot = (d2 - L1 * L1 - L2 * L2) / 2.0
    best: tuple[float, float, np.ndarray] | None = None
    for k in np.linspace(0.0, 135.0, 271):
        folded = thigh + rot_vec(shin, float(k))
        err = abs(float(np.dot(thigh, rot_vec(shin, float(k)))) - target_dot)
        if best is None or err < best[0]:
            best = (err, float(k), folded)
    assert best is not None
    _err, knee, chain = best
    ang_c = math.atan2(float(chain[1]), float(chain[0]))
    ang_t = math.atan2(float(T[1]), float(T[0]))
    thigh_deg = math.degrees(ang_t - ang_c)
    while thigh_deg > 180:
        thigh_deg -= 360
    while thigh_deg < -180:
        thigh_deg += 360
    return thigh_deg, knee


def _leg_vectors(rig: Rig) -> tuple[np.ndarray, np.ndarray, float]:
    hip = np.array(rig.parts["thigh"].rest, np.float64)
    knee = np.array(rig.parts["shin"].rest, np.float64)
    ankle = np.array(rig.parts["foot"].rest, np.float64)
    thigh = knee - hip
    shin = ankle - knee
    length = float(np.linalg.norm(thigh + shin))
    return thigh, shin, length


def _cycle_poses(rig: Rig, kind: str) -> list[Pose]:
    """Standard walk/run keys. Feet are placed in world space, then solved with IK.

    The figure faces left in rig space (sheets are mirrored later). Forward is -x.
    A planted contact point keeps a fixed world x while the hip travels, so the
    foot rolls (heel, flat, toe) instead of sliding.
    Keys, in order, from the classic cycle: contact, down, passing, up, then the
    other leg.
    """
    thigh_v, shin_v, leg = _leg_vectors(rig)
    toe, heel, sole = _foot_points(rig)
    step = leg * (1.05 if kind == "run" else 0.62)
    # Hip height above the ground, as a fraction of the straight sole drop.
    # Smaller = the body is lower.
    if kind == "walk":
        heights = [0.97, 0.92, 0.96, 1.00]
        lifts = [0.0, 0.0, 0.10, 0.16]  # swing-leg clearance, fraction of leg
        lead = 0.46
    else:
        heights = [0.93, 0.86, 0.96, 1.00]
        lifts = [0.0, 0.02, 0.14, 0.20]
        lead = 0.28
    straight = float((thigh_v + shin_v)[1] + max(sole[1], heel[1], toe[1]))

    def hip_world(i: int) -> float:
        return -i * (step / 4.0)

    def contact_local(which: str) -> np.ndarray:
        if which == "heel":
            return heel
        if which == "toe":
            return toe
        return sole

    def foot_target(i: int, strike_frame: int, H: float) -> tuple[np.ndarray, float]:
        """Ankle offset from the hip, and the foot's world angle (clockwise +).

        H is the shared hip height for this frame. Both legs use it.
        """
        phase = (i - strike_frame) % 8
        # Walk keeps the back toe down through the next contact (double support).
        # A run has no double support: the foot leaves on the passing pose and
        # both feet are in the air on the up/flight key.
        # The strike that owns this phase is `phase` frames before i, not the
        # next strike. Using the next one put both feet on the same side.
        strike_i = i - phase
        plant_x = hip_world(strike_i) - lead * step
        hx = hip_world(i)
        leave = 4 if kind == "walk" else 2
        if phase <= leave:
            if kind == "walk":
                ang = [-20, -4, 2, 26, 40][phase]
                which = "heel" if phase == 0 else ("toe" if phase >= 3 else "sole")
            else:
                ang = [-8, 6, 22][phase]
                which = "heel" if phase == 0 else ("toe" if phase == 2 else "sole")
            lift = 0.0
            wx = plant_x
        else:
            nxt = plant_x - 2.0 * step
            t = (phase - leave) / float(8 - leave)
            wx = plant_x + (nxt - plant_x) * t
            lift = math.sin(t * math.pi) * (0.22 if kind == "run" else 0.15) * leg
            if kind == "run" and phase in (3, 7):
                lift += 0.05 * leg
            ang = 36 * (1 - t) + (-18) * t
            which = "sole"
        local = contact_local(which)
        rotated = rot_vec(local, ang)
        # Ground is H below the hip. Lift raises the contact point.
        ground_y = H - lift
        ankle = np.array([wx - hx - rotated[0], ground_y - rotated[1]], np.float64)
        return ankle, ang

    poses: list[Pose] = []
    for i in range(8):
        hip_h = straight * heights[i % 4]
        ankle_n, ang_n = foot_target(i, 0, hip_h)
        ankle_f, ang_f = foot_target(i, 4, hip_h)
        t_n, k_n = _solve_leg(ankle_n, thigh_v, shin_v)
        t_f, k_f = _solve_leg(ankle_f, thigh_v, shin_v)
        # Small roll relative to the shin. A world-space foot angle twists the
        # boot off the calf. Heel strike is negative (toes up), toe-off is positive.
        foot_n = ang_n
        foot_f = ang_f
        phase = i % 4
        if kind == "walk":
            lean = -6.0 + 3.0 * math.cos(2 * math.pi * i / 8.0)
            swing = [32, 18, 0, -18, -32, -18, 0, 18][i]
            elbow = 16.0
        else:
            lean = -15.0
            swing = [48, 24, -8, -36, -48, -24, 8, 36][i]
            elbow = 78.0
        # Shorter reach on the down key, and the hip drops by the same amount
        # so the planted foot stays on one ground line. The head takes only
        # half of that dip, as a translation. The crop is never rotated.
        dip = straight * (heights[0] - heights[phase])
        # Keep the counter-lift small so the untilted head does not leave the collar.
        head = int(round(max(-12.0, min(8.0, -0.22 * dip))))
        poses.append(Pose(
            thigh_n=t_n, knee_n=k_n, foot_n=foot_n,
            thigh_f=t_f, knee_f=k_f, foot_f=foot_f,
            arm_n=swing, elbow_n=elbow,
            arm_f=-swing, elbow_f=elbow,
            lean=lean,
            body_bob=int(round(dip)),
            bob=head,
        ))
    return poses


def walk_poses(rig: Rig) -> list[Pose]:
    return _cycle_poses(rig, "walk")


def run_poses(rig: Rig) -> list[Pose]:
    return _cycle_poses(rig, "run")


def draw_disc(canvas: np.ndarray, center: tuple[float, float], radius: int, color: tuple[int, int, int]) -> None:
    if radius <= 0:
        return
    overlay = np.zeros_like(canvas)
    im = Image.fromarray(overlay)
    d = ImageDraw.Draw(im)
    x, y = center
    d.ellipse((x - radius, y - radius, x + radius, y + radius), fill=color + (255,))
    src_over(canvas, np.asarray(im), 0, 0)


def heal_joints(canvas: np.ndarray, joints: list[tuple[float, float, int]], head_box: tuple[int, int, int, int] | None) -> None:
    rgb = canvas[:, :, :3].astype(np.float32)
    a = canvas[:, :, 3]
    opaque = a > 200
    dist_out = ndimage.distance_transform_edt(~opaque)
    blur = ndimage.uniform_filter(rgb, size=5)
    protect = np.zeros(opaque.shape, bool)
    if head_box is not None:
        x0, y0, x1, y1 = head_box
        protect[max(0, y0) : y1, max(0, x0) : x1] = True
    r, g, b = rgb[:, :, 0], rgb[:, :, 1], rgb[:, :, 2]
    cyan = (b > r + 35) & (b > 140)
    h, w = opaque.shape
    yy, xx = np.ogrid[:h, :w]
    for x, y, rad in joints:
        disc = (xx - x) ** 2 + (yy - y) ** 2 <= rad ** 2
        interior = disc & opaque & (dist_out > 4) & ~protect & ~cyan
        rgb[interior] = rgb[interior] * 0.42 + blur[interior] * 0.58
    canvas[:, :, :3] = np.clip(np.rint(rgb), 0, 255).astype(np.uint8)


def recolor_light_edge(canvas: np.ndarray) -> None:
    """Replace the pale rim with the color just inside it. Does not grow the silhouette."""
    opaque = canvas[:, :, 3] >= 200
    if opaque.sum() < 80:
        return
    interior = ndimage.binary_erosion(opaque, iterations=2)
    if interior.sum() < 30:
        return
    edge = opaque & ~interior
    _, (iy, ix) = ndimage.distance_transform_edt(~interior, return_indices=True)
    rgb = canvas[:, :, :3]
    src = rgb[iy, ix]
    lighter = edge & (rgb.astype(np.int16).sum(2) > src.astype(np.int16).sum(2) + 36)
    rgb[lighter] = src[lighter]
    canvas[:, :, 3][canvas[:, :, 3] < 200] = 0
    canvas[:, :, 3][canvas[:, :, 3] >= 200] = 255


def seal_joints(canvas: np.ndarray, joints: list[tuple[float, float, int]]) -> None:
    """Paint a part-colored cap into the transparent wedge at each hinge."""
    h, w = canvas.shape[:2]
    yy, xx = np.ogrid[:h, :w]
    for x, y, rad in joints:
        if rad <= 0:
            continue
        disc = (xx - x) ** 2 + (yy - y) ** 2 <= float(rad) ** 2
        opaque = canvas[:, :, 3] >= 200
        sample = disc & opaque
        if int(sample.sum()) < 12:
            continue
        cols = canvas[:, :, :3][sample].astype(np.int16)
        luma = cols.sum(1)
        # Skip the pale rim when picking the cap color.
        keep = luma < np.percentile(luma, 80)
        if int(keep.sum()) >= 8:
            cols = cols[keep]
        color = np.median(cols, axis=0).astype(np.uint8)
        dist = ndimage.distance_transform_edt(~opaque)
        hole = disc & (canvas[:, :, 3] == 0) & (dist <= max(4.0, rad * 0.72))
        if not hole.any():
            continue
        canvas[hole, :3] = color
        canvas[hole, 3] = 255


def fill_gaps(canvas: np.ndarray, head_box: tuple[int, int, int, int] | None, radius: int = 5) -> None:
    a = canvas[:, :, 3]
    opaque = a > 180
    dist = ndimage.distance_transform_edt(~opaque)
    # Interior gaps have opaque pixels on several sides.
    def shift(m, dy, dx):
        out = np.zeros_like(m)
        y0, y1 = max(0, dy), m.shape[0] + min(0, dy)
        x0, x1 = max(0, dx), m.shape[1] + min(0, dx)
        out[y0:y1, x0:x1] = m[y0 - dy : y1 - dy, x0 - dx : x1 - dx]
        return out
    sides = (
        shift(opaque, 0, -radius).astype(np.uint8)
        + shift(opaque, 0, radius).astype(np.uint8)
        + shift(opaque, -radius, 0).astype(np.uint8)
        + shift(opaque, radius, 0).astype(np.uint8)
    )
    need = (a == 0) & (dist <= radius) & (sides >= 3)
    if head_box is not None:
        x0, y0, x1, y1 = head_box
        need[max(0, y0) : y1, max(0, x0) : x1] = False
    if not need.any():
        return
    filled = nn_fill(canvas[:, :, :3], opaque, need)
    canvas[:, :, :3][need] = filled[need]
    canvas[:, :, 3][need] = 255


def render_pose(rig: Rig, pose: Pose, clean: bool) -> tuple[np.ndarray, dict]:
    h, w = rig.crop.shape[:2]
    # A stride swings a long leg past the crop. Pad must clear that or the
    # leading foot is clipped before the cell is measured.
    pad = 900 if rig.name == "grok-9" else 420
    canvas = np.zeros((h + pad * 2, w + pad * 2, 4), np.uint8)
    p = rig.parts
    hip0 = np.array(p["thigh"].rest, np.float64)
    root = np.array([pad + hip0[0], pad + hip0[1] + pose.bob], np.float64)

    def jpos(rest: tuple[float, float], origin: np.ndarray, origin_rest: np.ndarray, angle: float) -> np.ndarray:
        return origin + rot_vec(np.array(rest, np.float64) - origin_rest, angle)

    # body_bob lifts the whole figure. Head bob is an extra translation on top.
    # Lean rotates the torso and the arm sockets. The head sprite is not rotated.
    lean = float(pose.lean)
    hip = np.array([pad + hip0[0], pad + hip0[1] + pose.body_bob], np.float64)
    shoulder_rest = np.array(p["upper"].rest, np.float64)
    elbow_rest = np.array(p["fore"].rest, np.float64)
    wrist_rest = np.array(p["hand"].rest, np.float64)
    knee_rest = np.array(p["shin"].rest, np.float64)
    ankle_rest = np.array(p["foot"].rest, np.float64)
    neck_rest = np.array(p["head"].rest, np.float64)
    torso_rest = np.array(p["torso"].rest, np.float64)

    neck = hip + rot_vec(neck_rest - hip0, lean) + np.array([0.0, float(pose.bob)])
    shoulder0 = hip + rot_vec(shoulder_rest - hip0, lean)

    def arm_chain(shoulder_local: float, elbow_local: float):
        ang_u = lean + shoulder_local
        shoulder = shoulder0
        elbow = shoulder + rot_vec(elbow_rest - shoulder_rest, ang_u)
        ang_f = ang_u + elbow_local
        wrist = elbow + rot_vec(wrist_rest - elbow_rest, ang_f)
        return shoulder, elbow, wrist, ang_u, ang_f

    def leg_chain(thigh_local: float, knee_local: float, foot_world: float):
        ang_t = thigh_local
        knee = hip + rot_vec(knee_rest - hip0, ang_t)
        ang_s = ang_t + knee_local
        ankle = knee + rot_vec(ankle_rest - knee_rest, ang_s)
        # Foot local is a small flex on top of the shin so the boot stays attached.
        ang_foot = ang_s + foot_world
        return knee, ankle, ang_t, ang_s, ang_foot

    def blit_part(name: str, world_pivot: np.ndarray, angle: float, shade: float = 1.0) -> None:
        part = p[name]
        if part.sprite[:, :, 3].sum() == 0:
            return
        if clean:
            sprite, piv = rotate_image(part.sprite, angle, part.pivot, order=1)
        else:
            sprite, piv = rotate_image(part.sprite, angle, part.pivot, order=0)
        if shade < 0.999:
            sprite = sprite.copy()
            sprite[:, :, :3] = np.clip(sprite[:, :, :3].astype(np.float32) * shade, 0, 255).astype(np.uint8)
        x = int(round(world_pivot[0] - piv[0]))
        y = int(round(world_pivot[1] - piv[1]))
        src_over(canvas, sprite, x, y)

    def tuck(shoulder: np.ndarray, wrist: np.ndarray) -> np.ndarray:
        # Pull the hand up into the cuff so the ribbed hem is covered.
        gap = 18.0 if rig.name == "goblin" else 8.0
        v = wrist - shoulder
        n = float(np.hypot(v[0], v[1])) or 1.0
        return wrist - v / n * gap

    def maybe_disc(joint: str, at: np.ndarray) -> None:
        if not clean:
            return
        draw_disc(canvas, (float(at[0]), float(at[1])), rig.disc_radius[joint], rig.discs[joint])

    # Far limbs first (behind the torso).
    knee_f, ankle_f, ang_tf, ang_sf, ang_ff = leg_chain(pose.thigh_f, pose.knee_f, pose.foot_f)
    sh_f, el_f, wr_f, ang_uf, ang_ef = arm_chain(pose.arm_f, pose.elbow_f if rig.use_forearm else 0.0)
    if not rig.use_forearm:
        ang_ef = ang_uf
        wr_f = sh_f + rot_vec(wrist_rest - shoulder_rest, ang_uf)
    wr_f = tuck(sh_f, wr_f)
    far = 0.74
    maybe_disc("hip", hip)
    maybe_disc("knee", knee_f)
    blit_part("thigh", hip, ang_tf, far)
    blit_part("shin", knee_f, ang_sf, far)
    maybe_disc("ankle", ankle_f)
    blit_part("foot", ankle_f, ang_ff, far)
    maybe_disc("shoulder", sh_f)
    blit_part("upper", sh_f, ang_uf, far)
    if rig.use_forearm:
        maybe_disc("elbow", el_f)
        blit_part("fore", el_f, ang_ef, far)
    maybe_disc("wrist", wr_f)
    blit_part("hand", wr_f, ang_ef, far)

    # Torso pivot is the hip. Lean 0 on the idle rest frame does not resample it.
    blit_part("torso", hip, lean)

    knee_n, ankle_n, ang_tn, ang_sn, ang_fn = leg_chain(pose.thigh_n, pose.knee_n, pose.foot_n)
    sh_n, el_n, wr_n, ang_un, ang_en = arm_chain(pose.arm_n, pose.elbow_n if rig.use_forearm else 0.0)
    if not rig.use_forearm:
        ang_en = ang_un
        wr_n = sh_n + rot_vec(wrist_rest - shoulder_rest, ang_un)
    wr_n = tuck(sh_n, wr_n)
    maybe_disc("knee", knee_n)
    blit_part("thigh", hip, ang_tn)
    blit_part("shin", knee_n, ang_sn)
    maybe_disc("ankle", ankle_n)
    blit_part("foot", ankle_n, ang_fn)
    # Near arm in front of the torso and the near leg. The far arm was drawn
    # behind the torso; without this pass the visible arm never appears.
    maybe_disc("shoulder", sh_n)
    blit_part("upper", sh_n, ang_un)
    if rig.use_forearm:
        maybe_disc("elbow", el_n)
        blit_part("fore", el_n, ang_en)
    maybe_disc("wrist", wr_n)
    blit_part("hand", wr_n, ang_en)

    # Head: integer translation only, pasted last, fully opaque pixels replace.
    head = p["head"]
    head_x = int(round(neck[0] - head.pivot[0]))
    head_y = int(round(neck[1] - head.pivot[1]))
    # neck used hip which includes bob, and torso angle is 0, so this is a
    # pure integer lift of the canon head sprite.
    head_box = (head_x, head_y, head_x + head.sprite.shape[1], head_y + head.sprite.shape[0])
    if clean:
        recolor_light_edge(canvas)
        joints = [
            (float(hip[0]), float(hip[1]), rig.disc_radius["hip"]),
            (float(knee_n[0]), float(knee_n[1]), rig.disc_radius["knee"]),
            (float(knee_f[0]), float(knee_f[1]), rig.disc_radius["knee"]),
            (float(ankle_n[0]), float(ankle_n[1]), rig.disc_radius["ankle"]),
            (float(ankle_f[0]), float(ankle_f[1]), rig.disc_radius["ankle"]),
            (float(sh_n[0]), float(sh_n[1]), rig.disc_radius["shoulder"]),
            (float(sh_f[0]), float(sh_f[1]), rig.disc_radius["shoulder"]),
            (float(el_n[0]), float(el_n[1]), rig.disc_radius["elbow"]),
            (float(wr_n[0]), float(wr_n[1]), rig.disc_radius["wrist"]),
            (float(wr_f[0]), float(wr_f[1]), rig.disc_radius["wrist"]),
            (float(neck[0]), float(neck[1]), 28 if rig.name == "grok-9" else 14),
        ]
        seal_joints(canvas, joints)
        fill_gaps(canvas, None, radius=8 if rig.name == "grok-9" else 5)
        recolor_light_edge(canvas)
    paste_exact(canvas, head.sprite, head_x, head_y)

    meta = {
        "head_xy": (head_x, head_y),
        "head_size": (head.sprite.shape[1], head.sprite.shape[0]),
        "hip": (float(hip[0]), float(hip[1])),
        "pad": pad,
    }
    return canvas, meta


def place_cells(frames: list[tuple[np.ndarray, dict]], margin: int, pin_each_foot: bool) -> tuple[list[np.ndarray], dict]:
    measures = []
    for canvas, meta in frames:
        box = bbox_alpha(canvas, 8)
        if box is None:
            raise RuntimeError("empty pose")
        x0, y0, x1, y1 = box
        hx, hy = meta["hip"]
        measures.append({
            "rear": hx - x0,
            "front": x1 - hx,
            "above": y1 - y0,
            "top": y0,
            "foot": y1,
            "box": box,
        })
    rear = max(m["rear"] for m in measures)
    front = max(m["front"] for m in measures)
    # Idle pins every sole to the line, so a head lift stays. The run shares
    # one ground, so a passing frame whose feet are higher actually floats.
    ground = max(m["foot"] for m in measures)
    if pin_each_foot:
        tall = max(m["above"] for m in measures)
    else:
        tall = max(ground - m["top"] for m in measures)
    cell_w = int(np.ceil(rear + front + margin * 2))
    cell_h = int(np.ceil(tall + margin * 2))
    hip_x = int(round(margin + rear))
    baseline = int(round(margin + tall))
    cells = []
    placed = []
    for (canvas, meta), m in zip(frames, measures):
        cell = np.zeros((cell_h, cell_w, 4), np.uint8)
        dx = int(round(hip_x - meta["hip"][0]))
        dy = int(round(baseline - (m["foot"] if pin_each_foot else ground)))
        src_over(cell, canvas, dx, dy)
        cells.append(cell)
        hx, hy = meta["head_xy"]
        placed.append({
            "head_xy": (hx + dx, hy + dy),
            "head_size": meta["head_size"],
            "dx": dx,
            "dy": dy,
        })
    info = {"cell": (cell_w, cell_h), "hip_x": hip_x, "baseline": baseline, "margin": margin, "placed": placed}
    return cells, info


def flip_cell(cell: np.ndarray) -> np.ndarray:
    return np.ascontiguousarray(np.flip(cell, 1))


def match_head(cell: np.ndarray, sprite: np.ndarray, x: int, y: int) -> tuple[int, int]:
    sh, sw = sprite.shape[:2]
    if y < 0 or x < 0 or y + sh > cell.shape[0] or x + sw > cell.shape[1]:
        interior = int((sprite[:, :, 3] == 255).sum())
        return interior, interior
    region = cell[y : y + sh, x : x + sw]
    interior = sprite[:, :, 3] == 255
    bad = interior & np.any(region[:, :, :3] != sprite[:, :, :3], axis=2)
    # Also require the alpha to still be opaque so a later clear would count.
    bad |= interior & (region[:, :, 3] != 255)
    return int(bad.sum()), int(interior.sum())


def _scale_nearest(fr: np.ndarray, scale: float) -> np.ndarray:
    nw = max(1, int(round(fr.shape[1] * scale)))
    nh = max(1, int(round(fr.shape[0] * scale)))
    return np.asarray(Image.fromarray(fr).resize((nw, nh), Image.Resampling.NEAREST))


def _body_scale(frames: list[np.ndarray], target_h: int) -> float:
    heights = []
    for fr in frames:
        box = bbox_alpha(fr, 12)
        heights.append((box[3] - box[1]) if box else fr.shape[0])
    return target_h / (max(heights) or 1)


def save_gif(path: Path, frames: list[np.ndarray], target_body_h: int, live: list[np.ndarray] | None = None) -> None:
    """Nearest GIF at a shared scale, so a bob or a flight frame is not cropped away.

    When `live` is set, each frame is the rig on the left and the current
    sprite on the right. An 8-frame cycle holds each live frame for two beats.
    """
    scale = _body_scale(frames, target_body_h)
    images = []
    for i, fr in enumerate(frames):
        rgb = composite_on((14, 16, 22), _scale_nearest(fr, scale))
        if live:
            other = live[(i // 2) % len(live)] if len(frames) > len(live) else live[i % len(live)]
            live_scale = target_body_h / max(1, other.shape[0])
            right = composite_on((14, 16, 22), _scale_nearest(other, live_scale))
            gap = np.full((max(rgb.shape[0], right.shape[0]), 8, 3), 40, np.uint8)
            canvas = np.zeros((gap.shape[0], rgb.shape[1] + 8 + right.shape[1], 3), np.uint8)
            canvas[:] = (14, 16, 22)
            canvas[: rgb.shape[0], : rgb.shape[1]] = rgb
            canvas[: right.shape[0], rgb.shape[1] + 8 :] = right
            # Ground line under both, so a floating frame is obvious.
            canvas[-1, :, :] = (90, 96, 110)
            rgb = canvas
        images.append(Image.fromarray(rgb).quantize(colors=64, method=Image.Quantize.MEDIANCUT))
    path.parent.mkdir(parents=True, exist_ok=True)
    images[0].save(path, save_all=True, append_images=images[1:], duration=140, loop=0, disposal=2)


def save_png(path: Path, arr: np.ndarray) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    Image.fromarray(arr).save(path)


def grid_sheet(frames: list[np.ndarray], cols: int) -> np.ndarray:
    h, w = frames[0].shape[:2]
    rows = (len(frames) + cols - 1) // cols
    sheet = np.zeros((h * rows, w * cols, 4), np.uint8)
    for i, fr in enumerate(frames):
        r, c = divmod(i, cols)
        sheet[r * h : (r + 1) * h, c * w : (c + 1) * w] = fr
    return sheet


def sheet_2x2(frames: list[np.ndarray]) -> np.ndarray:
    return grid_sheet(frames[:4], 2)


def part_map_image(rig: Rig) -> np.ndarray:
    colors = {
        "head": (230, 60, 70),
        "torso": (70, 130, 220),
        "upper": (240, 190, 40),
        "fore": (230, 120, 30),
        "hand": (200, 70, 190),
        "thigh": (50, 180, 90),
        "shin": (40, 190, 190),
        "foot": (240, 240, 240),
    }
    img = np.full(rig.crop.shape[:2] + (3,), 232 if rig.name == "grok-9" else 255, np.uint8)
    # Paint low priority first so the won partition reads clearly.
    for name in ("torso", "thigh", "shin", "foot", "upper", "fore", "hand", "head"):
        m = rig.won[name]
        col = np.array(colors[name], np.uint8)
        base = rig.crop[m].astype(np.int16)
        img[m] = np.clip(base * 0.55 + col * 0.45, 0, 255).astype(np.uint8)
    im = Image.fromarray(img)
    d = ImageDraw.Draw(im)
    for name, part in rig.parts.items():
        x, y = part.rest
        d.ellipse((x - 4, y - 4, x + 4, y + 4), fill=(255, 0, 0))
        d.text((x + 6, y - 8), name, fill=(20, 20, 20), font=FONT_SM)
    return np.asarray(im.convert("RGB"))


def parts_sheet(rig: Rig) -> np.ndarray:
    names = ["head", "torso", "upper", "fore", "hand", "thigh", "shin", "foot"]
    thumbs = []
    target_h = 420
    for name in names:
        sp = rig.parts[name].sprite
        scale = target_h / sp.shape[0]
        tw = max(1, int(round(sp.shape[1] * scale)))
        thumb = np.asarray(Image.fromarray(sp).resize((tw, target_h), Image.Resampling.BOX))
        piv = rig.parts[name].pivot
        px, py = int(round(piv[0] * scale)), int(round(piv[1] * scale))
        thumbs.append((name, thumb, (px, py)))
    gap = 16
    label_h = 36
    width = sum(t.shape[1] for _, t, _ in thumbs) + gap * (len(thumbs) + 1)
    height = target_h + label_h + gap * 2 + 48
    sheet = checker(height, width)
    im = Image.fromarray(sheet)
    d = ImageDraw.Draw(im)
    d.text((gap, 8), f"{rig.name} parts  ·  cut from the canon profile  ·  red dot is the joint pivot", fill=(20, 20, 20), font=FONT_SM)
    x = gap
    y = 48
    for name, thumb, piv in thumbs:
        # checker shows alpha
        block = checker(thumb.shape[0], thumb.shape[1])
        src_over(block, thumb, 0, 0)
        im.paste(Image.fromarray(block), (x, y))
        d.ellipse((x + piv[0] - 4, y + piv[1] - 4, x + piv[0] + 4, y + piv[1] + 4), fill=(220, 20, 40))
        d.text((x, y + target_h + 6), name, fill=(20, 20, 20), font=FONT_SM)
        x += thumb.shape[1] + gap
    return np.asarray(im.convert("RGB"))


def checker(h: int, w: int, cell: int = 12) -> np.ndarray:
    yy = (np.arange(h)[:, None] // cell) % 2
    xx = (np.arange(w)[None, :] // cell) % 2
    board = (yy ^ xx).astype(np.uint8)
    img = np.zeros((h, w, 4), np.uint8)
    img[:, :, :3] = np.where(board[:, :, None] == 0, 214, 186)
    img[:, :, 3] = 255
    return img


def composite_on(bg_color: tuple[int, int, int], sprite: np.ndarray) -> np.ndarray:
    bg = np.zeros_like(sprite)
    bg[:, :, :3] = np.array(bg_color, np.uint8)
    bg[:, :, 3] = 255
    src_over(bg, sprite, 0, 0)
    return bg[:, :, :3]


def fit_height(sprite: np.ndarray, height: int) -> np.ndarray:
    scale = height / sprite.shape[0]
    w = max(1, int(round(sprite.shape[1] * scale)))
    return np.asarray(Image.fromarray(sprite).resize((w, height), Image.Resampling.BOX))


def compare_image(
    rig: Rig,
    canon_rgba: np.ndarray,
    idle: list[np.ndarray],
    run: list[np.ndarray],
    top_name: str = "idle",
    bot_name: str = "run",
) -> np.ndarray:
    h = 560
    canon = fit_height(canon_rgba, h)
    rows = []
    labels_top = ["canon profile"] + [f"{top_name} {i}" for i in range(len(idle))]
    labels_bot = ["canon profile"] + [f"{bot_name} {i}" for i in range(len(run))]
    panels = []
    gap = 18
    for labels, frames in ((labels_top, [canon] + [fit_height(f, h) for f in idle]),
                           (labels_bot, [canon] + [fit_height(f, h) for f in run])):
        width = sum(f.shape[1] for f in frames) + gap * (len(frames) + 1)
        panel_h = h + 70
        panel = np.zeros((panel_h, width, 3), np.uint8)
        panel[:] = (18, 20, 28)
        im = Image.fromarray(panel)
        d = ImageDraw.Draw(im)
        x = gap
        for lab, fr in zip(labels, frames):
            rgb = composite_on((18, 20, 28), fr)
            im.paste(Image.fromarray(rgb), (x, 40))
            d.text((x, 12), lab, fill=(230, 232, 240), font=FONT_SM)
            x += fr.shape[1] + gap
        panels.append(np.asarray(im))
    width = max(p.shape[1] for p in panels)
    title_h = 64
    out = np.zeros((title_h + panels[0].shape[0] + panels[1].shape[0], width, 3), np.uint8)
    out[:] = (12, 14, 20)
    im = Image.fromarray(out)
    d = ImageDraw.Draw(im)
    d.text((16, 16), f"{rig.name}  ·  final frames beside the canon profile (mirrored to face right)", fill=(240, 242, 248), font=FONT_LG)
    y = title_h
    for p in panels:
        im.paste(Image.fromarray(p), (0, y))
        y += p.shape[0]
    return np.asarray(im)


def live_frames(path: Path) -> list[np.ndarray]:
    img = chroma_key(np.asarray(Image.open(ROOT / path).convert("RGBA")))
    h, w = img.shape[:2]
    fh, fw = h // 2, w // 2
    frames = []
    for i in range(4):
        r, c = divmod(i, 2)
        frames.append(img[r * fh : (r + 1) * fh, c * fw : (c + 1) * fw].copy())
    return frames


def preview_image(rig_name: str, action: str, proof: list[np.ndarray], live: list[np.ndarray]) -> np.ndarray:
    def row_slots(frames: list[np.ndarray], magnify: int = 1) -> np.ndarray:
        slots = [engine_slot(fr) for fr in frames]
        if magnify > 1:
            slots = [np.asarray(Image.fromarray(s).resize((s.shape[1] * magnify, s.shape[0] * magnify), Image.Resampling.NEAREST)) for s in slots]
        return slots

    def phone(frames: list[np.ndarray]) -> list[np.ndarray]:
        slots = [engine_slot(fr) for fr in frames]
        # 86px slot height -> ~34px on a phone (960-wide view on a ~390px screen).
        return [np.asarray(Image.fromarray(s).resize((33, 34), Image.Resampling.NEAREST)) for s in slots]

    def phone_big(frames: list[np.ndarray]) -> list[np.ndarray]:
        small = phone(frames)
        return [np.asarray(Image.fromarray(s).resize((33 * 4, 34 * 4), Image.Resampling.NEAREST)) for s in small]

    blocks = [
        ("proof  ·  player slot 84×86, nearest", row_slots(proof)),
        ("live sprite  ·  player slot 84×86, nearest", row_slots(live)),
        ("proof  ·  ~34px tall, nearest (phone)", phone(proof)),
        ("live  ·  ~34px tall, nearest (phone)", phone(live)),
        ("proof 34px slot, drawn 4× so the pixels are visible", phone_big(proof)),
        ("live 34px slot, drawn 4×", phone_big(live)),
    ]
    gap = 12
    label_w = 460
    rows_img = []
    for label, slots in blocks:
        sh = max(s.shape[0] for s in slots)
        sw = sum(s.shape[1] for s in slots) + gap * (len(slots) - 1)
        row = np.zeros((sh + 8, label_w + sw + 16, 3), np.uint8)
        row[:] = (14, 16, 22)
        im = Image.fromarray(row)
        d = ImageDraw.Draw(im)
        d.text((8, 8), label, fill=(220, 224, 232), font=FONT_SM)
        x = label_w
        for s in slots:
            rgb = composite_on((14, 16, 22), s)
            y = 4 + (sh - s.shape[0])
            im.paste(Image.fromarray(rgb), (x, y))
            # ground line at the bottom of the slot
            d.line((x, y + s.shape[0] - 1, x + s.shape[1], y + s.shape[0] - 1), fill=(80, 86, 96))
            x += s.shape[1] + gap
        rows_img.append(np.asarray(im))
    width = max(r.shape[1] for r in rows_img)
    title_h = 56
    out_h = title_h + sum(r.shape[0] + 10 for r in rows_img)
    out = np.zeros((out_h, width, 3), np.uint8)
    out[:] = (10, 12, 18)
    im = Image.fromarray(out)
    d = ImageDraw.Draw(im)
    d.text((12, 14), f"{rig_name}  {action}  ·  in-game size next to the current live sprite", fill=(240, 242, 248), font=FONT)
    y = title_h
    for r in rows_img:
        im.paste(Image.fromarray(r), (0, y))
        y += r.shape[0] + 10
    return np.asarray(im)


def masked_canon(rig: Rig) -> np.ndarray:
    rgba = np.zeros(rig.crop.shape[:2] + (4,), np.uint8)
    rgba[:, :, :3] = rig.crop
    rgba[:, :, 3] = np.where(rig.mask, 255, 0)
    # Face the same way as the delivered frames.
    return np.ascontiguousarray(np.flip(rgba, 1))


def rest_diff(rig: Rig, canvas: np.ndarray, pad: int) -> tuple[np.ndarray, float]:
    h, w = rig.crop.shape[:2]
    got = canvas[pad : pad + h, pad : pad + w]
    diff = np.zeros((h, w, 3), np.uint8)
    body = rig.mask & (got[:, :, 3] > 250)
    delta = np.abs(got[:, :, :3].astype(np.int16) - rig.crop.astype(np.int16)).sum(2)
    err = float(delta[body].mean()) if body.any() else 0.0
    # Amplify so missed regions are obvious. Gray where the body was not covered.
    heat = np.clip(delta * 3, 0, 255).astype(np.uint8)
    diff[:, :, 0] = heat
    diff[:, :, 1] = np.where(body, 40, 180)
    diff[:, :, 2] = np.where(got[:, :, 3] > 20, 40, 180)
    return diff, err


def build_character(rig: Rig, live_idle: str, live_run: str) -> dict:
    dest = OUT / rig.name
    print(f"== {rig.name} parts", {k: int(v.sum()) for k, v in rig.won.items()})
    save_png(dest / "part-map.png", part_map_image(rig))
    save_png(dest / "parts-sheet.png", parts_sheet(rig))
    for name, part in rig.parts.items():
        save_png(dest / "parts" / f"{name}.png", part.sprite)

    metrics: dict = {"name": rig.name, "notes": rig.notes, "actions": {}, "counts": {k: int(v.sum()) for k, v in rig.won.items()}}
    canon = masked_canon(rig)
    save_png(dest / "canon-profile-facing-right.png", canon)

    delivered: dict[str, list[np.ndarray]] = {}
    actions = (
        ("idle", idle_poses(rig), True),
        ("walk", walk_poses(rig), False),
        ("run", run_poses(rig), False),
    )
    for action, poses, pin_feet in actions:
        for clean, folder in ((False, "raw"), (True, "cleaned")):
            rendered = [render_pose(rig, pose, clean=clean) for pose in poses]
            if action == "idle" and clean:
                diff, err = rest_diff(rig, rendered[0][0], rendered[0][1]["pad"])
                save_png(dest / "rest-diff.png", diff)
                metrics["rest_mean_abs"] = err
                print(f"  rest mean abs RGB {err:.2f}")
            cells, info = place_cells(
                rendered,
                margin=48 if rig.name == "grok-9" else 28,
                pin_each_foot=pin_feet,
            )
            head_sprite = rig.parts["head"].sprite
            head_flip = np.ascontiguousarray(np.flip(head_sprite, 1))
            flipped = []
            locks = []
            for cell, place in zip(cells, info["placed"]):
                cell_f = flip_cell(cell)
                sw, sh = place["head_size"]
                x, y = place["head_xy"]
                fx = cell.shape[1] - (x + sw)
                bad, total = match_head(cell_f, head_flip, fx, y)
                locks.append({"mismatched_interior_pixels": bad, "interior_pixels": total, "exact": bad == 0})
                flipped.append(cell_f)
                if action == "idle" and not clean:
                    pass
            for i, fr in enumerate(flipped):
                save_png(dest / folder / f"{action}-{i}.png", fr)
            if clean:
                delivered[action] = flipped
                if action == "walk":
                    # Engine 2×2 is contact, passing, contact, passing.
                    save_png(dest / "walk-sheet.png", sheet_2x2([flipped[i] for i in (0, 2, 4, 6)]))
                    save_png(dest / "walk-8-strip.png", grid_sheet(flipped, 8))
                    save_png(dest / "walk-8-grid.png", grid_sheet(flipped, 4))
                elif action == "run":
                    # Engine 2×2 loops contact, flight, contact, flight.
                    save_png(dest / "run-sheet.png", sheet_2x2([flipped[i] for i in (0, 3, 4, 7)]))
                    save_png(dest / "run-8-strip.png", grid_sheet(flipped, 8))
                    save_png(dest / "run-8-grid.png", grid_sheet(flipped, 4))
                else:
                    save_png(dest / f"{action}-sheet.png", sheet_2x2(flipped))
                # Engine scale check: height-limited if crop aspect < 84/86.
                aspects = []
                for fr in flipped:
                    box = bbox_alpha(fr, 12)
                    assert box is not None
                    cw, ch = box[2] - box[0], box[3] - box[1]
                    aspects.append({"content": [cw, ch], "aspect": cw / ch, "height_limited": (cw / ch) < (84 / 86)})
                metrics["actions"][action] = {
                    "cell": list(info["cell"]),
                    "baseline": info["baseline"],
                    "hip_x": info["hip_x"],
                    "margin": info["margin"],
                    "head_lock": locks,
                    "engine_aspect": aspects,
                }
                print(f"  {action} cell {info['cell']} head lock {[lk['mismatched_interior_pixels'] for lk in locks]}")
                live = live_frames(Path(live_run if action != "idle" else live_idle))
                save_gif(dest / f"{action}-ingame.gif", flipped, 86, live=live)
                save_gif(dest / f"{action}-ingame-4x.gif", flipped, 86 * 4, live=live)

    save_png(dest / "compare-canon.png", compare_image(
        rig, canon, delivered["idle"], [delivered["walk"][i] for i in (0, 2, 4, 6)],
        top_name="idle", bot_name="walk",
    ))
    save_png(dest / "compare-run.png", compare_image(
        rig, canon,
        [delivered["run"][i] for i in (0, 1, 2, 3)],
        [delivered["run"][i] for i in (4, 5, 6, 7)],
        top_name="run", bot_name="run",
    ))
    live_idle_fr = live_frames(Path(live_idle))
    live_run_fr = live_frames(Path(live_run))
    save_png(dest / "ingame-preview-idle.png", preview_image(rig.name, "idle", delivered["idle"], live_idle_fr))
    save_png(dest / "ingame-preview-walk.png", preview_image(
        rig.name, "walk", [delivered["walk"][i] for i in (0, 2, 4, 6)], live_run_fr,
    ))
    save_png(dest / "ingame-preview-run.png", preview_image(
        rig.name, "run", [delivered["run"][i] for i in (0, 3, 4, 7)], live_run_fr,
    ))
    # Combined preview the brief asked for: one image with both actions.
    idle_p = np.asarray(Image.open(dest / "ingame-preview-idle.png").convert("RGB"))
    run_p = np.asarray(Image.open(dest / "ingame-preview-run.png").convert("RGB"))
    combo = np.zeros((idle_p.shape[0] + run_p.shape[0] + 8, max(idle_p.shape[1], run_p.shape[1]), 3), np.uint8)
    combo[:] = (10, 12, 18)
    combo[: idle_p.shape[0], : idle_p.shape[1]] = idle_p
    combo[idle_p.shape[0] + 8 : idle_p.shape[0] + 8 + run_p.shape[0], : run_p.shape[1]] = run_p
    save_png(dest / "ingame-preview.png", combo)
    (dest / "head-lock.json").write_text(json.dumps(metrics, indent=2))
    return metrics


def main() -> None:
    selftest_rotate()
    print("rotation self-test ok (positive angle is clockwise)")
    summary = {
        "grok-9": build_character(make_grok(), "public/sprites/characters/grok-idle.png", "public/sprites/characters/grok-run.png"),
        "goblin": build_character(make_goblin(), "public/sprites/characters/goblin-idle.png", "public/sprites/characters/goblin-run.png"),
    }
    (OUT / "metrics.json").write_text(json.dumps(summary, indent=2))
    print("wrote", OUT)


if __name__ == "__main__":
    main()
