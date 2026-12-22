import type { OperationDef } from "../../types";

export const OP04: OperationDef = {
  id: 4,
  name: "Nest Infiltration",
  boss: "Allan Raven",
  seed: "fuchsia",
  theme: "Deeper hierarchy",
  biome: "clockwork",
  signal: "Conflicting coordinates. Both are real. Both hurt.",
  bgFar: "/assets/biomes/op04/far.jpg",
  bgFallbackFar: "/sprites/bg/op1-far.jpg",
  cagePart: "serpentine belt",
  levelNames: [
    ["Inner Dunes", "Past the outer guards"],
    ["Bone Bridges", "Old raids stacked like scaffolding"],
    ["Quiet Gorge", "Too quiet. Then not."],
    ["Shadow Run", "Capo colors in the dust"],
    ["Nest Vent", "Climb the chimney of the rookery"],
    ["Feather Pit", "They molt weapons here, and the serpentine belt is waiting in the cage after the flock falls."],
    ["Rook Ambush", "Rank-and-file know your names"],
    ["Blackwater", "The nest drinks the canyon"],
    ["Capo Gate", "Honey Bun says left. The crumbs say right."],
    ["Allan Raven", "Deeper in the family. No cleaner answers."],
  ],
};
