import {
  heroSoleFrameAnchor,
  heroCellToWorld,
  type HeroAction,
  type HeroDrawPose,
  type SoleAnchor,
} from "./heroSprites";

export type FlameMode = "off" | "ignite" | "roar" | "hover" | "brake";

export type JetFlameState = {
  time: number;
  vy: number;
  jetpacking: boolean;
  grounded: boolean;
  frame: number;
  character?: "grok" | "goblin";
  action?: HeroAction;
};

const LEFT_PHASE = 0.35;
const RIGHT_PHASE = 2.15;

export function grokFlameMode(state: JetFlameState): FlameMode {
  const frame = ((state.frame % 8) + 8) % 8;
  const hovering = state.jetpacking || state.action === "hover";
  if (hovering) {
    if (state.vy < -40) return "roar";
    return "hover";
  }
  if (state.grounded) return frame === 0 ? "ignite" : "off";
  if (frame === 7) return "off";
  if (frame === 0) return "ignite";
  if (state.vy < -40) return "roar";
  if (Math.abs(state.vy) <= 40) return "hover";
  return "brake";
}

function flameAnchor(state: JetFlameState) {
  const character = state.character ?? "grok";
  const action: HeroAction = state.action === "hover" || state.jetpacking ? "hover" : "jump";
  return heroSoleFrameAnchor(character, action, state.frame);
}

function flameLength(mode: FlameMode, jetpacking: boolean, time: number, phase: number): number {
  const flick = 0.88 + Math.sin(time * 27 + phase) * 0.08 + Math.sin(time * 41 + phase * 1.7) * 0.05;
  if (mode === "ignite") return 10 * flick;
  if (mode === "roar") return (jetpacking ? 68 : 54) * flick;
  if (mode === "hover") return 24 * flick;
  if (mode === "brake") return 15 * flick;
  return 0;
}

function flameWidth(mode: FlameMode, jetpacking: boolean): number {
  if (mode === "ignite") return 5.0;
  if (mode === "roar") return jetpacking ? 11.2 : 9.6;
  if (mode === "hover") return 7.0;
  if (mode === "brake") return 6.0;
  return 0;
}

function tonguePath(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  dx: number,
  dy: number,
  length: number,
  width: number,
  time: number,
  phase: number,
  split: number,
) {
  const px = -dy;
  const py = dx;
  const segs = 9;
  ctx.beginPath();
  ctx.moveTo(ox + px * width * 0.42, oy + py * width * 0.42);
  for (let i = 1; i <= segs; i++) {
    const t = i / segs;
    const wave =
      Math.sin(time * 19 + phase + t * 8.4) * width * 0.38 * t +
      Math.sin(time * 33 + phase * 1.6 + t * 13.2) * width * 0.2 * t;
    const taper = width * (1 - t * 0.92) * (0.78 + 0.22 * Math.sin(time * 23 + phase + t * 6));
    const along = length * t;
    ctx.lineTo(ox + dx * along + px * (taper + wave), oy + dy * along + py * (taper + wave));
  }
  const tipWave = Math.sin(time * 29 + phase) * width * 0.55;
  const splitWave = Math.sin(time * 37 + phase * 1.3) * width * split;
  ctx.quadraticCurveTo(
    ox + dx * (length * 1.12) + px * (tipWave + splitWave),
    oy + dy * (length * 1.12) + py * (tipWave + splitWave),
    ox + dx * length * 0.98 + px * splitWave * 0.35,
    oy + dy * length * 0.98 + py * splitWave * 0.35,
  );
  ctx.quadraticCurveTo(
    ox + dx * (length * 1.06) + px * (tipWave - splitWave),
    oy + dy * (length * 1.06) + py * (tipWave - splitWave),
    ox + dx * length - px * width * 0.08,
    oy + dy * length - py * width * 0.08,
  );
  for (let i = segs; i >= 1; i--) {
    const t = i / segs;
    const wave =
      Math.sin(time * 21 + phase + 1.4 + t * 7.6) * width * 0.34 * t +
      Math.sin(time * 36 + phase * 1.2 + t * 12.1) * width * 0.18 * t;
    const taper = width * (1 - t * 0.92) * (0.8 + 0.2 * Math.cos(time * 25 + phase + t * 5.5));
    const along = length * t;
    ctx.lineTo(ox + dx * along - px * (taper + wave), oy + dy * along - py * (taper + wave));
  }
  ctx.lineTo(ox - px * width * 0.42, oy - py * width * 0.42);
  ctx.closePath();
}

function fillTongue(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  dx: number,
  dy: number,
  length: number,
  inner: string,
  mid: string,
  outer: string,
  alpha: number,
) {
  const g = ctx.createLinearGradient(ox, oy, ox + dx * length, oy + dy * length);
  g.addColorStop(0, inner);
  g.addColorStop(0.28, mid);
  g.addColorStop(0.72, outer);
  g.addColorStop(1, "rgba(255, 80, 24, 0)");
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.fill();
}

