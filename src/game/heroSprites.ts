/** Locked-canon runner sheets: 8 frames per strip.
 *  HD cel sheets are 512² with the sole baseline at y=480.
 *  256² walk fallbacks stay valid; foot Y is 0.9375 of frame height. */

import goblinHoverSoleFile from "./anchors/goblin-hover-sole-anchors.json";
import grok9HoverSoleFile from "./anchors/grok9-hover-sole-anchors.json";
import grok9JumpSoleFile from "./anchors/grok9-jump-sole-anchors.json";

export const HERO_FRAME_COUNT = 8;
export const HERO_HD_FRAME_SIZE = 512;
export const HERO_FOOT_Y = 480;
/** 480 / 512 — exact 2× of the previous 240 / 256 baseline. */
export const HERO_FOOT_RATIO = HERO_FOOT_Y / HERO_HD_FRAME_SIZE;
/** World-space size of one cell. Idle bodies read ~98px tall. */
export const HERO_CELL_DRAW = 124;
/** Muzzle pixels were authored on the 256² cell. */
const MUZZLE_SRC = 256;
/** Cache-bust token for the cel-shaded 512px hero set. */
export const HERO_SHEET_CACHE = "cel2";

export type HeroAction =
  | "idle"
  | "walk"
  | "run"
  | "jump"
  | "shoot"
  | "standShoot"
  | "hurt"
  | "hover"
  | "dash";

export const HERO_ACTIONS: HeroAction[] = [
  "idle",
  "walk",
  "run",
  "jump",
  "shoot",
  "standShoot",
  "hurt",
  "hover",
  "dash",
];

const cel = (file: string) => `/sprites/characters/${file}?v=${HERO_SHEET_CACHE}`;

export const HERO_SHEET_SRC: Record<"grok" | "goblin", Record<HeroAction, string>> = {
  grok: {
    idle: cel("grok9-idle-sheet.png"),
    walk: "/sprites/characters/grok9-walk-sheet.png?v=canon1",
    run: cel("grok9-run-sheet.png"),
    jump: cel("grok9-jump-sheet.png"),
    shoot: cel("grok9-shoot-sheet.png"),
    standShoot: cel("grok9-stand-shoot-sheet.png"),
    hurt: cel("grok9-hurt-sheet.png"),
    hover: cel("grok9-hover-sheet.png"),
    dash: cel("grok9-dash-sheet.png"),
  },
  goblin: {
    idle: cel("goblin-idle-sheet.png"),
    walk: "/sprites/characters/goblin-walk-sheet.png?v=canon1",
    run: cel("goblin-run-sheet.png"),
    jump: cel("goblin-jump-sheet.png"),
    shoot: cel("goblin-shoot-sheet.png"),
    standShoot: cel("goblin-stand-shoot-sheet.png"),
    hurt: cel("goblin-hurt-sheet.png"),
    hover: cel("goblin-hover-sheet.png"),
    dash: cel("goblin-dash-sheet.png"),
  },
};

/** Upright Goblin hop used when a jump has almost no horizontal speed. */
export const GOBLIN_JUMP_VERTICAL_SRC = cel("goblin-jump-vertical-sheet.png");

export type SoleAnchor = {
  px: { x: number; y: number };
  norm: { x: number; y: number };
  flame_dir: { x: number; y: number };
  sole_tilt_deg: number;
};

export type GrokJumpFrameAnchor = {
  frame: number;
  left: SoleAnchor;
  right: SoleAnchor;
  hips_px: { x: number; y: number };
};

type SoleAnchorFile = {
  frames: GrokJumpFrameAnchor[];
};

function plantedSole(x: number, y: number): SoleAnchor {
  return {
    px: { x, y },
    norm: { x: x / HERO_HD_FRAME_SIZE, y: y / HERO_HD_FRAME_SIZE },
    flame_dir: { x: 0, y: 1 },
    sole_tilt_deg: 0,
  };
}

/** Goblin jump has no authored sole JSON; keep flames on the y=480 baseline. */
const GOBLIN_JUMP_SOLE_ANCHORS: GrokJumpFrameAnchor[] = Array.from(
  { length: HERO_FRAME_COUNT },
  (_, frame) => ({
    frame,
    left: plantedSole(232, HERO_FOOT_Y),
    right: plantedSole(272, HERO_FOOT_Y),
    hips_px: { x: 256, y: 246 },
  }),
);

/**
 * Exact per-frame boot-sole anchors from the v2 cel JSON.
 * Cell space is 512px, origin top-left, y down. Hips stay at x≈256.
 */
