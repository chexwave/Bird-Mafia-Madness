import type { ChaosId, PowerKind } from "./progression";
import type { EnemyId } from "./enemyRoster";

export type CharacterId = "grok" | "goblin";
export type WeaponId =
  | "pulse"
  | "beam"
  | "spread"
  | "homing"
  | "charge"
  | "nova"
  | "ricochet";
export type Screen = "title" | "intro" | "character" | "levels" | "playing" | "paused" | "dead" | "win";

export type Rect = { x: number; y: number; w: number; h: number };

export type PlatformKind =
  | "solid"
  | "oneway"
  | "moving"
  | "conveyor"
  | "spring"
  | "hazard"
  | "checkpoint"
  | "goal"
  | "updraft"
  | "blink"
  | "crate";

/** Visual silhouette — collision stays the AABB. */
export type PlatformForm =
  | "mesa"
  | "slab"
  | "deck"
  | "girder"
  | "tooth"
  | "wreck"
  | "panel"
  | "pillar"
  | "hex"
  | "bowl"
  | "ramp"
  | "steps"
  | "arch"
  | "cantilever"
  | "mushroom"
  | "belt";

export type PlatformJob =
  | "crumble"
  | "bridge"
  | "bridge-go"
  | "cheer"
  | "seed"
  | "shock"
  | "don"
  | "drop"
  | "shoot"
  | "extract"
  | "moving"
  | "blink"
  | "crate"
  | "perch"
  | "span"
  | "updraft";

export type Platform = Rect & {
  kind: PlatformKind;
  form?: PlatformForm;
  vx?: number;
  vy?: number;
  range?: number;
  rangeY?: number;
  originX?: number;
  originY?: number;
  phase?: number;
  /** Vertical / diagonal lift speed analog to vx. */
  moveY?: number;
  active?: boolean;
  id?: string;
  /** Seconds of standing before this floor drops. */
  crumble?: number;
  /** Shot bridge, shot cheer cage, crumbling dune, seed block, shock line, Don portal. */
  job?: PlatformJob;
  timer?: number;
  gone?: boolean;
  /** Shared id so a perch switch can extend a span. */
  link?: string;
  /** Timed shock / laser pulse instead of a constant hazard. */
  pulse?: boolean;
  /** Pickup revealed when a crate breaks. */
  loot?: "ammo" | "coin";
  /** Seconds the blink ledge stays solid. */
  onTime?: number;
  /** Seconds the blink ledge stays gone. */
  offTime?: number;
  /** Runtime rider carry — not authored. */
  vxCarry?: number;
  vyCarry?: number;
};

export type Coin = Rect & { collected: boolean; bob: number };
export type AmmoPickup = Rect & { collected: boolean; amount: number };
export type SupplyKind = "ammo" | "health";
export type SupplyPadDef = Rect & { kind: SupplyKind; amount: number };
export type SupplyPad = SupplyPadDef & {
  /** Seconds until the pickup returns. 0 means the crate is sitting on the pad. */
  cooldown: number;
  /** Full recharge window used to draw the cooldown ring. */
  recharge: number;
  ready: boolean;
};
/** World pickup size — large enough to read against neon canyon art. */
export const SEED_SIZE = 56;
export type PowerSeed = Rect & {
  collected: boolean;
  bob: number;
  kind: PowerKind;
};
export type Bird = Rect & {
  vx: number;
  vy: number;
  hp: number;
  frame: number;
  t: number;
  dead: boolean;
  hitFlash?: number;
  /** Telegraph before dive / shot */
  windup?: number;
  /** Flap squash-stretch (1 = neutral) */
  flap?: number;
  kind?: EnemyId;
  homeX?: number;
  homeY?: number;
  facing?: number;
  fireCd?: number;
  /** Remaining shield hits for the Seagull bruiser. */
  guard?: number;
  diveTx?: number;
  diveTy?: number;
  maxHp?: number;
};
export type Laser = Rect & {
  vx: number;
  vy: number;
  life: number;
  dmg: number;
  color: string;
  fromPlayer: boolean;
  homing?: boolean;
  bounces?: number;
  nova?: boolean;
  pierce?: boolean;
  /** Downward acceleration for lobbed bombs. */
  grav?: number;
};
export type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  color: string;
  size: number;
};
export type HazardEvent = {
  kind: "sandstorm" | "quake" | "meteor" | "lightning";
  t: number;
  duration: number;
  active: boolean;
};

