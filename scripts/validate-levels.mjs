/**
 * Level validator: 3 grounded checkpoints on Operation 1, one reachable Hex
 * per L1–L9, early-seed audit, and boss supply pads on every L10.
 */
import { createServer } from "vite";

const root = new URL("..", import.meta.url).pathname;
const server = await createServer({
  root,
  server: { middlewareMode: true, hmr: false },
  appType: "custom",
  logLevel: "error",
});

const { CAMPAIGN } = await server.ssrLoadModule("/src/game/levelGen.ts");
const { checkpointIsGrounded } = await server.ssrLoadModule("/src/game/checkpointSnap.ts");
await server.close();

const errors = [];
const SUPPORT = new Set(["solid", "oneway", "moving", "conveyor"]);

function fail(msg) {
  errors.push(msg);
}

if (!Array.isArray(CAMPAIGN) || CAMPAIGN.length !== 100) {
  fail(`expected 100 campaign levels, got ${CAMPAIGN?.length}`);
}

for (const L of CAMPAIGN) {
  const op = L.operation ?? Math.ceil(L.id / 10);
  const slot = (L.id - 1) % 10;
  const cps = L.platforms.filter((p) => p.kind === "checkpoint");

  for (const cp of cps) {
    if (!checkpointIsGrounded(cp, L.platforms, 4)) {
      fail(`L${L.id} ${cp.id ?? "cp"} flag base ${Math.round(cp.y + cp.h)} is not on a platform`);
    }
  }

  if (op === 1 && cps.length !== 3) {
    fail(`Operation 1 L${slot + 1} has ${cps.length} checkpoints, expected 3`);
  }

  if (slot < 9 && !L.boss) {
    if (!L.chaosGem) fail(`L${L.id} is missing its Hex Seed`);
    else {
      const g = L.chaosGem;
      const cx = g.x + g.w / 2;
      const cy = g.y + g.h / 2;
      const near = L.platforms.some((p) => {
        if (!SUPPORT.has(p.kind) || p.w < 40) return false;
        const horiz = cx >= p.x - 80 && cx <= p.x + p.w + 80;
        const above = cy <= p.y + 8 && p.y - cy < 220;
        return horiz && above;
      });
      if (!near) {
        fail(`L${L.id} Hex Seed at (${Math.round(cx)}, ${Math.round(cy)}) is not reachable from a platform`);
      }

      if (op === 1) {
        const vertical = L.height > L.width * 1.35;
        if (!vertical && g.x < L.width * 0.25) {
          fail(
            `Op1 L${slot + 1} Hex Seed sits in the first 25% of the level (x=${Math.round(g.x)} / ${L.width})`,
          );
        }
        if (vertical) {
          const fromStart = L.spawn.y > L.height * 0.5 ? (L.height - g.y) / L.height : g.y / L.height;
          if (fromStart < 0.25) {
            fail(`Op1 L${slot + 1} Hex Seed sits on the starting stretch of the climb`);
          }
        }
      }
    }
  }

  if (L.boss || slot === 9) {
    const pads = L.supplyPads ?? [];
    const ammo = pads.filter((p) => p.kind === "ammo").length;
    const health = pads.filter((p) => p.kind === "health").length;
    if (ammo < 2) fail(`L${L.id} boss arena has ${ammo} ammo pads, expected 2`);
    if (health < 1) fail(`L${L.id} boss arena has ${health} health pads, expected at least 1`);
  }
}

const l1 = CAMPAIGN[0];
if (l1.birds.some((b) => b.kind && b.kind !== "pigeon")) {
  fail("Operation 1 L1 should introduce only Street Pigeon Grunts");
}
const l6 = CAMPAIGN[5];
const l6Kinds = new Set(l6.birds.map((b) => b.kind));
if (l6Kinds.size < 3) fail(`Operation 1 L6 roster is too thin: ${[...l6Kinds].join(",")}`);

if (errors.length) {
  console.error(`validate:levels failed (${errors.length})`);
  for (const e of errors) console.error(" -", e);
  process.exit(1);
}

console.log(
  `validate:levels ok — ${CAMPAIGN.length} levels, Operation 1 checkpoints grounded, Hex Seeds placed, L10 supply pads present`,
);
