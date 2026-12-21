/** Locked-canon 6-action runner sheets: 8 frames per strip.
 *  HD cel sheets are 512² with the sole baseline at y=480.
 *  256² walk fallbacks stay valid; foot Y is 0.9375 of frame height. */

export const HERO_FRAME_COUNT = 8;
export const HERO_HD_FRAME_SIZE = 512;
export const HERO_FOOT_Y = 480;
/** 480 / 512 — exact 2× of the previous 240 / 256 baseline. */
export const HERO_FOOT_RATIO = HERO_FOOT_Y / HERO_HD_FRAME_SIZE;
/** World-space size of one cell. Idle bodies read ~98px tall. */
export const HERO_CELL_DRAW = 124;
/** Muzzle pixels were authored on the 256² cell. */
const MUZZLE_SRC = 256;

export type HeroAction = "idle" | "walk" | "run" | "jump" | "shoot" | "standShoot";

export const HERO_ACTIONS: HeroAction[] = ["idle", "walk", "run", "jump", "shoot", "standShoot"];

export const HERO_SHEET_SRC: Record<"grok" | "goblin", Record<HeroAction, string>> = {
  grok: {
    idle: "/sprites/characters/grok9-idle-sheet.png?v=cel512",
    walk: "/sprites/characters/grok9-walk-sheet.png?v=canon1",
    run: "/sprites/characters/grok9-run-sheet.png?v=cel512",
    jump: "/sprites/characters/grok9-jump-sheet.png?v=jumpv4",
    shoot: "/sprites/characters/grok9-shoot-sheet.png?v=cel512",
    standShoot: "/sprites/characters/grok9-stand-shoot-sheet.png?v=cel512",
  },
  goblin: {
    idle: "/sprites/characters/goblin-idle-sheet.png?v=cel512",
    walk: "/sprites/characters/goblin-walk-sheet.png?v=canon1",
    run: "/sprites/characters/goblin-run-sheet.png?v=cel512",
    jump: "/sprites/characters/goblin-jump-sheet.png?v=jumpv3",
    shoot: "/sprites/characters/goblin-shoot-sheet.png?v=cel512",
    standShoot: "/sprites/characters/goblin-stand-shoot-sheet.png?v=cel512",
  },
};

/** Upright Goblin hop used when a jump has almost no horizontal speed. */
export const GOBLIN_JUMP_VERTICAL_SRC =
  "/sprites/characters/goblin-jump-vertical-sheet.png?v=jumpv4";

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

/**
 * Exact per-frame boot-sole anchors from grok9-jump-sole-anchors.json.
 * Cell space is 512px, origin top-left, y down. Hips stay at x=256.1.
 */
