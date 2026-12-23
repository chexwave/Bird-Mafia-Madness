import { buildOp1FromPack } from "../op1Levels";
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
import op04L01 from "./season1/levels/op04/L01.json";
import op04L02 from "./season1/levels/op04/L02.json";
import op04L03 from "./season1/levels/op04/L03.json";
import op04L04 from "./season1/levels/op04/L04.json";
import op04L05 from "./season1/levels/op04/L05.json";
import op04L06 from "./season1/levels/op04/L06.json";
import op04L07 from "./season1/levels/op04/L07.json";
import op04L08 from "./season1/levels/op04/L08.json";
import op04L09 from "./season1/levels/op04/L09.json";
import op04L10 from "./season1/levels/op04/L10.json";
import op05L01 from "./season1/levels/op05/L01.json";
import op05L02 from "./season1/levels/op05/L02.json";
import op05L03 from "./season1/levels/op05/L03.json";
import op05L04 from "./season1/levels/op05/L04.json";
import op05L05 from "./season1/levels/op05/L05.json";
import op05L06 from "./season1/levels/op05/L06.json";
import op05L07 from "./season1/levels/op05/L07.json";
import op05L08 from "./season1/levels/op05/L08.json";
import op05L09 from "./season1/levels/op05/L09.json";
import op05L10 from "./season1/levels/op05/L10.json";
import op06L01 from "./season1/levels/op06/L01.json";
import op06L02 from "./season1/levels/op06/L02.json";
import op06L03 from "./season1/levels/op06/L03.json";
import op06L04 from "./season1/levels/op06/L04.json";
import op06L05 from "./season1/levels/op06/L05.json";
import op06L06 from "./season1/levels/op06/L06.json";
import op06L07 from "./season1/levels/op06/L07.json";
import op06L08 from "./season1/levels/op06/L08.json";
import op06L09 from "./season1/levels/op06/L09.json";
import op06L10 from "./season1/levels/op06/L10.json";
import op07L01 from "./season1/levels/op07/L01.json";
import op07L02 from "./season1/levels/op07/L02.json";
import op07L03 from "./season1/levels/op07/L03.json";
import op07L04 from "./season1/levels/op07/L04.json";
import op07L05 from "./season1/levels/op07/L05.json";
import op07L06 from "./season1/levels/op07/L06.json";
import op07L07 from "./season1/levels/op07/L07.json";
import op07L08 from "./season1/levels/op07/L08.json";
import op07L09 from "./season1/levels/op07/L09.json";
import op07L10 from "./season1/levels/op07/L10.json";
import op08L01 from "./season1/levels/op08/L01.json";
import op08L02 from "./season1/levels/op08/L02.json";
import op08L03 from "./season1/levels/op08/L03.json";
import op08L04 from "./season1/levels/op08/L04.json";
import op08L05 from "./season1/levels/op08/L05.json";
import op08L06 from "./season1/levels/op08/L06.json";
import op08L07 from "./season1/levels/op08/L07.json";
import op08L08 from "./season1/levels/op08/L08.json";
import op08L09 from "./season1/levels/op08/L09.json";
import op08L10 from "./season1/levels/op08/L10.json";
import op09L01 from "./season1/levels/op09/L01.json";
import op09L02 from "./season1/levels/op09/L02.json";
import op09L03 from "./season1/levels/op09/L03.json";
import op09L04 from "./season1/levels/op09/L04.json";
import op09L05 from "./season1/levels/op09/L05.json";
import op09L06 from "./season1/levels/op09/L06.json";
import op09L07 from "./season1/levels/op09/L07.json";
import op09L08 from "./season1/levels/op09/L08.json";
import op09L09 from "./season1/levels/op09/L09.json";
import op09L10 from "./season1/levels/op09/L10.json";
import op10L01 from "./season1/levels/op10/L01.json";
import op10L02 from "./season1/levels/op10/L02.json";
import op10L03 from "./season1/levels/op10/L03.json";
import op10L04 from "./season1/levels/op10/L04.json";
import op10L05 from "./season1/levels/op10/L05.json";
import op10L06 from "./season1/levels/op10/L06.json";
import op10L07 from "./season1/levels/op10/L07.json";
import op10L08 from "./season1/levels/op10/L08.json";
import op10L09 from "./season1/levels/op10/L09.json";
import op10L10 from "./season1/levels/op10/L10.json";

export type { OperationDef, SeasonDef, SeasonId } from "./types";

export const SEASONS: SeasonDef[] = [SEASON1];

export const OPERATIONS = SEASON1.operations;

const OP2_RAW = [op02L01, op02L02, op02L03, op02L04, op02L05, op02L06, op02L07, op02L08, op02L09, op02L10] as RawLevel[];
const OP3_RAW = [op03L01, op03L02, op03L03, op03L04, op03L05, op03L06, op03L07, op03L08, op03L09, op03L10] as RawLevel[];
const OP4_RAW = [op04L01, op04L02, op04L03, op04L04, op04L05, op04L06, op04L07, op04L08, op04L09, op04L10] as RawLevel[];
const OP5_RAW = [op05L01, op05L02, op05L03, op05L04, op05L05, op05L06, op05L07, op05L08, op05L09, op05L10] as RawLevel[];
const OP6_RAW = [op06L01, op06L02, op06L03, op06L04, op06L05, op06L06, op06L07, op06L08, op06L09, op06L10] as RawLevel[];
const OP7_RAW = [op07L01, op07L02, op07L03, op07L04, op07L05, op07L06, op07L07, op07L08, op07L09, op07L10] as RawLevel[];
const OP8_RAW = [op08L01, op08L02, op08L03, op08L04, op08L05, op08L06, op08L07, op08L08, op08L09, op08L10] as RawLevel[];
const OP9_RAW = [op09L01, op09L02, op09L03, op09L04, op09L05, op09L06, op09L07, op09L08, op09L09, op09L10] as RawLevel[];
const OP10_RAW = [op10L01, op10L02, op10L03, op10L04, op10L05, op10L06, op10L07, op10L08, op10L09, op10L10] as RawLevel[];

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
  for (let slot = 0; slot < 10; slot++) {
    out.push(polishLevel(loadHandLevel(SEASON1.operations[3]!, OP4_RAW[slot]!)));
  }
  for (let slot = 0; slot < 10; slot++) {
    out.push(polishLevel(loadHandLevel(SEASON1.operations[4]!, OP5_RAW[slot]!)));
  }
  for (let slot = 0; slot < 10; slot++) {
    out.push(polishLevel(loadHandLevel(SEASON1.operations[5]!, OP6_RAW[slot]!)));
  }
  for (let slot = 0; slot < 10; slot++) {
    out.push(polishLevel(loadHandLevel(SEASON1.operations[6]!, OP7_RAW[slot]!)));
  }
  for (let slot = 0; slot < 10; slot++) {
    out.push(polishLevel(loadHandLevel(SEASON1.operations[7]!, OP8_RAW[slot]!)));
  }
  for (let slot = 0; slot < 10; slot++) {
    out.push(polishLevel(loadHandLevel(SEASON1.operations[8]!, OP9_RAW[slot]!)));
  }
  for (let slot = 0; slot < 10; slot++) {
    out.push(polishLevel(loadHandLevel(SEASON1.operations[9]!, OP10_RAW[slot]!)));
  }
  void generated;
  return out;
}
