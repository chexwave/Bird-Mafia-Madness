/**
 * Wave B Platform Lab — shared constants and per-X surface helpers.
 * Season 1 Ops 4–7 author these kinds; later seasons can reuse the same schema.
 */
import type { Platform, WaveBKind } from "./types";
import { WAVE_B_KINDS } from "./types";
import { isSlopeKind, waveASurfaceY } from "./waveA";
import { isWaveCKind, waveCSurfaceY } from "./waveC";

export const WAVE_B_INK = "#1e0a28";
export const WAVE_B_CYAN = "#00f0ff";
export const WAVE_B_MAGENTA = "#ff2a85";
export const WAVE_B_GOLD = "#ffd84d";
export const WAVE_B_LIME = "#39ff88";
export const WAVE_B_STEAM = "#ff9a4a";

export const SEESAW_MAX = (15 * Math.PI) / 180;
export const SEESAW_TILT_RATE = 1.55;
export const SEESAW_RETURN = 0.85;
export const SEESAW_CATAPULT = 280;
export const POLARITY_FLIP = 6;
export const POLARITY_SPEED = 168;
export const GEYSER_CALM = 2.1;
export const GEYSER_RUMBLE = 0.85;
export const GEYSER_RISE = 1.35;
export const GEYSER_HOLD = 1.55;
export const GEYSER_FALL = 1.45;
export const BARGE_BOB = 10;
export const GRAV_FLIP_GRAB = 28;
export const SLOPE_STEP_B = 46;

export function isWaveBKind(kind: string): kind is WaveBKind {
  return (WAVE_B_KINDS as readonly string[]).includes(kind);
}

export function isWaveBSlopeKind(kind: string): boolean {
  return (
    kind === "seesawCrane" ||
    kind === "thermalGeyser" ||
    kind === "droneBarge" ||
    kind === "polarityBelt" ||
    kind === "gravityCatwalk"
  );
}

export function beltDir(p: Platform): 1 | -1 {
  const base = (p.polarity ?? p.dir ?? 1) >= 0 ? 1 : -1;
  return (p.flipT ?? 0) > 0 ? ((-base) as 1 | -1) : base;
}

export function beltColor(p: Platform): string {
  return beltDir(p) >= 0 ? WAVE_B_CYAN : WAVE_B_MAGENTA;
}

export function geyserPhase(p: Platform): {
  name: "calm" | "rumble" | "rise" | "hold" | "fall";
  t: number;
  u: number;
} {
  const cycle = GEYSER_CALM + GEYSER_RUMBLE + GEYSER_RISE + GEYSER_HOLD + GEYSER_FALL;
  const t = ((p.cycleT ?? 0) + (p.phase ?? 0) * cycle) % cycle;
  if (t < GEYSER_CALM) return { name: "calm", t, u: t / GEYSER_CALM };
  if (t < GEYSER_CALM + GEYSER_RUMBLE) {
    return { name: "rumble", t, u: (t - GEYSER_CALM) / GEYSER_RUMBLE };
  }
  if (t < GEYSER_CALM + GEYSER_RUMBLE + GEYSER_RISE) {
    return { name: "rise", t, u: (t - GEYSER_CALM - GEYSER_RUMBLE) / GEYSER_RISE };
  }
  if (t < GEYSER_CALM + GEYSER_RUMBLE + GEYSER_RISE + GEYSER_HOLD) {
    return { name: "hold", t, u: (t - GEYSER_CALM - GEYSER_RUMBLE - GEYSER_RISE) / GEYSER_HOLD };
  }
  return {
    name: "fall",
    t,
    u: (t - GEYSER_CALM - GEYSER_RUMBLE - GEYSER_RISE - GEYSER_HOLD) / GEYSER_FALL,
  };
}

export function geyserY(p: Platform): number {
  const rest = p.restY ?? p.originY ?? p.y;
  const high = p.highY ?? rest - (p.rangeY ?? 160);
  const ph = geyserPhase(p);
  if (ph.name === "calm" || ph.name === "rumble") return rest;
  if (ph.name === "hold") return high;
  if (ph.name === "rise") {
    const e = ph.u * ph.u * (3 - 2 * ph.u);
    return rest + (high - rest) * e;
  }
  const e = ph.u * ph.u * (3 - 2 * ph.u);
  return high + (rest - high) * e;
}