export const GROK9_JUMP_SOLE_ANCHORS: GrokJumpFrameAnchor[] = (
  grok9JumpSoleFile as SoleAnchorFile
).frames;
export const GROK9_HOVER_SOLE_ANCHORS: GrokJumpFrameAnchor[] = (
  grok9HoverSoleFile as SoleAnchorFile
).frames;
export const GOBLIN_HOVER_SOLE_ANCHORS: GrokJumpFrameAnchor[] = (
  goblinHoverSoleFile as SoleAnchorFile
).frames;

function wrapFrame(frame: number): number {
  return ((frame % HERO_FRAME_COUNT) + HERO_FRAME_COUNT) % HERO_FRAME_COUNT;
}

export function grokJumpFrameAnchor(frame: number): GrokJumpFrameAnchor {
  const fi = wrapFrame(frame);
  return GROK9_JUMP_SOLE_ANCHORS[fi] ?? GROK9_JUMP_SOLE_ANCHORS[0]!;
}

/** Boot-sole anchors for jump and hover on both heroes. */
export function heroSoleFrameAnchor(
  character: "grok" | "goblin",
  action: HeroAction,
  frame: number,
): GrokJumpFrameAnchor {
  const fi = wrapFrame(frame);
  if (action === "hover") {
    const table = character === "grok" ? GROK9_HOVER_SOLE_ANCHORS : GOBLIN_HOVER_SOLE_ANCHORS;
    return table[fi] ?? table[0]!;
  }
  if (character === "grok") return grokJumpFrameAnchor(fi);
  return GOBLIN_JUMP_SOLE_ANCHORS[fi] ?? GOBLIN_JUMP_SOLE_ANCHORS[0]!;
}

/** Hip pivot in normalized cell space. Hover uses authored pelvis points. */
export function heroJumpPivot(
  character: "grok" | "goblin",
  frame: number,
  action: HeroAction = "jump",
): { x: number; y: number } {
  if (action === "hover" || character === "grok") {
    const hips = heroSoleFrameAnchor(character, action === "hover" ? "hover" : "jump", frame).hips_px;
    return { x: hips.x / HERO_HD_FRAME_SIZE, y: hips.y / HERO_HD_FRAME_SIZE };
  }
  return { x: 0.5, y: 0.48 };
}

/** Gun-barrel pixel in the 256² shoot cell, facing right. */
export const HERO_MUZZLE: Record<"grok" | "goblin", { x: number; y: number }> = {
  grok: { x: 205, y: 105 },
  goblin: { x: 192, y: 121 },
};

/** Gun-barrel pixel in the 256² stand-shoot cell, facing right. */
export const HERO_STAND_MUZZLE: Record<"grok" | "goblin", { x: number; y: number }> = {
  grok: { x: 200, y: 92 },
  goblin: { x: 188, y: 108 },
};

export function heroImgKey(character: "grok" | "goblin", action: HeroAction): string {
  return `${character}${action[0]!.toUpperCase()}${action.slice(1)}`;
}

export type HeroDrawPose = {
  cellLeft: number;
  cellTop: number;
  scale: number;
  feetY: number;
  frameW: number;
  frameH: number;
  footY: number;
};

function sourceSize(img: CanvasImageSource): { w: number; h: number } {
  if (typeof HTMLImageElement !== "undefined" && img instanceof HTMLImageElement) {
    return { w: img.naturalWidth || img.width, h: img.naturalHeight || img.height };
  }
  const src = img as {
    width?: number;
    height?: number;
    naturalWidth?: number;
    naturalHeight?: number;
  };
  return {
    w: src.naturalWidth || src.width || HERO_HD_FRAME_SIZE * HERO_FRAME_COUNT,
    h: src.naturalHeight || src.height || HERO_HD_FRAME_SIZE,
  };
}

/** Slice an 8-frame strip from the loaded sheet size (4096×512 or 2048×256). */
export function heroFrameMetrics(img: CanvasImageSource): {
  frameW: number;
  frameH: number;
  footY: number;
} {
  const { w, h } = sourceSize(img);
  const frameW = w / HERO_FRAME_COUNT;
  const frameH = h;
  return { frameW, frameH, footY: frameH * HERO_FOOT_RATIO };
}

/** Place a cell so the sole baseline sits on the dest collision bottom. */
export function heroDrawPose(
  x: number,
  y: number,
  dw: number,
  dh: number,
  squash = 0,
  sheet?: CanvasImageSource,
): HeroDrawPose {
  const metrics = sheet
    ? heroFrameMetrics(sheet)
    : {
        frameW: HERO_HD_FRAME_SIZE,
        frameH: HERO_HD_FRAME_SIZE,
        footY: HERO_FOOT_Y,
      };
  const cell = HERO_CELL_DRAW * (1 - squash * 0.22);
  const scale = cell / metrics.frameW;
  const feetY = y + dh;
  return {
    cellLeft: x + dw * 0.5 - cell * 0.5,
    cellTop: feetY - metrics.footY * scale,
    scale,
    feetY,
    frameW: metrics.frameW,
    frameH: metrics.frameH,
    footY: metrics.footY,
  };
}

