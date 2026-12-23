import { radioFor } from "../../narrative";
import { CHAOS_IDS, POWER_KINDS, powerForSlot, seedForLevel, type ChaosId, type PowerKind } from "../../progression";
import { SEED_SIZE, type LevelDef, type LevelTheme, type Platform, type PlatformForm, type PlatformJob, type PlatformKind } from "../../types";
import type { OperationDef } from "../types";

const TILE = 40;
const PLAYER_H = 86;

export type RawPlat = {
  x: number;
  y: number;
  w: number;
  h: number;
  kind: PlatformKind;
  form?: PlatformForm;
  job?: PlatformJob | "floor" | "spike";
  id?: string;
  vx?: number;
  vy?: number;
  range?: number;
  rangeY?: number;
  moveY?: number;
  phase?: number;
  crumble?: number;
  link?: string;
  pulse?: boolean;
  loot?: "ammo" | "coin";
  onTime?: number;
  offTime?: number;
  dir?: 1 | -1;
  reflect?: 1 | -1;
  bpm?: number;
  minH?: number;
  x1?: number;
  y1?: number;
  x2?: number;
  y2?: number;
  wall?: boolean;
  polarity?: 1 | -1;
  ceiling?: boolean;
  invertPad?: boolean;
  drones?: 1 | 2;
  dropY?: number;
  highY?: number;
  pair?: 1 | 2 | 3;
};

export type RawLevel = {
  slot: number;
  name: string;
  subtitle: string;
  w: number;
  h: number;
  theme: LevelTheme;
  spawn: [number, number];
  boss?: boolean;
  horde?: boolean;
  plats: RawPlat[];
  birds: { x: number; y: number; w?: number; h?: number; vx: number; hp: number }[];
  coins: { x: number; y: number; w?: number; h?: number }[];
  ammo: { x: number; y: number; w?: number; h?: number; amount: number }[];
  seeds?: { x: number; y: number; kind: string }[];
  chaos: { x: number; y: number; id?: string };
};

function px(n: number) {
  return n * TILE;
}

function isPower(kind: string): kind is PowerKind {
  return (POWER_KINDS as readonly string[]).includes(kind);
}

function isChaos(id: string): id is ChaosId {
  return (CHAOS_IDS as readonly string[]).includes(id);
}

function mapPlat(p: RawPlat): Platform {
  const job = p.job === "floor" || p.job === "spike" ? undefined : p.job;
  const plat: Platform = {
    x: px(p.x),
    y: px(p.y),
    w: px(p.w),
    h: px(p.h),
    kind: p.kind,
    form: p.form,
    id: p.id,
    job,
    vx: p.vx,
    vy: p.vy,
    phase: p.phase,
    link: p.link,
    pulse: p.pulse,
    loot: p.loot,
    onTime: p.onTime,
    offTime: p.offTime,
    crumble: p.crumble,
    dir: p.dir,
    reflect: p.reflect,
    bpm: p.bpm,
    wall: p.wall,
    polarity: p.polarity ?? p.dir,
    ceiling: p.ceiling,
    invertPad: p.invertPad,
    drones: p.drones,
    pair: p.pair,
  };
  if (p.kind === "moving" || job === "moving") {
    plat.kind = "moving";
    plat.vx = p.vx ?? (p.moveY ? 0 : 42);
    plat.moveY = p.moveY;
    plat.range = px(p.range ?? (p.moveY && !p.vx ? 0 : 3));
    plat.rangeY = p.rangeY != null ? px(p.rangeY) : p.moveY ? px(p.range ?? 4) : undefined;
    plat.originX = plat.x;
    plat.originY = plat.y;
    plat.phase = p.phase ?? p.x * 0.01;
  }
  if (p.kind === "conveyor") plat.vx = p.vx ?? 80;
  if (p.kind === "updraft") plat.vy = p.vy ?? -420;
  if (p.kind === "zipCable") {
    plat.x1 = px(p.x1 ?? p.x);
    plat.y1 = px(p.y1 ?? p.y);
    plat.x2 = px(p.x2 ?? p.x + p.w);
    plat.y2 = px(p.y2 ?? p.y);
  }
  if (p.kind === "eqBar") {
    plat.minH = px(p.minH ?? 0.9);
    plat.maxH = plat.h + px(p.rangeY ?? 3);
    plat.originY = plat.y;
    plat.originX = plat.x;
    plat.bpm = p.bpm ?? 128;
  }
  if (p.kind === "prismBounce") plat.charge = 0;
  if (p.kind === "honeyGlaze") plat.caramel = 0;
  if (p.kind === "holoBridge") plat.solidT = 0;
  if (p.kind === "seesawCrane") {
    plat.tilt = 0;
    plat.tiltVel = 0;
    plat.originY = plat.y;
    plat.originX = plat.x;
  }
  if (p.kind === "polarityBelt") {
    plat.flipT = 0;
    plat.dir = (p.polarity ?? p.dir ?? 1) >= 0 ? 1 : -1;
    plat.polarity = plat.dir;
    plat.vx = (plat.dir ?? 1) * 168;
  }
  if (p.kind === "thermalGeyser") {
    plat.originY = plat.y;
    plat.restY = plat.y;
    plat.rangeY = p.rangeY != null ? px(p.rangeY) : 160;
    plat.highY = p.highY != null ? px(p.highY) : plat.y - plat.rangeY;
    plat.cycleT = 0;
    plat.phase = p.phase ?? 0;
  }
  if (p.kind === "droneBarge") {
    plat.originX = plat.x;
    plat.originY = plat.y;
    plat.vx = p.vx ?? 36;
    plat.range = px(p.range ?? 4);
    plat.tilt = 0;
    plat.drones = p.drones ?? 2;
    plat.tetherL = true;
    plat.tetherR = (plat.drones ?? 2) === 2;
    plat.dropY = p.dropY != null ? px(p.dropY) : plat.y + px(p.rangeY ?? 5);
    plat.phase = p.phase ?? 0;
  }
  if (p.kind === "gravityCatwalk") {
    plat.ceiling = !!p.ceiling;
    plat.invertPad = !!p.invertPad;
  }
  if (p.kind === "warpPortal") {
    plat.pair = p.pair ?? 1;
    plat.timer = 0;
  }
  if (job === "crumble") plat.crumble = p.crumble ?? 0.7;
  if (job === "span") {
    plat.active = false;
    plat.gone = true;
  }
  return plat;
}

