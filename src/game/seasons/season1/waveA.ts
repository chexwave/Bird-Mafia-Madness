/**
 * Wave A Platform Lab placements for Season 1 Operations 1–3.
 * Tile units. Applied after the locked hand-built rooms load so narrative,
 * Hex Seeds, checkpoints, and van-part cages stay untouched.
 *
 * Op 1 L1 stays welcoming. Showcase: L2, L3, L5, L7, L8, L9.
 */
import type { Platform, PlatformKind } from "../../types";
import type { LevelDef } from "../../types";

const TILE = 40;

export type WaveARaw = {
  kind: PlatformKind;
  x: number;
  y: number;
  w: number;
  h: number;
  dir?: 1 | -1;
  reflect?: 1 | -1;
  phase?: number;
  bpm?: number;
  rangeY?: number;
  minH?: number;
  x1?: number;
  y1?: number;
  x2?: number;
  y2?: number;
  wall?: boolean;
  id?: string;
};

/** Keyed by season level key, e.g. s1-o01-l02. */
export const WAVE_A_PLACEMENTS: Record<string, WaveARaw[]> = {
  // --- Operation 1: Canyon Outskirts ---
  "s1-o01-l02": [
    { kind: "prismBounce", x: 6.4, y: 27.25, w: 2.5, h: 0.8, id: "prism-l2" },
    { kind: "honeyGlaze", x: 9.2, y: 27.2, w: 4.6, h: 0.85, dir: 1, id: "honey-l2" },
    { kind: "honeyGlaze", x: 24.6, y: 24.2, w: 0.85, h: 4.4, wall: true, id: "honeywall-l2" },
  ],
  "s1-o01-l03": [
    { kind: "honeyGlaze", x: 8.2, y: 11.25, w: 5.2, h: 0.7, dir: 1 },
    { kind: "prismBounce", x: 22.4, y: 9.3, w: 2.2, h: 0.75 },
    { kind: "honeyGlaze", x: 17.2, y: 8.4, w: 0.8, h: 3.6, wall: true },
  ],
  "s1-o01-l04": [
    { kind: "honeyGlaze", x: 10.4, y: 9.25, w: 5, h: 0.7, dir: 1 },
    { kind: "prismBounce", x: 28.2, y: 7.3, w: 2.2, h: 0.75 },
  ],
  "s1-o01-l05": [
    { kind: "prismBounce", x: 11.2, y: 17.3, w: 2.3, h: 0.75 },
    { kind: "honeyGlaze", x: 18.2, y: 17.25, w: 6.2, h: 0.7, dir: 1 },
    { kind: "honeyGlaze", x: 26.4, y: 14.6, w: 0.8, h: 3.8, wall: true },
  ],
  "s1-o01-l06": [
    { kind: "honeyGlaze", x: 3.2, y: 64.4, w: 0.85, h: 5.2, wall: true },
    { kind: "prismBounce", x: 10.4, y: 61.2, w: 2.2, h: 0.75 },
  ],
  "s1-o01-l07": [
    { kind: "honeyGlaze", x: 9.4, y: 8.2, w: 0.85, h: 6.4, wall: true },
    { kind: "prismBounce", x: 4.2, y: 5.3, w: 2.2, h: 0.75 },
    { kind: "honeyGlaze", x: 3.2, y: 5.25, w: 5, h: 0.7, dir: 1 },
  ],
  "s1-o01-l08": [
    { kind: "prismBounce", x: 11.6, y: 13.3, w: 2.4, h: 0.75 },
    { kind: "honeyGlaze", x: 18.4, y: 13.25, w: 5.6, h: 0.7, dir: 1 },
    { kind: "honeyGlaze", x: 26.2, y: 10.4, w: 0.8, h: 3.8, wall: true },
  ],
  "s1-o01-l09": [
    { kind: "prismBounce", x: 14.2, y: 15.3, w: 2.4, h: 0.75 },
    { kind: "honeyGlaze", x: 22, y: 15.25, w: 8, h: 0.7, dir: 1 },
    { kind: "honeyGlaze", x: 48, y: 12.2, w: 0.85, h: 3.8, wall: true },
    { kind: "prismBounce", x: 86, y: 13.2, w: 2.4, h: 0.75 },
  ],

  // --- Operation 2: Crumb Network ---
  "s1-o02-l01": [
    { kind: "zipCable", x: 12, y: 20, w: 10, h: 2, x1: 13.4, y1: 21.6, x2: 24.8, y2: 19.8 },
    { kind: "eqBar", x: 25.4, y: 23.2, w: 1.5, h: 0.7, minH: 0.9, rangeY: 3.2, phase: 0 },
    { kind: "eqBar", x: 27.3, y: 23.2, w: 1.5, h: 0.7, minH: 0.9, rangeY: 3.2, phase: 0.25 },
    { kind: "eqBar", x: 29.2, y: 23.2, w: 1.5, h: 0.7, minH: 0.9, rangeY: 3.2, phase: 0.5 },
    { kind: "eqBar", x: 31.1, y: 23.2, w: 1.5, h: 0.7, minH: 0.9, rangeY: 3.2, phase: 0.75 },
  ],
  "s1-o02-l02": [
    { kind: "zipCable", x: 8, y: 30, w: 8, h: 2, x1: 10.2, y1: 36.2, x2: 16.4, y2: 30.4 },
    { kind: "eqBar", x: 5.2, y: 38.4, w: 1.6, h: 0.7, minH: 0.9, rangeY: 3.4, phase: 0 },
    { kind: "eqBar", x: 7.2, y: 38.4, w: 1.6, h: 0.7, minH: 0.9, rangeY: 3.4, phase: 0.33 },
    { kind: "eqBar", x: 9.2, y: 38.4, w: 1.6, h: 0.7, minH: 0.9, rangeY: 3.4, phase: 0.66 },
  ],
  "s1-o02-l03": [
    { kind: "zipCable", x: 10, y: 18, w: 12, h: 2, x1: 11.4, y1: 21.2, x2: 22.2, y2: 18.4 },
    { kind: "eqBar", x: 17.2, y: 23.2, w: 1.5, h: 0.7, minH: 0.9, rangeY: 3, phase: 0 },
    { kind: "eqBar", x: 19.2, y: 23.2, w: 1.5, h: 0.7, minH: 0.9, rangeY: 3, phase: 0.25 },
    { kind: "eqBar", x: 21.2, y: 23.2, w: 1.5, h: 0.7, minH: 0.9, rangeY: 3, phase: 0.5 },
  ],
  "s1-o02-l04": [
    { kind: "zipCable", x: 10, y: 24, w: 14, h: 2, x1: 10.4, y1: 27.2, x2: 23.2, y2: 23.6 },
    { kind: "eqBar", x: 14.2, y: 28.4, w: 1.5, h: 0.7, minH: 0.9, rangeY: 3.2, phase: 0.1 },
    { kind: "eqBar", x: 16.4, y: 28.4, w: 1.5, h: 0.7, minH: 0.9, rangeY: 3.2, phase: 0.35 },
    { kind: "eqBar", x: 18.6, y: 28.4, w: 1.5, h: 0.7, minH: 0.9, rangeY: 3.2, phase: 0.6 },
    { kind: "eqBar", x: 20.8, y: 28.4, w: 1.5, h: 0.7, minH: 0.9, rangeY: 3.2, phase: 0.85 },
  ],
  "s1-o02-l05": [
    { kind: "zipCable", x: 12, y: 16, w: 12, h: 2, x1: 12.2, y1: 18.2, x2: 23.4, y2: 16.4 },
    { kind: "eqBar", x: 14.4, y: 19.2, w: 1.5, h: 0.7, minH: 0.9, rangeY: 2.8, phase: 0 },
    { kind: "eqBar", x: 16.6, y: 19.2, w: 1.5, h: 0.7, minH: 0.9, rangeY: 2.8, phase: 0.25 },
    { kind: "eqBar", x: 18.8, y: 19.2, w: 1.5, h: 0.7, minH: 0.9, rangeY: 2.8, phase: 0.5 },
    { kind: "eqBar", x: 21.0, y: 19.2, w: 1.5, h: 0.7, minH: 0.9, rangeY: 2.8, phase: 0.75 },
  ],
  "s1-o02-l06": [
    { kind: "zipCable", x: 8, y: 36, w: 10, h: 2, x1: 8.4, y1: 42.2, x2: 16.2, y2: 36.4 },
    { kind: "eqBar", x: 6.2, y: 44.4, w: 1.6, h: 0.7, minH: 0.9, rangeY: 3.6, phase: 0 },
    { kind: "eqBar", x: 8.4, y: 44.4, w: 1.6, h: 0.7, minH: 0.9, rangeY: 3.6, phase: 0.33 },
    { kind: "eqBar", x: 10.6, y: 44.4, w: 1.6, h: 0.7, minH: 0.9, rangeY: 3.6, phase: 0.66 },
  ],
  "s1-o02-l07": [
    { kind: "zipCable", x: 12, y: 22, w: 12, h: 2, x1: 12.2, y1: 25.4, x2: 24.4, y2: 22.2 },
    { kind: "eqBar", x: 14.2, y: 26.4, w: 1.5, h: 0.7, minH: 0.9, rangeY: 3, phase: 0 },
    { kind: "eqBar", x: 16.4, y: 26.4, w: 1.5, h: 0.7, minH: 0.9, rangeY: 3, phase: 0.25 },
    { kind: "eqBar", x: 18.6, y: 26.4, w: 1.5, h: 0.7, minH: 0.9, rangeY: 3, phase: 0.5 },
  ],
  "s1-o02-l08": [
    { kind: "zipCable", x: 10, y: 24, w: 12, h: 2, x1: 10.2, y1: 29.2, x2: 20.4, y2: 24.6 },
    { kind: "eqBar", x: 12.2, y: 30.4, w: 1.5, h: 0.7, minH: 0.9, rangeY: 3.2, phase: 0.15 },
    { kind: "eqBar", x: 14.4, y: 30.4, w: 1.5, h: 0.7, minH: 0.9, rangeY: 3.2, phase: 0.4 },
    { kind: "eqBar", x: 16.6, y: 30.4, w: 1.5, h: 0.7, minH: 0.9, rangeY: 3.2, phase: 0.65 },
  ],
  "s1-o02-l09": [
    { kind: "zipCable", x: 12, y: 20, w: 12, h: 2, x1: 12.4, y1: 23.2, x2: 24.2, y2: 19.8 },
    { kind: "eqBar", x: 14.4, y: 24.4, w: 1.5, h: 0.7, minH: 0.9, rangeY: 3.2, phase: 0 },
    { kind: "eqBar", x: 16.6, y: 24.4, w: 1.5, h: 0.7, minH: 0.9, rangeY: 3.2, phase: 0.25 },
    { kind: "eqBar", x: 18.8, y: 24.4, w: 1.5, h: 0.7, minH: 0.9, rangeY: 3.2, phase: 0.5 },
    { kind: "eqBar", x: 21.0, y: 24.4, w: 1.5, h: 0.7, minH: 0.9, rangeY: 3.2, phase: 0.75 },
  ],

  // --- Operation 3: Sunglasses Protocol ---
  "s1-o03-l01": [
    { kind: "mirrorSlab", x: 6.6, y: 16.55, w: 3.6, h: 1.45, reflect: 1 },
    { kind: "holoBridge", x: 10.6, y: 16.35, w: 7.4, h: 0.7 },
    { kind: "mirrorSlab", x: 30.2, y: 16.6, w: 3.2, h: 1.3, reflect: -1 },
  ],
  "s1-o03-l02": [
    { kind: "mirrorSlab", x: 6.2, y: 24.6, w: 3.2, h: 1.3, reflect: 1 },
    { kind: "holoBridge", x: 12.4, y: 24.2, w: 6.4, h: 0.55 },
  ],
  "s1-o03-l03": [
    { kind: "mirrorSlab", x: 8.2, y: 16.6, w: 3.4, h: 1.3, reflect: 1 },
    { kind: "holoBridge", x: 12.4, y: 16.4, w: 8.2, h: 0.55 },
    { kind: "mirrorSlab", x: 28.4, y: 16.6, w: 3.2, h: 1.3, reflect: -1 },
  ],
  "s1-o03-l04": [
    { kind: "mirrorSlab", x: 6.4, y: 26.6, w: 3.2, h: 1.3, reflect: 1 },
    { kind: "holoBridge", x: 10.4, y: 26.2, w: 7.2, h: 0.55 },
  ],
  "s1-o03-l05": [
    { kind: "mirrorSlab", x: 8.2, y: 16.6, w: 3.4, h: 1.3, reflect: 1 },
    { kind: "holoBridge", x: 12.6, y: 16.4, w: 9.4, h: 0.55 },
    { kind: "mirrorSlab", x: 32.2, y: 16.6, w: 3.2, h: 1.3, reflect: -1 },
  ],
  "s1-o03-l06": [
    { kind: "mirrorSlab", x: 8.4, y: 40.6, w: 3.2, h: 1.3, reflect: 1 },
    { kind: "holoBridge", x: 12.2, y: 38.4, w: 6.4, h: 0.55 },
  ],
  "s1-o03-l07": [
    { kind: "mirrorSlab", x: 6.4, y: 20.6, w: 3.2, h: 1.3, reflect: 1 },
    { kind: "holoBridge", x: 12.4, y: 20.2, w: 7.2, h: 0.55 },
  ],
  "s1-o03-l08": [
    { kind: "mirrorSlab", x: 6.2, y: 28.6, w: 3.2, h: 1.3, reflect: 1 },
    { kind: "holoBridge", x: 10.4, y: 28.2, w: 7.4, h: 0.55 },
  ],
  "s1-o03-l09": [
    { kind: "mirrorSlab", x: 6.4, y: 22.6, w: 3.4, h: 1.3, reflect: 1 },
    { kind: "holoBridge", x: 12.2, y: 22.2, w: 8.2, h: 0.55 },
    { kind: "mirrorSlab", x: 32.4, y: 20.6, w: 3.2, h: 1.3, reflect: -1 },
  ],
};

