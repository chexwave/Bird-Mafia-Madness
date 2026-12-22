import type { OperationDef } from "../../types";

export const OP06: OperationDef = {
  id: 6,
  name: "Timeline Echoes",
  boss: "Owl Corina",
  seed: "indigo",
  theme: "OPCC residual echoes",
  biome: "magtemple",
  signal: "Past Groks talking over Honey Bun.",
  bgFar: "/assets/biomes/op06/far.jpg",
  bgFallbackFar: "/sprites/bg/op1-far.jpg",
  cagePart: "fuel pump relay",
  levelNames: [
    ["Save Point Dust", "Three jumps left footprints"],
    ["Echo Dunes", "You already ran this canyon"],
    ["Ghost Rails", "A version of you missed the jump"],
    ["Split Gorge", "Two paths. Same ending."],
    ["Rewind Storm", "Disasters you remember surviving"],
    ["Stack Climb", "Old residue climbs the walls like neon lichen, and the fuel pump relay is sitting in the cage."],
    ["Duplicate Flock", "Birds that already died here"],
    ["Flood Again", "Same water. Different you."],
    ["Owl Meridian", "Time folds at the nest"],
    ["Owl Corina", "He remembers a rescue that never finished."],
  ],
};
