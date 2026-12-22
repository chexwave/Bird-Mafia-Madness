/**
 * Wave A Platform Lab — shared constants and geometry helpers.
 * Season 1 Ops 1–3 author these kinds; later seasons can reuse the same schema.
 */
import type { Platform, WaveAKind } from "./types";
import { WAVE_A_KINDS } from "./types";

export const WAVE_A_INK = "#1e0a28";
export const WAVE_A_CYAN = "#00f0ff";
export const WAVE_A_MAGENTA = "#ff2a85";
export const WAVE_A_GOLD = "#ffd84d";
export const WAVE_A_LIME = "#39ff88";

export const PRISM_CHARGE_MAX = 2;
export const PRISM_DECAY = 6.5;
export const HONEY_CARAMEL = 8;
export const HOLO_SOLID = 5.5;
export const HOLO_FLICKER = 1.2;
export const EQ_BPM = 128;
export const MIRROR_RICOCHET_CAP = 3;
export const MIRROR_DMG_BONUS = 1.25;
export const ZIP_GRAB = 34;
export const ZIP_SPEED = 460;
export const HOLO_SHIELD_RANGE = 240;
export const HOLO_SHOT_RANGE = 90;

export function isWaveAKind(kind: string): kind is WaveAKind {
  return (WAVE_A_KINDS as readonly string[]).includes(kind);
}

export function isHoneyWall(p: Platform): boolean {
  return p.kind === "honeyGlaze" && (!!p.wall || p.h > p.w * 1.35);
}

export function honeyCaramelized(p: Platform): boolean {
  return p.kind === "honeyGlaze" && (p.caramel ?? 0) > 0;
}

export function holoSolid(p: Platform): boolean {
  return p.kind === "holoBridge" && (p.solidT ?? 0) > 0;
}

export function holoFlicker(p: Platform): boolean {
  const t = p.solidT ?? 0;
  return p.kind === "holoBridge" && t > 0 && t <= HOLO_FLICKER;
}

export function prismBounceVy(charge: number, springVy: number): number {
  if (charge >= 2) return springVy * 1.28;
  if (charge >= 1) return springVy * 0.92;
  return springVy * 0.48;
}

/** Sleek mirror ramp, ~15° so both boots stay planted on the glass. */
export const MIRROR_SLOPE_DEG = 15;
export const PRISM_BEVEL = 12;
export const SLOPE_STEP = 44;

export function isSlopeKind(kind: string): boolean {
  return kind === "mirrorSlab" || kind === "prismBounce";
}

export function mirrorRise(p: Platform): number {
  const rise = p.w * Math.tan((MIRROR_SLOPE_DEG * Math.PI) / 180);
  return Math.max(16, Math.min(p.h - 10, rise));
}

export function mirrorTops(p: Platform): { yLeft: number; yRight: number } {
  const rise = mirrorRise(p);
  if ((p.reflect ?? 1) >= 0) return { yLeft: p.y + rise, yRight: p.y };
  return { yLeft: p.y, yRight: p.y + rise };
}

export function prismContour(p: Platform): {
  crestY: number;
  edgeY: number;
  leftCrestX: number;
  rightCrestX: number;
} {
  const bevel = Math.min(PRISM_BEVEL, Math.max(8, p.h * 0.35));
  return {
    crestY: p.y,
    edgeY: p.y + bevel,
    leftCrestX: p.x + p.w * 0.22,
    rightCrestX: p.x + p.w * 0.78,
  };
}

