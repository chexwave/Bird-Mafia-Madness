import { buildOp1FromPack } from "../op1Levels";
import { ensureThreeCheckpoints } from "../levelRules";
import { finalizeLevel } from "../levelGen";
import { levelKeyOf } from "../progression";
import type { LevelDef } from "../types";
import { loadHandLevel, type RawLevel } from "./season1/loadHandLevel";
import { SEASON1 } from "./season1/season";
import { applyWaveA } from "./season1/waveA";
import type { SeasonDef } from "./types";

import op02L01 from "./season1/levels/op02/L01.json";
import op02L02 from "./season1/levels/op02/L02.json";
import op02L03 from "./season1/levels/op02/L03.json";
import op02L04 from "./season1/levels/op02/L04.json";
import op02L05 from "./season1/levels/op02/L05.json";
import op02L06 from "./season1/levels/op02/L06.json";
import op02L07 from "./season1/levels/op02/L07.json";
import op02L08 from "./season1/levels/op02/L08.json";
import op02L09 from "./season1/levels/op02/L09.json";
import op02L10 from "./season1/levels/op02/L10.json";
import op03L01 from "./season1/levels/op03/L01.json";
import op03L02 from "./season1/levels/op03/L02.json";
import op03L03 from "./season1/levels/op03/L03.json";
import op03L04 from "./season1/levels/op03/L04.json";
import op03L05 from "./season1/levels/op03/L05.json";
import op03L06 from "./season1/levels/op03/L06.json";
import op03L07 from "./season1/levels/op03/L07.json";
import op03L08 from "./season1/levels/op03/L08.json";
import op03L09 from "./season1/levels/op03/L09.json";
import op03L10 from "./season1/levels/op03/L10.json";

export type { OperationDef, SeasonDef, SeasonId } from "./types";

export const SEASONS: SeasonDef[] = [SEASON1];

export const OPERATIONS = SEASON1.operations;

const OP2_RAW = [op02L01, op02L02, op02L03, op02L04, op02L05, op02L06, op02L07, op02L08, op02L09, op02L10] as RawLevel[];
const OP3_RAW = [op03L01, op03L02, op03L03, op03L04, op03L05, op03L06, op03L07, op03L08, op03L09, op03L10] as RawLevel[];

function stampKey(level: LevelDef): LevelDef {
  return { ...level, key: level.key ?? levelKeyOf(level.id) };
}

/** Snap flags, assign the Bird Mafia roster, stock boss pads, and park early Hex Seeds. */
function polishLevel(level: LevelDef): LevelDef {
  return stampKey(finalizeLevel(level));
}

export function buildSeason1Campaign(generated: (opIdx: number, slot: number) => LevelDef): LevelDef[] {
  const out: LevelDef[] = [];
  for (let slot = 0; slot < 10; slot++) out.push(polishLevel(applyWaveA(buildOp1FromPack(slot))));
  for (let slot = 0; slot < 10; slot++) {
    out.push(polishLevel(applyWaveA(loadHandLevel(SEASON1.operations[1]!, OP2_RAW[slot]!))));
  }
  for (let slot = 0; slot < 10; slot++) {
    out.push(polishLevel(applyWaveA(loadHandLevel(SEASON1.operations[2]!, OP3_RAW[slot]!))));
  }
  for (let op = 3; op < 10; op++) {
    for (let slot = 0; slot < 10; slot++) {
      // generated() already finalizes; polish again is safe only if roster assignment is not repeated.
      out.push(stampKey(ensureThreeCheckpoints(generated(op, slot))));
    }
  }
  return out;
}
