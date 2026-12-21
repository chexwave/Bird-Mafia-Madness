import type { Platform, SupplyPadDef } from "./types";

const TILE = 40;

function onSurface(platforms: Platform[], x: number, yHint: number): number {
  let best: Platform | null = null;
  let bestD = Infinity;
  for (const p of platforms) {
    if (p.kind !== "solid" && p.kind !== "oneway" && p.kind !== "moving" && p.kind !== "conveyor") continue;
    if (p.w < 48) continue;
    if (x < p.x - 8 || x > p.x + p.w + 8) continue;
    const d = Math.abs(p.y - yHint);
    if (d < bestD) {
      best = p;
      bestD = d;
    }
  }
  return best ? best.y : yHint;
}

/**
 * Two ammo pads on opposite flanks plus health pads on elevated / side perches.
 * Coordinates are chosen from the arena's own platforms so every L10 stays stocked.
 */
export function bossSupplyPads(platforms: Platform[], width: number, height: number): SupplyPadDef[] {
  const floorY = onSurface(platforms, width * 0.12, height - 160);
  const rightFloor = onSurface(platforms, width * 0.88, height - 160);
  const decks = platforms
    .filter((p) => (p.kind === "oneway" || p.kind === "solid") && p.w >= 80 && p.y < floorY - 40)
    .sort((a, b) => a.y - b.y || a.x - b.x);
  const high = decks[0];
  const mid = decks[Math.min(1, Math.max(0, decks.length - 1))];

  const pads: SupplyPadDef[] = [
    {
      x: Math.max(24, width * 0.08),
      y: floorY - 18,
      w: 46,
      h: 18,
      kind: "ammo",
      amount: 18,
    },
    {
      x: Math.min(width - 70, width * 0.86),
      y: rightFloor - 18,
      w: 46,
      h: 18,
      kind: "ammo",
      amount: 18,
    },
  ];

  if (high) {
    pads.push({
      x: high.x + high.w * 0.5 - 20,
      y: high.y - 18,
      w: 40,
      h: 18,
      kind: "health",
      amount: 35,
    });
  } else {
    pads.push({
      x: width * 0.42,
      y: floorY - 18,
      w: 40,
      h: 18,
      kind: "health",
      amount: 35,
    });
  }

  if (mid && mid !== high) {
    pads.push({
      x: mid.x + Math.max(8, mid.w - 52),
      y: mid.y - 18,
      w: 40,
      h: 18,
      kind: "health",
      amount: 28,
    });
  }

  // Keep pads inside the arena.
  return pads.map((p) => ({
    ...p,
    x: Math.max(8, Math.min(width - p.w - 8, p.x)),
    y: Math.max(24, Math.min(height - 40, p.y)),
  }));
}

export const SUPPLY_TILE = TILE;
