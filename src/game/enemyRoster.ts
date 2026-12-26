/**
 * Bird Mafia enemy roster — data-driven archetypes, spawn weights, and aggro caps.
 * Operation 1 introduces types one level at a time. Later ops reuse the same table.
 */

export type EnemyId = "pigeon" | "crow" | "hawk" | "magpie" | "seagull" | "pelican";

export type EnemyBehavior = "patrol" | "burst" | "dive" | "snipe" | "shield" | "lob";

export type EnemyVisual = {
  body: string;
  belly: string;
  accent: string;
  outline: string;
  beak: string;
  /** Silhouette scale relative to the base bird box. */
  scale: number;
  gear: "none" | "fedora" | "crest" | "scope" | "lid" | "pouch";
};

export type EnemyArchetype = {
  id: EnemyId;
  name: string;
  tier: number;
  hp: number;
  contactDamage: number;
  projectileDamage: number;
  speed: number;
  aggroRange: number;
  fireRate: number;
  score: number;
  dropChance: number;
  behavior: EnemyBehavior;
  visual: EnemyVisual;
};

export const ENEMY_OUTLINE = "#1e0a28";

export const ENEMY_ROSTER: Record<EnemyId, EnemyArchetype> = {
  pigeon: {
    id: "pigeon",
    name: "Street Pigeon Grunt",
    tier: 1,
    hp: 2,
    contactDamage: 14,
    projectileDamage: 8,
    speed: 72,
    aggroRange: 240,
    fireRate: 2.4,
    score: 120,
    dropChance: 0.12,
    behavior: "patrol",
    visual: {
      body: "#8d93a6",
      belly: "#d5d8e2",
      accent: "#5c6478",
      outline: ENEMY_OUTLINE,
      beak: "#e8b15a",
      scale: 1,
      gear: "none",
    },
  },
  crow: {
    id: "crow",
    name: "Armored Crow Enforcer",
    tier: 2,
    hp: 5,
    contactDamage: 18,
    projectileDamage: 11,
    speed: 58,
    aggroRange: 280,
    fireRate: 2.8,
    score: 220,
    dropChance: 0.22,
    behavior: "burst",
    visual: {
      body: "#1a1424",
      belly: "#3a3048",
      accent: "#c9a227",
      outline: ENEMY_OUTLINE,
      beak: "#d7c48a",
      scale: 1.18,
      gear: "fedora",
    },
  },
  hawk: {
    id: "hawk",
    name: "Dive-Bombing Street Hawk",
    tier: 2,
    hp: 3,
    contactDamage: 20,
    projectileDamage: 9,
    speed: 96,
    aggroRange: 320,
    fireRate: 3.2,
    score: 200,
    dropChance: 0.16,
    behavior: "dive",
    visual: {
      body: "#b4532a",
      belly: "#f0c9a0",
      accent: "#ffcc66",
      outline: ENEMY_OUTLINE,
      beak: "#f2d27a",
      scale: 1.12,
      gear: "crest",
    },
  },
  magpie: {
    id: "magpie",
    name: "Sniper Magpie Lookout",
    tier: 3,
    hp: 3,
    contactDamage: 12,
    projectileDamage: 14,
    speed: 36,
    aggroRange: 460,
    fireRate: 2.6,
    score: 260,
    dropChance: 0.2,
    behavior: "snipe",
    visual: {
      body: "#12141c",
      belly: "#f4f1ea",
      accent: "#3d7cff",
      outline: ENEMY_OUTLINE,
      beak: "#e7e2d6",
      scale: 1.05,
      gear: "scope",
    },
  },
  seagull: {
    id: "seagull",
    name: "Shielded Seagull Bruiser",
    tier: 3,
    hp: 6,
    contactDamage: 22,
    projectileDamage: 8,
    speed: 64,
    aggroRange: 260,
    fireRate: 3.4,
    score: 280,
    dropChance: 0.24,
    behavior: "shield",
    visual: {
      body: "#e8eef4",
      belly: "#ffffff",
      accent: "#7ad7ff",
      outline: ENEMY_OUTLINE,
      beak: "#f0a33a",
      scale: 1.28,
      gear: "lid",
    },
  },
  pelican: {
    id: "pelican",
    name: "Lobber Pelican",
    tier: 3,
    hp: 4,
    contactDamage: 16,
    projectileDamage: 13,
    speed: 48,
    aggroRange: 300,
    fireRate: 2.2,
    score: 240,
    dropChance: 0.18,
    behavior: "lob",
    visual: {
      body: "#c9844a",
      belly: "#f6e2c4",
      accent: "#ff6b4a",
      outline: ENEMY_OUTLINE,
      beak: "#f0b24a",
      scale: 1.22,
      gear: "pouch",
    },
  },
};

/** Types allowed on a given operation slot. Op 1 L1 is pigeons only. */
const OP1_UNLOCK: EnemyId[][] = [
  ["pigeon"],
  ["pigeon", "crow"],
  ["pigeon", "crow", "hawk"],
  ["pigeon", "crow", "hawk", "magpie"],
  ["pigeon", "crow", "hawk", "magpie", "seagull"],
  ["pigeon", "crow", "hawk", "magpie", "seagull", "pelican"],
  ["pigeon", "crow", "hawk", "magpie", "seagull", "pelican"],
  ["pigeon", "crow", "hawk", "magpie", "seagull", "pelican"],
  ["pigeon", "crow", "hawk", "magpie", "seagull", "pelican"],
  ["pigeon", "crow", "hawk"],
];

