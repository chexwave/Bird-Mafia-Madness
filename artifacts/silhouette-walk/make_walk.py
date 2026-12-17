#!/usr/bin/env python3
"""GROK-9 silhouette walk test.

Eight whole-figure poses, not a cut-out puppet. Proportions are measured
from the canon profile (top, chin, hip, knee, ground guides on
canon/grok-9/grok-9-turnaround-v02.png). Facing right.

Leg A and arm A are the near side, drawn last in near-black. Leg B and arm
B are the far side, drawn first in mid grey, so a tucked far foot stays
visible behind the near calf. Frames 4-7 are frames 0-3 with the legs and
arms swapped: the leg that was behind now leads.

The planted foot's ground contact moves backward relative to the hip at a
constant rate, which is a foot stuck to the floor while the body travels.
"""

from __future__ import annotations

import math
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

OUT = Path(__file__).resolve().parent
FONT = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 28)
FONT_SM = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 18)

# Fractions of figure height, from the profile guides.
# top 0, chin 0.143, shoulder ~0.19, hip 0.426, knee 0.686, ankle ~0.915, ground 1.
HIP_FROM_TOP = 0.426
KNEE_FROM_TOP = 0.686
ANKLE_FROM_TOP = 0.915
THIGH = KNEE_FROM_TOP - HIP_FROM_TOP
SHIN = ANKLE_FROM_TOP - KNEE_FROM_TOP
LEG = THIGH + SHIN
HEAD_R = 0.072
SHOULDER_DROP = 0.19  # below top of head-top... measured from figure top
# Shoulder sits a little below the chin/neck.
TORSO = HIP_FROM_TOP - 0.20

NEAR = (22, 24, 28, 255)  # leg A, arm A, torso, head
FAR = (152, 154, 160, 255)  # leg B, arm B, behind the near side
INK = NEAR
PAPER = (244, 241, 234, 255)
GROUND = (40, 40, 40, 255)

# One step, heel to heel, about two-thirds of the leg. The body moves this
# far between contacts. Divided by 4 frames, that is how fast a planted
# foot steps backward relative to the hip.
LEG_LEN = THIGH + SHIN
STEP = 0.66 * LEG_LEN
TRAVEL = STEP / 4


def rot(x: float, y: float, deg: float) -> tuple[float, float]:
    a = math.radians(deg)
    c, s = math.cos(a), math.sin(a)
    return c * x - s * y, s * x + c * y


def boot_local(h: float) -> list[tuple[float, float]]:
    """Boot around the ankle. +x is the toe, +y is down.

    Length is about 0.12 of height and the sole about 0.08, matching the
    canon profile boot. The toe is long enough that a toe-off lifts the heel.
    """
    return [
        (-0.016 * h, 0.010 * h),
        (-0.032 * h, 0.042 * h),
        (-0.026 * h, 0.078 * h),
        (0.072 * h, 0.082 * h),
        (0.096 * h, 0.052 * h),
        (0.062 * h, 0.024 * h),
        (0.016 * h, 0.008 * h),
    ]


def boot_contact(h: float, deg: float) -> tuple[float, float]:
    """Offset from the ankle to the lowest boot point after rotation."""
    pts = [rot(x, y, deg) for x, y in boot_local(h)]
    return max(pts, key=lambda p: p[1])


KEYS = ("CONTACT", "DOWN", "PASSING", "UP")


# One leg through the cycle. x is the ground-contact point, forward of the hip,
# in fractions of height. Positive foot angle drops the toe.
# Lift is extra clearance of the sole above the ground.
# Frames 0-4 are one plant. The contact point steps back by TRAVEL each
# frame, so the foot stays stuck while the body moves. Frame 5 has already
# lifted and come in, so the down pose is not a split. 6 passes. 7 reaches.
# Heel is this far ahead of the hip at contact. The back toe is one step behind.
_FRONT = 0.125
PHASES = [
    (_FRONT - 0 * TRAVEL, -16, 0.000),
    (_FRONT - 1 * TRAVEL, 0, 0.000),
    (_FRONT - 2 * TRAVEL, 4, 0.000),
    (_FRONT - 3 * TRAVEL, 46, 0.000),
    (_FRONT - 4 * TRAVEL, 34, 0.000),
    (-0.10, 12, 0.055),  # just lifted and already coming in
    (-0.02, 4, 0.110),   # passing: knee leads, foot behind the calf
    (0.08, -12, 0.042),  # reaching, heel leading, still off the floor
]
# Fraction of a straight leg for the leg that is holding this key.
# Down dips. Passing stays a little soft so the toe-off sits higher.
HOLD = (0.998, 0.90, 0.972, 0.999)
# Arm A on frames 0-3. Positive swings backward. Frames 4-7 swap the arms.
ARM_A_FIRST = (34, 24, 16, -10)