function drawBootFlame(
  ctx: CanvasRenderingContext2D,
  sole: SoleAnchor,
  pose: HeroDrawPose,
  time: number,
  phase: number,
  mode: FlameMode,
  jetpacking: boolean,
) {
  const dw = pose.frameW * pose.scale;
  const dh = pose.frameH * pose.scale;
  const ox = sole.norm.x * dw;
  const oy = sole.norm.y * dh;
  let dx = sole.flame_dir.x;
  let dy = sole.flame_dir.y;
  const mag = Math.hypot(dx, dy) || 1;
  dx /= mag;
  dy /= mag;

  const length = flameLength(mode, jetpacking, time, phase);
  const width = flameWidth(mode, jetpacking);
  if (length <= 0.4) return;

  const glow = mode === "roar" ? (jetpacking ? 0.95 : 0.82) : mode === "ignite" ? 0.55 : 0.7;

  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  ctx.shadowColor = jetpacking ? "#00f0ff" : "#ff3b6b";
  ctx.shadowBlur = mode === "roar" ? 18 : 12;

  tonguePath(ctx, ox, oy, dx, dy, length, width, time, phase, 0.85);
  fillTongue(ctx, ox, oy, dx, dy, length, "#ff3b6b", "#ff3b6b", "#ff7a18", Math.min(1, glow + 0.12));

  tonguePath(ctx, ox, oy, dx, dy, length * 0.78, width * 0.62, time, phase + 0.9, 0.55);
  fillTongue(
    ctx,
    ox,
    oy,
    dx,
    dy,
    length * 0.78,
    "#fff4c2",
    jetpacking ? "#00f0ff" : "#ffcf33",
    jetpacking ? "#00f0ff" : "#ffcf33",
    Math.min(1, glow + 0.08),
  );

  tonguePath(ctx, ox, oy, dx, dy, length * 0.38, width * 0.32, time, phase + 1.8, 0.25);
  fillTongue(ctx, ox, oy, dx, dy, length * 0.38, "#ffffff", "#e8ffff", "#ffcf33", 0.95);

  ctx.restore();
}

/** Dual boot flames in facing-right cell space, behind the hero sprite. */
export function drawGrokJumpFlamesLocal(
  ctx: CanvasRenderingContext2D,
  pose: HeroDrawPose,
  state: JetFlameState,
) {
  const mode = grokFlameMode(state);
  if (mode === "off") return;
  const anchor = flameAnchor(state);
  const jet = state.jetpacking || state.action === "hover";
  drawBootFlame(ctx, anchor.left, pose, state.time, LEFT_PHASE, mode, jet);
  drawBootFlame(ctx, anchor.right, pose, state.time, RIGHT_PHASE, mode, jet);
}

export function grokFlameTipsWorld(
  pose: HeroDrawPose,
  state: JetFlameState,
  flip: boolean,
  tilt: number,
  pivot: { x: number; y: number },
): { x: number; y: number; dirX: number; dirY: number }[] {
  const mode = grokFlameMode(state);
  if (mode === "off") return [];
  const anchor = flameAnchor(state);
  const jet = state.jetpacking || state.action === "hover";
  const tips: { x: number; y: number; dirX: number; dirY: number }[] = [];
  for (const [sole, phase] of [
    [anchor.left, LEFT_PHASE],
    [anchor.right, RIGHT_PHASE],
  ] as const) {
    const length = flameLength(mode, jet, state.time, phase);
    let dx = sole.flame_dir.x;
    let dy = sole.flame_dir.y;
    const mag = Math.hypot(dx, dy) || 1;
    dx /= mag;
    dy /= mag;
    const tipCellX = sole.px.x + dx * (length / pose.scale);
    const tipCellY = sole.px.y + dy * (length / pose.scale);
    const world = heroCellToWorld(pose, tipCellX, tipCellY, flip, tilt, pivot);
    const dirWorldX = (flip ? -dx : dx) * Math.cos(tilt) - dy * Math.sin(tilt);
    const dirWorldY = (flip ? -dx : dx) * Math.sin(tilt) + dy * Math.cos(tilt);
    tips.push({ x: world.x, y: world.y, dirX: dirWorldX, dirY: dirWorldY });
  }
  return tips;
}

/** Trailing ember sparks in world space, drifting down/back from the flame tips. */
export function drawGrokFlameEmbers(
  ctx: CanvasRenderingContext2D,
  pose: HeroDrawPose,
  state: JetFlameState,
  flip: boolean,
  tilt: number,
  pivot: { x: number; y: number },
  facing: number,
) {
  const mode = grokFlameMode(state);
  if (mode === "off") return;
  const tips = grokFlameTipsWorld(pose, state, flip, tilt, pivot);
  const jet = state.jetpacking || state.action === "hover";
  const count = jet ? 8 : mode === "roar" ? 6 : mode === "hover" ? 4 : 3;
  const back = facing < 0 ? 1 : -1;
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  for (let b = 0; b < tips.length; b++) {
    const tip = tips[b]!;
    const phase = b === 0 ? LEFT_PHASE : RIGHT_PHASE;
    for (let i = 0; i < count; i++) {
      const life = (state.time * (jet ? 2.4 : 1.7) + i * 0.17 + phase * 0.11 + b * 0.31) % 1;
      const drift = 6 + life * (mode === "roar" ? 22 : 12);
      const x = tip.x + tip.dirX * life * 8 + back * life * (4 + i) + Math.sin(state.time * 14 + i + phase) * 2.2;
      const y = tip.y + Math.max(0.35, tip.dirY) * drift + life * 10;
      ctx.globalAlpha = (1 - life) * (jet ? 0.9 : 0.65);
      ctx.fillStyle = i % 3 === 0 ? "#00f0ff" : i % 2 === 0 ? "#ffcf33" : "#ff7a18";
      ctx.beginPath();
      ctx.arc(x, y, (jet ? 2.3 : 1.7) * (1 - life * 0.55), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}