export function loadHandLevel(op: OperationDef, raw: RawLevel): LevelDef {
  const slot = raw.slot;
  const levelId = (op.id - 1) * 10 + slot + 1;
  const [name, subtitle] = op.levelNames[slot] ?? [raw.name, raw.subtitle];
  const power = raw.seeds?.find((s) => isPower(s.kind));
  const chaosId = raw.chaos.id && isChaos(raw.chaos.id) ? raw.chaos.id : seedForLevel(levelId);
  const key = `s1-o${String(op.id).padStart(2, "0")}-l${String(slot + 1).padStart(2, "0")}`;
  return {
    id: levelId,
    key,
    name,
    subtitle,
    width: px(raw.w),
    height: px(raw.h),
    spawn: { x: px(raw.spawn[0]), y: px(raw.spawn[1]) - PLAYER_H },
    platforms: raw.plats.map(mapPlat),
    coins: raw.coins.map((c) => ({ x: px(c.x), y: px(c.y), w: px(c.w ?? 0.55), h: px(c.h ?? 0.55) })),
    birds: raw.birds.map((b) => ({
      x: px(b.x),
      y: px(b.y),
      w: Math.max(48, px(b.w ?? 1.2)),
      h: Math.max(36, px(b.h ?? 0.9)),
      vx: b.vx,
      vy: 0,
      hp: b.hp,
    })),
    ammo: raw.ammo.map((a) => ({
      x: px(a.x),
      y: px(a.y),
      w: px(a.w ?? 0.7),
      h: px(a.h ?? 0.7),
      amount: a.amount,
    })),
    seeds: power
      ? [{ x: px(power.x), y: px(power.y), w: SEED_SIZE, h: SEED_SIZE, kind: power.kind as PowerKind }]
      : [],
    disasterInterval: raw.boss ? 18 : 36,
    boss: !!raw.boss,
    horde: !!raw.horde || slot === 5,
    cagePart: slot === 5 ? op.cagePart ?? null : undefined,
    theme: raw.theme ?? op.biome,
    radio: radioFor(op.id, slot),
    operation: op.id,
    bossName: raw.boss ? op.boss : undefined,
    introPower: power ? (power.kind as PowerKind) : powerForSlot(op.id, slot),
    epic: false,
    chaosId: raw.boss ? "indigo" : chaosId,
    chaosGem: {
      x: px(raw.chaos.x),
      y: px(raw.chaos.y),
      w: 36,
      h: 36,
      id: raw.boss ? "indigo" : chaosId,
    },
    bgFar: op.bgFar,
    bgMid: op.bgMid,
  };
}