def arm_swings(i: int) -> tuple[float, float]:
    """Arm A, arm B. The second half is the first half with the arms swapped."""
    i %= 8
    if i >= 4:
        a, b = arm_swings(i - 4)
        return b, a
    a = ARM_A_FIRST[i]
    return a, -a


def leg_phase(i: int) -> tuple[float, float, float]:
    return PHASES[i % 8]


def frame_spec(i: int, h: float) -> dict:
    """Joint positions for one in-place pose. y grows downward."""
    i %= 8
    key = i % 4
    ground = 0.96 * h
    # +1 when leg A is the leading leg.
    lead = math.cos(2 * math.pi * i / 8.0)
    l1, l2 = THIGH * h, SHIN * h
    full = l1 + l2

    def ankle_of(phase: int, lift_scale: float = 1.0):
        xf, deg, lift = leg_phase(phase)
        low = boot_contact(h, deg)
        ankle_x = xf * h - low[0]
        ankle_above = low[1] + lift * h * lift_scale
        return ankle_x, ankle_above, deg

    # The leg that is holding this key sets the hip height.
    hold_phase = i if i < 4 else (i + 4) % 8
    ax, above, _ = ankle_of(hold_phase)
    reach = HOLD[key] * full
    horiz = abs(ax)  # hip x is 0; sockets are a small shift, applied after
    horiz = min(horiz, reach * 0.98)
    vert = math.sqrt(max(reach * reach - horiz * horiz, 1.0))
    hip_above = above + vert
    hip_y = ground - hip_above
    hip = (0.0, hip_y)
    # A small counter-twist. The sockets stay inside the pelvis, and the
    # shoulders stay inside the ribcage, so nothing floats beside the head.
    hip_twist = 0.030 * h * lead
    socket_a = (hip[0] + hip_twist, hip[1] + 0.012 * h)
    socket_b = (hip[0] - hip_twist, hip[1] + 0.012 * h)

    lean = 2.0
    chest = (
        hip[0] + math.sin(math.radians(lean)) * TORSO * h,
        hip[1] - math.cos(math.radians(lean)) * TORSO * h,
    )
    # Near shoulder moves back when the near leg is forward. The roots sit
    # down in the upper chest, not out beside the neck.
    sh_twist = 0.022 * h * lead
    shoulder_a = (chest[0] - 0.046 * h - sh_twist, chest[1] + 0.018 * h)
    shoulder_b = (chest[0] + 0.038 * h + sh_twist, chest[1] + 0.018 * h)
    shoulder = ((shoulder_a[0] + shoulder_b[0]) * 0.5, chest[1])
    # Neck is a real column. The head center is a full head-radius above it,
    # so the skull sits on the neck instead of in the collarbone.
    neck = (chest[0] - sh_twist * 0.25, chest[1] - 0.006 * h)
    neck_top = (neck[0], neck[1] - 0.062 * h)
    head_c = (neck_top[0], neck_top[1] - HEAD_R * h * 0.82)

    def leg(which: int):
        phase = i if which == 0 else (i + 4) % 8
        ankle_x, ankle_above, deg = ankle_of(phase)
        socket = socket_a if which == 0 else socket_b
        ankle = (ankle_x, ground - ankle_above)
        knee, ankle, _clamped = solve_knee(socket, ankle, l1, l2)
        return socket, knee, ankle, deg

    la = leg(0)
    lb = leg(1)

    def arm(swing: float, prev: float, origin: tuple[float, float]):
        # The upper arm leads. The forearm lags one frame, and the forward
        # swing bends more than the back swing.
        upper, fore = 0.172 * h, 0.148 * h
        ux, uy = rot(0, upper, swing)
        elbow_p = (origin[0] + ux, origin[1] + uy)
        lagged = prev * 0.7 + swing * 0.3
        # Forward swing bends more. The back swing stays opener, only a little soft.
        fore_ang = lagged * (0.18 if swing < 0 else 0.88)
        fx, fy = rot(0, fore, fore_ang)
        hand = (elbow_p[0] + fx, elbow_p[1] + fy)
        return origin, elbow_p, hand

    swing_a, swing_b = arm_swings(i)
    prev_a, prev_b = arm_swings((i - 1) % 8)
    arm_a = arm(swing_a, prev_a, shoulder_a)
    arm_b = arm(swing_b, prev_b, shoulder_b)
    return {
        "hip": hip,
        "hip_near": socket_a,
        "hip_far": socket_b,
        "shoulder": shoulder,
        "shoulder_near": shoulder_a,
        "shoulder_far": shoulder_b,
        "chest": chest,
        "neck": neck,
        "neck_top": neck_top,
        "head": head_c,
        "legs": (la, lb),
        "arms": (arm_a, arm_b),
        "swings": (swing_a, swing_b),
        "ground": ground,
        "key": KEYS[key],
        "lead": lead,
        "hip_above": hip_above / h,
    }


