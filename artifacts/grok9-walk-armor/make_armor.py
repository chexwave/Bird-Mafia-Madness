#!/usr/bin/env python3
"""Armored GROK-9 walk on the exact v5 silhouette poses.

The helmet is a crop of the canon profile (a horizontal mirror of
canon/grok-9/grok-9-turnaround-v02.png). It is scaled once and only
translated, so the visor never morphs. Armor colors come from
canon/grok-9/grok-9-style-sheet-v02.png. The side view does not show the
front wordmark, so that text is not invented here.
"""

from __future__ import annotations

import importlib.util
import math
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[2]
OUT = Path(__file__).resolve().parent
SIL = ROOT / "artifacts" / "silhouette-walk" / "make_walk.py"
PROFILE = ROOT / "artifacts" / "rig-proof" / "grok-9" / "canon-profile-facing-right.png"

spec = importlib.util.spec_from_file_location("silwalk", SIL)
sil = importlib.util.module_from_spec(spec)
spec.loader.exec_module(sil)

# Style-sheet codes.
WHITE = (240, 240, 244)
WHITE_DIM = (186, 192, 204)
GUN = (36, 46, 58)
GUN_DK = (16, 20, 28)
CYAN = (82, 224, 248)
MAGENTA = (199, 112, 214)
JOINT = (14, 16, 22)
BACKDROP = (22, 24, 30)

FIG = 600.0
CELL_W, CELL_H = 540, 860


def shade(color: tuple[int, int, int], far: bool) -> tuple[int, int, int, int]:
    r, g, b = color
    if far:
        r, g, b = int(r * 0.50), int(g * 0.55), int(b * 0.68)
    return r, g, b, 255


def load_helmet() -> Image.Image:
    """Canon helmet plus the dark collar. The white pauldron is left out."""
    src = Image.open(PROFILE).convert("RGBA")
    crop = src.crop((0, 6, src.width, 230))
    px = crop.load()
    w, h = crop.size
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a < 8:
                px[x, y] = (0, 0, 0, 0)
                continue
            if y > 175 and r > 170 and g > 170 and b > 165:
                px[x, y] = (0, 0, 0, 0)
    bbox = crop.split()[-1].getbbox()
    return crop.crop(bbox)


def torso_outline(spec: dict, h: float) -> list[tuple[float, float]]:
    """The v5 side profile: traps, chest, gentle waist, hips into the thighs."""
    sh, hp = spec["chest"], spec["hip"]
    dx, dy = hp[0] - sh[0], hp[1] - sh[1]
    length = math.hypot(dx, dy) or 1
    nx, ny = -dy / length, dx / length
    sign = 1 if spec["lead"] >= 0 else -1
    samples = (
        (0.00, 0.034),
        (0.07, 0.050),
        (0.16, 0.066),
        (0.30, 0.074),
        (0.46, 0.068),
        (0.62, 0.060),
        (0.78, 0.064),
        (0.90, 0.056),
        (1.00, 0.048),
    )
    back, front = [], []
    for t, w in samples:
        p = (sh[0] * (1 - t) + hp[0] * t, sh[1] * (1 - t) + hp[1] * t)
        left = (p[0] + nx * w * h, p[1] + ny * w * h)
        right = (p[0] - nx * w * h, p[1] - ny * w * h)
        if left[0] > right[0]:
            left, right = right, left
        shift = 0.010 * h * sign * math.sin(math.pi * (1 - t))
        back.append((left[0] - shift, left[1]))
        front.append((right[0] + shift, right[1]))
    return back + front[::-1]


