import type { OperationDef } from "../../types";

export const OP08: OperationDef = {
  id: 8,
  name: "Trap Canyon Syndicate",
  boss: "Blue Heron",
  seed: "lime",
  theme: "Gifts as designed bait",
  biome: "alkali",
  signal: "Every gift is bait by design. Still useful.",
  bgFar: "/assets/biomes/op08/far.jpg",
  bgFallbackFar: "/sprites/bg/op1-far.jpg",
  cagePart: "starter solenoid",
  levelNames: [
    ["Bait Flats", "The first gift is free"],
    ["Snare Dunes", "Footfalls trigger the second gift"],
    ["Deadfall Rails", "Platforms that want you on them"],
    ["Needlework", "Blue Heron signature spikes"],
    ["Blind Storm", "You can't see the tripwires"],
    ["Pit Ladder", "The climb is the trap, and the starter solenoid is the prize sitting in the cage."],
    ["Decoy Flock", "They die too easily. That's the point."],
    ["Lock Flood", "Water seals the exits"],
    ["Heron Gallery", "A showroom of ways to die usefully"],
    ["Blue Heron", "Stay out of his territory."],
  ],
};