export const GROK9_JUMP_SOLE_ANCHORS: GrokJumpFrameAnchor[] = [
  {
    frame: 0,
    left: {
      px: { x: 255.3, y: 478.2 },
      norm: { x: 0.4987, y: 0.934 },
      flame_dir: { x: -0.0, y: 1.0 },
      sole_tilt_deg: 0.0,
    },
    right: {
      px: { x: 274.5, y: 479.7 },
      norm: { x: 0.5362, y: 0.9369 },
      flame_dir: { x: -0.0, y: 1.0 },
      sole_tilt_deg: 0.0,
    },
    hips_px: { x: 256.1, y: 284.4 },
  },
  {
    frame: 1,
    left: {
      px: { x: 257.3, y: 454.6 },
      norm: { x: 0.5026, y: 0.888 },
      flame_dir: { x: -0.105, y: 0.995 },
      sole_tilt_deg: 6.0,
    },
    right: {
      px: { x: 277.3, y: 429.5 },
      norm: { x: 0.5416, y: 0.8389 },
      flame_dir: { x: -0.07, y: 0.998 },
      sole_tilt_deg: 4.0,
    },
    hips_px: { x: 256.1, y: 222.9 },
  },
  {
    frame: 2,
    left: {
      px: { x: 258.1, y: 438.0 },
      norm: { x: 0.504, y: 0.8555 },
      flame_dir: { x: -0.07, y: 0.998 },
      sole_tilt_deg: 4.0,
    },
    right: {
      px: { x: 282.3, y: 399.7 },
      norm: { x: 0.5514, y: 0.7806 },
      flame_dir: { x: -0.035, y: 0.999 },
      sole_tilt_deg: 2.0,
    },
    hips_px: { x: 256.1, y: 197.9 },
  },
  {
    frame: 3,
    left: {
      px: { x: 249.6, y: 433.6 },
      norm: { x: 0.4874, y: 0.8469 },
      flame_dir: { x: -0.07, y: 0.998 },
      sole_tilt_deg: 4.0,
    },
    right: {
      px: { x: 275.2, y: 415.5 },
      norm: { x: 0.5375, y: 0.8115 },
      flame_dir: { x: -0.07, y: 0.998 },
      sole_tilt_deg: 4.0,
    },
    hips_px: { x: 256.1, y: 204.5 },
  },
  {
    frame: 4,
    left: {
      px: { x: 276.9, y: 435.3 },
      norm: { x: 0.5409, y: 0.8502 },
      flame_dir: { x: -0.174, y: 0.985 },
      sole_tilt_deg: 10.0,
    },
    right: {
      px: { x: 298.9, y: 400.1 },
      norm: { x: 0.5838, y: 0.7814 },
      flame_dir: { x: -0.242, y: 0.97 },
      sole_tilt_deg: 14.0,
    },
    hips_px: { x: 256.1, y: 266.5 },
  },
  {
    frame: 5,
    left: {
      px: { x: 266.2, y: 441.9 },
      norm: { x: 0.5199, y: 0.8631 },
      flame_dir: { x: -0.087, y: 0.996 },
      sole_tilt_deg: 5.0,
    },
    right: {
      px: { x: 272.8, y: 436.1 },
      norm: { x: 0.5328, y: 0.8518 },
      flame_dir: { x: -0.052, y: 0.999 },
      sole_tilt_deg: 3.0,
    },
    hips_px: { x: 256.1, y: 210.4 },
  },
  {
    frame: 6,
    left: {
      px: { x: 263.1, y: 458.8 },
      norm: { x: 0.5139, y: 0.8962 },
      flame_dir: { x: -0.035, y: 0.999 },
      sole_tilt_deg: 2.0,
    },
    right: {
      px: { x: 273.4, y: 461.5 },
      norm: { x: 0.534, y: 0.9014 },
      flame_dir: { x: -0.035, y: 0.999 },
      sole_tilt_deg: 2.0,
    },
    hips_px: { x: 256.1, y: 227.9 },
  },
  {
    frame: 7,
    left: {
      px: { x: 255.3, y: 478.0 },
      norm: { x: 0.4987, y: 0.9335 },
      flame_dir: { x: -0.0, y: 1.0 },
      sole_tilt_deg: 0.0,
    },
    right: {
      px: { x: 278.8, y: 479.5 },
      norm: { x: 0.5445, y: 0.9364 },
      flame_dir: { x: -0.0, y: 1.0 },
      sole_tilt_deg: 0.0,
    },
    hips_px: { x: 256.1, y: 286.6 },
  },
];

export function grokJumpFrameAnchor(frame: number): GrokJumpFrameAnchor {
  const fi = ((frame % HERO_FRAME_COUNT) + HERO_FRAME_COUNT) % HERO_FRAME_COUNT;
  return GROK9_JUMP_SOLE_ANCHORS[fi] ?? GROK9_JUMP_SOLE_ANCHORS[0]!;
}

/** Hip pivot in normalized cell space. Goblin uses a stable pelvis estimate. */
export function heroJumpPivot(
  character: "grok" | "goblin",
  frame: number,
): { x: number; y: number } {
  if (character === "grok") {
    const hips = grokJumpFrameAnchor(frame).hips_px;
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