export function heroMuzzleWorld(
  character: "grok" | "goblin",
  facing: number,
  pose: HeroDrawPose,
  action: HeroAction = "shoot",
): { x: number; y: number } {
  const m = action === "standShoot" ? HERO_STAND_MUZZLE[character] : HERO_MUZZLE[character];
  const src = pose.frameW / MUZZLE_SRC;
  const mx = m.x * src;
  const my = m.y * src;
  const localX = facing < 0 ? pose.frameW - mx : mx;
  return {
    x: pose.cellLeft + localX * pose.scale,
    y: pose.cellTop + my * pose.scale,
  };
}

export function heroJumpPivotWorld(
  pose: HeroDrawPose,
  pivot: { x: number; y: number },
): { x: number; y: number } {
  return {
    x: pose.cellLeft + pivot.x * pose.frameW * pose.scale,
    y: pose.cellTop + pivot.y * pose.frameH * pose.scale,
  };
}

/** Map a facing-right cell pixel into world space after flip + hip tilt. */
export function heroCellToWorld(
  pose: HeroDrawPose,
  cellX: number,
  cellY: number,
  flip: boolean,
  tilt: number,
  pivot: { x: number; y: number },
): { x: number; y: number } {
  const localX = flip ? pose.frameW - cellX : cellX;
  const x = pose.cellLeft + localX * pose.scale;
  const y = pose.cellTop + cellY * pose.scale;
  if (Math.abs(tilt) < 1e-5) return { x, y };
  const origin = heroJumpPivotWorld(pose, pivot);
  const dx = x - origin.x;
  const dy = y - origin.y;
  const c = Math.cos(tilt);
  const s = Math.sin(tilt);
  return { x: origin.x + dx * c - dy * s, y: origin.y + dx * s + dy * c };
}

/**
 * Put the canvas in facing-right cell space (origin = cell top-left) after
 * optional hip tilt and facing flip. Caller must save/restore.
 */
export function applyHeroJumpTransform(
  ctx: CanvasRenderingContext2D,
  pose: HeroDrawPose,
  flip: boolean,
  tilt: number,
  pivot: { x: number; y: number },
) {
  const dw = pose.frameW * pose.scale;
  const dh = pose.frameH * pose.scale;
  const origin = heroJumpPivotWorld(pose, pivot);
  ctx.translate(origin.x, origin.y);
  if (Math.abs(tilt) > 1e-5) ctx.rotate(tilt);
  if (flip) {
    ctx.scale(-1, 1);
    ctx.translate(-(1 - pivot.x) * dw, -pivot.y * dh);
  } else {
    ctx.translate(-pivot.x * dw, -pivot.y * dh);
  }
}

export function drawHeroActionFrame(
  ctx: CanvasRenderingContext2D,
  img: CanvasImageSource,
  frame: number,
  pose: HeroDrawPose,
  flip: boolean,
) {
  const { frameW, frameH } = heroFrameMetrics(img);
  const fi = ((frame % HERO_FRAME_COUNT) + HERO_FRAME_COUNT) % HERO_FRAME_COUNT;
  const sx = fi * frameW;
  const dw = frameW * pose.scale;
  const dh = frameH * pose.scale;
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  if (flip) {
    ctx.translate(pose.cellLeft + dw, pose.cellTop);
    ctx.scale(-1, 1);
    ctx.drawImage(img, sx, 0, frameW, frameH, 0, 0, dw, dh);
  } else {
    ctx.drawImage(img, sx, 0, frameW, frameH, pose.cellLeft, pose.cellTop, dw, dh);
  }
  ctx.restore();
}

/** Draw a jump/action frame after `applyHeroJumpTransform` (facing-right local space). */
export function drawHeroActionFrameLocal(
  ctx: CanvasRenderingContext2D,
  img: CanvasImageSource,
  frame: number,
  pose: HeroDrawPose,
) {
  const { frameW, frameH } = heroFrameMetrics(img);
  const fi = ((frame % HERO_FRAME_COUNT) + HERO_FRAME_COUNT) % HERO_FRAME_COUNT;
  const sx = fi * frameW;
  const dw = frameW * pose.scale;
  const dh = frameH * pose.scale;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, sx, 0, frameW, frameH, 0, 0, dw, dh);
}
