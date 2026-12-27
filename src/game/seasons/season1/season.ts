import type { SeasonDef } from "../types";

const VAN_PARTS = [
  "camshaft position sensor",
  "distributor cap",
  "serpentine belt",
  "idle air control valve",
  "fuel pump relay",
  "oxygen sensor",
  "starter solenoid",
  "catalytic converter",
] as const;
import { OP01 } from "./ops/op01";
import { OP02 } from "./ops/op02";
import { OP03 } from "./ops/op03";
import { OP04 } from "./ops/op04";
import { OP05 } from "./ops/op05";
import { OP06 } from "./ops/op06";
import { OP07 } from "./ops/op07";
import { OP08 } from "./ops/op08";
import { OP09 } from "./ops/op09";
import { OP10 } from "./ops/op10";
import { SEASON1_INTERMISSIONS } from "./intermissions";

export const SEASON1: SeasonDef = {
  id: "season1",
  name: "Season 1 — The Honey Bun Extraction",
  vanParts: VAN_PARTS,
  operations: [OP01, OP02, OP03, OP04, OP05, OP06, OP07, OP08, OP09, OP10],
  intermissions: SEASON1_INTERMISSIONS,
};