/** Drawn top-edge height at world x. Shared by render + slope physics. */
export function waveASurfaceY(p: Platform, x: number): number {
  if (p.kind === "mirrorSlab") {
    const { yLeft, yRight } = mirrorTops(p);
    const t = Math.max(0, Math.min(1, (x - p.x) / Math.max(1, p.w)));
    return yLeft + (yRight - yLeft) * t;
  }
  if (p.kind === "prismBounce") {
    const c = prismContour(p);
    if (x <= c.leftCrestX) {
      const t = Math.max(0, Math.min(1, (x - p.x) / Math.max(1, c.leftCrestX - p.x)));
      return c.edgeY + (c.crestY - c.edgeY) * t;
    }
    if (x >= c.rightCrestX) {
      const t = Math.max(0, Math.min(1, (x - c.rightCrestX) / Math.max(1, p.x + p.w - c.rightCrestX)));
      return c.crestY + (c.edgeY - c.crestY) * t;
    }
    return c.crestY;
  }
  return p.y;
}

export function eqWave(time: number, phase: number, bpm = EQ_BPM): number {
  const hz = bpm / 60;
  return 0.5 + 0.5 * Math.sin((time * hz + phase) * Math.PI * 2);
}

export function zipPoint(p: Platform, t: number): { x: number; y: number } {
  const x1 = p.x1 ?? p.x;
  const y1 = p.y1 ?? p.y;
  const x2 = p.x2 ?? p.x + p.w;
  const y2 = p.y2 ?? p.y;
  return { x: x1 + (x2 - x1) * t, y: y1 + (y2 - y1) * t };
}

export function zipLength(p: Platform): number {
  const x1 = p.x1 ?? p.x;
  const y1 = p.y1 ?? p.y;
  const x2 = p.x2 ?? p.x + p.w;
  const y2 = p.y2 ?? p.y;
  return Math.hypot(x2 - x1, y2 - y1) || 1;
}

export function zipTangent(p: Platform): { x: number; y: number } {
  const len = zipLength(p);
  return {
    x: ((p.x2 ?? p.x + p.w) - (p.x1 ?? p.x)) / len,
    y: ((p.y2 ?? p.y) - (p.y1 ?? p.y)) / len,
  };
}

export function distToZip(p: Platform, x: number, y: number): { dist: number; t: number } {
  const x1 = p.x1 ?? p.x;
  const y1 = p.y1 ?? p.y;
  const x2 = p.x2 ?? p.x + p.w;
  const y2 = p.y2 ?? p.y;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len2 = dx * dx + dy * dy || 1;
  const t = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / len2));
  const px = x1 + dx * t;
  const py = y1 + dy * t;
  return { dist: Math.hypot(x - px, y - py), t };
}

export function zipAabb(p: Platform, pad = 18): { x: number; y: number; w: number; h: number } {
  const x1 = p.x1 ?? p.x;
  const y1 = p.y1 ?? p.y;
  const x2 = p.x2 ?? p.x + p.w;
  const y2 = p.y2 ?? p.y;
  const x = Math.min(x1, x2) - pad;
  const y = Math.min(y1, y2) - pad;
  return { x, y, w: Math.abs(x2 - x1) + pad * 2, h: Math.abs(y2 - y1) + pad * 2 };
}

/** Reflect velocity across a 45° mirror facet. `reflect` +1 banks up, −1 banks down. */
export function reflectShot(
  vx: number,
  vy: number,
  reflect: 1 | -1,
): { vx: number; vy: number } {
  // Facet normal for a 45° wedge: (±√2/2, −√2/2) when banking up, flipped when banking down.
  const nx = reflect >= 0 ? Math.SQRT1_2 : -Math.SQRT1_2;
  const ny = reflect >= 0 ? -Math.SQRT1_2 : Math.SQRT1_2;
  const dot = vx * nx + vy * ny;
  return { vx: vx - 2 * dot * nx, vy: vy - 2 * dot * ny };
}

export function nearRect(
  ax: number,
  ay: number,
  p: Platform,
  range: number,
): boolean {
  const cx = Math.max(p.x, Math.min(ax, p.x + p.w));
  const cy = Math.max(p.y, Math.min(ay, p.y + p.h));
  return Math.hypot(ax - cx, ay - cy) <= range;
}
