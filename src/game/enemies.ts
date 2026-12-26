/**
 * Mini-flock formations and specialist helpers for Bird Mafia Part 2.
 * Authored bird counts stay intact; flocks expand at spawn so level validation
 * still sees the hand-placed roster.
 */

import type { EnemyId } from "./enemyRoster";
import { isFlockKind } from "./enemyRoster";

export const FLOCK_CAP = 16;

export function flockMemberCount(kind: EnemyId, operation: number, slot: number): number {
  if (kind === "flock_finch" || kind === "flock_swift") {
    return 3 + ((operation + slot) % 2);
  }
  return 3 + ((operation * 2 + slot) % 3);
}

export function formationOffset(
  kind: EnemyId,
  index: number,
  size: number,
  t: number,
  facing: number,
): { dx: number; dy: number } {
  const dir = facing >= 0 ? 1 : -1;
  if (kind === "flock_sparrow") {
    if (index === 0) return { dx: 0, dy: 0 };
    const rank = Math.ceil(index / 2);
    const side = index % 2 === 1 ? -1 : 1;
    return { dx: -dir * rank * 30, dy: side * rank * 18 };
  }
  if (kind === "flock_starling") {
    return {
      dx: -dir * index * 26,
      dy: Math.sin(t * 2.5 + index * 0.85) * 24,
    };
  }
  if (kind === "flock_finch") {
    return {
      dx: -dir * index * 28,
      dy: -Math.abs(Math.sin(t * 3.2 + index * 0.6)) * 26,
    };
  }
  if (kind === "flock_swift") {
    const stagger = (index % 2) * 10;
    return {
      dx: -dir * index * 22,
      dy: index * 16 + stagger,
    };
  }
  void size;
  return { dx: 0, dy: 0 };
}

export type FlockSeed = {
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  hp: number;
  kind?: EnemyId;
};

/** Expand at most two flock seeds so entity counts stay mobile-friendly. */
export function expandMiniFlocks<T extends FlockSeed>(
  birds: T[],
  operation: number,
  slot: number,
): Array<T & { flockId?: number; flockIndex?: number; flockSize?: number; flapPhase?: number }> {
  const out: Array<T & { flockId?: number; flockIndex?: number; flockSize?: number; flapPhase?: number }> = [];
  let flocks = 0;
  let flockSerial = 1;
  const maxFlocks = slot === 5 ? 2 : 1;

  for (const bird of birds) {
    const kind = bird.kind;
    if (!kind || !isFlockKind(kind) || flocks >= maxFlocks || out.length >= FLOCK_CAP) {
      out.push({ ...bird });
      continue;
    }
    const size = Math.min(flockMemberCount(kind, operation, slot), FLOCK_CAP - out.length);
    const flockId = flockSerial++;
    const facing = bird.vx >= 0 ? 1 : -1;
    for (let i = 0; i < size; i++) {
      const off = formationOffset(kind, i, size, 0, facing);
      out.push({
        ...bird,
        x: bird.x + off.dx,
        y: bird.y + off.dy,
        w: Math.max(28, Math.round(bird.w * 0.62)),
        h: Math.max(22, Math.round(bird.h * 0.62)),
        hp: kind === "flock_swift" ? 2 : 1,
        flockId,
        flockIndex: i,
        flockSize: size,
        flapPhase: i * 0.73 + Math.random() * 0.4,
      });
    }
    flocks += 1;
  }
  return out;
}

export function isFlockFollower(bird: { flockIndex?: number }): boolean {
  return (bird.flockIndex ?? 0) > 0;
}
