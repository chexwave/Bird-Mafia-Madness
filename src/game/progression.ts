export const POWER_KINDS = [
  "health",
  "stamina",
  "ammo",
  "shield",
  "homing",
  "overload",
  "rapid",
  "zapper",
  "slowmo",
] as const;

export type PowerKind = (typeof POWER_KINDS)[number];

export const POWER_META: Record<
  PowerKind,
  { name: string; short: string; color: string; effect: string }
> = {
  health: { name: "Health Surge", short: "HP", color: "#ff4466", effect: "Instant Health regen" },
  stamina: { name: "Stamina Surge", short: "STM", color: "#39ff9a", effect: "Instant Stamina regen" },
  ammo: { name: "Ammo Surge", short: "AMMO", color: "#00f0ff", effect: "Instant Ammo regen" },
  shield: { name: "Shield Surge", short: "SHD", color: "#7ef9ff", effect: "Instant Shield regen" },
  homing: { name: "Homing Core", short: "HOM", color: "#c77dff", effect: "Homing shots" },
  overload: { name: "Overload", short: "OVR", color: "#ff9f43", effect: "Double Damage" },
  rapid: { name: "Rapid Core", short: "RPD", color: "#ffcc33", effect: "Rapid Fire + regen" },
  zapper: { name: "Zapper Shield", short: "ZAP", color: "#39ff9a", effect: "Contact damage shield" },
  slowmo: { name: "Slow-Mo", short: "SLOW", color: "#c77dff", effect: "Time slow" },
};

export const CHAOS_IDS = [
  "crimson",
  "amber",
  "chartreuse",
  "lime",
  "viridian",
  "cyan",
  "azure",
  "indigo",
  "fuchsia",
] as const;

export type ChaosId = (typeof CHAOS_IDS)[number];

export const CHAOS_META: Record<
  ChaosId,
  { name: string; color: string; glow: string; passive: string }
> = {
  crimson: { name: "Crimson Hex Seed", color: "#ff2b4a", glow: "#ff6b81", passive: "+5 max Health" },
  amber: { name: "Amber Hex Seed", color: "#ff9f43", glow: "#ffd29a", passive: "damage boost" },
  chartreuse: { name: "Chartreuse Hex Seed", color: "#d6ff3a", glow: "#f4ff9a", passive: "+ max Ammo" },
  lime: { name: "Lime Hex Seed", color: "#39ff2f", glow: "#c6ff9a", passive: "pickup magnet" },
  viridian: { name: "Viridian Hex Seed", color: "#0f7a45", glow: "#5dff9a", passive: "damage reduction" },
  cyan: { name: "Cyan Hex Seed", color: "#00f0ff", glow: "#b8ffff", passive: "stamina lean" },
  azure: { name: "Azure Hex Seed", color: "#2f6bff", glow: "#9ec0ff", passive: "+ max Stamina" },
  indigo: { name: "Indigo Hex Seed", color: "#4b1fff", glow: "#b9a6ff", passive: "faster bullets" },
  fuchsia: { name: "Fuchsia Hex Seed", color: "#ff2bd6", glow: "#ffb3ef", passive: "max shield time" },
};

export type { OperationDef } from "./seasons/types";
import type { OperationDef } from "./seasons/types";
import { SEASON1 } from "./seasons/season1/season";

export const OPERATIONS: OperationDef[] = SEASON1.operations;

export function powerForSlot(opId: number, slot: number): PowerKind {
  // slot 0-8 regular, rotate per operation for variety
  if (slot >= 9) return "slowmo";
  const idx = (slot + (opId - 1) * 3) % POWER_KINDS.length;
  return POWER_KINDS[idx]!;
}

export type SaveData = {
  version: number;
  highestCleared: number; // 1-based level id cleared
  inventory: Record<number, PowerKind[]>;
  chaos: Record<ChaosId, number>;
  /** Level ids whose chaos seed has been collected. */
  chaosLevels: number[];
  /** Level ids actually finished. Level 6 of an operation arms that boss. */
  clearedLevels: number[];
  /** Season-scoped keys (`s1-o02-l03`) kept in lockstep with the numeric aliases. */
  clearedKeys?: string[];
  chaosKeys?: string[];
};

const SAVE_KEY_V2 = "bmm-progress-v2";
const SAVE_KEY = "bmm-progress-v3";

