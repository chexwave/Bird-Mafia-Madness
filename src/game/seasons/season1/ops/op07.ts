import type { OperationDef } from "../../types";

export const OP07: OperationDef = {
  id: 7,
  name: "Neon Black Market",
  boss: "Professor Pigeon",
  seed: "azure",
  theme: "Trading chaos / power",
  biome: "synthlab",
  signal: "Honey Bun sells locations. Prices are paid in blood.",
  bgFar: "/assets/biomes/op07/far.jpg",
  bgFallbackFar: "/sprites/bg/op1-far.jpg",
  cagePart: "oxygen sensor",
  levelNames: [
    ["Stall Flats", "Power seeds with price tags"],
    ["Haggle Dunes", "Everything helpful costs a trap"],
    ["Night Rails", "Black-market flight paths"],
    ["Contraband Gorge", "Shields in crates. Spikes under crates."],
    ["Smog Run", "The market hides in weather"],
    ["Rooftop Bazaar", "Climb the neon stalls. After the hired flock, the oxygen sensor is what they left behind."],
    ["Hired Flock", "Mercenary birds, paid in crumbs"],
    ["Sink Market", "The flood is a closing-time trick"],
    ["Pigeon Yard", "Welcome to the world of oxygen sensor thieves"],
    ["Professor Pigeon", "Tell me, are you a boy or a girl?"],
  ],
};
