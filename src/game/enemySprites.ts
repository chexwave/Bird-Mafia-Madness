/**
 * Cached cel-shaded Bird Mafia sprites.
 * Detailed birds are 256² single-frame, left-facing.
 * Mini-flock strips are 256×128 (two 128² frames: wings up, then wings down).
 */

import { asset } from "./asset";
import type { EnemyId } from "./enemyRoster";
import { archetypeOf, isFlockKind } from "./enemyRoster";

export const ENEMY_SPRITE_CACHE = "enemies2";

const DETAILED_FILES: Record<string, string> = {
  pigeon: "pigeon.png",
  crow: "crow.png",
  hawk: "hawk.png",
  magpie: "magpie.png",
  seagull: "seagull.png",
  pelican: "pelican.png",
  owl_tech: "owl_tech.png",
  vulture_mortar: "vulture_mortar.png",
  kestrel: "kestrel.png",
  starling: "starling.png",
  mirror_assassin: "mirror_assassin.png",
};

const FLOCK_FILES: Record<string, string> = {
  flock_sparrow: "flock_sparrow_strip.png",
  flock_starling: "flock_starling_strip.png",
  flock_finch: "flock_finch_strip.png",
  flock_swift: "flock_swift_strip.png",
};

export const ENEMY_SPRITE_FILES = [
  ...Object.values(DETAILED_FILES),
  ...Object.values(FLOCK_FILES),
] as const;

const images = new Map<string, HTMLImageElement>();
const flashCache = new Map<string, HTMLCanvasElement>();
let loadPromise: Promise<void> | null = null;

export function enemySpriteUrl(file: string): string {
  return asset(`sprites/enemies/${file}?v=${ENEMY_SPRITE_CACHE}`);
}

function loadHtmlImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`enemy sprite failed: ${url}`));
    img.src = url;
  });
}

async function loadOne(file: string): Promise<void> {
  const url = enemySpriteUrl(file);
  try {
    const res = await fetch(url, { cache: "force-cache" });
    if (!res.ok) throw new Error(String(res.status));
    const blob = await res.blob();
    const obj = URL.createObjectURL(blob);
    try {
      images.set(file, await loadHtmlImage(obj));
    } finally {
      URL.revokeObjectURL(obj);
    }
  } catch {
    try {
      images.set(file, await loadHtmlImage(url));
    } catch {
      /* fallback silhouette draws until a later retry */
    }
  }
}

export function loadEnemySprites(): Promise<void> {
  if (!loadPromise) {
    loadPromise = Promise.all(ENEMY_SPRITE_FILES.map((file) => loadOne(file))).then(() => undefined);
  }
  return loadPromise;
}

export function enemySpriteReady(kind: EnemyId | undefined): boolean {
  const file = spriteFileFor(kind);
  return !!(file && images.get(file)?.complete && (images.get(file)?.naturalWidth ?? 0) > 0);
}

function spriteFileFor(kind: EnemyId | undefined): string | undefined {
  if (!kind) return DETAILED_FILES.pigeon;
  if (isFlockKind(kind)) return FLOCK_FILES[kind];
  return DETAILED_FILES[kind] ?? DETAILED_FILES.pigeon;
}

function flashKey(file: string, sx: number, sy: number, sw: number, sh: number): string {
  return `${file}:${sx}:${sy}:${sw}:${sh}`;
}

/** White silhouette that respects transparent pixels — never a solid square. */
function flashFrame(
  img: HTMLImageElement,
  file: string,
  sx: number,
  sy: number,
  sw: number,
  sh: number,
): HTMLCanvasElement | null {
  const key = flashKey(file, sx, sy, sw, sh);
  const hit = flashCache.get(key);
  if (hit) return hit;
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = sw;
  canvas.height = sh;
  const g = canvas.getContext("2d");
  if (!g) return null;
  g.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
  g.globalCompositeOperation = "source-atop";
  g.fillStyle = "#ffffff";
  g.fillRect(0, 0, sw, sh);
  flashCache.set(key, canvas);
  return canvas;
}

export type EnemyDrawPose = {
  kind?: EnemyId;
  x: number;
  y: number;
  w: number;
  h: number;
  facing: number;
  t: number;
  time: number;
  vx: number;
  vy: number;
  hit: boolean;
  windup: number;
  flapPhase: number;
  recover: number;
  dashing: boolean;
};

