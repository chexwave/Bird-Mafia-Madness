import type { LevelDef, Platform } from "./types";

const TILE = 40;

function checkpoint(x: number, y: number, id: string): Platform {
  return { x, y: y - 60, w: 28, h: 70, kind: "checkpoint", id, active: false };
}

function walkable(p: Platform) {
  return (
    (p.kind === "solid" ||
      p.kind === "oneway" ||
      p.kind === "moving" ||
      p.kind === "conveyor" ||
      p.kind === "blink" ||
      p.kind === "crate") &&
    p.w >= 48 &&
    !p.gone
  );
}

/** Regular rooms L1–L9 always carry exactly three flags. Boss rooms keep their authored set. */
export function ensureThreeCheckpoints(level: LevelDef): LevelDef {
  const slot = (level.id - 1) % 10;
  if (slot >= 9 || level.boss) return level;
  const plats = level.platforms.filter((p) => p.kind !== "checkpoint");
  const floors = plats.filter(walkable).sort((a, b) => a.x - b.x || a.y - b.y);
  const picks: Platform[] = [];
  if (floors.length) {
    const xs = [0.28, 0.52, 0.76].map((t) => level.width * t);
    for (const tx of xs) {
      let best = floors[0]!;
      let bestD = Infinity;
      for (const p of floors) {
        const d = Math.abs(p.x + p.w * 0.5 - tx) + p.y * 0.01;
        if (d < bestD) {
          best = p;
          bestD = d;
        }
      }
      picks.push(best);
    }
  }
  const unique = picks.filter((p, i, arr) => arr.findIndex((q) => q === p) === i);
  while (unique.length < 3 && floors.length) {
    unique.push(floors[Math.min(floors.length - 1, unique.length)]!);
  }
  const cps = unique.slice(0, 3).map((p, i) =>
    checkpoint(p.x + p.w * 0.45, p.y, `cp${i + 1}`),
  );
  return { ...level, platforms: [...plats, ...cps] };
}

export function countCheckpoints(level: LevelDef) {
  return level.platforms.filter((p) => p.kind === "checkpoint").length;
}

export function hasCage(level: LevelDef) {
  return !!level.horde || level.platforms.some((p) => p.kind === "goal");
}

export { TILE };
