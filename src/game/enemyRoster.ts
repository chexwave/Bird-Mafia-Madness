/**
 * Bird Mafia enemy roster — data-driven archetypes, spawn weights, and aggro caps.
 * Operation 1 introduces types one level at a time. Later ops reuse the same table.
 */

export type EnemyId =
  | "pigeon"
  | "crow"
  | "hawk"
  | "magpie"
  | "seagull"
  | "pelican"
  | "owl_tech"
  | "vulture_mortar"
  | "kestrel"
  | "starling"
  | "mirror_assassin"
  | "flock_sparrow"
  | "flock_starling"
  | "flock_finch"
  | "flock_swift";

export type EnemyBehavior =
  | "patrol"
  | "burst"
  | "dive"
  | "snipe"
  | "shield"
  | "lob"
  | "tether"
  | "mortar"
  | "jetdive"
  | "weave"
  | "mirrordash"
  | "vform"
  | "sine"
  | "bouncewave"
  | "diagpack";

export type EnemyVisual = {
  body: string;
  belly: string;
  accent: string;
  outline: string;
  beak: string;
  /** Silhouette scale relative to the base bird box. */
  scale: number;
  gear: "none" | "fedora" | "crest" | "scope" | "lid" | "pouch" | "tech" | "mortar" | "mirror";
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

export const FLOCK_KINDS = ["flock_sparrow", "flock_starling", "flock_finch", "flock_swift"] as const;
export type FlockKind = (typeof FLOCK_KINDS)[number];

export function isFlockKind(kind: string | undefined): kind is FlockKind {
  return !!kind && (FLOCK_KINDS as readonly string[]).includes(kind);
}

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
  owl_tech: {
    id: "owl_tech",
    name: "Owl Shield-Tech",
    tier: 3,
    hp: 5,
    contactDamage: 14,
    projectileDamage: 10,
    speed: 42,
    aggroRange: 340,
    fireRate: 3.6,
    score: 300,
    dropChance: 0.22,
    behavior: "tether",
    visual: {
      body: "#3a2a58",
      belly: "#d8c8f0",
      accent: "#5ce1ff",
      outline: ENEMY_OUTLINE,
      beak: "#f0d48a",
      scale: 1.16,
      gear: "tech",
    },
  },
  vulture_mortar: {
    id: "vulture_mortar",
    name: "Vulture Mortar Roost",
    tier: 3,
    hp: 6,
    contactDamage: 16,
    projectileDamage: 14,
    speed: 28,
    aggroRange: 420,
    fireRate: 2.8,
    score: 310,
    dropChance: 0.2,
    behavior: "mortar",
    visual: {
      body: "#4a3038",
      belly: "#c9a090",
      accent: "#ff2bd6",
      outline: ENEMY_OUTLINE,
      beak: "#e8c070",
      scale: 1.24,
      gear: "mortar",
    },
  },
  kestrel: {
    id: "kestrel",
    name: "Kestrel Dive-Bomber",
    tier: 3,
    hp: 3,
    contactDamage: 22,
    projectileDamage: 10,
    speed: 118,
    aggroRange: 380,
    fireRate: 3.1,
    score: 280,
    dropChance: 0.18,
    behavior: "jetdive",
    visual: {
      body: "#c45a28",
      belly: "#f3d2a8",
      accent: "#ff5533",
      outline: ENEMY_OUTLINE,
      beak: "#f2d27a",
      scale: 1.1,
      gear: "crest",
    },
  },
  starling: {
    id: "starling",
    name: "Neon Starling",
    tier: 2,
    hp: 3,
    contactDamage: 12,
    projectileDamage: 8,
    speed: 88,
    aggroRange: 280,
    fireRate: 2.8,
    score: 180,
    dropChance: 0.14,
    behavior: "weave",
    visual: {
      body: "#2a1848",
      belly: "#7ef9ff",
      accent: "#ff2bd6",
      outline: ENEMY_OUTLINE,
      beak: "#ffcc33",
      scale: 1.02,
      gear: "none",
    },
  },
  mirror_assassin: {
    id: "mirror_assassin",
    name: "Mirror-Dash Assassin",
    tier: 4,
    hp: 4,
    contactDamage: 20,
    projectileDamage: 12,
    speed: 90,
    aggroRange: 360,
    fireRate: 2.5,
    score: 360,
    dropChance: 0.26,
    behavior: "mirrordash",
    visual: {
      body: "#14101c",
      belly: "#f4f1ea",
      accent: "#ff2bd6",
      outline: ENEMY_OUTLINE,
      beak: "#7ef9ff",
      scale: 1.08,
      gear: "mirror",
    },
  },
  flock_sparrow: {
    id: "flock_sparrow",
    name: "Canyon Sparrow",
    tier: 1,
    hp: 1,
    contactDamage: 8,
    projectileDamage: 5,
    speed: 92,
    aggroRange: 260,
    fireRate: 4.2,
    score: 70,
    dropChance: 0.08,
    behavior: "vform",
    visual: {
      body: "#c4a06a",
      belly: "#f0e0c0",
      accent: "#8a6238",
      outline: ENEMY_OUTLINE,
      beak: "#e8b15a",
      scale: 0.82,
      gear: "none",
    },
  },
  flock_starling: {
    id: "flock_starling",
    name: "Neon Starling Mini-Flock",
    tier: 2,
    hp: 1,
    contactDamage: 9,
    projectileDamage: 6,
    speed: 100,
    aggroRange: 280,
    fireRate: 4,
    score: 80,
    dropChance: 0.08,
    behavior: "sine",
    visual: {
      body: "#2a1848",
      belly: "#7ef9ff",
      accent: "#ff2bd6",
      outline: ENEMY_OUTLINE,
      beak: "#ffcc33",
      scale: 0.8,
      gear: "none",
    },
  },
  flock_finch: {
    id: "flock_finch",
    name: "Honey Bomber Finch",
    tier: 2,
    hp: 2,
    contactDamage: 9,
    projectileDamage: 8,
    speed: 78,
    aggroRange: 300,
    fireRate: 2.6,
    score: 90,
    dropChance: 0.1,
    behavior: "bouncewave",
    visual: {
      body: "#e0a040",
      belly: "#ffe2a0",
      accent: "#ff8a4a",
      outline: ENEMY_OUTLINE,
      beak: "#f0b24a",
      scale: 0.86,
      gear: "none",
    },
  },
  flock_swift: {
    id: "flock_swift",
    name: "Razor Swift",
    tier: 3,
    hp: 2,
    contactDamage: 12,
    projectileDamage: 7,
    speed: 128,
    aggroRange: 320,
    fireRate: 3.6,
    score: 100,
    dropChance: 0.1,
    behavior: "diagpack",
    visual: {
      body: "#3a1038",
      belly: "#ff2bd6",
      accent: "#ff66cc",
      outline: ENEMY_OUTLINE,
      beak: "#f0d0ff",
      scale: 0.8,
      gear: "none",
    },
  },
};