/** Season 1 numeric alias: (op - 1) * 10 + slot + 1 */
export function levelKeyOf(levelId: number): string {
  const op = Math.floor((levelId - 1) / 10) + 1;
  const slot = (levelId - 1) % 10;
  return `s1-o${String(op).padStart(2, "0")}-l${String(slot + 1).padStart(2, "0")}`;
}

export function levelIdFromKey(key: string): number | null {
  const m = /^s1-o(\d+)-l(\d+)$/.exec(key);
  if (!m) return null;
  const op = Number(m[1]);
  const slot = Number(m[2]) - 1;
  if (op < 1 || op > 10 || slot < 0 || slot > 9) return null;
  return (op - 1) * 10 + slot + 1;
}

function uniqueNums(ids: number[]): number[] {
  return [...new Set(ids.filter((n) => Number.isFinite(n) && n >= 1))];
}

function keysFromIds(ids: number[]): string[] {
  return uniqueNums(ids).map(levelKeyOf);
}

function idsFromKeys(keys: string[] | undefined): number[] {
  if (!Array.isArray(keys)) return [];
  const out: number[] = [];
  for (const key of keys) {
    const id = levelIdFromKey(key);
    if (id) out.push(id);
  }
  return out;
}

function emptyChaos(): Record<ChaosId, number> {
  return {
    crimson: 0,
    amber: 0,
    chartreuse: 0,
    lime: 0,
    viridian: 0,
    cyan: 0,
    azure: 0,
    indigo: 0,
    fuchsia: 0,
  };
}

function migrateSave(parsed: Partial<SaveData> & { chaos?: Record<string, number> }): SaveData {
  const rawChaos = (parsed.chaos ?? {}) as Record<string, number>;
  const chaos = emptyChaos();
  for (const id of CHAOS_IDS) chaos[id] = rawChaos[id] ?? 0;
  // Old violet was faster fire. That job now lives on Indigo.
  if (rawChaos.violet) chaos.indigo += rawChaos.violet;
  let chaosLevels = Array.isArray(parsed.chaosLevels) ? parsed.chaosLevels.slice() : [];
  chaosLevels = uniqueNums([...chaosLevels, ...idsFromKeys(parsed.chaosKeys)]);
  if (chaosLevels.length === 0) {
    for (const [i, id] of SLOT_SEEDS.entries()) {
      if ((chaos[id] ?? 0) > 0) chaosLevels.push(i + 1);
    }
  }
  const clearedLevels = uniqueNums(
    Array.isArray(parsed.clearedLevels)
      ? [...parsed.clearedLevels, ...idsFromKeys(parsed.clearedKeys)]
      : [
          ...Array.from({ length: parsed.highestCleared ?? 0 }, (_, i) => i + 1),
          ...idsFromKeys(parsed.clearedKeys),
        ],
  );
  return {
    version: 3,
    highestCleared: parsed.highestCleared ?? 0,
    inventory: parsed.inventory ?? {},
    chaos,
    chaosLevels,
    clearedLevels,
    clearedKeys: keysFromIds(clearedLevels),
    chaosKeys: keysFromIds(chaosLevels),
  };
}

export function loadSave(): SaveData {
  const blank: SaveData = {
    version: 3,
    highestCleared: 0,
    inventory: {},
    chaos: emptyChaos(),
    chaosLevels: [],
    clearedLevels: [],
    clearedKeys: [],
    chaosKeys: [],
  };
  if (typeof localStorage === "undefined") return blank;
  try {
    const rawV3 = localStorage.getItem(SAVE_KEY);
    const rawV2 = localStorage.getItem(SAVE_KEY_V2);
    const raw = rawV3 ?? rawV2;
    if (!raw) return blank;
    const parsed = JSON.parse(raw) as SaveData;
    const migrated = migrateSave(parsed);
    if (!rawV3 || parsed.version !== 3) writeSave(migrated);
    return migrated;
  } catch {
    return blank;
  }
}

export function writeSave(data: SaveData) {
  if (typeof localStorage === "undefined") return;
  const next: SaveData = {
    ...data,
    version: 3,
    clearedKeys: keysFromIds(data.clearedLevels ?? []),
    chaosKeys: keysFromIds(data.chaosLevels ?? []),
  };
  localStorage.setItem(SAVE_KEY, JSON.stringify(next));
}