function motionFor(pose: EnemyDrawPose): { bob: number; tilt: number; hop: number; lean: number } {
  const arch = archetypeOf(pose.kind);
  const flyer =
    arch.behavior === "dive" ||
    arch.behavior === "snipe" ||
    arch.behavior === "tether" ||
    arch.behavior === "jetdive" ||
    arch.behavior === "weave" ||
    arch.behavior === "mirrordash" ||
    isFlockKind(pose.kind);
  const wind = pose.windup > 0;
  if (flyer) {
    const bob = Math.sin(pose.t * 3.4 + pose.flapPhase) * (isFlockKind(pose.kind) ? 3.2 : 4.6);
    const bank = Math.max(-0.18, Math.min(0.18, pose.vx * 0.0016));
    const lean = wind ? (pose.facing >= 0 ? 0.16 : -0.16) : pose.dashing ? 0.22 * Math.sign(pose.vx || pose.facing) : 0;
    return { bob, tilt: bank + lean, hop: 0, lean };
  }
  const hop = Math.abs(Math.sin(pose.t * 7.2 + pose.flapPhase)) * 3.4;
  const tilt = Math.sin(pose.t * 7.2 + pose.flapPhase) * 0.08;
  const lean = wind ? (pose.facing >= 0 ? 0.14 : -0.14) : 0;
  return { bob: 0, tilt: tilt + lean, hop, lean };
}

function drawFallback(ctx: CanvasRenderingContext2D, pose: EnemyDrawPose) {
  const vis = archetypeOf(pose.kind).visual;
  ctx.fillStyle = pose.hit ? "#ffffff" : vis.body;
  ctx.strokeStyle = vis.outline;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(0, 0, pose.w * 0.38, pose.h * 0.3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

/**
 * Draw one enemy sprite in world space.
 * Sprites face left; flip when the bird faces right.
 */
export function drawEnemySprite(ctx: CanvasRenderingContext2D, pose: EnemyDrawPose) {
  const file = spriteFileFor(pose.kind);
  const img = file ? images.get(file) : undefined;
  const flock = isFlockKind(pose.kind);
  const motion = motionFor(pose);
  const cx = pose.x + pose.w * 0.5;
  const cy = pose.y + pose.h * 0.5 + motion.bob - motion.hop;
  const faceRight = pose.facing >= 0;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(motion.tilt);
  ctx.scale(faceRight ? -1 : 1, 1);

  if (pose.windup > 0) {
    const glow = archetypeOf(pose.kind).visual.accent;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = 0.28 + Math.min(0.4, pose.windup);
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.ellipse(0, 0, pose.w * 0.52, pose.h * 0.46, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (!img || !img.complete || img.naturalWidth <= 0) {
    drawFallback(ctx, pose);
    ctx.restore();
    return;
  }

  let sx = 0;
  const sy = 0;
  let sw = img.naturalWidth;
  let sh = img.naturalHeight;
  if (flock) {
    sw = 128;
    sh = 128;
    const hz = 7;
    const frame = Math.floor(pose.time * hz + pose.flapPhase) % 2;
    sx = frame * 128;
  }

  const dw = pose.w * (flock ? 1.42 : 1.22);
  const dh = pose.h * (flock ? 1.42 : 1.22);
  if (pose.hit) {
    const flash = flashFrame(img, file!, sx, sy, sw, sh);
    if (flash) ctx.drawImage(flash, -dw * 0.5, -dh * 0.52, dw, dh);
    else ctx.drawImage(img, sx, sy, sw, sh, -dw * 0.5, -dh * 0.52, dw, dh);
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = 0.55;
    if (flash) ctx.drawImage(flash, -dw * 0.5, -dh * 0.52, dw, dh);
    ctx.restore();
  } else {
    ctx.drawImage(img, sx, sy, sw, sh, -dw * 0.5, -dh * 0.52, dw, dh);
  }
  ctx.restore();
}

export function drawEnemyAfterimage(
  ctx: CanvasRenderingContext2D,
  pose: EnemyDrawPose,
  alpha: number,
  tint: string,
) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.shadowColor = tint;
  ctx.shadowBlur = 10;
  drawEnemySprite(ctx, { ...pose, hit: false, windup: 0 });
  ctx.restore();
}