/** Types allowed on a given operation slot. Op 1 L1 is pigeons only. */
const OP1_UNLOCK: EnemyId[][] = [
  ["pigeon"],
  ["pigeon", "crow", "flock_sparrow"],
  ["pigeon", "crow", "hawk", "flock_sparrow"],
  ["pigeon", "crow", "hawk", "magpie", "flock_sparrow"],
  ["pigeon", "crow", "hawk", "magpie", "seagull", "flock_sparrow"],
  ["pigeon", "crow", "hawk", "magpie", "seagull", "pelican", "flock_sparrow"],
  ["pigeon", "crow", "hawk", "magpie", "seagull", "pelican", "flock_sparrow"],
  ["pigeon", "crow", "hawk", "magpie", "seagull", "pelican", "flock_sparrow"],
  ["pigeon", "crow", "hawk", "magpie", "seagull", "pelican", "flock_sparrow"],
  ["pigeon", "crow", "hawk"],
];

/** Op 2 brings the Armored Crow back on L1, then opens the rest of the flock. */
const OP2_MIX: EnemyId[][] = [
  ["pigeon", "crow", "flock_sparrow"],
  ["pigeon", "crow", "hawk", "flock_starling"],
  ["crow", "hawk", "magpie", "starling", "flock_sparrow"],
  ["pigeon", "crow", "magpie", "seagull", "flock_starling"],
  ["crow", "hawk", "seagull", "pelican", "flock_sparrow"],
  ["pigeon", "crow", "hawk", "magpie", "seagull", "pelican", "flock_starling"],
  ["crow", "hawk", "magpie", "pelican", "starling"],
  ["pigeon", "crow", "seagull", "pelican", "flock_starling"],
  ["crow", "hawk", "magpie", "seagull", "pelican", "flock_sparrow"],
  ["pigeon", "crow", "hawk"],
];

/** Op 3 keeps Crow in every room and rotates the supporting cast. */
const OP3_MIX: EnemyId[][] = [
  ["pigeon", "crow", "hawk", "owl_tech", "flock_sparrow"],
  ["crow", "hawk", "magpie", "flock_finch"],
  ["pigeon", "crow", "seagull", "owl_tech", "flock_starling"],
  ["crow", "magpie", "pelican", "flock_finch"],
  ["hawk", "seagull", "pelican", "crow", "owl_tech"],
  ["pigeon", "crow", "hawk", "magpie", "seagull", "pelican", "owl_tech", "flock_finch"],
  ["crow", "hawk", "seagull", "magpie", "flock_starling"],
  ["pigeon", "crow", "pelican", "hawk", "owl_tech", "flock_finch"],
  ["crow", "magpie", "seagull", "pelican", "flock_sparrow"],
  ["crow", "hawk", "magpie"],
];

/**
 * Ops 4–10: each L1–L9 mix is unique per slot, then rotated by operation so
 * later canyons never repeat the same four-bird cycle.
 */