def paint(base: Image.Image, spec: dict, ox: float, oy: float, h: float, helmet: Image.Image) -> None:
    draw = ImageDraw.Draw(base)

    def P(p):
        return (p[0] + ox, p[1] + oy)

    def disc(p, r, color):
        x, y = P(p)
        draw.ellipse((x - r, y - r, x + r, y + r), fill=color)

    def poly(pts, color):
        draw.polygon([P(p) for p in pts], fill=color)

    def bone(a, b, ra, rb, color):
        dx, dy = b[0] - a[0], b[1] - a[1]
        length = math.hypot(dx, dy) or 1
        nx, ny = -dy / length, dx / length
        poly(
            [
                (a[0] + nx * ra, a[1] + ny * ra),
                (b[0] + nx * rb, b[1] + ny * rb),
                (b[0] - nx * rb, b[1] - ny * rb),
                (a[0] - nx * ra, a[1] - ny * ra),
            ],
            color,
        )
        disc(a, ra, color)
        disc(b, rb, color)

    def plate(a, b, ra, rb, color, stripe=None):
        bone(a, b, ra, rb, color)
        if stripe is None:
            return
        dx, dy = b[0] - a[0], b[1] - a[1]
        length = math.hypot(dx, dy) or 1
        nx, ny = -dy / length, dx / length
        # A narrow accent on the forward edge.
        poly(
            [
                (a[0] + nx * ra * 0.42, a[1] + ny * ra * 0.42),
                (b[0] + nx * rb * 0.42, b[1] + ny * rb * 0.42),
                (b[0] + nx * rb * 0.68, b[1] + ny * rb * 0.68),
                (a[0] + nx * ra * 0.68, a[1] + ny * ra * 0.68),
            ],
            stripe,
        )

    def boot(ankle, deg, color, ring):
        pts = [sil.rot(x, y, deg) for x, y in sil.boot_local(h)]
        poly([(ankle[0] + x, ankle[1] + y) for x, y in pts], color)
        disc(ankle, 0.026 * h, ring)
        disc(ankle, 0.014 * h, color)

    def leg(spec_leg, far: bool):
        sock, knee, ankle, deg = spec_leg
        white = shade(WHITE, far)
        dim = shade(WHITE_DIM, far)
        gun = shade(GUN, far)
        mag = shade(MAGENTA, far)
        cyan = shade(CYAN, far)
        joint = shade(JOINT, far)
        plate(sock, knee, 0.048 * h, 0.036 * h, white, mag)
        disc(knee, 0.034 * h, joint)
        disc(knee, 0.020 * h, cyan)
        disc(knee, 0.011 * h, joint)
        plate(knee, ankle, 0.034 * h, 0.026 * h, white, cyan)
        bone(knee, ankle, 0.012 * h, 0.010 * h, dim)
        boot(ankle, deg, white, cyan)

    def arm(spec_arm, far: bool):
        origin, elbow, hand = spec_arm
        white = shade(WHITE, far)
        gun = shade(GUN_DK, far)
        cyan = shade(CYAN, far)
        joint = shade(JOINT, far)
        # Rounded pauldron seated on the shoulder, not a floating knob.
        disc(origin, 0.040 * h, white)
        disc(origin, 0.022 * h, gun)
        plate(origin, elbow, 0.030 * h, 0.022 * h, white, cyan)
        disc(elbow, 0.024 * h, joint)
        disc(elbow, 0.012 * h, cyan)
        plate(elbow, hand, 0.022 * h, 0.018 * h, gun, cyan)
        mid = (elbow[0] * 0.42 + hand[0] * 0.58, elbow[1] * 0.42 + hand[1] * 0.58)
        plate(mid, hand, 0.020 * h, 0.018 * h, white)
        disc(hand, 0.016 * h, white)

    # Far limbs first.
    arm(spec["arms"][1], True)
    leg(spec["legs"][1], True)

    # Torso follows the v5 profile. White armor, a dark back panel, a thin belt.
    outline = torso_outline(spec, h)
    poly(outline, shade(WHITE, False))
    chest = spec["chest"]
    n = len(outline) // 2
    back_edge = outline[:n]
    inner = [(p[0] * 0.62 + chest[0] * 0.38, p[1] * 0.62 + chest[1] * 0.38) for p in back_edge]
    if len(back_edge) >= 2:
        poly(back_edge + inner[::-1], shade(GUN, False))
    front_edge = outline[n:]
    if len(front_edge) >= 2:
        draw.line([P(p) for p in front_edge], fill=shade(CYAN, False), width=max(2, int(0.007 * h)))
    hip = spec["hip"]
    waist_y = chest[1] * 0.42 + hip[1] * 0.58
    belt_w = 0.070 * h
    draw.line(
        [(chest[0] - belt_w + ox, waist_y + oy), (chest[0] + belt_w + ox, waist_y + oy)],
        fill=shade(GUN_DK, False),
        width=max(3, int(0.012 * h)),
    )

    leg(spec["legs"][0], False)
    # Neck rings under the helmet collar.
    neck, neck_top = spec["neck"], spec["neck_top"]
    bone(neck, neck_top, 0.040 * h, 0.032 * h, shade(GUN, False))
    mid = ((neck[0] + neck_top[0]) * 0.5, (neck[1] + neck_top[1]) * 0.5)
    disc(mid, 0.034 * h, shade(GUN_DK, False))
    arm(spec["arms"][0], False)

    # Canon helmet. Same bitmap every frame. Translation only.
    hx = int(round(spec["head"][0] + ox - helmet.width * 0.50))
    hy = int(round(spec["head"][1] + oy - helmet.height * 0.46))
    base.alpha_composite(helmet, (hx, hy))


