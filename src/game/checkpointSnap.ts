import type { Platform } from "./types";

const SUPPORT_KINDS = new Set<Platform["kind"]>(["solid", "oneway", "moving", "conveyor", "blink", "crate"]);

/** How far a flag base may sit from a deck and still snap onto it. */
export const CHECKPOINT_SNAP_RANGE = 280;

function isSupport(p: Platform): boolean {
  if (p.gone) return false;
  if (!SUPPORT_KINDS.has(p.kind)) return false;
  // Pillars and posts are not standing decks.
  if (p.w < 48) return false;
  return true;
}

/**
 * Plant every checkpoint so the flagpole base sits on the supporting surface.
 * Prefers the nearest deck under the pole; if the flag is hanging just under a
 * catwalk, it snaps up onto that deck instead of dropping to a distant floor.
 */
export function snapCheckpointsToSurfaces(
  platforms: Platform[],
  searchPx = CHECKPOINT_SNAP_RANGE,
): Platform[] {
  const supports = platforms.filter(isSupport);
  return platforms.map((cp) => {
    if (cp.kind !== "checkpoint") return cp;
    const cx = cp.x + cp.w * 0.5;
    const base = cp.y + cp.h;
    let best: Platform | null = null;
    let bestScore = Infinity;
    for (const p of supports) {
      if (cx < p.x - 10 || cx > p.x + p.w + 10) continue;
      const dist = Math.abs(p.y - base);
      if (dist > searchPx) continue;
      // A surface slightly below the current base is the deck the flag is floating over.
      const belowBias = p.y >= base - 6 ? 0 : 14;
      const score = dist + belowBias;
      if (score < bestScore) {
        best = p;
        bestScore = score;
      }
    }
    if (!best) return cp;
    return { ...cp, y: best.y - cp.h };
  });
}

/** True when the flag base is within `tol` px of a supporting deck top. */
export function checkpointIsGrounded(cp: Platform, platforms: Platform[], tol = 4): boolean {
  if (cp.kind !== "checkpoint") return false;
  const cx = cp.x + cp.w * 0.5;
  const base = cp.y + cp.h;
  return platforms.some((p) => {
    if (!isSupport(p)) return false;
    if (cx < p.x - 10 || cx > p.x + p.w + 10) return false;
    return Math.abs(p.y - base) <= tol;
  });
}