function px(n: number) {
  return n * TILE;
}

export function mapWaveAPlat(raw: WaveARaw): Platform {
  const plat: Platform = {
    x: px(raw.x),
    y: px(raw.y),
    w: px(raw.w),
    h: px(raw.h),
    kind: raw.kind,
    id: raw.id,
    dir: raw.dir,
    reflect: raw.reflect,
    phase: raw.phase ?? 0,
    bpm: raw.bpm,
    wall: raw.wall,
    charge: raw.kind === "prismBounce" ? 0 : undefined,
    caramel: raw.kind === "honeyGlaze" ? 0 : undefined,
    solidT: raw.kind === "holoBridge" ? 0 : undefined,
  };
  if (raw.kind === "zipCable") {
    plat.x1 = px(raw.x1 ?? raw.x);
    plat.y1 = px(raw.y1 ?? raw.y);
    plat.x2 = px(raw.x2 ?? raw.x + raw.w);
    plat.y2 = px(raw.y2 ?? raw.y);
    const pad = 18;
    plat.x = Math.min(plat.x1, plat.x2) - pad;
    plat.y = Math.min(plat.y1, plat.y2) - pad;
    plat.w = Math.abs(plat.x2 - plat.x1) + pad * 2;
    plat.h = Math.abs(plat.y2 - plat.y1) + pad * 2;
  }
  if (raw.kind === "eqBar") {
    plat.minH = px(raw.minH ?? 0.9);
    plat.maxH = plat.minH + px(raw.rangeY ?? 3);
    plat.originY = plat.y;
    plat.originX = plat.x;
    plat.h = plat.minH;
    plat.bpm = raw.bpm ?? 128;
  }
  if (raw.kind === "honeyGlaze" && (raw.wall || raw.h > raw.w * 1.35)) {
    plat.wall = true;
  }
  return plat;
}

export function applyWaveA(level: LevelDef): LevelDef {
  const extra = WAVE_A_PLACEMENTS[level.key ?? ""];
  if (!extra?.length) return level;
  return {
    ...level,
    platforms: [...level.platforms, ...extra.map(mapWaveAPlat)],
  };
}
