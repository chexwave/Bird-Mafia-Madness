#!/usr/bin/env python3
"""Stamp the canon helmet onto the rendered mocap frames and pack the sheets."""

from __future__ import annotations

import json
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[2]
OUT = Path(__file__).resolve().parent
RAW = OUT / "raw"
PROFILE = ROOT / "artifacts" / "rig-proof" / "grok-9" / "canon-profile-facing-right.png"
MANNEQUIN = OUT / "grok9-mocap-walk-mannequin-4x.gif"
BACKDROP = (16, 18, 26, 255)
GROUND = (190, 198, 210, 220)


def load_helmet() -> Image.Image:
    src = Image.open(PROFILE).convert("RGBA")
    crop = src.crop((0, 6, src.width, 230))
    px = crop.load()
    w, h = crop.size
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a < 8 or (y > 175 and r > 170 and g > 170 and b > 165):
                px[x, y] = (0, 0, 0, 0)
    bbox = crop.split()[-1].getbbox()
    return crop.crop(bbox)


def content_box(frames: list[Image.Image]) -> tuple[int, int, int, int]:
    boxes = [fr.split()[-1].point(lambda a: 255 if a > 20 else 0).getbbox() for fr in frames]
    boxes = [b for b in boxes if b]
    return (
        min(b[0] for b in boxes),
        min(b[1] for b in boxes),
        max(b[2] for b in boxes),
        max(b[3] for b in boxes),
    )


def stamp(clip: str, count: int, helmet: Image.Image) -> list[Image.Image]:
    meta = json.loads((RAW / f"{clip}-meta.json").read_text())
    frames = []
    for i in range(count):
        body = Image.open(RAW / f"{clip}-{i}.png").convert("RGBA")
        # About 14% smaller than the mannequin pass, so the head matches the broader chest.
        if i == 0:
            scale = 93 / helmet.height
            helm = helmet.resize(
                (max(1, int(round(helmet.width * scale))), max(1, int(round(helmet.height * scale)))),
                Image.Resampling.LANCZOS,
            )
        seat = meta[i].get("helmet") or meta[i]["neck"]
        x = int(round(seat["x"] - helm.width * 0.50))
        # The collar top is the anchor. Most of the crop sits above it, with the ribs overlapping the collar.
        y = int(round(seat["y"] - helm.height * 0.50))
        body.alpha_composite(helm, (x, y))
        frames.append(body)
    return frames


def pack(frames: list[Image.Image], name: str) -> tuple[int, int]:
    box = content_box(frames)
    pad = 18
    left = max(0, box[0] - pad)
    top = max(0, box[1] - pad)
    right = min(frames[0].width, box[2] + pad)
    bottom = min(frames[0].height, box[3] + pad + 8)
    # Lock the ground to the lowest foot pixel, just under the sole.
    ground = min(bottom - 4, box[3] + 3)
    cell_w = right - left
    cell_h = bottom - top
    strip = Image.new("RGBA", (cell_w * len(frames), cell_h), (0, 0, 0, 0))
    cells = []
    for i, fr in enumerate(frames):
        cell = fr.crop((left, top, right, bottom))
        draw = ImageDraw.Draw(cell)
        draw.line((8, ground - top, cell_w - 8, ground - top), fill=GROUND, width=2)
        cells.append(cell)
        strip.alpha_composite(cell, (i * cell_w, 0))
    strip.save(OUT / f"grok9-mocap-{name}-strip.png")
    return cell_w, cell_h


def gif(frames: list[Image.Image], name: str, height: int) -> list[Image.Image]:
    box = content_box(frames)
    span = max(1, box[3] - box[1])
    scale = height / span
    out = []
    for fr in frames:
        nw = max(1, int(round(fr.width * scale)))
        nh = max(1, int(round(fr.height * scale)))
        small = fr.resize((nw, nh), Image.Resampling.NEAREST)
        rgb = Image.new("RGB", (nw, nh), BACKDROP[:3])
        rgb.paste(small, mask=small.split()[-1])
        out.append(rgb)
    out[0].save(
        OUT / name,
        save_all=True,
        append_images=out[1:],
        duration=120,
        loop=0,
        disposal=2,
    )
    return out


def compare(armor_frames: list[Image.Image]) -> None:
    if not MANNEQUIN.exists():
        return
    old = Image.open(MANNEQUIN)
    n = min(old.n_frames, len(armor_frames))
    seq = []
    gap = 14
    for i in range(n):
        old.seek(i)
        left = old.convert("RGB")
        right = armor_frames[i]
        width = left.width + gap + right.width
        height = max(left.height, right.height) + 26
        canvas = Image.new("RGB", (width, height), (236, 234, 228))
        draw = ImageDraw.Draw(canvas)
        draw.text((6, 4), "mannequin", fill=(20, 22, 28))
        draw.text((left.width + gap + 6, 4), "mech armor", fill=(20, 22, 28))
        canvas.paste(left, (0, height - left.height))
        canvas.paste(right, (left.width + gap, height - right.height))
        seq.append(canvas)
    seq[0].save(
        OUT / "grok9-mocap-walk-compare.gif",
        save_all=True,
        append_images=seq[1:],
        duration=120,
        loop=0,
        disposal=2,
    )


def main() -> None:
    helmet = load_helmet()
    walk = stamp("walk", 8, helmet)
    run = stamp("run", 8, helmet)
    pack(walk, "walk")
    pack(run, "run")
    gif(walk, "grok9-mocap-walk-86.gif", 86)
    big = gif(walk, "grok9-mocap-walk-4x.gif", 86 * 4)
    gif(run, "grok9-mocap-run-4x.gif", 86 * 4)
    compare(big)
    print("wrote", OUT)


if __name__ == "__main__":
    main()