def solve_knee(hip, ankle, l1, l2):
    """Forward-bending knee. Pulls the ankle in if the pose cannot reach it."""
    dx = ankle[0] - hip[0]
    dy = ankle[1] - hip[1]
    dist = math.hypot(dx, dy)
    maxd = l1 + l2 - 0.4
    mind = abs(l1 - l2) + 0.4
    clamped = False
    if dist < 1e-3:
        dist = mind
        dx, dy = mind, 0.0
        clamped = True
    if dist > maxd or dist < mind:
        dist2 = min(max(dist, mind), maxd)
        scale = dist2 / dist
        ankle = (hip[0] + dx * scale, hip[1] + dy * scale)
        dx, dy = ankle[0] - hip[0], ankle[1] - hip[1]
        dist = dist2
        clamped = True
    ang = math.atan2(dy, dx)
    cos_a = (l1 * l1 + dist * dist - l2 * l2) / (2 * l1 * dist)
    cos_a = max(-1.0, min(1.0, cos_a))
    theta = math.acos(cos_a)
    options = []
    for delta in (theta, -theta):
        a = ang + delta
        knee = (hip[0] + math.cos(a) * l1, hip[1] + math.sin(a) * l1)
        options.append(knee)
    knee = max(options, key=lambda k: k[0])
    return knee, ankle, clamped


def quad(a, b, ra, rb) -> list[tuple[float, float]]:
    dx, dy = b[0] - a[0], b[1] - a[1]
    length = math.hypot(dx, dy) or 1.0
    nx, ny = -dy / length, dx / length
    return [
        (a[0] + nx * ra, a[1] + ny * ra),
        (b[0] + nx * rb, b[1] + ny * rb),
        (b[0] - nx * rb, b[1] - ny * rb),
        (a[0] - nx * ra, a[1] - ny * ra),
    ]