export type BossState = {
  x: number;
  y: number;
  w: number;
  h: number;
  hp: number;
  maxHp: number;
  phase: 1 | 2 | 3;
  t: number;
  vx: number;
  vy: number;
  dead: boolean;
  flash: number;
  attackCd: number;
};

export type LevelTheme =
  | "dunes"
  | "bridges"
  | "spikes"
  | "storm"
  | "vertical"
  | "hq"
  | "boss"
  | "radio"
  | "glare";

export type LevelDef = {
  id: number;
  /** Season-scoped key, e.g. s1-o02-l03. Numeric id stays the Season 1 alias. */
  key?: string;
  name: string;
  subtitle: string;
  width: number;
  height: number;
  spawn: { x: number; y: number };
  platforms: Platform[];
  coins: Omit<Coin, "collected" | "bob">[];
  birds: Omit<Bird, "frame" | "t" | "dead" | "hitFlash">[];
  ammo: Omit<AmmoPickup, "collected">[];
  /** Boss-arena supply pads. Empty on ordinary stages. */
  supplyPads?: SupplyPadDef[];
  seeds?: Omit<PowerSeed, "collected" | "bob">[];
  disasterInterval: number;
  boss?: boolean;
  /** Level 6 cage. Door stays shut until the flock is dead. */
  horde?: boolean;
  /** Van part recovered when the horde door opens. Null on Operation 1 and 10. */
  cagePart?: string | null;
  theme?: LevelTheme;
  radio?: string;
  operation?: number;
  bossName?: string;
  introPower?: PowerKind;
  epic?: boolean;
  /** This level's chaos seed — color + world spawn. */
  chaosId?: ChaosId;
  chaosGem?: { x: number; y: number; w: number; h: number; id: ChaosId };
  bgFar?: string;
  bgMid?: string;
};

export type HudState = {
  score: number;
  coins: number;
  health: number;
  maxHealth: number;
  stamina: number;
  maxStamina: number;
  ammo: number;
  maxAmmo: number;
  weapon: WeaponId;
  character: CharacterId;
  level: number;
  lives: number;
  checkpoint: string | null;
  shield: number;
  maxShield: number;
  shielding: boolean;
  bossHp?: number;
  bossMaxHp?: number;
  bossName?: string;
  weaponCharge?: number;
  unlockedPowers: PowerKind[];
  radio: string;
  operation: number;
  chaosGot: ChaosId[];
  lastChaos?: ChaosId;
  /** Checkpoint flags in world-x order — true once that flag is tagged. */
  flags: boolean[];
  /** This level's Hex color. Boss rooms leave this unused and set chaosNeon. */
  chaosHere: ChaosId;
  /** True once this room's Hex is taken, or the Neon Chaos Seed is held. */
  chaosHereGot: boolean;
  /** Boss room. The diamond is the Neon Chaos Seed, not a tenth Hex. */
  chaosNeon?: boolean;
  /** Current operation's nine Hex dots, L1–L9. */
  chaosSlots: boolean[];
  activeBuffs: string[];
};

export type InputState = {
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
  jump: boolean;
  jumpPressed: boolean;
  fire: boolean;
  firePressed: boolean;
  weaponNext: boolean;
  weaponPrev: boolean;
  weaponPick?: WeaponId;
  pause: boolean;
  shield: boolean;
};
