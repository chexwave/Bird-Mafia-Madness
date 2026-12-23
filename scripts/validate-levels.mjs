#!/usr/bin/env node
/**
 * Validates Season 1 rooms: 3 checkpoints on L1–L9, 1 Hex Seed on L1–L9,
 * L6 cage, L10 boss arena. Also checks grounded flags, reachable Hex Seeds,
 * and boss supply pads. Loads the live campaign through Vite SSR.
 */
import { createServer } from "vite";

const server = await createServer({
  server: { middlewareMode: true },
  appType: "custom",
  logLevel: "error",
});

try {
  const mod = await server.ssrLoadModule("/src/game/campaign.ts");
  const { checkpointIsGrounded } = await server.ssrLoadModule("/src/game/checkpointSnap.ts");
  const CAMPAIGN = mod.CAMPAIGN;
  const errors = [];
  const notes = [];
  const SUPPORT = new Set([
    "solid",
    "oneway",
    "moving",
    "conveyor",
    "blink",
    "crate",
    "prismBounce",
    "honeyGlaze",
    "eqBar",
    "mirrorSlab",
    "seesawCrane",
    "polarityBelt",
    "thermalGeyser",
    "droneBarge",
    "gravityCatwalk",
    "warpPortal",
  ]);
  const WAVE_A = ["prismBounce", "honeyGlaze", "zipCable", "eqBar", "mirrorSlab", "holoBridge"];
  const WAVE_B = ["seesawCrane", "polarityBelt", "thermalGeyser", "droneBarge", "gravityCatwalk"];
  const WAVE_C = ["warpPortal"];

  if (!Array.isArray(CAMPAIGN) || CAMPAIGN.length !== 100) {
    errors.push(`expected 100 campaign levels, got ${CAMPAIGN?.length}`);
  }

  for (const level of CAMPAIGN ?? []) {
    const slot = (level.id - 1) % 10;
    const op = Math.floor((level.id - 1) / 10) + 1;
    const tag = level.key ?? `id ${level.id}`;
    const cps = level.platforms.filter((p) => p.kind === "checkpoint");
    const hex = level.chaosGem;

    if (slot < 9) {
      if (cps.length !== 3) errors.push(`${tag}: expected 3 checkpoints, got ${cps.length}`);
      if (!hex) errors.push(`${tag}: missing Hex Seed`);
    }
    if (slot === 5) {
      if (op <= 9 && !level.horde) errors.push(`${tag}: L6 cage/horde missing`);
      if (!level.platforms.some((p) => p.kind === "goal")) errors.push(`${tag}: L6 cage goal missing`);
    }
    if (slot === 9) {
      if (!level.boss) errors.push(`${tag}: L10 boss flag missing`);
      if (!level.platforms.some((p) => p.kind === "goal")) errors.push(`${tag}: L10 boss goal missing`);
      const pads = level.supplyPads ?? [];
      const ammo = pads.filter((p) => p.kind === "ammo").length;
      const health = pads.filter((p) => p.kind === "health").length;
      if (ammo < 2) errors.push(`${tag}: boss arena has ${ammo} ammo pads, expected 2`);
      if (health < 1) errors.push(`${tag}: boss arena has ${health} health pads, expected at least 1`);
    }
    if (op >= 1 && op <= 3 && slot < 9 && hex && !hex.id) {
      errors.push(`${tag}: Hex Seed has no color id`);
    }

    for (const cp of cps) {
      if (!checkpointIsGrounded(cp, level.platforms, 4)) {
        errors.push(`${tag}: ${cp.id ?? "checkpoint"} flag is not planted on a platform`);
      }
    }

    if (slot < 9 && hex) {
      const cx = hex.x + hex.w / 2;
      const cy = hex.y + hex.h / 2;
      const near = level.platforms.some((p) => {
        if (!SUPPORT.has(p.kind) || p.w < 40) return false;
        const horiz = cx >= p.x - 80 && cx <= p.x + p.w + 80;
        const above = cy <= p.y + 8 && p.y - cy < 220;
        return horiz && above;
      });
      if (!near) errors.push(`${tag}: Hex Seed is not reachable from a platform`);

      if (op >= 1 && op <= 3) {
        const vertical = level.height > level.width * 1.35;
        if (!vertical && hex.x < level.width * 0.25) {
          errors.push(`${tag}: Hex Seed sits in the first 25% of the level`);
        }
        if (vertical) {
          const fromStart =
            level.spawn.y > level.height * 0.5
              ? (level.height - hex.y) / level.height
              : hex.y / level.height;
          if (fromStart < 0.25) errors.push(`${tag}: Hex Seed sits on the starting stretch`);
        }
      }
    }
  }

  const op2 = CAMPAIGN.filter((L) => L.operation === 2);
  const op3 = CAMPAIGN.filter((L) => L.operation === 3);
  const dims = (list) => new Set(list.map((L) => `${L.width}x${L.height}`));
  if (dims(op2).size < 6) errors.push(`Op 2 levels are too samey (${dims(op2).size} unique sizes)`);
  if (dims(op3).size < 6) errors.push(`Op 3 levels are too samey (${dims(op3).size} unique sizes)`);
  for (const op of [4, 5, 6, 7, 8, 9, 10]) {
    const list = CAMPAIGN.filter((L) => L.operation === op);
    if (dims(list).size < 6) errors.push(`Op ${op} levels are too samey (${dims(list).size} unique sizes)`);
  }

  const need = (op, pred, label) => {
    const hit = CAMPAIGN.filter((L) => L.operation === op).some((L) => L.platforms.some(pred));
    if (!hit) errors.push(`Op ${op} missing ${label}`);
  };
  need(2, (p) => p.kind === "moving" && (p.moveY || p.rangeY), "vertical/diagonal lifts");
  need(2, (p) => p.job === "perch", "perch switches");
  need(2, (p) => p.kind === "updraft", "updrafts");
  need(3, (p) => p.kind === "blink", "blink ledges");
  need(3, (p) => p.kind === "oneway", "drop-through catwalks");
  need(3, (p) => p.job === "shock" && p.pulse, "timed shock gauntlets");

  const hasKind = (level, kind) => level.platforms.some((p) => p.kind === kind);
  const op1Showcase = [2, 3, 5, 7, 8, 9];
  for (const slot of op1Showcase) {
    const level = CAMPAIGN[slot - 1];
    if (!level) continue;
    if (!hasKind(level, "prismBounce") && !hasKind(level, "honeyGlaze")) {
      errors.push(`${level.key}: Op 1 showcase level missing Prism-Bounce or Honey-Glaze`);
    }
  }
  if (CAMPAIGN[0] && WAVE_A.some((k) => hasKind(CAMPAIGN[0], k))) {
    errors.push("Operation 1 L1 should stay welcoming (no Wave A platforms)");
  }
  for (let i = 1; i <= 8; i++) {
    const level = CAMPAIGN[i];
    if (!level) continue;
    if (i >= 1 && !hasKind(level, "prismBounce") && !hasKind(level, "honeyGlaze")) {
      errors.push(`${level.key}: Op 1 L2–L9 should introduce Wave A canyon toys`);
    }
  }
  for (let slot = 0; slot < 9; slot++) {
    const op2 = CAMPAIGN[10 + slot];
    const op3 = CAMPAIGN[20 + slot];
    if (op2 && (!hasKind(op2, "zipCable") || !hasKind(op2, "eqBar"))) {
      errors.push(`${op2.key}: Op 2 L1–L9 needs zipCable and eqBar`);
    }
    if (op3 && (!hasKind(op3, "mirrorSlab") || !hasKind(op3, "holoBridge"))) {
      errors.push(`${op3.key}: Op 3 L1–L9 needs mirrorSlab and holoBridge`);
    }
  }
  const needB = (op, kind) => {
    const hit = CAMPAIGN.filter((L) => L.operation === op).some((L) => L.platforms.some((p) => p.kind === kind));
    if (!hit) errors.push(`Op ${op} missing ${kind}`);
  };
  needB(4, "seesawCrane");
  needB(5, "thermalGeyser");
  needB(5, "polarityBelt");
  needB(6, "gravityCatwalk");
  needB(6, "droneBarge");
  for (const kind of WAVE_B) needB(7, kind);
  for (let slot = 0; slot < 9; slot++) {
    const op4 = CAMPAIGN[30 + slot];
    const op5 = CAMPAIGN[40 + slot];
    const op6 = CAMPAIGN[50 + slot];
    const op7 = CAMPAIGN[60 + slot];
    if (op4 && !hasKind(op4, "seesawCrane")) errors.push(`${op4.key}: Op 4 L1–L9 needs seesawCrane`);
    if (op5 && (!hasKind(op5, "thermalGeyser") || !hasKind(op5, "polarityBelt"))) {
      errors.push(`${op5.key}: Op 5 L1–L9 needs thermalGeyser and polarityBelt`);
    }
    if (op6 && (!hasKind(op6, "gravityCatwalk") || !hasKind(op6, "droneBarge"))) {
      errors.push(`${op6.key}: Op 6 L1–L9 needs gravityCatwalk and droneBarge`);
    }
    if (op7 && WAVE_B.some((k) => !hasKind(op7, k))) {
      errors.push(`${op7.key}: Op 7 L1–L9 needs all five Wave B mechanics`);
    }
  }
  needB(8, "warpPortal");
  needB(9, "warpPortal");
  needB(10, "warpPortal");
  for (let slot = 0; slot < 9; slot++) {
    const op8 = CAMPAIGN[70 + slot];
    const op9 = CAMPAIGN[80 + slot];
    const op10 = CAMPAIGN[90 + slot];
    if (op8 && !hasKind(op8, "warpPortal")) errors.push(`${op8.key}: Op 8 L1–L9 needs warpPortal`);
    if (op9 && !hasKind(op9, "warpPortal")) errors.push(`${op9.key}: Op 9 L1–L9 needs warpPortal`);
    if (op10 && !hasKind(op10, "warpPortal")) errors.push(`${op10.key}: Op 10 L1–L9 needs warpPortal`);
  }
  for (const level of CAMPAIGN) {
    const portals = level.platforms.filter((p) => p.kind === "warpPortal");
    for (const p of portals) {
      if (!p.id || !p.link) {
        errors.push(`${level.key}: warpPortal missing id/link`);
        continue;
      }
      const partner = portals.find((q) => q.id === p.link);
      if (!partner) {
        errors.push(`${level.key}: warpPortal ${p.id} has no partner ${p.link}`);
        continue;
      }
      if (partner.link !== p.id) {
        errors.push(`${level.key}: warpPortal ${p.id}↔${partner.id} is not a mutual pair`);
      }
      if ((p.pair ?? 1) !== (partner.pair ?? 1)) {
        errors.push(`${level.key}: warpPortal pair ${p.id}/${partner.id} colors do not match`);
      }
      if (!(p.w > 0) || !(p.h > 0)) errors.push(`${level.key}: warpPortal ${p.id} has empty bounds`);
      const solids = level.platforms.filter((q) => q.kind === "solid" && q.h >= 80);
      const exitX = partner.x + partner.w * 0.5;
      const exitY = partner.y - 40;
      const trapped = solids.some(
        (wall) => exitX > wall.x + 4 && exitX < wall.x + wall.w - 4 && exitY > wall.y && exitY < wall.y + wall.h,
      );
      if (trapped) errors.push(`${level.key}: warpPortal ${partner.id} exit sits inside a wall`);
    }
  }
  for (const level of CAMPAIGN) {
    for (const p of level.platforms) {
      if (WAVE_B.includes(p.kind) && (!(p.w > 0) || !(p.h > 0))) {
        errors.push(`${level.key}: ${p.kind} has empty bounds`);
      }
      if (!WAVE_A.includes(p.kind)) continue;
      if (p.kind === "zipCable") {
        if (p.x1 == null || p.y1 == null || p.x2 == null || p.y2 == null) {
          errors.push(`${level.key}: zipCable missing endpoints`);
        }
      }
      if (!(p.w > 0) || !(p.h > 0)) errors.push(`${level.key}: ${p.kind} has empty bounds`);
    }
  }

  const l1 = CAMPAIGN[0];
  if (l1?.birds?.some((b) => b.kind && b.kind !== "pigeon")) {
    errors.push("Operation 1 L1 should introduce only Street Pigeon Grunts");
  }
  const l6 = CAMPAIGN[5];
  const l6Kinds = new Set((l6?.birds ?? []).map((b) => b.kind));
  if (l6Kinds.size < 3) errors.push(`Operation 1 L6 roster is too thin: ${[...l6Kinds].join(",")}`);

  notes.push(`levels: ${CAMPAIGN.length}`);
  notes.push(`Op2 sizes: ${[...dims(op2)].join(", ")}`);
  notes.push(`Op3 sizes: ${[...dims(op3)].join(", ")}`);
  notes.push(
    `checkpoint histogram L1-9: ${CAMPAIGN.filter((L) => (L.id - 1) % 10 < 9)
      .map((L) => L.platforms.filter((p) => p.kind === "checkpoint").length)
      .join(",")}`,
  );

  if (errors.length) {
    console.error("LEVEL VALIDATION FAILED");
    for (const e of errors) console.error(" -", e);
    for (const n of notes) console.error(" *", n);
    process.exitCode = 1;
  } else {
    console.log("LEVEL VALIDATION PASSED");
    for (const n of notes) console.log(" *", n);
  }
} finally {
  await server.close();
}