def paint(draw: ImageDraw.ImageDraw, spec: dict, ox: float, oy: float, h: float) -> None:
    def P(p):
        return (p[0] + ox, p[1] + oy)

    def disc(p, r, color):
        x, y = P(p)
        draw.ellipse((x - r, y - r, x + r, y + r), fill=color)

    def bone(a, b, ra, rb, color):
        draw.polygon([P(p) for p in quad(a, b, ra, rb)], fill=color)
        disc(a, ra, color)
        disc(b, rb, color)

    def thigh(spec_leg, color):
        sock, knee, ankle, deg = spec_leg
        bone(sock, knee, 0.050 * h, 0.040 * h, color)
        disc(knee, 0.042 * h, color)

    def shin(spec_leg, color):
        sock, knee, ankle, deg = spec_leg
        bone(knee, ankle, 0.038 * h, 0.030 * h, color)
        disc(ankle, 0.032 * h, color)
        pts = [rot(x, y, deg) for x, y in boot_local(h)]
        draw.polygon([(ankle[0] + x + ox, ankle[1] + y + oy) for x, y in pts], fill=color)

    def arm(spec_arm, color):
        a, b, c = spec_arm
        bone(a, b, 0.034 * h, 0.026 * h, color)
        bone(b, c, 0.026 * h, 0.020 * h, color)
        ang = math.atan2(c[1] - b[1], c[0] - b[0])
        mitten = []
        for px, py in ((0.00, 0.018), (0.055, 0.016), (0.062, 0.0), (0.050, -0.018), (0.0, -0.016)):
            rx, ry = rot(px * h, py * h, math.degrees(ang))
            mitten.append((c[0] + rx, c[1] + ry))
        draw.polygon([P(p) for p in mitten], fill=color)

    # Far arm from a root inside the chest. A small cap marks the joint.
    disc(spec["shoulder_far"], 0.036 * h, FAR)
    arm(spec["arms"][1], FAR)
    # Thighs: far then near. Shins: back foot first, so a passing foot tucks
    # behind the support calf and still shows in the other tone.
    thigh(spec["legs"][1], FAR)
    thigh(spec["legs"][0], NEAR)

    def foot_x(spec_leg):
        ankle, deg = spec_leg[2], spec_leg[3]
        low = boot_contact(h, deg)
        return ankle[0] + low[0]

    for index in sorted((1, 0), key=lambda n: foot_x(spec["legs"][n])):
        shin(spec["legs"][index], FAR if index == 1 else NEAR)

    # One torso: ribcage down into a round pelvis. The waist is narrower,
    # but it stays connected. The ellipse rounds the hip so the thighs
    # come out of a curve instead of a shelf.
    sh, hp = spec["chest"], spec["hip"]
    dx, dy = hp[0] - sh[0], hp[1] - sh[1]
    length = math.hypot(dx, dy) or 1
    nx, ny = -dy / length, dx / length
    sign = 1 if spec["lead"] >= 0 else -1
    lead = abs(spec["lead"])

    def side(p, w):
        a = (p[0] + nx * w, p[1] + ny * w)
        b = (p[0] - nx * w, p[1] - ny * w)
        if a[0] <= b[0]:
            return a, b
        return b, a

    def bias(p, amount):
        return (p[0] + amount, p[1])

    top_back, top_front = side(sh, 0.076 * h)
    top_back = bias(top_back, -0.016 * h * sign)
    top_front = bias(top_front, 0.016 * h * sign)
    chest_p = (sh[0] * 0.78 + hp[0] * 0.22, sh[1] * 0.78 + hp[1] * 0.22)
    ch_back, ch_front = side(chest_p, (0.088 + 0.004 * lead) * h)
    waist = (sh[0] * 0.50 + hp[0] * 0.50, sh[1] * 0.50 + hp[1] * 0.50)
    w_back, w_front = side(waist, 0.064 * h)
    flare = (sh[0] * 0.16 + hp[0] * 0.84, sh[1] * 0.16 + hp[1] * 0.84)
    f_back, f_front = side(flare, 0.080 * h)
    hip_back, hip_front = side(hp, 0.062 * h)
    outline = [
        top_back, ch_back, w_back, f_back, hip_back,
        hip_front, f_front, w_front, ch_front, top_front,
    ]
    draw.polygon([P(p) for p in outline], fill=NEAR)
    hx, hy = P(hp)
    prx = (0.084 + 0.006 * lead) * h
    # Bottom cap only, so the hip is a curve under the flare, not a separate ball.
    draw.ellipse((hx - prx, hy - 0.022 * h, hx + prx, hy + 0.052 * h), fill=NEAR)
    disc(sh, 0.050 * h, NEAR)
    disc(spec["shoulder_near"], 0.034 * h, NEAR)

    neck, neck_top, head = spec["neck"], spec["neck_top"], spec["head"]
    bone(neck, neck_top, 0.046 * h, 0.038 * h, NEAR)
    hx, hy = P(head)
    draw.ellipse(
        (hx - HEAD_R * h, hy - HEAD_R * h * 1.02, hx + HEAD_R * h, hy + HEAD_R * h * 0.96),
        fill=NEAR,
    )

    arm(spec["arms"][0], NEAR)


def render_frame(i: int, w: int, h: int, fig: float) -> tuple[Image.Image, dict]:
    spec = frame_spec(i, fig)
    img = Image.new("RGBA", (w, h), PAPER)
    d = ImageDraw.Draw(img)
    ground = spec["ground"]
    # Center the hip in the cell.
    ox = w * 0.50 - spec["hip"][0]
    oy = h * 0.90 - ground
    paint(d, spec, ox, oy, fig)
    gy = ground + oy
    d.line((16, gy, w - 16, gy), fill=GROUND, width=3)
    return img, spec | {"ox": ox, "oy": oy, "gy": gy}