def scale_helmet(raw: Image.Image, h: float) -> Image.Image:
    target = 0.195 * h
    scale = target / raw.height
    size = (max(1, int(round(raw.width * scale))), max(1, int(round(raw.height * scale))))
    return raw.resize(size, Image.Resampling.LANCZOS)


def render_frame(i: int, helmet: Image.Image) -> tuple[Image.Image, dict]:
    spec = sil.frame_spec(i, FIG)
    img = Image.new("RGBA", (CELL_W, CELL_H), (0, 0, 0, 0))
    ground = spec["ground"]
    ox = CELL_W * 0.50 - spec["hip"][0]
    oy = CELL_H * 0.90 - ground
    paint(img, spec, ox, oy, FIG, helmet)
    gy = int(round(ground + oy))
    draw = ImageDraw.Draw(img)
    draw.line((12, gy, CELL_W - 12, gy), fill=(210, 214, 220, 180), width=2)
    return img, spec | {"ox": ox, "oy": oy, "gy": gy}


def main() -> None:
    raw = load_helmet()
    helmet = scale_helmet(raw, FIG)
    frames = []
    for i in range(8):
        fr, _ = render_frame(i, helmet)
        frames.append(fr)

    strip = Image.new("RGBA", (CELL_W * 8, CELL_H), (0, 0, 0, 0))
    for i, fr in enumerate(frames):
        strip.alpha_composite(fr, (i * CELL_W, 0))
    strip.save(OUT / "grok9-walk-armor-strip.png")

    # One scale for every frame, taken from the contact figure, so the bob stays.
    contact = frames[0]
    alpha = contact.split()[-1]
    bbox = alpha.point(lambda a: 255 if a > 16 else 0).getbbox()
    span = max(1, bbox[3] - bbox[1])
    scale = 86.0 / span

    def pack(sc: float, backdrop: tuple[int, int, int]) -> list[Image.Image]:
        out = []
        nw = max(1, int(round(CELL_W * sc)))
        nh = max(1, int(round(CELL_H * sc)))
        for fr in frames:
            small = fr.resize((nw, nh), Image.Resampling.NEAREST)
            rgb = Image.new("RGB", (nw, nh), backdrop)
            rgb.paste(small, mask=small.split()[-1])
            out.append(rgb)
        return out

    def save_gif(seq: list[Image.Image], name: str) -> None:
        seq[0].save(
            OUT / name,
            save_all=True,
            append_images=seq[1:],
            duration=130,
            loop=0,
            disposal=2,
        )

    small = pack(scale, BACKDROP)
    big = pack(scale * 4, BACKDROP)
    save_gif(small, "grok9-walk-armor-86.gif")
    save_gif(big, "grok9-walk-armor-4x.gif")
    compare(big)
    print("helmet", raw.size, "scaled", helmet.size, "cell", CELL_W, CELL_H, "scale", round(scale, 4))
    print("wrote", OUT)


def compare(armor_frames: list[Image.Image]) -> None:
    sil_gif = Image.open(ROOT / "artifacts" / "silhouette-walk" / "grok9-walk-4x.gif")
    n = min(8, sil_gif.n_frames, len(armor_frames))
    frames = []
    gap = 16
    for i in range(n):
        sil_gif.seek(i)
        left = sil_gif.convert("RGB")
        right = armor_frames[i]
        width = left.width + gap + right.width
        height = max(left.height, right.height) + 28
        canvas = Image.new("RGB", (width, height), (244, 241, 234))
        draw = ImageDraw.Draw(canvas)
        draw.text((8, 4), "v5 silhouette", fill=(22, 24, 28))
        draw.text((left.width + gap + 8, 4), "armored", fill=(22, 24, 28))
        canvas.paste(left, (0, height - left.height))
        canvas.paste(right, (left.width + gap, height - right.height))
        frames.append(canvas)
    frames[0].save(
        OUT / "grok9-walk-armor-compare.gif",
        save_all=True,
        append_images=frames[1:],
        duration=130,
        loop=0,
        disposal=2,
    )


if __name__ == "__main__":
    main()
