/**
 * Wave C Platform Lab — Warp-Portal Neon Rims.
 * Season 1 Ops 8–10 author these kinds; later seasons can reuse the same schema.
 */
import type { Platform, WaveCKind } from "./types";
import { WAVE_C_KINDS } from "./types";

export const WAVE_C_INK = "#1e0a28";
export const WAVE_C_CYAN = "#00f0ff";
export const WAVE_C_MAGENTA = "#ff2a85";
export const WAVE_C_GOLD = "#ffd84d";
export const WAVE_C_LIME = "#39ff88";

/** Seconds after a warp before either rim of that pair can fire again. */
export const WARP_COOLDOWN = 0.45;
export const WARP_BEVEL = 11;
export const SLOPE_STEP_C = 42;
export const WARP_EXIT_VX_CAP = 340;

export function isWaveCKind(kind: string): kind is WaveCKind {
  return (WAVE_C_KINDS as readonly string[]).includes(kind);
}

export function isWaveCSlopeKind(kind: string): boolean {
  return kind === "warpPortal";
}

export function portalPair(p: Platform): 1 | 2 | 3 {
  const n = p.pair ?? 1;
  return n === 2 || n === 3 ? n : 1;
}

export function portalColor(p: Platform): string {
  const pair = portalPair(p);
  if (pair === 2) return WAVE_C_MAGENTA;
  if (pair === 3) return WAVE_C_GOLD;
  return WAVE_C_CYAN;
}

export function portalLetter(p: Platform): string {
  const pair = portalPair(p);
  if (pair === 2) return "B";
  if (pair === 3) return "C";
  return "A";
}

export function portalContour(p: Platform): {
  crestY: number;
  edgeY: number;
  leftCrestX: number;
  rightCrestX: number;
} {
  const bevel = Math.min(WARP_BEVEL, Math.max(7, p.h * 0.34));
  return {
    crestY: p.y,
    edgeY: p.y + bevel,
    leftCrestX: p.x + p.w * 0.18,
    rightCrestX: p.x + p.w * 0.82,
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

/** Drawn walk surface at world x. Shared by render + slope physics. */
export function waveCSurfaceY(p: Platform, x: number): number {
  if (p.kind === "warpPortal") return contourY(x, p, portalContour(p));
  return p.y;
}

export function findPortalPartner(plats: Platform[], portal: Platform): Platform | null {
  if (portal.kind !== "warpPortal" || !portal.link) return null;
  return (
    plats.find((p) => p.kind === "warpPortal" && !p.gone && p.id === portal.link && p !== portal) ?? null
  );
}

/** True when two rims name each other and share a pair color. */
export function portalPairValid(a: Platform, b: Platform | null): boolean {
  if (!b || a.kind !== "warpPortal" || b.kind !== "warpPortal") return false;
  if (!a.id || !b.id || a.id === b.id) return false;
  if (a.link !== b.id || b.link !== a.id) return false;
  return portalPair(a) === portalPair(b);
}

export function clampExitVx(vx: number): number {
  if (!Number.isFinite(vx)) return 0;
  return Math.max(-WARP_EXIT_VX_CAP, Math.min(WARP_EXIT_VX_CAP, vx));
}

/** Stand the rider on the partner rim, slightly inset so boots stay on the crest. */
export function warpExitPose(
  partner: Platform,
  playerW: number,
  playerH: number,
  vx: number,
): { x: number; y: number; vx: number; vy: number } {
  const inset = Math.min(18, partner.w * 0.22);
  const minX = partner.x + inset;
  const maxX = partner.x + partner.w - inset - playerW;
  const prefer = partner.x + partner.w * 0.5 - playerW * 0.5 + Math.sign(vx || 1) * 6;
  const x = maxX >= minX ? Math.max(minX, Math.min(maxX, prefer)) : partner.x + (partner.w - playerW) * 0.5;
  const footX = x + playerW * 0.5;
  const y = waveCSurfaceY(partner, footX) - playerH;
  return { x, y, vx: clampExitVx(vx), vy: 0 };
}
