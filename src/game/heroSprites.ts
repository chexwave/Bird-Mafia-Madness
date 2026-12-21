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
    jump: "/sprites/characters/grok9-jump-sheet.png?v=jumpv3",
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

/**
 * Grok-9 jump v3 shifts airborne bodies right inside the 512 cell so trailing
 * boot flames stay inside the frame. Source-pixel shift vs the idle body center.
 */
const GROK_JUMP_BODY_SHIFT = [0, 19, 22, 28, 23, 42, 23, 28];

/** Trailing boot heel in the facing-right 512 cell, where the baked flame leaves the sole. */
export const GROK_JUMP_HEEL: { x: number; y: number }[] = [
  { x: 250, y: 478 },
  { x: 210, y: 418 },
  { x: 208, y: 412 },
  { x: 226, y: 408 },
  { x: 168, y: 430 },
  { x: 268, y: 448 },
  { x: 250, y: 456 },
  { x: 250, y: 472 },
];

/** World-space X nudge so a shifted jump body stays lined up with idle/run. */
export function grokJumpAlignX(frame: number, facing: number): number {
  const fi = ((frame % HERO_FRAME_COUNT) + HERO_FRAME_COUNT) % HERO_FRAME_COUNT;
  const world = (GROK_JUMP_BODY_SHIFT[fi] ?? 0) * (HERO_CELL_DRAW / HERO_HD_FRAME_SIZE);
  return facing < 0 ? world : -world;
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
