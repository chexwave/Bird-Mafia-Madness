/**
 * Combat feel, hero perks, and soft weapon counters for the Bird Mafia roster.
 * Presentation helpers stay here so the engine can stay focused on simulation.
 */

import type { CharacterId, WeaponId } from "./types";
import type { EnemyId } from "./enemyRoster";

export const HITSTOP_HEAVY = 2;
export const HITSTOP_KO = 4;
export const HITSTOP_PHASE = 3;
export const WHITE_FLASH = 0.08;
export const PERFECT_SHIELD = 0.18;
export const PERFECT_SHIELD_GROK = 0.24;
export const REFLECT_MUL = 2.5;
export const REFLECT_MUL_GROK = 3.2;
export const STOMP_STUN = 0.8;
export const STOMP_BOUNCE = -460;
export const OVERDRIVE_TIME = 6;
export const HEAT_PER_HIT = 0.11;
export const HEAT_PER_STOMP = 0.16;
export const HEAT_PER_BREAK = 0.18;
export const HEAT_PER_REFLECT = 0.22;

export type FloatPop = {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  max: number;
  crit?: boolean;
  callout?: boolean;
};

export type BurstRing = {
  x: number;
  y: number;
  life: number;
  max: number;
  color: string;
  color2: string;
};

export type HitKind = "shot" | "stomp" | "reflect" | "break" | "ko";

export function perfectShieldWindow(character: CharacterId): number {
  return character === "grok" ? PERFECT_SHIELD_GROK : PERFECT_SHIELD;
}

export function reflectDamageMul(character: CharacterId): number {
  return character === "grok" ? REFLECT_MUL_GROK : REFLECT_MUL;
}

export function heatMultiplier(combo: number): 1 | 2 | 3 | 4 {
  if (combo >= 12) return 4;
  if (combo >= 8) return 3;
  if (combo >= 4) return 2;
  return 1;
}

export function isHeavyHit(weapon: WeaponId | undefined, nova?: boolean, pierce?: boolean): boolean {
  return weapon === "charge" || weapon === "nova" || !!nova || !!pierce;
}

export function isArmored(kind: EnemyId | undefined): boolean {
  return kind === "crow" || kind === "seagull" || kind === "vulture_mortar";
}

/** Soft bonuses only — never required to clear a fight. */
export function weaponCounter(
  weapon: WeaponId,
  kind: EnemyId | undefined,
  opts: { bounced?: boolean; nova?: boolean } = {},
): { mul: number; breakGuard: boolean; crit: boolean } {
  let mul = 1;
  let breakGuard = false;
  let crit = false;
  const armored = isArmored(kind);
  if ((weapon === "charge" || weapon === "nova" || opts.nova) && armored) {
    mul *= 1.35;
    if (kind === "seagull") breakGuard = true;
  }
  if ((weapon === "spread" || weapon === "nova" || opts.nova) && (kind === "hawk" || kind === "kestrel" || kind?.startsWith("flock_"))) {
    mul *= 1.3;
  }
  if (weapon === "ricochet" && opts.bounced && kind === "seagull") {
    mul *= 1.25;
    breakGuard = true;
    crit = true;
  }
  if (weapon === "homing" && (kind === "magpie" || kind === "kestrel" || kind === "mirror_assassin")) {
    mul *= 1.35;
  }
  if ((weapon === "charge" || weapon === "nova" || opts.nova) && kind === "owl_tech") {
    mul *= 1.25;
  }
  return { mul, breakGuard, crit };
}

export function stompDamage(base: number, character: CharacterId): number {
  const raw = Math.max(2, Math.round(base * 1.15));
  return character === "goblin" ? Math.round(raw * 1.5) : raw;
}

export function dropBoost(heatMul: number): number {
  return 1 + (heatMul - 1) * 0.28;
}

export function formatDamage(n: number): string {
  return String(Math.max(1, Math.round(n)));
}
