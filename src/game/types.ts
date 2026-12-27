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
export type Screen =
  | "title"
  | "intro"
  | "character"
  | "levels"
  | "playing"
  | "paused"
  | "dead"
  | "win"
  | "intermission";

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
  | "crate"
  | "prismBounce"
  | "honeyGlaze"
  | "zipCable"
  | "eqBar"
  | "mirrorSlab"
  | "holoBridge"
  | "seesawCrane"
  | "polarityBelt"
  | "thermalGeyser"
  | "droneBarge"
  | "gravityCatwalk"
  | "warpPortal";

/** Wave A Platform Lab kinds — reusable by later seasons and Waves B/C. */
export const WAVE_A_KINDS = [
  "prismBounce",
  "honeyGlaze",
  "zipCable",
  "eqBar",
  "mirrorSlab",
  "holoBridge",
] as const;
export type WaveAKind = (typeof WAVE_A_KINDS)[number];

/** Wave B Platform Lab kinds — reusable by later seasons and Wave C. */
export const WAVE_B_KINDS = [
  "seesawCrane",
  "polarityBelt",
  "thermalGeyser",
  "droneBarge",
  "gravityCatwalk",
] as const;
export type WaveBKind = (typeof WAVE_B_KINDS)[number];

/** Wave C Platform Lab kinds — reusable by later seasons. */
export const WAVE_C_KINDS = ["warpPortal"] as const;
export type WaveCKind = (typeof WAVE_C_KINDS)[number];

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
  /** Prism-Bounce Rail charge 0–2. Runtime; authored start is usually 0. */
  charge?: number;
  /** Seconds until prism charge decays to 0. */
  chargeTimer?: number;
  /** Honey-Glaze remaining caramel seconds. 0 = raw sticky glaze. */
  caramel?: number;
  /** Honey speed-ramp / zip grind facing: +1 right, −1 left. */
  dir?: 1 | -1;
  /** Zip-cable endpoints in world pixels (also used as authored tile coords before load). */
  x1?: number;
  y1?: number;
  x2?: number;
  y2?: number;
  /** EQ bar BPM. Default 128. */
  bpm?: number;
  /** EQ bar collapsed / extended heights in world pixels. */
  minH?: number;
  maxH?: number;
  /** Mirror facet: +1 banks shots upward, −1 banks shots downward. */
  reflect?: 1 | -1;
  /** Hologram Phase Bridge remaining solid seconds. */
  solidT?: number;
  /** True when a honey slab is a vertical wall rather than a floor. */
  wall?: boolean;
  /** Seesaw / barge tilt in radians. Runtime; authored rest is 0. */
  tilt?: number;
  /** Angular velocity of a tilting deck. Runtime. */
  tiltVel?: number;
  /** Polarity belt remaining reverse seconds. */
  flipT?: number;
  /** Authored belt polarity: +1 pushes right (cyan), −1 pushes left (magenta). */
  polarity?: 1 | -1;
  /** Thermal geyser cycle clock. Runtime. */
  cycleT?: number;
  /** Geyser rest / high perch world Y. */
  restY?: number;
  highY?: number;
  /** Drone barge remaining tether drones. */
  tetherL?: boolean;
  tetherR?: boolean;
  drones?: 1 | 2;
  /** World Y the barge drops to after a tether snap. */
  dropY?: number;
  /** Overhead magnetic rail. */
  ceiling?: boolean;
  /** Floor magnetic pad that flips gravity on DROP. */
  invertPad?: boolean;
  /** Warp-Portal pair color: 1 cyan, 2 magenta, 3 gold. */
  pair?: 1 | 2 | 3;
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
  guardMax?: number;
  guardBroken?: boolean;
  diveTx?: number;
  diveTy?: number;
  maxHp?: number;
  /** Runtime id so reflected shots can find the shooter. */
  uid?: number;
  /** Seconds of dizzy stun after a stomp or guard-break. */
  stun?: number;
  knockVx?: number;
  knockVy?: number;
  /** Owl Shield-Tech tether target uid. */
  tetherTo?: number;
  /** Owl uid currently projecting a bubble onto this bird. */
  tetherFrom?: number;
  /** Remaining hits on an Owl cyan bubble. */
  owlShield?: number;
  /** Per-bird flap offset so mini-flocks beat out of sync. */
  flapPhase?: number;
  flockId?: number;
  flockIndex?: number;
  flockSize?: number;
  /** Mirror-Dash recovery window after a blink. */
  recover?: number;
  dashing?: boolean;
  /** Recent dash poses for neon afterimages. */
  ghosts?: { x: number; y: number; facing: number; life: number }[];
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
  /** Mirror-slab ricochets already taken by this bolt. */
  ricochets?: number;
  nova?: boolean;
  pierce?: boolean;
  /** Downward acceleration for lobbed bombs. */
  grav?: number;
  /** Bird uid that fired this shot, used by Perfect Shield Reflect. */
  ownerId?: number;
  reflected?: boolean;
  crit?: boolean;
  weapon?: WeaponId;
  /** Vulture honey-mortar shell — landing ring + splash. */
  mortar?: boolean;
  landX?: number;
  landY?: number;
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
  | "glare"
  | "clockwork"
  | "geyser"
  | "magtemple"
  | "synthlab"
  | "alkali"
  | "saltflat"
  | "chasm";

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
  /** Canyon Heat combo multiplier, x1–x4. */
  heatMul: number;
  /** Canyon Heat meter fill, 0–1. */
  heat: number;
  heatCombo: number;
  overdrive: boolean;
  overdriveT: number;
  heatReady: boolean;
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