def strip() -> None:
    fig = 520.0
    cell_w, cell_h = 430, 760
    sheet = Image.new("RGBA", (cell_w * 8, cell_h + 64), PAPER)
    d = ImageDraw.Draw(sheet)
    d.text((16, 14), "GROK-9 walk    near leg black, far leg grey    contact · down · passing · up · then the other leg", fill=INK, font=FONT)
    for i in range(8):
        fr, _ = render_frame(i, cell_w, cell_h - 8, fig)
        sheet.paste(fr, (i * cell_w, 56))
        label = f"{i + 1}  {KEYS[i % 4]}"
        d.text((i * cell_w + 16, 64), label, fill=INK, font=FONT_SM)
    sheet.convert("RGB").save(OUT / "grok9-walk-strip.png", quality=95)


def ink_span(fr: Image.Image) -> int:
    """Height of the dark figure, ignoring the pale paper."""
    px = fr.load()
    top, bot = fr.height, -1
    for y in range(fr.height):
        for x in range(fr.width):
            r, g, b, a = px[x, y]
            if a > 200 and r < 200:
                top = min(top, y)
                bot = max(bot, y)
                break
    return max(1, bot - top + 1)


def gifs() -> None:
    fig = 520.0
    cell_w, cell_h = 430, 700
    frames = []
    specs = []
    for i in range(8):
        fr, spec = render_frame(i, cell_w, cell_h, fig)
        frames.append(fr)
        specs.append(spec)
    # One scale for every frame, so the bob survives. The contact figure
    # (head through the sole, plus the ground line) lands near 86px.
    scale = 86.0 / ink_span(frames[0])
    big = 4

    def pack(sc: float) -> list[Image.Image]:
        out = []
        for fr in frames:
            nw, nh = max(1, int(round(fr.width * sc))), max(1, int(round(fr.height * sc)))
            small = fr.resize((nw, nh), Image.Resampling.NEAREST)
            rgb = Image.new("RGB", small.size, PAPER[:3])
            rgb.paste(small, mask=small.split()[-1])
            out.append(rgb)
        return out

    def save(seq: list[Image.Image], name: str) -> None:
        seq[0].save(OUT / name, save_all=True, append_images=seq[1:], duration=130, loop=0, disposal=2)

    save(pack(scale), "grok9-walk-86.gif")
    save(pack(scale * big), "grok9-walk-4x.gif")
    onion(frames, specs, fig)


def onion(frames: list[Image.Image], specs: list[dict], fig: float) -> None:
    """Eight poses spaced the way the body travels, plus hip and foot paths.

    A planted foot stays on one vertical line. The hip rises and falls as it moves.
    """
    step = TRAVEL * fig
    src_w, src_h = frames[0].size
    margin = 40
    w = int(src_w + step * 7 + margin)
    h = src_h + 36
    img = Image.new("RGBA", (w, h), PAPER)
    gy = specs[0]["gy"] + 36
    # Light ghosts. The source frame is opaque paper, so the mask is the ink only.
    for i, fr in enumerate(frames):
        ghost = Image.new("RGBA", (w, h), (0, 0, 0, 0))
        ink = fr.convert("L").point(lambda v: 48 if v < 210 else 0)
        color = Image.new("RGBA", fr.size, (30, 32, 36, 255))
        color.putalpha(ink)
        ghost.alpha_composite(color, (int(i * step), 36))
        img.alpha_composite(ghost)
    d = ImageDraw.Draw(img)
    d.line((20, gy, w - 20, gy), fill=(160, 70, 50, 255), width=2)
    hips, feet_a, feet_b = [], [], []
    for i, spec in enumerate(specs):
        ox = spec["ox"] + i * step
        oy = spec["oy"] + 36
        hips.append((spec["hip"][0] + ox, spec["hip"][1] + oy))
        for which, bucket in ((0, feet_a), (1, feet_b)):
            ankle = spec["legs"][which][2]
            deg = spec["legs"][which][3]
            low = boot_contact(fig, deg)
            bucket.append((ankle[0] + low[0] + ox, ankle[1] + low[1] + oy))
    d.line(hips, fill=(200, 40, 40, 255), width=3)
    d.line(feet_a, fill=(20, 90, 180, 255), width=3)
    d.line(feet_b, fill=(20, 140, 70, 255), width=3)
    for p in hips:
        d.ellipse((p[0] - 5, p[1] - 5, p[0] + 5, p[1] + 5), fill=(200, 40, 40, 255))
    for p in feet_a:
        d.ellipse((p[0] - 4, p[1] - 4, p[0] + 4, p[1] + 4), fill=(20, 90, 180, 255))
    for p in feet_b:
        d.ellipse((p[0] - 4, p[1] - 4, p[0] + 4, p[1] + 4), fill=(20, 140, 70, 255))
    d.text((16, 10), "hips red    feet blue and green    planted contacts stack on one spot", fill=INK, font=FONT_SM)
    img.convert("RGB").save(OUT / "grok9-walk-paths.png", quality=95)


