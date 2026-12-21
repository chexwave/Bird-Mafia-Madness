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
  const SUPPORT = new Set(["solid", "oneway", "moving", "conveyor", "blink", "crate"]);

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