const LATE_MIX: EnemyId[][] = [
  ["pigeon", "crow", "hawk", "vulture_mortar", "flock_swift"],
  ["crow", "hawk", "magpie", "owl_tech", "flock_starling"],
  ["pigeon", "magpie", "seagull", "vulture_mortar", "flock_finch"],
  ["crow", "seagull", "pelican", "kestrel", "flock_swift"],
  ["hawk", "magpie", "pelican", "kestrel", "owl_tech"],
  ["pigeon", "crow", "hawk", "magpie", "seagull", "pelican", "vulture_mortar", "flock_finch"],
  ["crow", "hawk", "seagull", "pelican", "kestrel", "flock_starling"],
  ["pigeon", "crow", "magpie", "pelican", "owl_tech", "flock_swift"],
  ["hawk", "magpie", "seagull", "pelican", "crow", "kestrel", "mirror_assassin"],
  ["crow", "hawk", "seagull"],
];

function rotateMix(mix: EnemyId[], operation: number): EnemyId[] {
  if (mix.length <= 1) return mix;
  const shift = Math.max(0, operation - 4) % mix.length;
  if (shift === 0) return mix;
  return [...mix.slice(shift), ...mix.slice(0, shift)];
}

function extrasFor(operation: number, slot: number): EnemyId[] {
  const extra: EnemyId[] = [];
  if (operation <= 1 && slot === 0) return extra;
  if (slot === 9) return extra;
  if (operation >= 1 && slot >= 1) extra.push("flock_sparrow");
  if (operation >= 2) extra.push("flock_starling", "starling");
  if (operation >= 3) extra.push("owl_tech", "flock_finch");
  if (operation >= 4) extra.push("vulture_mortar", "flock_swift");
  if (operation >= 5) extra.push("kestrel");
  if (operation >= 7) extra.push("mirror_assassin");
  return extra;
}

export function kindsForSlot(operation: number, slot: number): EnemyId[] {
  const s = Math.max(0, Math.min(9, slot));
  let base: EnemyId[];
  if (operation <= 1) base = OP1_UNLOCK[s]!;
  else if (operation === 2) base = OP2_MIX[s]!;
  else if (operation === 3) base = OP3_MIX[s]!;
  else {
    const rotated = rotateMix(LATE_MIX[s]!, operation);
    base = rotated.includes("crow") ? rotated : (["crow", ...rotated] as EnemyId[]);
  }
  const extra = extrasFor(operation, s);
  const seen = new Set(base);
  const out = [...base];
  for (const id of extra) {
    if (!seen.has(id)) {
      seen.add(id);
      out.push(id);
    }
  }
  if (operation >= 7 && s < 9 && !out.includes("mirror_assassin")) out.push("mirror_assassin");
  if (operation >= 5 && s < 9 && !out.includes("kestrel")) out.push("kestrel");
  return out;
}

/** How many birds may actively attack the player at once. */
export function maxConcurrentAggro(operation: number, slot: number): number {
  const base = slot <= 0 ? 2 : slot <= 2 ? 2 : slot <= 5 ? 3 : 4;
  return Math.min(5, base + (operation > 3 ? 1 : 0));
}

export function archetypeOf(id: EnemyId | undefined): EnemyArchetype {
  return ENEMY_ROSTER[id ?? "pigeon"] ?? ENEMY_ROSTER.pigeon;
}

function featuredFor(operation: number, slot: number): EnemyId[] {
  if (operation <= 1 && slot === 0) return [];
  if (slot === 9) return [];
  const featured: EnemyId[] = [];
  if (operation >= 7) featured.push("mirror_assassin");
  if (operation >= 5) featured.push(slot % 2 === 1 ? "kestrel" : "flock_starling");
  if (operation >= 4) featured.push(slot % 3 === 0 ? "vulture_mortar" : "flock_swift");
  if (operation >= 3) featured.push(slot % 2 === 0 ? "owl_tech" : "flock_finch");
  if (operation === 2) featured.push(slot % 2 === 0 ? "flock_sparrow" : "flock_starling");
  if (operation === 1 && slot >= 1) featured.push("flock_sparrow");
  if (operation >= 3 && slot % 2 === 0) featured.push(operation >= 4 ? "flock_swift" : "flock_finch");
  return featured;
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
  if (!(operation <= 1 && slot === 0) && assigned.length) {
    const featured = featuredFor(operation, slot);
    featured.forEach((kind, i) => {
      const idx = assigned.length - 1 - i;
      if (idx < 0) return;
      if (idx === 0 && operation >= 2) return;
      assigned[idx] = kind;
    });
  }
  return birds.map((b, i) => {
    const kind = assigned[i]!;
    const arch = archetypeOf(kind);
    const opScale = 1 + Math.max(0, operation - 1) * 0.12;
    const hp = isFlockKind(kind)
      ? arch.hp
      : Math.max(arch.hp, Math.round(b.hp * (kind === "pigeon" ? 1 : 1.05) * opScale));
    return { ...b, kind, hp };
  });
}

