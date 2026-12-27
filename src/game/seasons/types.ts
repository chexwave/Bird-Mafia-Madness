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

export type IntermissionKind = "theft" | "shield";

export type IntermissionCast = {
  /** Enemy sprite filename under `/sprites/enemies/`, without `.png`. */
  sprite: string;
  /** True when the sprite is a 2-frame 128px flock strip. */
  flock?: boolean;
  count: number;
  scale: number;
};

export type IntermissionDef = {
  afterOp: number;
  kind: IntermissionKind;
  kicker: string;
  bgFar: string;
  bgFallbackFar?: string;
  part: string | null;
  partId: string | null;
  lead: IntermissionCast;
  escorts: IntermissionCast;
  raiseShieldAtEnd: boolean;
  shieldAlreadyUp: boolean;
};

export type SeasonDef = {
  id: SeasonId;
  name: string;
  vanParts: readonly string[];
  operations: OperationDef[];
  intermissions: IntermissionDef[];
};