export function opOfLevel(levelId: number) {
  return OPERATIONS[Math.floor((levelId - 1) / 10)] ?? OPERATIONS[0]!;
}

export function slotOfLevel(levelId: number) {
  return (levelId - 1) % 10;
}

/** Nine Hex Seeds, one per L1–L9. L10 is the Neon Chaos Seed, not a tenth color. */
export const SLOT_SEEDS: ChaosId[] = [
  "crimson",
  "amber",
  "chartreuse",
  "lime",
  "viridian",
  "cyan",
  "azure",
  "indigo",
  "fuchsia",
];

export function seedForLevel(levelId: number): ChaosId {
  const slot = slotOfLevel(levelId);
  return SLOT_SEEDS[slot] ?? "crimson";
}

/** True when this operation's nine Hex Seeds are already collected. */
export function hexesReady(save: SaveData, opId: number) {
  for (let slot = 0; slot < SLOT_SEEDS.length; slot++) {
    if (!hasLevelChaos(save, levelIdOf(opId, slot))) return false;
  }
  return true;
}

export function levelIdOf(opId: number, slot: number) {
  return (opId - 1) * 10 + slot + 1;
}

export function unlockPower(save: SaveData, opId: number, kind: PowerKind): SaveData {
  const list = new Set(save.inventory[opId] ?? []);
  list.add(kind);
  save.inventory[opId] = [...list];
  writeSave(save);
  return save;
}

export function grantChaos(save: SaveData, id: ChaosId): SaveData {
  save.chaos[id] = (save.chaos[id] ?? 0) + 1;
  writeSave(save);
  return save;
}

export function grantLevelChaos(save: SaveData, levelId: number): SaveData {
  if (!save.chaosLevels) save.chaosLevels = [];
  if (!save.chaosLevels.includes(levelId)) {
    save.chaosLevels.push(levelId);
    save.chaosKeys = keysFromIds(save.chaosLevels);
    grantChaos(save, seedForLevel(levelId));
  } else {
    writeSave(save);
  }
  return save;
}

export function hasLevelChaos(save: SaveData, levelId: number) {
  return (save.chaosLevels ?? []).includes(levelId);
}

export function markCleared(save: SaveData, levelId: number): SaveData {
  save.highestCleared = Math.max(save.highestCleared, levelId);
  if (!save.clearedLevels) save.clearedLevels = [];
  if (!save.clearedLevels.includes(levelId)) save.clearedLevels.push(levelId);
  save.clearedKeys = keysFromIds(save.clearedLevels);
  writeSave(save);
  return save;
}

export function cageLevelId(opId: number): number {
  return (opId - 1) * 10 + 6;
}

export function cageCleared(save: SaveData, opId: number): boolean {
  return (save.clearedLevels ?? []).includes(cageLevelId(opId));
}

/** Ops 1-9 spawn a boss only after Level 6. Operation 10 has no part and no gate. */
export function bossArmed(save: SaveData, opId: number): boolean {
  if (opId >= 10) return true;
  return cageCleared(save, opId);
}

export function opUnlocked(save: SaveData, opId: number) {
  if (opId <= 1) return true;
  return save.highestCleared >= (opId - 1) * 10;
}

export function chaosCount(save: SaveData, id: ChaosId) {
  return save.chaos[id] ?? 0;
}

export function totalChaos(save: SaveData) {
  return CHAOS_IDS.reduce((n, id) => n + (save.chaos[id] ?? 0), 0);
}

export function passivesFrom(save: SaveData, epic: boolean, neonAmp = 1) {
  const amp = (epic ? 2 : 1) * Math.max(1, neonAmp);
  const c = (id: ChaosId) => (save.chaos[id] ?? 0) * amp;
  return {
    maxHealth: 100 + 5 * c("crimson"),
    maxStamina: 100 + 14 * c("azure"),
    maxAmmo: 40 + 8 * c("chartreuse"),
    maxShield: 5 + c("fuchsia"),
    dmgMul: 1 + 0.09 * c("amber"),
    fireMul: 1,
    jumpMul: 1,
    airMul: 1,
    magnet: 48 * c("lime"),
    dmgTaken: Math.max(0.5, 1 - 0.08 * c("viridian")),
    pierce: 0,
    stamLean: Math.max(0.5, 1 - 0.1 * c("cyan")),
    bulletMul: 1 + 0.15 * c("indigo"),
  };
}