export function seesawPivot(p: Platform): { x: number; y: number } {
  return { x: p.x + p.w * 0.5, y: p.originY ?? p.y };
}

/** Faceted geyser mesa: left ramp → crest → right ramp. */
export function geyserContour(p: Platform): {
  crestY: number;
  edgeY: number;
  leftCrestX: number;
  rightCrestX: number;
} {
  const bevel = Math.min(14, Math.max(8, p.h * 0.38));
  return {
    crestY: p.y,
    edgeY: p.y + bevel,
    leftCrestX: p.x + p.w * 0.2,
    rightCrestX: p.x + p.w * 0.8,
  };
}

export function bargeContour(p: Platform): {
  crestY: number;
  edgeY: number;
  leftCrestX: number;
  rightCrestX: number;
} {
  const bevel = Math.min(10, Math.max(6, p.h * 0.32));
  return {
    crestY: p.y,
    edgeY: p.y + bevel,
    leftCrestX: p.x + p.w * 0.16,
    rightCrestX: p.x + p.w * 0.84,
  };
}

export function beltContour(p: Platform): { topY: number; lip: number } {
  return { topY: p.y, lip: Math.min(8, Math.max(5, p.h * 0.28)) };
}

export function catwalkContour(p: Platform): {
  crestY: number;
  edgeY: number;
  leftCrestX: number;
  rightCrestX: number;
} {
  const bevel = Math.min(9, Math.max(5, p.h * 0.3));
  const crestY = p.ceiling ? p.y + p.h : p.y;
  const edgeY = p.ceiling ? crestY - bevel : crestY + bevel;
  return {
    crestY,
    edgeY,
    leftCrestX: p.x + p.w * 0.12,
    rightCrestX: p.x + p.w * 0.88,
  };
}

function contourY(
  x: number,
  p: Platform,
  c: { crestY: number; edgeY: number; leftCrestX: number; rightCrestX: number },
): number {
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

function tiltedY(p: Platform, x: number, restY: number): number {
  const ang = p.tilt ?? 0;
  const cx = p.x + p.w * 0.5;
  return restY + (x - cx) * Math.tan(ang);
}

/** Drawn walk / invert surface at world x. Shared by render + slope physics. */
export function waveBSurfaceY(p: Platform, x: number): number {
  if (p.kind === "seesawCrane") {
    return tiltedY(p, x, p.originY ?? p.y);
  }
  if (p.kind === "droneBarge") {
    const rest = p.y;
    const c = bargeContour({ ...p, y: rest });
    const local = contourY(x, p, c);
    return tiltedY(p, x, local);
  }
  if (p.kind === "thermalGeyser") {
    return contourY(x, p, geyserContour(p));
  }
  if (p.kind === "polarityBelt") {
    const { topY, lip } = beltContour(p);
    const edge = Math.min(18, p.w * 0.12);
    if (x < p.x + edge) {
      const t = (x - p.x) / Math.max(1, edge);
      return topY + lip * (1 - t);
    }
    if (x > p.x + p.w - edge) {
      const t = (p.x + p.w - x) / Math.max(1, edge);
      return topY + lip * (1 - t);
    }
    return topY;
  }
  if (p.kind === "gravityCatwalk") {
    return contourY(x, p, catwalkContour(p));
  }
  return p.y;
}

/** Unified per-X foot height for Wave A slopes, Wave B decks, and Wave C portal rims. */
export function surfaceY(p: Platform, x: number): number {
  if (isSlopeKind(p.kind)) return waveASurfaceY(p, x);
  if (isWaveBKind(p.kind)) return waveBSurfaceY(p, x);
  if (isWaveCKind(p.kind)) return waveCSurfaceY(p, x);
  return p.y;
}

export function droneWorld(p: Platform, side: "L" | "R"): { x: number; y: number; w: number; h: number } {
  const two = (p.drones ?? 2) === 2;
  const x = side === "L" ? p.x + p.w * (two ? 0.22 : 0.5) : p.x + p.w * 0.78;
  const y = p.y - 78;
  return { x: x - 16, y: y - 14, w: 32, h: 28 };
}

export function nearBelt(ax: number, ay: number, p: Platform, range: number): boolean {
  const cx = Math.max(p.x, Math.min(ax, p.x + p.w));
  const cy = Math.max(p.y, Math.min(ay, p.y + p.h));
  return Math.hypot(ax - cx, ay - cy) <= range;
}
