import type { OperationDef } from "../../types";

export const OP09: OperationDef = {
  id: 9,
  name: "Control Core Approach",
  boss: "Seagull",
  seed: "fuchsia",
  theme: "Close to the mechanism",
  biome: "saltflat",
  signal: "Is he fighting the control, or is that the control?",
  bgFar: "/assets/biomes/op09/far.jpg",
  bgFallbackFar: "/sprites/bg/op1-far.jpg",
  cagePart: "catalytic converter",
  levelNames: [
    ["Core Dust", "The signal is almost honest"],
    ["Pulse Dunes", "His voice skips like a bad disk"],
    ["Nerve Bridges", "Cables that look like icing"],
    ["Red Gorge", "Handler colors in the rock"],
    ["Blackout Run", "He cuts the lights to help. Or hide."],
    ["Core Spire", "Climb toward the mechanism. The shield is up. The catalytic converter is in the cage."],
    ["Seagull Guard", "The Seagull's personal flock"],
    ["Bleed Flood", "Pink neon in the water"],
    ["Seagull Gate", "Last door before the farm"],
    ["Seagull", "Do you smell it? Catalytic converters."],
  ],
};
