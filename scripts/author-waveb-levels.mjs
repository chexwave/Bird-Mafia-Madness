#!/usr/bin/env node
/**
 * Emits hand-built Season 1 Op 4–7 JSON rooms for Wave B.
 * Tile units. Checkpoints sit on solid mesas; Hex Seeds sit past mid-level.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SEEDS = ["crimson", "amber", "chartreuse", "lime", "viridian", "cyan", "azure", "indigo", "fuchsia"];
const POWERS = ["health", "stamina", "ammo", "shield", "homing", "overload", "rapid", "zapper", "slowmo"];

function plat(x, y, w, h, kind, extra = {}) {
  return { x, y, w, h, kind, ...extra };
}
function mesa(x, y, w, form = "mesa") {
  return plat(x, y, w, 1.6, "solid", { form });
}
function deck(x, y, w) {
  return plat(x, y, w, 0.7, "oneway", { form: "deck" });
}
function cp(x, y, id) {
  return plat(x, y - 1.75, 0.7, 1.75, "checkpoint", { id });
}
function goal(x, y) {
  return plat(x, y - 2.25, 1, 2.25, "goal", { id: "goal" });
}
function bird(x, y, vx, hp) {
  return { x, y, vx, hp };
}
function coin(x, y) {
  return { x, y };
}
function ammo(x, y, amount = 12) {
  return { x, y, amount };
}

function powerFor(op, slot) {
  return POWERS[(slot + (op - 1) * 3) % POWERS.length];
}

function writeLevel(op, raw) {
  const dir = join(ROOT, `src/game/seasons/season1/levels/op0${op}`);
  mkdirSync(dir, { recursive: true });
  const slot = raw.slot;
  const name = `L${String(slot + 1).padStart(2, "0")}.json`;
  writeFileSync(join(dir, name), JSON.stringify(raw, null, 2) + "\n");
}

function room(op, slot, spec) {
  const boss = slot === 9;
  const horde = slot === 5;
  const chaosId = boss ? "indigo" : SEEDS[slot];
  return {
    slot,
    name: spec.name,
    subtitle: spec.subtitle,
    w: spec.w,
    h: spec.h,
    theme: boss ? "boss" : spec.theme,
    spawn: spec.spawn,
    boss,
    horde,
    plats: spec.plats,
    birds: spec.birds,
    coins: spec.coins,
    ammo: spec.ammo,
    seeds: boss ? [] : [{ x: spec.seed[0], y: spec.seed[1], kind: powerFor(op, slot) }],
    chaos: { x: spec.chaos[0], y: spec.chaos[1], id: chaosId },
  };
}

const OP4 = [
  "Inner Dunes",
  "Bone Bridges",
  "Quiet Gorge",
  "Shadow Run",
  "Nest Vent",
  "Feather Pit",
  "Rook Ambush",
  "Blackwater",
  "Capo Gate",
  "Allan Raven",
];
const OP5 = [
  "Scrap Briefing",
  "Forge Dunes",
  "Cable Bridges",
  "Shrapnel Gorge",
  "Ash Storm",
  "Silo Climb",
  "Drone Flock",
  "Coolant Flood",
  "Parrot Lab",
  "D. Parrot",
];
const OP6 = [
  "Save Point Dust",
  "Echo Dunes",
  "Ghost Rails",
  "Split Gorge",
  "Rewind Storm",
  "Stack Climb",
  "Duplicate Flock",
  "Flood Again",
  "Owl Meridian",
  "Owl Corina",
];
const OP7 = [
  "Stall Flats",
  "Haggle Dunes",
  "Night Rails",
  "Contraband Gorge",
  "Smog Run",
  "Rooftop Bazaar",
  "Hired Flock",
  "Sink Market",
  "Pigeon Yard",
  "Professor Pigeon",
];

function op4Level(slot) {
  const theme = "clockwork";
  if (slot === 5) {
    return room(4, slot, {
      name: OP4[slot],
      subtitle: "Climb the clockwork chimney",
      w: 32,
      h: 54,
      theme,
      spawn: [3, 50],
      plats: [
        mesa(0, 50, 32),
        plat(6, 46, 8.4, 0.9, "seesawCrane"),
        deck(16, 42, 5),
        plat(8, 38, 7.2, 0.7, "zipCable", { x1: 8.4, y1: 40.2, x2: 16.2, y2: 36.4 }),
        mesa(18, 36, 8, "panel"),
        plat(10, 32, 2.3, 0.75, "prismBounce"),
        deck(14, 28, 5),
        mesa(6, 24, 8),
        plat(16, 20, 8.2, 0.9, "seesawCrane"),
        mesa(8, 14, 16, "panel"),
        plat(4, 8, 1.2, 8, "solid", { form: "pillar" }),
        plat(24, 8, 1.2, 8, "solid", { form: "pillar" }),
        mesa(8, 8, 16, "panel"),
        cp(10, 50, "cp1"),
        cp(20, 36, "cp2"),
        cp(14, 8, "cp3"),
        goal(22, 8),
      ],
      birds: [bird(10, 40, 28, 2), bird(18, 30, -30, 3), bird(12, 18, 26, 3), bird(16, 10, -24, 3)],
      coins: [coin(12, 44), coin(18, 34), coin(12, 22), coin(16, 12)],
      ammo: [ammo(4, 48, 16)],
      seed: [14, 12],
      chaos: [18, 6],
    });
  }
  if (slot === 9) {
    return room(4, slot, {
      name: OP4[slot],
      subtitle: "Deeper in the family. No cleaner answers.",
      w: 60,
      h: 32,
      theme,
      spawn: [4, 28],
      plats: [
        mesa(0, 28, 60),
        deck(4, 22, 6),
        plat(14, 20, 9, 0.9, "seesawCrane"),
        deck(26, 18, 8),
        plat(36, 20, 9, 0.9, "seesawCrane"),
        deck(48, 22, 6),
        plat(12, 16, 8, 0.7, "zipCable", { x1: 12.2, y1: 18.2, x2: 22.4, y2: 15.6 }),
        plat(8, 26.6, 1.3, 1.3, "crate", { job: "crate", loot: "ammo" }),
        plat(48, 26.6, 1.3, 1.3, "crate", { job: "crate", loot: "coin" }),
        cp(3, 28, "cp_boss"),
        goal(54, 28),
      ],
      birds: [],
      coins: [coin(10, 20), coin(30, 16), coin(50, 20)],
      ammo: [ammo(6, 26, 20), ammo(30, 26, 16), ammo(52, 26, 20)],
      seed: [30, 12],
      chaos: [30, 12],
    });
  }
  const w = 108 + slot * 6;
  const h = 30 + (slot % 3) * 2;
  const floor = h - 4;
  const gap = 14 + (slot % 4);
  return room(4, slot, {
    name: OP4[slot],
    subtitle: "Twilight clockwork ravine",
    w,
    h,
    theme,
    spawn: [2, floor],
    plats: [
      mesa(0, floor, 12),
      plat(13.2, floor - 0.6, 9.2, 0.9, "seesawCrane"),
      mesa(24, floor - 2, 10),
      plat(35, floor - 4, 8.4, 0.7, "zipCable", {
        x1: 35.2,
        y1: floor - 2.2,
        x2: 44.4,
        y2: floor - 5.2,
      }),
      mesa(46, floor - 4, 10, slot % 2 ? "panel" : "mesa"),
      plat(57.4, floor - 4.7, 2.3, 0.75, "prismBounce"),
      deck(61, floor - 7, 5),
      mesa(68, floor - 6, 10),
      plat(79.2, floor - 6.6, 9.4, 0.9, "seesawCrane"),
      mesa(90, floor - 4, 12),
      deck(40, floor - 9, 4.5),
      mesa(w - 16, floor, 16),
      cp(6, floor, "cp1"),
      cp(50, floor - 4, "cp2"),
      cp(94, floor - 4, "cp3"),
      goal(w - 6, floor),
    ],
    birds: [
      bird(20, floor - 8, -48, 2),
      bird(48, floor - 10, 52, 3),
      bird(74, floor - 12, -50, 3),
      bird(96, floor - 8, 46, 3),
    ],
    coins: [coin(8, floor - 2), coin(28, floor - 4), coin(50, floor - 6), coin(84, floor - 8), coin(98, floor - 6)],
    ammo: [ammo(10, floor - 2), ammo(70, floor - 8, 12)],
    seed: [72, floor - 9],
    chaos: [94, floor - 7],
  });
}

function op5Level(slot) {
  const theme = "geyser";
  if (slot === 5) {
    return room(5, slot, {
      name: OP5[slot],
      subtitle: "Ride the geyser to the silo cage",
      w: 34,
      h: 56,
      theme,
      spawn: [3, 52],
      plats: [
        mesa(0, 52, 34),
        plat(8, 48.4, 6.4, 1.15, "thermalGeyser", { rangeY: 8, phase: 0 }),
        mesa(16, 42, 8),
        plat(6, 38.2, 10, 0.7, "polarityBelt", { polarity: 1 }),
        plat(18, 34.4, 6.2, 1.15, "thermalGeyser", { rangeY: 7, phase: 0.3 }),
        mesa(8, 28, 10),
        plat(18, 24.2, 9, 0.7, "zipCable", { x1: 18.2, y1: 26.4, x2: 26.4, y2: 22.2 }),
        mesa(10, 18, 14, "panel"),
        plat(4, 10, 1.2, 8, "solid", { form: "pillar" }),
        plat(26, 10, 1.2, 8, "solid", { form: "pillar" }),
        mesa(8, 10, 18, "panel"),
        cp(12, 52, "cp1"),
        cp(12, 28, "cp2"),
        cp(16, 10, "cp3"),
        goal(24, 10),
      ],
      birds: [bird(12, 40, 26, 2), bird(20, 30, -28, 3), bird(14, 20, 24, 3), bird(18, 12, -22, 3)],
      coins: [coin(12, 46), coin(18, 36), coin(14, 24), coin(16, 14)],
      ammo: [ammo(4, 50, 16)],
      seed: [16, 16],
      chaos: [20, 8],
    });
  }
  if (slot === 9) {
    return room(5, slot, {
      name: OP5[slot],
      subtitle: "You want your Honey Bun? He left him in one place.",
      w: 62,
      h: 34,
      theme,
      spawn: [4, 30],
      plats: [
        mesa(0, 30, 62),
        plat(10, 26.4, 6.2, 1.15, "thermalGeyser", { rangeY: 6 }),
        plat(22, 24.2, 12, 0.7, "polarityBelt", { polarity: 1 }),
        plat(38, 26.4, 6.2, 1.15, "thermalGeyser", { rangeY: 6, phase: 0.4 }),
        deck(50, 22, 6),
        plat(8, 28.6, 1.3, 1.3, "crate", { job: "crate", loot: "ammo" }),
        plat(52, 28.6, 1.3, 1.3, "crate", { job: "crate", loot: "coin" }),
        cp(3, 30, "cp_boss"),
        goal(56, 30),
      ],
      birds: [],
      coins: [coin(12, 22), coin(30, 20), coin(50, 22)],
      ammo: [ammo(6, 28, 20), ammo(30, 28, 16), ammo(54, 28, 20)],
      seed: [30, 14],
      chaos: [30, 14],
    });
  }
  const w = 114 + slot * 5;
  const h = 32 + (slot % 4);
  const floor = h - 4;
  return room(5, slot, {
    name: OP5[slot],
    subtitle: "Geyser sky-dock and canyon harbor",
    w,
    h,
    theme,
    spawn: [2, floor],
    plats: [
      mesa(0, floor, 12),
      plat(13.4, floor - 3.6, 6.4, 1.15, "thermalGeyser", { rangeY: 6 + (slot % 3), phase: slot * 0.07 }),
      plat(20.4, floor - 4.3, 9.2, 0.7, "polarityBelt", { polarity: slot % 2 ? -1 : 1 }),
      mesa(30.4, floor - 6, 10),
      plat(41.2, floor - 6.7, 11, 0.7, "polarityBelt", { polarity: slot % 2 ? -1 : 1 }),
      mesa(46, floor - 6, 10),
      plat(57.4, floor - 4.2, 6.2, 1.15, "thermalGeyser", { rangeY: 7, phase: 0.25 }),
      mesa(66, floor - 10, 10, "wreck"),
      plat(77, floor - 8, 8.4, 0.7, "zipCable", {
        x1: 77.2,
        y1: floor - 6.2,
        x2: 86.4,
        y2: floor - 10.4,
      }),
      mesa(88, floor - 8, 10),
      plat(99.2, floor - 8.7, 10, 0.7, "polarityBelt", { polarity: 1 }),
      mesa(w - 16, floor, 16),
      deck(40, floor - 12, 4.5),
      cp(6, floor, "cp1"),
      cp(50, floor - 6, "cp2"),
      cp(92, floor - 8, "cp3"),
      goal(w - 6, floor),
    ],
    birds: [
      bird(24, floor - 12, -46, 2),
      bird(50, floor - 12, 50, 3),
      bird(72, floor - 14, -48, 3),
      bird(100, floor - 12, 44, 3),
    ],
    coins: [coin(8, floor - 2), coin(26, floor - 10), coin(50, floor - 8), coin(80, floor - 12), coin(104, floor - 10)],
    ammo: [ammo(10, floor - 2), ammo(70, floor - 12, 12)],
    seed: [70, floor - 13],
    chaos: [92, floor - 11],
  });
}

function op6Level(slot) {
  const theme = "magtemple";
  if (slot === 5) {
    return room(6, slot, {
      name: OP6[slot],
      subtitle: "Invert the temple stack and take the cage",
      w: 34,
      h: 56,
      theme,
      spawn: [3, 52],
      plats: [
        mesa(0, 52, 34),
        plat(8, 48.2, 8, 0.7, "gravityCatwalk", { invertPad: true }),
        plat(8, 40.2, 12, 0.7, "gravityCatwalk", { ceiling: true }),
        plat(18, 46, 7.2, 0.85, "droneBarge", { vx: 32, range: 3, rangeY: 5, drones: 2 }),
        mesa(8, 34, 10),
        plat(16, 30.4, 3.4, 1.3, "mirrorSlab", { reflect: 1 }),
        plat(20, 28.2, 8, 0.55, "holoBridge"),
        mesa(10, 22, 12),
        plat(8, 16.2, 14, 0.7, "gravityCatwalk", { ceiling: true }),
        plat(10, 20.2, 8, 0.7, "gravityCatwalk", { invertPad: true }),
        plat(4, 8, 1.2, 8, "solid", { form: "pillar" }),
        plat(26, 8, 1.2, 8, "solid", { form: "pillar" }),
        mesa(8, 8, 18, "panel"),
        cp(12, 52, "cp1"),
        cp(14, 22, "cp2"),
        cp(16, 8, "cp3"),
        goal(24, 8),
      ],
      birds: [bird(12, 42, 26, 2), bird(20, 32, -28, 3), bird(14, 18, 24, 3), bird(18, 10, -22, 3)],
      coins: [coin(12, 46), coin(20, 32), coin(16, 20), coin(16, 12)],
      ammo: [ammo(4, 50, 16)],
      seed: [16, 20],
      chaos: [20, 6],
    });
  }
  if (slot === 9) {
    return room(6, slot, {
      name: OP6[slot],
      subtitle: "He remembers a rescue that never finished.",
      w: 62,
      h: 34,
      theme,
      spawn: [4, 30],
      plats: [
        mesa(0, 30, 62),
        plat(10, 26.2, 10, 0.7, "gravityCatwalk", { invertPad: true }),
        plat(10, 18.2, 16, 0.7, "gravityCatwalk", { ceiling: true }),
        plat(30, 24, 8, 0.85, "droneBarge", { vx: 30, range: 4, drones: 2, dropY: 28 }),
        plat(42, 22.4, 3.4, 1.3, "mirrorSlab", { reflect: -1 }),
        plat(46, 20.2, 8, 0.55, "holoBridge"),
        deck(8, 22, 6),
        plat(8, 28.6, 1.3, 1.3, "crate", { job: "crate", loot: "ammo" }),
        plat(52, 28.6, 1.3, 1.3, "crate", { job: "crate", loot: "coin" }),
        cp(3, 30, "cp_boss"),
        goal(56, 30),
      ],
      birds: [],
      coins: [coin(12, 22), coin(32, 18), coin(50, 22)],
      ammo: [ammo(6, 28, 20), ammo(30, 28, 16), ammo(54, 28, 20)],
      seed: [30, 12],
      chaos: [30, 12],
    });
  }
  const w = 116 + slot * 4;
  const h = 32 + (slot % 3) * 2;
  const floor = h - 4;
  return room(6, slot, {
    name: OP6[slot],
    subtitle: "Ancient neon mag-temple",
    w,
    h,
    theme,
    spawn: [2, floor],
    plats: [
      mesa(0, floor, 12),
      plat(13.2, floor - 0.7, 8, 0.7, "gravityCatwalk", { invertPad: true }),
      plat(13.2, floor - 8.2, 14, 0.7, "gravityCatwalk", { ceiling: true }),
      plat(22.4, floor - 3.2, 8.2, 0.85, "droneBarge", { vx: 28, range: 2.4, drones: 2, dropY: floor - 1 }),
      mesa(32, floor - 2, 10),
      plat(43.4, floor - 4, 8.2, 0.85, "droneBarge", { vx: 34, range: 3.5, drones: 2, dropY: floor - 1 }),
      mesa(50, floor - 4, 10),
      plat(61.2, floor - 4.7, 3.4, 1.3, "mirrorSlab", { reflect: slot % 2 ? -1 : 1 }),
      plat(65.4, floor - 5.2, 8.2, 0.55, "holoBridge"),
      mesa(75, floor - 6, 10),
      plat(86.2, floor - 6.7, 8, 0.7, "gravityCatwalk", { invertPad: slot % 2 === 0 }),
      plat(86.2, floor - 13.4, 12, 0.7, "gravityCatwalk", { ceiling: true }),
      mesa(w - 16, floor, 16),
      deck(44, floor - 10, 4.5),
      cp(6, floor, "cp1"),
      cp(54, floor - 4, "cp2"),
      cp(w - 12, floor, "cp3"),
      goal(w - 6, floor),
    ],
    birds: [
      bird(22, floor - 8, -46, 2),
      bird(48, floor - 10, 50, 3),
      bird(72, floor - 12, -48, 3),
      bird(98, floor - 8, 44, 3),
    ],
    coins: [coin(8, floor - 2), coin(32, floor - 4), coin(54, floor - 6), coin(80, floor - 8), coin(100, floor - 4)],
    ammo: [ammo(10, floor - 2), ammo(78, floor - 8, 12)],
    seed: [78, floor - 9],
    chaos: [80, floor - 9],
  });
}

function op7Level(slot) {
  const theme = "synthlab";
  if (slot === 5) {
    return room(7, slot, {
      name: OP7[slot],
      subtitle: "Mix every mag-track and clear the bazaar cage",
      w: 36,
      h: 58,
      theme,
      spawn: [3, 54],
      plats: [
        mesa(0, 54, 36),
        plat(6, 50.2, 10, 0.7, "polarityBelt", { polarity: 1 }),
        plat(18, 48, 8.2, 0.85, "droneBarge", { vx: 30, range: 3, drones: 2 }),
        mesa(8, 42, 10),
        plat(10, 38.4, 8.4, 0.9, "seesawCrane"),
        plat(20, 36.4, 6.2, 1.15, "thermalGeyser", { rangeY: 6 }),
        mesa(8, 30, 12),
        plat(10, 26.2, 8, 0.7, "gravityCatwalk", { invertPad: true }),
        plat(10, 18.4, 14, 0.7, "gravityCatwalk", { ceiling: true }),
        plat(4, 8, 1.2, 8, "solid", { form: "pillar" }),
        plat(28, 8, 1.2, 8, "solid", { form: "pillar" }),
        mesa(8, 8, 20, "hex"),
        cp(12, 54, "cp1"),
        cp(12, 30, "cp2"),
        cp(16, 8, "cp3"),
        goal(26, 8),
      ],
      birds: [bird(12, 44, 26, 2), bird(20, 34, -28, 3), bird(14, 22, 24, 3), bird(18, 10, -22, 3)],
      coins: [coin(12, 48), coin(18, 36), coin(14, 24), coin(16, 12)],
      ammo: [ammo(4, 52, 16)],
      seed: [16, 16],
      chaos: [20, 6],
    });
  }
  if (slot === 9) {
    return room(7, slot, {
      name: OP7[slot],
      subtitle: "Tell me, are you a boy or a girl?",
      w: 64,
      h: 34,
      theme,
      spawn: [4, 30],
      plats: [
        mesa(0, 30, 64),
        plat(8, 26.2, 10, 0.7, "polarityBelt", { polarity: 1 }),
        plat(20, 24, 8.2, 0.85, "droneBarge", { vx: 28, range: 3, drones: 2, dropY: 28 }),
        plat(32, 24.4, 8.4, 0.9, "seesawCrane"),
        plat(42, 26.4, 6.2, 1.15, "thermalGeyser", { rangeY: 5 }),
        plat(50, 22.2, 8, 0.7, "gravityCatwalk", { invertPad: true }),
        plat(50, 14.4, 10, 0.7, "gravityCatwalk", { ceiling: true }),
        plat(8, 28.6, 1.3, 1.3, "crate", { job: "crate", loot: "ammo" }),
        plat(54, 28.6, 1.3, 1.3, "crate", { job: "crate", loot: "coin" }),
        cp(3, 30, "cp_boss"),
        goal(58, 30),
      ],
      birds: [],
      coins: [coin(12, 22), coin(32, 18), coin(52, 20)],
      ammo: [ammo(6, 28, 20), ammo(32, 28, 16), ammo(56, 28, 20)],
      seed: [32, 12],
      chaos: [32, 12],
    });
  }
  const w = 120 + slot * 4;
  const h = 34 + (slot % 3);
  const floor = h - 4;
  return room(7, slot, {
    name: OP7[slot],
    subtitle: "Synth-lab mag-track",
    w,
    h,
    theme,
    spawn: [2, floor],
    plats: [
      mesa(0, floor, 12),
      plat(13.2, floor - 0.7, 8.4, 0.7, "polarityBelt", { polarity: slot % 2 ? -1 : 1 }),
      plat(22.2, floor - 2.4, 7.4, 0.85, "droneBarge", { vx: 26, range: 2.2, drones: 2, dropY: floor - 1 }),
      plat(30.4, floor - 3.2, 8.2, 0.9, "seesawCrane"),
      plat(39.2, floor - 2.2, 6.2, 1.15, "thermalGeyser", { rangeY: 5, phase: slot * 0.08 }),
      plat(46.2, floor - 3.4, 8, 0.7, "gravityCatwalk", { invertPad: true }),
      plat(46.2, floor - 10.2, 12, 0.7, "gravityCatwalk", { ceiling: true }),
      mesa(59, floor - 4, 8),
      plat(68.2, floor - 4.6, 8.6, 0.9, "seesawCrane"),
      mesa(78, floor - 6, 8),
      plat(87.2, floor - 4.4, 6.2, 1.15, "thermalGeyser", { rangeY: 6, phase: slot * 0.08 }),
      mesa(95, floor - 8, 8),
      plat(104.2, floor - 8.7, 8, 0.7, "gravityCatwalk", { invertPad: true }),
      plat(104.2, floor - 15.2, 12, 0.7, "gravityCatwalk", { ceiling: true }),
      mesa(w - 16, floor, 16),
      deck(48, floor - 11, 4.5),
      cp(6, floor, "cp1"),
      cp(62, floor - 4, "cp2"),
      cp(98, floor - 8, "cp3"),
      goal(w - 6, floor),
    ],
    birds: [
      bird(22, floor - 8, -46, 2),
      bird(50, floor - 10, 50, 3),
      bird(76, floor - 12, -48, 3),
      bird(102, floor - 10, 44, 3),
    ],
    coins: [coin(8, floor - 2), coin(28, floor - 4), coin(58, floor - 6), coin(84, floor - 10), coin(104, floor - 6)],
    ammo: [ammo(10, floor - 2), ammo(80, floor - 10, 12)],
    seed: [98, floor - 11],
    chaos: [98, floor - 11],
  });
}

for (let slot = 0; slot < 10; slot++) {
  writeLevel(4, op4Level(slot));
  writeLevel(5, op5Level(slot));
  writeLevel(6, op6Level(slot));
  writeLevel(7, op7Level(slot));
}
console.log("wrote 40 Wave B rooms");