/** Op 2 brings the Armored Crow back on L1, then opens the rest of the flock. */
const OP2_MIX: EnemyId[][] = [
  ["pigeon", "crow"],
  ["pigeon", "crow", "hawk"],
  ["crow", "hawk", "magpie"],
  ["pigeon", "crow", "magpie", "seagull"],
  ["crow", "hawk", "seagull", "pelican"],
  ["pigeon", "crow", "hawk", "magpie", "seagull", "pelican"],
  ["crow", "hawk", "magpie", "pelican"],
  ["pigeon", "crow", "seagull", "pelican"],
  ["crow", "hawk", "magpie", "seagull", "pelican"],
  ["pigeon", "crow", "hawk"],
];

/** Op 3 keeps Crow in every room and rotates the supporting cast. */
const OP3_MIX: EnemyId[][] = [
  ["pigeon", "crow", "hawk"],
  ["crow", "hawk", "magpie"],
  ["pigeon", "crow", "seagull"],
  ["crow", "magpie", "pelican"],
  ["hawk", "seagull", "pelican", "crow"],
  ["pigeon", "crow", "hawk", "magpie", "seagull", "pelican"],
  ["crow", "hawk", "seagull", "magpie"],
  ["pigeon", "crow", "pelican", "hawk"],
  ["crow", "magpie", "seagull", "pelican"],
  ["crow", "hawk", "magpie"],
];

/**
 * Ops 4–10: each L1–L9 mix is unique per slot, then rotated by operation so
 * later canyons never repeat the same four-bird cycle.
 */
const LATE_MIX: EnemyId[][] = [
  ["pigeon", "crow", "hawk"],
  ["crow", "hawk", "magpie"],
  ["pigeon", "magpie", "seagull"],
  ["crow", "seagull", "pelican"],
  ["hawk", "magpie", "pelican"],
  ["pigeon", "crow", "hawk", "magpie", "seagull", "pelican"],
  ["crow", "hawk", "seagull", "pelican"],
  ["pigeon", "crow", "magpie", "pelican"],
  ["hawk", "magpie", "seagull", "pelican", "crow"],
  ["crow", "hawk", "seagull"],
];

function rotateMix(mix: EnemyId[], operation: number): EnemyId[] {
  if (mix.length <= 1) return mix;
  const shift = Math.max(0, operation - 4) % mix.length;
  if (shift === 0) return mix;
  return [...mix.slice(shift), ...mix.slice(0, shift)];
}

export function kindsForSlot(operation: number, slot: number): EnemyId[] {
  const s = Math.max(0, Math.min(9, slot));
  if (operation <= 1) return OP1_UNLOCK[s]!;
  if (operation === 2) return OP2_MIX[s]!;
  if (operation === 3) return OP3_MIX[s]!;
  const base = LATE_MIX[s]!;
  const rotated = rotateMix(base, operation);
  return rotated.includes("crow") ? rotated : (["crow", ...rotated] as EnemyId[]);
}

/** How many birds may actively attack the player at once. */
export function maxConcurrentAggro(operation: number, slot: number): number {
  const base = slot <= 0 ? 2 : slot <= 2 ? 2 : slot <= 5 ? 3 : 4;
  return Math.min(5, base + (operation > 3 ? 1 : 0));
}

export function archetypeOf(id: EnemyId | undefined): EnemyArchetype {
  return ENEMY_ROSTER[id ?? "pigeon"] ?? ENEMY_ROSTER.pigeon;
}

/**
 * Tag authored birds with a progressive roster mix.
 * Keeps the authored count — no extra spam — and guarantees Crow returns
 * from Operation 2 onward. Op 1 L1 stays pigeons-only.
 */
export function assignEnemyKinds<T extends { hp: number; vx: number }>(
  birds: T[],
  operation: number,
  slot: number,
): Array<T & { kind: EnemyId; hp: number }> {
  const kinds = kindsForSlot(operation, slot);
  const offset = (operation * 3 + slot * 2) % Math.max(1, kinds.length);
  const assigned = birds.map((_, i) => kinds[(i + offset) % kinds.length]!);
  if (operation <= 1 && slot === 0) {
    assigned.fill("pigeon");
  } else if (operation >= 2 && kinds.includes("crow") && assigned.length) {
    const at = assigned.indexOf("crow");
    if (at > 0) {
      const swap = assigned[0]!;
      assigned[0] = "crow";
      assigned[at] = swap;
    } else if (at < 0) {
      assigned[0] = "crow";
    }
  }
  return birds.map((b, i) => {
    const kind = assigned[i]!;
    const arch = archetypeOf(kind);
    const opScale = 1 + Math.max(0, operation - 1) * 0.12;
    const hp = Math.max(arch.hp, Math.round(b.hp * (kind === "pigeon" ? 1 : 1.05) * opScale));
    return { ...b, kind, hp };
  });
}