def half_overlay() -> None:
    """Frames 1-4 with 5-8 laid on top, shifted, in the two tones.

    The second half sits 48px to the right. Where the first half leads with
    the black leg, the second half leads with the grey leg.
    """
    fig = 520.0
    cell_w, cell_h = 460, 720
    shift = 48
    sheet = Image.new("RGBA", (cell_w * 4, cell_h + 56), PAPER)
    d = ImageDraw.Draw(sheet)
    d.text(
        (16, 14),
        "frames 1–4, with 5–8 shifted right on top    black near leg    grey far leg",
        fill=INK,
        font=FONT_SM,
    )
    for i in range(4):
        base, _ = render_frame(i, cell_w, cell_h, fig)
        other, _ = render_frame(i + 4, cell_w, cell_h, fig)
        cell = base.copy()
        layer = Image.new("RGBA", (cell_w, cell_h), (0, 0, 0, 0))
        layer.paste(other, (shift, 0))
        cell.alpha_composite(layer)
        sheet.paste(cell, (i * cell_w, 48))
        d.text((i * cell_w + 16, 56), f"{i + 1} under  {i + 5}", fill=INK, font=FONT_SM)
    sheet.convert("RGB").save(OUT / "grok9-walk-half-overlay.png", quality=95)


def report() -> None:
    h = 520.0
    full = (THIGH + SHIN) * h
    print(f"step/leg {STEP / LEG_LEN:.2f}  travel/frame {TRAVEL:.3f}")
    print(f"{'fr':>3} {'key':<8} {'hip':>5} {'sh':>6}  leg  {'ext':>5} {'kneeX':>6} {'footX':>6} {'deg':>4}")
    for i in range(8):
        spec = frame_spec(i, h)
        sh = (spec["shoulder_near"][0] - spec["shoulder_far"][0]) / h
        print(f"{i:3} {spec['key']:<8} {spec['hip_above']:5.3f} {sh:+6.3f}", end="")
        for n, (sock, knee, ankle, deg) in enumerate(spec["legs"]):
            dist = math.hypot(ankle[0] - sock[0], ankle[1] - sock[1])
            low = boot_contact(h, deg)
            foot_x = (ankle[0] + low[0]) / h
            knee_x = (knee[0] - sock[0]) / h
            bit = f"  L{n} {dist / full:5.3f} {knee_x:+6.3f} {foot_x:+6.3f} {deg:4.0f}"
            print(bit if n == 0 else "\n" + " " * 18 + bit, end="")
        print()


def compare() -> None:
    """v3 on the left, this posture pass on the right."""
    old_path = OUT / "grok9-walk-4x-v3.gif"
    new_path = OUT / "grok9-walk-4x.gif"
    if not old_path.exists():
        return
    old = Image.open(old_path)
    new = Image.open(new_path)
    n = min(old.n_frames, new.n_frames)
    frames = []
    gap = 16
    for i in range(n):
        old.seek(i)
        new.seek(i)
        a = old.convert("RGB")
        b = new.convert("RGB")
        width = a.width + gap + b.width
        height = max(a.height, b.height) + 32
        canvas = Image.new("RGB", (width, height), PAPER[:3])
        draw = ImageDraw.Draw(canvas)
        draw.text((8, 6), "v3", fill=INK[:3], font=FONT_SM)
        draw.text((a.width + gap + 8, 6), "v4", fill=INK[:3], font=FONT_SM)
        canvas.paste(a, (0, height - a.height))
        canvas.paste(b, (a.width + gap, height - b.height))
        frames.append(canvas)
    frames[0].save(
        OUT / "grok9-walk-4x-compare.gif",
        save_all=True,
        append_images=frames[1:],
        duration=130,
        loop=0,
        disposal=2,
    )


def main() -> None:
    report()
    strip()
    gifs()
    half_overlay()
    compare()
    print("wrote", OUT)


if __name__ == "__main__":
    main()
