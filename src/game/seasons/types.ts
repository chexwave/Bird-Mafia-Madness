import type { ChaosId } from "../progression";
import type { LevelTheme } from "../types";

export type SeasonId = "season1";

export type OperationDef = {
  id: number;
  name: string;
  boss: string;
  seed: ChaosId;
  theme: string;
  signal: string;
  biome?: LevelTheme;
  bgFar?: string;
  bgMid?: string;
  bgFallbackFar?: string;
  bgFallbackMid?: string;
  cagePart?: string | null;
  levelNames: [string, string][];
};

export type SeasonDef = {
  id: SeasonId;
  name: string;
  vanParts: readonly string[];
  operations: OperationDef[];
};
