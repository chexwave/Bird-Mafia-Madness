/** Locked-canon 6-action runner sheets: 8× 256² frames, feet at y=242. */

export const HERO_FRAME_SIZE = 256;
export const HERO_FRAME_COUNT = 8;
export const HERO_FOOT_Y = 242;
/** World-space size of one 256² cell. Idle bodies read ~98px tall. */
export const HERO_CELL_DRAW = 124;

export type HeroAction = "idle" | "walk" | "run" | "jump" | "shoot" | "standShoot";

export const HERO_ACTIONS: HeroAction[] = ["idle", "walk", "run", "jump", "shoot", "standShoot"];

export const HERO_SHEET_SRC: Record<"grok" | "goblin", Record<HeroAction, string>> = {
  grok: {
    idle: "/sprites/characters/grok9-idle-sheet.png?v=canon1",
    walk: "/sprites/characters/grok9-walk-sheet.png?v=canon1",
    run: "/sprites/characters/grok9-run-sheet.png?v=canon1",
    jump: "/sprites/characters/grok9-jump-sheet.png?v=jumpv2",
    shoot: "/sprites/characters/grok9-shoot-sheet.png?v=canon1",
    standShoot: "/sprites/characters/grok9-stand-shoot-sheet.png?v=standshoot2",
  },
  goblin: {
    idle: "/sprites/characters/goblin-idle-sheet.png?v=canon1",
    walk: "/sprites/characters/goblin-walk-sheet.png?v=canon1",
    run: "/sprites/characters/goblin-run-sheet.png?v=canon1",
    jump: "/sprites/characters/goblin-jump-sheet.png?v=jumpv2",
    shoot: "/sprites/characters/goblin-shoot-sheet.png?v=canon1",
    standShoot: "/sprites/characters/goblin-stand-shoot-sheet.png?v=standshoot2",
  },
};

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
};

/** Place a cell so source y=242 sits on the dest collision bottom. */
export function heroDrawPose(
  x: number,
  y: number,
  dw: number,
  dh: number,
  squash = 0,
): HeroDrawPose {
  const cell = HERO_CELL_DRAW * (1 - squash * 0.22);
  const scale = cell / HERO_FRAME_SIZE;
  const feetY = y + dh;
  return {
    cellLeft: x + dw * 0.5 - cell * 0.5,
    cellTop: feetY - HERO_FOOT_Y * scale,
    scale,
    feetY,
  };
}

export function heroMuzzleWorld(
  character: "grok" | "goblin",
  facing: number,
  pose: HeroDrawPose,
  action: HeroAction = "shoot",
): { x: number; y: number } {
  const m = action === "standShoot" ? HERO_STAND_MUZZLE[character] : HERO_MUZZLE[character];
  const localX = facing < 0 ? HERO_FRAME_SIZE - m.x : m.x;
  return {
    x: pose.cellLeft + localX * pose.scale,
    y: pose.cellTop + m.y * pose.scale,
  };
}

export function drawHeroActionFrame(
  ctx: CanvasRenderingContext2D,
  img: CanvasImageSource,
  frame: number,
  pose: HeroDrawPose,
  flip: boolean,
) {
  const fi = ((frame % HERO_FRAME_COUNT) + HERO_FRAME_COUNT) % HERO_FRAME_COUNT;
  const sx = fi * HERO_FRAME_SIZE;
  const dw = HERO_FRAME_SIZE * pose.scale;
  const dh = HERO_FRAME_SIZE * pose.scale;
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  if (flip) {
    ctx.translate(pose.cellLeft + dw, pose.cellTop);
    ctx.scale(-1, 1);
    ctx.drawImage(img, sx, 0, HERO_FRAME_SIZE, HERO_FRAME_SIZE, 0, 0, dw, dh);
  } else {
    ctx.drawImage(img, sx, 0, HERO_FRAME_SIZE, HERO_FRAME_SIZE, pose.cellLeft, pose.cellTop, dw, dh);
  }
  ctx.restore();
}
